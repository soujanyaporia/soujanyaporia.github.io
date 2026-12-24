import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {area,cards,fmt,work} from './shared-bignumbers';

/**
 * Multiply by two digits. The idea: a rectangle split into tens and ones; 14 rows is 10 rows and 4 rows.
 * What children get wrong: treating the tens digit as a ones digit (× 3 instead of × 30).
 */
const rows=(h:number):Picture=>{const u=4.2,w=23*u,top=19;return [box('a',62,top+h*u/2,w,h*u,h===10?'lime':'sky',undefined,{flat:true,line:true,r:.6}),...Array.from({length:h-1},(_,i)=>({id:`l${i}`,k:'line' as const,x:62-w/2,y:top+(i+1)*u,x2:62+w/2,y2:top+(i+1)*u,fill:'white' as const,w:.6})),text('t',62,top-2,'23 in each row',8,'blue'),text('n',136,44,`${h} rows`,10,'orange'),text('p',136,62,`${23*h}`,16)];};
const sq=(shown:string[],hot:string[]=[])=>area([20,3],[10,4],{show:shown,hot});
const two=(a:number,b:number,ones:boolean,tens:boolean,total=false):Picture=>{const o=b%10,t=b-o;return [text('h',80,17,`${a} × ${b}`,13),text('o',80,38,`${a} × ${o} = ${ones?fmt(a*o):'?'}`,10,'blue'),text('t',80,56,`${a} × ${t} = ${tens?fmt(a*t):'?'}`,10,'orange'),...(total?[text('s',80,80,`${fmt(a*o)} + ${fmt(a*t)} = ${fmt(a*b)}`,11,'green')]:[])];};
const lesson:FlowLesson={
 can:'multiply a number by a two-digit number',
 beats:[
  {k:'slide',say:'Each row has 23 squares. Slide to 10 rows.',min:1,max:14,start:3,goal:10,pic:rows,off:v=>v<10?`That is ${v} rows. Add more.`:`That is ${v} rows. Go back.`,after:'10 rows of 23 is 230. The digits just moved up a place.',hint:'Stop when it says 10 rows.'},
  {k:'slide',say:'Now keep going until you have 14 rows.',min:10,max:14,start:10,goal:14,pic:rows,off:v=>`That is ${v} rows. We need 14.`,then:sq(['p0_0','p0_1','p1_0','p1_1']),after:'14 rows are 10 rows and 4 more. Split the row into 20 and 3.',hint:'Slide all the way to the end.'},
  {k:'tap',say:'23 × 14. Tap the part that shows 20 × 4.',pic:sq([]),hit:['p0_0','p0_1','p1_0','p1_1'],ok:['p1_0'],wrong:'Read its sides. You need 20 across and 4 down.',then:sq(['p1_0'],['p1_0']),after:'20 across and 4 down: 80 squares.',hint:'Find 20 along the top and 4 down the side.'},
  {k:'type',say:'Add all four parts. What is 23 × 14?',pic:sq(['p0_0','p0_1','p1_0','p1_1']),answer:'322',wrong:{'212':'Every part counts, not just the big ones.','92':'That is only the 4 rows.','230':'That is only the 10 rows.'},then:two(23,14,true,true,true),after:'200 + 30 + 80 + 12 = 322.',hint:'200, 30, 80 and 12.'},
  {k:'drag',say:'35 × 25: drag each number to its part.',pic:[...area([30,5],[20,5],{u:2.2}),...cards('c',[25,600,150,100],85,{w:30,h:10,size:8})],move:['c0','c1','c2','c3'],into:{p0_0:['c1'],p0_1:['c3'],p1_0:['c2'],p1_1:['c0']},wrong:'Multiply the two sides of each part.',then:area([30,5],[20,5],{u:2.2,show:['p0_0','p0_1','p1_0','p1_1']}),after:'600 + 100 + 150 + 25 = 875.',hint:'The biggest part is 30 × 20.'},
  {k:'choose',story:'Kumar works out 52 × 34. He finds 52 × 4 = 208 and 52 × 3 = 156. His total is 364.',say:'What went wrong?',pic:work(['52 × 4 = 208','52 × 3 = 156','208 + 156 = 364'],11),options:[{t:'The 3 is 30, so that row is 1,560',ok:true},{t:'He should add 52 and 34',why:'34 groups of 52 is times, not add.'},{t:'He should multiply 208 by 156',why:'The two rows are two parts of the answer. We join them by adding.'}],then:two(52,34,true,true),after:'52 × 30 = 1,560, ten times bigger than 156.',hint:'What is the 3 in 34 worth?'},
  {k:'type',say:'So what is 52 × 34?',pic:two(52,34,true,true),answer:'1768',wrong:{'364':'Use 1,560 for the tens row, not 156.','1560':'Add the ones row too.'},then:two(52,34,true,true,true),after:'208 + 1,560 = 1,768.',hint:'Add the two rows.'},
  {k:'choose',say:'46 × 23: what is the tens row?',pic:work(['46 × 23']),options:[{t:'920',ok:true},{t:'92',why:'That is 46 × 2. The 2 means 20.'},{t:'9,200',why:'46 × 20 is not that big. Check the zeros.'}],then:two(46,23,true,true),after:'46 × 20 = 920.',hint:'46 × 2, then ten times.'},
  {k:'type',say:'Finish it: 46 × 23.',pic:two(46,23,true,true),answer:'1058',wrong:{'230':'Check both rows before adding.','920':'Add the ones row, 138.'},then:two(46,23,true,true,true),after:'138 + 920 = 1,058.',hint:'138 + 920.'},
  {k:'type',say:'Now three digits: 159 × 80.',pic:work(['159 × 80']),answer:'12720',wrong:{'1272':'80 is ten times 8. One more place.','1272000':'Too many zeros.','239':'This is times, not add.'},then:work(['159 × 8 = 1,272','159 × 80 = 12,720']),after:'Find 159 × 8, then make it ten times bigger.',hint:'159 × 8 first.'},
  {k:'type',say:'Try 241 × 73.',pic:two(241,73,false,false),answer:'17593',wrong:{'2410':'73 has 70 and 3, so 70 lots, not 7.','16870':'Add the ones row, 723.','2410000':'Check the size: 240 × 70 is about 17,000.'},then:two(241,73,true,true,true),after:'723 + 16,870 = 17,593.',hint:'241 × 3, then 241 × 70.'},
  {k:'type',story:'A school hall has 24 rows of 35 seats.',say:'How many seats are there?',pic:two(35,24,false,false),answer:'840',wrong:{'59':'24 rows of 35 is times.','210':'The 2 in 24 means 20.','700':'Add the 4 rows as well.'},then:two(35,24,true,true,true),after:'140 + 700 = 840 seats.',hint:'35 × 4, then 35 × 20.'},
 ],
 film:{scenes:[
  {say:'A farmer plants thirty four rows with sixteen seedlings in each.',pic:area([34],[16],{u:2.6,sides:false})},
  {say:'Too many to count one by one. Split the field.',pic:area([34],[16],{u:2.6}),then:area([30,4],[10,6],{u:2.6})},
  {say:'Thirty times ten is three hundred. Four times ten is forty.',pic:area([30,4],[10,6],{u:2.6}),then:area([30,4],[10,6],{u:2.6,show:['p0_0','p0_1']})},
  {say:'The bottom is six rows. What is thirty times six?',pic:area([30,4],[10,6],{u:2.6,show:['p0_0','p0_1'],hot:['p1_0']}),ask:{options:['One hundred and eighty','Eighteen'],ok:0,no:{1:'Three times six is eighteen. This is thirty times six.'}}},
  {say:'One hundred and eighty. Then four times six is twenty four.',pic:area([30,4],[10,6],{u:2.6,show:['p0_0','p0_1']}),then:area([30,4],[10,6],{u:2.6,show:['p0_0','p0_1','p1_0','p1_1']})},
  {say:'Add all the parts: five hundred and forty four.',pic:two(34,16,false,false),then:two(34,16,true,true,true)},
  {say:'Careful. In thirty four times sixteen, the one means which number?',pic:two(34,16,true,false),ask:{options:['Ten','One'],ok:0,no:{1:'Look where it sits: the tens place.'}}},
  {say:'Ten! So that row is three hundred and forty, not thirty four.',pic:two(34,16,true,false),then:two(34,16,true,true)},
  {say:'Remember: ones row, tens row, then add.',pic:two(34,16,true,true),then:two(34,16,true,true,true)},
 ]},
};
export default lesson;
