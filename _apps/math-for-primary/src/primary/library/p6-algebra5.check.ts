import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const facs=(n:number)=>{const f:number[]=[];for(let i=1;i<=n;i++)if(n%i===0)f.push(i);return f;};
const checks:Record<string,Check>={
 'p6-alg5-category-difference':q=>{
  const c=q.context!,fewer=/fewer/.test(c[1]),D=nums(c[1])[0],r=nums(c[2])[0],g=nums(c[3])[0],seen=new Set<number>();
  for(const a of [200,300,500]){const xT=a+a+g,yT=fewer?xT-D:xT+D,y1=a+r,y2=yT-y1;if(y2<=0)throw Error('negative');seen.add(y2-y1);}
  if(seen.size!==1)throw Error('not constant');return [...seen][0];
 },
 'p6-alg5-missing-factors':q=>{
  const [k,...list]=nums(text(q)),mx=Math.max(...list),found:number[]=[];
  for(let n=mx;n<=3000;n+=mx)if(facs(n).length===k&&list.every(s=>n%s===0))found.push(n);
  if(found.length!==1)throw Error('number not unique');
  const missing=facs(found[0]).filter(f=>!list.includes(f));
  return /other two/.test(q.prompt)?JSON.stringify(missing.map(String)):(missing.length===1?missing[0]:(()=>{throw Error('missing count');})());
 },
 'p6-alg5-factor-sum-addend':q=>{
  const [n]=nums(text(q)),d=nums(q.prompt)[0];let s=0;for(let i=1;i<=n;i++)if(n%i===0)s+=i;
  if(q.choices){const ok=q.choices.filter(c=>(s+Number(c))%d===0);if(ok.length!==1)throw Error('choices');return ok[0];}
  let x=1;while((s+x)%d!==0)x++;return x;
 },
 'p6-alg5-undo-doubling-gifts':q=>{
  const t=text(q),[T]=nums(t),names=t.match(/^(\w+), (\w+) and (\w+) had/)!.slice(1),who=q.prompt.match(/did (\w+) have/)![1],found:number[][]=[];
  for(let a=0;a<=T;a++)for(let b=0;a+b<=T;b++){const c=T-a-b;let A=a,B=b,C=c;const g1=B;A-=g1;B+=g1;if(A<0)continue;const g2=C;B-=g2;C+=g2;if(B<0)continue;if(A===B&&B===C)found.push([a,b,c]);}
  if(found.length!==1)throw Error('not unique');return found[0][names.indexOf(who)];
 },
 'p6-alg5-number-line-sum':q=>{
  const items=(q.picture as {items:{k:string;at?:number[];t?:string;p?:number[][];arrow?:boolean}[]}).items;
  const labels=items.filter(i=>i.k==='text'&&/\d/.test(i.t!)).map(i=>({at:i.at![0],v:nums(i.t!)[0]})),arrows=items.filter(i=>i.arrow).map(i=>i.p![0][0]);
  if(labels.length!==2||arrows.length!==2)throw Error('marks');
  const [a,b]=labels,step=(b.v-a.v)/(b.at-a.at);return Math.round(arrows.reduce((s,x)=>s+a.v+(x-a.at)*step,0)*1000)/1000;
 },
 'p6-alg5-transfer-difference-ratio':q=>{
  const c=q.context!,D=nums(c[0])[0],t=nums(c[1])[0],k=nums(c[2])[0],S=c[0].split(' ')[0],giver=c[1].split(' ')[0],found:number[]=[];
  for(let j0=1;j0<=5000;j0++){const s0=j0+D;let s=s0,j=j0;if(giver===S){s-=t;j+=t;}else{j-=t;s+=t;}if(j>0&&s===k*j)found.push(s0);}
  if(found.length!==1)throw Error('not unique');return found[0];
 },
 'p6-alg5-count-fraction-conditions':q=>{
  const c=q.context!,[lo,hi]=nums(c[0]),second=nums(c[2]),[,b,d,r]=second;let count=0;
  for(let n=lo+1;n<hi;n++){
   const first=/multiple of/.test(c[1])?n%nums(c[1])[0]===0:(()=>{const [,a,cc]=nums(c[1]);return n%(a*cc)===0&&Number.isInteger(n/a/cc);})();
   if(first&&n%b===0&&(n/b)%d===r)count++;
  }
  return count;
 },
 'p6-alg5-ratio-percent-total':q=>{
  const c=q.context!,[a,b,cc]=nums(c[0]),p=nums(c[1])[0],qq=nums(c[2])[0],T=nums(c[4])[0],found:number[]=[];
  for(let u=1;u<=20000;u++){const sum=a*u*(100+p)/100+b*u*(100-qq)/100+cc*u;if(Math.abs(sum-T)<1e-9)found.push(u);}
  if(found.length!==1)throw Error('not unique');const u=found[0];
  return /total/.test(q.prompt)?(a+b+cc)*u:a*u;
 },
};
export default checks;
