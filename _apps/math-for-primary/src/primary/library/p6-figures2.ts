import {define,type Maker,type Pattern} from './define';
import {figure,polar,table,type FigureItem,type Pt} from './figure';
import {NAMES,type Step} from '../core/kit';

/** Shapes on grids, shape properties, solids, maps and number arrangements. */
const add=(a:Pt,b:Pt):Pt=>[a[0]+b[0],a[1]+b[1]];
const sub=(a:Pt,b:Pt):Pt=>[a[0]-b[0],a[1]-b[1]];
const len=(a:Pt,b:Pt)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const cross=(a:Pt,b:Pt)=>a[0]*b[1]-a[1]*b[0];
const corner=(a:Pt,b:Pt,c:Pt)=>{const u=sub(a,b),v=sub(c,b);return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/len(a,b)/len(c,b))))*180/Math.PI;};
const key=(p:Pt)=>`${p[0]},${p[1]}`;
const line=(...p:Pt[]):FigureItem=>({k:'line',p});
const loop=(...p:Pt[]):FigureItem=>({k:'line',p:[...p,p[0]]});
/** A letter written beside a point, pushed away from the middle of `from`. */
const tag=(at:Pt,t:string,from?:Pt,out=13):FigureItem=>{const d=from?len(from,at):0,[dx,dy]=d?[out*(at[0]-from![0])/d,out*(at[1]-from![1])/d]:[9,10];return {k:'text',at,t,dx,dy};};
/** A square grid of dots that holds every point, with shapes and letters on it. Nothing is moved, so lengths stay true. */
function grid(label:string,used:Pt[],items:FigureItem[]){
 const xs=used.map(p=>p[0]),ys=used.map(p=>p[1]),dots:FigureItem[]=[];
 for(let x=Math.min(...xs)-1;x<=Math.max(...xs)+1;x++)for(let y=Math.min(...ys)-1;y<=Math.max(...ys)+1;y++)dots.push({k:'poly',p:[[x-.03,y-.03],[x+.03,y-.03],[x+.03,y+.03],[x-.03,y+.03]],thin:true});
 return figure(label,[...dots,...items]);
}
const middle=(p:Pt[]):Pt=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
/** One of the eight ways to turn or flip a grid drawing. */
const turner=(m:Maker)=>{const q=m.r.int(0,3),flip=m.r.int(0,1);return (p:Pt):Pt=>{let [x,y]=p;if(flip)x=-x;for(let i=0;i<q;i++)[x,y]=[-y,x];return [x+0,y+0];};};
const LETTERS=['ABCD','PQRS','EFGH','KLMN','WXYZ','STUV'];

const triangleKinds=['right-angled and isosceles','right-angled, with no equal sides','isosceles, with no right angle','no equal sides and no right angle'];
function gridTriangle(m:Maker){
 const kind=m.r.int(0,3),turn=turner(m),[a,b,c]=m.r.pick(['ABC','PQR','DEF','KLM','XYZ']);
 const p=m.until(()=>{
  const u=m.r.int(1,4),v=m.r.int(0,3);
  const raw:Pt[]=kind===0?[[0,0],[u,v],[-v,u]]:kind===1?[[0,0],[u,v],[-2*v,2*u]]:kind===2?(m.r.int(0,1)?[[0,0],[2*u,0],[u,m.r.int(1,6)]]:[[0,0],[u+v+1,u],[u,u+v+1]]):[[0,0],[m.r.int(3,7),0],[m.r.int(-2,8),m.r.int(2,5)]];
  return raw.map(turn);
 },p=>{
  const s=[len(p[0],p[1]),len(p[1],p[2]),len(p[2],p[0])],g=[corner(p[2],p[0],p[1]),corner(p[0],p[1],p[2]),corner(p[1],p[2],p[0])];
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
  if(Math.max(...xs)-Math.min(...xs)>8||Math.max(...ys)-Math.min(...ys)>8||Math.min(...g)<22||Math.max(...s)<2.5)return false;
  const same=[[0,1],[1,2],[2,0]].filter(([i,j])=>Math.abs(s[i]-s[j])<1e-9).length,near=[[0,1],[1,2],[2,0]].some(([i,j])=>Math.abs(s[i]-s[j])>1e-9&&Math.abs(s[i]-s[j])<.55);
  const right=g.some(x=>Math.abs(x-90)<1e-6),nearRight=g.some(x=>Math.abs(x-90)>1e-6&&Math.abs(x-90)<12);
  return !near&&!nearRight&&right===(kind<2)&&(same>0)===(kind===0||kind===2);
 });
 const answer=triangleKinds[kind],n=a+b+c;
 return m.choose({context:[`Triangle ${n} is drawn on a square grid.`],ask:`Which describes triangle ${n}?`,answer,
  picture:grid(`Triangle ${n} on a square grid of dots.`,p,[loop(...p),...p.map((q,i)=>tag(q,n[i],middle(p)))]),
  clue:'Compare the sides by counting squares across and up. A right angle is a perfect square corner.',start:'For each side, count how many squares it goes across and how many it goes up or down.',
  steps:[['Count squares across and up for each side. Two sides are equal when they use the same two counts.'],[kind<2?'Look for the square corner. There is one right angle.':'Check each corner. None of them is a right angle.'],[`So triangle ${n} is ${answer}.`]],
  slips:[{value:triangleKinds[kind^2],slip:'the right angle was judged wrongly',say:'Check each corner again. A slanted corner can still be a right angle.'},{value:triangleKinds[kind^1],slip:'the sides were not compared',say:'Count the squares across and up for every side.'}]},triangleKinds);
}
function gridRhombus(m:Maker){
 const names=m.r.shuffle(['P','Q','R','S']),spots:Pt[]=m.r.shuffle([[0,0],[8,0],[0,8],[8,8]] as Pt[]);
 const a=m.r.int(1,3),b=m.until(()=>m.r.int(1,3),x=>x!==a),w=m.r.int(3,5),h=m.until(()=>m.r.int(2,5),x=>x!==w);
 const s=m.r.int(1,2),ph=m.r.int(2,5),pw=m.until(()=>m.r.int(2,5),x=>Math.abs(x-Math.hypot(s,ph))>.7);
 const k=m.r.int(1,3),up=m.r.int(1,2),down=up+m.r.int(2,3);
 const shapes:Pt[][]=[
  [[0,b],[a,0],[2*a,b],[a,2*b]],
  [[0,0],[pw,0],[pw+s,ph],[s,ph]],
  [[0,0],[w,0],[w,h],[0,h]],
  [[0,down],[k,0],[2*k,down],[k,down+up]]];
 const placed=shapes.map((sh,i)=>sh.map(p=>add(p,spots[i]))),used=placed.flat();
 const answer=names[0],word=['','a parallelogram with two longer sides','a rectangle with two longer sides','a kite with two longer sides'];
 return m.choose({context:['Four figures, P, Q, R and S, are drawn on a square grid.'],ask:'Which figure is a rhombus?',answer,
  picture:grid('Four quadrilaterals labelled P, Q, R and S on a square grid of dots.',used,placed.flatMap((p,i):FigureItem[]=>[loop(...p),{k:'text',at:middle(p),t:names[i]}])),
  clue:'A rhombus has four equal sides.',start:'For each side of a figure, count the squares across and the squares up or down.',
  steps:[[`In figure ${answer}, every side goes ${a} across and ${b} up or down, so all four sides are equal.`],['The other figures have sides of different lengths.'],[`So ${answer} is the rhombus.`]],
  slips:[1,2,3].map(i=>({value:names[i],slip:'only two pairs of sides were checked',say:`Figure ${names[i]} is ${word[i]}. All four sides of a rhombus are equal.`}))},names.slice(1));
}
function gridStatements(m:Maker){
 const turn=turner(m),kind=m.r.int(0,3);
 const found=m.until(()=>{
  const u=m.r.int(2,6),v=m.r.int(2,5),s=m.r.int(1,3),t=m.r.int(1,3);
  const raw:Pt[]=kind===0?[[0,0],[u,0],[u+s,v],[s,v]]:kind===1?[[0,0],[u+t,0],[t+Math.min(s,u-1),v],[t,v]]:kind===2?[[0,v],[s,0],[s+u,v],[s,2*v]]:[[0,0],[u,0],[u,v],[0,v+t]];
  const p=raw.map(turn),[A,B,C,D]=p,sides:[string,Pt,Pt][]=[['AB',A,B],['BC',B,C],['CD',C,D],['DA',D,A]];
  const yes:string[]=[],no:string[]=[];
  const put=(text:string,exact:boolean,gap:number,margin:number)=>{if(exact)yes.push(text);else if(gap>margin)no.push(text);};
  for(const [i,j] of [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]){const [n1,a1,b1]=sides[i],[n2,a2,b2]=sides[j],l1=len(a1,b1),l2=len(a2,b2);put(`${n1} = ${n2}`,Math.abs(l1-l2)<1e-9,Math.abs(l1-l2),.6);
   if(j-i===2){const c=Math.abs(cross(sub(b1,a1),sub(b2,a2)))/l1/l2;put(`${n1} is parallel to ${n2}`,c<1e-9,c,.2);}}
  for(const [name,g] of [['ABC',corner(A,B,C)],['BCD',corner(B,C,D)],['CDA',corner(C,D,A)],['DAB',corner(D,A,B)]] as [string,number][])put(`∠${name} is a right angle`,Math.abs(g-90)<1e-6,Math.abs(g-90),14);
  return {p,yes,no};
 },x=>x.yes.length>0&&x.no.length>=3&&new Set(x.p.map(key)).size===4&&x.p.every((q,i)=>{const g=corner(x.p[(i+3)%4],q,x.p[(i+1)%4]);return g>20&&g<160;}));
 const answer=m.r.pick(found.yes),wrong=m.r.shuffle([...found.no]).slice(0,3);
 return m.choose({context:['Figure ABCD is drawn on a square grid.'],ask:'Which statement is true?',answer,
  picture:grid('Quadrilateral ABCD on a square grid of dots.',found.p,[loop(...found.p),...found.p.map((q,i)=>tag(q,'ABCD'[i],middle(found.p)))]),
  clue:'Test each statement by counting squares across and up for the sides it names.',start:'Write down the across and up counts for AB, BC, CD and DA first.',
  steps:[['Parallel sides slant in exactly the same way. Equal sides use the same two counts. A right angle is a square corner.'],[`Only “${answer}” passes the test.`]],
  slips:[{value:wrong[0],slip:'the figure was judged by eye',say:'Count the squares for each side named in the statement.'}]},wrong);
}

const KINDS=['equilateral','right-angled and isosceles','isosceles only (not equilateral, no right angle)','a triangle with no equal sides'];
const nudgeOut=(P:Record<string,Pt>,c:Pt)=>Object.entries(P).map(([t,p])=>tag(p,t,c));
function typeQuestion(m:Maker,name:string,kind:number,context:string[],picture:ReturnType<typeof figure>,clue:string,start:string,steps:Step[]){
 return m.choose({context,ask:`What type of triangle is ${name}?`,answer:KINDS[kind],picture,clue,start,steps:[...steps,[`So triangle ${name} is ${KINDS[kind]}.`]],
  slips:[{value:KINDS[kind===0?2:0],slip:'the sides or angles were not all checked',say:'Find which sides are really equal. Then check the angle between them.'}]},KINDS);
}
function circleTriangle(m:Maker){
 const r=m.r.int(4,15),how=m.r.int(0,3),[O,A,B]=m.r.pick(['OAB','OPQ','OXY','OMN','OCD']),name=O+A+B;
 const chord=m.until(()=>m.r.int(3,2*r-2),x=>x!==r&&Math.abs(x-r*Math.SQRT2)>.8),deg=how===1?m.r.pick([60,90,m.r.int(20,50),m.r.int(105,150)]):how===0?60:how===2?2*Math.asin(chord/2/r)*180/Math.PI:90;
 const start=270-deg/2+m.r.int(-30,30),P={[O]:[0,0] as Pt,[A]:polar([0,0],10,start),[B]:polar([0,0],10,start+deg)};
 const given=how===0?`The radius of the circle is ${r} cm. ${A}${B} = ${r} cm.`:how===2?`The radius of the circle is ${r} cm. ${A}${B} = ${chord} cm.`:`The radius of the circle is ${r} cm. ∠${A}${O}${B} = ${deg}°.`;
 const kind=how===0||deg===60?0:deg===90?1:2;
 return typeQuestion(m,name,kind,[`${O} is the centre of a circle. ${A} and ${B} are points on the circle.`,given],
  figure(`A circle with centre ${O}. Points ${A} and ${B} are on the circle. Lines join ${O}, ${A} and ${B}.`,[{k:'circle',c:[0,0],r:10},loop(P[O],P[A],P[B]),{k:'dot',at:[0,0]},tag(P[O],O,middle([P[A],P[B]])),tag(P[A],A,P[O]),tag(P[B],B,P[O])],'The figure may not be drawn to scale.'),
  'Every line from the centre to the circle is a radius, so two of the sides must be equal.',`${O}${A} and ${O}${B} are both radii of the circle.`,
  [[`${O}${A} and ${O}${B} are radii, so both are ${r} cm.`],[kind===0?(how===0?`${A}${B} is also ${r} cm, so all three sides are equal.`:'The angle between them is 60°, so the other two angles are 60° each.'):kind===1?'The angle between the two equal sides is 90°.':how===2?`${A}${B} is ${chord} cm, which is not equal to the radius.`:`The angle between them is ${deg}°. It is not 60° or 90°.`]]);
}
function rhombusTriangle(m:Maker){
 const [a,b,c,d]=m.r.pick(LETTERS),how=m.r.int(0,3),t=how===0?60:how===1?120:how===2?90:m.r.pick([40,48,52,70,76,80,100,104,128,140]),side=m.r.int(4,15);
 const A=how===1?60:t,P={[a]:[0,0] as Pt,[b]:[10,0] as Pt,[c]:add([10,0],polar([0,0],10,A)),[d]:polar([0,0],10,A)},name=a+b+d;
 const said=how===2?`${a}${b}${c}${d} is a square of side ${side} cm.`:`${a}${b}${c}${d} is a rhombus of side ${side} cm.`,ang=how===1?`∠${a}${b}${c} = 120°.`:how===2?'':`∠${d}${a}${b} = ${t}°.`;
 const kind=A===60?0:A===90?1:2;
 return typeQuestion(m,name,kind,[said,...(ang?[ang]:[]),`The diagonal ${b}${d} is drawn.`],
  figure(`${how===2?'Square':'Rhombus'} ${a}${b}${c}${d} with diagonal ${b}${d}.`,[loop(P[a],P[b],P[c],P[d]),line(P[b],P[d]),...nudgeOut(P,middle(Object.values(P)))],'The figure may not be drawn to scale.'),
  'All four sides of a rhombus or a square are equal. Then look at the angle between the two equal sides.',`${a}${b} and ${a}${d} are both sides of the figure. Find the angle between them.`,
  [[`${a}${b} = ${a}${d} = ${side} cm.`],how===1?[`Angles next to each other in a rhombus add up to 180°.`,`∠${d}${a}${b} = 180° − 120° = 60°`]:[`The angle between these two sides is ∠${d}${a}${b} = ${A}°.`]]);
}
function squareTriangle(m:Maker){
 const [a,b,c,d]=m.r.pick(['ABCD','PQRS','KLMN','WXYZ']),e=m.r.pick(['E','T','G']),side=m.r.int(4,19),out=m.r.int(0,1)===1;
 const which=m.r.int(0,2),P={[a]:[0,10] as Pt,[b]:[10,10] as Pt,[c]:[10,0] as Pt,[d]:[0,0] as Pt,[e]:[5,out?-5*Math.sqrt(3):5*Math.sqrt(3)] as Pt};
 // triangle beside the left side, beside the right side, or on the side of the square itself
 const [name,kind]=which===0?[a+d+e,2]:which===1?[b+c+e,2]:[c+d+e,0];
 const lines=which===0?[line(P[a],P[e])]:which===1?[line(P[b],P[e])]:[],theta=out?150:30;
 return typeQuestion(m,name,kind,[`${a}${b}${c}${d} is a square of side ${side} cm.`,`${d}${c}${e} is an equilateral triangle drawn ${out?'outside':'inside'} the square.`],
  figure(`Square ${a}${b}${c}${d} with equilateral triangle ${d}${c}${e} ${out?'below it':'inside it'}.`,[loop(P[a],P[b],P[c],P[d]),line(P[d],P[e],P[c]),...lines,...nudgeOut(P,[5,out?3:4])]),
  'The square and the equilateral triangle share a side, so all their sides are the same length.',`All sides of the square and of triangle ${d}${c}${e} are ${side} cm.`,
  [[`All sides of the square and of the equilateral triangle are ${side} cm.`],kind===0?[`Triangle ${d}${c}${e} is the equilateral triangle itself.`]:[`Two sides of triangle ${name} are ${side} cm. The angle between them is 90° ${out?'+':'−'} 60° = ${theta}°.`]]);
}

const QUADS=['a parallelogram','a trapezium, but not a parallelogram','neither a parallelogram nor a trapezium'];
function quadFromAngles(m:Maker){
 const kind=m.r.int(0,2),[a,b,c,d]=m.r.pick(LETTERS),names=[a,b,c,d];
 const g=m.until(()=>{
  const x=m.r.int(55,125),y=m.r.int(55,125),z=m.r.int(55,125),side=m.r.int(0,1);
  const q=kind===0?[x,180-x,x,180-x]:kind===1?(side?[x,y,180-y,180-x]:[x,180-x,180-y,y]):[x,y,z,360-x-y-z];
  const par=[q[0]+q[3]===180&&q[1]+q[2]===180,q[0]+q[1]===180&&q[2]+q[3]===180];
  const gaps=[q[0]+q[1],q[0]+q[3]].map(s=>Math.abs(s-180));
  const h=m.r.int(6,9),dirs=[0,180-q[1],360-q[1]-q[2],540-q[1]-q[2]-q[3]],e=dirs.map(t=>polar([0,0],1,t));
  const rest=add([10,0],[h*e[1][0],h*e[1][1]]),det=cross(e[2],e[3]),t=-cross(rest,e[3])/det,u=-cross(e[2],rest)/det;
  return {q,par,gaps,t,u,h,p:[[0,0],[10,0],rest,add(rest,[t*e[2][0],t*e[2][1]])] as Pt[]};
 },x=>x.q.every(v=>v>=50&&v<=130&&Math.abs(v-90)>6)&&x.t>4&&x.u>4&&x.t<16&&x.u<16&&Number(x.par[0])+Number(x.par[1])===(kind===0?2:kind===1?1:0)&&x.gaps.every(v=>v===0||v>=14));
 const {q,p}=g,hide=m.r.int(0,3),given=[0,1,2,3].filter(i=>i!==hide),mid=middle(p);
 const nameAt=(i:number)=>`∠${names[(i+3)%4]}${names[i]}${names[(i+1)%4]}`,name=names.join('');
 return m.choose({context:[`${name} is a four-sided figure.`,given.map(i=>`${nameAt(i)} = ${q[i]}°`).join(', ')+'.'],ask:`What is ${name}?`,answer:QUADS[kind],
  picture:figure(`Four-sided figure ${name}. ${given.map(i=>`The angle at ${names[i]} is ${q[i]} degrees`).join('. ')}.`,[loop(...p),...given.map(i=>({k:'angle' as const,at:p[i],a:p[(i+3)%4],b:p[(i+1)%4],t:`${q[i]}°`})),...p.map((x,i)=>tag(x,names[i],mid))]),
  clue:'Two sides are parallel when the two inside angles between them add up to 180°.',start:'Find the fourth angle first. The four angles add up to 360°. Then add angles that are next to each other.',
  steps:[['Find the fourth angle.',`${nameAt(hide)} = 360° − ${given.map(i=>q[i]+'°').join(' − ')} = ${q[hide]}°`],['Add two pairs of neighbouring angles.',`${q[0]}° + ${q[1]}° = ${q[0]+q[1]}° and ${q[0]}° + ${q[3]}° = ${q[0]+q[3]}°`],[`${kind===0?'Both sums are 180°, so there are two pairs of parallel sides.':kind===1?'Only one sum is 180°, so there is only one pair of parallel sides.':'Neither sum is 180°, so no sides are parallel.'} ${name} is ${QUADS[kind]}.`]],
  slips:[{value:QUADS[(kind+1)%3],slip:'only one pair of sides was tested',say:'Test both pairs of opposite sides.'},{value:QUADS[(kind+2)%3],slip:'the angle sums were not checked',say:'Add neighbouring angles and see which sums make 180°.'}]},QUADS);
}
function joinedQuad(m:Maker){
 const [a,b,c,d]=m.r.pick(['ABCD','PQRS','KLMN']),[e,f]=m.r.pick(['EF','GH','TU']),how=m.r.int(0,3),w=m.r.int(6,14);
 const top=how<2?w:m.until(()=>m.r.int(3,18),x=>Math.abs(x-w)>=2);
 const s1=m.r.int(2,5),s2=m.r.int(-4,4),h=6,P={[a]:[0,0] as Pt,[b]:[w,0] as Pt,[c]:[w+s1,h] as Pt,[d]:[s1,h] as Pt,[f]:[s1+s2,2*h] as Pt,[e]:[s1+s2+top,2*h] as Pt};
 const big=`${a}${b}${e}${f}`,kind=top===w?0:1;
 const second=how===0?`${d}${c}${e}${f} is a parallelogram.`:how===1?`${d}${c}${e}${f} is a parallelogram too, with ${f}${e} = ${top} cm.`:`${d}${c}${e}${f} is a trapezium with ${d}${c} parallel to ${f}${e}.`;
 const lengths=how<2?`${a}${b} = ${w} cm.`:`${a}${b} = ${w} cm and ${f}${e} = ${top} cm.`;
 return m.choose({context:[`${a}${b}${c}${d} is a parallelogram.`,second,lengths,`Straight lines ${a}${f} and ${b}${e} are then drawn.`],ask:`What is ${big}?`,answer:QUADS[kind],
  picture:figure(`Parallelogram ${a}${b}${c}${d} with a second figure ${d}${c}${e}${f} on top of side ${d}${c}. Dashed lines join ${a} to ${f} and ${b} to ${e}.`,[loop(P[a],P[b],P[c],P[d]),line(P[d],P[f],P[e],P[c]),{k:'line',p:[P[a],P[f]],dash:true},{k:'line',p:[P[b],P[e]],dash:true},
   ...Object.entries(P).map(([t,p])=>({k:'text' as const,at:p,t,dx:t===a||t===d||t===f?-13:13,dy:p[1]===0?-9:p[1]===h?0:9}))],'The figure may not be drawn to scale.'),
  clue:`Lines that are parallel to the same line are parallel to each other.`,start:`${a}${b} and ${f}${e} are both parallel to ${d}${c}. Then compare their lengths.`,
  steps:[[`${a}${b} and ${f}${e} are both parallel to ${d}${c}, so ${a}${b} is parallel to ${f}${e}.`],[kind===0?`${a}${b} and ${f}${e} are both ${w} cm long. Two sides that are equal and parallel give a parallelogram.`:`${a}${b} is ${w} cm but ${f}${e} is ${top} cm. So the other two sides are not parallel.`],[`${big} is ${QUADS[kind]}.`]],
  slips:[{value:QUADS[1-kind],slip:'the lengths of the parallel sides were not compared',say:`Compare the length of ${a}${b} with the length of ${f}${e}.`},{value:QUADS[2],slip:'the parallel sides were missed',say:`Both ${a}${b} and ${f}${e} are parallel to ${d}${c}.`}]},QUADS);
}

const VERDICTS=['True','False','Not possible to tell'];
function claims(m:Maker){
 const v=m.variant(2),want=m.r.int(0,v?1:2),[a,b,c,d]=m.r.pick(LETTERS),e=m.r.pick(['J','O']);
 let context:string[],picture:ReturnType<typeof figure>,list:[string,number,string][],start:string;
 if(!v){
  const t=m.r.pick([45,60,m.r.int(48,72),m.r.int(48,72),m.r.int(48,72)]),h=10*Math.sin(t*Math.PI/180),dx=10*Math.cos(t*Math.PI/180),w=2*dx+m.r.pick([4,6]);
  const A:Pt=[dx,h],B:Pt=[0,0],C:Pt=[w,0],D:Pt=[w+dx,h],E:Pt=[w+2*dx,0];
  context=[`${a}${b}${c}${d} is a parallelogram. ${b}${c}${e} is a straight line.`,`${d}${c} = ${d}${e} and ∠${a}${b}${c} = ${t}°.`];
  start=`Use the parallel sides to find ∠${d}${c}${e}. Then use the two equal sides.`;
  picture=figure(`Parallelogram ${a}${b}${c}${d} and triangle ${d}${c}${e}. ${b}, ${c} and ${e} are on a straight line. Angle ${a}${b}${c} is ${t} degrees.`,[loop(A,B,C,D),line(C,E,D),{k:'equal',a:C,b:D},{k:'equal',a:D,b:E},{k:'angle',at:B,a:A,b:C,t:`${t}°`},...[A,B,C,D,E].map((p,i)=>({k:'text' as const,at:p,t:[a,b,c,d,e][i],dx:i===1?-12:i===4?12:0,dy:i===0||i===3?13:-13}))],'The figure is not drawn to scale.');
  list=[
   [`${d}${e} = ${a}${b}`,0,`${a}${b} = ${d}${c} in a parallelogram, and ${d}${c} = ${d}${e}.`],
   [`∠${b}${a}${d} + ∠${d}${e}${c} = 180°`,0,`∠${b}${a}${d} = 180° − ${t}° and ∠${d}${e}${c} = ∠${d}${c}${e} = ${t}°.`],
   [`${a}${b}${e}${d} is a trapezium`,0,`${a}${d} is parallel to ${b}${e}, but ${a}${b} is not parallel to ${d}${e}.`],
   [`${a}${b} is parallel to ${d}${e}`,1,`${a}${b} is parallel to ${d}${c}, and ${d}${c} meets ${d}${e} at ${d}.`],
   [`∠${c}${d}${e} is a right angle`,t===45?0:1,`∠${c}${d}${e} = 180° − ${t}° − ${t}° = ${180-2*t}°.`],
   [`Triangle ${d}${c}${e} is equilateral`,t===60?0:1,`The angles of triangle ${d}${c}${e} are ${t}°, ${t}° and ${180-2*t}°.`],
   [`${a}${d} = ${a}${b}`,2,`Nothing tells us how long ${a}${d} is compared with ${a}${b}.`],
   [`${a}${b}${c}${d} is a rhombus`,2,`Nothing tells us whether ${a}${d} is as long as ${a}${b}.`],
   [`${b}${c} = ${c}${e}`,2,`Nothing tells us how long ${b}${c} is.`]];
 }else{
  const t=m.r.pick([36,36,m.r.int(20,32),m.r.int(40,52)]),base=(180-t)/2,A:Pt=[0,0],B:Pt=[20,0],C=polar(A,20,t),BC=len(B,C),D:Pt=[20-2*BC*Math.cos(base*Math.PI/180),0],names=[a,b,c,d];
  context=[`${a}${b}${c} is a triangle with ${a}${b} = ${a}${c}. ${d} is a point on ${a}${b}.`,`${c}${d} = ${c}${b} and ∠${b}${a}${c} = ${t}°.`];
  start=`Find ∠${a}${b}${c} first. Then use the isosceles triangle ${b}${c}${d}.`;
  picture=figure(`Triangle ${a}${b}${c} with point ${d} on side ${a}${b}. A line joins ${c} to ${d}. Angle ${b}${a}${c} is ${t} degrees.`,[loop(A,B,C),line(C,D),{k:'angle',at:A,a:B,b:C,t:`${t}°`},{k:'equal',a:C,b:D,n:2},{k:'equal',a:C,b:B,n:2},...[A,B,C,D].map((p,i)=>({k:'text' as const,at:p,t:names[i],dx:i===0?-12:i===1?12:0,dy:i===2?13:-14}))],'The figure is not drawn to scale.');
  const eq=t===36?0:1;
  list=[
   [`∠${b}${c}${d} = ∠${b}${a}${c}`,0,`∠${b}${c}${d} = 180° − 2 × ${base}° = ${t}°.`],
   [`∠${b}${d}${c} = ∠${a}${c}${b}`,0,`Both angles are equal to ∠${a}${b}${c} = ${base}°.`],
   [`${d}${a} = ${d}${c}`,eq,`∠${a}${c}${b} = ${base}°, so ∠${a}${c}${d} = ${base}° − ${t}° = ${base-t}°. ∠${b}${a}${c} = ${t}°.`],
   [`${c}${d} is perpendicular to ${a}${b}`,1,`∠${b}${d}${c} = ${base}°, which is not 90°.`],
   [`Triangle ${b}${c}${d} is equilateral`,1,`∠${b}${c}${d} = ${t}°, which is not 60°.`],
   [`${c}${d} cuts ∠${a}${c}${b} into two equal angles`,eq,`∠${b}${c}${d} = ${t}° and ∠${a}${c}${d} = ${base-t}°.`]];
 }
 const pool=list.filter(x=>x[1]===want),[claim,verdict,why]=m.r.pick(pool.length?pool:list);
 const reason:Step=[why],answer=VERDICTS[verdict];
 return m.choose({context:[...context,`Statement: “${claim}.”`],ask:'Is the statement true, false, or not possible to tell?',answer,picture,
  clue:'Use only what is given. The drawing may not be to scale, so do not judge by eye.',start,
  steps:[reason,[verdict===2?`So it is not possible to tell.`:`So the statement is ${answer.toLowerCase()}.`]],
  slips:[{value:VERDICTS[(verdict+1)%3],slip:'the statement was judged from the drawing',say:'Work from the facts given, not from how the figure looks.'},{value:VERDICTS[(verdict+2)%3],slip:'a given fact was not used',say:'Find every angle and equal side you can before you decide.'}]},VERDICTS);
}

/** Heights of cube stacks on a 3 by 3 board, back row first. */
const tallest=(h:number[][])=>({rows:h.map(r=>Math.max(...r)),cols:[0,1,2].map(j=>Math.max(...h.map(r=>r[j])))});
const total=(h:number[][])=>h.flat().reduce((s,x)=>s+x,0);
/** Fewest cubes: every line that must reach a height picks one square to hold it. */
function cheapest(base:number[][],rowT:number[],colT:number[],cap?:number[][]){
 let best=Infinity;const lines=[...rowT.map((v,i)=>({v,cells:[0,1,2].map(j=>[i,j])})),...colT.map((v,j)=>({v,cells:[0,1,2].map(i=>[i,j])}))];
 const go=(n:number,h:number[][])=>{
  if(total(h)>=best)return;if(n===6){best=total(h);return;}
  const {v,cells}=lines[n];if(cells.some(([i,j])=>h[i][j]===v))return go(n+1,h);
  for(const [i,j] of cells)if(v<=Math.min(rowT[i],colT[j])&&h[i][j]<=v&&(!cap||v<=cap[i][j])){const c=h.map(r=>[...r]);c[i][j]=v;go(n+1,c);}
 };
 go(0,base);return best;
}
function cubeViews(m:Maker){
 const v=m.variant(3),heights=m.until(()=>[0,1,2].map(()=>[0,1,2].map(()=>m.r.pick([0,1,1,2,2,3,3,4]))),h=>{
  const {rows,cols}=tallest(h);if(rows.some(x=>x<2)||cols.some(x=>x<1)||total(h)<9)return false;
  if(v===0){const most=h.flatMap((r,i)=>r.map((x,j)=>x?Math.min(rows[i],cols[j])-x:0)).reduce((s,x)=>s+x,0);return most>=3;}
  if(v===1)return total(h)-cheapest(h.map(r=>r.map(x=>x?1:0)),rows,cols,h)>=3;
  const front=[...rows].reverse(),t=cols.map((x,i)=>Math.max(x,front[i]));
  const n=cheapest(h,[...t].reverse(),t)-total(h);return n>=2&&n<=8;
 });
 const {rows,cols}=tallest(heights),all=total(heights),front=[...rows].reverse();
 const picture=table('Top view: number of cubes on each square',['','Left','Middle','Right'],['Back','Middle','Front'].map((t,i)=>[t,...heights[i]]));
 const context=['A solid is made of 1-cm cubes stacked on a 3 by 3 board. The table shows the board from the top.','The front view shows the tallest stack in each column.'];
 if(v<2){
  const limit=heights.map((r,i)=>r.map((x,j)=>x?(v===0?Math.min(rows[i],cols[j]):1):0)),end=v===0?total(limit):cheapest(limit,rows,cols,heights),answer=Math.abs(end-all);
  return m.ask({context:[...context,'The side view shows the tallest stack in each row.'],unit:'cubes',answer,picture,
   ask:v===0?'What is the greatest number of cubes that can be added without changing the top, front and side views?':'What is the greatest number of cubes that can be removed without changing the top, front and side views?',
   clue:v===0?'A stack may grow only until it is as tall as the shorter of the tallest stack in its row and in its column.':'Each row and column needs only one stack at its tallest height. Each used square needs at least 1 cube.',
   start:`The tallest stacks in the columns are ${cols.join(', ')}. In the rows, from back to front, they are ${rows.join(', ')}.`,
   steps:[['Count the cubes in the solid now.',`${heights.flat().filter(x=>x).join(' + ')} = ${all}`],
    v===0?['Make each used square as tall as its row and column allow. Count the cubes then.',`${limit.flat().filter(x=>x).join(' + ')} = ${end}`]:['Keep one tallest stack for each row and column. Put 1 cube on every other used square. This needs the fewest cubes.',`${end} cubes`],
    ['Find the difference.',`${Math.max(end,all)} − ${Math.min(end,all)} = ${answer}`]],
   slips:[{value:end,slip:'the cubes left were given instead of the change',say:v===0?'That is the total after adding. Take away the cubes already there.':'That is how many cubes stay. Take it away from the number at first.'},{value:v===0?rows.reduce((s,x,i)=>s+heights[i].filter(y=>y).reduce((q,y)=>q+x-y,0),0):all-heights.flat().filter(x=>x).length,slip:'only some of the views were kept',say:'Check that the front view and the side view both stay the same.'}]});
 }
 const t=cols.map((x,i)=>Math.max(x,front[i])),end=cheapest(heights,[...t].reverse(),t),answer=end-all;
 return m.ask({context:[...context,'The right side view shows the tallest stack in each row, with the front row on the left.'],unit:'cubes',answer,picture,
  ask:'What is the smallest number of cubes to add so that the front view and the right side view look the same?',
  clue:'Both views must reach the taller of their two heights at each position. One new stack can sometimes fix a row and a column together.',
  start:`The front view is ${cols.join(', ')}. The right side view is ${front.join(', ')}.`,
  steps:[['At each position, take the taller of the two views.',`Both views must be ${t.join(', ')}.`],['Add the fewest cubes so that the columns and the rows reach these heights. The solid then has this many cubes.',`${end}`],['Take away the cubes at first.',`${end} − ${all} = ${answer}`]],
  slips:[{value:t.reduce((s,x,i)=>s+2*x-cols[i]-front[i],0),slip:'the row and the column were fixed separately',say:'One cube can change both views. Place cubes where a low row meets a low column.'},{value:end,slip:'the total number of cubes was given',say:'Take away the cubes that were already there.'}]});
}

function circleLengths(m:Maker){
 const v=m.variant(3);
 if(v===0){
  const n=m.r.pick([2,3,4]),s=m.until(()=>m.r.int(3,14),x=>n*x%2===0),area=s*s,r=n*s/2,parts:FigureItem[]=Array.from({length:n},(_,i)=>loop([i*s,0],[(i+1)*s,0],[(i+1)*s,s],[i*s,s]));
  return m.ask({context:[`${n} identical squares are placed in a row. A semicircle sits on top of them. Its diameter is exactly as long as the row.`,`The area of each square is ${area} cm².`],ask:'Find the radius of the semicircle.',answer:r,unit:'cm',
   picture:figure(`${n} identical squares in a row with a semicircle on top. The diameter is the whole length of the row.`,[...parts,{k:'arc',c:[r,s],r,from:0,to:180}]),
   clue:'First find the length of one side of a square.',start:`Find the number which, multiplied by itself, gives ${area}.`,
   steps:[['Find the side of a square.',`${s} × ${s} = ${area}, so the side is ${s} cm.`],['The diameter is the length of the row.',`${n} × ${s} = ${n*s} cm`],['Halve the diameter.',`${n*s} ÷ 2 = ${r} cm`]],
   slips:[{value:n*s,slip:'the diameter was given',say:'The radius is half of the diameter.'},{value:n*area/2,slip:'the area was used as a length',say:`${area} cm² is an area. First find the side of the square.`},{value:s/2,slip:'only one square was used',say:'The diameter covers all the squares.'}]});
 }
 if(v===1){
  const R=m.r.int(5,15),r=m.r.int(2,R-1),g=m.r.int(2,9),L=2*R+g+2*r;
  return m.ask({context:[`AB is a straight line ${L} cm long. It is made of the diameter of a big semicircle, a gap of ${g} cm, and then the diameter of a small semicircle.`,`The radius of the big semicircle is ${R} cm.`],ask:'Find the radius of the small semicircle.',answer:r,unit:'cm',
   picture:figure(`Straight line AB, ${L} centimetres long. A big semicircle of radius ${R} centimetres stands on one end and a small semicircle on the other, with a ${g} centimetre gap between them.`,[line([0,0],[L,0]),{k:'arc',c:[R,0],r:R,from:0,to:180},{k:'arc',c:[L-r,0],r,from:0,to:180},{k:'text',at:[0,0],t:'A',dx:-12},{k:'text',at:[L,0],t:'B',dx:12},{k:'side',a:[2*R,0],b:[2*R+g,0],t:`${g} cm`,flip:true,bar:true}]),
   clue:'Take the lengths you know away from the whole line. What is left is one diameter.',start:`The diameter of the big semicircle is 2 × ${R} cm.`,
   steps:[['Find the big diameter.',`2 × ${R} = ${2*R} cm`],['Take it and the gap away from AB.',`${L} − ${2*R} − ${g} = ${2*r} cm`],['Halve the small diameter.',`${2*r} ÷ 2 = ${r} cm`]],
   slips:[{value:2*r,slip:'the diameter was given',say:'That is the diameter. Halve it.'},{value:(L-R-g)/2,slip:'only the radius of the big semicircle was taken away',say:'The big semicircle covers its whole diameter on AB.'},{value:(L-2*R)/2,slip:'the gap was left out',say:`Take away the ${g} cm gap too.`}]});
 }
 const R=m.r.int(6,12),g=m.r.int(1,4),s=2*R+g,h=g+m.r.int(1,R-3),sm=s-R-h;
 return m.ask({context:[`The figure is a square of side ${s} cm. It has two identical big quarter circles at the bottom corners, with a gap of ${g} cm between them.`,`A small quarter circle is at the top left corner. On the left side, there is a gap of ${h} cm between it and the big one below it.`],ask:'Find the radius of the small quarter circle.',answer:sm,unit:'cm',
  picture:figure(`A square of side ${s} centimetres. Two identical big quarter circles are at the bottom corners with a ${g} centimetre gap. A small quarter circle is at the top left corner, with a ${h} centimetre gap on the left side between it and the bottom left one.`,[loop([0,0],[s,0],[s,s],[0,s]),{k:'arc',c:[0,0],r:R,from:0,to:90},{k:'arc',c:[s,0],r:R,from:90,to:180},{k:'arc',c:[0,s],r:sm,from:270,to:360},{k:'side',a:[R,0],b:[R+g,0],t:`${g} cm`,flip:true,bar:true},{k:'side',a:[s,0],b:[s,s],t:`${s} cm`,bar:true},{k:'side',a:[0,R],b:[0,R+h],t:`${h} cm`,bar:true}],'The figure may not be drawn to scale.'),
  clue:'Look along the bottom side for the big radius. Then look down the left side.',start:`Take the ${g} cm gap away from the bottom side. What is left is two big radii.`,
  steps:[['Find the big radius.',`(${s} − ${g}) ÷ 2 = ${R} cm`],['Take the big radius and the gap away from the left side.',`${s} − ${R} − ${h} = ${sm} cm`]],
  slips:[{value:R,slip:'the big radius was given',say:'Now use the left side to find the small radius.'},{value:s-R,slip:'the gap on the left side was left out',say:`Take away the ${h} cm gap too.`},{value:s-R-g,slip:'the bottom gap was used on the left side',say:`The gap on the left side is ${h} cm.`}]});
}

/** A solid drawn from slightly above and to the front, with hidden edges dashed. */
const edge=(a:Pt,b:Pt,hidden:boolean):FigureItem=>({k:'line',p:[a,b],...(hidden?{dash:true,thin:true}:{})});
function faces(m:Maker){
 const v=m.variant(3);let context:string,items:FigureItem[]=[],tri:number,four:number,poly=0,fourName='rectangular',why:string;
 if(v<2){
  const n=m.r.int(3,8),H=m.r.int(11,17),ang=(i:number)=>-90+360*i/n+(n%2?180/n:180/n),base=Array.from({length:n},(_,i):Pt=>{const t=ang(i)*Math.PI/180;return [10*Math.cos(t),4*Math.sin(t)];});
  const front=base.map((_,i)=>Math.sin((ang(i)+180/n)*Math.PI/180)<-1e-6),shape=['triangle','square','5-sided figure','6-sided figure','7-sided figure','8-sided figure'][n-3];
  if(v===0){const top=base.map(p=>add(p,[0,H]));
   base.forEach((p,i)=>{const j=(i+1)%n;items.push(edge(p,base[j],!front[i]),edge(top[i],top[j],false),edge(p,top[i],!front[i]&&!front[(i+n-1)%n]));});
   context=`The solid is a prism. Each of its two ends is a ${shape}. Its side faces are rectangles.`;tri=n===3?2:0;four=n===3?3:n===4?6:n;if(n===4)fourName='square or rectangular';poly=n>4?2:0;why=`There are 2 end faces and ${n} side faces.`;
  }else{const top:Pt=[0,H];
   base.forEach((p,i)=>{const j=(i+1)%n;items.push(edge(p,base[j],!front[i]),edge(p,top,!front[i]&&!front[(i+n-1)%n]));});
   context=`The solid is a pyramid. Its base is a ${shape}.`;tri=n===3?4:n;four=n===4?1:0;poly=n>4?1:0;why=`There is 1 base and ${n} side faces that meet at the top.`;fourName='square';
  }
 }else{
  const two=m.r.int(0,1)===1,w=m.r.int(8,14),F:Pt[]=[[0,0],[w,0],[w,10],[0,10]],B=F.map(p=>add(p,[5,4])),up:Pt=[w/2+2.5,22],down:Pt=[w/2+2.5,-10];
  F.forEach((p,i)=>{const j=(i+1)%4;items.push(edge(p,F[j],false),edge(p,B[i],i===0),edge(B[i],B[j],i===0||i===3||(i===2)));});
  items.push(edge(up,F[3],false),edge(up,F[2],false),edge(up,B[2],false),edge(up,B[3],true));
  if(two)items.push(edge(down,F[0],false),edge(down,F[1],false),edge(down,B[1],false),edge(down,B[0],true));
  context=`The solid is a cuboid with ${two?'a pyramid stuck on its top face and another on its bottom face':'a pyramid stuck on its top face'}. The base of each pyramid fits its face of the cuboid exactly.`;
  tri=two?8:4;four=two?4:5;why=`The cuboid shows ${four} faces, because ${two?'2 faces are':'1 face is'} covered. ${two?'The pyramids have':'The pyramid has'} ${tri} triangles.`;
 }
 const all=tri+four+poly,opts=[0,...(tri?[1]:[]),...(four&&fourName==='rectangular'?[2]:[])],q=m.r.pick(opts),answer=[all,tri,four][q],what=['faces','triangular faces','rectangular faces'][q];
 return m.ask({context:[context],ask:`How many ${what} does the solid have altogether?`,answer,unit:'faces',
  picture:figure(context+' Dashed lines are hidden edges.',items,'Dashed lines are edges you cannot see.'),
  clue:'Count the faces you cannot see as well as the ones you can.',start:'Sort the faces into groups: ends or base first, then the faces around the sides.',
  steps:[[why],[`Count the ${what}.`,q===0&&poly+four>0&&tri>0?`${tri} + ${four+poly} = ${answer}`:`${answer}`]],
  slips:[{value:answer-1,slip:'a hidden face was missed',say:'Turn the solid around in your mind and count the back and bottom faces.'},{value:answer+1,slip:'a face was counted twice, or a covered face was counted',say:'Count only faces on the outside, each one once.'}]});
}

function isosceles(m:Maker){
 const v=m.variant(2),[A,B,C]=['A','B','C'];
 const set=m.until(()=>{
  const a=m.r.int(1,4),b=m.until(()=>m.r.int(1,4),x=>x!==a),turn=turner(m),u=turn([a,b]);
  const same:Pt[]=([[a,b],[-a,b],[a,-b],[-a,-b],[b,a],[-b,a],[b,-a],[-b,-a]] as Pt[]).map(turn).filter(p=>Math.abs(cross(u,p))>1);
  const O:Pt=[0,0],perp:Pt=[u[1],-u[0]];
  const good=m.r.pick(v?same.filter(p=>cross(u,p)*cross(u,perp)<0):same);
  if(v){
   const inside=m.r.pick(same.filter(p=>cross(u,p)*cross(u,perp)>0&&key(p)!==key(perp)));
   const others=([[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,-1],[1,-1],[-1,1]] as Pt[]).map(d=>add(good,d)).filter(p=>cross(u,p)*cross(u,perp)<0&&Math.abs(len(O,p)-len(O,u))>.55);
   return {u,good,perp,wrong:[inside,...m.r.shuffle(others).slice(0,2)]};
  }
  const fromB=add(u,m.r.pick(same.filter(p=>Math.abs(len(O,add(u,p))-len(O,u))>.7)));
  const steps:Pt=[Math.sign(good[0]||1)*(a+b),0],off:Pt=add(good,m.r.pick([[1,1],[-1,1],[1,-1],[-1,-1]] as Pt[]));
  return {u,good,perp,wrong:[fromB,steps,off]};
 },x=>{
  const O:Pt=[0,0],r=len(O,x.u),pts=[O,x.u,x.good,...x.wrong,...(v?[x.perp,add(x.u,x.perp)]:[])];
  return pts.every((p,i)=>pts.every((q,j)=>j<=i||len(p,q)>=1.4))&&x.wrong.every((p,i)=>Math.abs(len(O,p)-r)>.55||(v&&i===0))&&x.wrong.every(p=>!v||Math.abs(len(O,p)-r)>1e-6||cross(x.u,p)*cross(x.u,x.perp)>0);
 });
 const {u,good,perp,wrong}=set,O:Pt=[0,0],names=m.r.shuffle(['P','Q','R','S']),points=[good,...wrong],shape:Pt[]=v?[O,u,add(u,perp),perp]:[O,u];
 const used=[...shape,...points],answer=names[0];
 return m.choose({context:v?[`A square is drawn on side ${A}${B} of a square grid.`,`Triangle ${A}${B}${C} is isosceles with ${A}${B} = ${A}${C}. It does not overlap the square.`]:[`The line ${A}${B} is drawn on a square grid.`,`Triangle ${A}${B}${C} is isosceles with ${A}${B} = ${A}${C}.`],ask:`Which point can be ${C}?`,answer,
  picture:grid(`Line AB on a square grid of dots${v?' with a square drawn on one side of it':''}. Four points P, Q, R and S are marked.`,used,[v?loop(...shape):line(O,u),...points.flatMap((p,i):FigureItem[]=>[{k:'dot',at:p},tag(p,names[i])]),tag(O,A,middle(shape.concat(good))),tag(u,B,middle(shape.concat(good)))]),
  clue:`${C} must be as far from ${A} as ${B} is.`,start:`Count how many squares across and up it takes to go from ${A} to ${B}. Look for the same two counts from ${A}.`,
  steps:[[`From ${A} to ${B} is ${Math.abs(u[0])} across and ${Math.abs(u[1])} up or down.`],[`From ${A} to ${answer} uses the same two counts, ${Math.max(Math.abs(u[0]),Math.abs(u[1]))} and ${Math.min(Math.abs(u[0]),Math.abs(u[1]))}, so ${A}${answer} = ${A}${B}.`],...(v?[[`${answer} is on the other side of ${A}${B} from the square. So ${C} is ${answer}.`] as Step]:[[`So ${C} is ${answer}.`] as Step])],
  slips:[{value:names[1],slip:v?'the triangle would overlap the square':`the wrong side was made equal to ${A}${B}`,say:v?'This triangle would cover part of the square. Try the other side of AB.':`The equal sides are ${A}${B} and ${A}${C}. Measure from ${A}.`},{value:names[2],slip:'the distance was not checked carefully',say:`Count the squares across and up from ${A} again.`}]},names.slice(1));
}
function construct(m:Maker){
 const v=m.variant(2),name=m.r.pick(NAMES),[p,q,r]=m.r.pick(['PQR','ABC','DEF','KLM','XYZ']),side=m.r.int(5,11),n=p+q+r;
 if(v===0){
  const x=m.r.int(35,80),y=m.until(()=>m.r.int(35,80),k=>180-x-k>=30&&180-x-k!==x&&180-x-k!==k),z=180-x-y;
  return m.ask({context:[`${name} wants to draw triangle ${n} with ${p}${q} = ${side} cm, ∠${q}${p}${r} = ${x}° and ∠${p}${r}${q} = ${y}°.`,`${name} draws ${p}${q} first and then uses a protractor at ${p} and at ${q}.`],ask:`What angle should ${name} draw at ${q}?`,answer:z,unit:'°',
   clue:'A protractor at Q needs the angle at Q. The three angles of a triangle add up to 180°.'.replace('Q needs the angle at Q',`${q} needs the angle at ${q}`),start:`Take the two known angles, ${x}° and ${y}°, away from 180°.`,
   steps:[['Add the two known angles.',`${x}° + ${y}° = ${x+y}°`],['Take the sum away from 180°.',`180° − ${x+y}° = ${z}°`]],
   slips:[{value:y,slip:`the angle at ${r} was drawn at ${q}`,say:`${y}° belongs at ${r}. Find the angle at ${q}.`},{value:x+y,slip:'the angles were not taken from 180°',say:'Take that sum away from 180°.'}]});
 }
 const t=2*m.r.int(15,70),base=(180-t)/2;
 return m.ask({context:[`${name} wants to draw triangle ${n} with ${p}${q} = ${side} cm and ${p}${r} = ${q}${r}.`,`∠${p}${r}${q} must be ${t}°. ${name} draws ${p}${q} first.`],ask:`What angle should ${name} draw at ${p}?`,answer:base,unit:'°',
  clue:'In an isosceles triangle, the angles opposite the equal sides are equal.',start:`The angles at ${p} and ${q} are equal. Together they are 180° − ${t}°.`,
  steps:[['Find the sum of the two equal angles.',`180° − ${t}° = ${180-t}°`],['Halve it.',`${180-t}° ÷ 2 = ${base}°`]],
  slips:[{value:180-t,slip:'the sum was not halved',say:'That is both angles together. Halve it.'},{value:t,slip:`the angle at ${r} was drawn at ${p}`,say:`${t}° is at ${r}. Find the angle at ${p}.`}]});
}

function quadOnGrid(m:Maker){
 const v=m.variant(2),names=m.r.shuffle(['P','Q','R','S','T','U']);
 const set=m.until(()=>{
  const a=m.r.int(-3,3),b=m.r.int(-3,3),turn=turner(m),O:Pt=[0,0],u:Pt=[a,b],perp:Pt=[-b+0,a];
  if(v===0){
   const tip:Pt=[Math.round(a/2+b*.8),Math.round(b/2-a*.8)],skew:Pt=add(perp,[Math.sign(a),Math.sign(b)]);
   return {O,u,tip,pairs:[[perp,add(u,perp)],[sub(O,perp),sub(u,perp)],[skew,add(u,skew)]] as Pt[][]};
  }
  const k=m.r.pick([-2,-1,1,2]),n:Pt=[perp[0]*k,perp[1]*k];
  const uu=turn(u),nn=turn(n);
  return {O,u:uu,tip:add(uu,nn),pairs:[[nn],[sub(O,nn)],[add(nn,[Math.sign(uu[0]),Math.sign(uu[1])] as Pt)],[add(uu,add(uu,nn))]] as Pt[][]};
 },x=>{
  const r=len([0,0],x.u);if(r<2)return false;
  const flat=x.pairs.flat(),pts=[x.O,x.u,x.tip,...flat];
  if(v===0){if(r>4.3||Math.abs(cross(x.u,x.tip))<r*1.4)return false;}
  else if(r>4.3||Math.abs(r-len(x.u,x.tip))<.6)return false;
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  return Math.max(...xs)-Math.min(...xs)<=12&&Math.max(...ys)-Math.min(...ys)<=12&&pts.every((p,i)=>pts.every((q,j)=>j<=i||len(p,q)>=1.4));
 });
 const {u,tip,O}=set,pairs=set.pairs,flat=pairs.flat(),labels=flat.map((_,i)=>names[i]),used=[O,u,tip,...flat];
 const marks=flat.flatMap((p,i):FigureItem[]=>[{k:'dot',at:p},tag(p,labels[i])]),mid=middle([O,u,tip]);
 if(v===0){
  const pairName=(i:number)=>[labels[2*i],labels[2*i+1]].sort().join(' and '),answer=pairName(0);
  return m.choose({context:['Triangle ABE is drawn on a square grid.','Square ABCD is drawn on side AB, outside the triangle.'],ask:'Which two points are C and D?',answer,
   picture:grid(`Triangle ABE on a square grid of dots. Six points ${labels.join(', ')} are marked on both sides of AB.`,used,[loop(O,u,tip),...marks,tag(O,'A',mid),tag(u,'B',mid),tag(tip,'E',mid)]),
   clue:'The sides of a square are equal and meet at right angles.',start:'Count the squares across and up from A to B. A side at a right angle swaps the two counts.',
   steps:[[`From A to B is ${Math.abs(u[0])} across and ${Math.abs(u[1])} up or down.`],[`So AD and BC go ${Math.abs(u[1])} across and ${Math.abs(u[0])} up or down, on the side away from E.`],[`The points are ${answer}.`]],
   slips:[{value:pairName(1),slip:'the square was drawn on the triangle side',say:'This square would cover the triangle. Look on the other side of AB.'},{value:pairName(2),slip:'the sides do not meet at a right angle',say:'Those points make a slanted shape. The corners of a square are right angles.'}]},[pairName(1),pairName(2),[labels[0],labels[3]].sort().join(' and ')]);
 }
 const answer=labels[0];
 return m.choose({context:['AB and BC are two sides of a rectangle ABCD on a square grid.'],ask:'Which point is D?',answer,
  picture:grid(`Lines AB and BC on a square grid of dots. Four points ${labels.join(', ')} are marked.`,used,[line(O,u,tip),...marks,tag(O,'A',middle([tip,O])),tag(u,'B',middle([tip,O])),tag(tip,'C',middle([u,O]))]),
  clue:'Opposite sides of a rectangle are parallel and equal.',start:'Count the squares across and up from B to C. Make the same move from A.',
  steps:[[`From B to C is ${Math.abs(tip[0]-u[0])} across and ${Math.abs(tip[1]-u[1])} up or down.`],['Make the same move, in the same direction, from A.'],[`You reach ${answer}, so D is ${answer}.`]],
  slips:[{value:labels[1],slip:'the move from A went the opposite way',say:'Go from A in the same direction as from B to C.'},{value:labels[2],slip:'the move was not exactly the same',say:'Count the squares across and up again.'}]},labels.slice(1));
}

const DIRS=['north','north-east','east','south-east','south','south-west','west','north-west'],STEP:Pt[]=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
const compass=(x:number,y:number,h=1):FigureItem[]=>[{k:'line',p:[[x,y],[x,y+h]],arrow:true},{k:'text',at:[x,y+h],t:'N',dy:12}];
function turnOnMap(m:Maker){
 const v=m.variant(2),name=m.r.pick(NAMES),cw=m.r.int(0,1)===1,n=m.r.int(1,7),way=cw?'clockwise':'anticlockwise',angle=45*n;
 if(v===0){
  const [here,p,q,t,...rest]=m.r.shuffle(['A','B','C','D','E','F','G','H','K','M']);
  const set=m.until(()=>{
   const O:Pt=[m.r.int(0,6),m.r.int(0,6)],on=(d:number,k:number):Pt=>[O[0]+STEP[d][0]*k,O[1]+STEP[d][1]*k];
   const faceP=m.r.int(0,1)===1,from=faceP?1:7,to=(from+(cw?n:8-n))%8;
   const P=on(1,m.r.int(1,3)),Q=on(7,m.r.int(1,3)),T=on(to,m.r.int(1,3));
   const decoys=[0,1,2].map(()=>[m.r.int(0,6),m.r.int(0,6)] as Pt);
   return {O,P,Q,T,decoys,faceP,from,to};
  },x=>{
   const all=[x.O,x.P,x.Q,x.T,...x.decoys];
   if(x.to===1||x.to===7||new Set(all.map(key)).size!==all.length||all.some(a=>a.some(c=>c<0||c>6)))return false;
   const [dx,dy]=STEP[x.to];
   return x.decoys.every(d=>{const vx=d[0]-x.O[0],vy=d[1]-x.O[1];return !(vx*dy-vy*dx===0&&vx*dx+vy*dy>0);});
  });
  const names=[here,p,q,t,...rest.slice(0,3)],pts=[set.O,set.P,set.Q,set.T,...set.decoys],face=set.faceP?p:q;
  return m.choose({context:['The square grid shows the positions of some points.',`${name} stood at a point that is south-west of ${p} and south-east of ${q}.`,`${name} was facing ${face}, and then turned ${angle}° ${way}.`],ask:`Which point did ${name} face in the end?`,answer:t,
   picture:grid(`A square grid with points ${[...names].sort().join(', ')} marked. North is up.`,[[0,0],[6,6],[7,7]],[...pts.flatMap((x,i):FigureItem[]=>[{k:'dot',at:x},tag(x,names[i])]),...compass(7,5.5)]),
   clue:'Find where the person stands first. Then turn from the starting direction.',start:`Look for the point from which ${p} is north-east and ${q} is north-west.`,
   steps:[[`Only point ${here} is south-west of ${p} and south-east of ${q}.`],[`From ${here}, ${face} is ${DIRS[set.from]}.`],[`Turn ${angle}° ${way}. That is ${n} steps of 45°, so ${name} faces ${DIRS[set.to]}.`],[`The point ${DIRS[set.to]} of ${here} is ${t}.`]],
   slips:[{value:set.faceP?q:p,slip:'the turn was not made from the right starting direction',say:`Start by facing ${face}, then turn.`},{value:here,slip:'the standing point was given',say:'That is where the person stands. Now turn and look along the new direction.'}]},[...m.r.shuffle([set.faceP?q:p,face,...rest.slice(0,3)]).filter(x=>x!==t)]);
 }
 const places=m.r.shuffle(['the library','the school','the market','the bus stop','the park','the clinic','the bank','the pool']),to=m.r.int(0,7),from=(to+(cw?8-n:n))%8,wrong=(to+(cw?n:8-n))%8,answer=places[from];
 return m.choose({context:['The map shows 8 places around the point X.',`${name} stood at X. After turning ${angle}° ${way}, ${name} was facing ${places[to]}.`],ask:`Which place was ${name} facing before the turn?`,answer,
  picture:figure(`A map with point X in the middle and north at the top. ${places.map((x,i)=>`The ${x.slice(4)} is ${DIRS[i]} of X`).join('. ')}.`,[{k:'dot',at:[0,0]},{k:'text',at:[0,0],t:'X',dx:13,dy:-9},...STEP.flatMap(([x,y],i):FigureItem[]=>{const at:Pt=[x*10,y*10];return [{k:'dot',at},{k:'text',at,t:places[i].slice(4),dy:y<0?-14:14}];}),...compass(16,8,3)]),
  clue:'To undo a turn, turn the same angle the opposite way.',start:`Face ${places[to]}, then turn ${angle}° ${cw?'anticlockwise':'clockwise'}.`,
  steps:[[`The ${places[to].slice(4)} is ${DIRS[to]} of X.`],[`Turn back ${angle}° ${cw?'anticlockwise':'clockwise'}. That is ${n} steps of 45°, giving ${DIRS[from]}.`],[`The place ${DIRS[from]} of X is ${answer}.`]],
  slips:[{value:places[wrong],slip:'the turn was not reversed',say:'Go back the opposite way from the turn that was made.'},{value:places[to],slip:'the place faced after the turn was given',say:'That is where the turn ended. Turn back to find the start.'}]},[places[wrong],places[to],places[(from+1)%8],places[(from+7)%8]].filter(x=>x!==answer));
}

const COLOURS=['red','blue','green','yellow','white'];
function repeats(m:Maker){
 const v=m.variant(2),cycle=m.until(()=>Array.from({length:m.r.int(4,6)},()=>m.r.pick(COLOURS.slice(0,4))),c=>new Set(c).size>=3&&c[0]!==c[c.length-1]);
 const colour=m.r.pick([...new Set(cycle)]),k=cycle.length,per=cycle.filter(c=>c===colour).length;
 let n:number,context:string[],gap=0,road=0;
 if(v===0){n=m.until(()=>m.r.int(22,120),x=>x%k!==0);const thing=m.r.pick(['beads on a string','flags in a row','tiles in a line','balloons on a fence']);context=[`There are ${n} ${thing}. Their colours repeat in this order: ${cycle.join(', ')}, and so on.`];}
 else{gap=m.r.pick([2,3,4,5]);n=m.until(()=>m.r.int(21,59),x=>x%k!==0);road=gap*(n-1);context=[`Lamps are placed ${gap} m apart along a path ${road} m long, with one lamp at each end.`,`From the start, their colours repeat in this order: ${cycle.join(', ')}, and so on.`];}
 const full=Math.floor(n/k),extra=cycle.slice(0,n%k).filter(c=>c===colour).length,answer=full*per+extra;
 return m.ask({context,ask:v?`How many of the lamps are ${colour}?`:`How many of them are ${colour}?`,answer,
  clue:'Cut the line into full groups of the pattern. Then look at what is left over.',start:v?`First find the number of lamps: count the ${gap} m gaps in ${road} m, then add 1.`:`Count the places in one group of the pattern. Then see how many groups fit into ${n}.`,
  steps:[...(v?[['Find the number of lamps.',`${road} ÷ ${gap} + 1 = ${n}`] as Step]:[]),['Find the number of full groups and the remainder.',`${n} ÷ ${k} = ${full} remainder ${n%k}`],[`Each full group has ${per} ${colour}. In the ${n%k===1?'1 place':`${n%k} places`} left over, the number of ${colour} is ${extra}.`,`${full} × ${per} + ${extra} = ${answer}`]],
  slips:[{value:full*per,slip:'the left-over part was ignored',say:'Count the colours in the remainder too.'},{value:full*per+per,slip:'the remainder was counted as a full group',say:'Only the first few colours of the group are left over.'},...(v?[{value:Math.floor((n-1)/k)*per+cycle.slice(0,(n-1)%k).filter(c=>c===colour).length,slip:'the lamp at the end was missed',say:'There is one more lamp than the number of gaps.'}]:[])]});
}
function arrangement(m:Maker){
 const v=m.variant(3);
 if(v===1){
  const n=m.r.int(8,20),ask=m.r.int(0,2),last=n*n,first=(n-1)*(n-1)+1,answer=[last,first,(first+last)/2][ask],what=['last','first','middle'][ask];
  return m.ask({context:['Counting numbers are arranged in rows as shown in the table. The pattern goes on.'],ask:`What is the ${what} number in Row ${n}?`,answer,
   picture:table('Number pattern',['Row','Numbers'],[[1,'1'],[2,'2, 3, 4'],[3,'5, 6, 7, 8, 9'],[4,'10, 11, 12, 13, 14, 15, 16']]),
   clue:'Look at the last number in each row. It is linked to the row number.',start:`Compare the last numbers 1, 4, 9 and 16 with the row numbers 1, 2, 3 and 4.`,
   steps:[['The last number in a row is the row number times itself.',`Row ${n} ends with ${n} × ${n} = ${last}`],...(ask===0?[['That is the last number.',`${last}`] as Step]:[['The first number is one more than the last number of the row before.',`${n-1} × ${n-1} + 1 = ${first}`] as Step,...(ask===2?[['The middle number is halfway between the first and the last.',`(${first} + ${last}) ÷ 2 = ${answer}`] as Step]:[])])],
   slips:[{value:[2*n-1,(n-1)*(n-1),last][ask],slip:'the pattern was read from the wrong place',say:'Test your rule on Row 3 first. It starts with 5, has 7 in the middle and ends with 9.'},{value:[(n+1)*(n+1),first-1,2*n][ask],slip:'the wrong row was used',say:`Work with Row ${n}.`}]});
 }
 const k=m.r.int(4,6),snake=m.r.int(0,1)===1,d=m.r.pick([1,2,3,5]),cols='ABCDEF'.slice(0,k).split('');
 const value=(row:number,col:number)=>d*((row-1)*k+(snake&&row%2===0?k-1-col:col)+1);
 const picture=table('Number pattern',['Row',...cols],[1,2,3,4].map(r=>[r,...cols.map((_,c)=>value(r,c))]));
 const context=[`The numbers ${d}, ${2*d}, ${3*d} and so on are arranged in columns ${cols[0]} to ${cols[k-1]}. The pattern of rows goes on.`];
 const clue=snake?'The rows change direction: one goes right, the next goes left.':'Each row has the same number of entries, so the last number of each row follows a pattern.';
 const start=`Row 1 ends at ${d*k} and Row 2 adds ${k} more numbers. Find the last number written before the row you need.`;
 const row=m.r.int(9,30),col=m.r.int(0,k-1),before=(row-1)*k*d,x=value(row,col),place=(x-before)/d,back=snake&&row%2===0;
 const stepsFor=(r:number,c:number):Step[]=>{const b=(r-1)*k*d,y=value(r,c),pl=(y-b)/d;return [[`Row ${r} comes after ${r-1} full rows.`,`${r-1} × ${k} × ${d} = ${b}`],[`${snake&&r%2===0?`Row ${r} is filled from ${cols[k-1]} back to ${cols[0]}.`:`Row ${r} is filled from ${cols[0]} to ${cols[k-1]}.`} Column ${cols[c]} is number ${pl} in that row.`,`${b} + ${pl} × ${d} = ${y}`]];};
 if(v===0)return m.ask({context,ask:`What number is in Row ${row}, Column ${cols[col]}?`,answer:x,picture,clue,start,steps:stepsFor(row,col),
  slips:[{value:snake?before+(back?col+1:k-col)*d:x-k*d,slip:snake?'the direction of the row was wrong':'one row too few was counted',say:snake?'Rows 1, 3, 5 go right. Rows 2, 4, 6 go left.':`Count ${row-1} full rows before Row ${row}.`},{value:x+k*d,slip:'one row too many was counted',say:`Only ${row-1} rows come before Row ${row}.`},{value:place*d,slip:'the earlier rows were left out',say:'Add all the numbers in the rows above.'}]});
 const col2=m.until(()=>m.r.int(0,k-1),c=>c!==col),row2=row+m.r.int(1,4),y=value(row2,col2),sum=x+y;
 return m.ask({context,ask:`Find the sum of the number in Row ${row}, Column ${cols[col]} and the number in Row ${row2}, Column ${cols[col2]}.`,answer:sum,picture,clue,start,
  steps:[...stepsFor(row,col),...stepsFor(row2,col2),['Add the two numbers.',`${x} + ${y} = ${sum}`]],
  slips:[{value:y-x,slip:'the numbers were subtracted',say:'Sum means add the two numbers.'},{value:sum-2*k*d,slip:'one row too few was counted each time',say:'Count the full rows above each number again.'}]});
}

const P=(id:string,family:string,from:number[],title:string,objective:string,skillIds:string[],make:Pattern['make']):Pattern=>({id:'p6-'+id,family,from,title,objective,skillIds,make});
const PATTERNS:Pattern[]=[
 P('grid-shape-types','geometry-shapes:F008',[7234],'Name and compare shapes on a square grid','Use grid squares to compare sides and angles and name a shape.',['P5.S.SHAPE.01','P5.S.SHAPE.02'],m=>[gridTriangle,gridRhombus,gridStatements][m.variant(3)](m)),
 P('triangle-type-from-figure','geometry-shapes:F009',[13246,752],'Name a triangle from equal sides in a figure','Use radii and equal sides of shapes to decide the type of a triangle.',['P5.S.SHAPE.01','P5.S.SHAPE.02'],m=>[circleTriangle,rhombusTriangle,squareTriangle][m.variant(3)](m)),
 P('figure-claims','geometry-shapes:F011',[2568,3357],'True, false or cannot tell about a figure','Decide whether a statement about a figure is true, false or impossible to tell.',['P6.S.SHAPE.01'],claims),
 P('quadrilateral-type','geometry-shapes:F010',[3659,12164],'Is it a parallelogram or a trapezium?','Use angles or parallel sides to name a four-sided figure.',['P5.S.SHAPE.02'],m=>m.variant(2)?joinedQuad(m):quadFromAngles(m)),
 P('cube-views-limits','geometry-shapes:F014',[696,13250],'Add or remove cubes and keep the views','Find how many cubes can be added or removed while controlling the views of a solid.',['P5.S.VOL.01'],cubeViews),
 P('radius-from-lengths','geometry-shapes:F032',[1050,5215],'Find a radius from shared lengths','Use square sides and straight lengths to find the radius of a circle part.',['P6.S.CIRCLE.03'],circleLengths),
 P('count-solid-faces','geometry-shapes:F021',[89463,80821],'Count the faces of a solid','Count all the faces of a solid, including the hidden ones.',['P4.S.SOLID.01'],faces),
 P('isosceles-third-point','geometry-shapes:F001',[26971,747],'Pick the third corner of an isosceles triangle','Find the point on a grid that makes two sides of a triangle equal.',['P5.S.SHAPE.01'],isosceles),
 P('triangle-drawing-angle','geometry-shapes:F002',[16408,59387],'Find the angle needed to draw a triangle','Work out the missing angle before drawing a triangle with a protractor.',['P5.S.SHAPE.01','P4.S.ANGLE.03'],construct),
 P('turn-on-map','geometry-shapes:F024',[5176,26505],'Turn and face a place on a map','Find a position on a map and follow or undo a turn.',['P5.S.ANGLE.02'],turnOnMap),
 P('finish-square-rectangle','geometry-shapes:F005',[16797,73010],'Finish a square or rectangle on a grid','Choose the corners that complete a square or a rectangle.',['P4.S.SHAPE.02'],quadOnGrid),
 P('count-in-repeating-line','patterns:F014',[62334,77404],'Count one colour in a repeating line','Count how often a colour appears in a repeating arrangement.',['P4.S.WN.05'],repeats),
 P('numbers-in-rows','patterns:F011',[95932,42419],'Find a number in a table pattern','Use the rule of a number arrangement to find an entry far down the table.',['P4.S.WN.05'],arrangement)];
export default define(6,PATTERNS);
