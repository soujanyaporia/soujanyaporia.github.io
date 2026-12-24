import {f,draw,list,box,hand,type OwnLessons} from './types';
import type {FigureItem,Fill} from '../../primary/library/figure';
import type {Tool} from '../model';
import type {HandsTool} from '../tools/Hands';

type Grid=Extract<HandsTool,{mode:'grid'}>;
/** The first `n` squares, row by row. */
const first=(n:number)=>Array.from({length:n},(_,i)=>i);
/** A block of squares `rows` high and `cols` wide from the top left of a grid `w` wide. */
const block=(w:number,rows:number,cols:number)=>first(rows*cols).map(i=>Math.floor(i/cols)*w+i%cols);
const gridGoal=(ok:(t:Grid)=>boolean)=>(t:Tool)=>t.kind==='hands'&&t.mode==='grid'&&ok(t);
const count=(n:number)=>gridGoal(t=>t.on.length+(t.fixed?.length??0)===n);
/** Is the shading one solid rectangle with this many rows and columns, anywhere on the grid? */
const rectangle=(rows:number,cols:number)=>gridGoal(t=>{
 if(t.on.length!==rows*cols)return false;
 const r=Math.min(...t.on.map(i=>Math.floor(i/t.w))),c=Math.min(...t.on.map(i=>i%t.w));
 return t.on.every(i=>Math.floor(i/t.w)-r<rows&&i%t.w-c<cols);
});
/** `n` squares shaded, with a solid `rows` by `cols` block among them. */
const plus=(n:number,rows:number,cols:number)=>gridGoal(t=>t.on.length===n&&t.on.some(i=>i%t.w+cols<=t.w&&block(t.w,rows,cols).every(k=>t.on.includes(i+k))));
/** Equal bars, one for each whole, cut into `d` parts. `shade` lists how many parts of each bar are coloured. */
const bars=(label:string,d:number,shade:number[],under:string[]=[],fills:Fill[]=[]):Tool=>draw(label,shade.flatMap((s,w):FigureItem[]=>{
 const x=w*11,size=10/d;
 return [...Array.from({length:d},(_,i):FigureItem=>({k:'poly',p:box(x+i*size,0,size,4),fill:i<s?(fills[w]??'b'):'paper'})),...(under[w]?[{k:'text',at:[x+5,-1.8],t:under[w]} as FigureItem]:[])];
}));
/** `rows` rows of `tens+ones`, split into the tens part and the ones part. */
const split=(label:string,rows:number,tens:number,ones:number,a:string,b:string):Tool=>draw(label,[
 {k:'poly',p:box(0,0,tens,10),fill:'c'},{k:'poly',p:box(tens,0,ones,10),fill:'b'},
 {k:'text',at:[tens/2,5],t:a},{k:'text',at:[tens+ones/2,5],t:b},
 {k:'text',at:[tens/2,11.8],t:String(tens)},{k:'text',at:[tens+ones/2,11.8],t:String(ones)},
 {k:'text',at:[-2.5,5],t:String(rows)}]);
const blocks=(places:number[],counts:number[])=>hand({mode:'blocks',places,counts});
const H=[100,10,1],TH=[1000,100,10,1],BIG=[100000,10000,1000];
const cut=(parts:number,shaded:number,shape:'bar'|'circle'='bar',lockParts=false)=>hand({mode:'cut',shape,parts,shaded,...(lockParts?{lockParts}:{})});
const cutGoal=(ok:(parts:number,shaded:number)=>boolean)=>(t:Tool)=>t.kind==='hands'&&t.mode==='cut'&&ok(t.parts,t.shaded);
const grid=(w:number,h:number,on:number[],fixed?:number[])=>hand({mode:'grid',w,h,on,...(fixed?{fixed}:{})});
const sort=(bins:string[],cards:string[],at?:number[])=>hand({mode:'sort',bins,cards,at:at??cards.map(()=>null)});
const order=(cards:string[])=>hand({mode:'order',cards,ends:['First','Last']});
const sizeOrder=(cards:string[])=>hand({mode:'order',cards,ends:['Smallest','Biggest']});
const millions=['Millions','Hundred thousands','Ten thousands','Thousands','Hundreds','Tens','Ones'];
const groups3=['Millions','Thousands','Ones'];

const lessons:OwnLessons={
 'p5f-wn-01':{
  outcome:'read and write numbers up to 10 million, putting a zero in every empty place',
  play:[
   {ask:'Build three hundred and five thousand with the blocks.',tool:blocks(BIG,[0,0,0]),done:blocks(BIG,[3,0,5]),yes:'It is 305,000. No ten thousands are spoken, but that place is still there. It holds 0.',hint:'3 hundred thousands and 5 thousands. Are any ten thousands said?'},
   {ask:'You have 10 ten thousands. Swap them. Which place do they move to?',tool:blocks(BIG,[0,10,0]),done:blocks(BIG,[1,0,0]),yes:'10 ten thousands make 1 hundred thousand. Each place is 10 times the place on its right.',hint:'Press the Swap button under the ten thousands.'},
   {ask:'Read each number. Sort it by how many thousands it says after the millions.',tool:sort(['30 thousand','300 thousand','3 thousand'],['2,030,000','2,300,000','2,003,000','5,030,070']),done:sort(['30 thousand','300 thousand','3 thousand'],['2,030,000','2,300,000','2,003,000','5,030,070'],[0,1,2,0]),yes:'The 3 digits between the commas are the thousands group. 030 is 30, 300 is 300 and 003 is 3.',hint:'Look only at the 3 digits between the two commas.'}],
  warm:{link:'You can already write thousands. Millions use the same pattern.',ask:'Write “forty-six thousand and eight” in numerals.',answer:'46008',clue:'Write the thousands first. After the comma there must be exactly 3 digits.',then:'46 thousands, then 008 for eight: 46,008.'},
  predict:{ask:'A number has 7 digits, like 2,045,300. What does the first digit from the left count?',right:'Millions',wrong:'Hundred thousands',why:'From the right, each comma starts a new group. Past 2 commas are the millions. Hundred thousands needs only 6 digits.',look:'Cut the number into groups of 3 digits from the right. Read one group at a time: millions, thousands, then the rest.',goal:'I can read and write numbers up to 10 million.'},
  guide:{title:'Read it one group at a time',setup:'How do we write 2,045,300 in words?',frames:[
   f('Put 2,045,300 in a chart. The commas cut it into 3 groups: millions, thousands and ones.',list(millions,[[2,0,4,5,3,0,0]],'2,045,300')),
   f('Read the first group, then say its name: two million.',list(groups3,[['2','045','300']],'Three groups')),
   f('The next group is 045. The zero is not spoken. Say forty-five, then say thousand.',list(groups3,[['two million','forty-five thousand','300']],'Name each group')),
   f('The last group is 300. So the number is two million, forty-five thousand, three hundred.',list(groups3,[['two million','forty-five thousand','three hundred']],'The whole name'),'2,000,000 + 45,000 + 300 = 2,045,300')]},
  together:{problem:'Write “three million, forty thousand and twenty-five” in numerals.',steps:[
   {text:'Draw 3 groups first. The millions group is 3. The other two groups need exactly 3 digits each.',tool:list(groups3,[['3','?','?']],'Fill one group at a time')},
   {text:'Now fill the thousands group with forty thousand.',ask:{prompt:'Which 3 digits go in the thousands group?',answer:'040',choices:['400','040','004'],hint:'Forty has no hundreds. Which place in the group is empty?',wrong:{'400':'400 would be four hundred thousand. We only want forty.','004':'004 would be four thousand. We want 4 tens of thousands.'}}},
   {text:'The thousands group is 040. Now fill the last group and join all 3 groups.',ask:{prompt:'Type the whole number in numerals.',answer:'3040025',hint:'Twenty-five as 3 digits needs a zero in front.',wrong:{'34025':'The zeros are missing. Each group after the millions needs 3 digits.','3400025':'That says four hundred thousand. Forty thousand is written 040.'}}}]},
  trap:{story:'Hafiz must write “two million and six thousand”. He writes 2,6,000.',right:'He did not give the thousands group 3 digits.',wrong:[['He should write the thousands before the millions.','Millions are the biggest, so they come first. His order is fine.'],['A number cannot have zeros in the middle.','It can. A zero keeps an empty place, so other digits stay where they belong.']],clue:'Count the digits between his two commas.',fix:'6 thousand is 006 in its group. The number is 2,006,000.'},
  explain:{ask:'Tell a friend how to read 4,070,012.',say:['I cut it into groups: 4, then 070, then 012.','I read each group and say million or thousand after it.','It is four million, seventy thousand and twelve.']}},

 'p5f-wn-02':{
  outcome:'put numbers up to 100,000 in order and continue a number pattern',
  play:[
   {ask:'Sort the numbers: smaller than 45,000 or bigger than 45,000?',tool:sort(['Smaller','Bigger'],['44,980','45,100','9,999','54,000']),done:sort(['Smaller','Bigger'],['44,980','45,100','9,999','54,000'],[0,1,0,1]),yes:'9,999 is smaller, even with all those 9s. It has no ten thousands at all.',hint:'First count the digits. Then compare from the left.'},
   {ask:'Put the numbers in order, smallest first.',tool:sizeOrder(['38,902','8,950','39,001','38,290']),done:sizeOrder(['8,950','38,290','38,902','39,001']),yes:'The first place that differs decides. 38,290 and 38,902 differ first in the hundreds.',hint:'One number has only 4 digits. Start with that one.'},
   {ask:'The pattern is 31,500, 33,000, 34,500. Drag the marker to the next number.',tool:hand({mode:'slide',min:30000,max:40000,step:500,value:34500}),done:hand({mode:'slide',min:30000,max:40000,step:500,value:36000}),yes:'Each jump adds 1,500, so 34,500 is followed by 36,000.',hint:'How far is it from 31,500 to 33,000? Make the same jump again.'}],
  warm:{link:'You can name big numbers. Now check what one digit is worth.',ask:'In 47,263, what is the value of the digit 7?',answer:'7000',clue:'Count the places from the right: ones, tens, hundreds, and so on.',then:'The 7 is in the thousands place, so it is worth 7,000.'},
  predict:{ask:'Which is bigger, 9,870 or 32,190?',right:'32,190',wrong:'9,870',why:'32,190 has 3 ten thousands. 9,870 has none, so its big first digit 9 cannot help it.',look:'Count the digits first. With the same number of digits, compare from the left. For a pattern, find the jump between neighbours.',goal:'I can order numbers and continue patterns.'},
  guide:{title:'Order them, then spot the jump',setup:'A show sold 32,480, 9,870 and 32,190 tickets on 3 days. Put the numbers in order.',frames:[
   f('Line the numbers up by place. 9,870 has no ten thousands, so it is the smallest.',list(['Ten thousands','Thousands','Hundreds','Tens','Ones'],[[3,2,4,8,0],['',9,8,7,0],[3,2,1,9,0]],'Lined up by place')),
   f('The other two have the same ten thousands and thousands. In the hundreds, 1 is less than 4.',list(['Number','Ten thousands','Thousands','Hundreds'],[['32,480',3,2,4],['32,190',3,2,1]],'The hundreds differ first'),'32,190 < 32,480'),
   f('So from smallest to biggest, the order is 9,870, then 32,190, then 32,480.',list(['1st','2nd','3rd'],[['9,870','32,190','32,480']],'Smallest to biggest'),'9,870 < 32,190 < 32,480'),
   f('A pattern has an equal jump. From 32,000 to 32,500 is 500 more, and the next jump is 500 too.',{kind:'line',min:32000,max:34000,start:32000,jumps:[500,500],step:500},'32,500 − 32,000 = 500'),
   f('Keep adding the same jump. After 33,000 comes 33,500.',{kind:'line',min:32000,max:34000,start:32000,jumps:[500,500,500],step:500},'33,000 + 500 = 33,500')]},
  together:{problem:'Which is smallest: 47,600, 47,060 or 46,700? Then continue the pattern 58,000, 60,000, 62,000.',steps:[
   {text:'All 3 numbers have 4 ten thousands, so we look at the next place, the thousands.',tool:list(['Ten thousands','Thousands','Hundreds','Tens','Ones'],[[4,7,6,0,0],[4,7,0,6,0],[4,6,7,0,0]],'Lined up by place')},
   {text:'Find the number with the fewest thousands.',ask:{prompt:'Which number is the smallest?',answer:'46,700',choices:['47,600','47,060','46,700'],hint:'Compare the second digit from the left.',wrong:{'47,060':'It has 0 hundreds, but it has 7 thousands. Thousands count first.','47,600':'It has 7 thousands. Another number has fewer.'}}},
   {text:'Now the pattern. First find the jump from one number to the next.',tool:{kind:'line',min:56000,max:66000,start:58000,jumps:[],step:2000,mark:60000},ask:{prompt:'How much is added each time?',answer:'2000',hint:'Count on from 58,000 to 60,000.',wrong:{'2':'2 thousands are added. Write it as a full number.'}}},
   {text:'Use the same jump once more, starting from 62,000.',ask:{prompt:'What number comes next?',answer:'64000',hint:'Add the jump to the last number.',wrong:{'63000':'That jump is only 1,000. Keep the jump the same as before.'}}}]},
  trap:{story:'Wei Ling says 8,999 is bigger than 12,000, because 8 and 9 are bigger digits than 1 and 2.',right:'She did not check how many places each number has.',wrong:[['She should compare the last digits.','The ones are worth the least. They cannot decide this.'],['Zeros make a number smaller.','Zeros hold places. 12,000 still has 1 ten thousand and 2 thousands.']],clue:'What is the 1 in 12,000 worth?',fix:'12,000 has 1 ten thousand. 8,999 has none. So 12,000 is bigger.'},
  explain:{ask:'Tell a friend how to find the next number in 24,000, 27,000, 30,000.',say:['I find the jump between neighbours.','Each time 3,000 is added.','30,000 and 3,000 more is 33,000.']}},

 'p5f-wn-03':{
  outcome:'round a number to the nearest 10, 100 or 1,000',
  play:[
   {ask:'Drag the marker to 373. Which ten lights up?',tool:hand({mode:'slide',min:370,max:380,step:1,value:370,snap:10}),done:hand({mode:'slide',min:370,max:380,step:1,value:373,snap:10}),yes:'370 lights up. 373 is 3 steps from 370 but 7 steps from 380.',hint:'Count 3 small steps to the right of 370.'},
   {ask:'Find the first number where 500 lights up instead of 400.',tool:hand({mode:'slide',min:400,max:500,step:1,value:410,snap:100}),done:hand({mode:'slide',min:400,max:500,step:1,value:450,snap:100}),yes:'It changes at 450, exactly halfway. From halfway on, we round up.',hint:'Move slowly past the middle and watch the light.'},
   {ask:'Round each number to the nearest 1,000. Put it where it goes.',tool:sort(['2,000','3,000'],['2,380','2,500','2,940','2,499']),done:sort(['2,000','3,000'],['2,380','2,500','2,940','2,499'],[0,1,1,0]),yes:'2,500 is halfway, so it goes up. 2,499 is just before halfway, so it goes down.',hint:'The halfway point is 2,500. Has the number reached it?'}],
  warm:{link:'Rounding needs the middle of a jump. Find one middle first.',ask:'Which number is exactly halfway between 60 and 70?',answer:'65',clue:'It is the same number of steps from both ends.',then:'65 is 5 steps from 60 and 5 steps from 70.',tool:{kind:'line',min:60,max:70,start:60,jumps:[],step:1}},
  predict:{ask:'68 sits between 60 and 70. Which one is it nearer to?',right:'70',wrong:'60',why:'68 is 2 steps from 70 and 8 steps from 60. Starting with a 6 does not make 60 nearer.',look:'Find the two round numbers on each side. Then check which side of halfway the number is on.',goal:'I can round to the nearest 10, 100 and 1,000.'},
  guide:{title:'Which end is nearer?',setup:'A school hall fair had 2,738 visitors. Round 2,738 to the nearest 10, 100 and 1,000.',frames:[
   f('For the nearest 10, the two ends are 2,730 and 2,740. 2,738 is past the middle, so it rounds to 2,740.',{kind:'line',min:2730,max:2740,start:2735,jumps:[],step:1,mark:2738},'2,738 ≈ 2,740'),
   f('For the nearest 100, the ends are 2,700 and 2,800. 2,738 is before 2,750, so it rounds down to 2,700.',{kind:'line',min:2700,max:2800,start:2750,jumps:[],step:10,mark:2738},'2,738 ≈ 2,700'),
   f('For the nearest 1,000, the ends are 2,000 and 3,000. 2,738 is past 2,500, so it rounds to 3,000.',{kind:'line',min:2000,max:3000,start:2500,jumps:[],step:100,mark:2738},'2,738 ≈ 3,000'),
   f('If a number lands exactly on the middle, round up. 2,750 rounds to 2,800 at the nearest 100.',{kind:'line',min:2700,max:2800,start:2750,jumps:[],step:10,mark:2750},'2,750 ≈ 2,800')]},
  together:{problem:'Round 5,365 to the nearest 10, 100 and 1,000.',steps:[
   {text:'Start with the nearest 10. 5,365 lies between 5,360 and 5,370. It is exactly halfway.',tool:{kind:'line',min:5360,max:5370,start:5365,jumps:[],step:1}},
   {text:'Remember the rule for a number that sits right in the middle.',ask:{prompt:'Round 5,365 to the nearest 10.',answer:'5370',hint:'Halfway numbers go to the bigger end.',wrong:{'5360':'It is exactly halfway, and halfway rounds up.'}}},
   {text:'Next, the nearest 100. Go back to 5,365 itself. It sits between two hundreds.',tool:{kind:'line',min:5300,max:5400,start:5350,jumps:[],step:10,mark:5365},ask:{prompt:'Round 5,365 to the nearest 100.',answer:'5400',hint:'Is it before or after 5,350?',wrong:{'5300':'5,365 is past the middle, 5,350, so it goes up.'}}},
   {text:'Last, the nearest 1,000. It sits between two thousands, with 5,500 in the middle.',tool:{kind:'line',min:5000,max:6000,start:5500,jumps:[],step:100,mark:5365},ask:{prompt:'Round 5,365 to the nearest 1,000.',answer:'5000',hint:'Which side of 5,500 is the number?',wrong:{'6000':'5,365 has not reached 5,500, so it rounds down.'}}}]},
  trap:{story:'Aisha rounds 96 to the nearest 10. She writes 90, because the number starts with 9.',tool:{kind:'line',min:90,max:100,start:95,jumps:[],step:1,mark:96},right:'She kept the first digit and did not look at the nearer end.',wrong:[['96 cannot be rounded to the nearest 10.','Every whole number sits on or between two tens.'],['She should round it to 95.','95 is not a ten. We round to 90 or to 100.']],clue:'Count the steps from 96 to each end.',fix:'96 is 4 steps from 100 and 6 steps from 90. It rounds to 100.'},
  explain:{ask:'Tell a friend how to round 1,450 to the nearest 100.',say:['It is between 1,400 and 1,500.','1,450 is exactly halfway.','Halfway rounds up, so the answer is 1,500.']}},

 'p5f-fact-01':{
  outcome:'list the factors of two numbers and pick the greatest one they share',
  play:[
   {ask:'Shade 12 squares to make a rectangle with 3 equal rows.',tool:grid(6,4,[]),done:grid(6,4,block(6,3,4)),goal:rectangle(3,4),yes:'3 rows of 4 use all 12 squares. So 3 and 4 are factors of 12.',hint:'Share the 12 squares between 3 rows.'},
   {ask:'Now find a rectangle of 12 squares with only 2 rows.',tool:grid(6,4,[]),done:grid(6,4,block(6,2,6)),goal:rectangle(2,6),yes:'2 rows of 6. So 2 and 6 are factors of 12 too. Factors come in pairs.',hint:'Half of the 12 squares go in each row.'},
   {ask:'Sort the numbers: a factor of 12 only, of 18 only, or of both?',tool:sort(['Both','Only 12','Only 18'],['2','3','4','6','9']),done:sort(['Both','Only 12','Only 18'],['2','3','4','6','9'],[0,0,1,0,2]),yes:'2, 3 and 6 fit into both. They are common factors, and 6 is the greatest.',hint:'Test each card twice: does it divide 12 with nothing left? Does it divide 18?'}],
  warm:{link:'Factors use division facts you know.',ask:'What is 24 ÷ 4?',answer:'6',clue:'4 times which number makes 24?',then:'4 × 6 = 24, so 24 ÷ 4 = 6.'},
  predict:{ask:'You have 16 counters. Can you put them in 3 equal rows with none left?',right:'No, so 3 is not a factor',wrong:'Yes, so 3 is a factor',why:'5 in each row uses 15 and leaves 1 over. A factor must divide with nothing left.',look:'Find factors in pairs: start at 1 and test each number. A common factor must be on both lists.',goal:'I can find the greatest common factor.'},
  guide:{title:'Pairs, then the shared ones',setup:'What is the greatest common factor of 16 and 24?',frames:[
   f('A rectangle shows a factor pair. 2 rows of 8 make 16, so 2 and 8 are factors of 16.',{kind:'array',rows:2,cols:8},'2 × 8 = 16'),
   f('Find every pair for 16, starting from 1. So the factors of 16 are 1, 2, 4, 8 and 16.',list(['Pair','Makes'],[['1 and 16',16],['2 and 8',16],['4 and 4',16]],'Factor pairs of 16')),
   f('Do the same for 24. Its factors are 1, 2, 3, 4, 6, 8, 12 and 24.',list(['Pair','Makes'],[['1 and 24',24],['2 and 12',24],['3 and 8',24],['4 and 6',24]],'Factor pairs of 24')),
   f('Keep only the numbers on both lists: 1, 2, 4 and 8. The greatest common factor is 8.',list(['Number','Factors'],[['16','1, 2, 4, 8, 16'],['24','1, 2, 3, 4, 6, 8, 12, 24']],'Look for matches'),'16 ÷ 8 = 2 and 24 ÷ 8 = 3')]},
  together:{problem:'Find the greatest common factor of 20 and 30.',steps:[
   {text:'First list the factors of 20 in pairs: 1 and 20, 2 and 10, 4 and 5.',tool:{kind:'array',rows:4,cols:5}},
   {text:'Now the pairs for 30: 1 and 30, 2 and 15, 3 and 10, and one more pair that starts with 5.',ask:{prompt:'5 times which number makes 30?',answer:'6',hint:'Count in fives up to 30.',wrong:{'25':'25 is what you add to 5. We need what you multiply 5 by.'}}},
   {text:'So 30 has factors 1, 2, 3, 5, 6, 10, 15 and 30. Now look for matches with 20.',tool:list(['Number','Factors'],[['20','1, 2, 4, 5, 10, 20'],['30','1, 2, 3, 5, 6, 10, 15, 30']],'Look for matches'),ask:{prompt:'What is the greatest common factor?',answer:'10',hint:'Start at the biggest factor of 20 and check if it is on the other list.',wrong:{'5':'5 is shared, but there is a bigger one.','60':'60 is a multiple. A factor cannot be bigger than the number.'}}}]},
  trap:{story:'Ravi finds the greatest common factor of 8 and 24. He says it is 4.',tool:{kind:'array',rows:3,cols:8},right:'He forgot that 8 is a factor of 8 itself.',wrong:[['The answer should be 24.','24 does not divide 8, so it is not a factor of 8.'],['8 and 24 have no common factor.','They share 1, 2, 4 and 8.']],clue:'List every factor of 8, from 1 to the number itself.',fix:'8 goes into 8 once and into 24 three times. The answer is 8.'},
  explain:{ask:'Tell a friend how to find the greatest common factor of 12 and 20.',say:['I list the factors of each number in pairs.','Both lists have 1, 2 and 4.','The greatest one is 4.']}},

 'p5f-fact-02':{
  outcome:'list multiples of two numbers and find the smallest one they share',
  play:[
   {ask:'Make 5 jumps of 3 from 0. Drag the marker to where you land.',tool:hand({mode:'slide',min:0,max:30,step:1,value:0,ticks:10}),done:hand({mode:'slide',min:0,max:30,step:1,value:15,ticks:10}),yes:'15 is a multiple of 3, because it is 5 threes.',hint:'Count in threes, 5 times.'},
   {ask:'Find the first number after 0 that jumps of 6 and jumps of 9 both land on.',tool:hand({mode:'slide',min:0,max:30,step:1,value:0,ticks:10}),done:hand({mode:'slide',min:0,max:30,step:1,value:18,ticks:10}),yes:'18 is on both lists: 3 jumps of 6, or 2 jumps of 9.',hint:'Say the sixes and the nines. Which number appears in both first?'},
   {ask:'Sort the numbers: multiple of 2, of 5, or of both?',tool:sort(['Both','Only 2','Only 5'],['8','15','20','30','25']),done:sort(['Both','Only 2','Only 5'],['8','15','20','30','25'],[1,2,0,0,2]),yes:'20 and 30 are made by twos and by fives. They are common multiples.',hint:'Can you count to it in twos? In fives?'}],
  warm:{link:'Multiples come from times tables.',ask:'What is 6 × 7?',answer:'42',clue:'Start from 5 sevens and add one more seven.',then:'5 × 7 = 35, and 35 + 7 = 42.'},
  predict:{ask:'Is 18 a multiple of 4?',right:'No',wrong:'Yes',why:'Jumps of 4 land on 16 and then 20. They skip 18, even though 18 is even.',look:'Count up in each number and write the list. A common multiple must appear on both lists.',goal:'I can find common multiples.'},
  guide:{title:'Where the jumps meet',setup:'What is the smallest common multiple of 4 and 6?',frames:[
   f('Jump in fours from 0. Every number you land on is a multiple of 4.',{kind:'line',min:0,max:24,start:0,jumps:[4,4,4,4,4,4],step:2},'4, 8, 12, 16, 20, 24'),
   f('Now jump in sixes. These are the multiples of 6.',{kind:'line',min:0,max:24,start:0,jumps:[6,6,6,6],step:2},'6, 12, 18, 24'),
   f('12 and 24 are on both lists. They are common multiples.',list(['Multiples of','Numbers'],[['4','4, 8, 12, 16, 20, 24'],['6','6, 12, 18, 24']],'Look for matches')),
   f('The smallest common multiple is the first match, which is 12. You can stop listing there.',{kind:'line',min:0,max:24,start:0,jumps:[6,6],step:2,mark:12},'3 × 4 = 12 and 2 × 6 = 12')]},
  together:{problem:'Find the smallest common multiple of 3 and 5.',steps:[
   {text:'Write the multiples of 3 first: 3, 6, 9, 12, 15, 18.',tool:{kind:'line',min:0,max:18,start:0,jumps:[3,3,3,3,3,3],step:3}},
   {text:'Now build the list for 5. It starts 5, 10 and keeps going in fives.',ask:{prompt:'What is the 4th number in the list of fives?',answer:'20',hint:'Make 2 more jumps of 5 after 10.',wrong:{'15':'That is the 3rd number. Make one more jump of 5.','9':'4 and 5 added make 9. We need the 4th jump of 5.'}}},
   {text:'Compare the two lists and find the first number they share.',tool:list(['Multiples of','Numbers'],[['3','3, 6, 9, 12, 15, 18'],['5','5, 10, …, 20']],'Fill the gap in your head'),ask:{prompt:'What is the smallest common multiple of 3 and 5?',answer:'15',hint:'Which number in the fives is also in the threes?',wrong:{'8':'8 is 3 and 5 added together. It is not on either list.','30':'30 is shared too, but there is a smaller one.'}}}]},
  trap:{story:'Siti finds the smallest common multiple of 2 and 8. She multiplies them and says 16.',tool:{kind:'line',min:0,max:16,start:0,jumps:[8,8],step:2},right:'She took a common multiple that is not the smallest.',wrong:[['16 is not a multiple of 2.','16 is 8 twos, so it is a multiple of 2.'],['The answer should be 10.','10 is not a multiple of 8. Adding the numbers does not work.']],clue:'Write the multiples of 8. Is the first one already on the twos list?',fix:'8 is 1 eight and also 4 twos. The smallest common multiple is 8.'},
  explain:{ask:'Tell a friend what a common multiple of 4 and 10 is.',say:['It is a number on the list of fours and on the list of tens.','The fours are 4, 8, 12, 16, 20.','The tens are 10, 20, so 20 is the first match.']}},

 'p5f-as-01':{
  outcome:'add and subtract numbers up to 1,000 by regrouping ten of one place',
  play:[
   {ask:'There are 14 ones here. Tidy up so no pile has 10 or more.',tool:blocks(H,[2,3,14]),done:blocks(H,[2,4,4]),yes:'10 ones became 1 ten. The number is still 244, just written neatly.',hint:'Press the Swap button under the ones.'},
   {ask:'These blocks show 352. Take away 127. You may need to break a ten.',tool:blocks(H,[3,5,2]),done:blocks(H,[2,2,5]),yes:'2 ones are not enough to take 7. Breaking 1 ten gives 12 ones. The answer is 225.',hint:'Break a ten first. Then take 7 ones, 2 tens and 1 hundred.'},
   {ask:'These blocks show 268. Add 154 and swap until no pile has 10 or more.',tool:blocks(H,[2,6,8]),done:blocks(H,[4,2,2]),yes:'You regrouped twice: ones into a ten, then tens into a hundred. The sum is 422.',hint:'Add 4 ones and swap. Then add 5 tens and swap. Then add 1 hundred.'}],
  warm:{link:'Bigger sums start with small facts.',ask:'What is 8 + 7?',answer:'15',clue:'Make 10 first: how many does 8 need?',then:'8 needs 2 to make 10. Then 10 + 5 = 15.'},
  predict:{ask:'You add the ones and get 14. What do you write in the ones place?',right:'4, and regroup 10 ones as 1 ten',wrong:'14',why:'One place holds only one digit. 10 of the 14 ones move over as 1 ten.',look:'Line up the places and start with the ones. Regroup when a place has 10 or more, or has too little to take from.',goal:'I can add and subtract up to 1,000.'},
  guide:{title:'Ten of one makes the next',setup:'What is 356 + 278?',frames:[
   f('Here is 356: 3 hundreds, 5 tens and 6 ones.',blocks(H,[3,5,6])),
   f('Put 278 with it. Now there are 5 hundreds, 12 tens and 14 ones.',blocks(H,[5,12,14]),'356 + 278'),
   f('Swap 10 ones for 1 ten. That leaves 4 ones and makes 13 tens.',blocks(H,[5,13,4]),'14 = 10 + 4'),
   f('Swap 10 tens for 1 hundred. Now there are 6 hundreds, 3 tens and 4 ones. The sum is 634.',blocks(H,[6,3,4]),'356 + 278 = 634'),
   f('Subtraction undoes it. Take 278 away from 634, breaking a ten or a hundred when you need more, and 356 is left.',blocks(H,[3,5,6]),'634 − 278 = 356')]},
  together:{problem:'What is 523 − 187?',steps:[
   {text:'Show 523. We cannot take 7 ones from 3 ones, so break 1 ten into 10 ones.',tool:blocks(H,[5,1,13]),math:'523 − 187'},
   {text:'There are 13 ones now. Take 7 of them away.',ask:{prompt:'How many ones are left?',answer:'6',hint:'Count back 7 from 13.',wrong:{'4':'That is 7 take away 3. We must take 7 from the 13 ones.'}}},
   {text:'There is only 1 ten, and we must take 8 tens. Break 1 hundred into 10 tens.',tool:blocks(H,[4,11,6]),ask:{prompt:'Take 8 tens from 11 tens. How many tens are left?',answer:'3',hint:'Count back 8 from 11.',wrong:{'7':'That is 8 take away 1. Take the 8 from the 11 tens.'}}},
   {text:'Last, take 1 hundred from the 4 hundreds. Then read all the places together.',ask:{prompt:'What is 523 − 187?',answer:'336',hint:'Count the hundreds, tens and ones that are left.',wrong:{'464':'That takes the smaller digit from the bigger one in each place. Regroup instead.','436':'One hundred was broken and another must be taken away. Check the hundreds.'}}}]},
  trap:{story:'Devi works out 402 − 135 and writes 333.',tool:blocks(H,[4,0,2]),right:'She took the smaller digit from the bigger one instead of regrouping.',wrong:[['She should have added the numbers.','The sign says take away, so subtracting is right.'],['You cannot subtract when there are 0 tens.','You can. Break a hundred into 10 tens first.']],clue:'Which number is on top in the ones place? Can 5 be taken from it?',fix:'Break 402 into 3 hundreds, 9 tens and 12 ones. Then take 135. The answer is 267.'},
  explain:{ask:'Tell a friend why 46 + 38 needs regrouping.',say:['6 ones and 8 ones make 14 ones.','10 of them become 1 ten.','That gives 8 tens and 4 ones, which is 84.']}},

 'p5f-as-02':{
  outcome:'add and take away ones, tens and hundreds in your head',
  play:[
   {ask:'These blocks show 352. Add 30.',tool:blocks(H,[3,5,2]),done:blocks(H,[3,8,2]),yes:'Only the tens changed, from 5 to 8. The answer is 382.',hint:'30 is 3 tens.'},
   {ask:'Start at 352 again. Add 50, then swap any 10 tens. Watch the hundreds.',tool:blocks(H,[3,5,2]),done:blocks(H,[4,0,2]),yes:'5 tens and 5 tens make a new hundred. So two digits changed: 402.',hint:'Add 5 tens one at a time, then press Swap.'},
   {ask:'In your head: which sums change the hundreds digit?',tool:sort(['Only tens change','Hundreds change too'],['243 + 30','281 + 40','517 + 50','390 + 20']),done:sort(['Only tens change','Hundreds change too'],['243 + 30','281 + 40','517 + 50','390 + 20'],[0,1,0,1]),yes:'When the tens reach 10 or more, a new hundred is made.',hint:'Add just the tens digits. Do you get 10 or more?'}],
  warm:{link:'Adding in your head starts with knowing each digit’s job.',ask:'Which digit is in the tens place of 482?',answer:'8',clue:'The places from the left are hundreds, tens and ones.',then:'482 has 4 hundreds, 8 tens and 2 ones.'},
  predict:{ask:'What changes when you add 200 to 463?',right:'The hundreds digit',wrong:'The ones digit',why:'200 is 2 hundreds with no tens or ones. So 463 becomes 663.',look:'Ask which place you are adding to. Change that digit, and check if that place reaches 10 or runs short.',goal:'I can add and take away in my head.'},
  guide:{title:'Change one place at a time',setup:'Start at 463. Add 200, take away 40, then add 5. No written work.',frames:[
   f('463 has 4 hundreds, 6 tens and 3 ones.',blocks(H,[4,6,3])),
   f('Add 200. Only the hundreds change, from 4 to 6.',blocks(H,[6,6,3]),'463 + 200 = 663'),
   f('Take away 40. That is 4 tens. Only the tens change, from 6 to 2.',blocks(H,[6,2,3]),'663 − 40 = 623'),
   f('Add 5 ones. 3 ones and 5 ones make 8 ones. The answer is 628.',blocks(H,[6,2,8]),'623 + 5 = 628'),
   f('Sometimes two digits change. 380 and 50 more goes past 400: add 20 to reach 400, then 30 more.',{kind:'line',min:370,max:440,start:380,jumps:[20,30],step:10},'380 + 50 = 430')]},
  together:{problem:'Work out 548 + 300, then take away 20. Then work out 270 + 60.',steps:[
   {text:'Add 3 hundreds to 548. The tens and ones stay, so we get 848.',tool:blocks(H,[8,4,8]),math:'548 + 300 = 848'},
   {text:'Now take away 20, which is 2 tens.',ask:{prompt:'What is 848 − 20?',answer:'828',hint:'Change only the tens digit.',wrong:{'648':'That takes away 200. 20 is only 2 tens.','846':'That takes away 2 ones. 20 is 2 tens.'}}},
   {text:'Next, 270 + 60. Jump from 270 to 300 first.',tool:{kind:'line',min:250,max:350,start:270,jumps:[30],step:10},math:'270 + 30 = 300'},
   {text:'You used 30 of the 60. Add what is left.',ask:{prompt:'What is 270 + 60?',answer:'330',hint:'How much of the 60 is still to add at 300?',wrong:{'276':'That adds 6 ones. 60 is 6 tens.','230':'13 tens is 1 hundred and 3 tens. Keep the new hundred.'}}}]},
  trap:{story:'Ryan works out 527 + 40 in his head and says 531.',tool:blocks(H,[5,2,7]),right:'He added 4 ones instead of 4 tens.',wrong:[['He should have changed the hundreds.','40 has no hundreds, and 2 tens and 4 tens stay below 10 tens.'],['Addition should start with the biggest number.','The order is fine. Look at which place he changed.']],clue:'What is the 4 in 40 worth?',fix:'40 is 4 tens. 2 tens and 4 tens make 6 tens, so the answer is 567.'},
  explain:{ask:'Tell a friend how to do 634 − 200 in your head.',say:['200 is 2 hundreds.','Only the hundreds change, from 6 to 4.','The answer is 434.']}},

 'p5f-md-01':{
  outcome:'multiply or divide a 2-digit number by one digit by splitting it into easier parts',
  play:[
   {ask:'Here is 24. Make 3 lots of 24, and swap when you have 10 ones.',tool:blocks([10,1],[2,4]),done:blocks([10,1],[7,2]),yes:'3 lots of 2 tens and 4 ones make 6 tens and 12 ones. That is 72.',hint:'You need 4 more tens and 8 more ones. Then swap.'},
   {ask:'Share these 72 into 4 equal piles. Leave just 1 pile on the board.',tool:blocks([10,1],[7,2]),done:blocks([10,1],[1,8]),yes:'Each pile gets 18. The 3 spare tens had to be broken into ones.',hint:'Each pile gets 1 ten. Break the 3 spare tens and share the ones.'},
   {ask:'Here is 17. Make 5 lots of 17.',tool:blocks([10,1],[1,7]),done:blocks([10,1],[8,5]),yes:'5 lots of 10 is 50 and 5 lots of 7 is 35. Together they make 85.',hint:'Do the tens and the ones apart. Swap whenever you reach 10 ones.'}],
  warm:{link:'Bigger multiplying uses the tables you know.',ask:'What is 7 × 8?',answer:'56',clue:'Start from 5 eights and add 2 more eights.',then:'40 + 16 = 56.'},
  predict:{ask:'You split 4 × 23 into 4 × 20 and another part. What is the other part?',right:'4 × 3',wrong:'3',why:'All 4 rows have 3 extra. Adding just 3 counts only one row.',look:'Split the big number into tens and ones, or into parts that divide easily. Work on every part, then join.',goal:'I can multiply and divide by one digit.'},
  guide:{title:'Split, work, join',setup:'What is 4 × 26? And what is 104 ÷ 4?',frames:[
   f('Picture 4 rows with 26 seats in each. Split every row into 20 seats and 6 seats.',split('4 rows of 26, split into 20 and 6',4,20,6,'?','?'),'26 = 20 + 6'),
   f('4 rows of 20 make 80 seats.',split('The big part holds 80',4,20,6,'80','?'),'4 × 20 = 80'),
   f('4 rows of 6 make 24 seats. Do not forget that all 4 rows have the extra 6.',split('The small part holds 24',4,20,6,'80','24'),'4 × 6 = 24'),
   f('Join the parts. 80 and 24 make 104.',{kind:'bar',whole:104,parts:[80,24],labels:['4 rows of 20','4 rows of 6']},'4 × 26 = 104'),
   f('Now divide it back. Share 80 among 4 rows to get 20 each, then 24 to get 6 each. Each row has 26.',split('104 split into 80 and 24 gives rows of 26',4,20,6,'80','24'),'104 ÷ 4 = 26')]},
  together:{problem:'What is 84 ÷ 6?',steps:[
   {text:'Split 84 into two parts that 6 divides easily: 60 and 24.',tool:{kind:'bar',whole:84,parts:[60,24],labels:['60','24']},math:'84 = 60 + 24'},
   {text:'60 shared into 6 rows gives 10 in each row.',math:'60 ÷ 6 = 10'},
   {text:'Now share the other part.',ask:{prompt:'What is 24 ÷ 6?',answer:'4',hint:'6 times which number makes 24?',wrong:{'18':'That is 24 take away 6. We are sharing into 6 rows.'}}},
   {text:'Each row got something from both parts. Join them.',ask:{prompt:'What is 84 ÷ 6?',answer:'14',hint:'Add the two amounts each row received.',wrong:{'4':'That is only the second part. Each row also got 10.','104':'Join 10 and 4 by adding them, not by writing them side by side.'}}}]},
  trap:{story:'Nurul works out 4 × 27 and writes 88.',tool:split('4 rows of 27, split into 20 and 7',4,20,7,'80','28'),right:'She lost the 2 tens from 4 × 7.',wrong:[['She should not split 27.','Splitting is a good method. Every part must be kept.'],['4 × 27 must end in 7.','4 × 7 is 28, so the answer ends in 8.']],clue:'Work out each part and write all of it before joining.',fix:'4 × 20 = 80 and 4 × 7 = 28. 80 + 28 = 108.'},
  explain:{ask:'Tell a friend how to work out 3 × 32.',say:['I split 32 into 30 and 2.','3 × 30 is 90 and 3 × 2 is 6.','90 and 6 make 96.']}},

 'p5f-md-02':{
  outcome:'multiply and divide by 10, 100, 1,000 and by numbers like 300',
  play:[
   {ask:'The blocks show 23. Change them to show 10 times as much.',tool:blocks(TH,[0,0,2,3]),done:blocks(TH,[0,2,3,0]),yes:'Each ten became a hundred and each one became a ten. 23 × 10 = 230.',hint:'2 tens made 10 times bigger are 2 hundreds.'},
   {ask:'The blocks show 3,200. Make each block worth 100 times less.',tool:blocks(TH,[3,2,0,0]),done:blocks(TH,[0,0,3,2]),yes:'3,200 ÷ 100 = 32. Each digit moved 2 places to the right.',hint:'A thousand made 100 times smaller is a ten.'},
   {ask:'Which sums make 400 and which make 4,000?',tool:sort(['400','4,000'],['40 × 10','4 × 1000','2 × 200','20 × 200']),done:sort(['400','4,000'],['40 × 10','4 × 1000','2 × 200','20 × 200'],[0,1,0,1]),yes:'For 20 × 200, do 2 × 2 first, then place 3 zeros back: 4,000.',hint:'Multiply the front digits, then count the zeros in both numbers.'}],
  warm:{link:'Big multiplying starts with a small fact.',ask:'What is 6 × 4?',answer:'24',clue:'It is double 3 fours.',then:'3 fours are 12, so 6 fours are 24.'},
  predict:{ask:'What happens to the digit 3 in 35 when you multiply by 10?',right:'It moves from tens to hundreds',wrong:'It stays in the tens place',why:'Each place becomes 10 times as big. 3 tens become 3 hundreds, so 35 becomes 350.',look:'Times 10 moves each digit one place left, and dividing moves it right. For 300, use 3 and then 100.',goal:'I can multiply and divide by tens and hundreds.'},
  guide:{title:'Digits move, then use a small fact',setup:'What is 4 × 300? What is 2,400 ÷ 60?',frames:[
   f('Look at 35. Times 10 moves every digit one place to the left. A zero fills the empty ones place.',list(['Thousands','Hundreds','Tens','Ones'],[['','',3,5],['',3,5,0]],'35, then 10 times 35'),'35 × 10 = 350'),
   f('Times 100 moves every digit 2 places. 35 becomes 3,500.',list(['Thousands','Hundreds','Tens','Ones'],[['','',3,5],[3,5,0,0]],'35, then 100 times 35'),'35 × 100 = 3,500'),
   f('300 means 3 hundreds. So 4 lots of 300 are 12 hundreds, which is 1,200.',{kind:'bar',whole:1200,parts:[300,300,300,300]},'4 × 3 × 100 = 1,200'),
   f('For 2,400 shared by 60, make both 10 times smaller. That gives 240 shared by 6, which is 40.',list(['Sum','Answer'],[['2,400 ÷ 60','40'],['240 ÷ 6','40']],'Both numbers made 10 times smaller'),'2400 ÷ 60 = 40'),
   f('Check by multiplying back. 40 lots of 60 make 2,400.',list(['Fact','Then'],[['4 × 6 = 24','40 × 60 = 2,400']],'Two zeros are placed back'),'40 × 60 = 2,400')]},
  together:{problem:'Work out 7 × 400. Then work out 3,500 ÷ 50.',steps:[
   {text:'400 means 4 hundreds. Start with the small fact, 7 times 4, which is 28.',math:'7 × 4 = 28',tool:{kind:'array',rows:7,cols:4}},
   {text:'So 7 lots of 400 are 28 hundreds.',ask:{prompt:'What is 7 × 400?',answer:'2800',hint:'Write 28 hundreds as a number.',wrong:{'280':'That is 28 tens. These are hundreds.','28000':'That is 28 thousands. Count the zeros in 400 again.'}}},
   {text:'Now divide. Make both 3,500 and 50 ten times smaller, and the answer stays the same.',math:'3500 ÷ 50 = 350 ÷ 5'},
   {text:'350 is 35 tens. Share them into 5 equal groups.',ask:{prompt:'What is 3,500 ÷ 50?',answer:'70',hint:'First do 35 ÷ 5, then remember they are tens.',wrong:{'7':'That is 35 shared by 5. We shared 35 tens, so the answer is in tens.','700':'Check it: 700 × 50 is 35,000, which is too big.'}}}]},
  trap:{story:'Kai works out 50 × 400. He does 5 × 4 = 20, adds two zeros and writes 2,000.',right:'He put back too few zeros.',wrong:[['5 × 4 is not 20.','5 × 4 is 20. Look at the zeros he put back.'],['He should add 400 and 50.','The sign is times, so we need 50 lots of 400.']],clue:'Count the zeros in 50 and in 400 together.',fix:'50 has 1 zero and 400 has 2. Put 3 zeros after 20: 20,000.'},
  explain:{ask:'Tell a friend how to work out 600 ÷ 20.',say:['I make both numbers 10 times smaller.','That gives 60 ÷ 2.','The answer is 30.']}},

 'p5f-md-03':{
  outcome:'work out a sum with brackets and mixed signs in the right order',
  play:[
   {ask:'Show 4 + 2 × 3: shade 4 squares, plus 2 rows of 3 squares.',tool:grid(6,4,[]),done:grid(6,4,[0,1,2,3,6,7,8,12,13,14]),goal:plus(10,2,3),yes:'4 and 6 make 10. The 2 × 3 is one package, made before adding the 4.',hint:'2 rows of 3 is 6 squares. Then add 4 more.'},
   {ask:'Now show (4 + 2) × 3: join 4 and 2 into one row, then make 3 rows like it.',tool:grid(6,4,[]),done:grid(6,4,block(6,3,6)),goal:rectangle(3,6),yes:'18, not 10. The brackets make 4 + 2 happen first, then it is taken 3 times.',hint:'Each row has 6 squares.'},
   {ask:'Put the steps for 20 − 3 × (1 + 4) in order.',tool:order(['20 − 15 = 5','1 + 4 = 5','3 × 5 = 15']),done:order(['1 + 4 = 5','3 × 5 = 15','20 − 15 = 5']),yes:'Brackets first, then multiply, then take away.',hint:'Which part is inside brackets?'}],
  warm:{link:'Equal groups are the first thing to spot in a long sum.',ask:'4 bags hold 6 oranges each. How many oranges are there?',answer:'24',clue:'Think of 4 equal groups.',then:'4 × 6 = 24.',tool:{kind:'groups',groups:4,size:6}},
  predict:{ask:'What do you do first in 5 + 3 × 4?',right:'3 × 4',wrong:'5 + 3',why:'3 × 4 means 3 groups of 4, one package. Adding 5 to 3 would change the number of groups.',look:'Do brackets first. Next do × and ÷ from left to right. Then do + and − from left to right.',goal:'I can do the steps in the right order.'},
  guide:{title:'Brackets, then groups, then the rest',setup:'What are 5 + 3 × 4 and (5 + 3) × 4?',frames:[
   f('5 plus 3 groups of 4 means 5 loose pens and 3 packets of 4 pens.',draw('5 loose pens and 3 packets of 4 pens',[...first(5).map((i):FigureItem=>({k:'circle',c:[i,0],r:.35,fill:'d'})),...first(12).map((i):FigureItem=>({k:'circle',c:[7+Math.floor(i/4)*5.5+i%4,0],r:.35,fill:'c'})),...first(3).map((i):FigureItem=>({k:'poly',p:box(6.4+i*5.5,-.8,4.2,1.6),fill:'none'}))]),'5 + 3 × 4'),
   f('Open the packets first: 3 groups of 4 make 12. Then add the 5 loose pens to get 17.',{kind:'bar',whole:17,parts:[5,12],labels:['loose','3 packets']},'5 + 3 × 4 = 17'),
   f('Brackets change the story. 5 plus 3 happens first and makes 8. Then take 4 groups of 8.',{kind:'array',rows:4,cols:8},'(5 + 3) × 4 = 32'),
   f('Divide comes before take away too. In 20 take away 8 shared by 4, share first to get 2, then 18 is left.',{kind:'bar',whole:20,parts:[2,18],labels:['8 ÷ 4','left']},'20 − 8 ÷ 4 = 18'),
   f('Add and take away are equal partners, so go from left to right. Start at 12, take 4, then add 2.',{kind:'line',min:0,max:14,start:12,jumps:[-4,2]},'12 − 4 + 2 = 10')]},
  together:{problem:'Work out 30 − 4 × (2 + 3).',steps:[
   {text:'Brackets come first, because they tell us which amount to make before anything else.',math:'30 − 4 × (2 + 3)'},
   {text:'Work out only what is inside the brackets.',ask:{prompt:'What is 2 + 3?',answer:'5',hint:'Add the two numbers in the brackets.',wrong:{'6':'The sign inside is plus, not times.'}}},
   {text:'Now the sum reads 30 − 4 × 5. Multiply before you take away.',tool:{kind:'array',rows:4,cols:5,hideValue:true},ask:{prompt:'What is 4 × 5?',answer:'20',hint:'Count 4 rows of 5.',wrong:{'26':'That is 30 take away 4. Multiply first.'}}},
   {text:'Only one step is left.',ask:{prompt:'What is 30 − 4 × (2 + 3)?',answer:'10',hint:'Take the whole package of 4 fives from 30.',wrong:{'130':'That takes 4 from 30 first. Multiplying comes before taking away.'}}}]},
  trap:{story:'Mei works out 7 + 3 × 5 and writes 50.',tool:{kind:'bar',whole:22,parts:[7,15],labels:['7','3 groups of 5']},right:'She added before she multiplied.',wrong:[['She should have subtracted.','There is no take away sign in this sum.'],['3 × 5 is not 15.','It is 15. Check which step she did first.']],clue:'Which two numbers make a package of equal groups?',fix:'First 3 × 5 = 15. Then 7 + 15 = 22.'},
  explain:{ask:'Tell a friend why 2 + 4 × 3 and (2 + 4) × 3 differ.',say:['Without brackets, I make 4 × 3 first and get 14.','With brackets, I add 2 and 4 first.','6 × 3 is 18.']}},

 'p5f-md-04':{
  outcome:'work out a times or divide fact quickly from a fact you already know',
  play:[
   {ask:'Make 4 rows of 6 dots.',tool:{kind:'array',rows:1,cols:1},done:{kind:'array',rows:4,cols:6},goal:t=>t.kind==='array'&&t.rows===4&&t.cols===6,yes:'4 rows of 6 make 24. Turned round, it shows 6 rows of 4.',hint:'Change the rows to 4 and the columns to 6.'},
   {ask:'Make 24 dots in a different way. Do not use rows of 6 or rows of 4.',tool:{kind:'array',rows:1,cols:1},done:{kind:'array',rows:3,cols:8},goal:t=>t.kind==='array'&&t.rows*t.cols===24&&t.cols!==6&&t.cols!==4,yes:'You found another fact for 24. Pairs like 3 and 8, or 2 and 12, make it too.',hint:'Try 3 rows. How many dots go in each?'},
   {ask:'40 squares show 5 rows of 8. Add rows to show 7 rows of 8.',tool:grid(8,7,[],first(40)),done:grid(8,7,first(16).map(i=>40+i),first(40)),goal:count(56),yes:'2 more rows add 16. So 7 × 8 = 40 + 16 = 56.',hint:'You need 2 more full rows.'}],
  warm:{link:'Counting in steps is how tables begin.',ask:'6, 12, 18, 24. What number comes next?',answer:'30',clue:'Each number is 6 more than the one before.',then:'24 + 6 = 30.'},
  predict:{ask:'You know 5 × 8 = 40. What is 6 × 8?',right:'48',wrong:'41',why:'6 rows is one more row than 5 rows. A whole row of 8 is added, not just 1.',look:'Start from a fact you are sure of. Add or remove whole rows. For dividing, think of the times fact.',goal:'I can recall times and divide facts.'},
  guide:{title:'One picture, a whole family',setup:'What is 6 × 8? Use a fact you know.',frames:[
   f('Start with 5 rows of 8, an easy fact. That is 40.',{kind:'array',rows:5,cols:8},'5 × 8 = 40'),
   f('6 rows means one more row of 8. 40 and 8 make 48.',{kind:'array',rows:6,cols:8},'40 + 8 = 48'),
   f('Turn the picture. 8 rows of 6 use the same dots, so they make 48 too.',{kind:'array',rows:8,cols:6},'8 × 6 = 48'),
   f('Now share. 48 dots in 6 equal rows give 8 in each row. In 8 rows, they give 6 in each.',{kind:'array',rows:6,cols:8},'48 ÷ 6 = 8 and 48 ÷ 8 = 6')]},
  together:{problem:'Find 9 × 7, then 63 ÷ 9.',steps:[
   {text:'10 rows of 7 is easy: it makes 70. We want one row less.',tool:{kind:'array',rows:10,cols:7},math:'10 × 7 = 70'},
   {text:'Take away one whole row of 7.',tool:{kind:'array',rows:9,cols:7,hideValue:true},ask:{prompt:'What is 9 × 7?',answer:'63',hint:'Take 7 from 70.',wrong:{'69':'That takes away only 1 dot. A whole row has 7.','61':'That takes away 9. The row we remove has 7 dots.'}}},
   {text:'The same picture answers a sharing question: 63 dots in 9 equal rows.',ask:{prompt:'What is 63 ÷ 9?',answer:'7',hint:'Look at how many are in each of the 9 rows.',wrong:{'9':'9 is the number of rows. We want the number in each row.'}}}]},
  trap:{story:'Irfan says 56 ÷ 8 is 8.',tool:{kind:'array',rows:8,cols:7,hideValue:true},right:'He did not check his answer with multiplication.',wrong:[['Dividing 56 by 8 is not possible.','It is. 56 dots make 8 equal rows with none left.'],['The answer must be bigger than 8.','Sharing 56 into 8 rows gives fewer than 8 in each.']],clue:'What is 8 rows of his answer?',fix:'8 × 8 = 64, which is too many. 8 × 7 = 56, so 56 ÷ 8 = 7.'},
  explain:{ask:'Tell a friend how to find 6 × 9 if you forget it.',say:['I know 5 × 9 is 45.','One more row of 9 gives 54.','So 6 × 9 is 54, and 54 ÷ 9 is 6.']}},

 'p5f-frac-01':{
  outcome:'show a fraction of a shape and find a fraction of a number of things',
  play:[
   {ask:'Show 5 sixths of a circle.',tool:cut(2,0,'circle'),done:cut(6,5,'circle'),yes:'The bottom number 6 says how many equal pieces. The top number 5 says how many to take.',hint:'Cut 6 equal pieces first.'},
   {ask:'These 12 squares have 3 equal rows. Shade 2 thirds of them.',tool:grid(4,3,[]),done:grid(4,3,first(8)),goal:count(8),yes:'1 third is 1 row of 4. So 2 thirds of 12 is 8.',hint:'Each row is 1 third of all the squares.'},
   {ask:'There are 20 squares in 5 equal columns. Shade 3 fifths of them.',tool:grid(5,4,[]),done:grid(5,4,block(5,4,3)),goal:count(12),yes:'Each column holds 4. 3 columns hold 12, so 3 fifths of 20 is 12.',hint:'1 fifth is 1 column.'}],
  warm:{link:'A fraction of a group starts with fair sharing.',ask:'Share 18 cards equally among 3 players. How many does each get?',answer:'6',clue:'3 times what makes 18?',then:'3 × 6 = 18, so each gets 6.'},
  predict:{ask:'You want 3 quarters of 20 marbles. What do you do first?',right:'Make 4 equal groups',wrong:'Make 3 equal groups',why:'The bottom number 4 names the equal groups. The top number 3 says how many groups to take afterwards.',look:'Cut the whole amount into as many equal groups as the bottom number. Then count the groups on top.',goal:'I can find a fraction of an amount.'},
  guide:{title:'Cut into equal groups, then take',setup:'What is 3 quarters of 20 marbles?',frames:[
   f('With one shape, 3 quarters means cut it into 4 equal pieces and take 3.',{kind:'fractions',denominators:[4],shaded:[3]}),
   f('With 20 marbles, the whole is all 20 marbles. Make 4 equal groups, with 5 marbles in each.',{kind:'groups',groups:4,size:5},'20 ÷ 4 = 5'),
   f('Now take 3 of the 4 groups. 3 groups of 5 make 15 marbles.',{kind:'groups',groups:3,size:5},'3 × 5 = 15'),
   f('A bar shows the same thing. 15 marbles are taken and 5 are left.',{kind:'bar',whole:20,parts:[15,5],labels:['3 quarters','1 quarter']},'15 + 5 = 20')]},
  together:{problem:'What is 2 fifths of 30 stickers?',steps:[
   {text:'Fifths means 5 equal groups, because 5 is the bottom number.',tool:{kind:'groups',groups:5,size:6,hideValue:true},math:'2/5 of 30'},
   {text:'Share the 30 stickers into the 5 groups.',ask:{prompt:'How many stickers are in 1 fifth?',answer:'6',hint:'5 times what makes 30?',wrong:{'15':'That is half of 30. We need 5 equal groups.'}}},
   {text:'We want 2 of the fifths, so count 2 groups.',tool:{kind:'groups',groups:2,size:6,hideValue:true},ask:{prompt:'What is 2 fifths of 30?',answer:'12',hint:'2 groups of the size you just found.',wrong:{'6':'That is only 1 fifth. We want 2 of them.','15':'That is 1 half of 30, not 2 fifths.'}}}]},
  trap:{story:'Ben finds 3 quarters of 12. He shares 12 into 3 groups and says the answer is 4.',tool:{kind:'groups',groups:4,size:3,hideValue:true},right:'He cut into 3 groups, but the bottom number is 4.',wrong:[['He should multiply 12 by 3.','That gives 36, more than the whole amount.'],['A fraction of a number is not possible.','It is. We share the number into equal groups.']],clue:'Which number tells how many equal groups to make?',fix:'12 ÷ 4 = 3 in each group. Take 3 groups: 9.'},
  explain:{ask:'Tell a friend how to find 2 thirds of 15.',say:['I share 15 into 3 equal groups.','Each group has 5.','2 groups make 10.']}},

 'p5f-frac-02':{
  outcome:'write the same amount with more pieces or in simplest form',
  play:[
   {ask:'1 half is shaded. Use more pieces and keep the same amount shaded.',tool:cut(2,1),done:cut(6,3),goal:cutGoal((p,s)=>p>2&&s*2===p),yes:'The names changed but the shaded length did not. It is still 1 half.',hint:'Try an even number of pieces and shade half of them.'},
   {ask:'2 thirds is shaded. Find another name for it with more pieces.',tool:cut(3,2),done:cut(6,4),goal:cutGoal((p,s)=>p>3&&s*3===p*2),yes:'When each piece is cut in 2, the top and the bottom number both double.',hint:'Cut every third into 2 pieces. How many pieces are there now?'},
   {ask:'9 twelfths is shaded. Show the same amount with the fewest pieces.',tool:cut(12,9),done:cut(4,3),yes:'3 quarters. Every 3 twelfths joined to make 1 quarter.',hint:'Join the twelfths in threes.'}],
  warm:{link:'Simplifying uses common factors, which you can already find.',ask:'What is the greatest common factor of 6 and 9?',answer:'3',clue:'List the numbers that divide both 6 and 9.',then:'1 and 3 divide both, so the greatest is 3.'},
  predict:{ask:'4 of 12 equal pieces are shaded. If you join the pieces in pairs, what happens to the shaded amount?',right:'It stays the same',wrong:'It becomes half as big',why:'Joining pieces changes how many there are, not how much is coloured. Half as many pieces are each twice as big.',look:'Multiply or divide the top and bottom by the same number. Stop when no number but 1 divides both.',goal:'I can rename and simplify fractions.'},
  guide:{title:'Join the pieces, keep the amount',setup:'Write 4 twelfths in simplest form.',frames:[
   f('4 of 12 equal pieces are shaded. That is 4 twelfths.',{kind:'fractions',denominators:[12],shaded:[4]},'4/12'),
   f('Join the pieces in pairs. 2 of 6 pieces are shaded, and the coloured length has not moved.',{kind:'fractions',denominators:[12,6],shaded:[4,2]},'4/12 = 2/6'),
   f('Join in pairs again. 1 of 3 pieces is shaded.',{kind:'fractions',denominators:[6,3],shaded:[2,1]},'2/6 = 1/3'),
   f('In one step, divide the top and the bottom by 4, the greatest common factor. 1 third cannot be made simpler.',{kind:'fractions',denominators:[12,3],shaded:[4,1]},'4/12 = 1/3'),
   f('The other way works too. Cut each third into 2 and you get 2 sixths, the same amount.',{kind:'fractions',denominators:[3,6],shaded:[1,2]},'1/3 = 2/6')]},
  together:{problem:'Write 8 twelfths in simplest form.',steps:[
   {text:'8 of 12 pieces are shaded. We look for the biggest number of pieces we can join into one.',tool:{kind:'fractions',denominators:[12],shaded:[8]},math:'8/12'},
   {text:'The number we pick must divide both 8 and 12 with nothing left.',ask:{prompt:'What is the greatest common factor of 8 and 12?',answer:'4',hint:'List the factors of 8 and see which also divide 12.',wrong:{'2':'2 works, but a bigger number divides both.','8':'8 does not divide 12 exactly.'}}},
   {text:'Join the pieces in groups of 4. Divide the top and the bottom by the same number.',ask:{prompt:'Which fraction is 8 twelfths in simplest form?',answer:'2/3',choices:['2/3','4/6','4/8'],hint:'Divide 8 by 4 and 12 by 4.',wrong:{'4/6':'It is equal, but 2 still divides both, so it is not simplest.','4/8':'That takes 4 away from each number. Divide instead.'}}}]},
  trap:{story:'Jun simplifies 6 eighths. He takes 4 from the top and the bottom and writes 2 quarters.',tool:{kind:'fractions',denominators:[8,4],shaded:[6,2]},right:'He subtracted, when both numbers must be divided.',wrong:[['6 eighths is already simplest.','2 divides both 6 and 8, so it can be simpler.'],['He should only change the bottom number.','Changing one number alone changes the amount.']],clue:'Compare the two strips. Is the same length shaded?',fix:'Divide both by 2: 6 eighths equals 3 quarters.'},
  explain:{ask:'Tell a friend why 2 quarters and 1 half are the same.',say:['I join the quarters in pairs.','2 shaded quarters become 1 shaded half.','The coloured amount does not change.']}},

 'p5f-frac-03':{
  outcome:'compare two fractions and say which is bigger, using equal pieces',
  play:[
   {ask:'Sort each fraction: less than a half, a half, or more?',tool:sort(['Less than half','Half','More than half'],['3/8','5/6','4/8','2/5','7/12']),done:sort(['Less than half','Half','More than half'],['3/8','5/6','4/8','2/5','7/12'],[0,2,1,0,2]),yes:'Compare the top with half of the bottom. 7 is more than half of 12.',hint:'Half of 8 is 4. Find half of the other bottom numbers too.'},
   {ask:'1 piece is shaded. Cut more pieces until that piece is first smaller than 1 quarter.',tool:cut(2,1),done:cut(5,1),yes:'At 5 pieces, 1 fifth is smaller than 1 quarter. More pieces make smaller pieces.',hint:'With 4 pieces it is exactly 1 quarter. Go one step further.'},
   {ask:'Put the fractions in order, smallest first.',tool:sizeOrder(['1/2','5/6','1/3','2/3']),done:sizeOrder(['1/3','1/2','2/3','5/6']),yes:'In sixths they are 2, 3, 4 and 5. With equal pieces, just count them.',hint:'Change every fraction into sixths.'}],
  warm:{link:'To compare fractions, you will rename them.',ask:'1/2 = □/8. What is the missing number?',answer:'4',clue:'Each half is cut into several eighths. Count them.',then:'Half of 8 pieces is 4, so 1/2 = 4/8.'},
  predict:{ask:'Which is bigger, 1 third or 1 sixth of the same bar?',right:'1 third',wrong:'1 sixth',why:'6 pieces share the bar among more, so each is smaller. A bigger bottom number does not mean a bigger piece.',look:'Use wholes of the same size. Rename both with the same bottom number, then compare the tops.',goal:'I can compare fractions.'},
  guide:{title:'Make the pieces match',setup:'Which is bigger, 2 thirds or 3 quarters?',frames:[
   f('Use 2 strips of the same length. The thirds and quarters are different sizes, so the counts 2 and 3 cannot be compared yet.',{kind:'fractions',denominators:[3,4],shaded:[2,3]}),
   f('12 can be split by both 3 and 4. So cut both strips into twelfths.',{kind:'fractions',denominators:[12,12],shaded:[0,0],hideValue:true}),
   f('2 thirds covers 8 twelfths.',{kind:'fractions',denominators:[3,12],shaded:[2,8]},'2/3 = 8/12'),
   f('3 quarters covers 9 twelfths.',{kind:'fractions',denominators:[4,12],shaded:[3,9]},'3/4 = 9/12'),
   f('Now the pieces match. 9 twelfths is more than 8 twelfths, so 3 quarters is bigger.',{kind:'fractions',denominators:[12,12],shaded:[8,9]},'8/12 < 9/12')]},
  together:{problem:'Which is bigger, 5 sixths or 3 quarters?',steps:[
   {text:'The bottom numbers differ, so we pick a size both can use: twelfths.',tool:{kind:'fractions',denominators:[6,4],shaded:[5,3]}},
   {text:'Each sixth is 2 twelfths, so 5 sixths is 10 twelfths.',math:'5/6 = 10/12'},
   {text:'Now rename 3 quarters. Each quarter is 3 twelfths.',tool:{kind:'fractions',denominators:[4,12],shaded:[3,0]},ask:{prompt:'3 quarters is how many twelfths?',answer:'9',hint:'3 quarters, with 3 twelfths in each.',wrong:{'11':'That adds 8 to the top. Multiply the top by 3, as the bottom was.','3':'The pieces are smaller now, so there are more of them.'}}},
   {text:'Both are in twelfths, so compare the tops.',ask:{prompt:'Which is bigger?',answer:'5/6',choices:['5/6','3/4'],hint:'Compare 10 twelfths with your answer.',wrong:{'3/4':'3 quarters is 9 twelfths. 10 twelfths is more.'}}}]},
  trap:{story:'Aisha says 1 eighth is bigger than 1 fifth, because 8 is more than 5.',tool:{kind:'fractions',denominators:[8,5],shaded:[1,1]},right:'She thought a bigger bottom number means bigger pieces.',wrong:[['She should add the top and bottom.','Adding them does not tell the size of a piece.'],['The two fractions are equal, as both have 1 on top.','The pieces have different sizes, so 1 of each is different.']],clue:'Picture a cake cut for 8 people, then for 5 people.',fix:'8 pieces are smaller than 5 pieces of the same whole. 1 fifth is bigger.'},
  explain:{ask:'Tell a friend how to compare 3 fifths and 7 tenths.',say:['I change 3 fifths into tenths and get 6 tenths.','Now the pieces match.','7 tenths is bigger than 6 tenths.']}},

 'p5f-frac-04':{
  outcome:'change between a mixed number and an improper fraction',
  play:[
   {ask:'Each row is 1 whole in quarters. Shade 7 quarters.',tool:grid(4,2,[]),done:grid(4,2,first(7)),goal:count(7),yes:'7 quarters fill 1 whole, with 3 quarters more. So 7 quarters is the same as 1 whole and 3 quarters.',hint:'Fill one row, then keep counting in the next.'},
   {ask:'Each row is 1 whole in fifths. Shade 2 whole rows. How many fifths is that?',tool:grid(5,3,[]),done:grid(5,3,first(10)),goal:gridGoal(t=>t.on.length===10&&[0,1,2].filter(r=>t.on.filter(i=>Math.floor(i/5)===r).length===5).length===2),yes:'2 wholes are 10 fifths, because each whole has 5.',hint:'Fill 2 rows completely.'},
   {ask:'Which amounts are less than 2 wholes, and which are more?',tool:sort(['Less than 2','More than 2'],['5/3','9/4','7/4','11/5']),done:sort(['Less than 2','More than 2'],['5/3','9/4','7/4','11/5'],[0,1,0,1]),yes:'2 wholes are 6 thirds, 8 quarters or 10 fifths. Compare the top with those.',hint:'For quarters, 2 wholes take 8 pieces.'}],
  warm:{link:'Changing fractions is like counting full boxes and leftovers.',ask:'17 eggs go into boxes of 5. How many eggs are left after filling full boxes?',answer:'2',clue:'How many fives fit into 17?',then:'3 boxes hold 15, so 17 − 15 = 2 are left.'},
  predict:{ask:'How many quarters are there in 2 whole bars?',right:'8',wrong:'2',why:'Each whole is cut into 4 quarters, so 2 wholes give 4 and 4. The 2 counts wholes, not pieces.',look:'One whole has as many pieces as the bottom number. Count full wholes and then the pieces left.',goal:'I can swap mixed and improper fractions.'},
  guide:{title:'Fill the wholes',setup:'Write 11 quarters as a mixed number. Then write 2 and 2 fifths as an improper fraction.',frames:[
   f('Shade 11 quarter pieces. Each bar is a whole with 4 pieces, so 2 bars fill and 3 pieces go into the third.',bars('11 quarters shaded in 3 bars',4,[4,4,3],['4 quarters','4 quarters','3 quarters']),'11 = 4 + 4 + 3'),
   f('So 11 quarters is 2 wholes and 3 quarters.',bars('2 whole bars and 3 quarters',4,[4,4,3],['1','1','3/4']),'11/4 = 2 3/4'),
   f('Now go backwards. Here are 2 wholes and 2 fifths.',bars('2 wholes and 2 fifths',5,[5,5,2],['1','1','2/5'])),
   f('Cut each whole into 5 fifths. 5, 5 and 2 make 12 fifths.',bars('12 fifths shaded',5,[5,5,2],['5 fifths','5 fifths','2 fifths']),'2 × 5 + 2 = 12')]},
  together:{problem:'Write 13 fifths as a mixed number. Then write 3 and 1 half as an improper fraction.',steps:[
   {text:'For 13 fifths, we fill bars of 5 pieces, because 5 fifths make 1 whole.',tool:bars('13 fifths in bars',5,[5,5,3]),math:'13 = 5 + 5 + 3'},
   {text:'Count the full bars and the pieces left.',ask:{prompt:'What is 13 fifths as a mixed number?',answer:'2 3/5',choices:['2 3/5','1 3/5','3 2/5'],hint:'How many bars are completely full?',wrong:{'1 3/5':'That is only 8 fifths. Two bars are full.','3 2/5':'That is 17 fifths. The number of full bars is the whole number.'}}},
   {text:'Now 3 and 1 half. Each whole has 2 halves.',tool:bars('3 wholes and 1 half',2,[2,2,2,1])},
   {text:'Count all the half pieces, in the full bars and the last one.',ask:{prompt:'3 and 1 half is how many halves? Type the fraction.',answer:'7/2',hint:'Count 2 for each whole, then add the extra piece.',wrong:{'4/2':'That adds 3 and 1. Each whole is 2 halves.','6/2':'That is only the 3 wholes. Add the extra half.'}}}]},
  trap:{story:'Ravi writes 2 and 1 third as 3 thirds.',tool:bars('2 wholes and 1 third',3,[3,3,1]),right:'He added 2 and 1 without cutting the wholes into thirds.',wrong:[['The bottom number should be 6.','The pieces are still thirds, so the bottom stays 3.'],['A mixed number cannot become a fraction.','It can. Cut each whole into the same size of pieces.']],clue:'How many thirds are in each whole bar?',fix:'2 wholes are 6 thirds. Add 1 third to get 7 thirds.'},
  explain:{ask:'Tell a friend how to change 9 quarters into a mixed number.',say:['4 quarters make 1 whole.','9 quarters fill 2 wholes and leave 1 quarter.','So it is 2 and 1 quarter.']}},

 'p5f-frac-05':{
  outcome:'add and subtract fractions by first making the pieces the same size',
  play:[
   {ask:'1 eighth is shaded. Add 3 eighths.',tool:cut(8,1,'bar',true),done:cut(8,4,'bar',true),yes:'1 eighth and 3 eighths make 4 eighths. The pieces stay eighths, so only the count grows.',hint:'Shade 3 more pieces.'},
   {ask:'1 half is shaded. Now show 1 half plus 1 quarter.',tool:cut(2,1),done:cut(4,3),yes:'The half became 2 quarters. Then 1 more quarter gives 3 quarters.',hint:'Cut into quarters first. How many quarters is the half?'},
   {ask:'5 sixths is shaded. Take away 1 third.',tool:cut(6,5),done:cut(6,3),goal:cutGoal((p,s)=>s*2===p),yes:'1 third is 2 sixths. 5 sixths take away 2 sixths leaves 3 sixths.',hint:'How many sixths are the same as 1 third?'}],
  warm:{link:'To add fractions, you often rename one first.',ask:'1/3 = □/6. What is the missing number?',answer:'2',clue:'Each third is cut into smaller pieces. Count how many sixths it covers.',then:'Each third holds 2 sixths, so 1/3 = 2/6.'},
  predict:{ask:'Is 1 half plus 1 third equal to 2 fifths?',right:'No',wrong:'Yes',why:'2 fifths is less than 1 half, so it cannot be the total of 1 half and something more.',look:'Rename both fractions with the same bottom number. Then add or take the tops and keep the bottom.',goal:'I can add and subtract fractions.'},
  guide:{title:'Same size first',setup:'What is 2 thirds plus 1 quarter? And what is 5 sixths take away 1 quarter?',frames:[
   f('Thirds and quarters are different sizes. We cannot count them together yet.',{kind:'fractions',denominators:[3,4],shaded:[2,1]}),
   f('Cut both strips into twelfths. 2 thirds is 8 twelfths, and 1 quarter is 3 twelfths.',{kind:'fractions',denominators:[12,12],shaded:[8,3]},'2/3 = 8/12 and 1/4 = 3/12'),
   f('Now count the twelfths together. 8 and 3 make 11 twelfths. The pieces stay twelfths.',{kind:'fractions',denominators:[12],shaded:[11]},'8/12 + 3/12 = 11/12'),
   f('For take away, do the same. 5 sixths is 10 twelfths and 1 quarter is 3 twelfths.',{kind:'fractions',denominators:[12,12],shaded:[10,3]},'5/6 = 10/12'),
   f('Take 3 twelfths from 10 twelfths. 7 twelfths are left.',{kind:'fractions',denominators:[12],shaded:[7]},'10/12 − 3/12 = 7/12')]},
  together:{problem:'What is 1 half plus 2 fifths?',steps:[
   {text:'Halves and fifths differ in size. Tenths work for both, so cut into tenths.',tool:{kind:'fractions',denominators:[2,5],shaded:[1,2]}},
   {text:'1 half covers 5 tenths.',math:'1/2 = 5/10'},
   {text:'Now rename 2 fifths. Each fifth is 2 tenths.',tool:{kind:'fractions',denominators:[5,10],shaded:[2,0]},ask:{prompt:'2 fifths is how many tenths?',answer:'4',hint:'2 fifths, with 2 tenths in each.',wrong:{'2':'The bottom changed, so the top must change too.','7':'That adds 5 to the top. Multiply by 2 instead.'}}},
   {text:'Now all the pieces are tenths. Count them together.',ask:{prompt:'What is 1/2 + 2/5?',answer:'9/10',hint:'Add the tops and keep tenths.',wrong:{'3/7':'Do not add the bottom numbers. The pieces are tenths.','9/20':'The pieces are still tenths when you put them together.'}}}]},
  trap:{story:'Ken writes 1 third plus 1 quarter equals 2 sevenths.',tool:{kind:'fractions',denominators:[3,4],shaded:[1,1]},right:'He added the bottom numbers, which name the size of the pieces.',wrong:[['He should multiply the two fractions.','The question asks to put them together, so we add.'],['He should add only the bottom numbers.','The tops count the pieces. The pieces must first be the same size.']],clue:'Is 2 sevenths bigger or smaller than 1 third?',fix:'1 third is 4 twelfths and 1 quarter is 3 twelfths. Together they make 7 twelfths.'},
  explain:{ask:'Tell a friend how to work out 3 quarters take away 1 eighth.',say:['I cut the quarters into eighths.','3 quarters is 6 eighths.','6 eighths take away 1 eighth leaves 5 eighths.']}},

 'p5f-frac-06':{
  outcome:'add and subtract mixed numbers, breaking a whole into pieces when you need to',
  play:[
   {ask:'Each row is 1 whole. 1 and 3 quarters is shaded. Add 1 and 2 quarters.',tool:grid(4,4,first(7)),done:grid(4,4,first(13)),goal:count(13),yes:'The quarters made a new whole. You have 3 wholes and 1 quarter.',hint:'Add 4 squares for the whole, then 2 more.'},
   {ask:'Each row is 1 whole. 2 and 1 quarter is shaded. Take away 3 quarters.',tool:grid(4,3,first(9)),done:grid(4,3,first(6)),goal:count(6),yes:'You had to open up a whole. 1 whole and 2 quarters are left.',hint:'Remove 3 shaded squares. One quarter is not enough on its own.'},
   {ask:'Each row is 1 whole in sixths. 1 and 1 half is shaded. Add 2 thirds.',tool:grid(6,3,first(9)),done:grid(6,3,first(13)),goal:count(13),yes:'2 thirds is 4 sixths. The total is 2 wholes and 1 sixth.',hint:'1 third of a row is 2 squares.'}],
  warm:{link:'Mixed numbers can be turned into pieces.',ask:'Write 1 and 2 fifths as an improper fraction.',answer:'7/5',clue:'How many fifths are in the 1 whole? Then count the rest.',then:'5 fifths and 2 fifths make 7/5.'},
  predict:{ask:'You have 2 and 1 quarter cakes. Can you take away 3 quarters?',right:'Yes, by cutting a whole into quarters',wrong:'No, 1 quarter is too little',why:'A whole cake can be cut into 4 quarters. Then there are 5 quarters to take from.',look:'Deal with fractions by making the same size of pieces. If there are too few, break one whole into pieces.',goal:'I can add and subtract mixed numbers.'},
  guide:{title:'Wholes and pieces',setup:'What is 2 and 1 half plus 1 and 2 thirds? What is 3 and 1 quarter take away 1 and 1 half?',frames:[
   f('Add the wholes first: 2 and 1 make 3. Then the pieces: 1 half is 3 sixths and 2 thirds is 4 sixths.',{kind:'fractions',denominators:[6,6],shaded:[3,4]},'1/2 + 2/3 = 3/6 + 4/6'),
   f('7 sixths is more than a whole. It is 1 whole and 1 sixth. So the total is 4 and 1 sixth.',bars('4 full bars and 1 sixth',6,[6,6,6,6,1]),'3 + 7/6 = 4 1/6'),
   f('Now take away. Show 3 and 1 quarter. There is only 1 quarter piece, but we must take away 1 half, which is 2 quarters.',bars('3 wholes and 1 quarter',4,[4,4,4,1]),'1/2 = 2/4'),
   f('Take away the 1 whole first, leaving 2 and 1 quarter. Then break 1 whole into 4 quarters: 1 whole and 5 quarters.',bars('1 whole and 5 quarters',4,[4,4,1],['whole','4 quarters','1 quarter']),'3 1/4 − 1 = 2 1/4'),
   f('Take 2 quarters from the 5 quarters. 1 whole and 3 quarters are left.',bars('1 whole and 3 quarters',4,[4,3]),'3 1/4 − 1 1/2 = 1 3/4')]},
  together:{problem:'What is 3 and 1 fifth take away 1 and 3 fifths?',steps:[
   {text:'Take the 1 whole away first. That leaves 2 and 1 fifth.',tool:bars('2 wholes and 1 fifth',5,[5,5,1]),math:'3 1/5 − 1 = 2 1/5'},
   {text:'We cannot take 3 fifths from 1 fifth, so break 1 whole into 5 fifths.',tool:bars('1 whole and 6 fifths',5,[5,5,1],['whole','broken up','extra']),ask:{prompt:'After breaking a whole, how many fifths can we take from?',answer:'6',hint:'Count the fifths in the broken whole, then the extra one.',wrong:{'5':'Do not forget the fifth that was already there.','11':'Only one whole was broken. The other stays whole.'}}},
   {text:'Now take 3 fifths from those loose fifths. The other whole stays.',ask:{prompt:'What is 3 1/5 − 1 3/5?',answer:'1 3/5',choices:['1 3/5','2 3/5','2 2/5'],hint:'Count the whole that was not broken and the fifths left over.',wrong:{'2 3/5':'One whole was broken into fifths, so it is no longer counted as a whole.','2 2/5':'That takes 1 fifth from 3 fifths. Break a whole instead.'}}}]},
  trap:{story:'Devi works out 4 and 1 third take away 1 and 2 thirds. She writes 3 and 1 third.',tool:bars('4 wholes and 1 third',3,[3,3,3,3,1]),right:'She took the smaller fraction from the bigger one instead of breaking a whole.',wrong:[['She should add the two numbers.','The sign says take away, so subtracting is right.'],['The bottom numbers should also be subtracted.','The pieces are still thirds. The bottom number stays 3.']],clue:'Which fraction is on top, and is it big enough to take from?',fix:'4 and 1 third is 3 wholes and 4 thirds. Take 1 and 2 thirds: 2 and 2 thirds are left.'},
  explain:{ask:'Tell a friend how to add 1 and 3 quarters to 2 and 1 half.',say:['I add the wholes and get 3.','3 quarters and 2 quarters make 5 quarters.','That is 1 whole and 1 quarter, so the total is 4 and 1 quarter.']}},
};
export default lessons;
