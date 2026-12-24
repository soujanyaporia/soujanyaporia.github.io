import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {made,say} from './shared-early';

/** The idea: adding tens changes the tens digit; adding ones changes the ones. What children get wrong: 34 + 20 = 36 (adding tens as ones). */
const sh=(n:number,parts:(string|number)[]):Picture=>[...made('b',Math.floor(n/10),n%10,80,62,4.6),...say('s',parts,80,11)];
const shN=(n:number):Picture=>[...made('b',Math.floor(n/10),n%10,58,70,4.8),text('n',128,48,String(n),28)];
const lesson:FlowLesson={
 can:'add and take away tens and ones in your head',
 beats:[
  {k:'slide',say:'Add tens to 34. Which digit changes?',min:0,max:4,start:0,goal:2,pic:v=>sh(34+10*v,[34,'+',10*v,'=',34+10*v]),off:v=>`You added ${10*v}. Add 20.`,after:'Only the tens changed: 34, 54.',hint:'Two sticks.'},
  {k:'slide',say:'Now add ones to 34. Add 2.',min:0,max:5,start:0,goal:2,pic:v=>sh(34+v,[34,'+',v,'=',34+v]),off:v=>`You added ${v}. Add 2.`,after:'Only the ones changed: 34, 36.',hint:'Two little cubes.'},
  {k:'choose',story:'Mei says 34 + 20 is 36.',say:'What is wrong?',pic:sh(34,[34,'+',20]),options:[{t:'She added ones, not tens',ok:true},{t:'36 is right',why:'20 is 2 long sticks, not 2 cubes.'},{t:'It should be 14',why:'We are adding, so it gets bigger.'}],then:sh(54,[34,'+',20,'=',54]),after:'20 is 2 tens. 3 tens + 2 tens = 5 tens.',hint:'20 is two sticks.'},
  {k:'type',say:'47 − 30 = ?',pic:sh(47,[47,'−',30]),answer:'17',wrong:{'44':'That takes 3 ones. 30 is 3 sticks.','77':'Take away, not add.'},then:sh(17,[47,'−',30,'=',17]),after:'Only the tens went down: 4 to 1.',hint:'Take 3 sticks.'},
  {k:'type',say:'58 − 5 = ?',pic:sh(58,[58,'−',5]),answer:'53',wrong:{'8':'5 are ones. Keep the tens.','63':'Take away.'},then:sh(53,[58,'−',5,'=',53]),after:'Only the ones went down.',hint:'Take 5 cubes.'},
  {k:'tap',say:'25 + 10: tap the answer.',pic:[box('p',36,45,36,28,'white','26',{size:16,line:true}),box('q',80,45,36,28,'white','35',{size:16,line:true}),box('r',124,45,36,28,'white','15',{size:16,line:true})],hit:['p','q','r'],ok:['q'],wrong:'10 is one stick. Which digit grows?',then:sh(35,[25,'+',10,'=',35]),after:'One more ten: 35.',hint:'Add a stick.'},
  {k:'choose',say:'73 + 6, in your head?',pic:sh(73,[73,'+',6]),options:[{t:'79',ok:true},{t:'133',why:'6 is ones, so it goes with the 3.'},{t:'67',why:'We add, so it grows.'}],then:sh(79,[73,'+',6,'=',79]),after:'3 + 6 = 9 ones. 79.',hint:'Ones go with ones.'},
  {k:'many',say:'Tap every sum that changes the tens digit.',cards:['42 + 10','42 + 3','65 − 20','65 − 4'],ok:[0,2],wrong:{1:'Adding 3 changes the ones.',3:'Taking 4 changes the ones.'},after:'Adding or taking whole tens changes the tens.',hint:'Which numbers have a zero?'},
  {k:'type',story:'Aisha has 50 cents and spends 20 cents.',say:'How many cents are left?',pic:[...Array.from({length:5},(_,i)=>({id:`c${i}`,k:'dot' as const,x:28+i*26,y:45,r:11,fill:'yellow' as const,t:'10¢'}))],answer:'30',wrong:{'48':'She spent 20, not 2.','70':'Spending takes away.'},then:[...Array.from({length:3},(_,i)=>({id:`c${i}`,k:'dot' as const,x:54+i*26,y:45,r:11,fill:'yellow' as const,t:'10¢'}))],after:'5 tens − 2 tens = 3 tens.',hint:'Count coins left.'},
 ],
 film:{scenes:[
  {say:'Ben is at the hawker centre. He has thirty-four stickers.',pic:shN(34)},
  {say:'His friend gives him twenty more. That is two sticks.',pic:shN(34),then:shN(54)},
  {say:'Look. The tens grew, but the four ones did nothing.',pic:shN(54)},
  {say:'What about adding two ones to thirty-four?',pic:shN(34),ask:{options:['36','54'],ok:0,no:{1:'That adds two tens. We only have two ones.'}}},
  {say:'Thirty-six. Only the ones change.',pic:shN(34),then:shN(36)},
  {say:'Now fifty-eight, take away thirty. Which digit will change?',pic:shN(58),ask:{options:['The tens','The ones'],ok:0,no:{1:'Thirty is three tens. The ones stay as they are.'}}},
  {say:'The tens! Fifty-eight becomes twenty-eight.',pic:shN(58),then:shN(28)},
  {say:'Tens with tens, ones with ones. All in your head!',pic:shN(28),then:shN(29)},
 ]},
};
export default lesson;
