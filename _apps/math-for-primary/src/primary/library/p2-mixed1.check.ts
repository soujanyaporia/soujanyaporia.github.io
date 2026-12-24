import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigurePicture,Pt} from './figure';

const items=(q:Seen)=>(q.picture as FigurePicture).items;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const area=(p:Pt[])=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0))/2;
/** Rows of a picture graph: each label text at x = −9 and the circles level with it. */
const rows=(q:Seen)=>{const it=items(q);return it.flatMap(i=>i.k==='text'&&i.at[0]===-9?[{label:i.t,n:it.filter(c=>c.k==='circle'&&Math.abs(c.c[1]-i.at[1])<.01).length}]:[]);};
const rowOf=(q:Seen,label:string)=>{const r=rows(q).filter(x=>x.label===label);if(r.length!==1)throw Error('row '+label);return r[0].n;};
const one=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};

const checks:Record<string,Check>={
 'p2-equal-partition':q=>{
  const polys=items(q).flatMap(i=>i.k==='poly'?[i]:[]),labels=items(q).flatMap(i=>i.k==='text'?[i]:[]);
  return one(labels.filter(l=>{const g=polys.filter(p=>Math.floor(Math.min(...p.p.map(a=>a[0]))/16+1e-9)===Math.floor(l.at[0]/16)).map(p=>area(p.p));return g.length>1&&g.every(a=>Math.abs(a-g[0])<1e-6);}).map(l=>l.t));
 },
 'p2-share-second-group':q=>{
  const [a,b]=nums(q.context![0]),[x]=nums(q.context![1]),more=/ more /.test(q.context![1]);
  const total=a+b,first=a+(more?x:-x),secondCount=total-first;
  const asked=q.prompt.match(/are (\w+)\?/)![1],second=q.context![0].match(/and \d+ (\w+) /)![1];
  if(asked!==second)throw Error('colour');
  let g=1;for(let i=2;i<=total;i++)if(secondCount%i===0&&total%i===0)g=i;
  return `${secondCount/g}/${total/g}`;
 },
 'p2-false-picture-graph-statement':q=>{
  const key=nums(ctx(q))[0],r=rows(q).map(x=>({...x,v:x.n*key})),by=Object.fromEntries(r.map(x=>[x.label,x.v]));
  const mx=Math.max(...r.map(x=>x.v)),mn=Math.min(...r.map(x=>x.v));
  const bad=q.choices!.filter(c=>{
   let t;
   if(t=c.match(/^Most children chose (\w+)\.$/))return by[t[1]]!==mx;
   if(t=c.match(/^Fewest children chose (\w+)\.$/))return by[t[1]]!==mn;
   if(t=c.match(/^(\d+) children chose (\w+)\.$/))return by[t[2]]!==Number(t[1]);
   if(t=c.match(/^(\d+) more children chose (\w+) than (\w+)\.$/))return by[t[2]]-by[t[3]]!==Number(t[1]);
   throw Error('statement '+c);
  });
  return one(bad);
 },
 'p2-picture-graph-cost':q=>{
  const [key,price]=nums(ctx(q)),names=rows(q).map(r=>r.label).filter(n=>q.prompt.includes(n)).sort((a,b)=>q.prompt.indexOf(a)-q.prompt.indexOf(b));
  if(/How much more/.test(q.prompt)){const [hi,lo]=names;return (rowOf(q,hi)-rowOf(q,lo))*key*price;}
  return rowOf(q,one(names))*key*price;
 },
 'p2-fraction-to-make-whole':q=>{
  const it=items(q),cells=it.filter(i=>i.k==='poly'||i.k==='sector'),shaded=cells.filter(i=>i.fill==='shade').length,n=cells.length;
  const left=n-shaded;let g=1;for(let i=2;i<=n;i++)if(left%i===0&&n%i===0)g=i;
  return `${left/g}/${n/g}`;
 },
 'p2-two-numbers-make-total':q=>{
  const T=nums(q.prompt)[0],L=nums(ctx(q));
  return one(q.choices!.filter(c=>{const [a,b]=nums(c);return a+b===T&&L.includes(a)&&L.includes(b)&&a!==b;}));
 },
 'p2-division-sentence-picture':q=>{
  const it=items(q),boxes=it.filter(i=>i.k==='poly').length,dots=it.filter(i=>i.k==='dot').length,per=dots/boxes,each=/each box/.test(q.prompt);
  return one(q.choices!.filter(c=>{const t=c.match(/^(\d+) ÷ (\d+) = (\d+)$/);if(!t)return false;const [a,b,r]=t.slice(1).map(Number);return a===dots&&a/b===r&&b===(each?boxes:per);}));
 },
 'p2-items-for-a-price':q=>{
  const [k,p]=nums(q.context![0]),[x]=nums(q.prompt);
  if(/How much/.test(q.prompt)){let cost=0,left=x;while(left>=k){left-=k;cost+=p;}if(left)throw Error('left');return cost;}
  let n=0,cash=x;while(cash>=p){cash-=p;n+=k;}return n;
 },
 'p2-find-the-key':q=>{
  const m=q.context![1].match(/There are (\d+) (\w+)\./)!,total=Number(m[1]),n0=rowOf(q,m[2]);
  const key=total/n0;if(!Number.isInteger(key))throw Error('key');
  if(/each circle/.test(q.prompt))return key;
  const lab=rows(q).map(r=>r.label).filter(l=>q.prompt.includes(l));
  return rowOf(q,one(lab))*key;
 },
};
export default checks;
