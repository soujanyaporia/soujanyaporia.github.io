import type {Check,Seen} from './check';
import {nums} from './check';

/** Every answer is found again by trying whole numbers until the story fits. */
const words=(q:Seen)=>(q.context??[]).join(' ');
const num2=(t:string)=>nums(t.replace(/twice/g,'2 times'));
const only=(max:number,ok:(n:number)=>boolean)=>{const found:number[]=[];for(let i=1;i<=max;i++)if(ok(i))found.push(i);if(found.length!==1)throw Error(`${found.length} answers: ${found.slice(0,4)}`);return found[0];};
const g=(a:number,b:number):number=>b?g(b,a%b):a;
const sr=(...v:number[])=>{for(let d=Math.max(...v);d>0;d--)if(v.every(x=>x%d===0))return v.map(x=>x/d).join(' : ');throw Error('no ratio');};
const frac=(n:number,d:number)=>{const c=g(n,d);return d/c===1?String(n/c):`${n/c}/${d/c}`;};
const fracs=(t:string)=>[...t.matchAll(/(\d+)\/(\d+)/g)].map(x=>[Number(x[1]),Number(x[2])]);
const ints=(t:string)=>nums(t.replace(/\d+\/\d+/g,' '));
const SETS=[['flour','sugar','butter'],['red paint','blue paint','white paint'],['apple juice','orange juice','water']];

const checks:Record<string,Check>={
 'p6-ratio-three-part-missing':q=>{
  if(q.display){const [l,r]=q.display.split('='),L=nums(l),toks=r.split(':').map(t=>t.trim()),k=toks.findIndex(t=>t!=='?'),known=Number(toks[k]);
   return JSON.stringify([0,1,2].filter(i=>i!==k).map(i=>String(only(9000,x=>x*L[k]===known*L[i]*1)||0)));}
  const c=q.context!,names=SETS.find(s=>s.every(n=>c[0].includes(n)))!,R=nums(c[0]),k=names.findIndex(n=>c[1].includes(n)),known=nums(c[1])[0];
  return JSON.stringify([0,1,2].filter(i=>i!==k).map(i=>String(known/R[k]*R[i])));
 },
 'p6-ratio-money-from-counts':q=>{
  const n=nums(words(q));
  if(q.picture){const rows=(q.picture as {rows:string[][]}).rows,mm=q.prompt.match(/from (small|big) pots in (\w+) to the money from (small|big) pots in (\w+)/)!,price=(k:string)=>k==='small'?n[0]:n[1],val=(k:string,mo:string)=>Number(rows.find(r=>r[0]===mo)![k==='small'?1:2])*price(k);return sr(val(mm[1],mm[2]),val(mm[3],mm[4]));}
  if(/ratio of the number/.test(words(q))){const [a,b,c,d]=n;return sr(a*c,b*d);}
  const [n1,p1,n2,p2]=n;return sr(n1*p1,n2*p2);
 },
 'p6-ratio-times-as-costly':q=>{
  const n=num2(words(q));
  if(/same number/.test(words(q))){const [k1,k2,D]=n,s=only(5000,s=>s*(k1-1)===D);return s*(1+k1+k2);}
  const [k1,k2,c1,c2,c3]=n;return sr(c1,k1*c2,k2*c3);
 },
 'p6-ratio-single-base':q=>{
  const t=words(q),f=fracs(t),[G,p,q2]=ints(t);
  if(f.length===2)return only(5000,x=>f.every(([a,b])=>x*a%b===0)&&(x-f.reduce((s,[a,b])=>s+x*a/b,0)+G)*q2===p*x);
  return only(5000,x=>x*f[0][0]%f[0][1]===0&&(x*f[0][0]/f[0][1]+G)*q2===p*x);
 },
 'p6-ratio-part-to-rest':q=>{
  const n=nums(words(q)),[p1,r1,p2,r2]=n,s1=p1+r1,s2=p2+r2;
  if(n.length===5){const T=only(5000,T=>T*p1%s1===0&&T*p2%s2===0&&T*p1/s1===n[4]);return T*p2/s2;}
  let T=s1*s2;return sr(T*p1/s1,T*p2/s2);
 },
 'p6-ratio-done-and-left':q=>{
  const n=nums(words(q)),fr=/fraction/.test(q.prompt),[a,b,c,d]=fr?n:n.slice(1),s1=a+b,s2=c+d;
  if(!fr){const T=n[0];if(T%s1||T%s2)throw Error('not whole');return c*T/s2-a*T/s1;}
  const T=s1*s2;return frac(c*T/s2-a*T/s1,T);
 },
 'p6-ratio-whole-batches':q=>{
  const c=q.context!,left=/left over/.test(q.prompt);
  if(/muffins/.test(c[0])){const [O,a,b]=nums(c[0]),[X0,Y]=nums(c[1]),X=/kg/.test(c[1])?Math.round(X0*1000):X0,k=Math.min(Math.floor(X/a),Math.floor(Y/b));return left?X-k*a:k*O;}
  const [a,b]=nums(c[0]),[X,Y]=nums(c[1]),k=Math.min(Math.floor(X/a),Math.floor(Y/b));return left?X-k*a:k;
 },
 'p6-ratio-largest-multiplier':q=>{
  const [R,B,a,b]=nums(words(q));for(let k=400;k>=0;k--)if(k*a<=R&&k*b<=B)return JSON.stringify([String(k*(a+b)),String(R+B-k*(a+b))]);throw Error('none');
 },
 'p6-ratio-average-two-kinds':q=>{
  const [L,H,nn,mm]=nums(words(q)),found=new Set<string>(),pairs=new Set<string>();
  for(let x=1;x<=80;x++)for(let y=1;y<=80;y++)if((x+y)*mm===nn*(H*x+L*y)){found.add(frac(x,x+y));pairs.add(sr(x,y));}
  if(found.size!==1||pairs.size!==1)throw Error('not unique');
  return /fraction/.test(q.prompt)?[...found][0]:[...pairs][0];
 },
 'p6-ratio-packs-cost':q=>{
  const c=q.context!,n=nums(c.join(' '));
  if(/shared/.test(c[1])){const [k,p,N,a,b,cc]=n,m=c[1].match(/^(\w+), (\w+) and (\w+) bought/)!,who=q.prompt.match(/did (\w+) pay/)![1],idx=[1,2,3].findIndex(i=>m[i]===who),packs=only(1000,P=>P*k===N),total=packs*p,parts=[a,b,cc];return total/(a+b+cc)*parts[idx];}
  const [k,p,need]=n;return only(1000,P=>P*k>=need&&(P-1)*k<need)*p;
 },
 'p6-ratio-split-what-remains':q=>{
  const c=q.context!;
  if(/packed/.test(c[2])){const [e,k0]=num2(c[1]),k=/twice/.test(c[1])?2:k0,[boxes,per]=nums(c[2]),left=only(2000,x=>x+k*x===boxes*per);return left+e;}
  const [T]=nums(c[0]),[r,k]=num2(c[1]);return only(2000,x=>x+k*x===T-r);
 },
 'p6-ratio-two-gave-away':q=>{
  const n=num2(words(q)),[S,d,a,b,mult]=n,I=(S-d)/2,J=I+d,u=only(500,u=>I-b*u>0&&J-a*u===mult*(I-b*u));
  return JSON.stringify([String(b*u),String(J-a*u)]);
 },
 'p6-ratio-changes-same-total':q=>{
  const c=q.context!,[R,p,gn]=nums(c[1]),[r,b,n]=nums(c[3]),
   a=only(4000,a=>(100*b*a)%(100-p)===0&&(100*n*a)%(100+gn)===0&&r*a+R+100*b*a/(100-p)+100*n*a/(100+gn)===(r+b+n)*a),Gb=100*n*a/(100+gn);
  return /fraction/.test(q.prompt)?frac(r*a+R,(r+b+n)*a):n*a-Gb;
 },
 'p6-ratio-mixed-relations':q=>{
  const n=num2(words(q));
  if(/times as many|twice/.test(words(q))){const [T,k,d]=n,x=only(2000,x=>x+k*x+(k*x+d)===T);return k*x+d;}
  const [T,d,e]=n,x=only(2000,x=>x+(x+d)+(x-e)===T);return x+d;
 },
 'p6-cuboid-square-base-face':q=>{
  const [A,F]=nums(words(q)),s=only(200,s=>s*s===A),h=F/s;if(!Number.isInteger(h))throw Error('height');
  return /height/.test(q.prompt)?h:/volume/.test(q.prompt)?A*h:8*s+4*h;
 },
};
export default checks;
