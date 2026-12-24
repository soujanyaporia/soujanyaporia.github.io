import {define,type Pattern} from './define';
import {figure,polar,rect,type FigureItem,type Pt} from './figure';
import {NAMES,fraction,gcd,num,plain,type Step} from '../core/kit';

/** Primary 4: factors and multiples, rectangles, angles, shapes, decimals and graphs. */
const nth=(n:number)=>`${n}${n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th'}`;
const factors=(n:number)=>Array.from({length:n},(_,i)=>i+1).filter(k=>n%k===0);
const common=(a:number,b:number)=>factors(a).filter(k=>b%k===0);
const list=(a:number[])=>a.join(', ');
const tan=(d:number)=>Math.tan(d*Math.PI/180);
const LETTERS=['A','B','C','D'];

type Points=Record<string,Pt>;
/** Named points joined by lines, with angle marks. */
function draw(label:string,P:Points,lines:string[],marks:FigureItem[],nudge:Record<string,[number,number]>){
 return figure(label,[...lines.map(l=>({k:'line' as const,p:[...l].map(n=>P[n])})),...marks,...Object.entries(P).map(([t,at])=>{const [dx,dy]=nudge[t]??[0,-13];return {k:'text' as const,at,t,dx,dy};})]);
}
const mark=(P:Points,name:string,t='?',far?:number):FigureItem=>({k:'angle',at:P[name[1]],a:P[name[0]],b:P[name[2]],t,...(far?{far}:{})});
const corner=(P:Points,name:string):FigureItem=>({k:'angle',at:P[name[1]],a:P[name[0]],b:P[name[2]],right:true});
// A positive second nudge moves a letter up.
const SQ:Record<string,[number,number]>={A:[-12,4],B:[12,4],C:[12,-12],D:[-12,-12]};
const square=():Points=>({A:[0,10],B:[10,10],C:[10,0],D:[0,0]});
/** Where a ray from corner A, `t` degrees below side AB, meets the far side of the square. */
const hit=(t:number):Pt=>t<=45?[10,10-10*tan(t)]:[10/tan(t),0];

/** One rectangle with its length and breadth written on the sides that are known. */
function oblong(w:number,h:number,across:string,up:string){
 const W=10,H=Math.max(3.5,Math.min(9,10*h/w));
 return figure(`A rectangle. Its length is ${across==='?'?'not given':across}. Its breadth is ${up==='?'?'not given':up}.`,[{k:'poly',p:rect(0,0,W,H),fill:'a'},
  {k:'side',a:[0,0],b:[W,0],t:across,flip:true},{k:'side',a:[W,0],b:[W,H],t:up,flip:true}]);
}

type Shape={name:string;item:(x:number)=>FigureItem};
const poly=(name:string,p:Pt[]):Shape=>({name,item:x=>({k:'poly',p:p.map(([a,b])=>[a+x,b] as Pt),fill:'a'})});
const regular=(name:string,n:number,turn:number):Shape=>poly(name,Array.from({length:n},(_,i)=>polar([0,0],5,turn+360*i/n)));
const TILES:Shape[]=[regular('an equilateral triangle',3,90),poly('a square',rect(-4,-4,8,8)),poly('a rectangle',rect(-5,-3,10,6)),regular('a regular hexagon',6,0),
 poly('a parallelogram',[[-6,-3],[3,-3],[6,3],[-3,3]]),poly('a trapezium',[[-6,-3],[6,-3],[3,3],[-3,3]]),poly('a triangle with a right angle',[[-5,-4],[5,-4],[-5,4]]),
 poly('a rhombus',[[0,-5],[3,0],[0,5],[-3,0]]),poly('an L-shape',[[-4,-5],[4,-5],[4,-1],[0,-1],[0,5],[-4,5]])];
const GAPS:Shape[]=[{name:'a circle',item:x=>({k:'circle',c:[x,0],r:5,fill:'a'})},regular('a regular pentagon',5,90),regular('a regular octagon',8,22.5)];

const PATTERNS:Pattern[]=[
 {id:'p4-common-factor-pair',family:'whole-numbers:F014',from:[89375,478],title:'Which numbers are common factors?',objective:'Check which numbers divide two given numbers exactly.',skillIds:['P4.S.FACT.02'],
  make:m=>{
   const v=m.variant(2);
   const [a,b]=m.until(()=>[m.r.int(12,90),m.r.int(12,90)],([x,y])=>x<y&&common(x,y).length>=4&&y%x!==0);
   const both=common(a,b),others=[2,3,4,5,6,7,8,9,10,12].filter(k=>!both.includes(k)),one=others.filter(k=>a%k===0||b%k===0);
   if(v===0){
    const pairs=both.flatMap((x,i)=>both.slice(i+1).map(y=>[x,y])).filter(p=>p[0]>1),good=m.r.pick(pairs);
    const say=([x,y]:number[])=>`${x} and ${y}`;
    const bad:number[][]=m.r.shuffle([...one,...others.filter(k=>!one.includes(k))]).slice(0,3).map(w=>[m.r.pick(good),w].sort((p,q)=>p-q));
    return m.choose({ask:`In which pair are both numbers common factors of ${a} and ${b}?`,answer:say(good),
     clue:'A common factor divides both numbers with no remainder.',start:`List the factors of ${a}. Then see which of them also divide ${b}.`,
     steps:[[`List the factors of ${a}.`,list(factors(a))],[`Keep those that also divide ${b}.`,list(both)],['Choose the pair where both numbers are in this list.',say(good)]],
     slips:bad.map(p=>({value:say(p),slip:'one number does not divide both',say:'Divide both given numbers by each number in the pair. Every division must have no remainder.'}))},bad.map(say));
   }
   const odd=m.r.pick(one.length?one:others),three=m.r.shuffle(both.filter(k=>k>1)).slice(0,3);
   return m.choose({ask:`Which one of these is not a common factor of ${a} and ${b}?`,answer:odd,
    clue:'A common factor must divide both numbers with no remainder.',start:`Divide ${a} and ${b} by each choice.`,
    steps:[[`Find the common factors of ${a} and ${b}.`,list(both)],[`${odd} is not in the list, so it does not divide both numbers.`,String(odd)]],
    slips:three.map(k=>({value:k,slip:'it divides both numbers',say:`${k} divides ${a} and ${b}. Look for the number that leaves a remainder.`}))},three);
  }},
 {id:'p4-rectangle-perimeter-square',family:'area-perimeter:F002',from:[9888],title:'Use the perimeter of a rectangle',objective:'Use half of a perimeter to find the missing side or the area of a rectangle.',skillIds:['P4.S.AREA.01'],
  make:m=>{
   const v=m.variant(3);
   const [l,b]=m.until(()=>[m.r.int(7,30),m.r.int(3,20)],([x,y])=>x>y+1&&(v===0||(x+y)%2===0));
   const P=2*(l+b),s=(l+b)/2,area=l*b;
   if(v===0)return m.ask({context:[`A rectangle has a perimeter of ${P} cm.`,`Its length is ${l} cm.`],ask:'Find the area of the rectangle.',answer:area,unit:'cm²',picture:oblong(l,b,`${l} cm`,'?'),
    clue:'Half of the perimeter is one length and one breadth together.',start:`Find half of ${P} cm. Then take away the length.`,
    steps:[['Find length + breadth.',`${P} ÷ 2 = ${l+b} cm`],['Find the breadth.',`${l+b} − ${l} = ${b} cm`],['Find the area.',`${l} × ${b} = ${area} cm²`]],
    slips:[{value:l*(P-l),slip:'the perimeter was not halved',say:`First halve the perimeter. Then take ${l} away to get the breadth.`},{value:b,slip:'only the breadth was found',say:'That is the breadth. Now find the area.'}]});
   const given=v===1?b:l,other=v===1?l:b;
   return m.ask({context:[`A square of side ${s} cm has the same perimeter as a rectangle.`,`The ${v===1?'breadth':'length'} of the rectangle is ${given} cm.`],
    ask:v===1?'Find the area of the rectangle.':'Find the breadth of the rectangle.',answer:v===1?area:other,unit:v===1?'cm²':'cm',
    picture:v===1?oblong(l,b,'?',`${b} cm`):oblong(l,b,`${l} cm`,'?'),
    clue:'Find the perimeter of the square first. The rectangle has the same perimeter.',start:`All the sides of the square are ${s} cm long.`,
    steps:[['Find the perimeter of the square.',`4 × ${s} = ${P} cm`],['Half of it is the length and the breadth of the rectangle.',`${P} ÷ 2 = ${l+b} cm`],
     [`Find the ${v===1?'length':'breadth'}.`,`${l+b} − ${given} = ${other} cm`],...(v===1?[['Find the area.',`${l} × ${b} = ${area} cm²`] as Step]:[])],
    slips:v===1?[{value:s*s,slip:'the area of the square was found',say:'The two shapes have the same perimeter, not the same area.'},{value:l,slip:'only the length was found',say:'That is the length. Now find the area.'}]
     :[{value:P-given,slip:'the whole perimeter was used',say:'Use half of the perimeter. It is one length and one breadth.'},{value:l+b,slip:'the known side was not taken away',say:`That is length and breadth together. Take away ${given}.`}]});
  }},
 {id:'p4-number-from-digit-clues',family:'whole-numbers:F021',from:[40592,13106],title:'Find a number from clues about its digits',objective:'Use clues about digits, factors and multiples to find one number.',skillIds:['P4.S.FACT.01','P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const d=m.until(()=>{const th=m.r.int(1,9),o=2*m.r.int(0,4),k=m.r.pick([2,3,4]),by=m.r.pick([3,4,6,9]);
     const all=Array.from({length:Math.floor(9/k)+1},(_,h)=>1000*th+100*h+10*k*h+o);return {th,o,k,by,all,ok:all.filter(n=>n%by===0)};},x=>x.ok.length===1&&x.ok[0]%1000>99);
    const n=d.ok[0];
    return m.ask({context:['I am a 4-digit number.',`The digit in my thousands place is ${d.th}.`,`The digit in my ones place is ${d.o}.`,`The digit in my tens place is ${d.k} times the digit in my hundreds place.`,`I am a multiple of ${d.by}.`],
     ask:'What number am I?',answer:n,
     clue:'Write down every number that fits the digit clues. Then test the last clue.',start:`Try hundreds digits 0, 1, 2 and so on. Each tens digit is ${d.k} times as big.`,
     steps:[['List the numbers that fit the digit clues.',list(d.all)],[`Find the one that can be divided by ${d.by} with no remainder.`,`${n} ÷ ${d.by} = ${n/d.by}`],['That is the number.',String(n)]],
     slips:d.all.filter(x=>x!==n).slice(0,2).map(x=>({value:x,slip:'the multiple clue was not checked',say:`Divide your number by ${d.by}. There must be no remainder.`}))});
   }
   if(v===1){
    const d=m.until(()=>{const sum=m.r.int(3,15),by=m.r.pick([3,4,6,7,8,9]);const all=Array.from({length:45},(_,i)=>10+2*i).filter(n=>Math.floor(n/10)+n%10===sum);return {sum,by,all,ok:all.filter(n=>n%by===0)};},x=>x.ok.length===1&&x.all.length>2);
    const n=d.ok[0];
    return m.ask({context:['I am a 2-digit even number.',`The sum of my digits is ${d.sum}.`,`I am a multiple of ${d.by}.`],ask:'What number am I?',answer:n,
     clue:'List the even numbers with that digit sum. Then test the multiple.',start:`Try ones digits 0, 2, 4, 6 and 8. Each tens digit must make the sum ${d.sum}.`,
     steps:[[`List the 2-digit even numbers with a digit sum of ${d.sum}.`,list(d.all)],[`Find the one that is a multiple of ${d.by}.`,`${n} ÷ ${d.by} = ${n/d.by}`],['That is the number.',String(n)]],
     slips:d.all.filter(x=>x!==n).slice(0,2).map(x=>({value:x,slip:'the multiple clue was not checked',say:`Check that your number is a multiple of ${d.by}.`}))});
   }
   const d=m.until(()=>{const a=m.r.int(12,99),b=m.r.int(12,99);return {a,b,odd:common(a,b).filter(k=>k>1&&k%2===1)};},x=>x.a<x.b&&x.odd.length===1);
   const n=d.odd[0];
   return m.ask({context:['I am an odd number bigger than 1.',`I am a factor of ${d.a}.`,`I am also a factor of ${d.b}.`],ask:'What number am I?',answer:n,
    clue:'You are looking for a common factor of the two numbers.',start:`List the factors of ${d.a}. Then see which also divide ${d.b}.`,
    steps:[[`List the factors of ${d.a}.`,list(factors(d.a))],[`Keep those that also divide ${d.b}.`,list(common(d.a,d.b))],['Choose the odd number bigger than 1.',String(n)]],
    slips:[{value:1,slip:'1 is not bigger than 1',say:'The number must be bigger than 1.'},{value:gcd(d.a,d.b),slip:'the odd clue was missed',say:'Your number must be odd.'}]});
  }},
 {id:'p4-two-indexed-multiples',family:'whole-numbers:F028',from:[90734,46505],title:'Add, subtract or multiply two multiples',objective:'Find two multiples by their positions and then work with them.',skillIds:['P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3),hi=v===2?6:12;
   let [a,i,b,j]=m.until(()=>[m.r.int(3,9),m.r.int(2,hi),m.r.int(3,9),m.r.int(2,hi)],([p,q,r,s])=>p!==r&&q!==s&&p*q!==r*s);
   if(v===1&&a*i<b*j)[a,i,b,j]=[b,j,a,i];
   const x=a*i,y=b*j,ans=v===0?x+y:v===1?x-y:x*y,sign=['+','−','×'][v];
   return m.ask({ask:`Find the ${['sum of','difference between','product of'][v]} the ${nth(i)} multiple of ${a} and the ${nth(j)} multiple of ${b}.`,answer:ans,
    clue:'The first multiple of a number is the number itself. The second is 2 times the number.',start:`The ${nth(i)} multiple of ${a} is ${i} × ${a}.`,
    steps:[[`Find the ${nth(i)} multiple of ${a}.`,`${i} × ${a} = ${x}`],[`Find the ${nth(j)} multiple of ${b}.`,`${j} × ${b} = ${y}`],[`${['Add the two multiples','Subtract the smaller from the greater','Multiply the two multiples'][v]}.`,`${x} ${sign} ${y} = ${ans}`]],
    slips:[{value:v===0?i+a+j+b:v===1?Math.abs(a-b):a*b,slip:'the positions were not used',say:'First find each multiple. Multiply the number by its position.'},{value:v===0?x*y:x+y,slip:'the wrong operation was used',say:'Read again whether to find the sum, the difference or the product.'}]});
  }},
 {id:'p4-compare-angle-sizes',family:'angles:F003',from:[3454,89375],title:'Compare the sizes of angles',objective:'Compare how wide angles are, using half a right angle as a guide.',skillIds:['P4.S.ANGLE.01'],
  make:m=>{
   const v=m.variant(3),names=['p','q','r','s'];
   const base=v===1?[m.r.int(41,49),m.r.int(14,22),m.r.int(75,88),m.r.int(115,150)]:m.until(()=>[0,1,2,3].map(()=>m.r.int(20,150)),a=>a.every((x,i)=>a.every((y,k)=>i===k||Math.abs(x-y)>=18)));
   const sizes=m.r.shuffle(base),sorted=[...sizes].sort((a,b)=>a-b),target=v===0?sorted[0]:v===1?sizes.find(x=>Math.abs(x-45)<6)!:sorted[0],ref=sizes.indexOf(sorted[1]);
   const items:FigureItem[]=sizes.flatMap((size,i)=>{const at:Pt=[(i%2)*24,i<2?18:0],turn=m.r.int(0,180-Math.min(size,160));
    const a=polar(at,9,turn),b=polar(at,9,turn+size);
    return [{k:'line' as const,p:[a,at,b]},{k:'angle' as const,at,a,b,t:names[i]}];});
   const answer=`Angle ${names[sizes.indexOf(target)]}`,all=names.map(n=>`Angle ${n}`);
   const ask=v===0?'Which angle is the smallest?':v===1?'Which angle is closest to half of a right angle?':`Which angle is smaller than angle ${names[ref]}?`;
   return m.choose({ask,answer,picture:figure(`Four angles marked p, q, r and s. ${sizes.map((s,i)=>`Angle ${names[i]} opens about ${s} degrees.`).join(' ')}`,items),
    clue:v===1?'Half of a right angle is 45°. It looks like a square corner cut into two equal parts.':'The size of an angle is how far one line has turned from the other. The length of the lines does not matter.',
    start:'Compare each angle with a right angle, like the corner of a book.',
    steps:v===1?[['A right angle is 90°. Half of it is 45°.','90° ÷ 2 = 45°'],['Pick the opening that looks most like half of a square corner.',answer]]
     :v===0?[['Look at how wide each angle opens.'],['Pick the angle with the narrowest opening.',answer]]
     :[[`Look at how wide angle ${names[ref]} opens.`],['Only one angle opens less than this.',answer]],
    slips:all.filter(n=>n!==answer).map(n=>({value:n,slip:'the openings were not compared',say:'Look only at how wide each angle opens, not how long or which way the lines point.'}))},all.filter(n=>n!==answer));
  }},
 {id:'p4-which-shape-tessellates',family:'geometry-shapes:F018',from:[93251,108628],title:'Which shape can be tessellated?',objective:'Decide whether copies of a shape can cover a surface with no gaps or overlaps.',skillIds:['P4.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(2);
   const odd=v===0?m.r.pick(GAPS):m.r.pick(TILES),rest=v===0?m.r.shuffle(TILES).slice(0,3):GAPS;
   const shapes=m.r.shuffle([odd,...rest]),answer=`Shape ${LETTERS[shapes.indexOf(odd)]}`,all=LETTERS.map(l=>`Shape ${l}`);
   const items:FigureItem[]=shapes.flatMap((s,i)=>[s.item(16*i),{k:'text' as const,at:[16*i,-8.5] as Pt,t:LETTERS[i]}]);
   return m.choose({ask:v===0?'Which one of these shapes cannot be tessellated?':'Which one of these shapes can be tessellated?',answer,
    picture:figure(shapes.map((s,i)=>`Shape ${LETTERS[i]} is ${s.name}.`).join(' '),items),
    clue:'A shape tessellates if copies of it cover a surface with no gaps and no overlaps.',start:'Imagine many copies of each shape placed side by side. Look for gaps at the corners.',
    steps:[['Fit copies of each shape together in your mind.'],[v===0?`Copies of ${odd.name} always leave gaps or overlap. The other shapes fit together.`:`Only copies of ${odd.name} fit together with no gaps.`,answer]],
    slips:all.filter(n=>n!==answer).map(n=>({value:n,slip:'the copies were not fitted together',say:'Draw a few copies of the shape side by side. Check for gaps between them.'}))},all.filter(n=>n!==answer));
  }},
 {id:'p4-halved-square-corner',family:'angles:F008',from:[2231,52486],title:'Use a right angle cut into two equal parts',objective:'Use the two 45° angles made when a line cuts a square corner in half.',skillIds:['P4.S.ANGLE.01'],
  make:m=>{
   const v=m.variant(3),sides=['ABCDA'],context=['ABCD is a square.','The line AC cuts ∠DAB into two equal angles.'],half:Step=['AC cuts the right angle at A into two equal parts.','90° ÷ 2 = 45°'];
   if(v===0){
    const low=m.r.int(0,1)===0,t=low?m.r.int(12,32):m.r.int(58,78),x=Math.abs(45-t),ref=low?'EAB':'DAE';
    const P:Points={...square(),E:hit(t)},nudge={...SQ,E:(low?[13,0]:[0,-13]) as [number,number]},shown=low?t:90-t;
    return m.ask({context:[...context,`∠${ref} = ${shown}°.`],ask:'Find ∠EAC.',answer:x,unit:'°',
     picture:draw(`Square ABCD with line AC and line AE. Angle ${ref} is ${shown} degrees.`,P,[...sides,'AC','AE'],[mark(P,ref,`${shown}°`,58),mark(P,'EAC','?',82)],nudge),
     clue:'Each half of the corner at A is the same size.',start:'Find ∠CAB and ∠DAC first. Each is half of 90°.',
     steps:[half,[`Take ∠${ref} away from the half that it is part of.`,`45° − ${shown}° = ${x}°`]],
     slips:[{value:90-shown,slip:'90° was used instead of 45°',say:'AC splits the corner into two 45° angles. Use 45°.'},{value:45+shown,slip:'the two angles were added',say:'Look at the figure. ∠EAC is the gap between AC and AE.'}]});
   }
   if(v===1){
    const s=m.r.int(8,33),t=45-s,P:Points={...square(),F:hit(t)},nudge={...SQ,F:[13,0] as [number,number]};
    return m.ask({context:[...context,`∠CAF = ${s}°.`],ask:'Find ∠FAB.',answer:t,unit:'°',
     picture:draw(`Square ABCD with lines AC and AF. F is on side BC. Angle CAF is ${s} degrees.`,P,[...sides,'AC','AF'],[mark(P,'CAF',`${s}°`,70),mark(P,'FAB','?',50)],nudge),
     clue:'A square has a right angle at each corner. AC cuts it in half.',start:'Find ∠CAB first.',
     steps:[['AC cuts the right angle at A into two equal parts.','∠CAB = 90° ÷ 2 = 45°'],['Take away ∠CAF.',`45° − ${s}° = ${t}°`]],
     slips:[{value:90-s,slip:'the whole right angle was used',say:'∠FAB is part of ∠CAB, which is half of 90°.'},{value:45+s,slip:'the angles were added',say:'∠FAB is smaller than ∠CAB. Subtract.'}]});
   }
   const t=m.r.int(14,32),x=10-10*tan(t),E:Pt=[x,10],F:Pt=[x/2,10-x/2],P:Points={...square(),E,F},half2=45-t,ans=45+t;
   return m.ask({context:['ABCD is a square.','The line AC cuts ∠BCD into two equal angles.','EF is perpendicular to AC.',`∠BCE = ${t}°.`],ask:'Find ∠CEF.',answer:ans,unit:'°',
    picture:draw(`Square ABCD with line AC. E is on AB and F is on AC. Lines EF and EC are drawn. EF meets AC at a right angle. Angle BCE is ${t} degrees.`,P,[...sides,'AC','EF','EC'],
     [corner(P,'EFC'),mark(P,'BCE',`${t}°`,55),mark(P,'CEF','?',34)],{...SQ,E:[0,13],F:[-11,-9]}),
    clue:'Use triangle CEF. It has a right angle at F.',start:`AC splits the corner at C into two 45° angles. Find ∠ECF first.`,
    steps:[['AC cuts the right angle at C into two equal parts.','90° ÷ 2 = 45°'],['Find ∠ECF.',`45° − ${t}° = ${half2}°`],['The angles of triangle CEF add up to 180°.',`180° − 90° − ${half2}° = ${ans}°`]],
    slips:[{value:half2,slip:'only ∠ECF was found',say:'That is ∠ECF. Now use triangle CEF.'},{value:90-t,slip:'the line AC was not used',say:'Use ∠ECF, the angle between CE and CA.'}]});
  }},
 {id:'p4-turns-and-right-angles',family:'angles:F019',from:[38044,10587],title:'Turns, right angles and degrees',objective:'Change complete turns into quarter turns and degrees.',skillIds:['P4.S.ANGLE.01'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const w=m.r.int(2,9),q=m.r.pick([0,1,2,3]),text=q?`${w} ${['','1/4','1/2','3/4'][q]}`:`${w}`,ans=4*w+q,right=m.r.int(0,1)===0;
    return m.ask({ask:right?`How many right angles are there in ${text} complete turns?`:`How many quarter turns are the same as ${text} complete turns?`,answer:ans,
     clue:'One complete turn has 4 quarter turns. A quarter turn is a right angle.',start:q?`Find the number of quarter turns in ${w} complete turns. Then add the part of a turn.`:`Each of the ${w} turns has 4 right angles.`,
     steps:q?[[`Count the quarter turns in ${w} complete turns.`,`${w} × 4 = ${4*w}`],[`${['','1/4','1/2','3/4'][q]} of a turn is ${q} quarter turn${q>1?'s':''}.`],['Add them.',`${4*w} + ${q} = ${ans}`]]
      :[['One complete turn has 4 right angles.','360° ÷ 90° = 4'],[`Multiply by ${w}.`,`${w} × 4 = ${ans}`]],
     slips:[{value:2*w,slip:'2 was used for each turn',say:'A complete turn has 4 quarter turns, not 2.'},...(q?[{value:4*w,slip:'the part of a turn was left out',say:'Add the quarter turns for the fraction too.'}]:[{value:360*w,slip:'degrees were found',say:'The question asks for a number of turns or right angles, not degrees.'}])]});
   }
   const [top,bottom]=m.r.pick([[1,4],[1,2],[3,4],[1,3],[1,6],[1,8]]),part=360/bottom*top,start=5*m.r.int(3,Math.floor((355-part)/5)),ans=start+part,name=m.r.pick(NAMES);
   return m.ask({context:[`${name} turns a knob through ${start}°.`,`Then ${name} turns it ${top}/${bottom} of a complete turn more, in the same direction.`],ask:'How many degrees has the knob turned altogether?',answer:ans,unit:'°',
    clue:'A complete turn is 360°.',start:`Find ${top}/${bottom} of 360° first.`,
    steps:[[`Find ${top}/${bottom} of a complete turn.`,`360° ÷ ${bottom}${top>1?` × ${top}`:''} = ${part}°`],['Add it to the first turn.',`${start}° + ${part}° = ${ans}°`]],
    slips:[{value:part,slip:'the first turn was left out',say:`Add the ${start}° that was turned at first.`},{value:start+90,slip:'90° was added',say:`Find ${top}/${bottom} of 360° first.`}]});
  }},
 {id:'p4-equally-spaced-items',family:'measurement:F003',from:[30485,43137],title:'Things spaced equally in a row',objective:'Count the gaps between equally spaced things to find a number or a spacing.',skillIds:['P4.S.DEC.06'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const d=m.r.pick([4,6,8,12,15,16,25]),n=m.r.int(6,24),extra=m.r.int(1,d-1),len=(n*d+extra)/10,gap=d/10;
    const [thing,row]=m.r.pick([['flags','string'],['lanterns','wire'],['beads','thread'],['balloons','ribbon']]);
    return m.ask({context:[`A ${row} is ${plain(len)} m long.`,`${thing[0].toUpperCase()+thing.slice(1)} are tied to it ${plain(gap)} m apart.`,`The first one is at one end of the ${row}.`],ask:`What is the greatest number of ${thing} that can be tied to the ${row}?`,answer:n+1,
     clue:'Count the whole gaps first. There is one more item than the number of gaps.',start:`Find how many whole gaps of ${plain(gap)} m fit into ${plain(len)} m.`,
     steps:[['Find the number of whole gaps.',`${plain(n*gap)} m ÷ ${plain(gap)} m = ${n}, with ${plain(extra/10)} m left over`],['Add 1 for the item at the start.',`${n} + 1 = ${n+1}`]],
     slips:[{value:n,slip:'the first item was not counted',say:'There is one item at the start as well as one after each gap.'},{value:n+2,slip:'the left-over part was counted',say:'The part left over is shorter than a gap, so nothing more fits.'}]});
   }
   const d=m.until(()=>{const n=m.r.int(7,21),k=m.r.int(2,8),s=m.r.int(3,30);return {n,k,s,total:(n-1)*s,gaps:n-k-1};},x=>x.gaps>=2&&x.total%x.gaps===0&&x.total/x.gaps<=80&&x.total/x.gaps!==10);
   const s=d.s/10,total=d.total/10,neu=d.total/d.gaps/10,left=d.n-d.k;
   return m.ask({context:[`${d.n} flags stand in a straight row, ${plain(s)} m apart.`,`${d.k} flags are taken away.`,'The rest are moved so that they are equally spaced. The first and last positions stay the same.'],ask:'How far apart are the flags now?',answer:neu,unit:'m',
    clue:'The number of gaps is 1 less than the number of flags. The length of the row does not change.',start:`Find the length of the row first. Count the gaps between ${d.n} flags that are ${plain(s)} m apart.`,
    steps:[['Find the length of the row.',`${d.n-1} × ${plain(s)} = ${plain(total)} m`],['Find the number of gaps now.',`${left} − 1 = ${d.gaps}`],['Share the length among the gaps.',`${plain(total)} ÷ ${d.gaps} = ${plain(neu)} m`]],
    slips:[{value:Number((total/left).toFixed(3)),slip:'the flags were used as gaps',say:`${left} flags in a row have only ${left-1} gaps.`},{value:Number((d.n*s/d.gaps).toFixed(3)),slip:'the first row had one gap too many',say:`${d.n} flags have ${d.n-1} gaps.`}]});
  }},
 {id:'p4-angle-times-as-big',family:'angles:F012',from:[17651,89404],title:'An angle that is a multiple of another',objective:'Find a new angle from a given multiple or fraction, then find what is left.',skillIds:['P4.S.ANGLE.01','P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const [k,t]=m.until(()=>{const n=m.r.pick([2,3,4]);return [n,m.r.int(11,Math.min(32,Math.floor(75/(n+1))))];},([n,a])=>90-a*(n+1)!==a&&90-a*(n+1)!==n*a),u=k*t,x=90-t-u,B:Pt=[0,0],P:Points={B,A:[0,10],C:[13,0],E:polar(B,13,90-t),F:polar(B,13,90-t-u)};
    return m.ask({context:['∠ABC is a right angle.',`∠ABE = ${t}°.`,`∠EBF is ${k} times as big as ∠ABE.`],ask:'Find ∠FBC.',answer:x,unit:'°',
     picture:draw(`A right angle ABC split by lines BE and BF. Angle ABE is ${t} degrees.`,P,['ABC','BE','BF'],[corner({...P,Q:[0,1]},'ABC'),mark(P,'ABE',`${t}°`,92),mark(P,'EBF','',56),mark(P,'FBC','?',62)],{B:[-10,-12],A:[-13,0],C:[13,0],E:[8,9],F:[11,6]}),
     clue:'Find ∠EBF first. The three angles make the right angle.',start:`∠EBF is ${k} × ${t}°.`,
     steps:[['Find ∠EBF.',`${k} × ${t}° = ${u}°`],['Take both angles away from 90°.',`90° − ${t}° − ${u}° = ${x}°`]],
     slips:[{value:90-u,slip:'∠ABE was not taken away',say:'Take away both ∠ABE and ∠EBF.'},{value:90-2*t,slip:'∠EBF was not multiplied',say:`∠EBF is ${k} times ${t}°.`}]});
   }
   const [top,bottom]=m.r.pick([[1,2],[2,3],[3,4],[1,3],[2,5]]);
   const [a,b]=m.until(()=>[m.r.int(18,70),m.r.int(18,70)],([p,q])=>(p+q)%bottom===0&&180-p-q-(p+q)/bottom*top>=18&&(p+q)/bottom*top>=15);
   const c=(a+b)/bottom*top,x=180-a-b-c,O:Pt=[0,0],P:Points={O,A:[-12,0],B:[12,0],C:polar(O,12,180-a),D:polar(O,12,180-a-b),E:polar(O,12,x)};
   return m.ask({context:['AOB is a straight line.',`∠AOC = ${a}° and ∠COD = ${b}°.`,`∠DOE is ${top}/${bottom} of the sum of ∠AOC and ∠COD.`],ask:'Find ∠EOB.',answer:x,unit:'°',
    picture:draw(`Straight line AOB with lines OC, OD and OE above it, in order from A to B. Angle AOC is ${a} degrees and angle COD is ${b} degrees.`,P,['AOB','OC','OD','OE'],[mark(P,'AOC',`${a}°`),mark(P,'COD',`${b}°`,66),mark(P,'DOE','',46),mark(P,'EOB','?',60)],{O:[0,-13],A:[-13,0],B:[13,0],C:[-8,9],D:[0,11],E:[9,8]}),
    clue:'Find ∠DOE first. The angles on a straight line add up to 180°.',start:`Add ${a}° and ${b}°. Then find ${top}/${bottom} of the total.`,
    steps:[['Add the two angles.',`${a}° + ${b}° = ${a+b}°`],['Find ∠DOE.',`${a+b}° ÷ ${bottom}${top>1?` × ${top}`:''} = ${c}°`],['Take all three angles away from 180°.',`180° − ${a}° − ${b}° − ${c}° = ${x}°`]],
    slips:[{value:c,slip:'only ∠DOE was found',say:'That is ∠DOE. Now find the last angle on the straight line.'},{value:180-a-b,slip:'∠DOE was not taken away',say:'There are three angles to take away from 180°.'}]});
  }},
 {id:'p4-partial-products',family:'four-operations:F022',from:[38049,105565],title:'Split a multiplication into parts',objective:'See how a product changes when one of its numbers is split or made smaller.',skillIds:['P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),a=m.r.int(23,98),b=m.r.int(23,69),part=10*Math.floor(b/10),rest=b-part||m.r.int(2,9),whole=part+rest;
   if(v===0)return m.ask({ask:'What is the missing number?',show:`${a} × ${whole} = ${a} × ${part} + ${a} × ?`,answer:rest,
    clue:`Both sides must have the same number of groups of ${a}.`,start:`${whole} groups of ${a} are split into ${part} groups and some more groups.`,
    steps:[['Compare the numbers of groups.',`${whole} = ${part} + ?`],['Find the missing groups.',`${whole} − ${part} = ${rest}`]],
    slips:[{value:a*rest,slip:'the product was given',say:`Only the number that goes after ${a} × is needed.`},{value:whole+part,slip:'the groups were added',say:'Find how many groups are still needed. Subtract.'}]});
   if(v===1)return m.ask({ask:'Find the value of the missing number.',show:`${a} × ${whole} − ${a} × ${part} = ?`,answer:a*rest,
    clue:`Both products are made of groups of ${a}. Find how many groups are left.`,start:`Take ${part} groups away from ${whole} groups.`,
    steps:[['Find the number of groups left.',`${whole} − ${part} = ${rest}`],[`Multiply by ${a}.`,`${rest} × ${a} = ${a*rest}`]],
    slips:[{value:rest,slip:'only the number of groups was found',say:`There are that many groups of ${a}. Multiply by ${a}.`}]});
   const k=m.r.int(6,9);
   return m.ask({context:[`${a} × ${k} = ${a*k}`],ask:`How much smaller is ${a} × ${k-1} than ${a} × ${k}?`,answer:a,
    clue:`${a} × ${k} means ${k} groups of ${a}.`,start:`Count how many fewer groups of ${a} there are.`,
    steps:[['Find how many groups are lost.',`${k} − ${k-1} = 1`],[`One group of ${a} is lost.`,`${a*k} − ${a*(k-1)} = ${a}`]],
    slips:[{value:1,slip:'the change in the number of groups was given',say:`One group is lost. How big is one group here?`},{value:a*(k-1),slip:'the new product was given',say:'Find how much smaller it is, not the new answer.'}]});
  }},
 {id:'p4-gap-between-multiples',family:'whole-numbers:F009',from:[30259,4017],title:'Use the gap between multiples or marks',objective:'Divide a difference by the number of equal steps to find one step.',skillIds:['P4.S.FACT.03','P4.S.WN.05'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const n=m.r.int(6,25),i=m.r.int(2,5),j=i+m.r.int(2,4),k=j+m.r.int(3,9),diff=(j-i)*n;
    return m.ask({context:[`The ${nth(j)} multiple of a number is ${diff} more than its ${nth(i)} multiple.`],ask:`What is the ${nth(k)} multiple of the number?`,answer:k*n,
     clue:'From one multiple to the next, you add the number once.',start:`Count the steps from the ${nth(i)} multiple to the ${nth(j)} multiple.`,
     steps:[['Find the number of steps.',`${j} − ${i} = ${j-i}`],['Find the number.',`${diff} ÷ ${j-i} = ${n}`],[`Find the ${nth(k)} multiple.`,`${k} × ${n} = ${k*n}`]],
     slips:[{value:n,slip:'only the number was found',say:`That is the number. Now find its ${nth(k)} multiple.`},{value:k*diff,slip:'the difference was used as the number',say:`The difference covers ${j-i} steps. Divide first.`}]});
   }
   const step=m.r.pick([3,4,5,6,8,15,20,25,40,50]),parts=m.r.int(4,7),from=step*m.r.int(2,20),to=from+parts*step,at=m.r.pick(Array.from({length:parts-1},(_,i)=>i+1)),ans=from+at*step;
   const items:FigureItem[]=[{k:'line',p:[[0,0],[10*parts,0]]},...Array.from({length:parts+1},(_,i)=>({k:'line' as const,p:[[10*i,-2],[10*i,2]] as Pt[]})),
    {k:'text',at:[0,-2],t:String(from),dy:-14},{k:'text',at:[10*parts,-2],t:String(to),dy:-14},{k:'text',at:[10*at,2],t:'A',dy:12}];
   return m.ask({ask:'What number does A stand for on the number line?',answer:ans,
    picture:figure(`A number line from ${from} to ${to} cut into ${parts} equal parts. A is at mark number ${at} after ${from}.`,items),
    clue:'All the parts are equal. Find the value of one part.',start:`There are ${parts} equal parts between ${from} and ${to}.`,
    steps:[['Find the value of one part.',`(${to} − ${from}) ÷ ${parts} = ${step}`],[`Count ${at} part${at>1?'s':''} on from ${from}.`,`${from} + ${at} × ${step} = ${ans}`]],
    slips:[{value:from+at,slip:'each part was counted as 1',say:'First find how much one part is worth.'},{value:at*step,slip:'the starting number was left out',say:`Count on from ${from}.`}]});
  }},
 {id:'p4-add-subtract-then-round',family:'decimals:F009',from:[485,113234],title:'Add or subtract decimals, then round off',objective:'Find a sum or difference of decimals and round it to the place asked for.',skillIds:['P4.S.DEC.04','P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(3),fix=(n:number,p:number)=>(n/1000).toFixed(p);
   // Work in whole thousandths so that the rounding is exact.
   const round=(t:number,p:number)=>Math.round(t/10**(3-p))*10**(3-p);
   const d=m.until(()=>{
    if(v===0){const a=100*m.r.int(31,95),b=10*m.r.int(12,299),p=1;return {x:a,y:b,t:a-b,p,words:[fix(a,1),fix(b,2)]};}
    if(v===1){const a=m.r.int(12,69),b=m.r.int(13,98),p=1;return {x:100*a,y:10*b,t:100*a+10*b,p,words:[`${a} tenths`,`${b} hundredths`]};}
    const a=m.r.int(41,98),b=m.r.int(105,399),p=m.r.pick([1,2]);return {x:10*a,y:b,t:10*a-b,p,words:[`${a} hundredths`,`${b} thousandths`]};
   },x=>x.t>0&&x.t%10**(3-x.p)!==0&&round(x.t,x.p)%10**(4-x.p)!==0);
   const plus=v===1,exact=plain(d.t/1000),ans=fix(round(d.t,d.p),d.p),place=d.p===1?'1 decimal place':'2 decimal places';
   return m.ask({ask:v===0?`Subtract ${d.words[1]} from ${d.words[0]}. Round off your answer to ${place}.`:`Find the ${plus?'sum of':'difference between'} ${d.words[0]} and ${d.words[1]}. Round off your answer to ${place}.`,answer:ans,
    clue:'Work out the exact answer first. Round off only at the end.',start:v===0?'Line up the decimal points before you subtract.':'Write both numbers as decimals first.',
    steps:[['Write both numbers as decimals.',`${plain(d.x/1000)} and ${plain(d.y/1000)}`],[plus?'Add.':'Subtract.',`${plain(d.x/1000)} ${plus?'+':'−'} ${plain(d.y/1000)} = ${exact}`],[`Round off to ${place}.`,`${exact} ≈ ${ans}`]],
    slips:[{value:exact,slip:'the answer was not rounded',say:`Now round your answer to ${place}.`},{value:fix(Math.floor(d.t/10**(3-d.p))*10**(3-d.p),d.p),slip:'the digits were just cut off',say:'Look at the next digit. If it is 5 or more, round up.'}]});
  }},
 {id:'p4-graph-reading-as-fraction',family:'data-graphs:F011',from:[9914,7768],title:'Write a graph reading as a fraction',objective:'Read a graph and write one amount as a fraction of another.',skillIds:['P4.S.GRAPH.02','P4.S.FRAC.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const scale=m.r.pick([5,10,20]),full=m.r.pick([8,10,12]),falls=m.until(()=>[0,1,2,3].map(()=>m.r.int(1,full-1)),a=>new Set(a).size===4).sort((a,b)=>b-a);
    const levels=[full,...falls].map(x=>x*scale),labels=['9 am','10 am','11 am','12 noon','1 pm'],i=m.r.int(1,4),ans=fraction(levels[i],levels[0]);
    return m.ask({context:['A tank was full of water at 9 am.','The line graph shows the litres of water in the tank.'],ask:`What fraction of the full tank was still filled with water at ${labels[i]}? Give your answer in its simplest form.`,answer:ans,extra:{requireSimplified:true},
     picture:{type:'bars',labels,values:levels,scale,line:true},
     clue:'The full amount goes at the bottom of the fraction.',start:`Read the litres at 9 am and at ${labels[i]}.`,
     steps:[['Read the graph.',`${levels[0]} litres at first, ${levels[i]} litres at ${labels[i]}`],['Write the fraction and simplify.',`${levels[i]}/${levels[0]} = ${ans}`]],
     slips:[{value:fraction(levels[0]-levels[i],levels[0]),slip:'the water used was found',say:'Use the water that is still in the tank.'}]});
   }
   const [what,labels]=m.r.pick([['books sold on four days',['Mon','Tue','Wed','Thu']],['stickers in four boxes',[...'ABCD'].map(x=>`Box ${x}`)],['cups of each kind of juice sold',['Lime','Apple','Mango','Grape']],['pupils in four clubs',['Art','Chess','Music','Dance']]] as [string,string[]][]);
   const scale=m.r.pick([2,5,10]),values=m.until(()=>[0,1,2,3].map(()=>scale*m.r.int(2,10)),a=>new Set(a).size>2);
   const total=values.reduce((s,x)=>s+x,0),[i,j,k]=m.until(()=>m.r.shuffle([0,1,2,3]),([a,b,c])=>v===1||values[a]<values[b]+values[c]);
   const part=values[i],whole=v===1?total:values[j]+values[k],ans=fraction(part,whole);
   const picture={type:'bars' as const,labels,values,scale};
   const q=v===1?`What fraction of the total is the number for ${labels[i]}?`:`Write the number for ${labels[i]} as a fraction of the total for ${labels[j]} and ${labels[k]}.`;
   return m.ask({context:[`The bar graph shows the number of ${what}.`],ask:`${q} Give your answer in its simplest form.`,answer:ans,extra:{requireSimplified:true},picture,
    clue:'The amount you compare with goes at the bottom of the fraction.',start:v===1?'Add all four bars to find the total.':`Add the bars for ${labels[j]} and ${labels[k]} first.`,
    steps:[[v===1?'Find the total of all the bars.':'Find the total of the two bars named.',v===1?`${values.join(' + ')} = ${total}`:`${values[j]} + ${values[k]} = ${whole}`],['Write the fraction and simplify.',`${part}/${whole} = ${ans}`]],
    slips:[{value:fraction(part,whole-part),slip:'the wrong total was used',say:'Check which bars make up the total.'},{value:fraction(part,total),slip:'all four bars were added',say:'Use only the bars that the question names for the total.'}]});
  }},
 {id:'p4-straight-and-crossing-lines',family:'angles:F014',from:[76314,105568],title:'Angles on straight and crossing lines',objective:'Use the angles on a straight line to find a missing angle.',skillIds:['P4.S.ANGLE.01'],
  make:m=>{
   const v=m.variant(3),O:Pt=[0,0];
   if(v===0){
    const a=m.r.int(25,85),b=m.r.int(25,85),x=180-a-b,P:Points={O,A:[-12,0],B:[12,0],C:polar(O,11,180-a),D:polar(O,11,x)};
    return m.ask({context:['AOB is a straight line.',`∠AOC = ${a}°.`,`∠DOB = ${x}°.`],ask:'Find ∠COD.',answer:b,unit:'°',
     picture:draw(`Straight line AOB with lines OC and OD above it. Angle AOC is ${a} degrees and angle DOB is ${x} degrees.`,P,['AOB','OC','OD'],[mark(P,'AOC',`${a}°`),mark(P,'DOB',`${x}°`,58),mark(P,'COD','?',46)],{O:[0,-13],A:[-13,0],B:[13,0],C:[-8,9],D:[8,9]}),
     clue:'The angles on a straight line add up to 180°.',start:`Take ${a}° and ${x}° away from 180°.`,
     steps:[['Add the two known angles.',`${a}° + ${x}° = ${a+x}°`],['Take them away from 180°.',`180° − ${a+x}° = ${b}°`]],
     slips:[{value:180-a,slip:'one angle was left out',say:'Take away both known angles.'},{value:360-a-x,slip:'360° was used',say:'On one side of a straight line the angles add up to 180°.'}]});
   }
   const t=m.until(()=>m.r.int(28,152),x=>Math.abs(x-90)>8),P:Points={O,A:[-12,0],B:[12,0],C:polar(O,11,180-t),D:polar(O,11,360-t)};
   const picture=(ask:string)=>draw(`Straight lines AB and CD cross at O. Angle AOC is ${t} degrees.`,P,['AOB','COD'],[mark(P,'AOC',`${t}°`),mark(P,ask)],{O:[t<90?11:-11,12],A:[-13,0],B:[13,0],C:[0,11],D:[0,-13]});
   if(v===1)return m.ask({context:['AOB and COD are straight lines.',`∠AOC = ${t}°.`],ask:'Find ∠AOD.',answer:180-t,unit:'°',picture:picture('AOD'),
    clue:'∠AOC and ∠AOD lie together on the straight line COD.',start:`Take ${t}° away from 180°.`,
    steps:[['The angles on the straight line COD add up to 180°.',`∠AOC + ∠AOD = 180°`],['Subtract.',`180° − ${t}° = ${180-t}°`]],
    slips:[{value:t,slip:'the two angles were taken as equal',say:'The two angles together make a straight line.'},{value:360-t,slip:'360° was used',say:'The two angles make a straight line, which is 180°.'}]});
   return m.ask({context:['AOB and COD are straight lines.',`∠AOC = ${t}°.`],ask:'Find ∠BOD.',answer:t,unit:'°',picture:picture('BOD'),
    clue:'Find ∠AOD first, using the straight line COD. Then use the straight line AOB.',start:`∠AOD is 180° − ${t}°.`,
    steps:[['Find ∠AOD on the straight line COD.',`180° − ${t}° = ${180-t}°`],['Find ∠BOD on the straight line AOB.',`180° − ${180-t}° = ${t}°`]],
    slips:[{value:180-t,slip:'the angle next to it was given',say:'That is ∠AOD. Now find the angle beside it on line AB.'}]});
  }},
 {id:'p4-count-common-factors',family:'new:count-common-factors',from:[90307],title:'How many common factors?',objective:'List the factors of two numbers and count the ones they share.',skillIds:['P4.S.FACT.02'],
  make:m=>{
   const [a,b]=m.until(()=>[m.r.int(12,96),m.r.int(12,96)],([x,y])=>x<y&&common(x,y).length>=3);
   const both=common(a,b),n=both.length;
   return m.ask({ask:`How many common factors do ${a} and ${b} have?`,answer:n,
    clue:'A common factor is a factor of both numbers. Remember to count 1.',start:`List all the factors of ${a} in pairs.`,
    steps:[[`List the factors of ${a}.`,list(factors(a))],[`Keep those that also divide ${b}.`,list(both)],['Count them.',`There are ${n} common factors.`]],
    slips:[{value:n-1,slip:'1 was not counted',say:'1 is a factor of every number, so count it too.'},{value:gcd(a,b),slip:'the greatest common factor was given',say:'Count how many common factors there are.'}]});
  }},
 {id:'p4-two-numbers-product-and-sum',family:'new:product-and-sum',from:[61383],title:'Two numbers from their product and sum',objective:'Use factor pairs to find two numbers with a given product and sum.',skillIds:['P4.S.FACT.01'],
  make:m=>{
   const [a,b]=m.until(()=>[m.r.int(2,12),m.r.int(3,20)],([x,y])=>x<y&&x*y<=100&&factors(x*y).length>=4);
   const p=a*b,s=a+b,pairs=factors(p).filter(x=>x*x<p).map(x=>`${x} × ${p/x}`);
   return m.pair({context:[`The product of two different numbers is ${p}.`,`Their sum is ${s}.`],ask:'What are the two numbers?',
    clue:'List the pairs of numbers that multiply to the product. Then add each pair.',start:`Write ${p} as 1 × ${p}, then look for other factor pairs.`,
    steps:[[`List the factor pairs of ${p}.`,pairs.join(', ')],[`Find the pair that adds up to ${s}.`,`${a} + ${b} = ${s}`]]},[a,b],['(a) Smaller number','(b) Greater number']);
  }},
 {id:'p4-repack-and-left-over',family:'new:repack-leftover',from:[854],title:'Pack again and find what is left over',objective:'Multiply to find the total, then divide to pack it again.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const [thing,box,pack,low,high]=m.r.pick([['pens','boxes','packets',10,16],['eggs','crates','trays',24,36],['buns','trays','bags',12,24],['crayons','boxes','sets',12,24]] as [string,string,string,number,number][]);
   const [n,each,size]=m.until(()=>[m.r.int(105,480),m.r.int(low,high),m.r.int(6,9)],([x,y,z])=>x*y<=9999&&(x*y)%z!==0&&y%z!==0);
   const total=n*each,full=Math.floor(total/size),left=total%size,name=m.r.pick(NAMES);
   return m.pair({context:[`A shop has ${n} ${box} of ${thing}. Each of these ${box} holds ${each} ${thing}.`,`${name} packs all the ${thing} again into ${pack} of ${size}.`],
    ask:`(a) How many ${thing} are there altogether? (b) How many ${thing} are left over?`,
    clue:'Find the total first. The remainder of the division is what is left over.',start:`Multiply ${n} by ${each}.`,
    steps:[['Find the total.',`${n} × ${each} = ${num(total)}`],[`Divide into ${pack} of ${size}.`,`${num(total)} ÷ ${size} = ${num(full)} remainder ${left}`],['The remainder is left over.',String(left)]]},[total,left],['(a) Altogether','(b) Left over']);
  }},
];
export default define(4,PATTERNS);
