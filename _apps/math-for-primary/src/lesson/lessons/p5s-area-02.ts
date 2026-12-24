import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {box,dash,edge,line,mid,poly,square,text,turned,type Pt} from './shared-area';

/**
 * Area of a triangle. The idea: the two corners cut from the rectangle round a triangle turn and fit exactly onto the triangle, so it is half.
 * What children get wrong: stopping at base times height, or using a slanting side as the height.
 */
const U=11,X=36,Y=78,P=(x:number,y:number):Pt=>[X+x*U,Y-y*U];
/** A rectangle 8 by 6 with a triangle inside, its top corner `a` along. The two white corners swing round by `deg`. */
const half=(a:number,deg:number,words=true,tri:Paint='orange'):Picture=>{const A=P(0,0),B=P(8,0),C=P(a,6),TL=P(0,6),TR=P(8,6),l=mid(A,C),r=mid(C,B);
 return [poly('t',[A,B,C],tri),...(a>0?[turned('l',[A,TL,C],l,deg,'sky')]:[]),...(a<8?[turned('r',[C,TR,B],r,deg,'lime')]:[]),...edge('f',[A,B,TR,TL],'grey',.8),...edge('e',[A,B,C],'ink',1.4),...(words?[text('b',80,87,'8 cm',8.5),text('h',X-4,48,'6 cm',8.5,'ink',{at:'end'})]:[])];};
/** A triangle with base b and height h, top corner a along, drawn with u to the cm. */
const T=(b:number,h:number,a:number,u:number,fill:Paint='sky',words=true,slant=''):Picture=>{const x=80-(Math.max(b,a)-Math.min(0,a))*u/2-Math.min(0,a)*u,y=44+h*u/2,A:Pt=[x,y],B:Pt=[x+b*u,y],C:Pt=[x+a*u,y-h*u];
 return [poly('t',[A,B,C],fill),...edge('e',[A,B,C],'ink',1.4),dash('d',C[0],C[1],C[0],y),square('q',C[0],y,a>b?90:0),...(a>b?[dash('x',B[0],y,C[0],y,'grey')]:[]),...(words?[text('bw',x+b*u/2,y+11,`${b} cm`,9),text('hw',C[0]+4,y-h*u*.18,`${h} cm`,9,'red',{at:'start'})]:[]),...(slant?[text('s',(B[0]+C[0])/2+5,(B[1]+C[1])/2-2,slant,9,'ink',{at:'start'})]:[])];};
const same=(a:number,x:number,id:string,fill:Paint):Picture=>[poly(id,[[x,70],[x+60,70],[x+a,22]],fill),...edge(id+'e',[[x,70],[x+60,70],[x+a,22]],'ink',1.2),dash(id+'d',x+a,22,x+a,70)];
const lesson:FlowLesson={
 can:'find the area of any triangle from its base and its height, and remember to halve',
 beats:[
  {k:'slide',say:'Slide to turn the two corners. Where do they land?',min:0,max:180,step:15,start:0,goal:180,pic:d=>half(5,d),off:d=>d<90?'Keep turning. They have not reached the orange yet.':'Nearly there. Turn a little more.',after:'The blue and green corners cover the triangle exactly. So the triangle is half.',hint:'Turn them all the way, half a turn.'},
  {k:'slide',say:'Move the top corner anywhere. Is the triangle still half?',min:0,max:8,start:5,goal:1,pic:a=>[...half(a,0),text('n',141,48,`top at ${a}`,8)],off:()=>'Slide until the top corner is 1 cm from the left.',after:'Wherever the top sits, the two corners always add up to the triangle.',then:half(1,180),hint:'Slide to the left, near the edge.'},
  {k:'type',say:'The rectangle is 8 by 6. What is the triangle’s area?',pic:half(5,0),answer:'24',unit:'cm²',wrong:{'48':'That is the whole rectangle. The triangle is only part.','14':'Add is for edges. Multiply base and height first.','12':'You halved twice.'},then:[...half(5,180),text('n',141,48,'24 cm²',10,'red')],after:'8 × 6 = 48, and half of 48 is 24 cm².',hint:'The triangle is half of the rectangle.'},
  {k:'choose',story:'Nadia finds the area of this triangle. She writes 6 × 9 = 54 cm².',say:'What should the area be?',pic:T(6,9,2,6.6),options:[{t:'27 cm²',ok:true},{t:'54 cm² is right',why:'54 fills the whole rectangle round the triangle.'},{t:'15 cm²',why:'6 + 9 is a length. Multiply, then halve.'}],then:[...T(6,9,2,6.6,'orange'),text('n',116,40,'54 ÷ 2',10,'red')],after:'She forgot to halve: 54 ÷ 2 = 27 cm².',hint:'Picture the rectangle round it.'},
  {k:'type',say:'Base 8 cm, height 5 cm. What is the area?',pic:T(8,5,3,11),answer:'20',unit:'cm²',wrong:{'40':'That is the rectangle. Halve it.','13':'Multiply base by height, then halve.','26':'Area is not the way round.'},after:'8 × 5 ÷ 2 = 20 cm².',hint:'Base × height, then halve.'},
  {k:'drag',say:'Build the rule for a triangle’s area.',pic:[box('z1',36,32,36,20,'pale','',{flat:true,line:true}),box('z2',96,32,36,20,'pale','',{flat:true,line:true}),text('x',66,36,'×',12),text('d',132,36,'÷ 2',12),box('a',24,70,36,14,'sky','base',{size:9}),box('b',68,70,36,14,'yellow','height',{size:9}),box('c',116,70,48,14,'pink','slant side',{size:8})],move:['a','b','c'],into:{z1:['a'],z2:['b']},wrong:'A slanting side is longer than the height. Use base and height.',after:'Area = base × height ÷ 2.',hint:'Which two lengths meet at a right angle?'},
  {k:'type',say:'Careful with the sides. What is this area?',pic:[...T(14,12,5,4.8,'sky',true),text('s',102,37,'15 cm',9,'ink',{at:'start'}),text('s2',59,37,'13 cm',9,'ink',{at:'end'})],answer:'84',unit:'cm²',wrong:{'168':'That is the rectangle. Halve it.','105':'15 is slanting. The height is the dashed line.','91':'13 is slanting. Use the right angle line.'},after:'14 × 12 ÷ 2 = 84 cm². The slanting sides are not needed.',hint:'Use the base and the line at a right angle.'},
  {k:'choose',say:'Same base, same height. Which triangle has the bigger area?',pic:[...same(10,14,'p','orange'),...same(50,86,'q','lime'),text('pn',44,82,'P',11),text('qn',116,82,'Q',11)],options:[{t:'They are equal',ok:true},{t:'P',why:'Check the base and height of each. Do they differ?'},{t:'Q',why:'Q leans further, but is it any wider or taller?'}],after:'Area depends only on base and height, not on where the top is.',hint:'Both are half of the same size rectangle.'},
  {k:'type',say:'This one leans over. What is its area?',pic:T(6,8,10,7,'lime'),answer:'24',unit:'cm²',wrong:{'48':'Halve base times height, even when it leans.','40':'The base is 6 cm, not the whole 10 cm along the floor.','80':'The dashed floor line is outside the triangle.'},after:'6 × 8 ÷ 2 = 24 cm². The height may fall outside.',hint:'Base 6, height 8.'},
  {k:'many',say:'Tap every triangle with an area of 12 cm².',cards:['base 6, height 4','base 8, height 3','base 12, height 1','base 4, height 6','base 24, height 1','base 7, height 5'],ok:[0,1,3,4],wrong:{2:'12 × 1 halved is only 6.',5:'7 × 5 is 35, and half is 17 and a half.'},after:'Base × height must be 24, so that half of it is 12.',hint:'Halve base × height.'},
  {k:'type',story:'For National Day, Jun cuts 10 flags. Each has base 20 cm and height 30 cm.',say:'How much cloth do all 10 flags use?',pic:[0,1,2,3,4].flatMap(i=>[line(`s${i}`,16+i*28,22,40+i*28,22,'ink',{w:1}),poly(`f${i}`,[[18+i*28,22],[38+i*28,22],[28+i*28,52]],i%2?'white':'red')]).concat([text('a',80,70,'base 20 cm, height 30 cm',9)]),answer:'3000',unit:'cm²',wrong:{'6000':'Each flag is half of its rectangle.','300':'That is one flag. There are 10.','600':'That is one rectangle.'},after:'One flag is 300 cm², so 10 flags use 3000 cm².',hint:'Find one flag first.'},
 ],
 film:{scenes:[
  {say:'Aisha cuts a triangle from a card eight by six. How big is it?',pic:half(5,0,true,'orange')},
  {say:'Counting squares fails here, because the slanting sides cut them into bits.',pic:half(5,0),then:[...half(5,0),...[1,2,3,4,5].map(i=>line(`v${i}`,X+i*U*8/6,12,X+i*U*8/6,78,'grey',{w:.5}))]},
  {say:'But look at the two corners she cuts off. Watch them turn.',pic:half(5,0),then:half(5,180)},
  {say:'They fit the triangle exactly. So what part of the card is the triangle?',pic:half(5,0),ask:{options:['One half','One third','Two thirds'],ok:0,no:{1:'There are three pieces, but the blue and green together match the orange.',2:'The two corners together exactly cover the orange piece.'}}},
  {say:'Half. Eight times six is forty eight, and half is twenty four.',pic:half(5,180),then:[...half(5,180),text('n',141,48,'24 cm²',10,'red')]},
  {say:'Now move the top corner over here. Is it still half?',pic:half(5,0),then:half(2,0)},
  {say:'Turn the corners again. What do you think?',pic:half(2,0),ask:{options:['They still fit','Not this time'],ok:0,no:{1:'Each corner is half of its own little rectangle.'}}},
  {say:'They still fit. Every triangle is half of the rectangle around it.',pic:half(2,0),then:half(2,180)},
  {say:'So area is base times height, then halve.',pic:half(2,180,false),then:[...half(2,0,false),text('rule',80,87,'base × height ÷ 2',10,'red')]},
 ]},
};
export default lesson;
