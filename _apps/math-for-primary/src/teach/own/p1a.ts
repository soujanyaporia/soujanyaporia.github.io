import {f,draw,box,hand,type OwnLessons} from './types';
import type {Tool} from '../model';
import type {Fill,FigureItem} from '../../primary/library/figure';

const n=(count:number,f0:(i:number)=>FigureItem):FigureItem[]=>Array.from({length:count},(_,i)=>f0(i));
const word=(x:number,y:number,t:string,big=false):FigureItem=>({k:'text',at:[x,y],t,...(big?{big}:{})});
const dot=(x:number,y:number,fill:Fill,r=.42):FigureItem=>({k:'circle',c:[x,y],r,fill});
/** Ten-sticks and single cubes, to scale, with what they are written underneath. */
const blocks=(tens:number,ones:number,x=0,note=true,fill:Fill='c'):FigureItem[]=>{
 const rods=n(tens,i=>({k:'poly',p:box(x+i*1.4,0,1,10),fill})),cuts=Array.from({length:tens},(_,i)=>n(9,j=>({k:'line',p:[[x+i*1.4,j+1],[x+i*1.4+1,j+1]],thin:true}))).flat();
 const at=x+tens*1.4+(tens?1:0),cubes=n(ones,i=>({k:'poly',p:box(at+Math.floor(i/10)*1.4,i%10,1,1),fill:'b'}));
 const wide=(tens?tens*1.4+1:0)+Math.max(1,Math.ceil(ones/10))*1.4;
 return [...rods,...cuts,...cubes,...(note?[word(x+wide/2,-1.6,`${tens} ${tens===1?'ten':'tens'} ${ones} ${ones===1?'one':'ones'}`)]:[])];
};
const tensOnes=(tens:number,ones:number,label?:string):Tool=>draw(label??`${tens} sticks of ten and ${ones} single cubes`,blocks(tens,ones));
/** The same blocks with nothing written under them, for pictures the child has to read. */
const bare=(tens:number,ones:number):Tool=>draw('Long sticks of ten and single cubes to count',blocks(tens,ones,0,false));
/** Two numbers built side by side. */
const pair=(a:[number,number],b:[number,number],label:string):Tool=>{const gap=(a[0]*1.4+4.5);return draw(label,[...blocks(a[0],a[1],0,false),...blocks(b[0],b[1],gap+2,false,'a'),word((a[0]*1.4+1.4)/2,-1.6,String(a[0]*10+a[1]),true),word(gap+2+(b[0]*1.4+1.4)/2,-1.6,String(b[0]*10+b[1]),true)]);};
/** Dots in rows of five; `cross` marks the last few as gone. */
const fives=(count:number,fill:Fill,x=0,cross=0):FigureItem[]=>n(count,i=>dot(x+i%5,-Math.floor(i/5),i>=count-cross?'none':fill)).concat(n(cross,k=>{const i=count-cross+k,cx=x+i%5,cy=-Math.floor(i/5);return {k:'line',p:[[cx-.4,cy-.4],[cx+.4,cy+.4]]};}));
const ducks=(a:number,b:number,joined:boolean,label:string):Tool=>joined
 ?draw(label,[{k:'poly',p:box(-.7,-2.7,5.4,3.4)},...n(a+b,i=>dot(i%5,-Math.floor(i/5),i<a?'c':'b')),word(2,-3.6,'all together')])
 :draw(label,[...fives(a,'c'),...fives(b,'b',7),word(2,-2.6,`${a} swim`),word(7+Math.min(b,5)/2-.5,-2.6,`${b} come`)]);
/** A queue of children; `marks` writes 1st, 2nd, 3rd under the first few. */
const queue=(names:string[],marks=0,hit=-1,label='A queue of children. The front is on the left.'):Tool=>{
 const nth=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th'];
 return draw(label,[...names.flatMap((t,i):FigureItem[]=>[dot(i*2,0,i===hit?'b':'c',.8),word(i*2,0,t)]),...n(marks,i=>word(i*2,-1.7,nth[i])),word(0,1.8,'front'),word((names.length-1)*2,1.8,'back')]);
};
/** Two sides of an equals sign, as counters. */
const sides=(left:number[],right:number[],sign:string,label:string):Tool=>{
 const half=(parts:number[],x:number):FigureItem[]=>{let i=0;return [{k:'poly' as const,p:box(x-.7,-1.7,5.4,2.4)},...parts.flatMap((m,g)=>n(m,()=>{const k=i++;return dot(x+k%5,-Math.floor(k/5),g?'b':'c');})),word(x+2,-2.7,parts.join(' and '))];};
 return draw(label,[...half(left,0),word(6,-.5,sign,true),...half(right,8)]);
};
const line=(min:number,max:number,start:number,jumps:number[],step=1):Tool=>({kind:'line',min,max,start,jumps,step});
const counters=(count:number,frame:10|20=10):Tool=>({kind:'counters',count,frame});
const away=(start:number,gone:number):Tool=>({kind:'take-away',start,removed:Array.from({length:gone},(_,i)=>start-1-i)});
const bond=(whole:number,a:number,b:number,more:{hide?:'whole'|'a'|'b';covered?:'a'|'b'}={}):Tool=>({kind:'bond',whole,parts:[a,b],locked:true,...more});

/** Hands-on starting points and finishes for `play`. */
const build=(tens:number,ones:number):Tool=>hand({mode:'blocks',places:[10,1],counts:[tens,ones]});
const sortCards=(bins:string[],cards:string[],at:(number|null)[]=cards.map(()=>null)):Tool=>hand({mode:'sort',bins,cards,at});
const line2=(cards:string[],ends:[string,string]):Tool=>hand({mode:'order',cards,ends});
const squares=(w:number,h:number,on:number[],fixed:number[]=[]):Tool=>hand({mode:'grid',w,h,on,fixed});
const upTo=(from:number,count:number):number[]=>Array.from({length:count},(_,i)=>from+i);
const join=(parts:number[],joined:number[]=[]):Tool=>({kind:'join-parts',parts,joined,hideValue:true});
const freeBond=(whole:number,a:number,b:number):Tool=>({kind:'bond',whole,parts:[a,b]});
const isCounters=(count:number)=>(t:Tool)=>t.kind==='counters'&&t.count===count;
const isCrossed=(count:number)=>(t:Tool)=>t.kind==='take-away'&&t.removed.length===count;

const lessons:OwnLessons={
'p1s-wn-01':{
 play:[
  {ask:'Here are 14 loose cubes. Swap 10 of them for 1 long stick.',tool:build(0,14),done:build(1,4),yes:'14 is 1 ten and 4 ones. It is the same amount, and now you can see it quickly.',hint:'Press the button that swaps 10 ones for 1 ten.'},
  {ask:'Now swap these, so fewer than 10 loose cubes are left. How many cubes are there?',tool:build(1,17),done:build(2,7),yes:'2 tens and 7 ones. You can count 10, 20, then 21 up to 27.',hint:'10 loose cubes can become 1 more long stick.'},
  {ask:'Build 52 cubes. Use as many long sticks as you can.',tool:build(0,0),done:build(5,2),yes:'5 sticks and 2 cubes make 52. You counted in tens first, then in ones.',hint:'Count your sticks in tens. Stop at 50, then add single cubes.'}],
 outcome:'count a big pile by making tens, then say and write the number',
 warm:{link:'Making groups of ten helps you count. First, fill one ten.',ask:'A ten frame has 8 counters. How many more counters will fill it?',answer:'2',clue:'Count the empty boxes.',then:'There are 2 empty boxes. 8 and 2 make 10.',tool:counters(8)},
 predict:{ask:'One bag holds 10 shells. What is the quick way to count 4 full bags?',right:'Count in tens: 10, 20, 30, 40',wrong:'Count each bag as 1',why:'Each bag holds 10 shells, so it counts as ten. Counting each bag as 1 only counts the bags.',look:'Count the tens first. Then count on the single ones.',goal:'count a big pile using tens'},
 guide:{title:'Make tens, then count on',setup:'Mei has a pile of shells. There are 4 bags of 10 shells and 3 more. How many shells?',frames:[
  f('Mei puts her shells in bags. Each full bag has 10 shells. Here are the 10 shells in one bag.',counters(10)),
  f('She has 4 full bags. Each bag is a ten. Count in tens: 10, 20, 30, 40.',tensOnes(4,0,'4 sticks of ten, one for each bag'),'10, 20, 30, 40'),
  f('3 shells are left over. They are not a full ten. Count on one at a time: 41, 42, 43.',tensOnes(4,3),'40, 41, 42, 43'),
  f('There are 43 shells. 4 tells the tens. 3 tells the ones.',tensOnes(4,3),'40 + 3 = 43')]},
 together:{problem:'Ali counts 2 bundles of 10 straws and 6 loose straws. How many straws?',steps:[
  {text:'Each bundle has 10 straws. We count the bundles first, because tens are quick.',tool:bare(2,6),math:'10, 20'},
  {text:'Now count on the loose straws, one at a time.',tool:bare(2,6),ask:{prompt:'How many straws are there altogether?',answer:'26',hint:'Start at 20. Count 6 more.',wrong:{'8':'Each bundle is 10 straws, not 1 straw.','80':'The loose straws count as ones, not tens.'}}},
  {text:'20, then 21, 22, 23, 24, 25, 26. There are 26 straws.',tool:bare(2,6),math:'20 + 6 = 26'},
  {text:'Look at the number 26. The right digit counts the loose straws.',tool:bare(2,6),ask:{prompt:'What digit is in the ones place of 26?',answer:'6',hint:'How many straws are not in a bundle?',wrong:{'2':'2 counts the bundles of ten.'}}}]},
 trap:{story:'Ben has 3 bags of 10 beads and 4 more beads. He counts “1, 2, 3, 4, 5, 6, 7”. He says there are 7 beads.',tool:bare(3,4),right:'He counted each bag as 1 bead',wrong:[['He forgot the loose beads','He did count them. Look at how he counted the bags.'],['He counted the loose beads twice','He counted 4 loose beads only once. Look at the bags.']],clue:'How many beads are inside one bag?',fix:'Each bag is 10. Count 10, 20, 30, then 31, 32, 33, 34. There are 34 beads.'},
 explain:{ask:'Tell a friend how to count the cubes in this picture.',say:['Count the long sticks in tens: 10, 20, 30.','Then count on the single cubes: 31, 32.','There are 32 cubes.'],tool:bare(3,2)}},

'p1s-wn-02':{
 play:[
  {ask:'Build the number 27 with long sticks and single cubes.',tool:build(0,0),done:build(2,7),yes:'The 2 in 27 is 2 long sticks, which is 20. The 7 is 7 single cubes.',hint:'Look at the left digit for the sticks, and the right digit for the cubes.'},
  {ask:'Make 27 another way. Break 1 long stick into single cubes.',tool:build(2,7),done:build(1,17),yes:'1 ten and 17 ones is still 27. Each long stick is worth 10 cubes.',hint:'Press the button that breaks 1 ten into 10 ones.'},
  {ask:'Look at the digit on each card. Is it worth tens or ones?',tool:sortCards(['Tens','Ones'],['6 in 65','5 in 65','8 in 18','8 in 81']),done:sortCards(['Tens','Ones'],['6 in 65','5 in 65','8 in 18','8 in 81'],[0,1,1,0]),yes:'On the left, a digit counts tens. On the right, it counts ones. The 8 in 81 is worth 80.',hint:'Find where the digit sits in the number: left or right?'}],
 outcome:'tell how many tens and ones are in a number, and what each digit is worth',
 warm:{link:'A number is made of tens and ones. Start with just tens.',ask:'How many tens make 30?',answer:'3',clue:'Count in tens until you reach 30. Count your jumps.',then:'10, 20, 30. That is 3 tens.',tool:bare(3,0)},
 predict:{ask:'Sara has 57 beads. What does the 5 in 57 stand for?',right:'5 tens, which is 50',wrong:'Just 5 beads',why:'The 5 counts strings of 10 beads. So it is worth 50, not 5.',look:'The left digit counts tens. The right digit counts ones.',goal:'say what each digit is worth'},
 guide:{title:'What is each digit worth?',setup:'Sara has 57 beads. How many tens and how many ones is that?',frames:[
  f('Sara strings 57 beads. She makes strings of 10. She gets 5 strings and 7 loose beads.',tensOnes(5,7)),
  f('The 5 is on the left. It counts tens. 5 tens is 50 beads, not 5 beads.',draw('5 strings of ten, which is 50',blocks(5,0)),'5 tens = 50'),
  f('The 7 is on the right. It counts ones. 7 ones is 7 beads.',draw('7 loose beads',blocks(0,7)),'7 ones = 7'),
  f('Put them together. 50 and 7 make 57.',tensOnes(5,7),'50 + 7 = 57')]},
 together:{problem:'Break the number 84 into tens and ones.',steps:[
  {text:'Look at the left digit first. It is 8, and it counts tens.',tool:bare(8,4),math:'8 tens'},
  {text:'Each stick is 10. Think about what 8 sticks are worth.',tool:bare(8,4),ask:{prompt:'What is the 8 in 84 worth?',answer:'80',hint:'Count 8 sticks in tens.',wrong:{'8':'That is the number of sticks. Each stick is 10.'}}},
  {text:'The 8 is worth 80. The right digit is left for the single cubes.',tool:bare(8,4),math:'80 + 4 = 84'},
  {text:'Now read the ones place of 84.',tool:bare(8,4),ask:{prompt:'How many ones are in 84?',answer:'4',hint:'Count the single cubes.',wrong:{'8':'8 is in the tens place.','84':'84 is the whole number. Count only the single cubes.'}}}]},
 trap:{story:'Ravi looks at 36. He says, “The 3 is worth 3 and the 6 is worth 6.”',tool:bare(3,6),right:'The 3 means 3 tens, so it is worth 30',wrong:[['The 6 means 6 tens','Look at the right side. The 6 counts single cubes.'],['Ravi is right','Count the cubes in the 3 long sticks. Is it 3?']],clue:'What does each long stick hold?',fix:'36 is 3 tens and 6 ones. The 3 is worth 30. The 6 is worth 6.'},
 explain:{ask:'Show a friend why the two 4s in 44 are not worth the same.',say:['The left 4 counts tens, so it is worth 40.','The right 4 counts ones, so it is worth 4.','40 and 4 make 44.'],tool:bare(4,4)}},

'p1s-wn-03':{
 play:[
  {ask:'Build the number fifty.',tool:build(0,0),done:build(5,0),yes:'Fifty is 5 tens and no ones. We write 50.',hint:'Fifty sounds like five tens.'},
  {ask:'Now build the number fifteen. Listen to the end of the word.',tool:build(0,0),done:build(1,5),yes:'Fifteen is 1 ten and 5 ones: 15. Fifty was 5 tens. The two words sound alike!',hint:'A teen number has just 1 ten.'},
  {ask:'Put each card with its number.',tool:sortCards(['26','62'],['twenty-six','sixty-two','6 tens 2 ones','2 tens 6 ones']),done:sortCards(['26','62'],['twenty-six','sixty-two','6 tens 2 ones','2 tens 6 ones'],[0,1,1,0]),yes:'The first part of the name tells the tens. We write the tens first.',hint:'Twenty means 2 tens. Sixty means 6 tens.'}],
 outcome:'read a number name up to 100 and write it as a number, and say a number in words',
 warm:{link:'Number names tell you the tens and the ones. Start with tens and ones.',ask:'Which number has 5 tens and 8 ones?',answer:'58',clue:'Write the tens digit first.',then:'5 tens and 8 ones make 58.',tool:tensOnes(5,8)},
 predict:{ask:'We hear “twenty-four”. Which part tells the tens?',right:'Twenty',wrong:'Four',why:'Twenty means 2 tens. Four means 4 ones. So we write 2 first and then 4.',look:'The first part of the name tells the tens. The last part tells the ones.',goal:'write a number from its name'},
 together:{problem:'Write “sixty-eight” as a number.',steps:[
  {text:'Split the name into two parts, sixty and eight. Sixty tells the tens.',tool:tensOnes(6,0,'6 sticks of ten for sixty'),math:'sixty = 60'},
  {text:'Now think how many tens sixty has.',tool:bare(6,8),ask:{prompt:'Which digit goes in the tens place?',answer:'6',hint:'Sixty sounds like six tens.',wrong:{'60':'The tens place takes one digit only.','8':'Eight is the ones part.'}}},
  {text:'We write 6 in the tens place. Eight goes in the ones place.',tool:bare(6,8),math:'6 tens 8 ones'},
  {text:'Put the two digits side by side, tens first.',tool:bare(6,8),ask:{prompt:'Write sixty-eight as a number.',answer:'68',hint:'Tens digit, then ones digit.',wrong:{'608':'Do not write 60 and then 8. The 8 takes the place of the 0.','86':'Tens come first. Sixty is the tens.'}}}]},
 trap:{story:'Siti hears “forty-five”. She writes 405.',tool:bare(4,5),right:'She wrote all of forty, then five, side by side',wrong:[['She swapped the tens and the ones','Swapping would give 54. Her number has three digits.'],['Forty-five has three digits','Numbers from 10 to 99 have two digits.']],clue:'How many digits does a number under 100 have?',fix:'Forty-five is 4 tens and 5 ones. Write 45.'},
 explain:{ask:'Tell a friend how to say 73 in words.',say:['7 is in the tens place, so say seventy.','3 is in the ones place, so say three.','The number is seventy-three.'],tool:bare(7,3)}},

'p1s-wn-04':{
 play:[
  {ask:'Is each number more than 40 or less than 40?',tool:sortCards(['More than 40','Less than 40'],['51','29','38','60']),done:sortCards(['More than 40','Less than 40'],['51','29','38','60'],[0,1,1,0]),yes:'29 and 38 have lots of ones, but fewer than 4 tens. So they are less than 40.',hint:'40 is 4 tens. Count the tens in each number.'},
  {ask:'Here is 39. Add one cube at a time until you get 4 long sticks.',tool:build(3,9),done:build(4,0),yes:'Just 1 more than 39 is 40. It has more tens, so it beats every number with 3 tens.',hint:'Add 1 cube. When you have 10 cubes, swap them.'},
  {ask:'Put the numbers in order, from smallest to biggest.',tool:line2(['72','27','70','68'],['smallest','biggest']),done:line2(['27','68','70','72'],['smallest','biggest']),yes:'Tens decide first: 2, then 6, then 7. 70 and 72 have the same tens, so the ones decide.',hint:'Look at the left digit of each number first.'}],
 outcome:'choose the bigger of two numbers and put the sign > or < between them',
 warm:{link:'To compare numbers, look at their tens. Start with tens only.',ask:'Which is more, 5 tens or 3 tens?',answer:'5 tens',choices:['5 tens','3 tens'],clue:'Each ten is a long stick. Which pile has more sticks?',then:'5 tens is 50 and 3 tens is 30, so 5 tens is more.'},
 predict:{ask:'Look at 52 and 38. Which number is bigger?',right:'52',wrong:'38',why:'52 has 5 tens but 38 has only 3 tens. The 8 ones cannot make up for that.',look:'Compare the tens first. Only if the tens match, compare the ones.',goal:'find the bigger number'},
 guide:{title:'Tens first, then ones',setup:'Jun has 52 marbles. Lina has 38 marbles. Who has more?',frames:[
  f('Jun has 5 tens and 2 ones. Lina has 3 tens and 8 ones.',pair([5,2],[3,8],'52 on the left and 38 on the right')),
  f('Look at the tens first. 5 tens is more than 3 tens. So 52 is bigger, even though 8 ones beat 2 ones.',pair([5,2],[3,8],'52 has more tens than 38'),'52 > 38'),
  f('The sign opens wide to the bigger number. Its small point faces the smaller number.',pair([5,2],[3,8],'52 is bigger than 38'),'52 > 38; 38 < 52'),
  f('If the tens are the same, look at the ones. 46 and 43 both have 4 tens. 6 beats 3.',pair([4,6],[4,3],'46 on the left and 43 on the right'),'46 > 43')]},
 together:{problem:'Which is bigger, 67 or 76?',steps:[
  {text:'Build both numbers. We look at tens first, because a ten is worth much more than a one.',tool:pair([6,7],[7,6],'67 on the left and 76 on the right')},
  {text:'Compare the long sticks.',tool:pair([6,7],[7,6],'67 and 76'),ask:{prompt:'Which number has more tens?',answer:'76',choices:['67','76'],hint:'Count the long sticks on each side.',wrong:{'67':'67 has 6 tens. Count the other side.'}}},
  {text:'7 tens is more than 6 tens. So 76 is bigger. We do not need the ones.',tool:pair([6,7],[7,6],'76 is bigger'),math:'7 tens > 6 tens'},
  {text:'Now write it with a sign, starting with 67.',tool:pair([6,7],[7,6],'67 and 76'),ask:{prompt:'Which sign goes in 67 □ 76?',answer:'<',choices:['<','>'],hint:'The wide side faces the bigger number.',wrong:{'>':'The wide side of > faces 67. But 67 is smaller.'}}}]},
 trap:{story:'Tom says 29 is bigger than 41 “because 9 is the biggest number there”.',tool:pair([2,9],[4,1],'29 on the left and 41 on the right'),right:'He looked at the ones before the tens',wrong:[['He should look at the 1 in 41','The 1 is only one cube. Look at the long sticks.'],['29 and 41 are the same size','Count the long sticks. 2 and 4 are not the same.']],clue:'Which side has more long sticks?',fix:'29 has 2 tens. 41 has 4 tens. So 41 is bigger. 29 < 41.'},
 explain:{ask:'Teach a friend why 50 is bigger than 49.',say:['50 has 5 tens and 49 has only 4 tens.','So 50 is bigger, even though 49 has 9 ones.'],tool:pair([5,0],[4,9],'50 on the left and 49 on the right')}},

'p1s-wn-05':{
 play:[
  {ask:'The pattern is 5, 10, 15. Move the marker to the number that comes next.',tool:hand({mode:'slide',min:0,max:30,step:1,value:15,ticks:6}),done:hand({mode:'slide',min:0,max:30,step:1,value:20,ticks:6}),yes:'Every jump is 5. So after 15 comes 20.',hint:'How far is it from 5 to 10? Jump that far again.'},
  {ask:'How big is the jump in each pattern?',tool:sortCards(['Jumps of 2','Jumps of 10'],['6, 8, 10','6, 16, 26','41, 43, 45','41, 51, 61']),done:sortCards(['Jumps of 2','Jumps of 10'],['6, 8, 10','6, 16, 26','41, 43, 45','41, 51, 61'],[0,1,0,1]),yes:'Patterns can start the same but jump differently. Look at two numbers to find the jump.',hint:'Count from the first number to the second number.'},
  {ask:'The pattern is 23, 33, 43. Here is 43. Change it to the next number.',tool:build(4,3),done:build(5,3),yes:'The next number is 53. Each jump of 10 adds 1 long stick, and the ones stay.',hint:'What changes from 23 to 33? Do the same again.'}],
 outcome:'find the jump in a number pattern and write the next number',
 warm:{link:'A pattern moves on by counting. Warm up your counting.',ask:'What number comes just after 49?',answer:'50',clue:'9 ones and 1 more make a new ten.',then:'After 49 comes 50.',tool:line(45,55,49,[])},
 predict:{ask:'Look at 15, 25, 35. What happens each time?',right:'It goes up by 10',wrong:'It goes up by 1',why:'From 15 to 25 is 10 steps, and so is 25 to 35. Going up by 1 would give 16 after 15.',look:'Find the jump between two numbers. Check it on the next two.',goal:'carry on a number pattern'},
 guide:{title:'Find the jump, then jump again',setup:'The house numbers are 15, 25, 35. What number comes next?',frames:[
  f('The house numbers are 15, 25 and 35. Start at 15 on the number line.',line(10,50,15,[],5),'15, 25, 35, □'),
  f('How far is it from 15 to 25? It is a jump of 10.',line(10,50,15,[10],5),'15 + 10 = 25'),
  f('Check the next pair. 25 to 35 is also a jump of 10. So the rule is add 10.',line(10,50,15,[10,10],5),'25 + 10 = 35'),
  f('Jump 10 again. 35 and 10 make 45. The next house is 45.',line(10,50,15,[10,10,10],5),'35 + 10 = 45')]},
 together:{problem:'What comes next: 31, 33, 35, …?',steps:[
  {text:'Look at the first two numbers. From 31 to 33 is a jump of 2.',tool:line(30,40,31,[2]),math:'31 + 2 = 33'},
  {text:'Check the next pair, so we are sure.',tool:line(30,40,31,[2]),ask:{prompt:'How far is it from 33 to 35?',answer:'2',hint:'Count the small steps from 33 to 35.',wrong:{'1':'Count the steps: 34 is one, 35 is two.','35':'35 is where we land. How many steps to get there?'}}},
  {text:'Both jumps are 2. So the rule is add 2.',tool:line(30,40,31,[2,2]),math:'33 + 2 = 35'},
  {text:'Use the same jump from the last number.',tool:line(30,40,31,[2,2]),ask:{prompt:'What number comes next?',answer:'37',hint:'Count 2 on from 35.',wrong:{'36':'That is only 1 step. The jump is 2.'}}}]},
 trap:{story:'The numbers are 40, 45, 50, … Priya writes 51 next.',tool:line(40,60,40,[5,5]),right:'She jumped 1, but the jump is 5',wrong:[['She should go back to 45','The numbers are getting bigger, so we do not go back.'],['The next number is 60','That is a jump of 10. Check from 40 to 45.']],clue:'How far is it from 40 to 45?',fix:'The jump is 5 each time. 50 and 5 make 55.'},
 explain:{ask:'Tell a friend how you find the next number in 12, 22, 32.',say:['From 12 to 22 is a jump of 10.','From 22 to 32 is also 10.','So the next number is 42.'],tool:line(10,50,12,[10,10],2)}},

'p1s-wn-06':{
 play:[
  {ask:'Dog is first, Cat is second and Fox is third. Line them up.',tool:line2(['Fox','Dog','Cat'],['front','back']),done:line2(['Dog','Cat','Fox'],['front','back']),yes:'First is at the front. Then comes second, then third.',hint:'Start with the animal at the front.'},
  {ask:'Put Owl fourth from the front. The others can stand anywhere.',tool:line2(['Owl','Hen','Pig','Cat','Bee'],['front','back']),done:line2(['Cat','Hen','Pig','Owl','Bee'],['front','back']),goal:(t:Tool)=>t.kind==='hands'&&t.mode==='order'&&t.cards[3]==='Owl',yes:'Fourth is just one place. 3 animals stand in front of Owl.',hint:'Count places from the front: first, second, third, then fourth.'},
  {ask:'Shade only the seventh square from the left.',tool:squares(10,1,[]),done:squares(10,1,[6]),yes:'Seventh is 1 square, after 6 others. Seven would be 7 squares.',hint:'Count from the left and stop at the seventh. Shade just that one.'}],
 outcome:'say who is first, second, third and so on, up to tenth',
 warm:{link:'To find a place in a line, you count carefully. Count this line first.',ask:'How many children are in this line?',answer:'7',clue:'Point to each child as you count.',then:'Counting each child once gives 7.',tool:queue(['A','B','C','D','E','F','G'])},
 predict:{ask:'The front is on the left: K, M, P, R. Who is third?',right:'P, just one child',wrong:'K, M and P',why:'Third names one place, after first and second. K, M and P are three children.',look:'Find the front. Count one child at a time until you reach the place.',goal:'find a place in a queue'},
 guide:{title:'Start at the front',setup:'Children are waiting for the slide. Which child is sixth from the front?',frames:[
  f('These children wait for the slide. Their names are letters. The front is on the left.',queue(['K','M','P','R','S','T','V'])),
  f('Start at the front. K is first, M is second and P is third.',queue(['K','M','P','R','S','T','V'],3),'1st, 2nd, 3rd'),
  f('Keep counting. R is fourth, S is fifth and T is sixth. T is the sixth child.',queue(['K','M','P','R','S','T','V'],6,5),'4th, 5th, 6th'),
  f('Sixth is just T. 6 children would be K, M, P, R, S and T.',queue(['K','M','P','R','S','T','V'],6,5),'6th = one child')]},
 together:{problem:'10 children line up for a boat. Who is fifth?',steps:[
  {text:'The front is on the left. D is first and H is second.',tool:queue(['D','H','J','L','N','Q','W','X','Y','Z'],2)},
  {text:'Carry on counting from the third child. Each place has one child.',tool:queue(['D','H','J','L','N','Q','W','X','Y','Z'],2),ask:{prompt:'Which letter is fifth from the front?',answer:'N',choices:['L','N','Z'],hint:'J is third. Keep going.',wrong:{L:'L is fourth. Count one more.',Z:'Z is at the back. Start at the front.'}}},
  {text:'D first, H second, J third, L fourth, N fifth.',tool:queue(['D','H','J','L','N','Q','W','X','Y','Z'],5,4),math:'N is 5th'},
  {text:'Now count on to the back of the line: Q is sixth, W seventh, X eighth, Y ninth.',tool:queue(['D','H','J','L','N','Q','W','X','Y','Z'],5,4),ask:{prompt:'Z is which place from the front?',answer:'tenth',choices:['eighth','ninth','tenth'],hint:'Z comes just after Y.',wrong:{eighth:'X is eighth. Keep going.',ninth:'Y is ninth. Z comes after Y.'}}}]},
 trap:{story:'The front is on the left. Ali says B is third from the front.',tool:queue(['F','G','H','I','B','J','K']),right:'He started at the back, not the front',wrong:[['B is second, because B is the second letter','Places come from where a child stands, not from the letter.'],['He should count only one child','We count every child until we reach B.']],clue:'Which end of the line is the front?',fix:'Ali counted from the back. From the front: F, G, H, I, then B. So B is fifth.'},
 explain:{ask:'Explain to a friend the difference between “fourth” and “four”.',say:['Fourth is one child in the fourth place.','Four is a group of 4 children.','Start at the front to find the fourth child.'],tool:queue(['A','B','C','D','E'],4,3)}},

'p1s-as-01':{
 play:[
  {ask:'There are 5 red hats and 3 blue hats. Join both groups.',tool:join([5,3]),done:join([5,3],[0,1]),goal:(t:Tool)=>t.kind==='join-parts'&&t.joined.length===2,yes:'5 and 3 joined make 8. We write 5 + 3 = 8.',hint:'Add one group, then add the other group.'},
  {ask:'Now move counters so that one side has 6 and the other side has 3.',tool:freeBond(9,8,1),done:freeBond(9,6,3),goal:(t:Tool)=>t.kind==='bond'&&t.parts.includes(6)&&t.parts.includes(3),yes:'6 + 3 makes 9, and 8 + 1 made 9 too. Moving counters between the groups keeps the total.',hint:'Move counters from the big group, one at a time.'},
  {ask:'14 birds are in a tree. 5 more come. Show all the birds.',tool:counters(14,20),done:counters(19,20),goal:isCounters(19),yes:'You started at 14 and counted on 5. So 14 + 5 = 19.',hint:'Add 5 counters. Say a number for each one: 15, 16 and so on.'}],
 outcome:'join two groups and write an addition sentence for how many there are altogether',
 warm:{link:'Adding starts with counting. Count one more.',ask:'What number is one more than 7?',answer:'8',clue:'Say the number that comes after 7.',then:'After 7 comes 8.',tool:line(0,10,7,[])},
 predict:{ask:'8 ducks swim and 3 more come. Which ducks do we count in the total?',right:'All the ducks in both groups',wrong:'Only the ducks that came',why:'Altogether means both groups. Counting only the new ducks leaves some out.',look:'Join both groups. Then count every one, or count on from the bigger group.',goal:'add two groups'},
 guide:{title:'Join them and count on',setup:'8 ducks are swimming. 3 more ducks come. How many ducks are there now?',frames:[
  f('There are 8 ducks in the pond. 3 more ducks are coming.',ducks(8,3,false,'8 blue counters and 3 gold counters apart'),'8 + 3 = □'),
  f('Join the two groups. All of them are in the pond now.',ducks(8,3,true,'8 blue and 3 gold counters together')),
  f('Count on from 8. Do not count 8 again. The first jump lands on 9, then 10, then 11.',line(0,15,8,[1,1,1]),'9, 10, 11'),
  f('There are 11 ducks altogether. 8 and 3 make 11.',ducks(8,3,true,'11 counters together'),'8 + 3 = 11')]},
 together:{problem:'Nina has 12 shiny stickers and 4 star stickers. How many stickers?',steps:[
  {text:'Start with the bigger group, 12. Then there are fewer to count on.',tool:draw('12 shiny stickers and 4 star stickers',[...fives(12,'c'),...fives(4,'b',7)])},
  {text:'Now count on the 4 star stickers, one jump for each.',tool:line(10,20,12,[]),ask:{prompt:'Jump 4 times from 12. Where do you land?',answer:'16',hint:'The first jump lands on 13. Keep going.',wrong:{'15':'Count the jumps again. There must be 4.','8':'Start at 12, the bigger group.'}}},
  {text:'The jumps land on 13, 14, 15 and 16. So there are 16 stickers.',tool:line(10,20,12,[1,1,1,1]),math:'12 + 4 = 16'},
  {text:'What if we name the star stickers first? They are the same stickers.',tool:draw('4 star stickers and 12 shiny stickers',[...fives(4,'b'),...fives(12,'c',7)]),ask:{prompt:'4 + 12 = □',answer:'16',hint:'Did any sticker come or go?',wrong:{'8':'All 12 shiny stickers are still there.'}}}]},
 trap:{story:'Kai adds 9 + 3. He counts “9, 10, 11” and says the answer is 11.',tool:line(5,15,9,[1,1,1]),right:'He counted 9 as one of the 3 jumps',wrong:[['He should take away 3','We are joining groups, so the answer gets bigger.'],['He should start at 3 and stop at 9','Then he would never add all of the 9.']],clue:'Count the jumps, not the numbers you start on.',fix:'Start at 9. Jump to 10, 11, 12. So 9 + 3 = 12.'},
 explain:{ask:'Show a friend how to find 7 + 2 by counting on.',say:['Start at 7.','Count 2 more: 8, 9.','So 7 and 2 make 9.'],tool:line(0,10,7,[1,1])}},

'p1s-as-02':{
 play:[
  {ask:'There are 8 apples. 3 are eaten. Cross out the eaten ones.',tool:away(8,0),done:away(8,3),goal:isCrossed(3),yes:'5 apples are left. We write 8 − 3 = 5.',hint:'Tap one counter for each eaten apple.'},
  {ask:'Cross out counters until exactly 4 are left.',tool:away(10,0),done:away(10,6),goal:isCrossed(6),yes:'You took away 6 and 4 stayed. 10 − 6 = 4, and 6 and 4 make 10 again.',hint:'Count the counters with no cross. Stop when there are 4.'},
  {ask:'17 kites are up. 5 come down. Show this with the counters.',tool:away(17,0),done:away(17,5),goal:isCrossed(5),yes:'12 kites are still up: 17 − 5 = 12. We count only the ones not crossed out.',hint:'Cross out the kites that came down.'}],
 outcome:'take some away from a group and write how many are left',
 warm:{link:'Taking away undoes joining. Join two groups first.',ask:'What is 4 + 2?',answer:'6',clue:'Start at 4 and count 2 more.',then:'4 + 2 = 6.'},
 predict:{ask:'13 balloons, and 4 pop. Which balloons do we count to find how many are left?',right:'The ones that did not pop',wrong:'The ones that popped',why:'Left means still there. The popped balloons are gone, so we do not count them.',look:'Cross out the ones taken away. Count only the ones not crossed.',goal:'take away and find what is left'},
 guide:{title:'Cross out and count what stays',setup:'There are 13 balloons. 4 balloons pop. How many are left?',frames:[
  f('There are 13 balloons at the party.',away(13,0),'13 − 4 = □'),
  f('4 balloons pop. Cross out 4. They are gone.',away(13,4)),
  f('Now count only the balloons with no cross. There are 9.',away(13,4),'13 − 4 = 9'),
  f('Check it. 9 balloons left and 4 popped make 13 again.',bond(13,9,4),'9 + 4 = 13')]},
 together:{problem:'Ken has 15 grapes. He eats 6. How many grapes are left?',steps:[
  {text:'Start with all 15 grapes. We need the whole group before we take some away.',tool:away(15,0),math:'15 − 6 = □'},
  {text:'He eats 6 grapes. Cross out that many.',tool:away(15,6),ask:{prompt:'How many grapes are not crossed out?',answer:'9',hint:'Count the blue ones only.',wrong:{'6':'6 are the eaten ones. Count the others.','15':'Some are gone. Do not count the crossed ones.'}}},
  {text:'9 grapes are not crossed. So 9 are left.',tool:away(15,6),math:'15 − 6 = 9'},
  {text:'Check by putting the eaten grapes back.',tool:away(15,6),ask:{prompt:'9 + 6 = □',answer:'15',hint:'Join the left grapes and the eaten grapes.',wrong:{'3':'Put them back means add.'}}}]},
 trap:{story:'Mina has 12 sweets and gives away 3. She counts back “12, 11, 10” and says 10 are left.',tool:line(5,15,12,[]),right:'She counted 12 as the first one taken away',wrong:[['She should add 3','Giving away makes the group smaller.'],['She should count the 3 given away','We want what stays, not what is gone.']],clue:'Count the jumps back, not the number you start on.',fix:'Start at 12. Jump back to 11, 10, 9. So 12 − 3 = 9.'},
 explain:{ask:'Tell a friend how to find 8 − 3 with counters.',say:['Put down 8 counters.','Cross out 3 of them.','Count the ones with no cross: 5 are left.'],tool:away(8,3)}},

'p1s-as-03':{
 play:[
  {ask:'Here are 6 blue counters and 5 green counters. Join them.',tool:join([6,5]),done:join([6,5],[0,1]),goal:(t:Tool)=>t.kind==='join-parts'&&t.joined.length===2,yes:'The parts 6 and 5 make the whole, 11.',hint:'Add both groups.'},
  {ask:'Start with the whole, 11. Cross out the 5 green ones.',tool:away(11,0),done:away(11,5),goal:isCrossed(5),yes:'6 are left. That is the other part! So 11 − 5 = 6.',hint:'Cross out one counter for each green one.'},
  {ask:'The whole is 11 and the parts are 6 and 5. Which facts are true?',tool:sortCards(['True','Not true'],['6 + 5 = 11','11 − 6 = 5','5 − 11 = 6','5 + 6 = 11']),done:sortCards(['True','Not true'],['6 + 5 = 11','11 − 6 = 5','5 − 11 = 6','5 + 6 = 11'],[0,0,1,0]),yes:'Parts can be added in any order. A take away must start with the whole, 11.',hint:'When you take away, which number must come first?'}],
 outcome:'use one number bond to write two additions and two take aways',
 warm:{link:'A number bond joins two parts. Join two parts first.',ask:'What is 3 + 5?',answer:'8',clue:'Start at the bigger number and count on.',then:'3 + 5 = 8.',tool:{kind:'join-parts',parts:[3,5],joined:[]}},
 predict:{ask:'7 fish are 4 blue and 3 orange. Take the blue fish away. What is left?',right:'The 3 orange fish',wrong:'All 7 fish',why:'The whole is made of just these two parts. Take one away and only the other one stays.',look:'Whole take away one part leaves the other part.',goal:'use a number bond'},
 guide:{title:'One bond, four number facts',setup:'There are 4 blue fish and 3 orange fish. What facts can we write?',frames:[
  f('There are 4 blue fish and 3 orange fish. They are the two parts. All 7 fish are the whole.',bond(7,4,3),'4 and 3 make 7'),
  f('Join the parts. You can start with either part. The whole is still 7.',bond(7,4,3),'4 + 3 = 7; 3 + 4 = 7'),
  f('Take the 4 blue fish away from the whole. The 3 orange fish stay.',bond(7,4,3,{covered:'a'}),'7 − 4 = 3'),
  f('Take the 3 orange fish away instead. The 4 blue fish stay. Every take away starts with the whole.',bond(7,4,3,{covered:'b'}),'7 − 3 = 4')]},
 together:{problem:'There are 10 blocks: 6 blue and 4 orange. Find the facts.',steps:[
  {text:'The whole is all 10 blocks. The parts are 6 and 4. We name the whole first, so we know where to start.',tool:bond(10,6,4),math:'6 + 4 = 10'},
  {text:'Take the 6 blue blocks away from the whole.',tool:bond(10,6,4,{covered:'a'}),ask:{prompt:'10 − 6 = □',answer:'4',hint:'Which part stays?',wrong:{'6':'6 is the part taken away.','16':'Take away starts at 10 and gets smaller.'}}},
  {text:'The orange part, 4, stays. Now take the orange blocks away instead.',tool:bond(10,6,4,{covered:'a'}),math:'10 − 6 = 4'},
  {text:'Start with the whole again.',tool:bond(10,6,4,{covered:'b'}),ask:{prompt:'10 − 4 = □',answer:'6',hint:'The other part is left.',wrong:{'14':'Do not add. We take a part away from 10.'}}}]},
 trap:{story:'The bond has whole 8 and parts 5 and 3. Dan writes 5 − 8 = 3.',tool:bond(8,5,3),right:'He did not start the take away with the whole',wrong:[['5 is the whole','The whole is the biggest, at the top of the bond.'],['He should add 5 and 8','8 is already the whole. We cannot add it to a part.']],clue:'Which number do you start with when you take away?',fix:'Start with the whole: 8 − 5 = 3 and 8 − 3 = 5.'},
 explain:{ask:'Show a friend the four facts for this bond.',say:['The parts are 2 and 7, and the whole is 9.','2 + 7 = 9 and 7 + 2 = 9.','9 − 2 = 7 and 9 − 7 = 2.'],tool:bond(9,2,7)}},

'p1s-as-04':{
 play:[
  {ask:'The top row shows 8. Shade the bottom row to make the same amount.',tool:squares(10,2,[],upTo(0,8)),done:squares(10,2,upTo(10,8),upTo(0,8)),goal:(t:Tool)=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===8&&t.on.every(i=>i>=10),yes:'Top and bottom are the same amount. That is what = means: 8 = 8.',hint:'Count the squares in the top row. Shade that many below.'},
  {ask:'The top has 9. The bottom has only 6. Make both rows the same.',tool:squares(10,2,[],[...upTo(0,9),...upTo(10,6)]),done:squares(10,2,upTo(16,3),[...upTo(0,9),...upTo(10,6)]),goal:(t:Tool)=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===3&&t.on.every(i=>i>=10),yes:'You added 3, so 9 = 6 + 3. Both sides are 9.',hint:'Keep shading the bottom row until it is as long as the top.'},
  {ask:'Work out both sides. Is each one true or not true?',tool:sortCards(['True','Not true'],['3 + 5 = 4 + 4','6 = 2 + 4','2 + 6 = 8 + 1','7 − 2 = 5']),done:sortCards(['True','Not true'],['3 + 5 = 4 + 4','6 = 2 + 4','2 + 6 = 8 + 1','7 − 2 = 5'],[0,0,1,0]),yes:'= is true only when both sides are the same amount. It does not just mean "write the answer".',hint:'Find the amount on the left, then the amount on the right.'}],
 outcome:'make both sides of an equals sign show the same amount',
 warm:{link:'Both sides of a sum can hold parts. Join two parts first.',ask:'The two parts are 4 and 2. What is the whole?',answer:'6',clue:'Put the two parts together.',then:'4 and 2 make 6.',tool:bond(6,4,2,{hide:'whole'})},
 predict:{ask:'What does the = sign tell us?',right:'Both sides are the same amount',wrong:'Write the answer next',why:'= means “is the same as”. It can join 2 + 3 and 4 + 1, even with no single answer beside it.',look:'Work out each side. The two sides must be the same amount.',goal:'use the equals sign'},
 guide:{title:'The same on both sides',setup:'4 + 3 = 5 + □. What number goes in the box?',frames:[
  f('The equals sign means “the same as”. The left tray has 4 blocks and 3 blocks. That is 7.',sides([4,3],[7],'=','4 and 3 blocks on the left, 7 blocks on the right'),'4 + 3 = 7'),
  f('Now the right tray has only 5 blocks. It is not the same yet.',sides([4,3],[5],'?','4 and 3 blocks on the left, only 5 on the right'),'4 + 3 = 5 + □'),
  f('Add blocks to the right until both trays match. We need 2 more.',sides([4,3],[5,2],'=','7 blocks on both sides'),'5 + 2 = 7'),
  f('The box is 2, not 7. Both sides are 7.',sides([4,3],[5,2],'=','4 and 3 is the same as 5 and 2'),'4 + 3 = 5 + 2')]},
 together:{problem:'6 + 2 = □ + 4. What goes in the box?',steps:[
  {text:'Work out the side with no box first. We know both its numbers.',tool:sides([6,2],[4],'?','6 and 2 on the left, 4 on the right'),math:'6 + 2 = 8'},
  {text:'The right side has 4 and a box. It must be the same as the left.',tool:sides([6,2],[4],'?','8 on the left, 4 on the right'),ask:{prompt:'6 + 2 = □ + 4. What is in the box?',answer:'4',hint:'4 and how many more make 8?',wrong:{'8':'8 and 4 would make the right side too big.','12':'Do not add all the numbers.'}}},
  {text:'4 and 4 make 8. Now both sides are 8.',tool:sides([6,2],[4,4],'=','8 blocks on both sides'),math:'6 + 2 = 4 + 4'},
  {text:'Now a take away on the left. 9 take away 4 leaves 5.',tool:away(9,4),ask:{prompt:'9 − 4 = □ + 2. What is in the box?',answer:'3',hint:'2 and how many more make 5?',wrong:{'5':'5 is the whole left side. The right side already has 2.','13':'The left side takes away.'}}}]},
 trap:{story:'Lee fills in 3 + 4 = □ + 2. He writes 7 in the box.',tool:sides([3,4],[7,2],'?','7 on the left, 7 and 2 on the right'),right:'He thought = means “write the answer now”',wrong:[['He added 3 and 4 wrongly','3 and 4 do make 7. Now look at the right side.'],['The box should be 9','That makes the right side 11. It must be 7.']],clue:'What is on the right side if the box is 7?',fix:'The left is 7. The right must be 7 too. 5 + 2 = 7, so the box is 5.'},
 explain:{ask:'Tell a friend why 2 + 5 = 6 + 1 is true.',say:['2 and 5 make 7.','6 and 1 also make 7.','Both sides are the same, so the equals sign is right.'],tool:sides([2,5],[6,1],'=','2 and 5 is the same as 6 and 1')}},

'p1s-as-05':{
 play:[
  {ask:'Here is 28. Add 5 cubes. Then swap 10 cubes for a long stick.',tool:build(2,8),done:build(3,3),yes:'8 ones and 5 ones make 13 ones. That is 1 new ten and 3 ones, so 28 + 5 = 33.',hint:'Add the 5 cubes first. Then press the swap button.'},
  {ask:'Here is 52. Take away 6 cubes. What can you do when there are not enough?',tool:build(5,2),done:build(4,6),yes:'You broke 1 ten into 10 ones. Then 12 take away 6 is 6, so 52 − 6 = 46.',hint:'Break 1 long stick into 10 cubes, then take 6 cubes away.'},
  {ask:'Here is 70. Take away 23.',tool:build(7,0),done:build(4,7),yes:'70 − 23 = 47. You opened a ten to get ones, then took away the ones and the tens.',hint:'Break 1 stick. Take away 3 cubes and 2 sticks.'}],
 outcome:'add and take away numbers up to 100, making or breaking a ten when you need to',
 warm:{link:'Adding big numbers needs tens. Start by making one ten.',ask:'How many more does 7 need to make 10?',answer:'3',clue:'Count the empty boxes.',then:'7 and 3 make 10.',tool:counters(7)},
 predict:{ask:'Ana has 6 loose stickers and gets 7 more. Can 10 of them make a ten?',right:'Yes, and 3 ones are left',wrong:'No, they must stay as ones',why:'6 and 7 make 13 ones. 10 ones are the same amount as 1 ten, and 3 ones are left.',look:'Work with the ones first. When you have 10 ones, make a ten.',goal:'add and take away to 100'},
 guide:{title:'Ten ones make a new ten',setup:'Ana has 26 stickers. She gets 17 more. How many now?',frames:[
  f('Ana has 26 stickers. She gets 17 more. Build both numbers.',pair([2,6],[1,7],'26 and 17 built with tens and ones'),'26 + 17 = □'),
  f('Add the ones first. 6 ones and 7 ones make 13 ones.',draw('3 sticks of ten and 13 single cubes',blocks(3,13)),'6 + 7 = 13'),
  f('13 ones has a full ten. Swap 10 ones for 1 ten stick. 3 ones stay.',tensOnes(4,3),'13 = 10 + 3'),
  f('Now there are 4 tens and 3 ones. Ana has 43 stickers.',tensOnes(4,3),'26 + 17 = 43')]},
 together:{problem:'A box has 45 crayons. 17 are taken out. How many are left?',steps:[
  {text:'We must take away 7 ones, but there are only 5 ones. So we open 1 ten.',tool:tensOnes(4,5),math:'45 − 17 = □'},
  {text:'Break 1 ten stick into 10 ones. The amount stays the same.',tool:bare(3,15),ask:{prompt:'How many ones are there now?',answer:'15',hint:'10 new ones join the 5 ones.',wrong:{'10':'Keep the 5 ones you had too.','5':'The broken stick gives 10 more ones.'}}},
  {text:'Now there are 3 tens and 15 ones. Take away 7 ones, then 1 ten.',tool:bare(3,15),math:'15 − 7 = 8; 3 tens − 1 ten = 2 tens'},
  {text:'Put the tens and ones that stay together.',tool:bare(3,15),ask:{prompt:'45 − 17 = □',answer:'28',hint:'Take 7 from the 15 ones, and 1 ten from the 3 tens.',wrong:{'32':'7 − 5 is not the way. Take 7 from 15.','38':'One ten was opened and one ten is taken away.'}}}]},
 trap:{story:'Jay adds 17 + 18. He writes 215.',tool:pair([1,7],[1,8],'17 and 18 built with tens and ones'),right:'He wrote 15 ones in the ones place without making a ten',wrong:[['He should take away','The sign is add.'],['He added the tens first, so it is wrong','Adding tens first is fine. Look at his 15 ones.']],clue:'What can you do with 10 ones?',fix:'7 + 8 = 15, which is 1 ten and 5 ones. 1 + 1 + 1 = 3 tens. So 35.'},
 explain:{ask:'Show a friend how to add 34 + 8.',say:['4 ones and 8 ones make 12 ones.','Swap 10 ones for a ten, and 2 ones stay.','Now there are 4 tens and 2 ones, so 42.'],tool:pair([3,4],[0,8],'34 and 8 built with tens and ones')}},

'p1s-as-06':{
 play:[
  {ask:'There are 2 cats, 4 dogs and 3 hens. Join all of them.',tool:join([2,4,3]),done:join([2,4,3],[0,1,2]),goal:(t:Tool)=>t.kind==='join-parts'&&t.joined.length===3,yes:'2 and 4 make 6. Then 6 and 3 make 9. No group is left out.',hint:'Add one group at a time until none is waiting.'},
  {ask:'Join the two groups that make 10 first. Then join the last one.',tool:join([8,5,2]),done:join([8,5,2],[0,2,1]),goal:(t:Tool)=>t.kind==='join-parts'&&t.joined.length===3&&!t.joined.slice(0,2).includes(1),yes:'8 and 2 make 10. Then 10 and 5 make 15. That is quick!',hint:'Which number goes with 8 to make 10?'},
  {ask:'Which of these have two numbers that make 10?',tool:sortCards(['Has a ten pair','No ten pair'],['6 + 1 + 4','3 + 7 + 5','2 + 3 + 4','9 + 6 + 1']),done:sortCards(['Has a ten pair','No ten pair'],['6 + 1 + 4','3 + 7 + 5','2 + 3 + 4','9 + 6 + 1'],[0,0,1,0]),yes:'The ten pair can be anywhere in the sum. Look at all 3 numbers.',hint:'Try each pair: first and second, first and last, second and last.'}],
 outcome:'add three small numbers by joining two first, then the third',
 warm:{link:'Making ten is a quick start. Find a ten pair.',ask:'What is 6 + 4?',answer:'10',clue:'Look for the ten frame getting full.',then:'6 + 4 = 10.',tool:{kind:'join-parts',parts:[6,4],joined:[]}},
 predict:{ask:'We have 3 groups and have joined 2 of them. Are we done?',right:'No, one group is still waiting',wrong:'Yes, two groups are enough',why:'Altogether means all 3 groups. Stopping early leaves one group out.',look:'Join two numbers, then add the third. Look for two that make 10.',goal:'add three numbers'},
 guide:{title:'Find a ten first',setup:'6 blue, 3 green and 4 orange flowers. How many flowers?',frames:[
  f('There are 3 bunches. 6 blue, 3 green and 4 orange flowers.',{kind:'join-parts',parts:[6,3,4],joined:[],hideValue:true},'6 + 3 + 4 = □'),
  f('You can add in any order. 6 and 4 make 10, so join those first.',{kind:'join-parts',parts:[6,3,4],joined:[0,2],hideValue:true},'6 + 4 = 10'),
  f('Do not stop yet. The 3 green flowers are still waiting. Add them now.',{kind:'join-parts',parts:[6,3,4],joined:[0,2,1],hideValue:true},'10 + 3 = 13'),
  f('There are 13 flowers. Every bunch was counted once.',{kind:'join-parts',parts:[6,3,4],joined:[0,2,1],hideValue:true},'6 + 3 + 4 = 13')]},
 together:{problem:'Add 7 + 5 + 3.',steps:[
  {text:'Look for two numbers that make 10. 7 and 3 do.',tool:{kind:'join-parts',parts:[7,5,3],joined:[0],hideValue:true},math:'7 + 3 = 10'},
  {text:'Join 7 and 3.',tool:{kind:'join-parts',parts:[7,5,3],joined:[0,2],hideValue:true},ask:{prompt:'7 + 3 = □',answer:'10',hint:'Count 3 on from 7.',wrong:{'12':'Add the 3, not the 5.'}}},
  {text:'We have 10. One group is still left.',tool:{kind:'join-parts',parts:[7,5,3],joined:[0,2],hideValue:true},math:'10, and 5 waiting'},
  {text:'Add the last group.',tool:{kind:'join-parts',parts:[7,5,3],joined:[0,2,1],hideValue:true},ask:{prompt:'7 + 5 + 3 = □',answer:'15',hint:'10 and 5 more.',wrong:{'10':'The 5 has not been added yet.'}}}]},
 trap:{story:'Zara adds 4 + 3 + 5. She says the answer is 7.',tool:{kind:'join-parts',parts:[4,3,5],joined:[0,1],hideValue:true},right:'She stopped after two numbers',wrong:[['She should take away 5','All the signs are add.'],['She added 4 and 3 wrongly','4 and 3 do make 7. Something else is left.']],clue:'How many numbers are in the question?',fix:'4 + 3 = 7, then 7 + 5 = 12.'},
 explain:{ask:'Tell a friend a quick way to add 2 + 9 + 8.',say:['2 and 8 make 10.','Then add 9 to get 19.','All three numbers were used once.'],tool:{kind:'join-parts',parts:[2,9,8],joined:[],hideValue:true}}},

'p1s-as-07':{
 play:[
  {ask:'Here are 3 counters. Add 4 more.',tool:counters(3,20),done:counters(7,20),goal:isCounters(7),yes:'3 + 4 = 7. Keep this small fact in your head.',hint:'Add one counter at a time, 4 times.'},
  {ask:'Now there are 13. Add 4 more. Watch the ones.',tool:counters(13,20),done:counters(17,20),goal:isCounters(17),yes:'13 + 4 = 17. The ten stayed, and 3 + 4 = 7 helped you again.',hint:'The first ten frame is full. Add 4 to the second one.'},
  {ask:'Here are 17. Take away 4.',tool:away(17,0),done:away(17,4),goal:isCrossed(4),yes:'17 − 4 = 13. The same three numbers: 13, 4 and 17.',hint:'Cross out 4 counters.'}],
 outcome:'find facts up to 20 quickly by using a small fact you already know',
 warm:{link:'Numbers like 16 are a ten and some ones. Start there.',ask:'What number is 10 and 6 together?',answer:'16',clue:'Write the ten digit, then the ones digit.',then:'10 and 6 make 16.',tool:counters(16,20)},
 predict:{ask:'What is a quick way to work out 12 plus 6?',right:'Add 2 and 6, keep the ten',wrong:'Add 1 and 6, keep the 2',why:'12 is a ten and 2 ones. The 6 is ones, so it joins the 2. The 1 means a ten, not one.',look:'Keep the ten. Use the small fact with the ones.',goal:'use facts I know up to 20'},
 guide:{title:'Keep the ten, use the small fact',setup:'A tray has 12 eggs. 6 more are put in. How many eggs?',frames:[
  f('12 eggs is a ten and 2 more. Then 6 more come.',counters(12,20),'12 + 6 = □'),
  f('The full ten does not change. Look only at the ones: 2 and 6 make 8.',counters(8),'2 + 6 = 8'),
  f('Put the ten back. 10 and 8 make 18 eggs.',counters(18,20),'12 + 6 = 18'),
  f('The same fact helps you take away. 18 take away 6 gives 12 again.',away(18,6),'18 − 6 = 12')]},
 together:{problem:'What is 7 + 8?',steps:[
  {text:'7 and 7 is a double. Doubles are easy to remember, so start there.',tool:counters(14,20),math:'7 + 7 = 14'},
  {text:'8 is 1 more than 7. So the total is 1 more than 14.',tool:counters(14,20),ask:{prompt:'7 + 8 = □',answer:'15',hint:'Add 1 to 14.',wrong:{'14':'That is 7 and 7. We need 1 more.','13':'8 is more than 7, so go up.'}}},
  {text:'7 and 8 make 15. Now turn it round.',tool:counters(15,20),math:'7 + 8 = 15'},
  {text:'Use the same three numbers to take away.',tool:away(15,7),ask:{prompt:'15 − 7 = □',answer:'8',hint:'7 and what make 15?',wrong:{'7':'7 was taken away. What is the other part?'}}}]},
 trap:{story:'Ryan says 16 − 5 = 1. He worked out 6 − 5 = 1.',tool:away(16,5),right:'He forgot the ten in 16',wrong:[['He should add 5','The sign says take away.'],['6 − 5 is not 1','6 − 5 is 1. But what else was in 16?']],clue:'What is 16 made of?',fix:'16 is 10 and 6. 6 − 5 = 1. Then 10 and 1 make 11.'},
 explain:{ask:'Show a friend how 3 + 5 helps with 13 + 5.',say:['13 is a ten and 3.','3 and 5 make 8.','The ten stays, so 13 + 5 = 18.'],tool:counters(13,20)}},

'p1s-as-08':{
 play:[
  {ask:'Here is 54. Add 3.',tool:build(5,4),done:build(5,7),yes:'54 + 3 = 57. You added ones, so only the ones changed.',hint:'3 is 3 single cubes.'},
  {ask:'Here is 54 again. This time add 30.',tool:build(5,4),done:build(8,4),yes:'54 + 30 = 84. You added tens, so only the tens changed.',hint:'30 is 3 long sticks.'},
  {ask:'Which digit will change? Sort the sums.',tool:sortCards(['Tens change','Ones change'],['62 + 5','62 + 20','89 − 6','89 − 40']),done:sortCards(['Tens change','Ones change'],['62 + 5','62 + 20','89 − 6','89 − 40'],[1,0,1,0]),yes:'5 and 6 are ones. 20 and 40 are tens. Change only that place.',hint:'Is the number you add or take away made of tens or ones?'}],
 outcome:'add or take away ones or tens in your head',
 warm:{link:'You will change one digit at a time. First, find the tens digit.',ask:'In the number 53, which digit is in the tens place?',answer:'5',clue:'The tens digit is on the left.',then:'53 has 5 tens and 3 ones.',tool:bare(5,3)},
 predict:{ask:'We add 5 ones to 43. Which part of 43 changes?',right:'The ones',wrong:'The tens',why:'5 ones join the 3 ones to make 8 ones. The 4 tens stay, so we get 48, not 93.',look:'Ask if you are adding tens or ones. Change only that place.',goal:'add and take away in my head'},
 guide:{title:'Ones go with ones, tens with tens',setup:'Mum has 43 coins. She gets 5 more. How many coins?',frames:[
  f('43 is 4 tens and 3 ones.',tensOnes(4,3),'43 + 5 = □'),
  f('5 is 5 ones. So join them to the ones. 3 ones and 5 ones make 8 ones.',tensOnes(4,8),'3 + 5 = 8'),
  f('The tens did not change. There are 48 coins.',tensOnes(4,8),'43 + 5 = 48'),
  f('Now add 20 to 43. That is 2 tens, so change the tens. The ones stay.',tensOnes(6,3),'43 + 20 = 63')]},
 together:{problem:'A shop has 76 pencils. It sells 4, then 30. How many are left each time?',steps:[
  {text:'Selling 4 means take away 4 ones. Only the ones change.',tool:tensOnes(7,6),math:'6 − 4 = 2'},
  {text:'The tens stay at 7.',tool:bare(7,6),ask:{prompt:'76 − 4 = □',answer:'72',hint:'7 tens stay. Find the new ones.',wrong:{'36':'4 is ones, not tens.','80':'Sold means take away.'}}},
  {text:'Now there are 72. Next, take away 30, which is 3 tens.',tool:tensOnes(7,2),math:'72 − 30 = □'},
  {text:'This time the tens change and the ones stay.',tool:bare(7,2),ask:{prompt:'72 − 30 = □',answer:'42',hint:'7 tens take away 3 tens.',wrong:{'69':'30 is 3 tens, not 3 ones.','75':'Take away, and take away tens.'}}}]},
 trap:{story:'Eva works out 35 + 2 and says 55.',tool:tensOnes(3,5),right:'She added the 2 to the tens, not the ones',wrong:[['She should take away 2','The sign is add.'],['She added 2 twice','2 ones added twice would give 39. Look at her tens.']],clue:'Is the number 2 made of tens or ones?',fix:'2 is 2 ones. 5 + 2 = 7, and the tens stay. So 37.'},
 explain:{ask:'Tell a friend how to find 65 − 1 and 65 − 10.',say:['1 is a one, so change the ones: 64.','10 is a ten, so change the tens: 55.'],tool:bare(6,5)}},
};
export default lessons;
