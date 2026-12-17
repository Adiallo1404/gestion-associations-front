import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAssociationById, createAssociation, updateAssociation, getAllAssociations } from '../api/associationService';
import type { Association, AssociationInput } from '../types/association';

export default function AssociationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [parents, setParents] = useState<Association[]>([]);
  const [parentId, setParentId] = useState('');
  const [ready, setReady] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [referenceCurrency, setReferenceCurrency] = useState('');
  const [currencyLocked, setCurrencyLocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setFetching(true);
    setReady(false);
    setError(null);
    setParentId('');
    setName('');
    setDescription('');
    setCity('');
    setReferenceCurrency('');
    setCurrencyLocked(false);

    const fetchData = async () => {
      try {
        if (!id) {
          const options = await getAllAssociations();
          if (active) { setParents(options); setReady(true); }
          return;
        }
        const data = await getAssociationById(Number(id));
        if (!active) return;
        setParentId(data.parentAssociationId == null ? '' : String(data.parentAssociationId));
        setReady(true);
        setName(data.name);
        setDescription(data.description ?? '');
        setCity(data.city ?? '');
        setReferenceCurrency(data.referenceCurrency ?? '');
        setCurrencyLocked(Boolean(data.referenceCurrency));
      } catch {
        if (active) setError('Erreur lors du chargement des associations');
      } finally {
        if (active) setFetching(false);
      }
    };

    fetchData();
    return () => { active = false; };
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || loading) return;
    if (!name.trim() || (!isEdit && !/^[A-Z]{3}$/.test(referenceCurrency))) {
      setError('Le nom et une devise de référence valide sont requis à la création.');
      return;
    }
    setLoading(true);
    setError(null);

    // Avoid persisting empty strings: send undefined so optional fields
    // remain null on the backend when left blank.
    const payload: AssociationInput = {
      name: name.trim(),
      description: description.trim() || null,
      city: city.trim() || null,
      referenceCurrency: referenceCurrency || undefined,
    };

    try {
      if (isEdit && id) {
        await updateAssociation(Number(id), payload);
        navigate(`/associations/${id}`);
      } else {
        const created = await createAssociation({ ...payload, referenceCurrency, parentAssociationId: parentId ? Number(parentId) : null });
        navigate(`/associations/${created.id}`);
      }
    } catch {
      setError('Erreur lors de la sauvegarde. Veuillez vérifier les champs et réessayer.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <p style={st.message}>Chargement...</p>;

  return (
    <div style={st.container}>
      <div style={st.card}>
        <button type="button" style={st.btnBack} onClick={() => navigate(-1)}>
          ← Retour
        </button>

        <h1 style={st.title}>
          {isEdit ? 'Modifier une association' : 'Créer une association'}
        </h1>

        {error && <p style={st.error}>{error}</p>}

        <form onSubmit={handleSubmit} style={st.form}>
          <div>
            <label htmlFor="assoc-name" style={st.label}>Nom *</label>
            <input
              id="assoc-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={st.input}
            />
          </div>

          <div>
            <label htmlFor="assoc-description" style={st.label}>Description</label>
            <textarea
              id="assoc-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={255}
              style={st.input}
            />
          </div>

          <div>
            <label htmlFor="assoc-city" style={st.label}>Ville</label>
            <input
              id="assoc-city"
              maxLength={150}
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              style={st.input}
            />
          </div>

          <div>
            <label htmlFor="reference-currency" style={st.label}>Devise de référence {!isEdit && '*'}</label>
            <input id="reference-currency" style={st.input} pattern="[A-Z]{3}" maxLength={3}
              placeholder="XOF, EUR, USD…" disabled={currencyLocked} required={!isEdit}
              value={referenceCurrency} onChange={e => setReferenceCurrency(e.target.value.toUpperCase())} />
            <small>Code ISO 4217. La devise est verrouillée après configuration.</small>
          </div>
          <div>
            <label htmlFor="assoc-parent" style={st.label}>Association mère (facultatif)</label>
            {isEdit ? (
              <p>{parentId ? `Association #${parentId}` : 'Aucun rattachement'}. Rattachement non modifiable ici.</p>
            ) : (
              <select id="assoc-parent" style={st.input} value={parentId} onChange={e => setParentId(e.target.value)}>
                <option value="">Aucun rattachement</option>
                {parents.map(parent => <option key={parent.id} value={parent.id}>{parent.name} (#{parent.id})</option>)}
              </select>
            )}
          </div>
          <button type="submit" disabled={loading || !ready} style={st.btnSave}>
            {loading ? 'Sauvegarde en cours...' : isEdit ? 'Mettre à jour' : 'Créer'}
          </button>
        </form>
      </div>
    </div>
  );
}

const st: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '90vh',
    background: '#F5F5F3',
    fontFamily: 'system-ui, sans-serif',
  },
  card: {
    background: '#fff',
    padding: '30px',
    borderRadius: '12px',
    border: '0.5px solid #e0e0e0',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
    width: 'min(100%, 480px)',
    boxSizing: 'border-box',
  },
  title: {
    fontSize: '24px',
    fontWeight: 500,
    color: '#1a1a1a',
    borderBottom: '2px solid #185FA5',
    paddingBottom: '12px',
    marginBottom: '20px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  label: {
    fontWeight: 500,
    fontSize: '13px',
    color: '#555',
    marginBottom: '6px',
    display: 'block',
  },
  input: {
    width: '100%',
    padding: '10px',
    borderRadius: '8px',
    border: '0.5px solid #ccc',
    fontSize: '14px',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  btnSave: {
    padding: '12px',
    background: '#185FA5',
    color: '#E6F1FB',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
  },
  btnBack: {
    marginBottom: '16px',
    background: '#f5f5f5',
    color: '#333',
    border: '0.5px solid #ccc',
    padding: '6px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  error: {
    color: '#A32D2D',
    background: '#FCEBEB',
    border: '0.5px solid #F7C1C1',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '13px',
    marginBottom: '16px',
  },
  message: {
    textAlign: 'center',
    marginTop: '2rem',
    color: '#555',
    fontSize: '15px',
  },
};