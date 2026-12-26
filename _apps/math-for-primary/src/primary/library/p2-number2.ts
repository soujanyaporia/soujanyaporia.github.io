import {define,type Pattern} from './define';
import {figure,rect,type FigureItem} from './figure';
import {two} from '../core/kit';

const ord=(n:number)=>`${n}${n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]??'th'}`;
const cnt=(n:number,one:string,many:string)=>`${n} ${n===1?one:many}`;
const COLS=['Hundreds','Tens','Ones'],VAL=[100,10,1];

/** One set of place-value discs. Discs in the first `crossed[c]` places of a column are crossed out. */
function discSet(ox:number,oy:number,label:string,digits:number[],crossed=[0,0,0]):FigureItem[]{
 const r=5.6,dy=11.8,S=24,out:FigureItem[]=[];
 digits.forEach((d,c)=>{const x=ox+c*S,Y=oy;
  out.push({k:'text',at:[x,Y-11],t:COLS[c][0]});
  for(let j=0;j<d;j++){const y=Y+j*dy,cut=j>=d-crossed[c];
   out.push({k:'circle',c:[x,y],r,fill:cut?'paper':'a',dash:cut});if(!cut)out.push({k:'text',at:[x,y],t:String(VAL[c])});
   if(cut)out.push({k:'line',p:[[x-r*.8,y-r*.8],[x+r*.8,y+r*.8]]},{k:'line',p:[[x-r*.8,y+r*.8],[x+r*.8,y-r*.8]]});}
 });
 out.push({k:'text',at:[ox+S,oy-19],t:label});
 return out;
}
const digitsOf=(n:number)=>[Math.floor(n/100),Math.floor(n/10)%10,n%10];
const readNum=(d:number[])=>d[0]*100+d[1]*10+d[2];
const nm=(n:number,w:string)=>`${n} ${w}${n===1?'':'s'}`;
const place=(d:number[])=>d.map((x,i)=>`${x*VAL[i]}`).join(' + ');

/** A small bar model. `L` gives the three labels in the order top/left/right (part-whole), first/second/gap (more) or first/total/extra (total). */
type Kind='part'|'more'|'total';
function model(kind:Kind,ox:number,y0:number,tag:number,L:string[],v:number[],names:string[]):FigureItem[]{
 const W=40,h=7,bx=ox+20,out:FigureItem[]=[{k:'text',at:[bx+W/2,y0+23],t:`Model ${tag}`}];
 const box=(x:number,y:number,w:number,t:string,dash=false)=>{out.push({k:'poly',p:rect(x,y,w,h),fill:dash?'none':t==='?'?'paper':'c',dash},{k:'text',at:[x+w/2,y+h/2],t});};
 const bar=(y:number,w:number,t:string)=>out.push({k:'poly',p:rect(bx,y,w,h),fill:'a'},{k:'text',at:[bx+w/2,y+h/2],t});
 if(kind==='part'){
  const [T,x]=v,wx=W*x/T;
  bar(y0+10,W,L[0]);box(bx,y0,wx,L[1]);box(bx+wx,y0,W-wx,L[2]);
  out.push({k:'text',at:[bx+wx/2,y0-4],t:names[0]},{k:'text',at:[bx+wx+(W-wx)/2,y0-4],t:names[1]});
 }else if(kind==='more'){
  const [a,d]=v,w2=W*(a-d)/a;
  bar(y0+10,W,L[0]);box(bx,y0,w2,L[1]);box(bx+w2,y0,W-w2,L[2],true);
  out.push({k:'text',at:[ox+9,y0+13.5],t:names[0]},{k:'text',at:[ox+9,y0+3.5],t:names[1]});
 }else{
  const [t,d]=v,wt=W*t/(t+d);
  bar(y0+10,wt,L[0]);out.push({k:'poly',p:rect(bx,y0,wt,h),fill:'c'});box(bx+wt,y0,W-wt,L[2]);
  out.push({k:'line',p:[[bx+W+2,y0],[bx+W+2,y0+17]]},{k:'text',at:[bx+W+7,y0+8.5],t:L[1]},{k:'text',at:[ox+9,y0+13.5],t:names[0]},{k:'text',at:[ox+9,y0+3.5],t:names[1]});
 }
 return out;
}
const PERMS=[[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];


const PATTERNS:Pattern[]=[
 {id:'p2-disc-equation',family:'read:p2-002',from:[6780,13650],title:'Write the equation shown by place-value discs',objective:'Read the numbers shown by hundreds, tens and ones discs, with some crossed out or in two sets, to match an addition or subtraction equation.',skillIds:['P2.S.WN.02','P2.S.AS.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const a=[m.r.int(2,7),m.r.int(2,7),m.r.int(2,7)],b:number[]=a.map(d=>m.r.int(0,d-1));
    if(!b.some(x=>x>0))b[m.r.int(0,2)]=1;
    const A=readNum(a),B=readNum(b),C=A-B,right=`${A} − ${B} = ${C}`;
    const wrong:string[]=[];
    for(const c of m.r.shuffle([0,1,2]))for(const s of m.r.shuffle([-1,1])){const nd=b[c]+s,nb=B+s*VAL[c];if(nd>=0&&nd<=9&&A-nb>0&&!wrong.includes(`${A} − ${nb} = ${A-nb}`)&&nb!==B)wrong.push(`${A} − ${nb} = ${A-nb}`);}
    const shown=[...digitsOf(A)],gone=b.map((d,i)=>d?nm(d,['hundred','ten','one'][i]):'').filter(Boolean).join(', ');
    return m.choose({ask:'Which subtraction equation does the picture show?',context:['H is hundreds, T is tens and O is ones. The discs with a cross are taken away.'],
     picture:figure(`Place-value discs for one number: ${nm(a[0],'hundred')}, ${nm(a[1],'ten')} and ${nm(a[2],'one')}. Some discs are crossed out: ${gone}.`,discSet(0,0,'Discs for one number',a,b)),
     answer:right,clue:'The whole set of discs shows the number we start with. The crossed discs show the number taken away.',start:`Count the discs in each column, hundreds first. Then count only the crossed discs.`,
     steps:[['Read the number made by all the discs.',`${place(shown)} = ${A}`],['Read the number made by the crossed discs.',`${place(b)} = ${B}`],['Write start − crossed = what is left.',`${A} − ${B} = ${C}`]],
     slips:[{value:wrong[0],slip:'a different number was taken away',say:'Look at the crossed discs again. Count them column by column.'}]},wrong.slice(0,3));
   }
   const a=[m.r.int(1,6),m.r.int(1,6),m.r.int(1,6)],b=[m.r.int(1,6),m.r.int(1,6),m.r.int(1,6)],A=readNum(a),B=readNum(b),C=A+B;
   const pic=figure(`Two sets of place-value discs. The first number has ${nm(a[0],'hundred')}, ${nm(a[1],'ten')} and ${nm(a[2],'one')}. The second number has ${nm(b[0],'hundred')}, ${nm(b[1],'ten')} and ${nm(b[2],'one')}.`,[...discSet(0,0,'First number',a),...discSet(3*24,0,'Second number',b)]);
   if(v===2)return m.ask({ask:`What number do the discs of the second set show?`,context:[`H is hundreds, T is tens and O is ones. The first set shows ${A}. The two sets are added together.`],picture:pic,answer:B,
    clue:'Count the discs in each column of the second set. Each disc shows its own value.',start:`In the second set, count the hundreds discs, then the tens discs, then the ones discs.`,
    steps:[['Read the discs of the second set.',`${place(b)} = ${B}`],['Write the number.',`${B}`]],slips:[{value:A,slip:'the first number was read',say:'That is the first set. Read the second set.'},{value:C,slip:'both sets were added',say:'The question asks for the second set only.'}]});
   const wrong:string[]=[];
   for(const c of m.r.shuffle([0,1,2]))for(const s of m.r.shuffle([-1,1])){const nd=b[c]+s,nb=B+s*VAL[c];if(nd>=1&&nd<=9&&!wrong.includes(`${A} + ${nb} = ${A+nb}`))wrong.push(`${A} + ${nb} = ${A+nb}`);}
   return m.choose({ask:'Which addition equation does the picture show?',context:['H is hundreds, T is tens and O is ones. The first set shows the first number. The second set shows the second number.'],picture:pic,answer:`${A} + ${B} = ${C}`,
    clue:'Read each set of discs as a number, then add the two numbers.',start:'Count the hundreds, tens and ones discs in the first set. Then do the same for the second set.',
    steps:[['Read the first set.',`${place(a)} = ${A}`],['Read the second set.',`${place(b)} = ${B}`],['Add them.',`${A} + ${B} = ${C}`]],
    slips:[{value:wrong[0],slip:'the second set was read wrongly',say:'Check the second set again, one column at a time.'}]},wrong.slice(0,3));
  }},

 {id:'p2-three-cards-equation',family:'read:p2-003',from:[7387,15697],title:'Pick three numbers that make a true equation',objective:'Choose three numbers from a set with extra numbers to make a true multiplication, division or addition equation.',skillIds:['P2.S.MD.01','P2.S.MD.04'],
  make:m=>{
   const v=m.variant(3),T=[2,3,4,5,10],count=(s:number[])=>{let n=0;for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)for(let k=0;k<s.length;k++)if(k!==i&&k!==j&&(v===2?s[i]+s[j]===s[k]:s[i]*s[j]===s[k]))n++;return n;};
   const set=m.until(()=>{
    let x:number,y:number,z:number;
    if(v===2){x=m.r.int(6,30);y=m.r.int(6,30);z=x+y;}else{x=m.r.pick(T);y=m.r.int(2,9);z=x*y;}
    const extra=[0,0,0].map(()=>v===2?m.r.int(5,60):m.r.int(2,60));
    return {x,y,z,s:m.r.shuffle([x,y,z,...extra])};
   },d=>new Set(d.s).size===6&&count(d.s)===1);
   const {x,y,z,s}=set,ctx=`The number cards are ${s.slice(0,5).join(', ')} and ${s[5]}.`;
   if(v===0)return m.ask({ask:'Use three of the cards to make a multiplication equation. Use each card only once. What is the answer of your multiplication?',context:[ctx],answer:z,
    clue:'Look for two cards that multiply to give a third card. Try the times tables.',start:`Try ${Math.min(x,y)} times each of the other cards and see if you get another card.`,
    steps:[['Find two cards whose product is also a card.',`${x} × ${y} = ${z}`],['The answer of the multiplication is the third card.',`${z}`]],slips:[{value:x+y,slip:'the two cards were added',say:'Multiply the two cards instead of adding them.'}]});
   if(v===1)return m.ask({ask:'Use three of the cards to make a division equation. Use each card only once. Which card is the number that is divided?',context:[ctx],answer:z,
    clue:'A division fact comes from a multiplication fact. Look for two cards that multiply to give a third card.',start:`Try ${Math.min(x,y)} times each of the other cards and see if you get another card.`,
    steps:[['Find a multiplication fact from the cards.',`${x} × ${y} = ${z}`],['Turn it into a division.',`${z} ÷ ${x} = ${y}`],['The number that is divided is the biggest card used.',`${z}`]],slips:[{value:x,slip:'the divisor was chosen',say:'The number that is divided comes first in the division, and it is the biggest of the three.'}]});
   return m.ask({ask:'Use three of the cards to make an addition equation. Use each card only once. What is the sum?',context:[ctx],answer:z,
    clue:'The sum is the biggest of the three cards. Look for two cards that add up to another card.',start:`Try adding ${Math.min(x,y)} to each of the other cards and see if you get another card.`,
    steps:[['Find two cards that add up to a third card.',`${x} + ${y} = ${z}`],['The sum is the third card.',`${z}`]],slips:[{value:x,slip:'one of the numbers added was given',say:'The sum is the result of the addition, the biggest of the three.'}]});
  }},

 {id:'p2-cards-count-numbers',family:'read:p2-005',from:[21184,4177],title:'Count the numbers made from digit cards',objective:'Count how many even or odd 3-digit numbers can be made from three digit cards, or how many 2-digit numbers fit a digit rule.',skillIds:['P2.S.WN.02','P2.S.WN.06'],
  make:m=>{
   const v=m.variant(3);
   if(v<2){
    const even=v===0,d=m.until(()=>m.r.shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,3),x=>{const n=list(x,even);return n.length>=2&&n.length<=4;});
    const L=list(d,even),zero=d.includes(0),kind=even?'even':'odd';
    return m.ask({ask:`How many different 3-digit ${kind} numbers can be made using all three cards?`,context:[`There are three digit cards: ${d[0]}, ${d[1]} and ${d[2]}.${zero?' A 3-digit number cannot start with 0.':''}`],answer:L.length,
     clue:`A number is ${kind} if its ones digit is ${kind}. Choose the ones digit first, then arrange the other two cards.`,start:`Look for the ${kind} cards. Put one of them in the ones place, then try the other two cards in the tens and hundreds places.`,
     steps:[[`Fix an ${kind} card in the ones place and arrange the others. List every number.`,L.join(', ')],['Count the numbers in the list.',`${L.length}`]],
     slips:[{value:L.length+1,slip:'a number was counted that cannot be made',say:zero?'Check that no number starts with 0.':'Check that every number you listed ends with the right kind of digit.'},{value:L.length-1,slip:'one number was missed',say:'List the numbers in order so none is missed.'}]});
   }
   if(m.r.int(0,1)===0){
    const S=m.r.int(4,9),L:number[]=[];for(let n=10;n<100;n++)if(Math.floor(n/10)+n%10===S)L.push(n);
    return m.ask({ask:`How many 2-digit numbers have digits that add up to ${S}?`,answer:L.length,clue:'Try each tens digit from 1 upwards. Find the ones digit that makes the digits add up to the total.',start:`If the tens digit is 1, the ones digit must be ${S-1}. Carry on with tens digit 2, 3 and so on.`,
     steps:[['List the numbers for each tens digit.',L.join(', ')],['Count them.',`${L.length}`]],slips:[{value:L.length-1,slip:'a number with a ones digit of 0 was missed',say:`Do not forget ${S*10}, where the ones digit is 0.`}]});
   }
   const k=m.r.int(2,6),L:number[]=[];for(let n=10;n<100;n++)if(Math.floor(n/10)-n%10===k)L.push(n);
   return m.ask({ask:`How many 2-digit numbers have a tens digit that is ${k} more than the ones digit?`,answer:L.length,clue:'Try each ones digit from 0 upwards. Add the amount to get the tens digit.',start:`If the ones digit is 0, the tens digit is ${k}, so the number is ${k*10}. Carry on with ones digit 1, 2 and so on.`,
    steps:[['List the numbers for each ones digit while the tens digit stays at 9 or less.',L.join(', ')],['Count them.',`${L.length}`]],slips:[{value:L.length-1,slip:'the number with ones digit 0 was missed',say:`Do not forget ${k*10}, where the ones digit is 0.`}]});
   function list(d:number[],ev:boolean){const out:number[]=[];for(const [a,b,c] of perms3(d))if(a!==0&&(c%2===0)===ev)out.push(a*100+b*10+c);return out.sort((x,y)=>x-y);}
   function perms3(d:number[]){return [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(p=>p.map(i=>d[i]));}
  }},

 {id:'p2-pairs-from-total',family:'read:p2-007',from:[32214,5258],title:'Two kinds of container counted from the total',objective:'Use the number of items in one container of each kind to find how many of one kind there are from a combined total.',skillIds:['P2.S.MD.01','P2.S.AS.01'],
  make:m=>{
   const v=m.variant(4),it=m.r.pick([{s:'vase',p:'vases',i:'flowers'},{s:'box',p:'boxes',i:'pens'},{s:'bag',p:'bags',i:'apples'},{s:'basket',p:'baskets',i:'oranges'},{s:'tray',p:'trays',i:'eggs'},{s:'plate',p:'plates',i:'cookies'}]);
   const a=m.r.int(2,5),b=m.r.int(a+1,6),n=m.r.int(3,9),k=v>=2?m.r.int(1,3):0,T=a*n+b*(n+k);
   const ctx=[`Each red ${it.s} has ${a} ${it.i}. Each blue ${it.s} has ${b} ${it.i}.`,k?`There ${k===1?'is':'are'} ${k} more blue ${k===1?it.s:it.p} than red ${it.p}.`:`There are the same number of red ${it.p} and blue ${it.p}.`,`There are ${T} ${it.i} in all.`];
   const steps:[string,string][]=k?[[`The ${cnt(k,'extra blue '+it.s,'extra blue '+it.p)} hold ${it.i} that are not in a pair.`,`${k} × ${b} = ${k*b}`],['Take them away from the total.',`${T} − ${k*b} = ${T-k*b}`],[`The rest is made of pairs. Each pair holds ${a} + ${b} = ${a+b} ${it.i}. Divide.`,`${T-k*b} ÷ ${a+b} = ${n}`]]:[[`Think of one red and one blue ${it.s} as a pair. Add what they hold.`,`${a} + ${b} = ${a+b}`],['Find how many pairs make the total.',`${T} ÷ ${a+b} = ${n}`]];
   const red=v===0||v===2,ans=v===1?b*n:red?n:n+k;
   const ask=v===1?`How many ${it.i} are in the blue ${it.p}?`:red?`How many red ${it.p} are there?`:`How many blue ${it.p} are there?`;
   if(v===1)steps.push(['Each blue one holds '+b+' '+it.i+'.',`${n} × ${b} = ${n*b}`]);
   if(v===3)steps.push(['There are more blue ones than red.',`${n} + ${k} = ${n+k}`]);
   return m.ask({ask,context:ctx,answer:ans,unit:v===1?it.i:it.p,clue:'Put one red and one blue together to make a pair. Each pair holds the same number.',start:`Add the ${it.i} in one red ${it.s} and one blue ${it.s}.`,steps,
    slips:[k?{value:T/(a+b),slip:'the extra blue ones were not taken into account',say:'The red and blue are not equal in number. Take away the extra ones first.'}:{value:n,slip:'the number of pairs was given',say:'That is the number of pairs. Now find what the question asks for.'},{value:n*a,slip:'the items in the red ones were given',say:'Check which kind the question asks about.'},{value:T-n*a,slip:'the wrong kind was counted',say:'Read the last line of the question again to see which kind to count.'}]});
  }},

 {id:'p2-queue-two-ranks',family:'read:p2-009',from:[56411,71510],title:'How many in the line from two ranks and the gap',objective:'Find the size of a queue or a row from the places of two people, counting from opposite ends, and the number between them.',skillIds:['P2.S.WN.01','P2.S.AS.01'],
  make:m=>{
   const v=m.variant(3),a=m.r.int(2,9),c=m.r.int(2,6),b=v===1?m.r.int(2,7):m.r.int(1,7),total=a+c+b;
   const back=(n:number)=>n===1?'last':n===2?'second last':`${ord(n)} from the back`;
   const [A,B]=two(m.r),[col1,col2]=m.r.shuffle(['red','blue','green','yellow']).slice(0,2);
   const one=v===2?`The ${col1} book`:A,two2=v===2?`the ${col2} book`:B,noun=v===2?'books':'people';
   const steps:[string,string][]=[[`${one} is at place ${a}.`,`${a}`],[`Add the ${c} ${noun} between them and one more for ${two2}.`,`${a} + ${c} + 1 = ${a+c+1}`]];
   if(v===1)return m.ask({ask:`How many people were behind ${B}?`,context:[`${A} was ${ord(a)} in a queue, counting from the front.`,`There were ${c} people between ${A} and ${B}.`,`There were ${total} people in the queue.`],answer:b-1,unit:'people',
    clue:'Count everyone up to and including the second person. What is left is behind that person.',start:`${A} is ${ord(a)}. Add the ${c} people between and ${B} to see where ${B} stands.`,
    steps:[...steps,['Take this from the whole queue.',`${total} − ${a+c+1} = ${b-1}`]],slips:[{value:total-a-c,slip:'the second person was not counted',say:`Count ${B} as well before taking away.`}]});
   const back2=`${v===2?`The ${col2} book`:B} was ${back(b)} ${v===2?'':'in the same queue'}`.trim();
   const ctx=v===2?[`The ${col1} book was ${ord(a)} from the left end of a shelf.`,`The ${col2} book was ${b===1?'the last book':ord(b)+' from the right end'}${b===1?' on the right':''}.`,`There were ${c} books between the two books.`]:[`${A} was ${ord(a)} in a queue, counting from the front.`,`${back2}.`,`There were ${c} people between ${A} and ${B}.`];
   return m.ask({ask:v===2?'How many books were on the shelf?':'How many people were in the queue?',context:ctx,answer:total,unit:v===2?'books':'people',
    clue:'Add the places from both ends. Those between must be counted too, and none twice.',start:`Count from the first end up to the second one: ${a} + ${c} + 1. Then add those after the second one.`,
    steps:[...steps,[b-1===0?`Nothing comes after ${two2}, so that is the whole line.`:`${b-1} more ${noun} come after ${two2}. Add them.`,b-1===0?`${total}`:`${a+c+1} + ${b-1} = ${total}`]],
    slips:[{value:a+c+b+1,slip:'the second person was counted twice',say:`The place counted from the other end already includes ${v===2?'that book':B}.`},{value:a+c+b-1,slip:'one person was missed',say:'Count both of them as well as those between.'},{value:a+b,slip:'the people between were forgotten',say:'Add those between them too.'}]});
  }},

 {id:'p2-times-as-long-picture',family:'read:p2-010',from:[38444,14877],title:'How many times as long from a picture',objective:'Read two lengths from a ruler or two heights from stacked squares, then divide to find how many times as much one is as the other.',skillIds:['P2.S.MD.01','P2.S.MEASURE.01'],
  make:m=>{
   if(m.variant(2)===0){
    const r=m.r.pick([2,3,4,5]),s=m.until(()=>m.r.int(1,7),x=>x*r<=12),L=s*r,[n1,n2]=m.r.shuffle(['ribbon','straw','stick','string','paper strip','rope']).slice(0,2);
    const swap=m.r.int(0,1)===1,rows=swap?[[n2,s],[n1,L]]:[[n1,L],[n2,s]];
    const items:FigureItem[]=[{k:'line',p:[[0,0],[12.4,0]]}];
    for(let i=0;i<=12;i++)items.push({k:'line',p:[[i,0],[i,0.5]]},{k:'text',at:[i,-0.9],t:String(i)});
    rows.forEach(([nm,len],i)=>{const y=2.4+i*3.6;items.push({k:'poly',p:rect(0,y,len as number,1.2),fill:i?'b':'a'},{k:'text',at:[((len as number)/2),y+2.1],t:String(nm)});});
    return m.ask({ask:`The ${n1} is how many times as long as the ${n2}?`,context:['Both things start at 0 on the ruler. The ruler is in centimetres.'],picture:figure(`A ruler from 0 to 12 cm. A ${rows[0][0]} is drawn above a ${rows[1][0]}, both starting at 0. The ${rows[0][0]} ends at ${rows[0][1]} cm and the ${rows[1][0]} ends at ${rows[1][1]} cm.`,items),answer:r,unit:'times',
     clue:'Read the length of each thing on the ruler. Divide the longer length by the shorter length.',start:`The ${n1} ends at ${L} cm and the ${n2} ends at ${s} cm.`,
     steps:[[`Read the length of the ${n1}.`,`${L} cm`],[`Read the length of the ${n2}.`,`${s} cm`],['Divide the first length by the second.',`${L} ÷ ${s} = ${r}`]],slips:[{value:L-s,slip:'the lengths were subtracted',say:'"Times as long" asks how many of the short length fit into the long one. Divide.'}]});
   }
   const r=m.r.pick([2,3,4,5]),s=m.until(()=>m.r.int(1,4),x=>x*r<=12),[A,B]=m.r.shuffle(['A','B']);
   const items:FigureItem[]=[];
   for(let j=0;j<s*r;j++)items.push({k:'poly',p:rect(0,j,1,1),fill:'a'});
   for(let j=0;j<s;j++)items.push({k:'poly',p:rect(3,j,1,1),fill:'b'});
   items.push({k:'text',at:[0.5,-0.8],t:`Tower ${A}`},{k:'text',at:[3.5,-0.8],t:`Tower ${B}`});
   return m.ask({ask:`Tower ${A} is how many times as tall as Tower ${B}?`,context:['Every square is the same size.'],picture:figure(`Two towers of equal squares. Tower ${A} has ${s*r} squares. Tower ${B} has ${s} ${s===1?'square':'squares'}.`,items),answer:r,unit:'times',
    clue:'Count the squares in each tower. Divide the taller count by the shorter count.',start:`Tower ${A} has ${s*r} squares. Tower ${B} has ${s} ${s===1?'square':'squares'}.`,
    steps:[[`Count the squares in Tower ${A}.`,`${s*r}`],[`Count the squares in Tower ${B}.`,`${s}`],['Divide the first by the second.',`${s*r} ÷ ${s} = ${r}`]],slips:[{value:s*r-s,slip:'the numbers of squares were subtracted',say:'"Times as tall" asks how many of the short tower fit into the tall one. Divide.'}]});
  }},

 {id:'p2-choose-bar-model',family:'read:p2-011',from:[4183,51286],title:'Choose the bar model that matches a story',objective:'Match the whole, the parts and the unknown of a word problem to the correct labelled bar model.',skillIds:['P2.S.AS.01'],
  make:m=>{
   const kind:Kind=(['part','more','total'] as Kind[])[m.variant(3)],[P,Q]=two(m.r);
   let ctx:string[],ask:string,vals:number[],correct:string[],names:string[],say:string,steps:[string,string][];
   if(kind==='part'){
    const T=m.r.int(10,30)*10,x=m.until(()=>m.r.int(3,T/10-3)*10,y=>y/T>=.35&&y/T<=.65&&y!==T-y),y=T-x;
    ctx=[`${P} and ${Q} spent $${T} altogether. ${P} spent $${x}.`];ask=`Which model shows how much ${Q} spent?`;vals=[T,x];correct=[`$${T}`,`$${x}`,'?'];names=[P,Q];say='The whole goes in the long bar. The parts go below it.';
    steps=[['The total is the whole, so it goes in the long bar on top.',`$${T}`],[`The parts are what ${P} and ${Q} spent. ${P}'s part is known and ${Q}'s part is the question mark.`,`$${x} and ?`],['Choose the model with these labels.',`$${T} − $${x} = $${y}`]];
   }else if(kind==='more'){
    const a=m.r.int(10,20)*10,d=m.until(()=>m.r.int(3,9)*10,y=>y/a>=.3&&y/a<=.5);
    ctx=[`${P} has ${a} stickers. ${P} has ${d} more stickers than ${Q}.`];ask=`Which model shows the stickers ${Q} has?`;vals=[a,d];correct=[`${a}`,'?',`${d}`];names=[P,Q];say='The one with more has the longer bar. The difference is the gap between the bars.';
    steps=[[`${P} has more, so ${P}'s bar is longer. It is labelled ${a}.`,`${a}`],[`${Q}'s bar is shorter. It is the question mark. The gap is ${d}.`,`? and ${d}`],['Choose the model with these labels.',`${a} − ${d} = ${a-d}`]];
   }else{
    const d=m.r.int(4,9)*10,t=m.until(()=>m.r.int(3,11)*10,x=>x!==d&&x/(x+d)>=.3&&x/(x+d)<=.7);
    ctx=[`${P} has ${t} marbles. ${Q} has ${d} more marbles than ${P}.`];ask='Which model shows how many marbles they have in all?';vals=[t,d];correct=[`${t}`,'?',`${d}`];names=[P,Q];say='Both bars start the same length. The extra part is added on to the second bar.';
    steps=[[`${Q}'s bar is as long as ${P}'s bar, with ${d} more added on.`,`${t} and ${d}`],['The total of both bars is the question mark, drawn beside both bars.',`?`],['Choose the model with these labels.',`${t} + ${t} + ${d} = ${t+t+d}`]];
   }
   const pos=m.r.int(0,3),wrong=m.r.shuffle(PERMS).slice(0,3).map(p=>p.map(i=>correct[i])),opts:string[][]=[];
   let w=0;for(let i=0;i<4;i++)opts.push(i===pos?correct:wrong[w++]);
   const items:FigureItem[]=[];opts.forEach((o,i)=>items.push(...model(kind,(i%2)*80,i<2?40:0,i+1,o,vals,names)));
   const desc=opts.map((o,i)=>`Model ${i+1} has labels ${o.join(', ')}.`).join(' ');
   return m.ask({ask,context:ctx,picture:figure(`Four bar models numbered 1 to 4 for ${names[0]} and ${names[1]}. The question mark shows the unknown. ${desc}`,items),answer:String(pos+1),extra:{choices:['1','2','3','4']},
    clue:say,start:`Find ${kind==='part'?'the whole':kind==='more'?'who has more':'the bar with the extra'} in the story, then look at where the known numbers are placed in each model.`,steps,
    slips:[{value:String(((pos+1)%4)+1),slip:'a model with labels in the wrong places was chosen',say:'Check which bar holds the whole or the bigger amount, and where the question mark belongs.'}]});
  }},

 {id:'p2-undo-division-clue',family:'read:p2-012',from:[49630,73813],title:'Find the number from a division clue, then divide again',objective:'Undo a division or a division and an addition to find the hidden number, then use it in another step.',skillIds:['P2.S.MD.02','P2.S.MD.04'],
  make:m=>{
   const v=m.variant(3),T=[2,3,4,5,10];
   if(v===0){
    const {a,q,b}=m.until(()=>({a:m.r.pick(T),q:m.r.int(2,9),b:m.r.pick(T)}),d=>d.a!==d.b&&(d.a*d.q)%d.b===0&&d.a*d.q<=100&&![d.a,d.b,d.q].includes(d.a*d.q/d.b)),n=a*q;
    return m.ask({ask:`What do I get when I divide my number by ${b}?`,context:[`I am thinking of a number. When I divide it by ${a}, I get ${q}.`],answer:n/b,clue:'Division undoes multiplication. Multiply the answer by the number you divided by to get the hidden number.',start:`The hidden number is ${q} × ${a}.`,
     steps:[['Multiply to find my number.',`${q} × ${a} = ${n}`],[`Divide my number by ${b}.`,`${n} ÷ ${b} = ${n/b}`]],slips:[{value:q,slip:'the first answer was given',say:'That is what you get when dividing by the first number. Find the hidden number first.'},{value:q*b,slip:'the answer was multiplied by the wrong number',say:`First find my number. Then divide it by ${b}.`}]});
   }
   if(v===1){
    const {a,q,c}=m.until(()=>({a:m.r.pick(T),q:m.r.int(2,9),c:m.r.int(2,9)}),d=>d.a*d.q!==d.q+d.c&&d.a*d.q<=100),n=a*q;
    return m.ask({ask:'What number am I thinking of?',context:[`I am thinking of a number. I divide it by ${a}. Then I add ${c}. My answer is ${q+c}.`],answer:n,clue:'Work backwards. Undo the last step first, then undo the division.',start:`Undo adding ${c} by taking ${c} away from ${q+c}.`,
     steps:[[`Undo the adding. Take ${c} away.`,`${q+c} − ${c} = ${q}`],[`Undo the division. Multiply by ${a}.`,`${q} × ${a} = ${n}`]],slips:[{value:q,slip:'only the adding was undone',say:`${q} is the number after dividing. Multiply it by ${a} to get back.`},{value:(q+c)*a,slip:'the steps were undone in the wrong order',say:'Undo the last step first. The last step was adding.'}]});
   }
   const a=m.r.pick([2,3,4,5]),b=m.r.pick([2,3,4,5]),q=m.r.int(2,5),n=a*b*q;
   return m.ask({ask:'What number am I thinking of?',context:[`I am thinking of a number. I divide it by ${a}. Then I divide that answer by ${b}. My final answer is ${q}.`],answer:n,clue:'Work backwards. Multiply by the numbers you divided by, in the opposite order.',start:`Undo the last division first. Multiply ${q} by ${b}.`,
    steps:[[`Undo the last division.`,`${q} × ${b} = ${q*b}`],['Undo the first division.',`${q*b} × ${a} = ${n}`]],slips:[{value:q*b,slip:'only one division was undone',say:'There were two divisions. Undo both.'}]});
  }},

 {id:'p2-free-items-back',family:'read:p2-017',from:[31971,49640],title:'How many were bought, from the free items received',objective:'Use a shop offer of free items for each full group bought to work back from the free items received to the number bought.',skillIds:['P2.S.MD.01','P2.S.MD.02'],
  make:m=>{
   const v=m.variant(2),g=m.r.pick([2,3,4,5,10]),f=m.r.int(1,Math.min(4,g-1)),k=m.r.int(2,9),[P]=two(m.r),F=k*f;
   if(v===0){
    const it=m.r.pick([{b:'cakes',fr:'cookies',s:'cookie'},{b:'mangoes',fr:'oranges',s:'orange'},{b:'books',fr:'bookmarks',s:'bookmark'},{b:'pencils',fr:'erasers',s:'eraser'},{b:'sandwiches',fr:'biscuits',s:'biscuit'}]);
    return m.ask({ask:`How many ${it.b} did ${P} buy?`,context:[`A shop gives ${cnt(f,it.s,it.fr)} free for every ${g} ${it.b} bought.`,`${P} bought the ${it.b} in full groups of ${g}, with none left over. ${P} got ${cnt(F,it.s,it.fr)} free.`],answer:k*g,unit:it.b,
     clue:'Each full group of items bought gives the same number of free items. Find how many groups there were.',start:`Each group gives ${f} free. Divide ${F} by ${f} to find the number of groups.`,
     steps:[['Find the number of groups.',`${F} ÷ ${f} = ${k}`],['Each group has this many items. Multiply.',`${k} × ${g} = ${k*g}`]],slips:[{value:k,slip:'only the number of groups was given',say:`Each group has ${g} items. Multiply the groups by ${g}.`},{value:F*g,slip:'the free items were multiplied by the group size',say:'First find how many groups gave those free items.'}]});
   }
   const it=m.r.pick([{n:'pens',s:'pen'},{n:'stickers',s:'sticker'},{n:'rulers',s:'ruler'},{n:'cupcakes',s:'cupcake'}]);
   return m.ask({ask:`How many ${it.n} did ${P} have altogether, with the free ones?`,context:[`A shop gives ${cnt(f,'more '+it.s,'more '+it.n)} free for every ${g} ${it.n} bought.`,`${P} bought the ${it.n} in full groups of ${g}, with none left over. ${P} got ${cnt(F,it.s,it.n)} free.`],answer:k*(g+f),unit:it.n,
    clue:'Find the number of groups from the free items. Then add the bought items and the free items.',start:`Each group gives ${f} free. Divide ${F} by ${f} to find the number of groups.`,
    steps:[['Find the number of groups.',`${F} ÷ ${f} = ${k}`],['Find the number bought.',`${k} × ${g} = ${k*g}`],['Add the free ones.',`${k*g} + ${F} = ${k*g+F}`]],slips:[{value:k*g,slip:'only the items bought were given',say:'The question asks for all of them, with the free ones.'},{value:k,slip:'only the number of groups was given',say:'Find the items in all the groups, then add the free items.'}]});
  }},

 {id:'p2-equal-transfer-back',family:'read:p2-018',from:[71766,76401],title:'Find the start from a transfer that makes them equal',objective:'Work back from a transfer that made two amounts equal to find what one of them was at the start, or the amount each had at the end.',skillIds:['P2.S.AS.01'],
  make:m=>{
   const v=m.variant(3),[P,Q]=two(m.r),t=m.r.int(3,15),R=m.r.int(8,40),G=R+2*t,liquid=m.r.int(0,1)===1,thing=m.r.pick(['marbles','stickers','beads']);
   const giverKnown=v===0||(v===2&&m.r.int(0,1)===0),A=liquid?'Tank A':P,B=liquid?'Tank B':Q,known=giverKnown?G:R,who=giverKnown?A:B;
   const first=liquid?`${who} has ${known} ℓ of water.`:`${who} has ${known} ${thing}.`;
   const move=liquid?`Then ${t} ℓ of water is poured from Tank A into Tank B.`:`${A} gives ${t} ${thing} to ${B}.`;
   const end=liquid?'Now both tanks have the same amount of water.':`Now ${A} and ${B} have the same number of ${thing}.`;
   const ask=v===2?(liquid?'How many litres of water are in each tank now?':`How many ${thing} does each of them have now?`):liquid?`How many litres of water were in ${v===0?B:A} at first?`:`How many ${thing} did ${v===0?B:A} have at first?`;
   const ans=v===0?R:v===1?G:giverKnown?G-t:R+t;
   const steps:[string,string][]=giverKnown?[[`${A} gave away ${t}. Find what ${A} has in the end.`,`${G} − ${t} = ${G-t}`]]:[[`${B} got ${t} more. Find what ${B} has in the end.`,`${R} + ${t} = ${R+t}`]];
   if(v===2)steps.push(['Both have the same amount in the end.',`${ans}`]);
   else if(giverKnown)steps.push([`${B} has the same in the end, after getting ${t}. Take ${t} away to find what ${B} had at first.`,`${G-t} − ${t} = ${R}`]);
   else steps.push([`${A} has the same in the end, after giving away ${t}. Add ${t} to find what ${A} had at first.`,`${R+t} + ${t} = ${G}`]);
   return m.ask({ask,context:[first,move,end],answer:ans,unit:liquid?'ℓ':thing,clue:'After the move both amounts are equal. Find what each has in the end, then undo the move.',
    start:giverKnown?`${A} had ${G} and gave away ${t}. Find what ${A} has in the end.`:`${B} had ${R} and got ${t} more. Find what ${B} has in the end.`,steps,
    slips:v===2?[{value:known,slip:'the amount at first was given',say:'That is the amount before the move. Use the move to find the end.'}]:[{value:giverKnown?G-t:R+t,slip:'the amount at the end was given',say:'That is what each has in the end. Undo the move to find the start.'}]});
  }},

 {id:'p2-price-multiple-basket',family:'read:p2-019',from:[13678,82668],title:'Price of one item when one costs several times another',objective:'Write each item as units of the cheaper item, divide the bill by the units to find one price, then price an item or a new basket.',skillIds:['P2.S.MD.01','P2.S.AS.01'],
  make:m=>{
   const v=m.variant(3),it=m.r.pick([{c:'eraser',cs:'erasers',e:'notebook',es:'notebooks'},{c:'drink',cs:'drinks',e:'burger',es:'burgers'},{c:'sticker',cs:'stickers',e:'book',es:'books'},{c:'pencil',cs:'pencils',e:'ruler',es:'rulers'},{c:'sweet',cs:'sweets',e:'cake',es:'cakes'}]),[P]=two(m.r);
   const k=m.r.pick([2,3,4]),u=m.r.int(1,5),ne=m.r.int(1,2),nc=m.r.int(1,4),T=u*(k*ne+nc),times=k===2?'twice':`${k} times`;
   const ne2=m.until(()=>m.r.int(1,4),x=>x!==ne),nc2=m.r.int(1,4),T2=u*(k*ne2+nc2);
   const units=k*ne+nc,ctx=[`A ${it.e} costs ${times} as much as a ${it.c}.`,`${P} buys ${cnt(ne,it.e,it.es)} and ${cnt(nc,it.c,it.cs)} for $${T}.`];
   const base:[string,string][]=[[`Think of a ${it.e} as ${k} ${it.cs}. Count the ${it.cs} in all.`,`${ne} × ${k} + ${nc} = ${units}`],[`Divide the cost by the number of ${it.cs}.`,`$${T} ÷ ${units} = $${u}`]];
   const slips=[{value:T/(ne+nc),slip:'every item was treated as costing the same',say:`A ${it.e} costs more than a ${it.c}. Count each ${it.e} as ${k} ${it.cs}.`}];
   if(v===0)return m.ask({ask:`How much does one ${it.c} cost?`,context:ctx,answer:u,unit:'dollars',clue:`Write the dearer item as units of the cheaper item. Then divide the cost by the total units.`,start:`Think of one ${it.e} as a number of ${it.cs}.`,steps:base,slips});
   if(v===1)return m.ask({ask:`How much does one ${it.e} cost?`,context:ctx,answer:k*u,unit:'dollars',clue:'Write the dearer item as units of the cheaper item. Find one unit, then multiply.',start:`Think of one ${it.e} as a number of ${it.cs}.`,steps:[...base,[`A ${it.e} costs ${k} times as much.`,`${k} × $${u} = $${k*u}`]],slips:[...slips,{value:u,slip:'the price of the cheaper item was given',say:`That is one ${it.c}. The question asks about a ${it.e}.`}]});
   return m.ask({ask:`How much would ${cnt(ne2,it.e,it.es)} and ${cnt(nc2,it.c,it.cs)} cost?`,context:ctx,answer:T2,unit:'dollars',clue:'Find the price of one unit first. Then count the units in the new set.',start:`Think of one ${it.e} as a number of ${it.cs}.`,
    steps:[...base,['Count the units in the new set.',`${ne2} × ${k} + ${nc2} = ${k*ne2+nc2}`],['Multiply by the price of one unit.',`${k*ne2+nc2} × $${u} = $${T2}`]],slips:[{value:T,slip:'the first bill was given',say:'That is the first bill. Price the new set.'}]});
  }},

 {id:'p2-two-numbers-sum-clue',family:'read:p2-020',from:[74050,73273],title:'Two numbers from their sum and another clue',objective:'List the pairs of numbers with a given sum, then use a second clue to pick the only pair that fits.',skillIds:['P2.S.AS.01','P2.S.MD.01'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const S=m.r.int(6,12),a=m.r.int(2,Math.floor((S-1)/2)),b=S-a;
    return m.pair({ask:'What are the two numbers?',context:[`I am thinking of two whole numbers. Their sum is ${S} and their product is ${a*b}.`],clue:'List pairs of numbers that add to the sum. Multiply each pair to see which gives the product.',start:`Try 1 and ${S-1}, then 2 and ${S-2}, and so on.`,
     steps:[['List the pairs that add to the sum and find each product.',Array.from({length:Math.floor(S/2)},(_,i)=>`${i+1} × ${S-i-1} = ${(i+1)*(S-i-1)}`).join(', ')],['Choose the pair with the right product.',`${a} and ${b}`]],
     slips:[]},[String(a),String(b)],['Smaller number','Bigger number']);
   }
   const d=m.r.pick([2,3,4,5]),pk=m.until(()=>{const S=m.r.int(7,15);const good:number[][]=[];for(let x=1;x<S/2;x++)if((S-x)%d===0)good.push([x,S-x]);return {S,good};},p=>p.good.length===1);
   const [a,b]=pk.good[0],S=pk.S;
   return m.pair({ask:'What are the two numbers?',context:[`I am thinking of two whole numbers. Their sum is ${S}. The bigger number can be divided by ${d} with nothing left over.`],clue:'List the pairs of numbers that add to the sum. Check which bigger number is in the times table.',start:`Try 1 and ${S-1}, then 2 and ${S-2}, and so on. Is the bigger number in the ${d} times table?`,
    steps:[['List the pairs and look at the bigger number.',Array.from({length:Math.floor((S-1)/2)},(_,i)=>`${i+1} and ${S-i-1}`).join(', ')],[`Keep the pair whose bigger number is in the ${d} times table.`,`${a} and ${b}`]]},[String(a),String(b)],['Smaller number','Bigger number']);
  }},

 {id:'p2-combine-digit-values',family:'read:p2-028',from:[61713,13948],title:'Add or subtract the values of digits',objective:'Find the value of digits by their places, then find their difference, or add the values of one digit in two numbers.',skillIds:['P2.S.WN.02'],
  make:m=>{
   const v=m.variant(3);
   const three=()=>m.until(()=>m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,3),()=>true),val=(d:number,i:number)=>d*VAL[i];
   if(v===0){
    const d=three(),n=readNum(d),[i,j]=m.r.pick([[0,2],[0,1],[1,2]]),A=val(d[i],i),B=val(d[j],j);
    return m.ask({ask:`What is the difference between the value of the digit ${d[i]} and the value of the digit ${d[j]} in ${n}?`,answer:A-B,clue:'The value of a digit depends on its place: hundreds, tens or ones.',start:`In ${n}, the digit ${d[i]} is in the ${COLS[i].toLowerCase()} place.`,
     steps:[[`Find the value of the digit ${d[i]}.`,`${A}`],[`Find the value of the digit ${d[j]}.`,`${B}`],['Take the smaller value from the bigger value.',`${A} − ${B} = ${A-B}`]],slips:[{value:d[i]-d[j],slip:'only the digits were subtracted',say:'Use the value of each digit, which depends on its place.'}]});
   }
   if(v===1){
    const d=three(),n=readNum(d),[i,j]=m.r.pick([[0,2],[0,1],[1,2]]),A=val(d[i],i),B=val(d[j],j);
    return m.ask({ask:`What is the sum of the value of the digit ${d[i]} and the value of the digit ${d[j]} in ${n}?`,answer:A+B,clue:'The value of a digit depends on its place: hundreds, tens or ones.',start:`In ${n}, the digit ${d[i]} is in the ${COLS[i].toLowerCase()} place.`,
     steps:[[`Find the value of the digit ${d[i]}.`,`${A}`],[`Find the value of the digit ${d[j]}.`,`${B}`],['Add the two values.',`${A} + ${B} = ${A+B}`]],slips:[{value:d[i]+d[j],slip:'only the digits were added',say:'Use the value of each digit, which depends on its place.'}]});
   }
   const dg=m.r.int(1,9),others=(): number[]=>m.r.shuffle([1,2,3,4,5,6,7,8,9].filter(x=>x!==dg)).slice(0,2),[i,j]=m.r.pick([[0,1],[0,2],[1,2],[2,0],[1,0],[2,1]]);
   const mk=(at:number)=>{const o=others(),d=[0,0,0];let k=0;for(let p=0;p<3;p++)d[p]=p===at?dg:o[k++];return d;};
   const n1=readNum(mk(i)),n2=readNum(mk(j));
   return m.ask({ask:`What is the sum of the values of the digit ${dg} in the numbers ${n1} and ${n2}?`,answer:val(dg,i)+val(dg,j),clue:'The value of a digit depends on its place: hundreds, tens or ones.',start:`In ${n1}, the digit ${dg} is in the ${COLS[i].toLowerCase()} place.`,
    steps:[[`Value of the digit ${dg} in ${n1}.`,`${val(dg,i)}`],[`Value of the digit ${dg} in ${n2}.`,`${val(dg,j)}`],['Add the two values.',`${val(dg,i)} + ${val(dg,j)} = ${val(dg,i)+val(dg,j)}`]],slips:[{value:dg*2,slip:'the digit was added to itself',say:'Use the value of the digit in each place, not the digit itself.'}]});
  }},

 {id:'p2-sum-odd-between',family:'read:p2-029',from:[39028,13940],title:'Add the odd or even numbers between two numbers',objective:'List the odd or even numbers that lie strictly between two numbers and add them.',skillIds:['P2.S.WN.06','P2.S.AS.01'],
  make:m=>{
   const odd=m.variant(2)===0,lo=m.r.pick([m.r.int(20,60),m.r.int(120,180)]),hi=lo+m.r.int(7,11),L:number[]=[];
   for(let n=lo+1;n<hi;n++)if((n%2===1)===odd)L.push(n);
   const kind=odd?'odd':'even',sum=L.reduce((a,b)=>a+b,0),inc:number[]=[];for(let n=lo;n<=hi;n++)if((n%2===1)===odd)inc.push(n);
   return m.ask({ask:`What is the sum of all the ${kind} numbers between ${lo} and ${hi}?`,context:[`${lo} and ${hi} are not counted.`],answer:sum,clue:`List the ${kind} numbers one after another, then add them.`,start:`The first ${kind} number after ${lo} is ${L[0]}.`,
    steps:[[`List the ${kind} numbers.`,L.join(', ')],['Add them.',L.join(' + ')+` = ${sum}`]],slips:[{value:inc.reduce((a,b)=>a+b,0),slip:'a number at the end was counted',say:'The two numbers in the question are not counted.'},{value:L.length,slip:'the numbers were counted, not added',say:'You found how many there are. Add them up.'}]});
  }},

 {id:'p2-fewest-to-share',family:'read:p2-032',from:[65541],title:'Fewest more items so they can be shared equally',objective:'Find the next multiple of the number of sharers and work out how many more items are needed.',skillIds:['P2.S.MD.01','P2.S.MD.02'],
  make:m=>{
   const v=m.variant(2),n=m.r.pick([3,4,5,10]),have=m.until(()=>m.r.int(11,59),x=>x%n!==0),need=n-have%n,[P]=two(m.r);
   if(v===0){
    const it=m.r.pick(['stickers','cards','marbles','beads','stamps']);
    return m.ask({ask:`What is the smallest number of extra ${it} ${P} needs so that each friend gets the same number?`,context:[`${P} has ${have} ${it} to give to ${n} friends.`,`${P} wants to give the same number to each friend, with none left over.`],answer:need,
     clue:`The total must be in the ${n} times table. Find the next number in the table after the one you have.`,start:`Count up in ${n}s until you pass ${have}.`,
     steps:[[`Find the first number in the ${n} times table that is bigger than ${have}.`,`${have+need}`],['Take away the number she has.',`${have+need} − ${have} = ${need}`]],slips:[{value:have%n,slip:'the number left over was given',say:`That is the number left over now. Find how many more make a full group of ${n}.`},{value:n,slip:'a whole group was added',say:`You do not need a whole group of ${n}. Only enough to fill the last group.`}]});
   }
   const it=m.r.pick(['eggs','cookies','pencils','apples']),bag=m.r.pick(['boxes','bags']);
   return m.ask({ask:`What is the smallest number of ${it} that must be added so all the ${bag} are full?`,context:[`${cnt(have,it.slice(0,-1),it)} are packed into ${bag} of ${n}.`,'Every one must be full.'].map(s=>s.replace(/^1 /,'1 ')),answer:need,
    clue:`The total must be in the ${n} times table. Find the next number in the table after the one you have.`,start:`Count up in ${n}s until you pass ${have}.`,
    steps:[[`Find the first number in the ${n} times table that is bigger than ${have}.`,`${have+need}`],['Take away the number there are now.',`${have+need} − ${have} = ${need}`]],slips:[{value:have%n,slip:'the number left over was given',say:`That is how many are in the last ${bag.slice(0,-1)}. Find how many more fill it.`}]});
  }},

 {id:'p2-count-a-digit-written',family:'read:p2-039',from:[78481],title:'Count how often a digit is written in a short run of numbers',objective:'List the whole numbers in a short run and count each time a given digit is written, including numbers with the digit twice.',skillIds:['P2.S.WN.01'],
  make:m=>{
   const dg=m.r.int(1,3),end=m.until(()=>m.r.int(dg*10+3,39),e=>e>=20),start=m.r.pick([1,1,1,5,9]),L:string[]=[];
   for(let n=start;n<=end;n++)L.push(String(n));
   const hit=L.filter(s=>s.includes(String(dg))),total=L.join('').split(String(dg)).length-1,twice=hit.filter(s=>s.split(String(dg)).length>2);
   return m.ask({ask:`How many times is the digit ${dg} written?`,context:[`Write down every whole number from ${start} to ${end}.`],answer:total,
    clue:'Go through the numbers one at a time. Look at the tens place and the ones place of each number.',start:`Go through the numbers in order, beginning with ${start}. Mark each ${dg} you see, in the tens place or the ones place.`,
    steps:[[`List the numbers that have the digit ${dg}.`,hit.join(', ')],[twice.length?`${twice.join(', ')} ${twice.length===1?'has':'have'} the digit twice, so count ${twice.length===1?'it':'them'} two times.`:'No number has the digit twice. Count each one once.',`${total}`]],
    slips:[{value:hit.length,slip:'numbers were counted, not digits',say:twice.length?`${twice[0]} has the digit ${dg} twice. Count every digit written.`:'Count each time the digit is written.'}].filter(s=>s.value!==total)});
  }},
];
export default define(2,PATTERNS);
