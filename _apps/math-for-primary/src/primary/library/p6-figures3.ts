import {define,type Maker,type Pattern} from './define';
import {figure,type FigureItem,type Pt} from './figure';
import {num} from '../core/kit';

/**
 * Almost every type in this brief was already built in p6-figures1 and p6-figures2.
 * The one gap is a growing figure made of rows of triangles, with shaded and unshaded counts.
 */
interface Rule {up:(n:number)=>number;down:(n:number)=>number;tell:string;upText:string;downText:string;totalText:string;first:number;shape:string}
const RULES:Rule[]=[
 {up:n=>n,down:n=>n-1,first:1,tell:'Each row starts and ends with a shaded triangle.',upText:'n',downText:'n − 1',totalText:'2 × n − 1',shape:'Row 1 has 1 triangle and each row has 2 more triangles than the row above'},
 {up:n=>n+1,down:n=>n,first:3,tell:'Each row starts and ends with a shaded triangle.',upText:'n + 1',downText:'n',totalText:'2 × n + 1',shape:'Row 1 has 3 triangles and each row has 2 more triangles than the row above'},
];
/** Rows 1 to 4, drawn from the top. Shaded triangles point up and unshaded ones point down. */
function rows(r:Rule){
 const items:FigureItem[]=[];
 for(let row=1;row<=4;row++){
  const count=r.up(row)+r.down(row),start=-(r.up(row))/2,top=-(row-1),bottom=-row;
  for(let k=0;k<count;k++){
   const x=start+k/2,up=k%2===0;
   const p:Pt[]=up?[[x,bottom],[x+1,bottom],[x+.5,top]]:[[x,top],[x+1,top],[x+.5,bottom]];
   items.push({k:'poly',p,fill:up?'shade':'paper'});
  }
  items.push({k:'text',at:[start,(top+bottom)/2],t:`Row ${row}`,dx:-30});
 }
 return figure(`The first four rows of a figure made of identical triangles, drawn from the top. Shaded triangles point up and unshaded triangles point down. ${[1,2,3,4].map(n=>`Row ${n} has ${r.up(n)} shaded and ${r.down(n)} unshaded triangles`).join('. ')}.`,items);
}
function triangleRows(m:Maker){
 const v=m.variant(5),r=m.r.pick(RULES),pic=rows(r),
  context=['The figure is made of rows of identical triangles. The pattern continues in the same way.'],
  clue='Look at how the shaded and unshaded triangles change from one row to the next.',
  start=`Count the triangles in Rows 1, 2 and 3. Shaded: ${[1,2,3].map(r.up).join(', ')}. Unshaded: ${[1,2,3].map(r.down).join(', ')}.`,
  rule:[string,string]=['Find the rule for each kind of triangle.',`Row n: shaded = ${r.upText}, unshaded = ${r.downText}, total = ${r.totalText}`];
 if(v===0){
  const n=m.r.int(20,70);
  return m.pair({ask:`(a) How many shaded triangles are in Row ${n}? (b) How many unshaded triangles are in Row ${n}?`,context,picture:pic,clue,start,
   steps:[rule,[`(a) Shaded triangles in Row ${n}:`,r.upText==='n'?`${n}`:`${r.upText.replace(/n/g,String(n))} = ${r.up(n)}`],[`(b) Unshaded triangles in Row ${n}:`,r.downText.replace(/n/g,String(n))+` = ${r.down(n)}`]]},[r.up(n),r.down(n)],['(a) Shaded','(b) Unshaded']);
 }
 if(v===1){
  const n=m.r.int(25,90),up=r.up(n),down=r.down(n);
  return m.ask({ask:`How many triangles are there altogether in Row ${n}?`,answer:up+down,context,picture:pic,clue,start,
   steps:[rule,[`Shaded triangles in Row ${n}:`,r.upText==='n'?`${n}`:`${r.upText.replace(/n/g,String(n))} = ${r.up(n)}`],[`Unshaded triangles in Row ${n}:`,r.downText==='n'?`${n}`:`${r.downText.replace(/n/g,String(n))} = ${r.down(n)}`],['Add them.',`${up} + ${down} = ${up+down}`]],
   slips:[{value:up,slip:'only the shaded triangles were counted',say:'Add the unshaded triangles too.'},{value:2*n,slip:'every row was thought to have 2 × the row number',say:'Check the rule with Row 1, Row 2 and Row 3 before using it.'}]});
 }
 if(v===2){
  const n=m.r.int(25,90),total=r.up(n)+r.down(n);
  return m.ask({ask:'Which row is it?',answer:n,context:[...context,`One row has ${total} triangles altogether.`],picture:pic,clue:'Work backwards from the total with the rule for a whole row.',start:`The totals of Rows 1, 2, 3 and 4 are ${[1,2,3,4].map(k=>r.up(k)+r.down(k)).join(', ')}. They go up by 2 each time.`,
   steps:[['Find the rule for the total.',`Row n: total = ${r.totalText}`],['Work backwards.',r.first===1?`(${total} + 1) ÷ 2 = ${n}`:`(${total} − 1) ÷ 2 = ${n}`],['State the row number.',`Row ${n}`]],
   slips:[{value:total/2,slip:'the total was only halved',say:'Take 1 away or add 1 first, as the rule says, then halve.'}]});
 }
 if(v===3){
  const n=m.r.int(25,90),down=r.down(n);
  return m.ask({ask:'Which row is it?',answer:n,context:[...context,`One row has ${down} unshaded triangles.`],picture:pic,clue:'Work backwards with the rule for the unshaded triangles.',start:`The unshaded triangles in Rows 1, 2, 3 and 4 are ${[1,2,3,4].map(r.down).join(', ')}.`,
   steps:[['Find the rule for the unshaded triangles.',`Row n: unshaded = ${r.downText}`],['Work backwards.',r.first===1?`${down} + 1 = ${n}`:`${down} = ${n}`],['State the row number.',`Row ${n}`]],
   slips:r.first===1?[{value:down,slip:'the number of unshaded triangles was given as the row number',say:'Row 1 has no unshaded triangles, so the row number is 1 more.'}]:[{value:down+1,slip:'1 was added to the number of unshaded triangles',say:'In this figure the number of unshaded triangles is the row number.'}]});
 }
 const n=m.r.int(8,15),last=r.up(n)+r.down(n),total=n*(r.first+last)/2;
 return m.ask({ask:`How many triangles are there altogether in Rows 1 to ${n}?`,answer:total,context,picture:pic,clue:'The number of triangles in a row goes up by the same amount each time. Pair the first row with the last row.',start:`Row 1 has ${r.first} triangles and Row ${n} has ${last} triangles. There are ${n} rows.`,
  steps:[['Find how many triangles are in the last row.',`${r.totalText.replace(/n/g,String(n))} = ${last}`],['Pair the rows: the average number in a row is half of first plus last.',`(${r.first} + ${last}) ÷ 2 = ${(r.first+last)/2}`],['Multiply by the number of rows.',`${(r.first+last)/2} × ${n} = ${num(total)}`]],
  slips:[{value:last,slip:'only the last row was counted',say:'You need all the rows from Row 1 to Row '+n+'.'},{value:n*last,slip:'every row was thought to have as many as the last row',say:'The rows get bigger. Use the average of the first and last rows.'}]});
}
const PATTERNS:Pattern[]=[
 {id:'p6-triangle-rows',family:'patterns:F000',from:[3374],title:'Rows of shaded and unshaded triangles',objective:'Find the rule for shaded, unshaded and all triangles in a growing set of rows and use it forwards or backwards.',skillIds:['P4.S.WN.05','P6.S.ALG.02'],make:triangleRows},
];
export default define(6,PATTERNS);
