import {box,line,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {say,zone} from './shared-early';

/** The idea: taking away leaves a part; the answer is what stays. What children get wrong: 12 − 3 = 10, counting 12 as the first one taken. */
/** n things, the last g of them have flown or are crossed out. */
const flock=(n:number,g:number,o:{name?:Pic;cross?:boolean;left?:boolean}={}):Picture=>{const name=o.name??'balloon';return Array.from({length:n},(_,i)=>{const gone=i>=n-g,x=19+i%6*24.4,y=34+Math.floor(i/6)*27;return gone&&o.cross?[pic(`b${i}`,name,x,y,19),line(`x${i}`,x-9,y-9,x+9,y+9,'ink',{w:2}),line(`y${i}`,x-9,y+9,x+9,y-9,'ink',{w:2})]:[{...pic(`b${i}`,name,x,gone?y-14:y,19),o:gone?.18:1}];}).flat();};
const fly=(n:number,g:number):Picture=>[...flock(n,g),...say('s',[n,'−',g,'=',n-g],82,12)];
const lesson:FlowLesson={
 can:'take some away and say how many are left',
 beats:[
  {k:'slide',say:'Let balloons fly away until 5 are left.',min:0,max:9,start:0,goal:4,pic:v=>fly(9,v),off:v=>`${9-v} are left. We want 5.`,after:'4 flew away and 5 stayed: 9 − 4 = 5.',hint:'Watch the last number.'},
  {k:'drag',say:'Feed Ben 3 cookies.',pic:[zone('z',132,45,44,76),pic('boy','boy',132,30,30),...Array.from({length:8},(_,i)=>pic(`p${i}`,'cookie',18+i%4*24,30+Math.floor(i/4)*26,19))],move:Array.from({length:8},(_,i)=>`p${i}`),into:{z:3},wrong:'Ben wants exactly 3 cookies.',then:[zone('z',132,45,44,76),pic('boy','boy',132,30,30),...Array.from({length:8},(_,i)=>pic(`p${i}`,'cookie',i<5?18+i%4*24:118+(i-5)*14,i<5?22+Math.floor(i/4)*26:62,i<5?19:12)),...say('s',[8,'−',3,'=',5],80,12,55)],after:'8 take away 3. The 5 left is the answer.',hint:'Drag 3 cookies, one by one.'},
  {k:'choose',say:'7 fish. 2 swim away. How many stay?',pic:flock(7,2,{name:'fish',cross:true}),options:[{t:'5',ok:true},{t:'2',why:'2 swam away. Count the ones that stayed.'},{t:'9',why:'Fish left, so there are fewer, not more.'}],then:[...flock(7,2,{name:'fish',cross:true}),...say('s',[7,'−',2,'=',5],82,12)],after:'7 − 2 = 5. Only the ones that stay.',hint:'Count the fish without a cross.'},
  {k:'choose',story:'Priya has 12 sweets and gives 3 away. She counts back, “12, 11, 10.” She says 10.',say:'What happened?',pic:flock(12,3,{name:'gift',cross:true}),options:[{t:'She counted 12 as one taken',ok:true},{t:'10 is right',why:'Count the ones without a cross. Are there 10?'},{t:'She should add',why:'She gave sweets away, so she has fewer.'}],then:[...flock(12,3,{name:'gift',cross:true}),...say('s',[12,'−',3,'=',9],82,12)],after:'Take one: 11. Take two: 10. Take three: 9.',hint:'The first one taken lands on 11.'},
  {k:'slide',say:'Start at 11. Jump back 4 times.',min:0,max:7,start:0,goal:4,pic:v=>[...Array.from({length:12},(_,i)=>text(`n${i}`,14+i*12,62,String(i),8)),line('l',8,52,152,52,'ink',{w:1}),box('s',146-v*12,40,12,13,'blue',String(11-v),{size:8})],off:v=>`That is ${v} jumps. We need 4.`,after:'10, 9, 8, 7. So 11 − 4 = 7.',hint:'The first jump goes to 10.'},
  {k:'type',say:'12 − 5 = ?',pic:flock(12,0,{name:'ball'}),answer:'7',wrong:{'8':'Do not count 12 as one taken. Step to 11 first.','17':'Taking away makes fewer, not more.','5':'5 are taken. How many stay?'},then:[...flock(12,5,{name:'ball',cross:true}),...say('s',[12,'−',5,'=',7],82,12)],after:'12 take away 5 leaves 7.',hint:'Cross out 5 balls and count the rest.'},
  {k:'drag',say:'10 birds. Drag 4 into the tree.',pic:[zone('t',132,45,40,76),pic('tr','tree',132,60,36),...Array.from({length:10},(_,i)=>pic(`p${i}`,'bird',14+i%5*19,28+Math.floor(i/5)*34,17))],move:Array.from({length:10},(_,i)=>`p${i}`),into:{t:4},wrong:'Exactly 4 birds fly to the tree.',then:[pic('tr','tree',132,60,36),...Array.from({length:10},(_,i)=>pic(`p${i}`,'bird',i<6?14+i%5*19:122+(i%2)*19,i<6?28+Math.floor(i/5)*34:28+Math.floor((i-6)/2)*13,i<6?17:12)),...say('s',[10,'−',4,'=',6],82,11,55)],after:'4 flew, 6 stayed. 10 − 4 = 6.',hint:'Drag 4 birds, one by one.'},
  {k:'type',story:'There are 17 kites up. 5 come down.',say:'How many are still up?',pic:say('s',[17,'−',5,'=','?'],50,18),answer:'12',wrong:{'22':'Kites came down, so there are fewer.','13':'Count back 5: 16, 15, 14, 13, then?','5':'5 came down. How many stayed up?'},after:'17 − 5 = 12.',hint:'Count back 5 from 17.'},
  {k:'many',say:'Tap every one that leaves 3.',cards:['7 − 4','8 − 3','9 − 6','5 − 3'],ok:[0,2],wrong:{1:'8 take away 3 leaves 5.',3:'5 take away 3 leaves 2.'},after:'7 − 4 and 9 − 6 both leave 3.',hint:'Count back on your fingers.'},
 ],
 film:{scenes:[
  {say:'Mei has nine red balloons at East Coast Park. It is so windy!',pic:[...flock(9,0),pic('g','girl',146,70,24)]},
  {say:'Whoosh! Three balloons fly away.',pic:[...flock(9,0),pic('g','girl',146,70,24)],then:[...flock(9,3),pic('g','girl',146,70,24)]},
  {say:'She had nine. Three flew away. How many is Mei holding now?',pic:[...flock(9,3),pic('g','girl',146,70,24)],ask:{options:['6','3','12'],ok:0,no:{1:'Three is how many flew away. Count the ones that stayed.',2:'Balloons flew away, so she has fewer.'}}},
  {say:'Six! Nine take away three leaves six.',pic:flock(9,3),then:fly(9,3)},
  {say:'Mei has six now. Whoosh! Two more fly away.',pic:flock(9,3),then:flock(9,5)},
  {say:'Six take away two. Is it five, or four?',pic:say('s',[6,'−',2],48,22),ask:{options:['4','5'],ok:0,no:{1:'Do not count six as one taken. Step to five, then four.'}}},
  {say:'Four! Step back once to five, step again to four.',pic:say('s',[6,'−',2],48,22),then:say('s',[6,'−',2,'=',4],48,22)},
  {say:'Take away, then count what stays. That is the answer.',pic:fly(9,5)},
 ]},
};
export default lesson;
