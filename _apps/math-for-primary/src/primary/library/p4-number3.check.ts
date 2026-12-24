import type {Check} from './check';
import {nums} from './check';

/** Each question is solved again from what the pupil sees, by trying values or acting out the story. */
const ctx=(q:{context?:string[]})=>(q.context??[]).join(' ');
const factors=(n:number)=>{let c=0;for(let i=1;i<=n;i++)if(n%i===0)c++;return c;};
const unique=(hits:number[])=>{if(hits.length!==1)throw Error('not one answer: '+hits.join());return hits[0];};
const checks:Record<string,Check>={
 'p4-n3-equal-change-multiple':q=>{const t=ctx(q),[a,b,k]=nums(t),adding=/added/.test(t),hits:number[]=[];
  if(adding){for(let x=0;x<=5000;x++)if(a+x===k*(b+x))hits.push(/Box A have/.test(q.prompt)?a+x:x);}
  else{for(let s=0;s<Math.min(a,b);s++)if(b-s===k*(a-s))hits.push(s);}
  return unique(hits);},
 'p4-n3-age-from-multiple':q=>{const t=ctx(q),n=nums(t);
  if(/years ago, \w+'s (mother|father) was/.test(t)){const [d,y,k]=n,z=nums(q.prompt)[0];const hits:number[]=[];for(let c=d;c<=d;c++){const then=c-y,p=k*then;if(then>0)hits.push(p+y+z);}return unique(hits);}
  const [k,y,d]=n,hits:number[]=[];for(let c=1;c<=100;c++)if(c-y===d)hits.push(/total/.test(q.prompt)?c+k*c:k*c);return unique(hits);},
 'p4-n3-times-as-old':q=>{const t=ctx(q),n=nums(t),hits:number[]=[];
  if(/older than/.test(t)){const [a,g]=n,k=nums(q.prompt)[0];for(let y=0;y<=100;y++)if(a+g+y===k*(a+y))hits.push(a+g+y);return unique(hits);}
  if(/In \d+ years' time/.test(t)){const [k,y,F]=n;for(let s=1;s<=100;s++)if(k*s+y===F)hits.push(s);return unique(hits);}
  const [a,k]=n,j=nums(q.prompt)[0];for(let y=1;y<=100;y++)if(k*a+y===j*(a+y))hits.push(y);return unique(hits);},
 'p4-n3-total-age-multiple':q=>{const t=ctx(q),[T,y,k]=nums(t),[A]=/of (\w+) and (\w+) is/.exec(t)!.slice(1),future=/years' time/.test(t),hits:number[]=[];
  const who=new RegExp('How old is '+A+' now').test(q.prompt)?'A':'B';
  for(let b=1;b<T;b++){const a=T-b;const ok=future?a+y===k*(b+y):b>y&&a-y===k*(b-y);if(ok)hits.push(who==='A'?a:b);}return unique(hits);},
 'p4-n3-same-total-fewer-groups':q=>{const t=ctx(q),n=nums(t),hits:number[]=[];
  if(/packed some/.test(t)){const [a,b,d]=n;for(let T=1;T<=5000;T++)if(T%a===0&&T%b===0&&T/a-T/b===d)hits.push(T);return unique(hits);}
  const [g,r,e]=n;for(let s=1;s<=500;s++){const total=g*s;if(total/(g-r)-s===e)hits.push(/at first/.test(q.prompt)?s:total);}return unique(hits);},
 'p4-n3-for-every-rate':q=>{const t=ctx(q),n=nums(t),p=nums(q.prompt);
  if(/gave away/.test(t)){const [a,b,T]=n;for(let s=1;s<=T;s++)if((a+b)*s===T)return /keep/.test(q.prompt)?a*s:b*s;throw Error('none');}
  if(/months/.test(t)){const [a,b]=n,yrs=p[0];let sets=0;for(let mo=b;mo<=yrs*12;mo+=b)sets++;return sets*a;}
  const [a,b]=n;if(/must/.test(q.prompt)){const T=p[0];let sets=0,got=0;while(got<T){got+=b;sets++;}if(got!==T)throw Error('uneven');return sets*a;}
  const X=p[0];let sets=0,used=0;while(used<X){used+=a;sets++;}if(used!==X)throw Error('uneven');return sets*b;},
 'p4-n3-two-kinds-count-gap':q=>{const t=ctx(q),n=nums(t),hits:number[]=[];
  if(/coin/.test(t)){const [a,b,d]=n,cents=Math.round(n[5]*100);for(let c=1;c<=cents;c++)if(a*c+b*(c+d)===cents)hits.push(new RegExp(`${b}-cent coins does`).test(q.prompt)?c+d:c);return unique(hits);}
  if(/bags/.test(t)){const [a,b,d,T]=n;for(let c=1;c<=T;c++)if(a*c+b*(c+d)===T)hits.push(c+d);return unique(hits);}
  const [d,pb,ps,T]=n,big=/There are \d+ more (\w+) than (\w+)/.exec(t)!;for(let c=1;c<=T;c++)if(ps*c+pb*(c+d)===T)hits.push(q.prompt.includes(big[1])?c+d:c);return unique(hits);},
 'p4-n3-undo-steps':q=>{const t=ctx(q),text=t.replace(/Mistake/,'');
  let m1=/divided a number by (\d+)\. \w+ divided it by (\d+) by mistake\..*?was (\d+)\./.exec(text);
  if(m1){const [b,a,qq]=m1.slice(1).map(Number);for(let n=1;n<=100000;n++)if(n/a===qq){if(n%b)throw Error('uneven');return n/b;}throw Error('none');}
  m1=/multiplied a number by (\d+)\. \w+ divided it by (\d+) by mistake\..*?was (\d+)\./.exec(text);
  if(m1){const [k,,qq]=m1.slice(1).map(Number);for(let n=1;n<=100000;n++)if(n/k===qq)return n*k;throw Error('none');}
  m1=/added (\d+) to a number\. \w+ took \d+ away.*?was (\d+)\./.exec(text);
  if(m1){const [a,w]=m1.slice(1).map(Number);for(let n=1;n<=100000;n++)if(n-a===w)return n+a;throw Error('none');}
  const steps=[...text.matchAll(/(multiplied by (\d+))|(divided by (\d+))|((\d+) was added)|((\d+) was taken away)/g)].map(x=>x[2]?['*',+x[2]]:x[4]?['/',+x[4]]:x[6]?['+',+x[6]]:['-',+x[8]]) as [string,number][];
  const end=Number(/final answer was ([\d,]+)/.exec(text)![1].replace(/,/g,'')),hits:number[]=[];
  for(let n=1;n<=100000;n++){let c=n,ok=true;for(const [o,k] of steps){if(o==='*')c*=k;else if(o==='/'){if(c%k){ok=false;break;}c/=k;}else if(o==='+')c+=k;else c-=k;}if(ok&&c===end)hits.push(n);}
  return unique(hits);},
 'p4-n3-factor-count-pick':q=>{
  if(/smallest number/.test(q.prompt)){const k=nums(q.prompt)[0];for(let n=1;n<10000;n++)if(factors(n)===k)return n;throw Error('none');}
  const cands=nums(ctx(q)),ch=(q.choices??[]).map(Number);if(cands.join()!==[...ch].sort((a,b)=>cands.indexOf(a)-cands.indexOf(b)).join())throw Error('choices differ');
  const f=ch.map(factors);let target:number;
  if(/least/.test(q.prompt))target=Math.min(...f);else if(/greatest/.test(q.prompt))target=Math.max(...f);else target=nums(q.prompt)[0];
  const idx=f.map((x,i)=>x===target?i:-1).filter(i=>i>=0);if(idx.length!==1)throw Error('not one');return String(ch[idx[0]]);},
 'p4-n3-greatest-smallest-length':q=>{const pieces=[...q.prompt.matchAll(/(greatest|smallest) (\d)-digit/g)].map(x=>x[1]==='greatest'?Number('9'.repeat(+x[2])):Number('1'+'0'.repeat(+x[2]-1)));
  const [x,y]=pieces;if(/Multiply/.test(q.prompt))return x*y;if(/difference/.test(q.prompt))return Math.abs(x-y);const total=x+y;
  if(/place of the answer/.test(q.prompt)){const places=['ones','tens','hundreds','thousands','ten thousands'],p=places.findIndex(w=>new RegExp('the '+w+' place').test(q.prompt));return Math.floor(total/10**p)%10;}
  return total;},
 'p4-n3-members-and-group-extra':q=>{const t=ctx(q),n=nums(t);
  if(/won/.test(t)){const [w,x,s,e]=n;let pts=0,wins=0;for(let i=0;i<w;i++){pts+=x;wins++;if(wins%s===0)pts+=e;}return pts;}
  if(/groups of/.test(t)){const [c,s,x,e]=n;let tot=c*x;for(let i=s;i<=c;i+=s)tot+=e;return tot;}
  const [c,g,x,e]=n;let tot=0;for(let i=0;i<c;i++)tot+=x;for(let i=0;i<g;i++)tot+=e;return tot;},
 'p4-n3-equal-count-gap':q=>{const t=ctx(q),n=nums(t),hits:number[]=[];
  if(/students/.test(q.prompt)){const [a,b,D]=n;for(let s=1;s<=D;s++)if(s*a-s*b===D)hits.push(s);return unique(hits);}
  if(/ribbons did/.test(q.prompt)){const [c,D]=n;for(let r=1;r<=D;r++)if(r*c===D)hits.push(r);return unique(hits);}
  const [c,D]=n;for(let k=1;k<=D;k++)if(k*c===D)hits.push(2*k);return unique(hits);},
 'p4-n3-digit-cards-condition':q=>{const cards=nums(q.context![0]);let c=0;
  const odd=/odd/.test(q.prompt),even=/even/.test(q.prompt),more=/greater than (\d+)/.exec(q.prompt);
  for(let x=100;x<=999;x++){const ds=String(x).split('').map(Number),pool=[...cards];let ok=true;for(const d of ds){const i=pool.indexOf(d);if(i<0){ok=false;break;}pool.splice(i,1);}
   if(!ok)continue;if(odd&&x%2===0)continue;if(even&&x%2===1)continue;if(more&&x<=Number(more[1]))continue;c++;}return c;},
 'p4-n3-split-cards-difference':q=>{const t=ctx(q),all=nums(t.split('cards:')[1].split('.')[0]),[la,lb]=[...t.matchAll(/uses (\d) cards/g)].map(x=>+x[1]).concat(7-Number(/uses (\d) cards/.exec(t)![1]));
  const aOdd=/uses \d cards to make a \d-digit odd/.test(t),greatest=/greatest/.test(q.prompt);let best=-1;
  const sub=(n:number,len:number,odd:boolean,pool:number[])=>{const ds=String(n).split('').map(Number);if(ds.length!==len||ds[ds.length-1]%2!==(odd?1:0))return null;const p=[...pool];for(const d of ds){const i=p.indexOf(d);if(i<0)return null;p.splice(i,1);}return p;};
  const lo=10**(la-1),hi=10**la-1;
  for(let a=lo;a<=hi;a++){const rest=sub(a,la,aOdd,all);if(!rest)continue;
   const seen=new Set<number>();const gen=(left:number[],cur:number[])=>{if(!left.length){if(cur[0]!==0){const b=Number(cur.join(''));if(!seen.has(b)){seen.add(b);}}return;}left.forEach((d,i)=>gen([...left.slice(0,i),...left.slice(i+1)],[...cur,d]));};
   gen(rest,[]);for(const b of seen){if(b%2!==(aOdd?0:1)||String(b).length!==lb)continue;const diff=a-b;if(best<0||(greatest?diff>best:diff<best))best=diff;}}
  return best;},
 'p4-n3-clue-true-false':q=>{const t=ctx(q);let set:number[];
  const f=/has (\d+) as a factor/.exec(t);
  if(f)set=[...Array(5000)].map((_,i)=>i+1).filter(n=>n%Number(f[1])===0);
  else{const all=[...Array(90)].map((_,i)=>i+10);
   if(/twice the tens/.test(t))set=all.filter(n=>n%10===2*Math.floor(n/10));
   else if(/3 more than the ones/.test(t))set=all.filter(n=>Math.floor(n/10)===n%10+3);
   else if(/sum of the two digits is 9/.test(t))set=all.filter(n=>Math.floor(n/10)+n%10===9);
   else throw Error('unknown clue');}
  const p=q.prompt;let test:(n:number)=>boolean;let r:RegExpExecArray|null;
  if((r=/multiple of (\d+)/.exec(p)))test=n=>n%Number(r![1])===0;
  else if((r=/that (\d+) is a factor/.exec(p)))test=n=>n%Number(r![1])===0;
  else if(/odd number/.test(p))test=n=>n%2===1;else if(/even number/.test(p))test=n=>n%2===0;
  else if((r=/greater than (\d+)/.exec(p)))test=n=>n>Number(r![1]);else throw Error('unknown statement');
  const yes=set.filter(test).length;return yes===set.length?'True':yes===0?'False':'Not possible to tell';},
 'p4-n3-three-pair-totals':q=>{const lines=q.context!,pair=lines.map(l=>({who:/^(\w+) and (\w+)/.exec(l)!.slice(1),v:nums(l)[0]})),C=/does (\w+) have|did (\w+) score|will (\w+) have/.exec(q.prompt)!.slice(1).find(Boolean)!;
  const [ab,bc,ac]=pair,A=ab.who[0],B=ab.who[1],hits:number[]=[];
  for(let a=0;a<=ab.v;a++){const b=ab.v-a,c=bc.v-b;if(c<0||a+c!==ac.v)continue;const val:Record<string,number>={[A]:a,[B]:b,[bc.who[1]]:c};hits.push(val[C]);}
  const extra=/after earning \$(\d+)/.exec(q.prompt);return unique(hits)+(extra?Number(extra[1]):0);},
 'p4-n3-number-and-its-multiple':q=>{const t=ctx(q),n=nums(t),hits:number[]=[];
  if(/half of the number/.test(t)){const [k,g]=n;for(let x=1;x<=100000;x++)if(2*k*x-x===2*g)hits.push(x);return unique(hits);}
  if(/more than the number/.test(t)){const [k,g]=n;for(let x=1;x<=100000;x++)if(k*x-x===g)hits.push(x);return unique(hits);}
  const [r,b,k]=n;for(let x=r+1;x<=100000;x++)if(x-r+b===k*x)hits.push(x);return unique(hits);},
};
export default checks;
