import {box,table,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p4s-graph-04';

/**
 * Fill in a table, for older children. The idea: the parts must make the total, across every row and down every column.
 * What children get wrong: they subtract only one known part, or add the total to the parts.
 */
type Part={v:number;fill?:Paint;t?:string};
const model=(total:number,parts:Part[],y=40):Picture=>{let at=14;const u=132/total,out:Picture=[box('all',80,y,132,14,'sky',`Total ${total}`,{flat:true,line:true,size:8})];
 parts.forEach((p,i)=>{const w=p.v*u;out.push(box(`p${i}`,at+w/2,y+18,w,16,p.fill??'blue',w<10?'':p.t??String(p.v),{flat:true,line:true,size:9}));at+=w;});
 if(146-at>2)out.push(box('gap',(at+146)/2,y+18,146-at,16,'pale','?',{flat:true,line:true,size:9}));return out;};
const tbl=(rows:string[][],hot='',y=10,w=[46,30,30,30]):Picture=>table('t',(160-w.slice(0,rows[0].length).reduce((a,b)=>a+b,0))/2,y,w.slice(0,rows[0].length),rows,15).map(s=>({...s,size:s.id.endsWith('_0')?8:9,...(s.id===hot?{fill:'orange'}:{})} as Shape));
const FUND=(c:string,d='190',e='435')=>[['Class','Wk 1','Wk 2','Total'],['5A','115',c,'245'],['5B','90','100',d],['Total','205','230',e]];
const ice=(v:number):Picture=>[...model(200,[{v:65,fill:'purple'},{v:48,fill:'teal'},{v,fill:'orange'}],28),text('t',80,12,'Cans: 65, 48 and ?',9),text('s',80,74,`65 + 48 + ${v} = ${113+v}`,10,113+v===200?'green':'ink')];
const water=(v:string,done=false):Picture=>[...table('t',13,10,[36,36,36,26],[['Mon','Tue','Wed','All'],['32',v,'45','120']],15).map(s=>({...s,size:9,...(s.id==='t1_1'&&done?{fill:'orange'}:{})} as Shape)),...model(120,([{v:32},{v:done?43:0.1,fill:'orange',t:done?'43':''},{v:45,fill:'teal'}] as Part[]).filter(p=>done||p.v>1),54)];
const lesson:FlowLesson={
 film:base.film,
 can:'fill in the missing numbers in a table using totals',
 beats:[
  {k:'slide',say:'Slide until the three parts make 200 exactly.',min:5,max:100,step:1,start:20,goal:87,pic:ice,off:v=>`${113+v} is ${113+v<200?'short of':'more than'} 200.`,after:'The missing part is 200 − 113 = 87.',hint:'Find 200 − 65 − 48.'},
  {k:'type',say:'Three days of water bottles. How many on Tuesday?',pic:water('?'),answer:'43',wrong:{'88':'That takes away only Monday. Take away Wednesday too.','75':'That takes away only Wednesday.','197':'The parts are smaller than the total.'},then:water('43',true),after:'32 + 45 = 77, then 120 − 77 = 43.',hint:'Add the known two first.'},
  {k:'drag',say:'Drag the working that finds Green into the box.',pic:[...tbl([['Colour','Red','Blue','Green'],['Beads','16','12','?']],'t1_3',8),text('tot',80,48,'45 beads in all',9),box('z',80,61,66,16,'pale','',{flat:true,line:true}),box('a',28,80,50,15,'white','45 − 16 − 12',{line:true,size:7}),box('b',80,80,50,15,'white','45 − 16',{line:true,size:7}),box('c',132,80,50,15,'white','45 + 16 + 12',{line:true,size:7})],move:['a','b','c'],into:{z:['a']},wrong:'Take away both colours you know.',then:[...tbl([['Colour','Red','Blue','Green'],['Beads','16','12','17']],'t1_3',20),text('e',80,66,'45 − 16 − 12 = 17',11,'green')],after:'Both known colours come out of the 45.',hint:'Red and Blue are already inside 45.'},
  {k:'choose',story:'Siti writes Green = 45 − 16 = 29. Red is 16, Blue is 12, total 45.',say:'What did she forget?',pic:tbl([['Colour','Red','Blue','Green'],['Beads','16','12','?']],'t1_3',30),options:[{t:'To take away Blue as well',ok:true},{t:'To add Red to the total',why:'Red is already inside the 45.'},{t:'Nothing, 29 is right',why:'16 + 12 + 29 is more than 45.'}],then:tbl([['Colour','Red','Blue','Green'],['Beads','16','12','17']],'t1_3',30),after:'45 − 16 − 12 = 17.',hint:'Add all three and compare with 45.'},
  {k:'type',say:'Class 5A raised $245 in two weeks. What is missing?',pic:tbl(FUND('?'),'t1_2'),answer:'130',unit:'dollars',wrong:{'360':'A week cannot be more than the class total.','145':'Take 115 from 245.','90':'Use the 5A row.'},then:tbl(FUND('130'),'t1_2'),after:'245 − 115 = 130.',hint:'Look across row 5A.'},
  {k:'type',say:'Now find the total for 5B.',pic:tbl(FUND('130','?'),'t2_3'),answer:'190',wrong:{'10':'A total adds across.','205':'That is Week 1 for both classes.'},then:tbl(FUND('130'),'t2_3'),after:'90 + 100 = 190.',hint:'Add across row 5B.'},
  {k:'type',say:'What is the total for everything?',pic:tbl(FUND('130','190','?'),'t3_3'),answer:'435',wrong:{'425':'Check the addition again.','245':'That is 5A only.','870':'Count each week once.'},then:tbl(FUND('130'),'t3_3'),after:'245 + 190 = 435, and 205 + 230 = 435 too.',hint:'Add the two class totals.'},
  {k:'tap',say:'5A’s Week 2 changes. Tap the other total that must change.',pic:tbl(FUND('130')),hit:['t3_1','t3_2','t2_3','t1_1'],ok:['t3_2'],wrong:{t3_1:'That is the Week 1 column.',t2_3:'That is 5B only.',t1_1:'That is 5A in Week 1.'},then:tbl(FUND('130'),'t3_2'),after:'The Week 2 total counts 5A’s Week 2.',hint:'Look down the same column.'},
  {k:'many',say:'Tap every true check of this table.',pic:tbl(FUND('130')),cards:['115 + 90 = 205','130 + 100 = 230','115 + 130 = 245','90 + 230 = 435'],ok:[0,1,2],wrong:{3:'That mixes a Week 1 number with a column total.'},after:'Columns add down and rows add across.',hint:'Stay in one row or column.'},
  {k:'type',story:'A stall sold 150 cups: 64 bandung, 39 barley and the rest lime juice.',say:'How many cups of lime juice?',pic:model(150,[{v:64,fill:'pink'},{v:39,fill:'brown'}],30),answer:'47',wrong:{'86':'That leaves out barley.','111':'That leaves out bandung.','103':'That is the two you know together.'},then:model(150,[{v:64,fill:'pink'},{v:39,fill:'brown'},{v:47,fill:'green'}],30),after:'150 − 64 − 39 = 47.',hint:'Take both away from 150.'},
 ],
};
export default lesson;
