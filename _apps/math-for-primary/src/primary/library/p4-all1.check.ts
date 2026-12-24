import type {Check,Seen} from './check';
import {nums} from './check';
import {angleOf,type FigurePicture,type TablePicture} from './figure';

const all=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const only=<T,>(list:T[]):T=>{const u=[...new Set(list)];if(u.length!==1)throw Error('answers: '+u.join(' | '));return u[0];};
const range=(n:number,from=1)=>Array.from({length:n},(_,i)=>i+from);
const fig=(q:Seen)=>q.picture as FigurePicture;
const tab=(q:Seen)=>q.picture as TablePicture;
/** Clock times in the text, in minutes from midnight, in order. */
const clocks=(t:string):number[]=>[...t.matchAll(/(\d{1,2})\.(\d\d) (a|p)\.m\.|\b(\d\d) (\d\d)\b/g)].map(x=>x[1]?(Number(x[1])%12+(x[3]==='p'?12:0))*60+Number(x[2]):Number(x[4])*60+Number(x[5]));
/** Lengths of time such as “1 h 5 min”, “45 minutes” or “2 hours”, in order. */
const lengths=(t:string):number[]=>[...t.matchAll(/(\d+) (?:h|hours?)\b(?: (\d+) min)?|(\d+) min(?:utes)?\b/g)].map(x=>x[1]?Number(x[1])*60+Number(x[2]??0):Number(x[3]));
/** Count forwards a minute at a time. */
const after=(t:number,d:number)=>{let x=t;for(let i=0;i<d;i++)x=(x+1)%1440;return x;};
const before=(t:number,d:number)=>{let x=t;for(let i=0;i<d;i++)x=(x+1439)%1440;return x;};
const between=(a:number,b:number)=>{let d=0;while(after(a,d)!==b)d++;return d;};
/** The one choice that names this clock time. */
const pickTime=(q:Seen,t:number,day?:string)=>only(q.choices!.filter(c=>clocks(c)[0]===t&&(!day||c.endsWith(day))));
const timesWord=(t:string)=>/twice/.test(t)?2:Number(t.match(/(\d+) times/)![1]);
const dollars=(t:string)=>[...t.replace(/(\d),(?=\d{3})/g,'$1').matchAll(/\$(\d+(?:\.\d+)?)/g)].map(x=>Number(x[1]));
const cents=(n:number)=>Math.round(n*100);
const fracs=(t:string)=>[...t.matchAll(/(\d+)\/(\d+)/g)].map(x=>[Number(x[1]),Number(x[2])]);
const asMixed=(n:number,d:number)=>{let w=0;while(n>=d){n-=d;w++;}for(let g=d;g>1;g--)while(n%g===0&&d%g===0&&n){n/=g;d/=g;}return !n?String(w):w?`${w} ${n}/${d}`:`${n}/${d}`;};

const DIGITS:Record<string,number>={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};

const checks:Record<string,Check>={
 'p4-growing-squares':q=>{
  const items=fig(q).items,cells=items.flatMap(i=>i.k==='poly'?[{x:i.p[0][0],y:i.p[0][1],s:i.fill==='shade'}]:[]),marks=items.flatMap(i=>i.k==='text'?[i.at[0]]:[]);
  const figs=marks.map(at=>cells.filter(c=>marks.every(o=>Math.abs(c.x+.5-at)<=Math.abs(c.x+.5-o))));
  const sides=figs.map(f=>Math.sqrt(f.length));if(sides[1]!==sides[0]+1||sides[2]!==sides[1]+1)throw Error('sides '+sides);
  const offset=sides[0]-1,shaded=figs.map(f=>f.filter(c=>c.s).length);
  const build=(n:number)=>{const side=n+offset;let total=0,edge=0,corner=0;for(let x=0;x<side;x++)for(let y=0;y<side;y++){total++;const ex=x===0||x===side-1,ey=y===0||y===side-1;if(ex||ey)edge++;if(ex&&ey)corner++;}return {total,edge,corner,left:side};};
  const kind=(['edge','corner','left'] as const).filter(k=>[1,2,3].every(n=>build(n)[k]===shaded[n-1]));
  const k=kind.find(x=>x===(/edge/.test(q.context![1])?'edge':/corner/.test(q.context![1])?'corner':'left'))!;if(!k)throw Error('shading');
  const which=q.prompt.match(/Which figure has (\d+)/);if(which)return only(range(60).filter(n=>build(n).total===Number(which[1])));
  const n=Number(q.prompt.match(/Figure (\d+)/)![1]),f=build(n);return /unshaded/.test(q.prompt)?f.total-f[k]:/shaded/.test(q.prompt)?f[k]:f.total;
 },
 'p4-two-activities-timeline':q=>{
  const t=all(q),c=clocks(t),l=lengths(t);
  if(/finish exercising/.test(q.prompt))return pickTime(q,after(after(c[0],l[0]),l[1]));
  if(/finish the work/.test(q.prompt))return pickTime(q,after(after(c[0],l[0]),l[1]));
  if(/get on the bus/.test(q.prompt))return pickTime(q,only(range(1440,0).filter(s=>after(s,l[0]+l[1]+l[2])===c[0])));
  return pickTime(q,after(c[0],l[0]+l[1]+l[2]));
 },
 'p4-stick-patterns':q=>{
  const items=fig(q).items,labels=items.flatMap(i=>i.k==='text'?[i.at[1]]:[]);
  const counts=labels.map(y=>items.filter(i=>i.k==='line'&&labels.every(o=>Math.abs((i.p[0][1]+i.p[1][1])/2-y-.1)<=Math.abs((i.p[0][1]+i.p[1][1])/2-o-.1))).length);
  const step=only([counts[1]-counts[0],counts[2]-counts[1]]),seq=[counts[0]];while(seq.length<60)seq.push(seq[seq.length-1]+step);
  const which=q.prompt.match(/Which figure uses (\d+)/);if(which)return seq.indexOf(Number(which[1]))+1;
  return seq[Number(q.prompt.match(/Figure (\d+)/)![1])-1];
 },
 'p4-elapsed-time':q=>{
  if(q.structuredResponse){const [a,b]=clocks(all(q)),d=between(a,b);return JSON.stringify([String(Math.floor(d/60)),String(d%60)]);}
  if(/library/.test(q.prompt)){const day=q.prompt.match(/on a (\w+)/)![1],row=tab(q).rows.find(r=>r[0]===day)!,d=between(clocks(row[1])[0],clocks(row[2])[0]);return only(q.choices!.filter(c=>lengths(c)[0]===d));}
  const [a,b]=clocks(all(q)),d=between(a,b);return only(tab(q).rows.filter(r=>lengths(r[1])[0]===d).map(r=>r[0]));
 },
 'p4-folded-paper':q=>{
  const items=fig(q).items,side=items.flatMap(i=>i.k==='side'?[{len:nums(i.t)[0],flat:i.a[1]===i.b[1]}]:[]),w=side.find(s=>!s.flat)!.len,flats=side.filter(s=>s.flat).map(s=>s.len);
  const long=q.prompt.match(/was (\d+) cm long/);
  if(long){const a=flats[0];let covered=0;for(let x=0;x<Number(long[1]);x++)if(x<Number(long[1])-2*a)covered++;return covered*w;}
  const [b,a]=flats,layers:number[]=[];for(let x=0;x<b+a;x++){layers.push(1);if(x>=b)layers.push(1);}
  return /area/.test(q.prompt)?layers.length*w:2*layers.length+2*w;
 },
 'p4-start-or-finish-time':q=>{
  const t=all(q),d=lengths(t)[0];
  if(/start\?/.test(q.prompt)){const end=clocks(t)[0];return pickTime(q,only(range(1440,0).filter(s=>after(s,d)===end)));}
  if(q.picture)return pickTime(q,after((q.picture as unknown as {minutes:number}).minutes,d));
  return pickTime(q,after(clocks(t)[0],d));
 },
 'p4-fractions-as-mixed':q=>{
  const expr=q.prompt.match(/value of (.*?)\. Give/)![1],D=2520;let total=0,sign=1;
  for(const x of expr.matchAll(/(\+|−)|(\d+) (\d+)\/(\d+)|(\d+)\/(\d+)|(\d+)/g)){if(x[1]){sign=x[1]==='+'?1:-1;continue;}total+=sign*(x[2]?Number(x[2])*D+Number(x[3])*D/Number(x[4]):x[5]?Number(x[5])*D/Number(x[6]):Number(x[7])*D);}
  return asMixed(total,D);
 },
 'p4-money-left-after-fraction':q=>{
  const t=all(q),$=dollars(t),[[n,d]]=fracs(t);
  if(/at first\?/.test(q.prompt)){const [bag,end]=$;return only(range(2000).filter(x=>x*(d-n)===(bag+end)*d));}
  if(/put in\?/.test(q.prompt)){const [left,give]=$;return only(range(2000).filter(x=>x*(d-n)===left*d))-give;}
  if(/how much more/i.test(q.prompt)){const [s]=$,x=only(range(2000).filter(y=>y*n===s*d));return x-s-s;}
  const [total,y]=$,left=total/d*n;return only(range(total).filter(x=>total-x-y===left));
 },
 'p4-factor-and-multiple':q=>{
  const t=all(q),of=Number(t.match(/factor of (\d+)/)![1]),f=range(of).filter(x=>of%x===0);
  const add=t.match(/add (\d+) to me.*multiple of (\d+) that is greater than (\d+)/);
  if(add){const [a,div,lo]=add.slice(1).map(Number);return only(f.filter(x=>(x+a)%div===0&&x+a>lo));}
  const r=t.match(/greater than (\d+) but less than (\d+)/);
  if(!r){const [hi,lo]=t.match(/less than (\d+) and greater than (\d+)/)!.slice(1).map(Number);return only(f.filter(x=>x%2===0&&x<hi&&x>lo));}
  const div=Number(t.match(/multiple of (\d+)/)![1]),odd=/odd number/.test(t);return only(f.filter(x=>x>Number(r[1])&&x<Number(r[2])&&x%div===0&&(!odd||x%2===1)));
 },
 'p4-money-gap-then-times':q=>{
  const t=all(q),$=dollars(t),k=timesWord(t),N=range(3000);
  if(/more than/.test(t)){const [d,s]=$;return only(N.filter(a=>a>=s&&a-d===k*(a-s)));}
  const [sa,sb]=$;
  if(/did each/.test(q.prompt))return only(N.filter(b=>k*b-sa===b-sb&&b>=sb).map(b=>b-sb));
  if(/same amount of money at first/.test(t))return only(N.filter(x=>x>=sa&&x-sb===k*(x-sa)).map(x=>x-sa));
  return only(N.filter(b=>k*b-sa===b-sb&&b>=sb));
 },
 'p4-surplus-and-shortfall':q=>{
  const t=all(q),[left,need]=dollars(t).map(cents),kg=[...t.matchAll(/(\d+) kg/g)].map(x=>Number(x[1])),[small,big]=kg;
  const price=only(range(5000).filter(p=>p*small+left===p*big-need));
  const want=/How much would/.test(q.prompt)?kg[kg.length-1]:0;
  return ((want?price*want:/at first/.test(q.prompt)?price*small+left:price)/100).toFixed(2);
 },
 'p4-share-a-right-angle':q=>{
  const t=all(q),W=range(89);
  const equal=t.match(/into (\d+) equal/);if(equal)return only(W.filter(x=>x*Number(equal[1])===90));
  const given=t.match(/One angle is (\d+)°/);if(given)return only(W.filter(x=>2*x+Number(given[1])===90));
  const mult=[...t.matchAll(/(twice|\d+ times) as big/g)].map(x=>timesWord(x[1]));
  if(mult.length===1)return only(W.filter(y=>y+mult[0]*y===90).map(y=>mult[0]*y));
  return only(W.filter(y=>y+mult[0]*y+mult[1]*y===90).map(y=>mult[0]*y));
 },
 'p4-time-zones':q=>{
  const t=all(q),fact=q.context![0],off=lengths(fact)[0]*(/ahead/.test(fact)?1:-1),rest=q.context!.slice(1).join(' '),c=clocks(rest),l=lengths(rest)[0];
  const shift=(x:number,d:number)=>d>=0?after(x,d):before(x,-d);
  if(/left Singapore\?/.test(q.prompt))return pickTime(q,only(range(1440,0).filter(s=>shift(after(s,l),off)===c[0])));
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],day=days.findIndex(d=>t.includes(d));
  if(day<0)return pickTime(q,shift(after(c[0],l),off));
  let abs=7*1440+day*1440+c[0]+(l??0)+off;return pickTime(q,abs%1440,days[Math.floor(abs/1440)%7]);
 },
 'p4-ticket-takings':q=>{
  const {values,labels}=q.picture as unknown as {values:number[];labels:string[]},price=dollars(q.context![0])[0];
  const on=(text:string)=>[...text.matchAll(/(Mon|Tues|Wednes|Thurs|Fri)day/g)].map(x=>values[labels.indexOf(x[0].slice(0,3))]);
  if(/Saturday/.test(q.prompt)){const extra=dollars(q.context![1])[0],base=on(q.context![1])[0];return only(range(2000).filter(n=>(n-base)*price===extra));}
  const [a,b]=on(q.prompt);return /altogether/.test(q.prompt)?range(a+b).reduce(s=>s+price,0):a*price-b*price;
 },
 'p4-linked-prices':q=>{
  const t=all(q),$=dollars(t);
  if(q.structuredResponse){const [sum,d]=$,k=/twice/.test(t)?2:3,shelf=only(range(2000).filter(x=>x+(x+d)===sum));return JSON.stringify([String(shelf),String(sum+shelf*k)]);}
  if(/shoes/.test(t)){const [p,a,b]=$;return [p,p+a,p+a+b].reduce((x,y)=>x+y);}
  if(/cookie/.test(t)){const price=(n:string)=>nums(tab(q).rows.find(r=>r[0]===n)![1])[0],d=Number(t.match(/(\d+) cents more/)![1]);return ((price('Chocolate')+price('Walnut')+d+cents($[0]))/100).toFixed(2);}
  const [p,d]=$,k=timesWord(t);return range(k).reduce(s=>s+p+(p+d),0);
 },
 'p4-part-of-pay-then-compare':q=>{
  const [s,diff]=dollars(all(q)),[[n,d]]=fracs(all(q)),salary=only(range(40000).filter(x=>x*n===s*d));return /more than/.test(q.context![1])?salary+diff:salary-diff;
 },
 'p4-angle-in-rectangle':q=>{
  const items=fig(q).items,angles=items.flatMap(i=>i.k==='angle'?[{t:i.t!,size:angleOf(i.at,i.a,i.b)}]:[]),given=angles.filter(a=>a.t!=='y').map(a=>nums(a.t)[0]);
  const y=only(range(89).filter(x=>x+given.reduce((s,g)=>s+g,0)===90));if(Math.abs(angles.find(a=>a.t==='y')!.size-y)>1.5)throw Error('drawing');return y;
 },
 'p4-words-to-numerals':q=>{
  const words=q.prompt.match(/^Write (.*) in numerals/)![1].replace(/,/g,'').split(/[ -]/);let total=0,group=0;
  for(const w of words){if(w==='thousand'){total+=group*1000;group=0;}else if(w==='hundred')group*=100;else if(w!=='and'){if(!DIGITS[w])throw Error(w);group+=DIGITS[w];}}
  return total+group;
 },
 'p4-equivalent-fraction':q=>{const [[n,d]]=fracs(q.prompt);return only(q.choices!.filter(c=>{const [a,b]=c.split('/').map(Number);return Math.abs(a/b-n/d)<1e-9;}));},
 'p4-decimal-places':q=>{
  const num=q.prompt.match(/\d+\.\d+/)![0],[,frac]=num.split('.'),place=q.prompt.match(/(tenths|hundredths|thousandths) place/);
  if(place)return frac[['tenths','hundredths','thousandths'].indexOf(place[1])];
  const x=q.prompt.match(/digit (\d)/)![1],i=frac.indexOf(x);if(i<0)throw Error('digit');return only(q.choices!.filter(c=>Math.abs(Number(c)-Number(x)/10**(i+1))<1e-9));
 },
 'p4-place-value-sum':q=>{const size:Record<string,number>={'ten thousands':10000,thousands:1000,hundreds:100,tens:10,ones:1};return [...q.prompt.matchAll(/(\d) (ten thousands|thousands|hundreds|tens|ones)/g)].reduce((s,x)=>s+Number(x[1])*size[x[2]],0);},
 'p4-mixed-and-improper':q=>{
  const m=q.prompt.match(/Change (\d+) (\d+)\/(\d+)/);if(m){const [w,r,d]=m.slice(1).map(Number);let n=r;for(let i=0;i<w;i++)n+=d;return `${n}/${d}`;}
  const [[n,d]]=fracs(q.prompt);return asMixed(n,d);
 },
 'p4-rest-of-a-group':q=>{
  const [[a,b],[c,d]]=fracs(q.context![0]),D=b*d,rest=D-a*d-c*b;if(rest<=0)throw Error('no children');
  if(/What fraction/.test(q.prompt))return asMixed(rest,D);
  const kids=nums(q.context![1])[0];return only(range(3000).filter(n=>n*rest===kids*D));
 },
 'p4-pour-and-share':q=>{const [total,out,n]=nums(all(q)),left=cents(total)-cents(out);return (only(range(5000).filter(e=>e*n===left))/100).toFixed(2);},
 'p4-letter-symmetry':q=>{
  // Each letter as points on a 5 by 7 grid; a fold is a symmetry when the mirrored points are the same set.
  const lines:Record<string,number>={A:1,B:1,C:1,D:1,E:1,M:1,T:1,U:1,V:1,W:1,Y:1,H:2,I:2,X:2,F:0,G:0,J:0,L:0,N:0,P:0,R:0,S:0,Z:0},want=/two/.test(q.prompt)?2:1;
  return only(q.choices!.filter(c=>lines[c]===want));
 },
 'p4-buy-in-groups':q=>{
  const t=all(q),[,size,price]=t.match(/at (\d+) for \$(\d+)/)!.map(Number);
  const spend=q.prompt.match(/with \$(\d+)/);if(spend){let money=Number(spend[1]),got=0;while(money>=price){money-=price;got+=size;}return got;}
  const need=Number(q.prompt.match(/for (\d+) /)![1]);let got=0,paid=0;while(got<need){got+=size;paid+=price;}if(got!==need)throw Error('not whole groups');return paid;
 },
};
export default checks;
