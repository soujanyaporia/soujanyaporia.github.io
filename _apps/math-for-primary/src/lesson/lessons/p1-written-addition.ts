import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {columns} from './shared-early';

/** The idea: add the ones first; ten ones move over as one ten, written small above the tens. What children get wrong: forgetting the carried ten, or writing 12 in one box. */
const col=(a:number,b:number,o:Parameters<typeof columns>[4]={})=>columns('c',a,b,'+',o);
/** Loose cubes to the right of the sum; ten of them can turn into a stick. */
const heap=(a:number,b:number,joined:boolean):Picture=>{const n=a+b;return [...Array.from({length:n},(_,i)=>{const stick=joined&&i<10;return box(`k${i}`,stick?32:96+(i%4)*12,stick?18+i*6.4:28+Math.floor(i/4)*14,6,6,i<a?'orange':'yellow');})];};
const lesson:FlowLesson={
 can:'add in columns, and carry a ten when the ones reach ten',
 beats:[
  {k:'slide',say:'Add ones to 7. When do ten ones join?',min:0,max:8,start:0,goal:5,pic:v=>[...heap(7,v,v>=3),text('s',80,82,`7 + ${v} = ${7+v}`,12)],off:v=>`${7+v} ones. Add 5 to make 12.`,after:'12 ones are 1 ten and 2 ones.',hint:'Slide to 12.'},
  {k:'tap',say:'Tap the two digits we add first.',pic:col(45,32),hit:['cat','cao','cbt','cbo'],ok:['cao','cbo'],wrong:'Start with the ones, on the right.',then:col(45,32,{o:'7',hot:'o'}),after:'Ones first: 5 + 2 = 7.',hint:'The ones are on the right.'},
  {k:'type',say:'45 + 32. Now add the tens.',pic:col(45,32,{o:'7',hot:'t'}),answer:'7',wrong:{'3':'Add the two tens digits, 4 and 3.','9':'That mixes tens and ones. Add 4 and 3.'},then:col(45,32,{o:'7',t:'7'}),after:'4 tens + 3 tens = 7 tens. 77.',hint:'4 and 3.'},
  {k:'choose',say:'47 + 25. The ones make 12. Write?',pic:col(47,25,{hot:'o'}),options:[{t:'2, and carry 1 ten',ok:true},{t:'12 in the box',why:'Each box takes one digit only. 12 is a ten and 2.'},{t:'1, and carry 2',why:'12 is 1 ten and 2 ones, not the other way.'}],then:col(47,25,{o:'2',carry:'1',hot:'o'}),after:'Write 2. The new ten goes above the tens.',hint:'12 is 1 ten and 2 ones.'},
  {k:'type',say:'Now the tens. Do not forget the small 1!',pic:col(47,25,{o:'2',carry:'1',hot:'t'}),answer:'7',wrong:{'6':'Add the little 1 as well: 1 + 4 + 2.','8':'4 + 2 + 1 makes 7.'},then:col(47,25,{o:'2',carry:'1',t:'7'}),after:'1 + 4 + 2 = 7. The answer is 72.',hint:'Count the carried ten too.'},
  {k:'drag',say:'36 + 28. Put each digit in place.',pic:[...col(36,28),box('p',18,30,18,18,'white','6',{size:12,line:true}),box('q',142,30,18,18,'white','4',{size:12,line:true}),box('z',142,66,14,14,'white','5',{size:10,line:true})],move:['p','q','z'],into:{crt:['p'],cro:['q']},wrong:'6 + 8 = 14. Which part stays in the ones?',then:col(36,28,{t:'6',o:'4',carry:'1'}),after:'64. The ten from 14 was carried.',hint:'6 + 8 is 14.'},
  {k:'choose',story:'Mei writes 29 + 14 = 33.',say:'What did she forget?',pic:col(29,14,{t:'3',o:'3'}),options:[{t:'The carried ten',ok:true},{t:'The ones',why:'She did write the ones digit. Check the tens.'},{t:'Nothing',why:'29 is nearly 30, so adding 14 should pass 40.'}],then:col(29,14,{t:'4',o:'3',carry:'1'}),after:'9 + 4 = 13. The ten goes over. 43.',hint:'What did 9 + 4 make?'},
  {k:'type',say:'58 + 36 = ?',pic:col(58,36),answer:'94',wrong:{'84':'You forgot the carried ten.','814':'One digit in each box. Carry the ten.'},then:col(58,36,{t:'9',o:'4',carry:'1'}),after:'14 ones: write 4, carry 1. Tens 9.',hint:'Ones first.'},
  {k:'type',story:'A stall sells 39 buns, then 27 more.',say:'How many buns altogether?',pic:col(39,27),answer:'66',wrong:{'56':'Remember the ten from 9 + 7.','12':'Joining means add.'},then:col(39,27,{t:'6',o:'6',carry:'1'}),after:'39 + 27 = 66.',hint:'9 + 7 is 16.'},
 ],
 film:{scenes:[
  {say:'Uncle Ben bakes curry puffs. Forty-seven in the morning, twenty-five at noon.',pic:col(47,25)},
  {say:'Ones go under ones, tens under tens. Where do we begin?',pic:col(47,25),ask:{options:['With the ones','With the tens'],ok:0,no:{1:'The ones may make an extra ten. Deal with them first.'}}},
  {say:'The ones! Seven and five make twelve.',pic:col(47,25),then:col(47,25,{hot:'o'})},
  {say:'Twelve ones is too many for one little box.',pic:col(47,25,{hot:'o'})},
  {say:'So write two ones. Ten ones hop over to the tens.',pic:col(47,25,{hot:'o'}),then:col(47,25,{o:'2',carry:'1'})},
  {say:'Now the tens. What do we add?',pic:col(47,25,{o:'2',carry:'1',hot:'t'}),ask:{options:['1, 4 and 2','Just 4 and 2'],ok:0,no:{1:'The little one is a whole ten. Do not leave it out.'}}},
  {say:'One, four and two make seven tens. Seventy-two curry puffs!',pic:col(47,25,{o:'2',carry:'1',hot:'t'}),then:col(47,25,{t:'7',o:'2',carry:'1'})},
  {say:'Ones first. Carry the ten. Easy peasy.',pic:col(47,25,{t:'7',o:'2',carry:'1'}),then:col(18,13,{t:'3',o:'1',carry:'1'})},
 ]},
};
export default lesson;
