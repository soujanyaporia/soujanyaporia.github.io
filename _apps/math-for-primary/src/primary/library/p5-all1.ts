import {define,type Maker,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Fill,type Pt} from './figure';
import {count,fraction,NAMES,num,time,two} from '../core/kit';

/** P5 question types, in the order of the brief (most common first). */
const box=(x:number,y:number,fill:Fill='c',s=1):FigureItem=>({k:'poly',p:rect(x,y,s,s),fill});
const word=(at:Pt,t:string,dx=0,dy=0):FigureItem=>({k:'text',at,t,dx,dy});
const DAYS=['Mon','Tue','Wed','Thu','Fri'],DAY_NAMES=['Monday','Tuesday','Wednesday','Thursday','Friday'];
const bars=(labels:string[],values:number[],scale:number,line=false)=>({type:'bars' as const,labels,values,scale,...(line?{line:true}:{})});
const distinct=(m:Maker,n:number,lo:number,hi:number)=>m.r.shuffle(Array.from({length:hi-lo+1},(_,i)=>lo+i)).slice(0,n);

/* ---------- growing figures ---------- */
type Cell=[number,number];
const plusCells=(n:number):Cell[]=>[[0,0],...Array.from({length:n},(_,i)=>i+1).flatMap(k=>[[k,0],[-k,0],[0,k],[0,-k]] as Cell[])];
const stairCells=(n:number):Cell[]=>Array.from({length:n},(_,x)=>Array.from({length:n-x},(_,y)=>[x,y] as Cell)).flat();
const pyramidCells=(n:number):Cell[]=>Array.from({length:n},(_,y)=>Array.from({length:2*(n-y)-1},(_,x)=>[x+y,y] as Cell)).flat();
/** Patterns 1 to 3 side by side, each named underneath. */
function threeShapes(shape:(n:number)=>Cell[]):FigureItem[]{
 let left=0;const items:FigureItem[]=[];
 for(const n of [1,2,3]){const c=shape(n),x0=Math.min(...c.map(p=>p[0])),x1=Math.max(...c.map(p=>p[0])),y0=Math.min(...c.map(p=>p[1])),w=x1-x0+1;
  items.push(...c.map(([x,y])=>box(left+x-x0,y-y0)),word([left+w/2,0],`Pattern ${n}`,0,-18));left+=w+Math.max(3,5-w);}
 return items;
}
function triangles():FigureItem[]{
 let left=0;const items:FigureItem[]=[],h=Math.sqrt(3)/2;
 for(const n of [1,2,3]){
  for(let row=0;row<n;row++){const y=row*h,x=left+row/2,k=n-row;
   for(let i=0;i<k;i++)items.push({k:'poly',p:[[x+i,y],[x+i+1,y],[x+i+.5,y+h]],fill:'c'});
   for(let i=0;i<k-1;i++)items.push({k:'poly',p:[[x+i+.5,y+h],[x+i+1,y],[x+i+1.5,y+h]],fill:'b'});}
  items.push(word([left+n/2,0],`Pattern ${n}`,0,-18));left+=n+1.6;}
 return items;
}

/* ---------- cube solids: h[row][column], row 0 is the back ---------- */
const C30=Math.sqrt(3)/2;
const iso=(x:number,f:number,z:number):Pt=>[(x-f)*C30,z-(x+f)/2];
function solidItems(h:number[][]):FigureItem[]{
 const cubes=h.flatMap((row,f)=>row.flatMap((n,x)=>Array.from({length:n},(_,z)=>[x,f,z]))).sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]));
 return cubes.flatMap(([x,f,z]):FigureItem[]=>[
  {k:'poly',p:[iso(x,f,z+1),iso(x+1,f,z+1),iso(x+1,f+1,z+1),iso(x,f+1,z+1)],fill:'paper'},
  {k:'poly',p:[iso(x,f+1,z),iso(x+1,f+1,z),iso(x+1,f+1,z+1),iso(x,f+1,z+1)],fill:'c'},
  {k:'poly',p:[iso(x+1,f,z),iso(x+1,f+1,z),iso(x+1,f+1,z+1),iso(x+1,f,z+1)],fill:'b'}]);
}
/** True when the middle of every stack's top face can be seen. */
const allTopsSeen=(h:number[][])=>h.every((row,f)=>row.every((n,x)=>!n||[[.3,.3],[.7,.7],[.3,.7],[.7,.3]].every(([u,v])=>{
 for(let t=.05;t<4;t+=.05){const X=Math.floor(x+u+t),F=Math.floor(f+v+t);if(X<3&&F<3&&n+t<h[F][X])return false;}return true;})));
function makeSolid(m:Maker):number[][]{
 for(;;m.tick()){const h=[0,1,2].map(()=>[0,1,2].map(()=>m.r.pick([0,0,1,1,2,3])));
  const n=h.flat().reduce((a,b)=>a+b,0),used=h.flatMap((r,f)=>r.flatMap((v,x)=>v?[[x,f]]:[]));
  const seen=[used[0]];for(let i=0;i<seen.length;i++)for(const c of used)if(!seen.includes(c)&&Math.abs(c[0]-seen[i][0])+Math.abs(c[1]-seen[i][1])===1)seen.push(c);
  if(n>=6&&n<=11&&seen.length===used.length&&h[2].some(v=>v)&&[0,1,2].every(x=>h.some(r=>r[x]))&&allTopsSeen(h))return h;}
}
const key=(c:Cell[])=>c.map(p=>p.join()).sort().join(' ');
const settle=(c:Cell[]):Cell[]=>{const x0=Math.min(...c.map(p=>p[0])),y0=Math.min(...c.map(p=>p[1]));return c.map(([x,y])=>[x-x0,y-y0]);};
const columns=(heights:number[]):Cell[]=>heights.flatMap((n,x)=>Array.from({length:n},(_,y)=>[x,y] as Cell));

const PATTERNS:Pattern[]=[
 {id:'p5-figure-position',family:'patterns:F000',from:[25917,56166],title:'Growing figure patterns',objective:'Find the rule of a growing figure and use it forwards or backwards.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(4);
   if(v===0){const n=m.r.int(9,40),total=4*n+1;
    return m.ask({ask:`Which pattern number uses exactly ${total} squares?`,answer:n,context:['The patterns are made of small squares. They keep growing in the same way.'],
     picture:figure('Plus shapes made of squares. Pattern 1 uses 5 squares, Pattern 2 uses 9 squares and Pattern 3 uses 13 squares.',threeShapes(plusCells)),
     clue:'Find how many squares are added from one pattern to the next.',start:'Count the squares in Patterns 1, 2 and 3. Then see how much the number goes up.',
     steps:[['The numbers of squares are 5, 9 and 13. Each pattern has 4 more.','9 − 5 = 4'],['Every pattern has 1 middle square and 4 equal arms.',`${total} − 1 = ${total-1}`],['Share these squares among the 4 arms.',`${total-1} ÷ 4 = ${n}`]],
     slips:[{value:Math.floor(total/4)+1,slip:'the middle square was forgotten',say:'Take away the middle square first, then divide by 4.'},{value:total-5,slip:'only Pattern 1 was taken away',say:'Each new pattern adds 4 squares, so divide by 4.'}]});}
   if(v===1){const n=m.r.int(8,30);
    return m.ask({ask:`What is the perimeter of Pattern ${n}?`,answer:4*n,unit:'cm',context:['The patterns are made of squares of side 1 cm. They keep growing as a staircase.'],
     picture:figure('Staircase shapes of 1 cm squares. Pattern 1 is one square. Pattern 2 has columns of 2 and 1 squares. Pattern 3 has columns of 3, 2 and 1 squares.',threeShapes(stairCells)),
     clue:'The perimeter is the distance all round the outside.',start:'Find the perimeters of Patterns 1, 2 and 3 first.',
     steps:[['The perimeters are 4 cm, 8 cm and 12 cm.'],['Each pattern is 4 cm more, so the perimeter is 4 times the pattern number.',`4 × ${n} = ${4*n} cm`]],
     slips:[{value:n*(n+1)/2,slip:'the number of squares was found',say:'That counts the squares. Find the distance round the outside.'},{value:4+n*4,slip:'one step too many was added',say:`Pattern 1 is already 4 cm. Add 4 cm only ${n-1} more times.`}]});}
   if(v===2){const n=m.r.int(8,30),base=2*n-1;
    return m.ask({ask:`A pattern has ${base} squares in its bottom row. How many rows does it have?`,answer:n,context:['The patterns are made of squares. They keep growing in the same way.'],
     picture:figure('Stepped pyramids of squares. Pattern 1 has one row of 1 square. Pattern 2 has rows of 3 and 1. Pattern 3 has rows of 5, 3 and 1.',threeShapes(pyramidCells)),
     clue:'Compare the number of squares in the bottom row with the number of rows.',start:'Look at the bottom rows: 1, 3 and 5 squares for 1, 2 and 3 rows.',
     steps:[['The bottom row goes up by 2 for each new row.'],['Add 1 to the bottom row to make pairs.',`${base} + 1 = ${base+1}`],['Halve it to get the number of rows.',`${base+1} ÷ 2 = ${n}`]],
     slips:[{value:base,slip:'the bottom row was given',say:'That is the number of squares in the bottom row. Find the number of rows.'},{value:(base-1)/2,slip:'the first row was left out',say:'The first row has 1 square already. Count it as a row.'}]});}
   const n=m.r.int(6,25);
   return m.ask({ask:`Which pattern number is made of exactly ${n*n} small triangles?`,answer:n,context:['Each pattern is a large triangle made of identical small triangles.'],
    picture:figure('Triangles made of small triangles. Pattern 1 has 1 small triangle, Pattern 2 has 4 and Pattern 3 has 9.',triangles()),
    clue:'Look for a link between the pattern number and the number of small triangles.',start:'Patterns 1, 2 and 3 have 1, 4 and 9 small triangles.',
    steps:[['Each number is the pattern number multiplied by itself.','1 × 1 = 1, 2 × 2 = 4, 3 × 3 = 9'],['Find the number that gives this total when multiplied by itself.',`${n} × ${n} = ${n*n}`],[`It is Pattern ${n}.`]],
    slips:[{value:n*n/2,slip:'the total was halved',say:'Find a number that you multiply by itself to get the total.'},{value:n*n,slip:'the number of triangles was given',say:'Give the pattern number, not the number of triangles.'}]});
  }},

 {id:'p5-cube-views',family:'geometry-shapes:F003',from:[18275,25912],title:'Views of a cube solid',objective:'Picture how a solid made of cubes looks from the top, front or side.',skillIds:['P5.S.VOL.01'],
  make:m=>{
   const v=m.variant(3),h=makeSolid(m),total=h.flat().reduce((a,b)=>a+b,0);
   const front=[0,1,2].map(x=>Math.max(...h.map(r=>r[x]))),side=[2,1,0].map(f=>Math.max(...h[f]));
   const label=`A solid of ${total} unit cubes standing on a 3 by 3 floor. Number of cubes in each stack, left to right as seen from the front. Back row: ${h[0].join(', ')}. Middle row: ${h[1].join(', ')}. Front row: ${h[2].join(', ')}.`;
   const solid=solidItems(h),low=-3.6;
   if(v===2){const squares=side.reduce((a,b)=>a+b,0);
    return m.ask({ask:'The solid is viewed from the right side. How many squares are there in this view?',answer:squares,context:['The solid is made of unit cubes. There are no hidden gaps under any cube.'],
     picture:figure(label,[...solid,word(iso(1.5,3,0),'Front',-48,-22),word(iso(3,1.5,0),'Right side',58,-22)]),
     clue:'From the side, cubes behind one another look like one square.',start:'Go row by row from front to back. Find the tallest stack in each row.',
     steps:[['Find the tallest stack in the front, middle and back rows.',side.join(', ')],['Add these heights.',`${side.join(' + ')} = ${squares}`]],
     slips:[{value:total,slip:'all the cubes were counted',say:'Cubes hidden behind others do not add squares to the view.'},{value:front.reduce((a,b)=>a+b,0),slip:'the front view was counted',say:'Look from the right side, not from the front.'}]});}
   const truth:Cell[]=settle(v===0?h.flatMap((r,f)=>r.flatMap((n,x)=>n?[[x,2-f] as Cell]:[])):columns(front));
   const pool:Cell[][]=v===0?[truth.map(([x,y]):Cell=>[2-x,y]),truth.map(([x,y]):Cell=>[x,2-y]),columns(front),columns(side)]:[columns([...front].reverse()),columns(side),h.flatMap((r,f)=>r.flatMap((n,x)=>n?[[x,2-f] as Cell]:[])),columns([...side].reverse())];
   const options:Cell[][]=[truth],seen=new Set([key(truth)]);
   const add=(c:Cell[])=>{const s=settle(c);if(options.length<4&&!seen.has(key(s))){seen.add(key(s));options.push(s);}};
   pool.forEach(add);
   for(let i=0;i<40&&options.length<4;i++){const spare=m.r.int(0,truth.length-1),x=m.r.int(0,2),y=m.r.int(0,2);add(i%2?truth.filter((_,j)=>j!==spare):truth.some(c=>c[0]===x&&c[1]===y)?truth.slice(1):[...truth,[x,y]]);}
   const shown=m.r.shuffle(options),names=['A','B','C','D'],right=names[shown.indexOf(truth)];
   const views=shown.flatMap((c,i):FigureItem[]=>{const left=-5.6+i*3.1;return [...c.map(([x,y])=>box(left+x*.75,low-2.4+y*.75,'a',.75)),word([left+1.1,low-2.4],names[i],0,-20)];});
   return m.choose({ask:`Which drawing shows the ${v===0?'top':'front'} view of the solid?`,answer:right,context:['The solid is made of unit cubes.',v===0?'In a top view, the front of the solid is at the bottom of the drawing.':'Look at the face marked Front.'],
    picture:figure(`${label} Four flat drawings marked A to D: ${shown.map((c,i)=>`${names[i]} has squares at (column, row from bottom) ${c.map(([x,y])=>`(${x+1}, ${y+1})`).join(' ')}`).join('; ')}.`,[...solid,word(iso(1.5,3,0),'Front',-48,-22),...views]),
    clue:v===0?'From the top you see which places on the floor have cubes.':'From the front you see how tall each column is at its tallest.',
    start:v===0?'Mark every place on the 3 by 3 floor that has a stack. Ignore the heights.':'Go from left to right. Find the tallest stack in each column.',
    steps:v===0?[['Each stack shows as one square from the top, however tall it is.'],['Count the places that have a stack.',count(truth.length,'square')],[`Drawing ${right} matches.`]]:[['Find the tallest stack in each column, from left to right.',front.join(', ')],['The view has columns of these heights.'],[`Drawing ${right} matches.`]]},names.filter(n=>n!==right));
  }},

 {id:'p5-base-and-height',family:'area-perimeter:F004',from:[7027,33754],title:'Base and height of a triangle',objective:'Match a base of a triangle with its perpendicular height.',skillIds:['P5.S.AREA.01'],
  make:m=>{
   const v=m.variant(4);
   if(v===3){
    const w=m.r.int(10,14),h=m.r.int(6,8),t=m.r.int(3,w-3),[P,Q,R,S,T,U]:Pt[]=[[0,0],[w,0],[w,h],[0,h],[t,h],[m.r.int(3,w-3),h/2]];
    const wrong=['PQU','PTS','QRT'],right='PQT';
    return m.choose({ask:'Which triangle has an area exactly half the area of rectangle PQRS?',answer:right,context:['T lies on side SR. U is halfway up the rectangle.'],
     picture:figure('Rectangle PQRS with P bottom left, Q bottom right, R top right and S top left. T is on side SR. U is inside, at half the height. Lines join P to T, Q to T, P to U and Q to U.',[{k:'poly',p:[P,Q,R,S]},{k:'line',p:[P,T,Q]},{k:'line',p:[P,U,Q],dash:true},word(P,'P',-12,-10),word(Q,'Q',12,-10),word(R,'R',12,10),word(S,'S',-12,10),word(T,'T',0,14),word(U,'U',0,14)]),
     clue:'A triangle is half a rectangle when it has the same base and the same height.',start:'Look for a triangle with a whole side of the rectangle as its base.',
     steps:[['Triangle PQT has base PQ, which is the length of the rectangle.'],['T is on SR, so its height is the breadth of the rectangle.'],['So the area of PQT is half the area of PQRS.','1/2 × length × breadth']]},wrong);}
   const obtuse=v===2,w=m.r.int(10,14),h=m.r.int(7,9),ax=obtuse?-m.r.int(3,4):m.r.pick([.3,.7])*w;
   const A:Pt=[ax,h],B:Pt=[0,0],Cc:Pt=[w,0],D:Pt=[ax,0],E:Pt=[w/2,0];
   const k=((B[0]-A[0])*(Cc[0]-A[0])+(B[1]-A[1])*(Cc[1]-A[1]))/((Cc[0]-A[0])**2+h*h),F:Pt=[A[0]+k*(Cc[0]-A[0]),h-k*h];
   const items:FigureItem[]=[{k:'poly',p:[A,B,Cc],fill:'c'},{k:'line',p:[A,D],dash:true},{k:'angle',at:D,a:A,b:Cc,right:true},{k:'line',p:[B,F],dash:true},{k:'angle',at:F,a:B,b:Cc,right:true},
    word(A,'A',0,14),word(B,'B',obtuse?0:-12,-14),word(Cc,'C',12,-10),word(D,'D',0,-14),word(F,'F',12,10)];
   if(obtuse)items.push({k:'line',p:[D,B],dash:true});else items.push({k:'line',p:[A,E]},word(E,'E',0,-14));
   const label=`Triangle ABC. AD is perpendicular to line BC${obtuse?', meeting BC extended beyond B at D':' at D'}. BF is perpendicular to AC at F.${obtuse?'':' AE joins A to the midpoint E of BC.'}`;
   if(v===1)return m.choose({ask:'BF is a height of triangle ABC. Which side is the base that goes with it?',answer:'AC',picture:figure(label,items),
    clue:'A base and its height meet at a right angle.',start:'Find the side that BF meets at a right angle.',steps:[['BF makes a right angle at F.'],['F is on side AC.'],['So AC is the base for height BF.','base AC, height BF']]},['AB','BC',obtuse?'AD':'AE']);
   return m.choose({ask:'BC is taken as the base of triangle ABC. Which line is the height?',answer:'AD',picture:figure(label,items),
    clue:'The height goes from the opposite corner and meets the base at a right angle.',start:'The corner opposite BC is A. Find the line from A that makes a right angle with line BC.',
    steps:[['The height starts at A, the corner opposite BC.'],[obtuse?'AD meets the line BC at a right angle, outside the triangle.':'AD meets BC at a right angle.'],['So AD is the height.','base BC, height AD']]},['BF','AB',obtuse?'AC':'AE']);
  }},

 {id:'p5-scale-readings',family:'measurement:F002',from:[10418,89291],title:'Read a measuring scale',objective:'Work out what each mark on a scale stands for and read the measurement.',skillIds:['P3.S.MEASURE.01','P5.S.DEC.02'],
  make:m=>{
   const v=m.variant(4);
   if(v<2){const big=v?200:m.r.pick([100,200,500]),parts=v?m.r.pick([2,4]):m.r.pick([2,4,5]),small=big/parts,mark=v?m.r.int(1,5*parts-1):m.r.pick(Array.from({length:5*parts},(_,i)=>i).filter(i=>i%parts)),level=(mark+(v?.5:0))*small,y=level/big*2;
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,5,y),fill:'c'},{k:'line',p:[[0,10.6],[0,0],[5,0],[5,10.6]]}];
    for(let i=0;i<=5*parts;i++){const at=i*2/parts,major=i%parts===0;items.push({k:'line',p:[[0,at],[major?1.6:.8,at]],thin:!major});if(major&&i)items.push(word([0,at],`${i/parts*big} ml`,-36));}
    return m.ask({ask:'How much water is in the beaker?',answer:level,unit:'ml',...(v?{context:['The water level is exactly halfway between two marks.']}:{}),
     picture:figure(`A beaker marked every ${big} ml up to ${5*big} ml, with ${parts} equal spaces between labelled marks. The water reaches ${v?`halfway between mark ${mark} and mark ${mark+1}`:`mark ${mark}`}, counting small marks up from the bottom.`,items),
     clue:'First find what one small space stands for.',start:`There are ${parts} small spaces in every ${big} ml.`,
     steps:[['Find the value of one small space.',`${big} ÷ ${parts} = ${small} ml`],v?['The level is half a space above a mark.',`${mark} × ${small} + ${small/2} = ${level} ml`]:['Count the spaces up to the water level.',`${mark} × ${small} = ${level} ml`]],
     slips:[{value:v?mark*small:mark*big,slip:v?'the lower mark was read':'each small space was read as a big one',say:v?'The water is above that mark. Add half a space.':`A small space is only ${small} ml.`},{value:v?(mark+1)*small:mark*10,slip:v?'the upper mark was read':'each space was counted as 10 ml',say:v?'The water does not reach that mark yet.':`Work out the value of one space from ${big} ml.`}]});}
   if(v===2){const from=m.r.int(1,3),len=(m.r.int(2,6)*10+m.r.int(1,9))/10,to=Number((from+len).toFixed(1));
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,10,1.1),fill:'b'},{k:'line',p:[[from,1.8],[to,1.8]]},{k:'dot',at:[from,1.8]},{k:'dot',at:[to,1.8]},word([from,1.8],'P',0,14),word([to,1.8],'Q',0,14)];
    for(let i=0;i<=100;i++){const tall=i%10===0?.5:i%5===0?.35:.2;items.push({k:'line',p:[[i/10,1.1],[i/10,1.1-tall]],thin:true});}
    for(let i=0;i<=10;i++)items.push(word([i,.3],String(i)));
    return m.ask({ask:'How long is line PQ?',answer:len,unit:'cm',picture:figure(`A ruler in centimetres with 10 small spaces in each centimetre. End P of the line is at ${from} cm and end Q is at ${to} cm.`,items,'The ruler is marked in centimetres.'),
     clue:'The line does not start at 0, so compare both ends.',start:`Read the ruler at P and at Q. P is at ${from} cm.`,
     steps:[['Read both ends of the line.',`P: ${from} cm, Q: ${to} cm`],['Subtract the start from the end.',`${to} − ${from} = ${len} cm`]],
     slips:[{value:to,slip:'the reading at Q was given',say:`The line starts at ${from} cm, not at 0. Subtract.`},{value:Number((to+from).toFixed(1)),slip:'the readings were added',say:'Find the distance between the ends by subtracting.'}]});}
   let x=0,y=0;do{m.tick();[x,y]=distinct(m,2,3,19).sort((a,b)=>a-b);}while((y-x)%5===0);const P=x*100,Q=y*100;
   const scale=(g:number,top:number,name:string):FigureItem[]=>[{k:'line',p:[[0,top],[20,top]]},...Array.from({length:21},(_,i):FigureItem=>({k:'line',p:[[i,top],[i,top+(i%5?.7:1.4)]],thin:i%5!==0})),...[0,500,1000,1500,2000].map((n,i)=>word([i*5,top],`${n} g`,0,-14)),{k:'line',p:[[g/100,top+4],[g/100,top+1.6]],arrow:true},word([g/100,top+4],name,0,12)];
   return m.ask({ask:'How much heavier is Parcel Q than Parcel P?',answer:Q-P,unit:'g',context:['Each arrow shows the mass of one parcel.'],
    picture:figure(`Two scales from 0 g to 2000 g, labelled every 500 g with 5 equal spaces between labels. The arrow for Parcel P is at small mark ${x} and the arrow for Parcel Q is at small mark ${y}, counting from 0.`,[...scale(P,9,'Parcel P'),...scale(Q,0,'Parcel Q')]),
    clue:'Find the value of one small space, then read each scale.',start:'Each 500 g is split into 5 small spaces.',
    steps:[['Find the value of one small space.','500 ÷ 5 = 100 g'],['Read the two masses.',`P = ${P} g, Q = ${Q} g`],['Subtract.',`${Q} − ${P} = ${Q-P} g`]],
    slips:[{value:P+Q,slip:'the masses were added',say:'“How much heavier” asks for the difference.'},{value:y-x,slip:'the spaces were counted only',say:'Each small space is 100 g.'}]});
  }},

 {id:'p5-sequence-totals',family:'patterns:F006',from:[69936,51811],title:'Totals of equal-step sequences',objective:'Add numbers that go up in equal steps, or work backwards from their total.',skillIds:['P5.S.WN.03'],
  make:m=>{
   const v=m.variant(4),name=m.r.pick(NAMES);
   if(v===0){const first=m.r.int(5,20),d=m.r.int(2,6),n=m.r.int(8,15),last=first+d*(n-1),total=(first+last)*n/2;
    return m.ask({ask:`How many stickers did ${name} collect altogether in the ${n} days?`,answer:total,context:[`${name} collected ${first} stickers on the first day.`,`Each day after that, ${name} collected ${d} more stickers than the day before.`],
     clue:'Pair the first day with the last day. Each such pair has the same total.',start:`First find how many stickers were collected on day ${n}.`,
     steps:[[`Day ${n} is ${n-1} steps after day 1.`,`${first} + ${n-1} × ${d} = ${last}`],['Find the average of the first and last days.',`(${first} + ${last}) ÷ 2 = ${(first+last)/2}`],['Multiply by the number of days.',`${(first+last)/2} × ${n} = ${total}`]],
     slips:[{value:first*n,slip:'the increase was left out',say:'The number goes up each day.'},{value:last,slip:'only the last day was given',say:'Add up all the days, not just the last one.'}]});}
   if(v===1){const d=m.r.int(2,6),n=m.r.pick([5,7,9]),mid=m.r.int(30,55),half=(n-1)/2,total=mid*n,last=mid+half*d;
    return m.ask({ask:`How many bracelets did ${name} make on the last day?`,answer:last,context:[`${name} made ${total} bracelets in ${n} days.`,`Each day, ${name} made ${d} more bracelets than the day before.`],
     clue:'With an odd number of days, the middle day is the average.',start:`Find the average number of bracelets a day: ${total} ÷ ${n}.`,
     steps:[['The average is the number made on the middle day.',`${total} ÷ ${n} = ${mid}`],[`The last day is ${half} steps after the middle day.`,`${mid} + ${half} × ${d} = ${last}`]],
     slips:[{value:mid,slip:'the middle day was given',say:'That is the middle day. Count on to the last day.'},{value:mid-half*d,slip:'the first day was given',say:'The last day has the most bracelets.'}]});}
   if(v===2){const n=m.r.int(20,100),total=n*(n+1)/2;
    return m.ask({ask:`Find the sum of all the whole numbers from 1 to ${n}.`,answer:total,clue:'Pair the smallest number with the largest. Each pair has the same total.',start:`Add 1 and ${n}. Then add 2 and ${n-1}. What do you notice?`,
     steps:[['Each pair from both ends has the same total.',`1 + ${n} = ${n+1}`],['The sum is the number of terms times half of this total.',`${n} × ${n+1} ÷ 2 = ${total}`]],
     slips:[{value:n*(n+1),slip:'the halving was missed',say:'Each pair uses two numbers, so divide by 2.'},{value:n*n/2,slip:'the pair total was wrong',say:`Each pair adds to ${n+1}, not ${n}.`}]});}
   const a=2*m.r.int(2,15),n=m.r.int(10,30),b=a+2*(n-1),total=(a+b)*n/2;
   return m.ask({ask:`Find the sum of all the even numbers from ${a} to ${b}, including both.`,answer:total,clue:'Count how many numbers there are, then use the average of the two ends.',start:`Even numbers go up in 2s. Count the steps from ${a} to ${b}.`,
    steps:[['Count the even numbers.',`(${b} − ${a}) ÷ 2 + 1 = ${n}`],['Find the average of the first and last.',`(${a} + ${b}) ÷ 2 = ${(a+b)/2}`],['Multiply.',`${(a+b)/2} × ${n} = ${total}`]],
    slips:[{value:(a+b)*(n-1)/2,slip:'one number was not counted',say:'The number of terms is one more than the number of steps.'},{value:(a+b)*(b-a+1)/2,slip:'odd numbers were counted too',say:'Only every second number is even.'}]});
  }},

 {id:'p5-folded-paper-angles',family:'angles:F026',from:[331,18299],title:'Angles in folded paper',objective:'Use the equal angles made by a fold to find an unknown angle.',skillIds:['P5.S.ANGLE.04','P5.S.ANGLE.01'],
  make:m=>{
   const v=m.variant(4),rad=Math.PI/180;
   const fold=['A fold makes two equal angles: the angle before and after folding.'];
   if(v===3){const t=m.r.int(68,82),s=10,d=s*.46,A:Pt=[s/2,s*C30],B:Pt=[0,0],Cc:Pt=[s,0];
    const D:Pt=[A[0]-d/2,A[1]-d*C30],e=d*Math.sin(t*rad)/Math.sin((t+60)*rad),E:Pt=[A[0]+e/2,A[1]-e*C30];
    const dx=E[0]-D[0],dy=E[1]-D[1],k=((A[0]-D[0])*dx+(A[1]-D[1])*dy)/(dx*dx+dy*dy),G:Pt=[2*(D[0]+k*dx)-A[0],2*(D[1]+k*dy)-A[1]];
    const askE=m.r.int(0,1)===1,given=t,ans=askE?2*t-60:180-2*t;
    return m.ask({ask:askE?"Find ∠A'EC.":"Find ∠BDA'.",answer:ans,unit:'°',context:["An equilateral triangle ABC is folded along DE, so that corner A moves to A'.",`∠ADE = ${given}° before folding.`],
     picture:figure(`Equilateral triangle ABC folded along DE, with D on AB and E on AC. Corner A moves to A'. ∠EDA' is ${given}°.`,[{k:'poly',p:[D,B,Cc,E],fill:'c'},{k:'poly',p:[D,G,E],fill:'b'},{k:'line',p:[D,A,E],dash:true},
      {k:'angle',at:D,a:G,b:E,t:`${given}°`},askE?{k:'angle',at:E,a:G,b:Cc,t:'?'}:{k:'angle',at:D,a:B,b:G,t:'?'},word(A,'A',0,14),word(B,'B',-12,-10),word(Cc,'C',12,-10),word(D,'D',-13,4),word(E,'E',13,4),word(G,"A'",0,-14)]),
     clue:'A fold keeps angles the same, and every angle of an equilateral triangle is 60°.',start:askE?`In triangle ADE, ∠A = 60° and ∠ADE = ${given}°. Find ∠AED.`:`∠EDA' equals ∠ADE, which is ${given}°.`,
     steps:askE?[['Find ∠AED in triangle ADE.',`180° − 60° − ${given}° = ${120-given}°`],["After folding, ∠A'ED is the same size.",`${120-given}°`],["AEC is a straight line, so take both angles from 180°.",`180° − 2 × ${120-given}° = ${ans}°`]]:[["The fold gives ∠EDA' = ∠ADE.",`${given}°`],['ADB is a straight line, so take both angles from 180°.',`180° − 2 × ${given}° = ${ans}°`]],
     slips:[{value:180-given,slip:'only one of the fold angles was taken away',say:'There are two equal angles at the fold. Take away both.'},{value:askE?180-2*given:120-given,slip:'a different angle was found',say:'Check which angle the question marks.'}]});}
   const t=v===2?m.r.int(28,42):m.r.int(35,65),W=16,H=10,a=Math.min(7,8/Math.tan(t*rad));
   const A:Pt=[0,0],B:Pt=[W,0],Cc:Pt=[W,H],D:Pt=[0,H],F:Pt=[a,0],E:Pt=[0,a*Math.tan(t*rad)],G:Pt=[a*(1-Math.cos(2*t*rad)),a*Math.sin(2*t*rad)];
   const rest=180-2*t,[given,ans,ask,start]=v===0?[`∠EFA' = ${t}°`,rest,"Find ∠A'FB.",`The angle before folding, ∠EFA, was also ${t}°.`]:v===1?[`∠A'FB = ${rest}°`,t,"Find ∠EFA'.",`AFB is a straight line. ∠AFA' = 180° − ${rest}°.`]:[`∠DEA' = ${2*t}°`,t,"Find ∠EFA'.",`DEA is a straight line. ∠AEA' = 180° − ${2*t}°.`];
   const marks:FigureItem[]=v===0?[{k:'angle',at:F,a:E,b:G,t:`${t}°`},{k:'angle',at:F,a:G,b:B,t:'?'}]:v===1?[{k:'angle',at:F,a:G,b:B,t:`${rest}°`},{k:'angle',at:F,a:E,b:G,t:'?'}]:[{k:'angle',at:E,a:D,b:G,t:`${2*t}°`},{k:'angle',at:F,a:E,b:G,t:'?'}];
   return m.ask({ask,answer:ans,unit:'°',context:["A rectangular piece of paper ABCD is folded along EF, so that corner A moves to A'.",`${given}.`],
    picture:figure(`Rectangle ABCD folded along EF, with E on side AD and F on side AB. Corner A moves to A' inside the paper. ${given}.`,[{k:'poly',p:[E,F,B,Cc,D],fill:'c'},{k:'poly',p:[E,F,G],fill:'b'},{k:'line',p:[E,A,F],dash:true},...marks,word(A,'A',-12,-10),word(B,'B',12,-10),word(Cc,'C',12,10),word(D,'D',-12,10),word(E,'E',-14,0),word(F,'F',0,-14),word(G,"A'",4,14)]),
    clue:fold[0],start,
    steps:v===0?[["The fold gives ∠EFA = ∠EFA'.",`${t}°`],['AFB is a straight line.',`180° − 2 × ${t}° = ${ans}°`]]:v===1?[['AFB is a straight line, so find both fold angles together.',`180° − ${rest}° = ${2*t}°`],['The two fold angles are equal.',`${2*t}° ÷ 2 = ${ans}°`]]:[['DEA is a straight line, so find both fold angles at E.',`180° − ${2*t}° = ${180-2*t}°`],['Halve it to get ∠AEF.',`${180-2*t}° ÷ 2 = ${90-t}°`],['∠A is a right angle, so find ∠EFA.',`180° − 90° − ${90-t}° = ${t}°`],["The fold gives ∠EFA' = ∠EFA.",`${t}°`]],
    slips:v===0?[{value:180-t,slip:'only one fold angle was taken away',say:`There are two angles of ${t}° at F.`},{value:90-t,slip:'90° was used',say:'AFB is a straight line, which is 180°.'}]:v===1?[{value:2*t,slip:'the halving was missed',say:'Those two fold angles are equal. Halve the total.'},{value:rest/2,slip:'the given angle was halved',say:'Take the given angle from 180° first.'}]:[{value:90-t,slip:'the angle at E was given',say:'That is the angle at E. The question asks for the angle at F.'},{value:2*t,slip:'the given angle was copied',say:'Use the straight line DEA first.'}]});
  }},

 {id:'p5-graph-lookup',family:'data-graphs:F005',from:[11725,10646],title:'Read values from a graph',objective:'Read a value from a graph, or find where the graph reaches a value.',skillIds:['P4.S.GRAPH.02','P5.S.PCT.03'],
  make:m=>{
   const v=m.variant(3),scale=m.r.pick([5,10,20]),name=m.r.pick(NAMES);
   if(v===2){const pct=m.r.pick([30,40,60,70]),goal=scale*10,target=goal*pct/100,hit=m.r.int(1,3),before=distinct(m,hit,0,pct/10-1).sort((a,b)=>a-b),after=distinct(m,4-hit,pct/10+1,10).sort((a,b)=>a-b),values=[...before,pct/10,...after].map(x=>x*scale);
    values[values.length-1]=goal;const answer=DAY_NAMES[hit];
    return m.choose({ask:`By the end of which day had ${name} read ${pct}% of the book?`,answer,context:[`The book has ${goal} pages. The line graph shows the total number of pages ${name} had read by the end of each day.`],
     picture:bars(DAYS,values,scale,true),clue:'Change the percentage into a number of pages first.',start:`Find ${pct}% of ${goal} pages.`,
     steps:[['Find the number of pages.',`${pct}/100 × ${goal} = ${target}`],[`The graph reaches ${target} pages on ${answer}.`]]},DAY_NAMES.filter(d=>d!==answer));}
   const values=distinct(m,5,1,12).map(x=>x*scale),i=m.r.int(0,4),labels=['4A','4B','4C','4D','4E'];
   const context=['The graph shows the number of points scored by five classes on Sports Day.'];
   if(v===0){const j=(i+m.r.int(1,4))%5,sum=values[i]+values[j];
    return m.ask({ask:`How many points did Class ${labels[i]} and Class ${labels[j]} score altogether?`,answer:sum,context,picture:bars(labels,values,scale),
     clue:'Read each bar against the scale, then add.',start:`Each line on the graph goes up by ${scale}.`,
     steps:[[`Read the bar for ${labels[i]}.`,`${values[i]}`],[`Read the bar for ${labels[j]}.`,`${values[j]}`],['Add.',`${values[i]} + ${values[j]} = ${sum}`]],
     slips:[{value:Math.abs(values[i]-values[j]),slip:'the difference was found',say:'“Altogether” means add.'},{value:sum/scale,slip:'the lines were counted only',say:`Each line stands for ${scale} points.`}]});}
   return m.choose({ask:`Which class scored exactly ${values[i]} points?`,answer:labels[i],context,picture:bars(labels,values,scale),
    clue:'Start at the number on the scale and move across to a bar.',start:`Find ${values[i]} on the scale. Each line goes up by ${scale}.`,
    steps:[[`Find ${values[i]} on the scale.`],[`The bar that ends there belongs to ${labels[i]}.`,`${labels[i]}: ${values[i]}`]]},labels.filter((_,k)=>k!==i));
  }},

 {id:'p5-graph-extremes',family:'data-graphs:F006',from:[10669,11730],title:'Compare and rank data',objective:'Compare values to find the biggest, the smallest or a place in a ranking.',skillIds:['P4.S.GRAPH.01','P4.S.DEC.02'],
  make:m=>{
   const v=m.variant(4),people=m.r.shuffle([...NAMES]).slice(0,5);
   if(v===0){const values=distinct(m,5,2,15).map(x=>x*5),top=values.indexOf(Math.max(...values));
    return m.choose({ask:'On which day were the most loaves sold?',answer:DAY_NAMES[top],context:['The bar graph shows the number of loaves a bakery sold on five days.'],picture:bars(DAYS,values,5),
     clue:'The tallest bar shows the greatest number.',start:'Compare the heights of the five bars.',steps:[['Find the tallest bar.',`${values[top]} loaves`],[`It is the bar for ${DAY_NAMES[top]}.`]]},DAY_NAMES.filter((_,i)=>i!==top));}
   if(v===1){const times=distinct(m,5,131,159).map(x=>(x/10).toFixed(1)),best=times.indexOf([...times].sort((a,b)=>Number(a)-Number(b))[0]);
    return m.choose({ask:'Who came first in the race?',answer:people[best],context:['The table shows the time each runner took to finish a race.'],picture:table('Race times',['Runner','Time (seconds)'],people.map((p,i)=>[p,times[i]])),
     clue:'In a race, the shortest time wins.',start:'Compare the whole seconds first, then the tenths.',steps:[['Find the smallest time.',`${times[best]} s`],[`${people[best]} took this time, so ${people[best]} came first.`]]},people.filter((_,i)=>i!==best));}
   if(v===2){const times=distinct(m,4,30,44).map(x=>x*3+40),sorted=[...times].sort((a,b)=>a-b),place=m.r.int(2,4),lo=sorted[place-2],hi=sorted[place-1];
    const last=people[4],good=m.r.int(lo+1,hi-1),ordinal=['','','second','third','fourth'][place];
    const wrong=[lo-2,hi+1,place>2?sorted[place-3]-1:sorted[3]+2];
    return m.choose({ask:`${last} came ${ordinal} among the five swimmers. Which could be ${last}'s time, in seconds?`,answer:good,context:['The table shows the times of the other four swimmers.'],picture:table('Swimming times',['Swimmer','Time (seconds)'],people.slice(0,4).map((p,i)=>[p,times[i]])),
     clue:'A faster swimmer has a smaller time.',start:'Put the four times in order, from smallest to greatest.',
     steps:[['Put the times in order.',sorted.join(', ')],[`To be ${ordinal}, the time must be between ${lo} and ${hi} seconds.`],['Only one choice fits.',`${good} seconds`]]},wrong);}
   const fruit=['Apple','Banana','Grape','Mango'],big=m.r.int(0,1)===1,others=distinct(m,3,2,6).map(x=>x*2),rest=others.reduce((a,b)=>a+b,0);
   const top=big?rest+m.r.int(1,3)*2:Math.max(...others)+2,values=[top,...others],total=top+rest,answer=top*2>total?'Yes':'No';
   return m.choose({ask:'Did more than half of the pupils choose Apple?',answer,context:['The bar graph shows the favourite fruit of a group of pupils. Each pupil chose one fruit.'],picture:bars(fruit,values,2),
    clue:'Compare the number for Apple with half of the total.',start:'Add the four bars to find the total number of pupils.',
    steps:[['Find the total.',`${values.join(' + ')} = ${total}`],['Find half of the total.',`${total} ÷ 2 = ${total/2}`],[`Apple has ${top} pupils, so the answer is ${answer}.`,`${top} ${top*2>total?'>':'<'} ${total/2}`]]},['Yes','No'].filter(a=>a!==answer));
  }},

 {id:'p5-repeating-patterns',family:'patterns:F003',from:[10626,4424],title:'Repeating patterns',objective:'Use division and the remainder to find items far along a repeating pattern.',skillIds:['P4.S.MD.03','P4.S.WN.05'],
  make:m=>{
   const v=m.variant(4);
   if(v===2){const cols=m.r.pick([4,5]),names=['A','B','C','D','E'].slice(0,cols),pos=m.r.int(20,60),value=2*pos-1,col=(pos-1)%cols,rows=[0,1,2].map(r=>[`Row ${r+1}`,...names.map((_,c)=>2*(r*cols+c)+1)]);
    return m.choose({ask:`In which column will the number ${value} appear?`,answer:names[col],context:['The odd numbers are written in order, from left to right, one row after another.'],picture:table('Odd numbers in columns',['',...names],[...rows,['…',...names.map(()=>'…')]]),
     clue:'Find the position of the number in the list of odd numbers.',start:`Work out which odd number ${value} is: the 1st, 2nd, 3rd and so on.`,
     steps:[['Find its position in the list of odd numbers.',`(${value} + 1) ÷ 2 = ${pos}`],[`Each row holds ${cols} numbers.`,`${pos} ÷ ${cols} = ${Math.floor(pos/cols)} remainder ${pos%cols}`],[`So it is in column ${names[col]}.`]]},names.filter((_,i)=>i!==col));}
   if(v===1){const block=[m.r.int(1,9),m.r.int(1,9),m.r.int(1,9),m.r.int(1,9),m.r.int(1,9)];if(new Set(block).size===1)block[0]=block[0]%9+1;
    const n=m.r.int(32,98),full=Math.floor(n/5),over=n%5,sum=block.reduce((a,b)=>a+b,0),extra=block.slice(0,over).reduce((a,b)=>a+b,0);
    return m.ask({ask:`What is the sum of the first ${n} numbers?`,answer:full*sum+extra,context:['The same 5 numbers repeat over and over:',`${[...block,...block].join(', ')}, …`],
     clue:'Add one whole group, then count how many groups there are.',start:`Find the sum of one group of 5 numbers. Then divide ${n} by 5.`,
     steps:[['Add one group.',`${block.join(' + ')} = ${sum}`],['Count the whole groups.',`${n} ÷ 5 = ${full} remainder ${over}`],['Add the whole groups and the numbers left over.',`${full} × ${sum} + ${extra} = ${full*sum+extra}`]],
     slips:[{value:full*sum,slip:over?'the left-over numbers were missed':'',say:'Add the numbers left after the whole groups.'},{value:n*sum,slip:'the group sum was counted for every number',say:'One group has 5 numbers.'}]});}
   const letters=['R','G','B','Y','K'],len=m.r.pick([4,5]),block=m.r.shuffle([...letters.slice(0,len-1),letters[m.r.int(0,len-2)]]),n=m.r.int(43,97),full=Math.floor(n/len),over=n%len;
   const shown=`${[...block,...block,...block].join(' ')} …`,context=['A string of beads repeats the same pattern. Each letter stands for one bead.',shown,`The pattern repeats every ${len} beads.`];
   if(v===0){const answer=block[(n-1)%len];
    return m.choose({ask:`What is the letter of bead number ${n}?`,answer,context,clue:'Use the remainder to see where you are inside one group.',start:`Divide ${n} by ${len}.`,
     steps:[['Divide the position by the length of one group.',`${n} ÷ ${len} = ${full} remainder ${over}`],[over?`Count ${over} into the group. The letter is ${answer}.`:`No remainder means the last letter of the group, ${answer}.`]]},letters.slice(0,len-1).filter(l=>l!==answer));}
   const pick=block[m.r.int(0,len-1)],each=block.filter(l=>l===pick).length,extra=block.slice(0,over).filter(l=>l===pick).length,total=full*each+extra;
   return m.ask({ask:`How many of the first ${n} beads are marked ${pick}?`,answer:total,context,clue:'Count the letter in one group, then count the groups.',start:`Count how many times ${pick} appears in one group of ${len}. Then divide ${n} by ${len}.`,
    steps:[[`Count ${pick} in one group.`,`${each}`],['Count the whole groups.',`${n} ÷ ${len} = ${full} remainder ${over}`],[`Add the ${pick} beads in the left-over part.`,`${full} × ${each} + ${extra} = ${total}`]],
    slips:[{value:full*each+(extra?0:1),slip:'the left-over beads were not checked',say:'Look at the beads left after the whole groups.'},{value:full,slip:'only the groups were counted',say:`Each group may have more than one ${pick}.`}]});
  }},

 {id:'p5-two-colour-patterns',family:'patterns:F001',from:[11095,18298],title:'Patterns with two colours',objective:'Follow two growing rules in one pattern and combine them.',skillIds:['P4.S.WN.05','P5.S.FRAC.01'],
  make:m=>{
   const v=m.variant(3),frame=m.r.int(0,1)===0;
   const grey=(n:number)=>frame?n*n:n,white=(n:number)=>frame?4*n+4:2*n+6;
   const items:FigureItem[]=[];let left=0;
   for(const n of [1,2,3]){const rows=frame?n+2:3;for(let x=0;x<n+2;x++)for(let y=0;y<rows;y++)items.push({k:'circle',c:[left+x+.5,y+.5],r:.4,fill:x&&y&&x<=n&&y<rows-1?'shade':'paper'});items.push(word([left+(n+2)/2,0],`Figure ${n}`,0,-18));left+=n+3.5;}
   const picture=figure(`Figures 1, 2 and 3 made of grey and white circles. The grey circles form ${frame?'a square of side 1, 2 and 3':'a row of 1, 2 and 3'}, with one ring of white circles all round.`,items);
   const context=['Grey and white circles are used to make figures that keep growing in the same way.'];
   const rules=frame?'Grey is the figure number times itself. White goes up by 4 each time.':'Grey equals the figure number. White goes up by 2 each time.';
   if(v===0){const n=m.r.int(5,8);
    return m.pair({ask:`(a) How many grey circles are in Figure ${n}? (b) How many white circles are in Figure ${n}?`,context,picture,clue:'Find a separate rule for each colour.',start:'Count the grey and white circles in Figures 1, 2 and 3 separately.',
     steps:[[rules],['(a) Grey circles.',frame?`${n} × ${n} = ${grey(n)}`:`${grey(n)}`],['(b) White circles.',`${white(1)} + ${n-1} × ${frame?4:2} = ${white(n)}`]]},[grey(n),white(n)],['(a) Grey circles','(b) White circles']);}
   const n=m.r.int(10,30),total=grey(n)+white(n);
   if(v===1)return m.ask({ask:`How many circles are there altogether in Figure ${n}?`,answer:total,context,picture,clue:'Find a rule for each colour, then add.',start:'Count the grey and white circles in Figures 1, 2 and 3 separately.',
    steps:[[rules],[`Find the grey circles in Figure ${n}.`,`${grey(n)}`],[`Find the white circles.`,`${white(1)} + ${n-1} × ${frame?4:2} = ${white(n)}`],['Add.',`${grey(n)} + ${white(n)} = ${total}`]],
    slips:[{value:grey(n),slip:'only the grey circles were counted',say:'Add the white circles too.'},{value:white(n),slip:'only the white circles were counted',say:'Add the grey circles too.'}]});
   return m.ask({ask:`What fraction of the circles in Figure ${n} are grey? Give your answer in its simplest form.`,answer:fraction(grey(n),total),context,picture,clue:'Find the grey circles and the total, then write grey over total.',start:`Work out how many grey and white circles Figure ${n} has.`,
    steps:[[rules],['Find the grey and white circles.',`grey ${grey(n)}, white ${white(n)}`],['Find the total.',`${grey(n)} + ${white(n)} = ${total}`],['Write the fraction and simplify.',`${grey(n)}/${total} = ${fraction(grey(n),total)}`]],
    slips:[{value:fraction(grey(n),white(n)),slip:'grey was compared with white',say:'The bottom number is all the circles.'},{value:fraction(white(n),total),slip:'the white fraction was given',say:'The question asks about the grey circles.'}],extra:{requireSimplified:true}});
  }},

 {id:'p5-tessellation',family:'geometry-shapes:F015',from:[80461,107468],title:'Continue a tessellation',objective:'See how copies of one shape fit together to cover a space without gaps.',skillIds:['P3.S.AREA.01','P1.S.SHAPE.02'],
  make:m=>{
   const v=m.variant(2),size=m.r.pick([3,4]),W=size;
   const outlines:Pt[][]=size===3?[[[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]],[[2,0],[3,0],[3,2],[1,2],[1,1],[2,1]]]:[[[0,0],[3,0],[3,1],[1,1],[1,2],[0,2]],[[3,0],[4,0],[4,2],[1,2],[1,1],[3,1]]];
   const across=m.r.int(2,size===3?4:3),down=m.r.int(2,3),width=across*W,height=down*2,all=across*down*2;
   const piece=(i:number,fill:Fill):FigureItem=>{const b=Math.floor(i/2),x=(b%across)*W,y=Math.floor(b/across)*2;return {k:'poly',p:outlines[i%2].map(([a,c])=>[x+a,y+c] as Pt),fill};};
   const grid:FigureItem[]=[...Array.from({length:width+1},(_,x):FigureItem=>({k:'line',p:[[x,0],[x,height]],thin:true,dash:true})),...Array.from({length:height+1},(_,y):FigureItem=>({k:'line',p:[[0,y],[width,y]],thin:true,dash:true}))];
   if(v===0){const drawn=m.r.pick([2,3,4,5].filter(d=>d<=all-2&&![width,height,size].includes(all-d)));
    return m.ask({ask:'How many more copies of the shape are needed to fill the box completely?',answer:all-drawn,context:[`Each shaded shape is made of ${size} small squares. All the copies are the same shape and do not overlap.`],
     picture:figure(`A box ${width} squares long and ${height} squares wide on a square grid. ${drawn} L-shaped pieces of ${size} squares each are already placed.`,[...grid,...Array.from({length:drawn},(_,i)=>piece(i,i%2?'b':'c')),{k:'poly',p:rect(0,0,width,height)}]),
     clue:'Compare the number of small squares in the box with the number in one shape.',start:`The box is ${width} squares long and ${height} squares wide. Find its total number of squares.`,
     steps:[['Count the squares in the box.',`${width} × ${height} = ${width*height}`],['Find the number of shapes that fill it.',`${width*height} ÷ ${size} = ${all}`],['Take away the shapes already drawn.',`${all} − ${drawn} = ${all-drawn}`]],
     slips:[{value:all,slip:'the drawn shapes were counted again',say:`${drawn} shapes are there already.`},{value:width*height-drawn*size,slip:'the empty squares were counted',say:`That counts squares. Each shape covers ${size} of them.`}]});}
   const hole=m.r.int(0,all-1),shape=outlines[hole%2],names=['A','B','C','D'];
   const w=Math.max(...shape.map(p=>p[0]))-Math.min(...shape.map(p=>p[0])),x0=Math.min(...shape.map(p=>p[0]));
   const flat=shape.map(([x,y])=>[x-x0,y] as Pt);
   const turns:Pt[][]=[flat,flat.map(([x,y])=>[w-x,y] as Pt),flat.map(([x,y])=>[x,2-y] as Pt),flat.map(([x,y])=>[w-x,2-y] as Pt)];
   const order=m.r.shuffle([0,1,2,3]),right=names[order.indexOf(0)];
   const options=order.flatMap((o,i):FigureItem[]=>{const left=i*(w+1)+(width-(4*w+3))/2;return [{k:'poly',p:turns[o].map(([x,y])=>[left+x,y-4] as Pt),fill:'a'},word([left+w/2,-4],names[i],0,-18)];});
   return m.choose({ask:'Which piece fits the gap?',answer:right,context:['The pieces must not be turned or flipped.'],
    picture:figure(`A box ${width} squares long and ${height} squares wide, tiled with L-shaped pieces, with one piece missing. The missing piece fills squares (column, row from bottom) ${gapCells(width,height,Array.from({length:all},(_,i)=>i).filter(i=>i!==hole).map(i=>(piece(i,'c') as {p:Pt[]}).p))}. Four pieces marked A to D show the L shape in four different positions: ${order.map((o,i)=>`${names[i]} covers ${gapCells(w,2,[],turns[o])}`).join('; ')}.`,
     [...grid,...Array.from({length:all},(_,i)=>i).filter(i=>i!==hole).map(i=>piece(i,i%2?'b':'c')),{k:'poly',p:rect(0,0,width,height)},...options]),
    clue:'Trace the outline of the gap and compare it with each piece.',start:'Count the squares in each row of the gap, and see which side sticks out.',
    steps:[['Look at the empty squares in the box.',`${size} squares`],['Compare which row is longer and which end sticks out.'],[`Piece ${right} has exactly that outline.`]]},names.filter(n=>n!==right));
  }},

 {id:'p5-time-backwards',family:'time:F000',from:[10652,21768],title:'Start times, breaks and overruns',objective:'Work forwards and backwards with clock times and durations.',skillIds:['P3.S.TIME.02','P3.S.TIME.03'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES),span=(t:number)=>t%60?`${Math.floor(t/60)} h ${t%60} min`:`${t/60} h`;
   if(v===0){const end=m.r.int(12*12,20*12)*5,d=m.r.int(1,3)*60+m.r.int(2,11)*5,start=end-d,answer=time(start,true);
    return m.choose({ask:`At what time did ${name} start?`,answer,context:[`${name} finished a jigsaw puzzle at ${time(end,true)}.`,`${name} had spent ${span(d)} on it without stopping.`],
     clue:'To find a start time, count back from the finish.',start:`Count back ${Math.floor(d/60)} h from ${time(end,true)} first.`,
     steps:[['Count back the hours.',`${time(end,true)} → ${time(end-Math.floor(d/60)*60,true)}`],['Count back the minutes.',`${time(end-Math.floor(d/60)*60,true)} → ${answer}`]]},[time(end+d,true),time(start+60,true),time(start-60,true),time(start+10,true)]);}
   if(v===1){const go=m.r.int(60,108)*5,one=m.r.int(1,2)*60+m.r.int(1,11)*5,two_=m.r.int(2,3)*60+m.r.int(1,11)*5,rest=m.r.int(1,2)*60+m.r.int(1,11)*5,arrive=go+one+rest+two_;
    return m.pair({ask:'How long did he rest? Give your answer in hours and minutes.',context:[`Mr Tan started a long drive at ${time(go,true)}. He drove for ${span(one)} and then stopped to rest.`,`After the rest he drove for another ${span(two_)}. He arrived at ${time(arrive,true)}.`],
     clue:'The whole journey time is made of the two drives and the rest.',start:`Find the time from ${time(go,true)} to ${time(arrive,true)}.`,
     steps:[['Find the whole journey time.',span(arrive-go)],['Add the two driving times.',span(one+two_)],['Subtract to get the rest.',`${span(arrive-go)} − ${span(one+two_)} = ${span(rest)}`]]},[Math.floor(rest/60),rest%60],['Hours','Minutes']);}
   const start=m.r.int(96,190)*5,allowed=m.r.pick([60,75,90,105,120]),over=m.r.int(2,9)*5,end=start+allowed+over;
   return m.ask({ask:'By how many minutes did the show run over its planned length?',answer:over,unit:'min',context:[`A show was planned to last ${span(allowed)}.`,`It started at ${time(start,true)} and ended at ${time(end,true)}.`],
    clue:'Find how long the show really lasted, then compare.',start:`Find the time from ${time(start,true)} to ${time(end,true)}.`,
    steps:[['Find how long the show lasted.',`${allowed+over} min`],['Take away the planned length.',`${allowed+over} min − ${allowed} min = ${over} min`]],
    slips:[{value:allowed+over,slip:'the whole length was given',say:'Take away the planned length.'},{value:over+40,slip:'an hour was treated as 100 minutes',say:'There are 60 minutes in 1 hour.'}]});
  }},

 {id:'p5-category-shares',family:'data-graphs:F004',from:[70651,353],title:'Shares of a whole in a graph',objective:'Compare one part of a graph with the total.',skillIds:['P5.S.FRAC.01','P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3),labels=['Sleep','School','Study','Play','Other'];
   if(v===1){const flavours=['Vanilla','Mango','Coffee','Lychee'],part=m.r.pick([3,4,5]),target=m.r.int(6,10)*2,total=target*part;
    let others:number[];
    for(;;m.tick()){const a=m.r.int(2,15)*2,b=m.r.int(2,15)*2,c=total-target-a-b;if(c>=4&&c<=30&&new Set([a,b,c,target]).size===4){others=[a,b,c];break;}}
    const values=m.r.shuffle([target,...others]),scale=2,answer=flavours[values.indexOf(target)];
    return m.choose({ask:`Which flavour made up exactly 1/${part} of all the cups sold?`,answer,context:['The bar graph shows the number of cups of ice cream sold.'],picture:bars(flavours,values,scale),
     clue:'Find the total first, then the fraction of the total.',start:'Add up the cups for all four flavours.',
     steps:[['Find the total.',`${values.join(' + ')} = ${total}`],[`Find 1/${part} of the total.`,`${total} ÷ ${part} = ${target}`],[`${answer} has ${target} cups.`]]},flavours.filter(f=>f!==answer));}
   if(v===0){let h:number[];for(;;m.tick()){h=[m.r.int(7,10),m.r.int(5,7),m.r.int(1,4),m.r.int(1,4)];h.push(24-h.reduce((a,b)=>a+b,0));if(h[4]>=1&&h[4]<=6)break;}
    const i=m.r.int(0,4),ans=fraction(h[i],24),name=m.r.pick(NAMES);
    return m.ask({ask:`What fraction of the day did ${name} spend on “${labels[i]}”? Give your answer in its simplest form.`,answer:ans,context:[`The bar graph shows how ${name} spent the 24 hours of one day, in hours.`],picture:bars(labels,h,1),
     clue:'The whole is one day, which has 24 hours.',start:`Read the number of hours for “${labels[i]}”.`,
     steps:[['Read the bar.',`${h[i]} hours`],['Write it as a fraction of 24 hours and simplify.',`${h[i]}/24 = ${ans}`]],
     slips:[{value:fraction(h[i],24-h[i]),slip:'the part was compared with the rest',say:'The bottom number is the whole day, 24 hours.'},{value:fraction(h[i],12),slip:'a 12-hour day was used',say:'One day has 24 hours.'}],extra:{requireSimplified:true}});}
   const clubs=['Chess','Art','Choir','Robotics'],values=distinct(m,4,3,15).map(x=>x*2),total=values.reduce((a,b)=>a+b,0),two_=values[0]+values[1],answer=two_*2>total?'Yes':'No';
   return m.choose({ask:'Did Chess and Art together have more than half of the pupils?',answer,context:['The bar graph shows the number of pupils in four clubs. Each pupil joined one club.'],picture:bars(clubs,values,2),
    clue:'Compare the two clubs together with half of the total.',start:'Add the pupils in all four clubs.',
    steps:[['Find the total.',`${values.join(' + ')} = ${total}`],['Find half of the total.',`${total} ÷ 2 = ${total/2}`],['Add Chess and Art and compare.',`${values[0]} + ${values[1]} = ${two_}`],[`The answer is ${answer}.`]]},['Yes','No'].filter(a=>a!==answer));
  }},

 {id:'p5-shade-for-symmetry',family:'geometry-shapes:F000',from:[46260],title:'Shade squares to make symmetry',objective:'Find the mirror squares needed to make a figure symmetric.',skillIds:['P4.S.SYM.02'],
  make:m=>{
   const v=m.variant(2),half=4,rows=5,all=Array.from({length:half*rows},(_,i)=>[i%half,Math.floor(i/half)] as Cell);
   const n=m.r.int(5,8),base=m.r.shuffle(all).slice(0,n),missing=v?1:m.r.int(2,4);
   const sided=base.map(([x,y],i):Cell=>i%2?[x,y]:[2*half-1-x,y]),need=base.map(([x,y],i):Cell=>i%2?[2*half-1-x,y]:[x,y]);
   const shaded=[...sided,...need.slice(missing)],gaps=need.slice(0,missing);
   const grid:FigureItem[]=[...shaded.map(([x,y])=>box(x,y,'shade')),...Array.from({length:2*half+1},(_,x):FigureItem=>({k:'line',p:[[x,0],[x,rows]],thin:true})),...Array.from({length:rows+1},(_,y):FigureItem=>({k:'line',p:[[0,y],[2*half,y]],thin:true})),{k:'line',p:[[half,-.6],[half,rows+.6]],dash:true},word([half,rows+.6],'Mirror line',0,12)];
   const label=`A grid ${2*half} squares wide and ${rows} high with a vertical mirror line in the middle. Shaded squares (column, row from bottom): ${shaded.map(([x,y])=>`(${x+1}, ${y+1})`).join(' ')}.`;
   if(v===0)return m.ask({ask:'What is the smallest number of squares that must still be shaded to make the dashed line a line of symmetry?',answer:missing,picture:figure(label,grid),
    clue:'Each shaded square needs a partner the same distance on the other side of the line.',start:'Check the shaded squares one by one. Look for each partner.',
    steps:[['Find the shaded squares that have no mirror partner.',count(missing,'square')],['Each needs one more shaded square.',`${missing}`]],
    slips:[{value:shaded.length,slip:'the shaded squares were counted',say:'Count only the squares that are still needed.'},{value:n,slip:'every pair was counted',say:'Some partners are shaded already.'}]});
   const g=gaps[0],taken=new Set([...shaded,g].map(c=>c.join()));
   const free=m.r.shuffle(all.flatMap(([x,y]):Cell[]=>[[x,y],[2*half-1-x,y]]).filter(c=>!taken.has(c.join()))).slice(0,3),marks=m.r.shuffle([g,...free]),names=['A','B','C','D'],answer=names[marks.indexOf(g)];
   return m.choose({ask:'One more square must be shaded to make the dashed line a line of symmetry. Which square is it?',answer,picture:figure(`${label} Unshaded squares marked: ${marks.map(([x,y],i)=>`${names[i]} at (${x+1}, ${y+1})`).join(', ')}.`,[...grid,...marks.map(([x,y],i)=>word([x+.5,y+.5],names[i]))]),
    clue:'Matching squares are the same distance from the mirror line.',start:'Find the one shaded square that has no partner.',
    steps:[['Find the shaded square without a mirror partner.'],['Count its distance from the line and go the same distance on the other side.'],[`That is square ${answer}.`]]},names.filter(a=>a!==answer));
  }},

 {id:'p5-rate-gap',family:'rate:F004',from:[10665,16662],title:'Differences that build up',objective:'Use how fast a difference grows to find the time or the starting amount.',skillIds:['P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(4),[a,b]=two(m.r);
   if(v===0){const spend=m.r.int(3,8)*5,extra=m.r.int(3,9),saveB=m.r.int(8,20),weeks=m.r.int(4,12),sa=(saveB+extra)*weeks,sb=saveB*weeks,ans=saveB+extra+spend;
    return m.ask({ask:`How much allowance does ${a} get each week? Give your answer in dollars.`,answer:ans,context:[`${a} gets $${extra} more allowance than ${b} each week. Each of them spends $${spend} a week and saves the rest.`,`After the same number of weeks, ${a} has saved $${sa} and ${b} has saved $${sb}.`],
     clue:'Both spend the same, so the difference in savings comes from the difference in allowance.',start:'Find the difference in their total savings.',
     steps:[['Find the difference in savings.',`${sa} − ${sb} = ${sa-sb}`],['Find the number of weeks.',`${sa-sb} ÷ ${extra} = ${weeks}`],[`Find how much ${a} saves each week.`,`${sa} ÷ ${weeks} = ${saveB+extra}`],['Add the weekly spending.',`${saveB+extra} + ${spend} = ${ans}`]],
     slips:[{value:saveB+extra,slip:'the weekly spending was left out',say:'Allowance is what is saved plus what is spent.'},{value:ans-extra,slip:`${b}'s allowance was found`,say:`The question asks about ${a}.`}]});}
   if(v===1){const slow=m.r.int(2,5),fast=slow+m.r.int(1,3),k=m.r.int(2,4),days=m.r.int(4,10);
    let left=days*(fast-slow)/(k-1),d=days;while(!Number.isInteger(left)){d++;left=d*(fast-slow)/(k-1);}
    const first=left+fast*d;
    return m.ask({ask:`How many cookies did ${a} have at first?`,answer:first,context:[`${a} and ${b} had the same number of cookies at first.`,`Each day, ${a} ate ${slow} cookies and ${b} ate ${fast} cookies.`,`When ${b} had ${left} cookies left, ${a} had ${k} times as many cookies as ${b}.`],
     clue:'They started equal, so the difference now comes from the different amounts eaten.',start:`Find how many cookies ${a} has when ${b} has ${left}.`,
     steps:[[`Find how many cookies ${a} has.`,`${k} × ${left} = ${k*left}`],['Find the difference.',`${k*left} − ${left} = ${(k-1)*left}`],['Find the number of days.',`${(k-1)*left} ÷ ${fast-slow} = ${d}`],[`Add what ${b} ate to what is left.`,`${d} × ${fast} + ${left} = ${first}`]],
     slips:[{value:k*left,slip:'the number left was given',say:`That is what ${a} has left. Add what was eaten.`},{value:fast*d,slip:'the cookies left were forgotten',say:`Add the ${left} cookies still left.`}]});}
   if(v===2){let slow=0,fast=0,late=0,n=0;do{m.tick();slow=m.r.int(2,6);fast=slow+m.r.int(1,4);late=m.r.int(3,8);n=late*slow/(fast-slow);}while(!Number.isInteger(n)||late+n>30);
    const day=late+n;
    return m.ask({ask:`On which date in June will ${b}'s total first equal ${a}'s total? Give the day number.`,answer:day,context:[`${a} saves $${slow} every day, starting on 1 June.`,`${b} saves $${fast} every day, starting on ${late+1} June.`],
     clue:`${a} has a head start. ${b} catches up a little every day.`,start:`Find how much ${a} has saved before ${b} starts.`,
     steps:[[`${a} saves for ${late} days before ${b} starts.`,`${late} × ${slow} = ${late*slow}`],[`${b} gains on ${a} each day.`,`${fast} − ${slow} = ${fast-slow}`],['Find the number of days to catch up.',`${late*slow} ÷ ${fast-slow} = ${n}`],[`Count ${n} days from ${late+1} June, including that day.`,`${late+1} + ${n} − 1 = ${day}`]],
     slips:[{value:n,slip:'the number of days was given',say:`Count these days from ${late+1} June to get the date.`},{value:day+1,slip:'one day too many was counted',say:`${late+1} June is already the first day of saving.`}]});}
   const slow=m.r.int(3,12)*5,fast=slow+m.r.int(2,8)*5,hours=m.r.int(3,9),gap=(fast-slow)*hours;
   return m.ask({ask:`After how many hours will Machine B have packed ${gap} more boxes than Machine A?`,answer:hours,unit:'h',context:[`Machine A packs ${slow} boxes an hour. Machine B packs ${fast} boxes an hour.`,'Both machines start at the same time.'],
    clue:'Find how many more boxes B packs in one hour.',start:`Compare ${fast} and ${slow} boxes an hour.`,
    steps:[['Find the difference in one hour.',`${fast} − ${slow} = ${fast-slow}`],['Divide the total difference by it.',`${gap} ÷ ${fast-slow} = ${hours}`]],
    slips:[{value:gap/fast,slip:'only Machine B was used',say:'Use the difference between the two rates.'},{value:gap/slow,slip:'only Machine A was used',say:'Use the difference between the two rates.'}]});
  }},

 {id:'p5-graph-changes',family:'data-graphs:F002',from:[328,16665],title:'Changes between points on a graph',objective:'Compare neighbouring points on a line graph to find rises and falls.',skillIds:['P4.S.GRAPH.02'],
  make:m=>{
   const v=m.variant(4),gapName=(i:number)=>`Day ${i+1} to Day ${i+2}`,gaps=[0,1,2,3,4];
   if(v===0){const hours=['7 am','8 am','9 am','10 am','11 am','12 pm'],r=m.r.int(1,4),values=[m.r.int(14,18)];
    for(let i=0;i<5;i++)values.push(i===r?values[i]+m.r.int(3,6):values[i]-m.r.int(1,3));
    const litres=values.map(x=>x*2),name=(i:number)=>`${hours[i]} to ${hours[i+1]}`;
    return m.choose({ask:'During which hour was more drink added to the container?',answer:name(r),context:['A stall sells drinks from one container. The line graph shows the litres left in it at each time.'],picture:bars(hours,litres,2,true),
     clue:'Selling makes the amount go down. Adding makes it go up.',start:'Follow the line from left to right and look for a rise.',steps:[['The line goes up only once.',`${litres[r]} ℓ to ${litres[r+1]} ℓ`],[`That is from ${name(r)}.`]]},gaps.filter(i=>i!==r).map(name));}
   let values:number[],changes:number[];
   for(;;m.tick()){values=Array.from({length:6},()=>m.r.int(2,16));changes=gaps.map(i=>values[i+1]-values[i]);const up=Math.max(...changes),down=Math.min(...changes);
    if(changes.every(c=>c)&&up>0&&down<0&&changes.filter(c=>c===up).length===1&&changes.filter(c=>c===down).length===1)break;}
   const scale=10,sold=values.map(x=>x*scale),context=['The line graph shows the number of tickets sold on six days.'],picture=bars(['D1','D2','D3','D4','D5','D6'],sold,scale,true);
   if(v===2){const up=Math.max(...changes),i=changes.indexOf(up);
    return m.pair({ask:'(a) What was the greatest increase from one day to the next? (b) On which day did that increase end? Give the day number.',context,picture,clue:'Look at the lines that go up and find the biggest jump.',start:'Work out the increase for every line that goes up.',
     steps:[['(a) Compare the increases.',`${sold[i+1]} − ${sold[i]} = ${up*scale}`],['(b) This increase ends on the later day.',`Day ${i+2}`]]},[up*scale,i+2],['(a) Tickets','(b) Day number']);}
   const down=v===3?Math.min(...changes):changes.filter((c,i)=>c<0&&changes.indexOf(c)===i&&changes.lastIndexOf(c)===i)[0]??Math.min(...changes),i=changes.indexOf(down);
   return m.choose({ask:v===3?'Between which two days was there the greatest drop in sales?':`Between which two days did the sales drop by exactly ${-down*scale} tickets?`,answer:gapName(i),context,picture,
    clue:'A drop is a line that goes down. Subtract to find its size.',start:'Work out how much the sales fell for each line that goes down.',steps:[['Subtract the two days.',`${sold[i]} − ${sold[i+1]} = ${-down*scale}`],[`This is from ${gapName(i)}.`]]},gaps.filter(k=>k!==i).map(gapName));
  }},

 {id:'p5-sequence-terms',family:'patterns:F005',from:[43930],title:'Terms of an equal-step sequence',objective:'Link the position of a number in a sequence with its value.',skillIds:['P4.S.WN.05','P5.S.WN.03'],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES),first=m.r.int(3,12)*5,d=m.r.int(2,9),n=m.r.int(15,40),value=first+(n-1)*d;
   const weeks=(k:number[])=>table(`${name}'s savings`,['Week',...k],[['Savings',...k.map(w=>'$'+(first+(w-1)*d))]]);
   if(v===0)return m.ask({ask:`How much will ${name} save in Week ${n}? Give your answer in dollars.`,answer:value,context:[`${name} saves $${d} more each week than the week before.`],picture:weeks([1,2,3,4]),
    clue:'Count how many steps there are from Week 1.',start:`From Week 1 to Week ${n} there are ${n-1} increases.`,
    steps:[['Count the increases.',`${n} − 1 = ${n-1}`],['Add them to the first week.',`$${first} + ${n-1} × $${d} = $${value}`]],
    slips:[{value:value+d,slip:'one increase too many was added',say:`Week 1 has no increase. Add only ${n-1} increases.`},{value:n*d,slip:'the first week was ignored',say:`Start from $${first}.`}]});
   if(v===1)return m.ask({ask:`In which week will ${name} save $${value}?`,answer:n,context:[`${name} saves $${d} more each week than the week before.`,'Give the week number.'],picture:weeks([1,2,3,4]),
    clue:'Find how much the savings must still go up.',start:`Find the difference between $${value} and the savings in Week 1.`,
    steps:[['Find the total increase.',`${value} − ${first} = ${value-first}`],['Find the number of steps.',`${value-first} ÷ ${d} = ${n-1}`],['Add the first week.',`${n-1} + 1 = ${n}`]],
    slips:[{value:n-1,slip:'the first week was not counted',say:'The number of steps is one less than the week number.'}]});
   return m.ask({ask:`How much did ${name} save in Week 1? Give your answer in dollars.`,answer:first,context:[`${name} saves $${d} more each week than the week before.`,`In Week ${n}, ${name} saved $${value}.`],
    clue:'Work backwards by taking away the increases.',start:`Count the increases between Week 1 and Week ${n}.`,
    steps:[['Find the total increase.',`${n-1} × ${d} = ${(n-1)*d}`],['Take it away.',`$${value} − $${(n-1)*d} = $${first}`]],
    slips:[{value:value-n*d,slip:'one increase too many was taken away',say:`There are only ${n-1} increases.`}]});
  }},

 {id:'p5-place-value-units',family:'new:place-value-units',from:[107363,96899],title:'Build a number from its units',objective:'Combine counts of thousands, tens, ones and decimal places into one number.',skillIds:['P5.S.WN.01','P4.S.DEC.01'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){const a=m.r.int(101,950),b=m.r.int(11,99),c=m.r.int(11,99),ans=a*1000+b*10+c;
    return m.ask({ask:`What number is ${a} thousands, ${b} tens and ${c} ones altogether?`,answer:ans,clue:'Work out the value of each part, then add.',start:`${a} thousands is ${a} × 1000.`,
     steps:[['Find the value of the thousands.',`${a} × 1000 = ${num(a*1000)}`],['Find the value of the tens.',`${b} × 10 = ${b*10}`],['Add all three parts.',`${num(a*1000)} + ${b*10} + ${c} = ${num(ans)}`]],
     slips:[{value:`${a}${b}${c}`,slip:'the digits were just joined',say:'Find the value of each part first, then add.'},{value:a*1000+b+c,slip:'the tens were added as ones',say:`${b} tens is ${b*10}.`}]});}
   const a=m.r.int(12,89),b=m.r.int(2,9),c=m.r.int(1,9),ans=(a*10000+b*100+c)/1000;
   return m.ask({ask:`Write ${a} tens, ${count(b,'tenth')} and ${count(c,'thousandth')} as a number.`,answer:Number(ans.toFixed(3)),clue:'Put each part in its own place. Use 0 for any empty place.',start:`${a} tens is ${a*10}.`,
    steps:[['Find the value of each part.',`${a*10}, 0.${b} and 0.00${c}`],['Add them.',`${a*10} + 0.${b} + 0.00${c} = ${ans.toFixed(3)}`]],
    slips:[{value:Number((a*10+b/10+c/100).toFixed(2)),slip:'thousandths were written in the hundredths place',say:'Thousandths is the third place after the point.'},{value:Number((a+b/10+c/1000).toFixed(3)),slip:'the tens were written as ones',say:`${a} tens is ${a*10}.`}]});
  }},

 {id:'p5-marks-with-penalty',family:'new:marks-deducted',from:[96924],title:'Quiz marks with a penalty',objective:'Find the number of wrong answers from the total score in a quiz that takes marks away.',skillIds:['P5.S.WN.03'],
  make:m=>{
   const v=m.variant(2),n=m.r.pick([20,25,30]),gain=m.r.pick([3,4,5]),lose=m.r.pick([1,2]),wrong=m.r.int(2,8),right=n-wrong,score=right*gain-wrong*lose,name=m.r.pick(NAMES),ans=v?right:wrong;
   return m.ask({ask:v?`How many questions did ${name} answer correctly?`:`How many questions did ${name} answer wrongly?`,answer:ans,
    context:[`A quiz has ${n} questions. Each correct answer earns ${gain} marks. Each wrong answer loses ${count(lose,'mark')}.`,`${name} answered every question and scored ${score} marks.`],
    clue:'Suppose every answer is correct. Then see how many marks are missing.',start:`Find the score if all ${n} answers were correct.`,
    steps:[['Find the score with all answers correct.',`${n} × ${gain} = ${n*gain}`],['Find the marks missing.',`${n*gain} − ${score} = ${n*gain-score}`],[`Each wrong answer costs ${gain} marks not earned and ${lose} taken away.`,`${gain} + ${lose} = ${gain+lose}`],['Find the number of wrong answers.',`${n*gain-score} ÷ ${gain+lose} = ${wrong}`],...(v?[['Take them from the total.',`${n} − ${wrong} = ${right}`] as [string,string]]:[])],
    slips:[{value:(n*gain-score)/gain,slip:'the marks taken away were forgotten',say:`Each wrong answer costs ${gain+lose} marks altogether.`},{value:n-ans,slip:'the other group was counted',say:v?'The question asks for the correct answers.':'The question asks for the wrong answers.'}]});
  }},
];

/** “(column, row)” squares inside a box that no piece covers, or the squares of one piece. */
function gapCells(width:number,height:number,pieces:Pt[][],one?:Pt[]):string{
 const inside=(p:Pt[],x:number,y:number)=>p.reduce((hit,a,i)=>{const b=p[(i+1)%p.length];return (a[1]>y)!==(b[1]>y)&&x<a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0])?!hit:hit;},false);
 const out:string[]=[];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(one?inside(one,x+.5,y+.5):!pieces.some(p=>inside(p,x+.5,y+.5)))out.push(`(${x+1}, ${y+1})`);
 return out.join(' ');
}
export default define(5,PATTERNS);
