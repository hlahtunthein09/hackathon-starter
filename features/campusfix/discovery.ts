import { z } from 'zod';
import { categories, priorities } from './contracts.ts';
export const discoveryInput=z.object({
 q:z.string().trim().max(100).default(''),
 group:z.enum(['','Dormitory','University']).default(''),
 category:z.string().refine(v=>v===''||categories.some(c=>c[0]===v),'Choose a listed category.').default(''),
 status:z.enum(['','open','in_progress','resolved']).default(''),
 type:z.enum(['','issue','announcement']).default(''),
 priority:z.enum(['',...priorities]).default(''),
 sort:z.enum(['latest','supported','priority']).default('latest'),
 offset:z.coerce.number().int().min(0).max(10000).default(0),
});
export type DiscoveryFilters=z.infer<typeof discoveryInput>;
export type SearchParams=Record<string,string|string[]|undefined>;
export function parseFilters(params:SearchParams) {
 return discoveryInput.safeParse(Object.fromEntries(Object.entries(params).map(([key,value])=>[key,Array.isArray(value)?value[0]:value])));
}
export function filterHref(path:string,filters:DiscoveryFilters,offset=0) {
 const params=new URLSearchParams();
 for(const [key,value] of Object.entries({...filters,offset})) if(value!==''&&value!==0&&!(key==='sort'&&value==='latest'))params.set(key,String(value));
 return `${path}${params.size?'?'+params.toString():''}`;
}
export const editInput=z.object({priority:z.enum(priorities).optional(),id:z.uuid(),version:z.coerce.number().int().nonnegative(),title:z.string().trim().min(3).max(100),body:z.string().trim().min(10).max(1500)});
