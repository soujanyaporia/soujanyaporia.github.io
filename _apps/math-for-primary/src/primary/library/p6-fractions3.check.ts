import type {Check,Seen} from './check';
import {nums} from './check';

const g=(a:number,b:number):number=>b?g(b,a%b):Math.abs(a);
const show=(n:number,d:number)=>{const k=g(n,d)||1;return d/k===1?String(n/k):`${n/k}/${d/k}`;};
const mixedStr=(n:number,d:number)=>{const k=g(n,d)||1,a=n/k,b=d/k,w=Math.floor(a/b),r=a%b;return !r?String(w):w?`${w} ${r}/${b}`:`${r}/${b}`;};
const fr=(t:string)=>(t.match(/\d+\/\d+/g)??[]).map(x=>x.split('/').map(Number) as [number,number]);
const ints=(t:string)=>nums(t.replace(/\d+\/\d+/g,' '));
const text=(q:Seen)=>(q.context??[]).join(' ');
const near=(a:number,b:number)=>Math.abs(a-b)<1e-7;
const lcm=(a:number,b:number)=>a*b/g(a,b);
const whole=(x:number)=>near(x,Math.round(x));
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error(`${list.length} answers`);return list[0];};
const asFraction=(x:number,max=4000)=>{for(let d=1;d<=max;d++)if(whole(x*d))return show(Math.round(x*d),d);throw Error('no fraction');};
/** Fractions and percentages in order of reading. */
const shares=(t:string)=>(t.match(/\d+%|\d+\/\d+/g)??[]).map(x=>x.endsWith('%')?parseFloat(x)/100:Number(x.split('/')[0])/Number(x.split('/')[1]));
/** Quantities such as 5 3/4, 3/8 and 0.6 in order of reading. */
const quantities=(t:string)=>(t.match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?/g)??[]).map(x=>{const m=/^(\d+) (\d+)\/(\d+)$/.exec(x);if(m)return Number(m[1])+Number(m[2])/Number(m[3]);const h=x.split('/');return h.length===2?Number(h[0])/Number(h[1]):Number(x);});

const checks:Record<string,Check>={
 'p6-decimal-tenths-factors':q=>{const n=nums(q.prompt);
  if(/tenths/.test(q.prompt))return n[0]*n[1]/100;
  if(/÷/.test(q.prompt)){const [x,a,b]=n,hits:number[]=[];for(let k=1;k<=5000;k++)if(near(k*a*b,x))hits.push(k);return only(hits);}
  const [d,N]=n,hits:number[]=[];for(let k=1;k<=5000;k++)if(near(d*k,N))hits.push(k);return only(hits);},
 'p6-cuts-then-pieces':q=>{const t=text(q),[a,b]=fr(t).map(x=>x[0]/x[1]),[Lw,n1]=ints(t),dens=fr(t).map(x=>x[1]),D=dens.reduce(lcm,1);
  let rem=Lw*D-n1*a*D;
  if(/left/.test(q.prompt))return mixedStr(Math.round(rem),D);
  const piece=Math.round(b*D);let c=0;while(rem>=piece){rem-=piece;c++;}return c;},
 'p6-first-use-from-later':q=>{const t=text(q),[a,b]=fr(t)[0],[X,Y]=ints(t),W=(X+Y)/(1-a/b);
  return /total|in all/.test(q.prompt)?W-Y:W*a/b;},
 'p6-unchanged-group-total':q=>{const t=text(q);
  if(/marbles/.test(t)){const [c,d]=fr(t)[0],[W,R]=ints(t);let hit='';for(let F=W;F<=100000;F++)if(near(W*d,c*F)){hit=show(R,F);break;}return hit;}
  const [[p,qq],[r,s]]=fr(t),L=ints(t)[0],join=/joined/.test(t),hits:number[]=[];
  for(let T=qq;T<=3000;T+=qq){const boys=p*T/qq,girls=T-boys;
   if(join){if(near(boys*s,r*(T+L)))hits.push(T);}else if(near(girls*s,r*(T-L)))hits.push(T);}
  return only(hits);},
 'p6-shared-region-areas':q=>{const t=text(q),v=shares(t);
  if(/overlap/.test(q.prompt)){const R=1/v[0],S=1/v[1];return asFraction(1/(R+S-1));}
  if(v.length===3){const [A,B,C]=v.map(x=>1/x);return asFraction(A/(B+C));}
  const [a,b]=v.map(x=>1/x);return asFraction(a/b);},
 'p6-undo-wrong-operation':q=>{const [M,D,R]=nums(text(q)),times=/wanted to multiply/.test(text(q)),hits:number[]=[];
  for(let i=1;i<=1000000;i++){const N=i/100;if(times?near(N/D,R):near(N*D,R))hits.push(N);}
  const N=only(hits);return times?N*M:N/M;},
 'p6-cuts-for-equal-pieces':q=>{const [L,p]=quantities(text(q));let rem=L,cuts=0;while(rem>p+1e-9){rem-=p;cuts++;}if(Math.abs(rem-p)>1e-9)throw Error('not equal');return cuts;},
 'p6-pieces-from-equal-length':q=>{const t=text(q),[n]=ints(t),[a,b]=fr(t).map(x=>x[0]/x[1]),dens=fr(t).map(x=>x[1]),D=dens.reduce(lcm,1);
  let rem=Math.round(n*a*D);const piece=Math.round(b*D);let c=0;while(rem>=piece){rem-=piece;c++;}
  return /left over/.test(q.prompt)?show(rem,D):c;},
 'p6-category-share-used':q=>{const t=text(q),cols=/were (\w+) and the rest were (\w+)/.exec(t)!,[a,c,e]=fr(t).map(x=>x[0]/x[1]),third=/used were (\w+)/.exec(t)![1],asked=/of the (\w+) \w+ were used/.exec(q.prompt)![1];
  const share=(x:string)=>x===cols[1]?a:1-a,usedShare=(x:string)=>x===third?e:1-e;
  return asFraction(c*usedShare(asked)/share(asked));},
 'p6-equal-removals-fractions':q=>{const t=text(q),N=ints(t)[0],[[a,b],[c,d]]=fr(t),C=N*a/b,hits:number[]=[];
  for(let x=1;2*x<N;x++)if(near((C-x)*d,c*(N-2*x)))hits.push(x);
  const x=only(hits),kinds=/were (\w+) \w+ and the rest were (\w+)/.exec(t)!;
  if(/sell/.test(q.prompt))return x;
  return q.prompt.includes(kinds[1])?C-x:N-2*x;},
 'p6-ratio-boys-to-adults':q=>{const t=text(q),[[a,b]]=fr(t);let p:number,qq:number;
  if(/twice/.test(t)){p=2;qq=1;}else if(/(\d+) times/.test(t)){p=Number(/(\d+) times/.exec(t)![1]);qq=1;}else{const m=/(\d+) : (\d+)/.exec(t)!;p=Number(m[1]);qq=Number(m[2]);}
  const T=b*(p+qq)*5,adults=T*a/b,boys=(T-adults)*p/(p+qq),k=g(boys,adults);return `${boys/k} : ${adults/k}`;},
};
export default checks;
