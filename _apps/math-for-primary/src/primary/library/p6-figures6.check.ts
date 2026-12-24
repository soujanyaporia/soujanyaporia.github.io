import type {Check} from './check';
import {nums} from './check';

const tableOf=(q:any)=>q.picture as {head:string[];rows:string[][]};
const checks:Record<string,Check>={
 'p6-fig6-solid-count':q=>{
  if(q.choices){const hit=q.choices.filter(c=>/pyramid/.test(c));if(hit.length!==1)throw Error('not one pyramid');return hit[0];}
  const t=q.context![0],[n,x]=nums(t),pyr=/pyramid/.test(t);
  // build the solid vertex by vertex
  const V:string[]=[],E=new Set<string>(),add=(a:string,b:string)=>E.add([a,b].sort().join('-'));
  for(let i=0;i<n;i++){V.push('b'+i);if(!pyr)V.push('t'+i);}
  if(pyr)V.push('apex');
  for(let i=0;i<n;i++){const j=(i+1)%n;add('b'+i,'b'+j);if(pyr)add('b'+i,'apex');else{add('t'+i,'t'+j);add('b'+i,'t'+i);}}
  const faces=n+(pyr?1:2);
  if(/total length/.test(q.prompt))return E.size*x;
  return /faces/.test(q.prompt)?faces:/corners/.test(q.prompt)?V.length:E.size;
 },
 'p6-fig6-repeat-total':q=>{
  const sh=nums(q.context![1]),T=nums(q.context![2])[0];
  let p=1;while(!sh.every((x,i)=>x===sh[i%p]))p++;
  const cyc=sh.slice(0,p),most=/greatest/.test(q.prompt),d=nums(q.prompt)[0];
  const counts:number[]=[];let sum=0,cnt=0;
  for(let i=0;sum<=T&&i<5000;i++){const x=cyc[i%p];sum+=x;if(x===(most?0:d))cnt++;if(sum===T)counts.push(cnt);}
  if(!counts.length)throw Error('no end');
  const best=Math.max(...counts);if(!most&&new Set(counts).size>1)throw Error('ambiguous');
  return best;
 },
 'p6-fig6-rows-grow':q=>{
  const t=tableOf(q),cnts=t.rows.map(r=>r[1].trim().split(/\s+/).map(Number));
  const d=cnts[1].length-cnts[0].length,R=nums(q.prompt)[0];
  const row=(n:number)=>{let first=1;for(let i=1;i<n;i++)first+=cnts[0].length+d*(i-1);const c=cnts[0].length+d*(n-1);return Array.from({length:c},(_,i)=>first+i);};
  const r=row(R);
  if(/How many/.test(q.prompt))return r.length;
  if(/last/.test(q.prompt))return r[r.length-1];
  if(/first/.test(q.prompt))return r[0];
  if(/middle/.test(q.prompt)){if(r.length%2===0)throw Error('even');return r[(r.length-1)/2];}
  return r.reduce((a,b)=>a+b,0);
 },
 'p6-fig6-net-perimeter':q=>{
  const cells=new Set<string>();
  for(const it of (q.picture as any).items)if(it.k==='poly'){const xs=it.p.map((p:number[])=>p[0]),ys=it.p.map((p:number[])=>p[1]);for(let x=Math.min(...xs);x<Math.max(...xs);x++)for(let y=Math.min(...ys);y<Math.max(...ys);y++)cells.add(x+','+y);}
  let edges=0;for(const c of cells){const [x,y]=c.split(',').map(Number);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!cells.has((x+dx)+','+(y+dy)))edges++;}
  return edges;
 },
 'p6-fig6-number-sentences':q=>{
  const c=q.context!;
  if(/×.*×.*×/.test(c[1])){const [a,b,cc]=nums(c[1]);const f=nums(q.prompt);if(f.length!==3)throw Error('factors');if(a*b*cc!==nums(c[1])[4])throw Error('pattern');return f[0]*f[1]*f[2];}
  const last=c[c.length-1];
  if(/\?/.test(last)){const [n]=nums(last);return n*n-(n-1)*(n-1);}
  const a=nums(last.replace('□','0')),m=a[1],target=a[3];
  for(let n=1;n<2000;n++)if(n*n-m*m===target&&n===m+1)return n;
  throw Error('none');
 },
 'p6-fig6-supply-enough':q=>{
  const t=tableOf(q),sticks=t.rows.map(r=>Number(r[1])),d=sticks[1]-sticks[0],S=nums(q.context![0].replace(/Figures 1, 2 and 3/,''))[0],stm=q.prompt;
  const st=(n:number)=>sticks[0]+d*(n-1),sum=(n:number)=>{let s=0;for(let i=1;i<=n;i++)s+=st(i);return s;};
  if(/hearts/.test(stm))return 'Not possible to tell';
  if(/enough/.test(stm)){const F=Number(stm.match(/to (\d+)/)![1]);return S>=sum(F)?'True':'False';}
  const left=Number(stm.match(/had (\d+) sticks/)![1]);return S-sum(3)===left?'True':'False';
 },
 'p6-fig6-row-expression':q=>{
  const t=tableOf(q),colName=q.prompt.match(/Column ([A-E])/)![1],k=t.head.indexOf('Column '+colName);
  const vals=[1,2,3].map(r=>Number(t.rows[r-1][k]));
  const ev=(e:string,n:number)=>{const m=e.match(/^(\d*)n(?: ([+−]) (\d+))?$/)!;return (m[1]?Number(m[1]):1)*n+(m[2]?(m[2]==='+'?1:-1)*Number(m[3]):0);};
  const ok=q.choices!.filter(c=>[1,2,3].every(r=>ev(c,r)===vals[r-1]));
  if(ok.length!==1)throw Error('not one choice');return ok[0];
 },
 'p6-fig6-cards-in-turn':q=>{
  const [N,b,r]=nums(q.context![0]),turn=q.context![1].split(' take turns')[0].replace(' and ',', ').split(', ');
  const who=turn.indexOf(q.prompt.match(/does (\w+) take/)![1]),red=/red cards does/.test(q.prompt);
  let c=0;for(let i=0;i<N;i++){const isRed=(i%(b+r))>=b;if(i%turn.length===who&&isRed===red)c++;}
  return c;
 },
};
export default checks;
