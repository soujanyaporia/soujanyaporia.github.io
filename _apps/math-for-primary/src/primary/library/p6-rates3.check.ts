import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const strip=(t:string)=>t.replace(/\d+[.:]\d\d(?: (?:am|pm))?/g,' ');
const minutes=(s:string)=>{const m=s.match(/(\d+)[.:](\d\d)(?: (am|pm))?/)!;return m[3]?Number(m[1])%12*60+Number(m[2])+(m[3]==='pm'?720:0):Number(m[1])*60+Number(m[2]);};
const clocks=(t:string)=>(t.match(/\d+[.:]\d\d(?: (?:am|pm))?/g)??[]).map(minutes);
const fmt=(t:number)=>`${Math.floor(t/60)%12||12}.${String(t%60).padStart(2,'0')} ${t%1440<720?'am':'pm'}`;
const fmt24=(t:number)=>`${String(Math.floor(t/60)%24).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const get=(t:string,re:RegExp)=>{const m=t.match(re);if(!m)throw Error(`cannot read ${re}`);return m.slice(1).map(x=>Number(x.replace(/,/g,'')));};
const pick=(q:Seen,c:string)=>only(q.choices!.filter(x=>x===c));
/** First whole number in 1…limit that makes `ok` true; throws if two do. */
const solve=(limit:number,ok:(n:number)=>boolean)=>{const r:number[]=[];for(let n=1;n<=limit;n++)if(ok(n))r.push(n);return only(r);};
/** Minutes in a duration such as “1 h 30 min”, “45 min” or “2 h”. */
const dur=(s:string)=>{const m=s.match(/(?:(\d+) h)?(?: ?(\d+) min)?/)!;return Number(m[1]??0)*60+Number(m[2]??0);};

const checks:Record<string,Check>={
 'p6-speed-midpoint':q=>{
  const t=text(q);
  if(/cycling/.test(t)){const [diff]=get(t,/was (\d+) m\/min faster/),[tot]=get(t,/were ([\d,]+) m apart/),[extra]=get(t,/cycled ([\d,]+) m further/);
   // try every speed of the slower cyclist and every time
   const hits:number[]=[];for(let u=1;u<=500;u++)for(let m=1;m<=100;m++){if((2*u+diff)*m===tot&&diff*m===extra)hits.push(u);}
   return only(hits);}
  const [s1,s2,d]=nums(strip(t));
  const mins=solve(1000,n=>(s1-s2)*n/60===2*d);
  if(/At what time/.test(q.prompt))return pick(q,fmt(clocks(t)[0]+mins));
  return (s1+s2)*mins/60;
 },
 'p6-speed-average-whole':q=>{
  const t=text(q),p=q.prompt;
  if(/house and the park/.test(p)){const [a,b,T]=get(t,/steady ([\d,]+) m\/min.*steady ([\d,]+) m\/min.*took (\d+) minutes/);
   const d=solve(20000,n=>Math.abs(n/a+n/b-T)<1e-9);return d;}
  if(/walked/.test(t)){const [d1,s1,d2,s2]=get(t,/walked (\d+) km at an average speed of (\d+) km\/h.*another (\d+) km at an average speed of (\d+)/);return (d1+d2)/(d1/s1+d2/s2);}
  if(/coach/.test(t)){const [D,d1,s1,s2]=get(t,/travelled (\d+) km.*first (\d+) km at (\d+) km\/h.*rest of the journey at (\d+) km\/h/);return D/(d1/s1+(D-d1)/s2);}
  const [d,a,b]=get(t,/drove (\d+) km.*speed of (\d+) km\/h.*speed of (\d+) km\/h/);return 2*d/(d/a+d/b);
 },
 'p6-speed-after-meeting':q=>{
  const t=text(q);
  if(/motorcycle/.test(t)){const cl=clocks(t),[sc,a,tot,red]=nums(strip(t)),tm=cl[1]-cl[0],route=sc*tm/60*tot/a;
   let sb=0;for(let s=1;s<300;s++){if(Math.abs((route-sc*tm/60)-s*tm/60)<1e-9)sb=s;}
   let pos=route-sc*tm/60,min=tm;for(;pos<route-1e-9;min++){pos+=(sb-red)/60;if(min>2000)throw Error('never');}return min;}
  if(/reach Town Q/.test(q.prompt)){const cl=clocks(t),[s1,s2]=nums(strip(t));const tw=cl[2]-cl[1],d2=s2*tw/60;let k=0;while(k*s1/60<d2-1e-9)k++;return pick(q,fmt(cl[2]+k));}
  const cl=clocks(t),[sA,g,rem]=nums(strip(t)),tA=cl[1]-cl[0];
  const sB=solve(300,s=>Math.abs(sA*tA/60-s*rem/60)<1e-9);
  return (sA*tA+sB*(tA-g))/60;
 },
 'p6-speed-units':q=>{
  const t=text(q),p=q.prompt;
  if(/cm\/s/.test(p)){const [d,s]=get(t,/moved ([\d.]+) m in (\d+) seconds/);return solve(1000,v=>Math.abs(v*s-d*100)<1e-6);}
  if(/minutes did the journey/.test(p)){const [d,s]=get(t,/(?:walked|cycled) ([\d,]+) m at a steady speed of (\d+) km/);return solve(1000,mn=>Math.abs(s*1000/60*mn-d)<1e-6);}
  if(/\d m in \d+ minutes/.test(t)){const [d,mn]=get(t,/(?:walked|cycled) ([\d,]+) m in (\d+) minutes/);return solve(300,s=>Math.abs(s*1000/60*mn-d)<1e-6);}
  const [d,mn]=get(t,/cycled ([\d.]+) km in (\d+) minutes/);return solve(300,s=>Math.abs(s*mn/60-d)<1e-6);
 },
 'p6-speed-journey-times':q=>{
  const t=text(q),cl=clocks(t);
  if(/arrive/.test(q.prompt)){const [d,s]=nums(strip(t));let k=0;while(s*k/60<d-1e-9)k++;if(Math.abs(s*k/60-d)>1e-9)throw Error('not whole minute');return pick(q,fmt(cl[0]+k));}
  if(/by the time/.test(q.prompt)){const [s]=nums(strip(t));return s*(cl[1]-cl[0])/60;}
  const [s,h,mi,d2]=t.includes(' h ')?get(t,/at (\d+) km\/h for (\d+) h (\d+) min.*another (\d+) km/):(()=>{const x=get(t,/at (\d+) km\/h for (\d+) (?:min|h).*another (\d+) km/);return t.match(/for (\d+) h\./)?[x[0],x[1],0,x[2]]:[x[0],0,x[1],x[2]];})();
  return s*(h*60+mi)/60+d2;
 },
 'p6-speed-overtake':q=>{
  const t=text(q);
  if(/jogged when/.test(q.prompt)){const [g,sl,fa]=get(t,/started (\d+) minutes before.*jogged at (\d+) m\/min and .* jogged at (\d+) m\/min/);
   let min=1;while(fa*min<sl*(g+min))min++;if(fa*min!==sl*(g+min))throw Error('no exact catch');return sl*(g+min);}
  const cl=clocks(t),[s1,s2]=nums(strip(t)).slice(0,2),g=cl[1]-cl[0];
  let k=1;while(s2*k<s1*(g+k)-1e-9)k++;if(Math.abs(s2*k-s1*(g+k))>1e-9)throw Error('no exact catch');
  if(/At what time/.test(q.prompt))return pick(q,fmt(cl[1]+k));
  const rem=dur((t.match(/Town Q ([^a]*?) after overtaking/)!)[1]);
  return s2*(k+rem)/60;
 },
 'p6-speed-opposing':q=>{
  const t=text(q);
  if(/At what time/.test(q.prompt)){const cl=clocks(t),[D,s1,s2]=nums(strip(t));let m=0;while(m<2000){const a=s1*(cl[1]+m-cl[0])/60,b=s2*m/60;if(Math.abs(a+b-D)<1e-9)return pick(q,fmt(cl[1]+m));m++;}throw Error('no meet');}
  if(/How many minutes/.test(q.prompt)){const [D,s1,s2]=nums(t);return solve(1000,n=>Math.abs((s1+s2)*n/60-D)<1e-9);}
  const [D,s1,s2]=nums(t);const mn=solve(1000,n=>Math.abs((s1+s2)*n/60-D)<1e-9);return s1*mn/60;
 },
 'p6-time-sum-difference':q=>{
  const t=text(q);
  let total:number,diff:number;
  if(/relay/.test(t)){diff=get(t,/for (\d+) minutes longer/)[0];total=dur(t.match(/total running time was ([^.]*)\./)![1]);}
  else{total=get(t,/Together they lasted (\d+) minutes/)[0];diff=get(t,/was (\d+) minutes (?:longer|shorter)/)[0];}
  const small=solve(total,a=>a+(a+diff)===total);
  return /longer one/.test(q.prompt)?small+diff:small;
 },
 'p6-speed-separation':q=>{
  const t=text(q);
  if(/race/.test(t)){const [tm,gap,s]=nums(t);return solve(1000,v=>v*tm+gap===s*tm);}
  const cl=clocks(t),[s1,s2]=nums(strip(t)),end=minutes(q.prompt.match(/\d+\.\d\d (?:am|pm)/)![0]);
  return Math.abs(s1*(end-cl[0])/60-s2*(end-cl[1])/60);
 },
 'p6-time-equal-usage':q=>{
  const t=text(q);let cap:number,n:number,T:number;
  if(/lesson/.test(t)){[cap,T,n]=get(t,/has (\d+) .* for a lesson that lasts (\d+) hours?\. There are (\d+) pupils/);T*=60;}
  else{[T,cap,n]=get(t,/lasted (\d+) minutes\. A team always has (\d+) .* The team has (\d+)/);}
  let used=0;for(let m=0;m<T;m++)used+=cap;
  const each=used/n;return /rest/.test(q.prompt)?T-each:each;
 },
 'p6-time-related-stages':q=>{
  const t=text(q);
  if(/24-hour/.test(q.prompt)){const start=clocks(t)[0],d=dur(t.match(/She spent ([^.]*)\./)![1]),k=/twice/.test(t)?2:3;return pick(q,fmt24(start+d+k*d));}
  const cl=clocks(t),total=cl[1]-cl[0];
  if(/half as long/.test(t))return solve(total,b=>b+2*b===total);
  const k=/twice/.test(t)?2:Number(t.match(/(\d+) times/)![1]);
  return solve(total,a=>a+k*a===total);
 },
 'p6-rate-in-and-out':q=>{
  const t=text(q);
  if(/more minutes/.test(q.prompt)){const [cap,a,b,i,o]=get(t,/holds (\d+) litres.*was (\d)\/(\d) full.*in (\d+) litres.*out (\d+) litres?/);
   let w=cap*a/b,min=0;while(w<cap-1e-9){w+=i-o;min++;if(min>5000)throw Error('never');}return min;}
  const [l,w,h]=get(t,/is (\d+) cm long, (\d+) cm wide and (\d+) cm high/),cap=l*w*h/1000;
  if(/How many litres/.test(q.prompt)){const [out,tm]=get(t,/out through Tap Y at ([\d.]+) litres? per minute.*in (\d+) minutes/);
   for(let x=out;x<=100;x+=0.5)if(Math.abs((x-out)*tm-cap)<1e-9)return x;throw Error('none');}
  const [inn,out]=get(t,/in ([\d.]+) litres? of water per minute. Tap Y lets out ([\d.]+) litres?/);
  let v=0,min=0;while(v<cap-1e-9){v+=inn-out;min++;if(min>5000)throw Error('never');}return min;
 },
};
export default checks;
