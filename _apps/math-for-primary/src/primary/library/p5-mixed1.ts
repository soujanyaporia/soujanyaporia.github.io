import {define,type Pattern} from './define';
import {apex,figure,polar,table,type FigureItem,type Pt} from './figure';
import {NAMES,fraction,gcd,mixed,num,plain,two,type Slip,type Step} from '../core/kit';

/** Mixed Primary 5 types found in papers: fractions, rounding, angles, tables, rates and time. */
const say=(value:string|number,slip:string,reply:string):Slip=>({value,slip,say:reply});
const simple={requireSimplified:true};
const both={requireSimplified:true,requireMixed:true};

/* ---------- fractions ---------- */
interface F {N:number;D:number;text:string}
const mix=(a:number,b:number,c:number):F=>({N:a*c+b,D:c,text:`${a} ${b}/${c}`});
const prop=(p:number,q:number):F=>({N:p,D:q,text:`${p}/${q}`});
const whole=(n:number):F=>({N:n,D:1,text:String(n)});
const disp=(f:F)=>f.D===1?String(f.N):`${f.N}/${f.D}`;
function prod(fs:F[]){const N=fs.reduce((s,f)=>s*f.N,1),D=fs.reduce((s,f)=>s*f.D,1),g=gcd(N,D);return {N,D,pn:N/g,pd:D/g};}
function multSteps(fs:F[]):Step[]{
 const st:Step[]=[],mixes=fs.filter(f=>f.text.includes(' ')),{N,D,pn,pd}=prod(fs);
 if(mixes.length)st.push(['Change each mixed number to an improper fraction.',mixes.map(f=>`${f.text} = ${f.N}/${f.D}`).join(', ')]);
 st.push(['Multiply the numerators, and multiply the denominators.',`${fs.map(disp).join(' × ')} = ${N}/${D}`]);
 if(pn!==N)st.push(['Simplify the fraction.',`${N}/${D} = ${pn}/${pd}`]);
 if(pn>pd)st.push(['Write the improper fraction as a mixed number.',`${pn}/${pd} = ${mixed(pn,pd)}`]);
 return st;
}
const res=(fs:F[])=>{const {pn,pd}=prod(fs);return {text:mixed(pn,pd),improper:pn>pd,pn,pd};};

/* ---------- angle figures ---------- */
type Points=Record<string,Pt>;
function draw(label:string,P:Points,lines:string[],marks:FigureItem[]=[],nudge:Record<string,[number,number]>={}){
 const all=Object.values(P),cx=all.reduce((s,p)=>s+p[0],0)/all.length,cy=all.reduce((s,p)=>s+p[1],0)/all.length;
 return figure(label,[...lines.map(l=>({k:'line' as const,p:[...l].map(n=>P[n])})),...marks,
  ...Object.entries(P).map(([t,at])=>{const d=Math.hypot(at[0]-cx,at[1]-cy)||1,[dx,dy]=nudge[t]??[14*(at[0]-cx)/d,14*(at[1]-cy)/d];return {k:'text' as const,at,t,dx,dy};})]);
}
const mark=(P:Points,name:string,t?:string):FigureItem=>({k:'angle',at:P[name[1]],a:P[name[0]],b:P[name[2]],...(t?{t}:{})});

/* ---------- time ---------- */
const clock12=(mins:number)=>{const h=Math.floor(mins/60)%24,mm=String(mins%60).padStart(2,'0');return `${h%12||12}.${mm} ${h<12?'a.m.':'p.m.'}`;};
const clock24=(mins:number)=>`${String(Math.floor(mins/60)%24).padStart(2,'0')}${String(mins%60).padStart(2,'0')} h`;

const PATTERNS:Pattern[]=[
 {id:'p5-m1-multiply-fractions',family:'read:p5-001',from:[41343,62008],title:'Multiply fractions, mixed numbers and whole numbers',objective:'Multiply a fraction, a mixed number and a whole number together and give the product in simplest form.',skillIds:['P5.S.FRAC.06','P5.S.FRAC.07'],
  make:m=>{
   const v=m.variant(4),bare=m.r.int(0,1)===0;
   const fs=m.until(()=>{
    if(v===0){const c=m.r.pick([3,4,5,6,8]);let b=m.r.int(1,c-1);while(gcd(b,c)!==1)b=(b%(c-1))+1;return [mix(m.r.int(1,5),b,c),whole(m.r.int(2,9))];}
    const mk=()=>{const q=m.r.pick([2,3,4,5,6,8,9,10]);let p=m.r.int(1,q-1);while(gcd(p,q)!==1)p=(p%(q-1))+1;return prop(p,q);};
    const mk2=()=>{const f=mk();return mix(m.r.int(1,4),f.N,f.D);};
    if(v===1)return [mk(),mk()];
    if(v===2)return [mk2(),mk()];
    return [m.r.int(0,1)?mk2():mk(),mk()];
   },x=>{const r=prod(x);return r.pd>1&&multSteps(x).length>=2&&(v===1?x[0].D!==x[1].D||x[0].N!==x[1].N:true)&&r.pn<=60&&r.pd<=60;});
   const r=res(fs),extra=r.improper?both:simple,[f1,f2]=fs,how=r.improper?'Give your answer as a mixed number.':'Give your answer in its simplest form.';
   const [A,B]=two(m.r);
   let context:string[]|undefined,ask:string,unit:string|undefined;
   if(v===0){
    if(bare)ask=`Find the value of ${f1.text} × ${f2.text}. ${how}`;
    else{const s=m.r.pick([['bag of rice','kg','bags','rice'],['ribbon','m','ribbons','ribbon'],['jug of juice','ℓ','jugs','juice']]);context=[`${A} has ${f2.text} ${s[2]}. Each ${s[0]} holds ${f1.text} ${s[1]}.`];ask=`How much ${s[3]} is there in all? ${how}`;unit=s[1];}
   }else if(v===1)ask=`Find the product of ${f1.text} and ${f2.text}. ${how}`;
   else if(v===2){if(bare)ask=`Find the value of ${f1.text} × ${f2.text}. ${how}`;else{context=[`${B} has a rope ${f1.text} m long. ${B} uses ${f2.text} of it.`];ask=`How long is the rope that ${B} uses? ${how}`;unit='m';}}
   else{context=[`A rectangle is ${f1.text} m long and ${f2.text} m wide.`];ask=`Find the area of the rectangle. ${how}`;unit='m²';}
   const slips:Slip[]=[];
   if(v===0&&unit===undefined||v===0){const a=Math.floor(f1.N/f1.D),b=f1.N-a*f1.D;slips.push(say(`${a*f2.N} ${b}/${f1.D}`,'only the whole part was multiplied','Multiply the whole number by the fraction part of the mixed number as well.'));}
   if(r.improper)slips.push(say(`${r.pn}/${r.pd}`,'the answer was left as an improper fraction','Write the improper fraction as a mixed number.'));
   const {N,D}=prod(fs);if(N/D!==r.pn/r.pd&&gcd(N,D)>1)slips.push(say(`${N}/${D}`,'the fraction was not simplified','Divide the top and bottom by the same number to make it simpler.'));
   return m.ask({ask,context,answer:r.text,unit,extra,
    clue:fs.some(f=>f.text.includes(' '))?'Change every mixed number to an improper fraction, then multiply across and simplify.':'Multiply the numerators, multiply the denominators, then simplify.',start:`Start with ${fs.filter(f=>f.text.includes(' ')).map(f=>`${f.text} = ${f.N}/${f.D}`).join(' and ')||`${disp(f1)} × ${disp(f2)}`}.`,
    steps:multSteps(fs),slips});
  }},
 {id:'p5-m1-rounding-extremes',family:'read:p5-014',from:[45998,92496],title:'Smallest or greatest decimal that rounds to a given value',objective:'Find the smallest or greatest number with a stated number of decimal places that rounds to a given decimal.',skillIds:['P4.S.DEC.04','P4.S.WN.02'],
  make:m=>{
   const v=m.variant(3);
   const sentence=(n:number,r:number,X:string,who:string)=>`${who} has ${n} decimal place${n>1?'s':''}. When it is rounded off to ${r===0?'the nearest whole number':`${r} decimal place${r>1?'s':''}`}, it is ${X}.`;
   const range=(n:number,r:number,U:number)=>{const S=10**n,step=10**(n-r),half=5*10**(n-r-1),Xs=U*step;return {lo:(Xs-half)/S,hi:(Xs+half-1)/S,X:(U/10**r).toFixed(r)};};
   const [n,r]=m.r.pick([[2,1],[3,2],[3,1],[2,1]]),U=m.r.int(31*10**(r-1),9*10**r+40),a=range(n,r,U);
   const shown=(x:number,dp:number)=>x.toFixed(dp).replace(/0+$/,'').replace(/\.$/,'');
   const hiS=shown(a.hi,n),loS=shown(a.lo,n);
   if(v===0)return m.pair({ask:'(a) What is the smallest possible value of the number? (b) What is the greatest possible value of the number?',context:[sentence(n,r,a.X,'A number')],
    clue:'A number rounds up if its next digit is 5 or more, and rounds down if it is 4 or less.',start:`The smallest number that rounds up to ${a.X} is half a step below it. Write it with ${n} decimal places.`,
    steps:[[`Half a step below ${a.X} is the smallest value that still rounds up to ${a.X}.`,`(a) ${loS}`],[`The greatest value has the biggest digits that still round down to ${a.X}, using ${n} decimal places.`,`(b) ${hiS}`]]},[a.lo,a.hi],['(a) Smallest value','(b) Greatest value'],true);
   if(v===1){const lowest=m.r.int(0,1)===0,ans=lowest?a.lo:a.hi,ansS=lowest?loS:hiS;return m.ask({ask:`What is the ${lowest?'smallest':'greatest'} possible value of the number?`,context:[sentence(n,r,a.X,'A number')],answer:ans,
    clue:'A number rounds up if its next digit is 5 or more, and rounds down if it is 4 or less.',start:lowest?`The smallest number that rounds up to ${a.X} is half a step below ${a.X}.`:`The greatest number rounds down to ${a.X}. Use 4 in the next place, then 9s to fill ${n} decimal places.`,
    steps:[[lowest?`The smallest number that still rounds up to ${a.X} is half a step below it.`:`The greatest number that still rounds down to ${a.X} has 4 in the next place and then 9s, up to ${n} decimal places.`,ansS],[`Check: ${ansS} rounds to ${a.X}, but the next number ${lowest?'down':'up'} does not.`,`${ansS} → ${a.X}`]],
    slips:[say(lowest?a.hi:a.lo,lowest?'the greatest value was found':'the smallest value was found',lowest?'That is the greatest value. The question asks for the smallest.':'That is the smallest value. The question asks for the greatest.'),say(Number(a.X),'the rounded value was given','That is the rounded value. Use the number of decimal places stated to find the number itself.')]});}
   const w=m.r.int(1,Math.max(1,Math.floor(Number(a.X))-2)),b=range(1,0,w),diff=a.hi-b.lo;
   return m.ask({ask:'Find the greatest possible value of A − B.',context:[sentence(n,r,a.X,'Number A'),sentence(1,0,String(w),'Number B')],answer:diff,
    clue:'To make A − B as great as possible, take the greatest A and the smallest B.',start:`Find the greatest A and the smallest B first.`,
    steps:[[`Find the greatest value of A (${n} decimal places).`,`${hiS}`],[`Find the smallest value of B (1 decimal place, rounds up to ${w}).`,`${w - 0.5}`],['Subtract.',`${hiS} − ${w-0.5} = ${plain(diff)}`]],
    slips:[say(a.lo-(w+0.4),'the smallest A and greatest B were used','That makes A − B as small as possible. Use the greatest A and the smallest B.'),say(Number(a.X)-w,'the rounded values were used','Use the greatest possible A and the smallest possible B instead.')]});
  }},
 {id:'p5-m1-angle-group-sum',family:'read:p5-007',from:[93906,93926],title:'Sum of a group of marked angles',objective:'Find the total of several marked angles by using the angle sums of the triangles or the angles of a quadrilateral.',skillIds:['P5.S.SHAPE.01','P5.S.ANGLE.04'],
  make:m=>{
   const v=m.variant(3);
   const s=(value:number,slip:string,reply:string)=>say(value,slip,reply);
   if(v===0){
    const t=m.r.int(40,110),O:Pt=[0,0],P:Points={O,A:polar(O,m.r.pick([5,5.5,6]),90+t/2),B:polar(O,m.r.pick([5,5.5,6]),90-t/2),C:polar(O,m.r.pick([5,5.5,6]),270+t/2),D:polar(O,m.r.pick([5,5.5,6]),270-t/2)};
    return m.ask({ask:'Find the sum of ∠a, ∠b, ∠c and ∠d.',context:['AC and BD are straight lines that cross at O.','AB and CD are joined to make two triangles.',`∠AOB = ${t}°.`],answer:360-2*t,unit:'°',
     picture:draw(`Straight lines AC and BD cross at O. AB and CD are joined. Angle AOB is ${t} degrees. The marked angles are a at A and b at B in triangle AOB, and c at C and d at D in triangle COD.`,P,['AC','BD','AB','CD'],[mark(P,'AOB',`${t}°`),mark(P,'OAB','a'),mark(P,'OBA','b'),mark(P,'OCD','c'),mark(P,'ODC','d')],{O:[16,-4]}),
     clue:'Each marked pair belongs to a triangle. Use the angle sum of a triangle, and the angles at O.',start:`∠COD is opposite ∠AOB, so it is also ${t}°.`,
     steps:[['∠COD is vertically opposite ∠AOB.',`∠COD = ${t}°`],['Find ∠a + ∠b in triangle AOB.',`180° − ${t}° = ${180-t}°`],['Find ∠c + ∠d in triangle COD in the same way.',`180° − ${t}° = ${180-t}°`],['Add the two pairs.',`${180-t}° + ${180-t}° = ${360-2*t}°`]],
     slips:[s(180-t,'only one triangle was used','That is ∠a + ∠b only. Triangle COD has two more marked angles.'),s(360-t,'the angle at O was taken from 360° only once','Each triangle has its own angle at O. Use both triangles.')]});
   }
   if(v===1){
    const b=m.r.int(50,80),c=m.r.int(50,80),a=180-b-c,pb=m.r.int(20,b-12),pc=m.r.int(20,c-12),beta=180-pb-pc;
    const B:Pt=[0,0],C:Pt=[10,0],A=apex(B,C,b,c),Q:Points={A,B,C,P:apex(B,C,pb,pc)};
    return m.ask({ask:'Find the sum of ∠x and ∠y.',context:['P is a point inside triangle ABC.','PB and PC are joined.',`∠BAC = ${a}°.`,`∠BPC = ${beta}°.`],answer:beta-a,unit:'°',
     picture:draw(`Triangle ABC with a point P inside it. PB and PC are joined. Angle BAC is ${a} degrees and angle BPC is ${beta} degrees. Angle x is angle ABP and angle y is angle ACP.`,Q,['ABCA','PB','PC'],[mark(Q,'BAC',`${a}°`),mark(Q,'BPC',`${beta}°`),mark(Q,'ABP','x'),mark(Q,'ACP','y')],{P:[0,-16],A:[0,14]}),
     clue:'Find ∠ABC + ∠ACB from the big triangle and ∠PBC + ∠PCB from the small one. The marked angles are the difference.',start:`In triangle ABC, ∠ABC + ∠ACB = 180° − ${a}°.`,
     steps:[['Find ∠ABC + ∠ACB in triangle ABC.',`180° − ${a}° = ${180-a}°`],['Find ∠PBC + ∠PCB in triangle PBC.',`180° − ${beta}° = ${180-beta}°`],['∠x + ∠y is what is left of the first sum.',`${180-a}° − ${180-beta}° = ${beta-a}°`]],
     slips:[s(180-beta,'the angles of the small triangle were found','That is ∠PBC + ∠PCB. Take it away from ∠ABC + ∠ACB.'),s(180-a,'the angles of the big triangle were found','That is ∠ABC + ∠ACB. Take away ∠PBC + ∠PCB.'),s(beta,'the angle at P was given','∠BPC is given. Use it to find ∠PBC + ∠PCB first.')]});
   }
   const pa1=m.r.int(30,65),pc1=m.r.int(30,65),pa2=m.r.int(30,65),pc2=m.r.int(30,65),Bd=180-pa1-pc1,Dd=180-pa2-pc2,top=apex([0,0],[10,0],pa1,pc1),low=apex([0,0],[10,0],pa2,pc2);
   const R:Points={A:[0,0],B:top,C:[10,0],D:[low[0],-low[1]]};
   return m.ask({ask:'Find the sum of ∠x and ∠y.',context:['ABCD is a quadrilateral.',`∠ABC = ${Bd}°.`,`∠CDA = ${Dd}°.`],answer:360-Bd-Dd,unit:'°',
    picture:draw(`Quadrilateral ABCD. Angle ABC is ${Bd} degrees and angle CDA is ${Dd} degrees. Angle x is angle DAB and angle y is angle BCD.`,R,['ABCDA'],[mark(R,'ABC',`${Bd}°`),mark(R,'CDA',`${Dd}°`),mark(R,'DAB','x'),mark(R,'BCD','y')]),
    clue:'The four angles of a quadrilateral add up to 360°. Join A and C to split it into two triangles if it helps.',start:`The four angles of the quadrilateral add up to 360°. Two of them are ${Bd}° and ${Dd}°.`,
    steps:[['Add the two angles that are given.',`${Bd}° + ${Dd}° = ${Bd+Dd}°`],['The four angles of a quadrilateral add up to 360°. Take the given angles away.',`360° − ${Bd+Dd}° = ${360-Bd-Dd}°`]],
    slips:[s(180-Bd,'the angle sum of a triangle was used','A quadrilateral has an angle sum of 360°, not 180°.'),s(Bd+Dd,'the given angles were added','Those are the two angles that are given. Take them away from 360°.')]});
  }},
 {id:'p5-m1-angles-difference-chain',family:'read:p5-013',from:[111928,106145],title:'Angles on a line or at a point linked by differences',objective:'Find an angle on a line or around a point when angles are linked by differences, fractions or multiples.',skillIds:['P5.S.ANGLE.01','P5.S.ANGLE.02','P5.S.ANGLE.04'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const x0=m.r.int(30,80),d=180-2*x0,y0=x0+d,O:Pt=[0,0],Pl:Pt=[-6,0],Q:Pt=[6,0],R=polar(O,6,x0),askY=m.r.int(0,1)===1;
    return m.ask({ask:`Find the size of ∠${askY?'y':'x'}.`,context:['The figure shows a straight line.',`∠y is ${d}° bigger than ∠x.`],answer:askY?y0:x0,unit:'°',
     picture:figure(`A straight line with a line from a point O on it. The two angles on the line are x on the right and y on the left. Angle y is ${d} degrees bigger than angle x.`,[{k:'line',p:[Pl,Q]},{k:'line',p:[O,R]},{k:'angle',at:O,a:Q,b:R,t:'x'},{k:'angle',at:O,a:R,b:Pl,t:'y'}]),
     clue:'Angles on a straight line add up to 180°. If one angle is bigger by a number of degrees, take that out and share what is left.',start:`Take the extra ${d}° away from 180°. What is left is 2 equal parts.`,
     steps:[['Take the difference away from the straight line.',`180° − ${d}° = ${180-d}°`],['Share it between the two equal angles to find ∠x.',`${180-d}° ÷ 2 = ${x0}°`],...(askY?[['∠y is the difference bigger.',`${x0}° + ${d}° = ${y0}°`] as Step]:[])],
     slips:[say(askY?x0:y0,askY?'∠x was found':'∠y was found',askY?'That is ∠x. ∠y is bigger by the difference.':'That is ∠y. ∠x is the smaller one.'),say((180-d),'the difference was taken away but not shared',`That is two equal parts together. Share it by 2.`),say(180/2,'the line was shared equally','The angles are not equal. One is bigger by the difference.')]});
   }
   if(v===1){
    const [a0,d1,d2]=m.until(()=>{const a=m.r.int(60,100),e1=m.r.int(5,30);return [a,e1,360-3*a-2*e1];},z=>z[2]>=5&&z[2]<=40&&z[0]+z[1]+z[2]<170);
    const b0=a0+d1,c0=b0+d2,t0=m.r.int(0,359),O:Pt=[0,0],ray=[t0,t0+a0,t0+a0+b0].map(g=>polar(O,6,g)),pick=m.r.pick(['a','b','c']);
    const val=pick==='a'?a0:pick==='b'?b0:c0;
    return m.ask({ask:`Find the size of ∠${pick}.`,context:['Three angles meet at a point.',`∠b is ${d1}° bigger than ∠a.`,`∠c is ${d2}° bigger than ∠b.`],answer:val,unit:'°',
     picture:figure(`Three lines meet at a point O. They make three angles, a, b and c, around O. Angle b is ${d1} degrees bigger than a. Angle c is ${d2} degrees bigger than b.`,[...ray.map(p=>({k:'line' as const,p:[O,p]})),{k:'angle',at:O,a:ray[0],b:ray[1],t:'a'},{k:'angle',at:O,a:ray[1],b:ray[2],t:'b'},{k:'angle',at:O,a:ray[2],b:ray[0],t:'c'}]),
     clue:'Write ∠b and ∠c in terms of ∠a. Angles around a point add up to 360°.',start:`∠b is ∠a + ${d1}°. ∠c is ∠a + ${d1}° + ${d2}°. Add the extra degrees to take out of 360°.`,
     steps:[['Find the extra degrees in ∠b and ∠c together.',`${d1}° + (${d1}° + ${d2}°) = ${2*d1+d2}°`],['Take them away from the angles around a point. What is left is 3 equal angles the size of ∠a.',`360° − ${2*d1+d2}° = ${360-2*d1-d2}°`],['Find ∠a.',`${360-2*d1-d2}° ÷ 3 = ${a0}°`],...(pick==='a'?[]:pick==='b'?[['∠b is ∠a plus the first difference.',`${a0}° + ${d1}° = ${b0}°`] as Step]:[['∠b is ∠a plus the first difference.',`${a0}° + ${d1}° = ${b0}°`] as Step,['∠c is ∠b plus the second difference.',`${b0}° + ${d2}° = ${c0}°`] as Step])],
     slips:[say(a0,'∠a was found','That is ∠a. Use the differences to find the angle asked for.'),say(Math.round(360/3),'360° was shared into 3 equal parts','The angles are not equal. Take out the extra degrees first.')]});
   }
   const combos:[number,number,number,number,number][]=[];
   for(const [p,q] of [[1,2],[2,3],[3,4],[1,3],[2,5],[3,5]])for(const mult of [1.5,2,2.5,3,1.25])for(let cod=20;cod<=120;cod++){const boc=cod*p/q,aob=boc*mult;if(Number.isInteger(boc)&&Number.isInteger(aob)&&Math.abs(cod+boc+aob-180)<1e-9&&boc>=15&&aob>=15&&cod>=15)combos.push([p,q,mult,cod,aob]);}
   const [p,q,mult,cod,aob]=m.r.pick(combos),boc=cod*p/q,O:Pt=[0,0],Aa:Pt=[-6,0],D:Pt=[6,0],Bp=polar(O,6,180-aob),Cp=polar(O,6,180-aob-boc),askName=m.r.pick(['COD','AOB']);
   const L:Points={A:Aa,O,B:Bp,C:Cp,D};
   return m.ask({ask:`Find the size of ∠${askName}.`,context:['AOD is a straight line.',`∠BOC is ${p}/${q} of ∠COD.`,`∠AOB is ${mult} times as large as ∠BOC.`],answer:askName==='COD'?cod:aob,unit:'°',
    picture:draw(`A straight line AOD with two lines OB and OC drawn above it. Angle BOC is ${p}/${q} of angle COD. Angle AOB is ${mult} times as large as angle BOC. The angle ${askName} is marked.`,L,['AD','OB','OC'],[mark(L,askName,'?')],{O:[0,-16]}),
    clue:'Call ∠COD a number of units. Write ∠BOC and ∠AOB in the same units. All three add up to 180°.',start:`Let ∠COD be ${q} units. Then ∠BOC is ${p} units of the same size.`,
    steps:[[`Let ∠COD be ${q} units. ∠BOC is ${p}/${q} of it.`,`∠BOC = ${p} units`],[`∠AOB is ${mult} times as large as ∠BOC.`,`∠AOB = ${plain(mult*p)} units`],['Add the units of the angles on the straight line.',`${q} + ${p} + ${plain(mult*p)} = ${plain(q+p+mult*p)} units = 180°`],['Find 1 unit.',`180° ÷ ${plain(q+p+mult*p)} = ${plain(180/(q+p+mult*p))}°`],[`Find ∠${askName}.`,`${askName==='COD'?q:plain(mult*p)} × ${plain(180/(q+p+mult*p))}° = ${askName==='COD'?cod:aob}°`]],
    slips:[say(boc,'∠BOC was found','That is ∠BOC. Check which angle is asked for.'),say(askName==='COD'?aob:cod,'the wrong angle was found','Check which angle the question asks for.'),say(180/3,'the angles were shared equally','The angles are not equal. Use units to show how big each is.')]});
  }},
 {id:'p5-m1-folded-trapezium',family:'read:p5-036',from:[62532],title:'Angles in a folded trapezium',objective:'Use the fact that a fold makes equal angles, together with parallel sides and angles on a line, to find an angle in a folded trapezium.',skillIds:['P5.S.SHAPE.02','P5.S.SHAPE.03'],
  make:m=>{
   const v=m.variant(2),rad=Math.PI/180;
   const rr=Math.PI/180,g=m.until(()=>({d:m.r.int(52,80),g:m.r.int(20,45),s:m.r.pick([2.5,3,3.5]),w:m.r.pick([7,7.5,8])}),z=>z.d-z.g>=14&&2*(z.d-z.g)<150&&z.s*Math.sin(z.g*rr)/Math.sin((z.d-z.g)*rr)<0.8*6/Math.sin(z.d*rr));
   const {d,g:gg,s,w}=g,h=6;
   const A:Pt=[h/Math.tan(d*rad),h],B:Pt=[A[0]+w,h],D:Pt=[0,0],C:Pt=[B[0]+m.r.pick([1.5,2,2.5]),0],F:Pt=[A[0]+s,h];
   const AE=s*Math.sin(gg*rad)/Math.sin((d-gg)*rad),AD=Math.hypot(A[0],A[1]);
   const E:Pt=[A[0]+(D[0]-A[0])*AE/AD,A[1]+(D[1]-A[1])*AE/AD];
   const ux=F[0]-E[0],uy=F[1]-E[1],ul=Math.hypot(ux,uy),dot=((A[0]-E[0])*ux+(A[1]-E[1])*uy)/(ul*ul),foot:Pt=[E[0]+dot*ux,E[1]+dot*uy],Ap:Pt=[2*foot[0]-A[0],2*foot[1]-A[1]];
   const ans=v===0?180-2*(d-gg):180-2*gg;
   const items:FigureItem[]=[{k:'poly',p:[E,D,C,B,F],fill:'a'},{k:'poly',p:[E,F,Ap],fill:'b'},{k:'line',p:[E,A,F],dash:true},{k:'parallel',a:A,b:B},{k:'parallel',a:D,b:C},
    {k:'angle',at:D,a:C,b:E,t:`${d}°`},{k:'angle',at:F,a:E,b:Ap,t:`${gg}°`},v===0?{k:'angle',at:E,a:D,b:Ap,t:'?'}:{k:'angle',at:F,a:Ap,b:B,t:'?'}];
   const lab=(t:string,at:Pt,dx:number,dy:number):FigureItem=>({k:'text',at,t,dx,dy});
   items.push(lab('B',B,8,12),lab('C',C,10,-14),lab('D',D,-10,-14),lab('E',E,-14,0),lab('F',F,6,12),lab('A′',Ap,0,-16),lab('A',A,-10,12));
   const steps:Step[]=[['The fold makes ∠AFE equal to ∠EFA′.',`∠AFE = ${gg}°`],['AB is parallel to DC, so ∠DAB and ∠D are co-interior angles and add up to 180°.',`∠DAB = 180° − ${d}° = ${180-d}°`],['Find ∠AEF in triangle AEF.',`180° − ${180-d}° − ${gg}° = ${d-gg}°`],...(v===0?[['The fold also makes ∠A′EF equal to ∠AEF. The angles on the straight line AD add up to 180°.',`180° − ${d-gg}° − ${d-gg}° = ${ans}°`] as Step]:[['The fold makes ∠A′FE equal to ∠AFE, so ∠AFA′ is twice as big. AB is a straight line.',`180° − ${gg}° − ${gg}° = ${ans}°`] as Step])];
   if(v===1)steps.splice(1,2);
   return m.ask({ask:v===0?'Find ∠DEA′.':'Find ∠A′FB.',context:['ABCD is a trapezium with AB parallel to DC.','The paper is folded along EF so that corner A lands on A′.',`∠D = ${d}°.`,`∠EFA′ = ${gg}°.`],answer:ans,unit:'°',
    picture:figure(`A trapezium ABCD with AB parallel to DC, folded along line EF. Corner A has landed on A′ inside the paper. Angle D is ${d} degrees and angle EFA′ is ${gg} degrees. The angle ${v===0?'DEA′':'A′FB'} is marked.`,items),
    clue:v===0?'A fold makes equal angles on both sides of the fold line. Use the parallel sides and the angles in a triangle.':'A fold makes equal angles on both sides of the fold line. F is on the straight line AB.',start:v===0?`∠AFE = ${gg}° as well, because of the fold. Find ∠DAB first.`:`The fold makes ∠AFE equal to ∠EFA′, which is ${gg}°.`,steps,
    slips:v===0?[say(d-gg,'∠AEF was given','That is ∠AEF. The fold makes ∠A′EF the same size, so both come off the straight line.'),say(180-(d-gg),'only one of the equal angles was taken from 180°','The fold makes two equal angles, ∠AEF and ∠A′EF. Take both away from 180°.')]:[say(gg,'the folded angle was given','∠EFA′ is given. Both ∠AFE and ∠EFA′ are on the line AB.'),say(180-gg,'only one angle was taken from 180°','Two equal angles, ∠AFE and ∠EFA′, come off the straight line.')]});
  }},
 {id:'p5-m1-clock-hands-angle',family:'read:p5-037',from:[108406],title:'Angle between the clock hands at a given time',objective:'Find the angle between the hour hand and the minute hand at a given time using 6° a minute and 30° an hour.',skillIds:['P5.S.ANGLE.04','P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(3);
   const at=m.until(()=>({H:m.r.int(1,11),M:m.r.pick([0,5,10,15,20,25,30,35,40,45,50,55,2,4,6,8,12,14,16,18,22,24,26,28,32,34,36,38,42,44,46,48,52,54,56,58])}),z=>{const a=Math.abs(30*z.H+z.M/2-6*z.M),k=Math.min(a,360-a);return k>5&&k<175&&![6,30,0.5,12].includes(k)&&![6,30,0.5,12].includes(360-k);});
   const {H,M}=at,hour=30*H+M/2,minute=6*M,raw=Math.abs(hour-minute),small=Math.min(raw,360-raw),reflex=360-small,t=`${H}.${String(M).padStart(2,'0')}`;
   const steps:Step[]=[[`The minute hand turns 6° every minute. At ${M} minutes it has turned ${6*M}° from 12.`,`6° × ${M} = ${6*M}°`],[`The hour hand turns 30° every hour and 0.5° every minute. At ${H} hours ${M} minutes it has turned this far.`,`30° × ${H} + 0.5° × ${M} = ${plain(hour)}°`],['Find the difference between the two hands.',`${plain(Math.max(hour,minute))}° − ${plain(Math.min(hour,minute))}° = ${plain(raw)}°`]];
   if(v<2){
    if(raw>180)steps.push(['The hands are more than 180° apart this way. Take the other way round, which is the smaller angle.',`360° − ${plain(raw)}° = ${plain(small)}°`]);
    const slip=Math.abs(30*H-6*M),alt=Math.min(slip,360-slip);
    return m.ask({ask:'Find the smaller angle between the hour hand and the minute hand.',context:[`A clock shows ${t}.`],answer:small,unit:'°',
     clue:'The minute hand turns 6° each minute. The hour hand also moves as the minutes pass: 0.5° each minute.',start:`Work out how far each hand has turned from 12.`,steps,
     slips:[say(alt,'the hour hand was kept on the hour mark','The hour hand has moved on past the hour: add 0.5° for each minute.'),say(reflex,'the bigger angle was given','That is the angle the long way round. The smaller angle is asked for.')].filter(x=>Number(x.value)!==small)});
   }
   const nearest=Math.round(reflex/10)*10;
   const wrong=m.r.shuffle([-90,-60,-30,30,60,90].map(k=>nearest+k).filter(x=>x>180&&x<360&&Math.abs(x-reflex)>=25)).slice(0,3);
   if(raw>180)steps.push(['The hands are more than 180° apart this way, so this is the angle greater than 180°.',`${plain(raw)}°`]);
   else steps.push(['The angle greater than 180° is the long way round.',`360° − ${plain(raw)}° = ${plain(reflex)}°`]);
   steps.push(['Pick the choice closest to it.',`${nearest}°`]);
   return m.choose({ask:'Which choice is the best estimate of the angle, greater than 180°, formed by the hour hand and the minute hand?',context:[`A clock shows ${t}.`],answer:nearest,unit:'°',
    clue:'The minute hand turns 6° each minute. The hour hand turns 30° each hour and 0.5° each minute.',start:'Find how far each hand has turned from 12. Then find the angle the long way round.',steps,
    slips:[say(Math.round(small/10)*10,'the smaller angle was chosen','That is the smaller angle. The question asks for the angle that is greater than 180°.')].filter(x=>x.value!==nearest)},wrong);
  }},
 {id:'p5-m1-table-from-totals',family:'read:p5-020',from:[37188,48240],title:'Complete a table from row and column totals',objective:'Use row and column totals to fill in the missing numbers in a table, then answer a question about it.',skillIds:['P4.S.GRAPH.04','P4.S.GRAPH.01'],
  make:m=>{
   const v=m.variant(3);
   const SETS=[
    {who:'pupils in a Primary 5 class',rows:['Boys','Girls'],cols:['In the choir','Not in the choir'],verb:'are '},
    {who:'visitors at a museum',rows:['Adults','Children'],cols:['With a guide','Without a guide'],verb:'are '},
    {who:'pupils in a Primary 5 class',rows:['Boys','Girls'],cols:['Football','Swimming','Badminton'],verb:'chose '},
    {who:'books in a school library',rows:['Story books','Comics'],cols:['Old','New'],verb:'are '},
    {who:'members of a library',rows:['Adults','Children'],cols:['Fiction','Comics','Science'],verb:'borrowed '}];
   const set=m.r.pick(SETS),C=set.cols.length,R=2;
   type Cell=number|null;
   const solve=(g:Cell[][])=>{const log:Step[]=[];let moved=true;const name=(i:number,j:number)=>i===R&&j===C?'the grand total':i===R?`the total for ${set.cols[j].toLowerCase()}`:j===C?`the total for ${set.rows[i].toLowerCase()}`:`${set.rows[i].toLowerCase()} (${set.cols[j].toLowerCase()})`;
    while(moved){moved=false;
     for(let i=0;i<=R;i++){const un=g[i].map((x,j)=>x===null?j:-1).filter(j=>j>=0);if(un.length===1){const j=un[0];if(j===C){const parts=g[i].slice(0,C) as number[];g[i][C]=parts.reduce((a,b)=>a+b,0);log.push([`Find ${name(i,C)} by adding the row.`,`${parts.join(' + ')} = ${g[i][C]}`]);}else{const others=g[i].filter((_x,k)=>k!==j&&k!==C) as number[],tot=g[i][C] as number;g[i][j]=tot-others.reduce((a,b)=>a+b,0);log.push([`Find ${name(i,j)}: the row total take away the other numbers in the row.`,`${tot}${others.map(o=>` − ${o}`).join('')} = ${g[i][j]}`]);}moved=true;}}
     for(let j=0;j<=C;j++){const col=g.map(r=>r[j]),un=col.map((x,i)=>x===null?i:-1).filter(i=>i>=0);if(un.length===1){const i=un[0];if(i===R){const parts=col.slice(0,R) as number[];g[R][j]=parts.reduce((a,b)=>a+b,0);log.push([`Find ${name(R,j)} by adding the column.`,`${parts.join(' + ')} = ${g[R][j]}`]);}else{const others=col.filter((_x,k)=>k!==i&&k!==R) as number[],tot=col[R] as number;g[i][j]=tot-others.reduce((a,b)=>a+b,0);log.push([`Find ${name(i,j)}: the column total take away the other numbers in the column.`,`${tot}${others.map(o=>` − ${o}`).join('')} = ${g[i][j]}`]);}moved=true;}}}
    return {ok:g.every(r=>r.every(x=>x!==null)),log};};
   const x=m.until(()=>{
    const full:number[][]=[...Array(R)].map(()=>[...Array(C)].map(()=>m.r.int(4,38)));
    for(const r of full)r.push(r.reduce((a,b)=>a+b,0));full.push(full[0].map((_,j)=>full[0][j]+full[1][j]));
    const cells=[...Array((R+1)*(C+1)).keys()],hidden=new Set(m.r.shuffle(cells).slice(0,C===2?4:6));
    const g:Cell[][]=full.map((r,i)=>r.map((c,j)=>hidden.has(i*(C+1)+j)?null:c)),shownGrid=g.map(r=>[...r]),s=solve(g);
    const j=m.r.int(0,C-1),i=m.r.int(0,1);
    return {full,shownGrid,ok:s.ok,log:s.log,i,j,hidden};
   },z=>{if(!z.ok)return false;const {full,i,j,hidden}=z,at=(a:number,b:number)=>hidden.has(a*(C+1)+b);
    if(v===0)return at(i,j)&&full[i][j]>0;
    if(v===1){const a=full[0][j],b=full[1][j];return a!==b&&(at(0,j)||at(1,j));}
    const t=full[i][C],c=full[i][j],g=gcd(t,c);return t/g>1&&c/g>=1&&c<t&&(at(i,j)||at(i,C))&&c/g!==t;});
   const {full,shownGrid,log,i,j}=x,col=set.cols[j].toLowerCase(),rn=(k:number)=>set.rows[k].toLowerCase();
   let ask:string,answer:string|number,unit:string|undefined,extra:object|undefined,steps:Step[]=[...log],slips:Slip[]=[];
   if(v===0){ask=`How many ${rn(i)} ${set.verb}${col}?`;answer=full[i][j];unit=undefined;slips=[say(full[1-i][j],'the other row was read','That is the other row. Check which group is asked for.'),say(full[R][j],'the column total was read','That is the total for both rows.')];steps.push([`Read the number for ${set.rows[i]} who ${set.verb}${col}.`,`${answer}`]);}
   else if(v===1){const big=full[0][j]>full[1][j]?0:1,sm=1-big;ask=`How many more ${rn(big)} than ${rn(sm)} ${set.verb}${col}?`;answer=full[big][j]-full[sm][j];steps.push(['Subtract the smaller number from the bigger.',`${full[big][j]} − ${full[sm][j]} = ${answer}`]);slips=[say(full[big][j]+full[sm][j],'the two numbers were added','Find how many more, so subtract.'),say(full[big][C]-full[sm][C],'the row totals were subtracted','Use the numbers for the same column only.')];}
   else{const t=full[i][C],c=full[i][j];ask=`What fraction of the ${rn(i)} ${set.verb}${col}? Give your answer in its simplest form.`;answer=fraction(c,t);extra=simple;steps.push(['Write the number as a fraction of the row total, then simplify.',`${c}/${t} = ${answer}`]);slips=[say(`${c}/${full[R][C]}`,'the grand total was used','The fraction is of the row for this group only: use the row total.'),say(fraction(t-c,t),'the other part was found','That is the fraction of the other column.')].filter(z=>z.value!==answer);}
   if(steps.length<2)steps.unshift(['Find the missing numbers from the totals.','Use the rows and columns that have one number missing.']);
   return m.ask({ask,answer,unit,extra:extra as never,context:[`The table shows the number of ${set.who}.`,'Some of the numbers are missing.'],
    picture:table(`Number of ${set.who}`,['',...set.cols,'Total'],[0,1,2].map(a=>[a===R?'Total':set.rows[a],...shownGrid[a].map(c=>c===null?'?':c)])),
    clue:'In each row and each column, the numbers add up to the total. Find a row or column with only one number missing.',start:'Look for a row or column that has just one “?”. Find that number first.',steps,slips});
  }},
 {id:'p5-m1-least-score-to-win',family:'read:p5-021',from:[112466,112461],title:'Least score in the last round to beat a rival',objective:'Add the scores in a table to find the least score needed in the last round to finish with a greater total than every rival.',skillIds:['P4.S.GRAPH.01','P3.S.AS.01'],
  make:m=>{
   const v=m.variant(2),np=v===0?2:3;
   const x=m.until(()=>{const names=m.r.shuffle(NAMES).slice(0,np),rounds=names.map(()=>[...Array(4)].map(()=>m.r.int(7,19))),last=names.slice(1).map(()=>m.r.int(6,20));return {names,rounds,last};},z=>{
    const tot=z.rounds.map(r=>r.reduce((a,b)=>a+b,0)),rivals=z.last.map((l,k)=>tot[k+1]+l),need=Math.max(...rivals)+1-tot[0];return need>=4&&need<=19&&new Set(rivals).size===rivals.length&&tot[0]<Math.max(...rivals);});
   const {names,rounds,last}=x,tot=rounds.map(r=>r.reduce((a,b)=>a+b,0)),rivals=last.map((l,k)=>tot[k+1]+l),top=Math.max(...rivals),need=top+1-tot[0],bi=rivals.indexOf(top)+1;
   const lastText=names.slice(1).map((n,k)=>`${n} scored ${last[k]} points`).join(' and ');
   return m.ask({ask:`What is the least number of points ${names[0]} must score in Round 5 to win? A tie is not a win.`,unit:'points',answer:need,
    context:['There were 5 rounds in a Math Challenge. Each round was out of 20 points.','The table shows the points each player scored in the first 4 rounds.',`In Round 5, ${lastText}.`],
    picture:table('Points scored in Rounds 1 to 4',['Player','Round 1','Round 2','Round 3','Round 4'],names.map((n,k)=>[n,...rounds[k]])),
    clue:'Find every rival’s final total first. To win, your total must be greater than the greatest of them.',start:`Add ${names[0]}’s points in the first 4 rounds, then find each rival’s total after Round 5.`,
    steps:[[`Find ${names[0]}’s total after 4 rounds.`,`${rounds[0].join(' + ')} = ${tot[0]}`],...names.slice(1).map((n,k)=>[`Find ${n}’s final total.`,`${rounds[k+1].join(' + ')} + ${last[k]} = ${rivals[k]}`] as Step),[`${names[0]} needs a total greater than ${top}. The least whole total is one more.`,`${top} + 1 = ${top+1}`],['Take away the points already scored.',`${top+1} − ${tot[0]} = ${need}`]],
    slips:[say(need-1,'a tie was counted as a win',`With ${need-1} points the totals are equal. A tie is not a win.`),say(top-tot[0],'the difference was given',`That only ties with ${names[bi]}. ${names[0]} needs one more point.`)]});
  }},
 {id:'p5-m1-bar-graph-no-scale',family:'read:p5-041',from:[44858],title:'Bar graph with no numbers on the scale',objective:'Count the gridline steps in each bar and use a given total to find the value of one step, then answer a question about a bar.',skillIds:['P3.S.GRAPH.01','P5.S.PCT.03'],
  make:m=>{
   const v=m.variant(3);
   const SETS=[{thing:'water bottles',owner:'shop',verbSold:'sold',cats:['January','February','March','April'],prep:'in',per:'month'},{thing:'books',owner:'library',verbSold:'lent',cats:['Monday','Tuesday','Wednesday','Thursday'],prep:'on',per:'day'},{thing:'tickets',owner:'school',verbSold:'sold',cats:['Week 1','Week 2','Week 3','Week 4'],prep:'in',per:'week'},{thing:'cartons of milk',owner:'canteen',verbSold:'sold',cats:['Mon','Tue','Wed','Thu'],prep:'on',per:'day'}];
   const set=m.r.pick(SETS);
   const x=m.until(()=>({h:set.cats.map(()=>m.r.int(1,9)),q:m.r.pick([10,20,25,30,40,50])}),z=>{const S=z.h.reduce((a,b)=>a+b,0);return v===1?[10,20,25].includes(S)&&new Set(z.h).size===4:S>=12&&S<=28&&new Set(z.h).size===4;});
   const {h,q}=x,S=h.reduce((a,b)=>a+b,0),T=S*q,H=Math.max(...h)+1,W=set.cats.length*1.8+0.6;
   const items:FigureItem[]=[...[...Array(H)].map((_,i)=>({k:'line' as const,p:[[0,i+1],[W,i+1]] as Pt[],thin:true})),{k:'line',p:[[0,H],[0,0],[W,0]]},
    ...h.map((u,i)=>({k:'poly' as const,p:[[0.6+i*1.8,0],[1.8+i*1.8,0],[1.8+i*1.8,u],[0.6+i*1.8,u]] as Pt[],fill:'a' as const})),
    ...set.cats.map((c,i)=>({k:'text' as const,at:[1.2+i*1.8,0] as Pt,t:c,dy:-14}))];
   const idx=m.r.shuffle([0,1,2,3]),a=idx[0],b=idx[1],ca=set.cats[a];
   const picture=figure(`A bar graph of ${set.thing} ${set.verbSold} in each of 4 ${set.per}s. The vertical scale has gridlines but no numbers. ${set.cats.map((c,i)=>`${c}: ${h[i]} ${h[i]===1?'gridline step':'gridline steps'} high`).join('; ')}.`,items);
   const context=[`A ${set.owner} drew a bar graph of the ${set.thing} ${set.verbSold} each ${set.per}, but did not write numbers on the vertical scale.`,`Each step up the gridlines stands for the same number. The ${set.owner} ${set.verbSold} ${num(T)} ${set.thing} in all.`];
   const find:Step[]=[['Count the steps in all the bars.',`${h.join(' + ')} = ${S} steps`],[`${num(T)} ${set.thing} are shared over ${S} steps. Find the number for 1 step.`,`${num(T)} ÷ ${S} = ${q}`]];
   if(v===0)return m.ask({ask:`How many ${set.thing} were ${set.verbSold} ${set.prep} ${ca}?`,answer:h[a]*q,unit:set.thing,context,picture,clue:'Count the steps in all the bars, then share the total to find what one step stands for.',start:`Count the steps in each bar and add them.`,steps:[...find,[`${ca} has ${h[a]} steps.`,`${h[a]} × ${q} = ${h[a]*q}`]],slips:[say(h[a],'the number of steps was given','That is the number of steps. Each step stands for more than 1.'),say(T/h.length,'the total was shared between the bars','The bars are not the same height. Share by the number of steps.')]});
   if(v===1)return m.ask({ask:`What percentage of the ${set.thing} ${set.verbSold} in all was ${set.verbSold} ${set.prep} ${ca}?`,answer:h[a]*100/S,unit:'%',context,picture,clue:`Write ${ca}’s steps as a fraction of all the steps, then change it to a percentage.`,start:'Count the steps in all the bars and in this bar.',steps:[find[0],[`${ca} is ${h[a]} steps out of ${S}.`,`${h[a]}/${S} × 100% = ${h[a]*100/S}%`]],slips:[say(h[a]*q,'the number sold was given','That is the number, not the percentage.'),say(h[a]*100/h.length,'the number of bars was used','Divide by the total number of steps in all bars.')]});
   const [hi,lo]=h[a]>=h[b]?[a,b]:[b,a],cHi=set.cats[hi],cLo=set.cats[lo];
   return m.ask({ask:`How many more ${set.thing} were ${set.verbSold} ${set.prep} ${cHi} than ${set.prep} ${cLo}?`,answer:(h[hi]-h[lo])*q,unit:set.thing,context,picture,clue:'Count the steps in all the bars, then share the total to find what one step stands for.',start:'Count the steps in each bar and add them.',steps:[...find,[`${cHi} has ${h[hi]} steps and ${cLo} has ${h[lo]} steps. Find the difference in steps.`,`${h[hi]} − ${h[lo]} = ${h[hi]-h[lo]}`],['Multiply by the number for 1 step.',`${h[hi]-h[lo]} × ${q} = ${(h[hi]-h[lo])*q}`]],slips:[say(h[hi]-h[lo],'the difference in steps was given','That is the difference in steps. Each step stands for more than 1.')].filter(z=>Number(z.value)!==(h[hi]-h[lo])*q)});
  }},
 {id:'p5-m1-most-batches',family:'read:p5-027',from:[77855,92556],title:'Most batches from limited ingredients',objective:'Find how many whole batches can be made from the ingredients that are available, then the total made.',skillIds:['P5.S.RATE.02','P3.S.MEASURE.03'],
  make:m=>{
   const RECIPES=[
    {food:'biscuits',names:['butter','sugar','flour'],unit:'g',big:'kg',yields:[12,16,20,24,30],lo:[50,300],per:5},
    {food:'glasses of fruit punch',names:['orange juice','apple juice','pineapple juice'],unit:'ml',big:'ℓ',yields:[4,5,6,8],lo:[100,500],per:50},
    {food:'bowls of soup',names:['carrots','potatoes','onions'],unit:'g',big:'kg',yields:[4,6,8,10],lo:[100,400],per:25}];
   const rec=m.r.pick(RECIPES),[A]=two(m.r),Y=m.r.pick(rec.yields);
   const z=m.until(()=>{const need=rec.names.map(()=>m.r.int(rec.lo[0]/rec.per,rec.lo[1]/rec.per)*rec.per),avail=need.map(n=>Math.round(n*m.r.int(25,95)/10/rec.per)*rec.per);return {need,avail};},y=>{
    const fl=y.need.map((n,i)=>Math.floor(y.avail[i]/n)),s=[...fl].sort((a,b)=>a-b);return s[0]>=3&&s[0]<=9&&s[1]>s[0]&&y.avail[2]%50===0&&y.avail.every((a,i)=>a>=y.need[i]*3)&&y.avail[2]>=1000;});
   const {need,avail}=z,fl=need.map((n,i)=>Math.floor(avail[i]/n)),k=Math.min(...fl),li=fl.indexOf(k);
   const bigShow=(g:number)=>`${plain(g/1000)} ${rec.big}`;
   const parts=avail.map((a,i)=>i===2?`${bigShow(a)} of ${rec.names[i]}`:`${a} ${rec.unit} of ${rec.names[i]}`);
   return m.ask({ask:`What is the greatest number of ${rec.food} ${A} can make? ${A} can only make whole batches.`,answer:k*Y,unit:rec.food,
    context:[`${A} is making ${rec.food} using the recipe in the table.`,`${A} has ${parts[0]}, ${parts[1]} and ${parts[2]}.`],
    picture:table(`Recipe for 1 batch (makes ${Y} ${rec.food})`,['Ingredient','Amount for 1 batch'],rec.names.map((n,i)=>[n,`${need[i]} ${rec.unit}`])),
    clue:'Write every amount in the same unit. Divide what is available by what 1 batch needs, and take the smallest whole number.',start:`Change ${bigShow(avail[2])} into ${rec.unit}, then divide each amount by the amount for 1 batch.`,
    steps:[[`Change ${bigShow(avail[2])} to ${rec.unit}.`,`${plain(avail[2]/1000)} × 1000 = ${avail[2]}`],...rec.names.map((n,i)=>[`How many batches can be made with the ${n}? Keep the whole number.`,`${avail[i]} ÷ ${need[i]} = ${Number((avail[i]/need[i]).toFixed(2))}, so ${fl[i]} batches`] as Step),[`The ${rec.names[li]} runs out first, so ${k} whole batches can be made. Multiply by the number made in 1 batch.`,`${k} × ${Y} = ${k*Y}`]],
    slips:[say(k,'the number of batches was given',`That is the number of batches. Each batch makes ${Y} ${rec.food}.`),say(Math.max(...fl)*Y,'the ingredient that lasts longest was used','Every ingredient is needed, so the smallest number of batches decides.'),say(Math.floor(avail[0]/need[0]*Y),'only the first ingredient was used','All three ingredients are needed. Check each one.')].filter(s=>Number(s.value)!==k*Y)});
  }},
 {id:'p5-m1-swapped-daily-rates',family:'read:p5-028',from:[59823,109121],title:'Two scenarios with swapped daily rates',objective:'Use two scenarios in which the daily rates are swapped to find how many each person had at first.',skillIds:['P5.S.RATE.02','P5.S.WN.03'],
  make:m=>{
   const v=m.variant(2),[X,Y]=two(m.r),money=v===1;
   const z=m.until(()=>{const k=m.r.pick([2,3,4]),p=money?m.r.pick([20,25,30,40,50]):m.r.pick([4,5,6,8,10,12]),t1=k*m.r.int(2,5),L1=money?m.r.int(2,20)*10:m.r.int(2,12)*5;return {k,p,t1,L1};},y=>{const A=y.p*y.t1,R=y.k*A+y.L1,L2=R-A/y.k;return Number.isInteger(L2)&&L2>0&&R>A&&R<(money?4000:600)&&A>=30;});
   const {k,p,t1,L1}=z,hi=k*p,A=p*t1,R=hi*t1+L1,L2=R-p*t1/k,thing=money?'':m.r.pick(['stickers','tickets','pencils','cards']);
   const verb=money?'spent':'sold',sym=(n:number)=>money?`$${num(n)}`:`${num(n)}`,item=money?'money':thing;
   const sc1=`If ${X} ${verb} ${sym(hi)} ${money?'':thing+' '}each day and ${Y} ${verb} ${sym(p)} ${money?'':thing+' '}each day, ${X} would have ${sym(L1)} ${money?'':thing+' '}left on the day ${Y} has none left.`;
   const sc2=`If ${X} ${verb} ${sym(p)} ${money?'':thing+' '}each day and ${Y} ${verb} ${sym(hi)} ${money?'':thing+' '}each day, ${X} would have ${sym(L2)} ${money?'':thing+' '}left on the day ${Y} has none left.`;
   const base:Step[]=[[`${Y} runs out in the same number of days as ${Y}’s amount ÷ the daily amount. When ${Y} uses ${k} times as much, ${Y} needs ${k} times fewer days.`,`days in the 2nd case = days in the 1st case ÷ ${k}`],[`Let ${Y}’s days in the 1st case be ${k} units. Then they are 1 unit in the 2nd case. ${X} uses ${hi} each day in the 1st case and ${p} in the 2nd.`,`${hi} × ${k} units + ${L1} = ${p} × 1 unit + ${L2}`],[`${hi*k} units − ${p} units is the difference between the two amounts left.`,`${hi*k-p} units = ${L2} − ${L1} = ${L2-L1}`]];
   const unitVal=(L2-L1)/(hi*k-p);
   const steps:Step[]=[...base,['Find 1 unit.',`${L2-L1} ÷ ${hi*k-p} = ${plain(unitVal)}`],[`${Y}’s days in the 1st case.`,`${k} × ${plain(unitVal)} = ${t1} days`],[`${Y} had ${p} a day for ${t1} days.`,`${p} × ${t1} = ${A}`],[`${X} used ${hi} a day for ${t1} days and had ${L1} left.`,`${hi} × ${t1} + ${L1} = ${R}`]];
   const common={context:[`${X} and ${Y} each had some ${item} at first.`,sc1,sc2],clue:`Find how many days ${Y}’s ${item} lasts in each case. Use units to compare, since ${Y} uses ${k} times as much in one case.`,start:`In the 1st case ${Y} runs out in ${k} times as many days as in the 2nd case. Let the days in the 2nd case be 1 unit.`};
   if(!money)return m.pair({ask:`(a) How many ${thing} did ${X} have at first? (b) How many ${thing} did ${Y} have at first?`,...common,steps},[R,A],[`(a) ${X} at first`,`(b) ${Y} at first`]);
   return m.ask({ask:`How much money did ${X} have at first?`,answer:R,unit:'dollars',...common,steps,slips:[say(A,`${Y}’s amount was found`,`That is ${Y}’s money. The question asks for ${X}’s.`),say(R-L1,`the money left was not added`,`That is what ${X} spent. Add the money ${X} had left.`)]});
  }},
 {id:'p5-m1-duty-rotation',family:'read:p5-029',from:[112117,98091],title:'Sharing time on duty in rotation',objective:'Find how long each person is on duty when they take turns, with the same number on duty at any time.',skillIds:['P3.S.TIME.02','P5.S.RATE.02'],
  make:m=>{
   const v=m.variant(2);
   const z=m.until(()=>{const n=m.r.pick([6,8,9,10,12]),kk=m.r.pick([2,3,4,5]),D=5*m.r.int(18,100);return {n,kk,D};},y=>y.kk<y.n&&(y.D*y.kk)%y.n===0&&y.D>=120&&y.D<=480);
   const {n,kk,D}=z,each=D*kk/n,start=m.r.int(8,13)*60+m.r.pick([0,15,30,45]),stop=start+D;
   const story=m.r.pick([['friends','rented stalls at a fair and took turns to look after them','look after the stalls'],['lifeguards','took turns to watch a pool','watch the pool'],['pupils','took turns to guard the school’s book fair','guard the book fair']]);
   const when=v===0?`from ${clock12(start)} to ${clock12(stop)}`:`for ${Math.floor(D/60)} hour${Math.floor(D/60)===1?'':'s'}${D%60?` ${D%60} minutes`:''}`;
   const total=D*kk;
   return m.ask({ask:`For how many minutes did each of them ${story[2]}?`,answer:each,unit:'minutes',
    context:[`${n} ${story[0]} ${story[1]} ${when}.`,`At any time, ${kk} of them were on duty and the others rested. Each one spent the same amount of time on duty.`],
    clue:'Find the total time on duty by all of them together: the time they were open × the number on duty at once. Then share it equally.',start:v===0?`Find how many minutes there are from ${clock12(start)} to ${clock12(stop)}.`:`Change the time to minutes.`,
    steps:[[v===0?'Find the time in minutes.':'Change the time to minutes.',`${D} minutes`],[`${kk} of them were on duty all the time. Find the total time on duty added over all people.`,`${D} × ${kk} = ${total} minutes`],[`Share it equally among the ${n} people.`,`${total} ÷ ${n} = ${each} minutes`]],
    slips:[say(total,'the total time on duty was given','That is the total time for everyone. Share it among the people.'),say(D/n,'the time was shared by everyone without counting how many are on duty','More than one person is on duty at a time. Multiply by the number on duty first.'),say(D/kk,'the time was shared among the people on duty only','All of them take turns. Find the total time on duty and share it among all the people.')].filter(s=>Number(s.value)!==each)});
  }},
 {id:'p5-m1-two-taps-late-start',family:'read:p5-055',from:[112122],title:'Two taps fill a tank, one turned on later',objective:'Find how much water one tap gives when the other tap is turned on later and both fill the tank exactly.',skillIds:['P5.S.RATE.02','P5.S.VOL.04'],
  make:m=>{
   const v=m.variant(3);
   const z=m.until(()=>({ra:m.r.int(25,90),rb:m.r.int(25,90),h:m.r.int(2,6),t:m.r.int(4,14)}),y=>y.ra!==y.rb&&(y.ra+y.rb)%10!==0);
   const {ra,rb,h,t}=z,A=ra/10,B=rb/10,C10=ra*h+(ra+rb)*t,C=C10/10,cap=plain(C);
   const head=ra*h/10,rest=C-head,tot=plain(A+B);
   const base:Step[]=[[`Tap A is on alone for ${h} minutes. Find the water it gives.`,`${plain(A)} × ${h} = ${plain(head)} ℓ`],['Find the space left to fill.',`${cap} − ${plain(head)} = ${plain(rest)} ℓ`],['Both taps give water together each minute.',`${plain(A)} + ${plain(B)} = ${tot} ℓ`],['Find how many minutes both taps are on.',`${plain(rest)} ÷ ${tot} = ${t} minutes`]];
   const ask=v===0?'How much water flowed from Tap B?':v===1?'For how many minutes was Tap A on?':'How much water flowed from Tap A?';
   const answer=v===0?B*t:v===1?h+t:A*(h+t),steps:Step[]=[...base,...(v===0?[[`Tap B was on for ${t} minutes.`,`${plain(B)} × ${t} = ${plain(B*t)} ℓ`] as Step]:v===1?[[`Tap A was on ${h} minutes before Tap B and ${t} minutes with it.`,`${h} + ${t} = ${h+t} minutes`] as Step]:[[`Tap A was on for ${h+t} minutes altogether.`,`${plain(A)} × ${h+t} = ${plain(A*(h+t))} ℓ`] as Step])];
   return m.ask({ask,answer,unit:v===1?'minutes':'ℓ',context:[`An empty tank holds ${cap} ℓ of water when it is full.`,`Tap A gives ${plain(A)} ℓ of water per minute. Tap B gives ${plain(B)} ℓ of water per minute.`,`Tap A is turned on first. Tap B is turned on ${h} minutes later. Both taps are turned off at the same time, when the tank is exactly full.`],
    clue:'Tap A runs alone first. Take that water away from the capacity before using the rate of both taps together.',start:`Find how much water Tap A gives in the first ${h} minutes.`,steps,
    slips:[say(Math.round(C/(A+B)),'the head start was ignored','Tap A ran alone for the first minutes. Take that water away before sharing by the rate of both.'),v===0?say(A*(h+t),'Tap A’s water was found','That is the water from Tap A. The question asks for Tap B.'):say(t,'only the time with both taps was given','Tap A was on for the head start too.')].filter(s=>Number(s.value)!==answer)});
  }},
 {id:'p5-m1-last-event-time',family:'read:p5-056',from:[52865],title:'Clock time of the last of equally spaced events',objective:'Find the time of the last of several events that happen at equal gaps, remembering there is one fewer gap than events.',skillIds:['P3.S.TIME.02'],
  make:m=>{
   const v=m.variant(3);
   const z=m.until(()=>({n:m.r.int(4,9),step:v===0?m.r.int(2,5):5*m.r.int(3,9),s:m.r.int(5,10)*60+5*m.r.int(0,11),d:m.r.pick([5,10,15,20,25])}),y=>{const gap=(y.n-1)*y.step*(v===0?60:1);return y.s+gap<22*60&&(v===0?gap<=15*60:gap>=60);});
   const {n,step,s,d}=z,gaps=n-1,unitMin=v===0?60:1,end=s+gaps*step*unitMin,fmt=v===2?clock24:clock12,sT=fmt(s);
   const choicesFor=(off:number)=>fmt(s+off*step*unitMin);
   const ans=fmt(end),wrong=[choicesFor(n),choicesFor(n-2),choicesFor(gaps+1)===ans?choicesFor(n+1):choicesFor(gaps+1)].filter(x=>x!==ans);
   const slip=(off:number,txt:string,reply:string)=>say(choicesFor(off),txt,reply);
   let context:string[],lastWord='',verbBase='';
   if(v===0)context=[`Sam took ${n*d} ml of medicine in one day. Each dose was ${d} ml. Sam took a dose every ${step} hours.`,`The first dose was taken at ${sT}.`];
   else{const thing=m.r.pick([['bus','buses','left','leave'],['train','trains','left','leave'],['boat','boats','set off','set off']]);lastWord=thing[0];verbBase=thing[3];context=[`There ${n===1?'was':'were'} ${n} ${thing[1]} that day. The first ${thing[0]} ${thing[2]} at ${sT}.`,`A ${thing[0]} ${thing[2]} every ${step} minutes after that.`];}
   
   const gapsText=v===0?`${gaps} gaps of ${step} hours`:`${gaps} gaps of ${step} minutes`;
   return m.choose({ask:v===0?'At what time was the last dose taken?':`At what time did the last ${lastWord} ${verbBase}?`,answer:ans,context,
    clue:'Count how many doses or events there are. There is one fewer gap than the number of events.',start:v===0?`Find the number of doses: ${n*d} ml ÷ ${d} ml.`:`There are ${n} events, so count the gaps between them.`,
    steps:[...(v===0?[[`Find the number of doses.`,`${n*d} ÷ ${d} = ${n}`] as Step]:[]),[`There is one fewer gap than events.`,`${n} − 1 = ${gaps} gaps`],[`Find the time from the first to the last.`,`${gaps} × ${step} ${v===0?'hours':'minutes'} = ${plain(gaps*step)} ${v===0?'hours':'minutes'}`],[`Add it to the first time (${gapsText}).`,`${sT} + ${plain(gaps*step)} ${v===0?'h':'min'} = ${ans}`]],
    slips:[slip(n,'the number of doses or events was used as the number of gaps',`There is one fewer gap than the number of events: the first one is at the start.`),slip(n-2,'two gaps were taken off','Only one gap is taken off: the number of gaps is 1 fewer than the events.')]},[...new Set(wrong)].slice(0,3));
  }},
];
export default define(5,PATTERNS);
