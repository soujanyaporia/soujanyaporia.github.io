import type {Check,Seen} from './check';
import {nums} from './check';

/** Each answer is found again by trying every possible number, or by reading the drawing. */
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const g=(a:number,b:number):number=>b?g(b,a%b):Math.abs(a);
const frac=(n:number,d:number)=>{const k=g(n,d)||1;return d/k===1?String(n/k):`${n/k}/${d/k}`;};
const only=<T,>(found:T[]):T=>{if(found.length!==1)throw Error(`${found.length} answers`);return found[0];};
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
type Fig={items:any[]};
const items=(q:Seen)=>(q.picture as unknown as Fig).items;

const checks:Record<string,Check>={
 'p5-pie-equal-categories':q=>{
  const it=items(q),name=/sold was (.+)\? Give/.exec(q.prompt)![1],t=only(it.filter(i=>i.k==='text'&&i.t===name));
  let a=Math.atan2(t.at[1],t.at[0])*180/Math.PI;if(a<0)a+=360;
  const s=only(it.filter(i=>i.k==='sector'&&i.from<=a&&a<=i.to));return frac(Math.round(s.to-s.from),360);
 },
 'p5-fraction-denominator-changed':q=>{
  const [d,k,p,qq]=nums(ctx(q)),add=/added/.test(ctx(q));
  const f=range(2,600).flatMap(D=>{const n=D-d;return n>=1&&n*qq===p*(add?D+k:D-k)?[`${n}/${D}`]:[];});return only(f);
 },
 'p5-savings-withdraw-deposit':q=>{
  const [a,b,S,L,c,d,E]=nums(ctx(q)),Sv=only(range(1,30000).filter(x=>x*a%b===0&&x*a/b===S+L)),R=Sv-S-L;
  if(/at first/.test(q.prompt))return Sv;
  return only(range(1,30000).filter(y=>y*c%d===0&&R+y*c/d===E));
 },
 'p5-glasses-two-groups-mixture':q=>{
  const [N,a,b,c,d,G]=nums(ctx(q)),sols=range(0,N).filter(girls=>{const boys=N-girls;return girls*a%b===0&&boys*c%d===0&&girls*a/b+boys*c/d===G;}),girls=only(sols),boys=N-girls;
  if(/fraction/.test(q.prompt))return frac(boys,N);if(/girls wear/.test(q.prompt))return girls*a/b;return boys-boys*c/d;
 },
 'p5-sold-fractions-composition':q=>{
  const [a,b,c,d,p,qq,X]=nums(ctx(q)),found:{A:number;O:number}[]=[];
  for(let A=b;A<=1500;A+=b)for(let O=d;O<=1500;O+=d){const sa=A*a/b,so=O*c/d;if(so*qq===p*(sa+so)&&(X===undefined||sa+so===X))found.push({A,O});}
  if(X!==undefined){const f=only(found);return f.A+f.O;}
  const fr=new Set(found.map(f=>frac(f.A*a/b+f.O*c/d,f.A+f.O)));return only([...fr]);
 },
 'p5-inequality-true-false-tell':q=>{
  const c=ctx(q),fr=[...c.matchAll(/(\d+)\/(\d+)/g)].map(m=>[Number(m[1]),Number(m[2])]),[[cn,cd],[wn,wd]]=fr,L=cd*wd/g(cd,wd),stmt=/“(.+)”/.exec(q.prompt)![1],truth=new Set<boolean>();
  for(let k=1;k<=6;k++){const N=2*L*k,kids=N*cn/cd,women=N*wn/wd,men=N-kids-women;
   for(let girls=1;2*girls<kids;girls++){truth.add(/as many men/.test(stmt)?men===women:/more men than girls/.test(stmt)?men>girls:girls>men);}}
  return truth.size>1?'Impossible to tell':truth.has(true)?'True':'False';
 },
 'p5-region-pair-fraction':q=>{
  const it=items(q),w=it.filter(i=>i.k==='side').sort((a,b)=>a.a[0]-b.a[0]).map(i=>Number(i.t)),[p,qq]=nums(q.prompt),W=w.reduce((a,b)=>a+b,0),out:string[]=[];
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if((w[i]+w[j])*qq===p*W)out.push(`${'ABCD'[i]} and ${'ABCD'[j]}`);return only(out);
 },
 'p5-salary-spending-price-mix':q=>{
  const [a,b,c,d,L,M,n,x,y]=nums(ctx(q)),S=only(range(1,30000).filter(s=>s*(b-a)*(d-c)===L*b*d)),c2=ctx(q);
  const asked=[...c2.matchAll(/each (\w+?)s? cost \$(\d+)/gi)].find(m=>new RegExp(`\\b${m[1]}s?\\b`).test(q.prompt))!,price=Number(asked[2]),cnt=only(range(0,n).filter(p=>p*y+(n-p)*x===M)),dear=price===y?cnt:n-cnt;
  return /How many/.test(q.prompt)?dear:frac(dear*price,S);
 },
 'p5-price-ratio-spending-fraction':q=>{
  const [k,a,b,p1,q1,c,d,p2]=nums(ctx(q));
  return only(range(1,300).filter(x=>{const F=k*p1+q1;if(F*b%a)return false;const M=F*b/a,rem=M-F;return rem*c%d===0&&rem*c/d===k*p2+x;}))+q1;
 },
 'p5-tank-fraction-after-inflow':q=>{
  const [V,r,t]=nums(ctx(q));let vol=V;for(let i=0;i<t;i++)vol+=r;const C=vol;
  if(/capacity/.test(q.prompt))return C;if(/at first/.test(q.prompt))return frac(V,C);
  const s=nums(q.prompt)[0];let now=V;for(let i=0;i<s;i++)now+=r;return frac(now,C);
 },
 'p5-three-people-chained-fractions':q=>{
  const [xx,y,d,e,f]=nums(ctx(q)),B=only(range(1,3000).filter(b=>b*y%xx===0&&b*y/xx-b===d)),A=B*y/xx,sum=A+B,C=sum*e/f;
  return JSON.stringify(/^\(a\) How much did \S+ and/.test(q.prompt)?[String(sum),String(C-B)]:[String(C),String(sum+C)]);
 },
 'p5-mixed-load-capacity':q=>{
  const m=/hold at most (\d+) (.+?) or (\d+) (.+?)\./.exec(ctx(q))!,cap:Record<string,number>={[m[2]]:Number(m[1]),[m[4]]:Number(m[3])},have=/There are (\d+) (.+?) in the/.exec(ctx(q))!,ask=/of (.+?) that can still/.exec(q.prompt)![1],ch=cap[have[2]],ca=cap[ask],n=Number(have[1]);
  let k=0;while(n*ca+(k+1)*ch<=ch*ca)k++;return k;
 },
 'p5-equal-starts-removed-share':q=>{
  const [g,T,k,e]=nums(ctx(q)),N=only(range(1,3000).filter(n=>{const Y=n-g,P=Y-e;return P>0&&P+k*P+Y===T;})),P=N-g-e,redGiven=N-k*P,total=3*N-T;
  return /fraction/.test(q.prompt)?frac(redGiven,total):redGiven;
 },
 'p5-book-stack-thickness':q=>{
  const c=ctx(q),f=/(\d+) identical (\w+) books and (\d+) identical (\w+) books/.exec(c)!,n1=Number(f[1]),n2=Number(f[3]),nn=nums(c),h=Math.round(nn[2]*100),h2=Math.round(nn[3]*100),removedFirst=new RegExp(`one ${f[2]} book`).test(c);
  const ask=/each (\w+) book/.exec(q.prompt)![1],askFirst=ask===f[2],sols:number[]=[];
  for(let a=1;a<=500;a++){const rest=h-n1*a;if(rest<=0||rest%n2)continue;const s=rest/n2,after=removedFirst?(n1-1)*a+n2*s:n1*a+(n2-1)*s;if(after===h2)sols.push(askFirst?a:s);}
  return only(sols)/100;
 },
};
export default checks;
