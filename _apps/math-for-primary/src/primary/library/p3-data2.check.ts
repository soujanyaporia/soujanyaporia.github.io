import type {Check} from './check';
import {nums} from './check';
type Bars={values:number[];labels:string[];scale:number};
type Item={k:string;p?:number[][];at?:number[];c?:number[];t?:string};
const items=(p:unknown)=>(p as {items:Item[]}).items;
const bars=(q:{picture?:unknown})=>q.picture as Bars;
const value=(b:Bars,l:string)=>{const i=b.labels.indexOf(l);if(i<0)throw Error('label '+l);return b.values[i];};
const only=<T,>(a:T[])=>{if(a.length!==1)throw Error('not one answer: '+a.length);return a[0];};
/** Each graph as label → number, measured from the grid lines and bar heights. */
function graphs(list:Item[]){
 const out:{title:string;data:Record<string,number>}[]=[];let group:Item[]=[];
 const done=()=>{if(!group.length)return;const ticks=group.filter(i=>i.k==='text'&&/^\d+$/.test(i.t!)),zero=ticks.find(t=>t.t==='0')!.at![1],top=ticks.reduce((a,b)=>Number(a.t)>Number(b.t)?a:b),per=Number(top.t)/(top.at![1]-zero);
  const labels=group.slice(1).filter(i=>i.k==='text'&&i.at![1]<zero),data:Record<string,number>={};
  group.filter(i=>i.k==='poly').forEach(p=>{const xs=p.p!.map(c=>c[0]),mid=(Math.min(...xs)+Math.max(...xs))/2,l=labels.find(t=>Math.abs(t.at![0]-mid)<.1)!;data[l.t!]=Math.round((Math.max(...p.p!.map(c=>c[1]))-zero)*per);});
  out.push({title:group[0].t!,data});group=[];};
 for(const i of list){if(i.k==='text'&&i.t!.startsWith('Graph'))done();group.push(i);}done();return out;
}
const circles=(list:Item[],name:string)=>{const y=list.find(i=>i.k==='text'&&i.t===name)!.at![1];return list.filter(i=>i.k==='circle'&&i.c![1]===y).length;};
const checks:Record<string,Check>={
 'p3-data2-matching-graph':q=>{
  const want=Object.fromEntries(q.context![1].replace(/^.*?are: /,'').replace(/\.$/,'').split('; ').map(x=>x.split(', ')).map(([k,n])=>[k,Number(n)])),g=graphs(items(q.picture));
  if(/Which bar graph/.test(q.prompt))return only(g.filter(x=>Object.keys(want).every(k=>x.data[k]===want[k]))).title;
  return only(Object.keys(want).filter(k=>g[0].data[k]!==want[k]));
 },
 'p3-data2-pictograph-key':q=>{
  const list=items(q.picture),names=list.filter(i=>i.k==='text'&&!i.t!.includes('=')).map(i=>i.t!),fact=q.context![1],all=list.filter(i=>i.k==='circle').length,row=/altogether/.test(fact)?all:circles(list,fact.split(' ')[0]),n=nums(fact)[0];
  const key=only(Array.from({length:100},(_,i)=>i+1).filter(k=>k*row===n));
  if(/each circle/.test(q.prompt))return key;return key*circles(list,names.find(x=>q.prompt.includes(` ${x} `))!);
 },
 'p3-data2-facts-statement':q=>{
  const [a,b]=q.context!,s=q.prompt.match(/“(.+)”/)![1],c=['True','False','Not possible to tell'];
  if(/field/.test(a)){const [L,W]=nums(a),n=nums(b)[0];let P=0;for(const side of [L,W,L,W])P+=side;
   if(/faster|minutes/.test(s))return c[2];const d=nums(s)[0];return (/perimeter/.test(s)?P:n*P)===d?c[0]:c[1];}
  if(/shop/.test(a)){const [pa,pp]=nums(a).map(x=>Math.round(x*100)),[x,y]=nums(b);if(/note|left/.test(s))return c[2];let cost=0;for(let i=0;i<x;i++)cost+=pa;for(let i=0;i<y;i++)cost+=pp;return Math.round(nums(s)[0]*100)===cost?c[0]:c[1];}
  const clean=(t:string)=>nums(t.replace(/3[ABC]/g,'')),[p,r]=clean(a),T=clean(b)[0],seen=new Set<boolean>();
  for(let x=0;x<=600;x++){if(!(p+r+x>T))continue;seen.add(/more cans than/.test(s)?x>r:/3C collected more than/.test(s)?x>clean(s)[0]:p+r===clean(s)[0]);}
  return seen.size>1?c[2]:seen.has(true)?c[0]:c[1];
 },
 'p3-data2-equalise-hidden-bar':q=>{
  const b=bars(q),ctx=q.context!.join(' ');
  if(/Bag/.test(ctx)){const A=value(b,'Bag A'),C=value(b,'Bag C'),D=value(b,'Bag D');return only(Array.from({length:400},(_,x)=>x).filter(x=>A+x+C+D===4*C&&x<=C));}
  const c=q.prompt.match(/did (\w+) have/)![1],[a,,]=q.context![1].split(' '),other=b.labels.find(l=>l!==a&&l!==c)!,F=value(b,other);
  return only(Array.from({length:400},(_,x)=>x).filter(x=>value(b,a)+x+F===3*F));
 },
 'p3-data2-missing-frequency':q=>{
  const b=bars(q),total=nums(q.context![1].split('. ')[1])[0],gap=only(b.values.flatMap((x,i)=>x?[]:[i]));
  const n=only(Array.from({length:200},(_,x)=>x).filter(x=>{let t=0;b.values.forEach((v,i)=>{for(let p=0;p<(i===gap?x:v);p++)t+=Number(b.labels[i]);});return t===total;}));
  if(!/\(a\)/.test(q.prompt))return n;
  return JSON.stringify([String(b.values.reduce((s,v,i)=>s+(Number(b.labels[i])>2?(i===gap?n:v):0),0)),String(n)]);
 },
 'p3-data2-two-hidden-bars':q=>{
  const b=bars(q),total=nums(q.context![0])[0];if(b.values.filter(v=>!v).length!==2)throw Error('gaps');
  return only(Array.from({length:200},(_,x)=>x).filter(x=>b.values.reduce((s,v)=>s+(v||x),0)===total));
 },
 'p3-data2-share-one-row':q=>{
  const b=bars(q),give=q.context![1].split(' ')[0],get=b.labels.find(l=>q.prompt.includes(` ${l} `))!,have=Object.fromEntries(b.labels.map((l,i)=>[l,b.values[i]]));
  const rest=b.labels.filter(l=>l!==give);for(let left=have[give],i=0;left>0;left--,i++)have[rest[i%3]]++;return have[get];
 },
};
export default checks;
