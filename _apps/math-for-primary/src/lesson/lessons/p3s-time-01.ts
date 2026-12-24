import {box,dot,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Every second counts. The idea: 60 ticks of the thin hand go once round, and that is 1 minute.
 * What children get wrong: they give a minute 100 seconds, so 1 min 15 s becomes 115.
 */
const end=(cx:number,cy:number,r:number,s:number):[number,number]=>[cx+Math.sin(s*6*Math.PI/180)*r,cy-Math.cos(s*6*Math.PI/180)*r];
/** A stopwatch of 60 ticks. The first `v` are lit and the hand points at `v`. */
const watch=(v:number,cx=44,cy=43,r=36,id='w'):Picture=>{const lit=v>=60&&v%60===0?60:v%60;return [dot(`${id}face`,cx,cy,r+4,'white'),
 ...Array.from({length:60},(_,i)=>{const [a,b]=end(cx,cy,r,i+1),[c,d]=end(cx,cy,r-((i+1)%5?4:7),i+1);return line(`${id}k${i}`,a,b,c,d,i<lit?'orange':'grey',{w:i<lit?1.6:.8});}),
 ...[15,30,45,60].map(n=>{const [a,b]=end(cx,cy,r-13,n);return text(`${id}n${n}`,a,b+2.6,String(n),7);}),
 line(`${id}hand`,cx,cy,...end(cx,cy,r-9,v%60),'red',{w:1.4}),dot(`${id}mid`,cx,cy,2.2,'ink')];};
/** The count in words beside the watch. */
const count=(v:number):Picture=>[...watch(v),text('s',122,38,`${v} s`,18),...(v>=60?[box('min',122,62,50,16,'green',v>=120?'2 minutes':'1 minute',{size:9})]:[text('min0',122,65,'seconds',9,'grey')])];
/** Minutes as long blocks of 60 and the odd seconds as a shorter one, drawn to scale. */
const bar=(min:number,sec:number,total=false,y=44):Picture=>{const all=min*60+sec,u=136/Math.max(all,150);let x=80-all*u/2;const out:Picture=[];
 for(let i=0;i<min;i++){out.push(box(`m${i}`,x+30*u,y,60*u,20,i%2?'sky':'blue','60 s',{flat:true,line:true,size:8}),text(`ml${i}`,x+30*u,y-14,'1 min',7.5));x+=60*u;}
 if(sec){out.push(box('x',x+sec*u/2,y,sec*u,20,'orange',`${sec} s`,{flat:true,line:true,size:sec*u<22?6.5:8}));x+=sec*u;}
 if(total)out.push({id:'br',k:'brace',x:80-all*u/2,x2:x,y:y+13,t:`${all} seconds`,size:9});return out;};
const lesson:FlowLesson={
 can:'change minutes and seconds into seconds, and back again',
 beats:[
  {k:'slide',say:'Slide the hand once round. Stop when you get to 60.',min:0,max:75,start:0,goal:60,pic:count,off:v=>v<60?`${v} seconds so far. Keep going round.`:`${v} seconds is past once round. Go back to the top.`,after:'60 seconds is once all the way round. That is 1 minute.',hint:'Stop at the very top.'},
  {k:'slide',say:'Now show 1 minute and 15 seconds on the watch.',min:0,max:120,start:0,goal:75,pic:count,off:v=>v<60?'That is not even a minute yet. Go round once first.':`That is 1 minute and ${v-60} seconds.`,then:bar(1,15,true),after:'1 min 15 s is 60 and 15 more. That is 75 seconds.',hint:'Once round, then 15 more ticks.'},
  {k:'choose',story:'Siti says 2 min 15 s is 215 seconds.',say:'What went wrong?',pic:bar(2,15),options:[{t:'A minute has 60 seconds, not 100',ok:true},{t:'She forgot the 15 seconds',why:'215 ends in 15, so she did add them. Look at the minutes.'},{t:'She should add 2 and 15',why:'Minutes must become seconds before we add.'}],then:bar(2,15,true),after:'60 + 60 + 15 = 135 seconds.',hint:'How long is each blue block?'},
  {k:'type',say:'How many seconds are in 2 minutes and 40 seconds?',pic:bar(2,40),answer:'160',unit:'seconds',wrong:{'240':'Each minute is 60 seconds, not 100.','100':'Count both minutes, then add 40.','42':'Minutes must become seconds first.'},then:bar(2,40,true),after:'120 + 40 = 160 seconds.',hint:'2 minutes is 60 and 60.'},
  {k:'drag',say:'Drag each time into the box that matches it.',pic:[box('p',114,26,44,20,'yellow','60 s',{size:10}),box('q',46,26,44,20,'lime','120 s',{size:10}),box('a',46,66,54,28,'pale','',{flat:true,line:true}),box('b',114,66,54,28,'pale','',{flat:true,line:true}),text('at',46,88,'1 minute',8),text('bt',114,88,'2 minutes',8)],move:['q','p'],into:{a:['p'],b:['q']},wrong:'One minute is 60 seconds. Two minutes is twice as many.',after:'1 minute is 60 seconds. 2 minutes is 120 seconds.',hint:'Count 60 for every minute.'},
  {k:'type',say:'90 seconds is 1 minute and how many seconds?',pic:watch(90,80,43,36),answer:'30',unit:'seconds',wrong:{'90':'Take the 1 minute, which is 60 seconds, out of the 90.','10':'A minute is 60 seconds, not 80 or 100.','40':'A minute is 60 seconds, so take 60 from 90.'},then:bar(1,30,true),after:'90 take away 60 leaves 30. So 1 min 30 s.',hint:'Take 60 seconds out first.'},
  {k:'type',say:'200 seconds. How many whole minutes can you take out?',pic:[box('t',80,45,136,20,'pale','200 seconds',{flat:true,line:true,size:10})],answer:'3',unit:'minutes',wrong:{'2':'Two minutes is 120 seconds. Is there room for one more?','4':'Four minutes is 240 seconds. That is too many.','20':'Each minute is 60 seconds, not 10.'},then:bar(3,20,true),after:'3 minutes is 180 seconds, with 20 seconds left over.',hint:'Count in sixties: 60, 120, 180.'},
  {k:'choose',say:'Who held their breath longer?',pic:[pic('a','boy',36,38,32),pic('b','girl',124,38,32),text('at',36,68,'Ben: 1 min 5 s',9),text('bt',124,68,'Mei: 70 s',9)],options:[{t:'Mei',ok:true},{t:'Ben',why:'Change 1 min 5 s into seconds first. Is it more than 70?'},{t:'Same time',why:'1 min 5 s is 65 seconds. Compare that with 70.'}],after:'Ben held it 65 s. Mei held it 70 s, which is longer.',hint:'1 minute is 60 seconds.'},
  {k:'many',say:'Tap every time that is longer than 2 minutes.',cards:['100 s','121 s','1 min 59 s','150 s','2 min 1 s'],ok:[1,3,4],wrong:{0:'100 seconds is less than 120.',2:'1 min 59 s is one second short of 2 minutes.'},after:'2 minutes is 120 seconds, so you need more than 120.',hint:'How many seconds are 2 minutes?'},
  {k:'type',story:'A lift ride takes 45 seconds up and 50 seconds down.',say:'Altogether it is 1 minute and how many seconds?',answer:'35',unit:'seconds',wrong:{'95':'95 seconds holds a whole minute. Take 60 out.','5':'A minute is 60 seconds, not 90.','45':'Add the two rides first.'},then:bar(1,35,true),after:'45 + 50 = 95 seconds, which is 1 min 35 s.',hint:'Add first, then take 60 out.'},
 ],
 film:{scenes:[
  {say:'Jun says, I can stand on one leg for a whole minute!',pic:[pic('j','boy',44,44,48),text('t',112,50,'1 minute?',16)]},
  {say:'His friend starts the watch. Each tick of the thin hand is one second.',pic:watch(0,80,43,36),then:watch(10,80,43,36)},
  {say:'Ten, twenty, thirty. Jun wobbles!',pic:watch(10,80,43,36),then:watch(30,80,43,36)},
  {say:'How many seconds does the hand need to make one whole minute?',pic:watch(30,80,43,36),ask:{options:['60','100','30'],ok:0,no:{1:'That is how we count money cents. Watch the hand go round.',2:'30 only takes the hand half way round.'}}},
  {say:'Once round is sixty seconds, and that is one minute.',pic:watch(30,80,43,36),then:watch(60,80,43,36)},
  {say:'Jun lasts one minute and fifteen seconds. How long is that in seconds?',pic:bar(1,15),ask:{options:['75 seconds','115 seconds','16 seconds'],ok:0,no:{1:'That would need a minute of one hundred seconds.',2:'The one is a whole minute, not one second.'}}},
  {say:'Sixty, and fifteen more. Seventy five seconds.',pic:bar(1,15),then:bar(1,15,true)},
  {say:'Two minutes is two lots of sixty, which is one hundred and twenty seconds.',pic:bar(2,0),then:bar(2,0,true)},
  {say:'Remember: every minute is sixty seconds.',pic:watch(0,80,43,36),then:[...watch(60,80,43,36)]},
 ]},
};
export default lesson;
