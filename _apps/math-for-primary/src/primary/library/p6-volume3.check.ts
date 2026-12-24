import type {Check,Seen} from './check';
import {nums} from './check';
/** Each answer is found again from the words and drawing alone, by trying values or counting. */
const text=(q:Seen)=>q.context!.join(' ');
const N=(q:Seen)=>nums(text(q).replace(/\([^)]*\)/g,''));
type Item={k:string;p?:number[][];t?:string;at?:number[];fill?:string};
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const only=<T,>(list:T[])=>{if(list.length!==1)throw Error(`${list.length} answers`);return list[0];};
const upTo=(n:number)=>Array.from({length:n},(_,i)=>i+1);
const clean=(x:number)=>Number(x.toFixed(3));

const checks:Record<string,Check>={
 'p6-v3-cube-from-areas':q=>{const x=N(q).pop()!,total=/6 faces/.test(text(q));return only(upTo(200).filter(s=>s*s*(total?6:1)===x))**3;},
 'p6-v3-cube-from-edges':q=>{
  if(!q.picture)return only(upTo(200).filter(s=>12*s===N(q)[0]))**3;
  // Count the unit edges that lie on one square only: that is the outside of the net.
  const sq=items(q).filter(i=>i.k==='poly'),edge=new Map<string,number>();let side=0;
  for(const i of sq){const p=i.p!;const xs=p.map(a=>a[0]);side=Math.max(...xs)-Math.min(...xs);
   for(let k=0;k<4;k++){const a=p[k],b=p[(k+1)%4],key=[a,b].map(z=>z.map(v=>Math.round(v*100)).join(',')).sort().join('|');edge.set(key,(edge.get(key)??0)+1);}}
  const outside=[...edge.values()].filter(c=>c===1).length,P=nums(q.context!.join(' ')).pop()!;
  return only(upTo(100).filter(s=>s*outside===P&&s===side))**3;},
 'p6-v3-cube-surface-volume':q=>{const t=text(q),k=/seven times/.test(t)?7:/six times/.test(t)?6:/five times/.test(t)?5:/four times/.test(t)?4:/three times/.test(t)?3:/twice/.test(t)?2:/half/.test(t)?0.5:/one third/.test(t)?1/3:1,s=only(upTo(500).filter(s=>Math.abs(s**3-k*6*s*s)<1e-9));return /edge/.test(q.prompt)?s:/surface/.test(q.prompt)?6*s*s:s**3;},
 'p6-v3-read-beaker':q=>{
  const it=items(q),labels=it.filter(i=>i.k==='text'&&/^[\d.]+$/.test(i.t!)).map(i=>[Number(i.t),i.at![1]]),water=it.find(i=>i.k==='poly'&&i.fill==='c')!.p!;
  const [v0,y0]=labels[0],[v1,y1]=labels[1],top=Math.max(...water.map(p=>p[1])),value=v0+(top-y0)*(v1-v0)/(y1-y0),litres=it.some(i=>i.t==='ℓ'),read=clean(litres?value*1000:value);
  if(/base area/.test(q.prompt)){return read/N(q)[0]!;}
  return read;},
 'p6-v3-baseline-increments':q=>{const n=N(q);
  if(/bottle/.test(text(q))){const [T,a,b,d,left]=n;return only(upTo(5000).map(x=>x*50).filter(s=>a*(s+d)+b*s+left===T));}
  const [m,pieces,d]=n,total=Math.round(m*100);return only(upTo(total).filter(s=>Array.from({length:pieces},(_,i)=>s+i*d).reduce((x,y)=>x+y,0)===total));},
 'p6-v3-shortfall-excess':q=>{const [a,b,X,p,qq]=N(q);const S=only(upTo(5000).filter(s=>a*(s+p+qq)+b*s===X));return JSON.stringify([String(p+qq),String(clean((X+S+qq)/1000))]);},
 'p6-v3-bottle-upside-down':q=>{const [x,h,g]=N(q);
  if(/\(a\)/.test(q.prompt)){const A=x/h;return JSON.stringify([String(A),String(clean(x+A*g))]);}
  return only(upTo(500).filter(A=>A*(h+g)===x))*h;},
 'p6-v3-cuboid-face-areas':q=>{const [a,b,c]=N(q);
  const sols=upTo(60).flatMap(L=>a%L===0&&b%L===0?[[L,a/L,b/L]]:[]).filter(([,B,H])=>B*H===c);
  if(q.prompt.startsWith('What is the volume'))return only(sols.map(([L,B,H])=>L*B*H));
  return JSON.stringify(only(sols.map(([L,B,H])=>[String(L),String(B),String(H)])));},
 'p6-v3-equal-steps':q=>{const t=text(q),n=N(q);
  if(/staircase has/.test(t))return n[1]*100/n[0]/1;
  if(/piled up/.test(t))return clean(n[1]*10/n[0]);
  const [k,r,u,d]=n;let area=0;for(let i=1;i<=k;i++)for(let col=0;col<u;col++)area+=i*r;return area*d;},
 'p6-v3-equally-spaced':q=>{const t=text(q),[L,d]=N(q),cm=Math.round(L*100);if(cm%d)throw Error('uneven');const gaps=cm/d;
  return /One is at each end/.test(t)?gaps+1:/none at the far end/.test(t)?gaps:/None is at either end/.test(t)?gaps-1:gaps;},
 'p6-v3-square-prism':q=>{const n=N(q),t=text(q).replace(/\([^)]*\)/g,'');
  if(/height of the tank is/.test(t)){const [V,h]=n;return only(upTo(200).filter(s=>s*s*h===V));}
  const capNum=nums(t.match(/capacity of the tank is ([\d,.]+)/)![1])[0],cm3=/ℓ/.test(t)?capNum*1000:capNum,k=/twice/.test(t)?2:Number(t.match(/(\d) times/)![1]);return only(upTo(200).filter(s=>k*s**3===cm3))**2;},
 'p6-v3-volume-units':q=>{const t=text(q),n=N(q);
  if(/How many litres/.test(q.prompt)&&/long/.test(t))return clean(n[0]*n[1]*n[2]/1000);
  if(/How many litres/.test(q.prompt))return clean(n[0]/1000);
  if(/ml of milk|ℓ \d+ ml/.test(t))return n[0]*1000+n[1];
  return clean(n[0]*1000);},
 'p6-v3-stacked-tank':q=>{const n=N(q),secs=[[n[0],n[1]],[n[2],n[3]],[n[4],n[5]]],d=n[6],V=n[7]*1000;let water=V,level=0;
  for(const [w,h] of secs){const room=w*d*h;if(water>=room){water-=room;level+=h;}else{level+=water/(w*d);water=0;break;}}
  if(water>0)throw Error('overflows');return clean(level);},
 'p6-v3-equal-gaps':q=>{const [n,w,S]=N(q),t=text(q),gaps=/neighbours/.test(t)?n+1:n-1;return clean((S-n*w)/gaps);},
 'p6-v3-delayed-inflow':q=>{const [lA,wA,lB,wB,rA,rB,t]=N(q);
  for(let T=0;T<=2000;T++){const hA=1000*rA*(T+t)/(lA*wA),hB=1000*rB*T/(lB*wB);if(T>0&&Math.abs(hA-hB)<1e-9)return clean(hB);}
  throw Error('never equal');},
 'p6-v3-depth-offsets':q=>{const [a,b,c,V,p,qq]=N(q);const L=only(upTo(2000).map(x=>x/4).filter(L=>Math.abs(a*(L+qq)+b*(L+p)+c*L-V)<1e-9));return clean(a*(L+qq)-c*L);},
};
export default checks;
