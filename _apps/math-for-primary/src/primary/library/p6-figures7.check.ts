import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,Pt} from './figure';

/** Each check solves again from the words and the drawing, mostly by counting through every case. */
const text=(q:Seen)=>(q.context??[]).join(' ');
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const polys=(q:Seen)=>items(q).flatMap(i=>i.k==='poly'?[i]:[]);
const labels=(q:Seen)=>items(q).flatMap(i=>i.k==='text'?[i]:[]);
const pair=(a:string|number,b:string|number)=>JSON.stringify([String(a),String(b)]);
const first=(t:string,re:RegExp)=>{const m=re.exec(t);if(!m)throw Error('cannot read '+re+' in '+t);return Number(m[1].replace(/,/g,''));};
function inside(p:Pt,poly:Pt[]){let in_=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])in_=!in_;}return in_;}
const factors=(n:number)=>{const out:number[][]=[];for(let a=1;a<=n;a++)for(let b=a;a*b<=n;b++)for(let c=b;a*b*c<=n;c++)if(a*b*c===n)out.push([a,b,c]);return out;};
function frameCells(q:Seen){const [,total,w]=nums(text(q));return {w,total,centres:Array.from({length:total},(_,i)=>i+1).filter(c=>c>w&&c<=total-w&&c%w!==1&&c%w!==0)};}
const seenAround=(c:number,w:number)=>[-w-1,-w,-w+1,-1,1,w-1,w,w+1].map(d=>c+d);

const checks:Record<string,Check>={
 'p6-fg7-avoid-digit':q=>{const k=first(text(q),/multiples of (\d+)/),d=String(first(q.prompt,/digit (\d)/));let sum=0,n=0;for(let x=10;x<100;x++)if(x%k===0){sum+=x;if(!String(x).includes(d))n++;}return pair(sum,n);},
 'p6-fg7-two-rules':q=>{const t=nums(text(q)),p=first(q.prompt,/the (\d+)/),line=t.filter((_,i)=>i%2===(p-1)%2),mult=line[1]/line[0],times=line[2]===line[1]*mult;const all=[...line];while(all.length<Math.ceil(p/2))all.push(times?all[all.length-1]*mult:all[all.length-1]+line[1]-line[0]);return all[Math.ceil(p/2)-1];},
 'p6-fg7-semicircles':q=>{const A=first(text(q),/area of ([\d,]+) cm/),n=first(q.prompt,/Figure (\d+)/),R=1,r=R/(n+1),small=(n+1)*(r*r)/(R*R);if(/ratio/.test(q.prompt))return pair(Math.round((1-small)/small),1);return Math.round(A*(/unshaded/.test(q.prompt)?small:1-small)*1e6)/1e6;},
 'p6-fg7-frame':q=>{const {w,centres}=frameCells(q),t=text(q);
  if(/smallest number seen/.test(t)){const low=first(t,/smallest number seen in the frame is (\d+)/),c=centres.find(c=>Math.min(...seenAround(c,w))===low)!;return seenAround(c,w).reduce((a,b)=>a+b)/8;}
  const sum=first(t,/add up to ([\d,]+)/),found=centres.filter(c=>seenAround(c,w).reduce((a,b)=>a+b)===sum);if(found.length!==1)throw Error('frames '+found);return /greatest/.test(q.prompt)?Math.max(...seenAround(found[0],w)):found[0];},
 'p6-fg7-houses':q=>{const [a,b]=nums(/House (\d+) is opposite house (\d+)/.exec(text(q))![0]);for(let each=2;each<200;each++){const front=Array.from({length:each},(_,i)=>i+1),back=Array.from({length:each},(_,i)=>2*each-i);if(back[front.indexOf(a)]===b){if(/opposite house/.test(q.prompt))return back[front.indexOf(first(q.prompt,/house (\d+)/))];return /each side/.test(q.prompt)?each:2*each;}}throw Error('no street');},
 'p6-fg7-booklet':q=>{const sheets=(n:number)=>{let page=1;const out:number[][]=Array.from({length:n},()=>[]);for(let i=0;i<n;i++)out[i].push(page++,page++);for(let i=n-1;i>=0;i--)out[i].push(page++,page++);return out;};
  if(/uses (\d+) sheets/.test(q.prompt)){const s=sheets(first(q.prompt,/uses (\d+)/));const mid=s[s.length-1];return pair(Math.min(...mid),Math.max(...mid));}
  if(/How many pages/.test(q.prompt)){const want=nums(/holds pages[^.]*/.exec(text(q))![0]).join();for(let n=2;n<80;n++)if(sheets(n).some(s=>s.join()===want))return 4*n;throw Error('none');}
  const N=first(text(q),/has (\d+) pages\./),p=first(q.prompt,/page (\d+)\?/);return Math.max(...sheets(N/4).find(s=>s.includes(p))!);},
 'p6-fg7-halve-stack':q=>{const t=Number(/is ([\d.]+) cm thick/.exec(text(q))![1]);let h=t,n=1;const c=/after (\d+) cuts/.exec(q.prompt);for(let i=0;i<Number(c?.[1]??0);i++){h*=2;n*=2;}
  if(/fewest/.test(q.prompt)){const lim=first(q.prompt,/than (\d+) cm/);let k=0;while(h<=lim){h*=2;k++;}return k;}
  h=Math.round(h*10)/10;return /nearest metre/.test(q.prompt)?Math.round(h/100):pair(n,h);},
 'p6-fg7-spiral':q=>{const from=first(text(q),/starting at (\d+)/),dirs=[[1,0],[0,1],[-1,0],[0,-1]],seen=new Set(['0,0']);let x=0,y=0,d=0,v=from;const corners:number[]=[];
  /* walk, turning left whenever the square to the left is still empty */
  x=1;v++;seen.add('1,0');
  while(corners.length<60){const l=(d+1)%4,lx=x+dirs[l][0],ly=y+dirs[l][1];if(!seen.has(`${lx},${ly}`)){corners.push(v);d=l;}x+=dirs[d][0];y+=dirs[d][1];seen.add(`${x},${y}`);v++;}
  if(/Which number is at/.test(q.prompt))return corners[first(q.prompt,/the (\d+)/)-1];
  if(/Which corner is it/.test(q.prompt))return `Corner ${corners.indexOf(first(q.prompt,/number (\d+)/))+1}`;
  return corners.find(c=>c>first(q.prompt,/than (\d+)/))!;},
 'p6-fg7-stairs':q=>{const t=text(q),d=first(t,/is (\d+) cubes? deep/),uses=(h:number)=>{let n=0;for(let c=1;c<=h;c++)n+=c*d;return n;};
  if(/How many cubes are needed/.test(q.prompt))return uses(first(q.prompt,/(\d+) cm high/));
  if(/left over/.test(q.prompt)){const have=first(t,/has ([\d,]+) cubes/);let h=0;while(uses(h+1)<=have)h++;return pair(h,have-uses(h));}
  const N=first(t,/uses ([\d,]+) cubes/);let h=0;while(uses(h)<N)h++;if(uses(h)!==N)throw Error('not exact');return h;},
 'p6-fg7-cut-square':q=>{const t=text(q),side=first(t,/side (\d+) cm/),at=labels(q).find(l=>l.t==='P')!.at,area=(a:number[],b:number[],c:number[])=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2;
  if(/How long is DP/.test(q.prompt)){const [a,b,c]=nums(/ratio [^.]*/.exec(t)![0]);for(let x=0;x<=side;x++){const X=area([0,0],[0,side],[x,side]),Y=area([side,0],[side,side],[x,side]),Z=area([0,0],[side,0],[x,side]);if(X*b===Y*a&&Y*c===Z*b)return x;}throw Error('no P');}
  const dp=first(t,/DP = (\d+)/);if(Math.abs(at[0]-dp)>1e-9)throw Error('P drawn wrongly');
  const X=area([0,0],[0,side],at),Z=area([0,0],[side,0],at);
  if(/triangle Y/.test(q.prompt))return area([side,0],[side,side],at);
  const g=(a:number,b:number):number=>b?g(b,a%b):a,k=g(X,Z);return pair(X/k,Z/k);},
 'p6-fg7-fold-cut':q=>{const all=polys(q),cut=all.find(p=>p.fill==='shade')!.p,marks=labels(q).filter(l=>/^[A-D]$/.test(l.t)),good:string[]=[];
  for(const mark of marks){const c:Pt=[mark.at[0],mark.at[1]+2],near=all.filter(p=>p.fill!=='shade'&&p.p.every(v=>Math.abs(v[0]-c[0])<=2.001&&Math.abs(v[1]-c[1])<=2.001)),paper=near.find(p=>p.fill==='b')!,hole=near.find(p=>p.fill==='paper');let same=true;
   for(let i=0;i<40&&same;i++)for(let j=0;j<40;j++){const x=-1.95+i*.1+.0013,y=-1.95+j*.1+.0029,w:Pt=[x+c[0],y+c[1]],there=inside(w,paper.p)&&!(hole&&inside(w,hole.p));if(there===inside([Math.abs(x),Math.abs(y)],cut)){same=false;break;}}
   if(same)good.push(mark.t);}
  if(good.length!==1)throw Error('figures '+good);return `Figure ${good[0]}`;},
 'p6-fg7-wrong-tiles':q=>{const all=polys(q),squares=all.filter(p=>p.p.length===4),shades=all.filter(p=>p.p.length===3),look=squares.map((s,i)=>{const [x,y]=s.p[0];return shades[i].p.map(p=>`${p[0]-x},${p[1]-y}`).sort().join(' ');});
  const bad:number[]=[];for(let i=0;i<24;i++){const same=Array.from({length:24},(_,j)=>j).filter(j=>Math.floor(j/6)%2===Math.floor(i/6)%2&&j%2===i%2);if(same.filter(j=>look[j]===look[i]).length<3)bad.push(i+1);}
  return q.choices?`Tile ${bad.join()}`:pair(bad[0],bad[1]);},
 'p6-fg7-net-totals':q=>{const squares=polys(q).map(p=>p.p[0]),num=new Map(labels(q).map(l=>[`${l.at[0]-1.5},${l.at[1]-1.5}`,Number(l.t)])),key=(p:Pt)=>`${p[0]},${p[1]}`,row=squares.slice(0,4),arms=squares.slice(4),shared=row.findIndex(p=>arms.every(a=>Math.hypot(a[0]-p[0],a[1]-p[1])===3));
  const found=new Set<string>(),perm=(left:number[],got:number[]):void=>{if(!left.length){if(squares.some((s,i)=>num.has(key(s))&&num.get(key(s))!==got[i]))return;if(got[0]+got[1]+got[2]+got[3]!==got[shared]+got[4]+got[5])return;
     if(/Which two numbers/.test(q.prompt)){const [a,b]=[got[4],got[5]].sort((x,y)=>x-y);found.add(pair(a,b));return;}
     const i=got.indexOf(first(q.prompt,/with (\d) at the bottom/));found.add(String(got[i>3?9-i:(i+2)%4]));return;}
    for(const n of left)perm(left.filter(x=>x!==n),[...got,n]);};
  perm([1,2,3,4,5,6],[]);if(found.size!==1)throw Error('answers '+[...found]);return [...found][0];},
 'p6-fg7-repaint':q=>{const n=first(text(q),/has (\d+) identical/),table=/bottom is not painted/.test(text(q));let best=Infinity;
  for(const [a,b,c] of factors(n)){const all=2*(a*b+b*c+a*c);best=Math.min(best,table?all-Math.max(a*b,b*c,a*c):all);}
  return /fewer/.test(q.prompt)?6*n-2*(n-1)-best:best;},
 'p6-fg7-unpainted':q=>{const n=first(text(q),/exactly (\d+) of/),v=factors(n).map(([a,b,c])=>(a+2)*(b+2)*(c+2));return /greatest/.test(q.prompt)?Math.max(...v):/some paint/.test(q.prompt)?Math.min(...v)-n:Math.min(...v);},
 'p6-fg7-shade-symmetry':q=>{const t=text(q),[,a,b]=/and (\d+)\/(\d+) of/.exec(t)!.map(Number),cells=polys(q),line=items(q).find(i=>i.k==='line') as {p:Pt[]},vertical=line.p[0][0]===line.p[1][0],axis=line.p[0][vertical?0:1];
  const centre=(p:Pt[])=>[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2],shaded=new Set(cells.filter(c=>c.fill==='shade').map(c=>centre(c.p).join()));
  let single=0;for(const k of shaded){const [x,y]=k.split(',').map(Number),m=vertical?[2*axis-x,y]:[x,2*axis-y];if(!shaded.has(m.join()))single++;}
  const target=cells.length*a/b,need=target-shaded.size;return /altogether/.test(q.prompt)?need:pair(single,need-single);},
};
export default checks;
