import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {gcd,lcm,fraction,num,plain,two,NAMES,type Slip} from '../core/kit';

/** Primary 4 fractions and decimals: fractions between others, decimal clues, midpoints, bar models, divided figures and fixed-fraction changes. */
const slip=(value:string|number,what:string,say:string):Slip=>({value,slip:what,say});
const fr=(n:number,d:number)=>`${n}/${d}`;
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const simple={requireSimplified:true};
const coprime=(a:number,b:number)=>gcd(a,b)===1;
const lcmAll=(...a:number[])=>a.reduce(lcm,1);
/** Every fraction in lowest terms with a bottom number from 2 to 12 that is smaller than 1. */
const POOL:[number,number][]=[];for(let d=2;d<=12;d++)for(let n=1;n<d;n++)if(coprime(n,d))POOL.push([n,d]);
/** A decimal from a count of thousandths, without trailing zeros. */
const dec=(thousandths:number)=>plain(thousandths/1000);

const PATTERNS:Pattern[]=[
 /* ---------- A fraction between two given fractions ---------- */
 {id:'p4-fraction-between',family:'read:p4-027',from:[25927,27258],title:'Fit a fraction between two others',objective:'Rename fractions over a common bottom number to find the missing top number in an ordered list, or a fraction that meets a limit.',skillIds:['P3.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const z=m.until(()=>{const b=m.r.pick([2,3,4,5,6,8,10]),e=m.r.pick([2,3,4,5,6,8,10]),d=m.r.pick([6,8,9,10,12]),a=m.r.int(1,b-1),c=m.r.int(1,e-1);return {b,e,d,a,c};},
     k=>{if(!coprime(k.a,k.b)||!coprime(k.c,k.e)||k.b===k.e||k.d===k.b||k.d===k.e||k.a*k.e<=k.c*k.b)return false;let n0=0,cnt=0;for(let n=1;n<k.d;n++)if(n*k.b<k.a*k.d&&k.c*k.d<n*k.e){cnt++;n0=n;}return cnt===1&&n0>0&&k.a/k.b-k.c/k.e<0.35&&lcmAll(k.b,k.d,k.e)<=24;});
    const {b,e,d,a,c}=z;let n=0;for(let i=1;i<d;i++)if(i*b<a*d&&c*d<i*e)n=i;
    const dec_=m.r.int(0,1)===0,D=lcmAll(b,d,e),hi=a*D/b,lo=c*D/e,step=D/d;
    return m.ask({ask:'What is the missing top number?',context:[`The three fractions below are arranged in ${dec_?'decreasing':'increasing'} order. The top number of the middle fraction is missing.`],
     show:dec_?`${fr(a,b)}, ?/${d}, ${fr(c,e)}`:`${fr(c,e)}, ?/${d}, ${fr(a,b)}`,answer:n,
     clue:`Write all three fractions with the same bottom number. Then the top numbers can be compared.`,start:`Use ${D} as the bottom number. ${fr(a,b)} and ${fr(c,e)} can both be written with it.`,
     steps:[[`Write the two known fractions with ${D} as the bottom number.`,`${fr(a,b)} = ${fr(hi,D)}, ${fr(c,e)} = ${fr(lo,D)}`],...(step===1?[[`The middle top number must be between ${lo} and ${hi}. Only one number fits.`,`${n}`] as [string,string]]:[[`Over ${D}, the middle top number is ${step} times the missing number. It must be between ${lo} and ${hi}.`,`${lo} < ? × ${step} < ${hi}`] as [string,string],['Find the only multiple that fits.',`${n} × ${step} = ${n*step}`] as [string,string]]),['The missing top number is',String(n)]],
     slips:[slip(n+1,'the next top number was used','Put your fraction in the list. Check that all three are still in order.'),...(n>1?[slip(n-1,'the top number just before was used','Put your fraction in the list. Check that all three are still in order.')]:[])]});
   }
   const A=m.r.pick(NAMES),thing=m.r.pick(['pizza','cake','watermelon','pie']);
   const z=m.until(()=>{const b=m.r.pick([3,4,5,6,8]),a=m.r.int(Math.ceil(b/2),b-1),g=gcd(b-a,b),lc=(b-a)/g,ld=b/g,q=m.r.int(3,12),p=m.r.int(1,q-1);return {a,b,lc,ld,p,q};},
    k=>coprime(k.a,k.b)&&coprime(k.p,k.q)&&k.p*k.ld<k.lc*k.q&&k.lc/k.ld-k.p/k.q<0.14&&k.q!==k.ld&&lcmAll(k.b,k.ld,k.q)<=24&&POOL.filter(([n,d])=>n*k.ld>k.lc*d&&n/d-k.lc/k.ld<0.2&&!(n===k.a&&d===k.b)).length>=2);
   const {a,b,lc,ld,p,q}=z,above=m.r.shuffle(POOL.filter(([n,d])=>n*ld>lc*d&&n/d-lc/ld<0.2&&!(n===a&&d===b))).slice(0,2),wrong:[number,number][]=[[lc,ld],...above];
   const ans=fr(p,q),D=lcmAll(b,ld,q);
   return m.choose({ask:`Which fraction of the ${thing} could ${A} eat?`,context:[`${A} wants to eat some of a ${thing}. More than ${fr(a,b)} of the ${thing} must be left.`],answer:ans,
    clue:`First find the fraction that would be left. What fraction must be eaten so that exactly ${fr(a,b)} is left?`,start:`If ${fr(a,b)} is left, then 1 − ${fr(a,b)} is eaten.`,
    steps:[[`If exactly ${fr(a,b)} were left, this much would be eaten.`,`1 − ${fr(a,b)} = ${fr(b-a,b)}${ld===b?'':` = ${fr(lc,ld)}`}`],[`To leave more than ${fr(a,b)}, ${A} must eat less than ${fr(lc,ld)}. Write the choices with ${D} as the bottom number.`,`${fr(lc,ld)} = ${fr(lc*D/ld,D)}`],[`Only one choice is smaller than that.`,`${ans} = ${fr(p*D/q,D)}`],[`So ${A} could eat this fraction.`,ans]],
    slips:[slip(fr(lc,ld),'exactly the fraction that leaves the limit was chosen',`If ${A} eats ${fr(lc,ld)}, exactly ${fr(a,b)} is left, not more than ${fr(a,b)}.`),...above.map(([n,d])=>slip(fr(n,d),'more was eaten than allowed',`${fr(n,d)} is too much to eat. Then less than ${fr(a,b)} would be left.`))]},wrong.map(([n,d])=>fr(n,d)));
  }},

 /* ---------- Decimal from place-value clues ---------- */
 {id:'p4-decimal-from-clues',family:'read:p4-040',from:[21414,103330],title:'Find the decimal from place-value clues',objective:'Use a range and clues about the value of each digit to work out a decimal with three decimal places.',skillIds:['P4.S.DEC.01','P4.S.DEC.02'],
  make:m=>{
   const narrow=m.variant(2)===0,[A]=two(m.r);
   const digs=m.until(()=>m.r.shuffle([2,3,4,5,6,7,8,9]).slice(0,4),d=>!narrow||d[2]<=4);
   const [o,t,h,k]=digs,x=o+t/10+h/100+k/1000,ans=dec(Math.round(x*1000));
   const sayPlace=(d:number,place:number,style:number)=>{
    const val=['',`0.${d}`,`0.0${d}`,`0.00${d}`][place],fracs=['',`${d}/10`,`${d}/100`,`${d}/1000`][place],names=['','tenths','hundredths','thousandths'][place];
    return style===0?`The digit ${d} is in the ${names} place.`:style===1?`The value of the digit ${d} is ${val}.`:`The digit ${d} stands for ${fracs}.`;
   };
   const styles=m.r.shuffle([0,1,2]);
   const clues=narrow?[sayPlace(h,2,styles[0]),sayPlace(k,3,styles[1])]:[sayPlace(t,1,styles[0]),sayPlace(h,2,styles[1]),sayPlace(k,3,styles[2])];
   const range=narrow?`It is greater than ${plain(o+(10*t-5)/100)} but smaller than ${plain(o+(10*t+5)/100)}.`:`It is greater than ${o} but smaller than ${o+1}.`;
   const swapped=dec(Math.round((o+t/10+k/100+h/1000)*1000));
   return m.ask({ask:'What is the number?',context:[`${A} thinks of a number with 3 decimal places. ${range}`,clues.join(' ')],answer:ans,
    clue:'Use the range to find the ones and tenths. Then place each other digit by its value.',start:narrow?`Which tenths digit makes a number between ${plain(o+(10*t-5)/100)} and ${plain(o+(10*t+5)/100)} once you know the hundredths digit?`:`The number is between ${o} and ${o+1}, so the ones digit is ${o}.`,
    steps:[[`The range gives the ones digit.`,`Ones digit = ${o}`],...(narrow?[[`The hundredths digit is ${h}. Between ${plain(o+(10*t-5)/100)} and ${plain(o+(10*t+5)/100)} a hundredths digit of ${h} means the tenths digit is ${t}.`,`${o}.${t}${h}…`] as [string,string]]:[[`Put each digit in its place.`,`Tenths ${t}, hundredths ${h}, thousandths ${k}`] as [string,string]]),[`Write the digit ${k} in the thousandths place.`,`${o}.${t}${h}${k}`],['The number is',ans]],
    slips:[slip(swapped,'the hundredths and thousandths digits were swapped','Check the place of each digit again. The clue tells you which place it is in.'),slip(dec(Math.round((o+t/10+h/100)*1000)),'the thousandths digit was left out','The number has 3 decimal places. Write the last digit too.')]});
  }},

 /* ---------- Order fractions and decimals together ---------- */
 {id:'p4-order-fractions-decimals',family:'read:p4-041',from:[1142,58156],title:'Order fractions and decimals together',objective:'Write fractions over 10, 100 and 1000 as decimals and order them with decimals.',skillIds:['P4.S.DEC.02','P4.S.DEC.03'],
  make:m=>{
   const up=m.variant(2)===0;
   const z=m.until(()=>{const a=m.r.int(1,9),b=m.r.int(1,9),ab=a*10+b,fracs=m.r.shuffle([10,100,1000]).slice(0,2);
    const decs:[string,number][]=[[`0.${a}`,a*100],[`0.${a}${b}`,ab*10],[`0.${a}0${b}`,a*100+b],[`0.0${a}${b}`,ab]];
    const items:[string,number][]=[...fracs.map(f=>[`${ab}/${f}`,ab*1000/f] as [string,number]),...m.r.shuffle(decs).slice(0,2)];
    return {items,ab,a,b};},k=>new Set(k.items.map(i=>i[1])).size===4&&k.items.every(i=>i[1]<=9999));
   const {items,ab}=z,sorted=[...items].sort((x,y)=>up?x[1]-y[1]:y[1]-x[1]),text=(l:[string,number][])=>l.map(i=>i[0]).join(', ');
   const ans=text(sorted),shown=m.r.shuffle([...items]);
   const cands=[[...sorted].reverse(),[sorted[1],sorted[0],sorted[2],sorted[3]],[sorted[0],sorted[1],sorted[3],sorted[2]],[sorted[0],sorted[2],sorted[1],sorted[3]]].map(text).filter(t=>t!==ans);
   const wrong=cands.slice(0,3);
   return m.choose({ask:`Arrange these numbers from the ${up?'smallest to the greatest':'greatest to the smallest'}.`,show:shown.map(i=>i[0]).join('   '),answer:ans,
    clue:'Write every number as a decimal. Then compare the digits from the biggest place down.',start:`${fr(ab,10)} means ${ab} tenths, ${fr(ab,100)} means ${ab} hundredths and ${fr(ab,1000)} means ${ab} thousandths.`,
    steps:[['Write every number as a decimal.',shown.filter(i=>i[0].includes('/')).map(i=>`${i[0]} = ${dec(i[1])}`).join(', ')],['Compare the ones, then the tenths, then the hundredths.',sorted.map(i=>dec(i[1])).join(up?' < ':' > ')],[`Write the numbers in this order.`,ans]],
    slips:[slip(wrong[0],'the order was reversed',`That is the ${up?'greatest to the smallest':'smallest to the greatest'} order. Read the question again.`),...(wrong[1]?[slip(wrong[1],'two numbers were in the wrong order','Compare the two numbers that are next to each other by changing them to decimals.')]:[])]},wrong);
  }},

 /* ---------- Capacity from a change in how full a container is ---------- */
 {id:'p4-capacity-two-levels',family:'read:p4-044',from:[69908,82732],title:'Capacity from a change in how full it is',objective:'Use the amount added or used between two fractions of a container to find the capacity, the amount at first or the space left.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3),[A]=two(m.r);
   const scene=m.r.pick([{obj:'fuel tank',liq:'fuel',unit:'ℓ',lo:40,hi:90,round:1,use:'added',use2:'used'},{obj:'water tank',liq:'water',unit:'ℓ',lo:120,hi:400,round:10,use:'added',use2:'used'},{obj:'milk bottle',liq:'milk',unit:'ml',lo:600,hi:2000,round:10,use:'poured in',use2:'drank'},{obj:'juice jug',liq:'juice',unit:'ml',lo:800,hi:2400,round:50,use:'poured in',use2:'drank'}]);
   const grow=v!==1,bottoms=[2,3,4,5,6,8,10,12];
   const pairs:{a:number;b:number;c:number;d:number;L:number;full:number[]}[]=[];
   for(const b of bottoms)for(const d of bottoms){
    if(b===d||Math.max(b,d)%Math.min(b,d)!==0)continue;
    const L=lcm(b,d);
    for(let a=1;a<b;a++)for(let c=1;c<d;c++){
     const p=a*L/b,q=c*L/d,gap=Math.abs(q-p);if(!coprime(a,b)||!coprime(c,d)||gap<2||(grow?q<=p:q>=p))continue;
     const full:number[]=[];for(let C=Math.ceil(scene.lo/scene.round)*scene.round;C<=scene.hi;C+=scene.round){const X=gap*C/L;if(C%L===0&&X%scene.round===0&&X>=(scene.unit==='ml'?50:2))full.push(C);}
     if(full.length)pairs.push({a,b,c,d,L,full});
    }
   }
   const {a,b,c,d,L,full}=m.r.pick(pairs),C=m.r.pick(full),u=C/L,p=a*L/b,q=c*L/d,X=Math.abs(q-p)*u,gap=Math.abs(q-p);
   const first=`The ${scene.obj} was ${fr(a,b)} full.`,second=`After ${A} ${grow?scene.use:scene.use2} ${num(X)} ${scene.unit} of ${scene.liq}, it was ${fr(c,d)} full.`;
   const ans=v===0?(L-q)*u:v===1?p*u:C;
   const ask=v===0?`How much more ${scene.liq} is needed to fill the ${scene.obj}?`:v===1?`How much ${scene.liq} was in the ${scene.obj} at first?`:`How much ${scene.liq} does the ${scene.obj} hold when it is full?`;
   const stepsHead:[string,string][]=[[`Write both fractions with ${L} as the bottom number.`,[b===L?'':`${fr(a,b)} = ${fr(p,L)}`,d===L?'':`${fr(c,d)} = ${fr(q,L)}`].filter(Boolean).join(', ')],[`The ${scene.liq} ${grow?'added':'used'} is the difference, ${gap} out of ${L} equal parts.`,`${gap} parts = ${num(X)} ${scene.unit}`],['Find the amount in 1 part.',`${num(X)} ÷ ${gap} = ${num(u)} ${scene.unit}`]];
   const tail:[string,string][]=v===0?[[`The ${scene.obj} is ${fr(q,L)} full, so ${L-q} parts are empty.`,`${L-q} × ${num(u)} = ${num(ans)} ${scene.unit}`]]:v===1?[[`At first the ${scene.obj} had ${p} parts.`,`${p} × ${num(u)} = ${num(ans)} ${scene.unit}`]]:[[`The whole ${scene.obj} is ${L} parts.`,`${L} × ${num(u)} = ${num(ans)} ${scene.unit}`]];
   return m.ask({ask,context:[first,second],answer:ans,unit:scene.unit,
    clue:'The amount added or used is the difference between the two fractions. Find what one equal part is worth.',start:`Write ${fr(a,b)} and ${fr(c,d)} with the same bottom number first.`,steps:[...stepsHead,...tail],
    slips:[slip(X,'the amount added or used was given',`${num(X)} ${scene.unit} is only the difference between the two levels. Find one part first.`),slip(v===2?q*u:C,v===2?'the amount in the container at the end was given':'the capacity was given',v===2?'That is how much is in the container now. It is not full yet.':'That is how much the whole container holds. Read what is asked.'),slip(v===1?q*u:p*u,'the amount at the wrong level was found','Check which level the question asks about.')]});
  }},

 /* ---------- Midpoint of two decimals ---------- */
 {id:'p4-decimal-midpoint',family:'read:p4-059',from:[41756,66352],title:'Halfway between two decimals',objective:'Halve the gap between two decimals to find the number exactly halfway, or use the halfway number to find an end.',skillIds:['P4.S.DEC.05','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(3),step=m.r.pick([100,10]),lo=m.r.int(11,step===100?90:900)*step,gap=(2*m.r.int(0,6)+1)*step,hi=lo+gap,half=gap/2,md=lo+half;
   const line:FigureItem[]=[{k:'line',p:[[0,0],[12,0]]},...[2,6,10].flatMap((x,i)=>[{k:'line' as const,p:[[x,-0.5],[x,0.5]] as Pt[]},{k:'text' as const,at:[x,1.5] as Pt,t:['A','M','B'][i]}]),{k:'equal',a:[2,0],b:[6,0]},{k:'equal',a:[6,0],b:[10,0]},{k:'text',at:[2,-1.6],t:dec(lo)}];
   if(v===2)return m.ask({ask:'What number is at B?',answer:dec(hi),context:[`On the number line, A is ${dec(lo)}. M is ${dec(md)}. M is exactly halfway between A and B.`],
    picture:figure(`A number line with A, M and B. M is halfway between A and B. A is ${dec(lo)} and M is ${dec(md)}.`,[...line,{k:'text',at:[6,-1.6],t:dec(md)}]),
    clue:'The distance from A to M is the same as the distance from M to B.',start:`Find how far ${dec(md)} is from ${dec(lo)}.`,
    steps:[['Find the distance from A to M.',`${dec(md)} − ${dec(lo)} = ${dec(half)}`],['Add the same distance to M.',`${dec(md)} + ${dec(half)} = ${dec(hi)}`]],
    slips:[slip(dec(md+2*half),'the whole distance was added twice','The distance from M to B is the same as from A to M. Add it just once.'),slip(dec(half),'the distance was given','That is the distance between the marks. Add it to M.')]});
   const ends:Slip[]=[slip(dec(half),'only half of the gap was given','That is how far M is from each end. Add it to the smaller number.'),slip(dec(lo+gap),'the whole gap was added','That takes you to the other end. Add only half of the gap.')];
   const steps:[string,string][]=[['Find the gap between the two numbers.',`${dec(hi)} − ${dec(lo)} = ${dec(gap)}`],['Halve the gap.',`${dec(gap)} ÷ 2 = ${dec(half)}`],['Add half of the gap to the smaller number.',`${dec(lo)} + ${dec(half)} = ${dec(md)}`]];
   const common={answer:dec(md),clue:'The halfway number is the same distance from both numbers.',start:`Work out ${dec(hi)} − ${dec(lo)} first.`,steps,slips:ends};
   if(v===0)return m.ask({...common,ask:'What number is at M?',context:[`On the number line, A is ${dec(lo)} and B is ${dec(hi)}. M is exactly halfway between A and B.`],
    picture:figure(`A number line with A, M and B. M is halfway between A and B. A is ${dec(lo)} and B is ${dec(hi)}.`,[...line,{k:'text',at:[10,-1.6],t:dec(hi)}])});
   return m.ask({...common,ask:`What number is exactly halfway between ${dec(lo)} and ${dec(hi)}?`});
  }},

 /* ---------- Choose the bar model ---------- */
 {id:'p4-fraction-bar-model',family:'read:p4-062',from:[66353,41766],title:'Choose the model for a fraction story',objective:'Check the number of equal parts, the shaded parts and the labels to choose the model that fits a story.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(2),A=m.r.pick(NAMES),[thing,kind,other]=m.r.pick([['muffins','chocolate','plain'],['beads','red','blue'],['balloons','yellow','green'],['cards','new','old'],['stickers','star','heart'],['flowers','pink','white']]);
   const d=m.r.pick([3,4,5,6,7,8]),n=m.until(()=>m.r.int(1,d-1),x=>coprime(x,d)),N=d*m.r.int(3,12);
   type Bar={parts:number;shaded:number;span:number;q?:'shaded'|'rest';what:string};
   const right:Bar={parts:d,shaded:n,span:d,...(v===1?{q:'rest' as const}:{}),what:''};
   const bars:Bar[]=[right,
    v===0?{...right,shaded:d-n,what:'the wrong number of parts is shaded'}:{...right,q:'shaded',what:'the question mark is on the wrong part'},
    {...right,parts:d+1,span:d+1,what:'the bar has the wrong number of parts'},
    {...right,span:n,what:'the total is not on the whole bar'}];
   const order=m.r.shuffle(bars),letters=['A','B','C','D'];
   const items:FigureItem[]=order.flatMap((b,i)=>{const y=-i*7,w=30/b.parts,out:FigureItem[]=[{k:'text',at:[-9,y+1],t:`Model ${letters[i]}`},
     ...range(b.shaded).map(j=>({k:'poly' as const,p:rect(j*w,y,w,2),fill:'a' as const})),...range(b.parts).map(j=>({k:'poly' as const,p:rect(j*w,y,w,2),fill:'none' as const})),
     {k:'side',a:[0,y+2],b:[b.span*w,y+2],t:`${N} ${thing}`,bar:true}];
    if(b.q)out.push({k:'text',at:[b.q==='rest'?(b.shaded*w+30)/2:b.shaded*w/2,y+1],t:'?',big:true});
    return out;});
   const name=(b:Bar)=>`Model ${letters[order.indexOf(b)]}`;
   return m.choose({ask:v===0?'Which model matches the story?':`Which model shows how to find the number of ${other} ${thing}?`,answer:name(right),
    context:[`${A} has ${N} ${thing}. ${fr(n,d)} of them are ${kind}.${v===1?` The rest are ${other}.`:''}`,`In each model, the shaded parts stand for the ${kind} ${thing}.`],
    picture:figure(`Four bar models, A to D. ${order.map((b,i)=>`Model ${letters[i]}: ${b.parts} equal parts, ${b.shaded} shaded, ${N} ${thing} marked over ${b.span===b.parts?'the whole bar':`${b.span} ${b.span===1?'part':'parts'}`}${b.q?`, a question mark in the ${b.q==='rest'?'unshaded':'shaded'} parts`:''}.`).join(' ')}`,items),
    clue:'Check three things: how many equal parts, how many are shaded, and where each label is.',start:`${fr(n,d)} means ${n} out of ${d} equal parts.`,
    steps:[[`The whole bar stands for all ${N} ${thing}, cut into ${d} equal parts.`],[`Shade ${n} of the ${d} parts for the ${kind} ${thing}.${v===1?` The question mark goes on the other ${d-n}.`:''}`],['Only one model does all of this.',name(right)]],
    slips:bars.slice(1).map(b=>slip(name(b),b.what,`Look again: ${b.what}.`))},bars.slice(1).map(name));
  }},

 /* ---------- Fraction closest to one ---------- */
 {id:'p4-fraction-closest-one',family:'read:p4-063',from:[29242,88936],title:'Which fraction is closest to 1?',objective:'Find how far each fraction is from 1 and compare those small gaps.',skillIds:['P4.S.FRAC.01','P3.S.FRAC.03'],
  make:m=>{
   const v=m.variant(3);
   const all:[number,number][]=[];for(let d=3;d<=12;d++)for(let n=1;n<(v===2?2*d:d);n++)if(n!==d&&coprime(n,d)&&Math.abs(d-n)<=(v===0?1:3)&&n/d>0.5&&n/d<1.5)all.push([n,d]);
   const gapOf=([n,d]:[number,number])=>Math.abs(d-n)/d;
   const set=m.until(()=>m.r.shuffle(all).slice(0,4).sort((x,y)=>gapOf(x)-gapOf(y)),s=>gapOf(s[1])-gapOf(s[0])>0.005&&new Set(s.map(x=>x[0]/x[1])).size===4&&(v!==1||s.slice(1).some(x=>x[1]-x[0]>1))&&(v!==2||s.some(x=>x[0]>x[1])&&s.some(x=>x[0]<x[1])));
   const [best,...rest]=set,ans=fr(...best),gapText=([n,d]:[number,number])=>fr(Math.abs(d-n),d);
   return m.choose({ask:'Which fraction is closest to 1?',answer:ans,
    clue:'Find the gap between each fraction and 1. The smallest gap wins.',start:`${fr(...rest[0])} is ${gapText(rest[0])} away from 1. Find the other gaps.`,
    steps:[['Find how far each fraction is from 1.',set.map(x=>`${fr(...x)}: ${gapText(x)}`).join(', ')],['Compare the gaps. Give them the same top number or bottom number if you need to.',`${gapText(best)} is the smallest gap`],['So the closest fraction is',ans]],
    slips:rest.map(x=>slip(fr(...x),'the gap to 1 is bigger',`${fr(...x)} is ${gapText(x)} away from 1. Another fraction has a smaller gap.`))},rest.map(x=>fr(...x)));
  }},

 /* ---------- Fractions of a divided figure ---------- */
 {id:'p4-divided-figure-parts',family:'read:p4-064',from:[80654,88719],title:'Name the parts of a divided rectangle',objective:'Use halves and identical parts to write each part of a figure as a fraction of the whole.',skillIds:['P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3),k=m.r.pick(v===2?[3,5]:[2,3,5]),flipX=m.r.int(0,1)===1,flipY=m.r.int(0,1)===1,W=12,H=12;
   const X=(x:number)=>flipX?W-x:x,Y=(y:number)=>flipY?H-y:y,pt=(x:number,y:number):Pt=>[X(x),Y(y)],cutY=H/(k+1);
   const part=(x0:number,y0:number,x1:number,y1:number,t:string):FigureItem[]=>[{k:'poly',p:[pt(x0,y0),pt(x1,y0),pt(x1,y1),pt(x0,y1)],fill:'none'},{k:'text',at:pt((x0+x1)/2,(y0+y1)/2),t}];
   const items=[...part(0,0,6,6,'A'),...part(0,6,6,12,'B'),...part(6,0,12,cutY,'C'),...part(6,cutY,12,12,'D')];
   const context=[`A square is cut into 4 parts, A, B, C and D. A and B are identical. A and B together make half of the square. C and D make the other half. D is ${k} times as large as C.`];
   const picture=figure(`A square cut into two halves. One half is cut into two identical parts A and B. The other half is cut into a small part C and a part D, ${k} times as large as C.`,items);
   const whole=2*(k+1),C=fraction(1,whole),D=fraction(k,whole);
   const first:[string,string][]=[[`C and D make 1 half. Cut that half into ${k+1} equal pieces: C is 1 piece and D is ${k}.`,`1 + ${k} = ${k+1}`],[`The whole square has twice as many of these pieces.`,`${k+1} × 2 = ${whole}`]];
   const common={context,picture,clue:'Cut the figure into small pieces of the same size as C.',start:`C and D together are 1/2 of the square. They make ${k+1} pieces the size of C.`};
   if(v<2){const ans=v===0?C:D;return m.ask({...common,ask:`What fraction of the square is ${v===0?'C':'D'}? Give your answer in its simplest form.`,answer:ans,extra:simple,
    steps:[...first,[`${v===0?'C is 1 piece':`D is ${k} pieces`} out of ${whole}.`,ans]],
    slips:[slip(fraction(v===0?1:k,k+1),'the fraction of one half was given',`That is the fraction of the half. The question asks about the whole square.`),slip(v===0?D:C,'the other part was found',`Check which letter the question asks about.`)]});}
   const value:Record<string,number>={A:whole/4,B:whole/4,C:1,D:k},pairs=[['A','C'],['A','D'],['A','B'],['C','D']],target=m.r.pick(['A and C','A and D']),sum=(p:string[])=>value[p[0]]+value[p[1]],label=(p:string[])=>p.join(' and '),goal=pairs.find(p=>label(p)===target)!,want=fraction(sum(goal),whole);
   const others=pairs.filter(p=>sum(p)!==sum(goal));
   return m.choose({...common,ask:`Which two parts together make ${want} of the square?`,answer:target,
    steps:[...first,['Write the other parts in the same pieces.',`A = ${whole/4} pieces, B = ${whole/4} pieces`],[`Change ${want} to pieces and find the pair.`,`${want} = ${sum(goal)} pieces = ${value[goal[0]]} + ${value[goal[1]]}`],['The two parts are',target]],
    slips:others.map(p=>slip(label(p),'the pair makes a different fraction',`${label(p)} make ${fraction(sum(p),whole)} of the square. Add the parts again.`))},others.map(label));
  }},

 /* ---------- Deduce fractions from clues ---------- */
 {id:'p4-fraction-clues',family:'read:p4-065',from:[109004,99850],title:'Work out fractions from clues',objective:'Use clues about size, sums and differences to work out which fraction is which.',skillIds:['P4.S.FRAC.01','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3);
   if(v<2){
    const [A]=two(m.r),b=m.r.pick([3,4,5,7,8,9,11]),a=m.until(()=>m.r.int(1,b-1),x=>coprime(x,b)),M=m.r.int(1,8),w=M+1,top=b-a,f=fr(top,b),diff=`${M} ${fr(a,b)}`;
    const ans=v===0?f:`${w} ${f}`;
    return m.ask({ask:v===0?'What is the proper fraction?':'What is the sum of the two numbers? Give your answer as a mixed number.',answer:ans,extra:v===0?simple:{requireMixed:true},
     context:[`${A} writes down a whole number smaller than 10 and a proper fraction.`,`The whole number minus the fraction is ${diff}.`],
     clue:'A proper fraction is less than 1. So the whole number is just above the answer to the subtraction.',start:`${diff} is between ${M} and ${w}. Which whole number did ${A} start with?`,
     steps:[[`Less than 1 was taken away to get ${diff}, so the whole number is the next one.`,`${w}`],['Find the fraction that was taken away.',`${w} − ${diff} = ${f}`],...(v===1?[['Add the two numbers.',`${w} + ${f} = ${ans}`] as [string,string]]:[])],
     slips:v===0?[slip(fr(a,b),'the fraction part of the difference was copied',`Check: ${w} − ${fr(a,b)} is not ${diff}. Find what must be taken from ${w}.`)]:[slip(`${M} ${f}`,'the wrong whole number was used',`The whole number must be bigger than ${diff}.`)]});
   }
   const den=m.r.pick([8,10,12]),names=m.r.shuffle(NAMES).slice(0,5);
   const tops=m.until(()=>m.r.shuffle(range(2*den-1).map(i=>i+1).filter(x=>x!==den)).slice(0,5).sort((x,y)=>x-y),t=>{const mid=t.slice(1,4),pairs=[[0,1],[0,2],[1,2]].filter(([i,j])=>(mid[i]+mid[j])%den===0);return pairs.length===1;});
   const show=(t:number)=>{const g=gcd(t,den),n=t/g,d=den/g;return n>d?`${Math.floor(n/d)} ${n%d}/${d}`:`${n}/${d}`;};
   const mid=tops.slice(1,4),[i,j]=[[0,1],[0,2],[1,2]].find(([i,j])=>(mid[i]+mid[j])%den===0)!,left=mid[3-i-j];
   const [small,big,p,q,last]=names,cards=m.r.shuffle(tops).map(show),sum=(mid[i]+mid[j])/den,others=tops.filter(t=>t!==left).map(show);
   return m.choose({ask:`Which card does ${last} hold?`,answer:show(left),
    context:[`Five children each hold one of these cards: ${cards.join(', ')}.`,`${small} has the smallest card. ${big} has the largest card. ${p}’s card and ${q}’s card add up to ${sum}. ${last} has the card that is left.`],
    clue:'Write all the cards with the same bottom number. Then use one clue at a time.',start:`Use ${den} as the bottom number for every card.`,
    steps:[['Write the cards in order, with the same bottom number.',tops.map(t=>fr(t,den)).join(', ')],[`Take away the smallest card for ${small} and the largest card for ${big}.`,mid.map(t=>fr(t,den)).join(', ')],[`Find the two that add up to ${sum}.`,`${fr(mid[i],den)} + ${fr(mid[j],den)} = ${sum}`],[`The card left for ${last} is`,show(left)]],
    slips:[slip(show(mid[i]),'a card from the pair was chosen',`That card is one of the two that add up to ${sum}. ${last} has the card that is left over.`),slip(show(tops[0]),'the smallest card was chosen',`${small} has that card.`),slip(show(tops[4]),'the largest card was chosen',`${big} has that card.`)]},others,5);
  }},

 /* ---------- Least score when the best three of four count ---------- */
 {id:'p4-best-three-scores',family:'read:p4-087',from:[2668],title:'The score needed when the best three count',objective:'Add the two best scores and subtract from the target to find the least score still needed.',skillIds:['P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(2),step=v===0?10:1,[A]=two(m.r),game=m.r.pick(['diving','skating','gymnastics','archery']);
   const z=m.until(()=>{const s=range(3).map(()=>m.r.int(600/step,960/step)*step),need=m.r.int(700/step,990/step)*step,o=[...s].sort((x,y)=>y-x);return {s,need,o,T:o[0]+o[1]+need};},k=>new Set(k.s).size===3&&k.need>k.o[2]&&k.s[0]+k.s[1]+k.s[2]<k.T);
   const {s,need,o,T}=z,d=(h:number)=>plain(h/100),score=(h:number)=>(h/100).toFixed(v===0?1:2),total=o[0]+o[1];
   return m.ask({ask:`What is the least score ${A} needs in Round 4?`,answer:d(need),
    context:[`In a ${game} contest there are 4 rounds. Only the best 3 scores are added. ${A} needs a total of at least ${score(T)} points to win a medal.`,...(v===0?[`${A} scored ${score(s[0])}, ${score(s[1])} and ${score(s[2])} points in the first 3 rounds.`]:[])],
    ...(v===1?{picture:table(`${A}'s scores so far`,['Round 1','Round 2','Round 3'],[s.map(score)])}:{}),
    clue:'Only 3 scores count. Which old score will the new one replace?',start:`Pick the two highest of ${score(s[0])}, ${score(s[1])} and ${score(s[2])}.`,
    steps:[['The new score takes the place of the lowest one. Add the two highest scores.',`${d(o[0])} + ${d(o[1])} = ${d(total)}`],['Find what is still needed.',`${d(T)} − ${d(total)} = ${d(need)}`]],
    slips:[slip(d(Math.max(0,T-s[0]-s[1]-s[2])),'all three old scores were added','Only 3 scores are counted in the end. Leave out the lowest old score.')]});
  }},

 /* ---------- How many tenths, hundredths or thousandths ---------- */
 {id:'p4-count-decimal-units',family:'read:p4-088',from:[114654],title:'How many tenths or hundredths are in a number?',objective:'Rewrite every digit of a decimal as a count of tenths, hundredths or thousandths.',skillIds:['P4.S.DEC.01'],
  make:m=>{
   const v=m.variant(3),places=m.r.int(1,3),unit=['','tenths','hundredths','thousandths'][places],size=10**places,count=m.until(()=>m.r.int(size+2,size*(places===3?5:10)-1),x=>x%10!==0),x=plain(count/size),ones=Math.floor(count/size);
   if(v<2){
    const ask=v===0?`How many ${unit} are there in ${x}?`:`${x} is the same as how many ${unit}?`;
    return m.ask({ask,answer:count,
     clue:`Think how many ${unit} make 1 one. Then count the ${unit} in each part of the number.`,start:`1 one is ${num(size)} ${unit}.`,
     steps:[[`Change the ones into ${unit}.`,`${ones} × ${size} = ${ones*size}`],[`Add the ${unit} after the decimal point.`,`${ones*size} + ${count-ones*size} = ${count}`]],
     slips:[slip(count%10,`only the ${unit} digit was given`,`That is only the digit in the ${unit} place. Count the ${unit} in the whole number.`),slip(count-ones*size,'the ones were left out',`The ones can be changed into ${unit} too.`)]});
   }
   const take=m.r.int(0,ones-1),left=count-take*size;
   return m.ask({ask:'What is the missing number?',answer:left,context:[`${x} = ${take} ones and ? ${unit}`],
    clue:`Take the ones away first. Change what is left into ${unit}.`,start:take?`Take ${take} away from ${x}.`:`There are no ones on the right, so change all of ${x} into ${unit}.`,
    steps:[['Find what is left after the ones.',`${x} − ${take} = ${plain(left/size)}`],[`1 one is ${size} ${unit}. Change what is left into ${unit}.`,`${plain(left/size)} = ${left} ${unit}`]],
    slips:[slip(count,'the ones were counted again',`${take} ones are already written. Count only what is left.`),slip(count%size,'some ones were left out',`Check how many ones are still not counted.`)]});
  }},

 /* ---------- Decimal closest to a number ---------- */
 {id:'p4-decimal-closest',family:'read:p4-089',from:[19028],title:'Which decimal is closest?',objective:'Find the gap between each decimal and a given number, then choose the smallest gap.',skillIds:['P4.S.DEC.02','P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(2),target=v===0?m.r.pick([500,1000,300,2000,700,1500]):m.r.pick([1000,2000,3000,5000]),unit=v===0?'':m.r.pick([' m',' kg',' ℓ']),d=(t:number)=>plain(t/1000);
   const gap=(t:number)=>Math.abs(t-target);
   const set=m.until(()=>range(4).map(()=>{const s=m.r.pick([100,10,1]);return target+(m.r.int(0,1)?1:-1)*m.r.int(1,Math.floor(200/s))*s;}).sort((a,b)=>gap(a)-gap(b)),a=>gap(a[1])>gap(a[0])&&new Set(a).size===4&&a.some(x=>x>target)&&a.some(x=>x<target)&&new Set(a.map(x=>(d(x).split('.')[1]??'').length)).size>1);
   const [best,...rest]=set,ans=d(best)+unit,shown=d(target)+unit;
   return m.choose({ask:`Which of these is closest to ${shown}?`,answer:ans,
    clue:'Find how far each one is from the number. The smallest gap wins.',start:`Find the gap between ${d(set[1])} and ${d(target)}.`,
    steps:[['Subtract the smaller number from the bigger one to find each gap.',m.r.shuffle(set).map(x=>`${d(x)}: ${d(gap(x))}`).join(', ')],['Choose the smallest gap.',`${d(gap(best))}`],['So the closest is',ans]],
    slips:rest.map(x=>slip(d(x)+unit,'this gap is bigger',`${d(x)} is ${d(gap(x))} away from ${d(target)}. Another one is nearer.`))},rest.map(x=>d(x)+unit));
  }},

 /* ---------- Both groups cut by the same fraction ---------- */
 {id:'p4-same-fraction-sold',family:'read:p4-095',from:[109248],title:'Both groups lose the same fraction',objective:'See that the difference shrinks by the same fraction, find one unit after the change and work back to the start.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(2),[A]=two(m.r),[place,x,y]=m.r.pick([['books','story','science'],['stamps','old','new'],['cards','red','blue'],['shells','white','brown'],['marbles','big','small']]);
   const den=m.r.pick([2,3,4,5]),t=m.r.int(3,5),u=m.r.int(3,30),after=(den-1)*u,small=den*u,big=t*small,D=big-small,left=(t-1)*after,sold=fr(1,den),keep=fr(den-1,den),total=big+small;
   const verb=m.r.pick(['gave away','sold']),ans=v===0?total:small;
   return m.ask({ask:v===0?`How many ${place} did ${A} have at first?`:`How many ${y} ${place} did ${A} have at first?`,answer:ans,
    context:[`${A} had ${num(D)} more ${x} ${place} than ${y} ${place}.`,`${A} ${verb} ${sold} of the ${x} ${place} and ${sold} of the ${y} ${place}.`,`Then there were ${t} times as many ${x} ${place} as ${y} ${place}.`],
    clue:`Both groups lost the same fraction. So the difference lost that fraction too.`,start:`After that, ${keep} of the difference of ${num(D)} is left.`,
    steps:[['Find the new difference.',`${keep} of ${num(D)} = ${num(left)}`],[`Draw 1 unit for the ${y} ${place} and ${t} units for the ${x} ${place}. The difference is ${t-1} units.`,`1 unit = ${num(left)} ÷ ${t-1} = ${num(after)}`],[`The ${y} ${place} left are ${keep} of the ${y} ${place} at first.`,`${num(after)} ÷ ${den-1} × ${den} = ${num(small)}`],...(v===0?[[`Add the ${x} ${place}, which were ${num(D)} more.`,`${num(small)} + ${num(small+D)} = ${num(total)}`] as [string,string]]:[])],
    slips:[slip(v===0?(t+1)*after:after,'the number after the change was given',`That is after ${A} ${verb} some. Work back to the start.`),slip(v===0?small:big,v===0?'only one group was given':'the other group was given',v===0?`Add both groups together.`:`Check which group the question asks about.`)]});
  }},

 /* ---------- A measure as a fraction of another in a different unit ---------- */
 {id:'p4-fraction-of-measure',family:'read:p4-096',from:[97899],title:'One measure as a fraction of another',objective:'Change both measures to the same unit, write one over the other and simplify.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(2),[A]=two(m.r);
   const kinds=[{big:'year',bigs:'years',small:'months',per:12},{big:'hour',bigs:'hours',small:'minutes',per:60},{big:'kg',bigs:'kg',small:'g',per:1000},{big:'m',bigs:'m',small:'cm',per:100},{big:'ℓ',bigs:'ℓ',small:'ml',per:1000},{big:'week',bigs:'weeks',small:'days',per:7},{big:'km',bigs:'km',small:'m',per:1000}];
   const stories=[{k:1,max:3,text:(s:string,b:string)=>[`${A} has ${b} to do some work.`,`${A} has used ${s}.`],ask:'What fraction of the time has been used?'},{k:2,max:5,text:(s:string,b:string)=>[`${A} has ${b} of flour.`,`${A} uses ${s} of it.`],ask:'What fraction of the flour is used?'},{k:3,max:3,text:(s:string,b:string)=>[`A ribbon is ${b} long.`,`${A} cuts off ${s}.`],ask:'What fraction of the ribbon is cut off?'},{k:4,max:3,text:(s:string,b:string)=>[`A jug is full with ${b} of water.`,`${A} pours out ${s} of it.`],ask:'What fraction of the water is poured out?'},{k:6,max:8,text:(s:string,b:string)=>[`${A} has to walk ${b}.`,`${A} has walked ${s}.`],ask:'What fraction of the walk is done?'}];
   const story=m.r.pick(stories),kind=v===0?m.r.pick(kinds):kinds[story.k];
   const z=m.until(()=>{const N=m.r.int(1,kind.big==='week'?6:3),q=m.r.int(2,12),p=m.r.int(1,q-1);return {N,p,q,s:N*kind.per*p/q};},k=>coprime(k.p,k.q)&&Number.isInteger(k.s));
   const {N,p,q,s}=z,whole=N*kind.per,bigText=`${N} ${N===1?kind.big:kind.bigs}`,smallText=`${num(s)} ${s===1?kind.small.replace(/s$/,''):kind.small}`,ans=fr(p,q);
   return m.ask({ask:(v===0?`What fraction of ${bigText} is ${smallText}?`:story.ask)+' Give your answer in its simplest form.',answer:ans,extra:simple,...(v===1?{context:story.text(smallText,bigText)}:{}),
    clue:'Change both amounts to the same, smaller unit first.',start:`1 ${kind.big} = ${num(kind.per)} ${kind.small}.`,
    steps:[[`Change ${bigText} into ${kind.small}.`,`${N} × ${num(kind.per)} = ${num(whole)}`],['Write the part over the whole.',`${s}/${whole}`],[`Divide the top and bottom by ${num(s/p)}.`,ans]],
    slips:[slip(fraction(s,kind.per),`only 1 ${kind.big} was used as the whole`,`The whole is ${bigText}, so change all of it into ${kind.small}.`)]});
  }},
];
export default define(4,PATTERNS);
