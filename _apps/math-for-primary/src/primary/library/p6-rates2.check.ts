import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const get=(t:string,re:RegExp)=>{const m=t.match(re);if(!m)throw Error(`cannot read ${re}`);return m.slice(1).map(x=>Number(x.replace(/,/g,'')));};
/** Minutes after midnight for a time such as 3.05 pm. */
const minutes=(s:string)=>{const m=s.match(/(\d+)\.(\d\d) (am|pm)/)!;return Number(m[1])%12*60+Number(m[2])+(m[3]==='pm'?720:0);};
const times=(t:string)=>(t.match(/\d+\.\d\d (?:am|pm)/g)??[]).map(minutes);
const spans=(t:string)=>[...t.matchAll(/(\d+) h(?: (\d+) min)?|(\d+) min/g)].map(m=>m[3]?Number(m[3]):Number(m[1])*60+Number(m[2]??0));
const choice=(q:Seen,ok:(c:string)=>boolean)=>only(q.choices!.filter(ok));
/** Runs minute by minute until `done`, and returns the minutes used. */
const run=(step:(t:number)=>void,done:()=>boolean)=>{for(let t=0;t<5000;t++){if(done())return t;step(t);}throw Error('never ends');};

const stages:Check=q=>{
 const t=text(q);
 if(/Tap B was turned on \d+ minutes later/.test(t)){
  const [cap,a,b,d]=get(t,/holds ([\d,.]+) litres.*Tap A lets in ([\d.]+).*Tap B lets in ([\d.]+).*on (\d+) minutes later/);
  let w=0,fromB=0;const min=run(i=>{w+=a;if(i>=d){w+=b;fromB+=b;}},()=>w>=cap-1e-9);
  if(Math.abs(w-cap)>1e-9)throw Error('does not end on a whole minute');
  return /from Tap B/.test(q.prompt)?fromB:min;
 }
 if(/machine/.test(t)){
  const n=nums(t),[total,p,d,rate]=n;let made=0;return run(i=>{made+=i<d?p:rate;},()=>made>=total);
 }
 const [l,w,H,a,h1,b]=get(t,/is (\d+) cm long, (\d+) cm wide and (\d+) cm high.*Tap A let in (\d+).*was (\d+) cm deep.*Tap B let in (\d+)/);
 let v=0;return run(()=>{v+=(v<l*w*h1?a:a+b)*1000;},()=>v>=l*w*H);
};
const intervals:Check=q=>{
 if(q.picture){
  const rows=(q.picture as {rows:string[][]}).rows,len=(name:string)=>{const i=rows.findIndex(r=>r[1]===name);return minutes(rows[i+1][0])-minutes(rows[i][0]);};
  const m=q.prompt.match(/the (.+?) programme than the (.+?) programme/)!;return len(m[1])-len(m[2]);
 }
 const t=text(q),[a,b]=spans(t),[at]=times(t);
 if(/revised/.test(t))return choice(q,c=>minutes(c)+a+b===at);
 return choice(q,c=>minutes(c)+b===at+a);
};
const units:Check=q=>{
 const t=text(q);
 if(/months/.test(q.prompt)){const [y,n,d]=nums(t);return (y*d+n)*12/d;}
 if(/hours and minutes/.test(q.prompt)){const [total]=nums(t);let h=0,m=total;while(m>=60){m-=60;h++;}return JSON.stringify([String(h),String(m)]);}
 const [part,hours]=nums(t),all=hours*60;
 for(let d=1;d<=all;d++){const n=part*d/all;if(Number.isInteger(n))return `${n}/${d}`;}
 throw Error('no fraction');
};
const shape:Check=q=>{
 const t=text(q),label=(q.picture as {label?:string}|undefined)?.label??'';
 if(/Tank X/.test(t)){
  const [l1,w1,h1,l2,w2,h2]=nums(label),[rate]=nums(t);
  for(let min=1;min<500;min++){const a=h1-rate*1000*min/(l1*w1),b=h2+rate*1000*min/(l2*w2);if(Math.abs(a-b)<1e-9)return min;}
  throw Error('levels never match');
 }
 if(/full of water at first/.test(t)){
  const [l,w,h]=nums(label),[a,b,min,c,d]=nums(t);return (h*c/d-h*a/b)*l*w/1000/min;
 }
 const [L,W,H,th,rate]=nums(t);let water=0;
 const inside=(L-th-th)*(W-th-th),target=inside*(H-th)/2;
 return run(()=>{water+=rate*1000;},()=>water>=target);
};
const cycles:Check=q=>{
 const t=text(q);
 if(/toy cars/.test(t)){
  const [p,work,rest]=get(t,/makes (\d+) toy cars.*works for (\d+) minutes, then stops for (\d+)/),total=times(q.prompt)[0]-times(t)[0];
  let made=0;for(let i=0;i<total;i++)if(i%(work+rest)<work)made+=p;return made;
 }
 if(/holds/.test(t)&&/pipe/.test(t)){
  const [cap,a,b,on,off]=get(t,/holds (\d+) litres.*lets in (\d+).*drains out (\d+).*on for (\d+) minutes.*open for (\d+) minutes/);
  let w=0;return run(i=>{w=i%(on+off)<on?w+a:Math.max(0,w-b);},()=>w>=cap);
 }
 const [a,b,total]=get(t,/eats (\d+) g.*eats (\d+) g.*holds ([\d,]+) g/),names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 let left=total,day=-1;while(left>0){day++;left-=day%7<5?a:b;}
 return names[day%7];
};
const equalTime:Check=q=>{
 const t=text(q);
 if(/ratio of the time/.test(q.prompt)){
  const [a,b]=get(t,/only (\d+)\/(\d+)/);
  // A does b pieces in b minutes; B does a pieces in that time.
  return choice(q,c=>{const [x,y]=c.split(' : ').map(Number),timeA=b/(b/b),timeB=b/(a/b);return Math.abs(x*timeB-y*timeA)<1e-9;});
 }
 if(/each minute/.test(q.prompt)){
  const [a,b,more]=get(t,/only (\d+)\/(\d+).*?(\d+) more/);
  const found:number[]=[];for(let slow=1;slow<=500;slow++)if((slow+more)*a===slow*b)found.push(slow);return only(found);
 }
 const [total,x,y]=get(t,/had ([\d,]+) .*When \S+ had \S+ ([\d,]+) .*had \S+ ([\d,]+)\./);
 return total-y/x*total;
};
const sameJob:Check=q=>{
 const n=nums(text(q));
 if(/printer/.test(text(q))){
  const [a,t,b]=n;let done=0;const min=run(()=>{done+=b;},()=>done>=a*t);
  return /saved/.test(q.prompt)?t-min:min;
 }
 const [a,d,e]=n,found:number[]=[];for(let p=1;p<=500;p++)if(p*e===a*d)found.push(p);return only(found);
};
const checks:Record<string,Check>={'p6-rates-stages':stages,'p6-rates-intervals':intervals,'p6-rates-time-units':units,'p6-rates-tank-shape':shape,'p6-rates-cycles':cycles,'p6-rates-equal-time':equalTime,'p6-rates-same-job':sameJob};
export default checks;
