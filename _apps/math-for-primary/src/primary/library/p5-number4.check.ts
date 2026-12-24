import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>(q.context??[]).join(' ');
const ev=(s:string)=>Number(Function(`return (${s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')})`)());
const only=<T,>(found:T[],what='answer'):T=>{if(found.length!==1)throw Error(`${found.length} ${what}s`);return found[0];};
const shoe=(p:number[][])=>{let s=0;for(let i=0;i<p.length;i++){const [x,y]=p[i],[u,v]=p[(i+1)%p.length];s+=x*v-u*y;}return Math.abs(s)/2;};
const pairsOf=(n:number)=>{let c=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)c++;return c;};
const divisors=(n:number)=>{const o:number[]=[];for(let i=1;i*i<=n;i++)if(n%i===0){o.push(i);if(i*i!==n)o.push(n/i);}return o;};

const checks:Record<string,Check>={
 'p5-n4-model-the-story':q=>{
  const c=ctx(q),n=nums(c);let t:number;
  if(/packets of/.test(c)&&/more/.test(c)){const [G,k,e,p]=n;t=(G*k+e)/p;}
  else if(/friends/.test(c)){const [F,a,r]=n;t=a*(F+1)+r;}
  else if(/baker/.test(c)){const [T,S,b]=n;t=(T-S)/b;}
  else{const [P,Q,R,N]=n;t=(P*Q-R)/N;}
  return only(q.choices!.filter(x=>Math.abs(ev(x)-t)<1e-9),'choice');
 },
 'p5-n4-ages-total-then-multiple':q=>{
  const c=ctx(q),past=/years ago/.test(c),[y,k]=nums(c),T=nums(q.context![1])[0];
  const nm=c.match(/(?:ago|time), (.+?) (?:was|will be) \d+ times as old as (\w+)\./)!,O=nm[1];
  const sols:number[][]=[];
  for(let a=1;a<T;a++){const b=T-a;if(past?(a>y&&b-y===k*(a-y)):(b+y===k*(a+y)))sols.push([a,b]);}
  const [a,b]=only(sols,'solution');
  if(q.prompt.includes('will')){const z=nums(q.prompt)[0];return b+z;}
  return q.prompt.includes(`is ${O} now`)?b:a;
 },
 'p5-n4-ages-two-multiples':q=>{
  const c=ctx(q),frac=/1\//.test(c);let Y:string,p:number,t:number,qq:number;
  if(frac){const m1=q.context![0].match(/^(.+?)’s age now is 1\/(\d+) of (.+?)’s age/)!;Y=m1[1];p=+m1[2];const m2=q.context![1].match(/In (\d+) years’ time, .+?1\/(\d+)/)!;t=+m2[1];qq=+m2[2];}
  else{const m1=q.context![0].match(/^(.+?) is (\d+) times as old as (.+?) now/)!;p=+m1[2];Y=m1[3];const m2=q.context![1].match(/In (\d+) years’ time, .+? (\d+) times/)!;t=+m2[1];qq=+m2[2];}
  const sols:number[][]=[];
  for(let y=1;y<=100;y++)for(let u=y+1;u<=120;u++){if(u===p*y&&(u+t)===qq*(y+t))sols.push([y,u]);}
  const [y,u]=only(sols,'solution');
  if(/will .* be in/.test(q.prompt)){return u+nums(q.prompt)[0];}
  return q.prompt.includes(`is ${Y} now`)?y:u;
 },
 'p5-n4-three-amounts-pair-totals':q=>{
  const sents=q.context!;const names:string[]=[];const add=(s:string)=>{if(!names.includes(s))names.push(s);};
  const cons:[string[],number][]=[];let total:number|null=null,mode:'pairs'|'not'='pairs';
  if(/collected/.test(sents[0])){mode='not';const m0=sents[0].match(/^(\w+), (\w+) and (\w+) collected (\d+)/)!;[1,2,3].forEach(i=>add(m0[i]));total=+m0[4];
   for(const s of sents.slice(1)){const m1=s.match(/^(\d+) of .* not collected by (\w+)\./)!;cons.push([[m1[2]],+m1[1]]);}}
  else for(const s of sents){const m1=s.match(/^(\w+) and (\w+) have \$?(\d+)/)!;add(m1[1]);add(m1[2]);cons.push([[m1[1],m1[2]],+m1[3]]);}
  const sols:number[][]=[];
  const M=Math.max(total??0,...cons.map(x=>x[1]));
  for(let a=1;a<=M;a++)for(let b=1;b<=M;b++)for(let c=1;c<=M;c++){const v=[a,b,c];if(mode==='pairs'&&(a+b>M||a+c>M||b+c>M))continue;
   if(mode==='pairs'?cons.every(([ns,t])=>ns.reduce((p,x)=>p+v[names.indexOf(x)],0)===t):(a+b+c===total&&cons.every(([ns,t])=>a+b+c-v[names.indexOf(ns[0])]===t)))sols.push(v);}
  const v=only(sols,'solution');
  if(/altogether\?/.test(q.prompt))return v[0]+v[1]+v[2];
  const who=q.prompt.match(/does (\w+) have|did (\w+) collect/)!;return v[names.indexOf(who[1]??who[2])];
 },
 'p5-n4-undo-gifts-that-multiply':q=>{
  const c=q.context!,m0=c[0].match(/^(\w+), (\w+) and (\w+) had (\d+)/)!,T=+m0[4],nm=[m0[1],m0[2],m0[3]];
  const g=(s:string)=>{const r=s.match(/gave some \w+ to (\w+), and the number of .*? (doubled|became 3 times as many)/)!;return [r[1],r[2]==='doubled'?2:3] as [string,number];};
  const [r1,f1]=g(c[1]),[r2,f2]=g(c[2]);if(r1!==nm[1]||r2!==nm[2])throw Error('order');
  const sols:number[][]=[];
  for(let y0=1;y0<T;y0++)for(let z0=1;z0<T-y0;z0++){const x0=T-y0-z0,g1=(f1-1)*y0,g2=(f2-1)*z0;if(g1>=x0)continue;const x1=x0-g1,y1=f1*y0;if(g2>=y1)continue;const y2=y1-g2,z2=f2*z0;if(x1===y2&&y2===z2)sols.push([x0,y0,z0]);}
  const s=only(sols,'solution');return s[nm.indexOf(q.prompt.match(/did (\w+) have at first/)![1])];
 },
 'p5-n4-equal-after-different-changes':q=>{
  const c=q.context!,T=nums(c[0])[0],bags=c.slice(1,-1).map(s=>({l:s.match(/Bag (\w)/)![1],s,n:nums(s)[0]}));
  const start=(s:string,n:number,E:number):number=>{
   if(/put into/.test(s))return E-n;if(/taken out/.test(s))return E+n;if(/Half/.test(s))return 2*E;if(/doubled/.test(s))return E%2===0?E/2:NaN;if(/tripled/.test(s))return E%3===0?E/3:NaN;throw Error('op');};
  const sols:Record<string,number>[]=[];
  for(let E=1;E<=T;E++){const st=bags.map(b=>start(b.s,b.n,E));if(st.some(x=>!(x>0)))continue;if(st.reduce((p,x)=>p+x,0)===T){const o:Record<string,number>={E};bags.forEach((b,i)=>o[b.l]=st[i]);sols.push(o);}}
  const S=only(sols,'solution'),pm=q.prompt.match(/\(a\) How many .* in Bag (\w) at first\? \(b\) (.*)/)!;
  const a=S[pm[1]];let b:number;
  if(/in the end/.test(pm[2]))b=bags.length*S.E;else{const w=pm[2].match(/in Bag (\w) than in Bag (\w)/)!;b=S[w[1]]-S[w[2]];}
  return JSON.stringify([String(a),String(b)]);
 },
 'p5-n4-pinwheel-square':q=>{
  const it=(q.picture as {items:{k:string;p:number[][]}[]}).items,c=q.context!,polys=it.filter(i=>i.k==='poly');
  const tri=polys.slice(1,5).map(i=>shoe(i.p)),inner=shoe(polys[5].p);
  if(/big square\.$/.test(q.prompt)){const [a,b]=nums(c[1]);const sum=tri.reduce((p,x)=>p+x,0)+inner;if(Math.abs(sum-(a*a+b*b))>1e-6)throw Error('figure');return Math.round(sum);}
  if(/small square/.test(q.prompt)){const [a,b]=nums(c[1]),big=nums(c[2])[0];const r=big-4*shoe([[0,0],[a,0],[0,b]]);if(Math.abs(r-inner)>1e-6)throw Error('figure '+r+' '+inner);return r;}
  const [X,Y]=nums(c[1]);if(Math.abs((X-Y)/4-tri[0])>1e-6)throw Error('figure');return (X-Y)/4;
 },
 'p5-n4-handshakes':q=>{
  if(/How many people/.test(q.prompt)){const T=nums(q.context![1])[0];return only([...Array(60).keys()].filter(k=>k>=2&&pairsOf(k)===T),'size');}
  const n=nums(q.context![0])[0];return pairsOf(/late/.test(ctx(q))?n+1:n);
 },
 'p5-n4-round-robin-matches':q=>{
  const c=ctx(q),n=nums(q.context![0]);
  if(/twice/.test(c)){let k=0;for(let i=0;i<n[0];i++)for(let j=0;j<n[0];j++)if(i!==j)k++;return k;}
  if(/two groups/.test(c))return pairsOf(n[0])+pairsOf(n[1]);
  return pairsOf(n[0]);
 },
 'p5-n4-consecutive-from-product':q=>{
  if(/differ by 2/.test(ctx(q))){const P=nums(q.context![1])[0];return only([...Array(P+1).keys()].filter(n=>n>0&&n*(n+2)===P),'pair')*2+2;}
  const P=nums(q.context![1])[0],n=only([...Array(P+1).keys()].filter(n=>n>0&&n*(n+1)===P),'pair');
  return /How old/.test(q.prompt)?n+1:2*n+1;
 },
 'p5-n4-ones-digit-of-product':q=>{
  let p=1n;for(const f of q.display!.split('×'))p*=BigInt(f.trim());return Number(p%10n);
 },
 'p5-n4-fourth-triangle-in-rectangle':q=>{
  const it=(q.picture as {items:{k:string;p:number[][]}[]}).items.filter(i=>i.k==='poly'),idx='ABCD'.indexOf(q.prompt.match(/triangle (\w)\./)![1]);
  const rectA=shoe(it[0].p),parts=it.slice(1,5).map(i=>shoe(i.p));if(Math.abs(parts.reduce((p,x)=>p+x,0)-rectA)>1e-6)throw Error('parts');
  return parts[idx];
 },
 'p5-n4-greatest-perimeter-of-joined-rectangles':q=>{
  const [a,b]=nums(q.context![0]),n=nums(q.context![1])[0],per:number[]=[];
  for(let r=1;r<=n;r++)for(let c=1;c<=n;c++)if(r*c===n)for(const [w,h] of [[a,b],[b,a]])per.push(2*(c*w+r*h));
  return /greatest/.test(q.prompt)?Math.max(...per):Math.min(...per);
 },
 'p5-n4-grid-equal-line-totals':q=>{
  const rows=(q.picture as {rows:string[][]}).rows,low=nums(q.context![0])[0],nine=[...Array(9).keys()].map(i=>i+low);
  const cells=rows.flat(),blanks=cells.filter(x=>/^[A-D]$/.test(x)).sort(),used=cells.filter(x=>!/^[A-D]$/.test(x)).map(Number),free=nine.filter(x=>!used.includes(x));
  const sols:Record<string,number>[]=[];
  const rec=(i:number,left:number[],cur:Record<string,number>)=>{
   if(i===blanks.length){const g=rows.map(r=>r.map(x=>cur[x]??Number(x)));const L=[...g,...[0,1,2].map(c=>g.map(r=>r[c])),[g[0][0],g[1][1],g[2][2]],[g[0][2],g[1][1],g[2][0]]].map(l=>l.reduce((p,x)=>p+x,0));if(L.every(x=>x===L[0]))sols.push({...cur});return;}
   for(const v of left)rec(i+1,left.filter(x=>x!==v),{...cur,[blanks[i]]:v});};
  rec(0,free,{});const s=only(sols,'fill');
  return /A \+ B/.test(q.prompt)?s.A+s.B:s[q.prompt.match(/value of (\w)\./)![1]];
 },
 'p5-n4-neither-multiple':q=>{
  const c=q.context!;let N:number,a:number,b:number;
  if(/staircase/.test(c[0])){N=nums(c[0])[0];[a,b]=nums(c[1]);}
  else if(/fence/.test(c[0])){N=nums(c[0])[0];a=nums(c[1])[0];b=nums(c[2])[0];}
  else{N=nums(c[0])[1];[a,b]=nums(q.prompt);}
  let k=0;for(let i=1;i<=N;i++)if(i%a!==0&&i%b!==0)k++;return k;
 },
 'p5-n4-three-numbers-pair-products':q=>{
  const c=q.context!,sols:number[][]=[];
  if(/in order/.test(c[0])){const [X,Y,Z]=[1,2,3].map(i=>nums(c[i])[0]);
   for(let a=1;a<=X;a++)if(X%a===0&&Y%a===0){const b=X/a,d=Y/a;if(b<a&&d<b&&b*d===Z)sols.push([a,b,d]);}}
  else{const w=nums(c[1]).sort((x,y)=>x-y);
   for(let a=1;a<=w[2];a++)if(w[2]%a===0&&w[1]%a===0){const b=w[2]/a,d=w[1]/a;if(b<a&&d<b&&b*d===w[0])sols.push([a,b,d]);}}
  const [a,b,d]=only(sols,'triple');
  return /biggest/.test(q.prompt)?a:/smallest/.test(q.prompt)?d:a+b+d;
 },
 'p5-n4-two-groups-neither':q=>{
  const c=q.context!,[T]=nums(c[0]),[A]=nums(c[1]),[B]=nums(c[2]),last=nums(c[3])[0];
  if(/neither/.test(q.prompt)){const f:number[]=[];for(let n=0;n<=T;n++)for(let C=0;C<=Math.min(A,B);C++)if(C===last&&(A-C)+(B-C)+C+n===T)f.push(n);return only(f,'count');}
  const f:number[]=[];for(let C=0;C<=Math.min(A,B);C++)if((A-C)+(B-C)+C+last===T)f.push(C);return only(f,'count');
 },
 'p5-n4-factor-count-claims':q=>{
  const [k,f1,f2]=nums(q.context![1]),st=q.context![2].replace('Statement: ','');
  const cand:number[]=[];for(let n=1;n<=6000;n++)if(n%f1===0&&n%f2===0&&divisors(n).length===k)cand.push(n);
  const sum=(n:number)=>divisors(n).reduce((p,x)=>p+x,0);
  let p:(n:number)=>boolean;let m1:RegExpMatchArray|null;
  if((m1=st.match(/smallest possible number is (\d+)/)))return cand[0]===+m1[1]?'True':'False';
  if(/is even/.test(st))p=n=>n%2===0;
  else if(/is odd/.test(st))p=n=>n%2===1;
  else if((m1=st.match(/multiple of (\d+)/)))p=n=>n%+m1![1]===0;
  else if((m1=st.match(/^(\d+) is a factor/)))p=n=>n%+m1![1]===0;
  else if((m1=st.match(/factors of the number is (\d+)/)))p=n=>sum(n)===+m1![1];
  else if((m1=st.match(/more than (\d+)/)))p=n=>n>+m1![1];
  else if((m1=st.match(/less than (\d+)/)))p=n=>n<+m1![1];
  else if((m1=st.match(/The number is (\d+)\./)))p=n=>n===+m1![1];
  else throw Error('statement');
  return cand.every(p)?'True':cand.some(p)?'Not possible to tell':'False';
 },
};
export default checks;
