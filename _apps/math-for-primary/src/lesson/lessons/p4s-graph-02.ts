import {box,dot,line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {lineGraph,up} from './shared-data';

/**
 * Read a line graph. The idea: each point is an amount; the line between two points shows how it changed.
 * What children get wrong: they read the steepness or the squares climbed as the value.
 */
const TIMES=['9 am','11 am','1 pm','3 pm','5 pm'],T=[25,30,35,25,25];
const X=(i:number)=>26+30*i,Y=up(70,54,35);
const graph=(values=T,names=TIMES,more:Picture=[],dots=true,title='Temperature (°C)',max=35,step=5,labels?:(v:number)=>boolean):Picture=>[...lineGraph('g',{x:26,y:70,w:120,h:54,max,step,names,values,title,dots,labels}),...more];
/** A finger line that stops on each point and reads it. */
const read=(i:number):Picture=>graph(T,TIMES,[line('cur',X(i),70,X(i),Y(T[i]),'red',{dash:true,w:1.2}),line('curh',26,Y(T[i]),X(i),Y(T[i]),'red',{dash:true,w:1.2}),dot('ring',X(i),Y(T[i]),3.6,'red'),box('val',X(i)+(i<4?12:-12),Y(T[i])+(Y(T[i])<28?8:-7),22,11,'yellow',`${T[i]}°`,{size:8,flat:true})]);
/** The changes, written over each piece of the line. */
const changes=(parts:[number,string,string][]):Picture=>parts.map(([i,t,f])=>text(`ch${i}`,(X(i)+X(i+1))/2+(i===2?9:0),Math.min(Y(T[i]),Y(T[i+1]))-(i===2?-4:4),t,8,f as 'green'));
const PLANT=['Wk 1','Wk 2','Wk 3','Wk 4','Wk 5'],H=[4,6,12,12,16];
const plant=(more:Picture=[],v=H):Picture=>graph(v,PLANT,more,true,'Height of Ravi’s plant (cm)',16,2,v=>v%4===0);
const lesson:FlowLesson={
 can:'read a line graph and say how much something went up or down',
 beats:[
  {k:'slide',say:'Slide across the day. Stop at the hottest time.',min:0,max:4,start:0,goal:2,pic:read,off:i=>i<2?`At ${TIMES[i]} it is ${T[i]} degrees. It gets hotter.`:`At ${TIMES[i]} it is ${T[i]} degrees. It was hotter earlier.`,after:'1 pm is the highest point: 35 degrees.',hint:'The highest point is the hottest.'},
  {k:'drag',say:'Ravi measures 20 °C at 7 pm. Drag the dot there.',pic:[...graph([25,30,35,25,25,25],[...TIMES,'7 pm']).filter(s=>!['gs5','gp5'].includes(s.id)),box('z',146,Y(20),8,4,'none','',{flat:true}),dot('p',150,8,3.4,'orange')],move:['p'],into:{z:['p']},wrong:'Go along to 7 pm, then up to the line that says 20.',then:graph([25,30,35,25,25,20],[...TIMES,'7 pm']),after:'Along to 7 pm, up to 20. Then join it to the last point.',hint:'Find 7 pm along the bottom first.'},
  {k:'choose',story:'Jia Hui says it went up 1 degree from 9 am to 11 am, as it climbed 1 line.',say:'What did she miss?',pic:graph(),options:[{t:'Each line is worth 5 degrees',ok:true},{t:'It went down, not up',why:'The line goes up from 9 am to 11 am.'},{t:'She should read 3 pm',why:'The question is about 9 am to 11 am.'}],then:[...graph(),...changes([[0,'+5','green']])],after:'25 to 30 is a rise of 5 degrees.',hint:'Read the numbers at 9 am and 11 am.'},
  {k:'type',say:'How many degrees did it fall from 1 pm to 3 pm?',pic:graph(),answer:'10',unit:'°C',wrong:{'2':'2 lines down, and each line is 5 degrees.','25':'25 is the temperature at 3 pm. How far did it drop?','35':'35 is where it started. Take away where it ended.'},then:[...graph(),...changes([[2,'−10','red']])],after:'35 down to 25 is a fall of 10 degrees.',hint:'Read both points and take away.'},
  {k:'choose',say:'From 3 pm to 5 pm, what happened?',pic:graph(),options:[{t:'It stayed the same',ok:true},{t:'It went down to 0',why:'The line is flat at 25, not at the bottom.'},{t:'It went up',why:'A rising line goes higher. This one is flat.'}],then:[...graph(),...changes([[3,'same','blue']])],after:'A flat line means no change.',hint:'Look at the shape of the line.'},
  {k:'choose',say:'At 3 pm the line fell. Which story fits?',pic:graph(),options:[{t:'A big storm cooled the day',ok:true},{t:'The sun grew hotter',why:'Then the line would go up.'},{t:'Nothing changed',why:'The line drops 10 degrees there.'}],then:[...graph(),...changes([[2,'−10','red']])],after:'A falling line shows something getting less, like heat after rain.',hint:'Falling means it got cooler.'},
  {k:'type',say:'How tall was the plant in week 3?',pic:plant(),answer:'12',unit:'cm',wrong:{'6':'That is week 2.','3':'That is the week number, not the height.','4':'Read up from week 3 to the point.'},then:plant([line('ph',26,up(70,54,16)(12),86,up(70,54,16)(12),'red',{dash:true})]),after:'The week 3 point is on the 12 cm line.',hint:'Start at Wk 3 and go up to the point.'},
  {k:'type',say:'How many centimetres did it grow from week 2 to week 3?',pic:plant(),answer:'6',unit:'cm',wrong:{'12':'That is its height in week 3. Take away week 2.','3':'Each line is 2 cm, not 1.','18':'Growth is the difference.'},then:plant([text('gr',71,26,'6 to 12: +6',8,'green')]),after:'It went from 6 cm to 12 cm: 6 cm more.',hint:'Read week 2 and week 3.'},
  {k:'tap',say:'Tap the two points where the plant stayed the same.',pic:plant().map(s=>s.id.startsWith('gp')?{...s,r:4} as typeof s:s),hit:['gp0','gp1','gp2','gp3','gp4'],ok:['gp2','gp3'],wrong:{gp0:'It grew after week 1.',gp1:'It grew a lot after week 2.',gp4:'It grew from week 4 to week 5.'},then:plant([text('flat',101,27,'flat line',8,'blue')]),after:'Weeks 3 and 4 are joined by a flat line.',hint:'Look for a flat piece of line.'},
  {k:'many',say:'Tap every true sentence about the plant.',pic:plant(),cards:['It never got shorter','It grew fastest from week 2 to 3','It was 16 cm in week 5','It grew 2 cm every week'],ok:[0,1,2],wrong:{3:'Some weeks it grew 6 cm, and one week not at all.'},after:'The steepest piece of line shows the fastest growing.',hint:'Read the points one by one.'},
 ],
 film:{scenes:[
  {say:'Siti watched the thermometer all day and put a dot each time.',pic:[pic('s','sun',130,20,20),...graph([25,25,25,25,25]).filter(s=>!/^g[sp]/.test(s.id))],then:[pic('s','sun',140,14,16),...graph().filter(s=>!/^gs/.test(s.id))]},
  {say:'Join the dots, and the day draws itself.',pic:graph().filter(s=>!/^gs/.test(s.id)),then:graph()},
  {say:'Each dot is an amount. At 9 in the morning it was 25 degrees.',pic:graph(),then:read(0)},
  {say:'What was the temperature at 11 in the morning?',pic:read(0),ask:{options:['30 degrees','1 degree','25 degrees'],ok:0,no:{1:'That counts one line. Read the number on the side.',2:'That was at 9. Move along to 11.'}}},
  {say:'30 degrees. The line shows it climbed by 5.',pic:read(0),then:[...read(1),...changes([[0,'+5','green']])]},
  {say:'Then came 3 o’clock. What do you think the line shows?',pic:graph(),ask:{options:['It got much cooler','It got hotter','Nothing changed'],ok:0,no:{1:'Follow the line. Does it go up or down?',2:'The point at 3 is much lower than at 1.'}}},
  {say:'A storm! The line fell by 10 degrees.',pic:graph(),then:[...graph(),...changes([[2,'−10','red']])]},
  {say:'After that the line is flat. Nothing changed.',pic:graph(),then:[...graph(),...changes([[3,'same','blue']])]},
  {say:'Remember: points show amounts. The line shows how they change.',pic:plant(),then:plant([text('gr',71,26,'6 to 12: +6',8,'green')])},
 ]},
};
export default lesson;
