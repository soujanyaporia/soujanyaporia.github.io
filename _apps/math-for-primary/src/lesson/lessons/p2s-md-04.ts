import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {array} from './shared-numbers';

/**
 * Fact families. The idea: one array of 3 rows of 4 holds two times facts and two divide facts.
 * What children miss: writing 8 ÷ 16 = 2, putting the total in the wrong place.
 */
/** r rows of c, turned or not, with facts down the right side. */
const fam=(r:number,c:number,facts:string[]=[],turn=false,ring?:number):Picture=>{const g=facts.length?Math.min(13,66/Math.max(r,4),66/Math.max(c,4)):Math.min(18,68/Math.max(r,3),110/c),x=facts.length?44:80,left=x-(c-1)*g/2,top=42-(r-1)*g/2;
 return [...(ring===undefined?[]:[box('ring',x,top+ring*g,c*g+2,g-1,'sky',undefined,{flat:true,r:3})]),...array('a',r,c,left,top,g,'blue',turn),...facts.map((f,i)=>text('f'+i,120,49-(facts.length-1)*8+i*16,f,11,i<2?'ink':'orange'))];};
const F=['3 × 4 = 12','4 × 3 = 12','12 ÷ 3 = 4','12 ÷ 4 = 3'];
const lesson:FlowLesson={
 can:'write two times facts and two divide facts from one picture',
 beats:[
  {k:'slide',say:'Slide until you have 3 rows of 4.',min:1,max:4,start:1,goal:3,pic:v=>fam(v,4,[`${v} × 4 = ${v*4}`]),off:v=>v<3?'Add more rows.':'Too many rows.',after:'3 rows of 4 is 3 × 4 = 12.',hint:'3 rows.'},
  {k:'choose',say:'Turn the dots round. What is 4 rows of 3?',pic:fam(3,4,['3 × 4 = 12']),options:[{t:'4 × 3 = 12',ok:true},{t:'4 × 3 = 7',why:'That is 4 + 3. Count all the dots.'},{t:'12 × 3 = 4',why:'Times cannot turn 12 into 4.'}],then:fam(4,3,['3 × 4 = 12','4 × 3 = 12'],true),after:'Turned round, it is still 12.',hint:'The dots do not change.'},
  {k:'type',say:'12 dots in 3 rows. How many in each row?',pic:fam(3,4,[],false,0),answer:'4',wrong:{'3':'That is the number of rows.','12':'That is all the dots.'},then:fam(3,4,['3 × 4 = 12','4 × 3 = 12','12 ÷ 3 = 4'],false,0),after:'12 ÷ 3 = 4.',hint:'Count one row.'},
  {k:'type',say:'12 dots in rows of 4. How many rows?',pic:fam(3,4),answer:'3',wrong:{'4':'That is how many in one row.','8':'That is 12 take 4.'},then:fam(3,4,F),after:'12 ÷ 4 = 3. Now you have all four facts.',hint:'Count the rows.'},
  {k:'choose',story:'For 2 rows of 8, Dev writes 8 ÷ 16 = 2.',say:'Which is right?',pic:fam(2,8),options:[{t:'16 ÷ 8 = 2',ok:true},{t:'8 ÷ 16 = 2',why:'Dividing starts with all of them. How many dots?'},{t:'16 × 8 = 2',why:'Times makes bigger. Divide to find rows.'}],then:fam(2,8,['2 × 8 = 16','8 × 2 = 16','16 ÷ 2 = 8','16 ÷ 8 = 2']),after:'The total, 16, comes first.',hint:'Count all the dots.'},
  {k:'drag',say:'Drag the facts that fit 2 rows of 6.',pic:[...array('a',2,6,50,40,12),box('p',28,16,46,15,'sky','12 ÷ 2 = 6',{size:8}),box('q',80,16,46,15,'lime','6 ÷ 12 = 2',{size:8}),box('r',132,16,46,15,'pink','6 × 2 = 12',{size:8}),box('z',80,74,104,24,'pale','',{flat:true,line:true})],move:['p','q','r'],into:{z:['p','r']},wrong:'A divide fact starts with the total, 12.',after:'12 ÷ 2 = 6 and 6 × 2 = 12 both fit.',hint:'Count the dots first.'},
  {k:'tap',say:'Fact family 3, 6 and 18. Tap the total.',pic:[box('a',34,45,36,32,'sky','3',{size:17}),box('b',80,45,36,32,'sky','6',{size:17}),box('c',126,45,36,32,'sky','18',{size:17})],hit:['a','b','c'],ok:['c'],wrong:{a:'3 is one side of the rows. Which number counts all?',b:'6 is one side of the rows. Which number counts all?'},then:fam(3,6,['3 × 6 = 18','6 × 3 = 18','18 ÷ 3 = 6','18 ÷ 6 = 3']),after:'18 is all the dots, so both divide facts start with it.',hint:'The total is the biggest one.'},
  {k:'many',say:'Tap every fact in the family of 2, 5 and 10.',cards:['2 × 5 = 10','10 ÷ 5 = 2','5 ÷ 10 = 2','10 ÷ 2 = 5','5 × 2 = 10'],ok:[0,1,3,4],wrong:{2:'You cannot start with 5 here. 10 is the total.'},pic:fam(2,5),after:'Two times facts, two divide facts.',hint:'The divide facts start with 10.'},
  {k:'type',say:'5 × 6 = 30. So 30 ÷ 6 = ?',pic:fam(5,6),answer:'5',wrong:{'6':'6 is in each row. How many rows?','24':'That is 30 take 6.'},then:fam(5,6,['5 × 6 = 30','6 × 5 = 30','30 ÷ 5 = 6','30 ÷ 6 = 5']),after:'Use the same three numbers: 5, 6 and 30.',hint:'Which number goes with 5 and 30?'},
  {k:'choose',say:'Which number goes with 4 and 5 in a family?',pic:fam(4,5),options:[{t:'20',ok:true},{t:'9',why:'That is 4 + 5. Count all the dots.'},{t:'1',why:'That is 5 take 4. We want the total.'}],then:fam(4,5,['4 × 5 = 20','5 × 4 = 20','20 ÷ 4 = 5','20 ÷ 5 = 4']),after:'4, 5 and 20 make a family.',hint:'How many dots?'},
  {k:'type',story:'Uncle puts 15 eggs in rows of 5.',say:'How many rows does he make?',pic:[...array('a',1,5,52,34,14,'blue'),text('one',80,54,'one row',9),text('all',80,76,'15 eggs altogether',10)],answer:'3',wrong:{'5':'That is in each row.','10':'That is 15 take 5.'},then:fam(3,5,['3 × 5 = 15','15 ÷ 5 = 3']),after:'15 ÷ 5 = 3 rows.',hint:'Count in fives up to 15.'},
 ],
 film:{scenes:[
  {say:'Here are some eggs in a tray.',pic:fam(3,4)},
  {say:'Three rows of four. Three times four equals twelve.',pic:fam(3,4),then:fam(3,4,['3 × 4 = 12'])},
  {say:'Turn the tray. What do you get?',pic:fam(3,4,['3 × 4 = 12']),ask:{options:['Four rows of three','Seven eggs','Three rows of three'],ok:0,no:{1:'No eggs were added or lost.',2:'There are still twelve eggs.'}}},
  {say:'Four rows of three. Four times three is twelve as well.',pic:fam(3,4,['3 × 4 = 12']),then:fam(4,3,['3 × 4 = 12','4 × 3 = 12'],true)},
  {say:'Now share twelve eggs into three rows. Four in each.',pic:fam(3,4,F.slice(0,2),false,0),then:fam(3,4,F.slice(0,3),false,0)},
  {say:'What about twelve split into rows of four?',pic:fam(3,4,F.slice(0,3),false,0),ask:{options:['Three rows','Four rows'],ok:0,no:{1:'Count the rows. Each has four eggs.'}}},
  {say:'Three rows. Twelve divided by four equals three.',pic:fam(3,4,F.slice(0,3)),then:fam(3,4,F)},
  {say:'Three, four and twelve are a family: two times facts, two divide facts.',pic:fam(3,4,F),then:fam(3,4,F,false,2)},
  {say:'Remember: the total goes first in a divide fact.',pic:fam(2,5,['2 × 5 = 10','5 × 2 = 10','10 ÷ 2 = 5','10 ÷ 5 = 2']),then:fam(3,4,F)},
 ]},
};
export default lesson;
