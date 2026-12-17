import {useEffect,useState} from 'react';
import {getAssociations,getAssociationById} from '../api/associationService';
import {getMyProfile} from '../api/userService';
import {getUserAssociationRoles} from '../api/userAssociationRoleService';
import {useRole} from './useRole';
import type {Association} from '../types/association';
export function useFinancialAssociations(){
 const {isSuperAdmin,isAdmin}=useRole();
 const [associations,setAssociations]=useState<Association[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState('');
 useEffect(()=>{let active=true; async function load(){try{const list:Association[]=[];
 if(isSuperAdmin){for(let p=0;p<100;p++){const r=await getAssociations({},p,50);list.push(...r.content);if(r.last||p+1>=r.totalPages)break;}}
 else if(isAdmin){const me=await getMyProfile();if(!me.id)throw Error('Profil indisponible');const ids=new Set<number>();for(let p=0;p<100;p++){const r=await getUserAssociationRoles({userId:me.id},p,50);r.content.filter(a=>a.roleName?.toUpperCase()==='ADMIN').forEach(a=>ids.add(a.associationId));if(r.last||p+1>=r.totalPages)break;}list.push(...await Promise.all([...ids].map(getAssociationById)));}
 if(active)setAssociations(list);}catch{if(active)setError('Impossible de charger les associations autorisées.');}finally{if(active)setLoading(false);}}void load();return()=>{active=false;};},[isSuperAdmin,isAdmin]);
 return {associations,loading,error};
}
