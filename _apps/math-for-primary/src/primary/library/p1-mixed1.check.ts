import type {Check,Seen} from './check';
import {nums} from './check';

type Fig={items:{k:string;p?:number[][];c?:number[];at?:number[];t?:string}[]};
type Tab={rows:string[][]};
const fig=(q:Seen)=>(q.picture as unknown as Fig).items;
const rows=(q:Seen)=>(q.picture as unknown as Tab).rows.map(r=>[r[0].toLowerCase(),r[1].split(' ').filter(Boolean).length] as [string,number]);
const words=(q:Seen)=>(q.context??[]).join(' ');

const checks:Record<string,Check>={
 'p1-enclosing-square':q=>{const cells=fig(q).filter(i=>i.k==='poly'),xs=cells.map(c=>Math.max(...c.p!.map(p=>p[0]))),ys=cells.map(c=>Math.max(...c.p!.map(p=>p[1])));
  let side=1;while(side<Math.max(...xs)||side<Math.max(...ys))side++;let inside=0;for(const c of cells)if(c.p!.every(p=>p[0]<=side&&p[1]<=side))inside++;
  return /How many small squares are in/.test(q.prompt)?side*side:side*side-inside;},
 'p1-line-sum-cross':q=>{const ctx=q.context!,set=nums(ctx[0].replace(/ in the 5 circles.*/,'')),S=nums(ctx[1]).slice(1)[0],pos=[[-2,0],[0,0],[2,0],[0,2],[0,-2]];
  const given:(number|null)[]=pos.map(()=>null);let ask=-1;
  for(const t of fig(q).filter(i=>i.k==='text')){const i=pos.findIndex(p=>p[0]===t.at![0]&&p[1]===t.at![1]);if(t.t==='?')ask=i;else given[i]=Number(t.t);}
  const found=new Set<number>();
  const go=(i:number,used:number[]):void=>{if(i===5){const v=used;if(v[0]+v[1]+v[2]===S&&v[3]+v[1]+v[4]===S)found.add(v[ask]);return;}for(const x of set)if(!used.includes(x)&&(given[i]===null||given[i]===x))go(i+1,[...used,x]);};
  go(0,[]);if(found.size!==1)throw Error('not one answer');return [...found][0];},
 'p1-legs-in-all':q=>{const [n,k,x,y]=nums(words(q));let legs=0;for(let i=0;i<n;i++)legs+=i<k?x:y;return legs;},
 'p1-graph-transfer-match':q=>{const r=rows(q),giver=/as (\w+) now\?/.exec(q.prompt)![1].toLowerCase(),m=/(\w+) gives (\d+) .* to (\w+)\./.exec(words(q))!,k=Number(m[2]),to=m[3].toLowerCase();
  if(m[1].toLowerCase()!==giver)throw Error('giver');const now=new Map(r);now.set(giver,now.get(giver)!-k);now.set(to,now.get(to)!+k);
  const same=r.filter(([n])=>n!==giver&&now.get(n)===now.get(giver));if(same.length!==1)throw Error('not one match');return q.choices!.find(x=>x.toLowerCase()===same[0][0])!;},
 'p1-graph-pair-and-third':q=>{const r=rows(q),ask=/\(b\)/.test(q.prompt)?q.prompt.slice(q.prompt.indexOf('(b)')):q.prompt,first=/\(a\)/.test(q.prompt)?q.prompt.slice(0,q.prompt.indexOf('(b)')):q.prompt;
  const low=q.prompt.toLowerCase(),named=r.map(([n])=>n).sort((p,s)=>low.indexOf(p)-low.indexOf(s));
  const third=/\(a\)/.test(q.prompt)?r.find(([n])=>!first.toLowerCase().includes(n))![0]:/fewer/.test(q.prompt)?named[0]:named[2];
  const pairSum=r.filter(([n])=>n!==third).reduce((s,[,c])=>s+c,0),c3=r.find(([n])=>n===third)![1];void ask;
  return /\(a\)/.test(q.prompt)?JSON.stringify([String(pairSum),String(pairSum-c3)]):pairSum-c3;},
};
export default checks;
