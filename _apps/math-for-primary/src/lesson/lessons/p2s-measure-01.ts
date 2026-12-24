import {box,brace,dot,line,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Measure in metres. The idea: a metre is a big step; line up metre sticks to measure long things, and the extra sticks show how much longer.
 * What children get wrong: adding the two lengths when asked how much longer, and picking centimetres for long things.
 */
const U=11,X=14,at=(v:number)=>X+v*U;
/** n metre sticks laid end to end. */
const sticks=(id:string,n:number,y:number,a:'brown'|'yellow'='yellow',b:'orange'|'brown'='orange'):Picture=>Array.from({length:n},(_,i)=>box(`${id}${i}`,at(i+.5),y,U,7,i%2?b:a,undefined,{flat:true,line:true,r:.5,d:i*80}));
const scale=(y:number,n=12):Picture=>[line('ax',at(0),y,at(n),y,'ink',{w:.8}),...Array.from({length:n+1},(_,i)=>line(`m${i}`,at(i),y-2,at(i),y+2,'ink',{w:.6})),...Array.from({length:n+1},(_,i)=>text(`n${i}`,at(i),y+9,String(i),6.5))];
/** A bus drawn to scale: 12 metres long, from 0 to 12 on the line below. */
const coach:Picture=[box('bus',at(6),22,12*U,26,'red',undefined,{r:4,flat:true}),...Array.from({length:8},(_,i)=>box(`win${i}`,at(1+i*1.3),19,U,9,'sky',undefined,{r:1,flat:true})),box('door',at(11.3),24,U*.9,18,'sky',undefined,{r:1,flat:true}),dot('wa',at(2.3),36,5.5,'ink'),dot('wb',at(9.3),36,5.5,'ink')];
const bus=(n:number):Picture=>[...coach,...sticks('s',n,48),...scale(60),text('t',80,82,`${n} m`,12,'blue')];
const ropes=(a:number,b:number,more:Picture=[],ta='red rope',tb='blue rope'):Picture=>[text('la',X,13,ta,7,'red',{at:'start'}),box('a',at(a/2),22,a*U,8,'red',undefined,{flat:true}),text('lb',X,38,tb,7,'blue',{at:'start'}),box('b',at(b/2),47,b*U,8,'blue',undefined,{flat:true}),...scale(60),...more];
const gap=(a:number,b:number,y=72):Picture=>{const s=Math.min(a,b),l=Math.max(a,b);return [line('cut',at(s),15,at(s),66,'ink',{dash:true,w:.8}),brace('br',at(s),at(l),y,`${l-s} m more`)];};
const thing=(p:Pic,label:string):Picture=>[pic('p',p,80,38,52),text('l',80,82,label,10)];
const lesson:FlowLesson={
 can:'measure long things in metres and say how much longer',
 beats:[
  {k:'slide',say:'Lay metre sticks beside the bus. It is 12 m.',min:1,max:12,start:2,goal:12,pic:bus,off:v=>`That is ${v} m. Keep laying sticks.`,after:'12 metre sticks. The bus is 12 metres long.',hint:'Go all the way to 12.'},
  {k:'slide',say:'Make the blue rope as long as the red one.',min:1,max:12,start:2,goal:9,pic:v=>ropes(9,v),off:v=>v<9?'Blue is still shorter.':'Blue is too long now.',after:'Both ropes are 9 m.',hint:'Stop at the same place as red.'},
  {k:'choose',story:'Sam has ropes of 6 m and 10 m. He says one is 16 m longer.',say:'How much longer is it really?',pic:ropes(10,6),options:[{t:'4 m',ok:true},{t:'16 m',why:'That joins them. We want the extra bit only.'},{t:'10 m',why:'10 m is the whole long rope.'}],then:ropes(10,6,gap(10,6)),after:'10 take away 6 is 4 metres.',hint:'Where does the short rope stop?'},
  {k:'type',say:'How much longer is the red rope?',pic:ropes(11,5),answer:'6',unit:'m',wrong:{'16':'Find only the extra part.','11':'That is the whole red rope.','5':'That is the blue rope.'},then:ropes(11,5,gap(11,5)),after:'11 take away 5 is 6 m.',hint:'Count from the end of blue to the end of red.'},
  {k:'choose',say:'Which is about 1 metre?',pic:[...sticks('s',1,45).map(s=>({...s,x:80,...(s.k==='box'?{w:80,h:12}:{})})),brace('br',40,120,56,'1 metre')],options:[{t:'A big step',ok:true},{t:'A fingernail',why:'A fingernail is about 1 cm.'},{t:'A school bus',why:'A bus is about 12 m long.'}],after:'One big step is about 1 metre.',hint:'Think of your body.'},
  {k:'many',say:'Tap what we measure in metres.',cards:['classroom','pencil','road','fingernail','swimming pool'],ok:[0,2,4],wrong:{1:'A pencil is short. Use centimetres.',3:'A fingernail is tiny. Use centimetres.'},after:'Long things use metres.',hint:'Which are longer than you?'},
  {k:'type',say:'The hall is 12 m. The room is 8 m. How much longer?',pic:ropes(12,8,[],'hall','room'),answer:'4',unit:'m',wrong:{'20':'Find the difference, not the total.','12':'That is all of the hall.'},then:ropes(12,8,gap(12,8),'hall','room'),after:'12 take away 8 is 4 m.',hint:'Take away the shorter one.'},
  {k:'slide',say:'A boat is 3 m longer than 7 m. Make it.',min:1,max:12,start:4,goal:10,pic:v=>ropes(7,v,[],'7 m','boat'),off:v=>v<10?'It needs to stick out 3 m past 7.':'Too long. It is only 3 m more.',after:'7 and 3 more make 10 m.',then:ropes(7,10,gap(7,10),'7 m','boat'),hint:'Start at 7 and add 3.'},
 ],
 film:{scenes:[
  {say:'How long is a bus? Too long for a little ruler!',pic:[...coach,...scale(60)]},
  {say:'So we use a metre stick. It is about as long as a big step.',pic:bus(1),then:bus(4)},
  {say:'Lay them end to end, with no gaps.',pic:bus(4),then:bus(9)},
  {say:'How many metre sticks long is the bus?',pic:bus(12).filter(s=>s.id!=='t'),ask:{options:['12','11','13'],ok:0,no:{1:'Count the last stick too.',2:'Look at where the sticks end.'}}},
  {say:'Twelve. The bus is twelve metres long.',pic:bus(12)},
  {say:'A van is five metres. How much longer is the bus?',pic:ropes(12,5,[],'bus','van'),ask:{options:['7 metres','17 metres'],ok:0,no:{1:'That is both joined end to end.'}}},
  {say:'Line them up. The extra part is seven metres.',pic:ropes(12,5,[],'bus','van'),then:ropes(12,5,gap(12,5),'bus','van')},
  {say:'Remember. Long things are measured in metres.',pic:thing('house','metres'),then:thing('bus','metres')},
 ]},
};
export default lesson;
