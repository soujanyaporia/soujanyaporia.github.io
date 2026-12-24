import {define,type Pattern} from './define';
import {figure,type FigureItem} from './figure';
import {num,plain,two,NAMES} from '../core/kit';

/** Whole-number and ratio types from Primary 6 papers, fifth set. */
const M='−';
const WORDS=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
const facs=(n:number)=>{const f:number[]=[];for(let i=1;i<=n;i++)if(n%i===0)f.push(i);return f;};
const sigma=(n:number)=>facs(n).reduce((a,b)=>a+b,0);
const three=(m:{r:{shuffle:<T,>(a:T[])=>T[]}})=>m.r.shuffle([...NAMES]).slice(0,3);

/** A line with `steps` equal spaces: numbers under two marks and arrows with letters over the unknown marks. */
function line(steps:number,labels:[number,string][],unknown:[number,string][]){
 const items:FigureItem[]=[{k:'line',p:[[0,0],[steps,0]]}];
 for(let i=0;i<=steps;i++)items.push({k:'line',p:[[i,-.25],[i,.25]]});
 for(const [i,t] of labels)items.push({k:'text',at:[i,-.85],t});
 for(const [at,letter] of unknown)items.push({k:'line',p:[[at,1.5],[at,.35]],arrow:true},{k:'text',at:[at,1.95],t:letter});
 return figure(`A number line with ${steps} equal spaces. Counting from the left end, which is mark 0, ${labels.map(([i,t])=>`mark ${i} is labelled ${t}`).join(' and ')}. ${unknown.map(([at,l])=>`An arrow labelled ${l} points to mark ${at}.`).join(' ')}`,items);
}

const PATTERNS:Pattern[]=[
 {id:'p6-alg5-category-difference',family:'whole-numbers:F011',from:[17069],title:'Difference between two kinds in a second group',objective:'Use the difference in totals and in one kind to find how two kinds differ in a second group.',skillIds:['P3.S.AS.01','P6.S.ALG.02'],
  make:m=>{
   const v=m.variant(2),[x,y]=m.r.pick([['Box X','Box Y'],['Bag P','Bag Q'],['Tray A','Tray B'],['Shelf M','Shelf N']]),[k1,k2,item]=m.r.pick([['red','green','pens'],['blue','yellow','beads'],['white','brown','eggs'],['red','blue','marbles']]);
   const {D,r,g}=m.until(()=>({D:m.r.int(4,24)*5,r:m.r.int(2,8)*5,g:m.r.int(3,18)*5}),t=>v===0?t.g+t.D-2*t.r>=10&&t.D>t.r:t.g-t.D-2*t.r>=10&&t.D>=10);
   const ans=v===0?g+D-2*r:g-D-2*r;
   const more=v===0;
   return m.ask({ask:`How many more ${k2} ${item} than ${k1} ${item} does ${y} have?`,answer:ans,
    context:[`${x} and ${y} hold only ${k1} ${item} and ${k2} ${item}.`,`${y} has ${D} ${more?'more':'fewer'} ${item} than ${x}.`,`${y} has ${r} more ${k1} ${item} than ${x}.`,`${x} has ${g} more ${k2} ${item} than ${k1} ${item}.`],
    clue:`Compare ${y} with ${x} one kind at a time. See how much the gap between the two kinds changes.`,
    start:more?`${y} has ${D} more ${item} in all, and ${r} of the extra ones are ${k1}. How many of the extra ones are ${k2}?`:`${y} has ${D} fewer ${item} in all, but ${r} more ${k1} ${item}. How many fewer ${k2} ${item} is that?`,
    steps:more?[[`${y} has ${D} more ${item}, and ${r} of the extra ones are ${k1}. Find how many more ${k2} ${item} ${y} has than ${x}.`,`${D} ${M} ${r} = ${D-r}`],[`The gap between ${k2} and ${k1} grows by the extra ${k2} less the extra ${k1}.`,`${D-r} ${M} ${r} = ${D-2*r}`],[`Add this to the gap in ${x}.`,`${g} + ${D-2*r} = ${ans}`]]
     :[[`${y} has ${D} fewer ${item} but ${r} more ${k1}. So it has this many fewer ${k2} ${item}.`,`${D} + ${r} = ${D+r}`],[`The gap between ${k2} and ${k1} shrinks by the fewer ${k2} and by the extra ${k1}.`,`${D+r} + ${r} = ${D+2*r}`],[`Take this away from the gap in ${x}.`,`${g} ${M} ${D+2*r} = ${ans}`]],
    slips:more?[{value:g+D-r,slip:'the change in the first kind was left out of the gap',say:`${y} has ${D-r} more ${k2} ${item} than ${x}, but ${r} more ${k1} ${item} as well. Take both changes into account.`},{value:g+D,slip:'the change in the first kind was ignored',say:`${y} also has ${r} more ${k1} ${item}. Think about how both kinds change.`}]
     :[{value:g-D-r,slip:'the extra first kind was left out',say:`${y} also has ${r} more ${k1} ${item}. Take that into account too.`},{value:g-D,slip:'the change in the first kind was ignored',say:`${y} also has ${r} more ${k1} ${item}. Think about how both kinds change.`}]});
  }},
 {id:'p6-alg5-missing-factors',family:'whole-numbers:F013',from:[26964],title:'Find the missing factors of a number from a list',objective:'Use the number of factors and the factors given to find the number, then list its other factors.',skillIds:['P4.S.FACT.01'],
  make:m=>{
   const v=m.variant(2),hide=v===0?2:1;
   const {n,list,gone}=m.until(()=>{const n=m.r.pick([24,30,36,40,42,45,48,54,56,60,63,64,70,72,75,80,84,88,90,96,100]),f=facs(n),inner=f.slice(1,-1),idx=m.r.shuffle(inner.map((_,i)=>i)).slice(0,hide).sort((a,b)=>a-b),gone=idx.map(i=>inner[i]),list=f.filter(x=>!gone.includes(x));return {n,list,gone};},
    t=>{const k=facs(t.n).length,mx=Math.max(...t.list);let c=0;for(let z=mx;z<=3000;z+=mx)if(facs(z).length===k&&t.list.every(s=>z%s===0))c++;return c===1&&k<=12;});
   const k=facs(n).length,shown=list.length>1?`${list.slice(0,-1).join(', ')} and ${list[list.length-1]}`:String(list[0]);
   const context=[`A number has ${k} factors.`,`${WORDS[list.length]} of its factors are ${shown}.`];
   const steps:[string,string][]=[[`A number is its own largest factor, so the number is ${n}.`,`largest factor shown = ${n}`],[`List all the factors of ${n} in pairs.`,facs(n).join(', ')],[`Pick out the ones that are not in the given list.`,gone.join(' and ')]];
   if(v===0)return m.pair({ask:'What are the other two factors? Give the smaller one first.',context,clue:'The largest factor of a number is the number itself. List all its factors and see which are missing.',start:`The largest factor shown is ${n}. Find every factor of ${n} and count them: there should be ${k}.`,steps},[gone[0],gone[1]],['Smaller factor','Larger factor']);
   return m.ask({ask:'What is the other factor?',answer:gone[0],context,clue:'The largest factor of a number is the number itself. List all its factors and see which one is missing.',start:`The largest factor shown is ${n}. Find every factor of ${n} and count them: there should be ${k}.`,steps:[steps[0],steps[1],[`Pick out the one that is not in the given list.`,String(gone[0])]]});
  }},
 {id:'p6-alg5-factor-sum-addend',family:'whole-numbers:F015',from:[34254],title:'Add to the sum of the factors to make a multiple',objective:'Add up all the factors of a number, then find what must be added to get a multiple of another number.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(2),{n,d}=m.until(()=>({n:m.r.int(6,45),d:m.r.pick([5,7,8,9,11,12])}),t=>{const s0=sigma(t.n),x0=(t.d-s0%t.d)%t.d;return s0%t.d!==0&&s0<=140&&t.n>5&&x0>=2&&!facs(t.n).includes(x0)&&x0!==s0%t.d;}),f=facs(n),s=sigma(n),x=(d-s%d)%d;
   const context=[`A number is the sum of all the factors of ${n}.`];
   const steps:[string,string][]=[[`List all the factors of ${n}.`,f.join(', ')],[`Add them to find the number.`,`${f.join(' + ')} = ${s}`],[`${s} divided by ${d} leaves a remainder of ${s%d}. Find what is needed to reach the next multiple of ${d}.`,`${d} ${M} ${s%d} = ${x}`]];
   const slipA=(sigma(n)-n),slipB=(s-1),xs=[...new Set([(d-slipA%d)%d,(d-slipB%d)%d,s%d])].filter(c=>c>0&&c!==x);
   if(v===0){
    const pool=Array.from({length:12},(_,i)=>i+1).filter(c=>(s+c)%d!==0),wrong=[...xs.filter(c=>pool.includes(c)),...m.r.shuffle(pool)];
    return m.choose({ask:`Which of these can be added to the number to change it into a multiple of ${d}?`,context,answer:x,clue:'First find the number by adding all the factors, including 1 and the number itself.',start:`The factors of ${n} are ${f.join(', ')}.`,steps:[steps[0],steps[1],[`Test each choice: the sum plus the choice must divide by ${d}.`,`${s} + ${x} = ${s+x} = ${(s+x)/d} × ${d}`]],
     slips:[{value:(d-slipA%d)%d,slip:`${n} itself was left out of the sum`,say:`Every number is a factor of itself. Add ${n} too.`},{value:(d-slipB%d)%d,slip:'1 was left out of the sum',say:'1 is a factor of every number. Add it too.'}]},wrong.slice(0,3));
   }
   return m.ask({ask:`What is the smallest number that can be added to it to change it into a multiple of ${d}?`,context,answer:x,clue:'First find the number by adding all the factors, including 1 and the number itself.',start:`The factors of ${n} are ${f.join(', ')}.`,steps,
    slips:[{value:s%d,slip:'the remainder was given',say:`${s%d} is what is left over. Find how much more is needed to reach the next multiple of ${d}.`},{value:(d-slipA%d)%d,slip:`${n} itself was left out of the sum`,say:`Every number is a factor of itself. Add ${n} too.`}]});
  }},
 {id:'p6-alg5-undo-doubling-gifts',family:'whole-numbers:F017',from:[38514],title:'Work backwards from equal amounts after gifts that double',objective:'Undo two gifts, each of which doubled the receiver, to find how many each child had at first.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(3),[A,B,C]=three(m),item=m.r.pick(['stickers','cards','marbles','stamps']),k=m.r.int(2,15),e=4*k,T=3*e;
   const who=v===0?B:v===1?A:C,ans=v===0?3*k:v===1?7*k:2*k;
   return m.ask({ask:`How many ${item} did ${who} have at first?`,answer:ans,context:[`${A}, ${B} and ${C} had ${num(T)} ${item} altogether.`,`${A} gave ${B} some ${item}. After receiving them, ${B} had twice as many ${item} as ${B} had before.`,`Then ${B} gave ${C} some ${item}. After receiving them, ${C} had twice as many ${item} as ${C} had before.`,`In the end, the three children had the same number of ${item}.`],
    clue:'Work backwards from the end. When a child ends up with double, the child had half before, and the gift was that half.',start:`In the end, each child had ${num(T)} ÷ 3 = ${e} ${item}.`,
    steps:[['Find how many each child had in the end.',`${num(T)} ÷ 3 = ${e}`],[`Undo the gift to ${C}. ${C} had half of ${e} before, and ${B} gave away that half.`,`${e} ÷ 2 = ${e/2}; ${B} before giving = ${e} + ${e/2} = ${e*3/2}`],[`Undo the gift to ${B}. ${B} had half of ${e*3/2} before, and ${A} gave away that half.`,`${e*3/2} ÷ 2 = ${e*3/4}; ${A} before giving = ${e} + ${e*3/4} = ${e*7/4}`],[`Read off the answer for ${who}.`,`${who} had ${ans} at first`]],
    slips:[{value:e,slip:'the equal share at the end was given',say:'That is what each child had in the end. Work backwards through the gifts.'},{value:v===1?e:e*3/2,slip:'only one gift was undone',say:'Both gifts changed the amounts. Undo each one, starting with the last.'}]});
  }},
 {id:'p6-alg5-number-line-sum',family:'other:F000',from:[42975],title:'Sum of two values read from a number line',objective:'Work out what one space is worth, read two marks, and add their values.',skillIds:['P5.S.WN.01','P4.S.DEC.01'],
  make:m=>{
   const v=m.variant(2),steps=v===0?10:8;
   const {step,base,i,j,a,b}=m.until(()=>{const step=v===0?m.r.pick([2,3,4,5,6,8,10,12,15,20,25,50]):m.r.pick([0.1,0.2,0.25,0.5,1.5,2.5,0.4]),base=m.r.int(0,8)*step,i=m.r.int(0,3),j=i+m.r.int(3,5),a=m.r.int(0,steps),b=m.r.int(0,steps);return {step,base,i,j,a,b};},t=>t.j<=steps&&![t.i,t.j].includes(t.a)&&![t.i,t.j].includes(t.b)&&t.a<t.b&&Math.abs(2*t.base+(t.a+t.b)*t.step-steps)>1e-9&&![t.i,t.j].some(w=>Math.abs(Math.round((t.base+w*t.step)*1000)/1000-Math.round((2*t.base+(t.a+t.b)*t.step)*1000)/1000)<1e-9));
   const val=(k:number)=>Math.round((base+k*step)*1000)/1000,ans=Math.round((val(a)+val(b))*1000)/1000;
   return m.ask({ask:'Find the sum of X and Y.',context:['The marks on the number line are equally spaced.'],picture:line(steps,[[i,num(val(i))],[j,num(val(j))]],[[a,'X'],[b,'Y']]),answer:ans,
    clue:'Find the value of one space first. Then count spaces from a labelled mark to X and to Y.',start:`From ${num(val(i))} to ${num(val(j))} there are ${j-i} spaces.`,
    steps:[['Find one space.',`(${num(val(j))} ${M} ${num(val(i))}) ÷ ${j-i} = ${num(step)}`],[`Find X: ${Math.abs(a-i)} spaces ${a>i?'right':'left'} of ${num(val(i))}.`,`${num(val(i))} ${a>i?'+':M} ${Math.abs(a-i)} × ${num(step)} = ${num(val(a))}`],[`Find Y: ${Math.abs(b-i)} spaces ${b>i?'right':'left'} of ${num(val(i))}.`,`${num(val(i))} ${b>i?'+':M} ${Math.abs(b-i)} × ${num(step)} = ${num(val(b))}`],['Add the two values.',`${num(val(a))} + ${num(val(b))} = ${num(ans)}`]],
    slips:[{value:val(a),slip:'only X was given',say:'The question asks for X and Y added together.'},{value:val(a+b),slip:'the mark numbers were added',say:'Add the values of the marks, not the counts of spaces.'}]});
  }},
 {id:'p6-alg5-transfer-difference-ratio',family:'whole-numbers:F029',from:[82261],title:'Start amount from a gap, a gift and a new ratio',objective:'Use how a gift changes the gap, and the new ratio, to work out how many one person had at first.',skillIds:['P6.S.RATIO.03','P6.S.RATIO.01'],
  make:m=>{
   const v=m.variant(2),[S,J]=two(m.r),item=m.r.pick(['stickers','cards','marbles','stamps','badges']);
   const {j,k,t}=m.until(()=>({j:m.r.int(8,40),k:m.r.int(2,5),t:m.r.int(3,15)}),z=>(v===0?(z.k-1)*z.j-2*z.t>=5:z.j>z.t+2)&&[(z.k-1)*z.j,z.k*z.j,z.j].every(x=>x!==(v===0?z.k*z.j-z.t:z.k*z.j+z.t)));
   const D=v===0?(k-1)*j-2*t:(k-1)*j+2*t,ans=v===0?k*j-t:k*j+t;
   const gap=v===0?D+2*t:D-2*t;
   return m.ask({ask:`How many ${item} did ${S} have at first?`,answer:ans,
    context:[`${S} had ${D} more ${item} than ${J} at first.`,v===0?`${J} gave ${t} ${item} to ${S}.`:`${S} gave ${t} ${item} to ${J}.`,`Now ${S} has ${k} times as many ${item} as ${J}.`],
    clue:'A gift between two people changes the gap by twice the gift. The new ratio then shows how many units the new gap is.',start:`After the gift the gap between them is ${v===0?`${D} + 2 × ${t}`:`${D} ${M} 2 × ${t}`} = ${gap}.`,
    steps:[[`The gap ${v===0?'grows':'shrinks'} by twice the gift, because one person ${v===0?'gains':'loses'} ${t} and the other ${v===0?'loses':'gains'} ${t}.`,`${D} ${v===0?'+':M} 2 × ${t} = ${gap}`],[`${S} has ${k} times as many as ${J}, so the gap is ${k-1} ${k-1===1?'unit':'units'} and ${J} has 1 unit.`,`${gap} ÷ ${k-1} = ${j}`],[`${S} now has ${k} units.`,`${k} × ${j} = ${k*j}`],[`Undo the gift to find how many ${S} had at first.`,`${k*j} ${v===0?M:'+'} ${t} = ${ans}`]],
    slips:[{value:k*j,slip:`the amount ${S} has now was given`,say:`That is what ${S} has now. Undo the gift to find the amount at first.`},{value:v===0?k*j+t:k*j-t,slip:'the gift was undone the wrong way',say:`${v===0?`${S} received`:`${S} gave away`} the ${item}, so go the other way when you work backwards.`}]});
  }},
 {id:'p6-alg5-count-fraction-conditions',family:'whole-numbers:F032',from:[86165],title:'Count the numbers that fit fraction and remainder clues',objective:'Turn clues about a fraction of a number into tests on multiples and remainders, then count the numbers that pass.',skillIds:['P4.S.FACT.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2);
   const p=m.until(()=>{const a=m.r.pick([2,3,4]),c=m.r.pick([2,3,5]),b=m.r.pick([3,4,5,6]),d=m.r.pick([3,4,5]),r=m.r.int(1,d-1),M1=m.r.pick([6,8,9,12,15]),lo=m.r.int(4,15)*5,hi=lo+m.r.int(6,12)*5,step=v===0?a*c:M1;
    const cand:number[]=[];for(let n=lo+1;n<hi;n++)if(n%step===0)cand.push(n);const ok=cand.filter(n=>n%b===0&&(n/b)%d===r);
    return {a,c,b,d,r,M1,lo,hi,step,cand,ok};},z=>z.ok.length>=1&&z.ok.length<=4&&z.cand.length>=3&&z.cand.length<=9&&![z.lo,z.hi].some(n=>z.ok.includes(n))&&![z.a,z.c,z.step,z.M1,z.lo,z.hi].includes(z.ok.length));
   const first=v===0?`When 1/${p.a} of the number is divided by ${p.c}, the result is a whole number.`:`The number is a multiple of ${p.M1}.`;
   const test=(n:number)=>n%p.b!==0?`${n} ÷ ${p.b} is not a whole number`:`${n} ÷ ${p.b} = ${n/p.b}, and ${n/p.b} ÷ ${p.d} leaves ${(n/p.b)%p.d}`;
   return m.ask({ask:'How many possibilities are there for the number?',answer:p.ok.length,
    context:[`A whole number is between ${p.lo} and ${p.hi}.`,first,`1/${p.b} of the number is a whole number. When this whole number is divided by ${p.d}, the remainder is ${p.r}.`],
    clue:'Turn each clue into a test on the number. Use the first clue to list the numbers that could work, then test each one.',start:v===0?`1/${p.a} of the number divided by ${p.c} is a whole number means the number is a multiple of ${p.a} × ${p.c} = ${p.step}.`:`List the multiples of ${p.M1} between ${p.lo} and ${p.hi}.`,
    steps:[[`List the multiples of ${p.step} between ${p.lo} and ${p.hi}.`,p.cand.join(', ')],[`Test each one against the last clue.`,p.cand.map(test).join('; ')],[`Count the numbers that pass.`,`${p.ok.join(', ')}: ${p.ok.length}`]],
    slips:[{value:p.cand.length,slip:'the last clue was not used',say:'Those numbers only pass the first clue. Test them against the last clue as well.'},{value:p.ok.length+1,slip:'one number was counted that fails a test',say:'Check each number against both clues again.'}]});
  }},
 {id:'p6-alg5-ratio-percent-total',family:'new:ratio-percent-total',from:[79753],title:'Original total from a ratio and percentage changes',objective:'Use units from a ratio, apply percentage changes to some parts, and work back from the new total to the original.',skillIds:['P6.S.RATIO.03','P6.S.PCT.02'],
  make:m=>{
   const v=m.variant(2),[A,B,C]=three(m);
   const z=m.until(()=>{const [a,b,c]=m.r.pick([[2,3,5],[3,4,5],[4,7,10],[2,5,8],[3,5,7],[1,3,4]]),u=m.r.pick([100,200,250,300,400,500]),p=m.r.pick([10,20,25,50]),q=m.r.pick([10,20,25,40]);
    return {a,b,c,u,p,q,newTotal:(a*u*(100+p)+b*u*(100-q))/100+c*u};},t=>Number.isInteger(t.newTotal)&&Number.isInteger(t.a*t.u*t.p/100)&&Number.isInteger(t.b*t.u*t.q/100)&&t.a*t.u%1===0);
   const {a,b,c,u,p,q,newTotal}=z,na=a*(100+p)/100,nb=b*(100-q)/100,units=na+nb+c,total=(a+b+c)*u,ask=v===0?total:a*u;
   return m.ask({ask:v===0?'Find the total monthly salary of the three before the changes.':`Find ${A}’s monthly salary before the change.`,answer:ask,unit:'dollars',
    context:[`The ratio of ${A}’s salary to ${B}’s salary to ${C}’s salary is ${a} : ${b} : ${c}.`,`${A}’s salary is then increased by ${p}%.`,`${B}’s salary is then decreased by ${q}%.`,`${C}’s salary stays the same.`,`The new total monthly salary of the three is $${num(newTotal)}.`],
    clue:'Share the original salaries in units. Change the units of the two salaries that change, then find the new total in units.',start:`${A} has ${a} units, ${B} has ${b} units and ${C} has ${c} units at first.`,
    steps:[[`${A} now has ${100+p}% of ${a} units.`,`${a} × ${(100+p)/100} = ${plain(na)} units`],[`${B} now has ${100-q}% of ${b} units.`,`${b} × ${(100-q)/100} = ${plain(nb)} units`],[`${C} still has ${c} units. Find the new total in units.`,`${plain(na)} + ${plain(nb)} + ${c} = ${plain(units)} units`],[`Find the value of 1 unit.`,`${num(newTotal)} ÷ ${plain(units)} = ${u}`],v===0?[`The original total is ${a+b+c} units.`,`${a+b+c} × ${u} = ${num(total)}`]:[`${A} had ${a} units at first.`,`${a} × ${u} = ${num(a*u)}`]],
    slips:[{value:newTotal,slip:'the new total was given back',say:'That is the new total. The question asks about the salaries before the changes.'},{value:v===0?(a+b+c)*newTotal/(a+b+c):(a*newTotal)/(a+b+c),slip:'the new total was shared in the old ratio',say:'The ratio is for the old salaries. After the changes the parts are no longer in that ratio.'}]});
  }},
];
export default define(6,PATTERNS);
