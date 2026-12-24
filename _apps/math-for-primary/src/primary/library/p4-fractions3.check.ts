import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigurePicture,TablePicture} from './figure';

/** A fraction, mixed number or decimal as a number. */
const val=(t:string)=>t.trim().split(' ').reduce((s,part)=>{const [n,d]=part.split('/');return s+(d?Number(n)/Number(d):Number(n));},0);
const hcf=(a:number,b:number):number=>b?hcf(b,a%b):a;
const simplest=(n:number,d:number)=>`${n/hcf(n,d)}/${d/hcf(n,d)}`;
const only=<T,>(a:T[])=>{if(a.length!==1)throw Error(`answers: ${a.join(' / ')}`);return a[0];};
const fracs=(t:string):string[]=>t.match(/(?:\d+ )?\d+\/\d+/g)??[];
const frac=(t:string,i=0)=>fracs(t)[i]!;
const text=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const near=(a:number,b:number)=>Math.abs(a-b)<1e-9;
const tidy=(x:number)=>String(Number(x.toFixed(3)));
const nearest=(q:Seen,target:number,read:(t:string)=>number)=>{const gaps=q.choices!.map(c=>Math.abs(read(c)-target)),least=Math.min(...gaps);return only(q.choices!.filter((_,i)=>gaps[i]<least+1e-9));};

const checks:Record<string,Check>={
 'p4-fraction-between':q=>{
  if(q.choices){const limit=val(frac(q.context![0]));return only(q.choices.filter(c=>1-val(c)>limit+1e-9));}
  const [l,r]=q.display!.split(',').filter(x=>!x.includes('?')).map(val),d=Number(/\?\/(\d+)/.exec(q.display!)![1]),down=/decreasing/.test(q.context![0]);
  return only(Array.from({length:d},(_,n)=>n).filter(n=>down?l>n/d&&n/d>r:l<n/d&&n/d<r));
 },
 'p4-decimal-from-clues':q=>{
  const [range,clues]=q.context!,[lo,hi]=nums(range.split('It is greater than')[1]),found:string[]=[];
  const rules=clues.split(/\.\s+(?=The)/).map(c=>{const d=Number(/digit (\d)/.exec(c)![1]),value=/is (0\.\d+)/.exec(c)?.[1],frac=/stands for (\d+\/\d+)/.exec(c)?.[1];
   const place=/tenths place/.test(c)?1:/hundredths place/.test(c)?2:/thousandths place/.test(c)?3:Math.round(-Math.log10((value?Number(value):val(frac!))/d));return {d,place};});
  for(let n=Math.round(lo*1000)+1;n<Math.round(hi*1000);n++){const after=(n/1000).toFixed(3).split('.')[1];
   if(after[2]!=='0'&&rules.every(r=>after[r.place-1]===String(r.d)))found.push(tidy(n/1000));}
  return only(found);
 },
 'p4-order-fractions-decimals':q=>{
  const up=/smallest to the greatest\./.test(q.prompt),items=q.display!.split(/\s{2,}/);
  const sorted=[...items].sort((a,b)=>up?val(a)-val(b):val(b)-val(a));return only(q.choices!.filter(c=>c===sorted.join(', ')));
 },
 'p4-capacity-two-levels':q=>{
  const [first,second]=q.context!,a=val(frac(first)),b=val(frac(second)),x=nums(second.split(/ of /)[0])[0];
  const full=Math.round(x/Math.abs(b-a)*1000)/1000;
  return /more/.test(q.prompt)?Math.round(full*(1-b)):/at first/.test(q.prompt)?Math.round(full*a):Math.round(full);
 },
 'p4-decimal-midpoint':q=>{
  const n=nums(text(q));
  if(/at B/.test(q.prompt)){const [a,m]=n;return tidy(2*m-a);}
  const [a,b]=n;return tidy((a+b)/2);
 },
 'p4-fraction-bar-model':q=>{
  const items=(q.picture as FigurePicture).items,n=val(frac(q.context![0])),total=nums(q.context![0])[0],wantQ=/find the number/.test(q.prompt),good:string[]=[];
  for(const head of items){if(head.k!=='text'||head.t==='?')continue;const y=head.at[1]-1;
   const boxes=items.flatMap(i=>i.k==='poly'&&i.p[0][1]===y?[i]:[]),parts=boxes.filter(b=>b.fill==='none').length,shaded=boxes.filter(b=>b.fill==='a').length,w=30/parts;
   const top=items.find(i=>i.k==='side'&&i.a[1]===y+2),mark=items.find(i=>i.k==='text'&&i.t==='?'&&i.at[1]===y+1);
   if(top?.k!=='side'||!near(top.b[0],30)||nums(top.t)[0]!==total||!near(shaded/parts,n)||total%parts)continue;
   if(wantQ!==!!mark)continue;
   if(mark?.k==='text'&&!(mark.at[0]>shaded*w))continue;
   good.push(head.t);}
  return only(good);
 },
 'p4-fraction-closest-one':q=>nearest(q,1,val),
 'p4-divided-figure-parts':q=>{
  const items=(q.picture as FigurePicture).items,area:Record<string,number>={};
  items.forEach((i,j)=>{const t=items[j+1];if(i.k==='poly'&&t?.k==='text'){const xs=i.p.map(p=>p[0]),ys=i.p.map(p=>p[1]);area[t.t]=Math.round((Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys))*10);}});
  const whole=Object.values(area).reduce((a,b)=>a+b,0),k=nums(q.context![0].split('D is')[1])[0];
  if(area.A!==area.B||area.C+area.D!==whole/2||Math.abs(area.D-k*area.C)>1)throw Error('figure does not match');
  if(q.choices){const want=val(frac(q.prompt));return only(q.choices.filter(c=>{const [x,y]=c.split(' and ');return Math.abs((area[x]+area[y])/whole-want)<.003;}));}
  const part=area[/is D\?/.test(q.prompt)?'D':'C']/whole;
  for(let d=2;d<=12;d++)for(let n=1;n<d;n++)if(Math.abs(n/d-part)<.003)return simplest(n,d);
  throw Error('no fraction');
 },
 'p4-fraction-clues':q=>{
  if(q.choices){
   const [first,second]=q.context!,cards=fracs(first),sum=Number(/add up to (\d+)/.exec(second)![1]),sorted=[...cards].sort((a,b)=>val(a)-val(b)),mid=sorted.slice(1,4),left:string[]=[];
   for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)if(near(val(mid[i])+val(mid[j]),sum))left.push(mid[3-i-j]);
   return only(left);
  }
  const diff=val(frac(q.context![1])),b=Number(frac(q.context![1]).split('/')[1]),found:{w:number;n:number}[]=[];
  for(let w=0;w<10;w++)for(let n=1;n<b;n++)if(near(w-n/b,diff))found.push({w,n});
  const {w,n}=only(found);return /sum/.test(q.prompt)?`${w} ${simplest(n,b)}`:simplest(n,b);
 },
 'p4-best-three-scores':q=>{
  const scores=q.picture?(q.picture as TablePicture).rows[0].map(Number):nums(q.context![1].split('scored')[1]).slice(0,3),target=Number(/at least (\d+(?:\.\d+)?)/.exec(q.context![0])![1]);
  for(let h=0;h<=10000;h++){const best=[...scores,h/100].sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b,0);if(best>target-1e-9)return tidy(h/100);}
  throw Error('out of reach');
 },
 'p4-count-decimal-units':q=>{
  const t=text(q),size=/thousandths/.test(t)?1000:/hundredths/.test(t)?100:10;
  if(q.context){const [x,ones]=nums(q.context[0]);return Math.round((x-ones)*size);}
  const x=nums(q.prompt)[0];let n=0;while(n/size<x-1e-9)n++;return n;
 },
 'p4-decimal-closest':q=>nearest(q,nums(q.prompt)[0],c=>nums(c)[0]),
 'p4-same-fraction-sold':q=>{
  const [a,b,c]=q.context!,D=nums(a)[0],[,den]=frac(b).split('/').map(Number),t=nums(c)[0],found:number[]=[];
  for(let y=1;y<=D;y++){const x=y+D;if(x%den||y%den)continue;if(x-x/den===t*(y-y/den))found.push(y);}
  const y=only(found);return /How many \w+ did/.test(q.prompt)?2*y+D:y;
 },
 'p4-fraction-of-measure':q=>{
  const t=(q.context?.join(' ')??q.prompt).replace(/(\d),(?=\d{3})/g,'$1');
  const base:Record<string,number>={year:12,years:12,months:1,month:1,hour:60,hours:60,minutes:1,minute:1,kg:1000,g:1,m:100,cm:1,'ℓ':1000,ml:1,week:7,weeks:7,days:1,day:1,km:100000};
  const amounts=[...t.matchAll(/(\d+) (years?|months?|hours?|minutes?|km|kg|g|cm|ml|m|ℓ|weeks?|days?)(?![a-z])/g)].map(x=>Number(x[1])*base[x[2]]);
  const [s,b]=[Math.min(...amounts),Math.max(...amounts)];return simplest(s,b);
 },
};
export default checks;
