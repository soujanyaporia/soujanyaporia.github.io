import type {FlowLesson} from '../types';
import base,{grouped,three} from './p5s-wn-01';
import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import {cards,work} from './shared-bignumbers';

/** Twin of p5s-wn-01: same film, its own numbers. The idea: groups of three, every group filled. */
const home:Picture=[box('zm',34,70,40,26,'pale','',{flat:true,line:true}),box('zt',80,70,40,26,'pale','',{flat:true,line:true}),box('zo',126,70,40,26,'pale','',{flat:true,line:true}),text('lm',34,49,'million',8,'red'),text('lt',80,49,'thousand',8,'blue'),text('lo',126,49,'ones',8,'green'),...cards('c',['050','2','006','50','6'],18,{w:30,size:11})];
const lesson:FlowLesson={
 ...base,
 can:'read and write numbers up to 10 million, zeros and all',
 beats:[
  {k:'slide',say:'Slide to cut this number into groups from the right.',min:1,max:5,start:5,goal:3,pic:v=>grouped('2273096',v),off:v=>`Groups of ${v}. A comma goes every three digits.`,after:'2 million, 273 thousand and 96.',hint:'Three digits in each group.'},
  {k:'tap',say:'Tap every digit in the thousands group.',pic:grouped('1010065',3,false),hit:['d0','d1','d2','d3','d4','d5','d6'],ok:['d1','d2','d3'],wrong:'The thousands group sits between the two commas.',then:grouped('1010065'),after:'The thousands group is 010: ten thousand.',hint:'The middle group.'},
  {k:'drag',say:'Make two million, fifty thousand and six.',pic:home,move:['c0','c1','c2','c3','c4'],into:{zm:['c1'],zt:['c0'],zo:['c2']},wrong:'The thousands and ones groups need exactly 3 digits.',then:three('2','050','006',['2,050,006']),after:'2,050,006. The zeros fill the gaps.',hint:'Which cards have three digits?'},
  {k:'choose',story:'Hafiz must write “two million and six thousand”. He writes 2,6,000.',say:'What went wrong?',pic:three('2','6','000'),options:[{t:'The thousands group needs 3 digits',ok:true},{t:'He should write thousands first',why:'Millions are biggest, so they come first.'},{t:'He should not write the 000',why:'The ones group holds its place with 000.'}],then:three('2','006','000',['2,006,000']),after:'2,006,000.',hint:'Count the digits in his middle group.'},
  {k:'type',say:'Write 634 thousand, seven hundred and forty-seven.',pic:three('','?','?',['634 thousand','and 747']),answer:'634747',wrong:{'634000747':'The thousands and ones groups sit side by side.','63447':'The ones group needs 747.'},then:three('','634','747',['634,747']),after:'634,747. There are no millions.',hint:'Two groups of three.'},
  {k:'choose',say:'Which words say 2,273,096?',pic:grouped('2273096'),options:[{t:'two million, two hundred and seventy-three thousand and ninety-six',ok:true},{t:'two million, 273 thousand and nine hundred and six',why:'The ones group is 096: ninety-six.'},{t:'twenty-two million, seventy-three thousand and ninety-six',why:'The million group is just the first 2.'}],after:'096 is read as ninety-six.',hint:'Read one group at a time.'},
  {k:'type',say:'Write five hundred and ninety-one thousand, five hundred and fifty-seven.',pic:three('','?','?',['591 thousand','and 557']),answer:'591557',wrong:{'59157':'The ones group is 557.','591000557':'Put the two groups side by side.'},then:three('','591','557',['591,557']),after:'591,557.',hint:'591, then 557.'},
  {k:'type',say:'Write three million, four thousand and twenty.',pic:three('?','?','?',['three million','four thousand','and twenty']),answer:'3004020',wrong:{'3420':'Every group needs 3 digits.','3004200':'Twenty is 020, not 200.','34020':'Fill the thousands group: 004.'},then:three('3','004','020',['3,004,020']),after:'3,004,020.',hint:'004, then 020.'},
  {k:'many',say:'Tap every number with a 0 in its hundreds place.',cards:['2,273,096','591,557','1,010,065','3,004,020','634,747'],ok:[0,2,3],wrong:{1:'591,557 has 5 hundreds.',4:'634,747 has 7 hundreds.'},after:'The ones group starts with its hundreds digit.',hint:'Look just after the last comma.'},
  {k:'choose',say:'Which is the biggest?',pic:work(['980,000','1,010,000','999,999'],12),options:[{t:'1,010,000',ok:true},{t:'980,000',why:'980,000 has no millions.'},{t:'999,999',why:'It is 1 short of a million.'}],after:'Any number with a million beats any number without.',hint:'Count the digits.'},
  {k:'type',story:'A library says it has four million and nine hundred books.',say:'Write that number.',pic:three('?','?','?',['four million','nine hundred']),answer:'4000900',wrong:{'4900000':'That is nine hundred thousand. Nine hundred goes in the ones.','4900':'Millions need two more groups of 3.','4000009':'Nine hundred is 900.'},then:three('4','000','900',['4,000,900']),after:'4,000,900. The thousands group is 000.',hint:'No thousands at all.'},
 ],
};
export default lesson;
