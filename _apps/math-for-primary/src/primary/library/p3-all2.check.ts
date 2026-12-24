import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>q.context!.join(' ');
type Bars={labels:string[];values:number[]};
const bars=(q:Seen)=>q.picture as unknown as Bars;
type Fig={label:string;items:{k:string;t?:string;at?:[number,number];fill?:string}[]};
const fig=(q:Seen)=>q.picture as unknown as Fig;
const rowsOf=(q:Seen)=>(q.picture as unknown as {rows:string[][]}).rows;
const only=<T,>(xs:T[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
const find=(ok:(x:number)=>boolean,max=20000)=>{const hits:number[]=[];for(let x=0;x<=max;x++)if(ok(x))hits.push(x);return only(hits);};
const pair=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const lowest=(n:number,d:number)=>`${n/gcd(n,d)}/${d/gcd(n,d)}`;
function perms<T>(a:T[]):T[][]{return a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));}

const checks:Record<string,Check>={
 'p3-bar-graph-add-change':q=>{
  const g=bars(q),who=(t:string)=>g.values[g.labels.indexOf(t)];
  if(/^Who/.test(q.prompt)){const [,d,name]=q.prompt.match(/(?:made|collected|used) (\d+) more .* than (\w+)\?/)!;return only(g.labels.filter(l=>who(l)===who(name)+Number(d)));}
  const [,name,d]=ctx(q).match(/On Sunday, (\w+) (?:made|collected|used) (\d+) fewer/)!;return find(x=>x+Number(d)===who(name));
 },
 'p3-capacity-nested':q=>{
  const [J,c,n]=nums(ctx(q)),g=find(x=>x*n*c===J,3000);
  return /\(a\)/.test(q.prompt)?pair(find(x=>x*c===J,3000),g):g;
 },
 'p3-bar-graph-above':q=>{const g=bars(q),T=nums(q.prompt)[0];return /children/.test(q.prompt)?g.values.filter(v=>v>T).length:g.values.reduce((s,v,i)=>s+(Number(g.labels[i])>T?v:0),0);},
 'p3-free-items':q=>{
  const [p,b]=nums(q.context![0]),n=nums(q.context![1])[0];
  // Shop one item at a time: after every b paid items a free one is handed over.
  const got=(paid:number)=>{let have=0;for(let i=1;i<=paid;i++){have++;if(i%b===0)have++;}return have;};
  if(/least/.test(q.prompt)){let paid=0;while(got(paid)<n)paid++;return paid*p;}
  return find(paid=>got(paid)===n,100)*p;
 },
 'p3-heights-diagram':q=>{
  const l=fig(q).label,[,a]=l.match(/is (\d+) cm tall/)!,[,b]=l.match(/\. \w+ is (\d+) cm tall/)!,[,d,side]=l.match(/is (\d+) cm (above|below)/)!;
  const marked=fig(q).items.filter(i=>i.k==='side').map(i=>nums(i.t!)[0]);if(marked.join()!==[a,b,d].join())throw Error('labels differ');
  const c=Number(b)+(side==='above'?1:-1)*Number(d);return /total/.test(q.prompt)?Number(a)+Number(b)+c:c;
 },
 'p3-fraction-shares-difference':q=>{
  const [n,d,f,e]=nums(ctx(q)),L=d*e;let small=-1;for(let x=0;x<=L;x++)if(x+f*d===n*e)small=x;
  if(small<=0)throw Error('no share');return lowest(/altogether/.test(q.prompt)?small+n*e:small,L);
 },
 'p3-balance-mass':q=>{
  const l=fig(q).label,[left,right]=l.split('Right pan:'),total=nums(right).reduce((a,b)=>a+b,0),many=left.match(/(\d) identical/);
  if(many)return find(x=>x*Number(many[1])===total,2000);
  const extra=Number(left.match(/a (\d+) g mass/)![1]);return find(x=>x+extra===total,2000);
 },
 'p3-queue-positions':q=>{
  const [a,b]=nums(ctx(q)),line=(n:number)=>Array.from({length:n},(_,i)=>i);
  if(/altogether/.test(q.prompt))return find(n=>n>0&&line(n).some(i=>i+1===a&&n-i===b),60);
  const queue=line(a+5),me=queue[a-1];queue.splice(0,b);return queue.indexOf(me)+1;
 },
 'p3-detour':q=>{
  const [a,b,c]=fig(q).items.filter(i=>i.k==='side').map(i=>nums(i.t!)[0]),x=a+b-c;
  if(x<=0)throw Error('not longer');return /km and m/.test(q.prompt)?pair(Math.floor(x/1000),x%1000):x;
 },
 'p3-multiple-difference':q=>{const [base,k]=nums(ctx(q));let big=0;for(let i=0;i<k;i++)big+=base;return find(x=>base+x===big);},
 'p3-units-with-extras':q=>{
  const [total,e,f]=nums(ctx(q)),fewer=/fewer/.test(ctx(q)),sign=fewer?-1:1;
  const b=find(b=>b+(b+sign*e)+(b+f)===total,2000);return fewer?b-e:b+f;
 },
 'p3-units-shortfall':q=>{
  const t=ctx(q);
  if(/times/.test(t)){const [k,d,total]=nums(t);return k*find(u=>u*k+u+(u-d)===total,2000);}
  const [d,total]=nums(t);return find(b=>b+(b-d)===total,2000);
 },
 'p3-line-order':q=>{
  const [group,...rest]=q.context!,people=group.split(' stand')[0].split(/, | and /);
  const ok=perms(people).filter(line=>rest.every(c=>{
   const at=(n:string)=>line.indexOf(n);let m=c.match(/^(\w+) is (first|last)/);if(m)return at(m[1])===(m[2]==='first'?0:3);
   m=c.match(/^(\w+) is (in front of|behind) (\w+)/)!;return m[2]==='behind'?at(m[1])>at(m[3]):at(m[1])<at(m[3]);}));
  return only(ok.map(l=>l[/last/.test(q.prompt)?3:2]));
 },
 'p3-shade-more':q=>{
  const cells=fig(q).items.filter(i=>i.k==='poly'),done=cells.filter(i=>i.fill==='shade').length,[a,b]=nums(q.prompt);
  return find(x=>(done+x)*b===cells.length*a,cells.length);
 },
 'p3-sum-grid':q=>{
  const S=nums(ctx(q))[0],grid=rowsOf(q).map(r=>r.slice(1)),cells=grid.flat().map(c=>/^\(/.test(c)?NaN:Number(c));
  const lines=[0,1,2].flatMap(i=>[[3*i,3*i+1,3*i+2],[i,i+3,i+6]]);
  for(let pass=0;pass<3;pass++)for(const l of lines){const gap=l.filter(i=>Number.isNaN(cells[i]));if(gap.length===1)cells[gap[0]]=S-l.filter(i=>i!==gap[0]).reduce((s,i)=>s+cells[i],0);}
  if(lines.some(l=>l.reduce((s,i)=>s+cells[i],0)!==S))throw Error('lines do not add up');
  const at=(t:string)=>cells[grid.flat().indexOf(t)];return pair(at('(a)'),at('(b)'));
 },
 'p3-order-capacities':q=>{
  const ml=(t:string)=>{const n=nums(t);return /ℓ/.test(t)?n[0]*1000+n[1]:n[0];},rows=rowsOf(q).map(r=>[r[0],ml(r[1])] as const);
  if(new Set(rows.map(r=>r[1])).size!==4)throw Error('tie');
  const up=[...rows].sort((a,b)=>a[1]-b[1]).map(r=>r[0]);return (/from the largest/.test(q.prompt)?up.reverse():up).join(', ');
 },
 'p3-remainder-riddle':q=>{const [lo,hi,p,r,d,t]=nums(ctx(q));return find(n=>n>lo&&n<hi&&n%p===r&&n%d===t,200);},
};
export default checks;
