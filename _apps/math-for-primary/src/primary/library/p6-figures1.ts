import {define,type Maker,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Fill,type Pt} from './figure';
import {fraction,gcd,money,num,plain,two,NAMES} from '../core/kit';

/** Figure questions, part 1: directions, patterns, views, grids, symmetry and nets. */
const LETTERS=['A','B','C','D'];
const txt=(at:Pt,t:string,dx=0,dy=0):FigureItem=>({k:'text',at,t,...(dx?{dx}:{}),...(dy?{dy}:{})});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const shuffled=<T,>(m:Maker,a:T[])=>m.r.shuffle([...a]);
const grid=(w:number,h:number):FigureItem[]=>[...range(w+1).map(x=>({k:'line' as const,p:[[x,0],[x,h]] as Pt[],thin:true,dash:true})),...range(h+1).map(y=>({k:'line' as const,p:[[0,y],[w,y]] as Pt[],thin:true,dash:true}))];
const spot=(name:string,p:Pt):FigureItem[]=>[{k:'dot',at:p},txt(p,name,11,11)];

/* ---------- compass ---------- */
const DIRS=['north','north-east','east','south-east','south','south-west','west','north-west'];
const STEP:Pt[]=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
/** Direction of p as seen from q, or -1 when it is not exactly one of the eight. */
const dirOf=(p:Pt,q:Pt)=>{const dx=p[0]-q[0],dy=p[1]-q[1];if((!dx&&!dy)||(dx&&dy&&Math.abs(dx)!==Math.abs(dy)))return -1;return STEP.findIndex(s=>s[0]===Math.sign(dx)&&s[1]===Math.sign(dy));};
const PLACES=['A','B','C','D','F','G','H'];
const same=(a:Pt,b:Pt)=>a[0]===b[0]&&a[1]===b[1];
const anyPoint=(m:Maker,size:number):Pt=>[m.r.int(0,size),m.r.int(0,size)];
function along(m:Maker,from:Pt,d:number,size:number):Pt|null{const all=range(size).map(i=>[from[0]+STEP[d][0]*(i+1),from[1]+STEP[d][1]*(i+1)] as Pt).filter(p=>p.every(v=>v>=0&&v<=size));return all.length?m.r.pick(all):null;}
function fillPlaces(m:Maker,fixed:Pt[],n:number,ok:(p:Pt)=>boolean=()=>true){const out=[...fixed];for(let t=0;out.length<n&&t<300;t++){const p=anyPoint(m,6);if(!out.some(q=>same(p,q))&&ok(p))out.push(p);}return out;}
const compassPicture=(pts:Pt[])=>figure(`A square grid map with north at the top. Positions as (squares to the east, squares to the north): ${pts.map((p,i)=>`${PLACES[i]} (${p[0]}, ${p[1]})`).join(', ')}.`,
 [...grid(6,6),...pts.flatMap((p,i)=>spot(PLACES[i],p)),{k:'line',p:[[7.3,3.6],[7.3,5.4]],arrow:true},txt([7.3,6],'North')]);
const where=(a:string,b:string,d:number)=>`${a} is ${DIRS[d]} of ${b}`;

function compass(m:Maker){
 const v=m.variant(4),clue='Stand at the place after the word “of” or “from”, and look towards the other place.';
 const base={clue,extra:{}};
 if(v===0){
  const q=anyPoint(m,6),d=m.r.int(0,7),p=along(m,q,d,6);if(!p)return null;
  const pts=fillPlaces(m,[p,q],6);
  return m.choose({...base,ask:'In which direction is A from B?',answer:DIRS[d],context:['The map shows some places on an island.'],picture:compassPicture(pts),
   start:'Put your finger on B. Then move in a straight line to A.',steps:[['Start at B, the place you are looking from.','B'],['Move from B to A and compare the movement with the north arrow.',`A is ${DIRS[d]} of B`]],
   slips:[{value:DIRS[(d+4)%8],slip:'the direction was taken from A instead of from B',say:'That is the direction of B from A. Start at B and look towards A.'}]},[DIRS[(d+4)%8],DIRS[(d+2)%8],DIRS[(d+6)%8],DIRS[(d+1)%8]]);
 }
 if(v===1){
  const q=anyPoint(m,6),d=m.r.int(0,7),p=along(m,q,d,6);if(!p)return null;
  const pts=fillPlaces(m,[q,p],7,x=>dirOf(x,q)!==d);if(pts.length<7)return null;
  const order=shuffled(m,pts),name=(x:Pt)=>PLACES[order.indexOf(x)],ref=name(pts[0]),ans=name(pts[1]);
  const opposite=order.find(x=>dirOf(x,pts[0])===(d+4)%8),others=shuffled(m,PLACES.filter(n=>n!==ref&&n!==ans));
  return m.choose({...base,ask:`Which place is ${DIRS[d]} of ${ref}?`,answer:ans,context:['The map shows some places on an island.'],picture:compassPicture(order),
   start:`Put your finger on ${ref} and move ${DIRS[d]} in a straight line.`,steps:[[`Start at ${ref}.`,ref],[`Move ${DIRS[d]} until you reach a place.`,`You reach ${ans}.`]],
   slips:opposite?[{value:name(opposite),slip:'the opposite direction was used',say:`That place is ${DIRS[(d+4)%8]} of ${ref}. Go the other way.`}]:[]},[...(opposite?[name(opposite)]:[]),...others]);
 }
 if(v===2){
  const pts=fillPlaces(m,[],7),pairs:[number,number,number][]=[];
  pts.forEach((p,i)=>pts.forEach((q,j)=>{const d=dirOf(p,q);if(i!==j&&d>=0)pairs.push([i,j,d]);}));
  if(!pairs.length)return null;
  const diagonal=pairs.filter(x=>x[2]%2),right=m.r.pick(diagonal.length?diagonal:pairs),[i,j,d]=right,answer=where(PLACES[i],PLACES[j],d);
  const wrong=[where(PLACES[j],PLACES[i],d)];
  for(const x of shuffled(m,pairs)){if(wrong.length>=3)break;const w=where(PLACES[x[0]],PLACES[x[1]],(x[2]+m.r.pick([2,4,6]))%8);if((x[0]!==i||x[1]!==j)&&!wrong.includes(w))wrong.push(w);}
  if(wrong.length<3)return null;
  return m.choose({...base,ask:'Which statement about the map is correct?',answer,context:['The map shows some places on an island.'],picture:compassPicture(pts),
   start:'For each statement, start at the second letter and look towards the first letter.',steps:[[`Check the statement about ${PLACES[i]} and ${PLACES[j]}. Start at ${PLACES[j]}.`,PLACES[j]],[`Moving to ${PLACES[i]} goes ${DIRS[d]}.`,answer]],
   slips:[{value:wrong[0],slip:'the two places were swapped',say:'The two places are the wrong way round. Start at the place after “of”.'}]},wrong);
 }
 const me:Pt=[m.r.int(1,5),m.r.int(1,5)],d1=m.r.int(0,7),turn=m.r.pick([45,90,135]),cw=m.r.pick([true,false]),d2=(d1+(cw?turn:360-turn)/45)%8;
 const first=along(m,me,d1,6),second=along(m,me,d2,6);if(!first||!second)return null;
 const eighths=(cw?turn:360-turn)/45,fits=(x:Pt)=>{const from=dirOf(first,x),to=dirOf(second,x);return from>=0&&to>=0&&(from+eighths)%8===to;}; // the same turn from another place would be a second answer
 const pts=fillPlaces(m,[me,first,second],7,x=>!fits(x));if(pts.length<7)return null;
 const order=shuffled(m,pts),name=(x:Pt)=>PLACES[order.indexOf(x)],who=m.r.pick(NAMES),ans=name(me),a=name(first),b=name(second),way=cw?'clockwise':'anticlockwise';
 return m.choose({...base,ask:`Which place is ${who} at?`,answer:ans,context:[`The map shows some places on an island.`,`${who} is at one of the places and is facing ${a}. After turning ${turn}° ${way}, ${who} is facing ${b}.`],picture:compassPicture(order),
  start:`At the correct place, turning ${turn}° ${way} moves your view from ${a} to ${b}. Test the places one by one.`,
  steps:[[`From ${ans}, ${a} is ${DIRS[d1]}.`,ans],[`Turn ${turn}° ${way} from ${DIRS[d1]}.`,`${who} now faces ${DIRS[d2]}.`],[`${b} is ${DIRS[d2]} of ${ans}, so ${who} is at ${ans}.`,ans]]},shuffled(m,PLACES.filter(n=>![ans,a,b].includes(n))));
}

/* ---------- square patterns ---------- */
interface Shape {name:string;cells:(n:number)=>Pt[];a:number;b:number;c:number}
const block=(w:number,h:number,x=0,y=0):Pt[]=>range(w).flatMap(i=>range(h).map(j=>[x+i,y+j] as Pt));
/** count = a n² + b n + c */
const SHAPES:Shape[]=[
 {name:'letter L',cells:n=>[[0,0],...block(n,1,1,0),...block(1,n,0,1)],a:0,b:2,c:1},
 {name:'cross',cells:n=>[[n,n],...block(n,1,0,n),...block(n,1,n+1,n),...block(1,n,n,0),...block(1,n,n,n+1)],a:0,b:4,c:1},
 {name:'letter T',cells:n=>[[n,n],...block(n,1,0,n),...block(n,1,n+1,n),...block(1,n,n,0)],a:0,b:3,c:1},
 {name:'long block two squares tall with one square on top',cells:n=>[...block(n+1,2),[0,2]],a:0,b:2,c:3},
 {name:'large square with one square on top',cells:n=>[...block(n,n),[0,n]],a:1,b:0,c:1},
 {name:'large square with two squares on top',cells:n=>[...block(n+1,n+1),[0,n+1],[n,n+1]],a:1,b:2,c:3},
 {name:'rectangle that is one square wider than it is tall',cells:n=>block(n+1,n),a:1,b:1,c:0},
];
const countOf=(s:Shape,n:number)=>s.a*n*n+s.b*n+s.c;
/** Figures 1, 2 and 3 side by side. */
function row(figs:{p:Pt[];fill:Fill}[][]):FigureItem[]{
 let x=0;const items:FigureItem[]=[];
 figs.forEach((shapes,i)=>{const xs=shapes.flatMap(s=>s.p.map(q=>q[0])),w=Math.max(...xs)-Math.min(...xs),x0=x-Math.min(...xs);
  items.push(...shapes.map(s=>({k:'poly' as const,p:s.p.map(q=>[q[0]+x0,q[1]] as Pt),fill:s.fill,thin:true})),txt([x+w/2,0],`Figure ${i+1}`,0,-20));x+=w+Math.max(1.5,w/4);});
 return items;
}
const cellsToShapes=(cells:Pt[],fill:Fill)=>cells.map(([x,y])=>({p:rect(x,y,1,1),fill}));
const ruleText=(s:Shape,n:number)=>s.a?`${n} × ${n}${s.b?` + ${s.b===1?'':s.b+' × '}${n}`:''}${s.c?` + ${s.c}`:''}`:`${s.b} × ${n} + ${s.c}`;
const howGrows=(s:Shape)=>{const [p,q,r]=[1,2,3].map(n=>countOf(s,n));return s.a?`The figures use ${p}, ${q}, ${r} squares. The increase grows by ${2*s.a} each time, so a large square or rectangle is part of each figure.`:`The figures use ${p}, ${q}, ${r} squares. Each figure has ${s.b} more squares than the one before.`;};

function singleCount(m:Maker){
 const v=m.variant(4),s=v===3?m.r.pick(SHAPES.filter(x=>x.a)):m.r.pick(SHAPES),pic=figure(`A pattern of figures made of identical small squares, each shaped like a ${s.name}. ${[1,2,3].map(n=>`Figure ${n} has ${countOf(s,n)} squares`).join('. ')}.`,row([1,2,3].map(n=>cellsToShapes(s.cells(n),'a'))));
 const context=['The figures are made of identical squares. The pattern continues in the same way.'],clue='Find how the number of squares is linked to the figure number.',start=`Count the squares in Figures 1, 2 and 3: ${[1,2,3].map(n=>countOf(s,n)).join(', ')}.`;
 const big=()=>s.a?m.r.int(19,35):m.r.int(15,90);
 const rule:[string,string]=[howGrows(s),s.a?`Squares in Figure n: ${ruleText(s,0).replace(/0/g,'n')}`:`Squares in Figure n: ${s.b} × n + ${s.c}`];
 if(v===0){
  const n=big(),total=countOf(s,n);
  return m.ask({ask:`Which figure number uses ${num(total)} squares?`,answer:n,context,picture:pic,clue,start,
   steps:[rule,s.a?[`Try figure numbers until the rule gives ${num(total)}.`,`${ruleText(s,n)} = ${num(total)}`]:['Work backwards from the number of squares.',`(${total} − ${s.c}) ÷ ${s.b} = ${n}`],['State the figure number.',`Figure ${n}`]],
   slips:s.a?[{value:n+1,slip:'the next figure was chosen',say:'Check that figure number in the rule. It gives too many squares.'}]:[{value:Math.floor(total/s.b),slip:'the extra squares were not taken away first',say:'Take away the squares that do not repeat before you divide.'}]});
 }
 if(v===1){
  const p=big(),q=p+m.r.int(3,12),x=countOf(s,p),y=countOf(s,q);
  return m.ask({ask:`How many more squares are there in Figure ${q} than in Figure ${p}?`,answer:y-x,context,picture:pic,clue,start,
   steps:[rule,[`Squares in Figure ${p}:`,`${ruleText(s,p)} = ${num(x)}`],[`Squares in Figure ${q}:`,`${ruleText(s,q)} = ${num(y)}`],['Subtract.',`${num(y)} − ${num(x)} = ${num(y-x)}`]],
   slips:[{value:q-p,slip:'the difference in figure numbers was given',say:'That is how many figures apart they are. Find the number of squares in each.'},{value:y,slip:'only the bigger figure was counted',say:`Now take away the squares in Figure ${p}.`}]});
 }
 if(v===2){
  const p=m.r.int(5,9),q=big()+5;
  return m.pair({ask:`(a) How many squares are in Figure ${p}? (b) How many squares are in Figure ${q}?`,context,picture:pic,clue,start,
   steps:[rule,[`(a) Figure ${p}:`,`${ruleText(s,p)} = ${num(countOf(s,p))}`],[`(b) Figure ${q}:`,`${ruleText(s,q)} = ${num(countOf(s,q))}`]]},[countOf(s,p),countOf(s,q)],[`(a) Figure ${p}`,`(b) Figure ${q}`]);
 }
 const n=m.r.int(20,45),d=countOf(s,n+1)-countOf(s,n),first=countOf(s,2)-countOf(s,1),grow=2*s.a;
 return m.ask({ask:'What is the figure number of the smaller one?',answer:n,context:[...context,`Two figures next to each other in the pattern differ by ${d} squares.`],picture:pic,clue:'Look at how the difference between neighbouring figures grows.',start:`Find the differences between Figures 1 and 2, and between Figures 2 and 3.`,
  steps:[['Find the difference between Figure 1 and Figure 2.',`${countOf(s,2)} − ${countOf(s,1)} = ${first}`],[`Each later difference is ${grow} more than the one before.`,`Difference after Figure n: ${first} + (n − 1) × ${grow}`],['Work backwards to the smaller figure number.',`(${d} − ${first}) ÷ ${grow} + 1 = ${n}`]],
  slips:[{value:n+1,slip:'the bigger figure was given',say:'That is the bigger of the two figures. Give the smaller one.'},{value:(d-first)/grow,slip:'Figure 1 was not counted back in',say:'You found how many steps after Figure 1. Add 1 to get the figure number.'}]});
}

/* ---------- two colours ---------- */
interface Duo {grey:(n:number)=>Pt[];white:(n:number)=>Pt[];g:(n:number)=>number;w:(n:number)=>number;gt:(n:number)=>string;wt:(n:number)=>string;desc:string}
const DUOS:Duo[]=[
 {desc:'a row of grey squares with white squares all around it',grey:n=>block(n,1,1,1),white:n=>[...block(n+2,1),...block(n+2,1,0,2),[0,1],[n+1,1]],g:n=>n,w:n=>2*n+6,gt:n=>`${n}`,wt:n=>`2 × ${n} + 6`},
 {desc:'a row of grey squares with a white square above and below each one and at both ends',grey:n=>block(n,1,1,1),white:n=>[...block(n,1,1,0),...block(n,1,1,2),[0,1],[n+1,1]],g:n=>n,w:n=>2*n+2,gt:n=>`${n}`,wt:n=>`2 × ${n} + 2`},
 {desc:'a large grey square with a border of white squares',grey:n=>block(n,n,1,1),white:n=>[...block(n+2,1),...block(n+2,1,0,n+1),...block(1,n,0,1),...block(1,n,n+1,1)],g:n=>n*n,w:n=>4*n+4,gt:n=>`${n} × ${n}`,wt:n=>`4 × ${n} + 4`},
];
function twoColours(m:Maker){
 const v=m.variant(4),d=m.r.pick(DUOS),pic=figure(`A pattern of figures made of grey and white squares. Each figure is ${d.desc}. ${[1,2,3].map(n=>`Figure ${n} has ${d.g(n)} grey and ${d.w(n)} white squares`).join('. ')}.`,row([1,2,3].map(n=>[...cellsToShapes(d.grey(n),'shade'),...cellsToShapes(d.white(n),'paper')])));
 const context=['The figures are made of grey squares and white squares. The pattern continues in the same way.'],clue='Find a rule for each colour separately.',start=`Count each colour in Figures 1, 2 and 3. Grey: ${[1,2,3].map(d.g).join(', ')}. White: ${[1,2,3].map(d.w).join(', ')}.`;
 const n=m.r.int(19,d===DUOS[2]?30:80),g=d.g(n),w=d.w(n);
 const rules:[string,string]=['Find the two rules.',`Figure n: grey = ${d.gt(0).replace(/0/g,'n')}, white = ${d.wt(0).replace(/\b0\b/,'n')}`];
 const counts:[string,string][]=[[`Grey squares in Figure ${n}:`,d.gt(n)===String(g)?`${g}`:`${d.gt(n)} = ${num(g)}`],[`White squares in Figure ${n}:`,`${d.wt(n)} = ${num(w)}`]];
 if(v===0)return m.pair({ask:`(a) How many grey squares are in Figure ${n}? (b) How many white squares are in Figure ${n}?`,context,picture:pic,clue,start,steps:[rules,...counts]},[g,w],['(a) Grey squares','(b) White squares']);
 if(v===1)return m.ask({ask:`How many squares are there altogether in Figure ${n}?`,answer:g+w,context,picture:pic,clue,start,steps:[rules,...counts,['Add the two colours.',`${num(g)} + ${num(w)} = ${num(g+w)}`]],
  slips:[{value:w,slip:'only the white squares were counted',say:'Add the grey squares too.'},{value:g,slip:'only the grey squares were counted',say:'Add the white squares too.'}]});
 if(v===2)return m.pair({ask:'(a) How many grey squares are in that figure? (b) How many white squares are in that figure?',context:[...context,`One figure in the pattern uses ${num(g+w)} squares altogether.`],picture:pic,clue:'First find which figure it is, using the total.',start:`The totals of Figures 1, 2 and 3 are ${[1,2,3].map(k=>d.g(k)+d.w(k)).join(', ')}.`,
  steps:[rules,[`Find the figure whose total is ${num(g+w)}.`,`${d.gt(n)} + ${d.wt(n)} = ${num(g+w)}, so it is Figure ${n}`],...counts]},[g,w],['(a) Grey squares','(b) White squares']);
 return m.ask({ask:'What is the figure number?',answer:n,context:[...context,`One figure in the pattern uses ${w} white squares.`],picture:pic,clue:'Work backwards with the rule for the white squares.',start:`The white squares in Figures 1, 2 and 3 are ${[1,2,3].map(d.w).join(', ')}.`,
  steps:[['Find how the white squares grow.',`White in Figure n = ${d.wt(0).replace(/\b0\b/,'n')}`],['Work backwards.',`(${w} − ${d.w(0)}) ÷ ${d.w(1)-d.w(0)} = ${n}`]],
  slips:[{value:w/(d.w(1)-d.w(0)),slip:'the extra squares were not taken away first',say:'Take away the white squares that do not repeat before you divide.'}]});
}

/* ---------- views of stacked cubes ---------- */
const C=Math.cos(Math.PI/6);
const iso=(x:number,y:number,z:number):Pt=>[(x+y)*C,z+(y-x)/2];
/** h[y][x]; y=0 is the front row. Heights fall towards the front and the right, so every stack can be seen. */
function stacks(m:Maker,W:number,D:number){
 const h:number[][]=range(D).map(()=>Array(W).fill(0));
 for(let y=D-1;y>=0;y--)for(let x=0;x<W;x++){const top=Math.min(y<D-1?h[y+1][x]:3,x?h[y][x-1]:3);h[y][x]=y===D-1&&x===0?m.r.int(2,3):m.r.int(y===D-1||x===0?Math.min(1,top):0,top);}
 return h;
}
function cubes(h:number[][]):FigureItem[]{
 const out:FigureItem[]=[],face=(p:[number,number,number][],fill:Fill)=>out.push({k:'poly',p:p.map(q=>iso(...q)),fill,thin:true});
 for(let y=h.length-1;y>=0;y--)for(let x=0;x<h[0].length;x++)for(let z=0;z<h[y][x];z++){
  face([[x,y,z],[x+1,y,z],[x+1,y,z+1],[x,y,z+1]],'b');face([[x+1,y,z],[x+1,y+1,z],[x+1,y+1,z+1],[x+1,y,z+1]],'c');face([[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]],'a');}
 return out;
}
const frontView=(h:number[][])=>h[0].map((_,x)=>Math.max(...h.map(r=>r[x])));
const sideView=(h:number[][])=>h.map(r=>Math.max(...r));
function views(m:Maker){
 const v=m.variant(4),W=3,D=m.r.pick([2,3]),h=stacks(m,W,D),n=h.flat().reduce((a,b)=>a+b,0),H=Math.max(...h.flat());
 const rows=range(D).map(i=>`${i===0?'back':i===D-1?'front':'middle'} row ${h[D-1-i].join(', ')}`).join('; ');
 const solid=cubes(h),low=Math.min(...solid.flatMap(i=>i.k==='poly'?i.p.map(q=>q[1]):[]));
 const arrows:FigureItem[]=[{k:'line',p:[iso(W/2,-1.5,0),iso(W/2,-.4,0)],arrow:true},txt(iso(W/2,-1.5,0),'Front',-14,-14),{k:'line',p:[iso(W+1.5,D/2,0),iso(W+.4,D/2,0)],arrow:true},txt(iso(W+1.5,D/2,0),'Side',14,-14)];
 const about=`A solid of ${n} cubes. Heights of the stacks from left to right: ${rows}.`;
 if(v===3)return m.ask({ask:'How many more cubes are needed to fill the box completely?',answer:W*D*H-n,unit:'cubes',context:[`The solid is made of ${n} one-centimetre cubes. It is put into a box. Inside, the box is ${W} cm long, ${D} cm wide and ${H} cm high.`],
  picture:figure(about,[...solid,...arrows]),clue:'Work out how many cubes a full box holds, then take away the cubes you already have.',start:`The box holds ${W} cubes along the front, ${D} rows deep and ${H} layers high.`,
  steps:[['Find the number of cubes in a full box.',`${W} × ${D} × ${H} = ${W*D*H}`],['Take away the cubes in the solid.',`${W*D*H} − ${n} = ${W*D*H-n}`]],slips:[{value:W*D*H,slip:'the cubes already there were not taken away',say:`That is a full box. Take away the ${n} cubes already in it.`}]});
 const flat=(cols:number[][])=>cols.map(c=>c.join('')).join('|'),kind=['front','top','side'][v];
 // Each option is a list of columns; a column is a list of filled heights (0 = bottom or front row).
 const fromHeights=(a:number[])=>a.map(k=>range(k));
 const right=kind==='front'?fromHeights(frontView(h)):kind==='side'?fromHeights(sideView(h)):range(W).map(x=>range(D).filter(y=>h[y][x]>0));
 const seen=new Set([flat(right)]),opts=[right];
 const pool=kind==='top'
  ?[right.slice().reverse(),...range(W).flatMap(x=>range(D).map(y=>right.map((c,i)=>i!==x?c:c.includes(y)?c.filter(q=>q!==y):[...c,y].sort())))]
  :[right.slice().reverse(),fromHeights(kind==='front'?h[0]:h.map(r=>r[W-1])),...right.flatMap((c,i)=>[-1,1].map(s=>right.map((d,j)=>j===i?range(c.length+s>0?Math.min(3,c.length+s):1):d)))];
 for(const o of [pool[0],pool[1],...shuffled(m,pool.slice(2))]){if(opts.length===4)break;if(!seen.has(flat(o))&&o.every(c=>c.length)){seen.add(flat(o));opts.push(o);}}
 if(opts.length<4)return null;
 const order=shuffled(m,opts),answer=LETTERS[order.indexOf(right)],size=.62,gap=(kind==='side'?D:W)*size+.7;
 const says=order.map((o,i)=>`${LETTERS[i]}: ${kind==='top'?range(D).map(k=>`row ${range(W).map(x=>o[x].includes(D-1-k)?1:0).join(' ')}`).join(', '):`column heights ${o.map(c=>c.length).join(', ')}`}`).join('; ');
 const drawn:FigureItem[]=order.flatMap((o,i)=>[...o.flatMap((c,x)=>c.map(y=>({k:'poly' as const,p:rect(i*gap+x*size,low-3.4+y*size,size,size),fill:'shade' as const,thin:true}))),txt([i*gap+o.length*size/2,low-3.4],LETTERS[i],0,-18)]);
 const how=kind==='front'?'Look straight at the front. In each column, only the tallest stack is seen.':kind==='side'?'Look straight at the side. The front of the solid is on your left.':'Look straight down. A square is seen wherever there is at least one cube.';
 return m.choose({ask:`Which drawing shows the ${kind} view of the solid?`,answer,context:[`The solid is made of ${n} identical cubes. ${kind==='side'?'The side view is seen from the direction of the arrow marked Side.':kind==='top'?'In the top view, the front of the solid is at the bottom.':'The front view is seen from the direction of the arrow marked Front.'}`],
  picture:figure(`${about} Four flat drawings. ${says}.`,[...solid,...arrows,...drawn]),clue:how,extra:{choices:[...LETTERS]},start:kind==='top'?'Count the stacks in each row of the solid and where they stand.':`Go column by column. Find the tallest stack you would see in each column.`,
  steps:[['Picture the solid from that direction.',how],[kind==='top'?'Mark every place that has a stack.':`The column heights from left to right are ${right.map(c=>c.length).join(', ')}.`,`Drawing ${answer}`]]},LETTERS.filter(l=>l!==answer));
}

/* ---------- tessellation ---------- */
interface Tile {name:string;bw:number;bh:number;parts:Pt[][]}
const TILES:Tile[]=[
 {name:'L-shaped tile',bw:2,bh:3,parts:[[[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]],[[2,1],[2,3],[0,3],[0,2],[1,2],[1,1]]]},
 {name:'long L-shaped tile',bw:2,bh:4,parts:[[[0,0],[2,0],[2,1],[1,1],[1,3],[0,3]],[[2,1],[2,4],[0,4],[0,3],[1,3],[1,1]]]},
 {name:'trapezium tile',bw:3,bh:1,parts:[[[0,0],[2,0],[1,1],[0,1]],[[2,0],[3,0],[3,1],[1,1]]]},
 {name:'triangle tile',bw:2,bh:1,parts:[[[0,0],[2,0],[0,1]],[[2,0],[2,1],[0,1]]]},
 {name:'parallelogram and triangle tile',bw:3,bh:2,parts:[[[0,0],[1,0],[2,2],[0,2]],[[1,0],[3,0],[3,2],[2,2]]]},
];
const area=(p:Pt[])=>Math.abs(p.reduce((a,q,i)=>{const r=p[(i+1)%p.length];return a+q[0]*r[1]-r[0]*q[1];},0))/2;
function fillBox(m:Maker){
 const t=m.r.pick(TILES.slice(0,4)),cols=m.r.int(2,t.bw>2?3:4),lines=m.r.int(2,t.bh>2?2:t.bh>1?3:4),total=cols*lines*2,shown=m.r.int(2,Math.min(5,total-2));
 const W=cols*t.bw,H=lines*t.bh;
 const tiles=range(shown).map(i=>{const k=Math.floor(i/2),x=(k%cols)*t.bw,y=H-(Math.floor(k/cols)+1)*t.bh;return t.parts[i%2].map(q=>[q[0]+x,q[1]+y] as Pt);});
 return m.ask({ask:'How many more of these tiles are needed to fill the box completely?',answer:total-shown,unit:'tiles',context:['The box is being tessellated with identical tiles, with no gaps and no overlaps. The tiles may be turned. Some tiles are already drawn.'],
  picture:figure(`A box ${W} squares long and ${H} squares high. ${shown} identical ${t.name}s are drawn, each covering ${plain(area(t.parts[0]))} ${area(t.parts[0])===1?'square':'squares'}.`,[...grid(W,H),...tiles.map((p,i)=>({k:'poly' as const,p,fill:(i%2?'c':'a') as Fill})),{k:'poly',p:rect(0,0,W,H)}]),
  clue:'The area of the box is shared equally among the tiles.',start:`Count the squares in the box (${W} by ${H}) and the squares covered by one tile.`,
  steps:[['Find the area of the box in small squares.',`${W} × ${H} = ${W*H}`],['Find how many tiles fill the whole box.',`${W*H} ÷ ${plain(area(t.parts[0]))} = ${total}`],['Take away the tiles already drawn.',`${total} − ${shown} = ${total-shown}`]],
  slips:[{value:total,slip:'the drawn tiles were counted again',say:'Some tiles are already there. Take them away.'}]});
}
const regular=(n:number,turn:number):Pt[]=>range(n).map(i=>[Math.cos(turn+i*2*Math.PI/n),Math.sin(turn+i*2*Math.PI/n)]);
const GOOD:[string,()=>Pt[]][]=[['square',()=>rect(-.75,-.75,1.5,1.5)],['rectangle',()=>rect(-1,-.6,2,1.2)],['equilateral triangle',()=>regular(3,Math.PI/2)],['right-angled triangle',()=>[[-.9,-.7],[.9,-.7],[-.9,.8]]],['parallelogram',()=>[[-1,-.6],[.5,-.6],[1,.6],[-.5,.6]]],['trapezium',()=>[[-1,-.6],[1,-.6],[.45,.6],[-.45,.6]]],['regular hexagon',()=>regular(6,0)]];
const BAD:[string,number][]=[['circle',0],['regular pentagon',5],['regular heptagon',7],['regular octagon',8],['regular ten-sided shape',10]];
function whichTiles(m:Maker){
 const cannot=m.variant(2)===1,good=shuffled(m,GOOD).slice(0,cannot?3:1),bad=shuffled(m,BAD).slice(0,cannot?1:3);
 const all=shuffled(m,[...good.map(g=>({name:g[0],p:g[1](),good:true})),...bad.map(b=>({name:b[0],p:b[1]?regular(b[1],b[1]%2?Math.PI/2:Math.PI/b[1]):[] as Pt[],good:false}))]);
 const at=(i:number):Pt=>[(i%2)*3.4,i<2?2.9:0],pick=all.findIndex(s=>s.good!==cannot),answer=LETTERS[pick],name=all[pick].name;
 const items:FigureItem[]=all.flatMap((s,i)=>{const c=at(i);return [s.p.length?{k:'poly' as const,p:s.p.map(q=>[q[0]+c[0],q[1]+c[1]] as Pt),fill:'a' as const}:{k:'circle' as const,c,r:1,fill:'a' as const},txt([c[0]-1.4,c[1]+.8],LETTERS[i])];});
 return m.choose({extra:{choices:[...LETTERS]},ask:cannot?'Which shape cannot tessellate on its own?':'Which shape can tessellate on its own?',answer,context:['A shape tessellates when identical copies of it cover a flat surface with no gaps and no overlaps.'],
  picture:figure(`Four shapes. ${all.map((s,i)=>`${LETTERS[i]} is a ${s.name}`).join('. ')}.`,items),clue:'Imagine many copies fitted around one corner point. They must fill the full turn with nothing left over.',start:'Picture tiles on a floor. Try to fit copies of each shape side by side.',
  steps:[['Triangles, four-sided shapes and regular hexagons fit together with no gaps.','Circles and the other regular shapes leave gaps.'],[`Shape ${answer} is a ${name}.`,cannot?`A ${name} leaves gaps, so the answer is ${answer}.`:`A ${name} tessellates, so the answer is ${answer}.`]]},LETTERS.filter(l=>l!==answer));
}

/* ---------- symmetry ---------- */
const cellKey=(x:number,y:number)=>x+','+y;
const MIRRORS:((x:number,y:number,n:number)=>[number,number])[]=[(x,y,n)=>[n-1-x,y],(x,y,n)=>[x,n-1-y],(x,y)=>[y,x],(x,y,n)=>[n-1-y,n-1-x]];
const axes=(s:Set<string>,n=4)=>MIRRORS.filter(f=>[...s].every(k=>{const [x,y]=k.split(',').map(Number);return s.has(cellKey(...f(x,y,n)));})).length;
/** A shaded pattern on a 4 by 4 grid with exactly the wanted number of lines of symmetry. */
function pattern(m:Maker,want:number):Set<string>{
 for(let t=0;t<4000;t++){
  const set=new Set<string>(range(m.r.int(3,6)).map(()=>cellKey(m.r.int(0,3),m.r.int(0,3))));
  const turn=want===0&&m.r.int(0,1)===1;
  const moves=turn?[(x:number,y:number):[number,number]=>[3-y,x]]:want===0?[]:want===1?[MIRRORS[m.r.int(0,3)]]:want===2?m.r.pick([[MIRRORS[0],MIRRORS[1]],[MIRRORS[2],MIRRORS[3]]]):[MIRRORS[0],MIRRORS[2]];
  for(let again=true;again;){again=false;for(const k of [...set])for(const f of moves){const [x,y]=k.split(',').map(Number),g=cellKey(...f(x,y,4));if(!set.has(g)){set.add(g);again=true;}}}
  if(set.size>=3&&set.size<=10&&axes(set)===want)return set;
 }
 throw Error('no pattern');
}
function symmetry(m:Maker){
 const v=m.variant(4);
 if(v===3){
  const n=6,across=m.r.pick([true,false]),mirror=(x:number,y:number):[number,number]=>across?[x,n-1-y]:[n-1-x,y],set=new Set<string>(),need=m.r.int(2,7),paired=m.r.int(1,3);
  const half=shuffled(m,block(across?n:n/2,across?n/2:n));
  half.slice(0,need).forEach(([x,y],i)=>set.add(cellKey(...(i%2?mirror(x,y):[x,y] as [number,number]))));
  half.slice(need,need+paired).forEach(([x,y])=>{set.add(cellKey(x,y));set.add(cellKey(...mirror(x,y)));});
  const cells=[...set].map(k=>k.split(',').map(Number) as Pt);
  return m.ask({ask:'What is the smallest number of squares that must still be shaded?',answer:need,unit:'squares',context:['The thick solid line must become a line of symmetry of the shaded figure.'],
   picture:figure(`A 6 by 6 grid with a ${across?'horizontal':'vertical'} mirror line in the middle. Shaded squares as (column, row) counted from the bottom left, starting at 1: ${cells.map(c=>`(${c[0]+1}, ${c[1]+1})`).join(', ')}.`,[...grid(6,6),...cells.map(([x,y])=>({k:'poly' as const,p:rect(x,y,1,1),fill:'shade' as const})),{k:'line',p:across?[[-.5,3],[6.5,3]]:[[3,-.5],[3,6.5]]}]),
   clue:'Every shaded square needs a partner the same distance on the other side of the line.',start:`There are ${cells.length} shaded squares now. Check each one for its mirror partner.`,
   steps:[['Find the shaded squares whose mirror squares are not shaded.',`There are ${need} of them.`],['Shade one partner for each.',`${need} squares`]],slips:[{value:cells.length,slip:'every shaded square was given a new partner',say:'Some shaded squares already have partners. Count only the ones without.'}]});
 }
 const target=v===2?2:v===1?0:m.r.pick([1,1,2]);
 const others=v===0?[0,0,0]:v===1?shuffled(m,[1,1,2,4]).slice(0,3):shuffled(m,[0,1,1,4]).slice(0,3);
 const sets=shuffled(m,[target,...others].map(w=>({w,s:pattern(m,w)})));
 if(new Set(sets.map(x=>[...x.s].sort().join(';'))).size<4)return null;
 const answer=LETTERS[sets.findIndex(x=>x.w===target)];
 const items:FigureItem[]=sets.flatMap((f,i)=>{const ox=(i%2)*6,oy=i<2?5.8:0;return [...grid(4,4).map(l=>l.k==='line'?{...l,p:l.p.map(q=>[q[0]+ox,q[1]+oy] as Pt)}:l),...[...f.s].map(k=>{const [x,y]=k.split(',').map(Number);return {k:'poly' as const,p:rect(x+ox,y+oy,1,1),fill:'shade' as const};}),txt([ox-.6,oy+3.5],LETTERS[i])];});
 const words=sets.map((f,i)=>`${LETTERS[i]} shades ${[...f.s].map(k=>k.split(',').map(x=>Number(x)+1).join(' across and ')+' up').join('; ')}`).join('. ');
 const ask=v===0?'Which figure has a line of symmetry?':v===1?'Which figure has no line of symmetry?':'Which figure has exactly 2 lines of symmetry?';
 return m.choose({extra:{choices:[...LETTERS]},ask,answer,context:['Look at both the grid and the shaded squares.'],picture:figure(`Four 4 by 4 grids with shaded squares. ${words}.`,items),
  clue:'A line of symmetry splits a figure into two halves that match exactly when folded.',start:'For each figure, try folding it across, down, and along both diagonals.',
  steps:[['Test four fold lines on each figure.','Top to bottom, left to right and the two diagonals.'],[`Figure ${answer} has ${target} ${target===1?'line':'lines'} of symmetry.`,`The answer is ${answer}.`]]},LETTERS.filter(l=>l!==answer));
}

/* ---------- grid constructions ---------- */
const add=(a:Pt,b:Pt,k=1):Pt=>[a[0]+k*b[0],a[1]+k*b[1]];
const sub=(a:Pt,b:Pt)=>add(a,b,-1);
const inside=(p:Pt)=>p[0]>=0&&p[0]<=8&&p[1]>=0&&p[1]<=8&&Number.isInteger(p[0])&&Number.isInteger(p[1]);
const cross=(a:Pt,b:Pt)=>a[0]*b[1]-a[1]*b[0],dot=(a:Pt,b:Pt)=>a[0]*b[0]+a[1]*b[1],len2=(a:Pt)=>dot(a,a);
const PQRS=['P','Q','R','S'];
/** Slide a set of points so they sit on the 0..8 grid, or null if they cannot. */
function place(m:Maker,pts:Pt[]):Pt[]|null{
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),lx=-Math.min(...xs),hx=8-Math.max(...xs),ly=-Math.min(...ys),hy=8-Math.max(...ys);
 if(lx>hx||ly>hy)return null;const by:Pt=[m.r.int(lx,hx),m.r.int(ly,hy)],out=pts.map(p=>add(p,by));return out.every(inside)?out:null;
}
/** Three wrong dots chosen from the tempting ones, topped up with near misses. */
function dots(m:Maker,given:Pt[],right:Pt,tempting:Pt[],ok:(p:Pt)=>boolean):Pt[]|null{
 const out=[right];
 for(const p of [...tempting,...shuffled(m,[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,-1],[2,1],[-1,2]] as Pt[]).map(s=>add(right,s))]){
  if(out.length===4)break;if(p.every(Number.isInteger)&&!ok(p)&&![...given,...out].some(q=>same(p,q)))out.push(p);}
 return out.length===4?out:null;
}
const SIDES:Pt[]=[[2,0],[4,0],[2,2],[2,-2],[0,2],[4,2],[2,1],[2,-1],[3,1],[1,2]];
const UPS:Pt[]=[[0,3],[1,2],[-1,2],[2,3],[1,3],[-1,3],[2,2],[0,2]];
interface Build {given:Record<string,Pt>;lines:Pt[][];right:Pt;tempting:Pt[];ok:(p:Pt)=>boolean;ask:string;context:string;clue:string;start:string;steps:[string,string][];slip?:{at:Pt;slip:string;say:string}}
/** Places the drawing on the grid, adds the four dots and asks for the right one. */
function construct(m:Maker,b:Build){
 const names=Object.keys(b.given),given=names.map(k=>b.given[k]),four=dots(m,given,b.right,b.tempting,b.ok);if(!four)return null;
 const placed=place(m,[...given,...four]);if(!placed)return null;
 const shift=sub(placed[0],given[0]),move=(p:Pt)=>add(p,shift),order=shuffled(m,four),answer=PQRS[order.indexOf(b.right)];
 const label=`A square grid. Positions as (squares across, squares up): ${[...names.map(k=>[k,b.given[k]] as const),...order.map((p,i)=>[PQRS[i],p] as const)].map(([k,p])=>`${k} (${move(p).join(', ')})`).join(', ')}.`;
 const items:FigureItem[]=[...grid(8,8),...b.lines.map(l=>({k:'line' as const,p:l.map(move)})),...names.flatMap(k=>spot(k,move(b.given[k]))),...order.flatMap((p,i)=>spot(PQRS[i],move(p)))];
 const wrong=b.slip?order.findIndex(p=>same(p,b.slip!.at)&&!same(p,b.right)):-1;
 return m.choose({extra:{choices:[...PQRS]},ask:b.ask,answer,context:[b.context],picture:figure(label,items),clue:b.clue,start:b.start,steps:[...b.steps,[`Only one dot is in that position.`,`Dot ${answer}`]],
  slips:wrong>=0?[{value:PQRS[wrong],slip:b.slip!.slip,say:b.slip!.say}]:[]},PQRS.filter(l=>l!==answer));
}
const moveWords=(v:Pt)=>[v[0]?`${Math.abs(v[0])} ${Math.abs(v[0])===1?'square':'squares'} ${v[0]>0?'right':'left'}`:'',v[1]?`${Math.abs(v[1])} ${Math.abs(v[1])===1?'square':'squares'} ${v[1]>0?'up':'down'}`:''].filter(Boolean).join(' and ');

function trapezium(m:Maker){
 const v=m.variant(3),A:Pt=[0,0],u=m.r.pick(v===1?SIDES.filter(s=>s[0]%2===0&&s[1]%2===0):v===2?SIDES.filter(s=>Math.max(...s.map(Math.abs))<=2):SIDES);
 const k=v===1?.5:v===0?m.r.pick([2,1.5].filter(f=>u.every(x=>Number.isInteger(x*f)))):2;
 const D:Pt=v===2?m.r.pick([[-u[1],u[0]],[-2*u[1],2*u[0]]] as Pt[]):m.r.pick(UPS);
 if(cross(u,D)===0||(v!==2&&dot(u,D)===0&&m.r.int(0,1)))return null;
 const B=add(A,u),C=add(D,u,k),ratio=k===.5?'half as long as':k===2?'twice as long as':'one and a half times as long as';
 return construct(m,{given:{A,B,D},lines:[[B,A,D]],right:C,tempting:[add(D,u),add(D,u,-k),add(B,D,k)],ok:p=>same(p,C),
  ask:'Which dot should be C?',context:`Lines AB and AD are two sides of a ${v===2?'right-angled ':''}trapezium ABCD. DC is parallel to AB and ${ratio} AB.`,
  clue:'Parallel lines go across and up by matching amounts.',start:`From A to B, move ${moveWords(u)}. Use this to find the move from D to C.`,
  steps:[['Find the move from A to B.',moveWords(u)],[`DC is ${ratio} AB, so from D to C move in the same direction.`,moveWords([u[0]*k,u[1]*k])]],
  slip:{at:add(D,u),slip:'DC was made as long as AB',say:`DC must be ${ratio} AB. Check its length.`}});
}
function parallelogram(m:Maker){
 const v=m.variant(3),A:Pt=[0,0];let u=m.r.pick(SIDES),w=m.r.pick(UPS);
 if(v===2){const [a,b]=m.r.pick([[3,1],[1,3],[3,2],[2,3],[4,1],[4,2],[2,-1],[3,-1]]);u=[a,b];w=[b,a];}
 if(cross(u,w)===0)return null;
 const B=add(A,u),D=add(A,w),C=add(B,w),askD=v===1;
 const right=askD?D:C,shape=v===2?'rhombus':'parallelogram',step=askD?sub(B,C):w,from=askD?C:B;
 return construct(m,{given:askD?{A,B,C}:{A,B,D},lines:[askD?[A,B,C]:[B,A,D]],right,tempting:askD?[add(A,sub(B,C)),add(C,u),add(A,w,-1)]:[add(B,w,-1),add(D,u,-1),add(B,add(D,[0,1]))],ok:p=>same(p,right),
  ask:`Which dot should be ${askD?'D':'C'}?`,context:`Lines ${askD?'AB and BC':'AB and AD'} are two sides of a ${shape} ABCD.`,
  clue:v===2?'A rhombus has four equal sides, and its opposite sides are parallel.':'Opposite sides of a parallelogram are parallel and equal.',
  start:askD?`Side AD matches side BC. From B to C, move ${moveWords(sub(C,B))}.`:`Side BC matches side AD. From A to D, move ${moveWords(w)}.`,
  steps:[[askD?'AD is parallel and equal to BC.':'BC is parallel and equal to AD.',askD?`From A, move ${moveWords(sub(C,B))}.`:`From ${from===B?'B':'C'}, move ${moveWords(step)}.`]]});
}
function lines(m:Maker){
 const v=m.variant(3),A:Pt=[0,0],u=m.r.pick(v===0?SIDES.filter(s=>Math.max(...s.map(Math.abs))<=3):[...SIDES.slice(2),...UPS]),B=add(A,u),n:Pt=[-u[1],u[0]],side=m.r.pick([1,-1]);
 if(v===0){
  const Cpt:Pt=[m.r.int(-3,3),m.r.pick([-3,-2,2,3])];if(cross(u,Cpt)===0)return null;
  const right=add(Cpt,u,2*side);
  return construct(m,{given:{A,B,C:Cpt},lines:[[A,B]],right,tempting:[add(Cpt,u,side),add(Cpt,n,side),add(B,u,2*side)],ok:p=>same(p,right)||same(p,add(Cpt,u,-2*side)),
   ask:'Which dot should be joined to C?',context:'A line from C must be parallel to AB and twice as long as AB.',clue:'A parallel line has the same slant. Twice as long means twice each move.',start:`From A to B, move ${moveWords(u)}.`,
   steps:[['Double the move from A to B.',moveWords([2*u[0],2*u[1]])],['Make this move from C, in either direction.',`From C: ${moveWords(sub(right,Cpt))}`]],slip:{at:add(Cpt,u,side),slip:'the line was made as long as AB',say:'That line is parallel, but it must be twice as long as AB.'}});
 }
 if(v===1){
  const right=add(B,n,side);
  return construct(m,{given:{A,B},lines:[[A,B]],right,tempting:[add(B,u),add(B,n,side*2),add(B,[u[1],u[0]],side),add(B,add(n,u),side)],ok:p=>same(p,right)||same(p,add(B,n,-side)),
   ask:'Which dot should be joined to B?',context:'A line from B must be perpendicular to AB and the same length as AB.',clue:'Perpendicular lines meet at a right angle. Turning a line by a quarter turn swaps its across and up moves.',start:`From A to B, move ${moveWords(u)}.`,
   steps:[['Turn the move from A to B by a quarter turn.',moveWords(sub(right,B))],['Make this move from B.',`From B: ${moveWords(sub(right,B))}`]],slip:{at:add(B,u),slip:'the line was extended instead of turned',say:'That goes straight on. You need a right angle at B.'}});
 }
 if(Math.max(...u.map(Math.abs))>2&&Math.min(...u.map(Math.abs))>0)return null;
 const g=gcd(u[0],u[1]),step:Pt=[n[0]/g,n[1]/g],t=m.r.pick([1,2])*side,foot=add(A,u,.5);
 if(!foot.every(Number.isInteger))return null;
 const Cpt=add(foot,step,t);
 return construct(m,{given:{A,B,C:Cpt},lines:[[A,B]],right:foot,tempting:[A,B].map((p,i)=>add(p,u,i?.5:-.5)),ok:p=>dot(sub(p,Cpt),u)===0,
  ask:'Which dot should be joined to C?',context:'A line from C must meet line AB, or AB made longer, at a right angle.',clue:'A perpendicular line makes a right angle with AB.',start:`AB goes ${moveWords(u)}. From C you need the quarter-turned direction.`,
  steps:[['Find the direction at a right angle to AB.',moveWords([-step[0]*Math.sign(t),-step[1]*Math.sign(t)])],['Move from C in this direction until you reach AB.','The line meets AB at a right angle.']]});
}
function rightTriangle(m:Maker){
 const v=m.variant(3),E:Pt=[0,0],u=m.r.pick(v===2?SIDES.filter(s=>s[0]%2===0&&s[1]%2===0&&len2(s)<=20):v===1?[...SIDES,...UPS].filter(s=>len2(s)<=10):[...SIDES,...UPS]),F=add(E,u),n:Pt=[-u[1],u[0]],side=m.r.pick([1,-1]),k=v===0?1:v===1?2:.5;
 const G=add(F,n,side*k),length=k===1?'FG = EF':k===2?'FG is twice as long as EF':'FG is half as long as EF';
 return construct(m,{given:{E,F},lines:[[E,F]],right:G,tempting:[add(F,n,side*(k===1?2:1)),add(F,u,k),add(F,[u[1],u[0]],side*k),add(E,n,side*k)],ok:p=>dot(sub(p,F),u)===0&&len2(sub(p,F))===len2(u)*k*k,
  ask:'Which dot should be G?',context:`Line EF is one side of a triangle EFG. Angle EFG is 90° and ${length}.`,clue:'A right angle at F means FG is EF turned by a quarter turn.',start:`From E to F, move ${moveWords(u)}. Turn this move by a quarter turn at F.`,
  steps:[['Turn the move from E to F by a quarter turn.',moveWords([side*n[0],side*n[1]])],[k===1?'FG has the same length as EF.':k===2?'Double the turned move.':'Halve the turned move.',`From F: ${moveWords(sub(G,F))}`]],
  slip:{at:add(E,n,side*k),slip:'the right angle was drawn at E',say:'The right angle must be at F, the middle letter of angle EFG.'}});
}

/* ---------- cube nets ---------- */
/** Fold the squares up one at a time, keeping track of which way each face points. */
function folds(cells:Pt[]):boolean{
 type V=[number,number,number];const has=new Map(cells.map(c=>[cellKey(...c),c])),done=new Set<string>(),faces=new Set<string>(),neg=(a:V):V=>[-a[0],-a[1],-a[2]];
 const walk=(c:Pt,n:V,r:V,u:V)=>{const k=cellKey(...c);if(done.has(k)||!has.has(k))return;done.add(k);faces.add(n.join());
  walk([c[0]+1,c[1]],r,neg(n),u);walk([c[0]-1,c[1]],neg(r),n,u);walk([c[0],c[1]+1],u,r,neg(n));walk([c[0],c[1]-1],neg(u),r,n);};
 walk(cells[0],[0,0,1],[1,0,0],[0,1,0]);return done.size===6&&faces.size===6;
}
const touching=(cells:Pt[])=>cells.flatMap(([x,y])=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]] as Pt[]).filter((p,i,a)=>!cells.some(c=>same(c,p))&&a.findIndex(q=>same(p,q))===i);
const tidy=(cells:Pt[]):Pt[]=>{const x=Math.min(...cells.map(c=>c[0])),y=Math.min(...cells.map(c=>c[1]));return cells.map(c=>[c[0]-x,c[1]-y] as Pt).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);};
function shape(m:Maker,good:boolean):Pt[]{
 for(let t=0;t<3000;t++){const c:Pt[]=[[0,0]];while(c.length<6)c.push(m.r.pick(touching(c)));
  const s=tidy(c);if(Math.max(...s.map(p=>p[0]))<5&&Math.max(...s.map(p=>p[1]))<5&&folds(s)===good)return s;}
 throw Error('no shape');
}
function nets(m:Maker){
 const v=m.variant(3);
 if(v===2){
  for(let t=0;t<60;t++){
   const full=shape(m,true),five=full.filter((_,i)=>i!==m.r.int(0,5));
   if(five.length!==5)continue;
   const connected=(c:Pt[])=>{const seen=[c[0]];for(let i=0;i<seen.length;i++)for(const q of c)if(!seen.includes(q)&&Math.abs(q[0]-seen[i][0])+Math.abs(q[1]-seen[i][1])===1)seen.push(q);return seen.length===c.length;};
   if(!connected(five))continue;
   const edge=touching(five),yes=edge.filter(p=>folds([...five,p])),no=edge.filter(p=>!folds([...five,p]));
   if(!yes.length||no.length<3)continue;
   const right=m.r.pick(yes),order=shuffled(m,[right,...shuffled(m,no).slice(0,3)]),answer=LETTERS[order.indexOf(right)];
   const sq=([x,y]:Pt)=>rect(x,y,1,1);
   return m.choose({extra:{choices:[...LETTERS]},ask:'At which letter should the sixth square be added so that the figure is a net of a cube?',answer,context:['Five shaded squares are joined as shown. One more square is needed.'],
    picture:figure(`Five joined squares at ${five.map(p=>`(${p.join(', ')})`).join(' ')} and four possible places: ${order.map((p,i)=>`${LETTERS[i]} at (${p.join(', ')})`).join(', ')}. Positions are (across, up).`,[...five.map(p=>({k:'poly' as const,p:sq(p),fill:'a' as const})),...order.flatMap((p,i)=>[{k:'poly' as const,p:sq(p),dash:true,thin:true},txt([p[0]+.5,p[1]+.5],LETTERS[i])])]),
    clue:'When a net is folded, no two squares may land on the same face.',start:'Choose one square as the bottom. Fold the others up in your head, then see which face is still empty.',
    steps:[['Fold the five squares. One face of the cube is left open.','Five faces are covered.'],['The sixth square must close that face without covering another square.',`Place it at ${answer}.`]]},LETTERS.filter(l=>l!==answer));
  }
  return null;
 }
 const not=v===1,list:{c:Pt[];good:boolean}[]=[];
 for(let t=0;list.length<4&&t<40;t++){const good=not?list.length>0:list.length===0,c=shape(m,good);if(!list.some(x=>JSON.stringify(x.c)===JSON.stringify(c)))list.push({c,good});}
 if(list.length<4)return null;
 const order=shuffled(m,list),answer=LETTERS[order.findIndex(x=>x.good!==not)];
 const items:FigureItem[]=order.flatMap((s,i)=>{const ox=(i%2)*6.4,oy=i<2?5.8:0;return [...s.c.map(([x,y])=>({k:'poly' as const,p:rect(x+ox,y+oy,1,1),fill:'a' as const})),txt([ox-.7,oy+2.5],LETTERS[i])];});
 return m.choose({extra:{choices:[...LETTERS]},ask:not?'Which figure is not a net of a cube?':'Which figure is a net of a cube?',answer,context:['Each figure is made of 6 identical squares.'],
  picture:figure(`Four figures of six squares, given as (across, up). ${order.map((s,i)=>`${LETTERS[i]}: ${s.c.map(p=>`(${p.join(', ')})`).join(' ')}`).join('. ')}.`,items),
  clue:'A net folds into a cube only if each square becomes a different face.',start:'In each figure, pick one square as the bottom and fold the others up in your head.',
  steps:[['Fold each figure and look for two squares that land on the same face.',not?'Only one figure has squares that overlap.':'Only one figure folds with no overlap.'],[`Figure ${answer} ${not?'cannot':'can'} be folded into a cube.`,`The answer is ${answer}.`]]},LETTERS.filter(l=>l!==answer));
}

/* ---------- repeating cycles ---------- */
function cycles(m:Maker){
 const v=m.variant(5);
 const clue='Find the block that repeats, then use division and the remainder.';
 if(v===0||v===3){
  const set=m.r.pick([['K','L','M'],['P','Q','R'],['A','B','C'],['X','Y','Z']]),[x,y,z]=set;
  const cyc=m.r.pick([[x,y,z,z,x],[x,x,y,x,z,z],[x,y,y,z,x,z,z],[x,y,z,y],[x,y,x,x,z]]),len=cyc.length,shown=range(2*len+3).map(i=>cyc[i%len]).join(' ');
  const context=[`Letters are written in a row. The same block of ${len} letters repeats. The first ${2*len+3} letters are: ${shown}`];
  if(v===0){
   const n=m.r.int(40,400),q=Math.floor(n/len),rest=n%len,answer=cyc[(n-1)%len];
   return m.choose({ask:`Which letter is in position number ${n}?`,answer,context,clue,start:`One block has ${len} letters. Divide ${n} by ${len}.`,
    steps:[['Write down the block that repeats.',cyc.join(' ')],['Divide the position by the block length.',`${n} ÷ ${len} = ${q} remainder ${rest}`],[rest?`Count ${rest} ${rest===1?'letter':'letters'} into the next block.`:'No remainder means it is the last letter of a block.',`The letter is ${answer}.`]]},set.filter(l=>l!==answer));
  }
  const rare=m.r.pick([...new Set(cyc)].filter(l=>l!==cyc[0])),often=cyc[0],per=(l:string)=>cyc.filter(c=>c===l).length,N=m.r.int(20,80);
  let seen=0,others=0,i=0;while(seen<N){if(cyc[i%len]===rare)seen++;if(cyc[i%len]===often)others++;i++;}
  const full=Math.floor((N-1)/per(rare)),left=N-full*per(rare);
  return m.ask({ask:`What is the smallest possible number of letter ${often} in the pattern?`,answer:others,context:[...context,`The letter ${rare} appears ${N} times in the whole pattern.`],clue,start:`Count how many times ${rare} and ${often} appear in one block.`,
   steps:[['Count in one block.',`${rare}: ${per(rare)}, ${often}: ${per(often)}`],[`Go through full blocks until only ${left} more ${rare} ${left===1?'is':'are'} needed.`,`${full} full blocks give ${full*per(rare)} of letter ${rare}`],[`Stop as soon as ${rare} number ${N} is written, then count letter ${often}.`,`${full} × ${per(often)} + ${others-full*per(often)} = ${others}`]],
   slips:[{value:(full+1)*per(often),slip:'the whole last block was counted',say:`Stop at the last ${rare}. Letters after it need not be written.`}]});
 }
 if(v===1){
  const c=m.r.pick([4,5]),cols=['A','B','C','D','E'].slice(0,c),n=m.r.int(60,500),colOf=(k:number)=>{const i=(k-1)%(2*c);return i<c?i:2*c-1-i;},answer=cols[colOf(n)];
  const body=range(5).map(r=>{const line=range(c).map(i=>String(r*c+(r%2?c-1-i:i)+1));return [`Row ${r+1}`,...line];});
  return m.choose({ask:`In which column will the number ${n} appear?`,answer,context:['Numbers are written in a table in a snake pattern. The first five rows are shown.'],picture:table('Number pattern',['',...cols.map(x=>'Column '+x)],body),
   clue,start:`The columns repeat after every two rows, which is ${2*c} numbers. Divide ${n} by ${2*c}.`,
   steps:[[`The column order repeats every ${2*c} numbers.`,`${n} ÷ ${2*c} = ${Math.floor(n/(2*c))} remainder ${n%(2*c)}`],[n%(2*c)?`${n} is in the same column as ${n%(2*c)}.`:`${n} is in the same column as ${2*c}.`,`Column ${answer}`]]},cols.filter(x=>x!==answer));
 }
 if(v===2){
  const b=m.r.pick([2,3,7,8]),n=m.r.int(15,99),cyc=range(4).map(i=>Number(BigInt(b)**BigInt(i+1)%10n)),rest=n%4,answer=cyc[(n+3)%4];
  return m.ask({ask:`What is the ones digit of the product when ${n} copies of ${b} are multiplied together?`,answer,context:[`For example, three copies of ${b} give ${b} × ${b} × ${b} = ${b**3}.`],clue:'The ones digits repeat in a short cycle.',start:`Multiply by ${b} a few times and write down only the ones digits.`,
   steps:[['Write the ones digits of the first few products.',`${cyc.join(', ')}, then they repeat`],['Divide the number of copies by 4.',`${n} ÷ 4 = ${Math.floor(n/4)} remainder ${rest}`],[rest?`Take digit number ${rest} of the cycle.`:'No remainder, so take the last digit of the cycle.',`${answer}`]],
   slips:[{value:(b*n)%10,slip:'the number was multiplied by the count',say:`Multiply ${b} by itself again and again, not ${b} × ${n}.`}]});
 }
 const colours=m.r.pick([['red','red','blue','yellow','green'],['red','blue','blue','green'],['white','black','white','red','red','blue'],['pink','green','green','yellow','pink','blue','blue']]),len=colours.length,w=m.r.pick([2,3,4]),n=m.r.int(24,90),edge=m.r.int(2,6),L=n*w+2*edge,answer=colours[(n-1)%len];
 return m.choose({ask:'What colour is the last bead?',answer,context:[`A strip ${L} cm long has a ${edge} cm space left empty at each end. The rest is filled with beads placed side by side. Each bead is ${w} cm wide.`,`Starting from the left, the colours repeat in this order: ${colours.join(', ')}.`],
  clue,start:`First find the length that holds beads, then the number of beads.`,
  steps:[['Take away the two empty ends.',`${L} − ${edge} − ${edge} = ${n*w} cm`],['Find the number of beads.',`${n*w} ÷ ${w} = ${n}`],['Divide by the number of colours in one block.',`${n} ÷ ${len} = ${Math.floor(n/len)} remainder ${n%len}`],['Find that colour in the block.',answer]]},[...new Set(colours.filter(c=>c!==answer))]);
}

/* ---------- measurement from repeated units ---------- */
function units(m:Maker){
 const v=m.variant(3),n=m.r.int(8,30),context=['The figures are made of identical shapes. The pattern continues in the same way.'];
 if(v===0){
  const s=m.r.pick([4,6,8,10,12]),h1=s*3/2,h=s*(n+2)/2;
  const fig=(k:number)=>range(k+1).map(i=>({p:rect(i/2,i/2,1,1),fill:'none' as Fill}));
  return m.ask({ask:`Find the height of Figure ${n}.`,answer:h,unit:'cm',context:[...context,`Each new square starts at the centre of the square before it. Figure 1 is ${h1} cm tall.`],
   picture:figure(`Figures of overlapping squares going up like stairs. Figure 1 has 2 squares and is ${h1} cm tall, Figure 2 has 3 squares and Figure 3 has 4 squares.`,row([1,2,3].map(fig))),
   clue:'Find how much height each new square adds.',start:`Figure 1 is one whole side and half a side, and that is ${h1} cm.`,
   steps:[['Figure 1 is 3 half-sides tall.',`${h1} ÷ 3 = ${s/2} cm for half a side`],[`Figure ${n} has ${n+1} squares. It is ${n+2} half-sides tall.`,`${n+2} × ${s/2} = ${h} cm`]],
   slips:[{value:n*h1,slip:'the height of Figure 1 was multiplied by the figure number',say:'The squares overlap, so the height does not grow by a whole Figure 1 each time.'},{value:(n+1)*s,slip:'the overlaps were ignored',say:'Each new square adds only half a side.'}]});
 }
 if(v===1){
  const s=m.r.pick([2,3,4,5]),count=n*(n+1)/2,fig=(k:number)=>range(k).flatMap(i=>cellsToShapes(block(k-i,1,0,i),'a'));
  return m.ask({ask:`Find the area of Figure ${n}.`,answer:count*s*s,unit:'cm²',context:[...context,`Each small square has sides of ${s} cm.`],
   picture:figure('Staircase figures of squares. Figure 1 has 1 square, Figure 2 has 3 squares and Figure 3 has 6 squares.',row([1,2,3].map(fig))),
   clue:'Find the number of squares first, then use the area of one square.',start:'Figure 3 has rows of 3, 2 and 1 squares.',
   steps:[[`Figure ${n} has rows of ${n}, ${n-1}, and so on down to 1.`,`${n} × ${n+1} ÷ 2 = ${count} squares`],['Find the area of one square.',`${s} × ${s} = ${s*s} cm²`],['Multiply.',`${count} × ${s*s} = ${num(count*s*s)} cm²`]],
   slips:[{value:count,slip:'the number of squares was given',say:'That is the number of squares. Multiply by the area of one square.'},{value:count*s,slip:'the side was used as the area',say:`The area of one square is ${s} × ${s}.`}]});
 }
 const [b,h]=m.r.pick([[4,3],[6,4],[6,5],[8,6],[10,8]]),one=b*h/2;
 const fig=(k:number)=>range(k).flatMap(r=>{const up=k-r;return range(2*up-1).map(i=>{const x=r*.5+Math.floor(i/2),y=r*.87;return {p:(i%2?[[x+1,y],[x+1.5,y+.87],[x+.5,y+.87]]:[[x,y],[x+1,y],[x+.5,y+.87]]) as Pt[],fill:(i%2?'paper':'a') as Fill};});});
 return m.ask({ask:`Find the total area of Figure ${n}.`,answer:n*n*one,unit:'cm²',context:[...context,`Each small triangle has a base of ${b} cm and a height of ${h} cm.`],
  picture:figure('Large triangles built from small identical triangles. Figure 1 has 1 small triangle, Figure 2 has 4 and Figure 3 has 9.',row([1,2,3].map(fig))),
  clue:'Find the number of small triangles, then use the area of one triangle.',start:'Count the small triangles in Figures 1, 2 and 3.',
  steps:[[`The figures have 1, 4 and 9 triangles. Figure ${n} has ${n} × ${n}.`,`${n} × ${n} = ${n*n} triangles`],['Find the area of one triangle.',`1/2 × ${b} × ${h} = ${one} cm²`],['Multiply.',`${n*n} × ${one} = ${num(n*n*one)} cm²`]],
  slips:[{value:n*n*b*h,slip:'the half was left out of the triangle area',say:'The area of a triangle is half of base × height.'},{value:n*one,slip:'only one row of triangles was counted',say:'Count all the small triangles in the whole figure.'}]});
}

/* ---------- repeated wording types ---------- */
function cuboidFace(m:Maker){
 const s=m.r.int(3,12),h=m.r.int(4,20),v=m.variant(2);if(h===s)return null;
 const d=s*.45,p=(x:number,y:number):Pt=>[x,y],W=s,H=h;
 const items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H),fill:'shade'},{k:'poly',p:[p(0,H),p(d,H+d),p(W+d,H+d),p(W,H)]},{k:'poly',p:[p(W,0),p(W+d,d),p(W+d,H+d),p(W,H)]},txt([-34/Math.min(270/(W+d),224/(H+d)),H/2],'height')];
 const face=s*h;
 return m.ask({ask:v?'Find the volume of the cuboid.':'Find the height of the cuboid.',answer:v?s*s*h:h,unit:v?'cm³':'cm',context:[`The cuboid has a square base of area ${s*s} cm². The area of the shaded side face is ${face} cm².`],
  picture:figure(`A cuboid with a square base of area ${s*s} square centimetres. One upright side face is shaded and has area ${face} square centimetres. The height is not given.`,items),
  clue:'The bottom edge of the shaded face is also a side of the square base.',start:`Find the length of a side of the square with area ${s*s} cm².`,
  steps:[['Find the side of the square base.',`${s} × ${s} = ${s*s}, so the side is ${s} cm`],['Find the height from the shaded face.',`${face} ÷ ${s} = ${h} cm`],...(v?[['Multiply the base area by the height.',`${s*s} × ${h} = ${s*s*h} cm³`] as [string,string]]:[])],
  slips:v?[{value:s*s*face,slip:'the face area was used as the height',say:'First find the height of the cuboid, then multiply the base area by it.'}]:face%(s*s)?[]:[{value:face/(s*s),slip:'the face area was divided by the base area',say:'Divide the face area by the side of the square, not by its area.'}]});
}
function coins(m:Maker){
 const [small,big,group,back]=m.r.pick([[20,50,5,2],[50,100,2,1],[10,50,5,1],[20,100,5,1]]),[a,b]=m.r.pick([[3,2],[5,2],[4,3],[5,3],[7,2],[2,1],[3,1]]),k=m.r.int(4,30),j=m.r.int(1,12),x=a*k,y=b*k,t=group*j,x2=x-t,y2=y+back*j,g=gcd(x2,y2);
 if(x2<=0||x2/g>15||y2/g>15||x2/g===a&&y2/g===b)return null;
 const [p,q]=[x2/g,y2/g],name=(c:number)=>c===100?'one-dollar':`${c}-cent`,sum=(x*small+y*big)/100,[who]=two(m.r);
 return m.ask({ask:'Find the total value of the coins in the box.',answer:sum,unit:'$',context:[`A box held only ${name(small)} and ${name(big)} coins in the ratio ${a} : ${b}. ${who} took out ${t} of the ${name(small)} coins, changed them for ${name(big)} coins of the same total value and put these into the box.`,`The ratio of ${name(small)} coins to ${name(big)} coins became ${p} : ${q}.`],
  clue:'Changing coins for coins of the same value does not change the total money, but it changes the numbers of coins.',start:`First work out how many ${name(big)} coins have the same value as ${t} ${name(small)} coins.`,
  steps:[[`Change ${t} coins of ${name(small)}.`,`${t} × ${small} ÷ ${big} = ${back*j} coins of ${name(big)}`],['Write the numbers in units.',`${name(small)}: ${a} units − ${t}, ${name(big)}: ${b} units + ${back*j}`],['Use the new ratio to find one unit.',`${q} × (${a} units − ${t}) = ${p} × (${b} units + ${back*j}), so 1 unit = ${k}`],['Find the numbers of coins at first.',`${x} coins of ${name(small)} and ${y} coins of ${name(big)}`],['Find the total value.',`(${x} × ${small} + ${y} × ${big}) cents = ${money(sum)}`]],
  slips:[{value:x+y,slip:'the number of coins was given',say:'The question asks for the value in dollars, not the number of coins.'}]});
}
function savings(m:Maker){
 const [a,b,c]=two(m.r).concat(m.r.pick(NAMES)) as string[];if(c===a||c===b)return null;
 const pc=m.r.pick([20,25,30,40,50,60,75,80]),frac=m.r.pick([2,4,5]),base=20*m.r.int(5,60),A=base*pc/100,S=base+base/frac,v=m.variant(2);
 const ratioText=(x:number,y:number,z:number)=>{const g=gcd(gcd(x,y),z);return `${x/g} : ${y/g} : ${z/g}`;};
 const context=[`${a} saves ${pc}% as much as ${c}. ${b} saves ${fraction(1,frac)} more than ${c}.`],aa=pc*frac,ss=100*(frac+1),tt=100*frac;
 const common={clue:`Compare everyone with ${c}, because both facts are about ${c}.`,start:`Let ${c}'s savings be 100 parts, or any amount that is easy to split.`};
 if(v===0){
  const answer=ratioText(aa,ss,tt);
  return m.choose({...common,ask:`What is the ratio of ${a}'s savings to ${b}'s savings to ${c}'s savings?`,answer,context,
   steps:[[`Write ${c}'s savings as 100%.`,`${a}: ${pc}%, ${b}: ${plain(100+100/frac)}%, ${c}: 100%`],['Simplify the ratio.',answer]]},[ratioText(aa,tt,ss),ratioText(ss,aa,tt),ratioText(aa,100,tt),ratioText(pc,100+100/frac+10,100)]);
 }
 return m.ask({...common,ask:`How much more does ${b} save than ${a}?`,answer:S-A,unit:'$',context:[...context,`${c} saves ${money(base)}.`],
  steps:[[`Find ${a}'s savings.`,`${pc}/100 × ${base} = ${money(A)}`],[`Find ${b}'s savings.`,`${base} + ${base} ÷ ${frac} = ${money(S)}`],['Subtract.',`${money(S)} − ${money(A)} = ${money(S-A)}`]],
  slips:[{value:base-A,slip:`${c} was compared with ${a}`,say:`Compare ${b} with ${a}, not ${c} with ${a}.`}]});
}

/** Some random draws do not make a clean question; try again with fresh numbers. */
const retry=(f:(m:Maker)=>ReturnType<Maker['ask']>|null)=>(m:Maker)=>{for(let t=0;t<400;t++){const q=f(m);if(q)return q;}throw Error('no question');};
const P=(id:string,family:string,from:number[],title:string,objective:string,skillIds:string[],f:(m:Maker)=>ReturnType<Maker['ask']>|null):Pattern=>({id,family,from,title,objective,skillIds,make:retry(f)});
const PATTERNS:Pattern[]=[
 P('p6-compass-directions','geometry-shapes:F022',[13235,11412],'Compass directions on a grid map','Use the eight compass directions to compare places on a map.',['P3.S.ANGLE.02'],compass),
 P('p6-pattern-single-count','patterns:F000',[3374,34277],'Figure patterns with squares','Find the rule of a growing pattern and use it forwards or backwards.',['P4.S.WN.05','P6.S.ALG.02'],singleCount),
 P('p6-cube-views','geometry-shapes:F013',[3351,34251],'Views of a cube solid','Picture a solid made of cubes from the front, side or top.',['P5.S.VOL.01','P4.S.SOLID.01'],views),
 P('p6-pattern-two-colours','patterns:F001',[4520],'Patterns with two colours','Find a rule for each colour in a growing pattern.',['P4.S.WN.05','P6.S.ALG.02'],twoColours),
 P('p6-tessellation-fill','geometry-shapes:F029',[60979,62323],'Fill a box by tessellating','Work out how many more identical tiles fill a box with no gaps.',['P4.S.AREA.02'],fillBox),
 P('p6-tessellating-shapes','geometry-shapes:F029',[60979],'Which shapes tessellate','Tell which shapes can cover a surface with no gaps or overlaps.',['P4.S.SHAPE.01','P5.S.SHAPE.02'],whichTiles),
 P('p6-symmetry-axes','geometry-shapes:F026',[11380,34248],'Lines of symmetry','Find, count and complete lines of symmetry in shaded figures.',['P4.S.SYM.01','P4.S.SYM.02'],symmetry),
 P('p6-trapezium-corner','geometry-shapes:F003',[747],'Complete a trapezium','Place the missing corner of a trapezium using parallel sides and lengths.',['P5.S.SHAPE.02'],trapezium),
 P('p6-parallelogram-corner','geometry-shapes:F004',[66497,4307],'Complete a parallelogram or rhombus','Place the missing corner so that opposite sides are parallel.',['P5.S.SHAPE.02'],parallelogram),
 P('p6-parallel-perpendicular','geometry-shapes:F006',[34267,46590],'Parallel and perpendicular lines','Choose the point that gives a parallel or perpendicular line.',['P3.S.LINES.01','P3.S.LINES.02'],lines),
 P('p6-cycle-position','patterns:F004',[5179,16772],'Repeating patterns and remainders','Use division and remainders to find what is at a far position.',['P3.S.MD.02','P4.S.WN.05'],cycles),
 P('p6-right-triangle-corner','geometry-shapes:F000',[7253,46113],'Complete a right-angled triangle','Place the third corner of a right-angled triangle on a grid.',['P5.S.SHAPE.01','P3.S.LINES.02'],rightTriangle),
 P('p6-cube-nets','geometry-shapes:F015',[13281],'Nets of a cube','Tell which arrangements of squares fold into a cube.',['P4.S.SOLID.03'],nets),
 P('p6-repeated-units','patterns:F005',[13251,13252],'Height and area from a pattern','Count repeated units to find the height or area of a later figure.',['P5.S.AREA.02','P4.S.WN.05'],units),
 P('p6-cuboid-shaded-face','new:cuboid-face-height',[16200],'Cuboid height from a face area','Use the square base and one face to find a cuboid’s height or volume.',['P6.S.VOL.01','P6.S.VOL.03'],cuboidFace),
 P('p6-coin-exchange-ratio','new:coin-exchange-ratio',[22749],'Coins changed, ratio changed','Use two ratios to find the money in a box after coins are exchanged.',['P6.S.RATIO.04','P6.S.RATIO.05'],coins),
 P('p6-percent-more-savings','new:percent-more-savings',[99684],'Compare savings with percent and fraction','Compare three people’s savings when both facts refer to one of them.',['P6.S.RATIO.05','P5.S.PCT.03'],savings),
];
export default define(6,PATTERNS);
