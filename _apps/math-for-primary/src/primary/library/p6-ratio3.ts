import {define,type Maker,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {NAMES,gcd,lcm,num,two,type Slip,type Spec} from '../core/kit';

/** A ratio in its simplest form, written “a : b”. */
const rt=(...v:number[])=>{const g=v.reduce((a,b)=>gcd(a,b));return v.map(x=>x/g).join(' : ');};
const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
/** Multiple choice between ratios; spare wrong choices keep four on the screen. */
const ratio=(m:Maker,s:Spec,slips:Slip[],spare:string[]=[])=>{
 const parts=String(s.answer).split(' : ').map(Number),up=parts.map((x,i)=>i?x:x+1),down=parts.map((x,i)=>i===parts.length-1?x+1:x);
 return m.choose({...s,slips},[...slips.map(x=>x.value),...spare,[...parts].reverse().join(' : '),rt(...up),rt(...down),rt(...parts.map((x,i)=>x+i+1))]);
};
const times=(k:number)=>k===2?'twice':`${num(k)} times`;
/** Whole-number and fraction arithmetic by pairs [numerator, denominator]. */
type Fr=[number,number];
const fr=(n:number,d=1):Fr=>{const g=gcd(n,d)||1;return d<0?[-n/g,-d/g]:[n/g,d/g];};
const add=(a:Fr,b:Fr)=>fr(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a:Fr,b:Fr)=>fr(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),mul=(a:Fr,b:Fr)=>fr(a[0]*b[0],a[1]*b[1]),div=(a:Fr,b:Fr)=>fr(a[0]*b[1],a[1]*b[0]);
const show=(a:Fr)=>a[1]===1?String(a[0]):`${a[0]}/${a[1]}`;

/** Alice-and-Eve type: every set of numbers that fits, found once. */
interface Coupled {A:number;E:number;n1:number;d1:number;n2:number;d2:number;l1:number;l2:number;X:number;Y:number;Z:number;V:number}
let coupledCache:Coupled[]|null=null;
const coupled=():Coupled[]=>{
 if(coupledCache)return coupledCache;
 const fracs:[number,number][]=[[1,2],[1,3],[1,4],[2,3],[1,5]],L1:{A:number;n:number;d:number;l:number;X:number;Y:number}[]=[],byX=new Map<number,typeof L1>();
 for(const [n,d] of fracs)for(let A=d*6;A<=d*60&&A<=300;A+=d)for(let l=8;l<=40;l+=2){const X=A*(d-n)/d-l;if(X>=10){const o={A,n,d,l,X,Y:A*n/d};L1.push(o);if(!byX.has(X))byX.set(X,[]);byX.get(X)!.push(o);}}
 const out:Coupled[]=[],pairs:[number,number][]=[];
 for(let p=1;p<=9;p++)for(let q=1;q<=9;q++)if(p!==q&&gcd(p,q)===1)pairs.push([p,q]);
 for(const [n2,d2] of fracs)for(let E=d2*6;E<=d2*60&&E<=300;E+=d2)for(let l2=8;l2<=40;l2+=2){
  const Z=E*n2/d2,V=E*(d2-n2)/d2-l2;if(V<10)continue;
  for(const [p,q] of pairs){if((Z*p)%q)continue;const X=Z*p/q;for(const o of byX.get(X)??[]){
   if(o.Y===V||gcd(o.Y,V)*9<Math.max(o.Y,V)||o.Y/gcd(o.Y,V)>9||V/gcd(o.Y,V)>9)continue;
   const [r,s]=[o.Y/gcd(o.Y,V),V/gcd(o.Y,V)];
   const det=-q*r*(o.d-o.n)*(d2-n2)/(o.d*d2)+p*s*o.n*n2/(o.d*d2);
   if(Math.abs(det)<1e-9)continue;
   out.push({A:o.A,E,n1:o.n,d1:o.d,n2,d2,l1:o.l,l2,X:o.X,Y:o.Y,Z,V});}}
 }
 coupledCache=out;return out;
};
/** Rectangle-and-square overlaps whose two ratios are both small. */
interface Overlap {s:number;p:number;q:number;x:number;y:number}
let overlapCache:Overlap[]|null=null;
const overlaps=():Overlap[]=>{
 if(overlapCache)return overlapCache;
 const out:Overlap[]=[];
 for(let s=6;s<=16;s++)for(let p=4;p<=20;p++)for(let q=4;q<=20;q++)for(let x=2;x<=Math.min(s-1,p-1);x++)for(let y=2;y<=Math.min(s-1,q-1);y++){
  const R=p*q,S=s*s,O=x*y;if(R===S||O>=R||O>=S||R<=S/3||R>=S*3)continue;
  const g1=gcd(R,S),g2=gcd(R-O,S-O);if(R/g1>12||S/g1>12||(R-O)/g2>12||(S-O)/g2>12||(R-O)===(S-O))continue;
  out.push({s,p,q,x,y});
 }
 overlapCache=out;return out;
};

const PATTERNS:Pattern[]=[
 {id:'p6-ratio-transfer-composite',family:'ratio:F045',from:[55746],title:'Moving part of one kind between two baskets',objective:'Use what is left in one basket to find how many were moved, then use the new ratio in the other basket.',skillIds:['P6.S.RATIO.03','P6.S.RATIO.05'],
  make:m=>{
   const [one,other,noun,place]=m.r.pick([['pears','lemons','fruits','basket'],['red beads','blue beads','beads','box'],['apples','oranges','fruits','crate']]),[A,B]=m.r.pick([['A','B'],['P','Q']]),who=m.r.pick(NAMES),v=m.variant(2);
   const g=m.until(()=>{const a=m.r.int(1,7),b=m.r.int(1,7),[n,d]=m.r.pick([[1,2],[1,3],[1,4],[2,3],[1,5],[3,4]]),k=m.r.int(2,4),s=m.r.int(2,8),x=m.r.int(6,60),t=n*b*s,T=s*(a*d+(d-n)*b),c=gcd(k*x,x+t);
    return {a,b,n,d,k,s,x,t,T,p:k*x/c,q:(x+t)/c};},g=>g.a!==g.b&&gcd(g.a,g.b)===1&&g.k*g.q>g.p&&g.x%g.p===0&&g.p!==g.q&&g.p<=12&&g.q<=12&&g.T<=300);
   const {a,b,n,d,k,s,x,t,T,p,q}=g,unit=x/p,endB=(k+1)*x+t,firstAll=(a+b)*d*s+(k+1)*x,answer=v?firstAll:endB;
   return m.ask({ask:v?`How many ${noun} were there in the two ${place}${place==='box'?'es':'s'} at first?`:`How many ${noun} are in ${place} ${B} in the end?`,answer,unit:noun,
    context:[`In ${place} ${A}, the ratio of the number of ${one} to the number of ${other} was ${a} : ${b}. In ${place} ${B}, there were ${times(k)} as many ${one} as ${other}.`,`${who} moved ${n}/${d} of the ${other} in ${place} ${A} to ${place} ${B}. Then ${place} ${A} had ${T} ${noun}, and the ratio of ${one} to ${other} in ${place} ${B} was ${p} : ${q}.`],
    clue:`First find how many ${other} were moved from ${place} ${A}. Then look at ${place} ${B}, where the number of ${one} did not change.`,
    start:`Cut each part of ${place} ${A} into ${d} smaller parts, so ${n}/${d} of the ${other} is a whole number of small parts.`,
    steps:[[`In ${place} ${A}, ${one} are ${a*d} small parts and ${other} are ${b*d} small parts. ${n*b} small parts of ${other} were moved, so ${(d-n)*b} small parts of ${other} are left.`,`${a*d} + ${(d-n)*b} = ${a*d+(d-n)*b} small parts`],
     [`These small parts make ${T} ${noun}, so find one small part.`,`${T} ÷ ${a*d+(d-n)*b} = ${s}`],
     [`Find the number of ${other} moved.`,`${n*b} × ${s} = ${t}`],
     [`In ${place} ${B}, the ${one} did not change. At the end the ratio is ${p} : ${q}. At first there were ${times(k)} as many ${one} as ${other}, so write both parts ${k} times as big: ${k*p} : ${k*q}. Then the ${other} at first were ${p} units.`,`${k*q} units − ${p} units = ${k*q-p} units`],
     [`The ${other} moved in are ${k*q-p} units.`,`${k*q-p} units = ${t}, so 1 unit = ${t} ÷ ${k*q-p} = ${num(t/(k*q-p))}`],
     ...(v?[[`In ${place} ${B} at first the ${other} are ${p} units and the ${one} are ${k*p} units.`,`${(k+1)*p} units = ${(k+1)*p} × ${num(unit)} = ${(k+1)*x}`],[`Add the ${noun} in ${place} ${A} at first.`,`${(a+b)*d} × ${s} = ${(a+b)*d*s}`],[`Add both.`,`${(a+b)*d*s} + ${(k+1)*x} = ${firstAll}`]] as [string,string][]:
      [[`At the end, ${place} ${B} has ${k*p} + ${k*q} units.`,`${k*(p+q)} units = ${k*(p+q)} × ${num(unit)} = ${endB}`]] as [string,string][])],
    slips:v?[{value:(k+1)*x,slip:`only ${place} ${B} was counted`,say:`That counts only ${place} ${B} at first. The question is about both.`},{value:(a+b)*d*s,slip:`only ${place} ${A} was counted`,say:`That counts only ${place} ${A} at first. The question is about both.`}]:[{value:(k+1)*x,slip:`${place} ${B} was counted before the ${other} were moved in`,say:`That is the total in ${place} ${B} before anything was moved in. Add the ${other} that were moved.`},{value:T,slip:`the number in ${place} ${A} was given`,say:`That is the number left in ${place} ${A}. The question is about ${place} ${B}.`}]});
  }},
 {id:'p6-ratio-capacity-remaining',family:'ratio:F048',from:[45842],title:'Beads for the items still to be made',objective:'Change necklaces into bracelets that need the same beads, find the beads for one bracelet, and use it for the items still to be made.',skillIds:['P6.S.RATIO.03','P6.S.RATIO.01'],
  make:m=>{
   const [who]=two(m.r),e=m.r.int(2,4),s=m.r.int(3,12),c=m.r.int(3,9),d=m.r.int(4,14),Q=c+m.r.int(3,9),P=d+m.r.int(4,14),W=s*(e*c+d),left=s*(e*(Q-c)+(P-d)),equiv=e*c;
   return m.pair({ask:`(a) How many bracelets can be made with the beads used for the ${c} necklaces? (b) How many more beads does ${who} need to make the bracelets and necklaces still to be made?`,
    context:[`${who} makes bracelets and necklaces. A necklace uses ${times(e)} as many beads as a bracelet.`,`So far ${who} has made ${c} necklaces and ${d} bracelets, using ${num(W)} beads. ${who} plans to make ${Q} necklaces and ${P} bracelets altogether.`],
    clue:'Change necklaces into bracelets that use the same number of beads, then find the beads for one bracelet.',start:`One necklace uses the beads of ${e} bracelets. Change the ${c} necklaces into bracelets.`,
    steps:[[`(a) Each necklace uses the beads of ${e} bracelets.`,`${c} × ${e} = ${equiv} bracelets`],[`The items made so far are worth ${equiv} + ${d} bracelets.`,`${equiv} + ${d} = ${equiv+d} bracelets`],[`Find the beads for one bracelet.`,`${num(W)} ÷ ${equiv+d} = ${s}`],
     [`Still to make: ${Q-c} necklaces and ${P-d} bracelets. Change the necklaces into bracelets.`,`${Q-c} × ${e} + ${P-d} = ${e*(Q-c)+(P-d)} bracelets`],[`(b) Find the beads for these bracelets.`,`${e*(Q-c)+(P-d)} × ${s} = ${num(left)}`]]},
    [equiv,left],['(a) Bracelets','(b) Beads needed']);
  }},
 {id:'p6-ratio-left-and-spent',family:'ratio:F040',from:[55882],title:'Money left and money spent by two people',objective:'Turn each person’s left-to-spent link into a fraction of their money, then use the total and the total left.',skillIds:['P6.S.RATIO.05','P6.S.RATIO.03'],
  make:m=>{
   const [A,B]=two(m.r),m1=m.r.int(2,5),m2=m.r.int(2,5),v=m.variant(2),step=lcm(m1+1,m2+1),D=step*m.r.int(2,Math.max(3,Math.floor(900/step))),C=(m1+1)*m.r.int(15,90),T=C+D,L=C*m1/(m1+1)+D/(m2+1);
   const askD=v===0;
   const X=fr(T*m1,m1+1),Lf:Fr=[L,1],gap=sub(X,Lf),rate=sub(fr(m1,m1+1),fr(1,m2+1)),got=div(gap,rate);
   return m.ask({ask:`How much money did ${askD?B:A} take to the fair?`,answer:askD?D:C,unit:'dollars',
    context:[`${A} and ${B} took $${num(T)} altogether to a fair. At the end, the money ${A} had left was ${times(m1)} the money ${A} spent. The money ${B} spent was ${times(m2)} the money ${B} had left.`,`Together they had $${num(L)} left.`],
    clue:'Write the money each person has left as a fraction of the money that person took.',
    start:`${A} kept ${m1} out of every ${m1+1} dollars. ${B} kept 1 out of every ${m2+1} dollars.`,
    steps:[[`${A} had left ${m1}/${m1+1} of the money taken. ${B} had left 1/${m2+1} of the money taken.`],
     [`Suppose all $${num(T)} was ${A}’s. The money left would be`,`${m1}/${m1+1} × ${num(T)} = ${show(X)}`],
     [`The real money left is less. Find how much less.`,`${show(X)} − ${num(L)} = ${show(gap)}`],
     [`Each dollar that was ${B}’s instead of ${A}’s lowers the money left by`,`${m1}/${m1+1} − 1/${m2+1} = ${show(rate)}`],
     [`Find ${B}’s money.`,`${show(gap)} ÷ ${show(rate)} = ${show(got)}`],
     ...(askD?[]:[[`Take ${B}’s money away from the total to find ${A}’s money.`,`${num(T)} − ${num(D)} = ${num(C)}`] as [string,string]])],
    slips:[{value:askD?C:D,slip:`the other person’s money was given`,say:`That is the other person’s money. Check which person the question asks about.`},{value:L,slip:'the money left was given as the answer',say:'That is the total money left. The question asks for the money that was taken to the fair.'}]});
  }},
 {id:'p6-ratio-coupled-gifts-losses',family:'ratio:F041',from:[86428],title:'Gifts and losses between two collectors',objective:'Follow what each person keeps, gives and loses, then use both final ratios to find how many were bought.',skillIds:['P6.S.RATIO.03','P6.S.RATIO.05'],
  make:m=>{
   const list=coupled(),pick=list[m.r.int(0,list.length-1)],[A,B]=two(m.r),[it1,it2]=m.r.pick([['beads','stamps'],['marbles','cards'],['stickers','coins']]),{n1,d1,n2,d2,l1,l2,X,Y,Z,V}=pick,g1=gcd(X,Z),g2=gcd(Y,V),p=X/g1,q=Z/g1,r=Y/g2,s=V/g2,askA=m.variant(2)===0;
   const c1=fr(n1,d1-n1),c2=fr(d2-n2,n2),coef=sub(mul(fr(r),mul(c2,fr(q))),mul(fr(s),mul(c1,fr(p)))),rhs=add(mul(fr(s),mul(c1,fr(l1))),fr(r*l2)),u=div(rhs,coef);
   const answer=askA?pick.A:pick.E,rel=(c:Fr,of:string)=>c[1]===1?(c[0]===1?`as many as ${of}`:`${c[0]} times as many as ${of}`):`${show(c)} of ${of}`,lead=(c:Fr,e:string)=>c[0]===1&&c[1]===1?e:`${show(c)} × ${e}`;
   const mdiv=(a:number,b:number)=>b===1?`× ${a}`:`× ${a} ÷ ${b}`,e1=`(${p} ${p===1?'unit':'units'} + ${l1})`,e2=`${q} ${q===1?'unit':'units'}`;
   return m.ask({ask:askA?`How many ${it1} did ${A} buy?`:`How many ${it2} did ${B} buy?`,answer,unit:askA?it1:it2,
    context:[`${A} bought some ${it1} and gave ${n1}/${d1} of them to ${B}. ${B} bought some ${it2} and gave ${n2}/${d2} of them to ${A}.`,`Then ${A} lost ${l1} ${it1} and ${B} lost ${l2} ${it2}. After that, the numbers of ${it1} and ${it2} that ${A} had were in the ratio ${p} : ${q}, and the numbers of ${it1} and ${it2} that ${B} had were in the ratio ${r} : ${s}.`],
    clue:`Use 1 unit for ${A}’s ${it2} in the end. Then write what ${B} has in units, using the gifts and the losses.`,
    start:`At the end, ${A} has ${p} units of ${it1} and ${q} units of ${it2}.`,
    steps:[[`At the end, ${A} has ${p} units of ${it1} and ${q} units of ${it2}.`],
     [`Before losing ${l1} ${it1}, ${A} had ${p} ${p===1?'unit':'units'} + ${l1}. This is ${d1-n1}/${d1} of what ${A} bought. ${B} got ${n1}/${d1}, which is ${rel(c1,`what ${A} kept`)}. So ${B}’s ${it1}:`,lead(c1,e1)],
     [`${A}’s ${e2} of ${it2} ${q===1?'is':'are'} ${n2}/${d2} of what ${B} bought. ${B} kept ${rel(c2,`what ${A} got`)}, then lost ${l2}. So ${B}’s ${it2}:`,`${lead(c2,e2)} − ${l2}`],
     [`${B}’s ${it1} and ${it2} are in the ratio ${r} : ${s}, so ${s} × (${it1}) = ${r} × (${it2}).`,`${s} × ${lead(c1,e1)} = ${r} × (${lead(c2,e2)} − ${l2})`],
     [`Collect the units on one side and the numbers on the other.`,`(${show(mul(fr(r),mul(c2,fr(q))))} − ${show(mul(fr(s),mul(c1,fr(p))))}) units = ${show(mul(fr(s),mul(c1,fr(l1))))} + ${r*l2}`],
     [`Find 1 unit.`,coef[0]===1&&coef[1]===1?`1 unit = ${show(rhs)}`:`${show(coef)} units = ${show(rhs)}, so 1 unit = ${show(u)}`],
     askA?[`${A} kept ${d1-n1}/${d1} of the ${it1} bought. Find ${A}’s ${it1} before the loss, then what ${A} bought.`,`(${p===1?'':`${p} × `}${show(u)} + ${l1}) ${mdiv(d1,d1-n1)} = ${pick.A}`]:[`${A}’s ${it2} are ${n2}/${d2} of what ${B} bought.`,`${q===1?'':`${q} × `}${show(u)} ${mdiv(d2,n2)} = ${pick.E}`]],
    slips:[{value:askA?pick.E:pick.A,slip:'the other collector’s total was given',say:'That is the other collection. Read which collector and which kind the question asks about.'},{value:askA?X+l1:Z,slip:'a number from the middle of the working was given',say:'That is an amount after a gift or a loss. Go back to what was bought at the start.'}]});
  }},
 {id:'p6-ratio-shaded-subdivision',family:'ratio:F055',from:[732],title:'Ratio of shaded to unshaded in a split square',objective:'Add the shaded fractions of a square that is split into two halves with different equal parts, then write the ratio of shaded to unshaded.',skillIds:['P6.S.RATIO.05','P6.S.RATIO.01'],
  make:m=>{
   const v=m.variant(2),S=12;
   const g=m.until(()=>{const a=m.r.int(2,6),b=m.r.int(2,6),s1=m.r.int(1,a),s2=m.r.int(1,b);return {a,b,s1,s2};},g=>g.a!==g.b&&g.s1<=g.a&&g.s2<=g.b&&(g.s1*g.b+g.s2*g.a)*2!==2*g.a*g.b&&g.s1*g.b+g.s2*g.a<2*g.a*g.b&&g.s1<g.a+g.b);
   const {a,b}=g,pick=(n:number,k:number)=>{const idx=[...Array(n).keys()];m.r.shuffle(idx);return new Set(idx.slice(0,k));},top=pick(a,g.s1),bottom=pick(b,g.s2);
   const items:FigureItem[]=[];
   const cell=(first:boolean,i:number,n:number):Pt[]=>{
    const along=S/n,across=S/2;
    return v===0?rect(i*along,first?across:0,along,across):rect(first?0:across,i*along,across,along);};
   for(let i=0;i<a;i++)items.push({k:'poly',p:cell(true,i,a),fill:top.has(i)?'shade':'none'});
   for(let i=0;i<b;i++)items.push({k:'poly',p:cell(false,i,b),fill:bottom.has(i)?'shade':'none'});
   const num_=g.s1*b+g.s2*a,den=2*a*b,sh=rt(num_,den-num_),half=v===0?['top','bottom']:['left','right'];
   return ratio(m,{ask:'What is the ratio of the shaded area to the unshaded area of the square? Give the simplest form.',answer:sh,
    context:[`A square is split into two equal halves. The ${half[0]} half is divided into ${a} equal parts and the ${half[1]} half is divided into ${b} equal parts. Some of the parts are shaded.`],
    picture:figure(`A square split into a ${half[0]} half and a ${half[1]} half. The ${half[0]} half has ${a} equal parts, of which ${g.s1} ${g.s1===1?'is':'are'} shaded. The ${half[1]} half has ${b} equal parts, of which ${g.s2} ${g.s2===1?'is':'are'} shaded.`,items),
    clue:'Find the fraction of the whole square that each shaded part is, add them, then find the fraction that is not shaded.',
    start:`One part of the ${half[0]} half is 1/${a} of a half, which is 1/${2*a} of the square. One part of the ${half[1]} half is 1/${2*b} of the square.`,
    steps:[[`Each ${half[0]} part is 1/${2*a} of the square. ${g.s1} ${g.s1===1?'is':'are'} shaded.`,`${g.s1}/${2*a}`],[`Each ${half[1]} part is 1/${2*b} of the square. ${g.s2} ${g.s2===1?'is':'are'} shaded.`,`${g.s2}/${2*b}`],[`Add. Use the common denominator ${den}.`,`${g.s1*b}/${den} + ${g.s2*a}/${den} = ${num_}/${den}`],[`The unshaded part is what is left.`,`${den-num_}/${den}`],[`Write the ratio of shaded to unshaded${sh===`${num_} : ${den-num_}`?'. It is already in its simplest form.':' and simplify.'}`,sh===`${num_} : ${den-num_}`?sh:`${num_} : ${den-num_} = ${sh}`]]},
    [say(rt(num_,den),'the whole square was used','That compares the shaded part with the whole square. The question asks for shaded to unshaded.'),say(rt(g.s1+g.s2,a+b-g.s1-g.s2),'every part was treated as the same size','The parts in the two halves are not the same size. Change them to fractions of the whole square first.')]);
  }},
 {id:'p6-ratio-feasible-total',family:'ratio:F015',from:[11394],title:'Which total could it be?',objective:'Find which totals are possible when boys and girls in two groups must be whole numbers.',skillIds:['P6.S.RATIO.01','P6.S.RATIO.03'],
  make:m=>{
   const girls=m.variant(2)===1;
   const g=m.until(()=>{const a=m.r.int(1,6),b=m.r.int(1,6),c=m.r.int(1,6),d=m.r.int(1,6),k=m.r.int(2,4);
    const S=a+b,T=c+d,L=lcm(S,T/gcd(T,k)),first=girls?b:a,second=girls?d:c,B0=L*first/S+k*L*second/T;return {a,b,c,d,k,S,T,L,B0,B1:L*first/S,B2:k*L*second/T};},
    g=>g.a!==g.b&&g.c!==g.d&&gcd(g.a,g.b)===1&&gcd(g.c,g.d)===1&&g.B0>=6&&g.B0<=24&&g.L<=40);
   const {a,b,c,d,k,S,T,L,B0}=g,word=girls?'girls':'boys',j=m.r.int(2,5),right=B0*j;
   const wrong=m.until(()=>{const o=new Set<number>();for(let i=0;i<30&&o.size<3;i++){const x=m.r.int(B0,5*B0+B0);if(x%B0!==0)o.add(x);}return [...o];},w=>w.length===3);
   return m.choose({ask:`Which of these could be the total number of ${word} in both groups?`,answer:right,
    context:[`There are ${times(k)} as many pupils in Group B as in Group A. In Group A, the ratio of boys to girls is ${a} : ${b}. In Group B, the ratio of boys to girls is ${c} : ${d}.`],
    clue:'The number of boys and of girls in each group must be a whole number, so each group size must be a multiple of the number of parts.',
    start:`Group A has ${S} parts in its ratio, so its size is a multiple of ${S}.`,
    steps:[[`Group A must be a multiple of ${S}. Group B is ${times(k)} as big, and must be a multiple of ${T}.`],[`The smallest Group A that works is ${L} pupils. Then Group B has ${k*L} pupils.`,`Group A can be ${L}, ${2*L}, ${3*L}, …`],[`Find the ${word} in the smallest case.`,`${girls?b:a}/${S} × ${L} = ${g.B1}, ${girls?d:c}/${T} × ${k*L} = ${g.B2}, ${g.B1} + ${g.B2} = ${B0}`],[`Every other possible total is a multiple of ${B0}. Pick the multiple in the list.`,`${right} = ${j} × ${B0}`]],
    slips:[]},wrong);
  }},
 {id:'p6-ratio-overlap-from-unshaded',family:'ratio:F054',from:[17098],title:'Shaded overlap of a rectangle and a square',objective:'Use the difference between the two shapes to find one unit of the unshaded ratio, then take the unshaded square from the whole square.',skillIds:['P6.S.RATIO.01','P6.S.RATIO.03'],
  make:m=>{
   const list=overlaps(),o=list[m.r.int(0,list.length-1)],{s,p,q,x,y}=o,R=p*q,S=s*s,O=x*y,g1=gcd(R,S),g2=gcd(R-O,S-O),r1=R/g1,r2=S/g1,u1=(R-O)/g2,u2=(S-O)/g2;
   const sx=p-x,sy=q-y,items:FigureItem[]=[{k:'poly',p:rect(0,0,p,q),fill:'none'},{k:'poly',p:rect(sx,sy,s,s),fill:'none'},{k:'poly',p:rect(sx,sy,x,y),fill:'shade'},{k:'poly',p:rect(sx,sy,x,y),fill:'shade'},{k:'side',a:[sx,sy+s],b:[sx+s,sy+s],t:`${s} cm`,bar:true}];
   items.splice(3,1);
   const diff=Math.abs(R-S),du=Math.abs(u1-u2),unit=diff/du;
   return m.ask({ask:'What is the area of the shaded part?',answer:O,unit:'cm²',
    context:[`The figure is made up of a rectangle and a square that overlap. The overlap is shaded. The side of the square is ${s} cm.`,`The ratio of the area of the rectangle to the area of the square is ${r1} : ${r2}. The ratio of the unshaded area of the rectangle to the unshaded area of the square is ${u1} : ${u2}.`],
    picture:figure(`A rectangle and a square that overlap. The overlap is shaded. The side of the square is ${s} cm.`,items),
    clue:'The shaded part is taken away from each shape, so the difference between the unshaded parts is the same as the difference between the whole shapes.',
    start:`Find the area of the square. Then use the first ratio to find the area of the rectangle.`,
    steps:[['Find the area of the square.',`${s} × ${s} = ${S} cm²`],['Use the first ratio to find the area of the rectangle.',`${S} ÷ ${r2} × ${r1} = ${num(R)} cm²`],['The difference between the two whole shapes is also the difference between the two unshaded parts.',`${Math.max(R,S)} − ${Math.min(R,S)} = ${diff} cm²`],[`This is ${du} units of the second ratio (${Math.max(u1,u2)} − ${Math.min(u1,u2)}). Find 1 unit.`,`${diff} ÷ ${du} = ${num(unit)} cm²`],[`The unshaded part of the square is ${u2} units.`,`${u2} × ${num(unit)} = ${num(S-O)} cm²`],['Take it away from the whole square.',`${S} − ${num(S-O)} = ${O} cm²`]],
    slips:[{value:S-O,slip:'the unshaded part of the square was given',say:'That is the unshaded part of the square. The shaded part is what is taken away from the whole square.'},{value:R-S,slip:'the difference of the whole shapes was given',say:'That is the difference between the whole shapes. Divide it by the difference in the ratio to find one unit first.'}]});
  }},
 {id:'p6-ratio-aligned-strips',family:'ratio:F058',from:[45837],title:'Two strips with marks that line up',objective:'Compare the equal parts of two strips between the marks that line up, then find the length of the other strip.',skillIds:['P6.S.RATIO.01','P6.S.RATIO.04'],
  make:m=>{
   const g=m.until(()=>{const a=m.r.int(4,9),b=m.r.int(4,9),k=m.r.int(1,4),kk=m.r.int(1,4),i1=m.r.int(0,a-k),j1=m.r.int(0,b-kk),mult=m.r.int(1,3),gl=lcm(k,kk)*mult;
    return {a,b,k,kk,i1,j1,t:gl/k,w:gl/kk,gl};},g=>g.k!==g.kk&&g.a*g.t<=90&&g.b*g.w<=90&&g.a*g.t!==g.b*g.w&&g.i1+g.k<=g.a&&g.j1+g.kk<=g.b&&!(g.i1===0&&g.i1+g.k===g.a)&&!(g.j1===0&&g.j1+g.kk===g.b));
   const {a,b,k,kk,i1,j1,t,w,gl}=g,L=a*t,M=b*w,[P,Q]=m.r.pick([['P','Q'],['X','Y']]),x1=i1*t,x2=(i1+k)*t,off=x1-j1*w,items:FigureItem[]=[];
   items.push({k:'poly',p:rect(0,3,L,1),fill:'a'},{k:'poly',p:rect(off,0,M,1),fill:'b'});
   for(let i=0;i<=a;i++)items.push({k:'line',p:[[i*t,3],[i*t,4]],thin:true});
   for(let j=0;j<=b;j++)items.push({k:'line',p:[[off+j*w,0],[off+j*w,1]],thin:true});
   items.push({k:'line',p:[[x1,1],[x1,3]],dash:true},{k:'line',p:[[x2,1],[x2,3]],dash:true},{k:'text',at:[-L*0.02,3.5],t:P,dx:-14},{k:'text',at:[off-M*0.02,0.5],t:Q,dx:-14},{k:'side',a:[0,4],b:[L,4],t:`${L} cm`,bar:true});
   return m.ask({ask:`How long is strip ${Q}?`,answer:M,unit:'cm',
    context:[`Strip ${P} is ${L} cm long. It is divided into equal parts. Strip ${Q} is also divided into equal parts. The strips are placed one above the other. The dashed lines join marks that are exactly above each other.`],
    picture:figure(`Strip ${P} is ${L} cm long and has ${a} equal parts. Strip ${Q} has ${b} equal parts. Two dashed lines join marks that are above each other. Between the dashed lines, strip ${P} has ${k} equal ${k===1?'part':'parts'} and strip ${Q} has ${kk} equal ${kk===1?'part':'parts'}.`,items),
    clue:'The distance between the dashed lines is the same on both strips. Find it on the strip whose length you know, then share it among the parts of the other strip.',
    start:`Strip ${P} has ${a} equal parts in ${L} cm. Find the length of one part.`,
    steps:[[`Find the length of one part of strip ${P}.`,`${L} ÷ ${a} = ${t} cm`],[`The dashed lines are ${k} ${k===1?'part':'parts'} of strip ${P} apart.`,`${k} × ${t} = ${gl} cm`],[`On strip ${Q} the same ${gl} cm is ${kk} ${kk===1?'part':'parts'}. Find one part of strip ${Q}.`,`${gl} ÷ ${kk} = ${w} cm`],[`Strip ${Q} has ${b} equal parts.`,`${b} × ${w} = ${M} cm`]],
    slips:[{value:gl,slip:'the distance between the dashed lines was given',say:`That is the distance between the dashed lines. It is only part of strip ${Q}.`},{value:b*t,slip:'the parts of strip P were used for strip Q',say:`The parts of the two strips are not the same length. Find one part of strip ${Q} from the dashed lines.`}]});
  }},
 {id:'p6-ratio-notes-spent-left',family:'ratio:F043',from:[85377],title:'Five-dollar and ten-dollar notes after a purchase',objective:'Find how many notes were used from the price, then use the ratio of the notes left to work out how many there were at first.',skillIds:['P6.S.RATIO.01','P6.S.RATIO.03'],
  make:m=>{
   const who=m.r.pick(['Mr Lim','Mrs Tan','Mr Gupta','Mrs Lee']),thing=m.r.pick(['a bicycle','a camera','a tablet','a guitar']);
   const g=m.until(()=>{const k=m.r.int(2,4),a=m.r.int(2,3),u=m.r.int(2,9),f=m.r.int(a*u+1,40),five=f-a*u,ten=k*f-u,c=gcd(five,ten);return {k,a,u,f,five,ten,p:five/c,q:ten/c};},g=>g.ten>0&&g.five>0&&g.p<g.q&&g.q<=9&&g.q-g.p*g.k>0&&5*g.five+10*g.ten<=900);
   const {k,a,u,f,five,ten,p,q}=g,price=(10+5*a)*u,money=5*five+10*ten;
   return m.pair({ask:`(a) How many $5 notes did ${who} have at first? (b) How much money did ${who} have left after paying?`,
    context:[`${who} had ${times(k)} as many $10 notes as $5 notes at first. ${who} used ${times(a)} as many $5 notes as $10 notes to pay for ${thing} that cost $${num(price)}.`,`Then the number of $5 notes left was ${p}/${q} of the number of $10 notes left.`],
    clue:'Find how many notes were used from the price. Then write how many of each kind were left, in units.',
    start:`The notes used were $10 notes and $5 notes. For every $10 note used, ${a} $5 notes were used. Find the value of one such group.`,
    steps:[[`One $10 note with ${a} $5 notes is worth`,`10 + ${a} × 5 = $${10+5*a}`],[`Find the number of groups used.`,`${price} ÷ ${10+5*a} = ${u}`],[`So ${u} $10 notes and ${a*u} $5 notes were used.`],
     [`At first, $5 notes were 1 unit and $10 notes were ${k} units. In the end, the $5 notes left are ${p} parts and the $10 notes left are ${q} parts.`],
     [`Compare the notes. Write the left notes in units: $5 notes left = 1 unit − ${a*u}, $10 notes left = ${k} units − ${u}. Take the ratio ${p} : ${q}.`,`${q} × (1 unit − ${a*u}) = ${p} × (${k} units − ${u})`],
     [`Collect the units and the numbers.`,`(${q} − ${p*k}) units = ${q*a*u} − ${p*u} = ${q*a*u-p*u}, so 1 unit = ${f}`],
     [`(a) The $5 notes at first.`,`${f}`],[`(b) Notes left: $5 notes ${f} − ${a*u} = ${five}, $10 notes ${k} × ${f} − ${u} = ${ten}. Money left:`,`${five} × 5 + ${ten} × 10 = $${num(money)}`]]},
    [f,money],['(a) $5 notes at first','(b) Money left ($)']);
  }},
 {id:'p6-ratio-false-statement',family:'ratio:F006',from:[89443],title:'Which ratio statement is not true?',objective:'Simplify each ratio statement and find the one that is not true.',skillIds:['P6.S.RATIO.02','P6.S.RATIO.01'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const mk=(ok:boolean)=>{const [a,b]=m.until(()=>[m.r.int(1,12),m.r.int(1,12)],([a,b])=>a!==b&&gcd(a,b)===1),f=m.r.int(2,6);let c=a*f,d=b*f;if(!ok){if(m.r.int(0,1))d+=m.r.pick([-1,1]);else c+=m.r.pick([-1,1]);}return m.r.int(0,1)?`${c} : ${d} = ${a} : ${b}`:`${a} : ${b} = ${c} : ${d}`;};
    const list=m.until(()=>[mk(true),mk(true),mk(true),mk(false)],l=>new Set(l).size===4&&l.every(s=>{const n=s.match(/\d+/g)!.map(Number);return n.every(x=>x>0);}));
    return m.choose({ask:'Which one of these statements is not true?',answer:list[3],clue:'Simplify the ratio on each side of every statement and see which pair is not equal.',start:'Take the first statement. Divide both numbers on each side by the biggest number that goes into both.',
     steps:[['Simplify the ratios on both sides of each statement.'],['Three of the statements have the same simplest form on both sides. One does not. It is the one that is not true.',list[3]]]},list.slice(0,3));
   }
   const units=m.r.pick([{big:'m',small:'cm',f:100,vals:[20,25,40,50,75,150]},{big:'kg',small:'g',f:1000,vals:[200,250,400,500,750,1500]},{big:'h',small:'min',f:60,vals:[10,15,20,30,45,90]},{big:'ℓ',small:'mℓ',f:1000,vals:[200,250,400,500,750,1500]}]);
   const mk=(ok:boolean)=>{const bigN=m.r.int(1,5),smallV=m.r.pick(units.vals),g=gcd(bigN*units.f,smallV),a=bigN*units.f/g,b=smallV/g;let x=a,y=b;if(!ok){if(m.r.int(0,1))x+=m.r.pick([-1,1]);else y+=m.r.pick([-1,1]);}return {s:`${bigN} ${units.big} to ${smallV} ${units.small} is ${x} : ${y}`,a,b,x,y};};
   const list=m.until(()=>[mk(true),mk(true),mk(true),mk(false)],l=>new Set(l.map(i=>i.s)).size===4&&l[3].x>0&&l[3].y>0&&l[3].x*l[3].b!==l[3].y*l[3].a);
   return m.choose({ask:'Which one of these statements is not true?',answer:list[3].s,clue:'Change both amounts to the same unit before you write the ratio.',start:`Change the larger unit into ${units.small}: 1 ${units.big} = ${num(units.f)} ${units.small}.`,
    steps:[[`Change each larger amount to ${units.small}, write the ratio and simplify.`],['Three of the statements are true. One is not. It is the one that is not true.',list[3].s]]},list.slice(0,3).map(i=>i.s));
  }},
 {id:'p6-ratio-reverse-two-stages',family:'ratio:F044',from:[89473],title:'Work back through selling and buying',objective:'Use the equal numbers at the end to find the units after the first stage, then work back to the start.',skillIds:['P6.S.RATIO.01','P6.S.RATIO.03'],
  make:m=>{
   const [one,other,place]=m.r.pick([['oranges','apples','fruit stall'],['red pens','blue pens','shop'],['pears','plums','market stall']]),askOther=m.variant(2)===1;
   const g=m.until(()=>{const a=m.r.int(2,9),b=m.r.int(2,9),[n,d]=m.r.pick([[1,2],[1,3],[1,4],[1,5],[2,5]]),u=m.r.int(5,60)*d/gcd(d,a*(d-n)),p=m.r.int(2,12),q=m.r.int(2,12),O=a*u,O1=O*(d-n)/d;
    return {a,b,n,d,u,p,q,O,O1,w:O1/p,A1:O1/p*q,mm:m.r.int(2,12)*10};},
    g=>g.a!==g.b&&gcd(g.a,g.b)===1&&g.p!==g.q&&gcd(g.p,g.q)===1&&Number.isInteger(g.O1)&&Number.isInteger(g.w)&&g.A1<g.b*g.u&&g.O<=500&&g.b*g.u<=500&&g.mm+(g.p-g.q)*g.w>0&&(g.mm+(g.p-g.q)*g.w)<=400&&g.O1>g.A1*0.2);
   const {a,b,n,d,u,p,q,O,O1,w,mm}=g,nn=mm+(p-q)*w,diff=Math.abs(p-q),gap=Math.abs(nn-mm),answer=askOther?b*u:a*u;
   const moreOne=p>q;
   return m.ask({ask:`How many ${askOther?other:one} were there at first?`,answer,
    context:[`At first, the ratio of the number of ${one} to the number of ${other} at a ${place} was ${a} : ${b}. In the morning, ${n}/${d} of the ${one} and some of the ${other} were sold. Then the ratio of the number of ${one} to the number of ${other} was ${p} : ${q}.`,`In the afternoon, the seller bought ${mm} more ${one} and ${nn} more ${other}. In the end, the number of ${one} was the same as the number of ${other}.`],
    clue:`The ${one} and ${other} are equal in the end, so the difference after the morning is made up by what was bought. Use it to find one unit, then undo the morning.`,
    start:`After the morning, the ${one} are ${p} units and the ${other} are ${q} units. The seller then bought ${mm} ${one} and ${nn} ${other}.`,
    steps:[[`Equal in the end: ${p} units + ${mm} = ${q} units + ${nn}.`],[`The difference between the units is the same as the difference between the amounts bought.`,`${Math.max(mm,nn)} − ${Math.min(mm,nn)} = ${gap}`],[`That difference is ${diff} units.`,`${moreOne?`${p} − ${q}`:`${q} − ${p}`} = ${diff}, so ${diff} units = ${gap}`],[`Find 1 unit.`,`${gap} ÷ ${diff} = ${w}`],[`After the morning there were ${p} units of ${one}.`,`${p} × ${w} = ${O1}`],[`This is ${d-n}/${d} of the ${one} at first. Find 1/${d}, then the ${one} at first.`,`${O1} ÷ ${d-n} × ${d} = ${O}`],[`The ratio at first was ${a} : ${b}, so 1 part is`,`${O} ÷ ${a} = ${u}`],askOther?[`The ${other} at first:`,`${b} × ${u} = ${b*u}`]:[`The ${one} at first were ${a} parts.`,`${a} × ${u} = ${a*u}`]],
    slips:[{value:askOther?a*u:b*u,slip:'the other kind was given',say:'That is the other kind of item. Read again which one the question asks for.'},{value:O1,slip:'the number after the morning was given',say:'That is the number after the morning. Undo the morning to find the number at first.'}]});
  }},
];

export default define(6,PATTERNS);
