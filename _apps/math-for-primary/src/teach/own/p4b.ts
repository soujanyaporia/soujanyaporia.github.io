import type {FigureItem,Pt} from '../../primary/library/figure';
import {f,draw,list,box,hand,type OwnLessons} from './types';
import type {Tool} from '../model';

const grid=(w:number,h:number):FigureItem[]=>[...Array.from({length:w-1},(_,i):FigureItem=>({k:'line',p:[[i+1,0],[i+1,h]],thin:true})),...Array.from({length:h-1},(_,i):FigureItem=>({k:'line',p:[[0,i+1],[w,i+1]],thin:true}))];
/** A w by h rectangle. Labels go outside it. */
const rectangle=(w:number,h:number,bottom:string,left:string,inside?:string):FigureItem[]=>[{k:'poly',p:box(0,0,w,h),fill:'c'},{k:'side',a:[0,0],b:[w,0],t:bottom,flip:true},{k:'side',a:[0,0],b:[0,h],t:left},...(inside?[{k:'text',at:[w/2,h/2],t:inside} as FigureItem]:[])];
/** An L-shape: a w by h rectangle with a cw by ch corner cut from the top right. Sides: bottom, right, step, rise, top, left. */
const ell=(w:number,h:number,cw:number,ch:number,t:string[]):FigureItem[]=>{
 const p:Pt[]=[[0,0],[w,0],[w,h-ch],[w-cw,h-ch],[w-cw,h],[0,h]];
 return [{k:'poly',p,fill:'c'},...p.flatMap((a,i):FigureItem[]=>t[i]?[{k:'side',a,b:p[(i+1)%6],t:t[i],flip:true}]:[])];
};
const corner=(w:number,h:number,cw:number,ch:number):FigureItem=>({k:'poly',p:box(w-cw,h-ch,cw,ch),dash:true,fill:'none'});
/** n groups of counters in columns. The first `taken` groups are coloured. */
const groupsOf=(n:number,size:number,taken:number):FigureItem[]=>Array.from({length:n},(_,g)=>[{k:'poly',p:box(g*2.4,0,2,size+.2),fill:taken>g?'b':'none'} as FigureItem,...Array.from({length:size},(_,i):FigureItem=>({k:'circle',c:[g*2.4+1,i+.6],r:.35,fill:'c'}))]).flat();
/** Rays from one corner. Each ray is [letter, degrees]; `mark` lists the two rays of the marked angle. */
const rays=(vertex:string,ends:[string,number][],mark?:[number,number]):FigureItem[]=>{
 const at=(deg:number,r:number):Pt=>[r*Math.cos(deg*Math.PI/180),r*Math.sin(deg*Math.PI/180)];
 return [...ends.flatMap(([name,deg]):FigureItem[]=>[{k:'line',p:[[0,0],at(deg,6)]},{k:'text',at:at(deg,6.8),t:name}]),{k:'dot',at:[0,0]},{k:'text',at:[-.6,-.6],t:vertex},...(mark?[{k:'angle',at:[0,0],a:at(ends[mark[0]][1],6),b:at(ends[mark[1]][1],6)} as FigureItem]:[])];
};
/** One small square cut into 10 strips. */
const tenStrips=(shaded:number):FigureItem[]=>Array.from({length:10},(_,i):FigureItem=>({k:'poly',p:box(i,0,1,10),fill:i<shaded?'a':'none'}));

const cut=(parts:number,shaded:number)=>hand({mode:'cut',shape:'bar',parts,shaded});
const blocks=(places:number[],counts:number[])=>hand({mode:'blocks',places,counts});
const sort=(bins:string[],cards:string[],at:(number|null)[]=cards.map(()=>null))=>hand({mode:'sort',bins,cards,at});
const squares=(w:number,h:number,on:number[])=>hand({mode:'grid',w,h,on});
/** Squares of a filled block in a grid w wide, from the top left corner. */
const block=(w:number,across:number,down:number)=>Array.from({length:across*down},(_,i)=>Math.floor(i/across)*w+i%across);
/** What the shaded squares of a grid make: how many, how far across and down, whether a full rectangle, and the walk round them. */
const shape=(t:Tool)=>{
 if(t.kind!=='hands'||t.mode!=='grid'||!t.on.length)return null;
 const on=new Set(t.on),xs=t.on.map(i=>i%t.w),ys=t.on.map(i=>Math.floor(i/t.w)),across=Math.max(...xs)-Math.min(...xs)+1,down=Math.max(...ys)-Math.min(...ys)+1;
 const round=t.on.reduce((n,i)=>n+[i%t.w>0&&on.has(i-1),i%t.w<t.w-1&&on.has(i+1),on.has(i-t.w),on.has(i+t.w)].filter(x=>!x).length,0);
 return {area:t.on.length,across,down,full:t.on.length===across*down,round};
};
/** An angle against a numbered protractor, as in the practice questions. The first arm is on 0. */
const protractor=(degrees:number):Tool=>({kind:'diagram',picture:{type:'angle',degrees,label:'protractor'},caption:'One arm lies on 0 of the protractor.'});
const turn=(a:number):Tool=>({kind:'geometry',mode:'angle',a,b:0,editable:true,showProtractor:true});

const lessons:OwnLessons={
'p4s-frac-03':{
 play:[
  {ask:'These 12 squares stand in 4 equal columns. Shade 1 quarter of them.',tool:squares(4,3,[]),done:squares(4,3,[0,4,8]),goal:t=>{const s=shape(t);return !!s&&s.area===3&&s.across===1;},yes:'1 column is 1 quarter. It holds 3 squares, so 1 quarter of 12 is 3.',hint:'Quarters are 4 equal groups. Each column is one group.'},
  {ask:'Now shade 3 quarters of the 12 squares. How many groups do you need?',tool:squares(4,3,[]),done:squares(4,3,[0,1,2,4,5,6,8,9,10]),goal:t=>shape(t)?.area===9,yes:'You took 3 groups of 3, so 3 quarters of 12 is 9. The bottom number made the groups and the top number took them.',hint:'Each column is 1 quarter. Take 3 of them.'},
  {ask:'Here are 18 squares in 3 equal rows. Shade 2 thirds of them.',tool:squares(6,3,[]),done:squares(6,3,block(6,6,2)),goal:t=>shape(t)?.area===12,yes:'Each row is 1 third, with 6 squares. 2 rows make 12, so 2 thirds of 18 is 12.',hint:'Thirds are 3 equal groups. Find how many squares are in 1 group.'}],
 outcome:'find a fraction of a group, like 3 quarters of 20',
 warm:{link:'A fraction is made of equal parts. Start by sharing equally.',ask:'Share 18 pencils equally into 3 boxes. How many pencils are in each box?',answer:'6',clue:'Put 1 pencil in each box, again and again, until none are left.',then:'18 ÷ 3 = 6, so each box has 6 pencils.'},
 predict:{ask:'We want 3 quarters of these 20 stickers. How many equal groups should we make first?',right:'4 groups',wrong:'3 groups',why:'Quarters means 4 equal groups. The top number, 3, only tells us how many of those groups to take.',look:'Read the bottom number first. It tells you how many equal groups to make.',goal:'find a fraction of a group of things'},
 guide:{title:'Make the groups, then take some',setup:'Lina has 20 stickers. She gives 3 quarters of them away. How many stickers does she give away?',frames:[
  f('Here are all 20 stickers. They are the whole group. We want 3 quarters of them.',draw('20 stickers in one group.',Array.from({length:20},(_,i):FigureItem=>({k:'circle',c:[i%5,Math.floor(i/5)],r:.35,fill:'c'})))),
  f('The bottom number is 4. So make 4 equal groups. Each group gets 5 stickers. 1 quarter of 20 is 5.',draw('20 stickers in 4 equal groups of 5.',groupsOf(4,5,0)),'20 ÷ 4 = 5'),
  f('The top number is 3. So take 3 of the groups. 5 and 5 and 5 make 15. Lina gives away 15 stickers.',draw('3 of the 4 groups are coloured.',groupsOf(4,5,3)),'3 × 5 = 15'),
  f('The bar shows the same thing. 3 parts are given away, 15 stickers. 1 part is kept, 5 stickers.',{kind:'bar',whole:20,parts:[15,5],labels:['3 quarters','1 quarter']},'15 + 5 = 20')]},
 together:{problem:'A baker makes 24 buns. 2 thirds of them have raisins. How many buns have raisins?',steps:[
  {text:'Thirds means 3 equal parts, so cut the bar of 24 buns into 3 equal parts.',tool:{kind:'bar',whole:24,parts:[null,null,null]}},
  {text:'Now find the size of 1 part.',ask:{prompt:'How many buns are in 1 third?',answer:'8',hint:'Share all the buns equally into 3 parts.',wrong:{'12':'That is half. Thirds need 3 equal parts, not 2.','22':'Do not take 2 away. Share the buns into 3 equal parts.'}}},
  {text:'Each part holds 8 buns. The top number tells us to take 2 parts.',tool:{kind:'bar',whole:24,parts:[8,8,8]},ask:{prompt:'How many buns have raisins?',answer:'16',hint:'Put 2 of the parts together.',wrong:{'8':'That is only 1 third. We need 2 thirds.','24':'That is all the buns. Take only 2 of the 3 parts.'}}}]},
 trap:{story:'Ravi has 40 marbles. He wants 3 fifths of them. He works out 40 ÷ 5 = 8 and says, “The answer is 8 marbles.”',tool:{kind:'bar',whole:40,parts:[8,8,8,8,8]},right:'He found 1 fifth only. He needs 3 of those parts.',wrong:[['He should have shared into 3 groups.','The bottom number, 5, gives the number of groups. Sharing into 5 was correct.'],['He should take 3 away from 40.','Taking 3 marbles away has nothing to do with fifths. Think about equal parts.']],clue:'Look at the top number of 3 fifths. Did Ravi use it?',fix:'40 ÷ 5 = 8 is 1 fifth. 3 × 8 = 24, so 3 fifths of 40 is 24 marbles.'},
 explain:{ask:'Teach a friend how to find 3 quarters of 20 using groups.',say:['Quarters means I make 4 equal groups of 5.','The top number is 3, so I take 3 groups.','3 groups of 5 make 15.'],tool:draw('20 counters in 4 equal groups.',groupsOf(4,5,3))}},

'p4s-frac-04':{
 play:[
  {ask:'Half of this bar is shaded. Cut the bar into 8 pieces and keep the same amount shaded.',tool:cut(2,1),done:cut(8,4),yes:'1 half is the same amount as 4 eighths. The pieces are smaller, so you need more of them.',hint:'Press More pieces until there are 8. Then shade as far as the middle.'},
  {ask:'Now show 1 half and 1 eighth together on one bar.',tool:cut(2,0),done:cut(8,5),yes:'1 half is 4 eighths, and 1 more eighth makes 5 eighths. Matching pieces can be counted together.',hint:'Use eighths. How many eighths are as long as 1 half?'},
  {ask:'Show 1 quarter and 2 thirds together. First find a number of pieces that works for both.',tool:cut(4,0),done:cut(12,11),yes:'Twelfths work for both. 3 twelfths and 8 twelfths make 11 twelfths.',hint:'Which number can be shared into 4 equal groups and also into 3 equal groups?'}],
 outcome:'add and subtract fractions by first making the pieces the same size',
 warm:{link:'Before adding, you will need to give a fraction a new name.',ask:'1/2 is the same as how many quarters?',answer:'2',clue:'Fold a paper in half. Fold it in half again. Count the small parts inside one half.',then:'1/2 = 2/4, so it is 2 quarters.',tool:{kind:'fractions',denominators:[2,4],shaded:[1,0],hideValue:true}},
 predict:{ask:'One strip shows 1 half. The other shows 1 third. Does 1 half + 1 third make 2 fifths?',right:'No',wrong:'Yes',why:'2 fifths is smaller than 1 half, so it cannot be 1 half and more. The pieces must be the same size before we count them.',look:'Check the bottom numbers. If they differ, change the pieces to the same size first.',goal:'add and subtract fractions with different bottom numbers'},
 together:{problem:'Sam has 2/3 of a metre of string. He uses 1/4 of a metre. How much string is left?',steps:[
  {text:'Thirds and quarters are different sizes. Both can be cut into twelfths, so we use twelfths.',tool:{kind:'fractions',denominators:[3,4],shaded:[2,1]}},
  {text:'Each third is cut into 4 twelfths.',tool:{kind:'fractions',denominators:[3,12],shaded:[2,0],hideValue:true},ask:{prompt:'2 thirds is how many twelfths?',answer:'8',hint:'Count 4 twelfths for each third.',wrong:{'2':'The pieces got smaller, so you need more of them.'}}},
  {text:'So 2 thirds is 8 twelfths. 1 quarter is 3 twelfths.',math:'2/3 = 8/12 and 1/4 = 3/12',tool:{kind:'fractions',denominators:[12,12],shaded:[8,3],hideValue:true}},
  {text:'Now the pieces match, so we can take away.',ask:{prompt:'What fraction of a metre is left?',answer:'5/12',hint:'Take the number of used twelfths from the number Sam had. The size of the pieces stays the same.',wrong:{'1':'Do not subtract the old top and bottom numbers. Use the twelfths.','11/12':'That adds them. Sam used some string, so take away.'}}}]},
 trap:{story:'Mei adds 1/3 + 1/4. She writes 2/7.',tool:{kind:'fractions',denominators:[3,4,7],shaded:[1,1,2]},right:'She added the bottom numbers, but the pieces must first be the same size.',wrong:[['She should have added only the bottom numbers.','The bottom number names the size of a piece. We never add sizes.'],['She should have taken away instead.','The sum is an addition. The slip is in how the pieces were counted.']],clue:'Compare the length of 2 sevenths with the length of 1 third.',fix:'1/3 = 4/12 and 1/4 = 3/12. So 1/3 + 1/4 = 7/12.'},
 explain:{ask:'Explain to a friend why we cannot add 1 half and 1 third straight away.',say:['Halves and thirds are pieces of different sizes.','I cut both into sixths.','Then 3 sixths and 2 sixths make 5 sixths.'],tool:{kind:'fractions',denominators:[2,3,6],shaded:[1,1,5]}}},

'p4s-dec-01':{
 play:[
  {ask:'There are 10 thousandths here. Swap them for one bigger block.',tool:blocks([.1,.01,.001],[0,0,10]),done:blocks([.1,.01,.001],[0,1,0]),yes:'10 thousandths make 1 hundredth. Each place is 10 times the place on its right.',hint:'Press the Swap button under the thousandths.'},
  {ask:'This shows 0.13. Keep the same amount, but use no tenths.',tool:blocks([.1,.01,.001],[1,3,0]),done:blocks([.1,.01,.001],[0,13,0]),yes:'1 tenth is 10 hundredths, so 0.13 is also 13 hundredths.',hint:'Break the tenth into 10 hundredths.'},
  {ask:'Build 0.405.',tool:blocks([.1,.01,.001],[0,0,0]),done:blocks([.1,.01,.001],[4,0,5]),yes:'4 tenths, no hundredths and 5 thousandths. The 0 holds the hundredths place.',hint:'Read the digits after the point: tenths, then hundredths, then thousandths.'}],
 outcome:'say what each digit is worth in a number such as 0.207',
 warm:{link:'Decimals are built from tenths. Start with a fraction in tenths.',ask:'A strip has 10 equal parts and 3 are coloured. Which fraction is coloured?',answer:'3/10',choices:['3/10','3/7','10/3'],clue:'The bottom number counts all the equal parts.',then:'3 of 10 equal parts is 3/10.',tool:{kind:'fractions',denominators:[10],shaded:[3],hideValue:true}},
 predict:{ask:'Look at 0.207 in the chart. What is the 7 worth?',right:'7 thousandths',wrong:'7 hundredths',why:'The 7 sits in the third place after the point, which is thousandths. The 0 keeps the hundredths place.',look:'Point to each place after the decimal point and name it: tenths, hundredths, thousandths.',goal:'read the value of every digit in a decimal'},
 guide:{title:'Each place is 10 times smaller',setup:'What is each digit worth in 0.207?',frames:[
  f('Put 0.207 in the chart. The places after the point are tenths, hundredths and thousandths.',{kind:'place',digits:[2,0,7],hideValue:true}),
  f('The 2 is in the tenths place. In this whole square, 1 row is 1 tenth. Colour 2 rows.',{kind:'hundred',shaded:20,hideValue:true},'2 tenths = 0.2'),
  f('The 0 is in the hundredths place. So we colour no extra small squares. The 0 still holds the place.',{kind:'hundred',shaded:20,hideValue:true},'0 hundredths = 0'),
  f('Now zoom in on 1 small square. Cut it into 10 strips. Each strip is 1 thousandth. Colour 7 strips.',draw('One small square cut into 10 equal strips, with 7 coloured.',tenStrips(7)),'7 thousandths = 0.007'),
  f('So 0.207 is 2 tenths and 7 thousandths. If we drop the 0, we get 0.27, a different number.',list(['Number','Ones','Tenths','Hundredths','Thousandths'],[['0.207',0,2,0,7],['0.27',0,2,7,'']],'The 0 keeps the 7 in the thousandths place'),'0.2 + 0.007 = 0.207')]},
 together:{problem:'What are the digits 4 and 5 worth in 1.045?',tool:{kind:'place',digits:[0,4,5],wholes:1,hideValue:true},steps:[
  {text:'Start at the point and name each place. The 0 is in the tenths place, so there are no tenths.',tool:{kind:'place',digits:[0,4,5],wholes:1,hideValue:true}},
  {text:'Now look at the digit 4.',ask:{prompt:'What is the 4 worth?',answer:'4 hundredths',choices:['4 tenths','4 hundredths','4 thousandths'],hint:'Count the places after the point until you reach the 4.',wrong:{'4 tenths':'The tenths place has the 0. The 4 comes after it.'}}},
  {text:'The 4 is worth 4 hundredths, because it is in the second place. Now find the 5.',ask:{prompt:'Write the value of the digit 5 as a decimal.',answer:'0.005',hint:'The 5 is in the third place. Which column is that?',wrong:{'0.05':'That is 5 hundredths. The 5 is one place further.','5':'5 means 5 ones. This 5 is after the point.'}}}]},
 trap:{story:'Ali reads 0.508. He says, “The 8 is worth 8 hundredths.”',tool:{kind:'place',digits:[5,0,8],hideValue:true},right:'He skipped the place held by the 0.',wrong:[['The 8 is worth 8 ones.','Ones are before the point. The 8 comes after the point.'],['The 8 is worth 8 tenths.','Tenths is the first place after the point. The 5 is there.']],clue:'Count every place after the point, even one with a 0.',fix:'The places are 5 tenths, 0 hundredths and 8 thousandths. So the 8 is worth 0.008.'},
 explain:{ask:'Explain to a friend why the 0 in 0.207 matters.',say:['The 0 means there are no hundredths.','It keeps the 7 in the thousandths place.','Without it, the 7 would mean 7 hundredths.'],tool:{kind:'place',digits:[2,0,7]}}},

'p4s-dec-02':{
 play:[
  {ask:'Drag the marker to 0.7.',tool:hand({mode:'slide',min:0.6,max:0.8,step:0.01,value:0.6}),done:hand({mode:'slide',min:0.6,max:0.8,step:0.01,value:0.7}),yes:'0.7 is 7 tenths. It is also 70 hundredths, so it sits at the same spot as 0.70.',hint:'0.7 is halfway between 0.6 and 0.8.'},
  {ask:'Counting in hundredths, find the first number that is bigger than 0.7.',tool:hand({mode:'slide',min:0.6,max:0.8,step:0.01,value:0.65}),done:hand({mode:'slide',min:0.6,max:0.8,step:0.01,value:0.71}),yes:'0.71 is just to the right of 0.7. But 0.65 is to the left, so more digits does not mean bigger.',hint:'Bigger numbers are further to the right. Move 1 small step past 0.7.'},
  {ask:'Put these in order, smallest first.',tool:hand({mode:'order',cards:['1.5','0.98','1.45','1.09'],ends:['smallest','biggest']}),done:hand({mode:'order',cards:['0.98','1.09','1.45','1.5'],ends:['smallest','biggest']}),yes:'You compare ones first, then tenths. 1.45 has 4 tenths and 1.5 has 5 tenths, so 1.5 is bigger.',hint:'Look at the ones first. If they match, look at the tenths.'}],
 outcome:'say which of two decimals is bigger and put decimals in order',
 warm:{link:'To compare decimals, you need to link tenths and hundredths.',ask:'How many hundredths make 1 tenth?',answer:'10',clue:'Count the small squares in 1 row of a square with 100 small squares.',then:'1 row has 10 small squares, so 10 hundredths make 1 tenth.',tool:{kind:'hundred',shaded:10,hideValue:true}},
 predict:{ask:'Mia jumped 2.4 m. Ken jumped 2.35 m. Who jumped further?',right:'Mia',wrong:'Ken',why:'Both have 2 ones. Mia has 4 tenths but Ken has only 3 tenths. More digits does not mean a bigger number.',look:'Compare the biggest place first. Move right only when the digits are the same.',goal:'compare and order decimals'},
 guide:{title:'Compare place by place',setup:'Mia jumped 2.4 m. Ken jumped 2.35 m. Who jumped further?',frames:[
  f('Line the numbers up by their places. Ones go under ones, tenths under tenths.',list(['Name','Ones','Tenths','Hundredths'],[['Mia',2,4,''],['Ken',2,3,5]],'The two jumps in metres')),
  f('Start at the ones. Both have 2 ones, so they are tied. Move to the tenths.',list(['Name','Ones','Tenths'],[['Mia',2,4],['Ken',2,3]],'Ones are the same. Now look at tenths.')),
  f('4 tenths is more than 3 tenths. So Mia jumped further. We do not even need the hundredths.',{kind:'fractions',denominators:[10,10],shaded:[4,3],hideValue:true},'2.4 > 2.35'),
  f('You can also write 2.4 as 2.40. Then compare 40 hundredths with 35 hundredths. 40 is more.',list(['Name','Metres'],[['Mia','2.40'],['Ken','2.35']],'A 0 at the end changes nothing'),'2.40 > 2.35')]},
 together:{problem:'Put 3.5, 3.08 and 3.45 in order, smallest first.',tool:list(['Ones','Tenths','Hundredths'],[[3,5,''],[3,0,8],[3,4,5]],'Lined up by place'),steps:[
  {text:'All three have 3 ones, so the ones cannot help. Look at the tenths next.',tool:list(['Number','Ones','Tenths','Hundredths'],[['3.5',3,5,''],['3.08',3,0,8],['3.45',3,4,5]],'Lined up by place')},
  {text:'The smallest number has the fewest tenths.',ask:{prompt:'Which number is the smallest?',answer:'3.08',choices:['3.5','3.08','3.45'],hint:'Look only down the tenths column.',wrong:{'3.5':'3.5 has 5 tenths, the most of all.','3.45':'3.45 has 4 tenths. One number has fewer.'}}},
  {text:'3.08 has no tenths, so it comes first. Two numbers are left.',ask:{prompt:'Which number is the biggest?',answer:'3.5',choices:['3.5','3.45'],hint:'Compare their tenths.',wrong:{'3.45':'45 looks bigger than 5, but 3.5 is 3.50.'}}},
  {text:'3.5 has more tenths than 3.45. So the order is 3.08, 3.45, 3.5.',math:'3.08 < 3.45 < 3.5'}]},
 trap:{story:'Jun writes 4.7 < 4.65. He says, “65 is bigger than 7.”',tool:list(['Number','Ones','Tenths','Hundredths'],[['4.7',4,7,''],['4.65',4,6,5]],'Lined up by place'),right:'He compared the digits after the point as whole numbers.',wrong:[['He should have compared the last digits first.','Start from the biggest place, not the last digit.'],['The longer number is always smaller.','Not always. 4.75 is longer than 4.7 and it is bigger.']],clue:'What is in the tenths place of each number?',fix:'Both have 4 ones. 7 tenths is more than 6 tenths, so 4.7 > 4.65.'},
 explain:{ask:'Explain to a friend why 2.4 is bigger than 2.35.',say:['Both have 2 ones.','2.4 has 4 tenths and 2.35 has 3 tenths.','So 2.4 is bigger, even with fewer digits.'],tool:{kind:'fractions',denominators:[10,10],shaded:[4,3],hideValue:true}}},

'p4s-dec-03':{
 play:[
  {ask:'1 fifth of this bar is shaded. Cut the bar into 10 pieces and keep the same amount.',tool:cut(5,1),done:cut(10,2),yes:'1 fifth is 2 tenths. Tenths can be written as a decimal: 0.2.',hint:'Press More pieces until there are 10. Then check how far the shading should reach.'},
  {ask:'This line goes from 0 to 1. Drag the marker to 3 quarters.',tool:hand({mode:'slide',min:0,max:1,step:0.05,value:0}),done:hand({mode:'slide',min:0,max:1,step:0.05,value:0.75}),yes:'3 quarters lands on 0.75. It is the same as 75 hundredths.',hint:'1 quarter of 100 hundredths is 25 hundredths.'},
  {ask:'Sort these fractions. Which make 0.4 and which make 0.04?',tool:sort(['Equals 0.4','Equals 0.04'],['2/5','4/100','1/25','40/100']),done:sort(['Equals 0.4','Equals 0.04'],['2/5','4/100','1/25','40/100'],[0,1,1,0]),yes:'2 fifths is 40 hundredths, which is 0.4. 1 twenty-fifth is 4 hundredths, which is 0.04.',hint:'Change each fraction into hundredths first.'}],
 outcome:'write a fraction such as 3/20 as a decimal',
 warm:{link:'You will rename fractions in this lesson. Start with one you can see.',ask:'1/5 is the same as how many tenths?',answer:'2',clue:'Look at the strips. How many small parts are as long as 1 fifth?',then:'1/5 = 2/10, so it is 2 tenths.',tool:{kind:'fractions',denominators:[5,10],shaded:[1,0],hideValue:true}},
 predict:{ask:'The strip shows 2 fifths. Is 2/5 the same as 2.5?',right:'No, it is less than 1',wrong:'Yes, use both digits',why:'Only part of one strip is shaded, so the amount is less than 1. But 2.5 is more than 2 wholes.',look:'First change the fraction to tenths or hundredths. Then write the decimal.',goal:'write fractions as decimals'},
 guide:{title:'Rename, then write',setup:'How do we write 2/5 and 3/20 as decimals?',frames:[
  f('This strip shows 2 fifths. A decimal can only count tenths, hundredths and so on. So we need new pieces.',{kind:'fractions',denominators:[5],shaded:[2]}),
  f('Cut each fifth into 2. Now there are 10 parts, and 4 are shaded. 2 fifths is 4 tenths. Write 0.4.',{kind:'fractions',denominators:[5,10],shaded:[2,4]},'2/5 = 4/10 = 0.4'),
  f('Now try 3 twentieths. 20 parts cannot become 10. But cut each part into 5, and there are 100 parts. 15 are shaded.',{kind:'fractions',denominators:[20],shaded:[3],hideValue:true},'3/20 = 15/100'),
  f('15 hundredths are shaded. That is 1 tenth and 5 hundredths. Write 0.15.',{kind:'hundred',shaded:15,hideValue:true},'3/20 = 15/100 = 0.15')]},
 together:{problem:'Write 7/25 as a decimal.',steps:[
  {text:'A decimal needs a bottom number of 10 or 100. 25 fits into 100, so we use hundredths.',tool:{kind:'bar',whole:100,parts:[25,25,25,25]}},
  {text:'4 groups of 25 make 100. So each twenty-fifth is cut into 4.',ask:{prompt:'7/25 is how many hundredths?',answer:'28',hint:'The top and bottom must be multiplied by the same number.',wrong:{'7':'The bottom number grew 4 times, so the top must grow too.','82':'Do not add the same amount. Multiply the top by 4.'}}},
  {text:'So 7/25 is the same as 28/100.',tool:{kind:'hundred',shaded:28,hideValue:true},ask:{prompt:'Write 28 hundredths as a decimal.',answer:'0.28',hint:'Hundredths need two places after the point.',wrong:{'2.8':'That is more than 2 wholes. The fraction is less than 1.','0.028':'That is 28 thousandths.'}}}]},
 trap:{story:'Siti writes 3/5 = 0.35.',tool:{kind:'fractions',denominators:[5],shaded:[3]},right:'She copied the digits instead of renaming the fraction in tenths.',wrong:[['She should have written 3.5.','3.5 is more than 3 wholes. 3 fifths is less than 1 whole.'],['She should have written 5.3.','5.3 just swaps the digits. It is more than 5 wholes.']],clue:'How many tenths is 3 fifths?',fix:'Cut each fifth into 2. 3/5 = 6/10 = 0.6.'},
 explain:{ask:'Explain to a friend how to write 2 fifths as a decimal.',say:['A decimal counts tenths.','I cut each fifth into 2, so 2 fifths is 4 tenths.','I write 4 tenths as 0.4.'],tool:{kind:'fractions',denominators:[5,10],shaded:[2,4]}}},

'p4s-dec-04':{
 play:[
  {ask:'Drag the marker to 3.68. Which tenth lights up?',tool:hand({mode:'slide',min:3.6,max:3.7,step:0.01,value:3.61,snap:.1}),done:hand({mode:'slide',min:3.6,max:3.7,step:0.01,value:3.68,snap:.1}),yes:'3.7 lights up. 3.68 is past the middle, so to 1 decimal place it is 3.7.',hint:'3.68 is near the right end of the line.'},
  {ask:'Find the first number where 3.7 lights up instead of 3.6.',tool:hand({mode:'slide',min:3.6,max:3.7,step:0.01,value:3.62,snap:.1}),done:hand({mode:'slide',min:3.6,max:3.7,step:0.01,value:3.65,snap:.1}),yes:'The light changes at 3.65, exactly halfway. From halfway on, we round up.',hint:'Move slowly and watch for the light to jump across.'},
  {ask:'Round each number to 1 decimal place.',tool:sort(['Rounds to 8.1','Rounds to 8.2'],['8.06','8.15','8.14','8.249']),done:sort(['Rounds to 8.1','Rounds to 8.2'],['8.06','8.15','8.14','8.249'],[0,1,0,1]),yes:'Only the digit after the tenths decided each one. 5 or more goes up.',hint:'Look at the second digit after the point.'}],
 outcome:'round a decimal to a whole number, 1 decimal place or 2 decimal places',
 warm:{link:'Rounding decimals works like rounding whole numbers.',ask:'Round 372 to the nearest 100.',answer:'400',clue:'372 is between two hundreds. Which hundred is nearer?',then:'372 is 28 away from 400 and 72 away from 300, so it rounds to 400.'},
 predict:{ask:'2.7384 is between 2.73 and 2.74. Which one is nearer?',right:'2.74',wrong:'2.73',why:'The halfway point is 2.735. 2.7384 is past halfway, so it is nearer to 2.74. Just cutting off digits gives the wrong end.',look:'Find the two answers it could be. Then check which side of halfway it is.',goal:'round decimals to the place asked for'},
 guide:{title:'Which end is nearer?',setup:'Round 2.7384 to 2 decimal places.',frames:[
  f('2 decimal places means we stop at hundredths. 2.7384 lies between 2.73 and 2.74.',{kind:'line',min:2.73,max:2.74,start:2.73,jumps:[],step:.001,mark:2.7384}),
  f('Halfway is 2.735. Our number is past halfway, on the 2.74 side.',{kind:'line',min:2.73,max:2.74,start:2.735,jumps:[],step:.001,mark:2.7384}),
  f('So 2.7384 rounds to 2.74. Quick check: look at the next digit, the 8. It is 5 or more, so round up.',list(['Ones','Tenths','Hundredths','Next digit'],[[2,7,3,8]],'Only the next digit decides'),'2.7384 ≈ 2.74'),
  f('What about 4.85, to 1 decimal place? It is exactly halfway between 4.8 and 4.9. We round up to 4.9.',{kind:'line',min:4.8,max:4.9,start:4.8,jumps:[],step:.01,mark:4.85},'4.85 ≈ 4.9')]},
 together:{problem:'Round 7.4629 to 1 decimal place.',steps:[
  {text:'1 decimal place means we stop at tenths. So the answer is 7.4 or 7.5.',tool:{kind:'line',min:7.4,max:7.5,start:7.4,jumps:[],step:.01,mark:7.4629}},
  {text:'Only the digit just after the tenths decides.',ask:{prompt:'Which digit do we check?',answer:'6',choices:['4','6','9'],hint:'Find the tenths digit. Then look one place to the right.',wrong:{'4':'That is the tenths digit, the place we stop at.','9':'The last digit is too far away. Look just after the tenths.'}}},
  {text:'The next digit is 6, which is 5 or more.',ask:{prompt:'What is 7.4629 to 1 decimal place?',answer:'7.5',hint:'Choose between the two tenths around the number.',wrong:{'7.4':'The next digit is 5 or more, so go up.','7.46':'That has 2 decimal places. We need only 1.'}}},
  {text:'It rounds to 7.5, because 7.4629 is past the halfway point 7.45.',math:'7.4629 ≈ 7.5'},
  {text:'For the nearest whole number, only the tenths digit decides. 7.4629 lies between 7 and 8.',ask:{prompt:'What is 7.4629 to the nearest whole number?',answer:'7',hint:'Look at the digit just after the ones. Is it 5 or more?',wrong:{'8':'Do not use the 7.5 you got before. Look at the tenths digit of 7.4629, which is 4.','7.5':'That has 1 decimal place. A whole number has none.'}}}]},
 trap:{story:'Ben rounds 3.2449 to 2 decimal places. He changes it to 3.245 first, then to 3.25.',tool:{kind:'line',min:3.24,max:3.25,start:3.245,jumps:[],step:.001,mark:3.2449},right:'He rounded twice. Only the digit just after the hundredths should decide.',wrong:[['He should have started with the last digit every time.','Changing digit by digit is exactly what pushed the number too far.'],['He should always round down.','We round up when the next digit is 5 or more.']],clue:'On the line, is 3.2449 before or after the halfway point 3.245?',fix:'Look once at the digit after the hundredths. It is 4, so 3.2449 ≈ 3.24.'},
 explain:{ask:'Explain to a friend how to round 2.7384 to 2 decimal places.',say:['It is between 2.73 and 2.74.','The next digit is 8, which is 5 or more.','So it rounds to 2.74.'],tool:{kind:'line',min:2.73,max:2.74,start:2.73,jumps:[],step:.001,mark:2.7384}}},

'p4s-dec-05':{
 play:[
  {ask:'The blocks show 1.2. Add 0.05.',tool:blocks([1,.1,.01],[1,2,0]),done:blocks([1,.1,.01],[1,2,5]),yes:'0.05 goes with the hundredths, so the total is 1.25. You add each digit in its own place.',hint:'0.05 has no tenths. Which pile takes the 5?'},
  {ask:'The blocks show 0.8. Add 0.4, then swap 10 tenths if you can.',tool:blocks([1,.1,.01],[0,8,0]),done:blocks([1,.1,.01],[1,2,0]),yes:'12 tenths became 1 one and 2 tenths. So 0.8 and 0.4 make 1.2.',hint:'Add 4 tenths first. Then look for a Swap button.'},
  {ask:'The blocks show 2. Take away 0.35.',tool:blocks([1,.1,.01],[2,0,0]),done:blocks([1,.1,.01],[1,6,5]),yes:'2 is the same as 2.00. After breaking blocks you could take 0.35, leaving 1.65.',hint:'Break 1 one into tenths, then 1 tenth into hundredths.'}],
 outcome:'add and subtract decimals in columns, with every place lined up',
 warm:{link:'Decimal columns work like whole number columns. Try one with regrouping.',ask:'What is 260 + 158?',answer:'418',clue:'Add the ones, then the tens, then the hundreds. 10 tens make 1 hundred.',then:'260 + 158 = 418.'},
 predict:{ask:'To add 2.6 kg and 1.58 kg, which digit goes under the 6?',right:'5',wrong:'8',why:'The 6 and the 5 are both tenths. The 8 is hundredths, so it cannot be added to tenths.',look:'Put the decimal points in one straight line before you start.',goal:'add and subtract decimals'},
 guide:{title:'Points in one line',setup:'One bag holds 2.6 kg of rice. Another holds 1.58 kg. How much rice is there altogether?',frames:[
  f('Line up the points. Then ones sit under ones and tenths under tenths. Write 2.6 as 2.60.',list(['','Ones','.','Tenths','Hundredths'],[['bag 1',2,'.',6,0],['bag 2',1,'.',5,8]],'Masses in kg')),
  f('Start at the right. 0 hundredths and 8 hundredths make 8 hundredths.',list(['','Ones','.','Tenths','Hundredths'],[['bag 1',2,'.',6,0],['bag 2',1,'.',5,8],['total','','.','',8]],'Add the hundredths')),
  f('6 tenths and 5 tenths make 11 tenths. Regroup 10 tenths as 1 one. 1 tenth stays.',list(['','Ones','.','Tenths','Hundredths'],[['carry',1,'','',''],['bag 1',2,'.',6,0],['bag 2',1,'.',5,8],['total','','.',1,8]],'Regroup the tenths'),'0.6 + 0.5 = 1.1'),
  f('Now add the ones: 2 and 1 and the 1 regrouped make 4. There are 4.18 kg of rice.',list(['','Ones','.','Tenths','Hundredths'],[['bag 1',2,'.',6,0],['bag 2',1,'.',5,8],['total',4,'.',1,8]],'Total mass in kg'),'2.60 + 1.58 = 4.18')]},
 together:{problem:'A jug holds 5.2 litres of water. 1.75 litres are poured out. How much water is left?',steps:[
  {text:'Write 5.2 as 5.20, so that both numbers have hundredths. Keep the points in one line.',tool:list(['','Ones','.','Tenths','Hundredths'],[['jug',5,'.',2,0],['poured out',1,'.',7,5]],'Litres')},
  {text:'We cannot take 5 hundredths from 0. So change 1 tenth into hundredths.',ask:{prompt:'How many hundredths do we get from 1 tenth?',answer:'10',hint:'Think of the small squares in 1 row of a hundred square.',wrong:{'1':'A tenth is bigger than a hundredth. It is worth more than 1 of them.','100':'100 hundredths make 1 whole, not 1 tenth.'}}},
  {text:'Now finish the columns, from right to left.',ask:{prompt:'How many litres are left?',answer:'3.45',hint:'After regrouping there is 1 tenth left, so change 1 one into tenths.',wrong:{'4.55':'Check each column. Did you take the smaller digit from the bigger one?','6.95':'The water was poured out, so subtract.'}}},
  {text:'There are 3.45 litres left. Check by adding it to the water poured out.',math:'3.45 + 1.75 = 5.20'}]},
 trap:{story:'Kai adds 4.5 + 0.32. He lines up the last digits and gets 0.77.',tool:draw('Kai’s working: 4.5 and 0.32 lined up on the right, with the total 0.77.',[...['','4','.','5'].map((t,i):FigureItem=>({k:'text',at:[i,2],t})),...[...'0.32'].map((t,i):FigureItem=>({k:'text',at:[i,1],t})),...[...'0.77'].map((t,i):FigureItem=>({k:'text',at:[i,-.2],t})),{k:'text',at:[-1,1],t:'+'},{k:'line',p:[[-1.4,.4],[3.4,.4]]}]),right:'He lined up the last digits, not the points.',wrong:[['He should have subtracted.','The question asks him to add. The slip is in how he placed the digits.'],['He should have left out the 0.','The 0 shows there are no ones. Removing it does not fix the columns.']],clue:'The answer is smaller than 4.5. Can that happen when you add?',fix:'Write 4.50 above 0.32 with the points in line. The total is 4.82.'},
 explain:{ask:'Explain to a friend why we line up the decimal points.',say:['Lined up points put the same places in the same column.','Then I add tenths to tenths and hundredths to hundredths.','I can write a 0 to fill an empty place.'],tool:list(['Ones','.','Tenths','Hundredths'],[[2,'.',6,0],[1,'.',5,8]],'Points in one line')}},

'p4s-dec-06':{
 play:[
  {ask:'The blocks show 0.24. Make 3 lots of 0.24, then swap where you can.',tool:blocks([1,.1,.01],[0,2,4]),done:blocks([1,.1,.01],[0,7,2]),yes:'3 times 0.24 is 0.72. 10 of the hundredths became 1 more tenth.',hint:'3 lots need 3 times as many tenths and 3 times as many hundredths.'},
  {ask:'The blocks show 1.2. Share it among 4 friends. Leave only 1 share on the mat.',tool:blocks([1,.1,.01],[1,2,0]),done:blocks([1,.1,.01],[0,3,0]),yes:'1.2 is 12 tenths, so each friend gets 3 tenths, or 0.3.',hint:'Break the one into tenths. How many tenths are there altogether?'},
  {ask:'The blocks show 0.92. Share it among 4. Leave only 1 share.',tool:blocks([1,.1,.01],[0,9,2]),done:blocks([1,.1,.01],[0,2,3]),yes:'Each share is 0.23. The 1 tenth left over became 10 hundredths to share.',hint:'Share the tenths first. Change the tenth left over into hundredths.'}],
 outcome:'multiply or divide a decimal with 2 decimal places by a 1-digit number',
 warm:{link:'Sharing decimals uses the sharing you already know.',ask:'What is 852 ÷ 6?',answer:'142',clue:'Share the 8 hundreds first. Change what is left into tens.',then:'852 ÷ 6 = 142.'},
 predict:{ask:'7 children share 9 ones. Each gets 1. What do we do with the 2 ones left?',right:'Change them to tenths',wrong:'Call them the answer',why:'2 ones are 20 tenths, and tenths can still be shared. Stopping early loses part of the amount.',look:'Work from the biggest place. Change what is left into the next smaller place.',goal:'multiply and divide decimals'},
 guide:{title:'Share one place at a time',setup:'7 equal pieces of rope are cut from 9.45 m. How long is each piece?',frames:[
  f('Share 9.45 into 7 equal parts. Start with the 9 ones. Each part gets 1 one, and 2 ones are left.',{kind:'place',digits:[4,5],wholes:9,hideValue:true},'9 = 7 × 1 + 2'),
  f('Change the 2 ones into 20 tenths. With the 4 tenths, we have 24 tenths. Each part gets 3 tenths. 3 tenths are left.',list(['Share','Each part gets','Left over'],[['9 ones','1 one','2 ones'],['24 tenths','3 tenths','3 tenths']],'Ones first, then tenths'),'24 = 7 × 3 + 3'),
  f('Change 3 tenths into 30 hundredths. With 5 more, that is 35 hundredths. Each part gets 5.',list(['Share','Each part gets','Left over'],[['9 ones','1 one','2 ones'],['24 tenths','3 tenths','3 tenths'],['35 hundredths','5 hundredths','none']],'Then hundredths'),'35 = 7 × 5'),
  f('Each piece gets 1 one, 3 tenths and 5 hundredths. That is 1.35 m.',{kind:'place',digits:[3,5],wholes:1},'9.45 ÷ 7 = 1.35'),
  f('Check by multiplying. 7 times 135 hundredths makes 945 hundredths. That is 9.45 m, the whole rope.',{kind:'bar',whole:9.45,parts:[1.35,1.35,1.35,1.35,1.35,1.35,1.35]},'1.35 × 7 = 9.45')]},
 together:{problem:'4 friends share the cost of a $14.56 gift equally. How much does each pay?',steps:[
  {text:'Start with the 14 ones. Each friend pays 3 dollars, and 2 ones are left.',math:'14 = 4 × 3 + 2',tool:{kind:'place',digits:[5,6],wholes:3,hideValue:true}},
  {text:'Change the 2 ones left into tenths. Add the 5 tenths that are already there.',ask:{prompt:'How many tenths are there to share now?',answer:'25',hint:'1 one is 10 tenths.',wrong:{'7':'Change the ones into tenths before adding.','205':'2 ones make 20 tenths, not 200.'}}},
  {text:'Each friend gets 6 tenths, and 1 tenth is left. With the 6 hundredths, that is 16 hundredths. Each gets 4.',math:'16 ÷ 4 = 4'},
  {text:'Put the ones, tenths and hundredths together.',ask:{prompt:'How many dollars does each friend pay?',answer:'3.64',hint:'Use the ones, then the tenths, then the hundredths each friend received.',wrong:{'364':'Remember the decimal point. 3 is the number of ones.','36.4':'The 3 stands for ones, not tens.'}}},
  {text:'Multiplying uses the same places. A bow costs $2.45, and Ana buys 3 bows. Start with the hundredths.',ask:{prompt:'How many dollars do the 3 bows cost?',answer:'7.35',hint:'3 lots of 5 hundredths make 15 hundredths. Regroup 10 of them as 1 tenth.',wrong:{'6.25':'Regroup as you go. Add the extra tenths and ones to the next place.','735':'Keep the decimal point. The answer is in dollars and cents.'}}}]},
 trap:{story:'Nora works out 12.18 ÷ 6 and writes 2.3.',tool:{kind:'place',digits:[1,8],wholes:12,hideValue:true},right:'She left out the 0 in the tenths place.',wrong:[['She should have started from the hundredths.','Division starts with the biggest place. She did that correctly.'],['She should multiply 12.18 by 6.','Sharing into 6 parts makes each part smaller, so we divide.']],clue:'Can 1 tenth be shared among 6? What should be written in the tenths place?',fix:'Each gets 2 ones. 1 tenth cannot be shared, so write 0 tenths. 18 hundredths ÷ 6 = 3 hundredths. The answer is 2.03.'},
 explain:{ask:'Teach a friend what to do with the ones that are left when sharing a decimal.',say:['I change each one left into 10 tenths.','I add the tenths already there and share again.','I do the same from tenths to hundredths.'],tool:{kind:'place',digits:[4,5],wholes:9}}},

'p4s-dec-07':{
 play:[
  {ask:'2 ones must be shared among 4. Leave only 1 share on the mat.',tool:blocks([1,.1,.01],[2,0,0]),done:blocks([1,.1,.01],[0,5,0]),yes:'2 ones are 20 tenths, so each share is 5 tenths, or 0.5. A small number can be shared too.',hint:'Think of the 2 ones as tenths. How many tenths is that?'},
  {ask:'Now share 3 ones among 4. Leave only 1 share.',tool:blocks([1,.1,.01],[3,0,0]),done:blocks([1,.1,.01],[0,7,5]),yes:'Each share is 0.75. When tenths were left over, you went on into hundredths.',hint:'30 tenths give 7 tenths each. Change the 2 tenths left into hundredths.'},
  {ask:'17 shared by 3 is 5.6666… and the 6s never stop. Drag to the answer to 2 decimal places.',tool:hand({mode:'slide',min:5.6,max:5.7,step:0.01,value:5.6}),done:hand({mode:'slide',min:5.6,max:5.7,step:0.01,value:5.67}),yes:'5.67 is nearest. The third digit is 6, so the hundredths go up by 1.',hint:'Is 5.666 nearer to 5.66 or to 5.67?'}],
 outcome:'keep dividing past the decimal point and round the answer',
 warm:{link:'First, share a number that leaves nothing over.',ask:'What is 92 ÷ 4?',answer:'23',clue:'Share the 9 tens first. Change what is left into ones.',then:'92 ÷ 4 = 23.'},
 predict:{ask:'20 litres of juice go equally into 7 jugs. Each jug gets 2 litres. Can we share the rest?',right:'Yes, use smaller units',wrong:'No, 6 cannot be shared by 7',why:'The 6 litres left can be changed into 60 tenths, and 60 tenths can be shared among 7.',look:'Write zeros after the point and keep sharing, one place further than you need.',goal:'divide to get a decimal answer and round it'},
 guide:{title:'Go one place further',setup:'20 litres of juice are shared equally into 7 jugs. How much is in each jug, to 2 decimal places?',frames:[
  f('Each jug gets 2 litres. That uses 14 litres. 6 litres are left, so we are not done.',{kind:'bar',whole:20,parts:[14,6],labels:['2 litres in each jug','left']},'20 = 7 × 2 + 6'),
  f('Change the 6 litres into 60 tenths. Each jug gets 8 tenths. 4 tenths are left.',list(['Share','Each jug gets','Left over'],[['20 ones','2 ones','6 ones'],['60 tenths','8 tenths','4 tenths']],'Keep sharing'),'60 = 7 × 8 + 4'),
  f('We want 2 places, so work out 3. 40 hundredths give 5 each, with 5 left. 50 thousandths give 7 each.',list(['Share','Each jug gets','Left over'],[['40 hundredths','5 hundredths','5 hundredths'],['50 thousandths','7 thousandths','1 thousandth']],'One place more than we need'),'20 ÷ 7 = 2.857…'),
  f('Now round 2.857 to 2 decimal places. The third digit is 7, so round up. Each jug gets about 2.86 litres.',{kind:'line',min:2.85,max:2.86,start:2.85,jumps:[],step:.001,mark:2.857},'2.857 ≈ 2.86')]},
 together:{problem:'Calculate 25 ÷ 6, rounded to 2 decimal places.',steps:[
  {text:'6 goes into 25 four times, with 1 left. That 1 becomes 10 tenths.',math:'25 = 6 × 4 + 1'},
  {text:'Share the 10 tenths: each gets 1 tenth, 4 are left. Then share 40 hundredths.',ask:{prompt:'How many whole hundredths does each of the 6 get from 40?',answer:'6',hint:'Count in sixes without going past 40.',wrong:{'7':'7 sixes are more than 40.'}}},
  {text:'So far we have 4.16, with 4 hundredths left. 40 thousandths give 6 more, so the answer starts 4.166.',math:'25 ÷ 6 = 4.166…'},
  {text:'Now round using the third decimal place.',ask:{prompt:'What is 25 ÷ 6 to 2 decimal places?',answer:'4.17',hint:'Look at the digit after the hundredths. Is it 5 or more?',wrong:{'4.16':'That just cuts off the rest. The next digit is 6, so round up.','4.2':'That is 1 decimal place. We need 2.'}}}]},
 trap:{story:'Devi works out 23 ÷ 3 to 2 decimal places. She writes 7.66.',tool:{kind:'line',min:7.66,max:7.67,start:7.66,jumps:[],step:.001,mark:7.667},right:'She stopped without using the next digit to round.',wrong:[['She should have written 7 remainder 2.','The question asks for a decimal answer, so keep sharing.'],['She should have rounded down to 7.60.','7.666… is far past 7.60. Round to the nearest hundredth.']],clue:'Keep sharing one more place. What digit comes third?',fix:'23 ÷ 3 = 7.666… The third digit is 6, so round up to 7.67.'},
 explain:{ask:'Explain to a friend why you work out 3 decimal places to give 2.',say:['The third digit tells me which way to round.','If it is 5 or more, I round up.','If it is less than 5, the second digit stays.']}},

'p4s-dec-08':{
 play:[
  {ask:'4 tenths of the bar are shaded. Show the same amount with 5 bigger pieces.',tool:cut(10,4),done:cut(5,2),yes:'0.4 is 4 tenths, and also 2 fifths. Fifths are the simpler name.',hint:'Each fifth is as long as 2 tenths.'},
  {ask:'Show 0.75 using as few pieces as you can.',tool:cut(10,0),done:cut(4,3),yes:'0.75 is 3 quarters. 75 hundredths can be grouped into 25s.',hint:'0.75 is 75 hundredths. How many 25s make 75, and how many make 100?'},
  {ask:'Sort these fractions. Which make 0.2 and which make 0.02?',tool:sort(['Equals 0.2','Equals 0.02'],['1/50','1/5','20/100','2/100']),done:sort(['Equals 0.2','Equals 0.02'],['1/50','1/5','20/100','2/100'],[1,0,0,1]),yes:'0.2 is 2 tenths, or 1 fifth. 0.02 is 2 hundredths, or 1 fiftieth.',hint:'Change each fraction into hundredths.'}],
 outcome:'write a decimal as a fraction in simplest form',
 warm:{link:'You will make fractions simpler in this lesson.',ask:'4/10 is the same as how many fifths?',answer:'2',clue:'Join the tenths in pairs. Each pair makes 1 fifth.',then:'4/10 = 2/5, so it is 2 fifths.',tool:{kind:'fractions',denominators:[10,5],shaded:[4,0],hideValue:true}},
 predict:{ask:'45 of these 100 squares are shaded. Which fraction is 0.45?',right:'45/100',wrong:'45/10',why:'0.45 is 45 hundredths. 45 tenths would be more than 4 wholes, but only part of one square is shaded.',look:'Count the places after the point to find the bottom number. Then make the fraction simpler.',goal:'write decimals as fractions'},
 guide:{title:'The last place names the fraction',setup:'Write 0.45 as a fraction in simplest form.',frames:[
  f('0.45 ends in the hundredths place. So it means 45 hundredths. Here are 45 of 100 squares.',{kind:'hundred',shaded:45,hideValue:true},'0.45 = 45/100'),
  f('Can we use bigger pieces? Put the small squares in groups of 5. There are 9 shaded groups.',list(['','Small squares','Groups of 5'],[['shaded',45,9],['whole square',100,20]],'Group the squares in fives')),
  f('There are 20 groups in the whole square. So 45 hundredths is the same as 9 twentieths.',list(['','Before','Divide by 5','After'],[['top',45,'45 ÷ 5',9],['bottom',100,'100 ÷ 5',20]],'Do the same to both'),'45/100 = 9/20'),
  f('9 and 20 have no common factor except 1. So this is the simplest form. 0.45 is 9 twentieths.',{kind:'fractions',denominators:[20],shaded:[9]},'0.45 = 9/20')]},
 together:{problem:'Write 0.08 as a fraction in simplest form.',steps:[
  {text:'The 8 is in the hundredths place, so 0.08 means 8 hundredths.',math:'0.08 = 8/100',tool:{kind:'hundred',shaded:8,hideValue:true}},
  {text:'Both 8 and 100 can be shared into groups of 4.',ask:{prompt:'What is the biggest number that divides both 8 and 100?',answer:'4',hint:'Try the factors of 8, from the largest.',wrong:{'2':'2 works, but a bigger number also works.','8':'100 cannot be shared equally into groups of 8.'}}},
  {text:'Divide the top and the bottom by 4.',ask:{prompt:'What is 0.08 in simplest form?',answer:'2/25',hint:'How many groups of 4 are shaded, and how many are in the whole?',wrong:{'4/5':'That is 0.8. Check the place of the 8.'}}},
  {text:'2 groups are shaded out of 25 groups. So 0.08 is 2/25.',math:'8/100 = 2/25'}]},
 trap:{story:'Hana writes 0.06 = 6/10 = 3/5.',tool:{kind:'hundred',shaded:6,hideValue:true},right:'She read the 6 as tenths, but it is in the hundredths place.',wrong:[['She divided by the wrong number.','6 and 10 can both be divided by 2. The slip happened before that.'],['A decimal cannot become a fraction.','Every decimal like this is a number of tenths, hundredths or thousandths.']],clue:'Count the places after the point.',fix:'0.06 = 6/100 = 3/50.'},
 explain:{ask:'Explain to a friend how to turn 0.45 into a fraction.',say:['The last digit is in the hundredths, so I write 45 over 100.','I divide the top and bottom by 5.','I get 9 over 20.'],tool:{kind:'hundred',shaded:45,hideValue:true}}},

'p4s-area-01':{
 play:[
  {ask:'Make a rectangle of 18 squares that is 3 rows high.',tool:squares(8,5,[]),done:squares(8,5,block(8,6,3)),goal:t=>{const s=shape(t);return !!s&&s.full&&s.area===18&&s.down===3;},yes:'Each row has 6 squares, so the length is 6. You found it by sharing 18 into 3 rows.',hint:'Fill the 3 rows evenly, one column at a time.'},
  {ask:'Make a square that uses exactly 16 squares.',tool:squares(8,5,[]),done:squares(8,5,block(8,4,4)),goal:t=>{const s=shape(t);return !!s&&s.full&&s.area===16&&s.down===4;},yes:'The side is 4, because 4 times 4 is 16. A square needs as many rows as columns.',hint:'Which number times itself makes 16?'},
  {ask:'A rectangle has a perimeter of 14 units and a length of 5 units. Make it.',tool:squares(8,5,[]),done:squares(8,5,block(8,5,2)),goal:t=>{const s=shape(t);return !!s&&s.full&&s.across===5&&s.down===2;},yes:'The width is 2. The 2 lengths use 10 units, leaving 4 for the 2 widths.',hint:'Take both lengths away from 14. Share what is left between the 2 widths.'}],
 outcome:'find a missing side of a rectangle or square from its area or perimeter',
 warm:{link:'Area is rows of squares. Start with a missing number in a times fact.',ask:'4 × □ = 32. What number goes in the box?',answer:'8',clue:'Count in fours until you reach 32.',then:'4 × 8 = 32, so the number is 8.'},
 predict:{ask:'A rectangle has an area of 28 cm² and a width of 4 cm. How do we find the length?',right:'28 ÷ 4',wrong:'28 − 4',why:'The 28 squares sit in 4 equal rows, so we share them. Taking away 4 removes only one column.',look:'Ask what was done to the sides to get the number given. Then work backwards.',goal:'find a missing side'},
 guide:{title:'Work backwards to the side',setup:'A rectangle has an area of 28 cm² and a width of 4 cm. What is its length?',frames:[
  f('The area is 28 square centimetres. The width is 4 centimetres. The length is missing.',draw('A rectangle with area 28 square centimetres and width 4 cm.',rectangle(7,4,'?','4 cm','28 cm²'))),
  f('A width of 4 centimetres means 4 rows of 1 centimetre squares. Share the 28 squares into these 4 rows.',{kind:'array',rows:4,cols:7,hideValue:true},'28 ÷ 4 = 7'),
  f('Each row has 7 squares. So the length is 7 centimetres.',draw('A rectangle 7 cm long and 4 cm wide, cut into squares.',[...rectangle(7,4,'7 cm','4 cm'),...grid(7,4)]),'7 × 4 = 28'),
  f('A square has 4 equal sides. If its area is 36, find one number times itself. 6 times 6 is 36, so the side is 6 centimetres.',draw('A square 6 cm by 6 cm, cut into 36 squares.',[...rectangle(6,6,'6 cm','6 cm'),...grid(6,6)]),'6 × 6 = 36')]},
 together:{problem:'A rectangle has a perimeter of 26 cm. Its length is 8 cm. Find its width.',tool:draw('A rectangle with length 8 cm. The width is missing.',rectangle(8,5,'8 cm','?')),steps:[
  {text:'Perimeter goes all the way round: 2 lengths and 2 widths. Take the 2 lengths away first.',tool:draw('A rectangle with two sides of 8 cm.',[...rectangle(8,5,'8 cm','?'),{k:'side',a:[0,5],b:[8,5],t:'8 cm'}])},
  {text:'The two lengths use part of the 26 cm.',ask:{prompt:'How many cm are left for the two widths?',answer:'10',unit:'cm',hint:'Find 2 lengths, then subtract from the perimeter.',wrong:{'18':'That takes away only 1 length. There are 2.','16':'That is the 2 lengths. Now find what is left.'}}},
  {text:'The two widths are equal, so they share what is left.',ask:{prompt:'What is the width?',answer:'5',unit:'cm',hint:'Share the cm that are left between 2 sides.',wrong:{'10':'That is both widths together.'}}},
  {text:'The width is 5 cm. Check by going round the rectangle.',math:'8 + 5 + 8 + 5 = 26'}]},
 trap:{story:'A square has an area of 64 cm². Zack says its side is 64 ÷ 4 = 16 cm.',tool:draw('A square with area 64 square centimetres.',rectangle(8,8,'?','?','64 cm²')),right:'He shared by 4 as if 64 were the perimeter. Area is side times side.',wrong:[['He should multiply 64 by 4.','A side cannot be longer than the number of squares in the whole square.'],['He should halve 64.','Halving gives a rectangle piece, not the side of the square.']],clue:'Would a square with 16 cm sides cover 64 squares or many more?',fix:'Find the number that times itself makes 64. 8 × 8 = 64, so the side is 8 cm.'},
 explain:{ask:'Explain to a friend how to find the length from an area of 28 cm² and a width of 4 cm.',say:['The area is rows of squares.','There are 4 rows, so I share 28 by 4.','The length is 7 cm.'],tool:{kind:'array',rows:4,cols:7,hideValue:true}}},

'p4s-area-02':{
 play:[
  {ask:'This 5 by 4 rectangle has a walk of 18 units round it. Rub out a 2 by 2 corner at the top right.',tool:squares(6,4,block(6,5,4)),done:squares(6,4,block(6,5,4).filter(i=>![3,4,9,10].includes(i))),yes:'The area fell from 20 to 16 squares. Count round the edge: it is still 18 units.',hint:'Tap the 4 shaded squares in the top right corner.'},
  {ask:'Rub out just 1 square, from the middle of the top side. Then count round the edge.',tool:squares(6,4,block(6,5,3)),done:squares(6,4,block(6,5,3).filter(i=>i!==2)),yes:'The walk grew from 16 to 18 units, because a dent adds two new edges. A corner cut does not do that.',hint:'Tap the third square in the top row.'},
  {ask:'Rub out squares to leave 12, but keep the walk round at 16 units.',tool:squares(5,4,block(5,4,4)),done:squares(5,4,block(5,4,4).filter(i=>![2,3,7,8].includes(i))),goal:t=>{const s=shape(t);return !!s&&s.area===12&&s.across===4&&s.down===4&&s.round===16;},yes:'The area became 12, and the perimeter stayed 16. Cutting at corners does not change the walk round.',hint:'You need to rub out 4 squares. Where can you rub without making a dent?'}],
 outcome:'find the area and the perimeter of an L-shape',
 warm:{link:'An L-shape starts as a rectangle. Go round a rectangle first.',ask:'A rectangle is 6 cm long and 4 cm wide. What is its perimeter?',answer:'20',unit:'cm',clue:'Add all 4 sides.',then:'6 + 4 + 6 + 4 = 20 cm.'},
 predict:{ask:'A small corner is cut from a rectangle. Does the perimeter get shorter?',right:'No, it stays the same',wrong:'Yes, it gets shorter',why:'The two new sides of the notch are just as long as the two pieces of edge that were cut off. Only the area gets smaller.',look:'For area, count the space inside. For perimeter, walk along every outside edge.',goal:'find the area and perimeter of L-shapes'},
 guide:{title:'Cut a corner: what changes?',setup:'A 4 cm by 3 cm corner is cut from a 9 cm by 6 cm rectangle. Find the area and perimeter left.',frames:[
  f('The full rectangle was 9 by 6. The dashed corner, 4 by 3, has been cut away.',draw('An L-shape made by cutting a 4 cm by 3 cm corner from a 9 cm by 6 cm rectangle.',[...ell(9,6,4,3,['9 cm','','4 cm','3 cm','','6 cm']),corner(9,6,4,3)])),
  f('For area, take the corner from the big rectangle. 54 take away 12 leaves 42 square centimetres.',draw('The L-shape with the cut corner of area 12 square centimetres.',[...ell(9,6,4,3,['9 cm','','','','','6 cm']),corner(9,6,4,3),{k:'text',at:[3,2],t:'42 cm²'},{k:'text',at:[7,4.5],t:'12 cm²'}]),'9 × 6 − 4 × 3 = 42'),
  f('For perimeter, we need every outside side. The right side is 6 take away 3. The top is 9 take away 4.',draw('All six sides of the L-shape are labelled.',ell(9,6,4,3,['9 cm','3 cm','4 cm','3 cm','5 cm','6 cm']))),
  f('Add all 6 sides. They make 30 centimetres. The full rectangle was also 30. Cutting a corner did not shorten the edge.',draw('The L-shape and its cut corner. The six sides add to 30 cm.',[...ell(9,6,4,3,['9 cm','3 cm','4 cm','3 cm','5 cm','6 cm']),corner(9,6,4,3)]),'9 + 3 + 4 + 3 + 5 + 6 = 30')]},
 together:{problem:'A 5 cm by 4 cm corner is cut from a 12 cm by 9 cm card. Find the area and perimeter of the card left.',tool:draw('An L-shape cut from a 12 cm by 9 cm card.',[...ell(12,9,5,4,['12 cm','','5 cm','4 cm','','9 cm']),corner(12,9,5,4)]),steps:[
  {text:'Start with the whole card. Its area is 108 cm², because 12 × 9 = 108.',math:'12 × 9 = 108'},
  {text:'The corner that was cut away is not part of the card any more.',ask:{prompt:'What is the area of the card left, in cm²?',answer:'88',unit:'cm²',hint:'Find the area of the corner, then subtract it.',wrong:{'99':'5 + 4 is not the area of the corner. Multiply them.','128':'The corner was cut away, so subtract.'}}},
  {text:'Now find the two missing sides.',tool:draw('The L-shape with the top and right sides unknown.',ell(12,9,5,4,['12 cm','?','5 cm','4 cm','?','9 cm'])),ask:{prompt:'What is the perimeter of the card left?',answer:'42',unit:'cm',hint:'The right side is 9 take away 4. The top is 12 take away 5. Then add all 6 sides.',wrong:{'30':'Did you miss the two missing sides? There are 6 sides.'}}},
  {text:'The perimeter is 42 cm, the same as the whole card.',math:'12 + 5 + 5 + 4 + 7 + 9 = 42'}]},
 trap:{story:'A 4 cm square corner is cut from a 10 cm square. Ivy says the perimeter is 40 − 8 = 32 cm.',tool:draw('A 10 cm square with a 4 cm square corner cut off.',[...ell(10,10,4,4,['10 cm','6 cm','4 cm','4 cm','6 cm','10 cm']),corner(10,10,4,4)]),right:'She took away the cut edges but forgot the two new sides of the notch.',wrong:[['She should take away 10 from 40.','Nothing shortens the outside walk. Count each side and add.'],['She should take away the area of the corner.','Area and length are different. Perimeter is only the edge.']],clue:'Add the 6 labelled sides one by one.',fix:'10 + 6 + 4 + 4 + 6 + 10 = 40 cm. The perimeter is still 40 cm.'},
 explain:{ask:'Explain to a friend why cutting a corner changes the area but not the perimeter.',say:['The corner takes some space away, so the area is smaller.','The notch has two new sides.','They are as long as the edges that were cut, so the walk round is the same.'],tool:draw('A rectangle with a corner cut away.',[...ell(9,5,3,2,[]),corner(9,5,3,2)])}},

'p4s-angle-01':{
 play:[
  {ask:'An ant starts at D, turns at corner E and walks out to F. Put the letters in the order it passes them.',tool:hand({mode:'order',cards:['E','F','D'],ends:['start','finish']}),done:hand({mode:'order',cards:['D','E','F'],ends:['start','finish']}),yes:'The ant traced angle DEF. The corner, E, is in the middle.',hint:'It starts at one end, goes through the corner, then goes to the other end.'},
  {ask:'Two arms meet at N and end at M and P. Which names fit this angle?',tool:sort(['Fits','Does not fit'],['MNP','NMP','PNM','MPN']),done:sort(['Fits','Does not fit'],['MNP','NMP','PNM','MPN'],[0,1,0,1]),yes:'MNP and PNM both fit. Either end can come first, but N must be in the middle.',hint:'Where is the corner? Check which letter sits in the middle of each name.'},
  {ask:'Now measure. One arm lies on 0. Turn the other arm until it points at 70.',tool:turn(20),done:turn(70),goal:t=>t.kind==='geometry'&&t.a===70,yes:'This angle is 70 degrees. It is a little less than a square corner, which is 90.',hint:'Follow the numbers up from 0 until the arm reaches 70.'}],
 outcome:'name an angle with three letters and read its size on a protractor',
 warm:{link:'An angle is a turn between two lines. Think of a square corner.',ask:'How many degrees are in a right angle?',answer:'90',clue:'It is a quarter of a full turn of 360 degrees.',then:'A quarter of 360 is 90, so a right angle is 90 degrees.'},
 predict:{ask:'The two arms meet at Q and end at P and R. Which name fits this angle?',right:'angle PQR',wrong:'angle QPR',why:'The corner letter goes in the middle. Angle QPR would put the corner at P, where the arms do not meet.',look:'Find the corner and the two arms first. The corner letter goes in the middle, and measuring starts at the arm on 0.',goal:'name angles and read their size'},
 guide:{title:'Name it, then measure it',setup:'How do we name an angle, and how do we find its size?',frames:[
  f('These arms meet at Q, the corner. Trace from P to Q to R. We call this angle PQR, or angle RQP.',draw('An angle with arms QP and QR meeting at Q.',rays('Q',[['P',70],['R',0]],[0,1])),'∠PQR = ∠RQP'),
  f('With a third arm, Q has 3 angles, so 1 letter is not enough. The small lower angle is angle SQR.',draw('The angle between arms QS and QR is marked.',rays('Q',[['P',70],['S',30],['R',0]],[1,2])),'∠SQR'),
  f('To measure an angle, put the centre of the protractor on the corner. Lay one arm along 0.',protractor(130)),
  f('Start at that 0 and count up: 10, 20, 30, and on. The other arm points at 130.',protractor(130),'130°'),
  f('Check that it makes sense. This angle opens wider than a square corner, so it is more than 90 degrees. It cannot be 50.',protractor(130),'130° is more than 90°')]},
 together:{problem:'Arms OA, OB and OC meet at O. Name the angle from OA to OC. Then measure another angle.',tool:draw('Three arms OC, OB and OA from the corner O.',rays('O',[['C',90],['B',35],['A',0]])),steps:[
  {text:'All the angles here have their corner at O, so O goes in the middle of every name.',tool:draw('The angle between OA and OB is marked.',rays('O',[['C',90],['B',35],['A',0]],[2,1])),math:'∠AOB'},
  {text:'We want the angle that goes from arm OA all the way to arm OC.',tool:draw('The angle between OA and OC is marked.',rays('O',[['C',90],['B',35],['A',0]],[2,0])),ask:{prompt:'What is the name of that big angle?',answer:'angle AOC',choices:['angle AOC','angle OAC','angle ACO'],hint:'Trace: one end, then the corner, then the other end.',wrong:{'angle OAC':'That name puts the corner at A.','angle ACO':'That name puts the corner at C.'}}},
  {text:'Now measure a new angle. Its flat arm already lies on 0 of the protractor.',tool:protractor(40),ask:{prompt:'How many degrees is this angle?',answer:'40',hint:'Count up from the 0 on the flat arm to the other arm.',wrong:{'140':'That counts from the far end. Start at the 0 on the arm.','50':'Check which number the arm points at. Count up in tens from 0.'}}}]},
 trap:{story:'Arms from M go to K and to L. Tom names the angle “angle KLM”.',tool:draw('Two arms from M to K and to L.',rays('M',[['K',60],['L',0]],[0,1])),right:'He put the corner letter at the end, not in the middle.',wrong:[['An angle needs only two letters.','Two letters name a line segment. An angle needs end, corner, end.'],['He must always start from L.','Either end can come first. Look at which letter is in the middle.']],clue:'Where do the two arms meet? Where did Tom write that letter?',fix:'The arms meet at M, so the name is angle KML, or angle LMK.'},
 explain:{ask:'Teach a friend how to name an angle and how to measure it.',say:['The corner letter goes in the middle of the name.','I put the protractor centre on the corner and one arm on 0.','I count up from that 0 to the other arm.'],tool:protractor(60)}},
};
export default lessons;
