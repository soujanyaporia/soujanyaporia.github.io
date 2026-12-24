import type {Check,Seen} from './check';
import {nums} from './check';
/** Each answer is found again from the words and drawing alone, mostly by counting up water or trying values. */
const text=(q:Seen)=>q.context!.join(' ');
const N=(q:Seen)=>nums(text(q));
const clean=(x:number)=>Number(x.toFixed(3));
/** The only value from a grid of thousandths for which an increasing amount reaches the target. */
function solve(f:(x:number)=>number,target:number,lo=0,hi=1e6){let a=lo*1000,b=hi*1000;while(a<b){const mid=Math.floor((a+b)/2);if(f(mid/1000)<target-1e-6)a=mid+1;else b=mid;}if(Math.abs(f(a/1000)-target)>Math.max(1,Math.abs(target))*1e-3)throw Error('no value');return a/1000;}
type Items={k:string;at?:number[];t?:string}[];
const items=(q:Seen)=>(q.picture as unknown as {items:Items}).items;
const value=(s:string)=>{const p=s.match(/[\d.]+ (?:km|kg|ℓ|ml|cm³|m|g)(?![a-z])/g)!;return p.reduce((t,x)=>{const [n,u]=x.split(' ');return t+Math.round(Number(n)*(['km','kg','ℓ'].includes(u)?1000:1));},0);};
const only=<T,>(list:T[])=>{if(list.length!==1)throw Error(`${list.length} answers`);return list[0];};

const checks:Record<string,Check>={
 'p6-ruler-measure':q=>{const d=items(q).filter(i=>i.k==='dot'),len=clean(d[1].at![0]-d[0].at![0]);return /nearest/.test(q.prompt)?Math.floor(len+0.5):len;},
 'p6-order-measures':q=>{const given=text(q).replace(/^[^:]*: /,'').replace(/\.$/,'').split('; '),down=/from the largest/.test(q.prompt);return only(q.choices!.filter(c=>{const p=c.split('; ');return [...p].sort().join()===[...given].sort().join()&&p.every((x,i)=>!i||(down?value(x)<value(p[i-1]):value(x)>value(p[i-1])));}));},
 'p6-pails-jugs':q=>{const n=N(q),[p,a,b,more]=n,extra=/such pail/.test(text(q))?more:0,j=n[4],found:number[]=[];for(let all=1;all<=200;all++)for(let pail=1;pail<=all;pail++)if(p*pail*b===a*all&&(p+extra)*pail+j===all)found.push(all);const all=only(found);return /litres/.test(q.prompt)?clean(all*n[5]):all;},
 'p6-flow-rates':q=>{const n=N(q),t=text(q);
  if(/fill the whole/.test(t)){const [l,w,h,F,d]=n,minutes=nums(q.prompt)[0];let water=l*w*d;for(let i=0;i<minutes;i++)water+=l*w*h/F;return clean(water/1000);}
  if(/two taps/.test(t)){const [l,w,d,a,b]=n;let water=l*w*d;for(let i=0;i<nums(q.prompt)[0];i++)water+=a-b;return clean(water/1000);}
  const [r,time,p,s,a,b]=n;return solve(h=>p*s*h+a*b*h,r*time);},
 'p6-equal-height-volumes':q=>{const n=N(q);if(q.choices){const h=n[0],v:[string,number][]=['X','Y','Z'].map((name,i)=>[name,n[1+2*i]*n[2+2*i]*h]);v.sort((a,b)=>b[1]-a[1]);return only(q.choices.filter(c=>c===`${v[0][0]} has the greatest volume and ${v[2][0]} has the least`));}
  const label=(q.picture as unknown as {label:string}).label,[a,b,c,d]=nums(label),h=solve(x=>(a*b-c*d)*x,n[0]*1000);return /Tank Y\?/.test(q.prompt)?clean(c*d*h/1000):h;},
 'p6-base-area-depth':q=>{const n=N(q),t=text(q);if(/bottle/.test(t)){const [V,h,g]=n,A=solve(x=>x*h,V);return JSON.stringify([String(A),String(clean(V+A*g))]);}
  if(/deep\.$/.test(t))return solve(A=>A*n[1],n[0]*1000);if(/poured into/.test(t))return solve(d=>n[1]*d,n[0]*1000);return solve(A=>A*n[1],n[0]*1000);},
 'p6-fraction-of-tank':q=>{const n=N(q),[l,w,h,a,b]=n,water=l*w*h/b*a;if(!/Tank G/.test(text(q)))return clean(water/1000);const [,,,,,B,c,d]=n;return solve(H=>B*H/d*c,water);},
 'p6-depth-before-after':q=>{const n=N(q),t=text(q);if(/poured in/.test(t)){const [l,w,h,x,a,b]=n;return solve(d=>l*w*d+x*1000,l*w*h/b*a);}
  if(/to the brim\.$/.test(t)&&/needs/.test(t)){const [l,w,h,x]=n;return solve(d=>l*w*d+x,l*w*h);}const [l,w,d,count,c]=n;let water=l*w*d;for(let i=0;i<count;i++)water-=c;return clean(water/(l*w));},
 'p6-level-two-tanks':q=>{const t=text(q),label=(q.picture as unknown as {label:string}).label;
  if(/partition/.test(t)){const [L,w,a,x,y=0]=N(q);return solve(h=>L*w*h,a*w*x+(L-a)*w*y);}
  const n=nums(label),[a,w,x,b,w2]=n,y=n[5]??0,h=solve(z=>(a*w+b*w2)*z,a*w*x+b*w2*y);return /rise/.test(q.prompt)?clean(h-y):h;},
 'p6-transfer-receiving':q=>{const t=text(q),n=N(q);if(/Container A/.test(t)){const k=/twice/.test(t)?2:3,[B,H,h]=n.slice(-3);return B*H-k*B*h;}
  if(/pails/.test(t)){const [count,one,side]=n;return solve(d=>side*side*d,count*one);}const [l,w,h,a,b,c,d,p,r]=n;return solve(z=>p*r*z,l*w*h/b*a/d*c);},
 'p6-final-ratio-tanks':q=>{const t=text(q),n=N(q);if(/ratio/.test(t)){const [l,w,h,a,b,y,p,r]=n,all=l*w*h+a*b*y;return clean(solve(A=>A*r-(all-A)*p,0,0,all)/1000);}
  const k=/twice/.test(t)?2:3,[l,w,h,side]=n;return clean(k*solve(y=>l*w*k*y+side*side*y,l*w*h));},
 'p6-repack-portions':q=>{const n=N(q);if(/packets/.test(q.prompt)){const [count,a,b]=n;let packets=0,have=0;while(have<count*a){have+=b;packets++;}if(have!==count*a)throw Error('left over');return packets;}const [total,bags]=n;let cents=0;while((cents+1)*bags<=total*100)cents++;if(2*(total*100-cents*bags)>=bags)cents++;return cents/100;},
 'p6-box-two-fills':q=>{const [a,b,m1,c,d,m2]=N(q),full=Math.round(solve(F=>F*(c/d-a/b),Math.round((m2-m1)*1000))),empty=Math.round(m1*1000-full*a/b);return /completely full/.test(q.prompt)?empty+full:empty;},
 'p6-ratio-rectangle-area':q=>{const n=N(q),diff=/more than/.test(text(q)),[given,a,b]=n,found:number[]=[];for(let L=1;L<=400;L++)for(let W=1;W<L;W++)if(L*b===W*a&&(diff?L-W:2*(L+W))===given)found.push(L*W);return only(found);},
};
export default checks;
