import {box,brace,centre,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {frame,made,zone} from './shared-early';

/** The idea: ten ones make one ten, then we count the tens: 10, 20, 30. What children get wrong: a ten stick (or bag) is counted as 1. */
const num=(n:number|string,x=130,y=54):Picture[number]=>text('n',x,y,String(n),24);
const fill=(n:number):Picture=>[...frame('f',14,21,19,n,'teal'),num(n)];
const tens=(t:number):Picture=>[...made('b',t,0,46,80,5.6),num(t*10,126)];
const labelled=(t:number,o:number):Picture=>[...made('b',t,o,62,68,5.6),text('cs',62,80,Array.from({length:t},(_,i)=>(i+1)*10).join(', '),8,'blue'),num(t*10+o,132,46)];
const three:Picture=[...frame('a',6,28,9,10,'blue'),...frame('b',57,28,9,10,'teal'),...frame('c',108,28,9,4,'orange')];
const shells=(n:number,cols:number,gap:number,x:number,y:number):Picture=>Array.from({length:n},(_,i)=>({id:`s${i}`,k:'dot' as const,x:x+i%cols*gap,y:y+Math.floor(i/cols)*gap,r:4,fill:cols<10?'orange' as const:i<10?'blue' as const:i<20?'teal' as const:'orange' as const,d:i*15}));
const bags=(t:number,extra:number):Picture=>[...Array.from({length:t},(_,i)=>[pic(`g${i}`,'bag',24+i*34,40,30),text(`gt${i}`,24+i*34,44,'10',9,'white')]).flat(),...Array.from({length:extra},(_,i)=>({id:`x${i}`,k:'dot' as const,x:126+i%2*11,y:34+Math.floor(i/2)*12,r:4.6,fill:'purple' as const}))];
const lesson:FlowLesson={
 can:'count a big pile quickly, in tens and then ones',
 beats:[
  {k:'slide',say:'Slide to fill all the squares.',min:0,max:10,start:3,goal:10,pic:fill,off:v=>`That is ${v}. Fill every square.`,after:'10 ones make 1 ten.',hint:'Go on until no square is empty.'},
  {k:'slide',say:'Each stick is 10. Make 40.',min:1,max:10,start:1,goal:4,pic:tens,off:v=>v<4?`That is ${v*10}. More sticks.`:`That is ${v*10}. Too many.`,after:'10, 20, 30, 40. We count in tens.',hint:'Count 10 for each stick.'},
  {k:'slide',say:'Now make one hundred!',min:1,max:10,start:4,goal:10,pic:tens,off:v=>`That is ${v*10}. Keep going!`,after:'10 tens make 100.',hint:'Slide all the way.'},
  {k:'tap',say:'Tap every full ten.',pic:[...three,zone('a',28.5,37,48,22),zone('b',79.5,37,48,22),zone('c',130.5,37,48,22)].map(s=>s.id.length===1?{...s,o:.01}:s),hit:['a','b','c'],ok:['a','b'],wrong:'Is every square full there? Look for empty ones.',then:[...three,text('p',28.5,62,'10',12,'blue'),text('q',79.5,62,'20',12,'teal'),text('r',130.5,62,'24',12,'orange'),text('s',80,80,'2 tens and 4 ones',11)],after:'10, 20, then 21, 22, 23, 24.',hint:'A full ten has no empty square.'},
  {k:'choose',say:'How many cubes?',pic:centre(made('b',3,5,80,70,6)),options:[{t:'35',ok:true},{t:'8',why:'A long stick is not 1. How many cubes are in it?'},{t:'53',why:'Count the long sticks again. They are the tens.'}],then:labelled(3,5),after:'10, 20, 30, then 5 more. 35.',hint:'Sticks first: 10, 20…'},
  {k:'drag',say:'Put 30 cubes in the box.',pic:[zone('z',80,54,110,40),...[0,1,2,3,4].map(i=>box(`t${i}`,24+i*28,16,24,12,'blue','10',{size:8}))],move:['t0','t1','t2','t3','t4'],into:{z:3},wrong:'Count in tens as you drop: 10, 20…',then:[zone('z',80,54,110,40),box('t0',48,54,24,12,'blue','10',{size:8}),box('t1',80,54,24,12,'blue','20',{size:8}),box('t2',112,54,24,12,'blue','30',{size:8})],after:'3 tens make 30.',hint:'Each card is 10.'},
  {k:'choose',story:'Ben has 3 bags of 10 beads and 4 loose beads. He counts, “1, 2, 3, 4, 5, 6, 7.”',say:'How many beads, really?',pic:bags(3,4),options:[{t:'34',ok:true},{t:'7',why:'One bag is not one bead. What is inside a bag?'},{t:'43',why:'Count the bags again. They are the tens.'}],then:[...bags(3,4),text('p',24,70,'10',11,'blue'),text('q',58,70,'20',11,'blue'),text('r',92,70,'30',11,'blue'),text('s',131,76,'34',11,'purple')],after:'Count bags in tens, then the loose ones.',hint:'Each bag has 10.'},
  {k:'type',say:'5 sticks and 2 cubes. How many?',pic:centre(made('b',5,2,80,70,6)),answer:'52',wrong:{'7':'Each stick is 10 cubes, not 1.','25':'The sticks are the tens. There are 5 of them.','50':'Do not forget the little cubes.'},then:labelled(5,2),after:'50, then 51, 52.',hint:'10, 20, 30, 40, 50…'},
  {k:'many',say:'Tap the numbers you say when counting in tens.',cards:['20','25','70','51','90'],ok:[0,2,4],wrong:{1:'25 has 5 loose ones left over.',3:'51 has 1 loose one left over.'},after:'20, 70, 90. All full sticks.',hint:'10, 20, 30… listen to them.'},
  {k:'type',say:'Count on. 60, 70, 80, then?',pic:centre(made('b',8,0,80,70,6)),answer:'90',wrong:{'81':'We are counting in tens, not ones.','100':'One ten at a time. What is after 80?'},then:centre(made('b',9,0,80,70,6)),after:'One more ten makes 90.',hint:'Add one more stick.'},
 ],
 film:{scenes:[
  {say:'Mei found shells on the beach. So many shells! How many?',pic:[...shells(24,8,14,24,26),pic('g','girl',146,64,24)]},
  {say:'She counts one, two, three. Then a wave splashes, and she forgets!',pic:[...shells(24,8,14,24,26),pic('g','girl',146,64,24),text('q',80,80,'1, 2, 3, ... ?',10)]},
  {say:'So Mei has an idea. Put ten shells in every row.',pic:[...shells(24,8,14,24,26),pic('g','girl',146,64,24)],then:[...shells(24,10,11,18,28),pic('g','girl',146,66,24)]},
  {say:'One full row is ten. Two full rows are twenty.',pic:[...shells(24,10,11,18,28),pic('g','girl',146,66,24)],then:[...shells(24,10,11,18,28),text('a',140,31,'10',10,'blue'),text('b',140,42,'20',10,'teal'),pic('g','girl',146,66,24)]},
  {say:'There are four more shells. How many is that altogether?',pic:[...shells(24,10,11,18,28),text('a',140,31,'10',10,'blue'),text('b',140,42,'20',10,'teal'),brace('br',14,54,60,'4 more')],ask:{options:['24','6','42'],ok:0,no:{1:'You counted each row as one. How many shells are in a row?',2:'Count the full rows. There are only two tens.'}}},
  {say:'Twenty, then twenty-one, twenty-two, twenty-three, twenty-four!',pic:[...shells(24,10,11,18,28),text('a',140,31,'10',10,'blue'),text('b',140,42,'20',10,'teal'),brace('br',14,54,60,'4 more')],then:[...shells(24,10,11,18,28),text('n',80,76,'24',18,'orange')]},
  {say:'A ten can be one long stick. Ten sticks together make one hundred.',pic:tens(2),then:tens(10)},
  {say:'Here are seven sticks. Do we have seven cubes?',pic:centre(made('b',7,0,80,70,6)),ask:{options:['No, 70','Yes, 7'],ok:0,no:{1:'Look closely at one stick. It is made of ten little cubes.'}}},
  {say:'Seventy! Count in tens, then count the ones. So quick!',pic:centre(made('b',7,0,80,70,6)),then:labelled(7,0)},
 ]},
};
export default lesson;
