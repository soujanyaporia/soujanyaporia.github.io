import {line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p3s-graph-01';
import {barGraph,sideBars,up} from './shared-data';

/**
 * Read a bar graph, for older children. The idea: work out what one step is worth, even between labelled lines.
 * What children get wrong: they count steps as ones, or cannot read a bar that ends between lines.
 */
const rides=(v:number,read=true):Picture=>sideBars('s',{max:200,step:40,rows:[{name:'Bus',v:160,fill:'sky'},{name:'MRT',v,fill:'orange',read},{name:'Walk',v:60,fill:'sky'}]});
const visitors=(more:Picture=[],labels=(v:number)=>v%200===0):Picture=>[...barGraph('g',{x:26,y:72,w:124,h:56,max:600,step:100,names:['Jan','Feb','Mar','Apr'],values:[300,500,200,450],labels,title:'Visitors to the library'}),...more];
const money=barGraph('m',{x:24,y:72,w:126,h:56,max:100,step:25,names:['Mei','Ben','Siti'],values:[75,50,100],labels:v=>v%50===0,title:'Money saved ($)'});
const lesson:FlowLesson={
 film:base.film,
 can:'read a bar graph by first finding what one step is worth',
 beats:[
  {k:'slide',say:'Pull the MRT bar until it shows 120 riders.',min:0,max:200,step:20,start:40,goal:120,pic:v=>rides(v),off:v=>v<120?`It shows ${v}. Pull it further.`:`It shows ${v}. Push it back.`,after:'120 is on the third line after 0: 40, 80, 120.',hint:'The lines go up in forties.'},
  {k:'slide',say:'No number now. Show 140 riders.',min:0,max:200,step:20,start:40,goal:140,pic:v=>rides(v,false),off:v=>`That bar shows ${v}.`,then:rides(140),after:'140 is halfway between the 120 and 160 lines.',hint:'Halfway between two lines.'},
  {k:'choose',story:'Ravi says Sam scored 3 goals, because his bar passes 3 steps.',say:'What went wrong?',pic:barGraph('k',{x:24,y:72,w:126,h:56,max:25,step:5,names:['Sam','Tia'],values:[15,20]}),options:[{t:'Each step is worth 5 goals',ok:true},{t:'He should read Tia’s bar',why:'The question is about Sam.'},{t:'Nothing is wrong',why:'Look at the numbers up the side.'}],after:'3 steps of 5 goals is 15.',hint:'What number is the first line?'},
  {k:'type',say:'Each gap between lines is how many visitors?',pic:visitors(),answer:'100',wrong:{'200':'There is a line without a number between 0 and 200.','1':'Look at the side numbers.','50':'2 steps make 200, so one step is 100.'},after:'Two steps make 200, so each step is 100.',hint:'How many steps from 0 to 200?'},
  {k:'type',say:'How many visitors came in February?',pic:visitors(),answer:'500',wrong:{'5':'Each step is 100.','400':'The bar goes one step above 400.','600':'It stops below 600.'},then:visitors([line('lv',26,up(72,56,600)(500),88,up(72,56,600)(500),'red',{dash:true,w:1})]),after:'Feb reaches the line halfway between 400 and 600: 500.',hint:'Count lines above 400.'},
  {k:'type',say:'April’s bar ends between two lines. Read it.',pic:visitors(),answer:'450',wrong:{'400':'The bar is above 400.','500':'It stops before 500.','425':'It is exactly halfway between the lines.'},then:visitors([line('lv',26,up(72,56,600)(450),150,up(72,56,600)(450),'red',{dash:true,w:1})]),after:'Halfway between 400 and 500 is 450.',hint:'Which two lines is it between?'},
  {k:'tap',say:'Which month had the fewest visitors? Tap its bar.',pic:visitors(),hit:['gb0','gb1','gb2','gb3'],ok:['gb2'],wrong:{gb0:'300 is more than 200.',gb1:'That is the tallest bar.',gb3:'April is almost as tall as February.'},after:'March had only 200.',hint:'The shortest bar.'},
  {k:'type',say:'How many more visitors in February than January?',pic:visitors(),answer:'200',wrong:{'800':'How many more means take away.','2':'Each step is 100 visitors.','500':'Take away January’s 300.'},then:visitors([text('s',80,88.5,'500 − 300 = 200',8,'orange')]),after:'500 − 300 = 200.',hint:'Read both bars first.'},
  {k:'choose',say:'Who saved exactly $50 more than Ben?',pic:money,options:[{t:'Siti',ok:true},{t:'Mei',why:'Mei has 75. That is only 25 more than Ben.'},{t:'No one',why:'Read the top of each bar again.'}],after:'Ben saved 50 and Siti saved 100.',hint:'Each step is $25.'},
  {k:'type',story:'Look at the savings again.',say:'How much did all three save altogether?',pic:money,answer:'225',unit:'dollars',wrong:{'9':'Count in 25s, not ones.','200':'Include all three children.','175':'Siti saved 100.'},after:'75 + 50 + 100 = 225.',hint:'Read each bar, then add.'},
 ],
};
export default lesson;
