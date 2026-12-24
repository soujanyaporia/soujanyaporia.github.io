import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigureItem,type Pt} from './figure';

/** Angle questions are measured from the drawing; stories are solved by counting through the cases. */
const text=(q:Seen)=>(q.context??[]).join(' ');
const items=(q:Seen)=>(q.picture as {items:FigureItem[]}).items;
const at=(q:Seen,t:string):Pt=>{const i=items(q).find(i=>i.k==='text'&&i.t===t) as {at:Pt}|undefined;if(!i)throw Error('no label '+t);return i.at;};
const pair=(a:string|number,b:string|number)=>JSON.stringify([String(a),String(b)]);
const one=<T,>(found:T[],what:string)=>{if(found.length!==1)throw Error(`${what}: ${found.length} answers ${found.join()}`);return found[0];};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const lines=(q:Seen)=>items(q).flatMap(i=>i.k==='line'?[i.p]:[]);
const same=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.01;
/** The angle the minute and hour hands make at h o’clock, found from the hand positions. */
const hands=(h:number)=>{const d=(h%12)*360/12;return d>180?360-d:d;};

const checks:Record<string,Check>={
 'p6-mx1-draw-angle':q=>{const t=q.prompt+' '+text(q),c=q.angleConstruction!;if(!c.vertexLabel||!c.endLabel)throw Error('labels');
  if(/bigger than a right angle/.test(t))return 90+nums(q.prompt)[0];
  if(/third angle/.test(t)){const [a,b]=nums(/angles of \d+° and \d+°/.exec(t)![0]);for(let z=1;z<180;z++)if(a+b+z===180)return z;}
  return nums(q.prompt)[0];},
 'p6-mx1-settle':q=>{const t=text(q),friends=/^(.*?) agree/.exec(t)![1].split(/, | and /).length,[low,high]=nums(/ratio \d+ : \d+/.exec(t)![0]),back=Number(/\$(\d+)/.exec(t)![1]),part=/a quarter of/.test(t)?1/4:1/2;
  for(let share=1;share<2000;share++){const unpaid=share-share*part,first=unpaid*low/(low+high),second=unpaid-first;if(Math.abs(second-back)<1e-9){if(/cost\?/.test(q.prompt))return share*friends;if(/pay back/.test(q.prompt))return first;return share+first;}}throw Error('no share');},
 'p6-mx1-circle-ratio':q=>{const t=text(q);
  if(/unshaded area/.test(q.prompt)&&/ratio of the shaded/.test(q.prompt)){const [big,...small]=items(q).flatMap(i=>i.k==='circle'?[i]:[]),[a,b]=nums(/ratio \d+ : \d+/.exec(t)![0]);
   for(const [i,c] of small.entries()){if(Math.abs(c.r/big.r-a/b)>1e-9)throw Error('not to scale');if(Math.hypot(c.c[0]-big.c[0],c.c[1]-big.c[1])+c.r>big.r+1e-9)throw Error('outside');if(small.some((o,j)=>j>i&&Math.hypot(o.c[0]-c.c[0],o.c[1]-c.c[1])<o.r+c.r-1e-9))throw Error('overlap');}
   const shade=small.reduce((n,c)=>n+Math.round((c.r*b/big.r)**2),0),rest=b*b-shade,g=gcd(shade,rest);return pair(shade/g,rest/g);}
  if(/radius of circle/.test(q.prompt)){const n=nums(/ratio [\d :]+/.exec(t)![0]),r=items(q).flatMap(i=>i.k==='circle'?[i.r]:[]),L=['A','B','C'],m=/radius of circle ([ABC]) is (\d+)/.exec(t)!,j=L.indexOf(/circle ([ABC])/.exec(q.prompt)![1]),i=L.indexOf(m[1]);
   if(r.some((x,k)=>x*x!==n[k]))throw Error('areas do not match drawing');return Number(m[2])*r[j]/r[i];}
  const [a,b]=nums(/ratio \d+ : \d+/.exec(t)![0]),big=Number(/is ([\d,]+) cm²/.exec(t)![1].replace(/,/g,''));return big-big*(Math.PI*(a/2)**2)/(Math.PI*(b/2)**2);},
 'p6-mx1-rounds':q=>{const t=text(q),take=/(?:takes out) (\d+) .*? and (\d+) /.exec(t)!,p=Number(take[1]),r=Number(take[2]);
  if(/in the ratio/.test(t)){const [a,b]=nums(/ratio \d+ : \d+/.exec(t)![0]),left=nums(/there are \d+ [^.]* left/.exec(t)![0])[0];for(let n=1;n<2000;n++){const B=n*r,A=B*a/b;if(Number.isInteger(A)&&A-n*p===left)return A;}throw Error('none');}
  const times=Number(/are (\d+) times/.exec(t)![1]),both=/there are (\d+) [a-z ]+? and (\d+) [a-z ]+? left/.exec(t),left=both?Number(both[1]):Number(/there are (\d+) [a-z ]+ left/.exec(t)![1]),spare=both?Number(both[2]):0;
  const found:number[]=[];for(let n=1;n<2000;n++){const B=n*r+spare,A=times*B;if(A-n*p===left)found.push(n);}const n=one(found,'turns'),B=n*r+spare;return both?n:pair(B,B*(times+1));},
 'p6-mx1-grid-angle':q=>{
  if(/protractor/.test(q.prompt)){const Q=at(q,'Q'),Y=at(q,'Y'),ang=angleOf(Q,at(q,'P'),at(q,'R')),X=at(q,'X'),P=at(q,'P');if(!same([X[0]-Y[0],X[1]-Y[1]],[P[0]-Q[0],P[1]-Q[1]]))throw Error('arm not copied');
   return `Dot ${one(['A','B','C','D'].filter(l=>Math.abs(angleOf(Y,X,at(q,l))-ang)<.01),'equal angle')}`;}
  const A=at(q,'A'),B=at(q,'B'),want=/is a right/.test(q.prompt)?(a:number)=>Math.abs(a-90)<.01:/acute/.test(q.prompt)?(a:number)=>a<89.9:(a:number)=>a>90.1&&a<179;
  return `Dot ${one(['C','D','E','F'].filter(l=>want(angleOf(B,A,at(q,l)))),'kind of angle')}`;},
 'p6-mx1-clock-hands':q=>{
  if(q.picture){const h=(q.picture as unknown as {minutes:number}).minutes/60;return one(q.choices!.filter(c=>hands(nums(c)[0])===hands(h)),'same angle');}
  if(q.choices){const size=nums(q.prompt)[0];return one(q.choices.filter(c=>hands(nums(c)[0])===size),'time');}
  const size=nums(text(q))[0],found=Array.from({length:12},(_,i)=>i+1).filter(h=>hands(h)===size);if(found.length!==2)throw Error('hours');return pair(found[0],found[1]);},
 'p6-mx1-big-angles':q=>{const marks=items(q).flatMap(i=>i.k==='angle'?[i]:[]),sizes=marks.map(a=>{const x=angleOf(a.at,a.a,a.b);return a.reflex?360-x:x;});
  if(marks.some((a,i)=>!!a.right!==(Math.abs(sizes[i]-90)<.01)))throw Error('square mark');if(sizes.some((x,i)=>!marks[i].right&&Math.abs(x-90)<18))throw Error('too close to 90');
  return sizes.filter(x=>/obtuse/.test(q.prompt)?x>90.1&&x<180:x>90.1).length;},
 'p6-mx1-extend-arms':q=>{const arm=lines(q)[0],[P,O,Q]=arm;
  if(q.choices){const straight=(d:Pt,end:Pt)=>angleOf(O,end,d)>179.99;const hit=['A','B','C','D'].filter(l=>straight(at(q,l),P)||straight(at(q,l),Q));if(hit.length!==2)throw Error('dots');return `${hit[0]} and ${hit[1]}`;}
  const beyond=(p:Pt):Pt=>[2*O[0]-p[0],2*O[1]-p[1]],R=beyond(P),S=beyond(Q);return Math.round(/ROS/.test(q.prompt)?angleOf(O,R,S):angleOf(O,R,Q));},
};
export default checks;
