import {define,type Maker,type Pattern} from './define';
import {figure,rect} from './figure';
import {NAMES,mixed,plain,two,type Slip} from '../core/kit';

const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
/** Whole hundredths written as a number: 275 reads 2.75. */
const h=(n:number)=>plain(Math.round(n)/100);
const three=(m:Maker)=>m.r.shuffle(NAMES).slice(0,3);

const PATTERNS:Pattern[]=[
 {id:'p4-mixed-unit-multiples',family:'measurement:F008',from:[84798,103116],title:'Multiples of a mass or length in mixed units',objective:'Change mixed units to one unit, multiply or combine, and write the answer in the unit asked.',skillIds:['P3.S.MEASURE.03','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const kg=m.r.int(1,6),g=m.r.int(1,19)*50,k=m.r.int(3,9),[one,many]=m.r.pick([['bag of rice','bags of rice'],['box of tiles','boxes of tiles'],['sack of sand','sacks of sand']]);
    const each=kg+g/1000,total=k*(1000*kg+g);
    return m.ask({ask:`What is the total mass of ${k} such ${many}? Give your answer in kilograms.`,answer:total/1000,unit:'kg',context:[`The mass of one ${one} is ${kg} kg ${g} g.`],
     clue:'Write the grams as part of a kilogram first, then multiply.',start:`${g} g is ${plain(g/1000)} kg, so one ${one} is ${plain(each)} kg.`,
     steps:[['Write the mass in kilograms.',`${kg} kg ${g} g = ${plain(each)} kg`],[`Multiply by ${k}.`,`${plain(each)} × ${k} = ${plain(total/1000)} kg`]],
     slips:[say(k*kg+g/1000,'only the kilograms were multiplied','The grams must be multiplied too. Change the whole mass to kilograms, then multiply.')]});
   }
   if(v===1){
    const {mt,cm,k}=m.until(()=>({mt:m.r.int(1,3),cm:m.r.int(2,18)*5,k:m.r.int(2,5)}),x=>(x.k*(100*x.mt+x.cm))%100!==0),[one,thing]=m.r.pick([['stick','pole'],['rope','cable'],['strip of wood','plank']]);
    const each=100*mt+cm,total=k*each;
    return m.pair({ask:`What is the length of the ${thing}? Give your answer in metres and centimetres.`,context:[`The length of a ${one} is ${mt} m ${cm} cm. The ${thing} is ${k} times as long as the ${one}.`],
     clue:'Change the length to centimetres, multiply, then change back to metres and centimetres.',start:`${mt} m ${cm} cm = ${each} cm.`,
     steps:[['Change to centimetres.',`${mt} m ${cm} cm = ${each} cm`],[`Multiply by ${k}.`,`${each} × ${k} = ${total} cm`],['Change back. 100 cm make 1 m.',`${total} cm = ${Math.floor(total/100)} m ${total%100} cm`]],
     slips:[]},[String(Math.floor(total/100)),String(total%100)],['metres','centimetres']);
   }
   const a=m.r.int(300,550),b=m.r.int(21,89),[p,q]=two(m.r);
   return m.ask({ask:`What is the total mass of ${p} and ${q}?`,answer:(2*a-b)/10,unit:'kg',context:[`${p} has a mass of ${plain(a/10)} kg. ${q} is ${plain(b/10)} kg lighter than ${p}.`],
    clue:'Find the lighter mass first. Then add the two masses.',start:`${q} has a mass of ${plain(a/10)} − ${plain(b/10)} kg.`,
    steps:[[`Find ${q}’s mass.`,`${plain(a/10)} − ${plain(b/10)} = ${plain((a-b)/10)} kg`],['Add the two masses.',`${plain(a/10)} + ${plain((a-b)/10)} = ${plain((2*a-b)/10)} kg`]],
    slips:[say((a-b)/10,'only one mass was found','That is the lighter mass only. The question asks for the total of both.')]});
  }},
 {id:'p4-left-after-two-uses',family:'measurement:F013',from:[85844],title:'What is left after two uses that differ',objective:'Find the second amount used from the difference, then take both uses away from the start.',skillIds:['P4.S.DEC.05'],
  make:m=>{
   const more=m.variant(2)===0,[item,u,f,s]=m.r.pick([['cloth','m','a blouse','a skirt'],['rope','m','a swing','a tent'],['paint','ℓ','the door','the fence']]),[p]=two(m.r);
   const a=m.r.int(150,480),x=m.r.int(50,a>100?a-40:90),left=m.r.int(60,250),second=more?a+x:a-x,T=a+second+left;
   return m.ask({ask:`How much ${item} was left?`,answer:left/100,unit:u,context:[`${p} had ${h(T)} ${u} of ${item}. ${p} used ${h(a)} ${u} for ${f}. ${p} used ${h(x)} ${u} ${more?'more':'less'} for ${s} than for ${f}.`],
    clue:`Find how much was used for ${s} first. Then take both amounts away from what ${p} had.`,start:`For ${s}: ${h(a)} ${more?'+':'−'} ${h(x)}.`,
    steps:[[`Find the amount used for ${s}.`,`${h(a)} ${more?'+':'−'} ${h(x)} = ${h(second)} ${u}`],['Add the two amounts used.',`${h(a)} + ${h(second)} = ${h(a+second)} ${u}`],['Take it away from what there was at first.',`${h(T)} − ${h(a+second)} = ${h(left)} ${u}`]],
    slips:[say((T-a-x)/100,`${x/100} was used as the second amount`,`${h(x)} is only the difference. The second amount is ${h(a)} ${more?'plus':'minus'} ${h(x)}.`),say((T-a)/100,'the second amount was left out','Two amounts were used. Take away both.')]});
  }},
 {id:'p4-equal-share-of-rest',family:'measurement:F000',from:[7777,103134],title:'Find one equal share after taking out the rest',objective:'Take away the known amounts from the total, then share what is left equally.',skillIds:['P4.S.DEC.05','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const n=m.r.int(3,6),e=m.r.int(60,260),p=m.r.int(150,600),r=m.r.int(50,600),T=p+n*e+r,[thing,one]=m.r.pick([['ribbon','parcel'],['string','kite'],['wire','frame']]);
    return m.ask({ask:`How many metres of ${thing} were used for each ${one}?`,answer:e/100,unit:'m',context:[`A shop had ${h(T)} m of ${thing}. ${h(p)} m was used for a present. Then ${n} identical ${one}s were made from some of the ${thing}. ${h(r)} m of ${thing} was left.`],
     clue:`Take away the ${thing} that was not used for the ${one}s. What is left was shared equally by ${n} ${one}s.`,start:`${h(T)} − ${h(p)} − ${h(r)} is the length used for the ${n} ${one}s.`,
     steps:[[`Find the length used for the ${one}s.`,`${h(T)} − ${h(p)} − ${h(r)} = ${h(n*e)} m`],[`Share it equally among the ${n} ${one}s.`,`${h(n*e)} ÷ ${n} = ${h(e)} m`]],
     slips:[say((T-p-r)/100,`the ${thing} was not shared`,`That is the length for all ${n} ${one}s. Divide by ${n} to find one.`),say((T-p)/n/100,`the leftover ${thing} was not taken away`,`The leftover ${thing} was not used for the ${one}s. Take it away before you divide.`)]});
   }
   const [a,b]=m.r.pick([['nuts','raisins'],['crackers','biscuits'],['dried mangoes','dried figs']]),n1=m.r.int(3,6),n2=m.r.int(3,7),u1=m.r.int(20,95),u2=m.r.int(20,95),T=n1*u1+n2*u2;
   return m.ask({ask:`What is the mass of each packet of ${b}?`,answer:u2/100,unit:'kg',context:[`${n1} packets of ${a} and ${n2} packets of ${b} have a total mass of ${h(T)} kg. The mass of each packet of ${a} is ${h(u1)} kg.`],
    clue:`Find the mass of the ${a}. What is left is the mass of the ${b}.`,start:`${n1} packets of ${a} have a mass of ${n1} × ${h(u1)} kg.`,
    steps:[[`Find the mass of the ${a}.`,`${n1} × ${h(u1)} = ${h(n1*u1)} kg`],[`Take it from the total to find the mass of the ${b}.`,`${h(T)} − ${h(n1*u1)} = ${h(n2*u2)} kg`],[`Divide by the number of packets of ${b}.`,`${h(n2*u2)} ÷ ${n2} = ${h(u2)} kg`]],
    slips:[say((T-n1*u1)/100,'the mass was not shared','That is the mass of all the packets. Divide by the number of packets.'),say(T/(n1+n2)/100,'the packets were taken to have equal mass','The two kinds of packet have different masses.')]});
  }},
 {id:'p4-contents-and-empty-mass',family:'measurement:F017',from:[86961,79834],title:'Mass of the contents or of the empty container',objective:'Use total mass = empty container + contents to find the part that is missing.',skillIds:['P4.S.DEC.05','P4.S.DEC.04'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const [item,what]=m.r.pick([['basket','mangoes'],['tub','flour'],['crate','oranges']]);
    const empty=m.r.int(400,1800),c=m.until(()=>m.r.int(2000,9999),x=>x%100!==50&&x%100>5&&x%100<95),loaded=empty+c,ans=Math.round(c/100)/10;
    return m.ask({ask:`What is the mass of the ${what}? Give your answer in kilograms, correct to 1 decimal place.`,answer:ans,unit:'kg',context:[`A ${item} with some ${what} has a mass of ${plain(loaded/1000)} kg. The empty ${item} has a mass of ${plain(empty/1000)} kg.`],
     clue:`Take the mass of the empty ${item} away from the total. Then round.`,start:`${plain(loaded/1000)} − ${plain(empty/1000)} gives the mass of the ${what}.`,
     steps:[[`Find the mass of the ${what}.`,`${plain(loaded/1000)} − ${plain(empty/1000)} = ${plain(c/1000)} kg`],['Round to 1 decimal place. Look at the 2nd decimal place.',`${plain(c/1000)} kg ≈ ${plain(ans)} kg`]],
     slips:[say(plain(c/1000),'the answer was not rounded','Your subtraction is right. Now round to 1 decimal place.'),say(Math.floor(c/100)/10,'the digits were cut off instead of rounded','Look at the digit after the first decimal place. If it is 5 or more, round up.')]});
   }
   const u=m.r.int(15,90),k=m.r.int(3,5),n=m.r.int(8,14),box=m.r.int(30,150),T=box+n*u,[tin,tins]=m.r.pick([['tin of soup','tins of soup'],['jar of jam','jars of jam'],['carton of juice','cartons of juice']]);
   return m.ask({ask:'What is the mass of the empty box?',answer:box/100,unit:'kg',context:[`A box is filled with ${n} identical ${tins}. The box and the ${tins} have a total mass of ${h(T)} kg. ${k} such ${tins} have a mass of ${h(k*u)} kg.`],
    clue:'Find the mass of one, then all of them in the box. Take it from the total.',start:`One ${tin} has a mass of ${h(k*u)} ÷ ${k} kg.`,
    steps:[[`Find the mass of 1 ${tin}.`,`${h(k*u)} ÷ ${k} = ${h(u)} kg`],[`Find the mass of ${n} of them.`,`${h(u)} × ${n} = ${h(n*u)} kg`],['Take it away from the total mass.',`${h(T)} − ${h(n*u)} = ${h(box)} kg`]],
    slips:[say((T-k*u)/100,`only ${k} were taken away`,`There are ${n} in the box, not ${k}. Find the mass of all ${n}.`)]});
  }},
 {id:'p4-two-loads-empty-mass',family:'measurement:F012',from:[46510,109317],title:'Empty mass from two loads',objective:'Use the change in total mass to find the mass of the contents, then find the empty container.',skillIds:['P4.S.DEC.05','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const [n,d]=m.r.pick([[1,2],[1,4],[3,4],[1,3],[2,3],[1,5]]),q=m.r.int(2,16)*25,E=m.r.int(30,150)*10,C=d*q,X=E+C,Y=E+n*q,[item,what]=m.r.pick([['jar','sand'],['pail','rice'],['tin','beans']]);
    return m.ask({ask:`What is the mass of the empty ${item}?`,answer:E,unit:'g',context:[`A ${item} completely filled with ${what} has a total mass of ${X} g.`,`When the ${item} is ${n}/${d} full of ${what}, the total mass is ${Y} g.`],
     clue:`The change in mass is the mass of the ${what} that was taken out. It is a fraction of all the ${what}.`,start:`${X} − ${Y} is the mass of ${d-n}/${d} of the ${what}.`,
     steps:[['Find the mass of the part taken out.',`${X} − ${Y} = ${X-Y} g`],...(d-n>1?[[`That is ${d-n}/${d} of the ${what}. Find 1/${d}.`,`${X-Y} ÷ ${d-n} = ${q} g`] as [string,string]]:[]),[`Find the mass of all the ${what} (${d} parts).`,`${q} × ${d} = ${C} g`],['Take it from the full mass.',`${X} − ${C} = ${E} g`]],
     slips:[say(X-Y,'the change in mass was taken as the empty mass','That is the mass of the part of the contents taken out, not the empty container.'),say(X-(X-Y),'the contents were not found','The contents are more than the change in mass. Find all of them first.')]});
   }
   const n=m.r.int(4,9),k=m.r.int(2,n-2),u=m.r.int(60,180),box=m.r.int(50,250),T=box+n*u,[item,things]=m.r.pick([['glass','glasses'],['bowl','bowls'],['mug','mugs']]);
   return m.ask({ask:`What is the mass of the empty box?`,answer:box/100,unit:'kg',context:[`The total mass of a box with ${n} ${things} is ${h(T)} kg. ${k} ${things} are taken out of the box. The total mass is now ${h(k*u)} kg less.`],
    clue:`The drop in mass is the mass of the ${things} taken out. Find one, then all of them.`,start:`${k} ${things} have a mass of ${h(k*u)} kg.`,
    steps:[[`Find the mass of 1 ${item}.`,`${h(k*u)} ÷ ${k} = ${h(u)} kg`],[`Find the mass of ${n} ${things}.`,`${h(u)} × ${n} = ${h(n*u)} kg`],['Take it from the total mass.',`${h(T)} − ${h(n*u)} = ${h(box)} kg`]],
    slips:[say((T-k*u)/100,'the mass of the box was taken as the mass left','That is the mass of the box with the rest of the glasses still inside. Find the box alone.')]});
  }},
 {id:'p4-rounded-or-repacked-total',family:'measurement:F014',from:[81754,113261],title:'Total of equal units, rounded or repacked',objective:'Multiply to find a total, then round it or share it into a new number of groups.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const [one,many]=m.r.pick([['chair','chairs'],['pot plant','pot plants'],['schoolbag','schoolbags']]),n=m.r.int(3,8),g=m.until(()=>m.r.int(1100,4900),x=>(n*x%1000>=100&&n*x%1000<=400)||(n*x%1000>=600&&n*x%1000<=900)),T=n*g,ans=Math.round(T/1000);
    return m.ask({ask:`What is the total mass of ${n} such ${many}? Round off your answer to the nearest kilogram.`,answer:ans,unit:'kg',context:[`The mass of one ${one} is ${g} g.`],
     clue:'Multiply first. Then change grams to kilograms and round.',start:`${n} × ${g} g gives the total mass in grams.`,
     steps:[['Multiply to find the total in grams.',`${g} × ${n} = ${T} g`],['Change to kilograms.',`${T} g = ${plain(T/1000)} kg`],['Round to the nearest kilogram.',`${plain(T/1000)} kg ≈ ${ans} kg`]],
     slips:[say(plain(T/1000),'the answer was not rounded','Your total is right. Now round it to the nearest kilogram.')]});
   }
   const {n,u,q}=m.until(()=>({n:m.r.int(2,7),u:m.r.int(7,32),q:m.r.pick([2,4,5,8])}),x=>(x.n*x.u*1000)%x.q===0&&x.n*x.u/x.q<=40&&(x.n*x.u)%x.q!==0),T=n*u,[what,pack]=m.r.pick([['rice','bags'],['sugar','packets'],['flour','bags']]);
   return m.ask({ask:`How many kilograms of ${what} are in each of the ${pack}?`,answer:T/q,unit:'kg',context:[`There were ${n} sacks of ${what}. Each sack had ${u} kg of ${what}. All the ${what} was repacked equally into ${q} ${pack}.`],
    clue:'Find the total mass. Then share it equally into the new number of groups.',start:`The total mass is ${n} × ${u} kg.`,
    steps:[['Find the total mass.',`${n} × ${u} = ${T} kg`],[`Share it equally into ${q} ${pack}.`,`${T} ÷ ${q} = ${plain(T/q)} kg`]],
    slips:[say(u/q,'only one sack was shared','All the sacks were repacked. Find the total mass first.')]});
  }},
 {id:'p4-multiple-comparison',family:'measurement:F004',from:[7780,9905],title:'A length or mass that is several times another',objective:'Use "times as long" or "times as heavy" to find a missing length or the combined mass.',skillIds:['P4.S.MD.01','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const s1=m.r.int(3,9),s2=m.r.int(3,9),B=s1+s2,k=m.r.pick([2,3,4]),W=k*B;
    return m.ask({ask:'What is the length of the rectangle?',answer:W,unit:'cm',
     context:[`The breadth of a rectangle is made up of two parts: ${s1} cm and ${s2} cm. The length of the rectangle is ${k} times its breadth.`],
     picture:figure(`A rectangle. Its breadth is split into two parts of ${s1} cm and ${s2} cm. Its length is ${k} times its breadth.`,[
      {k:'poly',p:rect(0,0,W,B),fill:'a'},{k:'line',p:[[0,s1],[W,s1]],dash:true,thin:true},
      {k:'side',a:[0,0],b:[0,s1],t:`${s1} cm`,bar:true},{k:'side',a:[0,s1],b:[0,B],t:`${s2} cm`,bar:true},{k:'side',a:[W,B],b:[0,B],t:'?',flip:true}]),
     clue:'Find the whole breadth first. The length is that many times over.',start:`The breadth is ${s1} + ${s2} cm.`,
     steps:[['Add the two parts to find the breadth.',`${s1} + ${s2} = ${B} cm`],[`The length is ${k} times the breadth.`,`${B} × ${k} = ${W} cm`]],
     slips:[say(s1+s2,'the breadth was given as the length','That is the breadth. The length is more than the breadth.'),say(Math.max(s1,s2)*k,'only the longer part was multiplied','The breadth is both parts together.')]});
   }
   const k=m.r.pick([3,4,5,6]),L=m.r.int(12,95),H=k*L,[a,b]=m.r.pick([['pumpkin','pineapple'],['watermelon','papaya'],['cabbage','lettuce']]);
   return m.ask({ask:`What is the total mass of the ${a} and the ${b}?`,answer:(H+L)/100,unit:'kg',context:[`The mass of the ${a} is ${h(H)} kg. The ${a} is ${k} times as heavy as the ${b}.`],
    clue:`Think of the ${b} as one unit. The ${a} is several of those units.`,start:`${h(H)} kg is ${k} units. Divide to find one unit.`,
    steps:[[`Find the mass of the ${b}.`,`${h(H)} ÷ ${k} = ${h(L)} kg`],['Add the two masses.',`${h(H)} + ${h(L)} = ${h(H+L)} kg`]],
    slips:[say(L/100,'only the lighter mass was found','Add the mass of the heavier one too.'),say(H*(k+1)/100,'the mass was multiplied','The lighter one is found by dividing, not multiplying.')]});
  }},
 {id:'p4-two-combinations-masses',family:'measurement:F020',from:[93298,114465],title:'Masses from two different combinations',objective:'Make one kind of item equal in both combinations, then compare to find the mass of one item.',skillIds:['P4.S.MD.01','P4.S.DEC.05'],
  make:m=>{
   const [A,B,Ap,Bp]=m.r.pick([['bag of beans','packet of sugar','bags of beans','packets of sugar'],['sack of rice','tin of milk powder','sacks of rice','tins of milk powder'],['bag of flour','tub of butter','bags of flour','tubs of butter']]);
   const a1=m.r.int(1,2),c1=m.r.int(1,3),k=m.r.pick([2,3]),a2=k*a1+m.r.int(1,3),v=m.r.int(20,180),ask1=m.variant(2)===0;
   const {u,N}=m.until(()=>({u:m.r.int(40,400),N:m.r.int(4,6)}),x=>(ask1?x.u:x.N*x.u)%100!==0);
   const c2=k*c1,P=a1*u+c1*v,Q=a2*u+c2*v,d=a2-k*a1;
   const cnt=(n:number,s:string,p:string)=>`${n} ${n===1?s:p}`;
   return m.ask({ask:ask1?`What is the mass of 1 ${A}?`:`What is the mass of ${N} ${Ap}?`,answer:ask1?u/100:N*u/100,unit:'kg',
    context:[`${cnt(a1,A,Ap)} and ${cnt(c1,B,Bp)} have a mass of ${h(P)} kg.`,`${cnt(a2,A,Ap)} and ${cnt(c2,B,Bp)} have a mass of ${h(Q)} kg.`],
    clue:`Make the number of ${Bp} the same in both. Then the only difference is the ${Ap}.`,start:`Multiply the first line by ${k}. Then there are ${c2} ${Bp} in both.`,
    steps:[[`Multiply the first line by ${k}.`,`${cnt(k*a1,A,Ap)} and ${cnt(c2,B,Bp)} have a mass of ${k} × ${h(P)} = ${h(k*P)} kg`],[`Compare with the second line. The ${Bp} cancel.`,`${h(Q)} − ${h(k*P)} = ${h(Q-k*P)} kg`],[`That is the mass of ${cnt(d,A,Ap)}. Find 1 ${A}.`,`${h(Q-k*P)} ÷ ${d} = ${h(u)} kg`],...(ask1?[]:[[`Find the mass of ${N} ${Ap}.`,`${h(u)} × ${N} = ${h(N*u)} kg`] as [string,string]])],
    slips:[say(Q/100,'a total mass was given','That is the mass of a whole combination. Compare the two lines to cancel one kind of item.')]});
  }},
 {id:'p4-added-mass-multiple',family:'measurement:F016',from:[11047],title:'A mass that is a multiple of what was added',objective:'Find what was added from the two totals, then use it to find the other masses.',skillIds:['P4.S.DEC.05','P4.S.DEC.06'],
  make:m=>{
   const k=m.r.pick([2,3,4]),add=m.r.int(40,150),pk=k*add,basket=m.r.int(30,120),T1=basket+pk,T2=T1+add,[a,b,c]=m.r.pick([['pumpkin','potatoes','basket'],['watermelon','oranges','crate'],['dictionary','pencils','bag']]);
   return m.pair({ask:`Find the mass of the ${a} and the mass of the empty ${c}.`,context:[`A ${c} with a ${a} in it has a mass of ${h(T1)} kg. Some ${b} are added to the ${c}. The total mass is now ${h(T2)} kg. The mass of the ${a} is ${k} times the mass of the ${b} that were added.`],
    clue:`The change in total mass is the mass of the ${b}.`,start:`The ${b} have a mass of ${h(T2)} − ${h(T1)} kg.`,
    steps:[[`Find the mass of the ${b}.`,`${h(T2)} − ${h(T1)} = ${h(add)} kg`],[`The ${a} is ${k} times as heavy.`,`${h(add)} × ${k} = ${h(pk)} kg`],[`Take the ${a} from the first total to find the ${c}.`,`${h(T1)} − ${h(pk)} = ${h(basket)} kg`]],slips:[]},[h(pk),h(basket)],[`${a} (kg)`,`empty ${c} (kg)`],true);
  }},
 {id:'p4-three-distances',family:'measurement:F023',from:[105748],title:'Total of three distances in kilometres and metres',objective:'Find a fraction of a distance and an extra distance in metres, then add all three in kilometres.',skillIds:['P4.S.FRAC.03','P3.S.MEASURE.03'],
  make:m=>{
   const [A,B,C]=three(m),d=m.r.pick([2,4,5]),n=m.r.pick([1,2,3,4].filter(x=>x<d)),k=m.r.int(1,4),F=d*k,S=n*k,x=m.r.int(2,9)*50,total=F+S+S+x/1000,verb=m.r.pick(['cycled','walked']);
   return m.ask({ask:`What is the total distance that ${A}, ${B} and ${C} ${verb}? Give your answer in kilometres.`,answer:total,unit:'km',context:[`${A} ${verb} ${F} km. ${B} ${verb} ${n}/${d} of the distance that ${A} ${verb}. ${C} ${verb} ${x} m more than ${B}.`],
    clue:`Find ${B}’s distance first, then ${C}’s. Write all in kilometres before adding.`,start:`${n}/${d} of ${F} km is ${B}’s distance.`,
    steps:[[`Find ${B}’s distance.`,`${n}/${d} of ${F} = ${S} km`],[`Change ${x} m to kilometres.`,`${x} m = ${plain(x/1000)} km`],[`Find ${C}’s distance.`,`${S} + ${plain(x/1000)} = ${plain(S+x/1000)} km`],['Add the three distances.',`${F} + ${S} + ${plain(S+x/1000)} = ${plain(total)} km`]],
    slips:[say(F+S+S+x,'metres were added to kilometres','The distance in metres must be changed to kilometres before adding.'),say(F+S,'only two distances were added','Add the distance of all three people.')]});
  }},
 {id:'p4-equalising-transfer',family:'measurement:F019',from:[86920],title:'Water poured until both have the same amount',objective:'Half of the difference is moved. Use it to find an amount before or after the move.',skillIds:['P4.S.DEC.05','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(3),D=m.r.int(11,59),E=m.r.int(30,120),[A,B]=m.r.pick([['tank','pail'],['bucket','basin'],['drum','jug']]);
   const ctx=`A ${A} had ${plain(D/10)} ℓ more water than a ${B}. Some water was poured from the ${A} into the ${B}. Then the ${A} and the ${B} each had ${plain(E/10)} ℓ of water.`;
   const half=D/20;
   if(v===0)return m.ask({ask:`How much water was in the ${B} at first?`,answer:E/10-half,unit:'ℓ',context:[ctx],clue:'The water poured out is half of the difference.',start:`Half of ${plain(D/10)} ℓ is the water poured into the ${B}.`,
    steps:[['Find the water poured.',`${plain(D/10)} ÷ 2 = ${plain(half)} ℓ`],[`The ${B} gained this much. Take it away from its final amount.`,`${plain(E/10)} − ${plain(half)} = ${plain(E/10-half)} ℓ`]],
    slips:[say(E/10-D/10,'the whole difference was taken away','The difference is shared out. Only half of it is poured into the '+B+'.'),say(E/10+half,'the amount poured was added','The '+B+' gained water. To find what it had at first, take the amount away.')]});
   if(v===1)return m.ask({ask:`How much water was in the ${A} at first?`,answer:E/10+half,unit:'ℓ',context:[ctx],clue:'The water poured out is half of the difference.',start:`Half of ${plain(D/10)} ℓ is the water poured out.`,
    steps:[['Find the water poured.',`${plain(D/10)} ÷ 2 = ${plain(half)} ℓ`],[`The ${A} lost this much. Add it to its final amount.`,`${plain(E/10)} + ${plain(half)} = ${plain(E/10+half)} ℓ`]],
    slips:[say(E/10+D/10,'the whole difference was added','Only half of the difference is poured out.')]});
   return m.ask({ask:`How much water was poured from the ${A} into the ${B}?`,answer:half,unit:'ℓ',context:[ctx],clue:'To become equal, each one moves half of the difference.',start:`The difference is ${plain(D/10)} ℓ.`,
    steps:[[`The ${A} has more water than the ${B} by this much.`,`${plain(D/10)} ℓ`],['Halve the difference.',`${plain(D/10)} ÷ 2 = ${plain(half)} ℓ`]],slips:[say(D/10,'the whole difference was given','If all of it were poured, the '+B+' would have more than the '+A+'. Pour half.')]});
  }},
 {id:'p4-row-with-spaces',family:'measurement:F024',from:[109325],title:'How many in a row with gaps',objective:'Take off the first item, then count how many equal blocks of item and gap fit in the rest.',skillIds:['P4.S.MD.03','P4.S.AREA.01'],
  make:m=>{
   if(m.variant(2)===0){
    const n=m.r.int(3,6),j=m.r.int(1,3),g=m.r.int(1,3),t=m.r.int(6,10),s=m.r.int(3,6),block=j*s+(j+1)*g+t,L=n*t+(n-1)*(j*s+(j+1)*g);
    return m.ask({ask:'How many tanks were there?',answer:n,context:[`Some tanks and jeeps were in one row. Between every two tanks, there ${j===1?'was 1 jeep':`were ${j} jeeps`}. The space between every two vehicles was ${g} m. Each tank was ${t} m long. Each jeep was ${s} m long.`,`The distance from the front of the first tank to the back of the last tank was ${L} m.`],
     clue:'Take the first tank away. What is left is made of equal blocks: gap, jeeps and gaps, then a tank.',start:'One block is the jeeps, the spaces around them, and one tank.',
     steps:[['Find the length of one block.',`${t} + ${j} × ${s} + ${j+1} × ${g} = ${block} m`],['Take the first tank away.',`${L} − ${t} = ${L-t} m`],['Find the number of blocks.',`${L-t} ÷ ${block} = ${n-1}`],['Add the first tank back.',`${n-1} + 1 = ${n}`]],
     slips:[say(n-1,'the first tank was not counted','The first tank has no block before it. Add it back.')]});
   }
   const n=m.r.int(4,12),w=m.r.int(5,12),p=m.r.int(40,120),L=n*w+(n-1)*p;
   return m.ask({ask:'How many posts are there?',answer:n,context:[`A fence has posts and panels in one row. It begins and ends with a post. Each post is ${w} cm wide. A panel ${p} cm wide is fixed between every two posts.`,`The length of the whole fence is ${L} cm.`],
    clue:'Take one post away. What is left is made of equal blocks of panel and post.',start:`One block is a panel and a post: ${p} + ${w} cm.`,
    steps:[['Find the length of one block.',`${p} + ${w} = ${p+w} cm`],['Take the first post away.',`${L} − ${w} = ${L-w} cm`],['Find the number of blocks.',`${L-w} ÷ ${p+w} = ${n-1}`],['Add the first post back.',`${n-1} + 1 = ${n}`]],
    slips:[say(n-1,'the first post was not counted','The first post has no block before it. Add it back.'),say(Math.round(L/(p+w)*100)/100,'the whole length was shared','Take away the first post before dividing.')]});
  }},
 {id:'p4-next-mixed-mass',family:'measurement:F010',from:[27584],title:'The next mass when each step adds the same amount',objective:'Find how much the mass goes up each step, then add it again to find the next mass as a mixed number.',skillIds:['P4.S.FRAC.04','P4.S.FRAC.01'],
  make:m=>{
   const {a,s,d,n}=m.until(()=>({d:m.r.pick([2,4,5,8]),a:m.r.int(5,30),s:m.r.int(1,9),n:m.r.int(3,6)}),x=>x.a>x.s&&x.a%x.d!==0&&(x.a+x.s)%x.d!==0&&(x.a+2*x.s)%x.d!==0&&x.a+2*x.s>x.d),[,many]=m.r.pick([['book','books'],['magazine','magazines'],['tin','tins']]);
   return m.ask({ask:`What is the total mass of the box with ${3*n} ${many}? Give your answer as a mixed number.`,answer:mixed(a+2*s,d),unit:'kg',extra:{requireMixed:true},
    context:[`A box with ${n} ${many} has a total mass of ${mixed(a,d)} kg. The same box with ${2*n} ${many} has a total mass of ${mixed(a+s,d)} kg. All the ${many} have the same mass.`],
    clue:`Each ${n} more ${many} add the same mass. Find it by subtracting.`,start:`Subtract ${mixed(a,d)} from ${mixed(a+s,d)} to find the mass of ${n} ${many}.`,
    steps:[[`Find the mass of ${n} ${many}.`,`${mixed(a+s,d)} − ${mixed(a,d)} = ${mixed(s,d)} kg`],[`Another ${n} ${many} are added to the box with ${2*n}.`,`${mixed(a+s,d)} + ${mixed(s,d)} = ${mixed(a+2*s,d)} kg`]],
    slips:[say(mixed(2*a+s,d),'the two masses were added','Adding the two total masses counts the box twice. Find what ' +n+' more '+many+' add.')]});
  }},
 {id:'p4-two-container-capacity',family:'measurement:F026',from:[113245],title:'Total capacity of two sizes of container',objective:'Use "times as much" to find the capacity of the other container, then add the totals.',skillIds:['P4.S.DEC.06','P3.S.MEASURE.03'],
  make:m=>{
   const k=m.r.pick([2,3,4]),x=m.r.int(2,5),y=m.r.int(2,4),[A,B]=m.r.pick([['bottle','flask'],['jug','pot'],['cup','mug']]);
   if(m.variant(2)===0){
    const c=m.r.int(60,240),total=(x+k*y)*c;
    return m.ask({ask:`What is the total capacity of ${x} such ${A}s and ${y} such ${B}s?`,answer:total/100,unit:'ℓ',context:[`The capacity of a ${A} is ${h(c)} ℓ. The capacity of a ${B} is ${k} times the capacity of the ${A}.`],
     clue:`Find the capacity of one ${B} first. Then find each group and add.`,start:`One ${B} holds ${k} × ${h(c)} ℓ.`,
     steps:[[`Find the capacity of a ${B}.`,`${k} × ${h(c)} = ${h(k*c)} ℓ`],[`Find ${x} ${A}s.`,`${x} × ${h(c)} = ${h(x*c)} ℓ`],[`Find ${y} ${B}s.`,`${y} × ${h(k*c)} = ${h(y*k*c)} ℓ`],['Add.',`${h(x*c)} + ${h(y*k*c)} = ${h(total)} ℓ`]],
     slips:[say((x+y)*c/100,`all were taken to hold the same`,`A ${B} holds ${k} times as much as a ${A}.`)]});
   }
   const c=m.r.int(8,40)*25,total=(x+k*y)*c;
   return m.ask({ask:`What is the total capacity of ${x} such ${A}s and ${y} such ${B}s? Give your answer in litres.`,answer:total/1000,unit:'ℓ',context:[`The capacity of a ${A} is ${c} ml. The capacity of a ${B} is ${k} times the capacity of the ${A}.`],
    clue:`Find the capacity of one ${B} first. Add all the millilitres, then change to litres.`,start:`One ${B} holds ${k} × ${c} ml.`,
    steps:[[`Find the capacity of a ${B}.`,`${k} × ${c} = ${k*c} ml`],[`Find the total in millilitres.`,`${x} × ${c} + ${y} × ${k*c} = ${total} ml`],['Change to litres. 1000 ml make 1 ℓ.',`${total} ml = ${plain(total/1000)} ℓ`]],
    slips:[say(total,'the answer was left in millilitres','The question asks for litres. Divide by 1000.')]});
  }},
 {id:'p4-smaller-from-sum-difference',family:'measurement:F018',from:[49540,88549],title:'The smaller amount from a total and a difference',objective:'Take off the difference, share the rest equally, or use the number of times one is of the other.',skillIds:['P3.S.MEASURE.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const s=m.r.int(20,290)*10,d=m.r.int(2,30)*10,T=2*s+d,[A,B]=m.r.pick([['pail','tub'],['bucket','pot'],['can','jar']]);
    return m.ask({ask:`How much water is in the ${B}? Give your answer in millilitres.`,answer:s,unit:'ml',context:[`${plain(T/1000)} ℓ of water is poured into two empty containers, a ${A} and a ${B}. After pouring, the ${A} has ${d} ml more water than the ${B}.`],
     clue:'Change litres to millilitres. Take away the difference, then share the rest equally.',start:`${plain(T/1000)} ℓ = ${T} ml.`,
     steps:[['Change to millilitres.',`${plain(T/1000)} ℓ = ${T} ml`],['Take the extra water away. What is left is two equal amounts.',`${T} − ${d} = ${T-d} ml`],[`Share equally to find the ${B}.`,`${T-d} ÷ 2 = ${s} ml`]],
     slips:[say(s+d,`the amount in the ${A} was found`,`That is for the ${A}. The question asks for the ${B}, which has less.`),say(T/2,'the total was halved','The two containers do not hold equal amounts. Take away the difference first.')]});
   }
   if(v===1){
    const s=m.r.int(200,2400),d=m.r.int(2,30)*10,T=2*s+d,[A,B]=m.r.pick([['red bag','blue bag'],['big box','small box'],['left basket','right basket']]);
    return m.ask({ask:`What is the mass of the ${B}? Give your answer in grams.`,answer:s,unit:'g',context:[`The total mass of a ${A} and a ${B} is ${plain(T/1000)} kg. The ${A} is ${d} g heavier than the ${B}.`],
     clue:'Change kilograms to grams. Take away the difference, then halve.',start:`${plain(T/1000)} kg = ${T} g.`,
     steps:[['Change to grams.',`${plain(T/1000)} kg = ${T} g`],['Take the difference away.',`${T} − ${d} = ${T-d} g`],['Halve it to find the lighter one.',`${T-d} ÷ 2 = ${s} g`]],
     slips:[say(s+d,'the heavier mass was found','That is the heavier one. The question asks for the lighter one.')]});
   }
   const k=m.r.pick([2,3,4,5]),s=m.until(()=>m.r.int(20,150),x=>x!==100),T=(k+1)*s,[long,short]=m.r.pick([['longer','shorter']]);
   return m.ask({ask:'What is the length of the shorter piece?',answer:s/100,unit:'m',context:[`A ribbon ${h(T)} m long is cut into 2 pieces. The ${long} piece is ${k} times as long as the ${short} piece.`],
    clue:`The shorter piece is 1 unit. The longer piece is ${k} units.`,start:`The ribbon is 1 + ${k} units long.`,
    steps:[['Count the units.',`1 + ${k} = ${k+1} units`],['Find 1 unit.',`${h(T)} ÷ ${k+1} = ${h(s)} m`]],
    slips:[say(T/k/100,`the ribbon was divided by ${k}`,`The ribbon is ${k+1} equal units altogether, not ${k}.`)]});
  }},
 {id:'p4-changed-difference',family:'measurement:F022',from:[103141],title:'The difference when a total change is split by colour',objective:'Find how much each part changed, then update the difference between them.',skillIds:['P4.S.WN.01','P4.S.MD.03'],
  make:m=>{
   const more=m.variant(2)===0,[R,B]=m.r.pick([['red','blue'],['green','yellow'],['pink','white']]),[things]=m.r.pick([['beads'],['balloons'],['stickers']]),D=m.r.int(15,70);
   const {I,a}=m.until(()=>{const I=m.r.int(30,100),a=m.r.int(5,I-5);return {I,a};},x=>{const nd=more?D+x.a-(x.I-x.a):D-x.a+(x.I-x.a);return nd>=5;});
   const nd=more?D+a-(I-a):D-a+(I-a),[p]=two(m.r);
   return m.ask({ask:`How many more ${R} ${things} than ${B} ${things} are there ${more?'now':'left'}?`,answer:nd,context:[`${p} had ${R} and ${B} ${things}. At first, there were ${D} more ${R} ${things} than ${B} ${things}.`,more?`${p} then got ${I} more ${things}. ${a} of them were ${R}. The rest were ${B}.`:`${p} then gave away ${I} ${things}. ${a} of them were ${R}. The rest were ${B}.`],
    clue:`Find how many of the ${B} ${things} were added or removed. Then see how the difference changes.`,start:`The number of ${B} ${things} ${more?'added':'given away'} is ${I} − ${a}.`,
    steps:[[`Find the number of ${B} ${things} ${more?'added':'given away'}.`,`${I} − ${a} = ${I-a}`],more?[`${R} went up by ${a} and ${B} went up by ${I-a}. The difference changes by ${a-(I-a)}.`,`${D} + ${a} − ${I-a} = ${nd}`]:[`${R} went down by ${a} and ${B} went down by ${I-a}. The difference changes by ${(I-a)-a}.`,`${D} − ${a} + ${I-a} = ${nd}`]],
    slips:[say(D,'the difference was not changed','The numbers of both colours changed, so the difference changed too.'),say(more?D+a:D-a,`only the ${R} ${things} were used`,`The ${B} ${things} changed too. Include them.`)]});
  }},
 {id:'p4-aquarium-fraction-filled',family:'new:capacity-chain',from:[114990],title:'How much more to fill the container',objective:'Find a capacity in steps, then find how much more water is needed to fill it.',skillIds:['P4.S.FRAC.03','P4.S.MD.01'],
  make:m=>{
   const {B,x,k,n,d}=m.until(()=>({B:m.r.int(4,12)*10,x:m.r.int(3,12)*2,k:m.r.pick([2,3,4]),...m.r.pick([{n:1,d:2},{n:2,d:3},{n:3,d:4},{n:2,d:5},{n:3,d:5}])}),o=>(o.k*(o.B+o.x))%o.d===0),tank=B+x,A=k*tank,fill=A/d*n,more=A-fill;
   return m.ask({ask:'How much more water is needed to fill the aquarium completely?',answer:more,unit:'ℓ',context:[`A barrel can hold ${B} ℓ of water. A tank can hold ${x} ℓ more than the barrel. An aquarium can hold ${k} times as much as the tank.`,`The aquarium is ${n}/${d} filled with water.`],
    clue:'Find the capacity of the tank, then the aquarium. The empty part is the rest of the fraction.',start:`The tank holds ${B} + ${x} ℓ.`,
    steps:[['Find the capacity of the tank.',`${B} + ${x} = ${tank} ℓ`],['Find the capacity of the aquarium.',`${tank} × ${k} = ${A} ℓ`],[`The empty part is ${d-n}/${d} of the aquarium.`,`${d-n}/${d} of ${A} = ${more} ℓ`]],
    slips:[say(fill,'the water already in the aquarium was found','That is the water already in it. The question asks how much more is needed.'),say(more/k,'the tank capacity was used','Use the capacity of the aquarium, which is '+k+' times the tank.')]});
  }},
];
export default define(4,PATTERNS);
