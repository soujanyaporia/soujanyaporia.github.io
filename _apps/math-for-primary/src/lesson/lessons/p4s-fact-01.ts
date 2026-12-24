import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cards,tiles} from './shared-bignumbers';

/**
 * Find the factors. The idea: every full rectangle of n squares gives a pair of factors (its two sides).
 * What children get wrong: forgetting 1 and the number itself, and calling any smaller number a factor.
 */
export const rect=(n:number,rows:number):Picture=>{const full=n%rows===0;return [...tiles(n,rows,{y:36,h:50,w:140}),text('cap',80,74,full?`${rows} × ${n/rows} = ${n}`:`${rows} rows: not a full rectangle`,9,full?'green':'red')];};
export const pairs=(n:number,list:[number,number][]):Picture=>list.flatMap(([a,b],i)=>{const y=45-(list.length-1)*9+18*i;return [box(`l${a}`,54,y,24,15,'sky',String(a),{size:10}),text(`x${i}`,80,y+3.4,'×',10),box(`r${b}`,106,y,24,15,'lime',String(b),{size:10}),text(`e${i}`,132,y+3.4,`= ${n}`,10)];});
/** A factor rainbow: partners joined by hops. */
export const bow=(list:number[],joined=true):Picture=>{const k=list.length,w=k===2?44:Math.min(26,150/k),y=joined?45+Math.floor(k/2)*6:48,x=(i:number)=>80-k*w/2+w*(i+.5);return [...list.map((f,i)=>box(`f${f}`,x(i),y,w-3,15,'yellow',String(f),{size:9})),...(joined?Array.from({length:Math.floor(k/2)},(_,i)=>({id:`j${i}`,k:'hop' as const,x:x(i),y:y-8,x2:x(k-1-i),y2:y-8,up:(k/2-i)*12,fill:(['blue','orange','purple','green'] as const)[i]})):[])];};
const slots=(shown:string[]):Picture=>[...cards('s',shown,62,{w:24,h:18,size:11,fill:'pale'}),...cards('c',[14,28,7],20,{w:30,size:11,fill:'yellow'})];
const lesson:FlowLesson={
 can:'find all the factors of any number up to 100',
 beats:[
  {k:'slide',say:'12 squares. Slide the rows to make a full rectangle.',min:1,max:12,start:5,goal:3,pic:v=>rect(12,v),off:v=>12%v===0?`Yes, ${v} rows works! Now find the one with 3 rows.`:`Red squares are left over with ${v} rows.`,after:'3 rows of 4. So 3 and 4 are factors of 12.',hint:'Try 3 rows.'},
  {k:'slide',say:'Now make another one, with just 2 rows.',min:1,max:12,start:5,goal:2,pic:v=>rect(12,v),off:v=>`That is ${v} rows. Make 2.`,after:'2 rows of 6. So 2 and 6 are factors too.',hint:'Slide down to 2.'},
  {k:'many',say:'Tap every number of rows that makes a full rectangle of 12.',cards:['1','2','3','4','5','6'],ok:[0,1,2,3,5],wrong:{4:'5 rows leaves 2 squares over, so 5 is not a factor.'},pic:rect(12,1),after:'A factor leaves nothing over. 5 does.',hint:'Try each one. Does 12 share out evenly?'},
  {k:'type',say:'3 is a factor of 12. What is its partner?',pic:pairs(12,[[3,4]]).map(s=>s.id==='r4'?{...s,t:'?'} as typeof s:s),answer:'4',wrong:{'9':'3 × 9 is not 12. Think times, not add.','36':'36 is 3 × 12. What times 3 makes 12?'},then:pairs(12,[[1,12],[2,6],[3,4]]),after:'Factors come in pairs: 1 and 12, 2 and 6, 3 and 4.',hint:'3 times what is 12?'},
  {k:'choose',story:'Dan lists the factors of 30 as 2, 3, 5, 6, 10 and 15.',say:'What has he missed?',pic:bow([2,3,5,6,10,15]),options:[{t:'1 and 30',ok:true},{t:'4 and 8',why:'30 cannot be shared into 4 equal rows.'},{t:'Nothing',why:'Every number can make 1 long row. Which pair is that?'}],then:bow([1,2,3,5,6,10,15,30]),after:'1 and the number itself are always a pair.',hint:'Think of one long row.'},
  {k:'drag',say:'Find each partner for 28. Drag them into place.',pic:slots(['1','2','4','','','']),move:['c0','c1','c2'],into:{s3:['c2'],s4:['c0'],s5:['c1']},wrong:'Partners work from the outside in: 1 goes with the last one.',then:bow([1,2,4,7,14,28]),after:'1×28, 2×14 and 4×7. Six factors.',hint:'4 times what is 28?'},
  {k:'choose',say:'7 squares. How many factors does 7 have?',pic:rect(7,1),options:[{t:'2',ok:true},{t:'1',why:'1 row of 7 uses two numbers: 1 and 7.'},{t:'7',why:'Try 2 rows. Do the squares fill a rectangle?'}],then:bow([1,7]),after:'Only one rectangle: 1 by 7. So the factors are 1 and 7.',hint:'Which rows work?'},
  {k:'type',say:'How many different factors does 16 have?',pic:rect(16,4),answer:'5',wrong:{'6':'4 × 4 uses 4 twice. Count it once.','3':'Do not forget 1 and 16.','4':'List them all: 1, 2, and keep going.'},then:bow([1,2,4,8,16]),after:'1, 2, 4, 8, 16. The square 4 × 4 counts 4 just once.',hint:'Find the pairs: 1 and 16, then 2 and 8…'},
  {k:'many',say:'Tap every factor of 24.',cards:['6','7','8','5','12'],ok:[0,2,4],wrong:{1:'24 ÷ 7 leaves 3 over.',3:'24 ÷ 5 leaves 4 over.'},after:'6 × 4, 8 × 3 and 12 × 2 all make 24.',hint:'Which ones divide 24 exactly?'},
  {k:'choose',story:'A teacher has 36 chairs to set out in equal rows.',say:'Which number of rows will not work?',pic:rect(36,1),options:[{t:'5 rows',ok:true},{t:'4 rows',why:'4 × 9 = 36, so 4 rows work.'},{t:'6 rows',why:'6 × 6 = 36, so 6 rows work.'},{t:'9 rows',why:'9 × 4 = 36, so 9 rows work.'}],then:rect(36,5),after:'5 rows leave a chair over. 5 is not a factor of 36.',hint:'Which one does not divide 36?'},
 ],
 film:{scenes:[
  {say:'Mei has eighteen stickers. She wants them in a neat rectangle.',pic:tiles(18,3,{y:45}).map((t,i)=>({...t,x:28+(i%6)*21+(i*7%9)-4,y:22+Math.floor(i/6)*23+(i*5%11)-5,rot:i*37%40-20,...{w:11,h:11}}))},
  {say:'One long row works. So one and eighteen are factors.',pic:tiles(18,3,{y:36,h:50}),then:rect(18,1)},
  {say:'Two rows of nine work too. So do three rows of six.',pic:rect(18,2),then:rect(18,3)},
  {say:'Will four rows work?',pic:rect(18,3),ask:{options:['No','Yes'],ok:0,no:{1:'Four rows of four is sixteen. What happens to the other two?'}}},
  {say:'No. Two stickers are left over, so four is not a factor.',pic:rect(18,3),then:rect(18,4)},
  {say:'Each rectangle gives a pair of factors.',pic:pairs(18,[[1,18],[2,9],[3,6]])},
  {say:'Put them in order and join the partners, like a rainbow.',pic:bow([1,2,3,6,9,18],false),then:bow([1,2,3,6,9,18])},
  {say:'Now twenty. One, two, four, five, ten. Which factor is missing?',pic:bow([1,2,4,5,10],false),ask:{options:['Twenty','Three','Zero'],ok:0,no:{1:'Twenty will not share into three equal rows.',2:'You cannot make rows with zero.'}}},
  {say:'Twenty! Never forget one and the number itself.',pic:bow([1,2,4,5,10],false),then:bow([1,2,4,5,10,20])},
 ]},
};
export default lesson;
