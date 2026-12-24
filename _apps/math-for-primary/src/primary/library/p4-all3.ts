import {define,type Maker,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {gcd,lcm,mixed,NAMES,num,two,type Step} from '../core/kit';

/** Primary 4 question types: fractions, rectangles and squares, money, graphs, patterns and multiples. */

/** A side label. `below` and `right` put it outside the bottom or right edge of a shape. */
const bottom=(x0:number,x1:number,y:number,t:string):FigureItem=>({k:'side',a:[x0,y],b:[x1,y],t,flip:true,bar:t==='?'});
const top=(x0:number,x1:number,y:number,t:string):FigureItem=>({k:'side',a:[x0,y],b:[x1,y],t});
const left=(y0:number,y1:number,x:number,t:string):FigureItem=>({k:'side',a:[x,y0],b:[x,y1],t,bar:t==='?'});
const right=(y0:number,y1:number,x:number,t:string):FigureItem=>({k:'side',a:[x,y0],b:[x,y1],t,flip:true,bar:t==='?'});
const box=(x:number,y:number,w:number,h:number,fill:'a'|'b'|'c'|'shade'|'paper'='a'):FigureItem=>({k:'poly',p:rect(x,y,w,h),fill});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);

/** A proper fraction in simplest form with this denominator, as a number of `whole`-ths. */
const part=(m:Maker,d:number,whole:number)=>{const n=m.until(()=>m.r.int(1,d-1),x=>gcd(x,d)===1);return {n,d,u:n*whole/d,t:`${n}/${d}`};};
const PAIRS:[number,number][]=[[2,4],[4,8],[3,6],[5,10],[6,12],[3,12],[2,8],[4,12],[2,6],[3,9]];
const needsMixed={requireMixed:true,requireSimplified:true} as const;

/** `k` rectangles standing side by side with one more lying across their tops. */
function capped(k:number,extra:FigureItem[],label:string){
 return figure(label,[...range(k).map(i=>box(i,0,1,k,i%2?'c':'a')),box(0,k,k,1,'b'),...extra]);
}
const cappedText=(k:number)=>[`The figure is made of ${k+1} identical rectangles.`,`${k} of them stand side by side. The other one lies across the top and fits exactly.`];

const PATTERNS:Pattern[]=[
 {id:'p4-fraction-mixed-sum',family:'fractions:F004',from:[86888,88941],title:'Add fractions and mixed numbers',objective:'Add whole numbers and fractions by first making the denominators the same.',skillIds:['P4.S.FRAC.04','P4.S.DEC.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===2){const [d1,d2]=m.r.pick([[2,5],[5,10],[2,10],[4,100],[5,100],[20,100],[4,20],[10,100],[25,100],[50,100]]),L=lcm(d1,d2),a=part(m,d1,L),b=m.until(()=>part(m,d2,L),x=>x.t!==a.t),sum=a.u+b.u,H=100/L;
    return m.ask({ask:`Find the value of ${a.t} + ${b.t}. Give your answer as a decimal.`,answer:sum*H/100,clue:'Add the fractions with the same denominator first. Then write the total as tenths or hundredths.',start:`Change ${a.t} and ${b.t} to hundredths.`,
     steps:[['Write both fractions as hundredths.',`${a.t} = ${a.u*H}/100 and ${b.t} = ${b.u*H}/100`],['Add them.',`${a.u*H}/100 + ${b.u*H}/100 = ${sum*H}/100`],['Write the total as a decimal.',`${sum*H}/100 = ${num(sum*H/100)}`]],
     slips:[{value:(a.n+b.n)/100,slip:'the numerators were added without changing the denominators',say:'Make the denominators the same before you add.'}]});}
   const [d1,d2]=m.r.pick(PAIRS),L=d2,[x,y]=m.r.pick([[d1,d2],[d2,d1]]);
   if(v===0){const [a,b]=m.until(()=>[part(m,x,L),part(m,y,L)],([p,q])=>(p.u+q.u)%L!==0),w1=m.r.int(1,6),w2=m.r.int(1,6),sum=(w1+w2)*L+a.u+b.u,w=w1+w2,f=a.u+b.u;
    return m.ask({ask:`Find the sum of ${w1} ${a.t} and ${w2} ${b.t}. Give your answer as a mixed number in its simplest form.`,answer:mixed(sum,L),extra:needsMixed,clue:'Add the whole numbers. Then add the fractions.',start:`Add ${w1} and ${w2}. Then change ${a.t} and ${b.t} so they have the same denominator.`,
     steps:[['Add the whole numbers.',`${w1} + ${w2} = ${w}`],['Add the fractions.',`${a.u}/${L} + ${b.u}/${L} = ${f}/${L}`],['Put them together.',`${w} + ${f}/${L} = ${mixed(sum,L)}`]],
     slips:[{value:`${w} ${a.n+b.n}/${x+y}`,slip:'the denominators were added',say:'Do not add the denominators. Make them the same, then add only the numerators.'},{value:mixed(f,L),slip:'the whole numbers were left out',say:'Add the whole numbers too.'}]});}
   const [a,b,c]=m.until(()=>[part(m,x,L),part(m,y,L),part(m,y,L)],([p,q,s])=>(p.u+q.u+s.u)%L!==0),w=m.r.int(1,3),sum=a.u+b.u+w*L+c.u,[A,B]=two(m.r),C=m.r.pick(NAMES.filter(n=>n!==A&&n!==B)),thing=m.r.pick(['flour','rice','sugar','grapes']);
   return m.ask({ask:`How many kilograms of ${thing} did they buy altogether? Give your answer as a mixed number in its simplest form.`,answer:mixed(sum,L),unit:'kg',extra:needsMixed,context:[`${A} bought ${a.t} kg of ${thing}.`,`${B} bought ${b.t} kg of ${thing}.`,`${C} bought ${w} ${c.t} kg of ${thing}.`],
    clue:'Make all the denominators the same before you add.',start:`Write ${a.t}, ${b.t} and ${c.t} with denominator ${L}.`,
    steps:[['Write the fractions with the same denominator.',`${a.t} = ${a.u}/${L}, ${b.t} = ${b.u}/${L}, ${c.t} = ${c.u}/${L}`],['Add the fractions.',`${a.u}/${L} + ${b.u}/${L} + ${c.u}/${L} = ${a.u+b.u+c.u}/${L}`],['Add the whole kilograms.',`${w} + ${a.u+b.u+c.u}/${L} = ${mixed(sum,L)}`]],
    slips:[{value:mixed(a.u+b.u+c.u,L),slip:'the whole kilograms were left out',say:`Add the ${w} whole kilograms too.`}]});
  }},
 {id:'p4-rectangle-fence-cost',family:'area-perimeter:F023',from:[51671,72158],title:'Fence around a rectangle and its cost',objective:'Find the sides of a rectangle, then its perimeter and the cost of fencing it.',skillIds:['P4.S.AREA.01','P3.S.AREA.02'],
  make:m=>{
   const v=m.variant(4),who=m.r.pick(['Mr Tan','Mrs Lim','Mr Kumar','Mdm Aminah']),price=m.r.int(4,18),B=m.r.int(5,15),L=B+m.r.int(2,15),P=2*(L+B),area=L*B;
   if(v===0)return m.ask({ask:'How much does the whole fence cost?',answer:P*price,unit:'dollars',context:[`${who} has a rectangular garden ${L} m long and ${B} m wide.`,`A fence goes all round it. Each metre of fence costs $${price}.`],
    clue:'The fence follows all four sides of the garden.',start:`Find the perimeter of the ${L} m by ${B} m garden first.`,steps:[['Find the perimeter.',`${L} + ${B} + ${L} + ${B} = ${P} m`],['Multiply by the cost of 1 m.',`${P} × $${price} = $${num(P*price)}`]],
    slips:[{value:(L+B)*price,slip:'only two sides were counted',say:'A rectangle has four sides. Count both lengths and both breadths.'},{value:area*price,slip:'the area was used',say:'The fence goes around the edge. Use the perimeter, not the area.'}]});
   if(v===1)return m.ask({ask:'What is its perimeter?',answer:P,unit:'m',context:[`A rectangular field has an area of ${area} m².`,`It is ${B} m wide.`],clue:'Area is length times breadth. Find the missing side first.',start:`Divide ${area} by ${B} to find the length.`,
    steps:[['Find the length.',`${area} ÷ ${B} = ${L} m`],['Add all four sides.',`2 × (${L} + ${B}) = ${P} m`]],slips:[{value:L+B,slip:'only two sides were added',say:'That is half of the way round. Double it.'},{value:L,slip:'the length was given',say:'That is the length. Now find the distance all round.'}]});
   if(v===2)return m.ask({ask:'How much does it cost to fence it all round?',answer:P*price,unit:'dollars',context:[`${who} has a rectangular farm plot with an area of ${area} m².`,`Its length is ${L} m. Fencing costs $${price} for each metre.`],
    clue:'Find the breadth, then the perimeter, then the cost.',start:`Divide ${area} by ${L} to find the breadth.`,steps:[['Find the breadth.',`${area} ÷ ${L} = ${B} m`],['Find the perimeter.',`2 × (${L} + ${B}) = ${P} m`],['Find the cost.',`${P} × $${price} = $${num(P*price)}`]],
    slips:[{value:area*price,slip:'the area was multiplied by the price',say:'The price is for each metre of fence. Use the perimeter.'},{value:(L+B)*price,slip:'only two sides were fenced',say:'Fence all four sides.'}]});
   const w=m.r.int(1,4),OL=L+2*w,OB=B+2*w;
   return m.ask({ask:'How much does it cost to put a fence around the inner garden?',answer:P*price,unit:'dollars',context:[`A rectangular park is ${OL} m long and ${OB} m wide.`,`A path ${w} m wide goes all round inside it. The rest is a garden.`,`Fencing costs $${price} for each metre.`],
    picture:figure(`A rectangle ${OL} m by ${OB} m with an inner rectangle. The gap between them is ${w} m on every side.`,[box(0,0,OL,OB,'shade'),box(w,w,L,B,'paper'),top(0,OL,OB,`${OL} m`),left(0,OB,0,`${OB} m`),{k:'text',at:[OL/2,OB/2],t:'Garden'},{k:'text',at:[OL/2,w/2],t:`path ${w} m wide`,dy:w<2?-16:0}]),
    clue:'The path takes away its width from both ends of each side.',start:`Take ${w} m twice from ${OL} m to find the length of the garden.`,
    steps:[['Find the length and breadth of the garden.',`${OL} − ${2*w} = ${L} m, ${OB} − ${2*w} = ${B} m`],['Find the perimeter of the garden.',`2 × (${L} + ${B}) = ${P} m`],['Find the cost.',`${P} × $${price} = $${num(P*price)}`]],
    slips:[{value:2*(OL+OB)*price,slip:'the outer edge was fenced',say:'The fence goes around the inner garden, not the whole park.'},{value:2*(OL-w+OB-w)*price,slip:'the width of the path was taken away only once',say:'There is a path on both sides. Take its width away twice.'}]});
  }},
 {id:'p4-rectangle-square-lengths',family:'geometry-shapes:F013',from:[39165,30249],title:'Missing lengths in rectangles and squares',objective:'Use equal sides of squares and opposite sides of rectangles to find a length.',skillIds:['P4.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(4);
   if(v===0){const s=m.r.int(3,9),a=m.until(()=>m.r.int(3,12),x=>x!==s&&x!==2*s),L=a+s;
    return m.ask({ask:'Find the breadth of the big rectangle, marked “?”.',answer:2*s,unit:'cm',context:['A big rectangle is made of 1 rectangle and 2 identical squares.'],
     picture:figure(`A big rectangle ${L} cm long. On the left is a rectangle ${a} cm wide. On the right are two identical squares, one on top of the other. The breadth of the big rectangle is marked with a question mark.`,[box(0,0,a,2*s),box(a,0,s,s,'b'),box(a,s,s,s,'b'),top(0,L,2*s,`${L} cm`),bottom(0,a,0,`${a} cm`),left(0,2*s,0,'?')]),
     clue:'All sides of a square are equal.',start:`Take ${a} cm from ${L} cm to find the side of one square.`,steps:[['Find the side of a square.',`${L} − ${a} = ${s} cm`],['The breadth is as long as two sides of a square.',`${s} + ${s} = ${2*s} cm`]],
     slips:[{value:s,slip:'only one square was used',say:'That is one side of a square. The breadth covers two squares.'},{value:2*a,slip:'the rectangle’s width was doubled',say:`${a} cm is not a side of a square. Find the side of a square first.`}]});}
   if(v===1){const k=m.r.pick([3,4]),s=k*m.r.int(2,6),h=2*s/k;
    return m.ask({ask:'Find the breadth of the bottom rectangle, marked “?”.',answer:h,unit:'cm',context:['Two identical squares sit side by side on top of a rectangle.',`The length of the rectangle is ${k} times its breadth.`],
     picture:figure(`Two identical squares of side ${s} cm side by side. Under them is one rectangle as wide as both squares. Its breadth is marked with a question mark.`,[box(0,h,s,s,'b'),box(s,h,s,s,'b'),box(0,0,2*s,h),top(0,s,h+s,`${s} cm`),left(0,h,0,'?')]),
     clue:'The length of the rectangle is as long as two sides of a square.',start:`Find the length of the rectangle from the ${s} cm square.`,steps:[['Find the length of the rectangle.',`2 × ${s} = ${2*s} cm`],[`Divide by ${k} to find the breadth.`,`${2*s} ÷ ${k} = ${h} cm`]],
     slips:[{value:2*s,slip:'the length was given',say:'That is the length. The breadth is shorter.'},{value:s/k,slip:'only one square was used',say:'The rectangle is as long as two squares.'}]});}
   if(v===2){const a=m.r.int(7,15),b=m.r.int(3,a-2),L=a+b;
    return m.ask({ask:'Find the length marked “?”.',answer:a-b,unit:'cm',context:['The figure is made of a big square and a small square.',`The bottom of the figure is ${L} cm long. The big square has sides of ${a} cm.`],
     picture:figure(`A square of side ${a} cm next to a smaller square, on the same base of total length ${L} cm. The question mark is the height from the top of the small square up to the level of the top of the big square.`,[box(0,0,a,a),box(a,0,b,b,'b'),left(0,a,0,`${a} cm`),bottom(0,L,0,`${L} cm`),{k:'line',p:[[a,a],[L,a]],dash:true},right(b,a,L,'?')]),
     clue:'Find the side of the small square first.',start:`Take ${a} cm from ${L} cm.`,steps:[['Find the side of the small square.',`${L} − ${a} = ${b} cm`],['Compare the two heights.',`${a} − ${b} = ${a-b} cm`]],
     slips:[{value:b,slip:'the small square’s side was given',say:'That is the side of the small square. Find the gap above it.'}]});}
   const a=m.r.int(5,12),b=m.r.int(4,11),c=m.until(()=>m.r.int(3,a+b-3),x=>x!==a&&x!==b),d=a+b-c,h=m.r.int(3,5);
   return m.ask({ask:'Find the length marked “?”.',answer:d,unit:'cm',context:['A big rectangle is made of 4 small rectangles, in a top row and a bottom row.'],
    picture:figure(`A rectangle split into two rows. The top row has two parts ${a} cm and ${b} cm long. The bottom row has two parts, ${c} cm long and a question mark.`,[box(0,h,a,h,'a'),box(a,h,b,h,'b'),box(0,0,c,h,'c'),box(c,0,d,h,'a'),top(0,a,2*h,`${a} cm`),top(a,a+b,2*h,`${b} cm`),bottom(0,c,0,`${c} cm`),bottom(c,a+b,0,'?')]),
    clue:'Opposite sides of a rectangle are equal.',start:`Add ${a} cm and ${b} cm to find the length of the top of the big rectangle.`,steps:[['Find the length of the top side.',`${a} + ${b} = ${a+b} cm`],['The bottom side is just as long.',`${a+b} − ${c} = ${d} cm`]],
    slips:[{value:a+b,slip:'the whole side was given',say:'That is the whole bottom side. Take away the part you know.'}]});
  }},
 {id:'p4-fraction-linked-amounts',family:'fractions:F012',from:[30241,28584],title:'Amounts that differ by a fraction',objective:'Use stated differences to get from one amount to another.',skillIds:['P4.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3),[d1,d2]=m.r.pick(PAIRS),L=d2;
   if(v<2){const {w,a,p,q}=m.until(()=>({w:m.r.int(1,4),a:part(m,d1,L),p:part(m,d2,L),q:part(m,d1,L)}),x=>{const h=x.w*L+x.a.u,res=h-x.p.u+x.q.u;return res%L!==0&&res>L;}),h=w*L+a.u,low=h-p.u,res=low+q.u;
    const [things,unit,stuff]=v?['Jug','ℓ','water']:['Bag','kg','rice'];
    return m.ask({ask:`How much ${stuff} is in ${things} C? Give your answer as a mixed number in its simplest form.`,answer:mixed(res,L),unit,extra:needsMixed,context:[`${things} A has ${w} ${a.t} ${unit} of ${stuff}.`,`${things} A has ${p.t} ${unit} more ${stuff} than ${things} B.`,`${things} C has ${q.t} ${unit} more ${stuff} than ${things} B.`],
     clue:`Both A and C are compared with B. Find B first.`,start:`${things} B has less than ${things} A. Take ${p.t} ${unit} away from ${w} ${a.t} ${unit}.`,
     steps:[[`Find the amount in ${things} B.`,`${w} ${a.t} − ${p.t} = ${mixed(low,L)} ${unit}`],[`Add the extra amount to get ${things} C.`,`${mixed(low,L)} + ${q.t} = ${mixed(res,L)} ${unit}`]],
     slips:[{value:mixed(h+p.u+q.u,L),slip:'both differences were added to A',say:`B has less than A, so take away first.`},{value:mixed(low,L),slip:'the middle amount was given',say:`That is ${things} B. Now find ${things} C.`}]});}
   const {w,a,w2,p}=m.until(()=>({w:m.r.int(1,4),a:part(m,d1,L),w2:m.r.int(0,2),p:part(m,d2,L)}),x=>((x.w+x.w2)*L+x.a.u+x.p.u)%L!==0),first=w*L+a.u,gap=w2*L+p.u,res=first+gap,[A,B]=two(m.r),g=`${w2?w2+' ':''}${p.t}`;
   return m.ask({ask:`What is the length of ${B}’s ribbon? Give your answer as a mixed number in its simplest form.`,answer:mixed(res,L),unit:'m',extra:needsMixed,context:[`${A}’s ribbon is ${w} ${a.t} m long.`,`${B}’s ribbon is ${g} m longer than ${A}’s ribbon.`],
    clue:'The longer ribbon is the shorter one plus the difference.',start:`Add ${g} to ${w} ${a.t}.`,
    steps:[['Write both lengths with the same denominator.',`${mixed(first,L)} m and ${g} m are ${first}/${L} m and ${gap}/${L} m`],['Add them.',`${first}/${L} + ${gap}/${L} = ${res}/${L} = ${mixed(res,L)} m`]],
    slips:[{value:mixed(Math.abs(first-gap),L),slip:'the difference was taken away',say:`${B}’s ribbon is longer, so add.`}]});
  }},
 {id:'p4-counts-in-ratio-value',family:'money:F023',from:[42920,84134],title:'Find how many from a total value',objective:'Make equal groups of tickets or notes to find how many of each there are.',skillIds:['P4.S.MD.01','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES);
   if(v===0){const adult=m.r.pick([8,9,10,12,15]),child=m.r.int(3,7),t=m.r.pick([2,3,4]),g=m.r.int(12,60),value=adult+t*child,total=value*g,times=t===2?'twice':`${t} times`;
    return m.ask({ask:'How many child tickets were sold?',answer:t*g,context:[`${who} sold tickets for a show and collected $${num(total)}.`,`The number of child tickets sold was ${times} the number of adult tickets.`],
     picture:table('Ticket prices',['Ticket','Price'],[['Child',`$${child}`],['Adult',`$${adult}`]]),clue:`Make groups of 1 adult ticket and ${t} child tickets.`,start:`Find the cost of one group: 1 adult ticket and ${t} child tickets.`,
     steps:[['Find the value of one group.',`$${adult} + ${t} × $${child} = $${value}`],['Find the number of groups.',`${total} ÷ ${value} = ${g}`],[`Each group has ${t} child tickets.`,`${g} × ${t} = ${t*g}`]],
     slips:[{value:g,slip:'the number of groups was given',say:`That is the number of adult tickets. There are ${times} as many child tickets.`}]});}
   if(v===1){const [big,small]=m.r.pick([[10,2],[5,2],[10,5],[50,10]]),t=m.r.pick([2,3]),g=m.r.int(2,8),value=t*big+small,total=value*g,thing=m.r.pick(['a bag','a printer','some books','a pair of shoes','a toy set']);
    return m.ask({ask:`How many $${small} notes did ${who} give the cashier?`,answer:g,context:[`${who} paid exactly $${num(total)} for ${thing}.`,`${who} used only $${big} and $${small} notes.`,`There were ${t===2?'twice':'3 times'} as many $${big} notes as $${small} notes.`],
     clue:`Put the notes into equal groups. Each group has one $${small} note.`,start:`Make one group with 1 note of $${small} and the $${big} notes that go with it. Find its value.`,
     steps:[['Find the value of one group.',`${t} × $${big} + $${small} = $${value}`],['Find the number of groups.',`${total} ÷ ${value} = ${g}`],[`Each group has one $${small} note, so the number of $${small} notes is`,`${g}`]],
     slips:[{value:t*g,slip:`the number of $${big} notes was given`,say:`That is the number of $${big} notes. Find the $${small} notes.`}]});}
   const [t,n]=m.r.pick([[2,3],[3,4],[2,5],[3,5]]),g=m.r.int(2,8),fives=t*g,twos=n*g,sum5=5*fives,total=sum5+2*twos;
   return m.ask({ask:`How much money is in the box altogether?`,answer:total,unit:'dollars',context:[`${who} has only $5 notes and $2 notes in a box.`,`The $5 notes are worth $${sum5} altogether.`,`The number of $5 notes is ${t}/${n} of the number of $2 notes.`],
    clue:'Change the value of the $5 notes into a number of notes first.',start:`Divide ${sum5} by 5 to count the $5 notes.`,
    steps:[['Count the $5 notes.',`${sum5} ÷ 5 = ${fives}`],[`The $5 notes are ${t} units and the $2 notes are ${n} units.`,`${fives} ÷ ${t} = ${g}, ${n} × ${g} = ${twos}`],['Add the value of both kinds.',`$${sum5} + ${twos} × $2 = $${total}`]],
    slips:[{value:2*twos,slip:'only the $2 notes were counted',say:'Add the value of the $5 notes too.'},{value:sum5+2*fives,slip:'both kinds had the same number of notes',say:'There are more $2 notes than $5 notes. Use the fraction.'}]});
  }},
 {id:'p4-area-with-cutouts',family:'area-perimeter:F028',from:[86925,79834],title:'Area left after parts are cut out',objective:'Take the areas of the cut-out parts away from the whole area.',skillIds:['P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const n=m.r.pick([2,3]),c=m.r.int(2,5),W=n*(c+m.r.int(2,4)),H=c+m.r.int(3,8),slot=W/n,area=W*H,out=n*c*c,y=(H-c)/2;
    return m.ask({ask:'Find the area of the card that is left.',answer:area-out,unit:'cm²',context:[`A rectangular card is ${W} cm by ${H} cm.`,`${n} squares, each of side ${c} cm, are cut out of it.`],
     picture:figure(`A rectangle ${W} cm by ${H} cm with ${n} square holes of side ${c} cm. The shaded card is what is left.`,[box(0,0,W,H,'shade'),...range(n).map(i=>box(i*slot+(slot-c)/2,y,c,c,'paper')),top(0,W,H,`${W} cm`),left(0,H,0,`${H} cm`),top((slot-c)/2,(slot+c)/2,y+c,`${c} cm`)]),
     clue:'Find the whole area, then take away all the holes.',start:`Find ${W} × ${H}. Then find the area of one square hole.`,
     steps:[['Find the area of the rectangle.',`${W} × ${H} = ${area} cm²`],[`Find the area of the ${n} squares.`,`${n} × ${c} × ${c} = ${out} cm²`],['Take away.',`${area} − ${out} = ${area-out} cm²`]],
     slips:[{value:area-c*c,slip:'only one square was taken away',say:`There are ${n} squares to take away.`},{value:out,slip:'the area cut out was given',say:'That is the part cut out. Take it away from the card.'}]});}
   if(v===1){const s=m.r.int(8,20),p=m.r.int(3,s-4),price=m.r.int(3,12),left_=s*s-p*p;
    return m.ask({ask:'How much does the grass cost?',answer:left_*price,unit:'dollars',context:[`A square garden has sides of ${s} m. It has a square pond with sides of ${p} m.`,`Grass is laid on the rest of the garden. It costs $${price} for each square metre.`],
     picture:figure(`A square of side ${s} m with a square pond of side ${p} m inside it.`,[box(0,0,s,s,'a'),box((s-p)/2,(s-p)/2,p,p,'c'),{k:'text',at:[s/2,s/2],t:'Pond'},bottom(0,s,0,`${s} m`),top((s-p)/2,(s+p)/2,(s+p)/2,`${p} m`)]),
     clue:'No grass is laid on the pond.',start:`Find the area of the garden and the area of the pond.`,
     steps:[['Find the area of the garden.',`${s} × ${s} = ${s*s} m²`],['Take away the pond.',`${s*s} − ${p} × ${p} = ${left_} m²`],['Find the cost.',`${left_} × $${price} = $${num(left_*price)}`]],
     slips:[{value:s*s*price,slip:'the pond was not taken away',say:'No grass goes on the pond. Take its area away first.'}]});}
   const n=m.r.int(2,5),a=m.r.int(2,3),b=m.r.int(1,2),W=n*a+m.r.int(3,9),H=m.r.int(3,6),price=m.r.int(3,9),area=W*H,rest=area-n*a*b;
   return m.ask({ask:'How much does it cost to paint the wall?',answer:rest*price,unit:'dollars',context:[`A wall is ${W} m long and ${H} m high.`,`It has ${n} identical windows. Each window is ${a} m by ${b} m.`,`The windows are not painted. Painting costs $${price} for each square metre.`],
    clue:'Only the wall around the windows is painted.',start:`Find the area of the wall, then the area of all ${n} windows.`,
    steps:[['Find the area of the wall.',`${W} × ${H} = ${area} m²`],['Find the area of all the windows.',`${n} × ${a} × ${b} = ${n*a*b} m²`],['Find the painted area.',`${area} − ${n*a*b} = ${rest} m²`],['Find the cost.',`${rest} × $${price} = $${num(rest*price)}`]],
    slips:[{value:(area-a*b)*price,slip:'only one window was taken away',say:`Take away all ${n} windows.`},{value:area*price,slip:'the windows were painted too',say:'Take the windows away before you find the cost.'}]});
  }},
 {id:'p4-joined-rectangles-side',family:'area-perimeter:F012',from:[32407,85862],title:'Find a side from a joined figure’s perimeter',objective:'Count equal lengths around a figure to find one side of a rectangle.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   if(v<2){const k=m.r.pick([2,3,4]),b=m.r.int(2,9),l=k*b,n=4*k+2,P=n*b;
    const picture=capped(k,[],`${k} identical upright rectangles side by side, with one more rectangle of the same size lying across the top. The length of each rectangle equals ${k} breadths.`);
    const steps:Step[]=[['The lying rectangle shows that 1 length is as long as the breadths below it.',`1 length = ${k} breadths`],['Count the breadths all round the figure.',`${n} breadths = ${P} cm`],['Find 1 breadth.',`${P} ÷ ${n} = ${b} cm`]];
    const context=[...cappedText(k),`The perimeter of the figure is ${P} cm.`],clue='Write every side of the figure as a number of short sides of a rectangle.',start=`The length of one rectangle is the same as ${k} breadths. Now count the breadths around the figure.`;
    if(!v)return m.ask({ask:'Find the length of one rectangle.',answer:l,unit:'cm',context,picture,clue,start,steps:[...steps,['Find 1 length.',`${k} × ${b} = ${l} cm`]],slips:[{value:b,slip:'the breadth was given',say:'That is the breadth. The question asks for the length.'}]});
    return m.ask({ask:'Find the area of one rectangle.',answer:l*b,unit:'cm²',context,picture,clue,start,steps:[...steps,['Find 1 length.',`${k} × ${b} = ${l} cm`],['Find the area.',`${l} × ${b} = ${l*b} cm²`]],slips:[{value:2*(l+b),slip:'the perimeter was found',say:'Area is length times breadth.'},{value:b*b,slip:'the breadth was used twice',say:'Multiply the length by the breadth.'}]});}
   const s=m.r.int(4,12),w=m.until(()=>m.r.int(2,11),x=>x!==s),P=4*s+4*w;
   return m.ask({ask:'Find the length of one rectangle, marked “?”.',answer:w,unit:'cm',context:['The figure is made of 1 square and 2 identical rectangles.',`The square has sides of ${s} cm. The perimeter of the figure is ${P} cm.`],
    picture:figure(`A square of side ${s} cm with an identical rectangle joined on its left and on its right. All three have the same height. The length of one rectangle is marked with a question mark.`,[box(0,0,w,s),box(w,0,s,s,'b'),box(w+s,0,w,s),top(w,w+s,s,`${s} cm`),bottom(0,w,0,'?')]),
    clue:'Go round the figure and see which lengths you know.',start:`Count the sides of length ${s} cm on the outside of the figure.`,
    steps:[[`The outside has 4 sides of ${s} cm: two on the square and one at each end.`,`4 × ${s} = ${4*s} cm`],['The rest is 4 equal rectangle lengths.',`${P} − ${4*s} = ${4*w} cm`],['Find one length.',`${4*w} ÷ 4 = ${w} cm`]],
    slips:[{value:(P-2*s)/4,slip:'the two end sides were left out',say:'The two ends of the figure are also sides of the perimeter.'},{value:4*w,slip:'the four lengths were not shared',say:'That is 4 lengths together. Divide by 4.'}]});
  }},
 {id:'p4-equal-square-tiles',family:'area-perimeter:F029',from:[95440,84136],title:'Figures made of equal squares',objective:'Use the area of one square to find a total area, or the side from the total.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),s=m.r.int(2,9);
   if(v<2){const rows=m.until(()=>range(m.r.pick([2,3])).map(()=>m.r.int(1,4)),r=>r[0]+r.reduce((a,b)=>a+b,0)-r[0]>=4),n=rows.reduce((a,b)=>a+b,0);
    const cells=rows.flatMap((c,y)=>range(c).map(x=>box(x,y,1,1,'a'))),area=n*s*s;
    if(!v)return m.ask({ask:'Find the area of the figure.',answer:area,unit:'cm²',context:[`The figure is made of ${n} identical squares of side ${s} cm.`],picture:figure(`A figure of ${n} identical squares, each with side ${s} cm.`,[...cells,bottom(0,1,0,`${s} cm`)]),
     clue:'Find the area of one square first.',start:`One square is ${s} cm by ${s} cm.`,steps:[['Find the area of one square.',`${s} × ${s} = ${s*s} cm²`],[`Multiply by the ${n} squares.`,`${n} × ${s*s} = ${area} cm²`]],
     slips:[{value:n*s,slip:'the side was not squared',say:'The area of a square is side × side.'},{value:s*s,slip:'only one square was counted',say:`There are ${n} squares.`}]});
    return m.ask({ask:'Find the length of one side of a square.',answer:s,unit:'cm',context:[`The figure is made of ${n} identical squares. Its area is ${area} cm².`],picture:figure(`A figure of ${n} identical squares. Its total area is ${area} square centimetres.`,cells),
     clue:'Share the area equally among the squares.',start:`Divide ${area} by ${n} to find the area of one square.`,steps:[['Find the area of one square.',`${area} ÷ ${n} = ${s*s} cm²`],['Which number times itself gives this area?',`${s} × ${s} = ${s*s}, so the side is ${s} cm`]],
     slips:[{value:s*s,slip:'the area of one square was given',say:'That is the area of one square. What is its side?'}]});}
   const k=m.r.int(6,15),count=2*k-1,items:FigureItem[]=[];let at=0;
   for(const n of [1,2,3]){items.push(...range(n).map(x=>box(at+x,0,1,1)),...range(n-1).map(y=>box(at,y+1,1,1)),{k:'text',at:[at+n/2,-.7],t:`Figure ${n}`});at+=n+2.2;}
   return m.ask({ask:`Find the area of Figure ${k}.`,answer:count*s*s,unit:'cm²',context:[`Each figure is made of squares of side ${s} cm. The pattern continues.`],picture:figure('Figure 1 is 1 square. Figure 2 is an L shape of 3 squares. Figure 3 is an L shape of 5 squares. Each new figure has one more square along the bottom and one more going up.',items),
    clue:'Find how many squares are added from one figure to the next.',start:'Count the squares: Figure 1 has 1, Figure 2 has 3, Figure 3 has 5.',
    steps:[['2 squares are added each time.',`${k} − 1 = ${k-1} steps after Figure 1`],[`Find the number of squares in Figure ${k}.`,`1 + ${k-1} × 2 = ${count}`],['Multiply by the area of one square.',`${count} × ${s} × ${s} = ${num(count*s*s)} cm²`]],
    slips:[{value:count,slip:'the number of squares was given',say:'That is the number of squares. Now find their area.'},{value:(2*k+1)*s*s,slip:'one step too many was added',say:'Figure 1 has only 1 square. Count the steps after Figure 1.'}]});
  }},
 {id:'p4-equal-number-of-two-items',family:'money:F037',from:[103139],title:'Buying the same number of two things',objective:'Pair one of each item to solve problems about equal numbers bought.',skillIds:['P4.S.MD.01','P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(3),[a,b]=m.r.pick([['pen','file'],['ruler','notebook'],['muffin','pie'],['mug','plate'],['cap','shirt']]),p=m.r.int(2,9),q=m.until(()=>m.r.int(3,15),x=>x!==p),n=m.r.int(4,25),pair=p+q,total=n*pair,who=m.r.pick(['Mrs Goh','Mr Ali','Mdm Devi','Mr Ong']);
   const paid=[`${who} bought the same number of ${a}s and ${b}s.`,`Each ${a} cost $${p} and each ${b} cost $${q}.`,`${who} spent $${num(total)} altogether.`];
   const pairStep:Step=[`Find the cost of 1 ${a} and 1 ${b} together.`,`$${p} + $${q} = $${pair}`],numStep:Step=['Find the number of pairs.',`${total} ÷ ${pair} = ${n}`],start=`Put 1 ${a} and 1 ${b} together. Find what one such pair costs.`;
   if(v===0)return m.ask({ask:`What is the cost of 1 ${b}?`,answer:q,unit:'dollars',context:[`${n} ${a}s and ${n} ${b}s cost $${num(total)} altogether.`,`1 ${a} costs $${p}.`],clue:`There is one ${b} for every ${a}. Think in pairs.`,start:`Share $${num(total)} among the ${n} pairs.`,
    steps:[[`Find the cost of 1 ${a} and 1 ${b}.`,`$${num(total)} ÷ ${n} = $${pair}`],[`Take away the cost of the ${a}.`,`$${pair} − $${p} = $${q}`]],slips:[{value:pair,slip:'the price of the pair was given',say:`That is the cost of one ${a} and one ${b}. Take away the ${a}.`}]});
   if(v===1)return m.ask({ask:`How many items did ${who} buy altogether?`,answer:2*n,context:paid,clue:'Each pair has 2 items.',start,steps:[pairStep,numStep,['Each pair has 2 items.',`${n} × 2 = ${2*n}`]],
    slips:[{value:n,slip:'the number of pairs was given',say:'That is the number of pairs. Each pair has 2 items.'}]});
   return m.ask({ask:`How much did ${who} spend on ${b}s?`,answer:n*q,unit:'dollars',context:paid,clue:`There is one ${b} for every ${a}. Think in pairs.`,start,steps:[pairStep,numStep,[`Find the cost of ${n} ${b}s.`,`${n} × $${q} = $${n*q}`]],
    slips:[{value:n*p,slip:`the money for the ${a}s was found`,say:`That is the money spent on ${a}s. Find the ${b}s.`},{value:n,slip:'the number of pairs was given',say:`That is how many ${b}s. Now find their cost.`}]});
  }},
 {id:'p4-sales-from-leftovers',family:'data-graphs:F020',from:[42945],title:'What was sold, from a graph of leftovers',objective:'Use the number baked and the number left to work out how many were sold.',skillIds:['P3.S.GRAPH.01','P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(4),labels=['Plain','Cocoa','Lemon','Oat','Nut'],start=m.r.pick([100,120,150,200]),values=m.until(()=>labels.map(()=>10*m.r.int(1,8)),x=>new Set(x).size===5);
   const context=[`A baker baked ${start} buns of each flavour.`,'The graph shows the number of buns left unsold at the end of the day.'],picture={type:'bars' as const,labels,values,scale:10};
   if(v===0||v===2){const most=v===0,target=most?Math.min(...values):Math.max(...values),ans=labels[values.indexOf(target)],other=labels[values.indexOf(most?Math.max(...values):Math.min(...values))];
    return m.choose({ask:`Which flavour sold the ${most?'most':'fewest'} buns?`,answer:ans,context,picture,clue:'Every flavour started with the same number of buns. The graph shows what was not sold.',start:'Think: if many buns are left, were many or few sold?',
     steps:[['All flavours started with the same number.',`${start} each`],[`The ${most?'most':'fewest'} sold means the ${most?'fewest':'most'} left: ${ans}, with ${target} left.`,`${start} − ${target} = ${start-target} sold`]],slips:[{value:other,slip:'the graph was read as buns sold',say:'The graph shows buns left, not buns sold.'}]},[other,...labels.filter(l=>l!==ans&&l!==other)]);}
   if(v===1){const i=m.r.int(0,3),j=m.r.int(i+1,4),left_=values[i]+values[j],sold=2*start-left_;
    return m.ask({ask:`How many ${labels[i]} and ${labels[j]} buns were sold altogether?`,answer:sold,context,picture,clue:'Sold is the number baked take away the number left.',start:`Read the bars for ${labels[i]} and ${labels[j]}. How many buns of these two flavours were baked?`,
     steps:[['Find the number baked for the two flavours.',`2 × ${start} = ${2*start}`],['Add the numbers left.',`${values[i]} + ${values[j]} = ${left_}`],['Take away.',`${2*start} − ${left_} = ${sold}`]],slips:[{value:left_,slip:'the buns left were added',say:'Those are the buns left. Take them from the number baked.'},{value:start-left_,slip:'only one lot of baked buns was used',say:'Each flavour had its own buns baked.'}]});}
   const left_=values.reduce((a,b)=>a+b,0),sold=5*start-left_;
   return m.ask({ask:'How many buns were sold altogether?',answer:sold,context,picture,clue:'Find all the buns baked and all the buns left.',start:`There are 5 flavours with ${start} buns each.`,
    steps:[['Find the number baked.',`5 × ${start} = ${5*start}`],['Add the numbers left.',`${values.join(' + ')} = ${left_}`],['Take away.',`${5*start} − ${left_} = ${sold}`]],slips:[{value:left_,slip:'the buns left were given',say:'Those are the buns left. Take them from the number baked.'}]});
  }},
 {id:'p4-repeating-block',family:'patterns:F002',from:[9889,32390],title:'Far along a repeating pattern',objective:'Find the part that repeats and use division to look far along a pattern.',skillIds:['P4.S.WN.05','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3),len=m.r.pick([3,4,5]);
   const clue='Find the group that keeps repeating. See how many whole groups fit.',steps=(N:number,block:(string|number)[]):[number,number,Step]=>{const g=Math.floor(N/block.length),r=N%block.length;return [g,r,['Divide by the number of items in one group.',`${N} ÷ ${block.length} = ${g} remainder ${r}`]];};
   const show=(block:(string|number)[])=>[...block,...block,...block].join(' ')+' …';
   if(v===0){const block=m.r.shuffle(['A','B','C','D','E']).slice(0,len);if(len>3&&m.r.int(0,1))block[len-1]=block[0];const N=m.r.int(26,99),[g,r,div]=steps(N,block),ans=block[(N-1)%block.length];
    return m.choose({ask:`Which letter is in position ${N}?`,answer:ans,context:['The letters repeat in the same way.',show(block)],clue,start:`One group is ${block.join(' ')}. Divide ${N} by the number of letters in it.`,
     steps:[div,r?[`After ${g} whole groups, count ${r} more: the letter is ${ans}.`,`position ${r} in the group`]:[`There is no remainder, so it is the last letter of a group: ${ans}.`,`last letter = ${ans}`]]},['A','B','C','D','E'].filter(x=>x!==ans));}
   if(v===1){const letters=['P','Q','R'],block=m.until(()=>range(len+1).map(()=>m.r.pick(letters)),b=>new Set(b).size===3&&[1,2,3].every(p=>p>=b.length||b.length%p||b.some((x,i)=>x!==b[i%p]))),want=m.r.pick(letters),N=m.r.int(30,90),[g,r,div]=steps(N,block),each=block.filter(x=>x===want).length,extra=block.slice(0,r).filter(x=>x===want).length,ans=g*each+extra;
    return m.ask({ask:`How many times does ${want} appear in the first ${N} letters?`,answer:ans,context:['The letters repeat in the same way.',show(block)],clue,start:`One group is ${block.join(' ')}. Count the ${want}s in one group.`,
     steps:[div,[`Count ${want} in the whole groups.`,`${g} × ${each} = ${g*each}`],[r?`Count ${want} in the ${r===1?'letter':`${r} letters`} left over.`:'There are no letters left over.',`${g*each} + ${extra} = ${ans}`]],slips:[{value:g*each,slip:'the letters left over were forgotten',say:'Look at the letters after the last whole group too.'},{value:g,slip:'the number of groups was given',say:`One group may hold more than one ${want}.`}]});}
   const block=m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,len),N=m.r.int(22,70),[g,r,div]=steps(N,block),one=block.reduce((a,b)=>a+b,0),rest=block.slice(0,r).reduce((a,b)=>a+b,0),ans=g*one+rest;
   return m.ask({ask:`Find the sum of the first ${N} digits.`,answer:ans,context:['The digits repeat in the same way.',show(block)],clue,start:`Add the digits in one group: ${block.join(', ')}.`,
    steps:[div,['Add one group, then multiply by the number of groups.',`${g} × ${one} = ${g*one}`],[r?`Add the ${r===1?'first digit':`first ${r} digits`} of the next group.`:'There are no digits left over.',`${g*one} + ${rest} = ${ans}`]],slips:[{value:g*one,slip:'the digits left over were forgotten',say:'Add the digits after the last whole group too.'}]});
  }},
 {id:'p4-two-missing-terms',family:'patterns:F000',from:[8242],title:'Two missing numbers in a sequence',objective:'Find the step between numbers and use it to fill two gaps.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(2),step=m.r.pick([9,11,25,50,99,101,200,250,500,1000,1001,2000]),a=v?m.r.int(12000,90000):m.r.int(120,9000),down=v===1&&step*5<a,d=down?-step:step,t=range(6).map(i=>a+i*d);
   const gaps=m.r.pick([[2,4],[2,5],[3,5],[0,3],[1,4],[0,5]]),shown=t.map((x,i)=>i===gaps[0]?'(a)':i===gaps[1]?'(b)':String(x));
   const k=range(5).find(i=>!gaps.includes(i)&&!gaps.includes(i+1))!,verb=down?'Subtract':'Add',op=down?'−':'+';
   const fill=(i:number)=>i===0?`${t[1]} ${down?'+':'−'} ${step} = ${t[0]}`:`${t[i-1]} ${op} ${step} = ${t[i]}`;
   return m.pair({ask:'Find the two missing numbers, (a) and (b).',context:['The numbers follow a pattern.',shown.join(', ')],clue:'Find two numbers that are next to each other. Their difference is the step.',start:`Compare ${t[k]} and ${t[k+1]}.`,
    steps:[[`Find the step. The numbers get ${down?'smaller':'bigger'}.`,`${Math.max(t[k],t[k+1])} − ${Math.min(t[k],t[k+1])} = ${step}`],[gaps[0]===0?'For (a), go back one step from the second number.':`For (a), ${verb.toLowerCase()} the step.`,fill(gaps[0])],[`For (b), ${verb.toLowerCase()} the step.`,fill(gaps[1])]]},[t[gaps[0]],t[gaps[1]]],['(a)','(b)']);
  }},
 {id:'p4-count-parallel-pairs',family:'geometry-shapes:F006',from:[1847,7918],title:'Parallel sides in figures',objective:'Spot parallel and perpendicular sides in shapes, on a grid and by name.',skillIds:['P3.S.LINES.01','P4.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(3),turn=m.r.int(0,3),flip=m.r.int(0,1);
   const move=(p:Pt):Pt=>{let [x,y]=p;if(flip)x=-x;for(let i=0;i<turn;i++)[x,y]=[-y,x];return [x,y];};
   if(v===0){const sx=m.r.pick([1,1.3,1.6]),shape=m.r.pick<{n:number;p:Pt[]}>([{n:1,p:[[0,0],[6,0],[4,3],[1,3]]},{n:2,p:[[0,0],[5,0],[7,3],[2,3]]},{n:2,p:[[0,0],[6,0],[6,4],[0,4]]},{n:3,p:[[2,0],[5,0],[7,3],[5,6],[2,6],[0,3]]},{n:1,p:[[0,0],[5,0],[5,3],[2.5,5],[0,3]]},{n:6,p:[[0,0],[6,0],[6,2],[3,2],[3,5],[0,5]]},{n:1,p:[[0,0],[6,0],[4,4],[0,4]]},{n:4,p:[[2,0],[5,0],[7,2],[7,5],[5,7],[2,7],[0,5],[0,2]]},{n:0,p:[[0,0],[6,1],[3,5]]},{n:0,p:[[0,0],[3,-2],[6,0],[3,5]]}]);
    const pts=shape.p.map(([x,y])=>move([x*sx,y]));
    return m.ask({ask:'How many pairs of parallel sides does this figure have?',answer:shape.n,context:['Look at the sides of the figure.'],picture:figure(`A closed figure with ${pts.length} straight sides.`,[{k:'poly',p:pts,fill:'a'}]),
     clue:'Parallel lines go in the same direction and never meet, even if they are made longer.',start:'Group the sides that go in the same direction.',steps:[['Group the sides by direction. Each two sides in a group make one pair.','2 sides = 1 pair, 3 sides = 3 pairs'],['Count all the pairs.',`${shape.n}`]],
     slips:[{value:pts.length,slip:'the sides were counted',say:'Count pairs of parallel sides, not all the sides.'},{value:shape.n*2,slip:'each side in a pair was counted',say:'Two parallel sides make only one pair.'}]});}
   if(v===1){const raw=m.r.pick<Pt[]>([[[0,0],[4,0],[4,2],[6,4],[2,4],[0,2]],[[0,0],[5,0],[5,3],[3,5],[1,3],[0,3]],[[0,0],[3,0],[5,2],[5,5],[2,5],[0,3]],[[0,1],[2,0],[6,0],[6,3],[4,4],[0,4]],[[0,0],[6,0],[4,2],[4,5],[1,5],[1,1]]]);
    const names='ABCDEF',pts=raw.map(move),n=pts.length,sides=range(n).map(i=>({t:names[i]+names[(i+1)%n],d:[pts[(i+1)%n][0]-pts[i][0],pts[(i+1)%n][1]-pts[i][1]]}));
    const yes:string[]=[],no:string[]=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=sides[i],b=sides[j],par=a.d[0]*b.d[1]===a.d[1]*b.d[0],perp=a.d[0]*b.d[0]+a.d[1]*b.d[1]===0;(par?yes:no).push(`${a.t} is parallel to ${b.t}.`);(perp?yes:no).push(`${a.t} is perpendicular to ${b.t}.`);}
    const ans=m.r.pick(yes),wrong=m.r.shuffle(no).slice(0,3),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
    const grid:FigureItem[]=[...range(Math.max(...xs)-Math.min(...xs)+3).map(i=>({k:'line' as const,p:[[Math.min(...xs)-1+i,Math.min(...ys)-1],[Math.min(...xs)-1+i,Math.max(...ys)+1]] as Pt[],thin:true,dash:true})),...range(Math.max(...ys)-Math.min(...ys)+3).map(i=>({k:'line' as const,p:[[Math.min(...xs)-1,Math.min(...ys)-1+i],[Math.max(...xs)+1,Math.min(...ys)-1+i]] as Pt[],thin:true,dash:true}))];
    const where=pts.map((p,i)=>`${names[i]} is ${p[0]-Math.min(...xs)} right and ${p[1]-Math.min(...ys)} up`).join(', ');
    return m.choose({ask:'Which statement about the figure is true?',answer:ans,context:['Figure ABCDEF is drawn on a square grid.'],picture:figure(`Figure ABCDEF on a square grid. Counting squares from the bottom left: ${where}.`,[...grid,{k:'poly',p:pts},...pts.flatMap((p,i):FigureItem[]=>[{k:'dot',at:p},{k:'text',at:p,t:names[i],dx:p[0]>cx?14:-14,dy:p[1]>=cy?14:-14}])]),
     clue:'Count the squares each side goes across and up.',start:'Check one statement at a time. Find the two sides in the figure.',steps:[['Parallel sides slant the same way. Perpendicular sides meet, or would meet, at a right angle.','compare squares across and up'],[`Only one statement matches the figure: ${ans}`,ans]]},wrong);}
   const names=m.r.pick(['ABCD','PQRS','WXYZ','EFGH','KLMN','JKLM']),i=m.r.int(0,3),side=(j:number)=>names[j%4]+names[(j+1)%4],given=side(i),ans=side(i+2),shape=m.r.pick(['rectangle','square']),want=m.r.pick(['parallel','perpendicular']);
   if(want==='parallel')return m.choose({ask:`Which side is parallel to ${given}?`,answer:ans,context:[`${names} is a ${shape}. Its corners are named in order.`],clue:`Opposite sides of a ${shape} are parallel.`,start:`Draw the ${shape} and write ${names.split('').join(', ')} round its corners.`,
    steps:[[`Draw ${names}. Find side ${given}.`,given],['The parallel side is the one opposite. It shares no corner.',ans]],slips:[{value:side(i+1),slip:'a side next to it was chosen',say:'Sides that meet at a corner are not parallel.'}]},[side(i+1),side(i+3),names[0]+names[2]]);
   const per=side(i+1);
   return m.choose({ask:`Which of these sides is perpendicular to ${given}?`,answer:per,context:[`${names} is a ${shape}. Its corners are named in order.`],clue:`Sides of a ${shape} that meet at a corner are perpendicular.`,start:`Draw the ${shape} and write ${names.split('').join(', ')} round its corners.`,
    steps:[[`Draw ${names}. Find side ${given}.`,given],[`Choose a side that meets ${given} at a corner.`,per]],slips:[{value:ans,slip:'the opposite side was chosen',say:'The opposite side is parallel, not perpendicular.'}]},[ans,names[0]+names[2],names[1]+names[3]]);
  }},
 {id:'p4-multiple-now-and-later',family:'whole-numbers:F031',from:[30464,51691],title:'A multiple now and after adding',objective:'List multiples and test each one against a second clue.',skillIds:['P4.S.FACT.03'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES);
   const {a,b,k,lo,hi,fits}=m.until(()=>{const a=m.r.int(3,9),b=m.r.int(3,9),k=v===2?1:m.r.int(1,6),lo=10*m.r.int(0,v===2?6:1),hi=lo+(v===2?30:m.r.pick([20,30,40]));const fits:number[]=[];for(let x=lo+1;x<hi;x++)if(x%a===0&&(x+k)%b===0)fits.push(x);return {a,b,k,lo,hi,fits};},x=>x.fits.length===1&&x.a!==x.b&&x.fits[0]>=4);
   const x=fits[0],list=range(Math.ceil(hi/a)+1).map(i=>i*a).filter(n=>n>lo&&n<hi);
   const listStep:Step=[`List the multiples of ${a} between ${lo} and ${hi}.`,list.join(', ')];
   const test:Step=[`Add ${k} to each. Find the one that is a multiple of ${b}.`,`${x} + ${k} = ${x+k} = ${b} × ${(x+k)/b}`];
   if(v===2)return m.ask({ask:'What is the number?',answer:x+1,context:[`A number is between ${lo+1} and ${hi+1}.`,`It is 1 more than a multiple of ${a}. It is also a multiple of ${b}.`],clue:'List the numbers that fit the first clue. Then test the second.',start:`List the multiples of ${a} and add 1 to each.`,
    steps:[listStep,test],slips:[{value:x,slip:'1 was not added',say:'The number is 1 more than the multiple.'}]});
   const later=v===1,answer=later?x+k:x,when=k===1?'Next year':`In ${k} years’ time`;
   return m.ask({ask:later?`How old will ${who} be ${k===1?'next year':`in ${k} years’ time`}?`:`How old is ${who} now?`,answer,unit:'years old',context:[`${who}’s age is between ${lo} and ${hi}. It is a multiple of ${a}.`,`${when}, ${who}’s age will be a multiple of ${b}.`],
    clue:'List the ages that fit the first clue. Then test each one with the second.',start:`Write down the multiples of ${a} between ${lo} and ${hi}.`,steps:[listStep,test,later?[`That is ${who}’s age then.`,`${x+k}`]:[`So ${who}’s age now is`,`${x}`]],
    slips:[{value:later?x:x+k,slip:later?'the age now was given':'the later age was given',say:later?'That is the age now. The question asks for the later age.':'That is the later age. The question asks for the age now.'}]});
  }},
 {id:'p4-joined-figure-perimeter',family:'area-perimeter:F030',from:[2236,3180],title:'Perimeter of joined shapes',objective:'Find the outer edge of a figure made by joining squares and rectangles.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){const a=m.r.int(4,12),b=m.r.int(3,10),h1=m.r.int(7,12),h2=m.r.int(3,h1-2),p1=2*(a+h1),p2=2*(b+h2),P=p1+p2-2*h2;
    return m.ask({ask:'Find the perimeter of the figure.',answer:P,unit:'cm',context:[`A ${a} cm by ${h1} cm rectangle and a ${b} cm by ${h2} cm rectangle are joined.`],
     picture:figure(`A rectangle ${a} cm wide and ${h1} cm tall, joined on its right to a rectangle ${b} cm wide and ${h2} cm tall, with their bottoms in line.`,[box(0,0,a,h1),box(a,0,b,h2,'b'),top(0,a,h1,`${a} cm`),left(0,h1,0,`${h1} cm`),bottom(a,a+b,0,`${b} cm`),right(0,h2,a+b,`${h2} cm`)]),
     clue:'The side where the shapes touch is inside the figure. It is not part of the perimeter.',start:`Find the perimeter of each rectangle. They touch along ${h2} cm.`,
     steps:[['Find the two perimeters.',`${p1} cm and ${p2} cm`],[`The shared ${h2} cm side is lost from both rectangles.`,`${p1} + ${p2} − 2 × ${h2} = ${P} cm`]],slips:[{value:p1+p2,slip:'the shared side was counted',say:'The joined side is inside the figure. Take it away from both rectangles.'},{value:p1+p2-h2,slip:'the shared side was taken away only once',say:'Both rectangles lose that side.'}]});}
   if(v===1){const s=m.r.int(4,12),w=m.until(()=>m.r.int(3,16),x=>x!==s),P=4*s+2*w;
    return m.ask({ask:'Find the perimeter of the figure.',answer:P,unit:'m',context:[`The figure is made of a square and a rectangle. The area of the square is ${s*s} m².`],
     picture:figure(`A square joined to a rectangle of the same height. The square’s area is ${s*s} square metres. The rectangle is ${w} m long.`,[box(0,0,s,s,'b'),box(s,0,w,s),{k:'text',at:[s/2,s/2],t:`${s*s} m²`},top(s,s+w,s,`${w} m`)]),
     clue:'Find the side of the square from its area.',start:`Which number times itself gives ${s*s}?`,steps:[['Find the side of the square.',`${s} × ${s} = ${s*s}, so the side is ${s} m`],['Go round the outside: 4 sides of the square’s length and 2 long sides of the rectangle.',`4 × ${s} + 2 × ${w} = ${P} m`]],
     slips:[{value:4*s+2*(s+w),slip:'the shared side was counted',say:'The side where the square and rectangle touch is inside the figure.'},{value:s*s+w*s,slip:'the area was found',say:'Perimeter is the distance around the edge.'}]});}
   const k=m.r.pick([2,3,4]),b=m.r.int(2,9),one=2*(k+1)*b,P=(4*k+2)*b;
   return m.ask({ask:'Find the perimeter of the figure.',answer:P,unit:'cm',context:[...cappedText(k),`The perimeter of one rectangle is ${one} cm.`],picture:capped(k,[],`${k} identical upright rectangles side by side with one more lying across the top. The length of each rectangle equals ${k} breadths.`),
    clue:'Write the sides as numbers of short sides of a rectangle.',start:`The length of one rectangle is ${k} breadths. How many breadths go round one rectangle?`,
    steps:[['Count the breadths round one rectangle.',`${2*(k+1)} breadths = ${one} cm`],['Find 1 breadth.',`${one} ÷ ${2*(k+1)} = ${b} cm`],['Count the breadths round the figure.',`${4*k+2} × ${b} = ${P} cm`]],
    slips:[{value:one*(k+1),slip:'all the perimeters were added',say:'Sides where rectangles touch are inside the figure.'}]});
  }},
 {id:'p4-rounds-of-a-field',family:'new:laps',from:[54388],title:'Distance run round a field',objective:'Use the perimeter to find the distance of several rounds.',skillIds:['P3.S.AREA.02','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES),L=5*m.r.int(8,30),B=m.until(()=>5*m.r.int(4,20),x=>x<L),n=m.r.int(3,12),one=v===1?4*L:2*(L+B),total=one*n;
   const field=v===1?`A square field has sides of ${L} m.`:`A rectangular field is ${L} m long and ${B} m wide.`;
   const roundStep:Step=['Find the distance of 1 round.',v===1?`4 × ${L} = ${one} m`:`2 × (${L} + ${B}) = ${one} m`];
   if(v===2)return m.ask({ask:`How many rounds did ${who} run?`,answer:n,context:[field,`${who} ran round the edge of the field and covered ${num(total)} m.`],clue:'One round is the perimeter of the field.',start:`Find the distance of 1 round of the ${L} m by ${B} m field.`,
    steps:[roundStep,['Divide the total distance by 1 round.',`${total} ÷ ${one} = ${n}`]],slips:[{value:total/(L+B),slip:'only two sides were used for a round',say:'One round goes along all four sides.'}]});
   return m.ask({ask:`How far did ${who} run?`,answer:total,unit:'m',context:[field,`${who} ran ${n} rounds along the edge of the field.`],clue:'One round is the perimeter of the field.',start:'First find the distance of 1 round.',
    steps:[roundStep,[`Multiply by ${n} rounds.`,`${n} × ${one} = ${num(total)} m`]],slips:[{value:one,slip:'only one round was found',say:`${who} ran ${n} rounds.`},{value:(v===1?2*L:L+B)*n,slip:'only half of each round was counted',say:'One round goes along all four sides.'}]});
  }},
 {id:'p4-decimal-comparison-chain',family:'new:decimal-chain',from:[20008],title:'Compare three measurements with decimals',objective:'Follow “more than” and “less than” facts one at a time to find a measurement.',skillIds:['P4.S.DEC.05'],
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),C=m.r.pick(NAMES.filter(n=>n!==A&&n!==B));
   const a=m.r.int(125,165),d1=m.r.int(6,24),d2=m.r.int(5,29),up=v!==1,b=up?a-d1:a+d1,c=up?b+d2:b-d2;
   const f=(x:number)=>(x/100).toFixed(2),first=up?['taller','shorter']:['shorter','taller'];
   const thing=v===2;
   const context=thing?[`A red ribbon is ${f(a)} m long.`,`It is ${f(d1)} m longer than a blue ribbon.`,`The blue ribbon is ${f(d2)} m shorter than a green ribbon.`]:[`${A} is ${f(a)} m tall.`,`${A} is ${f(d1)} m ${first[0]} than ${B}.`,`${B} is ${f(d2)} m ${first[1]} than ${C}.`];
   const mid=thing?'the blue ribbon':B,last=thing?'the green ribbon':C;
   return m.ask({ask:thing?'How long is the green ribbon?':`How tall is ${C}?`,answer:c/100,unit:'m',context,clue:'Find the middle one first. Read carefully who is longer or taller each time.',start:`First find ${mid}. Is it ${up?'less':'more'} than ${f(a)} m?`,
    steps:[[`Find ${mid}.`,`${f(a)} ${up?'−':'+'} ${f(d1)} = ${f(b)} m`],[`Find ${last}.`,`${f(b)} ${up?'+':'−'} ${f(d2)} = ${num(c/100)} m`]],
    slips:[{value:b/100,slip:'the middle one was given',say:`That is ${mid}. One more step is needed.`},{value:(up?a+d1-d2:a-d1+d2)/100,slip:'both steps went the wrong way',say:'Check each sentence: who is the taller or longer one?'}]});
  }},
];
export default define(4,PATTERNS);
