import {define,type Maker,type Pattern} from './define';
import {table} from './figure';
import {NAMES,two,type Slip} from '../core/kit';

/** Primary 3: length, mass and volume in compound units, plus a few comparison and place-value word problems. */
const M1='P3.S.MEASURE.01',M2='P3.S.MEASURE.02',M3='P3.S.MEASURE.03',AS='P3.S.AS.01',MD3='P3.S.MD.03',MD4='P3.S.MD.04',MD2='P3.S.MD.02',WN3='P3.S.WN.03',MONEY='P3.S.MONEY.01',WN1='P3.S.WN.01';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const names=(m:Maker,n:number)=>m.r.shuffle([...NAMES]).slice(0,n);
const ord=(n:number)=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd','th','th','th','th','th','th'][n%10]);
const gram=(g:number)=>g>=1000?`${g/1000} kg`:`${g} g`;
/** 1530 ml → "1 ℓ 530 mℓ". */
const mix=(v:number,big:string,small:string,f:number)=>{const W=Math.floor(v/f),R=v%f;return W&&R?`${W} ${big} ${R} ${small}`:W?`${W} ${big}`:`${R} ${small}`;};
const litres=(v:number)=>mix(v,'ℓ','mℓ',1000);
const kmm=(v:number)=>mix(v,'km','m',1000);
const timesWord=(k:number)=>k===2?'twice':`${k} times`;

const PLAUS_M:[string,string,number,number[]][]=[['egg','eggs',60,[10]],['apple','apples',150,[6,8]],['orange','oranges',200,[5,10]],['banana','bananas',120,[5,10]],['tomato','tomatoes',100,[10]],['bag of sugar','bags of sugar',1000,[4,6]]];
const PLAUS_L:[string,string,number,number[]][]=[['pencil','pencils',18,[10]],['ruler','rulers',30,[6]],['crayon','crayons',9,[10]],['drinking straw','drinking straws',20,[8]]];

const PATTERNS:Pattern[]=[
 {id:'p3-plausible-total',family:'measurement:F012',from:[10833],title:'Which total mass or length is sensible?',objective:'Estimate the size of one familiar object, multiply by how many there are, and choose the most sensible total.',skillIds:[M1],
  make:m=>{
   const mass=m.variant(2)===0,[one,many,per,counts]=m.r.pick(mass?PLAUS_M:PLAUS_L),n=m.r.pick(counts),T=per*n;
   const right=mass?gram(T):`${T} cm`,one1=mass?gram(per):`${per} cm`;
   const wrong=mass?[one1,gram(T/100),gram(T*100)]:[one1,`${T/10} m`,`${T} m`];
   return m.choose({ask:mass?`Which of these is most likely to be the total mass of ${n} ${many}?`:`Which of these is most likely to be the total length of ${n} ${many} laid end to end in a row?`,answer:right,
    clue:`Think about how ${mass?'heavy':'long'} one ${one} is. Then think about ${n} of them together.`,start:`One ${one} is about ${one1}. Find ${n} of them.`,
    steps:[[`One ${one} is about ${one1}.`],[`Multiply by ${n}.`,`${n} × ${per} ${mass?'g':'cm'} = ${T} ${mass?'g':'cm'}`],['Choose the closest sensible choice.',right]],
    slips:[s(one1,`only one ${one} was thought about`,`That is about one ${one}. There are ${n}, so the total is more.`)]},wrong);
  }},
 {id:'p3-two-amounts-sum-diff',family:'measurement:F028',from:[60888],title:'Two masses or lengths from their total and difference',objective:'Take the difference away from the total, share what is left equally, and find the smaller and larger amounts.',skillIds:[AS,M3],
  make:m=>{
   const v=m.variant(3),mass=m.r.pick([true,false]),u=mass?'kg':'m',x=mass?m.r.int(18,60):m.r.int(10,70),d=mass?m.r.int(3,15):m.r.int(2,19),S=2*x+d;
   const [L,Sm]=mass?two(m.r):m.r.shuffle(['Rope A','Rope B']);
   const total=`The total ${mass?'mass':'length'} of ${m.r.pick([`${L} and ${Sm}`,`${Sm} and ${L}`])} is ${S} ${u}.`;
   const diff=m.r.pick([`${L} is ${d} ${u} ${mass?'heavier':'longer'} than ${Sm}.`,`${Sm} is ${d} ${u} ${mass?'lighter':'shorter'} than ${L}.`]);
   const askOf=(w:string)=>mass?`${w}'s mass`:`the length of ${w}`;
   const steps:[string,string?][]=[[`Take the ${d} ${u} difference away. The two amounts are then equal.`,`${S} − ${d} = ${S-d} ${u}`],['Share the rest equally to find the smaller amount.',`${S-d} ÷ 2 = ${x} ${u}`],[`The larger amount is ${d} ${u} more.`,`${x} + ${d} = ${x+d} ${u}`]];
   const clue='If the larger amount is made smaller by the difference, both amounts are equal.',start=`Take ${d} ${u} away from ${S} ${u}. Then share the rest between the two.`;
   if(v===2)return m.pair({ask:`(a) What is ${askOf(L)}? (b) What is ${askOf(Sm)}?`,context:[total,diff],clue,start,steps},[x+d,x],[`(a) ${L} (${u})`,`(b) ${Sm} (${u})`]);
   const w=v===0?Sm:L;
   return m.ask({ask:`What is ${askOf(w)}?`,answer:v===0?x:x+d,unit:u,context:[total,diff],clue,start,steps:v===0?steps.slice(0,2):[steps[0],steps[1],steps[2]],
    slips:[s(S-d,'the equal parts were not shared','That is the total of two equal parts. Share it between the two.'),s(v===0?x+d:x,'the other amount was given','That is the other amount. Check which one the question asks for.')]});
  }},
 {id:'p3-share-mixture',family:'measurement:F000',from:[94026],title:'Share a mixture equally',objective:'Change both amounts to the small unit, add them and divide the mixture into equal shares.',skillIds:[M3,MD4],
  make:m=>{
   const mass=m.variant(2)===0,[who,x,y,cont,many,one]=mass?m.r.pick([['Mrs Lim','sugar','flour','bowl','cups','cup'],['Mr Rao','rice','beans','pot','bags','bag']]):m.r.pick([['Mr Fong','water','syrup','jug','glasses','glass'],['Mrs Tan','milk','water','pot','cups','cup']]);
   const [U,u]=mass?['kg','g']:['ℓ','mℓ'];
   const {a,b,n,sh}=m.until(()=>{const n=m.r.int(3,8),sh=m.r.int(2,18)*50,a=m.r.int(2,18)*50;return {a,b:n*sh-a,n,sh};},t=>t.b>=1100&&t.b%1000!==0);
   const first=m.r.int(0,1)===0,A=`${a} ${u}`,B=mix(b,U,u,1000),T=a+b;
   return m.ask({ask:`How much of the mixture was in each ${one}?`,answer:sh,unit:u,
    context:[`${who} mixed ${first?A:B} of ${first?x:y} with ${first?B:A} of ${first?y:x} in a ${cont}.`,`${who} then shared the mixture equally into ${n} ${many}.`],
    clue:`Write both amounts in ${u}. Add them to find the whole mixture. Then divide.`,start:`Change ${B} to ${u} first.`,
    steps:[[`Write ${B} in ${u}.`,`1 ${U} = 1000 ${u}, so ${B} = ${b} ${u}`],['Add the two amounts.',`${a} + ${b} = ${T} ${u}`],[`Divide equally into ${n}.`,`${T} ÷ ${n} = ${sh} ${u}`]],
    slips:[s(T,'the mixture was not divided','That is the whole mixture. Divide it equally.'),s(a+(b%1000)+Math.floor(b/1000),'the big unit was added as it is',`Change ${U} to ${u} before adding.`)]});
  }},
 {id:'p3-correct-conversion',family:'measurement:F005',from:[22858],title:'Which conversion is correct?',objective:'Check conversions between kilometres and metres, metres and centimetres, kilograms and grams, and litres and millilitres.',skillIds:[M3],
  make:m=>{
   const [U,u,f]=m.r.pick([['km','m',1000],['kg','g',1000],['ℓ','mℓ',1000],['m','cm',100]] as [string,string,number][]);
   const to=m.variant(2)===0;
   if(to){
    const {A,B}=m.until(()=>({A:m.r.int(2,9),B:f===100?m.r.int(1,9):m.r.int(1,99)}),()=>true),val=A*f+B;
    const right=`${A} ${U} ${B} ${u} = ${val} ${u}`,wrong=[`${A} ${U} ${B} ${u} = ${Number(`${A}${B}`)} ${u}`,`${A} ${U} ${B} ${u} = ${Number(`${A}${B}0`)} ${u}`,`${A} ${U} ${B} ${u} = ${A*f*10+B} ${u}`];
    return m.choose({ask:'Which of these is correct?',answer:right,
     clue:`1 ${U} = ${f} ${u}. Change the ${U} to ${u}, then add the ${u}.`,start:`Work out ${A} ${U} in ${u}. Then add ${B} ${u}.`,
     steps:[[`Change ${A} ${U} to ${u}.`,`${A} × ${f} = ${A*f} ${u}`],[`Add the ${B} ${u}.`,`${A*f} + ${B} = ${val} ${u}`],['Choose the statement that says this.',right]],
     slips:[s(wrong[0],'the two numbers were written side by side','Writing the numbers side by side does not change the unit. Change the big unit first.'),s(wrong[1],'a zero was put in the wrong place','Check the number of zeros. 1 '+U+` has ${f===100?'2':'3'} zeros in ${u}.`)]},wrong);
   }
   const {W,R}=m.until(()=>({W:m.r.int(2,9),R:f===100?m.r.int(1,9):m.r.int(1,99)}),()=>true),N=W*f+R,str=String(N);
   const right=`${N} ${u} = ${W} ${U} ${R} ${u}`,wrong=[`${N} ${u} = ${Number(str.slice(0,-2))} ${U} ${Number(str.slice(-2))} ${u}`,`${N} ${u} = ${W} ${U} ${R*10} ${u}`,`${N} ${u} = ${R} ${U} ${W} ${u}`];
   return m.choose({ask:'Which of these is correct?',answer:right,
    clue:`1 ${U} = ${f} ${u}. Take out as many ${f}s as you can. What is left over is the ${u}.`,start:`Find how many ${f}s are in ${N}.`,
    steps:[[`Divide ${N} by ${f}.`,`${N} ÷ ${f} = ${W} remainder ${R}`],[`The quotient is the ${U} and the remainder is the ${u}.`,`${N} ${u} = ${W} ${U} ${R} ${u}`]],
    slips:[s(wrong[1],'the leftover was given an extra zero','The leftover is what remains after taking out the '+f+'s. Do not add a zero.'),s(wrong[2],'the two parts were swapped','The number of '+f+'s is the big unit. The leftover is the small unit.')]},wrong);
  }},
 {id:'p3-fill-container-capacity',family:'measurement:F003',from:[94366],title:'Capacity from a start amount and equal pours',objective:'Add equal pours to the amount already in a container to find its capacity, or work backwards to the size of one pour.',skillIds:[M2,MD3],
  make:m=>{
   const v=m.variant(3),[N,pot,cup,cups]=[m.r.pick(NAMES),...m.r.pick([['pot','glass','glasses'],['jug','cup','cups'],['tank','bottle','bottles'],['bucket','mug','mugs']])];
   if(v===2){
    const {C,A,n}=m.until(()=>({C:m.r.int(2,5),A:m.r.int(4,18)*50,n:m.r.int(3,8)}),t=>(t.C*1000-t.A)%t.n===0&&(t.C*1000-t.A)/t.n>=50),g=(C*1000-A)/n;
    return m.ask({ask:`How much water did each ${cup} hold?`,answer:g,unit:'mℓ',context:[`A ${pot} can hold ${C} ℓ of water.`,`${N} had ${A} mℓ of water in the ${pot}.`,`${N} filled the ${pot} to the brim using ${n} ${cups} of water. Each ${cup} held the same amount.`],
     clue:'Find how much water was still needed to fill the container. Then share it equally.',start:`Write ${C} ℓ in mℓ. Take away the ${A} mℓ that was already there.`,
     steps:[[`Write ${C} ℓ in mℓ.`,`${C} × 1000 = ${C*1000} mℓ`],['Find the water that was poured in.',`${C*1000} − ${A} = ${C*1000-A} mℓ`],[`Share it equally among the ${n} ${cups}.`,`${C*1000-A} ÷ ${n} = ${g} mℓ`]],
     slips:[s(C*1000-A,'the poured water was not shared','That is all the water that was poured in. It came from several '+cups+'.')]});
   }
   const {A,n,g}=m.until(()=>({A:m.r.int(4,18)*50,n:m.r.int(3,8),g:m.r.int(5,30)*10}),t=>v===0||(t.A+t.n*t.g>=1000&&(t.A+t.n*t.g)%1000!==0)),C=A+n*g;
   const context=[`${N} had ${A} mℓ of water in a ${pot}.`,`${N} poured ${n} ${cups} of water into the ${pot} and filled it to the brim.`,`Each ${cup} held ${g} mℓ of water.`];
   const steps:[string,string][]=[['Find the water that was poured in.',`${n} × ${g} = ${n*g} mℓ`],['Add the water that was there at first.',`${A} + ${n*g} = ${C} mℓ`]];
   if(v===1)return m.pair({ask:`What is the capacity of the ${pot}? Give your answer in ℓ and mℓ.`,context,clue:'The capacity is the water at first plus all the water poured in.',start:`Find the water in ${n} ${cups}. It is ${n} groups of ${g} mℓ.`,
    steps:[...steps,[`Write ${C} mℓ in ℓ and mℓ.`,`${C} mℓ = ${litres(C)}`]]},[Math.floor(C/1000),C%1000],['ℓ','mℓ']);
   return m.ask({ask:`What is the capacity of the ${pot}?`,answer:C,unit:'mℓ',context,clue:'The capacity is the water at first plus all the water poured in.',start:`Find the water in ${n} ${cups}. It is ${n} groups of ${g} mℓ.`,steps,
    slips:[s(n*g,'the water at first was left out','That is only the water that was poured in. Add the water that was there at first.'),s(A+g,'only one pour was added',`${N} poured ${n} ${cups}, not one.`)]});
  }},
 {id:'p3-equal-gaps-span',family:'measurement:F011',from:[27433],title:'Distance between objects placed equally apart',objective:'Count the gaps between objects, find the length of one gap, and use it to find another distance.',skillIds:[M1,MD4],
  make:m=>{
   const v=m.variant(3),[one,many]=m.r.pick([['lamp post','lamp posts'],['tree','trees'],['flag','flags'],['bench','benches']]);
   const big=(x:number)=>x>=1000&&x%1000!==0;
   const {g1,g2,d,a,c}=m.until(()=>({g1:m.r.int(2,9),g2:m.r.int(3,16),d:v===0?m.r.int(1,16)*5:m.r.int(10,40)*5,a:m.r.int(1,4),c:m.r.int(1,5)}),t=>t.g1!==t.g2&&(v===0||(v===1?big(t.g2*t.d):big(t.g1*t.d)))),known=g1*d,ans=g2*d;
   const b=a+g1,e=c+g2,knownText=v===2?kmm(known):`${known} m`;
   const context=[`${many[0].toUpperCase()+many.slice(1)} stand in a straight line. Each ${one} is the same distance from the next one.`,`The distance from the ${ord(a)} ${one} to the ${ord(b)} ${one} is ${knownText}.`];
   const base={ask:`How far is it from the ${ord(c)} ${one} to the ${ord(e)} ${one}?`,context,clue:'Count the gaps, not the objects. Find the length of one gap first.',start:`From the ${ord(a)} to the ${ord(b)} ${one} there are ${g1} gaps.`};
   const steps:[string,string][]=[['Count the gaps in the first distance.',`${b} − ${a} = ${g1} gaps`],['Find the length of one gap.',`${known} ÷ ${g1} = ${d} m`],[`Count the gaps in the second distance.`,`${e} − ${c} = ${g2} gaps`],['Multiply.',`${g2} × ${d} = ${ans} m`]];
   if(v===1)return m.pair({...base,ask:`${base.ask} Give your answer in km and m.`,steps:[...steps,[`Write ${ans} m in km and m.`,`${ans} m = ${kmm(ans)}`]]},[Math.floor(ans/1000),ans%1000],['km','m']);
   return m.ask({...base,answer:ans,unit:'m',steps:v===2?[['Write the distance in metres.',`${knownText} = ${known} m`],...steps]:steps,
    slips:known%(g1+1)===0?[s(known/(g1+1)*(g2+1),`the ${many} were counted instead of the gaps`,'Count the spaces between the objects, not the objects.')]:[]});
  }},
 {id:'p3-combine-then-remove-volume',family:'measurement:F032',from:[113951],title:'Two volumes mixed, then some taken out',objective:'Add two volumes given in litres and millilitres, take some away, and give what is left in litres and millilitres.',skillIds:[M2,AS],
  make:m=>{
   const [who,x,y,use]=m.r.pick([['Mr Fong','water','syrup','The family drank {C} of the mixture.'],['Mrs Lim','milk','coffee','Mrs Lim poured out {C} of the mixture for a party.'],['Ms Wong','paint','thinner','Ms Wong used {C} of the mixture to paint a wall.']]);
   const mixed=m.variant(2)===0,amt=()=>m.r.int(1,4)*1000+m.r.pick([0,0,100,200,250,300,400,500,600,750,800]);
   const {a,b,c}=m.until(()=>({a:amt(),b:amt(),c:m.r.int(10,60)*50}),t=>t.c<t.a+t.b-1000&&(t.a+t.b-t.c)%1000!==0&&t.a%1000+t.b%1000+t.c%1000>0),res=a+b-c;
   const context=[`${who} mixed ${litres(a)} of ${x} with ${litres(b)} of ${y}.`,use.replace('{C}',litres(c))];
   const steps:[string,string][]=[['Write each volume in mℓ.',`${litres(a)} = ${a} mℓ, ${litres(b)} = ${b} mℓ, ${litres(c)} = ${c} mℓ`],['Add the two volumes.',`${a} + ${b} = ${a+b} mℓ`],['Take away the volume that was used.',`${a+b} − ${c} = ${res} mℓ`]];
   const clue='Write every volume in mℓ. Add the two volumes, then take away.',start=`Write ${litres(a)} and ${litres(b)} in mℓ.`;
   if(mixed)return m.pair({ask:'How much of the mixture is left? Give your answer in ℓ and mℓ.',context,clue,start,steps:[...steps,[`Write ${res} mℓ in ℓ and mℓ.`,`${res} mℓ = ${litres(res)}`]]},[Math.floor(res/1000),res%1000],['ℓ','mℓ']);
   return m.ask({ask:'How much of the mixture is left? Give your answer in mℓ.',answer:res,unit:'mℓ',context,clue,start,steps,
    slips:[s(a+b,'nothing was taken away','That is how much there was in all. Take away what was used.'),s(a+b+c,'the amount used was added','The amount used leaves the mixture, so take it away.')]});
  }},
 {id:'p3-race-positions',family:'measurement:F023',from:[62070],title:'Who is in which position? Ahead and behind clues',objective:'Use clues about how many metres ahead or behind each person is to work out who is first, second, third or last.',skillIds:[AS,WN3],
  make:m=>{
   const N=names(m,4),pos=m.r.shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,4).map(x=>x*10),order=m.r.shuffle([0,1,2,3]);
   const edges:[number,number][]=[1,2,3].map(i=>[order[i],order[m.r.int(0,i-1)]]);
   const says=edges.map(([p,q])=>{const [hi,lo]=pos[p]>pos[q]?[p,q]:[q,p],d=pos[hi]-pos[lo];return m.r.int(0,1)?`${N[hi]} is ${d} m ahead of ${N[lo]}.`:`${N[lo]} is ${d} m behind ${N[hi]}.`;});
   const rank=[0,1,2,3].sort((p,q)=>pos[q]-pos[p]),k=m.r.int(1,4),ans=N[rank[k-1]],back=Math.min(...pos);
   return m.choose({ask:`Who is in ${ord(k)} position?`,answer:ans,context:[`${N.slice(0,3).join(', ')} and ${N[3]} are running a race along a straight track.`,...says],
    clue:'Imagine the runners on a line. Start with the runner at the back. Work out how far ahead of that runner each one is.',start:`Use the clues one at a time. Put the runners in order as you learn where each one is.`,
    steps:[['Use the clues to find how far each runner is ahead of the last runner.',rank.map(i=>`${N[i]} ${pos[i]-back} m`).join(', ')],['The runner who is furthest ahead is 1st. Write the order.',rank.map((i,j)=>`${ord(j+1)} ${N[i]}`).join(', ')],[`Read ${ord(k)} position.`,ans]],
    slips:[s(N[rank[4-k]],'the order was counted from the wrong end','Check the order again. The runner who is furthest ahead is 1st.')]},N.filter(n=>n!==ans));
  }},
 {id:'p3-mass-order-pairs',family:'measurement:F024',from:[62592],title:'Order things by mass from pairs of comparisons',objective:'Combine statements that compare two masses at a time to put four things in order from lightest to heaviest.',skillIds:[WN3,M1],
  make:m=>{
   const v=m.variant(3),[thing,cap,plural]=m.r.pick([['Box','box','Boxes'],['Parcel','parcel','Parcels'],['Bag','bag','Bags'],['Basket','basket','Baskets']]),L=m.r.shuffle(['A','B','C','D']),light=L;
   const says=m.r.shuffle([0,1,2]).map(i=>m.r.int(0,1)?`${thing} ${light[i+1]} is heavier than ${thing} ${light[i]}.`:`${thing} ${light[i]} is lighter than ${thing} ${light[i+1]}.`);
   const word=(a:string)=>`${thing} ${a}`,list=(arr:string[])=>arr.join(', ');
   const context=[`${plural} A, B, C and D are weighed in pairs.`,...says];
   const clue='Find which one is lightest. Then use each clue to say who comes next.',start='Each clue compares only two of them. Join the clues together in a line.';
   const steps:[string,string][]=[['Join the clues into one line, from lightest to heaviest.',light.map(word).join(' < ')]];
   if(v===0){
    const sw=(i:number)=>{const x=[...light];[x[i],x[i+1]]=[x[i+1],x[i]];return x;};
    return m.choose({ask:`Arrange the ${cap==='box'?'boxes':cap+'s'} from the lightest to the heaviest.`,answer:list(light),context,clue,start,steps:[...steps,['Write the order.',list(light)]],
     slips:[s(list([...light].reverse()),'the order was written from the heaviest','Lightest comes first, heaviest last.')]},[list([...light].reverse()),list(sw(0)),list(sw(2)),list(sw(1))]);
   }
   const k=m.r.int(0,1),heavy=v===2,ans=heavy?light[3-k]:light[k];
   return m.choose({ask:`Which ${cap} is the ${k===1?'2nd ':''}${heavy?'heaviest':'lightest'}?`,answer:`${thing} ${ans}`,context,clue,start,steps:[...steps,[`Read the ${heavy?'heaviest end':'lightest end'} of the line.`,`${thing} ${ans}`]]},['A','B','C','D'].filter(x=>x!==ans).map(x=>`${thing} ${x}`));
  }},
 {id:'p3-chain-more-fewer',family:'new:chain-more-fewer',from:[35298],title:'Three amounts that are linked by more and fewer',objective:'Follow two comparisons from the one amount you know to find another amount, or the total of all three.',skillIds:[AS,WN3],
  make:m=>{
   const v=m.variant(2),N=names(m,3),thing=m.r.pick(['stamps','cards','stickers','beads','marbles','coins']),k=m.r.pick([0,2]),oth=2-k;
   const {x}=m.until(()=>{const d1=m.r.int(15,650),d2=m.r.int(15,650),s1=m.r.pick([-1,1]),s2=m.r.pick([-1,1]),xk=m.r.int(300,2500),mid=xk+s1*d1,far=mid+s2*d2,x:number[]=[0,0,0];x[k]=xk;x[1]=mid;x[oth]=far;return {x,d1,d2};},t=>t.x.every(y=>y>=100)&&new Set(t.x).size===3);
   const say=(i:number,j:number)=>{const [hi,lo]=x[i]>x[j]?[i,j]:[j,i],d=x[hi]-x[lo];return m.r.int(0,1)?`${N[hi]} has ${d} more ${thing} than ${N[lo]}.`:`${N[lo]} has ${d} fewer ${thing} than ${N[hi]}.`;};
   const st=[say(0,1),say(1,2)],anchor=`${N[k]} has ${x[k]} ${thing}.`,total=x[0]+x[1]+x[2];
   const context=[...(m.r.int(0,1)?st:[...st].reverse()),anchor];
   const steps:[string,string][]=[[`Start with ${N[k]}. Use the clue about ${N[k]} and ${N[1]}.`,`${N[1]} has ${x[1]} ${thing}`],[`Use the other clue to find ${N[oth]}.`,`${N[oth]} has ${x[oth]} ${thing}`]];
   if(v===1)return m.ask({ask:`How many ${thing} do the three children have altogether?`,answer:total,context,clue:'Find the amount for each child, one clue at a time. Then add.',start:`Begin with the child whose number is known: ${N[k]}.`,steps:[...steps,['Add the three amounts.',`${x[0]} + ${x[1]} + ${x[2]} = ${total}`]],
    slips:[s(x[oth],'only one amount was found','That is the number for one child. The question asks for all three.')]});
   return m.ask({ask:`How many ${thing} does ${N[oth]} have?`,answer:x[oth],context,clue:'Use one clue at a time, starting from the child whose number you know.',start:`Begin with ${N[k]}, who has ${x[k]} ${thing}.`,steps,
    slips:[s(x[1],'only the first clue was used','That is the number for the child in the middle. Use the second clue as well.')]});
  }},
 {id:'p3-amount-at-first',family:'new:amount-at-first',from:[35292],title:'How many at first, after some were taken or added?',objective:'Work backwards from the amount at the end to find the amount at first.',skillIds:[AS],
  make:m=>{
   const v=m.variant(3),[N,X,Y]=[...names(m,3)],[ing,thing]=m.r.pick([['selling','apples'],['giving away','stickers'],['using','beads'],['losing','marbles']]);
   const ask=`How many ${thing} did ${N} have at first?`;
   if(v===1){
    const a=m.r.int(10,90)*10,T=m.r.int(20,50)*100+m.r.int(1,9)*10;
    return m.ask({ask,answer:T-a,context:[`${N} had some ${thing}.`,`${N} bought ${a} more ${thing}. Then ${N} had ${T} ${thing} altogether.`],clue:'Adding made the number bigger. To go back to the start, take the same amount away.',start:`${N} had ${T} in the end. ${a} of them were bought.`,
     steps:[['Going back to the start means doing the opposite of buying.',`${T} altogether, ${a} bought`],['Take away the amount that was bought.',`${T} − ${a} = ${T-a}`]],slips:[s(T+a,'the amount was added again','The bought '+thing+' are part of the total. Take them away to get back to the start.')]});
   }
   if(v===2){
    const a=m.r.int(10,90)*10,b=m.r.int(10,90)*10,L=m.r.int(10,40)*100+m.r.int(1,9)*10;
    return m.ask({ask,answer:L+a+b,context:[`${N} had some ${thing}.`,`${N} gave ${a} ${thing} to ${X} and ${b} ${thing} to ${Y}.`,`${N} had ${L} ${thing} left.`],clue:'Giving away made the number smaller. Add back everything that was given away.',start:`Add the two amounts that ${N} gave away. Then add what was left.`,
     steps:[['Find how many were given away in all.',`${a} + ${b} = ${a+b}`],['Add what was left.',`${L} + ${a+b} = ${L+a+b}`]],slips:[s(L+a,'only one amount was added back','Two amounts were given away. Add them both back.')]});
   }
   const a=m.r.int(10,90)*10,L=m.r.int(15,45)*100+m.r.int(1,9)*10+m.r.int(0,1)*5;
   return m.ask({ask,answer:L+a,context:[`${N} had some ${thing}.`,`After ${ing} ${a} ${thing}, ${N} had ${L} ${thing} left.`],clue:'Some were taken away. To go back to the start, put the same amount back.',start:`${N} has ${L} left. Add the ${a} that went.`,
    steps:[['Going back to the start means doing the opposite of taking away.',`${L} left, ${a} taken away`],['Add back the amount that was taken away.',`${L} + ${a} = ${L+a}`]],slips:[s(L-a,'the amount was taken away again','Take-away gave the amount left. To find the start, add it back.')]});
  }},
 {id:'p3-spend-and-multiple',family:'new:spend-and-multiple',from:[52356],title:'Money spent on two things, one a multiple of the other',objective:'Find the cost of the second thing from a multiple, add the two costs, and take the total away from the money at first.',skillIds:[MONEY,MD3],
  make:m=>{
   const v=m.variant(2),N=m.r.pick(NAMES),k=m.r.pick([2,3,4]),[x,y]=m.r.pick([['transport','food'],['books','toys'],['clothes','shoes']]);
   const {a,S}=m.until(()=>({a:m.r.int(4,40)*10,S:m.r.int(10,50)*100}),t=>t.a*(1+k)<t.S-300),b=a*k,left=S-a-b,ml=timesWord(k);
   const context=[`${N} had $${S}.`,`${N} spent $${a} on ${x} and ${ml} as much on ${y}.`];
   const steps:[string,string][]=[[`Find the money spent on ${y}.`,`${k} × ${a} = ${b}`],['Add the two amounts spent.',`${a} + ${b} = ${a+b}`],['Take that away from the money at first.',`${S} − ${a+b} = ${left}`]];
   const clue=`Find how much was spent on ${y}. Then find the total spent.`,start=`The money spent on ${y} is ${ml} $${a}.`;
   if(v===1)return m.pair({ask:`(a) How much did ${N} spend on ${y}? (b) How much money did ${N} have left?`,context,clue,start,steps:[steps[0],steps[1],steps[2]]},[b,left],[`(a) ${y} ($)`,'(b) Left ($)']);
   return m.ask({ask:`How much money did ${N} have left?`,answer:left,unit:'dollars',context,clue,start,steps,slips:[s(S-a,'only the first amount was taken away',`${N} also spent money on ${y}.`),s(a+b,'the total spent was given','That is the money spent. Take it away from the money at first.')]});
  }},
 {id:'p3-pack-the-rest',family:'new:pack-the-rest',from:[16282],title:'Give some away, then pack the rest',objective:'Subtract the amount given away, then divide what is left into packets of equal size.',skillIds:[AS,MD4,MD2],
  make:m=>{
   const v=m.variant(2),N=m.r.pick(NAMES),thing=m.r.pick(['marbles','beads','buttons','stickers']),S=m.r.int(3,9),G=m.r.int(2,6)*5,p=m.r.int(20,100),r=v?m.r.int(1,S-1):0,rest=p*S+r,T=rest+G;
   const context=[`${N} had ${T} ${thing}.`,`${N} gave away ${G} ${thing}.`,`${N} packed the rest of the ${thing} into packets of ${S}.`];
   const clue='Take away what was given. Then divide what is left into groups.',start=`Find how many ${thing} ${N} had after giving ${G} away.`;
   const steps:[string,string][]=[['Find how many were left to pack.',`${T} − ${G} = ${rest}`],[`Divide by ${S}.`,v?`${rest} ÷ ${S} = ${p} remainder ${r}`:`${rest} ÷ ${S} = ${p}`]];
   if(v)return m.pair({ask:`(a) How many full packets did ${N} make? (b) How many ${thing} were left over?`,context,clue,start,steps},[p,r],['(a) Full packets','(b) Left over']);
   return m.ask({ask:`How many packets did ${N} make?`,answer:p,context,clue,start,steps,slips:[s(Math.floor(T/S),'the ones given away were not taken away first',`Take away the ${G} given away before packing.`)]});
  }},
 {id:'p3-units-after-subtract',family:'new:units-after-subtract',from:[16292],title:'Take away a group, then share by times as many',objective:'Subtract to find the rest of a group, then use units to split it into two parts where one is a multiple of the other.',skillIds:[AS,MD4],
  make:m=>{
   const k=m.r.pick([2,3,4,5]),event=m.r.pick(['football match','concert','school fair','swimming gala']),{g,A}=m.until(()=>({g:m.r.int(60,420),A:m.r.int(8,22)*100+m.r.int(0,9)*10}),t=>t.g*(k+1)+t.A<=9900),C=g*(k+1),T=A+C,kw=k===2?'twice as many':`${k} times as many`;
   return m.pair({ask:'(a) How many children were there? (b) How many girls were there?',context:[`There were ${T} people at a ${event}.`,`${A} of them were adults.`,'The rest were children.',`Among the children, there were ${kw} boys as girls.`],
    clue:'The adults are not children. Take them away first. Then show boys and girls as units.',start:`Take ${A} away from ${T}. Draw 1 unit for the girls and ${k} units for the boys.`,
    steps:[['(a) Take away the adults.',`${T} − ${A} = ${C}`],[`(b) Girls are 1 unit and boys are ${k} units, so there are ${k+1} units.`,`${k} + 1 = ${k+1} units`],['One unit is the number of girls.',`${C} ÷ ${k+1} = ${g}`]]},[C,g],['(a) Children','(b) Girls']);
  }},
 {id:'p3-more-than-then-change',family:'new:more-than-then-change',from:[11166,110169],title:'Find one amount from a comparison, then change it',objective:'Use a more-than or fewer-than comparison to find another amount, then use it in a second step.',skillIds:[AS],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),thing=m.r.pick(['marbles','stamps','cards','stickers']);
   if(v===2){
    const d=m.r.int(3,12),given=m.r.int(18,45),bigGiven=m.r.int(0,1)===0,boys=bigGiven?given:given+d,girls=boys-d,phrase=m.r.int(0,1)?`There are ${d} more boys than girls in a class.`:`There are ${d} fewer girls than boys in a class.`;
    return m.ask({ask:'How many pupils are there in the class?',answer:boys+girls,unit:'pupils',context:[phrase,`There are ${bigGiven?boys:girls} ${bigGiven?'boys':'girls'}.`],clue:'First find the number of the other group using the comparison. Then add the two groups.',start:`Say whether the number of ${bigGiven?'girls':'boys'} is ${bigGiven?'less':'more'} than the number you know.`,
     steps:[[`Find the number of ${bigGiven?'girls':'boys'}.`,bigGiven?`${boys} − ${d} = ${girls}`:`${girls} + ${d} = ${boys}`],['Add the boys and girls.',`${boys} + ${girls} = ${boys+girls}`]],slips:[s(bigGiven?girls:boys,'only the other group was found','That is one group. Add both groups.')]});
   }
   const more=v===0,J=m.r.int(10,40)*100,d=m.r.int(10,90)*10,b=m.r.int(10,90)*10,B0=more?J-d:J+d,end=B0+b;
   return m.pair({ask:`(a) How many ${thing} did ${B} have at first? (b) How many ${thing} did ${B} have in the end?`,context:[`${A} had ${J} ${thing}.`,`${A} had ${d} ${more?'more':'fewer'} ${thing} than ${B}.`,`Later, ${B} bought ${b} more ${thing}.`],
    clue:more?`${A} has more, so ${B} has fewer. Take the difference away.`:`${A} has fewer, so ${B} has more. Add the difference.`,start:`Find who has more ${thing}. Then use ${d} to find ${B}'s number.`,
    steps:[[`(a) ${more?`${A} has ${d} more, so take ${d} away.`:`${A} has ${d} fewer, so add ${d}.`}`,more?`${J} − ${d} = ${B0}`:`${J} + ${d} = ${B0}`],[`(b) Add the ${thing} that ${B} bought.`,`${B0} + ${b} = ${end}`]]},[B0,end],['(a) At first','(b) In the end']);
  }},
 {id:'p3-odd-even-from-digits',family:'new:odd-even-from-digits',from:[113713],title:'Smallest or greatest odd or even number from digits',objective:'Make the smallest or greatest odd or even number from four given digits, using each one once.',skillIds:[WN1,WN3],
  make:m=>{
   const v=m.variant(3),small=m.r.pick([true,false]),odd=m.r.pick([true,false]);
   const perms=(a:number[]):number[][]=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
   const {ds,first,ok}=m.until(()=>{const ds=m.r.shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,4).sort((p,q)=>p-q),first=m.r.pick(ds.filter(x=>x>0));
    const all=perms(ds).filter(p=>p[0]!==0).map(p=>Number(p.join(''))),ok=all.filter(n=>n%2===(odd?1:0)&&(v<2||Math.floor(n/1000)===first));return {ds,first,ok};},t=>t.ds.some(x=>x%2)&&t.ds.some(x=>x%2===0)&&t.ok.length>1);
   const ans=small?Math.min(...ok):Math.max(...ok);
   const list=`${ds.slice(0,3).join(', ')} and ${ds[3]}`,kind=`${small?'smallest':'greatest'} ${odd?'odd':'even'} number`,cands=ds.filter(x=>x%2===(odd?1:0));
   const eachBest=cands.map(c=>{const nn=ok.filter(n=>n%10===c);return nn.length?`${c} → ${small?Math.min(...nn):Math.max(...nn)}`:`${c} → none`;});
   return m.ask({ask:'What number am I?',answer:ans,context:['I am a 4-digit number.',`I am made with the digits ${list}. Each digit is used once.`,`I am the ${kind} that can be made this way.`,...(v===2?[`I am between ${first*1000} and ${(first+1)*1000}.`]:[])],
    clue:`${odd?'An odd':'An even'} number ends in ${odd?'an odd':'an even'} digit. Choose the ones digit first.`,start:`Which of the digits ${list} can be the ones digit?`,
    steps:[[`Only ${odd?'an odd':'an even'} digit can be in the ones place. Find the best number for each.`,eachBest.join('; ')],[`Choose the ${small?'smallest':'greatest'}.`,String(ans)]]});
  }},
 {id:'p3-distance-table',family:'new:distance-table',from:[14467],title:'Read a table of distances in km and m',objective:'Add or compare distances written in kilometres and metres that are shown in a table.',skillIds:[M2,AS],
  make:m=>{
   const v=m.variant(2),[P,Q]=two(m.r),days=m.r.pick([['Monday','Tuesday'],['Wednesday','Thursday'],['Saturday','Sunday']]),cell=()=>m.r.int(1,3)*1000+m.r.int(0,19)*50;
   const d=m.until(()=>[[cell(),cell()],[cell(),cell()]],x=>x[0][0]!==x[1][0]&&x[0][1]!==x[1][1]),txt=kmm;
   const pic=table('Distance walked',['',...days],[[P,txt(d[0][0]),txt(d[0][1])],[Q,txt(d[1][0]),txt(d[1][1])]]);
   if(v===0){
    const who=m.r.int(0,1),tot=d[who][0]+d[who][1],W=who?Q:P;
    return m.pair({ask:`How far did ${W} walk on both days altogether? Give your answer in km and m.`,context:['The table shows how far two children walked on two days.'],picture:pic,clue:'Write both distances in metres. Add them. Then change back to km and m.',start:`Write ${txt(d[who][0])} and ${txt(d[who][1])} in metres.`,
     steps:[['Write the distances in metres.',`${txt(d[who][0])} = ${d[who][0]} m; ${txt(d[who][1])} = ${d[who][1]} m`],['Add.',`${d[who][0]} + ${d[who][1]} = ${tot} m`],['Write in km and m.',`${tot} m = ${kmm(tot)}`]]},[Math.floor(tot/1000),tot%1000],['km','m']);
   }
   const day=m.r.int(0,1),pHi=d[0][day]>d[1][day],hi=pHi?P:Q,lo=pHi?Q:P,H=d[pHi?0:1][day],Lo=d[pHi?1:0][day],diff=H-Lo;
   return m.ask({ask:`How much farther did ${hi} walk than ${lo} on ${days[day]}? Give your answer in metres.`,answer:diff,unit:'m',context:['The table shows how far two children walked on two days.'],picture:pic,clue:'Write both distances in metres. Then take the smaller from the larger.',start:`Find the two distances for ${days[day]}.`,
    steps:[['Write the distances in metres.',`${hi} ${txt(H)} = ${H} m; ${lo} ${txt(Lo)} = ${Lo} m`],['Subtract.',`${H} − ${Lo} = ${diff} m`]]});
  }},
];
export default define(3,PATTERNS);
