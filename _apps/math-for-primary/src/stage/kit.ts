import {bounds} from './measure';
import type {Paint,Pic,Picture,Shape} from './types';

/** Ready-made parts for pictures. Every one takes an id, so its pieces glide between pictures. */
export const text=(id:string,x:number,y:number,t:string,size=8,fill:Paint='ink',more:{bold?:boolean;at?:'start'|'middle'|'end';d?:number;o?:number}={}):Shape=>({id,k:'text',x,y,t,size,fill,bold:true,...more});
export const box=(id:string,x:number,y:number,w:number,h:number,fill:Paint,t?:string,more:Partial<Extract<Shape,{k:'box'}>>={}):Shape=>({id,k:'box',x,y,w,h,fill,...(t!==undefined?{t}:{}),...more});
export const dot=(id:string,x:number,y:number,r:number,fill:Paint,t?:string,d=0):Shape=>({id,k:'dot',x,y,r,fill,...(t!==undefined?{t}:{}),...(d?{d}:{})});
export const pic=(id:string,n:Pic,x:number,y:number,w=14,d=0):Shape=>({id,k:'pic',n,x,y,w,...(d?{d}:{})});
export const line=(id:string,x:number,y:number,x2:number,y2:number,fill:Paint='ink',more:{w?:number;arrow?:boolean;dash?:boolean;d?:number}={}):Shape=>({id,k:'line',x,y,x2,y2,fill,...more});
export const frac=(id:string,x:number,y:number,n:number|string,b:number|string,size=10,fill:Paint='ink'):Shape=>({id,k:'frac',x,y,n:String(n),b:String(b),size,fill});
export const brace=(id:string,x:number,x2:number,y:number,t:string,more:{over?:boolean;fill?:Paint;size?:number}={}):Shape=>({id,k:'brace',x,x2,y,t,...more});
/** Many of one thing in rows. `cols` in a row; x and y are the centre of the first one. */
export const dots=(id:string,n:number,o:{x:number;y:number;cols?:number;gap?:number;r?:number;fill?:Paint|((i:number)=>Paint);lag?:number}):Picture=>Array.from({length:n},(_,i)=>{const c=o.cols??5,g=o.gap??9;return dot(`${id}${i}`,o.x+i%c*g,o.y+Math.floor(i/c)*g,o.r??3.6,typeof o.fill==='function'?o.fill(i):o.fill??'blue',undefined,i*(o.lag??25));});
export const pics=(id:string,name:Pic,n:number,o:{x:number;y:number;cols?:number;gap?:number;w?:number;lag?:number}):Picture=>Array.from({length:n},(_,i)=>{const c=o.cols??5,g=o.gap??14;return pic(`${id}${i}`,name,o.x+i%c*g,o.y+Math.floor(i/c)*g,o.w??12,i*(o.lag??25));});
/** Place-value blocks: hundreds as squares, tens as rods, ones as cubes. x is the left edge, y the bottom. One cube is `u` wide. */
export const blocks=(id:string,x:number,y:number,h:number,t:number,o:number,u=3.6):Picture=>{const out:Picture=[];let at=x;
 for(let i=0;i<h;i++){out.push(box(`${id}h${i}`,at+u*5,y-u*5,u*10,u*10,'green',undefined,{r:1}));for(let k=1;k<10;k++)out.push(line(`${id}h${i}v${k}`,at+u*k,y-u*10+.4,at+u*k,y-.4,'white',{w:.35}),line(`${id}h${i}w${k}`,at+.4,y-u*k,at+u*10-.4,y-u*k,'white',{w:.35}));at+=u*10+2.5;}
 for(let i=0;i<t;i++){out.push(box(`${id}t${i}`,at+u/2,y-u*5,u,u*10,'blue',undefined,{r:.8}));for(let k=1;k<10;k++)out.push(line(`${id}t${i}k${k}`,at+.3,y-u*k,at+u-.3,y-u*k,'white',{w:.35}));at+=u+1.7;}
 if(t)at+=2;for(let i=0;i<o;i++)out.push(box(`${id}o${i}`,at+u/2+Math.floor(i/5)*(u+1.6),y-u/2-(i%5)*(u+1.2),u,u,'yellow',undefined,{r:.8}));return out;};
/** A bar cut into parts drawn to scale: the model used in Singapore classrooms. x is the left edge, y the middle. */
export const bar=(id:string,x:number,y:number,w:number,h:number,parts:{v:number;t?:string;fill?:Paint}[]):Picture=>{const all=parts.reduce((n,p)=>n+p.v,0);let at=x;return parts.map((p,i)=>{const pw=w*p.v/all,s=box(`${id}${i}`,at+pw/2,y,pw,h,p.fill??'blue',p.t,{flat:true,line:true,r:1.2});at+=pw;return s;});};
/** Equal pieces in a strip, some coloured. x is the left edge, y the middle. */
export const strip=(id:string,x:number,y:number,w:number,h:number,n:number,on:number,fill:Paint='orange',label?:(i:number)=>string):Picture=>Array.from({length:n},(_,i)=>box(`${id}${i}`,x+w/n*(i+.5),y,w/n,h,i<on?fill:'white',label?.(i),{flat:true,line:true,r:.8}));
/** A round cake cut into equal slices, some coloured. */
export const pie=(id:string,x:number,y:number,r:number,n:number,on:number,fill:Paint='orange'):Picture=>Array.from({length:n},(_,i)=>({id:`${id}${i}`,k:'pie' as const,x,y,r,from:360/n*i,to:360/n*(i+1),fill:i<on?fill:'white' as Paint}));
/** Squares in rows: areas, arrays and hundred squares. x and y are the top left corner. */
export const grid=(id:string,x:number,y:number,cell:number,cols:number,rows:number,fill:Paint|((c:number,r:number)=>Paint)='sky'):Picture=>Array.from({length:cols*rows},(_,i)=>{const c=i%cols,r=Math.floor(i/cols);return box(`${id}${c}_${r}`,x+cell*(c+.5),y+cell*(r+.5),cell,cell,typeof fill==='function'?fill(c,r):fill,undefined,{flat:true,line:true,r:.4});});
/** A number line. `at(v)` gives the x for a number. */
export const axis=(x1:number,x2:number,min:number,max:number)=>(v:number)=>x1+(x2-x1)*(v-min)/(max-min);
export const numberLine=(id:string,x1:number,x2:number,y:number,min:number,max:number,step:number,o:{every?:number;size?:number;show?:(v:number)=>string}={}):Picture=>{const at=axis(x1,x2,min,max),n=Math.round((max-min)/step),out:Picture=[line(`${id}line`,x1,y,x2,y,'ink',{w:1.1})];for(let i=0;i<=n;i++){const v=Number((min+i*step).toFixed(6)),big=i%(o.every??1)===0;out.push(line(`${id}m${i}`,at(v),y-(big?3:1.8),at(v),y+(big?3:1.8),'ink',{w:.9}));if(big)out.push(text(`${id}n${i}`,at(v),y+9,o.show?.(v)??String(v),o.size??7));}return out;};
export const hop=(id:string,x:number,x2:number,y:number,t='',up=12,fill:Paint='orange'):Picture=>[{id,k:'hop',x,y,x2,y2:y,up,fill,arrow:true},...(t?[text(`${id}t`,(x+x2)/2,y-up-3.5,t,7.5,fill==='yellow'?'orange':fill)]:[])];
/** A clock face showing hours and minutes. */
export const clock=(id:string,x:number,y:number,r:number,h:number,m:number):Picture=>{const hand=(k:string,deg:number,l:number,w:number,fill:Paint):Shape=>{const a=(deg-90)*Math.PI/180;return line(`${id}${k}`,x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,fill,{w});};return [dot(`${id}face`,x,y,r,'white'),...Array.from({length:12},(_,i)=>{const a=((i+1)*30-90)*Math.PI/180;return text(`${id}n${i}`,x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,String(i+1),r*.2);}),hand('h',(h%12)*30+m/2,r*.44,r*.085,'ink'),hand('m',m*6,r*.66,r*.055,'red'),dot(`${id}mid`,x,y,r*.06,'ink')];};
/** Singapore money: 5, 10, 20, 50 are cents, "$1" is a coin, "$2" and above are notes. */
export const money=(id:string,x:number,y:number,v:string):Shape=>v.startsWith('$')&&v!=='$1'?box(id,x,y,24,13,({'$2':'purple','$5':'green','$10':'red','$50':'blue'} as Record<string,Paint>)[v]??'orange',v,{r:1.6,size:7,ink:'white'}):dot(id,x,y,v==='$1'?7.4:v==='50'?6.8:v==='20'?6.3:v==='10'?5.6:5.2,v==='$1'||v==='5'?'yellow':'grey',v==='$1'?v:v+'¢');
/** Digits under their place names. `digits` runs from the biggest place; use '' for an empty place and '.' for the point. */
export const places=(id:string,x:number,y:number,names:string[],digits:string[],o:{w?:number;hot?:number}={}):Picture=>{const w=o.w??22;return names.flatMap((n,i)=>[box(`${id}b${i}`,x+w*(i+.5),y,w-1.5,20,o.hot===i?'yellow':'white',digits[i],{size:13,line:true,flat:true,r:2}),text(`${id}n${i}`,x+w*(i+.5),y-15,n,Math.min(7,w/ (n.length*.56)))]);};
/** A solid box drawn in 3D: front face w by h with depth d. x and y are the bottom left of the front. */
export const cuboid=(id:string,x:number,y:number,w:number,h:number,d:number,fill:Paint='sky'):Picture=>{const a=d*.55,b=d*.4;return [{id:`${id}f`,k:'poly',x,y,pts:[[0,0],[w,0],[w,-h],[0,-h]],fill,line:true},{id:`${id}t`,k:'poly',x,y,pts:[[0,-h],[a,-h-b],[w+a,-h-b],[w,-h]],fill:'pale',line:true},{id:`${id}s`,k:'poly',x,y,pts:[[w,0],[w+a,-b],[w+a,-h-b],[w,-h]],fill:'grey',line:true}];};
/** Two arms of an angle at x,y. Degrees anticlockwise from pointing right. */
export const angle=(id:string,x:number,y:number,len:number,from:number,to:number,t?:string,fill:Paint='orange'):Picture=>{const e=(a:number,l:number)=>[x+Math.cos(a*Math.PI/180)*l,y-Math.sin(a*Math.PI/180)*l] as const,[ax,ay]=e(from,len),[bx,by]=e(to,len),[tx,ty]=e((from+to)/2,len*.52);return [{id:`${id}c`,k:'arc',x,y,r:len*.28,from,to,fill,w:1.4},line(`${id}a`,x,y,ax,ay,'ink',{w:1.5}),line(`${id}b`,x,y,bx,by,'ink',{w:1.5}),...(t?[text(`${id}t`,tx,ty,t,7.5,fill)]:[])];};
/** A bar chart. */
export const chart=(id:string,x:number,y:number,w:number,h:number,max:number,step:number,bars:{t:string;v:number;fill?:Paint}[]):Picture=>{const n=bars.length,bw=w/n*.58,out:Picture=[];for(let v=0;v<=max;v+=step){const yy=y-h*v/max;out.push(line(`${id}g${v}`,x,yy,x+w,yy,v?'pale':'ink',{w:v?.6:1}),text(`${id}v${v}`,x-3,yy+2.4,String(v),7,'ink',{at:'end'}));}bars.forEach((b,i)=>{const bh=h*b.v/max,cx=x+w/n*(i+.5);out.push(box(`${id}b${i}`,cx,y-bh/2,bw,Math.max(.1,bh),b.fill??'blue',undefined,{flat:true,r:.8}),text(`${id}t${i}`,cx,y+8.5,b.t,7));});return out;};
/** Rows of a table. The first row is the heading. x and y are the top left corner. */
export const table=(id:string,x:number,y:number,widths:number[],rows:string[][],h=12):Picture=>rows.flatMap((r,j)=>{let at=x;return r.map((t,i)=>{const s=box(`${id}${j}_${i}`,at+widths[i]/2,y+h*(j+.5),widths[i],h,j?'white':'sky',t,{flat:true,line:true,r:.3,size:7});at+=widths[i];return s;});});
/** A balance: `tip` below 0 dips left, above 0 dips right. Stand things on `pan(y, side, tip)`. */
export const scale=(id:string,x:number,y:number,tip=0,w=44):Picture=>[{id:`${id}foot`,k:'poly',x,y,pts:[[-9,24],[9,24],[0,2]],fill:'grey'},line(`${id}beam`,x-w,y-tip*5,x+w,y+tip*5,'ink',{w:2}),box(`${id}l`,x-w,y-tip*5+3,34,3,'brown'),box(`${id}r`,x+w,y+tip*5+3,34,3,'brown')];
/** Where the top of a pan is, for the same `tip`. */
export const pan=(y:number,side:'left'|'right',tip=0)=>y+(side==='left'?-1:1)*tip*5+1;
/** Move or recolour some shapes of a picture without writing the rest again. */
export const change=(p:Picture,edit:Record<string,Partial<Shape>|null>):Picture=>p.flatMap(s=>{const e=edit[s.id];return e===null?[]:[e?{...s,...e} as Shape:s];});
/** Slide a whole picture so that its middle sits at x,y. The easy way to centre something. */
export const centre=(p:Picture,x=80,y=45):Picture=>{const [l,t,r,b]=bounds(p),dx=x-(l+r)/2,dy=y-(t+b)/2;return p.map(s=>({...s,x:s.x+dx,y:s.y+dy,...('x2' in s?{x2:s.x2+dx}:{}),...('y2' in s?{y2:s.y2+dy}:{})} as Shape));};
