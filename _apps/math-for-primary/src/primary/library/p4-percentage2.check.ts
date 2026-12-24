import type {Check,Seen} from './check';
import {nums} from './check';

const words=(q:Seen)=>(q.context??[]).join(' ');
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
const cents=(x:number)=>Math.round(x*100);
/** Every whole-cent value in 0…max that passes. Throws unless exactly one does. */
const only=(max:number,ok:(n:number)=>boolean)=>{const f:number[]=[];for(let i=0;i<=max;i++)if(ok(i))f.push(i);if(f.length!==1)throw Error(`${f.length} answers`);return f[0];};
const near=(x:number,p:number)=>{let best=0,gap=Infinity;for(let c=0;c<=x+p;c+=p){const g=Math.abs(c-x);if(g<gap){gap=g;best=c;}}return best;};

const checks:Record<string,Check>={
 'p4-pct2-round-calculated-amount':q=>{
  const n=nums(words(q));
  if(/spent/.test(words(q))){let have=n[0];for(const s of n.slice(1))have-=s;return near(have,10);}
  const [x,g]=n;let a=x,b=x;for(let i=0;i<g;i++)b++;return near(a+b,100);
 },
 'p4-pct2-allowance-and-savings':q=>{
  if(q.picture&&(q.picture as {type:string}).type==='bars'){const vals=(q.picture as unknown as {values:number[]}).values,A=nums(words(q))[0];let have=0;for(const v of vals)have+=A-v;return have;}
  const [W,n,d,f]=nums(words(q)),weeks=nums(q.prompt)[0];let saved=0;for(let w=0;w<weeks;w++)saved+=W-W/d*n-f;return saved;
 },
 'p4-pct2-rate-difference':q=>{
  if(q.picture){const kind=/adult/.test(q.prompt)?'adult':'child',row=rows(q).find(r=>r[0].toLowerCase()===kind)!,n=nums(q.prompt)[0],a=nums(row[1])[0],b=nums(row[2])[0];let d=0;for(let i=0;i<n;i++)d+=cents(b)-cents(a);return d/100;}
  const w=nums(q.prompt)[0],[x,y]=nums(words(q));
  if(/saves/.test(words(q))){let more=0;for(let i=0;i<w;i++)more+=cents(y)-cents(x);return more/100;}
  const [pa,pb]=nums(words(q));let s=0;for(let i=0;i<w;i++)s+=cents(pa)-cents(pb);return s/100;
 },
 'p4-pct2-linked-unit-prices':q=>{
  const c=nums(words(q));
  if(/cost as much as/.test(words(q))){const [p,qq]=nums((q.context??[])[0]),[T,cc]=nums((q.context??[])[1]),d=nums(q.prompt)[0];const x=T/cc;return only(100000,y=>p*cents(x)===qq*y)*d/100;}
  const [n1,p,n2,e]=c;return only(100000,y=>n2*y===cents(n1*p+e))/100;
 },
 'p4-pct2-tiered-prices':q=>{
  const r=rows(q),n=nums(r[0][0])[0],p1=cents(nums(r[0][1])[0]),p2=cents(nums(r[1][1])[0]);
  const cost=(k:number)=>{let t=0;for(let i=1;i<=k;i++)t+=i<=n?p1:p2;return t;};
  if(/\(a\)/.test(q.prompt)){const B=cents(nums(q.prompt.split('(b)')[1])[0]);let k=0;while(cost(k+1)<=B)k++;return JSON.stringify([String(cost(n)/100),String(k)]);}
  return cost(nums(q.prompt)[0])/100;
 },
 'p4-pct2-two-shortfalls':q=>{
  const text=words(q),sh=[...text.matchAll(/(\w+) wanted to buy .*? short of \$(\d+(?:\.\d+)?)/g)].map(m=>({name:m[1],s:cents(Number(m[2]))}));
  if(!/true, false/.test(q.prompt)){const [A,B]=sh;return Math.abs(A.s-B.s)/100;}
  const L=Math.max(sh[0].s,sh[1].s),st=q.prompt.split('"')[1],prices:number[]=[];for(let p=L;p<=L+5000;p++)prices.push(p);
  const truth=(p:number)=>{
   const more=st.match(/^(\w+) had more money than (\w+)\./);
   if(more){const h=(n:string)=>p-sh.find(x=>x.name===n)!.s;return h(more[1])>h(more[2]);}
   const v=cents(nums(st)[0]);if(/at least/.test(st))return p>=v;if(/less than/.test(st))return p<v;return p===v;
  };
  // A price below the larger shortfall would leave somebody with negative money, so it is not allowed.
  const t=prices.filter(truth).length;return t===prices.length?'True':t===0?'False':'Not possible to tell';
 },
 'p4-pct2-balances-after-spending':q=>{
  const [d,x,y]=nums(words(q)),names=[...words(q).matchAll(/At first, (\w+) had .* more than (\w+)\./g)][0],A=names[1],B=names[2];
  for(const base of [100,250]){const b=base,a=b+d,la=a-x,lb=b-y;if(/Who had/.test(q.prompt))return la===lb?'They had the same amount':la>lb?A:B;return Math.abs(la-lb);}
  throw Error('no answer');
 },
 'p4-pct2-coins-after-known-coins':q=>{
  const t=nums(words(q)),[n,known,d0,lo,hi,V]=t,r=n-known,asked=nums(q.prompt)[0];
  const sols:number[][]=[];for(let x=0;x<=r;x++)if(cents(V)-known*d0===x*lo+(r-x)*hi)sols.push([x,r-x]);
  if(sols.length!==1)throw Error(`${sols.length} answers`);return asked===lo?sols[0][0]:sols[0][1];
 },
 'p4-pct2-coins-for-an-amount':q=>{
  const text=words(q);
  if(/note/.test(text)){const note=nums(text)[0],coin=nums(text.split('for')[1])[0];let have=0,k=0;while(have<note*100){have+=coin;k++;}return k;}
  const c=nums(q.prompt)[0],amount=cents(nums(text)[0]);return only(2000,k=>k*c===amount);
 },
 'p4-pct2-sales-after-groups-removed':q=>{
  const r=rows(q),f=[...words(q).matchAll(/(\d+)\/(\d+) of the (\w+)s/g)],price=nums(words(q).split('sold at')[1])[0];
  let items=0;for(let i=0;i<2;i++){const total=Number(r[i][1]),per=Number(r[i][2]),sold=Number(f[i][1])/Number(f[i][2])*total;items+=(total-sold)*per;}
  return cents(price)*items/100;
 },
 'p4-pct2-pairs-and-one-extra':q=>{
  const c0=words(q),[a]=nums((q.context??[])[0]),[c1,c2,T]=nums((q.context??[])[1]),names=c0.match(/^An? (.+?) and an? (.+?) cost/)!,asked=q.prompt.includes(names[1]+'s')?1:2,k=nums(q.prompt)[0];
  const sols:number[]=[];for(let x=0;x<=cents(a);x++)if(c1*x+c2*(cents(a)-x)===cents(T))sols.push(x);
  if(sols.length!==1)throw Error(`${sols.length} answers`);return (asked===1?sols[0]:cents(a)-sols[0])*k/100;
 },
 'p4-pct2-overlapping-pair-prices':q=>{
  const [ctx0,ctx1,ctx2]=q.context!,[x,y,z,T]=nums(ctx0),p=cents(nums(ctx1)[0]),qq=cents(nums(ctx2)[0]),total=cents(T);
  const sols:number[]=[];for(let s=0;s<=Math.min(p,qq);s++)if(x*(p-s)+y*s+z*(qq-s)===total)sols.push(p-s);
  if(sols.length!==1)throw Error(`${sols.length} answers`);return sols[0]/100;
 },
 'p4-pct2-daily-increase-savings':q=>{
  const [f,m1,d]=nums((q.context??[])[0]),days=m1+1;let each=cents(f),total=0;for(let i=0;i<days;i++){total+=each;each+=cents(d);}
  if(/\(b\)/.test(q.prompt)){const k=nums((q.context??[])[1])[0];if(total%k)throw Error('uneven');return JSON.stringify([String(total/100),String(total/k/100)]);}
  return total/100;
 },
};
export default checks;
