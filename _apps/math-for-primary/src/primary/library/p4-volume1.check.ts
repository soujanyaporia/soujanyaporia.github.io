import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>(q.context??[]).join(' ');
const clean=(x:number)=>Math.round(x*1e6)/1e6;
/** The only whole number in 1…max that passes. */
const only=(max:number,ok:(n:number)=>boolean)=>{const f:number[]=[];for(let i=1;i<=max;i++)if(ok(i))f.push(i);if(f.length!==1)throw Error(`${f.length} answers`);return f[0];};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

const checks:Record<string,Check>={
 'p4-mixed-unit-multiples':q=>{
  const c=ctx(q);
  if(/kg \d+ g/.test(c)){const [kg,g]=nums(c),[k]=nums(q.prompt);let t=0;for(let i=0;i<k;i++)t+=kg*1000+g;return clean(t/1000);}
  if(/\d m \d+ cm/.test(c)){const [m,cm,k]=nums(c);let t=0;for(let i=0;i<k;i++)t+=m*100+cm;return JSON.stringify([String(Math.floor(t/100)),String(t%100)]);}
  const [a,b]=nums(c);return clean(Math.round(a*10)/10+Math.round((a-b)*10)/10);
 },
 'p4-left-after-two-uses':q=>{
  const [T,a,x]=nums(ctx(q)),more=/more for/.test(ctx(q));
  let left=T;left-=a;left-=more?a+x:a-x;return clean(left);
 },
 'p4-equal-share-of-rest':q=>{
  const c=ctx(q),n=nums(c);
  if(/identical/.test(c)&&!/packets/.test(c)){const [T,p,k,r]=n;return only(Math.round(T*100),e=>Math.abs(p*100+k*e+r*100-T*100)<1e-6)/100;}
  const [n1,n2,T,u1]=n;return only(Math.round(T*100),e=>Math.abs(n1*u1*100+n2*e-T*100)<1e-6)/100;
 },
 'p4-contents-and-empty-mass':q=>{
  const c=ctx(q),n=nums(c);
  if(/identical/.test(c)){const [cnt,T,k,M]=n;const box=only(Math.round(T*100),b=>Math.abs(b+cnt*(M*100/k)-T*100)<1e-6);return box/100;}
  const [loaded,empty]=n,grams=Math.round(loaded*1000)-Math.round(empty*1000);let r=Math.floor(grams/100);if(grams%100>=50)r++;return clean(r/10);
 },
 'p4-two-loads-empty-mass':q=>{
  const c=ctx(q),n=nums(c);
  if(/full of/.test(c)){const [X,fn,fd,Y]=n;return only(X,E=>{const C=X-E;return Math.abs(E+C*fn/fd-Y)<1e-6;});}
  const [cnt,T,k,D]=n;return only(Math.round(T*100),b=>{const u=D*100/k;return Math.abs(b+cnt*u-T*100)<1e-6;})/100;
 },
 'p4-rounded-or-repacked-total':q=>{
  const c=ctx(q),n=nums(c);
  if(/nearest kilogram/.test(q.prompt)){const [g]=n,[k]=nums(q.prompt);let t=0;for(let i=0;i<k;i++)t+=g;return Math.floor(t/1000)+(t%1000>=500?1:0);}
  const [sacks,each,groups]=n;let t=0;for(let i=0;i<sacks;i++)t+=each;return clean(t/groups);
 },
 'p4-multiple-comparison':q=>{
  if(q.picture){const [a,b,k]=nums(ctx(q));let B=0;B+=a;B+=b;return B*k;}
  const [H,k]=nums(ctx(q));const L=only(Math.round(H*100),x=>x*k===Math.round(H*100));return clean((Math.round(H*100)+L)/100);
 },
 'p4-two-combinations-masses':q=>{
  const n=nums(ctx(q)),[a1,c1,P,a2,c2,Q]=n;let found:number[]=[];
  for(let u=1;u<=3000;u++){const vv=(Math.round(P*100)-a1*u)/c1;if(vv>0&&Number.isInteger(vv)&&Math.abs(a2*u+c2*vv-Math.round(Q*100))<1e-6)found.push(u);}
  if(found.length!==1)throw Error('not unique');
  const asked=nums(q.prompt);return asked.length?asked[0]*found[0]/100:found[0]/100;
 },
 'p4-added-mass-multiple':q=>{
  const [T1,T2,k]=nums(ctx(q)),add=Math.round(T2*100)-Math.round(T1*100),pk=add*k,basket=Math.round(T1*100)-pk;
  return JSON.stringify([String(clean(pk/100)),String(clean(basket/100))]);
 },
 'p4-three-distances':q=>{
  const [F,n,d,x]=nums(ctx(q));let second=0;for(let i=0;i<d;i++)second+=F/d*(i<n?1:0);
  return clean(F+second+second+x/1000);
 },
 'p4-equalising-transfer':q=>{
  const [D,E]=nums(ctx(q)),Dh=Math.round(D*100),Eh=Math.round(E*100);
  const sol=[];for(let pail=1;pail<=Eh;pail++){const tank=pail+Dh;if(Math.abs((tank+pail)/2-Eh)<1e-6)sol.push({pail,tank,poured:(tank-pail)/2});}
  if(sol.length!==1)throw Error('not unique');
  const s=sol[0],p=q.prompt;
  return clean((/poured from/.test(p)?s.poured:/in the (?:tank|bucket|drum) at first/.test(p)?s.tank:s.pail)/100);
 },
 'p4-row-with-spaces':q=>{
  const c=ctx(q),n=nums(c);
  if(/tanks/.test(c)){const [j,g,t,s,L]=n;return only(60,k=>k*t+(k-1)*(j*s+(j+1)*g)===L);}
  const [w,p,L]=n;return only(60,k=>k*w+(k-1)*p===L);
 },
 'p4-next-mixed-mass':q=>{
  const parse=(t:string)=>{const m=t.match(/(?:(\d+) )?(\d+)\/(\d+)|(\d+)/);return m?m:null;};
  const text=ctx(q),found=[...text.matchAll(/has a total mass of (\d+(?: \d+\/\d+)?|\d+\/\d+) kg/g)].map(x=>x[1]);
  const val=(t:string):[number,number]=>{const p=t.split(' ');if(p.length===2){const [a,b]=p[1].split('/').map(Number);return [Number(p[0])*b+a,b];}if(p[0].includes('/')){const [a,b]=p[0].split('/').map(Number);return [a,b];}return [Number(p[0]),1];};
  void parse;
  const [a,d1]=val(found[0]),[b,d2]=val(found[1]);
  const den=d1*d2/gcd(d1,d2),x=a*den/d1,y=b*den/d2,r=y+(y-x);
  const g=gcd(r,den),num=r/g,dd=den/g,w=Math.floor(num/dd),rest=num%dd;
  return rest?(w?`${w} ${rest}/${dd}`:`${rest}/${dd}`):String(w);
 },
 'p4-two-container-capacity':q=>{
  const c=ctx(q),[cap,k]=nums(c),[x,y]=nums(q.prompt);
  if(/ml/.test(c)){let t=0;for(let i=0;i<x;i++)t+=cap;for(let i=0;i<y;i++)t+=cap*k;return clean(t/1000);}
  const ch=Math.round(cap*100);let t=0;for(let i=0;i<x;i++)t+=ch;for(let i=0;i<y;i++)t+=ch*k;return clean(t/100);
 },
 'p4-smaller-from-sum-difference':q=>{
  const c=ctx(q),n=nums(c);
  if(/ℓ of water/.test(c)){const [T,d]=n,Tm=Math.round(T*1000);return only(Tm,s=>s+(s+d)===Tm);}
  if(/kg\. The/.test(c)){const [T,d]=n,Tg=Math.round(T*1000);return only(Tg,s=>s+(s+d)===Tg);}
  const T=n[0],k=n[n.length-1],Tc=Math.round(T*100);return only(Tc,s=>s+k*s===Tc)/100;
 },
 'p4-changed-difference':q=>{
  const [D,I,a]=nums(ctx(q)),more=/got/.test(ctx(q));
  let red=100+D,blue=100;
  if(more){red+=a;blue+=I-a;}else{red-=a;blue-=I-a;}
  return red-blue;
 },
 'p4-aquarium-fraction-filled':q=>{
  const n=nums(ctx(q)),[B,x,k,fn,fd]=n,tank=B+x,A=tank*k;let filled=0;for(let i=0;i<fn;i++)filled+=A/fd;return A-filled;
 },
};
export default checks;
