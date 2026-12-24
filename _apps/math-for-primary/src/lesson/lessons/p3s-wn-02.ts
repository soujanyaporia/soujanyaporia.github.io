import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Read and write to 10 000. The idea: each word card sits on its own places; a place with no card keeps a 0.
 * What children miss: writing what they hear (8000 then 60 as 800060), or leaving out the 0.
 */
const W=16,END=80+2*W;
const P=[[1000,4,34,'purple'],[100,3,94,'green'],[10,2,134,'sky'],[1,1,151,'yellow']] as const;
/** Arrow cards for a number, apart (s=0) or stacked (s=1). Each digit has its own slot, so stacked cards line up exactly. */
const cards=(n:number,s=0):Picture=>{const d=[Math.floor(n/1000),Math.floor(n/100)%10,Math.floor(n/10)%10,n%10];const on=P.filter((_,i)=>d[i]),shift=80-(Math.min(...on.map(p=>p[2]-p[1]*W/2))+Math.max(...on.map(p=>p[2]+p[1]*W/2)))/2;return P.flatMap(([v,len,x,fill],i)=>{if(!d[i])return [];const w=len*W,from=x+shift,cx=from+(END-w/2-from)*s,digits=String(d[i]*v);return [box('c'+i,cx,46,w-.6,26,fill,undefined,{flat:true,line:true,r:2}),
 ...[...digits].map((c,j)=>text(`c${i}_${j}`,cx-w/2+W*(j+.5),54,c,22,fill==='purple'||fill==='green'?'white':'ink',{o:s>.9&&d.some((q,k)=>k>i&&q&&4-k>=len-j)?0:1}))];});};
const say=(t:string,y=20,z=10,id='say'):Picture=>[text(id,80,y,t,z)];
/** Words may be long, so they go on two lines. */
const two=(a:string,b:string,y=40):Picture=>[text('s1',80,y,a,10),text('s2',80,y+15,b,10)];
const big=(t:string,fill:'sky'|'green'='sky'):Picture=>[box('n',80,45,110,46,fill,t,{size:t.length>4?26:34,line:true})];
const lesson:FlowLesson={
 can:'read and write numbers up to 10 000, with a 0 wherever a place is empty',
 beats:[
  {k:'slide',say:'Slide the cards together. What is the number?',min:0,max:10,start:0,goal:10,pic:v=>[...cards(4302,v/10),...say('four thousand three hundred and two',76,8)],off:()=>'Push the cards all the way together.',after:'No tens card, so the tens place keeps a 0: 4302.',hint:'Slide to the end.'},
  {k:'slide',say:'Now try eight thousand and sixty.',min:0,max:10,start:0,goal:10,pic:v=>[...cards(8060,v/10),...say('eight thousand and sixty',76,9)],off:()=>'Push them together.',after:'8000 and 60 stack to make 8060.',hint:'Slide to the end.'},
  {k:'choose',story:'Ravi writes “eight thousand and sixty” as 800060.',say:'What went wrong?',pic:say('eight thousand and sixty',48,11),options:[{t:'He wrote the parts side by side',ok:true},{t:'He forgot the word “and”',why:'Numerals never have words in them.'},{t:'He needs more zeros',why:'8000 has 4 places. So does the answer.'}],then:[...cards(8060,1),...say('eight thousand and sixty',76,9)],after:'8060 has only 4 digits.',hint:'Stack the 60 on the 8000.'},
  {k:'type',say:'Write two thousand and fifty-one in digits.',pic:say('two thousand and fifty-one',48,11),answer:'2051',wrong:{'251':'No hundreds still needs a 0.','200051':'Stack 51 on top of the zeros.','2510':'51 sits in the last two places.'},then:[...cards(2051,1),...say('two thousand and fifty-one',76,9)],after:'2 thousands, 0 hundreds, 5 tens, 1 one.',hint:'Which place is not said?'},
  {k:'type',say:'Write five thousand and seven in digits.',pic:say('five thousand and seven',48,12),answer:'5007',wrong:{'507':'Two places are empty, not one.','50007':'Only four places.','5700':'Seven is in the ones.'},then:big('5007','green'),after:'Two places are empty, so two zeros.',hint:'Only thousands and ones are said.'},
  {k:'drag',say:'Drag digit cards to make 3050.',pic:[...['3','0','5','0'].map((t,i)=>box('d'+i,26+[1,2,0,3][i]*36,18,22,22,'sky',t,{size:14})),...[0,1,2,3].map(i=>box('z'+i,26+i*36,62,28,28,'pale','',{flat:true,line:true})),...['1000s','100s','10s','1s'].map((t,i)=>text('p'+i,26+i*36,85,t,8))],move:['d0','d1','d2','d3'],into:{z0:['d0'],z1:1,z2:['d2'],z3:1},wrong:'Say the number: three thousand and fifty.',after:'3 thousands and 5 tens. The zeros keep the other places.',hint:'The 3 goes first.'},
  {k:'choose',say:'How do you say 6105?',pic:big('6105'),options:[{t:'six thousand one hundred and five',ok:true},{t:'six thousand one hundred and fifty',why:'That is 6150. The 5 is in the ones.'},{t:'six hundred and fifteen',why:'That is 615. The 6 is in the thousands.'}],then:[...cards(6105,0),...say('six thousand one hundred and five',76,8)],after:'No tens, so no tens word.',hint:'Read the place of each digit.'},
  {k:'choose',say:'Which is seven thousand six hundred and six?',pic:two('seven thousand','six hundred and six'),options:[{t:'7606',ok:true},{t:'7660',why:'That ends in sixty, not six.'},{t:'76006',why:'Four places only. Stack the cards.'}],then:big('7606','green'),after:'7 thousands, 6 hundreds, 0 tens, 6 ones.',hint:'Look at the last word.'},
  {k:'many',say:'Tap every number that needs a 0.',cards:['nine hundred and two','four thousand','one thousand two hundred and thirty-four','six thousand and eighty-one'],ok:[0,1,3],wrong:{2:'1234 fills every place.'},after:'A missing place needs a 0.',hint:'Listen for places that are not said.'},
  {k:'type',story:'The show sold nine thousand and forty tickets.',say:'Write the number of tickets.',pic:say('nine thousand and forty',48,12),answer:'9040',wrong:{'940':'No hundreds still needs a 0.','900040':'Stack the cards.','9004':'Forty is 4 tens.'},then:big('9040','green'),after:'9040 tickets.',hint:'Forty is 40.'},
 ],
 film:{scenes:[
  {say:'Mei reads a sign: eight thousand and sixty.',pic:say('eight thousand and sixty',48,11)},
  {say:'She writes eight thousand, then sixty, side by side. Look how long it is!',pic:say('eight thousand and sixty',48,11),then:big('800060')},
  {say:'Eight thousand has four places. How many places should the answer have?',pic:big('800060'),ask:{options:['Four','Six'],ok:0,no:{1:'Sixty sits inside the last two places of eight thousand.'}}},
  {say:'Sixty slides on top of the zeros.',pic:cards(8060,0),then:cards(8060,1)},
  {say:'There are no hundreds, so a zero stays.',pic:cards(8060,1),then:[...cards(8060,1),...say('0 hundreds',76,10,'z')]},
  {say:'Now you try. Three thousand and nine.',pic:say('three thousand and nine',48,12),ask:{options:['3009','39','300009'],ok:0,no:{1:'The hundreds and tens places still need zeros.',2:'The nine slides onto the last zero.'}}},
  {say:'Three thousand and nine has two zeros inside it.',pic:cards(3009,0),then:cards(3009,1)},
  {say:'Remember: an empty place needs a zero.',pic:cards(5020,0),then:[...cards(5020,1),...say('five thousand and twenty',76,9,'r')]},
 ]},
};
export default lesson;
