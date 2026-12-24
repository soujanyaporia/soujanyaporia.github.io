import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {bag,marble} from './shared-ratio';

/**
 * Tidy an expression. The idea: count each kind of thing by itself: x bags with x bags, y boxes with y boxes, marbles with marbles.
 * What children get wrong: they join unlike terms, turning 2x + 6 into 8x.
 */
/** Things in a row in the order given; each keeps its own id, so sorting makes them glide. */
const row=(list:string,o:{y?:number;t?:string;dy?:number}={}):Picture=>{const items=[...list],y=o.y??36,step=items.map(c=>(c==='o'?9:18)),total=step.reduce((a,b)=>a+b,0),seen:Record<string,number>={};let at=80-total/2;const out:Picture=items.flatMap((c,i)=>{const n=seen[c]=(seen[c]??-1)+1,x=at+step[i]/2;at+=step[i];return c==='x'?bag(`x${n}`,x,y,15):c==='y'?[box(`y${n}`,x,y+1,15,15,'purple','y',{size:9,r:1.5})]:[marble(`o${n}`,x,y+4,3.8,'orange')];});return [...out,...(o.t?[text('e',80,y+(o.dy??40),o.t,14)]:[])];};
const lesson:FlowLesson={
 can:'make a long expression shorter by joining like terms',
 beats:[
  {k:'slide',say:'You have 2 bags of x. Slide to add 3 more.',min:0,max:3,start:0,goal:3,pic:v=>row('xx'+'x'.repeat(v),{t:v?`2x + ${v===1?'x':`${v}x`} = ${2+v}x`:'2x'}),off:v=>`${v} more so far. Add 3.`,after:'2x + 3x = 5x: bags join with bags.',hint:'Every bag is the same kind.'},
  {k:'choose',story:'Lina simplifies 6a + 2 and writes 8a.',say:'What would you tell her?',pic:[...[0,1,2,3,4,5].map(i=>bag(`a${i}`,24+i*18,38,15,'a')).flat(),marble('o0',136,42,3.8,'orange'),marble('o1',146,42,3.8,'orange'),text('e',80,76,'6a + 2',14)],options:[{t:'It stays 6a + 2',ok:true},{t:'8a is right',why:'8a means 8 bags. Count the bags on screen.'},{t:'It is 12a',why:'That multiplies 6 and 2. We are adding 2 marbles.'}],after:'Marbles are not bags, so 6a + 2 cannot be made shorter.',hint:'Are the 2 loose ones bags?'},
  {k:'tap',say:'Tap the two terms that can be joined to 4x.',pic:[box('k',80,20,32,19,'yellow','4x',{size:12}),box('a',20,66,30,19,'white','3x',{size:11,line:true}),box('b',60,66,30,19,'white','3',{size:11,line:true}),box('c',100,66,30,19,'white','3y',{size:11,line:true}),box('d',140,66,30,19,'white','x',{size:11,line:true})],hit:['a','b','c','d'],ok:['a','d'],wrong:'Only terms with the same letter, x, can join 4x.',after:'3x and x are both bags of x. A plain number and y are other kinds.',hint:'Look for the same letter.'},
  {k:'drag',say:'Sort them: bags with x, or plain numbers.',pic:[box('zx',44,30,72,44,'pale','',{flat:true,line:true}),box('zn',116,30,72,44,'pale','',{flat:true,line:true}),text('tx',44,60,'bags of x',8),text('tn',116,60,'numbers',8),box('p1',20,76,24,14,'yellow','2x',{size:10}),box('p2',50,76,24,14,'yellow','5',{size:10}),box('p3',80,76,24,14,'yellow','x',{size:10}),box('p4',110,76,24,14,'yellow','7',{size:10}),box('p5',140,76,24,14,'yellow','4x',{size:10})],move:['p1','p2','p3','p4','p5'],into:{zx:['p1','p3','p5'],zn:['p2','p4']},wrong:'A term with x is a bag. A term with no letter is loose marbles.',after:'Bags join to make 7x, numbers join to make 12: 7x + 12.',hint:'Does it have an x?'},
  {k:'choose',say:'Simplify 2x + 5 + 3x + 1.',pic:row('xxoooooxxxo'),options:[{t:'5x + 6',ok:true},{t:'11x',why:'That counts marbles as bags. Sort them first.'},{t:'5x + 5',why:'One marble is hiding at the end.'}],then:row('xxxxxoooooo',{t:'5x + 6'}),after:'Bags together, marbles together: 5x + 6.',hint:'Sort the picture in your head.'},
  {k:'type',say:'7m − 4m = ? m. Key in the number.',pic:[...[0,1,2,3,4,5,6].map(i=>bag(`m${i}`,23+i*19,40,16,'m')).flat()],answer:'3',wrong:{'11':'That adds. The sign says take away.','7':'4 bags are taken away from the 7.'},then:[...[0,1,2].map(i=>bag(`m${i}`,42+i*38,40,22,'m')).flat(),text('e',80,78,'3m',14)],after:'7 bags take away 4 bags leaves 3m.',hint:'Cross out 4 of the bags.'},
  {k:'choose',say:'Simplify x + y + x + y + x.',pic:row('xyxyx'),options:[{t:'3x + 2y',ok:true},{t:'5xy',why:'xy would be x times y. Sort bags from boxes instead.'},{t:'5x',why:'Two of them are boxes of y, a different number.'}],then:row('xxxyy',{t:'3x + 2y'}),after:'Each letter is its own kind.',hint:'Count the x, then count the y.'},
  {k:'many',say:'Tap every expression that equals 4k + 5.',cards:['2k + 5 + 2k','9k','k + 5 + 3k','4k + 2 + 3','5k + 4'],ok:[0,2,3],wrong:{1:'The 5 is not bags of k, so it cannot join 4k.',4:'The numbers have swapped: this has 5 bags and 4 marbles.'},after:'Join the k terms, then the plain numbers.',hint:'Sort each card into bags and numbers.'},
  {k:'type',say:'8n + 3 − 2n simplifies to ?n + 3.',pic:[text('e',80,52,'8n + 3 − 2n',20)],answer:'6',wrong:{'10':'The 2n is taken away.','9':'The 3 has no n. Leave it on its own.','11':'Only join terms that have n.'},after:'8n − 2n = 6n, and the 3 waits: 6n + 3.',hint:'Take 2n from 8n.'},
  {k:'choose',story:'Tom has 3 bags of t marbles and 4 loose ones. Jun gives him 2 more bags.',say:'How many marbles has Tom now?',pic:row('xxxooooxx').map(s=>s.k==='text'&&s.t==='x'?{...s,t:'t'}:s),options:[{t:'5t + 4',ok:true},{t:'9t',why:'The 4 loose marbles are not bags.'},{t:'3t + 6',why:'Jun gave bags, not single marbles.'}],after:'3t + 4 + 2t = 5t + 4.',hint:'Count the bags, then the loose ones.'},
 ],
 film:{scenes:[
  {say:'Ravi’s table is a mess. Bags of x and loose marbles everywhere.',pic:row('xooxox'),then:row('xooxox',{t:'x + 2 + x + 1 + x'})},
  {say:'He sorts them. Bags go together. Marbles go together.',pic:row('xooxox',{t:'x + 2 + x + 1 + x'}),then:row('xxxooo',{t:'x + 2 + x + 1 + x'})},
  {say:'Three bags and three marbles. Three x plus three.',pic:row('xxxooo'),then:row('xxxooo',{t:'3x + 3'})},
  {say:'Jun says, three plus three is six, so it is six x.',pic:row('xxxooo',{t:'3x + 3 = 6x ?'})},
  {say:'Is Jun right?',pic:row('xxxooo',{t:'3x + 3 = 6x ?'}),ask:{options:['No','Yes'],ok:0,no:{1:'Six x means six bags. Count the bags on the table.'}}},
  {say:'No. Open the bags. Say there are five marbles in each.',pic:row('xxxooo'),then:row('xxxooo',{t:'3 × 5 + 3 = 18'})},
  {say:'But six x would be thirty. Not the same!',pic:row('xxxooo',{t:'3 × 5 + 3 = 18'}),then:row('xxxxxx',{t:'6 × 5 = 30'})},
  {say:'Now some purple boxes of y marbles join in. Can they join the bags?',pic:row('xxyy'),ask:{options:['No, different letter','Yes'],ok:0,no:{1:'A box may hold a different number from a bag.'}}},
  {say:'No. So we write two x plus two y.',pic:row('xxyy'),then:row('xxyy',{t:'2x + 2y'})},
  {say:'Join only what is the same kind. Keep the rest apart.',pic:row('xyoxyo'),then:row('xxyyoo',{t:'2x + 2y + 2'})},
 ]},
};
export default lesson;
