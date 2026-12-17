export interface CurrencyFinancialSummary {
  currency: string;
  totalOriginalPayments: number | null;
  totalOutstandingContributions: number | null;
  totalProjectBudget: number | null;
  totalProjectExpenses: number | null;
  remainingProjectBudget: number | null;
  exchangeRate: number | null;
  exchangeRateSource: string | null;
  exchangeRateEffectiveAt: string | null;
  conversionAvailable: boolean;
}
export interface FinancialSummary {
  associationId: number; associationName: string; referenceCurrency: string; calculatedAt: string;
  totalGrossPayments: number | null; totalTransferFees: number | null; totalNetPayments: number | null;
  totalOutstandingContributions: number | null; totalProjectBudget: number | null; totalProjectExpenses: number | null;
  remainingProjectBudget: number | null; budgetConsumptionPercentage: number | null;
  totalContributions: number; paidContributions: number; pendingContributions: number; overdueContributions: number;
  cancelledContributions: number; totalPayments: number; partiallyPaidContributions: number; legacyPaidContributions: number;
  totalProjects: number; consolidationComplete: boolean; currencyBreakdown: CurrencyFinancialSummary[]; warnings: string[];
}
export interface PaymentRequest {
  cotisationId: number; montantOriginal: number; deviseOriginale: string; tauxChange?: number;
  fraisTransfert: number; referencePaiement: string; sourceTaux?: string; datePaiement: string;
}
export interface Payment extends PaymentRequest {
  id: number; associationId: number; deviseReference: string; montantConverti: number;
  montantNetRecu: number; montantImpute: number; deviseCotisation: string; dateCreation: string;
}
export interface ExchangeRate { id?: number; sourceCurrency: string; targetCurrency: string; rate: number; effectiveAt: string; source: string; }

/** Reporting amounts from the backend, in the selected association's reference currency. */
export interface ConsolidatedFinancialTotals {
  totalGrossPayments: number | null;
  totalTransferFees: number | null;
  totalNetPayments: number | null;
  totalOutstandingContributions: number | null;
  totalProjectBudget: number | null;
  totalProjectExpenses: number | null;
  remainingProjectBudget: number | null;
  budgetConsumptionPercentage: number | null;
  totalContributions: number | null;
  paidContributions: number | null;
  pendingContributions: number | null;
  overdueContributions: number | null;
  cancelledContributions: number | null;
  totalPayments: number | null;
  partiallyPaidContributions: number | null;
  legacyPaidContributions: number | null;
  totalProjects: number | null;
}

/** One authorized association, including its unchanged local summary. */
export interface ConsolidatedFinancialSection {
  associationId: number;
  associationName: string;
  referenceCurrency: string | null;
  localSummary: FinancialSummary | null;
  reportingRate: ExchangeRate | null;
  convertedTotals: ConsolidatedFinancialTotals;
  consolidationComplete: boolean;
}

export interface ConsolidatedFinancialSummary {
  associationId: number;
  associationName: string;
  referenceCurrency: string;
  calculatedAt: string;
  scopeComplete: boolean;
  consolidationComplete: boolean;
  totals: ConsolidatedFinancialTotals;
  sections: ConsolidatedFinancialSection[];
  warnings: string[];
}
