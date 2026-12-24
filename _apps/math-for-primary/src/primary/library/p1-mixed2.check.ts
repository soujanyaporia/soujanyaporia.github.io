import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;p?:number[][];t?:string;at?:number[];c?:number[];r?:number};
type Tab={rows:string[][];head:string[]};
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const tab=(q:Seen)=>q.picture as unknown as Tab;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error('not exactly one: '+list.join(' | '));return list[0];};
const area=(p:number[][])=>Math.abs(p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-p[(i+1)%p.length][0]*y,0))/2;
const cx=(i:Item)=>i.k==='circle'?i.c![0]:(Math.min(...i.p!.map(r=>r[0]))+Math.max(...i.p!.map(r=>r[0])))/2;
const bodies=(q:Seen)=>items(q).filter(i=>i.k==='poly'||i.k==='circle').sort((a,b)=>cx(a)-cx(b));
const letters=(q:Seen)=>items(q).filter(i=>i.k==='text'&&/^[A-D]$/.test(i.t!)).sort((a,b)=>a.at![0]-b.at![0]).map(i=>i.t!);

const hourWords=(min:number)=>{const h=Math.floor(min/60)%12||12;return min%60?`half past ${h}`:`${h} o’clock`;};
const readWords=(s:string)=>{const h=nums(s)[0]%12;return h*60+(/half/.test(s)?30:0);};

const pos12=(deg:number)=>((deg%360)+360)%360;
const handsAt=(q:Seen)=>{const lines=items(q).filter(i=>i.k==='line'),by=new Map<number,Item[]>();
 for(const l of lines){const x=l.p![0][0];by.set(x,[...(by.get(x)??[]),l]);}
 return [...by.keys()].sort((a,b)=>a-b).map(x=>{const hand=by.get(x)!.map(l=>({len:Math.hypot(l.p![1][0]-l.p![0][0],l.p![1][1]-l.p![0][1]),deg:pos12(Math.atan2(l.p![1][0]-l.p![0][0],l.p![1][1]-l.p![0][1])*180/Math.PI)})).sort((a,b)=>a.len-b.len);
  return Math.round(hand[0].deg*2);});};
const durText=(d:number)=>d===30?'half an hour':d===60?'1 hour':`${d/60} hours`;

const best=(prices:number[],total:number)=>{let top=-1;const go=(left:number,n:number)=>{if(left===0){top=Math.max(top,n);return;}for(const p of prices)if(p<=left)go(left-p,n+1);};go(total,0);return top;};

const SENSE:[RegExp,number][]=[[/asleep/,540],[/at school/,300],[/banana/,5],[/bus stop/,10],[/film/,120],[/dishes/,15],[/car ride/,150],[/shoes/,2],[/beach/,180],[/bus to come/,7]];

const checks:Record<string,Check>={
 'p1-one-from-each':q=>{const t=tab(q);return t.head.map((_,c)=>t.rows.filter(r=>r[c]!=='').length).reduce((a,b)=>a*b,1);},
 'p1-compare-shape-sizes':q=>{
  const b=bodies(q),a=b.map(i=>i.k==='circle'?Math.PI*i.r!*i.r!:area(i.p!)),ls=letters(q);
  if(/same size as the Model/.test(q.prompt)){const [m0,...rest]=a;return only(rest.map((x,i)=>Math.abs(x-m0)<m0*.01?ls[i]:'').filter(Boolean));}
  const t=/biggest/.test(q.prompt)?Math.max(...a):Math.min(...a);return ls[a.indexOf(t)];},
 'p1-cut-into-shapes':q=>{
  const polys=items(q).filter(i=>i.k==='poly'),lines=items(q).filter(i=>i.k==='line'),ls=letters(q);
  const want=q.prompt.match(/cut into (.+)\?/)![1];
  const outcome=(poly:Item,own:Item[]):string=>{
   const xs=poly.p!.map(r=>r[0]),ys=poly.p!.map(r=>r[1]),y0=Math.min(...ys);
   if(poly.p!.length===5){const shoulder=only([...new Set(ys.filter(y=>y>y0&&y<Math.max(...ys)))]);
    return own.some(l=>l.p![0][1]===shoulder&&l.p![1][1]===shoulder&&Math.abs(l.p![1][0]-l.p![0][0])===Math.max(...xs)-Math.min(...xs))?'1 triangle and 1 rectangle':'other';}
   const x0=Math.min(...xs),x1=Math.max(...xs),y1=Math.max(...ys),corner=(p:number[])=>(p[0]===x0||p[0]===x1)&&(p[1]===y0||p[1]===y1);
   const diag=own.filter(l=>corner(l.p![0])&&corner(l.p![1])).length;
   if(diag===2)return '4 triangles';if(diag===1)return '2 triangles';return own.length===1?'2 rectangles':'other';};
  const out=polys.sort((a,b)=>cx(a)-cx(b)).map(p=>{const x0=Math.min(...p.p!.map(r=>r[0])),x1=Math.max(...p.p!.map(r=>r[0]));
   return outcome(p,lines.filter(l=>l.p!.every(r=>r[0]>=x0&&r[0]<=x1)));});
  return ls[out.indexOf(want)===out.lastIndexOf(want)?out.indexOf(want):-1]??(()=>{throw Error('not one');})();},
 'p1-wrong-in-pattern':q=>{
  const t=items(q).filter(i=>i.k==='text'&&!/^\d+$/.test(i.t!)).sort((a,b)=>a.at![0]-b.at![0]).map(i=>i.t!);
  const found=new Set<number>();
  for(let n=2;n<=4;n++){const wrong:number[]=[];let fine=true;
   for(let r=0;r<n;r++){const col=t.map((s,i)=>({s,i})).filter(x=>x.i%n===r),tally=new Map<string,number>();col.forEach(x=>tally.set(x.s,(tally.get(x.s)??0)+1));
    const top=[...tally.entries()].sort((a,b)=>b[1]-a[1]);if(top.length>1&&top[0][1]===top[1][1])fine=false;
    col.forEach(x=>{if(x.s!==top[0][0])wrong.push(x.i+1);});}
   if(fine&&wrong.length===1)found.add(wrong[0]);}
  return only([...found]);},
 'p1-count-all-squares':q=>{
  const cells=new Set(items(q).filter(i=>i.k==='poly').map(i=>`${Math.min(...i.p!.map(r=>r[0]))},${Math.min(...i.p!.map(r=>r[1]))}`));
  let total=0;for(let x=-1;x<8;x++)for(let y=-1;y<8;y++)for(let k=1;k<5;k++){let ok=true;for(let i=0;i<k&&ok;i++)for(let j=0;j<k;j++)if(!cells.has(`${x+i},${y+j}`)){ok=false;break;}if(ok)total++;}
  return total;},
 'p1-order-from-clues':q=>{
  const rel:[string,string][]=[]; // [lower, higher]
  for(const c of q.context!){
   const m=c.match(/^(.+?) is (taller|shorter|longer) than (.+?)(?: but (taller|shorter|longer) than (.+?))?\.$/)!;
   const up=(w:string)=>w==='taller'||w==='longer';
   rel.push(up(m[2])?[m[3],m[1]]:[m[1],m[3]]);
   if(m[4])rel.push(up(m[4])?[m[5],m[1]]:[m[1],m[5]]);}
  const names=q.choices!,perms=(a:string[]):string[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
  const good=perms(names).filter(p=>rel.every(([lo,hi])=>p.indexOf(lo)<p.indexOf(hi)));
  if(good.length!==1)throw Error('orders: '+good.length);
  const o=good[0],n=o.length;
  if(/middle/.test(q.prompt))return o[1];if(/second/.test(q.prompt))return o[n-2];
  return /(tallest|longest)/.test(q.prompt)?o[n-1]:o[0];},
 'p1-intermediate-unit':q=>{
  const polys=items(q).filter(i=>i.k==='poly'),w=(i:Item)=>Math.max(...i.p!.map(r=>r[0]))-Math.min(...i.p!.map(r=>r[0]));
  const top=polys.filter(i=>Math.min(...i.p!.map(r=>r[1]))===2),low=polys.filter(i=>Math.min(...i.p!.map(r=>r[1]))===0);
  if(/How many sticks|How many strips|How many straws/.test(q.prompt))return w(low[0])/w(top[0]);
  return w(top[0])*low.length;},
 'p1-compare-two-units':q=>{
  const polys=items(q).filter(i=>i.k==='poly'),rows=[...new Set(polys.map(i=>Math.min(...i.p!.map(r=>r[1]))))],texts=items(q).filter(i=>i.k==='text');
  const info=rows.map(y=>{const row=polys.filter(i=>Math.min(...i.p!.map(r=>r[1]))===y),w=Math.max(...row[0].p!.map(r=>r[0]))-Math.min(...row[0].p!.map(r=>r[0]));
   const label=texts.filter(t=>t.at![1]>y&&t.at![1]<y+2.5)[0].t!;return {unit:label.replace(/s$/,''),n:row.length,w};});
  const [x,y]=info;
  if(/more of/.test(q.prompt))return (x.n>y.n?x:y).unit+'s';
  return (/longer/.test(q.prompt)?(x.w>y.w?x:y):(x.w<y.w?x:y)).unit;},
 'p1-graph-from-clues':q=>{
  const cats=tab(q).rows.map(r=>r[0]);
  const idx=(s:string)=>cats.map((c,i)=>({i,at:s.indexOf(c)})).filter(x=>x.at>=0).sort((a,b)=>a.at-b.at).map(x=>x.i);
  const rules:((v:number[])=>boolean)[]=[];
  for(const c of q.context!){
   if(/^Read/.test(c))continue;
   const n=nums(c),mention=idx(c);
   if(/altogether/.test(c)){const t=n[n.length-1];rules.push(v=>v.reduce((a,b)=>a+b,0)===t);}
   else if(/fewer/.test(c)){const [a,b]=mention,k=n[0];rules.push(v=>v[a]===v[b]-k);}
   else if(/more/.test(c)){const [a,b]=mention,k=n[0];rules.push(v=>v[a]===v[b]+k);}
   else{const [a]=mention,k=n[0];rules.push(v=>v[a]===k);}
  }
  const sols:number[][]=[];
  for(let a=0;a<=25;a++)for(let b=0;b<=25;b++)for(let c=0;c<=25;c++)for(let d=0;d<=25;d++){const v=[a,b,c,d];if(rules.every(r=>r(v)))sols.push(v);}
  const asked=idx(q.prompt);
  if(/each have|and how many/.test(q.prompt)){const sub=sols.map(v=>asked.map(i=>v[i]).join(','));if(new Set(sub).size!==1)throw Error('graph: not unique '+sub.length);return JSON.stringify(asked.map(i=>String(sols[0][i])));}
  if(sols.length!==1)throw Error('graph: solutions '+sols.length);
  return sols[0][asked[0]];},
 'p1-how-long-or-start':q=>{
  const c=ctx(q);
  if(q.picture){const [a,b]=handsAt(q);return durText(((b-a)%720+720)%720);}
  if(/am|pm/.test(c)){const t=[...c.matchAll(/(\d+)(?::(\d+))? (am|pm)/g)].map(m=>(Number(m[1])%12+(m[3]==='pm'?12:0))*60+Number(m[2]??0));return durText(t[1]-t[0]);}
  const end=readWords(c.split('.')[0].replace(/^.*finished a drawing at /,'')),d=/half an hour/.test(c)?30:60*nums(c.split('.')[1])[0];
  return hourWords(end-d+1440);},
 'p1-hours-or-minutes':q=>{
  const s=ctx(q),n=nums(s)[0],hit=SENSE.find(([re])=>re.test(s))!;
  const dist=(mins:number)=>Math.abs(Math.log(mins/hit[1]));return dist(n*60)<dist(n)?'hours':'minutes';},
 'p1-price-from-money-and-need':q=>{const n=nums(ctx(q));return n[0]+n[1];},
 'p1-most-items-exact':q=>{const total=nums(q.context![0])[0],ps=tab(q).rows.map(r=>Number(r[1].replace('$','')));return best(ps,total);},
};
export default checks;
