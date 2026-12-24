import type {Check,Seen} from './check';
import {nums} from './check';

type Bars={labels:string[];values:number[]};
type Table={head:string[];rows:string[][]};
type Fig={items:{k:string;t?:string;from?:number;to?:number}[]};
const text=(q:Seen)=>(q.context??[]).join(' ');
const chart=(q:Seen)=>q.picture as unknown as Bars;
const tab=(q:Seen)=>q.picture as unknown as Table;
const FULL:Record<string,string>={Jan:'January',Feb:'February',Mar:'March',Apr:'April',May:'May',Jun:'June',Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday'};
const need=(x:RegExpMatchArray|null)=>{if(!x)throw Error('words not found');return x;};
const total=(a:number[])=>{let s=0;for(const x of a)s+=x;return s;};
const frac=(x:number)=>{for(let d=1;d<=2000;d++){const n=Math.round(x*d);if(Math.abs(x*d-n)<1e-7)return d===1?String(n):`${n}/${d}`;}throw Error('fraction');};
const slices=(q:Seen)=>{const items=(q.picture as unknown as Fig).items,out:{name:string;share:number}[]=[];for(let i=0;i<items.length;i++)if(items[i].k==='sector')out.push({name:items[i+1].t!,share:(items[i].to!-items[i].from!)/360});return out;};
const at=(q:Seen,name:string)=>{const s=chart(q).labels.indexOf(name);if(s<0)throw Error('label '+name);return chart(q).values[s];};
const day=(q:Seen,full:string)=>{const i=chart(q).labels.findIndex(l=>FULL[l]===full);if(i<0)throw Error('day '+full);return i;};
const TFN=(c:boolean)=>c?'True':'False';

const checks:Record<string,Check>={
 'p4-d1-interval-total':q=>{const m=need(q.prompt.match(/from (\w+) to (\w+),/)),i=day(q,m[1]),j=day(q,m[2]);let s=0;for(let k=i;k<=j;k++)s+=chart(q).values[k];return s;},
 'p4-d1-pair-with-difference':q=>{const D=nums(q.prompt)[0],{labels,values}=chart(q),hits=(q.choices??[]).filter(c=>{const [a,b]=c.split(' and ');return Math.abs(at(q,a)-at(q,b))===D;});
  if(hits.length!==1)throw Error('choices: '+hits.length);let n=0;for(let a=0;a<labels.length;a++)for(let b=a+1;b<labels.length;b++)if(Math.abs(values[a]-values[b])===D)n++;if(n!==1)throw Error('pairs: '+n);return hits[0];},
 'p4-d1-two-way-one-entry':q=>{const t=tab(q),g:(number|null)[][]=t.rows.map(r=>r.slice(1).map(c=>/^\d+$/.test(c)?Number(c):null));let tr=-1,tc=-1;g.forEach((r,i)=>r.forEach((_,j)=>{if(t.rows[i][j+1]==='?'){tr=i;tc=j;}}));
  if(tr<0||!new RegExp(`\\b${t.rows[tr][0]}\\b`).test(q.prompt)||!new RegExp(`\\b${t.head[tc+1]}\\b`).test(q.prompt))throw Error('asked cell');
  for(let n=0;n<10;n++){for(let i=0;i<3;i++){const r=g[i],u=[0,1,2].filter(j=>r[j]===null);if(u.length===1){const j=u[0];r[j]=j===2?r[0]!+r[1]!:r[2]!-(j===0?r[1]!:r[0]!);}}
   for(let j=0;j<3;j++){const u=[0,1,2].filter(i=>g[i][j]===null);if(u.length===1){const i=u[0];g[i][j]=i===2?g[0][j]!+g[1][j]!:g[2][j]!-(i===0?g[1][j]!:g[0][j]!);}}}
  const v=g[tr][tc];if(v===null)throw Error('unsolved');return v;},
 'p4-d1-pie-sector-fraction':q=>{const s=slices(q);
  if(/What fraction/.test(q.prompt)){const n=s.filter(x=>q.prompt.includes(x.name));if(n.length!==1)throw Error('name');return frac(n[0].share);}
  const food=need(q.prompt.match(/chose (\w+)\?/))[1],counts=[...text(q).matchAll(/(\d+) chose (\w+)/g)].map(x=>({n:Number(x[1]),f:x[2]})),all=nums(text(q))[0],mine=counts.filter(c=>c.f===food);if(mine.length!==1||counts.length!==4)throw Error('counts');
  const hit=s.filter(x=>Math.abs(x.share*all-mine[0].n)<1e-6);if(hit.length!==1)throw Error('sector');return hit[0].name;},
 'p4-d1-subgroup-statements':q=>{const t=tab(q),p=q.prompt;
  if(t.head[1]==='Pupils in both classes'){
   if(/More pupils in (\w+) than in (\w+) chose/.test(p))return 'Not possible to tell';
   const m=need(p.match(/More pupils chose (.+) than (.+)\."/)),a=Number(need([t.rows.find(r=>r[0]===m[1])??null] as unknown as RegExpMatchArray)[0][1]),b=Number(t.rows.find(r=>r[0]===m[2])![1]);return TFN(a>b);}
  const m=need(p.match(/more pupils in (\w+) than in (\w+)\./)),row=(c:string)=>total(t.rows.find(r=>r[0]===c)!.slice(1).map(Number));return TFN(row(m[1])>row(m[2]));},
 'p4-d1-smaller-from-graph-sum':q=>{const D=nums(q.prompt)[0],all=total(chart(q).values);let ans=-1;for(let s=1;s<=all;s++)if(s+s+D===all)ans=s;if(ans<0)throw Error('no split');return ans;},
 'p4-d1-remainder-after-fraction':q=>{const m=need(q.prompt.match(/(\d+)\/(\d+) of all/)),all=total(chart(q).values);if(all%Number(m[2]))throw Error('not whole');let left=all;for(let k=0;k<Number(m[1]);k++)left-=all/Number(m[2]);return left;},
 'p4-d1-fraction-parts-compare':q=>{const t=text(q),{labels}=chart(q),part=(f:RegExpMatchArray)=>{const who=labels.filter(l=>new RegExp(`\\b${l}\\b`).test(f[3]));const pop=total(who.map(l=>at(q,l))),v=pop*Number(f[1])/Number(f[2]);if(!Number.isInteger(v))throw Error('whole');return v;};
  const fs=[...t.matchAll(/(\d+)\/(\d+) of the pupils in (.+?) wear spectacles/g)];if(fs.length!==2)throw Error('two parts');return part(fs[0])-part(fs[1]);},
 'p4-d1-top-up-fraction':q=>{const t=text(q),C=nums(t.slice(t.indexOf('holds')))[0],lab=need(q.prompt.match(/At (\d pm)/))[1],V=at(q,lab),f=/half/.test(q.prompt)?[1,2]:[3,4];return C*f[0]/f[1]-V;},
 'p4-d1-total-from-share':q=>{const m=need(text(q).match(/(\d+)\/(\d+) of the students chose (\w+)\./)),t=tab(q),row=t.rows[0].slice(1),known=Number(row[t.head.slice(1).indexOf(m[3])]);let T=0;for(let k=1;k<=3000;k++)if(k*Number(m[1])===known*Number(m[2]))T=k;
  const blank=t.head.slice(1)[row.indexOf('?')];if(!q.prompt.includes(blank))throw Error('asked fruit');return T-total(row.filter(x=>x!=='?').map(Number));},
 'p4-d1-transfers-selected-total':q=>{const t=tab(q),labs=t.head.slice(1),c:Record<string,number>={};labs.forEach((l,i)=>{c[l]=Number(t.rows[0][i+1]);});
  const find=(s:string)=>{const h=labs.filter(l=>new RegExp(`\\b${l}\\b`).test(s));if(h.length!==1)throw Error('place '+s);return h[0];};
  for(const m of text(q).matchAll(/(\d+) \w+ moved from (.+?) to (.+?)\./g)){c[find(m[2])]-=Number(m[1]);c[find(m[3])]+=Number(m[1]);}
  const m=need(q.prompt.match(/now in (.+?) or (.+?)\?/));return c[find(m[1])]+c[find(m[2])];},
 'p4-d1-check-graph-statement':q=>{const p=q.prompt,{values}=chart(q);
  if(/same number/.test(p)){const m=need(p.match(/on (\w+) and on (\w+)\./));return TFN(values[day(q,m[1])]===values[day(q,m[2])]);}
  if(/twice as many/.test(p)){const m=need(p.match(/On (\w+), twice as many .* as on (\w+)\./));return TFN(values[day(q,m[1])]===2*values[day(q,m[2])]);}
  const m=need(p.match(/from (\w+) to (\w+)\./)),i=day(q,m[1]),j=day(q,m[2]);if(j!==i+1)throw Error('not next day');const drops=values.slice(1).map((x,k)=>values[k]-x),big=Math.max(...drops);if(drops.filter(x=>x===big).length!==1)throw Error('tie');return TFN(drops[i]===big);},
 'p4-d1-count-between-bounds':q=>{const [lo,hi]=nums(q.prompt);let n=0;for(const v of chart(q).values)if(v>lo&&v<hi)n++;return n;},
};
export default checks;
