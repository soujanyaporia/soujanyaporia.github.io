import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen,i:number)=>q.context![i];
const all=(q:Seen)=>q.context!.join(' ');
const tidy=(x:number)=>Number(x.toFixed(6)).toString();
const pair=(a:number|string,b:number|string)=>JSON.stringify([String(a),String(b)]);
const items=(q:Seen)=>(q.picture as unknown as {items:{k:string;t?:string;at?:number[];fill?:string}[]}).items;
const g=(a:number,b:number):number=>b?g(b,a%b):a;
const only=<T,>(list:T[],what:string):T=>{if(list.length!==1)throw Error(`${what}: ${list.length} answers`);return list[0];};

const checks:Record<string,Check>={
 'p6-leftover-per-item':q=>{
  if(!/as much/.test(ctx(q,1))){
   const [n1,l1]=nums(ctx(q,2)),[n2,l2v]=nums(ctx(q,3)),l2=l2v*1000;
   const p=only(Array.from({length:300},(_,i)=>i+1).filter(p=>n1*p+l1===n2*p+l2),'amount');
   return pair(p,Math.floor((l1+l2)/p));
  }
  const [k]=nums(ctx(q,1)),[x,l1]=nums(ctx(q,2)),[y,l2v]=nums(ctx(q,3)),l2=l2v*1000;
  const c=only(Array.from({length:300},(_,i)=>i+1).filter(c=>x*k*c+l1===y*c+l2),'amount');
  return pair(c,k*c);
 },
 'p6-balance-scales':q=>{
  const t=items(q).filter(i=>i.k==='text'),mass=(s:string)=>{const m=s.match(/^([\d.,]+) (kg|g)$/);return m?Number(m[1].replace(/,/g,''))*(m[2]==='kg'?1000:1):NaN;};
  if(/How many/.test(q.prompt)){
   const ms=t.map(i=>mass(i.t!)).filter(x=>!Number.isNaN(x)),w=nums(q.prompt)[0];
   const n=only(Array.from({length:200},(_,i)=>i).filter(n=>ms[0]+n*w===ms[1]),'weights');return n;
  }
  const key=(i:{at?:number[]})=>(i.at![1]<-20?2:0)+(i.at![0]<0?0:1),grp=[0,1,2,3].map(k=>t.filter(i=>/tin/.test(q.prompt)?key(i)===k:(k<2&&(i.at![0]<0?0:1)===k)).map(i=>i.t!));
  if(/tin/.test(q.prompt)){
   const ball=nums(ctx(q,1))[0],count=(lines:string[],w:string)=>{const l=lines.find(s=>s.includes(w));return l?Number(l.split(' ')[0]):0;};
   const a=count(grp[0],'block'),b=count(grp[1],'ball'),d=count(grp[3],'block'),e=count(grp[3],'ball');
   return d*(b*ball/a)+e*ball;
  }
  const n=Number(grp[0][0].split(' ')[0]),total=grp[1].reduce((s,x)=>s+mass(x),0);return total/n;
 },
 'p6-staggered-circles':q=>{
  const c=all(q);
  if(!/Big circles/.test(c)){
   const [W,H,r,s]=nums(c);let count=0;
   for(let j=0;r+j*s+r<=H+1e-9;j++)for(let x=(j%2?2*r:r);x+r<=W+1e-9;x+=2*r)count++;
   return pair(count,tidy(W*H-count*3.14*r*r));
  }
  const [W,H,R,r]=nums(c);const rows=Math.floor(H/(2*R));let per=0,areaRow=0,x=0,big=true;
  for(;;){const rad=big?R:r;if(x+2*rad>W+1e-9)break;per++;areaRow+=rad*rad;x+=2*rad;big=!big;}
  return pair(rows*per,tidy(W*H-rows*3.14*areaRow));
 },
 'p6-cubes-round-block':q=>{
  const [L,B,H,bl,bb]=nums(ctx(q,0)),[e]=nums(ctx(q,1)),f=Math.floor,mid=/middle/.test(ctx(q,0));
  const layer=mid?2*f((L-bl)/2/e)*f(B/e)+f(bl/e)*2*f((B-bb)/2/e):f((L-bl)/e)*f(B/e)+f(bl/e)*f((B-bb)/e);
  return layer*f(H/e);
 },
 'p6-water-level-block':q=>{
  const find=(L:number,B:number,V:number,fp:number,hz:number)=>{const cap=(h:number)=>L*B*h-fp*Math.min(h,hz);return only(Array.from({length:200},(_,h)=>h).filter(h=>cap(h)===V),'level');};
  if(/Two identical/.test(ctx(q,0))){
   const [L,B,,side,,z]=nums(ctx(q,0)),[t,rate]=nums(ctx(q,1)),V=t*rate;
   return pair(find(L,B,V,side*side,2*z),find(L,B,V,side*side,z));
  }
  const [L,B,,V]=nums(ctx(q,0)),[x,y,z]=nums(ctx(q,1));
  return pair(find(L,B,V,x*y,z),find(L,B,V,x*z,y));
 },
 'p6-ribbon-round-box':q=>{
  const [L,B,H]=nums(ctx(q,0)),loops={four:[L,B,L,B],length:[L,H,L,H],side:[B,H,B,H]},sum=(a:number[])=>a.reduce((s,x)=>s+x,0);
  if(/twice/.test(ctx(q,1)))return (sum(loops.length)+sum(loops.side)+nums(ctx(q,2))[0])/100;
  const loop=sum(/four sides/.test(ctx(q,1))?loops.four:/lengthways/.test(ctx(q,1))?loops.length:loops.side);
  if(/bow/.test(q.prompt))return nums(ctx(q,2))[0]*100-loop;
  return (loop+nums(ctx(q,2))[0])/100;
 },
 'p6-road-markings':q=>{
  if(/altogether/.test(q.prompt)){
   const [mk]=nums(ctx(q,0)),[S1,g1,S2,g2]=nums(ctx(q,1)),cnt=(S:number,gap:number)=>{let n=0;for(let p=0;p+mk<=S;p+=mk+gap)n++;return n;};
   return cnt(S1,g1)+cnt(S2,g2);
  }
  const [D,mk,gap]=nums(ctx(q,0));let whole=0,part=0;
  for(let p=0;;p+=mk+gap){if(p+mk<=D)whole++;else{part=Math.max(0,Math.min(mk,D-p));break;}}
  if(/fraction/.test(q.prompt)){const d=g(part,mk);return `${part/d}/${mk/d}`;}
  return pair(whole,part);
 },
 'p6-pins-rectangle':q=>{
  if(/pin/.test(ctx(q,0))){
   const [A,b,N]=nums(ctx(q,0)),[sb]=nums(ctx(q,1)),L=A/b;
   return only(Array.from({length:L},(_,i)=>i+1).filter(s=>L%s===0&&2*(b/sb)+2*(L/s)===N),'spacing');
  }
  const [P,w]=nums(ctx(q,0)),[n,d]=nums(ctx(q,1)),L=n*w+(n+1)*d,B=P/2-L;
  return only(Array.from({length:200},(_,i)=>i+1).filter(k=>k*w+(k+1)*d===B),'holes');
 },
 'p6-ribbon-marked-frames':q=>{
  const [LA,ma]=nums(ctx(q,0)),[LB,mb]=nums(ctx(q,1)),[,p,,qq,f,R]=nums(ctx(q,2));
  const one=2*p*(LA/(ma+1))+2*qq*(LB/(mb+1)),all=one*f;let rolls=0;while(rolls*100*R<all)rolls++;
  return pair(one,rolls);
 },
 'p6-cubes-large-and-small':q=>{
  const pic=items(q),X=pic.filter(i=>i.fill==='b').length,Y=pic.filter(i=>i.fill==='a').length,k=/twice/.test(ctx(q,0))?2:3,[n]=nums(ctx(q,2));
  if(/altogether/.test(q.prompt)){const h=only(Array.from({length:60},(_,i)=>i+1).filter(h=>(Y*k-X)*h===n),'layers');return (X+Y*k)*h;}
  return Y*k*(n/X);
 },
 'p6-thick-walled-tank':q=>{
  const [L,B,H,t,bs]=nums(ctx(q,0)),[r,T]=nums(ctx(q,1));
  let cap=0;for(let x=t;x<L-t;x++)for(let y=t;y<B-t;y++)for(let z=bs;z<H;z++)cap++;
  const flow=/per second/.test(ctx(q,1))?r*T*60:r*1000*T;
  return pair(cap,flow-cap);
 },
 'p6-smallest-cube-built':q=>{
  const k=/half/.test(ctx(q,0))?2:3,[n,V]=nums(ctx(q,1));let s=k;while(Math.floor(s/k)**3<n)s++;
  const edge=Math.round(Math.cbrt(V)/s);if((edge*s)**3!==V)throw Error('edge');
  return pair(s**3-n*k**3,edge);
 },
 'p6-ball-rolling-round':q=>{
  if(!/fifth/.test(all(q))){const [D,L,B]=nums(ctx(q,0));let arcs=0;for(let c=0;c<4;c++)arcs+=2*3.14*(D/2)*(90/360);return tidy(2*(L+B)+arcs);}
  const [D,a,b]=nums(ctx(q,0));let arcs=0;for(let c=0;c<4;c++)arcs+=2*3.14*D*(90/360);return tidy(2*(a+b)+arcs);
 },
 'p6-midpoint-chain':q=>{
  const [x]=nums(ctx(q,1)),pos:Record<string,number>={A:0,B:x},st=q.context!.slice(2).map(s=>s.match(/([A-E]) is the midpoint of ([A-E])([A-E])/)!);
  for(let i=0;i<8;i++)for(const [,p,a,b] of st){if(pos[p]!==undefined&&pos[a]!==undefined&&pos[b]===undefined)pos[b]=2*pos[p]-pos[a];if(pos[p]!==undefined&&pos[b]!==undefined&&pos[a]===undefined)pos[a]=2*pos[p]-pos[b];}
  const [,u,w]=q.prompt.match(/length of ([A-E])([A-E])/)!;return Math.abs(pos[u]-pos[w]);
 },
 'p6-row-two-gaps':q=>{
  const [gn,bn,k]=nums(ctx(q,0)),[gg,gb]=nums(ctx(q,1)),end=/girl at each end/.test(ctx(q,0));
  const row=(end?'G':'')+'B'+('G'.repeat(k)+'B').repeat(bn-1)+(end?'G':'');
  if(row.split('').filter(c=>c==='G').length!==gn)throw Error('girls');
  let len=0;for(let i=1;i<row.length;i++){if(row[i]==='B'&&row[i-1]==='B')throw Error('boys together');len+=row[i]===row[i-1]?gg:gb;}
  return len/100;
 },
 'p6-two-rows-count-difference':q=>{
  const [a,b,d]=nums(ctx(q,1)),X=only(Array.from({length:60000},(_,i)=>i+1).filter(X=>X%a===0&&X%b===0&&X/a-X/b===d),'length');
  return /How long/.test(q.prompt)?X/100:(X/a+1)+(X/b+1);
 },
 'p6-round-tiles-bent-path':q=>{
  const [T]=nums(ctx(q,0));
  if(/diameter of each tile/.test(q.prompt)){const side=Math.round(nums(ctx(q,1))[0]*100);return only(Array.from({length:side},(_,i)=>i+1).filter(d=>side%d===0&&3*(side/d)-2===T),'diameter');}
  const d=nums(ctx(q,1))[0],k=only(Array.from({length:60},(_,i)=>i+1).filter(k=>3*k-2===T),'tiles');return k*d/100;
 },
 'p6-two-logs-sawn':q=>{
  const [first]=ctx(q,0).match(/Log (\S+) and/)!.slice(1),want=q.prompt.match(/Log (\S+)\?/)![1];
  const [,pa1,pb1,r1]=nums(ctx(q,1)).map(x=>Math.round(x*100)),[,pa2,pb2,r2]=nums(ctx(q,2)).map(x=>Math.round(x*100));
  const sols:number[][]=[];
  for(let n1=1;n1<=600;n1++){const la=n1*pa1;if(la%pa2)continue;const n2=la/pa2;if(n1*pb1+r1===n2*pb2+r2)sols.push([la,n1*pb1+r1]);}
  const [la,lb]=only(sols,'logs');return (want===first?la:lb)/100;
 },
 'p6-banners-extended':q=>{
  const [H0,T0]=nums(ctx(q,0)).map(x=>Math.round(x*100)),k=/twice/.test(ctx(q,1))?2:3,longer=ctx(q,1).match(/rope for Banner ([AC])/)![1],ask=q.prompt.match(/Banner ([AC])\?/)![1];
  const sols=Array.from({length:H0},(_,i)=>i+1).map(s=>{const ra=longer==='A'?k*s:s,rc=longer==='C'?k*s:s;return {A:H0-ra,C:H0-rc};}).filter(x=>x.A>0&&x.C>0&&x.A+H0+x.C===T0);
  const s=only(sols,'banners');return (ask==='A'?s.A:s.C)/100;
 },
 'p6-box-turned-cubes':q=>{
  const [L,w]=nums(ctx(q,0)),[,fn,fd]=nums(ctx(q,1)),N=L*w;
  const h=only(Array.from({length:300},(_,i)=>i+1).filter(h=>N*fd===fn*L*h),'height');return L*w*h;
 },
 'p6-cuboid-two-faces':q=>{
  const [A1,A2,limit]=nums(ctx(q,1)),ok:{l:number;b:number;h:number}[]=[];
  for(let c=1;c<=Math.min(A1,A2);c++)if(A1%c===0&&A2%c===0&&(A1/c)*(A2/c)*c<limit)ok.push({l:A1/c,b:A2/c,h:c});
  const {l,b,h}=only(ok,'cuboid');let one=0;
  for(let i=0;i<l;i++)for(let j=0;j<b;j++)for(let k=0;k<h;k++){const edges=Number(i===0||i===l-1)+Number(j===0||j===b-1)+Number(k===0||k===h-1);if(edges===1)one++;}
  return pair(l*b,one);
 },
};
export default checks;
