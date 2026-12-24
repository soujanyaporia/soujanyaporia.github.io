import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>q.context!.join(' ');
const only=<T,>(xs:T[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
const duo=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
/** Every quantity such as "3 km 450 m" or "250 mℓ", in the smallest unit of its family. `mcm`: a bare m means metres to be counted in cm. */
function amounts(t:string,mcm=false):number[]{
 const out:number[]=[],re=/(\d+) (km|kg|mℓ|ℓ|cm|m|g)(?![a-zA-Zℓ])(?: (\d+) (m|g|mℓ|cm)(?![a-zA-Zℓ]))?/g;
 const big:Record<string,[string,number]>={km:['m',1000],kg:['g',1000],'ℓ':['mℓ',1000],m:['cm',100]};
 for(let r=re.exec(t);r;r=re.exec(t)){
  const [,a,u1,b,u2]=r,n=Number(a);
  if(u1 in big&&(u1!=='m'||mcm||(b!==undefined&&u2==='cm'))){const [small,f]=big[u1];if(b!==undefined&&u2!==small)throw Error('unit '+r[0]);out.push(n*f+(b?Number(b):0));}
  else{out.push(n);if(b!==undefined){re.lastIndex=r.index+`${a} ${u1}`.length;}}
 }
 return out;
}
const ord=(t:string)=>[...t.matchAll(/(\d+)(?:st|nd|rd|th)/g)].map(x=>Number(x[1]));

const PLAUS:Record<string,number>={eggs:60,apples:150,oranges:200,bananas:120,tomatoes:100,'bags of sugar':1000,pencils:18,rulers:30,crayons:9,'drinking straws':20};
const checks:Record<string,Check>={
 'p3-plausible-total':q=>{
  const item=Object.keys(PLAUS).filter(k=>q.prompt.includes(` ${k} `)||q.prompt.includes(` ${k}?`)).sort((a,b)=>b.length-a.length)[0],n=nums(q.prompt)[0],want=PLAUS[item]*n,mass=/mass/.test(q.prompt);
  const val=(c:string)=>{const [,v,u]=c.match(/^([\d.]+) (g|kg|cm|m)$/)!;return Number(v)*({g:1,kg:1000,cm:1,m:100} as Record<string,number>)[u];};
  const best=q.choices!.map(c=>[Math.abs(Math.log(val(c)/want)),c] as [number,string]).sort((a,b)=>a[0]-b[0]);
  if(!mass&&!/cm|m/.test(best[0][1]))throw Error('unit');
  if(best[1][0]-best[0][0]<1)throw Error('not clearly closest');
  return best[0][1];
 },
 'p3-two-amounts-sum-diff':q=>{
  const c=q.context!,[S]=nums(c[0]),[d]=nums(c[1]),m=c[1].match(/^(.+?) is \d+ \S+ (heavier|lighter|longer|shorter) than (.+?)\.$/)!,more=/heavier|longer/.test(m[2])?m[1]:m[3],less=more===m[1]?m[3]:m[1];
  let x=-1;for(let a=0;a<=S;a++)if(a+(a+d)===S)x=a;
  if(x<0)throw Error('none');
  const val=(w:string)=>w===more?x+d:x;
  if(/\(a\)/.test(q.prompt)){const names=[more,less].sort((a,b)=>q.prompt.indexOf(a)-q.prompt.indexOf(b));return duo(val(names[0]),val(names[1]));}
  return val([more,less].find(w=>q.prompt.includes(w))!);
 },
 'p3-share-mixture':q=>{
  const c=ctx(q),total=amounts(c.split(' then ')[0]).reduce((a,b)=>a+b,0),n=Number(c.match(/into (\d+)/)![1]);
  const hits:number[]=[];for(let s=0;s<=total;s++)if(s*n===total)hits.push(s);return only(hits);
 },
 'p3-correct-conversion':q=>{
  const good=q.choices!.filter(c=>{const mcm=/cm/.test(c),[l,r]=c.split(' = ').map(x=>amounts(x,mcm));return l.length===1&&r.length===1&&l[0]===r[0];});
  return only(good);
 },
 'p3-fill-container-capacity':q=>{
  const c=q.context!,t=ctx(q);
  if(/each/i.test(q.prompt)&&/can hold/.test(c[0])){
   const [cap]=amounts(c[0]),[start]=amounts(c[1]),n=nums(c[2])[0],hits:number[]=[];
   for(let g=1;g<=cap;g++)if(start+n*g===cap)hits.push(g);return only(hits);
  }
  const start=amounts(c[0])[0],n=nums(c[1])[0],g=amounts(c[2])[0];let w=start;for(let i=0;i<n;i++)w+=g;
  if(/ℓ and mℓ/.test(q.prompt)){void t;return duo(Math.floor(w/1000),w%1000);}
  return w;
 },
 'p3-equal-gaps-span':q=>{
  const c=q.context!,[a,b]=ord(c[1]),known=amounts(c[1].split(' is ').slice(-1)[0])[0],[p,r]=ord(q.prompt);
  const hits:number[]=[];for(let d=1;d<=known;d++)if(d*(b-a)===known)hits.push(d);
  const d=only(hits),ans=Math.abs(r-p)*d;
  return /km and m/.test(q.prompt)?duo(Math.floor(ans/1000),ans%1000):ans;
 },
 'p3-combine-then-remove-volume':q=>{
  const [a,b]=amounts(ctx(q).split('. ')[0]),[cc]=amounts(q.context![1]);let left=a;left+=b;left-=cc;
  return /ℓ and mℓ/.test(q.prompt)?duo(Math.floor(left/1000),left%1000):left;
 },
 'p3-race-positions':q=>{
  const rel=[...ctx(q).matchAll(/(\w+) is (\d+) m (ahead of|behind) (\w+)\./g)].map(x=>x[3]==='ahead of'?[x[1],x[4],Number(x[2])] as [string,string,number]:[x[4],x[1],Number(x[2])] as [string,string,number]);
  const pos=new Map<string,number>([[rel[0][1],0]]);
  for(let pass=0;pass<5;pass++)for(const [hi,lo,d] of rel){if(pos.has(lo)&&!pos.has(hi))pos.set(hi,pos.get(lo)!+d);if(pos.has(hi)&&!pos.has(lo))pos.set(lo,pos.get(hi)!-d);}
  if(pos.size!==4)throw Error('not all placed');
  const k=ord(q.prompt)[0],order=[...pos.entries()].sort((a,b)=>b[1]-a[1]);return order[k-1][0];
 },
 'p3-mass-order-pairs':q=>{
  const t=ctx(q),rel=[...t.matchAll(/(\w+) ([A-D]) is (heavier|lighter) than \w+ ([A-D])\./g)].map(x=>x[3]==='heavier'?[x[4],x[2]]:[x[2],x[4]]),perm=(a:string[]):string[][]=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
  const good=perm(['A','B','C','D']).filter(p=>rel.every(([l,h])=>p.indexOf(l)<p.indexOf(h)));
  const lo=only(good.map(x=>x.join(',')));const order=lo.split(',');const word=q.choices![0].replace(/[A-D]$/,'');
  if(/Arrange/.test(q.prompt))return order.join(', ');
  const k=/2nd/.test(q.prompt)?1:0,heavy=/heaviest/.test(q.prompt);return `${word}${heavy?order[3-k]:order[k]}`;
 },
 'p3-chain-more-fewer':q=>{
  const t=ctx(q),rel=[...t.matchAll(/(\w+) has (\d+) (more|fewer) \w+ than (\w+)\./g)].map(x=>x[3]==='more'?[x[1],x[4],Number(x[2])] as [string,string,number]:[x[4],x[1],Number(x[2])] as [string,string,number]);
  const a=t.replace(/\w+ has \d+ (more|fewer) \w+ than \w+\./g,'').match(/(\w+) has (\d+) \w+\./)!,val=new Map<string,number>([[a[1],Number(a[2])]]);
  for(let i=0;i<4;i++)for(const [hi,lo,d] of rel){if(val.has(lo))val.set(hi,val.get(lo)!+d);else if(val.has(hi))val.set(lo,val.get(hi)!-d);}
  if(/altogether/.test(q.prompt))return [...val.values()].reduce((x,y)=>x+y,0);
  return val.get(q.prompt.match(/does (\w+) have/)![1])!;
 },
 'p3-amount-at-first':q=>{
  const c=q.context!,t=ctx(q);
  const n=c.slice(1).flatMap(x=>nums(x));
  if(/left/.test(t))return n.reduce((x,y)=>x+y,0);
  if(/altogether/.test(t))return n[1]-n[0];
  throw Error('kind');
 },
 'p3-spend-and-multiple':q=>{
  const c=ctx(q),[S,a]=[...c.matchAll(/\$(\d+)/g)].map(x=>Number(x[1])),k=/twice/.test(c)?2:Number(c.match(/(\d+) times/)![1]);
  let spent2=0;for(let i=0;i<k;i++)spent2+=a;const left=S-a-spent2;
  return /\(a\)/.test(q.prompt)?duo(spent2,left):left;
 },
 'p3-pack-the-rest':q=>{
  const [T,G,S]=q.context!.flatMap(x=>nums(x));let rest=T-G,packets=0;
  while(rest>=S){rest-=S;packets++;}
  return /\(a\)/.test(q.prompt)?duo(packets,rest):(()=>{if(rest!==0)throw Error('remainder');return packets;})();
 },
 'p3-units-after-subtract':q=>{
  const c=q.context!,T=nums(c[0])[0],A=nums(c[1])[0],k=/twice/.test(c[3])?2:Number(c[3].match(/(\d+) times/)![1]),kids=T-A,hits:number[]=[];
  for(let g=0;g<=kids;g++)if(g+k*g===kids)hits.push(g);
  return duo(kids,only(hits));
 },
 'p3-more-than-then-change':q=>{
  const c=q.context!;
  if(/pupils/.test(q.prompt)){
   const d=nums(c[0])[0],mm=c[0].match(/(more|fewer) (\w+) than (\w+)/)!,bigger=mm[1]==='more'?mm[2]:mm[3],g=c[1].match(/There are (\d+) (\w+)\./)!,N=Number(g[1]);
   const other=g[2]===bigger?N-d:N+d;return N+other;
  }
  const J=nums(c[0])[0],d=nums(c[1])[0],b=nums(c[2])[0],start=/more/.test(c[1])?J-d:J+d;
  return duo(start,start+b);
 },
 'p3-odd-even-from-digits':q=>{
  const c=q.context!,ds=nums(c[1]),small=/smallest/.test(c[2]),odd=/odd number/.test(c[2]),range=c[3]?nums(c[3]):[0,10000];
  let best=-1;
  for(let n=1000;n<10000;n++){
   const s=String(n);if([...s].some(ch=>!ds.includes(Number(ch)))||new Set(s).size!==4)continue;
   if(n%2!==(odd?1:0)||n<=range[0]&&c[3]||n>=range[1])continue;
   if(best<0||(small?n<best:n>best))best=n;
  }
  return best;
 },
 'p3-distance-table':q=>{
  const t=q.picture as {head:string[];rows:string[][]},p=t.rows.map(r=>({name:r[0],v:[amounts(r[1])[0],amounts(r[2])[0]]}));
  if(/altogether/.test(q.prompt)){const w=p.find(x=>q.prompt.includes(x.name))!,tot=w.v[0]+w.v[1];return duo(Math.floor(tot/1000),tot%1000);}
  const day=t.head.indexOf(t.head.find(h=>h&&q.prompt.includes(h))!)-1,[x,y]=p.filter(z=>q.prompt.includes(z.name));
  const first=q.prompt.indexOf(x.name)<q.prompt.indexOf(y.name)?[x,y]:[y,x];return first[0].v[day]-first[1].v[day];
 },
};
export default checks;
