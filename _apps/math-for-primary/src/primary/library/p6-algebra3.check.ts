import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const only=(lo:number,hi:number,ok:(n:number)=>boolean)=>{const f:number[]=[];for(let i=lo;i<=hi;i++)if(ok(i))f.push(i);if(f.length!==1)throw Error(`${f.length} answers`);return f[0];};
/** Evaluates a written expression such as $(15 + 9f) at a value of the letter. */
const at=(e:string,x:number)=>{const s=e.replace(/\$/g,'').replace(/−/g,'-').replace(/×/g,'*').replace(/(\d)([a-z])/g,'$1*$2').replace(/[a-z]/g,String(x));if(!/^[\d+\-*() .]+$/.test(s))throw Error('bad '+s);return Function(`return ${s}`)() as number;};
const pickByValue=(q:Seen,f:(x:number)=>number)=>{const ok=(q.choices??[]).filter(c=>[1,2,5,9].every(x=>at(c,x)===f(x)));if(ok.length!==1)throw Error(`${ok.length} matching choices`);return ok[0];};
const divs=(n:number)=>{const o:number[]=[];for(let i=1;i<=n;i++)if(n%i===0)o.push(i);return o;};

const checks:Record<string,Check>={
 'p6-factor-multiple-constraints':q=>{
  const c=q.context??[];
  if(/smallest possible/.test(q.prompt)){const [a,t]=nums(c[0]),[b,N]=nums(c[1]),[u]=nums(c[2]);let A=t+1;while(A%a)A++;let B=u+1;while(B%b||N%B)B++;return A+B;}
  if(/How many/.test(q.prompt)){const [N]=nums(c[0]),[p]=nums(q.prompt);return divs(N).filter(f=>f%p===0).length;}
  const [G,L]=nums(c[1]),[p]=nums(c[2]),[N]=nums(c[3]);return only(G+1,L-1,n=>n%p===0&&N%n===0);
 },
 'p6-two-set-overlap':q=>{
  const c=q.context??[],[T]=nums(c[0]),[a,b]=nums(c[1]);
  if(/All of them/.test(c[2])){return only(0,Math.min(a,b),both=>a+b-both===T);}
  const [n]=nums(c[2]);
  if(/but not|only/.test(q.prompt)){const U=T-n;return only(0,a,x=>{const both=a-x;return both>=0&&x+b===U;});}
  return only(0,Math.min(a,b),both=>(a-both)+(b-both)+both+n===T);
 },
 'p6-missing-common-multiplier':q=>{
  const [lhs,rhs]=q.display!.split('=').map(s=>s.trim()),R=Number(rhs.replace(/,/g,''));
  const terms=lhs.replace(/,/g,'').split(/\s+(?=[+−-]\s)/).map(t=>t.trim());
  const ev=(x:number)=>{let tot=0;for(const t of terms){const neg=/^[−-]/.test(t),body=t.replace(/^[+−-]\s*/,''),f=body.split('×').map(u=>u.trim()),v=f.reduce((a,u)=>a*(u==='□'?x:Number(u)),1);tot+=neg?-v:v;}return tot;};
  return only(0,200,x=>ev(x)===R);
 },
 'p6-revenue-split-total':q=>{
  const c=q.context??[],t=text(q),[N]=nums(c[0]);
  if(!q.choices){const [k,p]=nums(c[1]),[qq]=nums(c[2]);let sum=0;for(let i=0;i<N;i++)sum+=i<k?p:qq;return sum;}
  const k=nums(c[1])[0];
  if(/at \$f each\./.test(c[1])){const qq=nums(c[2])[0];return pickByValue(q,f=>k*f+(N-k)*qq);}
  const p=nums(c[1])[1];void t;return pickByValue(q,f=>k*p+(N-k)*f);
 },
 'p6-scaled-then-reduced':q=>{
  const c=q.context??[],t=text(q),k=/twice/.test(t)?2:Number(/(\d+) times as many/.exec(t)![1]),dd=Number(/has (\d+) fewer/.exec(t)![1]);
  if(q.choices){const f=/more/.test(q.prompt)?(h:number)=>(k*h-dd)-h:(h:number)=>h+k*h+(k*h-dd);return pickByValue(q,f);}
  const h=nums(c[0])[0],tot=h+k*h+(k*h-dd);
  if(/average/.test(q.prompt))return tot/3;
  return (k*h-dd)-h;
 },
 'p6-unequal-members-allocation':q=>{
  const c=q.context??[],[T]=nums(c[0]),[x,y]=nums(c[1]),dd=nums(c[2])[0];
  const g1p=/some (\w+) and (\w+)\./.exec(c[0])![1];
  const firstMore=new RegExp(`more ${g1p} than`).test(c[2]);
  const sols:[number,number][]=[];
  for(let c1=1;c1<=T;c1++){const c2=firstMore?c1-dd:c1+dd;if(c2<1)continue;if(c1*x+c2*y===T)sols.push([c1,c2]);}
  if(sols.length!==1)throw Error('answers '+sols.length);
  const [c1,c2]=sols[0];
  if(/altogether/.test(q.prompt))return c1+c2;
  const asked=q.prompt.includes(` ${g1p} were`)?c1:c2;return asked;
 },
 'p6-fewest-packs-sizes':q=>{
  const c=q.context??[],[T]=nums(c[0]),[s,m,l]=nums(c[1]),must=/At least one/.test(c[2]),most=/greatest/.test(q.prompt);
  let best:number|null=null;
  for(let i=must?1:0;i*s<=T;i++)for(let j=must?1:0;i*s+j*m<=T;j++){const rest=T-i*s-j*m;if(rest<0||rest%l)continue;const k=rest/l;if(must&&k<1)continue;const n=i+j+k;if(best===null||(most?n>best:n<best))best=n;}
  if(best===null)throw Error('no packing');return best;
 },
 'p6-mistaken-divisor':q=>{
  const c=q.context??[],[d2]=nums(c[0]),[d1,q1]=nums(c[1]);
  const N=q1*d1,right=N/d2;if(!Number.isInteger(right))throw Error('not whole');
  if(/number .* had to divide/.test(q.prompt))return N;
  if(/difference/.test(q.prompt))return Math.abs(right-q1);
  return right;
 },
 'p6-container-common-mass':q=>{
  const c=q.context??[],t=text(q),g1=nums(c[0])[0],g2=nums(c[1])[0],k=/twice/.test(c[2])?2:nums(c[2])[0];
  void t;
  const sols:number[]=[];for(let tare=0;tare<g1;tare++){const a=g1-tare,b=g2-tare;if(b===k*a)sols.push(tare);}
  if(sols.length!==1)throw Error('tare '+sols.length);
  const tare=sols[0],a=g1-tare,b=g2-tare;
  if(/empty/.test(q.prompt))return tare;
  const asksB=q.prompt.includes(q.prompt.match(/of (\w+)’s/)![1])&&new RegExp(`${q.prompt.match(/of (\w+)’s/)![1]} packs`).test(c[1]);
  return asksB?b:a;
 },
 'p6-multiples-from-difference':q=>{
  const c=q.context??[],[p,qq]=nums(c[1]),[D]=nums(c[2]);
  const u=only(1,5000,u=>p*u-qq*u===D);
  const names=/^(\w+) has/.exec(c[1])![1];
  if(/one /.test(q.prompt))return u;
  if(/altogether/.test(q.prompt))return (p+qq)*u;
  return q.prompt.includes(names)?p*u:qq*u;
 },
 'p6-opposite-sides-letters':q=>{
  const exps=[...(q.context![1]).matchAll(/\((\d*)([a-z]) ([+−]) (\d+)\)/g)].map(m=>({a:m[1]===''?1:Number(m[1]),s:m[3]==='−'?-Number(m[4]):Number(m[4])}));
  const [AB,DC,BC]=exps;
  const y=only(1,500,y=>AB.a*y+AB.s===DC.a*y+DC.s);
  const ab=AB.a*y+AB.s,bc=BC.a*y+BC.s;
  if(/value of/.test(q.prompt))return y;
  if(/perimeter/.test(q.prompt))return 2*(ab+bc);
  return bc;
 },
};
export default checks;
