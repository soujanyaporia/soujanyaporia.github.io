import {box,brace,centre,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {units} from './shared-ratio';

/**
 * Share in a ratio. The idea: line all the parts up into one bar that holds the whole amount; one part = total ÷ number of parts.
 * What children get wrong: they divide the total by one of the ratio numbers.
 */
/** One long bar of parts, coloured by whose they are, with `v` in each. */
const whole=(list:[Paint,number][],v='',total='',u=14,id='w'):Picture=>{const n=list.reduce((a,[,c])=>a+c,0),x0=80-n*u/2;let at=0;return [...list.flatMap(([fill,c],j)=>{const out=units(`${id}${j}_`,x0+at*u,48,c,u,fill,v,20);at+=c;return out;}),...(total?[brace('tot',x0,x0+n*u,33,total,{over:true,size:9})]:[])];};
/** Ali's and Bala's parts as two rows. */
const apart=(a:number,b:number,v=''):Picture=>centre([text('n0',34,31,'Ali',9,'ink',{at:'end'}),text('n1',34,63,'Bala',9,'ink',{at:'end'}),...units('w0_',40,28,a,18,'orange',v,16),...units('w1_',40,60,b,18,'teal',v,16)]);
/** Stickers dealt into `n` equal boxes. */
const share=(each:number,n=7,total=35):Picture=>[...whole([['orange',3],['teal',n-3]],each?String(each):'',`${total} stickers`),text('l',80,76,`used ${each*n}, left ${total-each*n}`,10,total-each*n?'orange':'green')];
const lesson:FlowLesson={
 can:'share any total in a ratio, by finding one part first',
 beats:[
  {k:'slide',say:'Share 35 stickers into 7 equal parts. Fill each one.',min:0,max:5,start:1,goal:5,pic:share,off:v=>`${35-7*v} stickers are still left over.`,after:'Each part holds 5, and all 35 are used.',hint:'Add one to every part until none are left.'},
  {k:'tap',say:'Ali : Bala = 3 : 4. Tap Ali’s share of the 35.',pic:[...whole([['orange',3],['teal',4]],'5','35 stickers'),box('a',32,76,30,15,'white','12',{size:10,line:true}),box('b',80,76,30,15,'white','15',{size:10,line:true}),box('c',128,76,30,15,'white','20',{size:10,line:true})],hit:['a','b','c'],ok:['b'],wrong:{a:'Count Ali’s orange parts again. Each holds 5.',c:'20 is the teal share, which is Bala’s.'},after:'3 parts × 5 = 15 for Ali.',hint:'How many orange parts, and how many in each?'},
  {k:'choose',story:'Hakim shares $35 in the ratio 2 : 5. He writes $35 ÷ 2.',say:'What should he divide by?',pic:whole([['orange',2],['teal',5]],'?','$35',17),options:[{t:'7, all the parts',ok:true},{t:'5, the bigger number',why:'The $35 fills the orange parts too.'},{t:'2 is right',why:'$35 ÷ 2 splits it into halves. Are there only 2 parts?'}],then:whole([['orange',2],['teal',5]],'$5','$35',17),after:'2 + 5 = 7 parts, so each part is $5.',hint:'Count every box in the bar.'},
  {k:'type',say:'Share 32 marbles in 3 : 5. How many in the first share?',pic:whole([['orange',3],['teal',5]],'?','32'),answer:'12',wrong:{'4':'That is one part. The first share has 3 parts.','20':'That is the second share. The first has 3 parts.','10':'Do not divide 32 by 3. Count 8 parts first.'},then:whole([['orange',3],['teal',5]],'4','32'),after:'32 ÷ 8 = 4, and 3 × 4 = 12.',hint:'How many parts altogether?'},
  {k:'drag',say:'Share 24 squares in 1 : 3. Drag each number home.',pic:[...whole([['orange',1],['teal',3]],'?','24 squares',24).map(s=>({...s,y:s.y-10})),box('z1',28,62,30,17,'white','',{flat:true,line:true}),box('z2',132,62,30,17,'white','',{flat:true,line:true}),text('t1',28,82,'first share',8),text('t2',132,82,'second share',8),box('p6',56,62,14,14,'yellow','6',{size:9}),box('p18',72,62,14,14,'yellow','18',{size:9}),box('p8',88,62,14,14,'yellow','8',{size:9}),box('p16',104,62,14,14,'yellow','16',{size:9})],move:['p6','p18','p8','p16'],into:{z1:['p6'],z2:['p18']},wrong:'There are 4 parts, not 3. What is in each part?',after:'24 ÷ 4 = 6. Shares are 6 and 18.',hint:'1 + 3 parts share the 24.'},
  {k:'type',story:'Red, blue and green beads are in the ratio 4 : 5 : 3. There are 60 beads.',say:'How many red beads?',pic:whole([['red',4],['blue',5],['green',3]],'?','60 beads',11),answer:'20',wrong:{'15':'That is 60 ÷ 4. All three colours share the beads.','5':'That is one part. Red has 4 parts.','25':'That is the blue share. Red has 4 parts.'},then:whole([['red',4],['blue',5],['green',3]],'5','60 beads',11),after:'12 parts, 5 beads each. Red has 4 × 5 = 20.',hint:'Add all three numbers of the ratio first.'},
  {k:'choose',say:'Which check shows the shares are right?',story:'$63 is shared in the ratio 4 : 5. The shares are $28 and $35.',pic:apart(4,5,'$7'),options:[{t:'$28 + $35 = $63',ok:true},{t:'$35 − $28 = $7',why:'That is one part. It does not show that all $63 was shared.'},{t:'4 + 5 = 9',why:'That counts the parts. It does not check the money.'}],after:'The shares add to the total, and 28 : 35 = 4 : 5.',hint:'Every dollar went to someone.'},
  {k:'type',story:'At a hawker stall, $90 of takings is split between two helpers in the ratio 7 : 8.',say:'How much does the second helper get, in dollars?',answer:'48',unit:'$',pic:whole([['orange',7],['teal',8]],'?','$90',9.5),wrong:{'42':'That is the first helper, with 7 parts.','6':'That is one part. The second helper has 8.','45':'Halves would be 1 : 1. Use 15 parts.'},then:whole([['orange',7],['teal',8]],'6','$90',9.5),after:'15 parts of $6. The second share is 8 × $6 = $48.',hint:'7 + 8 parts make $90.'},
  {k:'type',story:'Ali and Bala share sweets in the ratio 2 : 3. Ali gets 14.',say:'How many sweets were there altogether?',pic:apart(2,3,'?'),answer:'35',wrong:{'21':'That is Bala’s share. Add Ali’s too.','70':'14 is 2 parts, not 1.','5':'5 is the number of parts. How big is each?'},then:apart(2,3,'7'),after:'2 parts are 14, so 1 part is 7. All 5 parts make 35.',hint:'14 fills Ali’s 2 parts.'},
 ],
 film:{scenes:[
  {say:'Ali and Bala have thirty five stickers to share, in the ratio three to four.',pic:whole([['orange',3],['teal',4]],'','35')},
  {say:'Ali says, thirty five cannot even be divided by three nicely. Is he stuck?',pic:[...apart(3,4),text('q',136,48,'35 ÷ 3 ?',9,'orange')]},
  {say:'Push all the parts together. How many equal parts hold the stickers?',pic:whole([['orange',3],['teal',4]],'','35'),ask:{options:['Seven','Three','Four'],ok:0,no:{1:'Those are only Ali’s parts. Bala’s hold stickers too.',2:'Those are only Bala’s parts. Ali’s hold stickers too.'}}},
  {say:'Seven parts. Thirty five divided by seven is five in each.',pic:whole([['orange',3],['teal',4]],'','35'),then:whole([['orange',3],['teal',4]],'5','35')},
  {say:'Pull them apart again. Ali has fifteen, Bala has twenty.',pic:apart(3,4,'5'),then:[...apart(3,4,'5'),text('s0',146,31,'15',12,'orange'),text('s1',146,63,'20',12,'teal')]},
  {say:'Three people? The same plan. Two to three to one, sharing thirty dollars.',pic:whole([['orange',2],['teal',3],['purple',1]],'','$30',20)},
  {say:'How much is one part here?',pic:whole([['orange',2],['teal',3],['purple',1]],'?','$30',20),ask:{options:['Five dollars','Ten dollars','Fifteen dollars'],ok:0,no:{1:'Count the parts again. It is more than three.',2:'That makes two parts only.'}}},
  {say:'Six parts, five dollars each. Ten, fifteen and five dollars.',pic:whole([['orange',2],['teal',3],['purple',1]],'?','$30',20),then:whole([['orange',2],['teal',3],['purple',1]],'$5','$30',20)},
  {say:'Count all the parts. Find one part. Then multiply.',pic:whole([['orange',2],['teal',3],['purple',1]],'','',20),then:whole([['orange',2],['teal',3],['purple',1]],'1u','',20)},
 ]},
};
export default lesson;
