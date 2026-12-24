import {define,type Pattern} from './define';
import {figure,polar,table,type FigureItem,type Pt} from './figure';
import {gcd,lcm,two,type Slip,type Step} from '../core/kit';

/** Primary 5 figures and patterns: grids, parallelograms, isometric drawings, cubes, and number and shape patterns. */
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const add=(a:Pt,b:Pt,k=1):Pt=>[a[0]+k*b[0],a[1]+k*b[1]];
const same=(a:Pt,b:Pt)=>a[0]===b[0]&&a[1]===b[1];
const cross=(a:Pt,b:Pt)=>a[0]*b[1]-a[1]*b[0];
const dotp=(a:Pt,b:Pt)=>a[0]*b[0]+a[1]*b[1];
const apart=(pts:Pt[],gap=1.4)=>pts.every((p,i)=>pts.every((q,j)=>i===j||Math.hypot(p[0]-q[0],p[1]-q[1])>=gap));
const sq=(n:number)=>`${n} square${n===1?'':'s'}`;
const go=(x:number,y:number)=>x===0&&y===0?'nowhere':[x?`${sq(Math.abs(x))} ${x>0?'right':'left'}`:'',y?`${sq(Math.abs(y))} ${y>0?'up':'down'}`:''].filter(Boolean).join(' and ');
const where=(list:[string,Pt][],ref:Pt)=>list.map(([t,p])=>`${t} is ${go(p[0]-ref[0],p[1]-ref[1])==='nowhere'?'at the same place':go(p[0]-ref[0],p[1]-ref[1])}`).join('; ');
const range=(n:number)=>Array.from({length:n},(_,i)=>i);

/** A square grid with named points and a line joining the first few of them. */
function grid(label:string,given:[string,Pt][],lines:string,choices:[string,Pt][]){
 const all=[...given,...choices].map(x=>x[1]),x0=Math.min(...all.map(p=>p[0]))-1,y0=Math.min(...all.map(p=>p[1]))-1,x1=Math.max(...all.map(p=>p[0]))+1,y1=Math.max(...all.map(p=>p[1]))+1;
 const items:FigureItem[]=[];
 for(let x=x0;x<=x1;x++)items.push({k:'line',p:[[x,y0],[x,y1]],thin:true,dash:true});
 for(let y=y0;y<=y1;y++)items.push({k:'line',p:[[x0,y],[x1,y]],thin:true,dash:true});
 const at=Object.fromEntries(given);
 items.push({k:'line',p:[...lines].map(n=>at[n])});
 for(const [t,p] of [...given,...choices])items.push({k:'dot',at:p},{k:'text',at:p,t,dx:10,dy:10});
 return figure(label,items);
}

/** A row of unit squares for a stack of cubes seen from the front. */
const squares=(cells:Pt[],dx:number):FigureItem[]=>cells.map(([x,y])=>({k:'poly' as const,p:[[x+dx,y],[x+dx+1,y],[x+dx+1,y+1],[x+dx,y+1]] as Pt[],fill:'a' as const}));
const stairs=(n:number):Pt[]=>range(n).flatMap(i=>range(n-i).map(j=>[i,j] as Pt));
const block=(w:number,h:number):Pt[]=>range(w).flatMap(i=>range(h).map(j=>[i,j] as Pt));

/** Isometric picture of a cuboid with grid lines on its three visible faces. */
function isometric(l:number,w:number,h:number,label:string){
 const e1=polar([0,0],1,30),e2=polar([0,0],1,150),up:Pt=[0,1],O:Pt=[0,0];
 const P=(a:number,b:number,c:number):Pt=>add(add(add(O,e1,a),e2,b),up,c);
 const items:FigureItem[]=[
  {k:'poly',p:[P(0,0,h),P(l,0,h),P(l,w,h),P(0,w,h)],fill:'a'},
  {k:'poly',p:[P(0,0,0),P(l,0,0),P(l,0,h),P(0,0,h)],fill:'b'},
  {k:'poly',p:[P(0,0,0),P(0,w,0),P(0,w,h),P(0,0,h)],fill:'c'}];
 for(let i=1;i<l;i++)items.push({k:'line',p:[P(i,0,h),P(i,w,h)],thin:true},{k:'line',p:[P(i,0,0),P(i,0,h)],thin:true});
 for(let j=1;j<w;j++)items.push({k:'line',p:[P(0,j,h),P(l,j,h)],thin:true},{k:'line',p:[P(0,j,0),P(0,j,h)],thin:true});
 for(let k=1;k<h;k++)items.push({k:'line',p:[P(0,0,k),P(l,0,k)],thin:true},{k:'line',p:[P(0,0,k),P(0,w,k)],thin:true});
 return figure(label,items);
}

const PATTERNS:Pattern[]=[
 {id:'p5-fourth-corner',family:'geometry-shapes:F019',from:[99798,2091],title:'Find the fourth corner of a parallelogram or rhombus',objective:'Use the fact that opposite sides are parallel and equal to find the missing corner of a parallelogram or rhombus on a grid.',skillIds:['P5.S.SHAPE.02','P4.S.SHAPE.01'],
  make:m=>{
   const rh=m.variant(2)===1;
   const q=m.until(()=>{
    let u:Pt,w:Pt;
    if(rh){const a=m.r.int(1,3),b=m.r.int(1,3);u=m.r.pick([[a,b],[-a,b],[a,-b],[-a,-b]] as Pt[]);w=m.r.pick([[b,a],[-b,a],[b,-a],[-b,-a]] as Pt[]);}
    else{u=[m.r.int(-4,4),m.r.int(-3,3)];w=[m.r.int(-4,4),m.r.int(-3,3)];}
    const A:Pt=[0,0],B=add(A,u),C=add(B,w),D=add(A,w);
    return {u,w,A,B,C,D,wrong:[add(A,w,-1),add(add(B,u),w),add(B,w,-1)] as Pt[]};
   },x=>{
    const [u,w]=[x.u,x.w],ok=cross(u,w)!==0&&dotp(u,w)!==0&&(rh||Math.hypot(...u)!==Math.hypot(...w))&&!(u[0]===0&&u[1]===0)&&!(w[0]===0&&w[1]===0);
    const all=[x.A,x.B,x.C,x.D,...x.wrong],xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
    return ok&&apart(all)&&Math.max(...xs)-Math.min(...xs)<=11&&Math.max(...ys)-Math.min(...ys)<=9;
   });
   const letters=['P','Q','R','S'],pts=m.r.shuffle([q.D,...q.wrong]),list=pts.map((p,i)=>[letters[i],p] as [string,Pt]),ans=letters[pts.findIndex(p=>same(p,q.D))];
   const kind=rh?'rhombus':'parallelogram',wl=letters[pts.findIndex(p=>same(p,q.wrong[0]))],wk=letters[pts.findIndex(p=>same(p,q.wrong[1]))];
   return m.choose({ask:'Which point is D?',answer:ans,context:[`AB and BC are two sides of a ${kind} ABCD.`],
    picture:grid(`A square grid with points A, B and C joined by lines AB and BC, and four points P, Q, R and S. ${where([['B',q.B],['C',q.C],...list],q.A)}, counting from A.`,[['A',q.A],['B',q.B],['C',q.C]],'ABC',list),
    clue:rh?'The opposite sides of a rhombus are parallel, and a parallelogram has the same property. AD must run the same way as BC.':'The opposite sides of a parallelogram are parallel and equal. AD must run the same way as BC and be as long.',
    start:`Going from B to C is ${go(q.w[0],q.w[1])}. Start at A and make the same move.`,
    steps:[['Find the move from B to C.',go(q.w[0],q.w[1])],['AD is parallel and equal to BC, so make the same move from A.',go(q.w[0],q.w[1])],['The point you reach is D.',ans]],
    slips:[s(wl,'the move from B to C was made backwards','Going from A to D must be the same way as B to C, not the opposite way.'),s(wk,'the move from B to C was made from B instead of from A','Start from A, not from B, because D is joined to A.')]},letters);
  }},
 {id:'p5-line-through-point',family:'geometry-shapes:F002',from:[49333],title:'Point on a parallel or perpendicular line through a point',objective:'Use the run and rise of a line on a grid to find the points on the parallel or perpendicular line through another point.',skillIds:['P3.S.LINES.02','P5.S.SHAPE.02'],
  make:m=>{
   const perp=m.variant(2)===1;
   const q=m.until(()=>{
    const u=m.r.pick([[2,1],[3,1],[1,2],[3,2],[2,3],[1,1],[2,-1],[3,-1],[1,-2],[1,-1],[3,0],[0,3]] as Pt[]),A:Pt=[0,0],B=add(A,u),Z:Pt=[m.r.int(-1,3),m.r.pick([-3,-2,2,3])],d:Pt=perp?[-u[1],u[0]]:u,k=m.r.pick([-1,1]);
    const pool:Pt[]=[u,[-u[1],u[0]],[u[0],-u[1]],[u[0]+1,u[1]],[u[0],u[1]+1],[u[0]-1,u[1]],[u[0],u[1]-1],[-u[1]-1,u[0]]];
    const bad=pool.filter(v=>cross(v,d)!==0&&(v[0]!==0||v[1]!==0));
    const wrongs=m.r.shuffle(bad).slice(0,3).map(v=>add(Z,v,m.r.pick([-1,1,2])));
    return {u,A,B,Z,d,k,right:add(Z,d,k),wrongs};
   },x=>{
    const onLineA=cross(x.u,x.Z)!==0&&x.wrongs.length===3,all=[x.A,x.B,x.Z,x.right,...x.wrongs],xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
    const dirs=x.wrongs.every(p=>cross(add(p,x.Z,-1),x.d)!==0);
    return onLineA&&dirs&&apart(all)&&Math.max(...xs)-Math.min(...xs)<=9&&Math.max(...ys)-Math.min(...ys)<=9;
   });
   const letters=['P','Q','R','S'],pts=m.r.shuffle([q.right,...q.wrongs]),list=pts.map((p,i)=>[letters[i],p] as [string,Pt]),ans=letters[pts.findIndex(p=>same(p,q.right))];
   const kind=perp?'perpendicular to':'parallel to',run=q.u[0],rise=q.u[1],way=go(run,rise);
   const flipped=letters[pts.findIndex(p=>same(p,q.wrongs[0]))];
   return m.choose({ask:`A straight line is drawn through Z. It is ${kind} AB. Which point is on this line?`,answer:ans,
    picture:grid(`A square grid with line AB, a point Z, and four points P, Q, R and S. ${where([['B',q.B],['Z',q.Z],...list],q.A)}, counting from A.`,[['A',q.A],['B',q.B],['Z',q.Z]],'AB',list),
    clue:perp?'A line perpendicular to AB turns a quarter turn: swap the run and the rise, and change one direction.':'A parallel line has the same run and rise as AB, so it goes the same way.',
    start:`Going from A to B is ${way}.`,
    steps:perp?[['Find the run and rise from A to B.',way],['A perpendicular line swaps them and turns one of the directions around. Starting at Z, move that way.',go(-rise,run)],['Find the point on that line.',ans]]:[['Find the run and rise from A to B.',way],['A parallel line has the same run and rise. Starting at Z, move that way, or the opposite way.',way],['Find the point on that line.',ans]],
    slips:flipped&&flipped!==ans?[s(flipped,'a point off the line was chosen','That point is not on the line through Z. Check the run and the rise again.')]:[]},letters);
  }},
 {id:'p5-isometric-cuboid',family:'geometry-shapes:F009',from:[11726,51993],title:'Read a cuboid on an isometric grid',objective:'Count the cubes along the three edges of a cuboid drawn on an isometric grid to find how many cubes it holds.',skillIds:['P5.S.VOL.02','P5.S.VOL.03'],
  make:m=>{
   const v=m.variant(3);
   const [l,w,h]=m.until(()=>[m.r.int(2,5),m.r.int(2,4),m.r.int(2,4)],d=>v<2?true:new Set(d).size>=2&&Math.max(...d)<=5);
   const pic=isometric(l,w,h,`An isometric drawing of a cuboid made of 1 cm cubes. It is ${l} cubes long, ${w} cubes wide and ${h} cubes high. Grid lines mark each cube on the three visible faces.`);
   const dims=`${l} × ${w} × ${h}`;
   if(v===0)return m.ask({ask:'Find the volume of the cuboid.',answer:l*w*h,unit:'cm³',context:['The cuboid is made of 1 cm cubes. Each small shape on the drawing is one face of a cube.'],picture:pic,
    clue:'Count the cubes along each of the three edges, then multiply.',start:`The edges have ${l}, ${w} and ${h} cubes.`,
    steps:[['Count the cubes along the length, the width and the height.',`${l}, ${w} and ${h}`],['Multiply them to find the volume.',`${dims} = ${l*w*h} cm³`]],
    slips:[s(l*w,'only the bottom layer was counted','That is the cubes in one layer. Multiply by the number of layers, the height.'),s(l+w+h,'the three edges were added','Multiply the edges, because the cubes fill layer after layer.')]});
   if(v===1)return m.ask({ask:'How many cubes are in the bottom layer?',answer:l*w,context:['The cuboid is made of 1 cm cubes. Each small shape on the drawing is one face of a cube.'],picture:pic,
    clue:'The bottom layer has the same number of cubes as the top face shows squares.',start:`The top face is ${l} cubes long and ${w} cubes wide.`,
    steps:[['Count the cubes along the length and along the width of the top face.',`${l} and ${w}`],['Multiply to find the cubes in one layer.',`${l} × ${w} = ${l*w}`]],
    slips:[s(l*w*h,'all the cubes were counted','That is all the cubes. The bottom layer is only one of the layers.')]});
   const n=Math.max(l,w,h);
   return m.ask({ask:'How many more cubes must be added to make the cuboid into a bigger cube?',answer:n*n*n-l*w*h,context:['The cuboid is made of 1 cm cubes. The bigger cube must have the same edge as the longest edge of the cuboid.'],picture:pic,
    clue:'Find the cubes in the big cube and take away the cubes already there.',start:`The longest edge is ${n} cubes, so the big cube is ${n} cubes long, wide and high.`,
    steps:[['Find the cubes in the cuboid.',`${dims} = ${l*w*h}`],['Find the cubes in the big cube.',`${n} × ${n} × ${n} = ${n*n*n}`],['Take away the cubes already there.',`${n*n*n} − ${l*w*h} = ${n*n*n-l*w*h}`]],
    slips:[s(n*n*n,'the cubes in the big cube were given','Take away the cubes that are already in the cuboid.'),s(l*w*h,'the cubes in the cuboid were given','That is how many there are now. Find how many more are needed.')]});
  }},
 {id:'p5-doubling-claims',family:'patterns:F008',from:[57503],title:'True, false or impossible to tell: growing amounts',objective:'Find terms and totals of an amount that is multiplied each day, then decide whether a statement is true, false or impossible to tell.',skillIds:['P4.S.WN.05','P3.S.MEASURE.02'],
  make:m=>{
   const v=m.variant(3),[who]=two(m.r),k=m.r.pick([2,3]),st=k===2?m.r.pick([125,250,500]):m.r.pick([100,200,300]);
   const n=v===1?m.r.int(4,5):m.r.int(4,5),termM=st*k**(n-1),totalM=st*(k**n-1)/(k-1),km=(x:number)=>`${x/1000} km`;
   const first=st>=1000?km(st):`${st} m`,fac=k===2?'twice':'3 times',truth=m.r.pick([true,false]);
   const base=`${who} ran ${first} on Day 1. On each day after that, ${who} ran ${fac} as far as on the day before.`;
   const choices=['True','False','Impossible to tell'];
   let claim='',ans='True',steps:Step[]=[],start='';
   const terms=range(n).map(i=>st*k**i);
   if(v===0){
    const val=truth?termM:m.r.pick([termM/k,termM*k]);ans=truth?'True':'False';claim=`${who} ran ${km(val)} on Day ${n}.`;
    steps=[['Multiply by the same number each day.',terms.slice(0,n).map(x=>`${x} m`).join(', ')],[`Day ${n} is ${termM} m. Change to kilometres.`,`${termM} ÷ 1000 = ${termM/1000} km`],[`The statement says ${km(val)}.`,ans]];
    start=`Day 2 is ${st*k} m. Keep going ${fac} as far each day until Day ${n}.`;
   }else if(v===1){
    const val=truth?totalM:m.r.pick([totalM-termM,totalM+termM*k]);ans=truth?'True':'False';claim=`${who} ran a total of ${km(val)} on the first ${n} days.`;
    steps=[['Find the distance for each day.',terms.map(x=>`${x} m`).join(', ')],['Add them up.',`${terms.join(' + ')} = ${totalM} m`],['Change to kilometres.',`${totalM} ÷ 1000 = ${totalM/1000} km`],[`The statement says ${km(val)}.`,ans]];
    start=`List the distances for Day 1 to Day ${n}. Then add them.`;
   }else{
    ans='Impossible to tell';claim=m.r.pick([`${who} ran faster on Day 3 than on Day 2.`,`${who} spent more minutes running on Day 3 than on Day 2.`]);
    steps=[['The information only tells the distance run each day.'],['It does not tell the time taken or the speed, so we cannot compare them.',ans]];
    start=`Look at what the question tells you: only the distances. Does it tell how long ${who} ran or how fast?`;
   }
   return m.choose({ask:'Is the statement below true, false or impossible to tell?',answer:ans,context:[base],show:claim,clue:'Work out each day by multiplying the day before. Then compare with the statement, and watch the units.',start,steps,
    slips:[s('True','the statement was taken as correct',v===2?'Look at what the question tells you and what the statement is about. Are they the same thing?':'Work it out for yourself and compare. Check the units, metres or kilometres.'),s('False','the statement was marked wrong',v===2?'Look at what the question tells you and what the statement is about. Are they the same thing?':'Work out the distance carefully and compare it with the statement.'),s('Impossible to tell','it was thought there was not enough information','The distances run each day are given, so you can work it out.')]},choices);
  }},
 {id:'p5-parallelogram-from-angles',family:'geometry-shapes:F010',from:[18281],title:'Is it a parallelogram? Test it with angles',objective:'Use angle facts about parallel lines to decide whether a four-sided figure is a parallelogram.',skillIds:['P5.S.SHAPE.02','P5.S.SHAPE.03'],
  make:m=>{
   const co=m.variant(2)===0,yes=m.r.pick([true,false]);
   const q=m.until(()=>{const a=m.r.int(50,80),b0=co?180-a:a,b=yes?b0:b0+m.r.pick([-12,-9,9,12]);return {a,b,b0};},x=>x.b>=30&&x.b<=150);
   const {a,b}=q,P:Pt=[0,0],W=6,U:Pt=[W,0],l=3.5,Q=polar(P,l,a),h=Q[1],dirU=co?180-b:b,t=h/Math.sin(dirU*Math.PI/180),R=add(U,polar([0,0],t,dirU)),S:Pt=[W+2,0];
   const ok=R[0]-Q[0]>.8;if(!ok)throw Error('shape');
   const items:FigureItem[]=[{k:'poly',p:[P,Q,R,U],fill:'a'},{k:'line',p:[U,S]},{k:'parallel',a:Q,b:R,n:1},
    {k:'angle',at:P,a:Q,b:U,t:`${a}°`},co?{k:'angle',at:U,a:R,b:P,t:`${b}°`}:{k:'angle',at:U,a:R,b:S,t:`${b}°`},
    ...([['P',P,-10,-10],['Q',Q,-10,8],['R',R,10,8],['U',U,0,-12],['S',S,6,-10]] as [string,Pt,number,number][]).map(([t,p,dx,dy])=>({k:'text' as const,at:p,t,dx,dy}))];
   const second=co?`∠PUR = ${b}°.`:`∠RUS = ${b}°.`;
   const know=co?'QR is parallel to PU.':'QR is parallel to PU. PUS is a straight line.';
   const ans=yes?'Yes':'No';
   return m.choose({ask:'Is PQRU a parallelogram?',answer:ans,context:[know,`∠QPU = ${a}°.`,second],
    picture:figure(`Quadrilateral PQRU with QR parallel to PU${co?'':', and the line PU extended to S'}. ∠QPU = ${a}° and ${co?`∠PUR = ${b}°`:`∠RUS = ${b}°`}.`,items,'Not drawn to scale.'),
    clue:co?'A parallelogram has both pairs of opposite sides parallel. QR ∥ PU is known. Are PQ and UR parallel? Between parallel lines, two angles on the same side add up to 180°.':'A parallelogram has both pairs of opposite sides parallel. QR ∥ PU is known. Are PQ and UR parallel? Parallel lines make equal corresponding angles.',
    start:co?`Add ∠QPU and ∠PUR: ${a}° + ${b}°.`:`Compare ∠QPU = ${a}° with ∠RUS = ${b}°. They are corresponding angles for PQ and UR.`,
    steps:co?[['Add the two angles between PQ and UR on the same side of PU.',`${a}° + ${b}° = ${a+b}°`],[a+b===180?'They add up to 180°, so PQ is parallel to UR. Both pairs of opposite sides are parallel.':'They do not add up to 180°, so PQ is not parallel to UR.',ans]]:
     [['Compare the corresponding angles at P and at U.',`${a}° and ${b}°`],[a===b?'They are equal, so PQ is parallel to UR. Both pairs of opposite sides are parallel.':'They are not equal, so PQ is not parallel to UR.',ans]],
    slips:[s(yes?'No':'Yes',yes?'the angle sum was not checked against 180°':'only QR ∥ PU was used','A trapezium has one pair of parallel sides. A parallelogram needs the other pair, PQ and UR, to be parallel as well.')]},['Yes','No']);
  }},
 {id:'p5-identify-rhombus',family:'geometry-shapes:F017',from:[86026],title:'Pick out the rhombus',objective:'Use the idea that a rhombus has four equal sides to tell it from other quadrilaterals.',skillIds:['P5.S.SHAPE.02','P4.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){
    const side=m.r.int(3,9),[p,r]=m.r.shuffle([2,3,4,5,6,7,8,10,12]).filter(x=>x!==side).slice(0,2),[k1,k2]=m.r.shuffle([2,3,4,5,6,7,8]).filter(x=>x!==side&&x!==p&&x!==r).slice(0,2);
    const right=`Sides ${[side,side,side,side].map(x=>`${x} cm`).join(', ')}; no right angles`;
    const rect=`Sides ${p} cm, ${r} cm, ${p} cm, ${r} cm; four right angles`;
    const kite=`Sides ${k1} cm, ${k1} cm, ${k2} cm, ${k2} cm, in this order around the shape`;
    const para=`Sides ${r} cm, ${k1} cm, ${r} cm, ${k1} cm; two pairs of parallel sides`;
    return m.choose({ask:'Which quadrilateral is a rhombus?',answer:right,context:['The sides of each quadrilateral are listed in order around its edge.'],
     clue:'A rhombus has four sides of the same length and its angles are not all right angles.',start:'Look at the four side lengths of each shape.',
     steps:[['Look for the shape whose four sides are all the same length.',right],['The other shapes have sides that are not all equal.']],
     slips:[s(rect,'a rectangle was chosen','A rectangle has two different lengths of side. A rhombus has all four sides equal.'),s(kite,'a kite was chosen','A kite has two pairs of equal sides, but they are not all equal.'),s(para,'a parallelogram was chosen','Its opposite sides are equal, but all four sides are not the same length.')]},[rect,kite,para]);
   }
   const ans='All four sides are equal in length.';
   return m.choose({ask:'Which of these is true of every rhombus?',answer:ans,clue:'A rhombus is a parallelogram whose four sides are all equal.',start:'Think of a rhombus as a pushed-over square. Which of its properties stay the same?',
    steps:[['A rhombus is a quadrilateral with four equal sides.',ans],['It does not need right angles, its diagonals are not equal, and it has two pairs of parallel sides.']],
    slips:[s('All four angles are right angles.','a square property was used','Only a square has four right angles. A rhombus can be pushed over.'),s('Only one pair of opposite sides is parallel.','a trapezium was described','A rhombus has two pairs of parallel sides.')]},['All four angles are right angles.','Only one pair of opposite sides is parallel.','The two diagonals are equal in length.']);
  }},
 {id:'p5-exposed-faces',family:'geometry-shapes:F008',from:[11084],title:'Painted faces of glued cubes',objective:'Count the faces of each glued cube that touch other cubes, and work out how many faces are painted.',skillIds:['P4.S.SOLID.03','P5.S.VOL.01'],
  make:m=>{
   const R=m.r.pick([2,3]),C=3,v=m.variant(2);
   const q=m.until(()=>{
    const H=range(R).map(()=>range(C).map(()=>m.r.pick([0,0,1,1,2,3])));
    const cells=range(R*C).filter(i=>H[Math.floor(i/C)][i%C]>0);
    if(!cells.length)return {H,seen:0,cnt:{} as Record<number,number>,tot:0,sides:0,n:0};
    const seen=new Set([cells[0]]),stack=[cells[0]];
    while(stack.length){const i=stack.pop()!,r=Math.floor(i/C),c=i%C;for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const nr=r+dr,nc=c+dc;if(nr<0||nc<0||nr>=R||nc>=C)continue;const j=nr*C+nc;if(H[nr][nc]>0&&!seen.has(j)){seen.add(j);stack.push(j);}}}
    const n=sum(H.flat()),cnt:Record<number,number>={};let glued=0;
    for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(let z=0;z<H[r][c];z++){
     let nb=0;if(z>0)nb++;if(z<H[r][c]-1)nb++;
     for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const nr=r+dr,nc=c+dc;if(nr>=0&&nc>=0&&nr<R&&nc<C&&H[nr][nc]>z)nb++;}
     glued+=nb;cnt[6-nb]=(cnt[6-nb]??0)+1;
    }
    return {H,seen:seen.size===cells.length?1:0,cnt,tot:6*n-glued,sides:glued,n};
   },x=>x.seen===1&&x.n>=7&&x.n<=11&&Object.keys(x.cnt).length>=3);
   const ks=Object.keys(q.cnt).map(Number).filter(k=>q.cnt[k]>=1&&q.cnt[k]<=6),k=m.r.pick(ks);
   const pic=table('Number of cubes in each stack, seen from above',['',...range(C).map(i=>`Column ${i+1}`)],q.H.map((row,r)=>[`Row ${r+1}`,...row.map(String)]));
   const dist=Object.keys(q.cnt).map(Number).sort((a,b)=>a-b).map(x=>`${x} faces: ${q.cnt[x]} cubes`).join('; ');
   const ctx=[`${q.n} identical cubes are glued together face to face to make a solid. The table shows how many cubes are in each stack. A 0 means there is no stack there.`,'The whole solid, including the base, is painted red.'];
   const common=['For each cube, count the faces that touch another cube. These are not painted. A cube has six faces.'];
   if(v===0)return m.ask({ask:`How many cubes have exactly ${k} ${k===1?'face':'faces'} painted red?`,answer:q.cnt[k],context:ctx,picture:pic,
    clue:'A cube has six faces. The painted faces are the ones that are not glued to another cube (above, below or at the sides).',start:'Work out the painted faces of every cube in each stack, from the bottom up.',
    steps:[[common[0]],['Sort the cubes by their painted faces.',dist],[`Read the number of cubes with exactly ${k} painted faces.`,`${q.cnt[k]}`]],
    slips:[s(sum(Object.entries(q.cnt).filter(([f])=>Number(f)>=k).map(x=>x[1])),'cubes with at least that many painted faces were counted','Count only the cubes with exactly that many painted faces.')]});
   return m.ask({ask:'How many square faces are painted red altogether?',answer:q.tot,context:ctx,picture:pic,
    clue:'All the faces of the cubes, less the faces that are glued together (each glued join hides two faces).',start:`Each cube has six faces. Count the faces of all ${q.n} cubes.`,
    steps:[['Find the number of faces of all the cubes.',`${q.n} × 6 = ${q.n*6}`],['Count the faces that are glued to another cube.',`${q.sides}`],['Take them away.',`${q.n*6} − ${q.sides} = ${q.tot}`]],
    slips:[s(q.n*6,'the glued faces were not taken away','Faces that are glued to other cubes are not painted. Take them away.'),s(6*q.n-q.sides/2,'glued faces were counted once','Each join hides one face on each of the two cubes.')]});
  }},
 {id:'p5-claims-in-rectangle',family:'geometry-shapes:F011',from:[25910],title:'True, false or not possible to tell: triangles in a rectangle',objective:'Use shared heights and bases to compare triangle areas in a rectangle, and decide when a claim cannot be settled.',skillIds:['P5.S.AREA.02','P5.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(3),truth=m.r.pick([true,false]);
   let a=m.r.int(1,6),b=m.r.int(1,6),h=m.r.int(2,8),claim='',ans='',ctx:string[]=[],note:string|undefined,step:Step[]=[],clue='',start='';
   if(v===0){
    while(a===b)b=m.r.int(1,6);
    const x=truth?a:b,y=truth?b:a;claim=`The ratio of the area of triangle LQP to the area of triangle QMN is ${x} : ${y}.`;ans=truth?'True':'False';
    ctx=[`LMNP is a rectangle. Q is a point on LM. LQ = ${a} cm, QM = ${b} cm and LP = ${h} cm.`];
    clue='Triangles LQP and QMN have the same height, LP = MN, so their areas are in the same ratio as their bases.';start=`The base of triangle LQP is LQ = ${a} cm. The base of triangle QMN is QM = ${b} cm. Both have height ${h} cm.`;
    step=[['Both triangles have the same height, so compare the bases.',`LQ : QM = ${a} : ${b}`],['The areas are in the same ratio as the bases.',`${a} : ${b}`],[`The statement says ${x} : ${y}.`,ans]];
   }else if(v===1){
    const type=m.r.pick(['half','sum']);
    claim=type==='half'?(truth?'The area of triangle PQN is half the area of rectangle LMNP.':'The area of triangle PQN is one third of the area of rectangle LMNP.'):(truth?'The area of triangle PQN is equal to the total area of triangle LQP and triangle QMN.':'The area of triangle PQN is greater than the total area of triangle LQP and triangle QMN.');
    ans=truth?'True':'False';ctx=[`LMNP is a rectangle. Q is a point on LM. LQ = ${a} cm, QM = ${b} cm and LP = ${h} cm.`];
    clue='Triangle PQN has base PN and the same height as the rectangle’s width. A triangle on the same base as a rectangle and with the same height is half of it.';
    start=`The rectangle is ${a+b} cm by ${h} cm. Find its area and the area of triangle PQN.`;
    step=[['Find the area of the rectangle.',`${a+b} × ${h} = ${(a+b)*h} cm²`],['Triangle PQN has base PN = LM and the same height as the rectangle, so its area is half.',`${(a+b)*h} ÷ 2 = ${(a+b)*h/2} cm²`],['Triangles LQP and QMN together have this area.',`${a*h/2} + ${b*h/2} = ${(a+b)*h/2} cm²`],[`Compare with the statement.`,ans]];
   }else{
    const w=2*h+m.r.int(1,4);a=0;b=w;claim=m.r.pick(['Triangle PQN is an obtuse-angled triangle.','Triangle PQN has a right angle at Q.']);ans='Not possible to tell';
    ctx=[`LMNP is a rectangle. Q is a point somewhere on LM. LM = ${w} cm and LP = ${h} cm.`];note='Not drawn to scale.';
    clue='Move Q along LM in your mind. Does the angle at Q stay the same?';start='The question does not say where Q is. Try Q close to L and Q near the middle of LM.';
    step=[['Imagine Q very close to L or M: the angle at Q is small, so it is not obtuse or right.'],['Imagine Q near the middle of LM: the rectangle is wide, so the angle at Q can be obtuse or right.'],['The angle depends on where Q is, and we are not told.',ans]];
   }
   const Wd=v===2?b:a+b,qx=v===2?Wd*m.r.pick([.3,.4,.6,.7]):a,items:FigureItem[]=[
    {k:'poly',p:[[0,0],[Wd,0],[Wd,h],[0,h]],fill:'none'},{k:'poly',p:[[0,h],[qx,0],[Wd,h]],fill:'a'},{k:'dot',at:[qx,0]},
    ...([['L',[0,0],-10,-12],['M',[Wd,0],10,-12],['N',[Wd,h],10,8],['P',[0,h],-10,8],['Q',[qx,0],0,-14]] as [string,Pt,number,number][]).map(([t,p,dx,dy])=>({k:'text' as const,at:p,t,dx,dy})),
    ...(v===2?[{k:'side' as const,a:[0,0] as Pt,b:[Wd,0] as Pt,t:`${Wd} cm`,flip:true},{k:'side' as const,a:[0,0] as Pt,b:[0,h] as Pt,t:`${h} cm`}]:[{k:'side' as const,a:[0,0] as Pt,b:[a,0] as Pt,t:`${a} cm`,flip:true},{k:'side' as const,a:[a,0] as Pt,b:[Wd,0] as Pt,t:`${b} cm`,flip:true},{k:'side' as const,a:[0,0] as Pt,b:[0,h] as Pt,t:`${h} cm`}])];
   return m.choose({ask:'Is the statement true, false or not possible to tell from the information given?',answer:ans,context:ctx,show:claim,
    picture:figure(`Rectangle LMNP with Q on the side LM, and triangle PQN shaded. ${v===2?`LM = ${Wd} cm and LP = ${h} cm.`:`LQ = ${a} cm, QM = ${b} cm and LP = ${h} cm.`}`,items,note),
    clue,start,steps:step,slips:[s('Not possible to tell','a claim was thought to be undecidable','The lengths are given, so you can work this out. Use them.'),s('True','the claim was accepted without testing','Test the statement with the lengths given.'),s('False','the claim was rejected without testing','Test the statement with the lengths given.')]},['True','False','Not possible to tell']);
  }},
 {id:'p5-right-angles-faces',family:'geometry-shapes:F016',from:[85620],title:'Count the right angles on all the faces',objective:'Count the right angles on each face of a solid and add them for all its faces.',skillIds:['P4.S.SOLID.01','P3.S.ANGLE.01'],
  make:m=>{
   const v=m.variant(4),k=v===2?m.r.int(1,6):m.r.int(1,9),j=m.r.int(1,5),kk=m.r.int(1,4);
   const item=(n:number,name:string)=>`${n} ${n===1?name:name+'s'}`;
   const solid=v===0?`${item(k,'identical cube')}`:v===1?`${item(k,'identical cuboid')}`:v===2?`${item(k,'identical triangular prism')}`:`${item(j,'cube')} and ${item(kk,'triangular prism')}`;
   const cubes=v===3?j:v<2?k:0,prisms=v===3?kk:v===2?k:0,total=24*cubes+14*prisms;
   const ctx=[...(v!==2?['Every face of a cube or a cuboid is a rectangle.']:[]),...(v>=2?['The two ends of a triangular prism are right-angled triangles. Its other three faces are rectangles.']:[]),'Count the right angles on each face separately. A corner where three faces meet is counted three times, once for each face.'];
   const stepsFor:[string,string?][]=[];
   if(cubes)stepsFor.push([`Each ${v===1?'cuboid':'cube'} has 6 faces, and every face is a rectangle with 4 right angles.`],[`Find the right angles on one ${v===1?'cuboid':'cube'}.`,`6 × 4 = 24`],...(cubes>1?[[`Multiply by the number of ${v===1?'cuboids':'cubes'}.`,`${cubes} × 24 = ${24*cubes}`] as [string,string]]:[]));
   if(prisms)stepsFor.push(['Each prism has two right-angled triangle ends and three rectangles.'],['Find the right angles on one prism.',`2 × 1 + 3 × 4 = 14`],...(prisms>1?[[`Multiply by the number of prisms.`,`${prisms} × 14 = ${14*prisms}`] as [string,string]]:[]));
   if(cubes&&prisms)stepsFor.push(['Add the two totals.',`${24*cubes} + ${14*prisms} = ${total}`]);
   return m.ask({ask:`How many right angles are there on all the faces of ${solid}?`,answer:total,context:ctx,
    clue:'Count the right angles on one solid, then multiply by how many solids there are.',start:v<2?'Each face of a cube or cuboid is a rectangle with four corners.':'A right-angled triangle has one right angle. A rectangle has four.',
    steps:stepsFor,
    slips:[...(cubes?[s(8*cubes+14*prisms,'only the corners were counted','A corner is counted once for each face it belongs to. Each face has four right angles.')]:[]),...(prisms&&!cubes?[s(12*prisms,'the triangle ends were forgotten','Each triangle end also has a right angle.')]:[])]});
  }},
 {id:'p5-cubes-removed',family:'geometry-shapes:F018',from:[88079],title:'How many cubes were taken away?',objective:'Count the cubes in two arrangements and take one total from the other to find how many were removed.',skillIds:['P4.S.SOLID.03','P3.S.AS.01'],
  make:m=>{
   const [who]=two(m.r),flip=m.variant(2)===1;
   const q=m.until(()=>{const n=m.r.int(3,5),w=m.r.int(2,5),h=m.r.int(2,4);return {n,w,h};},x=>{const t1=x.n*(x.n+1)/2,t2=x.w*x.h;return flip?t2>t1+2&&t2>=10:t1>t2+2;});
   const A=flip?block(q.w,q.h):stairs(q.n),B=flip?stairs(q.n):block(q.w,q.h),widthA=Math.max(...A.map(c=>c[0]))+1,gap=widthA+2;
   const da=flip?`a block of ${q.w} columns and ${q.h} rows`:`a staircase with ${q.n} cubes in the first column, then one fewer in each next column`,db=flip?`a staircase with ${q.n} cubes in the first column, then one fewer in each next column`:`a block of ${q.w} columns and ${q.h} rows`;
   const items:FigureItem[]=[...squares(A,0),...squares(B,gap),{k:'text',at:[0,-.7],t:'Figure 1',dx:0,dy:0},{k:'text',at:[gap,-.7],t:'Figure 2',dx:0,dy:0}];
   const t1=A.length,t2=B.length;
   return m.ask({ask:`How many cubes did ${who} take away?`,answer:t1-t2,context:[`${who} arranged identical cubes in one layer, as shown in Figure 1. ${who} then took away some cubes and arranged the rest as shown in Figure 2.`],
    picture:figure(`Figure 1 on the left: ${da}. Figure 2 on the right: ${db}. Each square is one cube, seen from above.`,items),
    clue:'Count the cubes in each figure. The cubes taken away are the difference.',start:'Count the cubes in Figure 1. Then count the cubes in Figure 2.',
    steps:[['Count the cubes in Figure 1.',`${flip?`${q.w} × ${q.h}`:Array.from({length:q.n},(_,i)=>q.n-i).join(' + ')} = ${t1}`],['Count the cubes in Figure 2.',`${flip?Array.from({length:q.n},(_,i)=>q.n-i).join(' + '):`${q.w} × ${q.h}`} = ${t2}`],['Take the second number away from the first.',`${t1} − ${t2} = ${t1-t2}`]],
    slips:[s(t1,'the cubes in Figure 1 were given','That is the number at first. Take away the cubes that are left.'),s(t2,'the cubes in Figure 2 were given','That is the number left. Find the difference.')]});
  }},
 {id:'p5-points-per-side',family:'patterns:F002',from:[317],title:'Dots around the sides of a shape',objective:'Use the fact that each corner dot is shared by two sides to move between the dots on each side and all the dots.',skillIds:['P4.S.WN.05','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(3),k=m.r.pick([3,4,5,6,8]),d=m.r.int(3,7),N=k*(d-1);
   const V:Pt[]=range(k).map(i=>polar([0,0],3,90+360*i/k));
   const items:FigureItem[]=[{k:'poly',p:V,fill:'none'}];
   const names:Record<number,string>={3:'regular triangle',4:'square',5:'regular pentagon',6:'regular hexagon',8:'regular octagon'};
   if(v===1){
    for(let i=0;i<k;i++)for(let j=0;j<d-1;j++){const a=V[i],b=V[(i+1)%k];items.push({k:'dot',at:[a[0]+(b[0]-a[0])*j/(d-1),a[1]+(b[1]-a[1])*j/(d-1)]});}
    return m.ask({ask:'How many dots are there altogether?',answer:N,context:[`Dots are placed an equal distance apart along the ${k} sides of a ${names[k]}. Each side has ${d} dots. Each corner has a dot.`],
     picture:figure(`A ${names[k]} with dots along its sides. Each side has ${d} dots, including the dots at its two corners.`,items),
     clue:'Each corner dot belongs to two sides, so do not count it twice.',start:`Each side has ${d} dots, but the corner dots are shared with the next side.`,
     steps:[['Count the dots on each side without one of its corners.',`${d} − 1 = ${d-1}`],['Multiply by the number of sides.',`${k} × ${d-1} = ${N}`]],
     slips:[s(k*d,'the dots on every side were added','Each corner dot is on two sides, and it was counted twice.')]});
   }
   const pic=figure(`A ${names[k]} with ${k} sides. There are dots along its sides, with a dot at each corner.`,items);
   if(v===0)return m.ask({ask:'How many dots are on each side?',answer:d,context:[`Dots are placed an equal distance apart along the ${k} sides of a ${names[k]}. Each side has the same number of dots, and each corner has a dot. There are ${N} dots altogether.`],picture:pic,
    clue:'Each corner dot is shared by two sides. Share the dots out among the sides first, then add the shared dot back.',start:`Divide ${N} by ${k} to share the dots among the sides.`,
    steps:[['Each side has this many dots that are not the dot at the end of the side.',`${N} ÷ ${k} = ${d-1}`],['Add the one dot at the end of the side that is shared.',`${d-1} + 1 = ${d}`]],
    slips:[s(d-1,'the shared corner dot was left out','A side has a dot at each end, so add one more.')]});
   return m.ask({ask:'How many sides does the shape have?',answer:k,context:[`Dots are placed an equal distance apart along the sides of a shape. Each side has ${d} dots, and each corner has a dot. There are ${N} dots altogether.`],
    clue:'Each corner dot is shared by two sides, so each side adds one dot fewer than it shows.',start:'Count the new dots each side adds. The last dot on one side is the first dot of the next side.',
    steps:[['Find the new dots added by each side.',`${d} − 1 = ${d-1}`],['Divide the total by this.',`${N} ÷ ${d-1} = ${k}`]],
    slips:[s(N/d,'the total was divided by the dots on a side','Corner dots are on two sides. Divide by one fewer.')]});
  }},
 {id:'p5-successive-multipliers',family:'patterns:F011',from:[70659],title:'Numbers multiplied by 2, then 3, then 4 and so on',objective:'Find the multiplier that goes up by the same amount each time and use it to find the next or a missing number.',skillIds:['P4.S.WN.05','P4.S.MD.01'],
  make:m=>{
   const v=m.variant(2),q=m.until(()=>{const st=m.r.pick([1,2,3,4,5]),k0=m.r.pick([2,3,4]),up=m.r.pick([1,1,2]),n=v===0?m.r.int(4,5):5,t=[st];for(let i=0;i<n;i++)t.push(t[i]*(k0+up*i));return {st,k0,up,t,g:m.r.pick([2,3])};},x=>x.t[x.t.length-1]<=60000);
   const T=q.t,ans=v===0?T[T.length-1]:T[q.g],idx=v===0?T.length-1:q.g;
   const shown=v===0?T.slice(0,T.length-1):T.map((x,i)=>i===q.g?'?':x);
   const ratios=T.slice(1).map((x,i)=>x/T[i]);
   return m.ask({ask:v===0?'Find the next number.':'Find the missing number.',answer:ans,show:shown.join(', '),
    clue:`Look at what each number is multiplied by to get the next one. The multiplier ${q.up===1?'goes up by 1':'goes up by 2'} each time.`,start:'Divide the second number by the first, then the third by the second.',
    steps:[['Divide each number by the one before it to find the multipliers.',ratios.slice(0,idx-1).map(r=>`× ${r}`).join(', ')],[`The multiplier goes up by ${q.up} each time, so the next multiplier is ${ratios[idx-1]}.`],['Multiply.',`${T[idx-1]} × ${ratios[idx-1]} = ${ans}`]],
    slips:[s(T[idx-1]*ratios[idx-2],'the last multiplier was used again','The multiplier changes each time. Find how much it goes up by.'),s(T[idx-1]+ratios[idx-1],'the multiplier was added','The numbers are being multiplied, not added.')]});
  }},
 {id:'p5-alternating-differences',family:'patterns:F012',from:[85426],title:'Next number when the changes repeat in turn',objective:'Find a set of changes that repeat in turn and use the right one to find the next number.',skillIds:['P4.S.WN.05','P3.S.AS.01'],
  make:m=>{
   const three=m.variant(2)===1;
   const q=m.until(()=>{
    const d=three?[m.r.pick([500,1000,1500]),m.r.pick([500,1000,2000]),-m.r.pick([1000,1500,2000,2500])]:m.r.pick([[-2500,1000],[-2000,500],[1500,-1000],[3000,-500],[-1500,1000],[2000,-1500],[2500,-1000]] as number[][]).slice(),n=three?7:6;
    const st=m.r.pick([4000,5000,6000,7000,8000,8500,9000]),t=[st];for(let i=0;i<n;i++)t.push(t[i]+d[i%d.length]);
    return {d,t,n,next:t[n]+d[n%d.length]};
   },x=>x.t.every(y=>y>=500&&y<=15000)&&x.next>=500&&x.next<=15000&&(three?x.d[0]!==x.d[1]:x.d[0]+x.d[1]!==0));
   return m.ask({ask:'Find the next number in the pattern.',answer:q.next,show:q.t.join(', '),
    clue:three?'Find the change from each number to the next. Three changes repeat in the same order.':'Find the change from each number to the next. Two changes repeat in turn.',start:'Find the change from the first number to the second, then from the second to the third.',
    steps:[['Find the change between each pair of numbers.',q.d.concat(q.d,q.d).slice(0,q.n).map(x=>`${x>0?'+':'−'}${Math.abs(x)}`).join(', ')],[`The changes repeat in the same order, so the next change is ${q.d[q.n%q.d.length]>0?'+':'−'}${Math.abs(q.d[q.n%q.d.length])}.`],['Apply it to the last number.',`${q.t[q.n]} ${q.d[q.n%q.d.length]>0?'+':'−'} ${Math.abs(q.d[q.n%q.d.length])} = ${q.next}`]],
    slips:[s(q.t[q.n]+q.d[(q.n+1)%q.d.length],'the wrong change was used','The changes take turns. Check which change was used last time.'),s(q.t[q.n]+q.t[q.n]-q.t[q.n-1],'the last change was repeated','The change is different each time. The changes repeat in turn.')]});
  }},
 {id:'p5-cycle-alignment',family:'patterns:F009',from:[69616],title:'When two repeating rows line up again',objective:'Use the lengths of two repeating patterns and their lowest common multiple to find the next column where they match.',skillIds:['P4.S.FACT.03','P4.S.WN.05'],
  make:m=>{
   const q=m.until(()=>{
    const a=m.r.pick([3,4,5,6]),b=m.r.pick([4,5,6]),p1=m.r.int(1,a),p2=m.r.int(1,b);let c=0;
    for(let k=1;k<=a*b;k++)if((k-p1)%a===0&&(k-p2)%b===0){c=k;break;}
    const L=lcm(a,b);return {a,b,p1,p2,c,L,c0:c+L*m.r.int(1,3)};
   },x=>x.a!==x.b&&x.c>0&&x.L>Math.max(x.a,x.b));
   const o1=['B','C','D','E','F'],o2=['T','U','V','W','X'],cyc=(n:number,p:number,t:string,o:string[])=>{const r=o.slice(0,n-1);r.splice(p-1,0,t);return r;};
   const c1=cyc(q.a,q.p1,'A',o1),c2=cyc(q.b,q.p2,'S',o2),N=2*Math.max(q.a,q.b);
   const row=(c:string[])=>range(N).map(i=>c[i%c.length]);
   return m.ask({ask:'What is the next column where A and S are together again?',answer:q.c0+q.L,
    context:['The letters in each row repeat in the same order.',`Letters A and S are in the same column at column ${q.c0}.`],
    picture:table('The first columns of two rows of letters',['Column',...range(N).map(i=>i+1)],[['Row 1',...row(c1)],['Row 2',...row(c2)]]),
    clue:'Find how long each row takes to repeat. A and S meet again after a number that both of these divide into.',start:`Row 1 repeats every ${q.a} columns. Row 2 repeats every ${q.b} columns.`,
    steps:[['Find how often each row repeats.',`${q.a} columns and ${q.b} columns`],['Find the lowest common multiple of these.',`${q.L}`],['Add it to the column where they are together now.',`${q.c0} + ${q.L} = ${q.c0+q.L}`]],
    slips:[s(q.c0+q.a*q.b/gcd(q.a,q.b)*2,'twice the lowest common multiple was added','They are together again after the lowest common multiple, not twice that.'),s(q.c0+q.a*q.b,'the two repeat lengths were multiplied','Use the lowest common multiple. The product may be larger than needed.')].filter(x=>x.value!==q.c0+q.L)});
  }},
 {id:'p5-triangle-area-sequence',family:'patterns:F014',from:[105325],title:'Total area of the first triangles in a growing pattern',objective:'Find how the base and height of triangles grow, then add the areas of the first several triangles.',skillIds:['P5.S.AREA.02','P4.S.WN.05'],
  make:m=>{
   const v=m.variant(3),n=m.r.pick([5,6]);
   const q=m.until(()=>{
    let b1:number,h1:number,db:number,dh:number;
    if(v===0){b1=m.r.int(1,3);db=m.r.int(1,3);h1=m.r.pick([4,6]);dh=0;}
    else if(v===1){h1=m.r.int(1,3);dh=m.r.int(1,2);b1=m.r.pick([4,6]);db=0;}
    else{const e=m.r.pick([2,4]);b1=e;h1=e;db=e;dh=e;}
    return {b1,h1,db,dh};
   },x=>x.b1+4*x.db<=14&&x.h1+4*x.dh<=14);
   const B=(i:number)=>q.b1+(i-1)*q.db,H=(i:number)=>q.h1+(i-1)*q.dh,A=(i:number)=>B(i)*H(i)/2;
   const items:FigureItem[]=[];let x=0;
   for(let i=1;i<=3;i++){const b=B(i),h=H(i);items.push({k:'poly',p:[[x,0],[x+b,0],[x,h]],fill:'a'},{k:'angle',at:[x,0],a:[x+b,0],b:[x,h],right:true},{k:'side',a:[x,0],b:[x+b,0],t:`${b} cm`,flip:true},{k:'side',a:[x,0],b:[x,h],t:`${h} cm`});x+=b+2.2;}
   const areas=range(n).map(i=>A(i+1)),total=sum(areas);
   return m.ask({ask:`Find the total area of the first ${n} triangles.`,answer:total,unit:'cm²',context:['The figure shows the first 3 right-angled triangles of a pattern. The pattern goes on in the same way.'],
    picture:figure(`The first three right-angled triangles of a pattern. Triangle 1 has base ${B(1)} cm and height ${H(1)} cm. Triangle 2 has base ${B(2)} cm and height ${H(2)} cm. Triangle 3 has base ${B(3)} cm and height ${H(3)} cm.`,items),
    clue:'See how the base and the height change from one triangle to the next. Find each area with ½ × base × height, then add.',start:`The base goes ${B(1)}, ${B(2)}, ${B(3)} and the height goes ${H(1)}, ${H(2)}, ${H(3)}.`,
    steps:[[`Continue the pattern to find the base and height of triangle ${n}.`,`base ${B(n)} cm, height ${H(n)} cm`],['Find the area of each triangle: ½ × base × height.',areas.map(a=>`${a}`).join(', ')],['Add the areas.',`${areas.join(' + ')} = ${total} cm²`]],
    slips:[s(A(n),`only triangle ${n} was found`,'Add the areas of all of the first triangles.'),s(sum(range(n).map(i=>B(i+1)*H(i+1))),'the halves were left out','The area of a triangle is half of base × height.')]});
  }},
];
export default define(5,PATTERNS);
