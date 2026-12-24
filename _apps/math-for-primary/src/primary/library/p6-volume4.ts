import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES,fraction,gcd,num,plain,type Step} from '../core/kit';

/** Cubes and tanks, stepped blocks, circles from arrangements, and measures taken from a drawing or a story. */
const CUBES=[1,8,27,64,125];
const isCube=(n:number)=>CUBES.includes(n);
const V=['P6.S.VOL.01','P6.S.VOL.02'];
/** 4 m 5 cm, or 3 m when there are no centimetres. */
const mix=(x:number,f:number,big:string,small:string)=>`${Math.floor(x/f)?`${Math.floor(x/f)} ${big}`:''}${Math.floor(x/f)&&x%f?' ':''}${x%f?`${x%f} ${small}`:''}`;

const PATTERNS:Pattern[]=[
 {id:'p6-v4-rearrange-cube',family:'volume:F010',from:[703],title:'Cubes that can be rearranged into one larger cube',objective:'Decide whether a number of unit cubes can make a bigger solid cube by testing for a cube number.',skillIds:['P6.S.VOL.01','P5.S.VOL.03'],
  make:m=>{
   const v=m.variant(2),who=m.r.pick(NAMES);
   if(v===0){
    const c=m.r.int(2,5),good=c**3;
    const bad=m.until(()=>[m.r.pick([9,16,25,36,49]),m.r.int(6,70),m.r.int(6,70)],a=>new Set([...a,good]).size===4&&a.every(x=>!isCube(x)));
    const list=m.r.shuffle([good,...bad]),L=['E','F','G','H'],letter=L[list.indexOf(good)],sqLetter=L[list.indexOf(bad[0])];
    return m.choose({ask:`Which solid did ${who} use?`,answer:letter,
     context:['Four solids, E, F, G and H, are each made only of unit cubes. The table shows how many unit cubes make each solid.',`${who} took all the unit cubes of one solid and rearranged them, with none left over, to make one larger solid cube.`],
     picture:table('Number of unit cubes in each solid',['Solid',...L],[['Unit cubes',...list]]),
     clue:'A solid cube has the same number of cubes along its length, its width and its height.',start:'Try 2 × 2 × 2, 3 × 3 × 3, 4 × 4 × 4 and 5 × 5 × 5. Look for one of these totals in the table.',
     steps:[['List the numbers that a cube can be made from.','2 × 2 × 2 = 8, 3 × 3 × 3 = 27, 4 × 4 × 4 = 64, 5 × 5 × 5 = 125'],['Find the solid whose total is in the list.',`${good} = ${c} × ${c} × ${c}, so it is solid ${letter}`]],
     slips:[{value:sqLetter,slip:'a square number was chosen',say:`${bad[0]} = ${Math.sqrt(bad[0])} × ${Math.sqrt(bad[0])} makes a flat square layer. A cube needs the number multiplied by itself three times.`}]},L.filter(x=>x!==letter));
   }
   const c=m.r.int(2,6),extra=m.r.int(1,Math.min(3*c*c+3*c,40)),n=c**3+extra;
   return m.ask({ask:'How many unit cubes are left over?',answer:extra,unit:'unit cubes',context:[`${who} has ${n} unit cubes and uses as many of them as possible to build one solid cube.`],
    clue:'Find the biggest cube number that is not more than the number of unit cubes.',start:`Work out the cube numbers one after another, and stop before the total goes over ${n}.`,
    steps:[['Find the biggest cube that can be built.',`${c} × ${c} × ${c} = ${c**3}, and ${c+1} × ${c+1} × ${c+1} = ${(c+1)**3} is too many`],[`Take it away from the ${n} unit cubes.`,`${n} − ${c**3} = ${extra}`]],
    slips:[{value:c**3,slip:'the number of cubes used was given',say:'That is how many cubes went into the big cube. Find how many are left over.'},{value:c,slip:'the edge of the cube was given',say:'That is the number of cubes along one edge. Find how many are left over.'}]});
  }},
 {id:'p6-v4-cubes-fill-tank',family:'volume:F026',from:[28232],title:'Cubical containers poured into a tank',objective:'Turn the rise in how full a tank is into a volume of water, then divide by the volume of one cube.',skillIds:['P6.S.VOL.01','P5.S.VOL.04'],
  make:m=>{
   const who=m.r.pick(NAMES),empty=m.variant(2)===0;
   const x=m.until(()=>{const e=m.r.pick([3,4,5,6]),d=m.r.pick([2,3,4,5,6,8,10]),a=empty?0:m.r.int(1,d-2),b=m.r.int(a+1,d-1),l=m.r.int(3,9),w=m.r.int(3,9),h=m.r.int(2,6);
    return {e,d,a,b,l,w,h,n:l*w*h*(b-a)/d};},y=>y.b<y.d&&y.a<y.b&&Number.isInteger(y.n)&&y.n>=3&&y.n<=24&&y.l*y.e>=15&&y.w*y.e>=15);
   const {e,d,a,b,n}=x,L=x.l*e,W=x.w*e,H=x.h*e,tank=L*W*H,cube=e**3,added=tank*(b-a)/d;
   return m.ask({ask:'How many cubical containers were there?',answer:n,
    context:[`A rectangular tank is ${L} cm long, ${W} cm wide and ${H} cm tall. At first it ${a===0?'is empty':`is ${fraction(a,d)} full of water`}.`,`${who} has some identical cubical containers. Each container has edges of ${e} cm and is filled to the brim with water.`,`${who} pours all the water from all the containers into the tank. The tank is now ${fraction(b,d)} full.`],
    clue:'The water poured in is the extra part of the tank that is now filled. Compare it with the water in one cube.',start:`Find the capacity of the tank, then the part of it that was filled by the containers.`,
    steps:[['Find the capacity of the tank.',`${L} × ${W} × ${H} = ${num(tank)} cm³`],[a===0?'Find the volume of water poured in.':'Find the part of the tank that was filled by the containers, then the volume of water.',a===0?`${fraction(b,d)} × ${num(tank)} = ${num(added)} cm³`:`${fraction(b-a,d)} × ${num(tank)} = ${num(added)} cm³`],['Find the volume of water in one container.',`${e} × ${e} × ${e} = ${cube} cm³`],['Divide to find the number of containers.',`${num(added)} ÷ ${cube} = ${n}`]],
    slips:[{value:added,slip:'the volume of water poured in was given',say:'That is the volume of all the water poured in. Divide it by the volume of one container.'},{value:Math.round(added/(e*e)),slip:'the area of one face was used instead of the volume of the cube',say:'The volume of a cube is its edge multiplied three times, not twice.'}]});
  }},
 {id:'p6-v4-stepped-block',family:'volume:F015',from:[12163],title:'Volume of a block with steps cut out',objective:'Find the volume of a solid with steps by finding the front area and multiplying by the width, or by taking the cut-away parts from the whole block.',skillIds:V,
  make:m=>{
   const v=m.variant(3),s=v===0?1:m.r.int(2,3),l=m.r.int(3,8),h=m.r.int(2,6),P=m.r.int(6,20),base=m.r.int(5,15),W=m.r.int(10,40),L=2*s*l+P,H=s*h+base;
   const tri=s*(s+1)/2,cutFront=l*h*tri,solid=(L*H-2*cutFront)*W,cut=2*cutFront*W,whole=L*H*W;
   const pts:Pt[]=[[0,0],[L,0]];
   for(let j=s;j>=1;j--)pts.push([L-(s-j)*l,H-j*h],[L-(s-j+1)*l,H-j*h]);
   pts.push([L-s*l,H],[s*l,H]);
   for(let j=1;j<=s;j++)pts.push([(s-j+1)*l,H-j*h],[(s-j)*l,H-j*h]);
   const items:FigureItem[]=[{k:'line',p:[...rect(0,0,L,H),[0,0]],dash:true,thin:true},{k:'poly',p:pts,fill:'a'},
    {k:'side',a:[0,0],b:[L,0],t:`${L} cm`,flip:true,bar:true},{k:'side',a:[0,0],b:[0,H],t:`${H} cm`,bar:true},
    {k:'side',a:[s*l,H-h],b:[s*l,H],t:`${h} cm`},{k:'side',a:[L-l,H-s*h],b:[L,H-s*h],t:`${l} cm`}];
   const stepWords=s===1?'one step at each end':`${s} identical steps at each end`;
   const list=Array.from({length:s},(_,i)=>h*(i+1)),pieces=list.join(' + ');
   const asked=v===2;
   return m.ask({ask:asked?'What is the volume of wood that was cut away?':'What is the volume of the block after the steps were cut?',answer:asked?cut:solid,unit:'cm³',
    context:[`The figure shows the front of a wooden block. The block was a cuboid ${L} cm long, ${H} cm high and ${W} cm wide, from front to back. It is shown with a dashed line.`,`Steps were cut away along the whole width of the block, with ${stepWords} of the top. Every step is ${h} cm high and ${l} cm long.`],
    picture:figure(`Front view of a block ${L} cm long and ${H} cm high, with ${stepWords} of the top cut away. Each step is ${h} cm high and ${l} cm long. The dashed outline shows the block before cutting.`,items),
    clue:asked?'The cut-away part is the same at both ends. Find the front area of one end, then use the width.':'Take the volume of the cut-away parts away from the volume of the whole block.',
    start:`Find the volume of the whole block first: ${L} × ${H} × ${W}.`,
    steps:[['Find the volume of the whole block.',`${L} × ${H} × ${W} = ${num(whole)} cm³`],
     [s===1?'Find the front area cut away at one end.':'At one end the cut-away pieces are all as long as one step. Their heights add up. Find the front area cut away.',s===1?`${l} × ${h} = ${cutFront} cm²`:`${l} × (${pieces}) = ${cutFront} cm²`],
     ['There are two ends. Multiply by the width to find the volume cut away.',`2 × ${cutFront} × ${W} = ${num(cut)} cm³`],
     ...(asked?[]:[['Take the cut-away volume from the whole block.',`${num(whole)} − ${num(cut)} = ${num(solid)} cm³`] as [string,string]])],
    slips:[{value:asked?solid:cut,slip:asked?'the volume left was given':'the volume cut away was given',say:asked?'That is the volume of the block that is left. Find what was cut away.':'That is the volume that was cut away. Take it away from the whole block.'},{value:asked?cut/2:whole-cut/2,slip:'only one end was counted',say:'The steps are cut at both ends of the block.'}]});
  }},
 {id:'p6-v4-mixed-number-convert',family:'measurement:F001',from:[95904],title:'Convert a length, mass or volume given as a mixed number',objective:'Change a measure written as a mixed number into the smaller unit.',skillIds:['P3.S.MEASURE.03','P5.S.FRAC.04'],
  make:m=>{
   const [big,small,f]=m.r.pick([['km','m',1000],['kg','g',1000],['ℓ','ml',1000],['m','cm',100]] as [string,string,number][]);
   const w=m.r.int(1,9),[n,d]=m.r.pick(f===100?[[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5]]:[[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[1,8],[3,8],[5,8]]),ans=(w+n/d)*f;
   const spec:{answer:string;clue:string;start:string;steps:Step[]}={answer:`${num(ans)} ${small}`,clue:`There are ${num(f)} ${small} in 1 ${big}. Convert the whole number and the fraction separately.`,start:`${w} ${big} = ${num(w*f)} ${small}. Now find ${n}/${d} of ${num(f)} ${small}.`,
    steps:[['Change the whole number to the smaller unit.',`${w} × ${num(f)} = ${num(w*f)} ${small}`],['Change the fraction to the smaller unit.',`${n}/${d} × ${num(f)} = ${plain(n/d*f)} ${small}`],['Add them.',`${num(w*f)} + ${plain(n/d*f)} = ${num(ans)} ${small}`]]};
   if(m.variant(2)===0)return m.choose({...spec,ask:`Which of these is the same as ${w} ${n}/${d} ${big}?`,slips:[{value:`${num(ans/10)} ${small}`,slip:'the answer was divided by 10 too many times',say:`1 ${big} is ${num(f)} ${small}, so the answer must be larger.`},{value:`${num(ans*10)} ${small}`,slip:'the answer was multiplied by 10 too many times',say:`1 ${big} is ${num(f)} ${small}. Check how many zeros.`}]},[`${num(ans/10)} ${small}`,`${num(ans*10)} ${small}`,`${plain(w+n/d)} ${small}`]);
   return m.ask({ask:`Express ${w} ${n}/${d} ${big} in ${small}.`,answer:ans,unit:small,clue:spec.clue,start:spec.start,steps:spec.steps,
    slips:[{value:ans/10,slip:'the answer was divided by 10 too many times',say:`1 ${big} is ${num(f)} ${small}, so the answer must be larger.`},{value:w*f+n,slip:'the fraction was added without being converted',say:`The fraction ${n}/${d} is part of 1 ${big}. Change it to ${small} too.`}]});
  }},
 {id:'p6-v4-whole-pieces-stock',family:'measurement:F016',from:[46125],title:'How many rolls are needed for whole pieces',objective:'Find how many whole pieces one roll gives, then how many rolls are needed for a number of pieces.',skillIds:['P3.S.MD.02','P3.S.MEASURE.03'],
  make:m=>{
   const thing=m.r.pick(['wire','ribbon','rope','string']);
   const x=m.until(()=>{const S=m.r.pick([200,250,300,400,500]),p=m.r.int(30,90),y=Math.floor(S/p),q=m.r.int(2,7),rem=y>1?m.r.int(1,y-1):0;return {S,p,y,n:y*q+rem,rolls:q+1};},z=>z.y>=2&&z.S%z.p!==0&&z.n%z.y!==0);
   const {S,p,y,n,rolls}=x,inM=m.variant(2)===1,length=inM?`${plain(S/100)} m`:`${S} cm`;
   const ctx=[`${thing[0].toUpperCase()+thing.slice(1)} is sold in rolls. Each roll is ${length} long.`,`A shop needs ${n} pieces of ${thing}, each ${p} cm long. Each piece must be cut from one roll, so pieces cannot be joined.`];
   const first:[string,string]=[`Find how many whole pieces one roll gives.${inM?` Change ${S/100} m to cm first.`:''}`,`${S} ÷ ${p} = ${y} remainder ${S-y*p}, so ${y} whole pieces`];
   const second:[string,string]=['Find how many rolls are needed. Round up, because a part of a roll still has to be bought.',`${n} ÷ ${y} = ${Math.floor(n/y)} remainder ${n%y}, so ${rolls} rolls`];
   const slips=[{value:Math.floor(n/y),slip:'the remainder was ignored',say:'There are pieces still needed after the full rolls. Another roll must be bought.'},{value:Math.round(n*p/S),slip:'the total length was divided by the length of a roll',say:'Leftover bits at the end of a roll cannot be joined. Count whole pieces from each roll.'}];
   if(!inM)return m.pair({ask:'(a) How many whole pieces can be cut from one roll? (b) How many rolls must the shop buy?',context:ctx,clue:'Count only whole pieces from each roll. Then see how many rolls are needed.',start:`Divide the length of one roll, ${S} cm, by the length of a piece, ${p} cm.`,steps:[first,second]},[y,rolls],['(a) Pieces from one roll','(b) Rolls to buy']);
   return m.ask({ask:'How many rolls must the shop buy?',answer:rolls,context:ctx,clue:'Count only whole pieces from each roll. Then see how many rolls are needed.',start:`Change ${S/100} m to cm, then divide by the length of a piece.`,steps:[first,second],slips});
  }},
 {id:'p6-v4-circumference-arranged',family:'measurement:F009',from:[28237],title:'Circumference of a circle that fits a square or a row',objective:'Work out the diameter of a circle from how it fits in a square or a rectangle, then find its circumference.',skillIds:['P6.S.CIRCLE.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===1){
    const k=m.r.int(2,5),d=m.r.int(4,12),L=k*d,C=3.14*d,items:FigureItem[]=[{k:'poly',p:rect(0,0,L,d)},...Array.from({length:k},(_,i)=>({k:'circle' as const,c:[d/2+i*d,d/2] as Pt,r:d/2,fill:'b' as const})),{k:'side',a:[0,0],b:[L,0],t:`${L} cm`,flip:true,bar:true}];
    return m.ask({ask:'Find the circumference of one circle. Take π = 3.14.',answer:C,unit:'cm',context:[`${k} identical circles are drawn in a row inside a rectangle ${L} cm long. The circles touch each other and touch all the sides of the rectangle.`],
     picture:figure(`A rectangle ${L} cm long with ${k} identical circles in a row. Each circle touches its neighbours and the sides of the rectangle.`,items),
     clue:'The circles are in a row, so their diameters together make up the length of the rectangle.',start:`There are ${k} diameters along the length of ${L} cm.`,
     steps:[['Find the diameter of one circle.',`${L} ÷ ${k} = ${d} cm`],['Find the circumference.',`3.14 × ${d} = ${plain(C)} cm`]],
     slips:[{value:3.14*L,slip:'the length of the rectangle was used as the diameter',say:'The length holds several circles side by side. Find the diameter of one circle first.'},{value:3.14*d*d/4,slip:'the area was found',say:'The question asks for the circumference, the distance round the circle.'}]});
   }
   const frac=v===2,s=frac?7*m.r.int(1,4):m.r.int(4,30),C=frac?22*s/7:3.14*s;
   return m.ask({ask:`Find the circumference of the circle. Take π = ${frac?'22/7':'3.14'}.`,answer:C,unit:'cm',context:[`A circle is drawn inside a square of side ${s} cm. The circle touches all four sides of the square.`],
    picture:figure(`A square of side ${s} cm with a circle inside it. The circle touches all four sides of the square.`,[{k:'poly',p:rect(0,0,s,s)},{k:'circle',c:[s/2,s/2],r:s/2,fill:'b'},{k:'side',a:[0,0],b:[s,0],t:`${s} cm`,flip:true,bar:true}]),
    clue:'The circle touches opposite sides of the square, so its width is the side of the square.',start:`The diameter of the circle is the same as the side of the square: ${s} cm.`,
    steps:[['The diameter of the circle is the side of the square.',`diameter = ${s} cm`],['Find the circumference.',`${frac?'22/7':'3.14'} × ${s} = ${plain(C)} cm`]],
    slips:[{value:(frac?22/7:3.14)*s*s/4,slip:'the area was found',say:'The question asks for the circumference, the distance round the circle.'},{value:(frac?22/7:3.14)*s*2,slip:'the side was used as the radius',say:'The side of the square is the whole width of the circle, which is the diameter.'}]});
  }},
 {id:'p6-v4-cuboid-edges',family:'measurement:F020',from:[46604],title:'Total length of the edges of a cuboid',objective:'Use the fact that a cuboid has 4 edges of each of its three dimensions to find a missing length or the total.',skillIds:V,
  make:m=>{
   const v=m.variant(3),l=m.r.int(6,30),w=m.r.int(4,20),h=m.r.int(3,15),T=4*(l+w+h);
   if(v===1)return m.ask({ask:'What is the total length of wire used for the frame?',answer:T,unit:'cm',context:[`Hana makes the frame of a cuboid from wire. The cuboid is ${l} cm long, ${w} cm wide and ${h} cm tall.`,'The wire goes along all 12 edges, with no wire wasted or overlapping.'],
    clue:'A cuboid has four edges of each length: four lengths, four widths and four heights.',start:`Add the length, width and height: ${l} + ${w} + ${h}.`,
    steps:[['Add the three different edges.',`${l} + ${w} + ${h} = ${l+w+h} cm`],['There are 4 of each.',`4 × ${l+w+h} = ${T} cm`]],
    slips:[{value:l+w+h,slip:'only 3 edges were counted',say:'A cuboid has 12 edges. There are 4 of each length.'},{value:2*(l+w+h),slip:'only 6 edges were counted',say:'A cuboid has 12 edges. There are 4 of each length.'}]});
   const steps:[string,string][]=[['Find the total of one length, one width and one height. There are 4 of each.',`${num(T)} ÷ 4 = ${l+w+h} cm`],['Take away the length and the width.',`${l+w+h} − ${l} − ${w} = ${h} cm`]];
   const ctx=[`The total length of all the edges of a cuboid is ${T} cm.`,`The cuboid is ${l} cm long and ${w} cm wide.`];
   if(v===0)return m.ask({ask:'What is the height of the cuboid?',answer:h,unit:'cm',context:ctx,clue:'A cuboid has four edges of each length: four lengths, four widths and four heights.',start:`Divide ${T} cm by four to get one length, one width and one height together.`,steps,
    slips:[{value:l+w+h,slip:'the length, width and height were added together',say:'That is the length, width and height together. Take away the length and the width.'},{value:T-l-w,slip:'the total was not divided by 4',say:'The total is for 12 edges. Divide it by 4 first.'}]});
   return m.ask({ask:'What is the volume of the cuboid?',answer:l*w*h,unit:'cm³',context:ctx,clue:'First find the height. A cuboid has 4 edges of each length.',start:`Divide ${T} cm by four to get one length, one width and one height together.`,steps:[...steps,['Find the volume.',`${l} × ${w} × ${h} = ${l*w*h} cm³`]],
    slips:[{value:h,slip:'the height was given',say:'That is the height. Multiply the length, width and height to get the volume.'},{value:l*w*(T/4-l-w+1),slip:'the height was found wrongly',say:'Take away both the length and the width from one quarter of the total.'}]});
  }},
 {id:'p6-v4-circles-in-sheet',family:'measurement:F028',from:[103267],title:'How many circles fit on a sheet',objective:'Use the diameter of a circle to count how many fit along the length and the width of a sheet, then multiply.',skillIds:['P6.S.CIRCLE.01','P3.S.MD.02'],
  make:m=>{
   const useD=m.variant(2)===1,r=m.r.int(2,6),d=2*r;
   const x=m.until(()=>{const a=m.r.int(2,9),b=m.r.int(1,6);return {a,b,A:a*d+m.r.int(0,d-1),B:b*d+m.r.int(0,d-1)};},z=>z.A%d!==0||z.B%d!==0);
   const {a,b,A,B}=x;
   return m.ask({ask:'What is the greatest number of circles that can be cut from the sheet?',answer:a*b,unit:'circles',
    context:[`A sheet of card measures ${A} cm by ${B} cm. Circles with ${useD?`a diameter of ${d} cm`:`a radius of ${r} cm`} are cut from it.`,'The circles are cut in straight rows and columns, and no circle may go over the edge or overlap another.'],
    picture:figure(`A rectangular card ${A} cm long and ${B} cm wide.`,[{k:'poly',p:rect(0,0,A,B),fill:'c'},{k:'side',a:[0,0],b:[A,0],t:`${A} cm`,flip:true,bar:true},{k:'side',a:[0,0],b:[0,B],t:`${B} cm`,bar:true}]),
    clue:'Each circle needs a square of card as wide as its diameter. Count whole squares along each side.',start:useD?'Divide each side of the card by the diameter of a circle and keep only the whole number.':'The diameter is twice the radius. Then divide each side of the card by the diameter and keep only the whole number.',
    steps:[...(useD?[]:[['Find the diameter of a circle.',`2 × ${r} = ${d} cm`] as [string,string]]),['Find how many circles fit along the length. Use whole circles only.',`${A} ÷ ${d} = ${a} remainder ${A-a*d}, so ${a}`],['Find how many fit along the width.',`${B} ÷ ${d} = ${b} remainder ${B-b*d}, so ${b}`],['Multiply the number in a row by the number of rows.',`${a} × ${b} = ${a*b}`]],
    slips:[{value:Math.round(A*B/(d*d)),slip:'the area of the card was divided by the area of a square',say:'Pieces that are left over at the edge cannot make a circle. Count whole circles along each side, then multiply.'},{value:Math.floor(A/r)*Math.floor(B/r),slip:'the radius was used as the diameter',say:'Each circle takes up its whole diameter, which is twice the radius.'}]});
  }},
 {id:'p6-v4-fraction-of-measure',family:'measurement:F024',from:[80838],title:'A fraction of a measure, in a smaller unit',objective:'Find a fraction of a length, mass or volume and give it in a smaller unit.',skillIds:['P3.S.MEASURE.03','P4.S.FRAC.03'],
  make:m=>{
   const [big,small,f]=m.r.pick([['ℓ','ml',1000],['kg','g',1000],['km','m',1000],['m','cm',100]] as [string,string,number][]);
   const x=m.until(()=>{const b=m.r.pick([3,4,5,6,8]),a=m.r.int(1,b-1),X=m.r.int(2,20);return {a,b,X};},z=>gcd(z.a,z.b)===1&&(z.X*z.a*f)%z.b===0&&z.X*z.a/z.b*f<=20000);
   const {a,b,X}=x,ans=X*a*f/b;
   return m.ask({ask:`Express ${a}/${b} of ${X} ${big} in ${small}.`,answer:ans,unit:small,
    clue:'Find the fraction of the amount first, or change to the smaller unit first. Both give the same answer.',start:`Change ${X} ${big} to ${small} first.`,
    steps:[['Change to the smaller unit.',`${X} × ${num(f)} = ${num(X*f)} ${small}`],['Divide into equal parts, then take the parts needed.',`${num(X*f)} ÷ ${b} × ${a} = ${num(ans)} ${small}`]],
    slips:[{value:X*a/b,slip:'the answer was left in the big unit',say:`The answer must be in ${small}. Multiply by ${num(f)}.`},{value:X*f/b,slip:`only 1/${b} was taken`,say:`Find ${a} of the ${b} equal parts, not just one.`}]});
  }},
 {id:'p6-v4-total-and-difference',family:'measurement:F004',from:[3362],title:'How much longer is one piece than the other',objective:'Subtract twice the smaller part from the total to find how much the larger part exceeds the smaller one.',skillIds:['P3.S.MEASURE.03','P5.S.WN.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const T=m.r.int(250,900),s=m.r.int(60,Math.floor(T/2)-20),d=T-2*s;
    return m.ask({ask:'How much longer is the longer piece than the shorter piece? Give your answer in centimetres.',answer:d,unit:'cm',context:[`A rope ${mix(T,100,'m','cm')} long is cut into two pieces. The shorter piece is ${mix(s,100,'m','cm')} long.`],
     clue:'Change to one unit. Then find how much longer the longer piece is.',start:`Write ${mix(T,100,'m','cm')} in centimetres.`,
     steps:[['Change the total to centimetres.',`${mix(T,100,'m','cm')} = ${T} cm`],['Find the length of the longer piece.',`${T} − ${s} = ${T-s} cm`],['Find how much longer it is.',`${T-s} − ${s} = ${d} cm`]],
     slips:[{value:T-s,slip:'the length of the longer piece was given',say:'That is the length of the longer piece. Subtract the shorter piece from it.'},{value:T-s-s/100,slip:'the lengths were not in the same unit',say:'Change the total to cm first.'}]});
   }
   if(v===1){
    const T=m.r.int(30,90)*100+m.r.int(0,19)*50,s=m.r.int(8,Math.floor(T/200)-2)*50*1,d=T-2*s;
    return m.ask({ask:'How much heavier is the heavier bag than the lighter bag? Give your answer in grams.',answer:d,unit:'g',context:[`Two bags of rice have a total mass of ${mix(T,1000,'kg','g')}. The lighter bag has a mass of ${mix(s,1000,'kg','g')}.`],
     clue:'Change to one unit. Then find the mass of the heavier bag and compare.',start:`Write ${mix(T,1000,'kg','g')} in grams.`,
     steps:[['Change the total to grams.',`${mix(T,1000,'kg','g')} = ${num(T)} g`],['Find the mass of the heavier bag.',`${num(T)} − ${num(s)} = ${num(T-s)} g`],['Find how much heavier it is.',`${num(T-s)} − ${num(s)} = ${num(d)} g`]],
     slips:[{value:T-s,slip:'the mass of the heavier bag was given',say:'That is the mass of the heavier bag. Subtract the lighter bag from it.'}]});
   }
   const T=m.r.int(20,60)/10,sMl=m.r.int(3,Math.floor(T*1000/2/50)-3)*50,d=Math.round(T*1000-2*sMl);
   return m.ask({ask:'How much more juice is in the bigger jug than in the smaller jug? Give your answer in millilitres.',answer:d,unit:'ml',context:[`${plain(T)} ℓ of juice is poured into two jugs. The smaller jug has ${num(sMl)} ml of juice.`],
    clue:'Change to one unit. Then find the amount in the bigger jug and compare.',start:`Write ${plain(T)} ℓ in millilitres.`,
    steps:[['Change the total to millilitres.',`${plain(T)} ℓ = ${num(T*1000)} ml`],['Find the amount in the bigger jug.',`${num(T*1000)} − ${num(sMl)} = ${num(T*1000-sMl)} ml`],['Find how much more it is.',`${num(T*1000-sMl)} − ${num(sMl)} = ${num(d)} ml`]],
    slips:[{value:T*1000-sMl,slip:'the amount in the bigger jug was given',say:'That is the amount in the bigger jug. Subtract the smaller jug from it.'}]});
  }},
 {id:'p6-v4-overlapping-strips',family:'measurement:F014',from:[25496],title:'Equal strips joined with overlaps',objective:'Add the overlaps back to the total length and divide by the number of equal strips.',skillIds:['P3.S.MEASURE.03','P5.S.WN.02'],
  make:m=>{
   const n=m.r.pick([2,2,3]),a=m.r.int(40,150),o=m.r.int(5,20),total=n*a-(n-1)*o,step=a-o,hh=Math.max(6,Math.round(a/8)),gap=Math.round(hh/2);
   const items:FigureItem[]=[];
   for(let i=0;i<n;i++){const y=(n-1-i)*(hh+gap);items.push({k:'poly',p:rect(i*step,y,a,hh),fill:i%2?'b':'a'});}
   const top=(n-1)*(hh+gap)+hh;
   items.push({k:'line',p:[[step,0],[step,top]],dash:true,thin:true},{k:'line',p:[[a,0],[a,top]],dash:true,thin:true},
    {k:'side',a:[0,top],b:[total,top],t:`${plain(total/100)} m`,bar:true},{k:'side',a:[step,0],b:[a,0],t:`${o} cm`,flip:true});
   const word=m.r.pick(['poles','pieces of tape','planks']);
   const part=word==='pieces of tape'?'piece of tape':word.slice(0,-1);
   return m.ask({ask:`What is the length of each ${part}? Give your answer in centimetres.`,answer:a,unit:'cm',
    context:[`${n===2?'Two':'Three'} identical ${word} are joined end to end in a line, as shown in the figure. ${n===2?`The overlap is ${o} cm long.`:`Each overlap is ${o} cm long, and all the overlaps are the same.`}`],
    picture:figure(`${n===2?'Two':'Three'} identical ${word} in a line, ${n===2?`overlapping by ${o} cm`:`each overlapping the next by ${o} cm`}. The whole line is ${plain(total/100)} m long.`,items),
    clue:'The overlaps are counted twice if the lengths are added. Add them back to the length of the line first.',start:`Change ${plain(total/100)} m to centimetres.`,
    steps:[['Change the length of the whole line to centimetres.',`${plain(total/100)} m = ${total} cm`],[n===2?'The overlap is part of both. Add it to the total.':`There are ${n-1} overlaps. Add them back to the total.`,n===2?`${total} + ${o} = ${total+o} cm`:`${total} + ${n-1} × ${o} = ${total+(n-1)*o} cm`],['Divide equally.',`${total+(n-1)*o} ÷ ${n} = ${a} cm`]],
    slips:[{value:total/n,slip:'the overlaps were ignored',say:'The overlaps are in the line only once but belong to both pieces. Add them back before dividing.'},{value:(total-(n-1)*o)/n,slip:'the overlaps were taken away',say:'Add the overlaps to the total length, do not take them away.'}]});
  }},
 {id:'p6-v4-wheel-marks',family:'measurement:F017',from:[34763],title:'Circumference from marks left by a wheel',objective:'Use the distance between matching points of marks left on the ground as the circumference of the wheel.',skillIds:['P6.S.CIRCLE.01'],
  make:m=>{
   const v=m.variant(3),m0=m.r.int(10,30),g=m.r.int(20,70),C=v===2?22*m.r.int(2,5):m0+g;
   const mark=v===2?m.r.int(15,20):m0,gap=C-mark,count=4,mh=Math.round(C/10);
   const items:FigureItem[]=[{k:'line',p:[[-10,0],[count*C+mark+10,0]]},...Array.from({length:count},(_,i)=>({k:'poly' as const,p:rect(i*C,0,mark,mh),fill:'shade' as const}))];
   const story='A patch of paint on the rim of a wheel leaves a mark on the ground each time the patch touches it, as the wheel rolls in a straight line.';
   if(v===1)items.push({k:'side',a:[0,mh+4],b:[3*C,mh+4],t:`${3*C} cm`,bar:true});
   else{items.push({k:'side',a:[0,mh],b:[mark,mh],t:`${mark} cm`},{k:'side',a:[mark,0],b:[C,0],t:`${gap} cm`,flip:true,bar:true});}
   const pic=figure(v===1?`Four paint marks on the ground. The distance from the start of the first mark to the start of the fourth mark is ${3*C} cm.`:`Paint marks on the ground. Each mark is ${mark} cm long and the gap between two marks is ${gap} cm.`,items);
   if(v===0||v===2){
    const dia=v===2?7*C/22:C;
    return m.ask({ask:v===2?'What is the diameter of the wheel? Take π = 22/7.':'What is the circumference of the wheel?',answer:v===2?dia:C,unit:'cm',context:[story,'The marks are all the same.'],picture:pic,
     clue:'Between the start of one mark and the start of the next, the wheel makes exactly one full turn.',start:`Add the length of a mark and the gap: ${mark} + ${gap}.`,
     steps:[['Find the distance from the start of one mark to the start of the next.',`${mark} + ${gap} = ${C} cm`],['This is the distance the wheel moves in one full turn, so it is the circumference.',`circumference = ${C} cm`],...(v===2?[['The circumference is π × diameter. Divide to find the diameter.',`${C} ÷ 22/7 = ${C} × 7/22 = ${dia} cm`] as [string,string]]:[])],
     slips:[{value:mark,slip:'the length of a mark was given',say:'That is the length of the paint on the rim. One turn also includes the gap.'},{value:gap,slip:'the gap was given',say:'One turn also includes the paint mark. Add them.'},...(v===2?[{value:C,slip:'the circumference was given',say:'That is the circumference. Divide it by π to find the diameter.'}]:[])]});
   }
   return m.ask({ask:'What is the circumference of the wheel?',answer:C,unit:'cm',context:[story,'The marks are all the same.'],picture:pic,
    clue:'From the start of the first mark to the start of the fourth mark, the wheel makes full turns. Count the turns.',start:'Count how many full turns the wheel made between the start of the first mark and the start of the fourth mark.',
    steps:[['Between the first mark and the fourth mark there are 3 gaps, so the wheel made 3 full turns.','4 − 1 = 3'],['Divide the distance by the number of turns.',`${3*C} ÷ 3 = ${C} cm`]],
    slips:[{value:3*C/4,slip:'the distance was divided by 4',say:'There are 4 marks but only 3 turns between the first and the fourth.'},{value:3*C,slip:'the distance was given',say:'That is 3 full turns. Divide it to find one.'}]});
  }},
 {id:'p6-v4-measure-left',family:'measurement:F026',from:[85361],title:'The amount left after some is removed',objective:'Change both measures to the same unit, then subtract.',skillIds:['P3.S.MEASURE.03','P5.S.DEC.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const a=m.r.int(1,9),b=m.r.int(1,99),T=a*100+b,rem=m.r.int(50,Math.min(T-20,400)*10)/10,ans=T-rem;
    return m.ask({ask:'What is the length of the ribbon that is left? Give your answer in centimetres.',answer:ans,unit:'cm',context:[`A roll of ribbon is ${a} m ${b} cm long. ${m.r.pick(NAMES)} cuts off ${plain(rem)} cm.`],
     clue:'Change the length of the roll to centimetres first, then subtract.',start:`${a} m ${b} cm = ${T} cm.`,steps:[['Change the length of the roll to centimetres.',`${a} m ${b} cm = ${T} cm`],['Take away the piece that was cut off.',`${T} − ${plain(rem)} = ${plain(ans)} cm`]],
     slips:[{value:a*100-rem,slip:'the centimetres of the roll were left out',say:'The roll is metres and centimetres long. Change all of it to centimetres.'}]});
   }
   if(v===1){
    const a=m.r.int(1,6),b=m.r.int(1,19)*50,T=a*1000+b,remG=m.r.int(4,Math.floor(T/50)-4)*25,ans=T-remG;
    return m.ask({ask:'What is the mass of flour that is left? Give your answer in grams.',answer:ans,unit:'g',context:[`A bag of flour has a mass of ${a} kg ${b} g. A baker uses ${plain(remG/1000)} kg of the flour.`],
     clue:'Change both amounts to grams before subtracting.',start:'Change the mass used to grams first.',steps:[['Change the mass of the bag to grams.',`${a} kg ${b} g = ${num(T)} g`],['Change the mass used to grams.',`${plain(remG/1000)} kg = ${num(remG)} g`],['Subtract.',`${num(T)} − ${num(remG)} = ${num(ans)} g`]],
     slips:[{value:T-remG/1000,slip:'the mass used was left in kilograms',say:'Change it to grams first.'}]});
   }
   const a=m.r.int(2,8),b=m.r.int(1,19)*50,T=a*1000+b,remMl=m.r.int(2,Math.floor(T/250)-1)*250,remL=remMl/1000,ans=T-remMl;
   return m.ask({ask:'How much water is left in the tank? Give your answer in millilitres.',answer:ans,unit:'ml',context:[`A tank has ${a} ℓ ${b} ml of water. ${plain(remL)} ℓ of water is taken out.`],
    clue:'Change both amounts to millilitres before subtracting.',start:'Change both amounts to millilitres first.',steps:[['Change the amount in the tank to millilitres.',`${a} ℓ ${b} ml = ${num(T)} ml`],['Change the amount taken out to millilitres.',`${plain(remL)} ℓ = ${num(remL*1000)} ml`],['Subtract.',`${num(T)} − ${num(remL*1000)} = ${num(ans)} ml`]],
    slips:[{value:T-remL,slip:'the amount taken out was left in litres',say:'Change it to millilitres first.'}]});
  }},
 {id:'p6-v4-faulty-scale',family:'measurement:F027',from:[86200],title:'A scale that is wrong by the same amount each time',objective:'Use two readings to find the mass of one item, then work back to the amount by which the scale is wrong.',skillIds:['P5.S.DEC.02','P5.S.WN.02'],
  make:m=>{
   const x=m.until(()=>{const r=m.r.pick([0.2,0.25,0.4,0.5,0.6,0.8]),B=m.r.int(4,15)*100,n=m.r.int(10,24),k=m.r.int(4,n-3),e=m.r.int(2,18)*50;return {r,B,n,k,e,b:r*B};},z=>Number.isInteger(z.b)&&z.b>=100&&z.b<=1000);
   const {r,B,n,k,e,b}=x,R1=e+B+n*b,R2=R1-k*b,kg=(g:number)=>plain(g/1000);
   return m.ask({ask:'What does the scale show when nothing is on it?',answer:e/1000,unit:'kg',
    context:[`A faulty scale shows a reading even when nothing is on it, and it is always wrong by the same amount. A box with ${n} identical books in it showed ${kg(R1)} kg on this scale.`,`Then ${k} books were taken out of the box. The scale now showed ${kg(R2)} kg.`,`The actual mass of one book is ${plain(r)} times the actual mass of the empty box.`],
    clue:'The scale is wrong by the same amount each time, so the difference between two readings is the true mass of the books taken out.',start:`The readings dropped from ${kg(R1)} kg to ${kg(R2)} kg when ${k} books were removed.`,
    steps:[['Find the drop in the reading. It is the true mass of the books taken out.',`${kg(R1)} − ${kg(R2)} = ${kg(k*b)} kg`],['Find the mass of one book.',`${kg(k*b)} ÷ ${k} = ${kg(b)} kg`],['Find the mass of the empty box.',`${kg(b)} ÷ ${plain(r)} = ${kg(B)} kg`],['Find the true mass of the box and all the books.',`${kg(B)} + ${n} × ${kg(b)} = ${kg(B+n*b)} kg`],['The rest of the first reading is the error of the scale.',`${kg(R1)} − ${kg(B+n*b)} = ${kg(e)} kg`]],
    slips:[{value:(R1-B-n*b+B)/1000,slip:'the mass of the box was not taken away',say:'The reading includes the true mass of the box and the books. Take both away.'},{value:b/1000,slip:'the mass of one book was given',say:'That is the mass of one book. Find the reading when nothing is on the scale.'}]});
  }},
];
export default define(6,PATTERNS);
