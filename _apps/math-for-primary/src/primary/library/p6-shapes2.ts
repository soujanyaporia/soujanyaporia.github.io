import {define,type Maker,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {count,num,plain} from '../core/kit';

/** Circle, triangle, grid and perimeter questions. Every drawing is built from the question's own numbers. */
const PI='Take π = 3.14.';
const half=(c:Pt,r:number,fill:'shade'|'paper'|'none'='shade'):FigureItem=>({k:'sector',c,r,from:0,to:180,fill});
const side=(a:Pt,b:Pt,t:string,flip=true):FigureItem=>({k:'side',a,b,t,flip,bar:true});
const text=(at:Pt,t:string,dx=0,dy=0):FigureItem=>({k:'text',at,t,dx,dy});
const dot=(at:Pt):FigureItem=>({k:'dot',at});
const poly=(p:Pt[],fill:'shade'|'paper'|'none'|'a'='none'):FigureItem=>({k:'poly',p,fill});
const grid=(w:number,h:number):FigureItem[]=>[
 ...Array.from({length:w+1},(_,x)=>({k:'line' as const,p:[[x,0],[x,h]] as Pt[],thin:true})),
 ...Array.from({length:h+1},(_,y)=>({k:'line' as const,p:[[0,y],[w,y]] as Pt[],thin:true}))];
const shoelace=(p:Pt[])=>Math.abs(p.reduce((s,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-u*y;},0))/2;

function semicircleInRectangle(m:Maker){
 const v=m.variant(3),r=m.r.int(3,v===2?14:20);
 if(v<2){const L=2*r,area=1.57*r*r;
  return m.ask({ask:`Find the area of the semicircle. ${PI}`,answer:area,unit:'cm²',
   context:['A semicircle fits exactly inside a rectangle. Its diameter is one longer side of the rectangle. Its curved edge touches the other longer side.',v?`The breadth of the rectangle is ${r} cm.`:`The length of the rectangle is ${L} cm.`],
   picture:figure(`A semicircle inside a rectangle, touching it on three sides. The ${v?`breadth of the rectangle is ${r}`:`length of the rectangle is ${L}`} cm.`,[
    poly(rect(0,0,L,r)),half([r,0],r),v?side([L,0],[L,r],`${r} cm`):side([0,0],[L,0],`${L} cm`)]),
   clue:'Compare the sides of the rectangle with the radius of the semicircle.',start:v?`The breadth, ${r} cm, reaches from the centre to the curved edge.`:`The length, ${L} cm, is the diameter of the semicircle.`,
   steps:[v?['The breadth of the rectangle is the radius.',`radius = ${r} cm`]:['The length is the diameter. Halve it to get the radius.',`${L} ÷ 2 = ${r} cm`],['A semicircle is half of a circle.',`1/2 × 3.14 × ${r} × ${r} = ${plain(area)} cm²`]],
   slips:[{value:3.14*r*r,slip:'the whole circle was found',say:'That is a whole circle. Halve it.'},{value:v?0.3925*r*r:6.28*r*r,slip:'the wrong radius was used',say:v?'The breadth is already the radius. Do not halve it.':'The length is the diameter. Halve it first.'}]});}
 const L=4*r,area=3.14*r*r;
 return m.ask({ask:`Find the total area of the two semicircles. ${PI}`,answer:area,unit:'cm²',
  context:['Two identical semicircles fit side by side inside a rectangle. Their diameters lie along one side and just fill it.',`That side of the rectangle is ${L} cm long.`],
  picture:figure(`Two identical semicircles side by side along the bottom of a rectangle ${L} cm long. Their curved edges touch the top.`,[
   poly(rect(0,0,L,r)),half([r,0],r),half([3*r,0],r),side([0,0],[L,0],`${L} cm`)]),
  clue:'Two identical semicircles make one whole circle.',start:`The two diameters together are ${L} cm.`,
  steps:[['Find the diameter of one semicircle.',`${L} ÷ 2 = ${2*r} cm`],['Halve it to get the radius.',`${2*r} ÷ 2 = ${r} cm`],['Two halves make one circle.',`3.14 × ${r} × ${r} = ${plain(area)} cm²`]],
  slips:[{value:1.57*r*r,slip:'only one semicircle was found',say:'That is one semicircle. There are two.'},{value:3.14*4*r*r,slip:'the diameter was used as the radius',say:`${2*r} cm is a diameter. Halve it.`}]});
}

/** Which grid point keeps the area? */
function equalAreaPoint(m:Maker){
 const v=m.variant(2),h=m.r.int(2,4),b=m.r.int(4,6),x=m.r.int(1,3),y=v?h+1:1,w=b+x+2,H=v?2*h+2:h+2;
 const A:Pt=[x,y],B:Pt=[x+b,y],free=Array.from({length:b-1},(_,i)=>i+1).filter(d=>d*(b-d)!==h*h),cx=m.r.pick(free),C:Pt=[x+cx,y+h],above:Pt=[x+m.r.pick(free.filter(d=>d!==cx)),y+h];
 let right:Pt,others:Pt[];
 if(!v){const atA=m.r.int(0,1)===0;right=[atA?x:x+b,y+h];others=[[atA?x+b:x,y+h+1],[atA?x:x+b,y+h-1],above];}
 else{right=[m.r.int(x+1,x+b-1),y-h];others=[[m.r.int(x,x+b),y-h-1],[m.r.int(x,x+b),y-h+1],above];}
 const names=m.r.pick([['P','Q','R','S'],['S','P','R','Q'],['R','S','Q','P'],['Q','R','P','S'],['P','S','Q','R'],['S','Q','P','R'],['R','P','S','Q'],['Q','P','S','R']]);
 const pts=[right,...others],named=pts.map((p,i)=>[names[i],p] as const).sort((a,b)=>a[0].localeCompare(b[0]));
 const where=(p:Pt)=>`${count(Math.abs(p[0]-x),'square')} ${p[0]<x?'left':'right'} of A and ${count(Math.abs(p[1]-y),'square')} ${p[1]<y?'below':'above'} line AB`;
 return m.choose({ask:v?'Which point, joined to A and B, makes a triangle that has the same area as triangle ABC and does not overlap it?':'Which point, joined to A and B, makes a right-angled triangle with the same area as triangle ABC?',answer:names[0],
  context:['Triangle ABC is drawn on a square grid. Four other points are marked.'],
  picture:figure(`A square grid. A and B are ${b} squares apart on a level line. C is ${where(C)}. ${named.map(([n,p])=>`${n} is ${where(p)}.`).join(' ')}`,[
   ...grid(w,H),poly([A,B,C],'shade'),...[A,B,C,...pts].map(dot),text(A,'A',-11,-11),text(B,'B',11,-11),text(C,'C',0,13),...named.map(([n,p])=>text(p,n,10,11))]),
  clue:'Triangles on the same base have the same area when their heights are equal.',start:`Count how many squares C is above line AB.`,
  steps:[['Find the height of triangle ABC on base AB.',`${h} squares`],[v?`To avoid overlapping, the new point must be below AB, ${h} squares from it.`:`The new point must also be ${h} squares from AB, directly above A or B to make a right angle.`],[`Only point ${names[0]} fits.`]],
  slips:[{value:names[3],slip:v?'a point on the same side was chosen':'the right angle was forgotten',say:v?'That triangle has the right area, but it lies on top of triangle ABC.':'That triangle has the right area, but it has no right angle.'},{value:names[1],slip:'the height is different',say:`Count the height again. It must be ${h} squares.`}]},[names[1],names[2],names[3]]);
}

function triangleFromNeighbour(m:Maker){
 const v=m.variant(3);
 if(v===2){const r=m.r.int(4,25),arc=3.14*r,d=2*r,area=2*r*r;
  return m.ask({ask:`Find the area of the triangle. ${PI}`,answer:area,unit:'cm²',
   context:['The figure is made of an isosceles triangle and a semicircle. The base of the triangle is the diameter of the semicircle.',`The height of the triangle is equal to its base. The curved part of the semicircle is ${plain(arc)} cm long.`],
   picture:figure(`A triangle standing on the flat side of a semicircle. The height of the triangle equals its base. The curved edge is ${plain(arc)} cm long.`,[
    poly([[0,0],[d,0],[r,d]],'shade'),{k:'sector',c:[r,0],r,from:180,to:360,fill:'none'},{k:'line',p:[[r,0],[r,d]],dash:true},text([r,-r],`${plain(arc)} cm`,0,-13)]),
   clue:'The curved edge tells you the diameter, and the diameter is the base of the triangle.',start:`The curved part is half a circumference: 3.14 × diameter ÷ 2 = ${plain(arc)}.`,
   steps:[['Find the diameter from the curved part.',`${plain(arc)} × 2 ÷ 3.14 = ${d} cm`],['The base and the height are both equal to the diameter.',`base = height = ${d} cm`],['Find the area of the triangle.',`1/2 × ${d} × ${d} = ${area} cm²`]],
   slips:[{value:d*d,slip:'the half was left out',say:'A triangle is half of base × height.'},{value:r*r/2,slip:'the radius was used as the base',say:'The base is the whole diameter.'}]});}
 const s=m.r.int(4,15),k=m.r.pick([2,3]),h=v?k*s:m.until(()=>m.r.int(4,20),n=>n!==s&&s*n%2===0),square=s*s,area=s*h/2;
 return m.ask({ask:'Find the area of triangle BEC.',answer:area,unit:'cm²',
  context:[`ABCD is a square with an area of ${square} cm². Triangle BEC is drawn outside the square on side BC.`,v?`The perpendicular distance from E to BC is ${k} times the length of a side of the square.`:`The perpendicular distance from E to BC is ${h} cm.`],
  picture:figure(`A square ABCD of area ${square} square centimetres, with triangle BEC on its right side. ${v?`The height of the triangle from BC is ${k} times the side of the square.`:`The height of the triangle from BC is ${h} centimetres.`}`,[
   poly(rect(0,0,s,s)),poly([[s,0],[s+h,s/2],[s,s]],'shade'),{k:'line',p:[[s,s/2],[s+h,s/2]],dash:true},{k:'angle',at:[s,s/2],a:[s+h,s/2],b:[s,s],right:true},
   text([0,s],'A',-10,10),text([s,s],'B',4,12),text([s,0],'C',4,-12),text([0,0],'D',-10,-10),text([s+h,s/2],'E',12,0),...(v?[]:[text([s+h/2,s/2],`${h} cm`,0,-13)])]),
  clue:'The side of the square is also the base of the triangle.',start:`Find the number that gives ${square} when multiplied by itself.`,
  steps:[['Find the side of the square.',`${s} × ${s} = ${square}, so BC = ${s} cm`],...(v?[['Find the height of the triangle.',`${k} × ${s} = ${h} cm`] as [string,string]]:[]),['Find half of base × height.',`1/2 × ${s} × ${h} = ${plain(area)} cm²`]],
  slips:[{value:s*h,slip:'the half was left out',say:'A triangle is half of base × height.'},{value:square*(v?k:h)/2,slip:'the area of the square was used as the base',say:'The base is a side of the square. Find that length first.'}]});
}

function gridQuadrilateral(m:Maker){
 const k=m.r.pick([2,3,4]),{d,h1,h2}=m.until(()=>({d:m.r.int(4,8),h1:m.r.int(1,3),h2:m.r.int(2,4)}),x=>x.d*(x.h1+x.h2)%2===0);
 const y=h1+1,A:Pt=[1,y],C:Pt=[1+d,y],B:Pt=[1+m.r.int(1,d-1),y+h2],D:Pt=[1+m.r.int(1,d-1),y-h1],units=d*(h1+h2)/2,area=units*k*k;
 return m.ask({ask:'Find the area of quadrilateral ABCD.',answer:area,unit:'cm²',
  context:['Quadrilateral ABCD is drawn on a square grid.',`Each small square has sides of ${k} cm.`],
  picture:figure(`A square grid with quadrilateral ABCD. AC is level and ${d} squares long. B is ${h2} squares above AC and D is ${h1} squares below it. Each square has sides of ${k} centimetres.`,[
   ...grid(d+2,h1+h2+2),poly([A,B,C,D],'shade'),text(A,'A',-12,0),text(B,'B',0,13),text(C,'C',12,0),text(D,'D',0,-13)]),
  clue:'Cut the quadrilateral into two triangles along a grid line.',start:`Join A to C. It is ${d} squares long.`,
  steps:[['Find the length of AC.',`${d} × ${k} = ${d*k} cm`],['Find the area of the triangle above AC.',`1/2 × ${d*k} × ${h2*k} = ${plain(d*h2*k*k/2)} cm²`],['Find the area of the triangle below AC.',`1/2 × ${d*k} × ${h1*k} = ${plain(d*h1*k*k/2)} cm²`],['Add the two areas.',`${plain(d*h2*k*k/2)} + ${plain(d*h1*k*k/2)} = ${area} cm²`]],
  slips:[{value:units,slip:'the grid scale was ignored',say:`That counts squares. Each square is ${k} cm by ${k} cm.`},{value:units*k,slip:'the scale was used only once',say:`One square has an area of ${k} × ${k} cm².`},{value:2*area,slip:'the halves were left out',say:'Each triangle is half of base × height.'}]});
}

interface Shape {area:number;pts:Pt[];desc:string}
function gridFigures(m:Maker){
 const v=m.variant(2),names=['P','Q','R','S'];
 const make=():Shape=>{const kind=m.r.int(0,3),b=m.r.int(2,5),h=m.r.int(2,3);
  if(kind===0)return {area:b*h,pts:rect(0,0,b,h),desc:`a rectangle ${b} squares by ${h}`};
  if(kind===1)return {area:b*h/2,pts:[[0,0],[b,0],[m.r.int(0,b),h]],desc:`a triangle with base ${b} and height ${h} squares`};
  if(kind===2){const top=m.r.int(1,b-1);return {area:(b+top)*h/2,pts:[[0,0],[b,0],[top,h],[0,h]],desc:`a trapezium with parallel sides ${b} and ${top} squares, ${h} squares apart`};}
  const lean=1,base=b-1||1;return {area:base*h,pts:[[0,0],[base,0],[base+lean,h],[lean,h]],desc:`a parallelogram with base ${base} and height ${h} squares`};};
 const shapes=m.until(()=>[make(),make(),make(),make()],s=>{const a=s.map(x=>x.area);if(s.some(x=>x.area<3))return false;if(v===0)return a.filter(x=>x===Math.min(...a)).length===1&&new Set(a).size>=3;return a.slice(1).filter(x=>x===a[0]).length===1&&new Set(s.map(x=>x.desc.split(' ')[1])).size>=3;});
 const at:Pt[]=[[1,5],[7,5],[1,1],[7,1]];
 const placed=shapes.map((s,i)=>s.pts.map(([x,y])=>[x+at[i][0],y+at[i][1]] as Pt));
 const areas=shapes.map(s=>s.area),answer=v===0?names[areas.indexOf(Math.min(...areas))]:names[areas.findIndex((a,i)=>i>0&&a===areas[0])];
 return m.choose({ask:v===0?'Which figure has the smallest area?':'Which figure has the same area as figure P?',answer,
  context:['Four figures are drawn on a square grid.'],
  picture:figure(`A square grid. ${shapes.map((s,i)=>`${names[i]} is ${s.desc}.`).join(' ')}`,[...grid(13,9),...placed.map(p=>poly(p,'a')),
   ...placed.map((p,i)=>text([p.reduce((s,q)=>s+q[0],0)/p.length,at[i][1]],names[i],0,-14))]),
  clue:'Count whole squares, and put part squares together to make whole ones.',start:v===0?'Find how many squares each figure covers.':'First find how many squares figure P covers.',
  steps:[['Find the area of each figure in squares.',names.map((n,i)=>`${n} = ${plain(areas[i])}`).join(', ')],[v===0?`Figure ${answer} covers the fewest squares.`:`Figure ${answer} covers as many squares as figure P.`]]},names.filter(n=>n!==answer&&!(v===1&&n==='P')));
}

function circleAndSquare(m:Maker){
 const v=m.variant(3),r=m.r.int(2,v===0?25:15),s=2*r;
 const one=(label:string,extra:FigureItem[])=>figure(label,[poly(rect(0,0,s,s)),{k:'circle',c:[r,r],r},...extra]);
 if(v===0){const c=3.14*s;return m.ask({ask:`Find the circumference of the circle. ${PI}`,answer:c,unit:'cm',
  context:[`A circle fits exactly inside a square. The area of the square is ${s*s} cm².`],picture:one(`A circle touching all four sides of a square of area ${s*s} square centimetres.`,[]),
  clue:'The circle is as wide as the square.',start:`Find the side of the square: which number multiplied by itself gives ${s*s}?`,
  steps:[['Find the side of the square.',`${s} × ${s} = ${s*s}, so the side is ${s} cm`],['The diameter of the circle equals the side. Find the circumference.',`3.14 × ${s} = ${plain(c)} cm`]],
  slips:[{value:2*c,slip:'the side was used as the radius',say:'The side of the square is the diameter, not the radius.'},{value:3.14*r*r,slip:'the area was found',say:'Circumference is the distance round: 3.14 × diameter.'}]});}
 if(v===1){const a=3.14*r*r;return m.ask({ask:`Find the area of the circle. ${PI}`,answer:a,unit:'cm²',
  context:[`A circle fits exactly inside a square. The perimeter of the square is ${4*s} cm.`],picture:one(`A circle touching all four sides of a square of perimeter ${4*s} centimetres.`,[]),
  clue:'Find one side of the square. It is the diameter of the circle.',start:`Share ${4*s} cm equally among the 4 sides.`,
  steps:[['Find the side of the square.',`${4*s} ÷ 4 = ${s} cm`],['Halve it to get the radius.',`${s} ÷ 2 = ${r} cm`],['Find the area of the circle.',`3.14 × ${r} × ${r} = ${plain(a)} cm²`]],
  slips:[{value:3.14*s*s,slip:'the diameter was used as the radius',say:'Halve the side to get the radius.'},{value:3.14*s,slip:'the circumference was found',say:'Area is 3.14 × radius × radius.'}]});}
 const L=2*s,c=3.14*s;
 return m.ask({ask:`Find the circumference of one circle. ${PI}`,answer:c,unit:'cm',
  context:['Two identical squares are joined side by side. A circle fits exactly inside each square.',`The total length of the figure is ${L} cm.`],
  picture:figure(`Two equal squares side by side with a circle in each. The total length is ${L} centimetres.`,[poly(rect(0,0,s,s)),poly(rect(s,0,s,s)),{k:'circle',c:[r,r],r},{k:'circle',c:[3*r,r],r},side([0,0],[L,0],`${L} cm`)]),
  clue:'Each circle is as wide as one square.',start:`Two squares make up the ${L} cm. Find the length of one.`,
  steps:[['Find the side of one square. It is the diameter of one circle.',`${L} ÷ 2 = ${s} cm`],['Find the circumference.',`3.14 × ${s} = ${plain(c)} cm`]],
  slips:[{value:3.14*L,slip:'the whole length was used as the diameter',say:'One circle is only as wide as one square.'},{value:3.14*r,slip:'the radius was used as the diameter',say:'Circumference is 3.14 × diameter.'}]});
}

const TRIPLES:[number,number,number][]=[[3,4,5],[4,3,5],[5,12,13],[12,5,13],[8,15,17],[15,8,17]];
function triangleFromPerimeter(m:Maker){
 const v=m.variant(2),[x,y,z]=m.r.pick(TRIPLES),k=m.r.int(2,z>5?3:6),s=x*k,b=y*k,c=z*k,area=s*b/2;
 if(v===0){const P=3*s+b+c;
  return m.ask({ask:'Find the area of triangle BEC.',answer:area,unit:'cm²',
   context:[`The figure is made of square ABCD and right-angled triangle BEC. The area of the square is ${s*s} cm².`,`EC is ${c} cm. The perimeter of the whole figure is ${P} cm.`],
   picture:figure(`Square ABCD with right-angled triangle BEC on its right side. The right angle is at C. EC is ${c} centimetres. The square has area ${s*s} and the figure has perimeter ${P} centimetres.`,[
    poly(rect(0,0,s,s)),poly([[s,0],[s+b,0],[s,s]],'shade'),{k:'angle',at:[s,0],a:[s+b,0],b:[s,s],right:true},{k:'side',a:[s,s],b:[s+b,0],t:`${c} cm`},
    text([0,s],'A',-10,10),text([s,s],'B',0,13),text([s,0],'C',0,-13),text([0,0],'D',-10,-10),text([s+b,0],'E',11,-8)]),
   clue:'The perimeter goes round the outside only. BC is inside the figure.',start:`Find the side of the square from its area of ${s*s} cm².`,
   steps:[['Find the side of the square.',`${s} × ${s} = ${s*s}, so the side is ${s} cm`],['The outside is 3 sides of the square, CE and EB. Find CE.',`${P} − 3 × ${s} − ${c} = ${b} cm`],['Find the area of the triangle.',`1/2 × ${b} × ${s} = ${plain(area)} cm²`]],
   slips:[{value:s*b,slip:'the half was left out',say:'A triangle is half of base × height.'},{value:(P-4*s-c)*s/2,slip:'four sides of the square were counted',say:'BC is inside the figure, so only 3 sides of the square are on the outside.'}]});}
 const P=s+b+c;
 return m.ask({ask:'Find the area of the triangle.',answer:area,unit:'cm²',
  context:[`A right-angled triangle has a perimeter of ${P} cm.`,`Its longest side is ${c} cm. One of the other sides is ${s} cm.`],
  picture:figure(`A right-angled triangle with one short side ${s} centimetres, longest side ${c} centimetres and perimeter ${P} centimetres.`,[
   poly([[0,0],[b,0],[0,s]],'shade'),{k:'angle',at:[0,0],a:[b,0],b:[0,s],right:true},{k:'side',a:[0,0],b:[0,s],t:`${s} cm`},{k:'side',a:[0,s],b:[b,0],t:`${c} cm`}]),
  clue:'The two sides at the right angle are the base and the height.',start:`Take the two known sides away from ${P} cm to find the third side.`,
  steps:[['Find the third side.',`${P} − ${c} − ${s} = ${b} cm`],['Use the two shorter sides as base and height.',`1/2 × ${b} × ${s} = ${plain(area)} cm²`]],
  slips:[{value:s*b,slip:'the half was left out',say:'A triangle is half of base × height.'},{value:s*c/2,slip:'the longest side was used',say:'Use the two sides that meet at the right angle.'}]});
}

function semicircleCombinations(m:Maker){
 const v=m.variant(4),base=(x:number):FigureItem[]=>[text([0,0],'X',-8,-12),text([x,0],'Z',8,-12)];
 if(v===0){const r=m.r.int(3,12),d=2*r,R=d,shaded=1.57*(R*R-r*r);
  return m.ask({ask:`Find the area of the shaded part. ${PI}`,answer:shaded,unit:'cm²',
   context:['XZ is the diameter of a large semicircle. Y is the midpoint of XZ. XY is the diameter of a small unshaded semicircle.',`XY = ${d} cm.`],
   picture:figure(`A large semicircle on XZ with a small unshaded semicircle on XY, where Y is the midpoint and XY is ${d} centimetres.`,[half([d,0],R),half([r,0],r,'paper'),...base(2*d),dot([d,0]),text([d,0],'Y',0,-13),text([r,0],`${d} cm`,0,-30)]),
   clue:'Take the small semicircle away from the large one.',start:`XZ is twice XY, so XZ = ${2*d} cm.`,
   steps:[['Find the two radii.',`large: ${d} cm, small: ${r} cm`],['Find the area of the large semicircle.',`1/2 × 3.14 × ${R} × ${R} = ${plain(1.57*R*R)} cm²`],['Find the area of the small semicircle.',`1/2 × 3.14 × ${r} × ${r} = ${plain(1.57*r*r)} cm²`],['Subtract.',`${plain(1.57*R*R)} − ${plain(1.57*r*r)} = ${plain(shaded)} cm²`]],
   slips:[{value:1.57*R*R,slip:'the small semicircle was not taken away',say:'Take away the unshaded semicircle.'},{value:2*shaded,slip:'whole circles were used',say:'These are semicircles. Halve the circle areas.'}]});}
 if(v===1){const a=m.r.int(3,10),b=m.until(()=>m.r.int(2,10),n=>n!==a),R=a+b,shaded=3.14*a*b;
  return m.ask({ask:`Find the area of the shaded part. ${PI}`,answer:shaded,unit:'cm²',
   context:['Y is a point on XZ. Semicircles are drawn with XY, YZ and XZ as diameters. The two smaller ones are unshaded.',`XY = ${2*a} cm and YZ = ${2*b} cm.`],
   picture:figure(`A large semicircle on XZ with two unshaded semicircles on XY, ${2*a} centimetres, and YZ, ${2*b} centimetres.`,[half([R,0],R),half([a,0],a,'paper'),half([2*a+b,0],b,'paper'),...base(2*R),text([2*a,0],'Y',0,-13),text([a,0],`${2*a} cm`,0,-30),text([2*a+b,0],`${2*b} cm`,0,-30)]),
   clue:'Take both small semicircles away from the large one.',start:`XZ = ${2*a} + ${2*b} = ${2*R} cm.`,
   steps:[['Find the large semicircle.',`1/2 × 3.14 × ${R} × ${R} = ${plain(1.57*R*R)} cm²`],['Find the two small semicircles together.',`1/2 × 3.14 × ${a} × ${a} + 1/2 × 3.14 × ${b} × ${b} = ${plain(1.57*(a*a+b*b))} cm²`],['Subtract.',`${plain(1.57*R*R)} − ${plain(1.57*(a*a+b*b))} = ${plain(shaded)} cm²`]],
   slips:[{value:1.57*(R*R-a*a),slip:'only one small semicircle was taken away',say:'There are two unshaded semicircles.'},{value:2*shaded,slip:'whole circles were used',say:'These are semicircles. Halve the circle areas.'}]});}
 if(v===2){const r=m.r.int(2,15),R=2*r;
  return m.ask({ask:'Find the area of the shaded part. Give your answer in terms of π.',answer:`${r*r}π`,unit:'cm²',extra:{answerFormat:'pi'},
   context:['A circle is placed on a semicircle. The circle touches the straight side and the curved side.',`The radius of the circle is ${r} cm. The radius of the semicircle is ${R} cm.`],
   picture:figure(`A shaded semicircle of radius ${R} centimetres with an unshaded circle of radius ${r} centimetres inside it.`,[half([R,0],R),{k:'circle',c:[R,r],r,fill:'paper'},dot([R,r]),{k:'line',p:[[R,r],[R+r,r]],dash:true},text([R+r/2,r],`${r} cm`,0,11),side([R,0],[2*R,0],`${R} cm`)]),
   clue:'The shaded part is the semicircle without the circle.',start:`Write the area of the semicircle of radius ${R} cm in terms of π.`,
   steps:[['Find the semicircle.',`1/2 × π × ${R} × ${R} = ${2*r*r}π cm²`],['Find the circle.',`π × ${r} × ${r} = ${r*r}π cm²`],['Subtract.',`${2*r*r}π − ${r*r}π = ${r*r}π cm²`]],
   slips:[{value:`${3*r*r}π`,slip:'the two areas were added',say:'The circle covers part of the semicircle, so take it away.'},{value:`${4*r*r-r*r}π`,slip:'the whole large circle was used',say:'The large shape is only half a circle.'}]});}
 const r=m.r.int(3,12),R=2*r,shaded=3.14*(R*R-r*r);
 return m.ask({ask:`Find the area of the shaded part. ${PI}`,answer:shaded,unit:'cm²',
  context:['Two identical semicircles are cut out of a circle. Their diameters lie along one diameter of the circle and just fill it.',`The diameter of the circle is ${2*R} cm.`],
  picture:figure(`A circle of diameter ${2*R} centimetres. Two identical unshaded semicircles sit on its diameter, one above and one below.`,[{k:'circle',c:[R,0],r:R,fill:'shade'},half([r,0],r,'paper'),{k:'sector',c:[R+r,0],r,from:180,to:360,fill:'paper'},{k:'line',p:[[0,0],[2*R,0]],dash:true},side([0,-R],[2*R,-R],`${2*R} cm`)]),
  clue:'The two semicircles can be put together to make one small circle.',start:`Each semicircle has a diameter of half of ${2*R} cm.`,
  steps:[['Find the radius of the large circle and of each semicircle.',`large: ${R} cm, small: ${r} cm`],['Find the large circle.',`3.14 × ${R} × ${R} = ${plain(3.14*R*R)} cm²`],['The two semicircles make one circle.',`3.14 × ${r} × ${r} = ${plain(3.14*r*r)} cm²`],['Subtract.',`${plain(3.14*R*R)} − ${plain(3.14*r*r)} = ${plain(shaded)} cm²`]],
  slips:[{value:3.14*R*R,slip:'nothing was taken away',say:'Take away the two unshaded semicircles.'},{value:3.14*(R*R-2*r*r),slip:'each semicircle was counted as a circle',say:'The two semicircles make only one small circle.'}]});
}

function sharedEdges(m:Maker){
 const v=m.variant(3);
 if(v===0){const n=m.r.int(3,7),a=m.r.int(3,15),D=2*a*(n-1),h=a*Math.sqrt(3)/2;
  const tris=Array.from({length:n},(_,i)=>poly(i%2?[[(i-1)*a/2+a/2,h],[(i-1)*a/2+a*1.5,h],[(i-1)*a/2+a,0]]:[[i*a/2,0],[i*a/2+a,0],[i*a/2+a/2,h]],i%2?'a':'none'));
  return m.ask({ask:'Find the length of one side of a triangle.',answer:a,unit:'cm',
   context:[`${n} identical equilateral triangles are joined in a row.`,`The perimeter of the figure is ${D} cm less than the total of the perimeters of the ${n} separate triangles.`],
   picture:figure(`${n} identical equilateral triangles joined edge to edge in a row.`,tris),
   clue:'Every side that is joined disappears from the outside, once from each of the two triangles.',start:`Count the joins between the ${n} triangles.`,
   steps:[['Count the joins.',`${n} − 1 = ${n-1}`],['Each join hides 2 sides. Count the hidden sides.',`${n-1} × 2 = ${2*(n-1)}`],['Share the missing length among them.',`${D} ÷ ${2*(n-1)} = ${a} cm`]],
   slips:[{value:2*a,slip:'each join was counted as one side',say:'Each join hides a side of both triangles.'},{value:D/(2*n),slip:'the triangles were counted, not the joins',say:`There are only ${n-1} joins.`}]});}
 if(v===1){const n=m.r.int(3,4),more=m.until(()=>m.r.int(5,12),x=>x!==n),a=m.r.int(3,12),P=(2*n+2)*a,Q=(2*more+2)*a;
  const t=a/2,h=a*Math.sqrt(3)/2;
  return m.ask({ask:`What is the perimeter of a row of ${more} such rhombuses?`,answer:Q,unit:'cm',
   context:[`${n} identical rhombuses are joined side by side in a row, as shown. The perimeter of the row is ${P} cm.`],
   picture:figure(`A row of ${n} identical rhombuses, each sharing a side with the next. The perimeter of the row is ${P} centimetres.`,Array.from({length:n},(_,i)=>poly([[i*a,0],[(i+1)*a,0],[(i+1)*a+t,h],[i*a+t,h]],i%2?'a':'none'))),
   clue:'Count how many sides of rhombuses are on the outside of the row.',start:`In a row of ${n}, there are ${n} sides on top, ${n} at the bottom and 2 at the ends.`,
   steps:[['Count the outside sides now.',`${n} + ${n} + 2 = ${2*n+2}`],['Find one side.',`${P} ÷ ${2*n+2} = ${a} cm`],[`Count the outside sides for ${more} rhombuses.`,`${more} + ${more} + 2 = ${2*more+2}`],['Find the new perimeter.',`${2*more+2} × ${a} = ${Q} cm`]],
   slips:[{value:Math.round(P/n*more),slip:'the perimeter was scaled by the number of rhombuses',say:'The two end sides do not increase. Count the outside sides.'},{value:4*a*more,slip:'joined sides were counted',say:'Joined sides are inside the figure.'}]});}
 const key=(x:number,y:number)=>`${x},${y}`,steps:[number,number][]=[[1,0],[-1,0],[0,1],[0,-1]];
 const g=m.until(()=>{const cells:[number,number][]=[[m.r.int(2,3),m.r.int(2,3)]],has=new Set([key(...cells[0])]),size=m.r.int(6,9);
  for(let i=0;i<60&&cells.length<size;i++){const [x,y]=m.r.pick(cells),[dx,dy]=m.r.pick(steps),c:[number,number]=[x+dx,y+dy];if(c[0]<1||c[0]>4||c[1]<1||c[1]>4||has.has(key(...c)))continue;has.add(key(...c));cells.push(c);}
  const empty:{c:[number,number];n:number}[]=[];for(let x=0;x<6;x++)for(let y=0;y<6;y++){if(has.has(key(x,y)))continue;const n=steps.filter(([dx,dy])=>has.has(key(x+dx,y+dy))).length;if(n)empty.push({c:[x,y],n});}
  return {cells,two:empty.filter(e=>e.n===2),rest:m.r.shuffle(empty.filter(e=>e.n!==2))};},x=>x.two.length>0&&x.rest.length>=3);
 const right=m.r.pick(g.two),picks=m.r.shuffle([right,...g.rest.slice(0,3)]),names=['A','B','C','D'],answer=names[picks.indexOf(right)];
 const centre=([x,y]:[number,number]):Pt=>[x+.5,y+.5],where=([x,y]:[number,number])=>`column ${x+1} row ${y+1}`;
 return m.choose({ask:'One more square is shaded. Which square will leave the perimeter of the shaded figure unchanged?',answer,
  context:['The shaded figure is made of small squares on a grid. A, B, C and D are unshaded squares.'],
  picture:figure(`A grid of 6 by 6 squares, numbered by column from the left and row from the bottom. Shaded: ${g.cells.map(where).join('; ')}. ${picks.map((p,i)=>`${names[i]} is at ${where(p.c)}.`).join(' ')}`,[...grid(6,6),...g.cells.map(([x,y])=>poly(rect(x,y,1,1),'shade')),...picks.map((p,i)=>text(centre(p.c),names[i]))]),
  clue:'A new square adds its own sides to the outside, but hides the sides where it touches.',start:'For each lettered square, count the sides that touch the shaded figure.',
  steps:[['A new square has 4 sides. Each touching side removes one side from the outline and hides one of its own.'],['The perimeter stays the same when exactly 2 sides touch.'],[`Only square ${answer} touches the figure on 2 sides.`]]},names.filter(n=>n!==answer));
}

function wholeNumberShapes(m:Maker){
 const v=m.variant(3);
 if(v===0){const a=m.r.int(5,12),b=m.r.int(5,12),c=m.r.int(Math.abs(a-b)+2,a+b-2),T=a+b+c,n=T-1-Math.floor(T/2),low=Math.floor(T/2)+1;
  return m.ask({ask:'How many different lengths can the rectangle have?',answer:n,
   context:[`A triangle has sides of ${a} cm, ${b} cm and ${c} cm. A rectangle has twice the perimeter of the triangle.`,'The length and breadth of the rectangle are whole numbers of centimetres. The length is longer than the breadth.'],
   clue:'Find what the length and breadth add up to.',start:`The perimeter of the triangle is ${a} + ${b} + ${c} cm.`,
   steps:[['Find the perimeter of the triangle.',`${a} + ${b} + ${c} = ${T} cm`],['The rectangle has twice this perimeter, so length + breadth is equal to the triangle perimeter.',`${2*T} ÷ 2 = ${T} cm`],['The length is more than half of this and less than all of it.',`from ${low} cm to ${T-1} cm`],['Count these lengths.',`${T-1} − ${low} + 1 = ${n}`]],
   slips:[{value:T-1,slip:'the length was allowed to be shorter than the breadth',say:'The length must be longer than the breadth.'},{value:Math.floor(T/2),slip:'the breadths and lengths were mixed',say:'List the lengths from just over half of length + breadth.'},{value:n+1,slip:'one length too many was counted',say:'Check the first and last lengths. The breadth cannot be 0 or equal to the length.'}]});}
 if(v===1){const odd=m.r.int(1,12)*2+1,P=4*odd,wrong=m.r.shuffle([P-4,P+4,P+12,P-12,P+20].filter(x=>x>0)).slice(0,3);
  return m.choose({ask:'Which of these can be the perimeter of the square?',answer:P,unit:'cm',
   context:['The length of each side of a square is an odd number of centimetres.'],
   clue:'Divide each choice by 4 to get the side.',start:'Find the side for each choice, then see which side is odd.',
   steps:[['Divide each perimeter by 4.',[P,...wrong].sort((a,b)=>a-b).map(x=>`${x} ÷ 4 = ${x/4}`).join(', ')],['Only one side is an odd number.',`4 × ${odd} = ${P} cm`]]},wrong);}
 const A=m.r.pick([24,30,36,40,42,48,54,56,60,64,70,72,80,84,90,96]),pairs:[number,number][]=[];
 for(let i=1;i*i<=A;i++)if(A%i===0)pairs.push([i,A/i]);
 const per=pairs.map(([x,y])=>2*(x+y)),[x,y]=m.r.pick(pairs.filter(p=>p[0]>1)),P=2*(x+y);
 const wrong=m.r.shuffle([P+2,P-2,P+4,P-4,P+6,P/2,A].filter(w=>w>0&&!per.includes(w))).slice(0,3);
 return m.choose({ask:'Which of these can be the perimeter of the rectangle?',answer:P,unit:'cm',
  context:[`A rectangle has an area of ${A} cm². Its length and breadth are whole numbers of centimetres.`],
  clue:'List the pairs of whole numbers that multiply to the area.',start:`Start the list with 1 × ${A}.`,
  steps:[['List the possible sides.',pairs.map(([a,b])=>`${a} × ${b}`).join(', ')],['Find each perimeter.',pairs.map(([a,b])=>`2 × (${a} + ${b}) = ${2*(a+b)}`).join(', ')],[`Only ${P} cm is in the list of choices.`,`2 × (${x} + ${y}) = ${P} cm`]]},wrong);
}

function shadedPolygons(m:Maker){
 const v=m.variant(2);
 if(v===0){const s=2*m.r.int(5,20),h=m.r.int(Math.ceil(s/5),Math.floor(s*.4)),shaded=s*s-2*s*h,c=s/2;
  return m.ask({ask:'Find the area of the shaded part.',answer:shaded,unit:'cm²',
   context:[`Four identical isosceles triangles are drawn inside a square of side ${s} cm. The base of each triangle is a side of the square. The triangles are left unshaded.`,`The height of each triangle is ${h} cm.`],
   picture:figure(`A square of side ${s} centimetres with an unshaded isosceles triangle of height ${h} centimetres on each of its four sides.`,[
    poly(rect(0,0,s,s),'shade'),poly([[0,0],[s,0],[c,h]],'paper'),poly([[s,0],[s,s],[s-h,c]],'paper'),poly([[s,s],[0,s],[c,s-h]],'paper'),poly([[0,s],[0,0],[h,c]],'paper'),
    {k:'line',p:[[c,0],[c,h]],dash:true},text([c,h],`${h} cm`,0,13),side([0,0],[s,0],`${s} cm`)]),
   clue:'Take the four triangles away from the square.',start:`Each triangle has a base of ${s} cm and a height of ${h} cm.`,
   steps:[['Find the area of the square.',`${s} × ${s} = ${s*s} cm²`],['Find the four triangles.',`4 × 1/2 × ${s} × ${h} = ${2*s*h} cm²`],['Subtract.',`${s*s} − ${2*s*h} = ${shaded} cm²`]],
   slips:[{value:s*s-s*h/2,slip:'only one triangle was taken away',say:'There are four triangles.'},{value:2*s*h,slip:'the unshaded area was given',say:'Take that away from the square.'}]});}
 const g=m.until(()=>{const W=m.r.int(12,24),H=m.r.int(8,14),e=m.r.int(3,W-3),f=m.r.int(3,W-3),t=e/(e+f),u=(W-e)/(2*W-e-f);
  const E:Pt=[e,0],F:Pt=[f,H],G:Pt=[t*f,t*H],K:Pt=[W-u*(W-f),u*H];return {W,H,E,F,G,K,q:shoelace([E,K,F,G])};},x=>Math.abs(x.q-Math.round(x.q))<1e-9&&Math.abs(x.E[0]-x.F[0])>1);
 const {W,H,E,F,G,K}=g,q=Math.round(g.q),shaded=W*H-2*q,A:Pt=[0,0],B:Pt=[W,0],C:Pt=[W,H],D:Pt=[0,H];
 return m.ask({ask:'Find the total area of the shaded parts.',answer:shaded,unit:'cm²',
  context:[`ABCD is a rectangle ${W} cm long and ${H} cm wide. E is on AB and F is on DC.`,`Triangles ABF and DCE overlap. The overlapping part is unshaded and has an area of ${q} cm².`],
  picture:figure(`Rectangle ABCD, ${W} by ${H} centimetres, with E on AB and F on DC. Triangles ABF and DCE are shaded except where they overlap. The overlap has area ${q} square centimetres.`,[
   poly([A,B,C,D]),poly([A,B,F],'shade'),poly([D,C,E],'shade'),poly([E,K,F,G],'paper'),{k:'line',p:[A,F,B]},{k:'line',p:[D,E,C]},
   text(A,'A',-10,-10),text(B,'B',10,-10),text(C,'C',10,10),text(D,'D',-10,10),text(E,'E',0,-13),text(F,'F',0,13),side(A,D,`${H} cm`,false),side([0,-H*.16],[W,-H*.16],`${W} cm`)]),
  clue:'Each large triangle has the full side of the rectangle as its base and the full width as its height.',start:`Find the area of triangle ABF, with base ${W} cm and height ${H} cm.`,
  steps:[['Find the area of triangle ABF.',`1/2 × ${W} × ${H} = ${plain(W*H/2)} cm²`],['Triangle DCE has the same base and height, so the two triangles together count',`2 × ${plain(W*H/2)} = ${W*H} cm²`],['The overlap is in both triangles and is unshaded, so take it away twice.',`${W*H} − 2 × ${q} = ${shaded} cm²`]],
  slips:[{value:W*H-q,slip:'the overlap was taken away only once',say:'The overlap was counted in both triangles. Take it away twice.'},{value:W*H/2-q,slip:'only one triangle was used',say:'Both triangles have shaded parts.'}]});
}

function areaDifference(m:Maker){
 const v=m.variant(2);
 if(v===0){const r=m.r.int(5,16),h=m.r.int(r,Math.floor(1.4*r)),d=2*r,semi=1.57*r*r,tri=r*h,diff=semi-tri;
  const th=2*Math.atan(h/d),P:Pt=[r+r*Math.cos(th),r*Math.sin(th)],A:Pt=[0,0],B:Pt=[d,0],C:Pt=[d,h];
  return m.ask({ask:`How much greater is area X than area Y? ${PI}`,answer:diff,unit:'cm²',
   context:['The figure shows a semicircle with diameter AB and a right-angled triangle ABC. The angle at B is 90°.',`AB = ${d} cm and BC = ${h} cm.`],
   picture:figure(`A semicircle on AB and a right-angled triangle ABC. AB is ${d} and BC is ${h} centimetres. X is inside the semicircle only. Y is inside the triangle only.`,[
    {k:'arc',c:[r,0],r,from:0,to:180},{k:'outline',start:A,to:[{p:P},{p:A,r}],fill:'shade'},{k:'outline',start:P,to:[{p:C},{p:B},{p:P,r}],fill:'a'},{k:'line',p:[A,B,C,A]},
    {k:'angle',at:B,a:A,b:C,right:true},text(A,'A',-11,-6),text(B,'B',6,-13),text(C,'C',10,9),text([r+r*Math.cos(th/2+Math.PI/2)*.82,r*Math.sin(th/2+Math.PI/2)*.82],'X'),text([(P[0]+d*2)/3+r*.04,(P[1]+h)/3],'Y'),
    side(A,B,`${d} cm`),side(B,C,`${h} cm`)]),
   clue:'Add the unshaded overlap to both X and Y. Then you have the whole semicircle and the whole triangle.',start:'The difference between X and Y is the same as the difference between the semicircle and the triangle.',
   steps:[['Find the semicircle.',`1/2 × 3.14 × ${r} × ${r} = ${plain(semi)} cm²`],['Find the triangle.',`1/2 × ${d} × ${h} = ${tri} cm²`],['X and Y share the same overlap, so subtract.',`${plain(semi)} − ${tri} = ${plain(diff)} cm²`]],
   slips:[{value:semi+tri,slip:'the areas were added',say:'The question asks how much greater, so subtract.'},{value:3.14*r*r-tri,slip:'a whole circle was used',say:'Use half of the circle.'},{value:semi-d*h,slip:'the half was left out of the triangle',say:'A triangle is half of base × height.'}]});}
 const r=2*m.r.int(4,12),w=m.r.int(Math.ceil(.55*r),Math.floor(.72*r)),quad=.785*r*r,box=r*w,diff=quad-box,q=Math.sqrt(r*r-w*w),O:Pt=[0,0];
 return m.ask({ask:`Find the difference between the areas of X and Y. ${PI}`,answer:diff,unit:'cm²',
  context:['A quarter circle and a rectangle OABC overlap. O is the centre of the quarter circle.',`The radius of the quarter circle is ${r} cm. OA = ${w} cm and OC = ${r} cm.`],
  picture:figure(`A quarter circle of radius ${r} centimetres and a rectangle ${w} centimetres wide and ${r} centimetres tall sharing corner O. X is in the quarter circle only. Y is in the rectangle only.`,[
   {k:'outline',start:[w,0],to:[{p:[r,0]},{p:[w,q],r}],fill:'shade'},{k:'outline',start:[0,r],to:[{p:[w,r]},{p:[w,q]},{p:[0,r],r}],fill:'a'},{k:'arc',c:O,r,from:0,to:90},{k:'line',p:[O,[r,0]]},{k:'line',p:[O,[0,r],[w,r],[w,0]]},
   text(O,'O',-10,-10),text([w,0],'A',0,-13),text([w,r],'B',9,10),text([0,r],'C',-10,10),text([w+(r-w)*.35,q*.3],'X'),text([w*.82,r-(r-q)*.3],'Y'),side(O,[0,r],`${r} cm`,false),text([w/2,0],`${w} cm`,0,-14)]),
  clue:'X and Y each become a whole shape when the overlapping part is added.',start:'Compare the whole quarter circle with the whole rectangle.',
  steps:[['Find the quarter circle.',`1/4 × 3.14 × ${r} × ${r} = ${plain(quad)} cm²`],['Find the rectangle.',`${w} × ${r} = ${box} cm²`],['The overlap cancels, so subtract.',`${plain(quad)} − ${box} = ${plain(diff)} cm²`]],
  slips:[{value:quad+box,slip:'the areas were added',say:'The difference needs subtraction.'},{value:1.57*r*r-box,slip:'a semicircle was used',say:'This is a quarter circle.'}]});
}

function missingLength(m:Maker){
 const v=m.variant(2);
 if(v===0){const h=2*m.r.int(3,9),ec=m.r.int(4,14),de=m.r.int(3,12),w=de+ec,T=h*ec/2;
  return m.ask({ask:'Find the length of DE.',answer:de,unit:'cm',
   context:['ABCD is a rectangle and E is a point on DC.',`AB = ${w} cm and BC = ${h} cm. The area of triangle BCE is ${T} cm².`],
   picture:figure(`Rectangle ABCD with E on DC. AB is ${w} and BC is ${h} centimetres. Triangle BCE is shaded and has area ${T} square centimetres.`,[
    poly(rect(0,0,w,h)),poly([[de,0],[w,0],[w,h]],'shade'),text([0,h],'A',-10,10),text([w,h],'B',10,10),text([w,0],'C',10,-10),text([0,0],'D',-10,-10),text([de,0],'E',0,-13),side([0,h],[w,h],`${w} cm`,false),side([w,0],[w,h],`${h} cm`)]),
   clue:'Use the area of the triangle and its height to find its base.',start:`In triangle BCE, the height is BC = ${h} cm. Double the area first.`,
   steps:[['Double the area of the triangle.',`2 × ${T} = ${2*T} cm²`],['Divide by the height to get the base EC.',`${2*T} ÷ ${h} = ${ec} cm`],['Take EC away from DC.',`${w} − ${ec} = ${de} cm`]],
   slips:[{value:ec,slip:'EC was given',say:'That is EC. The question asks for DE.'},{value:w-T/h,slip:'the area was not doubled',say:'Double the area before dividing by the height.'}]});}
 const h=m.r.int(4,12),a=m.r.int(4,12),b=m.until(()=>a+m.r.int(2,9),x=>(a+x)*h%2===0),A=(a+b)*h/2,x0=(b-a)/2;
 return m.ask({ask:'Find the length of DC.',answer:b,unit:'cm',
  context:['ABCD is a trapezium with AB parallel to DC.',`Its area is ${A} cm². AB = ${a} cm and the height of the trapezium is ${h} cm.`],
  picture:figure(`Trapezium ABCD with AB parallel to DC. AB is ${a} centimetres, the height is ${h} centimetres and the area is ${A} square centimetres.`,[
   poly([[0,0],[b,0],[x0+a,h],[x0,h]],'shade'),{k:'line',p:[[x0,0],[x0,h]],dash:true},{k:'angle',at:[x0,0],a:[b,0],b:[x0,h],right:true},
   text([x0,h],'A',-8,11),text([x0+a,h],'B',8,11),text([b,0],'C',11,-8),text([0,0],'D',-11,-8),side([x0,h],[x0+a,h],`${a} cm`,false),text([x0,h/2],`${h} cm`,24,0)]),
  clue:'The area is half of the height times the sum of the two parallel sides.',start:`Double ${A} and divide by the height to find AB + DC.`,
  steps:[['Double the area.',`2 × ${A} = ${2*A} cm²`],['Divide by the height to get AB + DC.',`${2*A} ÷ ${h} = ${a+b} cm`],['Take AB away.',`${a+b} − ${a} = ${b} cm`]],
  slips:[{value:a+b,slip:'the sum of the two sides was given',say:'That is AB and DC together. Take away AB.'},{value:A/h-a,slip:'the area was not doubled',say:'Double the area before dividing by the height.'}]});
}

function packing(m:Maker){
 const v=m.variant(2);
 if(v===0){const k=m.r.int(2,5),B=m.r.pick([4,5,6,8,10]),L=k*B,i=m.r.int(3,9),j=m.r.int(2,6),W=L*i,H=(L+B)*j,tiles=(k+1)*i*j;
  return m.ask({ask:'How many tiles are needed to cover the floor?',answer:tiles,
   context:[`Identical rectangular tiles are laid in the pattern shown. Each tile is ${L} cm long.`,`The pattern is repeated to cover a rectangular floor ${num(W)} cm by ${num(H)} cm exactly. The ${num(W)} cm side runs the same way as the tile lying across the top. No tile is cut.`],
   picture:figure(`One block of the pattern: ${k} tiles standing side by side, with one tile lying flat across the top of them. The flat tile is exactly as long as the ${k} tiles are wide. A tile is ${L} centimetres long.`,[
    ...Array.from({length:k},(_,n)=>poly(rect(n*B,0,B,L),n%2?'a':'none')),poly(rect(0,L,L,B),'shade'),side([0,L+B],[L,L+B],`${L} cm`,false)]),
   clue:'Use the picture to find the breadth of one tile, then count whole blocks.',start:`${k} tile breadths are as long as one tile, ${L} cm.`,
   steps:[['Find the breadth of one tile.',`${L} ÷ ${k} = ${B} cm`],['One block of the pattern is as wide as a tile is long, and its height is one length and one breadth.',`${L} cm by ${L+B} cm`],['Count the blocks on the floor.',`(${num(W)} ÷ ${L}) × (${num(H)} ÷ ${L+B}) = ${i*j}`],[`Each block has ${k+1} tiles.`,`${i*j} × ${k+1} = ${tiles}`]],
   slips:[{value:i*j,slip:'the blocks were counted',say:`That is the number of blocks. Each block has ${k+1} tiles.`},{value:k*i*j,slip:'the flat tile was left out',say:'Count the tile lying across the top too.'}]});}
 const s=m.r.int(4,9),a=m.r.int(4,9),b=m.r.int(3,7),x=m.r.int(1,s-1),y=m.r.int(1,s-1),W=a*s+x,H=b*s+y,n=a*b;
 return m.ask({ask:'What is the greatest number of squares that can be cut out?',answer:n,
  context:[`A rectangular sheet of card is ${W} cm long and ${H} cm wide.`,`Squares of side ${s} cm are cut from it.`],
  clue:'Count the squares that fit along each side. A part of a square cannot be used.',start:`See how many whole ${s} cm lengths fit into ${W} cm.`,
  steps:[['Count the squares along the length.',`${W} ÷ ${s} = ${a} remainder ${x}`],['Count the squares along the width.',`${H} ÷ ${s} = ${b} remainder ${y}`],['Multiply.',`${a} × ${b} = ${n}`]],
  slips:[{value:Math.floor(W*H/(s*s)),slip:'the areas were divided',say:'The leftover strips cannot be joined to make squares. Count along each side.'},{value:(a+1)*(b+1),slip:'part squares were counted',say:'Count only whole squares.'}]});
}

const PATTERNS:Pattern[]=[
 {id:'p6-shapes2-semicircle-in-rectangle',family:'area-perimeter:F012',from:[16806,103241],title:'Semicircles that fit in a rectangle',objective:'Find the radius of a semicircle from the rectangle around it, then find its area.',skillIds:['P6.S.CIRCLE.02'],make:semicircleInRectangle},
 {id:'p6-shapes2-equal-area-point',family:'area-perimeter:F020',from:[58020,11422],title:'Pick a point to keep a triangle’s area',objective:'Keep the base and the height the same to make a triangle of equal area.',skillIds:['P5.S.AREA.01','P5.S.AREA.02'],make:equalAreaPoint},
 {id:'p6-shapes2-triangle-from-neighbour',family:'area-perimeter:F050',from:[47869,46115],title:'Triangle joined to a square or semicircle',objective:'Use a shape next to a triangle to find its base and height.',skillIds:['P5.S.AREA.02','P6.S.VOL.03'],make:triangleFromNeighbour},
 {id:'p6-shapes2-grid-quadrilateral',family:'area-perimeter:F031',from:[81328],title:'Area of a shape on a scaled grid',objective:'Split a shape on a grid into triangles and use the size of one square.',skillIds:['P5.S.AREA.03'],make:gridQuadrilateral},
 {id:'p6-shapes2-grid-figures',family:'area-perimeter:F031',from:[81328,17092],title:'Compare areas of figures on a grid',objective:'Count whole and part squares to compare the areas of figures.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:gridFigures},
 {id:'p6-shapes2-circle-and-square',family:'area-perimeter:F016',from:[46109,9931],title:'A circle that fits in a square',objective:'Use a square to find the diameter of the circle inside it.',skillIds:['P6.S.CIRCLE.01','P6.S.VOL.03'],make:circleAndSquare},
 {id:'p6-shapes2-triangle-from-perimeter',family:'area-perimeter:F005',from:[3348,12148],title:'Triangle area from a perimeter',objective:'Use a perimeter to find a missing side, then find the area of a triangle.',skillIds:['P5.S.AREA.02','P6.S.VOL.03'],make:triangleFromPerimeter},
 {id:'p6-shapes2-semicircle-combinations',family:'area-perimeter:F014',from:[7252,55877],title:'Shaded areas with several semicircles',objective:'Add and subtract circle and semicircle areas to find a shaded part.',skillIds:['P6.S.CIRCLE.03'],make:semicircleCombinations},
 {id:'p6-shapes2-shared-edges',family:'area-perimeter:F010',from:[4309,12158],title:'Perimeter when shapes share sides',objective:'Work out which sides stay on the outside when shapes are joined.',skillIds:['P4.S.AREA.02'],make:sharedEdges},
 {id:'p6-shapes2-whole-number-sides',family:'area-perimeter:F049',from:[46098,60249],title:'Shapes with whole-number sides',objective:'List the possible whole-number sides of a square or rectangle.',skillIds:['P4.S.AREA.01'],make:wholeNumberShapes},
 {id:'p6-shapes2-shaded-polygons',family:'area-perimeter:F045',from:[34765,60281],title:'Shaded areas made with triangles',objective:'Use triangle areas to find the shaded part of a square or rectangle.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:shadedPolygons},
 {id:'p6-shapes2-area-difference',family:'area-perimeter:F028',from:[16806,66497],title:'Difference between two shaded areas',objective:'Compare two parts by comparing the whole shapes that share an overlap.',skillIds:['P6.S.CIRCLE.03'],make:areaDifference},
 {id:'p6-shapes2-length-from-area',family:'area-perimeter:F033',from:[19567,65482],title:'Find a length from an area',objective:'Work backwards from the area of a triangle or trapezium to a length.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:missingLength},
 {id:'p6-shapes2-tiles-and-squares',family:'area-perimeter:F036',from:[26532,64450],title:'How many tiles or squares fit?',objective:'Count the whole tiles or squares that fit along each side.',skillIds:['P4.S.AREA.01'],make:packing},
];
export default define(6,PATTERNS);
