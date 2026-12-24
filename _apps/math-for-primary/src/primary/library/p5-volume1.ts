import {define,type Pattern} from './define';
import {figure,rect} from './figure';
import {gcd,num,plain,two,type Slip} from '../core/kit';

const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
/** Millilitres written as litres: 2500 reads 2.5. */
const L=(ml:number)=>plain(ml/1000);
const LS=['P5.S.VOL.04','P5.S.VOL.05'];

const PATTERNS:Pattern[]=[
 {id:'p5-tank-fraction-gap',family:'volume:F013',from:[36832,89291],title:'Water poured out or added to reach a fraction of a tank',objective:'Find the capacity of a tank, then the volume at the new fraction, and compare it with the volume at first.',skillIds:LS,
  make:m=>{
   const out=m.variant(2)===0;
   const {l,w,h,d,n,g,cap,target}=m.until(()=>{const l=m.r.pick([20,25,30,40,50]),w=m.r.pick([10,20,25,30,40]),h=m.r.pick([20,30,40,50]),d=m.r.pick([3,4,5,6]),n=m.r.int(1,d-1),g=m.r.int(2,20)*100,cap=l*w*h;return {l,w,h,d,n,g,cap,target:cap/d*n};},
    x=>gcd(x.n,x.d)===1&&Number.isInteger(x.target)&&(out?x.target+x.g<x.cap:x.target-x.g>=1000));
   const first=out?target+g:target-g;
   return m.ask({ask:`How much water was ${out?'poured out':'added'}? Give your answer in millilitres.`,answer:g,unit:'ml',
    context:[`A rectangular tank is ${l} cm long, ${w} cm wide and ${h} cm high.`,`It contained ${L(first)} ℓ of water at first. ${out?'Some water was poured out':'More water was added'} until the tank was ${n}/${d} full.`],
    clue:'Find how much water the tank holds when it is full. Then find how much it holds at the new fraction.',start:`The tank holds ${l} × ${w} × ${h} cm³ when it is full. 1 cm³ is 1 ml.`,
    steps:[['Find the capacity of the tank.',`${l} × ${w} × ${h} = ${num(cap)} cm³ = ${num(cap)} ml`],[`Find the water in the tank when it is ${n}/${d} full.`,`${num(cap)} ÷ ${d} × ${n} = ${num(target)} ml`],['Change the water at first to millilitres.',`${L(first)} ℓ = ${num(first)} ml`],[out?'Take the final amount away from the amount at first.':'Take the amount at first away from the final amount.',out?`${num(first)} − ${num(target)} = ${num(g)} ml`:`${num(target)} − ${num(first)} = ${num(g)} ml`]],
    slips:[say(target,'the final volume was given','That is the amount of water in the tank at the end. Compare it with the amount at first.'),say(first,'the amount at first was given','That is the amount at first. Find how much it changed.'),say(g/1000,'the answer was left in litres','The question asks for millilitres. Multiply by 1000.')]});
  }},
 {id:'p5-cubes-ratio-row',family:'volume:F019',from:[84542,99778],title:'Total volume of cubes whose edges are in a ratio',objective:'Use the ratio of the edges and the length of the row to find each edge, then add the volumes of the cubes.',skillIds:['P5.S.VOL.03'],
  make:m=>{
   const [r,s]=m.r.pick([[2,1],[3,1],[3,2],[4,1],[5,2]]),[nb,ns]=m.r.pick([[1,1],[2,2],[1,2],[2,1],[2,3]]),u=m.r.int(2,4);
   const big=r*u,small=s*u,total=nb*big+ns*small,parts=nb*r+ns*s,vol=nb*big**3+ns*small**3;
   const items:Parameters<typeof figure>[1]=[];
   let x=0;
   for(let i=0;i<nb;i++){items.push({k:'poly',p:rect(x,0,big,big),fill:'a'});x+=big;}
   for(let i=0;i<ns;i++){items.push({k:'poly',p:rect(x,0,small,small),fill:'b'});x+=small;}
   items.push({k:'side',a:[0,0],b:[total,0],t:`${total} cm`,flip:true,bar:true});
   return m.ask({ask:'What is the total volume of all the cubes?',answer:vol,unit:'cm³',
    context:[`${nb} big ${nb===1?'cube':'cubes'} and ${ns} small ${ns===1?'cube':'cubes'} are placed in a row, side by side.`,`The ratio of the edge of a big cube to the edge of a small cube is ${r} : ${s}. The row is ${total} cm long.`],
    picture:figure(`A row of ${nb} big ${nb===1?'cube':'cubes'} and ${ns} small ${ns===1?'cube':'cubes'}, seen from the front. The whole row is ${total} cm long.`,items),
    clue:'The edges are in a ratio, so one unit of length is the same for every cube. Find one unit first.',start:`The row is ${nb} × ${r} + ${ns} × ${s} units long.`,
    steps:[['Count the units of length in the row.',`${nb} × ${r} + ${ns} × ${s} = ${parts} units`],['Find the length of one unit.',`${total} ÷ ${parts} = ${u} cm`],['Find the edge of each kind of cube.',`big: ${r} × ${u} = ${big} cm, small: ${s} × ${u} = ${small} cm`],['Find the volume of each kind of cube and add.',`${nb} × ${big} × ${big} × ${big} + ${ns} × ${small} × ${small} × ${small} = ${num(vol)} cm³`]],
    slips:[say(nb*big**3,'only the big cubes were counted','Add the volume of the small cubes too.'),say(vol/ (u**3) ,'the unit length was used as 1 cm','One unit is not 1 cm. Find its length first.'),say(total**3,'the whole row was treated as one cube','The row is not a cube. Find each edge, then cube it.')]});
  }},
 {id:'p5-multiple-total-in-bigger-unit',family:'measurement:F013',from:[56148,57511],title:'A total of several times as much, in a larger unit',objective:'Find the total when one amount is a number of times another, or find a small capacity from a mixed collection, and change the unit.',skillIds:['P5.S.DEC.02','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===1){
    const k=m.r.int(2,5),nb=m.r.int(1,3),ns=m.r.int(2,4),s=m.r.pick([100,150,200,250,300,350,400]),eq=nb*k+ns,T=eq*s,[one,many]=m.r.pick([['bottle','bottles'],['jug','jugs'],['pail','pails']]);
    return m.ask({ask:`What is the capacity of one small ${one}? Give your answer in millilitres.`,answer:s,unit:'ml',
     context:[`A large ${one} holds as much as ${k} small ${many}.`,`${nb} large ${nb===1?one:many} and ${ns} small ${many}, all filled to the brim, hold ${L(T)} ℓ of water altogether.`],
     clue:'Change every large container into small containers. Then count the small ones.',start:`Each large ${one} is the same as ${k} small ${many}.`,
     steps:[['Count the small containers that all the large ones are worth.',`${nb} × ${k} = ${nb*k}`],['Count all the small containers.',`${nb*k} + ${ns} = ${eq}`],['Change the total to millilitres.',`${L(T)} ℓ = ${num(T)} ml`],['Divide by the number of small containers.',`${num(T)} ÷ ${eq} = ${num(s)} ml`]],
     slips:[say(T/(nb+ns),'a large container was counted as one small one','A large container holds more than a small one. Change each large one into small ones.'),say(T/1000/eq,'the answer was left in litres','The question asks for millilitres.')]});
   }
   const k=m.r.int(2,6);
   if(v===0){
    const x=m.r.int(24,96)*5,total=x*(k+1);
    return m.ask({ask:'What is the total length of the two poles? Give your answer in metres.',answer:total/100,unit:'m',
     context:[`Pole A is ${x} cm long. Pole B is ${k} times as long as Pole A.`],
     clue:'Pole A is one part and Pole B is more parts. Find the total number of parts.',start:`Pole A is one part and Pole B is ${k} parts, so the two poles are ${k+1} parts altogether.`,
     steps:[['Find the total number of parts.',`1 + ${k} = ${k+1}`],['Find the total length in centimetres.',`${x} × ${k+1} = ${num(total)} cm`],['Change to metres. 100 cm make 1 m.',`${num(total)} ÷ 100 = ${plain(total/100)} m`]],
     slips:[say(x*k/100,'only Pole B was found','That is the length of Pole B. Add Pole A.'),say(total,'the answer was left in centimetres','The question asks for metres. Divide by 100.')]});
   }
   const x=m.r.int(3,18)*50,[who]=two(m.r),total=x*(k+1);
   return m.ask({ask:'What is the total mass of the two bags? Give your answer in kilograms.',answer:total/1000,unit:'kg',
    context:[`${who}'s Bag A has a mass of ${x} g. Bag B is ${k} times as heavy as Bag A.`],
    clue:'Bag A is one part and Bag B is more parts. Find the total number of parts.',start:`Bag A is one part and Bag B is ${k} parts, so the two bags are ${k+1} parts altogether.`,
    steps:[['Find the total number of parts.',`1 + ${k} = ${k+1}`],['Find the total mass in grams.',`${x} × ${k+1} = ${num(total)} g`],['Change to kilograms. 1000 g make 1 kg.',`${num(total)} ÷ 1000 = ${plain(total/1000)} kg`]],
    slips:[say(x*k/1000,'only Bag B was found','That is the mass of Bag B. Add Bag A.'),say(total,'the answer was left in grams','The question asks for kilograms. Divide by 1000.')]});
  }},
 {id:'p5-water-left-then-bottles',family:'volume:F008',from:[16669,56165],title:'Water left after some is used, then poured into equal containers',objective:'Find the volume of water in a tank, take away what was used, and use equal containers to work out what is left or how many are needed.',skillIds:LS,
  make:m=>{
   if(m.variant(2)===0){
    const t=m.until(()=>{const l=m.r.pick([20,25,30,40]),w=m.r.pick([10,15,16,20,25]),h=m.r.pick([20,24,30,40,48]),R=m.r.int(2,12)*50,c=m.r.pick([150,200,250,300,400,500]),V=l*w*h;return {l,w,h,R,c,V,left:V-R};},x=>x.R<x.V/4&&x.left%x.c!==0&&x.left>=3000&&x.left/x.c<=120);
    const bottles=Math.ceil(t.left/t.c);
    return m.pair({ask:`Find (a) the volume of water left, in litres, and (b) the smallest number of bottles needed to hold all of it.`,
     context:[`A container measures ${t.l} cm by ${t.w} cm by ${t.h} cm. It was filled to the brim with water at first.`,`Then ${t.R} ml of water was used to water some plants. The water left was poured into identical bottles of ${t.c} ml each.`],
     clue:'Find the water at first in cm³ and change it to millilitres. Take away what was used, then divide by the size of a bottle.',start:`The container held ${t.l} × ${t.w} × ${t.h} cm³ of water at first.`,
     steps:[['Find the water at first.',`${t.l} × ${t.w} × ${t.h} = ${num(t.V)} cm³ = ${num(t.V)} ml`],['Take away the water that was used.',`${num(t.V)} − ${t.R} = ${num(t.left)} ml`],['(a) Change to litres.',`${num(t.left)} ml = ${L(t.left)} ℓ`],['Divide by the size of a bottle.',`${num(t.left)} ÷ ${t.c} = ${Math.floor(t.left/t.c)} remainder ${t.left%t.c}`],['(b) The last bottle is only part full, but it is still needed, so round up.',`${bottles} bottles`]]},
     [L(t.left),bottles],['(a) Water left (ℓ)','(b) Bottles needed'],true);
   }
   const t=m.until(()=>{const l=m.r.pick([30,40,42,50]),w=m.r.pick([10,15,20,25]),h=m.r.pick([30,35,40]),dp=m.r.int(12,h-6),n=m.r.int(4,8),c=m.r.pick([300,350,400,450,500]),V=l*w*dp;return {l,w,h,dp,n,c,V,left:V-n*c};},x=>x.left>=1000&&x.left%1000!==0&&x.n*x.c<x.V*0.7);
   return m.pair({ask:'How much water was left in the tank? Give your answer in litres and millilitres.',
    context:[`A rectangular tank measures ${t.l} cm by ${t.w} cm by ${t.h} cm. It was filled with water to a depth of ${t.dp} cm.`,`Some of the water was poured into ${t.n} identical buckets. Each bucket was filled to the brim and holds ${t.c} ml.`],
    clue:'Find the water in the tank at first, then the water in all the buckets. Take one from the other.',start:`The water in the tank at first is ${t.l} × ${t.w} × ${t.dp} cm³.`,
    steps:[['Find the water in the tank at first.',`${t.l} × ${t.w} × ${t.dp} = ${num(t.V)} cm³ = ${num(t.V)} ml`],['Find the water in all the buckets.',`${t.n} × ${t.c} = ${num(t.n*t.c)} ml`],['Take away.',`${num(t.V)} − ${num(t.n*t.c)} = ${num(t.left)} ml`],['Change to litres and millilitres. 1000 ml make 1 ℓ.',`${num(t.left)} ml = ${Math.floor(t.left/1000)} ℓ ${t.left%1000} ml`]]},
    [Math.floor(t.left/1000),t.left%1000],['litres','millilitres']);
  }},
 {id:'p5-capacity-from-multiple',family:'volume:F018',from:[69631,91099],title:'Volume or height found from a "times as much" capacity',objective:'Use the number of times one capacity is as much as another to find the smaller volume or height.',skillIds:['P5.S.VOL.03','P5.S.VOL.04'],
  make:m=>{
   const v=m.variant(3);
   const t=m.until(()=>{const k=m.r.int(2,5),l=m.r.pick([6,8,10,12,15]),w=m.r.pick([4,5,6,8,10]),h=k*m.r.int(2,6);return {k,l,w,h,V:l*w*h};},x=>x.V%x.k===0&&(x.V*125)%x.k===0);
   const {k,l,w,h,V}=t;
   if(v===2){
    return m.ask({ask:'What is the capacity of Tank B? Give your answer in litres.',answer:V*125/k/1000,unit:'ℓ',
     context:[`The capacity of Tank A is ${k} times the capacity of Tank B.`,`Tank A is a cuboid that measures ${l*5} cm by ${w*5} cm by ${h*5} cm.`],
     clue:'Find the capacity of Tank A first. Tank B holds one part of it.',start:`Tank A holds ${k} times as much as Tank B, so Tank B is 1 part out of ${k}.`,
     steps:[['Find the capacity of Tank A.',`${l*5} × ${w*5} × ${h*5} = ${num(V*125)} cm³`],['Divide by the number of times.',`${num(V*125)} ÷ ${k} = ${num(V*125/k)} cm³`],['Change to litres. 1000 cm³ make 1 ℓ.',`${num(V*125/k)} ÷ 1000 = ${plain(V*125/k/1000)} ℓ`]],
     slips:[say(V*125/1000,'the capacity of Tank A was given','That is Tank A. Tank B holds less.'),say(V*125/k,'the answer was left in cm³','The question asks for litres. Divide by 1000.')]});
   }
   const height=v===1;
   return m.ask({ask:height?'What is the height of cuboid Q?':'What is the volume of cuboid Q?',answer:height?h/k:V/k,unit:height?'cm':'cm³',
    context:['Cuboid P and cuboid Q have the same base area.',`The capacity of cuboid P is ${k} times the capacity of cuboid Q.`,`Cuboid P measures ${l} cm by ${w} cm by ${h} cm.`],
    clue:height?'With the same base area, the heights are in the same ratio as the volumes.':'Find the volume of cuboid P. Cuboid Q holds one part of it.',start:`Cuboid P holds ${k} times as much as cuboid Q.`,
    steps:height?[['The base areas are the same, so the heights are in the same ratio as the volumes.',`P is ${k} times as high as Q`],['Divide the height of P.',`${h} ÷ ${k} = ${h/k} cm`]]:[['Find the volume of cuboid P.',`${l} × ${w} × ${h} = ${V} cm³`],['Divide by the number of times.',`${V} ÷ ${k} = ${V/k} cm³`]],
    slips:height?[say(l*w*h/k,'the volume was found','The question asks for the height. The heights are in the same ratio as the volumes.'),say(h*k,'the height was multiplied','Cuboid Q holds less. Divide.')]:[say(V,'the volume of cuboid P was given','That is cuboid P. Cuboid Q holds less.'),say(V*k,'the volume was multiplied','Cuboid Q holds less than cuboid P. Divide.')]});
  }},
 {id:'p5-equal-shares-and-leftover',family:'volume:F010',from:[33757,45406],title:'Equal portions poured out and an amount left over',objective:'Use total = number of portions × size of a portion + the amount left, going forwards or backwards.',skillIds:['P5.S.VOL.04','P4.S.DEC.05','P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(3),[who]=two(m.r);
   if(v===0){
    const t=m.until(()=>{const l=m.r.pick([20,25,30,40]),w=m.r.pick([10,15,20,25]),dp=m.r.int(8,24),n=m.r.pick([4,5,6,8]),R=m.r.int(2,20)*100,V=l*w*dp;return {l,w,h:dp+m.r.int(4,12),dp,n,R,V,each:(V-R)/n};},x=>Number.isInteger(x.each)&&x.each>=150&&x.each<=800&&x.R<x.V/2);
    return m.ask({ask:'How much water was poured into each bottle? Give your answer in millilitres.',answer:t.each,unit:'ml',
     context:[`A tank measures ${t.l} cm by ${t.w} cm by ${t.h} cm. It was filled with water to a depth of ${t.dp} cm.`,`Some of the water was poured equally into ${t.n} bottles. ${L(t.R)} ℓ of water was left in the tank.`],
     clue:'Find the water at first. Take away what was left. Then share the rest equally.',start:`The water at first is ${t.l} × ${t.w} × ${t.dp} cm³.`,
     steps:[['Find the water at first.',`${t.l} × ${t.w} × ${t.dp} = ${num(t.V)} cm³ = ${num(t.V)} ml`],['Change the water left to millilitres.',`${L(t.R)} ℓ = ${num(t.R)} ml`],['Find the water poured into the bottles.',`${num(t.V)} − ${num(t.R)} = ${num(t.V-t.R)} ml`],['Share equally.',`${num(t.V-t.R)} ÷ ${t.n} = ${num(t.each)} ml`]],
     slips:[say((t.V-t.R)/1000,'the answer was left in litres','The question asks for millilitres.'),say(t.V/t.n,'the water left was not taken away','Some water stayed in the tank. Take it away before sharing.')]});
   }
   if(v===1){
    const n=m.r.int(4,9),e=m.r.pick([0.25,0.35,0.4,0.45,0.6,0.75]),r=m.r.pick([0.2,0.3,0.5,0.8,1.2]),total=Math.round((n*e+r)*100)/100;
    return m.ask({ask:'How much orange juice was there at first? Give your answer in litres.',answer:total,unit:'ℓ',
     context:[`${who} made some orange juice and poured it into ${n} bottles.`,`Each bottle held ${e} ℓ of juice, and ${r} ℓ of juice was left over.`],
     clue:'The juice poured into the bottles and the juice left over together make all the juice.',start:`All the bottles together hold ${n} × ${e} ℓ.`,
     steps:[['Find the juice in all the bottles.',`${n} × ${e} = ${plain(n*e)} ℓ`],['Add the juice left over.',`${plain(n*e)} + ${r} = ${plain(total)} ℓ`]],
     slips:[say(n*e,'the juice left over was not added','Add the juice that was left over.'),say(e+r,'only one bottle was counted',`There are ${n} bottles. Find the juice in all of them.`)]});
   }
   const n=m.r.int(3,8),e=m.r.pick([1.5,2.5,3.5,2.25,1.75]),keep=m.r.pick([2,2.5,4,5,6.5]),X=Math.round((n*e+keep)*100)/100;
   return m.ask({ask:'How much water was in each pail? Give your answer in litres.',answer:e,unit:'ℓ',
    context:[`A tank contained ${X} ℓ of water at first.`,`${keep} ℓ was kept for the garden. The rest was shared equally among ${n} pails.`],
    clue:'First take away the water that was kept. Then share what is left.',start:`The water for the pails is ${X} − ${keep} ℓ.`,
    steps:[['Find the water for the pails.',`${X} − ${keep} = ${plain(n*e)} ℓ`],['Share equally among the pails.',`${plain(n*e)} ÷ ${n} = ${e} ℓ`]],
    slips:[say(X/n,'the water for the garden was not taken away','Take away the water that was kept before sharing.'),say(n*e,'the water was not shared','That is the water for all the pails. Share it among the pails.')]});
  }},
 {id:'p5-tins-heavier-than-category',family:'measurement:F018',from:[88103],title:'Masses from a total and a tin heavier than a whole group',objective:'Replace each heavier tin by the mass of a group plus the extra, then use the total to find one mass.',skillIds:['P5.S.DEC.02','P4.S.DEC.05'],
  make:m=>{
   const t=m.until(()=>{const ns=m.r.int(2,4),nb=m.r.int(3,5),b=m.r.int(4,12)*50,d=m.r.int(2,6)*100,B=nb*b,s=B+d;return {ns,nb,b,d,B,s,T:ns*s+B};},x=>x.s<20000);
   const [one,sw,bi]=m.r.pick([['tin','sweets','biscuits'],['box','cereal','crackers'],['bag','flour','sugar']]);
   const ones=one==='box'?'boxes':one+'s';
   const {ns,nb,b,d,B,s,T}=t;
   return m.pair({ask:`Find (a) the mass of each ${one} of ${sw} and (b) the mass of each ${one} of ${bi}. Give both in kilograms.`,
    context:[`The total mass of ${ns} ${ones} of ${sw} and ${nb} ${ones} of ${bi} is ${plain(T/1000)} kg.`,`One ${one} of ${sw} is ${d} g heavier than all ${nb} ${ones} of ${bi} put together.`],
    clue:`Call the mass of all the ${ones} of ${bi} together one part. Each ${one} of ${sw} is one part and an extra ${d} g.`,start:`${ns} ${ones} of ${sw} are ${ns} parts and ${ns} extra ${d} g.`,
    steps:[[`Write the mass of the ${ns} ${ones} of ${sw} using parts.`,`${ns} parts + ${ns} × ${d} g = ${ns} parts + ${num(ns*d)} g`],[`Add the ${nb} ${ones} of ${bi}, which are 1 part.`,`${ns+1} parts + ${num(ns*d)} g = ${num(T)} g`],['Find the parts.',`${num(T)} − ${num(ns*d)} = ${num(T-ns*d)} g, so ${ns+1} parts = ${num(T-ns*d)} g`],[`One part is all the ${ones} of ${bi}.`,`${num(T-ns*d)} ÷ ${ns+1} = ${num(B)} g`],[`(b) Each ${one} of ${bi}.`,`${num(B)} ÷ ${nb} = ${num(b)} g = ${plain(b/1000)} kg`],[`(a) Each ${one} of ${sw}.`,`${num(B)} + ${d} = ${num(s)} g = ${plain(s/1000)} kg`]]},
    [plain(s/1000),plain(b/1000)],[`(a) ${sw} (kg)`,`(b) ${bi} (kg)`],true);
  }},
 {id:'p5-reverse-pour-into-tank',family:'volume:F022',from:[88106],title:'Work backwards from a fraction of water that fills a tank',objective:'Find the volume of the tank that was filled, then undo the fraction poured to find the first amount or capacity.',skillIds:LS,
  make:m=>{
   const v=m.variant(3);
   const t=m.until(()=>{const [n,d]=m.r.pick([[1,2],[2,3],[3,4],[1,3],[2,5],[3,5],[1,4],[3,8]]),[a,b]=m.r.pick([[1,2],[2,3],[3,4],[3,5],[4,5]]),l=m.r.pick([10,12,15,20,25]),w=m.r.pick([8,10,12,15]),h=m.r.pick([6,8,10,12,15]);return {n,d,a,b,l,w,h,VC:l*w*h};},
    x=>gcd(x.n,x.d)===1&&(v===1?(x.VC*x.d*x.b/(x.n*x.a))%10===0&&(x.VC*x.d*x.b)%(x.n*x.a)===0:(x.VC*x.d)%x.n===0)&&x.VC*x.d/x.n<=40000);
   const {n,d,a,b,l,w,h,VC}=t,water=VC*d/n,cap=v===1?water*b/a:water;
   const dims=`Tank B is an empty cuboid that measures ${l} cm by ${w} cm by ${h} cm.`;
   const pour=`${n}/${d} of the water in Tank A was poured into Tank B, and Tank B was then exactly full.`;
   if(v===2){
    return m.ask({ask:'How much water was left in Tank A? Give your answer in litres.',answer:(water-VC)/1000,unit:'ℓ',
     context:['Tank A contained some water.',pour,dims],
     clue:`${n}/${d} of the water in Tank A filled Tank B. Find the whole amount of water in Tank A, then take away what was poured.`,start:`Tank B holds ${l} × ${w} × ${h} cm³. That is ${n}/${d} of the water in Tank A.`,
     steps:[['Find the capacity of Tank B. This is the water that was poured.',`${l} × ${w} × ${h} = ${num(VC)} cm³`],[n===1?`The water poured is 1/${d} of the water in Tank A.`:`${n}/${d} of the water is ${num(VC)} cm³. Find 1/${d}.`,n===1?`1/${d} of the water = ${num(VC)} cm³`:`${num(VC)} ÷ ${n} = ${num(VC/n)} cm³`],['Find all the water in Tank A.',`${num(VC/n)} × ${d} = ${num(water)} cm³`],['Take away the water poured.',`${num(water)} − ${num(VC)} = ${num(water-VC)} cm³ = ${plain((water-VC)/1000)} ℓ`]],
     slips:[say(water/1000,'the water at first was given','That is the water in Tank A at first. Take away the water that was poured out.'),say(VC/1000,'the water poured was given','That is the water poured into Tank B. Find how much stayed in Tank A.')]});
   }
   return m.ask({ask:'What is the capacity of Tank A? Give your answer in litres.',answer:cap/1000,unit:'ℓ',
    context:[v===0?'Tank A was full of water.':`Tank A was ${a}/${b} full of water.`,pour,dims],
    clue:`The water poured out is ${n}/${d} of the water in Tank A. Find the water in Tank A first${v===1?', then the capacity':''}.`,start:`Tank B holds ${l} × ${w} × ${h} cm³. That is ${n}/${d} of the water in Tank A.`,
    steps:[['Find the capacity of Tank B. This is the water that was poured.',`${l} × ${w} × ${h} = ${num(VC)} cm³`],[`Find 1/${d} of the water in Tank A.`,n===1?`1/${d} of the water = ${num(VC)} cm³`:`${num(VC)} ÷ ${n} = ${num(VC/n)} cm³`],['Find all the water in Tank A.',`${num(VC/n)} × ${d} = ${num(water)} cm³`],...(v===1?[[`This water is ${a}/${b} of the capacity. Find 1/${b} of the capacity.`,`${num(water)} ÷ ${a} = ${num(water/a)} cm³`] as [string,string],['Find the capacity.',`${num(water/a)} × ${b} = ${num(cap)} cm³`] as [string,string]]:[]),['Change to litres.',`${num(cap)} ÷ 1000 = ${plain(cap/1000)} ℓ`]],
    slips:[say(VC/1000,'the water poured was given','That is only the part that was poured. Find all the water in Tank A.'),...(v===1?[say(water/1000,'the tank was taken as full','Tank A was not full. This is only its water. Find the capacity.')]:[])]});
  }},
 {id:'p5-overflow-blocks',family:'volume:F006',from:[11093],title:'Blocks put in a tank and water overflows',objective:'The blocks take up the empty space in the tank and the water that overflowed. Use this to find the volume of one block or the overflow.',skillIds:LS,
  make:m=>{
   const out=m.variant(2)===1;
   const t=m.until(()=>{const l=m.r.pick([30,40,45,50]),w=m.r.pick([15,18,20,25]),h=m.r.pick([20,25,30]),k=m.r.int(2,4),vb=m.r.int(3,12)*50,O=m.r.int(2,16)*50,cap=l*w*h,gap=k*vb-O;return {l,w,h,k,vb,O,cap,gap,W:cap-gap};},x=>x.gap>0&&x.gap<x.cap/2&&x.O<x.k*x.vb&&x.W>5000);
   const {l,w,h,k,vb,O,cap,gap,W}=t,[thing,things]=m.r.pick([['wooden block','wooden blocks'],['metal cube','metal cubes'],['stone','stones']]);
   const ctx0=`A rectangular tank measures ${l} cm by ${w} cm by ${h} cm. It contained ${L(W)} ℓ of water at first.`;
   if(!out){
    return m.ask({ask:`What is the volume of one ${thing}? Give your answer in cm³.`,answer:vb,unit:'cm³',
     context:[ctx0,`${k} identical ${things} were put into the tank. They sank completely and ${O} ml of water overflowed.`],
     clue:'The blocks fill the empty space in the tank and push out the water that overflowed.',start:`The tank holds ${l} × ${w} × ${h} cm³ when it is full.`,
     steps:[['Find the capacity of the tank in millilitres.',`${l} × ${w} × ${h} = ${num(cap)} ml`],['Change the water at first to millilitres.',`${L(W)} ℓ = ${num(W)} ml`],['Find the empty space at first.',`${num(cap)} − ${num(W)} = ${num(gap)} ml`],['Add the overflow to find the volume of all the blocks.',`${num(gap)} + ${O} = ${num(gap+O)} ml = ${num(gap+O)} cm³`],['Divide by the number of blocks.',`${num(gap+O)} ÷ ${k} = ${num(vb)} cm³`]],
     slips:[say(gap/k,'the overflow was not added','The blocks also pushed out the water that overflowed. Add it.'),say((gap-O)/k,'the overflow was taken away','The blocks took up the empty space and the water that overflowed. Add the overflow.'),say(gap+O,'the volume was not shared','That is the volume of all the blocks. Divide by the number of blocks.')]});
   }
   return m.ask({ask:'How much water overflowed? Give your answer in millilitres.',answer:O,unit:'ml',
    context:[ctx0,`${k} identical ${things}, each of volume ${vb} cm³, were put into the tank. They sank completely.`],
    clue:'The blocks fill the empty space first. The rest of their volume pushes water out.',start:`The ${k} ${things} take up ${k} × ${vb} cm³.`,
    steps:[['Find the volume of all the blocks.',`${k} × ${vb} = ${num(k*vb)} cm³`],['Find the capacity of the tank.',`${l} × ${w} × ${h} = ${num(cap)} cm³ = ${num(cap)} ml`],['Change the water at first to millilitres.',`${L(W)} ℓ = ${num(W)} ml`],['Find the empty space at first.',`${num(cap)} − ${num(W)} = ${num(gap)} ml`],['The part of the blocks that does not fit in the empty space pushes out the water.',`${num(k*vb)} − ${num(gap)} = ${num(O)} ml`]],
    slips:[say(k*vb,'the volume of all the blocks was given','Some of the blocks fit in the empty space. Only the rest pushes water out.'),say(gap,'the empty space was given','That is the empty space at first. Find how much of the blocks is left over.')]});
  }},
 {id:'p5-cube-tank-into-containers',family:'volume:F009',from:[51807],title:'Water from a cube-shaped tank poured into equal containers',objective:'Find the volume of the cube-shaped tank, then divide by the volume of one container.',skillIds:LS,
  make:m=>{
   if(m.variant(2)===0){
    const t=m.until(()=>{const s=m.r.pick([12,15,18,20,24,30]),a=m.r.pick([2,3,4,5,6]),b=m.r.pick([3,4,5,6,8]),c=m.r.pick([4,5,6,8,9,10]);return {s,a,b,c,V:s**3,vc:a*b*c};},x=>x.V%x.vc===0&&x.V/x.vc<=100&&x.V/x.vc>=8);
    return m.pair({ask:'(a) What was the volume of the tank? (b) How many containers were used?',
     context:[`A cubical tank has edges of ${t.s} cm. It was completely filled with water.`,`All the water was poured into empty rectangular containers. Each container measures ${t.a} cm by ${t.b} cm by ${t.c} cm and was filled to the brim.`],
     clue:'Find the volume of the tank and the volume of one container. Then see how many containers fit into the tank.',start:`The tank holds ${t.s} × ${t.s} × ${t.s} cm³.`,
     steps:[['(a) Find the volume of the tank.',`${t.s} × ${t.s} × ${t.s} = ${num(t.V)} cm³`],['Find the volume of one container.',`${t.a} × ${t.b} × ${t.c} = ${t.vc} cm³`],['(b) Divide.',`${num(t.V)} ÷ ${t.vc} = ${t.V/t.vc}`]]},
     [t.V,t.V/t.vc],['(a) Volume (cm³)','(b) Containers']);
   }
   const t=m.until(()=>{const s=m.r.pick([10,12,15,20,25,30]),c=m.r.pick([150,200,250,300,350,400,450,600]);return {s,c,V:s**3};},x=>x.V%x.c!==0&&x.V/x.c>=8&&x.V/x.c<=60);
   const full=Math.floor(t.V/t.c),rest=t.V-full*t.c,[one,many]=m.r.pick([['bottle','bottles'],['jug','jugs']]);
   return m.pair({ask:`How many ${many} were completely filled? How much water was left over, in millilitres?`,
    context:[`A cubical tank with edges of ${t.s} cm was completely filled with water.`,`The water was poured into empty ${many}. Each ${one} holds ${t.c} ml. Each ${one} was filled to the brim until there was not enough water to fill another.`],
    clue:'Find the volume of the tank in millilitres. Divide by the size of one container. The remainder is the water left over.',start:`The tank holds ${t.s} × ${t.s} × ${t.s} cm³, and 1 cm³ is 1 ml.`,
    steps:[['Find the water in the tank.',`${t.s} × ${t.s} × ${t.s} = ${num(t.V)} cm³ = ${num(t.V)} ml`],['Divide by the size of one container.',`${num(t.V)} ÷ ${t.c} = ${full} remainder ${rest}`],[`${full} ${many} were completely filled and ${rest} ml was left over.`,`${full} and ${rest} ml`]]},
    [full,rest],[`${many} filled`,'water left over (ml)']);
  }},
 {id:'p5-equal-ribbon-remainders',family:'measurement:F011',from:[18297],title:'Equal rolls cut into different numbers of pieces',objective:'Compare two cutting jobs on equal rolls to find the length of one piece, then the length of a roll or the most pieces it makes.',skillIds:['P4.S.MD.03','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r);
   const t=m.until(()=>{const u=m.r.pick([20,25,30,35,40,45,50]),n1=m.r.int(15,36),k=m.r.int(2,6),r1=m.r.int(4,30)*5;return {u,n1,n2:n1-k,k,r1,r2:r1+k*u,Lc:n1*u+r1};},x=>x.r1%x.u!==0&&x.r2<=400);
   const {u,n1,n2,r1,r2,Lc}=t,most=Math.floor(Lc/u);
   const ask=['What is the greatest number of bows that one roll could make?','What length of ribbon is used for one bow? Give your answer in centimetres.','What was the length of one whole roll? Give your answer in metres.'][v];
   const ans=[most,u,Lc/100][v];
   return m.ask({ask,answer:ans,unit:['bows','cm','m'][v],
    context:[`${a} and ${b} each had a roll of ribbon of the same length. Every bow needs the same length of ribbon.`,`${a} made ${n1} bows and had ${plain(r1/100)} m of ribbon left. ${b} made ${n2} bows and had ${plain(r2/100)} m of ribbon left.`],
    clue:`${b} made fewer bows, so ${b} had more ribbon left. The extra ribbon is the ribbon for the extra bows ${a} made.`,start:`${a} made ${n1} − ${n2} = ${n1-n2} more bows than ${b}.`,
    steps:[['Find how many more bows were made.',`${n1} − ${n2} = ${n1-n2}`],['Find how much more ribbon was left, in centimetres.',`${plain(r2/100)} m − ${plain(r1/100)} m = ${r2-r1} cm`],['Find the ribbon for one bow.',`${r2-r1} ÷ ${n1-n2} = ${u} cm`],...(v===0||v===2?[['Find the length of a roll, in centimetres.',`${n1} × ${u} + ${r1} = ${num(Lc)} cm = ${plain(Lc/100)} m`] as [string,string]]:[]),...(v===0?[['Find how many bows fit in a roll. Only whole bows count, so round down.',`${num(Lc)} ÷ ${u} = ${plain(Lc/u)}, so ${most} bows`] as [string,string]]:[])],
    slips:v===0?[say(Math.ceil(Lc/u),'the answer was rounded up','The last piece is too short for a whole bow. Round down.'),say(n1,'the leftover ribbon was ignored','The leftover ribbon can make more bows.')]:v===1?[say(r1,'a leftover length was given','That is the leftover ribbon. Find the ribbon for one bow.')]:[say(Lc,'the answer was left in centimetres','The question asks for metres. Divide by 100.')]});
  }},
];
export default define(5,PATTERNS);
