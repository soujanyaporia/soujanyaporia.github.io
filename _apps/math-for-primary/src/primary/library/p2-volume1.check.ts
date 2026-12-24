import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>(q.context??[]).join(' ');
const only=<T,>(xs:T[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
type Item={k:string;p?:number[][];at?:number[];t?:string;arrow?:boolean;fill?:string};
const items=(q:Seen)=>(q.picture as unknown as {items:Item[]}).items;
const rows=(q:Seen)=>(q.picture as unknown as {rows:string[][]}).rows;
const boxes=(q:Seen)=>{const polys=items(q).filter(i=>i.k==='poly').map(i=>({w:i.p![1][0]-i.p![0][0],h:i.p![2][1]-i.p![0][1],x:i.p![0][0]}));return polys;};

const checks:Record<string,Check>={
 'p2-v1-estimate-from-reference':q=>{
  const [ref]=nums(q.context![0]),polys=items(q).filter(i=>i.k==='poly'),w=polys.map(p=>p.p![1][0]-p.p![0][0]),ratio=w[1]/w[0];
  if(Math.abs(ratio-Math.round(ratio))>1e-6)throw Error('not whole');
  const dashes=items(q).filter(i=>i.k==='line').length;if(dashes!==Math.round(ratio)-1)throw Error('dashes');
  return Math.round(ratio)*ref;
 },
 'p2-v1-volume-between-bounds':q=>{
  if(q.picture){
   const r=rows(q),val=(n:string)=>Number(r.find(x=>x[0]===n)![1]),lo=val('A'),hi=val('D');
   return only(q.choices!.filter(c=>{const v=val(c.replace('Container ',''));return v>lo&&v<hi;}));
  }
  const [lo,hi]=nums(q.context![0]);
  return only(q.choices!.filter(c=>{const v=nums(c)[0];return v>lo&&v<hi;}));
 },
 'p2-v1-two-scales-heavier':q=>{
  const it=items(q),arrows=it.filter(i=>i.arrow).map(i=>i.p![0][0]),nm=it.filter(i=>i.k==='text'&&/^[A-Za-z ]+$/.test(i.t!)).map(i=>i.t!);
  if(arrows.length!==2||nm.length!==2)throw Error('read');
  const x=arrows[0],y=arrows[1];
  if(/^Which/.test(q.prompt))return x>y?nm[0]:nm[1];
  return Math.abs(x-y);
 },
 'p2-v1-packets-needed':q=>{
  const [per,n,pk]=nums(ctx(q)),total=per*n;let c=0;for(let g=0;g<=total;g++)if(g*pk>=total){c=g;break;}
  if(c*pk!==total)throw Error('not exact');return c;
 },
 'p2-v1-three-linked-amounts':q=>{
  const c=ctx(q),twice=/twice/.test(c),a=nums(c),L=a[0],k=twice?2:a[1],d=a[a.length-1],B=L*k,C=B-d;
  return L+B+C;
 },
 'p2-v1-two-unit-mixture':q=>{
  const c=q.context!,n=nums(c[0])[0],T=nums(c[2])[0],len=[...c[1].matchAll(/Each (\w+) \w+ was (\d+) (?:m|cm) long/g)].map(m=>[m[1],Number(m[2])] as [string,number]);
  const want=len.find(l=>q.prompt.includes(` ${l[0]} `))![0],hits:number[]=[];
  for(let a=0;a<=n;a++)if(a*len[0][1]+(n-a)*len[1][1]===T)hits.push(len[0][0]===want?a:n-a);
  return only(hits);
 },
 'p2-v1-capacity-label':q=>{
  const t=items(q).filter(i=>i.k==='text').map(i=>i.t!),list:[string,number][]=[];
  for(let i=0;i<t.length;i+=2)list.push([t[i+1].toLowerCase(),nums(t[i])[0]]);
  if(/poured/.test(ctx(q))){const mm=ctx(q).match(/from a full (\w+) into the empty (\w+)/)!,get=(n:string)=>list.find(l=>l[0]===n)![1];return get(mm[2])-get(mm[1]);}
  if(/^Which/.test(q.prompt)){const most=/most/.test(q.prompt),best=[...list].sort((a,b)=>most?b[1]-a[1]:a[1]-b[1])[0][0];return best.charAt(0).toUpperCase()+best.slice(1);}
  throw Error('unknown');
 },
 'p2-v1-two-containers-labels':q=>{
  const t=items(q).filter(i=>i.k==='text').map(i=>i.t!),x=nums(t[0])[0],y=nums(t[2])[0];
  return /altogether/.test(q.prompt)?x+y:Math.abs(x-y);
 },
 'p2-v1-group-volumes-combined':q=>{
  const r=rows(q),per=r.map(x=>({name:x[0].toLowerCase(),v:Number(x[2])/Number(x[1])}));
  const want=(name:string)=>{const m=q.prompt.match(new RegExp(`(\\d+) ${name}`));return Number(m![1]);};
  const a=want(per[0].name)*per[0].v,b=want(per[1].name)*per[1].v;
  if(/How much more/.test(q.prompt)){const mm=q.prompt.match(/in (\d+) (\w+) than in (\d+) (\w+)/)!,hi=Number(mm[1])*per.find(p=>p.name===mm[2])!.v,lo=Number(mm[3])*per.find(p=>p.name===mm[4])!.v;if(hi<=lo)throw Error('asks more of the smaller');return hi-lo;}
  return a+b;
 },
 'p2-v1-order-by-glasses':q=>{
  const r=rows(q).map(x=>[x[0],Number(x[1])] as [string,number]),least=/least/.test(q.prompt),srt=[...r].sort((a,b)=>least?a[1]-b[1]:b[1]-a[1]);
  if(new Set(r.map(x=>x[1])).size!==3)throw Error('ties');
  return srt.map(x=>x[0]).join(', ');
 },
 'p2-v1-same-width-greater-capacity':q=>{
  const it=items(q),b=boxes(q),names=it.filter(i=>i.k==='text').map(i=>i.t!),vol=b.map(x=>x.w*x.h),most=/more/.test(q.prompt);
  const v=most?Math.max(...vol):Math.min(...vol);return only([names[vol.indexOf(v)]]);
 },
};
export default checks;
