import {define,type Maker,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {num,plain} from '../core/kit';

/** Area and perimeter: triangles, tiles, circles, borders, grids and cubes. */
const fix=(n:number)=>Number(n.toFixed(6));
const at=(p:Pt,t:string,dx=0,dy=0):FigureItem=>({k:'text',at:p,t,dx,dy});
/** A length written below (or beside) the edge from a to b, with a measuring line. */
const len=(a:Pt,b:Pt,n:number,flip=true):FigureItem=>({k:'side',a,b,t:`${plain(n)} cm`,flip,bar:true});
const shade=(p:Pt[]):FigureItem=>({k:'poly',p,fill:'shade'});
const open=(p:Pt[]):FigureItem=>({k:'poly',p,fill:'none'});

const triangle=(m:Maker)=>{
 const v=m.variant(4);
 let items:FigureItem[],context:string[],label:string,base:number,height:number,start:string,first:[string,string],ask='Find the area of the shaded triangle.',wrongBase:number;
 if(v===0){
  base=m.r.int(3,9);height=m.r.int(3,7);const x=m.r.int(1,base+1),W=base+2,H=height+2;
  items=[shade([[1,1],[1+base,1],[x,1+height]]),
   ...Array.from({length:W+1},(_,i):FigureItem=>({k:'line',p:[[i,0],[i,H]],thin:true})),...Array.from({length:H+1},(_,i):FigureItem=>({k:'line',p:[[0,i],[W,i]],thin:true}))];
  context=['The figure shows a shaded triangle on a grid. Each small square has a side of 1 cm.'];
  label=`A triangle on a 1 cm grid. Its flat bottom side is ${base} squares long. The top corner is ${height} squares above that side.`;
  start='Count squares along the flat side. Then count squares straight up to the top corner.';
  first=['Count the base and the height on the grid.',`Base = ${base} cm, height = ${height} cm`];wrongBase=W;
 }else if(v===1){
  const n=m.r.pick([3,4]),k=m.r.int(3,8);height=m.r.int(4,14);base=k;const names=n===3?'ABCD':'ABCDE',top=n===3?'E':'F',D=names[n],full=n*k;
  const pts:Pt[]=Array.from({length:n+1},(_,i)=>[i*k,0]),E:Pt=[0,height];
  items=[shade([pts[1],pts[2],E]),open([pts[0],pts[n],E]),...pts.map((p,i)=>at(p,names[i],0,-14)),at(E,top,-12,6),{k:'angle',at:pts[0],a:pts[n],b:E,right:true},
   len([0,-height*0.22],[full,-height*0.22],full),len(pts[0],E,height,false)];
  const equal=Array.from({length:n},(_,i)=>names[i]+names[i+1]).join(' = ');
  context=[`A${D}${top} is a triangle with a right angle at A. A${D} = ${full} cm and A${top} = ${height} cm.`,`${equal}.`];
  label=`Right-angled triangle A${D}${top}. The base A${D} is ${full} cm and is split into ${n} equal parts. The height A${top} is ${height} cm. Triangle ${top}BC is shaded.`;
  ask=`Find the area of triangle ${top}BC.`;start=`Find BC first. It is one of ${n} equal parts of ${full} cm.`;
  first=[`Find the base BC. The height of the triangle is A${top}.`,`${full} ÷ ${n} = ${k} cm`];wrongBase=full;
 }else if(v===2){
  const L=m.r.int(10,24),W=m.r.int(5,L-3),x=m.r.int(3,L-4);base=L-x;height=W;
  items=[shade([[x,W],[L,W],[L,0]]),open(rect(0,0,L,W)),at([0,W],'A',-10,8),at([L,W],'B',10,8),at([L,0],'C',10,-10),at([0,0],'D',-10,-10),at([x,W],'E',0,12),
   len([0,0],[L,0],L),len([0,0],[0,W],W,false),{k:'side',a:[0,W],b:[x,W],t:`${x} cm`,flip:true}];
  context=[`ABCD is a rectangle. AB = ${L} cm and AD = ${W} cm.`,`E is a point on AB with AE = ${x} cm.`];
  label=`Rectangle ABCD, ${L} cm long and ${W} cm wide. E is on the top side AB, ${x} cm from A. Triangle EBC is shaded.`;
  ask='Find the area of triangle EBC.';start=`EB is the part of AB that is left after taking away ${x} cm.`;
  first=['Find the base EB.',`${L} − ${x} = ${base} cm`];wrongBase=L;
 }else{
  const a=m.r.int(4,14),b=m.until(()=>m.r.int(3,12),x=>x!==a);base=a+b;height=a;
  items=[shade([[0,a],[0,0],[a+b,0]]),open(rect(0,0,a,a)),open(rect(a,0,b,b)),at([0,a],'A',-10,8),at([0,0],'B',-10,-10),at([a,0],'C',0,-14),at([a,a],'D',9,9),at([a+b,0],'E',10,-10),at([a+b,b],'F',10,8),at([a,b],'G',-10,b>a?8:-10),
   len([0,a],[a,a],a,false),len([a,b],[a+b,b],b,false)];
  context=[`ABCD is a square of side ${a} cm. CEFG is a square of side ${b} cm.`,'BCE is a straight line.'];
  label=`Two squares side by side on a straight line BCE: ABCD of side ${a} cm and CEFG of side ${b} cm. Triangle ABE is shaded.`;
  ask='Find the area of triangle ABE.';start=`The base BE is made of a side from each square. The height is AB.`;
  first=['Find the base BE. The height AB is a side of the first square.',`${a} + ${b} = ${base} cm`];wrongBase=b;
 }
 const area=base*height/2;
 return m.ask({ask,context,picture:figure(label,items),answer:area,unit:'cm²',
  clue:'The area of a triangle is half of base × height. The height meets the base line at a right angle.',start,
  steps:[first,['Multiply the base by the height.',`${base} × ${height} = ${base*height}`],['Take half of the product.',`${base*height} ÷ 2 = ${plain(area)} cm²`]],
  slips:[{value:base*height,slip:'did not halve',say:'Base × height gives a whole rectangle. A triangle is half of it, so divide by 2.'},{value:wrongBase*height/2,slip:'used the wrong base',say:'Check which length is the base of this triangle. Trace its three sides first.'}]});
};

const tiles=(m:Maker)=>{
 const v=m.variant(3);
 if(v<2){
  const k=m.r.int(2,5),w=m.r.int(2,9),L=k*w,tile=2*(L+w),whole=2*(L+L+w);
  const items:FigureItem[]=[...Array.from({length:k},(_,i)=>open(rect(i*w,0,w,L))),open(rect(0,L,L,w))];
  const picture=figure(`A rectangle made of ${k+1} identical small rectangles. ${k} stand upright side by side. One lies flat across the top of them, as long as all ${k} widths together.`,items);
  const context=[`The figure is a large rectangle made of ${k+1} identical small rectangles.`];
  const look=`Look at the top small rectangle. Its length is as long as ${k} short sides.`;
  const unit:[string,string]=[`The length of a small rectangle equals ${k} breadths. Count its perimeter in breadths.`,`2 × (${k} + 1) = ${2*k+2} units`];
  const wholeUnits:[string,string]=['The large rectangle is one length wide, and one length plus one breadth tall.',`2 × (${k} + ${k+1}) = ${4*k+2} units`];
  const clue='Use the breadth of a small rectangle as 1 unit. Then write every length in units.';
  return v===0?m.ask({ask:'Find the perimeter of the large rectangle.',context:[...context,`The perimeter of each small rectangle is ${tile} cm.`],picture,answer:whole,unit:'cm',clue,start:look,
   steps:[unit,['Find 1 unit.',`${tile} ÷ ${2*k+2} = ${w} cm`],wholeUnits,['Find the perimeter of the large rectangle.',`${4*k+2} × ${w} = ${whole} cm`]],
   slips:[{value:(k+1)*tile,slip:'added all the small perimeters',say:'Sides inside the figure are not part of the outline. Count only the outside edge.'},{value:2*(L+L),slip:'forgot the breadth on top',say:'The height is one length and one breadth. Add both before you double.'}]})
  :m.ask({ask:'Find the length of each small rectangle.',context:[...context,`The perimeter of the large rectangle is ${whole} cm.`],picture,answer:L,unit:'cm',clue,start:look,
   steps:[wholeUnits,['Find 1 unit, which is the breadth.',`${whole} ÷ ${4*k+2} = ${w} cm`],[`The length is ${k} units.`,`${k} × ${w} = ${L} cm`]],
   slips:[{value:w,slip:'gave the breadth',say:'That is the short side. The question asks for the long side.'},{value:whole/4,slip:'treated the figure as a square',say:'The large rectangle is taller than it is wide. Compare its sides using the small rectangles.'}]});
 }
 const k=m.r.int(2,5),s=m.r.int(2,9),big=k*s,P=2*(big+s+big);
 return m.ask({ask:'Find the perimeter of the large rectangle.',context:[`The figure is a rectangle made of one large square and ${k} identical small squares.`,`Each small square has a side of ${s} cm.`],
  picture:figure(`A large square with a column of ${k} identical small squares beside it. The column is as tall as the large square. Each small square has side ${s} cm.`,[open(rect(0,0,big,big)),...Array.from({length:k},(_,i)=>open(rect(big,i*s,s,s))),len([big,0],[big+s,0],s)]),
  answer:P,unit:'cm',clue:'Equal squares give equal lengths. Use them to find the sides you are not told.',start:`The side of the large square is as long as ${k} small sides.`,
  steps:[['Find the side of the large square.',`${k} × ${s} = ${big} cm`],['Find the length of the large rectangle.',`${big} + ${s} = ${big+s} cm`],['Add the length and breadth, then double.',`(${big+s} + ${big}) × 2 = ${P} cm`]],
  slips:[{value:P/2,slip:'added only two sides',say:'A rectangle has two lengths and two breadths. Double your sum.'},{value:4*big+4*k*s,slip:'added the perimeter of every square',say:'Sides inside the figure are not on the outline. Count only the outside edge.'}]});
};

const curvedEdge=(m:Maker)=>{
 const v=m.variant(3);
 if(v===0){
  const r=2*m.r.int(3,15),arc=fix(1.57*r),P=fix(arc+3*r),h=r*Math.sqrt(3)/2;
  return m.ask({ask:'Find the perimeter of the figure. Take π = 3.14.',context:[`The figure is made of quarter circle OAB with centre O and equilateral triangle OCA.`,`OA = ${r} cm.`],
   picture:figure(`Quarter circle OAB of radius ${r} cm joined along OA to equilateral triangle OCA, which lies below it.`,[
    {k:'outline',start:[0,0],to:[{p:[r/2,-h]},{p:[r,0]},{p:[0,r],r},{p:[0,0]}],fill:'a'},{k:'line',p:[[0,0],[r,0]],dash:true},at([0,0],'O',-12,0),at([r,0],'A',12,-4),at([0,r],'B',-10,8),at([r/2,-h],'C',0,-14),len([0,0],[r,0],r,false)]),
   answer:P,unit:'cm',clue:'Walk round the outside edge only. A line inside the figure is not counted.',start:`The outline has one curve and three straight sides. Each straight side is ${r} cm.`,
   steps:[['Find the curved edge, a quarter of a circle.',`1/4 × 2 × 3.14 × ${r} = ${plain(arc)} cm`],['Add the straight edges OB, OC and CA.',`3 × ${r} = ${3*r} cm`],['Add the curved and straight edges.',`${plain(arc)} + ${3*r} = ${plain(P)} cm`]],
   slips:[{value:fix(arc+4*r),slip:'counted the inside line',say:'OA is inside the figure. Leave it out of the perimeter.'},{value:fix(arc+2*r),slip:'missed one straight side',say:'Trace the outline with your finger. There are three straight sides.'}]});
 }
 if(v===1){
  const r=2*m.r.int(2,15),arc=fix(4.71*r),P=fix(arc+2*r);
  return m.ask({ask:'Find the perimeter of the figure. Take π = 3.14.',context:[`The figure is made of a three-quarter circle with centre O and a square OACB.`,`The radius of the circle is ${r} cm.`],
   picture:figure(`A three-quarter circle of radius ${r} cm with square OACB filling the missing quarter.`,[
    {k:'outline',start:[0,r],to:[{p:[r,0],r,large:true},{p:[r,r]},{p:[0,r]}],fill:'a'},{k:'line',p:[[0,r],[0,0],[r,0]],dash:true},at([0,0],'O',-9,-9),at([r,0],'A',12,-6),at([0,r],'B',-10,10),at([r,r],'C',10,8),len([0,0],[r,0],r)]),
   answer:P,unit:'cm',clue:'Walk round the outside edge only. A line inside the figure is not counted.',start:`The outline is a three-quarter circle and two sides of the square.`,
   steps:[['Find the curved edge.',`3/4 × 2 × 3.14 × ${r} = ${plain(arc)} cm`],['Add the two outside sides of the square, AC and CB.',`2 × ${r} = ${2*r} cm`],['Add the curved and straight edges.',`${plain(arc)} + ${2*r} = ${plain(P)} cm`]],
   slips:[{value:fix(arc+4*r),slip:'counted all four sides of the square',say:'OA and OB are inside the figure. Only AC and CB are on the outline.'},{value:fix(6.28*r+2*r),slip:'used the whole circle',say:'Only three quarters of the circle is on the outline. Multiply by 3/4.'}]});
 }
 const r=2*m.r.int(2,8),L=r+m.r.int(4,16),W=r+m.r.int(2,8),arc=fix(1.57*r),straight=L+W+(L-r)+(W-r),P=fix(arc+straight);
 return m.ask({ask:'Find the perimeter of the shaded part. Take π = 3.14.',context:[`A quarter circle of radius ${r} cm is cut from one corner of a rectangle.`,`The rectangle is ${L} cm long and ${W} cm wide. The shaded part is left.`],
  picture:figure(`A rectangle ${L} cm by ${W} cm with a quarter circle of radius ${r} cm cut from its bottom right corner.`,[
   {k:'outline',start:[0,0],to:[{p:[L-r,0]},{p:[L,r],r,cw:true},{p:[L,W]},{p:[0,W]},{p:[0,0]}],fill:'shade'},{k:'line',p:[[L-r,0],[L,0],[L,r]],dash:true},
   len([0,W],[L,W],L,false),len([0,0],[0,W],W,false),len([L-r,0],[L,0],r)]),
  answer:P,unit:'cm',clue:'The cut takes away two straight pieces and puts a curve in their place.',start:`Two sides of the rectangle are still whole. The other two are ${r} cm shorter.`,
  steps:[['Find the curved edge.',`1/4 × 2 × 3.14 × ${r} = ${plain(arc)} cm`],['Add the four straight edges.',`${L} + ${W} + ${L-r} + ${W-r} = ${straight} cm`],['Add the curved and straight edges.',`${plain(arc)} + ${straight} = ${plain(P)} cm`]],
  slips:[{value:fix(arc+2*(L+W)),slip:'kept the full sides',say:'Part of two sides was cut away. Shorten them by the radius first.'},{value:2*(L+W),slip:'used the rectangle only',say:'The cut corner now has a curved edge. Find its length and use it.'}]});
};

const equalPieces=(m:Maker)=>{
 const v=m.variant(4),clue='Equal pieces have equal areas. Find how many equal pieces there are.';
 if(v===0){
  const n=m.r.int(3,6),k=m.r.int(1,n-1),u=m.r.int(2,6),h=2*m.r.int(2,8),base=n*u,whole=base*h/2,part=whole/n*k,x=m.r.int(0,base);
  return m.ask({ask:'Find the area of the shaded part.',context:[`The base of the triangle is ${base} cm and its height is ${h} cm.`,`The base is divided into ${n} equal parts.`],
   picture:figure(`A triangle with base ${base} cm and height ${h} cm, cut into ${n} smaller triangles by lines from the top corner to equally spaced points on the base. ${k} of the ${n} are shaded.`,[
    ...Array.from({length:n},(_,i):FigureItem=>({k:'poly',p:[[x,h],[i*u,0],[(i+1)*u,0]],fill:i<k?'shade':'none'})),len([0,0],[base,0],base)]),
   answer:part,unit:'cm²',clue,start:'All the small triangles have equal bases and the same height.',
   steps:[['Find the area of the whole triangle.',`${base} × ${h} ÷ 2 = ${whole} cm²`],[`The ${n} small triangles have equal areas.`,`${whole} ÷ ${n} = ${plain(whole/n)} cm²`],[`Count the shaded ones: ${k}.`,`${plain(whole/n)} × ${k} = ${plain(part)} cm²`]],
   slips:[{value:whole,slip:'found the whole triangle',say:'Only some of the small triangles are shaded. Share the area out first.'},{value:part*2,slip:'did not halve',say:'A triangle is half of base × height. Divide by 2.'}]});
 }
 if(v===1){
  const cols=m.r.int(2,5),rows=m.until(()=>m.r.int(2,5),x=>x!==cols),g=cols*rows,side=m.r.pick([1,2,3].map(i=>i*cols*rows).filter(s=>s>=8&&s<=60).concat([cols*rows*2])),k=m.r.int(1,Math.min(5,g-1));
  const cells=m.r.shuffle(Array.from({length:g},(_,i)=>i)),w=side/cols,h=side/rows,one=w*h;
  return m.ask({ask:'Find the area of the shaded part.',context:[`A square of side ${side} cm is divided into ${g} identical rectangles.`],
   picture:figure(`A square of side ${side} cm divided into ${cols} equal columns and ${rows} equal rows. ${k} of the ${g} small rectangles are shaded.`,[
    ...cells.map((c,i):FigureItem=>({k:'poly',p:rect((c%cols)*w,Math.floor(c/cols)*h,w,h),fill:i<k?'shade':'none'})),len([0,0],[side,0],side)]),
   answer:one*k,unit:'cm²',clue,start:`Find the area of the square, then share it among ${g} pieces.`,
   steps:[['Find the area of the square.',`${side} × ${side} = ${num(side*side)} cm²`],['Find the area of one rectangle.',`${num(side*side)} ÷ ${g} = ${plain(one)} cm²`],[`Count the shaded rectangles: ${k}.`,`${plain(one)} × ${k} = ${plain(one*k)} cm²`]],
   slips:[{value:one,slip:'found one piece only',say:'Count how many pieces are shaded and multiply.'},{value:one*(g-k),slip:'found the unshaded part',say:'Check which pieces are shaded.'}]});
 }
 if(v===2){
  const g=m.r.int(3,5),u=m.r.int(2,6),k=m.r.int(3,g*g-3),cells=m.r.shuffle(Array.from({length:g*g},(_,i)=>i)),A=k*u*u,whole=g*g*u*u;
  return m.ask({ask:'Find the area of the large square.',context:['The large square is divided into identical small squares.',`The total shaded area is ${A} cm².`],
   picture:figure(`A large square divided into ${g} rows of ${g} identical small squares. ${k} small squares are shaded.`,cells.map((c,i):FigureItem=>({k:'poly',p:rect(c%g,Math.floor(c/g),1,1),fill:i<k?'shade':'none'}))),
   answer:whole,unit:'cm²',clue,start:'Count the shaded squares. They share the shaded area equally.',
   steps:[[`Count the shaded squares: ${k}. Find the area of one.`,`${A} ÷ ${k} = ${u*u} cm²`],['Count all the small squares.',`${g} × ${g} = ${g*g}`],['Find the area of the large square.',`${g*g} × ${u*u} = ${whole} cm²`]],
   slips:[{value:whole-A,slip:'found the unshaded area',say:'The question asks for the whole square, shaded and unshaded.'},{value:A*g*g,slip:'multiplied the whole shaded area',say:'First find the area of one small square.'}]});
 }
 const n=m.r.int(2,4),u=m.r.int(2,8),side=n*u,count=2*n*n,one=u*u/2;
 const items:FigureItem[]=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=i*u,y=j*u;items.push({k:'poly',p:[[x,y],[x+u,y],[x+u,y+u]],fill:(i+j)%2?'none':'shade'},{k:'poly',p:[[x,y],[x+u,y+u],[x,y+u]],fill:'none'});}
 return m.ask({ask:'Find the area of one triangle.',context:[`A square of side ${side} cm is divided into identical triangles, as shown.`],
  picture:figure(`A square of side ${side} cm divided into ${n} rows of ${n} small squares. A diagonal cuts each small square into two identical triangles.`,[...items,len([0,0],[side,0],side)]),
  answer:one,unit:'cm²',clue,start:'Count the small squares first. Each one holds two triangles.',
  steps:[['Find the area of the large square.',`${side} × ${side} = ${side*side} cm²`],['Count the triangles.',`${n} × ${n} × 2 = ${count}`],['Share the area equally.',`${side*side} ÷ ${count} = ${plain(one)} cm²`]],
  slips:[{value:u*u,slip:'counted squares, not triangles',say:'Each small square is cut into two triangles. Halve your answer.'},{value:side*side/n,slip:'used too few pieces',say:'Count every triangle in the whole square.'}]});
};

const fromArea=(m:Maker)=>{
 const v=m.variant(3);
 if(v<2){
  const k=m.r.int(2,6),b=m.r.int(3,12),A=k*b*b,L=k*b,P=2*(L+b);
  const context=[`The length of a rectangle is ${k} times its breadth.`,`The area of the rectangle is ${num(A)} cm².`];
  const picture=figure(`A rectangle cut into ${k} equal squares in a row, showing that its length is ${k} times its breadth.`,Array.from({length:k},(_,i)=>open(rect(i,0,1,1))));
  const s1:[string,string]=[`Cut the rectangle into ${k} equal squares. Find the area of one.`,`${num(A)} ÷ ${k} = ${b*b} cm²`],s2:[string,string]=['The side of one square is the breadth.',`${b} × ${b} = ${b*b}, so breadth = ${b} cm`];
  const clue='Cut the rectangle into equal squares, each as wide as the breadth.',start=`The rectangle holds ${k} equal squares. Share ${num(A)} cm² among them.`;
  return v===0?m.ask({ask:'Find the perimeter of the rectangle.',context,picture,answer:P,unit:'cm',clue,start,
   steps:[s1,s2,['Find the length.',`${k} × ${b} = ${L} cm`],['Find the perimeter.',`(${L} + ${b}) × 2 = ${P} cm`]],
   slips:[{value:L+b,slip:'added only two sides',say:'A rectangle has four sides. Double your sum.'},{value:4*b,slip:'found the perimeter of one square',say:'Go round the whole rectangle, not one small square.'}]})
  :m.ask({ask:'Find the breadth of the rectangle.',context,picture,answer:b,unit:'cm',clue,start,steps:[s1,s2],
   slips:[{value:b*b,slip:'stopped at the area of one square',say:'That is an area. Which number times itself gives it?'},{value:L,slip:'gave the length',say:'The breadth is the shorter side.'}]});
 }
 const r=m.r.int(2,15),A=2*r*r,half=fix(1.57*r*r);
 return m.ask({ask:'Find the area of the semicircle. Take π = 3.14.',context:['A semicircle fits exactly inside a rectangle, as shown.',`The area of the rectangle is ${A} cm².`],
  picture:figure('A semicircle inside a rectangle. Its diameter is the bottom side and its curve touches the top side.',[open(rect(-r,0,2*r,r)),{k:'sector',c:[0,0],r,from:0,to:180,fill:'shade'},{k:'line',p:[[0,0],[0,r]],dash:true},{k:'dot',at:[0,0]},at([0,0],'O',0,-14)]),
  answer:half,unit:'cm²',clue:'Compare both sides of the rectangle with the radius of the semicircle.',start:'The rectangle is one radius tall and two radii long. It is made of two equal squares.',
  steps:[['Each half of the rectangle is a square with side equal to the radius.',`${A} ÷ 2 = ${r*r} cm²`],['So radius × radius is this area.',`${r} × ${r} = ${r*r}`],['Find the area of the semicircle.',`1/2 × 3.14 × ${r*r} = ${plain(half)} cm²`]],
  slips:[{value:fix(3.14*r*r),slip:'found a whole circle',say:'A semicircle is half a circle. Divide by 2.'},{value:fix(1.57*A),slip:'used the whole rectangle as radius × radius',say:'The rectangle is two squares of the radius. Halve its area first.'}]});
};

const border=(m:Maker)=>{
 const v=m.variant(4),clue='Find the outer and inner measurements. Then take one area from another if you need to.';
 if(v<3){
  const w=v===1?m.r.int(2,5):m.r.pick([0.5,1,1.5,2]),W=v===1?m.r.int(14,22):m.r.int(7,16),L=W+m.r.int(3,12),both=v<2,il=fix(L-(both?2:1)*w),ib=fix(W-(both?2:1)*w),inner=fix(il*ib),unit=v===1?'cm':'m';
  const items:FigureItem[]=v===1?[shade(rect(0,0,L,W)),{k:'poly',p:rect(w,w,il,ib),fill:'paper'}]:[open(rect(0,0,L,W)),shade(rect(both?w:0,both?w:0,il,ib))];
  const side=(a:Pt,b:Pt,n:number,flip:boolean):FigureItem=>({k:'side',a,b,t:`${plain(n)} ${unit}`,flip,bar:true});
  items.push(side([0,0],[L,0],L,true),side([0,0],[0,W],W,false),{k:'text',at:[L/2,W+0.9],t:v===1?`border ${w} cm wide`:`path ${plain(w)} m wide`});
  const two=both?`2 × ${plain(w)}`:plain(w);
  const context=v===0?[`A rectangular garden is ${L} m long and ${W} m wide.`,`A path ${plain(w)} m wide runs all round inside it. The rest is grass (shaded).`]
   :v===1?[`A rectangular card is ${L} cm long and ${W} cm wide.`,`It has a shaded border ${w} cm wide all round.`]
   :[`A rectangular garden is ${L} m long and ${W} m wide.`,`A path ${plain(w)} m wide runs along the top side and the right side. The rest is grass (shaded).`];
  const whole=L*W,answer=v===1?fix(whole-inner):inner;
  return m.ask({ask:v===1?'Find the area of the border.':'Find the area of the grass.',context,
   picture:figure(`A rectangle ${L} ${unit} by ${W} ${unit} with a ${v===1?'shaded border':'path'} ${plain(w)} ${unit} wide ${both?'on all four sides':'along the top and right sides'}.`,items),
   answer,unit:unit+'²',clue,start:both?`The ${v===1?'border':'path'} takes ${plain(w)} ${unit} off both ends of each side.`:`The path takes ${plain(w)} m off only one end of each side.`,
   steps:[[`Find the ${v===1?'inner length':'length of the grass'}.`,`${L} − ${two} = ${plain(il)} ${unit}`],[`Find the ${v===1?'inner breadth':'breadth of the grass'}.`,`${W} − ${two} = ${plain(ib)} ${unit}`],[v===1?'Find the inner area.':'Multiply to find the grass area.',`${plain(il)} × ${plain(ib)} = ${plain(inner)} ${unit}²`],
    ...(v===1?[['Take the inner area from the whole card.',`${whole} − ${plain(inner)} = ${plain(answer)} cm²`] as [string,string]]:[])],
   slips:[{value:v===1?inner:fix(whole-inner),slip:v===1?'found the inside':'found the path',say:v===1?'That is the unshaded middle. Take it from the whole card.':'That is the area of the path. The question asks for the grass.'},
    {value:v===1?fix(whole-(L-w)*(W-w)):fix((L-(both?w:2*w))*(W-(both?w:2*w))),slip:'took the width off the wrong number of times',say:both?'There is a strip at both ends of each side. Take the width off twice.':'There is a strip at only one end of each side. Take the width off once.'}]});
 }
 const w=2*m.r.int(1,4),a=m.r.int(5,14),s=a+2*w,r=w/2,circles=fix(4*3.14*r*r),frame=s*s-a*a,answer=fix(frame-circles);
 const c:Pt[]=[[r,r],[s-r,r],[r,s-r],[s-r,s-r]];
 return m.ask({ask:'Find the area of the shaded part. Take π = 3.14.',context:[`A square tile of side ${s} cm has a white square in the middle. The area of the white square is ${a*a} cm².`,'The border is the same width all round. Four identical white circles just fit in its corners.'],
  picture:figure(`A square of side ${s} cm with a white square of area ${a*a} cm² in the middle. Four identical circles in the corners of the border are as wide as the border. The rest of the border is shaded.`,[
   shade(rect(0,0,s,s)),{k:'poly',p:rect(w,w,a,a),fill:'paper'},...c.map((p):FigureItem=>({k:'circle',c:p,r,fill:'paper'})),len([0,0],[s,0],s)]),
  answer,unit:'cm²',clue:'Find the side of the middle square first. It tells you how wide the border is.',start:`Which number times itself gives ${a*a}? Then compare it with ${s} cm.`,
  steps:[['Find the side of the white square.',`${a} × ${a} = ${a*a}, so side = ${a} cm`],['Find the width of the border, which is also the diameter of a circle.',`(${s} − ${a}) ÷ 2 = ${w} cm`],['Find the area of the border.',`${s*s} − ${a*a} = ${frame} cm²`],['Find the area of the four circles.',`4 × 3.14 × ${r} × ${r} = ${plain(circles)} cm²`],['Take the circles from the border.',`${frame} − ${plain(circles)} = ${plain(answer)} cm²`]],
  slips:[{value:frame,slip:'left the circles in',say:'The circles are white. Take their areas away from the border.'},{value:fix(frame-4*3.14*w*w),slip:'used the diameter as the radius',say:'The border width is the diameter. Halve it to get the radius.'}]});
};

const comparePerimeters=(m:Maker)=>{
 const v=m.variant(4),clue='Find one perimeter first. Then use the way the two perimeters are related.';
 if(v===0){
  const t=m.r.pick([2,3]),s=m.r.int(4,15),P=4*t*s,[a,b,c]=m.until(()=>{const a=m.r.int(Math.ceil(P/4),Math.floor(P/2)),b=m.r.int(Math.ceil(P/4),Math.floor(P/2));return [a,b,P-a-b];},([a,b,c])=>c>2&&a+b>c&&a+c>b&&b+c>a);
  return m.ask({ask:'Find the length of one side of the square.',context:[`A triangle has sides of ${a} cm, ${b} cm and ${c} cm.`,`Its perimeter is ${t} times the perimeter of a square.`],answer:s,unit:'cm',clue,start:'Add the three sides of the triangle.',
   steps:[['Find the perimeter of the triangle.',`${a} + ${b} + ${c} = ${P} cm`],[`The square has a perimeter ${t} times as small.`,`${P} ÷ ${t} = ${4*s} cm`],['Divide by 4 to get one side.',`${4*s} ÷ 4 = ${s} cm`]],
   slips:[{value:4*s,slip:'gave the perimeter of the square',say:'That goes all round the square. Divide by 4 for one side.'},{value:P*t/4,slip:'multiplied instead of dividing',say:'The triangle has the longer perimeter, so the square’s perimeter is smaller.'}]});
 }
 if(v===1){
  const k=m.r.int(2,5),[b,e]=m.until(()=>{const b=m.r.int(2,15);return [b,2*(k+1)*b/3];},([,e])=>Number.isInteger(e)&&e<=60),P=3*e;
  return m.ask({ask:'Find the breadth of the rectangle.',context:[`An equilateral triangle and a rectangle have the same perimeter.`,`Each side of the triangle is ${e} cm. The length of the rectangle is ${k} times its breadth.`],answer:b,unit:'cm',clue,start:`Find the triangle's perimeter. Count the rectangle's perimeter in breadths.`,
   steps:[['Find the perimeter of the triangle.',`3 × ${e} = ${P} cm`],['Count the breadths round the rectangle.',`2 × (${k} + 1) = ${2*k+2} units`],['Find 1 unit.',`${P} ÷ ${2*k+2} = ${b} cm`]],
   slips:[{value:P/(k+1),slip:'counted only two sides',say:'The perimeter has two lengths and two breadths.'},{value:k*b,slip:'gave the length',say:'The question asks for the breadth, the shorter side.'}]});
 }
 if(v===2){
  const [p,q]=m.r.pick([[2,3],[3,5],[3,4],[4,7],[5,8],[2,5]]),j=m.r.int(1,4),u=4*j,D=(q-p)*u,big=q*j,area=big*big;
  return m.ask({ask:'Find the area of the larger square.',context:[`The perimeters of two squares are in the ratio ${p} : ${q}.`,`The difference between their perimeters is ${D} cm.`],answer:area,unit:'cm²',clue,start:`The difference stands for ${q-p} unit${q-p>1?'s':''} of perimeter.`,
   steps:[['Find 1 unit of perimeter.',`${D} ÷ ${q-p} = ${u} cm`],['Find the perimeter of the larger square.',`${q} × ${u} = ${q*u} cm`],['Find its side.',`${q*u} ÷ 4 = ${big} cm`],['Find its area.',`${big} × ${big} = ${area} cm²`]],
   slips:[{value:p*j*p*j,slip:'used the smaller square',say:'The question asks for the larger square.'},{value:q*u*q*u,slip:'squared the perimeter',say:'Divide the perimeter by 4 to get a side before you find the area.'}]});
 }
 const [a,b]=m.r.pick([[2,1],[3,1],[3,2],[5,3],[4,1],[5,1]]),t=m.r.pick([2,3]),[s,u]=m.until(()=>{const s=m.r.int(3,18);return [s,2*t*s/(a+b)];},([,u])=>Number.isInteger(u)),area=a*u*b*u;
 return m.ask({ask:'Find the area of the rectangle.',context:[`The area of a square is ${s*s} cm².`,`A rectangle has a perimeter ${t} times that of the square.`,`The length and breadth of the rectangle are in the ratio ${a} : ${b}.`],answer:area,unit:'cm²',clue,start:`Find the side of the square from its area of ${s*s} cm².`,
  steps:[['Find the side of the square.',`${s} × ${s} = ${s*s}, so side = ${s} cm`],['Find the perimeter of the rectangle.',`${t} × 4 × ${s} = ${4*t*s} cm`],['Length and breadth together are half of it.',`${4*t*s} ÷ 2 = ${2*t*s} cm`],['Find 1 unit.',`${2*t*s} ÷ ${a+b} = ${u} cm`],['Multiply the length by the breadth.',`${a*u} × ${b*u} = ${area} cm²`]],
  slips:[{value:area*4,slip:'did not halve the perimeter',say:'Length and breadth together make only half the perimeter.'},{value:t*s*s,slip:'multiplied the area',say:'The perimeter is multiplied, not the area. Find the sides of the rectangle.'}]});
};

const circleShading=(m:Maker)=>{
 const v=m.variant(3),ask='Find the area of the shaded part. Take π = 3.14.';
 if(v===0){
  const s=2*m.r.int(2,20),r=s/2,c=fix(3.14*r*r),answer=fix(s*s-c);
  return m.ask({ask,context:[`Two identical semicircles are drawn inside a square of side ${s} cm.`],
   picture:figure(`A square of side ${s} cm with two unshaded semicircles on its left and right sides. They meet at the centre. The rest is shaded.`,[shade(rect(0,0,s,s)),{k:'sector',c:[0,r],r,from:-90,to:90,fill:'paper'},{k:'sector',c:[s,r],r,from:90,to:270,fill:'paper'},len([0,0],[s,0],s)]),
   answer,unit:'cm²',clue:'Move the matching pieces together to make shapes you know.',start:'The two semicircles make one whole circle. What is its diameter?',
   steps:[['Find the area of the square.',`${s} × ${s} = ${num(s*s)} cm²`],['Two semicircles make one circle of this radius.',`${s} ÷ 2 = ${r} cm`],['Find the area of the circle.',`3.14 × ${r} × ${r} = ${plain(c)} cm²`],['Take the circle from the square.',`${num(s*s)} − ${plain(c)} = ${plain(answer)} cm²`]],
   slips:[{value:fix(s*s-c/2),slip:'took away one semicircle',say:'There are two semicircles. Take both away.'},{value:c,slip:'found the unshaded part',say:'Take the circle from the square to get the shaded part.'}]});
 }
 if(v===1){
  const n=m.r.int(2,4),r=m.r.int(2,10),d=2*r,L=n*d,all=L*d,c=fix(n*3.14*r*r),answer=fix(all-c);
  return m.ask({ask,context:[`${n} identical circles fit exactly in a row inside a rectangle.`,`The rectangle is ${L} cm long.`],
   picture:figure(`A rectangle ${L} cm long holding ${n} identical circles in a row. Each circle touches its neighbours and the top and bottom sides. The space outside the circles is shaded.`,[shade(rect(0,0,L,d)),...Array.from({length:n},(_,i):FigureItem=>({k:'circle',c:[r+i*d,r],r,fill:'paper'})),len([0,0],[L,0],L)]),
   answer,unit:'cm²',clue:'The circles tell you the width of the rectangle.',start:`${n} diameters fill the length of ${L} cm.`,
   steps:[['Find the diameter, which is also the breadth.',`${L} ÷ ${n} = ${d} cm`],['Find the area of the rectangle.',`${L} × ${d} = ${all} cm²`],[`Find the area of the ${n} circles.`,`${n} × 3.14 × ${r} × ${r} = ${plain(c)} cm²`],['Take the circles from the rectangle.',`${all} − ${plain(c)} = ${plain(answer)} cm²`]],
   slips:[{value:fix(all-3.14*r*r),slip:'took away one circle',say:'Take away every circle in the row.'},{value:c,slip:'found the circles',say:'The shaded part is outside the circles.'}]});
 }
 const s=m.r.int(4,30),q=fix(0.785*s*s),answer=fix(0.57*s*s);
 return m.ask({ask,context:[`Two quarter circles are drawn inside a square of side ${s} cm. Their centres are at opposite corners.`,'The part where they overlap is shaded.'],
  picture:figure(`A square of side ${s} cm with two quarter circles of radius ${s} cm centred at opposite corners. The leaf-shaped overlap is shaded.`,[open(rect(0,0,s,s)),{k:'outline',start:[0,0],to:[{p:[s,s],r:s,cw:true},{p:[0,0],r:s,cw:true}],fill:'shade'},len([0,0],[s,0],s)]),
  answer,unit:'cm²',clue:'Add the two quarter circles. The overlap is counted twice, so compare the total with the square.',start:`Each quarter circle has a radius of ${s} cm. Together they cover the square.`,
  steps:[['Find the area of one quarter circle.',`1/4 × 3.14 × ${s} × ${s} = ${plain(q)} cm²`],['Add the two quarter circles.',`2 × ${plain(q)} = ${plain(2*q)} cm²`],['The extra over the square is the overlap.',`${plain(2*q)} − ${s*s} = ${plain(answer)} cm²`]],
  slips:[{value:q,slip:'found one quarter circle',say:'The shaded part is smaller: it is where the two quarter circles overlap.'},{value:fix(s*s-q),slip:'found a corner outside one quarter circle',say:'Add both quarter circles, then take away the square.'}]});
};

const circleEdge=(m:Maker)=>{
 const v=m.variant(4);
 if(v===0){
  const r=m.r.int(3,30),d=2*r,arc=fix(1.57*d),P=fix(arc+d);
  return m.ask({ask:'Find the perimeter of the semicircle. Take π = 3.14.',context:[`A semicircle has a diameter of ${d} cm.`],
   picture:figure(`A semicircle with diameter ${d} cm.`,[{k:'sector',c:[0,0],r,from:0,to:180,fill:'a'},len([-r,0],[r,0],d)]),
   answer:P,unit:'cm',clue:'The perimeter goes all the way round, along the curve and the straight edge.',start:`The curve is half of a whole circle of diameter ${d} cm.`,
   steps:[['Find the curved edge.',`1/2 × 3.14 × ${d} = ${plain(arc)} cm`],['Add the diameter.',`${plain(arc)} + ${d} = ${plain(P)} cm`]],
   slips:[{value:arc,slip:'left out the straight edge',say:'Add the diameter to close the shape.'},{value:fix(3.14*d+d),slip:'used the whole circle',say:'Only half of the circle is there. Halve the circumference.'}]});
 }
 if(v===1){
  const n=m.r.int(3,60),diameter=m.r.pick([true,false]),C=fix((diameter?1:2)*3.14*n),other=fix((diameter?2:1)*3.14*n),word=diameter?'diameter':'radius';
  return m.ask({ask:'Find the circumference of the circle. Take π = 3.14.',context:[`A circle has a ${word} of ${n} cm.`],answer:C,unit:'cm',
   clue:'Circumference is π times the diameter. The diameter is twice the radius.',start:`Check the word first. ${n} cm is the ${word}.`,
   steps:diameter?[['The given length is the diameter, so multiply it by π.',`3.14 × ${n}`],['Work out the product.',`3.14 × ${n} = ${plain(C)} cm`]]:[['Double the radius to get the diameter.',`2 × ${n} = ${2*n} cm`],['Multiply the diameter by π.',`3.14 × ${2*n} = ${plain(C)} cm`]],
   slips:[{value:other,slip:'mixed up radius and diameter',say:diameter?'This is already the diameter. Do not double it.':'This is the radius. Double it before you multiply by π.'},{value:fix(3.14*n*n),slip:'found the area',say:'Circumference is the distance round the circle, not the space inside.'}]});
 }
 if(v===2){
  const r=m.r.int(5,40),P=fix(3.57*r);
  return m.ask({ask:'Find the radius of the quarter circle. Take π = 3.14.',context:[`The perimeter of a quarter circle is ${plain(P)} cm.`],
   picture:figure('A quarter circle. Its radius is not given.',[{k:'sector',c:[0,0],r:1,from:0,to:90,fill:'a'}]),
   answer:r,unit:'cm',clue:'Write the whole perimeter as a number of radius lengths.',start:'The curve is 1/4 × 2 × 3.14 = 1.57 radius lengths. There are also two straight radius edges.',
   steps:[['Write the curved edge in radius lengths.','1/4 × 2 × 3.14 = 1.57'],['Add the two straight radius edges.','1.57 + 2 = 3.57'],['Divide the perimeter by this number.',`${plain(P)} ÷ 3.57 = ${r} cm`]],
   slips:[{value:fix(P/1.57),slip:'left out the straight edges',say:'The perimeter includes two straight edges as well as the curve.'},{value:2*r,slip:'gave the diameter',say:'The question asks for the radius.'}]});
 }
 const r=m.r.int(2,25),d=2*r,arc=fix(4.71*r),P=fix(arc+d);
 return m.ask({ask:'Find the perimeter of the figure. Take π = 3.14.',context:[`A quarter is cut out of a circle of diameter ${d} cm. The figure shows what is left.`],
  picture:figure(`Three quarters of a circle of diameter ${d} cm. The missing quarter leaves two straight radius edges.`,[{k:'sector',c:[0,0],r,from:90,to:360,fill:'a'},{k:'dot',at:[0,0]}]),
  answer:P,unit:'cm',clue:'The cut leaves two straight edges, each as long as the radius.',start:`Halve the diameter of ${d} cm to get the radius.`,
  steps:[['Find the radius.',`${d} ÷ 2 = ${r} cm`],['Find three quarters of the circumference.',`3/4 × 3.14 × ${d} = ${plain(arc)} cm`],['Add the two radius edges.',`${plain(arc)} + ${r} + ${r} = ${plain(P)} cm`]],
  slips:[{value:arc,slip:'left out the straight edges',say:'Two radius edges are part of the outline. Add them.'},{value:fix(6.28*r),slip:'used the whole circle',say:'A quarter has been cut out. Use three quarters of the circumference and add two radii.'}]});
};

const polygonEdge=(m:Maker)=>{
 const v=m.variant(4);
 if(v===0){
  const s=m.r.int(4,48);
  return m.ask({ask:'Find the perimeter of the triangle.',context:[`An equilateral triangle has one side of ${s} cm.`],answer:3*s,unit:'cm',clue:'All three sides of an equilateral triangle are equal.',start:`Every side is ${s} cm long.`,
   steps:[['An equilateral triangle has three equal sides.',`${s} + ${s} + ${s}`],['Add them.',`3 × ${s} = ${3*s} cm`]],slips:[{value:4*s,slip:'used four sides',say:'A triangle has three sides.'},{value:2*s,slip:'used two sides',say:'Go all the way round. There are three sides.'}]});
 }
 if(v===1){
  const [a,c]=m.until(()=>[m.r.int(7,25),m.r.int(4,30)] as const,([a,c])=>c<2*a-2&&c!==a&&c>a/2),P=2*a+c,h=Math.sqrt(a*a-c*c/4);
  return m.ask({ask:'Find the length of BC.',context:[`ABC is an isosceles triangle with AB = AC.`,`Its perimeter is ${P} cm and AB = ${a} cm.`],
   picture:figure(`Isosceles triangle ABC with AB equal to AC. AB is ${a} cm.`,[open([[c/2,h],[0,0],[c,0]]),at([c/2,h],'A',0,14),at([0,0],'B',-12,-8),at([c,0],'C',12,-8),{k:'equal',a:[c/2,h],b:[0,0]},{k:'equal',a:[c/2,h],b:[c,0]},{k:'side',a:[0,0],b:[c/2,h],t:`${a} cm`}]),
   answer:c,unit:'cm',clue:'An isosceles triangle has two sides of equal length.',start:`AC is as long as AB, which is ${a} cm.`,
   steps:[['Add the two equal sides.',`${a} + ${a} = ${2*a} cm`],['Take them away from the perimeter.',`${P} − ${2*a} = ${c} cm`]],
   slips:[{value:P-a,slip:'took away only one side',say:'AC is equal to AB. Take both away.'},{value:P/3,slip:'made all sides equal',say:'Only two sides are equal here. BC can be different.'}]});
 }
 const s=m.r.int(4,45),context=v===2?[`A rhombus has one side of ${s} cm.`]:[`The perimeter of a rhombus is ${4*s} cm.`];
 return m.ask({ask:v===2?'Find the perimeter of the rhombus.':'Find the length of one side of the rhombus.',context,answer:v===2?4*s:s,unit:'cm',clue:'All four sides of a rhombus are equal.',start:v===2?`Every side is ${s} cm long.`:`The ${4*s} cm is shared equally by four sides.`,
  steps:v===2?[['A rhombus has four equal sides.',`4 sides of ${s} cm`],['Multiply.',`4 × ${s} = ${4*s} cm`]]:[['A rhombus has four equal sides.','4 equal sides'],['Divide the perimeter by 4.',`${4*s} ÷ 4 = ${s} cm`]],
  slips:v===2?[{value:2*s,slip:'used two sides',say:'Go all the way round. A rhombus has four sides.'},{value:s*s,slip:'found an area',say:'Perimeter means adding the sides.'}]:[{value:2*s,slip:'divided by 2',say:'There are four equal sides, so divide by 4.'},{value:16*s,slip:'multiplied by 4',say:'One side is shorter than the whole perimeter. Divide by 4.'}]});
};

type Cell=[number,number];
const edges=(cells:Cell[])=>cells.reduce((sum,[x,y])=>sum+[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!cells.some(c=>c[0]===x+a&&c[1]===y+b)).length,0);
function shape(m:Maker,size:number):Cell[]{
 const cells:Cell[]=[[0,0]];
 while(cells.length<size){m.tick();const [x,y]=m.r.pick(cells),[a,b]=m.r.pick([[1,0],[-1,0],[0,1],[0,-1]]),n:Cell=[x+a,y+b];
  const xs=[...cells,n].map(c=>c[0]),ys=[...cells,n].map(c=>c[1]);
  if(!cells.some(c=>c[0]===n[0]&&c[1]===n[1])&&Math.max(...xs)-Math.min(...xs)<4&&Math.max(...ys)-Math.min(...ys)<4)cells.push(n);}
 const x0=Math.min(...cells.map(c=>c[0])),y0=Math.min(...cells.map(c=>c[1]));return cells.map(([x,y])=>[x-x0,y-y0]);
}
const gridPerimeter=(m:Maker)=>{
 const v=m.variant(2),names=['A','B','C','D'];
 const shapes=m.until(()=>names.map(()=>shape(m,v?m.r.pick([5,6]):6)),list=>{const p=list.map(edges);return v?new Set(p).size===3:p.filter(x=>x===Math.max(...p)).length===1;});
 const P=shapes.map(edges),items:FigureItem[]=[];
 shapes.forEach((cells,i)=>{const ox=(i%2)*6,oy=i<2?6:0;
  items.push(...cells.map(([x,y])=>shade(rect(ox+x,oy+y,1,1))));
  for(let k=0;k<=4;k++)items.push({k:'line',p:[[ox+k,oy],[ox+k,oy+4]],thin:true},{k:'line',p:[[ox,oy+k],[ox+4,oy+k]],thin:true});
  items.push(at([ox+2,oy+4.6],names[i]));});
 const describe=shapes.map((c,i)=>`${names[i]}: squares at ${c.map(([x,y])=>`(column ${x+1}, row ${y+1})`).join(', ')}`).join('. ');
 const picture=figure(`Four figures made of unit squares on grids, rows counted from the bottom. ${describe}.`,items);
 const list=names.map((n,i)=>`${n} = ${P[i]}`).join(', '),clue='Count the unit edges round the outside of each figure. Do not count the squares.';
 if(!v){
  const best=names[P.indexOf(Math.max(...P))];
  return m.choose({ask:'Which figure has the longest perimeter?',context:['Each figure is made of squares on a grid. Each square has a side of 1 unit.'],picture,answer:'Figure '+best,clue,start:'Go round Figure A edge by edge and count. Then do the same for the others.',
   steps:[['Count the outside edges of each figure.',list],['Pick the greatest number.',`Figure ${best}, ${Math.max(...P)} units`]]},names.filter(n=>n!==best).map(n=>'Figure '+n));
 }
 const pairs:[number,number][]=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],word=([i,j]:[number,number])=>`${names[i]} and ${names[j]}`,right=pairs.find(([i,j])=>P[i]===P[j])!;
 return m.choose({ask:'Which two figures have the same perimeter?',context:['Each figure is made of squares on a grid. Each square has a side of 1 unit.'],picture,answer:word(right),clue,start:'Write the number of outside edges under each figure.',
  steps:[['Count the outside edges of each figure.',list],['Find the two equal numbers.',`${word(right)}: both ${P[right[0]]} units`]]},m.r.shuffle(pairs.filter(p=>p!==right)).map(word));
};

const squares=(m:Maker)=>{
 const v=m.variant(4),s=m.r.int(3,25),clue='The area of a square is side × side.';
 if(v===0)return m.ask({ask:'Find the length of one side of the square.',context:[`The area of a square is ${s*s} cm².`],answer:s,unit:'cm',clue,start:`Think of a number that gives ${s*s} when multiplied by itself.`,
  steps:[['Side × side gives the area.',`side × side = ${s*s}`],['Find that number.',`${s} × ${s} = ${s*s}, so side = ${s} cm`]],slips:[{value:s*s/4,slip:'divided the area by 4',say:'Dividing by 4 works for a perimeter. For area, find the number that times itself gives it.'},{value:s*s/2,slip:'halved the area',say:'A side is the number that times itself makes the area.'}]});
 if(v===1){const n=m.r.int(3,6),A=n*s*s;
  return m.ask({ask:'Find the total area of the figure.',context:[`The figure is made of ${n} identical squares.`,`Each square has a side of ${s} cm.`],
   picture:figure(`${n} identical squares of side ${s} cm in a row.`,[...Array.from({length:n},(_,i)=>open(rect(i,0,1,1))),{k:'side',a:[0,0],b:[1,0],t:`${s} cm`,flip:true,bar:true}]),
   answer:A,unit:'cm²',clue,start:'Find the area of one square first.',steps:[['Find the area of one square.',`${s} × ${s} = ${s*s} cm²`],[`There are ${n} squares.`,`${n} × ${s*s} = ${num(A)} cm²`]],
   slips:[{value:s*s,slip:'found one square only',say:'Multiply by the number of squares.'},{value:4*s*n,slip:'added perimeters',say:'Area is side × side, not the distance round.'}]});}
 if(v===2)return m.ask({ask:'Find the perimeter of the square.',context:[`The area of a square is ${s*s} cm².`],answer:4*s,unit:'cm',clue,start:`Find the side first: which number times itself gives ${s*s}?`,
  steps:[['Find the side.',`${s} × ${s} = ${s*s}, so side = ${s} cm`],['A square has four equal sides.',`4 × ${s} = ${4*s} cm`]],slips:[{value:s,slip:'stopped at the side',say:'Now go round all four sides.'},{value:4*s*s,slip:'multiplied the area by 4',say:'Find the length of one side first, then multiply that by 4.'}]});
 const e=m.r.int(2,15),S=6*e*e;
 return m.ask({ask:'Find the length of one edge of the cube.',context:[`The total area of all the faces of a cube is ${num(S)} cm².`],answer:e,unit:'cm',clue:'A cube has six identical square faces.',start:`Share ${num(S)} cm² among the six faces.`,
  steps:[['Find the area of one face.',`${num(S)} ÷ 6 = ${e*e} cm²`],['Find the side of that square.',`${e} × ${e} = ${e*e}, so edge = ${e} cm`]],slips:[{value:e*e,slip:'stopped at the face area',say:'That is the area of one face. Which number times itself gives it?'},{value:S/6/4,slip:'divided by 4',say:'A face is a square. Its side times its side gives the face area.'}]});
};

const differenceOfSquares=(m:Maker)=>{
 const v=m.variant(3),s=m.r.int(3,20),d=m.r.int(2,8),b=s+d;
 if(v===0){const D=b*b-s*s;
  return m.ask({ask:'Find the side of the small square.',context:[`A small square is placed in the corner of a large square. The side of the large square is ${d} cm longer.`,`The shaded area is ${D} cm².`],
   picture:figure(`A small square in the bottom left corner of a large square. The large side is ${d} cm longer than the small side. The L-shaped part between them is shaded, with area ${D} cm².`,[shade(rect(0,0,b,b)),{k:'poly',p:rect(0,0,s,s),fill:'paper'},{k:'line',p:[[s,s],[s,b]],dash:true},{k:'line',p:[[s,s],[b,s]],dash:true},len([s,0],[b,0],d)]),
   answer:s,unit:'cm',clue:'Cut the L-shape into one small square and two identical rectangles.',start:`The corner square is ${d} cm by ${d} cm. Take it away from ${D} cm².`,
   steps:[['Find the area of the corner square.',`${d} × ${d} = ${d*d} cm²`],['The rest is two identical rectangles.',`(${D} − ${d*d}) ÷ 2 = ${s*d} cm²`],['Each rectangle is as long as the small square’s side.',`${s*d} ÷ ${d} = ${s} cm`]],
   slips:[{value:b,slip:'gave the large side',say:'The question asks for the small square.'},{value:D/d,slip:'used only one rectangle',say:'Take off the corner square, then share what is left between two rectangles.'}]});}
 if(v===1){const S=s+b,D=b*b-s*s;
  return m.ask({ask:'Find the side of the smaller square.',context:[`Two squares stand side by side. Together they are ${S} cm wide.`,`The larger square has ${D} cm² more area than the smaller one.`],
   picture:figure(`Two squares of different sizes side by side, with total width ${S} cm.`,[open(rect(0,0,b,b)),open(rect(b,0,s,s)),len([0,0],[S,0],S)]),
   answer:s,unit:'cm',clue:'The extra area can be cut and joined into one long rectangle. Its length is the two sides added together.',start:`The extra ${D} cm² makes a rectangle ${S} cm long. Its breadth is the difference of the sides.`,
   steps:[['Find the difference between the sides.',`${D} ÷ ${S} = ${d} cm`],['Take the difference away from the total width.',`${S} − ${d} = ${2*s} cm`],['This is two small sides.',`${2*s} ÷ 2 = ${s} cm`]],
   slips:[{value:b,slip:'gave the larger side',say:'The question asks for the smaller square.'},{value:d,slip:'stopped at the difference',say:'That is how much longer one side is. Now use the total width.'}]});}
 const e=d%2?d+1:d,c=s+e,D=(c*c-s*s)/2;
 return m.ask({ask:'Find the length of AE.',context:[`ABC and ADE are right-angled isosceles triangles with a right angle at A. AB = AC and AD = AE.`,`AE is shorter than AC, and EC = ${e} cm. The shaded area is ${plain(D)} cm².`],
  picture:figure(`A large right-angled isosceles triangle ABC with a small one ADE in its corner. E is on AC and D is on AB. EC is ${e} cm. The part between them is shaded.`,[shade([[0,0],[c,0],[0,c]]),{k:'poly',p:[[0,0],[s,0],[0,s]],fill:'paper'},at([0,0],'A',-12,-10),at([0,c],'B',-10,8),at([c,0],'C',10,-10),at([0,s],'D',-14,0),at([s,0],'E',0,-14),{k:'side',a:[s,0],b:[c,0],t:`${e} cm`,flip:true}]),
  answer:s,unit:'cm',clue:'Two such triangles make a square. Double the shaded area and think of two squares.',start:`Doubling gives an L-shape of area ${plain(2*D)} cm² between two squares whose sides differ by ${e} cm.`,
  steps:[['Double the area to compare two squares.',`${plain(D)} × 2 = ${plain(2*D)} cm²`],['Take away the corner square.',`${plain(2*D)} − ${e} × ${e} = ${plain(2*D-e*e)} cm²`],['Two identical rectangles are left.',`${plain(2*D-e*e)} ÷ 2 = ${s*e} cm²`],['Each rectangle is AE long.',`${s*e} ÷ ${e} = ${s} cm`]],
  slips:[{value:c,slip:'gave AC',say:'AC is the long side. The question asks for AE.'},{value:D/e,slip:'did not use the corner square',say:'Double the area first, then remove the corner square and share between two rectangles.'}]});
};

const cubeFaces=(m:Maker)=>{
 const v=m.variant(3),s=m.r.int(2,9),face=s*s;
 if(v<2){
  const heights=m.until(()=>Array.from({length:m.r.int(3,4)},()=>m.r.int(1,3)),h=>new Set(h).size>1),n=heights.reduce((a,b)=>a+b,0),w=heights.length;
  const sides=heights.reduce((t,h,i)=>t+Math.abs(h-(heights[i-1]??0)),0)+heights[w-1],faces=2*n+2*w+sides,A=faces*face;
  return m.ask({ask:'Find the total area that is painted.',context:[`${n} cubes of edge ${s} cm are glued together. The solid is only one cube deep.`,'The figure shows its front view. The whole outside is painted, including the bottom.'],
   picture:figure(`Front view of a solid one cube deep. From left to right the columns are ${heights.join(', ')} cubes tall.`,heights.flatMap((h,x)=>Array.from({length:h},(_,y)=>open(rect(x,y,1,1))))),
   answer:A,unit:'cm²',clue:'Count the square faces you can see from the front, back, top, bottom and both sides.',start:'The front and the back look the same. Count one and double it.',
   steps:[['Count the front and back faces.',`${n} × 2 = ${2*n}`],['Count the top and bottom faces.',`${w} × 2 = ${2*w}`],['Count the faces that look left or right.',`${sides}`],['Add the faces and multiply by the area of one face.',`${faces} × ${face} = ${num(A)} cm²`]],
   slips:[{value:6*n*face,slip:'counted every face of every cube',say:'Faces glued together are hidden. Count only the outside faces.'},{value:(faces-w)*face,slip:'left out the bottom',say:'The bottom is painted too.'}]});
 }
 const k=m.r.int(2,5),n=m.r.int(3,20),T=n*k*face;
 return m.ask({ask:'How many cubes are there?',context:[`Some cubes each have an edge of ${s} cm.`,`Each cube has exactly ${k} faces painted. The total painted area is ${num(T)} cm².`],answer:n,
  clue:'Find the painted area on one cube first.',start:`One face is a square of side ${s} cm.`,
  steps:[['Find the area of one face.',`${s} × ${s} = ${face} cm²`],['Find the painted area on one cube.',`${k} × ${face} = ${k*face} cm²`],['Divide the total by this.',`${num(T)} ÷ ${k*face} = ${n}`]],
  slips:[{value:T/face,slip:'counted painted faces',say:`That is the number of painted faces. Each cube has ${k} of them.`},{value:T/(6*face),slip:'used all six faces',say:`Only ${k} faces on each cube are painted.`}]});
};

const PATTERNS:Pattern[]=[
 {id:'p6-triangle-base-hunt',family:'area-perimeter:F004',from:[3061,22735],title:'Find a triangle’s base and height in a figure',objective:'Work out the base and height of a triangle from a grid or a figure, then find its area.',skillIds:['P5.S.AREA.01','P5.S.AREA.02'],make:triangle},
 {id:'p6-identical-tiles',family:'area-perimeter:F018',from:[6597,11387],title:'Lengths in figures of identical pieces',objective:'Use equal sides of identical rectangles or squares to find lengths and perimeters.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],make:tiles},
 {id:'p6-curve-and-polygon-edge',family:'area-perimeter:F015',from:[58017,13840],title:'Perimeter of circle parts joined to straight sides',objective:'Add the curved and straight edges on the outline of a combined figure.',skillIds:['P6.S.CIRCLE.03'],make:curvedEdge},
 {id:'p6-equal-area-pieces',family:'area-perimeter:F017',from:[46109,9937],title:'Use equal pieces to find an area',objective:'Share or build up an area using pieces of equal size.',skillIds:['P5.S.AREA.02','P3.S.AREA.03'],make:equalPieces},
 {id:'p6-sides-from-area',family:'area-perimeter:F026',from:[243,6391],title:'Find sides when you know the area',objective:'Use how the sides of a shape compare to find its measurements from an area.',skillIds:['P4.S.AREA.01','P6.S.CIRCLE.02'],make:fromArea},
 {id:'p6-border-strips',family:'area-perimeter:F041',from:[54476,43283],title:'Areas with a border or path',objective:'Find the area inside or of a border or path of known width.',skillIds:['P4.S.AREA.02','P6.S.CIRCLE.03'],make:border},
 {id:'p6-perimeter-links',family:'area-perimeter:F025',from:[13814,80824],title:'Compare the perimeters of two shapes',objective:'Use how two perimeters are related to find a side or an area.',skillIds:['P6.S.RATIO.03','P4.S.AREA.01'],make:comparePerimeters},
 {id:'p6-matching-circle-shading',family:'area-perimeter:F039',from:[58032,28237],title:'Shading made by matching circle parts',objective:'Find a shaded area made with identical circles and circle parts.',skillIds:['P6.S.CIRCLE.03'],make:circleShading},
 {id:'p6-circle-edge-basics',family:'area-perimeter:F042',from:[36643,36657],title:'Edges of circles and parts of circles',objective:'Find the circumference, perimeter or radius of a circle or part of a circle.',skillIds:['P6.S.CIRCLE.01','P6.S.CIRCLE.02'],make:circleEdge},
 {id:'p6-equal-side-perimeter',family:'area-perimeter:F046',from:[41912,52057],title:'Perimeter of triangles and rhombuses',objective:'Use equal sides to find a perimeter or a missing side.',skillIds:['P3.S.AREA.02'],make:polygonEdge},
 {id:'p6-grid-perimeter-compare',family:'area-perimeter:F000',from:[695,13267],title:'Compare perimeters on a square grid',objective:'Count unit edges to compare the perimeters of figures on a grid.',skillIds:['P3.S.AREA.02'],make:gridPerimeter},
 {id:'p6-square-and-cube-sides',family:'area-perimeter:F001',from:[758,72226],title:'Square sides, areas and perimeters',objective:'Move between the side, area and perimeter of a square, and the faces of a cube.',skillIds:['P4.S.AREA.01','P6.S.VOL.03'],make:squares},
 {id:'p6-difference-of-squares',family:'area-perimeter:F043',from:[30663,36665],title:'Find a side from a difference of areas',objective:'Cut the gap between two squares into rectangles to find a side length.',skillIds:['P4.S.AREA.01','P5.S.AREA.03'],make:differenceOfSquares},
 {id:'p6-cube-outside-faces',family:'area-perimeter:F030',from:[17088,92926],title:'Count the painted faces of cubes',objective:'Count painted or outside cube faces to find an area or the number of cubes.',skillIds:['P6.S.VOL.03','P3.S.AREA.03'],make:cubeFaces},
];
export default define(6,PATTERNS);
