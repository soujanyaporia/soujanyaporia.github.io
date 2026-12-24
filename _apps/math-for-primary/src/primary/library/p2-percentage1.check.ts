import type {Check,Seen} from './check';
import {nums} from './check';
import type {TablePicture} from './figure';

const ctx=(q:Seen)=>(q.context??[]).join(' ');
const grab=(t:string,re:RegExp):number=>{const m=t.match(re);if(!m)throw Error('no match '+re);return Number(m[1]);};

const checks:Record<string,Check>={
 'p2-times-as-much-difference':q=>{
  const [a,k]=nums(ctx(q));let small=a,big=0;for(let i=0;i<k;i++)big+=small;return big-small;},
 'p2-admission-by-age':q=>{
  const t=q.picture as TablePicture,ages=nums(ctx(q).replace(/^.*?Their ages are/,'')),bands=t.rows.map(r=>{
   const age=r[1],fare=Number(r[2].replace('$',''));let lo=0,hi=999;
   const u=age.match(/under (\d+)/),r2=age.match(/(\d+) to (\d+)/),up=age.match(/(\d+) years and above/);
   if(u)hi=Number(u[1])-1;else if(r2){lo=Number(r2[1]);hi=Number(r2[2]);}else if(up)lo=Number(up[1]);else throw Error('band');
   return {lo,hi,fare};});
  let sum=0;for(const a of ages){const f=bands.filter(b=>a>=b.lo&&a<=b.hi);if(f.length!==1)throw Error('band for '+a);sum+=f[0].fare;}return sum;},
 'p2-spend-and-receive':q=>{
  const t=ctx(q),start=grab(t,/had \$(\d+)/);let spend=0,get=0;
  const sp=t.match(/(?:bought|spent)[^$]*\$(\d+)/),gv=t.match(/(?:gave|received)[^$]*\$(\d+)/);
  if(!sp||!gv)throw Error('parse');spend=Number(sp[1]);get=Number(gv[1]);
  let money=start;money-=spend;money+=get;return money;},
 'p2-days-to-save':q=>{
  const t=ctx(q),get=grab(t,/gets \$(\d+)/),spend=grab(t,/spends \$(\d+)/),save=get-spend;
  const target=q.prompt.match(/save \$(\d+)\?/);
  if(target){let d=0,s=0;while(s<Number(target[1])){s+=save;d++;}if(s!==Number(target[1]))throw Error('not exact');return d;}
  const w=grab(q.prompt,/in (\d+) weeks/);let s=0;for(let d=0;d<w*7;d++)s+=save;return s;},
 'p2-share-remainder-times':q=>{
  const t=ctx(q),known=grab(t,/had \$(\d+)\./),k=grab(t,/had (\d+) times/),total=grab(t,/\$(\d+) altogether/);
  const names=t.match(/\. (\w+) had \d+ times as much money as (\w+)\./);if(!names)throw Error('names');
  const [,big,small]=names,rest=total-known;let found=0,ans=-1;
  for(let u=1;u<=rest;u++)if(u+k*u===rest){found++;ans=q.prompt.includes(small)?u:k*u;}
  if(found!==1)throw Error('answers');if(q.prompt.includes(big)===q.prompt.includes(small))throw Error('who');return ans;},
 'p2-money-from-pieces':q=>{
  const t=ctx(q),pieces=grab(t,/into (\d+) equal/),n=grab(t,/sold (\d+) whole/);
  const d=t.match(/for \$(\d+) a piece/),c=t.match(/for (\d+) cents a piece/);
  let cents=0;for(let i=0;i<n*pieces;i++)cents+=d?Number(d[1])*100:Number(c![1]);return cents/100;},
 'p2-mass-chain-heavier-lighter':q=>{
  const t=ctx(q),A=grab(t,/is (\d+) g\./);
  if(/but/.test(t)){const [,x,y]=nums(t);return A-x-y;}
  const ms=[...t.matchAll(/is (\d+) g (heavier|lighter)/g)];if(ms.length!==2)throw Error('parse');
  let v=A;for(const [,n,w] of ms)v+=w==='heavier'?Number(n):-Number(n);
  return v;},
 'p2-people-total-and-compare':q=>{
  const [p,qq,r]=nums((q.context??[])[0]);return JSON.stringify([String(p+qq+r),String(p+qq-r)]);},
};
export default checks;
