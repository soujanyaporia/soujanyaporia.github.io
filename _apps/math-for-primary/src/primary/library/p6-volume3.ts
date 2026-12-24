import {define,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {num,plain,two} from '../core/kit';

/** Cubes and cuboids from areas and edges, scales, containers, and equal steps and gaps. */
const V3=['P6.S.VOL.01','P6.S.VOL.02'];

/** A beaker with a scale on its right side and water up to `level`. */
function beaker(max:number,major:number,parts:number,level:number,unit:string):FigureItem[]{
 const H=100,W=40,y=(v:number)=>v/max*H,step=major/parts,items:FigureItem[]=[{k:'poly',p:rect(0,0,W,y(level)),fill:'c'},{k:'line',p:[[0,H+5],[0,0],[W,0],[W,H+5]]}];
 for(let i=0;i<=Math.round(max/step);i++){
  const v=i*step,maj=i%parts===0;
  items.push({k:'line',p:[[W,y(v)],[W+(maj?9:5),y(v)]],thin:true});
  if(maj){const t=plain(v);items.push({k:'text',at:[W+9,y(v)],t,dx:10+t.length*3});}
 }
 items.push({k:'text',at:[W+9,H+9],t:unit,dx:10});
 return items;
}
/** A capacity written in the largest unit that keeps it a whole number. */
const capacity=(cm3:number)=>cm3%1000===0?`${num(cm3/1000)} ℓ`:`${num(cm3)} ml`;

const PATTERNS:Pattern[]=[
 {id:'p6-v3-cube-from-areas',family:'volume:F003',from:[59369,83563],title:'Volume of a cube from its face areas',objective:'Use the area of one face, or of all six faces, to find the edge of a cube and then its volume.',skillIds:['P6.S.VOL.01','P6.S.VOL.03'],
  make:m=>{
   const s=m.r.int(2,20),v=m.variant(2),face=s*s,total=6*face,vol=s**3;
   if(v===0)return m.ask({ask:'What is the volume of the cube?',answer:vol,unit:'cm³',context:[`The total area of the 6 faces of a cube is ${num(total)} cm².`],
    clue:'The 6 faces of a cube are all the same size. Find one face, then the edge.',start:`Share ${num(total)} cm² equally among the 6 faces.`,
    steps:[['Find the area of one face.',`${num(total)} ÷ 6 = ${face} cm²`],['Find the edge. It is the number that gives the face area when multiplied by itself.',`${s} × ${s} = ${face}, so the edge is ${s} cm`],['Find the volume.',`${s} × ${s} × ${s} = ${vol} cm³`]],
    slips:[{value:face,slip:'the area of one face was given',say:'That is the area of one face. Find the edge, then the volume.'},{value:s,slip:'the edge was given',say:'That is the length of one edge. Multiply it by itself two more times.'}]});
   return m.ask({ask:'What is the volume of the cube?',answer:vol,unit:'cm³',context:[`One face of a cube has an area of ${face} cm².`],
    clue:'Each face is a square. Its side is the edge of the cube.',start:`Think of a number that gives ${face} when it is multiplied by itself.`,
    steps:[['Find the edge of the cube.',`${s} × ${s} = ${face}, so the edge is ${s} cm`],['Find the volume.',`${s} × ${s} × ${s} = ${vol} cm³`]],
    slips:[{value:s,slip:'the edge was given',say:'That is the length of one edge. Multiply it by itself two more times.'},{value:face*3,slip:'the face area was multiplied by 3',say:'Volume is the edge multiplied three times, not the face area multiplied by 3.'}]});
  }},
 {id:'p6-v3-cube-from-edges',family:'volume:F004',from:[85066,103246],title:'Volume of a cube from the length of its edges',objective:'Find the edge of a cube from the total length of its edges, or from the perimeter of its net, and then find the volume.',skillIds:['P6.S.VOL.01','P6.S.VOL.03'],
  make:m=>{
   const s=m.r.int(2,20),v=m.variant(2),vol=s**3;
   if(v===0){
    const total=12*s;
    return m.ask({ask:'What is the volume of the cube?',answer:vol,unit:'cm³',context:[`A cube has edges that add up to ${total} cm in length.`],
     clue:'A cube has 12 edges and they are all the same length.',start:`Share ${total} cm equally among the 12 edges.`,
     steps:[['Find the length of one edge.',`${total} ÷ 12 = ${s} cm`],['Find the volume.',`${s} × ${s} × ${s} = ${vol} cm³`]],
     slips:[{value:total/6,slip:'the total was divided by 6',say:'A cube has 12 edges, not 6. Divide by 12.'},{value:s,slip:'the edge was given',say:'That is the length of one edge. Find the volume.'}]});
   }
   const P=14*s,sq:[number,number][]=[[0,0],[0,1],[0,2],[0,3],[-1,2],[1,2]];
   return m.ask({ask:'What is the volume of the cube?',answer:vol,unit:'cm³',context:[`The figure shows a net of a cube. The net is made of 6 equal squares. Its perimeter is ${P} cm.`],
    picture:figure('A net of a cube made of 6 equal squares: a column of four squares with one more square on each side of the third square.',sq.map(([x,y])=>({k:'poly' as const,p:rect(x*s,y*s,s,s),fill:'a' as const}))),
    clue:'Count how many square edges there are around the outside of the net.',start:'Go round the outside of the net and count the edges of the little squares.',
    steps:[['Count the edges around the outside of the net.','There are 14 edges, all the same length.'],['Find the length of one edge.',`${P} ÷ 14 = ${s} cm`],['Find the volume.',`${s} × ${s} × ${s} = ${vol} cm³`]],
    slips:[{value:P/12,slip:'the perimeter was divided by 12',say:'The net is flat. Count the edges around its outside: there are 14, not 12.'},{value:P/6,slip:'the perimeter was divided by 6',say:'Count the edges around the outside of the net instead of the number of squares.'}]});
  }},
 {id:'p6-v3-cube-surface-volume',family:'volume:F005',from:[103240],title:'A cube whose volume matches its surface area',objective:'Compare the volume and the total surface area of a cube to find its edge.',skillIds:['P6.S.VOL.01','P6.S.VOL.03'],
  make:m=>{
   const [how,k]=m.until(()=>m.r.pick<[string,number]>([['one third of',1/3],['half of',0.5],['the same as',1],['twice',2],['three times',3],['four times',4],['five times',5],['six times',6],['seven times',7]]),x=>x[1]!==1||m.variant(3)!==1),s=Math.round(6*k),vol=s**3,area=6*s*s,w=m.variant(3);
   const [ask,answer,unit]:[string,number,string]=w===0?['What is the volume of the cube?',vol,'cm³']:w===1?['What is the length of one edge of the cube?',s,'cm']:['What is the total surface area of the cube?',area,'cm²'];
   return m.ask({ask,answer,unit,context:[`For a cube, the number of cm³ in its volume is ${how} the number of cm² in its total surface area.`],
    clue:'Write the volume as edge × (edge × edge), and the total surface area as 6 × (edge × edge).',start:'Both use the same (edge × edge). Compare what is left.',
    steps:[['The volume is the edge times a square. The surface area is 6 times the same square.','volume = edge × (edge × edge); area = 6 × (edge × edge)'],[k===1?'They are equal, so the edge must be 6.':`The volume is ${how} the area, so the edge is ${k<1?'that fraction of 6':`${k} × 6`}.`,`edge = ${plain(s)} cm`],...(w===1?[]:[w===0?['Find the volume.',`${plain(s)} × ${plain(s)} × ${plain(s)} = ${num(vol)} cm³`] as [string,string]:['Find the total surface area.',`6 × ${plain(s)} × ${plain(s)} = ${num(area)} cm²`] as [string,string]])],
    slips:[{value:w===0?s:vol,slip:w===0?'the edge was given':'the volume was given',say:w===0?'That is the edge. Find the volume.':'That is the volume. Find what the question asks.'},{value:w===2?vol:area,slip:w===2?'the volume was given':'the total surface area was given',say:w===2?'That is the volume. Find the total surface area.':'That is the total surface area. Find what the question asks.'}]});
  }},
 {id:'p6-v3-read-beaker',family:'volume:F029',from:[92963,72234],title:'Read the water in a beaker',objective:'Work out what each small mark on a beaker stands for, then read the volume or use it to find a base area.',skillIds:['P3.S.MEASURE.01','P3.S.MEASURE.03','P6.S.VOL.02'],
  make:m=>{
   const v=m.variant(3);
   if(v===2){
    const parts=m.r.pick([4,5]),small=1/parts,max=3,k=m.until(()=>m.r.int(1,3*parts-1),x=>x%parts!==0),level=k*small,ml=Math.round(level*1000);
    return m.ask({ask:'How much water is in the beaker? Give your answer in millilitres.',answer:ml,unit:'ml',context:['The beaker has a scale in litres.'],
     picture:figure(`A beaker with a scale in litres, numbered 0, 1, 2 and 3. There are ${parts} equal spaces between each pair of numbers. The water reaches a small mark.`,beaker(max,1,parts,level,'ℓ')),
     clue:'Find what one small space is worth. Then count on from the last number.',start:`There are ${parts} equal spaces between 0 and 1, so one space is 1 ℓ ÷ ${parts}.`,
     steps:[['Find the value of one small space.',`1 ℓ ÷ ${parts} = ${plain(small)} ℓ`],['Read the water level.',`${plain(level)} ℓ`],['Change litres to millilitres.',`${plain(level)} × 1000 = ${ml} ml`]],
     slips:[{value:Math.floor(level)*1000+k%parts*100,slip:'each space was read as 0.1 ℓ',say:`Each space is not 0.1 ℓ. There are ${parts} spaces in 1 ℓ.`},{value:level,slip:'the answer was left in litres',say:'The question asks for millilitres. Multiply by 1000.'}]});
   }
   const [max,major,parts]=m.r.pick<[number,number,number]>([[400,100,4],[500,100,5],[600,200,4],[500,100,4]]),small=major/parts;
   if(v===0){
    const k=m.until(()=>m.r.int(1,max/small-1),x=>x%parts!==0),level=k*small;
    return m.ask({ask:'What is the volume of water in the beaker?',answer:level,unit:'ml',
     picture:figure(`A beaker with a scale in millilitres from 0 to ${max}, numbered every ${major} ml. There are ${parts} equal spaces between each pair of numbers. The water reaches a small mark.`,beaker(max,major,parts,level,'ml')),
     clue:'Find what one small space is worth. Then count on from the last number.',start:`There are ${parts} equal spaces between 0 and ${major}, so one space is ${major} ÷ ${parts}.`,
     steps:[['Find the value of one small space.',`${major} ÷ ${parts} = ${plain(small)} ml`],['Count on from the last number.',`${Math.floor(level/major)*major} + ${k%parts} × ${plain(small)} = ${level} ml`]],
     slips:[{value:Math.floor(level/major)*major+k%parts*10,slip:'each small space was read as 10 ml',say:`Each space is not 10 ml. Divide ${major} by the number of spaces.`},{value:Math.floor(level/major)*major,slip:'only the last number was read',say:'The water is above the last number. Count the small spaces too.'}]});
   }
   const {A,h,level}=m.until(()=>{const a=m.r.int(8,80),hh=m.r.pick([4,5,8,10,12,15,20,25]);return {A:a,h:hh,level:a*hh};},x=>x.level%small===0&&x.level%major!==0&&x.level<max);
   return m.ask({ask:'What is the base area of the container?',answer:A,unit:'cm²',context:['The beaker shows the water Jia Hui had at first. She poured all of it into an empty container in the shape of a cuboid.',`The water just filled the container to the brim. The container is ${h} cm high. (1 ml = 1 cm³)`],
    picture:figure(`A beaker with a scale in millilitres from 0 to ${max}, numbered every ${major} ml. There are ${parts} equal spaces between each pair of numbers. The water reaches a small mark.`,beaker(max,major,parts,level,'ml')),
    clue:'Read the volume of water first. Volume = base area × height.',start:`One small space is ${major} ÷ ${parts} ml. Read the water level, then use the height ${h} cm.`,
    steps:[['Find the value of one small space.',`${major} ÷ ${parts} = ${plain(small)} ml`],['Read the volume of water. It is also the volume of the container.',`${level} ml = ${level} cm³`],['Find the base area.',`${level} ÷ ${h} = ${A} cm²`]],
    slips:[{value:level,slip:'the volume was given',say:'That is the volume. Divide it by the height to get the base area.'},{value:level*h,slip:'the volume was multiplied by the height',say:'Volume = base area × height, so divide the volume by the height.'}]});
  }},
 {id:'p6-v3-baseline-increments',family:'measurement:F015',from:[21114,28737],title:'Smallest amount when others are a set amount bigger',objective:'Take away the extra amounts from a total, then share the rest equally to find the smallest size.',skillIds:['P6.S.ALG.01','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const [who]=two(m.r),s=50*m.r.int(3,14),d=50*m.r.int(1,8),a=m.r.int(2,6),b=m.r.int(2,6),left=50*m.r.int(2,10),T=a*(s+d)+b*s+left;
    return m.ask({ask:'How much juice does each small bottle hold?',answer:s,unit:'ml',context:[`${who} had ${num(T)} ml of juice.`,`${who} filled ${a} large bottles and ${b} small bottles with it.`,`Each large bottle holds ${d} ml more than each small bottle.`,`${num(left)} ml of juice was left over.`],
     clue:'Take away the juice that is left over and the extra juice in the large bottles. What remains fills every bottle as if it were small.',start:`First find the juice that was poured: ${num(T)} − ${num(left)}.`,
     steps:[['Find the juice that was poured into bottles.',`${num(T)} − ${num(left)} = ${num(T-left)} ml`],['Take away the extra in the large bottles.',`${a} × ${d} = ${a*d} ml; ${num(T-left)} − ${a*d} = ${num(T-left-a*d)} ml`],['Share it among all the bottles as if all were small.',`${num(T-left-a*d)} ÷ ${a+b} = ${s} ml`]],
     slips:[{value:(T-left)/(a+b),slip:'the extra in the large bottles was not taken away',say:'Each large bottle holds extra juice. Take that away before sharing.'},{value:(T-a*d)/(a+b),slip:'the juice left over was not taken away',say:'Some juice was not poured into any bottle. Take that away first.'}]});
   }
   const n=m.r.int(3,6),d=m.r.int(2,9),s=m.r.int(5,30),total=n*s+d*n*(n-1)/2,thing=m.r.pick(['ribbon','plank','rope','pipe']);
   return m.ask({ask:'What is the length of the shortest piece? Give your answer in cm.',answer:s,unit:'cm',context:[`A ${thing} ${plain(total/100)} m long is cut into ${n} pieces with no part left over.`,`Each piece is ${d} cm longer than the one before it.`],
    clue:'Take away the extra lengths. Then every piece would be as short as the shortest one.',start:`Change ${plain(total/100)} m to cm first. Then find how much longer each of the other pieces is than the shortest.`,
    steps:[['Change the length to centimetres.',`${plain(total/100)} m = ${total} cm`],['Find the extra length in all the longer pieces together.',`${Array.from({length:n-1},(_,i)=>(i+1)*d).join(' + ')} = ${d*n*(n-1)/2} cm`],['Take it away and share the rest equally.',`(${total} − ${d*n*(n-1)/2}) ÷ ${n} = ${s} cm`]],
    slips:[{value:total/n,slip:'the total was shared equally',say:'The pieces are not equal. Take away the extra lengths first.'},{value:(total-d*n)/n,slip:'each piece was thought to be 1 step longer',say:`The pieces are 0, ${d}, ${2*d} … cm longer than the shortest, so add all those extras.`}]});
  }},
 {id:'p6-v3-shortfall-excess',family:'measurement:F021',from:[21114],title:'How much more does a bigger container hold',objective:'Use the amount short for one container and the amount left over for another to find the difference in size, and then the total.',skillIds:['P6.S.ALG.01','P3.S.MEASURE.03'],
  make:m=>{
   const [who]=two(m.r),[thing]=m.r.pick([['rice'],['sugar'],['flour']]),S=50*m.r.int(4,18),p=50*m.r.int(1,5),q=50*m.r.int(1,6),a=m.r.int(2,5),b=m.r.int(2,5),d=p+q,X=a*(S+d)+b*S,total=X+S+q;
   return m.pair({ask:'(a) How many more grams does each large box hold than each small box? (b) How many kilograms of '+thing+' were in the bag at first?',
    context:[`${who} had a bag of ${thing}. ${who} filled ${a} large boxes and ${b} small boxes. Together they held ${num(X)} g of ${thing}.`,`${who} could not fill another large box with the ${thing} left in the bag. It was ${p} g too little.`,`So ${who} filled another small box instead, and ${q} g of ${thing} was still left in the bag.`],
    clue:'The same amount of food was left in both cases. Compare what a large box needs with what a small box needs.',start:`The large box needed ${p} g more. The small box was filled and ${q} g was still left.`,
    steps:[['The left-over amount is the same each time. It is short of a large box by the first amount and above a small box by the second.',`${p} + ${q} = ${d} g more in a large box`],['Take away the extra in the large boxes.',`${num(X)} − ${a} × ${d} = ${num(X-a*d)} g`],['Share it among all the boxes as if all were small.',`${num(X-a*d)} ÷ ${a+b} = ${S} g`],['Add the small box that was filled and the left-over amount to the first total.',`${num(X)} + ${S} + ${q} = ${num(total)} g = ${plain(total/1000)} kg`]]},[d,total/1000],['(a) More grams','(b) Kilograms at first'],true);
  }},
 {id:'p6-v3-bottle-upside-down',family:'volume:F023',from:[3372],title:'A bottle turned upside down',objective:'Use the water depth and the empty gap in a bottle to find its base area, its capacity or the water in it.',skillIds:V3,
  make:m=>{
   const v=m.variant(2),A=m.r.int(12,60)*(v?5:4),h=m.r.int(8,20),g=m.r.int(3,9);
   if(v===0){
    const V=A*h,cap=V+A*g;
    return m.pair({ask:'(a) What is the base area of the bottle? (b) What is the capacity of the bottle?',context:['A closed bottle has the same size of base all the way up.',`It holds ${num(V)} cm³ of water. When the bottle stands upright, the water is ${h} cm deep.`,`When the bottle is turned upside down, there is a gap of ${g} cm between its base and the water level.`],
     clue:'The gap shows how much of the bottle has no water. Its height is the same either way up.',start:`Water ${num(V)} cm³ fills a depth of ${h} cm. Find the base area from that.`,
     steps:[['Find the base area from the water.',`${num(V)} ÷ ${h} = ${A} cm²`],['Find the volume of the gap with no water.',`${A} × ${g} = ${A*g} cm³`],['Add it to the water to get the capacity.',`${num(V)} + ${A*g} = ${num(cap)} cm³ = ${num(cap)} ml`]]},[A,cap],['(a) Base area (cm²)','(b) Capacity (ml)']);
   }
   const cap=A*(h+g),V=A*h;
   return m.ask({ask:'How much water is in the bottle?',answer:V,unit:'ml',context:['A closed bottle has the same size of base all the way up.',`The capacity of the bottle is ${num(cap)} ml. (1 ml = 1 cm³)`,`When the bottle stands upright, the water is ${h} cm deep. When it is turned upside down, there is a gap of ${g} cm between its base and the water level.`],
    clue:'The bottle is as tall as the water plus the gap. Find the base area from the whole bottle.',start:`Height of the bottle = ${h} cm of water + ${g} cm of gap.`,
    steps:[['Find the height of the bottle.',`${h} + ${g} = ${h+g} cm`],['Find the base area.',`${num(cap)} ÷ ${h+g} = ${A} cm²`],['Find the volume of water.',`${A} × ${h} = ${num(V)} cm³ = ${num(V)} ml`]],
    slips:[{value:A*g,slip:'the gap was found instead of the water',say:'That is the volume of the gap with no water. Use the depth of the water.'},{value:cap/(h+g),slip:'the base area was given',say:'That is the base area. Multiply it by the depth of the water.'}]});
  }},
 {id:'p6-v3-cuboid-face-areas',family:'volume:F027',from:[59388],title:'A cuboid from the areas of three faces',objective:'Use the areas of three faces that meet at a corner to find the edges or the volume of a cuboid.',skillIds:V3,
  make:m=>{
   const [L,B,H]=m.until(()=>[m.r.int(2,12),m.r.int(2,12),m.r.int(2,12)],x=>new Set(x).size===3),v=m.variant(2),base=L*B,front=L*H,side=B*H;
   if(v===0)return m.ask({ask:'What is the volume of the cuboid?',answer:L*B*H,unit:'cm³',context:[`Three faces of a cuboid meet at one corner. Their areas are ${base} cm², ${front} cm² and ${side} cm².`],
    clue:'Multiply the three face areas together. Each edge then appears twice.',start:`${base} × ${front} × ${side} is the volume multiplied by itself.`,
    steps:[['Multiply the three areas. Each is two edges multiplied, so every edge is used twice.',`${num(base)} × ${num(front)} × ${num(side)} = ${num(base*front*side)}`],['This is (length × breadth × height) × (length × breadth × height). Find the number that gives it when multiplied by itself.',`${L*B*H} × ${L*B*H} = ${num(base*front*side)}`],['That number is the volume.',`${L*B*H} cm³`]],
    slips:[{value:base*front*side,slip:'the three areas were multiplied only',say:'That is the volume multiplied by itself. Find the number that gives it when multiplied by itself.'},{value:base+front+side,slip:'the areas were added',say:'Adding areas does not give a volume. Think of what the product of the three areas means.'}]});
   return m.ask({ask:'Find the length, the breadth and the height of the cuboid.',answer:JSON.stringify([String(L),String(B),String(H)]),
    context:[`The base of a cuboid (length × breadth) has an area of ${base} cm².`,`The front face (length × height) has an area of ${front} cm².`,`The side face (breadth × height) has an area of ${side} cm².`,'All the edges are whole numbers of centimetres.'],
    extra:{structuredResponse:{kind:'number-fields',fields:[{label:'Length (cm)'},{label:'Breadth (cm)'},{label:'Height (cm)'}]}},
    clue:'Each area is two edges multiplied. Try whole numbers that multiply to give the base area first.',start:`List pairs of numbers that multiply to ${base}, then test which pair fits the other two areas.`,
    steps:[['Try the pairs that make the base area. The length must also fit the front face, and the breadth the side face.',`${L} × ${B} = ${base}`],['Check the front face.',`${L} × ${H} = ${front}`],['Check the side face.',`${B} × ${H} = ${side}`]]});
  }},
 {id:'p6-v3-equal-steps',family:'measurement:F011',from:[12163,100291],title:'Equal steps and stacked layers',objective:'Use the number of equal steps or layers to find the size of one, or the volume of a staircase solid.',skillIds:['P5.S.VOL.03','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const n=m.r.int(4,9),r=m.r.int(12,19),H=n*r,pts:Pt[]=[[0,0],[n*r,0]];
    for(let i=n;i>=1;i--)pts.push([i*r,i*r],[(i-1)*r,i*r]);
    return m.ask({ask:'What is the height of each step? Give your answer in cm.',answer:r,unit:'cm',context:[`A staircase has ${n} steps. All the steps have the same height.`,`The top step is ${plain(H/100)} m above the floor.`],
     picture:figure(`The side view of a staircase with ${n} equal steps going up to the right. The top is ${plain(H/100)} m above the floor.`,[{k:'poly',p:pts,fill:'a'},{k:'side',a:[0,0],b:[0,H],t:`${plain(H/100)} m`,bar:true}]),
     clue:'Every step is the same height, so share the total height equally. Change metres to centimetres first.',start:`${plain(H/100)} m = ${H} cm. Share it among ${n} steps.`,
     steps:[['Change the height to centimetres.',`${plain(H/100)} m = ${H} cm`],['Share it equally among the steps.',`${H} ÷ ${n} = ${r} cm`]],
     slips:[{value:H/100/n,slip:'the answer was left in metres',say:'The question asks for centimetres. Change metres to centimetres first.'},{value:H/(n+1),slip:'the floor was counted as a step',say:`There are ${n} steps, so divide by ${n}.`}]});
   }
   if(v===1){
    const n=m.r.int(5,12),t=m.r.int(8,25),H=n*t/10,[thing]=m.r.pick([['book'],['tile'],['plank']]);
    return m.ask({ask:`How thick is one ${thing}? Give your answer in mm.`,answer:t,unit:'mm',context:[`${n} identical ${thing}s are piled up. The pile is ${plain(H)} cm high.`],
     picture:figure(`A pile of ${n} identical flat ${thing}s. The whole pile is ${plain(H)} cm high.`,[...Array.from({length:n},(_,i)=>({k:'poly' as const,p:rect(0,i*t,60,t),fill:i%2?'a' as const:'b' as const})),{k:'side',a:[60,0],b:[60,n*t],t:`${plain(H)} cm`,bar:true}]),
     clue:'All the things are the same thickness, so share the height of the pile equally. 1 cm = 10 mm.',start:`${plain(H)} cm = ${H*10} mm. Share it among ${n}.`,
     steps:[['Change the height to millimetres.',`${plain(H)} cm = ${H*10} mm`],['Share it equally.',`${H*10} ÷ ${n} = ${t} mm`]],
     slips:[{value:H/n,slip:'the answer was left in centimetres',say:'The question asks for millimetres. 1 cm = 10 mm.'},{value:H*10/(n+1),slip:'one too many was used to divide',say:`There are ${n} of them in the pile, so divide by ${n}.`}]});
   }
   const k=m.r.int(3,5),r=m.r.int(4,12),u=m.r.int(5,12),d=m.r.int(5,20),area=r*u*k*(k+1)/2,vol=area*d,pts:Pt[]=[[0,0],[k*u,0]];
   for(let i=k;i>=1;i--)pts.push([i*u,i*r],[(i-1)*u,i*r]);
   return m.ask({ask:'What is the volume of the solid?',answer:vol,unit:'cm³',context:[`A solid is shaped like a staircase with ${k} steps. Its front is shown in the figure.`,`Each step is ${r} cm higher than the one before it and ${u} cm wide. The solid is ${d} cm from front to back.`],
    picture:figure(`The front of a solid shaped like a staircase of ${k} steps rising to the right. Each step is ${u} cm wide and ${r} cm higher than the last.`,[{k:'poly',p:pts,fill:'b'},{k:'side',a:[0,0],b:[u,0],t:`${u} cm`,flip:true,bar:true},{k:'side',a:[k*u,(k-2)*r],b:[k*u,(k-1)*r],t:`${r} cm`,flip:true}]),
    clue:'Find the area of the front of the solid. Then multiply by the distance from front to back.',start:`The steps are ${r} cm, ${2*r} cm, ${3*r} cm … high and each is ${u} cm wide.`,
    steps:[['Add the heights of all the steps.',`${Array.from({length:k},(_,i)=>(i+1)*r).join(' + ')} = ${r*k*(k+1)/2} cm`],['Multiply by the width of one step to find the area of the front.',`${r*k*(k+1)/2} × ${u} = ${area} cm²`],['Multiply by the distance from front to back.',`${area} × ${d} = ${num(vol)} cm³`]],
    slips:[{value:k*r*k*u*d,slip:'the solid was treated as a full cuboid',say:'The steps leave gaps above. Add the heights of the separate steps instead.'},{value:area,slip:'the area of the front was given',say:'That is the area of the front. Multiply by the distance from front to back.'}]});
  }},
 {id:'p6-v3-equally-spaced',family:'measurement:F019',from:[46596],title:'Count things placed at equal spacing',objective:'Divide a length by the spacing, then decide whether to add or take away one for the ends.',skillIds:['P3.S.MEASURE.03','P4.S.WN.04'],
  make:m=>{
   const v=m.variant(4),d=m.r.pick([20,25,30,40,50,60]),n=m.r.int(6,24),L=n*d/100,gaps=n;
   const [thing,place]=m.r.pick([['posts','a fence'],['plants','a garden bed'],['trees','a path'],['flags','a rope']]);
   const answer=[n+1,n,n-1,n][v],where=['One is at each end.','One is at the start but none at the far end.','None is at either end.','They go all the way round and the first one meets the last.'][v];
   const line=v===3?`A round track is ${plain(L)} m long.`:`${place[0].toUpperCase()+place.slice(1)} is ${plain(L)} m long.`;
   return m.ask({ask:`How many ${thing} are there?`,answer,context:[line,`${thing[0].toUpperCase()+thing.slice(1)} are ${d} cm apart. ${where}`],
    clue:'Find how many gaps there are, then think about the ends.',start:`Change ${plain(L)} m to cm, then see how many gaps of ${d} cm fit.`,
    steps:[['Change the length to centimetres.',`${plain(L)} m = ${num(L*100)} cm`],['Find the number of gaps.',`${num(L*100)} ÷ ${d} = ${gaps}`],[v===0?'There is one more than the number of gaps.':v===1?'Each gap has one at its start, and none at the far end.':v===2?'Both ends are empty, so there is one fewer than the number of gaps.':'On a round track the first meets the last, so the number equals the number of gaps.',`${answer}`]],
    slips:[{value:gaps+(v===0?0:1),slip:v===0?'the number of gaps was given':'the ends were not thought through',say:v===0?'There is one at each end, so there is one more than the number of gaps.':'Think about whether the first and last positions are used.'},{value:Math.round(L*100),slip:'the length in cm was given',say:'Divide the length by the gap between them to count the gaps.'}]});
  }},
 {id:'p6-v3-square-prism',family:'volume:F028',from:[4829],title:'A tank with a square base',objective:'Use the capacity of a tank with a square base to find the side of the base, or the base area when the height is a multiple of the side.',skillIds:V3,
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const s=m.r.int(5,30),h=m.r.int(4,25),V=s*s*h;
    return m.ask({ask:'What is the length of one side of the base?',answer:s,unit:'cm',context:[`A tank with a square base has a capacity of ${num(V)} ml. (1 ml = 1 cm³)`,`The height of the tank is ${h} cm.`],
     clue:'Volume = base area × height. Find the base area, then think of a square.',start:`Divide ${num(V)} cm³ by the height ${h} cm to get the base area.`,
     steps:[['Find the base area.',`${num(V)} ÷ ${h} = ${s*s} cm²`],['The base is a square. Find the side: the number that gives the base area when multiplied by itself.',`${s} × ${s} = ${s*s}, so the side is ${s} cm`]],
     slips:[{value:s*s,slip:'the base area was given',say:'That is the area of the base. Find the length of one side.'},{value:(s*s)/2,slip:'the base area was halved',say:'A side of a square is not half its area. Find the number that makes the area when multiplied by itself.'}]});
   }
   const s=m.r.int(3,12),k=m.r.int(2,4),V=k*s**3,ord=['','','twice','3 times','4 times'][k];
   return m.ask({ask:'What is the area of the base of the tank?',answer:s*s,unit:'cm²',context:[`A tank has a square base. Its height is ${ord} as long as one side of its base.`,`The capacity of the tank is ${capacity(V)}. (1 ℓ = 1000 cm³, 1 ml = 1 cm³)`],
    clue:`The tank is ${k} cubes joined together, because its height is ${k} sides.`,start:`Change the capacity to cm³ and share it into ${k} equal cubes.`,
    steps:[['Change the capacity to cm³.',`${capacity(V)} = ${num(V)} cm³`],[`The tank is ${k} equal cubes. Find the volume of one cube.`,`${num(V)} ÷ ${k} = ${num(s**3)} cm³`],['Find the edge of the cube.',`${s} × ${s} × ${s} = ${num(s**3)}, so the side is ${s} cm`],['Find the area of the base.',`${s} × ${s} = ${s*s} cm²`]],
    slips:[{value:s,slip:'the side was given',say:'That is the side of the base. Find the area of the base.'},{value:s**3,slip:'the volume of one cube was given',say:'That is the volume of one cube. Find the area of its base.'}]});
  }},
 {id:'p6-v3-volume-units',family:'volume:F031',from:[76779],title:'Change between cm³, litres and millilitres',objective:'Change volumes between cubic centimetres, litres and millilitres using 1 litre = 1000 cm³.',skillIds:['P5.S.VOL.05','P6.S.VOL.02'],
  make:m=>{
   const v=m.variant(4);
   if(v===0){const x=m.until(()=>m.r.int(1,60)*250,q=>q!==1000),L=x/1000;return m.ask({ask:'How many litres of water is that?',answer:L,unit:'ℓ',context:[`A water tank holds ${num(x)} cm³ of water.`],clue:'1 litre = 1000 cm³.',start:`Divide ${num(x)} by 1000.`,steps:[['1000 cm³ make 1 litre, so divide by 1000.',`${num(x)} ÷ 1000`],['Write the answer in litres.',`${plain(L)} ℓ`]],slips:[{value:x/100,slip:'divided by 100',say:'1 litre is 1000 cm³, so divide by 1000.'},{value:x*1000,slip:'multiplied by 1000',say:'Changing a small unit to a bigger one needs dividing, not multiplying.'}]});}
   if(v===1){const L=m.r.int(3,90)*0.5,x=L*1000;return m.ask({ask:'How many cm³ of water is that?',answer:x,unit:'cm³',context:[`A fish tank holds ${plain(L)} ℓ of water.`],clue:'1 litre = 1000 cm³.',start:`Multiply ${plain(L)} by 1000.`,steps:[['1 litre is 1000 cm³, so multiply by 1000.',`${plain(L)} × 1000`],['Write the answer in cm³.',`${num(x)} cm³`]],slips:[{value:L/1000,slip:'divided by 1000',say:'Changing litres to cm³ gives a bigger number. Multiply by 1000.'},{value:L*100,slip:'multiplied by 100',say:'1 litre is 1000 cm³, so multiply by 1000.'}]});}
   if(v===2){const l=m.r.pick([20,25,40,50]),w=m.r.pick([10,20,25,30]),h=m.r.pick([12,16,20,24,30]),V=l*w*h;return m.ask({ask:'How many litres of water can the tank hold when it is full?',answer:V/1000,unit:'ℓ',context:[`A tank is ${l} cm long, ${w} cm wide and ${h} cm high.`],clue:'Find the volume in cm³ first. 1 litre = 1000 cm³.',start:`Multiply ${l} × ${w} × ${h} to find the volume in cm³.`,steps:[['Find the volume.',`${l} × ${w} × ${h} = ${num(V)} cm³`],['Change cm³ to litres.',`${num(V)} ÷ 1000 = ${plain(V/1000)} ℓ`]],slips:[{value:V,slip:'the answer was left in cm³',say:'The question asks for litres. Divide by 1000.'},{value:V/100,slip:'divided by 100',say:'1 litre is 1000 cm³, so divide by 1000.'}]});}
   const a=m.r.int(1,9),b=m.r.int(1,19)*50,x=a*1000+b;
   return m.ask({ask:'How many cm³ of milk is that?',answer:x,unit:'cm³',context:[`A jug has ${a} ℓ ${b} ml of milk in it.`],clue:'1 ℓ = 1000 ml = 1000 cm³, and 1 ml = 1 cm³.',start:`Change ${a} ℓ to ml first.`,steps:[['Change the litres to millilitres.',`${a} × 1000 = ${num(a*1000)} ml`],['Add the millilitres. 1 ml = 1 cm³.',`${num(a*1000)} + ${b} = ${num(x)} ml = ${num(x)} cm³`]],slips:[{value:a*1000,slip:'the millilitres were left out',say:`Add the ${b} ml as well.`},{value:a*100+b,slip:'1 ℓ was read as 100 ml',say:'1 ℓ = 1000 ml.'}]});
  }},
 {id:'p6-v3-stacked-tank',family:'volume:F030',from:[97858],title:'Water level in a tank made of stacked sections',objective:'Fill the sections from the bottom upwards to find how high the water reaches.',skillIds:V3,
  make:m=>{
   const d=m.r.pick([10,20,25]),w=m.until(()=>[m.r.pick([40,50,60]),m.r.pick([20,25,30,40]),m.r.pick([10,15,20])],x=>x[0]>x[1]&&x[1]>x[2]),h=[m.r.int(8,15),m.r.int(8,15),m.r.int(8,15)],cap=w.map((x,i)=>x*d*h[i]),
    top=m.r.int(1,2),x=m.r.int(2,h[top]-2),V=cap.slice(0,top).reduce((a,b)=>a+b,0)+w[top]*d*x,ans=h.slice(0,top).reduce((a,b)=>a+b,0)+x,names=['A','B','C'],cx=60;
   const items:FigureItem[]=[];let y=0;
   w.forEach((wi,i)=>{items.push({k:'poly',p:rect(cx-wi/2,y,wi,h[i]),fill:'none'});items.push({k:'side',a:[cx+wi/2,y],b:[cx+wi/2,y+h[i]],t:`${h[i]} cm`,flip:true},{k:'text',at:[cx,y+h[i]/2],t:names[i]},{k:'side',a:[cx-wi/2,y+h[i]],b:[cx+wi/2,y+h[i]],t:`${wi} cm`,bar:false});y+=h[i];});
   return m.ask({ask:'How high is the water level above the bottom of the tank? Give your answer in cm.',answer:ans,unit:'cm',context:[`A tank is made of three sections, A, B and C, one on top of another. Section A is at the bottom. A is ${w[0]} cm wide and ${h[0]} cm high. B is ${w[1]} cm wide and ${h[1]} cm high. C is ${w[2]} cm wide and ${h[2]} cm high.`,`Every section is ${d} cm from front to back.`,`${plain(V/1000)} ℓ of water is poured into the empty tank. (1 ℓ = 1000 cm³)`],
    picture:figure(`The front of a tank of 3 sections stacked one on top of another, getting narrower upwards: A at the bottom is ${w[0]} cm wide and ${h[0]} cm high, B is ${w[1]} cm wide and ${h[1]} cm high, C at the top is ${w[2]} cm wide and ${h[2]} cm high.`,items),
    clue:'Fill each section from the bottom. See how much water is left for the next section.',start:`Find how much water section A holds when it is full: ${w[0]} × ${d} × ${h[0]}.`,
    steps:[['Change the water to cm³.',`${plain(V/1000)} ℓ = ${num(V)} cm³`],...cap.slice(0,top).map((c,i)=>[`Section ${names[i]} holds ${num(c)} cm³ when full, so it is filled.`,`${w[i]} × ${d} × ${h[i]} = ${num(c)} cm³`] as [string,string]),['Find the water left over.',`${num(V)} − ${num(cap.slice(0,top).reduce((a,b)=>a+b,0))} = ${num(w[top]*d*x)} cm³`],[`Find the depth in section ${names[top]}.`,`${num(w[top]*d*x)} ÷ (${w[top]} × ${d}) = ${x} cm`],['Add up the heights.',`${[...h.slice(0,top),x].join(' + ')} = ${ans} cm`]],
    slips:[{value:V/(w[0]*d),slip:'the water was spread over the base of A only',say:'The tank is narrower higher up. Fill section A first, then the next section.'},{value:x,slip:'only the depth in the top section was given',say:'The water level is measured from the bottom. Add the full sections below.'}]});
  }},
 {id:'p6-v3-equal-gaps',family:'measurement:F022',from:[54463],title:'Equal gaps between cards in a row',objective:'Take the widths of the cards away from the whole length, then share what is left among the equal gaps.',skillIds:['P5.S.VOL.03','P6.S.ALG.01'],
  make:m=>{
   const v=m.variant(2),n=m.r.int(4,10),w=m.r.int(4,9),g=m.r.pick([1,1.5,2,2.5,3,4]),gaps=v===0?n-1:n+1,S=n*w+gaps*g,[thing]=m.r.pick([['cards'],['photos'],['stickers'],['tiles']]);
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,S,w+4),fill:'none'}];
   for(let i=0;i<n;i++)items.push({k:'poly',p:rect((v===0?0:g)+i*(w+g),2,w,w),fill:'b'});
   items.push({k:'side',a:[0,0],b:[S,0],t:`${plain(S)} cm`,flip:true,bar:true},{k:'side',a:[(v===0?0:g),w+2],b:[(v===0?0:g)+w,w+2],t:`${w} cm`});
   return m.ask({ask:`What is the space between one ${thing.slice(0,-1)} and the next?`,answer:g,unit:'cm',context:v===0?[`${n} identical ${thing}, each ${w} cm wide, are put in a row on a strip ${plain(S)} cm long.`,'The first one touches the left end of the strip and the last one touches the right end. The spaces between them are all equal.']:[`${n} identical ${thing}, each ${w} cm wide, are put in a row on a board ${plain(S)} cm long.`,'The space between neighbours is the same as the space between each end one and the end of the board.'],
    picture:figure(`${v===0?'A strip':'A board'} ${plain(S)} cm long with ${n} ${thing} each ${w} cm wide in a row, equally spaced${v===0?', the first and last touching the ends':', with the same space at both ends'}.`,items),
    clue:`Take the widths of all the ${thing} away from the whole length. What is left is the total of the spaces.`,start:`${n} ${thing} take up ${n} × ${w} cm. Take that from ${plain(S)} cm.`,
    steps:[['Find the width of all of them together.',`${n} × ${w} = ${n*w} cm`],['Find the total length of the spaces.',`${plain(S)} − ${n*w} = ${plain(gaps*g)} cm`],[v===0?`${n} in a row have ${n-1} spaces.`:`${n} in a row have ${n-1} spaces between them and 2 at the ends, so ${n+1} spaces.`,`${plain(gaps*g)} ÷ ${gaps} = ${plain(g)} cm`]],
    slips:[{value:Number((gaps*g/n).toFixed(3)),slip:'the spaces were counted as many as the cards',say:`Count the spaces carefully. There are ${gaps}, not ${n}.`},{value:Number((v===0?gaps*g/(n+1):gaps*g/(n-1)).toFixed(3)),slip:'the wrong number of spaces was used',say:'Count the spaces carefully. Count the spaces at the ends only if there are any.'}]});
  }},
 {id:'p6-v3-delayed-inflow',family:'volume:F025',from:[60284],title:'Two tanks reach the same depth',objective:'Turn each tap into a number of centimetres of depth per minute, and use the head start of the first tank.',skillIds:['P6.S.VOL.02','P5.S.RATE.02'],
  make:m=>{
   const [a,b,T]=m.until(()=>[m.r.int(1,3),m.r.int(2,5),m.r.int(4,15)],x=>x[1]>x[0]&&(x[2]*(x[1]-x[0]))%x[0]===0&&(x[1]*x[2])<=70&&x[2]*(x[1]-x[0])/x[0]<=30);
   const t=T*(b-a)/a,H=b*T,[lA,wA]=m.r.pick([[20,25],[25,40],[40,50]]),[lB,wB]=m.r.pick([[20,20],[25,20],[30,20],[20,40]]),rA=a*lA*wA/1000,rB=b*lB*wB/1000;
   return m.ask({ask:'What is the depth of water in each tank when both taps are turned off?',answer:H,unit:'cm',context:[`Tank A has a base ${lA} cm by ${wA} cm. Tank B has a base ${lB} cm by ${wB} cm. Both tanks are empty and tall enough that neither one overflows.`,`Water flows into Tank A at ${plain(rA)} ℓ per minute. Water flows into Tank B at ${plain(rB)} ℓ per minute. (1 ℓ = 1000 cm³)`,`The tap for Tank A was turned on ${t} minutes before the tap for Tank B was turned on.`,'Both taps were turned off when the depths of water in the two tanks were equal.'],
    clue:'Change each flow into centimetres of depth per minute. Then see when Tank B catches up with Tank A.',start:`Tank A: ${plain(rA)} ℓ = ${num(rA*1000)} cm³ per minute, spread over ${lA * wA} cm².`,
    steps:[['Find how much the depth of A rises each minute.',`${num(rA*1000)} ÷ ${lA*wA} = ${a} cm`],['Find how much the depth of B rises each minute.',`${num(rB*1000)} ÷ ${lB*wB} = ${b} cm`],['When B starts, A is already this deep.',`${t} × ${a} = ${t*a} cm`],['B gains this much on A each minute.',`${b} − ${a} = ${b-a} cm`],['Find how long B takes to catch up.',`${t*a} ÷ ${b-a} = ${T} minutes`],['Find the depth of B.',`${T} × ${b} = ${H} cm`]],
    slips:[{value:t*a,slip:'only the head start of A was given',say:'That is how deep A was when B started. Find when B catches up and then the depth.'},{value:a*T,slip:'the depth of A was found for the time B was on',say:'A has been running for longer than B. Add the head start.'}]});
  }},
 {id:'p6-v3-depth-offsets',family:'volume:F021',from:[86424],title:'Water poured so that depths differ by set amounts',objective:'Write each depth as a common depth plus an extra, and use the total volume of water to find it.',skillIds:['P6.S.VOL.02','P6.S.ALG.01'],
  make:m=>{
   const [a,b,c]=m.until(()=>[m.r.pick([80,100,120,150]),m.r.pick([40,50,60,75]),m.r.pick([40,50,60,80])],x=>new Set(x).size===3),Lv=m.r.int(3,10),p=m.r.int(2,5),q=m.r.int(p+1,p+6),V=a*(Lv+q)+b*(Lv+p)+c*Lv;
   const diff=a*(Lv+q)-c*Lv;
   return m.ask({ask:'Find the difference between the volume of water in J and the volume in L in the end.',answer:diff,unit:'cm³',context:[`J, K and L are three rectangular containers. Their base areas are ${a} cm², ${b} cm² and ${c} cm².`,`At first, J had ${num(V)} cm³ of water, and K and L were empty.`,`Some water was poured from J into K and L. In the end, the water level in L was ${p} cm lower than in K and ${q} cm lower than in J.`],
    clue:'Say how deep L is as the starting point. Then the depths of J and K are that depth plus extra.',start:'Think of the water as: L deep over all three bases, plus the extra depth in J and in K.',
    steps:[['Take the extra water above the depth of L in K and in J.',`J: ${q} cm over ${a} cm² = ${a*q} cm³; K: ${p} cm over ${b} cm² = ${b*p} cm³`],['Take that away from the total. What is left is L deep over all three bases.',`${num(V)} − ${a*q} − ${b*p} = ${num(V-a*q-b*p)} cm³`],['Find the depth of L.',`${num(V-a*q-b*p)} ÷ (${a} + ${b} + ${c}) = ${Lv} cm`],['Find the volumes in J and L.',`J: ${a} × ${Lv+q} = ${num(a*(Lv+q))} cm³; L: ${c} × ${Lv} = ${num(c*Lv)} cm³`],['Find the difference.',`${a*(Lv+q)} − ${c*Lv} = ${diff} cm³`]],
    slips:[{value:a*q,slip:'only the extra water in J was found',say:'Find the depth of L first, then the volumes of J and L.'},{value:V/3,slip:'the water was shared equally',say:'The containers have different base areas and depths, so the water is not shared equally.'}]});
  }},
];
export default define(6,PATTERNS);
