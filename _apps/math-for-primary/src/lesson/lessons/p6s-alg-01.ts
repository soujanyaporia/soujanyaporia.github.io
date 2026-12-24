import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {bag,group,marble} from './shared-ratio';

/**
 * A letter for a number. The idea: x is how many marbles hide in one bag; 3x + 2 is three such bags and two loose ones.
 * What children get wrong: they think the letter means the bag itself, or squash 4x + 3 into 7x.
 */
const line=(t:string,y=80,size=12,fill:'ink'|'orange'|'green'='ink'):Picture=>[text('e',80,y,t,size,fill)];
/** One bag with its n marbles shown above it. */
const open=(n:number):Picture=>[...bag('b',80,54,30),...Array.from({length:n},(_,i)=>marble(`m${i}`,80+((i%5)-(Math.min(5,n-Math.floor(i/5)*5)-1)/2)*11,30-Math.floor(i/5)*11,4.4)),...line(`x = ${n}`,85,11)];
const lesson:FlowLesson={
 can:'use a letter for a number you do not know yet',
 beats:[
  {k:'slide',say:'Nobody has counted this bag. Slide to try 7 marbles.',min:1,max:10,start:3,goal:7,pic:open,off:v=>`That tries ${v}. Try 7.`,after:'It could be 7, or 3, or 10. So we call the number x.',hint:'Slide until it says x = 7.'},
  {k:'slide',say:'Each bag holds x marbles. Slide until you see 3x.',min:1,max:5,start:1,goal:3,pic:v=>[...group('g',80,42,v,0,{w:22}),...line(v===1?'x':`${v}x`,76,16)],off:v=>`That is ${v===1?'x':`${v}x`}. Three bags are needed.`,after:'3x means 3 bags of x: x + x + x.',hint:'The number in front counts the bags.'},
  {k:'tap',say:'Each bag holds x. Tap the expression for this.',pic:[...group('g',80,30,2,5,{w:20}),box('a',32,72,38,18,'white','7x',{size:11,line:true}),box('b',80,72,38,18,'white','2x + 5',{size:10,line:true}),box('c',128,72,38,18,'white','x + 7',{size:10,line:true})],hit:['a','b','c'],ok:['b'],wrong:{a:'7x would be 7 whole bags. 5 of these are single marbles.',c:'Count the bags again, then the loose marbles.'},after:'2 bags of x, and 5 more: 2x + 5.',hint:'Count bags first, then loose marbles.'},
  {k:'choose',story:'Kumar has 4 packets of x stickers and 3 loose stickers. He writes 7x.',say:'What would you tell him?',pic:[...[0,1,2,3].map(i=>box(`p${i}`,30+i*25,42,21,30,'sky','x',{size:12})),...[0,1,2].map(i=>marble(`s${i}`,132+i*9,52,4,'orange'))],options:[{t:'Write 4x + 3',ok:true},{t:'7x is right',why:'7x means 7 packets. Are there 7 packets here?'},{t:'Write x + 7',why:'There are 4 packets, so x appears 4 times.'}],after:'Packets and loose stickers stay apart: 4x + 3.',hint:'Is a loose sticker the same as a packet?'},
  {k:'choose',say:'In 4x + 3, what does x stand for?',pic:[...[0,1,2,3].map(i=>box(`p${i}`,30+i*25,42,21,30,'sky','x',{size:12})),...[0,1,2].map(i=>marble(`s${i}`,132+i*9,52,4,'orange'))],options:[{t:'The stickers in one packet',ok:true},{t:'A packet',why:'x is a number, not a thing. What can we count inside a packet?'},{t:'All the stickers',why:'All of them together is 4x + 3.'}],after:'A letter stands for a number: how many are in one packet.',hint:'A letter is always a number.'},
  {k:'drag',say:'Each bag holds x. Drag the right label onto each.',pic:[...group('g',44,26,3,0,{w:18}),...group('h',122,26,1,3,{w:18}),box('z1',44,52,40,15,'white','',{flat:true,line:true}),box('z2',122,52,40,15,'white','',{flat:true,line:true}),box('p1',44,78,34,13,'yellow','x + 3',{size:9}),box('p2',122,78,34,13,'yellow','3x',{size:9})],move:['p1','p2'],into:{z1:['p2'],z2:['p1']},wrong:'3x is three bags. x + 3 is one bag and three loose marbles.',after:'3x and x + 3 are different: 3 bags, or 3 extra marbles.',hint:'Where are there three bags?'},
  {k:'type',say:'x = 6. How many marbles are in 2 bags and 1 loose?',pic:[...group('g',80,42,2,1,{w:24}),...line('2x + 1',78,14)],answer:'13',wrong:{'9':'2x is 2 lots of 6, not 2 + 6.','14':'Only the bags hold 6. The loose marble is just 1.','27':'2x does not mean the digits side by side.'},then:[...group('g',80,42,2,1,{w:24,label:'6'}),...line('6 + 6 + 1 = 13',78,13,'green')],after:'Once we know x, we can count: 6 + 6 + 1 = 13.',hint:'Put 6 marbles in each bag.'},
  {k:'choose',say:'Mei is n years old. Her brother is 2 years older.',pic:[box('m',80,30,40,18,'orange','n',{size:12,flat:true,line:true}),box('b1',80,58,40,18,'teal','n',{size:12,flat:true,line:true}),box('b2',110,58,20,18,'yellow','2',{size:11,flat:true,line:true}),text('tm',56,33,'Mei',9,'ink',{at:'end'}),text('tb',56,61,'brother',8,'ink',{at:'end'})],options:[{t:'n + 2',ok:true},{t:'2n',why:'2n is twice her age. He is only 2 years more.'},{t:'n − 2',why:'That is younger than Mei. He is older.'}],after:'2 more than n is n + 2.',hint:'Older means more years.'},
  {k:'many',say:'n is a number. Tap the ones that mean 5 lots of n.',cards:['5n','n + 5','n + n + n + n + n','5 × n','n − 5'],ok:[0,2,3],wrong:{1:'That is 5 more than n, only one n.',4:'That takes 5 away from n.'},after:'5n, 5 × n and five n’s added are all the same.',hint:'Lots of means times.'},
  {k:'type',story:'A box holds b balls. Ravi has 3 boxes and 4 loose balls. b = 10.',say:'How many balls has Ravi?',answer:'34',wrong:{'17':'3 boxes is 3 × 10, not 3 + 10.','30':'Add the 4 loose balls too.','70':'Only the 3 boxes hold 10 each.'},after:'3b + 4 = 3 × 10 + 4 = 34.',hint:'Work out the boxes first.'},
 ],
 film:{scenes:[
  {say:'Mei shakes a bag of marbles. It rattles, but how many are inside?',pic:[...bag('b',80,45,42,'?')]},
  {say:'She does not know. So she gives the number a name: x.',pic:bag('b',80,45,42,'?'),then:[...bag('b',80,45,42,'x')]},
  {say:'Ravi brings two more bags, each with the same number inside.',pic:group('g',80,45,1,0,{w:42}),then:group('g',80,42,3,0,{w:24})},
  {say:'Three bags of x. We write three x.',pic:group('g',80,42,3,0,{w:24}),then:[...group('g',80,42,3,0,{w:24}),...line('x + x + x = 3x',78,13)]},
  {say:'Siti adds two loose marbles. How do we write it all?',pic:[...group('g',80,42,3,2,{w:22})],ask:{options:['Three x plus two','Five x'],ok:0,no:{1:'Five x would be five full bags. Two of these are single marbles.'}}},
  {say:'Three x plus two. Loose marbles stay outside.',pic:group('g',80,42,3,2,{w:22}),then:[...group('g',80,42,3,2,{w:22}),...line('3x + 2',78,15,'orange')]},
  {say:'Now they open one bag. Four marbles! So x is four.',pic:group('g',80,42,3,2,{w:22}),then:[...group('g',80,42,3,2,{w:22,label:'4'}),...line('x = 4',78,15,'orange')]},
  {say:'How many marbles altogether?',pic:[...group('g',80,42,3,2,{w:22,label:'4'}),...line('3x + 2',78,15)],ask:{options:['Fourteen','Nine','Thirty six'],ok:0,no:{1:'Three x is three bags of four, not three plus four.',2:'Three x is three times x, not the digits three and four.'}}},
  {say:'Four, eight, twelve, and two more: fourteen.',pic:group('g',80,42,3,2,{w:22,label:'4'}),then:[...group('g',80,42,3,2,{w:22,label:'4'}),...line('3 × 4 + 2 = 14',78,13,'green')]},
  {say:'A letter is a number we do not know yet. It can be any number.',pic:bag('b',80,45,42,'x'),then:[...bag('b',80,42,40,'x'),...line('x = ?',82,13)]},
 ]},
};
export default lesson;
