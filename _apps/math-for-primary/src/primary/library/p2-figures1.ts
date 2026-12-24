import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES,two} from '../core/kit';

const S1='P1.S.SHAPE.02',PAT='P2.S.WN.05',MD1='P2.S.MD.01',SOLID='P2.S.SHAPE.02',MONEY='P2.S.MONEY.02',FRAC='P2.S.FRAC.01',AS='P2.S.AS.01';
const sl=(value:string|number,slip:string,say:string)=>({value,slip,say});

const PATTERNS:Pattern[]=[
 // ---------- count unit tiles ----------
 {id:'p2-count-unit-tiles',family:'geometry-shapes:F013',from:[12650],title:'How many small tiles make the figure?',objective:'Count how many copies of a small tile fit exactly into a figure.',skillIds:[S1],
  make:m=>{
   const v=m.variant(2),rows=m.r.int(2,4);
   // Row widths from the bottom, getting shorter going up.
   const widths=m.until(()=>{const w:number[]=[];let cur=v?m.r.pick([4,6,8]):m.r.int(4,7);for(let i=0;i<rows;i++){w.push(cur);cur=v?Math.max(2,cur-2*m.r.int(0,1)):Math.max(1,cur-m.r.int(0,2));}return w;},w=>w[0]!==w[w.length-1]);
   const top=widths.slice().reverse(),cells=widths.reduce((a,b)=>a+b,0),per=v?2:1,answer=cells/per;
   const items:FigureItem[]=[];
   widths.forEach((w,r)=>{for(let c=0;c<w;c++)items.push({k:'poly',p:rect(c,r,1,1),fill:'a',thin:true});});
   const tile:FigureItem[]=v?[{k:'poly',p:rect(-6,0,2,1),fill:'b'}]:[{k:'poly',p:rect(-4,0,1,1),fill:'b'}];
   return m.ask({ask:'How many of the small tiles are needed to make the figure?',answer,unit:'tiles',
    context:[v?'The small tile is a rectangle that covers 2 squares of the figure.':'The small tile is a square the same size as one square of the figure.','The tiles must cover the figure completely, with no gaps.'],
    picture:figure(`On the left is one small tile${v?', a rectangle two squares long':', a single square'}. On the right is a figure made of squares: ${top.map((w,i)=>`row ${i+1} from the top has ${w} squares`).join(', ')}.`,[...tile,...items]),
    clue:v?'Count the squares in the figure. Each tile covers 2 of them.':'Each tile covers one square of the figure. Count the squares.',
    start:`Count the squares in each row of the figure. The rows have ${top.join(', ')} squares.`,
    steps:v?[['Count all the squares in the figure.',`${top.join(' + ')} = ${cells}`],['Each tile covers 2 squares. Share the squares into groups of 2.',`${cells} ÷ 2 = ${answer}`]]:[['Each tile covers one square, so the number of tiles is the number of squares.'],['Count the squares in each row and add.',`${top.join(' + ')} = ${answer}`]],
    slips:v?[sl(cells,'the squares were counted but not grouped in twos','That is the number of squares. Each tile covers 2 squares.'),sl(answer*2+2,'the tile was counted as 1 square','Each tile covers 2 squares, so the number of tiles is smaller than the number of squares.')]:[sl(cells+1,'one square was counted twice','Count each square once. Go row by row.')]});
  }},
 // ---------- fraction sequence ----------
 {id:'p2-fraction-sequence',family:'patterns:F007',from:[32715],title:'Find the missing fraction in a pattern',objective:'Follow how the top and bottom numbers change in a row of fractions and find the missing one.',skillIds:[FRAC,PAT],
  make:m=>{
   const v=m.variant(3),n0=m.r.int(1,3),d0=v===0?m.r.int(n0+5,n0+8):m.r.int(n0+1,Math.min(n0+6,8)),gap=m.r.int(2,4);
   const nStep=v===1?0:1,dStep=v===0?0:1;
   const term=(i:number):[number,number]=>[n0+nStep*i,d0+dStep*i];
   const [an,ad]=term(gap),bits=Array.from({length:5},(_,i)=>i===gap?'?':term(i).join('/'));
   const ans=`${an}/${ad}`;
   const wrong=[`${an+1}/${ad}`,`${an}/${ad+1}`,`${Math.max(1,an-1)}/${ad}`,`${an+1}/${ad+1}`,`${an}/${ad+2}`,`${an}/${Math.max(2,ad-1)}`].filter(w=>{const [a,b]=w.split('/').map(Number);return a*ad!==an*b&&!bits.includes(w);});
   const rule=v===0?['The bottom numbers stay the same. The top numbers go up by 1 each time.']:v===1?['The top numbers stay the same. The bottom numbers go up by 1 each time.']:['The top numbers go up by 1 each time. The bottom numbers go up by 1 each time.'];
   return m.choose({ask:'What is the missing fraction?',answer:ans,context:['Look at the pattern of fractions.'],
    picture:figure(`A row of fractions: ${bits.join(', ')}. The fraction marked ? is missing.`,bits.map((b,i):FigureItem=>({k:'text',at:[i*10,0],t:b,big:true}))),
    clue:'Look at the top numbers and the bottom numbers one at a time.',start:`The first fraction is ${term(0).join('/')} and the next is ${term(1).join('/')}. See what changed on the top and on the bottom.`,
    steps:[[rule[0]],[`Use the same rule at the missing place.`,`${an}/${ad}`]],
    slips:[sl(`${an+1}/${ad}`,'the top number went up when it should not have','Check the top numbers one more time. Does the rule change them here?')]},m.r.shuffle(wrong).slice(0,3));
  }},
 // ---------- equal groups table ----------
 {id:'p2-equal-groups-table',family:'patterns:F005',from:[14494,70806],title:'Complete a table of equal groups',objective:'Use the number in each group to complete a table of group counts and totals.',skillIds:[MD1,PAT],
  make:m=>{
   const [one,many,part,k]=m.r.pick([['car','cars','wheels',4],['bicycle','bicycles','wheels',2],['tricycle','tricycles','wheels',3],['dog','dogs','legs',4],['hand','hands','fingers',5],['spider toy','spider toys','legs',8]] as [string,string,string,number][]);
   const v=m.variant(2);
   const counts=m.until(()=>m.r.shuffle([1,2,3,4,5,6,7,8]).slice(0,4).sort((a,b)=>a-b),c=>c[0]<=3&&c[3]<=(k===8?6:9));
   const gi=m.r.shuffle([1,2,3]).slice(0,2).sort((a,b)=>a-b);
   const rows=counts.map((c,i)=>{const hide=gi.includes(i);return v?[hide?(i===gi[0]?'(a)':'(b)'):c,c*k]:[c,hide?(i===gi[0]?'(a)':'(b)'):c*k];});
   const A=counts[gi[0]],B=counts[gi[1]];
   const cap=part[0].toUpperCase()+part.slice(1);
   return m.pair({ask:v?`(a) How many ${many} are there in the first blank? (b) How many ${many} are there in the second blank?`:`(a) How many ${part} are there in the first blank? (b) How many ${part} are there in the second blank?`,
    context:[`Each ${one} has ${k} ${part}.`],
    picture:table(`Number of ${many} and number of ${part}`,[`Number of ${many}`,`Number of ${part}`],rows),
    clue:v?`Share the ${part} into groups of ${k}. Each group is one ${one}.`:`Each ${one} has ${k} ${part}. Count in ${k}s.`,
    start:v?`Look at the complete rows: ${counts.filter((_,i)=>!gi.includes(i)).map(c=>`${c} ${many} have ${c*k} ${part}`).join(' and ')}.`:`Count in ${k}s: ${k}, ${2*k}, ${3*k}, …`,
    steps:v?[[`Divide each number of ${part} by ${k}.`,`${A*k} ÷ ${k} = ${A}`],[`Do the same for the other blank.`,`${B*k} ÷ ${k} = ${B}`]]:[[`Multiply each number of ${many} by ${k}.`,`${A} × ${k} = ${A*k}`],['Do the same for the other blank.',`${B} × ${k} = ${B*k}`]]},
    v?[A,B]:[A*k,B*k],[v?`(a) ${many}`:`(a) ${cap}`,v?`(b) ${many}`:`(b) ${cap}`]);
  }},
 // ---------- growing figure counts ----------
 {id:'p2-growing-figure-count',family:'patterns:F009',from:[39051],title:'Count circles in a growing figure',objective:'Count the circles in the first figures, find how many are added each time, and use it for a later figure.',skillIds:[PAT],
  make:m=>{
   const v=m.variant(3),d=m.r.int(2,6),extra=m.r.int(0,2),last=m.r.int(5,9);
   const count=(k:number)=>k*d+extra;
   const items:FigureItem[]=[];let x=0;
   for(let k=1;k<=3;k++){
    for(let c=0;c<k;c++)for(let r=0;r<d;r++)items.push({k:'circle',c:[x+c*2.6,r*2.6],r:1,fill:'a'});
    for(let e=0;e<extra;e++)items.push({k:'circle',c:[x+e*2.6,d*2.6],r:1,fill:'b'});
    const w=(k-1)*2.6;items.push({k:'text',at:[x+w/2,-2.6],t:`Figure ${k}`});x+=w+7;
   }
   const label=`Figure 1 has ${count(1)} circles, Figure 2 has ${count(2)} and Figure 3 has ${count(3)}. Each figure has ${d} more circles in a new column.`;
   const alt=v===2;
   const target=count(last);
   return m.ask({ask:alt?`Which figure will have ${count(last)} circles?`:`How many circles will there be in Figure ${last}?`,answer:alt?last:target,unit:alt?undefined:'circles',
    context:['Look at the pattern of figures.'],picture:figure(label.replace(/ Each figure.*$/,'')+` The figures grow by one column of ${d} circles each time${extra?`, and every figure also has ${extra} extra ${extra===1?'circle':'circles'} on top`:''}.`,items),
    clue:'Count the circles in each figure. Find how many are added each time.',start:`Figure 1 has ${count(1)} circles and Figure 2 has ${count(2)}. Find the difference.`,
    steps:alt?[['Find how many circles are added each time.',`${count(2)} − ${count(1)} = ${d}`],[extra?`Take away the ${extra} extra, then count in groups of that size.`:'Count in groups of that size.',`${target-extra} ÷ ${d} = ${last}`],[`The figure is Figure ${last}.`]]:
     [['Find how many circles are added each time.',`${count(2)} − ${count(1)} = ${d}`],[`Figure ${last} has ${last} columns of ${d}${extra?` and ${extra} extra`:''}.`,`${last} × ${d}${extra?` + ${extra}`:''} = ${target}`]],
    slips:alt?[sl(target-extra,'the number of circles was used as the number of the figure','You found how many circles there are. The question asks for the number of the figure.')]:[sl(count(3)+d*(last-3)+d,'one step too many was added','Count the steps from Figure 3 carefully. Figure 3 to Figure '+last+' has '+(last-3)+' steps.'),sl(count(3)+d,'only one step was added after Figure 3','Keep adding '+d+' for every figure after Figure 3.')]});
  }},
 // ---------- flat faces after a cut ----------
 {id:'p2-flat-faces-cut',family:'geometry-shapes:F012',from:[57455],title:'Count flat faces after a cut',objective:'Work out how many flat faces a solid piece has after it has been cut.',skillIds:[SOLID],
  make:m=>{
   const v=m.variant(6),n=m.r.pick(NAMES);
   const cases:[string,string,number,Pt[]?][]=[
    [`${n} has a round cake in the shape of a cylinder. ${n} cuts out one slice shaped like a wedge. The two cuts go straight down from the top to the bottom, and they start at the centre.`,'How many flat faces does the cake that is left have?',4],
    [`A log of cheese in the shape of a cylinder is cut into two equal halves. The cut goes straight down through the centre, from the top to the bottom.`,'How many flat faces does one half have?',3],
    [`A cuboid block of tofu is cut into two thinner blocks by one straight cut. The cut is parallel to the top of the block.`,'How many flat faces does the top piece have?',6],
    [`A cube of clay has one corner sliced off by one straight cut.`,'How many flat faces does the piece that is left have?',7],
    [`A cylinder-shaped cake is cut into two layers by one straight cut. The cut is parallel to the top of the cake.`,'How many flat faces does the top layer have?',2],
    [`A solid cone is cut into two pieces by one straight cut. The cut is parallel to the flat base of the cone.`,'How many flat faces does the bottom piece have?',2],
   ];
   const [story,ask,answer]=cases[v];
   const wedge=v===0;
   return m.choose({ask,answer,context:[story],
    ...(wedge?{picture:figure('A view from above of a round cake. A wedge-shaped slice has been cut out of it.',[{k:'circle',c:[0,0],r:10,fill:'a'},{k:'sector',c:[0,0],r:10.4,from:20,to:80,fill:'paper'}])}:{}),
    clue:'List the flat faces the solid had at first. Then see which are kept, which are lost and which new flat faces the cut makes.',
    start:v===0||v===1||v===4?'A cylinder has 2 flat faces, the top and the bottom.':v===5?'A cone has only 1 flat face, its base.':'A cube or a cuboid has 6 flat faces.',
    steps:[[v===0?'The cake keeps its top and bottom, so 2 flat faces remain.':v===1?'Each half keeps half of the top and half of the bottom.':v===2?'The top piece keeps the top and the four sides.':v===3?'All 6 faces of the cube are still flat, with one of them a little smaller.':v===4?'The top layer keeps the top of the cake.':'The bottom piece keeps the base of the cone.'],
     [v===0?'The two cuts make 2 new flat faces.':'The cut makes 1 new flat face.'],
     [`Add them up. The answer is ${answer}.`]]},
    [2,3,4,5,6,7,8].filter(x=>x!==answer).sort((a,b)=>Math.abs(a-answer)-Math.abs(b-answer)||a-b).slice(0,3));
  }},
 // ---------- table with constant step ----------
 {id:'p2-step-table-story',family:'patterns:F001',from:[46227],title:'Fill in a table that grows or shrinks by the same amount',objective:'Use the amount added or taken away each day to fill in the missing days of a table.',skillIds:[PAT,AS],
  make:m=>{
   const up=m.variant(2)===0,d=m.r.int(2,9),a=up?m.r.int(2,25):m.r.int(4,9)*d,n=m.r.pick(NAMES),thing=m.r.pick(['stickers','shells','marbles','coins','cards']);
   const vals=Array.from({length:5},(_,i)=>up?a+d*i:a-d*i);
   const row=['Number of '+thing,vals[0],'(a)','(b)','(c)',vals[4]];
   const story=up?`${n} has ${a} ${thing} in a collection on Day 1. Every day after that, ${n} adds ${d} more ${thing} to the collection.`:`${n} has ${a} ${thing} in a box on Day 1. Every day after that, ${n} gives away ${d} ${thing} from the box.`;
   return m.ask({ask:`How many ${thing} are there on Day 2, Day 3 and Day 4?`,answer:JSON.stringify([vals[1],vals[2],vals[3]].map(String)),
    context:[story,`The table shows the number of ${thing} at the end of each day.`],
    picture:table(`Number of ${thing} on each day`,['','Day 1','Day 2','Day 3','Day 4','Day 5'],[row]),
    clue:up?'Add the same number each day to get the next day.':'Take away the same number each day to get the next day.',start:`Start with ${vals[0]}. ${up?'Add':'Take away'} ${d} to find Day 2.`,
    steps:[['Day 2.',`${vals[0]} ${up?'+':'−'} ${d} = ${vals[1]}`],['Day 3.',`${vals[1]} ${up?'+':'−'} ${d} = ${vals[2]}`],['Day 4.',`${vals[2]} ${up?'+':'−'} ${d} = ${vals[3]}`],['Check Day 5.',`${vals[3]} ${up?'+':'−'} ${d} = ${vals[4]}`]],
    extra:{structuredResponse:{kind:'number-fields',fields:[{label:'Day 2'},{label:'Day 3'},{label:'Day 4'}]}}});
  }},
 // ---------- things between flags ----------
 {id:'p2-between-flags',family:'patterns:F010',from:[83417],title:'Count what is placed between objects in a row',objective:'Count the gaps between objects in a row and multiply by the number in each gap.',skillIds:[MD1,AS],
  make:m=>{
   const v=m.variant(2),flags=m.r.int(4,8),per=m.r.int(2,5),thing=m.r.pick(['balls','cones','books','cups']),gaps=flags-1,balls=gaps*per;
   const items:FigureItem[]=[];
   for(let i=0;i<flags;i++){const x=i*8;items.push({k:'line',p:[[x,0],[x,6]]},{k:'poly',p:[[x,6],[x+3,5],[x,4]],fill:'shade'});}
   const ans=v?balls+flags:balls;
   return m.ask({ask:v?`How many ${thing} and flags are there altogether?`:`How many ${thing} are there altogether?`,answer:ans,unit:v?undefined:thing,
    context:[`There are ${flags} flags in a row. The flags are the same distance apart. ${per} ${thing} are placed between every 2 flags.`],
    picture:figure(`A row of ${flags} flags standing in a line, the same distance apart. There are ${gaps} gaps between them.`,items),
    clue:'Count the gaps between the flags. There is one fewer gap than flags.',start:`Count the gaps between ${flags} flags.`,
    steps:[['There is one gap between each 2 flags.',`${flags} − 1 = ${gaps} gaps`],[`Each gap has ${per} ${thing}.`,`${gaps} × ${per} = ${balls}`],...(v?[[`Add the ${flags} flags.`,`${balls} + ${flags} = ${ans}`] as [string,string]]:[])],
    slips:[sl(flags*per,'the number of flags was used as the number of gaps','Draw a gap between each 2 flags. There is one fewer gap than flags.'),...(v?[sl(balls,`the ${flags} flags were left out`,'You found the number of '+thing+'. The question also asks for the flags.')]:[])]});
  }},
 // ---------- ones digit rule ----------
 {id:'p2-ones-digit-rule',family:'patterns:F006',from:[32709],title:'Which number pattern follows the ones-digit rule?',objective:'Look at the ones digit of each number in a list and choose the pattern whose ones digit follows a rule.',skillIds:[PAT],
  make:m=>{
   const rules:[number,string][]=[[1,'increases by 1'],[-1,'decreases by 1'],[2,'increases by 2'],[0,'stays the same']];
   const [step,word]=m.r.pick(rules);
   const seq=(s:number)=>m.until(()=>{const lo=s>0?0:s<0?3*-s:0,hi=s>0?9-3*s:9,ones=m.r.int(lo,hi),tens=m.r.int(1,6),t=m.r.pick([-1,0,0,1,1,2].filter(x=>x!==0||s!==0));return Array.from({length:4},(_,i)=>ones+10*tens+i*(s+10*t));},o=>o.every(x=>x>=10&&x<=99)).join(', ');
   const answer=seq(step),others=m.r.shuffle(rules.map(r=>r[0]).filter(s=>s!==step)).slice(0,3).map(seq);
   return m.choose({ask:'Which number pattern is correct?',answer,context:[`In a number pattern, the digit in the ones place ${word}.`],
    clue:'Look only at the digit in the ones place of each number.',start:'Write down the ones digit of every number in a pattern. See how they change.',
    steps:[['Look at the ones digit of each number in the correct pattern.',answer.split(', ').map(x=>x.slice(-1)).join(', ')],[`The ones digit ${word} each time. Only one pattern does this.`]]},others);
  }},
 // ---------- diagrams with a relationship ----------
 {id:'p2-diagram-relationship',family:'patterns:F008',from:[57446],title:'Find the number missing from the last diagram',objective:'Find how the numbers in complete diagrams are related and use it for an incomplete diagram.',skillIds:[PAT,MD1,AS],
  make:m=>{
   const rules=[{n:'add',f:(a:number,b:number)=>a+b},{n:'subtract',f:(a:number,b:number)=>a-b},{n:'multiply',f:(a:number,b:number)=>a*b}];
   const rule=m.r.pick(rules),hide=m.variant(2)===0?'bottom':'top';
   const draw=()=>{const a=rule.n==='multiply'?m.r.int(2,9):m.r.int(5,40),b=rule.n==='multiply'?m.r.pick([2,3,4,5,10]):m.r.int(2,Math.min(30,a-1));return [a,b,rule.f(a,b)];};
   const ds=m.until(()=>[draw(),draw(),draw()],x=>{
    const fits=(l:number[][])=>rules.filter(r=>l.every(d=>r.f(d[0],d[1])===d[2])).length;
    const set=new Set(x.map(d=>d.join())),hv=hide==='bottom'?x[2][2]:x[2][0];return set.size===3&&x.slice(0,2).every(d=>!d.includes(hv))&&x[2].filter(n=>n===hv).length===1&&fits([x[0],x[1]])===1&&x.every(d=>d[2]<=100);});
   const last=ds[2],hid=hide==='bottom'?last[2]:last[0],text=ds.map((d,i)=>`Diagram ${i+1}: top numbers ${i===2&&hide==='top'?'missing':d[0]} and ${d[1]}, bottom number ${i===2&&hide==='bottom'?'missing':d[2]}`).join('. ');
   const items:FigureItem[]=[];
   ds.forEach((d,i)=>{const x=i*18,miss=i===2;
    items.push({k:'poly',p:rect(x,0,14,12)},{k:'line',p:[[x,5],[x+14,5]]},{k:'line',p:[[x+7,5],[x+7,12]]},
     {k:'text',at:[x+3.5,8.5],t:miss&&hide==='top'?'?':String(d[0]),big:true},{k:'text',at:[x+10.5,8.5],t:String(d[1]),big:true},{k:'text',at:[x+7,2.5],t:miss&&hide==='bottom'?'?':String(d[2]),big:true});});
   const words=rule.n==='add'?'The two top numbers add up to the bottom number.':rule.n==='subtract'?'The left top number take away the right top number gives the bottom number.':'The two top numbers multiply to give the bottom number.';
   const [a,b]=ds[0];
   return m.ask({ask:'What is the missing number?',answer:hid,context:['Find the pattern in the first two diagrams. Use it for the last diagram.'],
    picture:figure(`Three diagrams, each with two numbers on top and one number at the bottom. ${text}. The missing number is marked with a question mark.`,items),
    clue:'Try adding, taking away and multiplying the top numbers. Which one gives the bottom number in both complete diagrams?',start:`In Diagram 1, the top numbers are ${a} and ${b}, and the bottom number is ${ds[0][2]}.`,
    steps:[[words,`${a} ${rule.n==='add'?'+':rule.n==='subtract'?'−':'×'} ${b} = ${ds[0][2]}`],hide==='bottom'?['Use the same rule for Diagram 3.',`${last[0]} ${rule.n==='add'?'+':rule.n==='subtract'?'−':'×'} ${last[1]} = ${hid}`]:['Use the same rule backwards for Diagram 3.',rule.n==='add'?`${last[2]} − ${last[1]} = ${hid}`:rule.n==='subtract'?`${last[2]} + ${last[1]} = ${hid}`:`${last[2]} ÷ ${last[1]} = ${hid}`]],
    slips:[sl(hide==='bottom'?last[0]+last[1]:last[2]-last[1],'only one rule was tried','Check your rule with Diagram 1 and Diagram 2 before using it.')]});
  }},
 // ---------- compare prices ----------
 {id:'p2-compare-prices',family:'new:compare-prices',from:[9585],title:'Which item costs the most or the least?',objective:'Compare prices in dollars and cents and say which item is the most or the least expensive.',skillIds:[MONEY],
  make:m=>{
   const most=m.variant(2)===0;
   const pool:Record<string,number[]>={'pencil case':[3.5,4.9,5.75,6.2],'story book':[4.8,6.9,8.5,9.95],'wallet':[9.9,12.5,15.75],'water bottle':[3.95,5.5,7.25,8.9],'lunch box':[6.5,8.4,10.9],'umbrella':[11.5,14.9,18.25],'schoolbag':[24.9,32.5,38.75],'toy robot':[12.9,16.5,19.95]};
   const pick=m.until(()=>{const ns=m.r.shuffle(Object.keys(pool)).slice(0,3);return ns.map(n=>[n,m.r.pick(pool[n])] as [string,number]);},t=>new Set(t.map(x=>Math.floor(x[1]))).size===3);
   const names=pick.map(t=>t[0]),pr=pick.map(t=>t[1]);
   const money=pr.map(v=>'$'+v.toFixed(2));
   const idx=most?pr.indexOf(Math.max(...pr)):pr.indexOf(Math.min(...pr)),ans=names[idx];
   const [A]=two(m.r);
   return m.choose({ask:most?'Which item is the most expensive?':'Which item is the cheapest?',answer:ans,context:[`${A} looks at the prices of three items in a shop.`],
    picture:table('Prices of three items',['Item','Price'],names.map((n,i)=>[n,money[i]])),
    clue:'Compare the dollars first. If the dollars are the same, compare the cents.',start:`The prices are ${money.join(', ')}. Look at the digits in the dollars part first.`,
    steps:[['Look at the dollars in each price.',money.join(', ')],[most?'The greatest number of dollars is the most expensive.':'The least number of dollars is the cheapest.',`${names[idx]} costs ${money[idx]}`]],
    slips:[sl(names[most?pr.indexOf(Math.min(...pr)):pr.indexOf(Math.max(...pr))],'the opposite item was chosen',most?'That is the cheapest. Look for the greatest price.':'That is the most expensive. Look for the least price.')]},names.filter(n=>n!==ans));
  }},
];
export default define(2,PATTERNS);
