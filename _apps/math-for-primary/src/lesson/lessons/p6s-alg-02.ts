import {box,brace,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {group} from './shared-ratio';

/**
 * Write it with letters. The idea: act out what happens to the number, then write the signs in that order.
 * What children get wrong: they write numbers in the order heard (“7 less than n” as 7 − n) and mix up x + 3 with 3x.
 */
const said=(t:string,y=80,size=13,fill:'ink'|'orange'|'green'='ink'):Picture=>[text('e',80,y,t,size,fill)];
/** A bar of length n with a piece of `k` cut off its end, or added to it. */
const less=(cut:boolean,t='?'):Picture=>[box('n',80,30,112,16,'sky','n',{size:11,flat:true,line:true}),box('r',63,58,78,16,'lime',t,{size:11,flat:true,line:true}),box('s',119,58,34,16,'white','7',{size:11,flat:true,line:true,o:cut?1:0})];
/** One bag through a chain of steps. */
const chain=(steps:string[],t:string,n=steps.length):Picture=>[...steps.flatMap((s,i)=>{const x=80+(i-(steps.length-1)/2)*48;return [box(`s${i}`,x,32,38,24,i<n?'yellow':'pale',i<n?s:'?',{size:11,line:true}),...(i?[{id:`a${i}`,k:'line' as const,x:x-29,y:32,x2:x-21,y2:32,arrow:true,w:1.4}]:[])];}),text('e',80,72,t,13)];
const lesson:FlowLesson={
 can:'turn a story into an expression with a letter',
 beats:[
  {k:'slide',say:'A bag of x marbles. Slide to put 3 more in.',min:0,max:6,start:0,goal:3,pic:v=>[...group('g',80,40,1,v,{w:28,r:5}),...said(v?`x + ${v}`:'x',80,15)],off:v=>v?`${v} more so far. We want 3.`:'Nothing added yet.',after:'3 more than x is written x + 3.',hint:'Add three marbles.'},
  {k:'slide',say:'Now slide until you have 3 times as many.',min:1,max:5,start:1,goal:3,pic:v=>[...group('g',80,40,v,0,{w:24}),...said(v===1?'x':`${v}x`,80,15)],off:v=>`That is ${v} ${v===1?'time':'times'} x. We want 3 times.`,after:'3 times x is 3x. That is not x + 3.',hint:'Times means more whole bags.'},
  {k:'choose',story:'Sam hears “7 less than n” and writes 7 − n.',say:'What should he write?',pic:less(false),options:[{t:'n − 7',ok:true},{t:'7 − n',why:'That starts with 7 and takes n away. Which amount do we start with?'},{t:'7n',why:'7n is 7 lots of n. “Less than” means taking away.'}],then:less(true,'n − 7'),after:'Start with n, then cut 7 off: n − 7.',hint:'Which bar do you cut a piece from?'},
  {k:'drag',say:'Jia buys 3 bags of w sweets, eats 4. Order it.',pic:[box('z1',50,32,44,24,'white','',{flat:true,line:true}),box('z2',112,32,44,24,'white','',{flat:true,line:true}),{id:'a',k:'line',x:76,y:32,x2:86,y2:32,arrow:true,w:1.4},text('t1',50,55,'first',8),text('t2',112,55,'then',8),box('p1',50,74,38,18,'yellow','× 3',{size:11}),box('p2',112,74,38,18,'yellow','− 4',{size:11})],move:['p1','p2'],into:{z1:['p1'],z2:['p2']},wrong:'She cannot eat sweets before she buys the bags.',after:'w, then × 3, then − 4 gives 3w − 4.',hint:'What does Jia do first?'},
  {k:'tap',say:'Tap the expression for Jia’s sweets.',pic:[...chain(['× 3','− 4'],''),box('a',32,70,38,18,'white','3w − 4',{size:10,line:true}),box('b',80,70,38,18,'white','4 − 3w',{size:10,line:true}),box('c',128,70,38,18,'white','w − 1',{size:10,line:true})].filter(s=>s.id!=='e'),hit:['a','b','c'],ok:['a'],wrong:{b:'That starts with 4 and takes away her bags. It is the wrong way round.',c:'3 bags is 3w. We cannot take the 4 from the 3.'},after:'3 bags first, then 4 eaten: 3w − 4.',hint:'Build it step by step: the bags first.'},
  {k:'choose',say:'x people share a $60 bill equally. Each pays?',pic:[box('b',80,30,120,18,'yellow','$60',{size:11,flat:true,line:true}),...[0,1,2,3,4].map(i=>box(`c${i}`,32+i*24,62,24,18,'sky',i===0?'?':'',{size:11,flat:true,line:true})),brace('br',20,140,72,'x equal shares',{size:8})],options:[{t:'60 ÷ x',ok:true},{t:'x ÷ 60',why:'The money is shared, not the people.'},{t:'60 − x',why:'Sharing is not taking away. Every person gets an equal part.'}],after:'The $60 is split x ways: 60 ÷ x.',hint:'If 5 people shared, what would you do?'},
  {k:'type',story:'A number is doubled, then 5 is added. The number is 8.',say:'What is the result?',pic:chain(['× 2','+ 5'],'2n + 5'),answer:'21',wrong:{'26':'Double first, then add 5. You added before doubling.','15':'Doubled means × 2, not + 2.','13':'Double 8 first.'},then:chain(['× 2','+ 5'],'2 × 8 + 5 = 21'),after:'2n + 5 with n = 8 gives 16 + 5 = 21.',hint:'Do the steps in the story’s order.'},
  {k:'many',say:'Tap every match.',cards:['4 more than y is y + 4','y less than 9 is 9 − y','5 times y is y + 5','y shared by 3 is y ÷ 3','2 less than y is 2 − y'],ok:[0,1,3],wrong:{2:'5 times y is 5y. y + 5 is only 5 more.',4:'2 less than y starts with y: y − 2.'},after:'Ask which amount you start with, then what happens to it.',hint:'“Less than y” starts from y.'},
  {k:'choose',story:'Each pen costs p dollars. Ben buys 4 pens and pays with $20.',say:'Which shows his change?',options:[{t:'20 − 4p',ok:true},{t:'4p − 20',why:'He starts with $20, and the pens are taken from it.'},{t:'20 − p − 4',why:'4 pens cost 4 × p. This takes away one pen and then $4.'}],pic:[box('b',80,30,128,18,'yellow','$20',{size:11,flat:true,line:true}),...[0,1,2,3].map(i=>box(`c${i}`,28+i*24,56,24,18,'sky','p',{size:11,flat:true,line:true})),box('ch',128,56,32,18,'lime','?',{size:11,flat:true,line:true})],after:'The pens cost 4p, so the change is 20 − 4p.',hint:'Pens first: what do 4 cost?'},
 ],
 film:{scenes:[
  {say:'Aisha has a bag holding x stickers. Her friend gives her three more.',pic:[...group('g',80,40,1,0,{w:28,r:5}),...said('x')],then:[...group('g',80,40,1,3,{w:28,r:5}),...said('x + 3')]},
  {say:'Ben has three bags just like hers. Is that the same?',pic:group('g',80,40,3,0,{w:24}),ask:{options:['No','Yes'],ok:0,no:{1:'One bag and three stickers, or three whole bags. Which has more?'}}},
  {say:'No. Three bags is three x. Three more is x plus three.',pic:group('g',80,40,3,0,{w:24}),then:[...group('g',80,40,3,0,{w:24}),...said('3x')]},
  {say:'Now a ribbon n long. Cut seven off the end.',pic:less(false),then:less(true)},
  {say:'What do we write for the piece left?',pic:less(true),ask:{options:['n take away seven','Seven take away n'],ok:0,no:{1:'We did not start with seven. We started with the whole ribbon.'}}},
  {say:'n take away seven. Start with what you have, then do what happens.',pic:less(true),then:less(true,'n − 7')},
  {say:'Two steps? Do them in order. Double the number, then add one.',pic:chain(['× 2','+ 1'],'n',0),then:chain(['× 2','+ 1'],'2n',1)},
  {say:'Then add one.',pic:chain(['× 2','+ 1'],'2n',1),then:chain(['× 2','+ 1'],'2n + 1',2)},
  {say:'Say what happens to the number. Then write it with signs.',pic:chain(['× 2','+ 1'],'2n + 1'),then:chain(['× 2','+ 1'],'2n + 1').map(s=>s.id==='e'?{...s,size:19,fill:'orange'} as typeof s:s)},
 ]},
};
export default lesson;
