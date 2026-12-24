import {box,line,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';

export const fmt=(n:number)=>n.toLocaleString('en-SG');
/** Place names, biggest first. */
export const FIVE=['10,000','1,000','100','10','1'],FOUR=['1,000','100','10','1'],THREE=['100','10','1'];
/** The middle of column i when `n` columns of width w are centred on the board. */
export const colX=(i:number,n:number,w=28)=>80-n*w/2+w*(i+.5);
export const heads=(names:string[],y=12,w=28):Picture=>names.map((t,i)=>text(`h${i}`,colX(i,names.length,w),y,t,7,'blue'));
/** A number as one card per digit, under the place names. A card keeps its id by its place, so it rolls when the number changes. */
export const row=(id:string,value:number,places:number,y:number,o:{w?:number;h?:number;hot?:number[];fill?:Paint}={}):Picture=>{const w=o.w??28,h=o.h??22,s=String(value).padStart(places,' ');return Array.from({length:places},(_,i)=>box(`${id}${places-1-i}`,colX(i,places,w),y,w-2,h,o.hot?.includes(places-1-i)?'yellow':o.fill??'white',s[i].trim(),{size:Math.min(14,h*.66),flat:true,line:true,r:2}));};
/** Place names with one number under them. */
export const chartOf=(value:number,names=FIVE,hot:number[]=[],y=48,w=28):Picture=>[...heads(names,y-19,w),...row('d',value,names.length,y,{w,hot})];
/** Two numbers lined up place under place. `hot` are places counted from the ones. */
export const two=(a:number,b:number,hot:number[]=[],names=FIVE):Picture=>[...heads(names),...row('a',a,names.length,30,{hot}),...row('b',b,names.length,58,{hot})];
/** Lines of working, one under another. */
export const lines=(id:string,list:string[],o:{x?:number;y?:number;size?:number;gap?:number;fill?:Paint}={}):Picture=>{const size=o.size??10,gap=o.gap??size*1.6,y=o.y??45-gap*(list.length-1)/2+size*.3;return list.map((t,i)=>text(`${id}${i}`,o.x??80,y+gap*i,t,size,o.fill??'ink'));};
/** n square tiles set out in rows. Tiles keep their ids, so they march into each new shape. Left over tiles turn red. */
export const tiles=(n:number,rows:number,o:{x?:number;y?:number;w?:number;h?:number;cell?:number;fill?:Paint;id?:string}={}):Picture=>{const cols=Math.floor(n/rows)||1,left=n-cols*Math.min(rows,n),down=Math.min(rows,n)+(left>0?1:0),c=Math.min(o.cell??13,(o.w??140)/Math.max(cols,left),(o.h??60)/down),x=(o.x??80)-cols*c/2,y=(o.y??45)-down*c/2;return Array.from({length:n},(_,i)=>{const extra=i>=cols*Math.min(rows,n),j=extra?i-cols*Math.min(rows,n):i;return box(`${o.id??'t'}${i}`,x+c*(j%cols+.5),y+c*((extra?Math.min(rows,n):Math.floor(j/cols))+.5),c*.9,c*.9,extra?'red':o.fill??'blue',undefined,{flat:true,r:c*.12});});};
/** A string `len` units long cut into pieces of `k`. Any short end is red. */
export const cut=(id:string,len:number,k:number,y:number,u:number,fill:Paint,x=80-len*u/2):Picture=>{const n=Math.floor(len/k),r=len-n*k,out:Picture=Array.from({length:n},(_,i)=>box(`${id}${i}`,x+u*k*(i+.5),y,u*k-.8,12,fill,k*u>=7?String(k):undefined,{size:7,flat:true,r:1.5}));if(r)out.push(box(`${id}r`,x+u*(n*k+r/2),y,u*r-.8,12,'red',r*u>=7?String(r):undefined,{size:7,flat:true,r:1.5}));return out;};
/** Two hoppers from 0 on one number line: jumps of `a` above, jumps of `b` below, each as far as `to`. */
export const trains=(a:number,b:number,max:number,toA:number,toB=toA,marks:number[]=[]):Picture=>{const at=(v:number)=>10+140*v/max,y=46,out:Picture=[line('nl',at(0),y,at(max),y,'ink',{w:1})];for(let v=0;v<=max;v++)out.push(line(`m${v}`,at(v),y-1.6,at(v),y+1.6,'ink',{w:.7}));const seen=new Set([0,...marks]);const hops=(k:string,s:number,to:number,up:number,fill:Paint)=>{for(let i=1;i*s<=to;i++){out.push({id:`${k}${i}`,k:'hop',x:at((i-1)*s),y:y+(up>0?-2:2),x2:at(i*s),y2:y+(up>0?-2:2),up,fill,arrow:true,w:1.2});seen.add(i*s);}};hops('u',a,toA,15,'blue');hops('v',b,toB,-15,'orange');for(const v of seen){const both=v>0&&v<=toA&&v<=toB&&v%a===0&&v%b===0;out.push(both?box(`n${v}`,at(v),y,11,10,'yellow',String(v),{size:7,flat:true,r:2}):text(`n${v}`,at(v),y+(v%a===0&&v<=toA&&v>0?-18:v===0?10:23),String(v),7,v===0?'ink':v%a===0&&v<=toA?'blue':'orange'));}return out;};
/** A rectangle split by place, drawn to scale: across × down. `show` lists the pieces (row_column) whose product is written. */
export const area=(across:number[],down:number[],o:{show?:string[];hot?:string[];u?:number;sides?:boolean}={}):Picture=>{const W=across.reduce((a,b)=>a+b,0),H=down.reduce((a,b)=>a+b,0),u=o.u??Math.min(126/W,62/H),x0=88-W*u/2,y0=50-H*u/2,out:Picture=[];let y=y0;down.forEach((h,r)=>{let x=x0;across.forEach((w,c)=>{const id=`p${r}_${c}`,show=o.show?.includes(id);out.push(box(id,x+w*u/2,y+h*u/2,w*u,h*u,o.hot?.includes(id)?'yellow':(['sky','lime','pink','pale'] as Paint[])[(r*across.length+c)%4],show?fmt(w*h):undefined,{size:Math.max(6,Math.min(10,h*u*.6,w*u/(fmt(w*h).length*.66))),flat:true,line:true,r:.6}));if(!r&&o.sides!==false)out.push(text(`w${c}`,x+w*u/2,y0-3,String(w),8,'blue'));x+=w*u;});if(o.sides!==false)out.push(text(`h${r}`,x0-3,y+h*u/2+3,String(h),8,'orange',{at:'end'}));y+=h*u;});return out;};
/** A row of number cards with the change written over each gap. */
export const seq=(terms:(string|number)[],gaps:string[]=[],o:{hot?:number[];y?:number}={}):Picture=>{const n=terms.length,w=Math.min(38,154/n),y=o.y??52,out:Picture=[];terms.forEach((t,i)=>out.push(box(`s${i}`,colX(i,n,w),y,w-4,18,o.hot?.includes(i)?'yellow':t==='?'?'pale':'white',typeof t==='number'?fmt(t):t,{size:8.5,flat:true,line:true})));gaps.forEach((g,i)=>{if(!g)return;const x=colX(i,n,w),x2=colX(i+1,n,w);out.push({id:`j${i}`,k:'hop',x,y:y-11,x2,y2:y-11,up:13,fill:'orange',arrow:true} as Shape,text(`g${i}`,(x+x2)/2,y-26,g,8,'orange'));});return out;};
/** Cards to tap or drag, in a row. */
export const cards=(id:string,list:(string|number)[],y:number,o:{w?:number;fill?:Paint;size?:number;h?:number}={}):Picture=>{const w=o.w??26;return list.map((t,i)=>box(`${id}${i}`,colX(i,list.length,w),y,w-4,o.h??16,o.fill??'white',String(t),{size:o.size??9,line:true}));};
/** Lines of working on a soft card, big enough to read on their own. */
export const work=(list:string[],size=12):Picture=>[box('card',80,45,136,58,'pale','',{flat:true}),...lines('w',list,{size})];
