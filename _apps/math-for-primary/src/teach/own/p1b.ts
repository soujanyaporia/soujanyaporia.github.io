import {f,draw,box,hand,type OwnLessons} from './types';
import type {Tool} from '../model';
import type {HandsTool} from '../tools/Hands';
import type {Fill,FigureItem,Pt} from '../../primary/library/figure';

const n=(count:number,f0:(i:number)=>FigureItem):FigureItem[]=>Array.from({length:count},(_,i)=>f0(i));
const word=(x:number,y:number,t:string,big=false):FigureItem=>({k:'text',at:[x,y],t,...(big?{big}:{})});
const poly=(p:Pt[],fill:Fill='c'):FigureItem=>({k:'poly',p,fill});
const range=(from:number,count:number)=>Array.from({length:count},(_,i)=>from+i);

/** Round plates with the things on each one. */
const plates=(sizes:number[],label:string):Tool=>draw(label,sizes.flatMap((size,p):FigureItem[]=>{
 const x=p*4.4,spots:Pt[]=[[-.8,.8],[.8,.8],[0,0],[-.8,-.8],[.8,-.8]];
 const use=size===1?[2]:size===2?[0,1]:size===3?[0,1,2]:size===4?[0,1,3,4]:[0,1,2,3,4];
 return [{k:'circle',c:[x,0],r:2},...use.map((s):FigureItem=>({k:'circle',c:[x+spots[s][0],spots[s][1]],r:.45,fill:'b'}))];
}));
/** Coins with their value in cents. A bigger value is drawn a little bigger. */
const coins=(values:number[],label:string,under:string[]=[]):Tool=>draw(label,values.flatMap((v,i):FigureItem[]=>[
 {k:'circle',c:[i*5,0],r:v>=50?2.2:v>=20?2:v>=10?1.8:1.6,fill:v>=50?'a':'b'},word(i*5,0,`${v}¢`),...(under[i]?[word(i*5,-3.6,under[i])]:[])]));
const notes=(values:number[],label:string,under:string[]=[]):Tool=>draw(label,values.flatMap((v,i):FigureItem[]=>[
 poly(box(i*6,0,5,2.8),v>=50?'c':v>=10?'d':v>=5?'a':'b'),word(i*6+2.5,1.4,`$${v}`,true),...(under[i]?[word(i*6+2.5,-1.3,under[i])]:[])]));
/** A centimetre ruler from 0 to 12 with strips lying above it, from one mark to another. */
const ruler=(label:string,strips:[from:number,to:number,fill?:Fill][]):Tool=>draw(label,[
 poly(box(-.5,0,13,1.8),'b'),...n(13,i=>({k:'line',p:[[i,1.8],[i,1.2]]})),...n(13,i=>word(i,.6,String(i))),word(13.4,.6,'cm'),
 ...strips.map(([from,to,fill],i)=>poly(box(from,2.3+i*1.5,to-from,.9),fill??'c'))]);
/** The same ruler with pencil marks: dots, and if asked a line joining the first to the last. */
const pencil=(label:string,dots:number[],joined=false):Tool=>draw(label,[
 poly(box(-.5,0,13,1.8),'b'),...n(13,i=>({k:'line',p:[[i,1.8],[i,1.2]]})),...n(13,i=>word(i,.6,String(i))),word(13.4,.6,'cm'),
 ...(joined?[{k:'line',p:[[dots[0],2.4],[dots[dots.length-1],2.4]]} as FigureItem]:[]),...dots.map((x):FigureItem=>({k:'circle',c:[x,2.4],r:.22,fill:'c'}))]);
const clock=(minutes:number):Tool=>hand({mode:'clock',minutes});
/** A square grid of dots, with a path drawn on it. */
const dotGrid=(w:number,h:number,x=0):FigureItem[]=>Array.from({length:(w+1)*(h+1)},(_,i)=>({k:'dot',at:[x+i%(w+1),Math.floor(i/(w+1))]}));
const path=(p:Pt[],x=0):FigureItem=>({k:'line',p:p.map(([a,b]):Pt=>[a+x,b])});
const copyPicture=(shape:Pt[],drawn:number,label:string):Tool=>draw(label,[...dotGrid(4,4),...dotGrid(4,4,6),path(shape),...(drawn>1?[path(shape.slice(0,drawn),6)]:[]),{k:'circle',c:[shape[0][0],shape[0][1]],r:.18,fill:'c'},{k:'circle',c:[shape[0][0]+6,shape[0][1]],r:.18,fill:'c'},word(2,-.8,'Look'),word(8,-.8,'Copy')]);
const ell:Pt[]=[[0,0],[3,0],[3,1],[1,1],[1,3],[0,3],[0,0]];
/** Picture graph: one circle stands for one. */
const graph=(rows:[name:string,count:number][],label:string):Tool=>draw(label,[
 ...rows.flatMap(([name,count],r):FigureItem[]=>{const y=(rows.length-1-r)*1.6;return [word(-1.8,y,name),...n(count,i=>({k:'circle',c:[1+i*1.3,y],r:.5,fill:'c'}))];}),
 {k:'line',p:[[0,-.8],[0,(rows.length-1)*1.6+.8]]},word(4,-1.8,'Each circle means 1')]);
/** Which squares are shaded, and whether they fill one rectangle. */
const rectOf=(t:Tool):{w:number;h:number;area:number}|null=>{
 if(t.kind!=='hands'||t.mode!=='grid')return null;const on=[...(t.fixed??[]),...t.on];if(!on.length)return null;
 const xs=on.map(i=>i%t.w),ys=on.map(i=>Math.floor(i/t.w)),w=Math.max(...xs)-Math.min(...xs)+1,h=Math.max(...ys)-Math.min(...ys)+1;
 return w*h===on.length?{w,h,area:on.length}:null;
};
const goalOf=<M extends HandsTool['mode']>(mode:M,ok:(t:Extract<HandsTool,{mode:M}>)=>boolean)=>(t:Tool)=>t.kind==='hands'&&t.mode===mode&&ok(t as never);
const grid=(w:number,h:number,on:number[]=[],fixed?:number[]):Tool=>hand({mode:'grid',w,h,on,...(fixed?{fixed}:{})});
const share=(total:number,given:number[]):Tool=>({kind:'share',total,people:given.length,given,mode:'share'});
const grouped=(total:number,size:number,made:number):Tool=>({kind:'share',total,people:0,given:Array(made).fill(size),mode:'group',size});

const lessons:OwnLessons={
'p1s-md-01':{
 outcome:'tell if groups are equal, then say how many groups, how many in each, and how many altogether',
 warm:{link:'Equal groups are added again and again. Start with adding the same number.',ask:'What is 4 + 4?',answer:'8',clue:'Start at 4. Count on 4 more.',then:'4 + 4 = 8.',tool:{kind:'counters',count:4,frame:10}},
 play:[
  {ask:'Here is 1 plate with 4 cookies. Make 3 plates with 4 cookies on each.',tool:{kind:'groups',groups:1,size:4},done:{kind:'groups',groups:3,size:4},goal:t=>t.kind==='groups'&&t.groups===3&&t.size===4,yes:'3 plates with 4 on each is 3 groups of 4. That makes 12. Every plate has the same number.',hint:'Change the number of groups. Leave 4 in each group.'},
  {ask:'Here are 12 cookies on 3 plates. Use a different number of plates. Still use 12, with the same number on each.',tool:{kind:'groups',groups:3,size:4},done:{kind:'groups',groups:4,size:3},goal:t=>t.kind==='groups'&&t.groups*t.size===12&&t.groups>1&&t.size>1&&t.groups!==3,yes:'You made 12 again with a new number of plates. Each plate still matches the others.',hint:'Try a different number of plates. Change how many are on each until you get 12.'},
  {ask:'Each card shows the number on each plate. Which cards show equal groups?',tool:hand({mode:'sort',bins:['Equal','Not equal'],cards:['2, 2, 2','4, 3, 4','5, 5','1, 6','3, 3, 3, 3'],at:[null,null,null,null,null]}),done:hand({mode:'sort',bins:['Equal','Not equal'],cards:['2, 2, 2','4, 3, 4','5, 5','1, 6','3, 3, 3, 3'],at:[0,1,0,1,0]}),yes:'Groups are equal only when every group has the same number. 4, 3, 4 has one plate that is different.',hint:'Look for a number on the card that does not match the others.'}],
 predict:{ask:'Which plates show equal groups: 3, 3, 3 or 3, 3, 2?',right:'3, 3, 3',wrong:'3, 3, 2 as well',why:'Equal groups all have the same number. The plate with 2 is different, even though there are 3 plates.',look:'First check that every group has the same number. Then count the groups.',goal:'spot equal groups and find how many'},
 guide:{title:'Groups that match',setup:'Mei puts 3 buns on each of 5 plates. How many buns are there?',frames:[
  f('Look at these plates. They have 3, 3 and 2 buns. They are not equal groups.',plates([3,3,2],'Plates with 3, 3 and 2 buns')),
  f('Mei puts 3 on every plate. Now we have 5 equal groups of 3.',plates([3,3,3,3,3],'5 plates with 3 buns each'),'5 groups of 3'),
  f('Count in threes, one jump for each plate: 3, 6, 9, 12, 15.',{kind:'line',min:0,max:15,start:0,jumps:[3,3,3,3,3],step:1},'3 + 3 + 3 + 3 + 3 = 15'),
  f('We write 5 times 3. 5 is the number of groups. 3 is the number in each group.',{kind:'array',rows:5,cols:3},'5 × 3 = 15')]},
 together:{problem:'There are 4 vases. Each vase has 5 flowers. How many flowers?',steps:[
  {text:'Here is one group for each vase. There are 4 vases, so there are 4 groups.',tool:plates([5,5,5,5],'4 groups of 5 flowers'),math:'4 groups of 5'},
  {text:'Now count in fives, once for each group.',tool:plates([5,5,5,5],'4 groups of 5 flowers'),ask:{prompt:'How many flowers are there altogether?',answer:'20',hint:'Count 4 groups: 5, 10, and keep going.',wrong:{'9':'That is 4 and 5 added once. There are 5 flowers in every vase.','5':'That is one vase. Count all the vases.'}}},
  {text:'5, 10, 15, 20. There are 20 flowers.',tool:{kind:'array',rows:4,cols:5},math:'4 × 5 = 20'},
  {text:'Read it again: 4 times 5 makes 20.',tool:{kind:'array',rows:4,cols:5},ask:{prompt:'What does the 4 tell us?',answer:'The number of vases',choices:['The number of vases','The flowers in one vase','All the flowers'],hint:'Count the rows in the picture.',wrong:{'The flowers in one vase':'Each row has 5 flowers, not 4.','All the flowers':'All the flowers make 20.'}}}]},
 trap:{story:'Ben sees plates with 4, 4 and 2 grapes. He writes 3 × 4 = 12.',tool:plates([4,4,2],'Plates with 4, 4 and 2 grapes'),right:'The plates are not equal, so it is not 3 groups of 4',wrong:[['He counted the plates wrongly','There are 3 plates. He counted those correctly. Look inside them.'],['He should write 4 × 3','4 × 3 is still 12. Count the grapes in the picture.']],clue:'Does every plate hold the same number?',fix:'The plates hold 4, 4 and 2. Add them: 4 + 4 + 2 = 10 grapes.'},
 explain:{ask:'Tell a friend what 3 × 5 means, using this picture.',say:['There are 3 groups.','Each group has 5.','Count 5, 10, 15, so 3 × 5 is 15.'],tool:plates([5,5,5],'3 plates with 5 each')}},

'p1s-md-02':{
 outcome:'share things fairly, or pack them into equal groups, and say how many',
 warm:{link:'Sharing gives equal groups. Start by counting equal groups.',ask:'How many counters are in 2 groups of 3?',answer:'6',clue:'Count 3, then count 3 more.',then:'3 + 3 = 6.',tool:{kind:'groups',groups:2,size:3,hideValue:true}},
 play:[
  {ask:'Share 10 stickers fairly between 2 friends. Use them all.',tool:share(10,[0,0]),done:share(10,[5,5]),goal:t=>t.kind==='share'&&t.given.every(g=>g===5),yes:'Each friend has 5 stickers. It is fair because both have the same number.',hint:'Give one to each friend, again and again.'},
  {ask:'Put 12 eggs into boxes of 3. Use them all. How many boxes do you need?',tool:grouped(12,3,0),done:grouped(12,3,4),goal:t=>t.kind==='share'&&t.given.length===4,yes:'You need 4 boxes. This time you knew how many go in each box, and found the number of boxes.',hint:'Keep making groups of 3 until none are left.'},
  {ask:'Share 18 cards fairly among 3 children.',tool:share(18,[0,0,0]),done:share(18,[6,6,6]),goal:t=>t.kind==='share'&&t.given.every(g=>g===6),yes:'Each child gets 6 cards. 3 groups of 6 give back all 18.',hint:'Use “Give one to everyone” until no cards are left.'}],
 predict:{ask:'We share 15 strawberries among 3 friends. What makes it fair?',right:'Every friend gets the same number',wrong:'Every friend gets some',why:'If friends get 7, 5 and 3, they all get some, but that is not fair. Each friend must have the same number.',look:'Are you finding how many each gets, or how many groups there are? Keep every group equal.',goal:'share and group fairly'},
 guide:{title:'One each, again and again',setup:'Raj shares 15 strawberries among 3 friends. How many does each friend get?',frames:[
  f('Raj has 15 strawberries and 3 friends. Each friend must get the same number.',share(15,[0,0,0])),
  f('Give 1 to each friend. That uses 3 strawberries. There are 12 left.',share(15,[1,1,1]),'15 − 3 = 12'),
  f('Keep going until none are left. Each friend gets 5 strawberries.',share(15,[5,5,5]),'15 ÷ 3 = 5'),
  f('Another question: pack 15 into bags of 5. Now we count the bags. There are 3 bags.',grouped(15,5,3),'15 ÷ 5 = 3')]},
 together:{problem:'Put 14 buns into boxes of 2. How many boxes?',steps:[
  {text:'We know each box holds 2. So fill one box at a time. Here is the first box.',tool:grouped(14,2,1),math:'14 − 2 = 12'},
  {text:'Keep filling boxes of 2 until no buns are left.',tool:grouped(14,2,1),ask:{prompt:'How many boxes do we fill?',answer:'7',hint:'Count in twos up to 14. Count each jump.',wrong:{'2':'2 is the number in each box. Count the boxes.','12':'12 buns are left after one box. Keep filling.'}}},
  {text:'We fill 7 boxes. No buns are left.',tool:grouped(14,2,7),math:'14 ÷ 2 = 7'},
  {text:'Now share the 14 buns between 2 baskets instead.',tool:share(14,[0,0]),ask:{prompt:'How many buns go in each basket?',answer:'7',hint:'Give one to each basket until none are left.',wrong:{'2':'2 is the number of baskets.','14':'The 14 buns are split between 2 baskets.'}}}]},
 trap:{story:'Siti shares 12 crayons among 3 friends. She gives them 5, 4 and 3.',tool:share(12,[5,4,3]),right:'The friends do not have the same number',wrong:[['She did not use all the crayons','Add 5, 4 and 3. All 12 are used.'],['Each friend should get 3','3 each uses only 9 crayons. Some would be left over.']],clue:'Compare the three plates. What does a fair share need?',fix:'Give 1 to each friend again and again. Each gets 4. 12 ÷ 3 = 4.'},
 explain:{ask:'Show a friend how to share 8 sweets between 2 children.',say:['Give 1 to each child.','Keep going until none are left.','Each child gets 4, so it is fair.'],tool:share(8,[4,4])}},

'p1s-money-01':{
 outcome:'count a handful of coins in cents, up to 1 dollar',
 warm:{link:'Coins make you count in steps. Try counting in fives.',ask:'5, 10, 15, … What number comes next?',answer:'20',clue:'Each number is 5 more than the one before.',then:'15 and 5 more is 20.',tool:{kind:'line',min:0,max:25,start:0,jumps:[5,5,5],step:5}},
 play:[
  {ask:'Put down 40 cents.',tool:hand({mode:'pay',coins:[5,10,20,50],paid:[0,0,0,0]}),done:hand({mode:'pay',coins:[5,10,20,50],paid:[0,0,2,0]}),yes:'You made 40 cents. You added the value on each coin, not the number of coins.',hint:'Read the number on each coin. Add until you reach 40.'},
  {ask:'Make 50 cents without using the 50¢ coin.',tool:hand({mode:'pay',coins:[5,10,20,50],paid:[0,0,0,0]}),done:hand({mode:'pay',coins:[5,10,20,50],paid:[0,1,2,0]}),goal:goalOf('pay',t=>t.paid[3]===0&&t.paid.reduce((s,k,i)=>s+k*t.coins[i],0)===50),yes:'Different coins can make the same amount. Many small coins can be worth as much as 1 big coin.',hint:'Try 20 cents and 20 cents. What more do you need?'},
  {ask:'Make 1 dollar, which is 100 cents, with exactly 4 coins.',tool:hand({mode:'pay',coins:[5,10,20,50],paid:[0,0,0,0]}),done:hand({mode:'pay',coins:[5,10,20,50],paid:[0,1,2,1]}),goal:goalOf('pay',t=>t.paid.reduce((s,k,i)=>s+k*t.coins[i],0)===100&&t.paid.reduce((s,k)=>s+k,0)===4),yes:'100 cents make 1 dollar. Your 4 coins add up to 100 cents.',hint:'Start with one 50¢ coin. Find 3 coins that make 50 more.'}],
 predict:{ask:'Nora has these 4 coins. Does she have 4 cents?',right:'No, add the value on each coin',wrong:'Yes, count the coins',why:'Each coin shows how many cents it is worth. One 50¢ coin alone is worth much more than 4 cents.',look:'Start with the biggest coin. Count on by the value of each coin.',goal:'count coins in cents'},
 guide:{title:'Biggest coin first',setup:'Nora has a 5-cent, a 50-cent, a 10-cent and a 20-cent coin. How much money is that?',frames:[
  f('Nora has 4 coins. Each coin tells you its value in cents.',coins([5,50,10,20],'Coins of 5, 50, 10 and 20 cents')),
  f('Line them up from biggest value to smallest. This makes counting easier.',coins([50,20,10,5],'Coins in order: 50, 20, 10 and 5 cents')),
  f('Count on: 50, then 70, then 80, then 85. Nora has 85 cents.',{kind:'line',min:0,max:100,start:0,jumps:[50,20,10,5],step:5},'50 + 20 + 10 + 5 = 85'),
  f('1 dollar is 100 cents. Nora needs 15 cents more to have 1 dollar.',{kind:'bar',whole:100,parts:[85,15],labels:['has','needs']},'85 + 15 = 100')]},
 together:{problem:'Count these coins: 10, 50, 20 and 10 cents.',steps:[
  {text:'Start with the biggest coin, 50 cents. Then add the 20-cent coin.',tool:coins([50,20,10,10],'Coins of 50, 20, 10 and 10 cents'),math:'50 + 20 = 70'},
  {text:'Two 10-cent coins are still left. Count them on.',tool:coins([50,20,10,10],'Coins of 50, 20, 10 and 10 cents'),ask:{prompt:'How much money is there altogether?',answer:'90',unit:'cents',hint:'Start at 70. Count on 10, then 10 again.',wrong:{'80':'There are two 10-cent coins. Count both.','4':'4 is the number of coins. Add their values.'}}},
  {text:'70, 80, 90. There are 90 cents.',tool:coins([50,20,10,10],'Coins of 50, 20, 10 and 10 cents'),math:'70 + 10 + 10 = 90'},
  {text:'1 dollar is 100 cents.',tool:{kind:'line',min:0,max:100,start:90,jumps:[],step:10},ask:{prompt:'How many more cents make 1 dollar?',answer:'10',unit:'cents',hint:'Jump from 90 up to 100.',wrong:{'100':'100 is the whole dollar. Find only the part that is missing.','90':'90 is what we have already.'}}}]},
 trap:{story:'Kumar has a 50-cent, a 20-cent and a 5-cent coin. He counts “10, 20, 30” and says 30 cents.',tool:coins([50,20,5],'Coins of 50, 20 and 5 cents'),right:'He counted every coin as 10 cents',wrong:[['He forgot one coin','He counted 3 times, once for each coin. Look at what he added.'],['He should say 3 cents','3 is only the number of coins.']],clue:'Read the number on each coin. Are they all the same?',fix:'Count the values: 50, 70, 75. Kumar has 75 cents.'},
 explain:{ask:'Tell a friend how to count these coins.',say:['Start with the biggest coin, 20 cents.','Count on 10 more to get 30, then 5 more.','There are 35 cents.'],tool:coins([20,10,5],'Coins of 20, 10 and 5 cents')}},

'p1s-money-02':{
 outcome:'count dollar notes up to 100 dollars',
 warm:{link:'Counting notes is adding bigger and smaller numbers. Start with tens.',ask:'What is 50 + 10?',answer:'60',clue:'5 tens and 1 more ten.',then:'50 + 10 = 60.',tool:{kind:'line',min:0,max:80,start:50,jumps:[],step:10}},
 play:[
  {ask:'Pay 17 dollars for a toy.',tool:hand({mode:'pay',coins:[200,500,1000,5000],paid:[0,0,0,0]}),done:hand({mode:'pay',coins:[200,500,1000,5000],paid:[1,1,1,0]}),yes:'You made 17 dollars. Each note adds the number printed on it.',hint:'Start with a $10 note. How much more do you need?'},
  {ask:'Pay 20 dollars using exactly 4 notes.',tool:hand({mode:'pay',coins:[200,500,1000,5000],paid:[0,0,0,0]}),done:hand({mode:'pay',coins:[200,500,1000,5000],paid:[0,4,0,0]}),goal:goalOf('pay',t=>t.paid.reduce((s,k,i)=>s+k*t.coins[i],0)===2000&&t.paid.reduce((s,k)=>s+k,0)===4),yes:'4 notes made 20 dollars. Just 2 ten-dollar notes make 20 too. The number of notes does not tell the value.',hint:'Try using notes of the same kind.'},
  {ask:'Pay 67 dollars.',tool:hand({mode:'pay',coins:[200,500,1000,5000],paid:[0,0,0,0]}),done:hand({mode:'pay',coins:[200,500,1000,5000],paid:[1,1,1,1]}),yes:'You reached 67 dollars. Starting with the biggest note makes it quick.',hint:'Start with $50. Then add $10. Then make the last 7.'}],
 predict:{ask:'Mr Lim has these 5 notes. Does he have 5 dollars?',right:'No, add the value on each note',wrong:'Yes, count the notes',why:'Each note shows its own value. The $50 note alone is worth much more than 5 dollars.',look:'Start with the biggest note. Count on by the value of each note.',goal:'count dollar notes'},
 guide:{title:'Count on from the biggest note',setup:'Mr Lim has notes of 2, 10, 50, 5 and 10 dollars. How much money is that?',frames:[
  f('Mr Lim has 5 notes. The number on each note is its value in dollars.',notes([2,10,50,5,10],'Notes of 2, 10, 50, 5 and 10 dollars')),
  f('Put the biggest notes first: 50, 10, 10, 5 and 2.',notes([50,10,10,5,2],'Notes in order from 50 dollars down to 2 dollars')),
  f('Count the big notes: 50, then 60, then 70 dollars.',notes([50,10,10],'Notes of 50, 10 and 10 dollars',['50','60','70']),'50 + 10 + 10 = 70'),
  f('Now add 5 to get 75. Add 2 to get 77. Mr Lim has 77 dollars.',notes([50,10,10,5,2],'All five notes, counted on',['50','60','70','75','77']),'70 + 5 + 2 = 77')]},
 together:{problem:'Count these notes: 50, 5, 5 and 2 dollars.',steps:[
  {text:'Begin with the 50-dollar note. It is the biggest. Add one 5.',tool:notes([50,5,5,2],'Notes of 50, 5, 5 and 2 dollars'),math:'50 + 5 = 55'},
  {text:'Now add the other 5-dollar note.',tool:notes([50,5,5,2],'Notes of 50, 5, 5 and 2 dollars'),ask:{prompt:'How many dollars do we have so far?',answer:'60',unit:'dollars',hint:'Count on 5 from 55.',wrong:{'57':'Add the other 5-dollar note before the 2.','56':'The note is worth 5 dollars, not 1.'}}},
  {text:'We have 60 dollars so far. The 2-dollar note is last.',tool:notes([50,5,5,2],'Notes of 50, 5, 5 and 2 dollars'),math:'55 + 5 = 60'},
  {text:'Add the last note.',tool:notes([50,5,5,2],'Notes of 50, 5, 5 and 2 dollars'),ask:{prompt:'How much money is there altogether?',answer:'62',unit:'dollars',hint:'Count on 2 more from 60.',wrong:{'4':'4 is the number of notes. Add their values.','61':'The last note is worth 2 dollars, not 1.'}}}]},
 trap:{story:'Aisha has notes of 10, 10 and 5 dollars. She says she has 3 dollars.',tool:notes([10,10,5],'Notes of 10, 10 and 5 dollars'),right:'She counted the notes, not the value on them',wrong:[['She forgot the 5-dollar note','She counted 3 notes, so none is missing.'],['She should say 15 dollars','There are two 10-dollar notes, not one.']],clue:'What does the number on each note tell you?',fix:'Add the values: 10, 20, 25. Aisha has 25 dollars.'},
 explain:{ask:'Tell a friend how to count these notes.',say:['Start with the 10-dollar note.','Add 5 to get 15, then add 2.','There are 17 dollars altogether.'],tool:notes([10,5,2],'Notes of 10, 5 and 2 dollars')}},

'p1s-length-01':{
 outcome:'measure a thing in centimetres with a ruler and say which is longer, and by how much',
 warm:{link:'Measuring means counting spaces. Count jumps first.',ask:'A frog makes jumps of 1 from 0 to 6. How many jumps is that?',answer:'6',clue:'Count the curves, one at a time.',then:'There are 6 jumps from 0 to 6.',tool:{kind:'line',min:0,max:8,start:0,jumps:[1,1,1,1,1,1],step:1}},
 play:[
  {ask:'Make the ribbon 7 cm long.',tool:{kind:'geometry',mode:'ruler',a:3,b:0},done:{kind:'geometry',mode:'ruler',a:7,b:0},goal:t=>t.kind==='geometry'&&t.a===7,yes:'The ribbon starts at 0 and ends at 7. So it is 7 cm long.',hint:'Keep one end at 0. Move the other end to the 7 mark.'},
  {ask:'Each square is 1 cm. The top ribbon is 6 cm. Make the bottom ribbon 3 cm longer.',tool:grid(10,2,[],range(0,6)),done:grid(10,2,range(10,9),range(0,6)),yes:'The bottom ribbon is 9 cm. It goes 3 squares past the end of the top one.',hint:'Start at the left. Go as far as the top ribbon, then 3 squares more.'},
  {ask:'A straw starts at the 2 cm mark. It is 5 cm long. Move the marker to where it ends.',tool:hand({mode:'slide',min:0,max:12,step:1,value:2,unit:'cm',ticks:12}),done:hand({mode:'slide',min:0,max:12,step:1,value:7,unit:'cm',ticks:12}),yes:'It ends at 7, but it is only 5 cm long. When you do not start at 0, count the spaces.',hint:'Start at 2. Count 5 jumps of 1 cm.'}],
 predict:{ask:'You want to measure a ribbon. Where should one end of it go?',right:'At the 0 mark',wrong:'At the 1 mark',why:'Counting starts at 0. From 1 you would miss a whole centimetre.',look:'Check where the thing starts. Then count the spaces to where it ends.',goal:'measure and compare in centimetres'},
 guide:{title:'Start at 0, count the spaces',setup:'How long is the blue ribbon? How much longer is it than the pink one?',frames:[
  f('Put one end of the blue ribbon at 0. The other end is at 8.',ruler('A ribbon from 0 to 8 cm',[[0,8]])),
  f('Each space is 1 centimetre. From 0 to 8 there are 8 spaces. The ribbon is 8 centimetres long.',ruler('A ribbon 8 cm long',[[0,8]]),'8 cm'),
  f('The pink ribbon ends at 5. Blue goes 3 spaces further, so blue is 3 centimetres longer.',ruler('A blue ribbon of 8 cm and a pink ribbon of 5 cm',[[0,8],[0,5,'d']]),'8 − 5 = 3'),
  f('Careful! This one starts at 2, not 0. Count its spaces. It is 6 centimetres long, not 8.',ruler('A ribbon from 2 to 8 cm',[[2,8]]),'8 − 2 = 6')]},
 together:{problem:'A crayon lies from the 3 cm mark to the 10 cm mark. A key is 5 cm long.',steps:[
  {text:'Look where the crayon starts. It is at 3, not 0. So count the spaces.',tool:ruler('A crayon from 3 to 10 cm',[[3,10,'a']]),math:'start at 3'},
  {text:'Count each space from the start of the crayon to its end.',tool:ruler('A crayon from 3 to 10 cm',[[3,10,'a']]),ask:{prompt:'How long is the crayon?',answer:'7',unit:'cm',hint:'Jump from 3 to 4, 5 and on to the end.',wrong:{'10':'10 is where it ends. It did not start at 0.','8':'Count the spaces, not the marks.'}}},
  {text:'The crayon is 7 cm long.',tool:ruler('A crayon from 3 to 10 cm',[[3,10,'a']]),math:'10 − 3 = 7'},
  {text:'Now put the crayon and the key side by side from 0.',tool:ruler('A 7 cm crayon and a 5 cm key, both from 0',[[0,7,'a'],[0,5,'d']]),ask:{prompt:'How much longer is the crayon than the key?',answer:'2',unit:'cm',hint:'Count the spaces from the end of the key to the end of the crayon.',wrong:{'12':'That joins the two lengths. Find the extra part only.','5':'5 cm is the key.'}}}]},
 trap:{story:'Ravi measures an eraser. It starts at 1 and ends at 5. He says it is 5 cm long.',tool:ruler('An eraser from 1 to 5 cm',[[1,5,'d']]),right:'He read the end mark, but the eraser did not start at 0',wrong:[['He should read the start mark','The start mark only shows where it begins, not how long it is.'],['A ruler cannot measure an eraser','A ruler can. Look at where the eraser begins.']],clue:'Where does the eraser begin?',fix:'Count the spaces from 1 to 5. The eraser is 4 cm long.'},
 explain:{ask:'Show a friend how to measure this ribbon.',say:['Put one end at 0.','Look at the mark at the other end.','The ribbon is 9 cm long.'],tool:ruler('A ribbon from 0 to 9 cm',[[0,9]])}},

'p1s-length-02':{
 outcome:'draw a line of a given length with a ruler, and say a length to the nearest centimetre',
 warm:{link:'To draw a line, you must read a ruler first.',ask:'This ribbon starts at 0. How long is it, in cm?',answer:'4',unit:'cm',clue:'Look at the mark where the ribbon ends.',then:'It goes from 0 to 4, so it is 4 cm long.',tool:ruler('A ribbon from 0 to 4 cm',[[0,4]])},
 play:[
  {ask:'Each square is 1 cm. Draw a line 6 cm long. Start at the left end.',tool:grid(12,1),done:grid(12,1,range(0,6)),yes:'You shaded 6 squares in a row. That is a line 6 cm long.',hint:'Shade squares side by side. Count each one.'},
  {ask:'A line starts at the 2 cm mark. It must be 7 cm long. Where do you stop?',tool:hand({mode:'slide',min:0,max:12,step:1,value:2,unit:'cm',ticks:12}),done:hand({mode:'slide',min:0,max:12,step:1,value:9,unit:'cm',ticks:12}),yes:'You stop at 9. There are 7 spaces from 2 to 9.',hint:'Count 7 spaces on from 2. Do not stop at the 7 mark.'},
  {ask:'Each line starts at 0. The card says where it ends. Is it about 6 cm or about 7 cm?',tool:hand({mode:'sort',bins:['About 6 cm','About 7 cm'],cards:['Just past 6','Nearly 7','Just before 6','Just past 7'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['About 6 cm','About 7 cm'],cards:['Just past 6','Nearly 7','Just before 6','Just past 7'],at:[0,1,0,1]}),yes:'To the nearest centimetre means: say the mark the end is closest to.',hint:'Think of the ruler. Which mark is the end very close to?'}],
 predict:{ask:'You will draw a line. Where do you put your pencil first?',right:'At the 0 mark',wrong:'At the very edge of the ruler',why:'The edge of a ruler is often a little before 0. Then the line would be too long.',look:'Mark where the line starts. Count the spaces to find where it stops.',goal:'draw a line of the right length'},
 guide:{title:'Dot, dot, join',setup:'How do we draw a line that is 8 cm long?',frames:[
  f('Hold the ruler still. Make a small dot at 0. That is the start.',pencil('A dot at the 0 mark',[0])),
  f('Run your finger to 8. Make another dot there.',pencil('Dots at 0 and at 8',[0,8])),
  f('Join the dots with your pencil, along the ruler. The line is 8 centimetres long.',pencil('A line from 0 to 8 cm',[0,8],true),'8 cm'),
  f('This line ends just past 10. It is closest to 10, so we say about 10 centimetres.',pencil('A line ending just past 10 cm',[0,10.2],true),'about 10 cm')]},
 together:{problem:'Draw a line 9 cm long, starting at the 2 cm mark.',steps:[
  {text:'Put the first dot at 2. We must count the 9 spaces from here.',tool:pencil('A dot at the 2 cm mark',[2]),math:'start at 2'},
  {text:'Count 9 spaces to the right of the dot.',tool:pencil('A dot at the 2 cm mark',[2]),ask:{prompt:'At which mark should the line end?',answer:'11',hint:'Start at 2 and count on 9.',wrong:{'9':'A line from 2 to 9 is only 7 cm long.','7':'Count forwards from 2, not back from 9.'}}},
  {text:'2 and 9 more is 11. Join the dots from 2 to 11.',tool:pencil('A line from 2 to 11 cm',[2,11],true),math:'2 + 9 = 11'},
  {text:'Here is another line. It starts at 0 and ends just before 7.',tool:pencil('A line from 0 to just before 7 cm',[0,6.8],true),ask:{prompt:'About how long is it, to the nearest cm?',answer:'7',unit:'cm',hint:'Which mark is the end closest to?',wrong:{'6':'The end has gone far past 6. It is much closer to the next mark.'}}}]},
 trap:{story:'Mei wants a 6 cm line. She starts at 1 and stops at 6.',tool:pencil('A line from 1 to 6 cm',[1,6],true),right:'She started at 1, so the line is only 5 cm long',wrong:[['She should stop at 5','From 1 to 5 is even shorter.'],['Her line is 6 cm long','Count the spaces from 1 to 6. How many are there?']],clue:'Count the spaces under her line.',fix:'Start at 0 and stop at 6. Or start at 1 and stop at 7.'},
 explain:{ask:'Tell a friend how to draw a line 5 cm long.',say:['Make a dot at 0.','Make another dot at 5.','Join the dots along the ruler.'],tool:pencil('A line from 0 to 5 cm',[0,5],true)}},

'p1s-time-01':{
 outcome:'tell the time on a clock to 5 minutes and write am or pm',
 warm:{link:'The minutes on a clock are counted in fives.',ask:'5, 10, 15, 20, … What number comes next?',answer:'25',clue:'Each number is 5 more.',then:'20 and 5 more is 25.',tool:{kind:'line',min:0,max:30,start:0,jumps:[5,5,5,5],step:5}},
 play:[
  {ask:'It is 3 o’clock. Turn the long hand until it points to the 4.',tool:clock(180),done:clock(200),yes:'The long hand on 4 means 20 minutes: 5, 10, 15, 20. The time is 3:20.',hint:'The long hand is the red one. Each tap of +5 moves it to the next number.'},
  {ask:'Now show 7:45. Watch where the short hand goes.',tool:clock(420),done:clock(465),yes:'At 7:45 the short hand is nearly at 8. The hour is still 7 until the long hand gets back to 12.',hint:'Count in fives to 45. The long hand will reach the 9.'},
  {ask:'am is from midnight to noon. pm is from noon to midnight. Sort these.',tool:hand({mode:'sort',bins:['am','pm'],cards:['Wake up at 7','Start school at 8','Play at 4 after school','Dinner at 7'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['am','pm'],cards:['Wake up at 7','Start school at 8','Play at 4 after school','Dinner at 7'],at:[0,0,1,1]}),yes:'Morning times are am. Afternoon and night times after noon are pm.',hint:'Does it happen in the morning, or later in the day?'}],
 predict:{ask:'The short hand is between 2 and 3. Which hour do we say?',right:'2',wrong:'3',why:'The short hand has passed 2 but has not reached 3. So it is still 2 something.',look:'Read the hour the short hand has passed. Then count in fives for the long hand.',goal:'tell the time'},
 guide:{title:'Short hand first, then count in fives',setup:'It is after lunch. What time does this clock show?',frames:[
  f('Look at the short hand. It has passed 2 but not reached 3. The hour is 2.',clock(880)),
  f('The long hand points to 8. Count in fives: 5, 10, 15, 20, 25, 30, 35, 40.',clock(880),'8 × 5 = 40'),
  f('Say the hour, then the minutes. The time is 2:40.',clock(880),'2:40'),
  f('It is after noon, so we write p m. In the middle of the night it would be a m.',clock(880),'2:40 pm')]},
 together:{problem:'Mei eats breakfast. What time is it?',steps:[
  {text:'Start with the short hand. It has passed 7 and is close to 8. The hour is 7.',tool:clock(470),math:'7'},
  {text:'Now the long hand. It points to 10. Count in fives.',tool:clock(470),ask:{prompt:'How many minutes is that?',answer:'50',unit:'minutes',hint:'Count 10 jumps of 5.',wrong:{'10':'10 is the number on the clock. Each number is 5 minutes more.'}}},
  {text:'The hour is 7 and the minutes are 50. Breakfast is in the morning.',tool:clock(470),math:'7:50'},
  {text:'Choose the full time.',tool:clock(470),ask:{prompt:'What time is breakfast?',answer:'7:50 am',choices:['7:50 am','8:50 am','7:50 pm'],hint:'The hour is the one already passed. Breakfast is in the morning.',wrong:{'8:50 am':'The short hand has not reached 8 yet.','7:50 pm':'pm is after noon. Breakfast is in the morning.'}}}]},
 trap:{story:'Siti sees the long hand on 5 and the short hand just past 1. It is after lunch. She writes 1:05 pm.',tool:clock(805),right:'She read the 5 as 5 minutes',wrong:[['She mixed up am and pm','After lunch is pm. That part is right.'],['The hour should be 2','The short hand is only a little past 1.']],clue:'How many minutes does each big number stand for?',fix:'Count in fives to the 5: 25 minutes. The time is 1:25 pm.'},
 explain:{ask:'Tell a friend how to read this clock.',say:['The short hand has passed 4, so the hour is 4.','The long hand is on 3, which is 15 minutes.','The time is 4:15.'],tool:clock(255)}},

'p1s-time-02':{
 outcome:'change minutes into hours and minutes, knowing that 1 hour is 60 minutes',
 warm:{link:'You will take 60 away from some minutes. Try taking away tens.',ask:'What is 80 − 60?',answer:'20',clue:'8 tens take away 6 tens.',then:'80 − 60 = 20.',tool:{kind:'line',min:0,max:80,start:80,jumps:[],step:10}},
 play:[
  {ask:'It is 2 o’clock. Move the clock on by 60 minutes.',tool:clock(120),done:clock(180),yes:'The long hand went all the way round. The short hand moved from 2 to 3. 60 minutes is 1 hour.',hint:'Count in fives to 60, or find the button for 1 hour.'},
  {ask:'It is 4 o’clock. Move the clock on by 75 minutes.',tool:clock(240),done:clock(315),yes:'75 minutes is 1 full turn and 15 more. That is 1 hour 15 minutes.',hint:'Move 1 hour first. How many minutes are still left?'},
  {ask:'Is each time less than 1 hour, or more than 1 hour?',tool:hand({mode:'sort',bins:['Less than 1 hour','More than 1 hour'],cards:['45 minutes','80 minutes','30 minutes','65 minutes','95 minutes'],at:[null,null,null,null,null]}),done:hand({mode:'sort',bins:['Less than 1 hour','More than 1 hour'],cards:['45 minutes','80 minutes','30 minutes','65 minutes','95 minutes'],at:[0,1,0,1,1]}),yes:'Each time that is more than 60 minutes has 1 full hour inside it, with some minutes left over.',hint:'Compare each number with 60.'}],
 predict:{ask:'How many minutes make 1 hour?',right:'60',wrong:'100',why:'The long hand passes 60 small marks in one full turn. That full turn is 1 hour, not 100 minutes.',look:'Take out 60 minutes for each hour. See what is left.',goal:'change minutes into hours and minutes'},
 guide:{title:'Take out 60',setup:'A film lasts 85 minutes. How many hours and minutes is that?',frames:[
  f('The long hand goes round once in 60 minutes. That is 1 hour.',clock(60),'60 minutes = 1 hour'),
  f('The film is 85 minutes. Take out 60 minutes for 1 hour. There are 25 minutes left.',{kind:'line',min:0,max:100,start:0,jumps:[60,25],step:5},'85 − 60 = 25'),
  f('So the film lasts 1 hour 25 minutes. Look how far the hands move from 12 o’clock.',clock(85),'1 h 25 min'),
  f('Do not read 85 as 8 hours and 5 minutes. An hour is 60 minutes, not 10.',{kind:'bar',whole:85,parts:[60,25],labels:['1 hour','minutes']},'60 + 25 = 85')]},
 together:{problem:'Change 100 minutes into hours and minutes.',steps:[
  {text:'First make 1 hour. It uses 60 of the 100 minutes.',tool:{kind:'line',min:0,max:100,start:0,jumps:[60],step:10},math:'1 hour = 60 minutes'},
  {text:'Now find the minutes that are left.',tool:{kind:'line',min:0,max:100,start:0,jumps:[60],step:10},ask:{prompt:'How many minutes are left after 1 hour?',answer:'40',unit:'minutes',hint:'Jump from 60 up to 100.',wrong:{'60':'60 minutes are inside the hour. Find the rest.','0':'1 hour is 60 minutes, not 100.'}}},
  {text:'40 minutes are left. That is not enough for another hour.',tool:{kind:'bar',whole:100,parts:[60,40],labels:['1 hour','left over']},math:'100 − 60 = 40'},
  {text:'Put the hour and the minutes together.',tool:{kind:'bar',whole:100,parts:[60,40],labels:['1 hour','left over']},ask:{prompt:'How long is 100 minutes?',answer:'1 h 40 min',choices:['1 h 40 min','10 h 0 min','1 h 60 min'],hint:'How many hours did we make? What was left?',wrong:{'10 h 0 min':'That counts 10 minutes as an hour. An hour is 60 minutes.','1 h 60 min':'The 60 minutes are already the 1 hour. Write only what is left.'}}}]},
 trap:{story:'Kumar says 75 minutes is 7 hours 5 minutes.',tool:{kind:'line',min:0,max:80,start:0,jumps:[],step:5},right:'He split the digits instead of taking out 60 minutes',wrong:[['He should say 5 hours 7 minutes','Swapping the digits does not use 60 minutes for an hour.'],['75 minutes is less than 1 hour','75 is more than 60, so there is a full hour.']],clue:'How many minutes are in one hour?',fix:'75 − 60 = 15. So 75 minutes is 1 hour 15 minutes.'},
 explain:{ask:'Tell a friend why 70 minutes is 1 hour 10 minutes.',say:['1 hour is 60 minutes.','Take 60 from 70 and 10 are left.','So it is 1 hour 10 minutes.'],tool:{kind:'bar',whole:70,parts:[60,10],labels:['1 hour','minutes']}}},

'p1s-time-03':{
 outcome:'find the time half an hour or 1 hour later',
 warm:{link:'You will move the clock hands on. First count on in fives.',ask:'45, 50, 55, … What number comes next?',answer:'60',clue:'Add 5 to the last number.',then:'55 and 5 more is 60.',tool:{kind:'line',min:40,max:65,start:45,jumps:[5,5],step:5}},
 play:[
  {ask:'It is 3 o’clock. Show the time half an hour later.',tool:clock(180),done:clock(210),yes:'Half an hour is 30 minutes. The long hand went halfway round, to the 6.',hint:'Half an hour is half of a full turn of the long hand.'},
  {ask:'It is 9:45. Show the time half an hour later. Watch the hour.',tool:clock(585),done:clock(615),yes:'The time is 10:15. The long hand passed 12, so the hour changed from 9 to 10.',hint:'Go 15 minutes to reach 10 o’clock. Then go 15 more.'},
  {ask:'Lunch starts at 11:30. It lasts 1 hour. Show when it ends.',tool:clock(690),done:clock(750),yes:'It ends at 12:30. After 1 hour the long hand is back in the same place.',hint:'1 hour is one full turn of the long hand.'}],
 predict:{ask:'A game starts at 4:45 and lasts half an hour. Will it still be 4 something at the end?',right:'No, it goes into 5 something',wrong:'Yes, the hour stays 4',why:'Only 15 minutes are left until 5 o’clock. Half an hour is 30 minutes, so it goes past 5.',look:'Move forwards. 1 hour is a full turn of the long hand. Half an hour is half a turn.',goal:'find when something ends'},
 guide:{title:'Go to the next hour first',setup:'Swimming starts at 4:45 pm and lasts half an hour. When does it end?',frames:[
  f('Swimming starts at 4:45. Half an hour is 30 minutes. We move forwards.',clock(1005),'4:45 pm'),
  f('First jump 15 minutes to reach 5 o’clock.',clock(1020),'5:00 pm'),
  f('We used 15 of the 30 minutes. Jump 15 more. Swimming ends at 5:15.',clock(1035),'15 + 15 = 30'),
  f('For 1 hour, the long hand goes all the way round. 1 hour after 11:20 in the morning is 12:20, after noon.',clock(740),'12:20 pm')]},
 together:{problem:'Art class starts at 1:40 pm. It lasts half an hour. When does it end?',steps:[
  {text:'Start at 1:40. We go forwards, and stop first at 2 o’clock.',tool:clock(820),math:'1:40 pm'},
  {text:'Count in fives from 1:40 to 2:00.',tool:clock(820),ask:{prompt:'How many minutes is it to 2 o’clock?',answer:'20',unit:'minutes',hint:'Count the jumps from the 8 round to the 12.',wrong:{'60':'There are 60 minutes in an hour. 40 have gone already.','40':'40 minutes are past. Find how many are still to go.'}}},
  {text:'We used 20 minutes. Half an hour is 30, so 10 minutes are still left.',tool:clock(840),math:'30 − 20 = 10'},
  {text:'Now add the last 10 minutes after 2 o’clock.',tool:clock(840),ask:{prompt:'When does art class end?',answer:'2:10 pm',choices:['2:10 pm','1:70 pm','2:40 pm'],hint:'Start at 2:00 and count 10 minutes.',wrong:{'1:70 pm':'60 minutes make a new hour. There is no 70 on a clock.','2:40 pm':'That is 1 hour later. The class lasts half an hour.'}}}]},
 trap:{story:'A show starts at 8:30 am and lasts half an hour. Ben says it ends at 8:60.',tool:clock(510),right:'60 minutes make a new hour, so it is 9:00',wrong:[['He should count backwards from 8:30','The end comes after the start, so we count forwards.'],['The show ends at 9:30','That is 1 hour later, not half an hour.']],clue:'Turn the long hand half a turn. Where does it stop?',fix:'8:30 and 30 minutes more is 9:00 am.'},
 explain:{ask:'Tell a friend how to find 1 hour after 2:15.',say:['1 hour is one full turn of the long hand.','The minutes stay at 15.','The hour moves on, so it is 3:15.'],tool:clock(195)}},

'p1s-shape-01':{
 outcome:'name a rectangle, square, triangle, circle, half circle and quarter circle, even when turned',
 warm:{link:'Shapes have sides and corners. Count some corners first.',ask:'3 straight sticks make a closed shape. How many corners does it have?',answer:'3',clue:'A corner is where two sticks meet.',then:'3 sticks meet at 3 corners.',tool:draw('A closed shape made of 3 straight sticks',[{k:'poly',p:[[0,0],[6,0],[2,4]]}])},
 play:[
  {ask:'Shade little squares to make a bigger square.',tool:grid(5,4),done:grid(5,4,[0,1,5,6]),goal:t=>{const r=rectOf(t);return !!r&&r.w===r.h&&r.w>1;},yes:'A square has 4 straight sides that are all the same length. Yours has 4 square corners too.',hint:'Make it as tall as it is wide, with no holes.'},
  {ask:'Shade a rectangle that is not a square.',tool:grid(5,4),done:grid(5,4,[0,1,2,5,6,7]),goal:t=>{const r=rectOf(t);return !!r&&r.w!==r.h;},yes:'This rectangle has 4 square corners. Its long sides are longer than its short sides.',hint:'Make it wider than it is tall, with every row the same.'},
  {ask:'Match each clue to a shape.',tool:hand({mode:'sort',bins:['Triangle','Circle','Half circle','Quarter circle'],cards:['3 straight sides','No straight sides','1 straight side, 1 curve','2 straight sides, 1 curve'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Triangle','Circle','Half circle','Quarter circle'],cards:['3 straight sides','No straight sides','1 straight side, 1 curve','2 straight sides, 1 curve'],at:[0,1,2,3]}),yes:'Count the straight sides and look for a curve. That tells you the name.',hint:'Think of a round coin, then cut it in half, then in half again.'}],
 predict:{ask:'A square is turned to stand on one corner. What is it now?',right:'Still a square',wrong:'A different shape',why:'Turning does not change the sides or the corners. So the name stays the same.',look:'Count the straight sides and corners. Look for curves. Turning changes nothing.',goal:'name shapes any way round'},
 guide:{title:'Count sides, look for curves',setup:'How can we name a shape, even when it is turned?',frames:[
  f('Both shapes have 4 equal sides and 4 square corners. Both are squares, even the turned one.',draw('A square, and the same square turned onto its corner',[poly(box(0,0,4,4)),poly([[8.83,-.83],[11.66,2],[8.83,4.83],[6,2]])])),
  f('A rectangle has 4 square corners too. But its sides can be long and short.',draw('A long rectangle and a tall rectangle',[poly(box(0,0,6,3),'a'),poly(box(8,-1,3,6),'a')])),
  f('A triangle has 3 straight sides and 3 corners. It can point any way.',draw('Two triangles pointing different ways',[poly([[0,0],[5,0],[2,4]],'b'),poly([[7,4],[12,3],[9,0]],'b')])),
  f('A circle is round. Cut it in half for a half circle. Cut that in half for a quarter circle.',draw('A circle, a half circle and a quarter circle',[{k:'circle',c:[0,0],r:2.5,fill:'c'},{k:'sector',c:[7,-1],r:2.5,from:0,to:180,fill:'c'},{k:'sector',c:[12,-1],r:2.5,from:0,to:90,fill:'c'},word(0,-3.5,'circle'),word(7,-3.5,'half circle'),word(13,-3.5,'quarter circle')]))]},
 together:{problem:'Name this shape.',tool:draw('A quarter circle, turned',[{k:'sector',c:[0,0],r:4,from:135,to:225,fill:'d'}]),steps:[
  {text:'First look for a curve. This shape has 1 curved edge.',tool:draw('A quarter circle, turned',[{k:'sector',c:[0,0],r:4,from:135,to:225,fill:'d'}]),math:'1 curve'},
  {text:'Now count the straight sides.',tool:draw('A quarter circle, turned',[{k:'sector',c:[0,0],r:4,from:135,to:225,fill:'d'}]),ask:{prompt:'How many straight sides does it have?',answer:'2',hint:'Trace each straight edge with your finger.',wrong:{'1':'There is a straight edge at the top and another at the bottom.','3':'The third edge is curved, not straight.'}}},
  {text:'2 straight sides and 1 curve, with a square corner between the straight sides.',tool:draw('A quarter circle with its square corner marked',[{k:'sector',c:[0,0],r:4,from:135,to:225,fill:'d'},{k:'angle',at:[0,0],a:[-2.83,2.83],b:[-2.83,-2.83],right:true}]),math:'2 straight sides'},
  {text:'It is turned, but the name does not change.',tool:draw('A quarter circle, turned',[{k:'sector',c:[0,0],r:4,from:135,to:225,fill:'d'}]),ask:{prompt:'What is this shape?',answer:'Quarter circle',choices:['Quarter circle','Triangle','Half circle'],hint:'Count the straight sides. Then look for a curve and a square corner.',wrong:{'Triangle':'A triangle has 3 straight sides. This one has a curve.','Half circle':'A half circle has only 1 straight side.'}}}]},
 trap:{story:'Aisha sees a triangle pointing down. She says, “A triangle must point up, so this is not one.”',tool:draw('A triangle pointing down',[poly([[0,4],[6,4],[3,0]],'b')]),right:'Turning a shape does not change its name',wrong:[['A triangle pointing down has 4 sides','Count them again: there are 3 straight sides.'],['It is a quarter circle','A quarter circle has a curved edge. Is any edge here curved?']],clue:'Count the sides and corners of this shape.',fix:'It has 3 straight sides and 3 corners. It is a triangle.'},
 explain:{ask:'Tell a friend how a square and a rectangle are alike and different.',say:['Both have 4 straight sides and 4 square corners.','A square has all sides the same length.','This long rectangle has 2 long sides and 2 short sides.'],tool:draw('A square and a long rectangle',[poly(box(0,0,4,4)),poly(box(6,0,7,4),'a')])}},

'p1s-shape-02':{
 outcome:'join shapes to make a new shape, and say which pieces a shape is cut into',
 warm:{link:'You will join shapes. First name one of them.',ask:'Which shape has 3 straight sides?',answer:'Triangle',choices:['Triangle','Circle','Square'],clue:'Count the sides of each shape in your head.',then:'Triangle. It is the shape with 3 straight sides.'},
 play:[
  {ask:'Cut the circle into 2 equal pieces. Shade both pieces.',tool:hand({mode:'cut',shape:'circle',parts:1,shaded:0}),done:hand({mode:'cut',shape:'circle',parts:2,shaded:2}),yes:'2 half circles fit together to make 1 circle. A half circle is also called a semicircle.',hint:'Add one more piece, then shade each piece.'},
  {ask:'Cut the circle into quarters. Shade enough quarters to make a half circle.',tool:hand({mode:'cut',shape:'circle',parts:2,shaded:0}),done:hand({mode:'cut',shape:'circle',parts:4,shaded:2}),yes:'2 quarter circles make 1 half circle. So 4 quarter circles make a whole circle.',hint:'Quarters are 4 equal pieces. How much of the circle is a half?'},
  {ask:'You have a small square. Join another square like it to make a rectangle.',tool:grid(6,4,[],[7,8,13,14]),done:grid(6,4,[9,10,15,16],[7,8,13,14]),goal:t=>{const r=rectOf(t);return !!r&&r.area===8&&Math.min(r.w,r.h)===2;},yes:'2 matching squares joined side by side make a rectangle. There are no gaps and no overlaps.',hint:'Shade 4 more squares, as a square right next to the first one.'}],
 predict:{ask:'You join 2 matching half circles along their straight sides. What do you get?',right:'A circle',wrong:'A square',why:'The curved edges stay on the outside, so the new shape is round all the way. A square needs straight sides.',look:'Picture the pieces pushed together, with no gaps and no overlaps.',goal:'make shapes from other shapes'},
 guide:{title:'Join it, cut it',setup:'What new shapes can we make by joining pieces?',frames:[
  f('Here is a quarter circle. It has 2 straight sides and 1 curve.',draw('One quarter circle',[{k:'circle',c:[0,0],r:4,dash:true},{k:'sector',c:[0,0],r:4,from:0,to:90,fill:'c'}])),
  f('Join 2 quarter circles. They make a half circle.',draw('Two quarter circles making a half circle',[{k:'circle',c:[0,0],r:4,dash:true},{k:'sector',c:[0,0],r:4,from:0,to:90,fill:'c'},{k:'sector',c:[0,0],r:4,from:90,to:180,fill:'a'}])),
  f('Join 4 quarter circles. They make a whole circle, with no gaps.',draw('Four quarter circles making a circle',[0,1,2,3].map((i):FigureItem=>({k:'sector',c:[0,0],r:4,from:i*90,to:i*90+90,fill:i%2?'a':'c'}))),'2 + 2 = 4'),
  f('2 matching triangles can make a square. Cut the square along the line to get them back.',draw('A square made of two triangles',[poly([[0,0],[4,0],[4,4]]),poly([[0,0],[4,4],[0,4]],'a')]))]},
 together:{problem:'A square is cut from corner to corner, both ways.',steps:[
  {text:'Here are both lines, from corner to corner. They cut the square into small triangles.',tool:draw('A square cut along both diagonals',[poly([[0,0],[4,0],[2,2]]),poly([[4,0],[4,4],[2,2]],'a'),poly([[4,4],[0,4],[2,2]],'b'),poly([[0,4],[0,0],[2,2]],'d')])},
  {text:'Count the pieces, going round.',tool:draw('A square cut along both diagonals',[poly([[0,0],[4,0],[2,2]]),poly([[4,0],[4,4],[2,2]],'a'),poly([[4,4],[0,4],[2,2]],'b'),poly([[0,4],[0,0],[2,2]],'d')]),ask:{prompt:'How many triangles are there?',answer:'4',hint:'Count one for each colour.',wrong:{'2':'One cut would give 2. There are 2 cuts here.'}}},
  {text:'Now take away 2 triangles. Keep the bottom one and the left one, still touching.',tool:draw('The bottom and left triangles joined',[poly([[0,0],[4,0],[2,2]]),poly([[0,4],[0,0],[2,2]],'d')])},
  {text:'Look only at the outside edge of the 2 joined pieces.',tool:draw('The bottom and left triangles joined',[poly([[0,0],[4,0],[2,2]]),poly([[0,4],[0,0],[2,2]],'d')]),ask:{prompt:'What shape do the 2 pieces make?',answer:'A bigger triangle',choices:['A bigger triangle','A square','A circle'],hint:'Count the straight sides around the outside.',wrong:{'A square':'A square has 4 sides. Count the outside edges again.','A circle':'A circle has a curved edge. These edges are straight.'}}}]},
 trap:{story:'Jun says, “2 quarter circles make a whole circle.”',tool:draw('Two quarter circles joined',[{k:'sector',c:[0,0],r:4,from:0,to:90,fill:'c'},{k:'sector',c:[0,0],r:4,from:90,to:180,fill:'a'}]),right:'2 quarters make only a half circle',wrong:[['Quarter circles cannot be joined','They can. Their straight sides fit side by side.'],['2 quarters make a square','The curved edges stay outside, so it is not a square.']],clue:'Push the 2 pieces together. Is the shape round all the way?',fix:'2 quarter circles make a half circle. 4 quarter circles make a circle.'},
 explain:{ask:'Tell a friend what shapes are in this picture.',say:['There is a square at the bottom.','There is a triangle on top.','Together they look like a house.'],tool:draw('A square with a triangle on top',[poly(box(0,0,6,6)),poly([[0,6],[6,6],[3,9.5]],'b')])}},

'p1s-shape-03':{
 outcome:'copy a figure onto a grid by counting the spaces and directions',
 warm:{link:'To copy a shape you count spaces. Count some jumps first.',ask:'A frog jumps 1 space at a time from 0 to 5. How many jumps?',answer:'5',clue:'Count the curves, not the marks.',then:'There are 5 jumps from 0 to 5.',tool:{kind:'line',min:0,max:6,start:0,jumps:[1,1,1,1,1],step:1}},
 play:[
  {ask:'Copy the blue shape onto the right side. One square is done for you.',tool:grid(9,4,[],[0,9,18,19,23]),done:grid(9,4,[5,14,24],[0,9,18,19,23]),yes:'Your copy is like the first: down 2 squares, then 1 square across.',hint:'The square already done matches the bottom left square of the shape. Start from there.'},
  {ask:'Copy the stairs onto the right side.',tool:grid(9,4,[],[0,9,10,18,19,20,25]),done:grid(9,4,[5,14,15,23,24],[0,9,10,18,19,20,25]),yes:'Each step of the stairs is 1 square higher. You kept every count the same.',hint:'Count the squares in each row: 1, then 2, then 3.'},
  {ask:'Copy the cup onto the right side.',tool:grid(9,4,[],[0,2,9,11,18,19,20,25]),done:grid(9,4,[5,7,14,16,23,24],[0,2,9,11,18,19,20,25]),yes:'You copied the gap too. A good copy has the same squares filled and the same squares empty.',hint:'Go row by row. Leave the middle empty where the first shape is empty.'}],
 predict:{ask:'A line goes across from the 1st dot to the 4th dot. How many spaces long is it?',right:'3',wrong:'4',why:'There are 4 dots but only 3 gaps between them. A length is made of the gaps.',look:'Count the spaces between dots, not the dots. Check the direction of each move.',goal:'copy a figure on a grid'},
 guide:{title:'One side at a time',setup:'How do we copy this shape onto the empty dots?',frames:[
  f('Start at the same dot on the copy. It is the blue one, at the bottom left.',copyPicture(ell,1,'A shape to copy and an empty dot grid')),
  f('The first side goes 3 spaces right. Count the gaps, not the dots. Draw it.',copyPicture(ell,2,'The bottom side is copied'),'3 right'),
  f('Next go 1 up, then 2 left.',copyPicture(ell,4,'Three sides are copied'),'1 up, 2 left'),
  f('Finish with 2 up, 1 left and 3 down. The copy matches.',copyPicture(ell,7,'The whole shape is copied'),'2 up, 1 left, 3 down')]},
 together:{problem:'Copy this triangle. Start at the bottom left dot.',steps:[
  {text:'Find the start dot first. Then look at the bottom side. It goes to the right.',tool:draw('A triangle on a dot grid',[...dotGrid(4,4),path([[0,0],[4,0],[4,3],[0,0]])]),math:'start, then right'},
  {text:'Count the gaps along the bottom side.',tool:draw('A triangle on a dot grid',[...dotGrid(4,4),path([[0,0],[4,0],[4,3],[0,0]])]),ask:{prompt:'How many spaces long is the bottom side?',answer:'4',hint:'Count each jump from one dot to the next.',wrong:{'5':'That counts the dots. Count the gaps between them.'}}},
  {text:'Draw 4 spaces to the right on your copy.',tool:draw('A copy with only the bottom side',[...dotGrid(4,4),path([[0,0],[4,0]])]),math:'4 right'},
  {text:'Look at the second side of the triangle.',tool:draw('A triangle on a dot grid',[...dotGrid(4,4),path([[0,0],[4,0],[4,3],[0,0]])]),ask:{prompt:'What is the next move?',answer:'3 up',choices:['3 up','4 up','3 left'],hint:'Which way does it go, and across how many gaps?',wrong:{'4 up':'That counts the 4 dots. There are 3 gaps.','3 left':'This side goes straight up, not across.'}}},
  {text:'Join the top dot back to the start. The slanting side closes the triangle.',tool:draw('The finished copy of the triangle',[...dotGrid(4,4),path([[0,0],[4,0],[4,3],[0,0]])])}]},
 trap:{story:'Lina copies a line that is 3 spaces long. She counts 4 dots and draws 4 spaces.',tool:draw('A line 3 spaces long above a line 4 spaces long',[...dotGrid(4,2),path([[0,2],[3,2]]),path([[0,0],[4,0]]),word(-1.3,2,'Look'),word(-1.3,0,'Lina')]),right:'She counted the dots instead of the spaces',wrong:[['She drew it in the wrong direction','Both lines go across. Compare how long they are.'],['She should draw 5 spaces','That would be even longer than the first line.']],clue:'How many gaps are there in the line she copied?',fix:'The line has 3 gaps. Draw 3 spaces.'},
 explain:{ask:'Tell a friend how to copy this shape.',say:['Start at the same dot.','Count the spaces for each side and check the direction.','Draw one side at a time: 2 right, 2 up, 2 left, 2 down.'],tool:draw('A square 2 spaces wide on a dot grid',[...dotGrid(3,3),path([[0,0],[2,0],[2,2],[0,2],[0,0]])])}},

'p1s-graph-01':{
 outcome:'read a picture graph to find how many, how many more and how many altogether',
 warm:{link:'Reading a graph ends with adding. Warm up your adding.',ask:'What is 4 + 3 + 2?',answer:'9',clue:'Add the first two numbers, then add the last one.',then:'4 + 3 = 7, and 7 + 2 = 9.',tool:{kind:'counters',count:7,frame:10}},
 play:[
  {ask:'This is a graph. Each square is 1 vote. Give the bottom row 5 votes, starting at the left.',tool:grid(6,3,[],[0,1,2,3,6,7]),done:grid(6,3,range(12,5),[0,1,2,3,6,7]),yes:'One square stands for one vote, so 5 squares mean 5 votes.',hint:'Shade one square for each vote in the bottom row.'},
  {ask:'The top row has 2 votes. Give the bottom row 3 more votes than the top row. Start at the left.',tool:grid(7,2,[],[0,1]),done:grid(7,2,range(7,5),[0,1]),yes:'The bottom row has 5. It sticks out 3 squares past the top row. That is how many more.',hint:'Start at the left. Match the top row, then add 3 more.'},
  {ask:'Each star is 1 child. Put the rows in order, from fewest to most.',tool:hand({mode:'order',cards:['Cats ★★★★','Dogs ★★','Fish ★★★★★','Birds ★★★'],ends:['fewest','most']}),done:hand({mode:'order',cards:['Dogs ★★','Birds ★★★','Cats ★★★★','Fish ★★★★★'],ends:['fewest','most']}),yes:'Fish has the most stars and Dogs has the fewest. A longer row means more.',hint:'Count the stars on each card. Put the smallest count first.'}],
 predict:{ask:'Each circle means 1 vote. A row has 5 circles. How many votes is that?',right:'5',wrong:'1, because it is one row',why:'The key says every circle is one vote. So you count each circle, not the row.',look:'Read the key first. Find the right row, then count each picture once.',goal:'read a picture graph'},
 guide:{title:'Read the key, then count',setup:'Our class voted for a fruit. What does the graph tell us?',frames:[
  f('First read the key. Each circle means 1 vote. The apple row has 5 circles: 5 votes.',graph([['Apple',5],['Banana',3],['Orange',6],['Pear',2]],'Fruit votes: apple 5, banana 3, orange 6, pear 2'),'Apple: 5'),
  f('Which fruit won? Orange has the longest row, with 6 votes.',graph([['Apple',5],['Banana',3],['Orange',6],['Pear',2]],'Orange has the longest row'),'Orange: 6'),
  f('How many more chose apple than pear? Match them in pairs. 3 apple circles have no partner.',graph([['Apple',5],['Pear',2]],'Apple 5 and pear 2'),'5 − 2 = 3'),
  f('How many votes altogether? Add every row. 16 children voted.',graph([['Apple',5],['Banana',3],['Orange',6],['Pear',2]],'All four rows'),'5 + 3 + 6 + 2 = 16')]},
 together:{problem:'The graph shows the pets of some children.',tool:graph([['Cat',4],['Dog',6],['Fish',3]],'Pets: cat 4, dog 6, fish 3'),steps:[
  {text:'Read the key: 1 circle is 1 pet. Count the cat row. There are 4 cats.',tool:graph([['Cat',4],['Dog',6],['Fish',3]],'Pets: cat 4, dog 6, fish 3'),math:'Cat: 4'},
  {text:'Now compare the dog row with the cat row.',tool:graph([['Cat',4],['Dog',6],['Fish',3]],'Pets: cat 4, dog 6, fish 3'),ask:{prompt:'How many more dogs are there than cats?',answer:'2',hint:'Count the dog circles that stick out past the cats.',wrong:{'6':'6 is all the dogs. Find only the extra ones.','10':'That adds the rows. “How many more” compares them.'}}},
  {text:'6 take away 4 leaves 2. Next, find all the pets.',tool:graph([['Cat',4],['Dog',6],['Fish',3]],'Pets: cat 4, dog 6, fish 3'),math:'6 − 4 = 2'},
  {text:'Add all three rows.',tool:graph([['Cat',4],['Dog',6],['Fish',3]],'Pets: cat 4, dog 6, fish 3'),ask:{prompt:'How many pets are there altogether?',answer:'13',hint:'Add the cats and dogs first. Then add the fish.',wrong:{'10':'That is cats and dogs only. Add the fish too.','3':'3 is the number of rows, or just the fish. Count every circle.'}}}]},
 trap:{story:'Ravi is asked, “How many more chose red than blue?” He says 6.',tool:graph([['Red',6],['Blue',4]],'Red 6, blue 4'),right:'He told how many chose red, not how many more',wrong:[['He should add the rows to get 10','Adding gives how many altogether, not how many more.'],['He should say 4, for the blue row','4 is how many chose blue. The question asks how many more.']],clue:'Match the two rows circle by circle. What is left over?',fix:'6 − 4 = 2. 2 more chose red than blue.'},
 explain:{ask:'Tell a friend how to find the total in this graph.',say:['Each circle means 1.','Count the top row: 3, and the bottom row: 4.','3 and 4 make 7 altogether.'],tool:graph([['Kites',3],['Balls',4]],'Kites 3, balls 4')}}
};
export default lessons;
