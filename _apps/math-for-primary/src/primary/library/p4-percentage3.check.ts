import type {Check,Seen} from './check';
import {nums} from './check';

const words=(q:Seen)=>(q.context??[]).join(' ');
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
const cents=(x:number)=>Math.round(x*100);
const only=<T,>(xs:T[]):T=>{if(xs.length!==1)throw Error(`${xs.length} answers`);return xs[0];};
const range=(n:number)=>[...Array(n+1).keys()];

const checks:Record<string,Check>={
 'p4-known-gap-total-value':q=>{
  const [x,y,T,d,vm]=nums(words(q)),k=nums(q.prompt)[0],vo=vm===x?y:x;
  const c=only(range(1000).filter(c=>(c+d)*vm+c*vo===T));return k===vm?c+d:c;
 },
 'p4-bonus-per-complete-block':q=>{
  const [r,B,g]=nums(words(q)),pay=(n:number)=>{let t=0,sets=0;for(let i=1;i<=n;i++){t+=cents(r);if(i%g===0){sets++;t+=cents(B);}}void sets;return t;};
  // Running totals for 0…2000 items, built one item at a time (the same simulation, without starting again for each count).
  if(/\(a\)/.test(q.prompt)){const [,E]=nums(q.prompt),run:number[]=[0];for(let i=1;i<=2000;i++)run.push(run[i-1]+cents(r)+(i%g===0?cents(B):0));const n=only(range(2000).filter(n=>run[n]===cents(E)));return JSON.stringify([String(pay(g)/100),String(n)]);}
  return pay(nums(q.prompt)[0])/100;
 },
 'p4-coins-that-can-be-made':q=>{
  const [n,s,b]=nums(words(q)),ok=(o:string)=>range(n).some(k=>k>0&&k<n&&(n-k)*s+k*b===cents(nums(o)[0])),can=/can be/.test(q.prompt)&&!/cannot/.test(q.prompt);
  return only((q.choices??[]).filter(o=>ok(o)===can));
 },
 'p4-fewest-boxes-or-notes':q=>{
  const [A,B,C,T]=nums(words(q));let best=Infinity;
  for(let i=0;i<=T;i++)for(let j=0;j<=T;j++)for(let k=0;k<=T;k++)if(i*A+j*B+k*C===T)best=Math.min(best,i+j+k);
  return best;
 },
 'p4-fare-allowance-extra-rate':q=>{
  const t=rows(q);
  if(t.length===1){const [fee,inc,e]=[nums(t[0][1])[0],nums(t[0][2])[0],nums(t[0][3])[0]],M=nums(words(q))[0];let pay=cents(fee);for(let i=inc+1;i<=M;i++)pay+=cents(e);return pay/100;}
  const L=nums(t[0][0])[0],first=cents(nums(t[0][1])[0]),r=cents(nums(t[1][1])[0]),D=Math.round(nums(words(q))[0]*10);
  let fare=first,km=L*10;while(km<D){fare+=r;km+=10;}
  if(t.length===3){const W=nums(words(q))[1],step=nums(t[2][0])[0],w=cents(nums(t[2][1])[0]);let used=0;while(used<W){fare+=w;used+=step;}}
  return fare/100;
 },
 'p4-scale-whole-purchase':q=>{
  const [a1,b1,T]=nums(words(q)),[a2,b2]=nums(q.prompt);
  if(a2*b1!==b2*a1)throw Error('not the same multiple');return T*a2/a1;
 },
 'p4-find-equal-change-from-times':q=>{
  const c=words(q),[a,b]=nums(c),k=/twice/.test(c)?2:nums(c.split('Then')[1])[0],gives=/gave away/.test(c);
  return only(range(a).filter(x=>gives?(a-x)===k*(b-x)&&b-x>0:(a+x)===k*(b+x)));
 },
 'p4-family-package-extra-members':q=>{
  const t=rows(q),pr=(r:number,c:number)=>cents(nums(t[r][c])[0]),c=words(q),weekend=/Saturday|Sunday/.test(c),n=nums(c);
  if(/How many children/.test(q.prompt)){const P=cents(n[1]);return only(range(30).filter(ch=>ch>=2&&pr(2,2)+(ch-2)*pr(4,2)===P));}
  const [ad,ch]=n;
  if(!weekend)return (ad*pr(0,1)+ch*pr(1,1))/100;
  return (pr(2,2)+Math.max(0,ad-2)*pr(3,2)+Math.max(0,ch-2)*pr(4,2))/100;
 },
 'p4-number-thrown-away':q=>{
  const [c,C,s,R]=nums(words(q)),bought=cents(C)/cents(c),sold=cents(R)/cents(s);
  if(!Number.isInteger(bought)||!Number.isInteger(sold))throw Error('not exact');return bought-sold;
 },
 'p4-most-with-set-offer':q=>{
  const [p,g,qq]=nums(words(q)),B=cents(nums(q.prompt)[0]);let best=0;
  for(let s=0;s*cents(qq)<=B;s++){const left=B-s*cents(qq);best=Math.max(best,s*g+Math.floor(left/cents(p)));}
  return best;
 },
 'p4-choose-items-exact-amount':q=>{
  const t=rows(q),price=(o:string)=>t.filter(r=>o.includes(r[0])).reduce((s,r)=>s+cents(nums(r[1])[0]),0),all=t.reduce((s,r)=>s+cents(nums(r[1])[0]),0),c=words(q);
  const need=/put 2 items back/.test(c)?all-cents(nums(c)[0]):cents(nums(c)[0]);
  return only((q.choices??[]).filter(o=>price(o)===need));
 },
 'p4-free-child-for-adults':q=>{
  const n=nums(words(q)),[adult,child,g]=n,[A,C]=n.slice(4);let free=0;for(let i=g;i<=A;i+=g)if(free<C)free++;
  return (A*cents(adult)+(C-free)*cents(child))/100;
 },
 'p4-days-until-savings-equal':q=>{
  const [x1,x2,p1,p2]=nums(words(q));return only(range(1000).filter(d=>x1+p1*d===x2+p2*d));
 },
 'p4-days-savings-equal-and-ahead':q=>{
  const [x1,x2,p1,p2]=nums(words(q)),L=nums(q.prompt.split('(b)')[1])[0],fast=p1>p2?1:2;
  const d1=only(range(1000).filter(d=>x1+p1*d===x2+p2*d)),d2=only(range(1000).filter(d=>(fast===1?(x1+p1*d)-(x2+p2*d):(x2+p2*d)-(x1+p1*d))===L));
  return JSON.stringify([String(d1),String(d2)]);
 },
 'p4-fixed-coin-count-value':q=>{
  const all=nums(words(q)),kinds=all.slice(0,-0||undefined),n=nums((q.context??[])[1])[0],types=nums((q.context??[])[0]);void kinds;
  const vals:number[]=[];const go=(i:number,left:number,sum:number)=>{if(i===types.length-1){vals.push(sum+left*types[i]+0);return;}for(let k=0;k<=left;k++)go(i+1,left-k,sum+k*types[i]);};
  go(0,n-types.length,types.reduce((a,b)=>a+b,0));
  return (/greatest/.test(q.prompt)?Math.max(...vals):Math.min(...vals))/100;
 },
 'p4-which-two-items-paid':q=>{
  const t=rows(q),[k,j,ch]=nums(words(q)),spent=500*k+50*j-cents(ch),price=(o:string)=>t.filter(r=>o.includes(r[0])).reduce((s,r)=>s+cents(nums(r[1])[0]),0);
  return only((q.choices??[]).filter(o=>price(o)===spent));
 },
 'p4-bundles-equal-numbers':q=>{
  const t=rows(q),[c1,p1]=nums(t[0][1]),[c2,p2]=nums(t[1][1]),[mm,,T]=nums(q.prompt),cost=(n:number)=>n/c1*cents(p1)+n/c2*cents(p2);
  const n=only(range(1000).filter(n=>n>0&&n%c1===0&&n%c2===0&&cost(n)===cents(T)));
  return JSON.stringify([String(cost(mm)/100),String(2*n)]);
 },
 'p4-pack-price-bound-compare':q=>{
  const [n,,,P1,U]=nums(words(q)),packs=n/2,left=cents(U)-packs*cents(P1);
  if(/less than/.test(words(q))){if(left>0&&left<cents(P1))return 'more expensive';throw Error('not settled');}
  if(left>=cents(P1))return 'cheaper';throw Error('not settled');
 },
 'p4-same-spend-two-prices':q=>{
  const t=rows(q),a=nums(t[0][1])[0],b=nums(t[1][1])[0],d=nums(words(q))[0];
  const n=only(range(2000).filter(n=>n>0&&n*b===(n+d)*a));return /How much/.test(q.prompt)?n*b:n;
 },
};
export default checks;
