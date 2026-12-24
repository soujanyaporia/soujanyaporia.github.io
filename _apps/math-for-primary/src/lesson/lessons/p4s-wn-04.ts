import {box,brace,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cards,lines} from './shared-bignumbers';

/**
 * Read and write to 100 000. The idea: a comma splits the thousands from the rest; read each group, saying “thousand” in between.
 * What children get wrong: writing what they hear, so “eighteen thousand and six” loses its zeros (18,6 or 18,600).
 */
/** Digit cards with the comma after `cut` digits. Each side is braced once the comma is in the right place. */
const split=(n:string,cut:number,named=cut===n.length-3):Picture=>{const x=(i:number)=>80-(n.length*22+8)/2+22*i+11+(i>=cut?8:0);return [...n.split('').map((d,i)=>box(`d${i}`,x(i),36,20,28,named?i<cut?'sky':'lime':'white',d,{size:18,line:true})),text('com',x(cut)-15,56,',',18,'red'),...(named?[brace('bt',x(0)-10,x(cut-1)+10,56,'thousand',{size:9,fill:'blue'}),brace('br',x(cut)-10,x(n.length-1)+10,56,'the rest',{size:9,fill:'green'})]:[])];};
const groups=(th:string,rest:string,words:string[]=[]):Picture=>[box('th',48,32,48,28,'sky',th,{size:17}),text('cm',80,44,',',16),box('re',112,32,48,28,'lime',rest,{size:17}),text('t',80,64,words[0]??'',9,'blue'),text('r',80,79,words[1]??'',9,'green')];
const home:Picture=[box('zt',48,70,44,28,'pale','',{flat:true,line:true}),box('zr',112,70,44,28,'pale','',{flat:true,line:true}),text('lt',48,49,'thousands',9,'blue'),text('lr',112,49,'the rest',9,'green'),...cards('c',['420','006','42','6'],16,{w:36,size:12})];
const words=(list:string[],size=11):Picture=>lines('w',list,{size});
const lesson:FlowLesson={
 can:'read and write any number up to 100,000',
 beats:[
  {k:'slide',say:'Slide the comma to leave 3 digits on its right.',min:1,max:4,start:4,goal:2,pic:v=>split('42006',v,v===2),off:v=>`Now ${5-v} ${v===4?'digit is':'digits are'} on the right. We need 3.`,after:'42 thousand, and then 6. Forty-two thousand and six.',hint:'Count three digits from the right end.'},
  {k:'tap',say:'Tap every digit that counts thousands.',pic:split('35482',2,false),hit:['d0','d1','d2','d3','d4'],ok:['d0','d1'],wrong:'Three digits after the comma are the rest. Look before the comma.',then:split('35482',2),after:'35 is read first, then “thousand”, then 482.',hint:'They sit in front of the comma.'},
  {k:'choose',say:'How do you read this number?',pic:split('35482',2),options:[{t:'thirty-five thousand four hundred and eighty-two',ok:true},{t:'three five four eight two',why:'That reads the digits one by one. Read each group as a number.'},{t:'three hundred and fifty-four thousand and eighty-two',why:'Only the digits before the comma count thousands. How many are there?'}],after:'Read the group, say “thousand”, then read the rest.',hint:'What is the number before the comma?'},
  {k:'drag',say:'Drag to make forty-two thousand and six.',pic:home,move:['c0','c1','c2','c3'],into:{zt:['c2'],zr:['c1']},wrong:'The rest always needs 3 digits. How many thousands did you hear?',then:groups('42','006',['forty-two thousand','and six']),after:'42 thousands, then 006. The two zeros fill the empty places.',hint:'The box for the rest takes exactly 3 digits.'},
  {k:'choose',story:'Ben writes “eighteen thousand and six” as 18,600.',say:'What is wrong?',pic:groups('18','600'),options:[{t:'He put the 6 in the hundreds place',ok:true},{t:'He should not use a comma',why:'The comma is fine. Read his number aloud. What do you hear?'},{t:'Nothing is wrong',why:'Read 18,600 aloud. Do you hear “six hundred” or “six”?'}],then:groups('18','006',['eighteen thousand','and six']),after:'18,600 says six hundred. Six ones is written 006.',hint:'Which place should the 6 be in?'},
  {k:'type',say:'Write it: fifty-nine thousand two hundred and one.',pic:groups('?','?',['fifty-nine thousand','two hundred and one']),answer:'59201',wrong:{'5920':'The rest needs 3 digits: hundreds, tens, ones.','59021':'Two hundred goes in the hundreds place.','592001':'Do not write 200 and 1 side by side. Make one group of 3.'},then:groups('59','201',['fifty-nine thousand','two hundred and one']),after:'59, then 201. No tens, so a 0 sits there.',hint:'First the thousands, then exactly 3 digits.'},
  {k:'type',say:'Write it: seventy thousand and forty.',pic:groups('?','?',['seventy thousand','and forty']),answer:'70040',wrong:{'7040':'That is seven thousand. Seventy thousand needs 70 first.','70400':'That says four hundred. Forty is 040.','700040':'The rest has only 3 digits.'},then:groups('70','040',['seventy thousand','and forty']),after:'70 thousands, then 040.',hint:'There are no hundreds and no ones.'},
  {k:'many',say:'Tap every number that needs a 0 as hundreds.',cards:['12,045','12,450','60,008','8,700','31,090'],ok:[0,2,4],wrong:{1:'12,450 has 4 hundreds.',3:'8,700 has 7 hundreds.'},after:'When you hear no “hundred”, write 0 in the hundreds place.',hint:'Look at the first digit after the comma.'},
  {k:'choose',say:'Which words match this number?',pic:split('40206',2),options:[{t:'forty thousand two hundred and six',ok:true},{t:'forty-two thousand and six',why:'The thousands group is 40, not 42.'},{t:'four thousand two hundred and six',why:'There are two digits before the comma: 40.'}],after:'40 thousand, then 206.',hint:'Read what is before the comma first.'},
  {k:'type',story:'A screen at the stadium says nine thousand and seventy-five people came.',say:'Write that number.',pic:words(['nine thousand','and seventy-five']),answer:'9075',wrong:{'975':'The hundreds place needs a 0.','90075':'That is ninety thousand.','900075':'The rest needs only 3 digits after the 9.'},then:split('9075',1),after:'9,075. One digit for thousands, three for the rest.',hint:'9, then exactly 3 digits.'},
  {k:'type',say:'How many thousands are in eighty-three thousand and nine?',pic:words(['eighty-three thousand','and nine']),answer:'83',wrong:{'8':'Read the whole thousands group, not just the first digit.','83009':'That is the whole number. How many thousands?','3':'The thousands group is two digits here.'},then:split('83009',2),after:'83 thousands. The number is 83,009.',hint:'It is the number said before “thousand”.'},
 ],
 film:{scenes:[
  {say:'Aisha reads this as four, two, zero, zero, six. There is a better way.',pic:split('42006',2,false).filter(s=>s.id!=='com')},
  {say:'Count three digits from the right, and put a comma there.',pic:split('42006',4,false),then:split('42006',2)},
  {say:'Read the front group, say thousand, then read the rest: forty two thousand and six.',pic:split('42006',2),then:groups('42','006',['forty-two thousand','and six'])},
  {say:'Now write seventeen thousand and thirty. What goes after the comma?',pic:groups('17','?',['seventeen thousand','and thirty']),ask:{options:['0 3 0','3 0','3 0 0'],ok:0,no:{1:'The group after the comma always holds three digits.',2:'That would be three hundred. Thirty has no hundreds.'}}},
  {say:'Zero three zero. The zeros save the empty places.',pic:groups('17','?',['seventeen thousand','and thirty']),then:groups('17','030',['seventeen thousand','and thirty'])},
  {say:'Try one more. Ben writes eight thousand and five as eight, comma, five. Is he right?',pic:groups('8','5',['eight thousand','and five']),ask:{options:['He needs two zeros','He is right'],ok:0,no:{1:'Only one digit is after the comma. How many places should be there?'}}},
  {say:'He needs zero zero five. Three places after the comma, every time.',pic:groups('8','5',['eight thousand','and five']),then:groups('8','005',['eight thousand','and five'])},
  {say:'Remember: thousands, comma, then three digits.',pic:split('63518',2,false),then:split('63518',2)},
 ]},
};
export default lesson;
