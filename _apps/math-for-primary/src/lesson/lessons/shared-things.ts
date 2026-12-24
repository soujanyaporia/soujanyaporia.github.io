import {box,dot,line,pic,text} from '../../stage/kit';
import type {Paint,Pic,Picture,Shape} from '../../stage/types';

/** A real clock. Hands are turned (not stretched), so they sweep round like true hands. Hours and minutes may run past 12 and 60. */
export const clock=(id:string,x:number,y:number,r:number,h:number,m:number,o:{fives?:boolean;hourOnly?:boolean}={}):Picture=>{
 const T=h*60+m,hand=(k:string,rot:number,len:number,w:number,fill:Paint):Shape=>({id:`${id}${k}`,k:'poly',x,y,rot,fill,pts:[[-w,w*1.8],[w,w*1.8],[w*.7,-len+w*2],[0,-len],[-w*.7,-len+w*2]]});
 const at=(d:number,l:number):[number,number]=>[x+Math.sin(d*Math.PI/180)*l,y-Math.cos(d*Math.PI/180)*l];
 return [dot(`${id}face`,x,y,r,'white'),
  ...Array.from({length:60},(_,i)=>{const five=i%5===0,[a,b]=at(i*6,r*(five?.88:.93)),[c,d]=at(i*6,r*.98);return line(`${id}k${i}`,a,b,c,d,five?'ink':'grey',{w:r*(five?.028:.012)});}),
  ...Array.from({length:12},(_,i)=>{const [a,b]=at((i+1)*30,r*.73),z=Math.max(5.6,r*.18);return text(`${id}n${i}`,a,b+z*.35,String(i+1),z);}),
  ...(o.fives?Array.from({length:12},(_,i)=>{const [a,b]=at(i*30,r+5.5);return text(`${id}f${i}`,a,b+2.2,String(i*5),6,'red');}):[]),
  hand('h',T/2,r*.52,r*.05,'ink'),...(o.hourOnly?[]:[hand('m',T*6,r*.93,r*.032,'red')]),dot(`${id}mid`,x,y,r*.07,'ink')];};

/** A centimetre ruler. `x0` is where the 0 mark is, `y` its top edge, `u` one centimetre. The wood starts a little before 0, as on a real ruler. */
export const ruler=(id:string,x0:number,y:number,u:number,n:number):Picture=>[box(`${id}wood`,x0+u*n/2,y+9,u*n+10,18,'yellow',undefined,{flat:true,line:true,r:1.5}),
 ...Array.from({length:n*2+1},(_,i)=>line(`${id}k${i}`,x0+u*i/2,y,x0+u*i/2,y+(i%2?3:5.5),'ink',{w:i%2?.35:.7})),
 ...Array.from({length:n+1},(_,i)=>text(`${id}n${i}`,x0+u*i,y+13,String(i),Math.min(7,u*.72)))];
/** A pencil whose flat end is at x1 and whose point is at x2. */
export const pencil=(id:string,x1:number,x2:number,y:number,h=9,fill:Paint='orange'):Picture=>{const tip=Math.min(9,(x2-x1)*.3);return [
 {id:`${id}b`,k:'poly',x:x1,y,pts:[[0,-h/2],[x2-x1-tip,-h/2],[x2-x1-tip,h/2],[0,h/2]],fill,line:true},
 {id:`${id}t`,k:'poly',x:x2-tip,y,pts:[[0,-h/2],[tip,0],[0,h/2]],fill:'pale',line:true},
 {id:`${id}g`,k:'poly',x:x2-tip*.35,y,pts:[[0,-h*.18],[tip*.35,0],[0,h*.18]],fill:'ink'}];};

/** Singapore coins, sized true to each other (millimetres across). "$1" is a dollar; the rest are cents. */
const MM:Record<string,number>={'5':16.75,'10':18.5,'20':21,'50':23,'$1':24.65};
export const coin=(id:string,x:number,y:number,v:string,u=.72,d=0):Shape=>dot(id,x,y,MM[v]*u/2,v==='$1'||v==='5'?'yellow':'grey',v==='$1'?v:v+'¢',d);
/** Singapore notes, sized true to each other. */
const NOTE:Record<string,[number,number,Paint]>={'$2':[126,63,'purple'],'$5':[133,66,'green'],'$10':[141,69,'red'],'$50':[156,74,'blue'],'$100':[162,77,'orange']};
export const note=(id:string,x:number,y:number,v:string,u=.2,d=0):Shape=>{const [w,h,fill]=NOTE[v];return box(id,x,y,w*u,h*u,fill,v,{r:1.6,size:Math.min(10,h*u*.6),ink:'white',...(d?{d}:{})});};

/** A flat shape on its own: square, rectangle, triangle, circle, half or quarter circle. `s` is about how wide it is. */
export type Kind='square'|'rect'|'tri'|'circle'|'half'|'quarter';
export const shape=(id:string,k:Kind,x:number,y:number,s:number,fill:Paint,rot=0):Shape=>{
 if(k==='circle')return {id,k:'pie',x,y,r:s/2,from:0,to:360,fill,rot};
 // A slice turns about its point, so the point is moved round with it and the shape stays where it was put.
 const turned=(dx:number,dy:number)=>{const a=rot*Math.PI/180;return {x:x+dx*Math.cos(a)-dy*Math.sin(a),y:y+dx*Math.sin(a)+dy*Math.cos(a)};};
 if(k==='half')return {id,k:'pie',...turned(0,s/4),r:s/2,from:-90,to:90,fill,rot};
 if(k==='quarter')return {id,k:'pie',...turned(-s*.37,s*.37),r:s*.74,from:0,to:90,fill,rot};
 const pts:[number,number][]=k==='square'?[[-s*.4,-s*.4],[s*.4,-s*.4],[s*.4,s*.4],[-s*.4,s*.4]]:k==='rect'?[[-s*.55,-s*.28],[s*.55,-s*.28],[s*.55,s*.28],[-s*.55,s*.28]]:[[0,-s*.46],[s*.52,s*.4],[-s*.52,s*.4]];
 return {id,k:'poly',x,y,pts,fill,line:true,rot};};

/** A picture graph: one row per name, a picture for every mark. */
export const rows=(id:string,list:{t:string;n:number;p:Pic}[],o:{x?:number;y?:number;gap?:number;step?:number;w?:number}={}):Picture=>{const x=o.x??34,y=o.y??20,g=o.gap??22,s=o.step??16,w=o.w??13;return list.flatMap((r,j)=>[text(`${id}t${j}`,x-6,y+j*g+3,r.t,8,'ink',{at:'end'}),...Array.from({length:r.n},(_,i)=>pic(`${id}${j}_${i}`,r.p,x+s*(i+.5),y+j*g,w,i*40))]);};
