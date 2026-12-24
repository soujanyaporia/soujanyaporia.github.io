import {define,type Maker,type Pattern} from './define';
import {apex,figure,polar,type FigureItem,type Pt} from './figure';
import {type Slip,type Step} from '../core/kit';

/** More angle questions: triangle ratios, reflex angles at a corner, and triangles made from radii. */
type Points=Record<string,Pt>;
function draw(label:string,P:Points,lines:string[],marks:FigureItem[]=[],nudge:Record<string,[number,number]>={},under:FigureItem[]=[]){
 const all=Object.values(P),cx=all.reduce((s,p)=>s+p[0],0)/all.length,cy=all.reduce((s,p)=>s+p[1],0)/all.length;
 return figure(label,[...under,...lines.map(l=>({k:'line' as const,p:[...l].map(n=>P[n])})),...marks,
  ...Object.entries(P).map(([t,at])=>{const d=Math.hypot(at[0]-cx,at[1]-cy)||1,[dx,dy]=nudge[t]??[14*(at[0]-cx)/d,14*(at[1]-cy)/d];return {k:'text' as const,at,t,dx,dy};})]);
}
const mark=(P:Points,name:string,t='?'):FigureItem=>({k:'angle',at:P[name[1]],a:P[name[0]],b:P[name[2]],t});
const given=(P:Points,name:string,d:number)=>mark(P,name,`${d}°`);
const same=(P:Points,line:string,n=1):FigureItem=>({k:'equal',a:P[line[0]],b:P[line[1]],n});
const even=(m:Maker,lo:number,hi:number)=>2*m.r.int(lo/2,hi/2);
interface Puzzle {context:string[];ask:string;answer:number;picture?:ReturnType<typeof figure>;clue:string;start:string;steps:Step[];slips:Slip[]}
const solve=(m:Maker,p:Puzzle)=>m.ask({...p,unit:'°',slips:p.slips.filter(s=>Number(s.value)>0&&Number(s.value)<360)});
const s=(value:number,slip:string,say:string):Slip=>({value,slip,say});
const find=(n:string)=>`Find ∠${n}.`;
const skill=['P6.S.SHAPE.01'];
const RATIOS:number[][]=[[1,2,3],[2,3,4],[1,1,2],[2,3,5],[3,4,5],[1,3,5],[1,4,5],[2,3,7],[1,2,6],[3,5,10],[2,2,5],[1,1,4],[1,2,2],[4,5,9]];

const PATTERNS:Pattern[]=[
 {id:'p6-triangle-angle-ratio',family:'angles:F032',from:[86183,14108],title:'Angles of a triangle in a ratio',objective:'Share 180° in a ratio to find the angles of a triangle, and use a square corner when the triangle sits in a square.',skillIds:skill,
  make:m=>{
   const v=m.variant(3),base=m.r.pick(RATIOS),total=base[0]+base[1]+base[2],unit=180/total;
   if(v===0){
    const terms=m.until(()=>m.r.shuffle([...base]),t=>t[0]!==t[1]||t[1]!==t[2]),kind=m.r.pick(['smallest','largest','difference']),ang=terms.map(t=>t*unit),lo=Math.min(...ang),hi=Math.max(...ang);
    const a=kind==='smallest'?lo:kind==='largest'?hi:hi-lo,loT=Math.min(...terms),hiT=Math.max(...terms);
    return solve(m,{context:[`The three angles of a triangle are in the ratio ${terms.join(' : ')}.`],ask:kind==='smallest'?'Find the size of the smallest angle.':kind==='largest'?'Find the size of the largest angle.':'Find the difference between the largest angle and the smallest angle.',answer:a,
     clue:'The three angles of a triangle add up to 180°. Share 180° into equal units.',start:`The ratio has ${terms.join(' + ')} = ${total} units, so 180° is shared into ${total} equal units.`,
     steps:[['Find the total number of units.',`${terms.join(' + ')} = ${total}`],['Find the size of 1 unit.',`180° ÷ ${total} = ${unit}°`],kind==='smallest'?[`The smallest angle has ${loT} ${loT===1?'unit':'units'}.`,`${loT} × ${unit}° = ${a}°`]:kind==='largest'?[`The largest angle has ${hiT} units.`,`${hiT} × ${unit}° = ${a}°`]:[`The difference is ${hiT-loT} ${hiT-loT===1?'unit':'units'}.`,`${hiT-loT} × ${unit}° = ${a}°`]],
     slips:[s(unit,'only one unit was found','That is the size of 1 unit. Multiply it by the number of units the angle has.'),s(kind==='largest'?lo:hi,'the wrong angle was found',kind==='largest'?'That is the smallest angle. Use the largest term of the ratio.':'That is the largest angle. Use the smallest term of the ratio.'),s(180/terms[0],'180° was shared by one term of the ratio','Share 180° by the total number of units, not by one term.')]});}
   const order=m.until(()=>m.r.shuffle([...base]),t=>t[0]*unit<90&&t[1]*unit<90),[ta,tb,tc]=order,at=ta*unit,bt=tb*unit;
   const A:Pt=[0,0],B:Pt=[10,0],E=apex(A,B,at,bt),P:Points={A,B,C:[10,10],D:[0,10],E};
   const askA=v===1;
   return solve(m,{context:['ABCD is a square.','E is a point inside the square.',`The angles of triangle ABE, ∠EAB, ∠EBA and ∠AEB, are in the ratio ${ta} : ${tb} : ${tc}.`],ask:find(askA?'DAE':'CBE'),answer:90-(askA?at:bt),
    picture:draw(`Square ABCD with a point E inside it. AE and BE are joined to make triangle ABE.`,P,['ABCDA','AE','BE'],[mark(P,askA?'DAE':'CBE')],{E:[0,16]}),
    clue:'First find the angles of triangle ABE. Then use the right angle of the square.',start:`Share 180° into ${total} equal units. Then find the angle at ${askA?'A':'B'} in triangle ABE.`,
    steps:[['Find 1 unit.',`180° ÷ ${total} = ${unit}°`],[`Find ∠${askA?'EAB':'EBA'}, which has ${askA?ta:tb} ${(askA?ta:tb)===1?'unit':'units'}.`,`${askA?ta:tb} × ${unit}° = ${askA?at:bt}°`],['Take it from the right angle of the square.',`90° − ${askA?at:bt}° = ${90-(askA?at:bt)}°`]],
    slips:[s(askA?at:bt,'the angle in the triangle was given',`That is ∠${askA?'EAB':'EBA'}. Take it away from 90°.`),s(unit,'only one unit was found','That is 1 unit. Find the angle first, then take it from 90°.'),s(180-(askA?at:bt),'180° was used instead of 90°','The angle at the corner of the square is 90°, not 180°.')]});
  }},
 {id:'p6-reflex-corner-angle',family:'angles:F017',from:[16797,46591],title:'A reflex angle at the corner of a square or rectangle',objective:'Use a reflex angle, the angles around a point, and the right angles of a square or rectangle to find an angle.',skillIds:skill,
  make:m=>{
   if(m.variant(2)===0){
    const x=m.r.int(12,70),r=180+x,sq=8,e=m.r.pick([6,7]),g=m.r.pick([4,5]),C:Pt=[0,0],E=polar(C,e,-x),G=polar(C,g,-x-90),F:Pt=[E[0]+G[0],E[1]+G[1]],P:Points={A:[sq,sq],B:[sq,0],C,D:[0,sq],E,F,G};
    return solve(m,{context:['ABCD is a square.','CEFG is a rectangle.',`The reflex angle GCD is ${r}°.`],ask:find('BCE'),answer:x,
     picture:draw(`A square ABCD and a rectangle CEFG that touch only at the corner C. The reflex angle GCD, which goes round through B and E, is marked as ${r} degrees.`,P,['ABCDA','CEFGC'],[{k:'angle',at:C,a:G,b:P.D,t:`${r}°`,reflex:true,far:90},mark(P,'BCE')],{C:[-12,-12],G:[-6,-14]}),
     clue:'The angles round a point add up to 360°. The square and the rectangle each have a right angle at C.',start:`Find the other angle at C, ∠DCG. The reflex angle ${r}° and ∠DCG make a full turn.`,
     steps:[['Find ∠DCG.',`360° − ${r}° = ${360-r}°`],['The angles round C add up to 360°. The square and the rectangle each take 90°.',`360° − 90° − 90° − ${360-r}° = ${x}°`]],
     slips:[s(360-r,'only the reflex angle was taken from 360°','That is ∠DCG. The reflex angle also includes the two right angles.'),s(r-90,'only one right angle was taken from the reflex angle','The reflex angle goes through both the square and the rectangle. Take away both right angles.')]});}
   const [p,q]=m.until(()=>[m.r.int(20,50),m.r.int(40,70)] as [number,number],([a,b])=>a+b>95&&a+b<=240&&a+b+90<=330),r=90+p+q,B:Pt=[0,0],a=7,c=9,e=m.r.pick([7,8]),E=polar(B,e,90+p),F=polar(B,e*Math.cos(q*Math.PI/180),90+p+q),P:Points={A:[0,a],B,C:[c,0],D:[c,a],E,F};
   return solve(m,{context:['ABCD is a rectangle.',`The reflex angle CBF is ${r}°.`,`∠ABE = ${p}°.`,'Triangle BEF has a right angle at F.'],ask:find('BEF'),answer:90-q,
    picture:draw(`A rectangle ABCD and a triangle BEF that touch only at the corner B. The reflex angle CBF, which goes round through A and E, is ${r} degrees. Angle ABE is ${p} degrees. The triangle has a right angle at F.`,P,['ABCDA','BEFB'],[{k:'angle',at:B,a:P.C,b:F,t:`${r}°`,reflex:true,far:90},given(P,'ABE',p),{k:'angle',at:F,a:E,b:B,right:true},mark(P,'BEF')],{B:[-12,-12]}),
    clue:'The reflex angle is made of the right angle of the rectangle, ∠ABE and ∠EBF.',start:`Take 90° and ${p}° away from the reflex angle ${r}° to find ∠EBF.`,
    steps:[['Find ∠EBF.',`${r}° − 90° − ${p}° = ${q}°`],['The angles of triangle BEF add up to 180°. One angle is a right angle.',`180° − 90° − ${q}° = ${90-q}°`]],
    slips:[s(q,'only ∠EBF was found','That is ∠EBF. Use triangle BEF to find ∠BEF.'),s(360-r,'the reflex angle was taken from 360°','Use the reflex angle itself. It is made of 90°, ∠ABE and ∠EBF.'),s(180-q,'the right angle was not used','Triangle BEF has a right angle at F. Take 90° and ∠EBF from 180°.')]});
  }},
 {id:'p6-circle-radii-triangles',family:'angles:F034',from:[34274,96847],title:'Triangles made from the radii of a circle',objective:'Use equal radii, isosceles triangles and equilateral triangles inside a circle to find an angle.',skillIds:skill,
  make:m=>{
   const v=m.variant(3),O:Pt=[0,0],R=10,ring:FigureItem[]=[{k:'circle',c:O,r:R}],nO:[number,number]=[-12,-12];
   if(v===0){
    const t=m.r.int(12,40),A=polar(O,R,0),B=polar(O,R,60),C=polar(O,R,180-2*t),P:Points={O,A,B,C};
    return solve(m,{context:['O is the centre of the circle.','A, B and C are points on the circle.','AB = AO.',`∠OAC = ${t}°.`],ask:find('OBC'),answer:30+t,
     picture:draw(`A circle with centre O and points A, B and C on it. The lines OA, OB, OC, AB, BC and AC are drawn. Angle OAC is ${t} degrees and AB is equal to AO.`,P,['OA','OB','OC','AB','BC','AC'],[given(P,'OAC',t),same(P,'AB'),same(P,'AO'),mark(P,'OBC')],{O:nO},ring),
     clue:'All radii of a circle are equal. Look for isosceles and equilateral triangles.',start:'AO, BO and CO are all radii. AB = AO as well, so triangle OAB has three equal sides.',
     steps:[['Triangle OAB is equilateral.',`∠AOB = 60°`],['OA = OC, so triangle OAC is isosceles. Find ∠AOC.',`180° − ${t}° − ${t}° = ${180-2*t}°`],['Find ∠BOC.',`${180-2*t}° − 60° = ${120-2*t}°`],['OB = OC, so triangle OBC is isosceles. Share the rest of 180° equally.',`(180° − ${120-2*t}°) ÷ 2 = ${30+t}°`]],
     slips:[s(t,'the base angle of the other triangle was given','That is ∠OCA. Find ∠BOC, then use triangle OBC.'),s(120-2*t,'∠BOC was given','That is ∠BOC. The two base angles of triangle OBC share the rest of 180°.'),s(60+t,'the wrong angles were added','Find ∠BOC first, then share 180° − ∠BOC between the two equal base angles.')]});}
   if(v===1){
    const [d,e]=m.until(()=>[even(m,40,120),even(m,40,120)] as [number,number],([d,e])=>d!==e&&180-(d+e)/2!==90),B=polar(O,R,90),A=polar(O,R,90+d),C=polar(O,R,90-e),P:Points={O,A,B,C},ans=180-(d+e)/2;
    return solve(m,{context:['O is the centre of the circle.','A, B and C are points on the circle.',`∠AOB = ${d}°.`,`∠BOC = ${e}°.`],ask:find('ABC'),answer:ans,
     picture:draw(`A circle with centre O and points A, B and C on it. The lines OA, OB, OC, AB and BC are drawn. Angle AOB is ${d} degrees and angle BOC is ${e} degrees.`,P,['OA','OB','OC','AB','BC'],[given(P,'AOB',d),given(P,'BOC',e),mark(P,'ABC')],{O:[0,-14]},ring),
     clue:'OA, OB and OC are radii, so they are equal. Triangles OAB and OBC are isosceles.',start:'Find ∠OBA in triangle OAB. Then find ∠OBC in triangle OBC.',
     steps:[['OA = OB, so triangle OAB is isosceles. Find ∠OBA.',`(180° − ${d}°) ÷ 2 = ${90-d/2}°`],['OB = OC, so triangle OBC is isosceles. Find ∠OBC.',`(180° − ${e}°) ÷ 2 = ${90-e/2}°`],['∠ABC is made of ∠OBA and ∠OBC.',`${90-d/2}° + ${90-e/2}° = ${ans}°`]],
     slips:[s(90-d/2,'only ∠OBA was found','That is ∠OBA. Find ∠OBC too and add them.'),s(90-e/2,'only ∠OBC was found','That is ∠OBC. Find ∠OBA too and add them.'),s(360-d-e,'the angles at O were used','∠ABC is at B. Use the two isosceles triangles to find the angles at B.')]});}
   const cc=even(m,20,80),A=polar(O,R,0),B=polar(O,R,60),C=polar(O,R,60+cc),P:Points={O,A,B,C};
   return solve(m,{context:['O is the centre of the circle.','A, B and C are points on the circle.','AB = AO.',`∠BOC = ${cc}°.`],ask:find('OCA'),answer:60-cc/2,
    picture:draw(`A circle with centre O and points A, B and C on it. The lines OA, OB, OC, AB and AC are drawn. AB is equal to AO. Angle BOC is ${cc} degrees.`,P,['OA','OB','OC','AB','AC'],[given(P,'BOC',cc),same(P,'AB'),same(P,'AO'),mark(P,'OCA')],{O:nO},ring),
    clue:'OA, OB and OC are radii, so they are equal. AB is equal to them too.',start:'OA = OB = AB, so triangle OAB has three equal sides.',
    steps:[['Triangle OAB is equilateral.',`∠AOB = 60°`],['Find ∠AOC.',`60° + ${cc}° = ${60+cc}°`],['OA = OC, so triangle OAC is isosceles. Share the rest of 180° equally.',`(180° − ${60+cc}°) ÷ 2 = ${60-cc/2}°`]],
    slips:[s(60+cc,'∠AOC was given','That is ∠AOC. The two base angles of triangle OAC share the rest of 180°.'),s(60,'only the equilateral triangle was used','That is ∠OAB. Find ∠AOC, then use triangle OAC.'),s(90-cc/2,'∠BOC was left out','∠AOC is ∠AOB + ∠BOC, which is more than ∠BOC.')]});
  }},
];
export default define(6,PATTERNS);
