import {define,type Maker,type Pattern} from './define';
import {apex,figure,polar,type FigureItem,type Pt} from './figure';
import {NAMES,type Slip,type Step} from '../core/kit';

/** Angles in composite figures. Every drawing is built from the question's own angles. */
type Points=Record<string,Pt>;
/** Named points, the lines that join them, and the angle marks. Letters sit away from the middle unless nudged. */
function draw(label:string,P:Points,lines:string[],marks:FigureItem[]=[],nudge:Record<string,[number,number]>={},under:FigureItem[]=[]){
 const all=Object.values(P),cx=all.reduce((s,p)=>s+p[0],0)/all.length,cy=all.reduce((s,p)=>s+p[1],0)/all.length;
 return figure(label,[...under,...lines.map(l=>({k:'line' as const,p:[...l].map(n=>P[n])})),...marks,
  ...Object.entries(P).map(([t,at])=>{const d=Math.hypot(at[0]-cx,at[1]-cy)||1,[dx,dy]=nudge[t]??[14*(at[0]-cx)/d,14*(at[1]-cy)/d];return {k:'text' as const,at,t,dx,dy};})]);
}
/** Mark the angle named by three letters, for example 'ABC' (the angle at B). */
const mark=(P:Points,name:string,t='?'):FigureItem=>({k:'angle',at:P[name[1]],a:P[name[0]],b:P[name[2]],t});
const given=(P:Points,name:string,d:number)=>mark(P,name,`${d}°`);
const corner=(P:Points,name:string):FigureItem=>({k:'angle',at:P[name[1]],a:P[name[0]],b:P[name[2]],right:true});
const same=(P:Points,line:string,n=1):FigureItem=>({k:'equal',a:P[line[0]],b:P[line[1]],n});
const square=():Points=>({A:[0,10],B:[10,10],C:[10,0],D:[0,0]});
const even=(m:Maker,lo:number,hi:number)=>2*m.r.int(lo/2,hi/2);
interface Puzzle {context:string[];ask:string;answer:number;picture:ReturnType<typeof figure>;clue:string;start:string;steps:Step[];slips:Slip[]}
const solve=(m:Maker,p:Puzzle)=>m.ask({...p,unit:'°',slips:p.slips.filter(s=>Number(s.value)>0&&Number(s.value)<360)});
const s=(value:number,slip:string,say:string):Slip=>({value,slip,say});
const find=(n:string)=>`Find ∠${n}.`;

const skill=['P6.S.SHAPE.01'];
const PATTERNS:Pattern[]=[
 {id:'p6-square-equal-side-angle',family:'angles:F020',from:[3370],title:'Isosceles triangle inside a square',objective:'Use equal sides and the right angles of a square to find an angle.',skillIds:skill,
  make:m=>{
   const v=m.variant(3),t=even(m,28,68),P:Points={...square(),F:polar([10,0],10,180-t)};
   const context=['ABCD is a square.','CF = CD.'];
   const base=[corner(P,'DAB'),same(P,'CF'),same(P,'CD')],label=`Square ABCD with a point F inside it. CF is equal to CD.`;
   const nudge={F:[-13,9] as [number,number]};
   if(v===0){const bcf=90-t,x=(180-bcf)/2;return solve(m,{context:[...context,`∠DCF = ${t}°.`],ask:find('BFC'),answer:x,
    picture:draw(`${label} Lines CF, BF and DF are drawn. Angle DCF is ${t} degrees.`,P,['ABCDA','BFC','DF'],[...base,given(P,'DCF',t),mark(P,'BFC')],nudge),
    clue:'All sides of a square are equal, so CF is also equal to CB.',start:`Find ∠BCF first. It is what is left of the right angle after ${t}° is taken away.`,
    steps:[['Find ∠BCF.',`90° − ${t}° = ${bcf}°`],['CB = CD = CF, so triangle BCF is isosceles. Its base angles are equal.',`(180° − ${bcf}°) ÷ 2 = ${x}°`]],
    slips:[s((180-t)/2,'the wrong triangle was used','That is ∠DFC in triangle DCF. Use triangle BCF.'),s(180-bcf,'the other two angles were not shared equally','That is the sum of the two base angles. Divide it by 2.'),s(bcf,'only ∠BCF was found','That is ∠BCF. Now use triangle BCF to find the base angle.')]});}
   const cdf=(180-t)/2,x=90-cdf;
   if(v===1)return solve(m,{context:[...context,`∠DCF = ${t}°.`],ask:find('ADF'),answer:x,
    picture:draw(`${label} Lines CF and DF are drawn. Angle DCF is ${t} degrees.`,P,['ABCDA','CF','DF'],[...base,given(P,'DCF',t),mark(P,'ADF')],nudge),
    clue:'Triangle CDF has two equal sides. The angle of a square at D is 90°.',start:`CD = CF, so ∠CDF = ∠CFD. Together they are 180° − ${t}°.`,
    steps:[['Find ∠CDF in the isosceles triangle CDF.',`(180° − ${t}°) ÷ 2 = ${cdf}°`],['Take it away from the right angle at D.',`90° − ${cdf}° = ${x}°`]],
    slips:[s(cdf,'the other part of the right angle was given','That is ∠CDF. Take it away from 90°.'),s(90-t,'90° − the given angle','That is ∠BCF. Start with triangle CDF to find ∠CDF.')]});
   return solve(m,{context:[...context,`∠ADF = ${x}°.`],ask:find('DCF'),answer:t,
    picture:draw(`${label} Lines CF and DF are drawn. Angle ADF is ${x} degrees.`,P,['ABCDA','CF','DF'],[...base,given(P,'ADF',x),mark(P,'DCF')],nudge),
    clue:'Work backwards from the right angle at D to the isosceles triangle CDF.',start:`Find ∠CDF first. It is 90° − ${x}°.`,
    steps:[['Find ∠CDF.',`90° − ${x}° = ${cdf}°`],['CD = CF, so ∠CFD is also this size. Find the third angle.',`180° − ${cdf}° − ${cdf}° = ${t}°`]],
    slips:[s(cdf,'only ∠CDF was found','That is ∠CDF. Now find the third angle of triangle CDF.'),s(180-2*x,'the given angle was used as a base angle','∠ADF is outside triangle CDF. Find ∠CDF first.')]});
  }},
 {id:'p6-angle-sum-two-angles',family:'angles:F031',from:[18904,13839],title:'Find the sum of two angles',objective:'Find the total of two angles without finding each one.',skillIds:skill,
  make:m=>{
   const v=m.variant(2);
   if(v===0){const a=m.r.int(40,75),b=m.r.int(40,75),O:Pt=apex([0,0],[10,0],a,b),k=m.r.pick([.7,.8,.9]);
    const A:Pt=[0,0],B:Pt=[10,0],D:Pt=[O[0]+k*(O[0]-A[0]),O[1]+k*(O[1]-A[1])],C:Pt=[O[0]+k*(O[0]-B[0])*1.15,O[1]+k*(O[1]-B[1])*1.15],P:Points={A,B,C,D,O};
    return solve(m,{context:['AOD is a straight line.','BOC is a straight line.',`∠OAB = ${a}°.`,`∠OBA = ${b}°.`],ask:'Find the sum of ∠OCD and ∠ODC.',answer:a+b,
     picture:draw(`Straight lines AOD and BOC cross at O. AB and CD are joined to make two triangles. Angle OAB is ${a} degrees and angle OBA is ${b} degrees.`,P,['ABOA','OCDO'],[given(P,'OAB',a),given(P,'OBA',b),mark(P,'OCD'),mark(P,'ODC')],{O:[-18,0]}),
     clue:'The two triangles have equal angles at O because they are vertically opposite.',start:`Find ∠AOB from triangle AOB, which has angles of ${a}° and ${b}°.`,
     steps:[['Find ∠AOB.',`180° − ${a}° − ${b}° = ${180-a-b}°`],['∠COD is vertically opposite ∠AOB, so it is the same size.'],['Find the sum of the other two angles of triangle COD.',`180° − ${180-a-b}° = ${a+b}°`]],
     slips:[s(180-a-b,'the angle at O was given','That is the angle at O. Find the other two angles of triangle COD together.'),s(360-a-b,'360° was used','The angles of a triangle add up to 180°, not 360°.')]});}
   const a=m.r.int(40,80),b=m.r.int(45,70),A=apex([0,0],[10,0],b,180-a-b),B:Pt=[0,0],C:Pt=[10,0],k=m.r.pick([.38,.42,.46]),j=m.r.pick([.5,.55,.6]);
   const D:Pt=[A[0]+k*(B[0]-A[0]),A[1]+k*(B[1]-A[1])],E:Pt=[A[0]+j*(C[0]-A[0]),A[1]+j*(C[1]-A[1])],P:Points={A,B,C,D,E};
   return solve(m,{context:['ADB is a straight line.','AEC is a straight line.',`∠DAE = ${a}°.`],ask:'Find the sum of ∠BDE and ∠CED.',answer:180+a,
    picture:draw(`Triangle ABC with D on AB and E on AC joined by a straight line DE. Angle A is ${a} degrees.`,P,['ABCA','DE'],[given(P,'DAE',a),mark(P,'BDE'),mark(P,'CED')]),
    clue:'You do not need each angle. Each one lies on a straight line with an angle of the small triangle ADE.',start:`In triangle ADE, the other two angles add up to 180° − ${a}°.`,
    steps:[['Find ∠ADE + ∠AED.',`180° − ${a}° = ${180-a}°`],['∠BDE and ∠CED each make 180° with one of these angles.',`180° + 180° = 360°`],['Take away ∠ADE + ∠AED.',`360° − ${180-a}° = ${180+a}°`]],
    slips:[s(180-a,'the angles inside the small triangle were given','That is ∠ADE + ∠AED. The angles asked for are on the other side of DE.'),s(360-a,'only the given angle was taken from 360°',`Take ∠ADE + ∠AED, which is 180° − ${a}°, away from 360°.`)]});
  }},
 {id:'p6-folded-quadrilateral-angle',family:'angles:F028',from:[26527,7265],title:'Fold a parallelogram or rhombus',objective:'Use the fact that folding keeps angles the same size.',skillIds:skill,
  make:m=>{
   const v=m.variant(3);
   const mirror=(p:Pt,a:Pt,b:Pt):Pt=>{const dx=b[0]-a[0],dy=b[1]-a[1],k=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy);return [2*(a[0]+k*dx)-p[0],2*(a[1]+k*dy)-p[1]];};
   if(v<2){const p=even(m,40,90),th=(180-p)/2,E:Pt=[8,6],F=polar(E,6/Math.sin(th*Math.PI/180),180+th),A:Pt=[2,6],D:Pt=[0,0],G=mirror(A,E,F),H=mirror(D,E,F),P:Points={A,B:[16,6],C:[14,0],D,E,F,G,H};
    const x=v?180-th:th,ask=v?'EFD':'EFC';
    return solve(m,{context:['ABCD is a parallelogram.','AEB is a straight line.','DFC is a straight line.','The paper is folded along the line EF. Corner A lands at G and corner D lands at H.',`∠BEG = ${p}°.`],ask:v?'Before folding, what was the size of ∠EFD?':find('EFC'),answer:x,
     picture:draw(`A parallelogram of paper ABCD, with E on AB and F on DC, folded along EF. The dashed lines show where corners A and D were. They now lie at G and H. Angle BEG is ${p} degrees.`,P,['EBCF','EGHF','EF'],[given(P,'BEG',p),mark(P,ask)],{E:[0,13],F:[0,-14],G:[13,4],H:[13,-6]},[{k:'line',p:[E,A,D,F],dash:true}]),
     clue:'The fold makes two equal angles: ∠AEF and ∠GEF. AB is parallel to DC.',start:`AEB is a straight line, so ∠AEG = 180° − ${p}°.`,
     steps:[['Find ∠AEG.',`180° − ${p}° = ${180-p}°`],['The fold line EF cuts ∠AEG into two equal angles.',`∠AEF = ${180-p}° ÷ 2 = ${th}°`],v?['AB and DC are parallel, so ∠AEF and ∠EFD add up to 180°.',`180° − ${th}° = ${x}°`]:['AB and DC are parallel, so ∠EFC is equal to ∠AEF.',`∠EFC = ${x}°`]],
     slips:[s(180-p,'the angle was not halved','The fold cuts ∠AEG into two equal angles. Divide by 2.'),s(v?th:180-th,'the angle on the other side of the fold line was given',v?'That is ∠EFC. ∠EFD is on the other side of EF.':'That is ∠EFD. ∠EFC is on the other side of EF.'),s(p/2,'the given angle was halved','∠BEG is not cut by the fold line. Find ∠AEG first.')]});}
   const [al,t]=m.r.pick([[60,40],[60,44],[60,48],[64,38],[64,42],[68,36],[68,40],[70,32],[70,38],[72,30],[72,36],[76,30],[76,34],[62,42],[66,36],[74,34]]);
   const D:Pt=[0,0],C:Pt=[10,0],A=polar(D,10,180-al),B:Pt=[A[0]+10,A[1]],aed=180-al-t,E:Pt=[A[0]+10*Math.sin(t*Math.PI/180)/Math.sin(aed*Math.PI/180),A[1]],G=mirror(A,D,E),x=180-2*aed,P:Points={A,B,C,D,E,G};
   return solve(m,{context:['ABCD is a rhombus.','AEB is a straight line.','The paper is folded along the line DE. Corner A lands at G.',`∠DAE = ${al}°.`,`∠ADE = ${t}°.`],ask:find('BEG'),answer:x,
    picture:draw(`A rhombus of paper ABCD with E on AB, folded along DE. The dashed lines show where corner A was. It now lies at G. Angle DAB is ${al} degrees and angle ADE is ${t} degrees.`,P,['EBCD','DGE','DE'],[given(P,'DAE',al),given(P,'ADE',t),mark(P,'BEG')],{E:[0,13],G:[10,-11]},[{k:'line',p:[D,A,E],dash:true}]),
    clue:'The folded triangle DGE is the same size and shape as triangle DAE.',start:`Find ∠AED from triangle ADE, which has angles of ${al}° and ${t}°.`,
    steps:[['Find ∠AED.',`180° − ${al}° − ${t}° = ${aed}°`],['The fold keeps the angle, so ∠GED = ∠AED. Add the two together.',`∠AEG = ${aed}° + ${aed}° = ${2*aed}°`],['AEB is a straight line.',`180° − ${2*aed}° = ${x}°`]],
    slips:[{value:180-aed,slip:'only one of the two equal angles was taken away',say:'∠AEG is made of two equal angles, ∠AED and ∠GED. Take both from 180°.'},{value:2*aed,slip:'the angle beside it was given',say:'That is ∠AEG. ∠BEG is the rest of the straight line.'},{value:aed,slip:'only ∠AED was found',say:'That is ∠AED. The fold makes a second angle of the same size.'}].filter(z=>z.value>0)});
  }},
 {id:'p6-parallel-interior-angles',family:'angles:F007',from:[8001,92943],title:'Angles between parallel sides',objective:'Use the fact that two angles between parallel sides add up to 180°.',skillIds:skill,
  make:m=>{
   const v=m.variant(3);
   if(v===2){const a=m.r.int(52,88),side=m.r.int(0,1),other=m.r.pick([a-25,a-18,a-12,a+14]),V=m.r.pick(['ABCD','PQRS','EFGH','WXYZ']),[p,q,r,t]=V;
    const angles=side?[a,180-a,other,180-other]:[a,other,180-other,180-a],yes=side?`${p}${t} and ${q}${r}`:`${p}${q} and ${t}${r}`,no=side?`${p}${q} and ${t}${r}`:`${p}${t} and ${q}${r}`;
    return m.choose({context:[`In the four-sided figure ${V}, ∠${p} = ${angles[0]}°, ∠${q} = ${angles[1]}°, ∠${r} = ${angles[2]}° and ∠${t} = ${angles[3]}°.`],ask:'Which pair of sides is parallel?',answer:yes,
     clue:'Two angles next to each other add up to 180° when they lie between two parallel sides.',start:`Try the angles at ${p} and ${q}, then the angles at ${p} and ${t}.`,
     steps:side?[['Add the angles at the two ends of side '+p+q+'.',`${angles[0]}° + ${angles[1]}° = 180°`],[`So ${yes} are parallel.`]]:[['Add the angles at the two ends of side '+p+t+'.',`${angles[0]}° + ${angles[3]}° = 180°`],[`So ${yes} are parallel.`]],
     slips:[{value:no,slip:'the wrong pair was chosen',say:'Add the two angles at the ends of one side. The other two sides are the parallel ones.'}]},[no,'Both pairs of sides','No sides are parallel']);}
   const a=m.r.int(62,84),b=m.r.int(55,75),h=7,P:Points={A:[h/Math.tan(a*Math.PI/180),h],B:[14-h/Math.tan(b*Math.PI/180),h],C:[14,0],D:[0,0]};
   if(v===0){const x=a,top=180-a;return solve(m,{context:['ABCD is a trapezium with AB parallel to DC.',`∠DAB = ${top}°.`],ask:find('ADC'),answer:x,
    picture:draw(`Trapezium ABCD with AB parallel to DC. Angle DAB is ${top} degrees.`,P,['ABCDA'],[given(P,'DAB',top),mark(P,'ADC'),{k:'parallel',a:P.A,b:P.B},{k:'parallel',a:P.D,b:P.C}]),
    clue:'∠DAB and ∠ADC lie between the parallel sides, on the same side of AD.',start:`The two angles add up to 180°. One of them is ${top}°.`,
    steps:[['Angles between parallel sides on the same side add up to 180°.',`∠DAB + ∠ADC = 180°`],['Subtract.',`180° − ${top}° = ${x}°`]],
    slips:[s(top,'the two angles were taken to be equal','These two angles are not equal. They add up to 180°.'),s(360-top,'360° was used','These two angles add up to 180°.')]});}
   const full=a,bdc=Math.round(Math.atan2(h,P.B[0])*180/Math.PI),B:Pt=[h/Math.tan(bdc*Math.PI/180),h],Q:Points={...P,B},x=full-bdc,top=180-full;
   return solve(m,{context:['ABCD is a trapezium with AB parallel to DC.',`∠DAB = ${top}°.`,`∠BDC = ${bdc}°.`],ask:find('ADB'),answer:x,
    picture:draw(`Trapezium ABCD with AB parallel to DC and the line BD drawn. Angle DAB is ${top} degrees and angle BDC is ${bdc} degrees.`,Q,['ABCDA','BD'],[given(Q,'DAB',top),given(Q,'BDC',bdc),mark(Q,'ADB'),{k:'parallel',a:Q.A,b:Q.B},{k:'parallel',a:Q.D,b:Q.C}]),
    clue:'First find the whole angle at D. The line BD cuts it into two parts.',start:`∠ADC and ∠DAB add up to 180°. ∠DAB is ${top}°.`,
    steps:[['Find ∠ADC.',`180° − ${top}° = ${full}°`],['Take away ∠BDC.',`${full}° − ${bdc}° = ${x}°`]],
    slips:[s(full,'the whole angle at D was given','That is ∠ADC. Take away ∠BDC.'),s(top-bdc,'∠DAB was treated as equal to ∠ADC','∠ADC is 180° − ∠DAB, not equal to ∠DAB.')]});
  }},
 {id:'p6-isosceles-right-angle',family:'angles:F021',from:[9927,41923],title:'Isosceles triangle beside a right angle',objective:'Combine equal base angles with a right angle to find an angle.',skillIds:skill,
  make:m=>{
   const v=m.variant(2);
   if(v===0){const t=m.r.int(20,40),K:Pt=[0,0],L:Pt=[10,0],J=apex(K,L,90-t,t),jk=Math.hypot(J[0],J[1]),M:Pt=[2*jk*Math.cos((90-t)*Math.PI/180),0],P:Points={J,K,L,M},x=2*t;
    return solve(m,{context:['KML is a straight line.','∠KJL = 90°.','JM = JK.',`∠JLK = ${t}°.`],ask:find('KJM'),answer:x,
     picture:draw(`Triangle JKL with a right angle at J. M is on KL and JM equals JK. Angle JLK is ${t} degrees.`,P,['JKMLJ','JM'],[corner(P,'KJL'),given(P,'JLK',t),mark(P,'KJM'),same(P,'JK'),same(P,'JM')]),
     clue:'Find the angle at K from the right-angled triangle. Triangle JKM has two equal sides.',start:`In triangle JKL, ∠JKL = 180° − 90° − ${t}°.`,
     steps:[['Find ∠JKL.',`180° − 90° − ${t}° = ${90-t}°`],['JK = JM, so ∠JMK is also this size. Find the third angle of triangle JKM.',`180° − ${90-t}° − ${90-t}° = ${x}°`]],
     slips:[s(90-t,'a base angle was given','That is ∠JKM. The angle asked for is at J, between JK and JM.'),s(90-x,'the other part of the right angle was given','That is ∠MJL. The angle asked for is ∠KJM.')]});}
   const t=m.r.int(62,76),cde=180-2*t,ade=90-cde,x=(180-ade)/2,P:Points={...square(),E:polar([0,0],10,cde)};
   return solve(m,{context:['ABCD is a square.','DE = DC.',`∠DCE = ${t}°.`],ask:find('DAE'),answer:x,
    picture:draw(`Square ABCD with a point E inside it. DE equals DC. Lines DE, CE and AE are drawn. Angle DCE is ${t} degrees.`,P,['ABCDA','DEC','AE'],[corner(P,'ABC'),same(P,'DE'),same(P,'DC'),given(P,'DCE',t),mark(P,'DAE')],{E:[13,8]}),
    clue:'There are two isosceles triangles: DCE, and also DAE because DA = DC.',start:`Start with triangle DCE. Both base angles are ${t}°.`,
    steps:[['Find ∠CDE.',`180° − ${t}° − ${t}° = ${cde}°`],['Find ∠ADE.',`90° − ${cde}° = ${ade}°`],['DA = DE, so triangle DAE is isosceles.',`(180° − ${ade}°) ÷ 2 = ${x}°`]],
    slips:[s(ade,'only ∠ADE was found','That is ∠ADE. Now use triangle DAE.'),s(90-x,'the other part of the right angle was given','That is ∠EAB. The angle asked for is ∠DAE.'),s(180-ade,'the base angles were not shared','Divide by 2. The two base angles are equal.')]});
  }},
 {id:'p6-rhombus-equal-side-triangle',family:'angles:F014',from:[34758,60282],title:'Isosceles triangle joined to a rhombus',objective:'Use the equal sides of a rhombus to find angles in an isosceles triangle.',skillIds:skill,
  make:m=>{
   const v=m.variant(2);
   if(v===0){const b=m.r.int(64,82),D:Pt=[0,0],C:Pt=[10,0],A=polar(D,10,b),P:Points={A,B:[A[0]+10,A[1]],C,D,E:[20*Math.cos(b*Math.PI/180),0]},x=180-2*b;
    return solve(m,{context:['ABCD is a rhombus.','DEC is a straight line.','AE = AD.',`∠ABC = ${b}°.`],ask:find('DAE'),answer:x,
     picture:draw(`Rhombus ABCD with E on side DC and AE equal to AD. Angle ABC is ${b} degrees.`,P,['ABCEDA','AE'],[given(P,'ABC',b),mark(P,'DAE'),same(P,'AD'),same(P,'AE')],{E:[0,-14]}),
     clue:'Opposite angles of a rhombus are equal. Triangle ADE has two equal sides.',start:`∠ADE is opposite ∠ABC, so it is ${b}°.`,
     steps:[['Opposite angles of a rhombus are equal.',`∠ADE = ${b}°`],['AE = AD, so ∠AED is equal to ∠ADE.',`∠AED = ${b}°`],['Find the third angle.',`180° − ${b}° − ${b}° = ${x}°`]],
     slips:[s(b,'a base angle was given','That is a base angle. The angle asked for is at A.'),s(180-b,'only one base angle was taken away','Triangle ADE has two base angles. Take both away.'),s((180-b)/2,'the wrong angle was used as the vertex angle','∠ADE is a base angle of triangle ADE, because AE = AD.')]});}
   const al=even(m,48,80),D:Pt=[0,0],C:Pt=[10,0],A=polar(D,10,180+al),E=polar(D,10,al),B:Pt=[A[0]+10,A[1]],P:Points={A,B,C,D,E},abc=180-al,dce=(180-al)/2,x=al+dce;
   return solve(m,{context:['ABCD is a rhombus.','ADE is a straight line.','DE = DC.',`∠ABC = ${abc}°.`],ask:find('BCE'),answer:x,
    picture:draw(`Rhombus ABCD. Side AD is extended to E so that DE equals DC, and E is joined to C. Angle ABC is ${abc} degrees.`,P,['ABCDA','DEC'],[given(P,'ABC',abc),mark(P,'BCE',''),{k:'text',at:polar(C,2.6,180+al/2),t:'?'},same(P,'DC'),same(P,'DE')]),
    clue:'∠BCE is made of two angles: one in the rhombus and one in the isosceles triangle CDE.',start:`∠ADC is equal to ∠ABC. Then find ∠CDE on the straight line ADE.`,
    steps:[['Find ∠CDE on the straight line.',`180° − ${abc}° = ${al}°`],['DE = DC, so find a base angle of triangle CDE.',`(180° − ${al}°) ÷ 2 = ${dce}°`],['∠BCD in the rhombus is next to ∠ABC.',`180° − ${abc}° = ${al}°`],['Add the two angles at C.',`${al}° + ${dce}° = ${x}°`]],
    slips:[s(dce,'only the angle in the triangle was found','That is ∠DCE. Add ∠BCD of the rhombus.'),s(al,'only the angle in the rhombus was found','That is ∠BCD. Add ∠DCE of the triangle.')]});
  }},
 {id:'p6-isosceles-parallelogram',family:'angles:F022',from:[41929,3370],title:'Isosceles triangle beside a parallelogram',objective:'Carry an angle across parallel sides into an isosceles triangle.',skillIds:skill,
  make:m=>{
   const v=m.variant(2),g=m.r.int(108,138),a=180-g,E:Pt=[0,0],A:Pt=[-10,0],B=apex(A,E,a,a),D:Pt=[9,0],C:Pt=[B[0]+9,B[1]],P:Points={A,B,C,D,E},x=2*g-180;
   const context=['BCDE is a parallelogram.','AED is a straight line.','BA = BE.'],label='Triangle ABE and parallelogram BCDE share side BE. AED is a straight line and BA equals BE.',marks=[same(P,'AB'),same(P,'BE')];
   if(v===0)return solve(m,{context:[...context,`∠BCD = ${g}°.`],ask:find('ABE'),answer:x,
    picture:draw(`${label} Angle BCD is ${g} degrees.`,P,['ABCDA','BE'],[...marks,given(P,'BCD',g),mark(P,'ABE')],{E:[0,-14]}),
    clue:'Opposite angles of a parallelogram are equal. Then use the straight line AED.',start:`∠BED is opposite ∠BCD, so ∠BED = ${g}°.`,
    steps:[['Opposite angles of a parallelogram are equal.',`∠BED = ${g}°`],['AED is a straight line.',`∠AEB = 180° − ${g}° = ${a}°`],['BA = BE, so ∠BAE is also this size.',`180° − ${a}° − ${a}° = ${x}°`]],
    slips:[s(a,'a base angle was given','That is a base angle. The angle asked for is at B.'),s(180-2*g+180,'∠BCD was used as a base angle','∠BCD is not inside triangle ABE. Find ∠AEB first.'),s(180-g,'only ∠AEB was found','That is ∠AEB. Now find the third angle of the triangle.')]});
   return solve(m,{context:[...context,`∠ABE = ${x}°.`],ask:find('BCD'),answer:g,
    picture:draw(`${label} Angle ABE is ${x} degrees.`,P,['ABCDA','BE'],[...marks,given(P,'ABE',x),mark(P,'BCD')],{E:[0,-14]}),
    clue:'Find the base angles of the isosceles triangle first.',start:`The two base angles of triangle ABE share 180° − ${x}°.`,
    steps:[['Find ∠AEB.',`(180° − ${x}°) ÷ 2 = ${a}°`],['AED is a straight line.',`∠BED = 180° − ${a}° = ${g}°`],['Opposite angles of a parallelogram are equal.',`∠BCD = ${g}°`]],
    slips:[s(a,'a base angle of the triangle was given','That is ∠AEB. ∠BCD is equal to ∠BED, which is beside it on the straight line.'),s(180-x,'the base angles were not shared','Divide by 2 to get one base angle.')]});
  }},
 {id:'p6-square-equilateral-angle',family:'angles:F025',from:[25477,65461],title:'Square and equilateral triangle overlap',objective:'Use the 90° of a square and the 60° of an equilateral triangle together.',skillIds:skill,
  make:m=>{
   const v=m.variant(2);
   if(v===0){const t=m.r.pick([14,16,18,20,21,22,23,24,25,26,27,28,32,33,34,35,36,37,38,39,40,42,44]),A:Pt=[0,0],P:Points={A,B:[10,0],C:[10,10],D:[0,10],E:polar(A,9,30+t),F:polar(A,9,90+t)},x=30+t;
    return solve(m,{context:['ABCD is a square.','AEF is an equilateral triangle.',`∠DAF = ${t}°.`],ask:find('BAE'),answer:x,
     picture:draw(`Square ABCD and equilateral triangle AEF meet at corner A. Side AE is inside the square and side AF is outside it. Angle DAF is ${t} degrees.`,P,['ABCDA','AEFA'],[given(P,'DAF',t),mark(P,'BAE'),corner(P,'BCD')],{A:[-6,-13],E:[12,6]}),
     clue:'All three angles of an equilateral triangle are equal. Side AD cuts ∠EAF into two parts.',start:`Find ∠DAE first. It is 60° − ${t}°.`,
     steps:[['Find ∠DAE.',`60° − ${t}° = ${60-t}°`],['∠DAB is a right angle.',`90° − ${60-t}° = ${x}°`]],
     slips:[s(60-t,'only ∠DAE was found','That is ∠DAE. Take it away from 90°.'),s(90-t,'the 60° angle was not used','∠DAF is outside the square. Find ∠DAE first.')]});}
   const t=m.r.pick([20,21,22,23,24,25,26,27,28,29,31,32,33,34,35,36,37,38,39,40,41,42]),E:Pt=[0,0],F=polar(E,7,-t),w=F[0]+4,P:Points={A:[-4,0],B:[F[0],0],C:[F[0],-w],D:[-4,-w],E,F,G:polar(E,7,-t-60)},x=30+t;
   return solve(m,{context:['ABCD is a square.','EFG is an equilateral triangle.','AEB is a straight line.','BFC is a straight line.',`∠BEF = ${t}°.`],ask:find('CFG'),answer:x,
    picture:draw(`Square ABCD with an equilateral triangle EFG inside it. E is on side AB and F is on side BC. Angle BEF is ${t} degrees.`,P,['ABCDA','EFGE'],[corner(P,'EBF'),given(P,'BEF',t),mark(P,'CFG')],{E:[0,13],F:[14,0],G:[-12,-8]}),
    clue:'Triangle EBF has a right angle. Three angles at F lie on the straight line BFC.',start:`In triangle EBF, ∠BFE = 180° − 90° − ${t}°.`,
    steps:[['Find ∠BFE.',`180° − 90° − ${t}° = ${90-t}°`],['∠EFG is 60°. The angles at F on the straight line add up to 180°.',`180° − ${90-t}° − 60° = ${x}°`]],
    slips:[s(90-t,'only ∠BFE was found','That is ∠BFE. Use the straight line BFC next.'),s(90+t,'the 60° angle was left out','Take away the 60° angle of the triangle too.')]});
  }},
 {id:'p6-rhombus-diagonal-angle',family:'angles:F013',from:[752,5199],title:'Lines across a rhombus diagonal',objective:'Use the fact that a rhombus diagonal makes equal angles.',skillIds:skill,
  make:m=>{
   const v=m.variant(2),al=even(m,100,128),abd=(180-al)/2,t=m.r.int(22,44),D:Pt=[0,0],C:Pt=[10,0],A=polar(D,10,180-al),B:Pt=[A[0]+10,A[1]];
   const hit=(p:Pt,q:Pt,r:Pt,u:Pt):Pt=>{const d=(q[0]-p[0])*(u[1]-r[1])-(q[1]-p[1])*(u[0]-r[0]),k=((r[0]-p[0])*(u[1]-r[1])-(r[1]-p[1])*(u[0]-r[0]))/d;return [p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1])];};
   const dir=polar(A,10,-t),E=hit(A,dir,B,C),F=hit(A,E,B,D),P:Points={A,B,C,D,E,F},x=abd+t;
   const context=['ABCD is a rhombus.','BEC is a straight line.','AFE is a straight line.','BFD is a straight line.',`∠DAB = ${al}°.`],label='Rhombus ABCD with diagonal BD. A line from A meets BC at E and crosses BD at F.';
   const nudge={F:[-4,-15] as [number,number],E:[13,0] as [number,number]};
   if(v===0)return solve(m,{context:[...context,`∠BAE = ${t}°.`],ask:find('AFD'),answer:x,
    picture:draw(`${label} Angle DAB is ${al} degrees and angle BAE is ${t} degrees.`,P,['ABCDA','BD','AE'],[given(P,'BAE',t),mark(P,'AFD')],nudge),
    clue:'A diagonal of a rhombus cuts it into two isosceles triangles. ∠AFD is outside triangle ABF at F.',start:`AB = AD, so triangle ABD is isosceles with a vertex angle of ${al}°.`,
    steps:[['Find ∠ABD.',`(180° − ${al}°) ÷ 2 = ${abd}°`],['Find ∠AFB in triangle ABF.',`180° − ${abd}° − ${t}° = ${180-x}°`],['BFD is a straight line.',`180° − ${180-x}° = ${x}°`]],
    slips:[s(180-x,'the angle next to it was given','That is ∠AFB. ∠AFD lies next to it on the straight line BFD.'),s(abd,'only ∠ABD was found','That is ∠ABD. Now use triangle ABF.')]});
   return solve(m,{context:[...context,`∠AFD = ${x}°.`],ask:find('BAE'),answer:t,
    picture:draw(`${label} Angle DAB is ${al} degrees and angle AFD is ${x} degrees.`,P,['ABCDA','BD','AE'],[given(P,'AFD',x),mark(P,'BAE')],nudge),
    clue:'First find ∠ABD from the rhombus. Then look at triangle ABF.',start:`Triangle ABD is isosceles with a vertex angle of ${al}°.`,
    steps:[['Find ∠ABD.',`(180° − ${al}°) ÷ 2 = ${abd}°`],['Find ∠AFB on the straight line BFD.',`180° − ${x}° = ${180-x}°`],['Find the third angle of triangle ABF.',`180° − ${abd}° − ${180-x}° = ${t}°`]],
    slips:[s(180-x,'only ∠AFB was found','That is ∠AFB. Now use the angle sum of triangle ABF.'),s(al-t,'the other part of the angle at A was given','That is ∠DAE. The angle asked for is ∠BAE.')]});
  }},
 {id:'p6-square-parallelogram-angle',family:'angles:F016',from:[21607,2817],title:'Square joined to a parallelogram',objective:'Find an angle where a square and a parallelogram meet.',skillIds:skill,
  make:m=>{
   const v=m.variant(2),p=m.r.int(36,78),q=180-p,P:Points={...square()};P.E=polar([10,10],8,q-90);P.F=[P.E[0],P.E[1]-10];const x=90+p;
   const context=['ABCD is a square.','BEFC is a parallelogram.'],label='Square ABCD and parallelogram BEFC share side BC.',marks=[corner(P,'DAB')],nudge={B:[10,-10] as [number,number],C:[-2,-14] as [number,number]};
   if(v===0)return solve(m,{context:[...context,`∠BEF = ${p}°.`],ask:find('ABE'),answer:x,
    picture:draw(`${label} Angle BEF is ${p} degrees. Angle ABE is the angle outside both shapes, above point B.`,P,['ABCDA','BEFC'],[...marks,given(P,'BEF',p),mark(P,'ABE')],nudge),
    clue:'The three angles around B make a full turn of 360°.',start:`Find ∠CBE first. It is next to ∠BEF in the parallelogram.`,
    steps:[['Angles next to each other in a parallelogram add up to 180°.',`∠CBE = 180° − ${p}° = ${q}°`],['∠ABC is 90°. Angles around B add up to 360°.',`360° − 90° − ${q}° = ${x}°`]],
    slips:[s(270-p,'∠CBE was taken to be equal to ∠BEF','∠CBE and ∠BEF add up to 180°. They are not equal.'),s(q,'only ∠CBE was found','That is ∠CBE. Now use the angles around B.')]});
   return solve(m,{context:[...context,`∠ABE = ${x}°.`],ask:find('BEF'),answer:p,
    picture:draw(`${label} The angle ABE outside both shapes is ${x} degrees.`,P,['ABCDA','BEFC'],[...marks,given(P,'ABE',x),mark(P,'BEF')],nudge),
    clue:'Use the angles around B to find the angle of the parallelogram at B.',start:`At B, the angles ${x}°, 90° and ∠CBE make 360°.`,
    steps:[['Find ∠CBE.',`360° − 90° − ${x}° = ${q}°`],['Angles next to each other in a parallelogram add up to 180°.',`180° − ${q}° = ${p}°`]],
    slips:[s(q,'only ∠CBE was found','That is ∠CBE. ∠BEF is next to it in the parallelogram.')]});
  }},
 {id:'p6-single-isosceles-angle',family:'angles:F018',from:[7251,34262],title:'Angle in one isosceles triangle',objective:'Use a straight line or right angle to find an angle in an isosceles triangle.',skillIds:skill,
  make:m=>{
   const v=m.variant(2);
   if(v===0){const e=m.r.int(105,140),b=180-e,B:Pt=[0,0],C:Pt=[10,0],P:Points={A:apex(B,C,b,b),B,C,D:[15,0]},x=180-2*b;
    return solve(m,{context:['BCD is a straight line.','AB = AC.',`∠ACD = ${e}°.`],ask:find('BAC'),answer:x,
     picture:draw(`Isosceles triangle ABC with AB equal to AC. Side BC is extended to D. Angle ACD is ${e} degrees.`,P,['ABDC','AC'],[given(P,'ACD',e),mark(P,'BAC'),same(P,'AB'),same(P,'AC')],{C:[0,-14]}),
     clue:'The angle on the straight line gives a base angle of the triangle.',start:`∠ACB and ${e}° make a straight line.`,
     steps:[['Find ∠ACB.',`180° − ${e}° = ${b}°`],['AB = AC, so ∠ABC is also this size.',`180° − ${b}° − ${b}° = ${x}°`]],
     slips:[s(b,'a base angle was given','That is ∠ACB. The angle asked for is at A.'),s(180-e/2,'the outside angle was halved','The outside angle is not in the triangle. Find ∠ACB first.')]});}
   const t=m.r.int(22,62),b=90-t,B:Pt=[0,0],C:Pt=[10,0],P:Points={A:apex(B,C,b,b),B,C};P.D=polar(B,9,-t);const x=2*t;
   return solve(m,{context:['AB = AC.','∠ABD = 90°.',`∠CBD = ${t}°.`],ask:find('BAC'),answer:x,
    picture:draw(`Isosceles triangle ABC with AB equal to AC. A line BD makes a right angle with AB at B. Angle CBD is ${t} degrees.`,P,['ABCA','BD'],[corner(P,'ABD'),given(P,'CBD',t),mark(P,'BAC'),same(P,'AB'),same(P,'AC')],{B:[-13,0]}),
    clue:'The right angle at B is made of a base angle and the given angle.',start:`∠ABC = 90° − ${t}°.`,
    steps:[['Find ∠ABC.',`90° − ${t}° = ${b}°`],['AB = AC, so ∠ACB is also this size.',`180° − ${b}° − ${b}° = ${x}°`]],
    slips:[s(b,'a base angle was given','That is ∠ABC. The angle asked for is at A.'),s(180-2*t,'the given angle was used as a base angle','∠CBD is outside the triangle. Find ∠ABC first.')]});
  }},
 {id:'p6-equilateral-angle-chase',family:'angles:F024',from:[13238,3357],title:'Angles beside equilateral triangles',objective:'Start from the 60° angles of an equilateral triangle to find another angle.',skillIds:skill,
  make:m=>{
   const v=m.variant(2);
   if(v===0){const t=m.r.int(42,78),C:Pt=[0,0],A:Pt=[-9,0],B=polar(C,9,120),cd=9*Math.sin(t*Math.PI/180)/Math.sin((120-t)*Math.PI/180),D=polar(C,cd,60),P:Points={A,B,C,D,E:[cd,0]},x=120-t;
    return solve(m,{context:['ABC is an equilateral triangle.','CDE is an equilateral triangle.','ACE is a straight line.',`∠CBD = ${t}°.`],ask:find('BDC'),answer:x,
     picture:draw(`Two equilateral triangles ABC and CDE stand on the straight line ACE. B is joined to D. Angle CBD is ${t} degrees.`,P,['ABCA','CDEC','BD','AE'],[given(P,'CBD',t),mark(P,'BDC')],{C:[0,-14]}),
     clue:'Three angles at C lie on a straight line. Two of them are angles of equilateral triangles.',start:'∠ACB and ∠DCE are both 60°. Find ∠BCD.',
     steps:[['Find ∠BCD on the straight line.',`180° − 60° − 60° = 60°`],['Find the third angle of triangle BCD.',`180° − 60° − ${t}° = ${x}°`]],
     slips:[s(180-t,'the 60° angle was left out','Triangle BCD also has ∠BCD. Find it first.'),s(90-t,'90° was used','The angles of triangle BCD add up to 180°.')]});}
   const t=m.r.int(28,62),C:Pt=[0,0],B:Pt=[0,10],A:Pt=polar(C,10,150),P:Points={A,B,C,D:[10/Math.tan(t*Math.PI/180),0]},x=150-t;
   return solve(m,{context:['ABC is an equilateral triangle.','∠BCD = 90°.',`∠BDC = ${t}°.`],ask:find('ABD'),answer:x,
    picture:draw(`Equilateral triangle ABC is joined along side BC to triangle BCD, which has a right angle at C. Angle BDC is ${t} degrees.`,P,['ABCA','BDC'],[corner(P,'BCD'),given(P,'BDC',t),mark(P,'ABD',''),{k:'text',at:polar(B,3.6,270+(90-t)/2),t:'?'}]),
    clue:'∠ABD is made of an angle of each triangle.',start:`In triangle BCD, ∠CBD = 180° − 90° − ${t}°.`,
    steps:[['Find ∠CBD.',`180° − 90° − ${t}° = ${90-t}°`],['Add the 60° angle of the equilateral triangle.',`60° + ${90-t}° = ${x}°`]],
    slips:[s(90-t,'only ∠CBD was found','That is ∠CBD. Add ∠ABC.'),s(60+t,'the given angle was added to 60°','∠BDC is at D. Find ∠CBD at B first.')]});
  }},
 {id:'p6-square-diagonal-angle',family:'angles:F035',from:[11251],title:'Angles at a square diagonal',objective:'Use the 45° that a diagonal makes in a square.',skillIds:skill,
  make:m=>{
   const v=m.variant(2),t=m.r.int(18,40),k=Math.tan(t*Math.PI/180),// F is where BE meets the diagonal AC (the line x + y = 10).
    P:Points={...square(),E:[0,10-10*k],F:[10*k/(1+k),10-10*k/(1+k)]};
   const x=45+t,context=['ABCD is a square.','AED is a straight line.','AFC is a straight line.','BFE is a straight line.'],label='Square ABCD with diagonal AC. E is on side AD and line BE crosses AC at F.',nudge={F:[-3,-15] as [number,number]};
   if(v===0)return solve(m,{context:[...context,`∠ABE = ${t}°.`],ask:find('BFC'),answer:x,
    picture:draw(`${label} Angle ABE is ${t} degrees.`,P,['ABCDA','AC','BE'],[corner(P,'ADC'),given(P,'ABE',t),mark(P,'BFC')],nudge),
    clue:'A diagonal of a square cuts its right angle into two 45° angles.',start:`In triangle ABF, ∠BAF = 45° and ∠ABF = ${t}°.`,
    steps:[['The diagonal AC cuts the right angle at A in half.',`∠BAF = 45°`],['Find ∠AFB.',`180° − 45° − ${t}° = ${135-t}°`],['AFC is a straight line.',`180° − ${135-t}° = ${x}°`]],
    slips:[s(135-t,'the angle next to it was given','That is ∠AFB. ∠BFC lies next to it on the line AC.'),s(90-t,'the diagonal angle was not used','∠BFC is at F. Use the 45° made by the diagonal.')]});
   return solve(m,{context:[...context,`∠BED = ${90+t}°.`],ask:find('AFB'),answer:135-t,
    picture:draw(`${label} Angle BED is ${90+t} degrees.`,P,['ABCDA','AC','BE'],[corner(P,'ADC'),given(P,'BED',90+t),mark(P,'AFB')],nudge),
    clue:'The angle on the straight line AED gives an angle of triangle AEF. The diagonal gives 45°.',start:`Find ∠AEF first: it lies next to ${90+t}°.`,
    steps:[['Find ∠AEF on the straight line AED.',`180° − ${90+t}° = ${90-t}°`],['The diagonal cuts the right angle at A in half.',`∠EAF = 45°`],['Find ∠AFE in triangle AEF.',`180° − 45° − ${90-t}° = ${x}°`],['BFE is a straight line.',`180° − ${x}° = ${135-t}°`]],
    slips:[s(x,'∠AFE was given','That is ∠AFE. ∠AFB lies next to it on the line BE.'),s(90-t,'only ∠AEF was found','That is ∠AEF. Now use the 45° at A.')]});
  }},
 {id:'p6-compass-turns',family:'angles:F002',from:[46105,13235],title:'Turns on an 8-point compass',objective:'Work out angles and directions for turns between compass points.',skillIds:['P5.S.ANGLE.02'],
  make:m=>{
   const D=['north','north-east','east','south-east','south','south-west','west','north-west'],short=['N','NE','E','SE','S','SW','W','NW'];
   const v=m.variant(3),name=m.r.pick(NAMES),from=m.r.int(0,7),steps=m.r.int(1,7),cw=m.r.int(0,1)===1,to=(from+(cw?steps:8-steps))%8,way=cw?'clockwise':'anticlockwise',angle=45*steps;
   const picture=figure('A compass with eight equally spaced directions: N, NE, E, SE, S, SW, W and NW going clockwise.',short.flatMap((t,i):FigureItem[]=>[{k:'line',p:[[0,0],polar([0,0],10,90-45*i)],arrow:true},{k:'text',at:polar([0,0],13,90-45*i),t}]));
   const clue='A full turn is 360°. The 8 compass directions are equally spaced.',first=`Each step between neighbouring directions is 360° ÷ 8.`;
   if(v===0)return solve(m,{context:[`${name} is facing ${D[from]}. ${name} turns ${way} to face ${D[to]}.`],ask:`What angle does ${name} turn through? The turn is less than one full turn.`,answer:angle,picture,clue,start:first,
    steps:[['Find the angle between neighbouring directions.','360° ÷ 8 = 45°'],[`Count the steps ${way} from ${D[from]} to ${D[to]}.`,`${steps} steps`],['Multiply.',`${steps} × 45° = ${angle}°`]],
    slips:[s(360-angle,'the turn went the other way',`Count ${way} from ${D[from]}.`),s(90*steps,'each step was taken as 90°','There are 8 directions, so each step is 45°.')]});
   const forward=v===1,answer=forward?D[to]:D[from];
   return m.choose({context:[forward?`${name} is facing ${D[from]}. ${name} turns ${angle}° ${way}.`:`${name} turns ${angle}° ${way}. After the turn, ${name} is facing ${D[to]}.`],ask:forward?`Which direction is ${name} facing now?`:`Which direction was ${name} facing at first?`,answer,picture,clue,start:first,
    steps:[['Find how many 45° steps the turn has.',`${angle}° ÷ 45° = ${steps}`],[forward?`Count ${steps} steps ${way} from ${D[from]}. The direction is ${answer}.`:`Count ${steps} steps back from ${D[to]}, the opposite way. The direction is ${answer}.`]],
    slips:[{value:forward?D[(from+(cw?8-steps:steps))%8]:D[(to+(cw?steps:8-steps))%8],slip:'the turn was counted the wrong way',say:forward?`Turn ${way}.`:'To go back to the start, turn the opposite way.'}]},
    [D[(from+(cw?8-steps:steps))%8],D[(to+(cw?steps:8-steps))%8],D[(D.indexOf(answer)+1)%8],D[(D.indexOf(answer)+7)%8],D[(D.indexOf(answer)+2)%8]]);
  }},
 {id:'p6-quadrilateral-false-statement',family:'angles:F009',from:[26517,34729],title:'Spot the false statement',objective:'Test statements about the angles of a parallelogram or trapezium.',skillIds:skill,
  make:m=>{
   const v=m.variant(2),[a,b,c,d]=m.r.pick(['ABCD','PQRS','EFGH','KLMN','WXYZ']),D=m.r.int(52,76),C=v?D+m.r.pick([-14,-10,9,13]):180-D,h=7;
   const P:Points={[d]:[0,0],[c]:[19,0],[a]:[h/Math.tan(D*Math.PI/180),h],[b]:[19-h/Math.tan(C*Math.PI/180),h]};
   const A=180-D,B=180-C,ang=(x:string)=>x===a?`∠${d}${a}${b}`:x===b?`∠${a}${b}${c}`:x===c?`∠${b}${c}${d}`:`∠${c}${d}${a}`;
   const shape=v?`${a}${b}${c}${d} is a trapezium with ${a}${b} parallel to ${d}${c}.`:`${a}${b}${c}${d} is a parallelogram.`;
   const sum=`${ang(a)} + ${ang(b)} + ${ang(c)} + ${ang(d)} = 360°`;
   const truths=v?[`${ang(a)} + ${ang(d)} = 180°`,`${ang(b)} + ${ang(c)} = 180°`,sum]:[`${ang(a)} = ${ang(c)}`,`${ang(b)} = ${ang(d)}`,`${ang(a)} + ${ang(b)} = 180°`,`${ang(c)} + ${ang(d)} = 180°`,sum];
   const lies=v?[`${ang(a)} + ${ang(b)} = 180°`,`${ang(c)} + ${ang(d)} = 180°`,`${ang(a)} = ${ang(c)}`]:[`${ang(a)} + ${ang(c)} = 180°`,`${ang(a)} = ${ang(b)}`,`${ang(b)} + ${ang(d)} = 180°`];
   const lie=m.r.pick(lies),three=m.r.shuffle([...truths]).slice(0,3);
   const context=v?[shape,`${ang(d)} = ${D}°.`,`${ang(c)} = ${C}°.`]:[shape,`${ang(d)} = ${D}°.`];
   return m.choose({context,ask:'Which statement is false?',answer:lie,
    picture:draw(`${shape} Angle ${c}${d}${a} is ${D} degrees${v?` and angle ${b}${c}${d} is ${C} degrees`:''}.`,P,[`${a}${b}${c}${d}${a}`],[given(P,`${c}${d}${a}`,D),...(v?[given(P,`${b}${c}${d}`,C)]:[])]),
    clue:'Work out the size of all four angles. Then test each statement with the numbers.',start:`${ang(a)} and the ${D}° angle lie between parallel sides.`,
    steps:[['Find the other angles.',`${ang(a)} = ${A}°, ${ang(b)} = ${B}°, ${ang(c)} = ${C}°`],[`Test each statement with these sizes. Only “${lie}” does not work.`]],
    slips:three.map(t=>({value:t,slip:'a true statement was chosen',say:'That statement is true. Put the angle sizes into it and check.'}))},three);
  }},
 {id:'p6-angle-relationship',family:'angles:F033',from:[4285,50264],title:'Angles with a given difference',objective:'Find an angle from its sum with another angle and their difference.',skillIds:skill,
  make:m=>{
   const v=m.variant(3);
   if(v<2){const small=v?m.r.int(42,60):m.r.int(48,78),d=v?2*m.r.int(6,18):180-2*small,big=small+d,whole=180;
    if(v===0){const P:Points={A:[-10,0],B:[0,0],C:[10,0],D:polar([0,0],9,180-small)},askSmall=m.r.int(0,1)===0,answer=askSmall?small:big,name=askSmall?'ABD':'DBC';
     return solve(m,{context:['ABC is a straight line.',`∠ABD is ${d}° smaller than ∠DBC.`],ask:find(name),answer,
      picture:draw('A straight line ABC with a line BD drawn from B.',P,['ABC','BD'],[mark(P,'ABD',askSmall?'?':''),mark(P,'DBC',askSmall?'':'?')],{B:[0,-14]}),
      clue:'The two angles make 180°. If the difference is removed, two equal parts are left.',start:`Take ${d}° away from 180°.`,
      steps:[['Remove the difference.',`180° − ${d}° = ${whole-d}°`],['This is twice the smaller angle.',`∠ABD = ${whole-d}° ÷ 2 = ${small}°`],...(askSmall?[]:[['Add the difference.',`${small}° + ${d}° = ${big}°`] as Step])],
      slips:[s(askSmall?big:small,'the other angle was given','Check which angle is the smaller one.'),s(90,'the difference was ignored',`The angles are not equal. One is ${d}° more than the other.`)]});}
    const y=small,x=y+d,c=180-x-y;
    const P:Points={A:[0,0],B:[10,0],C:apex([0,0],[10,0],x,y)};
    return solve(m,{context:[`In triangle ABC, ∠CAB is ${d}° larger than ∠ABC.`,`∠BCA = ${c}°.`],ask:find('CAB'),answer:x,
     picture:draw(`Triangle ABC. Angle BCA is ${c} degrees.`,P,['ABCA'],[given(P,'BCA',c),mark(P,'CAB'),mark(P,'ABC','')]),
     clue:'First find the total of the two unknown angles. Then use the difference.',start:`The two unknown angles add up to 180° − ${c}°.`,
     steps:[['Find the total of ∠CAB and ∠ABC.',`180° − ${c}° = ${x+y}°`],['Add the difference to get twice the larger angle.',`${x+y}° + ${d}° = ${2*x}°`],['Halve it.',`${2*x}° ÷ 2 = ${x}°`]],
     slips:[s(y,'the smaller angle was given','∠CAB is the larger angle.'),s((x+y)/2,'the total was halved','The two angles are not equal. Use the difference.')]});}
   return parallelogram(m,2*m.r.int(8,40));
  }},
];
function parallelogram(m:Maker,d:number){
 const small=(180-d)/2,big=small+d,P:Points={D:[0,0],C:[10,0]};P.A=polar([0,0],8,big);P.B=[P.A[0]+10,P.A[1]];
 return solve(m,{context:['ABCD is a parallelogram.',`∠ADC is ${d}° larger than ∠DAB.`],ask:find('ADC'),answer:big,
  picture:draw('Parallelogram ABCD.',P,['ABCDA'],[mark(P,'ADC'),mark(P,'DAB','')]),
  clue:'Two angles next to each other in a parallelogram add up to 180°.',start:`∠ADC and ∠DAB add up to 180°, and they differ by ${d}°.`,
  steps:[['Add the difference to 180° to get twice the larger angle.',`180° + ${d}° = ${180+d}°`],['Halve it.',`${180+d}° ÷ 2 = ${big}°`]],
  slips:[s(small,'the smaller angle was given','∠ADC is the larger angle.'),s(180-d,'the difference was only taken from 180°','That leaves twice the smaller angle. ∠ADC is the larger one.')]});
}
export default define(6,PATTERNS);
