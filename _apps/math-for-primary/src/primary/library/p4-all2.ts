import {define,type Maker,type Pattern} from './define';
import {figure,polar,rect,table,type FigureItem,type Pt} from './figure';
import {count,fraction,gcd,NAMES,two,type Spec,type Step} from '../core/kit';

/** Primary 4: sequences, fraction stories, borders, shares, time, angle names, packs, tiles, scales. */

const pad=(n:number)=>String(n).padStart(2,'0');
const wrap=(t:number)=>((t%1440)+1440)%1440;
const t12=(t:number)=>{const x=wrap(t),h=Math.floor(x/60);return `${h%12||12}.${pad(x%60)} ${h<12?'a.m.':'p.m.'}`;};
const t24=(t:number)=>{const x=wrap(t);return `${pad(Math.floor(x/60))} ${pad(x%60)}`;};
const dur=(d:number)=>{const h=Math.floor(d/60),m=d%60;return [h?`${h} h`:'',m?`${m} min`:''].filter(Boolean).join(' ');};
/** Multiple choice between clock times. */
const chooseTime=(m:Maker,s:Omit<Spec,'answer'>,at:number,show:(t:number)=>string,slips:[number,string,string][])=>{
 const answer=show(at),wrong=[...new Set([...slips.map(x=>show(x[0])),show(at+60),show(at-60),show(at+10),show(at-10)])].filter(w=>w!==answer);
 return m.choose({...s,answer,slips:slips.map(([v,slip,say])=>({value:show(v),slip,say}))},wrong.slice(0,3));
};
const PEOPLE=['Aisha','Ben','Mei','Ravi','Siti','Jun','Hana','Wei'];
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const THINGS=['stickers','stamps','marbles','beads','cards'];
/** A rectangle with a band around an inner rectangle, drawn to scale. */
const frame=(label:string,outer:[number,number],w:number,items:FigureItem[])=>figure(label,[
 {k:'poly',p:rect(0,0,outer[0],outer[1]),fill:'shade'},{k:'poly',p:rect(w,w,outer[0]-2*w,outer[1]-2*w),fill:'paper'},...items]);

const PATTERNS:Pattern[]=[
 {id:'p4-later-term-growing-jumps',family:'patterns:F001',from:[115796,26268],title:'A later term when the jumps grow',objective:'Carry on a pattern whose jumps grow by the same amount to reach a later number.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(3),g=m.r.int(2,v===2?5:6),d=m.r.int(2,12),n=m.r.pick([7,8]),down=v===2;
   const jumps=Array.from({length:n-1},(_,i)=>d+g*i),total=jumps.reduce((a,b)=>a+b,0),first=down?total+m.r.int(20,400):m.r.int(1,40),sign=down?-1:1,op=down?'−':'+';
   const t=[first];for(const j of jumps)t.push(t[t.length-1]+sign*j);
   const clue='Write down the jump between each pair of neighbours. Then see how the jumps change.';
   const start=`Find the jumps from ${t[0]} to ${t[1]}, from ${t[1]} to ${t[2]} and from ${t[2]} to ${t[3]}.`;
   const base:Step[]=[['Find the jumps between the numbers.',jumps.slice(0,3).join(', ')],[`Each jump is ${g} more than the one before. Write the next jumps.`,jumps.slice(3).join(', ')]];
   const steps:Step[]=[...base,...t.slice(4).map((x,i):Step=>[`Find number ${i+5} in the pattern.`,`${t[i+3]} ${op} ${jumps[i+3]} = ${x}`])];
   if(v===0)return m.pair({ask:`(a) What number does A stand for? (b) What is the ${n}th number in the pattern?`,context:[`Look at the number pattern: ${t.slice(0,4).join(', ')}, A, …`],clue,start,steps},[t[4],t[n-1]],['(a) A',`(b) ${n}th number`]);
   return m.ask({ask:`What is the ${n}th number in the pattern?`,answer:t[n-1],context:[`Look at the number pattern: ${t.slice(0,4).join(', ')}, …`],clue,start,steps,
    slips:[{value:t[3]+sign*jumps[2]*(n-4),slip:'the last jump was repeated',say:'The jumps keep changing. Work out each new jump before you use it.'},{value:t[n-2],slip:'one number too few',say:'Count the places in the pattern again, starting from the first number.'}]});
  }},
 {id:'p4-one-amount-stays',family:'fractions:F035',from:[3482,39189],title:'One amount changes, the other stays',objective:'Use the amount that does not change to compare before and after.',skillIds:['P4.S.FRAC.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(4),[a,b]=two(m.r),thing=m.r.pick(THINGS),u=m.r.int(6,30);
   const clue='Only one amount changes. Draw units that match the amount that stays the same.';
   if(v===0){const [d,k]=m.r.pick([[3,2],[4,3],[5,2],[5,4],[7,2],[7,3],[9,2],[9,4]]),s=(d-1)/k,gap=(d-s)*u,ans=s*u;
    return m.ask({ask:`How many ${thing} did ${b} have?`,answer:ans,context:[`At first, ${a} had ${gap} more ${thing} than ${b}.`,`After giving away 1/${d} of the ${thing}, ${a} had ${k} times as many ${thing} as ${b}.`],
     clue,start:`Draw ${a}'s ${thing} at first as ${d} equal units. One unit is given away.`,
     steps:[[`${a} had ${d} units at first and ${d-1} units after giving away 1 unit.`,`${d} − 1 = ${d-1}`],[`${d-1} units is ${k} times ${b}'s amount.`,`${d-1} ÷ ${k} = ${s}, so ${b} had ${count(s,'unit')}`],['Find the units in the difference at first.',`${d} − ${s} = ${d-s}`],['Find one unit.',`${gap} ÷ ${d-s} = ${u}`],[`Find ${b}'s ${thing}.`,`${s} × ${u} = ${ans}`]],
     slips:[{value:d*u,slip:`${a}'s first amount was found`,say:`The question asks about ${b}.`}]});}
   if(v===1){const j=m.r.int(1,3),k=j+m.r.int(2,4),each=u*2,lost=(k-j)*each;
    return m.ask({ask:`How many ${thing} did ${b} have?`,answer:each,context:[`At first, ${a} had ${k} times as many ${thing} as ${b}.`,`After ${a} gave away ${lost} ${thing}, ${j===1?`${a} and ${b} had the same number of ${thing}`:`${a} had ${j} times as many ${thing} as ${b}`}.`],
     clue,start:`${b}'s amount stays the same. Call it 1 unit and draw ${a}'s amount before and after.`,
     steps:[[`${a} went from ${k} units to ${count(j,'unit')}.`,`${k} − ${j} = ${k-j}`],[`These ${k-j} units are the ${thing} given away.`,`${k-j} units = ${lost}`],['Find 1 unit.',`${lost} ÷ ${k-j} = ${each}`]],
     slips:[{value:k*each,slip:`${a}'s first amount was found`,say:`The question asks about ${b}.`},{value:lost/k,slip:'the gift was split into the wrong number of units',say:`${a} did not give away everything. Find how many units were given away.`}]});}
   if(v===2){const p=2*m.r.int(60,150),x=p/2+m.r.int(8,p/4),y=m.r.int(2,9)*5,vic=p-x,w=p+y,total=p+w+vic,buy=p/2-vic;
    return m.pair({ask:`(a) How many ${thing} did ${a} have? (b) How many ${thing} did Kumar buy?`,context:[`${a}, ${b} and Kumar had ${total} ${thing} altogether. Kumar had ${x} fewer than ${a}. ${b} had ${y} more than ${a}.`,`Kumar then bought some ${thing}. After that, ${a} had twice as many ${thing} as Kumar.`],
     clue:`First use ${a}'s amount as 1 unit. Buying changes only Kumar's amount.`,start:`Make all three amounts the same as ${a}'s. Think what to add to or take from ${total}.`,
     steps:[[`Make all three equal to ${a}'s amount.`,`${total} + ${x} − ${y} = ${3*p}`],[`(a) Find ${a}'s ${thing}.`,`${3*p} ÷ 3 = ${p}`],['Find what Kumar had at first.',`${p} − ${x} = ${vic}`],[`${a} has twice as many, so Kumar ends with half of ${p}.`,`${p} ÷ 2 = ${p/2}`],['(b) Find how many Kumar bought.',`${p/2} − ${vic} = ${buy}`]]},[p,buy],[`(a) ${a}`,'(b) Bought']);}
   const d=m.r.int(3,9),total=(2*d-1)*u;
   return m.ask({ask:`How many more ${thing} than ${b} did ${a} have at first?`,answer:u,context:[`${a} and ${b} had ${total} ${thing} altogether at first.`,`After ${a} lost 1/${d} of the ${thing}, ${a} and ${b} had the same number.`],
    clue,start:`Draw ${a}'s ${thing} as ${d} equal units. After losing 1 unit, how many units does ${b} have?`,
    steps:[[`${a} had ${d} units. ${b} had the same as the ${d-1} units ${a} had left.`,`${d} − 1 = ${d-1}`],['Find the total number of units.',`${d} + ${d-1} = ${2*d-1}`],['Find 1 unit.',`${total} ÷ ${2*d-1} = ${u}`],['The difference at first is 1 unit.',`${u}`]],
    slips:[{value:d*u,slip:`${a}'s amount was given`,say:'Find how many more, not how many.'}]});
  }},
 {id:'p4-fraction-of-a-fraction-chain',family:'fractions:F025',from:[38858,82727],title:'One fraction leads to the next',objective:'Work through amounts that are each a fraction of another amount.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(4),[a,b]=two(m.r),thing=m.r.pick(THINGS);
   const F:[number,number][]=[[2,3],[3,4],[2,5],[3,5],[4,5],[5,6],[3,8],[5,8]];
   const [p,q]=m.r.pick(F),[r,s]=m.r.pick(F.filter(x=>x[1]<=6));
   const clue='Find one amount at a time. Each fraction is a fraction of a particular amount, so check which one.';
   const c=PEOPLE.find(x=>x!==a&&x!==b)!;
   if(v<2){const T=q*s*m.r.int(2,8),B=T/q*p,C=B/s*r;
    if(v===0)return m.ask({ask:`How many ${thing} does ${c} have?`,answer:C,context:[`${a} has ${T} ${thing}.`,`The number of ${thing} ${b} has is ${p}/${q} of the number ${a} has.`,`The number of ${thing} ${c} has is ${r}/${s} of the number ${b} has.`],
     clue,start:`Start with ${b}. Find ${p}/${q} of ${T}.`,steps:[[`Find ${b}'s ${thing}.`,`${T} ÷ ${q} × ${p} = ${B}`],[`Find ${c}'s ${thing}.`,`${B} ÷ ${s} × ${r} = ${C}`]],
     slips:[{value:B,slip:`${b}'s amount was given`,say:`One more step: find ${c}'s amount.`},{value:T/s*r,slip:'the second fraction was taken from the first amount',say:`${r}/${s} is a fraction of ${b}'s amount.`}]});
    const morning=B,later=C;
    return m.ask({ask:'How many more oranges did the stall sell in the morning than in the afternoon?',answer:morning-later,context:[`A fruit stall had ${T} oranges. It sold ${p}/${q} of them in the morning.`,`In the afternoon, it sold ${r}/${s} as many oranges as it had sold in the morning.`],
     clue,start:`First find how many oranges ${p}/${q} of ${T} is.`,steps:[['Find the oranges sold in the morning.',`${T} ÷ ${q} × ${p} = ${morning}`],['Find the oranges sold in the afternoon.',`${morning} ÷ ${s} × ${r} = ${later}`],['Find the difference.',`${morning} − ${later} = ${morning-later}`]],
     slips:[{value:later,slip:'the afternoon sales were given',say:'Find how many more were sold in the morning.'},{value:morning+later,slip:'the two amounts were added',say:'“How many more” asks for the difference.'}]});}
   if(v===2){const blue=p*r*m.r.int(2,9),red=blue/p*q,green=blue/r*s,total=red+blue+green;
    return m.ask({ask:'How many beads are there altogether?',answer:total,context:[`There are red, blue and green beads in a box. There are ${red} red beads.`,`The number of blue beads is ${p}/${q} of the number of red beads.`,`The number of blue beads is also ${r}/${s} of the number of green beads.`],
     clue,start:`Find the number of blue beads from the red beads. Then think: ${r} units of green beads make the blue number.`,
     steps:[['Find the blue beads.',`${red} ÷ ${q} × ${p} = ${blue}`],[`${r}/${s} of the green beads is ${blue}. Find 1 unit.`,`${blue} ÷ ${r} = ${blue/r}`],['Find the green beads.',`${blue/r} × ${s} = ${green}`],['Add the three colours.',`${red} + ${blue} + ${green} = ${total}`]],
     slips:[{value:red+blue+blue/s*r,slip:'the green beads were taken as a fraction of the blue beads',say:'Blue is a fraction of green. Green is the bigger amount here.'}]});}
   const [n,d]=m.r.pick([[2,3],[2,5],[3,5],[4,7],[3,8],[4,9]]),half=m.r.pick([2,3].filter(x=>(d-n)*x>n)),T=d*half*m.r.int(3,9);
   return money4(m,a,T,n,d,half);
  }},
 {id:'p4-border-around',family:'area-perimeter:F020',from:[9722,111064],title:'Borders and paths around rectangles',objective:'Add or take away the border width on both sides to find areas.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),w=m.r.int(1,3);
   const clue='The border is on both ends of each side, so the width counts twice.';
   if(v===0){const L=m.r.int(8,20),B=m.r.int(5,L-2),oL=L+2*w,oB=B+2*w,ans=oL*oB-L*B,thing=m.r.pick(['photograph','painting','poster']);
    return m.ask({ask:'What is the area of the border?',answer:ans,unit:'cm²',context:[`A rectangular ${thing} is ${L} cm long and ${B} cm wide. It is pasted on a card. There is a border ${w} cm wide all round it.`],
     picture:frame(`A ${thing} ${L} cm by ${B} cm with a shaded border ${w} cm wide all round.`,[oL,oB],w,[{k:'side',a:[w,w],b:[w+L,w],t:`${L} cm`},{k:'side',a:[w+L,w],b:[w+L,w+B],t:`${B} cm`},{k:'side',a:[0,oB/2],b:[w,oB/2],t:`${w} cm`}]),
     clue,start:`Find the length and width of the card. Add ${w} cm on each side of the ${thing}.`,
     steps:[['Find the length and width of the card.',`${L} + ${w} + ${w} = ${oL} cm and ${B} + ${w} + ${w} = ${oB} cm`],['Find the area of the card.',`${oL} × ${oB} = ${oL*oB} cm²`],[`Find the area of the ${thing}.`,`${L} × ${B} = ${L*B} cm²`],['Take away to get the border.',`${oL*oB} − ${L*B} = ${ans} cm²`]],
     slips:[{value:(L+w)*(B+w)-L*B,slip:'the width was added only once',say:`The border is on both sides. Add ${2*w} cm to each length.`},{value:oL*oB,slip:'the whole card was found',say:`Take away the area of the ${thing}.`}]});}
   if(v===1){const k=m.r.int(2,3),B=m.r.int(3,9),L=k*B,A=L*B,oL=L+2*w,oB=B+2*w,ans=oL*oB-A;
    return m.ask({ask:'What is the area of the path?',answer:ans,unit:'m²',context:[`A rectangular pool has an area of ${A} m². Its length is ${k} times its breadth.`,`A path ${w} m wide is built all round the outside of the pool.`],
     picture:frame(`A rectangular pool with a shaded path ${w} m wide all round it.`,[oL,oB],w,[{k:'text',at:[oL/2,oB/2],t:'Pool'},{k:'side',a:[0,oB/2],b:[w,oB/2],t:`${w} m`}]),
     clue:'Cut the pool into equal squares to find its sides first.',start:`The pool is made of ${k} equal squares side by side. Find the area of one square.`,
     steps:[[`The pool can be cut into ${k} equal squares.`,`${A} ÷ ${k} = ${B*B} m²`],['Find the breadth and length of the pool.',`${B} × ${B} = ${B*B}, so the breadth is ${B} m and the length is ${k} × ${B} = ${L} m`],['Find the length and breadth including the path.',`${L} + ${2*w} = ${oL} m and ${B} + ${2*w} = ${oB} m`],['Take the pool away.',`${oL} × ${oB} − ${A} = ${ans} m²`]],
     slips:[{value:oL*oB,slip:'the pool was not taken away',say:'Take away the pool. Only the path is wanted.'},{value:(L+w)*(B+w)-A,slip:'the path width was added only once',say:`The path is on both sides. Add ${2*w} m to each length.`}]});}
   const L=m.r.int(14,24),B=m.r.int(9,L-3),s=m.r.int(2,Math.min(5,B-2*w-2)),iL=L-2*w,iB=B-2*w,ans=iL*iB-s*s;
   return m.ask({ask:'What is the area covered by grass?',answer:ans,unit:'m²',context:[`A rectangular garden has an area of ${L*B} m². It is ${L} m long. A path ${w} m wide runs inside the garden, all along its edge.`,`Inside the path there is a square flower bed of side ${s} m. The rest inside the path is grass.`],
    picture:frame(`A garden ${L} m long with a shaded path ${w} m wide inside its edge. There is a square flower bed of side ${s} m inside the path.`,[L,B],w,[{k:'poly',p:rect(w+1,w+(iB-s)/2,s,s),fill:'a'},{k:'side',a:[0,0],b:[L,0],t:`${L} m`,flip:true,bar:true},{k:'side',a:[w+1,w+(iB-s)/2],b:[w+1+s,w+(iB-s)/2],t:`${s} m`,flip:true},{k:'side',a:[0,B/2],b:[w,B/2],t:`${w} m`}]),
    clue,start:`First find the breadth of the garden from its area. Then take ${2*w} m from each side.`,
    steps:[['Find the breadth of the garden.',`${L*B} ÷ ${L} = ${B} m`],['Take the path off both ends.',`${L} − ${2*w} = ${iL} m and ${B} − ${2*w} = ${iB} m`],['Find the area inside the path.',`${iL} × ${iB} = ${iL*iB} m²`],['Take away the flower bed.',`${iL*iB} − ${s} × ${s} = ${ans} m²`]],
    slips:[{value:iL*iB,slip:'the flower bed was not taken away',say:'There is no grass on the flower bed. Take it away.'},{value:(L-w)*(B-w)-s*s,slip:'the path width was taken away only once',say:`The path is on both sides. Take away ${2*w} m from each length.`}]});
  }},
 {id:'p4-shares-with-gaps',family:'four-operations:F012',from:[30484,32408],title:'Find shares when the total and gaps are known',objective:'Make the shares equal first, then divide to find one of them.',skillIds:['P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),thing=m.r.pick(THINGS),c=PEOPLE.find(x=>x!==a&&x!==b)!;
   const clue='Change the total until it is made of equal shares.';
   if(v===0){const each=m.r.int(12,40)*10+m.r.int(0,9),buy=m.r.int(20,90),gave=m.r.int(30,120),total=2*each+buy-gave;
    return m.ask({ask:`How many ${thing} did each of them have at first?`,answer:each,context:[`${a} and ${b} had the same number of ${thing} at first.`,`Then ${b} bought ${buy} more ${thing} and ${a} gave away ${gave} ${thing}.`,`After that, they had ${total} ${thing} altogether.`],
     clue:'Undo the changes. Go back to the total at first.',start:`Take away the ${thing} ${b} bought from ${total}. Then put back the ${thing} ${a} gave away.`,
     steps:[['Undo the buying.',`${total} − ${buy} = ${total-buy}`],['Undo the giving away.',`${total-buy} + ${gave} = ${2*each}`],['Share equally between the two.',`${2*each} ÷ 2 = ${each}`]],
     slips:[{value:2*each,slip:'the total at first was given',say:'Share it between the two children.'},{value:(total+buy-gave)/2,slip:'the changes were not reversed',say:'Undo each change: take away what was bought and add back what was given away.'}]});}
   if(v===1){const g=m.r.int(3,9)*5,h=m.r.int(3,12)*5+m.r.int(1,4),mid=m.r.int(12,30)*10,total=3*mid-g+h;
    return m.ask({ask:`How many ${thing} did ${b} have?`,answer:mid,context:[`${a}, ${b} and ${c} shared ${total} ${thing}.`,`${b} had ${g} more ${thing} than ${a}.`,`${c} had ${h} more ${thing} than ${b}.`],
     clue,start:`Use ${b}'s share as 1 unit. ${a} has less than 1 unit and ${c} has more.`,
     steps:[[`Give ${a} ${g} more, so ${a} matches ${b}.`,`${total} + ${g} = ${total+g}`],[`Take ${h} from ${c}, so ${c} matches ${b}.`,`${total+g} − ${h} = ${3*mid}`],['Now there are 3 equal shares.',`${3*mid} ÷ 3 = ${mid}`]],
     slips:[{value:mid-g,slip:`${a}'s share was found`,say:`The question asks about ${b}.`},{value:Math.round((total-g+h)/3),slip:'the gaps were handled the wrong way round',say:`${a} has less than ${b}, so add to ${a}. ${c} has more, so take away from ${c}.`}]});}
   const small=m.r.int(40,200),d=m.r.int(3,12)*5,p=m.r.int(10,60),q=m.r.int(61,120),total=2*small+d+p+q;
   return m.ask({ask:`How many ${thing} did ${b} have at first?`,answer:small,context:[`At first, ${a} had ${d} more ${thing} than ${b}.`,`Then ${a} got ${p} more and ${b} got ${q} more.`,`Now they have ${total} ${thing} altogether.`],
    clue:'Go back to the total at first. Then make the two shares equal.',start:`Take both additions away from ${total}.`,
    steps:[['Undo the additions.',`${total} − ${p} − ${q} = ${2*small+d}`],['Take away the difference so the shares are equal.',`${2*small+d} − ${d} = ${2*small}`],[`Divide by 2 to get ${b}'s amount at first.`,`${2*small} ÷ 2 = ${small}`]],
    slips:[{value:small+d,slip:`${a}'s amount was found`,say:`The question asks about ${b}.`},{value:(total-d)/2,slip:'the additions were not removed',say:'Take away what each of them got first.'}]});
  }},
 {id:'p4-duration-difference',family:'time:F005',from:[858,102897],title:'One time is longer or shorter than another',objective:'Find a second length of time from the difference, then use it.',skillIds:['P3.S.TIME.01','P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r);
   if(v===0){const first=m.r.int(13,23)*5,extra=m.r.int(3,9)*5,second=first+extra,total=first+second;
    return m.pair({ask:'How long were the two parts altogether? Give your answer in hours and minutes.',context:[`The first part of a concert lasted ${dur(first)}.`,`The second part lasted ${extra} minutes longer than the first part.`],
     clue:'Find the second length of time before you add.',start:`Add ${extra} minutes to ${dur(first)}.`,steps:[['Find the length of the second part.',`${first} + ${extra} = ${second} min = ${dur(second)}`],['Add both parts.',`${first} + ${second} = ${total} min`],['Change into hours and minutes.',`${total} min = ${dur(total)}`]]},[Math.floor(total/60),total%60],['Hours','Minutes']);}
   if(v===1){const min=m.r.int(1,3),sec=m.r.int(31,55),first=min*60+sec,extra=m.r.int(12,28),second=first+extra,total=first+second;
    return m.ask({ask:'How long did the two of them take altogether? Give your answer in seconds.',answer:total,unit:'s',context:[`${a} swam one lap in ${min} min ${sec} s.`,`${b} took ${extra} seconds longer than ${a} to swim one lap.`],
     clue:'Change everything into seconds first. 1 minute is 60 seconds.',start:`Change ${min} min ${sec} s into seconds.`,steps:[[`Write ${a}'s time in seconds.`,`${min} × 60 + ${sec} = ${first} s`],[`Find ${b}'s time.`,`${first} + ${extra} = ${second} s`],['Add the two times.',`${first} + ${second} = ${total} s`]],
     slips:[{value:second,slip:`only ${b}'s time was given`,say:'Add both times.'},{value:first*2,slip:'the extra seconds were left out',say:`${b} took longer than ${a}.`}]});}
   const s1=m.r.int(13,16)*60+m.r.int(1,11)*5,len=m.r.int(15,27)*5,less=m.r.int(3,9)*5,s2=m.r.int(9,12)*60+m.r.int(1,11)*5,end=s2+len-less;
   return chooseTime(m,{ask:`At what time did ${b} finish? Give your answer using the 24-hour clock.`,context:[`${a} practised the piano from ${t24(s1)} to ${t24(s1+len)}.`,`${b} started practising at ${t24(s2)}. ${b} practised for ${less} minutes less than ${a}.`],
    clue:`Find how long ${a} practised. Then find how long ${b} practised.`,start:`Count from ${t24(s1)} to ${t24(s1+len)}.`,steps:[[`Find how long ${a} practised.`,`${t24(s1)} to ${t24(s1+len)} is ${dur(len)}`],[`Take away ${less} minutes.`,`${len} − ${less} = ${len-less} min`],[`Add this to ${b}'s start time.`,`${t24(s2)} + ${dur(len-less)} = ${t24(end)}`]]},end,t24,[[s2+len,'the shorter time was not used',`${b} practised for less time than ${a}.`],[s2+len+less,'the minutes were added',`Take away, because ${b} practised for less time.`]]);
  }},
 {id:'p4-across-midnight',family:'time:F002',from:[1146,42947],title:'Times that cross midnight',objective:'Count forwards or backwards past midnight to find a time and day.',skillIds:['P3.S.TIME.02','P3.S.TIME.03'],
  make:m=>{
   const v=m.variant(3),a=m.r.pick(NAMES);
   if(v===0){const d=m.r.int(2,4)*60+m.r.int(1,11)*5,end=m.r.int(1,11)*5+m.r.int(0,1)*60,begin=end-d,what=m.r.pick(['watching a show','on a night bus','on a flight']);
    return chooseTime(m,{ask:'At what time did it begin? Give your answer using the 24-hour clock.',context:[`${a} was ${what} for ${dur(d)}. It ended at ${t24(end)}.`],
     clue:'Count back to midnight first, then count back the rest.',start:`From ${t24(end)} back to midnight is ${dur(end)}.`,
     steps:[['Count back to midnight.',`${t24(end)} to 00 00 uses ${dur(end)}`],['Find the time still to count back.',`${dur(d)} − ${dur(end)} = ${dur(d-end)}`],['Count back from midnight.',`00 00 − ${dur(d-end)} = ${t24(begin)}`]]},wrap(begin),t24,[[end+d,'the time was added','The start is before the end, so count back.'],[begin+720,'the clock was counted back from noon','Midnight is 00 00. Count back from 24 00.']]);}
   if(v===1){const last=22*60+m.r.int(2,11)*5,d=m.r.int(3,5)*60+m.r.int(1,11)*5,end=wrap(last+d),show=(t:number)=>`${t24(t)} the next day`;
    return chooseTime(m,{ask:`${a} took the last coach. When did ${a} arrive?`,context:[`The coach journey takes ${dur(d)}.`],picture:table('Coach departure times',['Coach','Leaves at'],[['First','07 30'],['Second','13 15'],['Third','18 40'],['Last',t24(last)]]),
     clue:'Read the last row. Count on past midnight.',start:`The last coach leaves at ${t24(last)}. First count on to midnight.`,
     steps:[['Read the time of the last coach.',t24(last)],['Count on to midnight.',`${t24(last)} to 00 00 is ${dur(1440-last)}`],['Add the rest of the journey.',`00 00 + ${dur(d-(1440-last))} = ${t24(end)} the next day`]]},end,show,[[end-60,'one hour was lost','Add the time to midnight and the time after midnight.'],[last-d,'the time was taken away','Arriving is after leaving, so count on.']]);}
   const hour=m.r.int(2,9),day=m.r.int(2,6),back=m.r.int(hour+3,hour+44),at=day*24+hour-back,show=(x:number)=>`${t12((x%24)*60)} on ${DAYS[((Math.floor(x/24)%7)+7)%7]}`;
   const answer=show(at),now=day*24+hour;
   return m.choose({ask:`What day and time was it ${back} hours earlier?`,answer,context:[`It is now ${t12(hour*60)} on ${DAYS[day]}.`],
    clue:'24 hours earlier is the same time on the day before.',start:`First count back to midnight at the start of ${DAYS[day]}.`,
    steps:[['Count back to midnight.',`${hour} hours back reaches 12.00 a.m. on ${DAYS[day]}`],['Find the hours left to count back.',`${back} − ${hour} = ${back-hour}`],['Count back the rest, one day for every 24 hours.',answer]],
    slips:[{value:show(at+24),slip:'one day too few',say:'Count how many times you passed midnight.'},{value:show(now+back),slip:'the hours were added',say:'“Earlier” means count back.'}]},[show(at+24),show(at-24),show(now+back),show(at+12)].filter(x=>x!==answer).slice(0,3));
  }},
 {id:'p4-share-outside-two',family:'fractions:F018',from:[30464,65365],title:'Use the rest to find another group',objective:'Find the fraction that is left, then use it to find other groups.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3),[p,s1,q,d]=m.r.pick([[1,3,1,6],[1,4,3,8],[1,5,3,10],[2,5,1,10],[1,2,1,8],[1,4,5,12],[1,3,5,12],[1,6,7,12],[1,3,4,9],[1,5,1,10]]),k=d/s1,x=p*k,rest=d-x-q,u=m.r.int(3,20),total=d*u,left=rest*u;
   const A=x*u,B=q*u,names=['chocolate','vanilla'];
   const context=[`At a party, ${p}/${s1} of the children chose ${names[0]} ice cream and ${q}/${d} of them chose ${names[1]}. The other ${left} children chose strawberry.`];
   const clue='The whole group is 1. Find the fraction for the children who are left, then use their number.';
   const start=`Make ${p}/${s1} and ${q}/${d} have the same denominator. Then take both from the whole.`;
   const base:Step[]=[['Use the same denominator.',`${p}/${s1} = ${x}/${d}`],['Find the fraction that chose strawberry.',`${d}/${d} − ${x}/${d} − ${q}/${d} = ${rest}/${d}`],[`${rest} units is ${left} children. Find 1 unit.`,`${left} ÷ ${rest} = ${u}`]];
   if(v===0)return m.ask({ask:'How many children chose vanilla ice cream?',answer:B,context,clue,start,steps:[...base,['Find the vanilla units.',`${q} × ${u} = ${B}`]],
    slips:[{value:total,slip:'all the children were counted',say:'Find only the vanilla group.'},{value:A,slip:'the chocolate group was found',say:'Read which flavour is asked for.'}]});
   if(v===1){const more=Math.abs(A-B),first=A>B?names[0]:names[1],second=A>B?names[1]:names[0];
    if(more)return m.ask({ask:`How many more children chose ${first} than ${second}?`,answer:more,context,clue,start,steps:[...base,['Find the difference in units.',`${Math.max(x,q)} − ${Math.min(x,q)} = ${Math.abs(x-q)}`],['Multiply by 1 unit.',`${Math.abs(x-q)} × ${u} = ${more}`]],
     slips:[{value:A+B,slip:'the two groups were added',say:'“How many more” asks for the difference.'}]});}
   return m.ask({ask:'How many children chose chocolate or vanilla altogether?',answer:A+B,context,clue,start,steps:[...base,['Find the chocolate and vanilla units.',`${x} + ${q} = ${x+q}`],['Multiply by 1 unit.',`${x+q} × ${u} = ${A+B}`]],
    slips:[{value:total,slip:'the strawberry group was included',say:'Count only chocolate and vanilla.'}]});
  }},
 {id:'p4-name-angle-by-size',family:'angles:F002',from:[9907,46504],title:'Name the angle with a given size',objective:'Read three-letter angle names and match them to openings in a diagram.',skillIds:['P4.S.ANGLE.01'],
  make:m=>{
   const v=m.variant(2),L=['A','B','C','D'];
   const gaps=m.until(()=>[m.r.int(5,14)*5,m.r.int(5,14)*5,m.r.int(5,14)*5],g=>{const s=[g[0],g[1],g[2],g[0]+g[1],g[1]+g[2],g[0]+g[1]+g[2]];return g[0]+g[1]+g[2]<=175&&new Set(s).size===6;});
   const at:number[]=[2];for(const g of gaps)at.push(at[at.length-1]+g);
   const O:Pt=[0,0],tips=at.map(d=>polar(O,10,d));
   const items:FigureItem[]=[...tips.map((p):FigureItem=>({k:'line',p:[O,p]})),...tips.map((_,i):FigureItem=>({k:'text',at:polar(O,11.3,at[i]),t:L[i]})),{k:'text',at:[0,-1.2],t:'O'},
    ...gaps.map((_,i):FigureItem=>({k:'angle',at:O,a:tips[i],b:tips[i+1]})),...gaps.map((g,i):FigureItem=>({k:'text',at:polar(O,i===1?6:4.6,(at[i]+at[i+1])/2),t:`${g}°`}))];
   const picture=figure(`Four lines OA, OB, OC and OD meet at O, in that order. Angle AOB is ${gaps[0]}°, angle BOC is ${gaps[1]}° and angle COD is ${gaps[2]}°.`,items);
   const [i,j]=m.r.pick([[0,2],[1,3]] as const),size=gaps[i]+gaps[i+1],name=`∠${L[i]}O${L[j]}`;
   const clue='In a three-letter angle name, the middle letter is the corner. The other two letters are the ends of the arms.';
   const sum:Step=['Add the two small angles inside it.',`${gaps[i]}° + ${gaps[i+1]}° = ${size}°`];
   if(v===0){const wrong=['∠AOB','∠BOC','∠COD','∠AOC','∠BOD','∠AOD'].filter(x=>x!==name);
    return m.choose({ask:`Which angle is equal to ${size}°?`,answer:name,picture,clue,start:`No single marked angle is ${size}°. Try adding two angles that are side by side.`,steps:[sum,['Name the angle using its two outer arms, with O in the middle.',name]]},m.r.shuffle(wrong).slice(0,3));}
   return m.ask({ask:`Find ${name}.`,answer:size,unit:'°',picture,clue,start:`Trace the arms O${L[i]} and O${L[j]}. Which marked angles lie between them?`,steps:[[`${name} is between the arms O${L[i]} and O${L[j]}. It is made of two marked angles.`],sum],
    slips:[{value:gaps[i],slip:'only one of the angles was read',say:`${name} covers two marked angles.`},{value:gaps[0]+gaps[1]+gaps[2],slip:'the whole opening was added',say:`Stop at the arm O${L[j]}.`}]});
  }},
 {id:'p4-money-from-packs',family:'money:F001',from:[38070,65364],title:'Money from selling full packs',objective:'Find how many packs can be sold, then find the money collected.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),per=m.r.pick([4,5,6,8]),price=m.r.int(3,9),[thing,pack,maker]=m.r.pick([['muffins','box','A baker made'],['oranges','bag','A farmer picked'],['eggs','tray','A farm collected'],['curry puffs','box','A stall made']]),packs=m.r.int(18,90);
   const packsName=pack==='box'?'boxes':pack+'s';
   const clue='Find how many things are sold, then how many full packs they make.';
   if(v===0){const bad=m.r.int(11,49),total=packs*per+bad,ans=packs*price;
    return m.ask({ask:'How much money was collected? Give your answer in dollars.',answer:ans,unit:'dollars',context:[`${maker} ${total} ${thing}. ${bad} of them were damaged and thrown away.`,`The rest were packed into ${packsName} of ${per}. Each ${pack} was sold for $${price}. All the ${packsName} were sold.`],
     clue,start:`Take the ${bad} damaged ${thing} away from ${total} first.`,steps:[[`Find the good ${thing}.`,`${total} − ${bad} = ${packs*per}`],[`Find the number of ${packsName}.`,`${packs*per} ÷ ${per} = ${packs}`],['Multiply by the price of each.',`${packs} × ${price} = ${ans}`]],
     slips:[{value:packs*per*price,slip:`each of the ${thing} was priced on its own`,say:`The price is for one ${pack} of ${per}.`},{value:packs,slip:`the number of ${packsName} was given`,say:'Find the money collected.'}]});}
   if(v===1){const unsold=m.r.int(2,9),total=packs*per,ans=(packs-unsold)*price;
    return m.ask({ask:'How much money was collected? Give your answer in dollars.',answer:ans,unit:'dollars',context:[`${maker} ${total} ${thing} and packed them into ${packsName} of ${per}. Each ${pack} cost $${price}.`,`At the end of the day, ${unsold} ${packsName} were not sold.`],
     clue,start:`Find how many ${packsName} there were. Then take away the ones not sold.`,steps:[[`Find the number of ${packsName}.`,`${total} ÷ ${per} = ${packs}`],[`Find the ${packsName} sold.`,`${packs} − ${unsold} = ${packs-unsold}`],['Multiply by the price.',`${packs-unsold} × ${price} = ${ans}`]],
     slips:[{value:packs*price,slip:`the unsold ${packsName} were included`,say:`Money comes only from the ${packsName} that were sold.`}]});}
   const [n,d]=m.r.pick([[2,3],[3,4],[3,5],[5,6],[3,8]]),sold=n*m.r.int(2,12);
   return m.ask(packShare(per,price,thing,pack,packsName,maker,n,d,sold));
  }},
 {id:'p4-identical-shapes-lengths',family:'measurement:F006',from:[9442,91490],title:'Lengths in figures made of identical shapes',objective:'Use equal sides of identical shapes to find a missing length.',skillIds:['P4.S.SHAPE.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   const clue='Identical shapes have equal sides. Match the sides that line up.';
   if(v===0){const [up,flat]=m.r.pick([[5,2],[4,2],[6,3],[3,2],[5,3],[4,3],[6,2]]),g=gcd(up,flat),L=up/g,S=flat/g,u=m.r.int(2,6),a=L*u,b=S*u,W=up*b,H=a+b;
    const items:FigureItem[]=[...Array.from({length:up},(_,i):FigureItem=>({k:'poly',p:rect(i*b,b,b,a),fill:'a'})),...Array.from({length:flat},(_,i):FigureItem=>({k:'poly',p:rect(i*a,0,a,b),fill:'b'})),
     {k:'text',at:[0,H],t:'A',dx:-10,dy:-8},{k:'text',at:[W,H],t:'B',dx:10,dy:-8},{k:'text',at:[W,0],t:'C',dx:10,dy:14},{k:'text',at:[0,0],t:'D',dx:-10,dy:14},{k:'side',a:[0,H],b:[W,H],t:`${W} cm`,bar:true}];
    return m.ask({ask:'Find the length of BC.',answer:H,unit:'cm',context:[`Rectangle ABCD is made of ${up+flat} identical small rectangles. ${up} of them stand upright in the top row and ${flat} lie flat in the bottom row.`],
     picture:figure(`Rectangle ABCD. AB is ${W} cm. A top row of ${up} upright identical rectangles sits on a bottom row of ${flat} of the same rectangles lying flat.`,items),
     clue,start:`The top row shows that ${up} short sides make ${W} cm.`,steps:[['Find the short side of a small rectangle.',`${W} ÷ ${up} = ${b} cm`],['Find the long side from the bottom row.',`${W} ÷ ${flat} = ${a} cm`],['BC is one long side and one short side.',`${a} + ${b} = ${H} cm`]],
     slips:[{value:a,slip:'only one row was counted',say:'BC goes past both rows.'},{value:2*a,slip:'two long sides were added',say:'The top rectangles stand on their short side, but the bottom ones lie flat.'}]});}
   if(v===1){const b=m.r.int(3,9),t=m.r.int(2,8),a=b+t,S=a+b;
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,a,b),fill:'a'},{k:'poly',p:rect(a,0,b,a),fill:'b'},{k:'poly',p:rect(b,a,a,b),fill:'a'},{k:'poly',p:rect(0,b,b,a),fill:'b'},{k:'poly',p:rect(b,b,t,t),fill:'paper'},
     {k:'side',a:[0,0],b:[S,0],t:`${S} cm`,flip:true,bar:true},{k:'side',a:[b,b],b:[a,b],t:`${t} cm`}];
    return m.ask({ask:'Find the breadth of one rectangle.',answer:b,unit:'cm',context:[`A large square of side ${S} cm is made of 4 identical rectangles and a small square of side ${t} cm.`],
     picture:figure(`A square of side ${S} cm made of 4 identical rectangles arranged around a small square of side ${t} cm.`,items),
     clue,start:'Look along one side of the small square. How much longer is the length of a rectangle than its breadth?',steps:[['Along one side of the large square is one length and one breadth.',`length + breadth = ${S} cm`],['The length of a rectangle is one breadth more than the small square.',`length = breadth + ${t} cm`],['Take away the small square side. Two breadths are left.',`${S} − ${t} = ${2*b} cm`],['Halve to get one breadth.',`${2*b} ÷ 2 = ${b} cm`]],
     slips:[{value:a,slip:'the length was found',say:'The breadth is the shorter side.'},{value:(S-t),slip:'the two breadths were not halved',say:'That is two breadths. Halve it.'}]});}
   const top=m.r.int(2,4),bottom=top+m.r.int(2,4),s=m.r.int(3,9),known=top*s,ans=bottom*s;
   const items:FigureItem[]=[...Array.from({length:bottom},(_,i):FigureItem=>({k:'poly',p:rect(i*s,0,s,s),fill:'a'})),...Array.from({length:top},(_,i):FigureItem=>({k:'poly',p:rect(i*s,s,s,s),fill:'b'})),
    {k:'side',a:[0,2*s],b:[known,2*s],t:`${known} cm`,bar:true},{k:'text',at:[0,0],t:'P',dx:-10,dy:14},{k:'text',at:[ans,0],t:'Q',dx:10,dy:14}];
   return m.ask({ask:'Find the length of PQ.',answer:ans,unit:'cm',context:[`The figure is made of ${top+bottom} identical squares. The top row is ${known} cm long.`],
    picture:figure(`Identical squares in two rows. The top row has ${top} squares and is ${known} cm long. The bottom row has ${bottom} squares. PQ is the bottom edge of the bottom row.`,items),
    clue,start:`Count the squares in the top row and use ${known} cm to find one side.`,steps:[['Find the side of one square.',`${known} ÷ ${top} = ${s} cm`],['Count the squares along PQ and multiply.',`${bottom} × ${s} = ${ans} cm`]],
    slips:[{value:known+(bottom-top),slip:'the extra squares were counted as 1 cm each',say:'Each square has a side longer than 1 cm. Find it first.'},{value:(top+bottom)*s,slip:'all the squares were counted',say:'PQ runs along the bottom row only.'}]});
  }},
 {id:'p4-cut-or-grid-length',family:'measurement:F015',from:[9444,56787],title:'Read a length, then use it',objective:'Read a length from a ruler or a grid and use it to find another measurement.',skillIds:['P4.S.SHAPE.01','P4.S.AREA.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const a=m.r.int(1,4),len=m.r.int(5,9),b=a+len,cut=m.r.int(2,len-2),ans=len-cut,END=14,[thing,verb]=m.r.pick([['ribbon','cut off'],['straw','cut off'],['stick of clay','cut off']]);
    const items:FigureItem[]=[{k:'poly',p:rect(a,1.2,len,.8),fill:'a'},{k:'line',p:[[0,0],[END,0]]},...Array.from({length:END+1},(_,i):FigureItem=>({k:'line',p:[[i,0],[i,.4]]})),...Array.from({length:END+1},(_,i):FigureItem=>({k:'text',at:[i,-.8],t:String(i)})),
     {k:'line',p:[[a,0],[a,1.2]],dash:true},{k:'line',p:[[b,0],[b,1.2]],dash:true},{k:'text',at:[END/2,-1.9],t:'cm'}];
    return m.ask({ask:`How long is the ${thing} now?`,answer:ans,unit:'cm',context:[`A ${thing} is placed along a ruler, as shown. Then a piece ${cut} cm long is ${verb} from it.`],
     picture:figure(`A ruler from 0 cm to ${END} cm. A ${thing} starts at the ${a} cm mark and ends at the ${b} cm mark.`,items),
     clue:'The object does not start at 0. Use both ends to find its length.',start:`Read the two ends: ${a} cm and ${b} cm.`,steps:[['Find the length before cutting.',`${b} − ${a} = ${len} cm`],['Take away the piece that was cut off.',`${len} − ${cut} = ${ans} cm`]],
     slips:[{value:b-cut,slip:'the ruler was read as if it started at 0',say:`The ${thing} starts at ${a} cm, not 0 cm.`},{value:len,slip:'the cut piece was not taken away',say:'Take away the piece that was cut off.'}]});}
   const k=m.r.int(2,5),n=m.r.int(3,6),side=n*k,W=n+3,H=4,x=m.r.int(1,2),area=v===1;
   const items:FigureItem[]=[...Array.from({length:W+1},(_,i):FigureItem=>({k:'line',p:[[i,0],[i,H]],thin:true})),...Array.from({length:H+1},(_,i):FigureItem=>({k:'line',p:[[0,i],[W,i]],thin:true})),
    {k:'line',p:[[x,2],[x+n,2]]},{k:'dot',at:[x,2]},{k:'dot',at:[x+n,2]},{k:'text',at:[x,2],t:'E',dy:-12},{k:'text',at:[x+n,2],t:'F',dy:-12}];
   const ans=area?side*side:4*side;
   return m.ask({ask:area?'What is the area of square EFGH?':'What is the perimeter of square EFGH?',answer:ans,unit:area?'cm²':'cm',context:[`Each small square on the grid has sides of ${k} cm. The line EF is one side of a square EFGH.`],
    picture:figure(`A grid of small squares with sides of ${k} cm. Line EF lies along a grid line and covers ${n} small squares.`,items),
    clue:'Count the small squares along EF. Then use the size of each one.',start:`Count the spaces from E to F.`,
    steps:[['Count the small squares along EF.',`${n}`],['Find the length of EF.',`${n} × ${k} = ${side} cm`],area?['Multiply the side by itself.',`${side} × ${side} = ${ans} cm²`]:['A square has 4 equal sides.',`4 × ${side} = ${ans} cm`]],
    slips:[{value:area?n*n:4*n,slip:'the scale of the grid was not used',say:`Each small square is ${k} cm long, not 1 cm.`},{value:area?4*side:side*side,slip:area?'the perimeter was found':'the area was found',say:area?'Area is the side multiplied by itself.':'Perimeter is the distance all round.'}]});
  }},
 {id:'p4-fraction-of-the-remainder',family:'fractions:F024',from:[71563],title:'A fraction of what is left',objective:'Take a fraction of what remains and link it back to the whole.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3),[a]=two(m.r);
   const [d,e,c]=m.r.pick([[4,3,1],[4,3,2],[5,4,1],[5,4,3],[3,4,1],[3,4,3],[5,2,1],[7,3,1],[7,2,1],[4,5,2]] as const);
   const after=d-1,part=after/e*c;
   const split=Number.isInteger(part)?1:e,units=d*split,first=split,rem=after*split,second=rem/e*c,left=rem-second;
   const u=m.r.int(3,15),total=units*u;
   const clue='The second fraction is a fraction of what is left, not of the whole.';
   const base:Step[]=[[split===1?`Cut the whole into ${d} equal units.`:`Cut the whole into ${d} equal parts, then each part into ${split}, so there are ${units} units.`,`${units} units`],[`Take away 1/${d} of the whole.`,`${units} − ${first} = ${rem} units left`],[`Find ${c}/${e} of what is left.`,`${rem} ÷ ${e} × ${c} = ${count(second,'unit')}`]];
   if(v===0){const yellow=second*u;
    return m.ask({ask:`How many buttons did ${a} have altogether?`,answer:total,context:[`${a} had green, yellow and blue buttons. 1/${d} of the buttons were green.`,`${c}/${e} of the remaining buttons were yellow and the rest were blue. There were ${yellow} yellow buttons.`],
     clue,start:`Draw the whole as equal units. Take away the green part, then find ${c}/${e} of what is left.`,steps:[...base,['Find 1 unit.',`${yellow} ÷ ${second} = ${u}`],['Find all the buttons.',`${units} × ${u} = ${total}`]],
     slips:[{value:yellow/c*e,slip:'only the remaining buttons were found',say:'Add the green buttons too. Find the whole.'}]});}
   if(v===1){const ans=fraction(left,units);
    return m.ask({ask:'What fraction of the buttons were blue? Give your answer in its simplest form.',answer:ans,extra:{requireSimplified:true},context:[`${a} had green, yellow and blue buttons. 1/${d} of the buttons were green.`,`${c}/${e} of the remaining buttons were yellow and the rest were blue.`],
     clue,start:`After the green buttons, ${after}/${d} of the buttons are left.`,steps:[...base,['Find the units that are blue.',`${rem} − ${second} = ${left} units`],['Write the blue units out of all the units, in simplest form.',ans===`${left}/${units}`?ans:`${left}/${units} = ${ans}`]],
     slips:[{value:fraction(e-c,e),slip:'the fraction of the remainder was given',say:'Give the fraction of all the buttons, not of the remaining ones.'}]});}
   const people=m.r.int(3,6),each=m.r.int(2,9),T=units*people*each,rest=left*(T/units),share=rest/people;
   return m.ask({ask:'How many tarts did each neighbour get?',answer:share,context:[`A baker made ${T} tarts. She sold 1/${d} of them in the morning and ${c}/${e} of the remaining tarts in the afternoon.`,`She shared the tarts that were left equally among ${people} neighbours.`],
    clue,start:`Find the tarts left after the morning first.`,steps:[['Find the tarts sold in the morning.',`${T} ÷ ${d} = ${T/d}`],['Find the tarts left.',`${T} − ${T/d} = ${T-T/d}`],['Find the tarts sold in the afternoon.',`${T-T/d} ÷ ${e} × ${c} = ${(T-T/d)/e*c}`],['Find the tarts left at the end.',`${T-T/d} − ${(T-T/d)/e*c} = ${rest}`],['Share them equally.',`${rest} ÷ ${people} = ${share}`]],
    slips:[{value:rest,slip:'the tarts were not shared',say:`Divide the tarts that are left among the ${people} neighbours.`}]});
  }},
];
/** Money question where the second amount is a fraction of the first. */
function money4(m:Maker,a:string,T:number,n:number,d:number,half:number){
 const bag=T/d*n,book=bag/half,left=T-bag-book;
 return m.ask({ask:`How much money did ${a} have left? Give your answer in dollars.`,answer:left,unit:'dollars',context:[`${a} had $${T}. ${a} spent ${n}/${d} of the money on a bag.`,`Then ${a} spent 1/${half} as much on a book as on the bag.`],
  clue:'The book is a fraction of the price of the bag, not of all the money.',start:`Find the price of the bag first. It is ${n}/${d} of $${T}.`,
  steps:[['Find the price of the bag.',`${T} ÷ ${d} × ${n} = ${bag}`],['Find the price of the book.',`${bag} ÷ ${half} = ${book}`],['Take both away from the money at first.',`${T} − ${bag} − ${book} = ${left}`]],
  slips:[{value:T-bag-T/half,slip:'the book was taken as a fraction of all the money',say:'The book costs a fraction of what the bag cost.'},{value:T-bag,slip:'the book was left out',say:'Take away the price of the book too.'}]});
}
/** Only a fraction of the stock is packed and sold. */
function packShare(per:number,price:number,thing:string,pack:string,packsName:string,maker:string,n:number,d:number,sold:number):Spec{
 const part=sold*per,total=part/n*d,ans=sold*price;
 return {ask:'How much money was collected? Give your answer in dollars.',answer:ans,unit:'dollars',context:[`${maker} ${total} ${thing}. ${n}/${d} of them were packed into ${packsName} of ${per}.`,`Each ${pack} was sold for $${price}. All these ${packsName} were sold.`],
  clue:'Find how many are packed before counting the packs.',start:`Find ${n}/${d} of ${total} first.`,steps:[[`Find the ${thing} that were packed.`,`${total} ÷ ${d} × ${n} = ${part}`],[`Find the number of ${packsName}.`,`${part} ÷ ${per} = ${sold}`],['Multiply by the price of each.',`${sold} × ${price} = ${ans}`]],
  slips:[{value:total/per*price,slip:`all the ${thing} were packed`,say:`Only ${n}/${d} of the ${thing} were packed.`}]};
}
export default define(4,PATTERNS);
