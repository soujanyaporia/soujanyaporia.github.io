import {box,pic,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import {coin} from './shared-things';

/**
 * Count your coins. The idea: each coin brings its own value, so we count on by what each one is worth.
 * What children get wrong is counting the coins (3 coins is "3 cents", or "10, 20, 30" for 50, 20 and 5).
 */
/** Coins in a row, centred, biggest scale that fits. */
const line=(vs:string[],y=42,u=1,gap=4,id='c',cx=80):Picture=>{const w:Record<string,number>={'5':16.75,'10':18.5,'20':21,'50':23,'$1':24.65},all=vs.reduce((n,v)=>n+w[v]*u,0)+gap*(vs.length-1);let x=cx-all/2;return vs.map((v,i)=>{const s=coin(`${id}${i}`,x+w[v]*u/2,y,v,u);x+=w[v]*u+gap;return s;});};
/** The count so far, written under each coin. */
const counts=(p:Picture,ns:number[],y=66):Picture=>[...p,...ns.map((n,i)=>text(`n${i}`,p[i].x,y,`${n}¢`,9,'blue',{d:250+i*350}))];
const tens=(v:number):Picture=>[...Array.from({length:v},(_,i)=>coin(`c${i}`,44+i%4*24,20+Math.floor(i/4)*22,'10',1.05)),text('t',80,70,`${v*10}¢`,22,'blue')];
const piles=(a:Picture,b:Picture,more:Picture=[]):Picture=>[box('L',42,42,70,60,'pale',undefined,{flat:true}),box('R',122,42,62,60,'pale',undefined,{flat:true}),...a,...b,...more];
const fives=line(['5','5','5','5'],42,.85,.5,'a',42);
const fifty=line(['50'],42,1.1,0,'b',122);
const mixed=line(['50','20','5'],38,1.15,8);
const pair=(v:number):Picture=>[...line(['50','10'].concat(Array(v).fill('5')),38,.84,3),text('t',80,72,`${60+v*5}¢`,20,'blue')];
const lesson:FlowLesson={
 can:'count coins by what each one is worth',
 beats:[
  {k:'slide',say:'Slide to put in coins. Make 40¢.',min:1,max:8,start:1,goal:4,pic:tens,off:v=>`That is ${v*10}¢. We want 40¢.`,after:'4 coins, but 40 cents. Count ten, twenty, thirty, forty.',hint:'Each coin is 10 cents.'},
  {k:'choose',say:'Which side has more money?',pic:piles(fives,fifty),options:[{t:'The one big coin',ok:true},{t:'The 4 coins',why:'Count each one: 5, 10, 15, 20. Is that more than 50?'},{t:'The same',why:'Read the number on each coin. Count them up.'}],then:piles(fives,fifty,[text('l',42,66,'20¢',11,'blue'),text('r',122,66,'50¢',11,'blue')]),after:'1 coin can be worth more than 4 coins.',hint:'Count the cents, not the coins.'},
  {k:'tap',say:'Start with the biggest. Tap it.',pic:line(['5','50','20'],42,1.15,10),hit:['c0','c1','c2'],ok:['c1'],wrong:'Read the numbers. Which number is biggest?',then:counts(line(['50','20','5'],42,1.15,10),[50,70,75]),after:'50, then 70, then 75. We count on.',hint:'Look for the biggest number.'},
  {k:'choose',story:'Ravi counts these: “10, 20, 30. I have 30 cents.”',say:'Is Ravi right?',pic:mixed,options:[{t:'No, it is 75¢',ok:true},{t:'Yes, 30¢',why:'He counted every coin as 10. Read what is on the first coin.'},{t:'No, it is 3¢',why:'3 is how many coins. What is each coin worth?'}],then:counts(mixed,[50,70,75]),after:'Each coin has its own value. 50, 70, 75.',hint:'Start at 50.'},
  {k:'type',say:'How many cents?',pic:line(['50','10','10','5'],42,1,5),answer:'75',unit:'¢',wrong:{'4':'That is how many coins. Count what they are worth.','70':'Nearly. Add the last small coin.','40':'Start at 50, not at 10.'},then:counts(line(['50','10','10','5'],42,1,5),[50,60,70,75]),after:'50, 60, 70, 75 cents.',hint:'Start at 50. Then count on.'},
  {k:'drag',say:'Put 25¢ in the box.',pic:[box('z',80,66,80,40,'pale',undefined,{flat:true,line:true}),...line(['10','50','20','5'],22,.95,12)],move:['c0','c1','c2','c3'],into:{z:['c2','c3']},wrong:'Count what is in the box. You want 25.',then:[...line(['20','5'],40,1.3,10),text('a',80,74,'20¢ and 5¢ make 25¢',9)],after:'20 and 5 make 25.',hint:'Try the 20 first.'},
  {k:'slide',say:'Add 5¢ coins to make 80¢.',min:0,max:6,start:0,goal:4,pic:pair,off:v=>`That is ${60+v*5}¢. We want 80¢.`,after:'60, then 65, 70, 75, 80.',hint:'Count on in fives from 60.'},
  {k:'type',say:'Siti has these. How many cents?',pic:line(['20','50','5','20'],42,1,5),answer:'95',unit:'¢',wrong:{'4':'That is how many coins.','90':'Do not forget the 5 cent coin.','75':'There are two 20 cent coins.'},then:counts(line(['50','20','20','5'],42,1,5),[50,70,90,95]),after:'50, 70, 90, 95.',hint:'Start with the 50.'},
  {k:'choose',story:'A biscuit costs 60¢.',say:'Which coins pay for it?',pic:[pic('s','cookie',52,45,42),box('tag',112,45,44,26,'yellow','60¢',{size:14})],options:[{t:'50¢ and 10¢',ok:true},{t:'50¢ and 20¢',why:'50 and 20 make 70. That is too much.'},{t:'6 coins of 5¢',why:'6 fives make only 30.'}],then:[...line(['50','10'],40,1.3,10),text('a',80,74,'60¢',12,'blue')],after:'50 and 10 make 60.',hint:'Count up each choice.'},
 ],
 film:{scenes:[
  {say:'Mei has four coins. Ben has just one coin. Who has more?',pic:[pic('g','girl',20,22,20),pic('b','boy',140,22,20),...line(['5','5','5','5'],60,.8,2,'a',46),coin('b0',124,60,'50',1.1)] as Shape[]},
  {say:'What do you think?',pic:[pic('g','girl',20,22,20),pic('b','boy',140,22,20),...line(['5','5','5','5'],60,.8,2,'a',46),coin('b0',124,60,'50',1.1)],ask:{options:['Mei','Ben','The same'],ok:1,no:{0:'Mei has more coins. But what is each one worth?',2:'Read the numbers on the coins.'}}},
  {say:'Count what Mei’s coins are worth. Five, ten, fifteen, twenty cents.',pic:line(['5','5','5','5'],40,1.25,6,'a'),then:[...line(['5','5','5','5'],40,1.25,6,'a'),...[5,10,15,20].map((n,i)=>text(`n${i}`,80-(4*16.75*1.25+18)/2+16.75*1.25/2+i*(16.75*1.25+6),66,`${n}¢`,9,'blue',{d:i*500}))]},
  {say:'Ben has one coin, but it says fifty. Fifty cents is more than twenty.',pic:[...line(['5','5','5','5'],40,.8,.5,'a',44),coin('b0',124,40,'50',1.1)],then:[...line(['5','5','5','5'],40,.8,.5,'a',44),coin('b0',124,40,'50',1.1),text('x',44,70,'20¢',11,'blue'),text('y',124,70,'50¢',11,'blue')]},
  {say:'So we count what coins are worth, not how many there are.',pic:line(['10','5','50'],42,1.15,10,'d'),then:line(['50','10','5'],42,1.15,10,'d')},
  {say:'Start with the biggest. Fifty. Then count on.',pic:line(['50','10','5'],42,1.15,10),then:[...line(['50','10','5'],42,1.15,10),text('n0',line(['50','10','5'],42,1.15,10)[0].x,68,'50¢',10,'blue')]},
  {say:'Ten more. What number comes next?',pic:[...line(['50','10','5'],42,1.15,10),text('n0',line(['50','10','5'],42,1.15,10)[0].x,68,'50¢',10,'blue')],ask:{options:['60','51','70'],ok:0,no:{1:'This coin is worth 10, not 1.',2:'This coin says 10, so count on ten.'}}},
  {say:'Sixty. And five more makes sixty-five cents.',pic:[...line(['50','10','5'],42,1.15,10),text('n0',line(['50','10','5'],42,1.15,10)[0].x,68,'50¢',10,'blue')],then:counts(line(['50','10','5'],42,1.15,10),[50,60,65],68)},
  {say:'Remember. Biggest first, then count on.',pic:counts(line(['50','10','5'],42,1.15,10),[50,60,65],68)},
 ]},
};
export default lesson;
