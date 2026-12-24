import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,FigurePicture,Pt} from './figure';

const ctx=(q:Seen,i:number)=>(q.context??[])[i]??'';
const text=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const fig=(q:Seen)=>q.picture as FigurePicture;
const polys=(q:Seen,fills?:string[])=>fig(q).items.filter((i):i is Extract<FigureItem,{k:'poly'}>=>i.k==='poly'&&!i.dash&&(!fills||fills.includes(i.fill??'none'))).map(i=>i.p);
const area=(p:Pt[])=>Math.abs(p.reduce((s,[x,y],i)=>{const [x2,y2]=p[(i+1)%p.length];return s+x*y2-x2*y;},0))/2;
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const box=(p:Pt[])=>({w:Math.max(...p.map(a=>a[0]))-Math.min(...p.map(a=>a[0])),h:Math.max(...p.map(a=>a[1]))-Math.min(...p.map(a=>a[1]))});
/** Perimeter of a union of axis-aligned rectangles, by marking every cell on a fine grid and counting open cell edges. */
const outline=(rs:Pt[][])=>{
 const S=4,cells=new Set<string>();
 for(const p of rs){const x0=Math.round(Math.min(...p.map(a=>a[0]))*S),x1=Math.round(Math.max(...p.map(a=>a[0]))*S),y0=Math.round(Math.min(...p.map(a=>a[1]))*S),y1=Math.round(Math.max(...p.map(a=>a[1]))*S);for(let x=x0;x<x1;x++)for(let y=y0;y<y1;y++)cells.add(`${x},${y}`);}
 let e=0;for(const c of cells){const [x,y]=c.split(',').map(Number);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!cells.has(`${x+dx},${y+dy}`))e++;}
 return e/S;
};
/** Every written length on the drawing must be as long as the side it marks. */
const labelsFit=(q:Seen)=>{for(const i of fig(q).items)if(i.k==='side'&&/^\d+ (cm|m)$/.test(i.t)){const len=Math.hypot(i.b[0]-i.a[0],i.b[1]-i.a[1]);if(Math.abs(len-nums(i.t)[0])>1e-9)throw Error(`label ${i.t} marks a side of ${len}`);}};
const word=(t:string)=>/twice|half/.test(t)?2:/one third/.test(t)?3:nums(t.match(/(\d+) times/)?.[1]??'0')[0];
const near=(a:number,b:number,what:string)=>{if(Math.abs(a-b)>1e-6)throw Error(`${what}: ${a} vs ${b}`);};

const checks:Record<string,Check>={
 'p4-tiles-total-area':q=>{
  const n=nums(ctx(q,0))[0];
  if(/one rectangle/.test(q.prompt)){const ps=polys(q);if(ps.length!==n)throw Error('count');near(sum(ps.map(p=>area(p))),nums(ctx(q,1))[0],'square area');const {w,h}=box(ps[0]);return 2*(w+h);}
  const ps=polys(q),A=nums(ctx(q,1))[0];if(ps.length!==n)throw Error('count');near(sum(ps.map(p=>area(p))),A,'total area');
  const k=word(ctx(q,0))||nums(ctx(q,0).match(/is (\d+) times/)?.[1]??'0')[0];
  const b=[...Array(60).keys()].filter(b=>b>0&&n*k*b*b===A);if(b.length!==1)throw Error('breadth');
  const {w,h}=box(ps[0]);near(Math.max(w,h),k*b[0],'length');near(Math.min(w,h),b[0],'breadth');
  return outline(ps.map(p=>p));},
 'p4-identical-rectangles-layout':q=>{
  labelsFit(q);const ps=polys(q),areas=ps.map(p=>area(p));if(new Set(areas).size!==1)throw Error('not identical');
  return /whole figure/.test(q.prompt)?sum(areas):areas[0];},
 'p4-rectangle-square-joined':q=>{
  if(/length of the rectangle/.test(q.prompt)){const [T,S]=[nums(ctx(q,1))[0],nums(ctx(q,2))[0]];const s=[...Array(40).keys()].filter(s=>s*s===S)[0];return (T-S)/s;}
  if(/whole figure/.test(q.prompt)){const R=nums(ctx(q,1))[0],s=nums(ctx(q,2))[0];return R/s+s;}
  const [W,T]=nums(ctx(q,1)),ans=[...Array(40).keys()].filter(s=>s>0&&[...Array(60).keys()].some(L=>L*s+s*s===T&&L+s===W));if(ans.length!==1)throw Error('ambiguous');return ans[0];},
 'p4-square-rectangle-side-multiple':q=>{
  const t=ctx(q,1),k=word(t)||nums(t.match(/is (\d+) times/)?.[1]??'0')[0],labels=fig(q).items.filter((i):i is Extract<FigureItem,{k:'side'}>=>i.k==='side').map(i=>nums(i.t)[0]);
  labelsFit(q);const geo=outline(polys(q).map(p=>p));
  const P=labels.length===1?2*(2*labels[0]+labels[0]/k):4*k*labels[1]+2*labels[0];
  near(P,geo,'outline');return P;},
 'p4-squares-in-proportion':q=>{
  const ps=polys(q);
  if(/shaded/.test(q.prompt)){labelsFit(q);return sum(polys(q,['shade']).map(p=>area(p)));}
  const P=nums(ctx(q,2))[0],fr=[...ctx(q,1).matchAll(/(\d)\/(\d)/g)].map(x=>Number(x[1])/Number(x[2]));
  const L=P/4,M=L*fr[0],S=M*fr[1],counts=ctx(q,0).match(/1 large, (\d) medium and (\d) small/)!;
  const A=L*L+Number(counts[1])*M*M+Number(counts[2])*S*S;near(A,sum(ps.map(p=>area(p))),'figure area');return A;},
 'p4-joined-squares-outline':q=>{
  const ps=polys(q);if(ps.length!==3)throw Error('three');
  for(const t of fig(q).items)if(t.k==='text'){const sq=ps.find(p=>Math.abs((Math.min(...p.map(a=>a[0]))+Math.max(...p.map(a=>a[0])))/2-t.at[0])<1e-9)!;near(area(sq),nums(t.t)[0],'area label');}
  labelsFit(q);return outline(ps.map(p=>p));},
 'p4-paper-after-squares-cut':q=>{
  const [N,s,r,c]=nums(ctx(q,0)),given=nums(ctx(q,2))[0],isLen=/length/.test(ctx(q,2));
  if(N!==r*c)throw Error('N');const w=given-(isLen?c:r)*s;if(w<=0)throw Error('strip');
  const P=2*(given+(isLen?r:c)*s+w);const L=polys(q,['a'])[0],{w:bw,h:bh}=box(L);near(P,2*(bw+bh),'bounding box');return P;},
 'p4-wire-left-after-squares':q=>{
  const t=text(q),T=nums(ctx(q,0))[0];
  if(/How many squares/.test(q.prompt)){const s=nums(ctx(q,1))[0];let used=0,k=0;while(used+4*s<=T){used+=4*s;k++;}return JSON.stringify([String(k),String(T-used)]);}
  if(/rectangle/.test(t)){const [s,l,b]=nums(ctx(q,1));return T-4*s-(l+b)*2;}
  if(/one square/.test(t))return T-4*nums(ctx(q,1))[0];
  const [n,s]=nums(ctx(q,1));return T-n*4*s;},
 'p4-shaded-part-of-square':q=>{
  const all=polys(q),total=area([[Math.min(...all.flatMap(p=>p.map(a=>a[0]))),Math.min(...all.flatMap(p=>p.map(a=>a[1])))],[Math.max(...all.flatMap(p=>p.map(a=>a[0]))),Math.min(...all.flatMap(p=>p.map(a=>a[1])))],[Math.max(...all.flatMap(p=>p.map(a=>a[0]))),Math.max(...all.flatMap(p=>p.map(a=>a[1])))],[Math.min(...all.flatMap(p=>p.map(a=>a[0]))),Math.max(...all.flatMap(p=>p.map(a=>a[1])))]]);
  const shaded=sum(polys(q,['shade']).map(p=>area(p)))-sum(polys(q,['paper']).map(p=>area(p)));
  const t=ctx(q,0);let A:number;
  if(/divided into/.test(t))A=nums(t)[1];else if(/diagonals/.test(t))A=nums(t)[0]**2;else A=nums(ctx(q,1))[0];
  return Math.round(shaded/total*A*1e6)/1e6;},
 'p4-perimeter-and-side-difference':q=>{
  const P=nums(ctx(q,0))[0],d=nums(ctx(q,1))[0],sol=[...Array(P).keys()].filter(b=>b>0&&2*(2*b+d)===P);if(sol.length!==1)throw Error('ambiguous');
  const b=sol[0],l=b+d;return /breadth/.test(q.prompt)?b:/length/.test(q.prompt)?l:l*b;},
 'p4-wall-unpainted':q=>{
  const t=ctx(q,0),[w,h]=nums(t);
  if(/window/.test(t)){const [,,ww,wh]=nums(t),ps=polys(q);near(area(ps[1]),ww*wh,'window');return area(ps[0])-area(ps[1]);}
  const u=nums(ctx(q,1));if(/every hour/.test(ctx(q,1)))return w*h-u[0]*u[1];return w*h-u[0];},
 'p4-jug-and-glasses':q=>{
  const [J,n]=nums(ctx(q,0)),k=nums(q.prompt)[0];let each=0;while(each*n<J)each++;if(each*n!==J)throw Error('uneven');return JSON.stringify([String(each),String(each*k)]);},
};
export default checks;
