import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';

const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const label=(q:Seen)=>(q.picture as {label:string}).label;
const graph=(q:Seen)=>q.picture as {labels:string[];values:number[]};
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
const text=(q:Seen)=>(q.context??[]).join(' ');
/** Named points, read from the letters written on the drawing. */
const points=(q:Seen)=>Object.fromEntries(items(q).flatMap(i=>i.k==='text'?[[i.t,i.at]]:[])) as Record<string,Pt>;
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error('answers: '+list.join(' | '));return list[0];};
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const mins=(t:string)=>{const [h,m]=t.split(':').map(Number);return h*60+m;};
const clock=(t:number)=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;
const times=(t:string)=>(t.match(/\d\d:\d\d/g)??[]).map(mins);
const spans=(t:string)=>[...t.matchAll(/(\d+) h(?: (\d+) min)?/g)].map(x=>Number(x[1])*60+Number(x[2]??0));
const simplest=(n:number,d:number)=>{for(let k=n;k>1;k--)if(n%k===0&&d%k===0){n/=k;d/=k;}return `${n}/${d}`;};
const pairs=(s:string)=>[...s.matchAll(/\((\d+), (\d+)\)/g)].map(x=>[Number(x[1]),Number(x[2])]);
const shape=(cells:number[][])=>{const x=Math.min(...cells.map(c=>c[0])),y=Math.min(...cells.map(c=>c[1]));return cells.map(c=>`${c[0]-x},${c[1]-y}`).sort().join(' ');};
const area=(p:Pt[])=>Math.abs(sum(p.map((a,i)=>{const b=p[(i+1)%p.length];return a[0]*b[1]-b[0]*a[1];})))/2;

const checks:Record<string,Check>={
 'p5-figure-position':q=>{
  const l=label(q),given=nums(q.prompt)[0];
  if(l.startsWith('Plus')){let n=1,s=5;while(s<given){n++;s+=4;}if(s!==given)throw Error('none');return n;}
  if(l.startsWith('Staircase')){const n=given,cells=new Set<string>();for(let x=0;x<n;x++)for(let y=0;y<n-x;y++)cells.add(`${x},${y}`);let edges=0;for(const c of cells){const [x,y]=c.split(',').map(Number);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!cells.has(`${x+a},${y+b}`))edges++;}return edges;}
  if(l.startsWith('Stepped')){let n=1,base=1;while(base<given){n++;base+=2;}return n;}
  let n=0,total=0;while(total<given){n++;total+=2*n-1;}if(total!==given)throw Error('none');return n;
 },
 'p5-cube-views':q=>{
  const l=label(q),h=['Back row','Middle row','Front row'].map(r=>nums(l.split(r+': ')[1].split('.')[0]));
  const occupied=(x:number,f:number,z:number)=>h[f][x]>z,view=(kind:string)=>{const cells:number[][]=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++){const hit=[0,1,2].some(c=>kind==='top'?occupied(a,2-b,c):kind==='front'?occupied(a,c,b):occupied(c,2-a,b));if(hit)cells.push([a,b]);}return cells;};
  if(/right side/.test(q.prompt))return view('right').length;
  const want=shape(view(/top/.test(q.prompt)?'top':'front'));
  return only(l.split('A to D: ')[1].split('; ').filter(o=>shape(pairs(o))===want).map(o=>o[0]));
 },
 'p5-base-and-height':q=>{
  const p=points(q),dot=(a:string,b:string,c:string,d:string)=>(p[b][0]-p[a][0])*(p[d][0]-p[c][0])+(p[b][1]-p[a][1])*(p[d][1]-p[c][1]);
  if(/half/.test(q.prompt)){const half=area([p.P,p.Q,p.R,p.S])/2;return only(q.choices!.filter(c=>Math.abs(area(c.split('').map(k=>p[k]))-half)<1e-6));}
  if(/Which side/.test(q.prompt))return only(q.choices!.filter(c=>p[c[0]]&&p[c[1]]&&Math.abs(dot(c[0],c[1],'B','F'))<1e-6));
  return only(q.choices!.filter(c=>c[0]==='A'&&p[c[1]]&&Math.abs(dot(c[0],c[1],'B','C'))<1e-6));
 },
 'p5-scale-readings':q=>{
  const all=items(q);
  if(/beaker/.test(q.prompt)){const water=(all[0] as {p:Pt[]}).p[2][1],marks=all.flatMap(i=>i.k==='text'?[[i.at[1],parseInt(i.t)]]:[]);return Math.round(water*marks[0][1]/marks[0][0]);}
  if(/line PQ/.test(q.prompt)){const p=points(q),zero=p['0'][0],one=p['1'][0];return Number(((p.Q[0]-p.P[0])/(one-zero)).toFixed(1));}
  const p=points(q),per=500/(p['500 g'][0]-p['0 g'][0]);return Math.round((p['Parcel Q'][0]-p['Parcel P'][0])*per);
 },
 'p5-sequence-totals':q=>{
  const t=text(q)+' '+q.prompt,n=nums(t);
  if(/stickers/.test(t)){const [first,d,days]=[n[0],n[1],n[2]];let total=0;for(let i=0;i<days;i++)total+=first+i*d;return total;}
  if(/bracelets/.test(t)){const [total,days,d]=n;for(let first=1;first<total;first++){let s=0;for(let i=0;i<days;i++)s+=first+i*d;if(s===total)return first+(days-1)*d;}throw Error('none');}
  const [a,b]=nums(q.prompt);let s=0;for(let i=a;i<=b;i++)if(!/even/.test(q.prompt)||i%2===0)s+=i;return s;
 },
 'p5-folded-paper-angles':q=>{
  const p=points(q),G=p["A'"],ask=q.prompt;
  // The drawing must really be a reflection, and the stated angle must match it.
  const [u,v]=p.D&&p.C&&/equilateral/.test(text(q))?['D','E']:['E','F'],d=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(Math.abs(d(p[u],G)-d(p[u],p.A))>1e-6||Math.abs(d(p[v],G)-d(p[v],p.A))>1e-6)throw Error('not a fold');
  const stated=text(q).match(/∠(\S+) = (\d+)°/)!,corner=(name:string)=>{const k=name.match(/A'|[A-Z]/g)!;return angleOf(p[k[1]],p[k[0]],p[k[2]]);};
  if(Math.abs(corner(stated[1])-Number(stated[2]))>1e-6)throw Error('figure does not match '+stated[0]);
  return Math.round(corner(ask.match(/∠([A-Z']+)/)![1]));
 },
 'p5-graph-lookup':q=>{
  const g=graph(q),names=['Monday','Tuesday','Wednesday','Thursday','Friday'];
  if(/%/.test(q.prompt)){const need=nums(q.prompt)[0]*nums(text(q))[0]/100;return names[g.values.findIndex(x=>x>=need)];}
  if(/altogether/.test(q.prompt))return sum(q.prompt.match(/4[A-E]/g)!.map(c=>g.values[g.labels.indexOf(c)]));
  const want=nums(q.prompt)[0];return only(g.labels.filter((_,i)=>g.values[i]===want));
 },
 'p5-graph-extremes':q=>{
  if(/loaves/.test(q.prompt)){const g=graph(q),top=Math.max(...g.values);return only(['Monday','Tuesday','Wednesday','Thursday','Friday'].filter((_,i)=>g.values[i]===top));}
  if(/first/.test(q.prompt))return only(rows(q).filter(r=>rows(q).every(s=>Number(r[1])<=Number(s[1])))).at(0)!;
  if(/swimmers/.test(q.prompt)){const place=['second','third','fourth'].findIndex(w=>q.prompt.includes('came '+w))+2,others=rows(q).map(r=>Number(r[1]));return only(q.choices!.filter(c=>others.filter(o=>o<Number(c)).length===place-1&&!others.includes(Number(c))));}
  const g=graph(q);return g.values[0]>sum(g.values.slice(1))?'Yes':'No';
 },
 'p5-repeating-patterns':q=>{
  if(q.picture){const names=(q.picture as {head:string[]}).head.slice(1),want=nums(q.prompt)[0];let k=0;for(let odd=1;;odd+=2,k++)if(odd===want)return names[k%names.length];}
  const n=nums(q.prompt)[0],line=q.context![1];
  if(/sum/.test(q.prompt)){const seq=nums(line);let total=0;for(let i=0;i<n;i++)total+=seq[i%5];return total;}
  const seq=line.replace(' …','').split(' '),len=nums(q.context![2])[0],all=Array.from({length:n},(_,i)=>seq[i%len]);
  if(seq.some((x,i)=>x!==seq[i%len]))throw Error('pattern');
  const mark=q.prompt.match(/marked (\w)/);return mark?all.filter(x=>x===mark[1]).length:all[n-1];
 },
 'p5-two-colour-patterns':q=>{
  const circles=items(q).flatMap(i=>i.k==='circle'?[i]:[]),names=items(q).flatMap(i=>i.k==='text'?[i.at[0]]:[]);
  const count=(shade:boolean)=>names.map(x=>circles.filter(c=>Math.abs(c.c[0]-x)<3&&Math.abs(c.c[0]-x)<=(names.indexOf(x)+3)/2&&(c.fill==='shade')===shade).length);
  const at=(v:number[],n:number)=>{const a=v[1]-v[0],b=v[2]-v[1]-a;let value=v[0],step=a;for(let i=1;i<n;i++){value+=step;step+=b;}return value;};
  const n=nums(q.prompt.replace(/\([ab]\)/g,''))[0],grey=at(count(true),n),white=at(count(false),n);
  if(/\(a\)/.test(q.prompt))return JSON.stringify([String(grey),String(white)]);
  return /fraction/.test(q.prompt)?simplest(grey,grey+white):grey+white;
 },
 'p5-tessellation':q=>{
  const polys=items(q).flatMap(i=>i.k==='poly'?[i]:[]),box=polys.find(p=>!p.fill)!;
  if(/more copies/.test(q.prompt)){const pieces=polys.filter(p=>p.fill);return (area(box.p)-sum(pieces.map(p=>area(p.p))))/area(pieces[0].p);}
  const l=label(q),gap=shape(pairs(l.split('from bottom) ')[1].split('. Four')[0]));
  return only(l.split('positions: ')[1].split('; ').filter(o=>shape(pairs(o))===gap).map(o=>o[0]));
 },
 'p5-time-backwards':q=>{
  const t=text(q);
  if(/start\?/.test(q.prompt)){const [end]=times(t),[d]=spans(t);return only(q.choices!.filter(c=>mins(c)+d===end));}
  if(/rest/.test(q.prompt)){const [go,arrive]=times(t),[a,b]=spans(t);let r=0;while(clock(go+a+r+b)!==clock(arrive))r++;return JSON.stringify([String(Math.floor(r/60)),String(r%60)]);}
  const [a,b]=times(t),[plan]=spans(t);return b-a-plan;
 },
 'p5-category-shares':q=>{
  const g=graph(q),total=sum(g.values);
  if(/flavour/.test(q.prompt)){const part=Number(q.prompt.match(/1\/(\d+)/)![1]);return only(g.labels.filter((_,i)=>g.values[i]*part===total));}
  if(/half/.test(q.prompt))return g.values[0]+g.values[1]>g.values[2]+g.values[3]?'Yes':'No';
  const i=g.labels.indexOf(q.prompt.match(/“(\w+)”/)![1]);return simplest(g.values[i],total);
 },
 'p5-shade-for-symmetry':q=>{
  const l=label(q),shaded=pairs(l.split('from bottom): ')[1].split('.')[0]).map(String),width=nums(l)[0];
  const lonely=shaded.filter(s=>{const [x,y]=s.split(',').map(Number);return !shaded.includes(String([width+1-x,y]));});
  if(/smallest/.test(q.prompt))return lonely.length;
  return only([...l.matchAll(/([A-D]) at \((\d+), (\d+)\)/g)].filter(x=>{const now=[...shaded,String([+x[2],+x[3]])];return now.every(s=>{const [a,b]=s.split(',').map(Number);return now.includes(String([width+1-a,b]));});}).map(x=>x[1]));
 },
 'p5-rate-gap':q=>{
  const t=text(q),n=nums(t);
  if(/allowance/.test(q.prompt)){const [extra,spend,sa,sb]=n;return only(Array.from({length:500},(_,i)=>i).filter(x=>{for(let w=1;w<=200;w++)if((x-spend)*w===sa&&(x-extra-spend)*w===sb)return true;return false;}));}
  if(/cookies/.test(q.prompt)){const [slow,fast,left,k]=n;return only(Array.from({length:600},(_,i)=>i).filter(first=>{for(let d=0;d<=first/fast;d++)if(first-fast*d===left&&first-slow*d===k*left)return true;return false;}));}
  if(/June/.test(q.prompt)){const [slow,,fast,from]=n;let a=0,b=0;for(let day=1;day<=30;day++){a+=slow;if(day>=from)b+=fast;if(b===a)return day;}throw Error('never');}
  const [slow,fast]=n,gap=nums(q.prompt)[0];let h=0,d=0;while(d<gap){h++;d+=fast-slow;}return h;
 },
 'p5-graph-changes':q=>{
  const g=graph(q),d=g.values.slice(1).map((x,i)=>x-g.values[i]),span=(i:number)=>`Day ${i+1} to Day ${i+2}`,where=(f:(c:number)=>boolean)=>only(d.flatMap((c,i)=>f(c)?[i]:[]));
  if(/added/.test(q.prompt)){const i=where(c=>c>0);return `${g.labels[i]} to ${g.labels[i+1]}`;}
  if(/increase/.test(q.prompt)){const top=Math.max(...d);return JSON.stringify([String(top),String(where(c=>c===top)+2)]);}
  if(/greatest drop/.test(q.prompt))return span(where(c=>c===Math.min(...d)));
  return span(where(c=>c===-nums(q.prompt)[0]));
 },
 'p5-sequence-terms':q=>{
  const t=text(q),d=nums(t)[0];
  if(/in Week 1\?/.test(q.prompt)){const [,n,value]=nums(t);return only(Array.from({length:500},(_,i)=>i).filter(f=>{let v=f;for(let w=1;w<n;w++)v+=d;return v===value;}));}
  const first=nums(rows(q)[0][1])[0];
  if(/save in Week/.test(q.prompt)){let v=first;for(let w=1;w<nums(q.prompt)[0];w++)v+=d;return v;}
  let w=1,v=first;while(v<nums(q.prompt)[0]){v+=d;w++;}if(v!==nums(q.prompt)[0])throw Error('never');return w;
 },
 'p5-place-value-units':q=>{const [a,b,c]=nums(q.prompt);return /thousandth/.test(q.prompt)?Number(((a*10000+b*100+c)/1000).toFixed(3)):[...Array(a).fill(1000),...Array(b).fill(10),...Array(c).fill(1)].reduce((x,y)=>x+y,0);},
 'p5-marks-with-penalty':q=>{const [n,gain,lose,score]=nums(text(q));const wrong=only(Array.from({length:n+1},(_,i)=>i).filter(w=>(n-w)*gain-w*lose===score));return /correctly/.test(q.prompt)?n-wrong:wrong;},
};
export default checks;
