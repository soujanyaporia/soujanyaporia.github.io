/** Pictures shared by the money, time and graph lessons. */
import {box,dot,hop,line,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';

// ---- Time. Times are minutes after midnight.
const two=(n:number)=>String(n).padStart(2,'0');
/** 14:05 as “2:05”. */
export const t12=(t:number)=>`${Math.floor(t/60)%12||12}:${two(t%60)}`;
/** 14:05 as “14:05”. */
export const t24=(t:number)=>`${two(Math.floor(t/60)%24)}:${two(t%60)}`;
/** Where a time sits on a line that runs from `from` to `to` across the board. It matches the finger on a slide. */
export const at=(from:number,to:number,x0=12,x1=148)=>(t:number)=>x0+(x1-x0)*(t-from)/(to-from);
export interface Line {from:number;to:number;y:number;tick?:number;/** Which times to write. */show?:number[];fmt?:(t:number)=>string;x0?:number;x1?:number}
export const timeline=(id:string,o:Line):Picture=>{const x=at(o.from,o.to,o.x0,o.x1),tick=o.tick??10,n=Math.round((o.to-o.from)/tick),fmt=o.fmt??t12,show=o.show??[];
 return [line(`${id}l`,x(o.from),o.y,x(o.to),o.y,'ink',{w:1.2}),...Array.from({length:n+1},(_,i)=>{const t=o.from+i*tick,big=t%60===0;return line(`${id}m${t}`,x(t),o.y-(big?3.4:1.8),x(t),o.y+(big?3.4:1.8),'ink',{w:big?1.1:.6});}),...show.map(t=>text(`${id}n${t}`,x(t),o.y+11,fmt(t),7.5))];};
/** A labelled jump along a timeline. */
export const jump=(id:string,o:Line,a:number,b:number,label:string,up=14,fill:Paint='orange'):Picture=>{const x=at(o.from,o.to,o.x0,o.x1);return hop(id,x(a),x(b),o.y-4,label,up,fill);};
/** A round marker on a timeline. */
export const mark=(id:string,o:Line,t:number,fill:Paint='red',r=3.6):Shape=>dot(id,at(o.from,o.to,o.x0,o.x1)(t),o.y,r,fill);

// ---- Graphs.
/** Upright bars. `y` is the floor, `h` the height of `max`. A number is written only on the lines in `labels`. */
export const barGraph=(id:string,o:{x:number;y:number;w:number;h:number;max:number;step:number;names:string[];values:number[];labels?:(v:number)=>boolean;fill?:Paint|Paint[];title?:string}):Picture=>{const n=o.values.length,col=o.w/n,out:Picture=[];
 for(let v=0;v<=o.max;v+=o.step){const y=o.y-o.h*v/o.max;out.push(line(`${id}g${v}`,o.x,y,o.x+o.w,y,v?'grey':'ink',{w:v?.35:1}));if(!o.labels||o.labels(v))out.push(text(`${id}v${v}`,o.x-3,y+2.4,String(v),6.8,'ink',{at:'end'}));}
 o.values.forEach((v,i)=>{const h=o.h*v/o.max,x=o.x+col*(i+.5);out.push(box(`${id}b${i}`,x,o.y-h/2,col*.56,Math.max(.1,h),Array.isArray(o.fill)?o.fill[i]:o.fill??'blue',undefined,{flat:true,r:.8}),text(`${id}t${i}`,x,o.y+8.5,o.names[i],7));});
 if(o.title)out.push(text(`${id}title`,o.x+o.w/2,o.y-o.h-6,o.title,7.5));return out;};
/** Where the top of the value `v` is on a graph with floor `y` and height `h` for `max`. */
export const up=(y:number,h:number,max:number)=>(v:number)=>y-h*v/max;
/** A line graph. Points sit evenly from x to x+w. */
export const lineGraph=(id:string,o:{x:number;y:number;w:number;h:number;max:number;step:number;names:string[];values:number[];labels?:(v:number)=>boolean;title?:string;fill?:Paint;dots?:boolean}):Picture=>{const n=o.values.length,px=(i:number)=>o.x+o.w*i/(n-1),py=up(o.y,o.h,o.max),out:Picture=[],fill=o.fill??'blue';
 for(let v=0;v<=o.max;v+=o.step){out.push(line(`${id}g${v}`,o.x,py(v),o.x+o.w,py(v),v?'grey':'ink',{w:v?.35:1}));if(!o.labels||o.labels(v))out.push(text(`${id}v${v}`,o.x-5,py(v)+2.4,String(v),6.8,'ink',{at:'end'}));}
 o.names.forEach((t,i)=>{out.push(line(`${id}c${i}`,px(i),o.y,px(i),o.y+2,'ink',{w:.8}),text(`${id}t${i}`,px(i),o.y+9,t,6.8));});
 for(let i=1;i<n;i++)out.push(line(`${id}s${i}`,px(i-1),py(o.values[i-1]),px(i),py(o.values[i]),fill,{w:1.8}));
 if(o.dots!==false)o.values.forEach((v,i)=>out.push(dot(`${id}p${i}`,px(i),py(v),2.6,fill)));
 if(o.title)out.push(text(`${id}title`,o.x+o.w/2,o.y-o.h-6,o.title,7.5));return out;};
/** A pie chart with slices of any size, drawn at true angles. `v` is each slice as a number out of the whole. */
export const wheel=(id:string,x:number,y:number,r:number,parts:{v:number;fill:Paint;t?:string;out?:number}[],size=7):Picture=>{const all=parts.reduce((n,p)=>n+p.v,0);let at=0;const slices:Picture=[],words:Picture=[];
 parts.forEach((p,i)=>{const from=360*at/all,to=360*(at+p.v)/all,mid=(from+to)/2*Math.PI/180,far=p.out??.62;at+=p.v;slices.push({id:`${id}${i}`,k:'pie',x,y,r,from,to,fill:p.fill});if(p.t)words.push(text(`${id}w${i}`,x+Math.sin(mid)*r*far,y-Math.cos(mid)*r*far+size*.35,p.t,size,far>1?'ink':(['blue','teal','green','red','purple','brown','ink'].includes(p.fill)?'white':'ink')));});
 return [...slices,...words];};
/** Bars lying down, so the finger can pull one along: 0 sits at x 12 and `max` at x 148, just as on a slide. */
export const sideBars=(id:string,o:{max:number;step:number;rows:{name:string;v:number;fill?:Paint;read?:boolean}[];labels?:(v:number)=>boolean}):Picture=>{const x=(v:number)=>12+136*v/o.max,n=o.rows.length,top=n>2?6:n>1?16:28,gap=n>2?22:26,floor=top+n*gap,out:Picture=[];
 for(let v=0,i=0;v<=o.max;v+=o.step,i++){out.push(line(`${id}g${i}`,x(v),top,x(v),floor,v?'grey':'ink',{w:v?.4:1.1}));if(!o.labels||o.labels(v))out.push(text(`${id}v${i}`,x(v),floor+9,String(v),7));}
 o.rows.forEach((r,i)=>{const y=top+i*gap;out.push(text(`${id}t${i}`,14,y+7,r.name,7.5,'ink',{at:'start'}),box(`${id}b${i}`,(x(0)+x(r.v))/2,y+14,Math.max(.1,x(r.v)-x(0)),10,r.fill??'blue',undefined,{flat:true,r:.8}));if(r.v>0)out.push(dot(`${id}d${i}`,x(r.v),y+14,r.read===undefined?.1:3.4,'red'));if(r.read)out.push(text(`${id}r${i}`,Math.max(56,Math.min(146,x(r.v)+4)),y+7,String(r.v),9,'red'));});return out;};
