import type {Check} from './check';
import {nums} from './check';
import {angleOf,type Pt} from './figure';

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const text=(q:{context?:string[];prompt:string;display?:string})=>[...(q.context??[]),q.prompt,q.display??''].join(' ');
const items=(q:{picture?:unknown})=>(q.picture as {items:any[]}).items;
const t12=(s:string)=>{const r=s.match(/(\d+)\.(\d\d) (a|p)\.m\./);if(!r)return null;return (Number(r[1])%12)*60+Number(r[2])+(r[3]==='p'?720:0);};
const strip=(s:string)=>s.replace(/\d+\.\d\d (a|p)\.m\./g,'');
const grid=(q:any)=>{const t=q.picture as {head:string[];rows:string[][]};return {t,g:t.rows.map(r=>r.slice(1).map(c=>c==='?'?null:Number(c)))};};
const propagate=(g:(number|null)[][])=>{const R=g.length-1,C=g[0].length-1;for(let k=0;k<30;k++){
 for(let i=0;i<=R;i++){const un=g[i].filter(x=>x===null).length;if(un===1){const j=g[i].indexOf(null);g[i][j]=j===C?g[i].slice(0,C).reduce((a,b)=>a!+b!,0):g[i][C]!-g[i].reduce((a,b,k2)=>k2===j||k2===C?a:a!+b!,0)!;}}
 for(let j=0;j<=C;j++){const col=g.map(r=>r[j]);if(col.filter(x=>x===null).length===1){const i=col.indexOf(null);g[i][j]=i===R?col.slice(0,R).reduce((a,b)=>a!+b!,0):col[R]!-col.reduce((a,b,k2)=>k2===i||k2===R?a:a!+b!,0)!;}}}
 if(g.some(r=>r.some(x=>x===null)))throw Error('table not solvable');return g as number[][];};
const range=(sentence:string)=>{const whole=/whole/.test(sentence),ns=nums(sentence),n=ns[0],r=whole?0:ns[1],X=whole?ns[1]:ns[2],S=10**n,step=10**(n-r);let lo=Infinity,hi=-Infinity;
 for(let k=Math.round((X-1)*S);k<=Math.round((X+1)*S);k++)if(Math.floor((2*k+step)/(2*step))===Math.round(X*10**r)){lo=Math.min(lo,k);hi=Math.max(hi,k);}return {lo:lo/S,hi:hi/S};};
const fixed=(x:number)=>Number(x.toFixed(6));
const time12=(mins:number)=>{const h=Math.floor(mins/60)%24;return `${h%12||12}.${String(mins%60).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`;};

const checks:Record<string,Check>={
 'p5-m1-multiply-fractions':q=>{
  let N=1,D=1;for(const t of text(q).match(/\d+ \d+\/\d+|\d+\/\d+|\d+/g)??[]){if(/ /.test(t)){const [w,f]=t.split(' '),[a,b]=f.split('/').map(Number);N*=Number(w)*b+a;D*=b;}else if(t.includes('/')){const [a,b]=t.split('/').map(Number);N*=a;D*=b;}else N*=Number(t);}
  const g=gcd(N,D),n=N/g,d=D/g;if(d===1)return String(n);return n>d?`${Math.floor(n/d)} ${n%d}/${d}`:`${n}/${d}`;},
 'p5-m1-rounding-extremes':q=>{
  const c=q.context!;
  if(c.length===2){const a=range(c[0]),b=range(c[1]);return fixed(a.hi-b.lo);}
  const a=range(c[0]);if(/^\(a\)/.test(q.prompt))return JSON.stringify([String(fixed(a.lo)),String(fixed(a.hi))]);
  return /smallest/.test(q.prompt)?fixed(a.lo):fixed(a.hi);},
 'p5-m1-angle-group-sum':q=>{let s=0,n=0;for(const i of items(q))if(i.k==='angle'&&/^[a-z]$/.test(i.t??'')){s+=angleOf(i.at as Pt,i.a as Pt,i.b as Pt);n++;}if(n<2)throw Error('no marked angles');return Math.round(s);},
 'p5-m1-angles-difference-chain':q=>{
  const c=q.context!,ask=q.prompt.match(/∠(\w+)/)![1];
  if(/straight line\.$/.test(c[0])&&/bigger/.test(c[1])){const d=nums(c[1])[0];for(let x=1;x<180;x++)if(x+x+d===180)return ask==='x'?x:x+d;throw Error('none');}
  if(/Three angles/.test(c[0])){const d1=nums(c[1])[0],d2=nums(c[2])[0];for(let a=1;a<360;a++)if(a+(a+d1)+(a+d1+d2)===360)return ask==='a'?a:ask==='b'?a+d1:a+d1+d2;throw Error('none');}
  const f=c[1].match(/(\d+)\/(\d+)/)!,mult=Number(c[2].match(/is ([\d.]+) times/)![1]),sols:number[][]=[];
  for(let cod=1;cod<180;cod++){const boc=cod*Number(f[1])/Number(f[2]),aob=boc*mult;if(Math.abs(cod+boc+aob-180)<1e-9)sols.push([cod,aob]);}
  if(sols.length!==1)throw Error('not one');return ask==='COD'?sols[0][0]:sols[0][1];},
 'p5-m1-folded-trapezium':q=>{const it=items(q),poly=it.filter((i:any)=>i.k==='poly'),[E,D,,B,F]=poly[0].p as Pt[],Ap=poly[1].p[2] as Pt;return Math.round(/DEA/.test(q.prompt)?angleOf(E,D,Ap):angleOf(F,Ap,B));},
 'p5-m1-clock-hands-angle':q=>{
  const [,H,M]=q.context![0].match(/(\d+)\.(\d\d)/)!.map(Number),t=H*60+M,hd=(t*0.5)%360,md=(M*6)%360,d=Math.abs(hd-md),small=Math.min(d,360-d);
  if(q.choices){const target=360-small;return q.choices.reduce((best,c)=>Math.abs(Number(c)-target)<Math.abs(Number(best)-target)?c:best);}
  return small;},
 'p5-m1-table-from-totals':q=>{
  const {t,g}=grid(q),full=propagate(g),p=q.prompt.toLowerCase(),rows=t.rows.slice(0,2).map(r=>r[0].toLowerCase()),heads=t.head.slice(1,-1).map(h=>h.toLowerCase());
  const col=heads.map((h,j)=>({h,j})).filter(x=>p.includes(x.h)).sort((a,b)=>b.h.length-a.h.length)[0].j;
  const pos=rows.map(r=>p.indexOf(r));
  if(/^how many more/.test(p)){const first=pos[0]<pos[1]?0:1;return full[first][col]-full[1-first][col];}
  const row=pos[0]>=0&&(pos[1]<0||pos[0]<pos[1])?0:1;
  if(/^what fraction/.test(p)){const c=full[row][col],tot=full[row][heads.length],d=gcd(c,tot);return `${c/d}/${tot/d}`;}
  return full[row][col];},
 'p5-m1-least-score-to-win':q=>{
  const t=q.picture as {rows:string[][]},names=t.rows.map(r=>r[0]),tot=t.rows.map(r=>r.slice(1).reduce((a,b)=>a+Number(b),0)),last=new Map<string,number>();
  for(const m of q.context![2].matchAll(/([A-Z][a-z]+) scored (\d+) points/g))last.set(m[1],Number(m[2]));
  const me=names.findIndex(n=>q.prompt.includes(`${n} must`)),rivals=names.map((n,i)=>tot[i]+(last.get(n)??0)).filter((_,i)=>i!==me);
  for(let s=0;s<=20;s++)if(tot[me]+s>Math.max(...rivals))return s;throw Error('none');},
 'p5-m1-bar-graph-no-scale':q=>{
  const it=items(q),h=it.filter((i:any)=>i.k==='poly').map((i:any)=>Math.max(...i.p.map((p:Pt)=>p[1]))),labels=it.filter((i:any)=>i.k==='text').map((i:any)=>i.t as string),S=h.reduce((a:number,b:number)=>a+b,0),T=nums(q.context!.join(' '))[0],one=T/S;
  const at=labels.map((l:string,i:number)=>({i,p:q.prompt.indexOf(l)})).filter((x:{p:number})=>x.p>=0).sort((a:{p:number},b:{p:number})=>a.p-b.p);
  if(/^What percentage/.test(q.prompt))return h[at[0].i]*100/S;
  if(/^How many more/.test(q.prompt))return (h[at[0].i]-h[at[1].i])*one;
  return h[at[0].i]*one;},
 'p5-m1-most-batches':q=>{
  const t=q.picture as {caption:string;rows:string[][]},Y=Number(t.caption.match(/makes (\d+)/)![1]),conv=(v:string,u:string)=>Number(v)*(u==='kg'||u==='ℓ'?1000:1);let best=Infinity;
  for(const [name,amt] of t.rows){const [a,u]=amt.split(' '),need=conv(a,u),have=q.context![1].match(new RegExp(`([\\d.]+) (g|kg|ml|ℓ) of ${name}`))!,got=conv(have[1],have[2]);best=Math.min(best,Math.floor(Math.round(got)/need));}
  return best*Y;},
 'p5-m1-swapped-daily-rates':q=>{
  const [hi,p,L1]=nums(q.context![1]),[,,L2]=nums(q.context![2]),sols:number[][]=[];
  for(let A=1;A<=6000;A++){if(A%p||A%hi)continue;const R=A/p*hi+L1;if(R-A/hi*p===L2)sols.push([R,A]);}
  if(sols.length!==1)throw Error('not one');return /^\(a\)/.test(q.prompt)?JSON.stringify(sols[0].map(String)):sols[0][0];},
 'p5-m1-duty-rotation':q=>{
  const c0=q.context![0],times=[...c0.matchAll(/\d+\.\d\d (?:a|p)\.m\./g)].map(x=>t12(x[0])!),rest=nums(strip(c0)),n=rest[0],k=nums(q.context![1])[0];
  let D:number;if(times.length===2)D=times[1]-times[0];else{const h=c0.match(/for (\d+) hours?(?: (\d+) minutes)?/)!;D=Number(h[1])*60+Number(h[2]??0);}
  return D*k/n;},
 'p5-m1-two-taps-late-start':q=>{
  const C=Math.round(nums(q.context![0])[0]*10),[ra,rb]=nums(q.context![1]).map(x=>Math.round(x*10)),h=nums(q.context![2])[0];
  for(let m=h;m<500;m++)if(ra*m+rb*(m-h)===C){if(/Tap B/.test(q.prompt))return rb*(m-h)/10;if(/minutes/.test(q.prompt))return m;return ra*m/10;}throw Error('never full');},
 'p5-m1-last-event-time':q=>{
  const c=q.context!,all=c.join(' '),m12=t12(all),m24=all.match(/(\d\d)(\d\d) h/);let s:number,fmt:(m:number)=>string;
  if(m12!==null){s=m12;fmt=time12;}else{s=Number(m24![1])*60+Number(m24![2]);fmt=m=>`${String(Math.floor(m/60)).padStart(2,'0')}${String(m%60).padStart(2,'0')} h`;}
  let n:number,gap:number;
  if(/ml/.test(all)){const ns=nums(strip(c[0]));n=ns[0]/ns[1];gap=ns[2]*60;}else{n=Number(all.match(/There (?:was|were) (\d+)/)![1]);gap=Number(all.match(/every (\d+) minutes/)![1]);}
  const out=fmt(s+(n-1)*gap);if(!q.choices?.includes(out))throw Error('not offered');return out;},
};
export default checks;
