import {box,table,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Fill in a table. The idea: the parts must fill the total exactly, so the missing one is the gap left over.
 * What children get wrong: they add the total to a part, or forget one of the known numbers.
 */
type Part={v:number;t?:string;fill?:Paint};
/** The parts laid under the total bar, drawn to scale. */
const model=(total:number,parts:Part[],y=42,totalText=`Total ${total}`):Picture=>{let at=14;const u=132/total,out:Picture=[box('all',80,y,132,14,'sky',totalText,{flat:true,line:true,size:8})];
 parts.forEach((p,i)=>{const w=p.v*u;if(w>0){out.push(box(`p${i}`,at+w/2,y+17,w,16,p.fill??'blue',p.t??String(p.v),{flat:true,line:true,size:w<14?6.5:9}));}at+=w;});
 const gap=146-at;if(gap>2)out.push(box('gap',at+gap/2,y+17,gap,16,'pale','?',{flat:true,line:true,size:9}));return out;};
const tbl=(rows:string[][],y=8,x=11,w=[46,46,46],hot=''):Picture=>table('t',x,y,w.slice(0,rows[0].length),rows,13).map(s=>({...s,size:s.id.startsWith('t0')?7.5:9,...(s.id===hot?{fill:'orange'}:{})} as Shape));
/** A one-row table and the bar that goes with it. */
const fruit=(apples:number,pears:string,total:number,heads=['Apples','Pears','Total'],more=true,shown=0):Picture=>[...tbl([heads,[String(apples),pears,String(total)]],6,11,[46,46,46],pears==='?'?'t1_1':''),...(more?model(total,[{v:apples},...(shown?[{v:shown,fill:'orange' as Paint,t:pears}]:[])],48):[])];
/** Ice cream sold: the finger grows the missing part. */
const ice=(v:number):Picture=>[...model(50,[{v:18,fill:'pink'},{v:14,fill:'yellow'},{v,fill:'green'}],34),text('k',80,16,'Strawberry 18, Mango 14, Lime ?',8),text('sum',80,80,`18 + 14 + ${v} = ${32+v}`,10,32+v===50?'green':'ink')];
const FOUR=[['Sun','Mon','Tue','Total'],['24','31','?','80']];
const wide=(rows:string[][],hot='',more:Picture=[],y=10):Picture=>[...table('t',12,y,[34,34,34,34],rows,14).map(s=>({...s,size:9,...(s.id===hot?{fill:'orange'}:{})} as Shape)),...more];
/** The same table with three columns, moved to the middle. */
const three=(rows:string[][],hot=''):Picture=>wide(rows,hot).map(s=>({...s,x:s.x+17}));
const TWO=(a:string,b:string,c:string)=>[['','Boys','Girls','Total'],['4A','18',a,'40'],['4B','21','17',b],['Total',c,'39','78']];
const two=(a='?',b='38',c='39',hot='',more:Picture=[]):Picture=>[...table('t',10,8,[38,34,34,34],TWO(a,b,c),15).map(s=>({...s,size:9,...(s.id===hot?{fill:'orange'}:{})} as Shape)),...more];
const lesson:FlowLesson={
 can:'fill a missing number in a table by using the totals',
 beats:[
  {k:'slide',say:'Slide until the three flavours fill the 50 sold exactly.',min:0,max:22,start:4,goal:18,pic:ice,off:v=>v<18?`18 + 14 + ${v} is ${32+v}. There is still a gap.`:`18 + 14 + ${v} is ${32+v}. That is more than 50.`,after:'Lime is what is left: 50 − 32 = 18.',hint:'The bars must reach the end of the total.'},
  {k:'tap',say:'Which number is the total? Tap it.',pic:wide(FOUR,'',[],30),hit:['t1_0','t1_1','t1_3'],ok:['t1_3'],wrong:{t1_0:'That is Sunday only. The total counts every day.',t1_1:'That is Monday only. Look under Total.'},then:[...wide(FOUR,'t1_3'),...model(80,[{v:24},{v:31,fill:'teal'}],48)],after:'80 is the whole. Sunday, Monday and Tuesday must fill it.',hint:'Read the top row.'},
  {k:'type',say:'25 apples and some pears make 62 fruits. How many pears?',pic:fruit(25,'?',62),answer:'37',wrong:{'87':'Pears are only part of the 62. Is a part bigger than the total?','43':'Check your ten. 62 − 25, not 68 − 25.','47':'Take away again, carefully.'},then:fruit(25,'37',62,['Apples','Pears','Total'],true,37),after:'62 − 25 = 37 pears.',hint:'The pears fill the gap.'},
  {k:'choose',story:'Tom says the pears are 87, since 62 + 25 = 87.',say:'What would you tell him?',pic:fruit(25,'?',62),options:[{t:'A part cannot be bigger than the total',ok:true},{t:'He is right',why:'Look at the bars. The pears only fill the gap.'},{t:'He should add 62 twice',why:'We are finding one part, so we take away.'}],then:fruit(25,'37',62,['Apples','Pears','Total'],true,37),after:'Total take away the known part gives the missing part.',hint:'Where do the pears fit in the bar?'},
  {k:'type',say:'80 cups of soya milk were sold in 3 days. Tuesday?',pic:[...wide(FOUR,'t1_2'),...model(80,[{v:24},{v:31,fill:'teal'}],48)],answer:'25',wrong:{'135':'Tuesday is only part of 80.','56':'That takes away Sunday only. Take away Monday too.','49':'You took away Monday only. Sunday too.'},then:[...wide([FOUR[0],['24','31','25','80']]),...model(80,[{v:24},{v:31,fill:'teal'},{v:25,fill:'orange'}],48)],after:'24 + 31 = 55, then 80 − 55 = 25.',hint:'Add the two known days first.'},
  {k:'drag',say:'Drag the sum that finds the missing number into the box.',pic:[...three([['Red','Blue','Total'],['16','?','45']],'t1_1'),box('z',80,58,46,18,'pale','',{flat:true,line:true}),box('a',24,78,38,14,'white','45 − 16',{line:true,size:9}),box('b',80,78,38,14,'white','45 + 16',{line:true,size:9}),box('c',136,78,38,14,'white','16 − 45',{line:true,size:9})],move:['a','b','c'],into:{z:['a']},wrong:'Blue is what is left from the total after Red.',then:[...three([['Red','Blue','Total'],['16','29','45']]),text('e',80,70,'45 − 16 = 29',11,'green')],after:'Total take away Red gives Blue: 29.',hint:'Start with the total.'},
  {k:'type',say:'Look across the 4A row. How many girls?',pic:two(),answer:'22',wrong:{'58':'The girls are part of the 40.','39':'That is all the girls. Use the 4A row.','23':'40 − 18 is not 23. Count again.'},then:two('22','38','39','t1_2'),after:'40 − 18 = 22 girls in 4A.',hint:'4A has 40 children. 18 are boys.'},
  {k:'choose',say:'Now 4B. What is its total?',pic:two('22','?'),options:[{t:'38',ok:true},{t:'4',why:'The total is 21 and 17 put together, not taken apart.'},{t:'39',why:'That is the Girls total, in another column.'}],then:two('22','38','39','t2_3'),after:'A row total adds across: 21 + 17 = 38.',hint:'Add the two numbers in the 4B row.'},
  {k:'type',say:'Down the Boys column. What is the total?',pic:two('22','38','?'),answer:'39',wrong:{'78':'That is everyone, boys and girls.','3':'A total adds the two numbers.','37':'18 + 21, not 18 + 19.'},then:two('22','38','39','t3_1'),after:'18 + 21 = 39 boys. And 39 + 39 = 78, so it all fits.',hint:'Add down the column.'},
  {k:'many',say:'Tap every true way to check this table.',pic:two('22','38','39'),cards:['18 + 22 = 40','40 + 38 = 78','18 + 17 = 39','39 + 39 = 78'],ok:[0,1,3],wrong:{2:'18 is in 4A and 17 is in the Girls column. Add down one column.'},after:'Rows add across. Columns add down. Both reach 78.',hint:'Each check stays in one row or one column.'},
  {k:'type',story:'Mei counted 120 birds in the park.',say:'There are 48 mynahs, 35 pigeons and the rest sparrows. How many sparrows?',pic:model(120,[{v:48,fill:'purple',t:'48'},{v:35,fill:'teal',t:'35'}],34),answer:'37',wrong:{'72':'That leaves out the pigeons.','85':'That leaves out the mynahs.','203':'The sparrows are only part of 120.'},then:model(120,[{v:48,fill:'purple'},{v:35,fill:'teal'},{v:37,fill:'orange'}],34),after:'48 + 35 = 83, then 120 − 83 = 37.',hint:'Add the two birds you know.'},
 ],
 film:{scenes:[
  {say:'A blot of ink fell on the fruit stall’s list! One number is hiding.',pic:[...tbl([['Apples','Pears','Total'],['25','?','62']],31,11,[46,46,46],'t1_1')]},
  {say:'But the total is still there. It is 62 fruits.',pic:tbl([['Apples','Pears','Total'],['25','?','62']],31,11,[46,46,46],'t1_1'),then:fruit(25,'?',62,undefined,true)},
  {say:'How can we find the pears?',pic:fruit(25,'?',62),ask:{options:['62 take away 25','62 add 25'],ok:0,no:{1:'The pears are inside the 62, not on top of it.'}}},
  {say:'The pears fill the gap. 62 take away 25 is 37.',pic:fruit(25,'?',62),then:fruit(25,'37',62,undefined,true,37)},
  {say:'A bigger table has more totals to help us.',pic:two('?','38','39'),then:two('?','38','39','t1_3')},
  {say:'Which row helps us find the girls in 4A?',pic:two(),ask:{options:['The 4A row','The 4B row'],ok:0,no:{1:'Those numbers are about 4B children.'}}},
  {say:'40 take away 18. There are 22 girls.',pic:two(),then:two('22','38','39','t1_2')},
  {say:'Now check down the girls column. 22 add 17 makes 39. It fits!',pic:two('22','38','39','t1_2'),then:two('22','38','39','t3_2')},
  {say:'Remember: use the total to find what is missing.',pic:fruit(25,'37',62,undefined,true,37),then:model(62,[{v:25},{v:37,fill:'orange'}],36)},
 ]},
};
export default lesson;
