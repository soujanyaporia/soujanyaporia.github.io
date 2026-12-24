import {define,type Maker,type Pattern} from './define';
import {figure,rect,table,type FigureItem} from './figure';
import {NAMES,type Slip} from '../core/kit';

/** Primary 2: estimating and comparing length, mass and volume from pictures, plus linked-amount word problems. */
const M1='P2.S.MEASURE.01',M2='P2.S.MEASURE.02',M3='P2.S.MEASURE.03',MD='P2.S.MD.02',AS='P2.S.AS.01';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const names=(m:Maker,n:number)=>m.r.shuffle([...NAMES]).slice(0,n);
const timesWord=(k:number)=>k===2?'twice':`${k} times`;
const cap=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1);

/** A row of boxes, one per container, each with its capacity inside and its name below. */
function tanks(list:{name:string;cap:number}[],sizeByCap:boolean,label:string){
 const items:FigureItem[]=[];let x=0;
 const top=Math.max(...list.map(t=>t.cap));
 for(const t of list){
  const h=sizeByCap?2+4*t.cap/top:4;
  items.push({k:'poly',p:rect(x,0,3,h),fill:'c'},{k:'text',at:[x+1.5,h/2],t:`${t.cap} ℓ`},{k:'text',at:[x+1.5,-0.6],t:cap(t.name)});
  x+=4.5;
 }
 return figure(label,items);
}

const PATTERNS:Pattern[]=[
 {id:'p2-v1-estimate-from-reference',family:'measurement:F015',from:[12795],title:'Estimate a length from a pictured reference',objective:'Use a known length as a measuring stick, count how many of it fit along something longer, and work out the total length.',skillIds:[M1],
  make:m=>{
   const cm=m.variant(2)===0,[a,b]=cm?m.r.pick([['pencil','ribbon'],['spoon','strip of paper'],['crayon','stick']]):m.r.pick([['table','string'],['bench','rope']]);
   const ref=cm?m.r.pick([5,6,8,10,12,15]):m.r.int(2,5),k=m.r.int(2,6),u=cm?'cm':'m',W=k*ref;
   const items:FigureItem[]=[{k:'poly',p:rect(0,2.4,ref,0.8),fill:'a'},{k:'poly',p:rect(0,0,W,0.8),fill:'b'},{k:'text',at:[ref/2,3.9],t:cap(a)},{k:'text',at:[W/2,1.5],t:cap(b)}];
   for(let i=1;i<k;i++)items.push({k:'line',p:[[i*ref,-0.2],[i*ref,3.4]],dash:true,thin:true});
   return m.ask({ask:`About how long is the ${b}?`,answer:W,unit:u,context:[`The ${a} is ${ref} ${u} long.`,`The picture is drawn to scale. The dashed lines mark the length of the ${a}.`],
    picture:figure(`A ${a} drawn above a ${b}. Both are drawn to the same scale. Dashed lines cut the ${b} into pieces as long as the ${a}.`,items),
    clue:`Count how many times the ${a} fits along the ${b}. Then use the length of the ${a}.`,start:`Look at the ${b}. How many pieces as long as the ${a} does it have?`,
    steps:[[`Count the pieces in the ${b}.`,`${k} pieces`],[`Each piece is as long as the ${a}. Multiply.`,`${k} × ${ref} = ${W} ${u}`]],
    slips:[s(ref,`only the length of the ${a} was given`,`That is the length of the ${a}. The ${b} is longer.`),s(W-ref,'one piece was left out',`Count every piece in the ${b}.`)]});
  }},
 {id:'p2-v1-volume-between-bounds',family:'volume:F001',from:[16529],title:'Which amount is between two others?',objective:'Compare amounts of water and find the one that is more than one container holds and less than another.',skillIds:[M3],
  make:m=>{
   const v=m.variant(2),lo=m.r.int(3,12),hi=lo+m.r.int(4,9);
   if(v===0){
    const mid=m.r.int(lo+1,hi-1),N=m.r.pick(['X','Y','Z']);
    const wrong=m.r.shuffle([lo,hi,lo-2,hi+2,lo-1,hi+1]).slice(0,3);
    return m.choose({ask:`How much water could Container ${N} have?`,answer:`${mid} ℓ`,context:[`Container A has ${lo} ℓ of water. Container D has ${hi} ℓ of water.`,`Container ${N} has more water than Container A but less than Container D.`],
     clue:'The amount must be bigger than the smaller number and smaller than the bigger number.',start:`Look for a number that is more than ${lo} and less than ${hi}.`,
     steps:[[`More than ${lo} ℓ means it must be above ${lo}.`],[`Less than ${hi} ℓ means it must be below ${hi}.`],['Choose the amount that is both.',`${lo} < ${mid} < ${hi}`]],
     slips:[s(`${lo} ℓ`,'the amount of Container A was chosen','That is the same as Container A. It must be more than that.'),s(`${hi} ℓ`,'the amount of Container D was chosen','That is the same as Container D. It must be less than that.')]},wrong.map(w=>`${w} ℓ`));
   }
   const mid=m.r.int(lo+1,hi-1),low=m.r.int(1,lo-1),high=hi+m.r.int(1,6),vals=m.r.shuffle([mid,low,high]),ids=['B','C','E'],ans=ids[vals.indexOf(mid)];
   const rows=[['A',lo],['B',vals[0]],['C',vals[1]],['D',hi],['E',vals[2]]];
   return m.choose({ask:'Which container has more water than Container A but less than Container D?',answer:`Container ${ans}`,
    context:['The table shows how much water is in five containers.'],picture:table('Water in each container',['Container','Water (ℓ)'],rows.map(r=>[r[0],r[1]])),
    clue:'Find the amounts of Container A and Container D first. Then look for one amount between them.',start:`Container A has ${lo} ℓ and Container D has ${hi} ℓ. Look for an amount between ${lo} and ${hi}.`,
    steps:[[`Container A has ${lo} ℓ. Container D has ${hi} ℓ.`],['Look for an amount that is more than the first and less than the second.',`${lo} < ${mid} < ${hi}`],[`That amount is in Container ${ans}.`]],
    slips:[]},ids.filter(i=>i!==ans).map(i=>`Container ${i}`));
  }},
 {id:'p2-v1-two-scales-heavier',family:'measurement:F007',from:[66446],title:'Read two scales and compare the masses',objective:'Work out what each small step on a scale is worth, read two masses and say which is heavier or how much they differ by.',skillIds:[M2],
  make:m=>{
   const st=m.r.pick([1,2]),[a,b]=m.r.pick([['pumpkin','watermelon'],['pineapple','papaya'],['bag of rice','bag of flour'],['cabbage','melon']]);
   const {x,y}=m.until(()=>({x:st*m.r.int(1,9),y:st*m.r.int(1,9)}),t=>t.x!==t.y&&t.x%(5*st)!==0&&t.y%(5*st)!==0&&Math.abs(t.x-t.y)>=2*st&&Math.abs(t.x-t.y)%(5*st)!==0);
   const items:FigureItem[]=[];
   [[a,x,0],[b,y,-5*st]].forEach(([nm,v,y0])=>{
    const Y=Number(y0),V=Number(v);
    items.push({k:'line',p:[[0,Y],[10*st,Y]]});
    for(let i=0;i<=10;i++){items.push({k:'line',p:[[i*st,Y-0.25*st],[i*st,Y+0.25*st]]});if(i%5===0)items.push({k:'text',at:[i*st,Y-0.9*st],t:String(i*st)});}
    items.push({k:'line',p:[[V,Y+1.6*st],[V,Y+0.3*st]],arrow:true},{k:'text',at:[V,Y+2.2*st],t:cap(String(nm))});
   });
   const heavy=x>y?a:b,light=x>y?b:a,pic=figure(`Two scales in kilograms. One arrow points to the mass of the ${a}. The other arrow points to the mass of the ${b}. Each scale has 5 small steps between the numbers.`,items);
   const steps=[['Find the value of one small step. There are 5 small steps between two marked numbers.',`${5*st} ÷ 5 = ${st} kg`],[`Read the ${a}.`,`${x} kg`],[`Read the ${b}.`,`${y} kg`]] as [string,string][];
   const clue='First find what one small step on the scale is worth. Then read each arrow.',start=`Between 0 and ${5*st} there are 5 small steps. One step is ${st} kg.`;
   if(m.variant(2)===0)return m.choose({ask:`Which is heavier, the ${a} or the ${b}?`,answer:cap(heavy),picture:pic,clue,start,steps:[...steps,[`${x>y?x:y} kg is more than ${x>y?y:x} kg, so the ${heavy} is heavier.`] as [string,string?]],
    slips:[]},[cap(light)]);
   return m.ask({ask:`How much heavier is the heavier one than the lighter one?`,answer:Math.abs(x-y),unit:'kg',picture:pic,clue,start,steps:[...steps,['Take the smaller away from the bigger.',`${Math.max(x,y)} − ${Math.min(x,y)} = ${Math.abs(x-y)} kg`]],
    slips:[s(x+y,'the two masses were added','Add is for the total. To find how much heavier, take the smaller away from the bigger.'),s(Math.abs(x-y)/st,'the number of small steps was given','Each small step is more than 1 kg here. Multiply by the value of one step.')].filter(z=>z.value!==Math.abs(x-y))});
  }},
 {id:'p2-v1-packets-needed',family:'measurement:F027',from:[81190],title:'How many packets are needed for a total amount?',objective:'Find the total amount needed by multiplying, then divide it by the size of one packet or container.',skillIds:[M2,MD],
  make:m=>{
   const v=m.variant(3),{per,n,pk}=m.until(()=>({per:m.r.pick([2,3,4,5,10]),n:m.r.pick([2,3,4,5,10]),pk:m.r.pick([5,10,15,20,6,4])}),t=>(t.per*t.n)%t.pk===0&&t.per*t.n/t.pk>=2&&t.per!==t.pk&&t.per*t.n<=100);
   const T=per*n,ans=T/pk,[N]=names(m,1);
   const [who,thing,each,u,pack,pl]=v===0?[N,'soil','flower bed','kg','packet','packets']:v===1?[N,'paint','wall','ℓ','tin','tins']:[N,'rice','family','kg','bag','bags'];
   const eachPl=v===0?'flower beds':v===1?'walls':'families';
   return m.ask({ask:`How many ${pl} of ${thing} must ${who} buy?`,answer:ans,unit:pl,
    context:[v===0?`${who} needs ${per} ${u} of ${thing} for each ${each}.`:`${who} needs ${per} ${u} of ${thing} for each ${each}.`,`${who} wants to ${v===1?'paint':v===0?'fill':'feed'} ${n} ${eachPl}.`,`Each ${pack} holds ${pk} ${u} of ${thing}.`],
    clue:`First find how much ${thing} is needed in all. Then find how many ${pl} hold that much.`,start:`Find the total ${u} needed for ${n} ${eachPl}.`,
    steps:[[`Find how many ${u} are needed in all.`,`${n} × ${per} = ${T} ${u}`],[`Find how many ${pl} of ${pk} ${u} are needed.`,`${T} ÷ ${pk} = ${ans}`]],
    slips:[s(T,'the total amount was given',`That is the number of ${u}. Divide it by what one ${pack} holds.`),s(per/pk>=1?per/pk:n,'the amount for one was used','Find the amount needed for all of them first.')].filter(x=>x.value!==ans&&Number.isInteger(Number(x.value)))});
  }},
 {id:'p2-v1-three-linked-amounts',family:'measurement:F030',from:[79883],title:'Total of three amounts linked by times as much and less than',objective:'Find a second amount that is a number of times the first, a third that is less than the second, and then add all three.',skillIds:[M1,MD,AS],
  make:m=>{
   const len=m.variant(2)===0,k=m.r.pick([2,3,4,5]),L=len?m.r.pick([10,20,30,40,50]):m.r.int(2,9),B=k*L,d=m.until(()=>len?m.r.pick([5,10,15,20,25]):m.r.int(1,6),x=>x<B);
   const C=B-d,T=L+B+C,u=len?'cm':'kg',[col1,col2,col3]=m.r.shuffle(['red','blue','green','yellow','purple']).slice(0,3);
   const ctx=len?[`The ${col1} ribbon is ${L} cm long.`,`The ${col2} ribbon is ${timesWord(k)} as long as the ${col1} ribbon.`,`The ${col3} ribbon is ${d} cm shorter than the ${col2} ribbon.`]:
    [`A ${col1} bag of rice has a mass of ${L} kg.`,`A ${col2} bag of rice is ${timesWord(k)} as heavy as the ${col1} bag.`,`A ${col3} bag of rice is ${d} kg lighter than the ${col2} bag.`];
   return m.ask({ask:len?'What is the total length of the three ribbons?':'What is the total mass of the three bags of rice?',answer:T,unit:u,context:ctx,
    clue:'Find the second amount, then the third. Add all three at the end.',start:`${len?'The second ribbon':'The second bag'} is ${timesWord(k)} the first one. Find it.`,
    steps:[[`Find the ${col2} one.`,`${k} × ${L} = ${B} ${u}`],[`Find the ${col3} one.`,`${B} − ${d} = ${C} ${u}`],['Add all three.',`${L} + ${B} + ${C} = ${T} ${u}`]],
    slips:[s(L+B,'the third amount was left out','There are three. Add the third one too.'),s(L+B+B,`the ${col3} one was thought to be the same as the ${col2} one`,`The ${col3} one is ${d} ${u} less. Take that away first.`)]});
  }},
 {id:'p2-v1-two-unit-mixture',family:'measurement:F023',from:[32697],title:'How many of the longer pieces in a mixture?',objective:'Use the total length and the number of pieces to work out how many pieces are the longer kind.',skillIds:[M1,AS],
  make:m=>{
   const [sh,lo]=m.r.pick([[2,3],[2,4],[3,4],[3,5],[4,5],[4,6]]),sc=m.variant(2)===0?1:10,u=sc===1?'m':'cm',n=m.r.int(6,12),longN=m.r.int(2,n-2),T=n*sh*sc+longN*(lo-sh)*sc;
   const [thing,things]=m.r.pick([['rope','ropes'],['plank','planks'],['pole','poles']]),[c1,c2]=m.r.shuffle(['red','blue','green','white']).slice(0,2),[N]=names(m,1);
   const shortFirst=m.r.int(0,1)===0,shortC=shortFirst?c1:c2,longC=shortFirst?c2:c1;
   const askLong=m.r.int(0,1)===0,ans=askLong?longN:n-longN,lengths=shortFirst?[[c1,sh*sc],[c2,lo*sc]]:[[c1,lo*sc],[c2,sh*sc]];
   return m.ask({ask:`How many ${askLong?longC:shortC} ${things} did ${N} use?`,answer:ans,context:[`${N} used ${n} ${things}. Each ${thing} was ${c1} or ${c2}.`,`Each ${lengths[0][0]} ${thing} was ${lengths[0][1]} ${u} long. Each ${lengths[1][0]} ${thing} was ${lengths[1][1]} ${u} long.`,`The total length of all the ${things} was ${T} ${u}.`],
    clue:`Pretend that all the ${things} are the shorter kind. See how much length is missing, then see how much each longer one adds.`,start:`If all ${n} ${things} were ${shortC}, the total length would be ${n} × ${sh*sc} ${u}.`,
    steps:[[`Find the total if all were ${shortC}.`,`${n} × ${sh*sc} = ${n*sh*sc} ${u}`],['Find how much length is extra.',`${T} − ${n*sh*sc} = ${T-n*sh*sc} ${u}`],[`Each ${longC} ${thing} is longer by this much.`,`${lo*sc} − ${sh*sc} = ${(lo-sh)*sc} ${u}`],[`Divide to find the number of ${longC} ${things}.`,`${T-n*sh*sc} ÷ ${(lo-sh)*sc} = ${longN}`],...(askLong?[]:[[`The rest are ${shortC}.`,`${n} − ${longN} = ${n-longN}`]] as [string,string][])],
    slips:[s(askLong?n-longN:longN,`the other colour was given`,`That is the number of ${askLong?shortC:longC} ${things}. Check which colour is asked.`),s(T-n*sh*sc,'the extra length was not divided','That is the extra length. Divide it by how much longer each long one is.')]});
  }},
 {id:'p2-v1-capacity-label',family:'measurement:F026',from:[57464],title:'Compare container capacities from their labels',objective:'Read the number of litres each container can hold from its label to pick the biggest or smallest, or to find how much more is needed to fill one.',skillIds:[M3],
  make:m=>{
   const [a,b,c]=m.r.pick([['tub','drum','tank'],['tub','barrel','tank'],['drum','barrel','tank']]),caps=m.until(()=>m.r.shuffle([...new Set(Array.from({length:12},()=>m.r.int(8,60)))]).slice(0,3),c=>c.length===3&&(m.variant(2)===1||c.some(B=>c.some(S=>B>S&&!c.includes(B-S))))),list=[a,b,c].map((n,i)=>({name:n,cap:caps[i]}));
   const pic=tanks(list,false,`Three containers, each marked with how many litres it can hold: a ${a}, a ${b} and a ${c}.`);
   if(m.variant(2)===0){
    const {S,B}=m.until(()=>{const [S,B]=m.r.shuffle([...list]);return {S,B};},t=>t.B.cap>t.S.cap&&t.B.cap-t.S.cap!==t.S.cap&&t.B.cap-t.S.cap!==list.find(l=>l!==t.S&&l!==t.B)!.cap);
    return m.ask({ask:`How many more litres of water are needed to fill the ${B.name} to the top?`,answer:B.cap-S.cap,unit:'ℓ',context:[`${names(m,1)[0]} poured all the water from a full ${S.name} into the empty ${B.name}.`],picture:pic,clue:'Read the label on each container. The water that is left to add is the difference between the two.',start:`The ${B.name} holds ${B.cap} ℓ. The ${S.name} holds ${S.cap} ℓ.`,
     steps:[[`Read the label on the ${B.name}.`,`${B.cap} ℓ`],[`Read the label on the ${S.name}.`,`${S.cap} ℓ`],['Take away the water already poured in.',`${B.cap} − ${S.cap} = ${B.cap-S.cap} ℓ`]],slips:[s(B.cap+S.cap,'the two amounts were added','The water already poured in counts towards filling the container. Take it away.')]});
   }
   const most=m.r.int(0,1)===0,pick=[...list].sort((x,y)=>most?y.cap-x.cap:x.cap-y.cap)[0];
   return m.choose({ask:`Which container can hold the ${most?'most':'least'} water?`,answer:cap(pick.name),picture:pic,clue:'Read the number of litres on each container. Compare them.',start:`The numbers are ${list.map(l=>l.cap).join(', ')}. Which is the ${most?'biggest':'smallest'}?`,
    steps:[['Read the label on each container.',list.map(l=>`${cap(l.name)} ${l.cap} ℓ`).join(', ')],[`Choose the ${most?'greatest':'smallest'} number.`,`${pick.cap} ℓ`]],slips:[]},list.filter(l=>l!==pick).map(l=>cap(l.name)));
  }},
 {id:'p2-v1-two-containers-labels',family:'volume:F009',from:[79872],title:'Two containers from their labels, altogether or how many more',objective:'Read the capacity of two containers from a picture and add them, or find how many more litres one holds.',skillIds:[M3,AS],
  make:m=>{
   const [a,b]=m.r.pick([['tank','barrel'],['tub','drum'],['barrel','drum']]),{x,y}=m.until(()=>({x:m.r.int(10,60),y:m.r.int(10,60)}),t=>t.x!==t.y&&Math.abs(t.x-t.y)>=4&&Math.abs(t.x-t.y)!==t.x&&Math.abs(t.x-t.y)!==t.y);
   const pic=tanks([{name:a,cap:x},{name:b,cap:y}],true,`A ${a} and a ${b}. The label on each shows how many litres it can hold.`);
   if(m.variant(2)===0)return m.ask({ask:`How much water can the ${a} and the ${b} hold altogether?`,answer:x+y,unit:'ℓ',picture:pic,clue:'Read each label. Then add the two amounts.',start:`The ${a} holds ${x} ℓ. Read the label of the ${b}.`,
    steps:[[`Read the label on the ${a}.`,`${x} ℓ`],[`Read the label on the ${b}.`,`${y} ℓ`],['Add the two amounts.',`${x} + ${y} = ${x+y} ℓ`]],slips:[s(Math.abs(x-y),'the two amounts were taken away','Altogether means add. Do not take one from the other.')]});
   const big=x>y?a:b,small=x>y?b:a;
   return m.ask({ask:`How many more litres can the ${big} hold than the ${small}?`,answer:Math.abs(x-y),unit:'ℓ',picture:pic,clue:'Read each label. Then take the smaller amount away from the bigger.',start:'Read the label on each container.',
    steps:[[`Read the label on the ${a}.`,`${x} ℓ`],[`Read the label on the ${b}.`,`${y} ℓ`],['Take the smaller from the bigger.',`${Math.max(x,y)} − ${Math.min(x,y)} = ${Math.abs(x-y)} ℓ`]],slips:[s(x+y,'the two amounts were added','To find how many more, take the smaller away from the bigger.')]});
  }},
 {id:'p2-v1-group-volumes-combined',family:'volume:F013',from:[75789],title:'Water in a new number of identical containers',objective:'Find how much one container of each kind hold from the table, then find the water in a different number of each.',skillIds:[M3,MD],
  make:m=>{
   const [[o1,p1],[o2,p2]]=m.r.pick([[['pail','pails'],['bottle','bottles']],[['jug','jugs'],['jar','jars']],[['bucket','buckets'],['bottle','bottles']]]),b=m.r.pick([2,3,4,5]),c=m.r.pick([1,2]),n1=m.r.pick([2,3,4,5]),n2=m.r.pick([2,3,4,5]),N1=m.r.int(6,10),N2=m.r.int(6,10);
   const tot1=N1*b,tot2=N2*c,more=m.variant(2)===1&&tot1!==tot2,[hiN,hiP,loN,loP]=tot1>tot2?[N1,p1,N2,p2]:[N2,p2,N1,p1];
   const pic=table('Water in identical containers',['Container','How many','Water (ℓ)'],[[cap(p1),n1,n1*b],[cap(p2),n2,n2*c]]);
   const steps:[string,string][]=[[`Find the water in one ${o1}.`,`${n1*b} ÷ ${n1} = ${b} ℓ`],[`Find the water in one ${o2}.`,`${n2*c} ÷ ${n2} = ${c} ℓ`],[`Find the water in ${N1} ${p1}.`,`${N1} × ${b} = ${tot1} ℓ`],[`Find the water in ${N2} ${p2}.`,`${N2} × ${c} = ${tot2} ℓ`]];
   if(more)return m.ask({ask:`How much more water is there in ${hiN} ${hiP} than in ${loN} ${loP}?`,answer:Math.abs(tot1-tot2),unit:'ℓ',context:[`The ${p1} are all the same size and the ${p2} are all the same size. All of them are full of water.`],picture:pic,
    clue:'Find how much one container holds first. Then find the water in the new number.',start:`The ${n1} ${p1} hold ${n1*b} ℓ. Divide by ${n1} to find one ${o1}.`,steps:[...steps,['Take the smaller away from the bigger.',`${Math.max(tot1,tot2)} − ${Math.min(tot1,tot2)} = ${Math.abs(tot1-tot2)} ℓ`]],
    slips:[s(tot1+tot2,'the two amounts were added','To find how much more, take the smaller away from the bigger.')]});
   return m.ask({ask:`How much water is there in ${N1} ${p1} and ${N2} ${p2} altogether?`,answer:tot1+tot2,unit:'ℓ',context:[`The ${p1} are all the same size and the ${p2} are all the same size. All of them are full of water.`],picture:pic,
    clue:'Find how much one container holds first. Then find the water in the new number.',start:`The ${n1} ${p1} hold ${n1*b} ℓ. Divide by ${n1} to find one ${o1}.`,steps:[...steps,['Add the two amounts.',`${tot1} + ${tot2} = ${tot1+tot2} ℓ`]],
    slips:[s(n1*b+n2*c,'the water in the picture was added','That is the water in the table. Find the water in the new numbers.')]});
  }},
 {id:'p2-v1-order-by-glasses',family:'volume:F003',from:[22802],title:'Put containers in order by the glasses they fill',objective:'Compare how many identical glasses each container fills to order the containers from least to most water.',skillIds:[M3],
  make:m=>{
   const cnt=m.r.shuffle([2,3,4,5,6,7,8,9]).slice(0,3),ids=['A','B','C'],least=m.variant(2)===0,g=m.r.pick(['glasses','cups','mugs']);
   const order=[0,1,2].sort((i,j)=>least?cnt[i]-cnt[j]:cnt[j]-cnt[i]).map(i=>ids[i]),fmt=(o:string[])=>o.join(', ');
   const perms=[['A','B','C'],['A','C','B'],['B','A','C'],['B','C','A'],['C','A','B'],['C','B','A']].filter(p=>fmt(p)!==fmt(order));
   const rev=[...order].reverse();
   const wrong=[fmt(rev),...m.r.shuffle(perms.filter(p=>fmt(p)!==fmt(rev))).slice(0,2).map(fmt)];
   return m.choose({ask:`Which list puts the containers in order, starting with the one that holds the ${least?'least':'most'} water?`,answer:fmt(order),context:[`Water from each container was poured into identical ${g}. Each ${g==='glasses'?'glass':g.slice(0,-1)} was filled to the top.`],
    picture:table(`${cap(g)} filled by each container`,['Container',`Number of ${g}`],ids.map((id,i)=>[id,cnt[i]])),
    clue:`The more ${g} are filled, the more water the container holds.`,start:`Write down how many ${g} each container filled. Which number is ${least?'smallest':'biggest'}?`,
    steps:[[`Read the number of ${g} for each container.`,ids.map((id,i)=>`${id} ${cnt[i]}`).join(', ')],[`Put the numbers in order, ${least?'smallest':'biggest'} first.`,order.map(id=>cnt[ids.indexOf(id)]).join(', ')],['Write the matching containers.',fmt(order)]],
    slips:[s(fmt(rev),'the order was the wrong way round',`Start with the one that holds the ${least?'least':'most'}.`)]},wrong);
  }},
 {id:'p2-v1-same-width-greater-capacity',family:'volume:F012',from:[47825],title:'Which box holds more when it is full?',objective:'Compare the sizes of boxes that share one measurement to decide which can hold the most or the least water.',skillIds:[M3],
  make:m=>{
   const v=m.variant(3),n=v===2?3:2,ids=['P','Q','R'].slice(0,n),sizes=m.r.shuffle([3,5,7,9]).slice(0,n),fixed=4,items:FigureItem[]=[];let x=0;
   const dims=sizes.map(z=>v===1?{w:z,h:fixed+1}:{w:fixed,h:z});
   dims.forEach((d,i)=>{items.push({k:'poly',p:rect(x,0,d.w,d.h),fill:'c'},{k:'text',at:[x+d.w/2,-0.7],t:`Container ${ids[i]}`});x+=d.w+1.5;});
   const most=v!==2,vol=dims.map(d=>d.w*d.h),bestI=vol.indexOf(most?Math.max(...vol):Math.min(...vol));
   const same=v===1?'the same height':'the same width';
   return m.choose({ask:`Which container can hold ${most?'more':'the least'} water when it is full?`,answer:`Container ${ids[bestI]}`,context:[`The ${n===2?'two':'three'} containers are boxes that look like this from the front. They have ${same} and they are the same from front to back.`],
    picture:figure(`${n===2?'Two':'Three'} boxes drawn side by side and named ${ids.join(', ')}. ${v===1?'They are equally tall but have different widths.':'They are equally wide but have different heights.'}`,items),
    clue:v===1?'The boxes are equally tall, so the widest box holds the most.':'The boxes are equally wide, so the taller box holds more.',start:v===1?'Compare how wide each box is.':'Compare how tall each box is.',
    steps:[[v===1?'The heights are the same, so compare the widths.':'The widths are the same, so compare the heights.'],[`Choose the ${v===1?(most?'widest':'narrowest'):(most?'tallest':'shortest')} box.`,`Container ${ids[bestI]}`]],slips:[]},ids.filter((_,i)=>i!==bestI).map(i=>`Container ${i}`));
  }},
];
export default define(2,PATTERNS);
