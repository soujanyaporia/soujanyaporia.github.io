import type {Check} from './check';
import {nums} from './check';

/** Each answer is found again by counting or trying every value, reading only what the pupil sees. */
type T={rows:string[][]};
const text=(q:Parameters<Check>[0])=>[...(q.context??[]),q.prompt].join(' ').replace(/(\d),(?=\d{3})/g,'$1');
const one=(lo:number,hi:number,ok:(x:number)=>boolean)=>{const found:number[]=[];for(let x=lo;x<=hi;x++)if(ok(x))found.push(x);if(found.length!==1)throw Error(`${found.length} answers`);return found[0];};
const get=(t:string,re:RegExp)=>{const m=t.match(re);if(!m)throw Error(`cannot read ${re} in ${t}`);return m.slice(1);};
const n=(t:string,re:RegExp)=>Number(get(t,re)[0]);
/** Dollars in the text, as cents. */
const cents=(t:string)=>[...t.matchAll(/\$(\d+(?:\.\d+)?)/g)].map(x=>Math.round(Number(x[1])*100));
const minutes=(t:string)=>[...t.matchAll(/(\d+):(\d+) (a|p)\.m\./g)].map(x=>(Number(x[1])%12+(x[3]==='p'?12:0))*60+Number(x[2]));
const near=(a:number,b:number)=>Math.abs(a-b)<1e-6;
/** Charges block by block until the time or mass is covered. */
const blocks=(need:number,first:number,size:number)=>{let covered=first,k=0;while(covered<need-1e-9){covered+=size;k++;}return k;};

const checks:Record<string,Check>={
 'p6-pct2-discount-stages':q=>{const t=text(q),c=cents(t);
  if(t.includes('onwards')){const pc=n(t,/(\d+)% discount/),from=n(t,/from the (\d+)/),count=n(q.prompt,/pay for (\d+)/);let s=0;for(let i=1;i<=count;i++)s+=i>=from?c[0]*(100-pc)/100:c[0];return s/100;}
  if(t.includes('cheaper item')){const [hi,lo]=[n(t,/(\d+)% discount on the cheaper/),n(t,/(\d+)% discount on the dearer/)],[x,y]=[c[0],c[1]].sort((a,b)=>b-a);return (x-x*lo/100+y-y*hi/100)/100;}
  const pc=n(t,/(\d+)% discount/),S=c[0]/100,N=n(t,/had (\d+)/),sold=n(t,/sold (\d+) of/),U=one(1,1000,u=>near(u*(100-pc)/100,S));let s=0;for(let i=0;i<N;i++)s+=i<sold?S:U;return s;},
 'p6-pct2-weight-charges':q=>{
  if(q.picture){const t=q.picture as T,free=Number(get(t.rows[0][0],/First (\d+)/)[0]),w=[...q.prompt.matchAll(/([\d.]+) kg/g)].map(x=>Number(x[1]));let s=0;w.forEach((kg,i)=>{s+=(cents(t.rows[0][i+1])[0]+blocks(kg,free,1)*cents(t.rows[1][i+1])[0])/100;});return s;}
  const t=text(q),[count,g]=[n(t,/packs (\d+)/),n(t,/mass of (\d+) g/)],c=cents(t);return (c[0]+blocks(count*g,1000,500)*c[1])/100;},
 'p6-pct2-rental-time':q=>{const t=text(q),times=minutes(t),dur=times.length?times[1]-times[0]:(()=>{const [h,m]=get(t,/used for (\d+) h(?: (\d+) min)?/);return Number(h)*60+Number(m??0);})(),c=cents(t),first=c[0]+blocks(dur,60,30)*c[1];
  if(t.includes('Shop Q')){let other=c[2],covered=60;while(covered<dur){covered+=60;other+=c[2];}return Math.min(first,other)/100;}
  return n(t,/rents (\d+)/)*first/100;},
 'p6-pct2-same-count':q=>{const t=text(q);
  if(t.includes('Shop P')){const c=cents(t),small=c[0],big=c[1],d=c[2]*(/ more\./.test(t)?1:-1),a=n(t,/sold (\d+) small/),b=n(t,/and (\d+) big/);return one(0,a+b,x=>x*small+(a+b-x)*big===a*small+b*big+d);}
  const count=n(t,/each had (\d+) coins/),people=[...t.matchAll(/(\w+) had (\d+) twenty-cent/g)].map(x=>({name:x[1],v:Number(x[2])*20+(count-Number(x[2]))*50}));
  if(q.choices){people.push({name:get(t,/(\w+) had only fifty-cent/)[0],v:count*50});return people.sort((a,b)=>b.v-a.v).map(p=>p.name).join(', ');}
  return Math.abs(people[0].v-people[1].v)/100;},
 'p6-pct2-price-bands':q=>{
  if(q.picture){const t=q.picture as T,w=nums(t.rows[0][0])[0],used=nums(q.prompt)[0],price=t.rows.map(r=>cents(r[1])[0]);let s=0;for(let i=1;i<=used;i++)s+=price[i<=w?0:i<=2*w?1:2];return s/100;}
  const t=text(q),c=cents(t),books=n(t,/returned (\d+) books/),free=n(t,/first (\d+) days/);return one(1,200,days=>{let s=0;for(let d=1;d<=days;d++)s+=books*(d<=free?c[0]:c[1]);return s===c[2];});},
 'p6-pct2-same-spending':q=>{const t=text(q),c=cents(t);
  if(t.includes('discount')){const T=c[0],pc=n(t,/a (\d+)% discount/),e=n(t,/bought (\d+) more/);const na=one(1,2000,k=>{const u=T/k;return near(T/(u*(100-pc)/100),k+e);});return JSON.stringify([String(na+e),String(T/na/100)]);}
  const [a,b]=get(t,/stall, (\d+) \w+ cost as much as (\d+)/).map(Number),d=c[0],px=one(1,5000,p=>a*p===b*(p+d));
  return (q.prompt.includes('altogether')?a*px+b*(px+d):px+d)/100;},
 'p6-pct2-every-full-set':q=>{const t=text(q),c=cents(t);
  if(t.includes('takes $')){let paid=c[2];for(let s=c[1];s<=c[2];s+=c[1])paid-=c[0];return paid/100;}
  const a=c[0],bonus=c[1],size=n(t,/every (\d+)/),earn=(k:number)=>{let s=0;for(let i=1;i<=k;i++){s+=a;if(i%size===0)s+=bonus;}return s;};
  if(t.includes('smallest')){let k=0;while(earn(k)<c[2])k++;return k;}
  return earn(n(q.prompt,/selling (\d+)/))/100;},
 'p6-pct2-equal-numbers':q=>{const t=text(q),c=cents(t),value:Record<string,number>={'ten-cent':10,'twenty-cent':20,'fifty-cent':50,'one-dollar':100};
  if(t.includes('adult ticket'))return one(1,2000,k=>k*c[0]+k*c[1]===c[2]);
  if(t.includes('same number of each')){const [x,y]=get(t,/has only ([\w-]+) coins and ([\w-]+) coins/);return 2*one(1,2000,k=>k*value[x]+k*value[y]===c[0]);}
  const k=n(t,/had (\d+) more/);return 2*one(0,2000,f=>f*50+(f+k)*100===c[0])+k;},
 'p6-pct2-fixed-and-percent':q=>{const t=text(q);
  if(t.includes('baker')){const N=n(t,/sold (\d+)/),pc=n(t,/sold (\d+)%/),[a,b]=get(t,/had (\d+)\/(\d+)/).map(Number),T=one(N+1,20000,x=>(x-N)*(100-pc)*b===a*x*100);return (T-N)*pc/100;}
  if(t.includes('booth')){const pc=n(t,/sold (\d+)%/),a=n(t,/sold (\d+) fewer tickets on Tuesday/),b=n(t,/sold (\d+) fewer tickets on Wednesday/),thu=n(t,/Thursday, it sold (\d+)/),T=one(1,20000,x=>{const mon=x*pc/100;return mon+(mon-a)+(mon-a-b)+thu===x/2;});return T/2;}
  const F=cents(t)[0]/100,pc=n(t,/was (\d+)%/),s=n(t,/had (\d+)% of/),rem=one(1,20000,x=>x*pc===F*100);return one(1,100000,O=>O*s===(rem-F)*100);},
 'p6-pct2-percent-transfers':q=>{const t=text(q);
  if(t.includes('same number')){const pc=n(t,/gave (\d+)%/),D=n(t,/had (\d+) fewer/);return 2*one(1,5000,x=>near((x+x*pc/100)-(x-x*pc/100),D));}
  if(t.includes('as many')){const r=n(t,/had (\d+)% as many/),pc=n(t,/gave (\d+)%/),D=n(t,/had (\d+) more/),a=one(1,20000,x=>near((x-x*pc/100)-(x*r/100+x*pc/100),D));return a+a*r/100;}
  const k=n(t,/had (\d+) fewer/),[p,r]=[...t.matchAll(/gave (\d+)%/g)].map(x=>Number(x[1])),D=n(t,/had (\d+) more/);
  return one(1,20000,x=>{let a=x,b=x+k;const g=b*p/100;a+=g;b-=g;const h=a*r/100;a-=h;b+=h;return near(a-b,D);});},
 'p6-pct2-saving-rates':q=>{const t=text(q),c=cents(t).map(x=>x/100);
  if(t.includes('each week')){let [a,fa,b,fb]=c,w=0;while(a!==b){a+=fa;b+=fb;if(++w>1000)throw Error('never');}return a+b;}
  if(t.includes('earns')){const [d,spend,s1,s2]=c,months=one(1,240,k=>near(s2/k-s1/k,d));return 2*spend+s1/months+s2/months;}
  const [each,fee,member]=c;return one(1,1000,v=>v*each===fee+v*member);},
 'p6-pct2-parts-grow':q=>{const t=text(q);
  if(t.includes('adults to boys')){const [a,b,c]=get(t,/was (\d+) : (\d+) : (\d+)/).map(Number),N=n(t,/were (\d+) boys/),p=n(t,/up by (\d+)%/),d=n(t,/down by (\d+)%/),u=one(1,5000,x=>(b+c)*x===N);return a*u+b*u*(100+p)/100+c*u*(100-d)/100;}
  if(t.includes('storybooks')){const [a,d]=get(t,/(\d+)\/(\d+) of the books/).map(Number),[p,r]=[...t.matchAll(/up by (\d+)%/g)].map(x=>Number(x[1])),E=n(t,/were (\d+) more/);return one(1,20000,T=>T%d===0&&near(T*a/d*p/100+T*(d-a)/d*r/100,E));}
  const [a,b,c]=get(t,/ratio (\d+) : (\d+) : (\d+)/).map(Number),[p,r]=[...t.matchAll(/up by (\d+)%/g)].map(x=>Number(x[1])),total=n(t,/was (\d+)% more/);return one(0,1000,z=>a*p+b*r+c*z===total*(a+b+c));},
 'p6-pct2-two-purchases':q=>{const t=text(q),c=cents(t);
  if(t.includes('times as many')){const k=n(t,/bought (\d+) times/),[sum,diff,more]=c,X=(sum+diff)/2,Y=sum-X,count=one(1,500,x=>X%x===0&&Y%(k*x)===0&&X/x-Y/(k*x)===more);return q.prompt.startsWith('How many')?count:Y/(k*count)/100;}
  const [big,small,more]=c,N=n(t,/bought (\d+) of them/);return one(0,N,x=>x*big-(N-x)*small===more);},
};
export default checks;
