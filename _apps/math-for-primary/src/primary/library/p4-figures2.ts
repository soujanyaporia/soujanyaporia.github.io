import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES} from '../core/kit';

const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const LETTERS='ABCDEFGH';
const seqText=(t:(number|null)[])=>t.map(x=>x===null?'?':String(x)).join(', ');
const ordinal=(i:number)=>['1st','2nd','3rd','4th','5th','6th','7th','8th'][i];

/** Number tables, sequences, lines and squares in figures. */
const PATTERNS:Pattern[]=[
 {id:'p4-f2-grid-position',family:'read:p4-020',from:[23178,83368],title:'Which column or row a number is in',objective:'Work out how many numbers fill one row, then use division and the direction of the row to place a later number.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(3),s=v===2?2:1,zig=v===1||(v===2&&m.r.int(0,1)===1),k=m.r.int(4,6),askRow=m.r.int(0,2)===0;
   const r=m.r.int(5,12),c=m.r.int(0,k-1),even=r%2===0,fillPos=zig&&even?k-1-c:c,p=(r-1)*k+fillPos+1,N=s*p;
   const cell=(row:number,col:number)=>{const f=zig&&row%2===0?k-1-col:col;return String(s*((row-1)*k+f+1));};
   const rows=range(3).map(i=>[`Row ${i+1}`,...range(k).map(j=>cell(i+1,j))]);
   const pic=table(`The first 3 rows of a table with ${k} columns`,['',...range(k).map(j=>`Column ${LETTERS[j]}`)],rows);
   const context=[`A table has ${k} columns, ${LETTERS[0]} to ${LETTERS[k-1]}. It is filled with numbers in a pattern. The first 3 rows are shown.`];
   const q=Math.floor(p/k),rem=p%k,pos=rem||k;
   const first:[string,string][]=s===2?[[`The table shows the even numbers in order. Find the place of ${N} among them.`,`${N} ÷ 2 = ${p}`]]:[];
   const rowStep:[string,string]=[`Each row has ${k} numbers. Divide ${p} by ${k} to find the row.`,`${p} ÷ ${k} = ${q}${rem?` remainder ${rem}, so Row ${r}`:`, so Row ${r}`}`];
   if(askRow)return m.ask({ask:`In which row will the number ${N} be?`,answer:r,context,picture:pic,
    clue:'Find how many numbers are in one row. Then see how many full rows come before the number.',start:`Each row holds ${k} numbers.`,
    steps:[...first,rowStep,[`So ${N} is in Row ${r}.`]],slips:[{value:r-1,slip:'the remainder was ignored',say:'If there is a remainder, the number is in the next row. Add 1 to the answer of the division.'},{value:r+1,slip:'one row too many was counted',say:'Divide, and add 1 only if there is a remainder.'}]});
   const dir=zig&&even?`Row ${r} goes from right to left, so count ${pos} from the right.`:`Row ${r} goes from left to right, so count ${pos} from the left.`;
   const col=zig&&even?k-1-c:c;
   const colName=(j:number)=>`Column ${LETTERS[j]}`;
   const wrong=range(k).filter(j=>j!==c).sort((a,b)=>Number(b===k-1-c)-Number(a===k-1-c)).map(colName);
   return m.choose({ask:`In which column will the number ${N} be?`,answer:colName(c),context,picture:pic,
    clue:'Find the row first. Then find the place of the number in that row. Look at which way that row runs.',start:`Each row holds ${k} numbers. Look at the way Row 1 and Row 2 run.`,
    steps:[...first,rowStep,[`The number is number ${pos} in Row ${r}.`],[dir,colName(c)]],
    slips:zig?[{value:colName(k-1-col),slip:'the direction of the row was ignored',say:`Look at the first rows again. Even-numbered rows run the other way.`}]:[{value:colName((pos)%k),slip:'one column was missed',say:'Count the numbers from the start of the row, so that the first number of a row is in Column A.'}]},wrong);
  }},
 {id:'p4-f2-alternating-steps',family:'read:p4-031',from:[21218,14647],title:'Sequences with two steps that take turns',objective:'Find two steps that alternate, or two separate lines of numbers mixed together, and use them to fill gaps.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(3);
   let t:number[];let alt=true,d:[number,number]=[0,0],pa=0,qb=0;
   if(v===1){
    alt=false;
    [pa,qb]=m.until(()=>[m.r.pick([-50,-25,-20,-15,-12,-10,-9,-8,-7,-6,-5,5,6,7,8,9,10,12,15,20,25,50]),m.r.pick([-50,-25,-20,-15,-12,-10,-9,-8,-7,-6,-5,5,6,7,8,9,10,12,15,20,25,50])] as [number,number],x=>x[0]!==x[1]);
    const a0=m.r.int(200,900),b0=m.until(()=>m.r.int(200,900),x=>Math.abs(x-a0)>40);
    t=range(8).map(i=>i%2===0?a0+(i/2)*pa:b0+((i-1)/2)*qb);
   }else{
    const [up,down]=m.r.pick<[number,number]>([[100,10],[1000,10],[20,5],[50,10],[200,50],[1000,100],[500,20],[30,10],[300,20],[60,5]]),startsDown=m.r.int(0,1)===1,t0=m.r.int(2000,9000);
    d=startsDown?[-down,up]:[up,-down];
    t=[t0];for(let i=1;i<8;i++)t.push(t[i-1]+d[(i-1)%2]);
   }
   const hide=v===2?m.r.pick([[1,4],[2,5],[3,6],[2,7],[1,6],[4,7]]):[m.r.int(2,6)];
   const shown=t.map((x,i)=>hide.includes(i)?null:x),ans=hide.reduce((s,i)=>s+t[i],0);
   const context=['Look at the number pattern.',seqText(shown)];
   const prompt=v===2?'Find the sum of the two missing numbers.':'What is the missing number?';
   const i0=hide[0];
   if(alt){
    const step=(par:number)=>{const i=range(7).find(i=>i%2===par&&shown[i]!==null&&shown[i+1]!==null)!;return {i,dd:t[i+1]-t[i]};};
    const e=step(0),o=step(1);
    const word=(x:number)=>x>0?`+ ${x}`:`− ${-x}`;
    const fillSteps=hide.map(i=>{const dd=d[(i-1)%2];return [`Find the number in place ${i+1}.`,`${t[i-1]} ${word(dd)} = ${t[i]}`] as [string,string]});
    // a gap right after another gap would need a different method; the draws above keep gaps apart
    return m.ask({ask:prompt,answer:ans,context,
     clue:'Compare neighbouring numbers. Two different steps take turns, one after the other.',start:`Compare ${t[e.i]} with ${t[e.i+1]}, then ${t[o.i]} with ${t[o.i+1]}.`,
     steps:[['Find the two steps that take turns.',`${t[e.i]} → ${t[e.i+1]}: ${word(e.dd)}; ${t[o.i]} → ${t[o.i+1]}: ${word(o.dd)}`],...fillSteps,...(v===2?[[`Add the two missing numbers.`,hide.map(i=>t[i]).join(' + ')+` = ${ans}`] as [string,string]]:[])],
     slips:[{value:v===2?ans-t[i0]+t[i0-1]+d[i0%2]:t[i0-1]+d[i0%2],slip:'the same step was used twice in a row',say:'The steps take turns. Check which step comes next.'}]});
   }
   const par=i0%2,line=range(4).map(j=>t[par+2*j]),known=line.map((_,j)=>shown[par+2*j]),gapJ=(i0-par)/2,pairJ=range(3).find(j=>known[j]!==null&&known[j+1]!==null)!,stepL=line[pairJ+1]-line[pairJ];
   const names=(p:number)=>[0,1,2,3].map(j=>ordinal(p+2*j)).join(', ');
   return m.ask({ask:prompt,answer:ans,context,
    clue:'Two number patterns are mixed together. Take every other number to see each pattern.',start:`Look at the ${names(par)} numbers on their own.`,
    steps:[['Pick out every other number to get two separate patterns.',`${names(0)} numbers and ${names(1)} numbers`],[`Find the step in the pattern with the gap.`,`${line[pairJ+1]} − ${line[pairJ]} = ${stepL}`],[`Use the step to fill the gap.`,gapJ>0?`${line[gapJ-1]} ${stepL>=0?'+':'−'} ${Math.abs(stepL)} = ${line[gapJ]}`:`${line[1]} ${stepL>=0?'−':'+'} ${Math.abs(stepL)} = ${line[0]}`]],
    slips:[{value:t[i0-1]+stepL,slip:'the step was added to the number just before',say:'The number just before belongs to the other pattern. Use the number two places before.'}]});
  }},
 {id:'p4-f2-horizontal-vertical',family:'read:p4-045',from:[89979,98480],title:'Horizontal and vertical lines',objective:'Tell horizontal lines, which run across the page, from vertical lines, which run up and down, and from slanted lines.',skillIds:['P3.S.LINES.01','P4.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const W=10,H=7,h=m.r.int(0,3),vv=m.r.int(0,3),sl=m.r.int(1,2);
    const xs=m.until(()=>m.r.shuffle(range(W-1).map(i=>i+1)).slice(0,vv).sort((a,b)=>a-b),a=>a.every((x,i)=>i===0||x-a[i-1]>=2)),ys=m.until(()=>m.r.shuffle(range(H-1).map(i=>i+1)).slice(0,h).sort((a,b)=>a-b),a=>a.every((x,i)=>i===0||x-a[i-1]>=2));
    const slants=m.until(()=>range(sl).map(()=>[m.r.int(1,W-1),m.r.int(1,W-1)]),a=>a.every(([p,q])=>Math.abs(p-q)>=3)&&(sl<2||a[0][0]!==a[1][0]));
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H),fill:'none'},...ys.map(y=>({k:'line' as const,p:[[0,y],[W,y]] as Pt[]})),...xs.map(x=>({k:'line' as const,p:[[x,0],[x,H]] as Pt[]})),...slants.map(([p,q])=>({k:'line' as const,p:[[p,0],[q,H]] as Pt[]}))];
    return m.pair({ask:'(a) How many horizontal lines are there? (b) How many vertical lines are there?',context:['Count the straight lines in the figure. The four sides of the big rectangle are lines too. Slanted lines are neither horizontal nor vertical.'],
     picture:figure(`A rectangle with straight lines drawn across it. Some run across the page, some up and down, and ${sl===1?'one is':'some are'} slanted.`,items),
     clue:'A horizontal line runs across the page, like the horizon. A vertical line runs straight up and down.',start:'Count the lines that run across the page first. Then count the lines that run up and down.',
     steps:[['Horizontal lines: the top and bottom sides, and the lines drawn across.',`2 + ${h} = ${2+h}`],['Vertical lines: the left and right sides, and the lines drawn up and down.',`2 + ${vv} = ${2+vv}`],['The slanted lines are not counted.']]},[2+h,2+vv],['(a) Horizontal lines','(b) Vertical lines']);
   }
   const wantH=v===1,names=m.r.pick([['AB','CD','EF','GH'],['PQ','RS','TU','WX'],['KL','MN','OP','QR']]),cells=m.r.shuffle([0,1,2,3]);
   const slant=()=>{const dx=m.r.pick([-4,-3,-2,2,3,4]),dy=m.r.pick([-4,-3,-2,2,3,4]);return [dx,dy] as Pt;};
   const vecs:Pt[]=m.until(()=>[[m.r.int(3,4),0] as Pt,[0,m.r.int(3,4)] as Pt,slant(),slant()],a=>[a[2],a[3]].every(s=>Math.abs(s[0]/s[1])<=2&&Math.abs(s[1]/s[0])<=2)&&(a[2][0]!==a[3][0]||a[2][1]!==a[3][1]));
   const order=m.r.shuffle([0,1,2,3]),items:FigureItem[]=[];
   order.forEach((vi,slot)=>{
    const vec=vecs[vi],ox=(cells[slot]%2)*7,oy=Math.floor(cells[slot]/2)*7;
    const a:Pt=[ox+(vec[0]<0?4.5:1.5),oy+(vec[1]<0?4.5:1.5)],b:Pt=[a[0]+vec[0],a[1]+vec[1]],pair=names[slot];
    const flip=vi<2&&m.r.int(0,1)===1,p0=flip?b:a,p1=flip?a:b;
    items.push({k:'line',p:[a,b]},{k:'text',at:p0,t:pair[0],dx:vec[0]===0?-10:-8*Math.sign(vec[0])*(flip?-1:1),dy:vec[1]===0?-10:8*Math.sign(vec[1])*(flip?-1:1)*-1},{k:'text',at:p1,t:pair[1],dx:vec[0]===0?10:8*Math.sign(vec[0])*(flip?-1:1),dy:vec[1]===0?10:-8*Math.sign(vec[1])*(flip?-1:1)*-1});
   });
   const answer=names[order.indexOf(wantH?0:1)],others=names.filter(n=>n!==answer);
   return m.choose({ask:`Which line is ${wantH?'horizontal':'vertical'}?`,answer,context:['Four straight lines are drawn. Two of them are slanted.'],picture:figure(`Four straight lines named ${names.join(', ')}. One is horizontal, one is vertical and two are slanted.`,items),
    clue:wantH?'A horizontal line runs straight across the page, level like the horizon.':'A vertical line runs straight up and down, like a flagpole.',start:'Look at each line. Which way does it run? Slanted lines lean to one side.',
    steps:[[`Check each line: is it ${wantH?'level':'straight up and down'}, or does it lean?`],[`Only one line is ${wantH?'horizontal':'vertical'}.`,`Line ${answer}`]],
    slips:[{value:others[0],slip:'a slanted line was chosen',say:'That line leans. A slanted line is neither horizontal nor vertical.'},{value:names[order.indexOf(wantH?1:0)],slip:'horizontal and vertical were mixed up',say:`That line is ${wantH?'vertical':'horizontal'}. Think about which way it runs.`}]},others);
  }},
 {id:'p4-f2-count-squares',family:'read:p4-067',from:[91248],title:'Count the squares of every size',objective:'Count squares in a grid by size, small ones first and then bigger ones, and add them.',skillIds:['P4.S.SHAPE.01'],
  make:m=>{
   const v=m.variant(3),n=v===2?m.r.int(3,5):m.r.int(2,v===0?6:5),cols=v===0?n:m.until(()=>m.r.int(3,7),x=>x!==n);
   const items:FigureItem[]=[...range(n+1).map(i=>({k:'line' as const,p:[[0,i],[cols,i]] as Pt[]})),...range(cols+1).map(j=>({k:'line' as const,p:[[j,0],[j,n]] as Pt[]}))];
   const sizes=range(Math.min(n,cols)).map(i=>i+1),each=sizes.map(k=>(n-k+1)*(cols-k+1)),total=each.reduce((a,b)=>a+b,0),small=n*cols;
   const biggest=each[each.length-1],bigOnly=v===2;
   const steps:[string,string][]=sizes.map((k,i)=>[k===1?'Count the small squares.':`Count the ${k} by ${k} squares.`,`${n-k+1} × ${cols-k+1} = ${each[i]}`]);
   steps.push(bigOnly?[`Add the squares that are not small ones.`,`${each.slice(1).join(' + ')} = ${total-small}`]:[`Add them all.`,`${each.join(' + ')} = ${total}`]);
   return m.ask({ask:bigOnly?'How many squares are there that are not small squares?':'How many squares of every size can you find in the figure?',answer:bigOnly?total-small:total,
    context:[bigOnly?`The figure is made of ${n} rows and ${cols} columns of small squares. Count the squares made of 2 by 2 small squares, 3 by 3 small squares and so on. Do not count the small squares.`:`The figure is made of ${n} rows and ${cols} columns of small squares. Count the small squares, and also every bigger square made of small squares.`],
    picture:figure(`A grid of small squares with ${n} rows and ${cols} columns.`,items),
    clue:'Count in order of size: first the small squares, then the squares that are 2 by 2, then 3 by 3, and so on.',start:`First count the small squares: ${n} rows of ${cols}.`,
    steps:bigOnly?steps.slice(1):steps,
    slips:[{value:bigOnly?total-small-biggest:small,slip:bigOnly?'the biggest squares were left out':'only the small squares were counted',say:bigOnly?'Count every size from 2 by 2 up to the biggest.':'There are also bigger squares made of several small squares.'},...(!bigOnly&&sizes.length>1?[{value:total-biggest,slip:'the biggest squares were left out',say:'Count every size, up to the biggest one.'}]:[])]});
  }},
 {id:'p4-f2-growing-multiplier',family:'read:p4-073',from:[106454,104930],title:'Multiplying by one more each time',objective:'Notice that each number is made by multiplying by a number one bigger than the last multiplier, and use this to fill a gap or go on.',skillIds:['P4.S.WN.05','P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),s=m.r.int(2,4),last=v===2?5:4,[t0]=[m.until(()=>m.r.int(2,25),x=>{let t=x;for(let i=1;i<=last;i++)t*=s+i-1;return t<=99999;})];
   const t=[t0];for(let i=1;i<=5;i++)t.push(t[i-1]*(s+i-1));
   const mult=(i:number)=>s+i-1;
   if(v===2){
    const shown=t.slice(0,5);
    return m.ask({ask:'What is the next number?',answer:t[5],context:['Look at the number pattern.',`${seqText(shown)}, ?`],
     clue:'Divide each number by the one before it. Look at how the answers change.',start:`${t[1]} ÷ ${t[0]} = ${mult(1)} and ${t[2]} ÷ ${t[1]} = ${mult(2)}.`,
     steps:[['Find the multiplier at each step.',`${t[1]} ÷ ${t[0]} = ${mult(1)}; ${t[2]} ÷ ${t[1]} = ${mult(2)}; ${t[3]} ÷ ${t[2]} = ${mult(3)}; ${t[4]} ÷ ${t[3]} = ${mult(4)}`],['The multipliers go up by 1 each time, so the next one is one more than the last.',`${mult(4)} + 1 = ${mult(5)}`],['Multiply the last number by it.',`${t[4]} × ${mult(5)} = ${t[5]}`]],
     slips:[{value:t[4]*mult(4),slip:'the last multiplier was used again',say:'The multiplier goes up by 1 each time. Use the next one.'}]});
   }
   const h=v===0?m.r.int(1,3):0,shown:(number|null)[]=t.slice(0,5).map((x,i)=>i===h?null:x);
   const pair=range(4).filter(i=>shown[i]!==null&&shown[i+1]!==null).slice(0,2),pairText=pair.map(i=>`${t[i+1]} ÷ ${t[i]} = ${mult(i+1)}`).join('; ');
   if(h===0)return m.ask({ask:'What is the first number?',answer:t[0],context:['Look at the number pattern.',seqText(shown)],
    clue:'Divide each number by the one before it. The answers go up by 1 each time, so you can work backwards.',start:`First work out ${t[2]} ÷ ${t[1]}.`,
    steps:[['Find the multipliers between the numbers you can see.',`${t[2]} ÷ ${t[1]} = ${mult(2)}; ${t[3]} ÷ ${t[2]} = ${mult(3)}`],['The multipliers go up by 1 each time, so the first step used one less.',`${mult(2)} − 1 = ${mult(1)}`],['Divide the second number by it.',`${t[1]} ÷ ${mult(1)} = ${t[0]}`]],
    slips:t[1]%(mult(1)+1)===0?[{value:t[1]/(mult(1)+1),slip:'the wrong multiplier was used',say:'The first multiplier is one less than the next one that you worked out.'}]:[]});
   return m.ask({ask:'What is the missing number?',answer:t[h],context:['Look at the number pattern.',seqText(shown)],
    clue:'Divide each number by the one before it. The multipliers go up by 1 each time.',start:`First work out ${t[pair[0]+1]} ÷ ${t[pair[0]]}.`,
    steps:[['Find the multipliers between the numbers next to each other that you can see.',pairText],[`The multipliers go up by 1 each time, so the multiplier for the gap is ${mult(h)}.`],['Multiply the number before the gap by it.',`${t[h-1]} × ${mult(h)} = ${t[h]}`]],
    slips:[{value:t[h-1]*(mult(h)-1),slip:'the multiplier was one too small',say:'The multiplier goes up by 1 each time. Check which multiplier belongs to this gap.'},{value:t[h-1]*(mult(h)+1),slip:'the multiplier was one too big',say:'The multiplier goes up by 1 each time. Check which multiplier belongs to this gap.'}]});
  }},
 {id:'p4-f2-cut-square-rectangle',family:'read:p4-097',from:[54865],title:'One cut makes a square and a rectangle',objective:'Use the width of a rectangle to find where one straight cut makes a square and a smaller rectangle.',skillIds:['P4.S.SHAPE.01','P4.S.SHAPE.02'],
  make:m=>{
   const v=m.variant(2),W=m.r.int(4,7),L=m.until(()=>m.r.int(W+3,2*W+3),x=>x!==2*W);
   const base:FigureItem[]=[{k:'poly',p:rect(0,0,L,W),fill:'a'},{k:'side',a:[0,0],b:[L,0],t:`${L} cm`,flip:true},{k:'side',a:[L,0],b:[L,W],t:`${W} cm`,flip:true}];
   if(v===0){
    const left=m.r.int(0,1)===0,good=left?W:L-W;
    const pos=m.until(()=>{const ok=range(L-1).map(i=>i+1).filter(x=>x!==W&&x!==L-W);return [good,...m.r.shuffle(ok).slice(0,2)].sort((a,b)=>a-b);},a=>a.every((x,i)=>i===0||x-a[i-1]>=2));
    const items:FigureItem[]=[...base,...pos.flatMap((x,i)=>[{k:'line' as const,p:[[x,0],[x,W]] as Pt[],dash:true},{k:'text' as const,at:[x,W] as Pt,t:LETTERS[i],dy:-12}])];
    const answer=`Line ${LETTERS[pos.indexOf(good)]}`,wrong=pos.filter(x=>x!==good).map(x=>`Line ${LETTERS[pos.indexOf(x)]}`);
    return m.choose({ask:'Which line cuts the rectangle into a square and a smaller rectangle?',answer,context:[`The rectangle is ${L} cm long and ${W} cm wide. Three cuts, A, B and C, are shown as dashed lines.`],
     picture:figure(`A rectangle ${L} cm long and ${W} cm wide with three dashed cuts A, B and C across it.`,items),
     clue:'A square has equal sides. The cut must make a piece as long as the rectangle is wide.',start:`The rectangle is ${W} cm wide, so one piece must be ${W} cm long.`,
     steps:[[`A square piece must be ${W} cm long, as wide as the rectangle. Measure ${W} cm from one end.`],[`The cut ${W} cm from ${left?'the left':'the right'} end is ${answer}.`,`${W} cm and ${L-W} cm`]],
     slips:[{value:wrong[0],slip:'a cut was chosen that does not make a square',say:`Work out how long each piece is. A square piece must be ${W} cm long.`}]},wrong);
   }
   return m.pair({ask:'(a) How far from the left end must the cut be? (b) What is the length of the smaller rectangle?',context:[`The rectangle is ${L} cm long and ${W} cm wide. One straight cut, across the width, makes a square at the left end and a smaller rectangle.`],
    picture:figure(`A rectangle ${L} cm long and ${W} cm wide.`,base),
    clue:'A square has equal sides. The square piece is as long as the rectangle is wide.',start:`The rectangle is ${W} cm wide.`,
    steps:[[`The square piece is as long as the rectangle is wide.`,`(a) ${W} cm`],['Take the square away from the whole length.',`(b) ${L} − ${W} = ${L-W} cm`]]},[W,L-W],['(a) Distance from the left end (cm)','(b) Length of the smaller rectangle (cm)']);
  }},
 {id:'p4-f2-triangles-from-paper',family:'read:p4-098',from:[113668],title:'Triangles cut from a rectangle of paper',objective:'Fit whole squares or rectangles in a sheet by rounding down along each side, then cut each in two to count triangles.',skillIds:['P4.S.SHAPE.01','P4.S.AREA.01'],
  make:m=>{
   const v=m.variant(2),names=m.r.pick(NAMES);
   if(v===0){
    const p=m.r.pick([2,3,4,5,6]),a=m.until(()=>m.r.int(3*p,9*p+p-1),x=>x%p!==0),b=m.until(()=>m.r.int(2*p,6*p+p-1),x=>x!==a&&x%p!==0),across=Math.floor(a/p),down=Math.floor(b/p),total=2*across*down;
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,a,b),fill:'none'},{k:'poly',p:[[0,0],[p,0],[p,p]],fill:'c'},{k:'poly',p:[[0,0],[p,p],[0,p]],fill:'d'},{k:'side',a:[0,0],b:[a,0],t:`${a} cm`,flip:true},{k:'side',a:[a,0],b:[a,b],t:`${b} cm`,flip:true},{k:'side',a:[0,p],b:[0,0],t:`${p} cm`,flip:true}];
    return m.ask({ask:'How many triangles are cut out?',answer:total,context:[`${names} has a sheet of paper ${a} cm long and ${b} cm wide. ${names} marks out as many squares of side ${p} cm as possible, with their sides along the edges of the sheet. Then ${names} cuts each square along a diagonal into 2 triangles.`],
     picture:figure(`A rectangle ${a} cm long and ${b} cm wide. A square of side ${p} cm in one corner is cut along its diagonal into two triangles.`,items),
     clue:'Find how many squares fit along each side. Part of a square left over cannot be used, so round down.',start:`Divide ${a} and ${b} by ${p} and ignore what is left over.`,
     steps:[[`Squares along the length. Ignore what is left over.`,`${a} ÷ ${p} = ${across} remainder ${a%p}`],[`Squares along the width. Ignore what is left over.`,`${b} ÷ ${p} = ${down} remainder ${b%p}`],['Multiply to find the squares, then double for the triangles.',`${across} × ${down} × 2 = ${total}`]],
     slips:[{value:across*down,slip:'the number of squares was given',say:'That is the number of squares. Each square makes 2 triangles.'},{value:2*Math.ceil(a/p)*Math.ceil(b/p),slip:'part pieces were counted as whole',say:'A piece that is too small cannot be cut, so round down.'}]});
   }
   const p=m.r.pick([3,4,5,6,8]),q=m.until(()=>m.r.pick([2,3,4,5]),x=>x!==p&&x<p),a=m.until(()=>m.r.int(3*p,8*p+p-1),x=>x%p!==0),b=m.until(()=>m.r.int(3*q,8*q+q-1),x=>x%q!==0&&x<a),across=Math.floor(a/p),down=Math.floor(b/q),total=2*across*down;
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,a,b),fill:'none'},{k:'poly',p:[[0,0],[p,0],[p,q]],fill:'c'},{k:'poly',p:[[0,0],[p,q],[0,q]],fill:'d'},{k:'side',a:[0,0],b:[a,0],t:`${a} cm`,flip:true},{k:'side',a:[a,0],b:[a,b],t:`${b} cm`,flip:true}];
   return m.ask({ask:'How many triangles are cut out?',answer:total,context:[`${names} has a sheet of paper ${a} cm long and ${b} cm wide. ${names} marks out as many rectangles as possible, each ${p} cm long and ${q} cm wide, with the ${p} cm side along the length of the sheet. Then ${names} cuts each rectangle along a diagonal into 2 triangles.`],
    picture:figure(`A rectangle ${a} cm long and ${b} cm wide. A rectangle piece ${p} cm long and ${q} cm wide in one corner is cut along its diagonal into two triangles.`,items),
    clue:'Find how many pieces fit along the length and along the width. Part of a piece left over cannot be used.',start:`Divide ${a} by ${p} for the length and ${b} by ${q} for the width.`,
    steps:[[`Pieces along the length. Ignore what is left over.`,`${a} ÷ ${p} = ${across} remainder ${a%p}`],[`Pieces along the width. Ignore what is left over.`,`${b} ÷ ${q} = ${down} remainder ${b%q}`],['Multiply to find the rectangles, then double for the triangles.',`${across} × ${down} × 2 = ${total}`]],
    slips:[{value:across*down,slip:'the number of rectangles was given',say:'That is the number of rectangles. Each one makes 2 triangles.'},{value:2*Math.floor(a*b/(p*q)),slip:'the areas were divided',say:'Left-over strips cannot be used. Count how many fit along each side instead.'}]});
  }},
 {id:'p4-f2-wrong-output-row',family:'read:p4-110',from:[52978],title:'Which output breaks the rule',objective:'Apply a two-step rule to each input and find the row whose output does not match.',skillIds:['P4.S.MD.02'],
  make:m=>{
   const v=m.variant(3),b=m.r.int(3,9),a=m.r.int(2,9),c=m.r.int(2,9);
   const names=m.r.shuffle(NAMES).slice(0,4),inputs=m.until(()=>range(4).map(()=>m.r.int(12,60)),x=>new Set(x).size===4);
   const rule=(x:number)=>v===0?(x+a)*b:v===1?x*b-c:(x-a)*b;
   const text=v===0?[`Add ${a} to the input number.`,`Multiply the sum by ${b} to get the output number.`]:v===1?[`Multiply the input number by ${b}.`,`Subtract ${c} from the product to get the output number.`]:[`Subtract ${a} from the input number.`,`Multiply the difference by ${b} to get the output number.`];
   const bad=m.r.int(0,3),good=inputs.map(rule),slipValue=v===0?inputs[bad]+a*b:v===1?inputs[bad]*b+c:inputs[bad]-a*b,delta=m.r.pick([-b,b,-10,10,-1,1,b*2]);
   const out=good.map((o,i)=>i===bad?(slipValue>0&&slipValue!==o&&m.r.int(0,1)===0?slipValue:o+delta):o);
   const rows=names.map((n,i)=>[n,inputs[i],out[i]]);
   const answer=names[bad],others=names.filter(n=>n!==answer);
   return m.choose({ask:'Which student gave the wrong output number?',answer,context:['In an input-output game, each student picks an input number and uses a rule to find the output number.',`The rule has two steps. Step 1: ${text[0]} Step 2: ${text[1]}`],
    picture:table('Inputs and outputs',['Student','Input','Output'],rows),
    clue:'Use the rule on each input. The wrong student is the one whose output does not match.',start:`Try the first input, ${inputs[0]}, with both steps.`,
    steps:[['Do both steps for each input.',inputs.map((x,i)=>v===0?`(${x} + ${a}) × ${b} = ${good[i]}`:v===1?`${x} × ${b} − ${c} = ${good[i]}`:`(${x} − ${a}) × ${b} = ${good[i]}`).join('; ')],[`Compare with the table. Only ${answer}'s output is different.`,`${answer}: ${inputs[bad]} gives ${good[bad]}, not ${out[bad]}`]],
    slips:others.slice(0,2).map(n=>({value:n,slip:'a student with a correct output was chosen',say:`Work out ${n}'s output with both steps. It matches the table.`}))},others);
  }},
 {id:'p4-f2-square-number-jumps',family:'read:p4-111',from:[99848],title:'Jumps that are square numbers',objective:'Notice that the differences between numbers are consecutive square numbers and use the next one to find a missing number.',skillIds:['P4.S.WN.05'],
  make:m=>{
   const v=m.variant(2),k=m.r.pick([1,1,2,3]),t0=m.r.int(100,9000),d=range(6).map(i=>(k+i)*(k+i)),t=[t0];d.forEach(x=>t.push(t[t.length-1]+x));
   const h=v===0?m.r.int(2,5):6,shown:(number|null)[]=t.map((x,i)=>i===h?null:x),next=v===1;
   const ctx=next?`${seqText(t.slice(0,6))}, ?`:seqText(shown);
   const pairs=range(6).filter(i=>(next?i<5:shown[i]!==null&&shown[i+1]!==null)).slice(0,3);
   const gapDiff=d[h-1];
   return m.ask({ask:next?'What is the next number?':'What is the missing number?',answer:t[h],context:['Look at the number pattern.',ctx],
    clue:'Find how much each number goes up by. Look at the amounts and think about square numbers.',start:`${t[pairs[0]+1]} − ${t[pairs[0]]} = ${d[pairs[0]]}.`,
    steps:[['Find how much it goes up at each step you can see.',pairs.map(i=>`${t[i+1]} − ${t[i]} = ${d[i]}`).join('; ')],['These are square numbers in order.',d.slice(0,Math.max(...pairs)+1).map((x,i)=>`${k+i} × ${k+i} = ${x}`).slice(-2).join('; ')],[`The step to the ${next?'next number':'missing number'} is the next square number.`,`${k+h-1} × ${k+h-1} = ${gapDiff}`],['Add it to the number before.',`${t[h-1]} + ${gapDiff} = ${t[h]}`]],
    slips:[{value:t[h-1]+d[h-2],slip:'the last step was repeated',say:'The step changes each time. It is the next square number.'}]});
  }},
];
export default define(4,PATTERNS);
