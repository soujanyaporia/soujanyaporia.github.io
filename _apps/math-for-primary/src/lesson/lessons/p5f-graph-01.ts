import {table,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p4s-graph-01';

/**
 * Read a table, for older children. The idea: find the row and the column, then use the numbers where they meet.
 * What children get wrong: they take the neighbouring row, or add the wrong way (across when they need down).
 */
const HEAD=['Stall','Fri','Sat','Sun'],ROWS=[['Chicken rice','86','120','105'],['Laksa','54','75','90'],['Satay','40','95','70']];
const W=[52,30,30,30];
const sales=(row=0,col=0,found=false,more:Picture=[]):Picture=>[...table('t',9,20,W,[HEAD,...ROWS],14).map(s=>{const [r,c]=s.id.slice(1).split('_').map(Number);return {...s,size:r&&c?9:8,fill:r===0?(c===col&&col?'yellow':'sky'):r===row&&c===col&&found?'orange':r===row||(c===col&&col>0)?'yellow':'white'} as Shape;}),text('ttl',80,13,'Plates sold at the hawker centre',8),...more];
const sum=(t:string):Picture=>[text('sum',80,87,t,9,'orange')];
const lesson:FlowLesson={
 film:base.film,
 can:'find the numbers you need in a table, then add or compare them',
 beats:[
  {k:'slide',say:'Slide down to the row for satay.',min:1,max:3,start:1,goal:3,pic:r=>sales(r),off:r=>`That is the ${ROWS[r-1][0].toLowerCase()} row.`,after:'This row holds all the satay sales.',hint:'Read the first column.'},
  {k:'slide',say:'Now slide across to Saturday.',min:1,max:3,start:1,goal:2,pic:c=>sales(3,c),off:c=>`That is ${['','Friday','Saturday','Sunday'][c]}.`,then:sales(3,2,true),after:'Satay row, Saturday column: 95 plates.',hint:'Sat is short for Saturday.'},
  {k:'choose',story:'Kumar is asked for laksa sold on Sunday. He says 105.',say:'What went wrong?',pic:sales(),options:[{t:'He read the chicken rice row',ok:true},{t:'He read the Friday column',why:'105 is in the Sunday column. Check the row.'},{t:'He added two numbers',why:'105 is printed in the table. Find whose row it is in.'}],then:sales(2,3,true),after:'105 is chicken rice. Laksa on Sunday is 90.',hint:'Find 105 and read across to its name.'},
  {k:'tap',say:'Tap the number of chicken rice plates sold on Friday.',pic:sales(),hit:['t1_1','t1_2','t2_1','t3_1'],ok:['t1_1'],wrong:{t1_2:'That is Saturday.',t2_1:'That is laksa on Friday.',t3_1:'That is satay on Friday.'},then:sales(1,1,true),after:'Chicken rice row, Friday column: 86.',hint:'First row, first number.'},
  {k:'type',say:'How many laksa plates over all three days?',pic:sales(2),answer:'219',wrong:{'129':'That is only two days.','180':'Add 54, 75 and 90 exactly.','255':'That is satay or a slip. Use the laksa row.'},then:sales(2,0,false,sum('54 + 75 + 90 = 219')),after:'54 + 75 + 90 = 219.',hint:'Add along the laksa row.'},
  {k:'type',say:'How many plates were sold altogether on Saturday?',pic:sales(0,2),answer:'290',wrong:{'311':'Altogether on Saturday means the Saturday column only.','215':'Add all three stalls.'},then:sales(0,2,false,sum('120 + 75 + 95 = 290')),after:'120 + 75 + 95 = 290.',hint:'Add down the Sat column.'},
  {k:'type',say:'How many more satay plates on Saturday than on Friday?',pic:sales(3),answer:'55',wrong:{'135':'How many more means take away.','25':'Compare Saturday with Friday, not Sunday.','95':'That is Saturday alone. Take away Friday.'},then:sales(3,0,false,sum('95 − 40 = 55')),after:'95 − 40 = 55.',hint:'Read both from the satay row.'},
  {k:'choose',say:'Which stall sold the most on Sunday?',pic:sales(0,3),options:[{t:'Chicken rice',ok:true},{t:'Laksa',why:'90 is less than 105.'},{t:'Satay',why:'70 is the smallest Sunday number.'}],then:sales(1,3,true),after:'105 is the biggest number in the Sunday column.',hint:'Compare the three Sunday numbers.'},
  {k:'many',say:'Tap every true sentence.',pic:sales(),cards:['Saturday was busiest for satay','Laksa sold more on Sunday than Saturday','Chicken rice beat laksa every day','Satay sold 100 on Saturday'],ok:[0,1,2],wrong:{3:'The table says 95, a little less than 100.'},after:'Check each one with its row and column.',hint:'Read the row for the stall named.'},
 ],
};
export default lesson;
