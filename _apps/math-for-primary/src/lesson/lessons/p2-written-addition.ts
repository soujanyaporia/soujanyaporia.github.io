import {box} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {adding,sum,taking} from './shared-numbers';

/**
 * Add three-digit numbers in columns. The idea: the little 1 is a real block, the ten ones that moved house.
 * What children miss: forgetting the carried 1, or squeezing two digits into one box.
 */
const A=adding(258,164),F=adding(367,255),G=adding(445,338),H=adding(576,287);
const run=(a:number,b:number,f=adding(a,b))=>(v:number):Picture=>sum(a,b,'+',f[v]);
const lesson:FlowLesson={
 can:'add three-digit numbers in columns, carrying every new ten and hundred',
 beats:[
  {k:'slide',say:'Slide to add one column at a time.',min:0,max:3,start:0,goal:3,pic:run(258,164,A),off:v=>v===0?'Slide to start with the ones.':v===1?'Ones are done. Now the tens.':'Now the hundreds.',after:'Ten ones became a ten. Ten tens became a hundred. 422.',hint:'Slide all the way.'},
  {k:'tap',say:'445 + 338. Tap the top digit you start with.',pic:sum(445,338,'+',G[0]),hit:['ca2','ca1','ca0'],ok:['ca0'],wrong:{ca2:'A new ten or hundred would arrive after you wrote it.',ca1:'The ones may send a new ten here. Do them first.'},then:sum(445,338,'+',G[1]),after:'Start at the ones, so new tens can join the tens.',hint:'Which place can send something left?'},
  {k:'type',say:'5 + 8 = 13 ones. Which digit goes under ones?',pic:sum(445,338,'+',G[0]),answer:'3',wrong:{'13':'One box, one digit. 10 ones move to the tens.','1':'That 1 is the new ten. It goes to the tens.'},then:sum(445,338,'+',G[1]),after:'Write 3. The ten goes to the tens column.',hint:'13 is 1 ten and 3 ones.'},
  {k:'type',say:'Now the tens digit. Do not forget anything!',pic:sum(445,338,'+',G[1]),answer:'8',wrong:{'7':'4 and 3 make 7. There is also the little 1.'},then:sum(445,338,'+',G[2]),after:'4 + 3 + 1 = 8 tens.',hint:'Count the blue sticks.'},
  {k:'type',say:'What is 445 + 338?',pic:sum(445,338,'+',G[2]),answer:'783',wrong:{'773':'You left out the carried ten.','7713':'Ten ones must move to the tens.'},then:sum(445,338,'+',G[3]),after:'783. The hundreds are 4 and 3, which make 7.',hint:'Add the hundreds.'},
  {k:'choose',story:'Ben works out 367 + 255 and writes 512.',say:'What went wrong?',pic:sum(367,255,'+',F[0]),options:[{t:'He forgot both carried 1s',ok:true},{t:'He took away',why:'512 is more than 367, so he did add something.'},{t:'He started at the ones',why:'That is the right place to start.'}],then:sum(367,255,'+',F[3]),after:'With both little 1s, the answer is 622.',hint:'7 and 5 make more than 9.'},
  {k:'slide',say:'Slide through 576 + 287. Watch the swaps.',min:0,max:3,start:0,goal:3,pic:run(576,287,H),off:()=>'Keep going until all columns are done.',after:'6 + 7 = 13, 7 + 8 + 1 = 16, 5 + 2 + 1 = 8. 863.',hint:'Slide to the end.'},
  {k:'choose',say:'Which sum makes a new hundred?',options:[{t:'153 + 264',ok:true},{t:'153 + 236',why:'5 tens and 3 tens make 8 tens. Not ten.'},{t:'147 + 228',why:'Ones make a new ten, but the tens stay under ten.'}],pic:[box('q',80,45,120,30,'pale','10 tens → 1 hundred',{size:11,flat:true})],after:'5 tens and 6 tens make 11 tens: one new hundred.',hint:'Add the tens digits.'},
  {k:'tap',say:'164 + 253. Tap the top digit where ten tens happen.',pic:sum(164,253,'+',adding(164,253)[0]),hit:['ca2','ca1','ca0'],ok:['ca1'],wrong:{ca0:'4 and 3 make 7 ones. No new ten.',ca2:'1 and 2 are small. Something comes in from the tens.'},then:sum(164,253,'+',adding(164,253)[3]),after:'6 tens and 5 tens make 11 tens: a new hundred. 417.',hint:'Which pair makes ten or more?'},
  {k:'type',say:'Check 422 by taking away: 422 − 164 = ?',pic:sum(422,164,'−',taking(422,164)[0]),then:sum(422,164,'−',taking(422,164).at(-1)!),answer:'258',wrong:{'268':'A ten was opened for the ones.','586':'Checking means take away.'},after:'We are back at 258, so 422 is right.',hint:'You should get the other number.'},
  {k:'type',story:'The hawker sold 276 bowls on Saturday and 348 on Sunday.',say:'How many bowls altogether?',pic:sum(276,348,'+',adding(276,348)[0]),answer:'624',wrong:{'514':'Both carried 1s are missing.','524':'The tens made a new hundred. Add it.','614':'The ones made a new ten. Add it.'},then:sum(276,348,'+',adding(276,348)[3]),after:'624 bowls of noodles.',hint:'Ones first, then tens, then hundreds.'},
 ],
 film:{scenes:[
  {say:'Jun has three hundred and sixty-seven stickers. Siti gives him two hundred and fifty-five more.',pic:sum(367,255,'+',F[0])},
  {say:'Start with the ones. Seven and five make twelve.',pic:sum(367,255,'+',F[0]),then:sum(367,255,'+',{...F[0],hot:2})},
  {say:'Twelve ones. What should happen to ten of them?',pic:sum(367,255,'+',{...F[0],hot:2}),ask:{options:['Join into a ten','Stay with the ones','Be thrown away'],ok:0,no:{1:'The ones box can only show up to nine.',2:'Then Jun would lose stickers!'}}},
  {say:'They join into a ten and move over. Write two in the ones.',pic:sum(367,255,'+',{...F[0],hot:2}),then:sum(367,255,'+',F[1])},
  {say:'That little one is a real ten. Six, five and one make twelve tens.',pic:sum(367,255,'+',F[1]),then:sum(367,255,'+',{...F[1],hot:1})},
  {say:'Twelve tens. What do ten tens make?',pic:sum(367,255,'+',{...F[1],hot:1}),ask:{options:['One hundred','One thousand','Ten ones'],ok:0,no:{1:'A thousand needs ten hundreds.',2:'That would make the number smaller.'}}},
  {say:'One hundred! It moves over, and two tens stay.',pic:sum(367,255,'+',{...F[1],hot:1}),then:sum(367,255,'+',F[2])},
  {say:'Three, two and one hundreds make six. Six hundred and twenty-two.',pic:sum(367,255,'+',F[2]),then:sum(367,255,'+',F[3])},
  {say:'Remember: ones first, and never forget the little one.',pic:sum(367,255,'+',F[1]),then:sum(367,255,'+',F[3])},
 ]},
};
export default lesson;
