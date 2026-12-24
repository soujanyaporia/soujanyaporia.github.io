import {box,dot,line,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';

/** Pictures shared by the ratio and algebra lessons: drink cups, equal-unit bars, mystery bags and a balance. */

/** A glass of drink. x and y are its centre; `w` wide and a little taller. */
export const cup=(id:string,x:number,y:number,fill:Paint,w=9,d=0):Picture=>{const h=w*1.3;return [
 {id:`${id}g`,k:'poly',x,y,pts:[[-w/2,-h/2],[w/2,-h/2],[w*.36,h/2],[-w*.36,h/2]],fill:'white',line:true,d},
 {id,k:'poly',x,y,pts:[[-w*.44,-h*.24],[w*.44,-h*.24],[w*.34,h*.44],[-w*.34,h*.44]],fill,d}];};
/** A row of glasses: groups of colours in order, with a small gap between groups. x is the left edge of the first. */
export const cups=(id:string,x:number,y:number,groups:{n:number;fill:Paint}[],w=9,gap=1.5,space=5):Picture=>{let at=x;const out:Picture=[];groups.forEach((g,j)=>{for(let i=0;i<g.n;i++){out.push(...cup(`${id}${j}_${i}`,at+w/2,y,g.fill,w,(j*3+i)*30));at+=w+gap;}at+=space;});return out;};
/** n equal units side by side. x is the left edge, y the middle, each unit u wide. */
export const units=(id:string,x:number,y:number,n:number,u:number,fill:Paint,t='',h=13,size?:number):Picture=>Array.from({length:n},(_,i)=>box(`${id}${i}`,x+u*(i+.5),y,u,h,fill,t||undefined,{flat:true,line:true,r:1,...(size?{size}:{}),...(i?{d:i*30}:{})}));
/** Named bars of equal units, one under another: the ratio drawn true. */
export const rows=(id:string,list:{name:string;n:number;fill:Paint;t?:string}[],o:{x?:number;y?:number;u?:number;h?:number;gap?:number;size?:number}={}):Picture=>{const x=o.x??44,y=o.y??28,u=o.u??18,h=o.h??14,gap=o.gap??20;return list.flatMap((r,j)=>[text(`${id}n${j}`,x-4,y+j*gap+2.8,r.name,8,'ink',{at:'end'}),...units(`${id}${j}_`,x,y+j*gap,r.n,u,r.fill,r.t??'',h,o.size)]);};
/** A mystery bag. x and y are its centre; the letter on it is the number of marbles inside. */
export const bag=(id:string,x:number,y:number,w=14,label='x',fill:Paint='brown',d=0):Picture=>{const h=w*1.14;return [
 {id,k:'poly',x,y,pts:[[-w*.16,-h*.5],[w*.16,-h*.5],[w*.1,-h*.3],[w*.42,-h*.08],[w*.5,h*.24],[w*.4,h*.5],[-w*.4,h*.5],[-w*.5,h*.24],[-w*.42,-h*.08],[-w*.1,-h*.3]],fill,line:true,d},
 line(`${id}s`,x-w*.17,y-h*.3,x+w*.17,y-h*.3,'yellow',{w:w*.08,d}),
 ...(label?[text(`${id}t`,x,y+h*.3,label,Math.max(6.6,w*.58),'white',{d})]:[])];};
/** One marble. */
export const marble=(id:string,x:number,y:number,r=3.4,fill:Paint='blue',d=0):Shape=>dot(id,x,y,r,fill,undefined,d);
/** Left and right pan centres of `balance`. */
export const PANS=[38,122] as const;
/** A wide balance. `tip` below 0 dips left, above 0 dips right. */
export const balance=(tip=0,y=62):Picture=>[{id:'foot',k:'poly',x:80,y,pts:[[-11,25],[11,25],[0,2]],fill:'grey'},line('beam',PANS[0],y-tip*5,PANS[1],y+tip*5,'ink',{w:2}),box('panl',PANS[0],y-tip*5+3,66,3,'brown'),box('panr',PANS[1],y+tip*5+3,66,3,'brown')];
/** Bags then marbles standing on one pan. Marbles stack three high. Ids stay put when things are taken away. */
export const load=(id:string,side:0|1,bags:number,ones:number,o:{tip?:number;y?:number;label?:string;w?:number;r?:number;high?:number}={}):Picture=>{const tip=o.tip??0,y=o.y??62,w=o.w??14,r=o.r??3.2,high=o.high??3,top=y+(side?tip:-tip)*5+1.2;const cols=Math.ceil(ones/high),bw=bags*(w+1.5),total=bw+(bags&&cols?3:0)+cols*r*2.3;let at=PANS[side]-total/2;const out:Picture=[];
 for(let i=0;i<bags;i++){out.push(...bag(`${id}b${i}`,at+w/2,top-w*.57,w,o.label??'x'));at+=w+1.5;}
 if(bags&&cols)at+=3;for(let i=0;i<ones;i++)out.push(marble(`${id}u${i}`,at+r+Math.floor(i/high)*r*2.3,top-r*1.1-(i%high)*r*2.15,r));return out;};
/** `bags` mystery bags then `ones` loose marbles in a row centred on x. Loose marbles stand two high. */
export const group=(id:string,x:number,y:number,bags:number,ones:number,o:{w?:number;label?:string;r?:number}={}):Picture=>{const w=o.w??18,r=o.r??4,cols=Math.ceil(ones/2),bw=bags*(w+2),gap=bags&&cols?4:0,total=bw+gap+cols*r*2.4;let at=x-total/2;const out:Picture=[];
 for(let i=0;i<bags;i++){out.push(...bag(`${id}b${i}`,at+w/2,y,w,o.label??'x'));at+=w+2;}
 at+=gap;for(let i=0;i<ones;i++)out.push(marble(`${id}u${i}`,at+r*1.2+Math.floor(i/2)*r*2.4,y+w*.57-r-(i%2)*r*2.3,r));return out;};
