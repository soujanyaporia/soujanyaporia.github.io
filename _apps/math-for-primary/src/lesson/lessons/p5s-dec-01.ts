import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {col,digits,heads,type Chart} from './shared-decimals';

/**
 * Slide the digits. The idea: the point stands still; every digit moves one column left for × 10 and one right for ÷ 10.
 * What children get wrong: sticking a 0 on the end, so 4.7 × 100 becomes 4.700.
 */
const C:Chart={from:2,to:-3,w:25};
/** A number in the chart after `k` moves to the left. Empty columns that must hold a place get a grey 0. */
const at=(n:string,k=0,label=''):Picture=>{const [a,b='']=n.split('.'),top=a.length-1+k,low=-b.length+k,zeros:number[]=[];
 for(let p=0;p>top;p--)zeros.push(p);for(let p=Math.max(0,low-1);p>=0;p--)if(p<low)zeros.push(p);
 return [...heads(C),...digits(C,n,k),...zeros.map(p=>text(`z${p}`,col(C,p),58,'0',16,'grey')),...(label?[text('lab',80,82,label,11,'blue')]:[])];};
const q=(t:string,u=''):Picture=>[text('q',80,u?40:52,t,Math.min(24,250/t.length)),...(u?[text('u',80,68,u,Math.min(13,270/u.length),'blue')]:[])];
const card=(id:string,x:number,y:number,t:string):Picture[number]=>box(id,x,y,40,17,'yellow',t,{size:9});
const sort=(p:Picture):Picture=>[box('za',45,58,56,42,'pale','',{flat:true,line:true}),box('zb',115,58,56,42,'pale','',{flat:true,line:true}),text('ha',45,31,'= 36',12,'blue'),text('hb',115,31,'= 0.36',12,'blue'),...p];
const lesson:FlowLesson={
 can:'multiply and divide decimals by 10, 100, 1,000 and numbers like 200',
 beats:[
  {k:'slide',say:'Slide to make 3.45 ten times as big.',min:-1,max:2,start:0,goal:1,pic:v=>at('3.45',v,v?'':'3.45'),off:v=>v===0?'Slide the digits to the left.':v<0?'That made it smaller.':'That is 100 times as big.',then:at('3.45',1,'3.45 × 10 = 34.5'),after:'Every digit moved one place left. The point stayed put.',hint:'Ten times: one place left.'},
  {k:'slide',say:'Now make 6.2 a hundred times smaller.',min:-2,max:2,start:0,goal:-2,pic:v=>at('6.2',v),off:v=>v===0?'Slide towards the smaller places.':v>0?'That made it bigger.':'That is only 10 times smaller.',then:at('6.2',-2,'6.2 ÷ 100 = 0.062'),after:'Two places right. A 0 holds the empty tenths place.',hint:'Hundred times: two places right.'},
  {k:'choose',story:'Ravi works out 4.7 × 100 and writes 4.700.',say:'What went wrong?',pic:at('4.7',0,'4.7 × 100 = 4.700 ?'),options:[{t:'The digits never moved',ok:true},{t:'He should add one 0',why:'4.70 is still the same amount as 4.7.'},{t:'Nothing, it is right',why:'Is 4.700 any bigger than 4.7?'}],then:at('4.7',2,'4.7 × 100 = 470'),after:'× 100 moves each digit two places left: 470.',hint:'4.700 equals 4.7.'},
  {k:'type',say:'Work out 4.2 ÷ 100.',pic:at('4.2'),answer:'0.042',wrong:{'0.42':'That is ÷ 10. Move one more place.','420':'Dividing makes it smaller.','0.0042':'Move exactly two places.'},then:at('4.2',-2,'4.2 ÷ 100 = 0.042'),after:'4 goes to hundredths, 2 to thousandths.',hint:'Two places to the right.'},
  {k:'type',say:'Work out 0.305 × 1000.',pic:at('0.305'),answer:'305',wrong:{'30.5':'That is × 100. Move one more place.','0.305000':'Zeros on the end change nothing. Move the digits.','3050':'Move exactly three places.'},then:at('0.305',3,'0.305 × 1000 = 305'),after:'Three places left: 3 moves to the hundreds.',hint:'1000 has three zeros.'},
  {k:'drag',say:'Drag each sum under its answer.',pic:sort([card('p',30,9,'3.6 × 10'),card('s',80,9,'36 ÷ 100'),card('r',130,9,'360 ÷ 10')]),move:['p','s','r'],into:{za:['p','r'],zb:['s']},wrong:'Left for ×, right for ÷. Count the places.',then:sort([card('p',45,49,'3.6 × 10'),card('r',45,68,'360 ÷ 10'),card('s',115,58,'36 ÷ 100')]),after:'3.6 × 10 and 360 ÷ 10 are both 36. 36 ÷ 100 is 0.36.',hint:'Two cards make 36.'},
  {k:'choose',say:'How can you work out 2.4 × 30?',pic:q('2.4 × 30'),options:[{t:'× 3, then × 10',ok:true},{t:'× 3, then ÷ 10',why:'30 is bigger than 3, so the answer must grow.'},{t:'× 10, then + 3',why:'30 is 3 × 10, not 10 + 3.'}],then:q('2.4 × 3 = 7.2','7.2 × 10 = 72'),after:'30 = 3 × 10, so do it in two steps.',hint:'30 is 3 tens.'},
  {k:'type',say:'Work out 1.84 × 200.',pic:q('1.84 × 200'),answer:'368',wrong:{'36.8':'× 2 is 3.68. Then × 100.','3.68':'That is only × 2.','3680':'200 is 2 × 100, not 2 × 1000.'},then:q('1.84 × 2 = 3.68','3.68 × 100 = 368'),after:'× 2, then × 100: 368.',hint:'200 = 2 × 100.'},
  {k:'type',say:'Work out 57.4 ÷ 20.',pic:q('57.4 ÷ 20'),answer:'2.87',wrong:{'28.7':'That is only ÷ 2. Then ÷ 10.','1148':'We divide, so it gets smaller.','0.287':'÷ 10 once, not twice.'},then:q('57.4 ÷ 2 = 28.7','28.7 ÷ 10 = 2.87'),after:'÷ 2, then ÷ 10: 2.87.',hint:'20 = 2 × 10.'},
  {k:'type',say:'Work out 5460 ÷ 2000.',pic:q('5460 ÷ 2000'),answer:'2.73',wrong:{'27.3':'2000 is 2 × 1000. Move three places.','2730':'That is only ÷ 2.'},then:q('5460 ÷ 2 = 2730','2730 ÷ 1000 = 2.73'),after:'÷ 2, then ÷ 1000: 2.73.',hint:'2000 = 2 × 1000.'},
  {k:'type',story:'One coin weighs 6.7 g. A bank bag holds 100 of these coins.',say:'How heavy are the coins, in grams?',pic:at('6.7'),answer:'670',unit:'g',wrong:{'67':'That is 10 coins.','6.700':'100 coins weigh far more than one.','6700':'That is 1000 coins.'},then:at('6.7',2,'6.7 g × 100 = 670 g'),after:'Two places left: 670 g.',hint:'× 100.'},
 ],
 film:{scenes:[
  {say:'One stamp is three point four five centimetres long. How long are ten in a row?',pic:at('3.45'),then:at('3.45',0,'3.45 cm')},
  {say:'Ravi just sticks a zero on the end. Is three point four five zero any longer?',pic:at('3.45',0,'3.450 ?'),ask:{options:['No, it is the same','Yes, ten times longer'],ok:0,no:{1:'The three is still in the ones place. Nothing moved.'}}},
  {say:'It is the same. For ten times, every digit must move one place bigger.',pic:at('3.45'),then:at('3.45',1)},
  {say:'So ten stamps are thirty-four point five centimetres. The point never moved.',pic:at('3.45',1),then:at('3.45',1,'3.45 × 10 = 34.5')},
  {say:'What about a hundred times? How far do the digits slide?',pic:at('3.45'),ask:{options:['Two places','One place','A hundred places'],ok:0,no:{1:'One place is ten times. We need ten times more again.',2:'Each place is already ten times. How many tens make a hundred?'}}},
  {say:'Two places, because a hundred is ten times ten.',pic:at('3.45'),then:at('3.45',2,'3.45 × 100 = 345')},
  {say:'Dividing slides the digits the other way. Six point two divided by ten.',pic:at('6.2'),then:at('6.2',-1,'6.2 ÷ 10 = 0.62')},
  {say:'Divide by ten again. A zero must hold the empty place.',pic:at('6.2',-1),then:at('6.2',-2,'6.2 ÷ 100 = 0.062')},
  {say:'For two hundred, do it in two steps: times two, then slide two places.',pic:q('1.5 × 200'),then:q('1.5 × 2 = 3','3 × 100 = 300')},
 ]},
};
export default lesson;
