import {define,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {fraction,num,plain,two,type Step} from '../core/kit';

/** Volume, measurement and spacing questions found in papers that had not been read before. */
const mFmt=(cm:number)=>plain(cm/100);
const pairOf=(a:number|string,b:number|string)=>[a,b] as [string|number,string|number];

/* ---------- p6-015: equal starting amounts, different numbers made ---------- */
const STUFF=[
 {what:'syrup',small:'ml',big:'ℓ',item:'cup of lemonade',items:'cups of lemonade'},
 {what:'flour',small:'g',big:'kg',item:'bun',items:'buns'},
 {what:'sugar',small:'g',big:'kg',item:'jar of jam',items:'jars of jam'},
 {what:'paint',small:'ml',big:'ℓ',item:'poster',items:'posters'}];
const TWO_KINDS=[
 {what:'flour',big:'muffin',bigs:'muffins',small:'biscuit',smalls:'biscuits'},
 {what:'butter',big:'cake',bigs:'cakes',small:'cookie',smalls:'cookies'}];

/* ---------- p6-016: balance scales ---------- */
/** One balance. Left and right pans hold lines of text, written under the pans. `tilt` > 0 raises the left pan. */
function balance(cx:number,left:string[],right:string[],tilt=0,cy=0):FigureItem[]{
 const ly=cy+tilt,ry=cy-tilt,out:FigureItem[]=[];
 out.push({k:'poly',p:[[cx-1.4,cy-9],[cx+1.4,cy-9],[cx,cy]],fill:'b'},{k:'line',p:[[cx-7,ly],[cx+7,ry]]});
 for(const [x,y,lines] of [[cx-7,ly,left],[cx+7,ry,right]] as [number,number,string[]][]){
  const pan=y-3;
  out.push({k:'line',p:[[x,y],[x-3,pan]],thin:true},{k:'line',p:[[x,y],[x+3,pan]],thin:true},{k:'poly',p:rect(x-3,pan-0.6,6,0.6),fill:'c'});
  lines.forEach((t,i)=>out.push({k:'text',at:[x,pan-2.2-i*2.6],t}));
 }
 return out;
}
const massText=(g:number)=>g>=1000&&g%10===0?`${plain(g/1000)} kg`:`${num(g)} g`;
const decompose=(g:number)=>{const out:number[]=[];let r=g;for(const w of [1000,500,200,100,50,20,10]){while(r>=w){out.push(w);r-=w;}}return out;};

/* ---------- p6-034: circles on a mat ---------- */
/* ---------- p6-048: cubes packed round a fixed block ---------- */
/* ---------- p6-049: water level around a block ---------- */
type Flat={L:number;B:number;x:number;y:number;z:number;V:number;a:number;b:number};
let flat:Flat[]|null=null;
/** Every tank, block and water amount where the block is covered in one position and not in the other, with whole-number levels. */
function flatCases():Flat[]{
 if(flat)return flat;
 const out:Flat[]=[];
 for(const L of [20,24,25,30,40])for(const B of [20,25,30,40])for(const x of [6,8,10,12])for(const y of [6,8,10,14])for(const z of [8,12,16,18,20]){
  const base=L*B;
  for(const cfg of [0,1]){
   const [fp,hz]=cfg===0?[x*y,z]:[x*z,y],[fo,ho]=cfg===0?[x*z,y]:[x*y,z];
   for(let h=hz+1;h<=hz+16;h++){
    const V=h*base-fp*hz,low=V/(base-fo);
    if(V>=3000&&Number.isInteger(low)&&low<ho&&low>0)out.push({L,B,x,y,z,V,a:cfg===0?h:low,b:cfg===0?low:h});
   }
  }
 }
 flat=out;return out;
}
type Stack={L:number;B:number;z:number;side:number;V:number;a:number;b:number};
let stack:Stack[]|null=null;
/** Two stacked cuboids in a tank: whole-number levels before and after the top one is lifted out. */
function stackCases():Stack[]{
 if(stack)return stack;
 const out:Stack[]=[];
 for(const L of [10,12,15,20,24])for(const B of [10,15,20,25])for(let side=2;side<=Math.min(L,B)/2;side++)for(let z=2;z<=10;z++)for(let a=3;a<=60;a++){
  const base=L*B,fp=side*side,V=a<2*z?a*(base-fp):a*base-2*fp*z;
  if(level(V,base,fp,2*z)!==a)continue;
  const b=level(V,base,fp,z);
  if(Number.isInteger(b)&&b<a&&[2,3,4,5,6,8,10].some(t=>V%t===0&&V/t>=20&&V/t<=900))out.push({L,B,z,side,V,a,b});
 }
 stack=out;return out;
}
function level(V:number,base:number,fp:number,hz:number){const low=V/(base-fp);return low<hz?low:(V+fp*hz)/base;}

/* ---------- p6-066: ribbon round a box ---------- */
const LOOPS=[
 {text:'round the four sides of the box',a:'L',b:'B'},
 {text:'lengthways: over the top, down both ends and under the bottom',a:'L',b:'H'},
 {text:'sideways: across the top, down both long sides and under the bottom',a:'B',b:'H'}] as const;

const PATTERNS:Pattern[]=[
 {id:'p6-leftover-per-item',family:'read:p6-015',from:[44661,11837],title:'Same start, different numbers made: amount for each',objective:'Use the difference in what is left and the difference in the number made to find the amount for one item.',skillIds:['P5.S.RATE.02','P3.S.MEASURE.03'],
  make:m=>{
   const [a,b]=two(m.r),v=m.variant(2);
   if(v===0){
    const s=m.r.pick(STUFF);
    const d=m.until(()=>{const p=m.r.pick([8,10,12,15,18,20,24,25,30,40]),n2=m.r.int(4,12),n1=n2+m.r.int(8,28),l1=m.r.int(150,600),l2=l1+(n1-n2)*p;return {p,n1,n2,l1,l2};},x=>x.l2%10===0&&x.l2>=1000&&x.l2<=6000&&x.l1%5===0);
    const {p,n1,n2,l1,l2}=d,pool=Math.floor((l1+l2)/p),rem=(l1+l2)%p;
    return m.pair({ask:`(a) How many ${s.small} of ${s.what} were used for 1 ${s.item}? (b) ${a} and ${b} put their leftover ${s.what} together. What is the greatest number of more ${s.items} they can make?`,
     context:[`${a} and ${b} each started with the same amount of ${s.what}.`,`The same amount of ${s.what} was used for every ${s.item}.`,`${a} made ${n1} ${s.items} and had ${l1} ${s.small} of ${s.what} left.`,`${b} made ${n2} ${s.items} and had ${plain(l2/1000)} ${s.big} of ${s.what} left.`],
     clue:'Both children started with the same amount, so the difference in what is left comes from the difference in the number made.',start:`${a} made ${n1-n2} more than ${b}. Change ${b}’s leftover to ${s.small}, then find how much more ${b} has left.`,
     steps:[[`Find how many more ${s.items} ${a} made.`,`${n1} − ${n2} = ${n1-n2}`],[`Change ${b}’s leftover ${s.what} to ${s.small}.`,`${plain(l2/1000)} ${s.big} = ${l2} ${s.small}`],[`Find how much more ${s.what} ${b} had left.`,`${l2} − ${l1} = ${l2-l1} ${s.small}`],[`(a) Share this between the extra ${s.items}.`,`${l2-l1} ÷ ${n1-n2} = ${p} ${s.small}`],[`Add the leftovers.`,`${l1} + ${l2} = ${l1+l2} ${s.small}`],[`(b) See how many ${s.items} this makes.`,`${l1+l2} ÷ ${p} = ${pool}${rem?` remainder ${rem}`:''}`]]},pairOf(p,pool),['(a) Amount for 1 item','(b) Most more items']);
   }
   const s=m.r.pick(TWO_KINDS);
   const d=m.until(()=>{const c=m.r.pick([5,6,8,10,12,15,20]),k=m.r.pick([2,3,4]),x=m.r.int(5,14),y=m.r.int(6,40),l1=m.r.int(10,60)*10;return {c,k,x,y,l1,l2:l1+(k*x-y)*c};},z=>z.k*z.x-z.y>=4&&z.l2%10===0&&z.l2>=1000&&z.l2<=5000);
   const {c,k,x,y,l1,l2}=d;
   return m.pair({ask:`(a) How many grams of ${s.what} are used for 1 ${s.small}? (b) How many grams of ${s.what} are used for 1 ${s.big}?`,
    context:[`${a} and ${b} each started with the same amount of ${s.what}.`,`Every ${s.big} uses as much ${s.what} as ${k} ${s.smalls}. Every ${s.small} uses the same amount.`,`${a} made ${x} ${s.bigs} and had ${l1} g of ${s.what} left.`,`${b} made ${y} ${s.smalls} and had ${plain(l2/1000)} kg of ${s.what} left.`],
    clue:'Write what each person made in the same kind of item. Then the difference in what is left matches the difference in the number made.',start:`${x} ${s.bigs} use as much ${s.what} as ${k} × ${x} ${s.smalls}.`,
    steps:[[`Write ${a}’s ${s.bigs} as ${s.smalls}.`,`${x} × ${k} = ${k*x} ${s.smalls}`],[`Find how many more ${s.smalls} ${a} used ${s.what} for.`,`${k*x} − ${y} = ${k*x-y}`],[`Change ${b}’s leftover to grams.`,`${plain(l2/1000)} kg = ${l2} g`],[`Find how much more ${b} had left.`,`${l2} − ${l1} = ${l2-l1} g`],[`(a) Share it between the extra ${s.smalls}.`,`${l2-l1} ÷ ${k*x-y} = ${c} g`],[`(b) One ${s.big} uses ${k} ${s.smalls}.`,`${k} × ${c} = ${k*c} g`]]},pairOf(c,k*c),['(a) Grams for 1 small item','(b) Grams for 1 large item']);
  }},

 {id:'p6-balance-scales',family:'read:p6-016',from:[80246,99363],title:'Balance scales with known masses',objective:'Read balanced and unbalanced scales to find a missing mass or the number of weights to add.',skillIds:['P5.S.RATE.02','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const d=m.until(()=>{const w=m.r.pick([20,25,50,100]),n=m.r.int(3,14),M=m.r.int(8,30)*50;return {w,n,M,N:M+w*n};},x=>x.N%10===0&&x.N>=1000);
    const {w,n,M,N}=d,right=`${plain(N/1000)} kg`,left=massText(M);
    return m.ask({ask:`How many ${w} g weights must be added to Side A so that the scale balances?`,answer:n,
     context:['The picture shows a balance. It is not level, because Side B is heavier.'],
     picture:figure(`A balance that is not level. Side A holds a block of mass ${left}. Side B holds a block of mass ${right}. Side B hangs lower.`,[...balance(0,[left,'Side A'],[right,'Side B'],1.5)]),
     clue:'The two sides balance when they have the same mass. Find how much more Side B has.',start:`Write both masses in grams, then take the smaller from the larger.`,
     steps:[['Change the larger mass to grams.',`${right} = ${num(N)} g`],['Find how much more mass is on Side B.',`${num(N)} − ${num(M)} = ${num(N-M)} g`],[`See how many ${w} g weights make this.`,`${num(N-M)} ÷ ${w} = ${n}`]],
     slips:[{value:N-M,slip:'the difference was not divided by one weight',say:`That is the extra mass in grams. Divide it by ${w} g to count the weights.`},{value:n+1,slip:'one weight too many was counted',say:'Check your division. The scale balances with exactly this many weights.'}]});
   }
   if(v===1){
    const [a,b]=m.r.pick([[2,3],[3,4],[3,2],[4,5],[2,5]]) as [number,number],t=m.r.int(1,6),ball=a*t,block=b*t,d=m.r.int(1,3),e=m.r.int(1,3),tin=d*block+e*ball;
    const plural=(n:number,w:string)=>`${n} ${w}${n===1?'':'s'}`;
    return m.ask({ask:'What is the mass of one tin?',answer:tin,unit:'kg',
     context:['Every ball has the same mass. Every block has the same mass.',`The mass of one ball is ${ball} kg.`],
     picture:figure(`Two balanced scales. On the first, ${plural(a,'block')} balance ${plural(b,'ball')}. On the second, 1 tin balances ${plural(d,'block')} and ${plural(e,'ball')}.`,[...balance(0,[plural(a,'block')],[plural(b,'ball')]),...balance(0,['1 tin'],[plural(d,'block'),plural(e,'ball')],0,-26)]),
     clue:'Use the first scale to find the mass of one block. Then use the second scale.',start:`${b} balls have a mass of ${b} × ${ball} kg. Share this between ${a} blocks.`,
     steps:[['Find the mass of all the balls on the first scale.',`${b} × ${ball} = ${b*ball} kg`],[`Share it between ${a} blocks.`,`${b*ball} ÷ ${a} = ${block} kg`],['Find the mass of the blocks and balls on the second scale.',`${d} × ${block} + ${e} × ${ball} = ${d*block} + ${e*ball} = ${tin} kg`]],
     slips:[{value:block,slip:'only the mass of one block was found',say:'That is one block. The tin balances blocks and balls together.'}]});
   }
   const {n,bag,total,ws}=m.until(()=>{const n=m.r.pick([3,4,5,6]),bag=m.r.int(4,36)*25,total=n*bag;return {n,bag,total,ws:decompose(total)};},z=>z.total%10===0&&!z.ws.includes(z.bag)&&z.bag!==1000&&![z.n,z.bag/1000].includes(z.bag));
   return m.ask({ask:'What is the mass of one bag?',answer:bag,unit:'g',
    context:['The scale is balanced. The bags are all the same.'],
    picture:figure(`A balanced scale. One pan holds ${n} identical bags. The other pan holds weights of ${ws.map(massText).join(', ')}.`,[...balance(0,[`${n} bags`],ws.map(massText))]),
    clue:'The total mass on the two sides is the same. Add the weights first.',start:`Add the weights. Then share the total between ${n} bags.`,
    steps:[['Add the masses of the weights, in grams.',`${ws.map(w=>num(w)).join(' + ')} = ${num(total)} g`],[`Share it between ${n} bags.`,`${num(total)} ÷ ${n} = ${bag} g`]],
    slips:[{value:total,slip:'the total was not shared',say:`That is the mass of all ${n} bags together.`}]});
  }},

 {id:'p6-staggered-circles',family:'read:p6-034',from:[57295,57296],title:'Circles in offset rows or in a repeating pattern on a mat',objective:'Count circles in offset or alternating rows on a mat, then find the area left uncovered.',skillIds:['P6.S.CIRCLE.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const [r,s]=m.r.pick([[2,3.6],[2.5,4.5],[3,5.5],[5,9]]) as [number,number],n=m.r.int(4,7),k=m.r.int(3,6),W=2*r*n,H=2*r+(k-1)*s+m.r.pick([0,0.5,1]);
    const total=Math.ceil(k/2)*n+Math.floor(k/2)*(n-1),left=W*H-total*3.14*r*r;
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H)}];
    for(let j=0;j<k;j++){const y=H-r-j*s;if(j%2===0)for(let i=0;i<n;i++)items.push({k:'circle',c:[r+2*r*i,y],r,fill:'a'});else for(let i=0;i<n-1;i++)items.push({k:'circle',c:[2*r+2*r*i,y],r,fill:'a'});}
    items.push({k:'side',a:[0,0],b:[W,0],t:`${plain(W)} cm`,flip:true,bar:true},{k:'side',a:[W,0],b:[W,H],t:`${plain(H)} cm`,flip:true,bar:true});
    return m.pair({ask:'(a) How many circles are on the mat? (b) What is the area of the mat that is not covered? Take π = 3.14.',
     context:[`A rectangular mat measures ${plain(W)} cm by ${plain(H)} cm. Circles of radius ${plain(r)} cm are placed on it in rows.`,`Circles in one row touch each other. A row that has one circle fewer sits in the gaps of the row above it. The centres of neighbouring rows are ${plain(s)} cm apart. The first row touches the top, left and right edges of the mat.`],
     picture:figure(`A mat ${plain(W)} cm wide and ${plain(H)} cm tall. Rows of circles alternate between ${n} circles and ${n-1} circles. The first row touches the top, left and right edges.`,items),
     clue:'Count how many rows fit, and how many circles are in each kind of row. The area left is the mat minus the circles.',start:`The first row is at the top. Each new row is ${plain(s)} cm lower than the one before.`,
     steps:[['Rows alternate between the two counts. Find how many rows fit: the first takes the height of one circle, and each later row needs one more spacing.',`${k} rows fit`],[`Count the circles in the ${Math.ceil(k/2)} long rows and the ${Math.floor(k/2)} short rows.`,`${Math.ceil(k/2)} × ${n} + ${Math.floor(k/2)} × ${n-1} = ${total}`],['Find the area of one circle.',`3.14 × ${plain(r)} × ${plain(r)} = ${plain(3.14*r*r)} cm²`],['Find the area of the mat.',`${plain(W)} × ${plain(H)} = ${plain(W*H)} cm²`],['Take away the area of all the circles.',`${plain(W*H)} − ${total} × ${plain(3.14*r*r)} = ${plain(left)} cm²`]]},pairOf(total,plain(left)),['(a) Number of circles','(b) Area not covered (cm²)'],true);
   }
   const [R,r]=m.r.pick([[3,1],[3,2],[4,1],[4,2],[5,2],[5,3]]) as [number,number],unit=2*R+2*r,k=m.r.int(2,4),extra=m.r.pick([0,R,2*R]),rows=m.r.int(2,4),W=k*unit+extra,H=rows*2*R+m.r.pick([0,1,2]);
   const big=rows*(k+(extra===2*R?1:0)),small=rows*k,area=3.14*(big*R*R+small*r*r),left=W*H-area;
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H)}];
   for(let j=0;j<rows;j++){const y=H-R-2*R*j;let x=0;for(let i=0;i<k;i++){items.push({k:'circle',c:[x+R,y],r:R,fill:'b'},{k:'circle',c:[x+2*R+r,y],r,fill:'c'});x+=unit;}if(extra===2*R)items.push({k:'circle',c:[x+R,y],r:R,fill:'b'});}
   items.push({k:'side',a:[0,0],b:[W,0],t:`${W} cm`,flip:true,bar:true},{k:'side',a:[W,0],b:[W,H],t:`${H} cm`,flip:true,bar:true});
   return m.pair({ask:'(a) How many circles are on the mat altogether? (b) What is the area of the mat that is not covered? Take π = 3.14.',
    context:[`A mat measures ${W} cm by ${H} cm. Big circles of radius ${R} cm and small circles of radius ${r} cm are placed in rows.`,'In each row a big circle and a small circle take turns, starting with a big one, and each circle touches the next. The rows touch each other, and the first row touches the top and left edges of the mat. Circles are placed only if the whole circle fits on the mat.'],
    picture:figure(`A mat ${W} cm wide and ${H} cm tall with rows of circles. In every row big and small circles take turns, starting from the left edge.`,items),
    clue:'Find how many big-and-small pairs fit along one row, and whether one more big circle fits. Then count the rows.',start:`One big circle and one small circle together take ${2*R} + ${2*r} cm along a row.`,
    steps:[['Find the width of one big circle and one small circle.',`${2*R} + ${2*r} = ${unit} cm`],['See how many pairs fit across the mat, and what is left.',`${W} ÷ ${unit} = ${k} remainder ${extra}`],[extra===2*R?`The ${extra} cm left is enough for one more big circle (${2*R} cm).`:`The ${extra} cm left is not enough for another big circle (${2*R} cm).`,`${extra===2*R?`${k} + 1 = ${k+1} big circles in a row`:`${k} big circles in a row`}`],['Rows touch, so each row needs the height of a big circle. Find how many rows fit.',`${H} ÷ ${2*R} = ${rows} remainder ${H-rows*2*R}`],['Count all the circles.',`${rows} × (${extra===2*R?k+1:k} + ${k}) = ${big+small}`],['Find the area of the circles.',`3.14 × (${big} × ${R*R} + ${small} × ${r*r}) = ${plain(area)} cm²`],['Take this from the area of the mat.',`${W} × ${H} − ${plain(area)} = ${plain(left)} cm²`]]},pairOf(big+small,plain(left)),['(a) Number of circles','(b) Area not covered (cm²)'],true);
  }},

 {id:'p6-cubes-round-block',family:'read:p6-048',from:[61517,50604],title:'Most cubes that fit round a fixed block in a box',objective:'Find the most cubes that fit in a box with a block fixed to the floor by counting in the free regions.',skillIds:['P6.S.VOL.01','P5.S.VOL.03'],
  make:m=>{
   const v=m.variant(2),e=m.r.pick([2,3,4,5]);
   const d=m.until(()=>({a:m.r.int(4,8),b:m.r.int(3,7),c:m.r.int(1,3),dd:m.r.int(1,3),h:m.r.int(2,5),x:m.r.int(0,e-1)}),z=>z.c<z.a-1&&z.dd<z.b-1&&(v===0||((z.a-z.c)%2===0&&(z.b-z.dd)%2===0)));
   const L=d.a*e,B=d.b*e,bl=d.c*e,bb=d.dd*e,H=d.h*e+d.x,layers=d.h;
   const per=d.a*d.b-d.c*d.dd,count=per*layers;
   const x0=v===0?0:(L-bl)/2,y0=v===0?0:(B-bb)/2;
   return m.ask({ask:'What is the greatest number of cubes that can be packed into the rest of the box?',answer:count,
    context:[`A box measures ${L} cm by ${B} cm on the floor and is ${H} cm high. A solid block measuring ${bl} cm by ${bb} cm on the floor is fixed ${v===0?'in one corner of the floor':'in the middle of the floor, with equal gaps on all four sides'}. The block is as tall as the box.`,`Cubes of edge ${e} cm are packed into the rest of the box. Every cube rests on the floor or on another cube, and the lid must close.`],
    picture:figure(`The floor of the box seen from above: a rectangle ${L} cm by ${B} cm. A block ${bl} cm by ${bb} cm is fixed ${v===0?'in one corner':'in the middle'}.`,[{k:'poly',p:rect(0,0,L,B)},{k:'poly',p:rect(x0,y0,bl,bb),fill:'shade'},{k:'side',a:[0,0],b:[L,0],t:`${L} cm`,flip:true,bar:true},{k:'side',a:[L,0],b:[L,B],t:`${B} cm`,flip:true,bar:true},{k:'side',a:[x0,y0+bb],b:[x0+bl,y0+bb],t:`${bl} cm`},{k:'side',a:[x0,y0],b:[x0,y0+bb],t:`${bb} cm`,flip:true}]),
    clue:'Split the free floor into rectangles that cubes fit into exactly. Count the cubes in one layer, then count the layers.',start:`Count how many cubes of edge ${e} cm fit along each side of the free floor.`,
    steps:[['Find the area of the whole floor and the block.',`${L} × ${B} = ${L*B} cm² and ${bl} × ${bb} = ${bl*bb} cm²`],['Find the free floor area.',`${L*B} − ${bl*bb} = ${L*B-bl*bb} cm²`],['Each cube stands on a square of this size.',`${e} × ${e} = ${e*e} cm²`],['Find the cubes in one layer.',`${L*B-bl*bb} ÷ ${e*e} = ${per}`],['Find how many layers fit under the lid.',`${H} ÷ ${e} = ${layers} remainder ${H-layers*e}`],['Multiply.',`${per} × ${layers} = ${count}`]],
    slips:[{value:per,slip:'only one layer was counted',say:`That is one layer. The box is ${H} cm high, so there are more layers.`},{value:Math.ceil(L*B*H/(e*e*e)),slip:'the block was ignored',say:'The block takes up space. Cubes can only go in the free floor around it.'}]});
  }},

 {id:'p6-water-level-block',family:'read:p6-049',from:[12587,86693],title:'Water level around a block in a tank',objective:'Find the water level in a tank with a block in it, checking whether the block is covered, before and after it is moved.',skillIds:['P6.S.VOL.02','P5.S.VOL.04'],
  make:m=>{
   const v=m.variant(2),stepsFor=(V:number,base:number,fp:number,hz:number,lv:number,tag:string):Step[]=>{const low=V/(base-fp),cov=low>=hz;return [[`${tag}Try the free floor area round the solid first.`,`${num(V)} ÷ (${base} − ${fp}) = ${Number.isInteger(low)?low:'about '+low.toFixed(2)} cm`],[cov?`This is not lower than the solid (${hz} cm), so it is covered. Add its volume to the water and divide by the whole base.`:`This is lower than the solid (${hz} cm), so it is not covered, and this is the water height.`,cov?`(${num(V)} + ${fp*hz}) ÷ ${base} = ${plain(lv)} cm`:`${plain(lv)} cm`]];};
   if(v===0){
    const d=m.r.pick(flatCases());
    const {L,B,x,y,z,V,a,b}=d,tall=Math.max(a,b,y,z)+6,base=L*B;
    return m.pair({ask:'(a) What is the height of the water when the block lies as first placed? (b) What is the height of the water after the block is turned?',
     context:[`A tank has a base ${L} cm by ${B} cm and is ${tall} cm high. It holds ${num(V)} cm³ of water, and the water does not spill.`,`A solid block measures ${x} cm by ${y} cm by ${z} cm. At first it rests on its ${x} cm by ${y} cm face, on the bottom of the tank. Then it is turned to rest on its ${x} cm by ${z} cm face.`],
     clue:'First check whether the water is higher than the block. If it is not, the water fills only the floor space round the block.',start:'If the block is not covered, divide the water by the free floor area: the tank base take away the block’s face.',
     steps:[...stepsFor(V,base,x*y,z,a,'(a) '),...stepsFor(V,base,x*z,y,b,'(b) ')]},pairOf(a,b),['(a) Height first (cm)','(b) Height after turning (cm)']);
   }
   const d0=m.r.pick(stackCases()),tt=m.r.pick([2,3,4,5,6,8,10].filter(t=>d0.V%t===0&&d0.V/t>=20&&d0.V/t<=900)),d={...d0,t:tt,rate:d0.V/tt};
   const {L,B,z,side,t,rate,a,b}=d,V=rate*t,base=L*B,fp=side*side,tall=2*z+a+8;
   return m.pair({ask:'(a) What is the height of the water in the tank? (b) The top cuboid is taken out. What is the height of the water now?',
    context:[`A tank has a base ${L} cm by ${B} cm and is ${tall} cm high. Two identical cuboids stand one on top of the other on the bottom of the tank. Each cuboid has a square base ${side} cm by ${side} cm and is ${z} cm tall.`,`Water flows into the tank for ${t} minutes at ${rate} cm³ per minute. The tank does not overflow.`],
    clue:'Find the volume of water first. Then decide whether the cuboids are covered before choosing how to divide.',start:`Water flowed in for ${t} minutes at ${rate} cm³ each minute.`,
    steps:[['Find the volume of the water.',`${rate} × ${t} = ${num(V)} cm³`],...stepsFor(V,base,fp,2*z,a,'(a) '),...stepsFor(V,base,fp,z,b,'(b) ')]},pairOf(a,b),['(a) Height with two cuboids (cm)','(b) Height with one cuboid (cm)']);
  }},

 {id:'p6-ribbon-round-box',family:'read:p6-066',from:[85725,100134],title:'Ribbon tied round a box, with a bow',objective:'Find the ribbon length from the box edges it crosses, or the bow from the ribbon used.',skillIds:['P3.S.MEASURE.03','P5.S.DEC.02'],
  make:m=>{
   const v=m.variant(3),d=m.until(()=>({L:m.r.int(8,16)*5,B:m.r.int(5,12)*5,H:m.r.int(3,9)*5,bow:m.r.pick([20,25,30,40,50,60,90]),lp:m.r.int(0,2)}),x=>x.B<x.L&&x.H<x.B+20);
   const {L,B,H,bow}=d,E:Record<string,number>={L,B,H};
   const box=`A box is ${L} cm long, ${B} cm wide and ${H} cm high.`;
   if(v===2){
    const wayA=2*(L+H),wayB=2*(B+H),total=wayA+wayB+bow;
    return m.ask({ask:'What length of ribbon is needed altogether? Give your answer in metres.',answer:mFmt(total),unit:'m',
     context:[box,'A ribbon goes round the box twice. The first loop goes lengthways: over the top, down both ends and under the bottom. The second loop goes sideways: across the top, down both long sides and under the bottom.',`${bow} cm of ribbon is also needed for the bow.`],
     clue:'Each loop crosses two different edges of the box, and crosses each of them twice.',start:'Write down which two edges the first loop crosses, and which two the second loop crosses.',
     steps:[['The first loop crosses the length and the height, each twice.',`2 × ${L} + 2 × ${H} = ${wayA} cm`],['The second loop crosses the width and the height, each twice.',`2 × ${B} + 2 × ${H} = ${wayB} cm`],['Add the bow.',`${wayA} + ${wayB} + ${bow} = ${total} cm`],['Change to metres.',`${total} cm = ${mFmt(total)} m`]]});
   }
   const lp=LOOPS[d.lp],loop=2*(E[lp.a]+E[lp.b]);
   if(v===0)return m.ask({ask:'What length of ribbon is needed altogether? Give your answer in metres.',answer:mFmt(loop+bow),unit:'m',
    context:[box,`A ribbon goes once ${lp.text}.`,`${bow} cm of ribbon is also needed for the bow.`],
    clue:'The loop crosses two different edges of the box, and crosses each of them twice.',start:`Find the two edges the loop crosses. Count each one twice.`,
    steps:[[`The loop crosses the ${lp.a==='L'?'length':lp.a==='B'?'width':'height'} and the ${lp.b==='B'?'width':'height'}, each twice.`,`2 × ${E[lp.a]} + 2 × ${E[lp.b]} = ${loop} cm`],['Add the bow.',`${loop} + ${bow} = ${loop+bow} cm`],['Change to metres.',`${loop+bow} cm = ${mFmt(loop+bow)} m`]],
    slips:[{value:mFmt(loop),slip:'the bow was left out',say:'That is the loop only. Add the ribbon for the bow.'},{value:mFmt(E[lp.a]+E[lp.b]+bow),slip:'each edge was counted once',say:'The ribbon crosses each of the two edges twice, on the top and on the bottom.'}]});
   const used=loop+bow;
   return m.ask({ask:'How many centimetres of ribbon were used for the bow?',answer:bow,unit:'cm',
    context:[box,`A ribbon goes once ${lp.text}.`,`${mFmt(used)} m of ribbon was used altogether, including the bow.`],
    clue:'Find the length of the loop round the box first. The rest of the ribbon is the bow.',start:`The loop crosses two edges of the box, each twice. Change ${mFmt(used)} m to centimetres.`,
    steps:[[`The loop crosses the ${lp.a==='L'?'length':lp.a==='B'?'width':'height'} and the ${lp.b==='B'?'width':'height'}, each twice.`,`2 × ${E[lp.a]} + 2 × ${E[lp.b]} = ${loop} cm`],['Change the total to centimetres.',`${mFmt(used)} m = ${used} cm`],['Take away the loop.',`${used} − ${loop} = ${bow} cm`]],
    slips:[{value:used-(E[lp.a]+E[lp.b]),slip:'each edge was counted once',say:'The ribbon crosses each of the two edges twice.'}]});
  }},

 {id:'p6-road-markings',family:'read:p6-067',from:[25801,6413],title:'Road markings with gaps: whole markings and the last part',objective:'Count whole markings in a road where each marking is followed by a gap, and describe the last part-painted marking.',skillIds:['P3.S.MEASURE.03','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(3);
   if(v<2){
    const mk=m.r.pick([2,3,4,5]),g=m.r.pick([2,3,4,5,6]),u=m.r.int(12,60),e=m.r.int(1,mk-1),D=u*(mk+g)+e;
    const ctx=[`A road is ${num(D)} m long. White markings, each ${mk} m long, are painted along it. The first marking starts at the beginning of the road, and every marking is followed by a gap of ${g} m.`,`The last marking is only partly painted, because the road ends.`];
    const steps:Step[]=[['One marking and one gap together make a repeating unit.',`${mk} + ${g} = ${mk+g} m`],['See how many whole units fit in the road.',`${num(D)} ÷ ${mk+g} = ${u} remainder ${e}`],['Every whole unit has one whole marking.',`${u} whole markings`],['What is left is painted as part of one more marking.',`${e} m`]];
    if(v===0)return m.pair({ask:'(a) How many markings are fully painted? (b) What is the length of the last marking that is not fully painted?',context:ctx,clue:'Treat one marking and one gap as one repeating unit. Divide the road by it.',start:`Add ${mk} m and ${g} m to find the length of one unit.`,steps},pairOf(u,e),['(a) Whole markings','(b) Last marking (m)']);
    return m.ask({ask:`What fraction of a fully painted marking is the last marking? Give your answer in the simplest form.`,answer:fraction(e,mk),context:ctx,extra:{requireSimplified:true},clue:'Find the length of the last marking, then compare it with a whole marking.',start:`Divide the road by the length of one marking plus one gap, and see what is left.`,
     steps:[...steps.slice(0,2),['The remainder is the last marking.',`${e} m`],['Compare it with a whole marking.',`${e} ÷ ${mk} = ${fraction(e,mk)}`]],
     slips:[{value:fraction(e,g),slip:'the gap was used instead of the marking',say:`A whole marking is ${mk} m long, not ${g} m.`}]});
   }
   const mk=m.r.pick([1,2,3]),g1=m.r.pick([1,2]),g2=m.r.pick([3,4,5]),k1=m.r.int(5,15),k2=m.r.int(8,25),S1=k1*(mk+g1)-g1,S2=k2*(mk+g2)-g2;
   return m.ask({ask:'How many markings are painted altogether on the two parts of the road?',answer:k1+k2,
    context:[`White markings, each ${mk} m long, are painted along two parts of a road. A junction separates the two parts.`,`The first part is ${S1} m long, and its markings are ${g1} m apart. The second part is ${S2} m long, and its markings are ${g2} m apart.`,'Each part starts and ends with a marking. “Apart” means the gap between the end of one marking and the start of the next.'],
    clue:'Work out each part on its own. In each part, one marking and one gap make a repeating unit, but the last marking has no gap after it.',start:`In the first part, add one gap of ${g1} m to the road length so that every marking has a gap after it.`,
    steps:[['First part: add one gap so every marking has a gap, then divide by one unit.',`(${S1} + ${g1}) ÷ (${mk} + ${g1}) = ${k1}`],['Second part: do the same.',`(${S2} + ${g2}) ÷ (${mk} + ${g2}) = ${k2}`],['Add.',`${k1} + ${k2} = ${k1+k2}`]],
    slips:[{value:Math.floor(S1/(mk+g1))+Math.floor(S2/(mk+g2)),slip:'the last marking in each part was missed',say:'Each part ends with a marking that has no gap after it. Add one gap to each length before dividing.'}]});
  }},

 {id:'p6-pins-rectangle',family:'read:p6-068',from:[1041,50607],title:'Equally spaced pins or holes on a rectangular board',objective:'Use area or perimeter to find a side, then use the spacing or the count of pins or holes to find the missing number.',skillIds:['P4.S.AREA.01','P4.S.MD.03'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const sb=m.r.pick([10,12,15,20,25]),nb=m.r.int(3,6),sl=m.r.pick([8,9,14,16,18,24,30]),nl=m.r.int(4,10),b=sb*nb,L=sl*nl,N=2*(nb+nl);
    return m.ask({ask:'What is the distance between two neighbouring pins along the length?',answer:sl,unit:'cm',
     context:[`A rectangular board has an area of ${num(L*b)} cm² and a breadth of ${b} cm. There is a pin at each corner, and ${N} pins altogether along its edges.`,`The pins along each breadth are ${sb} cm apart. The pins along each length are also equally spaced, but at a different distance.`],
     clue:'Find the length first. Count the gaps between pins along the whole edge, then see how many gaps are on the lengths.',start:`Divide the area by the breadth to find the length. A closed loop of ${N} pins has ${N} gaps.`,
     steps:[['Find the length.',`${num(L*b)} ÷ ${b} = ${L} cm`],['Find the gaps along one breadth.',`${b} ÷ ${sb} = ${nb}`],['A closed loop has as many gaps as pins. Take away the gaps on the two breadths.',`${N} − ${nb} − ${nb} = ${N-2*nb}`],['Share the rest between the two lengths.',`${N-2*nb} ÷ 2 = ${nl} gaps along one length`],['Divide the length by the gaps.',`${L} ÷ ${nl} = ${sl} cm`]],
     slips:[{value:L/(N/2),slip:'half the pins were used for one length',say:'Some of the pins are on the breadth. Take those gaps away first.'}]});
   }
   const d=m.r.pick([1,2,3]),w=m.r.pick([1,2]),n=m.r.int(6,12),k=m.r.int(3,n-1),L=(n+1)*d+n*w,B=(k+1)*d+k*w,P=2*(L+B);
   return m.ask({ask:'How many holes are there along the breadth?',answer:k,
    context:[`A rectangular board has a perimeter of ${P} cm. Round holes, each ${w} cm across, are made in rows and columns over the board.`,`There are ${n} holes along its length. The distance between neighbouring holes, and from the holes to the edges of the board, is ${d} cm everywhere.`],
    clue:'Find the length from the holes and the gaps beside them. Then use the perimeter to find the breadth.',start:`Along the length there are ${n} holes and ${n+1} gaps, because there is a gap at each end.`,
    steps:[['Find the length.',`${n} × ${w} + ${n+1} × ${d} = ${L} cm`],['The perimeter is twice length plus breadth, so find the breadth.',`${P} ÷ 2 − ${L} = ${B} cm`],['Along the breadth, each hole comes with one gap. One more gap is at the end.',`(${B} − ${d}) ÷ (${w} + ${d}) = ${k}`]],
    slips:[{value:B/(w+d),slip:'the extra gap at the end was forgotten',say:'There is one more gap than there are holes along the breadth. Take it away first.'}]});
  }},

 {id:'p6-ribbon-marked-frames',family:'read:p6-069',from:[49429,49430],title:'Ribbons marked into equal parts, then rolls for frames',objective:'Use marks to find the number of equal parts on a ribbon, build the ribbon needed for frames, then round up to whole rolls.',skillIds:['P3.S.MEASURE.03','P4.S.MD.03'],
  make:m=>{
   const [a,b]=m.r.pick([['A','B'],['P','Q']]) as [string,string];
   const d=m.until(()=>({ma:m.r.int(4,9),mb:m.r.int(4,9),ua:m.r.int(6,18),ub:m.r.int(6,18),p:m.r.int(2,5),q:m.r.int(2,5),f:m.r.int(2,6),R:m.r.pick([2,3,4,5])}),x=>x.ma!==x.mb&&(2*x.p*x.ua+2*x.q*x.ub)*x.f%(100*x.R)!==0&&Math.ceil((2*x.p*x.ua+2*x.q*x.ub)*x.f/(100*x.R))>=2&&Math.ceil((2*x.p*x.ua+2*x.q*x.ub)*x.f/(100*x.R))<=8);
   const {ma,mb,ua,ub,p,q,f,R}=d,LA=(ma+1)*ua,LB=(mb+1)*ub,one=2*p*ua+2*q*ub,all=one*f,rolls=Math.ceil(all/(100*R));
   return m.pair({ask:'(a) How many centimetres of ribbon are needed for one frame? (b) What is the least number of rolls she must buy for all the frames?',
    context:[`Ribbon ${a} is ${LA} cm long. It has ${ma} buttons along it. They are placed so that the ribbon is divided into equal parts.`,`Ribbon ${b} is ${LB} cm long. It has ${mb} buttons along it, which also divide it into equal parts.`,`For one frame, Mrs Tan cuts 2 pieces from Ribbon ${a}, each ${p} parts long, and 2 pieces from Ribbon ${b}, each ${q} parts long. She makes ${f} frames. Ribbon is sold in rolls of ${R} m.`],
    clue:'Buttons are at the cuts between parts, so the number of parts is one more than the number of buttons.',start:`Ribbon ${a} has ${ma} buttons. Add 1 to find how many equal parts it has.`,
    steps:[[`Find the length of one part of Ribbon ${a}.`,`${LA} ÷ ${ma+1} = ${ua} cm`],[`Find the length of one part of Ribbon ${b}.`,`${LB} ÷ ${mb+1} = ${ub} cm`],['Find the ribbon in one frame.',`2 × ${p} × ${ua} + 2 × ${q} × ${ub} = ${2*p*ua} + ${2*q*ub} = ${one} cm`],[`Find the ribbon for ${f} frames.`,`${one} × ${f} = ${all} cm`],['A roll is this long.',`${R} m = ${100*R} cm`],['Divide, then round up to whole rolls.',`${all} ÷ ${100*R} = ${plain(all/(100*R))}, so ${rolls} rolls`]]},pairOf(one,rolls),['(a) Ribbon for one frame (cm)','(b) Rolls needed']);
  }},

 {id:'p6-cubes-large-and-small',family:'read:p6-085',from:[31398,33543],title:'Box packed with large and small cubes',objective:'Use the bottom layer and the edge ratio of two cube sizes to count the small cubes in a box filled to the brim.',skillIds:['P6.S.VOL.01','P6.S.VOL.02'],
  make:m=>{
   const v=m.variant(2),k=m.r.pick([2,3]),word=k===2?'twice':'3 times';
   const d=m.until(()=>({a:m.r.int(1,3),dd:m.r.int(1,2),c:m.r.int(1,3),h:m.r.int(2,5)}),x=>(v===0||x.c*k*k>x.a)&&x.a*x.dd*x.h<=12&&![x.a*x.dd,x.c*k*x.dd].includes(v===0?x.c*k*x.dd*k*x.h:(x.a*x.dd*x.h)+x.c*k*x.dd*k*x.h));
   const {a,dd,c,h}=d,X=a*dd,Y=c*k*dd,T=X*h,smallAll=Y*k*h,S=smallAll-T;
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,a*k+c,dd*k)}];
   for(let i=0;i<a;i++)for(let j=0;j<dd;j++)items.push({k:'poly',p:rect(i*k,j*k,k,k),fill:'b'});
   for(let i=0;i<c;i++)for(let j=0;j<dd*k;j++)items.push({k:'poly',p:rect(a*k+i,j,1,1),fill:'a'});
   const pic=figure(`The bottom layer of a box seen from above. The gold squares are large cubes and the green squares are small cubes. There ${X===1?'is':'are'} ${X} large ${X===1?'cube':'cubes'} and ${Y} small ${Y===1?'cube':'cubes'}.`,items);
   const base:string[]=[`A large cube has an edge ${word} as long as the edge of a small cube.`,'Cubes of the same size are stacked on top of each other, with no gaps, and the box is filled exactly to the top. The picture shows the cubes in the bottom layer, seen from above.'];
   if(v===0){
    return m.ask({ask:'How many small cubes are in the box?',answer:smallAll,context:[...base,`There are ${T} large cubes in the box.`],picture:pic,
     clue:'The same height is filled by the large cubes and by the small cubes. A large cube is as tall as several small cubes stacked up.',start:`Count the large cubes in one layer, then divide ${T} by it to find how many large cubes are stacked.`,
     steps:[['Count the large cubes in the bottom layer.',`${X}`],['Find how many large cubes are stacked in each column.',`${T} ÷ ${X} = ${h}`],[`Each large cube is as tall as ${k} small cubes, so a small-cube column is ${k} times as high.`,`${h} × ${k} = ${k*h}`],['Count the small cubes in the bottom layer.',`${Y}`],['Multiply.',`${Y} × ${k*h} = ${smallAll}`]],
     slips:[{value:Y*h,slip:'small cubes were stacked as high as large cubes',say:`A small cube is only 1/${k} as tall as a large cube, so a small-cube column has ${k} times as many cubes.`}]});
   }
   const total=T+smallAll;
   return m.ask({ask:'How many cubes are in the box altogether?',answer:total,context:[...base,`There are ${S} more small cubes than large cubes in the box.`],picture:pic,
    clue:'Use the difference between the two kinds of cube to find how many layers of large cubes there are.',start:`Count the cubes of each kind in the bottom layer. A column of small cubes is ${k} times as many as a column of large cubes.`,
    steps:[['Count the large cubes in the bottom layer.',`${X}`],['Count the small cubes in the bottom layer.',`${Y}`],[`In the height of one large cube there are ${k} layers of small cubes. Compare the number of cubes in that height.`,`${Y} × ${k} − ${X} = ${Y*k-X} more small cubes for each layer of large cubes`],['Find how many large-cube layers there are.',`${S} ÷ ${Y*k-X} = ${h}`],['Find the large cubes.',`${X} × ${h} = ${T}`],['Find the small cubes.',`${Y} × ${k} × ${h} = ${smallAll}`],['Add.',`${T} + ${smallAll} = ${total}`]]});
  }},

 {id:'p6-thick-walled-tank',family:'read:p6-086',from:[98843,98815],title:'Tank with thick walls: capacity and overflow',objective:'Find the inside size of a tank with thick walls, then the water that overflows when more flows in.',skillIds:['P6.S.VOL.02','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(2);
   const d=m.until(()=>({li:m.r.int(16,40),bi:m.r.int(10,28),hi:m.r.int(14,36),t:m.r.pick([1,2,3]),bs:m.r.pick([1,2]),r:v===0?m.r.pick([20,25,30,40,50]):m.r.pick([1.5,2,2.5,3,4]),T:m.r.pick([10,15,20,25,30])}),x=>{const cap=x.li*x.bi*x.hi,flow=v===0?x.r*60*x.T:x.r*1000*x.T;return flow>cap&&flow<=cap*1.8&&cap<=40000;});
   const {li,bi,hi,t,bs,r,T}=d,L=li+2*t,B=bi+2*t,H=hi+bs,cap=li*bi*hi,flow=v===0?r*60*T:r*1000*T;
   const rate=v===0?`${r} cm³ per second`:`${plain(r)} ℓ per minute`;
   return m.pair({ask:'(a) How much water can the tank hold? (b) How much water overflows?',
    context:[`The outside of a tank measures ${L} cm long, ${B} cm wide and ${H} cm high. Its walls are ${t} cm thick and its base is ${bs} cm thick. The top is open.`,`The tank is empty at first. Water flows in at ${rate} for ${T} minutes.`],
    clue:'The water fills only the space inside. Take the thickness off both ends of each length first.',start:`Each wall is ${t} cm thick, and there is a wall at both ends of the length and of the width.`,
    steps:[['Find the inside length.',`${L} − ${t} − ${t} = ${li} cm`],['Find the inside width.',`${B} − ${t} − ${t} = ${bi} cm`],['The top is open, so only the base is taken off the height.',`${H} − ${bs} = ${hi} cm`],['(a) Multiply to find the capacity.',`${li} × ${bi} × ${hi} = ${num(cap)} cm³`],...(v===0?[['Change the time to seconds.',`${T} × 60 = ${T*60} s`],['Find the water that flows in.',`${r} × ${T*60} = ${num(flow)} cm³`]] as Step[]:[['Find the water that flows in, in litres.',`${plain(r)} × ${T} = ${plain(r*T)} ℓ`],['Change litres to cm³.',`${plain(r*T)} ℓ = ${plain(r*T)} × 1,000 = ${num(flow)} cm³`]] as Step[]),['(b) Take away the capacity.',`${num(flow)} − ${num(cap)} = ${num(flow-cap)} cm³`]]},pairOf(cap,flow-cap),['(a) Capacity (cm³)','(b) Overflow (cm³)']);
  }},

 {id:'p6-smallest-cube-built',family:'read:p6-087',from:[18925,39890],title:'Smallest cube built from large and small cubes',objective:'Find the fewest small cubes needed, with some large cubes, to build a bigger cube, and then an edge from its volume.',skillIds:['P6.S.VOL.01','P6.S.VOL.03'],
  make:m=>{
   const k=m.r.pick([2,3]),n=m.r.pick(k===2?[3,4,5,6,7,10,12,15,20,24,25]:[2,3,4,5,6,7,9,12,20,26]),e=m.r.int(1,4),mm=Math.ceil(Math.cbrt(n-1e-9)),s=k*mm,small=s*s*s-n*k*k*k,V=(s*e)**3,w=k===2?'half':'one third';
   return m.pair({ask:'(a) What is the least number of small cubes needed? (b) What is the length of an edge of a small cube?',
    context:[`The edge of a small cube is ${w} the edge of a large cube.`,`Zara wants to build a new, bigger cube with ${n} large cubes and the fewest small cubes possible. There must be no gaps, and no cubes sticking out. The volume of the new cube is ${num(V)} cm³.`],
    clue:'Measure everything in small cubes. A cube has the same number of cubes along each edge, and every large cube must fit inside.',start:`One large cube is ${k} small cubes long, so it takes ${k} × ${k} × ${k} small cubes to fill.`,
    steps:[['Find how many small cubes fill one large cube.',`${k} × ${k} × ${k} = ${k**3}`],[`Find how many small cubes the ${n} large cubes fill.`,`${n} × ${k**3} = ${n*k**3}`],[`The new cube must have ${mm} large cubes along each edge, since ${(mm-1)**3} is too few and ${mm**3} is enough to hold ${n}.`,`${mm} × ${mm} × ${mm} = ${mm**3} large cubes`],['The new cube has this many small cubes along each edge.',`${mm} × ${k} = ${s}`],['Find the small cubes in the new cube.',`${s} × ${s} × ${s} = ${s**3}`],['(a) Take away the small cubes taken up by the large cubes.',`${s**3} − ${n*k**3} = ${small}`],['(b) Find the edge of the new cube from its volume. Think of the number that gives the volume when used three times.',`${s*e} × ${s*e} × ${s*e} = ${num(V)}`],['Divide by the number of small cubes along an edge.',`${s*e} ÷ ${s} = ${e} cm`]]},pairOf(small,e),['(a) Small cubes','(b) Edge of a small cube (cm)']);
  }},

 {id:'p6-ball-rolling-round',family:'read:p6-113',from:[74859],title:'Distance a ball’s centre travels rolling round the outside',objective:'Add the straight parts and the curved parts of the path of a ball rolling round the outside of a shape.',skillIds:['P6.S.CIRCLE.01','P6.S.CIRCLE.03'],
  make:m=>{
   const v=m.variant(2),D=m.r.pick([4,6,7,8,10,12,14]),r=D/2;
   if(v===0){
    const L=m.r.int(4,12)*5,B=m.r.int(3,8)*5,path=2*(L+B)+3.14*D;
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,L,B),fill:'a'},{k:'line',p:[[0,-r],[L,-r]],dash:true},{k:'arc',c:[L,0],r,from:-90,to:0,dash:true},{k:'line',p:[[L+r,0],[L+r,B]],dash:true},{k:'arc',c:[L,B],r,from:0,to:90,dash:true},{k:'line',p:[[L,B+r],[0,B+r]],dash:true},{k:'arc',c:[0,B],r,from:90,to:180,dash:true},{k:'line',p:[[-r,B],[-r,0]],dash:true},{k:'arc',c:[0,0],r,from:180,to:270,dash:true},{k:'circle',c:[L/2,-r],r,fill:'c'},{k:'side',a:[0,B],b:[L,B],t:`${L} cm`},{k:'side',a:[0,0],b:[0,B],t:`${B} cm`,flip:true}];
    return m.ask({ask:'How far does the centre of the ball travel? Take π = 3.14.',answer:path,unit:'cm',
     context:[`A ball with a diameter of ${D} cm rolls once all the way round the outside of a rectangular block that is ${L} cm by ${B} cm. It stays touching the block, and ends where it started.`],
     picture:figure(`A rectangular block ${L} cm by ${B} cm with a ball of diameter ${D} cm touching its lower edge. A dashed line shows the path of the ball’s centre round the block.`,items),
     clue:'The centre stays the same distance from the block. On the straight sides it moves the same length as the side. At each corner it moves along a quarter circle.',start:`The ball’s radius is ${D} ÷ 2 cm. The four corner arcs together make one whole circle with that radius.`,
     steps:[['Find the straight parts of the path.',`2 × ${L} + 2 × ${B} = ${2*(L+B)} cm`],['The four quarter circles make one circle with the ball’s radius. Its distance round is the circle’s circumference.',`3.14 × ${D} = ${plain(3.14*D)} cm`],['Add.',`${2*(L+B)} + ${plain(3.14*D)} = ${plain(path)} cm`]],
     slips:[{value:2*(L+B),slip:'the curved parts were left out',say:'At each corner the centre moves along an arc. Add the arcs.'}]});
   }
   const {a,b}=m.until(()=>({a:m.r.int(3,9)*D,b:m.r.int(2,6)*D}),z=>z.a!==z.b),path=2*(a+b)+6.28*D,R=D;
   const items:FigureItem[]=[];
   for(const c of [[0,0],[a,0],[a,b],[0,b]] as Pt[])items.push({k:'circle',c,r,fill:'a'});
   items.push({k:'line',p:[[0,-R],[a,-R]],dash:true},{k:'arc',c:[a,0],r:R,from:-90,to:0,dash:true},{k:'line',p:[[a+R,0],[a+R,b]],dash:true},{k:'arc',c:[a,b],r:R,from:0,to:90,dash:true},{k:'line',p:[[a,b+R],[0,b+R]],dash:true},{k:'arc',c:[0,b],r:R,from:90,to:180,dash:true},{k:'line',p:[[-R,b],[-R,0]],dash:true},{k:'arc',c:[0,0],r:R,from:180,to:270,dash:true},{k:'circle',c:[a/2,-R],r,fill:'c'},{k:'side',a:[0,b],b:[a,b],t:`${a} cm`},{k:'side',a:[0,0],b:[0,b],t:`${b} cm`,flip:true});
   return m.ask({ask:'How far does the centre of the moving ball travel? Take π = 3.14.',answer:path,unit:'cm',
    context:[`Four identical balls, each with a diameter of ${D} cm, are fixed in the corners of a rectangle. The distances between their centres are ${a} cm and ${b} cm.`,`A fifth ball, identical to the others, rolls once all the way round the outside of the four fixed balls. It stays touching them, and ends where it started.`],
    picture:figure(`Four fixed balls of diameter ${D} cm at the corners of a rectangle whose centres are ${a} cm by ${b} cm apart. A moving ball touches the lower fixed balls. A dashed line shows the path of its centre.`,items),
    clue:'The moving ball’s centre stays one ball-diameter away from the centre of the fixed ball it is touching. So its centre moves along arcs with that radius.',start:`The moving centre is ${D} cm from a fixed centre when they touch, so each corner arc has radius ${D} cm.`,
    steps:[['Find the straight parts of the path. They are as long as the sides of the rectangle of centres.',`2 × ${a} + 2 × ${b} = ${2*(a+b)} cm`],[`The four quarter circles make one circle of radius ${D} cm.`,`2 × 3.14 × ${D} = ${plain(6.28*D)} cm`],['Add.',`${2*(a+b)} + ${plain(6.28*D)} = ${plain(path)} cm`]],
    slips:[{value:2*(a+b)+3.14*D,slip:'the arc radius was the ball’s radius',say:'The two balls touch, so the centres are a whole diameter apart. That is the radius of each arc.'}]});
  }},

 {id:'p6-midpoint-chain',family:'read:p6-114',from:[61297],title:'A chain of midpoints along a line',objective:'Use midpoints one after another to find the length of a whole line.',skillIds:['P4.S.MD.03','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(4),x=m.r.pick([4,5,6,8,10,12,14,15,16,20,24]);
   const sets=[
    {lines:['B is the midpoint of AC.','C is the midpoint of BD.','D is the midpoint of BE.'],q:'AE',mul:5,work:[['B is the midpoint of AC, so BC = AB.',`BC = ${x} cm`],['C is the midpoint of BD, so BD is twice BC.',`BD = 2 × ${x} = ${2*x} cm`],['D is the midpoint of BE, so BE is twice BD.',`BE = 2 × ${2*x} = ${4*x} cm`],['Add AB.',`AE = ${x} + ${4*x} = ${5*x} cm`]]},
    {lines:['B is the midpoint of AC.','C is the midpoint of BD.','D is the midpoint of AE.'],q:'AE',mul:6,work:[['B is the midpoint of AC, so BC = AB.',`AC = 2 × ${x} = ${2*x} cm`],['C is the midpoint of BD, so CD = BC.',`CD = ${x} cm`],['Find AD.',`AD = ${2*x} + ${x} = ${3*x} cm`],['D is the midpoint of AE, so AE is twice AD.',`AE = 2 × ${3*x} = ${6*x} cm`]]},
    {lines:['B is the midpoint of AC.','C is the midpoint of BD.','D is the midpoint of BE.'],q:'CE',mul:3,work:[['B is the midpoint of AC, so BC = AB.',`BC = ${x} cm`],['C is the midpoint of BD, so BD is twice BC.',`BD = ${2*x} cm`],['D is the midpoint of BE, so BE is twice BD.',`BE = ${4*x} cm`],['Take BC from BE.',`CE = ${4*x} − ${x} = ${3*x} cm`]]},
    {lines:['B is the midpoint of AC.','C is the midpoint of AD.','D is the midpoint of CE.'],q:'AE',mul:6,work:[['B is the midpoint of AC, so AC is twice AB.',`AC = 2 × ${x} = ${2*x} cm`],['C is the midpoint of AD, so AD is twice AC.',`AD = 2 × ${2*x} = ${4*x} cm`],['D is the midpoint of CE, so DE = CD.',`CD = ${4*x} − ${2*x} = ${2*x} cm, so DE = ${2*x} cm`],['Add AD and DE.',`AE = ${4*x} + ${2*x} = ${6*x} cm`]]}][v];
   return m.ask({ask:`What is the length of ${sets.q}?`,answer:sets.mul*x,unit:'cm',
    context:[`A, B, C, D and E are points on a straight line, in that order.`,`AB is ${x} cm long.`,...sets.lines],
    picture:figure(`A line from A to B, ${x} cm long. The other points are further along the line, in order.`,[{k:'line',p:[[0,0],[x,0]]},{k:'dot',at:[0,0]},{k:'dot',at:[x,0]},{k:'text',at:[0,0],t:'A',dy:-12},{k:'text',at:[x,0],t:'B',dy:-12},{k:'side',a:[0,0],b:[x,0],t:`${x} cm`,flip:true}]),
    clue:'A midpoint cuts a line into two equal halves. Use each fact to find the next length.',start:`Start with AB = ${x} cm and use the first midpoint to find BC.`,
    steps:sets.work as Step[]});
  }},

 {id:'p6-row-two-gaps',family:'read:p6-115',from:[29458],title:'A row with two different gaps',objective:'Count each kind of gap in a row of two kinds of people and find the total length of the row.',skillIds:['P4.S.MD.03','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(2),b=m.r.int(3,7),k=m.r.int(2,4),gg=m.r.pick([40,50,60,80]),gb=m.r.pick([90,100,120,150]),g=(b-1)*k+(v?2:0);
   const ggn=(b-1)*(k-1),gbn=2*(b-1)+(v?2:0),len=ggn*gg+gbn*gb;
   return m.ask({ask:'How long is the row, from the first child to the last? Give your answer in metres.',answer:mFmt(len),unit:'m',
    context:[`${g} girls and ${b} boys stand in a straight row. No two boys stand next to each other, and exactly ${k} girls stand between every two boys. ${v?'There is a girl at each end of the row.':'There is a boy at each end of the row.'}`,`Two girls who stand next to each other are ${gg} cm apart. A girl and a boy who stand next to each other are ${gb} cm apart.`],
    clue:'Sort the gaps into two kinds: girl and girl, and girl and boy. Count each kind, then add up the lengths.',start:`Between two boys the row looks like B ${Array(k).fill('G').join(' ')} B. Count the gaps between neighbours there.`,
    steps:[[`Between two boys there are ${k} girls. Find the gaps in one such part.`,`${k-1} girl-and-girl gaps and 2 girl-and-boy gaps`],[`There are ${b-1} such parts. Count the gaps of each kind.`,`${b-1} × ${k-1} = ${ggn} girl-and-girl gaps`],...(v?[['There is also a girl at each end, so there are 2 more girl-and-boy gaps.',`${b-1} × 2 + 2 = ${gbn} girl-and-boy gaps`]] as Step[]:[[`Count the girl-and-boy gaps.`,`${b-1} × 2 = ${gbn} girl-and-boy gaps`]] as Step[]),['Add the lengths.',`${ggn} × ${gg} + ${gbn} × ${gb} = ${len} cm`],['Change to metres.',`${len} cm = ${mFmt(len)} m`]]});
  }},

 {id:'p6-two-rows-count-difference',family:'read:p6-116',from:[102806],title:'Two rows along the same path with a difference in numbers',objective:'Use the difference in the number of things in two equally spaced rows to find the length of the path.',skillIds:['P4.S.MD.03','P4.S.FACT.02'],
  make:m=>{
   const v=m.variant(2),[A,B]=m.r.pick([['wooden post','metal post'],['tree','lamp post']]),d=m.until(()=>{const a=m.r.pick([20,25,30,40,50,60]),b=m.r.pick([30,40,50,60,75,80,90]),t=m.r.int(1,6);return {a,b,t};},x=>{if(x.a>=x.b)return false;const l=x.a*x.b/gcd2(x.a,x.b),X=l*x.t,diff=X/x.a-X/x.b;return X>=600&&X<=6000&&diff>=4&&diff<=40;});
   const {a,b,t}=d,l=a*b/gcd2(a,b),X=l*t,diff=X/a-X/b,na=X/a+1,nb=X/b+1;
   return m.ask({ask:v===0?`How many ${A}s and ${B}s are there altogether?`:'How long is the path? Give your answer in metres.',answer:v===0?na+nb:mFmt(X),unit:v===0?undefined:'m',
    context:[`Along a straight path there are two rows: one of ${A}s and one of ${B}s. Each row has one at both ends of the path.`,`The ${A}s are ${a} cm apart, and the ${B}s are ${b} cm apart. There are ${diff} more ${A}s than ${B}s.`],
    clue:'Think of the same length as a number of gaps in each row. The row with the smaller spacing has more gaps. Both rows have one more object than gaps.',start:`Each row has one more object than gaps. So the difference in the number of ${A}s and ${B}s is the same as the difference in the number of gaps.`,
    steps:[[`There are ${diff} more gaps in the row of ${A}s.`,`${diff} gaps`],[`Find the path length that makes this difference. Try the length of a path that holds whole gaps of both ${a} cm and ${b} cm: ${l} cm. Count the gaps in each row.`,`${l} ÷ ${a} − ${l} ÷ ${b} = ${l/a} − ${l/b} = ${l/a-l/b}`],[`${diff} is ${diff/(l/a-l/b)} times as many gaps, so the path is ${diff/(l/a-l/b)} times as long.`,`${diff/(l/a-l/b)} × ${l} = ${X} cm`],...(v===0?[[`Count the ${A}s and ${B}s (one more than the gaps).`,`${X} ÷ ${a} + 1 = ${na}, ${X} ÷ ${b} + 1 = ${nb}`],['Add.',`${na} + ${nb} = ${na+nb}`]] as Step[]:[['Change to metres.',`${X} cm = ${mFmt(X)} m`]] as Step[])]});
  }},

 {id:'p6-round-tiles-bent-path',family:'read:p6-117',from:[30667],title:'Round tiles along three sides of a square',objective:'Count touching round tiles along a bent path, sharing the corner tiles, to find a tile diameter or a side length.',skillIds:['P4.S.MD.03','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(2),k=m.r.int(5,14),T=3*k-2,d=m.r.pick([20,25,30,40,50]),side=k*d;
   const items:FigureItem[]=[];
   for(let j=0;j<k;j++)items.push({k:'circle',c:[0.5,j+0.5],r:0.5,fill:'a'});
   for(let i=1;i<k;i++)items.push({k:'circle',c:[i+0.5,k-0.5],r:0.5,fill:'a'});
   for(let j=0;j<k-1;j++)items.push({k:'circle',c:[k-0.5,j+0.5],r:0.5,fill:'a'});
   const pic=figure(v===0?`Round tiles in one row along three sides of a square (left, top and right). Each tile touches the next. The outside length of each side is ${mFmt(side)} m.`:`Round tiles in one row along three sides of a square (left, top and right). Each tile touches the next. Each tile has a diameter of ${d} cm.`,[...items,v===0?{k:'side',a:[0,k],b:[k,k],t:`${mFmt(side)} m`,flip:true,bar:true}:{k:'side',a:[0,0],b:[1,0],t:`${d} cm`,flip:true,bar:true}]);
   const ctx=[`A footpath runs along three sides of a square garden. It is tiled with ${T} round tiles in one row. Each tile touches the next. A tile at a corner belongs to both sides.`];
   if(v===0)return m.ask({ask:'What is the diameter of each tile?',answer:d,unit:'cm',context:[...ctx,`The outside length of each of the three sides is ${mFmt(side)} m.`],picture:pic,
    clue:'Each side has the same number of tiles, but the two corner tiles are counted on two sides. Add the corner tiles back to find the tiles on one side.',start:`Three sides would count ${T} + 2 tiles if each corner tile were counted twice.`,
    steps:[['Two corner tiles are shared between two sides, so counting all three sides adds them twice.',`${T} + 2 = ${T+2}`],['Share between the three sides.',`${T+2} ÷ 3 = ${k} tiles on each side`],['Change the side to centimetres.',`${mFmt(side)} m = ${side} cm`],['Divide the side length by the tiles in a row.',`${side} ÷ ${k} = ${d} cm`]]});
   return m.ask({ask:'What is the outside length of each of the three sides? Give your answer in metres.',answer:mFmt(side),unit:'m',context:[...ctx,`Each tile has a diameter of ${d} cm.`],picture:pic,
    clue:'Each side has the same number of tiles, but the two corner tiles are counted on two sides.',start:'Add the two corner tiles back to the number of tiles, since each is on two sides.',
    steps:[['Add the two corner tiles back.',`${T} + 2 = ${T+2}`],['Share between the three sides.',`${T+2} ÷ 3 = ${k} tiles on each side`],['Multiply by the diameter.',`${k} × ${d} = ${side} cm`],['Change to metres.',`${side} cm = ${mFmt(side)} m`]]});
  }},

 {id:'p6-two-logs-sawn',family:'read:p6-118',from:[99381],title:'Two logs sawn in two ways into the same number of pieces',objective:'Use the ratio of the piece counts and the change in the leftover to find the length of a log.',skillIds:['P6.S.RATIO.03','P6.S.ALG.05'],
  make:m=>{
   const v=m.variant(2),[A,B]=m.r.pick([['A','B'],['P','Q']]) as [string,string];
   const d=m.until(()=>{const [p,q]=m.r.pick([[2,3],[3,4],[3,5],[2,5],[4,5]]) as [number,number],u=m.r.pick([10,15,20,30]),t=m.r.int(2,6),pb1=m.r.int(10,28)*5,pb2=m.r.int(10,28)*5,r1=m.r.int(1,20)*5,r2=r1+t*(q*pb1-p*pb2);return {p,q,u,t,pb1,pb2,r1,r2};},x=>x.r2>0&&x.r2<x.pb2&&x.r1<x.pb1&&x.r2!==x.r1&&x.pb1!==x.pb2);
   const {p,q,u,t,pb1,pb2,r1,r2}=d,pa1=p*u,pa2=q*u,n1=q*t,LA=n1*pa1,LB=n1*pb1+r1,mm=(c:number)=>plain(c/100);
   return m.ask({ask:v===0?`What is the length of Log ${A}?`:`What is the length of Log ${B}?`,answer:mm(v===0?LA:LB),unit:'m',
    context:[`Log ${A} and Log ${B} have different lengths. Sam saws each log into pieces. In each plan he saws both logs into the same number of pieces. The pieces from Log ${A} need not be as long as the pieces from Log ${B}.`,`Plan 1: Log ${A} is sawn into pieces of ${mm(pa1)} m, with nothing left over. Log ${B} is sawn into pieces of ${mm(pb1)} m, with ${mm(r1)} m left over.`,`Plan 2: Log ${A} is sawn into pieces of ${mm(pa2)} m, with nothing left over. Log ${B} is sawn into pieces of ${mm(pb2)} m, with ${mm(r2)} m left over.`],
    clue:'Log A has no leftover in either plan. The longer the pieces, the fewer pieces there are.',start:`Compare Plan 1 and Plan 2 for Log ${A}: the same length is cut into ${mm(pa1)} m pieces and into ${mm(pa2)} m pieces.`,
    steps:[[`Log ${A} has nothing left over, so shorter pieces mean more pieces. The numbers of pieces in Plan 1 and Plan 2 are in the ratio ${q} : ${p}.`,`${mm(pa1)} : ${mm(pa2)} = ${p} : ${q}, so pieces ${q} : ${p}`],[`Make groups: Plan 1 has ${q} pieces in a group and Plan 2 has ${p} pieces in a group, with the same number of groups. Find the length of Log ${B} in one group of each plan.`,`${q} × ${mm(pb1)} = ${plain(q*pb1/100)} m and ${p} × ${mm(pb2)} = ${plain(p*pb2/100)} m`],[`It is the same Log ${B}, so the leftovers make up the difference. Find the difference in a group and the difference in the leftovers.`,`${plain(q*pb1/100)} − ${plain(p*pb2/100)} = ${plain((q*pb1-p*pb2)/100)} m, and ${mm(r2)} − ${mm(r1)} = ${plain((r2-r1)/100)} m`],['Find the number of groups.',`${plain((r2-r1)/100)} ÷ ${plain((q*pb1-p*pb2)/100)} = ${t}`],['Find the pieces in Plan 1.',`${q} × ${t} = ${n1} pieces`],v===0?[`Find the length of Log ${A}.`,`${n1} × ${mm(pa1)} = ${mm(LA)} m`]:[`Find the length of Log ${B}.`,`${n1} × ${mm(pb1)} + ${mm(r1)} = ${mm(LB)} m`]]});
  }},

 {id:'p6-banners-extended',family:'read:p6-119',from:[41061],title:'Banners extended by ropes to the floor',objective:'Use the total length and the relation between two ropes to find the length of one banner.',skillIds:['P6.S.RATIO.03','P3.S.MEASURE.03'],
  make:m=>{
   const v=m.variant(2),k=m.r.pick([2,3]),d=m.until(()=>({H:m.r.int(20,50)*10,s:m.r.int(5,30)*10,whichLonger:m.r.pick(['A','C'])}),x=>x.s*k<x.H-30);
   const {H,s,whichLonger}=d,long=k*s,ra=whichLonger==='A'?long:s,rc=whichLonger==='C'?long:s,A=H-ra,C=H-rc,T=A+H+C,ask=v===0?'C':'A',ans=v===0?C:A;
   const word=k===2?'twice':'3 times';
   return m.ask({ask:`What is the length of Banner ${ask}? Give your answer in metres.`,answer:mFmt(ans),unit:'m',
    context:[`Three banners, A, B and C, hang side by side from a beam to the floor. Banner B is ${mFmt(H)} m long and its bottom edge touches the floor. The total length of the three banners is ${mFmt(T)} m.`,`Banners A and C are each too short. A rope is tied to the bottom of each, so that each banner reaches the floor. The rope for Banner ${whichLonger} is ${word} as long as the other rope.`],
    clue:'Every banner plus its rope reaches the same height as Banner B. Compare the total length with three banners of that height.',start:'Find the total length if all three banners were as long as Banner B.',
    steps:[['Find the total length if all three banners reached the floor like Banner B.',`3 × ${mFmt(H)} = ${mFmt(3*H)} m`],['The missing length is the total length of the two ropes.',`${mFmt(3*H)} − ${mFmt(T)} = ${mFmt(2*H-(T-H))} m`],[`The longer rope is ${word} the shorter, so the two ropes make ${k+1} equal parts.`,`${mFmt(2*H-(T-H))} ÷ ${k+1} = ${mFmt(s)} m`],['Find the longer rope.',`${k} × ${mFmt(s)} = ${mFmt(long)} m`],[`Banner ${ask} has the ${ask===whichLonger?'longer':'shorter'} rope. Take the rope from the height of Banner B.`,`${mFmt(H)} − ${mFmt(ask===whichLonger?long:s)} = ${mFmt(ans)} m`]],
    slips:[{value:mFmt(H-(ask===whichLonger?s:long)),slip:'the ropes were mixed up',say:`Check which banner has the longer rope. Banner ${whichLonger} has the longer rope.`}]});
  }},

 {id:'p6-box-turned-cubes',family:'read:p6-155',from:[23131],title:'Box size from cubes covering the base before and after turning',objective:'Use the cubes that covered one base and a fraction of another base to find a missing edge and the volume.',skillIds:['P6.S.VOL.02','P6.S.VOL.01'],
  make:m=>{
   const [fn,fd,ws]=m.r.pick([[1,2,[3,4,5,6,8,10]],[3,4,[3,6,9,12]],[2,3,[2,4,6,8]],[1,3,[2,3,4,5]],[3,5,[3,6,9]]]) as [number,number,number[]],w=m.r.pick(ws),L=m.r.int(5,16),h=w*fd/fn;
   const N=L*w,vol=N*h;
   return m.ask({ask:'How many unit cubes are needed to fill the box completely?',answer:vol,
    context:[`A box has a base that is ${L} cm long and ${w} cm wide. Dan covers this base completely with one layer of 1 cm cubes.`,`Then Dan turns the box to rest on a different face, which is also ${L} cm long. He arranges the same cubes in one layer on this new base. They cover ${fn}/${fd} of the new base, with no gaps and no cubes on top of one another.`],
    clue:'The same cubes cover two bases. Use the fraction to find the area of the new base, and then its other side.',start:`The cubes cover ${L} × ${w} square centimetres. That is ${fn}/${fd} of the new base.`,
    steps:[['Find the number of cubes, which is also the area of the first base in cm².',`${L} × ${w} = ${N}`],[`This is ${fn}/${fd} of the new base. Find the area of the new base.`,`${fn===1?`${N} × ${fd}`:`${N} ÷ ${fn} × ${fd}`} = ${N/fn*fd} cm²`],['The new base is also as long as the old one. Find its other side, the height of the box.',`${N/fn*fd} ÷ ${L} = ${h} cm`],['Multiply the three edges to find the number of cubes that fill the box.',`${L} × ${w} × ${h} = ${vol}`]],
    slips:[{value:N,slip:'only one layer of cubes was counted',say:'That is one layer. The box is taller than one cube.'},{value:N/fn*fd,slip:'the new base area was given',say:'That is the area of the new base. You need the whole volume of the box.'}]});
  }},

 {id:'p6-cuboid-two-faces',family:'read:p6-156',from:[26871],title:'Cuboid from two face areas and a volume limit',objective:'Use two face areas and a volume limit to find the edges of a cuboid, then its other face and its cubes with one painted face.',skillIds:['P4.S.FACT.02','P6.S.VOL.02'],
  make:m=>{
   const d=m.until(()=>({l:m.r.int(4,16),b:m.r.int(4,16),h:m.r.int(3,12)}),x=>gcd2(x.l,x.b)===1&&x.l!==x.b&&x.l*x.b*x.h>=300&&x.l*x.b*x.h<=3500);
   const {l,b,h}=d,A1=l*h,A2=b*h,V=l*b*h,limit=Math.floor(V/100+1)*100,one=2*((l-2)*(b-2)+(l-2)*(h-2)+(b-2)*(h-2));
   const others=(()=>{const out:number[]=[];for(let c=1;c<h;c++)if(A1%c===0&&A2%c===0)out.push(c);return out;})();
   return m.pair({ask:'(a) What is the area of the top face? (b) Pam paints all the faces of the cuboid, then cuts it into 1 cm cubes. How many of these cubes have exactly 1 painted face?',
    context:['The length, breadth and height of a cuboid are whole numbers of centimetres. The front face and the side face share the height of the cuboid.',`The front face has an area of ${A1} cm². The side face has an area of ${A2} cm². The volume of the cuboid is less than ${num(limit)} cm³.`],
    clue:'The height belongs to both faces, so it is a common factor of both areas. Try each common factor, and use the volume limit to rule some out.',start:`List the common factors of ${A1} and ${A2}. For each one, work out the length and breadth, and then the volume.`,
    steps:[[`Find the common factors of ${A1} and ${A2}.`,`${others.concat([h]).join(', ')}`],['For each common factor as the height, the volume is the product of the two face areas divided by the height. Larger heights give smaller volumes.',`${A1} × ${A2} ÷ ${h} = ${V}`],[`Check the next smaller common factor, ${others.length?others[others.length-1]:'none'}.`,others.length?`${A1} × ${A2} ÷ ${others[others.length-1]} = ${A1*A2/others[others.length-1]}, which is not less than ${num(limit)}`:'There is no smaller one.'],[`So the height is ${h} cm. Find the length and breadth.`,`${A1} ÷ ${h} = ${l} cm and ${A2} ÷ ${h} = ${b} cm`],['(a) Find the area of the top face.',`${l} × ${b} = ${l*b} cm²`],['(b) Cubes with exactly 1 painted face are in the middle of each face, with the edge rows taken away. Count them face by face.',`2 × [(${l}−2)(${b}−2) + (${l}−2)(${h}−2) + (${b}−2)(${h}−2)] = ${one}`]]},pairOf(l*b,one),['(a) Top face (cm²)','(b) Cubes with 1 painted face']);
  }},
];
function gcd2(a:number,b:number):number{return b?gcd2(b,a%b):a;}
export default define(6,PATTERNS);
