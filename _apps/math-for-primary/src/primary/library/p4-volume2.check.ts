import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>q.context??[];
const clean=(x:number)=>Math.round(x*1e6)/1e6;
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
/** Numbers in a text, reading “2 1/4” and “3/5” as one value. */
const vals=(t:string):number[]=>(t.match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?/g)??[]).map(x=>{const a=x.match(/^(\d+) (\d+)\/(\d+)$/);if(a)return +a[1]+ +a[2]/+a[3];const b=x.match(/^(\d+)\/(\d+)$/);return b?+b[1]/+b[2]:+x;});
/** Out of sixtieths: every fraction in these questions has a denominator that divides 60. */
const mixedOf=(x:number)=>{const t=Math.round(x*60);if(Math.abs(t-x*60)>1e-6)throw Error('not sixtieths');const w=Math.floor(t/60),r=t%60;if(!r)return String(w);const g=gcd(r,60),f=`${r/g}/${60/g}`;return w?`${w} ${f}`:f;};
type It={k:string;t?:string;at?:number[];p?:number[][];fill?:string;a?:number[];b?:number[]};
const items=(q:Seen)=>((q.picture as unknown as {items:It[]}).items);

/** Reads the pointer on the scale from the drawing: where the labels are, and where the pointer tip is. */
function pointer(q:Seen){
 const it=items(q),lab=it.filter(i=>i.k==='text'&&/ kg$/.test(i.t!)).map(i=>[i.at![0],vals(i.t!)[0]]),tip=it.find(i=>i.k==='poly'&&i.fill==='d')!.p!.reduce((a,b)=>b[1]<a[1]?b:a);
 const [x0,v0]=lab[0],[x1,v1]=lab[lab.length-1];return Math.round((v0+(tip[0]-x0)*(v1-v0)/(x1-x0))*1000);
}
/** Reads the water levels (in ml) from the drawing. */
function levels(q:Seen){
 const it=items(q),lab=it.filter(i=>i.k==='text'&&/ ml$/.test(i.t!)&&i.at![0]<4).map(i=>[i.at![1],vals(i.t!)[0]]),y0=lab[0][0],v0=lab[0][1],[y1,v1]=lab[lab.length-1];
 const liquids=it.filter(i=>i.k==='poly'&&i.fill==='c').sort((a,b)=>a.p![0][0]-b.p![0][0]);
 return {top:v1,read:liquids.map(l=>Math.round(v0+(Math.max(...l.p!.map(p=>p[1]))-y0)*(v1-v0)/(y1-y0)))};
}

const checks:Record<string,Check>={
 'p4-read-scale-then-calculate':q=>{
  const c=ctx(q).join(' ');
  if(/^What is the mass of one/.test(q.prompt)){const [n]=nums(c);return pointer(q)/n;}
  if(/in kilograms/.test(q.prompt)){const [B]=nums(c);return clean((pointer(q)-B)/1000);}
  const {top,read}=levels(q);
  if(/How much more water must be poured in/.test(q.prompt))return top-read[0];
  if(/each cup/.test(q.prompt)){const [n]=nums(c);return read[0]/n;}
  const [a,b]=read;let moved=0;while(Math.abs(a-b)!==2*moved){if(moved>top)throw Error('no equal');moved++;}return moved;
 },
 'p4-distances-on-a-line':q=>{
  const c=ctx(q);
  if(/mixed number/.test(q.prompt)){
   const L=vals(c[1])[0],cd=vals(c[2])[0];let part=0;for(let i=1;i<=6000;i++)if(Math.abs(i/60+2*i/60-L)<1e-9)part=i/60;
   if(!part)throw Error('no part');return mixedOf(2*part-cd);
  }
  if(/^Four /.test(c[0])){
   const [ab,ac]=vals(c[1]),k=/twice/.test(c[2])?2:vals(c[2])[0],f:number[]=[];
   for(let t=1;t<=ac*10;t++){const cdv=t/10;if(Math.abs(ab+k*cdv-ac)<1e-6)f.push(cdv);}
   if(f.length!==1)throw Error(`${f.length} answers`);return clean(f[0]);
  }
  const given=vals(c[1]),asksOuter=q.prompt.includes(`from ${c[0][0]} to ${c[0][9]}?`)||/^What is the distance from (\w) to (\w)\?$/.test(q.prompt)&&q.prompt.match(/from (\w) to (\w)/)![1]===c[0][0];
  if(asksOuter){const [pr,qs,qr]=given;return clean(pr-qr+qr+qs-qr);}
  const [ps,pr,qs]=given,f:number[]=[];
  for(let t=1;t<=pr*10;t++){const qr=t/10;if(Math.abs((pr-qr)+qr+(qs-qr)-ps)<1e-6)f.push(qr);}
  if(f.length!==1)throw Error(`${f.length} answers`);return clean(f[0]);
 },
 'p4-two-loads-linked-items':q=>{
  const c=ctx(q);
  if(c.length===3){
   const [n,X]=nums(c[0]),[mm,Y]=nums(c[1]),k=/twice/.test(c[2])?2:nums(c[2])[0],Xc=Math.round(X*100),Yc=Math.round(Y*100),f:number[][]=[];
   for(let w=1;w<Xc;w++){const box=Xc-n*w;if(box>0&&box+mm*k*w===Yc)f.push([w,box]);}
   if(f.length!==1)throw Error(`${f.length} answers`);return JSON.stringify([String(f[0][0]/100),String(f[0][1]/100)]);
  }
  const [X]=nums(c[0]),second=nums(c[1]),Y=second[0],k=/twice/.test(c[1])?2:second[1],Xc=Math.round(X*100),Yc=Math.round(Y*100),f:number[]=[];
  for(let b=1;b<Xc;b++){const a=Xc-b;if(k*a+b===Yc)f.push(b);}
  if(f.length!==1)throw Error(`${f.length} answers`);return f[0]/100;
 },
 'p4-items-per-post-or-gap':q=>{
  const c=ctx(q);
  if(/^\(a\)/.test(q.prompt)){const [,s]=nums(c[0]),[,k,T]=nums(c[1]);let gaps=0,things=0;while(things<T){gaps++;things+=k;}return JSON.stringify([String(gaps+1),String(gaps*s)]);}
  if(/flags/.test(q.prompt)&&/poles/.test(c[0])){
   const [L,s]=nums(c[0]),list=(c[1].match(/go (.*?) and so on/)![1]).split(/, /),pat=list.slice(0,list.findIndex((x,i)=>i>0&&x===list[0])),want=q.prompt.match(/many (\w+) flags/)![1];
   let n=0,i=0;for(let x=0;x<=L;x+=s,i++)if(pat[i%pat.length]===want)n++;return n;
  }
  if(/How many/.test(q.prompt)){const [k,s,L]=nums(c[0]);let n=0;for(let x=0;x<=L;x+=s)n+=k;return n;}
  const [k,s]=nums(c[0]),[T]=nums(c[1]);let L=0;for(;;L+=s){let n=0;for(let x=0;x<=L;x+=s)n+=k;if(n===T)return L;if(n>T)throw Error('no length');}
 },
 'p4-space-left-either-item':q=>{
  const c=ctx(q),m=c[0].match(/either (\d+) (.+?) or (\d+) (.+?)\./)!,A=+m[1],B=+m[3],n1=m[2],n2=m[4];
  const count=(name:string)=>{const r=c[1].match(new RegExp(`(\\d+) ${name.replace(/s$/,'')}s?\\b`));return r?+r[1]:0;};
  const used=count(n1)/A+count(n2)/B,asked=q.prompt.includes(n2)?B:A,left=(1-used)*asked;
  if(Math.abs(left-Math.round(left))>1e-9)throw Error('not whole');return Math.round(left);
 },
 'p4-shortest-route-network':q=>{
  const it=items(q),name=new Map<string,string>();
  for(const i of it)if(i.k==='text'&&/^[A-Z]$/.test(i.t!))name.set(i.at!.join(','),i.t!);
  const g=new Map<string,[string,number][]>();
  for(const i of it)if(i.k==='side'){const a=name.get(i.a!.join(',')),b=name.get(i.b!.join(','));if(!a||!b)throw Error('edge ends');const w=Math.round(vals(i.t!)[0]*60);(g.get(a)??g.set(a,[]).get(a)!).push([b,w]);(g.get(b)??g.set(b,[]).get(b)!).push([a,w]);}
  const [,S,T]=q.prompt.match(/from (\w) to (\w)\?/)!;let best=Infinity;
  const walk=(at:string,seen:string[],len:number)=>{if(at===T){best=Math.min(best,len);return;}for(const [nx,w] of g.get(at)??[])if(!seen.includes(nx))walk(nx,[...seen,nx],len+w);};
  walk(S,[S],0);return mixedOf(best/60);
 },
};
export default checks;
