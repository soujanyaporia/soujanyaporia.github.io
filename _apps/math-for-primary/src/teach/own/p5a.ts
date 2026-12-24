import type {FigureItem,Fill} from '../../primary/library/figure';
import type {PlayRound,Tool} from '../model';
import {f,draw,list,box,hand,type OwnLessons} from './types';

/** Equal pies in a row, each cut into n slices; the first `on` slices of each are coloured. */
const pies=(label:string,count:number,n:number,on:number)=>draw(label,Array.from({length:count},(_,p):FigureItem[]=>n===1?[{k:'circle',c:[p*2.4,0],r:1,fill:'c'}]:Array.from({length:n},(_,i):FigureItem=>({k:'sector',c:[p*2.4,0],r:1,from:360*i/n,to:360*(i+1)/n,fill:i<on?'a':'c'}))).flat());
/** Rows of equal wholes. Each whole is 12 long, cut into d parts, `on` of them coloured. */
type Whole=[on:number,d:number,fill?:Fill];
const strips=(label:string,rows:Whole[][])=>draw(label,rows.flatMap((row,r)=>row.flatMap(([on,d,fill='a'],w):FigureItem[]=>Array.from({length:d},(_,i):FigureItem=>({k:'poly',p:box(w*14+i*12/d,-r*5,12/d,3),fill:i<on?fill:'paper'})))));
/** A square-cornered sheet cut into cols by rows. Columns left of `c` are chosen; of those, the bottom `r` rows. */
const sheet=(label:string,cols:number,rows:number,c:number,r:number)=>draw(label,Array.from({length:cols*rows},(_,i):FigureItem=>{const x=i%cols,y=Math.floor(i/cols);return {k:'poly',p:box(x*3,y*3,3,3),fill:x<c?(y<r?'a':'b'):'paper'};}));
const groupsOf=(head:string[],row:(string|number)[],caption:string)=>list(head,[row],caption);
const WN=['Millions','Thousands','The rest'];
const PV=['Thousands','Hundreds','Tens','Ones'];
const DP=['Hundreds','Tens','Ones','.','Tenths','Hundredths'];

/* Short forms of the hands-on models used in `play`. */
type Cards=string[];
const sorting=(bins:string[],cards:Cards,at?:number[])=>hand({mode:'sort',bins,cards,at:at??cards.map(()=>null)});
const ordering=(cards:Cards,ends?:[string,string])=>hand({mode:'order',cards,...(ends?{ends}:{})});
const blocks=(places:number[],counts:number[])=>hand({mode:'blocks',places,counts});
const squares=(w:number,h:number,on:number,mirror?:number)=>hand({mode:'grid',w,h,on:Array.from({length:on},(_,i)=>i),...(mirror?{mirror}:{})});
const cut=(shape:'bar'|'circle',parts:number,shaded:number,lockParts?:boolean)=>hand({mode:'cut',shape,parts,shaded,...(lockParts?{lockParts}:{})});
/** Any `count` squares will do, as long as each one passes `ok`. */
const shadedAny=(count:number,ok:(i:number)=>boolean=()=>true)=>(t:Tool)=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===count&&t.on.every(ok);

const sortRound=(ask:string,bins:string[],cards:Cards,at:number[],yes:string,hint:string):PlayRound=>({ask,tool:sorting(bins,cards),done:sorting(bins,cards,at),yes,hint});
const percentRound=(ask:string,whole:number,percent:number,step:number,yes:string,hint:string):PlayRound=>({ask,tool:{kind:'percent',whole,percent:0,step},goal:t=>t.kind==='percent'&&t.percent===percent,yes,hint});

const lessons:OwnLessons={
 'p5s-wn-01':{
  play:[
   {ask:'Build the number 4 million, 25 thousand and 7. Swap the digit cards into order.',tool:ordering(['025','007','4']),done:ordering(['4','025','007']),yes:'You made 4,025,007. Millions come first. The two groups after it each keep 3 digits.',hint:'Biggest units first: millions, then thousands, then the rest.'},
   sortRound('These four numbers use a 2 and a 6. Match each number to its name.',['two million six hundred thousand','two million sixty thousand','two million six thousand','two million six hundred'],['2,006,000','2,600,000','2,000,600','2,060,000'],[2,0,3,1],'The zeros decide the place of the 6. Move the 6 one place and the name changes.','Look at the 3 digits between the two commas. They count the thousands.'),
   sortRound('Read each number aloud. How many thousands does its middle group show?',['5 thousand','50 thousand','500 thousand','0 thousand'],['8,050,300','8,000,530','8,005,300','8,500,300'],[1,3,0,2],'The middle group always has 3 digits: 005 is 5 thousand, 050 is 50 thousand and 000 is none.','Cover everything except the 3 digits between the commas.')],
  outcome:'write any number up to 10 million in numerals and in words, with every zero in place',
  predict:{ask:'In “five million forty thousand and six”, no hundreds are said. What goes in the hundreds place?',right:'A 0 holds the place',wrong:'Nothing, we skip it',why:'The 0 keeps every other digit in its own place. If you skip it, the digits slide and the number becomes much smaller.',look:'Split the number into millions, thousands and the rest. After the millions, each group needs exactly 3 digits.',goal:'write numbers up to 10 million'},
  warm:{link:'You can write numbers in the ten thousands. Millions add one more group.',ask:'Write “sixty thousand four hundred and nine” in numerals.',answer:'60409',clue:'Write how many thousands there are first. Then write exactly 3 digits for the rest.',then:'60 thousands, then 409: 60409.'},
  guide:{title:'Three groups, one number',setup:'Write “five million forty thousand three hundred and six” in numerals.',frames:[
   f('Listen for the words million and thousand. They cut the name into 3 groups: the millions, the thousands and the rest.',groupsOf(WN,['five','forty','three hundred and six'],'The name in three groups')),
   f('Start with the millions. Five million means we write 5 in the millions group.',groupsOf(WN,['5','',''],'5 millions')),
   f('The thousands group always has 3 digits. Forty is only 2 digits, so put a 0 in front: 0, 4, 0.',groupsOf(WN,['5','040',''],'Thousands need three digits')),
   f('The rest also has 3 digits. Three hundred and six is 3, 0, 6. The number is 5,040,306.',groupsOf(WN,['5','040','306'],'5,040,306'),'5,000,000 + 40,000 + 306 = 5,040,306'),
   f('Now go back to words. Read each group, then say its name: 5 million, 40 thousand, then 306.',groupsOf(WN,['five million','forty thousand','three hundred and six'],'5,040,306 read group by group'))]},
  together:{problem:'Write “eight million two hundred and five thousand and nine” in numerals.',tool:groupsOf(WN,['eight','two hundred and five','nine'],'The name in three groups'),steps:[
   {text:'First cut the name at “million” and “thousand”. There are 8 millions, so the number starts with 8. This keeps each part in its own group.',tool:groupsOf(WN,['8','',''],'8 millions')},
   {text:'Look at the thousands group: two hundred and five.',ask:{prompt:'What 3 digits go in the thousands group?',answer:'205',hint:'How many hundreds, tens and ones are in two hundred and five?',wrong:{'250':'That is two hundred and fifty. Here the 5 is in the ones place.','25':'A group needs 3 digits. What holds the tens place?'}}},
   {text:'The thousands group is 205. The last group is only nine, but it still needs 3 digits.',tool:groupsOf(WN,['8','205',''],'8 millions and 205 thousands')},
   {text:'Now put all 3 groups together.',ask:{prompt:'Write the whole number in numerals.',answer:'8205009',hint:'Nine has no hundreds and no tens. Each empty place needs a zero.',wrong:{'82059':'Two zeros are missing. The last group needs 3 digits.','820509':'One zero is missing. The last group needs 3 digits.'}}},
   {text:'It is 8,205,009. The last group is 009: two zeros hold the hundreds and tens places.',tool:groupsOf(WN,['8','205','009'],'8,205,009')},
   {text:'Now try it the other way, with a new number: 2,070,400.',ask:{prompt:'Which words say 2,070,400?',choices:['two million seventy thousand four hundred','two million seven thousand four hundred','two million seventy thousand and four'],answer:'two million seventy thousand four hundred',hint:'Read the millions, then the thousands group, then the rest.',wrong:{'two million seven thousand four hundred':'Look at all 3 digits of the thousands group: 070 is 70, not 7.','two million seventy thousand and four':'The last group is 400. The 4 is in the hundreds place.'}}}]},
  trap:{story:'Ravi writes “three million six thousand and fifty” as 3,6,50. What went wrong?',right:'He did not give the thousands and the rest 3 digits each',wrong:[['He should put the thousands before the millions','Millions are the biggest units, so they come first. Count the digits in each group.'],['He should write every zero at the end','Zeros go where a place is empty, not all at the end. Check each group.']],clue:'Count the digits Ravi wrote after each comma.',fix:'Millions 3, thousands 006, rest 050. The number is 3,006,050.'},
  explain:{ask:'How would you teach a friend to write a number in the millions from its name?',say:['Cut the name at “million” and “thousand” to make 3 groups.','Write the millions first.','The thousands group and the last group must each have 3 digits, so use zeros for empty places.']}},

 'p5s-wn-02':{
  play:[
   {ask:'These blocks show 32. Change them so they show 10 times as much.',tool:blocks([1000,100,10,1],[0,0,3,2]),done:blocks([1000,100,10,1],[0,3,2,0]),yes:'10 times 32 is 320. Each ten became a hundred and each one became a ten.',hint:'What is 10 times as much as 1 one? And 10 times 1 ten?'},
   sortRound('Which of these give the same answer as 20 × 300? Sort them.',['Same as 20 × 300','Different'],['20 × 3 × 100','20 × 3 + 100','20 × 100 × 3','20 × 300 × 100','2 × 3 × 1000'],[0,1,0,1,0],'You can multiply by 300 in two steps: by 3 and by 100, in either order. Adding 100 is not the same.','Work out 20 × 300 first. It is 20 lots of 3 hundreds.'),
   sortRound('Now divide. Put each sum under its answer.',['6','60','600'],['1800 ÷ 30','4200 ÷ 7','1800 ÷ 300','2400 ÷ 40','3600 ÷ 600'],[1,2,0,1,0],'To divide by 300, divide by 3 and then by 100. Both steps make the number smaller.','For 1800 ÷ 30, share by 10 first and then by 3.')],
  outcome:'multiply and divide by numbers like 300 or 4000 in your head, in two easy steps',
  predict:{ask:'To divide by 300, which two easy steps can we use?',right:'Divide by 3, then by 100',wrong:'Divide by 3, then multiply by 100',why:'300 is 3 lots of 100, so sharing by 300 must split the amount by 3 and by 100. Multiplying by 100 would make it bigger.',look:'Split the big number into a single digit and a 10, 100 or 1000. Then do one step at a time.',goal:'multiply and divide by multiples of 10, 100 and 1000'},
  warm:{link:'Numbers like 300 are made from a small number and 100. Start with 100.',ask:'What is 36 × 100?',answer:'3600',clue:'Each digit moves 2 places to a bigger value.',then:'36 hundreds is 3600.'},
  guide:{title:'Split the big number',setup:'4200 erasers are packed with 300 in each box. How many boxes are there?',frames:[
   f('We need 4200 divided by 300. That looks hard, so split 300 into 3 times 100.',list(PV,[['4','2','0','0']],'4200'),'300 = 3 × 100'),
   f('First divide by 100. Every digit moves 2 places to the right, so it is worth less. 4200 becomes 42.',list(PV,[['4','2','0','0'],['','','4','2']],'Each digit moves 2 places right'),'4200 ÷ 100 = 42'),
   f('Then divide by 3. 42 shared into 3 equal parts makes 14 in each. So there are 14 boxes.',{kind:'bar',whole:42,parts:[14,14,14]},'42 ÷ 3 = 14'),
   f('Check by going back. 14 boxes of 300 means 14 times 3, which is 42, then times 100. That makes 4200.',list(PV,[['','','4','2'],['4','2','0','0']],'Each digit moves 2 places left'),'14 × 3 × 100 = 4200')]},
  together:{problem:'A school buys 240 packs of paper. Each pack has 300 sheets. How many sheets is that?',steps:[
   {text:'We need 240 times 300. Split 300 into 3 times 100, because each step is then easy.',math:'300 = 3 × 100'},
   {text:'Multiply by the 3 first.',ask:{prompt:'What is 240 × 3?',answer:'720',hint:'Think of 24 tens, 3 times.',wrong:{'243':'That is adding 3. We need 3 lots of 240.'}}},
   {text:'240 times 3 is 720. Now there is the 100 still to do.',math:'240 × 3 = 720'},
   {text:'Each of the 720 must be taken 100 times.',ask:{prompt:'What is 720 × 100?',answer:'72000',unit:'sheets',hint:'Every digit moves 2 places to the left.',wrong:{'7200':'That is times 10. Times 100 moves the digits 2 places.'}}},
   {text:'The school has 72,000 sheets. The digits 7 and 2 are now worth 100 times as much.',math:'240 × 300 = 72000'}]},
  trap:{story:'Siti works out 6000 ÷ 200. She divides by 2 to get 3000, then multiplies by 100 to get 300,000. What went wrong?',right:'Both steps must divide, because 200 is 2 times 100',wrong:[['She should have subtracted 200','Taking away 200 once does not share 6000 into 200s. Look at her second step.'],['She should divide by 2 only','That shares into groups of 2, not 200. There is a 100 to deal with too.']],clue:'Should the answer to a division like this be bigger or smaller than 6000?',fix:'6000 ÷ 2 = 3000, then 3000 ÷ 100 = 30.'},
  explain:{ask:'Explain to a younger child how to divide by 400 in two steps.',say:['400 is 4 times 100.','So divide by 100 first, then divide by 4.','Both steps divide, so the answer gets smaller.']}},

 'p5s-wn-03':{
  play:[
   {ask:'Shade the squares for 2 + 3 × 4. Here 3 × 4 means 3 full rows of 4.',tool:squares(4,6,0),done:squares(4,6,14),goal:shadedAny(14),yes:'You needed 14 squares: 3 rows of 4, and then only 2 more. The times part is one block.',hint:'Make the 3 rows first. How many loose squares are left to add?'},
   {ask:'Now shade the squares for (2 + 3) × 4. The brackets make one group.',tool:squares(4,6,0),done:squares(4,6,20),goal:shadedAny(20),yes:'This time you needed 20 squares. The brackets made 2 + 3 into 5 rows of 4.',hint:'Work out what is inside the brackets. That is the number of rows.'},
   {ask:'Put the steps for 30 − 4 × (1 + 5) in order.',tool:ordering(['30 − 24 = 6','4 × 6 = 24','1 + 5 = 6'],['first','last']),done:ordering(['1 + 5 = 6','4 × 6 = 24','30 − 24 = 6'],['first','last']),yes:'Brackets first, then times, and take away last.',hint:'Which step uses the numbers inside the brackets?'}],
  outcome:'work out a sum with brackets and several signs in the right order',
  predict:{ask:'There are 5 loose stickers and 3 sheets of 6. Which do we find first for the total?',right:'The stickers on the sheets',wrong:'The 5 and the 3 together',why:'The 3 counts sheets, not stickers. Adding 5 and 3 would mix up stickers with sheets.',look:'Find brackets first. Then do times and divide. Add and subtract come last, from left to right.',goal:'do the steps of a sum in the right order'},
  warm:{link:'A times table gives the total in equal groups. You need that first.',ask:'There are 3 sheets with 6 stickers on each. How many stickers are there?',answer:'18',clue:'Count in sixes, one for each sheet.',then:'3 × 6 = 18.',tool:{kind:'groups',groups:3,size:6}},
  guide:{title:'Groups first, then join',setup:'What is 5 + 3 × 6?',frames:[
   f('Picture 5 loose stickers and 3 sheets with 6 stickers each. The sum is 5 plus 3 times 6.',list(['Loose','Sheet 1','Sheet 2','Sheet 3'],[['5','6','6','6']],'Stickers'),'5 + 3 × 6'),
   f('Times comes before plus. The 3 sheets hold 18 stickers.',{kind:'groups',groups:3,size:6},'3 × 6 = 18'),
   f('Now add the 5 loose stickers. 18 and 5 make 23.',{kind:'bar',whole:23,parts:[5,18],labels:['loose','on sheets']},'5 + 18 = 23'),
   f('Brackets change the order. With brackets round 5 plus 3, add first to get 8. Then 8 rows of 6 make 48.',{kind:'array',rows:8,cols:6},'(5 + 3) × 6 = 48')]},
  together:{problem:'Work out 20 − (2 + 4) + 4 × 2.',steps:[
   {text:'Brackets always come first. Inside them, 2 plus 4 makes 6. Now the sum is 20 take away 6, plus 4 times 2.',math:'20 − 6 + 4 × 2'},
   {text:'No brackets are left. Look for times or divide.',ask:{prompt:'Which part do we work out next?',choices:['20 − 6','6 + 4','4 × 2'],answer:'4 × 2',hint:'Times and divide come before plus and take away.',wrong:{'20 − 6':'It is on the left, but there is still a times to do. Times comes first.','6 + 4':'The 4 belongs to the times sign after it. Do that pair first.'}}},
   {text:'4 times 2 is 8. Now only take away and plus are left, so work from left to right.',math:'20 − 6 + 8'},
   {text:'Start at the left with 20 take away 6, then carry on.',ask:{prompt:'What is the answer?',answer:'22',hint:'Do the take away first, then the plus.',wrong:{'6':'You added 6 and 8 first. Work from left to right.'}}},
   {text:'20 take away 6 is 14, and 14 plus 8 is 22.',math:'14 + 8 = 22'}]},
  trap:{story:'Ali works out 6 + 9 × 3 and gets 45. What went wrong?',right:'He added before he multiplied',wrong:[['He should have multiplied 6 by 3','The times sign sits between 9 and 3, so those two go together.'],['He forgot to put in brackets','We must not add brackets. The sum already has an order to follow.']],clue:'Which two numbers make 45 when Ali multiplies? Where did the first one come from?',fix:'9 × 3 = 27 first. Then 6 + 27 = 33.'},
  explain:{ask:'Teach a friend what to do first in a sum with brackets, times and plus.',say:['Do the brackets first.','Then do times and divide.','Then add and take away from left to right.']}},

 'p5s-frac-01':{
  play:[
   {ask:'1 pancake is shared equally by 4 children. Cut it, then shade one share.',tool:cut('circle',1,0),done:cut('circle',4,1),yes:'1 shared by 4 gives 1 quarter. The number of children told you how many pieces to cut.',hint:'Every child needs a piece of the same size.'},
   {ask:'Now 3 pancakes are shared by 4 children. Each is cut into 4. On this plate, show all that 1 child gets.',tool:cut('circle',4,0,true),done:cut('circle',4,3,true),yes:'1 child takes 1 quarter from each of the 3 pancakes. So 3 shared by 4 is 3 quarters.',hint:'Take 1 piece from the first pancake. Then visit the others.'},
   {ask:'2 pies are shared equally by 5 children. Cut a plate and show 1 child’s share.',tool:cut('circle',1,0),done:cut('circle',5,2),yes:'Each child gets 2 fifths. The pies being shared went on top, and the children went below.',hint:'How many pieces must each pie be cut into? How many pies give a piece?'}],
  outcome:'share some wholes equally and say each share as a fraction',
  predict:{ask:'3 pizzas are shared equally by 5 friends. Can each friend get a whole pizza?',right:'No, each gets less than 1',wrong:'Yes, each gets more than 1',why:'There are fewer pizzas than friends, so there is not one whole for everyone. We must cut the pizzas.',look:'Ask who is sharing. Cut every whole into that many equal pieces.',goal:'see a fraction as a sharing'},
  warm:{link:'Fractions name equal pieces. Sharing makes equal pieces.',ask:'1 pizza is cut into 5 equal slices. What fraction of the pizza is 1 slice?',answer:'1/5',clue:'Count all the equal slices for the bottom number.',then:'1 slice out of 5 equal slices is 1/5.'},
  guide:{title:'Share every pizza',setup:'3 pizzas are shared equally by 5 friends. How much pizza does each friend get?',frames:[
   f('Here are 3 pizzas and 5 friends. There is not a whole pizza for each friend, so we must cut.',pies('3 whole pizzas',3,1,0),'3 ÷ 5'),
   f('Cut every pizza into 5 equal slices, one for each friend. Each slice is 1 fifth of a pizza.',pies('3 pizzas, each cut into 5 equal slices',3,5,0)),
   f('One friend takes 1 slice from each pizza. That is 3 slices.',pies('One slice is coloured in each of the 3 pizzas',3,5,1)),
   f('Put the 3 slices on one plate. Each friend gets 3 fifths of a pizza. So 3 divided by 5 is 3 fifths.',pies('3 of the 5 slices of one pizza',1,5,3),'3 ÷ 5 = 3/5')]},
  together:{problem:'5 waffles are shared equally by 8 children. How much does each child get?',tool:pies('5 waffles, each cut into 8 equal pieces',5,8,0),steps:[
   {text:'8 children share, so cut each waffle into 8 equal pieces. Then every child can take the same from each waffle.',tool:pies('One piece is coloured in each waffle',5,8,1)},
   {text:'One child takes 1 piece from every waffle.',ask:{prompt:'How many pieces does one child get?',answer:'5',hint:'How many waffles are there?',wrong:{'8':'8 is the number of pieces in one waffle. Count one from each waffle.'}}},
   {text:'Each child has 5 pieces. Every piece is 1 eighth of a waffle.',tool:pies('5 of the 8 pieces of one waffle',1,8,5)},
   {text:'Now name the whole share.',ask:{prompt:'What fraction of a waffle does each child get?',answer:'5/8',hint:'The bottom number says how many equal pieces make 1 waffle.',wrong:{'1/8':'That is just 1 piece. The child got a piece from each waffle.','8/5':'The waffles are shared by the children, so the children go at the bottom.'}}},
   {text:'Each child gets 5 eighths of a waffle. Sharing 5 by 8 gives 5 eighths.',math:'5 ÷ 8 = 5/8'}]},
  trap:{story:'Mei shares 3 cakes equally among 10 children. She says each child gets 1/10 of a cake. What went wrong?',tool:pies('3 cakes, each cut into 10 equal pieces, one piece coloured in each',3,10,1),right:'She counted the piece from only 1 cake',wrong:[['She should have cut each cake into 3','10 children share, so each cake needs 10 pieces. Look at all 3 cakes.'],['She should say 10/3 of a cake','That is more than 3 cakes for one child. There are only 3 cakes altogether.']],clue:'Look at the picture. How many cakes does one child take a piece from?',fix:'Each child gets 1 piece from each of the 3 cakes. 3 ÷ 10 = 3/10.'},
  explain:{ask:'Use pizzas to show a friend why 2 shared by 3 is 2 thirds.',say:['Cut each of the 2 pizzas into 3 equal slices.','Each person takes 1 slice from each pizza.','That is 2 slices, and each slice is 1 third.'],tool:pies('2 pizzas, each cut into 3 slices, one slice coloured in each',2,3,1)}},

 'p5s-frac-02':{
  play:[
   {ask:'2 m of tape is cut into 5 equal pieces. This strip is 1 m. Show how long 1 piece is.',tool:cut('bar',1,0),done:cut('bar',5,2),yes:'Each piece is 2 fifths of a metre. 2 ÷ 5 is the same as 2/5.',hint:'Cut each metre into 5 parts. A piece gets 1 part from each of the 2 metres.'},
   sortRound('Is each share less than 1 or more than 1? Sort without working it out.',['Less than 1','More than 1'],['8 ÷ 3','3 ÷ 8','6 ÷ 5','5 ÷ 6','9 ÷ 4'],[1,0,1,0,1],'When the amount shared is bigger than the number of shares, each share is more than 1.','Compare the amount with the number of people sharing it.'),
   sortRound('Put each division under its mixed number.',['2 1/4','3 1/2','3 2/3'],['7 ÷ 2','9 ÷ 4','11 ÷ 3','14 ÷ 4','18 ÷ 8'],[1,0,2,1,0],'Give out the wholes first, then share what is left. 7 halves is 3 and 1 half.','How many whole ones can each share get? What is left over?')],
  outcome:'write any division as a fraction, and as a mixed number when it is more than 1',
  predict:{ask:'7 m of ribbon is cut into 3 equal pieces. Which fraction shows the length of 1 piece in metres?',right:'7/3',wrong:'3/7',why:'The 7 metres are being shared, so 7 goes on top. 3 sevenths is less than 1 metre, but each piece is more than 2 metres.',look:'The amount being shared goes on top. The number of shares goes at the bottom.',goal:'write a division as a fraction'},
  warm:{link:'You know sharing gives fractions. Start with a small share.',ask:'2 bananas are shared equally by 3 children. What fraction of a banana does each child get?',answer:'2/3',clue:'Cut each banana into 3 equal pieces. How many pieces does a child take?',then:'Each child takes 2 thirds, so the share is 2/3.'},
  guide:{title:'Amount on top, shares below',setup:'7 m of ribbon is cut into 3 equal pieces. How long is each piece?',frames:[
   f('We share 7 metres into 3 equal pieces. Write 7 on top and 3 at the bottom: 7 thirds of a metre.',{kind:'bar',whole:7,parts:[null,null,null],labels:['piece','piece','piece']},'7 ÷ 3 = 7/3'),
   f('How long is that? First give each piece 2 whole metres. That uses 6 metres, and 1 metre is left.',{kind:'bar',whole:7,parts:[2,2,2,1],labels:['piece','piece','piece','left']},'7 − 6 = 1'),
   f('Cut the last metre into 3 equal parts. Each piece gets 1 third of a metre more.',strips('1 metre cut into 3 equal parts',[[[1,3]]]),'1 ÷ 3 = 1/3'),
   f('So each piece is 2 and 1 third metres. That is the same amount as 7 thirds.',strips('2 whole metres and 1 third of a metre',[[[3,3],[3,3],[1,3]]]),'7 ÷ 3 = 2 1/3')]},
  together:{problem:'11 litres of juice is poured equally into 4 jugs. How much is in each jug?',steps:[
   {text:'The juice is what we share, so 11 goes on top. There are 4 jugs, so 4 goes at the bottom.',math:'11 ÷ 4 = 11/4'},
   {text:'Now change it to a mixed number. Give every jug as many whole litres as you can.',ask:{prompt:'How many whole litres does each jug get?',answer:'2',unit:'litres',hint:'How many 4s fit into 11?',wrong:{'3':'3 whole litres in 4 jugs needs 12 litres. We have only 11.'}}},
   {text:'2 litres in each jug uses 8 litres. There are 3 litres left to share by 4.',math:'11 − 8 = 3'},
   {text:'Now share the last 3 litres.',ask:{prompt:'What fraction of a litre more does each jug get?',answer:'3/4',hint:'Amount shared on top, number of jugs below.',wrong:{'4/3':'The litres are shared, so they go on top.'}}},
   {text:'Each jug has 2 and 3 quarter litres.',math:'11/4 = 2 3/4',tool:strips('2 whole litres and 3 quarters of a litre',[[[4,4],[4,4],[3,4]]])}]},
  trap:{story:'Kumar writes 4 ÷ 9 as 9/4. What went wrong?',right:'He swapped the amount shared and the number of shares',wrong:[['He should have written a mixed number','A mixed number is for more than 1. Check which number is being shared.'],['He should have multiplied 4 by 9','The sum shares, it does not make equal groups bigger. Look at where 4 went.']],clue:'If 4 things are shared by 9 people, can one person get more than 1?',fix:'4 is shared, so it goes on top: 4 ÷ 9 = 4/9.'},
  explain:{ask:'Explain to a friend how to write 9 divided by 2 as a fraction and as a mixed number.',say:['9 is shared, so it goes on top: 9 halves.','Each share gets 4 wholes, and 1 is left.','Half of that 1 makes the answer 4 and a half.']}},

 'p5s-frac-03':{
  play:[
   {ask:'This strip has 10 equal parts. Shade 1/5 of it.',tool:squares(10,1,0),done:squares(10,1,2),goal:shadedAny(2),yes:'1 fifth is 2 of the 10 parts, so it is 2 tenths. As a decimal that is 0.2.',hint:'Split the 10 parts into 5 equal groups.'},
   {ask:'This square has 100 small squares. Shade 3/20 of it.',tool:squares(10,10,0),done:squares(10,10,15),goal:shadedAny(15),yes:'3 twentieths is 15 small squares out of 100. That is 15 hundredths, or 0.15.',hint:'Split 100 into 20 equal groups. How big is 1 group?'},
   sortRound('Put each fraction under its decimal.',['0.5','0.05','0.25'],['1/20','1/2','25/100','5/100','1/4','5/10'],[1,0,2,1,2,0],'Make tenths or hundredths, then read the place. 5/10 is 0.5 but 5/100 is 0.05.','Change each one into hundredths first.')],
  outcome:'change a fraction into a decimal by making tenths or hundredths',
  predict:{ask:'The strip shows 3 fifths. Is 3 fifths the same as 3.5?',right:'No, it is less than 1',wrong:'Yes, it uses 3 and 5',why:'3 fifths is only part of 1 whole strip. 3.5 is more than 3 wholes, so copying the digits does not work.',look:'Change the fraction so that the bottom number is 10 or 100. Multiply top and bottom by the same number.',goal:'write a fraction as a decimal'},
  warm:{link:'Decimals are tenths and hundredths. Start with an equal fraction.',ask:'1/2 is the same as how many tenths?',answer:'5',clue:'Cut a strip into 10 equal parts and colour half of it.',then:'1/2 = 5/10, so 5 tenths.',tool:{kind:'fractions',denominators:[2,10],shaded:[1,0],hideValue:true}},
  guide:{title:'Turn it into tenths or hundredths',setup:'What is 3/5 as a decimal?',frames:[
   f('Here are 3 fifths of a strip. A decimal counts tenths or hundredths, not fifths.',{kind:'fractions',denominators:[5],shaded:[3]}),
   f('Cut every fifth into 2 equal parts. Now there are 10 parts, and 6 are coloured. 3 fifths is 6 tenths.',{kind:'fractions',denominators:[5,10],shaded:[3,6]},'3/5 = 6/10'),
   f('6 tenths is written with 6 in the tenths place: 0.6.',{kind:'place',digits:[6],wholes:0},'6/10 = 0.6'),
   f('Some fractions need hundredths. For 7 twentieths, multiply top and bottom by 5. We get 35 hundredths, which is 0.35.',{kind:'hundred',shaded:35},'7/20 = 35/100 = 0.35')]},
  together:{problem:'Write 9/25 as a decimal.',steps:[
   {text:'25 does not go into 10, but 4 lots of 25 make 100. So we change to hundredths.',math:'25 × 4 = 100'},
   {text:'Multiply the top by the same number, so the amount does not change.',ask:{prompt:'9/25 is how many hundredths?',answer:'36',hint:'The bottom was multiplied by 4. Do the same to the top.',wrong:{'9':'The bottom changed, so the top must change too.','13':'Multiply the top by 4, do not add 4.'}}},
   {text:'Now we have 36 hundredths.',math:'9/25 = 36/100',tool:{kind:'hundred',shaded:36,hideValue:true}},
   {text:'Write the hundredths as a decimal.',ask:{prompt:'What is 9/25 as a decimal?',answer:'0.36',hint:'36 hundredths is 3 tenths and some hundredths.',wrong:{'3.6':'That is more than 3 wholes. Our amount is less than 1.'}}},
   {text:'The decimal is 0.36: 3 tenths and 6 hundredths.',math:'36/100 = 0.36'}]},
  trap:{story:'Hana writes 7/100 as 0.7. What went wrong?',tool:{kind:'hundred',shaded:7,hideValue:true},right:'0.7 means 7 tenths, not 7 hundredths',wrong:[['She should write 7.100','The decimal point does not split the top and bottom numbers. Think about places.'],['She should write 7.0','That is 7 wholes. The coloured part is much less than 1.']],clue:'Which place is the first digit after the point?',fix:'7 hundredths means 0 tenths and 7 hundredths: 0.07.'},
  explain:{ask:'Explain to a friend how to turn 1/4 into a decimal.',say:['Make the bottom number 100 by multiplying by 25.','Multiply the top by 25 too, to get 25 hundredths.','25 hundredths is 0.25.'],tool:{kind:'hundred',shaded:25}}},

 'p5s-frac-04':{
  play:[
   {ask:'Half of this strip is shaded. Show the same amount using quarters.',tool:cut('bar',2,1),done:cut('bar',4,2),yes:'1 half and 2 quarters are the same length. You can change the pieces without changing the amount.',hint:'Make 4 pieces. Shade until the same length is coloured.'},
   {ask:'Now show 1/2 + 1/3 on one strip. You choose the number of pieces.',tool:cut('bar',2,1),done:cut('bar',6,5),goal:t=>t.kind==='hands'&&t.mode==='cut'&&t.shaded*6===t.parts*5,yes:'With sixths, 1/2 is 3 pieces and 1/3 is 2 pieces. Together they make 5/6.',hint:'Find a number of pieces that can be split into halves and also into thirds.'},
   sortRound('Which of these are the same amount as 3 1/4?',['Same as 3 1/4','Different'],['2 5/4','2 4/4','1 9/4','1 5/4','3 2/8'],[0,1,0,1,0],'You can swap 1 whole for 4 quarters: 3 1/4 is also 2 5/4. This helps when you take away.','Count the quarters beyond the whole number. How many wholes do they make?')],
  outcome:'add and subtract mixed numbers with different bottom numbers, regrouping when you need to',
  predict:{ask:'We add 3 quarters and 1 half. Can we just count the coloured pieces together?',right:'No, the pieces differ in size',wrong:'Yes, a piece is a piece',why:'A half is bigger than a quarter. Pieces must be the same size before counting them tells us an amount.',look:'Make the fraction pieces the same size first. Then work with the wholes and the pieces.',goal:'add and subtract mixed numbers'},
  warm:{link:'Mixed numbers have fraction parts. Start by adding two small ones.',ask:'What is 1/3 + 1/6?',answer:'3/6',clue:'Change the third into sixths first.',then:'1/3 = 2/6, and 2/6 + 1/6 = 3/6.',tool:{kind:'fractions',denominators:[3,6],shaded:[1,1],hideValue:true}},
  guide:{title:'Same size, then add',setup:'What is 1 3/4 + 2 1/2?',frames:[
   f('Here is 1 and 3 quarters on top, and 2 and 1 half below. The quarters and the half are different sizes.',strips('1 and 3 quarters, then 2 and 1 half',[[[4,4],[3,4]],[[2,2,'b'],[2,2,'b'],[1,2,'b']]])),
   f('Cut the half into quarters. 1 half is the same as 2 quarters. Now all the pieces match.',strips('1 and 3 quarters, then 2 and 2 quarters',[[[4,4],[3,4]],[[4,4,'b'],[4,4,'b'],[2,4,'b']]]),'1/2 = 2/4'),
   f('Add the wholes: 1 and 2 make 3. Add the quarters: 3 and 2 make 5 quarters.',strips('3 wholes and 5 quarters',[[[4,4],[4,4],[4,4]],[[3,4],[2,4,'b']]]),'3 + 5/4'),
   f('5 quarters is 1 whole and 1 quarter more. So the total is 4 and 1 quarter.',strips('4 wholes and 1 quarter',[[[4,4],[4,4],[4,4]],[[4,4],[1,4]]]),'3 + 1 1/4 = 4 1/4')]},
  together:{problem:'What is 3 1/3 − 1 3/4?',steps:[
   {text:'Thirds and quarters can both be cut into twelfths. So 3 and 1 third is 3 and 4 twelfths.',math:'1/3 = 4/12'},
   {text:'Change the other fraction into twelfths too.',ask:{prompt:'3/4 is how many twelfths?',answer:'9',hint:'4 times 3 makes 12. Do the same to the top.',wrong:{'3':'The bottom changed, so the top must change too.'}}},
   {text:'We cannot take 9 twelfths from 4 twelfths. Change 1 whole into 12 twelfths. Now we have 2 wholes and 16 twelfths.',math:'3 4/12 = 2 16/12'},
   {text:'Take away 1 whole and 9 twelfths.',ask:{prompt:'What is the answer, as a mixed number?',answer:'1 7/12',hint:'First take the wholes: 2 take away 1. Then take the twelfths.',wrong:{'2 5/12':'You took 4 from 9, and kept 2 wholes. Take 9 from the 16, and 1 from 2.'}}},
   {text:'The answer is 1 and 7 twelfths.',math:'2 16/12 − 1 9/12 = 1 7/12'}]},
  trap:{story:'Wei works out 1 2/5 + 2 1/10 and gets 3 3/15. What went wrong?',right:'He added the bottom numbers instead of making the pieces match',wrong:[['He should not add the whole numbers','The wholes can be added: 1 and 2 make 3. Look at the fractions.'],['He should multiply the two fractions','We are joining amounts, so we add. The pieces need to be one size first.']],clue:'Can a fifth and a tenth be counted together as they are?',fix:'2/5 = 4/10. Then 1 4/10 + 2 1/10 = 3 5/10 = 3 1/2.'},
  explain:{ask:'Teach a friend why we sometimes change 1 whole into pieces when we take away.',say:['Sometimes there are not enough pieces to take from.','We swap 1 whole for pieces of the same size, such as 4 quarters.','The amount stays the same, and now we can take away.']}},

 'p5s-frac-05':{
  play:[
   {ask:'This strip is 1 litre in eighths. Pour in 3 cups. Each cup holds 2/8 litre.',tool:cut('bar',8,0,true),done:cut('bar',8,6,true),yes:'3 lots of 2 eighths make 6 eighths. There are more pieces, but each is still an eighth.',hint:'Shade 2 pieces for one cup, then carry on.'},
   {ask:'Each row is 1 litre in fifths. Shade 4 lots of 2/5 litre.',tool:squares(5,3,0),done:squares(5,3,8),goal:shadedAny(8),yes:'8 fifths are enough to fill 1 whole row, with 3 fifths more. So 2/5 × 4 = 1 3/5.',hint:'Count in twos, once for each lot. Fill one row before the next.'},
   sortRound('Put each sum under its answer.',['1 1/2','2','3'],['1/2 × 4','1/4 × 6','3/4 × 4','3/8 × 4','2/3 × 3'],[1,0,2,0,1],'Multiply the number of pieces, then see how many wholes they make.','Count the pieces first. For 1/4 × 6, there are 6 quarters.')],
  outcome:'multiply a fraction by a whole number and write the answer simply',
  predict:{ask:'4 bottles each hold 2 thirds of a litre. What are we counting?',right:'Thirds of a litre',wrong:'Twelfths of a litre',why:'Taking more bottles gives more pieces of the same size. The pieces do not get smaller, so they stay thirds.',look:'Multiply the number of pieces, the top number. The size of each piece stays the same.',goal:'multiply a fraction by a whole number'},
  warm:{link:'Multiplying is adding equal amounts. It works for fractions too.',ask:'What is 2/7 + 2/7 + 2/7?',answer:'6/7',clue:'Count the sevenths. The pieces stay the same size.',then:'2 + 2 + 2 = 6 sevenths, so 6/7.'},
  guide:{title:'More pieces of the same size',setup:'4 bottles each hold 2/3 litre. How much do they hold altogether?',frames:[
   f('Each strip is 1 litre cut into thirds. Each bottle holds 2 thirds, so we have 4 lots of 2 thirds.',strips('4 litres, each with 2 thirds coloured',[[[2,3],[2,3]],[[2,3],[2,3]]]),'2/3 × 4'),
   f('Count the coloured thirds: 4 times 2 makes 8. The pieces are still thirds, so we have 8 thirds.',strips('8 thirds packed together',[[[3,3],[3,3]],[[2,3]]]),'2/3 × 4 = 8/3'),
   f('3 thirds make 1 litre. So 8 thirds is 2 whole litres and 2 thirds of a litre.',strips('2 whole litres and 2 thirds',[[[3,3],[3,3],[2,3]]]),'8/3 = 2 2/3'),
   f('The same sum can mean 2 thirds of 4 litres. Cut 4 litres into 3 equal parts and take 2 of them.',{kind:'bar',whole:4,parts:[null,null,null],labels:['1 third','1 third','1 third']},'2/3 of 4 = 8/3')]},
  together:{problem:'Find 5/6 × 9.',steps:[
   {text:'5 sixths taken 9 times gives more sixths. So we multiply only the top number.',math:'5/6 × 9'},
   {text:'Count how many sixths there are altogether.',ask:{prompt:'How many sixths is that?',answer:'45',hint:'9 lots of 5 pieces.',wrong:{'14':'That is adding. We need 9 lots of 5.'}}},
   {text:'We have 45 sixths. 6 sixths make 1 whole, and 7 wholes use 42 sixths.',math:'45/6'},
   {text:'Some sixths are left over. Write the answer as a mixed number in its simplest form.',ask:{prompt:'What is 45/6 as a mixed number?',answer:'7 1/2',hint:'Take away 42 sixths, then make the fraction simpler.',wrong:{'45':'45 counts sixths, not wholes. 6 sixths make 1 whole.'}}},
   {text:'45 sixths is 7 and 3 sixths, which is 7 and 1 half.',math:'45/6 = 7 1/2'}]},
  trap:{story:'Priya works out 3/8 × 2 and writes 6/16. What went wrong?',tool:strips('Two strips, each with 3 eighths coloured',[[[3,8],[3,8]]]),right:'She changed the size of the pieces as well as the number',wrong:[['She should have added 2 to the top','Times 2 means two lots of 3 pieces, not 2 more pieces.'],['She should have multiplied only the bottom','That would make the pieces smaller. We have more pieces, not smaller ones.']],clue:'Look at the picture. Are the pieces still eighths?',fix:'2 lots of 3 eighths is 6 eighths: 3/8 × 2 = 6/8 = 3/4.'},
  explain:{ask:'Show a friend why 3 lots of 2 sevenths is 6 sevenths.',say:['Each lot has 2 pieces, and each piece is a seventh.','3 lots make 6 pieces.','The pieces did not change size, so the bottom number stays 7.']}},

 'p5s-frac-06':{
  play:[
   {ask:'The fold line cuts this sheet in half. Shade 1/2 of the left half.',tool:squares(4,2,0,2),done:hand({mode:'grid',w:4,h:2,on:[0,1],mirror:2}),goal:shadedAny(2,i=>i%4<2),yes:'Half of a half is 2 of the 8 squares. That is 1 quarter of the whole sheet.',hint:'How many squares are in the left half? Take half of those.'},
   {ask:'The 3 columns left of the line are 3/5 of the sheet. Shade 1/3 of that part.',tool:squares(5,3,0,3),done:hand({mode:'grid',w:5,h:3,on:[0,1,2],mirror:3}),goal:shadedAny(3,i=>i%5<3),yes:'1/3 of 3/5 is 3 of the 15 squares. So 1/3 × 3/5 = 3/15, which is 1/5.',hint:'The part left of the line has 3 equal rows. How much is 1 row of it?'},
   {ask:'The 2 columns left of the line are 2/3 of the sheet. Shade 3/4 of that part.',tool:squares(3,4,0,2),done:hand({mode:'grid',w:3,h:4,on:[0,1,3,4,6,7],mirror:2}),goal:shadedAny(6,i=>i%3<2),yes:'You shaded 6 of 12 squares. The tops give 3 × 2 = 6 and the bottoms give 4 × 3 = 12.',hint:'Cut the part left of the line into 4 equal rows. Take 3 rows.'}],
  outcome:'find a fraction of a fraction and show it on a rectangle',
  predict:{ask:'We want 2 thirds of 4 fifths of a sheet. Will it be bigger or smaller than 4 fifths?',right:'Smaller, we keep only a part',wrong:'Bigger, because we multiply',why:'2 thirds of something is only part of it. Multiplying by a fraction less than 1 gives a smaller amount.',look:'Multiply the two top numbers, and multiply the two bottom numbers. Then simplify.',goal:'multiply a fraction by a fraction'},
  warm:{link:'“Of” means multiply. Start with a fraction of a whole number.',ask:'What is 3/4 of 8?',answer:'6',clue:'Cut 8 into 4 equal groups. Then take 3 groups.',then:'8 ÷ 4 = 2, and 3 × 2 = 6.',tool:{kind:'groups',groups:4,size:2}},
  guide:{title:'Cut across, then down',setup:'What is 2/3 of 4/5 of a sheet?',frames:[
   f('Start with a whole sheet. Cut it into 5 equal columns and colour 4 of them. That is 4 fifths.',sheet('A sheet in 5 columns with 4 coloured',5,1,4,1),'4/5'),
   f('We want 2 thirds of the coloured part only. Cut the sheet into 3 equal rows. Then take 2 rows of the coloured part, shown green.',sheet('5 columns and 3 rows. The part in 4 columns and 2 rows is green',5,3,4,2)),
   f('The whole sheet now has 3 rows of 5, which is 15 small pieces. So each piece is 1 fifteenth.',sheet('The sheet has 15 equal pieces',5,3,4,2),'3 × 5 = 15'),
   f('Our part has 2 rows of 4, which is 8 pieces. So 2 thirds of 4 fifths is 8 fifteenths.',sheet('8 of the 15 pieces are in the chosen part',5,3,4,2),'2/3 × 4/5 = 8/15')]},
  together:{problem:'A ribbon is 5/3 m long. Jun uses 3/4 of it. How many metres does he use?',steps:[
   {text:'3 quarters of the ribbon means 3 quarters times 5 thirds. Multiplying the bottom numbers gives the size of each small piece.',math:'3/4 × 5/3'},
   {text:'First find the size of the pieces.',ask:{prompt:'What is the new bottom number, 4 × 3?',answer:'12',hint:'Quarters of thirds: how many fit in 1 metre?',wrong:{'7':'Multiply the bottom numbers, do not add them.'}}},
   {text:'Each small piece is 1 twelfth of a metre. Now count them: 3 times 5 makes 15 pieces.',math:'15/12'},
   {text:'Write the length in its simplest form.',ask:{prompt:'What is 15/12 as a mixed number in simplest form?',answer:'1 1/4',hint:'Take out 12 twelfths as 1 whole, then simplify what is left.',wrong:{'1 1/3':'3 twelfths are left over. How many 3s make 12?'}}},
   {text:'Jun uses 1 and 1 quarter metres. That is less than 5 thirds metres, as it should be.',math:'15/12 = 1 1/4'}]},
  trap:{story:'Siti works out 2/5 × 4/5 and writes 8/5. What went wrong?',tool:sheet('5 columns and 5 rows. The part in 4 columns and 2 rows is green',5,5,4,2),right:'She did not multiply the two bottom numbers',wrong:[['She should have added the top numbers','The chosen part is 2 rows of 4 pieces, so the tops are multiplied.'],['She should have made 2 the bottom number','2 counts the rows we choose. Count all the pieces in the sheet.']],clue:'Count all the small pieces in the whole sheet.',fix:'The sheet has 25 pieces and 8 are chosen: 2/5 × 4/5 = 8/25.'},
  explain:{ask:'Use a folded paper to explain 1 half of 1 third to a friend.',say:['Fold the paper into 3 equal parts and colour 1.','Cut that in half and keep 1 half.','The whole paper has 6 pieces like that, so it is 1 sixth.'],tool:sheet('3 columns and 2 rows with 1 green piece',3,2,1,1)}},

 'p5s-frac-07':{
  play:[
   {ask:'Each row is 1 m in quarters. Shade 2 ribbons that are each 1 1/4 m long.',tool:squares(4,4,0),done:squares(4,4,10),goal:shadedAny(10),yes:'2 whole metres and 2 quarters. You took the whole part twice and the quarter twice.',hint:'Shade 1 ribbon: a full row and 1 more square. Then do it again.'},
   {ask:'Each row is 1 litre in thirds. Shade 3 jugs that each hold 1 2/3 litres.',tool:squares(3,6,0),done:squares(3,6,15),goal:shadedAny(15),yes:'The 3 whole litres and 6 thirds make 5 litres, enough for 5 rows. The thirds made 2 more wholes.',hint:'Each jug needs 1 full row and 2 more squares.'},
   sortRound('Put each sum under its answer.',['5','7','9'],['2 1/3 × 3','2 1/2 × 2','1 1/2 × 6','1 1/4 × 4','1 3/4 × 4'],[1,0,2,0,1],'Multiply the wholes and the fraction part, then add them. 2 1/3 × 3 is 6 and 1 more.','Do the whole part first. Then see how many wholes the fraction part makes.')],
  outcome:'multiply a mixed number by a whole number, using both its parts',
  predict:{ask:'3 boards are each 2 and 1 quarter m long. Which parts must we take 3 times?',right:'The 2 and the quarter',wrong:'Only the 2',why:'Every board has its own extra quarter. Leaving it behind loses a piece from 2 of the boards.',look:'Multiply the whole part, then multiply the fraction part. Add the two results.',goal:'multiply mixed numbers by whole numbers'},
  warm:{link:'A mixed number has a fraction part. Multiply that kind of part first.',ask:'What is 1/4 × 3?',answer:'3/4',clue:'Count 3 lots of 1 quarter.',then:'3 lots of 1 quarter is 3/4.'},
  guide:{title:'Every board, both parts',setup:'3 boards are each 2 1/4 m long. How long are they altogether?',frames:[
   f('Here are 3 boards. Each board is 2 whole metres and 1 quarter of a metre.',strips('3 rows, each with 2 wholes and 1 quarter',[[[4,4],[4,4],[1,4,'b']],[[4,4],[4,4],[1,4,'b']],[[4,4],[4,4],[1,4,'b']]]),'2 1/4 × 3'),
   f('First take the whole metres from all 3 boards. 3 lots of 2 make 6 metres.',strips('6 whole metres',[[[4,4],[4,4]],[[4,4],[4,4]],[[4,4],[4,4]]]),'2 × 3 = 6'),
   f('Then take the quarters. 3 lots of 1 quarter make 3 quarters of a metre.',strips('3 quarters of a metre',[[[3,4,'b']]]),'1/4 × 3 = 3/4'),
   f('Join the two results. The boards are 6 and 3 quarter metres altogether.',strips('6 wholes and 3 quarters',[[[4,4],[4,4],[4,4]],[[4,4],[4,4],[4,4]],[[3,4,'b']]]),'6 + 3/4 = 6 3/4')]},
  together:{problem:'Find 3 2/5 × 4.',steps:[
   {text:'Split 3 and 2 fifths into 3 wholes and 2 fifths. Each part must be taken 4 times. The wholes give 12.',math:'3 × 4 = 12'},
   {text:'Now do the fraction part.',ask:{prompt:'What is 2/5 × 4?',answer:'8/5',hint:'4 lots of 2 fifths. The pieces stay fifths.',wrong:{'8/20':'The pieces do not change size, so the bottom number stays 5.'}}},
   {text:'8 fifths is more than 1 whole. 5 fifths make 1 whole, with 3 fifths left.',math:'8/5 = 1 3/5'},
   {text:'Add the 12 wholes to what the fifths made.',ask:{prompt:'What is 12 + 1 3/5?',answer:'13 3/5',hint:'Add the whole numbers, then keep the fraction.',wrong:{'12 3/5':'The 8 fifths had 1 whole inside. Add it on.'}}},
   {text:'So 4 lots of 3 and 2 fifths make 13 and 3 fifths.',math:'3 2/5 × 4 = 13 3/5'}]},
  trap:{story:'Hana works out 4 1/3 × 5 and gets 20 1/3. What went wrong?',right:'She multiplied the whole part but not the fraction part',wrong:[['She should have multiplied the 3 by 5','That would change the size of the pieces. Think about how many thirds there are.'],['She should have added 5 to 4','We need 5 lots of the whole amount, not 5 more.']],clue:'How many thirds are there if each of the 5 groups has 1?',fix:'4 × 5 = 20 and 1/3 × 5 = 5/3 = 1 2/3. So 20 + 1 2/3 = 21 2/3.'},
  explain:{ask:'Explain to a friend how to find 3 lots of 1 and a half.',say:['Take the whole part 3 times: that makes 3.','Take the half 3 times: that makes 1 and a half.','Add them to get 4 and a half.'],tool:strips('3 rows, each with 1 whole and 1 half',[[[2,2],[1,2,'b']],[[2,2],[1,2,'b']],[[2,2],[1,2,'b']]])}},

 'p5s-dec-01':{
  play:[
   {ask:'These blocks show 0.35. Change them so they show 10 times as much.',tool:blocks([10,1,0.1,0.01],[0,0,3,5]),done:blocks([10,1,0.1,0.01],[0,3,5,0]),yes:'10 times 0.35 is 3.5. Tenths became ones and hundredths became tenths.',hint:'What is 10 times as much as 1 tenth?'},
   sortRound('Put each sum under its answer.',['0.6','6','60'],['0.3 × 20','1.2 ÷ 2','0.3 × 200','18 ÷ 30','1800 ÷ 30'],[1,0,2,0,2],'Do it in two steps: the single digit, then the 10 or 100. Each step moves or changes what the digits are worth.','For 0.3 × 200, double 0.3 and then take it 100 times.'),
   {ask:'A 4.8 m rope is cut into 20 equal pieces. Drag the marker to the length of 1 piece.',tool:hand({mode:'slide',min:0,max:0.5,step:0.01,value:0,unit:'m'}),done:hand({mode:'slide',min:0,max:0.5,step:0.01,value:0.24,unit:'m'}),yes:'4.8 ÷ 2 = 2.4, and 2.4 ÷ 10 = 0.24. Each piece is 0.24 m.',hint:'20 is 2 times 10. Share by 2 first.'}],
  outcome:'multiply and divide decimals by numbers like 200 or 30 in two steps',
  predict:{ask:'We multiply 2.35 by 100. What happens to the digit 2?',right:'It is worth 200',wrong:'It stays worth 2',why:'Every digit becomes 100 times as large, so 2 ones become 2 hundreds. Putting zeros after 2.35 would not change its value at all.',look:'Split the number into a single digit and a 10, 100 or 1000. Then move the digits for the second part.',goal:'multiply and divide decimals by multiples of 10, 100 and 1000'},
  warm:{link:'Moving a digit changes what it is worth. Check the places first.',ask:'In 2.35, what is the 5 worth?',answer:'5 hundredths',choices:['5 ones','5 tenths','5 hundredths'],clue:'Count the places after the point.',then:'The 5 is in the second place after the point, so it is 5 hundredths.'},
  guide:{title:'Do the 2, then the 100',setup:'1 bag of flour has a mass of 2.35 kg. What is the mass of 200 bags?',frames:[
   f('We need 2.35 times 200. Split 200 into 2 times 100.',list(DP,[['','','2','.','3','5']],'2.35'),'200 = 2 × 100'),
   f('First multiply by 2. Double 2.35 to get 4.70.',list(DP,[['','','2','.','3','5'],['','','4','.','7','0']],'Double 2.35'),'2.35 × 2 = 4.70'),
   f('Then multiply by 100. Each digit moves 2 places to the left, so it is worth 100 times as much.',list(DP,[['','','4','.','7','0'],['4','7','0','.','0','0']],'Each digit moves 2 places left'),'4.70 × 100 = 470'),
   f('The 200 bags have a mass of 470 kilograms. To divide, move the digits the other way, to the right.',list(DP,[['4','7','0','.','0','0'],['','','4','.','7','0']],'Divide by 100: 2 places right'),'470 ÷ 100 = 4.7')]},
  together:{problem:'84.6 litres of water is shared equally into 30 pails. How much is in each pail?',steps:[
   {text:'30 is 3 times 10, so we can share by 3 and then by 10. Start with the 3, because 84.6 splits nicely.',math:'30 = 3 × 10'},
   {text:'Share by 3 first.',ask:{prompt:'What is 84.6 ÷ 3?',answer:'28.2',hint:'Share 84 and 6 tenths into 3 equal parts.',wrong:{'282':'Keep the tenths after the point. The answer must be less than 84.6.'}}},
   {text:'One third of the water is 28.2 litres. Now share that by 10.',math:'84.6 ÷ 3 = 28.2'},
   {text:'Dividing by 10 makes every digit worth 10 times less.',ask:{prompt:'What is 28.2 ÷ 10?',answer:'2.82',unit:'litres',hint:'Move each digit 1 place to the right.',wrong:{'282':'That is times 10. Dividing makes the number smaller.'}}},
   {text:'Each pail holds 2.82 litres.',math:'28.2 ÷ 10 = 2.82'}]},
  trap:{story:'Ravi works out 4.7 × 100 and writes 4.700. What went wrong?',right:'He added zeros, but the digits never moved',wrong:[['He should have written 47','That is only 10 times as much. We need 100 times.'],['He should have written 0.047','That makes the number smaller. Multiplying by 100 makes it bigger.']],clue:'Is 4.700 any bigger than 4.7?',fix:'Each digit moves 2 places left: 4.7 × 100 = 470.'},
  explain:{ask:'Explain to a friend why adding zeros does not work for decimals.',say:['A zero at the end after the point does not change the value.','To multiply by 100, each digit must move 2 places to the left.','So 1.5 times 100 is 150.']}},

 'p5s-dec-02':{
  play:[
   {ask:'A bottle holds 1.5 litres. Drag the marker to the same amount in ml.',tool:hand({mode:'slide',min:0,max:3000,step:100,value:0,unit:'ml',ticks:6}),done:hand({mode:'slide',min:0,max:3000,step:100,value:1500,unit:'ml',ticks:6}),yes:'1.5 litres is 1500 ml. Each litre is 1000 ml, and half a litre is 500 ml.',hint:'How many ml make 1 litre? Then add half as much again.'},
   sortRound('Which of these are as heavy as 2.5 kg?',['Same as 2.5 kg','Different'],['2500 g','250 g','2 kg 500 g','2 kg 50 g','2.500 kg'],[0,1,0,1,0],'2.5 kg is 2 kg and 500 g, which is 2500 g. The 5 stands for 5 tenths of a kilogram.','1 tenth of a kilogram is 100 g.'),
   {ask:'Put these lengths in order, shortest first.',tool:ordering(['1.2 m','95 cm','0.8 m','1 m 5 cm','75 cm'],['shortest','longest']),done:ordering(['75 cm','0.8 m','95 cm','1 m 5 cm','1.2 m'],['shortest','longest']),yes:'Once every length is in cm, they are easy to compare: 75, 80, 95, 105 and 120.',hint:'Change every card into the same unit first.'}],
  outcome:'change between km and m, kg and g, and litres and ml using decimals',
  predict:{ask:'1 km is 1000 m. When we write 2.4 km in metres, will the number be bigger or smaller?',right:'Bigger',wrong:'Smaller',why:'Metres are small units, so it takes many more of them to cover the same distance. The distance itself does not change.',look:'Find how many small units make 1 big unit. Multiply to get small units, divide to get big units.',goal:'convert measurements with decimals'},
  warm:{link:'You need to know how many small units make a big one.',ask:'How many grams make 2 kg?',answer:'2000',clue:'1 kg is 1000 g.',then:'2 × 1000 = 2000 g.'},
  guide:{title:'Same length, new unit',setup:'Devi walks 2.4 km. How many metres is that?',frames:[
   f('Devi walks 2.4 kilometres. That is 2 whole kilometres and 4 tenths of a kilometre.',{kind:'bar',whole:2.4,parts:[1,1,0.4],labels:['1 km','1 km','0.4 km']}),
   f('1 kilometre is 1000 metres. So 2 kilometres is 2000 metres.',{kind:'bar',whole:2000,parts:[1000,1000],labels:['1 km','1 km']},'2 × 1000 = 2000 m'),
   f('1 tenth of 1000 metres is 100 metres. So 4 tenths of a kilometre is 400 metres.',{kind:'bar',whole:1000,parts:[400,600],labels:['0.4 km','rest of 1 km']},'0.4 × 1000 = 400 m'),
   f('Altogether Devi walks 2400 metres. To go back to kilometres, divide by 1000.',{kind:'bar',whole:2400,parts:[2000,400],labels:['2 km','0.4 km']},'2.4 × 1000 = 2400 m')]},
  together:{problem:'A tank has 2075 ml of water. How many litres is that?',steps:[
   {text:'Litres are bigger than millilitres, so we will need fewer of them. 1 litre is 1000 millilitres.',math:'1 ℓ = 1000 ml'},
   {text:'Decide how to change the number.',ask:{prompt:'What do we do to 2075?',choices:['multiply by 1000','divide by 1000','divide by 100'],answer:'divide by 1000',hint:'We are putting small units into groups that each make 1 litre.',wrong:{'multiply by 1000':'That gives over 2 million litres. A bigger unit needs fewer of them.','divide by 100':'100 is for cm and m. 1 litre is 1000 ml.'}}},
   {text:'We divide by 1000, so every digit moves 3 places to the right.',math:'2075 ÷ 1000'},
   {text:'Work it out. Watch the zero.',ask:{prompt:'How many litres is 2075 ml?',answer:'2.075',unit:'litres',hint:'2000 ml is 2 litres. The 75 ml left over is 75 thousandths.',wrong:{'2.75':'The 75 ml is 75 thousandths of a litre. A zero holds the tenths place.','20.75':'That divides by only 100.'}}},
   {text:'The tank has 2.075 litres of water.',math:'2075 ÷ 1000 = 2.075'}]},
  trap:{story:'Siti says 3.6 kg is 360 g. What went wrong?',right:'She used 100, but 1 kg is 1000 g',wrong:[['She should have divided by 1000','Grams are small, so there must be more of them, not fewer.'],['She should have written 36 g','36 g is about as heavy as a few coins. It is far too light.']],clue:'How many grams is just 1 kg?',fix:'3.6 × 1000 = 3600 g.'},
  explain:{ask:'Teach a friend when to multiply and when to divide as units change.',say:['Changing to a smaller unit needs more of them, so multiply.','Changing to a bigger unit needs fewer, so divide.','Check how many small units make 1 big one.']}},

 'p5s-pct-01':{
  play:[
   {ask:'This floor has 100 tiles. Shade 12% of it.',tool:squares(10,10,0),done:squares(10,10,12),goal:shadedAny(12),yes:'12% is 12 of the 100 tiles. Per cent counts how many out of 100.',hint:'Per cent means out of 100. One full row is 10 tiles.'},
   {ask:'This floor has only 50 tiles. Shade 10% of it.',tool:squares(10,5,0),done:squares(10,5,5),goal:shadedAny(5),yes:'10% of this floor is 5 tiles, not 10. It means 10 out of every 100, so 5 out of 50.',hint:'Two floors like this make 100 tiles. 10% of both together is 10 tiles.'},
   sortRound('Each card is a grid of 100 squares. Match it to the percentage left white.',['8% white','35% white','65% white','92% white'],['35 shaded','92 shaded','65 shaded','8 shaded'],[2,0,1,3],'Shaded and white always make 100% together.','Take the shaded number away from 100.')],
  outcome:'say what percentage of a whole is shaded or not shaded',
  predict:{ask:'A floor has 100 equal tiles and 7 are blue. What percentage is blue?',right:'7%',wrong:'70%',why:'Per cent means out of 100, so 7 tiles out of 100 is 7 per cent. 70 per cent would be 70 tiles.',look:'Find the whole and see how many out of every 100 you want.',goal:'read a part of a whole as a percentage'},
  warm:{link:'Percent counts out of 100. Start with a fraction out of 100.',ask:'A floor has 100 tiles and 31 are blue. What fraction is blue?',answer:'31/100',clue:'The bottom number is all the tiles.',then:'31 out of 100 tiles is 31/100.',tool:{kind:'hundred',shaded:31,hideValue:true}},
  guide:{title:'Out of every 100',setup:'45 of the 100 tiles on a floor are blue. What percentage is blue, and what percentage is not?',frames:[
   f('This floor is 1 whole with 100 equal tiles. 45 tiles are blue.',{kind:'hundred',shaded:45,hideValue:true}),
   f('Per cent means out of 100. So 45 out of 100 tiles is 45 per cent, written with the percent sign.',{kind:'hundred',shaded:45},'45/100 = 45%'),
   f('The whole floor is 100 per cent. So the part that is not blue is 100 take away 45, which is 55 per cent.',{kind:'bar',whole:100,parts:[45,55],labels:['blue %','not blue %']},'100% − 45% = 55%'),
   f('Take care with small numbers. Just 7 blue tiles is 7 per cent, not 70 per cent.',{kind:'hundred',shaded:7},'7/100 = 7%')]},
  together:{problem:'A hall has 50 seats and 15 are taken. What percentage is taken?',steps:[
   {text:'Only 50 seats, so 15 is not yet out of 100. Picture 2 halls just like this. Together they have 100 seats.',math:'50 × 2 = 100',tool:{kind:'bar',whole:100,parts:[50,50],labels:['hall 1','hall 2']}},
   {text:'Each hall has 15 seats taken.',ask:{prompt:'How many of the 100 seats are taken?',answer:'30',hint:'There are 2 halls, each with 15 taken.',wrong:{'15':'That is only one hall. Count both.'}}},
   {text:'30 out of 100 seats are taken.',math:'15/50 = 30/100'},
   {text:'Now name it as a percentage, and think about the empty seats.',ask:{prompt:'What percentage of the seats is empty?',answer:'70',unit:'%',hint:'The whole is 100 per cent.',wrong:{'30':'That is the part taken. The question asks for the empty part.','35':'35 counts empty seats in one hall of 50, not out of 100.'}}},
   {text:'30 per cent is taken, so 70 per cent is empty.',math:'100% − 30% = 70%'}]},
  trap:{story:'Wei shades 9 of 100 equal squares. He says 90% is shaded. What went wrong?',tool:{kind:'hundred',shaded:9,hideValue:true},right:'He read 9 out of 100 as 9 tenths',wrong:[['He should say 91%','91 is the number of squares left white. The question is about the shaded ones.'],['He should say 0.9%','0.9 per cent is less than 1 square. Count the shaded squares.']],clue:'How many squares would be shaded for 90%?',fix:'9 of 100 squares are shaded, so it is 9%.'},
  explain:{ask:'Explain to a younger child what 25% means, using a grid.',say:['The whole grid has 100 equal squares.','25 per cent means 25 out of those 100 squares.','That is the same as a quarter of the grid.'],tool:{kind:'hundred',shaded:25}}},

 'p5s-pct-02':{
  play:[
   {ask:'This square has 100 small squares. Shade 0.3 of it.',tool:squares(10,10,0),done:squares(10,10,30),goal:shadedAny(30),yes:'0.3 is 30 squares out of 100. So it is also 30/100 and 30%.',hint:'0.3 is 3 tenths. 1 tenth of this square is 1 row.'},
   sortRound('Sort each card: is it 7% or 70%?',['7%','70%'],['0.7','7/100','35/50','0.07','7/10'],[1,0,1,0,1],'Tenths and hundredths are not the same: 0.7 is 70% but 0.07 is 7%.','Change each card into a number out of 100.'),
   {ask:'Put these in order, smallest first.',tool:ordering(['1/2','0.4','3/5','8%','45%'],['smallest','biggest']),done:ordering(['8%','0.4','45%','1/2','3/5'],['smallest','biggest']),yes:'As percentages they are 8, 40, 45, 50 and 60. One name for all makes comparing easy.',hint:'Change every card into a percentage.'}],
  outcome:'write one amount as a fraction, a decimal and a percentage',
  predict:{ask:'The strip shows 3 fifths. Is that 3%?',right:'No, it is much more',wrong:'Yes, it has a 3',why:'3 per cent is only 3 small squares out of 100. 3 fifths is more than half of the whole.',look:'Change the amount to a number out of 100 first. Then write it any way you need.',goal:'move between fractions, decimals and percentages'},
  warm:{link:'You can change a fraction to a decimal. A percentage is the next name.',ask:'Write 3/4 as a decimal.',answer:'0.75',clue:'Change the quarters into hundredths first.',then:'3/4 = 75/100 = 0.75.'},
  guide:{title:'Go through 100',setup:'3/5 of a class walk to school. What percentage is that?',frames:[
   f('3 fifths of the class walk. To get a percentage, we need the amount out of 100.',{kind:'fractions',denominators:[5],shaded:[3]}),
   f('Each fifth is 20 out of 100. So 3 fifths is 60 out of 100.',{kind:'hundred',shaded:60,hideValue:true},'3/5 = 60/100'),
   f('60 hundredths has 3 names: the fraction 3 fifths, the decimal 0.6 and 60 per cent.',{kind:'hundred',shaded:60},'60/100 = 0.6'),
   f('Go the other way with 45 per cent. It is 45 hundredths. Divide top and bottom by 5 to get 9 twentieths.',{kind:'hundred',shaded:45},'45/100 = 9/20')]},
  together:{problem:'A jar is 35% full. Write this as a fraction in simplest form and as a decimal.',tool:{kind:'hundred',shaded:35,hideValue:true},steps:[
   {text:'Per cent means out of 100, so 35 per cent is 35 hundredths. Starting here is always safe.',math:'35% = 35/100'},
   {text:'Now make the fraction simpler.',ask:{prompt:'Write 35/100 in its simplest form.',answer:'7/20',exact:true,hint:'Which number goes into both 35 and 100? Divide both by it.',wrong:{'35/100':'It can be made simpler. Both numbers divide by 5.'}}},
   {text:'35 hundredths is 7 twentieths. The decimal also comes from the hundredths.',math:'35/100 = 7/20'},
   {text:'Write the same amount as a decimal.',ask:{prompt:'What is 35% as a decimal?',answer:'0.35',hint:'35 hundredths is 3 tenths and 5 hundredths.',wrong:{'3.5':'That is more than 3 wholes. The jar is less than half full.','35':'That would be 35 whole jars.'}}},
   {text:'So 35 per cent, 7 twentieths and 0.35 are one amount.',math:'7/20 = 0.35'}]},
  trap:{story:'Ali writes 5% as 0.5. What went wrong?',tool:{kind:'hundred',shaded:5,hideValue:true},right:'0.5 is 5 tenths, but 5% is 5 hundredths',wrong:[['He should write 5.0','5.0 is 5 wholes, much more than the grid.'],['He should write 0.005','That is thousandths. Per cent means out of 100.']],clue:'What percentage of the grid would 0.5 be?',fix:'5% = 5/100 = 0.05.'},
  explain:{ask:'Explain to a friend why 1/4, 0.25 and 25% are the same amount.',say:['1 quarter of 100 squares is 25 squares.','25 out of 100 is 25 per cent.','It is also 25 hundredths, written 0.25.'],tool:{kind:'hundred',shaded:25}}},

 'p5s-pct-03':{
  play:[
   percentRound('The whole bar is 60 stickers. Colour 10% of it.',60,10,10,'10% of 60 is 6. It is 1 of 10 equal parts of the whole.','The bar moves in tenths of the whole.'),
   percentRound('The whole bar is 90 beads. Colour until you have 27 beads.',90,30,10,'27 beads is 30%. 10% is 9 beads, and 3 lots of 9 make 27.','How many beads is one step on the bar?'),
   percentRound('The whole bar is 300 seats. Colour 45 seats.',300,15,5,'45 seats is 15%: that is 10%, which is 30, and 5%, which is 15.','Find 10% of 300 first. What is half of that?')],
  outcome:'find a percentage of any amount by finding 10% or 1% first',
  predict:{ask:'A book has 240 pages. Is 30% of the book the same as 30 pages?',right:'No, it is more pages',wrong:'Yes, 30% is 30 pages',why:'30 per cent means 30 out of every 100 pages. A book with more than 2 hundreds of pages has more than 2 lots of 30.',look:'The whole amount is 100%. Find 10% or 1% of it, then build the percentage you need.',goal:'find a percentage of an amount'},
  warm:{link:'10% is one tenth. Start by finding a tenth.',ask:'70 pencils are packed into 10 equal boxes. How many are in each box?',answer:'7',clue:'Share the pencils into 10 equal groups.',then:'70 ÷ 10 = 7.'},
  guide:{title:'Find 10% first',setup:'A book has 240 pages. Ravi has read 30% of it. How many pages is that?',frames:[
   f('The whole bar is all 240 pages, so it is 100 per cent. It is cut into 10 equal sections.',{kind:'percent',whole:240,percent:0,hideValue:true,step:10}),
   f('One section is 10 per cent. Share 240 pages into 10 equal parts: each has 24 pages.',{kind:'percent',whole:240,percent:10,step:10},'240 ÷ 10 = 24'),
   f('30 per cent is 3 sections. 3 lots of 24 make 72 pages.',{kind:'percent',whole:240,percent:30,step:10},'3 × 24 = 72'),
   f('So Ravi has read 72 pages. The pages left to read are 240 take away 72, which is 168.',{kind:'bar',whole:240,parts:[72,168],labels:['read','not read']},'240 − 72 = 168')]},
  together:{problem:'A club has $80. It spends 15% on balls. How much is that?',steps:[
   {text:'$80 is the whole, so it is 100 per cent. 15 per cent is 10 per cent and then 5 per cent. 10 per cent of $80 is $8.',math:'80 ÷ 10 = 8'},
   {text:'5 per cent is half of 10 per cent.',ask:{prompt:'What is 5% of $80, in dollars?',answer:'4',unit:'dollars',hint:'Halve the amount for 10 per cent.',wrong:{'5':'5 per cent is not $5. It depends on the whole.','16':'5 per cent is half of 10 per cent, not double.'}}},
   {text:'Now we have both parts of the 15 per cent: 10 per cent and 5 per cent.',math:'15% = 10% + 5%'},
   {text:'Join the two parts.',ask:{prompt:'What is 15% of $80, in dollars?',answer:'12',unit:'dollars',hint:'Add the money for 10 per cent and for 5 per cent.',wrong:{'65':'15 per cent is not $15 taken away. Add the two parts.'}}},
   {text:'The club spends $12 on balls.',math:'8 + 4 = 12',tool:{kind:'bar',whole:80,parts:[12,68],labels:['balls','left']}}]},
  trap:{story:'Jun finds 20% of 150 and writes 130. What went wrong?',tool:{kind:'percent',whole:150,percent:20,step:10,hideValue:true},right:'He took 20 away instead of finding 20 out of every 100',wrong:[['He should have written 20','20% is 20 things only when the whole is 100. Here it is 150.'],['He should have added 20 to 150','A part of 150 must be smaller than 150.']],clue:'Look at the coloured part of the bar. Is it most of the bar?',fix:'10% of 150 is 15, so 20% is 2 × 15 = 30.'},
  explain:{ask:'Teach a friend how to find 40% of a number.',say:['Divide the number by 10 to find 10 per cent.','Multiply that by 4 to get 40 per cent.','For 90, 10 per cent is 9, so 40 per cent is 36.'],tool:{kind:'percent',whole:90,percent:40,step:10}}},

 'p5s-pct-04':{
  play:[
   percentRound('A cap costs $60. It has a 10% discount. Colour the money taken off.',60,10,10,'$6 is taken off. The part left, $54, is what you pay.','10% is 1 of 10 equal parts of the price.'),
   percentRound('You keep $200 in a bank for 1 year at 4% interest. Colour the interest.',200,4,2,'The interest is $8. It is extra money, so the bank then holds $208.','1% of $200 is $2.'),
   sortRound('Put each card under the amount it asks for.',['$180','$218','$18'],['$200, 10% off: you pay','$200 and 9% GST: you pay','$200 and 9% GST: the GST','$300, 40% off: you pay','$900 at 2% a year: interest'],[0,1,2,0,2],'A discount is taken off, GST is added on, and interest alone is only the extra.','Find the percentage amount first. Then check what the card asks for.')],
  outcome:'work out a sale price, a price with 9% GST and a year of bank interest',
  predict:{ask:'A bag costs $80 and there is a 25% discount. Which part of the bar do you pay?',right:'The part not coloured',wrong:'The coloured 25%',why:'The coloured part is the money taken off. You pay what is left of the usual price.',look:'Ask what the percentage is of. Then decide: is it taken off, added on, or only the extra that is asked?',goal:'solve discount, GST and interest problems'},
  warm:{link:'Money percentages start the same way: find the part of the amount.',ask:'What is 10% of $300, in dollars?',answer:'30',unit:'dollars',clue:'Share the amount into 10 equal parts.',then:'$300 ÷ 10 = $30.'},
  together:{problem:'A fan costs $300 before GST. GST is 9%. What is the price with GST?',steps:[
   {text:'The 9 per cent is of the $300. 1 per cent of $300 is $3, because $300 is shared into 100 parts.',math:'300 ÷ 100 = 3'},
   {text:'GST is 9 per cent, which is 9 lots of 1 per cent.',ask:{prompt:'How much is the GST, in dollars?',answer:'27',unit:'dollars',hint:'Take 9 lots of the money for 1 per cent.',wrong:{'9':'9 per cent is $9 only when the price is $100.'}}},
   {text:'The GST is $27. It is added on top of the price.',math:'9 × 3 = 27'},
   {text:'Find what you pay.',ask:{prompt:'What is the price with GST, in dollars?',answer:'327',unit:'dollars',hint:'GST makes the price bigger.',wrong:{'273':'GST is added on, not taken off.','27':'That is only the GST. Add it to the price.'}}},
   {text:'You pay $327.',math:'300 + 27 = 327',tool:{kind:'bar',whole:327,parts:[300,27],labels:['price','GST']}}]},
  trap:{story:'A bank pays 3% interest each year on $600. Priya is asked for the interest after 1 year. She writes $618. What went wrong?',tool:{kind:'bar',whole:618,parts:[600,18],labels:['money put in','interest']},right:'She gave all the money in the bank, not just the interest',wrong:[['She should have taken $18 away','Interest is extra money the bank gives, so money is not taken away.'],['The interest should be $3','3% is $3 only for $100. There are 6 hundreds here.']],clue:'Read the last part of the question again. Which amount does it ask for?',fix:'1% of $600 is $6, so the interest is 3 × $6 = $18.'},
  explain:{ask:'Explain to a friend how a discount and GST change a price.',say:['A discount is a percentage of the usual price that you take off.','GST is a percentage of the price that you add on.','Find the percentage amount first, then take away or add.']}},

 'p5s-rate-01':{
  play:[
   {ask:'Share 24 strawberries equally into 4 boxes. How many go in each box?',tool:{kind:'share',total:24,people:4,given:[0,0,0,0],mode:'share'},goal:t=>t.kind==='share'&&t.given.every(v=>v===6),yes:'There are 6 strawberries per box. Per box means in 1 box.',hint:'Give each box the same number until none are left.'},
   sortRound('Find the price of 1 kg for each bag. Then sort them.',['$2 per kg','$3 per kg','$4 per kg'],['$12 for 4 kg','$12 for 6 kg','$20 for 5 kg','$12 for 3 kg','$10 for 5 kg'],[1,0,2,2,0],'The same $12 gives different rates. You need the number of kilograms too.','Share the money equally among the kilograms.'),
   {ask:'Which pen is the best buy? Put the packs in order of price per pen.',tool:ordering(['2 pens for $8','3 pens for $15','5 pens for $10','4 pens for $12'],['cheapest per pen','dearest per pen']),done:ordering(['5 pens for $10','4 pens for $12','2 pens for $8','3 pens for $15'],['cheapest per pen','dearest per pen']),yes:'Per pen they cost $2, $3, $4 and $5. A bigger total price can still be the cheaper pen.',hint:'Work out the price of 1 pen in each pack.'}],
  outcome:'find the amount for 1 and say it with the word “per”',
  predict:{ask:'5 kg of rice cost $15. Does 1 kg cost more or less than $15?',right:'Less, it is one share',wrong:'More, we multiply',why:'1 kg is only one of the 5 equal kilograms, so it costs only a share of the money.',look:'Find what you want the amount for. Share the total equally among that many.',goal:'find an amount per unit'},
  warm:{link:'A rate is an amount for 1. Finding it is sharing.',ask:'20 sweets are shared equally by 5 children. How many does 1 child get?',answer:'4',clue:'Give 1 to each child until none are left.',then:'20 ÷ 5 = 4.',tool:{kind:'share',total:20,people:5,given:[0,0,0,0,0],mode:'share',hideValue:true}},
  guide:{title:'How much for 1?',setup:'5 kg of rice cost $15. What is the price per kg?',frames:[
   f('5 kilograms of rice cost $15. Per kilogram means for 1 kilogram.',{kind:'bar',whole:15,parts:[null,null,null,null,null],labels:['1 kg','1 kg','1 kg','1 kg','1 kg']}),
   f('Each kilogram costs the same. Share $15 into 5 equal parts. Each part is $3.',{kind:'bar',whole:15,parts:[3,3,3,3,3],labels:['1 kg','1 kg','1 kg','1 kg','1 kg']},'15 ÷ 5 = 3'),
   f('So the rice costs $3 per kilogram. With that, we can find other amounts: 2 kilograms cost $6.',{kind:'bar',whole:6,parts:[3,3],labels:['1 kg','1 kg']},'2 × 3 = 6'),
   f('Rates are not only about money. A printer that prints 60 pages in 3 minutes prints 20 pages per minute.',{kind:'bar',whole:60,parts:[20,20,20],labels:['1 min','1 min','1 min']},'60 ÷ 3 = 20')]},
  together:{problem:'A tap fills 36 litres of water in 4 minutes. How many litres per minute is that?',steps:[
   {text:'Per minute means in 1 minute. The tap runs at the same speed, so each of the 4 minutes gets an equal share.',tool:{kind:'bar',whole:36,parts:[null,null,null,null],labels:['1 min','1 min','1 min','1 min']}},
   {text:'Choose how to find one share.',ask:{prompt:'Which sum finds the litres in 1 minute?',choices:['36 ÷ 4','36 × 4','36 − 4'],answer:'36 ÷ 4',hint:'The litres are split over the minutes.',wrong:{'36 × 4':'That is more than the tap gave in all 4 minutes. 1 minute gives less.','36 − 4':'Taking away 4 does not make 4 equal shares.'}}},
   {text:'We share 36 litres over the 4 minutes.',math:'36 ÷ 4'},
   {text:'Work out the rate.',ask:{prompt:'How many litres per minute?',answer:'9',unit:'litres',hint:'Which number times 4 makes 36?',wrong:{'144':'That is much more than the tap gave in all 4 minutes.','32':'Taking away does not make equal shares.'}}},
   {text:'The tap gives 9 litres per minute.',math:'36 ÷ 4 = 9'}]},
  trap:{story:'Kumar is told that 6 pens cost $18. He says the price per pen is $108. What went wrong?',right:'He multiplied, but 1 pen is only one share of the money',wrong:[['He should have taken 6 away from 18','Each pen costs the same, so we need equal shares, not a take away.'],['He should have divided 6 by 18','We share the money among the pens, so the money is divided.']],clue:'Can 1 pen cost more than all 6 pens?',fix:'$18 ÷ 6 = $3 per pen.'},
  explain:{ask:'Explain to a younger child what “$4 per box” means and how to find it.',say:['It means 1 box costs $4.','To find it, share the total money equally among the boxes.','For example, $12 for 3 boxes is $4 per box.']}},
};
export default lessons;
