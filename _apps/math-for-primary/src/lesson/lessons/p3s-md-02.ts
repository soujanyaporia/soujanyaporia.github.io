import {box,centre,dot,hop,numberLine,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * What is left over? The idea: keep making groups while you can; what is left is smaller than one group.
 * What children get wrong: stopping too early (a remainder as big as the group), and forgetting that leftovers may need one more.
 */
/** `n` buns packed `size` to a box. Full boxes on top; the left over wait below in orange. */
const packed=(n:number,size:number,o:{words?:boolean;full?:number}={}):Picture=>{const full=o.full??Math.floor(n/size),left=n-full*size,per=full>5?5:Math.max(1,full),rows=Math.ceil(full/per),bw=28,bh=size>4?18:17,out:Picture=[];
 for(let b=0;b<full;b++){const x=80+(b%per-(per-1)/2)*(bw+3),y=12+Math.floor(b/per)*(bh+3);out.push(box('plate'+b,x,y,bw,bh,'pale',undefined,{flat:true,line:true,r:4}));
  for(let k=0;k<size;k++){const c=size===4?2:size===8?4:3,rr=Math.ceil(size/c),g=c===4?6.6:7.4;out.push(dot('c'+(b*size+k),x+(k%c-(c-1)/2)*g,y+(Math.floor(k/c)-(rr-1)/2)*g,c===4?2.8:3.2,'blue'));}}
 const y=12+rows*(bh+3)+2;
 if(left)out.push(box('left',80,y,Math.max(30,left*8+8),14,'white',undefined,{flat:true,line:true,r:4}));
 for(let k=0;k<left;k++)out.push(dot('c'+(full*size+k),80+(k-(left-1)/2)*8,y,3.2,'orange'));
 if(o.words??true)out.push(text('w',80,y+(left?17:8),`${full} full, ${left} left over`,9));
 return centre(out);};
const buns:Picture=[...Array.from({length:11},(_,i)=>dot('b'+i,15+i*13,16,5,'orange')),box('p0',44,62,52,34,'pale','',{flat:true,line:true}),box('p1',116,62,52,34,'pale','',{flat:true,line:true})];
const boxed:Picture=[box('p0',34,44,52,34,'pale','',{flat:true,line:true}),box('p1',94,44,52,34,'pale','',{flat:true,line:true}),...Array.from({length:8},(_,i)=>dot('b'+i,34+Math.floor(i/4)*60+(i%2?8:-8),44+(i%4<2?-8:8),5,'orange')),...[0,1,2].map(i=>dot('b'+(8+i),132+i*9,44,4,'orange')),text('w',80,76,'11 ÷ 4 = 2 remainder 3',10)];
const loose=(n:number,size:number):Picture=>[...Array.from({length:n},(_,i)=>dot('c'+i,80+(i%8-3.5)*11,20+Math.floor(i/8)*11,4,'blue')),text('w',80,72,`Boxes hold ${size}`,10)];
/** Jumps of `size` along a line up to n, then what is left. */
const jumps=(n:number,size:number,top:number,done:boolean):Picture=>{const x=(v:number)=>8+144*v/top,q=Math.floor(n/size),out:Picture=[...numberLine('n',8,152,56,0,top,1,{every:size,size:7}),dot('end',x(n),56,2.6,'orange'),text('nn',x(n),48,String(n),8,'orange'),text('e',80,20,`${n} ÷ ${size}`,13)];
 if(done){for(let i=0;i<q;i++)out.push(...hop('h'+i,x(i*size),x((i+1)*size),53,'',9,'blue'));out.push(text('r',80,82,`${q} jumps of ${size}, then ${n-q*size} more`,9,'orange'));}return out;};
/** Boats of 4. `n` boats drawn, filled in turn with 23 pupils. */
const boats=(n:number):Picture=>[text('h',80,14,'23 pupils, 4 to a boat',10),...Array.from({length:n},(_,b)=>{const x=80+(b%3-1)*46,y=42+Math.floor(b/3)*30;return [{id:'boat'+b,k:'poly' as const,x,y,pts:[[-20,0],[20,0],[14,10],[-14,10]] as [number,number][],fill:'brown' as const},...Array.from({length:Math.min(4,23-b*4)},(_,k)=>dot('p'+(b*4+k),x+(k-1.5)*8,y-4,3.4,b===5?'orange' as const:'blue' as const))];}).flat()];
const lesson:FlowLesson={
 can:'find the remainder, and check that it is smaller than the group',
 beats:[
  {k:'slide',say:'Boxes hold 4 buns. Slide until 4 boxes are full.',min:9,max:19,start:9,goal:16,pic:v=>packed(v,4),off:v=>v<16?'Not 4 full boxes yet. Watch the orange buns.':'You passed it. Go back to just filled.',after:'Left over goes 1, 2, 3. A fourth one fills a box.',hint:'Keep adding buns.'},
  {k:'slide',say:'Boxes of 5. Slide to leave the most buns over.',min:10,max:17,start:10,goal:14,pic:v=>packed(v,5),off:v=>`${v%5} left over. Can you leave more?`,after:'With boxes of 5, at most 4 can be left over.',hint:'One more bun would fill another box.'},
  {k:'drag',say:'Put 4 buns in each box. Leave the rest.',pic:buns,move:Array.from({length:11},(_,i)=>'b'+i),into:{p0:4,p1:4},wrong:'Each box needs exactly 4.',then:boxed,after:'The 3 that cannot fill a box are called the remainder.',hint:'4 in the first box, 4 in the second.'},
  {k:'tap',say:'14 buns in boxes of 4. Tap the remainder.',pic:packed(14,4,{words:false}),hit:['plate0','plate1','plate2','left'],ok:['left'],wrong:{plate0:'That box is full. What did not fit?',plate1:'That box is full. What did not fit?',plate2:'That box is full. What did not fit?'},then:packed(14,4),after:'14 ÷ 4 = 3 remainder 2.',hint:'Look for the buns with no box.'},
  {k:'choose',story:'Mei says 38 ÷ 4 is 8 remainder 6.',say:'What went wrong?',pic:packed(38,4,{full:8,words:false}),options:[{t:'6 left is enough for one more group',ok:true},{t:'8 fours are not 32',why:'8 fours are 32. Look at the orange buns.'},{t:'There can never be a remainder',why:'Some numbers do not share exactly. Look at the orange buns.'}],then:packed(38,4),after:'One more group of 4 fits: 9 remainder 2.',hint:'Count the orange buns.'},
  {k:'type',say:'23 buns, boxes of 5. How many are left over?',pic:loose(23,5),answer:'3',wrong:{'4':'4 is how many boxes are full. What is left?','8':'8 is more than 5, so one more box fills.','2':'5 boxes would need 25 buns. There are only 23.'},then:packed(23,5),after:'4 boxes take 20 buns, and 3 are left.',hint:'Count up in fives, but do not pass 23.'},
  {k:'many',say:'Dividing by 6. Tap every remainder you could get.',cards:['0','3','5','6','8'],ok:[0,1,2],wrong:{3:'6 left over makes one more group of 6.',4:'8 is bigger than 6, so another group fits.'},after:'A remainder is always smaller than the number you divide by.',hint:'Could another group be made?'},
  {k:'type',say:'What is the remainder in 47 ÷ 6?',pic:jumps(47,6,48,false),answer:'5',wrong:{'7':'7 is the number of full groups. What is left?','11':'11 is enough for one more 6.','1':'8 sixes are 48. That is past 47.'},then:jumps(47,6,48,true),after:'7 sixes are 42, and 5 more make 47.',hint:'Find the last six before 47.'},
  {k:'choose',say:'23 pupils, 4 to a boat. How many boats?',pic:boats(0).concat(Array.from({length:23},(_,i)=>dot('p'+i,80+(i%8-3.5)*11,36+Math.floor(i/8)*14,4,'blue'))),options:[{t:'6',ok:true},{t:'5',why:'5 boats take 20. Where do the other 3 go?'},{t:'3',why:'3 is how many are left after the full boats.'}],then:boats(6),after:'5 full boats, and 3 pupils still need a boat: 6.',hint:'Nobody is left behind.'},
  {k:'type',story:'Uncle packs 50 curry puffs into boxes of 8.',say:'How many boxes can he fill?',pic:[box('t',80,45,120,40,'yellow','50 puffs, 8 in each box',{size:10})],answer:'6',wrong:{'7':'The 7th box would not be full.','2':'2 is the number of puffs left over.','8':'8 full boxes need 64 puffs.'},then:packed(50,8),after:'6 boxes are full, with 2 puffs over.',hint:'Count in eights, up to 50.'},
  {k:'choose',say:'29 ÷ 6 = 4 remainder 5. How can you check?',pic:packed(29,6,{words:false}),options:[{t:'4 × 6, then add 5',ok:true},{t:'4 × 5, then add 6',why:'There are 4 boxes of 6, not of 5.'},{t:'29 and 5 more',why:'The 5 are already among the 29.'}],then:[...packed(29,6,{words:false}),text('w',80,80,'4 × 6 + 5 = 29',12)],after:'24 + 5 = 29. The boxes and the left over make the start.',hint:'Put all the buns back together.'},
 ],
 film:{scenes:[
  {say:'Aunty has nineteen buns. Each box holds six. Can she pack them all?',pic:loose(19,6)},
  {say:'Fill one box, then another, then another.',pic:loose(19,6),then:packed(19,6,{words:false})},
  {say:'Three boxes are full, and one bun is left over. That is the remainder.',pic:packed(19,6,{words:false}),then:packed(19,6)},
  {say:'She bakes more buns, one at a time.',pic:packed(19,6),then:packed(23,6)},
  {say:'Five are left over now. What happens with one more?',pic:packed(23,6),ask:{options:['A new box is full','Six are left over'],ok:0,no:{1:'Six buns are exactly what one box holds.'}}},
  {say:'A new box fills up. Nothing is left over.',pic:packed(23,6),then:packed(24,6)},
  {say:'So can the left over ever be six or more?',pic:packed(23,6),ask:{options:['No, never','Yes, sometimes'],ok:0,no:{1:'With six left over, you could still fill a box.'}}},
  {say:'Never. The remainder is always smaller than the group.',pic:packed(23,6),then:[...packed(23,6),text('k',140,82,'5 < 6',11,'orange')]},
  {say:'Remember: keep making groups while you can.',pic:loose(19,6),then:packed(19,6)},
 ]},
};
export default lesson;
