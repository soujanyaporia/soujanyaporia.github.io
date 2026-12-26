import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES,cap,count} from '../core/kit';

/** Primary 1 question types, mixed set two: pairings, sizes, cuts, patterns, squares, order clues, units, graphs, time and money. */
const LET=['A','B','C','D'];
const SHAPES=['▲','■','●','★','◆','♥'];
const hourWords=(min:number)=>{const h=Math.floor(min/60)%12||12;return min%60?`half past ${h}`:`${h} o’clock`;};
const range=(n:number)=>Array.from({length:n},(_,i)=>i);

const MENUS=[
 {h:['Food','Drink'],A:['sandwich','pizza slice','hot dog','noodles'],B:['milk','orange juice','tea','water'],story:(n:string)=>`${n} chooses one food and one drink for lunch.`},
 {h:['Top','Bottom'],A:['red shirt','blue shirt','green shirt','white shirt'],B:['black shorts','grey skirt','blue trousers','brown shorts'],story:(n:string)=>`${n} wears one top and one bottom to school.`},
 {h:['Dessert','Topping'],A:['ice cream','jelly','cake','pudding'],B:['chocolate','strawberry','nuts','cream'],story:(n:string)=>`${n} chooses one dessert and one topping.`},
 {h:['Bag','Bottle'],A:['red bag','blue bag','green bag','yellow bag'],B:['round bottle','square bottle','tall bottle','small bottle'],story:(n:string)=>`${n} picks one bag and one bottle.`},
];
const KINDS=['triangle','rectangle','square','circle'] as const;
type Kind=typeof KINDS[number];
const shapeAt=(kind:Kind,x:number,s:number,flip:boolean,fill:'a'|'b'):{items:FigureItem[];w:number}=>{
 if(kind==='circle')return {items:[{k:'circle',c:[x+s/2,s/2],r:s/2,fill}],w:s};
 if(kind==='square')return {items:[{k:'poly',p:rect(x,0,s,s),fill}],w:s};
 if(kind==='rectangle'){const w=flip?s:1.6*s,h=flip?1.6*s:s;return {items:[{k:'poly',p:rect(x,0,w,h),fill}],w};}
 const w=1.4*s,h=1.2*s,p:Pt[]=flip?[[x,h],[x+w,h],[x+w/2,0]]:[[x,0],[x+w,0],[x+w/2,h]];return {items:[{k:'poly',p,fill}],w};
};
const SIZES=[1,1.5,2.1,2.8];
const ORDERS=[
 {names:()=>NAMES,pre:'',hi:'taller',lo:'shorter',top:'tallest',bottom:'shortest',second:'second tallest',noun:'girl or boy'},
 {names:()=>LET,pre:'Ribbon ',hi:'longer',lo:'shorter',top:'longest',bottom:'shortest',second:'second longest',noun:'ribbon'},
 {names:()=>['P','Q','R','S'],pre:'Rope ',hi:'longer',lo:'shorter',top:'longest',bottom:'shortest',second:'second longest',noun:'rope'},
];
const UNITSET=[
 {small:'paper clip',mid:'stick',big:'desk'},
 {small:'cube',mid:'strip',big:'table'},
 {small:'bean',mid:'straw',big:'shelf'},
];
const COLOURS=['red','green','yellow','blue','orange','purple'];
const THINGS:[string,string][]=[['cube','cubes'],['marble','marbles'],['sticker','stickers'],['bead','beads']];
const BUYS=[['dress',30,90],['bicycle',40,95],['school bag',20,60],['toy robot',15,50],['football',15,45],['storybook',15,40],['watch',25,80]] as const;
const SMALLBUYS=[['eraser',20,50],['sweet',20,40],['ruler',20,60],['sticker',20,40],['keychain',30,70]] as const;
const SHOP=[['ruler',2,6],['notebook',3,7],['sharpener',2,5],['pen',3,8],['eraser',2,5],['pencil',2,6],['glue stick',3,8],['crayon box',4,9]] as const;
const SENSE:[string,number[],'hours'|'minutes'][]=[
 ['spent {n} ___ asleep last night.',[8,9,10],'hours'],
 ['spent {n} ___ at school today.',[4,5,6],'hours'],
 ['took {n} ___ to eat a banana.',[3,5,10],'minutes'],
 ['took {n} ___ to walk to the bus stop.',[5,10,15],'minutes'],
 ['watched a film for {n} ___.',[2,3],'hours'],
 ['took {n} ___ to wash the dishes.',[10,15,20],'minutes'],
 ['spent {n} ___ on a long car ride to the zoo.',[2,3],'hours'],
 ['took {n} ___ to put on shoes.',[2,3],'minutes'],
 ['spent {n} ___ playing at the beach.',[2,3,4],'hours'],
 ['waited {n} ___ for the bus to come.',[5,10],'minutes'],
];
function clockFace(x:number,min:number,name:string):FigureItem[]{
 const c:Pt=[x,0],at=(deg:number,r:number):Pt=>[x+r*Math.sin(deg*Math.PI/180),r*Math.cos(deg*Math.PI/180)];
 return [{k:'circle',c,r:4,fill:'paper'},...[12,3,6,9].map(n=>({k:'text' as const,at:at(n*30,2.9),t:String(n)})),
  {k:'line',p:[c,at(min/2,1.5)]},{k:'line',p:[c,at((min%60)*6,2.3)],thin:true},{k:'dot',at:c},{k:'text',at:[x,-5.2],t:name}];
}
const fmtTime=(min:number)=>{const h=Math.floor(min/60)%24,mm=min%60;return `${h%12||12}${mm?`:${String(mm).padStart(2,'0')}`:''} ${h<12?'am':'pm'}`;};
const durWords=(d:number)=>d===30?'half an hour':d===60?'1 hour':`${d/60} hours`;

const PATTERNS:Pattern[]=[
 {id:'p1-one-from-each',family:'read:p1-001',from:[52545,38331],title:'How many choices: one from each list?',objective:'Pair every item of one list with every item of another list and count the different choices.',skillIds:['P1.S.MD.01','P1.S.WN.01'],
  make:m=>{
   const menu=m.r.pick(MENUS),who=m.r.pick(NAMES),v=m.variant(2);
   const [na,nb]=m.until(()=>[m.r.int(2,4),m.r.int(2,4)] as [number,number],([a,b])=>a*b<=12&&a+b!==a*b);
   const A=m.r.shuffle([...menu.A]).slice(0,na),B=m.r.shuffle([...menu.B]).slice(0,nb),ans=na*nb;
   const pic=table(`${menu.h[0]} and ${menu.h[1]} to choose from`,menu.h,range(Math.max(na,nb)).map(i=>[A[i]??'',B[i]??'']));
   const spec={ask:`How many different choices can ${who} make?`,answer:ans,picture:pic,context:[menu.story(who)],
    clue:`Take one ${menu.h[0].toLowerCase()}. It can go with every ${menu.h[1].toLowerCase()}. Do this for each ${menu.h[0].toLowerCase()}.`,start:`The first ${menu.h[0].toLowerCase()}, ${A[0]}, can go with ${nb} different ${menu.h[1].toLowerCase()} choices.`,
    steps:[[`Each ${menu.h[0].toLowerCase()} can go with ${nb} ${menu.h[1].toLowerCase()} choices.`] as [string],[`There are ${na} ${menu.h[0].toLowerCase()} choices.`,`${Array(na).fill(nb).join(' + ')} = ${ans}`] as [string,string]],
    slips:[{value:na+nb,slip:'the two lists were added',say:`Adding counts the items, not the choices. Pair each ${menu.h[0].toLowerCase()} with every ${menu.h[1].toLowerCase()}.`},{value:Math.max(na,nb),slip:'only the longer list was counted',say:'Each item in one list goes with every item in the other list.'}]};
   if(v)return m.choose(spec,[na+nb,ans+1,ans-1,ans+2].filter(x=>x>0));
   return m.ask(spec);
  }},
 {id:'p1-compare-shape-sizes',family:'read:p1-005',from:[27112,35305],title:'Which shape is the biggest, smallest or same size?',objective:'Compare shapes of one kind by size and pick the biggest, the smallest or the one that is as big as a model.',skillIds:['P1.S.SHAPE.01'],
  make:m=>{
   const kind=m.r.pick([...KINDS]),v=m.variant(3);
   if(v<2){
    const n=m.r.pick([3,4]),sizes=m.r.shuffle([...SIZES]).slice(0,n);
    const items:FigureItem[]=[];let x=0;
    sizes.forEach((s,i)=>{const sh=shapeAt(kind,x,s,false,'a');items.push(...sh.items,{k:'text',at:[x+sh.w/2,-.8],t:LET[i]});x+=sh.w+1.2;});
    const big=v===0,target=big?Math.max(...sizes):Math.min(...sizes),idx=sizes.indexOf(target);
    return m.choose({ask:`Which ${kind} is the ${big?'biggest':'smallest'}?`,answer:LET[idx],
     picture:figure(`${n} ${kind}s in a row, called ${LET.slice(0,n).join(', ')} from the left. They are all different sizes.`,items),
     clue:'Look at how much space each shape covers. Compare them two at a time.',start:`Compare ${LET[0]} with ${LET[1]}. Which one covers more space?`,
     steps:[['Compare the sizes of the shapes.'],[`The ${big?'biggest':'smallest'} ${kind} is ${LET[idx]}.`]],
     slips:LET.slice(0,n).filter((_,i)=>i!==idx).map(l=>({value:l,slip:'the wrong shape was picked',say:big?'That one is not the biggest. Find the shape that covers the most space.':'That one is not the smallest. Find the shape that covers the least space.'}))},LET.slice(0,n));
   }
   const s0=m.r.pick([1.5,1.8,2]),sizes=m.r.shuffle([1,1.5,0.7]);
   const items:FigureItem[]=[];let x=0;
   const model=shapeAt(kind,x,s0,false,'b');items.push(...model.items,{k:'text',at:[x+model.w/2,-.8],t:'Model'});x+=model.w+3;
   sizes.forEach((f,i)=>{const sh=shapeAt(kind,x,s0*f,f===1,'a');items.push(...sh.items,{k:'text',at:[x+sh.w/2,-.8],t:LET[i]});x+=sh.w+1.2;});
   const idx=sizes.indexOf(1);
   return m.choose({ask:`Which ${kind} is the same size as the Model?`,answer:LET[idx],
    picture:figure(`A ${kind} called Model on the left, then 3 ${kind}s called A, B and C. One of them is the same size as the Model. It may be turned a different way.`,items),
    clue:'The same size means it covers the same space. A shape can be turned and stay the same size.',start:'Look at the Model. Then look for the one that is neither bigger nor smaller.',
    steps:[['Compare each shape with the Model.'],[`${LET[idx]} is the same size as the Model.`]],
    slips:LET.slice(0,3).filter((_,i)=>i!==idx).map(l=>({value:l,slip:'a shape of a different size was picked',say:'That shape is bigger or smaller than the Model. Look again.'}))},LET.slice(0,3));
  }},
 {id:'p1-cut-into-shapes',family:'read:p1-018',from:[10545,29426],title:'Which cut makes the shapes asked for?',objective:'Pick the figure whose straight line cuts it into the named shapes.',skillIds:['P1.S.SHAPE.02'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const w=4,h=3,outcomes=['2 triangles','4 triangles','2 rectangles'],order=m.r.shuffle(outcomes);
    const linesFor=(o:string):Pt[][]=>o==='2 triangles'?[m.r.pick([[[0,0],[w,h]],[[0,h],[w,0]]] as Pt[][])]:o==='4 triangles'?[[[0,0],[w,h]],[[0,h],[w,0]]]:[m.r.pick([[[w/2,0],[w/2,h]],[[0,h/2],[w,h/2]]] as Pt[][])];
    const items:FigureItem[]=[];
    order.forEach((o,i)=>{const x=i*(w+2);items.push({k:'poly',p:rect(x,0,w,h),fill:'a'},...linesFor(o).map(l=>({k:'line' as const,p:l.map(([a,b])=>[a+x,b] as Pt)})),{k:'text',at:[x+w/2,-.8],t:LET[i]});});
    const target=m.r.pick(outcomes),idx=order.indexOf(target);
    return m.choose({ask:`Which rectangle is cut into ${target}?`,answer:LET[idx],
     picture:figure('Three rectangles called A, B and C. Each has straight lines drawn inside it. One is cut along a diagonal, one along both diagonals and one straight across the middle.',items),
     clue:'Follow each line. Then name the shapes that are on each side of it.',start:'A line from corner to corner makes triangles. A line from side to side makes rectangles.',
     steps:[['Look at the lines in each rectangle and name the pieces.'],[`Rectangle ${LET[idx]} is cut into ${target}.`]],
     slips:LET.slice(0,3).filter((_,i)=>i!==idx).map(l=>({value:l,slip:'a rectangle with different pieces was picked',say:'Look at the pieces in that rectangle. Are they the shapes asked for?'}))},LET.slice(0,3));
   }
   const base=[[0,0],[4,0],[4,3],[2,5],[0,3]] as Pt[],cuts:[string,Pt[]][]=[['one',[[0,3],[4,3]]],['mid',[[2,0],[2,5]]],['low',[[0,1.5],[4,1.5]]]];
   const order=m.r.shuffle(cuts),items:FigureItem[]=[];
   order.forEach(([,l],i)=>{const x=i*6;items.push({k:'poly',p:base.map(([a,b])=>[a+x,b] as Pt),fill:'a'},{k:'line',p:l.map(([a,b])=>[a+x,b] as Pt)},{k:'text',at:[x+2,-.8],t:LET[i]});});
   const idx=order.findIndex(c=>c[0]==='one');
   return m.choose({ask:'Which house is cut into 1 triangle and 1 rectangle?',answer:LET[idx],
    picture:figure('Three houses called A, B and C. Each house has a rectangle for the walls and a triangle for the roof. Each has one straight line drawn across or down it, in a different place.',items),
    clue:'The triangle is the roof. The rectangle is the walls. The cut must run between them.',start:'Find the line that runs along the bottom of the roof.',
    steps:[['Look for the line that separates the roof from the walls.'],[`House ${LET[idx]} has that line.`]],
    slips:LET.slice(0,3).filter((_,i)=>i!==idx).map(l=>({value:l,slip:'a house cut in the wrong place was picked',say:'That line does not split the house into just a roof triangle and a rectangle.'}))},LET.slice(0,3));
  }},
 {id:'p1-wrong-in-pattern',family:'read:p1-021',from:[56369,35311],title:'Which shape is in the wrong place in the pattern?',objective:'Find the part that repeats and name the place of the one shape that breaks it.',skillIds:['P1.S.WN.05','P1.S.SHAPE.01'],
  make:m=>{
   const n=m.r.pick([2,3]),len=n===2?8:9,unit=m.r.shuffle([...SHAPES]).slice(0,n),good=Array.from({length:len},(_,i)=>unit[i%n]);
   const pos=m.r.int(2,len-1),bad=m.r.pick(SHAPES.filter(s=>s!==good[pos-1])),t=good.map((s,i)=>i===pos-1?bad:s);
   const items:FigureItem[]=[];t.forEach((s,i)=>items.push({k:'text',at:[i*1.6,0],t:s,big:true},{k:'text',at:[i*1.6,-1.4],t:String(i+1)}));
   return m.ask({ask:'One shape does not belong in the pattern. In which place is it? Count from the left, starting at 1.',answer:pos,
    picture:figure(`A row of ${len} shapes numbered 1 to ${len} from the left: ${t.join(' ')}. They follow a repeating pattern, but one shape is wrong.`,items),
    clue:'Find the group of shapes that repeats. Then check each place against it.',start:`The pattern starts ${unit.join(' ')}. Check the next shapes against it.`,
    steps:[['Find the group that repeats.',unit.join(' ')],['Check each place. One shape is different from the one the pattern needs.'],[`The shape in place ${pos} is wrong.`]],
    slips:[{value:pos+1,slip:'the place next to it was given',say:'Check the numbers under the shapes again. Which place breaks the pattern?'},{value:pos-1,slip:'the place before it was given',say:'Check the numbers under the shapes again. Which place breaks the pattern?'}]});
  }},
 {id:'p1-count-all-squares',family:'read:p1-022',from:[53742],title:'How many squares of every size?',objective:'Count the small squares and the bigger squares made from them in one figure.',skillIds:['P1.S.SHAPE.02'],
  make:m=>{
   const SH:[number,number][][]=[
    [[0,0],[1,0],[0,1],[1,1]],
    [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],
    [[0,0],[1,0],[2,0],[0,1],[1,1]],
    [[0,0],[1,0],[2,0],[1,1]],
    [[0,0],[1,0],[2,0],[3,0],[0,1],[1,1]],
    [[0,0],[1,0],[2,0],[0,1],[1,1],[0,2]],
   ];
   let cells=m.r.pick(SH);
   const t=m.r.int(0,1),f=m.r.int(0,1);
   cells=cells.map(([x,y])=>t?[y,x]:[x,y]) as [number,number][];
   const mx=Math.max(...cells.map(c=>c[0]));if(f)cells=cells.map(([x,y])=>[mx-x,y]) as [number,number][];
   const has=new Set(cells.map(c=>c.join(',')));let big=0;
   for(const [x,y] of cells)for(let k=2;k<=3;k++){let ok=true;for(let i=0;i<k;i++)for(let j=0;j<k;j++)if(!has.has(`${x+i},${y+j}`))ok=false;if(ok)big++;}
   const small=cells.length,ans=small+big,my=Math.max(...cells.map(c=>c[1]));
   const rows=range(my+1).map(y=>`Row ${y+1} from the bottom has squares at places ${cells.filter(c=>c[1]===y).map(c=>c[0]+1).sort((a,b)=>a-b).join(', ')}.`);
   return m.choose({ask:'How many squares are in the figure? Count squares of every size.',answer:ans,
    picture:figure(`A figure made of ${small} small squares joined edge to edge. ${rows.join(' ')}`,cells.map(([x,y])=>({k:'poly' as const,p:rect(x,y,1,1),fill:'a' as const}))),
    clue:'Count the small squares first. Then look for bigger squares made of several small squares.',start:`There are ${small} small squares. Now look for a bigger square made of 4 of them.`,
    steps:[['Count the small squares.',String(small)],big?['Count the bigger squares made of small squares.',String(big)]:['No bigger square can be made.'],['Add them together.',big?`${small} + ${big} = ${ans}`:`${small} + 0 = ${ans}`]],
    slips:[{value:small,slip:'only the small squares were counted',say:big?'You counted the small squares. Look for bigger squares made of small ones too.':'Check again.'},{value:ans+1,slip:'one square was counted twice',say:'Count again. Touch each square only once.'}]},[small,ans+1,ans-1,ans+2].filter(x=>x>0));
  }},
 {id:'p1-order-from-clues',family:'read:p1-003',from:[38103,38616],title:'Put them in order from the clues',objective:'Join two or three comparison clues into one order and name the tallest, shortest or the one in the middle.',skillIds:['P1.S.LENGTH.01','P1.S.WN.04'],
  make:m=>{
   const kind=m.r.pick(ORDERS),n=m.r.pick([3,4]),names=m.r.shuffle([...kind.names()]).slice(0,n).map(s=>kind.pre+s);
   const order=[...names];// order[0] is lowest
   const flip=()=>m.r.int(0,1)===1;
   const pair=(lo:string,hi:string)=>flip()?`${hi} is ${kind.hi} than ${lo}.`:`${lo} is ${kind.lo} than ${hi}.`;
   let clues:string[];
   if(n===4&&flip())clues=[`${order[1]} is ${kind.hi} than ${order[0]} but ${kind.lo} than ${order[2]}.`,pair(order[2],order[3])];
   else clues=range(n-1).map(i=>pair(order[i],order[i+1]));
   clues=m.r.shuffle(clues);
   const q=m.r.pick(n===3?['top','bottom','mid']:['top','bottom','second']);
   const ans=q==='top'?order[n-1]:q==='bottom'?order[0]:q==='mid'?order[1]:order[n-2];
   const ask=q==='top'?`Which one is the ${kind.top}?`:q==='bottom'?`Which one is the ${kind.bottom}?`:q==='mid'?`Which one is in the middle?`:`Which one is the ${kind.second}?`;
   const sorted=[...order].reverse();
   return m.choose({ask,answer:ans,context:clues,
    clue:`Put the clues together to make one line from ${kind.bottom} to ${kind.top}.`,start:`Start with one clue and write the two names in order. Then add the next clue.`,
    steps:[['Join the clues to make one order.',`${kind.top}: ${sorted.join(', ')}`],[`The answer is ${ans}.`]],
    slips:order.filter(x=>x!==ans).map(x=>({value:x,slip:'a different one was named',say:'Check your order again. Each clue joins two of them.'}))},names);
  }},
 {id:'p1-intermediate-unit',family:'read:p1-012',from:[25711,25710],title:'Measure with a bigger unit made of smaller units',objective:'Use how many small units make one bigger unit to find how many small units long something is.',skillIds:['P1.S.LENGTH.01','P1.S.MD.01'],
  make:m=>{
   const u=m.r.pick(UNITSET),v=m.variant(2);
   if(v===0){
    const [a,b]=m.until(()=>[m.r.int(2,5),m.r.int(2,6)] as [number,number],([x,y])=>x*y<=30),ans=a*b;
    const stick:FigureItem[]=[{k:'poly',p:rect(0,2,a,1),fill:'a'},...range(a-1).map(i=>({k:'line' as const,p:[[i+1,2],[i+1,3]] as Pt[]}))];
    const row:FigureItem[]=range(b).map(i=>({k:'poly' as const,p:rect(i*a,0,a,1),fill:'b' as const}));
    return m.ask({ask:`How many ${u.small}s long is the ${u.big}?`,answer:ans,unit:`${u.small}s`,
     context:[`One ${u.mid} is as long as ${count(a,u.small)}.`,`The ${u.big} is as long as ${count(b,u.mid)}.`],
     picture:figure(`A ${u.mid} drawn above a row of ${b} ${u.mid}s for the ${u.big}. Each ${u.mid} is marked off in ${u.small}s.`,[...stick,...row,{k:'text',at:[a/2,3.7],t:`1 ${u.mid}`},{k:'text',at:[a*b/2,-.8],t:`${u.big}`}]),
     clue:`Each ${u.mid} is the same number of ${u.small}s long. Add that number once for every ${u.mid}.`,start:`One ${u.mid} is ${a} ${u.small}s. Count on by ${a} for each ${u.mid}.`,
     steps:[[`Each ${u.mid} is ${a} ${u.small}s.`],[`There are ${b} ${u.mid}s.`,`${Array(b).fill(a).join(' + ')} = ${ans}`]],
     slips:[{value:a+b,slip:'the two numbers were added',say:`The ${u.big} is ${b} ${u.mid}s long and every ${u.mid} is ${a} ${u.small}s. Add ${a} again and again.`},{value:b,slip:'only the number of '+u.mid+'s was given',say:`That counts the ${u.mid}s. The question asks for ${u.small}s.`}]});
   }
   const [a,b]=m.until(()=>[m.r.int(2,5),m.r.int(2,5)] as [number,number],([x,y])=>x*y<=20),D=a*b;
   return m.ask({ask:`How many ${u.mid}s long is the ${u.big}?`,answer:b,unit:`${u.mid}s`,
    context:[`The ${u.big} is as long as ${count(D,u.small)}.`,`One ${u.mid} is as long as ${count(a,u.small)}.`],
    picture:figure(`A ${u.mid} that is ${a} ${u.small}s long drawn above a ${u.big} that is ${D} ${u.small}s long. Both are marked off in ${u.small}s.`,[
     {k:'poly',p:rect(0,2,a,1),fill:'a'},...range(a-1).map(i=>({k:'line' as const,p:[[i+1,2],[i+1,3]] as Pt[]})),
     {k:'poly',p:rect(0,0,D,1),fill:'b'},...range(D-1).map(i=>({k:'line' as const,p:[[i+1,0],[i+1,1]] as Pt[],thin:true})),
     {k:'text',at:[a/2,3.7],t:`1 ${u.mid}`},{k:'text',at:[D/2,-.8],t:u.big}]),
    clue:`Find how many groups of ${a} fit into ${D}.`,start:`Count on by ${a} until you reach ${D}. Count how many times you do it.`,
    steps:[[`Count in groups of ${a}.`,Array.from({length:b},(_,i)=>a*(i+1)).join(', ')],[`There are ${b} groups, so the ${u.big} is ${b} ${u.mid}s long.`]],
    slips:[{value:D-a,slip:'the lengths were subtracted',say:`You need to find how many ${u.mid}s fit, not the difference.`},{value:D,slip:'the number of '+u.small+'s was given',say:`That is the length in ${u.small}s. The question asks for ${u.mid}s.`}]});
  }},
 {id:'p1-compare-two-units',family:'read:p1-019',from:[29324,29323],title:'Which unit is longer or shorter?',objective:'Use how many copies of two units measure the same length to tell which unit is longer.',skillIds:['P1.S.LENGTH.01'],
  make:m=>{
   const BY_SIZE=['bean','button','cube','paper clip','straw','pencil'],v=m.variant(3);
   const [i0,j0,L,ws,wl]=m.until(()=>{const i=m.r.int(0,4),j=m.r.int(i+1,5),l=m.r.pick([6,8,9,10,12]),d=[1,2,3,4,6].filter(x=>l%x===0&&l/x<=12),p=m.r.shuffle(d).slice(0,2).sort((x,y)=>x-y);
    return [i,j,l,p[0],p[1]] as [number,number,number,number,number];},([,,,a,b])=>a!==undefined&&b!==undefined&&a<b&&b/a<=3);
   const sw=m.r.int(0,1)===1,ua=sw?BY_SIZE[j0]:BY_SIZE[i0],ub=sw?BY_SIZE[i0]:BY_SIZE[j0],wa=sw?wl:ws,wb=sw?ws:wl;
   const na=L/wa,nb=L/wb,sc=0.8;
   const rowOf=(w:number,n:number,y:number,fill:'a'|'b',name:string):FigureItem[]=>[...range(n).map(i=>({k:'poly' as const,p:rect(i*w*sc,y,w*sc,1),fill})),{k:'text',at:[L*sc/2,y+1.6],t:name}];
   const items=[...rowOf(wa,na,0,'a',`${ua}s`),...rowOf(wb,nb,3,'b',`${ub}s`)];
   const longer=wa>wb?ua:ub,shorter=wa>wb?ub:ua,more=wa>wb?ub:ua;
   const ask=v===0?`Which is longer, one ${ua} or one ${ub}?`:v===1?`Which is shorter, one ${ua} or one ${ub}?`:`Which does Ben need more of to measure the line: ${ua}s or ${ub}s?`;
   const answer=v===0?longer:v===1?shorter:`${more}s`;
   const pic=figure(`Two rows with the same length. The bottom row is ${na} ${ua}s. The top row is ${nb} ${ub}s.`,items);
   const opts=v===2?[`${ua}s`,`${ub}s`]:[ua,ub],other=opts.find(x=>x!==answer)!;
   return m.choose({ask,answer,context:['Ben measures the same line with two different units.'],picture:pic,
    clue:'A longer unit fits fewer times along the same line. A shorter unit needs more copies.',start:`The line needs ${na} ${ua}s or ${nb} ${ub}s. Which number is smaller?`,
    steps:[[`The line is ${na} ${ua}s or ${nb} ${ub}s.`],[v===2?`${cap(more)}s are shorter, so more of them are needed.`:`The unit that needs fewer copies is longer: ${longer}. The one that needs more is shorter: ${shorter}.`],[`The answer is ${answer}.`]],
    slips:[{value:other,slip:'the unit with the opposite size was chosen',say:'Think again. If you need more copies, each copy is shorter.'}]},opts);
  }},
 {id:'p1-graph-from-clues',family:'read:p1-006',from:[27512,24664],title:'Find the counts from linked clues',objective:'Start from the one count that is given and use more and fewer clues and the total to find the other counts.',skillIds:['P1.S.GRAPH.01','P1.S.AS.05'],
  make:m=>{
   const kids=m.variant(2)===0,pair=m.r.int(0,1)===1,thing=m.r.pick(THINGS),owner=m.r.pick(NAMES);
   const cats=kids?m.r.shuffle([...NAMES.filter(n=>n!==owner)]).slice(0,4):m.r.shuffle([...COLOURS]).slice(0,4);
   const x=m.r.int(6,9),a=m.r.int(1,3),b=m.r.int(1,3),d=m.r.int(1,4),c0=x,c1=x-a,c2=c1+b,c3=d,total=c0+c1+c2+c3;
   const nm=(n:number)=>n===1?thing[0]:thing[1];
   const [k0,k1,k2,k3]=cats;
   const given=kids?`${k0} has ${x} ${thing[1]}.`:`${owner} has ${x} ${k0} ${thing[1]}.`;
   const less=kids?`${k1} has ${a} fewer ${nm(a)} than ${k0}.`:`${owner} has ${a} fewer ${k1} ${nm(a)} than ${k0} ${thing[1]}.`;
   const more=kids?`${k2} has ${b} more ${nm(b)} than ${k1}.`:`${owner} has ${b} more ${k2} ${nm(b)} than ${k1} ${thing[1]}.`;
   const tot=kids?`The 4 children have ${total} ${thing[1]} altogether.`:`${owner} has ${total} ${thing[1]} altogether.`;
   const stars=(n:number)=>Array(n).fill('★').join(' ');
   const tab=table(kids?`${cap(thing[1])} each child has (1 ★ is 1 ${thing[0]})`:`${cap(thing[1])} ${owner} has (1 ★ is 1 ${thing[0]})`,[kids?'Child':'Colour','Number'],cats.map((c,i)=>[c,i===0?stars(x):'']));
   const label=(k:string)=>kids?k:`${k} ${thing[1]}`;
   const whoDoes=kids?'':` does ${owner} have`;
   if(pair){
    return m.pair({ask:kids?`How many ${thing[1]} do ${k1} and ${k2} each have?`:`How many ${k1} ${thing[1]} and how many ${k2} ${thing[1]} does ${owner} have?`,context:['Read the clues.',given,less,more],picture:tab,
     clue:'Use the clues in order. Each clue links one row to the row before it.',start:`${k0} has ${x}. ${k1} has ${a} fewer than ${k0}.`,
     steps:[[`${cap(k1)} has ${a} fewer than ${x}.`,`${x} − ${a} = ${c1}`],[`${cap(k2)} has ${b} more than ${c1}.`,`${c1} + ${b} = ${c2}`]]},[c1,c2],[`(a) ${label(k1)}`,`(b) ${label(k2)}`]);
   }
   return m.ask({ask:kids?`How many ${thing[1]} does ${k3} have?`:`How many ${k3} ${thing[1]}${whoDoes}?`,answer:c3,unit:nm(c3),context:['Read the clues.',given,less,more,tot],picture:tab,
    clue:'Find the other rows first, one clue at a time. Then use the total.',start:`${k0} has ${x}. ${k1} has ${a} fewer than ${k0}.`,
    steps:[[`${cap(k1)} has ${a} fewer than ${x}.`,`${x} − ${a} = ${c1}`],[`${cap(k2)} has ${b} more than ${c1}.`,`${c1} + ${b} = ${c2}`],['Add the three rows you know.',`${c0} + ${c1} + ${c2} = ${c0+c1+c2}`],['Take them away from the total.',`${total} − ${c0+c1+c2} = ${c3}`]],
    slips:[{value:total-c0,slip:'only the first row was taken from the total',say:'You must also take away the other two rows you found.'},{value:c2,slip:'the count of another row was given',say:`That is another row. The question asks about ${k3}.`}]});
  }},
 {id:'p1-how-long-or-start',family:'read:p1-007',from:[25268,10553],title:'How long did it take? When did it start?',objective:'Find a time taken of one hour or half an hour from two times, or find the start time from the finish time.',skillIds:['P1.S.TIME.03','P1.S.TIME.01'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES),d=m.r.pick([30,60]);
   if(v===0){
    const s=m.r.int(1,11)*60+m.r.pick([0,30]),e=s+d;
    return m.choose({ask:`How long did ${who} take?`,answer:durWords(d),context:[`${who} started a puzzle at the time on Clock A. ${who} finished at the time on Clock B.`],
     picture:figure(`Clock A shows ${hourWords(s)}. Clock B shows ${hourWords(e)}.`,[...clockFace(0,s,'Clock A'),...clockFace(10,e,'Clock B')]),
     clue:'Read both clocks. Count how many hours or half hours there are from the first time to the second time.',start:`Clock A shows ${hourWords(s)}. Count on to Clock B.`,
     steps:[['Read Clock A.',hourWords(s)],['Read Clock B.',hourWords(e)],[`From the first time to the second time is ${durWords(d)}.`]],
     slips:[{value:'2 hours',slip:'too many hours were counted',say:'Count from the start time to the end time again. Check the hour hand.'},{value:d===30?'1 hour':'half an hour',slip:'half an hour and 1 hour were mixed up',say:'Half an hour is 30 minutes. 1 hour is 60 minutes.'}]},['1 hour','half an hour','2 hours']);
   }
   if(v===1){
    const e=m.r.int(2,12)*60+m.r.pick([0,30]),s=e-d,ans=hourWords(s);
    return m.choose({ask:`At what time did ${who} start?`,answer:ans,context:[`${who} finished a drawing at ${hourWords(e)}.`,`${who} took ${durWords(d)} to draw it.`],
     clue:'The start is earlier than the finish. Count back from the finish time.',start:`Count back ${durWords(d)} from ${hourWords(e)}.`,
     steps:[[`The finish time is ${hourWords(e)}.`],[`Count back ${durWords(d)}.`,hourWords(s)]],
     slips:[{value:hourWords(e+d),slip:'the time was counted forward',say:'The drawing started before it finished. Count back, not on.'}]},[hourWords(s+30),hourWords(s-30),hourWords(e+d),hourWords(e)].filter(x=>x!==ans));
   }
   const s=m.r.pick([7,8,9,10,13,14,15,16,17,18])*60+m.r.pick([0,30]),e=s+d;
   return m.choose({ask:`How long did ${who} read?`,answer:durWords(d),context:[`${who} read a book from ${fmtTime(s)} to ${fmtTime(e)}.`],
    clue:'Count on from the first time to the second time in hours or half hours.',start:`Start at ${fmtTime(s)}. How many half hours until ${fmtTime(e)}?`,
    steps:[[`The book was started at ${fmtTime(s)} and finished at ${fmtTime(e)}.`],[`Count on from ${fmtTime(s)} to ${fmtTime(e)}.`,durWords(d)]],
    slips:[{value:'2 hours',slip:'too many hours were counted',say:'Count on from the first time to the second time again.'}]},['1 hour','half an hour','2 hours']);
  }},
 {id:'p1-hours-or-minutes',family:'read:p1-027',from:[10306],title:'Hours or minutes?',objective:'Choose whether hours or minutes is the sensible unit for how long an everyday activity takes.',skillIds:['P1.S.TIME.02'],
  make:m=>{
   const [tpl,ns,unit]=m.r.pick(SENSE),n=m.r.pick(ns),who=m.r.pick(NAMES);
   const sentence=`${who} ${tpl.replace('{n}',String(n))}`,other=unit==='hours'?'minutes':'hours';
   return m.choose({ask:'Which word fits the blank?',answer:unit,context:[sentence],
    clue:'Think how long this really takes. Minutes are short times. Hours are long times.',start:`Would it really take ${n} ${other}? Or would it take ${n} ${unit}?`,
    steps:[['Think about how long this takes in real life.'],[`${n} ${unit} is a sensible time.`]],
    slips:[{value:other,slip:'an unsuitable unit was chosen',say:`${n} ${other} is too ${other==='hours'?'long':'short'} for this. Try the other word.`}]},['hours','minutes']);
  }},
 {id:'p1-price-from-money-and-need',family:'read:p1-010',from:[38615,26800],title:'How much does it cost? Money held plus money needed',objective:'Add the money someone has and the extra money still needed to find the price.',skillIds:['P1.S.MONEY.02','P1.S.AS.01'],
  make:m=>{
   const who=m.r.pick(NAMES),cents=m.variant(2)===1;
   const [item,lo,hi]=cents?m.r.pick(SMALLBUYS):m.r.pick(BUYS);
   const u=cents?5:1,price=m.r.int(lo/u,hi/u)*u,have=m.r.int(cents?1:5,price/u-2)*u,more=price-have,fmt=(n:number)=>cents?`${n}¢`:`$${n}`;
   return m.ask({ask:`How much does the ${item} cost?`,answer:price,unit:cents?'cents':'dollars',context:[`${who} has ${fmt(have)} but needs ${fmt(more)} more to buy a ${item}.`],
    clue:'The price is the money held plus the money still needed.',start:`Add ${fmt(have)} and ${fmt(more)}.`,
    steps:[[`${who} has ${fmt(have)} and needs ${fmt(more)} more.`],['The price is the money held plus the money still needed.',`${fmt(have)} + ${fmt(more)} = ${fmt(price)}`]],
    slips:[{value:Math.abs(have-more),slip:'the amounts were subtracted',say:'The money held does not buy it yet. Add the money still needed to find the price.'},{value:more,slip:'only the extra money was given',say:'That is the amount still needed. The price is more than that.'}]});
  }},
 {id:'p1-most-items-exact',family:'read:p1-020',from:[30832,67886],title:'The most items for an exact amount',objective:'Find the most things that can be bought when all the money is spent and the same thing can be bought more than once.',skillIds:['P1.S.MONEY.02','P1.S.AS.05'],
  make:m=>{
   const k=m.r.pick([3,4]),who=m.r.pick(NAMES);
   const best=(prices:number[],total:number)=>{const dp:number[]=Array(total+1).fill(-1);dp[0]=0;for(let t=1;t<=total;t++)for(const p of prices)if(t>=p&&dp[t-p]>=0)dp[t]=Math.max(dp[t],dp[t-p]+1);return dp[total];};
   const [items,total]=m.until(()=>{const it=m.r.shuffle([...SHOP]).slice(0,k).map(([n,lo,hi])=>[n,m.r.int(lo,hi)] as [string,number]);return [it,m.r.int(10,20)] as [[string,number][],number];},
    ([it,t])=>{const ps=it.map(x=>x[1]);return new Set(ps).size===k&&best(ps,t)>=3&&t%Math.min(...ps)!==0;});
   const ps=items.map(x=>x[1]),ans=best(ps,total);
   return m.ask({ask:'What is the greatest number of items that can be bought?',answer:ans,unit:'items',
    context:[`${who} has $${total} and spends all of it on stationery.`,'The same item can be bought more than once.'],
    picture:table('Prices',['Item','Price'],items.map(([n,p])=>[n,`$${p}`])),
    clue:'Cheap items let you buy more. Check combinations that use up exactly all the money.',start:`The cheapest item costs $${Math.min(...ps)}. Try to use it a lot, and add other items to spend exactly $${total}.`,
    steps:[['Try combinations that add up to exactly the money, starting with the cheapest items.'],[`The combination with the most items has ${ans} items.`]],
    slips:[{value:Math.floor(total/Math.min(...ps)),slip:'only the cheapest item was used, and some money was left over',say:'That does not spend all the money. Some money is left. Change one item so that nothing is left.'},{value:ans-1,slip:'a combination with fewer items was picked',say:'Look for a combination with more items that still uses all the money.'}]});
  }},
];
export default define(1,PATTERNS);
