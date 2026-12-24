import {define,type Pattern} from './define';
import {figure,table,type FigureItem} from './figure';
import {fraction,lcm,type Slip} from '../core/kit';

/** Primary 3 fractions: halfway points, number lines, fractions that make one whole, and shares from a table. */
const FRAC5='P3.S.FRAC.05',FRAC3='P3.S.FRAC.03';
const s=(value:string|number,slip:string,say:string):Slip=>({value,slip,say});
const simple={requireSimplified:true};
const eq=(n:number,d:number)=>fraction(n,d)===`${n}/${d}`?`${n}/${d}`:`${n}/${d} = ${fraction(n,d)}`;

/** A number line with `n` equal spaces; ticks are numbered 0..n from the left end. */
function line(n:number,labels:[number,string][],arrow:number|null,letter:string){
 const items:FigureItem[]=[{k:'line',p:[[0,0],[n,0]]}];
 for(let i=0;i<=n;i++)items.push({k:'line',p:[[i,-.25],[i,.25]]});
 for(const [i,t] of labels)items.push({k:'text',at:[i,-.85],t});
 if(arrow!==null)items.push({k:'line',p:[[arrow,1.5],[arrow,.35]],arrow:true},{k:'text',at:[arrow,1.95],t:letter});
 return figure(`A number line with ${n} equal spaces. Counting the marks from the left end, which is mark 0, ${labels.map(([i,t])=>`mark ${i} is labelled ${t}`).join(' and ')}.${arrow!==null?` An arrow labelled ${letter} points to mark ${arrow}.`:''}`,items);
}

const PATTERNS:Pattern[]=[
 {id:'p3-fraction-midpoint',family:'fractions:F007',from:[10830],title:'The fraction halfway between two fractions',objective:'Use a common bottom number to find the fraction that is exactly halfway between two fractions on a number line.',skillIds:[FRAC5,FRAC3],
  make:m=>{
   const v=m.variant(3);
   if(v===2){
    const d=m.r.pick([6,8,10,12]),[a,b]=m.until(()=>[m.r.int(1,d-1),m.r.int(1,d-1)],([a,b])=>a!==b&&2*b-a>=1&&2*b-a<=d-1),c=2*b-a;
    return m.ask({ask:'What fraction is at C? Give your answer in its simplest form.',answer:fraction(c,d),extra:simple,
     context:[`On a number line, A is at ${a}/${d} and B is at ${b}/${d}.`,'B is exactly halfway between A and C.'],
     clue:'B is the same distance from A as it is from C.',start:`Find how far B is from A: ${Math.max(a,b)}/${d} − ${Math.min(a,b)}/${d}.`,
     steps:[['Find the distance from A to B.',`${Math.max(a,b)}/${d} − ${Math.min(a,b)}/${d} = ${Math.abs(b-a)}/${d}`],['C is the same distance from B, on the side away from A.',`${b}/${d} ${b>a?'+':'−'} ${Math.abs(b-a)}/${d} = ${eq(c,d)}`]],
     slips:[s(fraction(a,d),'the distance was taken the wrong way','B is between A and C. Move from B away from A.'),s(fraction(Math.abs(b-a),d),'the distance was given','That is the distance from A to B. Add it to B to reach C.')]});
   }
   const pairs:[number,number][]=[[2,6],[2,8],[2,10],[2,12],[3,6],[3,9],[3,12],[4,8],[4,12],[5,10],[6,12]];
   const [ad,bd]:[number,number]=v===0?(()=>{const d=m.r.pick([6,8,10,12]);return [d,d] as [number,number];})():(()=>{const p=m.r.pick(pairs);return (m.r.int(0,1)?[p[0],p[1]]:[p[1],p[0]]) as [number,number];})();
   const [an,bn]=m.until(()=>[m.r.int(1,ad-1),m.r.int(1,bd-1)],([an,bn])=>an*bd!==bn*ad&&(an*(lcm(ad,bd)/ad)+bn*(lcm(ad,bd)/bd))%2===0);
   const L=lcm(ad,bd),x=an*L/ad,y=bn*L/bd,lo=Math.min(x,y),hi=Math.max(x,y),gap=hi-lo,half=gap/2,ans=fraction(lo+half,L);
   const sameBottom=ad===bd;
   return m.ask({ask:'What fraction is at B? Give your answer in its simplest form.',answer:ans,extra:simple,
    context:[`On a number line, A is at ${an}/${ad} and C is at ${bn}/${bd}.`,'B is exactly halfway between A and C.'],
    clue:'Halfway is half of the gap away from the smaller fraction. Use the same bottom number for both fractions first.',
    start:sameBottom?`Find the gap: ${hi}/${L} − ${lo}/${L}.`:`Write both fractions with ${L} as the bottom number.`,
    steps:[...(sameBottom?[]:[[`Write both fractions with ${L} as the bottom number.`,`${an}/${ad} = ${x}/${L}, ${bn}/${bd} = ${y}/${L}`] as [string,string]]),
     ['Find the gap between them.',`${hi}/${L} − ${lo}/${L} = ${gap}/${L}`],['Half of the gap.',`${gap}/${L} ÷ 2 = ${half}/${L}`],['Add half of the gap to the smaller fraction.',`${lo}/${L} + ${half}/${L} = ${eq(lo+half,L)}`]],
    slips:[s(fraction(x+y,L),'the two fractions were added and not halved','Halfway is half of the sum, or half the gap above the smaller one.'),s(fraction(half,L),'only half of the gap was given','Add half of the gap to the smaller fraction.')]});
  }},
 {id:'p3-number-line-from-label',family:'fractions:F006',from:[22880],title:'Equal spaces on a number line between two labelled marks',objective:'Find what one equal space stands for, then count spaces from a labelled mark to name a fraction.',skillIds:[FRAC5],
  make:m=>{
   const v=m.variant(2),letter=m.r.pick(['P','Q','R','X']);
   const [u,d,n,st,i,j,t]=m.until(()=>{const u=m.r.int(1,2),d=m.r.pick([8,10,12]),n=m.r.int(u===1?6:4,u===1?Math.min(10,d-1):5),st=m.r.int(0,Math.max(0,d-1-u*n)),i=m.r.int(0,n-2),j=m.r.int(i+2,n),t=m.r.int(0,n);return [u,d,n,st,i,j,t];},
    ([u,d,n,st,i,j,t])=>(v===0||(st+u*i!==u&&st+u*j!==u))&&u*n<=d-1&&st+u*n<=d-1&&st+u*i>=1&&t!==i&&t!==j&&st+u*t>=1);
   const val=(k:number)=>st+u*k,x=val(i),y=val(j),lab:[number,string][]=[[i,`${x}/${d}`],[j,`${y}/${d}`]],near=Math.abs(t-i)<=Math.abs(t-j)?i:j,from=val(near),dist=Math.abs(t-near),res=val(t);
   const unitStep:[string,string]=['Find how much the labels differ, and how many spaces are between them.',`${y}/${d} − ${x}/${d} = ${y-x}/${d} in ${j-i} spaces`];
   const one:[string,string]=['Share the difference equally among the spaces.',`${y-x} ÷ ${j-i} = ${u}, so 1 space = ${eq(u,d)}`];
   if(v===1)return m.ask({ask:'What fraction does each space on the number line stand for? Give your answer in its simplest form.',answer:fraction(u,d),extra:simple,context:['The marks on the number line are equally spaced.'],picture:line(n,lab,null,letter),
    clue:'The labelled marks are several equal spaces apart. Share the difference between them equally.',start:`Count the spaces between ${x}/${d} and ${y}/${d}.`,steps:[unitStep,one],
    slips:[s(fraction(y-x,d),'the whole difference was given','That is the difference over all the spaces. Share it among the spaces.'),s(fraction(1,d),'each space was taken as one part of the bottom number',`Work out what ${y-x}/${d} divided into ${j-i} equal spaces is.`)]});
   return m.ask({ask:`What fraction is at ${letter}? Give your answer in its simplest form.`,answer:fraction(res,d),extra:simple,context:['The marks on the number line are equally spaced.'],picture:line(n,lab,t,letter),
    clue:'Find what one space stands for. Then count spaces from a labelled mark.',start:`Count the spaces between the two labelled marks, ${j-i}, and use their difference to find one space.`,
    steps:[unitStep,one,[`Count ${dist} ${dist===1?'space':'spaces'} ${t>near?'right':'left'} from ${from}/${d}.`,`${from}/${d} ${t>near?'+':'−'} ${dist*u}/${d} = ${eq(res,d)}`]],
    slips:[s(fraction(dist*u,d),'the distance was given without the labelled mark','Start from the labelled mark and count on or back from it.'),s(fraction(st+t,d),'each space was taken as one part of the bottom number',`One space is ${eq(u,d)}. Find it from the two labels.`)]});
  }},
 {id:'p3-fractions-make-whole',family:'fractions:F010',from:[56313],title:'Which fractions add up to one whole?',objective:'Add fractions with the same or related bottom numbers and choose the set that makes exactly one whole.',skillIds:[FRAC5],
  make:m=>{
   type F=[number,number];const WHOLE=360,sumOf=(fs:F[])=>fs.reduce((a,[n,d])=>a+n*(WHOLE/d),0),key=(fs:F[])=>fs.map(([n,d])=>`${n}/${d}`).sort().join(' '),
    text=(fs:F[])=>{const t=fs.map(([n,d])=>`${n}/${d}`);return t.length===2?`${t[0]} and ${t[1]}`:`${t[0]}, ${t[1]} and ${t[2]}`;};
   const v=m.variant(3);let right:F[],bad:()=>F[],trap:F[]|null=null;
   if(v===0){const d=m.r.pick([6,8,10,12]),a=m.r.int(1,d-1);right=[[a,d],[d-a,d]];bad=()=>[[m.r.int(1,d-1),d],[m.r.int(1,d-1),d]];}
   else if(v===1){const [e,d]=m.r.pick([[2,6],[2,8],[2,10],[3,6],[3,9],[4,8],[4,12],[5,10],[6,12],[2,12],[3,12]]),k=d/e,a=m.r.int(1,e-1);right=[[a,e],[d-a*k,d]];trap=[[a,e],[d-a,d]];bad=()=>[[m.r.int(1,e-1),e],[m.r.int(1,d-1),d]];}
   else{const d=m.r.pick([8,12]),a=m.r.int(1,d/2-1);right=[[1,2],[a,d],[d/2-a,d]];bad=()=>[[1,2],[m.r.int(1,d/2),d],[m.r.int(1,d/2),d]];}
   right=m.r.shuffle(right);
   const wrongs=m.until(()=>{const out:F[][]=[];const seen=new Set([key(right)]);for(let i=0;i<60&&out.length<3;i++){const w=i===0&&trap?trap:bad();if(sumOf(w)!==WHOLE&&!seen.has(key(w))){seen.add(key(w));out.push(w);}}return out;},o=>o.length===3);
   const L=right.reduce((a,[,d])=>lcm(a,d),1),rows=right.map(([n,d])=>n*L/d),total=rows.reduce((a,b)=>a+b,0),unlike=right.some(([,d])=>d!==right[0][1]);
   const steps:[string,string][]=[unlike?[`Write every fraction in a choice with ${L} as the bottom number. Try each choice.`,`For example, ${right.filter(([,d])=>d!==L).map(([n,d])=>`${n}/${d} = ${n*L/d}/${L}`).join(', ')}`]:[`All the fractions in a choice have ${L} as the bottom number, so just add the tops. Try each choice.`,`One whole is ${L}/${L}`],
    ['Add the tops of the choice that works.',`${rows.join(' + ')} = ${total}`],['Check that it makes one whole.',`${total}/${L} = 1`]];
   return m.choose({ask:`Which ${right.length===2?'two':'three'} fractions add up to exactly one whole?`,answer:text(right),context:['Add the fractions in each choice.'],
    clue:'One whole has the same top and bottom number. Give the fractions the same bottom number before adding.',start:`Write each choice with ${L} as the bottom number and add the tops. A whole is ${L}/${L}.`,steps},wrongs.map(text));
  }},
 {id:'p3-fraction-shares-table',family:'fractions:F014',from:[88643],title:'Add or subtract shares given in a table',objective:'Add the fractions of selected groups, or take a group away from one whole.',skillIds:[FRAC5],
  make:m=>{
   const v=m.variant(3),d=m.r.pick([8,10,12]),k=4;
   const parts=m.until(()=>{const p:number[]=[];let rest=d;for(let i=0;i<k-1;i++){const x=m.r.int(1,rest-(k-1-i));p.push(x);rest-=x;}p.push(rest);return p;},p=>new Set(p).size>=3);
   const sets=m.r.pick([['football','swimming','badminton','running'],['red','blue','green','yellow'],['apples','bananas','grapes','oranges'],['cats','dogs','fish','rabbits']]);
   const kind=sets[0]==='football'?'sport':sets[0]==='red'?'colour':sets[0]==='apples'?'fruit':'pet';
   const [i,j]=m.r.shuffle([0,1,2,3]).slice(0,2),cap=(w:string)=>w[0].toUpperCase()+w.slice(1);
   const pic=table(`Favourite ${kind} of the pupils in a class`,['Favourite '+kind,'Fraction of the class'],sets.map((n,x)=>[cap(n),`${parts[x]}/${d}`]));
   const ctx=[`Each pupil in a class chose one favourite ${kind}. The table shows the fraction of the class that chose each one.`];
   const names=sets,pa=parts;
   if(v===0)return m.ask({ask:`What fraction of the class chose ${names[i]} or ${names[j]}? Give your answer in its simplest form.`,answer:fraction(pa[i]+pa[j],d),extra:simple,context:ctx,picture:pic,
    clue:'The fractions have the same bottom number, so add the tops.',start:`Find the fractions for ${names[i]} and ${names[j]} in the table.`,
    steps:[['Read the two fractions from the table.',`${pa[i]}/${d} and ${pa[j]}/${d}`],['Add them.',`${pa[i]}/${d} + ${pa[j]}/${d} = ${eq(pa[i]+pa[j],d)}`]],
    slips:[s(fraction(d-pa[i]-pa[j],d),'the other two groups were added','That is the fraction that chose the other two. Add the two groups asked about.'),s(fraction(pa[i]+pa[j],2*d),'the bottom numbers were added','Keep the bottom number the same and add the tops.')]});
   if(v===1)return m.ask({ask:`What fraction of the class did not choose ${names[i]}? Give your answer in its simplest form.`,answer:fraction(d-pa[i],d),extra:simple,context:ctx,picture:pic,
    clue:'The whole class is 1, or the bottom number over itself. Take away the group that is not wanted.',start:`Write 1 as ${d}/${d}.`,
    steps:[['Write the whole class as a fraction.',`1 = ${d}/${d}`],[`Take away the fraction that chose ${names[i]}.`,`${d}/${d} − ${pa[i]}/${d} = ${eq(d-pa[i],d)}`]],
    slips:[s(fraction(pa[i],d),'the fraction for the group itself was given','That is the fraction that did choose it. Take it away from 1.'),s(fraction(d-pa[i],d*2),'the bottom number was changed','Keep the bottom number the same when taking away.')]});
   const rest=[0,1,2,3].filter(x=>x!==i&&x!==j);
   return m.ask({ask:`What fraction of the class chose neither ${names[i]} nor ${names[j]}? Give your answer in its simplest form.`,answer:fraction(d-pa[i]-pa[j],d),extra:simple,context:ctx,picture:pic,
    clue:'Either add the other two groups, or take the two named groups away from 1.',start:`Add the fractions for ${names[i]} and ${names[j]}, then take the total away from ${d}/${d}.`,
    steps:[['Add the two named groups.',`${pa[i]}/${d} + ${pa[j]}/${d} = ${pa[i]+pa[j]}/${d}`],['Take the total away from the whole class.',`${d}/${d} − ${pa[i]+pa[j]}/${d} = ${eq(d-pa[i]-pa[j],d)}`]],
    slips:[s(fraction(pa[i]+pa[j],d),'the two named groups were added','That is the fraction that chose them. Take it away from 1.'),s(fraction(pa[rest[0]],d),'only one of the other groups was given','Add both of the other groups.')]});
  }},
];
export default define(3,PATTERNS);
