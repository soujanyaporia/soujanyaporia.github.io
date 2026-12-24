import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,FigurePicture,Pt,TablePicture} from './figure';

const all=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const fig=(q:Seen)=>q.picture as FigurePicture;
const only=<T,>(list:T[]):T=>{const u=[...new Set(list)];if(u.length!==1)throw Error('answers: '+u.join(' | '));return u[0];};
const range=(n:number,from=1)=>Array.from({length:n},(_,i)=>i+from);
const nat=(t:string)=>nums(t)[0];
const num=(t:string,re:RegExp)=>Number(t.replace(/,/g,'').match(re)![1]);
const hcf=(a:number,b:number):number=>b?hcf(b,a%b):a;
/** Every fraction and mixed number in the text, in 360ths. */
const amounts=(t:string)=>[...t.matchAll(/(?:(\d+) )?(\d+)\/(\d+)/g)].map(x=>Number(x[1]??0)*360+Number(x[2])*360/Number(x[3]));
const asMixed=(u:number)=>{const g=hcf(u%360,360),w=Math.floor(u/360),n=(u%360)/g,d=360/g;return !n?String(w):w?`${w} ${n}/${d}`:`${n}/${d}`;};
type Poly=Extract<FigureItem,{k:'poly'}>;
const polys=(q:Seen)=>fig(q).items.filter((i):i is Poly=>i.k==='poly');
const areaOf=(p:Pt[])=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0))/2;
const length=(a:Pt,b:Pt)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
/** Reads the unknown from the to-scale drawing, after making sure every labelled side agrees with it. */
const measure=(q:Seen)=>{const sides=fig(q).items.filter((i):i is Extract<FigureItem,{k:'side'}>=>i.k==='side');for(const s of sides)if(s.t!=='?'&&Math.abs(nat(s.t)-length(s.a,s.b))>1e-9)throw Error('not to scale '+s.t);const u=sides.find(s=>s.t==='?')!;return length(u.a,u.b);};
/** Outline of squares and rectangles with whole-number corners: unit edges that belong to one shape only. */
const outline=(shapes:Poly[])=>{const seen=new Map<string,number>();for(const s of shapes){const xs=s.p.map(p=>p[0]),ys=s.p.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const add=(k:string)=>seen.set(k,(seen.get(k)??0)+1);for(let x=x0;x<x1;x++){add(`h${x},${y0}`);add(`h${x},${y1}`);}for(let y=y0;y<y1;y++){add(`v${x0},${y}`);add(`v${x1},${y}`);}}return [...seen.values()].filter(n=>n===1).length;};
/** The size of one breadth when the drawn outline has the stated perimeter. */
const unit=(q:Seen,P:number)=>P/outline(polys(q));
const metres=(t:string)=>[...t.matchAll(/(\d+\.\d\d) m\b/g)].map(x=>Math.round(Number(x[1])*100));

const checks:Record<string,Check>={
 'p4-fraction-mixed-sum':q=>{
  const t=all(q),u=amounts(t);
  if(/decimal/.test(t))return Math.round((u[0]+u[1])/360*1000)/1000;
  if(/sum of/.test(t))return asMixed(u[0]+u[1]);
  const whole=[...t.matchAll(/bought (\d+\/\d+|\d+ \d+\/\d+) kg/g)].map(x=>amounts(x[1])[0]??0);return asMixed(whole.reduce((a,b)=>a+b,0));
 },
 'p4-rectangle-fence-cost':q=>{
  const t=all(q),round=(l:number,b:number)=>{let d=0;for(const side of [l,b,l,b])d+=side;return d;};
  if(/path/.test(t)){const [,L,B,w,p]=['',num(t,/(\d+) m long/),num(t,/(\d+) m wide\. A path/),num(t,/path (\d+) m wide/),num(t,/\$(\d+)/)] as const;return round(L-w-w,B-w-w)*p;}
  if(/garden .*long/.test(t))return round(num(t,/(\d+) m long/),num(t,/(\d+) m wide/))*num(t,/\$(\d+)/);
  const area=num(t,/area of (\d+)/),side=/field/.test(t)?num(t,/It is (\d+) m wide/):num(t,/length is (\d+) m/),other=only(range(area).filter(x=>x*side===area));
  return round(side,other)*(/field/.test(t)?1:num(t,/\$(\d+)/));
 },
 'p4-rectangle-square-lengths':q=>measure(q),
 'p4-fraction-linked-amounts':q=>{
  const u=amounts(all(q));
  if(/ribbon/.test(q.prompt))return asMixed(u[0]+u[1]);
  return asMixed(only(range(20*360).filter(b=>b+u[1]===u[0]))+u[2]);
 },
 'p4-counts-in-ratio-value':q=>{
  const t=all(q);
  if(/child tickets/.test(t)){const rows=(q.picture as TablePicture).rows,c=nat(rows[0][1]),a=nat(rows[1][1]),k=/twice the number/.test(t)?2:num(t,/(\d+) times the number/),total=num(t,/\$([\d,]+)/);return k*only(range(500).filter(n=>n*a+k*n*c===total));}
  if(/in a box/.test(t)){const worth=num(t,/worth \$(\d+)/),[,x,y]=t.match(/(\d+)\/(\d+) of/)!.map(Number),five=worth/5,two=only(range(500).filter(n=>n*x===five*y));return worth+2*two;}
  const total=num(t,/exactly \$([\d,]+)/),[big,small]=t.match(/only \$(\d+) and \$(\d+)/)!.slice(1).map(Number),k=/twice/.test(t)?2:3;return only(range(500).filter(n=>n*small+k*n*big===total));
 },
 'p4-area-with-cutouts':q=>{
  const t=all(q),price=/\$/.test(t)?num(t,/\$(\d+)/):1;
  if(q.picture){const [whole,...holes]=polys(q);for(const s of fig(q).items)if(s.k==='side'&&Math.abs(nat(s.t)-length(s.a,s.b))>1e-9)throw Error('scale');return Math.round((areaOf(whole.p)-holes.reduce((a,h)=>a+areaOf(h.p),0))*price);}
  const [W,H,n,a,b]=nums(t);let painted=0;for(let x=0;x<W;x++)for(let y=0;y<H;y++)if(!(y<b&&x<n*a))painted++;return painted*price;
 },
 'p4-joined-rectangles-side':q=>{
  const t=all(q),P=num(t,/perimeter of the figure is (\d+)/);
  if(/square/.test(q.context![0])){const s=num(t,/sides of (\d+)/);return only(range(100).filter(w=>outline([{k:'poly',p:[[0,0],[w,0],[w,s],[0,s]]},{k:'poly',p:[[w,0],[w+s,0],[w+s,s],[w,s]]},{k:'poly',p:[[w+s,0],[2*w+s,0],[2*w+s,s],[w+s,s]]}])===P));}
  const u=unit(q,P),p=polys(q)[0].p,a=length(p[0],p[1])*u,b=length(p[1],p[2])*u;return /area/.test(q.prompt)?a*b:Math.max(a,b);
 },
 'p4-equal-square-tiles':q=>{
  const t=all(q);
  if(/Figure \d/.test(q.prompt)){const k=num(q.prompt,/Figure (\d+)/),s=num(t,/side (\d+)/),xs=polys(q).map(p=>p.p[0][0]),cols=[...new Set(xs)].sort((x,y)=>x-y),count:number[]=[];cols.forEach((x,i)=>{if(!i||x-cols[i-1]>1.5)count.push(0);count[count.length-1]+=xs.filter(v=>v===x).length;});let n=count[0];for(let f=1;f<k;f++)n+=count[1]-count[0];if(count[2]-count[1]!==count[1]-count[0])throw Error('pattern');return n*s*s;}
  const n=polys(q).length;if(n!==num(t,/of (\d+) identical/))throw Error('count');
  if(/Its area/.test(t)){const area=num(t,/area is (\d+)/);return only(range(100).filter(s=>s*s*n===area));}
  const s=num(t,/side (\d+)/);return polys(q).reduce(a=>a+s*s,0);
 },
 'p4-equal-number-of-two-items':q=>{
  const t=all(q),total=num(t,/(?:spent|s cost) \$([\d,]+)/);
  if(/What is the cost/.test(q.prompt)){const n=num(t,/^(\d+)/),p=num(t,/costs \$(\d+)\./);return only(range(100).filter(x=>n*p+n*x===total));}
  const p=num(t,/cost \$(\d+) and/),b=num(t,/and each \w+ cost \$(\d+)/),n=only(range(1000).filter(k=>k*p+k*b===total));return /items/.test(q.prompt)?n+n:n*b;
 },
 'p4-sales-from-leftovers':q=>{
  const {labels,values}=q.picture as unknown as {labels:string[];values:number[]},baked=num(all(q),/baked (\d+)/),sold=values.map(v=>baked-v);
  if(/most/.test(q.prompt))return only(labels.filter((_,i)=>sold[i]===Math.max(...sold)));
  if(/fewest/.test(q.prompt))return only(labels.filter((_,i)=>sold[i]===Math.min(...sold)));
  const picked=/ and /.test(q.prompt)?labels.map((l,i)=>q.prompt.includes(l)?sold[i]:0):sold;return picked.reduce((a,b)=>a+b,0);
 },
 'p4-repeating-block':q=>{
  const s=q.context![1].replace(' …','').split(' '),period=range(s.length).find(p=>s.every((x,i)=>x===s[i%p]))!,N=nums(q.prompt)[0],long=range(N,0).map(i=>s[i%period]);
  if(/position/.test(q.prompt))return long[N-1];
  if(/digits/.test(q.prompt))return long.reduce((a,x)=>a+Number(x),0);
  const want=q.prompt.match(/does (\w) appear/)![1];return long.filter(x=>x===want).length;
 },
 'p4-two-missing-terms':q=>{
  const s=q.context![1].split(', '),known=s.flatMap((x,i)=>/\(/.test(x)?[]:[[i,Number(x)]]),[i,a]=known[0],[j,b]=known[1],d=(b-a)/(j-i),t=(k:number)=>a+(k-i)*d;
  if(!known.every(([k,x])=>t(k)===x))throw Error('not one step');return JSON.stringify([String(t(s.indexOf('(a)'))),String(t(s.indexOf('(b)')))]);
 },
 'p4-count-parallel-pairs':q=>{
  if(/grid/.test(all(q))){const at=new Map(fig(q).items.flatMap(i=>i.k==='text'?[[i.t,i.at] as const]:[]));
   return only(q.choices!.filter(c=>{const [,a,how,b]=c.match(/(\w\w) is (\w+) (?:to )?(\w\w)/)!,dir=(n:string)=>{const p=at.get(n[0])!,r=at.get(n[1])!;return Math.atan2(r[1]-p[1],r[0]-p[0]);},x=dir(a)-dir(b);return Math.abs(how==='parallel'?Math.sin(x):Math.cos(x))<1e-9;}));}
  if(q.picture){const p=polys(q)[0].p,angles=p.map((a,i)=>{const b=p[(i+1)%p.length];return (Math.atan2(b[1]-a[1],b[0]-a[0])+2*Math.PI)%Math.PI;});let n=0;angles.forEach((a,i)=>angles.slice(i+1).forEach(b=>{if(Math.abs(Math.sin(a-b))<1e-9)n++;}));return n;}
  const names=all(q).match(/(\w{4}) is a/)![1],given=q.prompt.match(/to (\w\w)\?/)![1],corner:Record<string,Pt>={};[[0,0],[2,0],[2,1],[0,1]].forEach((p,i)=>corner[names[i]]=p as Pt);
  const vec=(s:string)=>[corner[s[1]][0]-corner[s[0]][0],corner[s[1]][1]-corner[s[0]][1]],g=vec(given),par=/parallel/.test(q.prompt);
  return only(q.choices!.filter(c=>{const v=vec(c);return c!==given&&(par?g[0]*v[1]===g[1]*v[0]:g[0]*v[0]+g[1]*v[1]===0);}));
 },
 'p4-multiple-now-and-later':q=>{
  const t=all(q),[lo,hi]=t.match(/between (\d+) and (\d+)/)!.slice(1).map(Number),ofs=[...t.matchAll(/multiple of (\d+)/g)].map(x=>Number(x[1])),inside=range(hi-lo-1,lo+1);
  if(/1 more than/.test(t))return only(inside.filter(x=>(x-1)%ofs[0]===0&&x%ofs[1]===0));
  const k=/Next year/.test(t)?1:num(t,/In (\d+) years/),age=only(inside.filter(x=>x%ofs[0]===0&&(x+k)%ofs[1]===0));return /now\?/.test(q.prompt)?age:age+k;
 },
 'p4-joined-figure-perimeter':q=>{
  const t=all(q);
  if(/perimeter of one rectangle/.test(t)){const one=num(t,/one rectangle is (\d+)/),u=one/outline([polys(q)[0]]);return outline(polys(q))*u;}
  if(/area of the square/.test(t)){const s=only(range(100).filter(x=>x*x===num(t,/square is (\d+)/)));if(outline([polys(q)[0]])!==4*s)throw Error('scale');return outline(polys(q));}
  return outline(polys(q));
 },
 'p4-rounds-of-a-field':q=>{
  const t=all(q),square=/square field/.test(t),L=square?num(t,/sides of (\d+)/):num(t,/(\d+) m long/),B=square?L:num(t,/(\d+) m wide/),one=L+B+L+B;
  if(/How many rounds/.test(t)){const total=num(t,/covered ([\d,]+)/);return only(range(100).filter(n=>n*one===total));}
  return range(num(t,/ran (\d+) rounds/)).reduce(a=>a+one,0);
 },
 'p4-decimal-comparison-chain':q=>{
  const t=all(q),[a,d1,d2]=metres(t),facts=(q.context??[]).slice(1),firstMore=/taller than|longer than/.test(facts[0]),secondLess=/shorter than/.test(facts[1]);
  const b=only(range(400).filter(x=>firstMore?x+d1===a:a+d1===x));return only(range(400).filter(c=>secondLess?b+d2===c:c+d2===b))/100;
 },
};
export default checks;
