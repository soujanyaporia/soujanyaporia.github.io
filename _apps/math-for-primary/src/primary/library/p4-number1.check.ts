import type {Check} from './check';
import {nums} from './check';

/** Each question is solved again from what the pupil sees, mostly by trying every value. */
const text=(q:{context?:string[]})=>(q.context??[]).join(' ');
const roundTo=(x:number,u:number)=>{let best=0,gap=Infinity;for(let c=0;c<=x+u;c+=u){const g=Math.abs(c-x);if(g<gap||(g===gap&&c>best)){best=c;gap=g;}}return best;};
function perms(d:number[],r:number):number[][]{if(r===0)return [[]];return d.flatMap((x,i)=>perms([...d.slice(0,i),...d.slice(i+1)],r-1).map(p=>[x,...p]));}
const checks:Record<string,Check>={
 'p4-n1-gap-after-changes':q=>{const t=text(q),n=nums(t);let A=5000+n[0],B=5000;
  if(n.length===2)A-=n[1];else if(/bought/.test(t)){A+=n[1];B+=n[2];}else{A-=n[1];B-=n[2];}return A-B;},
 'p4-n1-transfer-multiple':q=>{const t=text(q).replace(/(\d),(?=\d{3})/g,'$1'),n=nums(t);let A:number,B:number,target=0;
  if(/\d+ times as many ([a-z]+) as \w+\.\s*\w+ has \d+/.test(t)||/^\w+ has \d+ times/.test(t)){A=n[0]*n[1];B=n[1];}
  else if(/times as many/.test(t)){A=n[0];B=n[0]/n[1];}
  else{[A,B]=n;target=nums(q.prompt)[0];}
  for(let x=0;x<=A;x++)if(A-x-(B+x)===target)return x;throw Error('none');},
 'p4-n1-count-arrangements':q=>{const t=text(q),digits=nums(t.split(':')[1].split('.')[0]),r=nums(q.prompt)[0];
  return perms(digits,r).filter(p=>p[0]!==0).length;},
 'p4-n1-animals-left-fraction':q=>{const t=text(q),n=nums(t),T=n[0],g=n[1],p=n[2],d=n[3];let found=-1;
  for(let c=1;c<=T;c++){const sold=g+c,left=T-sold;if(/left/.test(t)?left*d===T*p:sold*d===T*p){if(found>=0)throw Error('two');found=c;}}return found;},
 'p4-n1-two-rates-total':q=>{const t=text(q).replace(/(\d),(?=\d{3})/g,'$1'),n=nums(t);let r1:number,r2:number,N=n[0],total:number,hiName:string;
  const asked=q.prompt;
  if(/legs/.test(t)){r1=2;r2=4;total=n[1];const m=/rest are (\w+)\./.exec(t)!;hiName=m[1];}
  else if(/wheels/.test(t)){r1=2;r2=3;total=n[1];hiName='tricycles';}
  else{r1=n[1];r2=n[2];total=n[3];hiName='$'+r2;}
  const askHigh=asked.includes(hiName);let found=-1;
  for(let hi=0;hi<=N;hi++)if(hi*r2+(N-hi)*r1===total){if(found>=0)throw Error('two');found=askHigh?hi:N-hi;}return found;},
 'p4-n1-groups-in-groups':q=>{const t=text(q),n=nums(t);
  if(/are needed/.test(q.prompt)){const [T,s,p]=n;for(let b=1;b<=T;b++)if(b*p*s===T)return b;throw Error('none');}
  const [T,B,s]=n;for(let p=1;p<=T;p++)if(p*s*B===T)return p;throw Error('none');},
 'p4-n1-order-from-comparisons':q=>{const t=text(q),val:Record<string,number>={},clues=[...t.matchAll(/(\w+) has (\d+) (more|fewer) \w+ than (\w+)/g)];
  val[clues[0][4]]=1000;for(let pass=0;pass<6;pass++)for(const [,x,d,w,y] of clues){const s=w==='more'?1:-1;if(y in val&&!(x in val))val[x]=val[y]+s*Number(d);else if(x in val&&!(y in val))val[y]=val[x]-s*Number(d);}
  const names=Object.keys(val).sort((a,b)=>val[a]-val[b]);if(names.length!==4||new Set(Object.values(val)).size!==4)throw Error('unclear');
  if(/order/.test(q.prompt)){const want=names.join(', '),hit=(q.choices??[]).filter(c=>c===want);if(hit.length!==1)throw Error('choice');return want;}
  return /most/.test(q.prompt)?names[3]:names[0];},
 'p4-n1-array-from-position':q=>{const [a,b,c,d]=nums(text(q));let R=0,C=0;for(let r=1;r<=60;r++)if(r-a+1===b)R=r;for(let k=1;k<=60;k++)if(k-c+1===d)C=k;let seats=0;for(let i=0;i<R;i++)for(let j=0;j<C;j++)seats++;return seats;},
 'p4-n1-units-then-round':q=>{const p=q.prompt,mult:Record<string,number>={hundreds:100,thousands:1000,tens:10},[,xs,,cs,unit]=/^(Subtract|Add) ([\d,]+) (?:from|to) (\d+) (hundreds|thousands|tens)/.exec(p)?[0,/^(?:Subtract|Add) ([\d,]+)/.exec(p)![1],0,/(\d+) (?:hundreds|thousands|tens)/.exec(p)![1],/(hundreds|thousands|tens)/.exec(p)![1]]:[];
  const x=Number(String(xs).replace(/,/g,'')),big=Number(cs)*mult[unit as string],val=/^Subtract/.test(p)?big-x:big+x;return roundTo(val,/nearest ten/.test(p)?10:100);},
 'p4-n1-giving-times-as-many':q=>{const t=text(q),n=nums(t);
  if(/Bag A/.test(t)){const [d,tt,k]=n,D=Math.round(d*100),T=Math.round(tt*100);let found=-1;for(let b=0;b<=30000;b++){const A=b+D,B=b;if((A+T)===k*(B-T)){if(found>=0)throw Error('two');found=b-T;}}return found/100;}
  const [total,g,k]=n,giver=/After (\w+) gave/.exec(t)![1],[,who,when]=/did (\w+) have (in the end|at first)/.exec(q.prompt)!;let found=-1;
  for(let x=0;x<=total;x++){const A=x-g,B=total-x+g;if(A>=0&&B===k*A){const start=who===giver?x:total-x;found=when==='at first'?start:(who===giver?A:B);}}return found;},
 'p4-n1-estimate-rounded':q=>{const p=q.prompt.replace(/(\d),(?=\d{3})/g,'$1');
  if(/^About how many/.test(p)){const [x,y]=nums(text(q));return roundTo(x,10)*roundTo(y,10);}
  const [x,y]=nums(p),u=/nearest ten/.test(p)?10:100;return /×/.test(p)?roundTo(x,u)*roundTo(y,u):roundTo(x,u)-roundTo(y,u);},
 'p4-n1-years-to-age-total':q=>{const n=nums(text(q)),T=nums(q.prompt)[0];let ages=n;if(/older/.test(text(q)))ages=[n[0],n[0]+n[1]];
  for(let y=0;y<=100;y++)if(ages.reduce((s,a)=>s+a+y,0)===T)return y;throw Error('none');},
};
export default checks;
