import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,FigurePicture,Pt} from './figure';
import {NAMES} from '../core/kit';

const items=(q:Seen)=>(q.picture as FigurePicture).items;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const texts=(q:Seen)=>items(q).flatMap(i=>i.k==='text'?[i]:[]);
const one=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const perms=<T,>(a:T[]):T[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
const box=(p:Pt[])=>{const x=p.map(a=>a[0]),y=p.map(a=>a[1]);return {w:Math.max(...x)-Math.min(...x),h:Math.max(...y)-Math.min(...y),cx:(Math.max(...x)+Math.min(...x))/2};};

const checks:Record<string,Check>={
 'p2-arrow-chain':q=>{
  const t=texts(q).sort((a,b)=>a.at[0]-b.at[0]),vals=t.filter(x=>!x.t.startsWith('+')).map(x=>x.t),inc=t.filter(x=>x.t.startsWith('+')).map(x=>Number(x.t.slice(1)));
  const u=vals.indexOf('?'),k=vals.findIndex(v=>v!=='?'),known=Number(vals[k]);
  if(k<u){let v=known;for(let i=k;i<u;i++)v+=inc[i];return v;}
  let v=known;for(let i=k-1;i>=u;i--)v-=inc[i];return v;
 },
 'p2-bar-model-add':q=>{
  const t=texts(q),top=t.find(x=>x.at[1]>8)!,low=t.filter(x=>x.at[1]<8),n=(s:string)=>Number(s.replace(/\D/g,''));
  if(top.t==='?')return low.reduce((s,x)=>s+n(x.t),0);
  return n(top.t)-low.filter(x=>x.t!=='?').reduce((s,x)=>s+n(x.t),0);
 },
 'p2-pair-totals':q=>{
  const [c1,c2,c3]=q.context!,[,ab]=nums(c1.replace(/Box|Bag/g,'')).concat([]),[ac]=[nums(c2)[0]];
  const tot1=nums(c1)[0],tot2=nums(c2)[0],given=nums(c3)[0],gl=c3.match(/(?:Box|Bag) (\w) has/)![1],ask=q.prompt.match(/(?:Box|Bag) (\w)\?/)![1];
  void ab;void ac;
  for(let A=1;A<tot1;A++){const B=tot1-A,C=tot2-A;if(gl==='B'&&B===given&&ask==='C')return C;if(gl==='C'&&C===given&&ask==='B')return B;}
  throw Error('none');
 },
 'p2-shape-position':q=>{
  const shapes=items(q).flatMap(i=>i.k==='circle'?[{x:i.c[0],n:'circle'}]:i.k==='poly'?(()=>{const b=box(i.p);return [{x:b.cx,n:i.p.length===3?'triangle':Math.abs(b.w-b.h)<.01?'square':'rectangle'}];})():[]).sort((a,b)=>a.x-b.x).map(s=>s.n);
  const w=q.prompt.match(/(second|third|fourth|fifth) from the (left|right)/)!,place=['','','second','third','fourth','fifth'].indexOf(w[1]);
  return w[2]==='left'?shapes[place-1]:shapes[shapes.length-place];
 },
 'p2-digits-best-answer':q=>{
  const d=nums(q.prompt),want=/smallest/.test(q.prompt),minus=/−/.test(q.display??'');let best=NaN;
  for(const p of perms(d)){const v=minus?10*p[0]+p[1]-(10*p[2]+p[3]):10*p[0]+p[1]+10*p[2]+p[3];if(Number.isNaN(best)||(want?v<best:v>best))best=v;}
  return best;
 },
 'p2-product-and-difference':q=>{
  const [p,d]=nums(ctx(q)),sol:number[][]=[];
  for(let a=1;a<=p;a++)if(p%a===0&&p/a-a===d)sol.push([a,p/a]);
  return JSON.stringify(one(sol).map(String));
 },
 'p2-odd-pair-sum':q=>{
  const T=nums(q.prompt)[0],cards=nums(ctx(q)).filter(x=>x%2===1),hits:string[]=[];
  for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++)if(cards[i]+cards[j]===T)hits.push(`${Math.min(cards[i],cards[j])} and ${Math.max(cards[i],cards[j])}`);
  return one(hits);
 },
 'p2-true-false-sharing':q=>{
  const n=items(q).filter(i=>i.k==='circle').length,good=q.choices!.filter(s=>{
   let m=s.match(/There are (\d+)/);if(m)return Number(m[1])===n;
   m=s.match(/among (\d+) children/);if(m)return n%Number(m[1])===0;
   m=s.match(/with (\d+) friends?/);return n%(Number(m![1])+1)===0;});
  return one(good);
 },
 'p2-rate-from-sample':q=>{
  const [sample,u,total]=nums(ctx(q)+' '+q.prompt);let per=0;for(let x=1;x<=sample;x++)if(x*u===sample)per=x;
  let k=0;while((k+1)*per<=total)k++;return k;
 },
 'p2-make-up-to':q=>{
  const t=texts(q),top=t.find(x=>x.at[1]>8)!.t,whole=top.startsWith('$')?100*Number(top.slice(1)):Number(top),known=t.filter(x=>x.at[1]<8&&x.t!=='?').map(x=>Number(x.t.replace(/\D/g,'')));
  let a=0;while(known[0]+a<whole)a++;return a;
 },
 'p2-number-from-clues':q=>{
  const c=ctx(q);
  if(/2-digit/.test(c)){const [lo,hi,S]=nums(c.replace('2-digit','')) ;const hit:number[]=[];for(let n=lo+1;n<hi;n++)if(Math.floor(n/10)+n%10===S)hit.push(n);return one(hit);}
  const h=Number(c.match(/stands for (\d+)/)![1])/100,t=Number(c.match(/value of (\d+)/)![1])/10,digits=[0,1,2,3,4,5,6,7,8,9];
  const odd=digits.filter(x=>x%2),even=digits.filter(x=>x%2===0);
  const o=/smallest odd/.test(c)?Math.min(...odd):/greatest odd/.test(c)?Math.max(...odd):/greatest even/.test(c)?Math.max(...even):Math.min(...even.filter(x=>x>0));
  return h*100+t*10+o;
 },
 'p2-floors-compare':q=>{
  const lines=q.context!,floor:Record<string,number>={};
  for(let pass=0;pass<4;pass++)for(const l of lines){
   let m=l.match(/^(\w+) lives on floor (\d+)/);if(m){floor[m[1]]=Number(m[2]);continue;}
   m=l.match(/^(\w+) lives (\d+) floors (above|below) (\w+)/);if(m&&floor[m[4]]!==undefined)floor[m[1]]=floor[m[4]]+(m[3]==='above'?1:-1)*Number(m[2]);
  }
  const ent=Object.entries(floor).sort((a,b)=>a[1]-b[1]);return /highest/.test(q.prompt)?ent[ent.length-1][0]:ent[0][0];
 },
 'p2-square-symbol':q=>{
  const [c1,c2]=q.context!,sq=nums(c1)[0],sum=nums(c2)[0];let r=-1;for(let x=1;x<=sq;x++)if(x*x===sq)r=x;return sum-r;
 },
 'p2-symbol-clues':q=>{
  const eqs=q.context!.map(l=>l.split(' = ').map(side=>side.split(' + '))),syms=[...new Set(q.context!.join(' ').match(/[★●▲■♥◆]/g))],target=q.prompt.match(/[★●▲■♥◆]/)![0],hit=new Set<number>();
  const val=(term:string,env:Record<string,number>)=>/\d/.test(term)?Number(term):env[term];
  const go=(i:number,env:Record<string,number>)=>{
   const known=(l:string[])=>l.every(t=>/\d/.test(t)||t in env);
   if(!eqs.every(([l,r])=>!known(l)||!known(r)||l.reduce((s,t)=>s+val(t,env),0)===r.reduce((s,t)=>s+val(t,env),0)))return;
   if(i===syms.length){hit.add(env[target]);return;}
   for(let x=1;x<=30;x++)go(i+1,{...env,[syms[i]]:x});
  };
  go(0,{});return one([...hit]);
 },
 'p2-line-between':q=>{
  const people=NAMES.filter(n=>q.context!.join(' ').includes(n)),ok=perms(people).filter(line=>q.context!.slice(1).every(c=>{
   const at=(n:string)=>line.indexOf(n);let m=c.match(/^(\w+) is at the (front|back)/);if(m)return at(m[1])===(m[2]==='front'?0:3);
   m=c.match(/^(\w+) is between (\w+) and (\w+)/);if(m)return (at(m[1])-at(m[2]))*(at(m[1])-at(m[3]))<0;
   m=c.match(/^(\w+) is (in front of|behind) (\w+)/)!;return m[2]==='behind'?at(m[1])>at(m[3]):at(m[1])<at(m[3]);}));
  return one(ok.map(l=>l[/back/.test(q.prompt)?3:0]));
 },
 'p2-ten-hundred-more-less':q=>{
  const out=[...q.prompt.matchAll(/(\d+) (more|less) than (\d+)/g)].map(m=>{const d=Number(m[1]),x=Number(m[3]);return String(m[2]==='more'?x+d:x-d);});
  return JSON.stringify(out);
 },
 'p2-tens-and-ones':q=>{
  const [a,b]=nums(q.prompt);
  if(/^What number/.test(q.prompt)){let n=0;for(let i=0;i<a;i++)n+=10;return n+b;}
  const [n,o]=nums(q.prompt.replace('☐',''));let t=0;while(t*10+o<n)t++;if(t*10+o!==n)throw Error('no fit');return t;
 },
 'p2-two-days-total':q=>{
  const [c1,c2]=q.context!,day=c1.match(/^On (\w+), (\d+)/)!,more=c2.match(/more .* on (\w+) than on (\w+)/)!,diff=nums(c2)[0],shown=Number(day[2]);
  const other=day[1]===more[1]?shown-diff:shown+diff;return shown+other;
 },
 'p2-equal-spacing':q=>{
  const ts=texts(q).filter(t=>/^\d+$/.test(t.t)).sort((a,b)=>a.at[0]-b.at[0]),side=items(q).find(i=>i.k==='side') as Extract<FigureItem,{k:'side'}>,[i,j]=nums(q.prompt);
  const gap=ts[1].at[0]-ts[0].at[0],label=Number(side.t.replace(/\D/g,''));
  if(Math.abs(gap-label)>1e-9)throw Error('drawing not to scale');
  return (ts[j-1].at[0]-ts[i-1].at[0]);
 },
 'p2-count-odd-even':q=>{
  const [a,b]=nums(q.prompt),want=/odd/.test(q.prompt)?1:0;let n=0;for(let x=a;x<=b;x++)if(x%2===want)n++;return n;
 },
};
export default checks;
