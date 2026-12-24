import {define,type Pattern,type Maker} from './define';
import {figure,table,rect,polar,type FigureItem,type Pt} from './figure';
import {two,num} from '../core/kit';

const W='P3.S.WN.03',AS='P3.S.AS.01',MUL='P3.S.MD.03',DIV='P3.S.MD.04';
const nth=(n:number)=>`${n}${n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th'}`;
const thing=(m:Maker)=>m.r.pick(['cards','stickers','marbles','stamps','beads','shells']);
const timesWord=(k:number)=>k===2?'twice':`${k} times`;

/** Squares of one figure in a growing shape, as grid cells. `n` is the figure number. */
const SHAPES:((n:number)=>Pt[])[]=[
 n=>[[0,0],...Array.from({length:n-1},(_,i)=>[[i+1,0],[0,i+1]] as Pt[]).flat()],
 n=>[[0,0],...Array.from({length:n-1},(_,i)=>[[i+1,0],[-i-1,0],[0,i+1]] as Pt[]).flat()],
 n=>[[0,0],...Array.from({length:n-1},(_,i)=>[[i+1,0],[-i-1,0],[0,i+1],[0,-i-1]] as Pt[]).flat()],
 n=>[...Array.from({length:n+1},(_,i)=>[i,0] as Pt),...Array.from({length:n},(_,i)=>[i,1] as Pt)],
];
function growing(shape:number){
 const items:FigureItem[]=[];let x=0;
 const low=Math.min(...SHAPES[shape](4).map(c=>c[1]));
 for(let n=1;n<=4;n++){
  const cells=SHAPES[shape](n),xs=cells.map(c=>c[0]),left=Math.min(...xs),w=Math.max(...xs)-left+1,slot=Math.max(w,4),at=x+(slot-w)/2;
  for(const [cx,cy] of cells)items.push({k:'poly',p:rect(at+cx-left,cy,1,1),fill:'a'});
  items.push({k:'text',at:[x+slot/2,low-1.4],t:`Figure ${n}`});
  x+=slot+1;
 }
 return items;
}

const PATTERNS:Pattern[]=[
 {id:'p3-seq-constant-step',family:'patterns:F000',from:[18172,46543],title:'Number patterns with the same step',objective:'Find the step in a pattern and use it to find other terms or positions.',skillIds:[W,MUL,DIV],
  make:m=>{
   const v=m.variant(4);
   if(v<2){
    const step=m.r.int(3,9),first=step+m.r.int(1,3),at=(n:number)=>first+step*(n-1),n=m.r.int(7,v?15:12),total=at(n);
    const picture=table('Sticks used for the figures',['Figure number','1','2','3','4'],[['Number of sticks',at(1),at(2),at(3),at(4)]]);
    const context=['Some figures are made with sticks. They follow a pattern.'];
    if(!v)return m.ask({ask:`How many sticks are used to make Figure ${n}?`,answer:total,unit:'sticks',context,picture,
     clue:'Each new figure uses the same number of extra sticks.',start:`Find how many more sticks Figure 2 uses than Figure 1: ${at(2)} − ${at(1)}.`,
     steps:[['Find the step.',`${at(2)} − ${at(1)} = ${step}`],[`Count the steps from Figure 4 to Figure ${n}.`,`${n} − 4 = ${n-4}`],['Find the extra sticks.',`${n-4} × ${step} = ${(n-4)*step}`],['Add them to Figure 4.',`${at(4)} + ${(n-4)*step} = ${total}`]],
     slips:[{value:n*step,slip:'multiplied the figure number by the step',say:'Start from a figure in the table. Then add the extra steps.'},{value:total+step,slip:'one step too many',say:'Count the steps again. Figure 4 is already there.'}]});
    return m.ask({ask:`Which figure uses ${total} sticks? Write the figure number.`,answer:n,context,picture,
     clue:'Find how many equal steps you need to reach that number of sticks.',start:`Find the extra sticks after Figure 4: ${total} − ${at(4)}.`,
     steps:[['Find the step.',`${at(2)} − ${at(1)} = ${step}`],['Find the extra sticks after Figure 4.',`${total} − ${at(4)} = ${total-at(4)}`],['Find the number of steps.',`${total-at(4)} ÷ ${step} = ${n-4}`],['Add the steps to 4.',`4 + ${n-4} = ${n}`]],
     slips:[{value:n-4,slip:'gave the number of steps',say:'Those are the steps after Figure 4. Add them to 4.'}]});
   }
   const step=m.r.pick([5,20,25,30,50,100,150,200,250]),down=m.r.int(0,1)===1,d=down?-step:step;
   const first=down?m.r.int(4000,9500):m.r.int(100,6000),at=(i:number)=>first+d*i,op=down?'−':'+';
   if(v===2){
    const gaps=m.r.pick([[0,4],[1,5],[0,3],[2,5]]),show=Array.from({length:6},(_,i)=>gaps.includes(i)?(i===gaps[0]?'(a)':'(b)'):String(at(i)));
    const known=[0,1,2,3,4].find(i=>!gaps.includes(i)&&!gaps.includes(i+1))!;
    return m.pair({ask:'What are the missing numbers (a) and (b)?',context:[`The numbers follow a pattern: ${show.join(', ')}`],
     clue:'The same number is added or taken away each time.',start:`Compare two numbers that are next to each other: ${at(known)} and ${at(known+1)}.`,
     steps:[['Find the step.',`${Math.max(at(known),at(known+1))} − ${Math.min(at(known),at(known+1))} = ${step}`],...gaps.map((g,j):[string,string]=>g===0?[`(${'ab'[j]}) Go back one step from the next number.`,`${at(1)} ${down?'+':'−'} ${step} = ${at(0)}`]:[`(${'ab'[j]}) Go on one step from the number before.`,`${at(g-1)} ${op} ${step} = ${at(g)}`])]},[at(gaps[0]),at(gaps[1])],['(a)','(b)']);
   }
   const n=m.r.int(7,10),terms=[0,1,2,3].map(at);
   return m.ask({ask:`The pattern goes on in the same way. What is the ${nth(n)} number?`,answer:at(n-1),context:[`Number pattern: ${terms.join(', ')}, …`],
    clue:'Find the step. Then count how many steps there are to the number you want.',start:`From the 4th number to the ${nth(n)} number there are ${n-4} steps.`,
    steps:[['Find the step.',`${Math.max(terms[0],terms[1])} − ${Math.min(terms[0],terms[1])} = ${step}`],['Find the total change.',`${n-4} × ${step} = ${(n-4)*step}`],[`${down?'Take it away from':'Add it to'} the 4th number.`,`${terms[3]} ${op} ${(n-4)*step} = ${at(n-1)}`]],
    slips:[{value:at(n),slip:'one step too many',say:'Count the steps again from the 4th number.'},{value:at(n-2),slip:'one step too few',say:'Count the steps again from the 4th number.'}]});
  }},
 {id:'p3-number-diagrams',family:'patterns:F001',from:[9055,33584],title:'Find the missing number in a diagram',objective:'Work out the rule in complete diagrams and use it to fill a blank.',skillIds:[AS,MUL],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const make=()=>[m.r.int(3,30),m.r.int(3,30),m.r.int(3,30)],sets=[make(),make(),make()],total=(s:number[])=>s[0]+s[1]+s[2],items:FigureItem[]=[];
    while([...sets.flat(),total(sets[0]),total(sets[1])].includes(total(sets[2])))sets[2]=make();
    const sums=sets.map(total);
    sets.forEach((s,i)=>{const x=i*20,p:Pt[]=[[x+6,10.4],[x,0],[x+12,0]];items.push({k:'poly',p},{k:'text',at:[x+6,12],t:String(s[0])},{k:'text',at:[x-.3,-1.6],t:String(s[1])},{k:'text',at:[x+12.3,-1.6],t:String(s[2])},{k:'text',at:[x+6,3.4],t:i<2?String(sums[i]):'?',big:true});});
    const list=sets.map((s,i)=>`Triangle ${i+1} has ${s.join(', ')} at its corners and ${i<2?sums[i]:'a question mark'} in the middle.`).join(' ');
    return m.ask({ask:'The three triangles follow the same rule. What is the missing number?',answer:sums[2],picture:figure(list,items),
     clue:'Look at how the three corner numbers make the middle number.',start:`In the first triangle, use ${sets[0].join(', ')} to make ${sums[0]}.`,
     steps:[['Check the first triangle. The corners add up to the middle.',`${sets[0].join(' + ')} = ${sums[0]}`],['Check the second triangle.',`${sets[1].join(' + ')} = ${sums[1]}`],['Use the rule on the third triangle.',`${sets[2].join(' + ')} = ${sums[2]}`]],
     slips:[{value:sets[2][0]+sets[2][1],slip:'added only two corners',say:'Add all three corner numbers.'}]});
   }
   if(v===1){
    const rows=[0,1,2].map(()=>[m.r.int(3,9),m.r.int(3,9)]),p=rows.map(r=>r[0]*r[1]);
    return m.ask({ask:'Every row follows the same rule. What is the missing number?',answer:p[2],picture:table('Number rows',['First','Second','Third'],rows.map((r,i)=>[r[0],r[1],i<2?p[i]:'?'])),
     clue:'Find how the first two numbers in a row make the third number.',start:`In the first row, think how ${rows[0][0]} and ${rows[0][1]} can make ${p[0]}.`,
     steps:[['Check the first row. Multiply the two numbers.',`${rows[0][0]} × ${rows[0][1]} = ${p[0]}`],['Check the second row.',`${rows[1][0]} × ${rows[1][1]} = ${p[1]}`],['Use the rule on the last row.',`${rows[2][0]} × ${rows[2][1]} = ${p[2]}`]],
     slips:[{value:rows[2][0]+rows[2][1],slip:'added the two numbers',say:'Adding does not work for the first row. Try multiplying.'}]});
   }
   const sides=m.r.pick([[3,4,5],[4,3,6],[3,5,6],[5,3,4],[4,5,3],[6,4,5]]),ins=sides.map(()=>m.r.int(3,9)),out=ins.map((n,i)=>n*sides[i]),items:FigureItem[]=[];
   const name=(s:number)=>s===3?'triangle':s===4?'square':s===5?'pentagon':'hexagon';
   sides.forEach((s,i)=>{const c:Pt=[i*13,0];items.push({k:'poly',p:Array.from({length:s},(_,j)=>polar(c,5,(s===4?45:90)+360*j/s))},{k:'text',at:c,t:String(ins[i]),big:true},{k:'text',at:[c[0],-7],t:i<2?String(out[i]):'?'});});
   return m.ask({ask:'Each shape uses the same rule to get the number below it. What is the missing number?',answer:out[2],
    picture:figure(sides.map((s,i)=>`A ${name(s)} has ${ins[i]} inside and ${i<2?out[i]:'a question mark'} below.`).join(' '),items),
    clue:'The shape matters too. Count its sides.',start:`The first shape has ${sides[0]} sides and the number ${ins[0]} inside. It gives ${out[0]}.`,
    steps:[['First shape: multiply the number inside by the number of sides.',`${ins[0]} × ${sides[0]} = ${out[0]}`],['Check the second shape.',`${ins[1]} × ${sides[1]} = ${out[1]}`],['Use the rule on the third shape.',`${ins[2]} × ${sides[2]} = ${out[2]}`]],
    slips:[{value:ins[2]+sides[2],slip:'added the sides',say:'Test adding on the first shape. Then try multiplying.'}]});
  }},
 {id:'p3-share-transfer',family:'ratio:F003',from:[85997,15775],title:'Give some away between two children',objective:'Keep the total the same while items pass from one child to another.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(4),[a,b]=two(m.r),what=thing(m);
   if(v===0){
    const k=m.r.pick([3,5,2,4]),u=m.r.int(6,40)*2,total=(k+1)*u,give=(k-1)*u/2;
    return m.ask({ask:`How many ${what} must ${a} give ${b} so that they have the same number?`,answer:give,unit:what,context:[`${a} and ${b} have ${total} ${what} altogether.`,`${a} has ${timesWord(k)} as many ${what} as ${b}.`],
     clue:'The total stays the same. In the end, each child has half of it.',start:`Draw 1 unit for ${b} and ${k} units for ${a}.`,
     steps:[['Find 1 unit.',`${total} ÷ ${k+1} = ${u}`],['Each child must end with half.',`${total} ÷ 2 = ${total/2}`],[`Find how many ${b} still needs.`,`${total/2} − ${u} = ${give}`]],
     slips:[{value:(k-1)*u,slip:'gave the whole difference',say:`If ${a} gives the whole difference, ${b} will have more. Give half of it.`},{value:total/2,slip:'gave the final share',say:`That is what each child has in the end. Take away what ${b} had.`}]});
   }
   const k=m.r.pick([2,3,4,5]),u=m.r.int(12,60),total=(k+1)*u,give=m.r.int(3,u-4);
   if(v===3){
    const q=m.r.pick([2,3,4]),s=m.r.int(8,40),t=(q+1)*s*2,half=t/2;
    return m.ask({ask:`How many ${what} did ${b} have at first?`,answer:t/(q+1),unit:what,context:[`At first, ${a} had ${timesWord(q)} as many ${what} as ${b}.`,`${a} gave ${b} some ${what}. Then each of them had ${half} ${what}.`],
     clue:'Giving does not change the total.',start:`Find the total first: ${half} and ${half}.`,
     steps:[['Find the total.',`${half} × 2 = ${t}`],['Count the units at first.',`${q} + 1 = ${q+1}`],[`${b} had 1 unit.`,`${t} ÷ ${q+1} = ${t/(q+1)}`]],
     slips:[{value:half-t/(q+1),slip:'found how many were given',say:`That is how many ${a} gave. The question asks what ${b} had at first.`}]});
   }
   const giver=v===2,end=giver?k*u:u,answer=giver?k*u+give:u-give;
   return m.ask({ask:`How many ${what} did ${giver?a:b} have at first?`,answer,unit:what,context:[`${a} and ${b} had ${total} ${what} altogether.`,`${a} gave ${give} ${what} to ${b}. In the end, ${a} had ${timesWord(k)} as many ${what} as ${b}.`],
    clue:'The total does not change. Use it to find the shares in the end.',start:`In the end there are ${k} + 1 equal units. Together they make ${total}.`,
    steps:[['Find 1 unit in the end.',`${total} ÷ ${k+1} = ${u}`],[`Find what ${giver?a:b} had in the end.`,giver?`${k} × ${u} = ${end}`:`1 × ${u} = ${end}`],[giver?`Put back the ${what} that were given.`:`Take away the ${what} that were received.`,`${end} ${giver?'+':'−'} ${give} = ${answer}`]],
    slips:[{value:end,slip:'gave the number at the end',say:'That is the number in the end. Undo the giving.'},{value:giver?end-give:end+give,slip:'undid the gift the wrong way',say:giver?`${a} gave some away, so ${a} had more at first.`:`${b} got some, so ${b} had fewer at first.`}]});
  }},
 {id:'p3-growing-figures',family:'patterns:F004',from:[53248,32685],title:'Count squares in growing figures',objective:'Count squares in a pattern of figures and find the number in a later figure.',skillIds:[W,MUL],
  make:m=>{
   const v=m.variant(2),shape=m.r.int(0,3),count=(n:number)=>SHAPES[shape](n).length,step=count(2)-count(1),c4=count(4);
   const picture=figure(`Figures 1 to 4 of a pattern made of squares. They have ${[1,2,3,4].map(count).join(', ')} squares.`,growing(shape));
   const context=['The figures are made of squares. The pattern goes on in the same way.'];
   const n=m.r.int(7,20),at=(x:number)=>c4+(x-4)*step;
   const clue='Count the squares in each figure. See how many are added each time.';
   if(!v)return m.ask({ask:`How many squares are there in Figure ${n}?`,answer:at(n),unit:'squares',context,picture,clue,start:`Count Figure 1 and Figure 2. Then find the steps from Figure 4 to Figure ${n}.`,
    steps:[['Count the squares added each time.',`${count(2)} − ${count(1)} = ${step}`],['Count the squares in Figure 4.',`${count(3)} + ${step} = ${c4}`],[`Find the squares added after Figure 4.`,`${n-4} × ${step} = ${(n-4)*step}`],['Add.',`${c4} + ${(n-4)*step} = ${at(n)}`]],
    slips:[{value:n*step,slip:'multiplied the figure number by the step',say:'Check your rule on Figure 1. Start from Figure 4 and add on.'},{value:at(n)+step,slip:'one step too many',say:'Count the steps from Figure 4 again.'}]});
   return m.pair({ask:`(a) How many squares are in Figure 5? (b) How many squares are in Figure ${n}?`,context,picture,clue,start:'Count Figure 1 to Figure 4. Write the numbers in a list.',
    steps:[['Count the squares added each time.',`${count(2)} − ${count(1)} = ${step}`],['(a) Add one step to Figure 4.',`${c4} + ${step} = ${at(5)}`],['(b) Add all the steps after Figure 4.',`${c4} + ${n-4} × ${step} = ${at(n)}`]]},[at(5),at(n)],['(a) Figure 5',`(b) Figure ${n}`]);
  }},
 {id:'p3-bar-graph-missing-bar',family:'data-graphs:F007',from:[5861,32684],title:'Work out the missing bar',objective:'Read a bar graph scale and find how tall a missing bar must be.',skillIds:['P3.S.GRAPH.01',MUL,DIV],
  make:m=>{
   const v=m.variant(3),scale=m.r.pick([2,5,10,20]),[fruit,labels]=m.r.pick<[string,string[]]>([['fruits',['Apples','Pears','Mangoes','Kiwis']],['books',['Mon','Tue','Wed','Thu']],['snacks',['Buns','Pies','Cakes','Rolls']],['toys',['Kites','Balls','Dolls','Cars']]]);
   const k=m.r.pick([2,3]),names=labels,base=names[0],miss=names[3],other=m.r.int(1,6)*scale,big=7*scale;
   let ref:number,want:number,d=0;
   if(v===0){const u=m.r.int(1,k===3?2:3);ref=u*scale;want=k*ref;}
   else if(v===1){const u=m.r.int(1,k===3?2:3);want=u*scale;ref=k*want;}
   else{ref=m.r.int(2,6)*scale;d=m.r.pick([1,-1])*scale;want=ref+d;}
   const day=fruit==='books',who=day?`books lent on ${miss}`:`${miss.toLowerCase()} sold`,what=day?`books lent on ${base}`:`${base.toLowerCase()} sold`;
   const title=day?'The graph shows the books a library lent on some days.':`The graph shows the ${fruit} a shop sold.`;
   const fact=v===2?`The number of ${who} was ${Math.abs(d)} ${d>0?'more':'fewer'} than the number of ${what}.`:`The number of ${who} was ${v===1?(k===2?'half':'one third of'):timesWord(k)} the number of ${what}.`;
   const wrongOther=v===0?ref+k:v===1?ref*k:ref-d;
   return m.ask({ask:`The bar for ${miss} is missing. What number should it reach?`,answer:want,context:[title,fact],
    picture:{type:'bars',labels:names,values:[ref,other,big,0],scale},
    clue:'Read the bar you are told about. Then use the sentence to work out the missing one.',start:`Read the height of the ${base} bar from the scale.`,
    steps:[[`Read the ${base} bar.`,`${base} = ${ref}`],[`Work out ${miss}.`,v===0?`${ref} × ${k} = ${want}`:v===1?`${ref} ÷ ${k} = ${want}`:`${ref} ${d>0?'+':'−'} ${Math.abs(d)} = ${want}`]],
    slips:[{value:wrongOther,slip:'used the wrong operation',say:'Read the sentence again. Decide if the missing bar is taller or shorter.'},{value:ref,slip:'gave the bar that was read',say:`That is the ${base} bar. Now work out ${miss}.`}]});
  }},
 {id:'p3-seq-alternating-steps',family:'patterns:F003',from:[27433],title:'Patterns with two steps that take turns',objective:'Find two steps that repeat in turn and fill the blanks.',skillIds:[W,AS],
  make:m=>{
   const v=m.variant(2),a=m.r.pick([30,40,50,100,200,300]),b=m.r.pick([10,20,25]),first=m.r.int(10,80)*50;
   const t=[first];for(let i=0;i<6;i++)t.push(t[i]+(i%2?(v?-b:b):a));
   const gaps=m.r.pick([[4,5],[4,6],[5,6]]),shown=t.map((x,i)=>i===gaps[0]?'(a)':i===gaps[1]?'(b)':String(x));
   const step=(i:number):[string,string]=>{const up=t[i]>t[i-1],s=Math.abs(t[i]-t[i-1]);return [`(${i===gaps[0]?'a':'b'}) ${up?'Add':'Take away'} ${s}.`,`${t[i-1]} ${up?'+':'−'} ${s} = ${t[i]}`];};
   return m.pair({ask:'What are the missing numbers (a) and (b)?',context:[`The numbers follow a pattern: ${shown.join(', ')}`],
    clue:'Look at each jump. Two different jumps may take turns.',start:`Find the jumps from ${t[0]} to ${t[1]} and from ${t[1]} to ${t[2]}.`,
    steps:[['First jump.',`${t[1]} − ${t[0]} = ${a}`],['Second jump.',v?`${t[1]} − ${t[2]} = ${b} less`:`${t[2]} − ${t[1]} = ${b} more`],step(gaps[0]),step(gaps[1])]},[t[gaps[0]],t[gaps[1]]],['(a)','(b)']);
  }},
 {id:'p3-unequal-removals',family:'ratio:F002',from:[20997,22887],title:'Take away different amounts',objective:'Compare two amounts after different amounts are taken away.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const v=m.variant(3),k=m.r.pick([2,3,4]);
   if(v===0){
    const kids=m.r.int(20,90),adults=k*kids,gk=m.r.int(3,kids-5),left=kids-gk,ga=adults-left;
    return m.ask({ask:'How many children were in the hall at first?',answer:kids,unit:'children',context:[`At first, there were ${timesWord(k)} as many adults as children in a hall.`,`Then ${ga} adults and ${gk} children went home. Now there are as many adults as children.`],
     clue:'The same number is left in both groups. So the difference at first comes from how many went home.',start:`Find how many more adults than children went home: ${ga} − ${gk}.`,
     steps:[['Find the difference at first.',`${ga} − ${gk} = ${ga-gk}`],['Adults had more units than children.',`${k} − 1 = ${k-1}`],['Find 1 unit, the children at first.',`${ga-gk} ÷ ${k-1} = ${kids}`]],
     slips:[{value:left,slip:'gave the number left',say:'That is how many children stayed. Add those who went home.'},{value:adults,slip:'gave the adults',say:'That is the number of adults. The question asks for children.'}]});
   }
   const [a,b]=two(m.r);
   if(v===1){
    const y=m.r.int(4,30)*10,small=m.r.int(8,60)*10,big=small+(k-1)*y,start=big+y;
    return m.ask({ask:'How many grams of flour did each of them have at first?',answer:start,unit:'g',context:[`${a} and ${b} had the same amount of flour.`,`${a} used ${small} g and ${b} used ${big} g. Then ${a} had ${timesWord(k)} as much flour left as ${b}.`],
     clue:'They started with the same amount. The one who used less has more left.',start:`Find the difference in the flour used: ${big} − ${small}.`,
     steps:[['Find the difference between what is left.',`${big} − ${small} = ${big-small}`],[`Find what ${b} had left (1 unit).`,`${big-small} ÷ ${k-1} = ${y}`],[`Add what ${b} used.`,`${y} + ${big} = ${start}`]],
     slips:[{value:y,slip:'gave the amount left',say:`That is what ${b} had left. Add what ${b} used.`},{value:k*y,slip:'gave what was left over',say:`That is what ${a} had left. Add what ${a} used.`}]});
   }
   const y=m.r.int(5,18),p=m.r.int(3,20),q=p+(k-1)*y;
   return m.ask({ask:'How many people were on the red bus in the end?',answer:k*y,unit:'people',context:['A red bus and a blue bus had the same number of people.',`${p} people got off the red bus. ${q} people got off the blue bus.`,`Then the red bus had ${timesWord(k)} as many people as the blue bus.`],
    clue:'The buses started the same. The difference left comes from the difference in people who got off.',start:`Find ${q} − ${p}.`,
    steps:[['Find the difference between the buses now.',`${q} − ${p} = ${q-p}`],['Find 1 unit, the people on the blue bus.',`${q-p} ÷ ${k-1} = ${y}`],[`The red bus has ${k} units.`,`${k} × ${y} = ${k*y}`]],
    slips:[{value:y,slip:'gave the blue bus',say:'That is the blue bus. The question asks for the red bus.'},{value:k*y+p,slip:'gave the number at first',say:'That is the number at first. The question asks for the end.'}]});
  }},
 {id:'p3-seq-growing-steps',family:'patterns:F007',from:[74930],title:'Patterns where the jumps grow',objective:'Find jumps that grow by the same amount and use them to fill a blank.',skillIds:[W,AS],
  make:m=>{
   const v=m.variant(2),g=m.r.pick([10,100,5,20]),d=g*m.r.int(1,4),first=m.r.int(10,60)*100+m.r.pick([0,10,50]);
   const t=[first];for(let i=0;i<5;i++)t.push(t[i]+d+g*i);
   const gap=v?m.r.pick([3,4]):5,shown=t.map((x,i)=>i===gap?'?':String(x)),jump=d+g*(gap-1);
   return m.ask({ask:'What is the missing number?',answer:t[gap],context:[`The numbers follow a pattern: ${shown.join(', ')}`],
    clue:'The jumps are not the same. See how the jumps change.',start:`Write the jumps between the first three numbers: ${t[0]}, ${t[1]}, ${t[2]}.`,
    steps:[['Find the first two jumps.',`${t[1]} − ${t[0]} = ${d} and ${t[2]} − ${t[1]} = ${d+g}`],['See how much the jump grows.',`${d+g} − ${d} = ${g}`],['Find the jump just before the blank.',gap>2?`${jump-g} + ${g} = ${jump}`:`${jump}`],['Add that jump.',`${t[gap-1]} + ${jump} = ${t[gap]}`]],
    slips:[{value:t[gap-1]+jump-g,slip:'used the last jump again',say:'The jumps grow. The next jump is bigger.'}]});
  }},
 {id:'p3-shares-total-multiples',family:'ratio:F000',from:[60334,91956],title:'Share a total among three',objective:'Use units to share a total when some amounts are multiples of another.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r),c=m.r.pick(['Kumar','Lina','Farid','Jia Hui']),what=thing(m);
   if(v===0){
    const k=m.r.pick([2,3,4]),u=m.r.int(15,80),other=m.r.int(20,150),total=(k+1)*u+other;
    return m.ask({ask:`How many ${what} are in Box C?`,answer:u,unit:what,context:[`${a} puts ${total} ${what} into Box A, Box B and Box C.`,`${a} puts ${other} ${what} into Box A. Box B gets ${timesWord(k)} as many as Box C.`],
     clue:'Take away the box you know. Then share the rest in units.',start:`Find how many are left for Box B and Box C: ${total} − ${other}.`,
     steps:[['Take away Box A.',`${total} − ${other} = ${total-other}`],['Count the units for B and C.',`${k} + 1 = ${k+1}`],['Box C is 1 unit.',`${total-other} ÷ ${k+1} = ${u}`]],
     slips:[{value:k*u,slip:'gave Box B',say:'That is Box B. Box C is 1 unit.'},{value:total-other,slip:'did not share the rest',say:'Box B and Box C share that amount. Divide it into units.'}]});
   }
   const [p,q]=m.r.pick([[4,2],[3,2],[5,2],[4,3],[5,3],[6,2]]),u=m.r.int(12,60),total=(p+q+1)*u,diff=v===2,ans=diff?(p-q)*u:u;
   return m.ask({ask:diff?`How many more ${what} does ${a} get than ${b}?`:`How many ${what} does ${c} get?`,answer:ans,unit:what,context:[`${a}, ${b} and ${c} share ${total} ${what}.`,`${a} gets ${p} times as many as ${c}. ${b} gets ${timesWord(q)} as many as ${c}.`],
    clue:`Let ${c}'s share be 1 unit.`,start:`Draw ${p} units for ${a}, ${q} units for ${b} and 1 unit for ${c}.`,
    steps:[['Count all the units.',`${p} + ${q} + 1 = ${p+q+1}`],['Find 1 unit.',`${total} ÷ ${p+q+1} = ${u}`],...(diff?[['Find the difference in units.',`${p} − ${q} = ${p-q}`] as [string,string],['Multiply.',`${p-q} × ${u} = ${ans}`] as [string,string]]:[[`${c} has 1 unit.`,`1 × ${u} = ${u}`] as [string,string]])],
    slips:[diff?{value:u,slip:'gave 1 unit',say:'That is 1 unit. Find how many units more.'}:{value:p*u,slip:'gave the biggest share',say:`That is ${a}'s share. ${c} has 1 unit.`},{value:total/(p+q),slip:'forgot one share',say:`Count ${c}'s unit too.`}]});
  }},
 {id:'p3-ages-future-total',family:'ratio:F004',from:[46534],title:'Ages now from a total later',objective:'Take away the years that pass to find two ages now.',skillIds:[MUL,DIV,AS],
  make:m=>{
   const v=m.variant(2),k=m.r.pick([3,4,5]),child=m.r.int(k===3?9:7,k===5?9:11),par=k*child,t=m.r.int(2,9),total=par+child+2*t,kid=m.r.pick(['Ben','Mei','Ravi','Siti','Jun','Hana']),adult=m.r.pick(['mother','father','aunt','uncle']);
   const now=total-2*t;
   return m.ask({ask:v?`How old is ${kid}'s ${adult} now?`:`How old is ${kid} now?`,answer:v?par:child,unit:'years old',context:[`Now, ${kid}'s ${adult} is ${k} times as old as ${kid}.`,`In ${t} years, their total age will be ${total} years.`],
    clue:'Each person gets older. So the total grows twice as fast.',start:`Find the total age now. Two people each add ${t} years.`,
    steps:[['Find the years added to the total.',`${t} × 2 = ${2*t}`],['Find the total age now.',`${total} − ${2*t} = ${now}`],[`${kid} is 1 unit.`,`${now} ÷ ${k+1} = ${child}`],...(v?[[`The ${adult} is ${k} units.`,`${k} × ${child} = ${par}`] as [string,string]]:[])],
    slips:[{value:v?child:par,slip:'gave the other person',say:'Check whose age the question asks for.'},{value:(total-t)/(k+1),slip:'took away the years only once',say:'Both people get older. Take away the years twice.'}]});
  }},
 {id:'p3-ages-shift-time',family:'time:F010',from:[28963,55024],title:'Ages in the past and future',objective:'Add or take away the same years from each age.',skillIds:[AS],
  make:m=>{
   const v=m.variant(3),[a,b]=two(m.r);
   if(v===1){
    const x=m.r.int(8,15),y=m.r.int(8,16),t=m.r.int(2,6),ans=x+y-2*t;
    return m.ask({ask:`What was their total age ${t} years ago?`,answer:ans,unit:'years',context:[`${a} is ${x} years old now. ${b} is ${y} years old now.`],
     clue:'Both children were younger by the same number of years.',start:`Find each age ${t} years ago.`,
     steps:[[`Find ${a}'s age then.`,`${x} − ${t} = ${x-t}`],[`Find ${b}'s age then.`,`${y} − ${t} = ${y-t}`],['Add the two ages.',`${x-t} + ${y-t} = ${ans}`]],
     slips:[{value:x+y-t,slip:'took away the years only once',say:'Each child was younger. Take away the years for both.'},{value:x+y,slip:'added the ages now',say:'Those are the ages now. Go back in time first.'}]});
   }
   const x=m.r.int(18,35),then=m.r.int(4,9),ago=m.r.int(2,7),now=then+ago,target=now+m.r.int(5,20);
   if(v===2){
    const y=m.r.int(6,14),t=m.r.int(3,9),age=m.r.int(y+t+3,y+t+20),ans=age-t;
    return m.ask({ask:`How old is ${a} now?`,answer:ans,unit:'years old',context:[`${b} is ${y} years old now.`,`In ${t} years, ${a} and ${b} will have a total age of ${age+y+t} years.`],
     clue:`Find ${b}'s age at that later time first.`,start:`Work out how old ${b} will be in ${t} years.`,
     steps:[[`Find ${b}'s age later.`,`${y} + ${t} = ${y+t}`],[`Find ${a}'s age later.`,`${age+y+t} − ${y+t} = ${age}`],['Go back to now.',`${age} − ${t} = ${ans}`]],
     slips:[{value:age,slip:'gave the later age',say:'That is the age later. Take away the years.'},{value:age+t,slip:'added the years',say:'Now is earlier than that. Take away the years.'}]});
   }
   const ans=x+target-now;
   return m.ask({ask:`How old will ${a} be when ${b} is ${target} years old?`,answer:ans,unit:'years old',context:[`${a} is ${x} years old now.`,`${ago} years ago, ${b} was ${then} years old.`],
    clue:'Find how old the second person is now. Then count the years to go.',start:`Find ${b}'s age now: ${then} + ${ago}.`,
    steps:[[`Find ${b}'s age now.`,`${then} + ${ago} = ${now}`],[`Count the years until ${b} is ${target}.`,`${target} − ${now} = ${target-now}`],[`Add those years to ${a}'s age.`,`${x} + ${target-now} = ${ans}`]],
    slips:[{value:x+target-then,slip:'counted from the past age',say:`${b} is older now than ${then}. Find the age now first.`}]});
  }},
 {id:'p3-money-multiple-offset',family:'money:F014',from:[41994,13098],title:'Times as much, then more or less',objective:'Multiply an amount and then add an extra or take away a shortfall.',skillIds:[MUL,AS,'P3.S.MONEY.01'],
  make:m=>{
   const v=m.variant(2),[a,b]=two(m.r),k=m.r.pick([2,3,4]);
   if(!v){
    const p=m.r.int(15,150),extra=m.r.int(5,60),ans=k*p+extra;
    const [cheap,dear]=m.r.pick([['chair','table'],['bag','coat'],['lamp','desk'],['ball','tent'],['fan','bed']]);
    return m.ask({ask:`How much does the ${dear} cost?`,answer:ans,unit:'$',context:[`A ${cheap} costs $${p}.`,`A ${dear} costs $${extra} more than ${k} ${cheap}s.`],
     clue:'Find the cost of the equal groups first. Then add the extra.',start:`Find the cost of ${k} ${cheap}s.`,
     steps:[[`Find the cost of ${k} ${cheap}s.`,`${k} × $${p} = $${k*p}`],['Add the extra.',`$${k*p} + $${extra} = $${ans}`]],
     slips:[{value:p+extra,slip:'did not multiply',say:`The extra is added to ${k} ${cheap}s, not to one.`},{value:k*p-extra,slip:'took away the extra',say:'"More than" means you add.'}]});
   }
   const p=m.r.int(120,600),less=m.r.int(3,Math.floor(p*(k-1)/10)-1)*5,c=m.r.pick(['Lina','Farid','Kumar','Jia Hui']),second=k*p,third=second-less,ans=third-p;
   return m.pair({ask:`(a) How much money did ${b} spend? (b) How much more did ${c} spend than ${a}?`,context:[`${a} spent $${p}.`,`${b} spent ${timesWord(k)} as much as ${a}.`,`${c} spent $${less} less than ${b}.`],
    clue:`Work out ${b} first, then ${c}. Then compare.`,start:`Multiply $${p} by ${k}.`,
    steps:[[`(a) Find ${b}'s amount.`,`${k} × $${p} = $${num(second)}`],[`Find ${c}'s amount.`,`$${num(second)} − $${less} = $${num(third)}`],[`(b) Compare with ${a}.`,`$${num(third)} − $${p} = $${num(ans)}`]]},[second,ans],[`(a) ${b} ($)`,'(b) Difference ($)']);
  }},
 {id:'p3-shares-from-difference',family:'ratio:F001',from:[41491,46544],title:'Find a share from the difference',objective:'Use units to find an amount from how much more one has than the other.',skillIds:[MUL,DIV],
  make:m=>{
   const v=m.variant(2),k=m.r.pick([3,4,5,6]),u=m.r.int(12,90),diff=(k-1)*u,ans=v?k*u:u;
   const [few,many,place]=m.r.pick([['boys','girls','in a library'],['adults','children','at a zoo'],['red beads','blue beads','in a box'],['pears','apples','at a stall']]);
   const asked=v?many:few;
   return m.ask({ask:`How many ${asked} are there?`,answer:ans,unit:asked,context:[`There are ${k} times as many ${many} as ${few} ${place}.`,`There are ${diff} more ${many} than ${few}.`],
    clue:'The difference is made of equal units.',start:`Draw 1 unit for ${few} and ${k} units for ${many}.`,
    steps:[['Find how many units more.',`${k} − 1 = ${k-1}`],['Find 1 unit.',`${diff} ÷ ${k-1} = ${u}`],...(v?[[`The ${many} are ${k} units.`,`${k} × ${u} = ${ans}`] as [string,string]]:[])],
    slips:[{value:v?u:k*u,slip:'gave the other group',say:'Check which group the question asks for.'},{value:diff/k,slip:'divided by the wrong number of units',say:'The difference is one unit less than the bigger group.'}]});
  }},
];
export default define(3,PATTERNS);
