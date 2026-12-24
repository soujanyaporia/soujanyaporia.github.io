import {box,dot,line,money,pic,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Add and subtract money. The idea: the point is the fence between dollars and cents, so line up the points.
 * What children get wrong: they push the digits to the right, or read 5 cents as 50 cents.
 */
// Every digit has a place, counted from the point: -2 tens of dollars, -1 dollars, 0 the point, 1 ten cents, 2 cents.
const X=(p:number)=>80+p*15;
const houses:Picture=[box('hd',57.5,47,43,74,'sky',undefined,{flat:true,r:3,o:.45}),box('hc',103,47,32,74,'yellow',undefined,{flat:true,r:3,o:.4}),text('hdt',57.5,18,'dollars',8,'blue'),text('hct',103,18,'cents',8,'orange')];
/** A price written in the columns. `shift` pushes the whole price sideways by that many places. */
const price=(id:string,s:string,y:number,shift=0,fill:Paint='ink'):Picture=>{const dot0=s.includes('.')?s.indexOf('.'):s.length;return [...s].map((c,i)=>{const p=i-dot0+shift;return c==='.'?dot(`${id}pt`,X(p),y+3.5,2.1,'red'):text(`${id}${i-dot0}`,X(p),y+5,c,15,fill);});};
/** The four digit places, tens of dollars to cents. The point is not one of them. */
const PLACES=[-2,-1,1,2];
const rule=(y:number):Picture=>[line('rule',33,y,119,y,'ink',{w:1.4})];
const sum=(a:string,b:string,shift=0,sign='+',total=''):Picture=>[...houses,...price('a',a,28,0),...price('b',b,45,shift,'purple'),text('sign',29,50,sign,13),...(total?[...rule(54),...price('t',total,62,0,'green')]:[])];
const notes=(id:string,list:string[],x:number,y:number,gap=15):Picture=>list.map((v,i)=>money(`${id}${i}`,x+i*gap,y,v));

const lesson:FlowLesson={
 can:'add and subtract money by lining up the points',
 beats:[
  {k:'slide',say:'Slide the purple price until the two red points line up.',min:-1,max:2,start:2,goal:0,pic:v=>sum('12.40','3.55',v),off:v=>v>0?'The points are not in line. Slide the purple price to the left.':'You went past. Slide it back to the right.',then:sum('12.40','3.55',0,'+','15.95'),after:'Points in line. Now dollars sit under dollars and cents under cents.',hint:'Find the red point in each price.'},
  {k:'slide',say:'This price has no point. Where does the 8 dollars go?',min:0,max:3,start:3,goal:1,pic:v=>[...houses,...price('a','11.25',28),text('b0',X(PLACES[v]),50,'8',15,'purple'),text('sign',29,51,'+',13)],off:v=>v===3?'There, the 8 means 8 cents. It is 8 dollars.':v===2?'There, the 8 means 80 cents. It is 8 dollars.':'There, the 8 means 80 dollars. It is only 8.',then:sum('11.25','8.00',0,'+','19.25'),after:'8 dollars is $8.00. It goes in the dollars.',hint:'8 is dollars. Put it under the dollar digit next to the point.'},
  {k:'choose',story:'Jun adds $4.05 and $2.30. He writes $6.80.',say:'What went wrong?',pic:[...sum('4.05','2.30'),],options:[{t:'He counted 5 cents as 50 cents',ok:true},{t:'He forgot the dollars',why:'4 dollars and 2 dollars do make 6 dollars. Look at the cents.'},{t:'He should have taken away',why:'He is putting two amounts together, so adding is right.'}],then:sum('4.05','2.30',0,'+','6.35'),after:'$4.05 has 0 ten cents and 5 cents. The total is $6.35.',hint:'Which column is the 5 in?'},
  {k:'type',say:'Mei buys a bun and a drink. How much altogether?',pic:sum('1.35','2.40'),answer:'3.75',unit:'dollars',wrong:{'3.39':'Add the cents to the cents and the dollars to the dollars.','1.05':'That is taking away. Altogether means put them together.','3.57':'Check the ten cents column and the cents column again.'},then:sum('1.35','2.40',0,'+','3.75'),after:'$1.35 + $2.40 = $3.75.',hint:'Start with the cents on the right.'},
  {k:'drag',say:'10 ten cent coins! Drag them into the $1 box.',pic:[box('z',126,45,44,44,'pale','',{flat:true,line:true}),text('zt',126,77,'1 dollar box',8),...Array.from({length:10},(_,i)=>dot(`c${i}`,16+i%5*14,32+Math.floor(i/5)*20,6,'grey','10¢'))],move:Array.from({length:10},(_,i)=>`c${i}`),into:{z:10},wrong:'Put all ten coins in the box.',then:[money('one',80,42,'$1'),text('eq',80,70,'10 ten cents = 1 dollar',10)],after:'100 cents make 1 dollar, so cents can move into the dollars.',hint:'Every coin goes in.'},
  {k:'type',say:'The cents go past 100. Find $3.80 + $2.50.',pic:sum('3.80','2.50'),answer:'6.30',unit:'dollars',wrong:{'5.30':'80 cents and 50 cents make 130 cents. One whole dollar moves over.','5.13':'130 cents is 1 dollar and 30 cents, so change it over.','1.30':'That is taking away. Put the two amounts together.'},then:[...sum('3.80','2.50',0,'+','6.30'),box('carry',X(-2)+3,27,9,9,'orange','1',{size:7})],after:'130 cents is $1 and 30 cents. The 1 dollar moves over.',hint:'80 cents and 50 cents is how many cents?'},
  {k:'choose',say:'Taking away. Which is set out correctly for $10.00 take away $3.45?',pic:[...sum('10.00','3.45',0,'−')],options:[{t:'As it is: points in line',ok:true},{t:'Push 3.45 to the left',why:'Then the 3 sits under the tens. It would mean 30 dollars.'},{t:'Push 3.45 to the right',why:'Then 3 dollars sits in the cents.'}],after:'Points in line, for taking away too.',hint:'Where are the two red points?'},
  {k:'type',say:'You pay $10.00 for a $3.45 toy. How much change?',pic:sum('10.00','3.45',0,'−'),answer:'6.55',unit:'dollars',wrong:{'7.45':'You cannot take the cents the small way round. Break a dollar into 100 cents.','7.55':'One dollar was broken into cents, so only 9 dollars are left to take from.','13.45':'Change is what is left, so take away.'},then:sum('10.00','3.45',0,'−','6.55'),after:'$10.00 − $3.45 = $6.55. Check: $6.55 and $3.45 make $10.',hint:'Count up: $3.45 to $4.00, then $4.00 to $10.00.'},
  {k:'many',say:'Tap every amount that is the same as $5.07.',cards:['5 dollars 7 cents','507 cents','$5.70','5 dollars 70 cents','$4 and 107 cents'],ok:[0,1,4],wrong:{2:'$5.70 has 70 cents. $5.07 has only 7 cents.',3:'70 cents is ten times as much as 7 cents.'},after:'The 0 holds the ten cents place, so 7 means 7 cents.',hint:'How many cents after the 5 dollars?'},
  {k:'type',story:'At the hawker centre, a cake slice is $4.50 and sugar cane juice is $1.80.',say:'You pay with a $10 note. How much change?',pic:[...notes('n',['$10'],30,45),pic('p','cup',76,45,26),pic('q','cake',116,45,26),text('pa',76,76,'$1.80',9),text('qa',116,76,'$4.50',9)],answer:'3.70',unit:'dollars',wrong:{'6.30':'That is the price of both. Now take it from $10.','4.70':'80 cents and 50 cents make $1.30, so you spend $6.30.','5.50':'Take away the juice too.'},after:'Both cost $6.30. The change is $3.70.',hint:'Add the two prices first.'},
 ],
 film:{scenes:[
  {say:'Ravi has a book for $12.50. He adds a pen for $3. What is the total?',pic:[pic('b','book',48,40,40),text('bp',48,76,'$12.50',12),pic('p','pencil',112,40,32),text('pp',112,76,'$3',12)]},
  {say:'Ravi pushes the 3 to the right end, and gets 12 dollars and 53 cents.',pic:[...houses,...price('a','12.50',28),...price('b','3',45,3,'purple'),text('sign',29,51,'+',13)],then:[...houses,...price('a','12.50',28),...price('b','3',45,3,'purple'),text('sign',29,51,'+',13),...rule(54),...price('t','12.53',62,0,'green')]},
  {say:'Wait. The pen cost 3 dollars. Did his total grow by 3 dollars?',pic:[...houses,...price('a','12.50',28),...price('b','3',45,3,'purple'),text('sign',29,51,'+',13),...rule(54),...price('t','12.53',62,0,'green')],ask:{options:['No, it only grew by 3 cents','Yes, it is right'],ok:0,no:{1:'12 dollars 50 became 12 dollars 53. Count what was added.'}}},
  {say:'The point is a fence. Dollars stay on the left. Cents stay on the right.',pic:[...houses,...price('a','12.50',28),...price('b','3',45,3,'purple'),text('sign',29,51,'+',13)],then:[...houses,...price('a','12.50',28),...price('b','3.00',45,0,'purple'),text('sign',29,51,'+',13)]},
  {say:'Now the points line up, and the total is 15 dollars and 50 cents.',pic:sum('12.50','3.00'),then:sum('12.50','3.00',0,'+','15.50')},
  {say:'Here are 80 cents and 40 cents. That is more than 100 cents!',pic:[...['20','20','20','20','20','20'].map((v,i)=>money(`c${i}`,22+i*23,32,v)),text('w',80,66,'80¢ + 40¢ = 120¢',12)],then:[money('c0',34,32,'$1'),money('c5',110,32,'20'),text('w',80,66,'120¢ = $1 and 20¢',12)]},
  {say:'So what is 1 dollar 80 cents, plus 2 dollars 40 cents?',pic:sum('1.80','2.40'),ask:{options:['4 dollars 20 cents','3 dollars 20 cents','3 dollars 120 cents'],ok:0,no:{1:'The 100 cents made a new dollar. Where did it go?',2:'120 cents hides a whole dollar. Move it across.'}}},
  {say:'4 dollars and 20 cents. One dollar jumped over the fence.',pic:sum('1.80','2.40'),then:[...sum('1.80','2.40',0,'+','4.20'),box('carry',X(-2)+3,27,9,9,'orange','1',{size:7})]},
  {say:'Remember: line up the points first. Then dollars meet dollars, cents meet cents.',pic:sum('8.05','1.70'),then:sum('8.05','1.70',0,'+','9.75')},
 ]},
};
export default lesson;
