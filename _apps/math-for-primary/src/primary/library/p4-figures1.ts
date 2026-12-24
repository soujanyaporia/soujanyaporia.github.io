import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {count,fraction,gcd,type Slip,type Step} from '../core/kit';

const cross=(a:Pt,b:Pt)=>a[0]*b[1]-a[1]*b[0],dot=(a:Pt,b:Pt)=>a[0]*b[0]+a[1]*b[1];
const sq=(n:number)=>n*n;

/** Pictures with lines, squares, layers and coins. */
const PATTERNS:Pattern[]=[
 {id:'p4-grid-parallel-perpendicular',family:'geometry-shapes:F009',from:[93289,114710,89397],title:'Find the line parallel or perpendicular to a grid line',objective:'Compare the direction of lines drawn on a square grid to find the one that is parallel or perpendicular to a given line.',skillIds:['P3.S.LINES.01'],
  make:m=>{
   const perp=m.variant(2)===1,flip=m.r.pick([1,-1]);
   const base=m.r.pick<Pt>([[2,1],[3,1],[3,2],[1,1],[1,2],[2,3],[4,1],[1,3]]),ref:Pt=[base[0]*flip,base[1]*m.r.pick([1,-1])];
   const dir:Pt=perp?[-ref[1],ref[0]]:ref;
   const right:Pt=m.r.pick([1,-1,2,-2].filter(k=>Math.abs(dir[0]*k)<=4&&Math.abs(dir[1]*k)<=4&&(perp||k!==1)).map(k=>[dir[0]*k,dir[1]*k] as Pt));
   const pool:Pt[]=[];for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++){const v:Pt=[x,y];if((!x&&!y)||cross(dir,v)===0||(perp?dot(ref,v)===0:cross(ref,v)===0))continue;pool.push(v);}
   const sin=(v:Pt)=>Math.abs(cross(dir,v))/Math.hypot(...v)/Math.hypot(...dir);
   const near=pool.sort((a,b)=>sin(a)-sin(b)).slice(0,10),wrong=m.until(()=>m.r.shuffle(near).slice(0,3),w=>new Set(w.map(v=>Math.abs(cross(v,[1,0]))+'/'+Math.sign(v[0]*v[1]))).size>=2);
   const vecs=m.r.shuffle([right,...wrong]),names=['CD','EF','GH','KL'],cells=m.r.shuffle([1,2,3,4,5]);
   const items:FigureItem[]=[];
   for(let x=0;x<=18;x++)items.push({k:'line',p:[[x,0],[x,12]],thin:true});
   for(let y=0;y<=12;y++)items.push({k:'line',p:[[0,y],[18,y]],thin:true});
   const put=(cell:number,v:Pt,pair:string)=>{
    const ox=(cell%3)*6,oy=Math.floor(cell/3)*6,sx=ox+m.r.int(Math.max(1,1-v[0]),Math.min(5,5-v[0])),sy=oy+m.r.int(Math.max(1,1-v[1]),Math.min(5,5-v[1]));
    const a:Pt=[sx,sy],b:Pt=[sx+v[0],sy+v[1]];
    items.push({k:'line',p:[a,b]},{k:'dot',at:a},{k:'dot',at:b});
    const lab=(p:Pt,s:number,t:string)=>items.push({k:'text',at:p,t,dx:-s*v[0]*9||-9,dy:-s*v[1]*9||-9});
    lab(a,1,pair[0]);lab(b,-1,pair[1]);
   };
   put(0,ref,'AB');vecs.forEach((v,i)=>put(cells[i],v,names[i]));
   const go=(v:Pt)=>[v[0]?`${Math.abs(v[0])} ${v[0]<0?'left':'right'}`:'',v[1]?`${Math.abs(v[1])} ${v[1]<0?'down':'up'}`:''].filter(Boolean).join(' and ');
   const rightName=names[vecs.indexOf(right)];
   const word=perp?'perpendicular':'parallel';
   return m.choose({ask:`Which line is ${word} to line AB?`,answer:`Line ${rightName}`,context:['The lines are drawn on a square grid.'],
    picture:figure(`A square grid with five lines. Starting at the first letter, line AB goes ${go(ref)} to its second letter. ${names.map((n,i)=>`Line ${n} goes ${go(vecs[i])}.`).join(' ')}`,items),
    clue:perp?'Perpendicular lines meet at a right angle. On a grid, a quarter turn swaps the “across” and “up” steps.':'Parallel lines go the same way and never meet. On a grid, they have the same steps across and up, in the same proportion.',
    start:`Line AB goes ${go(ref)} from A to B. Look for the line with ${perp?'steps that turn it a quarter turn':'the same sort of steps'}.`,
    steps:[['Count the steps from A to B.',go(ref)],perp?['A line at a right angle swaps the across and up steps, and changes the direction of one.',`Line ${rightName} goes ${go(right)}`]:['A parallel line has the same steps in the same proportion.',`Line ${rightName} goes ${go(right)}`],[`So the answer is line ${rightName}.`]],
    slips:wrong.map(v=>({value:`Line ${names[vecs.indexOf(v)]}`,slip:`line ${names[vecs.indexOf(v)]} looks similar`,say:`Count its steps: ${go(v)}. Compare with line AB, which goes ${go(ref)}.`})).slice(0,2)},
    wrong.map(v=>`Line ${names[vecs.indexOf(v)]}`));
  }},
 {id:'p4-two-squares-two-rectangles',family:'geometry-shapes:F011',from:[32411,13505],title:'A large square made of two squares and two rectangles',objective:'Use the areas of two squares to find the sides of a bigger square that also contains two identical rectangles.',skillIds:['P4.S.SHAPE.01','P4.S.AREA.01'],
  make:m=>{
   const [a,b]=m.until(()=>[m.r.int(4,9),m.r.int(2,8)],([x,y])=>y<x);
   const L=a+b,v=m.variant(4);
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,a,a),fill:'a'},{k:'poly',p:rect(a,a,b,b),fill:'b'},{k:'poly',p:rect(0,a,a,b),fill:'c'},{k:'poly',p:rect(a,0,b,a),fill:'c'},
    {k:'text',at:[a/2,a/2],t:`${a*a} cm²`},{k:'text',at:[a+b/2,a+b/2],t:`${b*b} cm²`},{k:'text',at:[0,0],t:'P',dx:-9,dy:-9},{k:'text',at:[L,0],t:'Q',dx:9,dy:-9},{k:'text',at:[L,L],t:'R',dx:9,dy:9},{k:'text',at:[0,L],t:'S',dx:-9,dy:9}];
   const rectArea=a*b;
   const all:{ask:string;answer:number;unit:string;steps:Step[];slips:Slip[]}[]=[
    {ask:'Find the area of one rectangle.',answer:rectArea,unit:'cm²',steps:[['Find the side of each square.',`${a*a} = ${a} × ${a} and ${b*b} = ${b} × ${b}`],['One rectangle is as long as the big square and as wide as the small square.',`${a} cm by ${b} cm`],['Multiply.',`${a} × ${b} = ${rectArea} cm²`]],slips:[{value:a*a-b*b,slip:'the two square areas were subtracted',say:'The rectangle has sides equal to the sides of the squares. Find those sides first.'},{value:a+b,slip:'the two sides were added',say:'Area is length times width.'}]},
    {ask:'Find the perimeter of PQRS.',answer:4*L,unit:'cm',steps:[['Find the side of each square.',`${a} cm and ${b} cm`],['Each side of PQRS is a big side plus a small side.',`${a} + ${b} = ${L} cm`],['PQRS is a square with four equal sides.',`4 × ${L} = ${4*L} cm`]],slips:[{value:L,slip:'only one side was found',say:'That is one side. Find the whole way round.'},{value:a*a+b*b,slip:'the areas were added',say:'That adds the areas of the two squares. Perimeter is the distance round, so find the sides first.'}]},
    {ask:'Find the area of PQRS.',answer:L*L,unit:'cm²',steps:[['Find the side of each square.',`${a} cm and ${b} cm`],['Each side of PQRS is a big side plus a small side.',`${a} + ${b} = ${L} cm`],['PQRS is a square.',`${L} × ${L} = ${L*L} cm²`]],slips:[{value:a*a+b*b,slip:'only the two squares were added',say:'The two rectangles are part of PQRS too.'},{value:a*a+b*b+rectArea,slip:'only one rectangle was added',say:'There are two identical rectangles.'}]},
    {ask:'Find the total area of the two rectangles.',answer:2*rectArea,unit:'cm²',steps:[['Find the side of each square.',`${a} cm and ${b} cm`],['One rectangle is as long as the big square and as wide as the small square.',`${a} × ${b} = ${rectArea} cm²`],['There are two identical rectangles.',`2 × ${rectArea} = ${2*rectArea} cm²`]],slips:[{value:rectArea,slip:'only one rectangle was counted',say:'There are two identical rectangles.'},{value:a*a-b*b,slip:'the two square areas were subtracted',say:'Find the sides of the squares first.'}]},
   ],q=all[v];
   return m.ask({...q,context:[`The figure PQRS is made of two squares and two identical rectangles. The area of the big square is ${a*a} cm². The area of the small square is ${b*b} cm².`],
    picture:figure(`A square PQRS made of a big square of area ${a*a} cm² in the corner P, a small square of area ${b*b} cm² in the corner R, and two identical rectangles in the other two corners.`,items),
    clue:'The sides of the squares are also the sides of the rectangles.',start:`Find the side of the big square (${a*a} = ? × ?) and of the small square (${b*b} = ? × ?).`});
  }},
 {id:'p4-brick-layers-total',family:'patterns:F009',from:[113265],title:'Bricks in a wall built in growing layers',objective:'Work out how many bricks are in each layer of a wall, then find the total for a number of layers or the number of layers for a total.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const s=m.r.pick([1,2,3]),d=m.r.pick([1,2]),size=(k:number)=>s+d*(k-1),total=(n:number)=>{let t=0;for(let k=1;k<=n;k++)t+=size(k);return t;};
   const v=m.variant(3),n=m.r.int(8,12),n2=m.r.int(7,13);
   const items:FigureItem[]=[],W=size(3);
   for(let k=1;k<=3;k++){const c=size(k);for(let i=0;i<c;i++)items.push({k:'poly',p:rect((W-c)/2+i,(3-k)*.7,1,.7),fill:'b'});items.push({k:'text',at:[-1.3,(3-k)*.7+.35],t:`Layer ${k}`});}
   const pic=figure(`A wall of bricks. Layer 1 has ${count(size(1),'brick')}, layer 2 has ${size(2)} and layer 3 has ${size(3)}. Each layer has the same number more bricks than the layer above.`,items);
   const ctx=['A wall is built in layers of bricks, as shown. The pattern continues in the same way.'];
   const tstep=(N:number):[string,string][]=>[['Find how many more bricks each layer has than the one above.',`${size(2)} − ${size(1)} = ${d}`],[`Write down the number of bricks in each of the ${N} layers.`,Array.from({length:N},(_,i)=>size(i+1)).join(', ')],['Add them.',`${Array.from({length:N},(_,i)=>size(i+1)).join(' + ')} = ${total(N)}`]];
   const nstep=(N:number):[string,string][]=>[['Find how many more bricks each layer has than the one above.',`${size(2)} − ${size(1)} = ${d}`],['Add layer after layer until the total is reached.',Array.from({length:N},(_,i)=>size(i+1)).join(' + ')+` = ${total(N)}`],['Count the layers added.',`${N} layers`]];
   const common={context:ctx,picture:pic,clue:'Each layer has the same number of bricks more than the layer above it, so list the layers and add.'};
   if(v===0)return m.ask({...common,ask:`How many bricks are needed for a wall of ${n} layers?`,answer:total(n),unit:'bricks',start:`Layer 1 has ${count(size(1),'brick')}, layer 2 has ${size(2)}, layer 3 has ${size(3)}. Keep going to layer ${n}.`,steps:tstep(n),
    slips:[{value:size(n),slip:'only the last layer was counted',say:'That is the bricks in layer '+n+' only. The wall has all the layers.'},{value:total(n-1),slip:'one layer was left out',say:`Count ${n} layers, from layer 1 to layer ${n}.`}]});
   if(v===1)return m.ask({...common,ask:`A wall has ${total(n)} bricks altogether. How many layers does it have?`,answer:n,unit:'layers',start:`Layer 1 has ${count(size(1),'brick')} and layer 2 has ${size(2)}. Write down the bricks in each next layer and keep adding them up.`,steps:nstep(n),
    slips:[{value:n-1,slip:'one layer too few',say:'Check that your total reaches the number of bricks exactly, and count the first layer.'},{value:n+1,slip:'one layer too many',say:'Stop when the total reaches the number of bricks, and do not add another layer.'}]});
   return m.pair({...common,ask:`(a) How many bricks are in a wall of ${n} layers? (b) A wall has ${total(n2)} bricks. How many layers does it have?`,start:`List the bricks in each layer: ${size(1)}, ${size(2)}, ${size(3)}, … and add as you go.`,steps:[...tstep(n),...nstep(n2).slice(1).map(([t,e]):[string,string]=>['(b) '+t,e])]},[total(n),n2],['(a) Bricks','(b) Layers']);
  }},
 {id:'p4-two-missing-sum',family:'patterns:F003',from:[18513],title:'Two missing numbers in a two-row diagram: find their sum',objective:'Find the rule that links the top and bottom numbers, fill in two missing numbers and add them.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const kind=m.variant(3),t0=m.r.int(2,12)*(kind===0?5:1),d=m.r.int(1,6)*(kind===0?5:1);
   const k=kind===0?1:m.r.int(2,5),c=kind===2?m.r.int(2,9)*5:kind===0?m.r.int(2,12)*10:0;
   const top=Array.from({length:5},(_,i)=>t0+d*i),bot=top.map(x=>k*x+c);
   const [i,j]=m.until(()=>[m.r.int(0,4),m.r.int(0,4)],([x,y])=>x!==y);
   const T=top.map(String),B=bot.map(String);T[i]='?';B[j]='?';
   const rule=kind===0?`add ${c}`:kind===1?`multiply by ${k}`:`multiply by ${k} and then add ${c}`;
   return m.ask({ask:'What is the sum of the two missing numbers?',answer:top[i]+bot[j],context:['In each column, the bottom number comes from the top number by the same rule.'],
    picture:table('Top and bottom numbers',['','Column 1','Column 2','Column 3','Column 4','Column 5'],[['Top',...T],['Bottom',...B]]),
    clue:'Use a column with both numbers to find the rule. Then use the rule for each missing number.',start:`Look at a full column: top ${top[[0,1,2,3,4].find(x=>x!==i&&x!==j)!]}, bottom ${bot[[0,1,2,3,4].find(x=>x!==i&&x!==j)!]}. What was done to the top number?`,
    steps:[['Find the rule from the full columns.',`Rule: ${rule}`],[`Column ${i+1} has a missing top number. Work backwards from the bottom.`,`top = ${top[i]}`],[`Column ${j+1} has a missing bottom number. Use the rule on the top.`,`bottom = ${bot[j]}`],['Add the two missing numbers.',`${top[i]} + ${bot[j]} = ${top[i]+bot[j]}`]],
    slips:[{value:top[i],slip:'only the missing top number was given',say:'There are two missing numbers. Find both and add them.'},{value:bot[j],slip:'only the missing bottom number was given',say:'There are two missing numbers. Find both and add them.'}]});
  }},
 {id:'p4-missing-square-number',family:'patterns:F008',from:[105729],title:'The missing number in a list of square numbers',objective:'Recognise a list of square numbers whose roots go up by the same step and find the one that is missing.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const kind=m.variant(5),step=[2,2,3,5,1][kind],r0=m.r.pick([[2,4,6],[1,3,5,7],[3,6],[5,10],[2,3,4,5,6,7,8]][kind]),len=kind===3?5:m.r.pick([6,7]);
   const roots=Array.from({length:len},(_,i)=>r0+step*i),gap=m.r.int(2,len-3),terms=roots.map(x=>String(x*x));terms[gap]='?';
   const what=['even numbers','odd numbers','multiples of 3','multiples of 5','counting numbers'][kind];
   return m.ask({ask:'What is the missing number?',answer:sq(roots[gap]),context:['Study the number pattern.'],show:terms.join(', '),
    clue:'Look for the square numbers. Each one is a number multiplied by itself.',start:`${roots[0]*roots[0]} = ${roots[0]} × ${roots[0]} and ${roots[1]*roots[1]} = ${roots[1]} × ${roots[1]}. What do you notice about ${roots[0]} and ${roots[1]}?`,
    steps:[['Write each number as a number times itself.',roots.filter((_,i)=>i!==gap).map(x=>`${x*x} = ${x} × ${x}`).join(', ')],[`The numbers that are multiplied are ${what}, going up by ${step} each time.`,roots.map((x,i)=>i===gap?'?':x).join(', ')],['Find the missing one and square it.',`${roots[gap]} × ${roots[gap]} = ${sq(roots[gap])}`]],
    slips:[{value:(sq(roots[gap-1])+sq(roots[gap+1]))/2,slip:'the middle of its neighbours was used',say:'The gaps between square numbers are not the same. Find the numbers that are multiplied by themselves.'},{value:roots[gap],slip:'the number was not squared',say:`${roots[gap]} is the number that is multiplied by itself. Multiply it by itself.`}]});
  }},
 {id:'p4-coin-figure-sequence',family:'patterns:F010',from:[114722],title:'Coins in a growing figure pattern',objective:'Find how the number of coins grows from the first three figures, then use it for a later figure or a given number of coins.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(6),shape=v%3,which=v>=3,count=(n:number)=>shape===0?4*n+1:shape===1?4*n:n*(n+1);
   const pts=(n:number):Pt[]=>{const p:Pt[]=[];if(shape===0){p.push([0,0]);for(let i=1;i<=n;i++)p.push([i,0],[-i,0],[0,i],[0,-i]);}else if(shape===1){for(let x=0;x<=n;x++)for(let y=0;y<=n;y++)if(!x||!y||x===n||y===n)p.push([x,y]);}else for(let x=0;x<=n;x++)for(let y=0;y<n;y++)p.push([x,y]);return p;};
   const items:FigureItem[]=[];let off=0;
   for(let n=1;n<=3;n++){const p=pts(n),lo=Math.min(...p.map(a=>a[0])),hi=Math.max(...p.map(a=>a[0])),y0=Math.min(...p.map(a=>a[1]));
    for(const [x,y] of p)items.push({k:'circle',c:[off+x-lo,y],r:.4,fill:'b'});
    items.push({k:'text',at:[off+(hi-lo)/2,y0-1.1],t:`Figure ${n}`});off+=hi-lo+3;}
   const N=m.until(()=>m.r.int(8,13),x=>![1,2,3].some(k=>count(k)===x||count(k)===count(x))),T=count(N),desc=shape===0?'a coin in the middle and the same number of coins going out in each of four directions':shape===1?'coins round the edge of a square':'coins in a rectangle with one more column than rows';
   const pic=figure(`Figures 1, 2 and 3 made of coins: ${desc}. Figure 1 has ${count(1)} coins, Figure 2 has ${count(2)} and Figure 3 has ${count(3)}.`,items);
   const ctx=['Coins are used to make a pattern of figures. The first three figures are shown. The pattern goes on in the same way.'];
   const rule=shape===0?[`Figure ${N} has ${N} coins in each of four directions, and one in the middle.`,`4 × ${N} + 1 = ${T}`]:shape===1?[`Figure ${N} has a square of ${N+1} coins on each side, with ${4*N} coins round the edge.`,`4 × ${N} = ${T}`]:[`Figure ${N} has ${N+1} columns and ${N} rows of coins.`,`${N+1} × ${N} = ${T}`];
   const lookup:[string,string]=shape===0?['Each figure has 4 more coins than the one before.',`${count(1)}, ${count(2)}, ${count(3)}, ${count(4)}, …`]:shape===1?['Each figure has 4 more coins than the one before.',`${count(1)}, ${count(2)}, ${count(3)}, ${count(4)}, …`]:['Each figure has a row and a column more than the one before.',`1 × 2, 2 × 3, 3 × 4, …`];
   const common={context:ctx,picture:pic,clue:'Look at how each figure is made from the figure number.'};
   if(which)return m.ask({...common,ask:`Which figure is made with ${T} coins?`,answer:N,start:`Work out how many coins Figure 4 and Figure 5 would use, and keep going until you reach ${T}.`,
    steps:[lookup,[`Find the figure that uses ${T} coins.`,rule[1]],[`So the figure number is ${N}.`]],
    slips:[{value:N+1,slip:'one figure too far',say:`Check how many coins Figure ${N+1} would use.`},{value:N-1,slip:'one figure too early',say:`Check how many coins Figure ${N-1} would use.`}]});
   return m.ask({...common,ask:`How many coins are used for Figure ${N}?`,answer:T,unit:'coins',start:`Figure 1 has ${count(1)} coins, Figure 2 has ${count(2)} and Figure 3 has ${count(3)}. How is Figure 4 made?`,
    steps:[lookup,rule as [string,string]],
    slips:[{value:count(N)+(shape===2?2*(N+1):4),slip:'one figure too far',say:`Check which figure you want: Figure ${N}.`},{value:count(3)*N/3,slip:'the coins were treated as growing evenly from Figure 3',say:'Look at how the coins are arranged in each figure.'}]});
  }},
 {id:'p4-fraction-of-shapes',family:'new:fraction-of-shapes',from:[114857],title:'The fraction of the shapes that are of one kind',objective:'Count the shapes in a picture and write the fraction that are of one kind in simplest form.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const n=m.r.pick([8,10,12,15,16,18,20,24]),v=m.variant(3);
   const [c,t,s]=m.until(()=>{const c=m.r.int(2,n-4),t=m.r.int(2,n-c-2);return [c,t,n-c-t];},([c,t,s])=>s>=2&&gcd(v===0?c:v===1?t:n-s,n)>1);
   const kinds=m.r.shuffle([...Array(c).fill('circle'),...Array(t).fill('triangle'),...Array(s).fill('square')]),cols=Math.ceil(n/(n>12?3:2)),items:FigureItem[]=[];
   kinds.forEach((k,i)=>{const x=(i%cols)*1.5,y=-Math.floor(i/cols)*1.5;
    if(k==='circle')items.push({k:'circle',c:[x,y],r:.5,fill:'a'});else if(k==='square')items.push({k:'poly',p:rect(x-.5,y-.5,1,1),fill:'b'});else items.push({k:'poly',p:[[x-.55,y-.45],[x+.55,y-.45],[x,y+.55]],fill:'c'});});
   const target=v===0?c:v===1?t:n-s,name=v===0?'circles':v===1?'triangles':'not squares';
   const ask=v===2?'What fraction of the shapes are not squares? Give your answer in simplest form.':`What fraction of the shapes are ${name}? Give your answer in simplest form.`;
   return m.ask({ask,answer:fraction(target,n),context:['Look at the shapes.'],picture:figure(`${n} shapes in rows: ${c} circles, ${t} triangles and ${s} squares.`,items),extra:{requireSimplified:true},
    clue:'The fraction is the number of those shapes over the number of all the shapes.',start:`Count all the shapes. Then count ${v===2?'the shapes that are not squares':name}.`,
    steps:[['Count all the shapes.',`${n} shapes`],[v===2?'Count the shapes that are not squares: circles and triangles.':`Count the ${name}.`,v===2?`${c} + ${t} = ${target}`:`${target} ${name}`],['Write the fraction.',`${target}/${n}`],['Divide the top and bottom by the same number to simplify.',`${target}/${n} = ${fraction(target,n)}`]],
    slips:[{value:`${target}/${n}`,slip:'the fraction was not simplified',say:`${target}/${n} can be simplified. Divide the top and the bottom by the same number.`},{value:fraction(target,n-target),slip:'the part was put over the other shapes',say:'Put the number of those shapes over all the shapes.'}]});
  }},
 {id:'p4-equal-cost-items',family:'new:equal-cost-items',from:[42061],title:'Some of one item cost as much as some of another',objective:'Use the fact that two different groups of items cost the same to find the price of one item.',skillIds:['P4.S.MD.01','P4.S.MD.03'],
  make:m=>{
   const [k1,k2]=m.r.pick<[number,number]>([[5,3],[4,3],[3,2],[5,2],[7,3],[7,4],[5,4]]),u=m.r.int(2,9),t=k2*u,s=k1*u;
   const [A,B]=m.r.pick<[string,string]>([['tie','shirt'],['pen','notebook'],['cap','belt'],['mug','plate'],['ribbon','card']]),v=m.variant(3);
   const head=`${k1} ${A}s cost as much as ${k2} ${B}s.`;
   const units=`${A}: ${k2} units, ${B}: ${k1} units`;
   const base={clue:'Both groups cost the same. Find the cost of one group, then share it.'};
   if(v===0)return m.ask({...base,ask:`What is the cost of one ${B}?`,answer:s,unit:'$',context:[head,`One ${A} costs $${t}.`],start:`Find the cost of ${k1} ${A}s first.`,
    steps:[[`Find the cost of ${k1} ${A}s.`,`${k1} × ${t} = ${k1*t}`],[`The ${k2} ${B}s cost the same. Share it equally.`,`${k1*t} ÷ ${k2} = ${s}`]],slips:[{value:k1*t,slip:`the cost of the ${A}s was given`,say:`That is the cost of ${k1} ${A}s. It is also the cost of ${k2} ${B}s. Share it.`},{value:t*k2/k1,slip:'the wrong way round',say:`There are fewer ${B}s, so each ${B} costs more than each ${A}.`}]});
   if(v===1)return m.ask({...base,ask:`What is the cost of one ${B}?`,answer:s,unit:'$',context:[head,`One ${B} costs $${s-t} more than one ${A}.`],start:`Draw one ${A} as ${k2} units and one ${B} as ${k1} units. How many units is the $${s-t}?`,
    steps:[[`${k1} ${A}s = ${k2} ${B}s, so one ${A} is ${k2} units and one ${B} is ${k1} units.`,units],['Find the units in the difference.',`${k1} − ${k2} = ${k1-k2} units`],['Find the value of 1 unit.',`${s-t} ÷ ${k1-k2} = ${u}`],[`Find the cost of one ${B}.`,`${k1} × ${u} = ${s}`]],slips:[{value:t,slip:`the cost of an ${A} was given`,say:`Check which item is asked for: the ${B}.`},{value:s-t,slip:'the difference was given',say:'That is how much more a '+B+' costs. Find the value of one unit first.'}]});
   return m.ask({...base,ask:`What is the cost of one ${B}?`,answer:s,unit:'$',context:[head,`One ${A} and one ${B} cost $${s+t} altogether.`],start:`Draw one ${A} as ${k2} units and one ${B} as ${k1} units. How many units do they make together?`,
    steps:[[`${k1} ${A}s = ${k2} ${B}s, so one ${A} is ${k2} units and one ${B} is ${k1} units.`,units],['Find the units altogether.',`${k2} + ${k1} = ${k1+k2} units`],['Find the value of 1 unit.',`${s+t} ÷ ${k1+k2} = ${u}`],[`Find the cost of one ${B}.`,`${k1} × ${u} = ${s}`]],slips:[{value:t,slip:`the cost of an ${A} was given`,say:`Check which item is asked for: the ${B}.`},{value:u,slip:'the value of one unit was given',say:`A ${B} is ${k1} units. Multiply.`}]});
  }},
];
export default define(4,PATTERNS);
