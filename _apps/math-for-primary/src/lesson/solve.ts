import type {Picture} from '../stage/types';
import type {Beat} from './types';

type Drag=Extract<Beat,{k:'drag'}>;
/** Is the point inside the drop box (a little forgiving at the edge)? */
export const inside=(pic:Picture,zone:string,x:number,y:number)=>{const z=pic.find(s=>s.id===zone);return !!z&&(z.k==='box'?Math.abs(x-z.x)<=z.w/2+3&&Math.abs(y-z.y)<=z.h/2+3:Math.hypot(x-z.x,y-z.y)<=('r' in z&&typeof z.r==='number'?z.r+4:14));};
/** Does every box hold the right pieces, or the right number of them? */
export const dragRight=(b:Drag,put:Record<string,[number,number]>)=>{const at=(id:string)=>{const p=put[id];return p?Object.keys(b.into).find(z=>inside(b.pic,z,p[0],p[1])):undefined;};return Object.entries(b.into).every(([z,w])=>{const here=b.move.filter(m=>at(m)===z);return typeof w==='number'?here.length===w:here.length===w.length&&w.every(m=>here.includes(m));});};
/** Where every piece goes when the child asks to be shown: spread out inside its box. Pieces no box needs go home. */
export const solved=(b:Drag)=>{
 const out:Record<string,[number,number]>={},named=new Set(Object.values(b.into).flatMap(w=>Array.isArray(w)?w:[])),free=b.move.filter(m=>!named.has(m));
 for(const [z,w] of Object.entries(b.into)){const zone=b.pic.find(s=>s.id===z),ids=Array.isArray(w)?w:free.splice(0,w);if(!zone||!ids.length)continue;
  const r='r' in zone&&typeof zone.r==='number'?zone.r:10,W=zone.k==='box'?Math.max(2,zone.w-6):r*1.1,H=zone.k==='box'?Math.max(2,zone.h-6):r*1.1,cols=Math.max(1,Math.min(ids.length,Math.round(Math.sqrt(ids.length*W/H)))),rows=Math.ceil(ids.length/cols);
  ids.forEach((id,i)=>{out[id]=[zone.x-W/2+(i%cols+.5)*W/cols,zone.y-H/2+(Math.floor(i/cols)+.5)*H/rows];});}
 return out;
};
