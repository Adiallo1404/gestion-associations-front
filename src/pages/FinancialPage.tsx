import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  getFinancialSummary,
  getConsolidatedFinancialSummary,
  downloadFinancialReport,
} from '../api/financialService';
import { useFinancialAssociations } from '../hooks/useFinancialAssociations';
import type {
  ConsolidatedFinancialSummary,
  ConsolidatedFinancialTotals,
  CurrencyFinancialSummary,
  FinancialSummary,
} from '../types/financial';
import { money, financeError } from '../utils/finance';
import './finance.css';

type View = 'individual' | 'consolidated';
type Report = FinancialSummary | ConsolidatedFinancialSummary;
type ReportResult =
  | { key: string; report: Report; error?: never }
  | { key: string; report?: never; error: string };

const moneyMetrics = [
  ['Paiements bruts enregistrés', 'totalGrossPayments'],
  ['Frais de transfert', 'totalTransferFees'],
  ['Montants nets reçus', 'totalNetPayments'],
  ['Cotisations restant à payer', 'totalOutstandingContributions'],
  ['Budget des projets', 'totalProjectBudget'],
  ['Dépenses des projets', 'totalProjectExpenses'],
  ['Budget restant des projets', 'remainingProjectBudget'],
] as const;

const formatDateTime = (value: string | null | undefined) =>
  value ? value.replace('T', ' ').slice(0, 19) : '—';

const formatCount = (value: number | null | undefined) =>
  value == null ? 'Non disponible' : new Intl.NumberFormat('fr-FR').format(value);

function Metrics({ totals, currency }: {
  totals: ConsolidatedFinancialTotals;
  currency: string;
}) {
  return (
    <>
      <div className="finance-grid finance-summary-metrics">
        {moneyMetrics.map(([label, key]) => (
          <div className="finance-metric" key={key}>
            <small>{label}</small>
            <strong>{money(totals[key], currency)}</strong>
          </div>
        ))}
        <div className="finance-metric">
          <small>Budget consommé</small>
          <strong>{money(totals.budgetConsumptionPercentage, '%')}</strong>
        </div>
      </div>
      <dl className="finance-counts">
        <div><dt>Cotisations</dt><dd>{formatCount(totals.totalContributions)}</dd></div>
        <div><dt>Payées</dt><dd>{formatCount(totals.paidContributions)}</dd></div>
        <div><dt>En attente</dt><dd>{formatCount(totals.pendingContributions)}</dd></div>
        <div><dt>En retard</dt><dd>{formatCount(totals.overdueContributions)}</dd></div>
        <div><dt>Annulées</dt><dd>{formatCount(totals.cancelledContributions)}</dd></div>
        <div><dt>Paiements enregistrés</dt><dd>{formatCount(totals.totalPayments)}</dd></div>
        <div><dt>Cotisations partiellement payées</dt><dd>{formatCount(totals.partiallyPaidContributions)}</dd></div>
        <div><dt>Payées sans historique</dt><dd>{formatCount(totals.legacyPaidContributions)}</dd></div>
        <div><dt>Projets</dt><dd>{formatCount(totals.totalProjects)}</dd></div>
      </dl>
    </>
  );
}

function CurrencyBreakdown({ rows, target }: {
  rows: CurrencyFinancialSummary[];
  target: string;
}) {
  if (!rows.length) return <p className="finance-muted">Aucune opération enregistrée par devise.</p>;
  return (
    <div className="finance-scroll" role="region" aria-label="Détail des devises originales" tabIndex={0}>
      <table>
        <thead>
          <tr>
            {['Devise', 'Paiements', 'Restant à payer', 'Budget', 'Dépenses',
              'Budget restant', `Taux vers ${target}`, 'Source / date'].map(label => (
              <th scope="col" key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.currency}>
              <th scope="row">{row.currency}</th>
              {[row.totalOriginalPayments, row.totalOutstandingContributions, row.totalProjectBudget,
                row.totalProjectExpenses, row.remainingProjectBudget].map((value, index) => (
                <td key={index}>{money(value, row.currency)}</td>
              ))}
              <td>{row.conversionAvailable && row.exchangeRate != null ? row.exchangeRate : 'Non disponible'}</td>
              <td>{row.exchangeRateSource || '—'} {formatDateTime(row.exchangeRateEffectiveAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Quality({ warnings, consolidated }: { warnings: string[]; consolidated: boolean }) {
  return (
    <section className="finance-panel">
      <h2>Qualité des données</h2>
      {warnings.length > 0 ? (
        <ul className="finance-warning-list">
          {warnings.map((warning, index) => <li className="finance-warning" key={index}>{warning}</li>)}
        </ul>
      ) : <p className="finance-muted">Aucun avertissement signalé par le serveur.</p>}
      <p className="finance-muted">
        Les encaissements proviennent des paiements enregistrés.
        Les conversions de reporting sont indicatives ; les budgets restants et les montants nets
        ne constituent pas un solde bancaire.
        {consolidated && ' La synthèse consolidée additionne les associations autorisées, sans modifier leurs opérations ni leurs devises locales.'}
      </p>
    </section>
  );
}

function IndividualReport({ report }: { report: FinancialSummary }) {
  return (
    <>
      <section className="finance-panel">
        <div className="finance-heading">
          <h2>{report.associationName} · {report.referenceCurrency}</h2>
          <span className={`finance-status ${report.consolidationComplete ? 'is-complete' : 'is-incomplete'}`}>
            {report.consolidationComplete ? 'Données complètes' : 'Données incomplètes'}
          </span>
        </div>
        <p className="finance-muted">Calcul : {formatDateTime(report.calculatedAt)} · Association seule</p>
        <Metrics totals={report} currency={report.referenceCurrency} />
      </section>
      <section className="finance-panel">
        <h2>Détail par devise originale</h2>
        <CurrencyBreakdown rows={report.currencyBreakdown ?? []} target={report.referenceCurrency} />
      </section>
      <Quality warnings={report.warnings ?? []} consolidated={false} />
    </>
  );
}

function ConsolidatedReport({ report }: { report: ConsolidatedFinancialSummary }) {
  const currency = report.referenceCurrency;
  return (
    <>
      <section className="finance-panel">
        <div className="finance-heading">
          <h2>{report.associationName} · {currency}</h2>
          <span className={`finance-status ${report.consolidationComplete && report.scopeComplete ? 'is-complete' : 'is-incomplete'}`}>
            {report.consolidationComplete && report.scopeComplete ? 'Consolidation complète' : 'Consolidation incomplète'}
          </span>
        </div>
        <p className="finance-muted">
          Calcul : {formatDateTime(report.calculatedAt)} · {report.sections.length} {report.sections.length === 1 ? 'association incluse' : 'associations incluses'}
        </p>
        {!report.scopeComplete && (
          <p className="finance-warning" role="status">
            Périmètre restreint : ces résultats ne couvrent que les associations autorisées.
            Ils ne doivent pas être interprétés comme les totaux de toute l’organisation.
          </p>
        )}
        <Metrics totals={report.totals} currency={currency} />
      </section>
      <section className="finance-panel">
        <h2>Répartition par association</h2>
        <p className="finance-muted">
          Les montants consolidés sont exprimés en {currency}. Les montants locaux restent dans
          la devise de référence de chaque association.
        </p>
        {report.sections.length === 1 && report.scopeComplete && (
          <p className="finance-muted">Aucune autre association rattachée n’est comprise dans ce périmètre.</p>
        )}
        <div className="finance-scroll" role="region" aria-label="Répartition financière par association" tabIndex={0}>
          <table className="finance-association-table">
            <thead>
              <tr>
                {['Association', 'Devise locale', 'Net local', `Net en ${currency}`,
                  `Restant à payer en ${currency}`, `Budget en ${currency}`,
                  `Dépenses en ${currency}`, 'Taux de reporting', 'Qualité'].map(label => (
                  <th scope="col" key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.sections.map(section => (
                <tr key={section.associationId}>
                  <th scope="row">
                    <Link to={`/associations/${section.associationId}`}>{section.associationName}</Link>
                    <small className="finance-row-label">
                      {section.associationId === report.associationId ? 'Association sélectionnée' : 'Section'}
                    </small>
                  </th>
                  <td>{section.referenceCurrency ?? 'Non configurée'}</td>
                  <td>{money(section.localSummary?.totalNetPayments, section.referenceCurrency)}</td>
                  <td>{money(section.convertedTotals.totalNetPayments, currency)}</td>
                  <td>{money(section.convertedTotals.totalOutstandingContributions, currency)}</td>
                  <td>{money(section.convertedTotals.totalProjectBudget, currency)}</td>
                  <td>{money(section.convertedTotals.totalProjectExpenses, currency)}</td>
                  <td>
                    {section.reportingRate ? (
                      <>
                        1 {section.reportingRate.sourceCurrency} = {section.reportingRate.rate} {section.reportingRate.targetCurrency}
                        <small className="finance-row-label">
                          {section.reportingRate.source} · {formatDateTime(section.reportingRate.effectiveAt)}
                        </small>
                      </>
                    ) : 'Non disponible'}
                  </td>
                  <td>
                    <span className={`finance-status ${section.consolidationComplete ? 'is-complete' : 'is-incomplete'}`}>
                      {section.consolidationComplete ? 'Complète' : 'Incomplète'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="finance-panel">
        <h2>Comptes locaux et devises originales</h2>
        {report.sections.map(section => (
          <details className="finance-section-details" key={section.associationId}>
            <summary>
              <strong>{section.associationName}</strong>
              <span>{section.referenceCurrency ?? 'Devise non configurée'}</span>
            </summary>
            {section.localSummary ? (
              <div className="finance-section-body">
                <Metrics totals={section.localSummary} currency={section.localSummary.referenceCurrency} />
                <h3>Détail par devise originale</h3>
                <CurrencyBreakdown rows={section.localSummary.currencyBreakdown ?? []}
                  target={section.localSummary.referenceCurrency} />
              </div>
            ) : <p className="finance-warning">Synthèse locale non disponible : vérifier la devise de référence.</p>}
          </details>
        ))}
      </section>
      <Quality warnings={report.warnings ?? []} consolidated />
    </>
  );
}

export default function FinancialPage({ embedded = false }: { embedded?: boolean } = {}) {
  const { associations, loading, error: associationError } = useFinancialAssociations();
  const [params] = useSearchParams();
  const requestedId = embedded ? 0 : Number(params.get('associationId') ?? 0);
  const [chosenId, setChosenId] = useState<number | undefined>();
  const [view, setView] = useState<View>(() =>
    !embedded && params.get('view') === 'consolidated' ? 'consolidated' : 'individual'
  );
  const [result, setResult] = useState<ReportResult | null>(null);
  const [revision, setRevision] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const requestedAssociation = associations.find(association => association.id === requestedId);
  const defaultId = requestedAssociation?.id ?? (requestedId ? 0 : associations.length === 1 ? associations[0].id : 0);
  const selectedId = chosenId ?? defaultId;
  const id = associations.some(association => association.id === selectedId) ? selectedId : 0;
  const key = `${id}:${view}:${revision}`;
  const report = result?.key === key ? result.report : undefined;
  const error = result?.key === key ? result.error : '';
  const busy = id > 0 && result?.key !== key;

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    const request = view === 'consolidated'
      ? getConsolidatedFinancialSummary(id, controller.signal)
      : getFinancialSummary(id, controller.signal);
    request.then(data => {
      if (!controller.signal.aborted) setResult({ key, report: data });
    }).catch(reason => {
      if (!controller.signal.aborted) setResult({ key, error: financeError(reason) });
    });
    return () => controller.abort();
  }, [id, view, key]);

  function changeAssociation(next: number) {
    setChosenId(next);
    setRevision(value => value + 1);
    setExportError('');
  }

  function changeView(next: View) {
    if (next === view) return;
    setView(next);
    setRevision(value => value + 1);
    setExportError('');
  }

  async function download(format: 'pdf' | 'excel') {
    // The existing server exports describe one association only.
    if (!id || view !== 'individual' || !report || exporting) return;
    setExporting(true);
    setExportError('');
    try {
      await downloadFinancialReport(id, format);
    } catch (reason) {
      setExportError(financeError(reason));
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className={`finance-workspace ${embedded ? "finance-embedded" : ""}`} aria-busy={busy}>
      {!embedded && <Link to="/">← Tableau de bord</Link>}
      <h1>Finances multidevises</h1>
      <p className="finance-muted">Suivi financier par association ou pour sa hiérarchie autorisée.</p>

      <section className="finance-panel finance-controls">
        <label className="finance-field">
          Association
          <select value={id || ''} disabled={loading || exporting} onChange={event => changeAssociation(Number(event.target.value))}>
            <option value="">Sélectionner une association</option>
            {associations.map(association => (
              <option key={association.id} value={association.id}>
                {association.name}{association.referenceCurrency ? ` · ${association.referenceCurrency}` : ''}
              </option>
            ))}
          </select>
        </label>
        {!loading && requestedId > 0 && !requestedAssociation && chosenId === undefined && (
          <p className="finance-warning">L’association demandée n’est pas accessible dans cet espace.</p>
        )}
        {!loading && !associationError && associations.length === 0 && (
          <p className="finance-muted">Aucune association administrable disponible.</p>
        )}
        <div className="finance-view-switch" role="group" aria-label="Périmètre financier">
          <button type="button" aria-pressed={view === 'individual'} disabled={exporting}
            onClick={() => changeView('individual')}>Association seule</button>
          <button type="button" aria-pressed={view === 'consolidated'} disabled={exporting}
            onClick={() => changeView('consolidated')}>Vue consolidée</button>
        </div>
        <p className="finance-muted">
          {view === 'individual'
            ? 'Uniquement les opérations de l’association sélectionnée.'
            : 'Association sélectionnée et toutes ses sections autorisées, dans sa devise de référence.'}
        </p>
        <div className="finance-actions">
          <button type="button" disabled={!id || busy || exporting} onClick={() => {
            setRevision(value => value + 1); setExportError('');
          }}>Actualiser</button>
          {view === 'individual' && (
            <>
              <button type="button" disabled={!report || exporting || busy} onClick={() => void download('pdf')}>
                Exporter PDF
              </button>
              <button type="button" disabled={!report || exporting || busy} onClick={() => void download('excel')}>
                Exporter Excel
              </button>
            </>
          )}
          {id > 0 && report && (
            <Link className="finance-link finance-ai-link" to="/ai" state={{
              associationId: id,
              prompt: view === 'consolidated'
                ? 'Analyse la synthèse financière consolidée de cette association et de ses sections autorisées. Indique les montants, la devise de référence, les conversions et les éventuelles limites des données.'
                : 'Analyse la synthèse financière de cette association. Distingue les paiements, les cotisations restantes, les projets et les données manquantes.',
            }}>✦ Analyser avec Pottal AI</Link>
          )}
          <Link className="finance-link" to="/paiements">Paiements</Link>
          <Link className="finance-link" to="/finances/taux">Taux de change</Link>
        </div>
        {view === 'consolidated' && (
          <p className="finance-muted">Les exports PDF et Excel actuels sont disponibles dans la vue « Association seule ».</p>
        )}
        {id > 0 && <Link to={`/associations/${id}/edit`}>Configurer la devise de référence</Link>}
      </section>

      {(error || associationError || exportError) && (
        <p role="alert" className="finance-warning">{error || associationError || exportError}</p>
      )}
      {(busy || loading || exporting) && <p role="status">{exporting ? 'Préparation du rapport…' : 'Chargement…'}</p>}
      {report && ('sections' in report
        ? <ConsolidatedReport report={report} />
        : <IndividualReport report={report} />)}
    </section>
  );
}
