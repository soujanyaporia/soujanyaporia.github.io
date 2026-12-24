import type {Check,Seen} from './check';
import {nums} from './check';

/** Every answer is found again by trying whole numbers until the story fits. */
const words=(q:Seen)=>(q.context??[]).join(' ');
const pairs=(t:string)=>[...t.matchAll(/(\d+) : (\d+)/g)].map(x=>[Number(x[1]),Number(x[2])]);
const mult=(t:string)=>t==='twice'?2:Number(t.replace(/\D/g,''));
const sr=(...v:number[])=>{for(let d=Math.max(...v);d>0;d--)if(v.every(x=>x%d===0))return v.map(x=>x/d).join(' : ');throw Error('no ratio');};
const one=<T,>(found:T[],what:string)=>{if(found.length!==1)throw Error(`${found.length} ${what}: ${JSON.stringify(found.slice(0,4))}`);return found[0];};
/** Area of a polygon from its corners. */
const area=(p:number[][])=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0))/2;
type Item={k:string;p?:number[][];fill?:string;dash?:boolean;thin?:boolean;t?:string};

const checks:Record<string,Check>={
 'p6-ratio-transfer-composite':q=>{
  const w=words(q),k=mult(w.match(/there were (twice|\d+ times) as many/)![1]),[[a,b],[p,r]]=pairs(w),f=w.match(/(\d+)\/(\d+) of the/)!,n=Number(f[1]),d=Number(f[2]),T=Number(w.match(/ had (\d+) /)![1]);
  const found:number[][]=[];
  for(let u=1;u<=400;u++){const lemons=b*u;if((lemons*n)%d)continue;const t=lemons*n/d;if(a*u+lemons-t!==T)continue;for(let x=1;x<=3000;x++)if(k*x*r===p*(x+t))found.push([u,x,t]);}
  const [u,x,t]=one(found,'solutions');
  return /at first/.test(q.prompt)?(a+b)*u+(k+1)*x:(k+1)*x+t;
 },
 'p6-ratio-capacity-remaining':q=>{
  const w=words(q),e=mult(w.match(/uses (twice|\d+ times) as many/)![1]),[c,d,W,Q,P]=nums(w.split('So far')[1]);
  const beads=one([...Array(60).keys()].filter(s=>s>0&&s*(e*c+d)===W),'bead counts');
  return JSON.stringify([String(e*c),String(Q*e*beads+P*beads-W)]);
 },
 'p6-ratio-left-and-spent':q=>{
  const w=words(q),[A,B]=w.match(/^(\w+) and (\w+) took/)!.slice(1),T=nums(w.match(/\$([\d,]+) altogether/)![1])[0],m1=mult(w.match(/left was (twice|\d+ times)/)![1]),m2=mult(w.match(/spent was (twice|\d+ times)/)![1]),L=nums(w.match(/\$([\d,]+) left/)![1])[0];
  const found:number[]=[];
  for(let C=1;C<T;C++){const D=T-C;if(C%(m1+1)||D%(m2+1))continue;if(C*m1/(m1+1)+D/(m2+1)===L)found.push(C);}
  const C=one(found,'amounts');void A;
  return q.prompt.includes(B)?T-C:C;
 },
 'p6-ratio-coupled-gifts-losses':q=>{
  const w=words(q),A=w.match(/^(\w+) bought/)![1],f=[...w.matchAll(/(\d+)\/(\d+) of them/g)].map(x=>[Number(x[1]),Number(x[2])]),[l1,l2]=[...w.matchAll(/lost (\d+)/g)].map(x=>Number(x[1])),[[p,qq],[r,s]]=pairs(w),[[n1,d1],[n2,d2]]=f;
  const found:number[][]=[];
  for(let a=1;a<=400;a++){if((a*n1)%d1)continue;const X=a*(d1-n1)/d1-l1,Y=a*n1/d1;if(X<=0)continue;
   for(let e=1;e<=400;e++){if((e*n2)%d2)continue;const Z=e*n2/d2,V=e*(d2-n2)/d2-l2;if(V<=0)continue;if(X*qq===Z*p&&Y*s===V*r)found.push([a,e]);}}
  const [a,e]=one(found,'purchases');
  return q.prompt.includes(A)?a:e;
 },
 'p6-ratio-shaded-subdivision':q=>{
  const items=(q.picture as unknown as {items:Item[]}).items.filter(i=>i.k==='poly'),[a,b]=nums(words(q)).slice(0,2).length===2?nums(words(q)):[0,0];
  const all=items.flatMap(i=>i.p!),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),total=(Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys)),shade=items.filter(i=>i.fill==='shade').reduce((s,i)=>s+area(i.p!),0);
  const den=2*a*b,got=Math.round(shade/total*den);if(Math.abs(shade/total*den-got)>1e-6)throw Error('not whole parts');
  return sr(got,den-got);
 },
 'p6-ratio-feasible-total':q=>{
  const w=words(q),k=mult(w.match(/There are (twice|\d+ times)/)![1]),[[a,b],[c,d]]=pairs(w),girls=/girls/.test(q.prompt),possible=new Set<number>();
  for(let N=1;N<=1500;N++){const M=k*N;if((N*a)%(a+b)||(M*c)%(c+d))continue;const boys=N*a/(a+b)+M*c/(c+d),girl=N*b/(a+b)+M*d/(c+d);possible.add(girls?girl:boys);}
  return one((q.choices??[]).filter(x=>possible.has(Number(x))),'possible options');
 },
 'p6-ratio-overlap-from-unshaded':q=>{
  const w=words(q),s=Number(w.match(/square is (\d+) cm/)![1]),[[r1,r2],[u1,u2]]=pairs(w),S=s*s,found:number[]=[];
  for(let O=1;O<S;O++){const R=S*r1/r2;if(!Number.isInteger(R)||O>=R)continue;if((R-O)*u2===(S-O)*u1)found.push(O);}
  const O=one(found,'overlaps'),shade=(q.picture as unknown as {items:Item[]}).items.find(i=>i.fill==='shade')!;
  if(Math.abs(area(shade.p!)-O)>1e-9)throw Error('figure does not match');
  return O;
 },
 'p6-ratio-aligned-strips':q=>{
  const items=(q.picture as unknown as {items:Item[]}).items,L=Number(words(q).match(/is (\d+) cm long/)![1]),polys=items.filter(i=>i.k==='poly'),top=polys.find(i=>i.fill==='a')!,bot=polys.find(i=>i.fill==='b')!;
  const ticks=items.filter(i=>i.k==='line'&&i.thin),inBand=(band:Item)=>ticks.filter(t=>t.p![0][1]>=Math.min(...band.p!.map(x=>x[1]))-1e-9&&t.p![1][1]<=Math.max(...band.p!.map(x=>x[1]))+1e-9),
   topTicks=inBand(top).length-1,botTicks=inBand(bot).length-1,dashed=items.filter(i=>i.dash).map(i=>i.p![0][0]).sort((x,y)=>x-y),span=dashed[1]-dashed[0],wTop=top.p![1][0]-top.p![0][0],wBot=bot.p![1][0]-bot.p![0][0];
  if(Math.abs(wTop/topTicks*topTicks-wTop)>1e-9)throw Error('ticks');
  const kt=Math.round(span/(wTop/topTicks)),kb=Math.round(span/(wBot/botTicks)),spanCm=kt*L/topTicks,M=spanCm/kb*botTicks;
  if(Math.abs(wBot/wTop*L-M)>1e-6)throw Error('figure is not to scale');
  return M;
 },
 'p6-ratio-notes-spent-left':q=>{
  const w=words(q),k=mult(w.match(/had (twice|\d+ times) as many \$10/)![1]),a=mult(w.match(/used (twice|\d+ times) as many \$5/)![1]),price=nums(w.match(/cost \$([\d,]+)/)![1])[0],fr=w.match(/(\d+)\/(\d+) of the number/)!,p=Number(fr[1]),qq=Number(fr[2]);
  const u=one([...Array(400).keys()].filter(x=>x>0&&x*(10+5*a)===price),'used'),found:number[][]=[];
  for(let f=1;f<=3000;f++){const five=f-a*u,ten=k*f-u;if(five>0&&ten>0&&five*qq===ten*p)found.push([f,5*five+10*ten]);}
  const [f,money]=one(found,'amounts');
  return JSON.stringify([String(f),String(money)]);
 },
 'p6-ratio-false-statement':q=>{
  const F:Record<string,number>={cm:100,g:1000,min:60,'mℓ':1000};
  const bad=(q.choices??[]).filter(c=>{
   const e=c.match(/^(\d+) : (\d+) = (\d+) : (\d+)$/);if(e)return Number(e[1])*Number(e[4])!==Number(e[2])*Number(e[3]);
   const u=c.match(/^(\d+) (\S+) to (\d+) (\S+) is (\d+) : (\d+)$/);if(!u)throw Error('statement '+c);
   return Number(u[1])*F[u[4]]*Number(u[6])!==Number(u[3])*Number(u[5]);});
  return one(bad,'false statements');
 },
 'p6-ratio-reverse-two-stages':q=>{
  const w=words(q),[[a,b],[p,r]]=pairs(w),f=w.match(/(\d+)\/(\d+) of the/)!,n=Number(f[1]),d=Number(f[2]),bought=w.match(/bought (\d+) more .*? and (\d+) more/)!,mm=Number(bought[1]),nn=Number(bought[2]),names=w.match(/number of (.+?) to the number of (.+?) at a/)!;
  const found:number[]=[];
  for(let u=1;u<=3000;u++){const O=a*u;if((O*(d-n))%d)continue;const O1=O*(d-n)/d;if((O1*r)%p)continue;const A1=O1*r/p;if(b*u>A1&&O1+mm===A1+nn)found.push(u);}
  const u=one(found,'starts');
  return q.prompt.includes(`many ${names[2]} `)?b*u:a*u;
 },
};
export default checks;
