import {define,type Pattern} from './define';
import {figure,rect} from './figure';
import {NAMES,gcd,num,plain,type Slip} from '../core/kit';

const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const VOL=['P5.S.VOL.03'],TANK=['P5.S.VOL.04','P5.S.VOL.05'];
const frac=(n:number,d:number)=>n===1&&d===2?'half':`${n}/${d}`;

const PATTERNS:Pattern[]=[
 {id:'p5-cuboid-bordered-cavity',family:'volume:F025',from:[106629],title:'Wood left in a block with a hole and an even border',objective:'Find the volume of a block after a hole is cut out, using the border width to work out the size of the hole.',skillIds:VOL,
  make:m=>{
   const v=m.variant(2),through=v===1;
   const {l,w,h,b,d}=m.until(()=>{const l=m.r.int(8,16),w=m.r.int(6,l-1),h=m.r.int(8,20),b=m.r.int(1,3),d=through?h:m.r.int(3,h-2);return {l,w,h,b,d};},x=>x.l-2*x.b>=3&&x.w-2*x.b>=3);
   const hole=(l-2*b)*(w-2*b)*d,ans=l*w*h-hole;
   return m.ask({ask:'What is the volume of the wood left?',answer:ans,unit:'cm³',
    context:[`A solid wooden block is ${l} cm long, ${w} cm wide and ${h} cm high.`,through?`A hole is cut right through the block from top to bottom. The wood around the hole is ${b} cm wide on every side.`:`A hole ${d} cm deep is cut from the top of the block. The wood around the hole is ${b} cm wide on every side.`],
    picture:figure(`Top view of the block. It is ${l} cm long and ${w} cm wide. The hole is in the middle, with an even border of wood around it.`,[
     {k:'poly',p:rect(0,0,l,w),fill:'a'},{k:'poly',p:rect(b,b,l-2*b,w-2*b),fill:'paper'},
     {k:'side',a:[0,0],b:[l,0],t:`${l} cm`,flip:true,bar:true},{k:'side',a:[l,0],b:[l,w],t:`${w} cm`,bar:true}]),
    clue:'Wood left = the whole block take away the hole. The border is on both sides, so it is taken off twice.',
    start:`The hole is ${l} − 2 × ${b} cm long and ${w} − 2 × ${b} cm wide.`,
    steps:[['Find the volume of the whole block.',`${l} × ${w} × ${h} = ${num(l*w*h)} cm³`],['Find the length and width of the hole. The border is on both sides.',`${l} − ${2*b} = ${l-2*b} cm, ${w} − ${2*b} = ${w-2*b} cm`],['Find the volume of the hole.',`${l-2*b} × ${w-2*b} × ${d} = ${num(hole)} cm³`],['Take the hole away from the block.',`${num(l*w*h)} − ${num(hole)} = ${num(ans)} cm³`]],
    slips:[say(hole,'the volume of the hole was given','That is the hole. The question asks for the wood that is left.'),say(l*w*h-(l-b)*(w-b)*d,'the border was taken off only once','The border is on both sides of the length and of the width. Take off 2 borders.'),say(l*w*h,'the volume of the whole block was given','Take the hole away from the block.')]});
  }},
 {id:'p5-recast-blocks-count',family:'volume:F026',from:[106653],title:'Blocks melted and recast into cubes',objective:'Use the number of cubes made, and the volume of one block, to work out how many blocks were melted, or the other way round.',skillIds:VOL,
  make:m=>{
   const v=m.variant(2),name=m.r.pick(NAMES);
   const {a,b,c,e,n}=m.until(()=>{const e=m.r.int(2,3),a=m.r.int(3,12),b=m.r.int(2,6),c=m.r.int(2,5),n=m.r.int(3,9);return {a,b,c,e,n};},x=>x.a*x.b*x.c>=x.e**3&&x.a*x.b*x.c<=60*x.e&&x.a>=x.b&&x.b>=x.c);
   const B=a*b*c,E=e**3,k=Math.floor(n*B/E);
   const ctx=[`A shop sells metal blocks. Each block is ${a} cm by ${b} cm by ${c} cm.`];
   if(v===0)return m.ask({ask:`How many blocks did ${name} melt?`,answer:n,unit:'blocks',
    context:[...ctx,`${name} melted some blocks and recast all the metal into as many solid cubes as possible. Each cube has an edge of ${e} cm. ${name} made ${k} cubes. No metal was lost.`],
    clue:'The metal makes whole cubes, with less than one more cube left over. So the volume of the blocks is at least the volume of the cubes made, but less than the volume of one more cube.',
    start:`One cube has a volume of ${e} × ${e} × ${e} cm³. One block has a volume of ${a} × ${b} × ${c} cm³.`,
    steps:[['Find the volume of one block and of one cube.',`${a} × ${b} × ${c} = ${B} cm³, ${e} × ${e} × ${e} = ${E} cm³`],[`Find the least volume of metal. It makes ${k} cubes.`,`${k} × ${E} = ${num(k*E)} cm³`],[`Find the volume that would make ${k+1} cubes. The metal was less than this.`,`${k+1} × ${E} = ${num((k+1)*E)} cm³`],['Find the number of blocks whose volume is between these two.',`${n} × ${B} = ${num(n*B)} cm³, and ${num(k*E)} ≤ ${num(n*B)} < ${num((k+1)*E)}`]],
    slips:[say(Math.round(k*E/B),'the least volume was divided by the volume of a block and rounded','Check your answer. The volume of the blocks must be at least the volume of the cubes, and less than the volume of one more cube.'),say(k,'the number of cubes was given','The number of cubes is not the number of blocks. Compare the volumes.')]});
   return m.ask({ask:`What is the greatest number of cubes ${name} can make?`,answer:k,unit:'cubes',
    context:[...ctx,`${name} melted ${n} blocks and recast all the metal into solid cubes. Each cube has an edge of ${e} cm. No metal was lost.`],
    clue:'Divide the volume of metal by the volume of one cube. Only whole cubes count.',start:`The metal has a volume of ${n} × ${a} × ${b} × ${c} cm³.`,
    steps:[['Find the volume of the metal.',`${n} × ${a} × ${b} × ${c} = ${num(n*B)} cm³`],['Find the volume of one cube.',`${e} × ${e} × ${e} = ${E} cm³`],['Divide. Leave out the part that is too small to make a cube.',`${num(n*B)} ÷ ${E} = ${plain(Math.floor(n*B/E))} remainder ${num(n*B-k*E)}`]],
    slips:[say(Math.round(n*B/E*100)/100,'the answer was left with a decimal part','Only whole cubes can be made. Leave out the part that is left over.'),say(Math.ceil(n*B/E),'rounded up','The leftover metal is not enough for one more cube.')]});
  }},
 {id:'p5-cuboid-height-cubes-base',family:'volume:F027',from:[106653],title:'Height of a cuboid built from cubes, given its base perimeter',objective:'Use the perimeter of the base and how much longer it is than it is wide to find the base, then the height from the number of cubes.',skillIds:VOL,
  make:m=>{
   const name=m.r.pick(NAMES);
   const {l,w,h,e}=m.until(()=>({l:m.r.int(3,8),w:m.r.int(2,6),h:m.r.int(2,7),e:m.r.pick([1,2,3])}),x=>x.l>x.w&&x.l-x.w<=3);
   const N=l*w*h,P=2*(l+w)*e,g=(l-w)*e,ans=h*e;
   return m.ask({ask:'What is the height of the cuboid?',answer:ans,unit:'cm',
    context:[`${name} used ${N} identical cubes to build a cuboid. Each cube has an edge of ${e} cm. No cubes were left over.`,`The base of the cuboid is a rectangle. Its length is ${g} cm more than its breadth. The perimeter of the base is ${P} cm.`],
    clue:'Half the perimeter is length + breadth. With the difference, find the length and the breadth. Then use the volume.',start:`Length + breadth is half of the perimeter. Length − breadth is ${g} cm.`,
    steps:[['Find length + breadth.',`${P} ÷ 2 = ${P/2} cm`],['Take away the difference, then halve, to find the breadth.',`(${P/2} − ${g}) ÷ 2 = ${w*e} cm`],['Find the length and the area of the base.',`${w*e} + ${g} = ${l*e} cm, ${l*e} × ${w*e} = ${num(l*w*e*e)} cm²`],['Find the volume of the cuboid.',`${N} × ${e} × ${e} × ${e} = ${num(N*e**3)} cm³`],['Divide the volume by the area of the base.',`${num(N*e**3)} ÷ ${num(l*w*e*e)} = ${ans} cm`]],
    slips:[say(h,'the height was left as a number of cubes','Each cube has an edge of '+e+' cm. Change the number of cubes into cm.'),say(N/(l*w),'the base was found in cubes but the volume was in cm³','Use the same unit for the volume and the base area.'),say(N*e**3/(P/2*P/2/4),'the base was treated as a square','The base is not a square. Its length is more than its breadth.')]});
  }},
 {id:'p5-recast-cube-cuboid',family:'volume:F031',from:[109979],title:'A solid recast from a cube to a cuboid, or back',objective:'Keep the volume the same when a solid is melted and recast, and use it to find a height or an edge.',skillIds:VOL,
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const {s,t}=m.until(()=>({s:m.r.int(4,12),t:m.r.int(2,10)}),x=>x.s!==x.t&&Number.isInteger(x.s**3*100/(x.t*x.t))&&x.s**3/(x.t*x.t)>=1.5);
    const V=s**3,h=V/(t*t);
    return m.ask({ask:'What is the height of the cuboid?',answer:h,unit:'cm',
     context:[`An iron cube has an edge of ${s} cm. It is melted and recast into a cuboid with a square base of side ${t} cm. No iron was lost.`],
     clue:'The volume stays the same. Height = volume ÷ area of the base.',start:`The volume of the cube is ${s} × ${s} × ${s} cm³.`,
     steps:[['Find the volume of the cube. It is also the volume of the cuboid.',`${s} × ${s} × ${s} = ${num(V)} cm³`],['Find the area of the base of the cuboid.',`${t} × ${t} = ${t*t} cm²`],['Divide the volume by the area of the base.',`${num(V)} ÷ ${t*t} = ${plain(h)} cm`]],
     slips:[say(V,'the volume was given','That is the volume. Divide it by the area of the base to find the height.'),say(V/t,'divided by the side of the base only','Divide by the area of the base, not one side.'),say(s,'the height of the cube was given','The solid has changed shape. Use the volume.')]});
   }
   const {s,t,h}=m.until(()=>{const s=m.r.int(3,10),t=m.r.int(2,12);return {s,t,h:s**3/(t*t)};},x=>x.s!==x.t&&Number.isInteger(x.h)&&x.h>=2&&x.h<=60);
   return m.ask({ask:'What is the edge of the cube?',answer:s,unit:'cm',
    context:[`A metal cuboid has a square base of side ${t} cm and a height of ${h} cm. It is melted and recast into a solid cube. No metal was lost.`],
    clue:'The volume stays the same. Find the volume of the cuboid, then find the number that gives this volume when multiplied by itself three times.',start:`The volume of the cuboid is ${t} × ${t} × ${h} cm³.`,
    steps:[['Find the volume of the cuboid. It is also the volume of the cube.',`${t} × ${t} × ${h} = ${num(s**3)} cm³`],['Find the edge of the cube.',`${s} × ${s} × ${s} = ${num(s**3)}, so the edge is ${s} cm`]],
    slips:[say(s**3,'the volume was given','That is the volume. The question asks for the length of an edge.'),say(s**3/3,'the volume was divided by 3','An edge is not the volume ÷ 3. Find the number that gives this volume when multiplied by itself 3 times.')]});
  }},
 {id:'p5-rods-mass-difference',family:'measurement:F022',from:[109990],title:'How many heavy items, from the difference in total mass',objective:'Use the mass of each kind of item and how the two totals compare to find how many of one kind there are.',skillIds:['P5.S.DEC.02','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(2),[thing,mat]=m.r.pick([['rod','metal'],['plank','wooden'],['pipe','steel']]),name=m.r.pick(NAMES);
   const {l,s,a10,b10,c}=m.until(()=>({l:m.r.int(3,12),s:m.r.int(3,12),a10:m.r.pick([18,22,25,32,35,40]),b10:m.r.pick([12,15,16,8,10,14]),c:m.r.int(2,6)}),x=>x.a10>x.b10&&(v===0||x.s===x.l+x.c)&&x.l*x.a10>x.s*x.b10&&x.l+x.s<=24);
   const D10=l*a10-s*b10,a=a10/10,b=b10/10,D=D10/10,T=l+s;
   return m.ask({ask:`How many long ${thing}s does ${name} have?`,answer:l,unit:`long ${thing}s`,
    context:[v===0?`${name} has ${T} ${mat} ${thing}s. Some are long and the rest are short.`:`${name} has some long ${mat} ${thing}s and some short ${mat} ${thing}s. There are ${c} more short ${thing}s than long ${thing}s.`,`Each long ${thing} has a mass of ${plain(a)} kg and each short ${thing} has a mass of ${plain(b)} kg.`,`The total mass of the long ${thing}s is ${plain(D)} kg more than the total mass of the short ${thing}s.`],
    clue:v===0?`Imagine all ${T} ${thing}s are long. Then swap long ones for short ones, one at a time, and see how the difference in total mass shrinks.`:'Match each long one with a short one. The short ones left over make the totals different.',
    start:v===0?`Start by finding the mass of ${T} long ${thing}s, if none of them were short.`:`Some short ${thing}s have no long partner. Find their total mass first.`,
    steps:v===0?[['Find the difference if all the '+thing+'s were long.',`${T} × ${plain(a)} = ${plain(T*a)} kg`],['Find how much this is too much.',`${plain(T*a)} − ${plain(D)} = ${plain(T*a-D)} kg`],[`Each swap of a long ${thing} for a short one takes ${plain(a)} kg off the long total and puts ${plain(b)} kg on the short total. Find how much one swap takes off the difference.`,`${plain(a)} + ${plain(b)} = ${plain(a+b)} kg`],['Find the number of short ones.',`${plain(T*a-D)} ÷ ${plain(a+b)} = ${s}`],['Take away from the total to find the long ones.',`${T} − ${s} = ${l}`]]
    :[['Match each long one with a short one. Find the mass of the short ones left over.',`${c} × ${plain(b)} = ${plain(c*b)} kg`],['The matched long ones weigh more than the matched short ones by the difference in the question and the mass of the left over short ones.',`${plain(D)} + ${plain(c*b)} = ${plain(D+c*b)} kg`],['Find how much more a long one weighs than a short one.',`${plain(a)} − ${plain(b)} = ${plain(a-b)} kg`],['Divide to find the number of pairs. This is the number of long ones.',`${plain(D+c*b)} ÷ ${plain(a-b)} = ${l}`]],
    slips:[say(s,'the number of short items was given','That is the number of short ones. The question asks for the long ones.')]});
  }},
 {id:'p5-overlap-strips',family:'measurement:F023',from:[110454],title:'Strips glued in a row with equal overlaps',objective:'Count the overlaps (one fewer than the strips) to find the length of the whole strip, one original strip, or one overlap.',skillIds:['P4.S.MD.02','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3);
   const {n,x,o}=m.until(()=>({n:m.r.int(3,12),x:m.r.int(12,40),o:m.r.int(1,5)}),z=>z.o<z.x/2);
   const tot=n*x-(n-1)*o;
   const lead=`${n} equal strips of paper are glued in a row to make one long strip. Each strip overlaps the next one by the same length.`;
   const picture=figure(`Two strips of paper glued together. The right end of the first strip lies on top of the left end of the second strip. The part where they overlap is shaded.`,[{k:'poly',p:rect(0,1.2,10,1),fill:'a'},{k:'poly',p:rect(8,0,10,1),fill:'b'},{k:'poly',p:rect(8,0,2,1),fill:'shade'}]);
   if(v===0)return m.ask({ask:'How long is the whole strip?',answer:tot,unit:'cm',context:[lead,`Each original strip is ${x} cm long. Each overlap is ${o} cm long.`],picture,
    clue:'Add all the strips, then take away each overlap once. There is one overlap between each pair of strips.',start:`${n} strips have ${n - 1} overlaps between them.`,
    steps:[['Find the total length of all the strips.',`${n} × ${x} = ${n*x} cm`],['Find the number of overlaps. There is one between each pair of strips.',`${n} − 1 = ${n-1}`],['Find the length of the overlaps.',`${n-1} × ${o} = ${(n-1)*o} cm`],['Take the overlaps away.',`${n*x} − ${(n-1)*o} = ${tot} cm`]],
    slips:[say(n*x,'the overlaps were not taken away','The strips overlap, so the whole strip is shorter than all the strips put end to end.'),say(n*x-n*o,'the overlaps were counted as one for each strip','There is one overlap between two strips, so there is one less overlap than strips.')]});
   if(v===1)return m.ask({ask:'How long is each original strip?',answer:x,unit:'cm',context:[lead,`The whole strip is ${tot} cm long. Each overlap is ${o} cm long.`],picture,
    clue:'Add back the overlaps to get the total length of all the strips, then divide by the number of strips.',start:`${n} strips have ${n - 1} overlaps between them.`,
    steps:[['Find the number of overlaps.',`${n} − 1 = ${n-1}`],['Find the length of the overlaps.',`${n-1} × ${o} = ${(n-1)*o} cm`],['Add back the overlaps to find the total length of the strips.',`${tot} + ${(n-1)*o} = ${n*x} cm`],['Divide by the number of strips.',`${n*x} ÷ ${n} = ${x} cm`]],
    slips:[say(tot/n,'the whole length was divided by the number of strips','Add back the overlaps first. The strips together are longer than the whole strip.'),say((tot+n*o)/n,'the overlaps were counted as one for each strip','There is one overlap between two strips, so there is one less overlap than strips.')]});
   return m.ask({ask:'How long is each overlap?',answer:o,unit:'cm',context:[lead,`Each original strip is ${x} cm long. The whole strip is ${tot} cm long.`],picture,
    clue:'The strips put end to end are longer than the whole strip. The difference is all of the overlaps.',start:`All the strips end to end: ${n} × ${x} cm.`,
    steps:[['Find the total length of the strips end to end.',`${n} × ${x} = ${n*x} cm`],['Find the length of all the overlaps.',`${n*x} − ${tot} = ${(n-1)*o} cm`],['Find the number of overlaps.',`${n} − 1 = ${n-1}`],['Divide to find one overlap.',`${(n-1)*o} ÷ ${n-1} = ${o} cm`]],
    slips:[say((n*x-tot)/n,'the overlaps were shared among all the strips','There is one overlap between two strips, so there is one less overlap than strips.'),say(n*x-tot,'the length of all the overlaps was given','That is all the overlaps together. Find one.')]});
  }},
 {id:'p5-wall-more-bricks',family:'measurement:F015',from:[70662],title:'Bricks needed to raise a wall to a given height',objective:'Work out the bricks in each row and the rows needed, then find how many more bricks are needed.',skillIds:['P4.S.MD.02','P5.S.DEC.02'],
  make:m=>{
   const v=m.variant(2),name=m.r.pick(NAMES);
   const {L,h,Wm,r}=m.until(()=>({L:m.r.pick([20,24,25,30]),h:m.r.pick([6,8,10,12]),Wm:m.r.pick([2,2.4,3,3.6,4.8]),r:m.r.int(3,9)}),x=>{const perRow=Math.round(x.Wm*100/x.L),exact=Math.abs(perRow*x.L-x.Wm*100)<1e-6;return exact&&perRow<=24;});
   const per=Math.round(Wm*100/L);
   const Hc=m.until(()=>m.r.int(r+3,r+16)*h,hc=>hc%10===0&&hc<=250);
   const rows=Hc/h,more=(rows-r)*per,Hm=Hc/100;
   const built=v===0?`So far ${r} rows have been built.`:`The wall is now ${r*h} cm high.`;
   return m.ask({ask:`How many more bricks does ${name} need to make the wall ${plain(Hm)} m high?`,answer:more,unit:'bricks',
    context:[`${name} is building a wall with identical bricks. Each brick is ${L} cm long and ${h} cm high.`,`The wall is ${plain(Wm)} m long. Every row has the same number of bricks, laid end to end along the whole wall. ${built}`],
    clue:'Find the bricks in one row and the rows still to build.',start:`One row has ${plain(Wm)} m = ${plain(Wm*100)} cm of bricks, each ${L} cm long.`,
    steps:[['Find the number of bricks in one row.',`${plain(Wm*100)} ÷ ${L} = ${per}`],[`Find the number of rows in a wall ${plain(Hm)} m high.`,`${Hc} ÷ ${h} = ${rows}`],v===0?['Find the number of rows still to build.',`${rows} − ${r} = ${rows-r}`]:[`Find the number of rows already built.`,`${r*h} ÷ ${h} = ${r}`],v===0?['Multiply by the bricks in a row.',`${rows-r} × ${per} = ${more}`]:['Find the rows still to build, then multiply by the bricks in a row.',`(${rows} − ${r}) × ${per} = ${more}`]],
    slips:[say(rows*per,'all the bricks of the finished wall were counted','Some of the wall is already built. Take away the bricks already used.'),say(rows-r,'the rows still to build were given','Each row has more than one brick. Multiply by the bricks in one row.'),say((rows-r)*per*h/L,'the length of a brick was mixed up with its height','The wall is built in rows. Find the bricks in one row from the length of the wall, and the rows from the height.')]});
  }},
 {id:'p5-empty-space-around-cubes',family:'volume:F017',from:[69617],title:'Empty space around solid cubes in a box',objective:'Find the empty space in a box by taking the volume of the solid cubes away from the volume of the box.',skillIds:VOL,
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const {a,b,n}=m.until(()=>({a:m.r.int(5,12),b:m.r.pick([1,2]),n:m.r.int(3,30)}),x=>x.n*x.b**3<=x.a**3/2&&x.n<=Math.floor(x.a/x.b)**3);
    const ans=a**3-n*b**3;
    return m.ask({ask:'What is the volume of the empty space in the box?',answer:ans,unit:'cm³',
     context:[`A box is shaped like a cube. Its edge is ${a} cm. ${n} identical solid cubes, each with an edge of ${b} cm, are put inside the box.`],
     clue:'Empty space = volume of the box take away the volume of all the cubes.',start:`The box has a volume of ${a} × ${a} × ${a} cm³.`,
     steps:[['Find the volume of the box.',`${a} × ${a} × ${a} = ${num(a**3)} cm³`],['Find the volume of one small cube and of all of them.',`${b} × ${b} × ${b} = ${b**3} cm³, ${n} × ${b**3} = ${num(n*b**3)} cm³`],['Take away.',`${num(a**3)} − ${num(n*b**3)} = ${num(ans)} cm³`]],
     slips:[say(n*b**3,'the volume of the cubes was given','That is the space the cubes take up. Find the empty space.'),say(a**3-n*b,'the edge of each small cube was not cubed','Each small cube has a volume of '+b+' × '+b+' × '+b+' cm³, not '+b+' cm³.')]});
   }
   const {l,w,h,b,n}=m.until(()=>({l:m.r.int(6,14),w:m.r.int(5,10),h:m.r.int(4,10),b:m.r.pick([1,2,3]),n:m.r.int(4,40)}),x=>x.n*x.b**3<=x.l*x.w*x.h/2&&x.n<=Math.floor(x.l/x.b)*Math.floor(x.w/x.b)*Math.floor(x.h/x.b));
   const ans=l*w*h-n*b**3;
   return m.ask({ask:'What is the volume of the empty space in the box?',answer:ans,unit:'cm³',
    context:[`A box is ${l} cm long, ${w} cm wide and ${h} cm high. ${n} identical solid cubes, each with an edge of ${b} cm, are put inside the box.`],
    clue:'Empty space = volume of the box take away the volume of all the cubes.',start:`The box has a volume of ${l} × ${w} × ${h} cm³.`,
    steps:[['Find the volume of the box.',`${l} × ${w} × ${h} = ${num(l*w*h)} cm³`],['Find the volume of one small cube and of all of them.',`${b} × ${b} × ${b} = ${b**3} cm³, ${n} × ${b**3} = ${num(n*b**3)} cm³`],['Take away.',`${num(l*w*h)} − ${num(n*b**3)} = ${num(ans)} cm³`]],
    slips:[say(n*b**3,'the volume of the cubes was given','That is the space the cubes take up. Find the empty space.'),say(l*w*h-n*b*b,'the edge of each small cube was squared, not cubed','Volume needs the edge three times.')]});
  }},
 {id:'p5-transfer-displacement-capacity',family:'volume:F024',from:[100608],title:'Capacity of a tank from water poured in and an object put in',objective:'Find the base area of a tank from the rise in water level when an object is put in, then use it to find the capacity.',skillIds:TANK,
  make:m=>{
   const {S,u,n,d,k,rho}=m.until(()=>{const d=m.r.pick([3,4,5]),n=m.r.int(1,d-1),u=m.r.int(4,10),k=m.r.int(2,4),S=m.r.pick([250,400,500,600,800,1000]),rho=m.r.int(2,(d-n)*u);return {S,u,n,d,k,rho};},x=>(x.S*x.u*x.d)%1000===0&&(x.u*x.d*x.S)/1000<=60&&x.rho<=(x.d-x.n)*x.u-1);
   const hA=u*d,hw=u*n,hB=hw*k,V=S*rho,H=hw+rho,cap=S*hA/1000;
   return m.ask({ask:'What is the capacity of Tank A? Give your answer in litres.',answer:cap,unit:'ℓ',
    context:[`Tank A is empty. Tank B is completely full of water and is ${hB} cm high. The base area of Tank A is ${k} times the base area of Tank B.`,`All the water in Tank B is poured into Tank A. Tank A is then ${n}/${d} full.`,`A solid object of volume ${num(V)} cm³ is put into Tank A and sinks under the water. No water spills. The water level in Tank A is then ${H} cm high.`],
    clue:'The object pushes the water up. Volume of object = base area × rise in water level.',start:`The water from Tank B is ${k} times as wide in Tank A, so it is only ${hB} ÷ ${k} cm deep there.`,
    steps:[['Find the depth of the water in Tank A before the object was put in.',`${hB} ÷ ${k} = ${hw} cm`],['Find the rise in the water level.',`${H} − ${hw} = ${rho} cm`],['Find the base area of Tank A.',`${num(V)} ÷ ${rho} = ${num(S)} cm²`],[`The water is ${n}/${d} of the height of Tank A. Find the height.`,`${hw} ÷ ${n} × ${d} = ${hA} cm`],['Find the capacity and change it to litres.',`${num(S)} × ${hA} = ${num(S*hA)} cm³ = ${plain(cap)} ℓ`]],
    slips:[say(S*hw/1000,'the volume of the water was given','That is the water in Tank A. The tank is not full.'),say(V/(H-hB)/1000*hA,'the rise in water was found from the wrong depth','The water in Tank A started at the depth after pouring, not the height of Tank B.'),say(S*hA,'the answer was left in cm³','The question asks for litres. 1000 cm³ = 1 ℓ.')]});
  }},
 {id:'p5-tank-ratios-fill-time',family:'volume:F030',from:[108830],title:'Tank capacity from water depth and ratios, then fill time',objective:'Use the depth of the water and how full the tank is to find the height, then the other sides from the ratios, then the capacity and the time to fill the rest.',skillIds:TANK,
  make:m=>{
   const {p,q,a,b,n,mm,rate,H,B,Lg,d}=m.until(()=>{const [p,q]=m.r.pick([[3,4],[2,3],[4,5],[3,5]]),[a,b]=m.r.pick([[5,4],[3,2],[4,3],[5,3],[2,1]]),[n,mm]=m.r.pick([[1,2],[1,3],[2,3],[1,4],[3,4],[1,2]]),u=m.r.int(1,6)*q/gcd(a,q),rate=m.r.pick([2,3,4,5,6,8,10,12,15,20]);const H=b*u,B=a*u,Lg=B*p/q,d=H*n/mm;return {p,q,a,b,n,mm,u,rate,H,B,Lg,d};},
    x=>Number.isInteger(x.Lg)&&Number.isInteger(x.d)&&x.d>=4&&x.H>=20&&x.H<=70&&x.B*x.Lg*x.H>=8000&&(x.B*x.Lg*x.H*(x.mm-x.n)/x.mm)/(x.rate*1000)>=2&&(x.B*x.Lg*x.H*(x.mm-x.n))%x.mm===0&&(x.B*x.Lg*x.H*(x.mm-x.n)/x.mm*10)%(x.rate*1000)===0&&x.B*x.Lg*x.H<=120000&&x.Lg!==x.B);
   const cap=Lg*B*H/1000,left=cap*(mm-n)/mm,t=left/rate;
   return m.pair({ask:`(a) Find the capacity of the tank in litres. (b) A tap fills the rest of the tank at ${rate} ℓ per minute. How many minutes does it take?`,
    context:[`The length of a rectangular tank is ${p}/${q} of its breadth. The ratio of its breadth to its height is ${a} : ${b}.`,`The tank is ${frac(n,mm)} full of water. The water is ${d} cm deep.`],
    clue:'The depth is a fraction of the height. Find the height first, then the breadth and the length from the ratios.',start:`The water is ${frac(n,mm)} of the height, so the height is ${d} ÷ ${n} × ${mm} cm.`,
    steps:[['Find the height of the tank.',`${d} ÷ ${n} × ${mm} = ${H} cm`],[`Find the breadth. ${a} units are the breadth and ${b} units are the height.`,`${H} ÷ ${b} × ${a} = ${B} cm`],['Find the length.',`${B} ÷ ${q} × ${p} = ${Lg} cm`],['Find the capacity and change it to litres.',`${Lg} × ${B} × ${H} = ${num(Lg*B*H)} cm³ = ${plain(cap)} ℓ`],['Find the water still needed.',`${plain(cap)} − ${plain(cap*n/mm)} = ${plain(left)} ℓ`],['Divide by the rate.',`${plain(left)} ÷ ${rate} = ${plain(t)} minutes`]]},
    [cap,Number(t.toFixed(3))],['(a) Capacity (ℓ)','(b) Time (minutes)'],true);
  }},
 {id:'p5-cube-edge-from-shared-water',family:'volume:F029',from:[108808],title:'Edge of equal cubical containers filled from a part-full tank',objective:'Find the volume of water in a tank, share it equally, and find the edge of a cube that has this volume.',skillIds:TANK,
  make:m=>{
   const {e,c,n,d,l,w,h}=m.until(()=>{const e=m.r.int(2,8),c=m.r.int(2,6),[n,d]=m.r.pick([[1,2],[1,3],[2,3],[1,4],[3,4]]),l=m.r.pick([6,8,9,10,12,15,16,18,20,24]),w=m.r.pick([4,5,6,8,9,10,12]),V=c*e**3*d/n;return {e,c,n,d,l,w,h:V/(l*w)};},x=>Number.isInteger(x.h)&&x.h>=5&&x.h<=30&&x.l!==x.w&&x.e**3*x.c*x.d%x.n===0);
   const water=l*w*h*n/d,each=water/c;
   return m.ask({ask:'What is the length of one edge of each cubical container?',answer:e,unit:'cm',
    context:[`A rectangular tank is ${l} cm long, ${w} cm wide and ${h} cm high. It is ${frac(n,d)} full of water.`,`All of the water is poured into ${c} identical cubical containers. Each container is filled to the brim.`],
    clue:'Find the volume of water, then the volume of each container. The edge is the number that gives this volume when multiplied by itself three times.',start:`The tank holds ${l} × ${w} × ${h} cm³ when full.`,
    steps:[['Find the capacity of the tank.',`${l} × ${w} × ${h} = ${num(l*w*h)} cm³`],[`Find the volume of the water.`,`${num(l*w*h)} ÷ ${d} × ${n} = ${num(water)} cm³`],['Find the volume of one cubical container.',`${num(water)} ÷ ${c} = ${num(each)} cm³`],['Find the edge.',`${e} × ${e} × ${e} = ${num(each)}, so the edge is ${e} cm`]],
    slips:[say(each,'the volume of one container was given','That is the volume. The question asks for the length of an edge.'),say(water/c/3,'the volume was divided by 3','An edge is not the volume ÷ 3. Find the number that gives this volume when multiplied by itself 3 times.'),say(Math.round(each**.5*100)/100,'the square root was taken','A volume needs the edge three times, not twice.')]});
  }},
];
export default define(5,PATTERNS);
