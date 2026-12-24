import {blocks,box,dot,line,pic,text} from '../../stage/kit';
import type {Paint,Pic,Picture,Shape} from '../../stage/types';

/** A number sentence, one card of words for each sign, so digits glide. Centred on x. */
export const say=(id:string,parts:(string|number)[],y:number,size=13,x=80,fill?:(i:number)=>Paint):Picture=>{const step=size*1.25;return parts.map((p,i)=>text(`${id}${i}`,x+(i-(parts.length-1)/2)*step,y,String(p),size,fill?.(i)??'ink'));};
/** Dots in one row, centred on x. */
export const row=(id:string,n:number,y:number,o:{x?:number;gap?:number;r?:number;fill?:Paint|((i:number)=>Paint)}={}):Picture=>{const g=o.gap??11;return Array.from({length:n},(_,i)=>dot(`${id}${i}`,(o.x??80)+(i-(n-1)/2)*g,y,o.r??4.6,typeof o.fill==='function'?o.fill(i):o.fill??'blue'));};
/** A ten frame: two rows of five. x,y is the top left corner, c one square. */
export const frame=(id:string,x:number,y:number,c:number,n:number,fill:Paint|((i:number)=>Paint)='blue'):Picture=>[...Array.from({length:10},(_,i)=>box(`${id}s${i}`,x+c*(i%5+.5),y+c*(Math.floor(i/5)+.5),c,c,'white',undefined,{flat:true,line:true,r:1})),...Array.from({length:n},(_,i)=>dot(`${id}c${i}`,x+c*(i%5+.5),y+c*(Math.floor(i/5)+.5),c*.34,typeof fill==='function'?fill(i):fill))];
/** A number bond: the whole on top, two parts below. */
export const bond=(id:string,x:number,y:number,w:string|number,a:string|number,b:string|number,o:{dx?:number;dy?:number;r?:number}={}):Picture=>{const dx=o.dx??24,dy=o.dy??36,r=o.r??13;return [line(`${id}la`,x,y,x-dx,y+dy,'grey',{w:1.6}),line(`${id}lb`,x,y,x+dx,y+dy,'grey',{w:1.6}),dot(`${id}w`,x,y,r,'yellow',String(w)),dot(`${id}a`,x-dx,y+dy,r,'sky',String(a)),dot(`${id}b`,x+dx,y+dy,r,'pink',String(b))];};
/** One of our children with a name underneath. */
export const kid=(id:string,n:Pic,name:string,x:number,y:number,w=30):Picture=>[pic(id,n,x,y,w),...(name?[text(`${id}n`,x,y+w/2+8,name,8)]:[])];
/** A place to drop things into. */
export const zone=(id:string,x:number,y:number,w:number,h:number):Shape=>box(id,x,y,w,h,'pale','',{flat:true,line:true,r:4});
/** Tens sticks and ones cubes standing on y, centred on x. */
export const made=(id:string,t:number,o:number,x=80,y=72,u=5):Picture=>{const w=t*(u+1.7)+(t?2:0)+(o?Math.ceil(o/5)*(u+1.6)-1.6:-1.7);return blocks(id,x-w/2,y,0,t,o,u);};
export const col={t:68,o:96};
/** A sum set out in columns. Use '' for an empty square. `ten` is the small ten carried, `top` the new top digits after opening a ten. */
export const columns=(id:string,a:number,b:number,op:'+'|'−',o:{t?:string;o?:string;carry?:string;top?:[string,string];hot?:'t'|'o'}={}):Picture=>{const {t:x,o:y}=col,d=(v:number,k:number)=>k?(v>=10?String(Math.floor(v/10)):''):String(v%10);
 return [box(`${id}hl`,o.hot==='t'?x:y,48,24,68,'pale','',{flat:true,r:4,o:o.hot?1:0}),text(`${id}ht`,x,11,'tens',8,'blue'),text(`${id}ho`,y,11,'ones',8,'orange'),
 text(`${id}at`,x,35,d(a,1),15),text(`${id}ao`,y,35,d(a,0),15),text(`${id}op`,44,54,op,15),text(`${id}bt`,x,54,d(b,1),15),text(`${id}bo`,y,54,d(b,0),15),
 line(`${id}ln`,38,61,110,61,'ink',{w:1.4}),box(`${id}rt`,x,74,20,18,'white',o.t??'',{size:14,line:true,flat:true}),box(`${id}ro`,y,74,20,18,'white',o.o??'',{size:14,line:true,flat:true}),
 ...(o.carry?[text(`${id}c`,x-10,23,o.carry,9,'red')]:[]),
 ...(o.top?[line(`${id}xt`,x-6,35,x+6,26,'red',{w:1.2}),line(`${id}xo`,y-6,35,y+6,26,'red',{w:1.2}),text(`${id}nt`,x,23,o.top[0],10,'red'),text(`${id}no`,y,23,o.top[1],10,'red')]:[])];};
