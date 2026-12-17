import axios from 'axios';
export const money = (value:number|null|undefined,currency:string|null|undefined) => value==null?'Non disponible':`${new Intl.NumberFormat('fr-FR',{maximumFractionDigits:4}).format(value)} ${currency||''}`.trim();
export const localDateTime = () => {const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19);};
export function financeError(e:unknown){if(axios.isAxiosError(e)){if(e.response?.status===403)return 'Accès refusé pour cette association.';const message=e.response?.data?.message;if(typeof message==='string')return message;}return 'Requête impossible. Vérifiez le serveur et les données avant de réessayer.';}
