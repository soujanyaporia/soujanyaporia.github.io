import type {Check} from './check';
import {nums} from './check';
const text=(q:{context?:string[]})=>(q.context??[]).join(' ');
const cents=(t0:string)=>{const t=t0.replace(/(\d),(?=\d{3})/g,'$1');return [...t.matchAll(/\$(\d+(?:\.\d+)?)/g)].map(x=>Math.round(Number(x[1])*100));};
const checks:Record<string,Check>={
 'p6-pct4-money-from-two-discounts':q=>{
  const t=text(q),pc=[...t.matchAll(/(\d+)% discount/g)].map(x=>Number(x[1])),dollars=cents(t),fixed=/\$\d+ discount/.test(q.context![0]);
  const [S,L]=cents(q.context![1]);void dollars;let found:[number,number][]=[];
  for(let P=100;P<=100000;P+=50){// usual price in cents
   let short:number,left:number;
   if(!fixed){const [a,b]=pc;short=P*(100-a)/100;left=P*(100-b)/100;}else{const D=Number(/\$(\d+) discount/.exec(t)![1])*100;short=P-D;left=P*(100-pc[0])/100;}
   if(Math.abs(short-left-(S+L))<1e-6)found.push([P,left+L]);}
  if(found.length!==1)throw Error('not one answer');return JSON.stringify([String(found[0][0]/100),String(found[0][1]/100)]);},
 'p6-pct4-equal-number-different-prices':q=>{
  const t=text(q),bundles=[...t.matchAll(/(\d+) for \$(\d+(?:\.\d+)?)/g)],each=[...t.matchAll(/costs \$(\d+(?:\.\d+)?)/g)];
  const unit=bundles.length?bundles.map(b=>Math.round(Number(b[2])*100)/Number(b[1])):each.map(e=>Math.round(Number(e[1])*100));
  const diff=Math.round(Number(/spent \$(\d+(?:\.\d+)?) more/.exec(t)![1])*100);let k=0;for(let n=1;n<=1000;n++)if(Math.round(n*unit[0]-n*unit[1])===diff){if(k)throw Error('two');k=n;}
  return bundles.length?2*k:k;},
 'p6-pct4-prices-with-fixed-premium':q=>{
  const t=text(q),[c1,c2]=t.split('. ').length?[0,0]:[0,0];void c1;void c2;const [n1,n2,n3,n4]=nums(t);
  if(/altogether/.test(t)){const T=n1,diff=n2,pm=Math.round(n3*100),C=Math.round(n4*100);let ans=-1;
   for(let b=0;b<=T;b++){const a=T-b;if(a-b!==diff)continue;for(let p=1;p<=C;p++)if(a*p+b*(p+pm)===C){if(ans>=0)throw Error('two');ans=p+pm;}}
   return ans/100;}
  const a=n1,b=n2,C=Math.round(n3*100),pm=Math.round(n4*100);let ans=-1;for(let p=1;p<=C;p++)if(a*p+b*(p+pm)===C){if(ans>=0)throw Error('two');ans=p;}return ans/100;},
 'p6-pct4-savings-in-remainder':q=>{
  const t=text(q),F=Math.round(cents(t)[0]/100),[,y,s]=[0,Number(/gave (\d+)%/.exec(t)![1]),Number(/were (\d+)% of/.exec(t)![1])];let S=0;
  for(let x=F;x<=200000;x++){const rest=x-F,given=rest*y/100,saved=rest-given;if(Math.abs(saved*100-x*s)<1e-6){if(S)throw Error('two');S=x;}}
  const given=(S-F)*y/100,kind=q.prompt;
  if(/^\(a\)/.test(kind))return JSON.stringify([String(Number((given*100/S).toFixed(6))),String(S)]);
  return /give to the parents/.test(kind)?given:S;},
 'p6-pct4-pair-sums-with-ratio':q=>{
  const t=text(q),[x,y,r1,r2=1]=nums(t.replace(/^[^.]*\./,'')).slice(0,4);let found=-1;
  const times=/times as much/.test(t),a=r1,b=times?1:r2;
  for(let z=1;z<=y;z+=0.5){const Y=y-z,X=x-Y;if(Math.abs(X*b-z*a)<1e-9){if(found>=0)throw Error('two');found=z;}}
  const Y=y-found,total=x+found;
  if(/^\(a\)/.test(q.prompt)){const note=nums(q.prompt.split('(b)')[1])[0];return JSON.stringify([String(found),String(note-total)]);}
  return /cost of the/.test(q.prompt)&&/total/.test(q.prompt)?total:Y;},
 'p6-pct4-discount-sum-and-difference':q=>{
  const t=text(q),[p1,d1,p2,T]=nums(t);let o1=0;for(let o=p1;o<=p1*3;o++)if(Math.abs(o*(100-d1)/100-p1)<1e-9){o1=o;break;}
  const dis2=T-(o1-p1),o2=p2+dis2;if(/percentage discount/.test(q.prompt))return dis2*100/o2;return o2;},
 'p6-pct4-percentage-direction':q=>{
  const [T,x]=nums(q.context![0]),[q2,r=0]=nums(q.context![1]);
  const [pn,pd]=/leave/.test(q.context![1])?[x,T-q2]:/more pupils join/.test(q.context![1])?[x+r,T+q2]:[x,T];
  const c=pn*T-x*pd;return c===0?'It stays the same':c>0?'It goes up':'It goes down';},
 'p6-pct4-shares-with-extra-coins':q=>{
  const t=q.context![1],vals=[...t.matchAll(/worth (\$?\d+(?:\.\d+)?)¢? altogether/g)].map(x=>x[1].startsWith('$')?Math.round(Number(x[1].slice(1))*100):Number(x[1]));
  const [c1,c2]=[...q.context![1].matchAll(/(\d+) more coins/g)].map(x=>Number(x[1])),[e1,e2]=vals;
  if(/\$/.test(q.context![0])){const W=cents(q.context![0])[0];for(let V=0;V<=W;V++)if(3*V+2*e1+e2===W)return (V+e1+e2)/100;throw Error('none');}
  const T=nums(q.context![0])[0];for(let n=1;n<=T;n++)if(3*n+2*c1+c2===T)return (20*n+e1+e2)/100;throw Error('none');},
 'p6-pct4-possible-coin-totals':q=>{
  const t=text(q),list=t.split('coins: ')[1].split('.')[0].split(', ').map(s=>s.startsWith('$')?Math.round(Number(s.slice(1))*100):Number(s.replace('¢',''))),k=Number(/uses (\d)/.exec(t)![1]);
  const sums=new Set<number>(),n=list.length;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(k===2)sums.add(list[i]+list[j]);else for(let l=j+1;l<n;l++)sums.add(list[i]+list[j]+list[l]);}
  const val=(c:string)=>c.startsWith('$')?Math.round(Number(c.slice(1))*100):Number(c.replace('¢',''));
  const want=/NOT/.test(q.prompt)?q.choices!.filter(c=>!sums.has(val(c))):q.choices!.filter(c=>sums.has(val(c)));
  if(want.length!==1)throw Error('not one');return want[0];},
};
export default checks;
