import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const only=(found:number[])=>{if(found.length!==1)throw Error(`${found.length} answers: ${found.slice(0,4)}`);return found[0];};
/** Value of a number sentence such as (3 + 4) × 5. */
const value=(s:string)=>Number(new Function(`return (${s.replace(/×/g,'*')});`)());
const rightChoice=(q:Seen,target:number)=>{const w=(q.choices??[]).filter(c=>value(c)===target);if(w.length!==1)throw Error(`${w.length} choices match`);return w[0];};

const checks:Record<string,Check>={
 'p5-seat-grid':q=>{
  const [f,b,l,r]=nums(text(q));let count=0;
  for(let row=0;row<=f+b;row++)for(let col=0;col<=l+r;col++)if(!/not in/.test(q.prompt)||row!==f)count++;
  return count;
 },
 'p5-thousands-and-hundreds':q=>{
  const [a,b]=nums(q.prompt);
  if(/thousand to make/.test(q.prompt)){const k=a*1000;{const f:number[]=[];for(let n=1000;n<b;n+=1000)if(k+n===b)f.push(n);return only(f);}}
  if(/hundreds must be added/.test(q.prompt))return only(Array.from({length:Math.floor(b/100)},(_,i)=>i+1).filter(n=>a+n*100===b));
  if(/thousands must be taken/.test(q.prompt))return only(Array.from({length:Math.floor(a/1000)},(_,i)=>i+1).filter(n=>a-n*1000===b));
  throw Error('unknown');
 },
 'p5-digits-multiple':q=>{
  const d=text(q).match(/digits (.*?) exactly/)![1].split(/,| and /).map(x=>Number(x.trim())).filter(x=>!Number.isNaN(x)&&/\d/.test(String(x))).sort().join('');
  const [k]=nums(q.prompt),len=d.length,found:number[]=[];
  for(let n=10**(len-1);n<10**len;n++)if(n%k===0&&String(n).split('').sort().join('')===d)found.push(n);
  if(!found.length)throw Error('none');return /smallest/.test(q.prompt)?found[0]:found[found.length-1];
 },
 'p5-digits-nearest-target':q=>{
  const d=text(q).match(/digits (.*?), once/)![1].split(/,| and /).map(x=>x.trim()).filter(Boolean).sort().join('');
  const pm=(r:string):string[]=>r.length<2?[r]:[...r].flatMap((c,i)=>pm(r.slice(0,i)+r.slice(i+1)).map(x=>c+x));
  const all=[...new Set(pm(d).filter(x=>x[0]!=='0').map(Number))].sort((a,b)=>a-b);
  const near=(t:number)=>{const best=Math.min(...all.map(x=>Math.abs(x-t))),w=all.filter(x=>Math.abs(x-t)===best);if(w.length!==1)throw Error('tie');return w[0];};
  if(/smallest even/.test(q.prompt))return all.filter(x=>x%2===0)[0];
  const [t]=nums(q.prompt.replace(/\(a\)|\(b\)/g,''));
  if(/\(a\)/.test(q.prompt)){const odd=all.filter(x=>x%2);return JSON.stringify([String(odd[odd.length-1]),String(near(t))]);}
  return near(t);
 },
 'p5-least-packs':q=>{
  const n=nums(text(q));
  if(/least number of packs/.test(q.prompt)){const [x,pupils,s]=n;let packs=0;while(packs*s<x*pupils)packs++;return packs;}
  if(/cartons/.test(q.prompt)){const [a,b,res]=n;let c=0;while(c*a*b<res)c++;return JSON.stringify([String(c),String(c*a*b-res)]);}
  const [s,cost,people]=n;let buses=0;while(buses*s<people)buses++;return buses*cost;
 },
 'p5-same-in-each-bag':q=>{
  const [A,B]=nums(text(q));const common=[];for(let g=1;g<=Math.min(A,B);g++)if(A%g===0&&B%g===0)common.push(g);
  if(/more than 1 item/.test(text(q)))return A/only(common.filter(g=>g>1));
  const g=common[common.length-1];return /How many bags/.test(q.prompt)?g:A/g;
 },
 'p5-repack-regroup':q=>{
  const n=nums(text(q));
  if(/empty/.test(q.prompt)){const [a,p,q2]=n;let rem=a*p,pages=0;while(rem>0){rem-=q2;pages++;}return a-pages;}
  if(/boxes/.test(q.prompt)){const [total,,q2]=n;let rem=total,boxes=0;while(rem>0){rem-=q2;boxes++;}return boxes;}
  const [a,p,q2]=n;let rem=a*p,rows=0;while(rem>0){rem-=q2;rows++;}return a-rows;
 },
 'p5-sum-then-multiple':q=>{
  const n=nums(text(q));
  if(/marbles/.test(q.prompt)){const [base,k,d]=n,second=base*k;return base+second+(second+d);}
  const [a,b,k]=n;
  if(/Which expression/.test(q.prompt))return rightChoice(q,(a+b)*(k+1));
  return (a+b)+(a+b)*k;
 },
 'p5-every-nth':q=>{
  const t=text(q),n=nums(t);let c=0;
  if(/card/.test(t)){const [N,a,b]=n;for(let i=1;i<=N;i++)if(i%a===0&&i%b===0)c++;return c;}
  if(/Tickets/.test(t)){const [,N,k]=n;for(let i=1;i<=N;i++)if(i%k===0)c++;return c;}
  const [N,k]=n;for(let i=1;i<=N;i++)if(i%k===0)c++;return c;
 },
 'p5-petals-total':q=>{
  const [S,pa,pb,D]=nums(text(q)),found:number[]=[];
  for(let na=1;na*pa<S;na++){const B=S-na*pa;if(B%pb===0&&B-na*pa===D)found.push(na+B/pb);}
  return only(found);
 },
 'p5-total-with-leftover':q=>{
  const t=text(q),n=nums(t);
  if(/eggs/.test(t)){const [s,k,r]=n;return k*s+r;}
  const [k,s,r]=n,total=(k+1)*s+r;
  if(/Which expression/.test(q.prompt))return rightChoice(q,total);
  return total;
 },
};
export default checks;
