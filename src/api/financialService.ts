import api from './axiosConfig';
import type { PageResponse } from '../types/association';
import type { ConsolidatedFinancialSummary, ExchangeRate, FinancialSummary, Payment, PaymentRequest } from '../types/financial';
const base = (id: number) => `/v1/associations/${id}`;
export const getFinancialSummary = async (id: number, signal?: AbortSignal) =>
  (await api.get<FinancialSummary>(`${base(id)}/finances/summary`, { signal })).data;

export const getConsolidatedFinancialSummary = async (id: number, signal?: AbortSignal) =>
  (await api.get<ConsolidatedFinancialSummary>(
    `${base(id)}/finances/summary/consolidated`,
    { signal }
  )).data;
export const getPayments = async (id: number, page = 0, cotisationId?: number) => (await api.get<PageResponse<Payment>>(`${base(id)}${cotisationId ? `/cotisations/${cotisationId}` : ''}/paiements`, {params:{page,size:20,sort:'datePaiement,desc'}})).data;
export const createPayment = async (id: number, payload: PaymentRequest) => (await api.post<Payment>(`${base(id)}/paiements`,payload)).data;
export const getExchangeRate = async (sourceCurrency: string,targetCurrency: string,effectiveAt?: string) => (await api.get<ExchangeRate>('/v1/exchange-rates',{params:{sourceCurrency,targetCurrency,effectiveAt}})).data;
export const createExchangeRate = async (payload: ExchangeRate) => (await api.post<ExchangeRate>('/v1/exchange-rates',payload)).data;
export async function downloadFinancialReport(id:number, format:'pdf'|'excel') {
  const {data} = await api.get<Blob>(`${base(id)}/finances/reports/${format}`,{responseType:'blob'});
  const url = URL.createObjectURL(data); const link = document.createElement('a');
  link.href=url; link.download=`POTTAL_AI_Finances_${id}.${format==='pdf'?'pdf':'xlsx'}`;
  document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
