import {box,line,pic,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {maths,whole} from './shared-fractionsb';

/**
 * Write a division as a fraction. The idea: give out whole cakes first, cut only what is left, and the
 * amount ÷ the number of shares IS the fraction (top-heavy when there is more than one each).
 * What children get wrong: 4 ÷ 9 written as 9/4, or forgetting the whole cake in 7 ÷ 4.
 */
const INKS:Paint[]=['orange','sky','lime','pink'];
const NAMES=['Mei','Ravi','Siti','Ben'];
const CX=[24,61,98,135];
const kids:Picture=CX.map((x,i)=>pic(`k${i}`,i%2?'boy':'girl',x,74,17));
const sq=(id:string,x:number,y:number,s:number,fill:Paint)=>box(id,x,y,s,s,fill,undefined,{flat:true,line:true,r:1.5});
/** 7 cakes in a row; the first v have been handed to the children in turn. */
const hand=(v:number):Picture=>[...kids,...Array.from({length:7},(_,i)=>i<v?sq(`c${i}`,CX[i%4],54-Math.floor(i/4)*19,17,INKS[i%4]):sq(`c${i}`,20+20*i,15,17,'yellow'))];
/** The 3 cakes left, each cut into v strips dealt to the children. */
const cuts=(v:number):Picture=>[...[36,80,124].flatMap((x,i)=>Array.from({length:v},(_,j)=>box(`s${i}_${j}`,x,11+36/v*(j+.5),36,36/v,INKS[(i*v+j)%4],undefined,{flat:true,line:true,r:.6}))),
 ...NAMES.map((n,k)=>box(`t${k}`,23+38*k,70,34,17,INKS[k],`${n}: ${Array.from({length:3*v},(_,g)=>g).filter(g=>g%4===k).length}`,{size:8,flat:true,line:true}))];
/** Each child has 1 whole cake and 3 quarter strips. */
const shared=(sum=true):Picture=>[...CX.flatMap((x,k)=>[sq(`c${k}`,x,sum?20:28,24,INKS[k]),...[0,1,2].map(j=>box(`s${j}_${k}`,x,(sum?36:46)+j*7,24,6,INKS[k],undefined,{flat:true,line:true,r:.6}))]),...(sum?maths('m',80,75,'7 ÷ 4 = 7/4 = 1_3/4',11):CX.map((x,i)=>pic(`k${i}`,i%2?'boy':'girl',x,75,18)))];
/** n wholes, each cut into k, the thirds (or whatever) coloured in turn. */
const bars=(n:number,k:number,y=30,w=26):Picture=>Array.from({length:n},(_,i)=>whole(`b${i}`,80-(n*(w+4)-4)/2+i*(w+4),y,w,20,k,j=>([...INKS,'teal'] as Paint[])[(i*k+j)%k])).flat();
// The film: 5 cakes, 3 children.
const FX=[34,80,126];
const trio:Picture=FX.map((x,i)=>pic(`k${i}`,i===1?'boy':'girl',x,77,21));
const five:Picture=[0,1,2,3,4].map(i=>sq(`f${i}`,28+26*i,24,22,'yellow'));
const given:Picture=[...trio,...FX.map((x,i)=>sq(`f${i}`,x,53,22,INKS[i])),sq('f3',67,18,22,'yellow'),sq('f4',93,18,22,'yellow')];
const thirds=(x:number,y:number,id:string):Picture=>[0,1,2].map(j=>box(`${id}_${j}`,x,y-11+22/3*(j+.5),22,22/3,INKS[j],undefined,{flat:true,line:true,r:.6}));
const chopped:Picture=[...trio,...FX.map((x,i)=>sq(`f${i}`,x,53,22,INKS[i])),...thirds(67,18,'h0'),...thirds(93,18,'h1')];
const dealtOut:Picture=[...trio,...FX.flatMap((x,i)=>[sq(`f${i}`,x,53,22,INKS[i]),box(`h0_${i}`,x,34,22,7,INKS[i],undefined,{flat:true,line:true,r:.6}),box(`h1_${i}`,x,25,22,7,INKS[i],undefined,{flat:true,line:true,r:.6})])];
const lesson:FlowLesson={
 can:'write any division as a fraction or a mixed number',
 beats:[
  {k:'slide',say:'7 cakes, 4 children. Slide to hand out whole cakes fairly.',min:0,max:7,start:0,goal:4,pic:hand,off:v=>v<4?'There are still enough cakes for another full round.':'Now someone has more than the others. Take some back.',after:'One whole cake each, and 3 cakes are left over.',hint:'Stop when there are not enough left for all 4.'},
  {k:'slide',say:'Now slide to cut the 3 cakes left, so it is fair.',min:1,max:6,start:1,goal:4,pic:cuts,off:()=>'The name cards show different numbers. Try another cut.',then:shared(false),after:'Cut in quarters, each child gets 3 more quarters.',hint:'There are 4 children.'},
  {k:'type',say:'Altogether, how many quarters of cake does each child get?',pic:shared(false),answer:'7',wrong:{'3':'Those are the small pieces. The whole cake is made of quarters too.','4':'That is one whole cake. There are 3 more pieces.','1':'Count in quarters: the whole cake is more than one quarter.'},then:shared(),after:'7 quarters. So 7 ÷ 4 = 7/4, which is 1 3/4.',hint:'How many quarters make the whole cake?'},
  {k:'choose',story:'Jun writes 4 ÷ 9 = 9/4.',say:'What went wrong?',pic:[...[0,1,2,3].map(i=>sq(`c${i}`,26+36*i,26,28,'yellow')),...Array.from({length:9},(_,i)=>pic(`k${i}`,i%2?'boy':'girl',12+17*i,70,15))],options:[{t:'He swapped the two numbers',ok:true},{t:'He should write 2 1/4',why:'2 1/4 is more than 2 cakes each. There are only 4 cakes for 9 children.'},{t:'Nothing went wrong',why:'Can 9 children get more than 2 cakes each from only 4 cakes?'}],then:maths('m',80,45,'4 ÷ 9 = 4/9',18,{4:'orange'}),after:'4 cakes are shared, so 4 goes on top. Each gets less than one.',hint:'Is there more than one cake for each child?'},
  {k:'choose',say:'Which is the same as 11 ÷ 3?',pic:maths('q',80,45,'11 ÷ 3 = ?',20),options:[{t:'3 2/3',ok:true},{t:'3/11',why:'11 is being shared, so 11 goes on top, not underneath.'},{t:'3 1/3',why:'3 wholes use 9 of the 11. How many are left to cut into thirds?'},{t:'2 3/11',why:'We share into 3, so the pieces are thirds.'}],then:[...bars(4,3,30,30),...maths('m',80,70,'11 ÷ 3 = 11/3 = 3_2/3',11)].map(s=>s.id==='b3_2'?{...s,fill:'white' as Paint}:s),after:'11 thirds make 3 wholes and 2 more thirds.',hint:'How many wholes can each of the 3 take?'},
  {k:'drag',say:'Sort them: does each one get less than 1, or more?',pic:[box('lo',42,30,70,52,'pale','',{flat:true,line:true}),box('hi',118,30,70,52,'pale','',{flat:true,line:true}),text('l',42,12,'less than 1',9),text('h',118,12,'more than 1',9),...['3 ÷ 8','9 ÷ 4','5 ÷ 6','7 ÷ 2'].map((t,i)=>box(`p${i}`,23+38*i,74,32,17,'yellow',t,{size:9}))],move:['p0','p1','p2','p3'],into:{lo:['p0','p2'],hi:['p1','p3']},wrong:'Look at what is shared and how many share it. Is there a whole one each?',after:'More things than people means more than 1 each, a top-heavy fraction.',hint:'3 things for 8 people: a whole one each?'},
  {k:'type',say:'Write 13 ÷ 5 as one fraction.',pic:maths('q',80,45,'13 ÷ 5 = ?',20),answer:'13/5',wrong:{'5/13':'That is 5 shared by 13. Which number is being shared here?','3/5':'Those are just the pieces left over. Put all 13 fifths together.','2':'That is only the wholes. There is some left to share too.','8':'Sharing is not taking away. 13 is shared among 5.'},then:[...bars(3,5,30,40),...maths('m',80,70,'13 ÷ 5 = 13/5 = 2_3/5',11)].map(s=>s.id==='b2_3'||s.id==='b2_4'?{...s,fill:'white' as Paint}:s),after:'13 ÷ 5 = 13/5. That is 2 wholes and 3/5.',hint:'The amount goes on top.'},
  {k:'many',say:'Tap every one that equals 2 1/2.',cards:['5 ÷ 2','2 ÷ 5','10 ÷ 4','7 ÷ 2','15 ÷ 6'],ok:[0,2,4],wrong:{1:'Only 2 things for 5 people. That is less than 1 each.',3:'7 ÷ 2 gives 3 and a half each.'},after:'5/2, 10/4 and 15/6 are all 2 1/2.',hint:'2 1/2 each means two and a half times as many things as people.'},
  {k:'type',story:'At the void deck, a 9 m rope is cut into 4 equal skipping ropes.',say:'How many metres is each one? Key in one fraction.',pic:[box('r',80,45,144,9,'brown',undefined,{flat:true}),text('t',80,30,'9 m',11),...[1,2,3].map(i=>line(`n${i}`,8+36*i,36,8+36*i,54,'ink',{dash:true}))],answer:'9/4',wrong:{'4/9':'That is less than a metre. 9 m is cut into only 4.','5':'Cutting into equal parts is division, not taking away.','2':'2 m each uses only 8 m. Where does the last metre go?'},after:'9 ÷ 4 = 9/4, so each rope is 2 1/4 m.',hint:'The length being cut goes on top.'},
 ],
 film:{scenes:[
  {say:'Five cakes for three children. Can they share every crumb fairly?',pic:[...five,...trio]},
  {say:'First, give out whole cakes. One each. Two cakes are left.',pic:[...five,...trio],then:given},
  {say:'What should we do with the two cakes that are left?',pic:given,ask:{options:['Cut each into three','Cut each into two','Leave them'],ok:0,no:{1:'Two cakes cut in two makes four pieces. Can three children share four fairly?',2:'They want to share every crumb. Try cutting.'}}},
  {say:'Cut each one into three equal pieces.',pic:given,then:chopped},
  {say:'Now each child takes one third from each cake.',pic:chopped,then:dealtOut},
  {say:'Each has one and two thirds. That is five thirds. Five divided by three is five thirds.',pic:dealtOut,then:[...dealtOut.filter(s=>s.k!=='pic'),...maths('m',80,77,'5 ÷ 3 = 5/3 = 1_2/3',11)]},
  {say:'So without drawing, what is five divided by eight?',pic:maths('q',80,45,'5 ÷ 8 = ?',20),ask:{options:['Five eighths','Eight fifths','One and three fifths'],ok:0,no:{1:'That would be more than one cake each. Five cakes cannot do that for eight children.',2:'There is not even one whole cake for each of the eight.'}}},
  {say:'Five eighths. Five cakes are shared, so five goes on top.',pic:maths('q',80,45,'5 ÷ 8 = ?',20),then:maths('q',80,45,'5 ÷ 8 = 5/8',20,{4:'orange'})},
  {say:'Remember: amount on top, number of shares below.',pic:[...maths('m',80,45,'5 ÷ 3 = 5/3',17)],then:[...maths('m',80,34,'5 ÷ 3 = 5/3',17,{0:'orange',2:'blue'}),text('a',80,68,'amount, on top',9,'orange'),text('b',80,82,'shares, below',9,'blue')]},
 ]},
};
export default lesson;
