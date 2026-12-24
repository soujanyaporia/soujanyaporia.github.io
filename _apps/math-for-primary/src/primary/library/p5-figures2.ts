import {define,type Pattern} from './define';
import {figure,polar,type FigureItem,type Pt} from './figure';
import {NAMES,two,type Slip} from '../core/kit';

/** Primary 5 figures and patterns: squares on grids, walks, doubling, climbing, counting shapes, painted cubes and number patterns. */
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const add=(a:Pt,b:Pt,k=1):Pt=>[a[0]+k*b[0],a[1]+k*b[1]];
const apart=(pts:Pt[],gap=1.4)=>pts.every((p,i)=>pts.every((q,j)=>i===j||Math.hypot(p[0]-q[0],p[1]-q[1])>=gap));
const sq=(n:number,one='square')=>`${n} ${one}${n===1?'':'s'}`;
const move=(v:Pt)=>[v[0]?`${sq(Math.abs(v[0]))} ${v[0]>0?'right':'left'}`:'',v[1]?`${sq(Math.abs(v[1]))} ${v[1]>0?'up':'down'}`:''].filter(Boolean).join(' and ')||'at the same place';
const fits=(pts:Pt[],w:number,h:number)=>{const x=pts.map(p=>p[0]),y=pts.map(p=>p[1]);return Math.max(...x)-Math.min(...x)<=w&&Math.max(...y)-Math.min(...y)<=h;};

/** A square grid with named points, an optional line, and an optional north arrow. */
function grid(label:string,points:[string,Pt][],line:Pt[],north=false,cover:Pt[]=[]){
 const all=[...points.map(p=>p[1]),...cover],xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),x0=Math.min(...xs)-1,y0=Math.min(...ys)-1,x1=Math.max(...xs)+1,y1=Math.max(...ys)+1;
 const items:FigureItem[]=[];
 for(let x=x0;x<=x1;x++)items.push({k:'line',p:[[x,y0],[x,y1]],thin:true,dash:true});
 for(let y=y0;y<=y1;y++)items.push({k:'line',p:[[x0,y],[x1,y]],thin:true,dash:true});
 if(line.length)items.push({k:'line',p:line});
 for(const [t,p] of points)items.push({k:'dot',at:p},{k:'text',at:p,t,dx:10,dy:10});
 if(north)items.push({k:'line',p:[[x1+1,y1-1.5],[x1+1,y1]],arrow:true},{k:'text',at:[x1+1,y1+.5],t:'N'});
 return figure(label,items);
}

const squareCorner:Pattern['make']=m=>{
 const rectangle=m.variant(2)===1;
 const q=m.until(()=>{
  const u=m.r.pick([[2,1],[1,2],[3,1],[1,3],[3,2],[2,3],[2,-1],[1,-2],[3,-1],[1,-3],[3,0],[2,0]] as Pt[]),k=rectangle?2:1,side=m.r.pick([1,-1]);
  const A:Pt=[0,0],B=add(A,u),n:Pt=[-u[1]*side,u[0]*side],C=add(B,n,k);
  const short=add(B,n,rectangle?1:2),slant=add(C,u),swap:Pt=add(B,[n[1]||0,n[0]||0],k);
  return {u,A,B,C,n,k,wrong:m.r.shuffle([short,slant,swap,add(C,u,-1)]),other:add(B,n,-k)};
 },x=>{
  const good=(p:Pt)=>{const d=add(p,x.B,-1);return d[0]*x.u[0]+d[1]*x.u[1]===0&&Math.abs(Math.hypot(...d)-x.k*Math.hypot(...x.u))<1e-9;};
  const w=x.wrong.filter(p=>!good(p)).slice(0,3),all=[x.A,x.B,x.C,...w];return w.length===3&&apart(all)&&fits(all,9,9);
 });
 const wrong=q.wrong.filter(p=>{const d=add(p,q.B,-1);return !(d[0]*q.u[0]+d[1]*q.u[1]===0&&Math.abs(Math.hypot(...d)-q.k*Math.hypot(...q.u))<1e-9);}).slice(0,3);
 const letters=['P','Q','R','S'],pts=m.r.shuffle([q.C,...wrong]),list=pts.map((p,i)=>[letters[i],p] as [string,Pt]),ans=letters[pts.indexOf(q.C)];
 const d=add(q.C,q.B,-1),kind=rectangle?'rectangle':'square';
 return m.choose({ask:'Which point is C?',answer:ans,
  context:[rectangle?'AB is one side of a rectangle ABCD. BC is twice as long as AB.':'AB is one side of a square ABCD.'],
  picture:grid(`A square grid with a line from A to B, and four points P, Q, R and S. Counting from A: B is ${move(q.B)}. ${list.map(([t,p])=>`${t} is ${move(p)}`).join('; ')}.`,[['A',q.A],['B',q.B],...list],[q.A,q.B]),
  clue:`Each corner of a ${kind} is a right angle. ${rectangle?'BC must be at right angles to AB and twice as long.':'BC must be at right angles to AB and just as long.'}`,
  start:`From A to B is ${move(q.u)}. To turn a right angle, swap the two numbers of squares and choose the direction.`,
  steps:[['Find the move from A to B.',move(q.u)],[rectangle?'Turn it by a right angle and double each number of squares. This is the move from B to C.':'Turn it by a right angle. This is the move from B to C.',move(d)],['Make that move from B. The point you reach is C.',ans]],
  slips:wrong.map(p=>s(letters[pts.indexOf(p)],'the side is not at right angles or has the wrong length',rectangle?'Check two things at B: a right angle, and a side twice as long as AB.':'Check two things at B: a right angle, and a side as long as AB.'))},letters);
};

const doublingBack:Pattern['make']=m=>{
 if(m.variant(2)===0){
  const S=m.r.pick([2,3,4,5,8,12,16]),k=m.r.int(2,m.r.pick([3,4,5])),n=k+m.r.int(2,6),L=S*2**k;
  const thing=m.r.pick(['A bean plant','A creeper','A vine','A bamboo shoot']);
  const fit=L<=400?L:S*4,kk=L<=400?k:2;
  return m.ask({ask:`After how many days was it ${S} cm long?`,answer:n-kk,unit:'days',context:[`${thing} in a story doubles its length every day.`,`After ${n} days it is ${fit} cm long.`],
   clue:'Work backwards. One day earlier, the length was half as much.',start:`After ${n-1} days it was half of ${fit} cm long.`,
   steps:[...range(kk).map(i=>[`Go back to day ${n-i-1}.`,`${fit/2**i} ÷ 2 = ${fit/2**(i+1)} cm`] as [string,string]),['Count the days.',`${n} − ${kk} = ${n-kk}`]],
   slips:[s(kk,'counted the days gone back',`That is how many days you go back from day ${n}. Take it away from ${n}.`),s(n-fit/S,'took away how many times as long',`Halve one day at a time and count the halvings.`)]});
 }
 const n=m.r.int(8,30),k=m.r.int(1,4),part=['half','a quarter','1/8','1/16'][k-1],plant=m.r.pick(['water lilies','duckweed plants','water ferns']),place=m.r.pick(['pond','tank','pool of rainwater']);
 return m.ask({ask:`On which day did they cover ${part} of the ${place}?`,answer:n-k,context:[`The area covered by some ${plant} in a ${place} doubles every day.`,`On Day ${n} they cover the whole ${place}.`],
  clue:'Work backwards. One day earlier, they covered half as much.',start:`On Day ${n} the whole ${place} is covered. Think about the day before.`,
  steps:[['Halve the covered part for each day you go back.',range(k).map(i=>`Day ${n-i-1}: 1/${2**(i+1)}`).join(', ')],['Read the day.',`${n} − ${k} = ${n-k}`]],
  slips:[s(Math.round(n/2**k),'divided the number of days','The days are not shared out. Each day back halves the area.'),s(n-2**k,'took away too many days',`Count how many halvings give ${part}.`)]});
};

const DIRS:Record<string,Pt>={north:[0,1],south:[0,-1],east:[1,0],west:[-1,0]};
const gridWalk:Pattern['make']=m=>{
 const back=m.variant(2)===1,[who]=two(m.r),letters=['P','Q','R','S'];
 const q=m.until(()=>{
  const walk=range(m.r.int(3,4)).map(()=>[m.r.pick(Object.keys(DIRS)),m.r.int(1,3)] as [string,number]);
  const net=walk.reduce((p,[d,n])=>add(p,DIRS[d],n),[0,0] as Pt);
  const known:Pt=[0,0],target=add(known,net,back?-1:1);
  const first=walk.slice(0,-1).reduce((p,[d,n])=>add(p,DIRS[d],n),[0,0] as Pt);
  const wrongs=m.r.shuffle([add(known,net,back?1:-1),add(known,first,back?-1:1),add(target,[net[1],net[0]]),add(target,[m.r.pick([-2,2]),0]),add(target,[0,m.r.pick([-2,2])])] as Pt[]).slice(0,3);
  return {walk,net,known,target,wrongs};
 },x=>x.walk.every((w,i)=>!i||DIRS[w[0]][0]*DIRS[x.walk[i-1][0]][0]+DIRS[w[0]][1]*DIRS[x.walk[i-1][0]][1]===0)&&(x.net[0]!==0||x.net[1]!==0)&&apart([x.known,x.target,...x.wrongs])&&fits([x.known,x.target,...x.wrongs],10,9));
 const pts=m.r.shuffle([q.target,...q.wrongs]),list=pts.map((p,i)=>[letters[i],p] as [string,Pt]),ans=letters[pts.indexOf(q.target)];
 const said=q.walk.map(([d,n])=>`${sq(n,'step')} ${d}`),path=said.slice(0,-1).join(', ')+' and then '+said[said.length-1];
 const net=[q.net[1]?`${sq(Math.abs(q.net[1]),'step')} ${q.net[1]>0?'north':'south'}`:'',q.net[0]?`${sq(Math.abs(q.net[0]),'step')} ${q.net[0]>0?'east':'west'}`:''].filter(Boolean).join(' and ');
 const home=back?'E':'X';
 return m.choose({ask:back?`At which point did ${who} start?`:`At which point did ${who} stop?`,answer:ans,
  context:[`One step is the side of one small square. N shows north.`,back?`${who} walked ${path}. The walk ended at E.`:`${who} started at X and walked ${path}.`],
  picture:grid(`A square grid with north at the top. Points ${home}, P, Q, R and S are marked. Counting from ${home}: ${list.map(([t,p])=>`${t} is ${move(p)}`).join('; ')}.`,[[home,q.known],...list],[],true,q.walk.reduce((a,[d,n])=>[...a,add(a[a.length-1],DIRS[d],n)],[back?q.target:q.known])),
  clue:back?'Walk the path backwards. Turn every direction round.':'Put the north and south steps together, and the east and west steps together.',
  start:back?`Start at E. The last move was ${said[said.length-1]}, so first go the opposite way.`:`Start at X. Follow the first move: ${said[0]}.`,
  steps:[['Put the moves together.',`The walk goes ${net} in all.`],[back?'To find the start, go the opposite way from E.':'Make that move from X.',move(add(q.target,q.known,-1))],['Read the point.',ans]],
  slips:[s(letters[pts.findIndex(p=>p===q.wrongs[0])]??'P','a move was lost or turned the wrong way',back?'Go back from E with every direction turned round.':'Follow every move in order. North is up and east is right.')]},letters);
};

const climbSlip:Pattern['make']=m=>{
 if(m.variant(2)===0){
  const q=m.until(()=>{const a=m.r.int(3,6),b=m.r.int(1,a-1),H=m.r.int(10,30);return {a,b,H,n:Math.ceil((H-a)/(a-b))+1};},x=>x.n>=3&&x.n<=12&&x.a-x.b>=1&&Math.ceil(x.H/(x.a-x.b))!==x.n);
  const {a,b,H,n}=q,[what,up]=m.r.pick([['A frog is at the bottom of a well','jumps up'],['A snail is at the foot of a wall','climbs up'],['A toy robot is at the foot of a tall pole','climbs up']]);
  const tall=what.includes('well')?`The well is ${H} m deep.`:what.includes('wall')?`The wall is ${H} m high.`:`The pole is ${H} m high.`;
  return m.ask({ask:'On which day does it first reach the top?',answer:n,context:[`${what}. ${tall}`,`Each day it ${up} ${a} m. Each night it slides down ${b} m.`],
   clue:'On the last day it reaches the top before it can slide back.',start:`After one full day and night it is ${a} − ${b} m up. First keep ${a} m for the last day.`,
   steps:[['Find the gain for one day and one night.',`${a} − ${b} = ${a-b} m`],['Find the height needed before the last climb.',`${H} − ${a} = ${H-a} m`],['Find the full days and nights needed to get that high.',`${n-1} × ${a-b} = ${(n-1)*(a-b)} m, which is at least ${H-a} m`],['Add the last day.',`${n-1} + 1 = ${n}`]],
   slips:[s(Math.ceil(H/(a-b)),'forgot that the last climb is not followed by a slide','Check the days near the end. It can reach the top before night comes.'),s(Math.ceil(H/a),'forgot the slides',`It slides down ${b} m every night.`)]});
 }
 const q=m.until(()=>{const a=m.r.int(4,9),b=m.r.int(1,3),x=m.r.int(2,4),y=m.r.int(1,2),mins=m.r.int(2,6);return {a,b,t1:a*x,t2:b*y,mins};},v=>v.mins*60%(v.t1+v.t2)===0&&v.mins*60/(v.t1+v.t2)*(v.a-v.b)<=200);
 const {a,b,t1,t2,mins}=q,T=mins*60,c=t1+t2,n=T/c,[what,where]=m.r.pick([['A snail','tree trunk'],['A caterpillar','stick'],['A beetle','pipe']]);
 return m.ask({ask:`How high is it after ${mins} minutes?`,answer:n*(a-b),unit:'cm',context:[`${what} climbs a long ${where} from the bottom.`,`It climbs up ${a} cm in ${t1} seconds. Then it slips down ${b} cm in ${sq(t2,'second')}. It keeps doing this.`],
  clue:'Find the time and the height gained in one round of climbing and slipping.',start:`One round takes ${t1} + ${t2} seconds. Change ${mins} minutes to seconds.`,
  steps:[['Find the time for one round.',`${t1} + ${t2} = ${c} s`],['Find the number of rounds.',`${T} ÷ ${c} = ${n}`],['Find the height gained in one round.',`${a} − ${b} = ${a-b} cm`],['Multiply.',`${n} × ${a-b} = ${n*(a-b)} cm`]],
  slips:[s(n*a,'forgot the slips','It slips down after every climb.'),s(n,'counted the rounds','That is the number of rounds. Each round gains some height.')]});
};

/** Small triangles are named by 3 × their centre in triangle-grid units: x leaves remainder 1 when it points up. */
type Tri=[number,number];
const corners=([x,y]:Tri):Pt[]=>{const up=((x%3)+3)%3===1,i=(x-(up?1:2))/3,j=(y-(up?1:2))/3;return (up?[[i,j],[i+1,j],[i,j+1]]:[[i+1,j],[i+1,j+1],[i,j+1]]) as Pt[];};
const near=([x,y]:Tri):Tri[]=>((((x%3)+3)%3===1)?[[x+1,y+1],[x-2,y+1],[x+1,y-2]]:[[x-1,y-1],[x+2,y-1],[x-1,y+2]]);
function parallelograms(cells:Tri[]){
 let set=cells,total=0,pairs=0;
 for(let turn=0;turn<3;turn++){
  const has=new Set(set.map(String));
  for(const [x,y] of set)if(((x%3)+3)%3===1)for(let a=1;a<=4;a++)for(let b=1;b<=4;b++){
   if(range(a).every(i=>range(b).every(j=>has.has(String([x+3*i,y+3*j]))&&has.has(String([x+3*i+1,y+3*j+1]))))){total++;if(a*b===1)pairs++;}
  }
  set=set.map(([x,y])=>[-y,x+y] as Tri);
 }
 return {total,pairs};
}
const countShapes:Pattern['make']=m=>{
 const q=m.until(()=>{
  const size=m.r.int(5,9),cells:Tri[]=[[1,1]];
  while(cells.length<size){m.tick();const next=m.r.pick(near(m.r.pick(cells)));if(!cells.some(c=>String(c)===String(next)))cells.push(next);}
  return {cells,...parallelograms(cells)};
 },x=>{const pts=x.cells.flatMap(corners).map(([i,j])=>[i+j/2,j*.866] as Pt);return x.total>x.pairs&&x.total<=14&&fits(pts,4,2.7);});
 const flat=([i,j]:Pt):Pt=>[i+j/2,j*Math.sqrt(3)/2],ys=q.cells.map(c=>Math.floor(c[1]/3)),low=Math.min(...ys),left=Math.min(...q.cells.map(c=>Math.floor((2*c[0]+c[1])/3)));
 const rows=range(Math.max(...ys)-low+1).map(r=>{const row=q.cells.filter((_,i)=>ys[i]-low===r).map(c=>({at:Math.floor((2*c[0]+c[1])/3)-left+1,up:((c[0]%3)+3)%3===1})).sort((a,b)=>a.at-b.at);return `row ${r+1} from the bottom: ${row.map(c=>`${c.up?'up':'down'} at place ${c.at}`).join(', ')}`;});
 const big=q.total-q.pairs;
 return m.ask({ask:'How many parallelograms can you find in the figure?',answer:q.total,context:['The figure is made of equal equilateral triangles.','Count parallelograms of every size. A rhombus is a parallelogram too.'],
  picture:figure(`A figure of ${q.cells.length} small triangles joined side to side; ${rows.join('; ')}.`,q.cells.map(c=>({k:'poly' as const,p:corners(c).map(flat),fill:'a' as const}))),
  clue:'Count by size. Start with the parallelograms made of two triangles, then look for longer ones.',start:'Look at each line that two small triangles share. Then look for parallelograms made of even more triangles.',
  steps:[['Count the parallelograms made of 2 triangles, one for each shared side.',`${q.pairs}`],['Count the larger parallelograms, made of 4 or more triangles.',`${big}`],['Add.',`${q.pairs} + ${big} = ${q.total}`]],
  slips:[s(q.pairs,'counted only the small parallelograms','Also count the larger ones made of 4 or more triangles.'),s(big,'left out the small parallelograms','Two triangles side by side make a parallelogram too.')]});
};

const FACTS:Record<string,{yes:string[];no:string[]}>={
 rhombus:{yes:['All four sides are equal.','Opposite angles are equal.','There are two pairs of parallel sides.','Any two angles next to each other add up to 180°.'],no:['All four angles add up to 180°.','Only one pair of sides is parallel.','All four angles are right angles.','All four angles are equal.']},
 parallelogram:{yes:['Opposite sides are equal.','Opposite angles are equal.','There are two pairs of parallel sides.','Any two angles next to each other add up to 180°.'],no:['All four angles add up to 180°.','Only one pair of sides is parallel.','All four sides are equal.','All four angles are right angles.']},
 trapezium:{yes:['At least one pair of sides is parallel.','All four angles add up to 360°.','The two angles at the ends of a slanting side add up to 180°.'],no:['All four sides are equal.','Opposite angles are equal.','There are two pairs of parallel sides.','All four angles add up to 180°.','All four angles are right angles.']},
};
const properties:Pattern['make']=m=>{
 const kind=['rhombus','parallelogram','trapezium'][m.variant(3)],f=FACTS[kind];
 const yes=m.r.shuffle(f.yes).slice(0,2),no=m.r.shuffle(f.no).slice(0,2),all=m.r.shuffle([...yes,...no]),L=['A','B','C','D'];
 const name=(a:number,b:number)=>`${L[a]} and ${L[b]}`,[i,j]=all.flatMap((t,n)=>yes.includes(t)?[n]:[]),answer=name(i,j);
 const others=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]].map(([a,b])=>name(a,b)).filter(x=>x!==answer);
 return m.choose({ask:`Which two statements are true for every ${kind}?`,answer,context:all.map((t,n)=>`${L[n]}: ${t}`),
  clue:`Picture more than one ${kind}: a slanted one and a very different one. A statement must work for all of them.`,start:'Test statement A first. Draw a shape that could break it.',
  steps:[[`Statement ${L[i]} is always true.`,all[i]],[`Statement ${L[j]} is always true.`,all[j]],['So the two true statements are these.',answer]],
  slips:others.map(o=>s(o,'a statement that is not always true was chosen',`At least one of these does not work for every ${kind}. Test each one again.`))},m.r.shuffle(others).slice(0,3));
};

function isometric(l:number,w:number,h:number,label:string){
 const e1=polar([0,0],1,30),e2=polar([0,0],1,150),P=(a:number,b:number,c:number):Pt=>add(add(add([0,0],e1,a),e2,b),[0,1],c);
 const items:FigureItem[]=[{k:'poly',p:[P(0,0,h),P(l,0,h),P(l,w,h),P(0,w,h)],fill:'a'},{k:'poly',p:[P(0,0,0),P(l,0,0),P(l,0,h),P(0,0,h)],fill:'b'},{k:'poly',p:[P(0,0,0),P(0,w,0),P(0,w,h),P(0,0,h)],fill:'c'}];
 for(let i=1;i<l;i++)items.push({k:'line',p:[P(i,0,h),P(i,w,h)],thin:true},{k:'line',p:[P(i,0,0),P(i,0,h)],thin:true});
 for(let j=1;j<w;j++)items.push({k:'line',p:[P(0,j,h),P(l,j,h)],thin:true},{k:'line',p:[P(0,j,0),P(0,j,h)],thin:true});
 for(let k=1;k<h;k++)items.push({k:'line',p:[P(0,0,k),P(l,0,k)],thin:true},{k:'line',p:[P(0,0,k),P(0,w,k)],thin:true});
 return figure(label,items);
}
const cutCube:Pattern['make']=m=>{
 const cube=m.variant(2)===0,ask=m.r.pick([0,1,2,0,1,2,9]),n=m.r.int(3,6);
 const [l,w,h]=cube?[n,n,n]:m.until(()=>[m.r.int(3,7),m.r.int(3,6),m.r.int(3,5)],x=>new Set(x).size>1);
 const a=l-2,b=w-2,c=h-2,none=a*b*c,one=2*(a*b+b*c+a*c),two_=4*(a+b+c),total=l*w*h;
 const answer=ask===0?none:ask===1?one:ask===2?two_:total-none;
 const what=ask===0?'no painted faces':ask===1?'exactly 1 painted face':ask===2?'exactly 2 painted faces':'at least 1 painted face';
 const solid=cube?`A cube of edge ${l} cm`:`A cuboid ${l} cm by ${w} cm by ${h} cm`;
 const steps:[string,string][]=ask===0?[['The cubes with no paint are inside. Take 2 cm off each edge.',`${a} cm, ${b} cm, ${c} cm`],['Count the inside cubes.',`${a} × ${b} × ${c} = ${none}`]]
  :ask===1?[['Cubes with 1 painted face are in the middle of each face.',`${a} × ${b}, ${b} × ${c} and ${a} × ${c}`],['There are two faces of each size.',`2 × (${a*b} + ${b*c} + ${a*c}) = ${one}`]]
  :ask===2?[['Cubes with 2 painted faces are along the edges, but not at the corners.',`${a}, ${b} and ${c} cubes on each kind of edge`],['There are 4 edges of each kind.',`4 × (${a} + ${b} + ${c}) = ${two_}`]]
  :[['Count all the small cubes.',`${l} × ${w} × ${h} = ${total}`],['Count the inside cubes with no paint.',`${a} × ${b} × ${c} = ${none}`],['Take them away.',`${total} − ${none} = ${total-none}`]];
 return m.ask({ask:`How many of the small cubes have ${what}?`,answer,context:[`${solid} is painted on all its faces. Then it is cut into 1-cm cubes.`],
  picture:isometric(l,w,h,`${solid}, drawn with lines that cut every face into squares of side 1 cm.`),
  clue:'Think about where a small cube sits: a corner, an edge, the middle of a face, or right inside.',start:ask===9?`First find the number of small cubes: ${l} × ${w} × ${h}.`:'Find the places on the solid where such a cube can be. Leave out the cubes at the ends of each row.',
  steps,slips:[s(total,'counted all the small cubes','Only some of the small cubes are asked for.'),s(ask===0?total-none:ask===1?a*b+b*c+a*c:ask===2?a+b+c:none,'counted only part of them','Check which cubes are asked for, and count the places all round the solid.')]});
};

const twoPatterns:Pattern['make']=m=>{
 const v=m.variant(3);
 const q=m.until(()=>{
  const grow=v===2,a0=m.r.int(20,110),b0=m.r.int(60,190),d=m.r.int(3,12),e=m.r.int(3,12)*m.r.pick([-1,-1,1]),g=m.r.int(2,8),len=grow?9:8;
  const terms=range(len).map(i=>{const k=Math.floor(i/2);return i%2===0?(grow?a0+g*k*(k+1)/2:a0+d*k):b0+e*k;});
  const hide=v===0?len-1:v===1?m.r.int(3,6):8;return {a0,b0,d,e,g,terms,hide,grow};
 },x=>x.terms.every(t=>t>0)&&x.d!==x.e&&Math.abs(x.a0-x.b0)>10);
 const {terms,hide,grow}=q,ans=terms[hide],mine=terms.filter((_,i)=>i%2===hide%2),at=Math.floor(hide/2);
 const shown=mine.map((t,i)=>i===at?'?':String(t)).join(', '),gaps=mine.slice(1).map((t,i)=>t-mine[i]);
 const known=grow?gaps.slice(0,3).join(', '):String(Math.abs(gaps[0])),way=gaps[0]>0?'more':'less';
 return m.ask({ask:'What number is missing?',answer:ans,context:['Two number patterns take turns in this list.'],show:terms.map((t,i)=>i===hide?'?':t).join(', '),
  clue:'Read every second number. Each of the two patterns has its own rule.',start:`The missing number belongs with ${mine.filter((_,i)=>i!==at).slice(0,3).join(', ')}. See how these change.`,
  steps:[['Take every second number, the ones in the same pattern as the missing number.',shown],grow?['Find how the jumps grow.',`The jumps are ${known}, so the next jump is ${gaps[3]}.`]:['Find the rule.',`Each number is ${known} ${way} than the one before.`],
   grow?['Add the next jump.',`${mine[at-1]} + ${gaps[3]} = ${ans}`]:['Use the rule.',at===0?`${mine[1]} − ${gaps[0]} = ${ans}`:`${mine[at-1]} ${gaps[0]>0?'+':'−'} ${known} = ${ans}`]],
  slips:[s(terms[hide-2]!==undefined?terms[hide-2]:ans+1,'repeated the earlier number','The pattern keeps changing. Apply the rule once more.'),s(grow?mine[at-1]+gaps[2]:terms[hide-1]+gaps[0],grow?'used the last jump again':'used the rule on the number just before',grow?'The jumps get bigger each time.':'The number just before belongs to the other pattern.')]});
};

const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const weekly:Pattern['make']=m=>{
 const money=m.variant(2)===0,who=m.r.pick(NAMES),start=m.r.pick([0,0,0,2,5]);
 const q=m.until(()=>{
  const a=money?m.r.int(6,20)*10:m.r.int(5,15),b=money?m.r.int(3,8)*50:m.r.int(16,30),target=money?m.r.int(20,90)*100:m.r.int(150,600);
  let total=0,n=0;while(total<target&&n<200){total+=(start+n)%7<5?a:b;n++;}
  return {a,b,target,n};
 },x=>x.a!==x.b&&x.n>9&&x.n<=60&&x.n%7!==0);
 const {a,b,target,n}=q,week=5*a+2*b,w=Math.floor((n-1)/7),rest=target-w*week,show=(x:number)=>money?`$${(x/100).toFixed(2)}`:`${x} pages`;
 const running:string[]=[];let t=0;for(let i=0;i<n-7*w;i++){t+=(start+i)%7<5?a:b;running.push(`${DAYS[(start+i)%7]}: ${show(t)}`);}
 return m.ask({ask:money?`What is the least number of days ${who} needs to save at least ${show(target)}?`:`What is the least number of days ${who} needs to finish the book?`,answer:n,unit:'days',
  context:[money?`${who} saves ${show(a)} each day from Monday to Friday, and ${show(b)} each day on Saturday and Sunday.`:`${who} reads ${a} pages each day from Monday to Friday, and ${b} pages each day on Saturday and Sunday.`,money?`${who} starts on a ${DAYS[start]}.`:`The book has ${target} pages. ${who} starts on a ${DAYS[start]}.`],
  clue:'Find the total for one full week first. Then add the last days one at a time.',start:`One week has 5 days of ${show(a)} and 2 days of ${show(b)}.`,
  steps:[['Find the total for one week.',`5 × ${show(a)} + 2 × ${show(b)} = ${show(week)}`],['Use as many full weeks as you can without reaching the total.',`${w} × ${show(week)} = ${show(w*week)}`],[`Find what is still needed: ${show(rest)}. Add day by day from a ${DAYS[start]}.`,running.join(', ')],['Count the days.',`${w} × 7 + ${n-7*w} = ${n}`]],
  slips:[s(Math.ceil(target/a),'used the weekday amount for every day','Saturdays and Sundays have a different amount.'),s((w+1)*7,'counted only full weeks','You may reach the total in the middle of a week.')]});
};

const PATTERNS:Pattern[]=[
 {id:'p5-grid-square-corner',family:'read:p5-015',from:[48228,59814],title:'Complete a square or rectangle on a grid',objective:'Use right angles and equal sides to find a missing corner of a square or rectangle on a grid.',skillIds:['P5.S.SHAPE.02','P4.S.SHAPE.01'],make:squareCorner},
 {id:'p5-doubling-backwards',family:'read:p5-016',from:[110354,101932],title:'Work back through doubling growth',objective:'Halve one step at a time to find when a doubling amount was smaller.',skillIds:['P4.S.WN.05'],make:doublingBack},
 {id:'p5-grid-walk',family:'read:p5-022',from:[42009,106774],title:'Follow or reverse a walk on a grid',objective:'Follow moves north, south, east and west on a grid, or undo them to find the start.',skillIds:['P3.S.LINES.02'],make:gridWalk},
 {id:'p5-climb-and-slip',family:'read:p5-026',from:[106822,106837],title:'Climbing up and slipping back',objective:'Find the gain in one round of climbing and slipping, and take care with the last climb.',skillIds:['P5.S.WN.03'],make:climbSlip},
 {id:'p5-count-parallelograms',family:'read:p5-042',from:[94244],title:'Count the parallelograms in a figure',objective:'Count parallelograms of every size in a figure made of equilateral triangles.',skillIds:['P5.S.SHAPE.02'],make:countShapes},
 {id:'p5-quadrilateral-statements',family:'read:p5-044',from:[44826],title:'True statements about a quadrilateral',objective:'Decide which properties are true for every rhombus, parallelogram or trapezium.',skillIds:['P5.S.SHAPE.02'],make:properties},
 {id:'p5-cut-painted-cube',family:'read:p5-045',from:[106530],title:'A painted solid cut into small cubes',objective:'Work out how many small cubes have a given number of painted faces.',skillIds:['P5.S.VOL.01','P5.S.VOL.03'],make:cutCube},
 {id:'p5-interleaved-patterns',family:'read:p5-052',from:[104793],title:'Two number patterns that take turns',objective:'Separate two number patterns written in turns and find a missing number.',skillIds:['P4.S.WN.05'],make:twoPatterns},
 {id:'p5-weekly-cycle-target',family:'read:p5-053',from:[112669],title:'Days to reach a total with weekday and weekend amounts',objective:'Use weekly totals and then single days to find when a total is first reached.',skillIds:['P5.S.WN.03'],make:weekly},
];
export default define(5,PATTERNS);
