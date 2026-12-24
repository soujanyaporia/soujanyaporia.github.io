import {define,type Pattern} from './define';
import {figure,table,rect,type FigureItem} from './figure';
import {NAMES,num} from '../core/kit';

const G='P3.S.GRAPH.01',PG='P2.S.GRAPH.01',AS='P3.S.AS.01',MUL='P3.S.MD.03',DIV='P3.S.MD.04';
const TOPICS:[string,string,string[]][]=[
 ['The graph shows the number of fruits sold by a shop in one week.','fruits',['Apples','Pears','Oranges','Mangoes']],
 ['The graph shows the number of books lent by a library on four days.','books',['Mon','Tue','Wed','Thu']],
 ['The graph shows the number of buns sold by a bakery.','buns',['Egg','Ham','Bean','Cheese']],
 ['The graph shows the number of toys made in a factory in four weeks.','toys',['Week 1','Week 2','Week 3','Week 4']],
];
const kids=(m:{r:{shuffle:<T,>(a:T[])=>T[]}},n:number)=>m.r.shuffle(NAMES).slice(0,n);

const PATTERNS:Pattern[]=[
 {id:'p3-data1-infer-scale',family:'data-graphs:F011',from:[33612],title:'Find the scale of a graph from a difference',objective:'Use a known difference between two bars to work out what each square stands for, then read a third bar.',skillIds:[G,MUL,DIV],
  make:m=>{
   const v=m.variant(2),[title,what,labels]=m.r.pick(TOPICS),u=m.r.pick([2,3,4,5,10,20]);
   const [h1,h2,h3]=m.until(()=>[m.r.int(2,8),m.r.int(1,7),m.r.int(1,8)],([a,b,c])=>a>b+1&&c!==a&&c!==b),dh=h1-h2;
   const h4=m.r.int(1,8),hs=[h1,h2,h3,h4],top=8,items:FigureItem[]=[];
   for(let i=0;i<=top;i++)items.push({k:'line',p:[[-0.5,i],[9.9,i]],thin:true});
   hs.forEach((h,i)=>{items.push({k:'poly',p:rect(i*2.5,0,1.6,h),fill:'a'},{k:'text',at:[i*2.5+0.8,-0.8],t:labels[i]});});
   const picture=figure(`A bar graph with no numbers on the side. The ${labels[0]} bar is ${h1} squares tall, the ${labels[1]} bar is ${h2} squares tall, the ${labels[2]} bar is ${h3} ${h3===1?'square':'squares'} tall and the ${labels[3]} bar is ${h4} ${h4===1?'square':'squares'} tall.`,items);
   const fact=v?`The ${labels[0]} bar shows ${h1*u} ${what}.`:`The ${labels[0]} bar shows ${dh*u} more ${what} than the ${labels[1]} bar.`;
   const unit=v?h1*u/h1:dh*u/dh;
   return m.ask({ask:`How many ${what} does the ${labels[2]} bar show?`,answer:h3*u,unit:what,context:[title+' The side of the graph has no numbers. Each square on the side stands for the same number.',fact],picture,
    clue:v?'Find what one square stands for. Then count the squares in the bar you want.':'The difference in the bars is a number of squares. Find what one square stands for.',
    start:v?`The ${labels[0]} bar is ${h1} squares tall and shows ${h1*u}.`:`Count the squares between the tops of the ${labels[0]} bar and the ${labels[1]} bar.`,
    steps:v?[['Find what one square stands for.',`${h1*u} ÷ ${h1} = ${u}`],[`Count the squares in the ${labels[2]} bar and multiply.`,`${h3} × ${u} = ${h3*u}`]]:
     [['Count the squares between the two bars.',`${h1} − ${h2} = ${dh}`],['Find what one square stands for.',`${dh*u} ÷ ${dh} = ${u}`],[`Count the squares in the ${labels[2]} bar and multiply.`,`${h3} × ${u} = ${h3*u}`]],
    slips:[{value:unit*h1,slip:'used the height of the wrong bar',say:'Use the third bar in the question.'},{value:v?h3:dh*u/dh*h3+0.5,slip:'gave the number of squares',say:'That is the number of squares. Multiply by what one square stands for.'}].filter(s=>Number.isInteger(Number(s.value)))});
  }},
 {id:'p3-data1-sum-times',family:'data-graphs:F015',from:[113913],title:'How many times as many is a combined total?',objective:'Add bars on a graph, then find how many times as large the total is than another bar.',skillIds:[G,MUL,DIV],
  make:m=>{
   const v=m.variant(2),what=m.r.pick(['shells','stickers','stamps','marbles']),scale=m.r.pick([5,10,20,25,50]),n=v?3:2,names=kids(m,n+1);
   const vals=m.until(()=>{const ref=m.r.int(1,4),k=m.r.int(2,4),s=ref*k;const p1=m.r.int(1,s-(n-1));const p2=n===2?s-p1:m.r.int(1,s-p1-1);const parts=n===2?[p1,p2]:[p1,p2,s-p1-p2];return {ref,k,parts};},
    ({ref,k,parts})=>{const s=parts.reduce((a,b)=>a+b,0);return s===ref*k&&s<=9&&parts.every(p=>p>=1)&&new Set([ref,...parts]).size===n+1;});
   const order=m.r.shuffle([...vals.parts,vals.ref].map((x,i)=>[x,i] as [number,number]));
   const idx=order.map(o=>o[1]),values=order.map(o=>o[0]*scale),refName=names[idx.indexOf(n)],partNames=Array.from({length:n},(_,i)=>names[idx.indexOf(i)]);
   const total=vals.parts.reduce((a,b)=>a+b,0)*scale,refv=vals.ref*scale;
   const list=partNames.length===2?`${partNames[0]} and ${partNames[1]}`:`${partNames[0]}, ${partNames[1]} and ${partNames[2]}`;
   return m.ask({ask:`Fill in the blank. The total number of ${what} for ${list} is ___ times as many as the number for ${refName}.`,answer:vals.k,
    context:[`${n===2?'Three':'Four'} children each collected some ${what}. The graph shows how many.`],picture:{type:'bars',labels:names,values,scale},
    clue:'Add the bars first. Then see how many times the number for the last child fits into the total.',start:`Read the bars for ${list} and for ${refName}.`,
    steps:[['Add the numbers for the first children.',`${partNames.map(p=>values[names.indexOf(p)]).join(' + ')} = ${total}`],['Divide the total by the number for the last child.',`${total} ÷ ${refv} = ${vals.k}`]],
    slips:[{value:total-refv,slip:'found how many more',say:'That is how many more. The question asks how many times as many.'},{value:total,slip:'stopped at the total',say:'Now divide by the number for the last child.'}]});
  }},
 {id:'p3-data1-revenue',family:'data-graphs:F009',from:[27436],title:'Which sold for more money?',objective:'Use how many times a price is as much as another, and how many were sold, to compare the money taken.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const v=m.variant(2),[dear,cheap]=m.r.pick([['big kite','small kite'],['large pizza','small pizza'],['jumbo pack of cards','mini pack of cards'],['hardcover notebook','paper notebook']]),k=m.r.pick([2,3,4,5]),a=m.r.int(2,9)*10;
   const b=m.until(()=>k*a+m.r.pick([-1,1])*m.r.int(1,4)*10,x=>x>=10&&x!==k*a),price=m.r.pick([2,3,4,5,6]);
   const rows=[[dear,a],[cheap,b]];
   const unitsDear=k*a,unitsCheap=b,bigger=unitsDear>unitsCheap?dear:cheap,diff=Math.abs(unitsDear-unitsCheap);
   const picture=table('Number sold last month',['Item','Number sold'],rows.map(([n,c])=>[String(n).charAt(0).toUpperCase()+String(n).slice(1),c]));
   const ctx=[`A ${dear} costs ${k} times as much as a ${cheap}.`];
   if(!v)return m.choose({ask:'Which brought in more money?',answer:`The ${bigger}`,context:ctx,picture,
    clue:'Count the price of a cheap item as 1 unit. A dear item then costs more units.',start:`One ${cheap} costs 1 unit. One ${dear} costs ${k} units.`,
    steps:[[`Find the units of money for the ${dear}s.`,`${a} × ${k} = ${unitsDear}`],[`Find the units of money for the ${cheap}s.`,`${b} × 1 = ${b}`],['Compare the units.',`${Math.max(unitsDear,unitsCheap)} > ${Math.min(unitsDear,unitsCheap)}`]],
    slips:(a>b?dear:cheap)===bigger?[]:[{value:`The ${a>b?dear:cheap}`,slip:'compared only the number sold',say:'The prices are not the same. Change both to units of the cheaper price first.'}]},[`The ${dear}`,`The ${cheap}`,'They brought in the same amount'],3);
   return m.ask({ask:'How much more money did the better seller bring in?',answer:diff*price,unit:'dollars',context:[...ctx,`A ${cheap} costs $${price}.`],picture,
    clue:'Find the money from each item. Then take the smaller from the larger.',start:`A ${dear} costs ${k} × $${price} = $${k*price}.`,
    steps:[[`Find the money from the ${dear}s.`,`${a} × $${k*price} = $${a*k*price}`],[`Find the money from the ${cheap}s.`,`${b} × $${price} = $${b*price}`],['Take the smaller from the larger.',`$${Math.max(a*k*price,b*price)} − $${Math.min(a*k*price,b*price)} = $${diff*price}`]],
    slips:[{value:Math.abs(a-b)*price,slip:'compared only the number sold',say:`A ${dear} costs more than a ${cheap}. Use both prices.`}]});
  }},
 {id:'p3-data1-frequency-total',family:'data-graphs:F013',from:[85999],title:'Pupils and total from a frequency graph',objective:'Add the bars to count the people, then multiply each bar by its label to find the total.',skillIds:[G,MUL,AS],
  make:m=>{
   const scale=m.r.pick([5,10,20]),vals=m.until(()=>[0,1,2,3,4].map(()=>m.r.int(1,6)*scale),v=>new Set(v).size>=4),[thing,who,verb]=m.r.pick([['trips','pupils','went on'],['books','children','borrowed'],['pets','families','have'],['stickers','pupils','bought']]);
   const people=vals.reduce((a,b)=>a+b,0),total=vals.reduce((a,v,i)=>a+v*i,0);
   return m.pair({ask:`(a) How many ${who} are there altogether? (b) What is the total number of ${thing} for all of them?`,context:[`The graph shows how many ${who} ${verb} each number of ${thing}. The number under a bar is the number of ${thing}.`],
    picture:{type:'bars',labels:['0','1','2','3','4'],values:vals,scale},clue:'Each bar is a group. Add all the bars to count the people. For the total, multiply the size of each group by its label.',
    start:`The bar labelled 3 means ${vals[3]} ${who} each had 3 ${thing}. That is ${vals[3]} × 3.`,
    steps:[[`Add all the bars.`,`${vals.join(' + ')} = ${people}`],['Multiply each bar by its label.',vals.map((x,i)=>`${x} × ${i}`).join(' + ')],['Add the products.',`${vals.map((x,i)=>x*i).join(' + ')} = ${total}`]]},[people,total],[`(a) ${who}`,`(b) ${thing}`]);
  }},
 {id:'p3-data1-pictograph-row',family:'data-graphs:F014',from:[94034],title:'How many symbols should a row have?',objective:'Divide an amount by what one symbol stands for to find how many symbols to draw.',skillIds:[PG,DIV,MUL],
  make:m=>{
   const v=m.variant(3),scale=m.r.pick([2,3,4,5,10]),[title,what,labels]=m.r.pick(TOPICS);
   const drawn=[m.r.int(2,6),m.r.int(2,6),m.r.int(2,6)],sym=m.r.int(2,6);
   const missing=labels[3],ref=labels[0];
   let ans:number,fact:string,steps:[string,string][];
   const first:[string,string]=['Read what one symbol stands for.',`1 symbol = ${scale}`];
   if(v===0){ans=sym;fact=`The row for ${missing} is not drawn. The number of ${what} for ${missing} was ${sym*scale}.`;steps=[first,['Divide by what one symbol stands for.',`${sym*scale} ÷ ${scale} = ${sym}`]];}
   else if(v===1){const k=m.r.pick([2,3]);ans=drawn[0]*k;fact=`The row for ${missing} is not drawn. The number of ${what} for ${missing} was ${k===2?'twice':'3 times'} the number for ${ref}.`;steps=[[`Count the symbols for ${ref}.`,`${drawn[0]} symbols`],['Multiply by how many times as many.',`${drawn[0]} × ${k} = ${ans}`]];}
   else{const d=m.r.int(1,4);ans=drawn[0]+d;fact=`The row for ${missing} is not drawn. The number of ${what} for ${missing} was ${d*scale} more than the number for ${ref}.`;steps=[['Find how many symbols the extra amount needs.',`${d*scale} ÷ ${scale} = ${d}`],[`Add to the symbols for ${ref}.`,`${drawn[0]} + ${d} = ${ans}`]];}
   return m.ask({ask:`How many symbols must be drawn in the row for ${missing}?`,answer:ans,unit:'symbols',context:[title,fact],picture:{type:'bars',labels:labels.slice(0,3),values:drawn.map(d=>d*scale),scale,pictures:true},
    clue:'One symbol stands for a fixed number. Change the amount into a number of symbols.',start:`One symbol stands for ${scale}.`,steps,
    slips:[{value:v===0?sym*scale:ans*scale,slip:'gave the number of things, not symbols',say:'That is the number of things. Divide by what one symbol stands for.'}]});
  }},
 {id:'p3-data1-equalise-two',family:'average:F000',from:[22886],title:'Share out so that two amounts are equal',objective:'Add two amounts and halve the total to find the equal amount, or find how much has to be passed on.',skillIds:[AS,DIV],
  make:m=>{
   const v=m.variant(3),[a,b]=m.r.shuffle(NAMES).slice(0,2),money=v===2,thing=m.r.pick(['shells','stickers','beads','stamps']);
   const [x,y]=m.until(()=>{const h=m.r.int(2,20)*50,d=m.r.int(2,15)*10;return [h+d,h-d];},([,q])=>q>100);
   const sum=x+y,half=sum/2,give=x-half;
   const unit=money?'dollars':thing,fmt=(n:number)=>money?`$${num(n)}`:`${num(n)} ${thing}`;
   const ctx=[`${a} has ${fmt(x)}. ${b} has ${fmt(y)}.`,`${a} gives some ${money?'money':thing} to ${b}. In the end, they have the same ${money?'amount of money':`number of ${thing}`}.`];
   if(v===1)return m.ask({ask:`How ${money?'much money':`many ${thing}`} does ${a} give ${b}?`,answer:give,unit,context:ctx,
    clue:'Giving does not change the total. Each of them ends with half of it.',start:`Add what they have: ${num(x)} + ${num(y)}.`,
    steps:[['Find the total.',`${num(x)} + ${num(y)} = ${num(sum)}`],['Each has half in the end.',`${num(sum)} ÷ 2 = ${num(half)}`],[`Find how much ${a} gave away.`,`${num(x)} − ${num(half)} = ${num(give)}`]],
    slips:[{value:half,slip:'gave the final amount',say:`That is what each has in the end. Take it away from what ${a} had.`},{value:x-y,slip:'gave the whole difference',say:`If ${a} gave the whole difference, ${b} would have more. Give half of it.`}]});
   return m.ask({ask:`How ${money?'much money':`many ${thing}`} does ${b} have in the end?`,answer:half,unit,context:ctx,
    clue:'Giving does not change the total. Each of them ends with half of it.',start:`Add what they have: ${num(x)} + ${num(y)}.`,
    steps:[['Find the total.',`${num(x)} + ${num(y)} = ${num(sum)}`],['Share it equally between two.',`${num(sum)} ÷ 2 = ${num(half)}`]],
    slips:[{value:sum,slip:'stopped at the total',say:'Now share the total equally between the two.'},{value:give,slip:'found the amount given',say:`That is what ${a} gave. The question asks what ${b} has in the end.`}]});
  }},
 {id:'p3-data1-bundle-prices',family:'new:bundle-prices',from:[111018],title:'Cost of items sold in bundles',objective:'Find how many bundles are needed, then multiply by the price of one bundle and add.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const [p1,p2]=m.r.pick([['pears','apples'],['plums','oranges'],['buns','tarts'],['pencils','erasers']]),n1=m.r.pick([2,3,4]),n2=m.r.pick([4,5,6].filter(x=>x!==n1)),c1=m.r.int(2,5),c2=m.r.int(3,8);
   const b1=m.r.int(2,5),b2=m.r.int(2,6),q1=n1*b1,q2=n2*b2,total=b1*c1+b2*c2;
   const [a]=m.r.shuffle(NAMES);
   return m.ask({ask:`How much did ${a} pay in all?`,answer:total,unit:'dollars',context:[`${p1[0].toUpperCase()+p1.slice(1)} are sold at ${n1} for $${c1}.`,`${p2[0].toUpperCase()+p2.slice(1)} are sold at ${n2} for $${c2}.`,`${a} bought ${q1} ${p1} and ${q2} ${p2}.`],
    clue:'Find how many bundles of each item were bought. Then find the cost of the bundles.',start:`${q1} ${p1} is ${q1} ÷ ${n1} bundles.`,
    steps:[[`Find the number of bundles of ${p1}.`,`${q1} ÷ ${n1} = ${b1}`],[`Find the cost of the ${p1}.`,`${b1} × $${c1} = $${b1*c1}`],[`Find the number of bundles of ${p2}.`,`${q2} ÷ ${n2} = ${b2}`],[`Find the cost of the ${p2}.`,`${b2} × $${c2} = $${b2*c2}`],['Add the costs.',`$${b1*c1} + $${b2*c2} = $${total}`]],
    slips:[{value:q1*c1+q2*c2,slip:'used the price of a bundle for each item',say:'The price is for a whole bundle, not for each item. Find how many bundles first.'}]});
  }},
];
export default define(3,PATTERNS);
