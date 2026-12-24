import {define,type Maker,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES,type Slip,type Step} from '../core/kit';

/** Cube faces, cuboid nets, grid moves, circle sizes, line pairs, growing triangles and repeating ribbons. */
const s=(value:number,slip:string,say:string):Slip=>({value,slip,say});
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const plus=(a:number[])=>a.length?a.join(' + '):'0';
const says=(n:number,one:string,many=one+'s')=>`${n} ${n===1?one:many}`;

/* 1. Cube faces that cannot be painted --------------------------------------------------- */
const andList=(l:number[],one:string,many=one+'s')=>{const w=l.map(n=>`${n} ${n===1?one:many}`);return w.length>1?`${w.slice(0,-1).join(', ')} and ${w[w.length-1]}`:w[0];};
function hiddenFaces(m:Maker){
 const v=m.variant(3);
 if(v===1){
  const layers=m.until(()=>m.r.shuffle([1,2,3,4,5]).slice(0,m.r.int(2,4)).sort((a,b)=>b-a),l=>l[0]>=3),k=layers.length,floor=layers[0];
  const inside=layers.map(l=>2*l*(l-1)),above=layers.slice(1).map(l=>l*l),wall=sum(layers);
  const joins=sum(inside)+sum(above),answer=2*joins+floor*floor+2*wall;
  return m.ask({context:[`A solid is made of identical cubes in ${k} square layers. The table shows the size of each layer.`,'The solid is pushed right into a corner of a room. Every layer is pushed into the corner too, so it touches the left wall and the back wall.','Ben paints every face of the cubes that he can reach.'],
   ask:'How many faces of the cubes cannot be painted?',answer,unit:'faces',
   picture:table('Layers of cubes, from the bottom',['Layer','Size'],layers.map((l,i)=>[i===0?'Bottom layer':i===k-1?'Top layer':`Layer ${i+1}`,`${l} cubes by ${l} cubes`])),
   clue:'A face cannot be painted when it touches another cube, the floor or a wall.',start:'Count the places where two cubes touch inside each layer. Then count the places where a layer rests on the layer below.',
   steps:[['Count the places where two cubes touch inside each layer.',`${plus(inside)} = ${sum(inside)}`],['Count the places where a layer rests on the layer below. The whole upper layer rests on the one below.',`${plus(above)} = ${sum(above)}`],['Each touching place hides 2 faces, one on each cube.',`(${sum(inside)} + ${sum(above)}) × 2 = ${2*joins}`],
    ['The bottom layer touches the floor.',`${floor} × ${floor} = ${floor*floor}`],['Each layer has one row of cubes along the left wall, and one along the back wall.',`${plus(layers)} = ${wall} on each wall`],['Add all the faces that cannot be painted.',`${2*joins} + ${floor*floor} + ${wall} + ${wall} = ${answer}`]],
   slips:[s(2*joins,'only the faces between cubes were counted','The floor and the two walls also stop the paint.'),s(joins+floor*floor+2*wall,'a touching place was counted as one face','At every touching place two faces are hidden, one on each cube.'),s(answer-floor*floor,'the floor was left out','The bottom faces sit on the floor, so they cannot be painted either.')]});
 }
 const heights=m.until(()=>Array.from({length:m.r.int(3,5)},()=>m.r.int(1,6)).sort((a,b)=>b-a),h=>h[0]>=3&&h[0]<=6&&new Set(h).size>=2),n=heights.length;
 const down=sum(heights.map(h=>h-1)),side=sum(heights.slice(1)),joins=down+side;
 const say=andList(heights,'cube'),picture=figure(`The front of a staircase of cubes. From left to right the columns are made of ${say}.`,heights.flatMap((h,i)=>Array.from({length:h},(_,j)=>({k:'poly' as const,p:rect(i,j,1,1),fill:'a' as const}))));
 const base:[string,string][]=[['Count the places where a cube rests on another cube in the same column.',`${plus(heights.map(h=>h-1))} = ${down}`],['Count the places where neighbouring columns touch. Each column is as tall as or shorter than the one before, so it shares as many cubes as its own height.',`${plus(heights.slice(1))} = ${side}`],['Add them. Each touching place hides 2 faces, one on each cube.',`(${down} + ${side}) × 2 = ${2*joins}`]];
 if(v===0)return m.ask({context:[`Cubes are glued face to face to make a staircase that is one cube thick. From left to right, the columns are made of ${say}.`],ask:'How many cube faces are glued to another cube and cannot be seen?',answer:2*joins,unit:'faces',picture,
  clue:'Every place where two cubes touch hides one face on each cube.',start:'Count the touching places up each column, and then between neighbouring columns.',steps:base,
  slips:[s(joins,'a touching place was counted as one face','At every touching place two faces are hidden, one on each cube.'),s(2*down,'only the faces inside columns were counted','Neighbouring columns touch each other too.')]});
 const total=sum(heights),answer=2*joins+n+heights[0]+total;
 return m.ask({context:[`Cubes are glued to make a staircase that is one cube thick. From left to right, the columns are made of ${say}.`,'The staircase stands in a corner of a room. The tallest column is against the left wall, and the whole back of the staircase is against the back wall.','Aisha paints every face that she can reach.'],
  ask:'How many faces of the cubes cannot be painted?',answer,unit:'faces',picture,
  clue:'A face cannot be painted when it touches another cube, the floor or a wall.',start:'First count the faces hidden between cubes. Then add the faces that touch the floor and the two walls.',
  steps:[...base,['The cubes at the bottom of the columns touch the floor.',`${n} faces`],['The tallest column touches the left wall.',`${heights[0]} faces`],['Every cube has one face against the back wall.',`${total} faces`],['Add all the faces that cannot be painted.',`${2*joins} + ${n} + ${heights[0]} + ${total} = ${answer}`]],
  slips:[s(2*joins,'only the faces between cubes were counted','The floor and the walls also stop the paint.'),s(answer-total,'the back wall was left out','The back of every cube is against the back wall.'),s(answer-n,'the floor was left out','The bottom faces sit on the floor, so they cannot be painted either.')]});
}

/* 2. Can this net be folded into a cuboid? ---------------------------------------------- */
function cuboidNet(m:Maker){
 const kind=['good','flap','good','strip'][m.variant(4)];
 const [a,b,h]=m.r.shuffle([3,4,5,6]).slice(0,3);
 const widths=kind==='strip'?[a,b,a,m.r.pick([3,4,5,6,7].filter(x=>x!==b&&x!==a))]:[a,b,a,b];
 const other=(w:number)=>w===a?b:a,x=[0,...widths.map((_,i)=>sum(widths.slice(0,i+1)))];
 const topFace=kind==='strip'?m.r.pick([0,1]):m.r.int(0,3),botFace=kind==='strip'?m.r.pick([0,1,2].filter(i=>i!==topFace)):m.r.int(0,3);
 const wrongFlap=m.r.int(0,1),push=m.r.pick([-1,1,2]);
 const ext=(face:number,which:number)=>{const e=other(widths[face]);return kind==='flap'&&which===wrongFlap?e+push:e;};
 const top=ext(topFace,0),bottom=ext(botFace,1);
 const label=(cx:number,cy:number,w:number,t:number):FigureItem=>({k:'text',at:[cx,cy],t:`${w} × ${t}`});
 const items:FigureItem[]=[];
 widths.forEach((w,i)=>{items.push({k:'poly',p:rect(x[i],0,w,h),fill:'a'},label(x[i]+w/2,h/2,w,h));});
 items.push({k:'poly',p:rect(x[topFace],h,widths[topFace],top),fill:'b'},label(x[topFace]+widths[topFace]/2,h+top/2,widths[topFace],top));
 items.push({k:'poly',p:rect(x[botFace],-bottom,widths[botFace],bottom),fill:'b'},label(x[botFace]+widths[botFace]/2,-bottom/2,widths[botFace],bottom));
 const good=kind==='good';
 const wf=wrongFlap?{w:widths[botFace],e:bottom}:{w:widths[topFace],e:top};
 return m.choose({context:['The net is made of 6 rectangles drawn to scale. Each rectangle shows its size in cm. A row of 4 rectangles has one more rectangle joined above and one joined below.'],ask:'Can the net be folded to make a closed cuboid, with no gaps and no overlaps?',answer:good?'Yes':'No',
  picture:figure(`A net of 6 rectangles: a row of four rectangles with one rectangle above and one below. The size of each rectangle is written inside it.`,items),
  clue:'The faces of a cuboid come in 3 matching pairs. Each flap must fit the faces of the row that it joins.',start:'Write down the size of each rectangle. Look for the 3 pairs of equal faces.',
  steps:good?[['Compare the sizes of the rectangles.',`${a} × ${h} twice, ${b} × ${h} twice, and ${a} × ${b} twice`],['All the faces form 3 matching pairs and the flaps fit the row, so the net folds into a cuboid.','Yes']]
   :kind==='flap'?[['The row has faces that are '+a+' × '+h+' and '+b+' × '+h+'. The top and the bottom of the cuboid must be '+a+' × '+b+'.',`one flap is ${wf.w} × ${wf.e}`],['That flap does not match the other one, so it cannot make a lid and a base that fit.','No']]
   :[['The row of four faces must have opposite faces equal.',`${widths[1]} cm and ${widths[3]} cm are opposite widths`],['They are different, so the row cannot close into a box.','No']]},good?['No']:['Yes']);
}

/* 3. Moves on a grid, backwards ------------------------------------------------------------ */
const DIRS:[string,number,number][]=[['east',1,0],['west',-1,0],['north',0,1],['south',0,-1]];
function gridMoves(m:Maker){
 const W=6,H=5,v=m.variant(2);
 const same=(a:[string,number][],b:[string,number][])=>a.length===b.length&&a.every((x,i)=>x[0]===b[i][0]&&x[1]===b[i][1]);
 const drawRoute=()=>{
  let c=m.r.int(1,W),r=m.r.int(1,H);const start:[number,number]=[c,r],mv:[string,number][]=[],count=m.r.int(3,4);let last:typeof DIRS[number]|undefined;
  for(let i=0;i<count;i++){const d=m.r.pick(DIRS.filter(q=>!last||(q[0]!==last[0]&&(q[1]!==-last[1]||q[2]!==-last[2]))));const n=m.r.int(1,3);c+=d[1]*n;r+=d[2]*n;mv.push([d[0],n]);last=d;if(c<1||c>W||r<1||r>H)return null;}
  if(c===start[0]&&r===start[1])return null;
  const reach=(l:[string,number][]):[number,number]|null=>{let x=start[0],y=start[1];for(const [d,n] of l){const q=DIRS.find(z=>z[0]===d)!;x+=q[1]*n;y+=q[2]*n;if(x<1||x>W||y<1||y>H)return null;}return [x,y];};
  const wrongs:[string,number][][]=[];
  if(v===1)for(let t=0;t<80&&wrongs.length<3;t++){const w=mv.map(x=>[...x] as [string,number]),i=m.r.int(0,w.length-1);
   if(m.r.int(0,1)||w[i][1]===1)w[i][0]=m.r.pick(DIRS.filter(q=>q[0]!==w[i][0]).map(q=>q[0]));else w[i][1]+=m.r.pick([-1,1]);
   const e=reach(w);if(!e||(e[0]===c&&e[1]===r)||same(w,mv)||wrongs.some(o=>same(o,w))||w.some(([d],j)=>j>0&&d===w[j-1][0])||w.some(x=>x[1]<1||x[1]>3))continue;wrongs.push(w);}
  return {start,mv,end:[c,r] as [number,number],wrongs};
 };
 const route=m.until(drawRoute,x=>!!x&&(v===0||x.wrongs.length===3))!;
 const text=(mv:[string,number][])=>mv.map(([d,n])=>`${says(n,'square')} ${d}`).join(', then ');
 const cell=(c:number,r:number):Pt=>[c-.5,r-.5];
 const grid=(marks:FigureItem[]):FigureItem[]=>[...Array.from({length:W+1},(_,i)=>({k:'line' as const,p:[[i,0],[i,H]] as Pt[],thin:true})),...Array.from({length:H+1},(_,i)=>({k:'line' as const,p:[[0,i],[W,i]] as Pt[],thin:true})),
  ...Array.from({length:W},(_,i)=>({k:'text' as const,at:[i+.5,-.55] as Pt,t:String(i+1)})),...Array.from({length:H},(_,i)=>({k:'text' as const,at:[-.55,i+.5] as Pt,t:String(i+1)})),...marks];
 const {start,mv,end,wrongs}=route,name=m.r.pick(NAMES);
 const steps=(from:[number,number])=>{const out:Step[]=[];let [c,r]=from;for(const [d,n] of mv){const q=DIRS.find(z=>z[0]===d)!;c+=q[1]*n;r+=q[2]*n;out.push([`${says(n,'square')} ${d}.`,`column ${c}, row ${r}`]);}return out;};
 if(v===0){
  const back=[...mv].reverse().map(([d,n])=>{const q=DIRS.find(z=>z[0]===d)!,o=DIRS.find(z=>z[1]===-q[1]&&z[2]===-q[2])!;return `${says(n,'square')} ${o[0]}`;});
  return m.pair({context:[`${name} starts in one square of the grid and moves like this: ${text(mv)}.`,'North is up the page. East is to the right.',`${name} stops in the square with the star.`],ask:`(a) In which column did ${name} start? (b) In which row did ${name} start?`,
   picture:figure(`A grid with 6 columns numbered 1 to 6 and 5 rows numbered 1 to 5. A star is in column ${end[0]}, row ${end[1]}.`,grid([{k:'text',at:cell(...end),t:'★',big:true}])),
   clue:'Undo the moves, starting with the last one. Each move goes the opposite way.',start:`The star is in column ${end[0]}, row ${end[1]}. The last move was ${text([mv[mv.length-1]])}, so go back ${back[0]}.`,
   steps:[['Undo the moves in reverse order, each in the opposite direction.',back.join(', then ')],['Start from the star and follow these.',`column ${end[0]}, row ${end[1]} → column ${start[0]}, row ${start[1]}`]]},[start[0],start[1]],['(a) Column','(b) Row']);
 }
 return m.choose({context:[`${name} starts at S and ends at the star. North is up the page. East is to the right.`],ask:'Which set of moves takes '+name+' from S to the star?',answer:text(mv),
  picture:figure(`A grid with 6 columns numbered 1 to 6 and 5 rows numbered 1 to 5. S is in column ${start[0]}, row ${start[1]}. A star is in column ${end[0]}, row ${end[1]}.`,grid([{k:'text',at:cell(...start),t:'S',big:true},{k:'text',at:cell(...end),t:'★',big:true}])),
  clue:'Follow each choice from S, one move at a time, and see where it stops.',start:`S is in column ${start[0]}, row ${start[1]}. Try the first choice.`,
  steps:[...steps(start).map(([t,e])=>[`Move ${t}`,e] as Step),['This ends in the square with the star.',`column ${end[0]}, row ${end[1]}`]]},wrongs.map(text));
}

/* 4. Circle sizes from ratios inside a rectangle ------------------------------------------ */
function circleRatios(m:Maker){
 const v=m.variant(3);
 if(v===0){
  const d=m.r.int(2,6),L=7*d,H=4*d,ask=m.r.pick(['A','B']),answer=ask==='A'?d:2*d;
  return m.ask({context:['A rectangle holds three circles A, B and C in a row. The circles touch one another. Circle A touches the left side and circle C touches the right side.','The diameter of circle A is half the diameter of circle B. The diameter of circle B is half the diameter of circle C.'],ask:`What is the diameter of circle ${ask}?`,answer,unit:'cm',
   picture:figure(`A rectangle ${L} cm long. Three circles A, B and C touch in a row, from small to large, with their centres on one straight line. The rectangle is ${L} cm long.`,[{k:'poly',p:rect(0,0,L,H)},{k:'circle',c:[d/2,2*d],r:d/2,fill:'a'},{k:'circle',c:[2*d,2*d],r:d,fill:'b'},{k:'circle',c:[5*d,2*d],r:2*d,fill:'c'},{k:'text',at:[d/2,2*d],t:'A'},{k:'text',at:[2*d,2*d],t:'B'},{k:'text',at:[5*d,2*d],t:'C'},{k:'side',a:[0,H],b:[L,H],t:`${L} cm`,bar:true}]),
   clue:'Give each circle a number of equal units for its diameter. The three diameters together fill the length.',start:`Let the diameter of circle A be 1 unit. Then B is 2 units and C is 4 units.`,
   steps:[['Count the units across the rectangle.','1 + 2 + 4 = 7 units'],['Find the length of 1 unit, the diameter of circle A.',`${L} ÷ 7 = ${d} cm`],...(ask==='B'?[['Circle B is 2 units.',`2 × ${d} = ${2*d} cm`] as Step]:[])],
   slips:[s(L/3,'the length was shared equally by three circles','The circles have different sizes. Count their diameters in units.'),s(ask==='A'?2*d:d,'the diameters of A and B were mixed up','Check which circle is asked, and how many units it takes.')]});
 }
 if(v===1){
  const k=m.r.pick([3,4,5,6]),q=m.r.int(2,7),r=q,D=k*q,small=2*r;
  return m.ask({context:[`A big circle has a diameter of ${D} cm. The diameter of the big circle is ${k} times the radius of a small circle.`],ask:'What is the diameter of the small circle?',answer:small,unit:'cm',
   picture:figure(`A big circle of diameter ${D} cm and a smaller circle touching it.`,[{k:'circle',c:[D/2,0],r:D/2,fill:'a'},{k:'circle',c:[D+r,0],r:r,fill:'b'},{k:'side',a:[0,0],b:[D,0],t:`${D} cm`,bar:true,flip:true}]),
   clue:'The diameter is twice the radius. So the big diameter is also a number of radii of the small circle.',start:`${D} cm is ${k} times the radius of the small circle.`,
   steps:[['Find the radius of the small circle.',`${D} ÷ ${k} = ${r} cm`],['Double it to get the diameter.',`${r} × 2 = ${small} cm`]],
   slips:[s(r,'the radius was given','The question asks for the diameter. Double the radius.'),s(D/2,'the radius of the big circle was given',`${D} cm is the diameter of the big circle. It is ${k} times the radius of the small one.`)]});
 }
 const [p,q]=m.r.pick([[1,2],[2,3],[1,3],[3,4],[2,5]]),u=m.r.int(1,4),L=2*(p+q)*u,H=2*q*u,rs=p*u,rb=q*u;
 return m.ask({context:[`Two circles are inside a rectangle that is ${L} cm long. They touch each other. The small circle touches the left side and the big circle touches the right side.`,`The radius of the small circle to the radius of the big circle is ${p} : ${q}.`],ask:'What is the radius of the small circle?',answer:rs,unit:'cm',
  picture:figure(`A rectangle ${L} cm long with a small circle at the left end and a big circle at the right end, touching each other. The big circle touches the top and bottom of the rectangle.`,[{k:'poly',p:rect(0,0,L,H)},{k:'circle',c:[rs,H/2],r:rs,fill:'a'},{k:'circle',c:[2*rs+rb,H/2],r:rb,fill:'b'},{k:'side',a:[0,H],b:[L,H],t:`${L} cm`,bar:true}]),
  clue:'The two diameters together fill the length of the rectangle. Use the ratio to count equal units.',start:`The radii make ${p} units and ${q} units. Each diameter is double its radius.`,
  steps:[['Count the units in the two diameters.',`2 × ${p} + 2 × ${q} = ${2*(p+q)} units`],['Find the length of 1 unit.',`${L} ÷ ${2*(p+q)} = ${u} cm`],['The small radius is '+p+(p===1?' unit.':' units.'),`${p} × ${u} = ${rs} cm`]],
  slips:[s(L/(p+q)*p,'the radii were added to make the length','The length holds two radii of each circle, not one.'),s(2*rs,'the diameter was given','The question asks for the radius.')]});
}

/* 5. Counting pairs of parallel lines ------------------------------------------------------- */
function lineCounts(m:Maker){
 const v=m.variant(2);
 const dd=v?m.r.pick([[0,90,45,135],[45,135,0,90]]):m.r.shuffle([0,45,90,135]);
 const sizes=m.r.pick(v?[[2,2,2,1],[3,2,2,1],[2,3,1],[3,2,2],[2,2,1,1]]:[[3,2],[2,2,2],[3,2,1],[3,1,1],[2,2,1],[4,2,1]]);
 const dr=(a:number):Pt=>[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)];
 const set=m.until(()=>{
  const ls:Pt[][]=[],gap=m.r.pick([3,3.6]);
  sizes.forEach((n,g)=>{const d=dr(dd[g]),nm:Pt=[-d[1],d[0]],jx=m.r.int(-25,25)/10,jy=m.r.int(-25,25)/10,len=dd[g]%90?7:8;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*gap;const c:Pt=[o*nm[0]+jx,o*nm[1]+jy];ls.push([[c[0]-len*d[0],c[1]-len*d[1]],[c[0]+len*d[0],c[1]+len*d[1]]]);}});
  return ls;
 },ls=>ls.every((a,i)=>ls.every((b,j)=>j<=i||[0,1].every(p=>[0,1].every(q=>Math.hypot(a[p][0]-b[q][0],a[p][1]-b[q][1])>1.5)))));
 const letters='ABCDEFGHIJ'.split('').slice(0,set.length);
 const items:FigureItem[]=set.flatMap((l,i):FigureItem[]=>{const dx=l[1][0]-l[0][0],dy=l[1][1]-l[0][1],d=Math.hypot(dx,dy);return [{k:'line',p:l},{k:'text',at:l[0],t:letters[i],dx:-12*dx/d,dy:-12*dy/d}];});
 const par=sum(sizes.map(n=>n*(n-1)/2)),perp=sizes[0]*sizes[1]+sizes[2]*(sizes[3]??0);
 const picture=figure(`${set.length} straight lines labelled ${letters.join(', ')}. Some of them are parallel to one another.`,items);
 const parSteps:Step[]=[['Sort the lines into groups that point the same way.',`${sizes.join(', ')} lines`],['In a group of n lines, the pairs are n × (n − 1) ÷ 2. Find them for each group.',sizes.map(n=>`${n}→${n*(n-1)/2}`).join(', ')],['Add the pairs.',`${plus(sizes.map(n=>n*(n-1)/2))} = ${par}`]];
 if(v===0)return m.ask({context:['The picture shows straight lines. Two lines are a parallel pair when they point the same way and never meet.'],ask:'How many pairs of parallel lines are there?',answer:par,unit:'pairs',picture,
  clue:'Sort the lines by the way they point. Then count the pairs inside each group.',start:'Find the lines that are parallel to line A first.',steps:parSteps,
  slips:[s(sum(sizes.map(n=>n>1?n-1:0)),'each group gave one pair fewer','A group of 3 parallel lines makes 3 pairs, not 2: the first and second, the first and third, and the second and third.'),s(sum(sizes.map(n=>n>1?n:0)),'the lines in each group were counted instead of the pairs','Count pairs of lines, not single lines.')]});
 return m.pair({context:['The picture shows straight lines. A parallel pair points the same way. A perpendicular pair is at a right angle to each other.'],ask:'(a) How many pairs of parallel lines are there? (b) How many pairs of perpendicular lines are there?',picture,
  clue:'Sort the lines into groups by the way they point. Lines in a group are parallel. A group meets a group at a right angle when their directions are 90° apart.',start:'Find which lines are parallel to line A.',
  steps:[...parSteps.slice(0,2),['(a) Add the parallel pairs.',`${plus(sizes.map(n=>n*(n-1)/2))} = ${par}`],['(b) Each line in a group is perpendicular to each line in the group at right angles to it. Multiply the group sizes and add.',sizes.length===4?`${sizes[0]} × ${sizes[1]} + ${sizes[2]} × ${sizes[3]} = ${perp}`:`${sizes[0]} × ${sizes[1]} = ${perp}`]]},[par,perp],['(a) Parallel pairs','(b) Perpendicular pairs']);
}

/* 6. Growing triangles ---------------------------------------------------------------------- */
function growingTriangle(m:Maker){
 const a=m.r.int(1,2),b=m.r.int(1,3),rows=(n:number)=>n+a,cols=(n:number)=>2*n+2*b,area=(n:number)=>rows(n)*cols(n)/2;
 const k=m.r.int(6,12),j=m.r.int(10,20),X=area(j);
 const items:FigureItem[]=[];let x0=0;
 for(let n=1;n<=3;n++){const R=rows(n),C=cols(n);
  items.push({k:'poly',p:[[x0,0],[x0+C,0],[x0+Math.floor(C/3),R]],fill:'shade'});
  for(let i=0;i<=C;i++)items.push({k:'line',p:[[x0+i,0],[x0+i,R]],thin:true});
  for(let i=0;i<=R;i++)items.push({k:'line',p:[[x0,i],[x0+C,i]],thin:true});
  items.push({k:'text',at:[x0+C/2,-1],t:`Figure ${n}`});x0+=C+2;}
 const picture=figure('The first three figures. Each is a grid of 1 cm by 1 cm squares with a shaded triangle. The triangle’s base is the bottom of the grid and its top corner is on the top edge of the grid.',items);
 return m.pair({context:['The figures follow a pattern. Each is a grid of squares with a shaded triangle. The base of the triangle is the bottom side of the grid. Its top corner is on the top side of the grid.',`Each square has sides of 1 cm.`],
  ask:`(a) What is the area of the shaded triangle in Figure ${k}? (b) Which figure has a shaded triangle with an area of ${X} cm²?`,
  picture:{...picture,note:'Not every figure is shown.'},
  clue:'The base of the triangle is as long as the grid is wide, and its height is as tall as the grid. Find how the rows and columns grow.',start:'Look at how the number of rows and columns changes from one figure to the next.',
  steps:[['Find how the grid grows. Rows go up by 1 and columns go up by 2 each time, so half the columns goes up by 1 too.',`Figure n has (n + ${a}) rows and (2n + ${2*b}) columns`],[`(a) Figure ${k} has ${rows(k)} rows and ${cols(k)} columns. The triangle is half of rows × columns, because its base is all the columns and its height is all the rows.`,`${rows(k)} × ${cols(k)} ÷ 2 = ${area(k)} cm²`],[`(b) The area is rows × (half the columns), which is (n + ${a}) × (n + ${b}). Look for the figure that gives ${X}.`,`Figure ${j}: ${rows(j)} × ${cols(j)/2} = ${X}`]]},[area(k),j],['(a) Area (cm²)','(b) Figure number']);
}

/* 7. Repeating ribbons with open ends -------------------------------------------------------- */
function openEnds(m:Maker){
 const v=m.variant(3),[[X,Xs],[Y,Ys]]=m.r.pick([[['star','stars'],['heart','hearts']],[['flower','flowers'],['leaf','leaves']],[['red bead','red beads'],['blue bead','blue beads']],[['circle','circles'],['square','squares']]]);
 const made=m.until(()=>{
  const unit=Array.from({length:m.r.int(3,5)},()=>m.r.int(0,1)),ys=sum(unit);
  if(ys<1||ys>unit.length-2||unit[0]===unit[unit.length-1])return null;
  const k=unit.length,h=m.r.int(2,5)*ys+m.r.int(0,ys-1)+ys,out:{x:number;len:number}[]=[];
  for(let st=0;st<k;st++)for(let len=1;len<=(h/ys+2)*k;len++){let y=0,x=0;for(let i=0;i<len;i++)unit[(st+i)%k]?y++:x++;if(y===h)out.push({x,len});}
  return {unit:unit.map(x=>x?Y:X),ys,h,out};
 },z=>!!z&&(v!==2||new Set(z.out.map(o=>o.x)).size>=2))!;
 const {unit,ys,h,out}=made,k=unit.length;
 const maxX=Math.max(...out.map(o=>o.x)),minX=Math.min(...out.map(o=>o.x)),maxLen=Math.max(...out.map(o=>o.len)),many=new Set(out.map(o=>o.x)).size;
 const full=Math.floor(h/ys),rest=h-full*ys,per=k-ys;
 const picture=table('One repeat of the pattern',['',...unit.map((_,i)=>String(i+1))],[['Item',...unit]]);
 const ctx=[`A ribbon has a pattern that repeats along its whole length. The table shows one repeat.`,`A piece is cut from the ribbon. It may begin or end part-way through a repeat. The piece has exactly ${h} ${Ys}.`];
 const base:Step=[`Each full repeat has ${ys} ${ys===1?Y:Ys} and ${per} ${per===1?X:Xs}. ${h} ÷ ${ys} gives ${full} full repeats and ${rest} ${rest===1?Y:Ys} left over.`,`${h} = ${full} × ${ys} + ${rest}`];
 if(v===0)return m.ask({context:ctx,ask:`What is the greatest possible number of ${Xs} in the piece?`,answer:maxX,unit:`${Xs}`,picture,
  clue:'The piece can start and end next to as many of the other item as possible, without gaining another of the item that is counted.',start:`Write out the repeat a few times. Choose where the piece starts and stops so that it holds ${h} ${Ys} and as many ${Xs} as it can.`,
  steps:[base,['Slide the start and the end of the piece to take in the most '+Xs+', without taking in another '+Y+'.',`${maxX} ${Xs}`]],
  slips:[s(full*per,'only the full repeats were counted','The piece can also have '+Xs+' at the ends, before the first '+Y+' and after the last.')]});
 if(v===1)return m.ask({context:ctx,ask:'What is the greatest possible number of items in the piece, counting every item?',answer:maxLen,unit:'items',picture,
  clue:'Count the most items that can be in the piece without adding a new '+Y+'.',start:`Write out the repeat a few times. The piece holds ${h} ${Ys}. Extend both ends as far as you can.`,
  steps:[base,['Slide the start and the end of the piece to take in the most items, without taking in another '+Y+'.',`${maxLen} items`]],
  slips:[s(h+full*per,'the '+Xs+' at the ends were not counted','The piece can reach into the gaps next to the first and the last '+Y+'.')]});
 return m.ask({context:ctx,ask:`How many different numbers of ${Xs} could the piece have?`,answer:many,unit:'numbers',picture,
  clue:`Move the cut along the pattern. The count of ${Xs} changes as the piece starts and ends in different places.`,start:`Write out the repeat a few times. Slide a piece that holds ${h} ${Ys} along it and count the ${Xs} each time.`,
  steps:[base,['Try every place where the piece can begin. List the numbers of '+Xs+'.',`from ${minX} to ${maxX}, ${many} different numbers`]],
  slips:[s(maxX-minX,'the least and greatest were subtracted','Count the numbers, including both the least and the greatest ones.')]});
}

const PATTERNS:Pattern[]=[
 {id:'p6-hidden-cube-faces',family:'geometry-shapes:F020',from:[9739,97413],title:'Cube faces that cannot be painted',objective:'Count the cube faces that are hidden by other cubes, the floor or the walls.',skillIds:['P5.S.VOL.01','P4.S.SOLID.01'],make:hiddenFaces},
 {id:'p6-cuboid-net-fits',family:'geometry-shapes:F016',from:[4284,16766],title:'Does this net make a cuboid?',objective:'Compare the sizes of the rectangles in a net to decide whether it folds into a cuboid.',skillIds:['P4.S.SOLID.03'],make:cuboidNet},
 {id:'p6-grid-moves-back',family:'geometry-shapes:F025',from:[13792,100302],title:'Follow or undo moves on a grid',objective:'Follow a list of compass moves on a grid, forwards or backwards, to find where it starts or ends.',skillIds:['P3.S.ANGLE.02'],make:gridMoves},
 {id:'p6-circle-size-ratios',family:'geometry-shapes:F033',from:[58032,28761],title:'Circle sizes from a ratio and a length',objective:'Use ratios of diameters or radii and one known length to find the size of a circle.',skillIds:['P6.S.RATIO.01','P6.S.CIRCLE.01'],make:circleRatios},
 {id:'p6-count-line-pairs',family:'geometry-shapes:F007',from:[41899,83563],title:'Count pairs of parallel or perpendicular lines',objective:'Sort lines into groups and count the pairs that are parallel or perpendicular.',skillIds:['P3.S.LINES.01'],make:lineCounts},
 {id:'p6-growing-triangle-area',family:'patterns:F017',from:[97857],title:'Triangle area in a growing grid',objective:'Find how a grid grows from figure to figure and use it to find the area of a shaded triangle.',skillIds:['P5.S.AREA.02','P4.S.WN.05'],make:growingTriangle},
 {id:'p6-repeat-open-ends',family:'patterns:F002',from:[3346,11420],title:'A piece cut from a repeating ribbon',objective:'Work out the possible counts in a piece cut from a repeating pattern when the ends can fall anywhere.',skillIds:['P4.S.WN.05','P3.S.MD.02'],make:openEnds},
];
export default define(6,PATTERNS);
