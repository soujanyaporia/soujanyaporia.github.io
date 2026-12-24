import {define,type Pattern} from './define';
import {figure,type FigureItem} from './figure';
import {NAMES,num,plain,type Slip} from '../core/kit';

/** Primary 5 whole numbers: digit placement, page numbers, number lines, shares with leftovers, free items, arrangements and equal values. */
const slip=(value:string|number,what:string,say:string):Slip=>({value,slip:what,say});
const list=(a:(string|number)[])=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;
const fact=(n:number)=>Array.from({length:n},(_,i)=>n-i).join(' × ');
const f=(n:number):number=>n<=1?1:n*f(n-1);
const digitsIn=(n:number)=>{let t=0;for(let p=1;p<=n;p++)t+=String(p).length;return t;};

/** A number line with equal spaces: labels under two marks and an arrow above the unknown one. */
function line(steps:number,labels:[number,string][],at:number,letter:string){
 const items:FigureItem[]=[{k:'line',p:[[0,0],[steps,0]]}];
 for(let i=0;i<=steps;i++)items.push({k:'line',p:[[i,-.25],[i,.25]]});
 for(const [i,t] of labels)items.push({k:'text',at:[i,-.85],t});
 items.push({k:'line',p:[[at,1.5],[at,.35]],arrow:true},{k:'text',at:[at,1.95],t:letter});
 return figure(`A number line with ${steps} equal spaces. Counting from the left end, which is mark 0, ${labels.map(([i,t])=>`mark ${i} is labelled ${t}`).join(' and ')}. An arrow labelled ${letter} points to mark ${at}.`,items);
}

const PATTERNS:Pattern[]=[
 {id:'p5-n3-digit-sum',family:'whole-numbers:F033',from:[36826],title:'The greatest or least sum from digit cards',objective:'Place digits in the number boxes so that the sum of two numbers is as great or as small as possible.',skillIds:['P4.S.WN.01'],
  make:m=>{
   const v=m.variant(3),k=v===1?5:6,digs=m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,k),d=[...digs].sort((a,b)=>b-a),up=[...d].reverse();
   const shape=v===1?'a 3-digit number and a 2-digit number':'two 3-digit numbers';
   const ctx=[`Use each of the digits ${list(digs)} once only.`,`Make ${shape} and add them.`];
   if(v===1){
    const a=100*d[0]+10*d[1]+d[3],b=10*d[2]+d[4],s=a+b,wa=100*d[0]+10*d[1]+d[2],wb=10*d[3]+d[4];
    return m.ask({ask:'What is the greatest possible sum?',context:ctx,answer:s,
     clue:'To make the sum as great as possible, the biggest digits must go in the places of greatest value.',start:`The hundreds place is only in the 3-digit number. The tens places are in both numbers. Which digits should go in each?`,
     steps:[[`Put the greatest digit, ${d[0]}, in the hundreds place.`,`${d[0]}__`],[`Put the next two digits, ${d[1]} and ${d[2]}, in the two tens places.`,`${d[0]}${d[1]}_ and ${d[2]}_`],[`Put the last two digits, ${d[3]} and ${d[4]}, in the ones places.`,`${a} and ${b}`],['Add the two numbers.',`${a} + ${b} = ${s}`]],
     slips:[slip(wa+wb,'the three greatest digits were put in the 3-digit number','The tens places in both numbers have the same value, so the second and third digits should go one in each number.'),slip(100*up[0]+10*up[1]+up[3]+10*up[2]+up[4],'the smallest sum was found','You need the greatest sum. Put the greatest digits in the places of greatest value.')]});
   }
   const a=v===0?100*d[0]+10*d[2]+d[4]:100*up[0]+10*up[2]+up[4],b=v===0?100*d[1]+10*d[3]+d[5]:100*up[1]+10*up[3]+up[5],s=a+b;
   const big=v===0,o=big?d:up,wrong=100*o[0]+10*o[1]+o[2]+100*o[3]+10*o[4]+o[5],other=big?100*up[0]+10*up[2]+up[4]+100*up[1]+10*up[3]+up[5]:100*d[0]+10*d[2]+d[4]+100*d[1]+10*d[3]+d[5];
   return m.ask({ask:`What is the ${big?'greatest':'least'} possible sum?`,context:ctx,answer:s,
    clue:big?'To make the sum as great as possible, the biggest digits must go in the places of greatest value.':'To make the sum as small as possible, the smallest digits must go in the places of greatest value.',
    start:`There are two hundreds places, two tens places and two ones places. Which two digits go in the hundreds places?`,
    steps:[[`Put the ${big?'greatest':'least'} two digits, ${o[0]} and ${o[1]}, in the hundreds places.`,`${o[0]}__ and ${o[1]}__`],[`Put the next two digits, ${o[2]} and ${o[3]}, in the tens places.`,`${o[0]}${o[2]}_ and ${o[1]}${o[3]}_`],[`Put the last two digits, ${o[4]} and ${o[5]}, in the ones places.`,`${a} and ${b}`],['Add the two numbers.',`${a} + ${b} = ${s}`]],
    slips:[slip(wrong,`all three ${big?'greatest':'least'} digits were put in one number`,'The hundreds places of both numbers have the same value, so each number needs one of the two best digits there.'),slip(other,big?'the least sum was found':'the greatest sum was found',big?'You need the greatest sum. Put the greatest digits in the places of greatest value.':'You need the least sum. Put the smallest digits in the places of greatest value.')]});
  }},
 {id:'p5-n3-page-digits',family:'whole-numbers:F039',from:[109635],title:'How many digits are used to number the pages?',objective:'Count the digits in a run of page numbers by grouping them into 1-digit, 2-digit and 3-digit numbers.',skillIds:['P3.S.MD.03','P4.S.WN.01'],
  make:m=>{
   const v=m.variant(3),[name]=[m.r.pick(NAMES)],thing=m.r.pick(['storybook','scrapbook','album','workbook','diary']);
   if(v===0){
    const n=m.r.int(20,95),ans=digitsIn(n);
    return m.ask({ask:'How many digits are used altogether to print the page numbers?',context:[`${name}'s ${thing} has ${n} pages.`,'The pages are numbered 1, 2, 3 and so on, one number on each page.'],answer:ans,
     clue:'Page numbers with one digit use 1 digit each. Page numbers with two digits use 2 digits each.',start:`Count the 1-digit page numbers first. Then count the page numbers from 10 to ${n}.`,
     steps:[['Pages 1 to 9 have 1 digit each.',`9 × 1 = 9`],[`Pages 10 to ${n} have 2 digits each. There are ${n-9} of them.`,`${n-9} × 2 = ${2*(n-9)}`],['Add the digits.',`9 + ${2*(n-9)} = ${ans}`]],
     slips:[slip(n,'each page number was counted as one digit','Page numbers from 10 upwards have 2 digits.'),slip(2*n,'every page number was counted as 2 digits','Pages 1 to 9 have only 1 digit.'),slip(9+2*(n-10),'page 10 was left out',`Pages 10 to ${n} are ${n-9} pages, not ${n-10}.`)]});
   }
   if(v===1){
    const n=m.r.int(105,260),ans=digitsIn(n);
    return m.ask({ask:'How many digits are used altogether to print the page numbers?',context:[`${name}'s ${thing} has ${n} pages.`,'The pages are numbered 1, 2, 3 and so on, one number on each page.'],answer:ans,
     clue:'Group the page numbers by how many digits they have: 1 digit, 2 digits and 3 digits.',start:`There are 9 pages with 1 digit and 90 pages with 2 digits. How many pages have 3 digits?`,
     steps:[['Pages 1 to 9 have 1 digit each.',`9 × 1 = 9`],['Pages 10 to 99 have 2 digits each. There are 90 of them.',`90 × 2 = 180`],[`Pages 100 to ${n} have 3 digits each. There are ${n-99} of them.`,`${n-99} × 3 = ${3*(n-99)}`],['Add the digits.',`9 + 180 + ${3*(n-99)} = ${ans}`]],
     slips:[slip(3*n,'every page number was counted as 3 digits','Only pages from 100 upwards have 3 digits.'),slip(9+180+3*(n-100),'page 100 was left out',`Pages 100 to ${n} are ${n-99} pages, not ${n-100}.`)]});
   }
   const n=m.until(()=>m.r.int(105,260),x=>x!==180&&x!==189),d=digitsIn(n);
   return m.ask({ask:`How many pages does the ${thing} have?`,context:[`The pages of ${name}'s ${thing} are numbered 1, 2, 3 and so on, one number on each page.`,`${d} digits are used altogether to print the page numbers.`],answer:n,
    clue:'Find how many digits are used up by pages with 1 digit and 2 digits. The digits left over are on 3-digit page numbers.',start:'Pages 1 to 9 use 9 digits. Pages 10 to 99 use 180 digits.',
    steps:[['Pages 1 to 99 use this many digits.',`9 + 180 = 189`],['The digits left belong to pages with 3 digits.',`${d} − 189 = ${d-189}`],['Each of those pages has 3 digits.',`${d-189} ÷ 3 = ${n-99}`],['They are the pages after page 99.',`99 + ${n-99} = ${n}`]],
    slips:[slip(n-99,'the pages up to 99 were not counted','The 3-digit pages come after page 99. Add 99.'),slip(Math.round(d/3),'every page was taken to have 3 digits','Pages 1 to 99 have fewer than 3 digits each.')]});
  }},
 {id:'p5-n3-number-line-unknown',family:'whole-numbers:F040',from:[109645],title:'Find a point on an equally spaced number line',objective:'Work out the value of one space from two labelled marks, then find the value at an unmarked point.',skillIds:['P5.S.WN.01','P4.S.WN.01'],
  make:m=>{
   const v=m.variant(3),S=m.r.pick([8,10,12]),L=m.r.pick(['K','P','Q','R','W']);
   const d=v===0?m.r.pick([2,5,10,20,25,50]):v===1?m.r.pick([100,200,250,500,1000,2000]):m.r.pick([0.1,0.2,0.25,0.5,0.05]);
   const a0=Number((m.r.int(0,12)*d).toFixed(3)),val=(i:number)=>Number((a0+i*d).toFixed(3)),fmt=(x:number)=>v===2?plain(x):num(x);
   const [i,j,k]=m.until(()=>[m.r.int(0,S-2),m.r.int(0,S),m.r.int(0,S)],([i,j,k])=>j-i>=2&&k!==i&&k!==j&&val(k)!==S&&val(k)!==i&&val(k)!==j&&val(k)!==k&&val(k)!==j-i);
   const ans=val(k);
   return m.ask({ask:`What is the value of ${L}?`,context:['The marks on the number line are equally spaced.'],picture:line(S,[[i,fmt(val(i))],[j,fmt(val(j))]],k,L),answer:ans,
    clue:'Find the value of one space first. The difference between two labelled marks is shared by the spaces between them.',start:`Count the spaces between the marks labelled ${fmt(val(i))} and ${fmt(val(j))}.`,
    steps:[[`There are ${j-i} spaces between the two labelled marks.`,`${fmt(val(j))} − ${fmt(val(i))} = ${fmt(val(j)-val(i))}`],['Find the value of one space.',`${fmt(Number((val(j)-val(i)).toFixed(3)))} ÷ ${j-i} = ${fmt(d)}`],[`${L} is ${Math.abs(k-i)} space${Math.abs(k-i)===1?'':'s'} ${k>i?'to the right':'to the left'} of the mark labelled ${fmt(val(i))}.`,`${fmt(val(i))} ${k>i?'+':'−'} ${Math.abs(k-i)} × ${fmt(d)} = ${fmt(ans)}`]],
    slips:[slip(Number((val(i)+(k-i)*(val(j)-val(i))).toFixed(3)),'the gap between the labelled marks was used as one space','The gap between the labelled marks is made of several spaces. Divide it first.'),slip(Number((ans+d).toFixed(3)),'one space too many was counted','Count the spaces carefully from a labelled mark.'),slip(Number((ans-d).toFixed(3)),'one space too few was counted','Count the spaces carefully from a labelled mark.')]});
  }},
 {id:'p5-n3-two-allocations',family:'whole-numbers:F029',from:[109653],title:'How many children, if the sharing is done two ways?',objective:'Use two ways of sharing out the same items, and what is left or needed each time, to find how many people there are.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),n=m.r.int(8,60),it=m.r.pick(['sweets','stickers','beads','pencils','cards','marbles']),who=m.r.pick(NAMES),a=m.r.int(2,8);
   if(v===0){
    const g=m.r.int(1,4),b=a+g,r2=m.r.int(2,12),r1=r2+g*n,ans=n;
    return m.ask({ask:'How many children are there?',context:[`${who} shared some ${it} among a group of children.`,`If each child is given ${a} ${it}, ${r1} ${it} are left.`,`If each child is given ${b} ${it}, ${r2} ${it} are left.`],answer:ans,
     clue:'Giving each child more leaves fewer behind. Compare how many are left each time.',start:`The number left changes from ${r1} to ${r2}. Each child gets ${g} more ${it}.`,
     steps:[[`${r1-r2} fewer are left the second time.`,`${r1} − ${r2} = ${r1-r2}`],[`That is because each child got ${g} more.`,`${r1-r2} ÷ ${g} = ${ans}`]],
     slips:[slip(r1-r2,'the difference in leftovers was given',`That is how many more ${it} were used. Each child got only a few more, so divide.`),slip(a*n+r1,'the number of items was given',`That is the number of ${it}. The question asks for the children.`)]});
   }
   if(v===1){
    const g=m.r.int(1,4),n1=m.r.int(8,Math.floor(45/g)),b=a+g,[r1,r2]=m.until(()=>{const r=m.r.int(2,20);return [r,g*n1-r] as [number,number];},([,r2])=>r2>=2&&r2<=30);
    return m.ask({ask:'How many children are there?',context:[`${who} shared some ${it} among a group of children.`,`If each child is given ${a} ${it}, ${r1} ${it} are left.`,`If each child is given ${b} ${it}, ${r2} more ${it} are needed.`],answer:n1,
     clue:'Giving each child more uses up the leftovers and then needs even more. Add the two amounts to find the gap.',start:`Giving each child ${g} more first uses the ${r1} left over. Then it needs ${r2} more.`,
     steps:[[`The ${r1} left over and the ${r2} needed together cover the extra each child gets.`,`${r1} + ${r2} = ${r1+r2}`],[`Each child gets ${g} more.`,`${r1+r2} ÷ ${g} = ${n1}`]],
     slips:[slip(r1+r2,'the extra needed was not shared out','Each child gets a few more. Divide by how many more each child gets.'),slip(Math.abs(r1-r2)/g,'the leftovers were subtracted','The leftover and the amount needed work together. Add them.')]});
   }
   const g=m.r.int(1,3),b=a+g,r1=m.r.int(2,10),r2=r1+g*n,total=b*n+r1;
   return m.ask({ask:`How many ${it} did ${who} have?`,context:[`${who} shared some ${it} among a group of children.`,`If each child is given ${b} ${it}, ${r1} ${it} are left.`,`If each child is given ${a} ${it}, ${r2} ${it} are left.`],answer:total,
    clue:'Find the number of children first. Giving each child fewer leaves more behind.',start:`The number left changes from ${r1} to ${r2}. Each child gets ${g} fewer ${it}.`,
    steps:[[`${r2-r1} more are left, because each child gets ${g} fewer.`,`${r2} − ${r1} = ${r2-r1}`],['Find the number of children.',`${r2-r1} ÷ ${g} = ${n}`],[`Find the ${it} given out in the first way, then add those left.`,`${b} × ${n} + ${r1} = ${total}`]],
    slips:[slip(n,'the number of children was given',`That is the number of children. The question asks for the ${it}.`),slip(b*n,'the leftovers were not added',`Do not forget the ${r1} ${it} that were left.`)]});
  }},
 {id:'p5-n3-free-batches',family:'whole-numbers:F017',from:[11068],title:'Pay for some, get some free',objective:'Count complete sets of paid and free items to find how many were paid for, how many were free, or how many were received.',skillIds:['P3.S.MD.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),B=m.r.pick([4,5,6,8,10,12,15,20,25]),F=m.r.int(2,Math.min(5,B-1)),who=m.r.pick(NAMES),it=m.r.pick(['stickers','pencils','erasers','marbles','postcards']);
   const p=m.until(()=>m.r.int(100,400),x=>{const s=Math.floor(x/B),t=x+F*s,g=Math.floor(t/(B+F)),a=v===0?x:v===1?s*F:t;return ![B,F,B+F,g,s,x-s*B,t-g*(B+F)].includes(a)&&(v!==2||![B,F,B+F,g,s].includes(a));}),sets=Math.floor(p/B),T=p+F*sets,rule=`At a shop, for every ${B} ${it} a customer pays for, ${F} ${it} are given free.`;
   if(v===2){
    const price=m.r.int(2,9),Y=p*price;
    return m.ask({ask:`How many ${it} did ${who} receive altogether?`,context:[rule,`Each of them costs $${price}. ${who} paid $${num(Y)} in all.`],answer:T,
     clue:'Find how many were paid for. Then work out how many complete sets of paid items were bought, because each set gives free items.',start:`First divide $${num(Y)} by the price of one to find how many were paid for.`,
     steps:[['Find how many were paid for.',`${num(Y)} ÷ ${price} = ${p}`],[`Find how many complete sets of ${B} were paid for.`,`${p} ÷ ${B} = ${sets} sets (and ${p-sets*B} over)`],['Find the free ones.',`${sets} × ${F} = ${sets*F}`],['Add the free ones to the paid ones.',`${p} + ${sets*F} = ${T}`]],
     slips:[slip(p,'the free ones were left out','The free ones were also received. Add them.'),slip(p+F*Math.round(p/B),'a part set was counted as a full set','Free ones are given only for each complete set of '+B+'.')]});
   }
   const ask=v===0?`How many ${it} did ${who} pay for?`:`How many free ${it} did ${who} receive?`,answer=v===0?p:sets*F,g=Math.floor(T/(B+F)),rem=T-g*(B+F);
   return m.ask({ask,context:[rule,`${who} left the shop with ${num(T)} ${it} in all.`],answer,
    clue:`Every ${B} paid for and ${F} free make one set of ${B+F}. Find how many full sets there are.`,start:`One set has ${B} paid for and ${F} free, so ${B+F} in all. How many full sets are in ${num(T)}?`,
    steps:[[`One set is ${B} paid for and ${F} free.`,`${B} + ${F} = ${B+F}`],['Find the number of full sets, and how many are left.',`${num(T)} ÷ ${B+F} = ${g} sets, ${rem} left`],[`The ${rem} left over were all paid for, because they are fewer than ${B}.`,`${g} × ${B} + ${rem} = ${p}`],...(v===1?[['Count the free ones.',`${g} × ${F} = ${g*F}`] as [string,string]]:[])],
    slips:[slip(v===0?T-F:F,v===0?'only one set of free items was taken away':'the free items of one set were given',v===0?'Free items are given for every set. Find how many sets there are.':'There are many sets, each with free ones.'),slip(v===0?T-F*Math.floor(T/B):g*F+F,'a wrong number of sets was used','Each set has the paid ones and the free ones together. Divide by the size of one whole set.')]});
  }},
 {id:'p5-n3-between-with-remainder',family:'whole-numbers:F014',from:[40867],title:'A number between two limits with a remainder',objective:'Find the one number between two limits that leaves a stated remainder when shared, packed or arranged equally.',skillIds:['P3.S.MD.02'],
  make:m=>{
   const v=m.variant(3),fv=m.r.int(5,9),k=m.r.int(2,fv-1),q=m.r.int(5,14),total=fv*q+k,[lo0,hi0]=m.until(()=>[m.r.int(1,fv-2),m.r.int(1,fv-2)],([a,b])=>a+b<=fv-1&&a+b>=3),lo=total-lo0,hi=total+hi0,who=m.r.pick(NAMES),it=m.r.pick(['stickers','beads','stamps','marbles','sweets']);
   const bound=`The number of ${it} was more than ${lo} but fewer than ${hi}.`;
   const ctx=v===0?[`${who} bought some ${it}.`,`${who} kept ${k} of them and shared the rest equally among ${fv} friends, with none left over.`]:v===1?[`A shopkeeper packed some ${it} into bags of ${fv} each.`,`${k} ${it} could not fill a bag and were left over.`]:[`A teacher arranged some ${it} in rows of ${fv}.`,`${k} ${it} were left over and did not make a row.`];
   const ask=v===0?`How many ${it} did ${who} buy?`:`How many ${it} were there?`;
   return m.ask({ask,context:[...ctx,bound],answer:total,
    clue:v===0?'Take away the ones that were kept. What is left is a multiple of the number of friends.':'Take away the leftover ones. What is left is a multiple of the size of each group.',
    start:`Look for a multiple of ${fv}, then add ${k}. Which number between ${lo} and ${hi} works?`,
    steps:[[`The number ${v===0?'after keeping '+k:'without the '+k+' left over'} is a multiple of ${fv}.`,`${lo+1-k} to ${hi-1-k}`],[`Find the multiple of ${fv} in that range.`,`${fv} × ${q} = ${fv*q}`],['Add the others back.',`${fv*q} + ${k} = ${total}`]],
    slips:[slip(fv*q,`the ${k} were not added back`,`Add back the ${k} that were ${v===0?'kept':'left over'}.`),slip(fv*(q+1)+k,'the next multiple was used','Check that your answer is between the two limits.')]});
  }},
 {id:'p5-n3-common-factor-box',family:'four-operations:F013',from:[73525],title:'Collect the same number in a sum',objective:'Use a common factor to find a missing multiplier without working out the products.',skillIds:['P5.S.WN.03','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),A=m.r.int(12,99),x=m.r.int(4,19),y=m.r.int(3,12);
   if(v===0)return m.ask({ask:'Find the missing number in the box.',show:`${A} × ${x} + ${A} = ${A} × □`,answer:x+1,
    clue:'A number on its own is that number multiplied by 1.',start:`Write ${A} as ${A} × 1.`,
    steps:[[`${A} on its own is ${A} × 1.`,`${A} × ${x} + ${A} × 1`],['Add the multipliers of the same number.',`${x} + 1 = ${x+1}`]],
    slips:[slip(x,'the single number was not counted',`${A} on its own is one more ${A}.`),slip(x*A+A,'the sum was worked out instead','The box holds a multiplier, not the value of the sum.')]});
   if(v===1)return m.ask({ask:'Find the missing number in the box.',show:`${A} × ${x} + ${A} × ${y} + ${A} = ${A} × □`,answer:x+y+1,
    clue:'A number on its own is that number multiplied by 1.',start:`Write the last ${A} as ${A} × 1.`,
    steps:[[`The last ${A} is ${A} × 1.`,`${A} × ${x} + ${A} × ${y} + ${A} × 1`],['Add all the multipliers of the same number.',`${x} + ${y} + 1 = ${x+y+1}`]],
    slips:[slip(x+y,'the single number was not counted',`The ${A} on its own is one more ${A}.`)]});
   return m.ask({ask:'Find the missing number in the box.',show:`${A} × ${x} − ${A} = ${A} × □`,answer:x-1,
    clue:'Taking away one number is taking away one group of it.',start:`Write ${A} as ${A} × 1.`,
    steps:[[`${A} on its own is ${A} × 1.`,`${A} × ${x} − ${A} × 1`],['Take the multipliers away.',`${x} − 1 = ${x-1}`]],
    slips:[slip(x+1,'the single number was added','The sum takes one group away. Subtract the 1.')]});
  }},
 {id:'p5-n3-regroup-rows',family:'whole-numbers:F028',from:[85675],title:'Rows that change when more are added',objective:'Find how many there were at first when items are added and arranged again into rows of a different size.',skillIds:['P4.S.MD.03','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(4),story=v%2,askNow=v>=2;
   const [r,s2,g,e,t]=m.until(()=>{const r=m.r.int(8,40),s2=m.r.int(6,14),g=m.r.int(2,5),e=m.r.int(2,9);return [r,s2,g,e,s2*e-r*g];},([,,,,t])=>t>=3&&t<=40);
   const s=s2+g,first=r*s,now=s2*(r+e);
   const ctx=story===0?[`A farmer planted some seedlings in rows, with ${s} in each row.`,`Then the farmer planted ${t} more seedlings and arranged them all again.`,`Now there are ${s2} seedlings in each row and there are ${e} more rows than before.`]:[`A hall had chairs set out in rows, with ${s} chairs in each row.`,`Then ${t} more chairs were brought in and all the chairs were arranged again.`,`Now there are ${s2} chairs in each row and there are ${e} more rows than before.`];
   const what=story===0?'seedlings':'chairs',x=e*s2-t;
   return m.ask({ask:askNow?`How many ${what} are there now?`:`How many ${what} were there at first?`,context:ctx,answer:askNow?now:first,
    clue:`Count the extra rows. They are made from the new ${what} and from ${what} taken from each old row.`,start:`The ${e} extra rows hold ${e*s2} ${what}. How many of those are the new ones?`,
    steps:[[`The ${e} extra rows hold this many.`,`${e} × ${s2} = ${e*s2}`],[`${t} of them are new. The rest came from the old rows.`,`${e*s2} − ${t} = ${x}`],[`Each old row gave ${g}, because ${s} − ${s2} = ${g}. Find the number of old rows.`,`${x} ÷ ${g} = ${r}`],askNow?['Now there are this many rows of the new size.',`${r} + ${e} = ${r+e} rows, ${r+e} × ${s2} = ${now}`]:['Find the total at first.',`${r} × ${s} = ${first}`]],
    slips:[slip(r,'the number of rows was given','That is the number of rows. Work out how many there are in all.'),slip(askNow?first:now,askNow?'the number at first was given':'the number now was given',askNow?'That is how many there were at first. Count how many there are now.':'That is how many there are now. Find how many there were at first.')]});
  }},
 {id:'p5-n3-number-times-itself',family:'whole-numbers:F036',from:[89307],title:'A number multiplied by itself',objective:'Work backwards from a number multiplied by itself and then changed, to find the whole number.',skillIds:['P5.S.WN.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const [n,d]=m.until(()=>[m.r.int(4,30),m.r.pick([2,3,4,5,6,8,9])] as [number,number],([n,d])=>(n*n)%d===0),q=n*n/d;
    return m.ask({ask:'What is the whole number?',context:['A whole number is multiplied by itself.',`The product is then divided by ${d}. The answer is ${q}.`],answer:n,
     clue:'Undo each step in the opposite order.',start:`Undo the division first: multiply ${q} by ${d}.`,
     steps:[['Undo the division.',`${q} × ${d} = ${n*n}`],['Find the number that multiplied by itself gives this.',`${n} × ${n} = ${n*n}`]],
     slips:[slip(n*n,'the number was not found from the product','The product is the number multiplied by itself. Find which number does that.'),slip(q,'the division was not undone',`Multiply by ${d} to undo the division.`)]});
   }
   const n=m.r.int(4,30),k=m.r.int(3,Math.min(40,n*n-2)),add=v===1,res=add?n*n+k:n*n-k;
   return m.ask({ask:'What is the whole number?',context:['A whole number is multiplied by itself.',`${k} is then ${add?'added to':'taken away from'} the product. The answer is ${res}.`],answer:n,
    clue:'Undo each step in the opposite order.',start:`Undo the ${add?'adding':'taking away'} first: ${add?'subtract':'add'} ${k}.`,
    steps:[[`Undo the ${add?'adding':'taking away'}.`,`${res} ${add?'−':'+'} ${k} = ${n*n}`],['Find the number that multiplied by itself gives this.',`${n} × ${n} = ${n*n}`]],
    slips:[slip(res,'the product was not undone','The answer is not the whole number. Undo the steps.'),slip(n*n,'the number was not found from the product','The product is the number multiplied by itself. Find which number does that.')]});
  }},
 {id:'p5-n3-row-arrangements',family:'other:F003',from:[107500],title:'Arrangements with one fixed at an end',objective:'Count the ways to arrange objects in a row when one must be at an end and another must not, or must, be beside it.',skillIds:['P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),n=v===0?5:m.r.pick([4,5,6]),[thing,one]=m.r.pick([['vases','vase'],['flags','flag'],['balloons','balloon'],['ribbons','ribbon'],['hats','hat']]),who=m.r.pick(NAMES);
   const cols=m.r.shuffle(['red','blue','green','yellow','pink','white','orange','purple']).slice(0,n),X=cols[0],Y=cols[1],side=m.r.pick(['left','right']);
   const together=v===2,ans=together?f(n-2):f(n-1)-f(n-2);
   return m.ask({ask:`How many different ways can ${who} arrange them?`,context:[`${who} has ${n} ${thing} of different colours: ${list(m.r.shuffle(cols))}.`,`${who} puts them in a row. The ${X} ${one} must be at the ${side} end.`,`The ${Y} ${one} must ${together?'':'not '}be next to the ${X} ${one}.`],answer:ans,
    clue:together?'Place the one at the end. Then place its partner right beside it. Arrange the others in the spaces left.':'Count all the ways with the one at the end, then take away the ways that are not allowed.',
    start:`With the ${X} ${one} at the ${side} end, ${n-1} ${thing} are left to arrange.`,
    steps:together?[[`The ${X} ${one} is at the end, so the ${Y} ${one} must be in the place right beside it. There is only 1 way to do this.`,'1'],[`The other ${n-2} ${thing} fill the ${n-2} places that are left.`,`${fact(n-2)} = ${f(n-2)}`]]:[[`Put the ${X} ${one} at the end. The other ${n-1} can be arranged in any order.`,`${fact(n-1)} = ${f(n-1)}`],[`Count the ways where the ${Y} ${one} is right beside the ${X} ${one}. The other ${n-2} can be in any order.`,`${fact(n-2)} = ${f(n-2)}`],['Take these ways away.',`${f(n-1)} − ${f(n-2)} = ${ans}`]],
    slips:together?[slip(f(n-1),'the partner was not fixed beside the first','The partner must be right beside the one at the end. Put it there first.')]:[slip(f(n-1),'the ways that are not allowed were not taken away','Take away the ways where the two are next to each other.'),slip(f(n-2),'only the not allowed ways were counted','Those are the ways that are not allowed. Take them away from all the ways.')]});
  }},
 {id:'p5-n3-unequal-value',family:'other:F002',from:[99771],title:'Which one has a different value?',objective:'Write several ways of showing a number in the same form to spot the one whose value is different.',skillIds:['P5.S.WN.01','P4.S.DEC.01'],
  make:m=>{
   const v=m.variant(3);
   let bu='',same:[string,number][],odd:[string,number],ask='Which of these has a value that is different from the rest?';
   if(v===0){
    const W=m.r.int(1,9),t=m.r.int(1,9),val=W+t/10,all:[string,number][]=[[`${W}.${t}`,val],[`${W*10+t} tenths`,val],[`${W} ${t}/10`,val],[`${W} + ${t}/10`,val],[`${W} ones and ${t} tenths`,val],[`${W*10+t}/10`,val]];
    same=m.r.shuffle(all).slice(0,3);
    odd=m.r.pick<[string,number]>([[`${W*100+t}/100`,W+t/100],[`${W*10+t} hundredths`,(W*10+t)/100],[`${W} + ${t}/100`,W+t/100]]);
   }else if(v===1){
    const [A,B,fc]=m.r.pick<[string,string,number]>([['m','cm',100],['kg','g',1000],['ℓ','mℓ',1000]]),W=m.r.int(1,9),t=m.r.int(1,9),val=W+t/10;
    same=[[`${plain(val)} ${A}`,val],[`${plain(Math.round(val*fc))} ${B}`,val],[`${W} ${A} ${plain(t*fc/10)} ${B}`,val]];
    odd=[`${plain(Math.round(val*fc/10))} ${B}`,val/10];
    bu=` ${A}`;
   }else{
    const p=5*m.r.int(1,19),val=p/100;
    same=[[`${p}%`,val],[`${p}/100`,val],[plain(val),val]];
    odd=m.r.pick<[string,number]>([[`${p}/10`,p/10],[plain(p/10),p/10],[plain(p/1000),p/1000]]);
   }
   const all=[...same,odd];
   return m.choose({ask,answer:odd[0],context:[],clue:'Write each choice in the same form, such as a decimal, then compare.',start:`Work out the value of each choice. Three of them show the same value.`,
    steps:[['Write the value of each choice in the same form.',all.map(([s,x])=>`${s} = ${plain(Number(x.toFixed(4)))}${bu}`).join(', ')],[`Three show ${plain(Number(same[0][1].toFixed(4)))}${bu}. Only one is different.`,odd[0]]]},
    same.map(s=>s[0]));
  }},
];
export default define(5,PATTERNS);
