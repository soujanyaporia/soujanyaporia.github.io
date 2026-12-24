import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,FigurePicture,Pt} from './figure';

const items=(q:Seen)=>(q.picture as FigurePicture).items;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const texts=(q:Seen)=>items(q).filter((i):i is Extract<FigureItem,{k:'text'}>=>i.k==='text');
const circles=(q:Seen)=>items(q).filter((i):i is Extract<FigureItem,{k:'circle'}>=>i.k==='circle');
const near=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const DIR:Record<string,[number,number]>={east:[1,0],west:[-1,0],north:[0,1],south:[0,-1]};
const moves=(t:string)=>[...t.matchAll(/(\d+) squares? (east|west|north|south)/g)].map(x=>({n:Number(x[1]),d:DIR[x[2]]}));
const one=<T,>(l:T[])=>{if(l.length!==1)throw Error(`${l.length} answers`);return l[0];};

const checks:Record<string,Check>={
 'p6-hidden-cube-faces':q=>{
  const t=ctx(q),room=/corner/.test(t),cubes:[number,number,number][]=[];
  if((q.picture as {type:string}).type==='table'){
   const sizes=(q.picture as {rows:string[][]}).rows.map(r=>nums(r[1])[0]);
   sizes.forEach((s,z)=>{for(let x=0;x<s;x++)for(let y=0;y<s;y++)cubes.push([x,y,z]);});
  }else nums(q.context![0]).forEach((h,x)=>{for(let z=0;z<h;z++)cubes.push([x,0,z]);});
  const has=new Set(cubes.map(c=>c.join()));let faces=0;
  for(const [x,y,z] of cubes)for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
   const nx=x+dx,ny=y+dy,nz=z+dz;if(has.has([nx,ny,nz].join())||(room&&(nx<0||ny<0||nz<0)))faces++;}
  return faces;
 },
 'p6-cuboid-net-fits':q=>{
  const faces=texts(q).map(x=>x.t.split(' × ').map(Number).sort((a,b)=>a-b)),key=(f:number[])=>f.join('x');
  if(faces.length!==6)throw Error('six faces');
  const pool=[...new Set(faces.flat())],want=faces.map(key).sort().join();
  for(const x of pool)for(const y of pool)for(const z of pool){
   const need=[[x,y],[x,z],[y,z]].map(p=>p.sort((a,b)=>a-b)).flatMap(p=>[key(p),key(p)]).sort().join();
   if(need===want)return 'Yes';}
  return 'No';
 },
 'p6-grid-moves-back':q=>{
  const t=texts(q),at=(s:string)=>{const f=t.find(x=>x.t===s);return f?[f.at[0]+.5,f.at[1]+.5]:null;},star=at('★')!;
  if(q.choices){
   const s=at('S')!,hit=q.choices.filter(c=>{let [x,y]=s;for(const {n,d} of moves(c)){x+=n*d[0];y+=n*d[1];}return near(x,star[0])&&near(y,star[1]);});
   return one(hit);
  }
  let [x,y]=star;for(const {n,d} of moves(ctx(q)).reverse()){x-=n*d[0];y-=n*d[1];}
  return JSON.stringify([String(x),String(y)]);
 },
 'p6-circle-size-ratios':q=>{
  const t=ctx(q),c=circles(q);let answer:number,seen:number;
  if(/three circles/.test(t)){const L=nums((items(q).find(i=>i.k==='side') as Extract<FigureItem,{k:'side'}>).t)[0],a=L/7,ask=q.prompt.match(/circle (A|B)\?/)![1];answer=ask==='A'?a:2*a;seen=2*c[ask==='A'?0:1].r;}
  else if(/times the radius/.test(t)){const [D,k]=nums(t);answer=2*D/k;seen=2*Math.min(...c.map(x=>x.r));}
  else{const [L]=nums(t.split('.')[0]),[p,q2]=nums(t.split('.').slice(1).join('.'));answer=p*L/(2*(p+q2));seen=Math.min(...c.map(x=>x.r));}
  if(!near(answer,seen))throw Error(`drawing ${seen} v words ${answer}`);
  return answer;
 },
 'p6-count-line-pairs':q=>{
  const ls=items(q).filter((i):i is Extract<FigureItem,{k:'line'}>=>i.k==='line'&&!i.thin).map(i=>i.p),vec=(l:Pt[]):Pt=>[l[1][0]-l[0][0],l[1][1]-l[0][1]];
  let par=0,perp=0;
  for(let i=0;i<ls.length;i++)for(let j=i+1;j<ls.length;j++){const a=vec(ls[i]),b=vec(ls[j]),cross=a[0]*b[1]-a[1]*b[0],dot=a[0]*b[0]+a[1]*b[1],n=Math.hypot(...a)*Math.hypot(...b);
   if(Math.abs(cross)<1e-6*n)par++;else if(Math.abs(dot)<1e-6*n)perp++;}
  return /perpendicular/.test(q.prompt)?JSON.stringify([String(par),String(perp)]):par;
 },
 'p6-growing-triangle-area':q=>{
  const tri=items(q).filter((i):i is Extract<FigureItem,{k:'poly'}>=>i.k==='poly'&&i.fill==='shade').map(i=>({c:i.p[1][0]-i.p[0][0],r:i.p[2][1]}));
  const dr=tri[1].r-tri[0].r,dc=tri[1].c-tri[0].c;
  if(tri[2].r-tri[1].r!==dr||tri[2].c-tri[1].c!==dc)throw Error('not linear');
  const area=(n:number)=>(tri[0].r+(n-1)*dr)*(tri[0].c+(n-1)*dc)/2,[k,X]=nums(q.prompt);
  let found=0;for(let n=1;n<=300;n++)if(near(area(n),X)){if(found)throw Error('twice');found=n;}
  return JSON.stringify([String(area(k)),String(found)]);
 },
 'p6-repeat-open-ends':q=>{
  const unit=(q.picture as {rows:string[][]}).rows[0].slice(1),k=unit.length,names=[...new Set(unit)];
  const of=(plural:string)=>one(names.filter(n=>plural.startsWith(n.slice(0,Math.max(1,n.length-1)))));
  const [,plural]=ctx(q).match(/exactly \d+ (.+)\./)!,Y=of(plural),h=nums(ctx(q).split('exactly')[1])[0];
  const ribbon=Array.from({length:60*k},(_,i)=>unit[i%k]),stars=new Set<number>();let bestItems=0,best=0;
  const a=q.prompt.match(/greatest possible number of (.+) in the piece/),X=a&&a[1]!=='items'?of(a[1]):'';
  for(let st=0;st<k;st++)for(let en=st+1;en<=st+(h+2)*k;en++){const piece=ribbon.slice(st,en),y=piece.filter(x=>x===Y).length;if(y!==h)continue;
   stars.add(piece.length-y);bestItems=Math.max(bestItems,piece.length);if(X)best=Math.max(best,piece.filter(x=>x===X).length);}
  if(/different numbers/.test(q.prompt))return stars.size;
  return /every item/.test(q.prompt)?bestItems:best;
 },
};
export default checks;
