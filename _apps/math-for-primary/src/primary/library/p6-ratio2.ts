import {define,type Maker,type Pattern} from './define';
import {table} from './figure';
import {NAMES,cap,fraction,gcd,lcm,num,two,type Slip,type Spec} from '../core/kit';

/** A ratio in its simplest form, written “a : b” or “a : b : c”. */
const rt=(...v:number[])=>{const g=v.reduce((a,b)=>gcd(a,b));return v.map(x=>x/g).join(' : ');};
const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
/** Multiple choice between ratios; spare wrong choices keep four on the screen. */
const ratio=(m:Maker,s:Spec,slips:Slip[],spare:string[]=[])=>{
 const parts=String(s.answer).split(' : ').map(Number),up=parts.map((x,i)=>i?x:x+1),down=parts.map((x,i)=>i===parts.length-1?x+1:x);
 return m.choose({...s,slips},[...slips.map(x=>x.value),...spare,[...parts].reverse().join(' : '),rt(...up),rt(...down)]);
};
const coprime=(...v:number[])=>v.reduce((a,b)=>gcd(a,b))===1;
const fits=(t:number[])=>{const [p1,r1,p2,r2]=t,s1=p1+r1,s2=p2+r2;return p1*s2+p2*s1<s1*s2&&p1*s2!==p2*s1;};
const three=(m:Maker)=>m.r.shuffle(NAMES).slice(0,3);

/** Marble-style tuples for the conserved-total type: after-game units r:b:g, a = one unit. */
const CONSERVED=(()=>{
 const out:{p:number;g:number;r:number;b:number;n:number;a:number;R:number;Bb:number;Gb:number}[]=[];
 for(const [p,g] of [[40,25],[20,25],[50,20],[25,20],[20,50],[40,50],[10,25]])
  for(let r=1;r<=6;r++)for(let b=1;b<=5;b++)for(let n=1;n<=8;n++){
   if(!coprime(r,b,n))continue;
   for(let a=1;a<=80;a++){
    if((100*b*a)%(100-p)||(100*n*a)%(100+g))continue;
    const Bb=100*b*a/(100-p),Gb=100*n*a/(100+g),R=(n*a-Gb)-(Bb-b*a);
    if(R>=12&&R<=90&&(r+b+n)*a<=700)out.push({p,g,r,b,n,a,R,Bb,Gb});
   }
  }
 return out;
})();

const PATTERNS:Pattern[]=[
 {id:'p6-ratio-three-part-missing',family:'ratio:F005',from:[41929,77389],title:'Missing terms in equal three-part ratios',objective:'Find the multiplier between two equal ratios and use it to complete the missing terms.',skillIds:['P6.S.RATIO.02','P6.S.RATIO.04'],
  make:m=>{
   const v=m.variant(2),base=m.until(()=>[m.r.int(1,9),m.r.int(1,9),m.r.int(1,9)],t=>new Set(t).size===3&&coprime(...t));
   if(!v){
    const k=m.r.int(2,6),j=m.until(()=>m.r.int(1,9),x=>x!==k&&(x%k===0||k%x===0)),pos=m.r.int(0,2),A=base.map(x=>x*k),B=base.map(x=>x*j),miss=[0,1,2].filter(i=>i!==pos);
    return m.pair({ask:'Find the two missing numbers.',context:['The two ratios are equal.'],show:`${A.join(' : ')} = ${B.map((x,i)=>i===pos?String(x):'?').join(' : ')}`,
     clue:'Both ratios are equal, so every term of the first ratio is multiplied (or divided) by the same number.',start:`Compare the two numbers that are known in the same place: ${A[pos]} and ${B[pos]}.`,
     steps:[['Find what the first term was changed by.',j>k?`${B[pos]} ÷ ${A[pos]} = ${num(j/k)}`:`${A[pos]} ÷ ${B[pos]} = ${num(k/j)}`],['Do the same to the first missing term.',j>k?`${A[miss[0]]} × ${num(j/k)} = ${B[miss[0]]}`:`${A[miss[0]]} ÷ ${num(k/j)} = ${B[miss[0]]}`],['Do the same to the second missing term.',j>k?`${A[miss[1]]} × ${num(j/k)} = ${B[miss[1]]}`:`${A[miss[1]]} ÷ ${num(k/j)} = ${B[miss[1]]}`]]},[B[miss[0]],B[miss[1]]],['First missing number','Second missing number']);
   }
   const set=m.r.pick([{n:['flour','sugar','butter'],u:'g'},{n:['red paint','blue paint','white paint'],u:'ml'},{n:['apple juice','orange juice','water'],u:'ml'}]),
    j=m.r.int(2,9)*m.r.pick([1,10,50]),pos=m.r.int(0,2),miss=[0,1,2].filter(i=>i!==pos);
   return m.pair({ask:`How much ${set.n[miss[0]]} and how much ${set.n[miss[1]]} does the bigger mixture have?`,
    context:[`A recipe uses ${set.n[0]}, ${set.n[1]} and ${set.n[2]} in the ratio ${base.join(' : ')}.`,`A bigger mixture is made in the same ratio. It has ${num(base[pos]*j)} ${set.u} of ${set.n[pos]}.`],
    clue:'Find how many times bigger the mixture is, then use that number on the other two terms.',start:`The recipe has ${base[pos]} parts of ${set.n[pos]} and the bigger mixture has ${num(base[pos]*j)} ${set.u}.`,
    steps:[[`Find the number of times bigger.`,`${num(base[pos]*j)} ÷ ${base[pos]} = ${j}`],[`Multiply the ${set.n[miss[0]]} term.`,`${base[miss[0]]} × ${j} = ${num(base[miss[0]]*j)}`],[`Multiply the ${set.n[miss[1]]} term.`,`${base[miss[1]]} × ${j} = ${num(base[miss[1]]*j)}`]]},
    [base[miss[0]]*j,base[miss[1]]*j],[`${set.n[miss[0]]} (${set.u})`,`${set.n[miss[1]]} (${set.u})`]);
  }},
 {id:'p6-ratio-money-from-counts',family:'ratio:F016',from:[28231,13248],title:'Ratio of money from counts and prices',objective:'Multiply each count by its price, then write the money ratio in simplest form.',skillIds:['P6.S.RATIO.01','P6.S.RATIO.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const [x,y]=m.r.pick([['notebooks','pens'],['bags of rice','tins of oil'],['T-shirts','caps'],['pots of jam','loaves of bread']]);
    const [[n1,n2],[p1,p2]]=m.until(()=>[[m.r.int(8,40),m.r.int(8,40)],[m.r.int(2,20),m.r.int(2,20)]],([n,p])=>n[0]!==n[1]&&p[0]!==p[1]&&rt(n[0]*p[0],n[1]*p[1])!==rt(n[0],n[1])&&rt(n[0]*p[0],n[1]*p[1])!==rt(p[0],p[1])&&n[0]*p[0]<=700&&n[1]*p[1]<=700);
    const a=n1*p1,b=n2*p2;
    return ratio(m,{ask:`What is the ratio of the money from the ${x} to the money from the ${y}? Give your answer in simplest form.`,answer:rt(a,b),context:[`A shop sold ${n1} ${x} at $${p1} each and ${n2} ${y} at $${p2} each.`],
     clue:'Money collected is the number sold multiplied by the price of one.',start:`Find the money from the ${x}: ${n1} × $${p1}.`,
     steps:[[`Money from the ${x}.`,`${n1} × ${p1} = ${a}`],[`Money from the ${y}.`,`${n2} × ${p2} = ${b}`],['Write the ratio and simplify.',`${a} : ${b} = ${rt(a,b)}`]]},
     [say(rt(n1,n2),'the prices were ignored','That is the ratio of the numbers sold. Multiply each by its price first.'),say(rt(p1,p2),'the numbers sold were ignored','That is the ratio of the prices. Multiply by the numbers sold first.')]);
   }
   if(v===1){
    const sp=m.r.int(2,9),bp=m.r.int(10,25),[mo1,mo2]=m.r.pick([['March','April'],['May','June'],['October','November']]);
    const rows=m.until(()=>[[m.r.int(8,30),m.r.int(8,30)],[m.r.int(8,30),m.r.int(8,30)]],r=>r[0][0]*sp!==r[1][1]*bp&&gcd(r[0][0]*sp,r[1][1]*bp)>1);
    const first=m.r.pick(['small','big']),second=first==='small'?'big':'small',kindIdx=(k:string)=>k==='small'?0:1,price=(k:string)=>k==='small'?sp:bp;
    const [i1,i2]=m.r.pick([[0,1],[1,0]]),A=rows[i1][kindIdx(first)]*price(first),B=rows[i2][kindIdx(second)]*price(second),month=[mo1,mo2];
    return ratio(m,{ask:`What is the ratio of the money from ${first} pots in ${month[i1]} to the money from ${second} pots in ${month[i2]}? Give your answer in simplest form.`,answer:rt(A,B),context:[`A florist sells small pots at $${sp} each and big pots at $${bp} each. The table shows how many were sold.`],
     picture:table('Pots sold',['Month','Small pots','Big pots'],[[mo1,rows[0][0],rows[0][1]],[mo2,rows[1][0],rows[1][1]]]),
     clue:'Find each amount of money first. Use the number sold in the right month and the right price.',start:`Read the number of ${first} pots sold in ${month[i1]} from the table.`,
     steps:[[`Money from ${first} pots in ${month[i1]}.`,`${rows[i1][kindIdx(first)]} × ${price(first)} = ${A}`],[`Money from ${second} pots in ${month[i2]}.`,`${rows[i2][kindIdx(second)]} × ${price(second)} = ${B}`],['Write the ratio and simplify.',`${A} : ${B} = ${rt(A,B)}`]]},
     [say(rt(rows[i1][kindIdx(first)],rows[i2][kindIdx(second)]),'the prices were ignored','That is the ratio of the numbers of pots. Multiply by the price of one pot first.')]);
   }
   const [a,b]=m.until(()=>[m.r.int(1,9),m.r.int(1,9)],t=>t[0]!==t[1]&&coprime(...t)),[c,d]=m.until(()=>[m.r.int(1,9),m.r.int(1,9)],t=>t[0]!==t[1]&&coprime(...t)&&rt(a*t[0],b*t[1])!==rt(a,b)&&rt(a*t[0],b*t[1])!==rt(t[0],t[1]));
   const [x,y]=m.r.pick([['pears','plums'],['pens','markers'],['cakes','pies']]);
   return ratio(m,{ask:`What is the ratio of the money spent on ${x} to the money spent on ${y}? Give your answer in simplest form.`,answer:rt(a*c,b*d),
    context:[`Mrs Lim bought ${x} and ${y}. The ratio of the number of ${x} to the number of ${y} was ${a} : ${b}.`,`The ratio of the price of one ${x.replace(/s$/,'')} to the price of one ${y.replace(/s$/,'')} was ${c} : ${d}.`],
    clue:'Money spent is the number bought times the price of one, so multiply the matching terms of the two ratios.',start:`Take ${a} ${x} at ${c} units of money each, and ${b} ${y} at ${d} units each.`,
    steps:[[`Money spent on ${x}, in units.`,`${a} × ${c} = ${a*c}`],[`Money spent on ${y}, in units.`,`${b} × ${d} = ${b*d}`],['Write the ratio and simplify.',`${a*c} : ${b*d} = ${rt(a*c,b*d)}`]]},
    [say(rt(a,b),'the prices were ignored','That is the ratio of the numbers bought. Multiply by the prices as well.'),say(rt(c,d),'the numbers bought were ignored','That is the ratio of the prices. Multiply by the numbers bought as well.')]);
  }},
 {id:'p6-ratio-times-as-costly',family:'ratio:F016',from:[13248],title:'Money spent on items that cost several times as much',objective:'Compare what is spent on items when one costs a number of times as much as another.',skillIds:['P6.S.RATIO.01','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),[x,y,z]=m.r.pick([['sausage','nugget','crabstick'],['pen','ruler','notebook'],['apple','pear','plum']]),who=m.r.pick(['Mr Lee','Mrs Tan','Mr Singh','Mrs Lim']),[k1,k2]=m.until(()=>[m.r.int(2,5),m.r.int(2,5)],t=>t[0]!==t[1]);
   const times=(k:number)=>k===2?'twice':`${k} times`,costs=[`One ${y} costs ${times(k1)} as much as one ${x}.`,`One ${z} costs ${times(k2)} as much as one ${x}.`];
   if(!v){
    const [c1,c2,c3]=m.until(()=>[m.r.int(4,24),m.r.int(4,24),m.r.int(4,24)],c=>rt(c[0],k1*c[1],k2*c[2])!==rt(...c)&&c[0]+k1*c[1]+k2*c[2]<=180);
    return ratio(m,{ask:`What is the ratio of the money spent on ${x}s to the money spent on ${y}s to the money spent on ${z}s? Give your answer in simplest form.`,answer:rt(c1,k1*c2,k2*c3),context:[...costs,`${who} bought ${c1} ${x}s, ${c2} ${y}s and ${c3} ${z}s.`],
     clue:'Let one of the cheapest item cost 1 unit. Then work out the money spent on each kind in units.',start:`One ${x} costs 1 unit, one ${y} costs ${k1} units and one ${z} costs ${k2} units.`,
     steps:[[`Money spent on ${x}s, in units.`,`${c1} × 1 = ${c1}`],[`Money spent on ${y}s, in units.`,`${c2} × ${k1} = ${k1*c2}`],[`Money spent on ${z}s, in units.`,`${c3} × ${k2} = ${k2*c3}`],['Write the ratio and simplify.',`${c1} : ${k1*c2} : ${k2*c3} = ${rt(c1,k1*c2,k2*c3)}`]]},
     [say(rt(c1,c2,c3),'the prices were ignored','That is the ratio of the numbers bought. Each kind has a different price.')],[rt(k1*c1,c2,k2*c3)]);
   }
   const n=m.r.int(5,20),u=m.r.int(1,6),D=(k1-1)*n*u,total=(1+k1+k2)*n*u;
   return m.ask({ask:`How much did ${who} spend on all the food?`,answer:total,unit:'dollars',context:[...costs,`${who} bought the same number of ${x}s, ${y}s and ${z}s. ${who} spent $${D} more on the ${y}s than on the ${x}s.`],
    clue:'The same number of each kind is bought, so the money spent is in the same ratio as the prices.',start:`The money spent on ${x}s, ${y}s and ${z}s is in the ratio 1 : ${k1} : ${k2}.`,
    steps:[[`Find the difference in units.`,`${k1} − 1 = ${k1-1} units`],['Find the value of 1 unit.',`$${D} ÷ ${k1-1} = $${n*u}`],['Find the total number of units.',`1 + ${k1} + ${k2} = ${1+k1+k2} units`],['Multiply.',`${1+k1+k2} × ${n*u} = $${total}`]],
    slips:[{value:D*(1+k1+k2),slip:'the difference was treated as 1 unit',say:`$${D} is ${k1-1} units, not 1 unit. Find 1 unit first.`}]});
  }},
 {id:'p6-ratio-single-base',family:'ratio:F038',from:[45844,46602],title:'A fixed gift and a ratio to the amount at first',objective:'Write what is left and what is in the end as fractions of the amount at first, then use the gift to find it.',skillIds:['P6.S.RATIO.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(2),z=m.until(()=>{
    const D=m.r.pick([6,8,10,12]),a=m.r.int(2,D-2),q=m.r.int(2,9),p=m.r.int(q+1,2*q+1);
    if(!coprime(p,q)||(v&&gcd(a,D)!==1)||p*D<=q*a)return null;
    const nm=p*D-q*a,x0=q*D/gcd(q*D,nm),k=m.r.int(1,8),x=x0*k,G=x*nm/(q*D);
    return x%D===0&&x>=48&&x<=720&&G>=8&&G<=400?{D,a,q,p,nm,x,G}:null;
   },w=>w!==null)!;
   const {D,a,q,p,nm,x,G}=z!;
   const who=m.r.pick(NAMES);
   if(!v){
    const s1=m.r.int(1,D-a-1),s2=D-a-s1,[i1,i2]=m.r.pick([['a watch','a handbag'],['a book','a toy'],['a jacket','a cap']]);
    return m.ask({ask:`How much money did ${who} have at first?`,answer:x,unit:'dollars',
     context:[`${who} had some money at first. ${who} spent ${fraction(s1,D)} of it on ${i1} and ${fraction(s2,D)} of it on ${i2}.`,`After that, ${who}’s grandparents gave ${who} $${G}. The ratio of the money ${who} had in the end to the money ${who} had at first was ${p} : ${q}.`],
     clue:'Treat the money at first as 1 whole. Write what is left, and what is in the end, as fractions of it. The gift is the difference.',start:`Add the two fractions that were spent: ${fraction(s1,D)} + ${fraction(s2,D)}.`,
     steps:[['Fraction spent.',`${fraction(s1,D)} + ${fraction(s2,D)} = ${fraction(s1+s2,D)}`],['Fraction left.',`1 − ${fraction(s1+s2,D)} = ${fraction(a,D)}`],['The money in the end is this fraction of the money at first.',`${p} : ${q} means ${p}/${q}`],['The gift is the difference.',`${p}/${q} − ${fraction(a,D)} = ${fraction(nm,q*D)}`],['The gift is that fraction of the money at first.',`$${G} ÷ ${fraction(nm,q*D)} = $${x}`]],
     slips:Number.isInteger(G*q/(p-q))?[{value:G*q/(p-q),slip:'the money spent was ignored',say:'The gift is not the whole difference between the end and the start. Some money was spent first.'}]:[]});
   }
   const [kind,all]=m.r.pick([['oranges','fruits'],['red balloons','balloons'],['blue marbles','marbles']]);
   return m.ask({ask:`How many ${all} did ${who} buy at first?`,answer:x,
    context:[`${who} bought some ${all}. ${fraction(a,D)} of them were ${kind}.`,`${who}’s neighbour then gave ${who} ${G} more ${kind}. The ratio of the number of ${kind} ${who} had in the end to the number of ${all} ${who} bought at first was ${p} : ${q}.`],
    clue:'Treat the number at first as 1 whole. Write the number of the kind in the end as a fraction of it. The extra is the difference.',start:`In the end the ${kind} are ${p}/${q} of the ${all} at first. At first they were ${fraction(a,D)} of them.`,
    steps:[['Fraction of the number at first that the extra makes.',`${p}/${q} − ${fraction(a,D)} = ${fraction(nm,q*D)}`],['The extra is this fraction of the number at first.',`${G} ÷ ${fraction(nm,q*D)} = ${x}`]],
    slips:Number.isInteger(G*q/(p-q))?[{value:G*q/(p-q),slip:'the fraction at first was ignored',say:`Some of the ${kind} were there at first: ${fraction(a,D)} of the ${all}. Use that too.`}]:[]});
  }},
 {id:'p6-ratio-part-to-rest',family:'ratio:F012',from:[25511],title:'Two part-to-rest ratios in one group',objective:'Turn each part-to-rest ratio into a fraction of the same total, then compare the two parts.',skillIds:['P6.S.RATIO.05','P6.S.RATIO.01'],
  make:m=>{
   const v=m.variant(2),[A,B,C,E]=m.r.shuffle(NAMES).slice(0,4),thing=m.r.pick(['game cards','stickers','marbles','coins']),
    [p1,r1,p2,r2]=m.until(()=>[m.r.int(1,6),m.r.int(1,7),m.r.int(1,6),m.r.int(1,7)],t=>coprime(t[0],t[1])&&coprime(t[2],t[3])&&fits(t)),
    s1=p1+r1,s2=p2+r2,ctx=[`${A}, ${B}, ${C} and ${E} share a box of ${thing}.`,`The ratio of the number ${A} has to the total number ${B}, ${C} and ${E} have is ${p1} : ${r1}.`,`The ratio of the number ${B} has to the total number ${A}, ${C} and ${E} have is ${p2} : ${r2}.`];
   if(!v)return ratio(m,{ask:`What is the ratio of the number of ${thing} ${A} has to the number of ${thing} ${B} has? Give your answer in simplest form.`,answer:rt(p1*s2,p2*s1),context:ctx,
    clue:'Both ratios compare a part with the same total. Write each part as a fraction of the whole box.',start:`${A} has ${p1}/${s1} of all the ${thing}.`,
    steps:[[`${A}’s share of the whole box.`,`${p1} : ${r1} means ${p1}/${s1}`],[`${B}’s share of the whole box.`,`${p2} : ${r2} means ${p2}/${s2}`],['Write the shares over the same denominator.',`${p1*s2}/${s1*s2} and ${p2*s1}/${s1*s2}`],['Compare the numerators.',`${p1*s2} : ${p2*s1} = ${rt(p1*s2,p2*s1)}`]]},
    [say(rt(p1,p2),'the two ratios were compared directly','The wholes are different in the two ratios (the rest is not the same). Change both into fractions of all the box.')]);
   const T=lcm(s1,s2)*m.r.int(Math.ceil(40/lcm(s1,s2)),Math.max(Math.ceil(40/lcm(s1,s2)),Math.floor(500/lcm(s1,s2)))),nA=T*p1/s1,nB=T*p2/s2;
   return m.ask({ask:`How many ${thing} does ${B} have?`,answer:nB,context:[...ctx,`${A} has ${nA} ${thing}.`],
    clue:`Write each person’s share as a fraction of the whole box. Use what ${A} has to find the whole box.`,start:`${A} has ${p1}/${s1} of all the ${thing}, and that is ${nA} ${thing}.`,
    steps:[['Find the whole box.',`${nA} ÷ ${p1}/${s1} = ${T}`],[`${B}’s share of the whole box.`,`${p2} : ${r2} means ${p2}/${s2}`],['Find that fraction of the box.',`${p2}/${s2} × ${T} = ${nB}`]],
    slips:[{value:T*r2/s2,slip:'the rest of the group was found instead',say:`That is the number everyone else has. ${B}’s share is ${p2} out of ${s2} parts of the whole box.`}]});
  }},
 {id:'p6-ratio-done-and-left',family:'ratio:F012',from:[36659],title:'Done and left in a ratio at two times',objective:'Write the part done as a fraction of the fixed total each time, then find how much more was done.',skillIds:['P6.S.RATIO.05','P6.S.RATIO.01'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES),[a,b,c,d]=m.until(()=>[m.r.int(1,8),m.r.int(1,8),m.r.int(1,9),m.r.int(1,9)],t=>coprime(t[0],t[1])&&coprime(t[2],t[3])&&t[2]*(t[0]+t[1])>t[0]*(t[2]+t[3])&&lcm(t[0]+t[1],t[2]+t[3])<=300&&fraction(t[2]*(t[0]+t[1])-t[0]*(t[2]+t[3]),(t[0]+t[1])*(t[2]+t[3]))!==fraction(t[0],t[0]+t[1])),
    s1=a+b,s2=c+d,set=m.r.pick([{withN:(n:number)=>`a book with ${n} pages`,some:'a book',unit:'pages',done:'read',left:'left to read'},{withN:(n:number)=>`a pile of ${n} letters`,some:'a pile of letters',unit:'letters',done:'posted',left:'left to post'},{withN:(n:number)=>`a field with ${n} rows of seedlings`,some:'a field of seedlings',unit:'rows',done:'planted',left:'left to plant'}]);
   const L2=lcm(s1,s2),T=L2*m.r.int(Math.ceil(60/L2),Math.max(Math.ceil(60/L2),Math.floor(720/L2))),first=a*T/s1,second=c*T/s2,more=second-first,num2=c*s1-a*s2,den2=s1*s2;
   const c1=`At the end of the first week, the ratio of the number of ${set.unit} ${set.done} to the number of ${set.unit} ${set.left} was ${a} : ${b}.`,c2=`At the end of the second week, the ratio was ${c} : ${d}.`,clue='Each ratio compares the part done with the part left, so the whole is the sum of the two terms. Write the part done as a fraction of the whole each time.';
   if(v)return m.ask({ask:`What fraction of all the ${set.unit} was done in the second week? Give your answer in simplest form.`,answer:fraction(num2,den2),context:[`${who} had ${set.some}. The total did not change.`,c1,c2],
    extra:{requireSimplified:true},clue,start:`At the end of the first week, ${a} : ${b} means ${a}/${s1} of the ${set.unit} were ${set.done}.`,
    steps:[['Fraction done after the first week.',`${a} : ${b} means ${a}/${s1}`],['Fraction done after the second week.',`${c} : ${d} means ${c}/${s2}`],['Take away to find the fraction done in the second week.',`${c}/${s2} − ${a}/${s1} = ${fraction(num2,den2)}`]],
    slips:[{value:fraction(c,s2),slip:'the fraction done in the first week was not taken away',say:'That is the fraction done by the end of the second week. Take away what was done in the first week.'}]});
   return m.ask({ask:`How many ${set.unit} were ${set.done} in the second week?`,answer:more,context:[`${who} had ${set.withN(T)}.`,c1,c2],
    clue,start:`At the end of the first week, ${a} : ${b} means ${a}/${s1} of the ${num(T)} ${set.unit} were ${set.done}.`,
    steps:[['Number done after the first week.',`${a}/${s1} × ${T} = ${first}`],['Number done after the second week.',`${c}/${s2} × ${T} = ${second}`],['Take away.',`${second} − ${first} = ${more}`]],
    slips:[{value:second,slip:'the number done in the first week was not taken away',say:'That is the number done by the end of the second week. Take away what was done in the first week.'}]});
  }},
 {id:'p6-ratio-whole-batches',family:'ratio:F049',from:[5212],title:'Whole batches from limited supplies',objective:'Find how many whole batches each supply allows, then use the smallest to find what is made or left.',skillIds:['P5.S.RATE.02','P4.S.MD.03'],
  make:m=>{
   const left=m.variant(2)===1,set=m.r.pick([0,1]),who=m.r.pick(NAMES);
   const f=m.until(()=>[m.r.int(2,9),m.r.int(2,9)],t=>t[0]!==t[1]),k=Math.min(f[0],f[1]);
   if(set===0){
    const O=m.r.pick([6,8,12,15,20,24]),a=m.r.pick([100,150,200,250,300]),b=m.r.int(2,4),X=a*f[0]+m.until(()=>m.r.pick([0,10,20,50]),e=>!left||f[0]>k||e>0),Y=b*f[1]+m.r.int(0,b-1);
    const kg=X>=1000&&X%100===0,flour=kg?`${num(X/1000)} kg`:`${num(X)} g`,out=k*O,rest=X-k*a;
    return m.ask({ask:left?`${who} makes as many whole batches as possible. How many grams of flour are left over?`:`What is the greatest number of muffins ${who} can make?`,answer:left?rest:out,unit:left?'g':'muffins',
     context:[`Each batch of ${O} muffins needs ${a} g of flour and ${b} eggs.`,`${who} has ${flour} of flour and ${Y} eggs.`],
     clue:'Only whole batches can be made. Find how many whole batches each supply allows. The smaller number is the most that can be made.',start:`${num(X)} g of flour, ${a} g in each batch.`,
     steps:[['Batches the flour allows.',`${num(X)} ÷ ${a}: ${f[0]} whole batches`],['Batches the eggs allow.',`${Y} ÷ ${b}: ${f[1]} whole batches`],['The smaller number is the number of whole batches that can be made.',`${k} batches`],left?['Flour used, then flour left.',`${k} × ${a} = ${k*a}; ${num(X)} − ${k*a} = ${rest}`]:['Muffins made.',`${k} × ${O} = ${out}`]],
     slips:left?[]:[{value:f[0]*O,slip:'only the flour was counted',say:'The eggs may run out first. Check both supplies.'}]});
   }
   const a=m.r.int(5,14),b=m.r.int(2,5),X=a*f[0]+m.until(()=>m.r.int(0,a-1),e=>!left||f[0]>k||e>0),Y=b*f[1]+m.r.int(0,b-1),rest=X-k*a;
   return m.ask({ask:left?`${who} makes as many bracelets as possible. How many beads are left over?`:`What is the greatest number of bracelets ${who} can make?`,answer:left?rest:k,unit:left?'beads':'bracelets',
    context:[`Each bracelet needs ${a} beads and ${b} charms.`,`${who} has ${X} beads and ${Y} charms.`],
    clue:'Find how many bracelets each supply allows. The smaller number is the most that can be made.',start:`Divide ${X} beads into groups of ${a}.`,
    steps:[['Bracelets the beads allow.',`${X} ÷ ${a} = ${f[0]} remainder ${X-a*f[0]}`],['Bracelets the charms allow.',`${Y} ÷ ${b} = ${f[1]} remainder ${Y-b*f[1]}`],['The smaller number is the most that can be made.',`${k} bracelets`],...(left?[['Beads used, then beads left.',`${k} × ${a} = ${k*a}; ${X} − ${k*a} = ${rest}`] as [string,string]]:[])],
    slips:left?[]:[{value:Math.max(...f),slip:'the larger number was chosen',say:'One supply runs out first. Choose the smaller number.'}]});
  }},
 {id:'p6-ratio-largest-multiplier',family:'ratio:F049',from:[5212],title:'Use as many as possible in a given ratio',objective:'Find the greatest number of times a ratio can be used from two supplies, then the amount used and left over.',skillIds:['P6.S.RATIO.03','P6.S.RATIO.05'],
  make:m=>{
   const [c1,c2]=m.r.pick([['red','blue'],['red','white'],['green','yellow']]),thing=m.r.pick(['beads','ribbons','counters']),who=m.r.pick(NAMES),
    z=m.until(()=>{const a=m.r.int(1,7),b=m.r.int(1,7),R=m.r.int(30,120),B=m.r.int(30,120);if(a===b||!coprime(a,b))return null;const k1=Math.floor(R/a),k2=Math.floor(B/b),k=Math.min(k1,k2);return k1!==k2&&k>=4&&R+B-k*(a+b)>0?{a,b,R,B,k}:null;},w=>w!==null)!,
    {a,b,R,B,k}=z,used=k*(a+b),rest=R+B-used;
   return m.pair({ask:`(a) What is the greatest number of ${thing} ${who} can use? (b) How many ${thing} are left over?`,context:[`${who} has ${R} ${c1} ${thing} and ${B} ${c2} ${thing}.`,`${who} uses some of them so that the ratio of the number of ${c1} ${thing} to the number of ${c2} ${thing} used is exactly ${a} : ${b}.`],
    clue:'The ratio can be used a whole number of times. Find how many times each colour allows. The smaller number is the most that can be used.',start:`${a} : ${b} uses ${a} ${c1} for every ${b} ${c2}.`,
    steps:[[`Times the ratio fits in the ${c1} ${thing}.`,`${R} ÷ ${a} = ${Math.floor(R/a)} (whole times)`],[`Times the ratio fits in the ${c2} ${thing}.`,`${B} ÷ ${b} = ${Math.floor(B/b)} (whole times)`],['Use the smaller number of times, then count the ones used.',`${k} × (${a} + ${b}) = ${used}`],['Left over.',`${R} + ${B} − ${used} = ${rest}`]]},
    [used,rest],['(a) Used','(b) Left over']);
  }},
 {id:'p6-ratio-average-two-kinds',family:'ratio:F047',from:[26494,97401],title:'Two kinds of group sizes from an average',objective:'Use the average size of a group to find what fraction, or what ratio, of the groups are the larger kind.',skillIds:['P6.S.AVG.01','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),set=m.r.pick([{one:'table',many:'tables',part:'chairs',intro:'At a hawker centre, each table has either',pairs:[[3,5],[4,6],[2,4],[3,6]]},{one:'flower',many:'flowers',part:'petals',intro:'In a vase, each flower has either',pairs:[[3,5],[4,6],[5,8],[3,4]]},{one:'vehicle',many:'vehicles',part:'wheels',intro:'In a car park, each vehicle has either',pairs:[[2,4]]}]),
    [L,H]=m.r.pick(set.pairs),[x,y]=m.until(()=>[m.r.int(1,9),m.r.int(1,9)],t=>coprime(t[0],t[1])&&t[0]+t[1]>=4),n=x+y,tot=H*x+L*y,g=gcd(n,tot),nn=n/g,mm=tot/g;
   const ctx=[`${set.intro} ${L} or ${H} ${set.part}.`,`The ratio of the number of ${set.many} to the number of ${set.part} is ${nn} : ${mm}.`];
   const steps:[string,string][]=[['Find the average number per '+set.one+'.',`${mm} ÷ ${nn} = ${fraction(mm,nn)}`],['Take away the smaller number. This is the extra for each '+set.one+' on average.',`${fraction(mm,nn)} − ${L} = ${fraction(mm-L*nn,nn)}`],[`A bigger ${set.one} has ${H-L} more than a smaller one. Divide to find the fraction of bigger ${set.many}.`,`${fraction(mm-L*nn,nn)} ÷ ${H-L} = ${fraction(x,n)}`]];
   if(!v)return m.ask({ask:`What fraction of the ${set.many} have ${H} ${set.part}? Give your answer in simplest form.`,answer:fraction(x,n),context:ctx,extra:{requireSimplified:true},
    clue:`Find the average number of ${set.part} for each ${set.one}. See how far it is above the smaller number.`,start:`Imagine ${nn} ${set.many} with ${mm} ${set.part} altogether.`,steps,
    slips:[{value:fraction(y,n),slip:'the fraction with the smaller number was given',say:`That is the fraction with ${L} ${set.part}. The question asks about ${H}.`}]});
   return ratio(m,{ask:`What is the ratio of the number of ${set.many} with ${H} ${set.part} to the number of ${set.many} with ${L} ${set.part}? Give your answer in simplest form.`,answer:rt(x,y),context:ctx,
    clue:`Find the fraction of ${set.many} with ${H} ${set.part} first. The rest have ${L}.`,start:`Imagine ${nn} ${set.many} with ${mm} ${set.part} altogether.`,
    steps:[...steps,[`The rest have ${L} ${set.part}.`,`1 − ${fraction(x,n)} = ${fraction(y,n)}`],['Write the ratio of the fractions.',`${fraction(x,n)} : ${fraction(y,n)} = ${rt(x,y)}`]]},
    [say(rt(nn,mm),'the ratio in the question was repeated',`That ratio compares the ${set.many} with the ${set.part}. Find how many of each kind of ${set.one} there are.`)]);
  }},
 {id:'p6-ratio-packs-cost',family:'ratio:F050',from:[52062],title:'Cost of items sold in packs',objective:'Turn the number of items into packs, find the cost, then share it or round up to whole packs.',skillIds:['P5.S.RATE.02','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(2),item=m.r.pick(['pineapples','mangoes','oranges','bottles of juice','sandwiches']),k=m.r.pick([4,6,10,12]),p=m.r.int(3,18);
   if(!v){
    const [A,B,C]=three(m),[a,b,c]=m.until(()=>[m.r.int(1,5),m.r.int(1,5),m.r.int(1,5)],t=>new Set(t).size===3),s=a+b+c,P=m.until(()=>m.r.int(6,30),t=>(t*p)%s===0),N=P*k,total=P*p,pay=total/s*b;
    return m.ask({ask:`How much did ${B} pay?`,answer:pay,unit:'dollars',context:[`${item[0].toUpperCase()+item.slice(1)} are sold in packs of ${k}. One pack costs $${p}.`,`${A}, ${B} and ${C} bought ${N} ${item} and shared the cost in the ratio ${a} : ${b} : ${c}.`],
     clue:'Find the number of packs, then the total cost. Then share it in the ratio.',start:`${N} ${item} in packs of ${k}.`,
     steps:[['Number of packs.',`${N} ÷ ${k} = ${P}`],['Total cost.',`${P} × $${p} = $${total}`],['Total number of units in the ratio.',`${a} + ${b} + ${c} = ${s}`],[`${B}’s share.`,`$${total} ÷ ${s} × ${b} = $${pay}`]],
     slips:[{value:N*p/s*b,slip:'each item was priced as a pack',say:`$${p} is the price of a whole pack of ${k}, not one item.`}]});
   }
   const need=m.until(()=>m.r.int(k*3+1,k*12-1),t=>t%k!==0),packs=Math.ceil(need/k),who=m.r.pick(NAMES);
   return m.ask({ask:`What is the least amount of money ${who} must pay?`,answer:packs*p,unit:'dollars',context:[`${item[0].toUpperCase()+item.slice(1)} are sold only in packs of ${k}. One pack costs $${p}.`,`${who} needs ${need} ${item}.`],
    clue:'Only whole packs can be bought, so divide and then round up to the next whole pack.',start:`Divide ${need} by ${k}. There is a remainder.`,
    steps:[['Packs needed, rounded up.',`${need} ÷ ${k} = ${Math.floor(need/k)} remainder ${need%k}, so ${packs} packs`],['Cost of the packs.',`${packs} × $${p} = $${packs*p}`]],
    slips:[{value:Math.floor(need/k)*p,slip:'the packs were not rounded up',say:`${Math.floor(need/k)} packs are not enough for ${need} ${item}. One more pack is needed.`}]});
  }},
 {id:'p6-ratio-split-what-remains',family:'ratio:F037',from:[28728,72243],title:'Share what remains in a ratio',objective:'Find the total that remains, divide it using the ratio, and put back what was removed.',skillIds:['P6.S.RATIO.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES);
   if(!v){
    const [a,b]=m.r.pick([['butter','chocolate'],['plain','raisin'],['vanilla','strawberry']]),thing=m.r.pick(['cookies','muffins','cupcakes']),k=m.r.int(2,5),e=m.r.int(3,15),
     [boxes,per]=m.until(()=>[m.r.int(4,12),m.r.int(6,20)],t=>(t[0]*t[1])%(1+k)===0),rem=boxes*per,left=rem/(1+k),ans=left+e;
    return m.ask({ask:`How many ${a} ${thing} did ${who} bake?`,answer:ans,context:[`${who} baked some ${a} ${thing} and some ${b} ${thing}.`,`After eating ${e} ${a} ${thing}, the number of ${b} ${thing} left was ${k===2?'twice':`${k} times`} the number of ${a} ${thing} left.`,`${who} packed all the ${thing} left equally into ${boxes} boxes. Each box had ${per} ${thing}.`],
     clue:'Find the total left first. Then use the ratio of the two kinds left. Remember that some were eaten before.',start:`Find the total number of ${thing} left: ${boxes} boxes of ${per}.`,
     steps:[['Total left.',`${boxes} × ${per} = ${rem}`],[`In units, ${a} left is 1 unit and ${b} left is ${k} units, so the total is ${1+k} units.`,`${rem} ÷ ${1+k} = ${left}`],[`Add the ${a} ${thing} that were eaten.`,`${left} + ${e} = ${ans}`]],
     slips:[{value:left,slip:'the number eaten was not added back',say:`That is how many ${a} ${thing} were left. ${who} ate ${e} of them, so add those.`}]});
   }
   const [a,b]=m.r.pick([['chocolate','strawberry'],['mint','orange'],['red','green']]),k=m.r.int(2,5),r=m.r.int(6,30),x=m.r.int(5,40),T=(1+k)*x+r;
   return m.ask({ask:`How many ${b} sweets were left?`,answer:x,context:[`A container had ${T} ${a} and ${b} sweets altogether.`,`After ${r} ${b} sweets were taken out, there were ${k===2?'twice':`${k} times`} as many ${a} sweets as ${b} sweets in the container.`],
    clue:'Take away the sweets that were removed first. What is left is the total of the two kinds in the new ratio.',start:`Subtract ${r} from ${T}.`,
    steps:[['Total left.',`${T} − ${r} = ${T-r}`],[`There are ${k} units of ${a} sweets and 1 unit of ${b} sweets, so the total is ${1+k} units.`,`${T-r} ÷ ${1+k} = ${x}`]],
    slips:[{value:k*x,slip:'the other kind was given',say:`That is the number of ${a} sweets left. The question asks about the ${b} sweets.`}]});
  }},
 {id:'p6-ratio-two-gave-away',family:'ratio:F042',from:[101587],title:'Two people give away amounts in a ratio',objective:'Find the starting amounts from their total and difference, then use units for what is given away and what is left.',skillIds:['P6.S.RATIO.05','P4.S.MD.03'],
  make:m=>{
   const [P1,P2]=two(m.r),thing=m.r.pick(['sweets','stickers','marbles','stamps']),
    z=m.until(()=>{const I=m.r.int(40,150),u=m.r.int(3,20),[a,b]=[m.r.int(1,5),m.r.int(1,5)],mult=m.r.int(2,4);if(!coprime(a,b)||a===b)return null;const rest=I-b*u;if(rest<=0)return null;const J=mult*rest+a*u,d=J-I;return d>=4&&d<=40&&(I+J)%2===0&&mult*b!==a?{I,u,a,b,mult,J,d,rest}:null;},w=>w!==null)!,
    {I,u,a,b,mult,J,d,rest}=z,S=I+J,Jend=mult*rest,gave=b*u;
   return m.pair({ask:`(a) How many ${thing} did ${P2} give away? (b) How many ${thing} did ${P1} have in the end?`,context:[`${P1} and ${P2} had ${S} ${thing} altogether. ${P1} had ${d} more ${thing} than ${P2}.`,`${P1} and ${P2} each gave away some ${thing}. The ratio of the number ${P1} gave away to the number ${P2} gave away was ${a} : ${b}.`,`Then ${P1} had ${mult===2?'twice':`${mult} times`} as many ${thing} as ${P2}.`],
    clue:'Find how many each person had at first. Then call what the first person gave away a units and what the second gave away b units.',start:`Start with the total ${S} and the difference ${d}.`,
    steps:[[`${P2} had.`,`(${S} − ${d}) ÷ 2 = ${I}`],[`${P1} had.`,`${I} + ${d} = ${J}`],[`In units: ${P1} gave away ${a} units and ${P2} gave away ${b} units. ${P1} was left with ${J} − ${a} units, ${P2} with ${I} − ${b} units.`,`${J} − ${a} units = ${mult} × (${I} − ${b} units)`],['Solve for 1 unit.',`${mult*I-J} = ${mult*b-a} units, so 1 unit = ${u}`],[`(a) ${P2} gave away.`,`${b} × ${u} = ${gave}`],[`(b) ${P1} in the end.`,`${J} − ${a} × ${u} = ${Jend}`]]},
    [gave,Jend],[`(a) ${thing} given away`,`(b) ${thing} in the end`]);
  }},
 {id:'p6-ratio-changes-same-total',family:'ratio:F035',from:[34276],title:'Percentage changes with the same total',objective:'Work back from the final ratio in units, then use the fact that the total did not change.',skillIds:['P6.S.PCT.02','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(2),z=m.r.pick(CONSERVED),{p,g,r,b,n,a,R,Gb}=z,set=m.r.pick([{c:['red','blue','green'],t:'marbles'},{c:['yellow','white','pink'],t:'beads'},{c:['black','grey','orange'],t:'buttons'}]),who=m.r.pick(NAMES),[c1,c2,c3]=set.c;
   const ctx=[`${who} had some ${c1}, ${c2} and ${c3} ${set.t}.`,`${who} took out ${R} ${c1} ${set.t}, gave away ${p}% of the ${c2} ${set.t} and increased the number of ${c3} ${set.t} by ${g}%.`,`The total number of ${set.t} was the same before and after.`,`In the end, the ratio of the number of ${c1} ${set.t} to the number of ${c2} ${set.t} to the number of ${c3} ${set.t} was ${r} : ${b} : ${n}.`];
   const bf=fraction(100*b,100-p),gf=fraction(100*n,100+g),gained=fraction(n*g,100+g),lost=fraction(b*p,100-p),common:[string,string][]=[
    [`${cap(c2)} at first. The ${c2} ${set.t} left are ${100-p}% of them.`,`${b} ÷ ${fraction(100-p,100)} = ${bf} units`],
    [`${cap(c3)} at first. The ${c3} ${set.t} in the end are ${100+g}% of them.`,`${n} ÷ ${fraction(100+g,100)} = ${gf} units`],
    [`The ${c3} ${set.t} gained and the ${c2} ${set.t} lost, in units.`,`${n} − ${gf} = ${gained} units; ${bf} − ${b} = ${lost} units`],
    [`The total stayed the same, so the ${c1} ${set.t} taken out are the gain minus the loss.`,`${gained} − ${lost} = ${fraction(R,a)} units`],
    ['Find 1 unit.',`${R} ÷ ${fraction(R,a)} = ${a}`]];
   if(!v)return m.ask({ask:`What fraction of the ${set.t} were ${c1} at first? Give your answer in simplest form.`,answer:fraction(r*a+R,(r+b+n)*a),context:ctx,extra:{requireSimplified:true},
    clue:`Let the numbers in the end be units. Find how many units each colour was at first. The total stayed the same, so what the ${c1} lost equals the gain minus the loss of the others.`,start:`The ${c2} ${set.t} left are ${100-p}% of the ${c2} at first.`,
    steps:[...common,[`${cap(c1)} at first, and the total.`,`${r} × ${a} + ${R} = ${r*a+R}; (${r} + ${b} + ${n}) × ${a} = ${(r+b+n)*a}`],['Write the fraction.',`${r*a+R}/${(r+b+n)*a} = ${fraction(r*a+R,(r+b+n)*a)}`]],
    slips:[{value:fraction(r,r+b+n),slip:'the ratio in the end was used',say:`That is the fraction in the end. At first there were ${R} more ${c1} ${set.t}.`}]});
   return m.ask({ask:`By how many did the number of ${c3} ${set.t} increase?`,answer:n*a-Gb,unit:set.t,context:ctx,
    clue:`Let the numbers in the end be units. Find how many units the ${c3} ${set.t} were at first. The total stayed the same, so use the ${c1} ${set.t} taken out to find 1 unit.`,start:`The ${c3} ${set.t} in the end are ${100+g}% of the ${c3} at first.`,
    steps:[...common,[`The increase in ${c3} ${set.t}.`,`${gained} × ${a} = ${n*a-Gb}`]],
    slips:[{value:R,slip:'the number of red taken out was given',say:`That is how many ${c1} ${set.t} were taken out. The question asks about the ${c3} ${set.t}.`}]});
  }},
 {id:'p6-ratio-mixed-relations',family:'ratio:F051',from:[71115],title:'Times as many and more than, with a total',objective:'Write three amounts using one unit and the extra amounts, then use the total.',skillIds:['P6.S.RATIO.05','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),[A,B,C]=three(m),thing=m.r.pick(['stickers','marbles','stamps','coins']);
   if(!v){
    const x=m.r.int(4,30),k=m.r.int(2,4),d=m.r.int(2,20),T=x+k*x+k*x+d;
    return m.ask({ask:`How many ${thing} does ${C} have?`,answer:k*x+d,context:[`${A}, ${B} and ${C} have ${T} ${thing} altogether.`,`${B} has ${k===2?'twice':`${k} times`} as many ${thing} as ${A}. ${C} has ${d} more ${thing} than ${B}.`],
     clue:`Let ${A}’s ${thing} be 1 unit. Show ${B} and ${C} in units, with the extra ${d}.`,start:`${A} is 1 unit, ${B} is ${k} units and ${C} is ${k} units and ${d} more.`,
     steps:[['Units altogether.',`1 + ${k} + ${k} = ${1+2*k} units`],[`The total without the extra ${d}.`,`${T} − ${d} = ${T-d}`],['Find 1 unit.',`${T-d} ÷ ${1+2*k} = ${x}`],[`${C} has ${k} units and ${d} more.`,`${k} × ${x} + ${d} = ${k*x+d}`]],
     slips:[{value:x,slip:'the value of 1 unit was given',say:`That is ${A}’s number. The question asks about ${C}.`}]});
   }
   const x=m.r.int(8,40),d=m.r.int(2,12),e=m.r.int(2,Math.min(7,x-2)),T=3*x+d-e;
   return m.ask({ask:`How many ${thing} does ${B} have?`,answer:x+d,context:[`${A}, ${B} and ${C} have ${T} ${thing} altogether.`,`${B} has ${d} more ${thing} than ${A}. ${C} has ${e} fewer ${thing} than ${A}.`],
    clue:`Compare each person with ${A}. Change the total so that all three have the same number as ${A}.`,start:`If ${B} had ${d} fewer and ${C} had ${e} more, all three would have the same as ${A}.`,
    steps:[['Change the total so that all three are equal to the first.',`${T} − ${d} + ${e} = ${T-d+e}`],[`Find ${A}’s number.`,`${T-d+e} ÷ 3 = ${x}`],[`${B} has ${d} more.`,`${x} + ${d} = ${x+d}`]],
    slips:[{value:x,slip:`${A}’s number was given`,say:`That is ${A}’s number. ${B} has ${d} more.`}]});
  }},
 {id:'p6-cuboid-square-base-face',family:'new:cuboid-square-base-face',from:[16200],title:'Cuboid with a square base and a side face',objective:'Use the area of a square base to find its side, then use the area of a side face to find the height.',skillIds:['P6.S.VOL.03','P6.S.VOL.02'],
  make:m=>{
   const v=m.variant(3),[s,h]=m.until(()=>[m.r.int(3,14),m.r.int(3,20)],t=>t[0]!==t[1]),A=s*s,F=s*h;
   const ctx=[`A cuboid has a square base of area ${A} cm².`,`One of its side faces has an area of ${F} cm².`];
   const find:[string,string][]=[['Find the side of the square base.',`${s} × ${s} = ${A}, so the side is ${s} cm`],['A side face is the side of the base times the height. Divide to find the height.',`${F} ÷ ${s} = ${h} cm`]];
   if(v===0)return m.ask({ask:'Find the height of the cuboid.',answer:h,unit:'cm',context:ctx,clue:'The base is a square, so find its side first. A side face is the side of the base times the height.',start:`Which number multiplied by itself makes ${A}?`,steps:find,});
   if(v===1)return m.ask({ask:'Find the volume of the cuboid.',answer:A*h,unit:'cm³',context:ctx,clue:'Volume is base area times height. Find the height first.',start:`The base is a square of area ${A} cm². Find its side.`,steps:[...find,['Multiply the base area by the height.',`${A} × ${h} = ${A*h} cm³`]],slips:[{value:A*F,slip:'the two areas were multiplied',say:'Volume is base area times height, and the height is a length.'}]});
   return m.ask({ask:'Find the total length of all the edges of the cuboid.',answer:8*s+4*h,unit:'cm',context:ctx,clue:'A cuboid with a square base has 8 edges of the base side length and 4 edges of the height.',start:`Find the side of the square base and then the height.`,steps:[...find,['8 edges are the length of the side of the base and 4 edges are the height.',`8 × ${s} + 4 × ${h} = ${8*s+4*h} cm`]],slips:[{value:4*s+4*h,slip:'only four edges of the base were counted',say:'Each of the top and the bottom has 4 equal edges, so there are 8 of the base side length.'}]});
  }},
];
export default define(6,PATTERNS);
