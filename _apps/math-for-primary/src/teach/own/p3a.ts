import {f,draw,list,box,hand,type OwnLessons} from './types';
import type {FigureItem} from '../../primary/library/figure';
import type {PlayRound,Tool} from '../model';

/** Place-value cards in four columns; `under` writes a digit beneath each column once it is counted. */
const cards=(counts:[number,number,number,number],under:string[]=[]):Tool=>{
 const names=['1000s','100s','10s','1s'],worth=['1000','100','10','1'],fills=['c','a','b','d'] as const;
 const low=-2-Math.max(...counts)*3.4;
 const items:FigureItem[]=counts.flatMap((n,c):FigureItem[]=>[{k:'text',at:[c*10+4,0],t:names[c]},
  ...Array.from({length:n},(_,i):FigureItem[]=>{const y=-4.6-i*3.4;return [{k:'poly',p:box(c*10,y,8,2.8),fill:fills[c]},{k:'text',at:[c*10+4,y+1.4],t:worth[c]}];}).flat(),
  ...(under[c]!==undefined?[{k:'text',at:[c*10+4,low-3],t:under[c],big:true} as FigureItem]:[])]);
 return draw(`Place-value cards: ${counts[0]} thousands, ${counts[1]} hundreds, ${counts[2]} tens and ${counts[3]} ones.`,items);
};
const places=(digits:string[],caption:string)=>list(['Thousands','Hundreds','Tens','Ones'],[digits],caption);
const col=(a:number,b:number,operation:'+'|'-',step:number):Tool=>({kind:'column-algorithm',a,b,operation,step});
const jump=(start:number,jumps:number[],min:number,max:number):Tool=>({kind:'line',min,max,start,jumps,step:5});
const array=(rows:number,cols:number):Tool=>({kind:'array',rows,cols});
const bags=(total:number,size:number,made:number):Tool=>({kind:'share',total,people:made,given:Array(made).fill(size),mode:'group',size});
const plates=(total:number,people:number,each:number):Tool=>({kind:'share',total,people,given:Array(people).fill(each),mode:'share'});
const strips=(denominators:number[],shaded:number[],hideValue?:boolean):Tool=>({kind:'fractions',denominators,shaded,...(hideValue?{hideValue}:{})});
const times=(number:string[],by:string,answer:string[])=>list(['','Thousands','Hundreds','Tens','Ones'],[['number',...number],['times','','','',by],['answer',...answer]],'Multiply one place at a time, starting with the ones');
const money=(rows:(string|number)[][],caption:string)=>list(['','Dollars','Cents'],rows,caption);

const blocks=(places:number[],counts:number[])=>hand({mode:'blocks',places,counts});
const sort=(bins:string[],cards:string[],at:(number|null)[]=cards.map(()=>null))=>hand({mode:'sort',bins,cards,at});
const order=(cards:string[],ends:[string,string])=>hand({mode:'order',cards,ends});
const slide=(min:number,max:number,value:number,step=1,ticks=10)=>hand({mode:'slide',min,max,step,value,ticks});
const cut=(parts:number,shaded:number,lockParts?:boolean)=>hand({mode:'cut',shape:'bar',parts,shaded,...(lockParts?{lockParts}:{})});
const grid=(w:number,h:number,on:number[]=[],fixed?:number[])=>hand({mode:'grid',w,h,on,...(fixed?{fixed}:{})});
const coins=(values:number[],paid:number[]=values.map(()=>0))=>hand({mode:'pay',coins:values,paid});
const upTo=(n:number,from=0)=>Array.from({length:n-from},(_,i)=>i+from);
/** A round that is finished by putting things in bins. */
const sortRound=(ask:string,bins:string[],cards:string[],at:number[],yes:string,hint:string):PlayRound=>({ask,tool:sort(bins,cards),done:sort(bins,cards,at),yes,hint});

const lessons:OwnLessons={
 'p3s-wn-01':{
  play:[
   {ask:'You have 10 hundreds. Swap them for one bigger block.',tool:blocks([1000,100,10,1],[0,10,0,0]),done:blocks([1000,100,10,1],[1,0,0,0]),yes:'10 hundreds make 1 thousand. It is the same amount in one block.',hint:'Look under the hundreds for the swap button.'},
   {ask:'This shows 1,300. Make the same amount with no thousand block.',tool:blocks([1000,100,10,1],[1,3,0,0]),done:blocks([1000,100,10,1],[0,13,0,0]),yes:'13 hundreds are worth the same as 1 thousand and 3 hundreds.',hint:'Break the thousand into 10 hundreds.'},
   {ask:'Build 3,040 with blocks.',tool:blocks([1000,100,10,1],[0,0,0,0]),done:blocks([1000,100,10,1],[3,0,4,0]),yes:'3 thousands and 4 tens. The hundreds and ones are empty, so we write 0 in both places.',hint:'Read the digits from the left: thousands, hundreds, tens, ones.'}],
  outcome:'build a number up to 10 000 from thousands, hundreds, tens and ones, and tell what each digit is worth',
  warm:{link:'Ten of one size make the next size. You have seen this with tens and hundreds.',ask:'How many tens make 1 hundred?',answer:'10',clue:'Count in tens until you reach 100. Keep track of how many tens you say.',then:'10, 20, 30, and so on up to 100. That is 10 tens.'},
  predict:{ask:'There are 2 cards of 1000 and 3 cards of 1. Which group is worth more?',right:'The 2 cards of 1000',wrong:'The 3 cards of 1, as there are more cards',why:'Each card of 1000 is worth much more than a card of 1. Count what the cards are worth, not only how many there are.',look:'Find the place of each digit first. The place tells you what the digit is worth.',goal:'build a number and tell what each digit is worth'},
  guide:{title:'Each place has its own worth',setup:'What number is made of 2 thousands, 4 hundreds and 3 ones?',frames:[
   f('Here are 2 cards of 1000, 4 cards of 100 and 3 cards of 1. There are no tens.',cards([2,4,0,3])),
   f('2 thousands are worth 2000, so write 2 under the thousands. 4 hundreds are worth 400, so write 4.',cards([2,4,0,3],['2','4']),'2000 + 400 = 2400'),
   f('The tens column is empty. We still write 0 there. The 0 holds the place, so the other digits stay where they belong.',cards([2,4,0,3],['2','4','0'])),
   f('There are 3 ones. The number is 2403. If we left out the 0, we would get 243, which is much smaller.',cards([2,4,0,3],['2','4','0','3']),'2000 + 400 + 3 = 2403')]},
  together:{problem:'Build the number with 3 thousands, 5 tens and 2 ones.',tool:cards([3,0,5,2]),steps:[
   {text:'Start with the biggest place, because it comes first in the number. 3 thousands are worth 3000.',math:'3 thousands = 3000',tool:cards([3,0,5,2],['3'])},
   {text:'Look at the hundreds column. It is empty, so we write 0.',tool:cards([3,0,5,2],['3','0'])},
   {text:'Now look at the tens column.',ask:{prompt:'What are the 5 tens worth?',answer:'50',hint:'Count 5 cards of ten.',wrong:{'5':'That is how many cards there are. Each card is worth 10.','500':'That would be 5 hundreds. These cards are tens.'}}},
   {text:'The 5 tens are worth 50. There are also 2 ones. Now put every place in order.',tool:cards([3,0,5,2],['3','0','5']),ask:{prompt:'Write the whole number.',answer:'3052',hint:'Write one digit for each of the four places, even the empty one.',wrong:{'352':'The hundreds place has gone missing. Hold it with a 0.','30052':'Each place takes only one digit.'}}},
   {text:'The number is 3052. It has 3 thousands, 0 hundreds, 5 tens and 2 ones.',math:'3000 + 50 + 2 = 3052'}]},
  trap:{story:'Mei has 4 thousands, 2 tens and 5 ones. She writes 425. What went wrong?',tool:cards([4,0,2,5]),right:'She left out the 0 for the empty hundreds place',wrong:[['She should write the ones first','We write the biggest place first. Look for a place with no cards.'],['She should add 4, 2 and 5','Adding the digits forgets what each place is worth. 4 thousands are not 4.']],clue:'Count the digits she wrote. Then count the places from thousands to ones.',fix:'There are no hundreds, so write 0 there: 4025.'},
  explain:{ask:'Explain to a friend why 2403 needs its 0. Use the cards.',say:['There are no tens cards, so the tens digit is 0.','The 0 keeps the 4 in the hundreds place and the 2 in the thousands place.','Without it we would read 243.'],tool:cards([2,4,0,3],['2','4','0','3'])}},

 'p3s-wn-02':{
  play:[
   {ask:'Build four thousand three hundred and two.',tool:blocks([1000,100,10,1],[0,0,0,0]),done:blocks([1000,100,10,1],[4,3,0,2]),yes:'We write 4,302. We heard no tens and we built no tens, so a 0 goes there.',hint:'Do one part of the name at a time. Did you hear any tens?'},
   {ask:'Put the digits in order to write two thousand and fifty-one.',tool:order(['0','5','2','1'],['thousands','ones']),done:order(['2','0','5','1'],['thousands','ones']),yes:'2,051. The 0 holds the hundreds place, which we did not hear.',hint:'Start with the thousands digit. Then ask how many hundreds you hear.'},
   sortRound('Match each name to its number.',['7,008','7,080','7,800'],['seven thousand and eight','seven thousand and eighty','seven thousand eight hundred','7 thousands, 8 ones','7 thousands, 8 tens'],[0,1,2,0,1],'The same digits 7 and 8 make different numbers. The place of the 8 changes its name.','Is the 8 in the hundreds, the tens or the ones?')],
  outcome:'write a number up to 10 000 in figures when you hear its name, and write its name when you see the figures',
  warm:{link:'You can already write 3-digit numbers. Watch for an empty place.',ask:'Write “four hundred and six” in numerals.',answer:'406',clue:'Write one digit each for hundreds, tens and ones.',then:'4 hundreds, 0 tens and 6 ones make 406.'},
  predict:{ask:'In “five thousand and thirty-eight” we hear no hundreds. What goes in the hundreds place?',right:'A zero',wrong:'Nothing, we skip that place',why:'A number in the thousands needs a digit in all four places. If we skip one, the digits slide and the number changes.',look:'Fill four places: thousands, hundreds, tens, ones. Put 0 in any place you do not hear.',goal:'write and read numbers up to 10 000'},
  guide:{title:'Listen for each place',setup:'How do we write five thousand and thirty-eight in figures?',frames:[
   f('Get four places ready. Listen to the word before “thousand”. It is five, so write 5 in the thousands place.',places(['5','','',''],'five thousand and thirty-eight')),
   f('We did not hear any hundreds. Write 0 in the hundreds place, so that it is not lost.',places(['5','0','',''],'five thousand and thirty-eight')),
   f('Thirty-eight is 3 tens and 8 ones. The number is 5038.',places(['5','0','3','8'],'five thousand and thirty-eight'),'five thousand and thirty-eight = 5038'),
   f('Now go the other way with 6207. Say the thousands, then the hundreds, then the rest: six thousand two hundred and seven. We do not say the 0.',places(['6','2','0','7'],'six thousand two hundred and seven'),'6207 = six thousand two hundred and seven')]},
  together:{problem:'Write “two thousand four hundred and nine” in numerals.',tool:places(['','','',''],'two thousand four hundred and nine'),steps:[
   {text:'Take the name one part at a time. “Two thousand” puts 2 in the thousands place.',tool:places(['2','','',''],'two thousand …')},
   {text:'“Four hundred” puts 4 in the hundreds place.',tool:places(['2','4','',''],'two thousand four hundred …')},
   {text:'The last part is “and nine”.',ask:{prompt:'Which digit goes in the tens place?',answer:'0',hint:'Did you hear any tens?',wrong:{'9':'Nine is 9 ones. It goes in the last place.'}}},
   {text:'We heard no tens, so the tens place holds 0.',tool:places(['2','4','0',''],'two thousand four hundred and nine'),ask:{prompt:'Now write the whole number.',answer:'2409',hint:'Add the digit for the nine ones at the end.',wrong:{'249':'The empty tens place is missing.','24009':'Write one digit per place. Do not write “four hundred” as 400 inside the number.'}}},
   {text:'2409 has 2 thousands, 4 hundreds, 0 tens and 9 ones.',math:'2000 + 400 + 9 = 2409',tool:places(['2','4','0','9'],'two thousand four hundred and nine')}]},
  trap:{story:'Ravi writes “eight thousand and sixty” as 800060. What went wrong?',right:'He wrote 8000 and 60 side by side, not in their places',wrong:[['He forgot to write the word “and”','Numerals never have words in them. Look at how many digits he used.'],['He should write 860','860 is only eight hundred and sixty. The thousands place would be lost.']],clue:'How many digits should a number in the thousands have?',fix:'8 thousands, 0 hundreds, 6 tens and 0 ones make 8060.'},
  explain:{ask:'Explain to a younger child how to write “seven thousand and five” in figures.',say:['Draw four places for thousands, hundreds, tens and ones.','Put 7 in the thousands and 5 in the ones.','Put 0 in the two places we did not hear, to get 7005.'],tool:places(['7','0','0','5'],'seven thousand and five')}},

 'p3s-wn-03':{
  play:[
   {ask:'Put these in order, smallest first.',tool:order(['3,105','987','3,015'],['smallest','greatest']),done:order(['987','3,015','3,105'],['smallest','greatest']),yes:'987 has no thousands, so it is smallest. 3,015 and 3,105 tie on thousands, so the hundreds decide.',hint:'Count the digits first. Then compare from the left.'},
   {ask:'Count on in tens from 3,970. Stop at the first number with 4 thousands.',tool:slide(3960,4060,3970,10),done:slide(3960,4060,4000,10),yes:'3,990 and 10 more is 4,000. Three digits change at once.',hint:'Move one step at a time and watch the first digit.'},
   {ask:'Make a pattern that goes up in 100s.',tool:order(['6,150','5,950','6,250','6,050'],['start','end']),done:order(['5,950','6,050','6,150','6,250'],['start','end']),yes:'Each number is 100 more. From 5,950 to 6,050, the thousands change too.',hint:'Find the smallest number. Then add 100 to it.'}],
  outcome:'put numbers up to 10 000 in order and carry on a number pattern',
  warm:{link:'You have compared 3-digit numbers. The biggest place goes first.',ask:'Which is greater, 590 or 609?',answer:'609',choices:['590','609'],clue:'Look at the hundreds digits first.',then:'609 has 6 hundreds and 590 has 5 hundreds, so 609 is greater.'},
  predict:{ask:'Which is greater, 968 or 4086?',right:'4086, because it has thousands',wrong:'968, because 9 is more than 4',why:'The 9 means only 9 hundreds. The 4 means 4 thousands, which is far more.',look:'Line up the places. Compare from the biggest place, one place at a time.',goal:'order numbers and continue number patterns'},
  guide:{title:'Start at the biggest place',setup:'Put 4608, 968 and 4086 in order. Start with the smallest.',frames:[
   f('Line up the three numbers by place. Ones go under ones.',list(['Thousands','Hundreds','Tens','Ones'],[['4','6','0','8'],['','9','6','8'],['4','0','8','6']],'4608, 968 and 4086')),
   f('Look at the thousands first. 968 has no thousands, so it is the smallest, even though it starts with 9.',list(['Thousands','Hundreds','Tens','Ones'],[['4','6','0','8'],['0','9','6','8'],['4','0','8','6']],'Compare the thousands'),'968 < 4086'),
   f('The other two both have 4 thousands. So move to the hundreds. 0 hundreds is less than 6 hundreds.',list(['Thousands','Hundreds','Tens','Ones'],[['4','6','0','8'],['4','0','8','6']],'Same thousands, so compare hundreds'),'4086 < 4608'),
   f('The order is 968, 4086, 4608. We stopped at the hundreds. The tens could not change the answer.',list(['Order','Number'],[['smallest','968'],['next','4086'],['greatest','4608']],'From smallest to greatest'))]},
  together:{problem:'Continue the pattern: 2716, 3716, 4716, …',tool:list(['1st','2nd','3rd','4th'],[['2716','3716','4716','?']],'What comes next?'),steps:[
   {text:'Compare neighbours place by place to find what changes. From 2716 to 3716, only the thousands digit is different.',tool:list(['Thousands','Hundreds','Tens','Ones'],[['2','7','1','6'],['3','7','1','6']],'2716 and 3716')},
   {text:'Check the next pair, 3716 and 4716. The thousands digit goes up again.',ask:{prompt:'How much is added each time?',answer:'1000',hint:'One more in the thousands place is worth how much?',wrong:{'1':'The digit goes up by 1, but it sits in the thousands place.','100':'Look again at which place changes.'}}},
   {text:'Each number is 1000 more than the one before.',ask:{prompt:'What is the next number?',answer:'5716',hint:'Add to 4716 the same amount as before.',wrong:{'4717':'That adds only 1. The thousands place is the one that changes.','4816':'That adds 100. This pattern grows by thousands.'}}},
   {text:'The next number is 5716. The other places stay the same.',math:'4716 + 1000 = 5716'}]},
  trap:{story:'Siti puts 2090, 890 and 2900 in order, smallest first. She writes 2090, 2900, 890. What went wrong?',right:'She compared first digits that are in different places',wrong:[['She started with the greatest number','Her list does not go from greatest to smallest. Look at what the 8 in 890 means.'],['The zeros mean a number is smaller','A 0 only holds a place. Compare the places from the biggest one.']],clue:'Does 890 have any thousands?',fix:'890 has no thousands, so it is smallest. Then compare hundreds: 890, 2090, 2900.'},
  explain:{ask:'Tell a friend why 968 is smaller than 4086, although 9 is more than 4.',say:['The 9 in 968 stands for 9 hundreds.','The 4 in 4086 stands for 4 thousands.','Thousands are bigger than hundreds, so compare them first.']}},

 'p3s-as-01':{
  play:[
   {ask:'8 ones and 7 ones are here together. Swap to make a ten.',tool:blocks([1000,100,10,1],[0,0,0,15]),done:blocks([1000,100,10,1],[0,0,1,5]),yes:'15 ones are 1 ten and 5 ones. Only the look has changed, not the amount.',hint:'10 ones can be swapped for 1 ten.'},
   {ask:'This is 1,342. Take away 6 ones.',tool:blocks([1000,100,10,1],[1,3,4,2]),done:blocks([1000,100,10,1],[1,3,3,6]),yes:'2 ones were not enough, so a ten was broken into 10 ones. Then you had 12, and 6 are left.',hint:'Break 1 ten into 10 ones first.'},
   {ask:'This is 1,385. Add 267 and swap where you can.',tool:blocks([1000,100,10,1],[1,3,8,5]),done:blocks([1000,100,10,1],[1,6,5,2]),yes:'1,385 and 267 make 1,652. A new ten and a new hundred were made on the way.',hint:'Add 2 hundreds, 6 tens and 7 ones. Then swap any group of 10.'}],
  outcome:'add and subtract 4-digit numbers in columns, regrouping when you need to',
  warm:{link:'You can add 3-digit numbers. Four digits work the same way.',ask:'What is 247 + 135?',answer:'382',clue:'Start with the ones. Regroup if they make ten or more.',then:'7 + 5 = 12, so write 2 and carry 1 ten. The answer is 382.'},
  predict:{ask:'6 ones and 7 ones make 13 ones. Can we write 13 in the ones column?',right:'No, 10 of the ones become 1 ten',wrong:'Yes, write 13 there',why:'Each column holds only one digit. 13 ones are 1 ten and 3 ones, so the ten moves to the tens column.',look:'Start at the ones. When a column is too big or too small, regroup with the next column.',goal:'add and subtract 4-digit numbers'},
  guide:{title:'Ten in one column moves on',setup:'What is 1486 + 2357?',frames:[
   f('Line up the places. Ones go under ones. We start at the ones.',col(1486,2357,'+',0),'1486 + 2357'),
   f('6 and 7 make 13 ones. 10 ones become 1 ten. Write 3 and carry the ten to the tens column.',col(1486,2357,'+',1),'6 + 7 = 13'),
   f('Do not forget the carried ten. 8 tens, 5 tens and 1 more make 14 tens. Write 4 and carry 1 hundred.',col(1486,2357,'+',2),'8 + 5 + 1 = 14'),
   f('Then 4 and 3 and the carried 1 make 8 hundreds. 1 and 2 make 3 thousands. The answer is 3843.',col(1486,2357,'+',5),'1486 + 2357 = 3843'),
   f('To subtract, we regroup the other way. For 3843 take away 2357, 3 ones are not enough. Change 1 ten into 10 ones, giving 13 ones.',col(3843,2357,'-',1),'13 − 7 = 6')]},
  together:{problem:'What is 4263 − 1548?',tool:col(4263,1548,'-',0),steps:[
   {text:'Start at the ones. 3 ones are not enough to take away 8. So change 1 ten into 10 ones. 13 ones take away 8 leaves 5.',math:'13 − 8 = 5',tool:col(4263,1548,'-',2)},
   {text:'Now the tens column. One of the 6 tens has already been changed.',tool:col(4263,1548,'-',2),ask:{prompt:'What is left when we take away the 4 tens?',answer:'1',unit:'tens',hint:'How many tens are on top now?',wrong:{'2':'One of the 6 tens was changed into ones, so only 5 tens are on top.'}}},
   {text:'2 hundreds are not enough to take away 5 hundreds. So change 1 thousand into 10 hundreds.',tool:col(4263,1548,'-',4),ask:{prompt:'What is 12 hundreds take away 5 hundreds?',answer:'7',unit:'hundreds',hint:'Count back 5 from 12.',wrong:{'3':'That is 5 take away 2. We now have 12 hundreds on top.'}}},
   {text:'Finish with the thousands. Remember that one of them was changed.',tool:col(4263,1548,'-',5),ask:{prompt:'What is 4263 − 1548?',answer:'2715',hint:'Take 1 thousand from the thousands that are left, then read all four places.',wrong:{'3715':'One thousand was changed into hundreds, so only 3 thousands are on top.','3325':'Each column must take the bottom digit from the top digit, not the smaller from the bigger.'}}},
   {text:'The answer is 2715. Check by adding back what we took away.',math:'2715 + 1548 = 4263',tool:col(4263,1548,'-',7)}]},
  trap:{story:'Ali works out 2547 + 1386. He writes 3823. What went wrong?',right:'He did not add the carried 1s to the next columns',wrong:[['He started from the ones','Starting from the ones is correct. Check what happened after 7 and 6.'],['He should have subtracted','The sign says add. Look at each column that made ten or more.']],clue:'Work out the ones column. Where does the extra ten go?',fix:'7 + 6 = 13, carry 1. 4 + 8 + 1 = 13, carry 1. 5 + 3 + 1 = 9. The answer is 3933.'},
  explain:{ask:'Explain to a friend what the small carried 1 means in 1486 + 2357.',say:['6 ones and 7 ones make 13 ones.','10 of those ones are the same as 1 ten.','The small 1 is that ten, so we add it with the tens.'],tool:col(1486,2357,'+',1)}},

 'p3s-as-02':{
  play:[
   {ask:'Start at 52. Add 30.',tool:slide(40,100,52,1,6),done:slide(40,100,82,1,6),yes:'52, 62, 72, 82. The tens digit changed. The 2 ones stayed the same.',hint:'30 is 3 jumps of 10.'},
   sortRound('Which sums make a new ten?',['Makes a new ten','No new ten'],['46 + 23','57 + 25','38 + 44','61 + 34'],[1,0,0,1],'When the ones make 10 or more, you get one more ten than the tens alone give.','Add only the ones. Do they reach 10?'),
   {ask:'Work out 83 take away 47. Move to the answer.',tool:slide(30,90,83,1,6),done:slide(30,90,36,1,6),yes:'83 back 40 is 43. Then back 7 is 36.',hint:'Jump back the tens first, then the ones.'}],
  outcome:'add or take away 2-digit numbers in your head by jumping the tens, then the ones',
  warm:{link:'Jumping in tens is easy when the tens are on their own. Try one.',ask:'What is 70 − 30?',answer:'40',clue:'Think of 7 tens and take away 3 tens.',then:'7 tens take away 3 tens leaves 4 tens, which is 40.'},
  predict:{ask:'You start at 46 and want to add 23. What are the two jumps?',right:'20, then 3',wrong:'2, then 3',why:'The 2 in 23 stands for 2 tens, so the first jump is 20. A jump of 2 is far too small.',look:'Keep the first number whole. Jump the tens of the second number, then its ones.',goal:'add and take away 2-digit numbers in my head'},
  together:{problem:'What is 75 − 38? Work it out in your head.',tool:jump(75,[],30,80),steps:[
   {text:'Keep 75 whole, so there is less to remember. Split 38 into 30 and 8, and jump back 30 first.',math:'75 − 30 = 45',tool:jump(75,[-30],30,80)},
   {text:'We are at 45. Now jump back the 8 ones.',tool:jump(75,[-30],30,80),ask:{prompt:'What is 45 − 8?',answer:'37',hint:'Jump back 5 to reach a ten, then jump back the rest.',wrong:{'43':'That took 5 away from 8. We take the 8 away from 45.','53':'That adds 8. We are taking away, so jump back.'}}},
   {text:'So 75 take away 38 is 37.',math:'75 − 38 = 37',tool:jump(75,[-30,-8],30,80)},
   {text:'Check by adding back what we took away.',ask:{prompt:'What is 37 + 38?',answer:'75',hint:'Add 30, then add 8.',wrong:{'65':'Add the 8 ones as well as the 3 tens. They make a new ten.'}}}]},
  trap:{story:'Ben works out 80 − 46 in his head. He says 46. What went wrong?',right:'In the ones, he took 0 from 6 instead of 6 from 0',wrong:[['He should have added','The question is take away, so the answer must be less than 80.'],['He took the tens first','Taking the tens first is a good way. Look at what he did with the ones.']],clue:'Check by adding: does his answer and 46 make 80?',fix:'80 − 40 = 40, then 40 − 6 = 34. Check: 34 + 46 = 80.'},
  explain:{ask:'Tell a friend how to work out 46 + 23 in your head.',say:['Start at 46.','Jump 20 to get 66.','Then jump 3 more to get 69.'],tool:jump(46,[20,3],40,75)}},

 'p3s-md-01':{
  play:[
   {ask:'5 rows of 9 are shaded. Shade to make 6 rows of 9.',tool:grid(9,6,[],upTo(45)),done:grid(9,6,upTo(54,45),upTo(45)),yes:'One more row adds 9. So 6 rows of 9 is 45 and 9, which is 54.',hint:'A row goes across. You need one more.'},
   sortRound('Which ones make 7 rows of 9?',['Makes 63','Does not'],['5 × 9 and 2 × 9','7 × 10 take away 7','7 × 10 take away 10','5 × 9 and 2 more'],[0,0,1,1],'You can join rows you know, or take away from 10 in each row. Both give 63.','7 rows of 10 is 1 too many in every row.'),
   {ask:'8 rows of 10 are shaded. Leave 8 rows of 9 shaded.',tool:grid(10,8,upTo(80)),done:grid(10,8,upTo(80).filter(i=>i%10!==9)),goal:(t)=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===72&&upTo(10).some(c=>upTo(8).every(r=>!t.on.includes(r*10+c))),yes:'You took away one column of 8. So 8 rows of 9 is 80 take away 8, which is 72.',hint:'Every row must lose 1 square. Clear one column, top to bottom.'}],
  outcome:'find any fact in the 6, 7, 8 and 9 times tables by using a fact you already know',
  warm:{link:'Your 5 times table is a great helper in this lesson.',ask:'What is 5 × 9?',answer:'45',clue:'Count in fives, nine times.',then:'5 × 9 = 45.'},
  predict:{ask:'Here are 7 rows of 6. You know 5 rows of 6. What else is needed?',right:'2 more rows of 6',wrong:'2 more counters',why:'Going from 5 rows to 7 rows adds 2 whole rows. Each row has 6 counters, not just 1.',look:'Think of rows. Start from a fact you know, then add or take away whole rows.',goal:'work out the 6, 7, 8 and 9 times tables'},
  together:{problem:'What is 8 × 7? Think of 8 rows of 7.',tool:array(8,7),steps:[
   {text:'Split the 8 rows into 5 rows and 3 rows, because we know the 5 times table. 5 rows of 7 make 35.',math:'5 × 7 = 35',tool:array(5,7)},
   {text:'There are 3 more rows of 7.',tool:array(3,7),ask:{prompt:'What is 3 × 7?',answer:'21',hint:'Count in sevens, three times.',wrong:{'10':'That adds 3 and 7. We want 3 rows of 7.'}}},
   {text:'Now join the two parts of the array.',tool:array(8,7),ask:{prompt:'What is 8 × 7?',answer:'56',hint:'Add the 5 rows and the 3 rows.',wrong:{'38':'That adds only 3 more counters. Add the whole 3 rows.'}}},
   {text:'8 rows of 7 make 56. That also tells us 7 times 8 is 56.',math:'8 × 7 = 35 + 21 = 56'}]},
  trap:{story:'Kumar knows 5 × 8 = 40. For 6 × 8 he says 46. What went wrong?',tool:array(6,8),right:'He added 6, but one more row has 8 counters',wrong:[['He should have started with 6 × 5','That fact does not help more. Look at the size of one new row.'],['5 × 8 is not 40','5 rows of 8 do make 40. Look at what he added next.']],clue:'Look at the picture. How many counters are in the new row?',fix:'6 rows of 8 are 5 rows and 1 more row: 40 + 8 = 48.'},
  explain:{ask:'Explain to a friend how 10 × 6 can help you find 9 × 6.',say:['10 rows of 6 make 60.','9 rows is 1 row fewer.','Take away 6 to get 54.'],tool:array(10,6)}},

 'p3s-md-02':{
  play:[
   {ask:'Put 17 counters into bags of 5. Fill as many bags as you can.',tool:bags(17,5,0),done:bags(17,5,3),goal:(t)=>t.kind==='share'&&t.given.length===3,yes:'3 full bags use 15. The 2 left over cannot fill a bag. They are the remainder.',hint:'Keep making a group of 5 while 5 or more are left.'},
   sortRound('Each number is put into groups of 4. How many are left over?',['0 left','1 left','2 left','3 left'],['12','13','14','15','16','19'],[0,1,2,3,0,3],'What is left goes 0, 1, 2, 3, then back to 0. It is never 4, because 4 make another group.','Find the nearest 4 times table fact that is not too big.'),
   {ask:'38 buns go into boxes of 6. Move to the number left over.',tool:slide(0,10,8),done:slide(0,10,2),yes:'6 boxes use 36 buns, so 2 are left over.',hint:'What is the most sixes you can make without passing 38?'}],
  outcome:'find how many are left over after making equal groups, and check that the remainder is small enough',
  warm:{link:'Making groups uses your times tables.',ask:'What is 6 × 5?',answer:'30',clue:'Count in fives, six times.',then:'6 × 5 = 30.'},
  predict:{ask:'We put 23 counters into bags of 5. If 8 are still outside, can we stop?',right:'No, they can fill another bag',wrong:'Yes, the remainder is 8',why:'8 is enough for one more bag of 5. What is left over must be too few to make a group.',look:'Make as many full groups as you can. What is left must be smaller than one group.',goal:'find the remainder'},
  guide:{title:'Keep grouping until you cannot',setup:'23 buns go into boxes of 5. How many buns are left over?',frames:[
   f('Here are 23 buns, shown as dots. Each box must have exactly 5.',{kind:'share',total:23,people:0,given:[],mode:'group',size:5}),
   f('2 boxes use 10 buns. 13 are still left. That is enough for more boxes, so do not stop.',bags(23,5,2),'23 − 10 = 13'),
   f('4 boxes use 20 buns. Only 3 are left. 3 buns cannot fill a box, so the remainder is 3.',bags(23,5,4),'23 − 20 = 3'),
   f('Check it. 4 boxes of 5 and 3 more buns make 23. The remainder 3 is less than 5.',bags(23,5,4),'4 × 5 + 3 = 23')]},
  together:{problem:'What is the remainder in 47 ÷ 6?',tool:{kind:'share',total:47,people:0,given:[],mode:'group',size:6},steps:[
   {text:'Think of the 6 times table to make many groups at once. 6 groups of 6 use 36.',math:'6 × 6 = 36',tool:bags(47,6,6)},
   {text:'11 are still left, so we can make another group of 6.',tool:bags(47,6,7),ask:{prompt:'How many do 7 groups of 6 use?',answer:'42',hint:'Add one more 6 to the 6 groups.',wrong:{'13':'That adds 7 and 6. We want 7 groups of 6.'}}},
   {text:'7 groups is the most. An 8th group would need more than we have.',tool:bags(47,6,7),ask:{prompt:'What is the remainder?',answer:'5',hint:'Take what the 7 groups use away from 47.',wrong:{'7':'7 is the number of full groups. The remainder is what is outside them.','11':'11 still makes one more group of 6.'}}},
   {text:'The remainder is 5. It is less than 6, so we have made every group we can.',math:'7 × 6 + 5 = 47'}]},
  trap:{story:'Mei says 38 ÷ 4 is 8 remainder 6. What went wrong?',right:'6 left over is enough to make another group of 4',wrong:[['8 groups of 4 is not 32','8 fours are 32. Look at the number that is left over.'],['There can never be a remainder','Some numbers do not group exactly. The question is how big the remainder can be.']],clue:'Compare the remainder with the size of one group.',fix:'Make one more group of 4. 38 ÷ 4 = 9 remainder 2, because 9 × 4 + 2 = 38.'},
  explain:{ask:'Explain to a friend why the remainder is always smaller than the group size.',say:['The remainder is what cannot fill a group.','If it were as big as a group, we could make one more group.','So we keep going until it is smaller.'],tool:bags(23,5,4)}},

 'p3s-md-03':{
  play:[
   {ask:'This is 24. Make 3 lots of 24. Do not swap yet.',tool:blocks([100,10,1],[0,2,4]),done:blocks([100,10,1],[0,6,12]),yes:'Each place is 3 times as much: 6 tens and 12 ones.',hint:'3 lots of 2 tens, and 3 lots of 4 ones.'},
   {ask:'12 ones cannot stay in one place. Swap 10 of them.',tool:blocks([100,10,1],[0,6,12]),done:blocks([100,10,1],[0,7,2]),yes:'The new ten joins the 6 tens. 3 lots of 24 make 72.',hint:'Look under the ones for the swap button.'},
   {ask:'This is 132. Make 4 lots of it, then swap where you can.',tool:blocks([100,10,1],[1,3,2]),done:blocks([100,10,1],[5,2,8]),yes:'4 lots of 132 make 528. The 12 tens became 1 hundred and 2 tens.',hint:'Start with 4 hundreds, 12 tens and 8 ones.'}],
  outcome:'multiply a 3-digit number by a 1-digit number, one place at a time, with regrouping',
  warm:{link:'You will multiply tens in this lesson.',ask:'What is 30 × 4?',answer:'120',clue:'Think of 3 tens, 4 times.',then:'3 tens × 4 = 12 tens, so 30 × 4 = 120.'},
  predict:{ask:'For 306 × 4, the ones give us 2 new tens. When do we add them?',right:'After multiplying the tens by 4',wrong:'Before multiplying the tens by 4',why:'The 2 new tens have already been multiplied. If we add them first, they get multiplied by 4 again.',look:'Multiply each place, starting at the ones. Multiply first, then add what was carried.',goal:'multiply a 3-digit number'},
  guide:{title:'Multiply first, then add the carry',setup:'A school packs 306 books in each of 4 lorries. How many books is that?',frames:[
   f('We have 4 equal loads of 306. We need 4 times 306.',{kind:'bar',whole:null,parts:[306,306,306,306],labels:['lorry 1','lorry 2','lorry 3','lorry 4']},'306 × 4'),
   f('Start with the ones. 6 ones, 4 times, make 24 ones. Write 4 ones and carry 2 tens.',times(['','3','0','6'],'4',['','','carry 2','4']),'6 × 4 = 24'),
   f('Now the tens. 0 tens, 4 times, is still 0. Then add the 2 carried tens. Write 2.',times(['','3','0','6'],'4',['','','2','4']),'0 × 4 + 2 = 2'),
   f('3 hundreds, 4 times, make 12 hundreds. That is 1 thousand and 2 hundreds. There are 1224 books.',times(['','3','0','6'],'4',['1','2','2','4']),'306 × 4 = 1224')]},
  together:{problem:'What is 258 × 3?',tool:times(['','2','5','8'],'3',['','','','']),steps:[
   {text:'Start at the ones, so the carry is ready for the tens. 8 ones, 3 times, make 24. Write 4 and carry 2 tens.',math:'8 × 3 = 24',tool:times(['','2','5','8'],'3',['','','carry 2','4'])},
   {text:'Next, multiply the 5 tens by 3, then add the carried 2.',ask:{prompt:'How many tens is that?',answer:'17',hint:'Multiply first. Add the carry after.',wrong:{'15':'You left out the 2 carried tens.','21':'That added the 2 before multiplying.'}}},
   {text:'17 tens are 1 hundred and 7 tens. Write 7 and carry 1 hundred.',tool:times(['','2','5','8'],'3',['','carry 1','7','4'])},
   {text:'Finish with the hundreds.',ask:{prompt:'What is 258 × 3?',answer:'774',hint:'Multiply the hundreds, add the carry, then read all the places.',wrong:{'674':'The carried hundred is missing.','624':'The carried amounts are missing.'}}},
   {text:'The answer is 774. It is near 250 times 3, which is 750, so it makes sense.',math:'258 × 3 = 774',tool:times(['','2','5','8'],'3',['','7','7','4'])}]},
  trap:{story:'Ravi works out 407 × 6 and writes 2642. What went wrong?',right:'He added the carried 4 to the tens before multiplying',wrong:[['He started with the ones','Starting with the ones is right. Look at what he did with the 0 tens.'],['A 0 cannot be multiplied','It can: 0 tens, 6 times, is 0 tens. Then the carry is added.']],clue:'The ones make 42. What should the tens digit be?',fix:'7 × 6 = 42, carry 4. 0 × 6 + 4 = 4. 4 × 6 = 24. The answer is 2442.'},
  explain:{ask:'Explain to a friend how to work out the tens in 306 × 4.',say:['First multiply 0 tens by 4, which gives 0.','Then add the 2 tens carried from the ones.','So the tens digit is 2.'],tool:times(['','3','0','6'],'4',['1','2','2','4'])}},

 'p3s-md-04':{
  play:[
   {ask:'72 is 7 tens and 2 ones. Share the 7 tens among 3 friends.',tool:plates(7,3,0),done:plates(7,3,2),goal:(t)=>t.kind==='share'&&t.given.every(g=>g===2),yes:'Each friend gets 2 tens. 1 ten is left, and it is too few to share as a ten.',hint:'Give one to everyone, as long as there are enough for all.'},
   {ask:'The last ten is 10 ones. With the 2 ones, share 12 ones.',tool:plates(12,3,0),done:plates(12,3,4),goal:(t)=>t.kind==='share'&&t.given.every(g=>g===4),yes:'4 ones each. With the 2 tens, each friend has 24.',hint:'Keep giving one to everyone until none are left.'},
   sortRound('Which answers need a 0 in the tens place?',['Needs a 0','No 0'],['612 ÷ 6','824 ÷ 4','741 ÷ 3','536 ÷ 2'],[0,0,1,1],'When the tens digit is smaller than the number of groups, and no ten is left from before, each group gets 0 tens.','Share the hundreds. Then see if every group can get a ten.')],
  outcome:'divide a 3-digit number by a 1-digit number, one place at a time, even when a place gives 0',
  warm:{link:'Long division uses your times tables again and again.',ask:'What is 28 ÷ 4?',answer:'7',clue:'How many fours make 28?',then:'4 × 7 = 28, so 28 ÷ 4 = 7.'},
  predict:{ask:'4 friends share 5 hundreds. 1 hundred is left. What do we do with it?',right:'Change it into 10 tens',wrong:'Call it the remainder',why:'A hundred can be broken into 10 tens, and tens can still be shared. We only have a remainder at the very end.',look:'Share the biggest place first. Change what is left into the next place. Write a digit for every place.',goal:'divide a 3-digit number'},
  guide:{title:'Share, change, share again',setup:'4 friends share 532 beads equally. How many does each friend get?',frames:[
   f('Think of 532 beads as 5 hundreds, 3 tens and 2 ones. Share the 5 hundreds first. Each friend gets 1 hundred, and 1 is left.',plates(5,4,1),'5 hundreds ÷ 4'),
   f('Change the leftover hundred into 10 tens. With 3 tens, that is 13 tens. Each friend gets 3 tens, and 1 ten is left.',plates(13,4,3),'13 = 3 × 4 + 1'),
   f('Change that ten into 10 ones. With 2 ones, that is 12 ones. Each friend gets 3.',plates(12,4,3),'12 ÷ 4 = 3'),
   f('Each friend has 1 hundred, 3 tens and 3 ones, which is 133 beads.',list(['Hundreds','Tens','Ones'],[['1','3','3']],'What each friend gets'),'532 ÷ 4 = 133'),
   f('Take care with 416 shared by 4. After the hundreds, only 1 ten is there for 4 friends. Each gets no tens, so write 0. The answer is 104.',plates(1,4,0),'416 ÷ 4 = 104')]},
  together:{problem:'What is 618 ÷ 3?',tool:list(['Hundreds','Tens','Ones'],[['6','1','8']],'3 friends share this equally'),steps:[
   {text:'Share the biggest place first. 3 friends share them. 6 hundreds give each friend 2 hundreds.',math:'6 ÷ 3 = 2',tool:plates(6,3,2)},
   {text:'Next there is just 1 ten to share among 3 friends.',tool:plates(1,3,0),ask:{prompt:'How many tens does each friend get?',answer:'0',hint:'Can every friend get a whole ten?',wrong:{'1':'Only one friend could have it. The shares must be equal.'}}},
   {text:'No friend gets a ten, so we write 0. The ten becomes 10 ones, and with 8 we have 18 ones.',ask:{prompt:'How many ones does each friend get?',answer:'6',hint:'Share the 18 ones among 3 friends.',wrong:{'8':'The leftover ten gives 10 more ones. Share all 18.','18':'18 is all the ones. Share them among the 3 friends.'}}},
   {text:'Now read hundreds, tens and ones in order.',ask:{prompt:'What is 618 ÷ 3?',answer:'206',hint:'Write a digit for every place, the tens too.',wrong:{'26':'The 0 for the tens is missing.'}}},
   {text:'The answer is 206. Check by multiplying.',math:'206 × 3 = 618'}]},
  trap:{story:'Siti works out 735 ÷ 7 and writes 15. What went wrong?',right:'She did not write 0 for the tens place',wrong:[['She should share the ones first','Start with the biggest place, so leftovers can be changed. Look at the tens.'],['The answer should be bigger than 735','Sharing makes each part smaller. Test her answer by multiplying it by 7.']],clue:'Multiply her answer by 7. Do you get 735?',fix:'7 hundreds give 1 each. 3 tens give 0 each. 35 ones give 5 each. The answer is 105.'},
  explain:{ask:'Explain to a friend why 416 shared by 4 is 104, not 14.',say:['Each group gets 1 hundred first.','1 ten cannot be shared among 4, so we write 0 tens.','The 16 ones give 4 each, so the answer is 104.'],tool:list(['Hundreds','Tens','Ones'],[['1','0','4']],'416 shared by 4')}},

 'p3s-frac-01':{
  play:[
   {ask:'1 third is shaded. Cut the bar into 6 pieces and keep the same amount.',tool:cut(3,1),done:cut(6,2),yes:'2 sixths covers the same length as 1 third.',hint:'Each third becomes 2 pieces. So the shaded third becomes 2 pieces.'},
   {ask:'Show 1 third again, with a number of pieces that is not 3 or 6.',tool:cut(6,2),done:cut(9,3),goal:(t)=>t.kind==='hands'&&t.mode==='cut'&&(t.parts===9||t.parts===12)&&t.shaded*3===t.parts,yes:'3 ninths and 4 twelfths are both 1 third. Cut every third the same way and the amount stays.',hint:'Each of the 3 thirds needs the same number of pieces.'},
   {ask:'5 sixths is shaded. Show the same amount in twelfths.',tool:cut(6,5),done:cut(12,10),yes:'5 sixths is 10 twelfths. Both numbers are 2 times as much.',hint:'Each sixth is cut into 2 pieces.'}],
  outcome:'make an equal fraction by cutting every part into the same number of pieces',
  warm:{link:'First read a fraction from a strip.',ask:'A strip has 5 equal parts and 2 are shaded. Which fraction is shaded?',answer:'2/5',choices:['2/5','2/3','5/2'],clue:'The bottom number counts all the equal parts.',then:'2 of the 5 equal parts are shaded, so it is 2/5.'},
  predict:{ask:'We cut every quarter of this strip into 2. What happens to the shaded length?',right:'It stays the same',wrong:'It gets longer, as there are more shaded parts',why:'Cutting makes more pieces, but each piece is smaller. No new colour is added.',look:'See how many pieces each part is cut into. Do the same to the top and the bottom number.',goal:'make equal fractions'},
  guide:{title:'More cuts, same amount',setup:'3 quarters of a ribbon is coloured. How many eighths is that? How many twelfths?',frames:[
   f('The whole ribbon is cut into 4 equal parts. 3 of them are coloured.',strips([4],[3]),'3/4'),
   f('Cut every quarter into 2 pieces. Now there are 8 pieces and 6 are coloured. The coloured length is the same.',strips([4,8],[3,6]),'3/4 = 6/8'),
   f('Each count was multiplied by 2: coloured pieces from 3 to 6, and all pieces from 4 to 8.',strips([4,8],[3,6]),'3 × 2 = 6 and 4 × 2 = 8'),
   f('Cut every quarter into 3 instead. There are 12 pieces and 9 are coloured. So 3 quarters is also 9 twelfths.',strips([4,8,12],[3,6,9]),'3/4 = 9/12')]},
  together:{problem:'Fill in: 2/5 = □/15.',tool:strips([5],[2]),steps:[
   {text:'Start with 2 fifths. Cutting keeps the amount the same, so we find how to turn 5 parts into 15.',tool:strips([5,15],[2,0],true)},
   {text:'Every fifth must be cut into the same number of pieces.',ask:{prompt:'Into how many pieces is each fifth cut?',answer:'3',hint:'5 times what number makes 15?',wrong:{'10':'That is how many more pieces there are altogether. Ask how many pieces one fifth becomes.'}}},
   {text:'Each shaded fifth is also cut into that many pieces. There were 2 shaded fifths.',ask:{prompt:'Fill the top number: how many fifteenths are shaded?',answer:'6',hint:'2 shaded parts, each cut the same way.',wrong:{'12':'That adds 10 to the top because 10 was added to the bottom. Multiply instead.','2':'The shaded pieces are cut too, so there are more of them.'}}},
   {text:'2 fifths is the same amount as 6 fifteenths. Both counts were multiplied by 3.',math:'2/5 = 6/15',tool:strips([5,15],[2,6])}]},
  trap:{story:'Ali says 2/3 = 5/6, because he added 3 to the top and the bottom. What went wrong?',tool:strips([3,6],[2,5]),right:'Adding changes the amount. Both numbers must be multiplied',wrong:[['He should add only to the bottom','Then the shaded amount would get smaller. Think about what cutting does to every piece.'],['Sixths can never equal thirds','They can, when each third is cut into 2 pieces.']],clue:'Compare the two shaded lengths in the picture.',fix:'Cut each third into 2. The top and bottom are both multiplied by 2: 2/3 = 4/6.'},
  explain:{ask:'Explain to a friend why 3/4 and 6/8 are equal.',say:['The strips are the same size.','Each quarter is cut into 2 eighths, so 3 shaded quarters become 6 shaded eighths.','The shaded length does not change.'],tool:strips([4,8],[3,6])}},

 'p3s-frac-02':{
  play:[
   {ask:'6 eighths is shaded. Show the same amount with 4 pieces.',tool:cut(8,6),done:cut(4,3),yes:'2 small pieces join into 1 big piece. 6 eighths is 3 quarters.',hint:'Each new piece is as long as 2 eighths.'},
   {ask:'8 twelfths is shaded. Show it with the fewest pieces you can.',tool:cut(12,8),done:cut(3,2),yes:'2 thirds is the simplest. Sixths also work, but those pieces can still be joined.',hint:'Join the pieces in groups. Can you make the groups bigger?'},
   sortRound('Which fractions can still be joined into bigger pieces?',['Simplest form','Can be joined'],['5/8','6/8','4/9','3/9','7/10'],[0,1,0,1,0],'6/8 and 3/9 have a number that divides both top and bottom. The others have only 1.','Try dividing both numbers by 2, then by 3.')],
  outcome:'write a fraction in its simplest form by joining pieces into equal groups',
  warm:{link:'You can cut pieces to make equal fractions. Now you will join them.',ask:'Fill the top number: 1/3 = □/9.',answer:'3',clue:'Each third is cut into how many ninths?',then:'Each third is cut into 3, so 1/3 = 3/9.'},
  predict:{ask:'12 out of 20 pieces are shaded. How can we use bigger pieces and keep the same amount?',right:'Join the pieces in equal groups',wrong:'Take the same number of pieces off the top and bottom',why:'Joining changes only the size of the pieces. Taking pieces away changes how much is shaded and how big the whole is.',look:'Find a number that divides both the top and the bottom. Keep going until there is none but 1.',goal:'simplify a fraction'},
  guide:{title:'Join pieces until you cannot',setup:'What is 12/20 in its simplest form?',frames:[
   f('12 of the 20 equal pieces are shaded.',strips([20],[12]),'12/20'),
   f('Join the pieces in pairs. There are 10 bigger pieces and 6 are shaded. The shaded length is the same.',strips([20,10],[12,6]),'12/20 = 6/10'),
   f('Do not stop yet. 6 and 10 can both be put into pairs again. Now 3 of 5 pieces are shaded.',strips([10,5],[6,3]),'6/10 = 3/5'),
   f('3 and 5 cannot both be grouped by any number bigger than 1. So 3 fifths is the simplest form.',strips([20,5],[12,3]),'12/20 = 3/5')]},
  together:{problem:'Write 6/15 in simplest form.',tool:strips([15],[6]),steps:[
   {text:'6 of 15 pieces are shaded. We need one group size that fits both 6 and 15, with nothing left over.',tool:strips([15],[6])},
   {text:'Pairs will not work, because 15 has one piece left over.',ask:{prompt:'Which group size fits both 6 and 15?',answer:'3',hint:'Find a number that is in the times table facts for both.',wrong:{'2':'15 cannot be shared into pairs.','6':'15 cannot be shared into sixes.'}}},
   {text:'Join every 3 pieces into 1 bigger piece. The 15 pieces become 5 pieces.',ask:{prompt:'Write 6/15 in simplest form.',answer:'2/5',exact:true,hint:'How many bigger pieces do the 6 shaded pieces make?',wrong:{'6/5':'The shaded pieces are joined too.','3/12':'That takes 3 off the top and bottom. Divide both by 3.'}}},
   {text:'6 fifteenths is 2 fifths. Both numbers were divided by 3.',math:'6/15 = 2/5',tool:strips([15,5],[6,2])}]},
  trap:{story:'Ben writes 8/16 in simplest form. He writes 4/8 and stops. What went wrong?',tool:strips([16,8],[8,4]),right:'4 and 8 can still be divided by the same number',wrong:[['4/8 is not equal to 8/16','Look at the strips: the two lengths are the same. Can he go further?'],['He should halve only the bottom','Both numbers must be divided, or the amount changes.']],clue:'Can the pieces in his answer be joined into equal groups again?',fix:'4 and 8 can both be divided by 4, giving 1/2.'},
  explain:{ask:'Tell a friend how you know when a fraction is in simplest form.',say:['Look for a number bigger than 1 that divides both the top and the bottom.','If there is one, join the pieces in groups of that size.','When there is none, the fraction is in simplest form.'],tool:strips([20,10,5],[12,6,3])}},

 'p3s-frac-03':{
  play:[
   {ask:'Cut the bar into 8 pieces and shade just 1.',tool:cut(2,1),done:cut(8,1),yes:'1 eighth is much shorter than 1 half. More pieces in the same bar means smaller pieces.',hint:'Tap More pieces until there are 8.'},
   {ask:'Shade the fewest twelfths that make more than 3 quarters.',tool:cut(12,0,true),done:cut(12,10,true),yes:'3 quarters is 9 twelfths, so 10 twelfths is the first amount that is more.',hint:'First find how many twelfths make 1 quarter.'},
   {ask:'Put these in order, smallest first.',tool:order(['2/3','5/6','5/12','1/2'],['smallest','greatest']),done:order(['5/12','1/2','2/3','5/6'],['smallest','greatest']),yes:'In twelfths they are 5, 6, 8 and 10. Same size pieces are easy to order.',hint:'Change every fraction into twelfths.'}],
  outcome:'say which of two fractions is greater by cutting them into pieces of the same size',
  warm:{link:'When pieces are the same size, you just count them.',ask:'Which is greater, 5/7 or 2/7?',answer:'5/7',choices:['5/7','2/7'],clue:'Both use sevenths. Count the pieces.',then:'5 sevenths is more pieces than 2 sevenths, so 5/7 is greater.'},
  predict:{ask:'Look at the two strips. Which is greater, 3/4 or 5/8?',right:'3/4, as its shaded part is longer',wrong:'5/8, as 5 and 8 are bigger numbers',why:'Bigger numbers can mean smaller pieces. Compare how much of the whole is shaded.',look:'Make the bottom numbers the same, then compare the top numbers.',goal:'compare fractions with different bottom numbers'},
  guide:{title:'Make the pieces match',setup:'Ali eats 3/4 of a bar. Mei eats 5/8 of the same size bar. Who eats more?',frames:[
   f('Both bars are the same size. Ali has 3 big pieces. Mei has 5 small pieces. We cannot just count them.',strips([4,8],[3,5])),
   f('Cut every quarter into 2. Now Ali has 6 eighths. All the pieces are the same size.',strips([8,8],[6,5]),'3/4 = 6/8'),
   f('Now we can count. 6 eighths is more than 5 eighths, so Ali eats more.',strips([8,8],[6,5]),'6/8 > 5/8'),
   f('A quick case: with the same top number, look at the piece size. 2 thirds is more than 2 sixths, because thirds are bigger.',strips([3,6],[2,2]),'2/3 > 2/6')]},
  together:{problem:'Which is greater, 2/3 or 7/12?',tool:strips([3,12],[2,7]),steps:[
   {text:'Thirds and twelfths are different sizes. Each third can be cut into 4 twelfths, so we change the thirds.',tool:strips([3,12],[2,0],true)},
   {text:'There are 2 shaded thirds, and each is cut into 4.',ask:{prompt:'Fill the top number: how many twelfths is 2/3?',answer:'8',hint:'2 thirds, each with 4 small pieces.',wrong:{'11':'That adds 9 to the top. Multiply the top by the same number as the bottom.','2':'The shaded pieces are cut as well.'}}},
   {text:'Now both fractions are in twelfths.',ask:{prompt:'Which is greater?',answer:'2/3',choices:['2/3','7/12'],hint:'Compare the number of twelfths.',wrong:{'7/12':'7 is bigger than 2, but those pieces are smaller. Compare in twelfths.'}}},
   {text:'2 thirds is 8 twelfths, which is more than 7 twelfths.',math:'8/12 > 7/12',tool:strips([3,12],[2,7])}]},
  trap:{story:'Kumar says 4/9 is greater than 2/3, because 4 is more than 2. What went wrong?',tool:strips([9,3],[4,2]),right:'He compared counts of pieces that are different sizes',wrong:[['He should compare only the bottom numbers','The bottom number alone does not say how many pieces are shaded.'],['Ninths are bigger than thirds','Cutting a whole into more pieces makes each piece smaller.']],clue:'Are a ninth and a third the same size?',fix:'2/3 = 6/9. 6 ninths is more than 4 ninths, so 2/3 is greater.'},
  explain:{ask:'Explain to a friend how you know 3/4 is more than 5/8.',say:['Cut each quarter into 2, so 3 quarters become 6 eighths.','Now both are in eighths.','6 eighths is more than 5 eighths.'],tool:strips([4,8],[3,5])}},

 'p3s-frac-04':{
  play:[
   {ask:'Shade 3 quarters of these 12 squares.',tool:grid(12,1),done:grid(12,1,upTo(9)),goal:(t)=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===9,yes:'3 quarters is 9 twelfths. Each quarter is 3 squares.',hint:'Split the 12 squares into 4 equal groups first.'},
   sortRound('What were the top and bottom multiplied by?',['By 2','By 3','By 4'],['3/4 = 6/8','1/3 = 3/9','2/5 = 8/20','5/6 = 15/18','1/2 = 4/8'],[0,1,2,1,2],'The top and the bottom are always multiplied by the same number.','Compare the two bottom numbers. How many times as big?'),
   {ask:'3/7 = □/21. Move to the missing number.',tool:slide(0,20,0),done:slide(0,20,9),yes:'7 times 3 is 21, so the top is 3 times 3, which is 9.',hint:'Find what 7 was multiplied by to make 21.'}],
  outcome:'find the missing top or bottom number in two equal fractions',
  warm:{link:'To find a missing number, first find what to multiply by.',ask:'4 times what number makes 20?',answer:'5',clue:'Count in fours until you reach 20.',then:'4 × 5 = 20, so the number is 5.'},
  predict:{ask:'4/5 is written in tenths. The bottom 5 becomes 10. What happens to the top 4?',right:'It is multiplied by 2 as well',wrong:'It goes up by 5, like the bottom',why:'Each fifth is cut into 2, so each shaded piece is doubled. Adding 5 would shade 9 tenths, which is a longer part.',look:'Use the pair of numbers you know in both fractions. Find what it was multiplied by, then do the same to the other.',goal:'find a missing number in equal fractions'},
  guide:{title:'Find the multiplier',setup:'4/5 = □/10. What is the missing number?',frames:[
   f('4 fifths are shaded. The second strip has 10 parts. How many of them must we shade to match?',strips([5,10],[4,0],true),'4/5 = □/10'),
   f('Look at the bottom numbers, because we know both. 5 becomes 10, so each fifth is cut into 2.',strips([5,10],[4,0],true),'5 × 2 = 10'),
   f('Do the same to the top. 4 shaded fifths become 8 shaded tenths. The missing number is 8.',strips([5,10],[4,8]),'4 × 2 = 8'),
   f('A missing bottom number works too. If the top 4 becomes 12, it is 3 times. So the bottom is 3 times 5, which is 15.',strips([5,15],[4,12]),'4/5 = 12/15')]},
  together:{problem:'Fill in: 2/3 = 8/□.',tool:strips([3],[2]),steps:[
   {text:'This time we know both top numbers, 2 and 8. So start with the top.',tool:strips([3],[2])},
   {text:'2 shaded thirds are cut into 8 smaller shaded pieces.',ask:{prompt:'Into how many pieces is each third cut?',answer:'4',hint:'2 times what number makes 8?',wrong:{'6':'That is how many were added. Think multiply, not add.'}}},
   {text:'Every third is cut in that same way, shaded or not.',ask:{prompt:'What is the missing bottom number?',answer:'12',hint:'3 parts, each cut into the same number of pieces.',wrong:{'9':'That adds 6 to the bottom. Multiply the bottom instead.'}}},
   {text:'2 thirds equals 8 twelfths. Top and bottom were both multiplied by 4.',math:'2/3 = 8/12',tool:strips([3,12],[2,8])}]},
  trap:{story:'Siti fills in 1/3 = □/12 with 10, because 3 + 9 = 12 and 1 + 9 = 10. What went wrong?',tool:strips([3,12],[1,10]),right:'She added the same number instead of multiplying',wrong:[['She should have taken 9 away','Taking away changes the amount too. Ask how many pieces each third is cut into.'],['The missing number is always 1','The top stays 1 only if the pieces are not cut.']],clue:'Look at the two shaded lengths. Are they equal?',fix:'3 × 4 = 12, so the top is 1 × 4 = 4. 1/3 = 4/12.'},
  explain:{ask:'Explain to a friend how to fill in 4/5 = □/10.',say:['The bottom number goes from 5 to 10, so it is multiplied by 2.','Each fifth has been cut into 2.','So multiply 4 by 2 to get 8.'],tool:strips([5,10],[4,8])}},

 'p3s-frac-05':{
  play:[
   {ask:'Half of this bar is shaded. Shade 1 eighth more.',tool:grid(8,1,[],upTo(4)),done:grid(8,1,[4],upTo(4)),goal:(t)=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===1,yes:'The half is 4 eighths. With 1 more, that is 5 eighths.',hint:'The bar is cut into 8, so 1 square is 1 eighth.'},
   {ask:'Shade 1 fifth and 3 tenths altogether on this bar of tenths.',tool:cut(10,0,true),done:cut(10,5,true),yes:'1 fifth is 2 tenths. 2 tenths and 3 tenths make 5 tenths.',hint:'How many tenths are in 1 fifth?'},
   {ask:'5 sixths is shaded. Take away 1 third.',tool:cut(6,5,true),done:cut(6,3,true),yes:'1 third is 2 sixths. 5 sixths take away 2 sixths leaves 3 sixths.',hint:'Change the third into sixths first.'}],
  outcome:'add and subtract fractions such as thirds and ninths by first making the pieces the same size',
  warm:{link:'When pieces already match, you only count them.',ask:'What is 2/7 + 3/7?',answer:'5/7',clue:'Count the sevenths. Do the pieces change size?',then:'2 sevenths and 3 sevenths make 5 sevenths, which is 5/7.'},
  predict:{ask:'Can we add the 1 third and the 4 ninths by just adding 1 and 4?',right:'No, the pieces are different sizes',wrong:'Yes, and we add 3 and 9 too',why:'A third is much bigger than a ninth. Make the pieces match before counting them.',look:'Make the bottom numbers the same first. Then add or subtract only the top numbers.',goal:'add and subtract fractions with related bottom numbers'},
  guide:{title:'Match the pieces, then count',setup:'Ben paints 1/3 of a fence. His sister paints 4/9. How much is painted?',frames:[
   f('The fence is one whole. Ben paints 1 third. His sister paints 4 ninths. The pieces do not match.',strips([3,9],[1,4])),
   f('Cut every third into 3. Now 1 third is 3 ninths, and the amount is the same.',strips([9,9],[3,4]),'1/3 = 3/9'),
   f('Count the ninths. 3 ninths and 4 ninths make 7 ninths. The bottom number stays 9, as the pieces are still ninths.',strips([9],[7]),'3/9 + 4/9 = 7/9'),
   f('To take away, match the pieces too. From 7 ninths, take away 1 third, which is 3 ninths. 4 ninths are left.',strips([9],[4]),'7/9 − 3/9 = 4/9')]},
  together:{problem:'What is 5/8 − 1/4?',tool:strips([8,4],[5,1]),steps:[
   {text:'Eighths and quarters do not match. Each quarter can be cut into 2 eighths, so we change the quarter.',tool:strips([8,4],[5,1])},
   {text:'Cut the 1 shaded quarter into eighths.',ask:{prompt:'Fill the top number: how many eighths is 1/4?',answer:'2',hint:'Each quarter is cut into 2 pieces.',wrong:{'5':'That adds 4 to the top. Multiply the top by the same number as the bottom.','1':'The shaded quarter is cut too.'}}},
   {text:'Now both amounts are in eighths, so we can take away.',tool:strips([8,8],[5,2]),ask:{prompt:'What is 5/8 − 1/4?',answer:'3/8',hint:'Take the eighths from the eighths. The size of the pieces stays.',wrong:{'1':'That is 4 over 4, from taking the bottom numbers away too. Change the quarter into eighths, then count eighths.'}}},
   {text:'3 eighths are left. The pieces are still eighths.',math:'5/8 − 2/8 = 3/8',tool:strips([8],[3])}]},
  trap:{story:'Mei works out 2/5 + 3/10 and writes 5/15. What went wrong?',tool:strips([5,10],[2,3]),right:'She added the bottom numbers and did not match the pieces',wrong:[['She should multiply the two fractions','The question asks us to add. First look at the sizes of the pieces.'],['Fifths and tenths cannot be added','They can, once each fifth is cut into 2 tenths.']],clue:'What size are the pieces in each strip?',fix:'2/5 = 4/10. Then 4/10 + 3/10 = 7/10.'},
  explain:{ask:'Explain to a friend why 3/9 + 4/9 is 7/9 and not 7/18.',say:['We are counting ninths.','3 ninths and 4 ninths are 7 ninths.','The pieces stay the same size, so the bottom number stays 9.'],tool:strips([9],[7])}},

 'p3s-money-01':{
  play:[
   {ask:'Make $1 without using the $1 coin.',tool:coins([20,50,100]),done:coins([20,50,100],[0,2,0]),goal:(t)=>t.kind==='hands'&&t.mode==='pay'&&t.paid[2]===0&&t.paid[0]*20+t.paid[1]*50===100,yes:'100 cents make 1 dollar. So 100 cents can move from the cents to the dollars.',hint:'Count the cents on the counter up to 100.'},
   {ask:'A drink is $0.85 and a bun is $0.60. Pay for both exactly.',tool:coins([5,10,20,50,100]),done:coins([5,10,20,50,100],[1,0,2,0,1]),yes:'85 cents and 60 cents make 145 cents, which is $1.45.',hint:'Add the cents first. Is it more than 100 cents?'},
   {ask:'A toy costs $3.65. You pay $5. Put down the change.',tool:coins([5,10,20,50,100]),done:coins([5,10,20,50,100],[1,1,1,0,1]),yes:'The change is $1.35. Add it to $3.65 and you get $5 again.',hint:'Count up from $3.65 to $4, then on to $5.'}],
  outcome:'add and subtract amounts such as $6.75 and $2.40, changing between dollars and cents',
  warm:{link:'Dollars can be changed into cents.',ask:'How many cents make $2?',answer:'200',unit:'cents',clue:'Think of how many cents make 1 dollar, then double it.',then:'$1 is 100 cents, so $2 is 200 cents.'},
  predict:{ask:'You add $6.75 and $2.40. The cents make 115 cents. What do we do?',right:'Change 100 cents into 1 dollar',wrong:'Write all 115 after the point',why:'Only two digits go after the point, for cents. 100 of the cents make a whole dollar.',look:'Keep dollars with dollars and cents with cents. 100 cents make 1 dollar.',goal:'add and subtract money'},
  guide:{title:'Cents with cents, dollars with dollars',setup:'A book costs $6.75 and a pen costs $2.40. What do they cost altogether?',frames:[
   f('Write each price as dollars and cents. The 2 digits after the point are the cents.',money([['book',6,75],['pen',2,40]],'$6.75 and $2.40')),
   f('Add the cents. 75 cents and 40 cents make 115 cents. That is 1 dollar and 15 cents.',money([['book','',75],['pen','',40],['cents together',1,15]],'100 cents become 1 dollar'),'75 + 40 = 115'),
   f('Add the dollars, and remember the new one. 6 and 2 and 1 make 9 dollars. The total is $9.15.',money([['book',6,75],['pen',2,40],['total',9,15]],'$9.15 altogether'),'$6.75 + $2.40 = $9.15'),
   f('To find change from $10, count up in cents. $9.15 is 915 cents, and $10 is 1000 cents. 85 cents more makes $10.',{kind:'line',min:900,max:1000,start:915,jumps:[85],step:10},'1000 − 915 = 85')]},
  together:{problem:'What is $7.50 − $3.85?',tool:money([['have',7,50],['spend',3,85]],'$7.50 take away $3.85'),steps:[
   {text:'50 cents are not enough to take away 85 cents. So change 1 dollar into 100 cents. We now have 6 dollars and 150 cents.',tool:money([['have',6,150],['spend',3,85]],'The same money, after changing 1 dollar')},
   {text:'Take away the cents first.',ask:{prompt:'What is 150 − 85 cents?',answer:'65',unit:'cents',hint:'Take away 80, then take away 5.',wrong:{'35':'That takes 50 from 85. Use the 150 cents we have now.'}}},
   {text:'Then take away the dollars. Remember that 1 dollar was changed.',ask:{prompt:'What is $7.50 − $3.85, in dollars?',answer:'3.65',hint:'Take 3 dollars from the dollars you have left, then write the cents after the point.',wrong:{'4.65':'One dollar was changed into cents, so there are only 6 dollars to take from.','4.35':'The cents were swapped round. Take 85 cents from 150 cents.'}}},
   {text:'The answer is $3.65. Check by adding it to $3.85.',math:'3.65 + 3.85 = 7.50'}]},
  trap:{story:'Kumar adds $4.05 and $2.30. He writes $6.80. What went wrong?',tool:money([['first',4,'05'],['second',2,30]],'$4.05 and $2.30'),right:'He read 5 cents as 50 cents',wrong:[['He forgot to add the dollars','4 dollars and 2 dollars do make 6. Look at the cents.'],['He should change 100 cents into a dollar','The cents here are fewer than 100. Check how many cents $4.05 has.']],clue:'Read the two digits after the point in each price.',fix:'$4.05 has 5 cents. 5 + 30 = 35 cents, so the total is $6.35.'},
  explain:{ask:'Explain to a friend why $4.05 is not the same as $4.50.',say:['The 2 digits after the point count cents.','05 means 5 cents, but 50 means 50 cents.','So $4.50 is 45 cents more than $4.05.'],tool:money([['$4.05',4,'05'],['$4.50',4,50]],'Look at the cents')}}
};
export default lessons;
