import {bar,box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {coin} from './shared-things';

/**
 * Swap dollars and cents. The idea: 1 dollar is exactly 100 cents, so each dollar turns into a hundred.
 * What children get wrong: treating it as ten (207 cents becomes $20.70), or $3.04 read as 34 cents.
 */
const amt=(c:number)=>`$${Math.floor(c/100)}.${String(c%100).padStart(2,'0')}`;
/** Ten 10-cent coins, in two rows of five: one dollar. */
const tens=(n:number,x0=20,y0=30):Picture=>Array.from({length:n},(_,i)=>coin(`t${i}`,x0+i%5*16,y0+Math.floor(i/5)*17,'10',.72));
const make=(v:number):Picture=>[...tens(v),text('c',44,75,`${v*10}¢`,16,'blue'),...(v===10?[coin('one',126,40,'$1',1.3),text('e',101,44,'=',18),text('d',126,75,'$1',16,'blue')]:[text('e',101,44,'=',18,'grey'),box('one',128,40,30,30,'pale','?',{size:14,r:15,flat:true})])];
/** Dollar coins, each worth 100 cents, then the loose cents. */
const split=(d:number,c:number,asCents:boolean):Picture=>[...Array.from({length:d},(_,i)=>box(`h${i}`,d>2?34+i*32:50+i*36,34,28,28,'yellow',asCents?'100¢':'$1',{size:9})),box('l',d>2?34+d*32:50+d*36,34,24,24,'grey',`${c}¢`,{size:9}),text('tot',80,72,asCents?`${d*100+c}¢`:amt(d*100+c),18,'blue')];
const hundred=(a:number):Picture=>[...bar('b',12,45,136,22,[{v:100,t:'100¢',fill:'yellow'},{v:a,t:`${a}¢`,fill:'grey'}])];
const lesson:FlowLesson={
 can:'change dollars into cents and cents into dollars',
 beats:[
  {k:'slide',say:'Slide to add 10¢ coins. Make 1 dollar.',min:1,max:10,start:2,goal:10,pic:make,off:v=>`That is ${v*10}¢. A dollar is more.`,after:'10 coins of 10 cents make 100 cents. That is $1.',hint:'Keep going to 100.'},
  {k:'slide',say:'Slide to show $2 in cents.',min:100,max:300,step:100,start:100,goal:200,pic:v=>split(v/100,0,true).filter(s=>s.id!=='l'),off:v=>`That is ${v}¢. We want 2 dollars.`,after:'$2 is 200 cents: 100 and 100.',hint:'2 dollars, each 100 cents.'},
  {k:'choose',say:'How many cents is $3?',pic:split(3,0,false).filter(s=>s.id!=='l'&&s.id!=='tot'),options:[{t:'300¢',ok:true},{t:'30¢',why:'Each dollar is 100 cents, not 10.'},{t:'3000¢',why:'3 hundreds, not 3 thousands.'}],then:split(3,0,true).filter(s=>s.id!=='l'),after:'3 dollars is 3 hundreds: 300 cents.',hint:'Count 100 for each dollar.'},
  {k:'type',say:'Change $2.35 to cents.',pic:split(2,35,false),answer:'235',unit:'¢',wrong:{'55':'Each dollar is 100 cents. 2 dollars make 200.','35':'The dollars are cents too. Add them in.','2035':'2 dollars are 200 cents. 200 and 35.'},then:split(2,35,true),after:'200 and 35 make 235 cents.',hint:'2 dollars are 200 cents.'},
  {k:'choose',story:'Farah says, “$3.04 is 34 cents.”',say:'How many cents is it?',pic:split(3,4,false),options:[{t:'304¢',ok:true},{t:'34¢',why:'3 dollars alone are 300 cents.'},{t:'340¢',why:'The cents are 04, only 4.'}],then:split(3,4,true),after:'300 and 4 make 304.',hint:'Change the dollars, then add 4.'},
  {k:'type',say:'145¢ is $1 and how many cents?',pic:[box('a',80,45,86,46,'grey','145¢',{size:20})],answer:'45',wrong:{'145':'Take one dollar, 100 cents, out first.','135':'A dollar is 100 cents, not 10.'},then:hundred(45),after:'145 is 100 and 45. That is $1.45.',hint:'Take away 100.'},
  {k:'choose',say:'Write 207¢ in dollars.',pic:[box('a',80,45,86,46,'grey','207¢',{size:20})],options:[{t:'$2.07',ok:true},{t:'$20.70',why:'100 cents make a dollar, not 10.'},{t:'$2.70',why:'After 2 hundreds, only 7 cents are left.'}],then:split(2,7,false),after:'2 hundreds are $2. 7 cents are left.',hint:'How many hundreds in 207?'},
  {k:'drag',say:'Drag $1.60 in cents into the box.',pic:[box('z',80,64,60,36,'pale','',{flat:true,line:true}),box('p',30,20,38,22,'sky','16¢',{size:10}),box('q',80,20,38,22,'yellow','160¢',{size:10}),box('r',130,20,38,22,'lime','1600¢',{size:10})],move:['p','q','r'],into:{z:['q']},wrong:'1 dollar is 100 cents. Then add 60 cents.',after:'$1.60 is 160 cents.',hint:'100 and 60.'},
  {k:'many',say:'Tap every one that equals 500¢.',cards:['$5','$5.00','$50','$0.50','5 dollars'],ok:[0,1,4],wrong:{2:'That is 5000 cents.',3:'That is 50 cents.'},after:'500 cents is 5 dollars.',hint:'How many hundreds in 500?'},
 ],
 film:{scenes:[
  {say:'Aisha has lots of ten cent coins. How many make one dollar?',pic:make(1),then:make(5)},
  {say:'Five coins is fifty cents. Keep going.',pic:make(5),then:make(9)},
  {say:'Ten coins. How many cents?',pic:[...tens(10,48,36)],ask:{options:['100 cents','10 cents','50 cents'],ok:0,no:{1:'Each coin is ten cents. Count in tens.',2:'That was only the first row.'}}},
  {say:'One hundred cents. That is one dollar.',pic:tens(10,48,36),then:make(10)},
  {say:'So how many cents is two dollars and thirty five cents?',pic:split(2,35,false),ask:{options:['235 cents','55 cents','2035 cents'],ok:0,no:{1:'Each dollar is one hundred cents, not ten.',2:'Two dollars are two hundred cents.'}}},
  {say:'Each dollar turns into one hundred cents. Then add the rest.',pic:split(2,35,false),then:split(2,35,true)},
  {say:'Go back the other way. Two hundred and seven cents.',pic:split(2,7,true),then:split(2,7,false)},
  {say:'Remember. One dollar is one hundred cents.',pic:[...tens(10),coin('one',128,40,'$1',1.5),text('e',101,44,'=',18)]},
 ]},
};
export default lesson;
