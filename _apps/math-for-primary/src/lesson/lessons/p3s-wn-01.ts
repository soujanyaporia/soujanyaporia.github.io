import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {INK,mat,names,of,type Mat} from './shared-numbers';

/**
 * Build numbers to 10 000. The idea: each place is ten times the one on its right, so ten hundreds make one thousand.
 * What children miss: counting the pieces instead of their worth, and dropping the 0 for an empty place.
 */
const show=(m:Mat,n?:string):Picture=>[...mat(m,{x:2,y:1,w:[40,52,38,26],h:n===undefined?88:73,u:1.5,cols:['th','h','t','o']}),...(n===undefined?[]:[text('n',80,87.5,n,13)])];
const num=(n:number,label=String(n))=>show(of(n),label);
/** 1 to 10 hundreds; the tenth turns them all into a thousand. */
const hundreds=(v:number)=>v<10?show({h:names('h',v)},String(v*100)):show({th:['th0']},'1000');
/** Four digits under their places. */
const chart=(d:string,hot=-1):Picture=>[...d].flatMap((c,i)=>[box('b'+i,29+i*34,54,28,34,hot===i?INK[(['th','h','t','o'] as const)[i]]:'white',c,{size:22,line:true}),text('p'+i,29+i*34,26,['1000s','100s','10s','1s'][i],9,INK[(['th','h','t','o'] as const)[i]])]);
const lesson:FlowLesson={
 can:'build any number up to 10 000 and say what each digit is worth',
 beats:[
  {k:'slide',say:'Slide to get 10 hundreds. Watch them!',min:1,max:10,start:3,goal:10,pic:hundreds,off:v=>`That is ${v} hundreds. We want 10.`,after:'10 hundreds make 1 thousand.',hint:'Slide all the way.'},
  {k:'slide',say:'Make 3000. Slide the thousands.',min:1,max:6,start:1,goal:3,pic:v=>num(v*1000),off:v=>v<3?'Add more thousands.':'Too many thousands.',after:'3 thousand cubes are 3000.',hint:'Count in thousands.'},
  {k:'choose',story:'Mei has 4 thousands, 2 tens and 5 ones. She writes 425.',say:'What went wrong?',pic:show({th:names('th',4),t:names('t',2),o:names('o',5)}),options:[{t:'She left out the 0 hundreds',ok:true},{t:'She counted the ones wrong',why:'There are 5 small cubes. Her ones are right.'},{t:'Nothing is wrong',why:'425 has 4 hundreds. Mei has 4 thousands.'}],then:num(4025),after:'4025: the 0 keeps the hundreds place.',hint:'Which place is empty?'},
  {k:'type',say:'Write this number.',pic:show(of(2306)),answer:'2306',wrong:{'236':'No tens needs a 0 in its place.','11':'Each block has its own worth. Do not count pieces.','2360':'The last pieces are ones.'},then:num(2306),after:'2000 + 300 + 6 = 2306.',hint:'Thousands, hundreds, tens, ones.'},
  {k:'tap',say:'Tap the 5 that is worth 50.',pic:chart('5152'),hit:['b0','b1','b2','b3'],ok:['b2'],wrong:{b0:'That 5 is in the thousands: worth 5000.',b1:'That 1 is worth 100.',b3:'That 2 is just 2.'},then:chart('5152',2),after:'In the tens place, 5 is worth 50.',hint:'50 is 5 tens.'},
  {k:'type',say:'What is the 7 worth in 7451?',pic:chart('7451'),answer:'7000',wrong:{'7':'The 7 is in the thousands place.','700':'That is one place to the right.','70':'Look at its column.'},then:chart('7451',0),after:'7 thousands are 7000.',hint:'Which column is the 7 in?'},
  {k:'type',say:'What is 6000 + 40 + 9?',pic:chart('????'),answer:'6049',wrong:{'649':'The 0 hundreds still needs its place.','6490':'40 sits in the tens, 9 in the ones.','60409':'Each place holds one digit.'},then:chart('6049'),after:'6000 + 0 + 40 + 9 = 6049.',hint:'Is there any hundreds?'},
  {k:'choose',say:'Ten big cubes, 1000 in each. What number is that?',pic:show({th:names('th',10)}),options:[{t:'10 000',ok:true},{t:'1000',why:'One cube is 1000. There are ten cubes.'},{t:'100',why:'Each cube is a thousand, not ten.'}],then:show({th:names('th',10)},'10 000'),after:'10 thousands make ten thousand, 10 000.',hint:'Count in thousands.'},
  {k:'many',say:'Tap every number with a 3 in the hundreds place.',cards:['1300','3100','4320','9030','5378'],ok:[0,2,4],wrong:{1:'Here the 3 is in the thousands.',3:'Here the 3 is in the tens.'},after:'The hundreds is the second digit from the left.',hint:'Read the places from the left.'},
  {k:'type',story:'A library has 2 crates of 1000 books, 13 shelves of 100, and 4 more.',say:'How many books? (10 hundreds make 1000)',pic:show({th:names('th',2),h:names('h',13),o:names('o',4)}),answer:'3304',wrong:{'2134':'13 hundreds is 1 thousand and 3 hundreds.','21304':'Swap 10 hundreds for a thousand first.','19':'Count the worth, not the pieces.'},then:num(3304),after:'2000 + 1300 + 4 = 3304.',hint:'10 hundreds join into a thousand.'},
 ],
 film:{scenes:[
  {say:'Here are some hundreds. Nine hundred.',pic:show({h:names('h',9)},'900')},
  {say:'One more hundred arrives.',pic:show({h:names('h',9)},'900'),then:show({h:names('h',10)},'1000')},
  {say:'What do ten hundreds make?',pic:show({h:names('h',10)},'1000'),ask:{options:['One thousand','One hundred','Ten thousand'],ok:0,no:{1:'One hundred is what each one is worth. There are ten.',2:'Ten thousand is ten of the big cubes.'}}},
  {say:'One thousand! They click into a big cube.',pic:show({h:names('h',10)},'1000'),then:show({th:['th0']},'1000')},
  {say:'Now build four thousand and twenty-five.',pic:show({th:['th0']},'1000'),then:show(of(4025),'?')},
  {say:'There are no hundreds. What goes in the hundreds place?',pic:show(of(4025),'?'),ask:{options:['A zero','Nothing at all'],ok:0,no:{1:'Then the number would read four hundred and twenty-five.'}}},
  {say:'A zero holds the place. Four thousand and twenty-five.',pic:show(of(4025),'?'),then:num(4025)},
  {say:'Each place is ten times the place on its right.',pic:chart('1111'),then:chart('1111',0)},
  {say:'Remember: thousands, hundreds, tens, ones. Never skip a place.',pic:chart('4025'),then:chart('4025',1)},
 ]},
};
export default lesson;
