import type {Check,Seen} from './check';
import {nums} from './check';

type P=[number,number];
type Item={k:string;p?:P[];at?:P;t?:string;c?:P;fill?:string;dash?:boolean};
const pic=(q:Seen)=>q.picture as unknown as {label:string;items:Item[]};
const items=(q:Seen)=>pic(q).items;
const text=(q:Seen)=>(q.context??[]).join(' ');
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error('expected one answer, got '+JSON.stringify(a));return a[0];};
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const L=['A','B','C','D'];
const marks=(q:Seen)=>{const o:Record<string,P>={};for(const i of items(q))if(i.k==='text'&&i.t!.length===1)o[i.t!]=i.at!;return o;};
const sub=(a:P,b:P):P=>[a[0]-b[0],a[1]-b[1]];
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1],cross=(a:P,b:P)=>a[0]*b[1]-a[1]*b[0];
const len=(a:P)=>Math.hypot(a[0],a[1]);
const near=(a:number,b:number)=>Math.abs(a-b)<1e-6;

/** Compass bearing in degrees from north, or NaN if not a multiple of 45. */
const bearing=(to:P,from:P)=>{const d=sub(to,from),b=(Math.atan2(d[0],d[1])*180/Math.PI+360)%360;return near(b%45,0)||near(b%45,45)?Math.round(b)%360:NaN;};
const BEAR:Record<string,number>={north:0,'north-east':45,east:90,'south-east':135,south:180,'south-west':225,west:270,'north-west':315};

/** Unit shapes of each of the three figures, split by the nearest "Figure k" label. */
function figures(q:Seen):Item[][]{
 const labels=items(q).filter(i=>i.k==='text'&&/^Figure/.test(i.t!)).map(i=>i.at![0]),out:Item[][]=labels.map(()=>[]);
 for(const i of items(q))if(i.k==='poly'){const x=i.p!.reduce((a,p)=>a+p[0],0)/i.p!.length,d=labels.map(l=>Math.abs(l-x));out[d.indexOf(Math.min(...d))].push(i);}
 return out;
}
/** Carry a sequence on by finite differences. */
function extend(a:number[],n:number){const d=a[1]-a[0],e=a[2]-a[1]-d;let value=a[0],step=d;for(let k=1;k<n;k++){value+=step;step+=e;}return value;}
const findN=(f:(n:number)=>number,target:number)=>only(range(2000).map(i=>i+1).filter(n=>near(f(n),target)));

function compass(q:Seen){
 const at=marks(q),names=Object.keys(at),c=text(q);
 let m=q.prompt.match(/direction is (\w) from (\w)/);
 if(m)return only(Object.keys(BEAR).filter(d=>BEAR[d]===bearing(at[m![1]],at[m![2]])));
 m=q.prompt.match(/Which place is ([\w-]+) of (\w)\?/);
 if(m)return only(names.filter(n=>n!==m![2]&&bearing(at[n],at[m![2]])===BEAR[m![1]]));
 if(/statement/.test(q.prompt))return only(q.choices!.filter(s=>{const [,a,d,b]=s.match(/(\w) is ([\w-]+) of (\w)/)!;return bearing(at[a],at[b])===BEAR[d];}));
 const [,a,turn,way,b]=c.match(/facing (\w)\. After turning (\d+)° (\w+), \w+ is facing (\w)/)!;
 return only(names.filter(n=>n!==a&&n!==b&&(bearing(at[a],at[n])+(way==='clockwise'?1:-1)*Number(turn)+360)%360===bearing(at[b],at[n])));
}
function single(q:Seen){
 const c=figures(q).map(f=>f.length),f=(n:number)=>extend(c,n),p=q.prompt;
 if(/Which figure number/.test(p))return findN(f,nums(p)[0]);
 if(/more squares/.test(p)){const [a,b]=nums(p);return f(a)-f(b);}
 if(/smaller one/.test(p)){const d=nums(text(q)).pop()!;return findN(n=>f(n+1)-f(n),d);}
 const [a,b]=nums(p);
 return JSON.stringify([String(f(a)),String(f(b))]);
}
function colours(q:Seen){
 const figs=figures(q),grey=figs.map(f=>f.filter(i=>i.fill==='shade').length),white=figs.map(f=>f.filter(i=>i.fill==='paper').length);
 const g=(n:number)=>extend(grey,n),w=(n:number)=>extend(white,n),p=q.prompt,c=text(q);
 const pair=(n:number)=>JSON.stringify([String(g(n)),String(w(n))]);
 if(/^\(a\) How many grey squares are in Figure/.test(p))return pair(nums(p)[0]);
 if(/altogether/.test(p))return g(nums(p)[0])+w(nums(p)[0]);
 if(/that figure/.test(p))return pair(findN(n=>g(n)+w(n),nums(c)[0]));
 return findN(w,nums(c)[0]);
}
function views(q:Seen){
 const label=pic(q).label,solid=label.split(' Four flat')[0];
 const h=[...solid.matchAll(/(?:back|middle|front) row ([\d, ]+)/g)].map(m=>nums(m[1]));/* back row first */
 const W=h[0].length,D=h.length,total=h.flat().reduce((a,b)=>a+b,0);
 if(total!==nums(text(q))[0])throw Error('cube count');
 if(/more cubes/.test(q.prompt)){const [,l,w,t]=nums(text(q));let empty=0;for(let x=0;x<l;x++)for(let y=0;y<w;y++)for(let z=0;z<t;z++)if(!(z<h[y][x]))empty++;return empty;}
 const options=label.split('Four flat drawings. ')[1].replace(/\.$/,'').split('; ');
 if(/top view/.test(q.prompt)){const want=h.map(r=>r.map(v=>v>0?1:0).join(' '));return only(L.filter((_,i)=>[...options[i].matchAll(/row ([\d ]+)/g)].map(m=>m[1].trim()).join()===want.join()));}
 const want=/front view/.test(q.prompt)?range(W).map(x=>Math.max(...h.map(r=>r[x]))):range(D).map(k=>Math.max(...h[D-1-k]));
 return only(L.filter((_,i)=>nums(options[i]).join()===want.join()));
}
const area=(p:P[])=>Math.abs(p.reduce((a,q,i)=>a+cross(q,p[(i+1)%p.length]),0))/2;
function fill(q:Seen){
 const polys=items(q).filter(i=>i.k==='poly'),box=polys.find(i=>!i.fill)!,tiles=polys.filter(i=>i.fill);
 return (area(box.p!)-tiles.reduce((a,t)=>a+area(t.p!),0))/area(tiles[0].p!);
}
function tess(q:Seen){
 const shapes=items(q).filter(i=>i.k==='poly'||i.k==='circle');
 const works=(i:Item)=>{if(i.k==='circle')return false;const p=i.p!;if(p.length<5)return true;const corner=180-360/p.length;return near(360%corner,0);};
 const cannot=/cannot/.test(q.prompt);
 return only(L.filter((_,i)=>works(shapes[i])!==cannot));
}
function cellsOf(q:Seen){return items(q).filter(i=>i.k==='poly').map(i=>[Math.min(...i.p!.map(p=>p[0])),Math.min(...i.p!.map(p=>p[1]))] as P);}
function symmetry(q:Seen){
 const cells=cellsOf(q),key=(x:number,y:number)=>`${Math.round(x*10)},${Math.round(y*10)}`;
 if(/smallest number/.test(q.prompt)){
  const line=items(q).filter(i=>i.k==='line').pop()!.p!,flat=near(line[0][1],line[1][1]),have=new Set(cells.map(c=>key(...c)));
  return cells.filter(([x,y])=>!have.has(flat?key(x,5-y):key(5-x,y))).length;
 }
 const at=marks(q),count=L.map(name=>{
  const ox=Math.round(at[name][0]+.6),oy=at[name][1]-3.5,mine=cells.map(([x,y])=>[x-ox,y-oy] as P).filter(([x,y])=>x>-.5&&x<3.5&&y>-.5&&y<3.5),pts=mine.map(([x,y])=>[x-1.5,y-1.5] as P),have=new Set(pts.map(p=>key(...p)));
  // Reflect about lines through the centre at 0, 45, 90 and 135 degrees.
  return [0,45,90,135].filter(a=>{const t=2*a*Math.PI/180;return pts.every(([x,y])=>have.has(key(x*Math.cos(t)+y*Math.sin(t)+0,x*Math.sin(t)-y*Math.cos(t)+0).replace(/-0\b/g,'0')));}).length;
 });
 return only(L.filter((_,i)=>/no line/.test(q.prompt)?count[i]===0:/exactly 2/.test(q.prompt)?count[i]===2:count[i]>0));
}
const PQ=['P','Q','R','S'];
function trapezium(q:Seen){
 const at=marks(q),c=text(q),k=/half as long/.test(c)?.5:/twice/.test(c)?2:1.5,u=sub(at.B,at.A);
 if(/right-angled/.test(c)&&!near(dot(u,sub(at.D,at.A)),0))throw Error('no right angle');
 return only(PQ.filter(n=>{const v=sub(at[n],at.D);return near(cross(u,v),0)&&dot(u,v)>0&&near(len(v),k*len(u));}));
}
function parallelogram(q:Seen){
 const at=marks(q),askD=/should be D/.test(q.prompt);
 if(/rhombus/.test(text(q))&&!near(len(sub(at.B,at.A)),len(sub(at.D,at.A))))throw Error('not a rhombus');
 return only(PQ.filter(n=>{const [a,b,c,d]=askD?[at.A,at.B,at.C,at[n]]:[at.A,at.B,at[n],at.D];return near(a[0]+c[0],b[0]+d[0])&&near(a[1]+c[1],b[1]+d[1]);}));
}
function lines(q:Seen){
 const at=marks(q),c=text(q),u=sub(at.B,at.A);
 if(/twice/.test(c))return only(PQ.filter(n=>{const v=sub(at[n],at.C);return near(cross(u,v),0)&&near(len(v),2*len(u));}));
 if(/same length/.test(c))return only(PQ.filter(n=>{const v=sub(at[n],at.B);return near(dot(u,v),0)&&near(len(v),len(u));}));
 return only(PQ.filter(n=>near(dot(u,sub(at[n],at.C)),0)&&near(cross(u,sub(at[n],at.A)),0)));
}
function right(q:Seen){
 const at=marks(q),c=text(q),k=/twice/.test(c)?2:/half/.test(c)?.5:1,u=sub(at.E,at.F);
 return only(PQ.filter(n=>{const v=sub(at[n],at.F);return near(dot(u,v),0)&&near(len(v),k*len(u));}));
}
/** The eleven nets of a cube, written out, in every turn and flip. */
const ELEVEN:P[][]=(()=>{
 const rows=(...r:number[][]):P[]=>r.flatMap((xs,y)=>xs.map(x=>[x,y] as P)),mid=[0,1,2,3];
 return [...[[0,0],[0,1],[0,2],[0,3],[1,1],[1,2]].map(([a,b])=>rows([a],mid,[b])),...[1,2,3].map(j=>rows([0,1],[1,2,3],[j])),rows([0,1],[1,2],[2,3]),rows([0,1,2],[2,3,4])];
})();
const canon=(c:P[])=>{const all=range(8).map(t=>{const p=c.map(([x,y])=>{let a=x,b=y;if(t&4)a=-a;for(let i=0;i<(t&3);i++)[a,b]=[-b,a];return [a,b] as P;}),mx=Math.min(...p.map(v=>v[0])),my=Math.min(...p.map(v=>v[1]));return p.map(v=>`${v[0]-mx}.${v[1]-my}`).sort().join();});return all.sort()[0];};
const NETS=new Set(ELEVEN.map(canon));
const isNet=(c:P[])=>NETS.has(canon(c));
function nets(q:Seen){
 if(/sixth/.test(q.prompt)){
  const polys=items(q).filter(i=>i.k==='poly'),five=polys.filter(i=>!i.dash).map(i=>i.p![0]),at=marks(q);
  return only(L.filter(n=>isNet([...five,[at[n][0]-.5,at[n][1]-.5]])));
 }
 const label=pic(q).label,not=/not a net/.test(q.prompt);
 const figs=label.split('(across, up). ')[1].split(/\. (?=[B-D]:)/).map(part=>[...part.matchAll(/\((\d), (\d)\)/g)].map(m=>[Number(m[1]),Number(m[2])] as P));
 if(figs.length!==4||figs.some(f=>f.length!==6))throw Error('bad label');
 return only(L.filter((_,i)=>isNet(figs[i])!==not));
}
function cycles(q:Seen){
 const c=text(q),p=q.prompt;
 if(/bead/.test(p)){const [total,edge,w]=nums(c),colours=c.split('in this order: ')[1].replace(/\.$/,'').split(', ');let x=edge,i=0,last='';while(x+w<=total-edge){last=colours[i++%colours.length];x+=w;}return last;}
 if(/column/.test(p)){const t=q.picture as unknown as {head:string[];rows:string[][]},cols=t.head.length-1,n=nums(p)[0],where=(k:number)=>{for(const r of t.rows){const i=r.indexOf(String(k),1);if(i>0)return i;}throw Error('missing');};return t.head[where((n-1)%(2*cols)+1)].replace('Column ','');}
 if(/copies/.test(p)){const [n,b]=nums(p);let d=1;for(let i=0;i<n;i++)d=d*b%10;return d;}
 const shown=q.context![0].split('letters are: ')[1].trim().split(' ').filter(s=>s.length===1),size=nums(c)[0];
 if(!shown.every((s,i)=>s===shown[i%size]))throw Error('block');
 if(/position/.test(p))return shown[(nums(p)[0]-1)%size];
 const [,rare,times]=c.match(/The letter (\w) appears (\d+) times/)!,often=p.match(/letter (\w)/)![1];
 let seen=0,other=0;for(let i=0;seen<Number(times);i++){const l=shown[i%size];if(l===rare)seen++;if(l===often)other++;}
 return other;
}
function units(q:Seen){
 const figs=figures(q),n=nums(q.prompt)[0],c=text(q);
 if(/height of Figure/.test(q.prompt)){
  const tall=figs.map(f=>{const y=f.flatMap(i=>i.p!.map(p=>p[1]));return Math.max(...y)-Math.min(...y);}),h1=nums(c.split('Figure 1 is')[1])[0];
  return extend(tall,n)*h1/tall[0];
 }
 const count=extend(figs.map(f=>f.length),n),[a,b]=nums(c);
 return /square/.test(c)?count*a*a:count*a*b/2;
}
function cuboid(q:Seen){
 const [base,face]=nums(text(q)),side=only(range(100).filter(s=>s*s===base)),h=face/side;
 return /volume/.test(q.prompt)?base*h:h;
}
function coins(q:Seen){
 const c=text(q),value=(s:string)=>s==='one-dollar'?100:Number(s.replace('-cent',''));
 const [,s,b,a1,a2]=c.match(/only (\S+) and (\S+) coins in the ratio (\d+) : (\d+)/)!,t=Number(c.match(/took out (\d+)/)![1]),[,p,r]=c.match(/became (\d+) : (\d+)/)!,small=value(s),big=value(b),back=t*small/big;
 return only(range(2000).map(k=>k+1).filter(k=>Number(a1)*k>t&&(Number(a1)*k-t)*Number(r)===(Number(a2)*k+back)*Number(p)).map(k=>k*(Number(a1)*small+Number(a2)*big)/100));
}
function savings(q:Seen){
 const c=text(q),pc=Number(c.match(/saves (\d+)%/)![1]),[,num,den]=c.match(/saves (\d+)\/(\d+) more/)!,f=Number(num)/Number(den);
 if(/ratio/.test(q.prompt))return only(q.choices!.filter(s=>{const [x,y,z]=nums(s);return near(x/z,pc/100)&&near(y/z,1+f);}));
 const t=Number(c.match(/saves \$(\d+(?:\.\d+)?)/)![1]);
 return t*(1+f)-t*pc/100;
}
const checks:Record<string,Check>={
 'p6-compass-directions':compass,'p6-pattern-single-count':single,'p6-cube-views':views,'p6-pattern-two-colours':colours,
 'p6-tessellation-fill':fill,'p6-tessellating-shapes':tess,'p6-symmetry-axes':symmetry,'p6-trapezium-corner':trapezium,
 'p6-parallelogram-corner':parallelogram,'p6-parallel-perpendicular':lines,'p6-cycle-position':cycles,'p6-right-triangle-corner':right,
 'p6-cube-nets':nets,'p6-repeated-units':units,'p6-cuboid-shaded-face':cuboid,'p6-coin-exchange-ratio':coins,'p6-percent-more-savings':savings,
};
export default checks;
