import {define,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {num,type Slip} from '../core/kit';

const W3='P3.S.WN.03',AS='P3.S.AS.01',MD3='P3.S.MD.03',MD4='P3.S.MD.04',AREA1='P3.S.AREA.01',AREA2='P3.S.AREA.02',AREA3='P3.S.AREA.03',MEAS='P3.S.MEASURE.01';
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);

/** Tiles, quarter circles, number and colour patterns, and things placed along a road. */
const PATTERNS:Pattern[]=[
 {id:'p3-count-tiles-figure',family:'geometry-shapes:F006',from:[27440],title:'Count the tiles in a tiled shape',objective:'Count square tiles in a drawing by counting each row and adding the rows.',skillIds:[AREA1],
  make:m=>{
   const v=m.variant(3);
   // each row: [first column, number of tiles]
   let rows:[number,number][]=[],gap:{x:number;y:number;w:number;h:number}|null=null,look='',slips:Slip[]=[];
   if(v===0){
    const k=m.r.int(4,7),by=m.r.pick([1,1,2]),n=by===2?m.r.int(3,5):k;
    rows=Array.from({length:n},(_,i)=>[0,by*(i+1)] as [number,number]);
    look=`Square tiles are laid in a staircase shape. It has ${n} rows. The top row is the shortest and each row is longer than the row above it.`;
    const widest=rows[n-1][1];slips=[s(widest*n,'the shape was counted as a full rectangle',`The shape is not a full rectangle. Count only the tiles that are drawn.`)];
   }else if(v===1){
    const w=m.r.int(5,8),h=m.r.int(4,5),hw=m.r.int(2,3),hh=m.r.int(1,2),x=m.r.int(1,w-hw-1),y=m.r.int(1,h-hh-1);
    gap={x,y:h-y-hh,w:hw,h:hh};
    rows=Array.from({length:h},()=>[0,w] as [number,number]);
    look=`A floor ${w} tiles wide and ${h} tiles tall is covered with square tiles. A rug covers a rectangle in the middle, so there are no tiles under the rug.`;
    slips=[s(w*h,'the tiles under the rug were counted','There are no tiles under the rug. Do not count that space.')];
   }else{
    const W=m.r.int(5,8),w=m.r.int(2,3),a=m.r.int(1,2),b=m.r.int(2,4);
    rows=[...Array.from({length:a},()=>[0,W] as [number,number]),...Array.from({length:b},()=>[0,w] as [number,number])];
    look=`Square tiles are laid in the shape of the letter L. A wide bar of tiles lies across the top, and a narrow bar of tiles hangs down on the left.`;
    slips=[s((a+b)*W,'the shape was counted as a full rectangle','The shape is not a full rectangle. Count only the tiles that are drawn.')];
   }
   const H=rows.length,items:FigureItem[]=[];
   rows.forEach(([x0,len],i)=>{
    for(let j=0;j<len;j++){
     if(gap&&j>=gap.x&&j<gap.x+gap.w&&H-1-i>=gap.y&&H-1-i<gap.y+gap.h)continue;
     items.push({k:'poly',p:rect(x0+j,H-1-i,1,1),fill:'a'});
    }
   });
   if(gap)items.push({k:'poly',p:rect(gap.x,gap.y,gap.w,gap.h),fill:'paper',dash:true},{k:'text',at:[gap.x+gap.w/2,gap.y+gap.h/2],t:'rug'});
   const counts=rows.map((_,i)=>{const [,len]=rows[i];return gap&&H-1-i>=gap.y&&H-1-i<gap.y+gap.h?len-gap.w:len;}),total=sum(counts);
   return m.ask({ask:'How many tiles are there?',answer:total,unit:'tiles',context:[look],
    picture:figure(`${look} All the tiles are the same size.`,items),
    clue:'Count the tiles one row at a time, then add the rows.',start:`Count the tiles in the top row. Then count the next row down.`,
    steps:[['Count the tiles in each row, from the top.',counts.join(', ')],['Add the rows.',`${counts.join(' + ')} = ${total}`]],slips});
  }},
 {id:'p3-quarter-circles-count',family:'geometry-shapes:F007',from:[28193],title:'Find the quarter circles',objective:'Tell quarter circles apart from half circles, three-quarter circles and whole circles.',skillIds:['P1.S.SHAPE.01'],
  make:m=>{
   // kind: 90 quarter, 180 half, 270 three-quarters, 360 whole circle
   const v=m.variant(2),n=v?4:5,quarters=v?1:m.r.int(1,3);
   const kinds=m.until(()=>{const a=Array.from({length:n},(_,i)=>i<quarters?90:m.r.pick([180,270,360,180]));return m.r.shuffle(a);},a=>v?true:a.some(x=>x!==90));
   const items:FigureItem[]=[],letters='ABCDE'.slice(0,n).split('');
   const names:Record<number,string>={90:'a quarter circle',180:'a half circle',270:'a three-quarter circle',360:'a whole circle'};
   kinds.forEach((k,i)=>{
    const c:Pt=[i*3,0];
    if(k===360)items.push({k:'circle',c,r:1,fill:'a'});else{const from=m.r.pick([0,90,180,270]);items.push({k:'sector',c,r:1,from,to:from+k,fill:'a'});}
    items.push({k:'text',at:[c[0],-1.7],t:letters[i]});
   });
   const pic=figure(`${n} shapes labelled ${letters.join(', ')}. Each is a piece of a circle, or a whole circle. They are shown without their names.`,items);
   if(v)return m.choose({ask:'Which shape is a quarter circle?',answer:letters[kinds.indexOf(90)],picture:pic,context:['Some shapes are cut from circles.'],
    clue:'A quarter circle has two straight edges that meet at a right angle, and one curved edge.',start:'Look for the shape whose two straight edges make a square corner.',
    steps:[['A quarter circle is one of four equal parts of a circle. Its straight edges make a right angle.'],[`Only shape ${letters[kinds.indexOf(90)]} has a right angle between its straight edges and a curved edge.`]]},letters.filter((_,i)=>kinds[i]!==90));
   return m.ask({ask:'How many of the shapes are quarter circles?',answer:quarters,picture:pic,context:['Some shapes are cut from circles.'],
    clue:'A quarter circle has two straight edges that make a right angle, and one curved edge.',start:'Look at each shape in turn. Does it have two straight edges that make a square corner and nothing more?',
    steps:[['Name each shape.',kinds.map((k,i)=>`${letters[i]}: ${names[k].replace(/^an? /,'')}`).join('; ')],['Count the quarter circles.',`${quarters}`]],
    slips:kinds.some(k=>k===180)?[s(quarters+kinds.filter(k=>k===180).length,'half circles were counted too','A half circle is two quarter circles joined. It is not one quarter circle.')]:[]});
  }},
 {id:'p3-sequence-several-gaps',family:'patterns:F006',from:[113902],title:'Fill several gaps in a number pattern',objective:'Find the rule of a number pattern from its first terms and use it to fill three missing numbers.',skillIds:[W3],
  make:m=>{
   const rule=m.r.pick(['add','add','subtract','double','triple']);
   const {t,d}=m.until(()=>{
    if(rule==='add'){const d=m.r.pick([25,50,60,75,100,125,150,200,250,300]),a=m.r.int(1,20)*m.r.pick([5,10,25]);return {t:Array.from({length:7},(_,i)=>a+d*i),d};}
    if(rule==='subtract'){const d=m.r.pick([25,50,60,75,100,125,150,200,250]),a=d*6+m.r.int(1,15)*m.r.pick([5,10,25]);return {t:Array.from({length:7},(_,i)=>a-d*i),d};}
    const k=rule==='double'?2:3,a=m.r.int(2,9);return {t:Array.from({length:7},(_,i)=>a*k**i),d:k};
   },x=>x.t.every(y=>y>0&&y<=10000));
   const known=m.r.int(3,6),blank=[3,4,5,6].filter(i=>i!==known),letters=['(a)','(b)','(c)'];
   const shown=t.map((x,i)=>blank.includes(i)?letters[blank.indexOf(i)]:num(x));
   const stepText=rule==='add'?`add ${d}`:rule==='subtract'?`take away ${d}`:rule==='double'?'multiply by 2':'multiply by 3';
   const op=rule==='add'?'+':rule==='subtract'?'−':'×';
   return m.ask({ask:'What are the missing numbers (a), (b) and (c)?',context:[`The numbers follow a pattern: ${shown.join(', ')}`],
    answer:JSON.stringify(blank.map(i=>String(t[i]))),
    clue:'Look at the first three numbers to find the rule. Then use the rule from the number before each gap.',start:`Find how ${t[1]} comes from ${t[0]}, and how ${t[2]} comes from ${t[1]}.`,
    steps:[['Find the rule from the first numbers.',`${t[0]} → ${t[1]} → ${t[2]}: ${stepText} each time`],
     ...blank.map((i,j):[string,string]=>[`Find ${letters[j]}.`,`${num(t[i-1])} ${op} ${d} = ${num(t[i])}`])],
    extra:{structuredResponse:{kind:'number-fields',fields:letters.map(label=>({label}))}}});
  }},
 {id:'p3-coloured-columns-count',family:'patterns:F005',from:[32685],title:'Count shaded squares in a later figure',objective:'See how a figure grows column by column and how its colours take turns, then count squares of one colour in a later figure.',skillIds:[W3],
  make:m=>{
   const v=m.variant(3),a=m.r.pick([1,1,2]),firstShaded=m.r.pick([true,true,false]);
   const {N,shade,plain}=m.until(()=>{const N=m.r.int(5,10),cols=Array.from({length:N},(_,i)=>i+1),on=(k:number)=>(k%2===1)===firstShaded;
    return {N,shade:sum(cols.filter(on).map(k=>k+a-1)),plain:sum(cols.filter(k=>!on(k)).map(k=>k+a-1))};},x=>v!==2||x.shade>x.plain);
   const on=(k:number)=>(k%2===1)===firstShaded,items:FigureItem[]=[];let x=0;
   for(let f=1;f<=3;f++){
    for(let k=1;k<=f;k++)for(let r=0;r<k+a-1;r++)items.push({k:'poly',p:rect(x+k-1,r,1,1),fill:on(k)?'shade':'none'});
    items.push({k:'text',at:[x+f/2,-1.2],t:`Figure ${f}`});x+=f+1.5;
   }
   const h=(k:number)=>k+a-1,what=v===1?'plain':'shaded',cols=Array.from({length:N},(_,i)=>i+1);
   const list=(want:boolean)=>cols.filter(k=>on(k)===want),sumText=(want:boolean)=>list(want).map(h).join(' + ');
   const pic=figure(`Figures 1, 2 and 3 are made of columns of squares standing side by side. Column 1 has ${h(1)} ${h(1)===1?'square':'squares'}, column 2 has ${h(2)} squares and column 3 has ${h(3)} squares. Columns 1 and 3 are ${firstShaded?'shaded':'plain'}, and column 2 is ${firstShaded?'plain':'shaded'}.`,items);
   const context=['Each figure has one more column than the figure before it. The columns are shaded and plain in turn.'];
   const clue='Find which columns are shaded, which are plain, and how many squares each column has.';
   const start=`Figure ${N} has ${N} columns. Column 1 is ${firstShaded?'shaded':'plain'}. Write down how many squares each column has.`;
   const parity=(want:boolean)=>(want===firstShaded)?'odd':'even';
   if(v===2)return m.ask({ask:`In Figure ${N}, how many more squares are shaded than plain?`,answer:shade-plain,unit:'squares',context,picture:pic,clue,start,
    steps:[[`The shaded columns are the ${parity(true)}-numbered ones.`,`${sumText(true)} = ${shade}`],[`The plain columns are the ${parity(false)}-numbered ones.`,`${sumText(false)} = ${plain}`],['Find the difference.',`${shade} − ${plain} = ${shade-plain}`]],
    slips:[s(shade,'only the shaded squares were counted','That is the number of shaded squares. Find how many more they are than the plain squares.'),s(shade+plain,'all the squares were counted','Subtract the plain squares from the shaded squares.')]});
   const want=v===0,ans=want?shade:plain;
   return m.ask({ask:`How many ${what} squares are in Figure ${N}?`,answer:ans,unit:'squares',context,picture:pic,clue,start,
    steps:[[`The ${what} columns are the ${parity(want)}-numbered ones.`,sumText(want)],['Add them.',`${sumText(want)} = ${ans}`]],
    slips:[s(shade+plain,'all the squares were counted',`Count only the ${what} squares.`),s(want?plain:shade,'the wrong colour was counted',`Check which columns are ${what}.`)]});
  }},
 {id:'p3-trees-between-posts',family:'patterns:F008',from:[85811],title:'Objects between posts along a road',objective:'Use a fixed number of objects between every two posts, with a post at each end, to count the posts or the objects.',skillIds:[MD3,AS],
  make:m=>{
   const v=m.variant(3),[post,posts,,things]=m.r.pick([['lamp post','lamp posts','tree','trees'],['flag','flags','bush','bushes'],['bench','benches','tree','trees'],['pole','poles','plant pot','plant pots']]);
   const k=m.r.int(2,5),L=m.r.int(5,14),T=L+(L-1)*k;
   const road=`There are ${k} ${things} between every 2 ${posts} along a straight road. There is a ${post} at each end of the road.`;
   const items:FigureItem[]=[{k:'line',p:[[-.5,0],[3*(k+1)+1.2,0]]}];
   for(let i=0;i<3;i++){const x=i*(k+1);items.push({k:'poly',p:rect(x-.12,0,.24,1.6),fill:'b'});if(i<2)for(let j=1;j<=k;j++)items.push({k:'circle',c:[x+j,.45],r:.35,fill:'a'});}
   items.push({k:'text',at:[3*(k+1)+.7,.8],t:'…'});
   const pic=figure(`The start of the road. A ${post}, then ${k} ${things}, then a ${post}, then ${k} ${things}, then a ${post}, and so on to the other end.`,items);
   const gaps=L-1;
   if(v===0)return m.ask({ask:`How many ${posts} and ${things} are there altogether?`,answer:T,unit:'',context:[road,`There are ${L} ${posts}.`],picture:pic,
    clue:'Count the spaces between the posts first. Each space holds the same number of objects.',start:`${L} ${posts} have ${gaps} spaces between them.`,
    steps:[[`Find the number of spaces between ${L} ${posts}.`,`${L} − 1 = ${gaps}`],[`Find the ${things} in all the spaces.`,`${gaps} × ${k} = ${gaps*k}`],[`Add the ${posts}.`,`${gaps*k} + ${L} = ${T}`]],
    slips:[s(L*(k+1),'a space was counted for each post',`There is one space fewer than the number of ${posts}.`),s(gaps*k,`the ${posts} were left out`,`Add the ${posts} too.`)]});
   if(v===1)return m.ask({ask:`How many ${posts} are there?`,answer:L,unit:posts,context:[road,`There are ${T} ${posts} and ${things} altogether.`],picture:pic,
    clue:`One ${post} and the ${things} after it make a group. The last ${post} is left over.`,start:`Take away the last ${post}. The rest make equal groups.`,
    steps:[[`Take away the last ${post}.`,`${T} − 1 = ${T-1}`],[`Find the number of groups of ${k+1}.`,`${T-1} ÷ ${k+1} = ${gaps}`],[`Each group starts with a ${post}. Add the last ${post}.`,`${gaps} + 1 = ${L}`]],
    slips:[s(gaps,`the ${post} at the end was left out`,`Each group has one ${post}, but there is a ${post} at the end of the road too.`),s(gaps*k,`the ${things} were counted instead of the ${posts}`,`That is the number of ${things}. Count the ${posts}.`)]});
   return m.ask({ask:`How many ${things} are there?`,answer:gaps*k,unit:things,context:[road,`There are ${T} ${posts} and ${things} altogether.`],picture:pic,
    clue:`One ${post} and the ${things} after it make a group. The last ${post} is left over.`,start:`Take away the last ${post}. The rest make equal groups.`,
    steps:[[`Take away the last ${post}.`,`${T} − 1 = ${T-1}`],[`Find the number of groups of ${k+1}.`,`${T-1} ÷ ${k+1} = ${gaps}`],[`Each group has ${k} ${things}.`,`${gaps} × ${k} = ${gaps*k}`]],
    slips:[s(L*k,'one group too many was counted',`There is one group fewer than the number of ${posts}.`),s(T-gaps,`the ${posts} were not all taken away`,`Take away all the ${posts}, not just the groups.`)]});
  }},
 {id:'p3-joined-cards-perimeter-area',family:'new:joined-cards',from:[16291],title:'Perimeter and area of identical cards put together',objective:'Put identical rectangular cards together to make one large rectangle, then find its perimeter and area.',skillIds:[AREA2,AREA3],
  make:m=>{
   const row=m.variant(2)===0,n=m.r.int(3,4),B=m.r.int(2,5),L=m.until(()=>m.r.int(B+1,10),x=>x>B);
   const W=row?n*L:L,H=row?B:n*B,per=2*(W+H),area=W*H;
   const cards=Array.from({length:n},(_,i):FigureItem=>({k:'poly',p:row?rect(i*L,0,L,B):rect(0,i*B,L,B),fill:i%2?'b':'a'}));
   const how=row?'end to end in a row':'one above the other in a column';
   return m.pair({ask:'(a) What is the perimeter of the large rectangle? (b) What is the area of the large rectangle?',context:[`${n} identical rectangular cards are put together ${how} to make a large rectangle. Each card is ${L} cm long and ${B} cm wide.`],
    picture:figure(`${n} identical cards, each ${L} cm by ${B} cm, put ${how}. They have no gaps and do not overlap.`,[...cards,{k:'side',a:[0,0],b:[L,0],t:`${L} cm`,flip:true},{k:'side',a:[L,0],b:[L,B],t:`${B} cm`,flip:true}]),
    clue:'First find the length and the width of the large rectangle.',start:row?`The cards lie end to end, so the ${n} lengths of ${L} cm are added.`:`The cards are stacked, so the ${n} widths of ${B} cm are added.`,
    steps:[[row?'Find the length of the large rectangle.':'Find the width of the large rectangle.',row?`${n} × ${L} = ${W} cm`:`${n} × ${B} = ${H} cm`],['Perimeter = 2 × (length + width).',`2 × (${W} + ${H}) = ${per} cm`],['Area = length × width.',`${W} × ${H} = ${area} cm²`]]},[per,area],['(a) Perimeter (cm)','(b) Area (cm²)']);
  }},
 {id:'p3-jugs-fill-pail',family:'new:jugs-fill-pail',from:[16281],title:'The size of a jug that fills a pail',objective:'Find how much more water a pail needs, then share it equally among the jugs or find how many jugs are needed.',skillIds:[MEAS,MD4],
  make:m=>{
   const v=m.variant(2),C=m.r.int(2,5),n=m.r.int(2,6),j=m.until(()=>m.r.pick([100,150,200,250,300,400,500]),x=>x*n<C*1000-200),x=C*1000-n*j,need=n*j,[who,pail]=m.r.pick([['Ravi','pail'],['Mei','tub'],['Mrs Lim','basin'],['Siti','barrel']]);
   const ctx=[`A ${pail} has a capacity of ${C} ℓ. It has ${num(x)} mℓ of water in it.`];
   if(v===0)return m.ask({ask:`${who} pours ${n} equal jugs of water into the ${pail}. The ${pail} is then exactly full. What is the capacity of one jug? Give your answer in mℓ.`,answer:j,unit:'mℓ',context:ctx,
    clue:'Find how much more water the container needs. Then share it equally among the jugs.',start:`Change ${C} ℓ to mℓ first.`,
    steps:[['Change the capacity to mℓ.',`${C} ℓ = ${num(C*1000)} mℓ`],['Find how much more water is needed.',`${num(C*1000)} − ${num(x)} = ${num(need)} mℓ`],['Share it equally among the jugs.',`${num(need)} ÷ ${n} = ${j} mℓ`]],
    slips:[s(Math.round(C*1000/n),'the whole capacity was shared',`The ${pail} already has water in it. Share only the water still needed.`),s(need,'the water needed was not shared among the jugs',`That is the water for all ${n} jugs. Find one jug.`)]});
   return m.ask({ask:`${who} uses a jug with a capacity of ${j} mℓ to fill the ${pail}. Each time the jug is full. How many jugs of water are needed to make the ${pail} exactly full?`,answer:n,unit:'jugs',context:ctx,
    clue:'Find how much more water the container needs. Then see how many jugs fit in that amount.',start:`Change ${C} ℓ to mℓ first.`,
    steps:[['Change the capacity to mℓ.',`${C} ℓ = ${num(C*1000)} mℓ`],['Find how much more water is needed.',`${num(C*1000)} − ${num(x)} = ${num(need)} mℓ`],['Find how many jugs of that size are needed.',`${num(need)} ÷ ${j} = ${n}`]],
    slips:Math.floor(C*1000/j)!==n?[s(Math.floor(C*1000/j),'the whole capacity was used',`The ${pail} already has water in it. Use only the water still needed.`)]:[]});
  }},
];
export default define(3,PATTERNS);
