import {box,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import {joining,sum,type Frame} from './shared-numbers';

/**
 * Multiply big numbers. The idea: k lots of a number is k lots of each place; then every place swaps as usual.
 * What children miss: not multiplying every place, forgetting a carry, or adding the carry before multiplying.
 */
const copies=(a:number,k:number)=>joining(Array(k).fill(a),3);
const A=copies(136,4),F=copies(245,3);
const times=(a:number,k:number,f:Frame[],v:number):Picture=>sum(a,k,'×',f[v]);
/** The area model: one bar split by place. */
const area=(a:number,k:number,lit=-1,done=false):Picture=>{const d=[Math.floor(a/100)*100,Math.floor(a/10)%10*10,a%10],w=[74,44,30],fill=['green','blue','yellow'] as const;let x=6;const out:Picture=[];
 d.forEach((v,i)=>{out.push(box('p'+i,x+w[i]/2,48,w[i],40,lit<0||lit===i?fill[i]:'pale',done?String(v*k):'',{size:13,flat:true,line:true}),text('h'+i,x+w[i]/2,22,String(v),11,i===0?'green':i===1?'blue':'yellow'));x+=w[i];});
 return [...out,text('k',80,86,`${a} × ${k}`,12)];};
const lesson:FlowLesson={
 can:'multiply a three-digit number by a one-digit number, one place at a time',
 beats:[
  {k:'slide',say:'Make 4 lots of 136. Slide to swap the blocks.',min:0,max:3,start:0,goal:3,pic:v=>times(136,4,A,v),off:v=>v<1?'Start by swapping ones.':'Keep going to the hundreds.',after:'4 lots of 136 is 544. Ten ones keep making tens.',hint:'Slide all the way.'},
  {k:'slide',say:'Slide to make 3 lots of 212. Watch each part.',min:1,max:5,start:1,goal:3,pic:v=>area(212,v,-1,true),off:v=>v<3?'Make more lots.':'Too many. We want 3.',after:'3 × 200, 3 × 10, 3 × 2: 600 + 30 + 6 = 636.',hint:'Stop at 212 × 3.'},
  {k:'choose',say:'4 × 6 = 24 ones. What goes in the ones box?',pic:times(136,4,A,0),options:[{t:'4',ok:true},{t:'24',why:'One box, one digit. Ten ones become a ten.'},{t:'2',why:'2 is the number of new tens.'}],then:times(136,4,A,1),after:'Write 4, and carry 2 tens.',hint:'24 is 2 tens and 4 ones.'},
  {k:'type',say:'4 × 3 tens, plus the 2 carried tens. How many tens?',pic:times(136,4,A,1),answer:'14',wrong:{'12':'The 2 carried tens still need adding.','20':'Multiply first, then add the carried 2.','9':'3 tens taken 4 times, not 3 plus 4.'},then:times(136,4,A,2),after:'14 tens: 1 hundred and 4 tens.',hint:'4 × 3 = 12, then add 2.'},
  {k:'type',say:'Finish: what is 136 × 4?',pic:times(136,4,A,2),answer:'544',wrong:{'444':'The carried hundred is missing.','424':'Both carries were lost.','4424':'Each column holds one digit.'},then:times(136,4,A,3),after:'4 × 1 = 4 hundreds, and 1 more: 544.',hint:'4 × 100, plus the carried hundred.'},
  {k:'tap',say:'Tap the part that makes 300 × 2.',pic:area(345,2),hit:['p0','p1','p2'],ok:['p0'],wrong:{p1:'That part is 40 × 2.',p2:'That part is 5 × 2.'},then:area(345,2,0,true),after:'300 × 2 = 600. Every part gets multiplied.',hint:'Look for the hundreds.'},
  {k:'type',say:'Add the parts: 600 + 80 + 10. What is 345 × 2?',pic:area(345,2,-1,true),answer:'690',wrong:{'680':'Do not miss the 5 × 2.','610':'Add the middle part too.'},after:'600 + 80 + 10 = 690.',hint:'Start with 600 + 80.'},
  {k:'choose',story:'Ravi works out 407 × 6 and writes 2642.',say:'What went wrong?',pic:area(407,6),options:[{t:'He added the carried 4 before multiplying',ok:true},{t:'He skipped the ones',why:'His ones digit 2 comes from 6 × 7 = 42.'},{t:'He took away',why:'2642 is much bigger than 407.'}],then:area(407,6,-1,true),after:'6 × 0 tens is 0, then add 4: 4 tens. 2442.',hint:'What is 6 times zero tens?'},
  {k:'type',say:'203 × 3 = ?',pic:area(203,3),answer:'609',wrong:{'69':'The 0 tens still needs its place.','639':'3 × 0 tens is 0 tens.','206':'Multiply every part by 3.'},then:area(203,3,-1,true),after:'600 + 0 + 9 = 609.',hint:'3 × 200, 3 × 0, 3 × 3.'},
  {k:'many',say:'Tap every part you need for 218 × 5.',cards:['200 × 5','10 × 5','8 × 5','2 × 5','1 × 5'],ok:[0,1,2],wrong:{3:'That 2 means 2 hundreds, not 2.',4:'That 1 means 1 ten.'},pic:area(218,5),after:'200 × 5, 10 × 5 and 8 × 5 make 1090.',hint:'Split 218 by place.'},
  {k:'type',story:'A school orders 4 boxes of 125 pencils.',say:'How many pencils?',pic:area(125,4),answer:'500',wrong:{'480':'5 × 4 = 20. That gives 2 tens to add.','129':'4 boxes means 4 times, not 4 more.','4820':'Carry into the next place.'},then:times(125,4,copies(125,4),3),after:'400 + 80 + 20 = 500.',hint:'4 × 100, 4 × 20, 4 × 5.'},
 ],
 film:{scenes:[
  {say:'A bakery packs trays of two hundred and forty-five buns. Three trays.',pic:times(245,3,F,0)},
  {say:'Three lots of each place: ones first. Fifteen ones.',pic:times(245,3,F,0),then:times(245,3,[{...F[0],hot:2}],0)},
  {say:'Fifteen ones. What should ten of them do?',pic:times(245,3,F,0),ask:{options:['Become one ten','Stay in the ones'],ok:0,no:{1:'Ones can only hold up to nine.'}}},
  {say:'Ten become a ten. Five ones stay.',pic:times(245,3,F,0),then:times(245,3,F,1)},
  {say:'Three lots of four tens is twelve, and one carried makes thirteen tens.',pic:times(245,3,F,1),then:times(245,3,F,2)},
  {say:'Three lots of two hundreds is six, and one carried makes seven hundreds.',pic:times(245,3,F,2),then:times(245,3,F,3)},
  {say:'Now another way. Split the number into its places.',pic:area(245,3),then:area(245,3,-1,true)},
  {say:'Which three parts add up to the answer?',pic:area(245,3),ask:{options:['Six hundred, one hundred and twenty, fifteen','Six, twelve, fifteen'],ok:0,no:{1:'The two is really two hundred, and the four is forty.'}}},
  {say:'Six hundred, a hundred and twenty, and fifteen make seven hundred and thirty-five.',pic:area(245,3,-1,true),then:area(245,3,-1,true).map(s=>s.id==='k'?{...s,t:'245 × 3 = 735'} as Shape:s)},
 ]},
};
export default lesson;
