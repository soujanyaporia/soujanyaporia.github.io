import {box,dot,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Odd and even. The idea: put things in pairs; even has none left over, odd has one alone. A ten is five pairs, so only the ones digit matters.
 * What children miss: judging by the size of the number or by any odd digit inside it (832).
 */
const pairs=(n:number,y=34,size=1):Picture=>{const cols=Math.ceil(n/2),gap=Math.min(22,140/cols),x0=80-(cols-1)*gap/2;
 return Array.from({length:n},(_,i)=>{const c=Math.floor(i/2),alone=n%2===1&&i===n-1;return dot('d'+i,x0+c*gap,y+(i%2)*14,Math.min(6,gap*.4)*size,alone?'red':'blue',undefined,i*20);});};
const shown=(n:number):Picture=>[...pairs(n),text('n',80,70,String(n),18),text('w',80,85,n%2?'one is left over':'all in pairs',9,n%2?'red':'blue')];
/** Ten dots as five pairs, the rest as pairs beside them. */
const big=(n:number,label:string,red=false):Picture=>{const tens=Math.floor(n/10),ones=n%10,w=tens*24+(ones?Math.ceil(ones/2)*11:-8),left=80-w/2+4,out:Picture=[];for(let t=0;t<tens;t++)for(let i=0;i<10;i++)out.push(dot(`t${t}_${i}`,left+t*24+(i%2)*9,12+Math.floor(i/2)*10,4,'blue'));
 for(let i=0;i<ones;i++){const alone=ones%2===1&&i===ones-1;out.push(dot('o'+i,left+tens*24+4+Math.floor(i/2)*11,32+(i%2)*10,4.2,alone?'red':'yellow'));}
 return [...out,text('n',80,76,label,label.length>16?9:14,red?'red':'ink')];};
const one=(t:string):Picture=>[box('n',80,45,80,40,'sky',t,{size:28,line:true})];
const lesson:FlowLesson={
 can:'tell if a number is odd or even by looking at its ones digit',
 beats:[
  {k:'slide',say:'Slide to 6 and watch the pairs.',min:1,max:12,start:3,goal:6,pic:shown,off:v=>v<6?'Add more.':'Too many. Slide back to 6.',after:'6 makes 3 pairs with none left. 6 is even.',hint:'Stop at 6.'},
  {k:'slide',say:'Now make 9. Is anyone alone?',min:1,max:12,start:4,goal:9,pic:shown,off:v=>`That is ${v}. Make 9.`,after:'9 has one left over. 9 is odd.',hint:'Slide to 9.'},
  {k:'tap',say:'Tap the dot that has no partner.',pic:pairs(7,38).map(s=>({...s,fill:'blue'}) as Picture[number]),hit:['d0','d1','d2','d3','d4','d5','d6'],ok:['d6'],wrong:'That dot has a partner right above or below it.',then:shown(7),after:'7 is odd: 3 pairs and 1 alone.',hint:'Look at the end of the row.'},
  {k:'many',say:'Tap every even number.',cards:['2','5','8','11','14'],ok:[0,2,4],wrong:{1:'5 leaves one over.',3:'11 has one left after 5 pairs.'},pic:pairs(12),after:'Even numbers end in 0, 2, 4, 6 or 8.',hint:'Can you split it into pairs?'},
  {k:'choose',say:'Is 24 odd or even?',pic:big(24,'24'),options:[{t:'Even',ok:true},{t:'Odd',why:'Every ten is 5 pairs. Are the 4 ones in pairs?'}],then:big(24,'every ten is in pairs'),after:'Each ten is 5 pairs. Only the 4 ones are left to check.',hint:'Each ten is already in pairs.'},
  {k:'choose',story:'Ravi says 832 is odd, because there is a 3 in it.',say:'What would you tell him?',pic:one('832'),options:[{t:'Look at the ones: 2 is even',ok:true},{t:'He is right',why:'The 3 means 3 tens, and tens always pair up.'},{t:'832 is too big to tell',why:'Only the ones digit matters, however big the number.'}],then:big(32,'3 tens pair up, 2 ones pair up'),after:'Hundreds and tens always pair. Just check the last digit.',hint:'What do the 3 tens make?'},
  {k:'choose',say:'Is 507 odd or even?',pic:one('507'),options:[{t:'Odd',ok:true},{t:'Even',why:'The 0 is tens. Check the ones digit.'}],then:shown(7),after:'507 ends in 7, so one is left over. Odd.',hint:'Look at the last digit.'},
  {k:'many',say:'Tap every odd number.',cards:['340','763','298','155','600'],ok:[1,3],wrong:{0:'340 ends in 0. Even.',2:'298 ends in 8. Even, although it has a 9.',4:'600 ends in 0. Even.'},after:'Odd numbers end in 1, 3, 5, 7 or 9.',hint:'Read only the last digit.'},
  {k:'type',say:'What is the next even number after 156?',pic:one('156'),answer:'158',wrong:{'157':'157 is odd.','160':'That skips one even number.','166':'That adds 10.'},after:'Even numbers go up in 2s: 156, 158.',hint:'Add 2.'},
  {k:'type',story:'13 children line up in pairs to board the MRT.',say:'How many are left without a partner?',pic:shown(13).filter(s=>s.id!=='w'&&s.id!=='n').map(s=>({...s,fill:'blue'}) as Picture[number]),answer:'1',wrong:{'6':'That is the number of pairs.','0':'13 is odd. Pair them up again.','13':'Most of them have a partner.'},then:shown(13),after:'6 pairs and 1 child over.',hint:'13 ends in 3.'},
 ],
 film:{scenes:[
  {say:'Eight socks are on the bed. Can every sock find a partner?',pic:pairs(8).map((s,i)=>({...s,x:30+(i%4)*32,y:30+Math.floor(i/4)*30}))},
  {say:'They pair up, and none is left over. Eight is even.',pic:pairs(8).map((s,i)=>({...s,x:30+(i%4)*32,y:30+Math.floor(i/4)*30})),then:shown(8)},
  {say:'Now one more sock arrives. Will it find a partner?',pic:shown(8),ask:{options:['No, it is alone','Yes, it fits'],ok:0,no:{1:'All the other socks are already paired.'}}},
  {say:'It has no partner. Nine is odd.',pic:shown(8),then:shown(9)},
  {say:'What about a big number, like thirty-five? Look at one ten.',pic:big(10,'one ten is five pairs'),then:big(35,'thirty-five')},
  {say:'Every ten pairs up perfectly. So which part decides?',pic:big(35,'thirty-five'),ask:{options:['The ones','The tens'],ok:0,no:{1:'Tens always pair up, so they never leave one alone.'}}},
  {say:'The ones! Five ones leave one alone, so thirty-five is odd.',pic:big(35,'thirty-five'),then:big(35,'thirty-five is odd',true)},
  {say:'So eight hundred and thirty-two is even, because it ends in two.',pic:one('832'),then:big(32,'ends in 2: even')},
  {say:'Remember: look at the ones digit, and think of pairs.',pic:shown(4),then:shown(5)},
 ]},
};
export default lesson;
