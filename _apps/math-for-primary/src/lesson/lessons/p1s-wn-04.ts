import {box,dot,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {kid,made,zone} from './shared-early';

/** The idea: compare the tens first; only when they match, compare the ones. What children get wrong: 29 beats 41 "because 9 is big". */
const side=(id:string,n:number,x:number,y=64,u=4.4):Picture=>[...made(id,Math.floor(n/10),n%10,x,y,u),text(`${id}n`,x,y+15,String(n),13)];
const eyes=(x:number,y:number):Picture=>[dot('eye',x,y,4.4,'green'),dot('pupil',x,y,1.6,'ink')];
/** Croc’s mouth opens to the bigger number. */
const sign=(s:'<'|'>'|'?',x=80,y=40):Picture=>s==='?'?[text('q',x,y+5,'?',16,'grey')]:s==='<'?[line('g1',x+6,y-9,x-6,y,'green',{w:3}),line('g2',x-6,y,x+6,y+9,'green',{w:3}),...eyes(x+4,y-15)]:[line('g1',x-6,y-9,x+6,y,'green',{w:3}),line('g2',x+6,y,x-6,y+9,'green',{w:3}),...eyes(x-4,y-15)];
const two=(a:number,b:number,s:'<'|'>'|'?'='?'):Picture=>[...side('a',a,36),...side('b',b,124),...sign(s)];
const race=(v:number):Picture=>[...side('a',34,36),...side('b',v,124),...sign(v>34?'<':v<34?'>':'?'),...(v===34?[text('e',80,20,'same',9,'grey')]:[])];
const cards=(a:number,b:number,c:number):Picture=>[zone('x',30,30,38,30),zone('y',80,30,38,30),zone('z',130,30,38,30),text('l1',30,56,'smallest',8,'blue'),text('l3',130,56,'biggest',8,'orange'),box('p',30,76,30,20,'white',String(a),{size:13,line:true}),box('q',80,76,30,20,'white',String(b),{size:13,line:true}),box('r',130,76,30,20,'white',String(c),{size:13,line:true})];
const lesson:FlowLesson={
 can:'say which of two numbers is bigger, and put numbers in order',
 beats:[
  {k:'slide',say:'Make your number just bigger than 34.',min:28,max:42,start:30,goal:35,pic:race,off:v=>v<34?`${v} is smaller than 34.`:v===34?'Those are the same!':`${v} is bigger. Find the very next one.`,after:'35 is one cube more than 34.',hint:'One more than 34.'},
  {k:'tap',say:'Tap the bigger pile.',pic:[...side('a',41,40),...side('b',29,120),box('p',40,42,56,56,'pale','',{flat:true,o:.01}),box('q',120,42,56,56,'pale','',{flat:true,o:.01})],hit:['p','q'],ok:['p'],wrong:'It has lots of little cubes. Count the long sticks.',then:two(41,29,'>'),after:'4 tens beat 2 tens. 41 is bigger than 29.',hint:'Sticks are worth more than cubes.'},
  {k:'choose',story:'Jun says, “29 is bigger than 41, because 9 is so big.”',say:'What do you tell Jun?',pic:[box('a',44,42,44,34,'white','29',{size:22,line:true}),box('b',116,42,44,34,'white','41',{size:22,line:true})],options:[{t:'Look at the tens first',ok:true},{t:'Yes, 9 is the biggest',why:'The 9 is only 9 little cubes. What is the 4 in 41?'},{t:'They are the same',why:'Build them both. Are the piles alike?'}],then:two(29,41,'<'),after:'9 ones are less than one more ten.',hint:'How many tens does each have?'},
  {k:'slide',say:'Both have 5 tens. Make the right side bigger.',min:50,max:59,start:50,goal:58,pic:v=>[...side('a',57,38),...side('b',v,122),...sign(v>57?'<':v<57?'>':'?')],off:v=>v<57?`${v} is still smaller. Add cubes.`:v===57?'Now they match. A bit more!':'Go one step back and try 58.',after:'Same tens, so the ones decide. 58 beats 57.',hint:'Add cubes until the mouth turns.'},
  {k:'choose',say:'Which sign fits? The mouth eats the bigger one.',pic:two(63,72),options:[{t:'<',ok:true},{t:'>',why:'The open side must face the bigger number.'},{t:'=',why:'The equals sign is for the same amount. Are they?'}],then:two(63,72,'<'),after:'63 < 72. The mouth opens to 72.',hint:'Which side has more sticks?'},
  {k:'drag',say:'Line them up, smallest to biggest.',pic:cards(45,22,34),move:['p','q','r'],into:{x:['q'],y:['r'],z:['p']},wrong:'Look at the tens on each card first.',then:[...side('a',22,30,56),...side('b',34,80,56),...side('c',45,130,56)],after:'2 tens, 3 tens, 4 tens. In order!',hint:'Fewest tens goes first.'},
  {k:'drag',say:'Trickier! Smallest to biggest.',pic:cards(66,19,61),move:['p','q','r'],into:{x:['q'],y:['r'],z:['p']},wrong:'Two cards have 6 tens. Check their ones.',then:[...side('a',19,30,56,3.8),...side('b',61,80,56,3.8),...side('c',66,130,56,3.8)],after:'19 first. 61 and 66 share tens, so ones decide.',hint:'19 has the fewest tens.'},
  {k:'many',say:'Tap every number bigger than 50.',cards:['48','55','9','70','50'],ok:[1,3],wrong:{0:'48 has 4 tens. That is less than 5 tens.',2:'9 is just 9 ones. No tens at all.',4:'50 is the same as 50, not bigger.'},after:'55 and 70 are past 50.',hint:'Compare the tens first.'},
  {k:'choose',story:'At the hawker centre, stall 8 has queue ticket 83. Ticket 38 is called too.',say:'Which ticket number is bigger?',pic:[box('t',40,45,56,34,'yellow','83',{size:18}),box('u',120,45,56,34,'yellow','38',{size:18})],options:[{t:'83',ok:true},{t:'38',why:'Same digits, new places. How many tens does 38 have?'},{t:'Same size',why:'The digits swapped places. That changes the number.'}],then:two(83,38,'>'),after:'8 tens beat 3 tens.',hint:'Read the tens digit.'},
 ],
 film:{scenes:[
  {say:'This is Croc’s mouth. Croc is hungry, and always eats the bigger pile.',pic:[...side('a',30,36),...side('b',20,124),...sign('?')],then:two(30,20,'>')},
  {say:'Now Ravi has twenty-nine cubes. Aisha has forty-one.',pic:[...kid('b','boy','Ravi',36,34,34),...kid('g','girl','Aisha',124,34,34)],then:two(29,41)},
  {say:'Ravi says, “I have a nine! Nine is huge!” Who has more?',pic:two(29,41),ask:{options:['Aisha','Ravi'],ok:0,no:{1:'Nine little cubes are less than one stick of ten. Look at the sticks.'}}},
  {say:'Aisha! Four tens beat two tens. Croc turns to eat forty-one.',pic:two(29,41),then:two(29,41,'<')},
  {say:'Next round. Thirty-six and thirty-two. Both have three tens!',pic:two(36,32)},
  {say:'The tens are a tie. Which number wins now?',pic:two(36,32),ask:{options:['36','32'],ok:0,no:{1:'The sticks match. Count the little cubes on each side.'}}},
  {say:'Thirty-six! When the tens match, the ones decide.',pic:two(36,32),then:two(36,32,'>')},
  {say:'So look at the tens first. Then the ones. Yum, says Croc!',pic:two(36,32,'>'),then:two(52,70,'<')},
 ]},
};
export default lesson;
