import {box} from '../../stage/kit';
import type {FlowLesson} from '../types';
import {maths} from './shared-fractionsb';
import base,{share} from './p6s-frac-01';

/**
 * Share a fraction (foundation). The idea: cut each yellow part into equal smaller parts, one for each
 * sharer, then count the small parts in the whole tray. What children get wrong: 1/2 ÷ 3 = 3/2.
 */
const lesson:FlowLesson={
 ...base,
 can:'share a fraction by cutting each part into smaller equal parts',
 beats:[
  {k:'slide',say:'Half a bar of chocolate, 2 children. Slide to share it.',min:1,max:5,start:1,goal:2,pic:v=>share(1,2,v,`1/2 ÷ ${v}`),off:v=>v===1?'One child has it all. Cut it for 2 children.':`That is ${v} shares. There are 2 children.`,after:'Each child gets half of the half.',hint:'2 children, 2 equal rows.'},
  {k:'type',say:'What fraction of the whole bar does each child get?',pic:share(1,2,2,'1/2 ÷ 2'),answer:'1/4',wrong:{'1/2':'That is the whole amount they started with. Each gets less.','1':'Sharing does not give a whole bar each.','2/2':'Do not multiply. Count the pieces in the whole bar.'},then:share(1,2,2,'1/2 ÷ 2','= 1/4'),after:'4 such pieces make the whole bar, so 1/2 ÷ 2 = 1/4.',hint:'Count the pieces in the whole bar.'},
  {k:'slide',say:'Now 1/3 of a bar, shared by 4 children.',min:1,max:6,start:1,goal:4,pic:v=>share(1,3,v,`1/3 ÷ ${v}`),off:v=>`That is ${v} ${v===1?'share':'shares'}. There are 4 children.`,then:share(1,3,4,'1/3 ÷ 4','= 1/12'),after:'12 small pieces make a whole, so each share is 1/12.',hint:'Cut 4 equal rows.'},
  {k:'choose',story:'Ravi works out 1/2 ÷ 3 and writes 3/2.',say:'What went wrong?',pic:maths('q',80,45,'1/2 ÷ 3 = 3/2',19),options:[{t:'Sharing makes less: it is 1/6',ok:true},{t:'It should be 1/5',why:'Cut the half into 3, and the other half into 3 too. How many pieces?'},{t:'Ravi is right',why:'3/2 is more than a whole bar. There was only half.'},{t:'It should be 2/3',why:'Each share must be smaller than 1/2.'}],then:share(1,2,3,'1/2 ÷ 3','= 1/6'),after:'Half a bar cut into 3 gives sixths.',hint:'Can a share be bigger than what was there?'},
  {k:'type',say:'What is 3/5 ÷ 2?',pic:share(3,5,1,'3/5 ÷ 2'),answer:'3/10',wrong:{'6/5':'That is 2 lots of 3/5. Sharing gives less.','3/7':'Do not add 2 to the bottom. Cut each fifth into 2.','1/10':'One share takes a piece from all 3 fifths.'},then:share(3,5,2,'3/5 ÷ 2','= 3/10'),after:'10 pieces in the whole, 3 in each share: 3/10.',hint:'Cut each fifth into 2.'},
  {k:'choose',say:'6/7 of a tray for 3 people. How much each?',pic:share(6,7,1,'6/7 ÷ 3'),options:[{t:'2/7',ok:true},{t:'6/10',why:'Do not add to the bottom. 6 sevenths split 3 ways.'},{t:'18/7',why:'Sharing cannot give more than there was.'},{t:'3/7',why:'3 people with 3 sevenths need 9 sevenths.'}],then:share(6,7,3,'6/7 ÷ 3','= 6/21'),after:'2 sevenths each. The picture shows it too: 6/21, the same amount.',hint:'6 sevenths into 3 equal piles.'},
  {k:'drag',say:'Drag each share to its sharing.',pic:[...[['1/2 ÷ 5',30],['1/3 ÷ 3',80],['3/4 ÷ 3',130]].flatMap(([t,x],i)=>[...maths(`l${i}`,x as number,13,t as string,10),box(`z${i}`,x as number,39,40,28,'pale','',{flat:true,line:true})]),box('a',30,76,28,19,'yellow','1/4',{size:9}),box('b',80,76,28,19,'yellow','1/9',{size:9}),box('c',130,76,28,19,'yellow','1/10',{size:9})],move:['a','b','c'],into:{z0:['c'],z1:['b'],z2:['a']},wrong:'Cut each part into that many smaller parts.',after:'1/10, 1/9 and 1/4.',hint:'3 quarters shared by 3 needs no cutting.'},
  {k:'many',say:'Tap every one that equals 1/6.',cards:['1/2 ÷ 3','1/3 ÷ 2','1/6 ÷ 2','1/4 ÷ 2','2/3 ÷ 4'],ok:[0,1,4],wrong:{2:'A sixth cut into 2 gives twelfths.',3:'A quarter cut into 2 gives eighths.'},after:'Each of those gives one share the size of 1/6.',hint:'Work each one out.'},
  {k:'type',story:'3/4 of a pizza is left. 2 friends share it equally.',say:'What fraction of a whole pizza does each get?',pic:share(3,4,1,'3/4 ÷ 2'),answer:'3/8',wrong:{'6/4':'That is 2 lots. Sharing gives each less.','3/6':'Do not add 2 to the 4. Cut each quarter into 2.','1/8':'Each friend gets a piece from all 3 quarters.'},then:share(3,4,2,'3/4 ÷ 2','= 3/8'),after:'8 pieces in a whole, 3 for each friend.',hint:'Cut every quarter into 2.'},
 ],
};
export default lesson;
