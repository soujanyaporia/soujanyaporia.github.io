import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,Pt} from './figure';

/**
 * Drawings are to scale: areas and lengths are measured from the drawn points (after checking the written
 * lengths against them), and number puzzles are solved by trying every value.
 */
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const text=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const given=(q:Seen)=>nums((q.context??[]).join(' '));
const dist=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const near=(a:number,b:number,what:string)=>{if(Math.abs(a-b)>1e-6)throw Error(`${what}: ${a} is not ${b}`);};
const tidy=(n:number)=>Number(n.toFixed(3));
/** Every written length must be the drawn length. */
function scaled(q:Seen){for(const i of items(q))if(i.k==='side'&&/^[\d.]+ (cm|m)$/.test(i.t))near(dist(i.a,i.b),parseFloat(i.t),'drawn length '+i.t);return items(q);}
const shoelace=(p:Pt[])=>Math.abs(p.reduce((t,[x,y],i)=>{const [a,b]=p[(i+1)%p.length];return t+x*b-a*y;},0))/2;
const sweep=(a:Pt,b:Pt,r:number,large?:boolean)=>{const t=2*Math.asin(Math.min(1,dist(a,b)/2/r))*180/Math.PI;return large?360-t:t;};
function area(i:FigureItem):number{
 if(i.k==='poly')return shoelace(i.p);
 if(i.k==='circle')return 3.14*i.r*i.r;
 if(i.k==='sector')return 3.14*i.r*i.r*(i.to-i.from)/360;
 if(i.k==='outline'){let from=i.start,t=0;for(const e of i.to){if(e.r){const a=sweep(from,e.p,e.r,e.large);t+=3.14*e.r*e.r*a/360-e.r*e.r*Math.sin(a*Math.PI/180)/2;}from=e.p;}return t+shoelace([i.start,...i.to.map(e=>e.p)]);}
 return 0;
}
const shaded=(list:FigureItem[])=>list.reduce((t,i)=>t+('fill' in i&&i.fill==='shade'?area(i):'fill' in i&&i.fill==='paper'?-area(i):0),0);
function outline(list:FigureItem[]){
 const o=list.find(i=>i.k==='outline');if(!o||o.k!=='outline')throw Error('no outline');
 let from=o.start,t=0;for(const e of o.to){t+=e.r?3.14*e.r*sweep(from,e.p,e.r,e.large)/180:dist(from,e.p);from=e.p;}return t;
}
const solve=(test:(x:number)=>boolean,step=1,max=2000)=>{const found:number[]=[];for(let i=1;i*step<=max;i++)if(test(i*step))found.push(i*step);if(found.length!==1)throw Error('solutions: '+found.join(','));return found[0];};
const close=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const only=(list:string[])=>{if(list.length!==1)throw Error('choices that fit: '+list.join(' / '));return list[0];};

const checks:Record<string,Check>={
 'p6-triangle-base-hunt':q=>{
  const list=scaled(q),t=list.find(i=>i.k==='poly'&&i.fill==='shade');if(!t||t.k!=='poly')throw Error('no triangle');
  if(/grid/.test(text(q))){for(const [x,y] of t.p)near(x,Math.round(x),'on grid '+y);}
  return tidy(shoelace(t.p));
 },
 'p6-identical-tiles':q=>{
  const list=scaled(q),polys=list.flatMap(i=>i.k==='poly'?[i.p]:[]),all=polys.flat(),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),W=Math.max(...xs)-Math.min(...xs),H=Math.max(...ys)-Math.min(...ys);
  near(polys.reduce((t,p)=>t+shoelace(p),0),W*H,'pieces fill the rectangle');
  if(/small squares/.test(text(q)))return tidy(2*(W+H));
  const sides=(p:Pt[])=>[dist(p[0],p[1]),dist(p[1],p[2])].sort((a,b)=>a-b),[short,long]=sides(polys[0]);for(const p of polys){near(sides(p)[0],short,'same tile');near(sides(p)[1],long,'same tile');}
  const v=given(q)[1];
  if(q.prompt.includes('large rectangle'))return tidy(2*(W+H)*v/(2*(short+long)));
  return tidy(long*v/(2*(W+H)));
 },
 'p6-curve-and-polygon-edge':q=>tidy(outline(scaled(q))),
 'p6-equal-area-pieces':q=>{
  const list=scaled(q),polys=list.flatMap(i=>i.k==='poly'?[i]:[]),first=shoelace(polys[0].p);
  if(!/triangles, as shown/.test(text(q)))for(const p of polys)near(shoelace(p.p),first,'equal pieces');
  if(q.prompt.includes('shaded part'))return tidy(shaded(list));
  if(q.prompt.includes('large square'))return tidy(given(q)[0]/shaded(list)*polys.reduce((t,p)=>t+shoelace(p.p),0));
  for(const p of polys)near(shoelace(p.p),first,'equal triangles');return tidy(first);
 },
 'p6-sides-from-area':q=>{
  if(q.prompt.includes('semicircle')){const A=given(q)[0],r=solve(r=>close(2*r*r,A));return tidy(3.14*r*r/2);}
  const [k,A]=given(q),b=solve(b=>close(k*b*b,A));return q.prompt.includes('perimeter')?2*(k*b+b):b;
 },
 'p6-border-strips':q=>{
  const list=scaled(q);
  if(q.prompt.includes('π')){const [s,white]=given(q),inner=list.find(i=>i.k==='poly'&&i.fill==='paper')!;near(area(inner),white,'white square');near(area(list[0]),s*s,'tile');return tidy(shaded(list));}
  const [L,W,w]=given(q);
  /* count the wanted region on a half-unit grid */
  let grass=0,edge=0;for(let x=.25;x<L;x+=.5)for(let y=.25;y<W;y+=.5){const path=/all round/.test(text(q))?x<w||y<w||x>L-w||y>W-w:x>L-w||y>W-w;if(path)edge+=.25;else grass+=.25;}
  const want=q.prompt.includes('border')?edge:grass;near(Math.abs(shaded(list)),want,'drawing');return tidy(want);
 },
 'p6-perimeter-links':q=>{
  const g=given(q),t=text(q);
  if(t.includes('A triangle has sides')){const [a,b,c,k]=g;return solve(s=>close(k*4*s,a+b+c));}
  if(t.includes('equilateral')){const [e,k]=g;return solve(b=>close(2*(b+k*b),3*e),.5);}
  if(t.includes('two squares')){const [p,r,D]=g,small=solve(s=>{const big=s*r/p;return close(4*(big-s),D);},.5);return tidy((small*r/p)**2);}
  const [A,k,a,b]=g,s=solve(s=>close(s*s,A)),br=solve(x=>close(2*(x+x*a/b),k*4*s),.5);return tidy(br*br*a/b);
 },
 'p6-matching-circle-shading':q=>{
  const list=scaled(q);
  if(/overlap/.test(text(q))){let in2=0;const N=400;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=(i+.5)/N,y=(j+.5)/N;if(x*x+(y-1)**2<=1&&(x-1)**2+y*y<=1)in2++;}if(Math.abs(in2/N/N-.5708)>.002)throw Error('leaf');return tidy(shaded(list));}
  return tidy(shaded(list));
 },
 'p6-circle-edge-basics':q=>{
  const t=text(q),v=given(q)[0];
  if(t.includes('semicircle has')){return tidy(3.14*v/2+v);}
  if(t.includes('circumference'))return tidy(3.14*(/radius of/.test(t)?v+v:v));
  if(t.includes('perimeter of a quarter circle'))return solve(r=>Math.abs(2*r+3.14*2*r/4-v)<1e-6);
  const s=items(q)[0];if(s.k!=='sector')throw Error('no sector');near(2*s.r,v,'diameter');return tidy(3.14*2*s.r*(s.to-s.from)/360+2*s.r);
 },
 'p6-equal-side-perimeter':q=>{
  const t=text(q),g=given(q);
  if(t.includes('equilateral'))return [g[0],g[0],g[0]].reduce((a,b)=>a+b);
  if(t.includes('isosceles')){const [P,a]=g,list=items(q)[0];if(list.k!=='poly')throw Error('no triangle');near(dist(list.p[0],list.p[1]),a,'AB');near(dist(list.p[0],list.p[2]),a,'AC');const bc=dist(list.p[1],list.p[2]);near(bc+2*a,P,'perimeter');return tidy(bc);}
  return q.prompt.includes('one side')?solve(s=>s+s+s+s===g[0]):g[0]+g[0]+g[0]+g[0];
 },
 'p6-grid-perimeter-compare':q=>{
  const panels=new Map<string,Set<string>>();
  for(const i of items(q))if(i.k==='poly'){const [x,y]=i.p[0],name=y>=6?(x<6?'A':'B'):(x<6?'C':'D');(panels.get(name)??panels.set(name,new Set()).get(name)!).add(`${x},${y}`);}
  const per=[...'ABCD'].map(n=>{const c=panels.get(n)!,sides=new Map<string,number>();for(const k of c){const [x,y]=k.split(',').map(Number);for(const e of [`h${x},${y}`,`h${x},${y+1}`,`v${x},${y}`,`v${x+1},${y}`])sides.set(e,(sides.get(e)??0)+1);}return [...sides.values()].filter(v=>v===1).length;});
  return only((q.choices??[]).filter(c=>{const at=(c.match(/\b[A-D]\b/g)??[]).map(n=>'ABCD'.indexOf(n));return at.length===1?per.every((p,i)=>i===at[0]||p<per[at[0]]):per[at[0]]===per[at[1]];}));
 },
 'p6-square-and-cube-sides':q=>{
  const g=given(q),t=text(q);
  if(t.includes('cube'))return solve(e=>6*e*e===g[0]);
  if(t.includes('identical squares')){const [n,s]=g;let total=0;for(let i=0;i<n;i++)total+=s*s;return total;}
  const s=solve(s=>s*s===g[0]);return q.prompt.includes('perimeter')?s*4:s;
 },
 'p6-difference-of-squares':q=>{
  const g=given(q),t=text(q);
  if(t.includes('in the corner')){const [d,D]=g;scaled(q);return solve(s=>close((s+d)**2-s*s,D),.5,200);}
  if(t.includes('side by side')){const [S,D]=g;return solve(s=>s<S/2&&close((S-s)**2-s*s,D),.5,200);}
  const [e,D]=g;near(shaded(items(q)),D,'drawing');return solve(s=>close(((s+e)**2-s*s)/2,D),.5,200);
 },
 'p6-cube-outside-faces':q=>{
  const g=given(q);
  if(q.prompt.startsWith('How many')){const [s,k,T]=g;return solve(n=>n*k*s*s===T);}
  const [n,s]=g,cubes=new Set(items(q).flatMap(i=>i.k==='poly'?[`${i.p[0][0]},${i.p[0][1]},0`]:[]));near(cubes.size,n,'cube count');
  let faces=0;for(const c of cubes){const [x,y,z]=c.split(',').map(Number);for(const [a,b,d] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])if(!cubes.has(`${x+a},${y+b},${z+d}`))faces++;}
  return faces*s*s;
 },
};
export default checks;
