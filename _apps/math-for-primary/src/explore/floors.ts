import type {Spot} from './plan';
import MAPS from './floors.json';

/** The floor map of every coded landmark, made by `.generated/floors.js`: 1 m squares, closed where a wall, a column, a bench or a pool is. */
const got=new Map<string,Uint8Array>(),maps=MAPS as unknown as Record<string,[number,string]>;
/** Places a child can walk right through: under the tower, along the lanes of the market, between the tables, through the gate. */
export const OPEN=new Set(['eiffel','souk','market','pagoda']);
export const floored=(s:Spot)=>s.id in maps;
/** Does something solid stand here? Points outside the plot are always free. */
export function stands(s:Spot,x:number,z:number):boolean{const m=maps[s.id];if(!m)return false;const dx=x-s.at[0],dz=z-s.at[1],N=m[0];if(Math.abs(dx)>N||Math.abs(dz)>N)return false;
 const c=Math.cos(s.turn),q=Math.sin(s.turn),a=Math.floor(dx*c-dz*q)+N/2,b=Math.floor(dx*q+dz*c)+N/2;if(a<0||b<0||a>=N||b>=N)return false;
 let r=got.get(s.id);if(!r)got.set(s.id,r=Uint8Array.from(atob(m[1]),k=>k.charCodeAt(0)));const j=b*N+a;return ((r[j>>3]>>(7-j%8))&1)===1;}
