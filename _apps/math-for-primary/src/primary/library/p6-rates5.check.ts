import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>q.context!.join(' ');
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error(`${a.length} answers`);return a[0];};
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
const times=(t:string)=>[...t.matchAll(/12 noon|(\d+)(?:\.(\d\d))? (a|p)\.m\./g)].map(x=>x[0]==='12 noon'?720:(Number(x[1])%12+(x[3]==='p'?12:0))*60+Number(x[2]??0));
const pick=(q:Seen,f:(c:string)=>boolean)=>only(q.choices!.filter(f));
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const NTH=['first','second','third','fourth'];
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

const checks:Record<string,Check>={
 'p6-rates5-round-track':q=>{const [a,b]=q.context!,L=nums(a)[0],[va,vb]=[...b.matchAll(/(\d+) m\/min/g)].map(x=>Number(x[1])),n=NTH.findIndex(w=>q.prompt.includes(`the ${w} time`))+1;
  const far=/opposite sides/.test(a),same=/same direction/.test(a),half=far?L/2:0;let count=0;
  // Step through time in tenths of a minute, adding up the gap closed; each full gap is a meeting.
  for(let t10=1,need=far?half:L,done=0;t10<=1000;t10++){done+=(same?va-vb:va+vb)/10;if(done>=need-1e-6){if(Math.abs(done-need)>1e-6&&count+1===n)throw Error('not exact');count++;if(count===n)return far?Math.round(va*t10/10):t10/10;need+=L;}}throw Error('no meeting');},
 'p6-rates5-deadline':q=>{const t=text(q);if(/check-in/.test(t)){const by=times(t)[0],ride=nums(t.split('ride to the airport takes')[1])[0],walk=nums(t.split('to the counter takes')[1])[0];const ok=rows(q).map(r=>times(r[1])[0]).filter(d=>d+ride+walk<=by),best=Math.max(...ok);return pick(q,c=>times(c)[0]===best);}
  const [from,by]=times(t);return only(rows(q).filter(r=>from+Number(r[1])+Number(r[2])+Number(r[3])<=by).map(r=>r[0]));},
 'p6-rates5-same-output':q=>{const t=text(q);if(/badges/.test(t)){const [slow,late,fast,early]=nums(t);const out:number[]=[];for(let N=1;N<=20000;N++){const d=N/slow-late;if(Math.abs(N/fast+early-d)<1e-9&&d>0)out.push(N);}return only(out);}
  const table=/table shows/.test(t),a=table?Number(rows(q)[0][1]):nums(t.split('Machine A took')[1])[0],b=table?Number(rows(q)[1][1]):nums(t.split('Machine B took')[1])[0],d=nums(t.split('Machine A print')[1])[0];
  const L=a*b/gcd(a,b),N=only(Array.from({length:2000},(_,i)=>(i+1)*L).filter(n=>n/a-n/b===d));return table?(N/a+N/b)*nums(q.prompt)[0]:2*N;},
 'p6-rates5-nth-time':q=>{const t=text(q),first=times(t)[0];if(/Shuttle/.test(t)){const g=nums(t)[0],n=['fifth','sixth','seventh','eighth','ninth','tenth','11th','12th'].findIndex(w=>q.prompt.includes(w))+5;let at=first;for(let i=1;i<n;i++)at+=g;return pick(q,c=>times(c)[0]===at);}
  const [vol,dose,h]=nums(t);let left=vol-dose,at=first;while(left>0){left-=dose;at+=h*60;}return pick(q,c=>times(c)[0]===at);},
 'p6-rates5-pairs-work':q=>{const n=nums(text(q)),[x,y,z]=n;const jig=/jigsaw/.test(text(q));
  // Solve the three pair rates for the single rates.
  if(!jig){const a=(1/x-1/y+1/z)/2,b=1/x-a,c=1/z-a;if(Math.min(a,b,c)<=0)throw Error('negative rate');return Math.round(1/(a+b+c)*1e6)/1e6;}
  const jobs=nums(q.prompt)[0];return Math.round(jobs/(1/x-1/y+1/z)*1e6)/1e6;},
 'p6-rates5-two-leaks':q=>{const [,c1,c2]=q.context!,[p,r,l1]=nums(c1),[s,u,l2]=nums(c2),out:number[]=[];for(let B=1;B<=4000;B++){const A=l1+p*B/r;if(Math.abs(A-s*B/u-l2)<1e-9)out.push(A);}return only(out);},
 'p6-rates5-ages-months':q=>{const t=text(q);let total:number;if(/years ago/.test(t)){const [ago,y,mo]=nums(t),later=nums(q.prompt)[0];total=y*12+mo;for(let i=0;i<ago*12+later;i++)total++;}
  else{const born=t.match(/1 (\w+) (\d{4})/)!,on=q.prompt.match(/1 (\w+) (\d{4})/)!;total=(Number(on[2])*12+MONTHS.indexOf(on[1]))-(Number(born[2])*12+MONTHS.indexOf(born[1]));}
  return JSON.stringify([String(Math.floor(total/12)),String(total%12)]);},
 'p6-rates5-weekday':q=>{const t=text(q),s=DAYS.findIndex(d=>t.includes(d));let day=s;if(/course/.test(t)){const n=nums(t.split('course')[1])[0];for(let i=0;i<n;i++)day=(day+1)%7;}
  else{const [first,each]=nums(t),T=nums(q.prompt)[0];let money=first;while(money<T){money+=each;day=(day+1)%7;}if(money!==T)throw Error('never exact');}return pick(q,c=>c===DAYS[day]);},
 'p6-rates5-candles':q=>{const [a,b]=nums(q.context![0]),t=nums(q.context![1])[0];return pick(q,c=>{const [x,y]=nums(c);return Math.abs(x*(1-t/a)-y*(1-t/b))<1e-9&&gcd(x,y)===1;});},
 'p6-rates5-cube-drain':q=>{const [a,b,c]=q.context!,[l,w,h]=nums(a),r=nums(b)[0],t=nums(c)[0],A=/Container A is one quarter/.test(c)||/in Container A is one quarter/.test(c)?.25:.5,C=/Container C is one quarter/.test(c)?.25:.5;const out:number[]=[];for(let s=1;s<=100;s++)if(Math.abs(s*s*s*(1-A)+r*t-l*w*h*C)<1e-6)out.push(s);return only(out);},
 'p6-rates5-turn-back':q=>{const [a,b]=q.context!,[sa,sb]=times(a),sp=[...a.matchAll(/at (\d+) km\/h/g)].map(x=>Number(x[1])),meet=times(b)[0];
  const out:number[]=[];for(let L=1;L<=500;L++){const tm=(meet-sa)/60,pa=sp[0]*tm,pb=sp[1]*(meet-sb)/60;if(pa>L&&pa<=2*L&&pb<L&&Math.abs(2*L-pa-pb)<1e-9)out.push(L);}const L=only(out),end=sb+L/sp[1]*60;return pick(q,c=>times(c)[0]===end);},
 'p6-rates5-pool':q=>{const [a]=q.context!,[len,va,vb]=nums(a),mins=nums(q.prompt)[0];let n=0,x=0,y=len,dx=va,dy=-vb,prev=Math.sign(x-y);const step=.001;
  for(let i=1;i<=mins*60000;i++){x+=dx*step;y+=dy*step;if(x>len){x=2*len-x;dx=-dx;}if(x<0){x=-x;dx=-dx;}if(y>len){y=2*len-y;dy=-dy;}if(y<0){y=-y;dy=-dy;}const s=Math.abs(x-y)<1e-7?0:Math.sign(x-y);if(s&&s!==prev){n++;prev=s;}}return n;},
 'p6-rates5-tunnel':q=>{const t=text(q);if(/seconds/.test(q.prompt)){const [len,v,tun]=nums(t);let s=0,front=0;while(front-len<tun){front+=v;s++;}return s;}
  const [len,v]=nums(t),m=t.match(/takes (?:(\d+) min)? ?(?:(\d+) s)? to pass/)!,secs=Number(m[1]??0)*60+Number(m[2]??0);return v*secs-len;},
};
export default checks;
