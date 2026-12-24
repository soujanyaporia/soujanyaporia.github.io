import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
/** Tries every value and insists that exactly one result comes out. */
const only=<T,>(found:T[])=>{const s=[...new Set(found.map(x=>JSON.stringify(x)))];if(s.length!==1)throw Error(`${s.length} answers`);return JSON.parse(s[0]) as T;};
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const pair=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
const factors=(n:number)=>range(1,n).filter(d=>n%d===0);

const checks:Record<string,Check>={
 'p4-n4-removed-multiple':q=>{const t=text(q),k=Number(/(\d+) times/.exec(t)![1]),U=range(0,2000);
  if(/same number of marbles/.test(t)){const [left,other]=nums(t.split('In the end')[1]);return only(U.filter(u=>left+k*u-u===other).map(u=>left+k*u));}
  if(/A shop had/.test(t)){const G=Number(/had (\d+) more/.exec(t)![1]),F=Number(/there were (\d+) more/.exec(t)![1]),x=Number(/had (\d+) [a-z ]+ at first/.exec(t)![1]);return only(U.filter(u=>k*u<=x&&u<=x-G&&(x-G-u)-(x-k*u)===F).map(u=>k*u));}
  const G=Number(/had (\d+) more/.exec(t)![1]),E=Number(/still had (\d+) more/.exec(t)![1]);return only(U.filter(u=>G-k*u+u===E));},
 'p4-n4-independent-choices':q=>{if(q.picture){const lists=rows(q).map(r=>r[1].split(/, | and /));const out=new Set<string>();for(const a of lists[0])for(const b of lists[1])for(const c of lists[2])out.add(`${a}|${b}|${c}`);return out.size;}
  const T=Number(/product of (\d+)/.exec(q.prompt)![1]);let n=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a*b===T)n++;return n;},
 'p4-n4-letter-sum':q=>{const r=rows(q),words=r.map(x=>x.slice(1).join('')),total=Number(words.pop());const found:number[][]=[];
  for(let A=0;A<10;A++)for(let B=0;B<10;B++){if(A===B)continue;const d:Record<string,number>={A,B};if(words.some(w=>w.length>1&&d[w[0]]===0))continue;if(words.reduce((s,w)=>s+Number([...w].map(c=>d[c]).join('')),0)===total)found.push([A,B]);}
  const [A,B]=only(found);return pair(A,B);},
 'p4-n4-shared-member':q=>{const [s1]=nums(q.context![0]),[s2]=nums(q.context![1]);const names=(t:string)=>/^(\w+) and (\w+)/.exec(t)!;const [,A,B]=names(q.context![0]),[,,C]=names(q.context![1]);
  const st=/“(.*)”/.exec(q.prompt)![1],m=/^(\w+) has (?:(\d+) )?more \w+ than (\w+)\.$/.exec(st)!;const seen=new Set<boolean>();
  for(let a=1;a<s1;a++){const v:Record<string,number>={[A]:a,[B]:s1-a,[C]:s2-a};seen.add(m[2]?v[m[1]]-v[m[3]]===Number(m[2]):v[m[1]]>v[m[3]]);}
  return seen.size>1?'Not possible to tell':seen.has(true)?'True':'False';},
 'p4-n4-three-kinds':q=>{const n=Number(/has (\d+) marbles/.exec(text(q))![1]),k=Number(/are (\d+) more yellow/.exec(text(q))![1]),W=Number(/mass of (\d+) g/.exec(text(q))![1]),[a,b,c]=rows(q).map(r=>nums(r[1])[0]);const found:number[][]=[];
  for(let r=0;r<=n;r++)for(let g=0;r+g<=n;g++){const y=n-r-g;if(y-g===k&&a*r+b*g+c*y===W)found.push([y,b*g-a*r]);}const [y,d]=only(found);if(d<=0)throw Error('green not heavier');return pair(y,d);},
 'p4-n4-remainder-last-group':q=>{const [N,b]=nums(q.context![0]),boxes=Array(b).fill(0);let left=N;while(left>=b){for(let i=0;i<b;i++)boxes[i]++;left-=b;}boxes[b-1]+=left;return /first/.test(q.prompt)?boxes[0]+boxes[b-1]:boxes[b-1];},
 'p4-n4-three-equal-after':q=>{const [T,p,r]=nums(q.context![0]),[t]=nums(q.context![1]);const found:number[][]=[];
  for(let c=r;c<=T;c++){const a=c-p,b=c-r;if(a+b+c!==T)continue;for(let x=0;x<=c;x++)if(a-t===b+t+x&&c-x===a-t)found.push([b,x]);}const [b,x]=only(found);return pair(b,x);},
 'p4-n4-complete-sets':q=>{const t=q.context!;
  if(/party bag/.test(t[0])){const need=nums(t[0]),have=nums(t[1]);let n=0;while(need.every((x,i)=>(n+1)*x<=have[i]))n++;return n;}
  const [x,y]=nums(t[0]),[H]=nums(t[1]),[p,r]=nums(t[2]);const n=only(range(1,2000).filter(i=>i*x+i*y===H));let s=0;while((s+1)*p<=n&&(s+1)*r<=n)s++;return pair(n,s);},
 'p4-n4-smallest-after-fraction':q=>{const [,f,d]=/(\d+)\/(\d+)/.exec(q.context![0])!.map(Number),[a]=nums(q.context![1]),[b]=nums(q.context![2]);
  for(let n=1;n<5000;n++){if(n*f%d)continue;const left=n-n*f/d;if(left>0&&left%a===0&&left%b===0)return n;}throw Error('none');},
 'p4-n4-number-from-cf-lcm':q=>{const [x]=nums(text(q).split('One of them is')[1]),cf=nums(q.context![1]).join(),[L]=nums(q.context![2]);
  return only(q.choices!.filter(c=>{const n=Number(c),common=factors(x).filter(f=>n%f===0).join();let s=x;while(s%n)s+=x;return common===cf&&s===L;}));},
 'p4-n4-hidden-digit-difference':q=>{const fill=(s:string):number[]=>s.includes('▢')?range(0,9).flatMap(d=>fill(s.replace('▢',String(d)))):[Number(s.slice(1))];
  const [A,B]=rows(q).map(r=>fill(r[1]));const all=A.flatMap(a=>B.map(b=>a-b));if(all.some(d=>d<=0))throw Error('A not dearer');return /smallest/.test(q.prompt)?Math.min(...all):Math.max(...all);},
 'p4-n4-equal-part-other-multiple':q=>{const t=q.context!,n=nums(t[0]),[P,Q]=n,k=nums(t[2])[0];const same=only(range(0,P).filter(s=>Q-s===k*(P-s)));return /altogether/.test(q.prompt)?2*same:Q-same;},
};
export default checks;
