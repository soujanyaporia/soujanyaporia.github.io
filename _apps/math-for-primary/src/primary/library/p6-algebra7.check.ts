import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>q.context??[];
const rows=(q:Seen)=>(q.picture as unknown as {head:string[];rows:string[][]}).rows;
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error('answers: '+a.length);return a[0];};
const need=(x:RegExpMatchArray|null)=>{if(!x)throw Error('words not found');return x;};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
/** Values a sum with +, −, ×, ÷ and brackets, in the usual order. */
function value(text:string):number{
 const t=text.match(/\d+|[()+−×÷]/g)!;let i=0;
 const atom=():number=>{if(t[i]==='('){i++;const v=add();i++;return v;}return Number(t[i++]);};
 const mul=():number=>{let v=atom();while(t[i]==='×'||t[i]==='÷'){const o=t[i++],w=atom();v=o==='×'?v*w:v/w;}return v;};
 const add=():number=>{let v=mul();while(t[i]==='+'||t[i]==='−'){const o=t[i++],w=mul();v=o==='+'?v+w:v-w;}return v;};
 return add();
}
/** A choice such as “17y − 3” worked out for a given y. */
const at=(e:string,y:number)=>{const x=need(e.match(/^(\d+)y(?: ([+−]) (\d+))?$/));return Number(x[1])*y+(x[2]?(x[2]==='+'?1:-1)*Number(x[3]):0);};

const checks:Record<string,Check>={
 'p6-closest-container-totals':q=>{
  const t=rows(q),size=(c:string)=>Number(need(t.find(r=>r[0]===c)?.slice(0,2) as unknown as RegExpMatchArray)[1]);
  if(/smallest possible/.test(q.prompt)){const n=nums(ctx(q)[0])[0],a=size('red'),b=size('green');let best=Infinity;for(let x=1;x<n;x++){let r=0,g=0;for(let i=0;i<n;i++)if(i<x)r+=a;else g+=b;best=Math.min(best,Math.abs(r-g));}return best;}
  const [p,s]=nums(ctx(q)[1]),a=size('red'),b=size('blue'),found=new Set<string>();
  for(let r=1;r<=600;r++)for(let u=1;u<=600;u++)if(r*a*s===u*b*p){const g=gcd(u,r+u);found.add(`${u/g}/${(r+u)/g}`);}
  return only([...found]);},
 'p6-everyone-meets-everyone':q=>{
  const k=nums(ctx(q)[1])[0],j=nums(ctx(q)[2])[0],found:[number,number][]=[];
  for(let b=1;b<200;b++)for(let g=1;g<200;g++)if(b-1===k*g&&b===j*(g-1))found.push([b,g]);
  const [b,g]=only(found);return /more boys/.test(q.prompt)?b-g:b+g;},
 'p6-pair-versus-third':q=>{
  const money=/\$/.test(ctx(q)[1]),x=Math.round(nums(ctx(q)[1])[0]*(money?100:1)),y=Math.round(nums(ctx(q)[2])[0]*(money?100:1)),found:number[]=[];
  // B + C − A = x and A + C − B = y: give B a large amount and search for A.
  for(let d=-20000;d<=20000;d++){const B=50000,A=B+d,C=x+A-B;if(A+C-B===y)found.push(d);}
  return only(found)/(money?100:1);},
 'p6-groups-difference-fraction':q=>{
  const [p,s]=nums(ctx(q)[0]),e=nums(ctx(q)[1])[0],[n,d]=nums(ctx(q)[2]),found:number[]=[];
  for(let u=1;u<=1000;u++){let first=0,second=0;for(let i=0;i<p;i++)first+=u;for(let i=0;i<s;i++)second+=u+e;if(first*d===(first+second)*n)found.push(first+second);}
  return only(found);},
 'p6-wages-over-dates':q=>{
  const x=need(ctx(q)[1].match(/from (\w+) (\d+) (\w+) to (\w+) (\d+) (\w+),/));
  const len:Record<string,number>={March:31,April:30,May:31,June:30,July:31,August:31},order=Object.keys(len),week=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  let month=x[3],date=Number(x[2]),day=week.indexOf(x[1]);const dayNames:number[]=[];
  for(let i=0;i<40;i++){dayNames.push(day);if(date===Number(x[5])&&month===x[6])break;date++;day=(day+1)%7;if(date>len[month]){date=1;month=order[order.indexOf(month)+1];}}
  if(week[dayNames[dayNames.length-1]]!==x[4])throw Error('end day is wrong');
  const t=rows(q),pay=(y:number)=>dayNames.reduce((sum,d)=>sum+(d<5?y:at(t[d-4][1],y)),0);
  if(q.choices)return only(q.choices.filter(c=>at(c,100)===pay(100)&&at(c,101)===pay(101)));
  return pay(nums(q.prompt)[0]);},
 'p6-broken-digit-key':q=>{
  const k=String(nums(ctx(q)[0])[0]),[A,B]=nums(q.prompt);
  return only(q.choices!.filter(c=>!c.includes(k)&&value(c)===A*B));},
 'p6-multiplication-missing-digits':q=>{
  const lines=rows(q).map(r=>r.slice(2).join('')),found:string[]=[];
  for(let P=0;P<10;P++)for(let Q=0;Q<10;Q++)for(let R=0;R<10;R++){
   if(P===Q||Q===R||P===R)continue;
   const v=lines.map(s=>s.replace('P',String(P)).replace('Q',String(Q)).replace('R',String(R)));
   if(v.some(s=>s.startsWith('0')))continue;
   const [t,b,f,g,z]=v.map(Number);let first=0,second=0;for(let i=0;i<b%10;i++)first+=t;for(let i=0;i<Math.floor(b/10);i++)second+=t*10;
   if(first===f&&second===g&&first+second===z)found.push(JSON.stringify([String(P),String(Q),String(R)]));
  }
  return only(found);},
 'p6-brackets-match-bar-model':q=>{
  const [a,b]=nums(ctx(q)[0]),S=nums(ctx(q)[1])[0],names=need((q.picture as unknown as {label:string}).label.match(/A bar model\. (\w+) has .*?\. (\w+) has .*?\. (\w+) has/)),who=need(q.prompt.match(/gives (\w+)’s/))[1];
  const found:number[]=[];for(let s=1;s<200;s++)if(s+(s+a)+(s+b)===S)found.push(s);
  const want=only(found)+(who===names[2]?a:b);
  return only(q.choices!.filter(c=>value(c)===want));},
 'p6-regroup-product-pattern':q=>{
  for(const line of ctx(q).slice(1)){const [l,r]=line.split('=');if(value(l)!==nums(r)[0])throw Error('pattern line is wrong');}
  return value(q.prompt.replace(/^.*value of /,''));},
 'p6-digit-condition-count-sum':q=>{
  const t=ctx(q)[0],more=t.match(/both digits are more than (\d)/),less=t.match(/both digits are less than (\d)/),tMore=t.match(/tens digit is more than (\d)/),tLess=t.match(/tens digit is less than (\d+)/);
  let count=0,sum=0;
  for(let n=10;n<100;n++){const a=Math.floor(n/10),b=n%10;
   if(/are odd/.test(t)&&!(a%2&&b%2))continue;if(/are even/.test(t)&&(a%2||b%2))continue;
   if(more&&!(a>+more[1]&&b>+more[1]))continue;if(less&&!(a<+less[1]&&b<+less[1]))continue;
   if(tMore&&!(a>+tMore[1]))continue;if(tLess&&!(a<+tLess[1]))continue;
   count++;sum+=n;}
  return JSON.stringify([String(count),String(sum)]);},
 'p6-two-remainders':q=>{
  const limit=nums(ctx(q)[0])[0],[a,r]=nums(ctx(q)[1]),[b,s]=nums(ctx(q)[2]),found:number[]=[];
  for(let n=1;n<limit;n++){let x=n,y=n;while(x>=a)x-=a;while(y>=b)y-=b;if(x===r&&y===s)found.push(n);}
  return only(found);},
 'p6-repack-into-smaller-boxes':q=>{
  const L=nums(ctx(q)[0])[0],[s,more]=nums(ctx(q)[1]),k=nums(ctx(q)[2])[0],found:number[]=[];
  for(let n=1;n<=500;n++)if((n+more)*s===n*L+k)found.push(n*L);
  return only(found);},
 'p6-numbers-from-products':q=>{
  const [ab,bc,cd,bd]=ctx(q).slice(1).map(l=>nums(l)[0]),found:number[][]=[];
  for(let B=1;B<=81;B++)for(let C=1;C<=81;C++)for(let D=1;D<=81;D++)if(B*C===bc&&C*D===cd&&B*D===bd&&ab%B===0)found.push([ab/B,B,C,D]);
  const [A,B,C,D]=only(found);return /\+/.test(q.prompt)?A+B+C+D:A*C*D;},
};
export default checks;
