import {f,draw,list,box,hand,type OwnLessons} from './types';
import type {Tool} from '../model';
import type {FigureItem} from '../../primary/library/figure';

/** Base-ten blocks, to scale: hundred squares (three to a row), ten sticks, then one cubes in fives. */
const blocks=(h:number,t:number,o:number):Tool=>{
 const items:FigureItem[]=[],said:string[]=[];
 let x=0;
 const name=(n:number,one:string,w:number)=>{const s=`${n} ${n===1?one:one+'s'}`;said.push(s);x+=w+5;};
 if(h){for(let i=0;i<h;i++){const bx=x+(i%3)*11,by=Math.floor(i/3)*11;items.push({k:'poly',p:box(bx,by,10,10),fill:'c'});for(let j=1;j<10;j++)items.push({k:'line',p:[[bx+j,by],[bx+j,by+10]],thin:true},{k:'line',p:[[bx,by+j],[bx+10,by+j]],thin:true});}name(h,'hundred',Math.min(h,3)*11-1);}
 if(t){for(let i=0;i<t;i++){const bx=x+i*2;items.push({k:'poly',p:box(bx,0,1.3,10),fill:'a'});for(let j=1;j<10;j++)items.push({k:'line',p:[[bx,j],[bx+1.3,j]],thin:true});}name(t,'ten',t*2-.7);}
 if(o){for(let i=0;i<o;i++)items.push({k:'poly',p:box(x+Math.floor(i/5)*2,(i%5)*2,1.3,1.3),fill:'b'});name(o,'one',Math.ceil(o/5)*2-.7);}
 return draw(said.join(', '),items);
};
/** Counters standing in twos, so that a counter without a partner is easy to see. */
const pairs=(n:number):Tool=>draw(`${n} counters put in twos`,[
 ...Array.from({length:n},(_,i):FigureItem=>({k:'circle',c:[Math.floor(i/2)*2,(i%2)*1.2],r:.5,fill:n%2&&i===n-1?'d':'a'})),
 ...Array.from({length:Math.floor(n/2)},(_,i):FigureItem=>({k:'poly',p:box(i*2-.7,-.7,1.4,2.6),dash:true}))]);
/** A round whole cut into equal slices. */
const pie=(parts:number,shaded:number):Tool=>draw('A circle cut into equal slices',
 Array.from({length:parts},(_,i):FigureItem=>({k:'sector',c:[0,0],r:5,from:i*360/parts,to:(i+1)*360/parts,fill:i<shaded?'shade':'paper'})));
/** A bar cut at the given places. */
const bar=(label:string,cuts:number[],shaded:number[]):Tool=>{const at=[0,...cuts,20];return draw(label,at.slice(1).map((b,i):FigureItem=>({k:'poly',p:box(at[i],0,b-at[i],5),fill:shaded.includes(i)?'shade':'paper'})));};
const hto=(rows:(string|number)[][],caption:string)=>list(['Hundreds','Tens','Ones'],rows,caption);

/** Several numbers in blocks, one row each, with hundreds, tens and ones lined up so places can be compared. */
const rows=(nums:[number,number,number][]):Tool=>{
 const items:FigureItem[]=[],wide=Math.max(...nums.map(n=>n[0]))*11,tens=wide+3,ones=tens+Math.max(...nums.map(n=>n[1]))*2+3;
 nums.forEach(([h,t,o],r)=>{const y=-r*14;
  items.push({k:'text',at:[-8,y+5],t:`${h*100+t*10+o}`,big:true});
  for(let i=0;i<h;i++){items.push({k:'poly',p:box(i*11,y,10,10),fill:'c'});for(let j=1;j<10;j++)items.push({k:'line',p:[[i*11+j,y],[i*11+j,y+10]],thin:true},{k:'line',p:[[i*11,y+j],[i*11+10,y+j]],thin:true});}
  for(let i=0;i<t;i++){items.push({k:'poly',p:box(tens+i*2,y,1.3,10),fill:'a'});for(let j=1;j<10;j++)items.push({k:'line',p:[[tens+i*2,y+j],[tens+i*2+1.3,y+j]],thin:true});}
  for(let i=0;i<o;i++)items.push({k:'poly',p:box(ones+Math.floor(i/5)*2,y+(i%5)*2,1.3,1.3),fill:'b'});});
 const n=nums.map(([h,t,o])=>h*100+t*10+o);
 return {kind:'diagram',picture:{type:'figure',label:nums.map(([h,t,o],i)=>`${n[i]} shown as ${h} hundreds, ${t} tens and ${o} ones`).join('; '),items},caption:`${n.slice(0,-1).join(', ')} and ${n[n.length-1]} in blocks`};
};
/** The ten ones digits, sorted into the two kinds. */
const digits=draw('Ones digits: even and odd',[0,1].flatMap(r=>[
 {k:'text',at:[-6,-r*6+2],t:r?'odd':'even',big:true} as FigureItem,
 ...[0,1,2,3,4].flatMap((i):FigureItem[]=>[{k:'poly',p:box(i*5,-r*6,4,4),fill:r?'b':'a'},{k:'text',at:[i*5+2,-r*6+2],t:`${i*2+r}`,big:true}])]));

/** Moving blocks: how many hundreds, tens and ones. */
const mat=(h:number,t:number,o:number):Tool=>hand({mode:'blocks',places:[100,10,1],counts:[h,t,o]});
const bins=(names:string[],cards:string[],at:(number|null)[]=cards.map(()=>null)):Tool=>hand({mode:'sort',bins:names,cards,at});
const cut=(shape:'bar'|'circle',parts:number,shaded:number):Tool=>hand({mode:'cut',shape,parts,shaded});
const cards=(c:string[],ends?:[string,string]):Tool=>hand({mode:'order',cards:c,...(ends?{ends}:{})});
/** Two rows of squares; squares are paired up and down. */
const twos=(on:number[]):Tool=>hand({mode:'grid',w:6,h:2,on});
const pairedUp=(n:number)=>(t:Tool)=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===n&&[0,1,2,3,4,5].filter(c=>t.on.includes(c)&&t.on.includes(c+6)).length===Math.floor(n/2);
const array=(r:number,c:number):Tool=>({kind:'array',rows:r,cols:c});

const lessons:OwnLessons={
 'p2s-wn-01':{
  play:[
   {ask:"This shows 129. Add 1 cube. Then swap 10 cubes for 1 ten.",tool:mat(1,2,9),done:mat(1,3,0),yes:"10 cubes became 1 ten stick. So 1 more than 129 is 130.",hint:"Tap + under ones once. Then tap the swap button."},
   {ask:"Now this is 199. Add 1 cube, and swap every time you can.",tool:mat(1,9,9),done:mat(2,0,0),yes:"10 ones made a ten, then 10 tens made a hundred. 1 more than 199 is 200.",hint:"Swap the cubes first. Then count the ten sticks."},
   {ask:"Build the number 603 with blocks.",tool:mat(0,0,0),done:mat(6,0,3),yes:"603 is 6 hundreds and 3 ones. There are no tens, so the tens digit is 0.",hint:"Look at each digit. Which block does it count?"},
  ],
  outcome:'count hundred, ten and one blocks, and write the number up to 1000',
  warm:{link:'Bigger counting starts with tens and ones.',ask:'How many ones make 1 ten?',answer:'10',clue:'Think of one ten stick. Count the small cubes in it.',then:'10 ones make 1 ten.',tool:blocks(0,1,0)},
  predict:{ask:'Is a big square worth the same as a tiny cube?',right:'No. The square is worth 100.',wrong:'Yes. Each block counts as 1.',why:'A hundred square holds 100 ones. If we call it 1, we lose 99 of them.',look:'Look at the size of each block. Count the hundreds, then the tens, then the ones.',goal:'count blocks and write the number'},
  guide:{title:'Count big, then small',setup:'A shop packs paper clips in hundreds, tens and ones. How many clips are in the picture?',frames:[
   f('Here are the clips. A big square is 100. A long stick is 10. A tiny cube is 1.',blocks(2,3,5)),
   f('Count the big squares first, in hundreds. Say 100, 200.',blocks(2,0,0),'100, 200'),
   f('Keep going with the sticks, in tens. Say 210, 220, 230.',blocks(2,3,0),'210, 220, 230'),
   f('Count on with the cubes, in ones. 231, 232, 233, 234, 235. There are 235 clips.',blocks(2,3,5),'200 + 30 + 5 = 235'),
   f('In 235, the 2 counts the big squares. So it is worth 200, not 2.',blocks(2,3,5),'235 = 200 + 30 + 5')]},
  together:{problem:'Count these blocks. What number do they show?',tool:blocks(4,0,7),steps:[
   {text:'Start with the biggest blocks. There are 4 hundred squares, so count 100, 200, 300, 400.',tool:blocks(4,0,0)},
   {text:'Now look for ten sticks. There are none. We write 0 to keep the tens place.',tool:blocks(4,0,0)},
   {text:'Count on from the hundreds with the small cubes.',tool:blocks(4,0,7),ask:{prompt:'What number do the blocks show?',answer:'407',hint:'Fill in hundreds, then tens, then ones.',wrong:{'47':'The 4 means 4 hundreds. Keep a 0 in the tens place.','4007':'Do not write 400 and then 7. Use one digit for each place.','11':'A hundred square is worth 100, not 1.'}}},
   {text:'It is 407: 4 hundreds, 0 tens and 7 ones.',math:'400 + 7 = 407',ask:{prompt:'What is the value in the hundreds place of 407?',answer:'400',hint:'The digit 4 counts hundreds.',wrong:{'4':'4 is the digit. It stands for 4 hundreds.'}}},
  ]},
  trap:{story:'Ravi counts 3 hundred squares and 8 small cubes. He writes 38.',tool:blocks(3,0,8),right:'He left out the 0 for the empty tens place.',wrong:[['He should count the cubes first.','Counting order is not the problem. Look at where his 3 ends up in 38.'],['The 8 should be 80.','The small cubes are ones, so 8 cubes are worth 8.']],clue:'Read 38 aloud. How many hundreds does it have?',fix:'3 hundreds, 0 tens and 8 ones make 308.'},
  explain:{ask:'Tell a friend how to count a pile of hundred squares, ten sticks and cubes.',say:['Count the hundreds first, then count on in tens.','Then count on in ones.','If a kind of block is missing, write 0 in its place.'],tool:blocks(1,2,4)},
 },
 'p2s-wn-02':{
  play:[
   {ask:"Build 352 with blocks.",tool:mat(0,0,0),done:mat(3,5,2),yes:"The 3 needs 3 big squares, worth 300. The 5 needs 5 sticks, worth 50. The 2 is just 2.",hint:"Hundreds come first, then tens, then ones."},
   {ask:"This is 364. Take away only what the digit 6 stands for.",tool:mat(3,6,4),done:mat(3,0,4),yes:"You took away 6 tens. So the 6 in 364 was worth 60, and 304 is left.",hint:"Which pile does the middle digit count?"},
   {ask:"What is the 7 worth in each number? Put each card in its box.",tool:bins(['7','70','700'],['472','718','957','275']),done:bins(['7','70','700'],['472','718','957','275'],[1,2,0,1]),yes:"The same digit 7 can be worth 7, 70 or 700. Its place decides.",hint:"Find the 7. Is it in the hundreds, tens or ones place?"},
  ],
  outcome:'say what each digit in a 3-digit number is worth',
  warm:{link:'You know tens and ones. Hundreds come next.',ask:'4 tens and 7 ones make what number?',answer:'47',clue:'Count the tens first: 10, 20, and so on.',then:'4 tens are 40. 40 and 7 make 47.',tool:blocks(0,4,7)},
  predict:{ask:'In 444, are all three digits worth the same?',right:'No. Their places are different.',wrong:'Yes. They are all 4.',why:'The first 4 is 4 hundreds, the next is 4 tens and the last is 4 ones. The place gives the digit its value.',look:'Find which place the digit is in: hundreds, tens or ones.',goal:'say what each digit is worth'},
  guide:{title:'The place gives the value',setup:'Mira has 584 stickers. What is each digit worth?',frames:[
   f('Mira has 5 albums of 100, 8 strips of 10 and 4 single stickers.',blocks(5,8,4)),
   f('The digit 5 is in the hundreds place. 5 hundreds are worth 500.',blocks(5,0,0),'5 hundreds = 500'),
   f('The digit 8 is in the tens place. It is worth 80, not 8.',blocks(0,8,0),'8 tens = 80'),
   f('The digit 4 is in the ones place. It is worth 4.',blocks(0,0,4),'4 ones = 4'),
   f('Put the parts back together. 500 and 80 and 4 make 584.',blocks(5,8,4),'500 + 80 + 4 = 584')]},
  together:{problem:'A box has 263 beads. What is each digit worth?',tool:blocks(2,6,3),steps:[
   {text:'Look at the blocks for 263. There are big squares, sticks and cubes. Each kind is one place.',tool:blocks(2,6,3)},
   {text:'The first digit counts hundreds. 2 hundreds are worth 200.',math:'2 hundreds = 200',tool:blocks(2,0,0)},
   {text:'Now look at the middle digit, 6.',tool:blocks(0,6,0),ask:{prompt:'What is the digit 6 worth?',answer:'60',hint:'Which place is in the middle?',wrong:{'6':'6 is the digit. It counts tens here.','600':'600 is 6 hundreds. The 6 is in the tens place.'}}},
   {text:'6 tens make 60. Now finish the number sentence.',math:'263 = 200 + 60 + □',ask:{prompt:'Which number goes in the box?',answer:'3',hint:'Look at the ones place.',wrong:{'30':'30 is 3 tens. The last digit counts ones.'}}},
  ]},
  trap:{story:'Ben says the 7 in 372 is worth 7.',tool:hto([[3,7,2]],'372'),right:'He read the digit but not its place.',wrong:[['The 7 is worth 700.','700 would need the 7 in the hundreds place. It is in the middle.'],['The 7 is worth 2.','2 is the digit next to it. Ask what the 7 is counting.']],clue:'Which place is the 7 sitting in?',fix:'The 7 is in the tens place, so it is worth 70.'},
  explain:{ask:'Explain to a younger child why the two 5s in 505 are different.',say:['The first 5 is in the hundreds place, so it is worth 500.','The last 5 is in the ones place, so it is worth 5.','The 0 shows there are no tens.'],tool:hto([[5,0,5]],'505')},
 },
 'p2s-wn-03':{
  play:[
   {ask:"Build the number three hundred and six.",tool:mat(0,0,0),done:mat(3,0,6),yes:"You heard no tens, so the tens pile stays empty. We write 306, with a 0.",hint:"How many hundreds did you hear? How many ones?"},
   {ask:"Match each number name to its number.",tool:bins(['214','240','204','241'],['two hundred and forty','two hundred and four','two hundred and forty-one','two hundred and fourteen']),done:bins(['214','240','204','241'],['two hundred and forty','two hundred and four','two hundred and forty-one','two hundred and fourteen'],[1,2,3,0]),yes:"Fourteen is 1 ten and 4 ones. Forty is 4 tens. Four is only ones.",hint:"Listen to the end of each name: fourteen, forty or four?"},
   {ask:"Put the words in order to say 529.",tool:cards(['twenty-nine','and','five','hundred']),done:cards(['five','hundred','and','twenty-nine']),yes:"Five hundred and twenty-nine. We say the hundreds first, then the rest.",hint:"Which digit counts hundreds? Say that part first."},
  ],
  outcome:'read a number up to 1000 in words, and write it in digits',
  warm:{link:'You can already write numbers below 100.',ask:'Write “sixty-four” in numerals.',answer:'64',clue:'Sixty means how many tens? Then write the ones.',then:'6 tens and 4 ones make 64.'},
  predict:{ask:'What should we read first in a 3-digit number?',right:'The hundreds.',wrong:'The ones.',why:'We say the biggest part first: three hundred, then the rest. Starting at the ones mixes up the number.',look:'Split the number into hundreds and the rest. Check if any place is empty.',goal:'read and write numbers in words'},
  together:{problem:'Write “seven hundred and eight” in numerals.',steps:[
   {text:'Find the hundreds word first. “Seven hundred” means the hundreds digit is 7.',tool:blocks(7,0,0)},
   {text:'Listen for a tens word, such as twenty or fifty. There is none, so the tens digit is 0.'},
   {text:'The last word is “eight”. Now put all three digits together.',ask:{prompt:'Write the number.',answer:'708',hint:'Hundreds, tens, ones: one digit each.',wrong:{'78':'That is seventy-eight. Keep a 0 for the empty tens place.','7008':'Do not write 700 and then 8. Use one digit for each place.','780':'That is seven hundred and eighty. Eight is in the ones place.'}}},
   {text:'708 has no tens. Now try the other way: read 560.',ask:{prompt:'How do we say 560?',answer:'five hundred and sixty',choices:['five hundred and sixty','five hundred and six','fifty-six'],hint:'The 6 is in the tens place.',wrong:{'five hundred and six':'That is 506. Here the 6 counts tens, so it says sixty.','fifty-six':'That is 56. The 5 in 560 counts hundreds.'}}},
  ]},
  trap:{story:'Siti writes “four hundred and nine” as 4009.',right:'She wrote 400 and 9 side by side.',wrong:[['She should write 49.','49 is forty-nine. The hundreds would be lost.'],['She should write 490.','490 is four hundred and ninety. The 9 here counts ones.']],clue:'How many digits does a number in the hundreds have?',fix:'4 hundreds, 0 tens, 9 ones: 409.'},
  explain:{ask:'Teach a friend how to write “six hundred and five” in digits.',say:['Six hundred gives 6 in the hundreds place.','No tens are said, so write 0.','Five goes in the ones place, so it is 605.'],tool:hto([[6,0,5]],'605')},
 },
 'p2s-wn-04':{
  play:[
   {ask:"Is each number less than 400 or greater than 400?",tool:bins(['Less than 400','Greater than 400'],['398','410','89','520']),done:bins(['Less than 400','Greater than 400'],['398','410','89','520'],[0,1,0,1]),yes:"398 has big 9 and 8 digits, but only 3 hundreds. The hundreds are checked first.",hint:"Count the hundreds in each number."},
   {ask:"Build the smallest number that is greater than 299.",tool:mat(2,9,9),done:mat(3,0,0),yes:"300 is just 1 more than 299. 3 hundreds beat 2 hundreds, 9 tens and 9 ones.",hint:"Try adding 1 cube, then swap."},
   {ask:"Put the numbers in order, smallest first.",tool:cards(['507','75','705','570'],['Smallest','Greatest']),done:cards(['75','507','570','705'],['Smallest','Greatest']),yes:"75 has no hundreds. 507 and 570 tie on hundreds, so the tens decide.",hint:"Compare hundreds first. If they are the same, compare tens."},
  ],
  outcome:'compare numbers up to 1000 and put them in order',
  warm:{link:'You have compared smaller numbers before.',ask:'Which is greater, 39 or 71?',answer:'71',choices:['39','71'],clue:'Look at how many tens each number has.',then:'71 has 7 tens and 39 has 3 tens, so 71 is greater.'},
  predict:{ask:'One number has hundreds. The other has only tens and ones. Which is greater?',right:'The one with hundreds.',wrong:'The one with the biggest digit.',why:'Even 1 hundred is more than 9 tens and 9 ones. A big digit in a small place cannot win.',look:'Line up the places. Start at the hundreds, then tens, then ones.',goal:'compare and order numbers'},
  guide:{title:'Start at the biggest place',setup:'Put 352, 96 and 325 in order. Start with the smallest.',frames:[
   f('Line up the three numbers by place. 96 has no hundreds.',rows([[3,5,2],[0,9,6],[3,2,5]])),
   f('Look at the big squares, the hundreds, first. 96 has none, so 96 is the smallest, even with its big 9.',rows([[3,5,2],[0,9,6],[3,2,5]]),'96 < 325'),
   f('352 and 325 both have 3 hundreds. It is a tie, so look at the tens.',rows([[3,5,2],[3,2,5]])),
   f('5 tens are more than 2 tens. So 352 is greater than 325.',rows([[3,5,2],[3,2,5]]),'352 > 325'),
   f('From smallest to greatest, we have 96, 325, 352.',rows([[0,9,6],[3,2,5],[3,5,2]]),'96 < 325 < 352')]},
  together:{problem:'Put the house numbers 471, 417 and 608 in order. Start with the smallest.',tool:rows([[4,7,1],[4,1,7],[6,0,8]]),steps:[
   {text:'Check the hundreds first. 608 has 6 hundreds, more than the others. So 608 comes last.'},
   {text:'471 and 417 both have 4 hundreds, so the tens must decide.',ask:{prompt:'Which number is smaller?',answer:'417',choices:['471','417'],hint:'Compare 7 tens with 1 ten.',wrong:{'471':'Look at the tens, not the ones. 7 tens are more than 1 ten.'}}},
   {text:'1 ten is less than 7 tens. Now choose the sign. The open side faces the greater number.',math:'417 □ 471',ask:{prompt:'Which sign goes in the box?',answer:'<',choices:['<','>'],hint:'The point of the sign faces the smaller number.',wrong:{'>':'That says 417 is greater. The open side must face 471.'}}},
   {text:'417 is less than 471, so the order is 417, 471, 608.',math:'417 < 471 < 608'},
  ]},
  trap:{story:'Ali says 98 is greater than 213 because 9 is greater than 2.',tool:hto([['',9,8],[2,1,3]],'98 and 213'),right:'He compared digits from different places.',wrong:[['He should compare 8 and 3.','Ones are the last thing to check. Start with the biggest place.'],['The two numbers are equal.','Their blocks are not the same. One has hundreds and one has none.']],clue:'What does the 9 count? What does the 2 count?',fix:'213 has 2 hundreds and 98 has none. So 213 is greater than 98.'},
  explain:{ask:'How would you help a friend compare 540 and 504?',say:['Both have 5 hundreds, so look at the tens.','540 has 4 tens and 504 has 0 tens.','So 540 is greater.'],tool:hto([[5,4,0],[5,0,4]],'540 and 504')},
 },
 'p2s-wn-05':{
  play:[
   {ask:"The pattern is 420, 440, 460. Drag to the next number.",tool:hand({mode:'slide',min:400,max:500,step:10,value:420}),done:hand({mode:'slide',min:400,max:500,step:10,value:480}),yes:"Each jump is 20. So after 460 comes 480.",hint:"How far is it from 420 to 440? Jump that far again."},
   {ask:"The pattern is 370, 380, 390. Change the blocks to show the next number.",tool:mat(3,9,0),done:mat(4,0,0),yes:"1 more ten made 10 tens, which is 1 hundred. The next number is 400.",hint:"Add 1 ten. Then see if you can swap."},
   {ask:"Make a pattern that takes away 100 each time.",tool:cards(['625','925','725','825'],['Start','End']),done:cards(['925','825','725','625'],['Start','End']),yes:"925, 825, 725, 625. Only the hundreds digit changes, and it goes down by 1.",hint:"Which number must you start with if the numbers get smaller?"},
  ],
  outcome:'find the jump in a number pattern and write what comes next',
  warm:{link:'Patterns use small steps that you know.',ask:'What is 60 + 10?',answer:'70',clue:'Add 1 more ten to 6 tens.',then:'6 tens and 1 ten make 7 tens, which is 70.'},
  predict:{ask:'What should we check before writing the next number?',right:'How much changes each time.',wrong:'Just the last number.',why:'One number cannot show the jump. We compare neighbours to find the rule, then use it again.',look:'Compare two neighbours. Find which place changes, and if it goes up or down.',goal:'continue a number pattern'},
  guide:{title:'Find the jump',setup:'What comes next: 574, 584, 594, …?',frames:[
   f('Look at 574 and 584. The tens digit went up by 1. That is a jump of 10.',{kind:'line',min:570,max:610,start:574,jumps:[10],step:2},'584 − 574 = 10'),
   f('Check the next pair. 584 to 594 is 10 again, so the rule is add 10.',{kind:'line',min:570,max:610,start:574,jumps:[10,10],step:2},'594 − 584 = 10'),
   f('Now jump from 594. We have 9 tens, and 1 more ten makes 10 tens.',blocks(5,10,4)),
   f('10 tens make a new hundred. So 594 and 10 make 604. The next number is 604.',{kind:'line',min:570,max:610,start:574,jumps:[10,10,10],step:2},'594 + 10 = 604')]},
  together:{problem:'What comes next: 830, 730, 630, …?',steps:[
   {text:'Compare neighbours. The hundreds digit drops by 1 each time, so this pattern counts down.',tool:{kind:'line',min:500,max:850,start:830,jumps:[-100,-100],step:50},math:'830 − 730 = 100'},
   {text:'We must use the same jump again.',ask:{prompt:'What do we do each time?',answer:'take away 100',choices:['take away 100','add 100','take away 10'],hint:'Are the numbers getting bigger or smaller?',wrong:{'add 100':'Adding makes numbers bigger. These get smaller.','take away 10':'Look at which digit changed. It is the hundreds digit.'}}},
   {text:'Now jump once more from 630.',ask:{prompt:'What is the next number?',answer:'530',hint:'Take 1 hundred away. Tens and ones stay.',wrong:{'730':'That goes back up. This pattern goes down.','620':'That takes away 10. The jump here is 100.'}}},
   {text:'The answer is 530. The tens and ones never changed.',math:'630 − 100 = 530'},
  ]},
  trap:{story:'Jia continues 277, 287, 297, … and writes 207.',tool:list(['1st','2nd','3rd','4th'],[[277,287,297,207]],'Jia’s pattern'),right:'She forgot the new hundred after 9 tens.',wrong:[['The jump should be 100.','277 to 287 changes by 10, so the jump is 10.'],['The pattern should go down.','277, 287, 297 are getting bigger, so it goes up.']],clue:'Is her answer bigger or smaller than the number before it?',fix:'29 tens and 1 more ten make 30 tens. The next number is 307.'},
  explain:{ask:'Tell a friend how you work out the next number in a pattern.',say:['I compare two neighbours to find the jump.','I check the jump with another pair.','Then I use the same jump on the last number.'],tool:list(['1st','2nd','3rd','4th'],[[115,215,315,'?']],'What comes next?')},
 },
 'p2s-wn-06':{
  play:[
   {ask:"Shade 8 squares in pairs: top and bottom of a column together.",tool:twos([]),done:twos([0,6,1,7,2,8,3,9]),goal:pairedUp(8),yes:"8 makes 4 pairs with none left over. So 8 is even.",hint:"Shade a top square, then the square under it."},
   {ask:"Now shade 7 squares, making as many pairs as you can.",tool:twos([]),done:twos([0,6,1,7,2,8,3]),goal:pairedUp(7),yes:"7 makes 3 pairs, and 1 square is left alone. So 7 is odd.",hint:"Finish each column before you start the next."},
   {ask:"Can all the counters pair up? Look for a clue in each number.",tool:bins(['Even','Odd'],['13','18','254','369']),done:bins(['Even','Odd'],['13','18','254','369'],[1,0,0,1]),yes:"Tens and hundreds always pair up. Only the last digit can leave one alone.",hint:"Check the ones: can that many make pairs?"},
  ],
  outcome:'tell if any number up to 1000 is odd or even, by its ones digit',
  warm:{link:'Even numbers come in twos.',ask:'2, 4, 6, 8, … What number comes next?',answer:'10',clue:'Each jump is 2.',then:'8 and 2 more make 10.'},
  predict:{ask:'Every counter finds a partner. Is the number odd or even?',right:'Even.',wrong:'Odd.',why:'Even means nobody is left out. Odd means one counter has no partner.',look:'Look only at the ones digit. Can that many counters all make pairs?',goal:'spot odd and even numbers'},
  guide:{title:'Only the ones can be left out',setup:'Is 235 odd or even?',frames:[
   f('Even numbers make pairs with none left. Here 6 counters make 3 pairs, so 6 is even.',pairs(6),'6 = 2 + 2 + 2'),
   f('A ten always makes 5 pairs. So tens never leave a counter alone.',pairs(10),'10 = 5 + 5'),
   f('A hundred is 10 tens, so it pairs up too. In 235, only the ones are left to check.',blocks(2,3,5)),
   f('5 ones make 2 pairs, with 1 left over. So 235 is odd.',pairs(5),'5 = 2 + 2 + 1'),
   f('Just look at the ones digit. 0, 2, 4, 6 or 8 means even. 1, 3, 5, 7 or 9 means odd.',digits)]},
  together:{problem:'Is 748 odd or even?',tool:blocks(7,4,8),steps:[
   {text:'Hundreds and tens always make pairs. So we only need to look at the ones.',tool:blocks(7,4,8)},
   {text:'Find the ones digit in 748.',ask:{prompt:'Which digit do we check?',answer:'8',hint:'It is the last digit on the right.',wrong:{'7':'7 counts hundreds, and hundreds always pair up.','4':'4 counts tens, and tens always pair up.'}}},
   {text:'Now put that many counters in twos.',tool:pairs(8),ask:{prompt:'Is 748 odd or even?',answer:'even',choices:['odd','even'],hint:'Is any counter alone?',wrong:{'odd':'All 8 counters have partners, so none is left over.'}}},
   {text:'Every counter has a partner, so 748 is even, even though it starts with 7.'},
  ]},
  trap:{story:'Kumar says 832 is odd because he sees a 3 in it.',tool:blocks(8,3,2),right:'Only the ones digit decides.',wrong:[['The hundreds digit decides.','Every hundred can be split into pairs, so it never decides.'],['He should add all the digits.','We do not need to add. Ask which part might have a counter alone.']],clue:'Can 3 tens be put into twos with none left?',fix:'3 tens are 30 ones, which make 15 pairs. The ones digit is 2, so 832 is even.'},
  explain:{ask:'Explain why 561 is odd.',say:['5 hundreds and 6 tens can all be paired.','There is 1 one, and it has no partner.','So 561 is odd.'],tool:blocks(5,6,1)},
 },
 'p2s-as-01':{
  play:[
   {ask:"Add 5 to 127. Swap 10 ones if you can.",tool:mat(1,2,7),done:mat(1,3,2),yes:"12 ones became 1 ten and 2 ones. The amount stays the same: 132.",hint:"Tap + under ones 5 times. Then look for the swap button."},
   {ask:"Take 8 away from 243. There are only 3 ones, so break a ten.",tool:mat(2,4,3),done:mat(2,3,5),yes:"1 ten broke into 10 ones. Then 13 ones take away 8 leaves 5. The answer is 235.",hint:"Tap Break 1 into 10 ones under the tens. Then take away 8 ones."},
   {ask:"Add 170 to 360, using the blocks.",tool:mat(3,6,0),done:mat(5,3,0),yes:"13 tens became 1 hundred and 3 tens. So 360 and 170 make 530.",hint:"170 is 1 hundred and 7 tens. Swap when you have 10 tens."},
  ],
  outcome:'add and take away 3-digit numbers, regrouping 10 ones or 10 tens',
  warm:{link:'You have regrouped with smaller numbers.',ask:'What is 47 + 28?',answer:'75',clue:'Add the ones. Can you make a new ten?',then:'7 + 8 = 15, so 1 new ten and 5 ones. 4 + 2 + 1 = 7 tens. The answer is 75.'},
  predict:{ask:'We add the ones and get more than 9. What happens?',right:'10 ones become 1 ten.',wrong:'Write both digits in the ones place.',why:'Each place holds one digit, so 10 ones move to the tens as 1 ten. Writing both digits there makes the number far too big.',look:'Work from the ones. After each place, check if there is a new ten or hundred to carry.',goal:'add and take away with regrouping'},
  guide:{title:'Carry the new ten',setup:'A school has 365 red chairs and 278 blue chairs. How many chairs altogether?',frames:[
   f('Line up hundreds, tens and ones. We start adding from the ones.',rows([[3,6,5],[2,7,8]]),'365 + 278'),
   f('5 ones and 8 ones make 13 ones. Swap 10 ones for 1 ten. Keep 3 ones.',blocks(0,1,3),'5 + 8 = 13'),
   f('Now the tens. 6 and 7 and the new 1 make 14 tens. Swap 10 tens for 1 hundred.',blocks(1,4,0),'6 + 7 + 1 = 14'),
   f('Last, the hundreds. 3 and 2 and the new 1 make 6 hundreds.',blocks(6,0,0),'3 + 2 + 1 = 6'),
   f('6 hundreds, 4 tens and 3 ones make 643 chairs.',blocks(6,4,3),'365 + 278 = 643')]},
  together:{problem:'A baker has 452 eggs. He uses 127. How many eggs are left?',tool:blocks(4,5,2),steps:[
   {text:'We take away, so start at the ones. 2 ones are not enough to take 7. Swap 1 ten for 10 ones.',tool:blocks(4,4,12),math:'5 tens 2 ones = 4 tens 12 ones'},
   {text:'Now there are enough ones.',ask:{prompt:'What is 12 − 7?',answer:'5',hint:'Count back 7 from 12.',wrong:{'19':'We are taking away, not adding.'}}},
   {text:'Next, the tens. Remember that 1 ten was swapped, so 4 tens remain. 4 tens take away 2 tens is 2 tens.',math:'4 − 2 = 2'},
   {text:'Last, take the 1 hundred from 4 hundreds. Then read all three places.',ask:{prompt:'How many eggs are left?',answer:'325',hint:'Put the hundreds, tens and ones together.',wrong:{'335':'1 ten was swapped for ones, so only 4 tens were left before taking away.','579':'He uses eggs, so we take away.'}}},
   {text:'325 eggs are left. Check by adding back the eggs he used.',math:'325 + 127 = 452'},
  ]},
  trap:{story:'Nur adds 436 and 148. She writes 574.',tool:hto([[4,3,6],[1,4,8],[5,7,4]],'Nur’s work'),right:'She forgot to add the new ten.',wrong:[['She should take away.','The question says add, so adding is right.'],['The ones should be 14.','A place holds one digit. 14 ones are 1 ten and 4 ones.']],clue:'Add her ones again. Is there a new ten, and where did it go?',fix:'6 + 8 = 14. Carry 1 ten: 3 + 4 + 1 = 8 tens. The answer is 584.'},
  explain:{ask:'Tell a friend why we carry a ten when we add 29 and 4.',say:['9 ones and 4 ones make 13 ones.','10 of those ones make 1 ten.','So we get 3 tens and 3 ones, which is 33.'],tool:blocks(0,3,3)},
 },
 'p2s-as-02':{
  play:[
   {ask:"This is 435. Add 200. Which pile must change?",tool:mat(4,3,5),done:mat(6,3,5),yes:"Only the hundreds changed, from 4 to 6. 435 and 200 make 635.",hint:"200 is made of which blocks?"},
   {ask:"Turn 758 into 718 by changing only one pile.",tool:mat(7,5,8),done:mat(7,1,8),yes:"You took away 4 tens, which is 40. The hundreds and ones did not move.",hint:"Which digit is different in 718?"},
   {ask:"Which digit changes? Do each one in your head.",tool:bins(['Hundreds digit','Tens digit','Ones digit'],['361 + 4','527 − 10','249 + 500','683 + 10']),done:bins(['Hundreds digit','Tens digit','Ones digit'],['361 + 4','527 − 10','249 + 500','683 + 10'],[2,1,0,1]),yes:"Ones change the ones digit, tens the tens digit, hundreds the hundreds digit.",hint:"Is the number you add or take away made of ones, tens or hundreds?"},
  ],
  outcome:'add or take away ones, tens or hundreds in your head',
  warm:{link:'Quick sums with small numbers help with big ones.',ask:'What is 45 + 3?',answer:'48',clue:'Only the ones change. Count on 3.',then:'5 ones and 3 ones make 8 ones, so it is 48.'},
  predict:{ask:'We add 1 hundred to a number. Which digit changes?',right:'The hundreds digit.',wrong:'The ones digit.',why:'A hundred belongs in the hundreds place. Changing the ones would add only 1.',look:'Is it ones, tens or hundreds being added or taken? Change that place only.',goal:'do quick sums in my head'},
  guide:{title:'Change one place',setup:'A library has 536 books. What is 536 + 200? What is 536 − 3?',frames:[
   f('Here is 536: 5 hundreds, 3 tens and 6 ones.',blocks(5,3,6)),
   f('Add 200. That is 2 hundreds, so only the 5 changes. We get 736.',blocks(7,3,6),'536 + 200 = 736'),
   f('Now take 3 from 536. These are ones, so only the 6 changes. We get 533.',blocks(5,3,3),'536 − 3 = 533'),
   f('For tens, change the middle digit. 536 and 40 make 576.',blocks(5,7,6),'536 + 40 = 576')]},
  together:{problem:'Ken has 684 points. He loses 50, then wins 300. How many points now?',tool:blocks(6,8,4),steps:[
   {text:'50 is 5 tens, so only the tens digit changes. 8 tens take away 5 tens is 3 tens.',tool:blocks(6,3,4),math:'684 − 50 = 634'},
   {text:'Next he wins 300.',ask:{prompt:'Which digit changes now?',answer:'hundreds',choices:['hundreds','tens','ones'],hint:'300 is made of which blocks?',wrong:{'tens':'300 is 3 hundreds, not 3 tens.','ones':'300 has no extra ones. It is 3 hundreds.'}}},
   {text:'Add 3 to the hundreds digit of 634. Keep the other digits.',ask:{prompt:'What is 634 + 300?',answer:'934',hint:'6 hundreds and 3 more hundreds.',wrong:{'664':'That adds 30. 300 is 3 hundreds.','637':'That adds 3. 300 is 3 hundreds.'}}},
   {text:'Ken has 934 points. We changed one place at a time.'},
  ]},
  trap:{story:'Tom works out 452 + 30 and says 752.',tool:hto([[4,5,2]],'452'),right:'He added to the wrong place.',wrong:[['He should have taken away.','The sum says add, so the number should get bigger.'],['He should change the ones.','30 is 3 tens. It has no extra ones.']],clue:'Is 30 made of hundreds, tens or ones?',fix:'30 is 3 tens. 5 tens and 3 tens make 8 tens, so the answer is 482.'},
  explain:{ask:'How do you work out 827 − 10 in your head?',say:['10 is 1 ten, so I change only the tens digit.','2 tens become 1 ten.','The answer is 817.'],tool:hto([[8,2,7]],'827')},
 },
 'p2s-md-01':{
  play:[
   {ask:"Here are 3 rows of 5. Add 1 more row.",tool:array(3,5),done:array(4,5),goal:(t:Tool)=>t.kind==='array'&&t.rows===4&&t.cols===5,yes:"The total went from 15 to 20. One more row adds 5.",hint:"Use the Rows button."},
   {ask:"Here are 10 rows of 4. Change it to 9 rows of 4.",tool:array(10,4),done:array(9,4),goal:(t:Tool)=>t.kind==='array'&&t.rows===9&&t.cols===4,yes:"40 became 36. 9 fours is one row of 4 less than 10 fours.",hint:"Take away one row, not one column."},
   {ask:"Make an array of 18 dots, with 3 dots in each row.",tool:array(2,2),done:array(6,3),goal:(t:Tool)=>t.kind==='array'&&t.rows===6&&t.cols===3,yes:"6 rows of 3 make 18. So 6 times 3 is 18.",hint:"Set the columns to 3 first. Then add rows."},
  ],
  outcome:'work out a times-table fact of 2, 3, 4, 5 or 10 from one you know',
  warm:{link:'Times tables are about equal groups.',ask:'There are 3 pairs of socks. How many socks are there?',answer:'6',clue:'A pair is 2. Count in twos.',then:'2 + 2 + 2 = 6.',tool:{kind:'groups',groups:3,size:2,hideValue:true}},
  predict:{ask:'We add one more row of counters. How much does the total grow?',right:'By one whole row.',wrong:'By 1.',why:'A new row brings all its counters, not just one.',look:'Find a fact you know that is close. Then add or take away one whole group.',goal:'work out times-table facts'},
  guide:{title:'One more group',setup:'What is 6 × 5? You already know 5 × 5.',frames:[
   f('Start with what you know. 5 rows of 5 cupcakes make 25.',{kind:'array',rows:5,cols:5},'5 × 5 = 25'),
   f('We need 6 rows, so put in one more row. The new row has 5 cupcakes.',{kind:'array',rows:6,cols:5}),
   f('Add the whole row, not just 1. 25 and 5 make 30.',{kind:'bar',whole:30,parts:[25,5],labels:['5 rows','1 more row']},'6 × 5 = 25 + 5 = 30'),
   f('Turn the picture. 5 rows of 6 also make 30, so 5 times 6 is 30 too.',{kind:'array',rows:5,cols:6},'5 × 6 = 30')]},
  together:{problem:'What is 9 × 3? Use 10 × 3 to help.',steps:[
   {text:'10 is easy, so start there. 10 rows of 3 stickers make 30.',tool:{kind:'array',rows:10,cols:3},math:'10 × 3 = 30'},
   {text:'We want only 9 rows, so one row must go.',tool:{kind:'array',rows:9,cols:3,hideValue:true},ask:{prompt:'How many stickers do we take away?',answer:'3',hint:'Count the stickers in one row.',wrong:{'1':'We remove a whole row, not one sticker.','10':'Each row has 3 stickers. We remove one row.'}}},
   {text:'Now take that row away from 30.',ask:{prompt:'What is 9 × 3?',answer:'27',hint:'Count back from 30.',wrong:{'29':'That takes away just 1. Take away a whole row.','33':'We need fewer rows, so the answer gets smaller.'}}},
   {text:'9 rows of 3 make 27.',math:'9 × 3 = 30 − 3 = 27'},
  ]},
  trap:{story:'Lina knows 5 × 4 = 20. She says 6 × 4 = 21.',tool:{kind:'array',rows:6,cols:4,hideValue:true},right:'She added 1 instead of one more group of 4.',wrong:[['She should add 6.','Look at the new row in the picture. Count how many are in it.'],['She should take away 4.','6 groups are more than 5 groups, so the total grows.']],clue:'How many counters are in the new row?',fix:'One more group of 4: 20 + 4 = 24.'},
  explain:{ask:'Show a friend how to get 3 × 10 from 2 × 10.',say:['2 tens make 20.','3 tens is one more group of 10.','20 and 10 make 30.'],tool:{kind:'array',rows:3,cols:10}},
 },
 'p2s-md-02':{
  play:[
   {ask:"Make 4 equal groups with 3 in each.",tool:{kind:'groups',groups:2,size:2},done:{kind:'groups',groups:4,size:3},goal:(t:Tool)=>t.kind==='groups'&&t.groups===4&&t.size===3,yes:"4 groups of 3 make 12. We write 4 × 3 = 12.",hint:"Set the number of groups first, then how many in each."},
   {ask:"Now share 12 counters equally onto 3 plates.",tool:{kind:'share',total:12,people:3,given:[0,0,0],mode:'share'},done:{kind:'share',total:12,people:3,given:[4,4,4],mode:'share'},goal:(t:Tool)=>t.kind==='share'&&t.given.every(g=>g===4),yes:"Each plate gets 4. The same 3, 4 and 12: we write 12 ÷ 3 = 4.",hint:"Keep giving one to everyone until none are left."},
   {ask:"Do you multiply or divide? Sort the stories.",tool:bins(['Times ×','Share ÷'],['5 bags of 2. How many?','16 for 2 children. Each?','3 vases of 4. How many?','30, with 5 in a box. Boxes?']),done:bins(['Times ×','Share ÷'],['5 bags of 2. How many?','16 for 2 children. Each?','3 vases of 4. How many?','30, with 5 in a box. Boxes?'],[0,1,0,1]),yes:"If we want the total, we multiply. If we know the total and split it, we divide.",hint:"Does the story already tell you how many there are altogether?"},
  ],
  outcome:'choose × or ÷ for a story about equal groups, and work it out',
  warm:{link:'Equal groups can be added.',ask:'What is 4 + 4 + 4?',answer:'12',clue:'Add two of the fours first.',then:'4 + 4 = 8, and 8 + 4 = 12.'},
  predict:{ask:'We know how many groups and how many in each. What can we find?',right:'The total.',wrong:'The number in each group.',why:'We already know the number in each group. Joining the equal groups gives the total.',look:'Ask: do I know the total? If not, multiply. If I do, divide.',goal:'choose times or share for a story'},
  guide:{title:'One picture, two questions',setup:'3 vases have 5 flowers each. Then 15 flowers are put equally into 3 vases.',frames:[
   f('There are 3 vases with 5 flowers each. We want the total.',{kind:'groups',groups:3,size:5,hideValue:true}),
   f('Join the equal groups. 3 groups of 5 make 15. We multiply to find the total.',{kind:'groups',groups:3,size:5},'3 × 5 = 15'),
   f('Now we start with all 15 flowers. We know the total, but not how many go in each vase.',{kind:'share',total:15,people:3,given:[0,0,0],mode:'share',hideValue:true}),
   f('Share them one by one into the 3 vases. Each vase gets 5. We divide.',{kind:'share',total:15,people:3,given:[5,5,5],mode:'share'},'15 ÷ 3 = 5')]},
  together:{problem:'4 bags hold 2 oranges each. Later, the same oranges are shared between 2 boys.',steps:[
   {text:'First find the total. We know the groups and how many in each, so we multiply.',tool:{kind:'groups',groups:4,size:2,hideValue:true},math:'4 × 2 = □'},
   {text:'Count all the oranges in the 4 bags.',ask:{prompt:'How many oranges altogether?',answer:'8',hint:'Count in twos.',wrong:{'6':'That adds 4 and 2. There are 4 bags of 2.'}}},
   {text:'Now the total is known and we share it between 2 boys.',ask:{prompt:'Which number sentence fits?',answer:'8 ÷ 2',choices:['8 ÷ 2','8 × 2','8 − 2'],hint:'Sharing equally splits the total.',wrong:{'8 × 2':'That would make more oranges. We are splitting the 8.','8 − 2':'That takes 2 away once. It does not share between 2 boys.'}}},
   {text:'Deal the oranges out, one to each boy in turn.',tool:{kind:'share',total:8,people:2,given:[0,0],mode:'share',hideValue:true},ask:{prompt:'How many oranges does each boy get?',answer:'4',hint:'Share until none are left.',wrong:{'16':'Each boy gets only part of the 8.'}}},
  ]},
  trap:{story:'Ana has 20 shells to put equally into 5 jars. She works out 20 × 5.',right:'She multiplied, but the total was already known.',wrong:[['She should add 20 and 5.','The 5 is the number of jars, not more shells.'],['She should take away 5.','Taking 5 away once does not fill 5 jars equally.']],clue:'Can one jar hold more shells than she has altogether?',fix:'She shares the total: 20 ÷ 5 = 4 shells in each jar.'},
  explain:{ask:'Tell a friend how one picture of 2 plates with 6 grapes shows both × and ÷.',say:['2 groups of 6 make 12, so I can multiply.','12 shared onto 2 plates gives 6 each, so I can divide.','Both use the same picture.'],tool:{kind:'groups',groups:2,size:6}},
 },
 'p2s-md-03':{
  play:[
   {ask:"Share 15 counters equally among 3 children.",tool:{kind:'share',total:15,people:3,given:[0,0,0],mode:'share'},done:{kind:'share',total:15,people:3,given:[5,5,5],mode:'share'},goal:(t:Tool)=>t.kind==='share'&&t.given.every(g=>g===5),yes:"15 shared by 3 gives 5 each. We write 15 ÷ 3 = 5.",hint:"Keep giving one to everyone until none are left."},
   {ask:"Now you have 16 counters. Make groups of 2 until none are left.",tool:{kind:'share',total:16,people:8,given:[],mode:'group',size:2},done:{kind:'share',total:16,people:8,given:[2,2,2,2,2,2,2,2],mode:'group',size:2},goal:(t:Tool)=>t.kind==='share'&&t.given.length===8,yes:"You made 8 groups of 2. We write 16 ÷ 2 = 8.",hint:"Tap Make a group of 2 again and again."},
   {ask:"24 pencils are shared by 4 pupils. Build the number sentence.",tool:cards(['4','=','24','6','÷']),done:cards(['24','÷','4','=','6']),yes:"24 ÷ 4 = 6. The total comes first, then what we share it by.",hint:"Which number is all the pencils? Put it first."},
  ],
  outcome:'write a sharing or grouping story with ÷ and find the answer',
  warm:{link:'Division is about fair shares.',ask:'Share 8 sweets equally between 2 children. How many does each get?',answer:'4',clue:'Give one to each child until none are left.',then:'4 and 4 make 8, so each child gets 4.',tool:{kind:'share',total:8,people:2,given:[0,0],mode:'share',hideValue:true}},
  predict:{ask:'In a ÷ sentence, which number do we write first?',right:'The total we start with.',wrong:'The number of friends.',why:'We start with the whole amount, then say how to split it. Swapping them asks a different question.',look:'Find the total and write it first. Then write what you split it by.',goal:'write and solve division sentences'},
  guide:{title:'Total first',setup:'Jon has 20 marbles. He puts 5 in each bag. How many bags does he fill?',frames:[
   f('Jon starts with 20 marbles. This is the total, so it goes first.',{kind:'share',total:20,people:4,given:[],mode:'group',size:5},'20'),
   f('He makes one group of 5. There are 15 marbles left.',{kind:'share',total:20,people:4,given:[5],mode:'group',size:5},'20 − 5 = 15'),
   f('He keeps making groups of 5 until none are left. He fills 4 bags.',{kind:'share',total:20,people:4,given:[5,5,5,5],mode:'group',size:5}),
   f('We write 20 divided by 5 equals 4. The total comes first.',{kind:'array',rows:4,cols:5},'20 ÷ 5 = 4')]},
  together:{problem:'18 cards are shared equally between 2 players. How many cards does each get?',steps:[
   {text:'Find the total first, because it starts the number sentence. There are 18 cards.',tool:{kind:'share',total:18,people:2,given:[0,0],mode:'share',hideValue:true}},
   {text:'The cards are split between the players.',ask:{prompt:'Which sentence fits the story?',answer:'18 ÷ 2',choices:['18 ÷ 2','2 ÷ 18','18 − 2'],hint:'Which number is the total?',wrong:{'2 ÷ 18':'That says there are only 2 cards.','18 − 2':'That takes 2 cards away just once.'}}},
   {text:'Think of 2 equal piles that make 18.',ask:{prompt:'How many cards does each player get?',answer:'9',hint:'2 times what makes 18?',wrong:{'16':'That is 18 take away 2. Share the cards into 2 equal piles.'}}},
   {text:'Each player gets 9, because 9 and 9 make 18.',math:'18 ÷ 2 = 9'},
  ]},
  trap:{story:'40 pupils sit 10 at each table. Mei writes 10 ÷ 40.',right:'She did not put the total first.',wrong:[['She should write 40 − 10.','That takes away one table only. We need equal groups.'],['She should write 40 × 10.','That would give far more pupils than we have.']],clue:'Which number is everything we start with?',fix:'40 ÷ 10 = 4 tables.'},
  explain:{ask:'Tell a story for 12 ÷ 3 to a friend.',say:['I have 12 pencils and 3 friends.','I share them equally.','Each friend gets 4 pencils, so 12 ÷ 3 = 4.'],tool:{kind:'groups',groups:3,size:4}},
 },
 'p2s-md-04':{
  play:[
   {ask:"Turn this array of 3 rows of 5.",tool:array(3,5),done:array(5,3),goal:(t:Tool)=>t.kind==='array'&&t.rows===5&&t.cols===3,yes:"Now it is 5 rows of 3, still 15 dots. So 3 × 5 and 5 × 3 are both 15.",hint:"Look for the button that turns it."},
   {ask:"Which facts belong to the picture of 2 rows of 6?",tool:bins(['In the family','Not in it'],['2 × 6 = 12','12 ÷ 2 = 6','6 ÷ 12 = 2','12 ÷ 6 = 2','6 − 2 = 4']),done:bins(['In the family','Not in it'],['2 × 6 = 12','12 ÷ 2 = 6','6 ÷ 12 = 2','12 ÷ 6 = 2','6 − 2 = 4'],[0,0,1,0,1]),yes:"A family uses 2, 6 and 12 with × and ÷. In ÷ facts the total, 12, comes first.",hint:"Picture 2 rows of 6. How many is that altogether?"},
   {ask:"Use 5, 6 and 30 to build one ÷ fact.",tool:cards(['5','=','30','6','÷']),done:cards(['30','÷','5','=','6']),goal:(t:Tool)=>t.kind==='hands'&&t.mode==='order'&&['30÷5=6','30÷6=5'].includes(t.cards.join('')),yes:"The total, 30, goes first. The other two numbers can swap places to make the second ÷ fact.",hint:"Which number is the total? Put it first."},
  ],
  outcome:'write two × facts and two ÷ facts from one picture',
  warm:{link:'Fact families start with a times fact.',ask:'What is 2 × 5?',answer:'10',clue:'Think of 2 hands with 5 fingers each.',then:'5 + 5 = 10.',tool:{kind:'array',rows:2,cols:5,hideValue:true}},
  predict:{ask:'We turn an array on its side. Does the number of counters change?',right:'No. It stays the same.',wrong:'Yes. It gets bigger.',why:'Turning only swaps rows and columns. No counter is added or taken.',look:'Find the total and the two numbers that make it. The total goes first in a ÷ fact.',goal:'write a whole fact family'},
  together:{problem:'Muffins sit in 4 rows of 5. Write the fact family.',tool:{kind:'array',rows:4,cols:5,hideValue:true},steps:[
   {text:'Start with rows times muffins in a row. This gives the total.',tool:{kind:'array',rows:4,cols:5},math:'4 × 5 = 20'},
   {text:'Turn the tray. Now there are 5 rows of 4, with the same muffins.',tool:{kind:'array',rows:5,cols:4},math:'5 × 4 = 20'},
   {text:'Now share all 20 muffins into 4 equal rows.',tool:{kind:'array',rows:4,cols:5,hideValue:true},ask:{prompt:'What is 20 ÷ 4?',answer:'5',hint:'Count the muffins in one row.',wrong:{'16':'We are sharing, not taking away.'}}},
   {text:'One fact is left. Share the same muffins into 5 equal rows.',ask:{prompt:'Which is the fourth fact?',answer:'20 ÷ 5 = 4',choices:['20 ÷ 5 = 4','5 ÷ 20 = 4','4 ÷ 5 = 20'],hint:'The total goes first.',wrong:{'5 ÷ 20 = 4':'This starts with 5. A share starts with all 20.','4 ÷ 5 = 20':'The total, 20, must come first.'}}},
  ]},
  trap:{story:'For 2 rows of 8, Dev writes 8 ÷ 16 = 2.',tool:{kind:'array',rows:2,cols:8},right:'The total must come first in a division fact.',wrong:[['8 and 2 should be added.','The picture shows equal rows, so we use times and divide.'],['16 is not in this family.','Count the counters. 16 is the total of the family.']],clue:'What are we splitting into rows?',fix:'16 ÷ 8 = 2 and 16 ÷ 2 = 8.'},
  explain:{ask:'Show a friend the four facts for 3 rows of 10.',say:['3 × 10 = 30 and 10 × 3 = 30.','30 ÷ 3 = 10 and 30 ÷ 10 = 3.','They all use 3, 10 and 30.'],tool:{kind:'array',rows:3,cols:10}},
 },
 'p2s-frac-01':{
  play:[
   {ask:"Cut the bar into 4 equal pieces. Shade 1 of them.",tool:cut('bar',2,0),done:cut('bar',4,1),yes:"All 4 pieces are the same size. The shaded piece is 1 quarter.",hint:"Tap More pieces until you have 4."},
   {ask:"Cut the circle into 8 equal pieces. Shade 5 of them.",tool:cut('circle',4,1),done:cut('circle',8,5),yes:"5 of 8 equal pieces are shaded. That is 5 eighths.",hint:"Set the pieces first, then shade."},
   {ask:"Show 2 thirds on the bar.",tool:cut('bar',5,1),done:cut('bar',3,2),yes:"The bar has 3 equal pieces and 2 are shaded. That is 2 thirds.",hint:"Thirds means the whole has how many equal pieces?"},
  ],
  outcome:'check that parts are equal, and name the shaded fraction of a whole',
  warm:{link:'Fractions start with fair shares.',ask:'Share 10 grapes equally between 2 children. How many does each get?',answer:'5',clue:'Give one to each child in turn.',then:'5 and 5 make 10, so each gets 5.',tool:{kind:'share',total:10,people:2,given:[0,0],mode:'share',hideValue:true}},
  predict:{ask:'This bar has 3 pieces. Is the shaded piece one third?',right:'No. The pieces are not equal.',wrong:'Yes. It is 1 of 3 pieces.',why:'Fractions need equal parts. Here one piece is much bigger than the others, so counting pieces is not enough.',look:'First check that every part is the same size. Then count.',goal:'name equal parts of a whole'},
  guide:{title:'Equal parts first',setup:'A cereal bar is cut into pieces. What fraction is shaded?',frames:[
   f('Look at this bar. It has 3 pieces, but they are not the same size. We cannot call one piece a third.',bar('A bar cut into one big piece and two small pieces',[10,15],[0])),
   f('Now the same bar is cut into 5 equal pieces. Each piece is one fifth.',bar('A bar cut into 5 equal pieces',[4,8,12,16],[])),
   f('2 pieces are shaded. That is 2 of the 5 equal pieces.',bar('A bar cut into 5 equal pieces with 2 shaded',[4,8,12,16],[0,1])),
   f('We call it two fifths. The 5 counts all equal pieces. The 2 counts shaded pieces.',{kind:'fractions',denominators:[5],shaded:[2]},'2/5')]},
  together:{problem:'A ribbon is cut into 7 equal pieces. 3 pieces are blue. What fraction is blue?',tool:{kind:'fractions',denominators:[7],shaded:[3],hideValue:true},steps:[
   {text:'Check first: all the pieces are the same size, so we may use a fraction.'},
   {text:'The bottom number tells how many equal pieces make the whole ribbon.',ask:{prompt:'What is the bottom number?',answer:'7',hint:'Count every piece, blue or not.',wrong:{'4':'That counts only the pieces that are not blue.','3':'That counts only the blue pieces.'}}},
   {text:'The top number tells how many pieces we are talking about, the blue ones.',ask:{prompt:'What fraction is blue?',answer:'3/7',choices:['3/7','3/4','7/3'],hint:'Blue pieces on top, all pieces below.',wrong:{'3/4':'4 is only the pieces that are not blue.','7/3':'The numbers are upside down.'}}},
   {text:'3 of the 7 equal pieces are blue, so it is three sevenths.',math:'3/7'},
  ]},
  trap:{story:'Sam says the shaded part of this bar is 1/2.',tool:bar('A bar cut into two pieces of different sizes, the small one shaded',[6],[0]),right:'The two pieces are not equal.',wrong:[['He should say 2/1.','Turning the numbers over does not fix it. Compare the two pieces.'],['He should say 1/1.','1/1 would mean the whole bar is shaded.']],clue:'Would two children be happy with these two pieces?',fix:'Halves must be equal. This shaded piece is smaller than half.'},
  explain:{ask:'Teach a friend what 3/4 of a bar means.',say:['The bar is cut into 4 equal pieces.','I take 3 of them.','That is three quarters.'],tool:{kind:'fractions',denominators:[4],shaded:[3]}},
 },
 'p2s-frac-02':{
  play:[
   {ask:"Show the fraction 3/4 on the circle.",tool:cut('circle',2,0),done:cut('circle',4,3),yes:"The bottom 4 is all the equal pieces. The top 3 is the shaded ones.",hint:"The bottom number tells you how many pieces to cut."},
   {ask:"Shade the whole bar, using sevenths.",tool:cut('bar',4,1),done:cut('bar',7,7),yes:"7 of 7 pieces is 7/7. When top and bottom match, it is 1 whole.",hint:"Make 7 equal pieces. How many make the whole bar?"},
   {ask:"Match the words to the fraction.",tool:bins(['2/5','5/8','1/4','4/5'],['five eighths','two fifths','four fifths','one quarter']),done:bins(['2/5','5/8','1/4','4/5'],['five eighths','two fifths','four fifths','one quarter'],[1,0,3,2]),yes:"We read the top number first, then name the size of the pieces.",hint:"Fifths means 5 at the bottom. Quarter means 4 at the bottom."},
  ],
  outcome:'read a fraction aloud and write it with the right top and bottom numbers',
  warm:{link:'You know how to name one equal part.',ask:'A circle has 4 equal parts. 1 part is shaded. What do we call it?',answer:'one quarter',choices:['one quarter','one half','one third'],clue:'Count all the equal parts.',then:'1 of 4 equal parts is one quarter.',tool:pie(4,1)},
  predict:{ask:'This pizza has 6 equal slices. Which number goes at the bottom?',right:'All 6 slices.',wrong:'Only the unshaded slices.',why:'The bottom number counts every equal part in the whole, shaded or not.',look:'Count all the equal parts for the bottom. Count the shaded parts for the top.',goal:'read and write fractions'},
  guide:{title:'Top and bottom numbers',setup:'A pizza is cut into 6 equal slices. 5 have cheese, shown shaded. What fraction has cheese?',frames:[
   f('Here is one whole pizza with 6 equal slices.',pie(6,0)),
   f('Write the bottom number first. Count every slice. There are 6.',pie(6,0),'□/6'),
   f('Now count the cheese slices. There are 5. This goes on top.',pie(6,5),'5/6'),
   f('Read the top, then the parts. We say five sixths.',pie(6,5),'5/6'),
   f('All 6 slices would be six sixths. That is the whole pizza.',pie(6,6),'6/6 = 1')]},
  together:{problem:'A cake has 8 equal pieces. 3 have a cherry, shown shaded.',tool:pie(8,3),steps:[
   {text:'Count every piece for the bottom number: there are 8. So we are counting eighths.',math:'□/8'},
   {text:'Count the pieces with a cherry for the top number.',ask:{prompt:'Which fraction has cherries?',answer:'3/8',choices:['3/8','3/5','8/3'],hint:'Top: cherry pieces. Bottom: all pieces.',wrong:{'3/5':'5 is only the pieces without cherries.','8/3':'All the pieces go at the bottom.'}}},
   {text:'We read it as three eighths. Now count the pieces without a cherry.',ask:{prompt:'What fraction has no cherry?',answer:'5/8',hint:'The whole is still the same 8 pieces.',wrong:{'5/3':'The bottom number is all the pieces.'}}},
   {text:'3 eighths and 5 eighths make the whole cake.',math:'3/8 + 5/8 = 8/8'},
  ]},
  trap:{story:'Ivan writes 2/3 for this circle: 2 slices shaded, 3 not shaded.',tool:pie(5,2),right:'He put only the unshaded slices at the bottom.',wrong:[['He should write 5/2.','All the slices belong at the bottom, not the top.'],['He should write 3/5.','3 is the number of slices that are not shaded.']],clue:'How many slices make the whole circle?',fix:'There are 5 equal slices and 2 are shaded: 2/5, two fifths.'},
  explain:{ask:'Explain what the two numbers in 4/9 tell us.',say:['The 9 means the whole has 9 equal parts.','The 4 means we count 4 of them.','We say four ninths.'],tool:{kind:'fractions',denominators:[9],shaded:[4]}},
 },
 'p2s-frac-03':{
  play:[
   {ask:"1 half is shaded. Cut the bar into 5 pieces, with 1 shaded.",tool:cut('bar',2,1),done:cut('bar',5,1),yes:"The shaded piece shrank. 1 fifth is smaller than 1 half.",hint:"Tap More pieces and watch the shaded piece."},
   {ask:"Keep 1 piece shaded. Find the fewest pieces that make it smaller than 1 third.",tool:cut('bar',2,1),done:cut('bar',4,1),yes:"At 3 pieces it is exactly 1 third. At 4 pieces it is smaller: 1/4 < 1/3.",hint:"Stop at 3 pieces and look. Then add one more."},
   {ask:"Put the pieces in order, smallest first.",tool:cards(['1/5','1/2','1/10','1/3'],['Smallest','Biggest']),done:cards(['1/10','1/5','1/3','1/2'],['Smallest','Biggest']),yes:"More cuts make smaller pieces. So 1/10 is smallest and 1/2 is biggest.",hint:"Which whole was cut into the most pieces?"},
  ],
  outcome:'say which of two unit fractions is bigger, and use > or <',
  warm:{link:'First, name one equal part.',ask:'A strip has 6 equal parts. 1 is shaded. Which fraction is shaded?',answer:'1/6',choices:['1/6','1/5','6/1'],clue:'Count all the parts, not only the white ones.',then:'1 of 6 equal parts is 1/6.',tool:{kind:'fractions',denominators:[6],shaded:[1],hideValue:true}},
  predict:{ask:'Two equal strips are cut into halves and quarters. Which piece is longer?',right:'The half.',wrong:'The quarter, as 4 is more than 2.',why:'Cutting the same whole into more parts makes each part smaller.',look:'Picture the same whole cut both ways. Fewer cuts give bigger pieces.',goal:'compare one-part fractions'},
  guide:{title:'More pieces, smaller pieces',setup:'Compare 1/3 and 1/6. Which is bigger?',frames:[
   f('Take two strips of the same length. Cut one into 3 equal parts and one into 6.',{kind:'fractions',denominators:[3,6],shaded:[0,0],hideValue:true}),
   f('Shade one part of each. The third is longer than the sixth.',{kind:'fractions',denominators:[3,6],shaded:[1,1]}),
   f('6 people sharing get smaller pieces than 3 people sharing. So the bigger bottom number means a smaller part.',{kind:'fractions',denominators:[3,6],shaded:[1,1]}),
   f('So one third is greater than one sixth. The open side of the sign faces the third.',{kind:'fractions',denominators:[3,6],shaded:[1,1]},'1/3 > 1/6')]},
  together:{problem:'Compare 1/10 and 1/7. The two ropes were the same length.',tool:{kind:'fractions',denominators:[10,7],shaded:[1,1],hideValue:true},steps:[
   {text:'Each takes 1 part. So we only ask which rope was cut into fewer parts.'},
   {text:'One rope is cut into 10 parts and the other into 7.',ask:{prompt:'Which piece is bigger?',answer:'1/7',choices:['1/10','1/7'],hint:'Fewer parts means bigger parts.',wrong:{'1/10':'10 parts from the same rope must be shorter parts.'}}},
   {text:'Now write the sign. The open side faces the bigger fraction.',math:'1/10 □ 1/7',ask:{prompt:'Which sign goes in the box?',answer:'<',choices:['<','>'],hint:'Is the first fraction smaller or bigger?',wrong:{'>':'That says 1/10 is bigger. 10 cuts make shorter pieces than 7.'}}},
   {text:'One tenth is less than one seventh.',math:'1/10 < 1/7'},
  ]},
  trap:{story:'Hana says 1/9 is bigger than 1/2 because 9 is bigger than 2.',tool:{kind:'fractions',denominators:[9,2],shaded:[1,1],hideValue:true},right:'She compared the number of cuts, not the size of a piece.',wrong:[['They are the same, as both take 1 piece.','One piece each, but the pieces are not the same size.'],['She should add 1 and 9.','Adding does not show how long a piece is.']],clue:'Would you want to share a cake with 9 people or with 2?',fix:'More parts means smaller pieces: 1/9 < 1/2.'},
  explain:{ask:'Why is 1/4 bigger than 1/8? Explain it with a pizza.',say:['Both pizzas are the same size.','Cutting into 4 gives fewer, bigger slices than cutting into 8.','So 1/4 is bigger.'],tool:{kind:'fractions',denominators:[4,8],shaded:[1,1]}},
 },
};
export default lessons;
