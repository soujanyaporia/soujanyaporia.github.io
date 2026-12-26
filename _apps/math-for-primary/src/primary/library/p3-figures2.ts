import {define,type Pattern} from './define';
import {figure,rect,table,type FigureItem,type Pt} from './figure';
import {two,type Slip} from '../core/kit';

const WN3='P3.S.WN.03',MD3='P3.S.MD.03',AS='P3.S.AS.01',LINES='P3.S.LINES.01',SHAPE='P1.S.SHAPE.01';
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const ord=(n:number)=>{const t=n%100,u=n%10;return `${n}${t>=11&&t<=13?'th':u===1?'st':u===2?'nd':u===3?'rd':'th'}`;};
const minPeriod=(a:string[])=>{for(let p=1;p<a.length;p++)if(a.every((x,i)=>i+p>=a.length||a[i+p]===x))return p;return a.length;};

const KINDS=['circle','triangle','square'];
const KIND_FILL:Record<string,'a'|'b'|'c'>={circle:'a',triangle:'b',square:'c'};
const shapeAt=(kind:string,x:number,y:number,fill:'a'|'b'|'c'|'d'):FigureItem=>kind==='circle'?{k:'circle',c:[x,y],r:.6,fill}
 :kind==='square'?{k:'poly',p:rect(x-.55,y-.55,1.1,1.1),fill}:{k:'poly',p:[[x-.65,y-.5],[x+.65,y-.5],[x,y+.65]],fill};

const LETTERS:Record<string,Pt[][]>={
 E:[[[0,0],[0,5]],[[0,5],[3,5]],[[0,2.5],[2.5,2.5]],[[0,0],[3,0]]],
 H:[[[0,0],[0,5]],[[3,0],[3,5]],[[0,2.5],[3,2.5]]],
 F:[[[0,0],[0,5]],[[0,5],[3,5]],[[0,2.5],[2.5,2.5]]],
 T:[[[0,5],[3,5]],[[1.5,0],[1.5,5]]],
 L:[[[0,0],[0,5]],[[0,0],[3,0]]],
 Z:[[[0,5],[3,5]],[[3,5],[0,0]],[[0,0],[3,0]]],
 N:[[[0,0],[0,5]],[[0,5],[3,0]],[[3,0],[3,5]]],
};

const WORDS=['MANGO','PLANET','FRIEND','ORANGE','HOUSE','TIGER','LEMON','CAMEL','DURIAN','PARROT'];
const COLOURS=['red','blue','yellow','green','white','pink','purple'];

/** Patterns, shapes and lines: repeating items, doubling, shared corners and sequences. */
const PATTERNS:Pattern[]=[
 {id:'p3-cycle-far-item',family:'read:p3-002',from:[90121,94865],title:'Find an item far along a repeating pattern',objective:'Find the group that repeats, divide the position by its size and use the remainder to name the item or the total.',skillIds:[WN3,MD3],
  make:m=>{
   const v=m.variant(5),[who]=two(m.r);
   if(v===3){
    const L=m.r.int(3,4),block=m.r.shuffle(range(9).map(i=>i+1)).slice(0,L),shown=2*L+m.r.int(1,L-1),N=m.r.int(shown+4,46),q=Math.floor(N/L),rem=N%L,S=sum(block),pre=block.slice(0,rem),p=sum(pre);
    const seq=range(shown).map(i=>block[i%L]);
    return m.ask({ask:`What is the sum of the first ${N} numbers in the pattern?`,answer:q*S+p,context:['A group of numbers repeats again and again in this pattern.'],show:seq.join(', ')+', …',
     clue:'Add one whole group, find how many whole groups there are, then deal with the numbers left over.',start:`Add the numbers in one group: ${block.join(' + ')}.`,
     steps:[['Add the numbers in one group.',`${block.join(' + ')} = ${S}`],['Find the number of whole groups and the numbers left over.',`${N} ÷ ${L} = ${q} remainder ${rem}`],['Add all the whole groups.',`${q} × ${S} = ${q*S}`],
      ...(rem?[['Add the numbers left over at the start of the next group.',`${pre.join(' + ')} = ${p}`] as [string,string]]:[]),['Add them together.',`${q*S} + ${p} = ${q*S+p}`]],
     slips:[{value:q*S,slip:'the numbers left over were not added',say:`There ${rem===1?'is 1 more number':`are ${rem} more numbers`} after the whole groups. Add ${rem===1?'it':'them'} too.`},{value:(q+1)*S,slip:'the last group was counted whole',say:'The last group is not complete. Add only the numbers that are there.'}].filter(()=>rem>0)});
   }
   if(v===4){
    const L=m.r.int(4,5),block='ABCDE'.split('').slice(0,L),hole=m.r.int(L+1,2*L-2),seq=range(3*L).map(i=>block[i%L]),ans=seq[hole],shown=seq.map((x,i)=>i===hole?'☐':x);
    return m.choose({ask:'Which letter goes in the box?',answer:ans,context:['The letters follow a pattern that repeats.'],show:shown.join(' '),
     clue:'Find the group of letters that repeats, then look at the same place in another group.',start:`The group starts with ${block[0]} and ends with ${block[L-1]}.`,
     steps:[['Find the group that repeats.',block.join(' ')],[`The box is in place ${hole%L+1} of its group.`,`Place ${hole%L+1} is ${ans}`]],
     slips:block.filter(x=>x!==ans).map(x=>s(x,'a different place in the group was used','Count along the group to the place that the box is in.'))},block.filter(x=>x!==ans));
   }
   const L=v===0?m.r.int(3,4):m.r.int(3,5),shownR=m.r.int(1,L-1);
   const block:string[]=v===0?m.until(()=>range(L).map(()=>m.r.pick(KINDS)),b=>new Set(b).size>=2&&minPeriod([...b,...b,...b.slice(0,shownR)])===L)
    :v===1?m.r.shuffle(COLOURS).slice(0,L):m.r.pick(WORDS).split('');
   const LL=v===2?block.length:L,shown=2*LL+(v===2?m.r.int(1,LL-1):shownR),n=m.r.int(shown+8,v===0?45:62),rem=n%LL,q=Math.floor(n/LL),ans=block[(n-1)%LL];
   const next=block[n%LL],prev=block[(n-2+LL)%LL];
   const seq=range(shown).map(i=>block[i%LL]);
   const noun=v===0?'shape':v===1?'lantern':'letter';
   const steps:[string,string][]=[['Find the group that repeats.',`${block.join(v===2?' ':', ')} (${LL} items)`],['Divide the position by the number of items in a group.',`${n} ÷ ${LL} = ${q} remainder ${rem}`],
    [rem?`The remainder is ${rem}, so the ${ord(n)} ${noun} is the same as the ${ord(rem)} ${noun} in the group.`:`The remainder is 0, so the ${ord(n)} ${noun} is the last one in the group.`,`${ord(rem||LL)} ${noun} = ${ans}`]];
   const slips=[s(next,'one place too far along the group','Check the remainder. Count only that many places along the group.'),s(prev,'one place too early in the group','Check the remainder. Count only that many places along the group.')];
   const wrong=block.filter(x=>x!==ans);
   const base={clue:'The same group repeats again and again. Use division to find where the position falls in the group.',start:`Find the group that repeats and count how many items it has: ${LL}.`,steps,slips};
   if(v===0){
    return m.choose({...base,ask:`What is the ${ord(n)} shape in the pattern?`,answer:ans,context:['Shapes are drawn in a row. The same group of shapes repeats again and again.'],
     picture:figure(`A row of ${shown} shapes: ${seq.join(', ')}. The pattern carries on in the same way.`,seq.map((k,i)=>shapeAt(k,i*1.5,0,KIND_FILL[k])))},KINDS.filter(x=>x!==ans));
   }
   if(v===1)return m.choose({...base,ask:`What is the colour of the ${ord(n)} lantern?`,answer:ans,context:[`${who} hung coloured lanterns in a straight line. The colours follow this pattern.`],show:seq.join(', ')+', …'},wrong);
   return m.choose({...base,ask:`What is the ${ord(n)} letter in the pattern?`,answer:ans,context:['The same group of letters repeats again and again.'],show:seq.join(' ')+' …'},[...new Set(wrong)]);
  }},
 {id:'p3-letter-line-pairs',family:'read:p3-006',from:[92869,108020],title:'Count pairs of parallel or perpendicular lines in letters',objective:'Think of each stroke of a capital letter as a straight line and count the pairs that are parallel or perpendicular.',skillIds:[LINES],
  make:m=>{
   const v=m.variant(3);
   const par:Record<string,number>={E:3,H:1,F:1,T:0,L:0,Z:1,N:1},perp:Record<string,number>={E:3,H:2,F:2,T:1,L:1};
   const draw=(ls:string[])=>ls.flatMap((l,i)=>LETTERS[l].map(st=>({k:'line' as const,p:st.map(([x,y])=>[x+i*5,y] as Pt)})));
   if(v===2){
    const [a,b]=m.until(()=>m.r.shuffle(Object.keys(par)).slice(0,2),l=>par[l[0]]+par[l[1]]>=2),total=par[a]+par[b];
    return m.ask({ask:`How many pairs of parallel lines are there in both letters together?`,answer:total,context:['Each stroke of a letter is a straight line. Count the pairs of strokes that are parallel in each letter, then add.'],
     picture:figure(`The capital letters ${a} and ${b} side by side, each drawn with straight strokes.`,draw([a,b])),
     clue:'Parallel lines go in the same direction and never meet. Count the pairs in one letter at a time.',start:`Look at the letter ${a} first. Which strokes go the same way?`,
     steps:[[`Count the pairs of parallel strokes in ${a}.`,`${a}: ${par[a]}`],[`Count the pairs of parallel strokes in ${b}.`,`${b}: ${par[b]}`],['Add them.',`${par[a]} + ${par[b]} = ${total}`]],
     slips:[{value:Math.max(par[a],par[b]),slip:'only one letter was counted',say:'Count the pairs in both letters, then add.'}]});
   }
   const perpV=v===1,l=m.r.pick(Object.keys(perpV?perp:par).filter(x=>(perpV?perp[x]:par[x])>0)),ans=perpV?perp[l]:par[l],strokes=LETTERS[l].length;
   return m.ask({ask:perpV?`How many pairs of perpendicular lines are there in the letter ${l}?`:`How many pairs of parallel lines are there in the letter ${l}?`,answer:ans,
    context:[`Each stroke of the letter is a straight line. ${perpV?'Perpendicular lines meet at a right angle.':'Parallel lines go in the same direction and never meet.'}`],
    picture:figure(`The capital letter ${l}, drawn with ${strokes} straight strokes.`,draw([l])),
    clue:perpV?'Two lines are perpendicular when one goes across and the other goes up and down.':'Parallel lines go in the same direction and never meet.',
    start:`Sort the ${strokes} strokes of ${l} by the way they go: across, up and down, or slanting.`,
    steps:[['Sort the strokes by direction.',`${strokes} strokes`],[perpV?'Pair each across stroke with each up-and-down stroke.':'Pair the strokes that go the same way.',`${l}: ${ans} pair${ans===1?'':'s'}`]],
    slips:[{value:strokes,slip:'the strokes were counted',say:'Count pairs of lines, not single strokes.'},...(!perpV&&perp[l]!==undefined?[{value:perp[l],slip:'pairs of perpendicular lines were counted',say:'Parallel lines go in the same direction. Count those pairs.'}]:[])]});
  }},
 {id:'p3-doubling-days',family:'read:p3-008',from:[55992,90392],title:'Amounts that double each day or week',objective:'Double the amount each period to find one period, a running total, or the period when a total is reached.',skillIds:[MD3,AS],
  make:m=>{
   // A child saves at most $64 in one day or week.
   const v=m.variant(4),[who]=two(m.r),[a,n]=m.until(()=>[m.r.pick([1,2,3,5]),m.r.int(4,7)],([a,n])=>a*2**(n-1)<=64),amt=(k:number)=>a*2**(k-1),tot=(k:number)=>a*(2**k-1);
   const per=v%2===0?'week':'day',perPl=per+'s',at=per==='day'?'on':'in';
   if(v===0)return m.ask({ask:`How much does ${who} save in the ${ord(n)} ${per}?`,answer:amt(n),unit:'dollars',context:[`${who} saves $${a} ${at} the 1st ${per}. ${at==='on'?'On':'In'} each ${per} after that, ${who} saves twice as much as ${at} the ${per} before.`],
    clue:'Double the amount each time, starting from the 1st one.',start:`The 1st ${per} is $${a}. The 2nd ${per} is 2 × $${a}.`,
    steps:range(n).map(i=>[i===0?`The 1st ${per}.`:`Double the ${ord(i)} ${per}.`,i===0?`$${a}`:`${amt(i)} × 2 = ${amt(i+1)}`] as [string,string]),
    slips:[{value:a*n,slip:'the same amount was added each time',say:'The amount doubles each time. It does not go up by the same amount.'},{value:amt(n-1),slip:'one doubling too few',say:`Keep doubling until you reach the ${ord(n)} ${per}.`}]});
   if(v===1){
    const th=m.r.pick(['hairbands','badges','bookmarks','paper cranes']),hi=m.r.int(5,6),b=m.r.int(2,hi-2),a2=m.r.pick([2,3,4,5]);
        return m.ask({ask:`How many more ${th} were made on the ${ord(hi)} day than on the ${ord(b)} day?`,answer:a2*2**(hi-1)-a2*2**(b-1),unit:th,
     context:[`${who} made ${th} for a sale. The number made each day is twice the number made on the day before.`],
     picture:table(`Number of ${th} made each day`,['Day','1st','2nd','3rd','4th','5th','6th'],[['Number made',a2,2*a2,'?','?','?','?']]),
     clue:'Double the number each day to fill in the table, then take away.',start:`The 1st day is ${a2} and the 2nd day is ${2*a2}. Keep doubling.`,
     steps:[['Fill in the days by doubling.',range(hi).map(i=>a2*2**i).join(', ')],[`Take away the number on the ${ord(b)} day from the number on the ${ord(hi)} day.`,`${a2*2**(hi-1)} − ${a2*2**(b-1)} = ${a2*2**(hi-1)-a2*2**(b-1)}`]],
     slips:[{value:a2*2**(hi-1),slip:'the number on the later day was given',say:'That is the number on one day. Find how many more than the other day.'}]});
   }
   if(v===2)return m.ask({ask:`How much does ${who} save altogether in the first ${n} days?`,answer:tot(n),unit:'dollars',context:[`${who} saves $${a} on the 1st day. On each day after that, ${who} saves twice as much as on the day before.`],
    clue:'Find the amount for each day by doubling, then add them all.',start:`The 1st day is $${a}. The 2nd day is $${2*a}.`,
    steps:[['Find the amount each day by doubling.',range(n).map(i=>amt(i+1)).join(', ')],['Add the amounts.',`${range(n).map(i=>amt(i+1)).join(' + ')} = ${tot(n)}`]],
    slips:[{value:amt(n),slip:'only the last day was given',say:`That is the amount on the ${ord(n)} day only. Add all ${n} days.`}]});
   return m.ask({ask:`How many ${perPl} does ${who} take to save $${tot(n)} in total?`,answer:n,unit:perPl,context:[`${who} saves $${a} ${at} the 1st ${per}. ${at==='on'?'On':'In'} each ${per} after that, ${who} saves twice as much as ${at} the ${per} before.`],
    clue:`Write the amount for each ${per} and keep adding until the total reaches the target.`,start:`After 1 ${per}, the total is $${a}. Work out the amount for the 2nd ${per} and add it on.`,
    steps:[['Find the total after each period.',range(n).map(i=>`$${tot(i+1)}`).join(', ')],[`The total is $${tot(n)} after ${n} ${perPl}.`,`${n} ${perPl}`]],
    slips:[{value:amt(n),slip:'the amount for one period was given',say:'That is the money saved in one period. Count the periods needed for the total.'},{value:n-1,slip:'one period too few',say:'Check that the total reaches the target exactly.'}]});
  }},
 {id:'p3-count-shape-kinds',family:'read:p3-028',from:[69174,69189],title:'Count the circles, triangles and squares in a picture',objective:'Count each kind of shape in a picture and add or compare the counts.',skillIds:[SHAPE],
  make:m=>{
   const v=m.variant(3);
   const {c,t,q}=m.until(()=>({c:m.r.int(3,12),t:m.r.int(2,5),q:m.r.int(2,5)}),x=>x.c+x.t+x.q<=20&&(v!==1||x.c>x.t+x.q)&&(v!==0||x.c!==x.t&&x.c!==x.q));
   const total=c+t+q,cols=6,rows=Math.ceil(total/cols)+1,cells=m.r.shuffle(range(cols*rows)).slice(0,total),kinds=m.r.shuffle([...Array(c).fill('circle'),...Array(t).fill('triangle'),...Array(q).fill('square')]) as string[];
   const items=kinds.map((k,i)=>shapeAt(k,(cells[i]%cols)*2+m.r.int(-2,2)/10,Math.floor(cells[i]/cols)*2+m.r.int(-2,2)/10,m.r.pick(['a','b','c','d'] as const)));
   const pic=figure('A picture made of circles, triangles and squares spread out in rows.',items);
   const ctx=['Look at the shapes in the picture.'];
   if(v===0)return m.ask({ask:'How many circles are there in the picture?',answer:c,context:ctx,picture:pic,clue:'Count only the round shapes. Mark each one as you count it.',start:'Go along each row and count the circles.',
    steps:[['Look along each row and mark the round shapes.','The shapes with no corners are circles.'],['Count them.',`${c} circles`]],slips:[{value:total,slip:'all the shapes were counted',say:'Count only the circles.'}]});
   if(v===1)return m.ask({ask:'How many more circles than triangles and squares together are there?',answer:c-t-q,context:ctx,picture:pic,clue:'Count each kind of shape. Add the triangles and squares, then compare with the circles.',start:'Count the circles, the triangles and the squares one kind at a time.',
    steps:[['Count each kind.',`${c} circles, ${t} triangles, ${q} squares`],['Add the triangles and the squares.',`${t} + ${q} = ${t+q}`],['Take away from the number of circles.',`${c} − ${t+q} = ${c-t-q}`]],
    slips:[{value:c-t,slip:'only the triangles were taken away',say:'Take away the triangles and the squares together.'},{value:c,slip:'the circles were not compared',say:'The question asks how many more.'}]});
   return m.ask({ask:'How many triangles and squares are there altogether?',answer:t+q,context:ctx,picture:pic,clue:'Count the triangles and the squares, then add the two counts.',start:'Count the triangles first, then the squares.',
    steps:[['Count each kind.',`${t} triangles, ${q} squares`],['Add them.',`${t} + ${q} = ${t+q}`]],slips:[{value:total,slip:'the circles were counted too',say:'Do not count the circles.'}]});
  }},
 {id:'p3-sum-of-two-before',family:'read:p3-047',from:[69176,100387],title:'Each number is the sum of the two before it',objective:'Find that each number is the sum of the two numbers before it and use this to fill in missing numbers.',skillIds:[WN3],
  make:m=>{
   const v=m.variant(2),a=m.r.int(1,6),b=m.r.int(1,8),N=9,t=[a,b];for(let i=2;i<N;i++)t.push(t[i-1]+t[i-2]);
   const gaps=v===0?[m.r.int(3,N-2)]:m.until(()=>{const i=m.r.int(3,5),j=m.r.int(i+2,N-1);return [i,j];},g=>g[1]-g[0]>=2);
   const lab=['(a)','(b)'],shown=t.map((x,i)=>gaps.includes(i)?(v===0?'☐':lab[gaps.indexOf(i)]):String(x)).join(', ');
   const ctx=['Look at the numbers and find the rule.'];
   const base={context:ctx,show:shown,clue:'Look at three numbers in a row. See how the third number comes from the first two.',start:`Look at ${t[0]}, ${t[1]}, ${t[2]}. How is ${t[2]} made from ${t[0]} and ${t[1]}?`};
   const first=gaps[0];
   if(v===0)return m.ask({...base,ask:'What number goes in the box?',answer:t[first],steps:[['Find the rule from three numbers in a row.',`${t[2]} = ${t[0]} + ${t[1]}`],['Add the two numbers before the gap.',`${t[first-2]} + ${t[first-1]} = ${t[first]}`]],
    slips:[{value:t[first-1]+(t[first-1]-t[first-2]),slip:'the jump from the last two numbers was repeated',say:'The jumps are not the same each time. Add the two numbers before the gap.'}]});
   const second=gaps[1];
   return m.pair({...base,ask:'What are the missing numbers (a) and (b)?',steps:[['Find the rule from three numbers in a row.',`${t[2]} = ${t[0]} + ${t[1]}`],['Add the two numbers before the first gap.',`${t[first-2]} + ${t[first-1]} = ${t[first]}`],['Add the two numbers before the second gap.',`${t[second-2]} + ${t[second-1]} = ${t[second]}`]]},[t[first],t[second]],['(a) Missing number (a)','(b) Missing number (b)']);
  }},
 {id:'p3-shared-corner-objects',family:'read:p3-048',from:[25006,103825],title:'Objects around a shape with one at every corner',objective:'Remember that a corner object is counted for two sides and find the total or the number on each side.',skillIds:[MD3,AS],
  make:m=>{
   const v=m.variant(4),[who]=two(m.r);
   const things=[{many:'trees',one:'tree',act:'planted'},{many:'lamp posts',one:'lamp post',act:'put up'},{many:'flags',one:'flag',act:'put up'},{many:'stones',one:'stone',act:'laid'}],th=m.r.pick(things);
   const shapes=[['triangular',3],['square',4],['pentagonal',5],['hexagonal',6]] as [string,number][];
   if(v===3){
    const a=m.r.int(5,9),b=m.r.int(3,a-1),tot=2*a+2*b-4;
    return m.ask({ask:`How many ${th.many} are there altogether?`,answer:tot,context:[`${who} ${th.act} ${a} ${th.many} along each long side of a rectangular field and ${b} ${th.many} along each short side.`,`There is one ${th.one} at every corner, and the ${th.many} on a side include the ones at its two corners.`],
     clue:'A corner is on two sides, so it is counted twice if the sides are added.',start:`Add the four sides: ${a} + ${a} + ${b} + ${b}. How many corners are counted twice?`,
     steps:[['Add the numbers on the four sides.',`${a} + ${a} + ${b} + ${b} = ${2*a+2*b}`],['Each of the 4 corners was counted twice. Take away 4.',`${2*a+2*b} − 4 = ${tot}`]],
     slips:[{value:2*a+2*b,slip:'the corners were counted twice',say:'Each corner is on two sides, so it was counted twice. Take 4 away.'}]});
   }
   const {adj,sd,place,n}=m.until(()=>{const [adj,sd]=m.r.pick(shapes);return {adj,sd,place:m.r.pick(['garden','field','park','playground']),n:m.r.int(4,9)};},x=>v!==2||x.n!==x.sd),T=sd*(n-1);
   const where=`${adj==='square'?'a square':`a ${adj}`} ${place}`;
   if(v===2)return m.ask({ask:`How many ${th.many} are there on each side?`,answer:n,context:[`${who} ${th.act} ${T} ${th.many} around ${where}. There is one ${th.one} at every corner. The same number of ${th.many} is on each side, including the ones at its two corners.`],
    clue:'Each corner is on two sides. Without the corners being counted twice, each side has one fewer than all its objects.',start:`Divide ${T} by ${sd} to see how many are counted for each side if one corner of each side is left out.`,
    steps:[['Count each side without its second corner.',`${T} ÷ ${sd} = ${n-1}`],['Add the corner that was left out.',`${n-1} + 1 = ${n}`]],
    slips:[{value:T/sd,slip:'the corners were not added back',say:`Each side also has a ${th.one} at the corner that was left out. Add 1.`},{value:T/sd+2,slip:'two corners were added to every side',say:'A corner is shared by two sides, so only add one back for each side.'}]});
   return m.ask({ask:`How many ${th.many} are there altogether?`,answer:T,context:[`${who} ${th.act} ${n} ${th.many} along each side of ${where}.`,`There is one ${th.one} at every corner. The ${th.many} on a side include the ones at its two corners.`],
    clue:'Each corner is shared by two sides. Count the spaces between objects on each side, not the objects.',start:`On one side, ${n} objects leave ${n-1} spaces between them. Think of one side without its last corner.`,
    steps:[['Count each side without one of its corners.',`${n} − 1 = ${n-1}`],[`Do this for all ${sd} sides.`,`${sd} × ${n-1} = ${T}`]],
    slips:[{value:sd*n,slip:'each corner was counted twice',say:'Each corner is on two sides, so it was counted twice. Count each side without one corner.'}]});
  }},
 {id:'p3-periods-to-reach-total',family:'read:p3-069',from:[89278,41477],title:'How many periods to reach a running total',objective:'Add the amount for each period, which rises by the same step, until the total reaches the target.',skillIds:[AS,MD3],
  make:m=>{
   const v=m.variant(2),[who]=two(m.r),money=m.r.pick([true,false]);
   const {n,d,a}=m.until(()=>{const n=m.r.int(4,9),d=m.r.int(2,v===0?9:7);return {n,d,a:v===0?d:m.r.int(2,15)+(money?0:m.r.int(0,15))};},x=>![x.a,x.d,x.a+x.d,2*x.a+x.d].includes(x.n)),amt=(k:number)=>a+d*(k-1),T=sum(range(n).map(i=>amt(i+1)));
   const what=money?'month':'day',w=what+'s';
   const thing=m.r.pick(['paper aeroplanes','paper boats','stars','paper cranes']);
   const ctx=money?`${who} saves $${a} in the first month. Each month after that, ${who} saves $${d} more than in the month before.`:`${who} makes ${a} ${thing} on the first day. Each day after that, ${who} makes ${d} more than on the day before.`;
   const run=range(n).map(i=>sum(range(i+1).map(j=>amt(j+1))));
   return m.ask({ask:money?`How many months does ${who} take to save $${T} in total?`:`How many days does ${who} take to make ${T} ${thing} in total?`,answer:n,unit:w,context:[ctx],
    clue:`Work out the amount for each ${what}. Keep adding them up until the total is ${money?'$':''}${T}.`,start:`The 1st ${what} is ${money?'$':''}${a}. The 2nd ${what} is ${money?'$':''}${amt(2)}. The total so far is ${money?'$':''}${a+amt(2)}.`,
    steps:[[`Find the amount for each ${what}.`,range(n).map(i=>amt(i+1)).join(', ')],['Add them up one by one to get the total so far.',run.join(', ')],[`The total is ${money?'$':''}${T} after ${n} ${w}.`,`${n} ${w}`]],
    slips:[{value:Math.round(T/a),slip:'every period was thought to give the same amount as the first',say:`The amount goes up each ${what}. Make a list and add them up.`},{value:n+1,slip:'one period too many',say:'Stop as soon as the total reaches the target.'},{value:n-1,slip:'one period too few',say:'Check that the total reaches the target.'}].filter(x=>x.value!==n&&x.value>0)});
  }},
 {id:'p3-alternating-times-divide',family:'read:p3-108',from:[112251],title:'Number patterns that multiply and divide in turn',objective:'Find two steps, such as multiply and divide, that take turns and use them to fill in missing numbers.',skillIds:[WN3,MD3],
  make:m=>{
   const v=m.variant(2);
   const rule=m.r.pick([[['÷',2],['×',4]],[['×',3],['÷',2]],[['×',4],['÷',2]],[['÷',2],['×',3]],[['×',5],['÷',2]]] as [['×'|'÷',number],['×'|'÷',number]][]);
   const apply=(x:number,[op,k]:['×'|'÷',number])=>op==='×'?x*k:x/k;
   const t=m.until(()=>{const a=m.r.int(1,6)*m.r.pick([2,4,8,16]),r:number[]=[a];for(let i=1;i<8;i++)r.push(apply(r[i-1],rule[(i-1)%2]));return r;},r=>r.every(x=>Number.isInteger(x)&&x>=2&&x<=2000));
   const gaps=v===0?[m.r.int(3,7)]:m.r.pick([[3,5],[3,6],[4,6],[4,7],[5,7],[3,7]]),lab=['(a)','(b)'];
   const shown=t.map((x,i)=>gaps.includes(i)?(v===0?'☐':lab[gaps.indexOf(i)]):String(x)).join(', ');
   const op=(i:number)=>rule[(i-1)%2],word=([o,k]:['×'|'÷',number])=>o==='×'?`multiply by ${k}`:`divide by ${k}`;
   const step=(i:number):[string,string]=>[`${word(op(i))}.`,`${t[i-1]} ${op(i)[0]} ${op(i)[1]} = ${t[i]}`];
   const base={context:['The numbers follow a pattern. Two steps take turns.'],show:shown,clue:'Look at the first numbers. Find the step from one number to the next, then the step after that. The two steps take turns.',start:`Find how ${t[1]} comes from ${t[0]}, and how ${t[2]} comes from ${t[1]}.`};
   const find:[string,string]=['Find the two steps that take turns.',`${word(rule[0])}, then ${word(rule[1])}`];
   if(v===0)return m.ask({...base,ask:'What number goes in the box?',answer:t[gaps[0]],steps:[find,step(gaps[0])],slips:[{value:apply(t[gaps[0]-1],rule[gaps[0]%2]),slip:'the wrong step was used',say:'The steps take turns. Check which step comes next.'}].filter(x=>Number.isInteger(x.value)&&x.value!==t[gaps[0]])});
   return m.pair({...base,ask:'What are the missing numbers (a) and (b)?',steps:[find,...gaps.flatMap(g=>[step(g)])]},[t[gaps[0]],t[gaps[1]]],['(a) Missing number (a)','(b) Missing number (b)']);
  }},
 {id:'p3-odd-term-out',family:'read:p3-109',from:[58427],title:'Find the number that breaks the pattern',objective:'Find the step that most of the numbers follow and name the one number that does not fit.',skillIds:[WN3],
  make:m=>{
   const d=m.r.pick([3,4,5,6,7,8,9,10,12,25,50,100]),dec=m.r.pick([false,false,true]),N=7;
   const a=dec?d*6+m.r.int(1,20):m.r.int(2,30),t=range(N).map(i=>dec?a-d*i:a+d*i),idx=m.r.int(2,5);
   const off=m.r.pick((d>=25?[5,10,15,20]:[1,2,3,4,5]).filter(x=>x<d)),wrong=t[idx]+m.r.pick([-1,1])*off;
   const shown=t.map((x,i)=>i===idx?wrong:x),ok=t[idx];
   return m.ask({ask:'One number does not belong in the pattern. Which number is it?',answer:wrong,context:['The numbers follow a pattern, but one number is wrong.'],show:shown.join(', '),
    clue:'Find the step that most of the numbers share. Check each number against the one before it.',start:`Work out the gap between each pair of neighbouring numbers: ${shown[1]} − ${shown[0]}, ${shown[2]} − ${shown[1]} and so on.`,
    steps:[['Find the step that most of the numbers share.',`${dec?'take away':'add'} ${d} each time`],[`Check each number. ${shown[idx-1]} ${dec?'−':'+'} ${d} = ${ok}, but the pattern shows ${wrong}.`,`${wrong} does not fit`]],
    slips:[{value:ok,slip:'the number that should be there was given',say:`That is the number that fits. The question asks for the number in the pattern that is wrong, which is ${wrong}.`},{value:shown[idx+1],slip:'the number after was named',say:'Check each number against the one before it. The number after fits.'}]});
  }},
];
export default define(3,PATTERNS);
