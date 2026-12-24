import type {Check} from './check';
import {nums} from './check';
const text=(q:{context?:string[];prompt:string})=>[...(q.context??[]),q.prompt].join(' ');
const perms=(a:number[]):number[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
const checks:Record<string,Check>={
 'p5-v3-order-from-clues':q=>{
  const lines=q.context!.slice(1),names=new Set<string>(),rel:[string,string][]=[];
  for(const l of lines){const mm=l.match(/^(\w+) is (\w+) than (\w+)(?: but (\w+) than (\w+))?\.$/);if(!mm)throw Error('clue '+l);
   const up=(w:string)=>['older','taller','heavier'].includes(w);
   const add=(a:string,w:string,b:string)=>{names.add(a);names.add(b);rel.push(up(w)?[a,b]:[b,a]);};
   add(mm[1],mm[2],mm[3]);if(mm[4])add(mm[1],mm[4],mm[5]);}
  const list=[...names];let found:string[][]=[];
  for(const p of permsS(list)){const pos=(x:string)=>p.indexOf(x);if(rel.every(([hi,lo])=>pos(hi)<pos(lo)))found.push(p);}
  if(found.length!==1)throw Error('not one order '+found.length);
  const [,ord,word]=q.prompt.match(/^Who is the (\w+) (\w+)\?$/)!,k=['first','second','third','fourth','fifth'].indexOf(ord)+1;
  const top=['oldest','tallest','heaviest'].includes(word),o=found[0];
  return top?o[k-1]:o[o.length-k];},
 'p5-v3-cube-from-face-areas':q=>{
  const t=q.context!.join(' '),[a1,a2]=nums(t);let faces=6,cubes=1,area=a2;
  if(/joined face to face/.test(t)){cubes=a1;area=a2;const cells=Array.from({length:cubes},(_,i)=>i);faces=0;for(const c of cells)for(const d of [-1,1])if(!cells.includes(c+d))faces+=1;faces=faces+cubes*4;}
  else if(/shaded/.test(t)){faces=a1;area=a2;}else if(/no lid/.test(t)){faces=5;area=a2;}
  const sols:number[]=[];for(let e=1;e<=200;e++)if(faces*e*e===area)sols.push(e);
  if(sols.length!==1)throw Error('edge not unique');return cubes*sols[0]**3;},
 'p5-v3-water-through-opening':q=>{
  const t=text(q),g=(re:RegExp)=>{const mm=t.match(re);if(!mm)throw Error('no '+re);return mm.slice(1).map(Number);};
  const [l,w,H]=g(/Tank A is (\d+) cm long, (\d+) cm wide and (\d+) cm high/),[o]=g(/opening (\d+) cm above/);
  const bb=t.match(/[Bb]ase is (\d+) cm by (\d+) cm/),lb=bb?Number(bb[1]):0,wb=bb?Number(bb[2]):0;
  let vol=0;const cap=l*w*o;
  if(/full of water/.test(t))vol=l*w*H;else{const [d]=g(/water (\d+) cm deep in Tank A/),[n,c]=g(/(\d+) cups of water are poured into Tank A\. Each cup holds (\d+) cm/);vol=l*w*d;for(let i=0;i<n*c;i++)vol++;}
  const out=Math.max(0,vol-cap);
  return /How high/.test(q.prompt)?out/(lb*wb):out;},
 'p5-v3-objects-with-width':q=>{
  const t=text(q);
  if(/posts stand/.test(t)&&/gap between/.test(t)){const [n,w,g]=nums(t);let pos=0;for(let i=0;i<n;i++){pos+=w/100;if(i<n-1)pos+=g;}return Number(pos.toFixed(3));}
  if(/posts stand/.test(t)){const [n,w,c]=nums(t);const centres:number[]=[];for(let i=0;i<n;i++)centres.push(i*c);return Number((centres[n-1]-centres[0]+w/100).toFixed(3));}
  if(/cones/.test(t)){const [L,w,g]=nums(t),Lc=Math.round(L*100),gc=Math.round(g*100);for(let n=2;n<2000;n++)if(n*w+(n-1)*gc>=Lc){return n;}throw Error('none');}
  const [n,s,k]=nums(t),side=Math.round((n-1)*s*100),m=n-k-1;for(let c=1;c<=side;c++)if(c*m===side)return c/100;throw Error('none');},
 'p5-v3-best-container-for-cubes':q=>{
  const N=nums(q.context![0])[0],rows=(q.picture as {rows:string[][]}).rows;let best='',bv=Infinity,cnt=0;
  for(const r of rows){const [a,b,c]=r.slice(1).map(Number),held=Math.floor(a)*Math.floor(b)*Math.floor(c);if(held>=N){const left=a*b*c-N;if(left<bv){bv=left;best=r[0];cnt=1;}else if(left===bv)cnt++;}}
  if(cnt!==1)throw Error('tie');return 'Container '+best;},
 'p5-v3-cube-from-edge-length':q=>{
  const t=text(q),n=nums(t);let total:number;
  if(/bow/.test(t))total=(n[0]-n[1])/8;else if(/left over/.test(t))total=(n[0]-n[1])/12;else total=n[0]/12;
  for(let e=1;e<=200;e++)if(e===total)return e**3;throw Error('edge not whole');},
 'p5-v3-water-levels-equal':q=>{
  const [lA,wA,H,lB,wB]=nums(q.context!.slice(0,2).join(' ')),a=lA*wA,b=lB*wB;let h10=-1;
  for(let x=1;x<=H*10;x++){const h=x/10,fromA=a*(H-h),inB=b*h;if(Math.abs(fromA-inB)<1e-6){h10=x;break;}}
  if(h10<0)throw Error('no level');const h=h10/10;
  if(/How much water/.test(q.prompt))return b*h;if(/By how many/.test(q.prompt))return H-h;return h;},
 'p5-v3-most-blocks-in-box':q=>{
  const t=q.context!.join(' '),n=nums(t),[a,b,c]=n,dims=/cube-shaped/.test(t)?[n[3],n[3],n[3]]:[n[3],n[4],n[5]];let best=0;
  for(const p of perms([a,b,c])){let k=1;for(let i=0;i<3;i++){let cnt=0;while((cnt+1)*p[i]<=dims[i])cnt++;k*=cnt;}if(k>best)best=k;}return best;},
 'p5-v3-solid-of-two-cuboids':q=>{
  const lab=(q.picture as {label:string}).label,D=nums(q.context!.join(' '))[0],n=nums(lab);
  if(/one on top of the other/.test(lab)){const [L1,h1,L2,H]=n;return D*L1*h1+D*L2*(H-h1);}
  const [a,H,h,W]=n;return D*a*H+D*(W-a)*h;},
 'p5-v3-bottle-turned-over':q=>{
  const lab=(q.picture as {label:string}).label,[s,H,d1,d2]=nums(lab).filter((_,i)=>i!==undefined);
  // label numbers: cube edge, bottle height, depth upright, depth upside down
  const water=s*s*d1,air=s*s*(H-d2),cap=water+air;
  return /top part/.test(q.prompt)?cap-s**3:cap;},
};
function permsS(a:string[]):string[][]{return a.length<2?[a]:a.flatMap((x,i)=>permsS([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));}
export default checks;
