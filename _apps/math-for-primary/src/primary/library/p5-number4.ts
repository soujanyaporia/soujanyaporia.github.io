import {define,type Maker,type Pattern} from './define';
import {figure,rect,table,apex,type FigureItem,type Pt} from './figure';
import {NAMES,lcm,num,two,type Slip,type Step} from '../core/kit';

const sl=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const val=(s:string)=>Number(Function(`return (${s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')})`)());
const three=(m:Maker):[string,string,string]=>{const [a,b,c]=m.r.shuffle(NAMES);return [a,b,c];};
const ELDERS=['Mr Tan','Mdm Lim','Mr Kumar','Mrs Chen','Uncle Raj','Aunt Mei'];

const PATTERNS:Pattern[]=[
 /* ---------- read:p5-002 ---------- */
 {id:'p5-n4-model-the-story',family:'read:p5-002',from:[80693,70645],title:'Pick the number sentence that models a story',objective:'Turn each step of a story into an operation, in order and with brackets where needed, and choose the matching number sentence.',skillIds:['P5.S.WN.03'],
  make:m=>{
   const v=m.variant(4);
   type Opt={right:string;wrong:[string,string][];context:string[];ask:string;steps:Step[];start:string};
   const d:Opt=m.until(()=>{
    if(v===0){
     const G=m.r.int(12,40),k=m.r.pick([3,4,6,8]),e=m.r.pick([10,20,30,40]),p=m.r.pick([4,5,6,8,10]),tot=G*k+e;
     return {ok:tot%p===0,o:{right:`(${G} × ${k} + ${e}) ÷ ${p}`,wrong:[[`${G} × (${k} + ${e}) ÷ ${p}`,'That adds the new items to the size of each bag. They are added to the whole total.'],[`${G} × ${k} + ${e} ÷ ${p}`,'Without brackets, only the new items would be shared out. Everything must be shared.'],[`${G} × ${k} ÷ ${p} + ${e}`,'That packs only the first items, then adds the new ones unpacked. Everything is repacked.']] as [string,string][],
      context:[`A shop had ${G} bags of oranges with ${k} oranges in each bag.`,`It then bought ${e} more oranges and packed all the oranges into packets of ${p} oranges each.`],ask:'Which number sentence shows the number of packets?',
      start:`First find how many oranges there are in the ${G} bags. Then deal with the ${e} more.`,steps:[['Find the oranges in the bags, then add the new ones. This must be done first, so it goes in brackets.',`(${G} × ${k} + ${e})`],['Pack all of them into packets, so divide the total by the packet size.',`(${G} × ${k} + ${e}) ÷ ${p}`]] as Step[]}};
    }
    if(v===1){
     const F=m.r.int(3,7),a=m.r.int(12,30),r=m.r.int(3,9),n=F+1,[A]=two(m.r);
     return {ok:true,o:{right:`${a} × ${n} + ${r}`,wrong:[[`${a} × ${F} + ${r}`,`${A} must be counted too. There are ${n} children, not ${F}.`],[`(${a} + ${r}) × ${n}`,'The leftover stickers were not given to each child. Add them once, after the sharing.'],[`${a} × ${n} − ${r}`,'The leftover stickers are part of the packet, so add them. Do not take them away.']] as [string,string][],
      context:[`${A} and ${F} friends shared a packet of stickers.`,`Each child received ${a} stickers. There were ${r} stickers left over.`],ask:'Which number sentence shows the number of stickers in the packet?',
      start:`Count the children first. ${A} is one of them, and there are ${F} friends too.`,steps:[[`Count all the children: ${A} and the friends.`,`1 + ${F} = ${n}`],['The stickers given out are the same number for each child. Then add the leftover.',`${a} × ${n} + ${r}`]] as Step[]}};
    }
    if(v===2){
     const T=m.r.int(20,60)*10,S=m.r.int(3,12)*10,b=m.r.pick([4,5,6,8,10,12]);
     return {ok:(T-S)%b===0,o:{right:`(${T} − ${S}) ÷ ${b}`,wrong:[[`${T} − ${S} ÷ ${b}`,'Without brackets, only the number sold is divided. The subtraction must be done first.'],[`${T} ÷ ${b} − ${S}`,`The ${S} buns that were sold were not in boxes. Take them away before dividing.`],[`(${T} + ${S}) ÷ ${b}`,'Sold buns are taken away, not added.']] as [string,string][],
      context:[`A baker made ${T} buns. ${S} buns were sold.`,`The rest of the buns were packed equally into boxes of ${b} buns.`],ask:'Which number sentence shows the number of boxes?',
      start:'Find the buns that are left to be packed. This step comes first.',steps:[['Take away the buns that were sold. This step comes first, so it goes in brackets.',`(${T} − ${S})`],['Pack the rest into boxes by dividing.',`(${T} − ${S}) ÷ ${b}`]] as Step[]}};
    }
    const P=m.r.int(6,20),Q=m.r.pick([6,8,10,12]),R=m.r.pick([6,10,14,18,20]),n=m.r.pick([4,5,6,8]);
    return {ok:(P*Q-R)%n===0&&P*Q>R+10,o:{right:`(${P} × ${Q} − ${R}) ÷ ${n}`,wrong:[[`${P} × (${Q} − ${R}) ÷ ${n}`,'The pens given away came out of all the pens, not out of the size of one packet.'],[`${P} × ${Q} − ${R} ÷ ${n}`,'Without brackets, only the pens given away are shared. The pens that are left are shared.'],[`(${P} × ${Q} − ${R}) × ${n}`,'Sharing equally means dividing, not multiplying.']] as [string,string][],
     context:[`A shop had ${P} packets with ${Q} pens in each packet.`,`${R} pens were given away. The rest were shared equally among ${n} pupils.`],ask:'Which number sentence shows how many pens each pupil got?',
     start:'Find all the pens first, then take away the ones given away. Only then share.',steps:[['Find all the pens, then take away those given away. This must be done first.',`(${P} × ${Q} − ${R})`],['Share the rest equally among the pupils.',`(${P} × ${Q} − ${R}) ÷ ${n}`]] as Step[]}};
   },x=>x.ok&&x.o.wrong.every(w=>val(w[0])!==val(x.o.right))).o;
   return m.choose({ask:d.ask,answer:d.right,context:[...d.context,'Do not work out the answer.'],clue:'Write each step of the story as an operation, in the same order. Put a step in brackets if it has to be done before the next one.',start:d.start,steps:d.steps,
    slips:d.wrong.map(w=>sl(w[0],'a step was put in the wrong place',w[1]))},d.wrong.map(w=>w[0]),4);
  }},

 /* ---------- read:p5-003 ---------- */
 {id:'p5-n4-ages-total-then-multiple',family:'read:p5-003',from:[70659,29648],title:'Ages from a total now and a multiple at another time',objective:'Move the total of two ages to the time when one age is a multiple of the other, split it into units, then move back.',skillIds:['P3.S.AS.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),O=m.r.pick(ELDERS),Y=m.r.pick(NAMES);
   const d=m.until(()=>({k:m.r.pick([3,4,5,6]),y:m.r.int(3,10),B:m.r.int(3,14),z:m.r.int(2,12)}),x=>{
    const youngNow=v===0?x.B+x.y:x.B-x.y,olderNow=v===0?x.k*x.B+x.y:x.k*x.B-x.y;
    return youngNow>=3&&olderNow<=70&&x.k*x.B<=80&&(v!==2||(x.z!==x.y&&olderNow+x.z<=85));});
   const {k,y,B,z}=d,past=v===0,sign=past?1:-1,T=(k+1)*B+sign*2*y,youngNow=B+sign*y,olderNow=k*B+sign*y;
   const answer=v===0?olderNow:v===1?youngNow:olderNow+z;
   const then=T-sign*2*y;
   const slips:Slip[]=[];
   const lazy=then!==T&&T%(k+1)===0?(T/(k+1))*(v===1?1:k):0;
   if(lazy&&lazy!==answer)slips.push(sl(lazy,'the years were not added or taken away for both people','The total changes by the years for each person, so for both of them. Shift the total first.'));
   const ctx=past?[`${y} years ago, ${O} was ${k} times as old as ${Y}.`,`Their total age now is ${T} years.`]:[`In ${y} years’ time, ${O} will be ${k} times as old as ${Y}.`,`Their total age now is ${T} years.`];
   const ask=v===0?`How old is ${O} now?`:v===1?`How old is ${Y} now?`:`How old will ${O} be in ${z} years’ time?`;
   const steps:Step[]=[[past?`Both people were ${y} years younger then, so the total was ${y} × 2 years less.`:`In ${y} years each person is ${y} years older, so the total then is ${y} × 2 years more.`,`${T} ${past?'−':'+'} ${2*y} = ${then}`],
    [`At that time ${Y} is 1 unit and ${O} is ${k} units, so together they are ${k+1} units.`,`${then} ÷ ${k+1} = ${B}`],
    [`So ${Y} was ${B} years old then and ${O} was ${k} × ${B} = ${k*B} years old.`,`1 unit = ${B}, ${k} units = ${k*B}`]];
   if(v===0)steps.push([`${O} is ${y} years older now.`,`${k*B} + ${y} = ${olderNow}`]);
   else if(v===1)steps.push([`${Y} is ${y} years younger now.`,`${B} − ${y} = ${youngNow}`]);
   else{steps.push([`${O} is ${y} years younger now.`,`${k*B} − ${y} = ${olderNow}`]);steps.push([`Add the ${z} years.`,`${olderNow} + ${z} = ${olderNow+z}`]);}
   return m.ask({ask,answer,unit:'years',context:ctx,clue:'Everyone ages by the same number of years. Move the total to the time when one age is a multiple of the other, then split it into units.',
    start:`The total changes by ${y} years for each of the two people. Find the total ${past?`${y} years ago`:`${y} years from now`}.`,steps,slips});
  }},

 /* ---------- read:p5-018 ---------- */
 {id:'p5-n4-ages-two-multiples',family:'read:p5-018',from:[107117,109440],title:'Ages from two multiples at two times',objective:'Use the age gap, which never changes, to compare two different multiples at two different times.',skillIds:['P3.S.AS.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),frac=m.r.chance(.5),[U,Y]=[m.r.pick(ELDERS),m.r.pick(NAMES)];
   const d=m.until(()=>{const p=m.r.int(3,8),q=m.r.int(2,p-1),L=lcm(p-1,q-1),s=m.r.int(1,6),g=L*s,y0=g/(p-1),t=g/(q-1)-y0;return {p,q,L,s,g,y0,t,z:m.r.int(2,10)};},
    x=>x.y0>=3&&x.y0<=16&&x.y0+x.g<=70&&x.g>=20&&x.g<=45&&x.t>=2&&x.t<=15&&x.t+x.y0<=30&&(v!==2||x.z!==x.t));
   const {p,q,L,s,g,y0,t,z}=d,older=y0+g,pn=L/(p-1),pl=L/(q-1);
   const ctx=frac?[`${Y}’s age now is 1/${p} of ${U}’s age.`,`In ${t} years’ time, ${Y}’s age will be 1/${q} of ${U}’s age.`]:[`${U} is ${p} times as old as ${Y} now.`,`In ${t} years’ time, ${U} will be ${q} times as old as ${Y}.`];
   const answer=v===0?y0:v===1?older:older+z;
   const ask=v===0?`How old is ${Y} now?`:v===1?`How old is ${U} now?`:`How old will ${U} be in ${z} years’ time?`;
   const steps:Step[]=[[`Now ${Y} is 1 unit and ${U} is ${p} units, so the gap is ${p-1} units. In ${t} years the gap is ${q-1} units.`,`${p} − 1 = ${p-1}, ${q} − 1 = ${q-1}`],
    [`The gap never changes. Make both gaps ${L} equal parts.`,`now: ${L} ÷ ${p-1} = ${pn} parts for ${Y}; later: ${L} ÷ ${q-1} = ${pl} parts for ${Y}`],
    [`${Y} gains ${pl-pn} parts in ${t} years.`,`${pl} − ${pn} = ${pl-pn} parts = ${t} years`],
    [`Find 1 part.`,`${t} ÷ ${pl-pn} = ${s}`],
    [`${Y} now has ${pn} parts and ${U} has ${pn+L} parts.`,`${Y}: ${pn} × ${s} = ${y0}; ${U}: ${pn+L} × ${s} = ${older}`]];
   if(v===2)steps.push([`Add the ${z} years to ${U}’s age now.`,`${older} + ${z} = ${older+z}`]);
   return m.ask({ask,answer,unit:'years',context:ctx,clue:'The difference between two ages never changes. Write the gap in units for each time, then make the gaps the same size.',
    start:`Write the gap in units for now and for ${t} years later. Then find a number of equal parts that works for both gaps.`,steps,
    slips:[sl(older,'the answer asked for was mixed up','That is the older age now. Check which age and which time the question asks for.'),sl(y0+t,`the ${t} years were added to the wrong age`,'That is the younger age after the years have passed. Check which time the question asks for.')].filter(x=>x.value!==answer)});
  }},

 /* ---------- read:p5-004 ---------- */
 {id:'p5-n4-three-amounts-pair-totals',family:'read:p5-004',from:[10661,95823],title:'Three amounts from pair totals',objective:'Use the totals of pairs, or a pair total and a grand total, to find one of three amounts.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(3),[A,B,C]=three(m);
   const d=m.until(()=>({a:m.r.int(8,60),b:m.r.int(8,60),c:m.r.int(8,60)}),x=>x.a!==x.b&&x.b!==x.c&&x.a!==x.c&&x.a+x.b+x.c<=190);
   const {a,b,c}=d,T=a+b+c;
   if(v===2){
    const item=m.r.pick(['seashells','stickers','marbles','stamps']),who=m.r.int(0,2);
    const names=[A,B,C],amt=[a,b,c],X=names[who],ex=(i:number)=>T-amt[i];
    const others=[0,1,2].filter(i=>i!==who);
    return m.ask({ask:`How many ${item} did ${X} collect?`,answer:amt[who],unit:item,
     context:[`${A}, ${B} and ${C} collected ${T} ${item} altogether.`,`${ex(others[0])} of the ${item} were not collected by ${names[others[0]]}.`,`${ex(others[1])} of the ${item} were not collected by ${names[others[1]]}.`],
     clue:'“Not collected by one person” means the other two people together. Use the total to find the missing person.',start:`${ex(others[0])} ${item} were collected by the two people who are not ${names[others[0]]}. Use the total to find what ${names[others[0]]} collected.`,
     steps:[[`Take the amount that was not collected by ${names[others[0]]} away from the total.`,`${T} − ${ex(others[0])} = ${amt[others[0]]}`],[`Take the amount that was not collected by ${names[others[1]]} away from the total.`,`${T} − ${ex(others[1])} = ${amt[others[1]]}`],[`Take both away from the total to find ${X}.`,`${T} − ${amt[others[0]]} − ${amt[others[1]]} = ${amt[who]}`]],
     slips:[sl(ex(others[0]),'a “not collected by” amount was taken as the answer',`That is what ${names[others[0]]} did not collect. Find what ${X} collected.`)]});
   }
   const money=m.r.chance(.4),item=m.r.pick(['marbles','stickers','coins','cards']);
   const fmt=(n:number)=>money?`$${n}`:`${n}`,thing=money?'':` ${item}`;
   const sent=(P:string,Q:string,n:number)=>`${P} and ${Q} have ${fmt(n)}${thing} altogether.`;
   const ctx=[sent(A,B,a+b),sent(A,C,a+c),sent(B,C,b+c)];
   if(v===1)return m.ask({ask:money?'How much money do the three children have altogether?':`How many ${item} do the three children have altogether?`,answer:T,unit:money?'dollars':item,context:ctx,
    clue:'Each child is counted in two of the three totals. Add the three totals, then halve.',start:`Add ${a+b}, ${a+c} and ${b+c}. Each child has been counted twice.`,
    steps:[['Add the three pair totals. Each child is counted twice.',`${a+b} + ${a+c} + ${b+c} = ${2*T}`],['Halve to count each child once.',`${2*T} ÷ 2 = ${T}`]],
    slips:[sl(2*T,'the sum of the pair totals was not halved','Each child was counted twice. Halve the sum.')]});
   const who=m.r.int(0,2),names=[A,B,C],amt=[a,b,c],pair=(i:number)=>T-amt[i];
   const stepPair:Step[]=[['Add the three pair totals. Each child is counted twice.',`${a+b} + ${a+c} + ${b+c} = ${2*T}`],['Halve to find the total of all three children.',`${2*T} ÷ 2 = ${T}`],
    [`The two other children together have ${fmt(pair(who))}${thing}. Take that from the total to find ${names[who]}.`,`${T} − ${pair(who)} = ${amt[who]}`]];
   return m.ask({ask:money?`How much money does ${names[who]} have?`:`How many ${item} does ${names[who]} have?`,answer:amt[who],unit:money?'dollars':item,context:ctx,
    clue:'Add all three pair totals and halve to get the total of all three. Then take away the pair that does not include the child you want.',start:`Add the three pair totals: ${a+b}, ${a+c} and ${b+c}. What does that sum count for each child?`,steps:stepPair,
    slips:[sl(2*T-pair(who),'the pair totals were not halved','The sum of the three pair totals counts every child twice. Halve it first.')]});
  }},

 /* ---------- read:p5-006 ---------- */
 {id:'p5-n4-undo-gifts-that-multiply',family:'read:p5-006',from:[72348,109116],title:'Work back through gifts that double or triple the receiver',objective:'Start from the equal amounts at the end and undo each gift, finding what the receiver had before it multiplied.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const [X,Y,Z]=three(m),it=m.r.pick(['marbles','stickers','erasers','coins']);
   const d=m.until(()=>({E:m.r.int(2,20)*6,f1:m.r.pick([2,2,3]),f2:m.r.pick([2,2,3])}),x=>{const g2=x.E-x.E/x.f2;return (x.E+g2)%x.f1===0&&x.E*3<=300&&x.E>=18;});
   const {E,f1,f2}=d,g2=E-E/f2,Yb=E+g2,Y0=Yb/f1,g1=Yb-Y0,X0=E+g1,Z0=E/f2,T=3*E,who=m.variant(3);
   const word=(f:number,n:string)=>f===2?`the number of ${n}’s ${it} doubled`:`the number of ${n}’s ${it} became 3 times as many`;
   const names=[X,Y,Z],start=[X0,Y0,Z0];
   return m.ask({ask:`How many ${it} did ${names[who]} have at first?`,answer:start[who],unit:it,
    context:[`${X}, ${Y} and ${Z} had ${T} ${it} altogether.`,`${X} gave some ${it} to ${Y}, and ${word(f1,Y)}.`,`${Y} then gave some ${it} to ${Z}, and ${word(f2,Z)}.`,`In the end, the three children had the same number of ${it}.`],
    clue:'Work backwards from the end. Undo the last gift first: the receiver had less before it, and the giver had more.',start:`Find how many ${it} each child had in the end: ${T} ÷ 3. Then undo ${Y}’s gift to ${Z}.`,
    steps:[['Each child has the same number in the end.',`${T} ÷ 3 = ${E}`],[`${Z}’s ${it} ${f2===2?'doubled':'became 3 times as many'}, so ${Z} had one ${f2===2?'half':'third'} before ${Y}’s gift. That was ${Z}’s amount at first.`,`${E} ÷ ${f2} = ${Z0}`],
     [`${Y} gave away the rest of what ${Z} now has, so ${Y} gave this many. Add it back to ${Y}’s ${E}.`,`${E} − ${Z0} = ${g2}; ${E} + ${g2} = ${Yb}`],
     [`That was ${Y}’s amount after ${X}’s gift. Before it, ${Y} had one ${f1===2?'half':'third'} of it.`,`${Yb} ÷ ${f1} = ${Y0}`],
     [`${X} gave ${Y} the difference. Add it back to ${X}’s ${E}.`,`${Yb} − ${Y0} = ${g1}; ${E} + ${g1} = ${X0}`]].slice(0,who===2?2:who===1?4:5) as Step[],
    slips:[sl(E,'the amount in the end was given','That is what each child had in the end. Undo the gifts to find the amount at first.'),sl(Yb,`the amount before ${Y}’s last gift was given`,`That is what ${Y} had before giving to ${Z}. Undo ${X}’s gift as well.`)].filter(x=>x.value!==start[who])});
  }},

 /* ---------- read:p5-012 ---------- */
 {id:'p5-n4-equal-after-different-changes',family:'read:p5-012',from:[110457,75866],title:'Equal amounts after a different change to each part',objective:'Work backwards from the equal final amounts, undoing a different change for each part, to find what each part had at first.',skillIds:['P4.S.MD.03','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(2),it=m.r.pick(['counters','marbles','coins','stamps']),n=v?3:4,kinds=m.r.shuffle(['add','take','half','double','triple']).slice(0,n);
   // The total in the end must differ from the total at first, or part (b) could be copied from the question.
   const first=(x:{E:number,a:number,s:number})=>kinds.map(k=>k==='add'?x.E-x.a:k==='take'?x.E+x.s:k==='half'?2*x.E:k==='double'?x.E/2:x.E/3).reduce((p,c)=>p+c,0);
   const d=m.until(()=>({E:m.r.int(3,12)*6,a:m.r.int(4,30),s:m.r.int(4,40)}),x=>x.a<x.E&&first(x)!==n*x.E);
   const {E,a,s}=d,L=['A','B','C','D'].slice(0,n);
   const starts=kinds.map(k=>k==='add'?E-a:k==='take'?E+s:k==='half'?2*E:k==='double'?E/2:E/3),T=starts.reduce((p,c)=>p+c,0);
   const sentence=(k:string,l:string)=>k==='add'?`${a} ${it} were put into Bag ${l}.`:k==='take'?`${s} ${it} were taken out of Bag ${l}.`:k==='half'?`Half of the ${it} in Bag ${l} were given away.`:k==='double'?`The number of ${it} in Bag ${l} was doubled.`:`The number of ${it} in Bag ${l} was tripled.`;
   const idx=[0,1,2,3].slice(0,n);
   const P=m.r.pick(idx);
   const pairs=idx.flatMap(i=>idx.filter(j=>starts[i]>starts[j]).map(j=>[i,j]));
   const [Q,R]=m.r.pick(pairs);
   const second=v===0?starts[Q]-starts[R]:3*E;
   const askB=v===0?`(b) How many more ${it} were in Bag ${L[Q]} than in Bag ${L[R]} at first?`:`(b) How many ${it} were there in the three bags in the end?`;
   const u=E/6,coef=kinds.map(k=>k==='add'||k==='take'?6:k==='half'?12:k==='double'?3:2),C=coef.reduce((p,c)=>p+c,0),N=kinds.reduce((p,k)=>p+(k==='add'?-a:k==='take'?s:0),0);
   const inUnits=(k:string,i:number)=>k==='add'?`6 units − ${a}`:k==='take'?`6 units + ${s}`:`${coef[i]} units`;
   const why=(k:string,l:string)=>k==='add'?`Bag ${l}: ${a} were put in, so at first it had ${a} fewer.`:k==='take'?`Bag ${l}: ${s} were taken out, so at first it had ${s} more.`:k==='half'?`Bag ${l}: half were given away, so at first it had double.`:k==='double'?`Bag ${l}: the amount was doubled, so at first it had half.`:`Bag ${l}: the amount was tripled, so at first it had one third.`;
   const steps:Step[]=[['In the end each bag has the same number. Call it 6 units, because 6 can be halved and divided by 3 without leaving parts.','End: 6 units in each bag'],
    ...L.map((l,i)=>[why(kinds[i],l),inUnits(kinds[i],i)] as Step),
    ['Add the bags at first. This is the total at first.',`${C} units${N>0?` + ${N}`:N<0?` − ${-N}`:''} = ${T}`],
    ['Find the value of the units.',`${T} ${N>=0?'−':'+'} ${Math.abs(N)} = ${T-N}; ${T-N} ÷ ${C} = ${u} (1 unit)`],
    ['Find each bag at first.',L.map((l,i)=>`Bag ${l}: ${starts[i]}`).join('; ')],
    v===0?[`(a) is the amount in Bag ${L[P]}. For (b) take the smaller from the larger.`,`${starts[Q]} − ${starts[R]} = ${second}`]:[`(a) is the amount in Bag ${L[P]}. For (b) each of the 3 bags has 6 units = ${E} in the end.`,`3 × ${E} = ${second}`]];
   return m.pair({ask:`(a) How many ${it} were in Bag ${L[P]} at first? ${askB}`,
    context:[`There were ${T} ${it} in Bags ${L.slice(0,-1).join(', ')} and ${L[n-1]} at first.`,...L.map((l,i)=>sentence(kinds[i],l)),`In the end, every bag had the same number of ${it}.`],
    clue:'The bags end up equal, so start from one equal share. Undo what happened to each bag, one bag at a time.',start:'Write the equal amount as a number you do not know yet. For each bag, undo its change. Then use the total at first to find the number.',steps},[starts[P],second],['(a) At first (Bag '+L[P]+')',v===0?`(b) How many more in Bag ${L[Q]}`:'(b) Total in the end']);
  }},

 /* ---------- read:p5-019 ---------- */
 {id:'p5-n4-pinwheel-square',family:'read:p5-019',from:[112888,104820],title:'Big square from four right-angled triangles and a small square',objective:'Add the areas of four identical right-angled triangles to the small square in the middle to find the area of the big square, or work backwards.',skillIds:['P5.S.AREA.03','P5.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   const d=m.until(()=>{const a=m.r.int(8,24),b=m.r.int(4,a-2);return {a,b};},x=>x.a-x.b>=2&&x.a<=2.6*x.b&&(v!==2||(x.a*x.b)%2===0));
   const {a,b}=d,s=a+b,W:Pt[]=[[a,0],[s,a],[b,s],[0,b]],al=Math.atan2(b,a)*180/Math.PI,Rr=W.map((p,i)=>apex(p,W[(i+1)%4],al,90-al));
   const big=a*a+b*b,small=(a-b)*(a-b),area=a*b/2;
   const items:FigureItem[]=[{k:'poly',p:W,fill:'none'},...W.map((p,i)=>({k:'poly' as const,p:[p,W[(i+1)%4],Rr[i]],fill:'a' as const})),{k:'poly',p:[Rr[3],Rr[2],Rr[1],Rr[0]],fill:'shade'}];
   if(v<2)items.push({k:'side',a:W[0],b:Rr[0],t:`${a} cm`,flip:true},{k:'side',a:Rr[0],b:W[1],t:`${b} cm`,flip:true},{k:'angle',at:Rr[0],a:W[0],b:W[1],right:true});
   const label=v<2?`A big square made of four identical right-angled triangles around a small square in the middle. The two shorter sides of one triangle, which make the right angle, are marked ${a} cm and ${b} cm.`:'A big square made of four identical right-angled triangles around a small square in the middle.';
   const pic=figure(label,items);
   const ctx=v===0?['The big square is made of 4 identical right-angled triangles and a small square.',`For each triangle, the two shorter sides are ${a} cm and ${b} cm.`]:v===1?['The big square is made of 4 identical right-angled triangles and a small square.',`For each triangle, the two shorter sides are ${a} cm and ${b} cm.`,`The area of the big square is ${big} cm².`]:['The big square is made of 4 identical right-angled triangles and a small square.',`The area of the big square is ${big} cm². The area of the small square is ${small} cm².`];
   if(v===0)return m.ask({ask:'Find the area of the big square.',answer:big,unit:'cm²',context:ctx,picture:pic,
    clue:'The big square is the four triangles and the small square put together. The small square’s side is the difference of the two shorter sides.',start:`Find the area of one triangle using its two shorter sides, ${a} cm and ${b} cm.`,
    steps:[['Find the area of one triangle.',`1/2 × ${a} × ${b} = ${num(area)} cm²`],['Find the area of the 4 triangles.',`4 × ${num(area)} = ${num(4*area)} cm²`],['The side of the small square is the difference of the two shorter sides.',`${a} − ${b} = ${a-b} cm`],['Find its area.',`${a-b} × ${a-b} = ${small} cm²`],['Add the triangles and the small square.',`${num(4*area)} + ${small} = ${big} cm²`]],
    slips:[sl(4*area,'only the four triangles were added','Add the small square in the middle as well.'),sl(4*area*2+small,'the area of a triangle was not halved','Each triangle is half of a rectangle, so halve a × b.')]});
   if(v===1)return m.ask({ask:'Find the area of the small square.',answer:small,unit:'cm²',context:ctx,picture:pic,
    clue:'The big square is the four triangles and the small square put together, so take the triangles away.',start:`Find the area of one triangle using its two shorter sides, ${a} cm and ${b} cm.`,
    steps:[['Find the area of one triangle.',`1/2 × ${a} × ${b} = ${num(area)} cm²`],['Find the area of the 4 triangles.',`4 × ${num(area)} = ${num(4*area)} cm²`],['Take them away from the big square.',`${big} − ${num(4*area)} = ${small} cm²`]],
    slips:[sl(4*area,'the area of the four triangles was given','That is the area of the four triangles. The small square is what is left of the big square.')]});
   return m.ask({ask:'Find the area of one triangle.',answer:area,unit:'cm²',context:ctx,picture:pic,
    clue:'The four triangles together are the big square without the small square.',start:`Take ${small} cm² away from ${big} cm² first.`,
    steps:[['Find the area of the 4 triangles together.',`${big} − ${small} = ${big-small} cm²`],['The triangles are identical, so divide by 4.',`${big-small} ÷ 4 = ${num(area)} cm²`]],
    slips:[sl(big-small,'the area was not divided by 4','That is all four triangles together. Divide by 4.')]});
  }},

 /* ---------- read:p5-025 ---------- */
 {id:'p5-n4-handshakes',family:'read:p5-025',from:[109106,105069],title:'Handshakes when everyone greets everyone once',objective:'Count the handshakes, or the people, when each person shakes hands once with every other person.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(3),n=m.r.int(7,16),tot=n*(n-1)/2;
   if(v===0){const [A]=two(m.r);return m.ask({ask:'How many handshakes were there altogether?',answer:tot,unit:'handshakes',context:[`${n} people met at a party. ${A} was one of them.`,'Each person shook hands once with every other person.'],
    clue:'Each handshake joins two people. Count what one person does, then remember that every handshake has been counted twice.',start:`One person shakes hands with ${n-1} others. If all ${n} people did that, how many would be counted?`,
    steps:[['Each person shakes hands with all the others.',`${n} × ${n-1} = ${n*(n-1)}`],['Each handshake was counted twice, once by each person.',`${n*(n-1)} ÷ 2 = ${tot}`]],slips:[sl(n*(n-1),'the handshakes were counted twice','Each handshake was counted by both people. Halve your answer.')]});}
   if(v===1){const k=m.r.int(6,14),t=k*(k-1)/2;return m.ask({ask:'How many people were at the party?',answer:k,unit:'people',context:['At a party, each person shook hands once with every other person.',`There were ${t} handshakes altogether.`],
    clue:'If there were n people, there were n × (n − 1) ÷ 2 handshakes. So n × (n − 1) is double the handshakes. Find two numbers next to each other with that product.',start:`Double ${t} to get the number of counts when everyone counts their own handshakes.`,
    steps:[['Count each handshake twice, once for each person.',`${t} × 2 = ${2*t}`],['Find two numbers next to each other that multiply to this. One is the number of people, and the other is one less.',`${k} × ${k-1} = ${2*t}`],['So the number of people is the larger number.',`${k}`]],slips:[sl(k-1,'the smaller number was given','The smaller number is one less than the number of people.'),sl(t,'the number of handshakes was given','That is the number of handshakes. The question asks for the number of people.')]});}
   const k=m.r.int(4,12);
   return m.ask({ask:'How many handshakes were there altogether?',answer:k*(k+1)/2,unit:'handshakes',context:[`${k} children met in a classroom. Each child shook hands once with every other child.`,'Then one more child arrived late and shook hands once with each of the children who were already there.'],
    clue:'First find the handshakes of the first group. Then count the new handshakes of the late child.',start:`Count the handshakes of the first ${k} children. Then add the new ones.`,
    steps:[['Handshakes among the first children: each shakes hands with the others, and each handshake is counted twice.',`${k} × ${k-1} ÷ 2 = ${k*(k-1)/2}`],['The late child shakes hands with each child already there.',`${k} handshakes`],['Add them.',`${k*(k-1)/2} + ${k} = ${k*(k+1)/2}`]],slips:[sl(k*(k-1)/2,'the handshakes of the late child were left out','Count the handshakes of the child who arrived late too.')]});
  }},

 /* ---------- read:p5-060 ---------- */
 {id:'p5-n4-round-robin-matches',family:'read:p5-060',from:[38391,105069],title:'Matches when everyone plays everyone once',objective:'Count the matches in a round of matches by adding one fewer each time, so that each pair is counted once.',skillIds:['P4.S.MD.03','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const n=m.r.int(4,8),tot=n*(n-1)/2,sport=m.r.pick(['tennis','badminton','table tennis','chess']);
    return m.ask({ask:'How many different matches are there?',answer:tot,unit:'matches',context:[`${n} players take part in a ${sport} competition.`,`Each player plays one match against each of the other ${n-1} players.`],
     clue:'List the matches in order. The first player has one fewer match than the number of players. The next player only has new matches left, one fewer each time.',start:`The first player plays ${n-1} matches. How many new matches does the second player add?`,
     steps:[[`The first player plays ${n-1} matches. The next player has one fewer new match, and so on down to 1.`,Array.from({length:n-1},(_,i)=>n-1-i).join(', ')],['Add them, so no match is counted twice.',Array.from({length:n-1},(_,i)=>n-1-i).join(' + ')+` = ${tot}`]],
     slips:[sl(n*(n-1),'each match was counted twice','A match between two players is only one match. Do not count it for both players.'),sl(n*n/2,'half of the players times the players was taken','Each player plays the other players, not themself.')].filter(x=>x.value!==tot&&Number.isInteger(Number(x.value)))});}
   if(v===1){const p=m.r.int(3,6),q=m.r.int(3,6),tot=p*(p-1)/2+q*(q-1)/2;
    return m.ask({ask:'How many matches are played altogether?',answer:tot,unit:'matches',context:[`A school has two groups of players. Group A has ${p} players and Group B has ${q} players.`,'In each group, every player plays one match against every other player in the same group. No matches are played between the groups.'],
     clue:'Count the matches in each group separately, adding one fewer each time. Then add the two groups.',start:`Group A has ${p} players. The first player plays ${p-1} matches.`,
     steps:[['Matches in Group A.',Array.from({length:p-1},(_,i)=>p-1-i).join(' + ')+` = ${p*(p-1)/2}`],['Matches in Group B.',Array.from({length:q-1},(_,i)=>q-1-i).join(' + ')+` = ${q*(q-1)/2}`],['Add them.',`${p*(p-1)/2} + ${q*(q-1)/2} = ${tot}`]],
     slips:[sl((p+q)*(p+q-1)/2,'all the players were treated as one group','The groups do not play each other. Count each group on its own.')].filter(x=>x.value!==tot)});}
   const n=m.r.int(4,8);
   return m.ask({ask:'How many matches are played altogether?',answer:n*(n-1),unit:'matches',context:[`${n} teams are in a football league.`,'Each team plays every other team twice: once at home and once away.'],
    clue:'First count the matches if each pair of teams played only once. Then think about how many times each pair plays.',start:`If each pair played once, there would be ${n-1} + ... + 1 matches. How many matches is that?`,
    steps:[['Matches if each pair played only once.',Array.from({length:n-1},(_,i)=>n-1-i).join(' + ')+` = ${n*(n-1)/2}`],['Each pair plays twice.',`${n*(n-1)/2} × 2 = ${n*(n-1)}`]],slips:[sl(n*(n-1)/2,'each pair was counted once','Each pair of teams plays two matches, one at home and one away.')]});
  }},

 /* ---------- read:p5-034 ---------- */
 {id:'p5-n4-consecutive-from-product',family:'read:p5-034',from:[101930,82189],title:'Two numbers next to each other from their product',objective:'Find two consecutive whole numbers from their product by testing numbers near the square root.',skillIds:['P4.S.MD.02','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r);
   if(v===0){const n=m.r.int(3,30)*2,P=n*(n+1),sq=Math.floor(Math.sqrt(P));
    return m.ask({ask:'What is the sum of the two page numbers?',answer:2*n+1,context:[`${A} opens a book and multiplies the two page numbers that face each other.`,`The product is ${P}.`],
     clue:'Facing pages are numbered one after the other. So the two numbers are close together, and each is close to the number that multiplies by itself to give about the product.',start:`${sq} × ${sq} = ${sq*sq}. Test ${sq} × ${sq+1} and the numbers near it.`,
     steps:[['The two numbers are next to each other, so they are close to a number that multiplies by itself to give about the product.',`${sq} × ${sq} = ${sq*sq}`],['Test the numbers next to each other near it.',`${n} × ${n+1} = ${P}`],['Add the two page numbers.',`${n} + ${n+1} = ${2*n+1}`]],
     slips:[sl(n+1,'the larger page number was given','That is one page number. Add the two page numbers.'),sl(P,'the product was given','The question asks for the sum of the page numbers.')].filter(x=>x.value!==2*n+1)});}
   if(v===1){const n=m.r.int(6,15),P=n*(n+1),sq=Math.floor(Math.sqrt(P));
    return m.ask({ask:`How old is ${A}?`,answer:n+1,unit:'years',context:[`${A} and ${B} are brothers. ${A} is 1 year older than ${B}.`,`The product of their ages is ${P}.`],
     clue:'The ages are next to each other, so each is close to the number that multiplies by itself to give about the product.',start:`${sq} × ${sq} = ${sq*sq}. Test the ages near ${sq}.`,
     steps:[['The ages are next to each other, so they are close to a number that multiplies by itself to give about the product.',`${sq} × ${sq} = ${sq*sq}`],['Test numbers next to each other.',`${n} × ${n+1} = ${P}`],[`${A} is the older.`,`${n+1} years old`]],
     slips:[sl(n,'the younger age was given',`${A} is the older brother.`)]});}
   const n=m.r.int(4,24),P=n*(n+2),sq=Math.floor(Math.sqrt(P));
   return m.ask({ask:'What is the sum of the two numbers?',answer:2*n+2,context:['Two whole numbers differ by 2.',`Their product is ${P}.`],
    clue:'The two numbers are close together, so each is close to the number that multiplies by itself to give about the product.',start:`${sq} × ${sq} = ${sq*sq}. Test numbers that differ by 2 near ${sq}.`,
    steps:[['The numbers are close together, so they are close to a number that multiplies by itself to give about the product.',`${sq} × ${sq} = ${sq*sq}`],['Test numbers that differ by 2.',`${n} × ${n+2} = ${P}`],['Add them.',`${n} + ${n+2} = ${2*n+2}`]],slips:[sl(n+2,'the larger number was given','That is one of the numbers. Add both.')]});
  }},

 /* ---------- read:p5-035 ---------- */
 {id:'p5-n4-ones-digit-of-product',family:'read:p5-035',from:[101923,104283],title:'The ones digit of a product',objective:'Find the ones digit of a product by multiplying only the ones digits and keeping the ones digit each time.',skillIds:['P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3);
   let f:number[];
   if(v===2){const d=m.r.pick([2,3,4,6,7,8,9]),k=m.r.int(4,8);f=Array(k).fill(d);}
   else{const cnt=v===0?2:3,ends=m.r.chance(.35)?m.r.pick([0,5]):-1;f=Array.from({length:cnt},()=>m.r.int(12,m.r.pick([99,999])));if(ends>=0){const i=m.r.int(0,cnt-1);f[i]=Math.floor(f[i]/10)*10+ends;}}
   const dig=f.map(x=>x%10);let run=dig[0];const steps:Step[]=[['Write the ones digit of each number.',dig.join(' × ')]];
   const sub:string[]=[];for(let i=1;i<dig.length;i++){const p=run*dig[i];sub.push(`${run} × ${dig[i]} = ${p}, so the ones digit is ${p%10}`);run=p%10;}
   steps.push(['Multiply the ones digits, one at a time, and keep only the ones digit each time.',sub.join('; ')]);
   steps.push(['So the ones digit of the product is',`${run}`]);
   return m.ask({ask:'What is the ones digit of this product?',answer:run,show:f.join(' × '),clue:'Only the ones digits of the numbers decide the ones digit of the product.',start:'Start by writing down the ones digit of each number in the product.',steps,
    slips:[sl(f.reduce((p,c)=>p+c%10,0)%10,'the ones digits were added','The numbers are multiplied, not added. Multiply the ones digits.')].filter(x=>x.value!==String(run)&&x.value!==run)});
  }},

 /* ---------- read:p5-038 ---------- */
 {id:'p5-n4-fourth-triangle-in-rectangle',family:'read:p5-038',from:[57363],title:'The fourth triangle around a point inside a rectangle',objective:'Use the fact that opposite triangles make half of the rectangle to find a missing triangle area.',skillIds:['P5.S.AREA.03','P5.S.AREA.02'],
  make:m=>{
   const v=m.variant(2),w=m.r.int(5,9)*4,h=m.r.int(4,7)*4,px=m.r.int(Math.ceil(w/4),Math.floor(3*w/4)),py=m.r.int(Math.ceil(h/4),Math.floor(3*h/4));
   const P:Pt=[px,py],C:Pt[]=[[0,0],[w,0],[w,h],[0,h]],tri=[[C[0],C[1]],[C[1],C[2]],[C[2],C[3]],[C[3],C[0]]];
   const area=[w*py/2,h*(w-px)/2,w*(h-py)/2,h*px/2],L=['A','B','C','D'],R=w*h,unk=m.r.int(0,3);
   const fills=['a','b','c','d'] as const;
   const items:FigureItem[]=[{k:'poly',p:C,fill:'none'},...tri.map(([p,q],i)=>({k:'poly' as const,p:[p,q,P],fill:i===unk?'shade' as const:fills[i]})),{k:'dot',at:P},...tri.map(([p,q],i)=>({k:'text' as const,at:[(p[0]+q[0]+P[0])/3,(p[1]+q[1]+P[1])/3] as Pt,t:L[i],big:true}))];
   const half=R/2,opp=(unk+2)%4,other=(unk+1)%4,other2=(unk+3)%4;
   const given=[0,1,2,3].filter(i=>i!==unk);
   if(v===0){
    return m.ask({ask:`Find the area of triangle ${L[unk]}.`,answer:area[unk],unit:'cm²',context:['A point inside a rectangle is joined to the four corners. This makes four triangles, A, B, C and D.',given.map(i=>`The area of triangle ${L[i]} is ${area[i]} cm².`).join(' ')],
     picture:figure(`A rectangle with a point inside joined to the four corners, making triangles A, B, C and D. Triangle ${L[unk]} is shaded. The areas of the other three triangles are ${given.map(i=>`${L[i]} = ${area[i]} cm²`).join(', ')}.`,items),
     clue:'Triangles on opposite sides of the point add up to half of the rectangle, and so do the other two.',start:`Triangle ${L[unk]} is opposite triangle ${L[opp]}. Triangles ${L[other]} and ${L[other2]} are the other opposite pair.`,
     steps:[[`The other opposite pair is triangles ${L[other]} and ${L[other2]}. Together they are half of the rectangle.`,`${area[other]} + ${area[other2]} = ${half} cm²`],[`Triangle ${L[unk]} and triangle ${L[opp]} also make half the rectangle.`,`${half} − ${area[opp]} = ${area[unk]} cm²`]],
     slips:[sl(half,'the area of half the rectangle was given',`That is ${L[unk]} and ${L[opp]} together. Take ${L[opp]} away.`)].filter(x=>x.value!==area[unk])});}
   return m.ask({ask:`Find the area of triangle ${L[opp]}.`,answer:area[opp],unit:'cm²',context:['A point inside a rectangle is joined to the four corners. This makes four triangles, A, B, C and D.',`The area of the rectangle is ${R} cm². The area of triangle ${L[unk]} is ${area[unk]} cm².`],
    picture:figure(`A rectangle with a point inside joined to the four corners, making triangles A, B, C and D. Triangle ${L[opp]} is shaded. Triangle ${L[unk]} is on the opposite side of the point.`,items.map((it,i)=>i>=1&&i<=4?{...it,fill:i-1===opp?'shade' as const:fills[i-1]}:it) as FigureItem[]),
    clue:'Triangles on opposite sides of the point add up to half of the rectangle.',start:`Find half of the rectangle: ${R} ÷ 2.`,
    steps:[['Two opposite triangles make half of the rectangle.',`${R} ÷ 2 = ${half} cm²`],[`Take away triangle ${L[unk]} to find the opposite triangle.`,`${half} − ${area[unk]} = ${area[opp]} cm²`]],slips:[sl(half,'half the rectangle was given','That is both triangles together. Take away the one you know.')]});
  }},

 /* ---------- read:p5-039 ---------- */
 {id:'p5-n4-greatest-perimeter-of-joined-rectangles',family:'read:p5-039',from:[112854],title:'Greatest or least perimeter from joining identical rectangles',objective:'List the ways identical rectangles can form one large rectangle and compare the perimeters.',skillIds:['P4.S.AREA.02','P3.S.AREA.03'],
  make:m=>{
   const v=m.variant(2),thing=m.r.pick(['sticker','card','tile','poster']);
   const d=m.until(()=>({a:m.r.int(2,6),b:m.r.int(3,10),n:m.r.pick([4,6,8,9,12])}),x=>x.a<x.b);
   const {a,b,n}=d;
   const lay:{W:number;H:number;p:number;txt:string}[]=[];
   for(let r=1;r<=n;r++)if(n%r===0){const c=n/r;for(const [tw,th] of [[a,b],[b,a]]){const W=c*tw,H=r*th,p=2*(W+H);if(!lay.some(l=>l.p===p&&((l.W===W&&l.H===H)||(l.W===H&&l.H===W))))lay.push({W,H,p,txt:`${r} row${r>1?'s':''} of ${c}: ${W} cm by ${H} cm, perimeter 2 × (${W} + ${H}) = ${p} cm`});}}
   const best=v===0?Math.max(...lay.map(l=>l.p)):Math.min(...lay.map(l=>l.p)),other=v===0?Math.min(...lay.map(l=>l.p)):Math.max(...lay.map(l=>l.p));
   return m.ask({ask:`What is the ${v===0?'greatest':'least'} possible perimeter of the large rectangle?`,answer:best,unit:'cm',context:[`${thing==='sticker'?'Some identical stickers':`Some identical ${thing}s`} each measure ${a} cm by ${b} cm.`,`${n} of them are put together, all the same way round, with no gaps or overlaps, to make one large rectangle.`],
    picture:figure(`One ${thing} is a rectangle ${a} cm wide and ${b} cm long.`,[{k:'poly',p:rect(0,0,a,b),fill:'a'},{k:'side',a:[0,0],b:[a,0],t:`${a} cm`,flip:true},{k:'side',a:[a,0],b:[a,b],t:`${b} cm`,flip:true}]),
    clue:'List every way to arrange the pieces in rows. For each, find the length and breadth of the large rectangle, then its perimeter.',start:`The pieces can be in 1 row, or in rows of equal length. Each piece can be placed with its ${a} cm side or its ${b} cm side along the row.`,
    steps:[['List every way to make the large rectangle, with each piece placed the same way round. Find each perimeter.',lay.map(l=>l.txt).join('; ')],[`Choose the ${v===0?'greatest':'least'} perimeter.`,`${best} cm`]],
    slips:[sl(other,`the ${v===0?'least':'greatest'} perimeter was given`,`Read the question again. It asks for the ${v===0?'greatest':'least'} perimeter.`),sl(2*(a+b)*n,'the perimeters of all the pieces were added','Pieces that touch hide some of their sides. Find the perimeter of the large rectangle itself.')].filter(x=>x.value!==best)});
  }},

 /* ---------- read:p5-046 ---------- */
 {id:'p5-n4-grid-equal-line-totals',family:'read:p5-046',from:[104867],title:'Missing numbers in a grid with equal line totals',objective:'Find the common total of every line, then find each missing number from the other numbers in its line.',skillIds:['P3.S.AS.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),k=m.r.pick([0,0,2,5,9]),base=[[2,7,6],[9,5,1],[4,3,8]];
   let g=base.map(r=>[...r]);
   if(m.r.chance(.5))g=g.map(r=>[...r].reverse());if(m.r.chance(.5))g=[...g].reverse();if(m.r.chance(.5))g=g[0].map((_,c)=>g.map(r=>r[c]));
   const full=g.map(r=>r.map(x=>x+k)),S=15+3*k;
   const lines:[number,number][][]=[[[0,0],[0,1],[0,2]],[[1,0],[1,1],[1,2]],[[2,0],[2,1],[2,2]],[[0,0],[1,0],[2,0]],[[0,1],[1,1],[2,1]],[[0,2],[1,2],[2,2]],[[0,0],[1,1],[2,2]],[[0,2],[1,1],[2,0]]];
   const lname=['row 1','row 2','row 3','column 1','column 2','column 3','the diagonal from the top left','the diagonal from the top right'];
   const cells:[number,number][]=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)cells.push([r,c]);
   const d=m.until(()=>{const nb=m.r.pick([3,4]),pick=m.r.shuffle(cells).slice(0,nb);return pick;},pick=>{
    const known=new Set(cells.map(([r,c])=>`${r}${c}`).filter(x=>!pick.some(([r,c])=>`${r}${c}`===x)));
    const have=new Map<string,number>();for(const key of known)have.set(key,full[+key[0]][+key[1]]);
    const log:{li:number;cell:string}[]=[];let moved=true;
    while(moved){moved=false;lines.forEach((ln,li)=>{const miss=ln.filter(([r,c])=>!have.has(`${r}${c}`));if(miss.length===1){const [r,c]=miss[0];have.set(`${r}${c}`,full[r][c]);log.push({li,cell:`${r}${c}`});moved=true;}});}
    return have.size===9;});
   const pick=d,letters=['A','B','C','D'],lab=new Map<string,string>(pick.map(([r,c],i)=>[`${r}${c}`,letters[i]]));
   const rows=full.map((row,r)=>row.map((x,c)=>lab.get(`${r}${c}`)??String(x)));
   // deduction order for steps
   const have=new Map<string,number>();for(const [r,c] of cells)if(!lab.has(`${r}${c}`))have.set(`${r}${c}`,full[r][c]);
   const chain:Step[]=[];const nameOf=(key:string)=>lab.get(key)!;
   const want=v===0?[nameOf(`${pick[0][0]}${pick[0][1]}`)]:[letters[0],letters[1]];
   const done=new Set<string>();
   const solvedLetters=()=>new Set([...done].map(k=>nameOf(k)));
   let moved=true;
   while(moved&&!want.every(w=>solvedLetters().has(w))){moved=false;for(let li=0;li<8&&!moved;li++){const ln=lines[li],miss=ln.filter(([r,c])=>!have.has(`${r}${c}`));if(miss.length===1){const [r,c]=miss[0],known=ln.filter(([rr,cc])=>`${rr}${cc}`!==`${r}${c}`).map(([rr,cc])=>have.get(`${rr}${cc}`)!);const value=S-known.reduce((p,q)=>p+q,0);have.set(`${r}${c}`,value);done.add(`${r}${c}`);chain.push([`In ${lname[li]}, only ${nameOf(`${r}${c}`)} is missing. Take the known numbers from ${S}.`,`${S} − ${known.join(' − ')} = ${value}, so ${nameOf(`${r}${c}`)} = ${value}`]);moved=true;}}}
   const valueOf=(L:string)=>{for(const [r,c] of pick)if(nameOf(`${r}${c}`)===L)return full[r][c];throw Error('letter');};
   const answer=v===0?valueOf(want[0]):valueOf('A')+valueOf('B');
   const steps:Step[]=[[`The numbers ${1+k} to ${9+k} add to ${(1+9+2*k)*9/2}. They fill 3 rows with the same total, so each line adds to this ÷ 3.`,`${(1+9+2*k)*9/2} ÷ 3 = ${S}`],...chain];
   if(v===1)steps.push(['Add the two numbers.',`${valueOf('A')} + ${valueOf('B')} = ${answer}`]);
   return m.ask({ask:v===0?`Find the value of ${want[0]}.`:'Find the value of A + B.',answer,
    context:[`The numbers ${1+k} to ${9+k} are each used once in the grid.`,'Every row, every column and both long diagonals add up to the same total.'],
    picture:table('Grid of numbers',['','',''],rows),clue:'Find the total of one line first. Then, in a line with only one missing number, take the numbers you know away from the total.',start:'All nine numbers are used and they fill the rows, which have the same total. Add the nine numbers and divide by the number of rows.',steps,
    slips:[sl(S,'the total of a line was given','That is the total of each line. Take the known numbers in the line away from it.')]});
  }},

 /* ---------- read:p5-051 ---------- */
 {id:'p5-n4-neither-multiple',family:'read:p5-051',from:[96929],title:'How many are multiples of neither number',objective:'Count the multiples of each number, take away those counted twice, and subtract from the total to find those in neither list.',skillIds:['P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3);
   const d=m.until(()=>({a:m.r.pick([2,3,4,5]),b:m.r.pick([3,4,5,6]),N:m.r.pick([60,90,120,150,180,240,300])}),x=>x.a<x.b);
   const {a,b,N}=d,l=lcm(a,b),ca=Math.floor(N/a),cb=Math.floor(N/b),cl=Math.floor(N/l),touched=ca+cb-cl,ans=N-touched;
   const [A,B]=two(m.r),ctx=v===0?[`A staircase has ${N} steps, counted from the bottom.`,`${A} climbs ${a} steps at a time, and ${B} climbs ${b} steps at a time. Each of them only stands on steps that are a multiple of their step size.`]:v===1?[`A fence has ${N} posts, numbered from 1.`,`${A} paints every post whose number is a multiple of ${a}.`,`${B} paints every post whose number is a multiple of ${b}.`]:[`Look at the whole numbers from 1 to ${N}.`];
   const ask=v===0?`How many steps are not stepped on by either of them?`:v===1?'How many posts are not painted?':`How many of them are not a multiple of ${a} and not a multiple of ${b}?`;
   return m.ask({ask,answer:ans,context:ctx,
    clue:'Count the multiples of each number. Multiples of both are counted in both lists, so take them away once. Then subtract from the total.',start:`Find the multiples of ${a} up to ${N}, then the multiples of ${b}. The common multiples are the multiples of ${l}.`,
    steps:[[`Count the multiples of ${a}.`,`${N} ÷ ${a} = ${ca}${N%a?' (remainder '+N%a+')':''}`],[`Count the multiples of ${b}.`,`${N} ÷ ${b} = ${cb}${N%b?' (remainder '+N%b+')':''}`],[`The common multiples are the multiples of ${l}, the lowest common multiple of ${a} and ${b}. They were counted twice.`,`${N} ÷ ${l} = ${cl}${N%l?' (remainder '+N%l+')':''}`],['Count the numbers in at least one list.',`${ca} + ${cb} − ${cl} = ${touched}`],['Take them from the total.',`${N} − ${touched} = ${ans}`]],
    slips:[sl(touched,'the numbers in one of the lists were given',`That is how many are multiples of ${a} or ${b}. Take it from the total.`),sl(N-ca-cb,'the common multiples were taken away twice','The common multiples were counted in both lists. Add them back once.')].filter(x=>x.value!==ans)});
  }},

 /* ---------- read:p5-058 ---------- */
 {id:'p5-n4-three-numbers-pair-products',family:'read:p5-058',from:[101051],title:'Three numbers from their pair products',objective:'Find three different whole numbers from the products of each pair, using factor pairs and the order of the numbers.',skillIds:['P4.S.MD.02','P4.S.FACT.01'],
  make:m=>{
   const v=m.variant(3);
   const d=m.until(()=>{const a=m.r.int(6,16),b=m.r.int(3,a-1),c=m.r.int(2,b-1);return {a,b,c};},x=>x.a*x.b<=180&&x.b*x.c>=6);
   const {a,b,c}=d,ab=a*b,ac=a*c,bc=b*c;
   const ctx=v<2?['Three cards each show a different whole number. The cards are in order, from the biggest number to the smallest.',`The first and second numbers multiply to ${ab}.`,`The first and third numbers multiply to ${ac}.`,`The second and third numbers multiply to ${bc}.`]:['Three different whole numbers are written down.',`Multiplying two of the numbers gives ${bc}, multiplying another two gives ${ab}, and multiplying the last two gives ${ac}.`];
   const ask=v===0?'What is the biggest number?':v===1?'What is the smallest number?':'What is the sum of the three numbers?';
   const answer=v===0?a:v===1?c:a+b+c;
   const pairs:string[]=[];for(let x=1;x*x<=bc;x++)if(bc%x===0&&x!==bc/x)pairs.push(`${bc/x} × ${x}`);
   return m.ask({ask,answer,context:ctx,clue:'The smallest product comes from the two smallest numbers. List the factor pairs of the smallest product, then test each pair against the other products.',
    start:`The smallest product is ${bc}. It comes from the two smaller numbers. List the pairs of different numbers that multiply to ${bc}.`,
    steps:[[`The smallest product, ${bc}, is made by the two smaller numbers. List the pairs.`,pairs.join(', ')],[`The biggest number multiplies with both. Test each pair: the biggest number is the biggest product ÷ the bigger of the pair, and it must also give ${ac} with the smaller.`,`${ab} ÷ ${b} = ${a}, ${a} × ${c} = ${ac}`],['The three numbers are',`${a}, ${b} and ${c}`],...(v===2?[['Add them.',`${a} + ${b} + ${c} = ${a+b+c}`] as Step]:[])],
    slips:[sl(ab,'a product was given','That is a product of two numbers. Find the numbers themselves.')].filter(x=>x.value!==answer)});
  }},

 /* ---------- read:p5-059 ---------- */
 {id:'p5-n4-two-groups-neither',family:'read:p5-059',from:[86818,86819],title:'Two overlapping groups: how many are in neither',objective:'Add the two group sizes, take away those counted twice, and use the total to find who is in neither group or in both.',skillIds:['P3.S.AS.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2),sc=m.r.pick([
    {who:'pupils in a choir',a:'play the piano',b:'play the guitar',both:'play both instruments',neither:'play neither instrument'},
    {who:'children at a camp',a:'can swim',b:'can ride a bicycle',both:'can do both',neither:'can do neither'},
    {who:'people in a dance class',a:'are wearing a hat',b:'are wearing a scarf',both:'are wearing both',neither:'are wearing neither'},
    {who:'pupils in a club',a:'like chess',b:'like drawing',both:'like both',neither:'like neither'}]);
   const d=m.until(()=>({T:m.r.int(24,60),A:m.r.int(10,36),B:m.r.int(8,34),C:m.r.int(2,14)}),x=>x.C<Math.min(x.A,x.B)&&x.A+x.B-x.C<=x.T-3&&x.A+x.B-x.C>=x.T/2);
   const {T,A,B,C}=d,either=A+B-C,neither=T-either;
   const base=[`There are ${T} ${sc.who}.`,`${A} of them ${sc.a}.`,`${B} of them ${sc.b}.`];
   if(v===0)return m.ask({ask:`How many of them ${sc.neither}?`,answer:neither,context:[...base,`${C} of them ${sc.both}.`],
    clue:'Add the two groups. The people in both groups were counted twice, so take them away once. Then take the result from the total.',start:`${A} + ${B} counts the people in both groups twice.`,
    steps:[['Add the two groups. People in both were counted twice, so take them away once.',`${A} + ${B} − ${C} = ${either}`],['Take the result from the total.',`${T} − ${either} = ${neither}`]],
    slips:[sl(T-A-B,'people in both groups were taken away twice','People in both groups were counted twice. Add them back once.'),sl(either,'the number in at least one group was given','That is how many are in at least one group. Take it from the total.')].filter(x=>x.value!==neither&&Number(x.value)>=0)});
   return m.ask({ask:`How many of them ${sc.both}?`,answer:C,context:[...base,`${neither} of them ${sc.neither}.`],
    clue:'Find how many are in at least one group. Compare that with the sum of the two groups.',start:`Take the people in neither group away from ${T}.`,
    steps:[['Find how many are in at least one group.',`${T} − ${neither} = ${either}`],['Adding the two groups counts the people in both twice.',`${A} + ${B} = ${A+B}`],['The extra is the number in both.',`${A+B} − ${either} = ${C}`]],
    slips:[sl(either,'the number in at least one group was given','That is how many are in at least one group. Compare it with the two groups added together.')].filter(x=>x.value!==C)});
  }},

 /* ---------- read:p5-061 ---------- */
 {id:'p5-n4-factor-count-claims',family:'read:p5-061',from:[46264],title:'Claims about a number from how many factors it has',objective:'List the possible numbers from the known factors and the number of factors, then judge a claim about the number.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const sets=[{k:6,f:[3,9]},{k:6,f:[2,4]},{k:6,f:[3,5]},{k:8,f:[2,3]}];
   const sc=m.r.pick(sets),want=['True','False','Not possible to tell'][m.variant(3)];
   const fac=(n:number)=>{const lo:number[]=[],hi:number[]=[];for(let i=1;i*i<=n;i++)if(n%i===0){lo.push(i);if(i*i!==n)hi.push(n/i);}return [...lo,...hi.reverse()];};
   const cand:number[]=[];for(let n=1;n<=6000;n++){if(sc.f.every(f=>n%f===0)&&fac(n).length===sc.k)cand.push(n);}
   const mn=cand[0],sumf=(n:number)=>fac(n).reduce((p,c)=>p+c,0);
   type C={t:string;p:(n:number)=>boolean;why:string;fixed?:string};
   const claims:C[]=[{t:`The smallest possible number is ${mn}.`,p:n=>n>=mn,why:'',fixed:'True'},{t:`The smallest possible number is ${cand[1]}.`,p:n=>n>=cand[1],why:'',fixed:'False'},
    {t:'The number is even.',p:n=>n%2===0,why:''},{t:'The number is odd.',p:n=>n%2===1,why:''},
    ...[2,3,4,5,6,7,9,10].map(M=>({t:`The number is a multiple of ${M}.`,p:(n:number)=>n%M===0,why:''})),
    ...[2,3,4,5,6,9,10,15].map(f=>({t:`${f} is a factor of the number.`,p:(n:number)=>n%f===0,why:''})),
    {t:`The sum of all the factors of the number is ${sumf(mn)}.`,p:n=>sumf(n)===sumf(mn),why:''},{t:`The sum of all the factors of the number is ${sumf(mn)+1}.`,p:n=>sumf(n)===sumf(mn)+1,why:''},
    {t:`The number is more than ${mn-1}.`,p:n=>n>mn-1,why:''},{t:`The number is more than ${mn+1}.`,p:n=>n>mn+1,why:''},{t:'The number is less than 100.',p:n=>n<100,why:''},{t:`The number is less than ${mn}.`,p:n=>n<mn,why:''},
    ...cand.slice(0,3).map(c=>({t:`The number is ${c}.`,p:(n:number)=>n===c,why:''}))];
   const truth=(c:C)=>c.fixed?c.fixed:cand.every(c.p)?'True':cand.some(c.p)?'Not possible to tell':'False';
   // A claim that only repeats a given factor (factors 3 and 9 → “3 is a factor”) is never asked.
   const repeats=(c:C)=>sc.f.some(f=>c.t===`${f} is a factor of the number.`||c.t===`The number is a multiple of ${f}.`);
   const ok=claims.filter(c=>truth(c)===want&&!repeats(c));
   if(!ok.length)throw Error('no claim');
   const claim=m.r.pick(ok);
   const shown=cand.filter(n=>n<=Math.max(150,cand[2]+1)).slice(0,6),yes=shown.filter(claim.p),no=shown.filter(n=>!claim.p(n));
   const judge=want==='True'?[`Every possible number fits the statement. No other number can break it.`,'True']:want==='False'?['No possible number fits the statement.','False']:[`Some possible numbers fit (${yes.slice(0,2).join(', ')}) and some do not (${no.slice(0,2).join(', ')}), so we cannot tell.`,'Not possible to tell'];
   return m.choose({ask:'Is the statement True, False or Not possible to tell?',answer:want,context:['Elin wrote a whole number and listed all its factors.',`The number has exactly ${sc.k} factors. Two of its factors are ${sc.f[0]} and ${sc.f[1]}.`,`Statement: ${claim.t}`],
    clue:`The number is a multiple of ${sc.f.reduce(lcm)}. List the small multiples that have exactly ${sc.k} factors, then test the statement on each.`,start:`Try the multiples of ${sc.f.reduce(lcm)} in order. List the factors of each and count them.`,
    steps:[[`The number is a multiple of ${sc.f.reduce(lcm)}. Find the multiples with exactly ${sc.k} factors.`,shown.map(n=>`${n}: ${fac(n).join(', ')}`).join('; ')],[judge[0],judge[1]]]},['True','False','Not possible to tell'].filter(x=>x!==want),3);
  }},
];
export default define(5,PATTERNS);
