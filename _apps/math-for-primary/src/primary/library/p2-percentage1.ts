import {define,type Maker,type Pattern} from './define';
import {table} from './figure';
import {NAMES,two} from '../core/kit';

const M3='P2.S.MONEY.03',M4='P2.S.MONEY.04',AS='P2.S.AS.01',MD='P2.S.MD.01',FR='P2.S.FRAC.01';
const three=(m:Maker):[string,string,string]=>{const [a,b,c]=m.r.shuffle(NAMES).slice(0,3);return [a,b,c];};
const PLACES=['zoo','bird park','science centre','museum'];
const THINGS=['bag','box','book','basket','tin','parcel','pencil case','fish tank'];

const PATTERNS:Pattern[]=[
 {id:'p2-times-as-much-difference',family:'money:F005',from:[48083],title:'How much more, when one amount is times as much',objective:'Find a larger amount that is a number of times as much, then find how much more it is than the smaller amount.',skillIds:[M4,MD,AS],
  make:m=>{
   const v=m.variant(3),[x,y]=two(m.r),a=m.r.int(2,30),k=m.r.pick([2,3,4,5]),big=a*k;
   const ctx=v===1?[`${x} bought a book for $${a}.`,`${y} bought a bag that cost ${k} times as much as the book.`]:[`${x} saved $${a}.`,`${y} saved ${k} times as much money as ${x}.`];
   const ask=v===1?`How much more did the bag cost than the book?`:v===2?`How much less did ${x} save than ${y}?`:`How much more did ${y} save than ${x}?`;
   return m.ask({ask,answer:big-a,unit:'dollars',context:ctx,
    clue:'First find the larger amount. Then find how much more it is than the smaller amount.',start:`Work out ${k} times $${a} first.`,
    steps:[[`Find the larger amount: ${k} times as much.`,`${k} × ${a} = ${big}`],['Subtract the smaller amount to find the difference.',`${big} − ${a} = ${big-a}`]],
    slips:[{value:big,slip:'the larger amount was given, not the difference',say:`$${big} is the larger amount. The question asks how much more it is than $${a}.`},{value:a*(k-1)===a?a+1:a,slip:'the smaller amount was given',say:'That is the smaller amount. Find the larger amount first, then take the smaller away.'},{value:big+a,slip:'the two amounts were added',say:'The question asks for a difference. Subtract instead of adding.'}]});
  }},
 {id:'p2-admission-by-age',family:'money:F022',from:[50059],title:'Admission fares for a group by age',objective:'Use the age bands in a fare table to find each person\u2019s fare, then add them to find the cost of the whole group.',skillIds:[M4,AS],
  make:m=>{
   const v=m.variant(2),place=m.r.pick(PLACES),adult=m.r.pick([12,14,15,16,18,20]),child=m.r.pick([5,6,7,8]),senior=m.r.pick([8,9,10]);
   const nA=m.r.int(2,3),nC=m.r.int(1,3),nS=v?m.r.int(1,2):0;
   const ages=m.r.shuffle([...Array.from({length:nA},()=>m.r.int(25,52)),...Array.from({length:nC},()=>m.r.int(2,10)),...Array.from({length:nS},()=>m.r.int(62,80))]);
   const total=nA*adult+nC*child+nS*senior;
   const rows=v?[['Child','under 12 years',`$${child}`],['Adult','12 to 59 years',`$${adult}`],['Senior','60 years and above',`$${senior}`]]:[['Child','under 12 years',`$${child}`],['Adult','12 years and above',`$${adult}`]];
   const list=ages.length>2?ages.slice(0,-1).join(', ')+' and '+ages[ages.length-1]:ages.join(' and ');
   return m.ask({ask:'How much must the group pay for all the tickets?',answer:total,unit:'dollars',context:[`A group of ${ages.length} people visit the ${place}.`,`Their ages are ${list} years.`],
    picture:table(`Fares at the ${place}`,['Ticket','Age','Fare'],rows),
    clue:'Find the fare for each person from their age. Then add all the fares.',start:`Sort the ${ages.length} people into the age groups in the table. Count how many are in each group.`,
    steps:[['Count the people in each age group.',`${nC} child${nC>1?'ren':''}, ${nA} adults${nS?`, ${nS} senior${nS>1?'s':''}`:''}`],['Find the fare for each group.',`${nC} × ${child} = ${nC*child}; ${nA} × ${adult} = ${nA*adult}${nS?`; ${nS} × ${senior} = ${nS*senior}`:''}`],['Add the fares.',`${[nC*child,nA*adult,...(nS?[nS*senior]:[])].join(' + ')} = ${total}`]],
    slips:[{value:(nA+nC+nS)*adult,slip:'everyone was charged the adult fare',say:'Children and seniors do not pay the adult fare. Look at the age bands again.'},{value:total-nC*child+nC*adult,slip:'the children were charged the adult fare',say:'Anyone under 12 pays the child fare.'},{value:nA*adult+nC*child,slip:'the seniors were left out',say:'Count everyone in the group, including those aged 60 and above.'}]});
  }},
 {id:'p2-spend-and-receive',family:'money:F015',from:[16241],title:'Money left after spending and receiving',objective:'Take away what was spent and add what was received, in order, to find how much money there is at the end.',skillIds:[M4,AS],
  make:m=>{
   const v=m.variant(3),[x,y]=two(m.r),start=m.r.int(30,95),spend=m.r.int(11,start-8),get=m.r.int(10,40),thing=m.r.pick(['a doll','a kite','a puzzle','a storybook','a toy car']);
   const end=start-spend+get;
   const ctx=v===0?[`${x} had $${start}.`,`${x} bought ${thing} for $${spend}.`,`${x}\u2019s mother then gave ${x} $${get}.`]:v===1?[`${x} had $${start}.`,`${x}\u2019s aunt gave ${x} $${get}.`,`${x} then bought ${thing} for $${spend}.`]:[`${x} had $${start} at first.`,`${x} spent $${spend} and then received $${get} from ${y}.`];
   return m.ask({ask:`How much money did ${x} have in the end?`,answer:end,unit:'dollars',context:ctx,
    clue:'Money spent is taken away. Money received is added.',start:`Begin with $${start}. Decide which amount is taken away and which is added.`,
    steps:[['Take away the money spent.',`${start} − ${spend} = ${start-spend}`],['Add the money received.',`${start-spend} + ${get} = ${end}`]],
    slips:[{value:start-spend-get,slip:'the money received was taken away',say:'Money that is given to you makes the total bigger. Add it.'},{value:start+get+spend,slip:'all three amounts were added',say:'Money spent is taken away from what you have.'},{value:start-spend,slip:'the money received was left out',say:`Do not forget the $${get} that was received.`}]});
  }},
 {id:'p2-days-to-save',family:'money:F021',from:[22815],title:'Daily saving: days needed or money saved in weeks',objective:'Find how much is saved each day by taking away the daily spending, then find the days needed for a target or the savings over some weeks.',skillIds:[M4,AS,MD],
  make:m=>{
   const v=m.variant(2),x=m.r.pick(NAMES),get=m.r.int(5,10),spend=m.r.int(2,get-1),save=get-spend;
   const ctx=[`${x} gets $${get} every day.`,`Each day, ${x} spends $${spend} and saves the rest.`];
   if(!v){const d=m.r.int(4,12),target=save*d;
    return m.ask({ask:`How many days will ${x} take to save $${target}?`,answer:d,unit:'days',context:ctx,
     clue:'First find how much is saved in one day. Then find how many of those make the target.',start:`In one day, ${x} gets $${get} and spends $${spend}.`,
     steps:[['Find the money saved in one day.',`${get} − ${spend} = ${save}`],['Divide the target by the money saved in one day.',`${target} ÷ ${save} = ${d}`]],
     slips:[{value:target/get,slip:'the whole daily money was used, not the amount saved',say:`${x} does not save all $${get}. Take away the money spent first.`},{value:target/spend,slip:'the daily spending was used',say:'Use the money saved in one day, not the money spent.'}].filter(s=>Number.isInteger(s.value))});}
   const w=m.r.int(2,4),total=save*7*w;
   return m.ask({ask:`How much money will ${x} save in ${w} weeks?`,answer:total,unit:'dollars',context:ctx,
    clue:'Find the money saved in one day. There are 7 days in a week.',start:`First find how many days there are in ${w} weeks.`,
    steps:[['Find the money saved in one day.',`${get} − ${spend} = ${save}`],['Find the number of days.',`${w} × 7 = ${w*7}`],['Multiply to find the money saved.',`${save} × ${w*7} = ${total}`]],
    slips:[{value:get*7*w,slip:'the money spent was not taken away',say:`${x} saves only what is left after spending $${spend} each day.`},{value:save*w,slip:'weeks were used instead of days',say:`The money saved is for each day. ${w} weeks have ${w*7} days.`}]});
  }},
 {id:'p2-share-remainder-times',family:'money:F007',from:[60233],title:'Share what is left when one has times as much',objective:'Take away the known amount, then share the rest in units to find how much one of the other two children has.',skillIds:[M4,MD,AS],
  make:m=>{
   const v=m.variant(2),[x,y,z]=three(m),k=m.r.pick([2,3,4]),small=m.r.int(3,12),known=m.r.int(5,20),rest=small*(k+1),total=known+rest;
   const ans=v?small:small*k;
   return m.ask({ask:`How much money did ${v?z:y} have?`,answer:ans,unit:'dollars',context:[`${x} had $${known}.`,`${y} had ${k} times as much money as ${z}.`,`The three children had $${total} altogether.`],
    clue:'Take away the known amount first. Draw a bar for the smaller amount and bars for the larger amount, then share the rest equally.',start:`Take $${known} away from $${total}. The rest belongs to ${y} and ${z}.`,
    steps:[[`Find the money that ${y} and ${z} have together.`,`${total} − ${known} = ${rest}`],[`${z} has 1 unit. ${y} has ${k} units. Count all the units.`,`1 + ${k} = ${k+1} units`],['Find the value of 1 unit.',`${rest} ÷ ${k+1} = ${small}`],...(v?[]:[[`Find the money ${y} had.`,`${k} × ${small} = ${small*k}`] as [string,string]])],
    slips:[{value:rest,slip:'the money of both children was given',say:`$${rest} is what ${y} and ${z} have together. Share it by units.`},{value:small*(v?k:1),slip:'the wrong child\u2019s amount was given',say:`Read the question again. Which child does it ask about?`},{value:Math.round(total/(k+2)*(v?1:k)),slip:'the first child\u2019s money was not taken away',say:`${x}\u2019s money is already known. Take it away before sharing.`}].filter(s=>Number.isFinite(s.value))});
  }},
 {id:'p2-money-from-pieces',family:'money:F023',from:[72795],title:'Money from pieces of whole cakes',objective:'Find how many equal pieces whole cakes make, then multiply by the price of one piece.',skillIds:[M3,M4,MD,FR],
  make:m=>{
   const v=m.variant(2),q=m.r.pick([2,3,4]),n=m.r.int(2,6),food=m.r.pick(['cake','pizza','pie','watermelon']),x=m.r.pick(NAMES);
   const pieces=n*q,name=q===2?'half':q===3?'third':'quarter';
   if(!v){const p=m.r.int(2,5);
    return m.ask({ask:`How much money did ${x} get?`,answer:pieces*p,unit:'dollars',context:[`${x} cut each ${food} into ${q} equal pieces. Each piece is one ${name} of a ${food}.`,`${x} sold ${n} whole ${food}s, piece by piece, for $${p} a piece.`],
     clue:'Find how many pieces all the whole things make. Then find the money.',start:`One ${food} makes ${q} pieces. Count the pieces in ${n} ${food}s.`,
     steps:[['Find the number of pieces.',`${n} × ${q} = ${pieces}`],['Multiply by the price of one piece.',`${pieces} × ${p} = ${pieces*p}`]],
     slips:[{value:n*p,slip:'each whole was priced as one piece',say:`Each ${food} makes ${q} pieces, and each piece is sold.`},{value:pieces+p,slip:'the pieces and the price were added',say:'Multiply the number of pieces by the price of one piece.'}]});}
   const c=m.r.pick([20,50]),cents=pieces*c;
   return m.ask({ask:`How much money did ${x} get? Give your answer in dollars.`,answer:cents/100,unit:'dollars',context:[`${x} cut each ${food} into ${q} equal pieces. Each piece is one ${name} of a ${food}.`,`${x} sold ${n} whole ${food}s, piece by piece, for ${c} cents a piece.`],
    clue:'Find the money in cents. Then change it to dollars: 100 cents make 1 dollar.',start:`Count the pieces first. One ${food} makes ${q} pieces.`,
    steps:[['Find the number of pieces.',`${n} × ${q} = ${pieces}`],['Find the money in cents.',`${pieces} × ${c} = ${cents} cents`],['Change cents to dollars.',`${cents} cents = $${(cents/100).toFixed(2)}`]],
    slips:[{value:cents,slip:'the answer was left in cents',say:'The question asks for dollars. 100 cents make 1 dollar.'},{value:n*c/100,slip:'each whole was priced as one piece',say:`Each ${food} makes ${q} pieces, and each piece is sold.`}]});
  }},
 {id:'p2-mass-chain-heavier-lighter',family:'new:mass-chain',from:[22177],title:'Find a mass from heavier and lighter clues',objective:'Use two comparisons, heavier than and lighter than, one after the other to find the mass of a third object.',skillIds:['P2.S.MEASURE.02',AS],
  make:m=>{
   const v=m.variant(3),[a,b,c]=m.r.shuffle(THINGS).slice(0,3),A=m.r.int(50,90)*10,x=m.r.int(11,20)*10,y=m.r.int(11,20)*10;
   if(v===0){const C=A-x-y;
    return m.ask({ask:`What is the mass of the ${c}?`,answer:C,unit:'g',context:[`The mass of the ${a} is ${A} g.`,`The ${b} is ${x} g lighter than the ${a} but ${y} g heavier than the ${c}.`],
     clue:'Find the mass of the middle object first. Then use it to find the last one.',start:`The ${b} is lighter than the ${a}. Take ${x} g away from ${A} g.`,
     steps:[[`Find the mass of the ${b}.`,`${A} − ${x} = ${A-x} g`],[`The ${c} is lighter than the ${b}, so take ${y} g away.`,`${A-x} − ${y} = ${C} g`]],
     slips:[{value:A-x,slip:`the mass of the ${b} was given`,say:`That is the mass of the ${b}. The question asks about the ${c}.`},{value:A-x+y,slip:`${y} g was added to the mass of the ${b}`,say:`The ${b} is heavier than the ${c}, so the ${c} is lighter. Take ${y} g away.`}]});}
   const up1=v===1,B=up1?A+x:A-x,C=up1?B-y:B+y;
   return m.ask({ask:`What is the mass of the ${c}?`,answer:C,unit:'g',context:[`The mass of the ${a} is ${A} g.`,`The ${b} is ${x} g ${up1?'heavier':'lighter'} than the ${a}.`,`The ${c} is ${y} g ${up1?'lighter':'heavier'} than the ${b}.`],
    clue:'Work one comparison at a time. Heavier means add. Lighter means take away.',start:`Find the mass of the ${b} first.`,
    steps:[[`Find the mass of the ${b}.`,`${A} ${up1?'+':'−'} ${x} = ${B} g`],[`Find the mass of the ${c}.`,`${B} ${up1?'−':'+'} ${y} = ${C} g`]],
    slips:[{value:B,slip:`the mass of the ${b} was given`,say:`That is the mass of the ${b}. The question asks about the ${c}.`},{value:up1?B+y:B-y,slip:'the second comparison was used the wrong way round',say:`The ${c} is ${up1?'lighter':'heavier'} than the ${b}. ${up1?'Take away':'Add'} ${y} g.`}]});
  }},
 {id:'p2-people-total-and-compare',family:'new:people-total-compare',from:[76901],title:'Total people and how many more of one group',objective:'Add three groups of people to find the total, then compare two groups with subtraction.',skillIds:[AS],
  make:m=>{
   const v=m.variant(2),ev=m.r.pick(['the fair','the concert','the sports day','the carnival']),[g1,g2,g3,pair,single]=v?['men','women','children','adults','children']:['boys','girls','adults','children','adults'];
   const [p,q,r]=m.until(()=>[m.r.int(110,420),m.r.int(110,420),m.r.int(110,320)],([p,q,r])=>p+q+r<=999&&p+q>r+20);
   const total=p+q+r,diff=p+q-r;
   return m.pair({ask:`(a) How many people were there at ${ev} altogether? (b) How many more ${pair} than ${single} were there?`,
    context:[`There were ${p} ${g1}, ${q} ${g2} and ${r} ${g3} at ${ev}.`,`The ${g1} and ${g2} are ${pair}.`],
    clue:'Part (a): add all three groups. Part (b): find the number of the larger group, then subtract.',start:`For part (a), add ${p}, ${q} and ${r}.`,
    steps:[['(a) Add the three groups.',`${p} + ${q} + ${r} = ${total}`],[`(b) Find the number of ${pair}.`,`${p} + ${q} = ${p+q}`],[`Subtract the ${single}.`,`${p+q} − ${r} = ${diff}`]]},[total,diff],['(a) Number of people','(b) How many more']);
  }},
];
export default define(2,PATTERNS);
