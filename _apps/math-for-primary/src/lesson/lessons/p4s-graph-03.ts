import {frac,pic,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {wheel} from './shared-data';

/**
 * Read a pie chart. The idea: the whole circle is everyone; a slice is that fraction of everyone.
 * What children get wrong: they read a quarter slice as “4”, or think a bigger slice always means more.
 */
/** One orange slice of `v` out of 40 children. */
const part=(v:number):Picture=>{const [n,d]=({5:[1,8],10:[1,4],15:[3,8],20:[1,2],25:[5,8],30:[3,4],35:[7,8]} as Record<number,[number,number]>)[v];return [...wheel('p',46,45,38,[{v,fill:'orange'},{v:40-v,fill:'pale'}]),text('all',116,16,'40 children',9,'grey'),frac('f',116,42,n,d,14,'orange'),text('n',116,76,`${v} like swimming`,9)];};
/** How 40 children go to school: half walk, a quarter bus, an eighth each car and bike. */
const SCHOOL=[{v:4,fill:'orange' as Paint,t:'Walk'},{v:2,fill:'blue' as Paint,t:'Bus'},{v:1,fill:'green' as Paint,t:'Car'},{v:1,fill:'yellow' as Paint,t:'Bike'}];
const school=(total='40 children',x=58,more:Picture=[]):Picture=>[...wheel('s',x,46,40,SCHOOL,8),text('tt',128,20,total,9),...more];
/** A quarter is comics, out of `all` books. */
const books=(all:string,more:Picture=[]):Picture=>[...wheel('b',52,46,39,[{v:1,fill:'purple',t:'Comics'},{v:3,fill:'pale',t:'Others'}],8),text('tt',126,24,all,10),...more];
/** 48 books in four equal quarters. */
const quarters=(each:string):Picture=>[...wheel('b',52,46,39,[1,2,3,4].map(i=>({v:1,fill:(i===1?'purple':'pale') as Paint,t:each})),9),text('tt',126,24,'48 books',10),text('eq',126,56,`48 ÷ 4 = ${each}`,9,'purple')];
/** Two pies of different wholes. */
const pair=(labels=false):Picture=>[...wheel('a',40,42,32,[{v:1,fill:'teal',...(labels?{t:'5'}:{})},{v:1,fill:'pale'}],10),...wheel('c',120,42,32,[{v:1,fill:'teal',...(labels?{t:'10'}:{})},{v:3,fill:'pale'}],10),text('at',40,86,'10 pets',9),text('ct',120,86,'40 pets',9)];
/** The travel pie, with the class written beside it. */
const tall=(parts:{v:number;fill:Paint;t?:string}[]):Picture=>[...wheel('s',58,45,40,parts,9),text('fr',128,18,'40 friends',9,'grey')];
const lesson:FlowLesson={
 can:'use a slice of a pie chart to find how many it stands for',
 beats:[
  {k:'slide',say:'40 children. Slide until half of them like swimming.',min:5,max:35,step:5,start:5,goal:20,pic:part,off:v=>v<20?`${v} children is less than half the circle.`:`${v} children is more than half the circle.`,after:'Half the circle stands for half of 40, which is 20.',hint:'Half the circle means a straight line across.'},
  {k:'slide',say:'Now show a quarter of the children.',min:5,max:35,step:5,start:25,goal:10,pic:part,off:v=>v<10?'That is less than a quarter of the circle.':'That slice is bigger than a quarter.',after:'A quarter of 40 is 10. The slice has a square corner.',hint:'A quarter is half of a half.'},
  {k:'choose',story:'48 books are shown. Comics take a quarter. Aisha says there are 4 comics.',say:'What would you tell her?',pic:books('48 books'),options:[{t:'A quarter of 48 is 12',ok:true},{t:'She is right: a quarter means 4',why:'The 4 in a quarter means 4 equal parts, not 4 books.'},{t:'A quarter of 48 is 44',why:'That is 48 take away 4. Share 48 into 4 equal parts.'}],then:quarters('12'),after:'Share 48 books into 4 equal parts. Each part is 12.',hint:'How many in each of 4 equal parts?'},
  {k:'tap',say:'Tap the slice for half the children.',pic:school(),hit:['s0','s1','s2','s3'],ok:['s0'],wrong:{s1:'That slice is a quarter of the circle.',s2:'That is a small slice, an eighth.',s3:'That is a small slice, an eighth.'},then:school('40 children',58,[frac('f',128,48,1,2,12,'orange')]),after:'Walk takes half of the circle.',hint:'Half is the biggest share here.'},
  {k:'type',say:'40 children in all. How many take the bus?',pic:school(),answer:'10',wrong:{'4':'The bus slice is a quarter. A quarter of 40 is not 4.','20':'That is the walkers, half of the circle.','5':'That is an eighth of 40.'},then:school('40 children',58,[text('e',128,50,'40 ÷ 4 = 10',9,'blue')]),after:'Bus is a quarter, so it is 40 ÷ 4 = 10.',hint:'What fraction is the bus slice?'},
  {k:'type',say:'The car slice is half of the bus slice. How many by car?',pic:school(),answer:'5',wrong:{'10':'That is the bus. Halve it.','8':'Share 40 into 8 equal parts.','1':'A slice stands for many children.'},then:school('40 children',58,[frac('f',128,42,1,8,11,'green'),text('e',128,70,'40 ÷ 8 = 5',9,'green')]),after:'Car is one eighth of the circle: 40 ÷ 8 = 5.',hint:'Half of a quarter is an eighth.'},
  {k:'type',say:'How many more children walk than take the bus?',pic:school(),answer:'10',wrong:{'20':'That is the walkers only. Take away the bus riders.','30':'More than means take away, not add.','2':'Work out how many children each slice is.'},then:school('40 children',58,[text('e',128,50,'20 − 10 = 10',9,'orange')]),after:'20 walk and 10 take the bus: 10 more walk.',hint:'Find both numbers first.'},
  {k:'choose',say:'Another class: the bus slice stands for 15. How many children altogether?',pic:school('? children'),options:[{t:'60',ok:true},{t:'15',why:'15 is only the bus slice. The whole circle is bigger.'},{t:'19',why:'The bus slice is a quarter, so you need 4 of them.'}],then:school('60 children',58,[text('e',128,50,'15 × 4 = 60',9,'blue')]),after:'The bus is a quarter, so 4 quarters make 15 × 4 = 60.',hint:'How many bus slices fill the circle?'},
  {k:'choose',say:'Which teal slice stands for more pets?',pic:pair(),options:[{t:'The quarter of 40 pets',ok:true},{t:'The half of 10 pets',why:'It looks bigger, but half of 10 is only 5.'},{t:'They stand for the same',why:'Work out each one: half of 10, then a quarter of 40.'}],then:pair(true),after:'Half of 10 is 5, but a quarter of 40 is 10.',hint:'Look at the total under each chart.'},
  {k:'many',say:'Tap every true sentence about the 40 children.',pic:school(),cards:['Half of them walk','8 ride a bike','Bus and car together is 15','Car and bike are a quarter'],ok:[0,2,3],wrong:{1:'Bike is an eighth of 40. That is 5.'},after:'10 by bus and 5 by car make 15. Car and bike make a quarter.',hint:'Find the number for each slice first.'},
 ],
 film:{scenes:[
  {say:'Ben asked 40 friends how they get to school.',pic:[pic('b','boy',24,48,30),pic('c','bus',84,28,30),pic('h','house',130,62,30),pic('d','car',84,66,26),text('n',132,26,'40',18)]},
  {say:'A pie chart puts everyone into one circle. The whole circle is 40 friends.',pic:wheel('s',80,45,40,[{v:1,fill:'pale'}]),then:[...wheel('s',80,45,40,[{v:1,fill:'pale',t:'40',out:0}],14)]},
  {say:'Half the circle walks to school.',pic:wheel('s',80,45,40,[{v:4,fill:'pale'},{v:4,fill:'pale'}]),then:wheel('s',80,45,40,[{v:4,fill:'orange',t:'Walk'},{v:4,fill:'pale'}],9)},
  {say:'How many friends is half of this circle?',pic:tall([{v:4,fill:'orange',t:'Walk'},{v:4,fill:'pale'}]),ask:{options:['20','2','40'],ok:0,no:{1:'The circle has 2 halves. How many friends are in one half?',2:'40 is the whole circle.'}}},
  {say:'Half of 40 is 20. The bus takes a quarter.',pic:tall([{v:4,fill:'orange',t:'Walk'},{v:4,fill:'pale'}]),then:[...tall([{v:4,fill:'orange',t:'Walk'},{v:2,fill:'blue',t:'Bus'},{v:2,fill:'pale'}]),text('e',128,48,'20',20,'orange')]},
  {say:'What is a quarter of 40?',pic:[...tall([{v:4,fill:'orange',t:'Walk'},{v:2,fill:'blue',t:'Bus'},{v:2,fill:'pale'}])],ask:{options:['10','4','8'],ok:0,no:{1:'A quarter means 4 equal parts. How big is each part?',2:'Share 40 into 4 parts, not 5.'}}},
  {say:'10 friends. The last quarter is split between car and bike.',pic:tall([{v:4,fill:'orange',t:'Walk'},{v:2,fill:'blue',t:'10'},{v:2,fill:'pale'}]),then:[...tall([{v:4,fill:'orange',t:'20'},{v:2,fill:'blue',t:'10'},{v:1,fill:'green',t:'5'},{v:1,fill:'yellow',t:'5'}]),text('e',128,48,'= 40',16)]},
  {say:'Remember: the whole circle is everyone. Each slice is a fraction.',pic:wheel('s',80,45,40,SCHOOL,9),then:wheel('s',80,45,40,[{v:4,fill:'orange',t:'1/2'},{v:2,fill:'blue',t:'1/4'},{v:1,fill:'green',t:'1/8'},{v:1,fill:'yellow',t:'1/8'}],9)},
 ]},
};
export default lesson;
