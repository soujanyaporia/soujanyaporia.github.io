import type {Check} from './check';
import {nums} from './check';
const only=<T,>(a:T[])=>{if(a.length!==1)throw Error('not one answer: '+a.length);return a[0];};
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const items=(s:string)=>s.split(': ')[1].replace(/\.$/,'').split(/, | and /);
/** All numbers from the digits, found by testing every 4-digit number. */
const made=(d:number[])=>range(9000).map(i=>i+1000).filter(n=>String(n).split('').sort().join()===d.map(String).sort().join());
const checks:Record<string,Check>={
 'p3-number5-outfits':q=>{const seen=new Set<string>();for(const x of items(q.context![0]))for(const y of items(q.context![1]))seen.add(x+'+'+y);return seen.size;},
 'p3-number5-division-sentence':q=>{const [x,y]=nums(q.context!.join(' '));return only(q.choices!.filter(c=>c===`${Math.max(x,y)} ÷ ${Math.min(x,y)}`));},
 'p3-number5-two-shapes-sticks':q=>{
  const [p,r]=nums(q.context![0]),S=nums(q.context![1])[0],[,first]=q.context![0].match(/for each (\w+)/)!,[,more]=q.context![1].match(/made more (\w+)s than/)!,out:number[]=[];
  for(let i=1;i<60;i++)for(let j=1;j<60;j++)if(p*i+r*j===S&&(more===first?i>j:j>i))out.push(more===first?i:j);return only(out);
 },
 'p3-number5-wrong-operation':q=>{
  const [a,b]=q.context!,k=nums(a)[0],w=nums(b).pop()!,out:number[]=[];
  for(let x=0;x<=2000;x++){const did=/divided/.test(b)?x/k:/multiplied/.test(b)?x*k:x-k;if(did===w)out.push(/multiply/.test(a)?x*k:/divide/.test(a)?x/k:x+k);}
  return only(out);
 },
 'p3-number5-queue-distance':q=>{
  const c=q.context!,kids=c[0].replace('Four children, ','').split(', stand')[0].split(/, | and /),clues=c.slice(1,4),d=nums(c[4])[0];
  const perms=(a:string[]):string[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
  const ok=perms(kids).filter(p=>clues.every(t=>{const w=t.split(' '),i=p.indexOf(w[0]),j=p.indexOf(w[w.length-1].replace('.',''));return /is last/.test(t)?i===3:/front/.test(t)?j===i+1:i===j+1;}));
  const o=only(ok),[x,y]=kids.filter(k=>q.prompt.includes(` ${k}`));let cm=0;for(let i=Math.min(o.indexOf(x),o.indexOf(y));i<Math.max(o.indexOf(x),o.indexOf(y));i++)cm+=d;return cm;
 },
 'p3-number5-full-boxes':q=>{
  const [s,t]=q.context!,A=q.prompt.match(/\(b\) How many (.+) are left/)![1],[,n1,k1,n2,k2]=s.match(/has (\d+) (.+?) and (\d+) (.+)\./)!,[,a,ka,b]=t.match(/needs (\d+) (.+?) and (\d+) /)!;
  let have=Number(k1===A?n1:n2),other=Number(k2===A?n1:n2),boxes=0;if(ka!==A||(k1!==A&&k2!==A))throw Error('kinds');while(have>=Number(a)&&other>=Number(b)){have-=Number(a);other-=Number(b);boxes++;}
  return JSON.stringify([String(boxes),String(have)]);
 },
 'p3-number5-rank-clue':q=>{const [x,y]=nums(q.context![1]),d=nums(q.context![2])[0],last=/last/.test(q.context![1]);return only([x-d,x+d].filter(t=>t>0&&(last?t<y&&x<y:t>y&&x>y)));},
 'p3-number5-odd-product':q=>only(q.choices!.filter(c=>{const [a,b]=nums(c),shown=nums(q.context![0]);if(!shown.includes(a)||!shown.includes(b))throw Error('not listed');return (a*b)%2===1;})),
 'p3-number5-box-bound':q=>{const [x,y]=nums(q.context![0]),t=q.context![0],first=/^\d[\d,]* is greater/.test(t),a=first?y:x,T=first?x:y,less=/greatest/.test(q.prompt),ok=range(3000).filter(n=>first||/is less/.test(t)?a+n<T:a+n>T);return less?ok[ok.length-1]:ok[0];},
 'p3-number5-closest-target':q=>{const ds=nums(q.context![0]).slice(0,4),T=nums(q.prompt)[0],all=made(ds),best=Math.min(...all.map(n=>Math.abs(n-T)));return only(all.filter(n=>Math.abs(n-T)===best));},
 'p3-number5-second-place':q=>{const all=made(nums(q.context![0]));return /smallest/.test(q.prompt)?all[1]:all[all.length-2];},
 'p3-number5-smallest-gap':q=>{const n=nums(q.context![0]),out:number[]=[];n.forEach((a,i)=>n.forEach((b,j)=>{if(i!==j&&a>b)out.push(a-b);}));return Math.min(...out);},
};
export default checks;
