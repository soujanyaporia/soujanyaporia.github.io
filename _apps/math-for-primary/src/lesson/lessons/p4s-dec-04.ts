import {box,dot,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {on,ruler} from './shared-decimals';

/**
 * Round a decimal. The idea: the number sits between two neighbours on the line and goes to the nearer one; halfway goes up.
 * What children get wrong: rounding one digit at a time, so 2.449 becomes 2.45 and then 2.5.
 */
/** The stretch from lo to hi with a ball at v. `go` shows the hop to the nearer end. */
const near=(lo:number,hi:number,v:number,places:number,go=false,labels:number[]=[0,10]):Picture=>{const t=(v-lo)/(hi-lo),up=t>=.5-1e-9,x=on(v,lo,hi),end=up?150:10;const dp=Math.max(places+1,String(v).split('.')[1]?.length??0);return [...ruler('r',lo,hi,places,{y:52,show:go?labels.filter(i=>i!==(up?10:0)):labels}),line('half',80,36,80,56,'grey',{dash:true,w:.8}),dot('d',x,52,4.6,'orange'),text('v',Math.min(136,Math.max(24,x)),22,v.toFixed(dp),13,'orange'),...(go&&Math.abs(end-x)>1?[{id:'h',k:'hop' as const,x,y:47,x2:end,y2:47,up:12,fill:'blue' as const,arrow:true}]:[]),...(go?[box('e',up?144:16,63,24,11,'yellow',(up?hi:lo).toFixed(places),{size:7,flat:true})]:[])];};
const big=(t:string,hot:number[]=[]):Picture=>[...t].map((d,i)=>d==='.'?box(`g${i}`,80+(i-(t.length-1)/2)*24,52,8,30,'none','.',{size:28,flat:true}):box(`g${i}`,80+(i-(t.length-1)/2)*24,45,21,34,hot.includes(i)?'yellow':'white',d,{size:22,line:true}));
const lesson:FlowLesson={
 can:'round a decimal to a whole number, 1 decimal place or 2 decimal places',
 beats:[
  {k:'slide',say:'Drag the ball to 3.68. Which end is nearer?',min:360,max:370,start:362,goal:368,pic:v=>near(3.6,3.7,v/100,1),off:v=>`That is ${(v/100).toFixed(2)}. Find 3.68.`,then:near(3.6,3.7,3.68,1,true),after:'3.68 is nearer 3.7, so to 1 decimal place it is 3.7.',hint:'Count 8 small steps from 3.60.'},
  {k:'slide',say:'Now find the number exactly halfway.',min:360,max:370,start:362,goal:365,pic:v=>near(3.6,3.7,v/100,1),off:v=>v<365?'That is nearer 3.6. Go right.':'That is nearer 3.7. Go left.',after:'3.65 is in the middle. The second digit, 5, marks halfway.',hint:'Where is the dashed line?'},
  {k:'choose',say:'Halfway goes up. What is 3.65 to 1 decimal place?',pic:near(3.6,3.7,3.65,1),options:[{t:'3.7',ok:true},{t:'3.6',why:'Halfway could go either way, so everyone agreed: up.'},{t:'4',why:'That is to the nearest whole number. We want 1 decimal place.'}],then:near(3.6,3.7,3.65,1,true),after:'5 or more goes up.',hint:'Use the rule for halfway.'},
  {k:'type',say:'Round 8.23 to 1 decimal place.',pic:near(8.2,8.3,8.23,1),answer:'8.2',wrong:{'8.3':'8.23 has not reached the halfway line.','8':'Keep one digit after the point.','8.20':'Right size, but 1 decimal place has one digit after the point.'},then:near(8.2,8.3,8.23,1,true),after:'The next digit is 3, less than 5, so stay at 8.2.',hint:'Look at the hundredths digit.'},
  {k:'tap',say:'To round to 2 places, tap the digit that decides.',pic:big('7.386'),hit:['g0','g2','g3','g4'],ok:['g4'],wrong:{g0:'That is far to the left. Which place are we keeping?',g2:'3 is in the tenths place. Look further right.',g3:'8 is in the hundredths place, the one we keep. Look just after it.'},then:big('7.386',[4]),after:'Keep two places, then look at the very next digit, 6.',hint:'Look just after the second place.'},
  {k:'type',say:'So round 7.386 to 2 decimal places.',pic:big('7.386',[4]),answer:'7.39',wrong:{'7.38':'The next digit is 6, so go up.','7.4':'That is 1 decimal place. We want 2.','7.396':'Change the hundredths, then drop what comes after.'},then:near(7.38,7.39,7.386,2,true),after:'6 is 5 or more, so 7.38 goes up to 7.39.',hint:'6 is 5 or more.'},
  {k:'choose',story:'Ben rounds 2.449 to 1 decimal place. He changes it to 2.45 first, then to 2.5.',say:'What went wrong?',pic:near(2.4,2.5,2.449,1),options:[{t:'He rounded twice',ok:true},{t:'Nothing, it is 2.5',why:'Look at the ball. Is 2.449 past the halfway line?'},{t:'He should go to 2.0',why:'2.449 sits between 2.4 and 2.5.'}],then:near(2.4,2.5,2.449,1,true),after:'2.449 is just before halfway, so it is 2.4. Round once.',hint:'Look only at the hundredths digit of 2.449.'},
  {k:'type',say:'Round 4.96 to 1 decimal place.',pic:near(4.9,5,4.96,1),answer:'5.0',wrong:{'4.9':'6 is 5 or more, so go up.','4.10':'10 tenths make 1 whole.'},then:near(4.9,5,4.96,1,true),after:'9 tenths go up to 10 tenths, which is 5.0.',hint:'What is one step after 4.9?'},
  {k:'many',say:'Tap every number that rounds to 4.3.',cards:['4.25','4.34','4.35','4.249','4.31'],ok:[0,1,4],wrong:{2:'4.35 is halfway, so it goes up to 4.4.',3:'4.249 is just before 4.25, so it goes down to 4.2.'},after:'From 4.25 up to just before 4.35, all round to 4.3.',hint:'Look at the hundredths digit of each.'},
  {k:'type',story:'A pair of shoes costs $12.68.',say:'About how many dollars? Round to the nearest dollar.',pic:near(12,13,12.68,0,false),answer:'13',unit:'dollars',wrong:{'12':'68 cents is more than half a dollar.','12.7':'That is 1 decimal place. We want a whole number.'},then:near(12,13,12.68,0,true),after:'$12.68 is nearer $13 than $12.',hint:'Is 68 cents more than 50 cents?'},
 ],
 film:{scenes:[
  {say:'Aisha runs a race. The watch says twelve point three seven eight seconds. So many digits!',pic:[text('n',80,56,'12.378',34)]},
  {say:'She wants to tell Grandma quickly. Which shorter number is closest?',pic:[text('n',80,40,'12.378',24),text('q',80,72,'12.3 or 12.4?',16,'orange')]},
  {say:'Draw the line from twelve point three to twelve point four.',pic:ruler('r',12.3,12.4,1,{y:52,show:[0,10]}),then:near(12.3,12.4,12.378,1).map(s=>s.id==='v'?{...s}:s).filter(s=>s.id!=='v').concat(text('v',on(12.378,12.3,12.4),22,'12.378',13,'orange'))},
  {say:'Which end is nearer to her time?',pic:[...near(12.3,12.4,12.378,2).filter(s=>s.id!=='v'&&!/^rn/.test(s.id)),...ruler('r',12.3,12.4,1,{y:52,show:[0,10]}).filter(s=>s.k==='text'),text('v',on(12.378,12.3,12.4),22,'12.378',13,'orange')],ask:{options:['12.4','12.3'],ok:0,no:{1:'Her time is past the dashed halfway line.'}}},
  {say:'Twelve point four. The seven, just after the first place, told us: go up.',pic:big('12.378',[4]),then:[...ruler('r',12.3,12.4,1,{y:52,show:[0,10]}),dot('d',on(12.4,12.3,12.4),52,4.6,'orange'),text('v',136,22,'12.4',13,'orange')]},
  {say:'What if it were exactly halfway, twelve point three five?',pic:near(12.3,12.4,12.35,1),ask:{options:['It goes up','It goes down'],ok:0,no:{1:'It is a tie, so everyone agreed on one rule. Five or more goes which way?'}}},
  {say:'Halfway goes up. Five or more, round up. Four or less, stay.',pic:near(12.3,12.4,12.35,1),then:near(12.3,12.4,12.35,1,true)},
  {say:'Careful with two point four four nine. Look at just one digit, the four.',pic:big('2.449'),then:big('2.449',[3])},
  {say:'So it is two point four. Never round one digit at a time.',pic:near(2.4,2.5,2.449,1),then:near(2.4,2.5,2.449,1,true)},
 ]},
};
export default lesson;
