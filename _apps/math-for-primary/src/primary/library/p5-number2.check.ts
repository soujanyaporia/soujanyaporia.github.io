import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const only=(found:number[])=>{if(found.length!==1)throw Error(`${found.length} answers: ${found.slice(0,4)}`);return found[0];};
const dig=(n:number)=>String(n).split('').map(Number);
const POS=['thousands','hundreds','tens','ones'];
const ev=(s:string)=>Number(new Function(`return (${s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')});`)());

const checks:Record<string,Check>={
 'p5-digit-clues-sum':q=>{
  const t=text(q),[bound,S]=[nums(t.split('.')[0])[0],Number(/sum of the four digits is (\d+)/.exec(t)![1])];
  const rules:((d:number[])=>boolean)[]=[];
  for(const m of t.matchAll(/The (\w+) digit is twice the (\w+) digit/g)){const i=POS.indexOf(m[1]),j=POS.indexOf(m[2]);rules.push(d=>d[i]===2*d[j]);}
  for(const m of t.matchAll(/The (\w+) digit is (\d) more than the (\w+) digit/g)){const i=POS.indexOf(m[1]),j=POS.indexOf(m[3]),c=Number(m[2]);rules.push(d=>d[i]===d[j]+c);}
  for(const m of t.matchAll(/The (\w+) digit is the sum of the (\w+) digit and the (\w+) digit/g)){const i=POS.indexOf(m[1]),j=POS.indexOf(m[2]),k=POS.indexOf(m[3]);rules.push(d=>d[i]===d[j]+d[k]);}
  const found:number[]=[];
  for(let x=1000;x<bound;x++){const d=dig(x);if(new Set(d).size===4&&d.reduce((a,b)=>a+b)===S&&rules.every(r=>r(d)))found.push(x);}
  if(rules.length<2)throw Error('rules not read');
  return only(found);
 },
 'p5-digit-count-numbers':q=>{
  const [a,b,S]=nums(text(q));let c=0;
  for(let x=1000;x<10000;x++){const d=dig(x);if(d[0]===a&&d[3]===b&&new Set(d).size===4&&d.reduce((p,e)=>p+e)===S)c++;}
  return c;
 },
 'p5-hall-people-equal':q=>{
  const t=text(q),[a,b,l]=[...t.matchAll(/(\d+) people/g)].map(x=>Number(x[1]));const ok:number[]=[];
  for(let n=1;n<2000;n++)if(a-l===b+n)ok.push(n);
  return only(ok);
 },
 'p5-train-start-passengers':q=>{
  const t=text(q),stops=[...t.matchAll(/(\d+) passengers got off and (\d+) passengers got on/g)].map(m=>[Number(m[1]),Number(m[2])]);
  const last=Number(/all (\d+) passengers left/.exec(t)![1]),ok:number[]=[];
  for(let s=1;s<3000;s++){let cur=s,fine=true;for(const [off,on] of stops){if(cur<off){fine=false;break;}cur=cur-off+on;}if(fine&&cur===last)ok.push(s);}
  return only(ok);
 },
 'p5-brackets-place':q=>{
  const target=Number(/= (\d+)$/.exec(q.display!)![1]),good=(q.choices??[]).filter(c=>{const left=c.split(' = ')[0];return ev(left)===target&&/\(/.test(left);});
  const plainLeft=q.display!.split(' = ')[0];
  if(ev(plainLeft)===target)throw Error('already true');
  if(good.length!==1)throw Error(`${good.length} choices`);
  return good[0];
 },
 'p5-equal-after-loss-gain':q=>{
  const t=text(q),[T,x,y]=nums(t),names=/^(\w+) and (\w+) had/.exec(t)!,asked=/did (\w+) have (in the end|at first)/.exec(q.prompt)!;
  let jStart=0;
  for(let j=1;j<T;j++)if(j-x===(T-j)+y)jStart=j;
  if(!jStart)throw Error('none');
  if(asked[2]==='in the end')return jStart-x;
  return asked[1]===names[1]?jStart:T-jStart;
 },
 'p5-even-factor-multiple':q=>{
  const t=text(q),[lo,hi,F,M]=nums(t),even=/an even number/.test(t),found:number[]=[];
  for(let x=lo+1;x<hi;x++){let isF=false;for(let k=1;k<=F;k++)if(k*x===F)isF=true;let isM=false;for(let k=1;k*M<=x;k++)if(k*M===x)isM=true;if(isF&&isM&&(!even||x%2===0))found.push(x);}
  const n=only(found);
  return /sum of the digits/.test(q.prompt)?dig(n).reduce((a,b)=>a+b):n;
 },
 'p5-reverse-three-transfers':q=>{
  const t=text(q),[T,s,e]=nums(t),found:number[][]=[];
  for(let a=0;a<=T;a++)for(let b=0;a+b<=T;b++){const c=T-a-b,a2=a-s,b2=b+s,b3=b2/2,c2=c+b3-e;if(a2>=0&&c2>=0&&a2===b3&&b3===c2)found.push([a,b]);}
  const [a,b]=found.length===1?found[0]:(()=>{throw Error(`${found.length} solutions`);})();
  return /How much more/.test(q.prompt)?b-a:b;
 },
 'p5-surplus-shortage-pupils':q=>{
  const t=text(q),n=nums(t);
  if(/the same number of/.test(t)){const [p,s,qq,sh]=n;const ok:number[]=[];for(let pu=1;pu<500;pu++)if(p*pu+s===qq*pu-sh)ok.push(pu);return 2*(p*only(ok)+s);}
  const [p,s,qq,sh]=n,ok:number[]=[];
  for(let pu=1;pu<500;pu++)if(p*pu+s===qq*pu-sh)ok.push(pu);
  const pu=only(ok);
  return /How many pupils/.test(q.prompt)?pu:p*pu+s;
 },
 'p5-product-scaling':q=>{
  const t=text(q);
  if(/The product of two numbers/.test(t)){const [P,k1,k2]=nums(t);return /divided by/.test(t)?P*k1/k2:P*k1*k2;}
  if(/☐/.test(t)){const [a,b,a2]=nums(t);return Number((a*b/a2).toFixed(3));}
  const [a,b,P]=nums(t),[x,y]=nums(q.prompt);if(a*b!==P)throw Error('fact');return Number((x*y).toFixed(3));
 },
 'p5-ratio-transfer-then-buy':q=>{
  const t=text(q),word=(w:string)=>w==='twice'?2:Number(w);
  const m1=/had (twice|\d+)(?: times)? as many stickers as \w+ at first/.exec(t)!,m2=/After that, \w+ had (twice|\d+)(?: times)? as many stickers as/.exec(t)!;
  const k1=word(m1[1]),k2=word(m2[1]),g=Number(/gave (\d+) stickers/.exec(t)![1]),b=Number(/bought (\d+) more stickers/.exec(t)![1]),F=Number(/had (\d+) stickers in the end/.exec(t.replace(/(\d),(\d{3})/g,'$1$2'))![1]);
  const ok:number[]=[];
  for(let s=1;s<F;s++){const A=k1*s-g+b,Bn=s+g;for(let x=0;x<F;x++)if(Bn+x===k2*A&&Bn+x===F)ok.push(x);}
  return only(ok);
 },
 'p5-count-a-digit':q=>{
  const t=text(q),dg=String(nums(q.prompt)[0]);let a=1,b:number;
  if(/pages/.test(t))b=nums(t)[3]??nums(t).pop()!;else{[a,b]=nums(t);}
  let c=0;for(let x=a;x<=b;x++)for(const ch of String(x))if(ch===dg)c++;
  return c;
 },
 'p5-closest-pair-fixed-sum':q=>{
  const t=text(q),S=nums(t)[0],big=/greatest/.test(q.prompt),lo=/4-digit/.test(t)?[100,999,1000,9999]:[10,99,100,999],diffs:number[]=[];
  for(let x=lo[0];x<=lo[1];x++){const y=S-x;if(y>=lo[2]&&y<=lo[3])diffs.push(y-x);}
  return big?Math.max(...diffs):Math.min(...diffs);
 },
 'p5-packets-given-away':q=>{
  const [B,per,n,r]=nums(text(q).replace(/Each pupil got at least 1\./,'')),B0=B;let best=-1;
  for(let T=1;T<B0;T++)for(let k=1;k<=T;k++){const p=per*k;if(p%n===r&&Math.floor(p/n)>=1)best=Math.max(best,T-k);}
  return best;
 },
 'p5-bags-two-sizes':q=>{
  const t=text(q),n=nums(t);
  if(q.structuredResponse){const [M0,g,N,s,l]=n;const M=M0*(100-g)/100;let x=-1;for(let k=0;k<=N;k++)if(s*(N-k)+l*k===M)x=k;return JSON.stringify([String(M),String(x)]);}
  const [M,N,s,l]=n,ok:number[]=[];
  for(let k=0;k<=N;k++)if(s*(N-k)+l*k===M)ok.push(k);
  return only(ok);
 },
 'p5-common-factors-sum':q=>{
  const [a,b]=nums(text(q)),odd=/odd common/.test(q.prompt);let s=0;
  for(let x=1;x<=Math.min(a,b);x++)if(a%x===0&&b%x===0&&(!odd||x%2===1))s+=x;
  return s;
 },
};
export default checks;
