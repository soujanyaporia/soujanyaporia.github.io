import {define,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {NAMES,type Slip} from '../core/kit';

const AREA1='P3.S.AREA.01',AREA2='P3.S.AREA.02',AREA3='P3.S.AREA.03';
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const side=(a:Pt,b:Pt,t:string,flip=false):FigureItem=>({k:'side',a,b,t,flip});
const divisors=(n:number)=>Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0);
/** Unit squares of a rectangle, or of a rectangle with a block missing at its top right corner. */
const lCells=(W:number,H:number,cw:number,ch:number,ox=0,oy=0):FigureItem[]=>{
 const out:FigureItem[]=[];
 for(let x=0;x<W;x++)for(let y=0;y<H;y++)if(!(x>=W-cw&&y>=H-ch))out.push({k:'poly',p:rect(ox+x,oy+y,1,1),fill:'shade'});
 return out;
};

/** Area and perimeter of rectangles, squares and figures made from them: fences, wire, folds, cuts and grids. */
const PATTERNS:Pattern[]=[
 {id:'p3-fence-cover-cost',family:'read:p3-005',from:[71263,72048],title:'Cost of fencing or covering a plot',objective:'Find the distance round a plot, or the area of a floor, and then multiply by the price for each metre or square metre.',skillIds:[AREA2,AREA3],
  make:m=>{
   const v=m.variant(4),c=m.r.int(3,9),who=m.r.pick(NAMES);
   if(v===0){
    const a=m.r.int(12,35),per=4*a;
    return m.ask({ask:`How much must ${who} pay for the fence?`,answer:per*c,unit:'dollars',
     context:[`${who} puts a fence all around a square plot of land. Each side of the plot is ${a} m long. The fence costs $${c} for every metre.`],
     picture:figure(`A square plot of land. Each side is ${a} m.`,[{k:'poly',p:rect(0,0,a,a),fill:'a'},side([0,0],[a,0],`${a} m`,true)]),
     clue:'The fence goes round the plot. First find how many metres of fence are needed.',start:`A square has 4 equal sides of ${a} m. Find the length of fence first.`,
     steps:[['Find the length of fence round the square.',`4 × ${a} = ${per} m`],['Each metre costs the same, so multiply.',`${per} × ${c} = ${per*c} dollars`]],
     slips:[s(a*c,'only one side was paid for',`That pays for one side only. The fence goes round all 4 sides.`),s(per,'the length of the fence was given as the cost',`${per} m is the length of the fence. Now find what it costs.`),s(a*a*c,'the area was used',`The fence goes round the edge, so use the distance round the plot, not its area.`)]});
   }
   if(v===1){
    const W=m.r.int(14,30),H=m.r.int(12,24),cw=m.r.int(4,W-8),ch=m.r.int(4,H-6),per=2*(W+H);
    const P:Pt[]=[[0,0],[W,0],[W,H-ch],[W-cw,H-ch],[W-cw,H],[0,H]];
    return m.pair({ask:'(a) What is the total length of the fence? (b) How much does the fence cost?',
     context:[`${who} puts a fence all around the plot of land shown. The fence costs $${c} for every metre.`],
     picture:figure(`A plot of land shaped like a rectangle with a corner part missing. The bottom side is ${W} m and the left side is ${H} m. The missing part is ${cw} m wide and ${ch} m high.`,[{k:'poly',p:P,fill:'a'},side([0,0],[W,0],`${W} m`,true),side([0,0],[0,H],`${H} m`),side([W-cw,H-ch],[W,H-ch],`${cw} m`),side([W-cw,H-ch],[W-cw,H],`${ch} m`,true)]),
     clue:'Find the two sides that are not marked. Then add all the sides.',start:`The top side is ${W} − ${cw} = ${W-cw} m. Find the right side in the same way.`,
     steps:[['Find the top side.',`${W} − ${cw} = ${W-cw} m`],['Find the right side.',`${H} − ${ch} = ${H-ch} m`],['Add all 6 sides. The top and the bottom together are as long as 2 bottoms, and the left and the right together are as long as 2 lefts.',`${W} + ${W} + ${H} + ${H} = ${per} m`],['Multiply by the cost of each metre.',`${per} × ${c} = ${per*c} dollars`]]},[per,per*c],['(a) Length of fence (m)','(b) Cost (dollars)']);
   }
   if(v===2){
    const l=m.r.int(18,36),w=m.r.int(10,l-4),g=m.r.int(2,4),x1=m.r.int(3,l-g-3),fence=2*(l+w)-g;
    return m.ask({ask:`How much does the fence cost?`,answer:fence*c,unit:'dollars',
     context:[`A rectangular garden is ${l} m long and ${w} m wide. ${who} puts a fence round it but leaves a gap of ${g} m for a gate, so that part has no fence. The fence costs $${c} for every metre.`],
     picture:figure(`A rectangular garden ${l} m long and ${w} m wide. A gap of ${g} m is left in the bottom side for a gate.`,[{k:'line',p:[[x1+g,0],[l,0],[l,w],[0,w],[0,0],[x1,0]]},{k:'line',p:[[x1,0],[x1+g,0]],dash:true},side([x1,0],[x1+g,0],`gate ${g} m`,true),side([l,w],[0,w],`${l} m`,true),side([0,0],[0,w],`${w} m`)]),
     clue:'The fence goes round the garden except at the gate.',start:`Find the distance round the whole garden, then take away the ${g} m gap.`,
     steps:[['Find the distance round the garden.',`2 × (${l} + ${w}) = ${2*(l+w)} m`],['Take away the gap for the gate.',`${2*(l+w)} − ${g} = ${fence} m`],['Multiply by the cost of each metre.',`${fence} × ${c} = ${fence*c} dollars`]],
     slips:[s(2*(l+w)*c,'the gate gap was not taken away',`No fence is put at the gate. Take away the ${g} m gap first.`),s(fence,'the length of the fence was given as the cost',`${fence} m is the length of fence. Now find what it costs.`)]});
   }
   const l=m.r.int(6,15),w=m.r.int(4,l-1),pr=m.r.int(4,15),area=l*w;
   return m.ask({ask:`How much does it cost to cover the whole floor?`,answer:area*pr,unit:'dollars',
    context:[`The floor of a hall is a rectangle ${l} m long and ${w} m wide. Tiles for the floor cost $${pr} for every square metre.`],
    picture:figure(`A rectangular floor ${l} m long and ${w} m wide.`,[{k:'poly',p:rect(0,0,l,w),fill:'c'},side([0,0],[l,0],`${l} m`,true),side([l,0],[l,w],`${w} m`,true)]),
    clue:'Tiles cover the floor, so find its area. The price is for each square metre.',start:`The floor is ${l} m by ${w} m. Find its area in square metres first.`,
    steps:[['Find the area of the floor.',`${l} × ${w} = ${area} m²`],['Multiply by the cost of each square metre.',`${area} × ${pr} = ${area*pr} dollars`]],
    slips:[s(2*(l+w)*pr,'the distance round was used',`Tiles cover the whole floor. Use the area, not the distance round.`),s(area,'the area was given as the cost',`${area} m² is the area. Now find what it costs.`)]});
  }},
 {id:'p3-wire-several-shapes',family:'read:p3-015',from:[97266,78270],title:'One wire bent into several shapes',objective:'Add the perimeters of the shapes made from one wire, or take them away from the wire, to find a length or a side.',skillIds:[AREA2,AREA3],
  make:m=>{
   const v=m.variant(4),who=m.r.pick(NAMES);
   if(v===0){
    const d=m.until(()=>{const n=m.r.int(2,4),l=m.r.int(6,16),w=m.r.int(3,l-1);return {n,l,w,t:n*2*(l+w)};},x=>x.t>100&&x.t<400&&x.t%100!==0);
    const {n,l,w,t}=d;
    return m.pair({ask:'What was the length of the wire? Give your answer in metres and centimetres.',
     context:[`${who} bends a piece of wire to make ${n} identical rectangles. Each rectangle is ${l} cm long and ${w} cm wide. All the wire is used.`],
     clue:'The wire is as long as all the rectangles’ edges put together.',start:`Find the distance round 1 rectangle first. Then find ${n} of them.`,
     steps:[['Find the perimeter of 1 rectangle.',`2 × (${l} + ${w}) = ${2*(l+w)} cm`],[`Find the wire for ${n} rectangles.`,`${n} × ${2*(l+w)} = ${t} cm`],['Write the length in metres and centimetres.',`${t} cm = ${Math.floor(t/100)} m ${t%100} cm`]]},[Math.floor(t/100),t%100],['Metres','Centimetres']);
   }
   if(v===1){
    const k=m.r.int(3,12),L=8*k;
    return m.pair({ask:'(a) What is the length of one side of a square? (b) What is the area of one square?',
     context:[`A piece of wire ${L} cm long is bent to make 2 squares of the same size. All the wire is used.`],
     picture:figure('Two squares of the same size, drawn side by side.',[{k:'poly',p:rect(0,0,5,5),fill:'a'},{k:'poly',p:rect(7,0,5,5),fill:'b'},{k:'equal',a:[0,0],b:[5,0],n:1},{k:'equal',a:[7,0],b:[12,0],n:1}]),
     clue:'Share the wire between the 2 squares first. Then share it among the sides.',start:`Each square uses ${L} ÷ 2 = ${L/2} cm of wire. A square has 4 equal sides.`,
     steps:[['Find the wire for 1 square.',`${L} ÷ 2 = ${L/2} cm`],['Divide by the 4 sides.',`${L/2} ÷ 4 = ${k} cm`],['Find the area of 1 square.',`${k} × ${k} = ${k*k} cm²`]]},[k,k*k],['(a) Side (cm)','(b) Area (cm²)']);
   }
   if(v===2){
    const a=m.r.int(5,12),l=m.r.int(8,16),w=m.r.int(4,l-2),left=m.r.int(5,30),L=4*a+2*(l+w)+left;
    return m.ask({ask:'How much wire is left?',answer:left,unit:'cm',
     context:[`${who} has a piece of wire ${L} cm long. ${who} uses some of it to make a square with sides of ${a} cm. ${who} uses more of it to make a rectangle ${l} cm long and ${w} cm wide.`],
     clue:'Find the wire used for each shape, then take it away from the whole wire.',start:`The square uses 4 × ${a} cm of wire. Find what the rectangle uses too.`,
     steps:[['Find the wire used for the square.',`4 × ${a} = ${4*a} cm`],['Find the wire used for the rectangle.',`2 × (${l} + ${w}) = ${2*(l+w)} cm`],['Add to find the wire used.',`${4*a} + ${2*(l+w)} = ${4*a+2*(l+w)} cm`],['Take it away from the whole wire.',`${L} − ${4*a+2*(l+w)} = ${left} cm`]],
     slips:[s(L-4*a,'only the square was taken away',`The rectangle used wire too. Take that away as well.`),s(4*a+2*(l+w),'the wire used was given',`${4*a+2*(l+w)} cm is the wire used. Find the wire that is left.`)]});
   }
   const d=m.until(()=>{const a=m.r.int(4,12),L=m.r.pick([60,80,100,120,140]),l=m.r.int(8,24),w=(L-4*a)/2-l;return {a,L,l,w};},x=>x.w>=2&&x.w!==x.l&&x.w<x.l);
   const {a,L,l,w}=d;
   return m.ask({ask:'What is the breadth of the rectangle?',answer:w,unit:'cm',
    context:[`A wire ${L} cm long is bent to make a square and a rectangle. The square has sides of ${a} cm. The rectangle is ${l} cm long. All the wire is used.`],
    clue:'Take the wire for the square away first. What is left makes the rectangle.',start:`The square has sides of ${a} cm. Find the wire it uses first. What is left makes the rectangle.`,
    steps:[['Find the wire used for the square.',`4 × ${a} = ${4*a} cm`],['Find the wire left for the rectangle.',`${L} − ${4*a} = ${L-4*a} cm`],['The length and breadth together are half of that.',`${L-4*a} ÷ 2 = ${(L-4*a)/2} cm`],['Take the length away.',`${(L-4*a)/2} − ${l} = ${w} cm`]],
    slips:[s((L-4*a)/2,'the length was not taken away',`${(L-4*a)/2} cm is the length and breadth together. Take away the length.`),s((L-4*a)-l,'the wire was not halved',`The wire left goes round the rectangle, so the length and breadth together are half of it.`)]});
  }},
 {id:'p3-grid-area-target',family:'read:p3-026',from:[8726,89244],title:'A rectangle or square with the same area as a grid figure',objective:'Count the area of a shaded figure on a grid, then use it to find the sides or the perimeter of a rectangle or square of the same area.',skillIds:[AREA1,AREA3],
  make:m=>{
   const v=m.variant(3);
   const d=m.until(()=>{const W=m.r.int(4,9),H=m.r.int(3,7),cw=m.r.int(1,W-2),ch=m.r.int(1,H-2),A=W*H-cw*ch,sd=m.r.int(2,9);return {W,H,cw,ch,A,sd};},
    x=>v===0?(x.A%x.sd===0&&x.A/x.sd!==x.sd&&x.A/x.sd>=2&&x.A/x.sd<=16):(Math.sqrt(x.A)%1===0&&x.A>=9&&x.A<=49));
   const {W,H,cw,ch,A,sd}=d,k=Math.sqrt(A);
   const pic=figure(`A shaded figure on a square grid. Each small square is 1 cm by 1 cm. The figure is made of a rectangle ${W} squares wide and ${H} squares high with a rectangle ${cw} squares wide and ${ch} squares high missing from the top right corner.`,lCells(W,H,cw,ch));
   const areaStep:[string,string]=['Find the area of the whole rectangle, then take away the missing part. (You can also count the squares.)',`${W} × ${H} − ${cw} × ${ch} = ${W*H} − ${cw*ch} = ${A} cm²`];
   if(v===0){
    const o=A/sd;
    return m.pair({ask:'(a) What is the area of the shaded figure? (b) What is the perimeter of the rectangle?',
     context:[`The shaded figure is drawn on a 1-cm square grid. A rectangle has the same area as the shaded figure. One side of the rectangle is ${sd} cm long.`],picture:pic,
     clue:'Find the area first. The rectangle has the same area, so its other side is what multiplies with the known side to make that area.',start:`Count the shaded squares, or find the area of the whole ${W} by ${H} rectangle and take away the part that is missing.`,
     steps:[areaStep,['Find the other side of the rectangle.',`${A} ÷ ${sd} = ${o} cm`],['Find the perimeter of the rectangle.',`2 × (${sd} + ${o}) = ${2*(sd+o)} cm`]]},[A,2*(sd+o)],['(a) Area (cm²)','(b) Perimeter (cm)']);
   }
   if(v===1)return m.pair({ask:'(a) What is the area of the shaded figure? (b) A square has the same area as the shaded figure. What is the length of one side of the square?',
    context:['The shaded figure is drawn on a 1-cm square grid.'],picture:pic,
    clue:'Find the area first. Then think of the number that makes that area when multiplied by itself.',start:`Count the shaded squares, or find the area of the whole ${W} by ${H} rectangle and take away the part that is missing.`,
    steps:[areaStep,['The square has 4 equal sides, so find the number that multiplied by itself gives the area.',`${k} × ${k} = ${A}, so the side is ${k} cm`]]},[A,k],['(a) Area (cm²)','(b) Side (cm)']);
   return m.pair({ask:'(a) What is the area of the shaded figure? (b) A square has the same area as the shaded figure. What is the perimeter of the square?',
    context:['The shaded figure is drawn on a 1-cm square grid.'],picture:pic,
    clue:'Find the area first. Then find the side of the square before its perimeter.',start:`Count the shaded squares, or find the area of the whole ${W} by ${H} rectangle and take away the part that is missing.`,
    steps:[areaStep,['Find the side of the square.',`${k} × ${k} = ${A}, so the side is ${k} cm`],['Find the perimeter of the square.',`4 × ${k} = ${4*k} cm`]]},[A,4*k],['(a) Area (cm²)','(b) Perimeter (cm)']);
  }},
 {id:'p3-rectangle-area-relation',family:'read:p3-027',from:[76496,108528],title:'Missing side of a rectangle from an area relation',objective:'Use the area of a square, or a multiple or half of another rectangle’s area, to find a missing side or the perimeter of a rectangle.',skillIds:[AREA3],
  make:m=>{
   const v=m.variant(4);
   if(v<2){
    const d=m.until(()=>{const q=m.r.int(4,12),p=m.r.pick(divisors(q*q));return {q,p,x:q*q/p};},x=>x.p>=2&&x.p<x.q&&x.x<=4*x.q);
    const {q,p,x}=d,xd=q*1.4,[A,B]=v===0?['P','Q']:['A','B'];
    const pic=figure(`A rectangle ${A} and a square ${B}, drawn side by side. The rectangle is ${p} cm high${v===0?' and its length is not known':''}. The square has sides of ${q} cm.`,[
     {k:'poly',p:rect(0,0,xd,p),fill:'a'},{k:'text',at:[xd/2,p/2],t:A,big:true},{k:'poly',p:rect(xd+2,0,q,q),fill:'b'},{k:'text',at:[xd+2+q/2,q/2],t:B,big:true},
     side([0,0],[0,p],`${p} cm`),side([xd+2,0],[xd+2+q,0],`${q} cm`,true),...(v===0?[side([0,0],[xd,0],'?',true)]:[])]);
    if(v===0)return m.ask({ask:'What is the length of Rectangle P?',answer:x,unit:'cm',
     context:['Rectangle P and Square Q have the same area. The shapes are not drawn to scale.'],picture:pic,
     clue:'Find the area of the square. The rectangle has the same area. Divide it by the side you know.',start:`The area of Square Q is ${q} × ${q}. Rectangle P has this area and a breadth of ${p} cm.`,
     steps:[['Find the area of the square.',`${q} × ${q} = ${q*q} cm²`],['The rectangle has the same area. Divide by its breadth to find its length.',`${q*q} ÷ ${p} = ${x} cm`]],
     slips:[s(q,'the side of the square was given',`${q} cm is the side of the square. The rectangle has the same area, not the same sides.`),s(q*q,'the area was given as the length',`${q*q} cm² is the area. Divide it by ${p} cm to find the length.`)]});
    return m.ask({ask:'What is the perimeter of Rectangle A?',answer:2*(p+x),unit:'cm',
     context:['Rectangle A and Square B have the same area. The shapes are not drawn to scale.'],picture:pic,
     clue:'Find the area of the square. Use it to find the missing side of the rectangle. Then find the perimeter.',start:`The area of Square B is ${q} × ${q}. Rectangle A has this area and a breadth of ${p} cm.`,
     steps:[['Find the area of the square.',`${q} × ${q} = ${q*q} cm²`],['Find the length of the rectangle.',`${q*q} ÷ ${p} = ${x} cm`],['Find the perimeter of the rectangle.',`2 × (${x} + ${p}) = ${2*(x+p)} cm`]],
     slips:[s(x,'the missing length was given',`${x} cm is the length. Now find the perimeter.`),s(4*q,'the perimeter of the square was given',`That is the perimeter of the square. Find the perimeter of the rectangle.`)]});
   }
   const d=m.until(()=>{
    const l2=m.r.int(6,16),w2=m.r.int(3,12),kind=m.r.pick(['twice','three times','half']),AS=l2*w2;
    const AR=kind==='twice'?AS/2:kind==='three times'?AS/3:AS*2;
    if(AR%1!==0)return null;
    const ds=divisors(AR).filter(x=>x>=3&&AR/x>=2&&x>AR/x&&x<=20);
    return ds.length?{l2,w2,kind,AR,l:m.r.pick(ds),AS}:null;
   },x=>x!==null)!;
   const {l2,w2,kind,AR,l,AS}=d,w=AR/l;
   return m.ask({ask:'What is the breadth of Rectangle S?',answer:w2,unit:'cm',
    context:[`Rectangle R is ${l} cm long and ${w} cm wide. The area of Rectangle S is ${kind} the area of Rectangle R. Rectangle S is ${l2} cm long.`],
    clue:'Find the area of Rectangle R. Use it to find the area of Rectangle S. Then divide by the length of S.',start:`The area of Rectangle R is ${l} × ${w}.`,
    steps:[['Find the area of Rectangle R.',`${l} × ${w} = ${AR} cm²`],[`Find the area of Rectangle S.`,kind==='half'?`${AR} ÷ 2 = ${AS} cm²`:`${AR} × ${kind==='twice'?2:3} = ${AS} cm²`],['Divide by the length of S to find its breadth.',`${AS} ÷ ${l2} = ${w2} cm`]],
    slips:[s(AS,'the area of S was given as the breadth',`${AS} cm² is the area of Rectangle S. Divide it by ${l2} cm.`),s(AR/l2,'the area of R was divided instead',`Rectangle S has ${kind} the area of R, not the same area.`)]});
  }},
 {id:'p3-halved-rectangle',family:'read:p3-040',from:[101403,113310],title:'A rectangle halved by a fold or a cut',objective:'Work out the sides of a rectangle after it is folded or cut in half, then find its area or perimeter.',skillIds:[AREA2,AREA3],
  make:m=>{
   const v=m.variant(4),who=m.r.pick(NAMES);
   if(v===0){
    const a=m.r.int(8,20),b=m.r.int(6,a-1);
    return m.ask({ask:'What was the area of the paper before it was folded?',answer:2*a*b,unit:'cm²',
     context:[`${who} folds a rectangular piece of paper in half to make a card. The card is ${a} cm long and ${b} cm wide.`],
     picture:figure(`A folded card, ${a} cm long and ${b} cm wide. The fold is on its left edge.`,[{k:'poly',p:rect(0,0,a,b),fill:'a'},{k:'line',p:[[0,0],[0,b]]},{k:'text',at:[a/2,b/2],t:'card'},side([0,0],[a,0],`${a} cm`,true),side([a,0],[a,b],`${b} cm`,true)]),
     clue:'Folding in half makes the paper half as big. Think of the paper opened out again.',start:`The card has an area of ${a} × ${b}. The paper before folding was twice as big.`,
     steps:[['Find the area of the card.',`${a} × ${b} = ${a*b} cm²`],['The card is half of the paper. Double it.',`2 × ${a*b} = ${2*a*b} cm²`]],
     slips:[s(a*b,'the area of the card was given',`${a*b} cm² is the card. The paper was folded in half, so it was bigger.`),s(a*b/2,'the area was halved',`The paper was folded, so it was bigger before. Double the area of the card.`)]});
   }
   if(v===1||v===2){
    const sd=m.r.int(4,12)*2,P=4*sd,area=sd*sd/2,per=3*sd;
    const pic=figure('A square piece of paper with a dotted line across the middle, joining the middle of the left side to the middle of the right side. The paper is folded along this line.',[{k:'poly',p:rect(0,0,sd,sd),fill:'a'},{k:'line',p:[[0,sd/2],[sd,sd/2]],dash:true},{k:'text',at:[sd/2,sd/2+sd*0.1],t:'fold line'}]);
    if(v===1)return m.ask({ask:'What is the area of the folded paper?',answer:area,unit:'cm²',
     context:[`A square piece of paper has a perimeter of ${P} cm. It is folded in half along the dotted line to make a rectangle.`],picture:pic,
     clue:'Find the side of the square first. Folding in half keeps one side and halves the other.',start:`A square has 4 equal sides. Divide ${P} by 4.`,
     steps:[['Find the side of the square.',`${P} ÷ 4 = ${sd} cm`],['After folding, one side is still the same and the other side is half as long.',`${sd} cm and ${sd} ÷ 2 = ${sd/2} cm`],['Find the area.',`${sd} × ${sd/2} = ${area} cm²`]],
     slips:[s(sd*sd,'the area of the square was given',`${sd*sd} cm² is the area before folding. The folded paper is smaller.`),s(P/2,'the perimeter was halved',`Halving the paper does not halve the perimeter. Find the new sides first.`)]});
    return m.ask({ask:'What is the perimeter of the folded paper?',answer:per,unit:'cm',
     context:[`A square piece of paper has a perimeter of ${P} cm. It is folded in half along the dotted line to make a rectangle.`],picture:pic,
     clue:'Find the side of the square first. Folding in half keeps one side and halves the other.',start:`A square has 4 equal sides. Divide ${P} by 4.`,
     steps:[['Find the side of the square.',`${P} ÷ 4 = ${sd} cm`],['After folding, one side is still the same and the other side is half as long.',`${sd} cm and ${sd} ÷ 2 = ${sd/2} cm`],['Find the perimeter.',`2 × (${sd} + ${sd/2}) = ${per} cm`]],
     slips:[s(P/2,'the perimeter was halved',`Halving the paper does not halve the perimeter. Find the new sides first.`),s(P,'the perimeter of the square was given',`The folded paper has shorter sides. Find them first.`)]});
   }
   const w=m.r.int(3,12),P=6*w;
   return m.ask({ask:'What is the perimeter of one square?',answer:4*w,unit:'cm',
    context:[`A rectangle is twice as long as it is wide. Its perimeter is ${P} cm. It is cut along the dotted line into 2 equal squares.`],
    picture:figure('A rectangle twice as long as it is wide, with a dotted line down the middle that cuts it into 2 equal squares.',[{k:'poly',p:rect(0,0,2*w,w),fill:'a'},{k:'line',p:[[w,0],[w,w]],dash:true}]),
    clue:'The rectangle is 2 squares side by side. Count the sides that make up its perimeter.',start:`The perimeter of the rectangle is made of 6 sides of a square. Divide ${P} by 6.`,
    steps:[['The perimeter has 2 + 2 + 1 + 1 = 6 sides of a square. Find 1 side.',`${P} ÷ 6 = ${w} cm`],['Find the perimeter of one square.',`4 × ${w} = ${4*w} cm`]],
    slips:[s(P/2,'the perimeter was halved',`The cut adds a new edge to each piece, so the perimeter is not simply halved.`),s(P/4,'the perimeter was divided by 4',`The rectangle is not a square. Its perimeter is 6 sides of a square.`)]});
  }},
 {id:'p3-corner-cuts',family:'read:p3-053',from:[108883,41886],title:'Area and perimeter after pieces are cut away',objective:'Find the area and perimeter of a sheet after squares are cut from its corners or edge, and see why corners keep the perimeter the same.',skillIds:[AREA2,AREA3],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const W=m.r.int(16,30),H=m.r.int(10,W-4),k=m.r.int(2,4);
    const P:Pt[]=[[k,0],[W-k,0],[W-k,k],[W,k],[W,H-k],[W-k,H-k],[W-k,H],[k,H],[k,H-k],[0,H-k],[0,k],[k,k]];
    return m.pair({ask:'(a) What is the perimeter of the paper that is left? (b) What is the area of the paper that is left?',
     context:[`A rectangular piece of paper is ${W} cm long and ${H} cm wide. A small square of side ${k} cm is cut out of each of the 4 corners.`],
     picture:figure(`A rectangle ${W} cm by ${H} cm with a square of side ${k} cm cut from each of its 4 corners.`,[{k:'poly',p:P,fill:'a'},side([0,0],[0,H],`${H} cm`),side([0,0],[W,0],`${W} cm`,true),side([W-k,H-k],[W-k,H],`${k} cm`,true)]),
     clue:'Cutting a square from a corner takes away two edges but adds two edges of the same length.',start:`The perimeter of the paper before cutting is 2 × (${W} + ${H}). Think about what changes at each corner.`,
     steps:[['At each corner, the 2 edges cut away are replaced by 2 edges of the same length. The perimeter does not change.',`2 × (${W} + ${H}) = ${2*(W+H)} cm`],['Find the area of the whole paper.',`${W} × ${H} = ${W*H} cm²`],['Find the area of the 4 squares cut away.',`4 × ${k} × ${k} = ${4*k*k} cm²`],['Take them away.',`${W*H} − ${4*k*k} = ${W*H-4*k*k} cm²`]]},[2*(W+H),W*H-4*k*k],['(a) Perimeter (cm)','(b) Area (cm²)']);
   }
   if(v===1){
    const W=m.r.int(8,14),H=m.r.int(6,W-2),k=m.r.int(2,3),corner=m.r.pick([true,false]);
    const x1=(W-k)/2;
    const P:Pt[]=corner?[[0,0],[W,0],[W,H-k],[W-k,H-k],[W-k,H],[0,H]]:[[0,0],[W,0],[W,H],[x1+k,H],[x1+k,H-k],[x1,H-k],[x1,H],[0,H]];
    const cut=corner?rect(W-k,H-k,k,k):rect(x1,H-k,k,k);
    const A='The area is smaller. The perimeter is the same.',B='The area is smaller. The perimeter is greater.',C='The area is the same. The perimeter is smaller.',D='The area is smaller. The perimeter is smaller.';
    const where=corner?'a corner':'the middle of the top edge';
    return m.choose({ask:'Compare the paper that is left with the whole rectangle. Which sentence is true?',
     context:[`A square of side ${k} cm is cut out of ${where} of a rectangular piece of paper.`],
     picture:figure(`A rectangle ${W} cm by ${H} cm. A square of side ${k} cm is cut out of ${where}. The cut-out square is shown dotted.`,[{k:'poly',p:P,fill:'a'},{k:'poly',p:cut,fill:'none',dash:true},side([0,0],[W,0],`${W} cm`,true),side([0,0],[0,H],`${H} cm`)]),
     answer:corner?A:B,clue:'Compare the edges that are cut away with the new edges that appear.',start:corner?'At a corner, two edges are cut away and two new edges of the same length appear.':'In the middle of an edge, one piece of edge is cut away but three new edges appear.',
     steps:[['The paper left has less area because a piece was cut away.'],corner?['At a corner, the 2 edges cut away are replaced by 2 edges of the same length. The perimeter stays the same.']:['In the middle of an edge, 1 piece of edge is cut away and 3 new edges appear, so the perimeter is greater.'],[corner?A:B]],
     slips:[s(corner?B:A,'the edges were not compared carefully','Look at which edges are cut away and which new edges appear.'),s(D,'the perimeter was thought to get smaller','Cutting away a piece makes the area smaller, but the perimeter does not get smaller here.')]},[corner?B:A,C,D]);
   }
   const W=m.r.int(5,10)*2,H=m.r.int(8,Math.min(14,W-2)),k=m.r.pick([2,4]),d=m.r.int(2,4),x1=(W-k)/2;
   const P:Pt[]=[[0,0],[W,0],[W,H],[x1+k,H],[x1+k,H-d],[x1,H-d],[x1,H],[0,H]];
   return m.pair({ask:'(a) What is the perimeter of the paper that is left? (b) What is the area of the paper that is left?',
    context:[`A rectangular piece of paper is ${W} cm long and ${H} cm wide. A small rectangle ${k} cm wide and ${d} cm deep is cut out of the middle of the top edge.`],
    picture:figure(`A rectangle ${W} cm by ${H} cm with a small rectangle ${k} cm wide and ${d} cm deep cut out of the middle of its top edge.`,[{k:'poly',p:P,fill:'a'},side([0,0],[W,0],`${W} cm`,true),side([0,0],[0,H],`${H} cm`),side([x1,H-d],[x1+k,H-d],`${k} cm`),side([x1,H-d],[x1,H],`${d} cm`,true)]),
    clue:'The cut-out takes away a piece of the top edge but adds 3 new edges.',start:`The top edge loses ${k} cm, and the 3 new edges are ${d} cm, ${k} cm and ${d} cm long.`,
    steps:[['Find the perimeter of the whole rectangle.',`2 × (${W} + ${H}) = ${2*(W+H)} cm`],[`The notch takes ${k} cm from the top edge but adds a bottom edge of ${k} cm, so only its 2 sides of ${d} cm are new.`,`${2*(W+H)} + ${d} + ${d} = ${2*(W+H)+2*d} cm`],['Find the area of the cut-out.',`${k} × ${d} = ${k*d} cm²`],['Take it away from the area of the rectangle.',`${W} × ${H} − ${k*d} = ${W*H-k*d} cm²`]]},[2*(W+H)+2*d,W*H-k*d],['(a) Perimeter (cm)','(b) Area (cm²)']);
  }},
 {id:'p3-greatest-area-fence',family:'read:p3-078',from:[71803],title:'The rectangle with the greatest area for the same fence',objective:'Compare the areas of rectangles that have the same perimeter and find which one is greatest.',skillIds:[AREA2,AREA3],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES);
   const S=v===0?m.r.int(10,15):m.r.int(9,15),P=2*S;
   if(v===0){
    const ws=m.r.shuffle(Array.from({length:Math.floor(S/2)-1},(_,i)=>i+2)).slice(0,4);
    const cap=Math.floor(S/2),names=['A','B','C','D'],items:FigureItem[]=[];
    ws.forEach((w,i)=>{const l=S-w,ox=(i%2)*(S+3),oy=(1-Math.floor(i/2))*(cap+3);
     items.push({k:'poly',p:rect(ox,oy,l,w),fill:i%2?'b':'a'},{k:'text',at:[ox+l/2,oy+w/2],t:names[i],big:true},side([ox,oy],[ox+l,oy],`${l} m`,true),side([ox,oy],[ox,oy+w],`${w} m`));});
    const best=ws.indexOf(Math.max(...ws)),longest=ws.indexOf(Math.min(...ws));
    const label=ws.map((w,i)=>`${names[i]} is ${S-w} m by ${w} m`).join(', ');
    return m.choose({ask:'Which enclosure has the greatest area?',
     context:[`${who} has ${P} m of fencing. ${who} uses all of it to make a rectangular enclosure for ducks. ${who} is choosing between the 4 enclosures shown.`],
     picture:figure(`Four rectangular enclosures, each with a perimeter of ${P} m: ${label}.`,items),
     answer:`Enclosure ${names[best]}`,clue:'Find the area of each enclosure by multiplying its two sides. Compare the areas.',start:`Enclosure ${names[0]} has an area of ${S-ws[0]} × ${ws[0]} = ${(S-ws[0])*ws[0]} m². Find the others.`,
     steps:[...ws.map((w,i):[string,string]=>[`Find the area of Enclosure ${names[i]}.`,`${S-w} × ${w} = ${(S-w)*w} m²`]),[`Enclosure ${names[best]} has the greatest area.`,`${(S-ws[best])*ws[best]} m² is the largest`]],
     slips:[s(`Enclosure ${names[longest]}`,'the longest side was picked',`The longest enclosure is not the largest. Multiply the two sides to find each area.`)]},names.filter((_,i)=>i!==best).map(n=>`Enclosure ${n}`));
   }
   const best=Math.floor(S/2)*Math.ceil(S/2);
   return m.ask({ask:'What is the greatest area the enclosure can have?',answer:best,unit:'m²',
    context:[`${who} has ${P} m of fencing. ${who} uses all of it to make a rectangular enclosure. The length and breadth are whole numbers of metres.`],
    clue:'The length and breadth together are half of the fencing. List the pairs that make that total and find the area of each.',start:`The length and breadth add up to ${P} ÷ 2 = ${S} m. Try 1 and ${S-1}, then 2 and ${S-2}, and so on.`,
    steps:[['Find the length and breadth added together.',`${P} ÷ 2 = ${S} m`],['The area is greatest when the two sides are as close as possible.',`${Math.ceil(S/2)} + ${Math.floor(S/2)} = ${S}`],['Find the area.',`${Math.ceil(S/2)} × ${Math.floor(S/2)} = ${best} m²`]],
    slips:[s(1*(S-1),'the first pair was used',`Try other pairs. The area is greater when the two sides are closer in size.`),s(Math.pow(S/2,2),'two equal sides were used',`The sides must be whole numbers of metres. Use the whole numbers closest to each other.`)]});
  }},
 {id:'p3-square-pieces-from-rectangle',family:'read:p3-079',from:[95653],title:'Square pieces cut from a rectangle',objective:'Count how many whole squares fit along each side of a rectangle and multiply the two counts.',skillIds:[AREA3],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES);
   const d=m.until(()=>{const sd=m.r.int(2,6),L=m.r.int(12,34),W=m.r.int(8,L-2);return {sd,L,W};},
    x=>(x.L%x.sd!==0||x.W%x.sd!==0)&&Math.floor(x.L*x.W/(x.sd*x.sd))>Math.floor(x.L/x.sd)*Math.floor(x.W/x.sd)&&![x.L,x.W,x.sd].includes(Math.floor(x.L/x.sd)*Math.floor(x.W/x.sd))&&![x.L,x.W,x.sd].includes(x.L*x.W-Math.floor(x.L/x.sd)*Math.floor(x.W/x.sd)*x.sd*x.sd));
   const {sd,L,W}=d,a=Math.floor(L/sd),b=Math.floor(W/sd),n=a*b,left=L*W-n*sd*sd;
   const pic=figure(`A rectangular piece of cardboard ${L} cm long and ${W} cm wide. One square piece with sides of ${sd} cm is shown in a corner.`,[{k:'poly',p:rect(0,0,L,W),fill:'paper'},{k:'poly',p:rect(0,0,sd,sd),fill:'a'},side([0,0],[L,0],`${L} cm`,true),side([L,0],[L,W],`${W} cm`,true),side([0,W],[sd,W],`${sd} cm`)]);
   const common=[['How many pieces fit along the length?',`${L} ÷ ${sd} = ${a} remainder ${L-a*sd}, so ${a} pieces`],['How many pieces fit along the width?',`${W} ÷ ${sd} = ${b} remainder ${W-b*sd}, so ${b} pieces`],['Multiply the two numbers of pieces.',`${a} × ${b} = ${n}`]] as [string,string][];
   if(v===0)return m.ask({ask:`How many whole square pieces can ${who} get?`,answer:n,unit:'pieces',
    context:[`${who} cuts a rectangular piece of cardboard into square pieces. Each square piece has sides of ${sd} cm. Only whole square pieces are counted.`],picture:pic,
    clue:'Count how many pieces fit along the length and along the width. Only whole pieces count.',start:`Divide ${L} by ${sd} and ${W} by ${sd}. Keep only the whole number each time.`,steps:common,
    slips:[s(Math.floor(L*W/(sd*sd)),'the areas were divided',`The leftover strips cannot be made into whole squares. Count the pieces along each side instead.`),s(a+b,'the two counts were added',`The pieces fill rows and columns. Multiply the two counts.`)]});
   return m.ask({ask:'What is the area of the cardboard that is left over?',answer:left,unit:'cm²',
    context:[`${who} cuts as many whole square pieces as possible from a rectangular piece of cardboard. Each square piece has sides of ${sd} cm.`],picture:pic,
    clue:'Find how many whole pieces fit. Take their area away from the area of the cardboard.',start:`Find how many pieces fit along the length and along the width first.`,
    steps:[...common,['Find the area of the pieces.',`${n} × ${sd} × ${sd} = ${n*sd*sd} cm²`],['Take it away from the area of the cardboard.',`${L} × ${W} − ${n*sd*sd} = ${left} cm²`]],
    slips:[s(n*sd*sd,'the area of the pieces was given',`That is the area used. Find the area left over.`),s(L*W-Math.floor(L*W/(sd*sd))*sd*sd,'the areas were divided',`Whole pieces fit along rows and columns, so count them that way.`)]});
  }},
 {id:'p3-grid-figure-pairs',family:'read:p3-052',from:[94546,52373],title:'Choose two grid figures by area or perimeter',objective:'Find the area and perimeter of figures on a 1-cm grid and pick the two that meet a condition.',skillIds:[AREA1,AREA2],
  make:m=>{
   const v=m.variant(2),names=['A','B','C','D'];
   type F={W:number;H:number;cw:number;ch:number;a:number;p:number};
   const mk=():F=>{const W=m.r.int(2,6),H=m.r.int(2,5),l=m.r.pick([false,true,true]),cw=l?m.r.int(1,W-1):0,ch=l?m.r.int(1,H-1):0;return {W,H,cw,ch,a:W*H-cw*ch,p:2*(W+H)};};
   const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
   const f=m.until(()=>{const fs=[mk(),mk(),mk(),mk()],T=m.r.pick(fs).a+m.r.pick(fs).a;return {fs,T};},
    x=>{const fs=x.fs;
     if(v===0)return x.T>=12&&x.T<=30&&pairs.filter(([i,j])=>fs[i].a+fs[j].a===x.T).length===1;
     const eq=pairs.filter(([i,j])=>fs[i].a===fs[j].a);return eq.length===1&&fs[eq[0][0]].p!==fs[eq[0][1]].p;});
   const items:FigureItem[]=[];
   f.fs.forEach((g,i)=>{const ox=(i%2)*8,oy=(1-Math.floor(i/2))*7;items.push(...lCells(g.W,g.H,g.cw,g.ch,ox,oy).map(c=>({...c,fill:(['a','b','c','d'] as const)[i]} as FigureItem)),{k:'text',at:[ox+g.W/2,oy-0.9],t:names[i],big:true});});
   const desc=f.fs.map((g,i)=>`${names[i]} is ${g.W} squares wide and ${g.H} squares high${g.cw?`, with a block ${g.cw} ${g.cw===1?'square':'squares'} wide and ${g.ch} ${g.ch===1?'square':'squares'} high missing from its top right corner`:''}`).join('; ');
   const pic=figure(`Four figures on a square grid. Each small square is 1 cm by 1 cm. ${desc}.`,items);
   const ans=v===0?pairs.find(([i,j])=>f.fs[i].a+f.fs[j].a===f.T)!:pairs.find(([i,j])=>f.fs[i].a===f.fs[j].a)!;
   const nm=(p:number[])=>`${names[p[0]]} and ${names[p[1]]}`;
   const wrong=pairs.filter(p=>p!==ans).map(nm);
   const areas=f.fs.map((g,i):[string,string]=>[`Find the area of Figure ${names[i]}.`,g.cw?`${g.W} × ${g.H} − ${g.cw} × ${g.ch} = ${g.a} cm²`:`${g.W} × ${g.H} = ${g.a} cm²`]);
   if(v===0)return m.choose({ask:`Which 2 figures together make an area of ${f.T} cm²?`,context:['The figures are drawn on a 1-cm square grid.'],picture:pic,answer:nm(ans),
    clue:'Find the area of each figure. Then look for the two areas that add up to the number given.',start:`Count the squares in Figure A, or multiply its sides. Do the same for B, C and D.`,
    steps:[...areas,[`Only Figures ${nm(ans)} add up to the total.`,`${f.fs[ans[0]].a} + ${f.fs[ans[1]].a} = ${f.T} cm²`]]},wrong,6);
   const per=f.fs.map((g,i):[string,string]=>[`Find the perimeter of Figure ${names[i]}.`,`${g.p} cm`]);
   return m.choose({ask:'Which 2 figures have the same area but different perimeters?',context:['The figures are drawn on a 1-cm square grid.'],picture:pic,answer:nm(ans),
    clue:'Find the area and the perimeter of every figure. First find the two with equal areas.',start:'Count the squares in each figure to find its area. Then find the distance round each figure.',
    steps:[...areas,[`Figures ${nm(ans)} have the same area.`,`${f.fs[ans[0]].a} cm²`],...per,['Their perimeters are different.',`${f.fs[ans[0]].p} cm and ${f.fs[ans[1]].p} cm`]]},wrong,6);
  }},
];
export default define(3,PATTERNS);
