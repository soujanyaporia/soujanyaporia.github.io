import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {gcd,lcm,plain,type Slip} from '../core/kit';

const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const txt=(t:string,at:Pt,dx=0,dy=0):FigureItem=>({k:'text',at,t,dx,dy});

const PATTERNS:Pattern[]=[
 {id:'p5-inner-rectangle',family:'area-perimeter:F013',from:[4422,66089],title:'Area of the inner rectangle from the strips around it',objective:'Take the strip widths or tile sides away from the outside lengths to find the inner rectangle, then find its area.',skillIds:['P4.S.AREA.01','P5.S.AREA.03'],
  make:m=>{
   if(m.variant(2)===0){
    const {L,W,a,b,c,d}=m.until(()=>({L:m.r.int(18,30),W:m.r.int(12,20),a:m.r.int(2,5),b:m.r.int(2,5),c:m.r.int(2,5),d:m.r.int(2,5)}),x=>x.a!==x.b&&x.c!==x.d&&x.L-x.a-x.b>=8&&x.W-x.c-x.d>=5);
    const il=L-a-b,iw=W-c-d;
    return m.ask({ask:'Find the area of the shaded rectangle.',answer:il*iw,unit:'cm²',
     context:[`A rectangular board is ${L} cm long and ${W} cm wide. A strip is painted along each of its four sides. The strips have the widths shown. The rectangle left in the middle is shaded.`],
     picture:figure(`A rectangle ${L} cm long and ${W} cm wide. Along the left side is a strip ${a} cm wide and along the right side a strip ${b} cm wide. Along the top is a strip ${c} cm wide and along the bottom a strip ${d} cm wide. The rectangle in the middle is shaded.`,[
      {k:'poly',p:rect(0,0,L,W),fill:'a'},{k:'poly',p:rect(a,d,il,iw),fill:'shade'},
      {k:'side',a:[0,W],b:[L,W],t:`${L} cm`},{k:'side',a:[L,0],b:[L,W],t:`${W} cm`,flip:true},
      {k:'side',a:[0,0],b:[a,0],t:`${a} cm`,flip:true},{k:'side',a:[L-b,0],b:[L,0],t:`${b} cm`,flip:true},
      {k:'side',a:[0,W-c],b:[0,W],t:`${c} cm`},{k:'side',a:[0,0],b:[0,d],t:`${d} cm`}]),
     clue:'Take the strips away from the whole length and from the whole width. That gives the length and the width of the shaded rectangle.',start:`The whole length is ${L} cm. The strips on the left and the right are ${a} cm and ${b} cm.`,
     steps:[['Find the length of the shaded rectangle.',`${L} − ${a} − ${b} = ${il} cm`],['Find the width of the shaded rectangle.',`${W} − ${c} − ${d} = ${iw} cm`],['Multiply the length by the width.',`${il} × ${iw} = ${il*iw} cm²`]],
     slips:[say(L*W,'the area of the whole board was given','That is the area of the whole board. The strips are not shaded.'),say((L-a)*(W-c),'only one strip on each pair of sides was taken away','There is a strip on all four sides. Take away the two strips from the length and the two from the width.'),say(il+iw,'the lengths were added','Area is length × width, not length + width.')]});
   }
   const n=m.r.int(3,5),s=m.r.int(3,8);
   const hh=2*s+m.r.int(3,10),len=n*s,w=hh-2*s;
   const items:FigureItem[]=[];
   for(let i=0;i<n;i++)items.push({k:'poly',p:rect(i*s,hh-s,s,s),fill:'a'},{k:'poly',p:rect(i*s,0,s,s),fill:'a'});
   items.push({k:'poly',p:rect(0,s,len,w),fill:'shade'},{k:'side',a:[len,0],b:[len,hh],t:`${hh} cm`,flip:true,bar:true});
   return m.ask({ask:'Find the area of the shaded rectangle.',answer:len*w,unit:'cm²',
    context:[`The figure is made of ${2*n} identical square tiles and a shaded rectangle. There are ${n} tiles in the top row and ${n} tiles in the bottom row. The perimeter of one tile is ${4*s} cm.`],
    picture:figure(`A figure ${hh} cm high. A row of ${n} identical square tiles runs along the top and another along the bottom. The shaded rectangle between the two rows is as long as each row.`,items),
    clue:'The perimeter of a square is 4 sides. Find the side of one tile first. Then use it for the length of the rectangle and for its width.',start:`Divide the perimeter of one tile, ${4*s} cm, by 4.`,
    steps:[['Find the side of one tile.',`${4*s} ÷ 4 = ${s} cm`],['The rectangle is as long as the row of tiles.',`${n} × ${s} = ${len} cm`],['Two tiles stand one above the other, so take 2 sides away from the height.',`${hh} − ${s} − ${s} = ${w} cm`],['Multiply the length by the width.',`${len} × ${w} = ${len*w} cm²`]],
    slips:[say(len*(hh-s),'only one row of tiles was taken away from the height','There is a row of tiles above the rectangle and another below it. Take both away.'),say(4*s*w,'the perimeter of a tile was used as the side','4 × the side is the perimeter. Divide the perimeter by 4 to get the side.'),say(len*hh,'the area of the whole figure was given','That includes the tiles. Only the rectangle in the middle is shaded.')]});
  }},
 {id:'p5-midpoint-square-area',family:'area-perimeter:F012',from:[62382],title:'Shaded part of a square joined at midpoints',objective:'Join the midpoints of a square and use equal small squares and halves to find the area of a shaded part.',skillIds:['P5.S.AREA.03'],
  make:m=>{
   const v=m.variant(2),side=v===0?2*m.r.int(2,25):4*m.r.int(1,14),area=side*side,h=side/2;
   const A:Pt=[0,0],B:Pt=[side,0],C:Pt=[side,side],D:Pt=[0,side],W:Pt=[h,0],X:Pt=[side,h],Y:Pt=[h,side],Z:Pt=[0,h];
   const shaded=v===0?[W,X,Y,Z]:[A,W,Z];
   const ans=v===0?area/2:area/8;
   return m.ask({ask:'What is the area of the shaded part?',answer:ans,unit:'cm²',
    context:[`ABCD is a square with an area of ${area} cm². W, X, Y and Z are the midpoints of its sides.`],
    picture:figure(`A square ABCD with A at the bottom left, B at the bottom right, C at the top right and D at the top left. W, X, Y and Z are the midpoints of AB, BC, CD and DA. ${v===0?'The shape WXYZ is shaded.':'The triangle AWZ at corner A is shaded.'}`,[
     {k:'poly',p:[A,B,C,D]},{k:'poly',p:shaded,fill:'shade'},{k:'poly',p:[W,X,Y,Z],thin:true,dash:true},
     {k:'line',p:[W,Y],dash:true,thin:true},{k:'line',p:[Z,X],dash:true,thin:true},
     txt('A',A,-0.5,-0.5),txt('B',B,0.5,-0.5),txt('C',C,0.5,0.5),txt('D',D,-0.5,0.5),txt('W',W,0,-0.6),txt('X',X,0.6,0),txt('Y',Y,0,0.6),txt('Z',Z,-0.6,0)]),
    clue:'Join the midpoints of opposite sides. They cut the square into 4 equal small squares. Each shaded piece is a half or a whole of one of them.',start:`One small square has an area of ${area} ÷ 4 = ${area/4} cm².`,
    steps:v===0?[['The dotted lines cut the square into 4 equal small squares.',`${area} ÷ 4 = ${area/4} cm²`],['In each small square, the shaded triangle is half of the small square.',`${area/4} ÷ 2 = ${area/8} cm²`],['There are 4 shaded triangles.',`4 × ${area/8} = ${area/2} cm²`]]
     :[['The dotted lines cut the square into 4 equal small squares.',`${area} ÷ 4 = ${area/4} cm²`],['The shaded triangle is half of the small square at corner A.',`${area/4} ÷ 2 = ${area/8} cm²`]],
    slips:v===0?[say(area/4,'the area of one small square was given','That is one small square. The shaded shape covers half of each of the 4 small squares.'),say(area/8,'the area of only one triangle was given','That is one triangle. 4 of them are shaded.')]
     :[say(area/4,'the whole small square was taken','The shaded triangle is only half of the small square.'),say(area/2,'the area of WXYZ was given','That is the shape in the middle. Only the triangle at corner A is shaded.')]});
  }},
 {id:'p5-count-grid-units',family:'area-perimeter:F029',from:[40002,92810],title:'Area by counting equal squares or cubes',objective:'Count whole squares, half squares or exposed cube faces and multiply by the area of one unit.',skillIds:['P3.S.AREA.01','P5.S.AREA.02'],
  make:m=>{
   const k=m.r.pick([1,2,3,4,5]);
   if(m.variant(2)===0){
    const cols=m.r.int(5,8),{hs,halves}=m.until(()=>({hs:Array.from({length:cols},()=>m.r.int(1,4)),halves:Array.from({length:cols},()=>m.r.int(0,3)===0)}),x=>x.halves.filter(Boolean).length>=2&&x.halves.filter(Boolean).length<=3&&Math.max(...x.hs)>=3);
    const top=Math.max(...hs.map((h,i)=>h+(halves[i]?1:0))),items:FigureItem[]=[];
    for(let i=0;i<=cols;i++)items.push({k:'line',p:[[i,0],[i,top]],thin:true});
    for(let j=0;j<=top;j++)items.push({k:'line',p:[[0,j],[cols,j]],thin:true});
    hs.forEach((h,i)=>{items.push({k:'poly',p:rect(i,0,1,h),fill:'shade'});if(halves[i])items.push({k:'poly',p:[[i,h],[i+1,h],[i,h+1]],fill:'shade'});});
    const whole=hs.reduce((a,b)=>a+b,0),hc=halves.filter(Boolean).length,cells=whole+hc/2;
    return m.ask({ask:'Find the area of the shaded figure.',answer:cells*k*k,unit:'cm²',
     context:[`The figure is drawn on a grid of squares. Each square has sides of ${k} cm. Some shaded squares are cut in half along a diagonal.`],
     picture:figure(`A figure shaded on a square grid ${cols} squares wide. It has ${whole} whole shaded squares and ${hc} shaded half squares. Each square measures ${k} cm by ${k} cm.`,items),
     clue:'Count the whole squares. Two half squares make one whole square. Then multiply by the area of one square.',start:`Count the whole shaded squares and the half squares separately. One square has an area of ${k} × ${k} = ${k*k} cm².`,
     steps:[['Count the whole shaded squares.',`${whole} squares`],['Count the half squares and join them to make whole squares.',`${hc} halves = ${plain(hc/2)} squares`],['Find the total number of squares.',`${whole} + ${plain(hc/2)} = ${plain(cells)} squares`],['Find the area of one square.',`${k} × ${k} = ${k*k} cm²`],['Multiply.',`${plain(cells)} × ${k*k} = ${plain(cells*k*k)} cm²`]],
     slips:[say(cells,'the number of squares was given','That is the number of squares. Each square is not 1 cm². Multiply by the area of one square.'),say((whole+hc)*k*k,'half squares were counted as whole squares','A half square is half of a whole one. Two halves make one square.'),say(cells*k,'the side of the square was used instead of its area','Area of one square = side × side.')]});
   }
   const n=m.r.int(3,5),hs=m.until(()=>Array.from({length:n},()=>m.r.int(1,4)),x=>Math.max(...x)>=3&&new Set(x).size>=3);
   const top=n,front=hs.reduce((a,b)=>a+b,0),ends=hs[0]+hs[n-1],between=hs.slice(1).reduce((a,h,i)=>a+Math.abs(h-hs[i]),0);
   const total=top+2*front+ends+between;
   return m.ask({ask:'What is the area of the solid that is painted?',answer:total*k*k,unit:'cm²',
    context:[`Some cubes with edges of ${k} cm are stacked in a row on a table. The table below gives the number of cubes in each stack from left to right. The stacks are side by side, with no gaps. The solid is painted on every face except the faces that touch the table.`],
    picture:table('Number of cubes in each stack',['Stack',...hs.map((_,i)=>i+1)],[['Cubes',...hs]]),
    clue:'Count the square faces that are painted. Then multiply by the area of one face.',start:`Count the faces in groups: the tops, the front, the back, the two ends, and the steps between stacks of different heights.`,
    steps:[['Count the top faces. There is one on each stack.',`${n} faces`],['Count the front faces. The back has the same number.',`${hs.join(' + ')} = ${front} faces`],['Count the 2 ends.',`${hs[0]} + ${hs[n-1]} = ${ends} faces`],['Where a stack is taller than its neighbour, the difference shows on the side.',`${between} faces`],['Add all the faces.',`${n} + ${front} + ${front} + ${ends} + ${between} = ${total} faces`],['Find the area of one face and multiply.',`${total} × ${k} × ${k} = ${total*k*k} cm²`]],
    slips:[say(total,'the number of faces was given',`That is the number of faces. Each face is ${k} cm by ${k} cm.`),say((total-between)*k*k,'the faces between stacks of different heights were forgotten','Some faces face sideways between a tall stack and a short one. Count them too.'),say((total-front)*k*k,'the back faces were forgotten','The back of the solid is painted too.')]});
  }},
 {id:'p5-overlap-fraction-areas',family:'area-perimeter:F035',from:[84552,88104],title:'Areas from shaded fractions of overlapping shapes',objective:'Use the fractions of overlapping shapes that are shaded to find an unknown area.',skillIds:['P5.S.AREA.03','P5.S.FRAC.04'],
  make:m=>{
   if(m.variant(2)===0){
    const {p,q,r,s,b,h}=m.until(()=>{const [p,q]=m.r.pick([[1,3],[1,4],[2,5],[3,8],[1,6],[3,4]]),[r,s]=m.r.pick([[1,2],[1,3],[2,3],[1,4],[3,5]]),u=m.r.int(1,6),T=q*r*u;let b=0,h=0;for(let x=4;x<=24;x++)if(2*T%x===0&&2*T/x<=24&&2*T/x>=4){b=x;h=2*T/x;break;}return {p,q,r,s,u,b,h};},x=>x.b>0&&gcd(x.p,x.q)===1&&gcd(x.r,x.s)===1&&x.q*x.r*x.u<=200);
    const T=b*h/2,shaded=T*p/q,R=shaded*s/r;
    return m.ask({ask:'What is the area of the rectangle?',answer:R,unit:'cm²',
     context:[`A triangle and a rectangle overlap. The overlap is shaded. The triangle has a base of ${b} cm and a height of ${h} cm.`,`${p}/${q} of the triangle is shaded. The same shaded part is ${r}/${s} of the rectangle.`],
     clue:'The shaded part is the same area in both shapes. Find the shaded area from the triangle, then use the fraction of the rectangle.',start:`Find the area of the triangle first: ½ × ${b} × ${h}.`,
     steps:[['Find the area of the triangle.',`½ × ${b} × ${h} = ${plain(T)} cm²`],[`Find the shaded area, which is ${p}/${q} of the triangle.`,`${plain(T)} ÷ ${q} × ${p} = ${plain(shaded)} cm²`],[`The shaded area is ${r}/${s} of the rectangle, so ${r}/${s} of the rectangle is ${plain(shaded)} cm². Find 1/${s} first.`,`${plain(shaded)} ÷ ${r} = ${plain(shaded/r)} cm²`],['Multiply to find the whole rectangle.',`${plain(shaded/r)} × ${s} = ${plain(R)} cm²`]],
     slips:[say(shaded,'the shaded area was given','That is the shaded part only. It is a fraction of the rectangle. Find the whole rectangle.'),say(T,'the area of the triangle was given','That is the whole triangle. The rectangle is a different shape with a different area.'),say(shaded*s,'the shaded area was multiplied by the denominator only',`The shaded part is ${r}/${s} of the rectangle. Divide by ${r} first, then multiply by ${s}.`)]});
   }
   const {p,q,a,b,u}=m.until(()=>{const [p,q]=m.r.pick([[3,4],[3,5],[4,5],[3,7],[5,6],[2,5]]),[a,b]=m.r.pick([[1,3],[1,4],[2,5],[3,5],[1,5]]);return {p,q,a,b,u:m.r.int(2,8)};},x=>x.p!==x.q);
   const x=a*u,Z=(p+q)*x,T=2*x*b/a,unshaded=T-2*x;
   return m.ask({ask:'What is the area of the unshaded part of the triangle?',answer:unshaded,unit:'cm²',
    context:[`A triangle overlaps a rectangle and a square. The two overlaps are shaded and they have the same area. 1/${p} of the rectangle is shaded and 1/${q} of the square is shaded.`,`The total area of the rectangle and the square is ${Z} cm². The two shaded parts together are ${a}/${b} of the triangle.`],
    clue:'The two shaded parts are equal. Let each one be 1 unit. Then the rectangle is a number of units and the square is a number of units.',start:`The rectangle is ${p} units and the square is ${q} units, because 1/${p} of the rectangle and 1/${q} of the square are each 1 unit.`,
    steps:[['Find how many units the rectangle and the square make together.',`${p} + ${q} = ${p+q} units`],['Find the area of 1 unit, which is one shaded part.',`${Z} ÷ ${p+q} = ${x} cm²`],['Find both shaded parts together.',`2 × ${x} = ${2*x} cm²`],...(a===1?[[`The shaded parts are 1/${b} of the triangle, so the triangle is ${b} times as large.`,`${2*x} × ${b} = ${plain(T)} cm²`] as [string,string]]:[[`This is ${a}/${b} of the triangle. Find 1/${b} first.`,`${2*x} ÷ ${a} = ${2*x/a} cm²`] as [string,string],['Find the area of the whole triangle.',`${2*x/a} × ${b} = ${plain(T)} cm²`] as [string,string]]),['Take the shaded part away.',`${plain(T)} − ${2*x} = ${plain(unshaded)} cm²`]],
    slips:[say(T,'the whole triangle was given','That includes the shaded part. Take the shaded part away.'),say(2*x,'the shaded part was given','That is the shaded part. The question asks for the unshaded part.'),say(T-x,'only one shaded part was taken away','There are two shaded parts in the triangle. Take away both.')]});
  }},
 {id:'p5-perimeter-find-length',family:'area-perimeter:F018',from:[89516,45406],title:'A missing length from the perimeter of a figure',objective:'Use the perimeter of a figure with right angles to find a side that is not given, even when a notch is cut out.',skillIds:['P4.S.AREA.02','P5.S.AREA.03'],
  make:m=>{
   if(m.variant(2)===0){
    const {W,H,w,h}=m.until(()=>({W:m.r.int(10,20),H:m.r.int(8,14),w:m.r.int(3,7),h:m.r.int(2,5)}),x=>x.W-x.w>=4&&x.H-x.h>=3&&x.W!==x.H&&x.W!==x.w&&x.W!==x.h&&x.H!==x.w&&x.H!==x.h);
    const P=2*(W+H),pts:Pt[]=[[0,0],[W,0],[W,H-h],[W-w,H-h],[W-w,H],[0,H]];
    return m.ask({ask:'Find the length of XY.',answer:W,unit:'cm',
     context:[`The figure has only right angles. Its perimeter is ${P} cm.`],
     picture:figure(`A figure with only right angles. X is the bottom left corner and Y is the bottom right corner, so XY is the whole bottom side. The left side is ${H} cm. A rectangle is cut out of the top right corner. The perimeter is ${P} cm.`,[
      {k:'poly',p:pts,fill:'a'},{k:'side',a:[0,0],b:[0,H],t:`${H} cm`},txt('X',[0,0],-0.7,-0.7),txt('Y',[W,0],0.7,-0.7)]),
     clue:'Slide the sides of the notch to the outside. The figure then has the same perimeter as a rectangle.',start:`Imagine moving the two sides of the notch out to the edges of the big rectangle. The perimeter of the figure is the same as the perimeter of a rectangle ${H} cm high.`,
     steps:[['The perimeter equals that of a rectangle with sides XY and the left side. Find the sum of its length and width.',`${P} ÷ 2 = ${P/2} cm`],['Take away the left side.',`${P/2} − ${H} = ${W} cm`]],
     slips:[say(P/2,'half the perimeter was given','Half the perimeter is length + width. Take away the left side, ' +H+' cm.'),say(P-H,'the left side was taken away from the whole perimeter','The perimeter has 2 lengths and 2 widths. Halve it first.'),say(P/2-H-H,'the left side was taken away twice','Halve the perimeter, then take away the width once.')]});
   }
   const {L,W,a,s}=m.until(()=>({L:m.r.int(14,26),W:m.r.int(8,14),a:m.r.int(3,8),s:m.r.int(2,5)}),x=>x.L-x.a-x.s>=3&&x.s<x.W-2);
   const P=2*(L+W)+2*s,pts:Pt[]=[[0,0],[L,0],[L,W],[a+s,W],[a+s,W-s],[a,W-s],[a,W],[0,W]];
   return m.ask({ask:'Find the side of the square notch.',answer:s,unit:'cm',
    context:[`A rectangle is ${L} cm long and ${W} cm wide. A square notch is cut out of the middle of the top side, as shown. The perimeter of the new figure is ${P} cm.`],
    picture:figure(`A rectangle ${L} cm long and ${W} cm wide with a small square notch cut into the middle of its top side. The perimeter of the figure is ${P} cm.`,[
     {k:'poly',p:pts,fill:'a'},{k:'side',a:[0,0],b:[L,0],t:`${L} cm`,flip:true},{k:'side',a:[0,0],b:[0,W],t:`${W} cm`}]),
    clue:'Imagine the rectangle without the notch. The notch adds two extra sides to the perimeter and takes nothing else away.',start:`First find the perimeter of the rectangle without the notch. Its sides are ${L} cm and ${W} cm.`,
    steps:[['Find the perimeter of the rectangle without the notch.',`2 × (${L} + ${W}) = ${2*(L+W)} cm`],['Find how much the notch adds.',`${P} − ${2*(L+W)} = ${2*s} cm`],['The notch adds two equal sides of the square. Divide by two.',`${2*s} ÷ 2 = ${s} cm`]],
    slips:[say(2*s,'the extra perimeter was given','The notch adds 2 equal sides. Find one side.'),say(s*s,'the area of the notch was given','The question asks for the length of a side, not the area.')]});
  }},
 {id:'p5-square-inside-frame',family:'area-perimeter:F036',from:[85673],title:'The inner square from the area of the frame around it',objective:'Use the area of a frame of equal width to find the side of the square inside it, then its perimeter or area.',skillIds:['P5.S.AREA.03'],
  make:m=>{
   const s=m.r.int(3,18),b=m.r.int(2,6),A=4*b*(s+b),S=s+2*b,v=m.variant(2),thing=m.r.pick(['photo','mirror','picture']);
   return m.ask({ask:v===0?`Find the perimeter of the ${thing}.`:`Find the area of the ${thing}.`,answer:v===0?4*s:s*s,unit:v===0?'cm':'cm²',
    context:[`A square ${thing} is put in the centre of a square frame. The frame is ${b} cm wide on every side. The shaded area of the frame is ${A} cm².`],
    picture:figure(`A large square frame with a smaller square ${thing} in the middle. The frame is shaded and is ${b} cm wide on every side. The area of the frame is ${A} cm².`,[
     {k:'poly',p:rect(0,0,S,S),fill:'shade'},{k:'poly',p:rect(b,b,s,s),fill:'paper'},{k:'side',a:[0,0],b:[b,0],t:`${b} cm`,flip:true,bar:true}]),
    clue:`Cut the frame into 4 equal rectangles that turn round the ${thing}. Each is ${b} cm wide.`,start:`Divide the area of the frame, ${A} cm², by 4. That is the area of one rectangle.`,
    steps:[['Cut the frame into 4 equal rectangles. Find the area of one.',`${A} ÷ 4 = ${A/4} cm²`],[`Each rectangle is ${b} cm wide, so its length is the side of the ${thing} plus ${b} cm.`,`${A/4} ÷ ${b} = ${A/4/b} cm`],[`Take ${b} cm away to find the side of the ${thing}.`,`${A/4/b} − ${b} = ${s} cm`],...(v===0?[['Multiply the side by 4.',`4 × ${s} = ${4*s} cm`] as [string,string]]:[['Multiply the side by itself.',`${s} × ${s} = ${s*s} cm²`] as [string,string]])],
    slips:[say(A/4/b,'the length of the rectangle was taken as the side','That length includes one width of the frame. Take the width away.'),...(v===0?[say(s,'the side was given','That is one side. The perimeter is 4 sides.'),say(s*s,'the area was given','That is the area. Perimeter is the distance round: 4 × side.')]:[say(4*s,'the perimeter was given','That is the perimeter. Area is side × side.'),say(s,'the side was given','Multiply the side by itself to find the area.')])]});
  }},
 {id:'p5-least-cards-square',family:'area-perimeter:F039',from:[110443],title:'The fewest rectangles that make a square',objective:'Find the side of the smallest square that whole rectangles can fill, then divide to count the rectangles.',skillIds:['P4.S.FACT.03','P5.S.AREA.03'],
  make:m=>{
   const [a,b]=m.r.pick([[4,6],[6,9],[4,10],[6,8],[9,12],[10,15],[8,12],[3,5],[4,7],[5,6],[6,10],[8,10],[12,18]]),side=lcm(a,b),count=side*side/(a*b),v=m.variant(2),thing=m.r.pick(['card','tile','sticker']);
   const turn=m.r.pick([true,false]),[w,l]=turn?[a,b]:[b,a];
   return m.ask({ask:v===0?`What is the least number of ${thing}s needed to make the square?`:`What is the side of the smallest square that can be made?`,answer:v===0?count:side,unit:v===0?`${thing}s`:'cm',
    context:[`Each ${thing} is a rectangle ${l} cm long and ${w} cm wide. Some of these ${thing}s are placed together to make a square. They do not overlap and there are no gaps.`],
    picture:figure(`One ${thing}, a rectangle ${l} cm long and ${w} cm wide.`,[{k:'poly',p:rect(0,0,l,w),fill:'a'},{k:'side',a:[0,0],b:[l,0],t:`${l} cm`,flip:true},{k:'side',a:[l,0],b:[l,w],t:`${w} cm`,flip:true}]),
    clue:'The side of the square must be a multiple of both lengths. Use the smallest number that is a multiple of both.',start:`List the multiples of ${a} and of ${b} until you find the first one that is in both lists.`,
    steps:[[`Find the least common multiple of ${a} and ${b}. That is the side of the smallest square.`,`LCM = ${side} cm`],...(v!==0?[['Check that each rectangle length goes into the side a whole number of times.',`${side} ÷ ${a} = ${side/a} and ${side} ÷ ${b} = ${side/b}`] as [string,string]]:[['Find the area of the square.',`${side} × ${side} = ${side*side} cm²`] as [string,string],['Find the area of one rectangle.',`${a} × ${b} = ${a*b} cm²`] as [string,string],['Divide.',`${side*side} ÷ ${a*b} = ${count}`] as [string,string]])],
    slips:v===0?[say(side,'the side of the square was given','That is the side of the square. Find how many rectangles fill it.'),say(a*b,'the area of one rectangle was given','That is the area of one rectangle. Find how many rectangles make the square.')]:[say(a*b,'the two lengths were multiplied','That side works, but a smaller square can be made. Find the smallest number that is a multiple of both lengths.'),say(Math.max(a,b),'the longer length was given',`${Math.max(a,b)} is not a multiple of ${Math.min(a,b)}. Find a number that is a multiple of both.`)]});
  }},
 {id:'p5-most-pieces-in-board',family:'area-perimeter:F030',from:[73550],title:'The most pieces that fit in a rectangle',objective:'Compare the two ways of laying out rectangular pieces to find the most that fit.',skillIds:['P4.S.AREA.01','P5.S.AREA.03'],
  make:m=>{
   const {L,W,a,b}=m.until(()=>({L:m.r.int(20,50),W:m.r.int(15,40),a:m.r.int(4,9),b:m.r.int(3,6)}),x=>x.a>x.b&&Math.floor(x.L/x.a)*Math.floor(x.W/x.b)!==Math.floor(x.L/x.b)*Math.floor(x.W/x.a)&&Math.max(Math.floor(x.L/x.a)*Math.floor(x.W/x.b),Math.floor(x.L/x.b)*Math.floor(x.W/x.a))===Math.floor(x.L*x.W/(x.a*x.b))&&Math.floor(x.L*x.W/(x.a*x.b))>=8);
   const one=Math.floor(L/a)*Math.floor(W/b),two=Math.floor(L/b)*Math.floor(W/a),best=Math.max(one,two),[thing,,plural,how]=m.r.pick([['piece of cloth','patch','patches','cut from it'],['noticeboard','poster','posters','put on it'],['sheet of card','label','labels','cut from it']]);
   return m.ask({ask:`What is the greatest number of ${plural} that can be ${how.split(' ')[0]==='put'?'put on':'cut from'} the ${thing}?`,answer:best,unit:plural,
    context:[`A ${thing} is ${L} cm long and ${W} cm wide. Rectangular ${plural} ${a} cm by ${b} cm are ${how}. The ${plural} can be turned to lie either way round. They do not overlap.`],
    picture:figure(`A rectangle ${L} cm long and ${W} cm wide.`,[{k:'poly',p:rect(0,0,L,W),fill:'a'},{k:'side',a:[0,0],b:[L,0],t:`${L} cm`,flip:true},{k:'side',a:[L,0],b:[L,W],t:`${W} cm`,flip:true}]),
    clue:'Try both ways of laying the pieces. Count how many fit along the length and along the width, using whole pieces only. Then pick the way that fits more.',start:`Way 1: the ${a} cm side of a piece lies along the ${L} cm length.`,
    steps:[[`Way 1: the ${a} cm side lies along the length. Whole pieces along the length and the width.`,`${L} ÷ ${a} → ${Math.floor(L/a)}, ${W} ÷ ${b} → ${Math.floor(W/b)}, so ${Math.floor(L/a)} × ${Math.floor(W/b)} = ${one}`],[`Way 2: the ${b} cm side lies along the length.`,`${L} ÷ ${b} → ${Math.floor(L/b)}, ${W} ÷ ${a} → ${Math.floor(W/a)}, so ${Math.floor(L/b)} × ${Math.floor(W/a)} = ${two}`],['Choose the way that fits more.',`${best}`]],
    slips:[say(Math.min(one,two),'the way with fewer pieces was chosen','Try both ways and pick the larger number.'),say(Math.floor(L*W/(a*b)),'the areas were divided','The pieces would not fit perfectly if you only divide the areas. Count the whole pieces along each side.')]});
  }},
 {id:'p5-fourth-subrectangle',family:'area-perimeter:F034',from:[73552],title:'The missing area in a rectangle cut into four',objective:'Use the equal widths and equal heights of four rectangles to find the area of the fourth from the other three.',skillIds:['P5.S.AREA.03','P4.S.MD.03'],
  make:m=>{
   const {x1,x2,y1,y2}=m.until(()=>({x1:m.r.int(2,8),x2:m.r.int(2,8),y1:m.r.int(2,8),y2:m.r.int(2,8)}),x=>x.x1!==x.x2&&x.y1!==x.y2&&x.x1*x.y1<=48&&x.x2*x.y1<=48&&x.x1*x.y2<=48&&x.x2*x.y2<=48&&gcd(x.x1,x.x2)===1);
   const areas={A:x1*y1,B:x2*y1,C:x1*y2,D:x2*y2},miss=m.r.pick(['A','B','C','D'] as const);
   const pos:Record<string,Pt>={A:[x1/2,y2+y1/2],B:[x1+x2/2,y2+y1/2],C:[x1/2,y2/2],D:[x1+x2/2,y2/2]};
   const opp={A:'D',B:'C',C:'B',D:'A'} as const;
   const o=opp[miss],others=(['A','B','C','D'] as const).filter(k=>k!==miss&&k!==o),ans=areas[others[0]]*areas[others[1]]/areas[o];
   const W=x1+x2,H=y1+y2,items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H)},{k:'line',p:[[x1,0],[x1,H]]},{k:'line',p:[[0,y2],[W,y2]]}];
   for(const k of ['A','B','C','D'] as const)items.push(txt(k===miss?`${k}: ?`:`${k}: ${areas[k]} cm²`,pos[k]));
   const known=(['A','B','C','D'] as const).filter(k=>k!==miss);
   const share=(o==='A'&&others[0]==='B')||(o==='B'&&others[0]==='A')||(o==='C'&&others[0]==='D')||(o==='D'&&others[0]==='C')?'height':'width';
   return m.ask({ask:`What is the area of rectangle ${miss}?`,answer:ans,unit:'cm²',
    context:[`A big rectangle is cut into four smaller rectangles A, B, C and D, as shown. The areas of ${known.slice(0,2).join(', ')} and ${known[2]} are ${known.map(k=>`${areas[k]} cm²`).slice(0,2).join(', ')} and ${areas[known[2]]} cm².`],
    picture:figure(`A big rectangle cut into four rectangles by one vertical line and one horizontal line. A is at the top left, B at the top right, C at the bottom left and D at the bottom right. ${known.map(k=>`The area of ${k} is ${areas[k]} cm².`).join(' ')} The area of ${miss} is not given.`,items),
    clue:'Rectangles in the same column have the same width. Rectangles in the same row have the same height. Compare two rectangles that share a side to find how many times larger one is.',start:`Rectangles ${miss} and ${opp[miss]} are in opposite corners. Compare ${others[0]} and ${o}: they are in the same row or column.`,
    steps:[[`${o} and ${others[0]} are side by side and share a ${share}. So ${o} is as many times larger than ${others[0]} as its ${share==='height'?'width':'height'} is.`,`${areas[o]} ÷ ${areas[others[0]]}`],[`${others[1]} and ${miss} share the same two ${share==='height'?'widths':'heights'}, so ${others[1]} is that many times larger than ${miss}. Use the same multiplier.`,`${areas[others[0]]} × ${areas[others[1]]} ÷ ${areas[o]} = ${plain(ans)} cm²`]],
    slips:[say(areas[others[0]]+areas[others[1]]-areas[o],'the areas were added and taken away','The areas are related by multiplying, not by adding. Use the widths and the heights.')]});
  }},
 {id:'p5-triangle-areas-breadth',family:'area-perimeter:F037',from:[91105],title:'The breadth of a rectangle from the area of two triangles',objective:'Use the total area of triangles that share a height to find the breadth of the rectangle.',skillIds:['P5.S.AREA.01','P5.S.AREA.03'],
  make:m=>{
   const {a,mid,c,b}=m.until(()=>({a:m.r.int(3,12),mid:m.r.int(2,8),c:m.r.int(3,12),b:m.r.int(4,12)}),x=>((x.a+x.c)*x.b)%2===0&&x.a!==x.c&&![x.a,x.mid,x.c,x.a+x.mid+x.c].includes(x.b)&&![x.a,x.mid,x.c].includes(2*(x.a+x.c)*x.b/2/(x.a+x.c)));
   const A=(a+c)*b/2,L=a+mid+c,flip=m.variant(2)===1;
   const apexX=m.r.int(Math.min(a,L-c),Math.max(a,L-c)),apex:Pt=[apexX,flip?b:0];
   const baseY=flip?0:b,P:Pt[]=[[0,baseY],[a,baseY],apex],Q:Pt[]=[[a+mid,baseY],[L,baseY],apex];
   const seg=(x0:number,x1:number,t:string)=>({k:'side' as const,a:[x0,baseY] as Pt,b:[x1,baseY] as Pt,t,flip:flip});
   return m.ask({ask:'Find the breadth of the rectangle.',answer:2*A/(a+c),unit:'cm',
    context:[`PQRS is a rectangle. The two shaded triangles have a total area of ${A} cm². The lengths along the ${flip?'bottom':'top'} side are shown.`],
    picture:figure(`A rectangle PQRS with P at the top left, Q at the top right, R at the bottom right and S at the bottom left. A point X is on the ${flip?'top':'bottom'} side. Two triangles are shaded. Their bases lie on the ${flip?'bottom':'top'} side and are ${a} cm and ${c} cm long, with a gap of ${mid} cm between them. They meet at X. The total area of the shaded triangles is ${A} cm².`,[
     {k:'poly',p:rect(0,0,L,b)},{k:'poly',p:P,fill:'shade'},{k:'poly',p:Q,fill:'shade'},
     seg(0,a,`${a} cm`),seg(a,a+mid,`${mid} cm`),seg(a+mid,L,`${c} cm`),
     txt(flip?'S':'P',[0,flip?0:b],-0.6,flip?-0.7:0.7),txt(flip?'R':'Q',[L,flip?0:b],0.6,flip?-0.7:0.7),txt(flip?'P':'S',[0,flip?b:0],-0.6,flip?0.7:-0.7),txt(flip?'Q':'R',[L,flip?b:0],0.6,flip?0.7:-0.7),txt('X',apex,0,flip?0.7:-0.7)]),
    clue:'Both triangles have the same height, which is the breadth of the rectangle. Put their areas together as one calculation.',start:`The area of each triangle is half of base × breadth. The two bases are ${a} cm and ${c} cm.`,
    steps:[['The two triangles together have bases that add up to this length.',`${a} + ${c} = ${a+c} cm`],['The total area is half of this length × the breadth, so twice the area is the length × the breadth.',`2 × ${A} = ${2*A} cm²`],['Divide by the total length of the bases.',`${2*A} ÷ ${a+c} = ${plain(2*A/(a+c))} cm`]],
    slips:[say(A/(a+c),'the area was divided by the bases without doubling','The area of a triangle is half of base × height. Double the area first.'),...(Math.abs(2*A/L*1000-Math.round(2*A/L*1000))<1e-9?[say(2*A/L,'the whole length of the side was used','The gap is not part of the shaded triangles. Use only the two bases.')]:[])]});
  }},
];
export default define(5,PATTERNS);
