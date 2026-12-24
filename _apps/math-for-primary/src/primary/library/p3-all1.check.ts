import type {Check,Seen} from './check';
import {nums} from './check';

type Fig={items:{k:string;t?:string;p?:[number,number][]}[]};
const ctx=(q:Seen)=>q.context!.join(' ');
const only=(xs:number[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
/** Try every whole number up to a limit and keep the one that works. */
const find=(ok:(x:number)=>boolean,max=20000)=>{const hits:number[]=[];for(let x=0;x<=max;x++)if(ok(x))hits.push(x);return only(hits);};
const times=(t:string)=>/twice/.test(t)?2:Number(t.match(/(\d+) times/)![1]);
const pair=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
/** A sequence written as text, with blanks as null. */
const seq=(t:string)=>t.split(': ')[1].split(', ').filter(x=>x!=='…').map(x=>/^\d+$/.test(x)?Number(x):null);

const checks:Record<string,Check>={
 'p3-seq-constant-step':q=>{
  const pic=q.picture as {rows?:string[][]}|undefined;
  if(pic?.rows){
   const c=pic.rows[0].slice(1).map(Number),step=c[1]-c[0];if(c[2]-c[1]!==step||c[3]-c[2]!==step)throw Error('not constant');
   const want=nums(q.prompt)[0],list=[0,...c];while(list.length<400)list.push(list[list.length-1]+step);
   return /^Which/.test(q.prompt)?only(list.map((x,i)=>x===want?i:-1).filter(i=>i>0)):list[want];
  }
  const s=seq(q.context![0]);
  if(s.includes(null)){
   const fits:string[]=[];
   for(let d=-300;d<=300;d++){const i=s.findIndex(x=>x!==null),line=s.map((_,j)=>s[i]!+d*(j-i));if(s.every((x,j)=>x===null||x===line[j]))fits.push(JSON.stringify(line.filter((_,j)=>s[j]===null).map(String)));}
   if(fits.length!==1)throw Error('fits '+fits.length);return fits[0];
  }
  const t=s as number[],list=[...t];while(list.length<12)list.push(list[list.length-1]+t[1]-t[0]);return list[nums(q.prompt)[0]-1];
 },
 'p3-number-diagrams':q=>{
  const rules3=[(a:number,b:number,c:number)=>a+b+c,(a:number,b:number,c:number)=>a*b-c,(a:number,b:number,c:number)=>a*b+c,(a:number,b:number,c:number)=>b+c-a];
  const pic=q.picture as unknown as Fig&{rows?:string[][]};
  if(pic.rows){const r=pic.rows.map(x=>x.map(Number)),rules=[(a:number,b:number)=>a+b,(a:number,b:number)=>a*b,(a:number,b:number)=>a*b+a,(a:number,b:number)=>a*b-b];
   return only(rules.filter(f=>f(r[0][0],r[0][1])===r[0][2]&&f(r[1][0],r[1][1])===r[1][2]).map(f=>f(r[2][0],r[2][1])));}
  const t=pic.items.filter(i=>i.k==='text').map(i=>Number(i.t));
  if(t.length===12)return only(rules3.filter(f=>[0,4].every(s=>f(t[s],t[s+1],t[s+2])===t[s+3])).map(f=>f(t[8],t[9],t[10])));
  const sides=pic.items.filter(i=>i.k==='poly').map(i=>i.p!.length),rules=[(n:number,s:number)=>n*s,(n:number,s:number)=>n+s,(n:number,s:number)=>n*(s-1),(n:number,s:number)=>n*(s+1)];
  return only(rules.filter(f=>[0,1].every(i=>f(t[2*i],sides[i])===t[2*i+1])).map(f=>f(t[4],sides[2])));
 },
 'p3-share-transfer':q=>{
  const t=ctx(q),k=times(t),n=nums(t);
  if(/must/.test(q.prompt)){const total=n[0],b=find(x=>x*(k+1)===total);let a=total-b,y=b,g=0;while(a>y){a--;y++;g++;}if(a!==y)throw Error('uneven');return g;}
  if(/each of them had/.test(t)){const half=n[n.length-1];return find(b=>k*b+b===2*half&&k*b>half);}
  const [total,give]=n,aFirst=/^How many \w+ did (\w+)/.exec(q.prompt)![1]===t.split(' ')[0];
  return find(x=>{const a=aFirst?x:total-x,b=total-a;return a>=give&&a-give===k*(b+give);},total);
 },
 'p3-growing-figures':q=>{
  const counts:number[]=[];let c=0;for(const i of (q.picture as unknown as Fig).items){if(i.k==='poly')c++;else{counts.push(c);c=0;}}
  const step=only(counts.slice(1).map((x,i)=>x-counts[i])),at=(n:number)=>{const l=[...counts];while(l.length<n)l.push(l[l.length-1]+step);return l[n-1];};
  const n=nums(q.prompt);return n.length===1?at(n[0]):pair(at(5),at(n[1]));
 },
 'p3-bar-graph-missing-bar':q=>{
  const pic=q.picture as {values:number[]},ref=pic.values[0],t=q.context![1],n=nums(t);
  if(/more than/.test(t))return ref+n[0];if(/fewer than/.test(t))return ref-n[0];
  if(/half/.test(t))return find(x=>x+x===ref);if(/third/.test(t))return find(x=>3*x===ref);
  return ref*times(t);
 },
 'p3-seq-alternating-steps':q=>{
  const s=seq(q.context![0]),a=s[1]!-s[0]!,b=s[2]!-s[1]!,all=[s[0]!];for(let i=1;i<7;i++)all.push(all[i-1]+(i%2?a:b));
  if(s.some((x,i)=>x!==null&&x!==all[i]))throw Error('pattern breaks');const g=all.filter((_,i)=>s[i]===null);return pair(g[0],g[1]);
 },
 'p3-unequal-removals':q=>{
  const t=ctx(q),k=times(t),n=nums(t.replace(/(\d+) times/,''));
  if(/hall/.test(t)){const [ga,gk]=n;return find(c=>c>=gk&&k*c-ga===c-gk);}
  if(/flour/.test(t)){const [s,b]=n;return find(x=>x>=b&&x-s===k*(x-b));}
  const [p,b]=n;return find(x=>x>=b&&x-p===k*(x-b),1000)-p;
 },
 'p3-seq-growing-steps':q=>{
  const s=seq(q.context![0].replace('?','x')),gap=s.indexOf(null);
  return find(x=>{const l=s.map((v,i)=>i===gap?x:v!),d=l.slice(1).map((v,i)=>v-l[i]),dd=d.slice(1).map((v,i)=>v-d[i]);return dd.every(v=>v===dd[0]);},40000);
 },
 'p3-shares-total-multiples':q=>{
  const t=ctx(q);
  if(/Box A/.test(t)){const [total,other]=nums(t),k=times(t);return find(c=>other+k*c+c===total);}
  const total=nums(t)[0],m=[...t.matchAll(/gets (twice|(\d+) times)/g)].map(x=>x[1]==='twice'?2:Number(x[2])),c=find(x=>x*(m[0]+m[1]+1)===total);
  return /more/.test(q.prompt)?m[0]*c-m[1]*c:c;
 },
 'p3-ages-future-total':q=>{
  const [k,t,total]=nums(ctx(q)),c=find(x=>(x+t)+(k*x+t)===total,120);return /'s (mother|father|aunt|uncle)/.test(q.prompt)?k*c:c;
 },
 'p3-ages-shift-time':q=>{
  const t=ctx(q);
  if(/ago\?/.test(q.prompt)){const [x,y]=nums(t),g=nums(q.prompt)[0];let a=x,b=y;for(let i=0;i<g;i++){a--;b--;}return a+b;}
  if(/total age/.test(t)){const [y,g,total]=nums(t);return find(x=>x+g+y+g===total,120);}
  let [a,ago,b]=nums(t);const target=nums(q.prompt)[0];for(let i=0;i<ago;i++)b++;while(b<target){a++;b++;}return a;
 },
 'p3-money-multiple-offset':q=>{
  const t=ctx(q);
  if(/costs/.test(t)){const [p,extra,k]=nums(t);let s=extra;for(let i=0;i<k;i++)s+=p;return s;}
  const n=nums(t),p=n[0],k=times(t),less=n[n.length-1];let second=0;for(let i=0;i<k;i++)second+=p;return pair(second,second-less-p);
 },
 'p3-shares-from-difference':q=>{
  const [k,d]=nums(ctx(q)),few=find(x=>k*x-x===d);return new RegExp('as many '+q.prompt.replace('How many ','').replace(' are there?','')+' as').test(ctx(q))?k*few:few;
 },
};
export default checks;
