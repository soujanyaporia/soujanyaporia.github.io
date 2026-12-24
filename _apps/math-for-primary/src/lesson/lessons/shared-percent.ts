import {box,line,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';

/** A hundred square, filled a column at a time from the bottom, so each full column is 10%. */
export const hundred=(n:number,o:{x?:number;y?:number;c?:number;id?:string;fill?:Paint|((i:number)=>Paint)}={}):Picture=>{const {x=10,y=7,c=7.6,id='h',fill='orange'}=o;return Array.from({length:100},(_,i)=>box(`${id}${i}`,x+c*(Math.floor(i/10)+.5),y+c*(9-i%10+.5),c,c,i<n?(typeof fill==='function'?fill(i):fill):'white',undefined,{flat:true,line:true,r:.5}));};
type Marks={[mark:number]:string|undefined};
/** A percentage bar: the real amount is written above the marks, the percentage below. Keys are mark numbers, 0 to n. */
export const pbar=(n:number,on:number,top:Marks={},bottom:Marks={},o:{x?:number;y?:number;w?:number;h?:number;id?:string;fill?:Paint;size?:number}={}):Picture=>{const {x=18,y=45,w=124,h=18,id='b',fill='orange',size=8}=o,at=(k:number)=>x+w*k/n;
 /* A mark close to the start needs the room, so the 0 label gives way. */
 const clear=(m:Marks,near:number)=>(Object.entries(m).filter(e=>e[1]!==undefined) as [string,string][]).filter(([k])=>+k!==0||!Object.keys(m).some(j=>+j>0&&w*+j/n<near));
 return [
 ...Array.from({length:n},(_,i)=>box(`${id}${i}`,at(i+.5),y,w/n,h,i<on?fill:'white',undefined,{flat:true,line:true,r:.6})),
 ...clear(top,11).flatMap(([k,t])=>[line(`${id}U${k}`,at(+k),y-h/2-2.5,at(+k),y-h/2,'ink',{w:.8}),text(`${id}T${k}`,at(+k),y-h/2-4.5,t,size)]),
 ...clear(bottom,20).flatMap(([k,t])=>[line(`${id}D${k}`,at(+k),y+h/2,at(+k),y+h/2+2.5,'ink',{w:.8}),text(`${id}B${k}`,at(+k),y+h/2+3.5+size*.75,t,size,'blue')])];};
/** A white card with words on it. */
export const card=(id:string,x:number,y:number,t:string,w=34,h=17,fill:Paint='white',size=9)=>box(id,x,y,w,h,fill,t,{size:t?Math.min(size,(w-3)/(t.length*.57)):size,line:true});
/** Where the floor goes so that towers `tall` blocks high sit in the middle of the board. */
export const ground=(tall:number,u=7)=>45+Math.min(u,60/tall)*tall/2;
/**
 * Towers of blocks standing side by side. `base` is how they began and `now` is how they stand:
 * a block that has to move keeps its name, so it glides from the tall tower to the short one.
 */
export const towers=(base:number[],now:number[]=base,o:{x?:number;gap?:number;y?:number;u?:number;w?:number;id?:string;names?:string[];counts?:boolean;moved?:Paint}={}):Picture=>{const {gap=30,w=17,id='t',names,counts,moved='orange'}=o,tall=Math.max(1,...base,...now),u=Math.min(o.u??7,60/tall),y=o.y??ground(Math.max(tall,1),u),x=o.x??80-gap*(now.length-1)/2;
 const spare:string[]=[];base.forEach((h,i)=>{for(let r=h-1;r>=(now[i]??0);r--)spare.push(`${id}${i}_${r}`);});let extra=0;
 const out:Picture=[line(`${id}floor`,x-w,y,x+gap*(now.length-1)+w,y,'ink',{w:1})];
 now.forEach((h,i)=>{for(let r=0;r<h;r++){const own=r<(base[i]??0),key=own?`${id}${i}_${r}`:spare.shift()??`${id}new${extra++}`;out.push(box(key,x+gap*i,y-u*(r+.5),w,u,own?'blue':moved,undefined,{flat:true,line:true,r:1}));}
  if(names)out.push(text(`${id}n${i}`,x+gap*i,y+8,names[i],7.5));if(counts&&names?.[i]!=='?')out.push(text(`${id}c${i}`,x+gap*i,y-u*h-3,String(h),8));});
 return out;};
/** Two hundred squares side by side, each one big thing to tap: they are named `a` and `b`. */
export const pickSquare=(a:number,b:number,fill:Paint='orange'):Picture=>[box('ca',42,45,62,70,'white',undefined,{line:true}),...hundred(a,{x:12,y:15,c:6,id:'l',fill}),box('cb',118,45,62,70,'white',undefined,{line:true}),...hundred(b,{x:88,y:15,c:6,id:'r',fill}),box('a',42,45,62,70,'none',undefined,{flat:true}),box('b',118,45,62,70,'none',undefined,{flat:true})];
