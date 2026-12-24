import {axis,box,dot,frac,line,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';

/** One whole square. x, y is its top left, s its side. `n` hundredths are coloured, filling strip after strip.
 *  `cut` is 1 (whole), 10 (tenths) or 100 (hundredths). */
export function square(id:string,x:number,y:number,s:number,n:number,cut:1|10|100=100,fill:Paint|((i:number)=>Paint)='blue'):Picture{
 const u=s/10,out:Picture=[box(`${id}bg`,x+s/2,y+s/2,s,s,'white',undefined,{flat:true,r:.6})];
 for(let i=0;i<n;i++)out.push(box(`${id}c${i}`,x+u*(Math.floor(i/10)+.5),y+u*(i%10+.5),u,u,typeof fill==='function'?fill(i):fill,undefined,{flat:true,r:0}));
 for(let k=1;k<10;k++){if(cut>=10)out.push(line(`${id}v${k}`,x+u*k,y,x+u*k,y+s,'grey',{w:cut===100?.55:.8}));if(cut===100)out.push(line(`${id}h${k}`,x,y+u*k,x+s,y+u*k,'grey',{w:.4}));}
 out.push(line(`${id}t`,x,y,x+s,y,'ink',{w:.8}),line(`${id}b`,x,y+s,x+s,y+s,'ink',{w:.8}),line(`${id}l`,x,y,x,y+s,'ink',{w:.8}),line(`${id}r`,x+s,y,x+s,y+s,'ink',{w:.8}));
 return out;}

export interface Ruler {x1?:number;x2?:number;y?:number;/** Which of the eleven marks get a number. */show?:number[]|'all'|'ends';size?:number}
/** A stretch of the number line from lo to hi, cut into ten equal steps. */
export function ruler(id:string,lo:number,hi:number,places:number,o:Ruler={}):Picture{
 const x1=o.x1??10,x2=o.x2??150,y=o.y??48,show=o.show??'all',out:Picture=[line(`${id}line`,x1,y,x2,y,'ink',{w:1.1})];
 for(let i=0;i<=10;i++){const x=x1+(x2-x1)*i/10,big=i===0||i===10;out.push(line(`${id}m${i}`,x,y-(big?4:2.6),x,y+(big?4:2.6),'ink',{w:big?1.2:.8}));
  if((show==='all'&&(places<2||i%2===0))||(show==='ends'?big:Array.isArray(show)&&show.includes(i)))out.push(text(`${id}n${i}`,x,y+11,(lo+(hi-lo)*i/10).toFixed(places),o.size??(places>2?5.6:6.6)));}
 return out;}
/** Where a number sits on that ruler. */
export const on=(v:number,lo:number,hi:number,x1=10,x2=150)=>axis(x1,x2,lo,hi)(v);

/** Columns of a place-value chart. A power is 1 for tens, 0 for ones, -1 for tenths and so on. */
export interface Chart {from:number;to:number;w?:number;y?:number}
const left=(c:Chart)=>80-(c.from-c.to+1)*(c.w??24)/2;
/** The middle of a column. */
export const col=(c:Chart,p:number)=>left(c)+(c.from-p+.5)*(c.w??24);
/** The headings (written as numbers: 10, 1, a tenth…), the column backs and the point. `y` is the middle of the digit row. */
export function heads(c:Chart,hot?:number):Picture{const w=c.w??24,y=c.y??52,out:Picture=[];
 for(let p=c.from;p>=c.to;p--){const x=col(c,p);out.push(box(`col${p}`,x,y,w-2,26,hot===p?'yellow':'pale',undefined,{flat:true,line:true,r:2}),p>=0?text(`head${p}`,x,y-20,String(10**p),8,'blue'):frac(`head${p}`,x,y-23,1,10**-p,7,'blue'));}
 if(c.to<0)out.push(dot('point',left(c)+(c.from+1)*w,y+8,2,'ink'));
 return out;}
/** A number's digits standing in the chart. `shift` moves every digit that many places bigger.
 *  Digits keep their id as they move, so they can be seen to slide. */
export function digits(c:Chart,n:string,shift=0,id='d',fill:Paint='ink',size=16):Picture{const [a,b='']=n.split('.'),y=c.y??52;
 return [...a+b].flatMap((d,i)=>{const p=a.length-1-i+shift;return p>c.from||p<c.to?[]:[text(`${id}${i}`,col(c,p),y+size*.36,d,size,fill)];});}

/** A written sum with the points lined up (or, with `right`, with the last digits lined up, which is the slip).
 *  `px` is where the point stands, `y` the first row. `ans` may be shorter while it is being worked out. */
export function sum(a:string,b:string,op:'+'|'−',ans='',o:{px?:number;y?:number;dx?:number;size?:number;right?:boolean}={}):Picture{
 const px=o.px??80,y=o.y??22,dx=o.dx??12,z=o.size??15,out:Picture=[];
 const places=(n:string)=>{const i=n.indexOf('.');return i<0?0:n.length-1-i;};
 const row=(id:string,n:string,yy:number,shift:number,fill:Paint='ink')=>{const dot=n.indexOf('.'),point=dot<0?n.length:dot;[...n].forEach((d,i)=>{if(d===' ')return;const k=i-point;out.push(text(`${id}${k<0?'i'+-k:k===0?'p':'d'+k}`,px+(k+shift)*dx,yy,d,z,fill));});};
 const widest=Math.max(places(a),places(b));
 row('a',a,y,o.right?widest-places(a):0);row('b',b,y+z*1.3,o.right?widest-places(b):0);
 const before=Math.max(...[a,b,ans].map(n=>n?(n.indexOf('.')<0?n.length:n.indexOf('.')):0));
 out.push(text('op',px-(before+.9)*dx,y+z*1.3,op,z),line('rule',px-(before+1.4)*dx,y+z*1.75,px+(widest+.7)*dx,y+z*1.75,'ink',{w:1.2}));
 if(ans)row('s',ans,y+z*2.9,0,'blue');else out.push(box('slot',px,y+z*2.55,(before+widest+1)*dx,z*1.2,'pale',undefined,{flat:true,r:2}));
 return out;}

/** A sum or a number in big letters, with a line of working under it. */
export const big=(t:string,u=''):Picture=>[text('q',80,u?40:52,t,Math.min(24,250/t.length)),...(u?[text('u',80,68,u,Math.min(13,270/u.length),'blue')]:[])];
/** A number digit by digit in boxes, to point at one of them. Ids are g0, g1 and so on, counting the point. */
export const boxed=(t:string,hot=-1):Picture=>[...t].map((d,i)=>{const x=80+(i-(t.length-1)/2)*23;return d==='.'?box(`g${i}`,x,52,7,30,'none','.',{size:28,flat:true}):box(`g${i}`,x,45,20,34,i===hot?'yellow':'white',d,{size:22,line:true});});
/** A number on a chart from hundreds to thousandths, after its digits move `k` places bigger. A grey 0 holds any empty place. */
export const moved=(n:string,k=0,label=''):Picture=>{const c:Chart={from:2,to:-3,w:25},[a,b='']=n.split('.'),top=a.length-1+k,low=k-b.length,zeros:number[]=[];
 for(let p=0;p>top;p--)zeros.push(p);for(let p=0;p<low;p++)zeros.push(p);
 /* A 0 that lands left of the first real digit, above the ones, is not written. */
 const lead=(a+b).search(/[1-9]/),extra=(p:number)=>p>0&&p>top-lead,shown=digits(c,n,k).filter((_,i)=>!extra([...a+b].map((__,j)=>top-j).filter(p=>p<=c.from&&p>=c.to)[i]));
 return [...heads(c),...shown,...zeros.map(p=>text(`z${p}`,col(c,p),58,'0',16,'grey')),...(label?[text('lab',80,82,label,11,'blue')]:[])];};
