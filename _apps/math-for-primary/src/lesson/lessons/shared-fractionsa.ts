import {box,frac,line,strip,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';

/**
 * A bar of `n` parts, `on` of them coloured, with every part cut again into `k`.
 * The coloured blocks never move: only new thin cuts appear, so the child sees the amount stay.
 * x is the left edge, y the middle.
 */
export const recut=(id:string,x:number,y:number,w:number,h:number,n:number,on:number,k=1,fill:Paint='orange'):Picture=>{
 const out:Picture=strip(id,x,y,w,h,n,on,fill);
 for(let i=0;i<n;i++)for(let j=1;j<k;j++){const at=x+w/n*(i+j/k);out.push(line(`${id}c${i}_${j}`,at,y-h/2+.5,at,y+h/2-.5,'ink',{w:.55}));}
 for(let i=1;i<n;i++)out.push(line(`${id}o${i}`,x+w/n*i,y-h/2,x+w/n*i,y+h/2,'ink',{w:1.3}));
 return out;};
/** A bar with its name beside it. */
export const row=(id:string,y:number,n:number,on:number,k=1,fill:Paint='orange',h=20):Picture=>[...recut(id,10,y,116,h,n,on,k,fill),...(on?[frac(`${id}f`,143,y,on*k,n*k,Math.min(10,h*.55))]:[])];
/** A written line of maths. Strings are words or signs, pairs are fractions. */
export const sum=(id:string,x:number,y:number,parts:(string|[number|string,number|string,Paint?])[],size=11,gap=17):Picture=>parts.map((p,i)=>{const at=x+(i-(parts.length-1)/2)*gap;return typeof p==='string'?text(`${id}${i}`,at,y+size*.35,p,size):frac(`${id}${i}`,at,y,p[0],p[1],size,p[2]??'ink');});
/** A round cake: the first `on` parts of `of` are coloured, then cut into `cuts` equal slices by thin lines. */
export const wheel=(id:string,x:number,y:number,r:number,of:number,on:number,cuts:number,fill:Paint='orange'):Picture=>[
 ...Array.from({length:of},(_,i)=>({id:`${id}${i}`,k:'pie' as const,x,y,r,from:360/of*i,to:360/of*(i+1),fill:i<on?fill:'white' as Paint})),
 ...(cuts<2?[]:Array.from({length:cuts},(_,i)=>{const a=(360/cuts*i-90)*Math.PI/180;return line(`${id}l${i}`,x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,'ink',{w:1});}))];
/** A name card to drag or read. */
export const card=(id:string,x:number,y:number,t:string,fill:Paint='yellow',w=22,h=17)=>box(id,x,y,w,h,fill,t,{size:9});
/** A lettered button beside a picture, so that the whole picture can be chosen with one easy tap. */
export const pick=(letter:string,x:number,y:number)=>box(letter,x,y,17,15,'yellow',letter,{size:9});
