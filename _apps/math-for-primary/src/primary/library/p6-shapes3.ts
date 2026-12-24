import {define,type Maker,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {gcd,num,plain} from '../core/kit';

/** Area and perimeter of rectangles, circles and composite figures, and some algebra about them. Every drawing is to scale. */
const side=(a:Pt,b:Pt,t:string,flip=true,bar=true):FigureItem=>({k:'side',a,b,t,flip,bar});
const text=(at:Pt,t:string,dx=0,dy=0):FigureItem=>({k:'text',at,t,dx,dy});
const poly=(p:Pt[],fill:'shade'|'paper'|'none'|'a'|'b'|'c'|'d'='none'):FigureItem=>({k:'poly',p,fill});
const line=(p:Pt[],dash=false):FigureItem=>({k:'line',p,dash});
const right=(at:Pt,a:Pt,b:Pt):FigureItem=>({k:'angle',at,a,b,right:true});

/* 1. A side of a rectangle from its area */
function breadthFromArea(m:Maker){
 if(m.variant(2)===0){
  const u=m.r.pick(['cm','m']),thing=m.r.pick(['poster','banner','mat','notice board']),b=m.r.int(3,40),L=m.r.int(b+1,60),A=L*b;
  return m.ask({ask:`Find its breadth in ${u}.`,answer:b,unit:u,context:[`A rectangular ${thing} has an area of ${num(A)} ${u}².`,`Its length is ${L} ${u}.`],
   clue:'Area of a rectangle = length × breadth, so the breadth is the area divided by the length.',start:`Divide ${num(A)} by ${L}.`,
   steps:[['Area = length × breadth.',`${L} × breadth = ${num(A)} ${u}²`],['Divide the area by the length.',`${num(A)} ÷ ${L} = ${b} ${u}`]],
   slips:[{value:A-L,slip:'the length was taken away from the area',say:'Area and length cannot be subtracted. Divide the area by the length.'},{value:A*L,slip:'the area was multiplied by the length',say:'Divide, not multiply: area ÷ length = breadth.'}]});
 }
 const [p,q]=m.r.pick([[1,2],[1,3],[2,3],[3,2],[3,1],[3,4],[1,4],[2,1]]),k=m.r.int(2,6),b=m.r.int(3,14),wp=p*k,wq=q*k,A=(p+q)*k*b,aq=A/(p+q)*q;
 return m.ask({ask:'Find the breadth of rectangle ABCD.',answer:b,unit:'cm',
  context:[`Rectangle ABCD has an area of ${num(A)} cm². It is cut into two rectangles, P on the left and Q on the right.`,`The area of P to the area of Q is ${p} : ${q}. Rectangle Q is ${wq} cm long.`],
  picture:figure('Rectangle ABCD cut by one straight line into rectangle P on the left and rectangle Q on the right. Rectangle Q is '+wq+' centimetres long.',[
   poly(rect(0,0,wp,b),'a'),poly(rect(wp,0,wq,b),'b'),text([wp/2,b/2],'P'),text([wp+wq/2,b/2],'Q'),side([wp,0],[wp+wq,0],`${wq} cm`,true)]),
  clue:'P and Q have the same breadth as the whole rectangle, so find the area of Q first.',start:`Q takes ${q} of the ${p+q} equal parts of the area ${num(A)} cm².`,
  steps:[['Find the area of Q.',`${num(A)} ÷ ${p+q} × ${q} = ${num(aq)} cm²`],['Divide the area of Q by its length.',`${num(aq)} ÷ ${wq} = ${b} cm`]],
  slips:[{value:A/wq,slip:'the whole area was divided by the length of Q',say:'That length is only part of the whole rectangle. Use the area of Q.'},{value:aq,slip:'the area of Q was given',say:'That is the area of Q. Divide it by the length of Q.'}]});
}

/* 2. Circle perimeters when the size comes from an area */
function circlePerimeterFromArea(m:Maker){
 if(m.variant(2)===0){
  const r=m.r.pick([7,14,21]),O:Pt=[0,0],B:Pt=[0,r],per=33*r/7+2*r;
  return m.ask({ask:'Find the perimeter of the whole figure. Take π = 22/7.',answer:per,unit:'cm',
   context:[`The figure is made of a three-quarter circle with centre O. Two identical shaded triangles are drawn inside it, and each has a right angle at O.`,`The total area of the two shaded triangles is ${num(r*r)} cm².`],
   picture:figure(`Three-quarter circle with centre O. Two identical shaded right-angled triangles meet at O, one beside the other, and each has two sides that are radii of the circle. Their total area is ${r*r} square centimetres.`,[
    {k:'sector',c:O,r,from:0,to:270,fill:'a'},poly([O,[r,0],B],'shade'),poly([O,B,[-r,0]],'shade'),right(O,[r,0],B),right(O,B,[-r,0]),{k:'dot',at:O},text(O,'O',10,-10)]),
   clue:'Each triangle has two sides equal to the radius. Use its area to find the radius.',start:`Two triangles together have area ${num(r*r)} cm². One triangle is half of radius × radius.`,
   steps:[['Each triangle is half of r × r, so two triangles together are r × r.',`r × r = ${num(r*r)}`],['Find the radius.',`r = ${r} cm`],['The curved edge is 3/4 of the circumference.',`3/4 × 2 × 22/7 × ${r} = ${plain(33*r/7)} cm`],['Add the two straight edges, each equal to the radius.',`${plain(33*r/7)} + ${r} + ${r} = ${plain(per)} cm`]],
   slips:[{value:33*r/7,slip:'the straight edges were left out',say:'The two radii are also part of the outside of the figure.'},{value:44*r/7+2*r,slip:'the whole circumference was used',say:'The curved edge is only 3/4 of the circle.'}]});
 }
 const [a,b]=m.r.pick([[1,4],[1,9],[4,9],[1,16],[9,16]]),sa=Math.sqrt(a),sb=Math.sqrt(b),k=m.r.int(2,7),dA=sa*k,dB=sb*k;
 return m.ask({ask:'Find the perimeter of the shaded part. Leave your answer in terms of π.',answer:`${dA+dB}π`,unit:'cm',extra:{answerFormat:'pi'},
  context:[`Circle A lies inside circle B and touches it at one point. The shaded part is inside B and outside A.`,`The area of circle A to the area of circle B is ${a} : ${b}. The diameter of circle A is ${dA} cm.`],
  picture:figure(`Large circle B with a smaller circle A inside it, touching it on the left. The part of B outside A is shaded. The diameter of A is ${dA} centimetres.`,[
   {k:'circle',c:[0,0],r:dB/2,fill:'shade'},{k:'circle',c:[-(dB-dA)/2,0],r:dA/2,fill:'paper'},text([-(dB-dA)/2,0],'A'),text([dA/2,0],'B'),side([-dB/2,0],[-dB/2+dA,0],`${dA} cm`,true)]),
  clue:'The areas of two circles are in the ratio of the squares of their diameters.',start:`${a} and ${b} are the squares of ${sa} and ${sb}, so the diameters are in the ratio ${sa} : ${sb}.`,
  steps:[['Take square roots of the area ratio to get the ratio of the diameters.',`${a} : ${b} = ${sa} : ${sb}`],['Find the diameter of circle B.',`${dA} ÷ ${sa} × ${sb} = ${plain(dB)} cm`],['The shaded part has two curved edges: the circumference of A and of B.',`π × ${dA} + π × ${plain(dB)} = ${plain(dA+dB)}π cm`]],
  slips:[{value:`${dB}π`,slip:'only the large circle was counted',say:'The edge of the small circle is also an edge of the shaded part.'},{value:`${dA*b/a+dA}π`,slip:'the area ratio was used as the diameter ratio',say:'Areas are in the ratio of the squares of the diameters. Take the square roots.'}]});
}

/* 3. Folded paper */
function foldedPaper(m:Maker){
 const v=m.variant(3);
 if(v===0){
  const k=m.r.pick([2,3,4]),j=m.r.pick([2,3]),a=m.r.int(3,14),b=m.r.int(3,14),way=(n:number)=>n===2?'in half':`into ${n} equal layers`;
  return m.ask({ask:'Find the area of the sheet of paper before it was folded.',answer:k*j*a*b,unit:'cm²',
   context:[`A rectangular sheet of paper is folded ${way(k)}. The folded strip is then folded ${way(j)} at right angles to the first folds.`,`After the second folding it is a rectangle ${a} cm by ${b} cm.`],
   picture:figure(`The folded paper: a rectangle ${a} centimetres by ${b} centimetres.`,[poly(rect(0,0,a,b),'a'),side([0,0],[a,0],`${a} cm`,true),side([a,0],[a,b],`${b} cm`,true)]),
   clue:'Each folding hides equal layers, so the sheet is as many times bigger as the number of layers.',start:`Count the layers made by the two foldings: ${k} and ${j}.`,
   steps:[['Find how many times the folded paper fits in the sheet.',`${k} × ${j} = ${k*j}`],['Find the area of the folded paper.',`${a} × ${b} = ${a*b} cm²`],['Multiply.',`${k*j} × ${a*b} = ${k*j*a*b} cm²`]],
   slips:[{value:a*b,slip:'the area of the folded paper was given',say:'That is the area after folding. The sheet is bigger.'},{value:(k+j)*a*b,slip:'the numbers of layers were added',say:'The two foldings shrink the paper one after the other. Multiply the numbers of layers.'}]});
 }
 const R=m.r.int(10,20),O:Pt=[0,0];
 if(v===1){
  const r=m.r.int(2,Math.floor(R/2)-1);
  return m.ask({ask:'Find the perimeter of the paper left after it is unfolded. Take π = 3.14.',answer:plain(2*3.14*(R+r)),unit:'cm',
   context:[`A circular piece of paper of radius ${R} cm is folded in half, and then in half again. This makes a quarter of a circle, with the centre of the paper at the corner O.`,`A quarter circle of radius ${r} cm is cut off at the corner O, as shown. The paper is then unfolded.`],
   picture:figure(`The folded paper is a quarter of a circle of radius ${R} centimetres with corner O. A small quarter circle of radius ${r} centimetres is cut away at O.`,[
    {k:'sector',c:O,r:R,from:0,to:90,fill:'a'},{k:'sector',c:O,r:r,from:0,to:90,fill:'paper'},text(O,'O',-10,-10),side([0,0],[R,0],`${R} cm`,true)]),
   clue:'When the paper is unfolded, the cut quarter circles join to make a hole.',start:`Four quarter circles of radius ${r} cm make one whole circle, a hole in the middle.`,
   steps:[['The outer edge is a whole circle.',`2 × 3.14 × ${R} = ${plain(2*3.14*R)} cm`],['The four cut corners make a hole with a whole circle for its edge.',`2 × 3.14 × ${r} = ${plain(2*3.14*r)} cm`],['The paper left has both edges.',`${plain(2*3.14*R)} + ${plain(2*3.14*r)} = ${plain(2*3.14*(R+r))} cm`]],
   slips:[{value:2*3.14*R,slip:'the edge of the hole was left out',say:'The edge of the hole is also an edge of the paper left.'},{value:2*3.14*R+0.5*3.14*r,slip:'only one quarter circle was counted for the hole',say:'Unfolding the paper makes four quarter circles meet, so the hole is a whole circle.'}]});
 }
 const r=m.r.int(2,4),p=m.r.int(r+1,R-r-1);
 return m.ask({ask:'Find the perimeter of the paper left after it is unfolded. Take π = 3.14.',answer:plain(2*3.14*(R+2*r)),unit:'cm',
  context:[`A circular piece of paper of radius ${R} cm is folded in half, and then in half again. This makes a quarter of a circle, with the centre of the paper at the corner O.`,`A semicircle of radius ${r} cm is cut out. Its straight edge lies along the edge OA of the folded paper, and its centre is ${p} cm from O. The paper is then unfolded.`],
  picture:figure(`The folded paper is a quarter of a circle of radius ${R} centimetres with corner O. A semicircle of radius ${r} centimetres is cut away. Its straight edge lies along the edge O A and its centre is ${p} centimetres from O.`,[
   {k:'sector',c:O,r:R,from:0,to:90,fill:'a'},{k:'sector',c:[p,0],r,from:0,to:180,fill:'paper'},text(O,'O',-10,-10),text([R,0],'A',10,-10),side([0,0],[p,0],`${p} cm`,true)]),
  clue:'Unfolding copies the cut by reflecting it across each fold line.',start:`The semicircle sits on a fold line, so it makes a whole circle. A second whole circle appears across the other fold.`,
  steps:[['The outer edge is a whole circle.',`2 × 3.14 × ${R} = ${plain(2*3.14*R)} cm`],['A semicircle on a fold makes a whole circle, and the other fold makes a second whole circle. So there are 2 holes.',`2 × 3.14 × ${r} = ${plain(2*3.14*r)} cm for each hole`],['Add the outer edge and the edges of the 2 holes.',`${plain(2*3.14*R)} + ${plain(4*3.14*r)} = ${plain(2*3.14*(R+2*r))} cm`]],
  slips:[{value:2*3.14*(R+r),slip:'only one hole was counted',say:'The cut is copied across both folds, so there are two holes.'},{value:2*3.14*R+3.14*r,slip:'the semicircle edge was used as it is',say:'After unfolding the semicircle becomes whole circles.'}]});
}

/* 4. True, false or not possible to tell */
function assessClaim(m:Maker){
 const a=m.r.int(3,9),k=m.r.int(2,6),p=m.r.int(1,4),s=m.r.int(1,6),kind=m.variant(3),isTrue=m.r.int(0,1)===0;
 const area=a*k,pc=2*k+2*p,pd=2*s+a;
 const statement=kind===0?`The area of rectangle ABCD is ${isTrue?area:m.r.pick([a+k,area+a,area-k])}y cm².`
  :kind===1?`The perimeter of ABJCD is (${isTrue?pc:m.r.pick([k+2*p,pc+k,pc-1])}y + ${isTrue?pd:m.r.pick([pd+a,pd-s,2*s])}) cm.`
  :`The perimeter of ABJCD is more than ${m.r.int(1,4)*50+pd+10} cm.`;
 const ans=kind===2?'Not possible to tell':isTrue?'True':'False';
 const y0=2,W=k*y0,t=p*y0+s,jx=W+Math.sqrt(Math.max(t*t-a*a/4,1)),J:Pt=[jx,a/2];
 return m.choose({ask:'Is the statement true, false, or not possible to tell?',answer:ans,
  context:[`ABCD is a rectangle and BCJ is a triangle with BJ = CJ. The figure is not drawn to scale and y is a number that is not given.`,`AD = ${a} cm, AB = ${k}y cm and BJ = (${p}y + ${s}) cm.`,`The outside edge of the whole figure is ABJCD.`,statement],
  picture:figure(`Rectangle ABCD with a triangle BCJ joined to side BC. AD is ${a} centimetres, AB is ${k}y centimetres, and BJ and CJ are both ${p}y plus ${s} centimetres.`,[
   poly(rect(0,0,W,a),'a'),poly([[W,0],[W,a],J],'b'),text([0,a],'A',-9,9),text([W,a],'B',9,9),text([W,0],'C',9,-9),text([0,0],'D',-9,-9),text(J,'J',10,0),
   side([0,0],[0,a],`${a} cm`,false),side([0,a],[W,a],`${k}y cm`,false),side([W,a],J,`(${p}y + ${s}) cm`,false,false)]),
  clue:'Write each measure with y, add the like terms, and compare with the statement. If the answer depends on y, you cannot tell.',start:kind===0?`Area = length × breadth = ${k}y × ${a}.`:kind===1?'List the sides on the outside of ABJCD: AB, BJ, JC, CD and DA.':'Work out the perimeter with y. Does its size depend on the value of y?',
  steps:kind===0?[['Area of the rectangle = AB × AD.',`${k}y × ${a} = ${area}y cm²`],[isTrue?'It matches the statement, so the statement is true.':'It does not match the statement, so the statement is false.']]
   :kind===1?[['The outside has AB, BJ, JC, CD and DA. CD = AB and JC = BJ.',`${k}y + (${p}y + ${s}) + (${p}y + ${s}) + ${k}y + ${a}`],['Add the y terms and the numbers.',`${pc}y + ${pd} cm`],[isTrue?'It matches the statement, so the statement is true.':'It does not match the statement, so the statement is false.']]
   :[['The perimeter is',`${pc}y + ${pd} cm`],['The value of y is not given, so the perimeter can be small or large. We cannot tell if it is more than the number.']],
  slips:[]},['True','False','Not possible to tell'].filter(x=>x!==ans));
}

/* 5. Rectangle side after fractions of the land are used */
function landFractions(m:Maker){
 const [p1,q1]=m.r.pick([[1,4],[1,3],[2,5],[1,5],[3,8],[1,2],[3,5],[2,3],[1,6],[3,4]]),[p2,q2]=m.r.pick([[1,3],[1,4],[2,3],[1,2],[3,4],[2,5],[3,5],[1,5]]);
 const den=q1*q2,mul=(q1-p1)*(q2-p2),g=gcd(mul,den),mulR=mul/g,denR=den/g;
 const [L,b]=m.until(()=>[m.r.int(12,70),m.r.int(8,40)],([l,w])=>(l*w*mul)%den===0&&l>w&&l*w*mul/den<=9000&&l*w*mul/den>=48);
 const A=L*b,left=A*mul/den,crops=m.r.pick([['bananas','mangoes'],['beans','chillies'],['corn','pumpkins'],['spinach','tomatoes']]),who=m.r.pick(['Farmer Tan','Mr Lim','Mrs Rao','Mr Ong']),givenLength=m.variant(2)===0,known=givenLength?L:b,otherName=givenLength?'length':'breadth',askName=givenLength?'breadth':'length',answer=A/known;
 const fr=(n:number,d:number)=>`${n}/${d}`;
 return m.ask({ask:`Find the ${askName} of the land.`,answer,unit:'m',
  context:[`${who} used ${fr(p1,q1)} of a rectangular piece of land to grow ${crops[0]}, and ${fr(p2,q2)} of the rest of the land to grow ${crops[1]}.`,`${num(left)} m² of the land was not used. The ${otherName} of the land is ${known} m.`],
  clue:'Find what fraction of the whole land is left, then use it to find the whole area.',start:`After the first use, ${fr(q1-p1,q1)} of the land is left. Then take ${fr(q2-p2,q2)} of that.`,
  steps:[['Fraction left after the first use.',`1 − ${fr(p1,q1)} = ${fr(q1-p1,q1)}`],['Fraction of the whole left after the second use.',`${fr(q1-p1,q1)} × ${fr(q2-p2,q2)} = ${fr(mulR,denR)}`],['Find the whole area.',`${num(left)} ÷ ${mulR} × ${denR} = ${num(A)} m²`],[`Divide the area by the ${otherName}.`,`${num(A)} ÷ ${known} = ${plain(answer)} m`]],
  slips:[{value:A,slip:'the area was given',say:`That is the area. Divide it by the ${otherName}.`},{value:left/known,slip:'the area left was used',say:'The land that is left is only part of the land. Find the whole area first.'}]});
}

/* 6. A trapezium with the same area as a rhombus */
function equalAreaTrapezium(m:Maker){
 const d1=m.r.pick([6,8,10,12,14]),d2=m.r.pick([4,6,8,10,12,16].filter(x=>x!==d1)),A2=d1*d2,A=A2/2;
 const pic=figure(`Rhombus with diagonals ${d1} centimetres and ${d2} centimetres crossing at right angles.`,[poly([[-d1/2,0],[0,-d2/2],[d1/2,0],[0,d2/2]],'a'),line([[-d1/2,0],[d1/2,0]],true),line([[0,-d2/2],[0,d2/2]],true),right([0,0],[1,0],[0,1]),side([-d1/2,0],[d1/2,0],`${d1} cm`,false,false),side([0,-d2/2],[0,d2/2],`${d2} cm`,true,false)]);
 const divisors=Array.from({length:14},(_,i)=>i+1).filter(h=>A2%h===0&&h>=2&&A2/h>=5);
 const [h,a]=m.until(()=>{const hh=m.r.pick(divisors),S=A2/hh;return [hh,m.r.int(1,Math.floor((S-1)/2))];},([hh,aa])=>hh!==d1&&hh!==d2&&hh!==aa&&hh!==A2/hh-aa),b=A2/h-a;
 if(m.variant(2)===0){
  const make=(x:number,y:number,hh:number)=>`parallel sides ${x} cm and ${y} cm, height ${hh} cm`;
  const wrong=m.until(()=>Array.from({length:3},()=>[m.r.int(2,14),m.r.int(2,14),m.r.int(2,12)]),o=>o.every(([x,y,hh])=>x!==y&&(x+y)*hh!==A2)&&new Set(o.map(([x,y,hh])=>[Math.min(x,y),Math.max(x,y),hh].join())).size===3).map(([x,y,hh])=>make(x,y,hh));
  const good=make(a,b,h);
  return m.choose({ask:'Which trapezium has the same area as the rhombus?',answer:good,context:['A rhombus has diagonals that cross at right angles, as shown.','Each choice describes a trapezium.'],picture:pic,
   clue:'Area of a rhombus = half of the product of its diagonals. Area of a trapezium = half of (sum of parallel sides) × height.',start:`The rhombus has area ${d1} × ${d2} ÷ 2.`,
   steps:[['Find the area of the rhombus.',`${d1} × ${d2} ÷ 2 = ${A} cm²`],['Check each trapezium: (sum of parallel sides) × height ÷ 2.',`(${a} + ${b}) × ${h} ÷ 2 = ${A} cm²`],['This is the trapezium with the same area.']],
   slips:[]},wrong);
 }
 return m.ask({ask:'Find the height of the trapezium.',answer:h,unit:'cm',context:[`A trapezium has the same area as the rhombus. Its parallel sides are ${a} cm and ${b} cm long.`],picture:pic,
  clue:'Find the area of the rhombus, then use the trapezium area formula backwards.',start:'First find the area of the rhombus from its two diagonals.',
  steps:[['Area of the rhombus.',`${d1} × ${d2} ÷ 2 = ${A} cm²`],['Twice the area equals the sum of the parallel sides times the height.',`2 × ${A} = ${A2}`],['Divide by the sum of the parallel sides.',`${A2} ÷ (${a} + ${b}) = ${h} cm`]],
  slips:[{value:A/(a+b),slip:'the area was not doubled',say:'The trapezium area is half of (sum of parallel sides) × height. Double the area first.'},{value:A/Math.max(a,b),slip:'only one parallel side was used',say:'Both parallel sides are in the formula. Add them.'}]});
}

/* 7. A square with a quarter circle cut out */
function squareQuarterCut(m:Maker){
 const r=m.r.pick([14,28]),Pq=25*r/7,s=m.r.int(Math.floor(r*1.3),Math.floor(r*2)),Pl=4*s-3*r/7,area=s*s-(22/7)*r*r/4;
 return m.pair({ask:'(a) Find the radius of the quarter circle. (b) Find the area of the paper left.',
  context:[`A quarter circle was cut from the corner of a square piece of paper. The corner of the square is the centre of the quarter circle.`,`The perimeter of the quarter circle that was cut out is ${plain(Pq)} cm. The perimeter of the paper left is ${plain(Pl)} cm. Take π = 22/7.`],
  picture:figure('A square piece of paper with a quarter circle cut out of the bottom left corner. The quarter circle is the cut part.',[poly(rect(0,0,s,s),'a'),{k:'sector',c:[0,0],r,from:0,to:90,fill:'paper'},text([r/2.6,r/2.6],'cut')]),
  clue:'The perimeter of a quarter circle is the curved part plus two radii. The paper left swaps two radii of its sides for the curve.',start:`A quarter circle has perimeter 1/4 × 2 × 22/7 × r + 2r = 25/7 × r.`,
  steps:[['Write the perimeter of the cut quarter circle in sevenths of r.',`25/7 × r = ${plain(Pq)}`],['Find the radius.',`r = ${plain(Pq)} ÷ 25 × 7 = ${r} cm`],['The paper left has 4 sides of the square, less 2 radii, plus the curve of 11/7 × r.',`4 × side − ${2*r} + ${plain(11*r/7)} = ${plain(Pl)}`],['Find the side of the square.',`4 × side = ${plain(Pl+2*r-11*r/7)}, so side = ${s} cm`],['Find the area left.',`${s} × ${s} − 1/4 × 22/7 × ${r} × ${r} = ${plain(area)} cm²`]],
  slips:[]},[r,plain(area)],['(a) radius (cm)','(b) area (cm²)'],true);
}

/* 8. Four rectangles round a square */
function pinwheel(m:Maker){
 const [l,w,more]=m.until(()=>{const l=m.r.int(5,26),w=m.r.int(1,l-2);return [l,w,(l-w)**2>4*l*w] as [number,number,boolean];},([l,w])=>(l-w)**2!==4*l*w&&l+w<=30&&l-w>=3),S=l-w,big=(l+w)**2,D=Math.abs(S*S-4*l*w),P=2*(l+w);
 return m.ask({ask:'Find the length of one side of the shaded square.',answer:S,unit:'cm',
  context:['A big square is made of 4 identical rectangles and a shaded square, as shown.',`The perimeter of each rectangle is ${P} cm.`,`The area of the shaded square is ${D} cm² ${more?'greater':'less'} than the total area of the 4 rectangles.`],
  picture:figure('A big square made of four identical rectangles placed round a smaller shaded square in the middle. Each rectangle has one short side along a side of the shaded square.',[
   poly(rect(0,0,l,w),'a'),poly(rect(l,0,w,l),'b'),poly([[w,l],[l+w,l],[l+w,l+w],[w,l+w]],'a'),poly([[0,w],[w,w],[w,l+w],[0,l+w]],'b'),poly(rect(w,w,l-w,l-w),'shade')]),
  clue:'Half of the perimeter of a rectangle is the side of the big square. Compare the big square with the shaded square.',start:`The side of the big square is ${P} ÷ 2 = ${P/2} cm.`,
  steps:[['The big square has side equal to length + breadth of a rectangle.',`${P} ÷ 2 = ${P/2} cm, so its area is ${P/2} × ${P/2} = ${big} cm²`],more?['The shaded square is the 4 rectangles plus the difference, so the big square is the shaded square twice, less the difference.',`2 × shaded − ${D} = ${big}`]:['The shaded square is the 4 rectangles less the difference, so the big square is the shaded square twice, plus the difference.',`2 × shaded + ${D} = ${big}`],['Find the area of the shaded square.',more?`(${big} + ${D}) ÷ 2 = ${S*S} cm²`:`(${big} − ${D}) ÷ 2 = ${S*S} cm²`],['Find its side.',`${S} × ${S} = ${S*S}, so the side is ${S} cm`]],
  slips:[{value:P/2,slip:'the side of the big square was given',say:'That is the side of the big square. Find the side of the shaded square.'},{value:S*S,slip:'the area was given',say:'The question asks for the length of a side.'}]});
}

/* 9. Kite area from diagonals */
function kiteArea(m:Maker){
 const c=m.r.int(4,15),h=2*m.r.int(2,8),t=c*0.4,v=m.variant(2),area=c*h/2;
 const pts:Record<string,Pt>={A:[0,0],B:[t,h/2],C:[c,0],D:[t,-h/2],E:[2*c,0]};
 return m.ask({ask:'Find the area of the shaded kite ABCD.',answer:area,unit:'cm²',
  context:['In the figure, AB = AD and CB = CD. The points A, C and E are on a straight line and AC = CE.','BD is at right angles to AE.',v===0?`AE = ${2*c} cm and BD = ${h} cm.`:`CE = ${c} cm and BD = ${h} cm.`],
  picture:figure(v===0?`Kite ABCD with the line AC extended to E so that C is halfway between A and E. BD crosses AE at right angles. AE is ${2*c} centimetres and BD is ${h} centimetres.`:`Kite ABCD with the line AC extended to E so that C is halfway between A and E. BD crosses AE at right angles. CE is ${c} centimetres and BD is ${h} centimetres.`,[
   poly([pts.A,pts.B,pts.C,pts.D],'shade'),line([pts.C,pts.E]),line([pts.B,pts.D],true),right([t,0],[t+1,0],[t,1]),
   ...Object.entries(pts).map(([n,p])=>text(p,n,n==='A'?-10:n==='E'?10:0,n==='B'?10:n==='D'?-10:n==='A'||n==='E'?0:10)),
   v===0?side([0,0],[2*c,0],`${2*c} cm`,true):side([c,0],[2*c,0],`${c} cm`,true),side([t,-h/2],[t,h/2],`${h} cm`,true)]),
  clue:'The area of a kite is half of the product of its two diagonals, which cross at right angles.',start:v===0?`AC is half of AE: ${2*c} ÷ 2.`:'AC = CE, so AC is the same length as CE.',
  steps:[['Find the diagonal AC.',v===0?`${2*c} ÷ 2 = ${c} cm`:`AC = CE = ${c} cm`],['The other diagonal is BD.',`BD = ${h} cm`],['Area of the kite = half of the diagonals multiplied.',`1/2 × ${c} × ${h} = ${plain(area)} cm²`]],
  slips:[v===0?{value:c*h,slip:'AE was used as a diagonal',say:'The diagonal of the kite is AC, not AE.'}:{value:c*h,slip:'the product was not halved',say:'The area of a kite is half of the product of the diagonals.'}]});
}

/* 10. A missing area when a rectangle is cut into four */
function fourPartAreas(m:Maker){
 const [w1,w2,h1,h2]=m.until(()=>[m.r.int(2,12),m.r.int(2,12),m.r.int(2,10),m.r.int(2,10)],([a,b,c,d])=>a!==b&&c!==d&&new Set([a*c,b*c,a*d,b*d]).size===4);
 const area=[w1*h1,w2*h1,w1*h2,w2*h2],unknown=m.r.int(0,3),names=['top left','top right','bottom left','bottom right'],ctr:Pt[]=[[w1/2,h2+h1/2],[w1+w2/2,h2+h1/2],[w1/2,h2/2],[w1+w2/2,h2/2]],opp=[3,2,1,0][unknown],adj=[[1,2],[0,3],[0,3],[1,2]][unknown];
 const shown=area.map((a,i)=>i===unknown?'? cm²':`${a} cm²`);
 return m.ask({ask:'Find the area of the shaded rectangle.',answer:area[unknown],unit:'cm²',
  context:['A rectangle is cut into 4 smaller rectangles by one straight line across and one straight line down.','The areas of three of the small rectangles are shown. The area of the shaded rectangle is not known.'],
  picture:figure(`A rectangle cut into four rectangles. The areas are: ${names.map((n,i)=>`${n} ${i===unknown?'not known (shaded)':area[i]+' square centimetres'}`).join(', ')}.`,[
   ...[0,1,2,3].map(i=>poly(i===0?rect(0,h2,w1,h1):i===1?rect(w1,h2,w2,h1):i===2?rect(0,0,w1,h2):rect(w1,0,w2,h2),i===unknown?'shade':'a')),...ctr.map((p,i)=>text(p,shown[i]))]),
  clue:'The areas of the rectangles in opposite corners multiply to the same number.',start:'Look at the two rectangles that are not opposite the shaded one. Multiply their areas.',
  steps:[['The products of the areas in opposite corners are equal.',`${area[adj[0]]} × ${area[adj[1]]} = ${area[opp]} × shaded`],['Find the product of the other pair.',`${area[adj[0]]} × ${area[adj[1]]} = ${area[adj[0]]*area[adj[1]]}`],['Divide by the opposite area.',`${area[adj[0]]*area[adj[1]]} ÷ ${area[opp]} = ${area[unknown]} cm²`]],
  slips:[{value:area[opp],slip:'the opposite area was used',say:'Use the products of the two diagonal pairs.'},{value:area[adj[0]]+area[adj[1]]-area[opp],slip:'the areas were added and subtracted',say:'The areas multiply: opposite products are equal.'}]});
}

/* 11. A rectangle from a change in perimeter and a percentage */
function perimeterChange(m:Maker){
 const [pc,t]=m.until(()=>[m.r.pick([10,20,25,50]),m.r.int(2,9)],([p,t])=>(100*t)%p===0),PQ=100*t/pc,PT=PQ-t,d=2*t,hh=Math.max(3,Math.round(PQ*0.45));
 return m.ask({ask:'Find the length of PT.',answer:PT,unit:'cm',
  context:[`PQRS is a rectangle. The perimeter of rectangle PQRS is ${d} cm more than the perimeter of rectangle PTUS.`,`The shaded rectangle TQRU is ${pc}% of rectangle PQRS.`],
  picture:figure('Rectangle PQRS with a line TU cutting off a shaded rectangle TQRU at the right end. PTUS is the left part.',[
   poly(rect(0,0,PT,hh),'a'),poly(rect(PT,0,t,hh),'shade'),text([0,0],'P',-9,-9),text([PQ,0],'Q',9,-9),text([PQ,hh],'R',9,9),text([0,hh],'S',-9,9),text([PT,0],'T',0,-10),text([PT,hh],'U',0,10)]),
  clue:'The two rectangles have the same breadth, so the difference in perimeter comes from the difference in length.',start:`The longer rectangle has an extra length at the top and the same extra length at the bottom. Together these are ${d} cm.`,
  steps:[['The two rectangles differ by two copies of TQ (the top and the bottom).',`TQ = ${d} ÷ 2 = ${t} cm`],[`TQ is ${pc}% of PQ.`,`PQ = ${t} ÷ ${pc} × 100 = ${PQ} cm`],['PT = PQ − TQ.',`${PQ} − ${t} = ${PT} cm`]],
  slips:[{value:PQ,slip:'the length of PQ was given',say:'That is the whole length PQ. PT is PQ less TQ.'},{value:t,slip:'the length of TQ was given',say:'That is TQ. Find PQ, then take TQ away.'},{value:d,slip:'the perimeter difference was used as TQ',say:'The perimeter is bigger by two lengths of TQ. Halve it.'}]});
}

/* 12. A shape with the same perimeter as a trapezium */
function equalPerimeter(m:Maker){
 const [x,hh,z]=m.r.pick([[3,4,5],[5,12,13],[6,8,10],[8,6,10],[4,3,5],[9,12,15],[8,15,17]]),t=m.r.int(3,12),B=t+x,P=t+B+hh+z,half=P/2;
 const pic=figure(`A trapezium with a right angle. Its parallel sides are ${t} centimetres and ${B} centimetres, its upright side is ${hh} centimetres and its slanting side is ${z} centimetres.`,[
  poly([[0,0],[B,0],[t,hh],[0,hh]],'a'),right([0,0],[1,0],[0,1]),side([0,hh],[t,hh],`${t} cm`,false),side([0,0],[B,0],`${B} cm`,true),side([0,0],[0,hh],`${hh} cm`,false),side([B,0],[t,hh],`${z} cm`,false,false)]);
 if(m.variant(2)===0){
  const sums=m.until(()=>[half+m.r.pick([-4,-3,-2,-1,1,2,3,4]),half+m.r.pick([-6,-5,5,6,7]),P],s=>new Set([...s,half]).size===4&&s.every(n=>n>=4));
  const opts=[half,...sums].map(S=>{const a=m.r.int(2,S-2);return {S,a,b:S-a,t:`adjacent sides ${a} cm and ${S-a} cm`};});
  return m.choose({ask:'Which parallelogram has the same perimeter as the trapezium?',answer:opts[0].t,context:['The figure shows a trapezium. Each choice gives the lengths of two sides that meet at a corner of a parallelogram.'],picture:pic,
   clue:'A parallelogram has two pairs of equal sides, so its perimeter is twice the sum of two sides that meet.',start:`Add the four sides of the trapezium: ${t} + ${B} + ${hh} + ${z}.`,
   steps:[['Perimeter of the trapezium.',`${t} + ${B} + ${hh} + ${z} = ${P} cm`],['Half of the perimeter is the sum of two sides that meet.',`${P} ÷ 2 = ${half} cm`],['Find the choice whose two sides add to this.',`${opts[0].a} + ${opts[0].b} = ${half}`]],slips:[]},opts.slice(1).map(o=>o.t));
 }
 const a=m.until(()=>m.r.int(2,half-2),n=>![t,B,hh,z].includes(half-n));
 return m.ask({ask:'Find the length of the side next to it.',answer:half-a,unit:'cm',context:[`A parallelogram has the same perimeter as the trapezium. One side of the parallelogram is ${a} cm long.`],picture:pic,
  clue:'The two sides that meet at a corner of a parallelogram make half of its perimeter.',start:`Add the four sides of the trapezium: ${t} + ${B} + ${hh} + ${z}.`,
  steps:[['Perimeter of the trapezium.',`${t} + ${B} + ${hh} + ${z} = ${P} cm`],['Two neighbouring sides of the parallelogram make half of this.',`${P} ÷ 2 = ${half} cm`],['Take away the known side.',`${half} − ${a} = ${half-a} cm`]],
  slips:[{value:P-a,slip:'the known side was taken from the whole perimeter',say:'Two neighbouring sides make only half of the perimeter.'},{value:P/2-a/2,slip:'the known side was halved',say:'Half the perimeter is a pair of sides: take away the side you know.'}]});
}

/* 13. The outside of two overlapping shapes */
function overlapOutline(m:Maker){
 const sq=m.variant(2)===0,L=m.r.int(7,16),W=sq?L:m.r.int(4,L-1),a=m.r.int(2,L-2),b=m.r.int(2,W-2),q=2*(a+b),per=2*(2*(L+W))-q;
 const o:Pt=[L-a,W-b];
 return m.ask({ask:'Find the perimeter of the whole figure. Do not include the lines inside it.',answer:per,unit:'cm',
  context:[sq?`Two identical squares, each with side ${L} cm, overlap as shown.`:`Two identical rectangles, each ${L} cm long and ${W} cm wide, overlap as shown.`,`The perimeter of the overlapping part, which is shaded, is ${q} cm.`],
  picture:figure(sq?`Two identical squares overlapping at a corner. The overlap is shaded.`:`Two identical rectangles overlapping at a corner. The overlap is shaded.`,[
   poly(rect(0,0,L,W),'a'),poly(rect(o[0],o[1],L,W),'b'),poly(rect(o[0],o[1],a,b),'shade'),side([0,0],[L,0],`${L} cm`,true),...(sq?[]:[side([0,0],[0,W],`${W} cm`,false)])]),
  clue:'Add the perimeters of the two shapes. The edges of the shaded part are counted twice, so take the perimeter of the overlap away.',start:`Perimeter of one ${sq?'square':'rectangle'}: ${2*(L+W)} cm.`,
  steps:[['Perimeter of one shape.',`${sq?`4 × ${L}`:`2 × (${L} + ${W})`} = ${2*(L+W)} cm`],['Add the perimeters of the two shapes.',`${2*(L+W)} + ${2*(L+W)} = ${4*(L+W)} cm`],['The edges of the overlap are inside the figure. They were counted in this total, so take the perimeter of the overlap away.',`${4*(L+W)} − ${q} = ${per} cm`]],
  slips:[{value:4*(L+W),slip:'the overlap was not taken away',say:'The overlapping edges are inside the figure, so they are not part of the outside.'},{value:4*(L+W)-2*q,slip:'the overlap was taken away twice',say:'Take the perimeter of the overlap away once only.'}]});
}

/* 14. A rectangle with quarter circles cut from its corners */
function quadrantsCut(m:Maker){
 const r=m.r.pick([7,14]),c=m.r.int(3,16),L=2*r+c,H=2*r,left=H*L-22*r*r/7,askLen=m.variant(2)===1,ans=askLen?L:c;
 return m.ask({ask:askLen?'Find the length of the rectangle ADEH.':'Find the length of BC.',answer:ans,unit:'cm',
  context:[`ADEH is a rectangle ${H} cm wide. Four identical quarter circles of radius ${r} cm are cut from its four corners. The part left is shaded.`,`The area of the shaded part is ${num(left)} cm². Take π = 22/7.`+(askLen?'':' B and C are the points where the curves meet the top edge.')],
  picture:figure(`Rectangle ADEH, ${H} centimetres wide, with a quarter circle of radius ${r} centimetres cut from each corner.`+(askLen?'':' B and C are where the curved cuts meet the top edge.'),[
   poly(rect(0,0,L,H),'shade'),...([[[0,0],0],[[L,0],90],[[L,H],180],[[0,H],270]] as [Pt,number][]).map(([p,f])=>({k:'sector' as const,c:p,r,from:f,to:f+90,fill:'paper' as const})),
   ...(askLen?[]:[text([r,H],'B',0,10),text([L-r,H],'C',0,10)]),text([0,H],'A',-9,9),text([L,H],'H',9,9),text([0,0],'D',-9,-9),text([L,0],'E',9,-9),side([0,0],[0,H],`${H} cm`,false)]),
  clue:'Put the four quarter circles back to make a whole circle, and add its area to the shaded part.',start:'Four quarter circles together make one circle of radius '+r+' cm.',
  steps:[['Four quarter circles make one circle.',`22/7 × ${r} × ${r} = ${plain(22*r*r/7)} cm²`],['Add it to the shaded area to get the rectangle.',`${num(left)} + ${plain(22*r*r/7)} = ${num(H*L)} cm²`],['Find the length of the rectangle.',`${num(H*L)} ÷ ${H} = ${L} cm`],...(askLen?[]:[['BC is the length less one radius at each end.',`${L} − ${r} − ${r} = ${c} cm`] as [string,string]])],
  slips:[{value:left/H,slip:'the quarter circles were not put back',say:'The shaded area is less than the rectangle. Add the four quarter circles first.'},...(askLen?[]:[{value:L,slip:'the whole length was given',say:'BC does not include the curved ends. Take away a radius at each end.'}])]});
}

/* 15. A band tight round circles */
function tightBand(m:Maker){
 const arr=m.r.pick(['row3','row4','row5','triangle','square']),d=m.r.int(4,20),r=d/2,n=arr==='row3'?3:arr==='row4'?4:arr==='row5'?5:arr==='triangle'?3:4;
 const centres:Pt[]=arr.startsWith('row')?Array.from({length:n},(_,i)=>[i*d,0] as Pt):arr==='triangle'?[[0,0],[d,0],[d/2,d*Math.sqrt(3)/2]]:[[0,0],[d,0],[d,d],[0,d]];
 const straight=arr.startsWith('row')?2*(n-1)*d:arr==='triangle'?3*d:4*d,item=m.r.pick(['tins','pipes','cans']),total=3.14*d+straight;
 const words=arr.startsWith('row')?`${n} identical ${item} are placed in a straight row, each touching the next one.`:arr==='triangle'?`3 identical ${item} are placed so that each touches the other two.`:`4 identical ${item} are placed in a square, so that each touches two of the others.`;
 const bandLines:FigureItem[]=arr.startsWith('row')?[line([[0,r],[(n-1)*d,r]]),line([[0,-r],[(n-1)*d,-r]])]:arr==='triangle'?[[0,1],[1,2],[2,0]].map(([i,j])=>{const a=centres[i],b=centres[j],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=dy/l*r,ny=-dx/l*r;return line([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny]]);}):[line([[0,-r],[d,-r]]),line([[d+r,0],[d+r,d]]),line([[d,d+r],[0,d+r]]),line([[-r,d],[-r,0]])];
 return m.ask({ask:'Find the length of the band. Take π = 3.14.',answer:plain(total),unit:'cm',
  context:[words,`Each one has a diameter of ${d} cm. A thin band is stretched tightly round all of them, once, as shown.`],
  picture:figure(`A tight band round ${n} circles of diameter ${d} centimetres.`,[...centres.map(c=>({k:'circle' as const,c,r,fill:'a' as const})),...bandLines]),
  clue:'The band is made of straight parts and curved parts. The curved parts join to make whole circles.',start:'Each straight part is as long as the distance between the centres of two circles, which is a number of diameters.',
  steps:[['Count the straight parts of the band, each as long as one diameter.',`${straight/d} × ${d} = ${plain(straight)} cm`],['The curved parts of the band fit together to make one whole circle.',`3.14 × ${d} = ${plain(3.14*d)} cm`],['Add.',`${plain(straight)} + ${plain(3.14*d)} = ${plain(total)} cm`]],
  slips:[{value:straight,slip:'the curved parts were left out',say:'The band also bends round the circles. The curved parts make a whole circle.'},{value:3.14*d,slip:'only the curved parts were counted',say:'The straight parts of the band are part of its length too.'}]});
}

/* 16. A rectangle rolled into a tube */
function rolledTube(m:Maker){
 const v=m.variant(3),b=m.r.int(3,18),what=m.r.pick(['paper','card','plastic sheet']);
 const intro=`A rectangular piece of ${what} is rolled into a hollow tube without any overlap. Its length goes once round the tube and its breadth is the height of the tube.`;
 if(v===0){const C=m.r.int(10,48);
  return m.ask({ask:'Find the perimeter of the rectangular piece.',answer:2*(C+b),unit:'cm',context:[intro,`The circumference of the tube is ${C} cm and its height is ${b} cm.`],
   clue:'The length of the rectangle is the same as the circumference of the tube.',start:`The rectangle is ${C} cm long and ${b} cm wide.`,steps:[['The length equals the circumference.',`length = ${C} cm`],['Perimeter = 2 × (length + breadth).',`2 × (${C} + ${b}) = ${2*(C+b)} cm`]],
   slips:[{value:C+b,slip:'only half of the perimeter was found',say:'Perimeter is the whole way round: double the length plus breadth.'},{value:C*b,slip:'the area was found',say:'The question asks for the perimeter, not the area.'}]});}
 const dd=m.r.pick([7,14,21]),C=22*dd/7;
 if(v===1)return m.ask({ask:'Find the perimeter of the rectangular piece. Take π = 22/7.',answer:2*(C+b),unit:'cm',context:[intro,`The diameter of the tube is ${dd} cm and its height is ${b} cm.`],
  clue:'The length of the rectangle is the same as the circumference of the tube.',start:`Circumference = π × diameter = 22/7 × ${dd}.`,steps:[['Find the circumference, which is the length.',`22/7 × ${dd} = ${C} cm`],['Perimeter = 2 × (length + breadth).',`2 × (${C} + ${b}) = ${2*(C+b)} cm`]],
  slips:[{value:2*(dd+b),slip:'the diameter was used as the length',say:'The length goes round the tube. Use the circumference.'},{value:C+b,slip:'only half of the perimeter was found',say:'Perimeter is the whole way round: double the length plus breadth.'}]});
 return m.ask({ask:'Find the diameter of the tube. Take π = 22/7.',answer:dd,unit:'cm',context:[intro,`The perimeter of the rectangular piece is ${2*(C+b)} cm and its breadth is ${b} cm.`],
  clue:'Half of the perimeter is length + breadth. The length is the circumference.',start:`Half of the perimeter is ${2*(C+b)} ÷ 2.`,steps:[['Half the perimeter is length + breadth.',`${2*(C+b)} ÷ 2 = ${C+b} cm`],['Take away the breadth to get the length, which is the circumference.',`${C+b} − ${b} = ${C} cm`],['Divide by π to get the diameter.',`${C} ÷ 22/7 = ${dd} cm`]],
  slips:[{value:C,slip:'the circumference was given',say:'That is the circumference. Divide by π to get the diameter.'},{value:(C+b)*7/22,slip:'the breadth was not taken away',say:'Half of the perimeter has the breadth in it. Take it away to get the length first.'}]});
}

/* 17. Wire used for a square framework */
function wireFramework(m:Maker){
 const [a,b]=m.until(()=>[m.r.int(1,4),m.r.int(2,4)],([x,y])=>x*y>=2&&x*y<=12),segs=a*(b+1)+b*(a+1),s=m.r.int(2,9),W=segs*s,ask=m.variant(2)===0;
 const lines:FigureItem[]=[...Array.from({length:a+1},(_,i)=>line([[0,i],[b,i]])),...Array.from({length:b+1},(_,j)=>line([[j,0],[j,a]]))];
 const cover=`A framework is made from wire, in the shape shown: ${a*b} equal squares in ${a} row${a>1?'s':''} of ${b}. The wire runs along every side of every square, and no piece of wire is used twice.`;
 const pic=figure(`A framework of equal squares: ${a} row${a>1?'s':''} of ${b} squares, with wire along every side.`,[...lines,...(ask?[]:[side([0,0],[1,0],`${s} cm`,true)])]);
 if(ask)return m.ask({ask:'Find the length of one side of a small square.',answer:s,unit:'cm',context:[cover,`The total length of wire used is ${num(W)} cm.`],picture:pic,
  clue:'Count every side of a small square on the framework once. Then divide the wire by the number of sides.',start:'Count the sides along each row and column of the framework.',
  steps:[['Count the horizontal sides.',`${a+1} lines of ${b} sides = ${(a+1)*b}`],['Count the vertical sides.',`${b+1} lines of ${a} sides = ${(b+1)*a}`],['Add to find the number of equal pieces of wire.',`${(a+1)*b} + ${(b+1)*a} = ${segs}`],['Divide the length of the wire by the number of pieces.',`${num(W)} ÷ ${segs} = ${s} cm`]],
  slips:[{value:W/(4*a*b),slip:'every square was counted with 4 sides of its own',say:'Neighbouring squares share a side, and the wire is not used twice. Count each side once.'},{value:W/(a*b),slip:'the squares were counted, not the sides',say:'Divide by the number of sides of wire, not squares.'}]});
 return m.ask({ask:'Find the total length of wire used.',answer:W,unit:'cm',context:[cover,`The side of one small square is ${s} cm.`],picture:pic,
  clue:'Count every side of a small square on the framework once.',start:'Count the sides along each row and column of the framework.',
  steps:[['Count the horizontal sides.',`${a+1} lines of ${b} sides = ${(a+1)*b}`],['Count the vertical sides.',`${b+1} lines of ${a} sides = ${(b+1)*a}`],['Total number of sides.',`${(a+1)*b} + ${(b+1)*a} = ${segs}`],['Multiply by the length of one side.',`${segs} × ${s} = ${num(W)} cm`]],
  slips:[{value:4*a*b*s,slip:'every square was counted with 4 sides of its own',say:'Neighbouring squares share a side, and the wire is not used twice. Count each side once.'},{value:segs,slip:'the number of sides was given',say:'Each side is a piece of wire of known length. Multiply.'}]});
}

/* 18. A rectangle joined to triangles: perimeter from areas */
function compositePerimeter(m:Maker){
 const [w,bb,hyp]=m.r.pick([[3,4,5],[4,3,5],[5,12,13],[12,5,13],[6,8,10],[8,6,10],[8,15,17],[9,12,15],[12,9,15]]),L=m.r.int(w+2,24),two=m.variant(2)===1,R=L*w,T=w*bb/2,per=two?L+L+2*bb+2*hyp:L+L+bb+w+hyp;
 const x0=two?bb:0;
 return m.ask({ask:'Find the perimeter of the whole figure.',answer:per,unit:'cm',
  context:[two?'The figure is made of a rectangle and two identical right-angled triangles, one at each end.':'The figure is made of a rectangle and a right-angled triangle.',`The height of ${two?'each triangle':'the triangle'} is the same as the breadth of the rectangle.`,`The area of the rectangle is ${num(R)} cm² and its length is ${L} cm.`,`The area of ${two?'each':'the'} triangle is ${num(T)} cm². The slanting side of ${two?'each':'the'} triangle is ${hyp} cm.`],
  picture:figure(two?`A rectangle ${L} centimetres long with a right-angled triangle joined at each end. The slanting sides are ${hyp} centimetres.`:`A rectangle ${L} centimetres long with a right-angled triangle joined at its right end. The slanting side is ${hyp} centimetres.`,[
   poly(rect(x0,0,L,w),'a'),poly(two?[[0,0],[bb,0],[bb,w]]:[[L,0],[L+bb,0],[L,w]],'b'),...(two?[poly([[L+bb,0],[L+2*bb,0],[L+bb,w]],'b')]:[]),side([x0,w],[x0+L,w],`${L} cm`,false),side(two?[L+2*bb,0]:[L+bb,0],two?[L+bb,w]:[L,w],`${hyp} cm`,false,false)]),
  clue:'Find the breadth from the area of the rectangle, then the base of the triangle from its area. Add only the sides on the outside.',start:'Divide the area of the rectangle by its length to get the breadth.',
  steps:[['Breadth of the rectangle.',`${num(R)} ÷ ${L} = ${w} cm`],['The triangle has height '+w+' cm. Find its base from its area.',`${num(T)} × 2 ÷ ${w} = ${bb} cm`],two?['Outside edges: the bottom, the top, and two slanting sides.',`(${L} + 2 × ${bb}) + ${L} + 2 × ${hyp} = ${per} cm`]:['Outside edges: the bottom, the top, the upright side and the slanting side.',`(${L} + ${bb}) + ${L} + ${w} + ${hyp} = ${per} cm`]],
  slips:[{value:per-(two?2*bb:bb),slip:'the base of the triangle was left out',say:'The bottom edge is the rectangle and the triangle base together.'},{value:per+w,slip:'a side inside the figure was counted',say:'The edge where the triangle joins the rectangle is inside the figure.'}]});
}

const PATTERNS:Pattern[]=[
 {id:'p6-shapes3-breadth-from-area',family:'area-perimeter:F032',from:[19561],title:'Rectangle side from its area',objective:'Find the breadth of a rectangle from its area and length, including when only a part of the area is known.',skillIds:['P4.S.AREA.02'],make:breadthFromArea},
 {id:'p6-shapes3-circle-perimeter-scale',family:'area-perimeter:F055',from:[83592,96861],title:'Circle perimeter when the size comes from an area',objective:'Find a radius or diameter from an area or an area ratio, then find the perimeter of a circle shape.',skillIds:['P6.S.CIRCLE.03'],make:circlePerimeterFromArea},
 {id:'p6-shapes3-folded-paper',family:'area-perimeter:F047',from:[43236,86425],title:'Paper before it was folded or cut',objective:'Reverse folds to find the area of a sheet, or find the perimeter of folded paper after it is unfolded.',skillIds:['P6.S.CIRCLE.03','P5.S.AREA.03'],make:foldedPaper},
 {id:'p6-shapes3-assess-claim',family:'area-perimeter:F040',from:[28755],title:'True, false or not possible to tell',objective:'Work out an area or perimeter with a letter and decide whether a statement about it is correct.',skillIds:['P6.S.ALG.02','P6.S.ALG.03'],make:assessClaim},
 {id:'p6-shapes3-land-fractions',family:'area-perimeter:F053',from:[22743],title:'Rectangle side after fractions of the land are used',objective:'Work back from the land left after two fractions are used to find the area, then a side of the rectangle.',skillIds:['P5.S.FRAC.06','P4.S.AREA.02'],make:landFractions},
 {id:'p6-shapes3-equal-area-trapezium',family:'area-perimeter:F051',from:[46600],title:'A trapezium with the same area as a rhombus',objective:'Use the area of a rhombus to pick or find the sides of a trapezium with equal area.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:equalAreaTrapezium},
 {id:'p6-shapes3-square-quarter-cut',family:'area-perimeter:F052',from:[46603],title:'A square with a quarter circle cut from a corner',objective:'Use two perimeters to find the radius of a cut quarter circle and the area of the paper left.',skillIds:['P6.S.CIRCLE.03'],make:squareQuarterCut},
 {id:'p6-shapes3-rectangles-round-square',family:'area-perimeter:F054',from:[83591],title:'Four rectangles round a square',objective:'Use the perimeter of a rectangle and an area difference to find the side of the square in the middle.',skillIds:['P5.S.AREA.03','P6.S.ALG.05'],make:pinwheel},
 {id:'p6-shapes3-kite-area',family:'area-perimeter:F060',from:[95921],title:'Area of a kite from its diagonals',objective:'Find the diagonals of a kite from equal lengths, then find its area.',skillIds:['P5.S.AREA.02'],make:kiteArea},
 {id:'p6-shapes3-four-part-areas',family:'area-perimeter:F061',from:[103254],title:'A missing area in a rectangle cut into four',objective:'Use equal products of areas in opposite corners to find a missing area.',skillIds:['P5.S.AREA.03','P6.S.ALG.05'],make:fourPartAreas},
 {id:'p6-shapes3-perimeter-change',family:'area-perimeter:F038',from:[28224],title:'Rectangle length from a perimeter change and a percentage',objective:'Use a difference in perimeter and a percentage of the area to find the length of part of a rectangle.',skillIds:['P6.S.PCT.01','P4.S.AREA.02'],make:perimeterChange},
 {id:'p6-shapes3-equal-perimeter',family:'area-perimeter:F023',from:[12157],title:'A parallelogram with the same perimeter as a trapezium',objective:'Find the perimeter of a trapezium and use it to find the sides of a parallelogram with equal perimeter.',skillIds:['P4.S.AREA.02'],make:equalPerimeter},
 {id:'p6-shapes3-overlap-outline',family:'area-perimeter:F044',from:[34275],title:'Outside edge of two overlapping shapes',objective:'Find the perimeter of overlapping shapes by taking the perimeter of the overlap away from the total.',skillIds:['P4.S.AREA.02','P5.S.AREA.03'],make:overlapOutline},
 {id:'p6-shapes3-quadrants-cut',family:'area-perimeter:F048',from:[45843],title:'A rectangle with quarter circles cut from its corners',objective:'Put the cut quarter circles back to find the rectangle, then a length along its side.',skillIds:['P6.S.CIRCLE.03'],make:quadrantsCut},
 {id:'p6-shapes3-tight-band',family:'area-perimeter:F056',from:[85373],title:'A band tight round equal circles',objective:'Add the straight parts and the curved parts of a band stretched round equal circles.',skillIds:['P6.S.CIRCLE.03'],make:tightBand},
 {id:'p6-shapes3-rolled-tube',family:'area-perimeter:F057',from:[86180],title:'A rectangle rolled into a tube',objective:'Use the circumference of a tube as the length of the rectangle that was rolled up.',skillIds:['P6.S.CIRCLE.01','P4.S.AREA.02'],make:rolledTube},
 {id:'p6-shapes3-wire-framework',family:'area-perimeter:F058',from:[89462],title:'Wire for a framework of squares',objective:'Count each side of a framework of squares once to link the wire length with the side of a square.',skillIds:['P4.S.AREA.02'],make:wireFramework},
 {id:'p6-shapes3-composite-perimeter',family:'area-perimeter:F059',from:[89469],title:'Perimeter of a rectangle joined to triangles',objective:'Use areas and a shared height to find missing lengths, then add the outside edges.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:compositePerimeter},
];
export default define(6,PATTERNS);
