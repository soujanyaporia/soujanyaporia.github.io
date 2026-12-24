import {define,type Maker,type Pattern} from './define';
import {figure,polar,type FigureItem,type Pt} from './figure';
import type {Slip,Step} from '../core/kit';

/** Angles and shapes for Primary 5. Every drawing is built from the question's own numbers, so it is to scale. */
type Points=Record<string,Pt>;
function draw(label:string,P:Points,lines:string[],marks:FigureItem[]=[],nudge:Record<string,[number,number]>={},under:FigureItem[]=[],note?:string){
 const all=Object.values(P),cx=all.reduce((s,p)=>s+p[0],0)/all.length,cy=all.reduce((s,p)=>s+p[1],0)/all.length;
 return figure(label,[...under,...lines.map(l=>({k:'line' as const,p:[...l].map(n=>P[n])})),...marks,
  ...Object.entries(P).map(([t,at])=>{const d=Math.hypot(at[0]-cx,at[1]-cy)||1,[dx,dy]=nudge[t]??[14*(at[0]-cx)/d,14*(at[1]-cy)/d];return {k:'text' as const,at,t,dx,dy};})],note);
}
const mark=(P:Points,name:string,t='?'):FigureItem=>({k:'angle',at:P[name[1]],a:P[name[0]],b:P[name[2]],t});
const given=(P:Points,name:string,d:number)=>mark(P,name,`${d}°`);
const corner=(P:Points,name:string):FigureItem=>({k:'angle',at:P[name[1]],a:P[name[0]],b:P[name[2]],right:true});
const same=(P:Points,line:string,n=1):FigureItem=>({k:'equal',a:P[line[0]],b:P[line[1]],n});
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const solve=(m:Maker,p:{context:string[];ask:string;answer:number;picture:ReturnType<typeof figure>;clue:string;start:string;steps:Step[];slips:Slip[]})=>m.ask({...p,unit:'°',slips:p.slips.filter(x=>Number(x.value)>0&&Number(x.value)<360)});
const rad=Math.PI/180;
const A5=['P5.S.ANGLE.01','P5.S.ANGLE.03','P5.S.ANGLE.04'],T5=['P5.S.SHAPE.01','P5.S.SHAPE.03'];

/* ---- crossing lines: which statement is false / true ---- */
type Claim=[stmt:string,truth:boolean,why:string];
const ON_LINE='lie on one straight line, so they add up to 180°.';
function claimsOf(split:boolean):Claim[]{
 if(!split)return [
  ['a = c',true,'∠a and ∠c are vertically opposite, so they are equal.'],['b = d',true,'∠b and ∠d are vertically opposite, so they are equal.'],
  ['a + b = 180',true,`∠a and ∠b ${ON_LINE}`],['b + c = 180',true,`∠b and ∠c ${ON_LINE}`],['c + d = 180',true,`∠c and ∠d ${ON_LINE}`],['a + d = 180',true,`∠a and ∠d ${ON_LINE}`],
  ['a = b',false,'∠a and ∠b are next to each other on a straight line. They add up to 180°, so they are not equal.'],['a = d',false,'∠a and ∠d are next to each other on a straight line. They add up to 180°, so they are not equal.'],
  ['b = c',false,'∠b and ∠c are next to each other on a straight line. They add up to 180°, so they are not equal.'],['c = d',false,'∠c and ∠d are next to each other on a straight line. They add up to 180°, so they are not equal.'],
  ['a + c = 180',false,'∠a and ∠c are vertically opposite. They are equal, but they do not make a straight line together.'],['b + d = 180',false,'∠b and ∠d are vertically opposite. They are equal, but they do not make a straight line together.']];
 return [
  ['c = e + f',true,'∠e and ∠f together make the angle that is vertically opposite ∠c.'],['b = d',true,'∠b and ∠d are vertically opposite, so they are equal.'],
  ['e + f + b = 180',true,`∠e, ∠f and ∠b ${ON_LINE}`],['e + f + d = 180',true,`∠e, ∠f and ∠d ${ON_LINE}`],['b + c = 180',true,`∠b and ∠c ${ON_LINE}`],['c + d = 180',true,`∠c and ∠d ${ON_LINE}`],
  ['e = f',false,'∠e and ∠f are two parts of one angle. Nothing makes them equal.'],['e + f = b',false,'∠e + ∠f and ∠b make 180°, so they are not equal.'],['e + f = d',false,'∠e + ∠f and ∠d make 180°, so they are not equal.'],
  ['e + b = 180',false,'∠e is only a part of the angle that is on the straight line with ∠b, so ∠e + ∠b is less than 180°.'],['f + d = 180',false,'∠f is only a part of the angle that is on the straight line with ∠d, so ∠f + ∠d is less than 180°.'],
  ['c = b',false,'∠c and ∠b are next to each other on a straight line. They add up to 180°, so they are not equal.'],['e = c',false,'∠e is only a part of the angle that is vertically opposite ∠c.'],['e + f + c = 180',false,'∠e + ∠f is equal to ∠c, so ∠e + ∠f + ∠c is double ∠c, not 180°.']];
}
const show=(t:string)=>t.replace(/\b([a-f])\b/g,'∠$1').replace(/180$/,'180°');

/* ---- polygons: count corners smaller than 90° ---- */
const interior=(p:Pt[],i:number)=>{const n=p.length,a=p[(i+n-1)%n],v=p[i],b=p[(i+1)%n],e1=[v[0]-a[0],v[1]-a[1]],e2=[b[0]-v[0],b[1]-v[1]];return 180-Math.atan2(e1[0]*e2[1]-e1[1]*e2[0],e1[0]*e2[0]+e1[1]*e2[1])/rad;};

/* ---- identify parallelograms ---- */
type Quad={name:string;pts:Pt[];para:boolean;marks:(o:Pt)=>FigureItem[]};
const sh=(p:Pt[],o:Pt):Pt[]=>p.map(q=>[q[0]+o[0],q[1]+o[1]]);
const lineMark=(p:Pt[],a:number,b:number,n:number,kind:'equal'|'parallel'):FigureItem=>({k:kind,a:p[a],b:p[b],n});

const PATTERNS:Pattern[]=[
 {id:'p5-connected-isosceles',family:'angles:F011',from:[99773,45406],title:'Two isosceles triangles that share a side',objective:'Use equal base angles and the angle sum of a triangle in two isosceles triangles that share one side.',skillIds:T5,
  make:m=>{
   const v=m.variant(3),{b,e}=m.until(()=>({b:m.r.int(54,76),e:m.r.int(22,52)}),x=>x.e!==x.b&&x.e!==180-2*x.b);
   const bac=180-2*b,bad=bac+e,d=180-2*e;
   const A:Pt=[0,0],C:Pt=[10,0],P:Points={A,B:polar(A,10,bac),C,D:[5,-5*Math.tan(e*rad)]};
   const base=[same(P,'AB'),same(P,'AC'),same(P,'DA',2),same(P,'DC',2)];
   const facts=['AB = AC.','DA = DC.'];
   const lab=(g:string)=>`Two isosceles triangles ABC and ADC share the side AC. AB = AC and DA = DC. ${g}`;
   if(v===0)return solve(m,{context:[...facts,`∠ABC = ${b}°.`,`∠BAD = ${bad}°.`],ask:'Find ∠ADC.',answer:d,
    picture:draw(lab(`Angle ABC is ${b} degrees and angle BAD is ${bad} degrees.`),P,['ABCA','ADC'],[...base,given(P,'ABC',b),given(P,'BAD',bad),mark(P,'ADC')]),
    clue:'The base angles of an isosceles triangle are equal. Start with triangle ABC, then use what you find in triangle ADC.',start:`In triangle ABC, AB = AC, so ∠ACB = ∠ABC = ${b}°. Find ∠BAC.`,
    steps:[['Find ∠BAC in triangle ABC.',`180° − ${b}° − ${b}° = ${bac}°`],['Take ∠BAC away from ∠BAD to find ∠CAD.',`${bad}° − ${bac}° = ${e}°`],['DA = DC, so ∠DCA is also this size. Find the third angle of triangle ADC.',`180° − ${e}° − ${e}° = ${d}°`]],
    slips:[s(e,'only ∠CAD was found','That is ∠CAD. Triangle ADC has two angles of that size. Find the third one.'),s((180-bad)/2,'∠BAD was used as the top angle of an isosceles triangle','∠BAD is not an angle of triangle ADC. Find ∠CAD first.'),s(180-e,'only one base angle was taken away','Take away both base angles, ∠DAC and ∠DCA.')]});
   if(v===1)return solve(m,{context:[...facts,`∠ABC = ${b}°.`,`∠ADC = ${d}°.`],ask:'Find ∠BCD.',answer:b+e,
    picture:draw(lab(`Angle ABC is ${b} degrees and angle ADC is ${d} degrees.`),P,['ABCA','ADC'],[...base,given(P,'ABC',b),given(P,'ADC',d),mark(P,'BCD')]),
    clue:'∠BCD is made of two angles, ∠ACB and ∠ACD. Find each one with the base angles of an isosceles triangle.',start:`AB = AC, so ∠ACB = ∠ABC = ${b}°. Now find ∠ACD in triangle ADC.`,
    steps:[['DA = DC, so ∠ACD = ∠CAD. Find ∠ACD.',`(180° − ${d}°) ÷ 2 = ${e}°`],['AB = AC, so ∠ACB = ∠ABC.',`∠ACB = ${b}°`],['Add the two parts of ∠BCD.',`${b}° + ${e}° = ${b+e}°`]],
    slips:[s(e,'only ∠ACD was found','That is ∠ACD. ∠BCD also includes ∠ACB.'),s(b,'only ∠ACB was found','That is ∠ACB. ∠BCD also includes ∠ACD.'),s(180-d,'the two base angles were not shared equally','That is ∠CAD + ∠ACD together. Divide it by 2 to find ∠ACD.')]});
   return solve(m,{context:[...facts,`∠ADC = ${d}°.`,`∠BAD = ${bad}°.`],ask:'Find ∠ABC.',answer:b,
    picture:draw(lab(`Angle ADC is ${d} degrees and angle BAD is ${bad} degrees.`),P,['ABCA','ADC'],[...base,given(P,'ADC',d),given(P,'BAD',bad),mark(P,'ABC')]),
    clue:'Work backwards. Triangle ADC is isosceles, so it gives you ∠CAD. Then you can find ∠BAC.',start:`DA = DC, so ∠DAC = ∠DCA. Together they are 180° − ${d}°.`,
    steps:[['Find ∠CAD.',`(180° − ${d}°) ÷ 2 = ${e}°`],['Take it away from ∠BAD to find ∠BAC.',`${bad}° − ${e}° = ${bac}°`],['AB = AC, so ∠ABC = ∠ACB. Share what is left of 180°.',`(180° − ${bac}°) ÷ 2 = ${b}°`]],
    slips:[s(bac,'∠BAC was given','That is ∠BAC. ∠ABC and ∠ACB share what is left of 180° equally.'),s(e,'only ∠CAD was found','That is ∠CAD. Take it away from ∠BAD, then use triangle ABC.'),s(180-bac,'the two base angles were not shared equally','That is ∠ABC + ∠ACB together. Divide it by 2.')]});
  }},
 {id:'p5-crossing-lines-claims',family:'angles:F007',from:[51774,45374],title:'Which statement about the angles at a crossing is true or false?',objective:'Use vertically opposite angles and angles on a straight line to test statements about a figure.',skillIds:A5,
  make:m=>{
   const split=m.variant(2)===1,wantFalse=m.r.pick([true,false]);
   const {th,e}=m.until(()=>({th:m.r.pick([52,56,58,62,66,68,112,116,118,122,124,128]),e:m.r.pick([18,20,22,24,26,28])}),x=>x.th-x.e!==x.e);
   const O:Pt=[0,0],S=polar(O,6,th),R=polar(O,6,th+180),Q:Pt=[6,0],Pp:Pt=[-6,0],T=polar(O,6,e);
   const claims=claimsOf(split),chosen=m.r.shuffle(claims.filter(c=>c[1]===wantFalse));
   const one=m.r.shuffle(claims.filter(c=>c[1]===!wantFalse))[0],others=chosen.slice(0,3);
   const items:FigureItem[]=[{k:'line',p:[Pp,Q]},{k:'line',p:[R,S]},...(split?[{k:'line' as const,p:[O,T]},{k:'angle' as const,at:O,a:Q,b:T,t:'e'},{k:'angle' as const,at:O,a:T,b:S,t:'f'}]:[{k:'angle' as const,at:O,a:Q,b:S,t:'a'}]),
    {k:'angle',at:O,a:S,b:Pp,t:'b'},{k:'angle',at:O,a:Pp,b:R,t:'c'},{k:'angle',at:O,a:R,b:Q,t:'d'},
    {k:'text',at:Pp,t:'P',dx:-10,dy:-8},{k:'text',at:Q,t:'Q',dx:10,dy:-8},{k:'text',at:S,t:'S',dx:th>90?-8:8,dy:10},{k:'text',at:R,t:'R',dx:th>90?8:-8,dy:-10}];
   const label=`Two straight lines, PQ and RS, cross at a point. ${split?'A third line is drawn from the crossing point into the angle between the right-hand part of PQ and the upper part of RS. It cuts that angle into two angles, e and f. The other three angles are b, c and d, going round the crossing.':'The four angles at the crossing are a, b, c and d, going round the crossing.'}`;
   const word=wantFalse?'false':'true';
   const ans=show(one[0]);
   return m.choose({ask:`Which statement about the figure is ${word}?`,answer:ans,context:['PQ and RS are straight lines.'],picture:figure(label,items,'Not drawn to scale.'),
    clue:'Two facts help here. Vertically opposite angles are equal. Angles on a straight line add up to 180°.',start:'Test the statements one at a time. For each, ask: are these angles vertically opposite, or are they on a straight line?',
    steps:[['Remember the two facts: vertically opposite angles are equal, and angles on a straight line add up to 180°.'],[`Check “${ans}”.`,one[2]],[`So this statement is ${word}.`,ans]],
    slips:others.map(c=>s(show(c[0]),'a statement of the other kind was chosen',`That statement is ${wantFalse?'true':'false'}. ${c[2]}`))},others.map(c=>show(c[0])));
  }},
 {id:'p5-count-acute-angles',family:'angles:F004',from:[88082,18256],title:'Count the angles smaller than a right angle',objective:'Compare each angle with a right angle and count the acute ones.',skillIds:['P5.S.ANGLE.04','P5.S.SHAPE.01'],
  make:m=>{
   if(m.variant(2)===0){
    const n=m.r.pick([4,5]),O:Pt=[0,0],start=m.r.int(0,359);
    const gaps=m.until(()=>{const w=Array.from({length:n},()=>m.r.int(10,45)),tot=w.reduce((x,y)=>x+y,0),g=w.slice(0,n-1).map(x=>Math.round(x*360/tot));g.push(360-g.reduce((x,y)=>x+y,0));return g;},g=>g.every(x=>x>=30&&x<=150&&Math.abs(x-90)>=11)&&g.filter(x=>x<90).length>=1&&g.filter(x=>x<90).length<=n-2);
    const dirs=gaps.map((_,i)=>start+gaps.slice(0,i).reduce((x,y)=>x+y,0)),pts=dirs.map(d=>polar(O,6,d)),acute=gaps.filter(x=>x<90).length;
    const items:FigureItem[]=[...pts.map(p=>({k:'line' as const,p:[O,p]})),...pts.map((p,i)=>({k:'angle' as const,at:O,a:p,b:pts[(i+1)%n],t:String(i+1)})),{k:'dot',at:O}];
    return m.ask({ask:'How many of the numbered angles are smaller than 90°?',answer:acute,context:[`${n} straight lines start at the same point. They make ${n} angles around it, numbered 1 to ${n}.`],
     picture:figure(`${n} lines start at one point and make ${n} angles around it, numbered 1 to ${n}. The angles are not given in degrees.`,items),
     clue:'An angle smaller than a right angle is an acute angle. Compare each angle with the corner of a square, which is 90°.',start:'Look at angle 1, then angle 2, and so on. Say “smaller”, “right angle” or “bigger” for each one.',
     steps:[['Compare each angle with a right angle (90°).',gaps.map((g,i)=>`${i+1}: ${g<90?'smaller':'bigger'}`).join(', ')],['Count the angles that are smaller than 90°.',`${acute}`]],
     slips:[s(n-acute,'the angles bigger than a right angle were counted','Those are the bigger ones. Count the angles that are smaller than a right angle.')]});
   }
   const n=m.r.pick([5,6]),poly=m.until(()=>{const base=360/n,off=m.r.int(0,40),p:Pt[]=Array.from({length:n},(_,i)=>polar([0,0],m.r.int(35,80)/10,off+i*base+m.r.int(-Math.floor(base*.28),Math.floor(base*.28))));
    return p;},p=>{const a=p.map((_,i)=>interior(p,i)),k=a.filter(x=>x<90).length;return a.every(x=>Math.abs(x-90)>=11&&Math.abs(x-180)>=10&&x>8)&&k>=1&&k<=3&&p.every((q,i)=>Math.hypot(q[0]-p[(i+1)%n][0],q[1]-p[(i+1)%n][1])>1.8);});
   const ang=poly.map((_,i)=>interior(poly,i)),acute=ang.filter(x=>x<90).length;
   return m.ask({ask:'How many of the corners inside this shape are smaller than 90°?',answer:acute,context:[`The shape has ${n} straight sides and ${n} corners.`],
    picture:figure(`A closed shape with ${n} straight sides and ${n} corners, each marked with a dot. The angles are not given in degrees.`,[{k:'poly',p:poly,fill:'a'},...poly.map(p=>({k:'dot' as const,at:p}))]),
    clue:'Look at the angle inside the shape at each corner. An angle that points inwards is bigger than 180°, so it is not smaller than 90°.',start:'Go round the shape one corner at a time. Compare the inside angle with the corner of a square.',
    steps:[['Compare the inside angle at each corner with a right angle (90°).',ang.map((g,i)=>`${i+1}: ${g<90?'smaller':'bigger'}`).join(', ')],['Count the corners with an inside angle smaller than 90°.',`${acute}`]],
    slips:[s(n-acute,'the corners that are not acute were counted','Those corners are 90° or bigger. Count the corners that are smaller than a right angle.')]});
  }},
 {id:'p5-parallelogram-angle-ratio',family:'angles:F009',from:[99800],title:'Share an angle of a parallelogram in a ratio',objective:'Find the angle of a parallelogram, share it in a ratio and use it to find an angle in the triangle beside it.',skillIds:['P5.S.SHAPE.02','P5.S.SHAPE.03','P5.S.ANGLE.04'],
  make:m=>{
   const fit=(x:{p:number;q:number;k:number;L:number})=>{const T=(x.p+x.q)*x.k,D=polar([0,0],x.L,T),E=D[1]/Math.tan(x.q*x.k*rad);return T>=95&&T<=135&&E>D[0]+.8&&E<D[0]+9.2;};
   const {p,q,k,L}=m.until(()=>{const [p,q]=m.r.pick([[1,2],[2,3],[3,4],[1,3],[2,5],[3,5],[1,4],[2,1],[3,2],[4,3]]);return {p,q,k:m.r.int(10,26),L:m.r.pick([5,6,7])};},fit);
   const v=m.variant(3),T=(p+q)*k,mm=p*k,nn=q*k,abc=180-T,A:Pt=[0,0],B:Pt=[10,0],D=polar(A,L,T),C:Pt=[B[0]+D[0],D[1]],E:Pt=[D[1]/Math.tan(nn*rad),D[1]];
   const P:Points={A,B,C,D,E},under:FigureItem[]=[{k:'parallel',a:A,b:B,n:1},{k:'parallel',a:D,b:C,n:1},{k:'parallel',a:A,b:D,n:2},{k:'parallel',a:B,b:C,n:2}];
   const lines=['ABCDA','AE'],ratio=`∠DAE : ∠EAB = ${p} : ${q}.`,base=['ABCD is a parallelogram.','E is a point on DC.'];
   const label=(g:string)=>`Parallelogram ABCD with a line AE drawn to the point E on the side DC. ${g} The ratio of angle DAE to angle EAB is ${p} to ${q}.`;
   const shareStep:Step=[`Share ∠DAB in the ratio ${p} : ${q}. ${p+q} equal parts make ${T}°, so one part is`,`${T}° ÷ ${p+q} = ${k}°`];
   if(v===0)return m.pair({ask:'(a) Find ∠DAE. (b) Find ∠AED.',context:[...base,`∠ABC = ${abc}°.`,ratio],
    picture:draw(label(`Angle ABC is ${abc} degrees.`),P,lines,[given(P,'ABC',abc),mark(P,'DAE','a'),mark(P,'AED','b')],{},under),
    clue:'Angles next to each other in a parallelogram add up to 180°. Opposite angles are equal. Share the angle DAB in the ratio.',start:`∠DAB and ∠ABC are next to each other, so find ∠DAB = 180° − ${abc}°.`,
    steps:[['Find ∠DAB.',`180° − ${abc}° = ${T}°`],shareStep,['(a) ∠DAE is made of '+p+' parts.',`${p} × ${k}° = ${mm}°`],['Opposite angles are equal, so ∠ADE = ∠ABC.',`∠ADE = ${abc}°`],['(b) Use triangle ADE.',`180° − ${abc}° − ${mm}° = ${nn}°`]]},[mm,nn],['(a) ∠DAE (°)','(b) ∠AED (°)']);
   if(v===1)return solve(m,{context:[...base,`∠BCD = ${T}°.`,ratio],ask:'Find ∠AEC.',answer:180-nn,
    picture:draw(label(`Angle BCD is ${T} degrees.`),P,lines,[given(P,'BCD',T),mark(P,'AEC')],{},under),
    clue:'Opposite angles of a parallelogram are equal, so ∠DAB is the same size as ∠BCD. Share it in the ratio, then use triangle ADE and the straight line DEC.',start:`∠DAB = ∠BCD = ${T}°. Share it in the ratio ${p} : ${q}.`,
    steps:[shareStep,['Find ∠DAE.',`${p} × ${k}° = ${mm}°`],['∠ADE and ∠DAB are next to each other, so they add up to 180°.',`∠ADE = 180° − ${T}° = ${abc}°`],['Find ∠AED in triangle ADE.',`180° − ${abc}° − ${mm}° = ${nn}°`],['DEC is a straight line.',`180° − ${nn}° = ${180-nn}°`]],
    slips:[s(nn,'∠AED was given','That is ∠AED. ∠AEC is on the same straight line, so they add up to 180°.'),s(180-mm,'the wrong part of the ratio was used','Check which part of the ratio belongs to ∠DAE.'),s(T,'the angle was not shared','∠DAB must be shared in the ratio first.')]});
   return solve(m,{context:[...base,`∠ADC = ${abc}°.`,ratio],ask:'Find ∠EAB.',answer:nn,
    picture:draw(label(`Angle ADC is ${abc} degrees.`),P,lines,[given(P,'ADC',abc),mark(P,'EAB')],{},under),
    clue:'Angles next to each other in a parallelogram add up to 180°. That gives you ∠DAB, which is the angle shared in the ratio.',start:`∠ADC and ∠DAB are next to each other, so ∠DAB = 180° − ${abc}°.`,
    steps:[['Find ∠DAB.',`180° − ${abc}° = ${T}°`],shareStep,[`∠EAB is made of ${q} parts.`,`${q} × ${k}° = ${nn}°`]],
    slips:[s(mm,'the wrong part of the ratio was used','Check which part of the ratio belongs to ∠EAB.'),s(T,'the angle was not shared','∠DAB must be shared in the ratio first.')]});
  }},
 {id:'p5-rectangle-isosceles-angle',family:'angles:F022',from:[11720],title:'An isosceles triangle inside a rectangle',objective:'Use equal sides to find the angles of an isosceles triangle, then take them from the right angles of a rectangle.',skillIds:['P5.S.SHAPE.01','P5.S.SHAPE.03','P5.S.ANGLE.04'],
  make:m=>{
   const v=m.variant(3),W=m.r.int(10,12),H=m.r.int(5,7),A:Pt=[0,H],B:Pt=[W,H],Cc:Pt=[W,0],Dd:Pt=[0,0];
   const rectMarks=(P:Points)=>['DAB','ABC','BCD','CDA'].map(n=>corner(P,n));
   if(v===2){const x=2*m.r.int(10,25),E=polar(B,H,180+x),P:Points={A,B,C:Cc,D:Dd,E},y=(90+x)/2;
    return solve(m,{context:['ABCD is a rectangle.','BE = BC.',`∠ABE = ${x}°.`],ask:'Find ∠BEC.',answer:y,
     picture:draw(`Rectangle ABCD with a point E inside it. The lines BE and CE are drawn. BE is equal to BC. Angle ABE is ${x} degrees.`,P,['ABCDA','BE','CE'],[...rectMarks(P),same(P,'BE'),same(P,'BC'),given(P,'ABE',x),mark(P,'BEC')]),
     clue:'The corner of a rectangle is 90°. Triangle BCE has two equal sides, so it has two equal angles.',start:`∠ABC is 90°, so ∠CBE is 90° − ${x}°.`,
     steps:[['Find ∠CBE, the angle at the top of triangle BCE.',`90° − ${x}° = ${90-x}°`],['BE = BC, so ∠BEC = ∠BCE. Share what is left of 180°.',`(180° − ${90-x}°) ÷ 2 = ${y}°`]],
     slips:[s(90-x,'only ∠CBE was found','That is ∠CBE. Use it to find the two equal angles of triangle BCE.'),s(180-(90-x),'the two equal angles were not shared','That is ∠BEC + ∠BCE together. Divide it by 2.'),s((180-x)/2,'the wrong angle was used as the top angle','∠ABE is not an angle of triangle BCE. Use ∠CBE.')]});}
   const x=m.until(()=>m.r.int(22,50),z=>z!==45),E:Pt=[W-(H/2)/Math.tan(x*rad),H/2],P:Points={A,B,C:Cc,D:Dd,E},y=90-x,theta=2*x;
   const label=(g:string)=>`Rectangle ABCD with a point E inside it. The lines BE and CE are drawn. EB is equal to EC. ${g}`;
   if(v===0)return solve(m,{context:['ABCD is a rectangle.','EB = EC.',`∠BEC = ${theta}°.`],ask:'Find ∠ABE.',answer:x,
    picture:draw(label(`Angle BEC is ${theta} degrees.`),P,['ABCDA','EB','EC'],[...rectMarks(P),same(P,'EB'),same(P,'EC'),given(P,'BEC',theta),mark(P,'ABE')],{E:[-14,0]}),
    clue:'EB = EC, so triangle EBC is isosceles and ∠EBC = ∠ECB. The corner B of the rectangle is 90°.',start:`Find ∠EBC. The two base angles of triangle EBC share 180° − ${theta}°.`,
    steps:[['Find ∠EBC.',`(180° − ${theta}°) ÷ 2 = ${y}°`],['∠ABC is a right angle. Take ∠EBC away.',`90° − ${y}° = ${x}°`]],
    slips:[s(y,'∠EBC was found, not ∠ABE','That is ∠EBC. ∠ABE is what is left of the right angle at B.'),s(180-theta,'the base angles were not shared','That is ∠EBC + ∠ECB together. Divide it by 2 first.'),s(90-theta,'the angle at the top of the triangle was taken from 90°','∠BEC is not part of the corner at B. Find ∠EBC first.')]});
   return solve(m,{context:['ABCD is a rectangle.','EB = EC.',`∠ABE = ${x}°.`],ask:'Find ∠BEC.',answer:theta,
    picture:draw(label(`Angle ABE is ${x} degrees.`),P,['ABCDA','EB','EC'],[...rectMarks(P),same(P,'EB'),same(P,'EC'),given(P,'ABE',x),mark(P,'BEC')],{E:[-14,0]}),
    clue:'The corner B of the rectangle is 90°. EB = EC, so the two base angles of triangle EBC are equal.',start:`Find ∠EBC. It is what is left of the right angle at B after ${x}° is taken away.`,
    steps:[['Find ∠EBC.',`90° − ${x}° = ${y}°`],['EB = EC, so ∠ECB is the same size. Find the third angle of triangle EBC.',`180° − ${y}° − ${y}° = ${theta}°`]],
    slips:[s(y,'only ∠EBC was found','That is ∠EBC. Triangle EBC has two angles of that size. Find the third one.'),s(180-y,'only one base angle was taken away','Take away both base angles, ∠EBC and ∠ECB.'),s(x,'the given angle was repeated','That is ∠ABE, which was given. Find ∠BEC.')]});
  }},
 {id:'p5-grid-triangle-angle',family:'angles:F027',from:[100579],title:'Angles of a triangle drawn on a square grid',objective:'Read lines along the grid and across its squares to find an angle of a triangle.',skillIds:T5,
  make:m=>{
   const v=m.variant(3),k=m.r.int(2,5),turn=m.r.int(0,3),mirror=m.r.pick([1,-1]);
   const tf=(p:Pt):Pt=>{let x=mirror*p[0],y=p[1];for(let i=0;i<turn;i++)[x,y]=[-y,x];return [x,y];};
   const base:Record<string,Pt>=v===1?{A:[0,0],B:[2*k,0],C:[k,k]}:v===0?{A:[0,0],B:[k,0],C:[k,k]}:{A:[0,0],B:[k,0],C:[k,k],D:[k,2*k]};
   const P:Record<string,Pt>=Object.fromEntries(Object.entries(base).map(([n,p])=>[n,tf(p)]));
   const xs=Object.values(P).map(p=>p[0]),ys=Object.values(P).map(p=>p[1]),x0=Math.min(...xs)-1,x1=Math.max(...xs)+1,y0=Math.min(...ys)-1,y1=Math.max(...ys)+1;
   const grid:FigureItem[]=[];for(let x=x0;x<=x1;x++)grid.push({k:'line',p:[[x,y0],[x,y1]],thin:true});for(let y=y0;y<=y1;y++)grid.push({k:'line',p:[[x0,y],[x1,y]],thin:true});
   const go=(from:string,to:string)=>{const dx=P[to][0]-P[from][0],dy=P[to][1]-P[from][1],nx=Math.abs(dx),ny=Math.abs(dy);
    if(dx&&dy)return `${nx} squares ${dx>0?'to the right':'to the left'} and ${ny} squares ${dy>0?'up':'down'} from ${from}`;
    return dx?`${nx} squares ${dx>0?'to the right of':'to the left of'} ${from}`:`${ny} squares ${dy>0?'above':'below'} ${from}`;};
   const where=`B is ${go('A','B')}, on the same line of the grid. C is ${go(v===1?'A':'B','C')}.${v===2?` D is ${go('C','D')}.`:''}`;
   const lab=`Triangle ABC${v===2?' and the line CD':''} drawn on a square grid. ${where}`;
   const gx=xs.reduce((x,y)=>x+y,0)/xs.length,gy=ys.reduce((x,y)=>x+y,0)/ys.length;
   const letters=Object.entries(P).map(([n,at])=>{const d=Math.hypot(at[0]-gx,at[1]-gy)||1;return {k:'text' as const,at,t:n,dx:14*(at[0]-gx)/d,dy:14*(at[1]-gy)/d};});
   const tri:FigureItem[]=[{k:'poly',p:[P.A,P.B,P.C],fill:'a'},...(v===2?[{k:'line' as const,p:[P.C,P.D]}]:[])];
   const ask=v===2?'Find ∠ACD.':'Find ∠ACB.',ans=v===2?135:v===1?90:45;
   const mk:FigureItem=v===2?{k:'angle',at:P.C,a:P.A,b:P.D,t:'?'}:{k:'angle',at:P.C,a:P.A,b:P.B,t:'?'};
   const steps:Step[]=v===0?[['AB and BC both run along lines of the grid, one across and one up or down, so ∠ABC is a right angle.'],[`AB and BC are both ${k} squares long, so triangle ABC is isosceles. Its other two angles are equal.`],['Share what is left of 180°.',`(180° − 90°) ÷ 2 = 45°`]]
    :v===1?[['AC goes across the corner of a square at every step. It makes an angle of 45° with the line AB.',`∠CAB = 45°`],['BC does the same on the other side, so ∠CBA = 45°.'],['Find the third angle of the triangle.',`180° − 45° − 45° = 90°`]]
    :[['AB and BC both run along lines of the grid, one across and one up or down, so ∠ABC is a right angle. AB and BC are both the same length.'],['Triangle ABC is isosceles with a right angle at B, so ∠ACB = (180° − 90°) ÷ 2.',`∠ACB = 45°`],['BCD is a straight line.',`180° − 45° = 135°`]];
   return solve(m,{context:v===2?['BCD is a straight line.']:[`The triangle is drawn on a square grid.`],ask,answer:ans,
    picture:figure(lab,[...grid,...tri,...letters,mk],'The grid squares are all the same size.'),
    clue:v===1?'A line that goes across the corners of grid squares makes an angle of 45° with the lines of the grid.':'Lines along the grid meet at right angles. Equal numbers of squares mean equal lengths.',
    start:v===1?'Count the squares AC goes along and the squares it goes up.':'Look at the grid. Which sides are along the grid lines, and how many squares long are they?',steps,
    slips:v===2?[s(45,'∠ACB was found, not ∠ACD','That is ∠ACB. ∠ACD is on the same straight line, so they add up to 180°.'),s(90,'the right angle was given','∠ACD is next to ∠ACB on a straight line. Find ∠ACB first.')]:[s(v===1?45:90,v===1?'a base angle was given':'the right angle was given',v===1?'That is a base angle. Add the two base angles and take them from 180°.':'That is the right angle at B. Share the rest of 180° between the other two angles.')]});
  }},
 {id:'p5-which-parallelogram',family:'new:which-parallelogram',from:[112272],title:'Which figure is a parallelogram?',objective:'Use marks for parallel and equal sides to tell a parallelogram from other four-sided figures.',skillIds:['P5.S.SHAPE.02'],
  make:m=>{
   const v=m.variant(3),h=m.r.pick([2.6,3,3.4]),sk=m.r.pick([1.4,1.8,-1.4,-1.8]);
   const eq=v===1,notQ=v===2;
   const par=(kind:'p'|'r'|'h'):Quad=>{const pts:Pt[]=kind==='r'?[[0,0],[5.4,0],[5.4,h],[0,h]]:kind==='h'?[[0,0],[4.4,0],[6.6,3.81],[2.2,3.81]]:[[0,0],[5,0],[5+sk,h],[sk,h]];
    return {name:kind,pts,para:true,marks:o=>{const p=sh(pts,o);return kind==='r'?[lineMark(p,0,1,1,'parallel'),lineMark(p,3,2,1,'parallel'),lineMark(p,0,3,2,'parallel'),lineMark(p,1,2,2,'parallel'),{k:'angle',at:p[0],a:p[1],b:p[3],right:true}]:kind==='h'?[0,1,2,3].map(i=>lineMark(p,i,(i+1)%4,1,'equal')):
     eq?[lineMark(p,0,1,1,'equal'),lineMark(p,3,2,1,'equal'),lineMark(p,0,3,2,'equal'),lineMark(p,1,2,2,'equal')]:[lineMark(p,0,1,1,'parallel'),lineMark(p,3,2,1,'parallel'),lineMark(p,0,3,2,'parallel'),lineMark(p,1,2,2,'parallel')];}};};
   const trap:Quad={name:'t',pts:[[0,0],[6,0],[4.6,h],[1.2,h]],para:false,marks:o=>{const p=sh([[0,0],[6,0],[4.6,h],[1.2,h]],o);return [lineMark(p,0,1,1,'parallel'),lineMark(p,3,2,1,'parallel')];}};
   const iso:Quad={name:'i',pts:[[0,0],[6,0],[5,h],[1,h]],para:false,marks:o=>{const p=sh([[0,0],[6,0],[5,h],[1,h]],o);return [lineMark(p,0,3,1,'equal'),lineMark(p,1,2,1,'equal')];}};
   const kite:Quad={name:'k',pts:[[3,0],[5.2,1.9],[3,4.6],[0.8,1.9]],para:false,marks:o=>{const p=sh([[3,0],[5.2,1.9],[3,4.6],[0.8,1.9]],o);return [lineMark(p,0,1,1,'equal'),lineMark(p,3,0,1,'equal'),lineMark(p,1,2,2,'equal'),lineMark(p,2,3,2,'equal')];}};
   const bad=m.r.shuffle([trap,iso,kite]);
   const set:Quad[]=notQ?m.r.shuffle([par('p'),par('r'),par('h')]).slice(0,3).concat([bad[0]]):[par('p'),bad[0],bad[1],bad[2]];
   const order=m.r.shuffle(set),offs:Pt[]=[[0,0],[9,0],[0,6.5],[9,6.5]],names=['A','B','C','D'];
   const items:FigureItem[]=[];
   order.forEach((qd,i)=>{const o=offs[i],p=sh(qd.pts,o),cx=p.reduce((x,y)=>x+y[0],0)/4,cy=p.reduce((x,y)=>x+y[1],0)/4;items.push({k:'poly',p,fill:'a'},...qd.marks(o),{k:'text',at:[cx,cy],t:names[i],big:true});});
   const target=order.findIndex(qd=>qd.para===!notQ),ans=`Figure ${names[target]}`;
   const desc=order.map((_,i)=>`Figure ${names[i]}`).join(', ');
   return m.choose({ask:notQ?'Which figure is not a parallelogram?':'Which figure is a parallelogram?',answer:ans,context:['Sides with the same number of arrows are parallel. Sides with the same number of small strokes are equal.'+(notQ?' A small square marks a right angle.':'')],
    picture:figure(`Four four-sided figures, ${desc}, in a 2 by 2 arrangement. Marks on the sides show equal or parallel sides.`,items,'Not drawn to scale.'),
    clue:'A parallelogram has two pairs of parallel sides. Its opposite sides are equal in length.',start:'Look at each figure. Do the marks show both pairs of opposite sides parallel, or both pairs of opposite sides equal?',
    steps:[['Check the marks on each figure for two pairs of parallel or equal opposite sides.'],[notQ?'Three figures have both pairs of opposite sides marked. One does not.':'Only one figure has both pairs of opposite sides marked.',ans]],
    slips:[]},names.map(n=>`Figure ${n}`).filter(n=>n!==ans));
  }},
];
export default define(5,PATTERNS);
