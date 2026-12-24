import type {Check} from './check';
import {nums} from './check';
import {NAMES} from '../core/kit';
const cents=(x:number)=>Math.round(x*100);
const namesIn=(t:string)=>[...t.matchAll(/[A-Z][a-z]+/g)].map(x=>x[0]).filter(n=>NAMES.includes(n));
const rows=(q:{picture?:unknown})=>(q.picture as {rows:string[][]}).rows;
const checks:Record<string,Check>={
 'p6-pct5-revenue-difference-shares':q=>{
  const c=q.context!,[a,b,p,q2]=nums(c[0]),names=namesIn(c[0]),d=nums(c[1])[0],price=cents(nums(c[2])[0]),[hi,lo]=namesIn(c[1]);
  const m2=/did (\w+) collect than (\w+)/.exec(q.prompt)!;
  const found:number[]=[];
  for(let T=1;T<=6000;T++){
   const A=T*a/b;if(!Number.isInteger(A))continue;const rest=T-A,B=rest*p/(p+q2),C=rest*q2/(p+q2);if(!Number.isInteger(B)||!Number.isInteger(C))continue;
   const s:Record<string,number>={[names[0]]:A,[names[1]]:B,[names[2]]:C};
   if(s[hi]-s[lo]===d)found.push(T);
   if(found.length===1&&found[0]===T){(q as Record<string,unknown>).__s=s;}
  }
  if(found.length!==1)throw Error('total not unique');
  const T=found[0],A=T*a/b,rest=T-A,s:Record<string,number>={[names[0]]:A,[names[1]]:rest*p/(p+q2),[names[2]]:rest*q2/(p+q2)};
  return JSON.stringify([String(T),String(Math.round((s[m2[1]]-s[m2[2]])*price)/100)]);},
 'p6-pct5-equal-amounts-eaten':q=>{
  const c=q.context!,W=nums(c[0])[0],[p,r]=nums(c[1]);const ans:number[]=[];
  const eaten=W-W*p/100;
  for(let N=1;N<=5000;N++)if(Math.abs(N-N*r/100-eaten)<1e-9)ans.push(N);
  if(ans.length!==1)throw Error('nuggets');
  const N=ans[0];
  if(/altogether/.test(q.prompt))return W+N;
  const left=W*p/100,Xn=nums(c[2])[0];return JSON.stringify([String(N),String(Math.round((Xn-left)/left*100))]);},
 'p6-pct5-equal-quantity-pack-sizes':q=>{
  const [a,ca,b,cb]=nums(q.context![0]),M=nums(q.context![1])[0];let best=0,bestCost=0;
  for(let n=1;n<=2000;n++){if(n%a||n%b)continue;const cost=n/a*ca+n/b*cb;if(cost>M)break;best=n;bestCost=cost;}
  if(/greatest total/.test(q.prompt))return 2*best;
  if(/left/.test(q.prompt))return M-bestCost;
  return best/a+best/b;},
 'p6-pct5-unit-discount-from-revenue':q=>{
  const c=q.context!,[nJ,nL]=nums(c[1]),[g,D]=nums(c[2]),more=/more than/.test(c[2]);
  const rj=D*100/g,rl=more?rj+D:rj-D;
  // search the usual price in whole dollars that matches both months
  const out:number[]=[];for(let P=1;P<=2000;P++){if(Math.abs(P*nJ-rj)>1e-9)continue;const sale=rl/nL;out.push(P-sale);}
  if(out.length!==1)throw Error('discount');return out[0];},
 'p6-pct5-claims-unknown-groups':q=>{
  const c=q.context!,pX=nums(c[1])[0],pY=nums(c[2])[0],[X]=namesIn(c[0]);
  const stmt=/"(.*)"/.exec(q.prompt)![1],kinds=/box of (.+?) and (.+?)\./.exec(c[0])!,a=kinds[1];
  const share=(who:string,item:string)=>(who===X?pX:pY)*(item===a?1:-1)+(item===a?0:100);
  let m=/^(\w+) had a (greater|smaller) percentage of (.+) than (\w+)\.$/.exec(stmt);
  if(m)return (m[2]==='greater'?share(m[1],m[3])>share(m[4],m[3]):share(m[1],m[3])<share(m[4],m[3]))?'True':'False';
  m=/^(\w+) had more (.+) than (.+)\.$/.exec(stmt);
  if(m){if(NAMES.includes(m[3]))return 'Not possible to tell';return share(m[1],m[2])>share(m[1],m[3])?'True':'False';}
  if(/^\w+ had \d+ /.test(stmt))return 'Not possible to tell';
  throw Error('claim');},
 'p6-pct5-tariff-table':q=>{
  const t=q.picture as {head:string[];rows:string[][]},limits=t.rows.map(r=>nums(r[0]).pop()!);
  let total=0;const costs:Record<string,number>={};
  for(const mm of q.context![0].matchAll(/parcel of ([\d.]+) kg to ([A-Za-z ]+?)(?: and|\.)/g)){
   const w=Number(mm[1]),row=limits.findIndex(l=>w<=l),col=t.head.indexOf(mm[2]);costs[mm[2]]=cents(Number(t.rows[row][col].slice(1)));total+=costs[mm[2]];}
  if(/change/.test(q.prompt)){const note=nums(q.prompt.split('pays')[1])[0];return (note*100-total)/100;}
  if(/How much more/.test(q.prompt)){const [p1,p2]=/to (.+) cost than the parcel to (.+)\?/.exec(q.prompt)!.slice(1);return (costs[p1]-costs[p2])/100;}
  return total/100;},
 'p6-pct5-promotion-single-customers':q=>{
  const c=q.context!,P=cents(nums(c[0])[0]),d=cents(nums(c[1])[0]),[k,R0]=nums(c[2]),R=cents(R0);
  let s=-1;for(let n=0;n<=5000;n++)if(k*(2*P-d)+n*P===R){if(s>=0)throw Error('dup');s=n;}
  if(s<0)throw Error('none');
  if(/only one/.test(q.prompt))return s;if(/sold altogether/.test(q.prompt))return 2*k+s;return k+s;},
 'p6-pct5-total-from-pair-sums':q=>{
  const c=q.context!,vals=c.map(t=>nums(t)).map(n=>/kg/.test(c[0])?n[n.length-1]:n[n.length-1]);
  const k=/kg/.test(c[0])?10:100,[s1,s2,s3]=vals.map(v=>Math.round(v*k));
  const find=()=>{const r:number[][]=[];for(let a=0;a<=s1;a++){const b=s1-a,cc=s2-b;if(cc>=0&&cc+a===s3)r.push([a,b,cc]);}return r;};
  const sol=find();if(sol.length!==1)throw Error('sums');const [a,b,cc]=sol[0];
  if(/altogether|total mass/.test(q.prompt))return (a+b+cc)/k;
  const who=/does (\w+) have/.exec(q.prompt)![1];
  const first=namesIn(c[0])[0],second=namesIn(c[0])[1],third=namesIn(c[1])[1];
  return ({[first]:a,[second]:b,[third]:cc} as Record<string,number>)[who]/k;},
 'p6-pct5-area-percentage-scaling':q=>{
  const t=q.context![0],[a,b]=nums(t);
  if(/square/.test(t))return (100+a)*(100+a)/100-100;
  if(/does not change/.test(t)){for(let d=1;d<100;d++)if((100+a)*(100-d)===10000)return d;throw Error('none');}
  const dec=/decreased/.test(t);
  const area=(100+a)*(dec?100-b:100+b)/100;
  return /increase of|did the area/.test(q.prompt)?area-100:area;},
 'p6-pct5-transfer-conserved-types':q=>{
  const c=q.context!,[c1,s1,c2,s2]=nums(c[0]),[pf,qs]=nums(c[2]);const sols:number[][]=[];
  for(let gC=0;gC<=c1;gC++)for(let gS=0;gS<=s1;gS++){
   const fa=c1-gC,fb=s1-gS,ra=s2+gS;const ft=fa+fb,rt=c2+gC+ra;
   if(ft>0&&rt>0&&fa*100===pf*ft&&ra*100===qs*rt)sols.push([gC,gS]);}
  if(sols.length!==1)throw Error('transfer '+sols.length);
  return /altogether/.test(q.prompt)?sols[0][0]+sols[0][1]:sols[0][1];},
 'p6-pct5-earnings-difference-periods':q=>{
  const r=rows(q),pay=Object.fromEntries(r.map(x=>[x[0],Number(x[1])])),
  m1=/do (\w+) and (\w+) earn together than (\w+) in (\d+) months/.exec(q.prompt),m2=/will (\w+) and (\w+) together earn \$(\d+) more than (\w+)\?/.exec(q.prompt),m3=/How much less do (\w+) and (\w+) earn together than (\w+) in (\d+) weeks/.exec(q.prompt);
  if(m1)return (pay[m1[1]]+pay[m1[2]]-pay[m1[3]])*Number(m1[4]);
  if(m3)return (pay[m3[3]]-pay[m3[1]]-pay[m3[2]])*Number(m3[4]);
  const per=pay[m2![1]]+pay[m2![2]]-pay[m2![4]];let months=0;for(let n=1;n<=100;n++)if(n*per===Number(m2![3]))months=n;if(!months)throw Error('months');return months;},
};
export default checks;
