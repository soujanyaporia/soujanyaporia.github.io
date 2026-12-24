import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigureItem,type FigurePicture,type Pt} from './figure';

const items=(q:Seen)=>(q.picture as FigurePicture).items;
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
const all=(q:Seen)=>(q.context??[]).join(' ');
const solid=(q:Seen)=>items(q).filter((i):i is Extract<FigureItem,{k:'line'}>=>i.k==='line'&&!i.thin).map(i=>i.p);
const texts=(q:Seen)=>items(q).filter((i):i is Extract<FigureItem,{k:'text'}>=>i.k==='text');
const dist=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const eq=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const one=<T,>(list:T[])=>{if(list.length!==1)throw Error(`${list.length} answers: ${list.join(' / ')}`);return list[0];};
/** Grid letters sit just off their point, so a letter's position is its point. */
const where=(q:Seen)=>Object.fromEntries(texts(q).map(t=>[t.t,t.at]));
const parallel=(a:Pt,b:Pt,c:Pt,d:Pt)=>Math.abs((b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]))<1e-6*dist(a,b)*dist(c,d)+1e-9;

function grid(q:Seen){
 const shapes=solid(q).map(p=>p.slice(0,-1));
 if(/rhombus/.test(q.prompt)){const names=texts(q);return one(shapes.filter(p=>p.every((a,i)=>eq(dist(a,p[(i+1)%4]),dist(p[0],p[1])))).map(p=>names.find(t=>Math.abs(t.at[0]-p.reduce((s,x)=>s+x[0],0)/4)<.01&&Math.abs(t.at[1]-p.reduce((s,x)=>s+x[1],0)/4)<.01)!.t));}
 const p=shapes[0];
 if(p.length===3){const s=p.map((a,i)=>dist(a,p[(i+1)%3])),right=p.some((a,i)=>eq(angleOf(a,p[(i+1)%3],p[(i+2)%3]),90)),iso=eq(s[0],s[1])||eq(s[1],s[2])||eq(s[2],s[0]);
  return iso?(right?'right-angled and isosceles':'isosceles, with no right angle'):right?'right-angled, with no equal sides':'no equal sides and no right angle';}
 const P=where(q);
 return one(q.choices!.filter(c=>{let x;if((x=c.match(/^(\w\w) = (\w\w)$/)))return eq(dist(P[x[1][0]],P[x[1][1]]),dist(P[x[2][0]],P[x[2][1]]));
  if((x=c.match(/^(\w\w) is parallel to (\w\w)$/)))return parallel(P[x[1][0]],P[x[1][1]],P[x[2][0]],P[x[2][1]]);
  x=c.match(/∠(\w)(\w)(\w)/)!;return eq(angleOf(P[x[2]],P[x[1]],P[x[3]]),90);}));
}
function triangleType(q:Seen){
 const text=all(q),name=q.prompt.match(/triangle is (\w{3})/)![1];
 // Build the triangle from the words alone, then measure it.
 let pts:Pt[];
 const at=(deg:number,r=1):Pt=>[r*Math.cos(deg*Math.PI/180),r*Math.sin(deg*Math.PI/180)];
 if(/centre/.test(text)){const r=Number(text.match(/radius of the circle is (\d+)/)![1]),chord=text.match(/ = (\d+) cm\./),deg=chord?2*Math.asin(Number(chord[1])/2/r)*180/Math.PI:Number(text.match(/= (\d+)°/)![1]);pts=[[0,0],at(0,r),at(deg,r)];}
 else if(/equilateral/.test(text)){const [,a,b,c,d]=text.match(/^(\w)(\w)(\w)(\w) is a square/)!,e=text.match(/(\w) is an equilateral/)![1],y=(/outside/.test(text)?-1:1)*Math.sqrt(3)/2;
  const P:Record<string,Pt>={[a]:[0,1],[b]:[1,1],[c]:[1,0],[d]:[0,0],[e]:[.5,y]};pts=[...name].map(n=>P[n]);}
 else{const A=/is a square/.test(text)?90:/= 120°/.test(text)?60:Number(text.match(/= (\d+)°/)![1]);pts=[[0,0],at(0),at(A)];}
 const s=pts.map((a,i)=>dist(a,pts[(i+1)%3])),same=[eq(s[0],s[1]),eq(s[1],s[2]),eq(s[2],s[0])].filter(Boolean).length,right=pts.some((a,i)=>eq(angleOf(a,pts[(i+1)%3],pts[(i+2)%3]),90));
 return same===3?'equilateral':same&&right?'right-angled and isosceles':same?'isosceles only (not equilateral, no right angle)':'a triangle with no equal sides';
}
/** Builds several figures that fit the facts, with every free length or choice varied, and tests the statement in each. */
function claim(q:Seen){
 const text=all(q),s=text.match(/Statement: “(.*)\.”/)![1],t=Number(text.match(/= (\d+)°/)![1]),rad=t*Math.PI/180;
 const worlds:Record<string,Pt>[]=[];
 if(/parallelogram\./.test(text)){
  const [,a,b,c,d]=text.match(/^(\w)(\w)(\w)(\w) is a parallelogram/)!,e=text.match(/\w\w(\w) is a straight line/)![1];
  for(const side of [3,5])for(const base of [side,4.3,9.1,side*2*Math.cos(rad)])worlds.push({[b]:[0,0],[c]:[base,0],[a]:[side*Math.cos(rad),side*Math.sin(rad)],[d]:[base+side*Math.cos(rad),side*Math.sin(rad)],[e]:[base+2*side*Math.cos(rad),0]});
 }else{
  const [,a,b,c]=text.match(/^(\w)(\w)(\w) is a triangle/)!,d=text.match(/(\w) is a point/)![1];
  for(const L of [4,11]){const B:Pt=[L,0],C:Pt=[L*Math.cos(rad),L*Math.sin(rad)],base=(180-t)/2*Math.PI/180;worlds.push({[a]:[0,0],[b]:B,[c]:C,[d]:[L-2*dist(B,C)*Math.cos(base),0]});}
 }
 const truth=(P:Record<string,Pt>)=>{
  const L=(x:string)=>dist(P[x[0]],P[x[1]]),A=(x:string)=>angleOf(P[x[1]],P[x[0]],P[x[2]]),par=(x:string,y:string)=>parallel(P[x[0]],P[x[1]],P[y[0]],P[y[1]]);let x;
  if((x=s.match(/^(\w\w) = (\w\w)$/)))return eq(L(x[1]),L(x[2]));
  if((x=s.match(/^∠(\w{3}) \+ ∠(\w{3}) = 180°$/)))return eq(A(x[1])+A(x[2]),180);
  if((x=s.match(/^∠(\w{3}) = ∠(\w{3})$/)))return eq(A(x[1]),A(x[2]));
  if((x=s.match(/^(\w{4}) is a trapezium$/))){const n=x[1];return Number(par(n[0]+n[1],n[3]+n[2]))+Number(par(n[0]+n[3],n[1]+n[2]))===1;}
  if((x=s.match(/^(\w\w) is parallel to (\w\w)$/)))return par(x[1],x[2]);
  if((x=s.match(/^∠(\w{3}) is a right angle$/)))return eq(A(x[1]),90);
  if((x=s.match(/^Triangle (\w{3}) is equilateral$/))){const n=x[1];return eq(L(n[0]+n[1]),L(n[1]+n[2]))&&eq(L(n[1]+n[2]),L(n[0]+n[2]));}
  if((x=s.match(/^(\w{4}) is a rhombus$/))){const n=x[1];return eq(L(n[0]+n[1]),L(n[1]+n[2]));}
  if((x=s.match(/^(\w)(\w) is perpendicular to \w(\w)$/)))return eq(A(x[1]+x[2]+x[3]),90);
  if((x=s.match(/^(\w)(\w) cuts ∠(\w)\1(\w)/)))return eq(A(x[3]+x[1]+x[2]),A(x[2]+x[1]+x[4]));
  throw Error('unknown statement '+s);
 };
 const seen=new Set(worlds.map(truth));return seen.size>1?'Not possible to tell':seen.has(true)?'True':'False';
}
function quadType(q:Seen){
 const text=all(q),names=['a parallelogram','a trapezium, but not a parallelogram','neither a parallelogram nor a trapezium'];
 if(/four-sided/.test(text)){
  const name=text.match(/^(\w{4})/)![1],given:Record<string,number>={};for(const m of text.matchAll(/∠\w(\w)\w = (\d+)°/g))given[m[1]]=Number(m[2]);
  const g=[...name].map(n=>given[n]??360-Object.values(given).reduce((a,b)=>a+b,0));
  let dir=0,pairs=0;const heading=[0];for(let i=1;i<4;i++){dir+=180-g[i];heading.push(dir);}
  for(const [i,j] of [[0,2],[1,3]])if((heading[j]-heading[i])%180===0)pairs++;
  return names[pairs===2?0:pairs===1?1:2];
 }
 const n=nums(text),w=n[0],top=n.length>1?n[n.length-1]:w;
 const A:Pt=[0,0],B:Pt=[w,0],F:Pt=[1.7,9],E:Pt=[1.7+top,9],pairs=1+Number(parallel(A,F,B,E));
 return names[pairs===2?0:1];
}
function cubes(q:Seen){
 const h=rows(q).map(r=>r.slice(1).map(Number)),most=(v:number[])=>Math.max(...v),R=h.map(most),C=[0,1,2].map(j=>most(h.map(r=>r[j]))),now=h.flat().reduce((a,b)=>a+b,0);
 // Try every height for every square, a square at a time, dropping rows that already break a view.
 const search=(lo:(i:number,j:number)=>number,hi:(i:number,j:number)=>number,rowT:number[],colT:number[],want:'min'|'max')=>{
  const rowsOf=[0,1,2].map(i=>{const out:number[][]=[];for(let a=lo(i,0);a<=hi(i,0);a++)for(let b=lo(i,1);b<=hi(i,1);b++)for(let c=lo(i,2);c<=hi(i,2);c++)if(most([a,b,c])===rowT[i]&&a<=colT[0]&&b<=colT[1]&&c<=colT[2])out.push([a,b,c]);return out;});
  let best=want==='min'?Infinity:-Infinity;
  for(const x of rowsOf[0])for(const y of rowsOf[1])for(const z of rowsOf[2])if([0,1,2].every(j=>Math.max(x[j],y[j],z[j])===colT[j])){const s=x[0]+x[1]+x[2]+y[0]+y[1]+y[2]+z[0]+z[1]+z[2];best=want==='min'?Math.min(best,s):Math.max(best,s);}
  return best;
 };
 if(/added without/.test(q.prompt))return search((i,j)=>h[i][j],(i,j)=>h[i][j]?4:0,R,C,'max')-now;
 if(/removed/.test(q.prompt))return now-search((i,j)=>h[i][j]?1:0,(i,j)=>h[i][j],R,C,'min');
 const front=[...R].reverse(),t=C.map((x,i)=>Math.max(x,front[i]));
 return search((i,j)=>h[i][j],()=>Math.max(...t),[...t].reverse(),t,'min')-now;
}
function radius(q:Seen){
 const text=all(q),n=nums(text);
 if(/identical squares/.test(text)){const [count,area]=n;let s=1;while(s*s<area)s++;return count*s/2;}
 if(/straight line/.test(text)){const [L,g,R]=n;for(let r=1;r<L;r++)if(2*R+g+2*r===L)return r;}
 const [s,g,h]=n;for(let R=1;R<s;R+=.5)if(R+g+R===s)for(let r=1;r<s;r+=.5)if(R+h+r===s)return r;
 throw Error('none');
}
/** Counts faces from the edges drawn: faces = edges − corners + 2, and each shape from the words. */
function faces(q:Seen){
 const lines=items(q).filter((i):i is Extract<FigureItem,{k:'line'}>=>i.k==='line'),corners=new Set(lines.flatMap(l=>l.p.map(p=>p.map(x=>x.toFixed(3)).join()))).size,total=lines.length-corners+2;
 const text=all(q),join=new Map<string,Set<string>>();
 for(const l of lines){const [a,b]=l.p.map(p=>p.map(x=>x.toFixed(3)).join());(join.get(a)??join.set(a,new Set()).get(a)!).add(b);(join.get(b)??join.set(b,new Set()).get(b)!).add(a);}
 let triangles=0;const v=[...join.keys()];for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)for(let k=j+1;k<v.length;k++)if(join.get(v[i])!.has(v[j])&&join.get(v[j])!.has(v[k])&&join.get(v[i])!.has(v[k]))triangles++;
 if(/pyramid\. Its base is a triangle/.test(text))triangles=4;
 if(/triangular/.test(q.prompt))return triangles;
 if(/rectangular/.test(q.prompt))return total-triangles-(/prism\. Each of its two ends is a [5-8]/.test(text)?2:0);
 return total;
}
function third(q:Seen){
 const P=where(q),lines=solid(q),square=/square is drawn/.test(all(q));
 const side=(p:Pt)=>Math.sign((P.B[0]-P.A[0])*(p[1]-P.A[1])-(P.B[1]-P.A[1])*(p[0]-P.A[0]));
 const inside=square?side(lines[0][2]):0;
 return one(q.choices!.filter(c=>eq(dist(P.A,P[c]),dist(P.A,P.B))&&side(P[c])!==0&&(!square||side(P[c])!==inside)));
}
function drawAngle(q:Seen){
 const n=nums(all(q));
 if(/protractor/.test(all(q))){const [,x,y]=n;for(let z=1;z<180;z++)if(x+y+z===180)return z;}
 const t=n[1];for(let b=1;b<180;b++)if(2*b+t===180)return b;
 throw Error('none');
}
function finish(q:Seen){
 const P=where(q);
 if(/Which point is D/.test(q.prompt))return one(q.choices!.filter(c=>eq(angleOf(P.A,P.B,P[c]),90)&&eq(angleOf(P.C,P.B,P[c]),90)&&eq(dist(P.A,P[c]),dist(P.B,P.C))));
 const side=(p:Pt)=>Math.sign((P.B[0]-P.A[0])*(p[1]-P.A[1])-(P.B[1]-P.A[1])*(p[0]-P.A[0])),r=dist(P.A,P.B);
 return one(q.choices!.filter(c=>{const [x,y]=c.split(' and ');return [[x,y],[y,x]].some(([d,e])=>side(P[d])===-side(P.E)&&side(P[e])===-side(P.E)&&eq(dist(P.A,P[d]),r)&&eq(dist(P.B,P[e]),r)&&eq(dist(P[d],P[e]),r)&&eq(angleOf(P.A,P.B,P[d]),90));}));
}
const DIRS=['north','north-east','east','south-east','south','south-west','west','north-west'];
/** The compass direction from a to b, or '' when b is not on one of the eight lines. */
const bearing=(a:Pt,b:Pt)=>{const d=(90-Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI+360)%360,k=Math.round(d/45);return Math.abs(d-k*45)<1e-6?DIRS[k%8]:'';};
function turn(q:Seen){
 const text=all(q),P=where(q),[,a,way]=text.match(/(\d+)° (clockwise|anticlockwise)/)!,by=Number(a)*(way==='clockwise'?1:-1),shift=(d:string,x:number)=>DIRS[(DIRS.indexOf(d)+x/45+16)%8];
 if(/square grid/.test(text)){
  const [,p,r]=text.match(/south-west of (\w) and south-east of (\w)/)!,face=text.match(/was facing (\w),/)![1];delete P.N;
  const here=one(Object.keys(P).filter(n=>bearing(P[n],P[p])==='north-east'&&bearing(P[n],P[r])==='north-west'));
  const end=shift(bearing(P[here],P[face]),by);
  return one(q.choices!.filter(c=>bearing(P[here],P[c])===end));
 }
 const target=text.match(/was facing (the [a-z ]+)\./)![1].slice(4),start=shift(bearing(P.X,P[target]),-by);
 return one(q.choices!.filter(c=>bearing(P.X,P[c.slice(4)])===start));
}
function colours(q:Seen){
 const text=all(q),cycle=text.match(/this order: (.*), and so on/)![1].split(', '),colour=q.prompt.match(/are (\w+)\?/)![1];
 let n:number;if(/Lamps/.test(text)){const [gap,road]=nums(text);n=0;for(let at=0;at<=road;at+=gap)n++;}else n=nums(text)[0];
 let count=0;for(let i=0;i<n;i++)if(cycle[i%cycle.length]===colour)count++;return count;
}
function rowsOfNumbers(q:Seen){
 const t=rows(q);
 if(t[0].length===2){const row=Number(q.prompt.match(/Row (\d+)/)![1]);let next=1,list:number[]=[];for(let r=1;r<=row;r++)list=Array.from({length:2*r-1},()=>next++);
  return /first/.test(q.prompt)?list[0]:/last/.test(q.prompt)?list[list.length-1]:list[(list.length-1)/2];}
 const k=t[0].length-1,d=Number(t[0][1]),snake=Number(t[1][1])>Number(t[1][k]),table:number[][]=[];let next=d;
 for(let r=0;r<40;r++){const row=Array.from({length:k},()=>{const x=next;next+=d;return x;});table.push(snake&&r%2?row.reverse():row);}
 t.forEach((r,i)=>r.slice(1).forEach((x,j)=>{if(table[i][j]!==Number(x))throw Error('table');}));
 return [...q.prompt.matchAll(/Row (\d+), Column (\w)/g)].reduce((s,m)=>s+table[Number(m[1])-1]['ABCDEF'.indexOf(m[2])],0);
}
const checks:Record<string,Check>={
 'p6-grid-shape-types':grid,'p6-triangle-type-from-figure':triangleType,'p6-figure-claims':claim,'p6-quadrilateral-type':quadType,'p6-cube-views-limits':cubes,'p6-radius-from-lengths':radius,
 'p6-count-solid-faces':faces,'p6-isosceles-third-point':third,'p6-triangle-drawing-angle':drawAngle,'p6-turn-on-map':turn,'p6-finish-square-rectangle':finish,'p6-count-in-repeating-line':colours,'p6-numbers-in-rows':rowsOfNumbers,
};
export default checks;
