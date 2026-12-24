import {box} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {maths} from './shared-fractionsb';

/**
 * Multiply mixed numbers. The idea: each lot has wholes and a part; count every lot's wholes, count every
 * lot's part, then pack the parts into new wholes. What children get wrong: 3 × 2 1/4 = 6 1/4,
 * multiplying only the whole number.
 */
const W=34,at=(j:number)=>8+j*38;
/**
 * `n` lots of `w num/den`, one lot to a row: w uncut bars (orange) and one bar holding the loose pieces (blue).
 * `moved` loose pieces have been packed together, filling bars from the top.
 */
const rows=(n:number,w:number,num:number,den:number,words:string,moved=0):Picture=>{const h=Math.min(15,62/n-3),y=(k:number)=>3+h/2+k*(h+3),x=at(w),out:Picture=[];
 for(let k=0;k<n;k++){for(let j=0;j<w;j++)out.push(box(`r${k}w${j}`,at(j)+W/2,y(k),W,h,'orange',undefined,{flat:true,line:true,r:1}));
  for(let i=0;i<den;i++)out.push(box(`e${k}_${i}`,x+W/den*(i+.5),y(k),W/den,h,'white',undefined,{flat:true,line:true,r:.5}));}
 for(let k=0;k<n;k++)for(let i=0;i<num;i++){const q=k*num+i,to=q<moved,bar=to?Math.floor(q/den):k,slot=to?q%den:i;out.push(box(`p${q}`,x+W/den*(slot+.5),y(bar),W/den,h,'sky',undefined,{flat:true,line:true,r:.5}));}
 const mid=(at(0)+x+W)/2;return [...out.map(s=>({...s,x:s.x+80-mid})),...maths('m',80,79,words,10)];};
const laps=(v:number)=>rows(v,1,1,4,`${v} × 1_1/4`);
const pack=(v:number)=>rows(3,2,3,4,v===9?'6 + 9/4 = 8_1/4':'3 × 2_3/4',v);
/** 3 × 2 1/5 as an area: the wholes on the left, the fifths on the right. */
const split=():Picture=>[box('A',54,36,84,48,'pale','',{flat:true,line:true}),box('B',126,36,44,48,'pale','',{flat:true,line:true}),...maths('t',54,8,'2',9),...maths('u',126,8,'1/5',7),...maths('s',7,36,'3',9),box('p',54,78,40,16,'yellow','3 × 2',{size:9}),box('q',118,78,40,16,'yellow','3 × 1/5',{size:8.5})];
const lesson:FlowLesson={
 can:'multiply a mixed number by a whole number',
 beats:[
  {k:'slide',say:'Each ribbon is 1 1/4 m. Slide to 3 ribbons.',min:1,max:4,start:1,goal:3,pic:laps,off:v=>v<3?'Not enough ribbons yet.':'That is one ribbon too many.',then:rows(3,1,1,4,'3 × 1_1/4 = 3 + 3/4'),after:'Every ribbon brings 1 whole metre and 1 quarter.',hint:'Each row is one ribbon.'},
  {k:'slide',say:'3 lots of 2 3/4. Slide to pack the blue quarters together.',min:0,max:9,start:0,goal:9,pic:pack,off:()=>'Some quarters are still loose. Pack them all.',after:'9 quarters make 2 wholes and 1 quarter, so the total is 8 1/4.',hint:'4 quarters fill one bar.'},
  {k:'type',say:'3 lots of 2 3/4: how many orange whole bars?',pic:rows(3,2,3,4,'3 × 2_3/4'),answer:'6',wrong:{'2':'That is one lot. There are three rows.','5':'3 lots of 2 means 3 times 2.','8':'That counts the packed quarters too. Only the orange bars now.'},after:'3 × 2 = 6 wholes. The 3 lots of 3/4 are still to add.',hint:'Each row has 2 whole bars.'},
  {k:'choose',story:'Hana says 4 1/3 × 5 = 20 1/3.',say:'What did she miss?',pic:maths('q',80,45,'4_1/3 × 5 = 20_1/3',17),options:[{t:'The 1/3 needs 5 lots too',ok:true},{t:'The 4 should not be multiplied',why:'5 lots of 4 1/3 must include 5 lots of 4.'},{t:'Nothing, she is right',why:'She counted only 1 third. Each of the 5 lots has a third.'}],then:maths('q',80,45,'20 + 5/3 = 21_2/3',17),after:'5 lots of 4 is 20, and 5 lots of 1/3 is 5/3. Total: 21 2/3.',hint:'How many thirds do 5 lots have?'},
  {k:'type',say:'What is 4 × 1 2/3? Key in one fraction.',pic:maths('q',80,45,'4 × 1_2/3 = ?',20),answer:'20/3',wrong:{'14/3':'Each of the 4 lots has 2/3, not just one of them.','17/3':'4 lots means times 4, not plus 4.','8/3':'That is only the parts. Add the 4 wholes.'},then:rows(4,1,2,3,'4 + 8/3 = 6_2/3',8),after:'4 wholes and 8 thirds: 6 2/3.',hint:'Multiply the whole, then the thirds, then join.'},
  {k:'drag',say:'3 × 2 1/5: drag each sum onto its part.',pic:split(),move:['p','q'],into:{A:['p'],B:['q']},wrong:'The 2 wholes are on the left, the 1/5 on the right.',then:[...split().filter(s=>s.id!=='p'&&s.id!=='q'),...maths('p',54,36,'3 × 2 = 6',9),...maths('q',126,36,'3/5',9),...maths('m',80,78,'6 + 3/5 = 6_3/5',10)],after:'Both sides are needed: 6 and 3/5.',hint:'3 lots of each part.'},
  {k:'choose',say:'What is 5 × 3 1/2?',pic:maths('q',80,45,'5 × 3_1/2 = ?',20),options:[{t:'17 1/2',ok:true},{t:'15 1/2',why:'Only one half was counted. There are 5 lots of a half.'},{t:'8 1/2',why:'Times 5 means 5 lots, not 5 more.'},{t:'15 5/10',why:'The halves stay halves. Do not multiply the 2.'}],then:maths('q',80,45,'15 + 5/2 = 17_1/2',18),after:'5 threes are 15, and 5 halves are 2 1/2.',hint:'Work out 5 × 3 and 5 × 1/2.'},
  {k:'many',say:'Tap every one equal to 3 × 1 2/5.',cards:['3 + 6/5','4 1/5','3 2/5','21/5','3 6/15'],ok:[0,1,3],wrong:{2:'Only one 2/5 was kept. There are 3 lots.',4:'The bottom number was multiplied too.'},after:'3 wholes and 6 fifths, 4 1/5 and 21/5 are the same.',hint:'3 lots of 1 whole and 2 fifths.'},
  {k:'type',story:'Ben runs 5 laps of a path. Each lap is 1 2/5 km.',say:'How many kilometres does he run?',pic:maths('q',80,45,'5 × 1_2/5 = ?',20),answer:'7',wrong:{'5':'Those are the whole kilometres. Each lap has 2/5 km more.','6':'There are 5 lots of 2/5 to add, not 5 lots of 1/5.','35':'35 is the number of fifths. How many kilometres is that?'},then:rows(5,1,2,5,'5 + 10/5 = 7',10),after:'5 wholes and 10 fifths, which is 2 more: 7 km.',hint:'Wholes first, then the fifths.'},
 ],
 film:{scenes:[
  {say:'Siti makes four banners. Each needs two and three quarter metres of cloth.',pic:rows(1,2,3,4,'2_3/4'),then:rows(4,2,3,4,'4 × 2_3/4')},
  {say:'She thinks: four times two is eight, plus three quarters. Is that enough?',pic:rows(4,2,3,4,'8_3/4 ?'),ask:{options:['No, not enough','Yes, enough'],ok:0,no:{1:'Look at the blue pieces. Every banner needs its own three quarters.'}}},
  {say:'Every banner has a part. All four of them must be counted.',pic:rows(4,2,3,4,'8_3/4 ?'),then:rows(4,2,3,4,'4 × 3/4 = 12/4')},
  {say:'Pack the quarters together.',pic:rows(4,2,3,4,'4 × 3/4 = 12/4'),then:rows(4,2,3,4,'12/4 = 3',12)},
  {say:'So how many metres altogether?',pic:rows(4,2,3,4,'8 + 3 = ?',12),ask:{options:['Eleven metres','Eight and three quarter metres'],ok:0,no:{1:'The three packed bars are whole metres. Add them to the eight.'}}},
  {say:'Eight whole metres and three more. Eleven metres.',pic:rows(4,2,3,4,'8 + 3 = ?',12),then:rows(4,2,3,4,'8 + 3 = 11',12)},
  {say:'Remember: times the wholes, times the part, then join them.',pic:maths('m',80,45,'4 × 2_3/4 = 8 + 3',15),then:maths('m',80,45,'4 × 2_3/4 = 8 + 3 = 11',13)},
 ]},
};
export default lesson;
