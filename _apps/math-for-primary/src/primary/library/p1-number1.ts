import {define,type Pattern} from './define';
import {figure,table,rect,type FigureItem,type Pt} from './figure';
import {NAMES,two} from '../core/kit';

/** Primary 1 question types, second set: comparing parts, equal groups, positions and lengths. */
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const ordNum=(n:number)=>`${n}${n===1?'st':n===2?'nd':n===3?'rd':'th'}`;
const LETTERS=['A','B','C','D'];

const PATTERNS:Pattern[]=[
 {id:'p1-compare-parts',family:'four-operations:F039',from:[6253],title:'Compare the two parts of a group',objective:'Take one known part away from a whole to find the other part, then compare the two parts.',skillIds:['P1.S.AS.02','P1.S.AS.04'],
  make:m=>{
   const set=m.r.pick([{w:'children',a:'girls',b:'boys'},{w:'balloons',a:'red',b:'blue'},{w:'beads',a:'white',b:'black'},{w:'flowers',a:'roses',b:'tulips'},{w:'birds',a:'sparrows',b:'doves'}]);
   const [whole,small,big]=m.until(()=>{const w=m.r.int(11,20),a=m.r.int(2,8);return [w,a,w-a];},([w,a,b])=>b>a+1&&w-2*a>=2).map(Number);
   const swap=m.variant(2)===1,[x,y]=swap?[set.b,set.a]:[set.a,set.b];
   const known=swap?big:small,more=m.variant(4)<2;
   const diff=Math.abs(big-small),ask=more?`How many more ${set.b} than ${set.a} are there?`:`How many fewer ${set.a} than ${set.b} are there?`;
   return m.ask({ask,answer:diff,context:[`There are ${whole} ${set.w}. ${known} of them are ${x}. The rest are ${y}.`],
    clue:'First find the other part. Then find how much bigger one part is than the other.',start:`Take ${known} away from ${whole} to find how many are ${y}.`,
    steps:[[`Find how many are ${y}.`,`${whole} − ${known} = ${whole-known}`],[`Compare ${big} with ${small}.`,`${big} − ${small} = ${diff}`]],
    slips:[{value:whole-known,slip:`the number of ${y} was given`,say:`That is the number of ${y}. Now compare it with the number of ${x}.`},{value:whole,slip:'the whole was given',say:'That is the whole. Compare the two parts instead.'}]});
  }},
 {id:'p1-wrong-sentence',family:'four-operations:F008',from:[27132],title:'Which comparison sentence is wrong?',objective:'Check sentences about “more than”, “less than” and “the difference” and find the one that is wrong.',skillIds:['P1.S.AS.02','P1.S.WN.04'],
  make:m=>{
   const kinds=m.r.shuffle(['more','less','diff']),bad=m.r.int(0,2),flip=m.variant(2)===1;
   const lines=kinds.map((k,i)=>{
    const lo=m.r.int(4,15),n=m.r.int(2,8),hi=lo+n,wrong=i===bad;
    const nn=wrong&&!(flip&&k!=='diff')?n+m.r.pick([-1,1,2]):n,shown=Math.max(1,nn);
    if(k==='more')return wrong&&flip?`${lo} is ${n} more than ${hi}.`:`${hi} is ${wrong?shown:n} more than ${lo}.`;
    if(k==='less')return wrong&&flip?`${hi} is ${n} less than ${lo}.`:`${lo} is ${wrong?shown:n} less than ${hi}.`;
    return `The difference between ${lo} and ${hi} is ${wrong?shown:n}.`;
   });
   const bads=lines.map(l=>{const d=l.replace(/\.$/,'').match(/\d+/g)!.map(Number);const t=/more/.test(l)?d[0]-d[2]===d[1]:/less/.test(l)?d[2]-d[0]===d[1]:Math.abs(d[0]-d[1])===d[2];return !t;});
   if(bads.filter(Boolean).length!==1)throw Error('not exactly one wrong sentence');
   const L=LETTERS.slice(0,3);
   return m.choose({ask:'Which sentence is wrong?',answer:L[bad],context:lines.map((l,i)=>`Sentence ${L[i]}: “${l}”`),clue:'Check each sentence. “More than” and “less than” show which number is bigger. “Difference” is the gap between two numbers.',start:'Take Sentence A. Find which number is bigger, then work out the gap.',
    steps:[['Check each sentence by finding the gap between its two numbers.'],...lines.map((_,i):[string,string?]=>[`Sentence ${L[i]} is ${i===bad?'wrong':'right'}.`]),[`The wrong sentence is ${L[bad]}.`]]},L);
  }},
 {id:'p1-remove-one-group',family:'four-operations:F032',from:[10776],title:'How many are left after giving away one group?',objective:'Find the total in equal groups, then take away one whole group.',skillIds:['P1.S.MD.01','P1.S.AS.02'],
  make:m=>{
   const [box,thing,boxes]=m.r.pick([['bucket','ball','buckets'],['box','pencil','boxes'],['bag','marble','bags'],['plate','cookie','plates'],['tray','cup','trays']]),[who,other]=two(m.r);
   const [g,s]=m.until(()=>[m.r.int(3,8),m.r.int(2,5)],([g,s])=>g*s<=40&&g*s>=12),whole=m.variant(2)===0;
   const left=(g-1)*s,total=g*s,sender=other;
   return m.ask({ask:`How many ${thing}s does ${who} have left?`,answer:left,unit:`${thing}s`,
    context:[`${who} has ${g} ${boxes}. There are ${s} ${thing}s in each ${box}.`,whole?`${who} gives one ${box} to ${sender}.`:`${who} gives ${s} ${thing}s to ${sender}.`],
    clue:'Giving away one whole group leaves one fewer group.',start:`${who} had ${g} groups of ${s}. How many groups are left after one is given away?`,
    steps:[...(whole?[]:[[`${s} ${thing}s is the same as one whole ${box}.`] as [string]]),[`Find how many ${boxes} are left.`,`${g} − 1 = ${g-1}`],[`Find how many ${thing}s are in ${g-1} ${g-1===1?box:boxes}.`,`${g-1} × ${s} = ${left}`],[`${who} has ${left} ${thing}s left.`]],
    slips:[{value:total,slip:'nothing was taken away',say:`That is how many ${who} had at first. Take away the ones given away.`},{value:g-1+s,slip:'the groups were added, not multiplied',say:`Find ${g-1} groups of ${s} with multiplication, not addition.`},{value:left+s,slip:'the groups left were not worked out correctly',say:`After giving away one ${box}, ${g-1} ${g-1===1?box:boxes} are left.`}]});
  }},
 {id:'p1-last-shape',family:'whole-numbers:F026',from:[10735],title:'Read the number on a shape in a row',objective:'Find the first, last or next-to-last shape in a row and read its number.',skillIds:['P1.S.WN.06','P1.S.WN.01'],
  make:m=>{
   const n=m.r.int(4,6),vals=m.r.shuffle(Array.from({length:30},(_,i)=>i+2)).slice(0,n),v=m.variant(3),square=m.r.pick([true,false]);
   const sym=square?'■':'●',tiles=vals.map(x=>`${sym} ${x}`);
   const idx=v===0?n-1:v===1?0:n-2,where=['the last shape','the first shape','the shape just before the last shape'][v===0?0:v===1?1:2];
   return m.ask({ask:`What is the number on ${where}?`,answer:vals[idx],context:['The shapes are in a row. Read them from left to right. The first shape is on the left.'],
    picture:{type:'pattern',items:tiles},
    clue:'Find the shape the question asks for. Then read the number on it.',start:v===0?'The last shape is the one at the far right.':v===1?'The first shape is the one at the far left.':'Find the last shape. Then move one shape to the left.',
    steps:[[`Find ${where}.`],[`Read its number: ${vals[idx]}.`]],
    slips:[{value:vals[n-1-(v===0?1:0)],slip:'the wrong shape was read',say:'Check which shape the question asks for and read that one.'},{value:n,slip:'the shapes were counted instead',say:'Read the number written on the shape. Do not count the shapes.'}]});
  }},
 {id:'p1-complete-groups',family:'whole-numbers:F033',from:[30963],title:'Count the complete groups and the ones left over',objective:'Take a number of items at a time to make complete groups and find how many are left over.',skillIds:['P1.S.MD.02'],
  make:m=>{
   const [s,t]=m.until(()=>[m.r.int(2,5),m.r.int(7,19)],([s,t])=>t>=2*s+1&&(m.variant(2)?t%s!==0:true)),groups=Math.floor(t/s),left=t%s,mark=m.r.pick(['★','●','■','♥']),who=m.r.pick(NAMES);
   return m.pair({ask:'(a) How many complete groups are there? (b) How many are not in a group?',context:[`${who} circles the ${mark}s. Each group has ${s} ${mark}s. ${who} starts from the left and makes as many complete groups as possible.`],
    picture:table(`The ${mark}s`,['Shapes'],[[Array(t).fill(mark).join(' ')]]),
    clue:'Count out the same number each time. Keep going until there are too few for another group.',start:`Count ${s} ${mark}s and make the first group. Then count ${s} more.`,
    steps:[[`Take away ${s} each time until fewer than ${s} are left.`,`${groups} groups of ${s} = ${groups*s}`],[`Find how many are left over.`,`${t} − ${groups*s} = ${left}`],[`There are ${groups} complete groups and ${left} left over.`]]},[groups,left],['(a) Complete groups','(b) Left over']);
  }},
 {id:'p1-colour-quota',family:'whole-numbers:F032',from:[40545],title:'How many more must be coloured?',objective:'Compare how many are coloured with how many must be coloured, for two kinds of shape.',skillIds:['P1.S.WN.01','P1.S.AS.02'],
  make:m=>{
   const n1=m.r.int(8,10),n2=m.r.int(6,9),t1=m.r.int(5,n1-1),t2=m.r.int(3,n2-1),c1=m.r.int(1,t1-1),c2=m.r.int(0,t2-1),rows=[[n1,c1],[n2,c2]];
   const items:FigureItem[]=rows.flatMap(([n,c],r)=>[{k:'text' as const,at:[-3,-r*3] as Pt,t:r?'Squares':'Circles'},...Array.from({length:n},(_,i)=>r?{k:'poly' as const,p:rect(i*2.4,-r*3-.9,1.8,1.8),fill:(i<c?'c':'paper') as 'c'|'paper'}:{k:'circle' as const,c:[i*2.4+.9,0] as Pt,r:.9,fill:(i<c?'c':'paper') as 'c'|'paper'})]);
   const a=t1-c1,b=t2-c2;
   return m.pair({ask:'(a) How many more circles must be coloured? (b) How many more squares must be coloured?',context:[`Sam must colour ${t1} circles and ${t2} squares altogether. Some are coloured blue already.`],
    picture:figure(`A row of ${n1} circles and a row of ${n2} squares. Some of each are coloured blue.`,items),clue:'Count the shapes already coloured. Then find how many more are needed to reach the number to colour.',start:'Count the blue circles first. Then count the blue squares.',
    steps:[['Count the coloured circles and squares.',`${c1} circles, ${c2} squares`],['(a) Find how many more circles.',`${t1} − ${c1} = ${a}`],['(b) Find how many more squares.',`${t2} − ${c2} = ${b}`]]},[a,b],['(a) Circles','(b) Squares']);
  }},
 {id:'p1-position-between',family:'whole-numbers:F034',from:[26581],title:'Before, between or after?',objective:'Use the words before, between and after to say where one thing stands compared with two others.',skillIds:['P1.S.WN.06'],
  make:m=>{
   const n=m.r.int(3,5),pool=m.r.shuffle(['cat','dog','bird','fish','rabbit','duck','frog','hen']).slice(0,n),pos=m.r.shuffle(Array.from({length:n},(_,i)=>i)).slice(0,3),[t,r1,r2]=pos;
   const lo=Math.min(r1,r2),hi=Math.max(r1,r2),word=t<lo?'before':t>hi?'after':'between';
   return m.choose({ask:'Choose the word that fits the blank.',context:[`The animals stand in a line. The 1st animal is on the left.`,`The ${pool[t]} is ___ the ${pool[r1]} and the ${pool[r2]}.`],
    picture:table('Animals in a line',['1st','2nd','3rd','4th','5th'].slice(0,n),[pool]),answer:word,
    clue:'Find all three animals in the line. “Before” is further to the left than both. “After” is further to the right than both.',start:`Find the ${pool[r1]} and the ${pool[r2]}. Then find the ${pool[t]}.`,
    steps:[[`Find the places.`,`${pool[t]} is ${ordNum(t+1)}, ${pool[r1]} is ${ordNum(r1+1)}, ${pool[r2]} is ${ordNum(r2+1)}`],[`The ${pool[t]} is ${word} the other two.`]]},['before','between','after']);
  }},
 {id:'p1-queue-leaves',family:'whole-numbers:F035',from:[26585],title:'What place in the queue after some leave?',objective:'Count how many people ahead of someone leave and work out the new place in the queue.',skillIds:['P1.S.WN.06','P1.S.AS.02'],
  make:m=>{
   const who=m.r.pick(NAMES),p=m.r.int(5,9),k=m.r.int(1,3),trap=m.variant(2)===1,ahead=m.r.shuffle(Array.from({length:p-1},(_,i)=>i+1)).slice(0,trap?Math.max(1,k-1):k).sort((a,b)=>a-b);
   const behind=trap?[m.r.int(p+1,10)]:[],leave=[...ahead,...behind],c=ahead.length,np=p-c;
   const txt=leave.map(x=>`the ${ordNum(x)} person`);const said=txt.length===1?txt[0]:`${txt.slice(0,-1).join(', ')} and ${txt.at(-1)}`;
   return m.choose({ask:`In which place is ${who} now? Choose the answer in words.`,answer:ORD[np-1],context:[`${who} is ${ordNum(p)} in a queue. ${said[0].toUpperCase()+said.slice(1)} ${leave.length===1?'leaves':'leave'} the queue.`],
    clue:'Only people in front of the child change the child’s place. Count how many of them leave.',start:`Look at each person who leaves. Is that place before ${who}’s place or after it?`,
    steps:[[`Count the people who leave from in front of ${who}.`,`${ahead.map(ordNum).join(', ')}: ${c}`],[`Take that many away from ${who}’s place.`,`${p} − ${c} = ${np}`],[`${who} is now ${ORD[np-1]}.`]],
    slips:[{value:ORD[p-1],slip:'the place did not change',say:`People in front of ${who} left, so ${who} moves forward.`},{value:ORD[Math.max(0,p-leave.length-1)],slip:'a person behind was counted',say:`Only people in front of ${who} change ${who}’s place.`}]},[ORD[p-1],ORD[Math.max(0,p-leave.length-1)],ORD[np],ORD[np-2]??ORD[np+1]].filter(x=>x!==ORD[np-1]));
  }},
 {id:'p1-arrow-lengths',family:'new:arrow-lengths',from:[13776],title:'Which arrow is shortest, longest or as long?',objective:'Compare arrows drawn on a grid and find the shortest, the longest or the one with the same length.',skillIds:['P1.S.LENGTH.01'],
  make:m=>{
   const v=m.variant(3),three=m.r.shuffle([2,3,4,5,6,7,8,9]).slice(0,3),ls=v===2?m.r.shuffle([...three,m.r.pick(three)]):[...three,m.r.pick([2,3,4,5,6,7,8,9].filter(x=>!three.includes(x)))];
   const starts=ls.map(l=>m.r.int(0,10-l));
   const items:FigureItem[]=[...Array.from({length:11},(_,i)=>({k:'line' as const,p:[[i,.5],[i,-6.5]] as Pt[],thin:true})),...ls.flatMap((l,i)=>[{k:'line' as const,p:[[starts[i],-i*2],[starts[i]+l,-i*2]] as Pt[],arrow:true},{k:'text' as const,at:[-1.2,-i*2] as Pt,t:LETTERS[i]}])];
   let ask:string,ans:number,pool=LETTERS;
   if(v===0){ask='Which arrow is the shortest?';ans=ls.indexOf(Math.min(...ls));}
   else if(v===1){ask='Which arrow is the longest?';ans=ls.indexOf(Math.max(...ls));}
   else{const a=m.until(()=>m.r.int(0,3),i=>ls.filter(x=>x===ls[i]).length===2);ask=`Which arrow is as long as Arrow ${LETTERS[a]}?`;ans=ls.findIndex((x,i)=>i!==a&&x===ls[a]);pool=LETTERS.filter((_,i)=>i!==a);}
   return m.choose({ask,answer:LETTERS[ans],picture:figure('Four arrows on a grid. Each arrow runs from left to right. Each square along the arrow is one unit.',items),clue:'Count the squares along each arrow, from its tail to its tip.',start:'Count the squares along Arrow A. Then count the squares along the others.',
    steps:[['Count the squares along each arrow.',ls.map((l,i)=>`${LETTERS[i]}: ${l}`).join(', ')],[`Arrow ${LETTERS[ans]} is the answer.`]]},pool);
  }},
];
export default define(1,PATTERNS);
