import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const need=(x:RegExpMatchArray|null)=>{if(!x)throw Error('words not found: '+x);return x;};
const get=(s:string,re:RegExp)=>need(s.match(re)).slice(1).map(Number);
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error('answers: '+a.length);return a[0];};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const graph=(q:Seen)=>q.picture as unknown as {labels:string[];values:number[]};
const rows=(q:Seen)=>(q.picture as unknown as {head:string[];rows:string[][]});
/** Every clock time written with a.m. or p.m., as minutes after midnight. */
const clocks=(s:string)=>[...s.matchAll(/(\d+):(\d\d) (a|p)\.m\./g)].map(m=>(Number(m[1])%12)*60+Number(m[2])+(m[3]==='p'?720:0));
const say12=(t:number)=>{const h=Math.floor(t/60)%24;return `${h%12||12}:${String(t%60).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`;};
/** A length such as “3 h 5 min” in minutes. */
const mins=(s:string)=>Number(s.match(/(\d+) h\b/)?.[1]??0)*60+Number(s.match(/(\d+) min\b/)?.[1]??0);
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
/** Counts one minute at a time until `done`. */
const until=(done:(t:number)=>boolean,limit=100000)=>{for(let t=0;t<=limit;t++)if(done(t))return t;throw Error('never');};
const both=(t:number)=>JSON.stringify([String(Math.floor(t/60)),String(t%60)]);
/** Fills a tank minute by minute using exact whole units. */
const tank=(size:number,perMinute:(t:number)=>number,have=0)=>until(t=>{if(have>=size)return true;have+=perMinute(t);return false;});

const checks:Record<string,Check>={
 'p6-time-back-past-midnight':q=>{const s=text(q);
  if(/clock shows/.test(s)){let t=(q.picture as unknown as {minutes:number}).minutes+720;for(let i=mins(need(s.match(/left home (.*) ago/))[1]);i>0;i--)t--;return say12(t);}
  const m=need(s.match(/at (\d\d):(\d\d) on (\w+)\. The journey took (.*)\./)),back=/reached/.test(s);let t=Number(m[1])*60+Number(m[2]),d=DAYS.indexOf(m[3]);
  for(let i=mins(m[4]);i>0;i--){t+=back?-1:1;if(t<0){t=1439;d=(d+6)%7;}if(t>1439){t=0;d=(d+1)%7;}}
  return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')} on ${DAYS[d]}`;},
 'p6-flow-graph':q=>{const s=text(q);
  if(q.picture!.type==='figure'){const label=(q.picture as unknown as {label:string}).label,a=need(label.match(/solid line: ([\d, ]+) litres/))[1],b=need(label.match(/dashed line: ([\d, ]+) litres/))[1],A=nums(a),B=nums(b),A_slow=A[0]-A[3]<B[0]-B[3],v=A_slow?A:B;return `Tank ${A_slow?'A':'B'}, ${v[1]-v[3]} ℓ`;}
  const {labels,values}=graph(q),at=(t:number)=>values[labels.indexOf(String(t))];
  if(/Tap B/.test(q.prompt))return only([...Array(50).keys()].filter(b=>{const a=at(2)/2;return at(4)===4*a&&at(8)===at(4)+4*(a+b);}));
  if(/What fraction/.test(q.prompt)){const [cap]=get(s,/can hold (\d+)/),[t]=get(q.prompt,/filled (\d+) minutes/),w=at(t),g=gcd(w,cap);return `${w/g}/${cap/g}`;}
  const per=(at(0)-at(2))/2;return tank(at(0),()=>per);},
 'p6-joint-work':q=>{const s=text(q);
  if(/alone\. \w+ takes/.test(s)){const [a,b]=get(s,/takes (\d+) minutes.*takes (\d+) minutes/);return tank(a*b,()=>a+b);}
  if(/drain/.test(s)){const [a,b,c]=nums(s);return tank(a*b*c,()=>b*c+a*c-a*b);}
  const [a,b,k]=nums(s);return tank(a*b,t=>t<k?b:a+b)-k;},
 'p6-overdue-and-bonus-charges':q=>{const s=text(q);
  if(/helper/.test(s)){const [first,next,bonus,,total]=nums(s);const fits:number[]=[];let pay=0;for(let h=1;h<=200;h++){pay+=h===1?first:next;if(h%4===0)pay+=bonus;if(pay===total)fits.push(h);}return only(fits);}
  const table=rows(q).rows.map(r=>({name:r[0],a:Math.round(nums(r[1])[0]*100),b:Math.round(nums(r[2])[0]*100)}));
  const fine=(r:{a:number;b:number},d:number)=>{let sum=0;for(let i=1;i<=d;i++)sum+=i<=7?r.a:r.b;return sum;};
  if(/How much/.test(q.prompt)){const m=need(s.match(/a (\w+) (\d+) days late/)),r=only(table.filter(x=>x.name.toLowerCase()===m[1]));return (fine(r,Number(m[2]))/100).toFixed(2);}
  const total=Math.round(get(s,/fine of \$([\d.]+)/)[0]*100),fits:string[]=[];for(const r of table)for(let d=1;d<=300;d++)if(fine(r,d)===total)fits.push(`${r.name}, ${d} days`);return only(fits);},
 'p6-workers-and-time':q=>{const s=text(q);
  if(/pupils make/.test(s)){const [k,n,t]=nums(s),[j,want]=nums(q.prompt),one=t*k/n;return until(x=>j*Math.floor(x/one+1e-9)>=want);}
  if(/workers/.test(s)){const [w,d]=nums(s),[d2]=nums(q.prompt);return until(more=>(w+more)*d2>=w*d);}
  const [T,squad,on]=nums(s),each=until(e=>e*squad>=on*T);if(each*squad!==on*T)throw Error('uneven');return each;},
 'p6-head-start-catch-up':q=>{const s=text(q);
  if(/Machine C/.test(s)){const [a,b,c,h]=nums(s);return both(until(t=>(b+c)*t>=a*(t+h)));}
  if(/leaflets a minute/.test(s)){const [p,r]=get(s,/prints (\d+) leaflets.*prints (\d+) leaflets/),[k]=get(s,/started (\d+) minutes later/),t=until(x=>x>0&&r*x>=p*(x+k));if(r*t!==p*(t+k))throw Error('never equal');return /altogether/.test(q.prompt)?r*t+p*(t+k):say12(clocks(s)[0]+k+t);}
  const [a,s1,b,s2]=nums(s);return until(w=>a+s1*w===b+s2*w);},
 'p6-rates-added-together':q=>{const s=text(q);
  if(/Bicycle/.test(s)){const [a,c,k,paid]=nums(s);return only([...Array(100).keys()].filter(h=>h*(a+k*c)===paid));}
  if(/a second/.test(s)){const [x,y]=nums(s),[t]=nums(q.prompt);let a=0,b=0;for(let sec=1;sec<=t*60;sec++){b+=y;if(sec%60===0)a+=x;}return Math.abs(a-b);}
  if(/Machine X/.test(s)){const [n1,t1,n2,t2]=nums(s),[T]=nums(q.prompt);let sum=0;for(let i=0;i<T;i++)sum+=n1/t1+n2/t2;return sum;}
  const [r]=nums(s),[n,target]=nums(q.prompt);return until(t=>n*r*t>=target);},
 'p6-fill-fraction-clock':q=>{const s=text(q);
  if(q.picture){const [cap]=get(s,/holds (\d+)/),{values}=graph(q),c=clocks(s),rate=(values[3]-values[0])/15;return say12(c[2]+tank(cap,()=>rate,values[3]));}
  const c=clocks(s),f=[...s.matchAll(/(\d+)\/(\d+) full/g)].map(x=>Number(x[1])/Number(x[2]));
  if(/At what time/.test(q.prompt)){const [a]=f,[n,d]=get(q.prompt,/be (\d+)\/(\d+) full/),per=a/(c[1]-c[0]);return say12(c[0]+until(t=>per*t>=n/d-1e-9));}
  const per=(f[1]-f[0])/(c[1]-c[0]);return until(t=>per*t>=1-1e-9);},
 'p6-output-between-times':q=>{const s=text(q);
  if(/machine printed/i.test(s)){const [from,to]=clocks(s),[n,k]=get(s,/printed (\d+) \w+ every (\d+)/);let d=0,out=0;for(let t=from;t<to;t++){d++;if(d%k===0)out+=n;}return JSON.stringify([String(d),String(out)]);}
  const one=need(s.match(/takes (.*) to \w+ one/))[1],each=Number(one.match(/(\d+) min/)?.[1]??0)*60+Number(one.match(/(\d+) s/)?.[1]??0),all=mins(need(q.prompt.match(/ in (.*)\?/))[1])*60;return until(n=>(n+1)*each>all);},
 'p6-time-less-breaks':q=>{const s=text(q),c=clocks(s);
  if(/closes/.test(s)){let n=0;for(let t=c[0];t<c[1];t++)if(t<c[2]||t>=c[3])n++;return both(n);}
  if(/minutes late/.test(s)){const [late,early]=get(s,/came (\d+) minutes late and left (\d+)/);let n=0;for(let t=c[0]+late;t<c[1]-early;t++)n++;return n;}
  const [rest]=get(s,/break of (\d+)/),[len]=get(s,/lasted (\d+)/);return only([...Array(100).keys()].filter(n=>n*len+rest===c[1]-c[0]));},
 'p6-average-covered-number':q=>{const t=rows(q),vals=t.head.slice(1),counts=t.rows[0].slice(1).map(Number),[avg]=get(text(q),/pupil was (\d+)/),fits:number[]=[];
  for(let x=0;x<=200;x++){let sum=0,n=0;vals.forEach((z,i)=>{sum+=(z==='?'?x:Number(z))*counts[i];n+=counts[i];});if(sum===avg*n)fits.push(x);}return only(fits);},
};
export default checks;
