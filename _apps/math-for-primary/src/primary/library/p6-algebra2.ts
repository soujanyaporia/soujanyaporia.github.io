import {define,type Maker,type Pattern} from './define';
import {figure,rect,type FigureItem} from './figure';
import {num,plain,two,count} from '../core/kit';

/** Algebra and number-sense types from Primary 6 papers, second set. */
const M='−';
/** A linear expression in one letter, such as 4d − 60 or 80 − 6k. */
function lin(a:number,v:string,b:number):string{
 const t=a===1?v:`${plain(a)}${v}`;
 if(!b)return t;
 if(a<0)return `${plain(b)} ${M} ${a===-1?v:plain(-a)+v}`;
 return `${t} ${b<0?M:'+'} ${plain(Math.abs(b))}`;
}
const cash=(e:string)=>/[+−]/.test(e)?`$(${e})`:`$${e}`;
const people=(m:Maker,n:number)=>m.r.shuffle(['Aisha','Ben','Mei','Ravi','Siti','Jun','Hana','Wei','Priya','Daniel']).slice(0,n);

/** A marked line with `steps` equal spaces. Labels are written under some marks and an arrow points to the unknown. */
function line(steps:number,labels:[number,string][],at:number,letter:string){
 const items:FigureItem[]=[{k:'line',p:[[0,0],[steps,0]]}];
 for(let i=0;i<=steps;i++)items.push({k:'line',p:[[i,-.25],[i,.25]]});
 for(const [i,t] of labels)items.push({k:'text',at:[i,-.85],t});
 items.push({k:'line',p:[[at,1.5],[at,.35]],arrow:true},{k:'text',at:[at,1.95],t:letter});
 return figure(`A number line with ${steps} equal spaces. Counting from the left end, which is mark 0, ${labels.map(([i,t])=>`mark ${i} is labelled ${t}`).join(' and ')}. An arrow labelled ${letter} points to mark ${at}.`,items);
}

const PATTERNS:Pattern[]=[
 {id:'p6-alg2-regroup-total',family:'algebra:F002',from:[10701,755],title:'Same total shared out in a new way',objective:'Use the fact that the total stays the same when a group is shared out or arranged in a new way.',skillIds:['P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(3),[who]=two(m.r);
   if(v===0){
    const {a,b,r,k,x}=m.until(()=>{const a=m.r.int(6,12),b=a-m.r.int(1,3),r=m.r.int(12,50),k=m.r.int(6,15);return {a,b,r,k,x:b*k-(a-b)*r};},t=>t.b>=4&&t.x>=3&&t.x<=30);
    const total=b*(r+k),free=b*k-x;
    return m.ask({context:[`In a hall, the chairs were put in rows with exactly ${a} chairs in each row.`,`For a concert, ${who} brought ${x} more chairs into the hall and arranged all the chairs again.`,`Now there are exactly ${b} chairs in each row and ${k} more rows than before.`],ask:'How many chairs are in the hall now?',answer:total,unit:'chairs',
     clue:'The new rows are filled by the new chairs and by the chairs that came from shortening the old rows.',start:`Find how many chairs are in the ${k} extra rows.`,
     steps:[[`Find the chairs in the ${k} extra rows.`,`${b} × ${k} = ${b*k}`],[`${x} of them are new chairs. The rest came from the old rows.`,`${b*k} ${M} ${x} = ${free}`],[`Each old row gave up ${a-b} chair${a-b>1?'s':''}, so find the number of old rows.`,`${free} ÷ ${a-b} = ${r}`],['Find the number of rows now, then the chairs.',`${b} × (${r} + ${k}) = ${total}`]],
     slips:[{value:r,slip:'the number of rows at first was given',say:'That is the number of rows before. Count the rows now and multiply by the chairs in a row.'},{value:a*r+x-b,slip:'the total was not found from the new rows',say:`The new arrangement has ${b} chairs in each of ${r+k} rows.`},{value:a*r,slip:'the chairs at first were given',say:'That is the number of chairs before the new chairs came. Find the chairs now.'}]});
   }
   const {n,d,j,e}=m.until(()=>{const d=m.r.int(2,5),j=m.r.int(3,6),e=m.r.int(2,6);return {n:d*(j+1),d,j,e};},t=>t.n<=30);
   const s=j*e,total=n*s,item=v===1?'boxes of cards':'sweets',doing=v===1?'pack':'give out';
   const ctx=v===1?[`${n} pupils were each to pack the same number of ${item}.`,`${d} pupils did not turn up, so each of the others packed ${e} more ${item} than planned.`,`All the ${item} were packed.`]
    :[`${who} planned to give each of ${n} pupils the same number of ${item}.`,`${d} pupils were away, so ${who} gave each pupil who came ${e} more ${item}.`,`All the sweets were given out.`];
   return m.ask({context:ctx,ask:`How many ${item} were ${v===1?'packed':'given out'} in all?`,answer:total,unit:item,
    clue:`The work of the pupils who were away was shared by the others, so the extra amounts add up to what the absent pupils would have done.`,start:`Find how many pupils did come.`,
    steps:[['Find the number of pupils who came.',`${n} ${M} ${d} = ${n-d}`],[`Find the extra amount they ${doing} together.`,`${n-d} × ${e} = ${(n-d)*e}`],[`This is what ${d} pupils would have done. Find the amount for each pupil at first.`,`${(n-d)*e} ÷ ${d} = ${s}`],['Find the total for all the pupils.',`${n} × ${s} = ${total}`]],
    slips:[{value:s,slip:'the amount for one pupil was given',say:`That is for one pupil. Multiply by ${n} pupils.`},{value:(n-d)*e,slip:'only the extra amount was given',say:'This is only the extra. Find the amount each pupil had at first, then the total.'}]});
  }},
 {id:'p6-alg2-whole-number-line',family:'whole-numbers:F021',from:[54469],title:'Missing value on a number line of whole numbers',objective:'Use two labelled marks on an equally spaced line to find the value of another mark.',skillIds:['P5.S.WN.01'],
  make:m=>{
   const v=m.variant(3),letter=m.r.pick(['P','Q','X','Y']),steps=m.r.pick([8,10]);
   const {step,base,i,j,t}=m.until(()=>{const step=m.r.pick([3,4,6,7,8,9,12,15,25,40,60,75,120,250,400,600]),base=m.r.int(1,30)*step;let i=m.r.int(0,4),j=i+m.r.int(3,5),t=m.r.int(0,steps);if(v===0){i=m.r.int(4,6);j=i+m.r.int(2,3);t=m.r.int(0,i-1);}if(v===2){j=m.r.int(6,steps);i=j-m.r.int(3,4);t=m.r.int(j+1,steps);}return {step,base,i,j,t};},z=>z.j<=steps&&z.i>=0&&z.t<=steps&&z.t!==z.i&&z.t!==z.j&&z.t>=0);
   const val=(k:number)=>base+k*step,ans=val(t);
   return m.ask({ask:`What is the value of ${letter}?`,context:['The marks on the number line are equally spaced.'],picture:line(steps,[[i,num(val(i))],[j,num(val(j))]],t,letter),answer:ans,
    clue:'Find the value of one space first. Then count spaces from a labelled mark.',start:`From ${num(val(i))} to ${num(val(j))} there are ${j-i} spaces.`,
    steps:[['Find the difference between the two labels.',`${num(val(j))} ${M} ${num(val(i))} = ${num(val(j)-val(i))}`],['Divide by the number of spaces.',`${num(val(j)-val(i))} ÷ ${j-i} = ${num(step)}`],[`${letter} is ${count(Math.abs(t-i),'space')} ${t>i?'to the right':'to the left'} of ${num(val(i))}.`,`${num(val(i))} ${t>i?'+':M} ${Math.abs(t-i)} × ${num(step)} = ${num(ans)}`]],
    slips:[{value:val(i)+(t-i)*(val(j)-val(i)),slip:'the gap between labels was used as one space',say:'The gap between the labels covers several spaces. Divide it first.'},{value:val(t+1),slip:'a mark was counted twice or missed',say:'Count the spaces, not the marks, from a labelled mark.'},{value:val(j)+(t-j)*step*-1,slip:'moved the wrong way',say:`Is ${letter} to the left or to the right of the labelled mark?`}]});
  }},
 {id:'p6-alg2-array-position',family:'whole-numbers:F014',from:[5828],title:'Rows and columns from where one person sits',objective:'Count the places on each side of a reference seat to find the size of a rectangular array.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[who]=people(m,1),place=m.r.pick([['chairs','chair','hall'],['seats','seat','theatre'],['desks','desk','classroom']]);
   const L=m.r.int(3,12),R=m.r.int(3,12),F=m.r.int(2,9),B=m.r.int(2,9),w=L+R+1,rows=F+B+1,total=w*rows;
   const intro=`In a ${place[2]}, the ${place[0]} are in straight rows. Every row has the same number of ${place[0]}, with no gaps.`;
   const side=`${who} sits on one ${place[1]}. There ${L===1?'is':'are'} ${L} ${L===1?place[1]:place[0]} to the left of ${who} and ${R} to the right, in the same row.`;
   if(v===1)return m.ask({context:[intro,side,`There are ${F} rows in front of ${who}’s row.`,`There are ${total} ${place[0]} in the ${place[2]} altogether.`],ask:`How many rows are behind ${who}’s row?`,answer:B,
    clue:'Find how many are in one row. Then find how many rows there are.',start:`Count the ${place[0]} in ${who}’s row, including ${who}’s own.`,
    steps:[[`Find the number of ${place[0]} in one row.`,`${L} + ${R} + 1 = ${w}`],['Find the number of rows.',`${total} ÷ ${w} = ${rows}`],[`Take away the rows in front and ${who}’s own row.`,`${rows} ${M} ${F} ${M} 1 = ${B}`]],
    slips:[{value:rows-F,slip:'the row of the person was counted as behind',say:`${who}’s own row is not behind ${who}.`},{value:rows,slip:'the number of rows was given',say:'That is all the rows. Take away the rows in front and the row with the person.'}]});
   const rowsText=`There are ${F} rows in front of ${who}’s row and ${B} rows behind it.`;
   if(v===2)return m.ask({context:[intro,side,rowsText],ask:`How many ${place[0]} are NOT in ${who}’s row?`,answer:total-w,unit:place[0],
    clue:'Find the whole array first, then take away one row.',start:`Count the ${place[0]} in ${who}’s row, including ${who}’s own.`,
    steps:[['Find the number in one row.',`${L} + ${R} + 1 = ${w}`],['Find the number of rows.',`${F} + ${B} + 1 = ${rows}`],['Find the number in all.',`${w} × ${rows} = ${total}`],[`Take away ${who}’s row.`,`${total} ${M} ${w} = ${total-w}`]],
    slips:[{value:total,slip:'the whole array was given',say:`That counts ${who}’s row too.`},{value:(rows-1)*(w-1),slip:'the person’s row and column were both taken out',say:`Only ${who}’s row is left out. The other rows are full.`}]});
   return m.ask({context:[intro,side,rowsText],ask:`How many ${place[0]} are there in the ${place[2]}?`,answer:total,unit:place[0],
    clue:'Count the person’s own place as well, in the row and in the column.',start:`In one row there are ${L} on the left, ${R} on the right and ${who}’s own.`,
    steps:[['Find the number in one row.',`${L} + ${R} + 1 = ${w}`],['Find the number of rows.',`${F} + ${B} + 1 = ${rows}`],['Multiply.',`${w} × ${rows} = ${total}`]],
    slips:[{value:(L+R)*(F+B),slip:'the person’s own place was left out',say:`${who}’s ${place[1]} and ${who}’s row must be counted too.`},{value:L+R+F+B+2,slip:'the numbers were added instead of multiplied',say:'Rows of equal size: multiply the number in a row by the number of rows.'}]});
  }},
 {id:'p6-alg2-rectangle-area-letter',family:'algebra:F011',from:[85068,13233],title:'Find a letter from the area of rectangles',objective:'Write the area of a rectangle whose side uses a letter, and solve for the letter.',skillIds:['P6.S.ALG.02','P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(3),w=m.r.pick(['x','w','y','k']),x=m.r.int(2,9);
   if(v===1){
    const a=m.r.int(2,5),b=m.r.int(3,8),e=m.r.int(1,5),d=m.r.int(3,8),area=a*x*b+(x+e)*d;
    const pw=a*x,qw=x+e;
    const pic=figure(`Two rectangles side by side. Rectangle P is ${a}${w} cm long and ${b} cm high. Rectangle Q is (${w} + ${e}) cm long and ${d} cm high.`,[
     {k:'poly',p:rect(0,0,pw,b),fill:'a'},{k:'poly',p:rect(pw,0,qw,d),fill:'b'},{k:'text',at:[pw/2,b/2],t:'P'},{k:'text',at:[pw+qw/2,d/2],t:'Q'},
     {k:'side',a:[0,0],b:[pw,0],t:`${a}${w} cm`,flip:true,bar:true},{k:'side',a:[pw,0],b:[pw+qw,0],t:`(${w} + ${e}) cm`,flip:true,bar:true},
     {k:'side',a:[0,0],b:[0,b],t:`${b} cm`,flip:true},{k:'side',a:[pw+qw,0],b:[pw+qw,d],t:`${d} cm`}]);
    return m.ask({context:[`A figure is made of two rectangles, P and Q.`,`P is ${a}${w} cm long and ${b} cm wide. Q is (${w} + ${e}) cm long and ${d} cm wide.`,`The total area of the figure is ${area} cm².`],ask:`Find the value of ${w}.`,answer:x,picture:pic,
     clue:'Write the area of each rectangle with the letter, add them, and set the total equal to the area given.',start:`The area of P is ${a}${w} × ${b}.`,
     steps:[['Find the area of P.',`${a}${w} × ${b} = ${a*b}${w}`],['Find the area of Q.',`(${w} + ${e}) × ${d} = ${d}${w} + ${e*d}`],['Add the areas and make them equal to the total.',`${a*b+d}${w} + ${e*d} = ${area}`],['Take away the number.',`${a*b+d}${w} = ${area-e*d}`],['Divide.',`${w} = ${area-e*d} ÷ ${a*b+d} = ${x}`]],
     slips:[{value:Math.round(area/(a*b+d+e*d)*100)/100,slip:'the number part was added to the letter part',say:`The ${e*d} is a plain number, not a multiple of ${w}. Take it away first.`},{value:area/(a*b+d),slip:'the number part was left out',say:`The area of Q also has ${e*d} cm² that does not depend on ${w}.`}]});
   }
   if(v===2){
    const b=m.r.int(3,9),e=m.r.int(1,6),area=(x+e)*b;
    return m.ask({context:[`A rectangle is (${w} + ${e}) cm long and ${b} cm wide.`,`Its area is ${area} cm².`],ask:`Find the value of ${w}.`,answer:x,
     picture:figure(`A rectangle (${w} + ${e}) cm long and ${b} cm wide.`,[{k:'poly',p:rect(0,0,x+e,b),fill:'a'},{k:'side',a:[0,0],b:[x+e,0],t:`(${w} + ${e}) cm`,flip:true,bar:true},{k:'side',a:[x+e,0],b:[x+e,b],t:`${b} cm`}]),
     clue:'Area = length × width. Find the length first.',start:`The area is ${area} cm² and the width is ${b} cm.`,
     steps:[['Find the length.',`${area} ÷ ${b} = ${x+e}`],[`The length is ${w} + ${e}.`,`${w} + ${e} = ${x+e}`],['Take away.',`${w} = ${x+e} ${M} ${e} = ${x}`]],
     slips:[{value:x+e,slip:'the length was given',say:`That is the length. The length is ${w} + ${e}.`},{value:area/b/e,slip:'divided by the wrong number',say:`Divide the area by the width, ${b} cm, to find the length.`}]});
   }
   const a=m.r.int(2,6),b=m.r.int(3,9),area=a*x*b;
   return m.ask({context:[`A rectangle is ${a}${w} cm long and ${b} cm wide.`,`Its area is ${area} cm².`],ask:`Find the value of ${w}.`,answer:x,
    picture:figure(`A rectangle ${a}${w} cm long and ${b} cm wide.`,[{k:'poly',p:rect(0,0,a*x,b),fill:'a'},{k:'side',a:[0,0],b:[a*x,0],t:`${a}${w} cm`,flip:true,bar:true},{k:'side',a:[a*x,0],b:[a*x,b],t:`${b} cm`}]),
    clue:'Area = length × width. Find the length first, then the value of the letter.',start:`The area is ${area} cm² and the width is ${b} cm.`,
    steps:[['Find the length.',`${area} ÷ ${b} = ${a*x}`],[`The length is ${a}${w}, so divide by ${a}.`,`${w} = ${a*x} ÷ ${a} = ${x}`]],
    slips:[{value:a*x,slip:'the length was given',say:`That is the length, ${a}${w}. Divide it by ${a}.`},{value:area/a,slip:'the width was not used',say:`Divide the area by the width first.`}]});
  }},
 {id:'p6-alg2-group-differences',family:'algebra:F028',from:[46603],title:'Differences between boys and girls in two equal teams',objective:'Combine the boys-and-girls differences in two equal-sized groups.',skillIds:['P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(3),[A,B]=m.r.pick([['Team A','Team B'],['Class 6A','Class 6B'],['the red group','the blue group']]),kind=['boys','girls'];
   const dA=m.r.int(4,15)*2,dB=m.r.int(1,Math.floor(dA/2)-1)*2,net=dA-dB;
   const cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
   const intro=`The pupils in a club were divided equally into ${A} and ${B}.`,s1=`In ${A}, there are ${dA} more ${kind[0]} than ${kind[1]}.`,s2=`In ${B}, there are ${dB} more ${kind[1]} than ${kind[0]}.`;
   const ctx=[intro,s1,s2];
   if(v===0)return m.ask({context:ctx,ask:`Altogether, how many more ${kind[0]} than ${kind[1]} are there in the club?`,answer:net,
    clue:`${A} has more ${kind[0]}; ${B} has more ${kind[1]}. Part of the lead is cancelled.`,start:`${A} leads by ${dA}. ${B} gives ${dB} back.`,
    steps:[[`${cap(A)} has ${dA} more ${kind[0]}.`],[`${cap(B)} has ${dB} more ${kind[1]}, so ${dB} of the lead is lost.`,`${dA} ${M} ${dB} = ${net}`]],
    slips:[{value:dA+dB,slip:'the two differences were added',say:`${cap(B)} has more ${kind[1]}. That reduces the lead of ${kind[0]}.`},{value:net/2,slip:'the difference was halved',say:'The teams are not being compared here. Look at the whole club.'}]});
   if(v===1)return m.ask({context:ctx,ask:`How many more ${kind[0]} are there in ${A} than in ${B}?`,answer:(dA+dB)/2,
    clue:`The teams are the same size. If one team has more ${kind[0]}, the other has more ${kind[1]}, and the gaps add up.`,start:`${cap(A)} has ${dA} more ${kind[0]} than ${kind[1]}. ${cap(B)} has ${dB} more ${kind[1]} than ${kind[0]}.`,
    steps:[[`In ${A}, ${kind[0]} lead by ${dA}. In ${B}, ${kind[1]} lead by ${dB}. Add the two leads.`,`${dA} + ${dB} = ${dA+dB}`],[`The teams are equal in size. A gap of ${dA+dB} in ${kind[0]} minus ${kind[1]} means the ${kind[0]} differ by half of it.`,`${dA+dB} ÷ 2 = ${(dA+dB)/2}`]],
    slips:[{value:dA+dB,slip:'the gap was not halved',say:`The ${kind[1]} also differ, by the same number. Halve ${dA+dB}.`},{value:net/2,slip:'the differences were subtracted',say:`${cap(B)} has fewer ${kind[0]}, not more. Add the two differences.`}]});
   const g=m.r.int(30,90),boys=g+net;
   return m.ask({context:[...ctx,`There are ${g} ${kind[1]} in the club altogether.`],ask:'How many pupils are there in the club?',answer:g+boys,
    clue:`Find how many more ${kind[0]} there are than ${kind[1]} in the whole club.`,start:`${cap(A)} has ${dA} more ${kind[0]}, but ${B} has ${dB} more ${kind[1]}.`,
    steps:[[`Find how many more ${kind[0]} than ${kind[1]} there are in all.`,`${dA} ${M} ${dB} = ${net}`],[`Find the number of ${kind[0]}.`,`${g} + ${net} = ${boys}`],['Add the two groups.',`${boys} + ${g} = ${g+boys}`]],
    slips:[{value:boys,slip:`only the ${kind[0]} were given`,say:`Add the ${g} ${kind[1]} to find all the pupils.`},{value:2*g+dA+dB,slip:'the differences were added',say:`${cap(B)} has more ${kind[1]}, which cancels some of the lead.`}]});
  }},
 {id:'p6-alg2-unequal-changes',family:'algebra:F035',from:[83595,100307],title:'Different changes that end in a link',objective:'Use the difference at first and the changes to work out the starting amounts.',skillIds:['P6.S.ALG.05','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(3),item=m.r.pick(['cookies','stickers','cards']);
   const [P,Q,S]=people(m,3);
   if(v===0){
    const k=m.r.int(3,4),y=m.r.int(8,50),a=m.r.int(5,40),d=a+y*(k-1);
    return m.ask({context:[`${P} had ${d} more ${item} than ${Q} at first.`,`${P} gave away ${a} ${item}.`,`${Q} then bought some ${item}, so that ${Q} had ${k} times as many as before.`,`In the end, ${P} and ${Q} had the same number of ${item}.`],ask:`How many ${item} did ${Q} have at first?`,answer:y,unit:item,
     clue:`Write what ${P} has in the end using ${Q}’s number. Both are equal at the end.`,start:`${P} had ${d} more than ${Q}, then gave away ${a}.`,
     steps:[[`Find how many more ${P} has than ${Q}’s number at first, after giving away.`,`${d} ${M} ${a} = ${d-a}`],[`In the end ${Q} has ${k} times as many as at first. That is ${k-1} more units.`,`${d-a} = ${k-1} units`],[`Find one unit, which is what ${Q} had at first.`,`${d-a} ÷ ${k-1} = ${y}`]],
     slips:[{value:d-a,slip:'the difference was given',say:'That is the extra amount. It equals the units that were added.'},{value:y*k,slip:'the amount in the end was given',say:`That is what ${Q} had in the end. The question asks for the amount at first.`}]});
   }
   if(v===1){
    const f=m.r.pick([2,3,4,5]),q=m.r.int(3,12),R=f*q,d=m.r.int(10,60),A=d+q*(f-1);
    return m.ask({context:[`${P} had ${d} more ${item} than ${Q}.`,`After ${P} gave away ${A} ${item}, ${P} had 1/${f} as many as ${Q}.`],ask:`How many ${item} did ${Q} have?`,answer:R,unit:item,
     clue:`After giving away, ${P} has fewer than ${Q}. Draw the ${f} equal parts for ${Q}.`,start:`${P} had ${d} more than ${Q}. After giving away ${A}, ${P} had ${A-d} fewer than ${Q}.`,
     steps:[[`Find how many fewer ${P} had than ${Q} after giving away.`,`${A} ${M} ${d} = ${A-d}`],[`${P} has 1 part and ${Q} has ${f} parts, so the difference is ${f-1} parts.`,`${f-1} parts = ${A-d}`],['Find one part.',`${A-d} ÷ ${f-1} = ${q}`],[`${Q} has ${f} parts.`,`${f} × ${q} = ${R}`]],
     slips:[{value:q,slip:'one part was given',say:`${Q} has ${f} parts.`},{value:R+d,slip:`${P}’s amount at first was given`,say:`That is how many ${P} had at first. The question asks for ${Q}.`}]});
   }
   const [P2,Q2,S2]=[P,Q,S];
   const used=m.until(()=>{const y=m.r.int(10,40),a=m.r.int(10,50),d=m.r.int(20,70),b=2*y-d+a,c=m.r.int(10,50),e=m.r.int(10,50);return {y,a,d,b,c,e};},t=>t.b>=5&&t.b<=60&&t.y+t.d>=t.a&&3*t.y+t.c-t.e>=10&&t.b!==t.a&&t.c!==t.e);
   const total=5*used.y+used.d+used.c-used.e;
   return m.ask({context:[`${P2}, ${Q2} and ${S2} each had some ${item} for sale.`,`At first, ${P2} had ${used.d} more ${item} than ${Q2}.`,`${P2} sold ${used.a} ${item} and then got ${used.b} more.`,`${S2} sold ${used.c} ${item} and then got ${used.e} more.`,`${Q2} got some more, so that ${Q2} had 3 times as many as before.`,`In the end, all three had the same number of ${item}.`],ask:`How many ${item} did the three of them have altogether at first?`,answer:total,unit:item,
    clue:`The three end with the same number, and that number is 3 times ${Q2}’s amount at first.`,start:`Compare ${P2} and ${Q2} first. Find how ${P2}’s amount changes.`,
    steps:[[`${P2} sold ${used.a} and then got ${used.b} more. Find the net change in ${P2}’s amount.`,`${used.b} ${M} ${used.a} = ${used.b>=used.a?used.b-used.a:M+(used.a-used.b)}`],[`${P2} had ${used.d} more than ${Q2}, so in the end ${P2} has ${used.d+used.b-used.a} more than ${Q2}’s amount at first. That equals 2 units (3 units ${M} 1 unit).`,`${used.d+used.b-used.a} ÷ 2 = ${used.y}`],[`${Q2} had ${used.y} at first. ${P2} had ${used.y} + ${used.d}.`,`${used.y+used.d}`],[`In the end each has ${3*used.y}. Work back for ${S2}.`,`${3*used.y} + ${used.c} ${M} ${used.e} = ${3*used.y+used.c-used.e}`],['Add the three amounts at first.',`${used.y} + ${used.y+used.d} + ${3*used.y+used.c-used.e} = ${total}`]],
    slips:[{value:3*used.y*3,slip:'the amount in the end was used for all three',say:'The amounts at first are different. Work back from the end for each person.'},{value:total-used.y,slip:`${Q2}’s amount was missed`,say:'Add all three amounts at first.'}]});
  }},
 {id:'p6-alg2-equalising-transfer',family:'algebra:F029',from:[59387,96843],title:'Give so that both have the same',objective:'Use the fact that giving an amount changes the gap by twice that amount.',skillIds:['P6.S.ALG.02','P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),item=m.r.pick(['stamps','marbles','stickers']),L=m.r.pick(['y','k','n','x']);
   if(v===0||v===1){
    const b=m.r.int(2,6),a=b+2*m.r.int(2,5),c=v===0?0:2*m.r.int(2,8),ea=lin(a,L,c),eb=lin(b,L,0),ans=lin((a-b)/2,L,c/2);
    const wrong=[lin(a-b,L,c),lin((a-b)/2,L,c),lin((a-b)/2,L,-c/2),lin((a+b)/2,L,c/2)].filter(w=>w!==ans);
    return m.choose({context:[`${A} has ${ea} ${item}.`,`${B} has ${eb} ${item}.`],ask:`How many ${item} must ${A} give to ${B} so that they have the same number? Give your answer in terms of ${L}.`,answer:ans,
     clue:'Find how many more one has. The one who gives must give half of that.',start:`${A} has ${lin(a-b,L,c)} more ${item} than ${B}.`,
     steps:[[`Find how many more ${item} ${A} has.`,`${ea} ${M} ${eb} = ${lin(a-b,L,c)}`],['Giving half of the difference makes them equal.',`${c?`(${lin(a-b,L,c)})`:lin(a-b,L,c)} ÷ 2 = ${ans}`]],
     slips:[{value:lin(a-b,L,c),slip:'the whole difference was given',say:'Then the other person would have more. Give half of the difference.'},...(c?[{value:lin((a-b)/2,L,c),slip:'only the letter part was halved',say:'Halve the number part too.'}]:[{value:lin((a+b)/2,L,c/2),slip:'the two were averaged',say:'The amount to give is half of the difference, not the average.'}])]},wrong.slice(0,3));
   }
   const {k,t,u}=m.until(()=>{const k=m.r.pick([2,3]),t=m.r.int(5,30),u=m.r.int(4,25);return {k,t,u};},x=>{const J=(2*x.t+(x.k+1)*x.u)/(x.k-1);return Number.isInteger(J)&&![x.t,x.u,2*x.t,2*x.u,2*x.t+2*x.u,(2*x.t+2*x.u)/(x.k-1)].includes(J);});
   const J=(2*t+(k+1)*u)/(k-1);
   const Mv=J+2*t;
   return m.ask({context:[`${A} and ${B} have some ${item}.`,`If ${A} gives ${t} ${item} to ${B}, they will have the same number.`,`If ${B} gives ${u} ${item} to ${A} instead, ${A} will have ${k===2?'twice':`${k} times`} as many as ${B}.`],ask:`How many ${item} does ${B} have at first?`,answer:J,unit:item,
    clue:`Giving ${t} ${item} makes the gap ${2*t}. Then use the second change to find ${B}’s amount.`,start:`${A} has ${2*t} more ${item} than ${B}.`,
    steps:[[`The gap between them is twice ${t}.`,`2 × ${t} = ${2*t}`],[`After ${B} gives ${u} to ${A}, ${A} has ${2*t+2*u} more than ${B}. That makes ${k-1} unit${k>2?'s':''} (${B} has 1 unit).`,`${2*t} + 2 × ${u} = ${2*t+2*u}`],[`Find ${B}’s amount after giving.`,`${2*t+2*u} ÷ ${k-1} = ${(2*t+2*u)/(k-1)}`],[`Add back the ${u} that ${B} gave.`,`${(2*t+2*u)/(k-1)} + ${u} = ${J}`]],
    slips:[{value:Mv,slip:`${A}’s amount was given`,say:`That is ${A}’s number. The question asks about ${B}.`},{value:(2*t+2*u)/(k-1),slip:`${B}’s amount after giving was given`,say:`Add back the ${u} that ${B} gave away.`}]});
  }},
 {id:'p6-alg2-fraction-of-expression',family:'algebra:F022',from:[38496,46114],title:'A fraction of what is left, with a letter',objective:'Write an expression for the amount left after taking a fraction, and sometimes a fixed amount, away.',skillIds:['P6.S.ALG.02','P6.S.ALG.03'],
  make:m=>{
   const v=m.variant(3),[name]=people(m,1),L=m.r.pick(['m','p','k','n']);
   if(v===0){
    const d=m.r.pick([3,4,5,6,8]),s=m.r.pick([1,2,3,5].filter(x=>x<d&&2*x!==d)),q=m.r.int(2,6),a=q*d,ans=cash(lin(q*(d-s),L,0));
    return m.choose({context:[`${name} had $${a}${L}.`,`${name} spent ${s}/${d} of the money at the bookshop.`],ask:`How much money did ${name} have left? Give your answer in terms of ${L}.`,answer:ans,
     clue:`The fraction left is 1 − ${s}/${d}, or ${d-s}/${d}. Find that fraction of the money at first.`,start:`${d-s}/${d} of the money is left. Find ${d} equal parts of $${a}${L} first.`,
     steps:[[`Find one of the ${d} equal parts.`,`$${a}${L} ÷ ${d} = $${q}${L}`],[`${d-s} parts are left.`,`${d-s} × $${q}${L} = ${ans}`]],
     slips:[{value:cash(lin(q*s,L,0)),slip:'the amount spent was given',say:'That is the money spent. The question asks for the money left.'},{value:cash(lin(a-s,L,0)),slip:'the numerator was taken from the coefficient',say:`Divide $${a}${L} into ${d} equal parts first.`},{value:cash(lin(q,L,0)),slip:'one part was given',say:`${d-s} parts are left, not one.`}]},
     [cash(lin(q*s,L,0)),cash(lin(a-s,L,0)),cash(lin(q,L,0))]);
   }
   const d=m.r.pick([2,3,4]),unitName=m.r.pick([['pies','pie'],['cakes','cake'],['buns','bun']]);
   if(v===1){
    const g=m.r.int(1,3)*d,keep=m.r.int(2,5),a=g+keep*d,c=m.r.int(1,4)*d,ans=lin(keep*(d-1),L,-c*(d-1)/d);
    const rem=`${lin(a-g,L,-c)}`;
    return m.choose({context:[`Mrs Ng had ${a}${L} ${unitName[0]}.`,`She ate ${c} ${unitName[0]} and gave away ${g}${L} ${unitName[0]}.`,`Then her children ate 1/${d} of the ${unitName[0]} that were left.`],ask:`How many ${unitName[0]} were left? Give your answer in terms of ${L}.`,answer:ans,
     clue:`First find how many ${unitName[0]} were left before the children ate. Then take away 1/${d} of that.`,start:`After she ate ${c} and gave away ${g}${L}, ${rem} were left.`,
     steps:[['Find the number left before the children ate.',`${a}${L} ${M} ${c} ${M} ${g}${L} = ${rem}`],[`The children ate 1/${d}, so ${d-1}/${d} were left.`,`(${rem}) × ${d-1}/${d} = ${ans}`]],
     slips:[{value:rem,slip:'the children’s share was not taken away',say:`The children ate 1/${d} of these.`},{value:lin(keep*(d-1),L,-c),slip:'the fixed number was not shared',say:`The ${c} ${unitName[0]} that were eaten are part of what the fraction is taken from.`}]},
     [rem,lin(keep*(d-1),L,-c),lin(keep,L,-c/d)]);
   }
   const a=m.r.int(2,5)*d*2,c=m.r.int(1,4)*d,ans=cash(lin(a*(d-1)/d,L,-c*(d-1)/d)),rem=cash(lin(a,L,-c));
   return m.choose({context:[`${name} had $${a}${L}.`,`${name} spent $${c} on a book.`,`${name} then spent 1/${d} of the money left on lunch.`],ask:`How much money did ${name} have in the end? Give your answer in terms of ${L}.`,answer:ans,
    clue:`First find the money left after the book. Lunch took 1/${d} of that.`,start:`After the book, ${name} had $(${lin(a,L,-c)}).`,
    steps:[['Find the money left after buying the book.',`$${a}${L} ${M} $${c} = ${rem}`],[`After lunch, ${d-1}/${d} of this is left.`,`(${lin(a,L,-c)}) × ${d-1}/${d} = ${ans}`]],
    slips:[{value:rem,slip:'lunch was not taken away',say:`${name} spent 1/${d} of this on lunch.`},{value:cash(lin(a*(d-1)/d,L,-c)),slip:'the $ amount was not shared',say:`The $${c} spent on the book must be shared too: take 1/${d} from the whole amount left after the book.`}]},
    [rem,cash(lin(a*(d-1)/d,L,-c)),cash(lin(a/d,L,-c/d))]);
  }},
 {id:'p6-alg2-equal-reductions',family:'algebra:F008',from:[43268,12156],title:'Take the same amount from each, then compare',objective:'Compare the amount taken from every container with the amount held by some containers.',skillIds:['P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(2),[who]=people(m,1),t=m.r.pick([['bottles of water','ml','bottle','poured out','water'],['jugs of juice','ml','jug','poured out','juice'],['bags of rice','g','bag','taken out','rice']]);
   const {n,k,x,r}=m.until(()=>{const n=m.r.int(4,9),k=m.r.int(2,n-2),x=m.r.int(4,30)*50;return {n,k,x,r:x*(n-k)/n};},z=>Number.isInteger(z.r)&&z.r>=50&&z.r%10===0);
   const ctx=[`${who} had ${n} ${t[0]}. Each ${t[2]} had the same amount.`,`${who} ${t[3]} ${num(r)} ${t[1]} from each ${t[2]}.`,`The ${t[4]} left in all ${n} ${t[2]}s was the same as the ${t[4]} in ${k} ${t[2]}s at first.`];
   const steps:[string,string][]=[[`Find the amount taken out altogether.`,`${n} × ${num(r)} = ${num(n*r)} ${t[1]}`],[`The ${t[4]} left equals ${k} ${t[2]}s at first. So the amount taken out equals the other ${n-k} ${t[2]}s.`,`${n} ${M} ${k} = ${n-k}`],[`Find the amount in one ${t[2]} at first.`,`${num(n*r)} ÷ ${n-k} = ${num(x)} ${t[1]}`]];
   if(v===1)steps.push([`Find the amount in all ${n} ${t[2]}s at first.`,`${n} × ${num(x)} = ${num(n*x)} ${t[1]}`]);
   return m.ask({context:ctx,ask:v?`How much ${t[4]} did ${who} have in all at first?`:`How much ${t[4]} was in each ${t[2]} at first?`,answer:v?n*x:x,unit:t[1],
    clue:`What was left equals ${k} ${t[2]}s, so the amount taken out equals the rest of the ${t[2]}s.`,start:`The same amount ${num(r)} ${t[1]} was taken from each of ${n} ${t[2]}s.`,steps,
    slips:[{value:n*r,slip:'the total taken out was given',say:`That is the amount taken out. It equals ${n-k} ${t[2]}s at first.`},{value:v?x:n*x,slip:v?'one container was found':'the total was found',say:v?'Multiply by the number of containers to find the total.':`The question asks about one ${t[2]}.`},{value:Math.round(n*r/n*100)/100,slip:'the amount taken from each was given',say:'That is what was taken from each. Compare with what was left.'}]});
  }},
 {id:'p6-alg2-budget-shortfall',family:'algebra:F021',from:[34744,41932],title:'Buy more or fewer: find the money or the amount',objective:'Use the price of one item to find an amount bought or the money someone had.',skillIds:['P6.S.ALG.04','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[name]=people(m,1);
   if(v===0){
    const val=m.r.int(3,8),a=m.r.int(2,5),c=m.r.int(1,6),q=m.r.int(2,9),dp=a*val+c,T=dp+q*val,w=m.r.pick(['m','p']);
    return m.ask({context:[`Durians cost $(${a}${w} + ${c}) per kg. Mangoes cost $${w} per kg.`,`${name} spent $${T} on 1 kg of durians and some mangoes.`,`Use ${w} = ${val}.`],ask:`How many kilograms of mangoes did ${name} buy?`,answer:q,unit:'kg',
     clue:`Put ${w} = ${val} into each price first.`,start:`The mangoes cost $${val} per kg.`,
     steps:[['Find the price of 1 kg of durians.',`${a} × ${val} + ${c} = ${dp}`],['Find the money spent on mangoes.',`${T} ${M} ${dp} = ${T-dp}`],['Divide by the price per kg.',`${T-dp} ÷ ${val} = ${q}`]],
     slips:[{value:T-dp,slip:'the money spent on mangoes was given',say:'That is the cost. Divide by the price of 1 kg.'},{value:Math.round(T/val*100)/100,slip:'the durians were not taken away',say:'The durians cost money too. Take them away first.'}]});
   }
   const u=m.r.pick([3,4,5]),p=m.r.int(2,9),g=m.r.int(8,15),s=m.r.int(2,9),thing=m.r.pick([['notebooks','notebook'],['pens','pen'],['rulers','ruler']]);
   const T=u*p;
   if(v===1)return m.ask({context:[`${u} identical ${thing[0]} cost $${T}.`,`${name} wanted to buy ${g} of these ${thing[0]} but was short of $${s}.`],ask:`How much money did ${name} have?`,answer:g*p-s,unit:'dollars',
    clue:`Find the price of one ${thing[1]}. The money ${name} had is less than the cost by the shortage.`,start:`Divide $${T} by ${u} to find the price of 1 ${thing[1]}.`,
    steps:[[`Find the price of 1 ${thing[1]}.`,`${T} ÷ ${u} = ${p}`],[`Find the cost of ${g}.`,`${g} × ${p} = ${g*p}`],['Take away the amount that was missing.',`${g*p} ${M} ${s} = ${g*p-s}`]],
    slips:[{value:g*p+s,slip:'the shortage was added',say:`${name} did not have enough. The money ${name} had is less than the cost.`},{value:g*p,slip:'the shortage was left out',say:`${name} was short of $${s}, so had $${s} less than the cost.`}]});
   return m.ask({context:[`${u} identical ${thing[0]} cost $${T}.`,`${name} had enough money to buy ${g} of these ${thing[0]}, and $${s} was left over.`],ask:`How much money did ${name} have at first?`,answer:g*p+s,unit:'dollars',
    clue:`Find the price of one ${thing[1]}, then the cost of ${g}. Then add the money left.`,start:`Divide $${T} by ${u} to find the price of 1 ${thing[1]}.`,
    steps:[[`Find the price of 1 ${thing[1]}.`,`${T} ÷ ${u} = ${p}`],[`Find the cost of ${g}.`,`${g} × ${p} = ${g*p}`],['Add the money left over.',`${g*p} + ${s} = ${g*p+s}`]],
    slips:[{value:g*p-s,slip:'the money left was taken away',say:`${name} had the cost of the ${thing[0]} and $${s} more.`},{value:g*p,slip:'the money left was not added',say:`Add the $${s} that was left over.`}]});
  }},
 {id:'p6-alg2-overlapping-sums',family:'algebra:F036',from:[85056,86160],title:'Pair totals and one amount that is a multiple',objective:'Use two pair totals and a times-as-many link to find an amount or a total.',skillIds:['P6.S.ALG.05','P6.S.RATIO.05'],
  make:m=>{
   const v=m.variant(3),[P,Q,S]=people(m,3);
   const unit=v===2?'stickers':'dollars',fmt=(n:number)=>v===2?`${n}`:`$${n}`,k=m.r.pick([2,3,4]);
   if(v===1){
    const L=m.r.int(5,40),Jv=m.r.int(4,50),x=Jv+L,y=Jv+k*L;
    return m.ask({context:[`${P} and ${Q} have ${fmt(x)} altogether.`,`${P} and ${S} have ${fmt(y)} altogether.`,`${S} has ${k} times as much money as ${Q}.`],ask:`How much money does ${Q} have?`,answer:L,unit:'dollars',
     clue:`${P} is in both totals. Compare the two totals to see what is different.`,start:`${P} is in both pairs, so the totals differ only by ${S} and ${Q}.`,
     steps:[['Find the difference between the two totals.',`${y} ${M} ${x} = ${y-x}`],[`This is ${S}’s amount minus ${Q}’s. That is ${k-1} unit${k>2?'s':''} (${Q} has 1 unit).`,`${k} units ${M} 1 unit = ${k-1} unit${k>2?'s':''}`],[`Find 1 unit, which is ${Q}’s amount.`,`${y-x} ÷ ${k-1} = ${L}`]],
     slips:[{value:y-x,slip:'the difference of the totals was given',say:`That is the difference between ${S} and ${Q}. Divide by ${k-1}.`},{value:Math.round(y/(k+1)*100)/100,slip:'the wrong total was shared',say:`${S} and ${P} do not make ${k+1} units. Compare the two totals.`}]});
   }
   const Av=m.r.int(5,40),Bv=m.r.int(4,50),x=Av+Bv,y=Av*(k+1),total=y+Bv;
   return m.ask({context:[`${P}, ${Q} and ${S} shared some ${v===2?'stickers':'money'}.`,`${P} and ${Q} got ${fmt(x)} altogether.`,`${P} and ${S} got ${fmt(y)} altogether.`,`${S}’s share was ${k} times ${P}’s share.`],ask:`How many ${v===2?'stickers':'dollars'} did the three of them share in all?`,answer:total,unit,
    clue:`${S} and ${P} together make ${k+1} equal parts. Then use the other pair.`,start:`${S} has ${k} units and ${P} has 1 unit.`,
    steps:[[`${P} and ${S} together are ${k+1} units.`,`${k+1} units = ${y}`],[`Find ${P}’s share.`,`${y} ÷ ${k+1} = ${Av}`],[`Find ${Q}’s share.`,`${x} ${M} ${Av} = ${Bv}`],[`Add ${Q}’s share to the total for ${P} and ${S}.`,`${y} + ${Bv} = ${total}`]],
    slips:[{value:x+y,slip:`${P}’s share was counted twice`,say:`${P} is in both pairs. Count ${P}’s share only once.`},{value:y,slip:`${Q}’s share was left out`,say:`${Q}’s share is not in ${P} and ${S}’s total.`}]});
  }},
];
export default define(6,PATTERNS);
