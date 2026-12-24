import {centre} from '../../stage/kit';
import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {colX,heads,work} from './shared-bignumbers';

/**
 * Times 10, 100 and 1000. The idea: every times 10 slides each digit one place to the left (divide slides right).
 * What children get wrong: “adding a zero”, and splitting 200 into the wrong two steps.
 */
export const NAMES=['10,000','1,000','100','10','1'];
/** The digits of `n` as cards that slide `shift` places left; new empty places get a 0. */
export const slid=(n:number,shift:number,note=''):Picture=>{const s=String(n),L=s.length,out:Picture=[...heads(NAMES,22),...NAMES.map((_,i)=>box(`b${i}`,colX(i,5),52,26,30,'pale','',{flat:true,line:true}))];s.split('').forEach((d,i)=>{const place=L-1-i+shift;if(place>=0&&place<5)out.push(box(`d${i}`,colX(4-place,5),52,22,24,'yellow',d,{size:16}));});for(let z=0;z<shift;z++)out.push(box(`z${z}`,colX(4-z,5),52,22,24,'white','0',{size:16,line:true}));if(note)out.push(text('note',80,82,note,11,'blue'));return out;};
/** Three sums with a space under each for its answer. */
export const match=(sums:string[],answers:string[]):Picture=>[...sums.map((t,i)=>box(`s${i}`,28+52*i,48,48,16,'sky',t,{size:9,flat:true,line:true})),...[0,1,2].map(i=>box(`z${i}`,28+52*i,70,40,18,'pale','',{flat:true,line:true})),...answers.map((t,i)=>box(`c${i}`,28+52*i,20,40,16,'white',t,{size:10,line:true}))];
const lesson:FlowLesson={
 can:'multiply and divide by 10, 100, 1,000 and numbers like 300',
 beats:[
  {k:'slide',say:'Slide to multiply 32 by 10. Watch the digits.',min:0,max:3,start:0,goal:1,pic:v=>slid(32,v,v?`32 × ${10**v} = ${(32*10**v).toLocaleString('en-SG')}`:'32'),off:v=>v?`That is × ${10**v}. We want × 10.`:'Slide to make the digits move.',after:'Each digit moved one place left. A 0 holds the ones.',hint:'Move just one step.'},
  {k:'slide',say:'Now make 32 × 1,000.',min:0,max:3,start:0,goal:3,pic:v=>slid(32,v,v?`32 × ${(10**v).toLocaleString('en-SG')}`:'32'),off:v=>`That is × ${(10**v).toLocaleString('en-SG')}. We want × 1,000.`,after:'Three moves left, so three places to fill with 0.',hint:'1,000 is 10 × 10 × 10.'},
  {k:'drag',say:'Drag each answer under its sum.',pic:match(['45 × 10','45 × 100','45 × 1,000'],['45,000','450','4,500']),move:['c0','c1','c2'],into:{z0:['c1'],z1:['c2'],z2:['c0']},wrong:'Count how many places the digits move in each sum.',then:centre(match(['45 × 10','45 × 100','45 × 1,000'],['45,000','450','4,500']).map(s=>s.id==='c0'?{...s,x:132,y:70}:s.id==='c1'?{...s,x:28,y:70}:s.id==='c2'?{...s,x:80,y:70}:s)),after:'One place, two places, three places.',hint:'10 moves once, 100 twice.'},
  {k:'choose',story:'Siti says, “To multiply by 10, just add a 0.” She tries 2.5 × 10.',say:'What is 2.5 × 10?',pic:work(['2.5 × 10'],16),options:[{t:'25',ok:true},{t:'2.50',why:'2.50 is just 2.5. The digits did not move.'},{t:'20.5',why:'Both digits move one place left together.'}],then:work(['2.5 × 10 = 25','the digits slide left'],13),after:'The digits move. Adding a zero is not enough.',hint:'Move the 2 and the 5 one place left.'},
  {k:'type',say:'What is 634 × 10?',pic:slid(634,0),answer:'6340',wrong:{'63400':'That is × 100.','634':'The digits must move.','644':'Times 10 is not adding 10.'},then:slid(634,1,'634 × 10 = 6,340'),after:'634 × 10 = 6,340.',hint:'One step left.'},
  {k:'type',say:'Now divide: 5,870 ÷ 10.',pic:slid(5870,0),answer:'587',wrong:{'58700':'Dividing moves right, not left.','58.7':'That is ÷ 100.'},then:slid(587,0,'5,870 ÷ 10 = 587'),after:'Dividing by 10 slides every digit right.',hint:'One step to the right.'},
  {k:'choose',say:'To multiply by 300, you can do…',pic:work(['42 × 300'],16),options:[{t:'× 3, then × 100',ok:true},{t:'× 3, then + 100',why:'300 is 3 × 100, not 3 + 100.'},{t:'× 100, then + 3',why:'Adding 3 does not make 300 lots.'}],then:work(['42 × 3 = 126','126 × 100 = 12,600']),after:'300 = 3 × 100, so do it in two easy steps.',hint:'What times 100 makes 300?'},
  {k:'choose',story:'Siti works out 6,000 ÷ 200. She divides by 2, then multiplies by 100 to get 300,000.',say:'What went wrong?',pic:work(['6,000 ÷ 200'],16),options:[{t:'Both steps must divide',ok:true},{t:'She should have subtracted 200',why:'Taking 200 away once does not share it out.'},{t:'She should add 2 and 100',why:'200 is 2 lots of 100, not 102.'}],then:work(['6,000 ÷ 2 = 3,000','3,000 ÷ 100 = 30']),after:'200 = 2 × 100, so divide by both.',hint:'Dividing by 200 should make it smaller.'},
  {k:'type',say:'Work out 3,460 ÷ 20.',pic:work(['3,460 ÷ 20'],16),answer:'173',wrong:{'1730':'Divide by 10 as well as by 2.','69200':'This is dividing, not multiplying.','346':'Now halve it.'},then:work(['3,460 ÷ 10 = 346','346 ÷ 2 = 173']),after:'Divide by 10, then by 2: 173.',hint:'÷ 20 is ÷ 10 then ÷ 2.'},
  {k:'type',say:'What is 930 × 10?',pic:slid(930,0),answer:'9300',wrong:{'930':'The digits should move.','93000':'That is × 100.'},then:slid(930,1,'930 × 10 = 9,300'),after:'9,300.',hint:'One place left.'},
  {k:'many',say:'Tap everything equal to 6,000.',cards:['20 × 300','60 × 10','600,000 ÷ 100','2 × 3,000','6 × 100'],ok:[0,2,3],wrong:{1:'60 × 10 = 600.',4:'6 × 100 = 600.'},after:'20 × 300 = 6,000: 2 × 3 = 6, then three moves.',hint:'Count the zeros carefully.'},
  {k:'type',say:'Work out 6,000 ÷ 3,000.',pic:work(['6,000 ÷ 3,000'],16),answer:'2',wrong:{'2000':'3,000 is 3 × 1,000. Divide by both.','200':'Divide by 1,000 too.'},then:work(['6,000 ÷ 1,000 = 6','6 ÷ 3 = 2']),after:'÷ 1,000, then ÷ 3.',hint:'How many 3,000s fit in 6,000?'},
  {k:'type',story:'A box holds 200 paper clips. A school buys 45 boxes.',say:'How many clips is that?',pic:work(['45 × 200'],16),answer:'9000',wrong:{'900':'45 × 2 = 90, then × 100.','245':'This is 45 boxes of 200: times.','90000':'One step too many.'},then:work(['45 × 2 = 90','90 × 100 = 9,000']),after:'9,000 paper clips.',hint:'45 × 2 first.'},
 ],
 film:{scenes:[
  {say:'A shop sells thirty two pens in a pack. Watch what ten packs does.',pic:slid(32,0,'32')},
  {say:'Every digit moves one place to the left.',pic:slid(32,0,'32'),then:slid(32,1,'32 × 10 = 320')},
  {say:'Thirty two times one hundred. How far will the digits move?',pic:slid(32,1,'32 × 10 = 320'),ask:{options:['Two places','One place'],ok:0,no:{1:'One hundred is ten times ten. How many moves is that?'}}},
  {say:'Two places, because one hundred is ten times ten.',pic:slid(32,0,'32'),then:slid(32,2,'32 × 100 = 3,200')},
  {say:'Dividing by ten does the opposite. The digits slide back.',pic:slid(32,2,'3,200'),then:slid(32,1,'3,200 ÷ 10 = 320')},
  {say:'What about four times three hundred? Break three hundred first.',pic:work(['4 × 300'],16),then:work(['4 × 3 = 12','12 × 100 = 1,200'])},
  {say:'So what is eight thousand divided by two hundred?',pic:work(['8,000 ÷ 200'],16),ask:{options:['Forty','Four hundred thousand'],ok:0,no:{1:'Dividing should make the number smaller. Divide in both steps.'}}},
  {say:'Halve it, then divide by one hundred. Forty.',pic:work(['8,000 ÷ 200'],16),then:work(['8,000 ÷ 2 = 4,000','4,000 ÷ 100 = 40'])},
  {say:'Remember: digits move, and you can split the number into two steps.',pic:slid(32,0,'32'),then:slid(32,3,'32 × 1,000 = 32,000')},
 ]},
};
export default lesson;
