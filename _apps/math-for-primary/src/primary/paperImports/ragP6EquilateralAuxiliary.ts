import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p6-equilateral-auxiliary-angles',
 level:6,
 title:'Equilateral triangles with equal sides in squares and rhombuses',
 objective:'Find an unknown angle using 60° angles, equal sides, isosceles triangles and special quadrilateral properties',
 skillIds:['P6.S.SHAPE.01','P5.S.SHAPE.02'],
 canonicalPatternId:'p6-equilateral-figures-auxiliary-equal-sides',
};

type V=[number,number];
type Figure=NonNullable<Question['picture']>;
type Poly={names:string[];fill?:string};
type Step=[text:string,equation?:string];
interface Built{context:string[];target:string;answer:number;hint:string;steps:Step[];points:Record<string,V>;polygons:Poly[];lines:[string,string][];caption:string}

const rad=(d:number)=>d*Math.PI/180;
const ROOT3=Math.sqrt(3);
const RHOMBUS_ANGLES=[70,76,80,84,90,96,100,104,110];

function figure(points:Record<string,V>,polygons:Poly[],lines:[string,string][],label:string):Figure{
 const values=Object.values(points),xs=values.map(p=>p[0]),ys=values.map(p=>p[1]);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const scale=Math.min(200/(maxX-minX||1),130/(maxY-minY||1),110);
 const round=(n:number)=>Math.round(n*10)/10;
 const at=(p:V):V=>[round(160+(p[0]-(minX+maxX)/2)*scale),round(100-(p[1]-(minY+maxY)/2)*scale)];
 const spots=Object.fromEntries(Object.entries(points).map(([k,p])=>[k,at(p)])) as Record<string,V>;
 const marks:object[]=[];
 for(const poly of polygons)marks.push({kind:'path',d:poly.names.map((n,i)=>`${i?'L':'M'} ${spots[n][0]} ${spots[n][1]}`).join(' ')+' Z',...(poly.fill?{fill:poly.fill}:{})});
 for(const [a,b] of lines)marks.push({kind:'line',x1:spots[a][0],y1:spots[a][1],x2:spots[b][0],y2:spots[b][1]});
 for(const [name,[x,y]] of Object.entries(spots)){
  const dx=x-160,dy=y-100,len=Math.hypot(dx,dy)||1;
  marks.push({kind:'text',x:round(x+dx/len*12-4),y:round(y+dy/len*12+4),text:name});
 }
 return {type:'batch11-upper',label,marks} as unknown as Figure;
}

/** Equilateral triangle BCE drawn outside a square or rhombus ABCD, on side BC. */
function outside(r:Rng):Built{
 const x=r.pick(RHOMBUS_ANGLES),target=r.pick(['BAE','AEC','EAC']),shape=x===90?'square':'rhombus';
 const base=60-x/2,answer=target==='BAE'?base:target==='AEC'?x/2:30;
 const A:V=[Math.cos(rad(x)),Math.sin(rad(x))];
 const points:Record<string,V>={A,B:[0,0],C:[1,0],D:[1+A[0],A[1]],E:[0.5,-ROOT3/2]};
 const steps:Step[]=[
  [`A ${shape} has four equal sides, and BCE is equilateral. So AB = BC = BE, and triangle ABE is isosceles.`],
  [`Add the angle of the ${shape} at B to the 60° angle of the triangle.`,`∠ABE = ${x}° + 60° = ${x+60}°`],
  [`Triangle ABE has equal sides AB and BE, so its base angles are equal.`,`∠BAE = ∠BEA = (180° − ${x+60}°) ÷ 2 = ${base}°`],
 ];
 if(target==='AEC')steps.push([`Angle BEC is 60°, and ray EA lies inside it. Subtract angle BEA.`,`∠AEC = 60° − ${base}° = ${x/2}°`]);
 if(target==='EAC'){
  steps.push([`Triangle ABC has equal sides AB and BC, so its base angles are equal.`,`∠BAC = (180° − ${x}°) ÷ 2 = ${90-x/2}°`]);
  steps.push([`Ray AE lies inside angle BAC. Subtract angle BAE.`,`∠EAC = ${90-x/2}° − ${base}° = 30°`]);
 }
 return {
  context:[shape==='square'?'ABCD is a square.':`ABCD is a rhombus. Angle ABC = ${x}°.`,'BCE is an equilateral triangle drawn outside the figure, joined to side BC.','A is joined to C and to E.'],
  target,answer,
  hint:target==='AEC'?'Find the base angles of the isosceles triangle first. Then compare angle BEA with the 60° angle BEC.':target==='EAC'?'Find angle BAE and angle BAC. Then subtract.':'AB and BE are equal sides, so look for an isosceles triangle.',
  steps,points,
  polygons:[{names:['A','B','C','D']},{names:['B','C','E'],fill:'#dcefe6'}],
  lines:[['A','C'],['A','E']],
  caption:`A ${shape} ABCD with an equilateral triangle BCE outside it. Not drawn to scale.`,
 };
}

/** Equilateral triangle ABE drawn inside a square or rhombus ABCD, on side AB. */
function inside(r:Rng):Built{
 const x=r.pick(RHOMBUS_ANGLES),target=r.pick(['AED','BEC']),shape=x===90?'square':'rhombus';
 const answer=target==='AED'?120-x/2:30+x/2;
 const D:V=[Math.cos(rad(x)),Math.sin(rad(x))];
 const points:Record<string,V>={A:[0,0],B:[1,0],C:[1+D[0],D[1]],D,E:[0.5,ROOT3/2]};
 const steps:Step[]=target==='AED'?[
  [`A ${shape} has four equal sides, and ABE is equilateral. So AD = AB = AE, and triangle ADE is isosceles.`],
  [`Take the 60° triangle angle away from the ${shape}'s angle at A.`,`∠DAE = ${x}° − 60° = ${x-60}°`],
  [`Triangle ADE has equal sides AD and AE, so its base angles are equal.`,`∠AED = (180° − ${x-60}°) ÷ 2 = ${answer}°`],
 ]:[
  [`A ${shape} has four equal sides, and ABE is equilateral. So BC = BA = BE, and triangle BCE is isosceles.`],
  [`Angles next to each other between the parallel sides add up to 180°.`,`∠ABC = 180° − ${x}° = ${180-x}°`],
  [`Take the 60° triangle angle away from angle ABC.`,`∠EBC = ${180-x}° − 60° = ${120-x}°`],
  [`Triangle BCE has equal sides BC and BE, so its base angles are equal.`,`∠BEC = (180° − ${120-x}°) ÷ 2 = ${answer}°`],
 ];
 return {
  context:[shape==='square'?'ABCD is a square.':`ABCD is a rhombus. Angle DAB = ${x}°.`,'ABE is an equilateral triangle drawn inside the figure, joined to side AB.','E is joined to D and to C.'],
  target,answer,
  hint:target==='AED'?'AD and AE are equal sides. Find angle DAE first.':'BC and BE are equal sides. Find angle EBC first.',
  steps,points,
  polygons:[{names:['A','B','C','D']},{names:['A','B','E'],fill:'#dcefe6'}],
  lines:[['E','D'],['E','C']],
  caption:`A ${shape} ABCD with an equilateral triangle ABE inside it. Not drawn to scale.`,
 };
}

/** Square or rhombus AEFG with equilateral ABE on the other side of AE; D, E, G collinear and BC parallel to DG. */
function trapezium(r:Rng):Built{
 const x=r.pick(RHOMBUS_ANGLES),target=r.pick(['CBE','BGE','CBE']),shape=x===90?'square':'rhombus';
 const G:V=[Math.sin(rad(x)),1-Math.cos(rad(x))],E:V=[0,0],B:V=[-ROOT3/2,0.5],u:V=[E[0]-G[0],E[1]-G[1]];
 const points:Record<string,V>={A:[0,1],B,C:[B[0]+0.8*u[0],B[1]+0.8*u[1]],D:[E[0]+u[0],E[1]+u[1]],E,F:[G[0],G[1]-1],G};
 const answer=target==='BGE'?30:150-x/2;
 const common:Step=[`A ${shape} has four equal sides, and ABE is equilateral. So AG = AE = AB.`];
 const steps:Step[]=target==='BGE'?[
  common,
  [`Join the ${shape}'s angle at A to the 60° triangle angle.`,`∠GAB = ${x}° + 60° = ${x+60}°`],
  [`Triangle ABG has equal sides AG and AB.`,`∠AGB = (180° − ${x+60}°) ÷ 2 = ${60-x/2}°`],
  [`Triangle AGE has equal sides AG and AE.`,`∠AGE = (180° − ${x}°) ÷ 2 = ${90-x/2}°`],
  [`Subtract the smaller angle from the larger angle at G.`,`∠BGE = ${90-x/2}° − ${60-x/2}° = 30°`],
 ]:[
  common,
  [`Triangle AEG has equal sides AE and AG.`,`∠AEG = (180° − ${x}°) ÷ 2 = ${90-x/2}°`],
  [`Add the 60° angle at E of the equilateral triangle.`,`∠BEG = 60° + ${90-x/2}° = ${150-x/2}°`],
  [`D, E and G lie on a straight line and BC is parallel to DG, so angles CBE and BEG are alternate angles and are equal.`,`∠CBE = ∠BEG = ${150-x/2}°`],
 ];
 return {
  context:[shape==='square'?'AEFG is a square.':`AEFG is a rhombus. Angle GAE = ${x}°.`,'ABE is an equilateral triangle. B and G are on opposite sides of AE.','D, E and G lie on a straight line, and BC is parallel to DG.','BCDE is a trapezium. B is joined to G.'],
  target,answer,
  hint:target==='BGE'?'AG, AE and AB are all equal. Compare two isosceles triangles that share the point A.':'Find angle BEG first. Then use the parallel lines BC and DG.',
  steps,points,
  polygons:[{names:['A','E','F','G']},{names:['A','B','E'],fill:'#dcefe6'},{names:['B','C','D','E']}],
  lines:[['G','D'],['B','G']],
  caption:`A ${shape} AEFG, an equilateral triangle ABE and a trapezium BCDE with BC parallel to DG. Not drawn to scale.`,
 };
}

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=(((Math.trunc(seed)+index)%3)+3)%3;
 const built=[outside,inside,trapezium][variant](r);
 return {
  key:`${RAG_PATTERN.id}:${seed}:${index}`,
  prompt:`Find angle ${built.target}.`,
  context:[...built.context,'The figure is not drawn to scale.'],
  answer:String(built.answer),
  unit:'°',
  hint:built.hint,
  explanation:built.steps.map(([text,equation])=>equation?`${text} ${equation}.`:text).join(' '),
  picture:figure(built.points,built.polygons,built.lines,built.caption),
  workedSteps:built.steps.map(([text,equation])=>({text,...(equation?{equation}:{})})),
  proof:built.answer,
 };
}
