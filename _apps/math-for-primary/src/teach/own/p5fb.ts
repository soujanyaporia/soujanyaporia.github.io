import type {FigureItem,Fill} from '../../primary/library/figure';
import type {Tool} from '../model';
import {f,draw,list,box,hand,type OwnLessons} from './types';

type Row=[parts:number,on:number,fill?:Fill];
/** Equal strips one under another, each cut into equal pieces with the first `on` coloured. */
const strips=(label:string,rows:Row[])=>draw(label,rows.flatMap(([n,on,fill='a'],r):FigureItem[]=>Array.from({length:n},(_,i):FigureItem=>({k:'poly',p:box(i*20/n,-r*4,20/n,2.6),fill:i<on?fill:'paper'}))));
/** A sheet cut into columns and rows. The first `c` columns are chosen; of those, the bottom `r` rows are kept. */
const sheet=(label:string,cols:number,rows:number,c:number,r:number)=>draw(label,Array.from({length:cols*rows},(_,i):FigureItem=>{const x=i%cols,y=Math.floor(i/cols);return {k:'poly',p:box(x*3,y*3,3,3),fill:x<c?(y<r?'a':'b'):'paper'};}));
/** Hundred squares side by side. Each fills whole columns of 10 first, so tenths are easy to see. */
const hundreds=(label:string,all:[on:number,name:string][])=>draw(label,all.flatMap(([on,name],g):FigureItem[]=>[...Array.from({length:100},(_,i):FigureItem=>({k:'poly',p:box(g*14+Math.floor(i/10),9-i%10,1,1),fill:i<on?'a':'paper',thin:true})),{k:'text',at:[g*14+5,-1.6],t:name}]));
/** A time line with named moments and the jumps between them. */
const timeline=(label:string,marks:[at:number,name:string][],jumps:[from:number,to:number,name:string][])=>draw(label,[{k:'line',p:[[0,0],[30,0]]},...marks.flatMap(([at,name]):FigureItem[]=>[{k:'line',p:[[at,-.7],[at,.7]]},{k:'text',at:[at,-2.2],t:name}]),...jumps.flatMap(([a,b,name]):FigureItem[]=>[{k:'line',p:[[a,.9],[(a+b)/2,3.4],[b,.9]],arrow:true},{k:'text',at:[(a+b)/2,5],t:name}])]);
/** A rectangle drawn in unit squares, with its two side lengths. */
const tiles=(label:string,w:number,h:number,wide:string,tall:string,inside=true)=>draw(label,[...(inside?Array.from({length:w*h},(_,i):FigureItem=>({k:'poly',p:box(i%w,Math.floor(i/w),1,1),fill:'c',thin:true})):[{k:'poly',p:box(0,0,w,h),fill:'none'} as FigureItem]),{k:'side',a:[0,0],b:[w,0],t:wide,flip:true},{k:'side',a:[0,0],b:[0,h],t:tall}]);

/** The shaded squares of a grid, if they make one solid rectangle: its width and height. */
const solid=(t:Tool):[number,number]|null=>{if(t.kind!=='hands'||t.mode!=='grid'||!t.on.length)return null;const xs=t.on.map(i=>i%t.w),ys=t.on.map(i=>Math.floor(i/t.w)),w=Math.max(...xs)-Math.min(...xs)+1,h=Math.max(...ys)-Math.min(...ys)+1;return w*h===t.on.length?[w,h]:null;};
const shaded=(n:number)=>(t:Tool)=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===n;
const firstN=(n:number)=>Array.from({length:n},(_,i)=>i);
const block=(gridW:number,w:number,h:number)=>Array.from({length:w*h},(_,i)=>Math.floor(i/w)*gridW+i%w);
const hundredGrid=(on:number[])=>hand({mode:'grid',w:10,h:10,on});

const DEC=['Ones','.','Tenths','Hundredths'];
const TH=['Tens','Ones','.','Tenths','Hundredths','Thousandths'];

const lessons:OwnLessons={
 'p5f-frac-07':{
  outcome:'multiply a fraction by a whole number and write the answer as a whole or mixed number',
  play:[
   {ask:'Each row is one whole, cut into fifths. Shade 4 lots of 2 fifths.',tool:hand({mode:'grid',w:5,h:3,on:[]}),done:hand({mode:'grid',w:5,h:3,on:firstN(8)}),goal:shaded(8),yes:'4 lots of 2 fifths make 8 fifths. The pieces are still fifths. 8 fifths fill 1 row and 3 more squares.',hint:'Shade 2 squares, then 2 more, until you have 4 lots.'},
   {ask:'Each lot is 3 quarters of a bar. Which numbers of lots fill whole bars exactly?',tool:hand({mode:'sort',bins:['Whole bars only','A part is left'],cards:['2 lots','4 lots','6 lots','8 lots'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Whole bars only','A part is left'],cards:['2 lots','4 lots','6 lots','8 lots'],at:[1,0,1,0]}),yes:'4 lots make 12 quarters, which is 3 wholes. 8 lots make 6 wholes. Every 4 quarters pack into 1 whole.',hint:'Count the quarters: each lot has 3. Can they be put into groups of 4?'},
   {ask:'Which of these are the same as 4 lots of 2 thirds?',tool:hand({mode:'sort',bins:['Same amount','Not the same'],cards:['8/3','8/12','2 2/3','4 2/3'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Same amount','Not the same'],cards:['8/3','8/12','2 2/3','4 2/3'],at:[0,1,0,1]}),yes:'8/3 and 2 2/3 are the same. 8/12 is wrong because thirds do not turn into twelfths.',hint:'Count how many thirds you have in 4 lots. What size is each piece?'}],
  warm:{link:'Lots of a fraction starts with adding the same size pieces.',ask:'What is 2/7 + 2/7?',answer:'4/7',clue:'Both are sevenths. Count how many sevenths.',then:'2 sevenths and 2 sevenths make 4/7.'},
  predict:{ask:'Think of 3 lots of 2 ninths. What size are the pieces in the answer?',right:'Still ninths',wrong:'Twenty-sevenths',why:'We get more pieces, but no piece is cut again. So the bottom number stays the same.',look:'Count the pieces: multiply the top number. The size of each piece does not change.',goal:'multiply a fraction by a whole number'},
  guide:{title:'Count the pieces, then pack them',setup:'Each tray of tarts needs 3/4 of a cup of milk. How much milk do 5 trays need?',frames:[
   f('One tray needs 3 quarters of a cup. Each strip is 1 cup, cut into 4 equal pieces.',strips('One cup strip with 3 of its 4 pieces coloured',[[4,3]]),'3/4'),
   f('5 trays need 5 lots of 3 quarters. That is 15 pieces. Each piece is still a quarter.',strips('Five strips, each with 3 quarters coloured',[[4,3],[4,3],[4,3],[4,3],[4,3]]),'5 × 3/4 = 15/4'),
   f('Now pack the pieces together. Every 4 quarters fill 1 whole cup. We fill 3 cups and have 3 quarters left.',strips('Three full strips and one strip with 3 quarters coloured',[[4,4],[4,4],[4,4],[4,3]]),'15/4 = 3 3/4'),
   f('So 5 trays need 3 and 3 quarters cups. Only the top number was multiplied, because only the number of pieces grew.',list(['Trays','Quarters','Cups'],[['1','3','3/4'],['5','15','3 3/4']],'More pieces of the same size'),'3/4 × 5 = 3 3/4')]},
  together:{problem:'One lap of a path is 7/6 km. Hana walks 3 laps. How far does she walk?',steps:[
   {text:'7/6 km is more than 1 whole kilometre. It is 7 pieces, and each piece is a sixth. We keep the sixths.',tool:strips('One lap: 7 sixths, as one full strip and 1 more sixth',[[6,6],[6,1]])},
   {text:'3 laps means 3 lots of those 7 pieces.',ask:{prompt:'How many sixths does Hana walk?',answer:'21',hint:'3 lots of 7 pieces.',wrong:{'10':'That adds 3 and 7. We need 3 lots of 7.'}}},
   {text:'She walks 21 sixths. Every 6 sixths make 1 whole, so we can pack them.',math:'3 × 7/6 = 21/6'},
   {text:'Now write 21/6 in its simplest form.',ask:{prompt:'How far is it, in km, as a fraction in simplest form?',answer:'7/2',exact:true,unit:'km',hint:'Both 21 and 6 can be divided by 3.',wrong:{'21/18':'The bottom number was multiplied too. The pieces are still sixths.','21/6':'Right amount. Now divide the top and bottom by 3.'}}},
   {text:'7/2 km is 3 and a half km.',math:'7/2 = 3 1/2'}]},
  trap:{story:'Devi works out 3 × 2/7 and writes 6/21.',right:'She multiplied the bottom number too',wrong:[['She should have added 3 and 2','3 lots means 3 times. Adding 3 and 2 counts something else.'],['The answer must be a whole number','3 lots of 2 sevenths do not even fill 1 whole. A fraction is fine.']],clue:'Were the sevenths cut into smaller pieces?',fix:'3 lots of 2 sevenths are 6 sevenths: 6/7.'},
  explain:{ask:'Tell a friend why the bottom number stays the same in 4 × 2/9.',say:['2/9 is 2 pieces, and each is a ninth.','4 lots give 8 pieces.','Each piece is still a ninth, so the answer is 8/9.']}},

 'p5f-frac-08':{
  outcome:'find a fraction of a fraction and say whether the answer grows or shrinks',
  play:[
   {ask:'This sheet has 4 columns. Shade 3 quarters of the sheet.',tool:hand({mode:'grid',w:4,h:3,on:[]}),done:hand({mode:'grid',w:4,h:3,on:[0,1,2,4,5,6,8,9,10]}),goal:shaded(9),yes:'3 quarters of the sheet is 9 of the 12 small squares.',hint:'1 quarter is 1 whole column. How many columns do you need?'},
   {ask:'Now keep only 1 third of the orange part. Unshade the rest.',tool:hand({mode:'grid',w:4,h:3,on:[0,1,2,4,5,6,8,9,10]}),done:hand({mode:'grid',w:4,h:3,on:[0,1,2]}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===3&&t.on.every(i=>i%4<3),yes:'1 third of 3 quarters is 3 squares out of 12. That is 1 quarter of the sheet. A part of a part is smaller.',hint:'There are 9 orange squares. Share them into 3 equal groups and keep one.'},
   {ask:'We take different fractions of 3/4. Which give less than 3/4, and which give more?',tool:hand({mode:'sort',bins:['Less than 3/4','More than 3/4'],cards:['1/2 of 3/4','5/4 of 3/4','2/3 of 3/4','3/2 of 3/4'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Less than 3/4','More than 3/4'],cards:['1/2 of 3/4','5/4 of 3/4','2/3 of 3/4','3/2 of 3/4'],at:[0,1,0,1]}),yes:'1/2 and 2/3 are less than 1 whole, so they give less than 3/4. 5/4 and 3/2 are more than 1 whole, so they give more.',hint:'Look at the first fraction. Is it less than 1 whole or more than 1 whole?'}],
  warm:{link:'A part of a part starts with a part of a group.',ask:'What is 1/3 of 12?',answer:'4',clue:'Share 12 into 3 equal groups.',then:'12 shared into 3 groups is 4 in each.'},
  predict:{ask:'You take half of a quarter of a cake. Is that more or less than a quarter?',right:'Less than a quarter',wrong:'More than a quarter',why:'Half of a piece is only part of that piece. Multiplying by a fraction smaller than 1 makes it smaller.',look:'Draw the first fraction. Then cut that part again and count against the whole.',goal:'multiply two fractions'},
  guide:{title:'Cut across, then count',setup:'Vegetables cover 4/5 of a garden. 2/3 of the vegetable part is carrots. What fraction of the garden is carrots?',frames:[
   f('The garden has 5 equal columns. Vegetables fill 4 of them. That is 4 fifths.',sheet('A garden in 5 columns with 4 columns coloured',5,1,4,1),'4/5'),
   f('Carrots are 2 thirds of the vegetables. Cut into 3 rows. In the vegetable part, 2 rows stay green for carrots.',sheet('4 coloured columns cut into 3 rows; the bottom 2 rows are green for carrots',5,3,4,2),'2/3 of 4/5'),
   f('Now count against the whole garden. It has 15 small pieces. The green carrots cover 8 of them.',sheet('15 equal pieces, 8 of them carrots',5,3,4,2),'2/3 × 4/5 = 8/15'),
   f('Look why it works. The 8 is 2 rows of 4. The 15 is 3 rows of 5. So multiply the tops, then the bottoms.',list(['','Tops','Bottoms'],[['2/3 × 4/5','2 × 4 = 8','3 × 5 = 15']],'Multiply tops, multiply bottoms'),'2/3 × 4/5 = 8/15'),
   f('It works for top-heavy fractions too. 3 halves of 1 fifth is 3 tenths. That is bigger than 1 fifth.',strips('One fifth, and below it three halves of that fifth shown as 3 tenths',[[5,1],[10,3,'b']]),'3/2 × 1/5 = 3/10')]},
  together:{problem:'A recipe uses 3/4 kg of flour. Ben makes 2/5 of the recipe. How much flour does he use?',steps:[
   {text:'We need 2/5 of 3/4. Draw 3/4 first, then cut it into 5 rows. This shows pieces of the whole kilogram.',tool:sheet('4 columns cut into 5 rows; 3 columns chosen and 2 rows of them kept',4,5,3,2),math:'2/5 × 3/4'},
   {text:'First find the size of the small pieces.',ask:{prompt:'How many small pieces make the whole 1 kg?',answer:'20',hint:'Count 5 rows of 4.',wrong:{'9':'Do not add 4 and 5. Every row has 4 pieces.'}}},
   {text:'Ben uses 2 rows from the 3 columns. That is 6 of the small pieces.',math:'2/5 × 3/4 = 6/20'},
   {text:'6/20 can be made simpler.',ask:{prompt:'Write the flour in kg as a fraction in simplest form.',answer:'3/10',exact:true,unit:'kg',hint:'Divide the top and bottom by the same number.',wrong:{'6/20':'That is the right amount. Now divide the top and bottom by 2.','5/9':'Those are added. Multiply the tops and multiply the bottoms.'}}},
   {text:'Ben uses 3/10 kg. It is less than 3/4 kg, as it should be for part of the recipe.'}]},
  trap:{story:'Hafiz works out 2/3 × 1/4 and writes 3/7.',right:'He added the tops and the bottoms',wrong:[['He should have found the same bottom number','That is for adding and taking away. To multiply, no common bottom number is needed.'],['He should have turned 1/4 upside down','We do not turn anything over when we multiply fractions.']],clue:'Is 3/7 smaller than the 1/4 he started with?',fix:'2 × 1 = 2 and 3 × 4 = 12, so the answer is 2/12, which is 1/6.'},
  explain:{ask:'Use a folded paper to teach a friend what 1/2 × 1/3 means.',say:['Fold the paper into thirds and colour 1 third.','Fold it in half the other way.','Half of the coloured third is 1 piece out of 6.','So the answer is 1/6.']}},

 'p5f-frac-09':{
  outcome:'fill in the missing top or bottom number of two equal fractions',
  play:[
   {ask:'The bar shows 1/3. Show the same amount using 6 equal pieces.',tool:hand({mode:'cut',shape:'bar',parts:3,shaded:1}),done:hand({mode:'cut',shape:'bar',parts:6,shaded:2}),yes:'2/6 covers the same length as 1/3. Each third became 2 pieces, so both numbers doubled.',hint:'Make 6 pieces first. Then shade until the orange reaches the same place.'},
   {ask:'The circle shows 3/4. Find another way to show this amount with more pieces.',tool:hand({mode:'cut',shape:'circle',parts:4,shaded:3}),done:hand({mode:'cut',shape:'circle',parts:8,shaded:6}),goal:t=>t.kind==='hands'&&t.mode==='cut'&&t.parts>4&&t.shaded*4===t.parts*3,yes:'Each quarter was cut into the same number of smaller pieces. The top and bottom numbers were multiplied by that number.',hint:'Cut every quarter into 2 pieces. How many pieces is that?'},
   {ask:'Which of these are equal to 2/5?',tool:hand({mode:'sort',bins:['Equal to 2/5','Not equal'],cards:['4/10','4/7','6/15','5/8'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Equal to 2/5','Not equal'],cards:['4/10','4/7','6/15','5/8'],at:[0,1,0,1]}),yes:'4/10 and 6/15 are equal: both numbers were multiplied. 4/7 and 5/8 came from adding, so the amount changed.',hint:'Can you multiply 2 and 5 by the same number to get the card?'}],
  warm:{link:'Equal fractions use times tables.',ask:'6 times what number makes 24?',answer:'4',clue:'Count in sixes until you reach 24.',then:'6 × 4 = 24.'},
  predict:{ask:'Each fifth of a strip is cut into 3. The coloured part was 2 fifths. How many small pieces are coloured now?',right:'6 pieces',wrong:'5 pieces',why:'Each of the 2 coloured fifths becomes 3 pieces. Adding 3 does not match what the cutting does.',look:'Find what one number was multiplied or divided by. Do the same to the other number.',goal:'find missing numbers in equal fractions'},
  guide:{title:'Same cut for top and bottom',setup:'Fill in the box: 3/5 = 9/□.',frames:[
   f('Here is 3 fifths of a ribbon. We want to name the same length with 9 coloured pieces.',strips('A strip cut into 5 with 3 coloured',[[5,3]]),'3/5 = 9/□'),
   f('Cut every fifth into 3. Now 9 small pieces are coloured. The coloured length has not changed.',strips('3 fifths above, and 9 fifteenths below of the same length',[[5,3],[15,9]])),
   f('The whole ribbon was cut too. 5 pieces became 15. So the missing number is 15.',strips('3 fifths above, and 9 fifteenths below of the same length',[[5,3],[15,9]]),'3/5 = 9/15'),
   f('In numbers, 3 became 9 by multiplying by 3. So 5 must also be multiplied by 3. Do not add 6 to both.',list(['','Before','Multiply by','After'],[['Top','3','3','9'],['Bottom','5','3','15']],'Top and bottom change the same way')),
   f('It works backwards too. Turn 8 coloured pieces into 2 bigger ones. 8 was divided by 4, so divide 12 by 4 to get 3 pieces.',strips('8 twelfths above, and 2 thirds below of the same length',[[12,8],[3,2,'b']]),'8/12 = 2/3')]},
  together:{problem:'Fill in the box: 5/6 = □/24.',steps:[
   {text:'This time we know the new bottom number. So look at the bottom first: 6 became 24. This tells us how each sixth was cut.',tool:strips('5 sixths above an empty strip of 24 pieces',[[6,5],[24,0]])},
   {text:'Find the multiplier.',ask:{prompt:'6 was multiplied by what to give 24?',answer:'4',hint:'Think of the 6 times table.',wrong:{'18':'That is the difference. We need the number to multiply by.'}}},
   {text:'Each sixth was cut into 4. The top must change the same way.',ask:{prompt:'What goes in the box?',answer:'20',hint:'Each of the 5 coloured sixths is now 4 pieces.',wrong:{'23':'This adds 18 to 5. Multiply instead.','9':'Multiply 5 by the multiplier. Do not add it.'}}},
   {text:'20 pieces out of 24 cover the same length as 5 sixths.',tool:strips('5 sixths above 20 of 24 pieces',[[6,5],[24,20]]),math:'5/6 = 20/24'}]},
  trap:{story:'Meera fills in 3/4 = □/8 and writes 7.',right:'She added 4 to the top instead of multiplying',wrong:[['The top number never changes','Then the pieces get smaller but the count stays the same, so the amount shrinks.'],['She should have divided by 2','Quarters became eighths, so there are more pieces, not fewer.']],clue:'Draw quarters. Cut each in half. How many pieces are coloured?',fix:'4 was multiplied by 2 to get 8. So 3 is multiplied by 2: the box is 6.'},
  explain:{ask:'Show a friend with a paper strip why 1/2 = 3/6.',say:['Fold the strip in half and colour 1 half.','Cut each half into 3.','Now 3 of the 6 pieces are coloured.','The coloured length is the same.']}},

 'p5f-dec-01':{
  outcome:'say what each digit is worth in a number with up to 3 decimal places',
  play:[
   {ask:'You have 12 hundredths. Swap 10 of them for a bigger block.',tool:hand({mode:'blocks',places:[1,.1,.01],counts:[0,0,12]}),done:hand({mode:'blocks',places:[1,.1,.01],counts:[0,1,2]}),yes:'10 hundredths make 1 tenth. So 12 hundredths is 1 tenth and 2 hundredths, written 0.12.',hint:'Look for the swap button under the hundredths.'},
   {ask:'Make 0.305 with as few blocks as you can.',tool:hand({mode:'blocks',places:[.1,.01,.001],counts:[0,0,0]}),done:hand({mode:'blocks',places:[.1,.01,.001],counts:[3,0,5]}),yes:'3 tenths and 5 thousandths. There are no hundredths, so 0 holds that place.',hint:'Read the digits after the point one at a time. Each has its own column.'},
   {ask:'What is the 7 worth in each number?',tool:hand({mode:'sort',bins:['7 tenths','7 hundredths','7 thousandths'],cards:['0.072','0.713','0.207','1.374'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['7 tenths','7 hundredths','7 thousandths'],cards:['0.072','0.713','0.207','1.374'],at:[1,0,2,1]}),yes:'The same digit 7 has 3 different values. Its place after the point decides.',hint:'Count the places after the point: tenths, then hundredths, then thousandths.'}],
  warm:{link:'Decimals are another way to write tenths.',ask:'Write 3/10 as a decimal.',answer:'0.3',clue:'Put the 3 in the first place after the point.',then:'3 tenths is 0.3.'},
  predict:{ask:'Which is bigger, 1 tenth or 1 thousandth?',right:'1 tenth',wrong:'1 thousandth',why:'A tenth is 1 of 10 pieces. A thousandth is 1 of 1000 pieces, so it is much smaller, even though the word sounds bigger.',look:'Name the place of each digit: tenths, hundredths, then thousandths after the point.',goal:'read decimal places'},
  guide:{title:'Ten times smaller each step',setup:'A seed has a mass of 0.247 g. What is each digit worth?',frames:[
   f('Take 1 gram as a whole square. The first digit after the point is 2. That is 2 tenths, or 2 whole columns.',hundreds('A whole square with 2 columns coloured',[[20,'2 tenths']]),'0.2'),
   f('The next digit is 4. It counts hundredths, the small squares. Colour 4 more small squares.',hundreds('A whole square with 24 small squares coloured',[[24,'0.24']]),'0.2 + 0.04 = 0.24'),
   f('The last digit is 7. Cut 1 small square into 10 tiny strips. Each is a thousandth. Colour 7 of them.',strips('One small square, stretched wide and cut into 10, with 7 coloured',[[10,7,'b']]),'0.007'),
   f('Now read the chart. 2 is worth 2 tenths, 4 is worth 4 hundredths, and 7 is worth 7 thousandths.',list(DEC.concat('Thousandths'),[['0','.','2','4','7']],'0.247'),'0.2 + 0.04 + 0.007 = 0.247')]},
  together:{problem:'What is the value of the 5 and of the 8 in 0.358?',steps:[
   {text:'Put the digits in their places. The 3 comes first after the point, so it is 3 tenths. We name each place in turn.',tool:list(DEC.concat('Thousandths'),[['0','.','3','5','8']],'0.358')},
   {text:'The 5 is in the second place after the point.',ask:{prompt:'What is the 5 worth? Write it as a decimal.',answer:'0.05',hint:'Which column is second after the point?',wrong:{'0.5':'That is 5 tenths. The 5 is one place further right.','5':'That is 5 ones. This 5 is after the point.'}}},
   {text:'The second place is hundredths. The 8 is in the next place.',ask:{prompt:'What is the 8 worth? Write it as a decimal.',answer:'0.008',hint:'The third place after the point is thousandths.',wrong:{'0.08':'That is 8 hundredths. The 8 is in the third place.'}}},
   {text:'So 0.358 is 3 tenths, 5 hundredths and 8 thousandths.',math:'0.3 + 0.05 + 0.008 = 0.358'}]},
  trap:{story:'Jun says the 6 in 0.063 is worth 0.6.',right:'He did not count the 0 that holds the tenths place',wrong:[['The 6 is worth 6 ones','Ones are before the point. This 6 comes after it.'],['The 6 is worth 0.006','That would be the third place. Count the places again.']],clue:'Which place after the point is the 6 in?',fix:'The 0 is in the tenths place, so the 6 is in the hundredths place. It is worth 0.06.'},
  explain:{ask:'Tell a younger child why 0.4 and 0.004 are not the same.',say:['0.4 is 4 tenths.','0.004 is 4 thousandths.','A thousandth is much smaller than a tenth.','The zeros push the 4 into a smaller place.']}},

 'p5f-dec-02':{
  outcome:'compare and order decimals by checking one place at a time',
  play:[
   {ask:'The whole grid is 1. Shade 0.6 of it.',tool:hundredGrid([]),done:hundredGrid(firstN(60)),goal:shaded(60),yes:'0.6 is 6 rows of 10. That is 60 hundredths, so 0.6 and 0.60 are the same amount.',hint:'0.1 is one whole row of 10 squares.'},
   {ask:'Find the smallest number on this line, in hundredths, that is bigger than 0.5.',tool:hand({mode:'slide',min:.4,max:.6,step:.01,value:.42}),done:hand({mode:'slide',min:.4,max:.6,step:.01,value:.51}),yes:'0.51 is just past 0.5, because 51 hundredths is more than 50 hundredths.',hint:'Stop at 0.5 first. Then take the smallest step up.'},
   {ask:'Put these in order, smallest first.',tool:hand({mode:'order',cards:['0.7','0.07','0.705','0.65'],ends:['smallest','biggest']}),done:hand({mode:'order',cards:['0.07','0.65','0.7','0.705'],ends:['smallest','biggest']}),yes:'Compare tenths first: 0 tenths, then 6, then 7. For 0.7 and 0.705, the thousandths settle it.',hint:'Write each with 3 places, such as 0.700, and then compare.'}],
  warm:{link:'Comparing decimals needs the value of each place.',ask:'What is the value of the tenths digit in 0.62?',answer:'0.6',clue:'The tenths digit is the first one after the point.',then:'6 tenths is 0.6.'},
  predict:{ask:'Which is bigger, 0.8 or 0.75?',right:'0.8',wrong:'0.75',why:'0.8 is 80 hundredths and 0.75 is 75 hundredths. More digits do not mean a bigger number.',look:'Line up the points. Compare the ones, then the tenths, then the hundredths.',goal:'compare decimals'},
  guide:{title:'Check one place at a time',setup:'One jug holds 1.5 litres. Another holds 1.28 litres. Which holds more?',frames:[
   f('Line up the points and start on the left. Both have 1 whole litre, so the ones cannot settle it.',list(DEC,[['1','.','5',''],['1','.','2','8']],'Same number of ones'),'1.5 □ 1.28'),
   f('Now look at the parts after the 1 litre. The first jug has 5 tenths. The second has 2 tenths and 8 hundredths.',hundreds('Two hundred squares: 50 squares coloured and 28 squares coloured',[[50,'0.5'],[28,'0.28']])),
   f('5 tenths is more than 2 tenths. We can stop here. The extra 8 hundredths are too small to catch up.',hundreds('Two hundred squares: 50 squares coloured and 28 squares coloured',[[50,'0.5'],[28,'0.28']]),'1.5 > 1.28'),
   f('You may write a 0 to fill a gap. 1.5 is the same as 1.50, which is 150 hundredths against 128.',list(DEC,[['1','.','5','0'],['1','.','2','8']],'Fill the gap with 0'),'1.50 > 1.28')]},
  together:{problem:'Three ribbons are 3.07 m, 3.7 m and 3.65 m long. Which is the longest and which is the shortest?',steps:[
   {text:'Line up the points. All three have 3 ones, so look at the tenths next.',tool:list(DEC,[['3','.','0','7'],['3','.','7','0'],['3','.','6','5']],'Three lengths in metres')},
   {text:'The tenths are different in all three, so they settle it.',ask:{prompt:'Which ribbon is the longest?',answer:'3.7 m',choices:['3.07 m','3.7 m','3.65 m'],hint:'Find the biggest tenths digit.',wrong:{'3.65 m':'It has more digits than 3.7, but only 6 tenths.','3.07 m':'It has 0 tenths.'}}},
   {text:'3.7 has 7 tenths, the most. Now look for the fewest tenths.',ask:{prompt:'Which ribbon is the shortest?',answer:'3.07 m',choices:['3.07 m','3.7 m','3.65 m'],hint:'A 0 in the tenths place counts too.',wrong:{'3.7 m':'It has the fewest digits, but not the smallest value.'}}},
   {text:'So from shortest to longest: 3.07, 3.65, 3.7.',math:'3.07 < 3.65 < 3.7'}]},
  trap:{story:'Nurul says 4.125 is bigger than 4.3 because 125 is bigger than 3.',right:'She read the digits after the point as whole numbers',wrong:[['She should compare the last digits','The last digit is in the smallest place. Start from the biggest place.'],['4.125 and 4.3 are equal','Their tenths digits are different, so they cannot be equal.']],clue:'How many tenths does each number have?',fix:'4.3 is 4.300. It has 3 tenths and 4.125 has 1 tenth, so 4.3 is bigger.'},
  explain:{ask:'Teach a friend how to tell which is bigger, 2.09 or 2.1.',say:['Both have 2 ones.','2.1 has 1 tenth and 2.09 has 0 tenths.','So 2.1 is bigger.']}},

 'p5f-dec-03':{
  outcome:'turn a fraction into a decimal by first making it out of 10 or 100',
  play:[
   {ask:'Shade 1/5 of this grid of 100 squares.',tool:hundredGrid([]),done:hundredGrid(firstN(20)),goal:shaded(20),yes:'1/5 is 20 of the 100 squares. That is 20 hundredths, or 0.2.',hint:'Share the 100 squares into 5 equal groups.'},
   {ask:'Now shade 1/4 of the grid.',tool:hundredGrid([]),done:hundredGrid(firstN(25)),goal:shaded(25),yes:'1/4 is 25 squares, so it is 0.25. It is not 0.4, which would be 40 squares.',hint:'Share the 100 squares into 4 equal groups.'},
   {ask:'Match each fraction to its decimal.',tool:hand({mode:'sort',bins:['0.5','0.6'],cards:['1/2','3/5','2/4','6/10'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['0.5','0.6'],cards:['1/2','3/5','2/4','6/10'],at:[0,1,0,1]}),yes:'Each one can be renamed in tenths: 1/2 and 2/4 are 5/10. 3/5 is 6/10.',hint:'Change each fraction so that the bottom number is 10.'}],
  warm:{link:'Decimals need tenths. Rename a fraction first.',ask:'Fill in the top number: 2/5 is how many tenths?',answer:'4',clue:'Each fifth is cut into 2.',then:'2/5 = 4/10, so it is 4 tenths.'},
  predict:{ask:'Is 1/5 the same as 0.5?',right:'No, 1/5 is 0.2',wrong:'Yes, both have a 5',why:'0.5 is 5 tenths, which is half. 1/5 is only 2 tenths.',look:'Change the bottom number to 10 or 100. Then write the top number in that place.',goal:'write fractions as decimals'},
  guide:{title:'Make it out of 100',setup:'Siti walks 7/20 km to school. Write this as a decimal.',frames:[
   f('The road is 1 kilometre, cut into 20 equal parts. Siti walks 7 of them.',strips('A strip cut into 20 parts with 7 coloured',[[20,7]]),'7/20'),
   f('Decimals count tenths or hundredths. 20 goes into 100 exactly 5 times, so cut each part into 5.',strips('7 twentieths above 35 hundredths of the same length',[[20,7],[100,35]]),'100 ÷ 20 = 5'),
   f('Now 7 parts become 35 small squares out of 100. That is 35 hundredths.',hundreds('35 of 100 squares coloured',[[35,'35/100']]),'7/20 = 35/100'),
   f('35 hundredths is 3 tenths and 5 hundredths. Write it as 0.35. Siti walks 0.35 kilometres.',list(DEC,[['0','.','3','5']],'35 hundredths'),'7/20 = 0.35')]},
  together:{problem:'Write 13/25 as a decimal.',steps:[
   {text:'25 goes into 100, so we aim for hundredths. That gives us a bottom number we can write as a decimal.',math:'13/25 = □/100'},
   {text:'First find how each twenty-fifth is cut.',ask:{prompt:'25 times what number makes 100?',answer:'4',hint:'Think of 25-cent pieces in a dollar.',wrong:{'75':'That is the difference. We need the number to multiply by.'}}},
   {text:'The top number must be multiplied by 4 as well.',ask:{prompt:'What is 13/25 as a decimal?',answer:'0.52',hint:'Multiply 13 by 4 to get the number of hundredths.',wrong:{'0.13':'13 counts twenty-fifths, not hundredths.','5.2':'52 hundredths is less than 1 whole.'}}},
   {text:'13/25 is 52/100, which is 0.52.',tool:hundreds('52 of 100 squares coloured',[[52,'0.52']]),math:'13/25 = 52/100 = 0.52'}]},
  trap:{story:'Arun writes 3/5 as 3.5.',right:'He just placed the two numbers side by side',wrong:[['He should have written 5.3','Swapping the digits still does not use the fraction. 3/5 is less than 1.'],['He should have written 0.3','0.3 is 3 tenths. The pieces here are fifths, not tenths.']],clue:'Is 3/5 more than 1 whole or less?',fix:'3/5 = 6/10, so it is 0.6.'},
  explain:{ask:'Explain to a friend how to write 3/4 as a decimal.',say:['4 times 25 is 100.','So multiply the top by 25 too.','3/4 is 75/100.','That is 0.75.']}},

 'p5f-dec-04':{
  outcome:'round a decimal to 1 or 2 decimal places',
  play:[
   {ask:'Drag the marker to 2.37. Which end lights up?',tool:hand({mode:'slide',min:2.3,max:2.4,step:.01,value:2.31,snap:.1}),done:hand({mode:'slide',min:2.3,max:2.4,step:.01,value:2.37,snap:.1}),yes:'2.4 lights up, because 2.37 is past the middle and nearer to 2.4.',hint:'2.37 is 7 small steps after 2.3.'},
   {ask:'Find the first number where 5.7 lights up instead of 5.6.',tool:hand({mode:'slide',min:5.6,max:5.7,step:.01,value:5.61,snap:.1}),done:hand({mode:'slide',min:5.6,max:5.7,step:.01,value:5.65,snap:.1}),yes:'It changes at 5.65, exactly halfway. From halfway on, we round up.',hint:'Move one step at a time and watch for the light to jump.'},
   {ask:'Now round to 2 decimal places. Sort each number.',tool:hand({mode:'sort',bins:['Rounds to 4.27','Rounds to 4.28'],cards:['4.271','4.275','4.268','4.283'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Rounds to 4.27','Rounds to 4.28'],cards:['4.271','4.275','4.268','4.283'],at:[0,1,0,1]}),yes:'The third digit after the point decides. 5 or more rounds up. 4 or less keeps the hundredths digit.',hint:'Halfway between 4.27 and 4.28 is 4.275.'}],
  warm:{link:'Rounding needs the halfway point.',ask:'Which number is exactly halfway between 30 and 40?',answer:'35',clue:'It is the same number of steps from both.',then:'35 is 5 from 30 and 5 from 40.'},
  predict:{ask:'3.82 is between 3.8 and 3.9. Which is it nearer to?',right:'3.8',wrong:'3.9',why:'3.82 has not reached the halfway point, 3.85. So it is nearer to 3.8.',look:'Find the two answers it could be. Then check if it has reached halfway.',goal:'round decimals'},
  guide:{title:'Which end is nearer?',setup:'A parcel has a mass of 3.462 kg. Round it to 1 decimal place, then to 2 decimal places.',frames:[
   f('1 decimal place means tenths. Our mass lies between 3.4 and 3.5.',{kind:'line',min:3.4,max:3.5,start:3.4,jumps:[],step:.01,mark:3.462},'3.4 < 3.462 < 3.5'),
   f('Halfway is 3.45. Our number is past it, so it is nearer to 3.5.',{kind:'line',min:3.4,max:3.5,start:3.45,jumps:[],step:.01,mark:3.462},'3.462 ≈ 3.5'),
   f('2 decimal places means hundredths. Start again from 3.462. It lies between 3.46 and 3.47.',{kind:'line',min:3.46,max:3.47,start:3.46,jumps:[],step:.001,mark:3.462},'3.46 < 3.462 < 3.47'),
   f('Halfway is 3.465. Our number has not reached it, so it rounds down to 3.46.',{kind:'line',min:3.46,max:3.47,start:3.465,jumps:[],step:.001,mark:3.462},'3.462 ≈ 3.46')]},
  together:{problem:'A plant is 8.254 cm tall. Round its height to 1 decimal place and to 2 decimal places.',steps:[
   {text:'For 1 decimal place, find the tenths on each side. They are 8.2 and 8.3.',tool:{kind:'line',min:8.2,max:8.3,start:8.2,jumps:[],step:.01,mark:8.254}},
   {text:'We need the middle of these two, to see which side our number is on.',ask:{prompt:'What number is halfway between 8.2 and 8.3?',answer:'8.25',hint:'Go 5 hundredths on from 8.2.',wrong:{'8.5':'That is past 8.3. The middle must lie between the two ends.'}}},
   {text:'8.254 is just past 8.25.',ask:{prompt:'Round 8.254 to 1 decimal place.',answer:'8.3',hint:'Which end is on the same side of halfway?',wrong:{'8.2':'8.254 has passed halfway, so it goes up.'}}},
   {text:'Now start again from 8.254, not from your last answer. For 2 decimal places, look at the thousandths digit.',ask:{prompt:'Round 8.254 to 2 decimal places.',answer:'8.25',hint:'The thousandths digit is 4. Is that 5 or more?',wrong:{'8.26':'4 is less than 5, so the hundredths digit stays.'}}}]},
  trap:{story:'Mei rounds 1.348 to 1 decimal place. First she rounds to 1.35, then writes 1.4.',right:'She rounded twice instead of once',wrong:[['She should have written 1.35','1.35 has 2 decimal places. The question asks for 1.'],['She should always round down','We round up when a number has reached halfway.']],clue:'Has 1.348 itself reached 1.35?',fix:'1.348 is below halfway, 1.35, so it rounds to 1.3.'},
  explain:{ask:'Explain to a friend how to round 6.73 to 1 decimal place.',say:['6.73 is between 6.7 and 6.8.','Halfway is 6.75.','6.73 has not reached it, so it rounds to 6.7.']}},

 'p5f-dec-05':{
  outcome:'add and subtract decimals by lining up the points and regrouping',
  play:[
   {ask:'This is 0.18. Add 0.07, then swap 10 hundredths for 1 tenth.',tool:hand({mode:'blocks',places:[1,.1,.01],counts:[0,1,8]}),done:hand({mode:'blocks',places:[1,.1,.01],counts:[0,2,5]}),yes:'8 hundredths and 7 hundredths make 15. That is 1 tenth and 5 hundredths, so the total is 0.25.',hint:'Add 7 of the smallest blocks, then use the swap button.'},
   {ask:'This is 0.62. Add blocks until you can swap your way to exactly 1.',tool:hand({mode:'blocks',places:[1,.1,.01],counts:[0,6,2]}),done:hand({mode:'blocks',places:[1,.1,.01],counts:[1,0,0]}),yes:'0.62 and 0.38 make 1. Each full set of 10 moved one place to the left.',hint:'Fill the hundredths to 10 first and swap. Then fill the tenths to 10.'},
   {ask:'This is 1.2. Take away 0.45.',tool:hand({mode:'blocks',places:[1,.1,.01],counts:[1,2,0]}),done:hand({mode:'blocks',places:[1,.1,.01],counts:[0,7,5]}),yes:'You broke bigger blocks to get enough small ones. 1.2 take away 0.45 is 0.75.',hint:'There are no hundredths yet. Break 1 tenth into 10 hundredths.'}],
  warm:{link:'Tenths and hundredths can be swapped.',ask:'How many hundredths are the same as 0.4?',answer:'40',clue:'1 tenth is 10 hundredths.',then:'4 tenths are 40 hundredths.'},
  predict:{ask:'To add 2.3 and 0.45, which digit does the 3 get added to?',right:'The 4',wrong:'The 5',why:'The 3 and the 4 are both tenths. The 5 is hundredths, a different size of piece.',look:'Line up the decimal points first. Fill any gap with 0.',goal:'add and subtract decimals'},
  guide:{title:'Line up the points',setup:'Aisha has 2.6 m of red ribbon and 1.75 m of blue ribbon. How much ribbon is that altogether?',frames:[
   f('Line up the points, so ones sit under ones and tenths under tenths. Put a 0 after 2.6 to fill the gap.',list(DEC,[['2','.','6','0'],['1','.','7','5']],'2.60 and 1.75'),'2.6 = 2.60'),
   f('Start with the hundredths. 0 and 5 make 5 hundredths.',list(DEC,[['2','.','6','0'],['1','.','7','5'],['','','','5']],'Add the smallest place first')),
   f('Now the tenths. 6 and 7 make 13 tenths. That is 1 whole and 3 tenths, so carry 1 to the ones.',list(DEC,[['1 carried','','',''],['2','.','6','0'],['1','.','7','5'],['','.','3','5']],'Regroup 10 tenths')),
   f('Then the ones: 2, 1 and the carried 1 make 4. She has 4.35 metres of ribbon.',list(DEC,[['2','.','6','0'],['1','.','7','5'],['4','.','3','5']],'The total'),'2.60 + 1.75 = 4.35')]},
  together:{problem:'A tank holds 5.3 litres. Ravi pours out 2.47 litres. How much is left?',steps:[
   {text:'Write 5.3 as 5.30 and line up the points. We cannot take 7 hundredths from 0, so break 1 tenth.',tool:list(DEC,[['5','.','3','0'],['2','.','4','7']],'5.30 take away 2.47')},
   {text:'Now there are 2 tenths and 10 hundredths on top.',ask:{prompt:'What is 10 hundredths take away 7 hundredths? Give the number of hundredths.',answer:'3',hint:'Count back from 10.',wrong:{'7':'Do not just copy the bottom digit. Take 7 from 10.'}}},
   {text:'There are 3 hundredths. For the tenths, 2 is less than 4, so break 1 one as well. Then 12 tenths take away 4 leaves 8.',tool:list(DEC,[['4','.','12','10'],['2','.','4','7']],'After regrouping')},
   {text:'Last, take away the ones and read the whole answer.',ask:{prompt:'How many litres are left?',answer:'2.83',hint:'There are 4 ones left on top, and 2 to take away.',wrong:{'3.17':'Smaller digits were taken from bigger ones. Regroup instead.','3.83':'1 one was broken, so only 4 ones are left on top.'}}}]},
  trap:{story:'Ben works out 4.5 + 0.38 and gets 0.83.',right:'He lined up the last digits, not the points',wrong:[['He should have taken away','The question has a plus sign, so we add.'],['He should ignore the point','The point shows which digit is worth what. It cannot be ignored.']],clue:'The answer must be more than 4.5. Where did his 4 go?',fix:'4.50 + 0.38 = 4.88.'},
  explain:{ask:'Teach a friend why we write 3.4 as 3.40 before taking away 1.25.',say:['3.4 has 4 tenths and no hundredths.','The 0 holds the hundredths place.','Then we can regroup a tenth and take away 5 hundredths.']}},

 'p5f-dec-06':{
  outcome:'multiply and divide decimals by 10, 100 and 1000 by moving the digits',
  play:[
   {ask:'This is 0.23. Make it 10 times as big. Each block must become the next bigger one.',tool:hand({mode:'blocks',places:[1,.1,.01],counts:[0,2,3]}),done:hand({mode:'blocks',places:[1,.1,.01],counts:[2,3,0]}),yes:'2 tenths became 2 ones, and 3 hundredths became 3 tenths. Every digit moved 1 place left: 2.3.',hint:'10 lots of 1 tenth is 1 one. 10 lots of 1 hundredth is 1 tenth.'},
   {ask:'Which of these make 4.7, and which make 47?',tool:hand({mode:'sort',bins:['Makes 4.7','Makes 47'],cards:['0.47 × 10','0.47 × 100','470 ÷ 100','4700 ÷ 100'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Makes 4.7','Makes 47'],cards:['0.47 × 10','0.47 × 100','470 ÷ 100','4700 ÷ 100'],at:[0,1,0,1]}),yes:'Multiplying moves digits to bigger places. Dividing moves them to smaller places. 100 moves them 2 places.',hint:'Count the zeros in 10 or 100. That is how many places the digits move.'},
   {ask:'Put these in order, smallest answer first.',tool:hand({mode:'order',cards:['3.2 × 10','3.2 ÷ 100','3.2 × 100','3.2 ÷ 10'],ends:['smallest','biggest']}),done:hand({mode:'order',cards:['3.2 ÷ 100','3.2 ÷ 10','3.2 × 10','3.2 × 100'],ends:['smallest','biggest']}),yes:'The answers are 0.032, 0.32, 32 and 320. The digits 3 and 2 stay; only their places change.',hint:'Dividing by 100 makes the smallest one of all.'}],
  warm:{link:'You can multiply whole numbers by 10. Watch what the digits do.',ask:'What is 45 × 10?',answer:'450',clue:'4 tens become 4 hundreds.',then:'45 tens make 450.'},
  predict:{ask:'What is 0.6 × 10?',right:'6',wrong:'0.60',why:'0.60 is still 6 tenths, the same size. 10 lots of 6 tenths make 6 wholes.',look:'Multiplying moves digits left, dividing moves them right. Count the zeros to know how far.',goal:'multiply and divide by 10, 100 and 1000'},
  guide:{title:'The digits move',setup:'One glass bead has a mass of 0.365 g. What is the mass of 10 beads, and of 100 beads?',frames:[
   f('Put 0.365 in a place chart. The digits are 3 tenths, 6 hundredths and 5 thousandths.',list(TH,[['','0','.','3','6','5']],'1 bead'),'0.365'),
   f('For 10 beads, every digit moves 1 place to the left. The point stays where it is. We get 3.65.',list(TH,[['','0','.','3','6','5'],['','3','.','6','5','']],'10 beads'),'0.365 × 10 = 3.65'),
   f('For 100 beads, every digit moves 2 places to the left. 3 tenths become 3 tens. We get 36.5 grams.',list(TH,[['','0','.','3','6','5'],['3','6','.','5','','']],'100 beads'),'0.365 × 100 = 36.5'),
   f('Do not just add a 0 at the end. 0.3650 is still the same as 0.365.',list(TH,[['','0','.','3','6','5'],['','0','.','3','6','5']],'Adding a 0 changes nothing'),'0.3650 = 0.365'),
   f('Dividing goes the other way. Share 36.5 grams among 100 beads, and the digits move 2 places right.',list(TH,[['3','6','.','5','',''],['','0','.','3','6','5']],'Back to 1 bead'),'36.5 ÷ 100 = 0.365')]},
  together:{problem:'Work out 72.4 ÷ 100. Then multiply your answer by 1000.',steps:[
   {text:'Dividing by 100 makes the number smaller. So each digit moves 2 places to the right. The 7 tens will become 7 tenths.',tool:list(TH,[['7','2','.','4','','']],'72.4')},
   {text:'Move all three digits the same way.',ask:{prompt:'What is 72.4 ÷ 100?',answer:'0.724',hint:'The 7 moves from tens to tenths. The others follow it.',wrong:{'7.24':'That is only 1 place, which divides by 10.','7240':'That moved the wrong way. Dividing makes it smaller.'}}},
   {text:'Now multiply by 1000. It has 3 zeros, so the digits move 3 places to the left.',tool:list(TH,[['','0','.','7','2','4']],'Your answer in the chart')},
   {text:'Move each digit 3 places.',ask:{prompt:'What is your answer × 1000?',answer:'724',hint:'The 7 starts in the tenths place. Move it 3 places left.',wrong:{'72.4':'That is times 100. We need 3 places.'}}}]},
  trap:{story:'Kai works out 2.5 × 10 and writes 2.50.',right:'He added a 0 instead of moving the digits',wrong:[['He should have written 0.25','That is smaller. Multiplying by 10 must make it bigger.'],['He should have written 20.5','All the digits move together, so no gap opens between them.']],clue:'Is his answer any bigger than 2.5?',fix:'Each digit moves 1 place left: 2.5 × 10 = 25.'},
  explain:{ask:'Explain to a friend how to divide 8.6 by 10.',say:['Dividing by 10 makes it 10 times smaller.','Each digit moves 1 place to the right.','8 ones become 8 tenths, so the answer is 0.86.']}},

 'p5f-dec-07':{
  outcome:'change between units such as m and cm, or litres and ml, using decimals',
  play:[
   {ask:'1 m is 100 cm. Drag the marker to show 1.2 m.',tool:hand({mode:'slide',min:0,max:200,step:10,value:0,unit:'cm'}),done:hand({mode:'slide',min:0,max:200,step:10,value:120,unit:'cm'}),yes:'1.2 m is 120 cm. The length is the same; we just count smaller units, so the number is bigger.',hint:'1 m is at 100. Then 0.2 m more is 2 tenths of 100 cm.'},
   {ask:'1 litre is 1000 ml. Show 0.75 litres.',tool:hand({mode:'slide',min:0,max:2000,step:50,value:0,unit:'ml'}),done:hand({mode:'slide',min:0,max:2000,step:50,value:750,unit:'ml'}),yes:'0.75 litres is 750 ml. Each litre is worth 1000 ml.',hint:'0.75 is 3 quarters. What is 3 quarters of 1000?'},
   {ask:'Which lengths are the same as 350 cm, and which as 35 cm?',tool:hand({mode:'sort',bins:['Same as 350 cm','Same as 35 cm'],cards:['3.5 m','0.35 m','3 m 50 cm','350 mm'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Same as 350 cm','Same as 35 cm'],cards:['3.5 m','0.35 m','3 m 50 cm','350 mm'],at:[0,1,0,1]}),yes:'Change everything to cm to compare. 10 mm make 1 cm, and 100 cm make 1 m.',hint:'Turn each card into cm first.'}],
  warm:{link:'Changing units starts with how many small ones make a big one.',ask:'How many cm are in 3 m?',answer:'300',unit:'cm',clue:'1 m has 100 cm.',then:'3 × 100 = 300 cm.'},
  predict:{ask:'You change 2.5 km into m. Will the number get bigger or smaller?',right:'Bigger',wrong:'Smaller',why:'A metre is much shorter than a kilometre, so we need many more of them for the same distance.',look:'Ask how many small units make one big unit. To get small units multiply; to get big units divide.',goal:'convert units with decimals'},
  guide:{title:'Smaller unit, bigger number',setup:'A bag of rice has a mass of 2.35 kg. How many grams is that? Then write 450 g in kg.',frames:[
   f('1 kilogram is 1000 grams. So 2 kilograms are 2 lots of 1000, which is 2000 grams.',{kind:'bar',whole:2000,parts:[1000,1000],labels:['1 kg','1 kg']},'2 kg = 2000 g'),
   f('0.35 kilograms is part of a kilogram. It is 35 hundredths of 1000 grams, which is 350 grams.',{kind:'bar',whole:2350,parts:[1000,1000,350],labels:['1 kg','1 kg','0.35 kg']},'0.35 × 1000 = 350'),
   f('Altogether the rice is 2350 grams. To go from kilograms to grams, multiply by 1000.',{kind:'bar',whole:2350,parts:[1000,1000,350],labels:['1 kg','1 kg','0.35 kg']},'2.35 × 1000 = 2350'),
   f('Now go the other way. 450 grams is less than 1 kilogram. Divide by 1000 to get 0.45 kilograms.',{kind:'bar',whole:1000,parts:[450,550],labels:['450 g','rest of 1 kg']},'450 ÷ 1000 = 0.45')]},
  together:{problem:'Ali cycles 3.6 km, then walks 250 m. Write 3.6 km in m, and 250 m in km.',steps:[
   {text:'1 km is 1000 m. Metres are the smaller unit, so for km to m we multiply by 1000.',tool:{kind:'bar',whole:1000,parts:[1000],labels:['1 km in metres']}},
   {text:'Change the cycling distance.',ask:{prompt:'How many metres are in 3.6 km?',answer:'3600',unit:'m',hint:'Move each digit of 3.6 three places left.',wrong:{'360':'That multiplies by 100. 1 km has 1000 m.','36':'That multiplies by 10. 1 km has 1000 m.'}}},
   {text:'The other change goes from the small unit to the big one. So we divide by 1000.'},
   {text:'Change the walking distance.',ask:{prompt:'How many km is 250 m?',answer:'0.25',unit:'km',hint:'250 is less than 1000, so the answer is less than 1.',wrong:{'2.5':'2.5 km would be 2500 m.','25':'Going to the bigger unit gives a smaller number.'}}}]},
  trap:{story:'Priya says 4.5 m is 45 cm.',right:'She multiplied by 10 instead of 100',wrong:[['She should have divided by 100','Centimetres are smaller than metres, so the number must get bigger.'],['4.5 m cannot be changed to cm','Any length can be measured in cm. 1 m is 100 cm.']],clue:'How long is 45 cm? Is that longer than 1 m?',fix:'1 m is 100 cm, so 4.5 × 100 = 450 cm.'},
  explain:{ask:'Tell a friend how to change 1.75 litres into ml.',say:['1 litre is 1000 ml.','ml is the smaller unit, so multiply by 1000.','1.75 litres is 1750 ml.']}},

 'p5f-dec-08':{
  outcome:'write a decimal as a fraction in its simplest form',
  play:[
   {ask:'Shade 0.3 of this grid of 100 squares.',tool:hundredGrid([]),done:hundredGrid(firstN(30)),goal:shaded(30),yes:'0.3 is 30 squares out of 100. That is 3 rows out of 10, so 0.3 = 3/10.',hint:'0.1 is one row of 10 squares.'},
   {ask:'The bar shows 0.6. Show the same amount with as few equal pieces as you can.',tool:hand({mode:'cut',shape:'bar',parts:10,shaded:6}),done:hand({mode:'cut',shape:'bar',parts:5,shaded:3}),yes:'6 tenths is the same as 3 fifths. Pairs of pieces joined to make bigger pieces.',hint:'Try joining the tenths in pairs. How many big pieces is that?'},
   {ask:'Match each card to its simplest fraction.',tool:hand({mode:'sort',bins:['2/5','1/25'],cards:['0.4','0.04','40/100','4/100'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['2/5','1/25'],cards:['0.4','0.04','40/100','4/100'],at:[0,1,0,1]}),yes:'0.4 is 4 tenths, but 0.04 is 4 hundredths. The 0 makes a big difference.',hint:'Read each decimal aloud by its last place.'}],
  warm:{link:'The last step is making a fraction simpler.',ask:'Write 4/10 in its simplest form.',answer:'2/5',exact:true,clue:'Divide the top and bottom by the same number.',then:'4 ÷ 2 = 2 and 10 ÷ 2 = 5, so it is 2/5.'},
  predict:{ask:'Which fraction is the same as 0.07?',right:'7/100',wrong:'7/10',why:'The 7 is in the hundredths place. 7/10 would be written 0.7.',look:'Name the place of the last digit. That gives the bottom number. Then simplify.',goal:'write decimals as fractions'},
  guide:{title:'Say the last place',setup:'A bottle is 0.45 full. Write this as a fraction in simplest form.',frames:[
   f('The last digit of 0.45 is in the hundredths place. So we say 45 hundredths.',list(DEC,[['0','.','4','5']],'The last place is hundredths'),'0.45 = 45/100'),
   f('45 hundredths is 45 small squares out of 100.',hundreds('45 of 100 squares coloured',[[45,'45/100']])),
   f('Make it simpler. Group the squares in fives. There are 9 coloured groups out of 20 groups.',strips('45 hundredths above 9 twentieths of the same length',[[100,45],[20,9]]),'45 ÷ 5 = 9; 100 ÷ 5 = 20'),
   f('The bottle is 9 twentieths full. 9 and 20 cannot be divided by the same number again, apart from 1.',strips('9 of 20 equal parts coloured',[[20,9]]),'0.45 = 9/20')]},
  together:{problem:'Write 0.72 as a fraction in simplest form.',steps:[
   {text:'The last digit, 2, is in the hundredths place. So 0.72 is 72 hundredths, which we write over 100.',tool:hundreds('72 of 100 squares coloured',[[72,'0.72']]),math:'0.72 = 72/100'},
   {text:'Both numbers can be divided by 4.',ask:{prompt:'What is 72 ÷ 4?',answer:'18',hint:'Halve 72, then halve again.',wrong:{'36':'That halves only once. Halve again.'}}},
   {text:'The new top is 18. The bottom must be divided by 4 too.',ask:{prompt:'Write 0.72 as a fraction in simplest form.',answer:'18/25',exact:true,hint:'What is 100 ÷ 4?',wrong:{'36/50':'Both numbers can still be halved.','18/100':'Divide the bottom by 4 as well.'}}},
   {text:'18/25 is the same amount as 0.72.',tool:strips('72 hundredths above 18 twenty-fifths',[[100,72],[25,18]])}]},
  trap:{story:'Sam writes 0.08 as 4/5.',right:'He read 8 hundredths as 8 tenths',wrong:[['He should not simplify','Simplifying is fine. It keeps the same amount.'],['0.08 is 8 wholes','The 8 comes after the point, so it is less than 1.']],clue:'Which place is the 8 in?',fix:'0.08 is 8/100. Divide top and bottom by 4 to get 2/25.'},
  explain:{ask:'Explain to a friend how to write 0.6 as a simple fraction.',say:['The 6 is in the tenths place, so it is 6/10.','Divide the top and bottom by 2.','That gives 3/5.']}},

 'p5f-rate-01':{
  outcome:'find the amount for one, such as the price per kg or litres per minute',
  play:[
   {ask:'$24 is the price of 4 tickets. Share it so each ticket gets the same.',tool:{kind:'share',total:24,people:4,given:[0,0,0,0],mode:'share'},done:{kind:'share',total:24,people:4,given:[6,6,6,6],mode:'share'},goal:t=>t.kind==='share'&&t.given.every(g=>g===6),yes:'Each ticket gets $6. We say the price is $6 per ticket.',hint:'Give one to everyone again and again until none are left.'},
   {ask:'4 muffins cost $10. Put down the money for just 1 muffin.',tool:hand({mode:'pay',coins:[100,50],paid:[0,0]}),done:hand({mode:'pay',coins:[100,50],paid:[2,1]}),yes:'1 muffin costs $2.50. 4 lots of $2.50 make $10.',hint:'Share $10 into 4 equal parts. Half of $10 is $5. Halve again.'},
   {ask:'Which bags of fruit cost $3 per kg, and which cost $5 per kg?',tool:hand({mode:'sort',bins:['$3 per kg','$5 per kg'],cards:['$12 for 4 kg','$20 for 4 kg','$10 for 2 kg','$15 for 5 kg'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['$3 per kg','$5 per kg'],cards:['$12 for 4 kg','$20 for 4 kg','$10 for 2 kg','$15 for 5 kg'],at:[0,1,1,0]}),yes:'Divide the dollars by the kilograms. A bigger total does not always mean a higher price per kg.',hint:'For each bag, find the price of just 1 kg.'}],
  warm:{link:'Finding the amount for one is equal sharing.',ask:'28 cards are shared equally by 4 children. How many does each get?',answer:'7',clue:'4 times what makes 28?',then:'4 × 7 = 28, so each gets 7.'},
  predict:{ask:'A tap gives 20 litres in 4 minutes. What does “litres per minute” ask for?',right:'Litres in 1 minute',wrong:'Minutes for 1 litre',why:'“Per minute” means for each minute. So we share the litres among the minutes.',look:'Find the word after “per”. That is the thing you want just one of. Share by it.',goal:'find amounts per unit'},
  guide:{title:'Share by the thing after “per”',setup:'A tap fills 36 litres of water in 4 minutes. How many litres per minute is that?',frames:[
   f('36 litres come out in 4 minutes. Per minute means in each single minute. So draw 4 equal minutes.',{kind:'bar',whole:36,parts:[null,null,null,null]},'36 litres in 4 minutes'),
   f('Share the 36 litres equally among the 4 minutes. Each minute gets 9 litres.',{kind:'bar',whole:36,parts:[9,9,9,9],labels:['1st min','2nd min','3rd min','4th min']},'36 ÷ 4 = 9'),
   f('So the rate is 9 litres per minute. Check it: 4 minutes of 9 litres make 36 litres.',{kind:'line',min:0,max:36,start:0,jumps:[9,9,9,9],step:3},'4 × 9 = 36'),
   f('Do not share the other way. 4 divided by 36 tells the minutes for 1 litre, which is a different rate.',list(['Question','Share'],[['litres per minute','litres ÷ minutes'],['minutes per litre','minutes ÷ litres']],'Which one do you want one of?'))]},
  together:{problem:'A car travels 72 km using 6 litres of petrol. How many km does it travel per litre?',steps:[
   {text:'We want the distance for 1 litre. So the litres are what we share by.',tool:{kind:'bar',whole:72,parts:[null,null,null,null,null,null]}},
   {text:'Choose the sum that gives the distance for 1 litre.',ask:{prompt:'Which sum do we need?',answer:'72 ÷ 6',choices:['72 ÷ 6','6 ÷ 72','72 × 6'],hint:'Share the km into 6 equal parts.',wrong:{'6 ÷ 72':'That gives litres for 1 km.','72 × 6':'The distance for 1 litre must be less than 72 km.'}}},
   {text:'72 km is shared into 6 equal litres.'},
   {text:'Now work it out.',ask:{prompt:'How many km per litre?',answer:'12',unit:'km',hint:'6 times what makes 72?',wrong:{'66':'That takes away 6. We need to share.'}}},
   {text:'The car travels 12 km per litre.',tool:{kind:'bar',whole:72,parts:[12,12,12,12,12,12]},math:'72 ÷ 6 = 12'}]},
  trap:{story:'5 kg of oranges cost $20. Zara says the price per kg is $0.25.',right:'She divided the kilograms by the dollars',wrong:[['She should multiply 20 by 5','1 kg must cost less than 5 kg, so the number cannot get bigger.'],['She should take 5 from 20','Each of the 5 kg takes an equal share of the money. That is dividing.']],clue:'If 1 kg cost $0.25, what would 5 kg cost?',fix:'$20 ÷ 5 = $4, so the oranges cost $4 per kg.'},
  explain:{ask:'Tell a friend what “30 pages per minute” means, and how to find such a rate.',say:['It means 30 pages in each minute.','To find a rate, take the total pages.','Divide by the number of minutes.']}},

 'p5f-rate-02':{
  outcome:'use a rate to find a total amount or how many units',
  play:[
   {ask:'Each group shows the $4 for one ticket. Show the cost of 5 tickets.',tool:{kind:'groups',groups:1,size:4},done:{kind:'groups',groups:5,size:4},yes:'5 tickets at $4 each cost $20. To find a total, multiply the rate by the number of units.',hint:'Keep 4 in each group. Add more groups.'},
   {ask:'Now you have $24. Make as many $4 tickets as you can.',tool:{kind:'groups',groups:2,size:4},done:{kind:'groups',groups:6,size:4},yes:'$24 buys 6 tickets. You asked how many 4s are in 24, which is dividing.',hint:'Add groups until the total is $24.'},
   {ask:'Mangoes cost $6 per kg. A printer prints 8 pages per minute. Multiply or divide?',tool:hand({mode:'sort',bins:['Multiply','Divide'],cards:['Cost of 3 kg','Kg for $30','Pages in 5 min','Minutes for 40 pages'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Multiply','Divide'],cards:['Cost of 3 kg','Kg for $30','Pages in 5 min','Minutes for 40 pages'],at:[0,1,0,1]}),yes:'Multiply when you know how many units and want the total. Divide when you know the total and want how many units.',hint:'Do you already know the number of kg or minutes?'}],
  warm:{link:'Using a rate needs a quick times fact.',ask:'6 packs of cards cost $7 each. What is the total cost in dollars?',answer:'42',unit:'dollars',clue:'6 lots of 7.',then:'6 × 7 = 42.'},
  predict:{ask:'Pens cost $2 each. You want to know how many $14 can buy. What do you do?',right:'Divide 14 by 2',wrong:'Multiply 14 by 2',why:'We are finding how many lots of $2 fit into $14. Multiplying would give more pens than dollars.',look:'Find the amount for one first. Then ask: do I want the total, or how many units?',goal:'solve rate problems'},
  guide:{title:'Find one first',setup:'A machine fills 240 bottles in 4 minutes. How many bottles in 7 minutes? How long for 600 bottles?',frames:[
   f('First find the rate. Share 240 bottles among 4 minutes. That is 60 bottles per minute.',{kind:'bar',whole:240,parts:[60,60,60,60],labels:['1 min','1 min','1 min','1 min']},'240 ÷ 4 = 60'),
   f('For 7 minutes we want the total. Take 7 lots of 60, which is 420 bottles.',{kind:'bar',whole:420,parts:[60,60,60,60,60,60,60]},'7 × 60 = 420'),
   f('For 600 bottles we want the number of minutes. Count how many 60s fit into 600. That is 10 minutes.',{kind:'line',min:0,max:600,start:0,jumps:[60,60,60,60,60,60,60,60,60,60],step:60},'600 ÷ 60 = 10'),
   f('Total wanted, multiply. Number of units wanted, divide. Always find the amount for one first.',list(['Minutes','Bottles'],[['1','60'],['7','420'],['10','600']],'60 bottles per minute'))]},
  together:{problem:'4 movie tickets cost $28. What do 9 tickets cost? How many tickets can you buy with $42?',steps:[
   {text:'Both questions need the price of 1 ticket. So find that first.',tool:{kind:'bar',whole:28,parts:[null,null,null,null]}},
   {text:'Share the money among the 4 tickets.',ask:{prompt:'What is the price per ticket, in dollars?',answer:'7',hint:'Divide 28 by 4.',wrong:{'24':'That takes away 4. Share instead.'}}},
   {text:'1 ticket costs $7. For 9 tickets we want a total.',ask:{prompt:'What do 9 tickets cost, in dollars?',answer:'63',hint:'9 lots of the price of one.',wrong:{'37':'That adds 9 more dollars. 5 more tickets each cost $7.'}}},
   {text:'Now we know the money, $42, and want the number of tickets.',ask:{prompt:'How many tickets can you buy with $42?',answer:'6',hint:'How many lots of 7 are in 42?',wrong:{'294':'That multiplies. $42 cannot buy more tickets than dollars.'}}}]},
  trap:{story:'Rope costs $3 per metre. Kumar wants to know how much rope $18 buys. He says 54 m.',right:'He multiplied when he needed to divide',wrong:[['He should add 3 and 18','Adding dollars to a price does not count metres.'],['He should take 3 from 18','That only pays for 1 metre. We need all the lots of 3.']],clue:'What would 54 m of rope cost?',fix:'18 ÷ 3 = 6, so $18 buys 6 m of rope.'},
  explain:{ask:'Explain to a friend how you know whether to multiply or divide with a rate.',say:['Find the amount for one.','If you want the total, multiply.','If you know the total and want how many, divide.']}},

 'p5f-time-01':{
  outcome:'change hours and minutes into minutes, and minutes back into hours and minutes',
  play:[
   {ask:'The clock shows 2 o’clock. Move it on by 80 minutes.',tool:hand({mode:'clock',minutes:120}),done:hand({mode:'clock',minutes:200}),yes:'80 minutes took you 1 full turn and 20 minutes more. So 80 minutes is 1 h 20 min.',hint:'1 full turn of the long hand is 60 minutes. How many are left over?'},
   {ask:'Which times are shorter than 1 h 30 min?',tool:hand({mode:'sort',bins:['Shorter than 1 h 30 min','1 h 30 min or longer'],cards:['75 min','1 h 45 min','85 min','90 min'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Shorter than 1 h 30 min','1 h 30 min or longer'],cards:['75 min','1 h 45 min','85 min','90 min'],at:[0,1,0,1]}),yes:'1 h 30 min is 90 minutes, not 130. An hour is 60 minutes.',hint:'Change 1 h 30 min into minutes first.'},
   {ask:'Put these in order, shortest first.',tool:hand({mode:'order',cards:['100 min','1 h 5 min','1 h 50 min','70 min'],ends:['shortest','longest']}),done:hand({mode:'order',cards:['1 h 5 min','70 min','100 min','1 h 50 min'],ends:['shortest','longest']}),yes:'In minutes they are 65, 70, 100 and 110. One unit for all makes them easy to compare.',hint:'Change every card to minutes.'}],
  warm:{link:'Hours and minutes are built from 60.',ask:'How many minutes are in half an hour?',answer:'30',clue:'A full hour is 60 minutes.',then:'Half of 60 is 30.'},
  predict:{ask:'How many minutes are in 1 h 10 min?',right:'70',wrong:'110',why:'1 hour is 60 minutes, not 100. So we add 60 and 10.',look:'Trade each hour for 60 minutes. Never for 100.',goal:'use hours and minutes'},
  guide:{title:'Trade in lots of 60',setup:'A film lasts 135 minutes. How long is that in hours and minutes? A match lasts 2 h 35 min. How many minutes is that?',frames:[
   f('The film is 135 minutes. 1 hour is 60 minutes, so take out 60 and count 1 hour. 75 minutes remain.',{kind:'bar',whole:135,parts:[60,75],labels:['1 hour','left']},'135 − 60 = 75'),
   f('There is another 60 inside 75. Take it out. Now we have 2 hours and 15 minutes.',{kind:'bar',whole:135,parts:[60,60,15],labels:['1 hour','1 hour','min']},'135 min = 2 h 15 min'),
   f('Going the other way, trade each hour for 60 minutes. 2 hours become 120 minutes.',{kind:'bar',whole:120,parts:[60,60],labels:['1 hour','1 hour']},'2 × 60 = 120'),
   f('Then add the 35 minutes. The match lasts 155 minutes.',{kind:'bar',whole:155,parts:[60,60,35],labels:['1 hour','1 hour','min']},'120 + 35 = 155')]},
  together:{problem:'A bus trip takes 3 h 8 min. How many minutes is that? A train trip takes 200 minutes. How long is that in hours and minutes?',steps:[
   {text:'For the bus, trade each of the 3 hours for 60 minutes. Then the extra minutes can be added.',tool:{kind:'bar',whole:null,parts:[60,60,60,8],labels:['1 hour','1 hour','1 hour','min']}},
   {text:'Add up the bus trip.',ask:{prompt:'How many minutes are 3 h 8 min?',answer:'188',hint:'3 lots of 60, then 8 more.',wrong:{'308':'That treats 1 hour as 100 minutes.','38':'The 3 hours are worth much more than 30 minutes.'}}},
   {text:'Now the train. Take out as many 60s as fit into 200. 3 of them fit.',math:'3 × 60 = 180'},
   {text:'Find what is left over.',ask:{prompt:'200 min is 3 h and how many minutes?',answer:'20',hint:'Take 180 away from 200.',wrong:{'140':'That takes out only 1 hour. Take out all 3 lots of 60.'}}}]},
  trap:{story:'Nina says 2 h 5 min is 205 minutes.',right:'She used 100 minutes for each hour',wrong:[['She should have multiplied 2 by 5','The 5 is extra minutes. We add them after changing the hours.'],['She should have written 25','2 hours alone are already far more than 25 minutes.']],clue:'How many minutes are in 1 hour?',fix:'2 × 60 = 120, then 120 + 5 = 125 minutes.'},
  explain:{ask:'Teach a friend how to change 95 minutes into hours and minutes.',say:['1 hour is 60 minutes.','95 take away 60 leaves 35.','So 95 minutes is 1 h 35 min.']}},

 'p5f-time-02':{
  outcome:'find a finish time, a start time or how long something lasts by jumping in easy steps',
  play:[
   {ask:'PE starts at 7:40. Move the clock to the next whole hour.',tool:hand({mode:'clock',minutes:460}),done:hand({mode:'clock',minutes:480}),yes:'From 7:40 to 8:00 is 20 minutes. The next whole hour is a good place to stop on the way.',hint:'Turn until the long hand points to 12.'},
   {ask:'PE lasts 45 minutes from 7:40. You are at 8:00. Move to the finish.',tool:hand({mode:'clock',minutes:480}),done:hand({mode:'clock',minutes:505}),yes:'20 minutes got you to 8:00. 25 minutes more gets you to 8:25.',hint:'You have used 20 of the 45 minutes. How many are left?'},
   {ask:'Art ends at 10:10 after 35 minutes. Turn the clock back to the start.',tool:hand({mode:'clock',minutes:610}),done:hand({mode:'clock',minutes:575}),yes:'Back 10 minutes to 10:00, then back 25 more to 9:35. To find a start, jump backwards.',hint:'Go back to 10:00 first.'}],
  warm:{link:'Time jumps use hours and minutes.',ask:'How many minutes are in 1 h 10 min?',answer:'70',clue:'1 hour is 60 minutes.',then:'60 + 10 = 70.'},
  predict:{ask:'From 3:50 to 4:10, how much time passes?',right:'20 minutes',wrong:'60 minutes',why:'It is 10 minutes to 4:00 and 10 more to 4:10. We cannot take 350 from 410, because an hour is not 100 minutes.',look:'Jump to the next whole hour, then on to the finish. Add the jumps.',goal:'work out times and durations'},
  guide:{title:'Stop at the whole hour',setup:'A bus leaves at 2:50 pm and arrives at 3:35 pm. How long is the trip?',frames:[
   f('Draw a time line from the start to the finish. The trip starts at 2:50 and ends at 3:35.',timeline('A time line with 2:50 near the left and 3:35 near the right',[[2,'2:50'],[28,'3:35']],[])),
   f('Jump first to the next whole hour, 3:00. That jump is 10 minutes.',timeline('A jump of 10 minutes from 2:50 to 3:00',[[2,'2:50'],[9,'3:00'],[28,'3:35']],[[2,9,'10 min']]),'2:50 to 3:00 = 10 min'),
   f('Then jump from 3:00 to 3:35. That is 35 minutes. Add the 2 jumps to get 45 minutes.',timeline('Jumps of 10 minutes and 35 minutes',[[2,'2:50'],[9,'3:00'],[28,'3:35']],[[2,9,'10 min'],[9,28,'35 min']]),'10 + 35 = 45'),
   f('To find a start time, jump backwards. From 3:35, go back 35 minutes to 3:00, then 10 more to 2:50.',timeline('The same time line, read from right to left',[[2,'2:50'],[9,'3:00'],[28,'3:35']],[[9,2,'back 10'],[28,9,'back 35']]))]},
  together:{problem:'Swimming starts at 4:45 pm and ends at 6:20 pm. How many minutes does it last?',steps:[
   {text:'Cut the time into easy jumps: to 5:00, then 1 hour to 6:00, then on to 6:20.',tool:timeline('A time line marked 4:45, 5:00, 6:00 and 6:20',[[1,'4:45'],[7,'5:00'],[22,'6:00'],[29,'6:20']],[])},
   {text:'Find the first jump.',ask:{prompt:'How many minutes from 4:45 to 5:00?',answer:'15',hint:'An hour has 60 minutes, so count from 45 up to 60.',wrong:{'55':'That counts up to 100. Stop at 60.'}}},
   {text:'Next, 5:00 to 6:00 is 60 minutes, and 6:00 to 6:20 is 20 minutes.',tool:timeline('Three jumps, the last two of 60 and 20 minutes',[[1,'4:45'],[7,'5:00'],[22,'6:00'],[29,'6:20']],[[1,7,'?'],[7,22,'60'],[22,29,'20']])},
   {text:'Add all three jumps.',ask:{prompt:'How many minutes does swimming last?',answer:'95',hint:'Add your first jump to 60 and 20.',wrong:{'175':'That treats an hour as 100 minutes.','80':'Do not forget the first jump.'}}}]},
  trap:{story:'Devi finds the time from 9:50 to 10:15. She works out 1015 − 950 = 65 minutes.',right:'She counted an hour as 100 minutes',wrong:[['She should have added the times','Adding two clock times does not tell how long something lasts.'],['The answer is 1 hour 65 minutes','From 9:50 to 10:15 is less than 1 hour.']],clue:'Count from 9:50 to 10:00 first.',fix:'9:50 to 10:00 is 10 minutes. 10:00 to 10:15 is 15 minutes. Total 25 minutes.'},
  explain:{ask:'Show a friend how to find the finish of a 40-minute lesson that starts at 1:35.',say:['Jump 25 minutes to 2:00.','There are 15 minutes left.','The lesson ends at 2:15.']}},

 'p5f-time-03':{
  outcome:'change between 12-hour and 24-hour time',
  play:[
   {ask:'These are 24-hour times. Sort them into morning and later.',tool:hand({mode:'sort',bins:['Before noon (am)','After noon (pm)'],cards:['07:00','19:00','15:30','03:30'],at:[null,null,null,null]}),done:hand({mode:'sort',bins:['Before noon (am)','After noon (pm)'],cards:['07:00','19:00','15:30','03:30'],at:[0,1,1,0]}),yes:'Hours under 12 are in the morning. Hours over 12 come after noon.',hint:'Noon is 12:00. Is each time before it or after it?'},
   {ask:'A train leaves at 17:25. Show this time on the clock.',tool:hand({mode:'clock',minutes:720}),done:hand({mode:'clock',minutes:1045}),yes:'17:25 is 5:25 pm. After noon, take 12 away from the hour.',hint:'17 is how many hours after 12?'},
   {ask:'Put the times of one day in order, earliest first.',tool:hand({mode:'order',cards:['13:05','08:45','21:00','00:15'],ends:['earliest','latest']}),done:hand({mode:'order',cards:['00:15','08:45','13:05','21:00'],ends:['earliest','latest']}),yes:'The day starts at 00:00, so 00:15 is just after midnight. The 24-hour clock orders times like numbers.',hint:'00:15 is 15 minutes after the day begins.'}],
  warm:{link:'The 24-hour clock keeps counting after noon. Count across noon.',ask:'How many hours are there from 9 am to 1 pm?',answer:'4',clue:'Count to noon first, then on.',then:'3 hours to noon and 1 more make 4.'},
  predict:{ask:'What is 2 pm on the 24-hour clock?',right:'14:00',wrong:'02:00',why:'02:00 is in the early morning. After noon we keep counting: 12 and 2 more is 14.',look:'Decide first: before noon or after noon? Only after noon do we add 12.',goal:'read and write 24-hour time'},
  guide:{title:'Keep counting past 12',setup:'A show starts at 7:40 pm. Write this in 24-hour time.',frames:[
   f('One day has 24 hours. The 24-hour clock counts them all, starting from midnight at 00:00.',timeline('A day from 00:00 to 24:00',[[0,'00:00'],[15,'12:00'],[30,'24:00']],[])),
   f('Noon is 12:00. 7 pm is 7 hours after noon. So count 12 and 7 more, which is 19.',timeline('A jump of 7 hours after noon',[[0,'00:00'],[15,'12:00'],[24,'19:00']],[[15,24,'+7 h']]),'12 + 7 = 19'),
   f('The minutes stay the same. So 7:40 pm is written 19:40, with no am or pm.',list(['12-hour','24-hour'],[['7:40 pm','19:40']],'Only the hour changed'),'7:40 pm = 19:40'),
   f('Morning times do not add 12. 7:40 am is written 07:40, with a 0 to make 2 digits.',list(['12-hour','24-hour'],[['7:40 am','07:40'],['7:40 pm','19:40']],'Morning and evening'))]},
  together:{problem:'A plane leaves at 11:05 pm and lands at 00:30. Write the first time in 24-hour time and the second in 12-hour time.',steps:[
   {text:'11:05 pm is after noon, close to midnight. So we add 12 to the hour and keep the minutes.',tool:timeline('A day with noon marked and a time near the end',[[0,'00:00'],[15,'12:00'],[28.8,'11:05 pm']],[])},
   {text:'Write the take-off time.',ask:{prompt:'What is 11:05 pm in 24-hour time?',answer:'23:05',choices:['11:05','23:05','23:17'],hint:'Add 12 to 11. Leave the minutes alone.',wrong:{'11:05':'That is in the morning.','23:17':'Add 12 to the hour only, not to the minutes.'}}},
   {text:'00:30 starts with 00. A new day has just begun.'},
   {text:'Think about when the day begins.',ask:{prompt:'What is 00:30 in 12-hour time?',answer:'12:30 am',choices:['12:30 am','12:30 pm','0:30 pm'],hint:'Is it just after midnight or just after noon?',wrong:{'12:30 pm':'That is just after noon, which is 12:30.','0:30 pm':'The 12-hour clock has no 0 o’clock, and this is not after noon.'}}}]},
  trap:{story:'Faris writes 3:15 am as 15:15.',right:'He added 12 to a morning time',wrong:[['He should add 12 to the minutes too','The minutes never change between the 2 clocks.'],['He should write 3:15','24-hour time uses 2 digits for the hour.']],clue:'Is 3:15 am before noon or after noon?',fix:'It is a morning time, so write 03:15. 15:15 is 3:15 pm.'},
  explain:{ask:'Explain to a younger child how to read 16:00.',say:['16 is more than 12, so it is after noon.','16 take away 12 is 4.','16:00 is 4 pm.']}},

 'p5f-area-01':{
  outcome:'find both the area and the perimeter of a rectangle or square, with the right units',
  play:[
   {ask:'Shade a rectangle 5 squares wide and 3 squares tall.',tool:hand({mode:'grid',w:8,h:6,on:[]}),done:hand({mode:'grid',w:8,h:6,on:block(8,5,3)}),goal:t=>{const r=solid(t);return !!r&&r[0]===5&&r[1]===3;},yes:'It covers 15 squares: that is the area. Walking round the edge is 5, 3, 5 and 3 units, so the perimeter is 16.',hint:'Shade 5 in one row. Then make 2 more rows just like it.'},
   {ask:'Make a rectangle of 12 squares with the shortest way round the edge.',tool:hand({mode:'grid',w:8,h:6,on:[]}),done:hand({mode:'grid',w:8,h:6,on:block(8,4,3)}),goal:t=>{const r=solid(t);return !!r&&r[0]*r[1]===12&&r[0]+r[1]===7;},yes:'4 by 3 has an edge of 14 units. 6 by 2 has the same area but an edge of 16. Same area, different perimeter.',hint:'Try 6 by 2, then 4 by 3. Count round the edge of each.'},
   {ask:'Make a rectangle whose edge is 16 units and whose inside is 16 squares.',tool:hand({mode:'grid',w:8,h:6,on:[]}),done:hand({mode:'grid',w:8,h:6,on:block(8,4,4)}),goal:t=>{const r=solid(t);return !!r&&r[0]===4&&r[1]===4;},yes:'A 4 by 4 square. Both numbers are 16, but one counts squares inside and the other counts lengths round the edge.',hint:'The width and height must add up to 8. Which pair gives 16 squares?'}],
  warm:{link:'Area counts squares in rows.',ask:'3 rows have 7 squares each. How many squares are there?',answer:'21',clue:'Count in sevens.',then:'3 × 7 = 21.',tool:{kind:'array',rows:3,cols:7}},
  predict:{ask:'You want a fence round a garden. Do you need its area or its perimeter?',right:'Perimeter',wrong:'Area',why:'A fence goes round the edge. Area tells how much ground is inside.',look:'Covering the inside is area: multiply. Going round the edge is perimeter: add all 4 sides.',goal:'find area and perimeter'},
  guide:{title:'Inside, or round the edge',setup:'A garden is a rectangle 7 m long and 4 m wide. Find its area and its perimeter.',frames:[
   f('Area is the space inside. Cover it with squares of side 1 metre. There are 4 rows of 7.',tiles('A 7 by 4 rectangle filled with unit squares',7,4,'7 m','4 m'),'4 × 7 = 28'),
   f('So the area is 28 square metres. We write a small 2 after the m.',tiles('A 7 by 4 rectangle filled with unit squares',7,4,'7 m','4 m'),'Area = 28 m²'),
   f('Perimeter is the walk round the edge. Go along all 4 sides: 7, then 4, then 7, then 4.',tiles('A 7 by 4 rectangle outline with no squares inside',7,4,'7 m','4 m',false),'7 + 4 + 7 + 4 = 22'),
   f('The perimeter is 22 metres. It is a length, so the unit is metres, not square metres.',tiles('A 7 by 4 rectangle outline with no squares inside',7,4,'7 m','4 m',false),'Perimeter = 22 m'),
   f('A square has 4 equal sides. For a side of 6 metres, the area is 36 square metres and the perimeter is 24 metres.',tiles('A 6 by 6 square filled with unit squares',6,6,'6 m','6 m'),'6 × 6 = 36 and 4 × 6 = 24')]},
  together:{problem:'A photo is 9 cm long and 6 cm wide. Find its area and the length of ribbon needed to go round it.',steps:[
   {text:'The photo itself is the inside. The ribbon goes round the edge. So we need both area and perimeter.',tool:tiles('A 9 by 6 rectangle outline',9,6,'9 cm','6 cm',false)},
   {text:'First the area.',ask:{prompt:'What is the area in cm²?',answer:'54',unit:'cm²',hint:'6 rows with 9 squares in each.',wrong:{'30':'That is the distance round the edge.','15':'That adds only 2 sides. Area needs rows of squares.'}}},
   {text:'The area is 54 cm². Now walk round all 4 sides for the ribbon.'},
   {text:'Add the 4 sides.',ask:{prompt:'How many cm of ribbon are needed?',answer:'30',unit:'cm',hint:'There are 2 long sides and 2 short sides.',wrong:{'15':'That is only half way round.','54':'That counts squares inside, not the edge.'}}}]},
  trap:{story:'Lina finds the perimeter of an 8 cm by 5 cm card. She writes 40 cm.',right:'She found the area instead of the perimeter',wrong:[['She should add 8 and 5 only','That goes only half way round the card.'],['She should write 40 cm²','Changing the unit does not fix it. The question asks for the edge.']],clue:'Does 40 count squares inside, or lengths round the edge?',fix:'8 + 5 + 8 + 5 = 26 cm.'},
  explain:{ask:'Use your table top to teach a friend area and perimeter.',say:['Area is all the space on the top.','We count squares that cover it.','Perimeter is the distance round the edge.','We add the lengths of the sides.']}},
};
export default lessons;
