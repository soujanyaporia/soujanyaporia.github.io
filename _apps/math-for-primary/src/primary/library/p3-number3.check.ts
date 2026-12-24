import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>q.context!.join(' ');
const only=<T,>(xs:T[])=>{const u=[...new Set(xs)];if(u.length!==1)throw Error('answers: '+u.join(','));return u[0];};
const duo=(a:number,b:number)=>JSON.stringify([String(a),String(b)]);
const MULT:Record<string,number>={twice:2,'three times':3,'four times':4};
const perms=(d:number[]):number[][]=>d.length<=1?[d]:d.flatMap((x,i)=>perms([...d.slice(0,i),...d.slice(i+1)]).map(p=>[x,...p]));
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);

const checks:Record<string,Check>={
 'p3-fixed-mix-boxes':q=>{
  const t=ctx(q),mix=t.match(/had (\d+) ([a-z ]+?) and (\d+) ([a-z ]+?)\./);if(!mix)throw Error('mix');
  const pa=Number(mix[1]),A=mix[2],pb=Number(mix[3]),B=mix[4];
  if(/\(a\)/.test(q.prompt)){const C=nums(q.context![0])[0];for(let boxes=1;boxes<500;boxes++)if(boxes*pa===C)return duo(boxes,boxes*pb);throw Error('none');}
  const given=t.match(/There were (\d+) ([a-z ]+?) in all the/);if(!given)throw Error('given');
  const T=Number(given[1]),unit=given[2],ans:number[]=[];
  for(let boxes=1;boxes<500;boxes++){
   const have=unit==='items'?boxes*(pa+pb):unit===A?boxes*pa:unit===B?boxes*pb:-1;
   if(have!==T)continue;
   if(/more/.test(q.prompt))ans.push(boxes*(pb-pa));
   else ans.push(q.prompt.includes(`many ${A} were`)?boxes*pa:boxes*pb);
  }
  return only(ans);
 },
 'p3-digit-cards-count':q=>{
  const cards=nums(q.context![1]),len=/four-digit/.test(q.prompt)?4:3,bound=nums(q.prompt)[0];
  const seen=new Set<number>();
  for(const p of perms(cards)){if(p[0]===0)continue;const x=Number(p.join(''));if(String(x).length!==len)continue;
   if(/odd/.test(q.prompt)&&x%2===0)continue;if(/even/.test(q.prompt)&&x%2===1)continue;if(/greater than/.test(q.prompt)&&!(x>bound))continue;seen.add(x);}
  return seen.size;
 },
 'p3-bundle-totals':q=>{
  const t=q.context!,lens=nums(t[1]);const first=t[1].match(/^(?:An? |Each )([a-z ]+?) (?:has|is)/)![1];
  const many=t[2].match(/(twice|three times|four times) as many ([a-z ]+?) as ([a-z ]+?)\./)!,k=MULT[many[1]];
  const manyIsFirst=many[2].startsWith(first.replace(/y$/,''));
  const lMany=manyIsFirst?lens[0]:lens[1],lFew=manyIsFirst?lens[1]:lens[0],total=nums(t[3])[0];
  const out:number[]=[];
  for(let n=1;n<=300;n++){
   if(n*lFew+k*n*lMany!==total)continue;
   if(/altogether/.test(q.prompt))out.push(n+k*n);
   else{const asked=q.prompt.match(/How many (.+?) are there\?/)![1];out.push(asked===many[2]?k*n:n);}
  }
  return only(out);
 },
 'p3-equal-counts-extra':q=>{
  const t=q.context!,l=nums(t[0]),l1=l[0],l2=l[1];
  const more=t[1].match(/(\d+) more ([a-z]+) than ([a-z]+)/);
  const total=nums(t[t.length-1])[0],out:number[]=[];
  for(let n=1;n<=300;n++){
   const e=more?Number(more[1]):0;
   if(n*l1+(n+e)*l2!==total)continue;
   if(!more)out.push(2*n);
   else out.push(q.prompt.includes(`many ${more[2]} `)?n+e:n);
  }
  return only(out);
 },
 'p3-unit-rate-not-money':q=>{
  const t=ctx(q),p=q.prompt;
  if(/days does/.test(p)){const mt=t.match(/needs (?:(\d+) weeks? ?)?(?:and )?(?:(\d+) days? )?to make (\d+)/)!;return ((Number(mt[1]??0))*7+Number(mt[2]??0))/Number(mt[3])*nums(p)[0];}
  if(/length/.test(p)){const [a,total]=[nums(t)[0],nums(t)[1]];return total/a*nums(p)[0];}
  if(/pages/.test(p)){const [total,days]=nums(t);return total/days*nums(p)[0];}
  const [a,total]=nums(t);return total/a*nums(p)[0];
 },
 'p3-surplus-shortage':q=>{
  const sents=q.context!.filter(x=>/\d/.test(x)),plans:{per:number;rest:number}[]=[];
  for(const x of sents){const [per,r]=nums(x.replace(/\$/g,''));plans.push({per,rest:/short/.test(x)?-r:r});}
  const [p1,p2]=plans.slice(-2),out:number[]=[];
  for(let u=1;u<=500;u++){if(p1.per*u+p1.rest!==p2.per*u+p2.rest)continue;const T=p1.per*u+p1.rest;if(T<=0)continue;out.push(/How many (pupils|children)|price/.test(q.prompt)?u:T);}
  return only(out);
 },
 'p3-linked-shapes':q=>{
  const lines=q.context!.slice(1),syms=[...new Set(lines.join('').match(/[●▲■★◆]/g)!)];
  const asked=q.prompt.match(/value of (.+)\?/)![1];
  const fn=(e:string)=>{let z=e;syms.forEach((sy,i)=>{z=z.split(sy).join('abc'[i]);});return new Function('a','b','c',`return ${z.replace(/×/g,'*').replace(/−/g,'-')}`) as (...a:number[])=>number;};
  const eqs=lines.map(l=>{const [lhs,rhs]=l.split('=');return [fn(lhs),Number(rhs)] as [(...a:number[])=>number,number];}),target=fn(asked);
  const out:number[]=[];
  for(const a of range(1,20))for(const b of range(1,20))for(const c of range(1,20))if(eqs.every(([f,r])=>f(a,b,c)===r))out.push(target(a,b,c));
  return only(out);
 },
 'p3-overlap-groups':q=>{
  const t=q.context!,joined=t.join(' ');
  const nn=(i:number)=>nums(t[i])[0];
  const has=/in the class\./.test(joined);
  const A=nn(has?2:1),B=nn(has?3:2);
  if(/both clubs\?/.test(q.prompt))return A+B-nn(1);
  if(/in the class\?/.test(q.prompt))return A+B-nn(3);
  const total=nn(1),both=A+B-total;return (A-both)+(B-both);
 },
 'p3-true-false-tell':q=>{
  const stmt=q.prompt.match(/“(.+)”/)![1],clues=q.context!.slice(1);
  if(/^(Rope|Box|Pole)/.test(stmt)||/^(Rope|Box|Pole)/.test(clues[0]??'')){
   const LO=['shorter','lighter'],edges:[number,number][]=[];
   const ix=(s:string)=>'ABCD'.indexOf(s);
   for(const c of clues){const mt=c.match(/(?:Rope|Box|Pole) ([A-D]) is (\w+) than (?:Rope|Box|Pole) ([A-D])/)!;const x=ix(mt[1]),y=ix(mt[3]);edges.push(LO.includes(mt[2])?[x,y]:[y,x]);}
   const ok=perms([0,1,2,3]).filter(p=>edges.every(([lo,hi])=>p[lo]<p[hi]));
   let f:(p:number[])=>boolean;
   const two=stmt.match(/(?:Rope|Box|Pole) ([A-D]) is (\w+) than (?:Rope|Box|Pole) ([A-D])/),one=stmt.match(/(?:Rope|Box|Pole) ([A-D]) is the (\w+)/);
   if(two){const x=ix(two[1]),y=ix(two[3]);f=LO.includes(two[2])?p=>p[x]<p[y]:p=>p[x]>p[y];}
   else{const x=ix(one![1]);f=['shortest','lightest'].includes(one![2])?p=>p[x]===0:p=>p[x]===3;}
   const yes=ok.filter(f).length;return yes===ok.length?'True':yes===0?'False':'Not possible to tell';
  }
  const [L,U]=nums(q.context![0]),d=nums(q.context![1])[0],more=/more than/.test(stmt),T=nums(stmt)[0];
  const vals=range(0,300).filter(a=>a>L&&a<U).map(a=>a+d).map(b=>more?b>T:b<T);
  return vals.every(Boolean)?'True':vals.every(x=>!x)?'False':'Not possible to tell';
 },
 'p3-product-clue':q=>{
  const P=nums(q.context![0])[0];
  if(/consecutive/.test(q.context![0])){const r:number[][]=[];for(let a=1;a<=P;a++)if(a*(a+1)===P)r.push([a,a+1]);if(r.length!==1)throw Error('pairs');return duo(r[0][0],r[0][1]);}
  const k=MULT[ctx(q).match(/(twice|three times|four times)/)![1]],out:number[]=[];
  for(let x=1;x<=P;x++)if(x*k*x===P)out.push(/greater/.test(q.prompt)?k*x:x);
  return only(out);
 },
 'p3-product-sum-difference':q=>{
  const t=q.context!,[P,S]=[nums(t[0])[0],nums(t[1])[0]],diff=/difference/.test(t[1]),found:[number,number][]=[];
  for(let a=1;a<=P;a++)if(P%a===0){const b=P/a;if(a<b&&(diff?b-a===S:a+b===S))found.push([a,b]);}
  if(found.length!==1)throw Error('pairs');
  if(q.choices){const hit=q.choices.filter(c=>{const [a,b]=nums(c);return a*b===P&&(diff?Math.abs(a-b)===S:a+b===S);});return only(hit);}
  return duo(found[0][0],found[0][1]);
 },
 'p3-shortfall-receivers':q=>{
  const [H,k,sh]=nums(ctx(q)),out:number[]=[];
  for(let n=1;n<=400;n++)if(k*n-H===sh)out.push(n);
  return only(out);
 },
 'p3-score-with-deduction':q=>{
  const [Q,c,d,S]=nums(ctx(q)),out:number[]=[];
  for(let w=0;w<=Q;w++)if(c*(Q-w)-d*w===S)out.push(/wrongly/.test(q.prompt)?w:Q-w);
  return only(out);
 },
 'p3-pair-with-difference':q=>{
  const D=nums(q.prompt.replace(/\(a\)|\(b\)/g,''))[0];
  if(!q.choices){const list=nums(q.context![0]),r:[number,number][]=[];for(const a of list)for(const b of list)if(a-b===D)r.push([a,b]);if(r.length!==1)throw Error('pairs');return duo(r[0][0],r[0][1]);}
  const cards:Record<string,number>={};for(const mt of ctx(q).matchAll(/Card ([A-D]): (\d+)/g))cards[mt[1]]=Number(mt[2]);
  const hit=q.choices.filter(c=>{const [x,y]=c.split(' and ');return Math.abs(cards[x]-cards[y])===D;});
  return only(hit);
 },
 'p3-age-multiple':q=>{
  const t=ctx(q);
  if(/ago/.test(t)){const [y,c,k]=nums(t);return k*c+y;}
  const [c,k]=nums(t),y=nums(q.prompt)[0];
  if(/total/.test(q.prompt))return k*c+y+c+y;
  return k*c+y;
 },
 'p3-compare-products':q=>{
  const ev=(e:string)=>{const [a,b]=e.split(' × ').map(Number);return a*b;};
  if(q.choices){
   const ok=q.choices.filter(c=>{const mt=c.match(/^(\d+ × \d+) is (\d+) (more|less) than (\d+ × \d+)$/)!;const diff=ev(mt[1])-ev(mt[4]);return mt[3]==='more'?diff===Number(mt[2]):-diff===Number(mt[2]);});
   return only(ok);
  }
  if(/How much/.test(q.prompt)){const mt=q.prompt.match(/How much (more|less) is (\d+ × \d+) than (\d+ × \d+)\?/)!;const d=ev(mt[2])-ev(mt[3]);return mt[1]==='more'?d:-d;}
  const mt=ctx(q).match(/^(\d+ × \d+) is (\d+) more than (.+)\.$/)!,box=mt[3].replace(/\s/g,'');
  const k=Number(box.match(/\d+/)![0]),target=ev(mt[1])-Number(mt[2]);
  for(let x=1;x<=100;x++)if(x*k===target)return x;
  throw Error('box');
 },
 'p3-equal-top-up':q=>{
  const all=nums(ctx(q)),a=all[0],R=/packet/.test(ctx(q))?all[1]:all[2],k=all[all.length-1],out:number[]=[];
  for(let per=1;per<=500;per++){
   if(a*per!==R*k)continue;
   out.push(/packet/.test(q.prompt)?(a+R)*per:per);
  }
  return only(out);
 },
};
export default checks;
