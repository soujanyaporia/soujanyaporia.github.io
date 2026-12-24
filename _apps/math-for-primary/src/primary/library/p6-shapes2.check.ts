import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,Pt} from './figure';

/** Areas are summed from thin slices or read off the to-scale drawing, never from the question's own formula. */
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const said=(q:Seen)=>q.context!.join(' ');
const tidy=(n:number)=>Number(n.toFixed(6));
/** Area of a disc of radius r, added up ring by ring. */
const disc=(r:number)=>{let s=0;const n=200,w=r/n;for(let i=0;i<n;i++)s+=2*3.14*(i+.5)*w*w;return s;};
const around=(d:number)=>disc(d/2)*4/d;
const shoelace=(p:Pt[])=>Math.abs(p.reduce((s,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-u*y;},0))/2;
const polys=(q:Seen)=>items(q).flatMap(i=>i.k==='poly'?[i]:[]);
const labels=(q:Seen)=>new Map(items(q).flatMap(i=>i.k==='text'?[[i.t,i.at] as [string,Pt]]:[]));
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error('answers that fit: '+list.join(' / '));return list[0];};
/** The one whole number from 1 to `top` that passes the test. */
const search=(ok:(n:number)=>boolean,top=5000)=>only(Array.from({length:top},(_,i)=>i+1).filter(ok));
const near=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const inside=(p:Pt,poly:Pt[])=>{let hit=false;poly.forEach(([x1,y1],i)=>{const [x2,y2]=poly[(i+1)%poly.length];if((y1>p[1])!==(y2>p[1])&&p[0]<x1+(p[1]-y1)/(y2-y1)*(x2-x1))hit=!hit;});return hit;};

const checks:Record<string,Check>={
 'p6-shapes2-semicircle-in-rectangle':q=>{const t=said(q),n=nums(q.context![1])[0];
  if(/Two identical/.test(t))return tidy(2*disc(n/4)/2);
  return tidy(disc(/breadth of the rectangle is/.test(t)?n:n/2)/2);},
 'p6-shapes2-equal-area-point':q=>{const at=labels(q),A=at.get('A')!,B=at.get('B')!,C=at.get('C')!,target=shoelace([A,B,C]),over=/does not overlap/.test(q.prompt);
  const side=(p:Pt)=>Math.sign((B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]));
  const square=(a:Pt,b:Pt,c:Pt)=>near((b[0]-a[0])*(c[0]-a[0])+(b[1]-a[1])*(c[1]-a[1]),0);
  return only(q.choices!.filter(n=>{const p=at.get(n)!;if(!near(shoelace([A,B,p]),target))return false;return over?side(p)!==side(C):square(A,B,p)||square(B,A,p)||square(p,A,B);}));},
 'p6-shapes2-triangle-from-neighbour':q=>{const t=said(q);
  if(/semicircle/.test(t)){const arc=nums(t).at(-1)!,d=search(n=>near(around(n)/2,arc));return tidy(shoelace([[0,0],[d,0],[d/2,d]]));}
  const [square]=nums(q.context![0]),s=search(n=>n*n===square),n=nums(q.context![1])[0],h=/times the length/.test(q.context![1])?n*s:n;return tidy(shoelace([[0,0],[0,s],[h,s/3]]));},
 'p6-shapes2-grid-quadrilateral':q=>{const k=nums(q.context![1])[0],p=polys(q)[0].p;let cells=0;const N=12,xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);
  for(let x=Math.min(...xs);x<Math.max(...xs);x++)for(let y=Math.min(...ys);y<Math.max(...ys);y++)for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(inside([x+(i+.5)/N,y+(j+.5)/N],p))cells+=1/N/N;
  const whole=shoelace(p);if(Math.abs(cells-whole)>.6)throw Error('count does not match '+cells+' '+whole);return tidy(whole*k*k);},
 'p6-shapes2-grid-figures':q=>{const at=labels(q),area=new Map<string,number>();
  for(const [n,p] of at){const nearest=polys(q).filter(s=>{const x=s.p.map(a=>a[0]),y=s.p.map(a=>a[1]);return p[0]>=Math.min(...x)&&p[0]<=Math.max(...x)&&near(p[1],Math.min(...y));});area.set(n,shoelace(only(nearest).p));}
  if(/smallest/.test(q.prompt)){const low=Math.min(...area.values());return only(q.choices!.filter(n=>near(area.get(n)!,low)));}
  return only(q.choices!.filter(n=>near(area.get(n)!,area.get('P')!)));},
 'p6-shapes2-circle-and-square':q=>{const t=said(q);
  if(/area of the square/.test(t)){const [a]=nums(t);return tidy(around(search(n=>n*n===a)));}
  if(/perimeter of the square/.test(t)){const [p]=nums(t);return tidy(disc(search(n=>8*n===p)));}
  const L=nums(t).at(-1)!;return tidy(around(search(n=>2*n===L)));},
 'p6-shapes2-triangle-from-perimeter':q=>{
  if(/square ABCD/.test(said(q))){const [area]=nums(q.context![0]),[c,P]=nums(q.context![1]),s=search(n=>n*n===area),b=search(n=>3*s+n+c===P);if(b*b+s*s!==c*c)throw Error('not a right triangle');return tidy(shoelace([[0,0],[b,0],[0,s]]));}
  const [P]=nums(q.context![0]),[c,s]=nums(q.context![1]),b=search(n=>n+s+c===P);if(b*b+s*s!==c*c)throw Error('not a right triangle');return tidy(shoelace([[0,0],[b,0],[0,s]]));},
 'p6-shapes2-semicircle-combinations':q=>{const t=said(q),n=nums(q.context!.at(-1)!);
  if(/midpoint/.test(t))return tidy(disc(n[0])/2-disc(n[0]/2)/2);
  if(/XY, YZ and XZ/.test(t))return tidy((disc((n[0]+n[1])/2)-disc(n[0]/2)-disc(n[1]/2))/2);
  if(/terms of π/.test(q.prompt))return `${tidy((disc(n[1])/2-disc(n[0]))/3.14)}π`;
  return tidy(disc(n[0]/2)-2*disc(n[0]/4)/2);},
 'p6-shapes2-shared-edges':q=>{const t=said(q);
  if(/equilateral/.test(t)){const [n,D]=nums(t),drawn=polys(q).length;if(drawn!==n)throw Error('drawing');return search(a=>3*a*n-(3*a*n-2*a*(drawn-1))===D,200);}
  if(/rhombus/.test(t)){const [n,P]=nums(t),[more]=nums(q.prompt);const outline=(k:number)=>{const edges=new Map<string,number>();for(let i=0;i<k;i++){const c=[[i,0],[i+1,0],[i+1,1],[i,1]];c.forEach((p,j)=>{const key=[p.join(),c[(j+1)%4].join()].sort().join('|');edges.set(key,(edges.get(key)??0)+1);});}return [...edges.values()].filter(v=>v===1).length;};
   const now=outline(n),a=search(x=>now*x===P,200);return outline(more)*a;}
  const filled=polys(q).map(p=>`${p.p[0][0]},${p.p[0][1]}`),at=labels(q);
  const perimeter=(cells:string[])=>{const set=new Set(cells);return cells.reduce((s,c)=>{const [x,y]=c.split(',').map(Number);return s+[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>!set.has(`${x+dx},${y+dy}`)).length;},0);};
  return only(q.choices!.filter(n=>{const [x,y]=at.get(n)!;return perimeter([...filled,`${x-.5},${y-.5}`])===perimeter(filled);}));},
 'p6-shapes2-whole-number-sides':q=>{const t=said(q);
  if(/triangle has sides/.test(t)){const [a,b,c]=nums(t),set=new Set<number>();for(let l=1;l<200;l++)for(let w=1;w<l;w++)if(2*(l+w)===2*(a+b+c))set.add(l);return set.size;}
  if(/odd number/.test(t))return only(q.choices!.filter(c=>{for(let s=1;s<200;s+=2)if(4*s===Number(c))return true;return false;}));
  const [area]=nums(t);return only(q.choices!.filter(c=>{for(let l=1;l<=area;l++)for(let w=1;w<=l;w++)if(l*w===area&&2*(l+w)===Number(c))return true;return false;}));},
 'p6-shapes2-shaded-polygons':q=>{const p=polys(q);
  if(/Four identical/.test(said(q))){const [s]=nums(q.context![0]),[h]=nums(q.context![1]);const white=p.filter(i=>i.fill==='paper');if(white.length!==4||white.some(i=>!near(shoelace(i.p),s*h/2)))throw Error('drawing');return tidy(shoelace(p[0].p)-white.reduce((a,i)=>a+shoelace(i.p),0));}
  const over=nums(q.context![1])[0],[W,H]=nums(q.context![0]),shaded=p.filter(i=>i.fill==='shade'),white=p.find(i=>i.fill==='paper')!;
  if(!near(shoelace(white.p),over))throw Error('overlap is not '+over);if(!near(shoelace(p[0].p),W*H))throw Error('rectangle');
  return tidy(shaded.reduce((a,i)=>a+shoelace(i.p),0)-2*shoelace(white.p));},
 'p6-shapes2-area-difference':q=>{const semi=/semicircle with diameter/.test(said(q)),n=nums(q.context![1]);
  // The overlap cancels: add up the curved shape in thin strips, then remove the straight-sided one.
  const r=semi?n[0]/2:n[0],N=20000,from=semi?-r:0,dx=(r-from)/N;let curved=0;for(let i=0;i<N;i++){const x=from+(i+.5)*dx;curved+=Math.sqrt(r*r-x*x)*dx;}
  const straight=semi?shoelace([[0,0],[n[0],0],[n[0],n[1]]]):shoelace([[0,0],[n[1],0],[n[1],n[2]],[0,n[2]]]);
  return Number((curved/Math.PI*3.14-straight).toFixed(3));},
 'p6-shapes2-length-from-area':q=>{
  if(/rectangle/.test(said(q))){const [w,h,T]=nums(q.context![1]);return search(de=>near(shoelace([[de,0],[w,0],[w,h]]),T),w);}
  const [A,a,h]=nums(q.context![1]);return search(b=>near(shoelace([[0,0],[b,0],[a,h],[0,h]]),A),200);},
 'p6-shapes2-tiles-and-squares':q=>{
  if(/pattern/.test(said(q))){const [L]=nums(q.context![0]),[W,H]=nums(q.context![1]),tiles=polys(q),B=Math.min(...tiles[0].p.map(p=>p[0]).filter(x=>x>0));
   const floor=W*H,area=L*B;if(!tiles.every(t=>near(shoelace(t.p),area)))throw Error('tiles differ');let used=0,n=0;while(used<floor){used+=area;n++;}if(used!==floor)throw Error('not exact');return n;}
  const [W,H]=nums(q.context![0]),[s]=nums(q.context![1]);let n=0;for(let x=0;x+s<=W;x+=s)for(let y=0;y+s<=H;y+=s)n++;return n;},
};
export default checks;
