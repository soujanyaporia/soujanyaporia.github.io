import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem} from './figure';

/** Each question is solved again from what the pupil sees, mostly by trying every value. */
const text=(q:Seen)=>(q.context??[]).join(' ');
const g=(a:number,b:number):number=>b?g(b,a%b):Math.abs(a);
const mix=(n:number,d:number)=>{const k=g(n,d);n/=k;d/=k;const w=Math.floor(n/d),r=n%d;return r?(w?`${w} ${r}/${d}`:`${r}/${d}`):String(w);};
const mixedIn=(t:string)=>[...t.matchAll(/(\d+) (\d+)\/(\d+)/g)].map(x=>[Number(x[1])*Number(x[3])+Number(x[2]),Number(x[3])] as [number,number]);
const cents=(s:number)=>Math.round(s*100);
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const rows=(q:Seen)=>(q.picture as {rows:(string|number)[][]}).rows;
/** Rounds a count of hundredths to a count of 10^(2-dp) hundredths by looking at the next digit. */
const roundH=(c:number,unit:number)=>{const lo=Math.floor(c/unit)*unit;return c-lo>=unit/2?lo+unit:lo;};
const only=<T,>(l:T[]):T=>{if(l.length!==1)throw Error(`${l.length} answers`);return l[0];};
const checks:Record<string,Check>={
 'p4-f1-number-line-mixed':q=>{
  if(!q.picture){const [[n1,d1],[n2,d2]]=mixedIn(q.prompt);return mix(n1*d2+n2*d1,2*d1*d2);}
  const its=items(q),labs:[number,number][]=[];let at=NaN;
  for(const i of its){if(i.k==='text'&&i.at[1]<0)labs.push([i.at[0],Number(i.t)]);if(i.k==='line'&&i.arrow)at=i.p[0][0];}
  const [[x0,v0],[x1,v1]]=labs,span=x1-x0,top=v0*span+(v1-v0)*(at-x0);return mix(top,span);},
 'p4-f1-before-rounding':q=>{
  const t=text(q),target=nums(t)[0],whole=/whole number/.test(t),unit=whole?10:10;
  const val=(c:string)=>Math.round(Number(c)*100),ok=(c:string)=>(whole?roundH(val(c),100)===target*100:roundH(val(c),10)===Math.round(target*100));
  void unit;const good=q.choices!.filter(ok);
  if(/largest|greatest/.test(q.prompt))return good.reduce((a,b)=>val(b)>val(a)?b:a);
  if(/smallest|least/.test(q.prompt))return good.reduce((a,b)=>val(b)<val(a)?b:a);
  return only(good);},
 'p4-f1-fraction-then-difference':q=>{
  const c=q.context!,W=nums(c[0])[0],[n,d]=nums(c[1]),k=nums(c[2])[0],low=/lighter|less|shorter|fewer/.test(c[2]);
  let x=0;for(let i=0;i<=W;i++)if(i*d===W*n)x=i;
  const other=low?x-k:x+k;return /total|altogether/.test(q.prompt)?x+other:other;},
 'p4-f1-three-decimal-total':q=>{
  const c=q.context!,A=cents(nums(c[0])[0]),e=cents(nums(c[1])[0]),B=A+e,C=/times/.test(c[2])?nums(c[2])[0]*B:B-cents(nums(c[2])[0]),tot=A+B+C;
  return /whole number/.test(q.prompt)?roundH(tot,100)/100:roundH(tot,10)/100;},
 'p4-f1-total-with-multiple':q=>{
  if(q.picture){const r=rows(q),a=Number(r[0][1]),b=Number(r[1][1]),d=nums(q.context![1]).find((x,i)=>i>0&&nums(q.context![1])[i-1]===1&&x>1)??2;
   const f=/half/.test(q.context![1])?2:d;for(let c=0;c<=200;c++)if(c*f===a+b)return a+b+c;throw Error('none');}
  const c=q.context!,[A,d]=nums(c[0]),K=nums(c[1])[0];return mix(A+K*A,d);},
 'p4-f1-pieces-from-length':q=>{
  const c=q.context!,t=text(q);
  if(/cups/.test(q.prompt)){const [[n,d]]=mixedIn(c[0]),k=nums(c[1])[1];let cups=0;while((cups+1)*d<=n*k)cups++;return cups;}
  if(/boxes/.test(q.prompt)){const T=nums(c[0])[0],[n,d]=nums(c[1]),box=nums(c[2])[0];let left=0;for(let i=0;i<=T;i++)if(i*d===T*n)left=T-i;let b=0;while((b+1)*box<=left)b++;return b;}
  const T=nums(c[0])[0],[a,b]=nums(c[1]);void t;let p=0;while((p+1)*a<=T*b)p++;return p;},
 'p4-f1-fixed-payment-balance':q=>{
  const c=q.context!;
  if(/stickers|cards|stamps|beads|coins|marbles/.test(c[0])){const T=nums(c[0])[0],L=nums(c[1])[0],cc=nums(c[2])[1];for(let x=0;x<=T;x++)if(T-L-x===T/cc)return x;throw Error('none');}
  const [x,d]=nums(c[1]),N=nums(c[2])[0],y=nums(c[3])[0];const ws:number[]=[];for(let W=1;W<=6000;W++)if(W*(d-x-y)===N*d)ws.push(W);const W=only(ws);
  return /at first/.test(q.prompt)?W:W-W*y/d;},
 'p4-f1-equal-start-transfer':q=>{
  const c=q.context!,X=nums(c[1])[0],k=nums(c[2]).pop()!;
  const ends:number[]=[];for(let a=1;a<=2000;a++)if(a+2*X===k*a)ends.push(a);const a=only(ends);
  if(/altogether/.test(q.prompt))return 2*a+2*X;if(/at first/.test(q.prompt))return a+X;return a;},
 'p4-f1-whole-divided-decimal':q=>{
  const t=text(q);let n:number,d:number;
  if(/children/.test(t)){[d,n]=nums(t);}else if(/ribbon/.test(t)){[n,d]=nums(t);}else{[n,d]=nums(q.prompt);}
  let r=n%d,digits='';for(let i=0;i<3&&r;i++){r*=10;digits+=Math.floor(r/d);r%=d;}
  if(r)throw Error('not exact');return Number(`${Math.floor(n/d)}.${digits||'0'}`);},
 'p4-f1-category-fraction':q=>{
  if(q.picture){const r=rows(q),T=r.reduce((s,x)=>s+Number(x[1]),0),row=r.filter(x=>q.prompt.toLowerCase().includes(String(x[0]).toLowerCase()));const c=Number(only(row)[1]);return `${c/g(c,T)}/${T/g(c,T)}`;}
  const c=q.context!,R=nums(c[0])[0],d=nums(c[1])[0],G=nums(c[2])[0],B=R-d,T=R+B+G;return `${B/g(B,T)}/${T/g(B,T)}`;},
 'p4-f1-qualifying-counts':q=>{
  const c=q.context!,[G,B]=nums(c[0]),[n1,d1,n2,d2]=nums(c[1]);let gs=0,bs=0;for(let i=0;i<=G;i++)if(i*d1===G*n1)gs=i;for(let i=0;i<=B;i++)if(i*d2===B*n2)bs=i;
  return /more/.test(q.prompt)?Math.abs(gs-bs):G+B-gs-bs;},
 'p4-f1-gap-after-selling':q=>{
  const c=q.context!,gap0=nums(c[0])[0],[n,d]=nums(c[1]),gap1=nums(c[2])[0],loss=gap1-gap0;const bs:number[]=[];for(let b=1;b<=3000;b++)if(b*n===loss*d)bs.push(b);const b=only(bs);
  if(/left/.test(q.prompt))return b-loss;return /at first/.test(q.prompt)?b:b+gap0;},
 'p4-f1-tenths-hundredths':q=>{
  const [x,y]=nums(q.prompt),sub=/difference/.test(q.prompt),tot=sub?10*x-y:10*x+y;return /decimal/.test(q.prompt)?tot/100:mix(tot,100);},
 'p4-f1-longest-shortest':q=>{
  const v=mixedIn(q.context![0]).map(([n,d])=>n*120/d),hi=Math.max(...v),lo=Math.min(...v);return mix(/difference/.test(q.prompt)?hi-lo:hi+lo,120);},
};
export default checks;
