import type {Check} from './check';
import {nums} from './check';
type Q=Parameters<Check>[0];
const g=(a:number,b:number):number=>b?g(b,a%b):a;
const frac=(n:number,d:number)=>{const k=g(n,d)||1;return d===k?String(n/k):`${n/k}/${d/k}`;};
const mix=(n:number,d:number)=>{const w=Math.floor(n/d),r=n-w*d;return !r?String(w):w?`${w} ${frac(r,d)}`:frac(r,d);};
/** Every amount in a text as a value: whole, fraction or mixed number. */
const vals=(t:string)=>[...t.matchAll(/(\d+) (\d+)\/(\d+)|(\d+)\/(\d+)|\d+/g)].map(x=>x[1]?+x[1]+ +x[2]/+x[3]:x[4]?+x[4]/+x[5]:+x[0]);
const near=(a:number,b:number)=>Math.abs(a-b)<1e-7;
const only=<T,>(a:T[])=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
/** The fraction n/d (d up to 60) equal to a value. */
const asMix=(v:number)=>{for(let d=1;d<=2000;d++)if(near(v*d,Math.round(v*d)))return mix(Math.round(v*d),d);throw Error('no fraction');};
const asFrac=(v:number)=>{for(let d=1;d<=400;d++)if(near(v*d,Math.round(v*d)))return frac(Math.round(v*d),d);throw Error('no fraction');};
const all=(q:Q)=>(q.context??[]).join(' ');
/** "A × B" or "A ÷ B" worked out. */
const value=(t:string)=>{const [a,op,b]=t.split(/ ([×÷]) /);return op==='×'?vals(a)[0]*vals(b)[0]:vals(a)[0]/vals(b)[0];};
type Fig={items:{k:string;fill?:string;p?:[number,number][];t?:string}[]};
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const checks:Record<string,Check>={
 'p6-f5-divide-by-proper-fraction':q=>{
  if(q.choices){const want=value(/as (.*)\?/.exec(q.prompt)![1]);return only(q.choices.filter(c=>near(value(c),want)));}
  if(q.display)return asMix(value(q.display));
  const [total,piece]=vals(all(q));let n=0;while((n+1)*piece<=total+1e-9)n++;return n;},
 'p6-f5-pizza-shares-difference':q=>{const [p,a]=nums(q.context![0]),[r,b]=nums(q.context![1]),diff=Math.abs(p/a-r/b);return q.choices?only(q.choices.filter(c=>near(vals(c)[0],diff))):asFrac(diff);},
 'p6-f5-daily-use-two-days':q=>{
  const c=q.context!,[a,n,d]=nums(c[2]),[b,L]=nums(c[3]);const found:{T:number;use:number}[]=[];
  for(let T=1;T<=6000;T++){const use=T*(d-n)/d/a;if(near(T-b*use,L))found.push({T,use});}
  const {T,use}=only(found);if(!q.choices)return T;
  let left=T,day=0;while(left>1e-7){day++;left-=day>b?2*use:use;}
  const first=DAYS.indexOf(/was a (\w+)/.exec(c[4])![1]);return DAYS[(first+day-1)%7];},
 'p6-f5-circle-parts-areas':q=>{
  const c=q.context!;
  if(!q.choices){const [p,s]=nums(c[1]),[k]=nums(c[2]),[A]=nums(c[3]),B=A*s/p,half=A+B;let D=0;D=half/(1+k);return k*D;}
  const [p,s]=nums(c[2]),A=p,C=s,whole=4*A,parts=[A,A,C,whole/2-C],made:number[]=[];
  const walk=(i:number,sum:number,n:number)=>{if(i===4){if(n>1)made.push(sum);return;}walk(i+1,sum,n);walk(i+1,sum+parts[i],n+1);};walk(0,0,0);
  return only(q.choices.filter(x=>!made.some(v=>near(v/whole,vals(x)[0]))));},
 'p6-f5-givers-share-with-rest':q=>{
  const t=all(q),[N]=nums(q.context![0]),[gv,n,d]=nums(q.context![1]),[e]=nums(t.slice(t.indexOf('received'))),found:number[]=[];
  for(let s=1;s<=1000;s++)if(near(gv*s*n/d,(N-gv)*e))found.push(s);
  const s=only(found);return /in the end/.test(q.prompt)?s+e:N*s;},
 'p6-f5-fraction-from-changes':q=>{
  const c=q.context!,found:string[]=[];
  if(/sum of its/.test(c[1])){const [S]=nums(c[1]),[x,a,b]=nums(c[2]);for(let n=1;n<S;n++){const d=S-n;if(g(n,d)===1&&n*b===a*(d+x))found.push(`${n}/${d}`);}}
  else{const [x,a,b]=nums(c[1]),[y,e,f]=nums(c[2]);for(let d=2;d<=400;d++)for(let n=1;n<d;n++)if((n+x)*b===a*d&&n*f===e*(d+y))found.push(`${n}/${d}`);}
  return only(found);},
 'p6-f5-two-alternative-swaps':q=>{
  const c=q.context!,found:[number,number][]=[];
  if(!/game cards/.test(c[0])){const [n,d,X]=nums(c[1]),[u,v,Y]=nums(c[2]);for(let a=1;a<=600;a++)for(let p=1;p<=600;p++)if(near(p+a*n/d,X)&&near(p-p*u/v,Y))found.push([a,p]);const [a,p]=only(found);return frac(a,a+p);}
  const [n,d,X]=nums(c[1]),[u,v,Y]=nums(c[2]);
  for(let J=1;J<=600;J++)for(let K=0;K<=600;K++)if(near(K+J*n/d-(J-J*n/d),X)&&near(K+J*u/v-(J-J*u/v),Y))found.push([J,K]);
  const [J,K]=only(found);return J+K;},
 'p6-f5-show-sum-by-parts':q=>{
  const items=(q.picture as unknown as Fig).items.filter(i=>i.k==='poly'),part=(from:number,to:number)=>{const s=items.filter(i=>i.p![0][0]>=from-1e-9&&i.p![0][0]<to-1e-9);return [s.filter(i=>i.fill==='shade').length,s.length];};
  const [a,b]=part(0,10),[c,d]=part(10,20),sum=a/b+c/d;let n=1;while(!near(sum*n,Math.round(sum*n)))n++;return JSON.stringify([String(n),String(Math.round(sum*n))]);},
 'p6-f5-bags-linked-sizes':q=>{
  const c=q.context!,[pn,pd,ns,nm]=nums(c[1]),[qn,qd,nb]=nums(c[2]),[k]=nums(c[4].slice(c[4].indexOf('medium'))),[e]=nums(c[5]),found:{x:number;T:number;free:number}[]=[];
  for(let x=1;x<=200;x++){const first=ns*x+nm*k*x,T=first*pd/pn,big=nb*(x+e);if(Number.isInteger(T)&&near((T-first)*qn/qd,big))found.push({x,T,free:T-first-big});}
  const f=only(found);return /altogether/.test(q.prompt)?f.T:/big bag/.test(q.prompt)?f.x+e:f.free;},
 'p6-f5-possible-fraction-pair':q=>{const [ate]=vals(q.context![1]);return only(q.choices!.filter(c=>{const [a,b]=vals(c);return near(a+b+ate,1)&&a<b;}));},
 'p6-f5-fractions-two-statements':q=>{
  const c=q.context!,[a,b,X]=vals(c[1]),[d,e,Y]=vals(c[2]),found:[number,number][]=[];
  for(let R=1;R<=400;R++)for(let B=1;B<=400;B++)if(near(a*R+b*B,X)&&near(d*R+e*B,Y))found.push([R,B]);
  const [R,B]=only(found);return /altogether/.test(q.prompt)?JSON.stringify([String(R+B),String(B)]):R-B;},
 'p6-f5-successive-pourings':q=>{
  const [s]=nums(q.context![1].slice(q.context![1].indexOf('1/')+2));let left=1,n=0;
  const pour=()=>{left*=1-1/(s+n);n++;};
  const after=/after (\d+) pourings/.exec(q.prompt);
  if(after){while(n<+after[1])pour();return asFrac(left);}
  const want=vals(q.prompt)[0];while(left>want+1e-9&&n<500)pour();if(!near(left,want))throw Error('never exactly');return n;},
};
export default checks;
