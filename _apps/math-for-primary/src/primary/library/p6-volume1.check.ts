import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;p?:number[][];t?:string;at?:number[];a?:number[];b?:number[];fill?:string;c?:number[];r?:number};
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const text=(q:Seen)=>(q.context??[]).join(' ');
const box=(p:number[][])=>{const x=p.map(v=>v[0]),y=p.map(v=>v[1]);return {x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)};};
const only=<T>(list:T[]):T=>{if(list.length!==1)throw Error(`${list.length} answers`);return list[0];};
const round=(n:number)=>Number(n.toFixed(3));
/** Reads a position on a scale from its two numbered labels. */
function reading(labels:Item[],axis:0|1,pos:number){const [u,w]=labels;return round(Number(u.t)+(pos-u.at![axis])*(Number(w.t)-Number(u.t))/(w.at![axis]-u.at![axis]));}

/** Rough true sizes in g, cm or ml. */
const SIZES:Record<string,number>={'an egg':55,'an apple':170,'a new pencil':6,'a watermelon':5000,'a Primary 6 pupil':40000,'a paper clip':.8,'a family car':1400000,'a mathematics textbook':450,'a school bag with books in it':4500,'a bag of rice from a supermarket shelf':5000,
 'the length of a new pencil':18,'the height of a classroom door':210,'the length of a school bus':1150,'the thickness of a coin':.2,'the length of an ant':.5,'the width of an adult’s thumb':2,'the length of a dining table':160,'the height of a 10-storey block of flats':3000,'the length of a badminton court':1340,'the length of a teaspoon':13,
 'a teaspoon':5,'a drinking glass':250,'a large bottle of cooking oil':2000,'a household bucket':10000,'a bathtub':180000,'a can of soft drink':325,'a kettle':1700,'the petrol tank of a car':50000,'a small carton of milk':200,'a bottle of eye drops':10};
const UNIT:Record<string,number>={g:1,kg:1000,mm:.1,cm:1,m:100,km:100000,ml:1,'ℓ':1000};
const PER:Record<string,number>={m:100,km:1000,kg:1000,'ℓ':1000,h:60,min:60};

const checks:Record<string,Check>={
 'p6-likely-measure':q=>{const thing=/(?:of|likely) ((?:a|an|the) .+)\?$/.exec(q.prompt)![1].replace(/^the (mass|capacity) of /,''),key=SIZES[thing]?thing:/ of (.+)\?$/.exec(q.prompt)![1],size=SIZES[key];if(!size)throw Error('unknown '+thing);
  const off=q.choices!.map(c=>{const [n,u]=c.split(' ');return {c,d:Math.abs(Math.log(Number(n)*UNIT[u]/size))};}).sort((a,b)=>a.d-b.d);if(off[0].d>Math.log(1.6)||off[1].d<Math.log(4))throw Error('not clear '+thing+' '+q.choices);return off[0].c;},
 'p6-scale-reading':q=>{const all=items(q),labels=all.filter(i=>i.k==='text'&&/^\d+$/.test(i.t!)),arrow=all.find(i=>i.k==='line'&&(i as {arrow?:boolean}).arrow);
  if(arrow)return reading(labels.slice(1,3),0,arrow.p![0][0]);
  const water=all.filter(i=>i.fill==='c').map(w=>{const b=box(w.p!);return reading(labels.filter(l=>l.at![0]<b.x0&&l.at![0]>b.x0-3),1,b.y1);});
  if(water.length===2)return round(Math.abs(water[0]-water[1])/1000);
  const poured=/(\d+(?:\.\d+)?) ml of water was poured/.exec(text(q));return round(water[0]-(poured?Number(poured[1]):0));},
 'p6-compound-units':q=>{let m=/Express (\d+) (\S+) in \S+ and/.exec(q.prompt);
  if(m){let left=Number(m[1]),n=0;const big=/___ (\S+) ___/.exec(text(q))![1];while(left>=PER[big]){left-=PER[big];n++;}return JSON.stringify([String(n),String(left)]);}
  m=/Express (\d+) (\S+) (\d+) /.exec(q.prompt)!;let total=Number(m[3]);for(let i=0;i<Number(m[1]);i++)total+=PER[m[2]];return total;},
 'p6-volume-from-net':q=>{const all=items(q),sides=all.filter(i=>i.k==='side'),vert=sides.filter(s=>s.a![0]===s.b![0]).map(s=>nums(s.t!)[0]),flat=sides.filter(s=>s.a![1]===s.b![1]).map(s=>nums(s.t!)[0]).sort((a,b)=>a-b),found:number[]=[];
  if(/identical cuboids/.test(text(q))){const n=all.filter(i=>i.fill==='a').length,d=Number(/(\d+) cm deep/.exec(text(q))![1]);for(let b=1;b<60;b++)if(n*b+b===vert[0])found.push(n*b*b*d);return only(found);}
  const [l,W]=flat,[V]=vert;
  if(/open rectangular tank/.test(text(q))){const d=Number(/depth of (\d+)/.exec(text(q))![1]);for(let h=1;h<80;h++)for(let w=1;w<80;w++)if(l+h+h===W&&w+h+h===V)found.push(l*w*(h-d));return only(found);}
  for(let h=1;h<80;h++)for(let w=1;w<80;w++)if(w+l+w+l===W&&w+h+w===V)found.push(l*w*h);return only(found);},
 'p6-cubes-in-box':q=>{const t=text(q),d=/(\d+) cm by (\d+) cm by (\d+) cm/.exec(t)!.slice(1).map(Number),s=Number(/(\d+)-cm cubes/.exec(t+' '+q.prompt)![1]);let all=0,inside=0;
  for(let x=0;x+s<=d[0];x+=s)for(let y=0;y+s<=d[1];y+=s)for(let z=0;z+s<=d[2];z+=s){all++;if(x>0&&y>0&&z>0&&x+s<d[0]&&y+s<d[1]&&z+s<d[2])inside++;}
  return /painted/.test(t)?JSON.stringify([String(all),String(inside)]):all;},
 'p6-rolling-wheel':q=>{const t=text(q),size=/radius (\d+)/.exec(t),round_=(size?2*Number(size[1]):Number(/diameter (\d+)/.exec(t)![1]))*22/7;
  if(/How many complete turns/.test(q.prompt)){const cm=Math.round(Number(/rolls ([\d.,]+) m/.exec(t)![1].replace(/,/g,''))*100);let n=0;while(n*round_<cm-.001)n++;if(Math.abs(n*round_-cm)>.001)throw Error('not whole');return n;}
  if(/Two wheels/.test(t)){let gap=Number(/B (\d+) cm apart/.exec(t)![1]);for(const m of t.matchAll(/rolls (\d+) complete/g))for(let i=0;i<Number(m[1]);i++)gap+=round_;return Math.round(gap);}
  let d=0;for(let i=0;i<Number(/makes (\d+) complete/.exec(t)![1]);i++)d+=round_;return Math.round(d);},
 'p6-base-plus-repeats':q=>{const t=text(q),found:number[]=[];
  if(/cups/.test(t)){const label=(q.picture as {label:string}).label,[p,P,n,Q]=nums(label);
   for(let c=1;c<20;c++){const b=P-(p-1)*c;if(b>0&&b+(n-1)*c===Q){if(/height of one cup/.test(q.prompt))found.push(b);else{const X=Number(/box is (\d+)/.exec(t)![1]);let k=1;while(b+k*c<=X)k++;found.push(k);}}}return only(found);}
  const D=Number(/is (\d+) cm wide/.exec(t)![1]),th=Number(/is ([\d.]+) cm thick/.exec(t)![1]),length=(n:number)=>{let end=D;for(let i=1;i<n;i++)end+=D-th-th;return round(end);};
  if(/How long/.test(q.prompt))return length(Number(/chain of (\d+)/.exec(q.prompt)![1]));
  const L=Number(/chain is ([\d.]+) cm long/.exec(t)![1]);for(let n=1;n<200;n++)if(length(n)===L)found.push(n);return only(found);},
 'p6-rectangle-arrangements':q=>{const all=items(q),boxes=all.filter(i=>i.fill==='b').map(i=>box(i.p!)),sides=all.filter(i=>i.k==='side'),t=text(q),found:(number|string)[]=[];
  if(/large rectangle/.test(t)){const T=Number(/(\d+) cm/.exec(sides[0].t!)![1]),ys=[...new Set(boxes.map(b=>b.y0))],rows=ys.map(y=>boxes.filter(b=>b.y0===y).length).sort((a,b)=>a-b),[p,n]=rows;for(let a=1;a<300;a++)for(let b=1;b<a;b++)if(p*a===T&&n*b===T)found.push(a+b);return only(found);}
  const W=Number(/(\d+) cm wide/.exec(t)![1]),g1=nums(sides[0].t!)[0],g2=nums(sides[1].t!)[0],figA=boxes.filter(b=>b.x0<W),p=new Set(figA.map(b=>b.x0)).size,n=new Set(figA.map(b=>b.y0)).size;
  for(let a=1;a<200;a++)for(let b=1;b<a;b++){const H=p*a+g2;if(p*a===W&&n*b+g1===H)found.push(JSON.stringify([String(W-n*b),String(H/100)]));}return only(found);},
 'p6-liquid-balance':q=>{const t=text(q).replace(/,/g,' ').replace(/(\d) (\d{3})/g,'$1$2');
  if(/drains/.test(t)){const [l,w,h,d,r,min]=nums(t);let water=l*w*d;for(let i=0;i<min;i++)water-=r*1000;let need=0;while(water+need*1000<l*w*h)need++;return need;}
  if(/more water will fill/.test(t)){const [l,w,d,add]=nums(t);let h=d;while(l*w*(h-d)<Math.round(add*1000))h++;if(l*w*(h-d)!==Math.round(add*1000))throw Error('uneven');return h;}
  if(/pail/.test(t)){const [V,s]=nums(t);return (V*1000-s*s*s)/1000;}
  const [s,x,d]=nums(t);let v=0;for(let i=0;i<d;i++)v+=s*s;return v-x;},
 'p6-fill-to-cuboid':q=>{if(q.picture){const rows=(q.picture as unknown as {rows:string[][]}).rows.map(r=>r.slice(1).map(Number)),top=Math.max(...rows.flat());let add=0;for(const r of rows)for(const h of r)for(let z=h;z<top;z++)add++;return add;}
  const [a,b,c,have,s]=nums(text(q));let n=0;for(let x=0;x<a;x+=s)for(let y=0;y<b;y+=s)for(let z=0;z<c;z+=s)n++;return n-have;},
 'p6-ruler-lengths':q=>{const all=items(q),labels=all.filter(i=>i.k==='text'&&/^\d+$/.test(i.t!)),lens=all.filter(i=>i.fill==='b').sort((a,b)=>a.p![0][1]-b.p![0][1]).map(i=>{const b=box(i.p!);return reading(labels,0,b.x1)-reading(labels,0,b.x0);});
  if(/total/.test(q.prompt))return round(lens[0]+lens[1]);if(/longer/.test(q.prompt))return round(Math.abs(lens[0]-lens[1]));return round(only(lens));},
 'p6-mass-of-items':q=>{const t=text(q),n=Number(/(\d+) identical/.exec(t)![1]);
  if(/What is the total/.test(q.prompt)){const [extra,,each]=nums(t);let g=extra;for(let i=0;i<n;i++)g+=each;return g/1000;}
  if(/holds a bottle/.test(t)){const [extra,bottle,,kg]=nums(t),found:number[]=[];for(let e=1;e<2000;e++)if(extra+bottle+n*e===Math.round(kg*1000))found.push(e);return only(found);}
  const [,kg,each]=nums(t);let g=Math.round(kg*1000);for(let i=0;i<n;i++)g-=each;return g;},
};
export default checks;
