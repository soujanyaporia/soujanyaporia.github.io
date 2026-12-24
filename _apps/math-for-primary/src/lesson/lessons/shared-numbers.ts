import {box,cuboid,line,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';

/** Place-value blocks that swap for real, written columns beside them, arrays and equal groups. */
export type Place='th'|'h'|'t'|'o';
export const INK:Record<Place,Paint>={th:'purple',h:'green',t:'blue',o:'yellow'};
const NAME:Record<Place,string>={th:'thousands',h:'hundreds',t:'tens',o:'ones'};
/** A ten is a name (its cubes are name_0 to name_9) or the ten cubes that joined up. */
export type Ten=string|string[];
export const names=(p:string,n:number,from=0)=>Array.from({length:n},(_,i)=>p+(i+from));
/** What a ten (or hundred) turns into when it is opened. */
export const opened=(n:string)=>names(n+'_',10);
export interface Mat {th?:string[];h?:string[];t?:Ten[];o?:string[]}
/** The blocks for a number. */
export const of=(n:number):Mat=>({th:names('th',Math.floor(n/1000)),h:names('h',Math.floor(n/100)%10),t:names('t',Math.floor(n/10)%10),o:names('o',n%10)});
export interface MatLook {x:number;y:number;w:number[];h:number;u:number;cols:Place[];head?:boolean;back?:boolean}
/** The biggest square size (and how many in a row) at which `n` squares fit. */
const fit=(n:number,w:number,h:number,max:number,gx:number,gy:number)=>{let best={s:0,per:1};for(let per=1;per<=6;per++){const s=Math.min(max,(w+gx)/per-gx,h/Math.max(1,Math.ceil(n/per))-gy);if(s>=best.s-.01)best={s:Math.max(s,best.s),per};}return best;};
/** A place-value mat. x, y is its top left; `w` is the width of each column. */
export function mat(m:Mat,q:MatLook):Picture{const out:Picture=[],u=q.u,head=q.head??true;let left=q.x;
 q.cols.forEach((c,ci)=>{const w=q.w[ci],floor=q.y+q.h-1.5,mid=left+w/2;
  if(q.back??true)out.push(box('mat'+c,mid,q.y+q.h/2,w-1.2,q.h,'pale',undefined,{flat:true,r:2}));
  const label=w<NAME[c].length*4?{th:'Th',h:'H',t:'T',o:'O'}[c]:NAME[c];if(head)out.push(text('head'+c,mid,q.y+7,label,Math.min(7,(w-2)/(label.length*.56)),INK[c]));
  if(c==='o'){const list=m.o??[],stacks=Math.max(1,Math.ceil(list.length/5)),v=Math.min(u*1.45,4.2,(w-2)/stacks-1),step=v+1,x0=mid-(stacks*step-1)/2+v/2;
   list.forEach((id,i)=>out.push(box(id,x0+Math.floor(i/5)*step,floor-v/2-(i%5)*(v+.7),v,v,'yellow',undefined,{r:.6,flat:true,line:true})));}
  if(c==='t'){const list=m.t??[],step=u+1.3,per=Math.max(1,Math.floor((w-3)/step)),n=Math.min(per,list.length),x0=mid-(n*step-1.3)/2+u/2;
   list.forEach((ten,i)=>{const cubes=typeof ten==='string'?opened(ten):ten,x=x0+(i%per)*step,base=floor-Math.floor(i/per)*(u*10+2);
    cubes.forEach((id,k)=>out.push(box(id,x,base-u/2-k*u,u,u*.86,'blue',undefined,{r:.3,flat:true})));});}
  if(c==='h'){const list=m.h??[],{s,per}=fit(list.length,w-2,q.h-13,u*10,1.6,1),one=s/10,step=s+1.6,n=Math.min(per,list.length),x0=mid-(n*step-1.6)/2;
   list.forEach((name,i)=>{const x=x0+(i%per)*step,base=floor-Math.floor(i/per)*step;
    if(list.length>9)out.push(box(`${name}_0_0`,x+s/2,base-s/2,s,s,'green',undefined,{r:.6,flat:true}));
    else for(let k=0;k<10;k++)out.push(box(`${name}_${k}_0`,x+one*(k+.5),base-s/2,one*.88,s,'green',undefined,{r:.2,flat:true}));
    if(list.length<=5)for(let k=1;k<10;k++)out.push(line(`${name}w${k}`,x,base-one*k,x+s,base-one*k,'white',{w:.25}));});}
  if(c==='th'){const list=m.th??[],{s,per}=fit(list.length,w-2,q.h-13,u*10,u*2.5+2,u*1.8+2),d=s*.45,step=s+d*.55+2,n=Math.min(per,list.length),x0=mid-(n*step-2)/2;
   list.forEach((name,i)=>out.push(...cuboid(name,x0+(i%per)*step,floor-Math.floor(i/per)*(s+d*.4+2),s,s,d,'purple').map(p=>({...p,line:true}) as Shape)));}
  left+=w;});
 return out;}
export interface Columns {x:number;y:number;a:string;b:string;op:'+'|'−'|'×';ans?:string;/** Small figures above each column, from the left. */carry?:string[];/** Cross these top digits, from the left. */cross?:number[];/** Which column we are on, from the left. */hot?:number;dx?:number;size?:number;head?:boolean}
/** A written sum. x, y is the middle of the top left digit; `ans` is as long as `a`, a space for not yet done. */
export function columns(q:Columns):Picture{const n=q.a.length,dx=q.dx??11,z=q.size??12,out:Picture=[],at=(i:number)=>q.x+i*dx,id=(i:number)=>n-1-i;
 if(q.hot!==undefined)out.push(box('hot',at(q.hot),q.y+z*1.3,dx-1,z*4.2,'sky',undefined,{flat:true,r:2}));
 if(q.head??true)['Th','H','T','O'].slice(4-n).forEach((h,i)=>out.push(text('ch'+id(i),at(i),q.y-z*1.6,h,7,INK[(['th','h','t','o'] as Place[]).slice(4-n)[i]])));
 [...q.a].forEach((d,i)=>{out.push(text('ca'+id(i),at(i),q.y+z*.35,d,z));if(q.cross?.includes(i))out.push(line('cx'+id(i),at(i)-z*.32,q.y+z*.3,at(i)+z*.32,q.y-z*.4,'red',{w:1}));});
 q.carry?.forEach((c,i)=>{if(c)out.push(text('cc'+id(i),at(i),q.y-z*.7,c,7,'red'));});
 [...q.b].forEach((d,i)=>d!==' '&&out.push(text('cb'+id(i),at(i),q.y+z*1.6,d,z)));
 out.push(text('cop',at(0)-dx*.85,q.y+z*1.6,q.op,z),line('crule',at(0)-dx,q.y+z*2.15,at(n-1)+dx*.55,q.y+z*2.15,'ink',{w:1}));
 [...(q.ans??'')].forEach((d,i)=>{if(d!==' ')out.push(text('cr'+id(i),at(i),q.y+z*3.25,d,z,d==='?'?'orange':'ink'));});
 return out;}
/** Rows of dots. x, y is the first dot. Ids are name+row_col, so turning the array moves dot (r,c) to (c,r). */
export const array=(id:string,rows:number,cols:number,x:number,y:number,gap:number,fill:Paint|((r:number,c:number)=>Paint)='blue',turn=false):Picture=>Array.from({length:rows*cols},(_,i)=>{const c=i%cols,r=Math.floor(i/cols);return {id:turn?`${id}${c}_${r}`:`${id}${r}_${c}`,k:'dot' as const,x:x+c*gap,y:y+r*gap,r:gap*.36,fill:typeof fill==='function'?fill(r,c):fill,d:i*12};});
export interface Plates {n:number;/** How many counters on each plate. */each:number;x?:number;y:number;w?:number;r?:number;cols?:number;fill?:Paint;/** 'share' deals the counters one at a time; 'group' fills plate after plate. */by?:'share'|'group';rows?:number}
/** Plates spread across the board, each with counters. Counter ids are c0, c1 and so on, so they march from a pile. */
export function plates(q:Plates):Picture{const w=q.w??150,x=q.x??80-w/2,pw=w/q.n,cols=q.cols??Math.min(q.each||1,Math.max(1,Math.ceil(Math.sqrt(q.each)))),rows=q.rows??Math.max(1,Math.ceil(q.each/cols)),r=q.r??Math.min(4,(pw-4)/cols/2.4),g=r*2.35,ph=rows*g+4,out:Picture=[];
 for(let p=0;p<q.n;p++){const mid=x+pw*(p+.5);out.push(box('plate'+p,mid,q.y,pw-2,ph,'pale',undefined,{flat:true,line:true,r:4}));
  for(let k=0;k<q.each;k++){const i=(q.by??'group')==='share'?k*q.n+p:p*q.each+k;out.push({id:'c'+i,k:'dot',x:mid+(k%cols-(Math.min(cols,q.each)-1)/2)*g,y:q.y+(Math.floor(k/cols)-(rows-1)/2)*g,r,fill:q.fill??'orange',d:i*25});}}
 return out;}
/** A heap of counters waiting to be shared, with the same ids as `plates`. */
export const pile=(n:number,cols:number,x:number,y:number,r:number,fill:Paint='orange',from=0):Picture=>Array.from({length:n},(_,i)=>({id:'c'+(from+i),k:'dot' as const,x:x+(i%cols-(cols-1)/2)*r*2.5,y:y+(Math.floor(i/cols)-(Math.ceil(n/cols)-1)/2)*r*2.5,r,fill}));
/** The usual board: hundreds, tens and ones, with a big number under it if given. */
export const board=(m:Mat,n?:string,more:Picture=[]):Picture=>{const h=m.h?.length??0;return [...mat(m,{x:2,y:1,w:[62,52,42],h:n===undefined?88:73,u:h<=2?2.7:h<=4?2.4:h<=9?1.7:1.3,cols:['h','t','o']}),...(n===undefined?[]:[text('n',80,87.5,n,13)]),...more];};

/** One moment of a written sum: the blocks, and what is written so far. Columns are counted from the left. */
export interface Frame {m:Mat;ans:string;carry:string[];cross:number[];hot?:number;what:string}
const P:Place[]=['th','h','t','o'];
/** The blocks on the left, the written sum on the right. */
export function sum(a:number,b:number,op:'+'|'−'|'×',f:Frame,more:Picture=[]):Picture{const n=String(a).length,four=n===4;
 return [...mat(f.m,{x:1,y:1,w:four?[20,40,28,18]:[38,38,28],h:88,u:four?1.2:(f.m.h?.length??0)>6?1.3:1.5,cols:P.slice(4-n)}),...columns({x:four?122:119,y:28,dx:four?10:14,a:String(a),b:String(b).padStart(n,' '),op,ans:f.ans,carry:f.carry,cross:f.cross,hot:f.hot,size:four?11:13}),...more];}
const blank=(n:number)=>' '.repeat(n),put=(s:string,i:number,c:string)=>s.slice(0,i)+c+s.slice(i+1);
/** Every step of an addition: start, then one for each place from the ones. Also times: `k` copies of the same number. */
export function joining(nums:number[],n=String(Math.max(...nums)).length):Frame[]{const cols=P.slice(4-n),held:Record<Place,Ten[]>={th:[],h:[],t:[],o:[]};
 nums.forEach((v,k)=>{const d=String(v).padStart(n,'0');cols.forEach((c,i)=>held[c].push(...names('abcdefghij'[k]+c,Number(d[i]))));});
 const snap=():Mat=>({th:[...held.th] as string[],h:[...held.h] as string[],t:[...held.t],o:[...held.o] as string[]});
 let ans=blank(n),made=0;const carry=cols.map(()=>'');const out:Frame[]=[{m:snap(),ans,carry:[...carry],cross:[],what:'start'}];
 for(let i=n-1;i>=0;i--){const c=cols[i],total=held[c].length,up=Math.floor(total/10);
  if(i>0){for(let u=0;u<up;u++){const gone=held[c].splice(0,10),to=cols[i-1];if(c==='o')held.t.push(gone as string[]);else held[to].push('n'+to+made++);}if(up)carry[i-1]=String(up);}
  ans=put(ans,i,String(i>0?total%10:total%10));out.push({m:snap(),ans,carry:[...carry],cross:[],hot:i,what:c});}
 return out;}
export const adding=(a:number,b:number):Frame[]=>joining([a,b],String(a).length);
/** Every step of a subtraction: opening bigger blocks when needed, then taking away, from the ones. */
export function taking(a:number,b:number):Frame[]{const n=String(a).length,cols=P.slice(4-n),top=String(a),low=String(b).padStart(n,'0'),held:Record<Place,Ten[]>={th:[],h:[],t:[],o:[]};
 cols.forEach((c,i)=>held[c].push(...names('a'+c,Number(top[i]))));
 const snap=():Mat=>({th:[...held.th] as string[],h:[...held.h] as string[],t:[...held.t],o:[...held.o] as string[]});
 const have=cols.map((_,i)=>Number(top[i])),carry=cols.map(()=>''),cross:number[]=[];let ans=blank(n);
 const out:Frame[]=[{m:snap(),ans,carry:[...carry],cross:[],what:'start'}];
 const open=(i:number)=>{if(have[i-1]===0)open(i-1);const big=cols[i-1],c=cols[i],block=held[big].pop()!;
  const made:Ten[]=c==='o'?(typeof block==='string'?opened(block):block):opened(block as string);held[c].push(...made);
  have[i-1]--;have[i]+=10;for(const k of [i-1,i]){carry[k]=String(have[k]);if(!cross.includes(k))cross.push(k);}
  out.push({m:snap(),ans,carry:[...carry],cross:[...cross],hot:i,what:'open '+big});};
 for(let i=n-1;i>=0;i--){const c=cols[i],take=Number(low[i]);if(have[i]<take)open(i);
  held[c].splice(held[c].length-take,take);ans=put(ans,i,String(have[i]-take));out.push({m:snap(),ans,carry:[...carry],cross:[...cross],hot:i,what:'take '+c});}
 return out;}
/** Counters leaving a pile for plates, one at a time. `done` have arrived. 'share' deals round the plates; 'group' fills each plate in turn. */
export function deal(total:number,n:number,done:number,by:'share'|'group',each=Math.ceil(total/n),o:{y?:number;pileY?:number;w?:number;r?:number}={}):Picture{
 const full=plates({n,each,by,y:o.y??49,r:o.r??3.8,w:o.w,cols:Math.min(each,each>6?5:each>4?3:each===4?2:each)}),r=o.r??3.8,cols=Math.min(total,12);
 return full.filter(s=>s.id.startsWith('plate')||Number(s.id.slice(1))<total).map(s=>{if(s.id.startsWith('plate'))return s;const i=Number(s.id.slice(1));if(i<done)return s;return {...s,x:80+(i%cols-(cols-1)/2)*r*2.5,y:(o.pileY??20)+(Math.floor(i/cols)-(Math.ceil(total/cols)-1)/2)*r*2.4,d:0} as Shape;});}
/** A line of words or a number sentence. */
export const say=(t:string,y=82,z=11,id='say',fill:Paint='ink'):Picture=>[text(id,80,y,t,z,fill)];
