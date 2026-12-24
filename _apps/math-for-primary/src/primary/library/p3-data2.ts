import {define,type Pattern} from './define';
import {figure,type FigureItem} from './figure';
import {NAMES,two} from '../core/kit';

const G='P3.S.GRAPH.01',PG='P2.S.GRAPH.01',AS='P3.S.AS.01',MUL='P3.S.MD.03',DIV='P3.S.MD.04',PER='P3.S.AREA.02',MONEY='P3.S.MONEY.01';
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const dollars=(c:number)=>'$'+(c/100).toFixed(2);
const LETTERS=['A','B','C','D'];
const DATA=[
 {story:'Some pupils from each class joined an art contest.',what:'pupils',cats:['3A','3B','3C','3D']},
 {story:'A baker sold muffins of different flavours.',what:'muffins',cats:['Nut','Egg','Oat','Corn']},
 {story:'Four classes borrowed books from the library.',what:'books',cats:['4A','4B','4C','4D']},
];
/** One small bar graph with grid lines, its lower left corner at (ox, oy). `every` = how many lines between numbers. */
function graph(title:string,cats:string[],heights:number[],step:number,ox:number,oy:number,every=1):FigureItem[]{
 const U=every>1?2.6:1.6,gap=every>1?7:3.2,W=gap*cats.length+.4,items:FigureItem[]=[{k:'text',at:[ox+W/2,oy+6*U+2.8],t:title,big:true}];
 for(let i=0;i<=6;i++){items.push({k:'line',p:[[ox,oy+i*U],[ox+W,oy+i*U]],thin:true});if(i%every===0)items.push({k:'text',at:[ox-2,oy+i*U],t:String(i*step)});}
 heights.forEach((h,i)=>{const x=ox+i*gap+.2;items.push({k:'poly',p:[[x+gap*.2,oy],[x+gap*.8,oy],[x+gap*.8,oy+h*U],[x+gap*.2,oy+h*U]],fill:'a'},{k:'text',at:[x+gap/2,oy-1.8],t:cats[i]});});
 return items;
}
const spoken=(cats:string[],heights:number[],step:number)=>cats.map((c,i)=>`${c} ${heights[i]*step}`).join(', ');

const PATTERNS:Pattern[]=[
 {id:'p3-data2-matching-graph',family:'read:p3-016',from:[40057,62988],title:'Choose the bar graph that matches the numbers',objective:'Check each bar and the scale of a bar graph against the numbers given.',skillIds:[G],
  make:m=>{
   const v=m.variant(2),set=m.r.pick(DATA),d=v?set:{...set,cats:set.cats.slice(0,3)},step=m.r.pick([2,4,5,10]);
   const h=m.until(()=>d.cats.map(()=>m.r.int(1,5)),a=>new Set(a).size>=(v?3:2));
   const facts=`The numbers of ${d.what} are: ${d.cats.map((c,i)=>`${c}, ${h[i]*step}`).join('; ')}.`;
   const change=(i:number)=>h.map((x,j)=>j!==i?x:x===1?2:x===5?4:x+m.r.pick([-1,1]));
   const slipSteps:[string,string][]=[['Read the number for each bar. Use the numbers at the side.',`One line up stands for ${step} more ${d.what}.`]];
   if(v){
    const bad=m.r.int(0,3),shown=change(bad);
    return m.choose({ask:'One bar in the graph is wrong. Which bar is it?',answer:d.cats[bad],context:[d.story,facts,'A pupil drew a bar graph of these numbers.'],
     picture:figure(`A bar graph. It shows ${spoken(d.cats,shown,step)}.`,graph('Graph',d.cats,shown,step,0,0)),
     clue:'Check the bars one at a time against the numbers.',start:`The first number is ${h[0]*step} for ${d.cats[0]}. See where the top of that bar is.`,
     steps:[...slipSteps,[`Compare each bar with its number. The bar for ${d.cats[bad]} shows ${shown[bad]*step}.`,`It should show ${h[bad]*step}, so the wrong bar is ${d.cats[bad]}.`]]},d.cats.filter((_,i)=>i!==bad));
   }
   const [i,j]=m.r.shuffle([0,1,2]);
   const options=m.r.shuffle([{h,s:step},{h:change(i),s:step},{h:change(j),s:step},{h,s:step*2}]);
   const right=options.findIndex(o=>o.h===h&&o.s===step),name=`Graph ${LETTERS[right]}`;
   const items=options.flatMap((o,k)=>graph(`Graph ${LETTERS[k]}`,d.cats,o.h,o.s,(k%2)*30,k<2?28:0,2));
   return m.choose({ask:'Which bar graph shows the numbers correctly?',answer:name,context:[d.story,facts],
    picture:figure(`Four bar graphs. ${options.map((o,k)=>`Graph ${LETTERS[k]} shows ${spoken(d.cats,o.h,o.s)}.`).join(' ')}`,items),
    clue:'Check the numbers at the side first. Then check every bar.',start:`The first bar, ${d.cats[0]}, should show ${h[0]*step}. Each line up stands for the same number, even where it has no label.`,
    steps:[['Cross out any graph with a bar that does not match the numbers.',d.cats.map((c,k)=>`${c}: ${h[k]*step}`).join(', ')],['Check the numbers at the side as well as the heights of the bars.',`Only ${name} matches every number.`]]},[0,1,2,3].filter(k=>k!==right).map(k=>`Graph ${LETTERS[k]}`));
  }},
 {id:'p3-data2-pictograph-key',family:'read:p3-017',from:[17199,107631],title:'Find what one symbol in a picture graph stands for',objective:'Count the symbols and divide a known number by the count to find what one symbol stands for.',skillIds:[PG,DIV,MUL],
  make:m=>{
   const v=m.variant(3),[what,verb]=m.r.pick([['books','read'],['beads','collected'],['stickers','collected'],['shells','picked up']]);
   const names=m.r.shuffle(NAMES).slice(0,4),key=m.r.int(2,9),c=m.until(()=>names.map(()=>m.r.int(1,6)),a=>a[0]>1&&new Set(a).size>=3&&sum(a)<=20);
   const total=sum(c)*key,n=names[0],other=names[1];
   const items:FigureItem[]=names.flatMap((name,i)=>{const y=(3-i)*2;return [{k:'text' as const,at:[-2,y] as [number,number],t:name},...Array.from({length:c[i]},(_,j)=>({k:'circle' as const,c:[1.5+j*1.8,y] as [number,number],r:.7,fill:'a' as const}))];});
   items.push({k:'line',p:[[0,-1],[0,7]]},{k:'text',at:[5,-2.4],t:'Each circle = ?'});
   const picture=figure(`A picture graph. ${names.map((name,i)=>`${name} has ${c[i]} ${c[i]===1?'circle':'circles'}`).join(', ')}. What one circle stands for is not given.`,items);
   const intro=`The picture graph shows the number of ${what} four children ${verb}. Every circle stands for the same number.`;
   const count:[string,string]=['Count all the circles.',`${c.join(' + ')} = ${sum(c)}`],one:[string,string]=['Find what one circle stands for.',`${total} ÷ ${sum(c)} = ${key}`];
   if(v===1)return m.ask({ask:'How many does each circle stand for?',answer:key,unit:what,context:[intro,`${n} ${verb} ${c[0]*key} ${what}.`],picture,
    clue:'Use the one row whose number you know.',start:`Count the circles in the row for ${n}.`,
    steps:[[`Count the circles for ${n}.`,`${c[0]} circles`],['Share the number equally among those circles.',`${c[0]*key} ÷ ${c[0]} = ${key}`]],
    slips:[{value:c[0]*key-c[0],slip:'subtracted the circles',say:'The circles share the number equally, so divide.'},{value:c[0],slip:'counted the circles only',say:'That is the number of circles. Find what one circle stands for.'}]});
   const context=[intro,`They ${verb} ${total} ${what} altogether.`];
   if(v===0)return m.ask({ask:'How many does each circle stand for?',answer:key,unit:what,context,picture,
    clue:'The total is shared equally among all the circles in the graph.',start:'Count the circles in every row and add them.',steps:[count,one],
    slips:[{value:total/4,slip:'divided by the number of children',say:'Divide by the number of circles, not the number of children.'},{value:sum(c),slip:'stopped at the number of circles',say:'Now divide the total by that number.'}].filter(s=>Number.isInteger(s.value))});
   return m.ask({ask:`How many ${what} did ${other} ${verb==='picked up'?'pick up':verb==='collected'?'collect':'read'}?`,answer:c[1]*key,unit:what,context,picture,
    clue:'Find what one circle stands for first. Use the total and all the circles.',start:'Count the circles in every row and add them.',
    steps:[count,one,[`Use the circles in the row for ${other}.`,`${c[1]} × ${key} = ${c[1]*key}`]],
    slips:[{value:key,slip:'stopped at one circle',say:`That is one circle. Count the circles for ${other}.`},{value:c[1],slip:'gave the number of circles',say:'Each circle stands for more than one. Multiply.'}]});
  }},
 {id:'p3-data2-facts-statement',family:'read:p3-029',from:[64194,45208],title:'Check a statement with sums: true, false or cannot tell',objective:'Work out what the facts decide, and see when they do not give enough to tell.',skillIds:[AS,MUL,PER,MONEY],
  make:m=>{
   const v=m.variant(9),kind=v%3,t=Math.floor(v/3),choices=['True','False','Not possible to tell'],verdict=choices[t];
   const [a,b]=two(m.r);
   let context:string[],statement:string,start:string,steps:[string,string?][];
   if(kind===0){
    const L=m.r.int(4,9)*10,W=m.r.int(1,3)*10,n=m.r.int(2,6),P=2*(L+W),half=m.r.int(0,1);
    context=[`A rectangular field is ${L} m long and ${W} m wide.`,`${a} ran ${n} rounds along the edge of the field.`];
    start=`One round is the perimeter. Add all four sides of ${L} m and ${W} m.`;
    const round:[string,string]=['Find the distance of one round.',`${L} + ${W} + ${L} + ${W} = ${P} m`];
    if(t===2){statement=half?`${a} ran faster than ${b}.`:`${a} took less than ${n*3} minutes to run the ${n} rounds.`;steps=[round,[half?`Nothing is said about ${b}.`:'Nothing is said about time.','So it is not possible to tell.']];}
    else if(half){const d=t===0?P:L+W;statement=`The perimeter of the field is ${d} m.`;steps=[round,['Compare with the statement.',`${P} m ${t===0?'is':'is not'} ${d} m, so it is ${verdict.toLowerCase()}.`]];}
    else{const d=t===0?n*P:n*(L+W);statement=`${a} ran ${d} m altogether.`;steps=[round,['Find the distance of all the rounds.',`${n} × ${P} = ${n*P} m`],['Compare with the statement.',`${n*P} m ${t===0?'is':'is not'} ${d} m, so it is ${verdict.toLowerCase()}.`]];}
   }else if(kind===1){
    const [pa,pp]=m.r.pick([[40,50],[30,60],[50,70],[60,80]]),x=m.r.int(2,6),y=m.r.int(2,5),cost=x*pa+y*pp;
    context=[`At a shop, an apple costs ${dollars(pa)} and a pear costs ${dollars(pp)}.`,`${a} bought ${x} apples and ${y} pears, and nothing else.`];
    start=`Find the cost of ${x} apples and the cost of ${y} pears.`;
    const two_:[string,string][]=[['Find the cost of the apples.',`${x} × ${dollars(pa)} = ${dollars(x*pa)}`],['Find the cost of the pears.',`${y} × ${dollars(pp)} = ${dollars(y*pp)}`]];
    if(t===2){statement=m.r.int(0,1)?`${a} paid with a $10 note.`:`${a} had ${dollars(m.r.int(2,9)*50)} left after paying.`;steps=[...two_,['We do not know how much money was handed over or kept.','So it is not possible to tell.']];}
    else{const d=t===0?cost:cost+m.r.pick([-1,1])*m.r.pick([pa,pp]);statement=`${a} paid ${dollars(d)} altogether.`;steps=[...two_,['Add the two costs.',`${dollars(x*pa)} + ${dollars(y*pp)} = ${dollars(cost)}`],['Compare with the statement.',`It is ${verdict.toLowerCase()}.`]];}
   }else{
    const {p,q,T}=m.until(()=>({p:m.r.int(20,60),q:m.r.int(20,60),T:m.r.int(8,20)*10}),x=>x.T-x.p-x.q>=5&&x.T-x.p-x.q<x.q-2),need=T-p-q;
    context=[`Class 3A collected ${p} cans and Class 3B collected ${q} cans. Class 3C collected some cans too.`,`The three classes collected more than ${T} cans altogether.`];
    start=`Add the cans of 3A and 3B. Then see how far that is from ${T}.`;
    const known:[string,string][]=[['Add the cans from 3A and 3B.',`${p} + ${q} = ${p+q}`],['Find how many 3C must pass.',`${T} − ${p+q} = ${need}`]];
    if(t===0){statement=`Class 3C collected more than ${need} cans.`;steps=[...known,[`To pass ${T}, 3C needs more than ${need} cans.`,'So it is true.']];}
    else if(t===1){statement=`Class 3A and Class 3B collected ${p+q+10} cans altogether.`;steps=[known[0],['Compare with the statement.',`${p+q} is not ${p+q+10}, so it is false.`]];}
    else{statement=`Class 3C collected more cans than Class 3B.`;steps=[...known,[`3C could have ${need+1} cans, which is fewer than ${q}. It could also have ${q+1} cans.`,'So it is not possible to tell.']];}
   }
   return m.choose({ask:`Is this statement true, false or not possible to tell? “${statement}”`,answer:verdict,context,start,steps,
    clue:'Work out everything the facts give. If both yes and no could still happen, you cannot tell.'},choices.filter(c=>c!==verdict),3);
  }},
 {id:'p3-data2-equalise-hidden-bar',family:'read:p3-054',from:[14367,102970],title:'Make several amounts equal when one bar is missing',objective:'Use the amount that did not change to find what each had at first before sharing made them equal.',skillIds:[G,AS],
  make:m=>{
   const v=m.variant(2);
   if(!v){
    const [a,b,c]=m.r.shuffle(NAMES).slice(0,3),thing=m.r.pick(['shells','stickers','beads','stamps']),s=m.r.pick([2,5]);
    const F=m.r.int(4,8)*s,x=m.r.int(1,3)*s,ans=F-x;
    const order=m.r.shuffle([[a,F+x],[b,F],[c,0]] as [string,number][]);
    return m.ask({ask:`How many ${thing} did ${c} have at first?`,answer:ans,unit:thing,
     context:[`The graph shows the ${thing} ${a} and ${b} had at first. The bar for ${c} is not drawn.`,`${a} gave ${c} some ${thing}. Then all three had the same number of ${thing}.`],
     picture:{type:'bars',labels:order.map(o=>o[0]),values:order.map(o=>o[1]),scale:s},
     clue:`Find a child who did not give or get any. That child shows the equal number.`,start:`${b} kept the same number. Read the bar for ${b}.`,
     steps:[[`${b} did not change, so each child had ${F} in the end.`,`${F} ${thing}`],[`Find how many ${a} gave away.`,`${F+x} − ${F} = ${x}`],[`Take that from the final number for ${c}.`,`${F} − ${x} = ${ans}`]],
     slips:[{value:F,slip:'gave the number in the end',say:`That is what ${c} had after getting more.`},{value:x,slip:'gave the number passed over',say:`That is how many ${c} got. Find what ${c} had before that.`}]});
   }
   const s=m.r.pick([5,10]),C=m.r.int(5,8)*s,[y,z]=m.until(()=>[m.r.int(1,3)*s,m.r.int(1,3)*s],([p,q])=>p<C&&q<C&&p!==q),x=y+z,ans=C-y;
   return m.ask({ask:'How many marbles were in Bag B at first?',answer:ans,unit:'marbles',
    context:['The graph shows the marbles in four bags at first. The bar for Bag B is smudged, so it is not shown.','Some marbles were moved from Bag A into Bag B and Bag D. Then all four bags had the same number of marbles.'],
    picture:{type:'bars',labels:['Bag A','Bag B','Bag C','Bag D'],values:[C+x,0,C,C-z],scale:s},
    clue:'One bag did not get or lose any. It shows the number each bag had in the end.',start:'Read Bag C. No marbles went into it or out of it.',
    steps:[[`Bag C did not change, so each bag had ${C} in the end.`,`${C} marbles`],['Find how many marbles left Bag A.',`${C+x} − ${C} = ${x}`],['Find how many of them went into Bag D.',`${C} − ${C-z} = ${z}`],['The rest went into Bag B.',`${x} − ${z} = ${y}`],['Work back to Bag B at first.',`${C} − ${y} = ${ans}`]],
    slips:[{value:C,slip:'gave the number in the end',say:'That is Bag B after getting marbles. Take away what it got.'},{value:C-x,slip:'gave all the moved marbles to Bag B',say:'Some of the marbles from Bag A went into Bag D.'}]});
  }},
 {id:'p3-data2-missing-frequency',family:'read:p3-080',from:[109182],title:'Find a missing bar from the total number given out',objective:'Multiply each bar by what it stands for, then use the total to find the bar that is not drawn.',skillIds:[G,MUL,AS,DIV],
  make:m=>{
   const v=m.variant(2),thing=m.r.pick(['star','stamp','token','coupon']),s=m.r.pick([1,2]),gap=m.r.int(0,1);
   const f=m.until(()=>[1,2,3,4].map(()=>m.r.int(1,6)*s),a=>new Set(a).size>=3),total=sum(f.map((x,i)=>x*(i+1))),each=gap+1,known=total-f[gap]*each,ans=f[gap];
   const others=[0,1,2,3].filter(i=>i!==gap),name=each===1?`1 ${thing}`:`${each} ${thing}s`;
   const context=[`A teacher gave ${thing}s to some pupils. The number under each bar is how many ${thing}s a pupil got.`,`The bar for ${name} is not drawn. The teacher gave out ${total} ${thing}s altogether.`];
   const picture={type:'bars' as const,labels:['1','2','3','4'],values:f.map((x,i)=>i===gap?0:x),scale:s};
   const steps:[string,string][]=[['Find the number given out in each drawn bar, then add.',`${others.map(i=>`${f[i]} × ${i+1}`).join(' + ')} = ${known}`],['Take this away from the total.',`${total} − ${known} = ${f[gap]*each}`],[`Each of the other pupils got ${name}.`,`${f[gap]*each} ÷ ${each} = ${ans}`]];
   const clue='Each bar counts pupils. Multiply by the number under the bar to count what they got.',start=`The bar over ${others[2]+1} shows ${f[others[2]]} pupils. Together they got ${f[others[2]]} × ${others[2]+1}.`;
   if(!v)return m.ask({ask:`How many pupils got exactly ${name}?`,answer:ans,unit:'pupils',context,picture,clue,start,steps,
    slips:[{value:f[gap]*each,slip:`gave the number of ${thing}s`,say:`That is the number of ${thing}s. Divide to get the number of pupils.`},{value:total-sum(f.filter((_,i)=>i!==gap)),slip:'took away the pupils, not what they got',say:'Multiply each bar by the number under it first.'}]});
   const more=f[2]+f[3];
   return m.pair({ask:`(a) How many pupils got more than 2 ${thing}s? (b) How many pupils got exactly ${name}?`,context,picture,clue,start,steps:[['(a) Add the bars over 3 and 4.',`${f[2]} + ${f[3]} = ${more}`],...steps]},[more,ans],['(a) pupils','(b) pupils']);
  }},
 {id:'p3-data2-two-hidden-bars',family:'read:p3-081',from:[53707],title:'Find two hidden equal bars from the total',objective:'Take the bars you can see from the total and share the rest equally between two hidden bars.',skillIds:[G,AS,DIV],
  make:m=>{
   const d=m.r.pick([{intro:'Some pupils each chose one favourite food.',who:'pupils',labels:['Laksa','Satay','Rice','Noodles','Prata']},{intro:'Some children each chose one favourite sport.',who:'children',labels:['Soccer','Tennis','Swimming','Netball','Judo']},{intro:'Some pupils each chose one favourite pet.',who:'pupils',labels:['Fish','Cat','Dog','Bird','Rabbit']}]);
   const s=m.r.pick([1,2,5]),vis=m.until(()=>[0,1,2].map(()=>m.r.int(2,6)*s),a=>new Set(a).size>1),h=m.r.int(2,12);
   const [i,j]=m.r.shuffle([0,1,2,3,4]).slice(0,2).sort((p,q)=>p-q);let k=0;const values=d.labels.map((_,x)=>x===i||x===j?0:vis[k++]),seen=sum(vis),total=seen+2*h,A=d.labels[i],B=d.labels[j];
   return m.ask({ask:`How many ${d.who} chose ${A}?`,answer:h,unit:d.who,context:[`${d.intro} There were ${total} ${d.who} altogether.`,`Ink covered the bars for ${A} and ${B}. The same number of ${d.who} chose ${A} and ${B}.`],picture:{type:'bars',labels:d.labels,values,scale:s},
    clue:'What is left after the bars you can see belongs to the two hidden bars.',start:'Add the three bars that you can see.',
    steps:[['Add the three bars you can see.',`${vis.join(' + ')} = ${seen}`],['Find how many are in the two hidden bars.',`${total} − ${seen} = ${2*h}`],['Share them equally between the two bars.',`${2*h} ÷ 2 = ${h}`]],
    slips:[{value:2*h,slip:'gave both hidden bars together',say:'That is for both hidden bars. Halve it.'},{value:seen,slip:'stopped at the bars that can be seen',say:'Take this away from the total.'}]});
  }},
 {id:'p3-data2-share-one-row',family:'read:p3-082',from:[110836],title:'Share one child’s part of a picture graph',objective:'Read a picture graph, share one amount equally among the others, and add the share.',skillIds:[PG,MUL,DIV,AS],
  make:m=>{
   const thing=m.r.pick(['stickers','cards','marbles','stamps']),names=m.r.shuffle(NAMES).slice(0,4),s=m.r.pick([2,3,4,5,6,10]);
   const c=m.until(()=>names.map(()=>m.r.int(1,7)),a=>a[0]>=2&&a[0]*s%3===0&&new Set(a).size>=3),[give,get]=names,G0=c[0]*s,share=G0/3,had=c[1]*s;
   return m.ask({ask:`How many ${thing} will ${get} have in the end?`,answer:had+share,unit:thing,
    context:[`The picture graph shows the ${thing} four children have.`,`${give} gives away all of the ${thing} in that row. The other three children get an equal share.`],
    picture:{type:'bars',labels:names,values:c.map(x=>x*s),scale:s,pictures:true},
    clue:'Find how many are given away. Then share them among the children who are left.',start:`Read the row for ${give}. Each symbol stands for ${s}.`,
    steps:[[`Find how many ${give} has.`,`${c[0]} × ${s} = ${G0}`],['Share them among the other 3 children.',`${G0} ÷ 3 = ${share}`],[`Find how many ${get} has at first.`,`${c[1]} × ${s} = ${had}`],['Add the share.',`${had} + ${share} = ${had+share}`]],
    slips:[{value:had+G0,slip:`gave everything to ${get}`,say:'The three other children share them equally.'},{value:share,slip:'gave the share only',say:`Add the share to what ${get} already has.`}]});
  }},
];
export default define(3,PATTERNS);
