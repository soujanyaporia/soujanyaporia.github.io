import type {Check,Seen} from './check';
import {nums} from './check';

type Item={k:string;p?:[number,number][];fill?:string;t?:string;at?:[number,number];dash?:boolean};
const items=(q:Seen)=>(q.picture as {items:Item[]}).items;
const text=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const pair=(...a:number[])=>JSON.stringify(a.map(String));
const sideTexts=(q:Seen)=>items(q).filter(i=>i.k==='side').map(i=>i.t!);
const area=(p:[number,number][])=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0))/2;
const perim=(p:[number,number][])=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+Math.hypot(b[0]-a[0],b[1]-a[1]);},0);
const only=(xs:number[])=>{if(xs.length!==1)throw Error('answers: '+xs.join(','));return xs[0];};

const checks:Record<string,Check>={
 'p3-fence-cover-cost':q=>{
  const n=nums(text(q).replace(/\(a\)|\(b\)/g,''));
  if(q.prompt.startsWith('(a)')){const poly=items(q).find(i=>i.k==='poly')!.p!,c=nums(q.context!.join(' '))[0],per=perim(poly);return pair(per,per*c);}
  if(/square plot/.test(text(q))){const [a,c]=n;let len=0;for(let i=0;i<4;i++)len+=a;return len*c;}
  if(/gate/.test(text(q))){const [l,w,g,c]=n;let len=0;for(const x of [l,w,l,w])len+=x;return (len-g)*c;}
  const [l,w,c]=n;let sq=0;for(let i=0;i<l;i++)for(let j=0;j<w;j++)sq++;return sq*c;
 },
 'p3-wire-several-shapes':q=>{
  const t=text(q),n=nums(q.context!.join(' '));
  if(/metres and centimetres/.test(t)){const [k,l,w]=n;let cm=0;for(let i=0;i<k;i++)cm+=l+l+w+w;return pair(Math.floor(cm/100),cm%100);}
  if(/length of one side/.test(t)){const L=n[0];const ks=Array.from({length:60},(_,i)=>i+1).filter(k=>2*4*k===L);return pair(only(ks),only(ks)**2);}
  if(/wire is left/.test(t)){const [L,a,l,w]=n;return L-4*a-2*(l+w);}
  const [L,a,l]=n;return only(Array.from({length:L},(_,i)=>i+1).filter(w=>4*a+2*(l+w)===L));
 },
 'p3-grid-area-target':q=>{
  const A=items(q).filter(i=>i.k==='poly'&&i.fill==='shade').length,t=text(q);
  if(/perimeter of the rectangle/.test(t)){const s=nums(q.context!.join(' ')).pop()!;const o=only(Array.from({length:A},(_,i)=>i+1).filter(x=>x*s===A));return pair(A,2*(s+o));}
  const k=only(Array.from({length:A},(_,i)=>i+1).filter(x=>x*x===A));
  return /perimeter of the square/.test(t)?pair(A,k+k+k+k):pair(A,k);
 },
 'p3-rectangle-area-relation':q=>{
  const t=text(q);
  if(q.picture){
   const [p,sq]=sideTexts(q).filter(x=>/cm/.test(x)).map(x=>nums(x)[0]);
   const x=only(Array.from({length:400},(_,i)=>i+1).filter(v=>v*p===sq*sq));
   return /perimeter/.test(q.prompt)?2*(x+p):x;
  }
  const [l,w,l2]=nums(q.context!.join(' ')),AR=l*w,AS=/twice/.test(t)?2*AR:/three times/.test(t)?3*AR:AR/2;
  return only(Array.from({length:60},(_,i)=>i+1).filter(b=>b*l2===AS));
 },
 'p3-halved-rectangle':q=>{
  const t=text(q),n=nums(q.context!.join(' '));
  if(/before it was folded/.test(t)){const [a,b]=n;return 2*a*b;}
  if(/folded/.test(t)){const P=n[0],sd=only(Array.from({length:P},(_,i)=>i+1).filter(x=>4*x===P)),sides=[sd,sd/2];return /perimeter of the folded/.test(q.prompt)?2*(sides[0]+sides[1]):sides[0]*sides[1];}
  const P=n[0],w=only(Array.from({length:P},(_,i)=>i+1).filter(x=>2*(2*x+x)===P));return 4*w;
 },
 'p3-corner-cuts':q=>{
  const poly=items(q).find(i=>i.k==='poly'&&i.fill==='a')!.p!,a=area(poly),per=perim(poly);
  if(q.prompt.startsWith('(a)'))return pair(per,a);
  const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),W=Math.max(...xs)-Math.min(...xs),H=Math.max(...ys)-Math.min(...ys);
  const smaller=a<W*H-1e-9,sameP=Math.abs(per-2*(W+H))<1e-9,greaterP=per>2*(W+H)+1e-9;
  if(!smaller)throw Error('area not smaller');
  const want=sameP?'The area is smaller. The perimeter is the same.':greaterP?'The area is smaller. The perimeter is greater.':'The area is smaller. The perimeter is smaller.';
  if(!q.choices!.includes(want))throw Error('no such choice');
  return want;
 },
 'p3-greatest-area-fence':q=>{
  if(q.choices){
   const P=nums(q.context!.join(' '))[0],ss=sideTexts(q).map(x=>nums(x)[0]),letters=items(q).filter(i=>i.k==='text').map(i=>i.t!);
   const areas=letters.map((_,i)=>{const l=ss[2*i],w=ss[2*i+1];if(2*(l+w)!==P)throw Error('perimeter');return l*w;});
   const mx=Math.max(...areas);if(areas.filter(a=>a===mx).length!==1)throw Error('tie');
   return 'Enclosure '+letters[areas.indexOf(mx)];
  }
  const P=nums(q.context!.join(' '))[0],S=P/2;let best=0;for(let l=1;l<S;l++)best=Math.max(best,l*(S-l));return best;
 },
 'p3-square-pieces-from-rectangle':q=>{
  const [L,W,sd]=sideTexts(q).map(x=>nums(x)[0]);let n=0;
  for(let i=0;(i+1)*sd<=L;i++)for(let j=0;(j+1)*sd<=W;j++)n++;
  return /^How many/.test(q.prompt)?n:L*W-n*sd*sd;
 },
 'p3-grid-figure-pairs':q=>{
  const cells=items(q).filter(i=>i.k==='poly').map(i=>[...i.p![0]]),key=(c:number[])=>c[0]+','+c[1],set=new Set(cells.map(key)),seen=new Set<string>();
  const comps:number[][][]=[];
  for(const c of cells){if(seen.has(key(c)))continue;const comp:number[][]=[],stack=[c];seen.add(key(c));
   while(stack.length){const [x,y]=stack.pop()!;comp.push([x,y]);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[x+dx,y+dy];if(set.has(key(n))&&!seen.has(key(n))){seen.add(key(n));stack.push(n);}}}
   comps.push(comp);}
  const letters=items(q).filter(i=>i.k==='text');
  const info=comps.map(comp=>{const bx=comp.reduce((s,c)=>s+c[0],0)/comp.length,by=Math.min(...comp.map(c=>c[1]));
   const t=letters.reduce((b,l)=>Math.hypot(l.at![0]-bx,l.at![1]-by)<Math.hypot(b.at![0]-bx,b.at![1]-by)?l:b);
   const cs=new Set(comp.map(key));let p=0;for(const [x,y] of comp)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!cs.has(key([x+dx,y+dy])))p++;
   return {t:t.t!,a:comp.length,p};}).sort((a,b)=>a.t<b.t?-1:1);
  const hits:string[]=[],tm=/area of (\d+)/.exec(q.prompt);
  for(let i=0;i<info.length;i++)for(let j=i+1;j<info.length;j++){
   const ok=tm?info[i].a+info[j].a===Number(tm[1]):info[i].a===info[j].a&&info[i].p!==info[j].p;
   if(ok)hits.push(`${info[i].t} and ${info[j].t}`);}
  if(hits.length!==1)throw Error('pairs: '+hits.join(' | '));
  return hits[0];
 },
};
export default checks;
