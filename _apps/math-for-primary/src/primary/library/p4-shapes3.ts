import {define,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {type Step} from '../core/kit';

/** Primary 4 area and perimeter, third set: overlaps, frames, paths, folds, wire and fixed-perimeter rectangles. */

type Fill='a'|'b'|'c'|'d'|'shade'|'paper'|'none';
const box=(x:number,y:number,w:number,h:number,fill:Fill='a'):FigureItem=>({k:'poly',p:rect(x,y,w,h),fill});
const txt=(at:Pt,t:string,dx=0,dy=0):FigureItem=>({k:'text',at,t,dx,dy});
/** Length labels: below, above, left of and right of a straight edge. */
const below=(x0:number,x1:number,y:number,t:string):FigureItem=>({k:'side',a:[x0,y],b:[x1,y],t,flip:true});
const above=(x0:number,x1:number,y:number,t:string):FigureItem=>({k:'side',a:[x0,y],b:[x1,y],t});
const leftOf=(x:number,y0:number,y1:number,t:string):FigureItem=>({k:'side',a:[x,y0],b:[x,y1],t});
const rightOf=(x:number,y0:number,y1:number,t:string):FigureItem=>({k:'side',a:[x,y0],b:[x,y1],t,flip:true});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);

const PATTERNS:Pattern[]=[
 {id:'p4-s3-overlap-area',family:'read:p4-001',from:[109756,103440],title:'Area of a figure made of overlapping shapes',objective:'Add the areas of the shapes and take away each overlap once, because it was counted twice.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),clue='Where two shapes overlap, that part is counted twice when the areas are added. Take it away once.';
   if(v===0){
    const n=m.r.pick([2,3,4]),B=m.r.int(3,8),L=m.r.int(8,14),o=m.r.int(2,Math.min(5,L-5)),one=L*B,ov=o*B,total=n*one-(n-1)*ov;
    const items:FigureItem[]=[...range(n).map(i=>box(i*(L-o),0,L,B,i%2?'b':'a')),...range(n-1).map(i=>box((i+1)*(L-o),0,o,B,'shade')),below(0,L,0,`${L} cm`),leftOf(0,0,B,`${B} cm`),above(L-o,L,B,`${o} cm`)];
    return m.ask({ask:'Find the area of the whole figure.',answer:total,unit:'cm²',
     context:[`${n} identical rectangles overlap in a row. Each rectangle is ${L} cm long and ${B} cm wide.`,`Each shaded overlap is ${o} cm long and as wide as the rectangles.`],
     picture:figure(`${n} identical rectangles in a row, each ${L} cm long and ${B} cm wide. Each one overlaps the next by a shaded strip ${o} cm long.`,items),
     clue,start:`Find the area of one rectangle: ${L} × ${B}. Then find how many overlaps there are.`,
     steps:[['Find the area of one rectangle.',`${L} × ${B} = ${one} cm²`],[`Find the area of all ${n} rectangles added together.`,`${n} × ${one} = ${n*one} cm²`],['Find the area of one overlap.',`${o} × ${B} = ${ov} cm²`],[`There are ${n-1} overlaps. Each was counted twice, so take each away once.`,`${n*one} − ${n-1} × ${ov} = ${total} cm²`]],
     slips:[{value:n*one,slip:'the overlaps were not taken away',say:'Each overlap was counted twice when the areas were added. Take it away once.'},{value:n*one-n*ov,slip:'one overlap too many was taken away',say:`There are only ${n-1} overlaps in a row of ${n} rectangles.`},{value:n*one-2*(n-1)*ov,slip:'each overlap was taken away twice',say:'The overlap was counted twice, so take it away only once.'}]});
   }
   if(v===1){
    const s=m.r.int(6,12),o=m.r.int(2,s-3),total=2*s*s-o*o;
    return m.ask({ask:'Find the area of the whole figure.',answer:total,unit:'cm²',
     context:[`Two identical squares overlap. Each square has sides of ${s} cm.`,`The shaded overlap is a square with sides of ${o} cm.`],
     picture:figure(`Two identical squares of side ${s} cm. The top right corner of one lies over the bottom left corner of the other. The shaded overlap is a square of side ${o} cm.`,[box(0,0,s,s,'a'),box(s-o,s-o,s,s,'b'),box(s-o,s-o,o,o,'shade'),below(0,s,0,`${s} cm`),rightOf(s-o+s,s-o,s-o+s,`${s} cm`),above(s-o,s,s,`${o} cm`)]),
     clue,start:`Find the area of one square: ${s} × ${s}. There are 2 squares.`,
     steps:[['Find the area of one square.',`${s} × ${s} = ${s*s} cm²`],['Add the areas of the 2 squares.',`2 × ${s*s} = ${2*s*s} cm²`],['Find the area of the overlap.',`${o} × ${o} = ${o*o} cm²`],['Take the overlap away once.',`${2*s*s} − ${o*o} = ${total} cm²`]],
     slips:[{value:2*s*s,slip:'the overlap was not taken away',say:'The overlap is inside both squares. Take it away once.'},{value:2*s*s-2*o*o,slip:'the overlap was taken away twice',say:'Take the overlap away only once.'}]});
   }
   const k=m.r.pick([4,9]),s=k===4?2*m.r.int(2,6):3*m.r.int(2,4),A=s*s,o=k===4?s/2:s/3,ov=A/k,total=2*A-ov,word=k===4?'1/4':'1/9';
   return m.ask({ask:'Find the area of the whole figure.',answer:total,unit:'cm²',
    context:[`Two identical squares overlap. The area of each square is ${A} cm².`,`The shaded overlap is ${word} of the area of each square.`],
    picture:figure(`Two identical squares, each of area ${A} cm². They overlap in a shaded square that is ${word} of each square.`,[box(0,0,s,s,'a'),box(s-o,s-o,s,s,'b'),box(s-o,s-o,o,o,'shade')]),
    clue,start:`Find the area of the overlap: ${word} of ${A}.`,
    steps:[['Find the area of the overlap.',`${A} ÷ ${k} = ${ov} cm²`],['Add the areas of the 2 squares.',`2 × ${A} = ${2*A} cm²`],['Take the overlap away once.',`${2*A} − ${ov} = ${total} cm²`]],
    slips:[{value:2*A,slip:'the overlap was not taken away',say:'The overlap was counted twice. Take it away once.'},{value:2*A-2*ov,slip:'the overlap was taken away twice',say:'Take the overlap away only once.'}]});
  }},

 {id:'p4-s3-area-times-square',family:'read:p4-006',from:[68243,114800],title:'A rectangle whose area is a multiple or fraction of a square’s',objective:'Find a rectangle’s area from the stated multiple or fraction of a square’s area, then find the missing length.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const [k,s,b,L]=m.until(()=>{const k=m.r.int(2,6),s=m.r.int(2,9),b=m.r.int(2,9);return [k,s,b,k*s*s/b];},([,,b,L])=>Number.isInteger(L)&&L>b&&L<=36);
    const A=s*s,R=k*A;
    return m.ask({ask:'Find the length of the rectangle.',answer:L,unit:'cm',
     context:['A square and a rectangle are drawn side by side.',`The area of the square is ${A} cm².`,`The area of the rectangle is ${k} times the area of the square.`,`The breadth of the rectangle is ${b} cm.`],
     picture:figure(`A square and a rectangle side by side. The rectangle is ${b} cm wide. Its length is not given.`,[box(0,0,s,s,'a'),box(s+2,0,L,b,'b'),leftOf(s+2,0,b,`${b} cm`),above(s+2,s+2+L,b,'? cm')]),
     clue:'The rectangle’s area is a multiple of the square’s area. Find the rectangle’s area first. Then divide by its breadth.',start:`The square’s area is ${A} cm². The rectangle’s area is ${k} times as much.`,
     steps:[['Find the area of the rectangle.',`${k} × ${A} = ${R} cm²`],['Area = length × breadth, so divide by the breadth.',`${R} ÷ ${b} = ${L} cm`]],
     slips:[{value:A/b,slip:'the square’s area was divided by the breadth',say:`The rectangle’s area is ${k} times the square’s area. Find it before dividing.`},{value:k*s,slip:'the side of the square was multiplied by the number',say:'Use the area of the square, not its side.'}]});
   }
   if(v===1){
    const [w,k,s,b,L]=m.until(()=>{const [w,k]=m.r.pick([['one half',2],['one third',3],['one quarter',4]] as [string,number][]),s=m.r.int(4,12),b=m.r.int(2,8);return [w,k,s,b,(s*s/k)/b] as [string,number,number,number,number];},([,k,s,b,L])=>(s*s)%k===0&&Number.isInteger(L)&&L>b&&L<=30);
    const A=s*s,R=A/k;
    return m.ask({ask:'Find the length of the rectangle.',answer:L,unit:'cm',
     context:['A square and a rectangle are drawn side by side.',`The side of the square is ${s} cm.`,`The area of the rectangle is ${w} of the area of the square.`,`The breadth of the rectangle is ${b} cm.`],
     picture:figure(`A square of side ${s} cm and a rectangle ${b} cm wide, side by side. The length of the rectangle is not given.`,[box(0,0,s,s,'a'),box(s+2,0,L,b,'b'),below(0,s,0,`${s} cm`),leftOf(s+2,0,b,`${b} cm`),above(s+2,s+2+L,b,'? cm')]),
     clue:'Find the square’s area, then the rectangle’s area from it. Then divide by the breadth.',start:`The square’s area is ${s} × ${s}. The rectangle’s area is ${w} of that.`,
     steps:[['Find the area of the square.',`${s} × ${s} = ${A} cm²`],['Find the area of the rectangle.',`${A} ÷ ${k} = ${R} cm²`],['Divide by the breadth to find the length.',`${R} ÷ ${b} = ${L} cm`]],
     slips:[{value:A/b,slip:'the square’s area was divided by the breadth',say:`The rectangle has only ${w} of the square’s area.`},{value:R,slip:'the area was given as the length',say:'That is the rectangle’s area. Divide it by the breadth to find the length.'}]});
   }
   const n=m.r.pick([2,3,4]),t=m.r.int(2,5),s=n*t,A=s*s,P=2*(s+t);
   return m.ask({ask:'Find the perimeter of one rectangle.',answer:P,unit:'cm',
    context:[`A square piece of card has an area of ${A} cm².`,`It is cut into ${n} identical rectangles, as shown.`],
    picture:figure(`A square cut into ${n} identical rectangles by straight lines, all parallel to the bottom side. The area of the square is ${A} cm².`,[box(0,0,s,s,'a'),...range(n-1).map(i=>({k:'line' as const,p:[[0,(i+1)*t],[s,(i+1)*t]] as Pt[]}))]),
    clue:'Find the side of the square first. Each rectangle is as long as the square and a fraction of its height.',start:`Which number multiplied by itself gives ${A}? That is the side of the square.`,
    steps:[['Find the side of the square.',`${s} × ${s} = ${A}, so the side is ${s} cm`],[`The square is cut into ${n} equal strips. Find the breadth of one rectangle.`,`${s} ÷ ${n} = ${t} cm`],['Find the perimeter of one rectangle.',`2 × (${s} + ${t}) = ${P} cm`]],
    slips:[{value:4*s,slip:'the perimeter of the square was given',say:'The question asks about one rectangle. Its breadth is only part of the square’s side.'},{value:2*s+t,slip:'only one breadth was added',say:'A rectangle has 2 lengths and 2 breadths.'}]});
  }},

 {id:'p4-s3-overlap-perimeter',family:'read:p4-012',from:[37081,85248],title:'Outer perimeter of overlapping rectangles',objective:'Find the outside boundary of two overlapping rectangles by taking away the edges hidden inside.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   const draw=(L:number,B:number,w:number,h:number,labels:FigureItem[],what:string)=>{const dx=L-w,dy=B-h;return figure(what,[box(0,0,L,B,'a'),box(dx,dy,L,B,'b'),box(dx,dy,w,h,'shade'),...labels]);};
   if(v===0){
    const [L,B,w,h]=m.until(()=>{const L=m.r.int(9,16),B=m.r.int(6,10);return [L,B,m.r.int(3,L-3),m.r.int(2,B-2)];},([L,B,w,h])=>w<L&&h<B&&L>B&&w>h),P=4*(L+B)-2*(w+h);
    return m.ask({ask:'Find the perimeter of the whole figure.',answer:P,unit:'cm',
     context:[`Two identical rectangles overlap. Each is ${L} cm long and ${B} cm wide.`,`The shaded overlap is a rectangle ${w} cm long and ${h} cm wide.`],
     picture:draw(L,B,w,h,[below(0,L,0,`${L} cm`),leftOf(0,0,B,`${B} cm`),below(L-w,L,B-h,`${w} cm`),rightOf(L,B-h,B,`${h} cm`)],`Two identical rectangles, each ${L} cm by ${B} cm, overlapping at a corner. The shaded overlap is ${w} cm long and ${h} cm wide.`),
     clue:'Add the perimeters of both rectangles. The edges of the overlap that lie inside the figure are not on the outside, so take them away.',start:`Each rectangle has a perimeter of 2 × (${L} + ${B}). The overlap has ${w} cm and ${h} cm edges hidden inside, 2 of each.`,
     steps:[['Find the perimeter of one rectangle.',`2 × (${L} + ${B}) = ${2*(L+B)} cm`],['Add both rectangles.',`2 × ${2*(L+B)} = ${4*(L+B)} cm`],['Inside the figure there are 2 edges of length '+w+' cm and 2 edges of length '+h+' cm. Find their total.',`2 × ${w} + 2 × ${h} = ${2*(w+h)} cm`],['Take them away.',`${4*(L+B)} − ${2*(w+h)} = ${P} cm`]],
     slips:[{value:4*(L+B),slip:'the hidden edges were not taken away',say:'The edges of the overlap inside the figure are not part of the outside. Take them away.'},{value:4*(L+B)-(w+h),slip:'only 1 of each hidden edge was taken away',say:'Each rectangle hides 2 edges of the overlap, so 4 edges are hidden in all.'}]});
   }
   if(v===1){
    const [L,B,X,Y]=m.until(()=>{const L=m.r.int(9,16),B=m.r.int(6,10);return [L,B,m.r.int(L+3,2*L-3),m.r.int(B+2,2*B-2)];},([L,B,X,Y])=>X<2*L&&Y<2*B&&L>B),w=2*L-X,h=2*B-Y,P=2*(w+h);
    return m.ask({ask:'Find the perimeter of the shaded overlap.',answer:P,unit:'cm',
     context:[`Two identical rectangles overlap. Each is ${L} cm long and ${B} cm wide.`,`The whole figure is ${X} cm wide and ${Y} cm tall.`],
     picture:figure(`Two identical rectangles, each ${L} cm by ${B} cm, overlapping at a corner. The whole figure is ${X} cm wide and ${Y} cm tall. The overlap is shaded.`,[box(0,0,L,B,'a'),box(L-w,B-h,L,B,'b'),box(L-w,B-h,w,h,'shade'),below(0,L,0,`${L} cm`),leftOf(0,0,B,`${B} cm`),above(0,X,Y,`${X} cm`),rightOf(X,0,Y,`${Y} cm`)]),
     clue:'The two rectangles together are too long by exactly the length of the overlap. The same idea works for the height.',start:`Add the two lengths: ${L} + ${L}. Compare with the width of the figure, ${X} cm.`,
     steps:[['Two lengths added are longer than the figure. The extra is the overlap’s length.',`${L} + ${L} − ${X} = ${w} cm`],['Do the same for the heights to find the overlap’s width.',`${B} + ${B} − ${Y} = ${h} cm`],['Find the perimeter of the overlap.',`2 × (${w} + ${h}) = ${P} cm`]],
     slips:[{value:w+h,slip:'only half the perimeter was found',say:'That is length plus width. A perimeter goes all the way round.'},{value:2*(X+Y)-2*(w+h),slip:'the perimeter of the figure was found',say:'The question asks for the perimeter of the shaded overlap only.'}]});
   }
   const [b,k,w,h]=m.until(()=>{const b=m.r.int(3,7),k=m.r.pick([2,3,4]);return [b,k,m.r.int(2,k*b-2),m.r.int(1,b-1)];},([b,k,w,h])=>w<k*b&&h<b&&w>h),L=k*b,B=b,A=L*B,P=4*(L+B)-2*(w+h);
   return m.ask({ask:'Find the perimeter of the whole figure.',answer:P,unit:'cm',
    context:[`Two identical rectangles overlap. The area of each rectangle is ${A} cm².`,`The length of each rectangle is ${k} times its breadth.`,`The shaded overlap is ${w} cm long and ${h} cm wide.`],
    picture:draw(L,B,w,h,[below(L-w,L,B-h,`${w} cm`),rightOf(L,B-h,B,`${h} cm`)],`Two identical rectangles, each of area ${A} cm², overlapping at a corner. The shaded overlap is ${w} cm long and ${h} cm wide.`),
    clue:'First find the breadth and length of one rectangle from its area. Then take the hidden edges away from both perimeters.',start:`The length is ${k} times the breadth, so the area is ${k} breadths × 1 breadth = ${A} cm². Which number times itself gives ${A/k}?`,
    steps:[['The rectangle is made of '+k+' squares, each with the breadth as its side. Find the area of one such square.',`${A} ÷ ${k} = ${b*b} cm²`],['Find the breadth.',`${b} × ${b} = ${b*b}, so the breadth is ${b} cm`],['Find the length.',`${k} × ${b} = ${L} cm`],['Add the perimeters of both rectangles.',`2 × 2 × (${L} + ${B}) = ${4*(L+B)} cm`],['Take away the 4 hidden edges of the overlap.',`${4*(L+B)} − 2 × (${w} + ${h}) = ${P} cm`]],
    slips:[{value:4*(L+B),slip:'the hidden edges were not taken away',say:'The edges of the overlap inside the figure are not on the outside. Take them away.'},{value:2*(L+B),slip:'the perimeter of one rectangle was given',say:'There are 2 rectangles. Their outside edges together make the perimeter of the figure.'}]});
  }},

 {id:'p4-s3-wire-same-perimeter',family:'read:p4-014',from:[94150,86113],title:'A wire bent into one figure, then another',objective:'Use the wire’s length as the perimeter of both figures, then find the unknown side.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),clue='The wire does not change length, so both figures have the same perimeter.';
   const tri=(a:number,b:number,c:number,labels:[string,string,string],what:string)=>{const x=(a*a+b*b-c*c)/(2*a),y=Math.sqrt(Math.max(b*b-x*x,0.01)),A:Pt=[0,0],B:Pt=[a,0],C:Pt=[x,y];return figure(what,[{k:'poly',p:[A,B,C],fill:'a'},{k:'side',a:A,b:B,t:labels[0],flip:true},{k:'side',a:B,b:C,t:labels[1],flip:true},{k:'side',a:C,b:A,t:labels[2],flip:true}]);};
   if(v===0){
    const [a,b,c]=m.until(()=>[m.r.int(5,16),m.r.int(5,16),m.r.int(5,16)],([a,b,c])=>(a+b+c)%4===0&&a+b>c&&a+c>b&&b+c>a&&a<=b&&b<=c&&(a+b+c)/4>=4&&![a,b,c].includes((a+b+c)/4)),P=a+b+c,s=P/4;
    return m.ask({ask:'What is the length of one side of the square?',answer:s,unit:'cm',
     context:['A piece of wire is bent to make the triangle shown.','It is then straightened and bent to make a square. No wire is left over.'],
     picture:tri(a,b,c,[`${a} cm`,`${c} cm`,`${b} cm`],`A triangle with sides of ${a} cm, ${b} cm and ${c} cm.`),
     clue,start:`The wire is as long as the three sides of the triangle added together: ${a} + ${b} + ${c}.`,
     steps:[['Find the length of the wire: the perimeter of the triangle.',`${a} + ${b} + ${c} = ${P} cm`],['A square has 4 equal sides. Divide the wire by 4.',`${P} ÷ 4 = ${s} cm`]],
     slips:[{value:P,slip:'the perimeter was given as the side',say:'That is the length of the whole wire. A square has 4 equal sides.'},{value:P/3,slip:'the wire was divided by 3',say:'A square has 4 sides, not 3.'}]});
   }
   if(v===1){
    const s=m.r.int(6,12),P=4*s,[a,b]=m.until(()=>[m.r.int(5,s*2),m.r.int(5,s*2)],([a,b])=>{const c=P-a-b;return c>=4&&a+b>c&&a+c>b&&b+c>a;}),c=P-a-b;
    return m.pair({ask:'(a) What is the perimeter of the square? (b) What is the missing side of the triangle?',
     context:[`A piece of wire is bent to make a square with sides of ${s} cm.`,'The same wire is then bent to make the triangle shown.'],
     picture:tri(a,b,c,[`${a} cm`,'? cm',`${b} cm`],`A triangle. Two sides are ${a} cm and ${b} cm. The third side is not given.`),
     clue,start:`The wire is as long as the perimeter of the square: 4 sides of ${s} cm.`,
     steps:[['(a) A square has 4 equal sides.',`4 × ${s} = ${P} cm`],['The triangle has the same perimeter. Add the two known sides.',`${a} + ${b} = ${a+b} cm`],['(b) Take them from the perimeter.',`${P} − ${a+b} = ${c} cm`]]},[P,c],['(a) Perimeter of the square (cm)','(b) Missing side (cm)']);
   }
   const [L,B,t]=m.until(()=>{const L=m.r.int(6,18),B=m.r.int(3,12);return [L,B,2*(L+B)/3];},([L,B,t])=>L>B&&Number.isInteger(t)&&t!==L&&t!==B),P=2*(L+B);
   return m.ask({ask:'What is the length of one side of the triangle?',answer:t,unit:'cm',
    context:['A piece of wire is bent to make the rectangle shown.','It is then straightened and bent to make a triangle with 3 equal sides. No wire is left over.'],
    picture:figure(`A rectangle ${L} cm long and ${B} cm wide.`,[box(0,0,L,B,'a'),below(0,L,0,`${L} cm`),rightOf(L,0,B,`${B} cm`)]),
    clue,start:`Find the length of the wire first. It is the perimeter of the rectangle.`,
    steps:[['Find the length of the wire.',`2 × (${L} + ${B}) = ${P} cm`],['The triangle has 3 equal sides. Divide the wire by 3.',`${P} ÷ 3 = ${t} cm`]],
    slips:[{value:P,slip:'the perimeter was given as the side',say:'That is the length of the whole wire. Share it between 3 equal sides.'},{value:P/4,slip:'the wire was divided by 4',say:'A triangle has 3 sides, not 4.'}]});
  }},

 {id:'p4-s3-square-frame',family:'read:p4-015',from:[8455,78084],title:'A square frame made of 4 identical rectangles',objective:'Use the frame’s outside measurements to find the rectangles, then the square picture inside.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   const frame=(S:number,L:number,b:number,labels:FigureItem[],what:string)=>figure(what,[box(0,0,L,b,'a'),box(L,0,b,L,'b'),box(b,L,L,b,'c'),box(0,b,b,L,'d'),txt([S/2,S/2],'picture'),...labels]);
   const intro='Four identical rectangles are put together to make a square frame around a square picture.';
   if(v===0){
    const [S,b]=m.until(()=>{const S=m.r.int(8,20);return [S,m.r.int(1,Math.floor((S-1)/2))];},([S,b])=>S-2*b>=2&&b>=2),P=4*S,L=S-b,inner=L-b;
    return m.ask({ask:'What is the length of one side of the picture?',answer:inner,unit:'cm',
     context:[intro,`The outer perimeter of the frame is ${P} cm.`,`The breadth of each rectangle is ${b} cm.`],
     picture:frame(S,L,b,[leftOf(0,0,b,`${b} cm`)],`Four identical rectangles around a square picture in the middle. The breadth of each rectangle is ${b} cm.`),
     clue:'One outer side of the frame is a length plus a breadth. One side of the picture is a length minus a breadth.',start:`The outer perimeter is ${P} cm. The outside of the frame is a square, with four equal sides.`,
     steps:[['Find one outer side of the frame.',`${P} ÷ 4 = ${S} cm`],['That side is one length plus one breadth. Find the length.',`${S} − ${b} = ${L} cm`],['A side of the picture is the length less one breadth.',`${L} − ${b} = ${inner} cm`]],
     slips:[{value:S,slip:'the outer side was given',say:'That is the whole outside of the frame. The picture is smaller: take away 2 breadths.'},{value:L,slip:'the length of a rectangle was given',say:'The side of the picture is shorter than a rectangle’s length by one breadth.'}]});
   }
   if(v===1){
    const k=m.r.pick([2,3,4,5]),b=m.r.int(2,5),L=k*b,S=L+b,P=4*S,inner=L-b;
    return m.ask({ask:'Find the area of the picture.',answer:inner*inner,unit:'cm²',
     context:[intro,`The outer perimeter of the frame is ${P} cm.`,`The length of each rectangle is ${k} times its breadth.`],
     picture:frame(S,L,b,[],`Four identical rectangles around a square picture in the middle. The outer perimeter is ${P} cm.`),
     clue:'One outer side is a length plus a breadth. With the length a multiple of the breadth, that is a number of equal parts.',start:`The outer perimeter is ${P} cm, so one outer side is ${P} ÷ 4.`,
     steps:[['Find one outer side of the frame.',`${P} ÷ 4 = ${S} cm`],[`Length plus breadth is ${k} + 1 = ${k+1} equal parts. Find the breadth.`,`${S} ÷ ${k+1} = ${b} cm`],['Find the length.',`${k} × ${b} = ${L} cm`],['A side of the picture is the length less one breadth.',`${L} − ${b} = ${inner} cm`],['Find the area of the picture.',`${inner} × ${inner} = ${inner*inner} cm²`]],
     slips:[{value:inner,slip:'the side of the picture was given',say:'That is the side. The question asks for the area.'},{value:(L+b)**2,slip:'the area of the whole frame was given',say:'That is the outside of the frame. The picture is the hole in the middle.'}]});
   }
   const [S,b]=m.until(()=>{const S=m.r.int(8,18);return [S,m.r.int(2,Math.floor((S-1)/2))];},([S,b])=>S-2*b>=2),A=S*S,L=S-b,inner=L-b;
   return m.ask({ask:'What is the length of one side of the picture?',answer:inner,unit:'cm',
    context:[intro,`The outer area of the frame is ${A} cm².`,`The breadth of each rectangle is ${b} cm.`],
    picture:frame(S,L,b,[leftOf(0,0,b,`${b} cm`)],`Four identical rectangles around a square picture in the middle. The breadth of each rectangle is ${b} cm.`),
    clue:'The outside of the frame is a square. Its side is a length plus a breadth. The picture’s side is the outer side less two breadths.',start:`The outer area is ${A} cm². Which number multiplied by itself gives ${A}?`,
    steps:[['Find one outer side of the frame.',`${S} × ${S} = ${A}, so the side is ${S} cm`],['Both ends of the outer side have a strip of breadth '+b+' cm. The rest is the picture.',`${S} − ${b} − ${b} = ${inner} cm`]],
    slips:[{value:S,slip:'the outer side was given',say:'That is the whole outside of the frame. Take away a strip at each end.'},{value:S-b,slip:'only one strip was taken away',say:'There is a strip at both ends of the side.'}]});
  }},

 {id:'p4-s3-fixed-perimeter-rectangles',family:'read:p4-021',from:[99314,105042],title:'Rectangles with whole-number sides and a fixed perimeter',objective:'List the whole-number rectangles with the same perimeter and compare their areas.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),P=m.r.pick([14,18,22,26,30,34,38]),h=P/2,pairs=range((h-1)/2).map(i=>[i+1,h-i-1]),areas=pairs.map(([a,b])=>a*b);
   const story=`A wire is ${P} cm long. It is bent to make a rectangle. The length and breadth are whole numbers of cm, and no wire is left over.`;
   const clue='Half the perimeter is length plus breadth. List the pairs of whole numbers that add up to it.';
      if(v===0){
    return m.ask({ask:'What is the smallest possible area of the rectangle?',answer:areas[0],unit:'cm²',context:[story],clue,start:`Half the perimeter is ${h} cm. Think of two whole numbers that add up to ${h}.`,
     steps:[['Find length plus breadth.',`${P} ÷ 2 = ${h} cm`],['The thinnest rectangle has the least area: a breadth of 1 cm.',`1 + ${h-1} = ${h}`],['Find its area.',`1 × ${h-1} = ${areas[0]} cm²`]],
     slips:[{value:areas[areas.length-1],slip:'the greatest area was given',say:'That is the largest area. The thinnest rectangle has the smallest area.'},{value:h-1,slip:'the length was given',say:'That is the length. Multiply it by the breadth, 1 cm.'}]});
   }
   if(v===1){
    const [a,b]=pairs[pairs.length-1];
    return m.ask({ask:'What is the greatest possible area of the rectangle?',answer:a*b,unit:'cm²',context:[story],clue:'The more nearly square the rectangle is, the greater its area.',start:`Half the perimeter is ${h} cm. Split ${h} into two whole numbers that are as close as possible.`,
     steps:[['Find length plus breadth.',`${P} ÷ 2 = ${h} cm`],['The closest two whole numbers that add up to this are '+a+' and '+b+'.',`${a} + ${b} = ${h}`],['Find the area.',`${a} × ${b} = ${a*b} cm²`]],
     slips:[{value:areas[0],slip:'the least area was given',say:'That is the smallest area. For the greatest, make the length and breadth nearly equal.'},{value:(h/2)*(h/2),slip:'the sides were not whole numbers',say:`The sides must be whole numbers. ${h} cannot be split into two equal whole numbers.`}]});
   }
   const ans=m.r.pick(areas),wrong=m.until(()=>m.r.shuffle(range(areas[areas.length-1]+4).map(x=>x+h-1)).slice(0,3),w=>w.every(x=>!areas.includes(x)));
   return m.choose({ask:'Which of these could be the area of the rectangle?',answer:ans,unit:'cm²',context:[story],clue,start:`Half the perimeter is ${h} cm. A possible area is length × breadth for two whole numbers that add up to ${h}.`,
    steps:[['Find length plus breadth.',`${P} ÷ 2 = ${h} cm`],['Find the area for each pair of whole numbers.',pairs.map(([a,b])=>`${a} × ${b} = ${a*b}`).join(', ')],['Only one of the choices is on the list.',`${ans} cm²`]]},wrong);
  }},

 {id:'p4-s3-judge-area-perimeter',family:'read:p4-022',from:[85487,110093],title:'Judge statements about area and perimeter',objective:'Work out the area and perimeter of two rectangles and decide which statement about them is true.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   const [A,B]=m.until(()=>{
    if(v===0){const area=m.r.pick([24,36,48,60,72]),f=range(area).map(i=>i+1).filter(d=>area%d===0&&d<=area/d);const [a,b]=m.r.shuffle(f).slice(0,2);return [[area/a,a],[area/b,b]] as [number,number][];}
    if(v===1){const p=m.r.pick([16,20,24,28,30]),h=p/2,a=m.r.int(1,h-1),b=m.r.int(1,h-1);return [[Math.max(a,h-a),Math.min(a,h-a)],[Math.max(b,h-b),Math.min(b,h-b)]] as [number,number][];}
    const a=m.r.int(2,12),b=m.r.int(2,12),c=m.r.int(2,12),d=m.r.int(2,12);return [[Math.max(a,b),Math.min(a,b)],[Math.max(c,d),Math.min(c,d)]] as [number,number][];
   },([x,y])=>{
    const ax=x[0]*x[1],ay=y[0]*y[1],px=x[0]+x[1],py=y[0]+y[1];
    if(x[0]>14||y[0]>14||(x[0]===y[0]&&x[1]===y[1]))return false;
    if(v===0)return ax===ay&&px!==py;
    if(v===1)return px===py&&ax!==ay;
    return ax>ay&&px<py;
   });
   const ax=A[0]*A[1],ay=B[0]*B[1],px=2*(A[0]+A[1]),py=2*(B[0]+B[1]);
   const options=['A and B have the same area and the same perimeter.','A and B have the same area but different perimeters.','A and B have the same perimeter but different areas.','A has the greater area and the greater perimeter.','A has the greater area but the shorter perimeter.','B has the greater area but the shorter perimeter.','B has the greater area and the greater perimeter.'];
   const truth=ax===ay?(px===py?0:1):px===py?2:(ax>ay?(px>py?3:4):(px>py?5:6));
   const pool=[0,1,2,3,4,5,6].filter(i=>i!==truth),pick=m.r.shuffle(pool).slice(0,3);
   const fig=figure(`Rectangle A is ${A[0]} cm long and ${A[1]} cm wide. Rectangle B is ${B[0]} cm long and ${B[1]} cm wide.`,[box(0,0,A[0],A[1],'a'),box(A[0]+2,0,B[0],B[1],'b'),txt([A[0]/2,A[1]/2],'A'),txt([A[0]+2+B[0]/2,B[1]/2],'B'),below(0,A[0],0,`${A[0]} cm`),rightOf(A[0],0,A[1],`${A[1]} cm`),below(A[0]+2,A[0]+2+B[0],0,`${B[0]} cm`),rightOf(A[0]+2+B[0],0,B[1],`${B[1]} cm`)]);
   return m.choose({ask:'Which statement is true?',answer:options[truth],context:['Rectangle A and Rectangle B are shown with their sides.'],picture:fig,
    clue:'Work out the area and the perimeter of each rectangle. Then compare them.',start:`Rectangle A: area ${A[0]} × ${A[1]}, perimeter 2 × (${A[0]} + ${A[1]}).`,
    steps:[['Find the area and perimeter of A.',`${A[0]} × ${A[1]} = ${ax} cm²; 2 × (${A[0]} + ${A[1]}) = ${px} cm`],['Find the area and perimeter of B.',`${B[0]} × ${B[1]} = ${ay} cm²; 2 × (${B[0]} + ${B[1]}) = ${py} cm`],['Compare them.',options[truth]]]},pick.map(i=>options[i]),4);
  }},

 {id:'p4-s3-area-and-side-difference',family:'read:p4-035',from:[84823,114636],title:'Rectangle sides from its area and how much longer one side is',objective:'List factor pairs of the area and choose the pair whose sides differ by the stated amount.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),clue='List the pairs of whole numbers that multiply to give the area. Find the pair whose difference is the one in the question.';
   if(v===2){
    const [s,i,j]=m.until(()=>[m.r.int(2,5),m.r.int(1,5),m.r.int(2,7)],([,i,j])=>j>i&&j-i<=3),n=i*j,b=s*i,L=s*j,d=L-b,A=n*s*s,P=2*(L+b);
    return m.ask({ask:'Find the perimeter of the rectangle.',answer:P,unit:'cm',
     context:[`A rectangular piece of card is cut into ${n} squares, each ${s} cm by ${s} cm. No card is left over.`,`The length of the card is ${d} cm more than its breadth.`],
     clue:'Find the area of the card from the squares. Then list pairs of numbers that multiply to the area.',start:`The area is ${n} squares of ${s} × ${s}.`,
     steps:[['Find the area of one square.',`${s} × ${s} = ${s*s} cm²`],['Find the area of the card.',`${n} × ${s*s} = ${A} cm²`],[`Find length × breadth = ${A} where length is ${d} more than breadth. Try the pairs.`,`${b} × ${L} = ${A}, and ${L} − ${b} = ${d}`],['Find the perimeter.',`2 × (${L} + ${b}) = ${P} cm`]],
     slips:[{value:A,slip:'the area was given',say:'That is the area. Find the sides first, then add them for the perimeter.'},{value:L+b,slip:'the length and breadth were added only once',say:'A perimeter goes all the way round: double length plus breadth.'}]});
   }
   const [b,d]=m.until(()=>[m.r.int(3,12),m.r.int(1,5)],([b,d])=>b>=3&&(b+d)<=20),L=b+d,A=b*L;
   const fig=figure(`A rectangle with an area of ${A} cm². Its sides are not given.`,[box(0,0,L,b,'a'),txt([L/2,b/2],`${A} cm²`)]);
   if(v===0){
    return m.ask({ask:'Find the length of the rectangle.',answer:L,unit:'cm',context:[`The area of a rectangle is ${A} cm².`,`Its length is ${d} cm longer than its breadth.`],picture:fig,clue,start:`List the pairs of whole numbers that multiply to ${A}. Look for the pair whose sides are ${d} cm apart.`,
     steps:[['List the whole-number pairs that multiply to give the area.',range(A).map(x=>x+1).filter(x=>x<=A/x&&A%x===0).map(x=>`${x} × ${A/x}`).join(', ')],['Choose the pair whose sides differ by '+d+' cm.',`${L} − ${b} = ${d}`],['The longer side is the length.',`${L} cm`]],
     slips:[{value:b,slip:'the breadth was given',say:'That is the shorter side. The length is the longer one.'},{value:2*(L+b),slip:'the perimeter was given',say:'The question asks for the length only.'}]});
   }
   return m.ask({ask:'Find the perimeter of the rectangle.',answer:2*(L+b),unit:'cm',context:[`The area of a rectangle is ${A} cm².`,`Its length is ${d} cm longer than its breadth.`],picture:fig,clue,start:`List pairs of whole numbers that multiply to ${A}. Look for sides ${d} cm apart.`,
    steps:[['List the whole-number pairs that multiply to give the area.',range(A).map(x=>x+1).filter(x=>x<=A/x&&A%x===0).map(x=>`${x} × ${A/x}`).join(', ')],['Choose the pair whose sides differ by '+d+' cm.',`${b} and ${L}`],['Find the perimeter.',`2 × (${L} + ${b}) = ${2*(L+b)} cm`]],
    slips:[{value:L+b,slip:'length and breadth were added only once',say:'A perimeter goes all the way round: double length plus breadth.'},{value:A,slip:'the area was given',say:'That is the area. Find the sides first, then the perimeter.'}]});
  }},

 {id:'p4-s3-corner-square-removed',family:'read:p4-036',from:[7955,60096],title:'A square with a corner square removed',objective:'Use the perimeter of the L-shaped part to find the big square, then the square that was removed.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2),S=m.r.int(7,16),d=m.r.int(2,S-3),sh=S*S-d*d,P=4*S;
   const pic=figure('A big square with a smaller square cut from one corner. The L-shaped part left is shaded. The small square is not shaded.',[box(0,0,S,S,'shade'),box(S-d,S-d,d,d,'paper'),txt([S-d/2,S-d/2],'?')]);
   const ctx=['A small square is cut from the corner of a big square.',`The shaded part that is left has a perimeter of ${P} cm and an area of ${sh} cm².`];
   const clue='Cutting a square from a corner does not change the perimeter. So the shaded part has the same perimeter as the big square.';
   const steps:Step[]=[['The shaded part has the same perimeter as the big square. Find the big square’s side.',`${P} ÷ 4 = ${S} cm`],['Find the area of the big square.',`${S} × ${S} = ${S*S} cm²`],['Take the shaded area away to find the area of the small square.',`${S*S} − ${sh} = ${d*d} cm²`]];
   if(v===0)return m.ask({ask:'Find the area of the unshaded square.',answer:d*d,unit:'cm²',context:ctx,picture:pic,clue,start:`The perimeter of the shaded part is ${P} cm. A square has four equal sides. Use this to find the big square’s side.`,steps,
    slips:[{value:S*S,slip:'the area of the big square was given',say:'That is the whole square. Take the shaded part away to find the small one.'},{value:sh,slip:'the shaded area was given',say:'That is the shaded part. The question asks for the unshaded square.'}]});
   return m.ask({ask:'Find the length of one side of the unshaded square.',answer:d,unit:'cm',context:ctx,picture:pic,clue,start:`The perimeter of the shaded part is ${P} cm. A square has four equal sides. Use this to find the big square’s side.`,steps:[...steps,['Find the side of the small square.',`${d} × ${d} = ${d*d}, so the side is ${d} cm`]],
    slips:[{value:d*d,slip:'the area was given as the side',say:'That is the area of the small square. Find the number that multiplies by itself to give it.'},{value:S,slip:'the big square’s side was given',say:'That is the big square. The question asks about the unshaded one.'}]});
  }},

 {id:'p4-s3-perimeter-equals-area',family:'read:p4-055',from:[99296,87549],title:'A perimeter and an area with the same number',objective:'Use the fact that a perimeter and an area are the same number to find a side.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),note='The two numbers are the same: for example, 12 cm and 12 cm².';
   if(v===0){
    const sets=[[2,4,6,8],[3,4,5,10],[1,4,8,12],[4,5,6,9]],opts=m.r.pick(sets);
    return m.choose({ask:'What is the length of one side of the square?',answer:4,unit:'cm',context:['The perimeter of a square, in cm, is the same number as its area, in cm².',note],
     clue:'Try each choice: find the square’s perimeter and its area, and see when they are the same number.',start:'Try a side of 2 cm: the perimeter is 4 × 2 and the area is 2 × 2.',
     steps:[['Try each side. Find the perimeter and the area.',opts.map(s=>`${s} cm: ${4*s} and ${s*s}`).join('; ')],['Only one side gives the same number for both.','4 cm: 4 × 4 = 16 and 4 × 4 = 16']],
     slips:[{value:8,slip:'a side that was too long was picked',say:'With a side of 8 cm the area is 64 but the perimeter is only 32.'},{value:2,slip:'a side that was too short was picked',say:'With a side of 2 cm the perimeter is 8 but the area is only 4.'}]},opts.filter(x=>x!==4));
   }
   const s=m.r.pick([4,6,8,10]),P=s*s;
   if(v===1){
    const [L,B]=m.until(()=>{const B=m.r.int(2,Math.floor(P/2)-3);return [P/2-B,B];},([L,B])=>L>B+1&&B>=2&&L<=3*s+4);
    return m.ask({ask:'Find the length of one side of Square B.',answer:s,unit:'cm',context:['Rectangle A and Square B are shown.','The perimeter of Rectangle A, in cm, is the same number as the area of Square B, in cm².',note],
     picture:figure(`Rectangle A is ${L} cm long and ${B} cm wide. Square B is drawn beside it with its side not given.`,[box(0,0,L,B,'a'),box(L+3,0,s,s,'b'),txt([L/2,B/2],'A'),below(0,L,0,`${L} cm`),leftOf(0,0,B,`${B} cm`)]),
     clue:'Find the perimeter of the rectangle. That number is the area of the square. Then find the side that multiplies by itself to give it.',start:`The perimeter of Rectangle A is 2 × (${L} + ${B}).`,
     steps:[['Find the perimeter of Rectangle A.',`2 × (${L} + ${B}) = ${P}`],['The area of Square B is the same number.',`${P} cm²`],['Find the side: which number times itself gives this?',`${s} × ${s} = ${P}, so the side is ${s} cm`]],
     slips:[{value:P,slip:'the area was given as the side',say:'That is the area of the square. Find the number that multiplies by itself to give it.'},{value:P/4,slip:'the perimeter was divided by 4',say:'The perimeter of A is the area of B, not the perimeter of B.'}]});
   }
   const B=m.r.int(2,Math.floor(P/4)-1),L=P/2-B;
   return m.ask({ask:'Find the length of Rectangle A.',answer:L,unit:'cm',context:['Rectangle A and Square B are shown.','The perimeter of Rectangle A, in cm, is the same number as the area of Square B, in cm².',note],
    picture:figure(`Square B has sides of ${s} cm. Rectangle A is ${B} cm wide. Its length is not given.`,[box(0,0,s,s,'b'),box(s+3,0,L,B,'a'),txt([s/2,s/2],'B'),txt([s+3+L/2,B/2],'A'),below(0,s,0,`${s} cm`),leftOf(s+3,0,B,`${B} cm`)]),
    clue:'Find the area of the square. The perimeter of the rectangle is the same number. Half of it is length plus breadth.',start:`The area of Square B is ${s} × ${s}.`,
    steps:[['Find the area of Square B.',`${s} × ${s} = ${P} cm²`],['The perimeter of Rectangle A is the same number.',`${P} cm`],['Find length plus breadth.',`${P} ÷ 2 = ${P/2} cm`],['Take the breadth away.',`${P/2} − ${B} = ${L} cm`]],
    slips:[{value:P/2,slip:'the breadth was not taken away',say:'That is length plus breadth. Take the breadth away.'},{value:P-B,slip:'the perimeter was not halved',say:'Length plus breadth is half the perimeter.'}]});
  }},

 {id:'p4-s3-square-folded-twice',family:'read:p4-056',from:[9418,102347],title:'A square folded twice into a smaller square',objective:'Double the folded square’s side to find the original square, then find its perimeter or area.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),f=m.r.int(2,9),big=2*f,A=f*f;
   const pic=figure(`Figure 1 is a square piece of paper with two dashed fold lines through its middle. Figure 2 is the paper folded once, a rectangle. Figure 3 is the paper folded twice, a small square.`,[
    box(0,0,big,big,'a'),{k:'line',p:[[f,0],[f,big]],dash:true},{k:'line',p:[[0,f],[big,f]],dash:true},txt([big/2,0],'Figure 1',0,-14),
    box(big+f/2,0,big,f,'b'),{k:'line',p:[[big+f/2+f,0],[big+f/2+f,f]],dash:true},txt([big+f/2+f,0],'Figure 2',0,-14),
    box(2*big+f,0,f,f,'c'),txt([2*big+f+f/2,0],'Figure 3',0,-14)]);
   const intro='A square piece of paper is folded in half, and then in half again, to make a smaller square.';
   const clue='Each fold halves one side of the paper. Two folds halve both sides, so the original side is double the folded side. Do not double the area.';
   const find:Step[]=[['Find the side of the small square.',`${f} × ${f} = ${A}, so the side is ${f} cm`],['Two folds halved the sides. Double it to find the side of the paper.',`2 × ${f} = ${big} cm`]];
   if(v===0)return m.ask({ask:'What is the perimeter of the paper before it was folded?',answer:4*big,unit:'cm',context:[intro,`The area of the small square is ${A} cm².`],picture:pic,clue,start:`Which number times itself gives ${A}? That is the side of the small square.`,steps:[...find,['Find the perimeter of the paper.',`4 × ${big} = ${4*big} cm`]],
    slips:[{value:4*f,slip:'the perimeter of the folded square was given',say:'That is the small square. The paper before folding is bigger.'},{value:4*A,slip:'the area was doubled instead of the side',say:'Double the side of the square, not its area.'}]});
   if(v===1)return m.ask({ask:'What is the area of the paper before it was folded?',answer:big*big,unit:'cm²',context:[intro,`The area of the small square is ${A} cm².`],picture:pic,clue,start:`Which number times itself gives ${A}? That is the side of the small square.`,steps:[...find,['Find the area of the paper.',`${big} × ${big} = ${big*big} cm²`]],
    slips:[{value:2*A,slip:'the area was only doubled',say:'The area is multiplied by 4, because both sides are doubled. Find the side first.'},{value:big,slip:'the side of the paper was given',say:'That is the side. The question asks for the area.'}]});
   return m.ask({ask:'What is the area of the paper before it was folded?',answer:big*big,unit:'cm²',context:[intro,`The perimeter of the small square is ${4*f} cm.`],picture:pic,clue,start:`A square has 4 equal sides. Divide ${4*f} by 4 to find the side of the small square.`,
    steps:[['Find the side of the small square.',`${4*f} ÷ 4 = ${f} cm`],find[1],['Find the area of the paper.',`${big} × ${big} = ${big*big} cm²`]],
    slips:[{value:A,slip:'the area of the small square was given',say:'That is the small square. The paper before folding has sides twice as long.'},{value:2*A,slip:'the area was only doubled',say:'Both sides are doubled, so the area is 4 times as much.'}]});
  }},

 {id:'p4-s3-paths-across-field',family:'read:p4-057',from:[82078,105137],title:'Area left after paths cross a rectangle',objective:'Slide the paths to the edge, or add back the crossing once, to find the area left or the area of the paths.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),L=m.r.int(18,36),B=m.r.int(10,20),w=m.r.int(2,4),x=m.r.int(3,L-w-3),y=m.r.int(3,B-w-3);
   const field=(paths:FigureItem[],what:string,labels:FigureItem[])=>figure(what,[box(0,0,L,B,'a'),...paths,below(0,L,0,`${L} m`),leftOf(0,0,B,`${B} m`),...labels]);
   if(v===0){
    const rest=(L-w)*(B-w);
    return m.ask({ask:'Find the area of the field that is not covered by the paths.',answer:rest,unit:'m²',context:[`A rectangular field is ${L} m long and ${B} m wide.`,`Two paths, each ${w} m wide, cross the field. One path runs along the length of the field and the other runs across its width. Each goes from one edge to the opposite edge.`],
     picture:field([box(x,0,w,B,'shade'),box(0,y,L,w,'shade')],`A field ${L} m long and ${B} m wide with two shaded paths, ${w} m wide, crossing each other. One runs the length, the other the width.`,[above(x,x+w,B,`${w} m`)]),
     clue:'Slide the paths to the edges of the field. The part left is a rectangle that is shorter and narrower by the width of a path.',start:`Take one path’s width, ${w} m, off the length and off the breadth.`,
     steps:[['Slide the paths to the edges. The length of the rest is the length less one path’s width.',`${L} − ${w} = ${L-w} m`],['The breadth of the rest is the breadth less one path’s width.',`${B} − ${w} = ${B-w} m`],['Find the area that is left.',`${L-w} × ${B-w} = ${rest} m²`]],
     slips:[{value:(L-2*w)*(B-2*w),slip:'the path width was taken away twice from each side',say:'The paths were slid together to one edge, so take its width away only once.'},{value:L*B-w*L-w*B,slip:'the crossing was taken away twice',say:'The crossing was counted in both paths. Add it back once.'}]});
   }
   if(v===1){
    const vert=m.r.pick([true,false]),rest=vert?(L-w)*B:L*(B-w);
    return m.ask({ask:'Find the area of the field that is not covered by the path.',answer:rest,unit:'m²',context:[`A rectangular field is ${L} m long and ${B} m wide.`,`A path ${w} m wide goes straight across the field, from one side to the other, ${vert?'parallel to the shorter sides':'parallel to the longer sides'}.`],
     picture:field([vert?box(x,0,w,B,'shade'):box(0,y,L,w,'shade')],`A field ${L} m long and ${B} m wide with one shaded path ${w} m wide going straight across ${vert?'from top to bottom':'from left to right'}.`,[vert?above(x,x+w,B,`${w} m`):rightOf(L,y,y+w,`${w} m`)]),
     clue:'Slide the path to one edge. The part left is a rectangle.',start:`The path takes ${w} m off the ${vert?'length':'breadth'}.`,
     steps:[vert?['Slide the path to the edge. The length left is the length less the path’s width.',`${L} − ${w} = ${L-w} m`]:['Slide the path to the edge. The breadth left is the breadth less the path’s width.',`${B} − ${w} = ${B-w} m`],['Find the area left.',vert?`${L-w} × ${B} = ${rest} m²`:`${L} × ${B-w} = ${rest} m²`]],
     slips:[{value:vert?(L-w)*(B-w):(L-w)*(B-w),slip:'the width was taken from both the length and the breadth',say:'The path goes across one way only. Take its width from one side.'},{value:L*B,slip:'the whole field was given',say:'The path is not part of the area asked for. Take it away.'}]});
   }
   const paths=w*L+w*B-w*w;
   return m.ask({ask:'Find the total area covered by the two paths.',answer:paths,unit:'m²',context:[`A rectangular field is ${L} m long and ${B} m wide.`,`Two paths, each ${w} m wide, cross the field. One path runs along the length of the field and the other runs across its width. Each goes from one edge to the opposite edge.`],
    picture:field([box(x,0,w,B,'shade'),box(0,y,L,w,'shade')],`A field ${L} m long and ${B} m wide with two shaded paths, ${w} m wide, crossing each other.`,[above(x,x+w,B,`${w} m`)]),
    clue:'Add the areas of both paths. The square where they cross was counted twice, so take it away once.',start:`One path is ${L} m by ${w} m. The other is ${B} m by ${w} m.`,
    steps:[['Find the area of the path along the length.',`${L} × ${w} = ${L*w} m²`],['Find the area of the path along the breadth.',`${B} × ${w} = ${B*w} m²`],['Find the area of the crossing, counted twice.',`${w} × ${w} = ${w*w} m²`],['Add the paths and take the crossing away once.',`${L*w} + ${B*w} − ${w*w} = ${paths} m²`]],
    slips:[{value:w*L+w*B,slip:'the crossing was counted twice',say:'The crossing is part of both paths. Take it away once.'},{value:w*L+w*B-2*w*w,slip:'the crossing was taken away twice',say:'Take the crossing away only once.'}]});
  }},

 {id:'p4-s3-snail-over-bricks',family:'read:p4-058',from:[73289,73308],title:'A path over a row of equal square blocks',objective:'Find a block’s side from the total area, then count the sides travelled up, across, down and over the gaps.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const ends=m.variant(2)===0,n=m.r.pick([3,4,5,6]),s=m.r.pick([10,12,15,20,25,30,40]),total=n*s*s,x0=ends?s:0,gaps=n-1+(ends?2:0),dist=3*n*s+gaps*s;
   const pts:Pt[]=[[0,0]];
   for(let i=0;i<n;i++){const x=x0+i*2*s;pts.push([x,0],[x,s],[x+s,s],[x+s,0]);}
   pts.push([x0+(n-1)*2*s+s+(ends?s:0),0]);
   const items:FigureItem[]=[...range(n).map(i=>box(x0+i*2*s,0,s,s,'a')),{k:'line',p:[[0,0],[x0+(n-1)*2*s+s+(ends?s:0),0]],thin:true},{k:'line',p:pts,arrow:true},txt([0,0],'A',-10,-12),txt(pts[pts.length-1],'B',10,-12)];
   return m.pair({ask:'(a) Find the area of one brick. (b) Find the distance the snail travels from A to B.',
    context:[`A snail climbs over ${n} identical square bricks in a row, from A to B. It goes up the side of each brick, across the top and down the other side.`,`The distance between 2 bricks is the same as the side of one brick.${ends?' A is one brick side from the first brick, and B is one brick side from the last brick.':' A is at the first brick, and B is at the last brick.'}`,`The total area of the ${n} bricks is ${total} cm².`],
    picture:figure(`A row of ${n} identical square bricks with gaps between them. A snail’s path runs from A, up, across and down each brick, to B.`,items),
    clue:'Divide the total area by the number of bricks. Then count how many brick sides the snail travels.',start:`The area of one brick is ${total} ÷ ${n}.`,
    steps:[['(a) Find the area of one brick.',`${total} ÷ ${n} = ${s*s} cm²`],['Find the side: which number times itself gives this?',`${s} × ${s} = ${s*s}, so the side is ${s} cm`],[`Each brick: 1 side up, 1 across, 1 down. That is ${3*n} sides. Count the gaps.`,`${n-1} between the bricks${ends?', 2 at the ends':''} = ${gaps} sides`],['(b) Find the distance.',`(${3*n} + ${gaps}) × ${s} = ${dist} cm`]]},[s*s,dist],['(a) Area of one brick (cm²)','(b) Distance (cm)']);
  }},

 {id:'p4-s3-fold-and-cut',family:'read:p4-079',from:[106696],title:'Area of paper left after folding and cutting a corner',objective:'Count the layers of the folded paper, since a cut through every layer takes a piece out of each one.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const twice=m.variant(2)===0,layers=twice?4:2,[hx,hy]=m.until(()=>[m.r.int(4,10),m.r.int(4,9)],([x,y])=>x>y),L=2*hx,B=twice?2*hy:hy,fh=twice?hy:B,a=m.r.int(1,Math.max(1,Math.floor(hx/2))+1),b=m.r.int(1,Math.max(1,Math.floor(fh/2))+1),cut=a*b,rest=L*B-layers*cut;
   const fold=twice?'in half, and then in half again, so that the folds are at right angles':'in half once';
   const pic=figure(`The folded paper, ${hx} cm long and ${fh} cm wide. A shaded rectangle ${a} cm by ${b} cm is cut off at the bottom left corner. ${twice?'The folds are along the top and the right side.':'The fold is along the right side.'}`,[box(0,0,hx,fh,'a'),box(0,0,a,b,'shade'),rightOf(hx,0,fh,`${fh} cm`),above(0,hx,fh,`${hx} cm`),below(0,a,0,`${a} cm`),leftOf(0,0,b,`${b} cm`),txt([hx,fh/2],'fold',-22,0)]);
   return m.ask({ask:'Find the area of the paper that is left when it is opened out.',answer:rest,unit:'cm²',
    context:[`A rectangular piece of paper is ${L} cm long and ${B} cm wide. It is folded ${fold}.`,`A rectangle ${a} cm by ${b} cm is cut off one corner of the folded paper, through all the layers.`],
    picture:pic,clue:`A cut through ${layers} layers makes ${layers} holes of the same size. Find the area of one cut piece and multiply it by the number of layers.`,start:`The cut piece is ${a} cm by ${b} cm. How many layers does the cut go through?`,
    steps:[['Find the area of the whole paper.',`${L} × ${B} = ${L*B} cm²`],['Find the area of the piece cut from the folded paper.',`${a} × ${b} = ${cut} cm²`],[`The cut went through ${layers} layers, so ${layers} pieces are gone.`,`${layers} × ${cut} = ${layers*cut} cm²`],['Take them away from the whole paper.',`${L*B} − ${layers*cut} = ${rest} cm²`]],
    slips:[{value:L*B-cut,slip:'only one cut piece was taken away',say:`The cut went through ${layers} layers, so ${layers} pieces were taken out.`},{value:layers*cut,slip:'the area removed was given',say:'That is the area taken away. The question asks for the paper left.'}]});
  }},

 {id:'p4-s3-whole-pieces-to-cover',family:'read:p4-080',from:[93557],title:'Whole square pieces needed to cover a rectangle',objective:'Divide each side by the piece’s side and round up, because part of a row still needs a whole piece.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2),[s,L,B]=m.until(()=>{const s=m.r.pick([3,4,5,6]);return [s,m.r.int(4*s,12*s),m.r.int(3*s,9*s)];},([s,L,B])=>(L%s!==0||B%s!==0)&&L>B),nl=Math.ceil(L/s),nb=Math.ceil(B/s),n=nl*nb;
   const pic=figure(`A rectangle ${L} m long and ${B} m wide.`,[box(0,0,L,B,'a'),below(0,L,0,`${L} m`),rightOf(L,0,B,`${B} m`)]);
   const clue='Pieces are whole. If the last piece in a row is only partly needed, it is still one more piece. Round up for the length and for the breadth.';
   const steps:Step[]=[['Find how many pieces fit along the length. Round up.',`${L} ÷ ${s} = ${plain2(L/s)}, so ${nl} pieces`],['Find how many pieces fit along the breadth. Round up.',`${B} ÷ ${s} = ${plain2(B/s)}, so ${nb} pieces`],['Multiply the two numbers.',`${nl} × ${nb} = ${n}`]];
   const slips=[{value:Math.floor(L/s)*Math.floor(B/s),slip:'the numbers were rounded down',say:'A part of a row still needs a whole piece. Round up.'},{value:Math.ceil(L*B/(s*s)),slip:'the areas were divided',say:'The pieces are laid in rows, so a part of a row wastes some of a piece. Count the pieces along each side and round up.'}];
   if(v===0)return m.ask({ask:'How many pieces of grass carpet are needed to cover the whole field?',answer:n,context:[`A rectangular field is ${L} m long and ${B} m wide.`,`Square pieces of grass carpet, each with sides of ${s} m, are laid in rows with no gaps and no overlaps. A piece may stick out over the edge of the field.`],picture:pic,clue,start:`Count the pieces along the length: ${L} ÷ ${s}. Is the answer a whole number?`,steps,slips});
   const price=m.r.int(3,9);
   return m.ask({ask:'How much do all the mats cost?',answer:n*price,unit:'dollars',context:[`A rectangular floor is ${L} m long and ${B} m wide. It is covered with square mats, each with sides of ${s} m, laid in rows with no gaps and no overlaps. A mat may stick out over the edge.`,`Each mat costs $${price}.`],picture:pic,clue,start:`First count the mats needed along the length: ${L} ÷ ${s}.`,
    steps:[...steps,['Find the cost.',`${n} × $${price} = $${n*price}`]],slips:slips.map(x=>({...x,value:Number(x.value)*price}))});
  }},

 {id:'p4-s3-two-rectangles-shared-side',family:'read:p4-081',from:[17956],title:'A shared side from two areas and a difference in breadth',objective:'Use the difference in area and the difference in breadth to find a shared length, then the rest of the figure.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2),[l,bq,d]=m.until(()=>[m.r.int(4,12),m.r.int(2,6),m.r.int(1,4)],([l,bq,d])=>l+bq*2+d<=24&&l>bq+d),br=bq+d,H=bq+br,Aq=l*bq,Ar=l*br,P=2*(l+H+H),SA=H*H;
   const pic=figure('A big rectangle made of rectangle Q on top of rectangle R on the left, and a square S on the right. Q and R have the same length. The square is as tall as Q and R together.',[box(0,br,l,bq,'a'),box(0,0,l,br,'b'),box(l,0,H,H,'c'),txt([l/2,br+bq/2],'Q'),txt([l/2,br/2],'R'),txt([l+H/2,H/2],'S')]);
   const ctx=['A big rectangle is made of square S and rectangles Q and R.','Q and R have the same length. Q is above R. The square is as tall as Q and R together.',`The area of Q is ${Aq} cm² and the area of R is ${Ar} cm².`,`The breadth of R is ${d} cm more than the breadth of Q.`];
   const steps:Step[]=[['Q and R have the same length. The difference in their areas comes from the difference in breadth.',`${Ar} − ${Aq} = ${Ar-Aq} cm²`],['Divide by the difference in breadth to find the shared length.',`${Ar-Aq} ÷ ${d} = ${l} cm`],['Find the breadths of Q and R.',`${Aq} ÷ ${l} = ${bq} cm, ${Ar} ÷ ${l} = ${br} cm`],['The square’s side is the breadth of Q and R together.',`${bq} + ${br} = ${H} cm`]];
   const clue='The extra area of R comes from its extra breadth. Divide that extra area by the extra breadth.';
   if(v===0)return m.ask({ask:'Find the perimeter of the big rectangle.',answer:P,unit:'cm',context:ctx,picture:pic,clue,start:`The areas of Q and R differ by ${Ar} − ${Aq}, and the breadths differ by ${d} cm.`,steps:[...steps,['The big rectangle is as long as '+l+' + '+H+' and as tall as '+H+'. Find its perimeter.',`2 × (${l+H} + ${H}) = ${P} cm`]],
    slips:[{value:l,slip:'the shared length was given',say:'That is only the length of Q and R. Find the whole rectangle’s perimeter.'},{value:2*(l+H),slip:'the perimeter of Q and R together was given',say:'The big rectangle also includes the square on the right.'}]});
   return m.ask({ask:'Find the area of square S.',answer:SA,unit:'cm²',context:ctx,picture:pic,clue,start:`The areas of Q and R differ by ${Ar} − ${Aq}, and the breadths differ by ${d} cm.`,steps:[...steps,['Find the area of the square.',`${H} × ${H} = ${SA} cm²`]],
    slips:[{value:H,slip:'the side of the square was given',say:'That is the side. The question asks for the area.'},{value:Aq+Ar,slip:'the areas of Q and R were added',say:'Q and R are not the square. Find the square’s side first, then multiply it by itself.'}]});
  }},

 {id:'p4-s3-flags-around-square',family:'read:p4-082',from:[18235],title:'Flags around a square field with one at every corner',objective:'Count the flags on each side when each corner flag is shared by two sides.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2),n=m.r.int(4,24),total=4*(n-1);
   if(v===0)return m.ask({ask:'How many flags are there on each side of the field?',answer:n,
    context:[`${total} flags are placed round a square field, at equal distances apart.`,'There is a flag at every corner. Each side has the same number of flags.'],
    clue:'A flag at a corner belongs to two sides. If each side is counted separately, every corner flag is counted twice.',start:`Share the ${total} flags between the four sides.`,
    steps:[['Find the number of flags for each side, not counting one corner flag.',`${total} ÷ 4 = ${n-1}`],['Add the corner flag at the end of the side.',`${n-1} + 1 = ${n}`]],
    slips:[{value:n-1,slip:'the corner flag was left out',say:'Each side also has a flag at the corner where it ends. Add 1.'},{value:total/4+2,slip:'too many flags were added',say:'Each side has one flag at each end, but one of them is counted with the next side. Add only 1.'}]});
   return m.ask({ask:'How many flags are there altogether?',answer:total,
    context:[`Flags are placed round a square field, at equal distances apart. There is a flag at every corner.`,`There are ${n} flags on each side of the field, counting the flags at both corners.`],
    clue:'A flag at a corner belongs to two sides. Do not count it twice.',start:`Each side has ${n} flags, but the corner flags are shared. Each side has ${n-1} flags that are not counted with the next side.`,
    steps:[['Find the flags on one side, not counting one corner.',`${n} − 1 = ${n-1}`],['There are 4 sides.',`4 × ${n-1} = ${total}`]],
    slips:[{value:4*n,slip:'the corner flags were counted twice',say:'Each corner flag belongs to two sides. 4 × the number on a side counts the corners twice.'},{value:4*n-8,slip:'too many corner flags were taken away',say:'There are 4 corners, and each is counted twice, so take away only 4.'}]});
  }},
];
function plain2(n:number){return Number(n.toFixed(2)).toString();}
export default define(4,PATTERNS);
