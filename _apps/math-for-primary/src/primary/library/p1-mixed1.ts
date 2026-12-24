import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {NAMES} from '../core/kit';

/** Primary 1 question types, mixed set: squares from cells, line sums, picture-graph comparisons, two-step stories and legs. */
const stars=(n:number)=>Array<string>(n).fill('★').join(' ');
const LEG=[
 {a:'cow',as:'cows',b:'chicken',bs:'chickens',x:4,y:2,place:'on a farm',what:'animals',part:'legs'},
 {a:'dog',as:'dogs',b:'bird',bs:'birds',x:4,y:2,place:'in a park',what:'animals',part:'legs'},
 {a:'car',as:'cars',b:'bicycle',bs:'bicycles',x:4,y:2,place:'in a car park',what:'vehicles',part:'wheels'},
 {a:'tricycle',as:'tricycles',b:'bicycle',bs:'bicycles',x:3,y:2,place:'at a shop',what:'vehicles',part:'wheels'},
];

const PATTERNS:Pattern[]=[
 {id:'p1-enclosing-square',family:'geometry-shapes:F006',from:[41155],title:'Make the smallest square from squares',objective:'Find how many more small squares are needed to turn a staircase of squares into the smallest square that holds it.',skillIds:['P1.S.SHAPE.02'],
  make:m=>{
   const [rows,count,side]=m.until(()=>{
    const w=m.r.int(3,5),h=m.r.int(2,5),rs=Array.from({length:h},()=>m.r.int(1,w));
    rs[m.r.int(0,h-1)]=w;
    return [rs,rs.reduce((a,b)=>a+b,0),Math.max(w,h)] as [number[],number,number];
   },([,c,s])=>s*s-c>=2&&c>=5);
   const items:FigureItem[]=[];
   rows.forEach((len,i)=>{for(let x=0;x<len;x++)items.push({k:'poly',p:rect(x,rows.length-1-i,1,1),fill:'a'});});
   const label=`A figure made of ${count} small squares in ${rows.length} rows. From the top, the rows have ${rows.join(', ')} squares. Every row starts at the left edge.`;
   const total=m.variant(2)===0;
   return m.ask({ask:total?'How many small squares are in the smallest square that can hold this figure?':'How many more small squares must be added to make the smallest possible square?',answer:total?side*side:side*side-count,unit:'squares',
    context:['The figure is made of small squares of the same size.'],picture:figure(label,items),
    clue:'The smallest square is as long and as tall as the longest side of the figure.',
    start:`Count how many squares are in the longest row, and how many rows there are. The bigger of the two is the side of the square.`,
    steps:[['Find the side of the smallest square.',`The biggest of ${Math.max(...rows)} and ${rows.length} is ${side}`],['Find how many squares make a square of that size.',`${side} × ${side} = ${side*side}`],...(total?[]:[[`The figure already has ${count} squares. Take them away.`,`${side*side} − ${count} = ${side*side-count}`] as [string,string]])],
    slips:total?[{value:side,slip:'only the side was given',say:'That is the number of squares along one side. Count all the squares in the big square.'},{value:side*side-count,slip:'the squares still needed were given',say:'That is how many more are needed. Add the squares already there.'}]
     :[{value:side*side,slip:'the whole square was counted',say:'That is all the squares in the big square. Take away the ones already in the figure.'},{value:side,slip:'only the side was given',say:'That is the number of squares along one side. Count all the squares in the big square.'}]});
  }},
 {id:'p1-line-sum-cross',family:'patterns:F003',from:[46569],title:'Numbers on two crossing lines',objective:'Place numbers on two crossing lines so each line adds up to the same total, and find the number in a circle.',skillIds:['P1.S.AS.01','P1.S.AS.03'],
  make:m=>{
   const a=m.r.int(1,4),set=[0,1,2,3,4].map(i=>a+i),total=set.reduce((s,x)=>s+x,0),c=m.r.pick([a,a+2,a+4]),S=(total+c)/2;
   const pairs:number[][]=c===a+2?[[a,a+4],[a+1,a+3]]:c===a?[[a+1,a+4],[a+2,a+3]]:[[a,a+3],[a+1,a+2]];
   const where:Pt[]=[[-2,0],[0,0],[2,0],[0,2],[0,-2]],v=m.variant(2)===0;
   const h=m.r.shuffle(pairs[0]),w=m.r.shuffle(pairs[1]),vals=[h[0],c,h[1],w[0],w[1]];
   const items:FigureItem[]=[{k:'line',p:[[-2,0],[2,0]]},{k:'line',p:[[0,-2],[0,2]]}];
   let asked:number,shown:string[]=vals.map(()=>'');
   if(v){asked=1;shown=['','?','','',''];}
   else{const known=m.r.pick([0,2,3,4]),line=known<3?[0,2]:[3,4];asked=line.find(x=>x!==known)!;shown[1]=String(c);shown[known]=String(vals[known]);shown[asked]='?';}
   where.forEach((p,i)=>{items.push({k:'circle',c:p,r:.45,fill:'paper'});if(shown[i])items.push({k:'text',at:p,t:shown[i]});});
   const list=set.join(', '),ans=vals[asked];
   const spot=['left','centre','right','top','bottom'],says=shown.map((t,i)=>`${spot[i]} ${t===''?'empty':t==='?'?'a question mark':t}`);
   const label=`Two lines cross at the centre circle, and each line has 3 circles. The circles are: ${says.join(', ')}.`;
   return m.ask({ask:v?'Which number goes in the centre circle, the one with a question mark?':'Which number goes in the circle with a question mark?',answer:ans,
    context:[`The numbers ${list} are put in the 5 circles, one in each circle.`,`The 3 numbers on each line add up to ${S}.`],picture:figure(label,items),
    clue:v?'The centre circle is on both lines, so it is counted twice when you add the two lines.':'Add the two numbers you know on the line. Then see what is missing from the total.',
    start:v?`Add all 5 numbers: ${set.join(' + ')} = ${total}. Both lines add up to ${S}, so together they make ${S+S}.`:`The line adds up to ${S}. Find the two numbers already on it.`,
    steps:v?[['Add the 5 numbers.',`${set.join(' + ')} = ${total}`],['The two lines together make this total, but the centre number is counted twice.',`${S} + ${S} = ${2*S}`],['The extra amount is the centre number.',`${2*S} − ${total} = ${c}`]]
     :[['Find the two numbers already on the line.',`${c} and ${vals[asked===0?2:asked===2?0:asked===3?4:3]}`],['Add them.',`${c} + ${vals[asked===0?2:asked===2?0:asked===3?4:3]} = ${c+vals[asked===0?2:asked===2?0:asked===3?4:3]}`],['Take this away from the line total.',`${S} − ${c+vals[asked===0?2:asked===2?0:asked===3?4:3]} = ${ans}`]],
    slips:v?[{value:S,slip:'the line total was given',say:'That is what each line adds up to. Find the number that is counted twice.'}]:[{value:S-c,slip:'only the centre was taken from the line total',say:'Take away the other number on the line too.'}]});
  }},
 {id:'p1-legs-in-all',family:'patterns:F004',from:[66658],title:'Count all the legs or wheels',objective:'Use the number of each kind to find how many legs or wheels there are altogether.',skillIds:['P1.S.MD.01','P1.S.AS.01'],
  make:m=>{
   const s=m.r.pick(LEG),n=m.r.int(5,9),k=m.r.int(2,n-2),j=n-k,legs=k*s.x+j*s.y;
   const rep=(c:number,n2:number)=>Array<number>(n2).fill(c).join(' + ');
   return m.ask({ask:`How many ${s.part} do the ${s.as} and ${s.bs} have altogether?`,answer:legs,unit:s.part,
    context:[`There are ${n} ${s.what} ${s.place}. ${k} are ${s.as}. The rest are ${s.bs}.`,`Each ${s.a} has ${s.x} ${s.part}. Each ${s.b} has ${s.y} ${s.part}.`],
    clue:`Find how many of each kind there are. Then find the ${s.part} for each kind and add.`,start:`${n} − ${k} = ${j}, so there are ${j} ${s.bs}.`,
    steps:[[`Find how many ${s.bs} there are.`,`${n} − ${k} = ${j}`],[`Find the ${s.part} of the ${s.as}.`,`${rep(s.x,k)} = ${k*s.x}`],[`Find the ${s.part} of the ${s.bs}.`,`${rep(s.y,j)} = ${j*s.y}`],['Add them.',`${k*s.x} + ${j*s.y} = ${legs}`]],
    slips:[{value:k*s.x,slip:`only the ${s.as} were counted`,say:`That is for the ${s.as} only. Add the ${s.part} of the ${s.bs}.`},{value:k*s.x+k*s.y,slip:`the ${s.bs} were counted as ${k}`,say:`There are ${n} ${s.what}. Find how many are ${s.bs} first.`},{value:n*s.x,slip:`all of them were counted with the same number of ${s.part}`,say:`The ${s.as} and the ${s.bs} do not have the same number of ${s.part}.`}]});
  }},
 {id:'p1-graph-transfer-match',family:'data-graphs:F006',from:[14256],title:'Who will have the same number after giving some away?',objective:'Take some from one count and add them to another, then find whose count matches.',skillIds:['P1.S.GRAPH.01','P1.S.AS.02'],
  make:m=>{
   const thing=m.r.pick(['crayons','stickers','marbles','toy cars','badges']);
   const pick=m.until(()=>{
    const names=m.r.shuffle(NAMES).slice(0,4),cnt=names.map(()=>m.r.int(2,10)),k=m.r.int(1,3),to=m.r.int(1,3);
    return {names,cnt,k,to};
   },({cnt,k,to})=>{const g=cnt[0]-k;if(g<1)return false;const after=cnt.map((x,i)=>i===to?x+k:x);return after.slice(1).filter(x=>x===g).length===1&&cnt.slice(1).filter(x=>x===g).length<=1;});
   const {names,cnt,k,to}=pick,[giver,...others]=names,g=cnt[0]-k,after=cnt.map((x,i)=>i===to?x+k:x),ans=names[1+after.slice(1).indexOf(g)];
   const slips=others.map((n,i)=>({n,i:i+1})).filter(({n,i})=>n!==ans&&(cnt[i]===g||i===to)).map(({n,i})=>i===to?{value:n,slip:'the child who got some was not counted with more',say:`${n} gets ${k} more, so check ${n}'s new number.`}:{value:n,slip:'the number before the gift was used',say:`Check ${n}'s number again. It did not change, so compare it with what ${giver} has left.`});
   return m.choose({ask:`Who has as many ${thing} as ${giver} now?`,answer:ans,context:[`Each ★ stands for 1 ${thing.replace(/s$/,'')}.`,`${giver} gives ${k} ${k===1?thing.replace(/s$/,''):thing} to ${names[to]}.`],
    picture:table(`Number of ${thing}`,['Child',thing[0].toUpperCase()+thing.slice(1)],names.map((n,i)=>[n,stars(cnt[i])])),
    clue:`Work out how many ${giver} has left and how many ${names[to]} has now. Then compare with each child.`,start:`${giver} had ${cnt[0]}. ${giver} gives away ${k}.`,
    steps:[[`Find how many ${giver} has left.`,`${cnt[0]} − ${k} = ${g}`],[`Find how many ${names[to]} has now.`,`${cnt[to]} + ${k} = ${cnt[to]+k}`],[`Find who has ${g}.`],[`${ans} has ${g}.`]],slips},others);
  }},
 {id:'p1-graph-pair-and-third',family:'data-graphs:F009',from:[37256],title:'Two rows together compared with a third row',objective:'Add two rows of a picture graph, then find how much more or fewer the third row is.',skillIds:['P1.S.GRAPH.01','P1.S.AS.02'],
  make:m=>{
   const topic=m.r.pick([{h:'Favourite fruit',n:'pupils',f:'like',o:['apples','bananas','oranges','grapes','pears']},{h:'Favourite pet',n:'children',f:'like',o:['cats','dogs','rabbits','fish','birds']},{h:'Favourite game',n:'children',f:'like',o:['tag','hide and seek','ball games','skipping','marbles']}]);
   const labs=m.r.shuffle(topic.o).slice(0,3);
   const cnt=m.until(()=>[m.r.int(2,9),m.r.int(2,9),m.r.int(2,9)],([a,b,c])=>a+b-c>=2&&a+b-c<=9&&a+b<=16);
   const [a,b,c]=cnt,pair=`${labs[0]} and ${labs[1]}`,v=m.variant(3),diff=a+b-c;
   const pic=table(topic.h,['Choice','Number'],labs.map((l,i)=>[l[0].toUpperCase()+l.slice(1),stars(cnt[i])]));
   const ctx=[`Each ★ stands for 1 child. Each child chose one.`];
   const steps:[string,string?][]=[[`Count the ★ in each row. ${labs[0][0].toUpperCase()+labs[0].slice(1)} has ${a}, ${labs[1]} has ${b}, and ${labs[2]} has ${c}.`],[`Add the first two rows.`,`${a} + ${b} = ${a+b}`],[`Compare ${a+b} with ${c}.`,`${a+b} − ${c} = ${diff}`]];
   const common={context:ctx,picture:pic,clue:'Add the two rows first. Then find the difference between that total and the third row.',start:`Count the ★ in the rows for ${labs[0]} and ${labs[1]}, then add them.`,steps};
   if(v===2)return m.pair({ask:`(a) How many ${topic.n} ${topic.f} ${pair} altogether? (b) How many more ${topic.n} ${topic.f} ${pair} than ${labs[2]}?`,...common},[a+b,diff],['(a) Altogether','(b) How many more']);
   return m.ask({ask:v===0?`How many more ${topic.n} ${topic.f} ${pair} than ${labs[2]}?`:`How many fewer ${topic.n} ${topic.f} ${labs[2]} than ${pair}?`,answer:diff,unit:topic.n,...common,
    slips:[{value:a+b,slip:'the two rows were added but not compared with the third',say:`That is the total for ${pair}. Now find how much more it is than ${labs[2]}.`},{value:Math.abs(a-c)+b,slip:'the rows were not combined in the right way',say:`Add ${labs[0]} and ${labs[1]} first. Then take away ${labs[2]}.`}]});
  }},
];
export default define(1,PATTERNS);
