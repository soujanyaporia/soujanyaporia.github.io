import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,FigurePicture,Pt} from './figure';

const items=(q:Seen)=>(q.picture as FigurePicture).items;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const one=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const polys=(q:Seen)=>items(q).flatMap(i=>i.k==='poly'?[i]:[]);
const texts=(q:Seen)=>items(q).flatMap(i=>i.k==='text'?[i]:[]);
const box=(p:Pt[])=>{const x=p.map(a=>a[0]),y=p.map(a=>a[1]);return {x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)};};

/** The smallest repeat that agrees with everything shown decides the gap. */
function period<T>(row:(T|null)[]):T{
 for(let p=1;p<row.length;p++){
  const unit:(T|undefined)[]=[];let ok=true;
  row.forEach((v,i)=>{if(v===null)return;if(unit[i%p]===undefined)unit[i%p]=v;else if(unit[i%p]!==v)ok=false;});
  if(ok){const v=unit[row.indexOf(null)%p];if(v===undefined)throw Error('gap not covered');return v;}
 }
 throw Error('no pattern');
}
function shapeRow(q:Seen){
 const list=items(q).map(i=>{
  if(i.k==='text')return {x:i.at[0],name:null as string|null,dark:false,w:0};
  if(i.k==='circle')return {x:i.c[0],name:'circle',dark:i.fill==='shade',w:2*i.r};
  if(i.k!=='poly')throw Error('item');const b=box(i.p),name=i.p.length===3?'triangle':i.p.every(p=>p[0]===b.x0||p[0]===b.x1)?'square':'diamond';
  return {x:(b.x0+b.x1)/2,name,dark:i.fill==='shade',w:b.x1-b.x0};
 }).sort((a,b)=>a.x-b.x);
 const shade=list.some(s=>s.dark),size=new Set(list.filter(s=>s.name).map(s=>s.w)).size>1;
 return period(list.map(s=>s.name===null?null:`${size?(s.w<6?'small ':'big '):shade?(s.dark?'shaded ':'white '):''}${s.name}`));
}
function frames(q:Seen){
 const all=items(q),big=all.flatMap(i=>i.k==='poly'&&box(i.p).x1-box(i.p).x0===10?[{...box(i.p),dash:!!i.dash}]:[]);
 const look=(f:{x0:number;y0:number})=>{
  const shade=all.flatMap(i=>i.k==='poly'&&i.fill==='shade'?[box(i.p)]:[]).filter(b=>b.x0>=f.x0&&b.x1<=f.x0+10&&b.y0>=f.y0&&b.y1<=f.y0+10);
  if(shade.length){const dx=shade[0].x0-f.x0,dy=shade[0].y0-f.y0;return {turn:dy>0?(dx>0?1:0):(dx>0?2:3),dots:0};}
  return {turn:-1,dots:all.filter(i=>i.k==='dot'&&i.at[0]>f.x0&&i.at[0]<f.x0+10&&i.at[1]>f.y0&&i.at[1]<f.y0+10).length};
 };
 const top=Math.max(...big.map(b=>b.y0)),row=big.filter(b=>b.y0===top).sort((a,b)=>a.x0-b.x0),options=big.filter(b=>b.y0!==top).sort((a,b)=>a.x0-b.x0);
 const seen=row.map((f,i)=>({i,f,v:f.dash?null:look(f)})),rotating=seen.some(s=>s.v&&s.v.turn>=0);
 const fits=options.map((o,n)=>({o:look(o),n})).filter(({o})=>{
  const vals=seen.map(s=>s.v?(rotating?s.v.turn:s.v.dots):(rotating?o.turn:o.dots));
  const d=vals.slice(1).map((v,i)=>rotating?(v-vals[i]+4)%4:v-vals[i]);
  return d.every(x=>x===d[0])&&d[0]!==0;
 });
 return 'ABCD'[one(fits).n];
}
/** Reads each drawn clock from its hands. */
function clocks(q:Seen){
 const all=items(q);
 return all.flatMap(i=>i.k==='circle'?[i]:[]).map(face=>{
  const near=(p:Pt)=>Math.hypot(p[0]-face.c[0],p[1]-face.c[1])<=face.r;
  const turn=(p:Pt)=>((90-Math.atan2(p[1]-face.c[1],p[0]-face.c[0])*180/Math.PI)%360+360)%360;
  const long=all.find(i=>i.k==='line'&&i.arrow&&near(i.p[0])&&near(i.p[1])),short=all.find(i=>i.k==='poly'&&i.p.every(near));
  const letter=all.find(i=>i.k==='text'&&i.big&&Math.hypot(i.at[0]-face.c[0],i.at[1]-face.c[1])<18);
  return {letter:letter&&letter.k==='text'?letter.t:'',minute:long&&long.k==='line'?Math.round(turn(long.p[1])/6)%60:null,hour:short&&short.k==='poly'?turn(short.p[1]):null};
 });
}
const shows=(c:{minute:number|null;hour:number|null},h:number,m:number)=>c.minute===m&&Math.abs(c.hour!-((h%12)*30+m/2))<1;
const clockAt=(q:Seen,h:number,m:number)=>one(clocks(q).filter(c=>shows(c,h,m))).letter;
/** Level in steps, and litres per step, measured from the drawing. */
function tank(q:Seen){
 const marks=texts(q).map(t=>({y:t.at[1],v:nums(t.t)[0]})),perUnit=(marks[1].v-marks[0].v)/(marks[1].y-marks[0].y);
 const read=(y:number)=>Math.round((marks[0].v+(y-marks[0].y)*perUnit)*1000)/1000;
 return polys(q).map(p=>({fill:p.fill,low:read(box(p.p).y0),top:read(box(p.p).y1)}));
}
/** Paints the lines of one drawing on a grid and names every closed part. */
function parts(lines:FigureItem[]){
 const pts:Pt[]=[],segs:[Pt,Pt][]=[];
 for(const i of lines){
  let p:Pt[]=[];
  if(i.k==='line')p=i.p;
  else if(i.k==='circle'||i.k==='arc'){const from=i.k==='arc'?i.from:0,to=i.k==='arc'?i.to:360;p=Array.from({length:181},(_,k)=>{const a=(from+(to-from)*k/180)*Math.PI/180;return [i.c[0]+i.r*Math.cos(a),i.c[1]+i.r*Math.sin(a)] as Pt;});}
  for(let k=1;k<p.length;k++){segs.push([p[k-1],p[k]]);pts.push(p[k-1],p[k]);}
 }
 const b=box(pts),step=Math.max(b.x1-b.x0,b.y1-b.y0)/240,W=Math.ceil((b.x1-b.x0)/step)+5,H=Math.ceil((b.y1-b.y0)/step)+5,g=new Int32Array(W*H);
 for(const [a,c] of segs){const n=Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/step*3)+1;for(let k=0;k<=n;k++){const x=Math.round((a[0]+(c[0]-a[0])*k/n-b.x0)/step)+2,y=Math.round((a[1]+(c[1]-a[1])*k/n-b.y0)/step)+2;for(const [dx,dy] of [[0,0],[1,0],[0,1],[1,1]])g[(y+dy)*W+x+dx]=-1;}}
 const found:string[]=[];let id=0;
 for(let s=0;s<W*H;s++){
  if(g[s])continue;const stack=[s];g[s]=++id;let area=0,edge=false,x0=W,x1=0,y0=H,y1=0;
  while(stack.length){const c=stack.pop()!,x=c%W,y=(c-x)/W;area++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(x===0||y===0||x===W-1||y===H-1)edge=true;
   for(const n of [x>0?c-1:-1,x<W-1?c+1:-1,c-W,c+W])if(n>=0&&n<W*H&&!g[n]){g[n]=id;stack.push(n);}}
  if(edge||area<60)continue;
  const w=x1-x0+1,h=y1-y0+1,fill=area/(w*h),ratio=Math.max(w,h)/Math.min(w,h);
  found.push(fill>.9?(ratio<1.08?'square':'rectangle'):fill>.7?(ratio<1.12?'quarter':ratio>1.8&&ratio<2.2?'semicircle':'other'):fill>.42&&fill<.56?'triangle':'other');
 }
 return found.sort().join();
}
function partition(q:Seen){
 const letters=texts(q).sort((a,b)=>a.at[0]-b.at[0]),all=items(q).filter(i=>i.k!=='text');
 const mid=(i:FigureItem)=>i.k==='line'?(i.p[0][0]+i.p[1][0])/2:i.k==='arc'||i.k==='circle'?i.c[0]:0;
 const want=/quarter circles/.test(q.prompt)?['quarter','quarter','quarter','quarter']:/4 triangles/.test(q.prompt)?['square','triangle','triangle','triangle','triangle']:['semicircle','square','triangle'];
 const found=letters.map((_,n)=>parts(all.filter(i=>letters.reduce((best,o,k)=>Math.abs(mid(i)-o.at[0])<Math.abs(mid(i)-letters[best].at[0])?k:best,0)===n)));
 return one(letters.filter((_,n)=>found[n]===want.join())).t;
}
function beakers(q:Seen){
 const list=polys(q).map(p=>box(p.p)).sort((a,b)=>a.x0-b.x0).map((b,i)=>({l:'ABCD'[i],h:b.y1-b.y0}));
 if(new Set(list.map(a=>a.h)).size!==4)throw Error('tie');
 const up=[...list].sort((a,b)=>a.h-b.h);
 if(/Arrange/.test(q.prompt))return (/from the most/.test(q.prompt)?up.reverse():up).map(a=>a.l).join(', ');
 if(/least/.test(q.prompt))return up[0].l;
 const ref=list.find(a=>a.l===q.prompt.match(/than beaker (\w)/)![1])!;
 return one(list.filter(a=>a.h>ref.h)).l;
}
const count=(limit:number,ok:(n:number)=>boolean)=>one(Array.from({length:limit+1},(_,i)=>i).filter(ok));

const checks:Record<string,Check>={
 'p2-pattern-gap':shapeRow,
 'p2-pattern-figure':frames,
 'p2-clock-both-hands':q=>{const [h,m]=q.prompt.match(/(\d+)\.(\d+)/)!.slice(1).map(Number);return clockAt(q,h,m);},
 'p2-clock-missing-hand':q=>{
  const [h,m]=ctx(q).match(/(\d+)\.(\d+)/)!.slice(1).map(Number),c=clocks(q)[0];
  if(/hour hand point/.test(q.prompt)){if(c.minute!==m)throw Error('minute');const a=((h%12)*30+m/2)/30,low=Math.floor(a)||12;return Number.isInteger(a)?`at ${low}`:`between ${low} and ${low%12+1}`;}
  if(Math.abs(c.hour!-((h%12)*30+m/2))>1)throw Error('hour');
  return count(11,n=>n*5===m%60);
 },
 'p2-clock-later':q=>{const [h,m]=ctx(q).match(/(\d+)\.(\d+)/)!.slice(1).map(Number),add=/hours/.test(q.prompt)?nums(q.prompt)[0]*60:30;let t=h*60+m;for(let i=0;i<add;i++)t++;return clockAt(q,Math.floor(t/60)%12,t%60);},
 'p2-volume-scale':q=>tank(q)[0].top,
 'p2-volume-layer':q=>{const blue=tank(q).find(p=>p.fill==='c')!;return blue.top-blue.low;},
 'p2-volume-one-container':q=>{const k=polys(q).length,side=items(q).find(i=>i.k==='side') as {t:string},total=nums(side.t)[0];return count(total,n=>n*k===total);},
 'p2-groups-sentence':q=>{
  const g=polys(q).length,all=items(q).filter(i=>i.k==='circle').length,each=all/g,thing=q.prompt;
  if(/total/.test(thing))return `${g} × ${each} = ${all}`;
  return /in each box\?/.test(thing)?`${all} ÷ ${g} = ${each}`:`${all} ÷ ${each} = ${g}`;
 },
 'p2-volume-compare':beakers,
 'p2-partition-shapes':partition,
 'p2-volume-difference':q=>{const [a,x,y]=nums(ctx(q));const b=count(200,n=>n-a===x);if(/in the two/.test(q.prompt))return a+b;if(/ C altogether/.test(q.prompt))return b+count(200,n=>b-n===y);return b;},
 'p2-graph-draw-rows':q=>{
  const [key,extra]=nums(ctx(q)),label=texts(q).find(t=>t.at[0]<0)!,first=items(q).filter(i=>i.k==='circle'&&i.c[1]===label.at[1]).length,ref=first*key;
  const things=/times as many/.test(ctx(q))?ref*extra:/fewer/.test(ctx(q))?ref-extra:ref+extra;
  return count(100,n=>n*key===things)*(/altogether/.test(q.prompt)?2:1);
 },
 'p2-missing-digit':q=>count(9,d=>{const [l,r]=q.display!.replace(/■/g,String(d)).replace('−','-').split('='),[a,op,b]=l.trim().split(' ');return (op==='+'?+a + +b:+a - +b)===+r;}),
 'p2-volume-before-after':q=>{const n=nums(ctx(q));if(/in the end/.test(q.prompt)){let w=n[0];w-=n[1];w+=n[2];return w;}if(/bottles/.test(ctx(q))){let w=0;for(let i=0;i<n[0];i++)w+=n[1];return w-n[2];}return n[0]+n[1]-n[2];},
 'p2-volume-scaled':q=>{
  const n=nums(ctx(q));
  if(/altogether/.test(q.prompt)){let w=n[0];for(let i=0;i<n[1];i++)w+=n[0];return w;}
  if(/full\?/.test(q.prompt))return count(200,w=>w/2===n[0]);
  let w=0;for(let i=0;i<n[1];i++)w+=n[0];if(polys(q).length-1!==n[1])throw Error('jugs');return w;
 },
 'p2-volume-equivalent':q=>{
  const n=nums(ctx(q));
  if(/tank/.test(q.prompt)){let w=0;for(let p=0;p<n[2];p++)for(let k=0;k<n[1];k++)w+=n[0];return w;}
  if(/one bucket/.test(q.prompt))return count(200,b=>b*n[2]*n[1]===n[0]);
  return polys(q).filter(p=>p.fill==='c').length*n[0];
 },
 'p2-volume-top-up':q=>{
  if(/bottles/.test(q.prompt)){const [per,have,need]=nums(ctx(q));return count(50,n=>(have+n)*per===need);}
  return nums(q.prompt)[0]-tank(q)[0].top;
 },
 'p2-missing-boxes':q=>{
  const [first,second]=q.display!.split(',').map(s=>s.trim()),value=(s:string)=>{const [a,op,b]=s.split(' ');return op==='+'?+a + +b:op==='−'?+a - +b:op==='×'?+a * +b:+a / +b;};
  const holds=(s:string,x:number,y:number)=>{const [l,r]=s.replace(/□/g,String(x)).replace(/△/g,String(y)).split(' = ');return value(l)===Number(r);};
  const x=count(1000,n=>holds(first,n,0)||(first.endsWith('□')&&value(first.split(' = ')[0])===n));
  const y=count(1000,n=>holds(second,x,n)||(second.endsWith('△')&&value(second.split(' = ')[0].replace('□',String(x)))===n));
  return JSON.stringify([String(x),String(y)]);
 },
 'p2-rate-weekdays':q=>{
  const r=nums(ctx(q))[0],days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],m=ctx(q).match(/first day is (\w+)\..*last day is (\w+)\./);
  let total=0,on=!m;for(const d of days){if(m&&d===m[1])on=true;if(on)total+=r;if(m&&d===m[2])on=false;}return total;
 },
 'p2-lines-and-curves':q=>JSON.stringify([String(items(q).filter(i=>i.k==='line').length),String(items(q).filter(i=>i.k==='arc').length)]),
 'p2-count-shapes':q=>JSON.stringify([String(polys(q).filter(p=>p.p.length===3).length),String(items(q).filter(i=>i.k==='circle').length)]),
};
export default checks;
