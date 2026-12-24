import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;p?:number[][];t?:string;at?:number[];c?:number[];fill?:string;arrow?:boolean};
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];

const checks:Record<string,Check>={
 'p1-compare-parts':q=>{const [whole,known]=nums(q.context![0]);const other=whole-known;let gap=0;for(let a=0,b=0;a<other||b<known;a++,b++){gap=(a<other?1:0)-(b<known?1:0)+gap;}return Math.abs(gap)||Math.abs(other-known);},
 'p1-wrong-sentence':q=>{const bad=(q.context??[]).filter(c=>{const d=nums(c.replace(/^Sentence \w:/,'')),t=/ more than /.test(c)?d[0]-d[2]===d[1]:/ less than /.test(c)?d[2]-d[0]===d[1]:Math.abs(d[0]-d[1])===d[2];return !t;});
  if(bad.length!==1)throw Error('not exactly one wrong sentence');return /^Sentence (\w)/.exec(bad[0])![1];},
 'p1-remove-one-group':q=>{const [g,s]=nums(q.context![0]);let balls=0;for(let i=0;i<g;i++)balls+=s;const gone=/gives one/.test(q.context![1])?s:nums(q.context![1])[0];return balls-gone;},
 'p1-last-shape':q=>{const t=(q.picture as unknown as {items:string[]}).items.map(x=>Number(x.split(' ')[1]));
  return /just before the last/.test(q.prompt)?t[t.length-2]:/last shape/.test(q.prompt)?t[t.length-1]:t[0];},
 'p1-complete-groups':q=>{const row=(q.picture as unknown as {rows:string[][]}).rows[0][0],total=row.split(' ').filter(Boolean).length,[s]=nums(q.context![0]);let groups=0,left=total;while(left>=s){left-=s;groups++;}return JSON.stringify([String(groups),String(left)]);},
 'p1-colour-quota':q=>{const [t1,t2]=nums(q.context![0]),it=items(q),c1=it.filter(i=>i.k==='circle'&&i.fill==='c').length,c2=it.filter(i=>i.k==='poly'&&i.fill==='c').length;
  return JSON.stringify([String(t1-c1),String(t2-c2)]);},
 'p1-position-between':q=>{const row=(q.picture as unknown as {rows:string[][]}).rows[0],m=/The (\w+) is ___ the (\w+) and the (\w+)\./.exec(q.context![1])!,[t,a,b]=[m[1],m[2],m[3]].map(x=>row.indexOf(x));
  if([t,a,b].some(x=>x<0))throw Error('name missing');return t<Math.min(a,b)?'before':t>Math.max(a,b)?'after':'between';},
 'p1-queue-leaves':q=>{const o=[...q.context!.join(' ').matchAll(/(\d+)(?:st|nd|rd|th)/g)].map(x=>Number(x[1])),p=o[0],gone=o.slice(1);
  const line=Array.from({length:10},(_,i)=>i+1).filter(x=>!gone.includes(x));return ORD[line.indexOf(p)];},
 'p1-arrow-lengths':q=>{const it=items(q),arrows=it.filter(i=>i.arrow).map(i=>({y:i.p![0][1],len:i.p![1][0]-i.p![0][0]})).sort((a,b)=>b.y-a.y),
   letter=(y:number)=>it.find(i=>i.k==='text'&&i.at![1]===y)!.t!,L=arrows.map(a=>a.len);
  const only=<T,>(l:T[]):T=>{if(l.length!==1)throw Error('not exactly one');return l[0];};
  if(/shortest/.test(q.prompt))return letter(only(arrows.filter(a=>a.len===Math.min(...L))).y);
  if(/longest/.test(q.prompt))return letter(only(arrows.filter(a=>a.len===Math.max(...L))).y);
  const ref=/Arrow (\w)/.exec(q.prompt)![1],r=arrows.find(a=>letter(a.y)===ref)!;return letter(only(arrows.filter(a=>a!==r&&a.len===r.len)).y);},
};
export default checks;
