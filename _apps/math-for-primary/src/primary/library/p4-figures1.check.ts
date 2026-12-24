import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,FigurePicture,Pt} from './figure';

const fig=(q:Seen)=>q.picture as FigurePicture;
const text=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const polyArea=(p:Pt[])=>Math.abs(p.reduce((s,[x,y],i)=>{const [x2,y2]=p[(i+1)%p.length];return s+x*y2-x2*y;},0))/2;
const near=(a:number,b:number,what:string)=>{if(Math.abs(a-b)>1e-6)throw Error(`${what}: ${a} vs ${b}`);};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
type T=Extract<FigureItem,{k:'text'}>;type L=Extract<FigureItem,{k:'line'}>;type P=Extract<FigureItem,{k:'poly'}>;

const checks:Record<string,Check>={
 'p4-grid-parallel-perpendicular':q=>{
  const items=fig(q).items,lines=items.filter((i):i is L=>i.k==='line'&&!i.thin),texts=items.filter((i):i is T=>i.k==='text');
  const perp=/perpendicular/.test(q.prompt);
  // each letter sits beside the line end it names: find the line whose end is nearest to the letter
  const endOf=(letter:string)=>{const t=texts.find(x=>x.t===letter)!;let best:{l:L;end:number;d:number}|undefined;for(const l of lines)for(const e of [0,1]){const d=Math.hypot(l.p[e][0]-t.at[0],l.p[e][1]-t.at[1]);if(!best||d<best.d)best={l,end:e,d};}return best!;};
  const vec=(pair:string)=>{const a=endOf(pair[0]),b=endOf(pair[1]);if(a.l!==b.l)throw Error('letters on different lines');const l=a.l;return [l.p[b.end][0]-l.p[a.end][0],l.p[b.end][1]-l.p[a.end][1]] as Pt;};
  const ref=vec('AB');
  const good=(q.choices??[]).filter(c=>{const v=vec(c.replace('Line ',''));return perp?v[0]*ref[0]+v[1]*ref[1]===0:v[0]*ref[1]-v[1]*ref[0]===0;});
  if(good.length!==1)throw Error('not one answer: '+good.join());
  return good[0];
 },
 'p4-two-squares-two-rectangles':q=>{
  const [big,small]=nums(text(q).split('.').slice(0,3).join('.').replace(/PQRS/,'')).filter(x=>x>1);
  const roots=[big,small].map(x=>{for(let r=1;r<40;r++)if(r*r===x)return r;throw Error('not a square');});
  const [a,b]=roots,L=a+b;
  const rects=(fig(q).items.filter((i):i is P=>i.k==='poly'&&i.fill==='c'));
  if(rects.length!==2)throw Error('rectangles');rects.forEach(r=>near(polyArea(r.p),a*b,'rectangle drawn'));
  const outer=fig(q).items.filter((i):i is P=>i.k==='poly');const xs=outer.flatMap(i=>i.p.map(p=>p[0]));near(Math.max(...xs)-Math.min(...xs),L,'drawn side');
  if(/one rectangle/.test(q.prompt))return a*b;
  if(/perimeter/.test(q.prompt))return 4*L;
  if(/area of PQRS/.test(q.prompt))return big+small+2*a*b;
  if(/two rectangles/.test(q.prompt))return L*L-big-small;
  throw Error('unknown ask');
 },
 'p4-brick-layers-total':q=>{
  const bricks=fig(q).items.filter((i):i is P=>i.k==='poly'),rows=new Map<number,number>();
  for(const b of bricks){const y=Math.round(Math.min(...b.p.map(p=>p[1]))*10);rows.set(y,(rows.get(y)??0)+1);}
  const sizes=[...rows.entries()].sort((a,b)=>b[0]-a[0]).map(r=>r[1]),d=sizes[1]-sizes[0];
  if(sizes[2]-sizes[1]!==d)throw Error('not even steps');
  const t=text(q),size=(k:number)=>sizes[0]+d*(k-1);
  const upTo=(N:number)=>{let s=0;for(let k=1;k<=N;k++)s+=size(k);return s;};
  const layersFor=(T:number)=>{let s=0,k=0;while(s<T){k++;s+=size(k);}if(s!==T)throw Error('no exact layers');return k;};
  const b=t.match(/(\d+) layers\?/),a=t.match(/wall of (\d+) layers/);
  if(/\(a\)/.test(q.prompt)){const n=Number(q.prompt.match(/wall of (\d+) layers/)![1]),T=Number(q.prompt.match(/has ([\d,]+) bricks/)![1].replace(/,/g,''));return JSON.stringify([String(upTo(n)),String(layersFor(T))]);}
  if(/altogether/.test(q.prompt))return layersFor(nums(q.prompt)[0]);
  void a;void b;
  return upTo(nums(q.prompt)[0]);
 },
 'p4-two-missing-sum':q=>{
  const t=q.picture as unknown as {rows:string[][]},top=t.rows[0].slice(1),bot=t.rows[1].slice(1),full=[0,1,2,3,4].filter(i=>top[i]!=='?'&&bot[i]!=='?');
  const [i0,i1]=full,slope=(Number(bot[i1])-Number(bot[i0]))/(Number(top[i1])-Number(top[i0])),icpt=Number(bot[i0])-slope*Number(top[i0]);
  for(const i of full)near(slope*Number(top[i])+icpt,Number(bot[i]),'rule');
  const ti=top.indexOf('?'),bj=bot.indexOf('?');
  return (Number(bot[ti])-icpt)/slope+(slope*Number(top[bj])+icpt);
 },
 'p4-missing-square-number':q=>{
  const terms=q.display!.split(',').map(s=>s.trim()),k=terms.indexOf('?');
  const roots=terms.map(x=>x==='?'?NaN:Math.sqrt(Number(x)));roots.forEach((r,i)=>{if(i!==k&&!Number.isInteger(r))throw Error('not a square');});
  const known=roots.map((r,i)=>[i,r] as const).filter(([,r])=>!Number.isNaN(r)),step=(known[known.length-1][1]-known[0][1])/(known[known.length-1][0]-known[0][0]);
  for(const [i,r] of known)near(known[0][1]+step*(i-known[0][0]),r,'even roots');
  const root=known[0][1]+step*(k-known[0][0]);return root*root;
 },
 'p4-coin-figure-sequence':q=>{
  const xs=fig(q).items.filter(i=>i.k==='circle').map(i=>(i as {c:Pt}).c[0]).sort((a,b)=>a-b),counts=[0];
  xs.forEach((x,i)=>{if(i&&x-xs[i-1]>1.5)counts.push(0);counts[counts.length-1]++;});
  if(counts.length!==3)throw Error('three figures expected');
  const d1=counts[1]-counts[0],d2=counts[2]-counts[1],second=d2-d1;
  const at=(n:number)=>{let c=counts[0],d=d1;for(let k=1;k<n;k++){c+=d;d+=second;}return c;};
  const n=nums(q.prompt)[0];
  if(/Which figure/.test(q.prompt)){let hit=-1;for(let k=1;k<200;k++)if(at(k)===n){if(hit>0)throw Error('two figures');hit=k;}if(hit<0)throw Error('none');return hit;}
  return at(n);
 },
 'p4-fraction-of-shapes':q=>{
  const items=fig(q).items;let circles=0,tri=0,squares=0;
  for(const i of items){if(i.k==='circle')circles++;else if(i.k==='poly'){if(i.p.length===3)tri++;else if(i.p.length===4)squares++;}}
  const n=circles+tri+squares,k=/not squares/.test(q.prompt)?n-squares:/circles/.test(q.prompt)?circles:tri;
  const g=gcd(k,n);return `${k/g}/${n/g}`;
 },
 'p4-equal-cost-items':q=>{
  const c=q.context!,[k1,k2]=nums(c[0]);let found=-1;
  const more=/more than/.test(c[1]),both=/altogether/.test(c[1]),given=nums(c[1])[0];
  for(let s=1;s<5000;s++){ // shirt price in dollars; tie price follows from k1 ties = k2 shirts
   if((k2*s)%k1)continue;const t=k2*s/k1;
   const ok=more?s-t===given:both?s+t===given:t===given;
   if(ok){if(found>0)throw Error('two answers');found=s;}
  }
  if(found<0)throw Error('no answer');return found;
 },
};
export default checks;
