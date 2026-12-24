import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,pbar} from './shared-percent';

/**
 * Up or down by how much. The idea: the starting amount is 100%; the change is measured against it.
 * What children get wrong: comparing the change with the new amount.
 */
/** Before and after, drawn to scale from the same left edge: `u` board units for each 1. */
const both=(a:number,b:number,u:number,unit='',names=['before','after'],tags:[string,string]=['',''],span=0):Picture=>{const x=90-Math.max(a,b,span)*u/2,low=Math.min(a,b);return [text('na',x-4,30,names[0],8,'ink',{at:'end'}),text('nb',x-4,62,names[1],8,'ink',{at:'end'}),
 box('a',x+a*u/2,27,a*u,16,'blue',`${unit==='$'?'$':''}${a}${unit==='$'?'':unit}`,{flat:true,line:true,size:8}),
 box('k',x+low*u/2,59,low*u,16,'blue',b<=a?`${unit==='$'?'$':''}${b}${unit==='$'?'':unit}`:'',{flat:true,line:true,size:8}),
 ...(a===b?[]:[box('d',x+(low+Math.max(a,b))*u/2,59,Math.abs(b-a)*u,16,b>a?'orange':'white',undefined,{flat:true,line:true})]),
 ...(b>a?[text('bt',x+b*u/2,77,tags[1]||`${unit==='$'?'$':''}${b}${unit==='$'?'':unit}`,9)]:tags[1]?[text('bt',x+low*u/2,77,tags[1],9,'orange')]:[]),...(tags[0]?[text('at',x+a*u/2,13,tags[0],9)]:[])];};
const lesson:FlowLesson={
 can:'say how big a rise or fall is as a percentage of the start',
 beats:[
  {k:'slide',say:'A plant is 20 cm tall. Let it grow by 50%.',min:20,max:40,step:5,start:20,goal:30,pic:v=>both(20,v,2.4,' cm',['was','now'],['',v>20?`grew ${v-20} cm`:`${v} cm`],30),off:v=>`It grew ${v-20} cm. What is 50% of the 20 cm it started with?`,after:'50% of 20 cm is 10 cm, so it is now 30 cm.',hint:'50% means half of the starting height.'},
  {k:'type',say:'A price falls from $40 to $36. Percentage decrease?',pic:both(40,36,2.6,'$'),answer:'10',unit:'%',wrong:{'4':'$4 is the drop. What part of $40 is $4?','11':'You compared with the new price. Use the price at the start.','90':'90% is what is left. How much was lost?'},then:both(40,36,2.6,'$',['before','after'],['100% = $40','down $4 = 10%']),after:'The drop is $4, and $4 out of $40 is 10%.',hint:'Compare the drop with $40.'},
  {k:'choose',story:'A club grows from 200 members to 250. Devi says, “50 out of 250, so 20%.”',say:'What is the percentage increase?',pic:both(200,250,0.42,'',['before','after']),options:[{t:'25%',ok:true},{t:'20%',why:'That compares with the new number. The club started with 200.'},{t:'50%',why:'50 is a number of members, not a percentage.'}],then:pbar(5,4,{4:'200',5:'250'},{0:'0%',4:'100%',5:'125%'},{fill:'blue'}),after:'50 out of the starting 200 is 25%.',hint:'What did the club start with?'},
  {k:'tap',say:'Tap the amount you compare the change with.',pic:[card('a',34,44,'80',40,28,'white',14),card('b',126,44,'100',40,28,'white',14),text('t',80,49,'→',18),text('x',34,72,'start',9),text('y',126,72,'end',9)],hit:['a','b'],ok:['a'],wrong:'That is where it ended. The change is measured from where it began.',then:both(80,100,1,'',['start','end'],['100%','up 20 = 25%']),after:'80 is the start, so the rise of 20 is 20 out of 80: 25%.',hint:'Which number came first?'},
  {k:'type',say:'A ticket goes from $60 to $75. Percentage increase?',pic:both(60,75,1.4,'$'),answer:'25',unit:'%',wrong:{'15':'$15 is the rise. What part of $60 is it?','20':'You compared with $75. Start from $60.','125':'125% is the new price. How much is the rise?'},then:both(60,75,1.4,'$',['before','after'],['100% = $60','up $15 = 25%']),after:'$15 out of $60 is one quarter, so 25%.',hint:'What fraction of $60 is $15?'},
  {k:'tap',say:'Both rose by 10. Tap the bigger percentage rise.',pic:[card('a',44,45,'20 to 30',60,28,'white',12),card('b',116,45,'90 to 100',60,28,'white',12)],hit:['a','b'],ok:['a'],wrong:'10 is a small part of 90. What part of 20 is it?',then:[card('a',44,45,'up 50%',60,28,'yellow',12),card('b',116,45,'up 11%',60,28,'white',12)],after:'10 is half of 20, but only a ninth of 90.',hint:'What part of each starting number is 10?'},
  {k:'type',say:'A quantity changes from 160 to 120. Percentage decrease?',pic:both(160,120,0.7),answer:'25',unit:'%',wrong:{'40':'40 is the fall. Compare it with 160.','33':'You compared with 120. Use the start.','75':'75% is what is left.'},then:both(160,120,0.7,'',['before','after'],['100% = 160','down 40 = 25%']),after:'40 out of 160 is one quarter: a 25% decrease.',hint:'What fraction of 160 is the fall?'},
  {k:'choose',story:'A $100 bike goes up 10%. Later it goes down 10%.',say:'What is the price now?',pic:both(100,110,1,'$'),options:[{t:'$99',ok:true},{t:'$100',why:'The second 10% is taken from $110, not from $100.'},{t:'$120',why:'The second change goes down.'}],then:both(110,99,1,'$',['was','now'],['','down $11']),after:'10% of $110 is $11, so the price is $99.',hint:'10% of what, the second time?'},
  {k:'many',say:'Tap every change that is a 20% increase.',cards:['50 to 60','80 to 100','150 to 180','100 to 80','10 to 12'],ok:[0,2,4],wrong:{1:'20 out of 80 is 25%.',3:'That one goes down.'},after:'In each, the rise is one fifth of the start.',hint:'Find the rise, then compare it with the start.'},
  {k:'type',story:'East Coast Park: a bike hire had 120 riders on Saturday and 180 on Sunday.',say:'What is the percentage increase?',pic:both(120,180,0.6,'',['Sat','Sun']),answer:'50',unit:'%',wrong:{'60':'60 is the rise. Compare it with 120.','33':'You compared with 180. Start from Saturday.','150':'150% is Sunday compared with Saturday. How much is the rise?'},then:both(120,180,0.6,'',['Sat','Sun'],['100% = 120','up 60 = 50%']),after:'60 out of 120 is half, so it rose by 50%.',hint:'How big is the rise compared with Saturday?'},
 ],
 film:{scenes:[
  {say:'Mei’s plant and Jun’s plant both grew ten centimetres. Who grew more?',pic:[card('a',80,26,'Mei: 20 cm to 30 cm',110,22,'white',11),card('b',80,62,'Jun: 50 cm to 60 cm',110,22,'white',11)]},
  {say:'Ten centimetres each. So is it a tie?',pic:both(20,30,1.8,' cm',['Mei','now']),then:both(50,60,1.8,' cm',['Jun','now'])},
  {say:'Look at where each one started. Which growth is bigger for its plant?',pic:[card('a',44,44,'20 cm + 10',64,28,'white',11),card('b',116,44,'50 cm + 10',64,28,'white',11)],ask:{options:['Mei’s','Jun’s'],ok:0,no:{1:'Ten is a small part of fifty, but a big part of twenty.'}}},
  {say:'Mei’s plant added half of itself. That is fifty per cent.',pic:both(20,30,1.8,' cm',['was','now']),then:both(20,30,1.8,' cm',['was','now'],['100%','up 50%'])},
  {say:'Jun’s plant added one fifth of itself. That is only twenty per cent.',pic:both(50,60,1.8,' cm',['was','now']),then:both(50,60,1.8,' cm',['was','now'],['100%','up 20%'])},
  {say:'Now a fall. Fifty falls to forty. Ten out of which number?',pic:both(50,40,2.2,''),ask:{options:['Out of 50','Out of 40'],ok:0,no:{1:'Forty is where it ended. Compare with where it started.'}}},
  {say:'Out of fifty, the start. Ten out of fifty is a twenty per cent decrease.',pic:both(50,40,2.2,''),then:both(50,40,2.2,'',['before','after'],['100%','down 20%'])},
  {say:'Remember: always compare the change with the amount you started from.',pic:both(20,30,1.8,' cm',['was','now']),then:both(20,30,1.8,' cm',['start','now'],['100%','up 50%'])},
 ]},
};
export default lesson;
