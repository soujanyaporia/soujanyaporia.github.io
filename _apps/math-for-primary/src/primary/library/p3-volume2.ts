import {define,type Maker,type Pattern} from './define';
import {figure,table,type FigureItem} from './figure';
import {NAMES,two,type Slip} from '../core/kit';

/** Primary 3: cuts and spacing along a length, heights on blocks, fractions of a container, and masses and capacities in everyday settings. */
const M2='P3.S.MEASURE.02',M3='P3.S.MEASURE.03',AS='P3.S.AS.01',MD3='P3.S.MD.03',MD4='P3.S.MD.04';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const names=(m:Maker,n:number)=>m.r.shuffle([...NAMES]).slice(0,n);
const ord=(n:number)=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd','th','th','th','th','th','th'][n%10]);
const mix=(v:number,big:string,small:string,f:number)=>{const W=Math.floor(v/f),R=v%f;return W&&R?`${W} ${big} ${R} ${small}`:W?`${W} ${big}`:`${R} ${small}`;};
const kgg=(v:number)=>mix(v,'kg','g',1000);
const litres=(v:number)=>mix(v,'ℓ','mℓ',1000);
const mcm=(v:number)=>v>=100?mix(v,'m','cm',100):`${v} cm`;

const PATTERNS:Pattern[]=[
 {id:'p3-cuts-equal-pieces',family:'read:p3-020',from:[108029,59998],title:'Cuts needed for equal pieces',objective:'Link the number of equal pieces, the number of cuts and the length of the strip for a straight rope or ribbon.',skillIds:[MD4,M3],
  make:m=>{
   const v=m.variant(4),[who]=names(m,1),item=m.r.pick(['rope','ribbon','wire','string']);
   if(v===0||v===1){
    const [p,n]=v===0?m.until(()=>[m.r.pick([5,8,10,12,15,20,25]),m.r.int(4,15)],([p,n])=>p*n<=400):m.until(()=>[m.r.pick([20,25,50]),m.r.int(4,16)],([p,n])=>(p*n)%100===0&&p*n<=800),L=p*n;
    const len=v===0?`${L} cm`:`${L/100} m`;
    return m.ask({ask:'How many cuts are made?',answer:n-1,context:[`${who} has a ${item} that is ${len} long.`,`${who} cuts it into equal pieces. Each piece is ${p} cm long.`],
     clue:'Each cut makes one more piece. So a straight strip needs one cut fewer than the number of pieces.',start:`Find how many pieces of ${p} cm can be made first.`,
     steps:[...(v===1?[[`Change the length to centimetres.`,`${L/100} m = ${L} cm`] as [string,string]]:[]),['Find the number of pieces.',`${L} ÷ ${p} = ${n}`],['The number of cuts is one fewer than the number of pieces.',`${n} − 1 = ${n-1}`]],
     slips:[s(n,'the number of pieces was given','That is the number of pieces. There is one cut fewer than pieces.'),s(n-2,'two were taken away','Only one is taken away: the last piece needs no cut.')]});
   }
   if(v===2){
    const c=m.r.int(3,12),p=m.r.pick([6,8,10,12,15,20]);
    return m.ask({ask:`How long was the ${item} at first?`,answer:(c+1)*p,unit:'cm',context:[`${who} cuts a ${item} into equal pieces by making ${c} cuts along it.`,`Each piece is ${p} cm long.`],
     clue:'Each cut makes one more piece, so there is one more piece than there are cuts.',start:`Find the number of pieces that ${c} cuts make.`,
     steps:[['Find the number of pieces.',`${c} + 1 = ${c+1}`],['Multiply by the length of one piece.',`${c+1} × ${p} = ${(c+1)*p} cm`]],
     slips:[s(c*p,'the number of cuts was used as the number of pieces','Cuts make one more piece than the number of cuts. Count the pieces first.')]});
   }
   const c=m.r.int(3,11),p=m.r.pick([6,8,10,12,15,20]),L=(c+1)*p;
   return m.ask({ask:'How long is each piece?',answer:p,unit:'cm',context:[`A ${item} is ${L} cm long.`,`${who} makes ${c} cuts along it to get equal pieces.`],
    clue:'Each cut makes one more piece, so there is one more piece than there are cuts.',start:`Find the number of pieces that ${c} cuts make.`,
    steps:[['Find the number of pieces.',`${c} + 1 = ${c+1}`],['Share the length equally.',`${L} ÷ ${c+1} = ${p} cm`]],
    slips:[s(L/c,'the number of cuts was used as the number of pieces','Cuts make one more piece than the number of cuts. Divide by the number of pieces.')]});
  }},
 {id:'p3-blocks-height',family:'read:p3-021',from:[76762,55994],title:'Heights with identical blocks',objective:'Use the height of identical blocks to find a block, a total height or a gap, with lengths in metres and centimetres.',skillIds:[M2,M3,MD4],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),k=m.r.int(2,4),h=m.r.int(8,30),[thing,one]=m.r.pick([['wooden blocks','wooden block'],['boxes','box'],['steps','step']]);
   if(v===0){
    const Hb=m.r.int(100,135),Ha=Hb+k*h;
    return m.ask({ask:`What is the height of one ${one}?`,answer:h,unit:'cm',context:[`${A} is ${mcm(Ha)} tall. ${B} is ${mcm(Hb)} tall.`,`${B} stands on a stack of ${k} identical ${thing}. Then ${B} is exactly as tall as ${A}.`],
     clue:'The stack of identical blocks makes up the difference in height.',start:`Find how much taller ${A} is than ${B}.`,
     steps:[[`Find the difference in height.`,`${Ha} − ${Hb} = ${k*h} cm`],[`Share it equally among the ${k} ${thing}.`,`${k*h} ÷ ${k} = ${h} cm`]],
     slips:[s(k*h,'the height of the whole stack was given','That is the height of all the blocks together. Share it among them.')]});
   }
   if(v===1){
    const Hb=m.r.int(100,130),d=m.r.int(3,20),Ha=Hb+k*h-d;
    return m.ask({ask:`How many centimetres taller than ${A} is ${B} now?`,answer:d,unit:'cm',context:[`${B} is ${mcm(Hb)} tall.`,`${B} stands on a stack of ${k} identical ${thing}. Each one is ${h} cm high.`,`${A} is ${mcm(Ha)} tall and stands on the floor.`],
     clue:`${B}'s new height is ${B}'s own height plus the stack.`,start:`Find the height of the stack of ${k} ${thing}.`,
     steps:[['Find the height of the stack.',`${k} × ${h} = ${k*h} cm`],[`Add it to ${B}'s height.`,`${Hb} + ${k*h} = ${Hb+k*h} cm`],[`Compare with ${A}.`,`${Hb+k*h} − ${Ha} = ${d} cm`]],
     slips:[s(Hb+k*h,'the new height was given',`That is ${B}'s height on the stack. Compare it with ${A}'s height.`)]});
   }
   const Ha=m.r.int(100,140),T=Ha+k*h;
   return m.ask({ask:`How tall is ${A}?`,answer:Ha,unit:'cm',context:[`${A} stands on a stack of ${k} identical ${thing}. Each one is ${h} cm high.`,`The top of ${A}'s head is ${mcm(T)} above the floor.`],
    clue:`The height above the floor is ${A}'s height plus the stack.`,start:`Find the height of the stack of ${k} ${thing}.`,
    steps:[['Find the height of the stack.',`${k} × ${h} = ${k*h} cm`],[`Take it away from the total height.`,`${T} − ${k*h} = ${Ha} cm`]],
    slips:[s(T,'the height above the floor was given','That height includes the stack. Take the stack away.')]});
  }},
 {id:'p3-whole-capacity-from-part',family:'read:p3-034',from:[102723,86498],title:'Capacity from the amount that fills a part',objective:'Use the amount that fills a half, a third or a quarter of a container to find its whole capacity.',skillIds:[MD4,M3],
  make:m=>{
   const d=[2,3,4][m.variant(3)],word=['half','one third','one quarter'][d-2],[who]=names(m,1);
   const cups=m.r.pick([true,false]);
   const [k,x,F]=m.until(()=>{const k=m.r.int(2,9),x=m.r.pick([50,100,125,150,200,250]);const F=cups?k*x:m.r.pick([100,150,200,250,300,400,500]);return [k,x,F];},([,,F])=>F*d<=2400&&F*d>=300);
   const vessel=m.r.pick(['jug','bottle','flask','pail']);
   const context=cups?[`${who} pours ${k} cups of water into an empty ${vessel}.`,`Each cup holds ${x} mℓ. The ${vessel} is then exactly ${word} full.`]:[`${who} pours ${F} mℓ of water into an empty ${vessel}.`,`The ${vessel} is then exactly ${word} full.`];
   const steps:[string,string?][]=[...(cups?[[`Find the amount of water in the ${vessel}.`,`${k} × ${x} = ${F} mℓ`] as [string,string]]:[[`${F} mℓ of water makes ${word} of the ${vessel}.`] as [string]]),[d===2?`This is half the ${vessel}, so the whole is twice as much.`:`This is 1 of ${d} equal parts, so the whole is ${d} times as much.`,`${d} × ${F} = ${d*F} mℓ`]];
   return m.ask({ask:`What is the capacity of the ${vessel}?`,answer:d*F,unit:'mℓ',context,
    clue:`${d===2?'Half':'One of '+d+' equal parts'} is filled. The whole is made of ${d} such parts.`,start:cups?`Find the total amount that ${k} cups hold.`:`${F} mℓ fills ${d===2?'half':'1 of '+d+' equal parts'} of the ${vessel}.`,steps,
    slips:[s(F,'the amount in the part was given','That is only the part that is filled. Find the whole.'),...(d>2?[s((d-1)*F,'only the empty part was found','That is the part that is still empty. Add the part already filled.')]:[])]});
  }},
 {id:'p3-spaced-end-lengths',family:'read:p3-035',from:[45762,45763,7708],title:'Equally spaced objects with lengths left at the ends',objective:'Count the gaps between equally spaced objects and add the lengths left at one or both ends.',skillIds:[MD3,AS],
  make:m=>{
   const v=m.variant(3),n=m.r.int(5,11),d=m.r.int(2,5),e=m.r.int(1,3);
   if(v===0)return m.ask({ask:'How long is the rope?',answer:(n-1)*d+2*e,unit:'m',context:[`${n} balloons are tied along a rope. They are ${d} m apart.`,`The first and the last balloon are each ${e} m from an end of the rope.`],
    clue:'Count the gaps between the balloons first. There is one gap fewer than balloons.',start:`Find the number of gaps between ${n} balloons.`,
    steps:[['Find the number of gaps.',`${n} − 1 = ${n-1}`],['Find the distance from the first balloon to the last.',`${n-1} × ${d} = ${(n-1)*d} m`],['Add the piece left at each end.',`${(n-1)*d} + ${e} + ${e} = ${(n-1)*d+2*e} m`]],
    slips:[s(n*d+2*e,'the number of balloons was used as the number of gaps','There is one gap fewer than balloons.'),s((n-1)*d,'the pieces at the ends were left out',`Add the ${e} m left at each end.`)]});
   if(v===1)return m.ask({ask:'How long is the path?',answer:(n-1)*d+e,unit:'m',context:[`${n} lamps stand in a straight line along a path. They are ${d} m apart.`,`The first lamp is at the start of the path. The last lamp is ${e} m from the end of the path.`],
    clue:'Count the gaps between the lamps first. There is one gap fewer than lamps.',start:`Find the number of gaps between ${n} lamps.`,
    steps:[['Find the number of gaps.',`${n} − 1 = ${n-1}`],['Find the distance from the first lamp to the last.',`${n-1} × ${d} = ${(n-1)*d} m`],['Add the part after the last lamp.',`${(n-1)*d} + ${e} = ${(n-1)*d+e} m`]],
    slips:[s((n-1)*d+2*e,'the end piece was added twice','Only the end after the last lamp has extra length. The first lamp is at the start.'),s((n-1)*d,'the end piece was left out',`Add the ${e} m after the last lamp.`)]});
   const L=(n-1)*d+2*e;
   return m.ask({ask:'How many balloons are tied on the rope?',answer:n,context:[`A rope is ${L} m long. Balloons are tied along it ${d} m apart.`,`The first and the last balloon are each ${e} m from an end of the rope.`],
    clue:'Take off the pieces at the ends. Then count gaps. There is one more balloon than gaps.',start:`Take ${e} m off each end of the rope.`,
    steps:[['Take off the piece at each end.',`${L} − ${e} − ${e} = ${L-2*e} m`],['Find the number of gaps.',`${L-2*e} ÷ ${d} = ${n-1}`],['There is one more balloon than gaps.',`${n-1} + 1 = ${n}`]],
    slips:[s(n-1,'the number of gaps was given','That is the number of gaps. There is one more balloon than gaps.'),s(n+1,'the ends were not taken off first','Take off the piece at each end before dividing.')]});
  }},
 {id:'p3-chain-of-fills',family:'read:p3-045',from:[74720,91360],title:'Capacity of a large container from a chain of fills',objective:'Multiply along a chain of containers, each filled by several of the one before, to find the largest capacity.',skillIds:[MD3,M3],
  make:m=>{
   const three=m.variant(2)===1;
   const sets:[string,string][][]=[[['cup','cups'],['jug','jugs'],['pail','pails']],[['glass','glasses'],['bottle','bottles'],['bucket','buckets']],[['mug','mugs'],['can','cans'],['tub','tubs']]];
   const [A,B,C]=m.r.pick(sets);
   const [x,a,b,c]=m.until(()=>[m.r.pick([50,100,125,200,250,500]),m.r.int(2,6),m.r.int(2,5),three?m.r.int(2,3):1],([x,a,b,c])=>(x*a*b*c)%1000===0&&x*a*b*c<=24000&&x*a*b*c>=1000);
   if(!three)return m.ask({ask:`How many litres of water fill the empty ${C[0]} completely?`,answer:x*a*b/1000,unit:'ℓ',context:[`One ${A[0]} holds ${x} mℓ of water.`,`${a} ${A[1]} of water fill a ${B[0]}.`,`${b} ${B[1]} of water fill a ${C[0]}.`],
    clue:'Work up the chain. First find how much one container of the next size holds.',start:`Find how much water one ${B[0]} holds.`,
    steps:[[`Find the capacity of one ${B[0]}.`,`${a} × ${x} = ${a*x} mℓ`],[`Find the capacity of the ${C[0]}.`,`${b} × ${a*x} = ${a*b*x} mℓ`],['Change to litres.',`${a*b*x} mℓ = ${a*b*x/1000} ℓ`]],
    slips:[s(a*b*x,'the answer was left in millilitres','The question asks for litres. 1000 mℓ = 1 ℓ.'),s(a*x/1000,'only the first step was done',`That is how much one ${B[0]} holds. Keep going to the ${C[0]}.`)]});
   const D=[['cup','cups'],['jug','jugs'],['can','cans'],['pail','pails']];
   return m.ask({ask:`How many litres of water fill the empty ${D[3][0]} completely?`,answer:x*a*b*c/1000,unit:'ℓ',context:[`One ${D[0][0]} holds ${x} mℓ of water.`,`${a} ${D[0][1]} of water fill a ${D[1][0]}.`,`${b} ${D[1][1]} of water fill a ${D[2][0]}.`,`${c} ${D[2][1]} of water fill a ${D[3][0]}.`],
    clue:'Work up the chain. First find how much one container of the next size holds.',start:`Find how much water one ${D[1][0]} holds.`,
    steps:[[`Find the capacity of one ${D[1][0]}.`,`${a} × ${x} = ${a*x} mℓ`],[`Find the capacity of one ${D[2][0]}.`,`${b} × ${a*x} = ${a*b*x} mℓ`],[`Find the capacity of the ${D[3][0]}.`,`${c} × ${a*b*x} = ${a*b*c*x} mℓ`],['Change to litres.',`${a*b*c*x} mℓ = ${a*b*c*x/1000} ℓ`]],
    slips:[s(a*b*c*x,'the answer was left in millilitres','The question asks for litres. 1000 mℓ = 1 ℓ.')]});
  }},
 {id:'p3-container-enough-space',family:'read:p3-062',from:[18452,79137],title:'Which container has enough space?',objective:'Subtract the water already in each container from its capacity and choose the one with enough space left.',skillIds:[M3,AS],
  make:m=>{
   const n=m.r.int(3,4),[who]=names(m,1),W=m.r.pick([200,250,300,350,400]),right=m.r.int(0,n-1);
   const rows=Array.from({length:n},(_,i)=>{const water=m.r.pick([100,150,200,250,300,350,400,450,500]),space=i===right?W+m.r.pick([0,50,100]):W-m.r.pick([50,100,150]);return {L:'ABCD'[i],water,cap:water+space};});
   const label=(L:string)=>`Container ${L}`;
   const wrong=rows.filter((_,i)=>i!==right).map(r=>label(r.L));
   const enoughCap=rows.filter((r,i)=>i!==right&&r.cap>=W);
   return m.choose({ask:`Which container can hold all of ${who}'s water without overflowing?`,answer:label(rows[right].L),context:[`${who} has ${W} mℓ of water in a cylinder.`,`${who} wants to pour all of it into one of the containers in the table.`],
    picture:table('Water in each container and its capacity',['Container','Water in it (mℓ)','Capacity (mℓ)'],rows.map(r=>[r.L,r.water,r.cap])),
    clue:'A container can hold the new water only if the space left in it is at least as much as the new water.',start:`Find the space left in each container: its capacity take away the water already in it.`,
    steps:[['Find the space left in each container.',rows.map(r=>`${r.L}: ${r.cap} − ${r.water} = ${r.cap-r.water} mℓ`).join(', ')],[`Choose the container whose space is at least ${W} mℓ.`,label(rows[right].L)]],
    slips:enoughCap.map(r=>s(label(r.L),'the capacity was used and not the space left',`${label(r.L)} is big enough when empty, but it already has water in it. Find the space left.`))},wrong);
  }},
 {id:'p3-mark-level-on-jug',family:'read:p3-063',from:[12077,113594],title:'Find the water level on a measuring jug',objective:'Work out the value of one small mark on a scale and choose the letter that points to a target water level.',skillIds:[M3,AS],
  make:m=>{
   const add=m.variant(2)===1,[who]=names(m,1),u=m.r.pick([100,200]),T=10*u;
   const [w,a]=add?m.until(()=>[m.r.int(1,5)*u,m.r.int(1,4)*u],([w,a])=>w+a<=9*u&&w!==a&&a>=u):[0,0];
   const target=add?w+a:m.r.int(2,9)*u;
   const cand=[...(add?[w,a,target+u,target-u]:[target+u,target-u,target+2*u,target-2*u,target+3*u])].filter((x,i,arr)=>x>=u&&x<=10*u&&x!==target&&arr.indexOf(x)===i);
   const levels=m.r.shuffle([target,...cand.slice(0,3)]).slice(0,4);
   if(levels.length<4)throw Error('levels');
   const order=[...levels].sort((p,q)=>p-q),letters=order.map((_,i)=>'ABCD'[i]);
   const items:FigureItem[]=[{k:'poly',p:[[0,0],[3,0],[3,10],[0,10]]}];
   if(add)items.push({k:'poly',p:[[0,0],[3,0],[3,w/u],[0,w/u]],fill:'c'});
   for(let i=0;i<=10;i++){const major=i%5===0;items.push({k:'line',p:[[0,i],[major?0.9:0.5,i]],thin:!major});if(major)items.push({k:'text',at:[0,i],t:`${i*u} mℓ`,dx:-30});}
   order.forEach((v,i)=>{const y=v/u;items.push({k:'line',p:[[3,y],[3.9,y]],arrow:true},{k:'text',at:[3.9,y],t:letters[i],dx:14});});
   const answer=letters[order.indexOf(target)],wrongL=letters.filter(l=>l!==answer);
   return m.choose({ask:add?'Which letter shows the water level now?':`Which letter shows the water level at ${target} mℓ?`,answer,
    context:add?[`The measuring jug has ${w} mℓ of water.`,`${who} pours in another ${a} mℓ of water.`]:[`${who} wants to measure water in a measuring jug.`],
    picture:figure(`A measuring jug with a scale from 0 mℓ to ${T} mℓ. There are 10 equal spaces on the scale, labelled at 0, ${T/2} and ${T} mℓ. ${add?`Water fills the jug up to ${w} mℓ. `:'The jug is empty. '}Four arrows marked ${letters.join(', ')} point to different levels.`,items),
    clue:'Find the value of one space on the scale first. Then count spaces from 0.',start:`The scale goes up in equal steps. Find the value of one space between 0 and ${T/2} mℓ.`,
    steps:[['Find the value of one space.',`${T/2} ÷ 5 = ${u} mℓ`],...(add?[['Find the new amount of water.',`${w} + ${a} = ${target} mℓ`] as [string,string]]:[]),['Count the spaces from 0.',`${target} ÷ ${u} = ${target/u} spaces`],['Choose the letter at that level.',answer]],
    slips:add?[s(letters[order.indexOf(w)],'the starting level was chosen','That is where the water was before. Add the water that was poured in.'),s(letters[order.indexOf(a)],'only the amount poured in was used','That is only the water poured in. Add it to the water already in the jug.')]:[]},wrongL);
  }},
 {id:'p3-pick-items-total-mass',family:'read:p3-064',from:[21255,65972],title:'Choose the items with a given total mass',objective:'Add masses given in kilograms and grams to find which items together make a stated total.',skillIds:[M3,AS],
  make:m=>{
   const k=m.r.pick([2,3]),pool=['watermelon','pineapple','pumpkin','coconut','cabbage','papaya','melon','durian'];
   const combos=(n:number,r:number):number[][]=>r===0?[[]]:Array.from({length:n},(_,i)=>i).flatMap(i=>combos(n,r-1).filter(c=>c.every(x=>x>i)).map(c=>[i,...c]));
   const {items,masses,pick,all}=m.until(()=>{const items=m.r.shuffle([...pool]).slice(0,5),masses=Array.from({length:5},()=>m.r.int(3,24)*100),all=combos(5,k),pick=m.r.pick(all);return {items,masses,pick,all};},
    ({masses,pick,all})=>new Set(masses).size===5&&all.filter(c=>c.reduce((t,i)=>t+masses[i],0)===pick.reduce((t,i)=>t+masses[i],0)).length===1&&all.filter(c=>c.reduce((t,i)=>t+masses[i],0)!==pick.reduce((t,i)=>t+masses[i],0)).length>=3);
   const total=pick.reduce((t,i)=>t+masses[i],0),cap=(w:string)=>w[0].toUpperCase()+w.slice(1);
   const say=(c:number[])=>{const w=c.map(i=>cap(items[i]));return w.slice(0,-1).join(', ')+' and '+w[w.length-1];};
   const others=m.r.shuffle(all.filter(c=>c.join()!==pick.join())).slice(0,3);
   return m.choose({ask:`Which ${k} items have a total mass of ${kgg(total)}?`,answer:say(pick),context:['Mrs Lee bought some fruit and vegetables.'],
    picture:table('Mass of each item',['Item','Mass'],items.map((it,i)=>[cap(it),kgg(masses[i])])),
    clue:'Change every mass to grams, then try groups of items until the total matches.',start:`Change ${kgg(total)} to grams. Then add the masses of ${k} items at a time.`,
    steps:[['Write the target in grams.',`${kgg(total)} = ${total} g`],['Add the masses of the correct items.',`${pick.map(i=>masses[i]).join(' + ')} = ${total} g`],['The items are',say(pick)]],slips:[]},others.map(say));
  }},
 {id:'p3-pour-until-target',family:'read:p3-065',from:[15767,101394],title:'Water left after pouring until another container reaches a level',objective:'Find how much a second container still needs, then take that from the water in the first container.',skillIds:[M3,AS],
  make:m=>{
   const full=m.variant(2)===1,[who]=names(m,1);
   if(!full){
    const [a,b,t]=m.until(()=>[m.r.int(8,30)*100,m.r.int(1,8)*100,m.r.int(5,14)*100],([a,b,t])=>t>b+200&&a>t-b+200&&a<=3000);
    return m.ask({ask:'How much water is left in Container A?',answer:a-(t-b),unit:'mℓ',context:[`Container A has ${litres(a)} of water. Container B has ${b} mℓ of water.`,`${who} pours water from Container A into Container B until Container B has ${t} mℓ of water.`],
     clue:'Container B must receive only the amount it is short of the target. Take that amount away from A.',start:`Find how much more water Container B needs to reach ${t} mℓ.`,
     steps:[['Find how much B needs.',`${t} − ${b} = ${t-b} mℓ`],['Take that from A.',`${a} − ${t-b} = ${a-(t-b)} mℓ`]],
     slips:[s(a-t,'the target was taken from A','B already had some water. Only the shortfall is poured from A.'),s(t-b,'the amount poured was given','That is the amount poured into B. The question asks how much is left in A.')]});
   }
   const [a,b,C]=m.until(()=>[m.r.int(10,28)*100,m.r.int(4,14)*100,m.r.int(2,3)],([a,b,C])=>b<C*1000-300&&a>C*1000-b+200);
   return m.ask({ask:'How much water is left in Beaker A? Give your answer in mℓ.',answer:a-(C*1000-b),unit:'mℓ',context:[`Beaker A has ${litres(a)} of water. Beaker B has ${litres(b)} of water and can hold up to ${C} ℓ.`,`${who} pours water from Beaker A into Beaker B until Beaker B is full.`],
    clue:'Find how much more water Beaker B can hold. Change litres to millilitres first.',start:`Change ${C} ℓ to millilitres.`,
    steps:[['Change the capacity to millilitres.',`${C} ℓ = ${C*1000} mℓ`],['Find how much B can still take.',`${C*1000} − ${b} = ${C*1000-b} mℓ`],['Take that from A.',`${a} − ${C*1000-b} = ${a-(C*1000-b)} mℓ`]],
    slips:[s(C*1000-b,'the amount poured was given','That is the amount poured into B. The question asks how much is left in A.')]});
  }},
 {id:'p3-alternating-markers',family:'read:p3-098',from:[105961],title:'Distance between red and blue flags that alternate',objective:'Put the red flags at whole gaps and the blue flags halfway, then subtract two positions to find a distance.',skillIds:[MD3,AS],
  make:m=>{
   const redFirst=m.variant(2)===0,d=m.r.pick([10,20,30,40]),j=m.r.int(2,8),k=m.r.int(3,9);
   const dist=Math.abs((j-.5)*d-(k-1)*d);
   return m.ask({ask:redFirst?`What is the distance between the ${ord(k)} red flag and the ${ord(j)} blue flag?`:`What is the distance between the ${ord(j)} blue flag and the ${ord(k)} red flag?`,answer:dist,unit:'m',
    context:[`Red flags are put along a path, ${d} m apart. The 1st red flag is at the start of the path.`,`A blue flag is put halfway between every two red flags. So the 1st blue flag is between the 1st and 2nd red flags.`],
    clue:'Write how far each flag is from the start of the path. Then subtract.',start:'A red flag is a whole number of gaps from the start. A blue flag is half a gap further than the red flag before it.',
    steps:[[`Find the distance of the ${ord(k)} red flag from the start.`,`${k-1} × ${d} = ${(k-1)*d} m`],[`Find the distance of the ${ord(j)} blue flag from the start.`,`${j-1} × ${d} + ${d/2} = ${(j-.5)*d} m`],['Subtract the smaller distance from the larger.',`${Math.max((k-1)*d,(j-.5)*d)} − ${Math.min((k-1)*d,(j-.5)*d)} = ${dist} m`]],
    slips:[s(Math.abs(j-k+1)*d,'the blue flag was counted as a whole gap','A blue flag stands halfway between two red flags, half a gap further on.'),s(Math.abs(j-k)*d,'the red flag position was counted from the wrong flag','The 1st red flag is at 0 m, so the 2nd is one gap away.')]});
  }},
 {id:'p3-posts-around-loop',family:'read:p3-099',from:[95657],title:'Posts around a square or rectangle',objective:'Count posts around a closed fence, remembering that each corner post belongs to two sides.',skillIds:[MD3,AS],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const n=m.r.int(4,9);return m.ask({ask:'How many posts are used altogether?',answer:4*(n-1),context:['A square garden has a post at each corner.',`There are ${n} posts along each side, counting both corner posts.`],
    clue:'Each corner post is counted on two sides. A closed loop has as many posts as gaps.',start:`Count the gaps along one side. Then count the gaps all round.`,
    steps:[['Find the gaps along one side.',`${n} − 1 = ${n-1}`],['A square has 4 sides. Find the gaps all round. This is the number of posts.',`4 × ${n-1} = ${4*(n-1)}`]],
    slips:[s(4*n,'corner posts were counted twice','The 4 corner posts were counted on two sides each. Take them off once.')]});}
   if(v===1){const a=m.r.int(5,9),b=m.r.int(3,a-1);return m.ask({ask:'How many posts are used altogether?',answer:2*(a-1)+2*(b-1),context:['A rectangular field has a post at each corner.',`There are ${a} posts along each long side and ${b} posts along each short side, counting the corner posts.`],
    clue:'Each corner post is counted on two sides. A closed loop has as many posts as gaps.',start:'Count the gaps along each long side and each short side.',
    steps:[['Find the gaps along a long side.',`${a} − 1 = ${a-1}`],['Find the gaps along a short side.',`${b} − 1 = ${b-1}`],['A rectangle has 2 long and 2 short sides. Add all the gaps.',`2 × ${a-1} + 2 × ${b-1} = ${2*(a-1)+2*(b-1)}`]],
    slips:[s(2*a+2*b,'corner posts were counted twice','The 4 corner posts were counted on two sides each. Take them off once.')]});}
   const [L,W,d]=m.until(()=>{const d=m.r.pick([2,3,4,5]);return [d*m.r.int(4,10),d*m.r.int(2,7),d];},([L,W])=>L>W);
   return m.ask({ask:'How many posts are needed altogether?',answer:2*(L+W)/d,context:[`A rectangular field is ${L} m long and ${W} m wide.`,`A post is put at each corner. More posts are put along the fence so that the posts are ${d} m apart.`],
    clue:'Find the distance all round. A closed fence has as many posts as gaps.',start:'Add the four sides to find the distance round the field.',
    steps:[['Find the distance all round.',`${L} + ${W} + ${L} + ${W} = ${2*(L+W)} m`],['A closed fence has as many posts as gaps.',`${2*(L+W)} ÷ ${d} = ${2*(L+W)/d}`]],
    slips:[s(2*(L+W)/d+1,'one post was added at the end','On a closed loop the last gap meets the first post, so there is no extra post.'),s((L+W)/d,'only half of the fence was counted','The fence goes right round the field: use all four sides.')]});
  }},
 {id:'p3-empty-container-mass',family:'read:p3-100',from:[60008],title:'Mass of an empty container from full and half-full masses',objective:'Use the drop in mass from full to half full to find the contents, then the empty container.',skillIds:[AS,MD3],
  make:m=>{
   const g=m.variant(2)===1,what=m.r.pick(['rice','sand','sugar','flour']),vessel=m.r.pick(['container','tin','tub']);
   const e=g?m.r.int(2,18)*50:m.r.int(2,9),c=g?2*m.r.int(8,20)*50:2*m.r.int(5,20),F=e+c,H=e+c/2,u=g?'g':'kg';
   return m.ask({ask:`What is the mass of the empty ${vessel}?`,answer:e,unit:u,context:[`A ${vessel} completely filled with ${what} has a mass of ${F} ${u}.`,`When it is half filled with ${what}, its mass is ${H} ${u}.`],
    clue:'The mass goes down by half of the contents when half of the contents is taken out.',start:`Find how much the mass drops from full to half full.`,
    steps:[['Find the drop in mass. It is half of the contents.',`${F} − ${H} = ${F-H} ${u}`],['Find all of the contents.',`2 × ${F-H} = ${c} ${u}`],['Take the contents away from the full mass.',`${F} − ${c} = ${e} ${u}`]],
    slips:[s(F-H,'half of the contents was taken away','That is only half of the contents. All of the contents must be taken from the full mass.')]});
  }},
 {id:'p3-faulty-scale-actual',family:'read:p3-101',from:[113305],title:'Real mass from a faulty scale',objective:'Take away or add the fixed error of a faulty scale to its reading to find the real mass.',skillIds:[AS,M3],
  make:m=>{
   const v=m.variant(3),[who]=names(m,1);
   if(v<2){const heavy=v===0,x=m.r.int(2,6),real=m.r.int(22,42),r=heavy?real+x:real-x;
    return m.ask({ask:`What is ${who}'s real mass?`,answer:real,unit:'kg',context:[`${who}'s weighing scale is faulty. It always shows ${x} kg ${heavy?'more':'less'} than the real mass.`,`The scale shows ${r} kg when ${who} stands on it.`],
     clue:`The scale is wrong by the same amount each time, so undo the error.`,start:`The scale shows ${heavy?'too much':'too little'}. ${heavy?'Take the error away':'Add the error'}.`,
     steps:[[`The scale is wrong by ${x} kg each time. It shows too ${heavy?'much':'little'}.`],[heavy?'Take the error away.':'Add the error.',`${r} ${heavy?'−':'+'} ${x} = ${real} kg`]],
     slips:[s(heavy?r+x:r-x,'the error was used the wrong way round',heavy?'The scale shows too much, so the real mass is less than the reading.':'The scale shows too little, so the real mass is more than the reading.')]});}
   const thing=m.r.pick(['mango','papaya','pineapple','coconut']),x=m.r.pick([20,30,40,50,60]),real=m.r.int(8,30)*50+100,r=real+x;
   return m.ask({ask:`What is the real mass of the ${thing}? Give your answer in grams.`,answer:real,unit:'g',context:[`${who}'s kitchen scale is faulty. It always shows ${x} g more than the real mass.`,`The scale shows ${kgg(r)} for a ${thing}.`],
    clue:'The scale is wrong by the same amount each time, so undo the error. Change the reading to grams first.',start:`Change ${kgg(r)} to grams.`,
    steps:[['Change the reading to grams.',`${kgg(r)} = ${r} g`],['The scale shows too much. Take the error away.',`${r} − ${x} = ${real} g`]],
    slips:[s(r+x,'the error was added','The scale shows too much, so the real mass is less than the reading.')]});
  }},
 {id:'p3-one-of-each-two-sets',family:'read:p3-102',from:[109162],title:'One of each from two mirrored sets',objective:'Add two combinations so each item appears equally often, then divide to find the total for one of each.',skillIds:[AS,MD4],
  make:m=>{
   const cap=m.r.pick([true,false]);
   const [A,B,a,b,u,what]=cap?['bottle','cup',m.r.int(6,12)*50,m.r.int(2,5)*50,'mℓ','capacity'] as const:['mango','lemon',m.r.int(20,40)*10,m.r.int(5,9)*10,'g','mass'] as const;
   const X=a+2*b,Y=2*a+b,pa=A==='mango'?'mangoes':A+'s';
   return m.ask({ask:`What is the total ${what} of one ${A} and one ${B}?`,answer:a+b,unit:u,context:[`The total ${what} of one ${A} and two ${B}s is ${X} ${u}.`,`The total ${what} of two ${pa} and one ${B} is ${Y} ${u}.`],
    clue:'Put the two sets together. Then every item appears the same number of times.',start:`Add ${X} ${u} and ${Y} ${u}. Count how many ${pa} and how many ${B}s that makes.`,
    steps:[['Add the two totals.',`${X} + ${Y} = ${X+Y} ${u}`],[`This is 3 ${pa} and 3 ${B}s. Share it into 3 equal sets.`,`${X+Y} ÷ 3 = ${a+b} ${u}`]],
    slips:[s(X+Y,'the two totals were only added','That is 3 of each. Divide by 3 for one of each.'),s(Math.abs(Y-X),'the totals were subtracted','Subtracting gives the difference between one '+A+' and one '+B+'. Add the totals instead.')]});
  }},
];
export default define(3,PATTERNS);
