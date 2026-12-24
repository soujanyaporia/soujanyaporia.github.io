import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
const mins=(t:string)=>[...t.matchAll(/(\d{1,2})\.(\d{2}) (a|p)\.m\./g)].map(x=>(Number(x[1])%12+(x[3]==='p'?12:0))*60+Number(x[2]));
const one=<T,>(l:T[],what:string):T=>{if(l.length!==1)throw Error(what+' '+l.length);return l[0];};

const checks:Record<string,Check>={
 'p2-r1-time-in-window':q=>{const t=text(q),[start,home]=mins(t),h=/(\d) hours?/.exec(t),mm=/(\d+) minutes/.exec(t);let finish=start;if(h)finish+=60*Number(h[1]);if(mm)finish+=Number(mm[1]);
  return one(q.choices!.filter(c=>{const x=mins(c)[0];return x>finish&&x<home;}),'window');},
 'p2-r1-time-unit':q=>{const t=text(q)+' '+q.prompt;const scale:[RegExp,string][]=[[/wash|walk|noodles|assembly/,'minutes'],[/film|sleep|slept|school day/,'hours'],[/camp|holiday/,'days']];
  const rule=one(scale.filter(([r])=>r.test(t)),'activity'),u=rule[1];if(q.choices!.some(c=>/\d/.test(c)))return one(q.choices!.filter(c=>c.endsWith(u)),'unit');return u;},
 'p2-r1-time-activity':q=>{const t=/(\d+)\.\d+ (a|p)\.m\./.exec(q.prompt)!,hr=Number(t[1])%12+(t[2]==='p'?12:0),want=hr<8?/breakfast/:hr<12?/lessons/:hr<19?/dinner/:hr<22?/dinner|bed/:/bed/;
  const ok=q.choices!.filter(c=>(hr>=20?/bed/:want).test(c));return one(ok,'activity');},
 'p2-r1-savings-date':q=>{const t=text(q),[P,d,start]=nums(t),month=/starting on \d+ (\w+)/.exec(t)![1];let money=0,day=start;for(;;){money+=d;if(money>=P)break;day++;}return `${day} ${month}`;},
 'p2-r1-future-age':q=>{const t=text(q),[x]=nums(t.split('.')[0]),sentence=t.split('. ')[1],parent=nums(t.split('. ').slice(-1)[0])[0],q2=nums(q.prompt)[0];let b:number;
  const times=/(twice|\d+ times) as old/.exec(sentence);if(times){b=0;const k=times[1]==='twice'?2:Number(times[1].split(' ')[0]);for(let i=0;i<k;i++)b+=x;}else b=x+nums(sentence)[0];
  let age=b;for(let p=parent;p<q2;p++)age++;return age;},
 'p2-r1-table-known-pair':q=>{const rows=(q.picture as unknown as {rows:string[][]}).rows,[g,tot]=rows[0].map(Number),per=tot/g,[n]=nums(q.prompt);if(!Number.isInteger(per))throw Error('per');
  if(/^How many \w+ do/.test(q.prompt)){let sum=0;for(let i=0;i<n;i++)sum+=per;return sum;}let k=0;for(let sum=0;sum<n;sum+=per)k++;return k;},
 'p2-r1-rewards-whole-groups':q=>{const t=text(q),[g,a,b]=nums(t);const stickers=(x:number)=>{let k=0;for(let y=x;y>=g;y-=g)k++;return k;};return JSON.stringify([String(a+b),String(stickers(a)+stickers(a+b))]);},
 'p2-r1-total-part-difference':q=>{const [T,x]=nums(text(q).replace('Primary 2',''));return JSON.stringify([String(T-x),String(T-x-x)]);},
 'p2-r1-wallet-notes':q=>{const rows=(q.picture as unknown as {rows:string[][]}).rows;let total=0;for(const r of rows){const v=Number(r[0].replace('$',''));for(let i=0;i<Number(r[1]);i++)total+=v;}const cost=nums(text(q).split('costs')[1])[0];return JSON.stringify([String(total),String(cost-total)]);},
 'p2-r1-fractions-make-whole':q=>{const frac=(t:string)=>[...t.matchAll(/(\d+)\/(\d+)/g)].map(x=>[Number(x[1]),Number(x[2])]);
  if(/Which two/.test(q.prompt))return one(q.choices!.filter(c=>{const [[a,d],[b,e]]=frac(c);return d===e&&a+b===d;}),'pair');
  const [[a,d]]=frac(q.prompt);return one(q.choices!.filter(c=>{const [[b,e]]=frac(c);return e===d&&a+b===d;}),'fraction');},
 'p2-r1-order-fractions':q=>{const desc=/greatest/.test(q.prompt),v=(c:string)=>c.split(', ').map(x=>{const [a,b]=x.split('/').map(Number);return a/b;});
  return one(q.choices!.filter(c=>{const l=v(c);return l.every((x,i)=>i===0||(desc?l[i-1]>x:l[i-1]<x));}),'order');},
 'p2-r1-fraction-shaded-left':q=>{const items=(q.picture as unknown as {items:{k:string;fill?:string}[]}).items.filter(i=>i.k==='sector'||(i.k==='poly')),n=items.length,sh=items.filter(i=>i.fill==='shade').length,want=sh;
  return one(q.choices!.filter(c=>{const [a,b]=c.split('/').map(Number);return b===n&&a===want;}),'fraction');},
 'p2-r1-same-digits-compare':q=>{const l=nums(text(q)),small=/smallest/.test(q.prompt);return one(q.choices!.filter(c=>l.every(x=>small?Number(c)<=x:Number(c)>=x)),'number');},
};
export default checks;
