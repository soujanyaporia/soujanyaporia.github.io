import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;p?:number[][];t?:string;at?:number[]};
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const row=(q:Seen)=>(q.picture as unknown as {items:string[]}).items.map(Number);
const word=(s:string):number=>{const [t,o]=s.split('-'),tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'].indexOf(t),ones=['','one','two','three','four','five','six','seven','eight','nine'].indexOf(o);if(tens<2||ones<0)throw Error('word '+s);return tens*10+ones;};
const value=(t:string):number=>{let r;
 if((r=/^(\d+) \+ (\d+)$/.exec(t)))return Number(r[1])+Number(r[2]);
 if((r=/^(\d+) tens (\d+) ones$/.exec(t)))return Number(r[1])*10+Number(r[2]);
 return word(t);};
/** Value of one side of an equation such as "○ + ○ − 3". */
const side=(s:string,env:Record<string,number>)=>{let total=0,sign=1;for(const tok of s.trim().split(/\s+/)){if(tok==='+')sign=1;else if(tok==='−')sign=-1;else total+=sign*(/^\d+$/.test(tok)?Number(tok):env[tok]);}return total;};

const checks:Record<string,Check>={
 'p1-odd-comparison':q=>{const v=q.context!.map(c=>{const [d,b]=nums(c.replace(/^Box \w:/,''));return /less/.test(c)?b-d:b+d;});
  const odd=v.map((x,i)=>v.filter(y=>y===x).length===1?i:-1).filter(i=>i>=0);if(odd.length!==1)throw Error('not exactly one different');return 'ABCD'[odd[0]];},
 'p1-ordinal-sum':q=>{const r=row(q),n=r.length,m=[...q.prompt.matchAll(/the (\w+) number from the (left|right)/g)];if(m.length!==2)throw Error('prompt');
  return m.map(([,o,s])=>{const k=ORD.indexOf(o)+1;return s==='left'?r[k-1]:r[n-k];}).reduce((a,b)=>a+b,0);},
 'p1-parts-of-object':q=>{const facts:Record<string,number>={cat:4,bicycle:2,hand:5,bird:2,tricycle:3,square:4,triangle:3,car:4};
  if(!q.context){const o=/does one (\w+) have/.exec(q.prompt)![1];return facts[o];}
  const [k]=nums(q.context[0]),o=/There are \d+ (\w+?)s?\./.exec(q.context[0])![1].replace(/^bicycle$/,'bicycle');return k*facts[o.replace(/ie$/,'y')];},
 'p1-sum-extremes':q=>{const r=row(q),k=/three/.test(q.prompt)?3:2,s=[...r].sort((a,b)=>a-b);const pick=/biggest/.test(q.prompt)?s.slice(-k):s.slice(0,k);return pick.reduce((a,b)=>a+b,0);},
 'p1-greatest-digits':q=>{const all=Array.from({length:100},(_,i)=>i),two=all.filter(x=>x>=10),p=q.prompt;
  if(/same/.test(p))return Math.min(...two.filter(x=>Math.floor(x/10)===x%10));
  if(/difference/.test(p))return Math.max(...two)-Math.min(...two);
  const base=/greatest 1-digit/.test(p)?Math.max(...all.filter(x=>x<10)):/greatest 2-digit/.test(p)?Math.max(...two):Math.min(...two);
  const d=/^What number is (\d+) (more|less)/.exec(p);if(!d)return base;return /more/.test(d[2])?base+Number(d[1]):base-Number(d[1]);},
 'p1-cross-circles':q=>{const S=nums(q.context![0])[1],t=items(q).filter(i=>i.k==='text'),at=(x:number,y:number)=>t.find(i=>Math.abs(i.at![0]-x)<.01&&Math.abs(i.at![1]-y)<.01)!.t!;
  const cell={top:at(0,3.2),bot:at(0,-3.2),left:at(-3.2,0),right:at(3.2,0),mid:at(0,0)};const found:string[][]=[];
  const val=(s:string,a:number,b:number)=>s==='A'?a:s==='B'?b:Number(s);
  for(let a=0;a<=20;a++)for(let b=0;b<=20;b++)if(val(cell.top,a,b)+val(cell.mid,a,b)+val(cell.bot,a,b)===S&&val(cell.left,a,b)+val(cell.mid,a,b)+val(cell.right,a,b)===S)found.push([String(a),String(b)]);
  if(found.length!==1)throw Error('not exactly one solution');return JSON.stringify(found[0]);},
 'p1-not-same-number':q=>{const n=nums(q.prompt)[0],bad=q.choices!.filter(c=>value(c)!==n);if(bad.length!==1)throw Error('not exactly one different');return bad[0];},
 'p1-shape-equations':q=>{const eq=q.context!.slice(1).map(l=>l.split('=').map(x=>x.trim()) as [string,string]);const syms=[...new Set(q.context!.slice(1).join(' ').match(/[○△□☆]/g)!)];
  const target=/stand for\?/.test(q.prompt)?/does (\S) stand/.exec(q.prompt)![1]:'';
  const sols:Record<string,number>[]=[];const has=(e:string,env:Record<string,number>)=>(e.match(/[○△□☆]/g)||[]).every(s=>s in env);
  const go=(i:number,env:Record<string,number>)=>{if(!eq.every(([l,r])=>!(has(l,env)&&has(r,env))||side(l,env)===side(r,env)))return;if(i===syms.length){sols.push({...env});return;}for(let v=1;v<=20;v++)go(i+1,{...env,[syms[i]]:v});};go(0,{});
  if(sols.length!==1)throw Error('not exactly one solution');return sols[0][target];},
 'p1-count-pairs':q=>{const list=/^(.+?) (?:are going|meet)/.exec(q.context![0])![1].split(/, | and /);let c=0;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)c++;return c;},
 'p1-share-equally-friends':q=>{const c=q.context![0],[total]=nums(c),friends=nums(c.split('. ')[1]);let people=friends[0];if(/ and \d+ friend/.test(c))people=friends[0]+1;
  let each=0,left=total;while(left>=people){left-=people;each++;}if(left)throw Error('not equal');return each;},
 'p1-unit-lengths':q=>{const [a,d]=nums(q.context![0]);let b=a;for(let i=0;i<d;i++)b++;return JSON.stringify([String(b),String(b+b)]);},
};
export default checks;
