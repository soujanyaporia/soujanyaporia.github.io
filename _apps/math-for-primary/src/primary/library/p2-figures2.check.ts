import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigurePicture,Pt} from './figure';
import {gridDrawingValue,type GridSegment} from '../gridDrawingModel';

const items=(q:Seen)=>(q.picture as FigurePicture).items;
const tab=(q:Seen)=>q.picture as unknown as {head:string[];rows:string[][]};
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const GLYPH:Record<string,string>={'●':'circle','▲':'triangle','■':'square','★':'star'};
const WITH:Record<string,boolean>={cube:true,cuboid:true,cone:true,cylinder:false,sphere:false};
const pairs=(n:number)=>n*(n-1)/2;
const lines=(q:Seen)=>items(q).flatMap(i=>i.k==='line'?[i.p]:[]);
const key=(a:Pt,b:Pt)=>[a,b].map(p=>`${p[0].toFixed(2)},${p[1].toFixed(2)}`).sort().join('|');

const checks:Record<string,Check>={
 'p2-copy-grid-figure':q=>{
  const spec=q.gridDrawing;if(!spec||spec.kind!=='copy-grid')throw Error('no reference');
  const rev:GridSegment[]=[...spec.referenceSegments].reverse().map(([a,b])=>[b,a] as GridSegment);
  return gridDrawingValue(rev);},
 'p2-growing-step-pattern':q=>{
  const grow=(a:number[],upto:number)=>{const s=a[2]-2*a[1]+a[0],out=[a[0]];let d=a[1]-a[0];for(let i=1;i<=upto;i++){out.push(out[i-1]+d);d+=s;}return {out,s};};
  if(q.display){
   const toks=q.display.replace('…','').split(',').map(x=>x.trim()).filter(Boolean),box=toks.indexOf('□'),at=box<0?toks.length:box;
   const {out}=grow(toks.slice(0,3).map(Number),toks.length);
   toks.forEach((x,i)=>{if(x!=='□'&&Number(x)!==out[i])throw Error('not a growing-step pattern');});
   return out[at];
  }
  const a=nums(ctx(q)).slice(0,4),{out}=grow(a,4);
  if(out[3]!==a[3])throw Error('not a growing-step pattern');
  return out[4];},
 'p2-count-all-shapes-figure':q=>{
  const L=lines(q);
  if(/triangles/.test(q.prompt)){
   const base=new Set<string>();for(const p of L)for(const pt of p)if(Math.abs(pt[1])<1e-9)base.add(pt[0].toFixed(3));
   return pairs(base.size);
  }
  const xs=new Set<string>(),ys=new Set<string>();
  for(const [a,b] of L){if(a[0]===b[0])xs.add(String(a[0]));else if(a[1]===b[1])ys.add(String(a[1]));}
  return pairs(xs.size)*pairs(ys.size);},
 'p2-shaded-face-shape':q=>{
  const its=items(q),shaded=its.flatMap(i=>i.k==='poly'&&i.fill==='shade'?[i]:[])[0];
  if(shaded.p.length>10)return 'circle';
  const on=(p:Pt)=>shaded.p.some(v=>v[0]===p[0]&&v[1]===p[1]);
  const lens=its.flatMap(i=>i.k==='side'&&on(i.a)&&on(i.b)?[Number(i.t.replace(/\D/g,''))]:[]);
  if(lens.length!==2)throw Error('need two labelled edges');
  return lens[0]===lens[1]?'square':'rectangle';},
 'p2-snaking-number-grid':q=>{
  const t=tab(q),grid=t.rows.map(r=>r.slice(1).map(Number)),w=grid[0].length;
  const target=nums(q.prompt),row=target[0],col='ABCDE'.indexOf(/Column ([A-E])/.exec(q.prompt)![1]);
  const all=grid.map(r=>r.slice());let next=Math.max(...grid[grid.length-1])+1,leftToRight=grid[grid.length-1][0]>grid[grid.length-1][w-1];
  while(all.length<row){const r:number[]=new Array(w);const order=leftToRight?[...Array(w).keys()]:[...Array(w).keys()].reverse();for(const c of order)r[c]=next++;all.push(r);leftToRight=!leftToRight;}
  return all[row-1][col];},
 'p2-daily-increase-total':q=>{
  const a=nums(ctx(q)),days=nums(q.prompt)[0],step=a[1]-a[0];
  if(a[2]-a[1]!==step)throw Error('not constant');
  let day=a[0],sum=0;for(let i=0;i<days;i++){sum+=day;day+=step;}return sum;},
 'p2-wrong-shape-in-pattern':q=>{
  const row=(q.picture as unknown as {items:string[]}).items,glyphs=Object.keys(GLYPH),sols:[number,string][]=[];
  for(let i=0;i<row.length;i++)for(const g of glyphs){if(g===row[i])continue;const t=row.slice();t[i]=g;
   for(let u=1;u<=Math.floor(t.length/2);u++)if(t.every((x,k)=>x===t[k%u])){sols.push([i,g]);break;}}
  if(new Set(sols.map(s=>s.join())).size!==1)throw Error(`ambiguous ${JSON.stringify(sols)}`);
  return /which place/.test(q.prompt)?sols[0][0]+1:GLYPH[sols[0][1]];},
 'p2-solids-with-corners':q=>{
  const has=(n:string)=>WITH[n];
  if(q.choices){
   if(/does not have corners/.test(q.prompt))return q.choices.filter(c=>!has(c))[0];
   if(/both have corners/.test(q.prompt))return q.choices.filter(c=>c.split(' and ').every(has))[0];
   return q.choices.filter(c=>/^have$|^do not have$/.test(c)).find(c=>{const list=(q.display??'').split(/,| and /).map(x=>x.replace('the','').trim()).filter(Boolean);return c==='have'?list.every(has):list.every(x=>!has(x));})!;
  }
  return (q.display??'').split(',').map(x=>x.trim()).filter(has).length;},
 'p2-which-figure-sticks':q=>{
  const L=lines(q).sort((a,b)=>Math.min(a[0][0],a[1][0])-Math.min(b[0][0],b[1][0])),stages:Set<string>[]=[];let reach=-99;
  for(const [a,b] of L){const lo=Math.min(a[0],b[0]),hi=Math.max(a[0],b[0]);if(lo>reach+1){stages.push(new Set());}stages[stages.length-1].add(key(a,b));reach=Math.max(reach,hi);}
  const c=stages.map(s=>s.size);if(c.length!==3||c[2]-c[1]!==c[1]-c[0])throw Error('not constant');
  const total=nums(q.prompt)[0];let n=1,sticks=c[0];while(sticks<total){sticks+=c[1]-c[0];n++;}
  if(sticks!==total)throw Error('not exact');return n;},
};
export default checks;
