import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const get=(t:string,re:RegExp)=>{const m=t.match(re);if(!m)throw Error(`cannot read ${re}`);return m.slice(1);};
const pick=(q:Seen,c:string)=>only(q.choices!.filter(x=>x===c));
const cents=(s:string)=>Math.round(Number(s)*100);
/** Clock times that carry am or pm. */
const clocks=(t:string)=>[...t.matchAll(/(\d+)\.(\d\d) (am|pm)/g)].map(m=>Number(m[1])%12*60+Number(m[2])+(m[3]==='pm'?720:0));
const fmt=(t:number)=>{t=((t%1440)+1440)%1440;return `${Math.floor(t/60)%12||12}.${String(t%60).padStart(2,'0')} ${t<720?'am':'pm'}`;};
const fmt24=(t:number)=>{t=((t%1440)+1440)%1440;return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;};
const c24=(t:string)=>{const m=only([...t.matchAll(/(\d\d):(\d\d)/g)].slice(0,1));return Number(m[1])*60+Number(m[2]);};
const all24=(t:string)=>[...t.matchAll(/(\d\d):(\d\d)/g)].map(m=>Number(m[1])*60+Number(m[2]));
const dur=(s:string)=>{const m=s.match(/(?:(\d+) h)?(?: ?(\d+) min)?/)!;return Number(m[1]??0)*60+Number(m[2]??0);};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

const checks:Record<string,Check>={
 'p6-rates4-unit-price':q=>{
  const t=text(q);
  if(/^How much does 100 g/.test(q.prompt)){
   const k=Number(get(t,/^(\d+) kg/)[0]),g=Number(get(t,/as much as ([\d,]+) g/)[0].replace(/,/g,'')),pc=cents(get(t,/costs \$(\d+\.\d\d)/)[0]);
   const hits:number[]=[];for(let c=1;c<=6000;c++)if(c*g===k*pc*100)hits.push(c);return only(hits)/100;
  }
  if(/Which stall/.test(q.prompt)){
   const rows=(q.picture as {rows:string[][]}).rows,[a1,x1]=rows[0][1].match(/(\d+) for \$(\d+\.\d\d)/)!.slice(1).map(Number),[a2,x2]=rows[1][1].match(/(\d+) for \$(\d+\.\d\d)/)!.slice(1).map(Number);
   let L=1;while(L%a1||L%a2)L++;const A=Math.round(L/a1*x1*100),B=Math.round(L/a2*x2*100);if(A===B)throw Error('tie');return pick(q,A<B?'Stall A':'Stall B');
  }
  const [a1,x1,a2,x2]=get(t,/sells (\d+) .*? for \$(\d+\.\d\d)\. Shop B sells (\d+) .*? for \$(\d+\.\d\d)/).map(Number),N=Number(get(t,/buy (\d+)/)[0]);
  const A=Math.round(x1*100)/a1*N,B=Math.round(x2*100)/a2*N;return Math.abs(A-B)/100;
 },
 'p6-rates4-slow-watch':q=>{
  const t=text(q),[shown]=clocks(t),[o,d,e]=nums(t.replace(/\d+\.\d\d (?:am|pm)/g,' '));
  const real=/slow/.test(t)?shown+o:shown-o,arrive=real+d;
  if(/supposed to start/.test(q.prompt))return pick(q,fmt(arrive+e));
  return pick(q,fmt(arrive));
 },
 'p6-rates4-output-parts':q=>{
  const t=text(q),[px,py,qx,qy]=nums(t.split('Machine P printed')[0]),[tp,tq]=nums(('Machine P printed'+t.split('Machine P printed')[1]).replace(/Part \d/g,''));
  const made=(x:number,y:number,mins:number)=>{let p=0;for(let s=1;s<=mins*60;s++)if(s%y===0)p+=x;return p;};
  const total=made(px,py,tp)+made(qx,qy,tq),L=get(q.prompt,/Machine ([PQ]) only/)[0],[x,y]=L==='P'?[px,py]:[qx,qy];
  let mins=0;while(made(x,y,mins)<total)mins++;if(made(x,y,mins)!==total)throw Error('not exact');
  return JSON.stringify([String(total),String(mins)]);
 },
 'p6-rates4-cut-time':q=>{
  const c=q.context!,sim=(n:number,c1:number,rest:number)=>{let p=1,time=0;while(p<n){p++;time+=c1+(p<n?rest:0);}return time;};
  if(c.length===2){
   const [T0,n]=nums(c[0]),T=nums(q.prompt)[0];let cc=1;while(sim(n,cc,0)!==T0)cc++;let p=1,time=0;while(time+cc<=T){p++;time+=cc;}return p;
  }
  if(c.length===1){const [T0,n]=nums(c[0]),M=nums(q.prompt)[0];let cc=1;while(sim(n,cc,0)!==T0)cc++;return sim(M,cc,0);}
  const [n,rest]=nums(c[0]),T=nums(c[1])[0],M=nums(c[2])[0],hits:number[]=[];for(let cc=1;cc<=60;cc++)if(sim(n,cc,rest)===T)hits.push(cc);return sim(M,only(hits),rest);
 },
 'p6-rates4-plausible-speed':q=>{
  const t=q.prompt,expect=/sprinter/.test(t)?10:/bicycle/.test(t)?15:/expressway/.test(t)?80:/walks/.test(t)?5:/aeroplane/.test(t)?900:NaN;
  if(Number.isNaN(expect))throw Error('unknown');
  const opts=q.choices!.map(c=>({c,v:Number(c.replace(/(\d) (\d{3})/g,'$1$2').match(/[\d.]+/)![0])}));
  opts.sort((a,b)=>Math.abs(Math.log(a.v/expect))-Math.abs(Math.log(b.v/expect)));
  if(Math.abs(Math.log(opts[1].v/expect))<2*Math.abs(Math.log(opts[0].v/expect))+1)throw Error('not clear');
  return opts[0].c;
 },
 'p6-rates4-van-behind':q=>{
  const t=text(q),[start]=clocks(t),vv=Number(get(t,/steady (\d+) km\/h/)[0]),tm=dur(get(t,/arrived at Town Q (.*?) after it left/)[0].trim()),d=Number(get(t,/still (\d+) km/)[0]);
  // the car's speed is the only one that makes the car cover (van's distance + gap) in the same time
  const hits:number[]=[];for(let s=1;s<=250;s++)if(s*tm===vv*tm+d*60)hits.push(s);const s=only(hits),D=s*tm/60;
  if(/average speed/.test(q.prompt))return s;
  if(/distance between/.test(q.prompt))return D;
  let t2=0;while(vv*t2<D*60)t2++;return pick(q,fmt(start+t2));
 },
 'p6-rates4-rental-start':q=>{
  const t=text(q),rows=(q.picture as {rows:string[][]}).rows,total=cents(get(t,/paid \$(\d+\.\d\d)/)[0]);
  const rate=rows.reduce((s,[name,r])=>s+cents(r.slice(1))*(t.includes(`2 ${name}s`)?2:1),0);
  const hits:number[]=[];for(let m=1;m<=720;m++)if(rate*m===total*60)hits.push(m);const mins=only(hits);
  if(/how many minutes/i.test(q.prompt))return mins;
  const [end]=clocks(get(t,/returned all the items at (\d+\.\d\d (?:am|pm))/)[0]);return pick(q,fmt(end-mins));
 },
 'p6-rates4-gaining-clock':q=>{
  const t=text(q);let now:number,hours:number,per:number;
  if(/set a clock/.test(t)){const [set,real]=all24(t);hours=((real-set)+1440)%1440/60;now=real;per=Number(get(t,/gains (\d+)/)[0]);
   // the clock was right at the start; it gains `per` each hour, so at the real time it shows real + gain
   return pick(q,fmt24(now+hours*per));}
  now=c24(get(t,/shows (\d\d:\d\d)/)[0]);hours=Number(get(q.prompt,/(\d+) hours later/)[0]);
  if(/loses/.test(t)){per=Number(get(t,/loses (\d+)/)[0]);for(let i=0;i<hours;i++)now+=60-per;}
  else{per=Number(get(t,/gains (\d+)/)[0]);for(let i=0;i<hours;i++)now+=60+per;}
  return pick(q,fmt24(now));
 },
 'p6-rates4-minute-hand':q=>{
  const t=text(q);
  if(/What fraction/.test(q.prompt)){
   const [a,b]=clocks(t);let mins=b-a;if(mins<=0)mins+=1440;const g=gcd(mins,60),n=mins/g,d=60/g,w=Math.floor(n/d),r=n%d;
   return r===0?String(w):w?`${w} ${r}/${d}`:`${r}/${d}`;
  }
  const turn=get(t,/makes (.*?) clockwise/)[0],f=turn.match(/(?:(\d+) )?(\d+)\/(\d+)/)!,turns=Number(f[1]??0)+Number(f[2])/Number(f[3]);
  let mins=0;for(let i=1;i<=turns*60+1e-9;i++)mins=i;
  if(/:/.test(t))return pick(q,fmt24(c24(t)+mins));
  return pick(q,fmt(clocks(t)[0]+mins));
 },
 'p6-rates4-age-sum':q=>{
  const t=text(q),M=Number(get(t,/is (\d+) years old/)[0]);let d:number,s:number;
  if(/’s daughter \S+ is \d+ years/.test(t)){d=Number(get(t,/’s daughter \S+ is (\d+) years/)[0]);s=d*(/twice/.test(t)?2:3);}
  else{
   const j=Number(get(t,/will be (\d+) times as old/)[0]),D=Number(get(t,/when \S+ is (\d+) years old/)[0]),hits:number[]=[];
   for(let x=1;x<D;x++){const later=D-x;if(M+later===j*(2*x+later))hits.push(x);}
   d=only(hits);s=2*d;
  }
  for(let y=0;y<=100;y++)if(d+y+s+y===M+y)return M+y;
  throw Error('never');
 },
 'p6-rates4-meeting-slowing':q=>{
  const t=text(q),L=nums(t.split('track')[1])[0],[a,b,dec]=nums(t.split('In the first second')[1]);
  let covered=0,da=0,sec=0;while(covered<L){da+=a-sec*dec;covered+=a+b-2*sec*dec;sec++;if(sec>50)throw Error('never');}
  if(covered!==L)throw Error('not exact');
  return /How far/.test(q.prompt)?da:sec;
 },
 'p6-rates4-letters-until':q=>{
  const t=text(q),group=get(t,/: ([A-D](?: [A-D])*)\./)[0].split(' '),[target,n]=get(t,/letter ([A-D]) appears exactly (\d+)/),want=Number(n);
  let len=0,seen=0,s:string[]=[];while(seen<want){const ch=group[len%group.length];s.push(ch);if(ch===target)seen++;len++;}
  const other=q.prompt.match(/number of the letter ([A-D])/);
  return other?s.filter(c=>c===other[1]).length:len;
 },
};
export default checks;
