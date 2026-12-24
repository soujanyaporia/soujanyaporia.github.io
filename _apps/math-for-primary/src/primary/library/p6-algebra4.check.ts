import type {Check,Seen} from './check';
import {nums} from './check';

const words=(q:Seen)=>(q.context??[]).join(' ');
const only=(found:number[])=>{if(found.length!==1)throw Error(`${found.length} answers: ${found.slice(0,4)}`);return found[0];};
const perms=(d:number[]):number[][]=>d.length<2?[d]:d.flatMap((x,i)=>perms([...d.slice(0,i),...d.slice(i+1)]).map(p=>[x,...p]));
const checks:Record<string,Check>={
 'p6-transfer-reverse-gap':q=>{const [x,y]=nums(words(q));
  if(/at first/.test(q.prompt)){const found:number[]=[];for(let gap=0;gap<400;gap++)if(gap-2*x===-y)found.push(gap);return only(found);}
  const found:number[]=[];for(let g=0;g<=x;g++)if(x-2*g===-y)found.push(g);return only(found);},
 'p6-queue-middle-size':q=>{const [p,g]=nums(words(q)),place=p+g+1,found:number[]=[];for(let n=1;n<400;n+=2)if((n+1)/2===place)found.push(n);return only(found);},
 'p6-divisible-digit-numbers':q=>{const digits=nums(q.context![0].split(':')[1]),rule=nums(q.prompt.split('multiples of')[1])[0],seen=new Set<number>();
  for(const p of perms(digits)){if(p[0]===0)continue;const n=Number(p.join(''));if(n%rule===0)seen.add(n);}return seen.size;},
 'p6-digits-in-numbers':q=>{const [a,b]=nums(words(q));let t=0;for(let n=a;n<=b;n++)t+=String(n).length;return t;},
 'p6-digit-of-sum-of-evens':q=>{const [a,b]=nums(words(q)),even=/even/.test(words(q)),place=PLACE.findIndex(p=>q.prompt.includes(`${p} place`));let s=0;for(let n=a+1;n<b;n++)if((n%2===0)===even)s+=n;return String(s).padStart(4,'0')[3-place];},
 'p6-equal-packs-minimum':q=>{const [T,n,k]=nums(words(q));let c=0;for(let bags=1;bags<=T;bags++)if(T%bags===0&&bags>=n&&T/bags>=k)c++;return c;},
 'p6-two-box-sizes-remaining':q=>{const c=q.context!,[A,B]=nums(c[0]),[M,s,l]=nums(c[1]),[p,qq]=nums(c[2]),found:[number,number][]=[];
  for(let cl=1;cl<=M;cl++)for(let cs=1;cs<=M;cs++)if(p*cl===qq*cs&&s*cs+l*cl===M)found.push([cl,(A-s)*cs+(B-l)*cl]);if(found.length!==1)throw Error('not one');return JSON.stringify(found[0].map(String));},
 'p6-unsold-reconstruct':q=>{const t=words(q),[s,k,d,U]=nums(t.split('.').slice(1).join('.')),seller=t.match(/\. (\w+) sold/)![1],kName=t.match(/\. (\w+) had \d+ times/)![1],found:number[]=[];
  for(let a=1;a<=U;a++)if(a+k*a+(k*a-d)===U)found.push((seller===kName?k*a:k*a-d)+s);return only(found);},
 'p6-allocation-claim':q=>{const [c,p,T,e]=nums(words(q)),total=T/p,R=total-c,st=q.prompt.split('“')[1];
  if(/people/.test(st))return Number(st.match(/(\d+) people/)![1])*e===total?'True':'False';
  if(/not chocolate/.test(st))return Number(st.match(/(\d+) tarts/)![1])===R?'True':'False';
  const N=Number(st.match(/(\d+) cheese/)![1]),res=new Set<boolean>();for(let ch=1;ch<R;ch++)res.add(ch===N);return res.size===2?'Not possible to tell':res.has(true)?'True':'False';},
 'p6-taxi-fare-steps':q=>{const t=words(q),b=Number(t.match(/fare is \$([\d.]+)/)![1]),f=Number(t.match(/first (\d+) km/)![1]),[y,g]=[Number(t.match(/it is \$([\d.]+) for every (\d+)/)![1]),Number(t.match(/it is \$[\d.]+ for every (\d+) m/)![1])],
  tr=t.match(/travelled (\d+) km(?: (\d+) m)?/)!,D=Number(tr[1]),E=Number(tr[2]??0),wm=t.match(/for every (\d+) seconds/),wt=t.match(/waited for (\d+) min (\d+) s/);
  let cents=Math.round(b*100),left=(D-f)*1000+E;while(left>0){cents+=Math.round(y*100);left-=g;}
  if(wm&&wt){let sec=Number(wt[1])*60+Number(wt[2]);const w=Number(wm[1]);while(sec>0){cents+=Math.round(y*100);sec-=w;}}return cents/100;},
 'p6-two-halls-ratio':q=>{const [a1,b1,a2,b2,p,qq]=nums(words(q)),girls=/girls in Hall A/.test(q.prompt);
  for(let tb=1;tb<5000;tb++){if(tb*p%qq)continue;const ta=tb*p/qq;if(ta%(a1+b1)||tb%(a2+b2))continue;const x=girls?ta/(a1+b1)*a1:ta/(a1+b1)*b1,y=girls?tb/(a2+b2)*a2:tb/(a2+b2)*b2;let g=x;let h=y;while(h){[g,h]=[h,g%h];}return `${x/g} : ${y/g}`;}
  throw Error('no totals');},
};
const PLACE=['ones','tens','hundreds'];
export default checks;
