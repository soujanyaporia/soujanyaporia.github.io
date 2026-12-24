import type {Check,Seen} from './check';
import {nums} from './check';

type Bars={labels:string[];values:number[]};
type Table={head:string[];rows:string[][]};
const chart=(q:Seen)=>q.picture as unknown as Bars;
const tab=(q:Seen)=>q.picture as unknown as Table;
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const need=(x:RegExpMatchArray|null)=>{if(!x)throw Error('words not found');return x;};
const only=<T,>(a:T[]):T=>{if(a.length!==1)throw Error('answers: '+a.length);return a[0];};
const total=(a:number[])=>{let s=0;for(const x of a)s+=x;return s;};
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const FULL:Record<string,string>={Jan:'January',Feb:'February',Mar:'March',Apr:'April',May:'May',Jun:'June'};
const FW:Record<string,[number,number]>={half:[1,2],'two-thirds':[2,3],'three-quarters':[3,4],'three-fifths':[3,5]};

const checks:Record<string,Check>={
 'p5-d1-threshold-minutes':q=>{
  const m=need(q.prompt.match(/(\d+)°C and (above|below)/)),T=Number(m[1]),above=m[2]==='above',c=chart(q);
  const mins=c.labels.map(l=>{const [h,mm]=l.split(':').map(Number);return h*60+mm;});let out=0;
  for(let i=0;i+1<c.values.length;i++){const ok=(v:number)=>above?v>=T:v<=T;if(ok(c.values[i])&&ok(c.values[i+1]))out+=mins[i+1]-mins[i];}
  return out;},
 'p5-d1-claims-covered-bars':q=>{
  const c=chart(q),hid=c.values.map((v,i)=>v===0?i:-1).filter(i=>i>=0),T=nums(ctx(q).split('altogether')[0].split('.').slice(-2).join('.'))[0],text=need(q.prompt.match(/“(.*)”/))[1];
  const R=T-total(c.values),idx=(name:string)=>only(c.labels.map((l,i)=>FULL[l]===name?i:-1).filter(i=>i>=0));
  const full=(a:number)=>{const x=c.values.slice();x[hid[0]]=a;x[hid[1]]=R-a;return x;};
  let pred:(x:number[])=>boolean;let t:RegExpMatchArray|null;
  if((t=text.match(/saved the most money in (\w+)\./)))pred=x=>x.every((v,i)=>i===idx(t![1])||v<x[idx(t![1])]);
  else if((t=text.match(/saved \$(\d+) in (\w+) and (\w+) together/)))pred=x=>x[idx(t![2])]+x[idx(t![3])]===Number(t![1]);
  else if((t=text.match(/same amount of money in (\w+) and (\w+)\./)))pred=x=>x[idx(t![1])]===x[idx(t![2])];
  else if((t=text.match(/more money in (\w+) than in (\w+)\./)))pred=x=>x[idx(t![1])]>x[idx(t![2])];
  else throw Error('statement');
  let yes=0,no=0;for(let a=1;a<R;a++){if(pred(full(a)))yes++;else no++;}
  return yes&&!no?'True':no&&!yes?'False':'Not possible to tell';},
 'p5-d1-missing-category-count':q=>{
  const c=chart(q),all=nums(ctx(q).split('altogether')[0].split('.').slice(-1).join(' '))[0],hid=only(c.values.map((v,i)=>v===0?i:-1).filter(i=>i>=0)),have=total(c.values),lost=all-have;
  if(/^How many (more|fewer)/.test(q.prompt)){const other=c.labels.findIndex((l,i)=>i!==hid&&q.prompt.includes(`than ${l} `));return Math.abs(lost-c.values[other]);}
  if(/^How many/.test(q.prompt))return lost;
  const named=c.labels.map((l,i)=>q.prompt.includes(l)?i:-1).filter(i=>i>=0);if(named.length!==2)throw Error('two kinds');
  const part=named.reduce((s,i)=>s+(i===hid?lost:c.values[i]),0),g=gcd(part,all);return `${part/g}/${all/g}`;},
 'p5-d1-questions-wrong-from-score':q=>{
  const c=chart(q),[F,k]=[nums(ctx(q))[1],need(ctx(q).match(/for the Term (\d)/))[1]],per=nums(ctx(q).split('worth')[1])[0];
  const score=c.values[Number(k)-1];let wrong=0;for(let n=0;n<=F;n++)if(score+n*per===F)wrong=n;
  return JSON.stringify([String(Math.max(...c.values)-Math.min(...c.values)),String(wrong)]);},
 'p5-d1-value-in-ranges':q=>{
  const t=tab(q),x=nums(ctx(q).split('was measured')[0].split('.').slice(-1)[0])[0],fits=t.rows.filter(r=>Number(r[1])<x&&x<Number(r[2])).map(r=>r[0]);
  return /^Which/.test(q.prompt)?only(fits):fits.length;},
 'p5-d1-money-from-fraction-count':q=>{
  const t=tab(q),words=need(ctx(q).match(/make (one-third|one-quarter|one-fifth)/))[1],k=({'one-third':3,'one-quarter':4,'one-fifth':5} as Record<string,number>)[words];
  const value=(s:string)=>{if(/one-dollar/.test(s))return 1;const d=nums(s)[0];return /cent/.test(s)?d/100:d;};
  const a=Number(t.rows[0][1]),b=Number(t.rows[1][1]);let c=-1;for(let n=1;n<200;n++)if(n*k===a+b+n)c=n;
  return Math.round((a*value(t.rows[0][0])+b*value(t.rows[1][0])+c*value(t.rows[2][0]))*100)/100;},
 'p5-d1-bars-from-fraction-and-average':q=>{
  const c=chart(q).values,t=ctx(q),A=Number(need(t.match(/was (\d+)\.$/))[1]),wed=c[2];let tue=-1;
  const f=t.match(/sold (half|two-thirds|three-quarters|three-fifths) as many/);
  for(let x=1;x<=300;x++){if(f){const [p,qq]=FW[f[1]];if(wed*qq===x*p)tue=x;}else{const k=/twice/.test(t)?2:3;if(x===k*wed)tue=x;}}
  return JSON.stringify([String(tue),String(5*A-c[0]-tue-c[2]-c[3])]);},
 'p5-d1-decimal-from-place-units':q=>{
  const parts=q.prompt.replace(/^Write |\.$| as a decimal number\.?/g,'').replace(/,? and /g,', ').split(', '),val:Record<string,number>={hundreds:100,hundred:100,tens:10,ten:10,ones:1,one:1,tenths:0.1,tenth:0.1,hundredths:0.01,hundredth:0.01,thousandths:0.001,thousandth:0.001};
  let thousandths=0;for(const p of parts){const [n,u]=p.trim().split(' ');thousandths+=Number(n)*Math.round(val[u]*1000);}return thousandths/1000;},
};
export default checks;
