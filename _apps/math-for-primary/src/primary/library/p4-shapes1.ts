import {define,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {NAMES,num,type Step} from '../core/kit';

/** Primary 4 area and perimeter: joined rectangles and squares, relations between sides, wire and paper. */

const bottom=(x0:number,x1:number,y:number,t:string):FigureItem=>({k:'side',a:[x0,y],b:[x1,y],t,flip:true,bar:t==='?'});
const top=(x0:number,x1:number,y:number,t:string):FigureItem=>({k:'side',a:[x0,y],b:[x1,y],t});
const left=(y0:number,y1:number,x:number,t:string):FigureItem=>({k:'side',a:[x,y0],b:[x,y1],t,bar:t==='?'});
const right=(y0:number,y1:number,x:number,t:string):FigureItem=>({k:'side',a:[x,y0],b:[x,y1],t,flip:true,bar:t==='?'});
const box=(x:number,y:number,w:number,h:number,fill:'a'|'b'|'c'|'shade'|'paper'|'none'='a'):FigureItem=>({k:'poly',p:rect(x,y,w,h),fill});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const TIMES=(k:number)=>k===2?'twice':`${k} times`;

const PATTERNS:Pattern[]=[
 {id:'p4-tiles-total-area',family:'area-perimeter:F034',from:[3208,109299],title:'Perimeter of identical rectangles from their total area',objective:'Use the total area of identical rectangles and the ratio of their sides to find the perimeter of the figure.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3);
   if(v<2){
    const k=m.r.pick([2,3]),b=m.r.int(2,6),l=k*b;
    let n:number,A:number,P:number,items:FigureItem[],label:string,outer:[number,number];
    if(v===0){
     n=m.r.pick([2,3,4]);A=n*l*b;const row=m.r.pick([true,false]);
     outer=row?[n*l,b]:[l,n*b];P=2*(outer[0]+outer[1]);
     items=range(n).map(i=>row?box(i*l,0,l,b,i%2?'b':'a'):box(0,i*b,l,b,i%2?'b':'a'));
     label=`${n} identical rectangles joined ${row?'side by side in a row':'one above another in a column'}. The length of each rectangle is ${TIMES(k)} its breadth.`;
    }else{
     n=k+1;A=n*l*b;outer=[(k+1)*b,k*b];P=2*(outer[0]+outer[1]);
     items=[...range(k).map(i=>box(0,i*b,l,b,'a')),box(l,0,b,l,'b')];
     label=`${n} identical rectangles. ${k} of them lie one above another, and 1 more stands beside them. The length of each rectangle is ${TIMES(k)} its breadth.`;
    }
    const one=A/n,sq=one/k;
    const around=v===0?`${outer[0]} + ${outer[1]} + ${outer[0]} + ${outer[1]} = ${P} cm`:`2 × (${outer[0]} + ${outer[1]}) = ${P} cm`;
    return m.ask({ask:'Find the perimeter of the figure.',answer:P,unit:'cm',context:[`The figure is made of ${n} identical rectangles. The length of each rectangle is ${TIMES(k)} its breadth.`,`The total area of the figure is ${A} cm².`],picture:figure(label,items),
     clue:'A rectangle that is a few times as long as it is wide can be cut into equal squares.',start:`Divide the total area by the number of rectangles. One rectangle is ${k} squares as long as it is wide.`,
     steps:[['Find the area of one rectangle.',`${A} ÷ ${n} = ${one} cm²`],[`The length is ${TIMES(k)} the breadth, so one rectangle is ${k} equal squares. Find the area of one square.`,`${one} ÷ ${k} = ${sq} cm²`],['Find the breadth: which number times itself gives this area?',`${b} × ${b} = ${sq}`],['Find the length.',`${k} × ${b} = ${l} cm`],['Add the sides on the outside of the figure.',around]] as Step[],
     slips:[{value:n*2*(l+b),slip:'the perimeters of all the rectangles were added',say:'Some sides are inside the figure. Only add the sides on the outside.'},{value:2*(l+b),slip:'the perimeter of one rectangle was found',say:'That is the perimeter of one rectangle. Find the outside of the whole figure.'},{value:l*b,slip:'the area of one rectangle was given',say:'That is an area. The question asks for a perimeter.'}]});
   }
   const n=m.r.pick([2,3,4]),j=m.r.int(2,6),s=n*j,A=s*s,w=s/n,P=2*(s+w);
   return m.ask({ask:'Find the perimeter of one rectangle.',answer:P,unit:'cm',context:[`A square is cut into ${n} identical rectangles.`,`The area of the square is ${A} cm².`],
    picture:figure(`A square cut by ${n-1} straight line${n>2?'s':''} into ${n} identical rectangles standing side by side.`,range(n).map(i=>box(i*w,0,w,s,i%2?'b':'a'))),
    clue:'The side of a square is the number that gives its area when multiplied by itself.',start:`Find the side of the square. Then find how long and how wide one rectangle is.`,
    steps:[['Find the side of the square.',`${s} × ${s} = ${A}, so the side is ${s} cm`],['The cut lines share the side equally.',`${s} ÷ ${n} = ${w} cm`],['One rectangle is as long as the square and this wide. Find its perimeter.',`2 × (${s} + ${w}) = ${P} cm`]],
    slips:[{value:4*s,slip:'the perimeter of the square was found',say:'That is the perimeter of the whole square. One rectangle is narrower.'},{value:2*(s+s),slip:'the rectangle was treated as a square',say:`The rectangle is only ${w} cm wide.`}]});
  }},
 {id:'p4-identical-rectangles-layout',family:'area-perimeter:F015',from:[46509,33231],title:'Area of identical rectangles in a layout',objective:'Use a marked length in a figure of identical rectangles to find the size or the area of the rectangles.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2),k=m.r.pick([2,3,4]),b=m.r.int(2,6),l=k*b,lay=m.r.pick(['side','top']),mark=m.r.pick(['span','long']),span=(k+1)*b,n=k+1;
   const items:FigureItem[]=lay==='side'?[...range(k).map(i=>box(0,i*b,l,b,'a')),box(l,0,b,l,'b')]:[box(0,0,l,b,'a'),...range(k).map(i=>box(i*b,b,b,l,'b'))];
   const marker=mark==='long'?bottom(0,l,0,`${l} cm`):lay==='side'?top(0,span,l,`${span} cm`):right(0,span,l,`${span} cm`);
   const shows=lay==='side'?`${k} rectangles lie one above another, and 1 rectangle stands beside them. The stack is as tall as the standing rectangle is long.`:`1 rectangle lies along the bottom, and ${k} rectangles stand side by side on top of it. The row is as wide as the lying rectangle is long.`;
   const what=mark==='long'?`The length of one rectangle is marked as ${l} cm.`:`The whole ${lay==='side'?'width':'height'} of the figure is marked as ${span} cm.`;
   const steps:Step[]=mark==='long'?[[`The ${k} breadths in the stack are as long as 1 length.`,`${k} breadths = ${l} cm`],['Find 1 breadth.',`${l} ÷ ${k} = ${b} cm`]]:[[`1 length is as long as ${k} breadths, so the marked ${lay==='side'?'width':'height'} is ${k} + 1 breadths.`,`${k+1} breadths = ${span} cm`],['Find 1 breadth.',`${span} ÷ ${k+1} = ${b} cm`],['Find 1 length.',`${k} × ${b} = ${l} cm`]];
   const one=l*b,all=n*one;
   const slips=[{value:v?one:all,slip:v?'only one rectangle was counted':'the area of the whole figure was found',say:v?`The figure has ${n} rectangles.`:'The question asks for one rectangle only.'},{value:mark==='long'?l:span,slip:'the marked length was used as a side of every rectangle',say:'Look at the picture. The marked length is made of several sides.'}];
   return m.ask({ask:v?'Find the area of the whole figure.':'Find the area of one rectangle.',answer:v?all:one,unit:'cm²',context:[`The figure is made of ${n} identical rectangles.`,what],
    picture:figure(`${n} identical rectangles joined into one figure. ${shows} ${what}`,[...items,marker]),
    clue:'Use the way the rectangles fit together to see how a length is made of breadths.',start:mark==='long'?`The marked ${l} cm is one length. Compare it with the ${k} breadths in the stack.`:`The marked ${span} cm is made of ${k+1} breadths.`,
    steps:[...steps,['Find the area of one rectangle.',`${l} × ${b} = ${one} cm²`] as Step,...(v?[[`Multiply by the ${n} rectangles.`,`${n} × ${one} = ${all} cm²`] as Step]:[])],slips});
  }},
 {id:'p4-rectangle-square-joined',family:'area-perimeter:F018',from:[8769,78443],title:'A rectangle and a square joined side by side',objective:'Use the areas and the shared side of a joined rectangle and square to find a length.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),s=m.r.int(3,12),L=m.until(()=>m.r.int(4,20),x=>x!==s),W=L+s,S=s*s,R=L*s,T=R+S;
   const shape=(txtLeft:string,txtRight:string,labels:FigureItem[],words:string)=>figure(`A rectangle with a square joined to its right end. They are equally tall. ${words}`,[box(0,0,L,s,'a'),box(L,0,s,s,'b'),{k:'text',at:[L/2,s/2],t:txtLeft},{k:'text',at:[L+s/2,s/2],t:txtRight},...labels]);
   if(v===0)return m.ask({ask:'Find the length of the rectangle.',answer:L,unit:'cm',context:['The figure is made of a rectangle and a square joined together.',`The area of the whole figure is ${T} cm².`,`The area of the square is ${S} cm².`],
    picture:shape('rectangle','square',[bottom(0,L,0,'?')],'The length of the rectangle is marked with a question mark.'),
    clue:'The rectangle and the square are equally tall.',start:`Take the area of the square away from the whole figure to find the area of the rectangle.`,
    steps:[['Find the area of the rectangle.',`${T} − ${S} = ${R} cm²`],['The square tells the height. Which number times itself is the square’s area?',`${s} × ${s} = ${S}, so the height is ${s} cm`],['Divide the rectangle’s area by its height.',`${R} ÷ ${s} = ${L} cm`]],
    slips:[{value:R,slip:'the area of the rectangle was given',say:'That is the area. Divide by the height to find the length.'},{value:T/s,slip:'the whole figure was divided',say:'That gives the length of the whole figure. The question asks for the rectangle only.'}]});
   if(v===1)return m.ask({ask:'Find the length of the whole figure.',answer:W,unit:'cm',context:['The figure is made of rectangle A and square B joined together.',`Rectangle A has an area of ${R} cm².`,`Square B has sides of ${s} cm.`],
    picture:shape('A','B',[top(L,W,s,`${s} cm`),bottom(0,W,0,'?')],'The side of the square is marked, and the length of the whole figure is marked with a question mark.'),
    clue:'The rectangle is as tall as the square is wide.',start:`The rectangle is ${s} cm tall and its area is ${R} cm².`,
    steps:[['Find the length of the rectangle.',`${R} ÷ ${s} = ${L} cm`],['Add the side of the square.',`${L} + ${s} = ${W} cm`]],
    slips:[{value:L,slip:'only the rectangle was found',say:'That is the rectangle. Add the square’s side to get the whole length.'},{value:R/s/s,slip:'the area was divided twice',say:'Divide the rectangle’s area by its height once.'}]});
   return m.ask({ask:'Find the length of one side of the square.',answer:s,unit:'cm',context:['A rectangle and a square are joined to make a longer rectangle.',`The whole figure is ${W} cm long and has an area of ${T} cm².`],
    picture:shape('','',[bottom(0,W,0,`${W} cm`),right(0,s,W,'?')],'The length of the whole figure is marked, and the side of the square is marked with a question mark.'),
    clue:'Everything in the figure is equally tall, so the figure is one big rectangle.',start:`The whole figure is a rectangle ${W} cm long. Its area is ${T} cm².`,
    steps:[['The height is the same all along. Divide the area by the length.',`${T} ÷ ${W} = ${s} cm`],['The height of the figure is the side of the square.',`The square has sides of ${s} cm`]],
    slips:[{value:W,slip:'the length was given',say:'That is the whole length. Divide the area by it to find the height.'},{value:S,slip:'the area of the square was given',say:'The question asks for a side, not an area.'}]});
  }},
 {id:'p4-square-rectangle-side-multiple',family:'area-perimeter:F021',from:[58833,102928],title:'Perimeter of a square and a rectangle joined',objective:'Use the stated relation between a square’s side and a rectangle’s breadth to find the perimeter of a joined figure.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2),k=m.r.pick([2,3,4]),b=m.r.int(2,6),s=k*b;
   if(v===0){
    const P=2*(2*s+b);
    return m.ask({ask:'Find the perimeter of the figure.',answer:P,unit:'cm',context:['The figure is made of Square X and Rectangle Y.',`The side of the square is ${TIMES(k)} the breadth of the rectangle.`],
     picture:figure(`Square X with Rectangle Y joined on top of it. The rectangle is as long as the square’s side. The side of the square is marked as ${s} cm.`,[box(0,0,s,s,'a'),box(0,s,s,b,'b'),{k:'text',at:[s/2,s/2],t:'X'},{k:'text',at:[s/2,s+b/2],t:'Y'},right(0,s,s,`${s} cm`)]),
     clue:'The rectangle’s length is a side of the square. Its breadth comes from the square’s side.',start:`The square’s side is ${s} cm. Divide it by ${k} to find the breadth.`,
     steps:[['Find the breadth of the rectangle.',`${s} ÷ ${k} = ${b} cm`],['The whole figure is a rectangle as wide as the square. Find its height.',`${s} + ${b} = ${s+b} cm`],['Find the perimeter.',`2 × (${s} + ${s+b}) = ${P} cm`]],
     slips:[{value:4*s+2*(s+b),slip:'the perimeters of the two shapes were added',say:'The joining side is inside the figure. Only add the sides on the outside.'},{value:2*(s+s+k*s),slip:'the breadth was found by multiplying',say:`The square is ${TIMES(k)} the breadth, so divide to find the breadth.`}]});
   }
   const l=m.r.int(b+2,14),P=4*s+2*l;
   return m.ask({ask:'Find the perimeter of the figure.',answer:P,unit:'cm',context:['The figure is made of Square X and Rectangle Y.',`The side of the square is ${TIMES(k)} the breadth of the rectangle.`],
    picture:figure(`Square X with Rectangle Y joined to its right side, level with the bottom. The breadth of the rectangle is marked as ${b} cm and its length as ${l} cm.`,[box(0,0,s,s,'a'),box(s,0,l,b,'b'),{k:'text',at:[s/2,s/2],t:'X'},{k:'text',at:[s+l/2,b/2],t:'Y'},bottom(s,s+l,0,`${l} cm`),right(0,b,s+l,`${b} cm`)]),
    clue:'Use the breadth to find the side of the square, then follow the outside of the figure.',start:`The square’s side is ${TIMES(k)} the breadth, ${b} cm.`,
    steps:[['Find the side of the square.',`${k} × ${b} = ${s} cm`],['Slide the sides to see a rectangle. The left side is a side of the square. The right sides together are as long as a side of the square too. Add the two up-and-down lengths.',`${s} + ${s} = ${2*s} cm`],['The bottom is the square’s side and the rectangle’s length. The top edges together are the same length. Add the two across lengths.',`2 × (${s} + ${l}) = ${2*(s+l)} cm`],['Add.',`${2*s} + ${2*(s+l)} = ${P} cm`]],
    slips:[{value:4*s+2*(l+b),slip:'the perimeters of the two shapes were added',say:'Part of the square’s side is hidden by the rectangle. Do not add the joined sides.'},{value:4*b+2*(l+b),slip:'the breadth was used for the square’s side',say:`The square’s side is ${TIMES(k)} the breadth.`}]});
  }},
 {id:'p4-squares-in-proportion',family:'area-perimeter:F022',from:[58847,109324],title:'Areas of squares with proportional sides',objective:'Find each side from a given length and a multiple or fraction, then add the areas of the squares.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const F:[number,number][]=[[1,2],[1,3],[2,3],[3,4],[1,4]],cnt=m.r.pick([[1,2],[2,2],[1,3],[2,3]]);
    const d=m.until(()=>({L:m.r.int(6,16)*4,f:m.r.pick(F),g:m.r.pick(F)}),x=>(x.L*x.f[0]%x.f[1]===0)&&((x.L*x.f[0]/x.f[1])*x.g[0]%x.g[1]===0)&&(x.L*x.f[0]/x.f[1])*x.g[0]/x.g[1]>=2);
    const L=d.L,M=L*d.f[0]/d.f[1],S=M*d.g[0]/d.g[1],[nM,nS]=cnt,P=4*L,area=L*L+nM*M*M+nS*S*S;
    const sides=[L,...range(nM).map(()=>M),...range(nS).map(()=>S)];let at=0;const items=sides.map((s,i)=>{const it=box(at,0,s,s,i===0?'a':i<=nM?'b':'c');at+=s;return it;});
    return m.ask({ask:'Find the area of the figure.',answer:area,unit:'cm²',context:[`The figure is made of squares of 3 sizes: 1 large, ${nM} medium and ${nS} small.`,`The side of a medium square is ${d.f[0]}/${d.f[1]} of the side of the large square. The side of a small square is ${d.g[0]}/${d.g[1]} of the side of a medium square.`,`The perimeter of the large square is ${P} cm.`],
     picture:figure(`${sides.length} squares joined in a row, all standing on the same line: 1 large square, then ${nM} medium and ${nS} small ones.`,items),
     clue:'Find the side of each size of square before finding any area.',start:`The perimeter of the large square is ${P} cm. A square has 4 equal sides.`,
     steps:[['Find the side of the large square.',`${P} ÷ 4 = ${L} cm`],['Find the side of a medium square.',`${d.f[0]}/${d.f[1]} of ${L} = ${M} cm`],['Find the side of a small square.',`${d.g[0]}/${d.g[1]} of ${M} = ${S} cm`],['Add the areas of all the squares.',`${L} × ${L} + ${nM} × ${M} × ${M} + ${nS} × ${S} × ${S} = ${area} cm²`]],
     slips:[{value:L*L+M*M+S*S,slip:'each size was counted once',say:`Count every square: ${nM} medium and ${nS} small.`},{value:4*L*(1+nM*d.f[0]/d.f[1])+4*nS*S,slip:'perimeters were added',say:'The question asks for the area.'}]});
   }
   const a=m.r.pick([2,3]),c=m.r.pick([2,3]),mid=a*m.r.int(2,4),sm=mid/a,big=mid*c,area=sm*sm+big*big;
   return m.ask({ask:'Find the area of the shaded parts.',answer:area,unit:'cm²',context:['The figure is made of 3 squares of different sizes.',`The small square has sides ${a===2?'half':'one third'} as long as the sides of the middle square. The side of the large square is ${TIMES(c)} the side of the middle square.`,'The small square and the large square are shaded.'],
    picture:figure(`A small, a middle and a large square joined in a row on the same line. The small and the large squares are shaded. The side of the middle square is marked as ${mid} cm.`,[box(0,0,sm,sm,'shade'),box(sm,0,mid,mid,'none'),box(sm+mid,0,big,big,'shade'),top(sm,sm+mid,mid,`${mid} cm`)]),
    clue:'Find the side of each shaded square from the middle one.',start:`The middle square has sides of ${mid} cm.`,
    steps:[['Find the side of the small square.',`${mid} ÷ ${a} = ${sm} cm`],['Find the side of the large square.',`${c} × ${mid} = ${big} cm`],['Add the areas of the two shaded squares.',`${sm} × ${sm} + ${big} × ${big} = ${area} cm²`]],
    slips:[{value:area+mid*mid,slip:'the middle square was included',say:'Only the small and the large squares are shaded.'},{value:big*big,slip:'only the large square was found',say:'The small square is shaded too.'}]});
  }},
 {id:'p4-joined-squares-outline',family:'area-perimeter:F031',from:[95447,97582],title:'Outline of squares joined in a row',objective:'Find the side of each square from its area or label, then find the length of the outline of the joined squares.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2);
   const mask=v===0?[1,1,1]:m.r.pick([[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1]]);
   const order=m.until(()=>[m.r.int(2,14),m.r.int(2,14),m.r.int(2,14)],o=>new Set(o).size===3&&!(o[1]<o[0]&&o[1]<o[2])&&![...o,...o.map((x,i)=>mask[i]?x*x:x)].includes(2*(sum(o)+Math.max(...o))));
   let at=0;const items:FigureItem[]=[],said:string[]=[];
   order.forEach((s,i)=>{items.push(box(at,0,s,s,i===1?'b':'a'));if(mask[i])items.push({k:'text',at:[at+s/2,s/2],t:`${s*s} cm²`});else items.push(top(at,at+s,s,`${s} cm`));
    said.push(mask[i]?`square ${i+1} has an area of ${s*s} square centimetres`:`square ${i+1} has sides of ${s} cm`);at+=s;});
   const W=sum(order),H=Math.max(...order),P=2*(W+H);
   const kinds=order.map((s,i)=>mask[i]?`${s*s} cm² means a side of ${s} cm`:`side ${s} cm`);
   return m.ask({ask:'A piece of wire is used to make the outline of the figure. How long is the wire?',answer:P,unit:'cm',context:['The figure is made of 3 squares.'],
    picture:figure(`Three squares joined in a row, standing on the same line: ${said.join('; ')}.`,items),
    clue:'Slide the sides of the outline to make a rectangle that is easy to measure.',start:`Find the side of every square first. ${order.some((_,i)=>mask[i])?'A square’s area is its side times its side.':''}`.trim(),
    steps:[['Find the side of each square from left to right.',kinds.join('; ')],['The bottom of the figure is all three sides added. The top edges add up to the same length.',`${order.join(' + ')} = ${W} cm`],['The left and right sides together are as long as two sides of the tallest square.',`2 × ${H} = ${2*H} cm`],['Add the horizontal and the vertical lengths.',`2 × ${W} + ${2*H} = ${P} cm`]],
    slips:[{value:4*W,slip:'all the sides of every square were added',say:'Some sides are shared or inside the figure. Only follow the outline.'},{value:2*W,slip:'the sides going up and down were left out',say:'The outline also goes up and down at the ends and in between.'}]});
  }},
 {id:'p4-paper-after-squares-cut',family:'area-perimeter:F038',from:[115800,114464],title:'Perimeter of the paper before squares were cut out',objective:'Work out the full size of a rectangle from the squares cut out of it and the strip left over.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2),s=m.r.int(2,6),c=m.r.int(2,7),r=m.r.int(2,5),w=m.r.int(1,Math.min(3,s-1)),N=r*c,Lp=c*s+w,Wp=r*s+w,P=2*(Lp+Wp);
   const pic=figure(`A rectangular piece of paper with ${N} squares cut out of one corner, shown by dashed lines. An L-shaped strip of the same width all along is left. ${v===0?`The length of the paper is marked as ${Lp} cm.`:`The width of the paper is marked as ${Wp} cm.`}`,[
    {k:'poly',p:[[c*s,0],[Lp,0],[Lp,Wp],[0,Wp],[0,r*s],[c*s,r*s]],fill:'a'},{k:'poly',p:rect(0,0,c*s,r*s),fill:'none',dash:true},
    v===0?bottom(0,Lp,0,`${Lp} cm`):left(0,Wp,0,`${Wp} cm`)]);
   const given=v===0?Lp:Wp,mine=v===0?c:r,other=v===0?r:c,gw=v===0?'length':'width',ow=v===0?'width':'length';
   return m.ask({ask:'What was the perimeter of the piece of paper before it was cut?',answer:P,unit:'cm',context:[`A rectangular piece of paper was cut into ${N} squares of side ${s} cm. The squares were in ${r} rows of ${c} squares.`,'An L-shaped strip of paper was left. The strip has the same width all along.',`The ${gw} of the piece of paper was ${given} cm.`],picture:pic,
    clue:'The strip is what is left after the squares are taken from the side of the paper.',start:`The squares take up ${mine} × ${s} cm of the ${gw}. The rest of the ${gw} is the width of the strip.`,
    steps:[[`Find how much of the ${gw} the squares take.`,`${mine} × ${s} = ${mine*s} cm`],['Find the width of the strip.',`${given} − ${mine*s} = ${w} cm`],[`Find the ${ow} of the paper: the squares take ${other} × ${s} cm and the strip adds its width.`,`${other} × ${s} + ${w} = ${other*s+w} cm`],['Find the perimeter of the paper.',`2 × (${given} + ${other*s+w}) = ${P} cm`]],
    slips:[{value:2*(given+other*s),slip:'the width of the strip was left out',say:'The strip is part of the paper. Add its width.'},{value:2*(mine*s+other*s),slip:'only the squares were measured',say:'The paper also has the L-shaped strip.'}]});
  }},
 {id:'p4-wire-left-after-squares',family:'area-perimeter:F025',from:[77202,110558],title:'Wire left after making squares',objective:'Find the length of wire used to make squares and rectangles, and how much is left.',skillIds:['P3.S.AREA.02','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(4),what=m.r.pick(['wire','string','ribbon','rope']),who=m.r.pick(NAMES),s=m.r.int(4,30);
   if(v===0){const T=4*s+m.r.int(5,60);
    return m.ask({ask:`What length of ${what} was left?`,answer:T-4*s,unit:'cm',context:[`${who} had a piece of ${what} ${T} cm long.`,`${who} used some of it to make one square with sides of ${s} cm.`],
     clue:'The length needed for a square is its perimeter.',start:`Find the perimeter of the square: it has 4 sides of ${s} cm.`,steps:[['Find the length used for the square.',`4 × ${s} = ${4*s} cm`],['Take it away from the whole piece.',`${T} − ${4*s} = ${T-4*s} cm`]],
     slips:[{value:T-s,slip:'only one side was used',say:'The square has 4 sides.'},{value:4*s,slip:'the length used was given',say:'That is the length used. Find what is left.'}]});}
   if(v===1){const n=m.r.int(2,5),T=4*s*n+m.r.int(5,80);
    return m.ask({ask:`What length of ${what} was left?`,answer:T-4*s*n,unit:'cm',context:[`${who} had a piece of ${what} ${T} cm long.`,`${who} used it to make ${n} squares. Each square has sides of ${s} cm.`],
     clue:'The length needed for each square is its perimeter.',start:`Find the length for one square first. Then find the length for ${n} squares.`,steps:[['Find the length used for one square.',`4 × ${s} = ${4*s} cm`],[`Find the length used for ${n} squares.`,`${n} × ${4*s} = ${n*4*s} cm`],['Take it away from the whole piece.',`${T} − ${n*4*s} = ${T-n*4*s} cm`]],
     slips:[{value:T-4*s,slip:'only one square was taken away',say:`There are ${n} squares.`},{value:T-n*s,slip:'only one side of each square was counted',say:'Each square has 4 sides.'}]});}
   if(v===2){const k=m.r.int(3,9),T=4*s*k+m.r.int(1,4*s-1),used=4*s*k;
    return m.pair({ask:`(a) How many squares can ${who} make? (b) What length of ${what} is left?`,context:[`${who} has a piece of ${what} ${T} cm long.`,`${who} makes as many squares as possible. Each square has sides of ${s} cm.`],
     clue:'One square needs a length equal to its perimeter. Find how many of these fit into the piece.',start:`One square needs 4 × ${s} = ${4*s} cm.`,
     steps:[['Find the length for one square.',`4 × ${s} = ${4*s} cm`],['Find how many times this fits into the piece.',`${T} ÷ ${4*s} = ${k} remainder ${T-used}`],['(a) The number of squares is the quotient.',`${k} squares`],['(b) The length left is the remainder.',`${T-used} cm`]]},[k,T-used],[`(a) Number of squares`,`(b) Length left (cm)`]);}
   const l=m.r.int(6,24),b=m.until(()=>m.r.int(3,18),x=>x<l),T=4*s+2*(l+b)+m.r.int(5,50);
   return m.ask({ask:`What length of ${what} was left?`,answer:T-4*s-2*(l+b),unit:'cm',context:[`${who} had a piece of ${what} ${T} cm long.`,`${who} used some of it to make a square with sides of ${s} cm. ${who} then used some more to make a rectangle ${l} cm long and ${b} cm wide.`],
    clue:'Each shape needs a length equal to its perimeter.',start:`Find the perimeter of the square and the perimeter of the rectangle.`,steps:[['Find the length used for the square.',`4 × ${s} = ${4*s} cm`],['Find the length used for the rectangle.',`2 × (${l} + ${b}) = ${2*(l+b)} cm`],['Take both away from the whole piece.',`${T} − ${4*s} − ${2*(l+b)} = ${T-4*s-2*(l+b)} cm`]],
    slips:[{value:T-4*s-l*b,slip:'the area of the rectangle was used',say:'The ribbon goes round the edge. Use the perimeter, not the area.'},{value:T-4*s-(l+b),slip:'only a half of the rectangle’s perimeter was used',say:'A rectangle has two lengths and two widths.'}]});
  }},
 {id:'p4-shaded-part-of-square',family:'area-perimeter:F035',from:[110560,114699],title:'Shaded area as a part of a square',objective:'Find the part of a square that is shaded, then work out its area.',skillIds:['P4.S.AREA.02','P4.S.FRAC.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const g=m.r.pick([3,4,5]),q=m.r.int(2,20),A=g*g*q,cells=range(g*g),pick=m.r.shuffle(cells).slice(0,m.r.int(3,g*g-2)),n=pick.length;
    return m.ask({ask:'Find the area of the shaded part.',answer:n*q,unit:'cm²',context:[`The figure is a square divided into ${g*g} equal small squares. The area of the whole square is ${A} cm².`],
     picture:figure(`A square divided into ${g*g} equal small squares in ${g} rows of ${g}. ${n} of the small squares are shaded.`,cells.map(i=>box(i%g,Math.floor(i/g),1,1,pick.includes(i)?'shade':'none'))),
     clue:'Find the area of one small square, then count the shaded ones.',start:`Divide ${A} cm² by ${g*g} to find the area of one small square.`,steps:[['Find the area of one small square.',`${A} ÷ ${g*g} = ${q} cm²`],[`Multiply by the ${n} shaded squares.`,`${n} × ${q} = ${n*q} cm²`]],
     slips:[{value:n*A,slip:'the whole area was used for each square',say:'Each small square is only a small part of the whole.'},{value:A-n*q,slip:'the unshaded area was found',say:'The question asks for the shaded part.'}]});}
   if(v===1){
    const s=2*m.r.int(2,8),t=m.r.int(1,3),c:Pt=[s/2,s/2],tri:Pt[][]=[[[0,0],[s,0],c],[[s,0],[s,s],c],[[s,s],[0,s],c],[[0,s],[0,0],c]],on=m.r.shuffle([0,1,2,3]).slice(0,t),area=t*s*s/4;
    return m.ask({ask:'Find the area of the shaded part.',answer:area,unit:'cm²',context:[`The figure is a square of side ${s} cm. Its two diagonals cut it into 4 triangles of the same size.`],
     picture:figure(`A square with both diagonals drawn, making 4 equal triangles. ${t} of the triangles ${t===1?'is':'are'} shaded. The side of the square is ${s} cm.`,[...tri.map((p,i)=>({k:'poly' as const,p,fill:on.includes(i)?'shade' as const:'none' as const})),bottom(0,s,0,`${s} cm`)]),
     clue:'Four equal triangles make up the whole square.',start:`Find the area of the square. Then find the area of one triangle.`,steps:[['Find the area of the square.',`${s} × ${s} = ${s*s} cm²`],['Find the area of one triangle.',`${s*s} ÷ 4 = ${s*s/4} cm²`],[`Multiply by the ${t} shaded triangle${t>1?'s':''}.`,`${t} × ${s*s/4} = ${area} cm²`]],
     slips:[{value:s*s/4,slip:'only one triangle was counted',say:`${t} triangles are shaded.`},{value:s*s-area,slip:'the unshaded part was found',say:'The question asks for the shaded part.'}]});}
   const d=m.r.pick([2,3]),h=m.r.int(2,8),s=d*h,A=s*s,area=A-h*h;
   return m.ask({ask:'Find the area of the shaded part.',answer:area,unit:'cm²',context:[`The figure is made of a big square and a small square in its corner. The side of the small square is ${d===2?'half':'one third'} of the side of the big square.`,`The area of the big square is ${A} cm².`],
    picture:figure(`A big square with a small square at its top right corner. The small square is not shaded. The rest of the big square is shaded. The small square’s side is ${d===2?'half':'one third'} of the big square’s side.`,[box(0,0,s,s,'shade'),box(s-h,s-h,h,h,'paper')]),
    clue:'The shaded part is the big square without the small square.',start:`Find the side of the big square. Then find the side of the small square.`,steps:[['Find the side of the big square.',`${s} × ${s} = ${A}, so the side is ${s} cm`],['Find the side of the small square.',`${s} ÷ ${d} = ${h} cm`],['Find the area of the small square.',`${h} × ${h} = ${h*h} cm²`],['Take it away from the big square.',`${A} − ${h*h} = ${area} cm²`]],
    slips:[{value:h*h,slip:'the area of the small square was given',say:'That is the unshaded part. Take it away from the big square.'},{value:A-h,slip:'the side of the small square was taken from the area',say:'Take away the area of the small square, not its side.'}]});
  }},
 {id:'p4-perimeter-and-side-difference',family:'area-perimeter:F024',from:[72164,115787],title:'Rectangle from its perimeter and how much longer one side is',objective:'Use the perimeter and the difference between the sides to find the breadth, the length or the area of a rectangle.',skillIds:['P4.S.AREA.01'],
  make:m=>{
   const v=m.variant(3),b=m.r.int(3,20),d=m.r.int(2,9),l=b+d,P=2*(l+b),u=m.r.pick(['cm','m']),thing=m.r.pick(u==='cm'?['rectangle','rectangular poster','rectangular card','rectangular photo']:['rectangle','rectangular garden','rectangular playground','rectangular field']),ph=m.r.pick([0,1]);
   const rel=ph?`The breadth of the ${thing==='rectangle'?'rectangle':thing.replace('rectangular ','')} is ${d} ${u} shorter than its length.`:`The length of the ${thing==='rectangle'?'rectangle':thing.replace('rectangular ','')} is ${d} ${u} longer than its breadth.`;
   const ctx=[`A ${thing} has a perimeter of ${P} ${u}.`,rel];
   const steps:Step[]=[['Find the length and breadth added together.',`${P} ÷ 2 = ${l+b} ${u}`],[`Take away the difference. Two equal breadths are left.`,`${l+b} − ${d} = ${2*b} ${u}`],['Find the breadth.',`${2*b} ÷ 2 = ${b} ${u}`]];
   const clue='Half of the perimeter is the length and the breadth together. If the longer side is made as short as the other, the two sides are equal.',start=`Half of ${P} is ${l+b}. Take away the difference of ${d}.`;
   if(v===0)return m.ask({ask:'Find the breadth.',answer:b,unit:u,context:ctx,clue,start,steps,slips:[{value:(l+b)/2,slip:'the difference was not taken away',say:`Take away ${d} before halving.`},{value:l,slip:'the length was found',say:'That is the length. The question asks for the breadth.'}]});
   if(v===1)return m.ask({ask:'Find the length.',answer:l,unit:u,context:ctx,clue,start,steps:[...steps,['Find the length.',`${b} + ${d} = ${l} ${u}`]],slips:[{value:b,slip:'the breadth was found',say:'That is the breadth. Add the difference to get the length.'},{value:(l+b)-d/2,slip:'the difference was not shared properly',say:'Take away the difference, then halve, then add it back to the shorter side.'}]});
   return m.ask({ask:'Find the area.',answer:l*b,unit:u==='cm'?'cm²':'m²',context:ctx,clue,start,steps:[...steps,['Find the length.',`${b} + ${d} = ${l} ${u}`],['Find the area.',`${l} × ${b} = ${l*b} ${u==='cm'?'cm²':'m²'}`]],slips:[{value:P*d,slip:'the sides were mixed up',say:'Find the length and the breadth first.'},{value:b*b,slip:'the breadth was used twice',say:'Multiply the length by the breadth.'}]});
  }},
 {id:'p4-wall-unpainted',family:'new:unpainted-wall',from:[54391],title:'Area of a wall that is not yet painted',objective:'Find the area of a wall and take away the part already painted or not to be painted.',skillIds:['P3.S.AREA.03','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),w=m.r.int(6,16),h=m.r.int(3,6),A=w*h,who=m.r.pick(NAMES);
   if(v===0){const p=m.r.int(2,Math.floor(A/3));
    return m.ask({ask:'What is the area of the wall that is not painted?',answer:A-p,unit:'m²',context:[`The wall of a room is ${w} m by ${h} m.`,`${who} has painted ${p} m² of the wall.`],picture:figure(`A rectangular wall ${w} m long and ${h} m high.`,[box(0,0,w,h,'a'),bottom(0,w,0,`${w} m`),left(0,h,0,`${h} m`)]),
     clue:'Find the area of the whole wall first.',start:`The whole wall measures ${w} m by ${h} m.`,steps:[['Find the area of the wall.',`${w} × ${h} = ${A} m²`],['Take away the painted part.',`${A} − ${p} = ${A-p} m²`]],
     slips:[{value:p,slip:'the painted area was given',say:'That is the painted part. Find what is not painted.'},{value:w+h-p,slip:'the sides were added',say:'Multiply the length by the height to find the area.'}]});}
   if(v===1){const [r,t]=m.until(()=>[m.r.int(3,9),m.r.int(2,4)],a=>a[0]*a[1]<=A-4);
    return m.ask({ask:'What is the area of the wall that is not painted?',answer:A-r*t,unit:'m²',context:[`The wall of a room is ${w} m by ${h} m.`,`${who} paints ${r} m² of the wall every hour. ${who} paints for ${t} hours.`],
     clue:'Find the painted area, then take it from the area of the wall.',start:`In ${t} hours the painter paints ${t} × ${r} m².`,steps:[['Find the area painted.',`${t} × ${r} = ${r*t} m²`],['Find the area of the wall.',`${w} × ${h} = ${A} m²`],['Take away the painted part.',`${A} − ${r*t} = ${A-r*t} m²`]],
     slips:[{value:r*t,slip:'the painted area was given',say:'That is the painted part. Find what is not painted.'},{value:A-r,slip:'only one hour was taken away',say:`The painter works for ${t} hours.`}]});}
   const ww=m.r.int(2,Math.min(4,w-3)),wh=m.r.int(1,h-2),x=m.r.int(1,w-ww-1),y=m.r.int(1,h-wh-1);
   return m.ask({ask:'What is the area of the wall to be painted?',answer:A-ww*wh,unit:'m²',context:[`A wall is ${w} m long and ${h} m high. It has a window ${ww} m wide and ${wh} m high.`,'The window is not painted. The rest of the wall is painted.'],
    picture:figure(`A rectangular wall ${w} m long and ${h} m high with a rectangular window in it. The window is ${ww} m wide and ${wh} m high.`,[box(0,0,w,h,'a'),box(x,y,ww,wh,'paper'),bottom(0,w,0,`${w} m`),left(0,h,0,`${h} m`)]),
    clue:'The part to paint is the whole wall without the window.',start:'Find the area of the wall. Then find the area of the window.',steps:[['Find the area of the wall.',`${w} × ${h} = ${A} m²`],['Find the area of the window.',`${ww} × ${wh} = ${ww*wh} m²`],['Take the window away.',`${A} − ${ww*wh} = ${A-ww*wh} m²`]],
    slips:[{value:ww*wh,slip:'the area of the window was given',say:'That is the window. Paint the rest of the wall.'},{value:A,slip:'the window was not taken away',say:'The window is not painted.'}]});
  }},
 {id:'p4-jug-and-glasses',family:'new:equal-glasses',from:[114399],title:'Capacity of equal glasses from a jug',objective:'Divide a capacity into equal parts, then find the amount for many of those parts.',skillIds:['P4.S.MD.02'],
  make:m=>{
   const g=m.r.pick([120,125,150,175,180,200,220,240,250]),n=m.r.int(4,9),J=g*n,k=m.r.int(12,60),who=m.r.pick(NAMES),vessel=m.r.pick(['jug','bottle','kettle']),small=m.r.pick(['glass','cup']);
   const pl=small==='glass'?'glasses':`${small}s`;
   return m.pair({ask:`(a) What is the capacity of each ${small}? (b) How much water is needed to fill ${k} ${pl}? Give both answers in ml.`,context:[`${who}’s ${vessel} holds ${num(J)} ml of water. It fills ${n} equal ${pl} exactly.`],
    clue:'Share the capacity of the container equally to find one part. Then use that part for the bigger number.',start:`Divide ${num(J)} by ${n}.`,
    steps:[[`(a) Find the capacity of one ${small}.`,`${num(J)} ÷ ${n} = ${g} ml`],[`(b) Multiply by ${k}.`,`${k} × ${g} = ${num(k*g)} ml`]]},[g,k*g],['(a) Capacity of each (ml)','(b) Water needed (ml)']);
  }},
];
export default define(4,PATTERNS);
