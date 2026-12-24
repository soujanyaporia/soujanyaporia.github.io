import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,Pt} from './figure';

const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const points=(q:Seen)=>Object.fromEntries(items(q).flatMap(i=>i.k==='text'&&/^[A-Z]$/.test(i.t)?[[i.t,i.at]]:[])) as Record<string,Pt>;
const one=<T,>(a:T[])=>{if(a.length!==1)throw Error(`answers: ${a.length}`);return a[0];};
const polys=(q:Seen)=>items(q).flatMap(i=>i.k==='poly'?[i.p]:[]);
const L4=['P','Q','R','S'];

/** Is this set of small triangles one parallelogram? Walk its outline and look at the corners. */
function isParallelogram(tris:Pt[][]){
 const key=(p:Pt)=>`${p[0].toFixed(3)},${p[1].toFixed(3)}`,edges=new Map<string,[Pt,Pt]>();
 for(const t of tris)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=[key(a),key(b)].sort().join('|');if(edges.has(k))edges.delete(k);else edges.set(k,[a,b]);}
 const left=[...edges.values()],path=[left[0][0],left[0][1]];left.shift();
 while(left.length){const end=key(path[path.length-1]),i=left.findIndex(e=>key(e[0])===end||key(e[1])===end);if(i<0)break;const [a,b]=left.splice(i,1)[0];path.push(key(a)===end?b:a);}
 if(left.length||new Set(path.map(key)).size!==path.length-1)return false;
 const ring=path.slice(0,-1),n=ring.length;
 const corners=ring.filter((p,i)=>{const a=ring[(i+n-1)%n],b=ring[(i+1)%n];return Math.abs((p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0]))>1e-3;});
 if(corners.length!==4)return false;
 const [a,b,c,d]=corners;return Math.hypot(a[0]+c[0]-b[0]-d[0],a[1]+c[1]-b[1]-d[1])<1e-3;
}

/** Sample shapes of a kind, as four corners, so a statement can be tried on each. */
function samples(kind:string):Pt[][]{
 const at=(d:number,r:number):Pt=>[r*Math.cos(d*Math.PI/180),r*Math.sin(d*Math.PI/180)],add=(a:Pt,b:Pt):Pt=>[a[0]+b[0],a[1]+b[1]];
 if(kind==='rhombus')return [40,70,90].map(d=>[[0,0],[5,0],add([5,0],at(d,5)),at(d,5)] as Pt[]);
 if(kind==='parallelogram')return [[40,3],[70,8],[90,4],[60,6]].map(([d,r])=>[[0,0],[6,0],add([6,0],at(d,r)),at(d,r)] as Pt[]);
 return [[[0,0],[9,0],[6,4],[2,4]],[[0,0],[9,0],[5,4],[0,4]],[[0,0],[10,0],[9,3],[4,3]]] as Pt[][];
}
function holds(t:string,p:Pt[]){
 const side=p.map((a,i)=>{const b=p[(i+1)%4];return [b[0]-a[0],b[1]-a[1]] as Pt;}),len=side.map(v=>Math.hypot(...v));
 const ang=p.map((_,i)=>{const u=side[i],v=side[(i+3)%4];return Math.acos(-(u[0]*v[0]+u[1]*v[1])/len[i]/len[(i+3)%4])*180/Math.PI;});
 const par=(i:number,j:number)=>Math.abs(side[i][0]*side[j][1]-side[i][1]*side[j][0])<1e-6,pairs=+par(0,2)+ +par(1,3),eq=(a:number,b:number)=>Math.abs(a-b)<1e-6;
 const sum=ang.reduce((x,y)=>x+y,0);
 if(/All four sides are equal/.test(t))return len.every(l=>eq(l,len[0]));
 if(/Opposite sides are equal/.test(t))return eq(len[0],len[2])&&eq(len[1],len[3]);
 if(/Opposite angles are equal/.test(t))return eq(ang[0],ang[2])&&eq(ang[1],ang[3]);
 if(/two pairs of parallel/.test(t))return pairs===2;
 if(/At least one pair/.test(t))return pairs>=1;
 if(/Only one pair/.test(t))return pairs===1;
 if(/add up to 360/.test(t))return eq(sum,360);
 if(/All four angles add up to 180/.test(t))return eq(sum,180);
 if(/right angles/.test(t))return ang.every(a=>eq(a,90));
 if(/All four angles are equal/.test(t))return ang.every(a=>eq(a,ang[0]));
 if(/add up to 180/.test(t))return par(0,2)?eq(ang[1]+ang[2],180)&&eq(ang[0]+ang[3],180):eq(ang[0]+ang[1],180);
 throw Error('unknown statement '+t);
}

const DIR:Record<string,Pt>={north:[0,1],south:[0,-1],east:[1,0],west:[-1,0]};
const checks:Record<string,Check>={
 'p5-grid-square-corner':q=>{const P=points(q),k=/twice/.test(q.context![0])?2:1,u=[P.B[0]-P.A[0],P.B[1]-P.A[1]];
  return one(L4.filter(n=>{const v=[P[n][0]-P.B[0],P[n][1]-P.B[1]];return u[0]*v[0]+u[1]*v[1]===0&&Math.abs(Math.hypot(v[0],v[1])-k*Math.hypot(u[0],u[1]))<1e-9;}));},
 'p5-doubling-backwards':q=>{const t=q.context!.join(' ');
  if(/bottom|cm long/.test(t)){const [n,L]=nums(q.context![1]),S=nums(q.prompt)[0];let len=L,day=n;while(len>S){len/=2;day--;}if(len!==S)throw Error('not reached');return day;}
  const n=nums(q.context![1])[0],part=/half/.test(q.prompt)?.5:/quarter/.test(q.prompt)?.25:/1\/8/.test(q.prompt)?.125:.0625;let c=1,day=n;while(c>part){c/=2;day--;}return day;},
 'p5-grid-walk':q=>{const P=points(q),t=q.context![1],moves=[...t.matchAll(/(\d+) steps? (north|south|east|west)/g)].map(x=>[Number(x[1]),DIR[x[2]]] as [number,Pt]);
  const walk=(p:Pt)=>moves.reduce((a,[n,d])=>[a[0]+n*d[0],a[1]+n*d[1]] as Pt,p),same=(a:Pt,b:Pt)=>a[0]===b[0]&&a[1]===b[1];
  return one(L4.filter(n=>/ended at E/.test(t)?same(walk(P[n]),P.E):same(walk(P.X),P[n])));},
 'p5-climb-and-slip':q=>{const t=q.context!.join(' ');
  if(/Each night/.test(t)){const [H,a,b]=nums(t);let h=0;for(let day=1;day<100;day++){h+=a;if(h>=H)return day;h-=b;}throw Error('never');}
  const [a,t1,b,t2]=nums(q.context![1]),T=nums(q.prompt)[0]*60;let h=0,time=0;for(;;){if(time+t1>T)break;time+=t1;h+=a;if(time+t2>T)break;time+=t2;h-=b;}
  if(time!==T)throw Error('stops in the middle of a round');return h;},
 'p5-count-parallelograms':q=>{const t=polys(q);let n=0;for(let mask=1;mask<1<<t.length;mask++){const set=t.filter((_,i)=>mask>>i&1);if(set.length%2===0&&isParallelogram(set))n++;}return n;},
 'p5-quadrilateral-statements':q=>{const kind=q.prompt.match(/every (\w+)/)![1],shapes=samples(kind);
  const good=q.context!.flatMap(c=>shapes.every(p=>holds(c.slice(3),p))?[c[0]]:[]);if(good.length!==2)throw Error('true statements: '+good.length);return `${good[0]} and ${good[1]}`;},
 'p5-cut-painted-cube':q=>{const t=q.context![0],d=nums(t.split(' is painted')[0]),[l,w,h]=/cube of edge/.test(t)?[d[0],d[0],d[0]]:d;const by=[0,0,0,0,0,0,0];
  for(let x=0;x<l;x++)for(let y=0;y<w;y++)for(let z=0;z<h;z++)by[+(x===0)+ +(x===l-1)+ +(y===0)+ +(y===w-1)+ +(z===0)+ +(z===h-1)]++;
  if(/no painted/.test(q.prompt))return by[0];if(/at least/.test(q.prompt))return l*w*h-by[0];return by[nums(q.prompt)[0]];},
 'p5-interleaved-patterns':q=>{const t=q.display!.split(', '),h=t.indexOf('?'),mine=t.filter((_,i)=>i%2===h%2),at=Math.floor(h/2),fits:number[]=[];
  for(let x=1;x<600;x++){const v=mine.map((y,i)=>i===at?x:Number(y)),d=v.slice(1).map((y,i)=>y-v[i]),dd=d.slice(1).map((y,i)=>y-d[i]);
   if(d.every(y=>y===d[0])||(v.length>4&&dd.every(y=>y===dd[0])))fits.push(x);}
  return one(fits);},
 'p5-weekly-cycle-target':q=>{const [c0,c1]=q.context!,money=c0.includes('$'),v=nums(c0),a=money?Math.round(v[0]*100):v[0],b=money?Math.round(v[1]*100):v[1];
  const target=money?Math.round(nums(q.prompt)[0]*100):nums(c1)[0],days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],first=days.findIndex(d=>c1.includes(`on a ${d}`));
  let total=0,n=0;while(total<target){total+=(first+n)%7<5?a:b;n++;}return n;},
};
export default checks;
