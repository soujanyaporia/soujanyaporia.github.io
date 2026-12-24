import {box,centre,line,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * How much water? The idea: litres count the water itself; count the litre jugs, however tall or wide the pot is.
 * What children get wrong: the taller container must hold more.
 */
/** Each litre is the same amount of picture: 150 square units. So a wide pot fills slowly and a thin one quickly. */
const L=150,BASE=74;
/** A container w wide, holding up to `cap` litres, with v litres of water in it. */
const pot=(id:string,x:number,w:number,cap:number,v:number,marks=false,litre=L):Picture=>{const h=cap*litre/w,fill=Math.max(.01,v*litre/w);return [box(`${id}w`,x,BASE-fill/2,w,fill,'blue',undefined,{flat:true,r:.3,o:v?1:0}),
 line(`${id}l`,x-w/2,BASE-h-3,x-w/2,BASE,'ink',{w:1.4}),line(`${id}r`,x+w/2,BASE-h-3,x+w/2,BASE,'ink',{w:1.4}),line(`${id}b`,x-w/2,BASE,x+w/2,BASE,'ink',{w:1.4}),
 ...(marks?Array.from({length:cap},(_,i)=>line(`${id}m${i}`,x-w/2,BASE-(i+1)*litre/w,x-w/2+4,BASE-(i+1)*litre/w,'ink',{w:.8})):[])];};
const word=(id:string,x:number,t:string,fill:'blue'|'ink'='ink'):Shape=>text(id,x,85,t,9,fill);
const fill=(v:number):Picture=>[...pot('a',80,30,12,v,true),word('t',80,v===1?'1 litre':`${v} litres`,'blue')];
const pair=(a:number,b:number,show=false,ca=8,cb=8,wa=20,wb=44):Picture=>[...pot('a',48,wa,ca,a),...pot('b',112,wb,cb,b),word('ta',48,show?`${a} L`:'tall','blue'),word('tb',112,show?`${b} L`:'wide','blue')];
/** Litre jugs, one for each litre. */
const jugs=(n:number,y:number,id='j',x=80,c:'sky'|'pink'='sky'):Picture=>Array.from({length:n},(_,i)=>box(`${id}${i}`,x+(i-(n-1)/2)*13.4,y,11.4,18,c,'1 L',{size:6,d:i*150}));
const lesson:FlowLesson={
 can:'compare how much containers hold, in litres',
 beats:[
  {k:'slide',say:'Pour in water, 1 litre at a time. Make 6.',min:0,max:8,start:1,goal:6,pic:fill,off:v=>`That is ${v} litres. We want 6.`,after:'6 litres. Each mark is 1 litre.',hint:'Watch the water rise.'},
  {k:'slide',say:'Put 6 litres in the wide pot too.',min:0,max:8,start:0,goal:6,pic:v=>[...pot('a',44,20,8,6),...pot('b',112,48,8,v,true),word('ta',44,'6 L','blue'),word('tb',112,`${v} L`,'blue')],off:v=>`The wide pot has ${v} litres. We want 6.`,after:'The same 6 litres, but the water sits lower in the wide pot.',hint:'Count to 6 again.'},
  {k:'choose',story:'Priya says the tall vase holds more than the basin.',say:'The vase has 3 L, the basin 5 L. Which holds more?',pic:pair(3,5,true,3,5,10,60),options:[{t:'The basin',ok:true},{t:'The vase',why:'It is taller, but count the litres.'},{t:'They are the same',why:'3 litres and 5 litres are not the same.'}],then:[...jugs(3,26,'a'),...jugs(5,60,'b'),text('va',24,29,'vase',8),text('vb',24,63,'basin',8)],after:'5 litres is more than 3, even in a short basin.',hint:'Litres, not height.'},
  {k:'type',say:'How many more litres does blue have?',pic:[...jugs(9,26,'a'),...jugs(4,62,'b',80,'pink'),text('t',80,46,'blue: 9 L',9,'blue'),text('u',80,83,'red: 4 L',9,'red')],answer:'5',unit:'L',wrong:{'13':'Find the extra, not the total.','9':'That is all of the blue water.','4':'That is the red water.'},after:'9 take away 4 is 5 litres.',hint:'Match the jugs one to one.'},
  {k:'tap',say:'Which holds more water now? Tap it.',pic:[...pot('a',44,18,8,4),...pot('b',112,48,8,6),word('ta',44,'4 L'),word('tb',112,'6 L')],hit:['aw','bw'],ok:['bw'],wrong:'The water is higher, but read the litres.',after:'6 litres beats 4 litres.',hint:'Read the litres.'},
  {k:'choose',say:'Is a cup of water more or less than 1 litre?',pic:centre([...pot('a',48,30,1,1,false,900),...pot('b',112,17,.25,.25,false,900),word('ta',48,'1 litre'),word('tb',112,'cup')]),options:[{t:'Less',ok:true},{t:'More',why:'Look at the water. The cup holds much less.'},{t:'Exactly 1 litre',why:'A litre fills about 4 cups.'}],after:'A cup holds less than 1 litre.',hint:'Compare the water.'},
  {k:'type',say:'A tank has 7 L. Add 4 L. How much now?',pic:[...jugs(7,30,'a'),...jugs(4,64,'b')],answer:'11',unit:'L',wrong:{'3':'Adding more water makes it bigger.','74':'Add 7 and 4.'},then:[...jugs(11,45)],after:'7 and 4 make 11 litres.',hint:'Count on from 7.'},
  {k:'many',say:'Tap what holds more than 1 litre.',cards:['a bathtub','a spoon','a pail','a cup','a fish tank'],ok:[0,2,4],wrong:{1:'A spoon holds a tiny sip.',3:'A cup holds less than a litre.'},after:'Big containers hold many litres.',hint:'Which are big?'},
 ],
 film:{scenes:[
  {say:'Aisha and Jun each have a bottle of water. Who has more?',pic:pair(0,0,false,6,8,18,48).map(s=>s.id==='ta'?{...s,t:'Aisha'} as Shape:s.id==='tb'?{...s,t:'Jun'} as Shape:s)},
  {say:'Aisha’s is tall and thin. Jun’s is short and wide.',pic:pair(0,0,false,6,8,18,48),then:pair(4,6,false,6,8,18,48)},
  {say:'Aisha’s water is higher. Does that mean she has more?',pic:pair(4,6,false,6,8,18,48),ask:{options:['We cannot tell yet','Yes, hers is higher'],ok:0,no:{1:'A thin bottle makes water stand tall. Count litres.'}}},
  {say:'Pour each into litre jugs and count them.',pic:pair(4,6,false,6,8,18,48),then:[...jugs(4,24,'a'),...jugs(6,62,'b'),text('va',24,27,'Aisha',8),text('vb',19,65,'Jun',8)]},
  {say:'Four litres and six litres. Jun has two litres more.',pic:[...jugs(4,24,'a'),...jugs(6,62,'b'),text('va',24,27,'Aisha',8),text('vb',19,65,'Jun',8)]},
  {say:'Now six litres in a thin pot, and six in a wide one.',pic:pair(6,6,true,6,6,18,48)},
  {say:'Which holds more water?',pic:pair(6,6,true,6,6,18,48),ask:{options:['Both the same','The tall one','The wide one'],ok:0,no:{1:'Both show six litres.',2:'Both show six litres.'}}},
  {say:'The same. Litres tell us, not the shape.',pic:pair(6,6,true,6,6,18,48),then:[...jugs(6,24,'a'),...jugs(6,62,'b')]},
  {say:'Remember. Count litres, not height.',pic:pair(6,6,true,6,6,18,48)},
 ]},
};
export default lesson;
