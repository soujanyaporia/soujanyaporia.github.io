import {define,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {type Step} from '../core/kit';

/** Primary 4 area and perimeter, second set: moved squares, holes, wire, symmetry, closed paths. */

const box=(x:number,y:number,w:number,h:number,fill:'a'|'b'|'c'|'d'|'shade'|'paper'|'none'='a'):FigureItem=>({k:'poly',p:rect(x,y,w,h),fill});
const tag=(at:Pt,t:string,dx:number,dy:number):FigureItem=>({k:'text',at,t,dx,dy});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);

const PATTERNS:Pattern[]=[
 {id:'p4-s2-moved-square',family:'area-perimeter:F027',from:[2409],title:'A square moved to the side of a rectangle',objective:'Find how the perimeter grows when a square is cut from a corner and stuck to a side, then use it to find the square.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const W=m.r.int(10,22),L=m.r.int(W+2,34),s=m.r.int(3,Math.min(9,W-3)),P0=2*(L+W),P=P0+2*s;
   const out:Pt[]=[[0,0],[L+s,0],[L+s,s],[L,s],[L,W],[s,W],[s,W-s],[0,W-s]];
   const picture=figure(`Figure B: a rectangle with a square cut from its top left corner. The same square is stuck, with no overlap, to the right side at the bottom.`,[{k:'poly',p:out,fill:'a'},
    {k:'equal',a:[0,W-s],b:[s,W-s]},{k:'equal',a:[L,0],b:[L,s]}]);
   return m.pair({ask:'(a) What is the perimeter of Figure A? (b) What is the area of the square that was cut off?',
    context:[`A rectangular piece of paper is ${L} cm long and ${W} cm wide. It is called Figure A.`,'A square is cut from one corner and stuck to one side of the rest of the paper. There is no overlap. This makes Figure B.',`Figure B has a perimeter of ${P} cm.`],picture,
    clue:'Cutting a square from a corner does not change the perimeter. Sticking it on a side adds two of its sides.',start:`Find the perimeter of Figure A first: ${L} cm long and ${W} cm wide. Figure B is longer by ${P-P0} cm.`,
    steps:[['Find the perimeter of Figure A.',`2 × (${L} + ${W}) = ${P0} cm`],['Figure B is longer. Find how much longer.',`${P} − ${P0} = ${2*s} cm`],['Sticking the square on a side hides 1 side and shows 3 sides, so 2 more sides are added. Find one side.',`${2*s} ÷ 2 = ${s} cm`],['Find the area of the square.',`${s} × ${s} = ${s*s} cm²`]] as Step[]},[P0,s*s],['(a) Perimeter of Figure A (cm)','(b) Area of the square (cm²)']);
  }},

 {id:'p4-s2-square-hole-side',family:'area-perimeter:F032',from:[95462],title:'The side of a square from the shaded area around it',objective:'Take the shaded area away from the rectangle to find the unshaded square, then find its side.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const s=m.r.int(4,14),H=m.r.int(s+3,s+9),Wd=m.r.int(H+1,H+10),x=m.r.int(1,Wd-s-1),y=m.r.int(1,H-s-1),whole=Wd*H,sh=whole-s*s,v=m.variant(2);
   const unit=v?'m':'cm';
   return m.ask({ask:`What is the length of one side of Square Z?`,answer:s,unit,
    context:[`ABCD is a rectangle. AB is ${Wd} ${unit} and BC is ${H} ${unit}.`,`Square Z is inside the rectangle. The area of the shaded part is ${sh} ${unit}².`],
    picture:figure(`Rectangle ABCD, ${Wd} ${unit} long and ${H} ${unit} wide. A square marked Z inside it is not shaded. The rest of the rectangle is shaded.`,[box(0,0,Wd,H,'shade'),box(x,y,s,s,'paper'),tag([x+s/2,y+s/2],'Z',0,0),
     {k:'side',a:[0,0],b:[Wd,0],t:`${Wd} ${unit}`,flip:true},{k:'side',a:[Wd,0],b:[Wd,H],t:`${H} ${unit}`,flip:true},tag([0,0],'A',-10,-10),tag([Wd,0],'B',10,-10),tag([Wd,H],'C',10,10),tag([0,H],'D',-10,10)]),
    clue:'The rectangle is made of the shaded part and the square. Take the shaded part away from the whole to find the square.',start:`Find the area of the whole rectangle: ${Wd} × ${H}.`,
    steps:[['Find the area of the whole rectangle.',`${Wd} × ${H} = ${whole} ${unit}²`],['Take the shaded area away to find the area of Square Z.',`${whole} − ${sh} = ${s*s} ${unit}²`],['Find the side: which number times itself gives this area?',`${s} × ${s} = ${s*s}`]] as Step[],
    slips:[{value:s*s,slip:'the area of the square was given as its side',say:'That is the area of Z. The side is the number that multiplies by itself to give that area.'},{value:whole,slip:'the area of the whole rectangle was given',say:'That is the rectangle. Take the shaded part away first, then find the side of the square.'},{value:Math.round(sh/4),slip:'the shaded area was divided by 4',say:'The sides of the square are not found by sharing the shaded area. Find the area of the square first.'}]});
  }},

 {id:'p4-s2-grid-rectangle-point',family:'area-perimeter:F017',from:[38068],title:'Choose the corner that makes a rectangle of a given area',objective:'Divide the area by the given side to find the other side, then pick the corner of the rectangle on a grid.',skillIds:['P4.S.AREA.01','P4.S.SHAPE.01'],
  make:m=>{
   const a=m.r.int(3,8),h=m.r.int(2,6),A=a*h;
   const hs=m.r.shuffle([...new Set([h,h+1,h+2,Math.max(1,h-1),h+3])].filter(v=>v>0)).slice(0,4);
   if(!hs.includes(h))hs[0]=h;
   const order=m.r.shuffle(hs),letters=['P','Q','R','S'],ans=letters[order.indexOf(h)];
   const cols=a+3,rows=Math.max(...order)+2,wx:Pt=[1,0],xx:Pt=[1+a,0];
   const items:FigureItem[]=[...range(cols+1).map(i=>({k:'line' as const,p:[[i,0],[i,rows]] as Pt[],thin:true})),...range(rows+1).map(j=>({k:'line' as const,p:[[0,j],[cols,j]] as Pt[],thin:true})),
    {k:'line',p:[wx,xx]},{k:'dot',at:wx},{k:'dot',at:xx},tag(wx,'W',-9,-12),tag(xx,'X',9,-12),
    ...order.flatMap((v,i):FigureItem[]=>[{k:'dot',at:[1+a,v]},tag([1+a,v],letters[i],12,6)])];
   return m.choose({ask:`Which point can be Y so that rectangle WXYZ has an area of ${A} cm²?`,answer:ans,context:['Each square on the grid has sides of 1 cm.',`W and X are two corners of a rectangle WXYZ. WX is ${a} cm long. Y is one of the points P, Q, R and S.`],
    picture:figure(`A square grid with a line WX, ${a} cm long, drawn along a grid line. Four points P, Q, R and S lie in a column above X at different heights.`,items),
    clue:'Area is length times breadth. You know the area and one side, so divide to find the other side.',start:`Divide the area ${A} by the length of WX, ${a}, to find how far Y must be above X.`,
    steps:[['Find how far above X the point Y must be.',`${A} ÷ ${a} = ${h} cm`],[`Count ${h} squares up from X and find the point.`,`Y is point ${ans}`]] as Step[]},letters.filter(l=>l!==ans));
  }},

 {id:'p4-s2-wire-square-rectangle',family:'area-perimeter:F016',from:[72152],title:'One wire bent into a square and a rectangle',objective:'Take the rectangle’s perimeter from the length of the wire to find the square.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const w=m.r.int(3,10),l=m.r.int(w+1,w+9),s=m.until(()=>m.r.int(4,12),x=>x!==l&&x!==w),T=4*s+2*(l+w),v=m.variant(2),R=2*(l+w);
   const picture=figure(`A rectangle ${l} cm long and ${w} cm wide. This is the rectangle made from the wire.`,[box(0,0,l,w,'b'),{k:'side',a:[0,0],b:[l,0],t:`${l} cm`,flip:true},{k:'side',a:[l,0],b:[l,w],t:`${w} cm`,flip:true}]);
   return m.ask({ask:v?'What is the length of one side of the square?':'What is the area of the square?',answer:v?s:s*s,unit:v?'cm':'cm²',
    context:[`A wire ${T} cm long is cut into 2 pieces. One piece is bent to make a square and the other to make a rectangle.`,`The rectangle is ${l} cm long and ${w} cm wide.`,'No wire is left over.'],picture,
    clue:'The wire is shared between the two shapes. The rectangle uses its perimeter, and the square uses the rest.',start:`Find the perimeter of the rectangle first: 2 × (${l} + ${w}).`,
    steps:[['Find the perimeter of the rectangle.',`2 × (${l} + ${w}) = ${R} cm`],['Take it away from the whole wire to find the perimeter of the square.',`${T} − ${R} = ${4*s} cm`],['Divide by 4 to find one side.',`${4*s} ÷ 4 = ${s} cm`],...(v?[]:[['Find the area of the square.',`${s} × ${s} = ${s*s} cm²`]] as Step[])] as Step[],
    slips:[{value:v?s*s:s,slip:v?'the area was found':'the side was given',say:v?'The question asks for the side, not the area.':'You found the side. The question asks for the area: multiply the side by itself.'},{value:T/4,slip:'the whole wire was shared into 4 sides',say:'Some of the wire is used for the rectangle. Take its perimeter away first.'},{value:(T-R)/2,slip:'the square’s perimeter was divided by 2',say:'A square has 4 equal sides, so divide its perimeter by 4.'}]});
  }},

 {id:'p4-s2-symmetric-house',family:'area-perimeter:F026',from:[79804],title:'Perimeter of a triangle and rectangle joined, using symmetry',objective:'Use the line of symmetry to find the lengths that are not marked, then add the sides on the outside.',skillIds:['P4.S.SYM.01','P4.S.AREA.02'],
  make:m=>{
   const [a,t,c]=m.r.pick([[3,4,5],[6,8,10],[5,12,13],[4,3,5],[8,6,10],[9,12,15],[12,5,13]]),H=m.r.int(4,12),v=m.variant(2),W=2*a,P=W+2*H+2*c;
   const items:FigureItem[]=[box(0,0,W,H,'a'),{k:'poly',p:[[0,H],[W,H],[a,H+t]],fill:'b'},{k:'line',p:[[a,-0.8],[a,H+t+0.8]],dash:true},tag([a,H+t+0.8],'line of symmetry',0,12)];
   if(v===0)items.push({k:'side',a:[a,0],b:[W,0],t:`${a} cm`,flip:true},{k:'side',a:[0,0],b:[0,H],t:`${H} cm`},{k:'side',a:[W,H],b:[a,H+t],t:`${c} cm`,flip:true});
   else items.push({k:'side',a:[0,0],b:[W,0],t:`${W} cm`,flip:true},{k:'side',a:[W,0],b:[W,H],t:`${H} cm`,flip:true},{k:'side',a:[a,H+t],b:[0,H],t:`${c} cm`,flip:true});
   return m.ask({ask:'What is the perimeter of the whole figure?',answer:P,unit:'cm',context:['The figure is made of a triangle on top of a rectangle. The dotted line is a line of symmetry.'],
    picture:figure(`A triangle sits on top of a rectangle. A dotted line of symmetry runs down the middle. ${v===0?`Marked: half of the bottom side from the line to the corner is ${a} cm, the left side is ${H} cm and the right sloping side is ${c} cm.`:`Marked: the bottom side is ${W} cm, the right side is ${H} cm and the left sloping side is ${c} cm.`}`,items),
    clue:'The two halves of the figure match. A side on one half has an equal side on the other half. The side where the triangle meets the rectangle is not on the outside.',start:v===0?`The bottom half-side is ${a} cm. The whole bottom side is twice as long.`:`The left sloping side is ${c} cm. The right sloping side is the same length.`,
    steps:(v===0?[['The bottom side is two halves.',`${a} × 2 = ${W} cm`],['The right side of the rectangle is the same as the left side.',`${H} cm`],['The left sloping side matches the right one.',`${c} cm`]]:[['The left side of the rectangle is the same as the right side.',`${H} cm`],['The right sloping side matches the left one.',`${c} cm`],['The bottom side is marked.',`${W} cm`]]).concat([['Add the sides on the outside: the bottom, 2 sides of the rectangle and 2 sloping sides.',`${W} + ${H} + ${H} + ${c} + ${c} = ${P} cm`]]) as Step[],
    slips:[{value:P+W,slip:'the side between the triangle and the rectangle was added',say:'That side is inside the figure, so it is not part of the perimeter.'},{value:v===0?P-a:P-c,slip:v===0?'only half of the bottom side was used':'only one sloping side was used',say:v===0?'The bottom side is twice the length marked.':'There are two sloping sides, and they are equal.'}]});
  }},

 {id:'p4-s2-rectangle-perimeter-shaded',family:'area-perimeter:F033',from:[103135],title:'Rectangle perimeter from its shaded part and squares',objective:'Add the unshaded squares back to the shaded area to find the whole rectangle, then find its perimeter.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const sq=m.r.int(2,5),n=m.r.int(3,6),b=m.r.int(sq+2,sq+7),l=m.r.int(n*sq+n+1,n*sq+n+12),sh=l*b-n*sq*sq,P=2*(l+b);
   const gap=(l-n*sq)/(n+1),y=(b-sq)/2,items:FigureItem[]=[box(0,0,l,b,'shade'),...range(n).map(i=>box(gap*(i+1)+sq*i,y,sq,sq,'paper')),{k:'side',a:[0,0],b:[0,b],t:`${b} cm`}];
   return m.ask({ask:'What is the perimeter of the rectangle?',answer:P,unit:'cm',
    context:[`The breadth of the rectangle is ${b} cm.`,`There are ${n} identical squares inside it. Each square has sides of ${sq} cm and is not shaded.`,`The area of the shaded part is ${sh} cm².`],
    picture:figure(`A rectangle with breadth ${b} cm. ${n} equal unshaded squares of side ${sq} cm stand in a row inside it. The rest is shaded.`,items),
    clue:'Shaded part plus unshaded squares make the whole rectangle. Then use area = length × breadth to find the length.',start:`Find the area of the ${n} squares: ${n} × ${sq} × ${sq}.`,
    steps:[['Find the area of all the squares.',`${n} × ${sq} × ${sq} = ${n*sq*sq} cm²`],['Add it to the shaded area to find the area of the rectangle.',`${sh} + ${n*sq*sq} = ${l*b} cm²`],['Divide by the breadth to find the length.',`${l*b} ÷ ${b} = ${l} cm`],['Find the perimeter.',`2 × (${l} + ${b}) = ${P} cm`]] as Step[],
    slips:[{value:l,slip:'the length was given as the perimeter',say:'That is the length. The perimeter is all the way round: 2 lengths and 2 breadths.'},{value:l*b,slip:'the area was given',say:'That is the area. The question asks for the perimeter.'}]});
  }},

 {id:'p4-s2-two-squares-rectangle',family:'area-perimeter:F013',from:[32411],title:'Two squares and two rectangles make one big square',objective:'Find the sides of the two squares from their areas, then use them for the rectangles and the whole figure.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const a=m.r.int(4,10),b=m.r.int(2,a-1),v=m.variant(3),big=a+b;
   const items:FigureItem[]=[box(0,0,a,a,'a'),box(a,a,b,b,'b'),box(0,a,a,b,'c'),box(a,0,b,a,'c'),tag([a/2,a/2],`${a*a} cm²`,0,0),tag([a+b/2,a+b/2],`${b*b} cm²`,0,0),tag([0,0],'P',-10,-10),tag([big,0],'Q',10,-10),tag([big,big],'R',10,10),tag([0,big],'S',-10,10)];
   const [ask,ans,unit,steps,slip]=v===0?['What is the area of one of the rectangles?',a*b,'cm²',[['The side of the big square is the number that multiplies by itself to give its area.',`${a} × ${a} = ${a*a}, so the side is ${a} cm`],['Do the same for the small square.',`${b} × ${b} = ${b*b}, so the side is ${b} cm`],['A rectangle is as long as the big square’s side and as wide as the small square’s side. Find its area.',`${a} × ${b} = ${a*b} cm²`]] as Step[],{value:a*a-b*b,slip:'the areas of the two squares were subtracted',say:'The rectangle’s sides come from the squares’ sides, not from their areas. Find each side first.'}]
   :v===1?['What is the perimeter of PQRS?',4*big,'cm',[['Find the side of the big square.',`${a} × ${a} = ${a*a}, so ${a} cm`],['Find the side of the small square.',`${b} × ${b} = ${b*b}, so ${b} cm`],['Each side of PQRS is made of one side of each square.',`${a} + ${b} = ${big} cm`],['PQRS has 4 equal sides.',`4 × ${big} = ${4*big} cm`]] as Step[],{value:a*a+b*b,slip:'the two areas were added',say:'That adds areas. A perimeter is a length: find the sides first.'}]
   :['What is the area of PQRS?',big*big,'cm²',[['Find the side of the big square.',`${a} × ${a} = ${a*a}, so ${a} cm`],['Find the side of the small square.',`${b} × ${b} = ${b*b}, so ${b} cm`],['Each side of PQRS is the two sides added.',`${a} + ${b} = ${big} cm`],['Find the area of PQRS.',`${big} × ${big} = ${big*big} cm²`]] as Step[],{value:a*a+b*b,slip:'only the two squares were added',say:'The two rectangles are part of PQRS too. Find the side of PQRS and multiply it by itself.'}];
   return m.ask({ask,answer:ans,unit,context:['PQRS is made of two squares and two rectangles. The two rectangles are identical.',`The area of the big square is ${a*a} cm² and the area of the small square is ${b*b} cm².`],
    picture:figure(`A big square with a small square at the opposite corner, and two identical rectangles filling the other two corners, to make the square PQRS. The big square has area ${a*a} cm² and the small square ${b*b} cm².`,items),
    clue:'The side of a square is the number that gives its area when multiplied by itself.',start:`What number times itself makes ${a*a}? What number times itself makes ${b*b}?`,steps:steps,slips:[slip]});
  }},

 {id:'p4-s2-closed-path-markers',family:'area-perimeter:F009',from:[13503],title:'Markers equally spaced around a closed path',objective:'Count the gaps around a closed path, which are as many as the markers, to find the path’s length, the spacing or the number of markers.',skillIds:['P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),names=['lamp posts','flags','cones','bins'],th=m.r.pick(names);
   if(v===0){
    const d=m.r.pick([2,3,4,5]),l=d*m.r.int(3,6),w=d*m.r.int(2,l/d-1),n=2*(l+w)/d,items:FigureItem[]=[box(0,0,l,w,'none')];
    for(let i=0;i<l/d;i++)items.push({k:'dot',at:[i*d,0]},{k:'dot',at:[l-i*d,w]});
    for(let j=0;j<w/d;j++)items.push({k:'dot',at:[l,j*d]},{k:'dot',at:[0,w-j*d]});
    return m.ask({ask:`How many ${th} are there?`,answer:n,context:[`A rectangular field is ${l} m long and ${w} m wide. ${th[0].toUpperCase()+th.slice(1)} are placed all round the edge, ${d} m apart. There is one at each corner.`],
     picture:figure(`A rectangle ${l} m by ${w} m with a dot at each corner and more dots along the edges at equal gaps. Each dot is a place for one of the ${th}.`,[...items,{k:'side',a:[0,0],b:[l,0],t:`${l} m`,flip:true},{k:'side',a:[l,0],b:[l,w],t:`${w} m`,flip:true}]),
     clue:'Go all the way round. The distance round the edge is shared into equal gaps, and there are as many gaps as there are markers.',start:`Find the distance all the way round the field: 2 × (${l} + ${w}).`,
     steps:[['Find the distance round the field.',`2 × (${l} + ${w}) = ${2*(l+w)} m`],['Divide by the gap between neighbours.',`${2*(l+w)} ÷ ${d} = ${n}`]] as Step[],
     slips:[{value:n+1,slip:'1 was added for the first one',say:'On a closed path the last gap ends at the first marker, so the number of markers is the same as the number of gaps.'},{value:l/d+w/d,slip:'only 2 sides were counted',say:'The path goes all the way round, so count all 4 sides.'}]});
   }
   const n=m.r.int(6,14),d=m.r.pick([3,4,5,6,8,10]),P=n*d,circle:FigureItem[]=[{k:'circle',c:[0,0],r:5,fill:'none'},...range(n).map(i=>({k:'dot' as const,at:[5*Math.cos(2*Math.PI*i/n),5*Math.sin(2*Math.PI*i/n)] as Pt}))];
   if(v===1)return m.ask({ask:'What is the distance all the way round the pond?',answer:P,unit:'m',context:[`There are ${n} ${th} equally spaced round a pond. The distance between neighbouring ${th} is ${d} m.`],
    picture:figure(`A circle with ${n} dots equally spaced round it, one for each of the ${th}.`,circle),
    clue:'Round a pond there is a gap after every marker, so the number of gaps is the number of markers.',start:`There are ${n} gaps of ${d} m each.`,
    steps:[['Count the gaps: there are as many gaps as markers.',`${n} gaps`],['Multiply by the length of one gap.',`${n} × ${d} = ${P} m`]] as Step[],
    slips:[{value:(n-1)*d,slip:'1 gap was left out',say:'The path is a closed loop, so there is also a gap between the last marker and the first.'},{value:(n+1)*d,slip:'an extra gap was added',say:'The number of gaps round a loop is the same as the number of markers.'}]});
   return m.ask({ask:`How far apart are neighbouring ${th}?`,answer:d,unit:'m',context:[`There are ${n} ${th} equally spaced round a pond. The distance all the way round the pond is ${P} m.`],
    picture:figure(`A circle with ${n} dots equally spaced round it, one for each of the ${th}.`,circle),
    clue:'Round a pond there are as many equal gaps as markers. Share the distance round into that many gaps.',start:`There are ${n} gaps. Share ${P} m among them.`,
    steps:[['Count the gaps: there are as many gaps as markers.',`${n} gaps`],['Share the distance round equally.',`${P} ÷ ${n} = ${d} m`]] as Step[],
    slips:[{value:P/(n-1),slip:'the distance was divided by 1 less than the number of markers',say:'That works for a straight line. Round a loop there are as many gaps as markers.'}]});
  }},

 {id:'p4-s2-square-rectangle-area-ratio',family:'area-perimeter:F014',from:[33224],title:'A square and a rectangle of the same height, joined',objective:'Use the same height to turn “times the area” into “times as long”.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(2),unit=m.r.pick(['cm','m']);
   if(v===0){
    const k=m.r.int(2,5),s=m.r.int(3,9),tot=(k+1)*s;
    return m.ask({ask:'What is the length of the whole figure?',answer:tot,unit,context:[`The figure is made of Square S and Rectangle R joined side by side. The side of Square S is ${s} ${unit}.`,`The area of Rectangle R is ${k} times the area of Square S.`],
     picture:figure(`Square S joined to the left side of Rectangle R. They are equally tall. The side of S is ${s} ${unit}.`,[box(0,0,s,s,'a'),box(s,0,k*s,s,'b'),tag([s/2,s/2],'S',0,0),tag([s+k*s/2,s/2],'R',0,0),{k:'side',a:[0,0],b:[0,s],t:`${s} ${unit}`}]),
     clue:'The square and the rectangle are equally tall. So if the rectangle has 3 times the area, it is 3 times as long.',start:`The rectangle has ${k} times the area of the square, so it is ${k} times as long as the square’s side.`,
     steps:[['Find the length of Rectangle R.',`${k} × ${s} = ${k*s} ${unit}`],['Add the length of Square S.',`${s} + ${k*s} = ${tot} ${unit}`]] as Step[],
     slips:[{value:k*s,slip:'the length of the rectangle only was given',say:'That is only Rectangle R. The whole figure also has Square S.'},{value:k*s*s,slip:'an area was found',say:'You found an area. The question asks for a length.'}]});
   }
   const k=m.r.int(2,5),u=m.r.int(2,7),tot=(k+1)*u,w=k*u;
   return m.ask({ask:'What is the length of Rectangle R?',answer:w,unit,context:[`The figure is made of Square S and Rectangle R joined side by side. The whole figure is ${tot} ${unit} long.`,`The area of Rectangle R is ${k} times the area of Square S.`],
    picture:figure(`Square S joined to the left side of Rectangle R. They are equally tall. The whole figure is ${tot} ${unit} long.`,[box(0,0,u,u,'a'),box(u,0,w,u,'b'),tag([u/2,u/2],'S',0,0),tag([u+w/2,u/2],'R',0,0),{k:'side',a:[0,0],b:[tot,0],t:`${tot} ${unit}`,flip:true}]),
    clue:'The square and the rectangle are equally tall. So if the rectangle has 3 times the area, it is 3 times as long.',start:`Rectangle R is ${k} times as long as Square S. So the whole figure is ${k} + 1 times as long as Square S.`,
    steps:[['Count the equal parts: 1 for the square and some for the rectangle.',`1 + ${k} = ${k+1} parts`],['Find the length of one part, which is the side of Square S.',`${tot} ÷ ${k+1} = ${u} ${unit}`],['Find the length of Rectangle R.',`${k} × ${u} = ${w} ${unit}`]] as Step[],
    slips:[{value:u,slip:'the length of the square was given',say:'That is Square S. Rectangle R is longer.'},{value:tot/k,slip:'the whole length was divided by the number of times only',say:'The whole figure is the square and the rectangle. Divide by 1 more than that number.'}]});
  }},

 {id:'p4-s2-corner-squares-cut',family:'new:corner-squares-cut',from:[33100],title:'Perimeter after squares are cut from the corners',objective:'See that cutting a square from a corner takes away two sides but adds two equal sides, so the perimeter stays the same.',skillIds:['P4.S.AREA.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),c=m.r.int(2,4),W=m.r.int(4*c,4*c+12),H=v===0?W:m.r.int(2*c+2,W),n=v===2?2:4;
   const unit=m.r.pick(['cm','cm','m']);
   const pts:Pt[]=v===2?[[c,0],[W,0],[W,H],[c,H],[c,H-c],[0,H-c],[0,c],[c,c]]:[[c,0],[W-c,0],[W-c,c],[W,c],[W,H-c],[W-c,H-c],[W-c,H],[c,H],[c,H-c],[0,H-c],[0,c],[c,c]];
   const P=2*(W+H);
   const what=v===0?`a square of side ${W} ${unit}`:`a rectangle ${W} ${unit} long and ${H} ${unit} wide`;
   return m.ask({ask:'What is the perimeter of the shaded figure?',answer:P,unit,context:[`The figure is made from ${what}. A small square of side ${c} ${unit} is cut out from ${n===4?'each corner':'each of 2 corners'}.`],
    picture:figure(`A ${v===0?'square':'rectangle'} ${W} ${unit}${v===0?'':` by ${H} ${unit}`} with ${n===4?'a small square of side '+c+' '+unit+' cut away at each corner':'2 small squares of side '+c+' '+unit+' cut away, at the bottom left and top left corners'}.`,[{k:'poly',p:pts,fill:'shade'},{k:'side',a:[0,0],b:[W,0],t:`${W} ${unit}`,flip:true},{k:'side',a:[W,0],b:[W,H],t:`${H} ${unit}`,flip:true},{k:'side',a:[c,0],b:[0,0],t:`${c} ${unit}`,flip:true}]),
    clue:'Each cut takes away 2 sides of a small square from the outline, but puts 2 new equal sides in their place.',start:'Compare the outline before and after one cut. Does the distance round change?',
    steps:[['Cutting a corner takes away 2 lengths of the outline. It adds 2 new lengths of the same size. So the perimeter stays the same as before the cuts.'],['Find the perimeter of the whole shape before it was cut.',v===0?`4 × ${W} = ${P} ${unit}`:`2 × (${W} + ${H}) = ${P} ${unit}`]] as Step[],
    slips:[{value:P-n*2*c,slip:'the cut sides were taken away without adding the new sides',say:'Each cut adds 2 new sides to the outline as it takes 2 away.'},{value:W*H-n*c*c,slip:'the area was found',say:'That is the area. The question asks for the distance all the way round.'},{value:P+n*2*c,slip:'the cut sides were added twice',say:'Each cut takes 2 sides away and adds 2 new ones, so nothing changes.'}]});
  }},
];
export default define(4,PATTERNS);
