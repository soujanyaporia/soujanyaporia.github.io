import {define,type Pattern} from './define';
import {figure,table,type FigureItem,type Pt} from './figure';
import {NAMES,lcm,type Slip,type Step} from '../core/kit';

/** Solids, number patterns that repeat or grow, nets and cards dealt in turn. */
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const uniq=<T,>(a:T[])=>[...new Set(a)];

const SIDES:[number,string][]=[[3,'triangular'],[5,'pentagonal'],[6,'hexagonal'],[8,'octagonal']];

const solidCount:Pattern['make']=m=>{
 const v=m.variant(4);
 if(v===3){
  const prisms=['a cube','a cuboid','a triangular prism','a hexagonal prism'],pyramids=['a square pyramid','a triangular pyramid','a pentagonal pyramid'];
  const ans=m.r.pick(pyramids),wrong=m.r.shuffle(prisms).slice(0,3);
  return m.choose({ask:'Which of these solids is not a prism?',answer:ans,
   clue:'A prism has two identical bases joined by rectangular faces. A pyramid has one base and faces that meet at a point.',start:'Think about the faces of each solid. Which one has only one base and slanting triangular faces?',
   steps:[['A prism has two identical bases, and the same shape all the way along its length.'],[`${ans[0].toUpperCase()+ans.slice(1)} has one base and triangular faces that meet at a point, so it is a pyramid and not a prism.`,ans.replace('a ','')]],
   slips:[]},wrong);
 }
 const [n]=m.r.pick(SIDES);
 if(v===2){
  const pyr=m.r.pick([true,false]),x=m.r.int(2,9),edges=pyr?2*n:3*n;
  return m.ask({ask:'What is the total length of all the edges of the solid?',unit:'cm',answer:edges*x,
   context:[pyr?`A pyramid has a base with ${n} straight sides. Every edge of the pyramid, including the edges of the base, is ${x} cm long.`:`A prism has two identical bases. Each base has ${n} straight sides. Every edge of the prism is ${x} cm long.`],
   clue:'Count the edges first, then multiply by the length of one edge.',start:pyr?`Count the edges of the base, then the edges that go up to the top point.`:`Count the edges of one base, the edges of the other base, and the edges that join them.`,
   steps:pyr?[[`The base has ${n} edges.`],[`${n} slanting edges go from the base to the top point.`],['Add to find the number of edges.',`${n} + ${n} = ${edges}`],['Multiply by the length of one edge.',`${edges} × ${x} = ${edges*x} cm`]]
    :[[`Each base has ${n} edges.`,`2 × ${n} = ${2*n}`],[`${n} more edges join the two bases.`],['Add to find the number of edges.',`${2*n} + ${n} = ${edges}`],['Multiply by the length of one edge.',`${edges} × ${x} = ${edges*x} cm`]],
   slips:[s(n*x,'only the edges of the base were counted','Count the other edges as well.'),s((edges+(pyr?1:0)+n)*x,'some edges were counted twice','Check that each edge is counted once only.')]});
 }
 const pyr=v===1,what=m.r.pick(['faces','corners','edges']),faces=pyr?n+1:n+2,corners=pyr?n+1:2*n,edges=pyr?2*n:3*n,ans=what==='faces'?faces:what==='corners'?corners:edges;
 return m.ask({ask:`How many ${what} does the solid have?`,answer:ans,
  context:[pyr?`A pyramid has a base with ${n} straight sides. Its other faces are triangles that meet at one point.`:`A prism has two identical bases. Each base has ${n} straight sides. Its other faces are rectangles.`],
  clue:pyr?'A pyramid has one base. Each side of the base has a triangular face above it.':'A prism has two bases. Each side of a base has a rectangular face joining the two bases.',
  start:`Count the faces first: the base${pyr?'':'s'} and the ${n} side faces. Then think about the corners and edges.`,
  steps:([[pyr?`Each side of the base has one triangular face above it, so there are ${n} side faces.`:`Each side of a base has one rectangular face joining the bases, so there are ${n} side faces.`],...what==='faces'?(pyr?[[`The ${n} triangular faces and the base.`,`${n} + 1 = ${faces}`]]:[[`The ${n} rectangular faces and the 2 bases.`,`${n} + 2 = ${faces}`]])
   :what==='corners'?(pyr?[[`The base has ${n} corners, and there is 1 top point.`,`${n} + 1 = ${corners}`]]:[[`Each base has ${n} corners.`,`2 × ${n} = ${corners}`]])
   :(pyr?[[`The base has ${n} edges, and ${n} edges go up to the top point.`,`${n} + ${n} = ${edges}`]]:[[`Each base has ${n} edges.`,`2 × ${n} = ${2*n}`],[`${n} more edges join the bases.`,`${2*n} + ${n} = ${edges}`]])] as Step[]),
  slips:[s(n,'only the base was counted',`Count the whole solid, not just the base.`),s(what==='faces'?corners:edges,`${what==='faces'?'corners':'edges'} were counted instead of ${what}`,`Check that you count the ${what}.`),s(ans+1,'one was missed or added by mistake','Count again carefully.')]});
};

/** Smallest period of a list. */
const period=(a:number[])=>{for(let p=1;p<a.length;p++)if(a.every((x,i)=>x===a[i%p]))return p;return a.length;};

const repeatTotal:Pattern['make']=m=>{
 const v=m.variant(2);
 const d=m.r.int(1,4);
 const D=m.until(()=>{
  const L=m.r.int(5,7),cyc=[m.r.int(1,4)];for(let i=1;i<L;i++)cyc.push(m.r.pick([0,0,1,2,3,4]));
  const S=cyc.reduce((a,b)=>a+b,0),zeros=cyc.filter(x=>x===0).length,q=m.r.int(2,L-1),extra=q%L,shown=2*L+extra;
  return {L,cyc,S,zeros,q,shown};
 },x=>x.S>=6&&x.S<=12&&x.zeros>=2&&x.cyc.includes(d)&&period(Array.from({length:x.shown},(_,i)=>x.cyc[i%x.L]))===x.L&&x.cyc.slice(0,x.q).reduce((a,b)=>a+b,0)>0&&x.cyc.slice(0,x.q).reduce((a,b)=>a+b,0)<x.S);
 const {L,cyc,S,zeros,q}=D,k=m.r.int(8,20),pre=(n:number)=>cyc.slice(0,n).reduce((a,b)=>a+b,0),r=pre(q),T=k*S+r,shownN=2*L+q%L;
 const list=Array.from({length:shownN},(_,i)=>cyc[i%L]).join(', ')+', ...';
 let q2=q;while(q2<L&&cyc[q2]===0)q2++;
 const zerosEnd=cyc.slice(0,q2).filter(x=>x===0).length;
 const cd=cyc.filter(x=>x===d).length,cdPre=cyc.slice(0,q).filter(x=>x===d).length;
 const ans=v===0?k*zeros+zerosEnd:k*cd+cdPre;
 const ctx=['A pattern is made by repeating the same group of numbers. The first numbers of the pattern are:',list,`The pattern stops at some point. The sum of all the numbers in the pattern is ${T}.`];
 const stepsCommon:[string,string?][]=[[`Find the numbers in one group. The group is ${cyc.join(', ')}.`],['Add the numbers in one group.',`${cyc.join(' + ')} = ${S}`],['Find how many complete groups fit in the total.',`${T} ÷ ${S} = ${k} remainder ${r}`],[`The leftover ${r} comes from the start of the next group: ${cyc.slice(0,q).join(', ')}.`]];
 if(v===0)return m.ask({ask:'What is the greatest possible number of the digit 0 in the pattern?',answer:ans,context:ctx,
  clue:'Find the sum of one group, then see how many whole groups fit into the total.',start:`Spot the group that repeats and add its numbers. Then divide ${T} by that sum.`,
  steps:[...stepsCommon,[`The ${k} complete groups each have ${zeros} zeros.`,`${k} × ${zeros} = ${k*zeros}`],[`To have the most zeros, the pattern ends after any zeros that follow the leftover part. Those give ${zerosEnd} zeros in the part group.`],['Add.',`${k*zeros} + ${zerosEnd} = ${ans}`]],
  slips:[s(k*zeros,'the zeros in the part group were forgotten','The leftover part of a group can hold zeros too.'),s(k*zeros+cyc.slice(0,q).filter(x=>x===0).length,'zeros after the last non-zero number were not counted','The pattern can stop later, after more zeros. Look for the most zeros.')]});
 return m.ask({ask:`How many ${d}s are there in the pattern?`,answer:ans,context:ctx,
  clue:'Find the sum of one group, then see how many whole groups fit into the total.',start:`Spot the group that repeats and add its numbers. Then divide ${T} by that sum.`,
  steps:[...stepsCommon,[`Each group has ${cd} ${d}${cd===1?'':'s'}, so ${k} groups have`,`${k} × ${cd} = ${k*cd}`],[`The part group has ${cdPre} ${d}${cdPre===1?'':'s'}.`],['Add.',`${k*cd} + ${cdPre} = ${ans}`]],
  slips:[s(k*cd,'the part group was forgotten','The leftover part of a group may hold some too.'),s(Math.floor(T/S)*cd+cd,'the part group was counted as a whole group','Only the numbers in the leftover part are used.')]});
};

const rowsGrow:Pattern['make']=m=>{
 const v=m.variant(5),odd=v===2;
 const c=odd?m.r.pick([1,3]):m.r.int(1,3),dd=odd?m.r.pick([2,4]):m.r.int(1,4),R=m.r.int(7,13);
 const cnt=(n:number)=>c+dd*(n-1),last=(n:number)=>{let t=0;for(let i=1;i<=n;i++)t+=cnt(i);return t;};
 const rows:string[][]=[];for(let n=1;n<=4;n++){const a=last(n-1)+1,b=last(n);rows.push([`Row ${n}`,Array.from({length:b-a+1},(_,i)=>a+i).join('  ')]);}
 const pic=table('The first four rows of a number pattern',['Row','Numbers'],rows);
 const cap=cnt(R),lr=last(R),fr=last(R-1)+1;
 const common=[`Numbers are written in order from 1 in rows. The first four rows are shown, and the pattern carries on in the same way.`];
 const grow=`Each row has ${dd} more number${dd===1?'':'s'} than the row before.`;
 const cl='Find how many numbers each row holds. Add the rows up to find where a row ends.';
 const cntSteps:[string,string?][]=[['Find how many numbers each row has.',`Row 1 has ${c}. ${grow}`],[`Row ${R} has`,`${c} + ${dd} × ${R-1} = ${cap}`]];
 const tot=(n:number)=>Array.from({length:n},(_,i)=>cnt(i+1)).join(' + ');
 if(v===0)return m.ask({ask:`How many numbers are there in Row ${R}?`,answer:cap,context:common,picture:pic,clue:cl,start:'Count the numbers in each row. How many more does each row have than the one before?',steps:[...cntSteps],slips:[s(cnt(R-1),`Row ${R-1} was used`,`Row ${R} is ${R-1} steps on from Row 1.`),s(c+dd*R,`${R} steps were added instead of ${R-1}`,`Row 1 is the start, so Row ${R} is ${R-1} steps on.`)]});
 if(v===1)return m.ask({ask:`What is the last number in Row ${R}?`,answer:lr,context:common,picture:pic,clue:cl,start:`The last number in a row tells how many numbers have been written so far. Count the numbers in Rows 1 to 4.`,
  steps:[...cntSteps.slice(0,1),[`Add the numbers in all ${R} rows. The last number in Row ${R} equals this total.`],[`Count of numbers in the rows`,`${tot(R)} = ${lr}`]],
  slips:[s(lr-cap,`the last number of Row ${R-1} was given`,`That is where Row ${R-1} ends. Add the numbers in Row ${R} as well.`),s(cap,'the count in the row was given',`That is how many numbers are in Row ${R}. Find the last number written.`)]});
 if(v===2){const mid=fr+(cap-1)/2;return m.ask({ask:`What is the number in the middle of Row ${R}?`,answer:mid,context:common,picture:pic,clue:'Find the first and last numbers in the row. The middle number is halfway between them.',start:`Find how many numbers are in Row ${R}. It is an odd number, so there is one number exactly in the middle.`,
  steps:[...cntSteps,[`The last number of Row ${R-1} is ${last(R-1)}, so the first number of Row ${R} is`,`${last(R-1)} + 1 = ${fr}`],[`There are ${(cap-1)/2} numbers on each side of the middle number.`,`${fr} + ${(cap-1)/2} = ${mid}`]],
  slips:[s(mid+1,'one was added too many','The middle number is halfway between the first and the last.'),s(fr+cap/2,'the row was cut into two halves wrongly','The middle number has the same count of numbers on each side.')]});}
 if(v===3)return m.ask({ask:`What is the first number in Row ${R}?`,answer:fr,context:common,picture:pic,clue:'The first number of a row comes right after the last number of the row before.',start:`Find the last number of Row ${R-1} first by adding the numbers in all rows up to Row ${R-1}.`,
  steps:[...cntSteps.slice(0,1),[`Add the numbers in Rows 1 to ${R-1}.`,`${tot(R-1)} = ${last(R-1)}`],['The first number in Row '+R+' is one more.',`${last(R-1)} + 1 = ${fr}`]],
  slips:[s(last(R-1),`the last number of Row ${R-1} was given`,'The first number of the next row is one more than that.'),s(fr+1,'one too many was added','Add 1 only once.')]});
 const sum=cap*(fr+lr)/2;
 return m.ask({ask:`Find the sum of all the numbers in Row ${R}.`,answer:sum,context:common,picture:pic,clue:'Find the first and the last number in the row, then pair up numbers from the two ends. Each pair has the same sum.',start:`Find how many numbers are in Row ${R}, and its first number.`,
  steps:[...cntSteps,[`Add the numbers in Rows 1 to ${R-1} to find where Row ${R-1} ends.`,`${tot(R-1)} = ${last(R-1)}`],['The first and last numbers of Row '+R+' are',`${fr} and ${lr}`],['Pair the first and last numbers, then the second and second last, and so on. There are '+cap+' numbers, and the pairs all give the same sum.',`${cap} × (${fr} + ${lr}) ÷ 2 = ${sum}`]],
  slips:[s(cap*(fr+lr),'the pairs were not halved','Each pair uses two numbers. Divide by 2.'),s(lr,'only the last number was given','Add all the numbers in the row.')]});
};

/** Perimeter of a net of a cuboid. */
const netPerimeter:Pattern['make']=m=>{
 const v=m.variant(3);
 const [l,w,h]=m.until(()=>[m.r.int(5,12),m.r.int(3,9),m.r.int(2,7)] as number[],x=>x[0]>x[1]&&x[1]>x[2]);
 // faces along the strip: Front l, Side w, Back l, Side w
 const widths=[l,w,l,w],xs=[0,l,l+w,2*l+w];
 const pickFace=(wantL:boolean|null)=>m.r.pick(wantL===null?[0,1,2,3]:wantL?[0,2]:[1,3]);
 const top=v===0?pickFace(true):v===1?pickFace(false):pickFace(true),bot=v===0?pickFace(true):v===1?pickFace(false):pickFace(false);
 const protH=(i:number)=>i%2===0?w:l;
 const per=2*(2*l+2*w+h)+2*(protH(top)+protH(bot));
 const items:FigureItem[]=[];const lab=(x:number,y:number,a:number,b:number):FigureItem=>({k:'text',at:[x+a/2,y+b/2],t:`${a} × ${b}`});
 for(let i=0;i<4;i++){items.push({k:'poly',p:[[xs[i],0],[xs[i]+widths[i],0],[xs[i]+widths[i],h],[xs[i],h]] as Pt[],fill:'a'},lab(xs[i],0,widths[i],h));}
 items.push({k:'poly',p:[[xs[top],h],[xs[top]+widths[top],h],[xs[top]+widths[top],h+protH(top)],[xs[top],h+protH(top)]] as Pt[],fill:'b'},lab(xs[top],h,widths[top],protH(top)));
 items.push({k:'poly',p:[[xs[bot],-protH(bot)],[xs[bot]+widths[bot],-protH(bot)],[xs[bot]+widths[bot],0],[xs[bot],0]] as Pt[],fill:'b'},lab(xs[bot],-protH(bot),widths[bot],protH(bot)));
 return m.ask({ask:'Find the perimeter of the net.',unit:'cm',answer:per,
  context:['The figure shows the net of a cuboid. Each face is marked with its length and width in centimetres.'],
  picture:figure('The net of a cuboid made of six rectangles. A row of four rectangles has one rectangle joined above it and one joined below it. The size of each rectangle in centimetres is written inside it.',items),
  clue:'The perimeter of the net is the distance all the way round its outside edge. Add the length of every edge on the boundary.',
  start:'Start with the long row of four faces. Then add the edges that stick out from the extra faces above and below.',
  steps:[['Find the perimeter of the row of four faces.',`2 × (${2*l+2*w} + ${h}) = ${2*(2*l+2*w+h)} cm`],[`The top face adds two sides of ${protH(top)} cm. The bottom face adds two sides of ${protH(bot)} cm.`,`2 × ${protH(top)} + 2 × ${protH(bot)} = ${2*(protH(top)+protH(bot))} cm`],['Add.',`${2*(2*l+2*w+h)} + ${2*(protH(top)+protH(bot))} = ${per} cm`]],
  slips:[s(2*(2*l+2*w+h),'only the row of four faces was used','The two extra faces also have edges on the outside. Add them.'),s(4*(l+w+h),'it was treated as the edges of a cuboid','A net has a different outside edge. Add up the edges that lie on the boundary.')]});
};

const numberSentences:Pattern['make']=m=>{
 const v=m.variant(3);
 if(v===0){
  const [a,b,c]=m.r.pick([[7,11,13],[3,7,11],[3,13,17],[7,13,17],[3,11,17]]),P=a*b*c,x=m.r.int(2,5),y=m.r.int(2,5),ans=P*x*y;
  const first=m.r.pick([0,1,2]);const f=[a,b,c],bigs=[1,1,1];bigs[(first+1)%3]=x;bigs[(first+2)%3]=y;
  const f2=f.map((t,i)=>t*bigs[i]);
  return m.ask({ask:`What is ${f2.join(' × ')}?`,answer:ans,context:['Look at this pattern.',`${a} × ${b} × ${c} × 1 = ${P}`,`${a} × ${b} × ${c} × 2 = ${2*P}`,`${a} × ${b} × ${c} × 3 = ${3*P}`],
   clue:'When one factor is multiplied by a number, the product is multiplied by the same number.',start:`Compare ${f2.join(' × ')} with ${a} × ${b} × ${c}. How many times as large is each factor?`,
   steps:[[`${f2[(first+1)%3]} is ${x} times ${f[(first+1)%3]}.`],[`${f2[(first+2)%3]} is ${y} times ${f[(first+2)%3]}.`],['So the product is multiplied by both numbers.',`${P} × ${x} × ${y} = ${ans}`]],
   slips:[s(P*(x+y),'the multipliers were added','Multiply the product by each number in turn.'),s(P*x,'only one multiplier was used','Two factors were made larger. Use both.')]});
 }
 if(v===1){
  const n=m.r.int(30,150),ex=[m.r.int(3,9),m.r.int(10,24),m.r.int(25,29)];
  return m.ask({ask:`What is the missing number?`,answer:2*n-1,context:['Study the pattern.',...ex.map(e=>`${e} × ${e} − ${e-1} × ${e-1} = ${2*e-1}`),`${n} × ${n} − ${n-1} × ${n-1} = ?`],
   clue:'Look at each answer and its first number. How are they linked?',start:`In the first line the first number is ${ex[0]} and the answer is ${2*ex[0]-1}. How do you get from one to the other?`,
   steps:[['Each answer is twice the first number, take away 1.',`${ex[0]} → 2 × ${ex[0]} − 1 = ${2*ex[0]-1}`],['Do the same with the first number in the last line.',`2 × ${n} − 1 = ${2*n-1}`]],
   slips:[s(2*n+1,'1 was added','The answer is 1 less than twice the number.'),s(2*n,'the 1 was left out','Take away 1 from twice the number.')]});
 }
 const n=m.r.int(30,120),ex=[m.r.int(3,9),m.r.int(10,24),m.r.int(25,29)];
 return m.ask({ask:'What is the missing number in the box?',answer:n,context:['Study the pattern.',...ex.map(e=>`${e} × ${e} − ${e-1} × ${e-1} = ${2*e-1}`),`□ × □ − ${n-1} × ${n-1} = ${2*n-1}`],
  clue:'The answer is 1 less than twice the first number.',start:`Compare the first number and the answer in each line. The answer in the last line is ${2*n-1}.`,
  steps:[['Each answer is twice the first number, take away 1. So the first number is half of (answer + 1).'],['Add 1, then halve.',`(${2*n-1} + 1) ÷ 2 = ${n}`]],
  slips:[s((2*n-1)/2,'the answer was only halved','Add 1 to the answer before halving.'),s(n-1,'the second number was given','The number in the box is one more than the number after the minus sign.')]});
};

const supply:Pattern['make']=m=>{
 const v=m.variant(3),[name]=[m.r.pick(NAMES)];
 const a=m.r.int(3,6),d=m.r.int(2,3),st=(n:number)=>a+d*(n-1),sum=(n:number)=>Array.from({length:n},(_,i)=>st(i+1)).reduce((x,y)=>x+y,0);
 const F=m.r.int(5,7),yes=m.r.pick([true,false]);
 const pic=table('Figures made so far',['Figure','Sticks used','Hearts used'],[1,2,3].map(n=>[n,st(n),n]));
 const base=(S:number)=>[`${name} had some hearts and ${S} sticks. ${name} used them to make Figures 1, 2 and 3 in a pattern. The pattern carries on in the same way.`];
 const opts=['True','False','Not possible to tell'];
 const ask='Is the statement true, false, or not possible to tell?';
 const cl='Work out how many sticks are used in each figure, and add them up. Then compare with the sticks given.';
 if(v===0){
  const need=sum(F),S=yes?need+m.r.int(0,8):need-m.r.int(1,8);
  return m.choose({ask:`${ask} “${name} has enough sticks to make Figures 1 to ${F}.”`,answer:yes?'True':'False',context:base(S),picture:pic,clue:cl,start:`Each figure uses ${d} more sticks than the one before. Find the sticks in Figure 4, 5 and so on.`,
   steps:[['Find the sticks in each figure.',Array.from({length:F},(_,i)=>st(i+1)).join(', ')],['Add the sticks for Figures 1 to '+F+'.',`${Array.from({length:F},(_,i)=>st(i+1)).join(' + ')} = ${need}`],[`Compare with the ${S} sticks.`,`${S} ${S>=need?'≥':'<'} ${need}`]],
   slips:[s('Not possible to tell','the hearts were thought to matter','The question is only about sticks, and we know how many sticks there are.')]},opts.filter(o=>o!==(yes?'True':'False')));
 }
 if(v===1){
  const S=m.r.int(40,70);
  const stm=m.r.pick([`${name} had no hearts left after making Figures 1, 2 and 3.`,`${name} has fewer than 10 hearts left after making Figures 1, 2 and 3.`]);
  return m.choose({ask:`${ask} “${stm}”`,answer:'Not possible to tell',context:base(S),picture:pic,clue:'Check whether the facts tell you how many hearts there were at the start.',start:`The facts say “some hearts”. Do they give a number?`,
   steps:[['The number of hearts used in the three figures is known.',`1 + 2 + 3 = 6`],['But the number of hearts at the start is not given, so we cannot say how many are left.']],
   slips:[s('True','it was assumed there were no hearts left','We do not know how many hearts there were at the start.'),s('False','it was assumed that some hearts were left','We do not know how many hearts there were at the start.')]},['True','False']);
 }
 const used=sum(3),left=m.r.int(4,30),S=used+left,shownLeft=yes?left:left+m.r.pick([-2,-1,1,2,3]);
 return m.choose({ask:`${ask} “${name} had ${shownLeft} sticks left after making Figures 1, 2 and 3.”`,answer:yes?'True':'False',context:base(S),picture:pic,clue:'Add the sticks used in the three figures and take them away from the sticks at the start.',start:`Add the sticks in Figures 1, 2 and 3 from the table.`,
  steps:[['Add the sticks used.',`${st(1)} + ${st(2)} + ${st(3)} = ${used}`],['Take away from the sticks at the start.',`${S} − ${used} = ${left}`],[`Compare with ${shownLeft}.`]],
  slips:[s('Not possible to tell','the number at the start was thought to be missing','The number of sticks at the start is given.')]},opts.filter(o=>o!==(yes?'True':'False')));
};

const rowExpression:Pattern['make']=m=>{
 const c=m.r.int(3,5),st=m.r.int(2,9),col=m.r.int(1,c-1),L='ABCDE';
 const n=(a:number,b:number)=>`${a===1?'':a}n${b>0?` + ${b}`:b<0?` − ${-b}`:''}`;
 const val=(r:number,k:number)=>st+c*(r-1)+k;
 const b=st+col-c,ans=n(c,b);
 const rows=[1,2,3].map(r=>[`Row ${r}`,...Array.from({length:c},(_,k)=>val(r,k))]);
 rows.push(['Row n',...Array.from({length:c},()=>'?')]);
 const wrong=uniq([n(c,b+c),n(1,b),n(c+1,b),n(c,b+1),n(c,st+col)]).filter(x=>x!==ans).slice(0,3);
 return m.choose({ask:`Which expression gives the number in Row n, Column ${L[col]}?`,context:['Counting numbers are written in rows in a table. The pattern carries on in the same way.'],
  picture:table('A number table',['',...Array.from({length:c},(_,k)=>`Column ${L[k]}`)],rows),answer:ans,
  clue:`Look down Column ${L[col]}. By how much does the number grow from one row to the next?`,start:`In Column ${L[col]}, Row 1 has ${val(1,col)} and Row 2 has ${val(2,col)}.`,
  steps:[[`Column ${L[col]} grows by ${c} each row, so the expression starts with ${c}n.`],[`For Row 1, ${c} × 1 = ${c}, but the number is ${val(1,col)}. Find the difference.`,`${val(1,col)} − ${c} = ${b}`],['Write the expression.',ans]],
  slips:[s(n(c,b+c),'the first row was not taken as n = 1','Put n = 1 in your expression. It should give the number in Row 1.'),s(n(1,b),'the amount added each row was missed',`The number goes up by ${c} every row.`)]},wrong);
};

const cardsDealt:Pattern['make']=m=>{
 const P=m.r.int(3,5),b=m.r.int(1,3),r=m.r.int(2,4),L=b+r,cycle=lcm(L,P);
 const N=m.until(()=>m.r.int(70,170),x=>x%cycle!==0&&x>=2*cycle);
 const order=m.r.shuffle(NAMES).slice(0,P),who=m.r.int(0,P-1),red=m.variant(2)===0,colour=red?'red':'blue';
 const isCol=(i:number)=>((i%L)<b)===!red;
 let per=0;for(let i=0;i<cycle;i++)if(i%P===who&&isCol(i))per++;
 const whole=Math.floor(N/cycle);let rest=0;for(let i=whole*cycle;i<N;i++)if(i%P===who&&isCol(i))rest++;
 const ans=whole*per+rest;
 const names=order.slice(0,-1).join(', ')+' and '+order[P-1];
 return m.ask({ask:`How many ${colour} cards does ${order[who]} take?`,answer:ans,
  context:[`A deck has ${N} cards. From the top, there ${b===1?'is':'are'} ${b} blue card${b===1?'':'s'}, then ${r} red cards, and this repeats until the cards run out.`,`${names} take turns to take the top card of the deck, in this order, starting with ${order[0]}. They carry on until the deck is finished.`],
  clue:'The colours repeat after one number of cards and the turns repeat after another. Both start again together after the lowest common multiple of the two numbers.',
  start:`Find the smallest number of cards after which the colours and the turns both start again.`,
  steps:[['Find when both patterns start again.',`LCM of ${L} and ${P} = ${cycle}`],[`Find how many whole groups of ${cycle} cards there are.`,`${N} ÷ ${cycle} = ${whole} remainder ${N-whole*cycle}`],[`In one group of ${cycle} cards, ${order[who]} takes ${per} ${colour} cards.`,`${whole} × ${per} = ${whole*per}`],[`Look at the ${N-whole*cycle} cards left over. ${order[who]} takes ${rest} ${colour} card${rest===1?'':'s'} of them.`],['Add.',`${whole*per} + ${rest} = ${ans}`]],
  slips:[s(whole*per,'the leftover cards were forgotten','Check the cards left after the whole groups.'),s(Math.round(N*(red?r:b)/L/P),'the cards were shared out evenly','The turns and colours do not share out exactly. Work with the repeating group.')]});
};

const PATTERNS:Pattern[]=[
 {id:'p6-fig6-solid-count',family:'read:p6-009',from:[79192,87828],title:'Name a solid and count its faces, corners or edges',objective:'Use the number of sides of a base to count the faces, corners and edges of a prism or pyramid, and pick the solid that is not a prism.',skillIds:['P4.S.SOLID.01','P4.S.SOLID.03'],make:solidCount},
 {id:'p6-fig6-repeat-total',family:'read:p6-038',from:[1029,5426],title:'Count a number in a repeating pattern from the total sum',objective:'Use the sum of one repeating group to work out how many times a number appears when only the total of the whole pattern is known.',skillIds:['P3.S.WN.03','P4.S.MD.03'],make:repeatTotal},
 {id:'p6-fig6-rows-grow',family:'read:p6-039',from:[101285,58749],title:'Numbers in rows that grow longer',objective:'Count how many numbers each row holds to find the first, last, middle or sum of a later row.',skillIds:['P3.S.WN.03','P4.S.MD.03'],make:rowsGrow},
 {id:'p6-fig6-net-perimeter',family:'read:p6-040',from:[24940,46733],title:'Perimeter of the net of a cuboid',objective:'Find the distance all the way round the outside of the net of a cuboid by adding the edges on its boundary.',skillIds:['P4.S.SOLID.03','P4.S.AREA.02'],make:netPerimeter},
 {id:'p6-fig6-number-sentences',family:'read:p6-060',from:[91292,90525],title:'Continue a pattern of number sentences',objective:'Find the rule in a pattern of number sentences and use it to find a missing answer or number.',skillIds:['P3.S.WN.03','P4.S.MD.03'],make:numberSentences},
 {id:'p6-fig6-supply-enough',family:'read:p6-077',from:[41244,41246],title:'Enough sticks to carry on a growing figure pattern?',objective:'Add up the pieces used in a growing figure pattern and judge whether a statement is true, false or cannot be decided.',skillIds:['P3.S.WN.03','P4.S.MD.01'],make:supply},
 {id:'p6-fig6-row-expression',family:'read:p6-129',from:[18354],title:'An expression for a number in row n of a table',objective:'Write an expression with n for the number in one column of any row of a number table.',skillIds:['P6.S.ALG.02'],make:rowExpression},
 {id:'p6-fig6-cards-in-turn',family:'read:p6-130',from:[87695],title:'Cards dealt in turn from a coloured pattern',objective:'Combine a colour pattern with the order of turns using the lowest common multiple, to count one colour for one person.',skillIds:['P4.S.FACT.03','P4.S.MD.03'],make:cardsDealt},
];
export default define(6,PATTERNS);
