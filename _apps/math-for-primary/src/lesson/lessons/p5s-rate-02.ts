import {pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,pbar} from './shared-percent';

/**
 * Use a rate. The idea: one equal part is one unit; repeat it for a total, or count how many parts fit for the units.
 * What children get wrong: multiplying when the number of units is missing.
 */
/** `on` of `n` equal units filled; amounts above, units below. */
const run=(n:number,on:number,each:number,unit:string,word:string,show=true):Picture=>[...pbar(n,on,{...(show&&on>0?{[on]:`${on*each}${unit}`}:{})},{0:'0',[n]:String(n),...(on>0&&on<n?{[on]:String(on)}:{})},{fill:'sky'}),text('w',80,18,word,9,'blue')];
const ask=(n:number,top:Record<number,string>,word:string,on=1,bottom?:Record<number,string>):Picture=>[...pbar(n,on,top,bottom??{1:'1',[n]:String(n)},{fill:'sky'}),text('w',80,18,word,9,'blue')];
const lesson:FlowLesson={
 can:'use the amount for one to find a total, or how many there are',
 beats:[
  {k:'slide',say:'A tap gives 5 litres a minute. Fill for 3 minutes.',min:0,max:10,start:0,goal:3,pic:v=>run(10,v,5,' L','minutes'),off:v=>`That is ${v} minutes. We want 3.`,after:'3 minutes, 5 litres each: 3 × 5 = 15 litres.',hint:'Each part is one minute.'},
  {k:'slide',say:'A printer does 8 pages a minute. Print 56 pages.',min:0,max:10,start:2,goal:7,pic:v=>run(10,v,8,' pages','minutes'),off:v=>`That is ${v*8} pages. We want 56.`,after:'7 lots of 8 make 56, so it takes 7 minutes.',hint:'How many lots of 8 make 56?'},
  {k:'type',say:'Ribbon costs $4 per metre. What do 7 metres cost?',pic:ask(7,{1:'$4',7:'?'},'metres'),answer:'28',unit:'dollars',wrong:{'11':'Each of the 7 metres costs $4. Do not just add 4 and 7.','4':'That is one metre. You need seven.'},then:ask(7,{1:'$4',7:'$28'},'metres',7,{0:'0',7:'7'}),after:'7 metres at $4 each: 7 × 4 = $28.',hint:'One part is $4. There are 7 parts.'},
  {k:'choose',story:'Rice is $4 per kg. Devi has $28 and writes 28 × 4 = 112 kg.',say:'What went wrong?',pic:ask(7,{1:'$4',7:'$28'},'kg',1,{1:'1',7:'?'}),options:[{t:'She should divide 28 by 4',ok:true},{t:'She should add 28 and 4',why:'We need to know how many $4 fit into $28.'},{t:'Nothing is wrong',why:'112 kg at $4 each would cost far more than $28.'}],then:ask(7,{1:'$4',7:'$28'},'kg',7,{0:'0',7:'7 kg'}),after:'Count how many $4 fit in $28: 28 ÷ 4 = 7 kg.',hint:'How many lots of $4 make $28?'},
  {k:'drag',say:'Times or divide? Sort the two questions.',pic:[card('x',42,66,'',70,34,'pale'),card('d',118,66,'',70,34,'pale'),text('tx',42,43,'times',11,'blue'),text('td',118,43,'divide',11,'orange'),card('a',42,16,'6 kg, $3 each',64,18),card('b',118,16,'$30, $3 each',64,18)],move:['a','b'],into:{x:['a'],d:['b']},wrong:'Total missing: times. Number of units missing: divide.',after:'To find a total, times. To find how many, divide.',hint:'Which one asks for the total money?'},
  {k:'type',say:'3 kg of prawns cost $36. What do 5 kg cost?',pic:ask(5,{3:'$36',5:'?'},'kg',3,{1:'1',3:'3',5:'5'}),answer:'60',unit:'dollars',wrong:{'12':'That is 1 kg. Now find 5 kg.','180':'Find the price of 1 kg first.','38':'Adding 2 to the price does not add 2 kg.'},then:ask(5,{1:'$12',3:'$36',5:'$60'},'kg',5,{1:'1',3:'3',5:'5'}),after:'1 kg is $36 ÷ 3 = $12, so 5 kg is $60.',hint:'Find the price of 1 kg first.'},
  {k:'type',say:'A pump moves 24 litres in 4 minutes. In 9 minutes?',pic:ask(9,{4:'24 L',9:'?'},'minutes',4,{1:'1',4:'4',9:'9'}),answer:'54',wrong:{'6':'That is 1 minute. Now find 9 minutes.','29':'Find the litres in 1 minute first.','216':'24 litres is for 4 minutes, not 1.'},then:ask(9,{1:'6 L',4:'24 L',9:'54 L'},'minutes',9,{1:'1',4:'4',9:'9'}),after:'6 litres a minute, so 9 minutes give 54 litres.',hint:'What comes out in 1 minute?'},
  {k:'choose',say:'Pens are $2 each. How many can $15 buy?',pic:[pic('p','pencil',50,44,42),card('m',112,44,'$15',52,28,'yellow',15)],options:[{t:'7 pens',ok:true},{t:'30 pens',why:'30 pens would cost $60.'},{t:'8 pens',why:'8 pens cost $16. That is more than $15.'}],after:'7 pens cost $14. There is $1 left, not enough for another.',hint:'Count up in 2s without going past 15.'},
  {k:'many',say:'Tap every question you solve by dividing.',cards:['Cost of 8 books at $6','Minutes to fill 40 L at 5 L a minute','Price of 1 egg if 10 cost $3','Pages in 6 minutes at 9 a minute','Kg of rice for $20 at $4 per kg'],ok:[1,2,4],wrong:{0:'The total is missing, so this one is times.',3:'The total pages are missing, so this one is times.'},after:'Divide when you want the rate or the number of units.',hint:'Is the total missing, or already given?'},
  {k:'type',story:'The MRT escalator carries 90 people per minute.',say:'How many minutes to carry 450 people?',pic:[pic('g','girl',44,44,42),card('m',110,30,'90 a minute',68,22,'white',10),card('n',110,62,'450 people',68,22,'white',10)],answer:'5',wrong:{'40500':'Count how many 90s fit into 450.','360':'Share 450 into groups of 90.','540':'The answer is a number of minutes.'},after:'450 ÷ 90 = 5 minutes.',hint:'How many lots of 90 make 450?'},
 ],
 film:{scenes:[
  {say:'Ravi’s tank holds sixty litres. His hose gives twelve litres every minute.',pic:[pic('b','boy',34,48,44),card('t',112,28,'60 litres',62,24,'sky',11),card('r',112,62,'12 a minute',62,24,'white',11)]},
  {say:'One minute, twelve litres. Two minutes, twenty four.',pic:run(5,1,12,' L','minutes'),then:run(5,2,12,' L','minutes')},
  {say:'He waits four minutes. How much water is in the tank?',pic:run(5,2,12,' L','minutes'),ask:{options:['48 litres','16 litres','3 litres'],ok:0,no:{1:'Each of the four minutes brings twelve litres.',2:'More minutes bring more water.'}}},
  {say:'Four lots of twelve make forty eight litres. To find a total, multiply.',pic:run(5,2,12,' L','minutes'),then:run(5,4,12,' L','minutes')},
  {say:'Now the other way. The full tank is sixty litres. How long?',pic:run(5,0,12,' L','minutes',false),then:ask(5,{5:'60 L'},'minutes',0,{0:'0',5:'?'})},
  {say:'What should we do with sixty and twelve?',pic:ask(5,{1:'12 L',5:'60 L'},'minutes',1,{0:'0',5:'?'}),ask:{options:['Divide','Multiply'],ok:0,no:{1:'That gives seven hundred and twenty minutes. Far too long for one tank.'}}},
  {say:'Count the twelves in sixty. There are five, so five minutes.',pic:ask(5,{1:'12 L',5:'60 L'},'minutes',1,{0:'0',5:'?'}),then:run(5,5,12,' L','minutes')},
  {say:'Remember: find the amount for one. Then you can find any amount.',pic:run(5,1,12,' L','minutes'),then:run(5,5,12,' L','minutes')},
 ]},
};
export default lesson;
