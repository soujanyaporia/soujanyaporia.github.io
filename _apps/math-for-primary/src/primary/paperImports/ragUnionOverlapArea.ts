import {Rng,hashString} from '../../engine/random';
import type {Question,Picture} from '../generate';
import type {Batch11UpperMark,Batch11UpperPicture} from './batch11UpperPicture';

export const RAG_PATTERN={
 id:'p6-rag-union-overlap-area',
 level:6,
 title:'Union and overlap area accounting',
 objective:'Use the areas of two identical shapes, their overlap and the combined area to find a missing region.',
 skillIds:['P5.S.AREA.02','P5.S.AREA.03'],
 canonicalPatternId:'p6-union-overlap-area-accounting',
};

type Parts={context:string[];prompt:string;answer:number;hint:string;steps:string[];picture:Picture};
const SHADE='#cce8dc';
const line=(x1:number,y1:number,x2:number,y2:number):Batch11UpperMark=>({kind:'line',x1,y1,x2,y2});
const text=(x:number,y:number,text:string):Batch11UpperMark=>({kind:'text',x,y,text});
const path=(d:string,fill?:string):Batch11UpperMark=>({kind:'path',d,fill});
const fig=(label:string,marks:Batch11UpperMark[])=>({type:'batch11-upper',label,marks} satisfies Batch11UpperPicture) as unknown as Picture;
const p1=(n:number)=>Number(n.toFixed(1));
const outline=(points:[number,number][])=>`M ${points.map(([x,y])=>`${p1(x)} ${p1(y)}`).join(' L ')} Z`;
const dashed=(x1:number,y1:number,x2:number,y2:number):Batch11UpperMark[]=>{
 const n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/8));
 return Array.from({length:n},(_,i)=>{const a=(i+.15)/n,b=(i+.65)/n;return line(x1+(x2-x1)*a,y1+(y2-y1)*a,x1+(x2-x1)*b,y1+(y2-y1)*b);});
};

/** Two identical right-angled triangles overlap; the total unshaded area is given. */
function rightTriangles(r:Rng):Parts{
 let a=0,b=0;
 do{a=r.int(6,16);b=r.int(5,14);}while(a===b||(a===12&&b===7)||(a===7&&b===12));
 const o=r.int(2,Math.floor(a*b/8)),area=a*b/2,unshaded=a*b-2*o;
 const w=Math.sqrt(4*o*b/a),x0=b-w,sc=Math.min(215/(2*b-w),150/a),ox=50,oy=175;
 const X=(x:number)=>ox+sc*x,Y=(y:number)=>oy-sc*y;
 const nx=(b+x0)/2,ny=a*w/(2*b);
 const marks:Batch11UpperMark[]=[
  path(outline([[X(x0),Y(0)],[X(b),Y(0)],[X(nx),Y(ny)]]),SHADE),
  line(X(0),Y(0),X(x0+b),Y(0)),line(X(0),Y(0),X(0),Y(a)),line(X(0),Y(a),X(b),Y(0)),
  line(X(x0+b),Y(0),X(x0+b),Y(a)),line(X(x0),Y(0),X(x0+b),Y(a)),
  path(`M ${p1(X(0))} ${p1(Y(0)-10)} L ${p1(X(0)+10)} ${p1(Y(0)-10)} L ${p1(X(0)+10)} ${p1(Y(0))}`),
  path(`M ${p1(X(x0+b)-10)} ${p1(Y(0))} L ${p1(X(x0+b)-10)} ${p1(Y(0)-10)} L ${p1(X(x0+b))} ${p1(Y(0)-10)}`),
  text(X(0)-44,Y(a/2)+4,`${a} cm`),text(X(b/2)-14,Y(0)+20,`${b} cm`),text(X(x0+b)+6,Y(a/2)+4,`${a} cm`),
 ];
 return {
  context:[
   `Two identical right-angled triangles overlap. The two sides that meet at the right angle of each triangle are ${a} cm and ${b} cm.`,
   `The overlapping part is shaded. The parts that are not shaded have a total area of ${unshaded} cm².`,
  ],
  prompt:'Find the area of the shaded part.',
  answer:o,
  hint:'The shaded part belongs to both triangles, so adding the two triangles counts it twice.',
  steps:[
   `Each triangle has area ½ × ${a} × ${b} = ${area} cm².`,
   `Together the two triangles have area ${a*b} cm². The shaded part is inside both triangles, so ${a*b} cm² counts it twice.`,
   `The unshaded parts leave out both copies of the shaded part: ${a*b} − ${unshaded} = ${2*o} cm² is two shaded parts.`,
   `One shaded part = ${2*o} ÷ 2 = ${o} cm².`,
  ],
  picture:fig(`Two identical right-angled triangles with sides ${a} cm and ${b} cm at the right angle overlap; the overlap is shaded and the unshaded parts have total area ${unshaded} square centimetres.`,marks),
 };
}

/** Two identical triangles stand on one base and overlap; the whole-shape area is given. */
function sharedBase(r:Rng):Parts{
 let b=8,h=18,k=3;
 for(let i=0;i<500;i++){
  const cb=r.int(4,16),ch=r.int(6,30),ck=r.pick([3,4,6]);
  if(cb*ch%2===0&&(cb*ch/2)%ck===0&&!(cb===7&&ch===24)){b=cb;h=ch;k=ck;break;}
 }
 const A=b*h/2,o=A/k,union=b*h-o,s=b*(k===3?0.5:k===4?1:2);
 const sc=Math.min(240/(b+2*s),130/h),ox=48+sc*s,oy=165;
 const X=(x:number)=>ox+sc*x,Y=(y:number)=>oy-sc*y;
 const ny=h*b/(2*(b+s));
 const marks:Batch11UpperMark[]=[
  path(outline([[X(0),Y(0)],[X(b/2),Y(ny)],[X(b),Y(0)]]),SHADE),
  line(X(0),Y(0),X(b),Y(0)),line(X(-s),Y(h),X(0),Y(0)),line(X(-s),Y(h),X(b),Y(0)),
  line(X(b+s),Y(h),X(0),Y(0)),line(X(b+s),Y(h),X(b),Y(0)),
  ...dashed(X(-s),Y(h),X(-s),Y(0)),...dashed(X(-s),Y(0),X(0),Y(0)),
  path(`M ${p1(X(-s)+9)} ${p1(Y(0))} L ${p1(X(-s)+9)} ${p1(Y(0)-9)} L ${p1(X(-s))} ${p1(Y(0)-9)}`),
  text(X(-s)-42,Y(h/2)+4,`${h} cm`),text(X(b/2)-14,Y(0)+30,`${b} cm`),
  text(X(0)-4,Y(0)+14,'J'),text(X(b)+2,Y(0)+14,'K'),text(X(-s)-4,Y(h)-6,'L'),text(X(b+s)-2,Y(h)-6,'M'),text(X(b/2)-3,Y(ny)-6,'N'),
 ];
 return {
  context:[
   `Triangle JKL and triangle JKM are identical. JK is a straight line, ${b} cm long.`,
   `The height of each triangle, measured at right angles to line JK, is ${h} cm.`,
   `The triangles overlap in triangle JNK. The whole shape JLNMK has an area of ${union} cm².`,
  ],
  prompt:'Find the area of triangle JNK.',
  answer:o,
  hint:'Add the areas of the two identical triangles. The overlap is counted twice, so compare with the whole shape.',
  steps:[
   `One triangle has area ½ × ${b} × ${h} = ${A} cm².`,
   `Two identical triangles add to ${b*h} cm². The overlap is counted twice here but only once in the whole shape.`,
   `Overlap = ${b*h} − ${union} = ${o} cm².`,
  ],
  picture:fig(`Triangles JKL and JKM stand on base JK of ${b} cm and each has height ${h} cm. They overlap in shaded triangle JNK. The whole shape JLNMK has area ${union} square centimetres.`,marks),
 };
}

/** Two identical squares share a corner; the tilted one crosses a side at a common midpoint. */
function tiltedSquares(r:Rng):Parts{
 const s=r.pick([8,10,12,14,18,20,22,24]),sq=s*s,half=s/2,tri=s*half/2,overlap=2*tri,total=2*sq-overlap;
 const k=110,ox=95,oy=170;
 const X=(x:number)=>ox+k*x,Y=(y:number)=>oy-k*y;
 const P:[number,number]=[0,0],Q:[number,number]=[1,0],R:[number,number]=[1,1],S:[number,number]=[0,1];
 const Xp:[number,number]=[0.8,0.6],Yp:[number,number]=[0.2,1.4],Zp:[number,number]=[-0.6,0.8],M:[number,number]=[0.5,1];
 const seg=(a:[number,number],b:[number,number])=>line(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]));
 const marks:Batch11UpperMark[]=[
  path(outline([[X(P[0]),Y(P[1])],[X(Xp[0]),Y(Xp[1])],[X(M[0]),Y(M[1])],[X(S[0]),Y(S[1])]]),SHADE),
  seg(P,Q),seg(Q,R),seg(R,S),seg(S,P),seg(P,Xp),seg(Xp,Yp),seg(Yp,Zp),seg(Zp,P),
  text(X(0)-14,Y(0)+14,'P'),text(X(1)+4,Y(0)+14,'Q'),text(X(1)+4,Y(1)-2,'R'),text(X(0)-14,Y(1)-2,'S'),
  text(X(0.8)+6,Y(0.6)+4,'X'),text(X(0.2)-4,Y(1.4)-6,'Y'),text(X(-0.6)-14,Y(0.8)+4,'Z'),text(X(0.5)+6,Y(1)+14,'M'),
  text(X(0.5)-14,Y(0)+20,`${s} cm`),
 ];
 return {
  context:[
   `Square PQRS has sides of ${s} cm. A second square PXYZ is identical to it and shares corner P, with X inside square PQRS.`,
   'Side XY crosses side SR at M. M is the midpoint of SR and also the midpoint of XY.',
  ],
  prompt:'What is the total area covered by the two squares together?',
  answer:total,
  hint:'Find the overlap by splitting it into two right-angled triangles, then subtract it once from the two square areas.',
  steps:[
   `Each square has area ${s} × ${s} = ${sq} cm², so the two squares add to ${2*sq} cm².`,
   `Split the shaded overlap PXMS into triangle PSM and triangle PXM. Each has a right angle, with sides ${s} cm and ${half} cm around it.`,
   `Each triangle has area ½ × ${s} × ${half} = ${tri} cm², so the overlap is ${overlap} cm².`,
   `Total area covered = ${2*sq} − ${overlap} = ${total} cm².`,
  ],
  picture:fig(`Square PQRS with sides ${s} cm and an identical square PXYZ sharing corner P. Side XY crosses SR at M, the midpoint of both sides. The overlap PXMS is shaded.`,marks),
 };
}

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant=(((Math.floor(seed)+index)%3)+3)%3;
 const parts=variant===0?rightTriangles(r):variant===1?sharedBase(r):tiltedSquares(r);
 return {
  key:`${RAG_PATTERN.id}:${seed}:${index}`,
  context:parts.context,
  prompt:parts.prompt,
  answer:String(parts.answer),
  unit:'cm²',
  hint:parts.hint,
  explanation:parts.steps.join(' '),
  workedSteps:parts.steps.map(t=>({text:t})),
  picture:parts.picture,
 };
}
