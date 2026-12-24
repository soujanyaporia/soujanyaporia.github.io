import {define,type Maker,type Pattern} from './define';
import {figure,polar,type FigureItem,type Pt} from './figure';
import {NAMES,type Slip,type Step} from '../core/kit';

/** Angles: drawing with a protractor, turning at a place on a map, and two angles with a total and a difference. */
const skill=['P4.S.ANGLE.01'];
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});

/** A protractor with centre B and baseline BA, and four dots on rays through B. Dots are named P, Q, R and S. */
function protractor(side:'right'|'left',dots:number[]){
 const R=2.2,sign=side==='right'?1:-1,items:FigureItem[]=[];
 items.push({k:'arc',c:[0,0],r:R,from:0,to:180},{k:'line',p:[[-R-.7,0],[R+.7,0]]});
 for(let d=0;d<=180;d+=10){
  const long=d%20===0;
  items.push({k:'line',p:[polar([0,0],R-(long?.24:.14),d),polar([0,0],R,d)],thin:true});
  if(long){
   const end=d===0||d===180;
   items.push({k:'text',at:polar([0,0],R+.3,d),t:String(side==='right'?d:180-d),dy:end?10:0});
   items.push({k:'text',at:polar([0,0],R-.5,d),t:String(side==='right'?180-d:d),dy:end?10:0});
  }
 }
 // `from` is the angle from BA; the dot sits on the ray that far round from BA.
 const names=['P','Q','R','S'];
 dots.forEach((from,i)=>{
  const dir=side==='right'?from:180-from,at=polar([0,0],R+.9,dir);
  items.push({k:'line',p:[polar([0,0],R,dir),at],dash:true,thin:true},{k:'dot',at},{k:'text',at,t:names[i],dx:14*Math.cos(dir*Math.PI/180),dy:14*Math.sin(dir*Math.PI/180)});
 });
 items.push({k:'dot',at:[0,0]},{k:'text',at:[0,0],t:'B',dy:-14},{k:'dot',at:[sign*(R+.7),0]},{k:'text',at:[sign*(R+.7),0],t:'A',dy:-14});
 return items;
}
const ordered=(a:number[])=>a.slice().sort((x,y)=>x-y);

const drawAngle=(m:Maker)=>{
 const name=m.r.pick(NAMES),side:'right'|'left'=m.variant(2)?'left':'right';
 const set=m.until(()=>{
  const theta=10*m.r.int(3,15),pool=[10,20,30,40,50,60,70,80,100,110,120,130,140,150,160,170],extra=m.r.shuffle(pool.filter(x=>x!==theta&&x!==180-theta)).slice(0,2);
  return {theta,all:[theta,180-theta,...extra]};
 },x=>x.theta!==90&&ordered(x.all).every((v,i,a)=>i===0||v-a[i-1]>=20));
 const order=m.r.shuffle(set.all),names=['P','Q','R','S'],answer=names[order.indexOf(set.theta)],mirror=names[order.indexOf(180-set.theta)];
 const where=side==='right'?'on the right':'on the left';
 return m.choose({ask:`Which dot should ${name} mark so that ∠ABC is ${set.theta}°?`,answer,
  context:[`${name} puts the centre of a protractor on B, with the baseline along line BA. A is ${where} of B.`,`${name} will mark a dot for C and then draw the line BC.`],
  picture:figure(`A protractor with its centre at B and its baseline along BA, where A is ${where} of B. Both scales are marked every 20°, with a small mark every 10°. Four dots P, Q, R and S lie beyond the scale on different rays from B.`,protractor(side,order)),
  clue:'Start counting from the 0° on the side of A, and read the scale that begins there.',
  start:`Find the scale that has 0° at A. Follow it round to ${set.theta}°.`,
  steps:[[`Choose the scale that starts at 0° on the side of A, which is ${where}.`,side==='right'?'outer scale':'inner scale'],[`Follow that scale from A until it reads ${set.theta}°.`,`${set.theta}°`],['Pick the dot on that ray.',answer]],
  slips:[s(mirror,'the wrong scale was read',`That dot is ${180-set.theta}° from BA. It reads ${set.theta}° on the scale that starts at the other end.`)]},names.filter(n=>n!==answer));
};

type G=[number,number];
const DIRV:G[]=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const dirIndex=(a:G,b:G)=>{const dx=b[0]-a[0],dy=b[1]-a[1];if(!dx&&!dy)return -1;if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return -1;return DIRV.findIndex(v=>v[0]===Math.sign(dx)&&v[1]===Math.sign(dy));};
const LETTERS=['A','B','C','D','E','F'];
const bearing=(a:G,b:G)=>(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI+720)%360;
const lookFrom=(p:G[],x:number,f:number,c:number,k:number,cw:boolean)=>{
 if(x===f||x===c||f===c)return false;
 const gap=((bearing(p[x],p[c])-bearing(p[x],p[f])-(cw?-1:1)*45*k)%360+720)%360;
 return gap<1e-6||gap>360-1e-6;
};
const observer=(m:Maker)=>{
 const name=m.r.pick(NAMES),cw=m.variant(2)===0,k=m.r.pick([1,2,3]),turn=45*k,N=7;
 const found=m.until(()=>{
  const x:G=[m.r.int(0,N),m.r.int(0,N)],d=m.r.int(0,7),d2=((cw?d-k:d+k)%8+8)%8,l1=m.r.int(1,5),l2=m.r.int(1,5);
  const f:G=[x[0]+DIRV[d][0]*l1,x[1]+DIRV[d][1]*l1],c:G=[x[0]+DIRV[d2][0]*l2,x[1]+DIRV[d2][1]*l2];
  const inside=(p:G)=>p[0]>=0&&p[0]<=N&&p[1]>=0&&p[1]<=N;
  if(!inside(f)||!inside(c))return null;
  const used=new Set([x,f,c].map(p=>p.join())),more:G[]=[];
  for(let i=0;i<40&&more.length<3;i++){const p:G=[m.r.int(0,N),m.r.int(0,N)];if(!used.has(p.join())){used.add(p.join());more.push(p);}}
  if(more.length<3)return null;
  return {pts:[x,f,c,...more]};
 },v=>{
  if(!v)return false;
  const p=v.pts,fits=p.map((_,i)=>lookFrom(p,i,1,2,k,cw)).filter(Boolean).length;
  const onRay=(a:G,b:G,q:G)=>{const i=dirIndex(a,b);return dirIndex(a,q)===i&&Math.hypot(q[0]-a[0],q[1]-a[1])<Math.hypot(b[0]-a[0],b[1]-a[1]);};
  return fits===1&&![3,4,5].some(i=>onRay(p[0],p[1],p[i])||onRay(p[0],p[2],p[i]));
 })!;
 const order=m.r.shuffle([0,1,2,3,4,5]),letter=(i:number)=>LETTERS[order.indexOf(i)],pts=found.pts;
 const other=pts.map((_,i)=>i).filter(i=>lookFrom(pts,i,1,2,k,!cw));
 const items:FigureItem[]=[];
 for(let i=0;i<=N;i++)items.push({k:'line',p:[[i,0],[i,N]],thin:true},{k:'line',p:[[0,i],[N,i]],thin:true});
 items.push({k:'line',p:[[-1.2,N-1.5],[-1.2,N]],arrow:true},{k:'text',at:[-1.2,N],t:'N',dy:12});
 pts.forEach((p,i)=>items.push({k:'dot',at:p},{k:'text',at:p,t:letter(i),dx:10,dy:10}));
 const answerLetter=letter(0),F=letter(1),C=letter(2),way=cw?'clockwise':'anticlockwise';
 const wrongLetters=[3,4,5].map(letter);
 return m.choose({ask:`Which place is ${name} at?`,answer:answerLetter,
  context:['The map shows six places on a grid. The arrow N points north.',`${name} is at one of the places and is facing ${F}. After turning ${turn}° ${way}, ${name} is facing ${C}.`],
  picture:figure('A square grid with six places marked by dots and named A to F. An arrow at the top left points north, which is up the page.',items),
  clue:'Try each place. Stand there, face the first place, turn the stated angle, and see whether you face the second place.',
  start:`${turn}° is ${k} ${k===1?'eighth':'eighths'} of a full turn: each move between neighbouring compass points is 45°.`,
  steps:[[`From ${answerLetter}, ${F} lies along one of the 8 compass directions.`,`facing ${F}`],[`Turn ${turn}° ${way}, which is ${k} ${k===1?'step':'steps'} of 45°.`,`${k} × 45° = ${turn}°`],[`Now ${C} is straight ahead, so ${name} is at ${answerLetter}.`,answerLetter]],
  slips:other.filter(i=>i!==0).slice(0,1).map(i=>s(letter(i),'the turn was made the wrong way round',`From ${letter(i)}, ${C} would be reached by turning the other way. Check ${way}.`))},[...wrongLetters,letter(1),letter(2)]);
};

const sumDifference=(m:Maker)=>{
 const v=m.variant(4),straight=v>=2,total=straight?180:90,askBig=v%2===1,flip=m.r.int(0,1)===1;
 const small=m.r.int(straight?4:2,straight?16:4)*(straight?5:5)*1;
 const sm=Math.min(small,total/2-5),big=total-sm,diff=big-sm;
 // sm is a multiple of 5 so that the difference is too
 const [a,b]=straight?['AOC','COB']:['ABD','DBC']; // drawn with a fixed split, so the figure shows no size
 const P:Record<string,Pt>=straight?{A:[-5,0],B:[5,0],O:[0,0],C:polar([0,0],5,90)}:{A:[0,5],B:[0,0],C:[5,0],D:polar([0,0],5,45)};
 const lines=straight?['AB','OC']:['BA','BC','BD'];
 const items:FigureItem[]=lines.map(l=>({k:'line' as const,p:[...l].map(n=>P[n])}));
 const centre=straight?P.O:P.B;
 if(!straight)items.push({k:'angle',at:P.B,a:P.A,b:P.C,right:true});
 Object.entries(P).forEach(([t,at])=>{const dx=at[0]-centre[0],dy=at[1]-centre[1],d=Math.hypot(dx,dy)||1;items.push({k:'text',at,t,dx:t===(straight?'O':'B')?0:16*dx/d,dy:t===(straight?'O':'B')?-14:16*dy/d});});
 const bigName=flip?a:b,smallName=flip?b:a,asked=askBig?bigName:smallName,pair=(n:string)=>`∠${n}`;
 const hold=straight?'AOB is a straight line.':'ABC is a right angle.',more=m.r.int(0,1)===1;
 const rel=more?`${pair(bigName)} is ${diff}° more than ${pair(smallName)}.`:`${pair(smallName)} is ${diff}° less than ${pair(bigName)}.`;
 const steps:Step[]=[[`The two angles make ${total}°. Take the extra ${diff}° away and what is left is two equal angles.`,`${total}° − ${diff}° = ${total-diff}°`],[`Share it equally to find the smaller angle.`,`${total-diff}° ÷ 2 = ${sm}°`]];
 if(askBig)steps.push([`The bigger angle is ${diff}° more.`,`${sm}° + ${diff}° = ${big}°`]);
 return m.ask({ask:`Find ${pair(asked)}.`,answer:askBig?big:sm,unit:'°',
  context:[`The figure is not drawn to scale. ${hold}`,rel],
  picture:figure(straight?'A straight line AB with a point O on it. A line OC goes from O upwards, making two angles, AOC and COB.':'A right angle ABC with a line BD inside it, dividing it into angles ABD and DBC.',items),
  clue:'Draw a bar for each angle. The longer bar is the shorter bar plus the difference.',
  start:`Together the two angles make ${total}°. Take ${diff}° off, then share what is left equally.`,
  steps,slips:[s(total-diff,'the difference was taken off but the answer was not shared','That is the two equal parts together. Share it between the two angles.'),s(askBig?sm:big,askBig?'the smaller angle was given':'the larger angle was given',askBig?'That is the smaller angle. The question asks for the larger one.':'That is the larger angle. The question asks for the smaller one.'),s(total/2,'the angle was halved without using the difference',`The two angles are not equal: one is ${diff}° bigger.`)]});
};

const PATTERNS:Pattern[]=[
 {id:'p4-draw-angle-pick-dot',family:'angles:F001',from:[28574,94411],title:'Choose the dot to draw an angle with a protractor',objective:'Use the correct protractor scale, starting from 0° on the base line, to find where to mark an angle.',skillIds:['P4.S.ANGLE.03','P4.S.ANGLE.02'],make:drawAngle},
 {id:'p4-observer-turn-grid',family:'angles:F018',from:[38052],title:'Find where someone stands from two places they face',objective:'Use a turn in degrees between two compass directions to find where a person is standing on a map.',skillIds:['P4.S.ANGLE.01'],make:observer},
 {id:'p4-angles-total-difference',family:'angles:F013',from:[76333,114723],title:'Two angles from their total and difference',objective:'Use the total of two angles and how much bigger one is to find each angle.',skillIds:skill,make:sumDifference},
];
export default define(4,PATTERNS);
