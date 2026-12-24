import {f,draw,box,hand,type OwnLessons} from './types';
import type {FigureItem,Fill,Pt} from '../../primary/library/figure';
import {polar} from '../../primary/library/figure';
import type {PlayRound,Tool} from '../model';

const strip=(d:number,n:number):Tool=>({kind:'fractions',denominators:[d],shaded:[n]});

/* Hands-on challenges. */
const cut=(shape:'bar'|'circle',parts:number,shaded:number,lockParts?:boolean):Tool=>hand({mode:'cut',shape,parts,shaded,...(lockParts?{lockParts}:{})});
/** Start with one whole, finish with `shaded` of `parts`. Any equal amount counts. */
const cutRound=(ask:string,shape:'bar'|'circle',start:[number,number],end:[number,number],yes:string,hint:string):PlayRound=>({ask,tool:cut(shape,...start),done:cut(shape,...end),yes,hint,goal:t=>t.kind==='hands'&&t.mode==='cut'&&t.shaded*end[0]===end[1]*t.parts});
const sortRound=(ask:string,bins:string[],cards:string[],at:number[],yes:string,hint:string):PlayRound=>({ask,tool:hand({mode:'sort',bins,cards,at:cards.map(()=>null)}),done:hand({mode:'sort',bins,cards,at}),yes,hint});
const slideRound=(ask:string,min:number,max:number,step:number,start:number,end:number,yes:string,hint:string,more:{snap?:number;unit?:string;ticks?:number}={}):PlayRound=>({ask,tool:hand({mode:'slide',min,max,step,value:start,...more}),done:hand({mode:'slide',min,max,step,value:end,...more}),yes,hint});

/** Do the shaded squares of a 10-wide grid make one rectangle, `w` across and `h` down? */
const isBlock=(on:number[],w:number,h:number)=>{const c=Math.min(...on.map(k=>k%10)),r=Math.min(...on.map(k=>Math.floor(k/10)));return on.length===w*h&&on.every(k=>k%10<c+w&&Math.floor(k/10)<r+h);};

/* Drawings. */
/** A row of equal cells; `fill` colours each one. */
const cells=(n:number,w:number,fill:(i:number)=>Fill,x=0,y=0,h=2):FigureItem[]=>Array.from({length:n},(_,i):FigureItem=>({k:'poly',p:box(x+i*w,y,w,h),fill:fill(i)}));
const label=(x:number,y:number,t:string):FigureItem=>({k:'text',at:[x,y],t});
/** Under (or over) a row: a measuring line with its label. */
const span=(x0:number,x1:number,t:string,y=0,below=true):FigureItem=>({k:'side',a:[x0,y],b:[x1,y],t,flip:below,bar:true});
const HUE:Fill[]=['b','c','a','d'];
/** `bars` sandwiches side by side, each cut into `parts`; `who` says whose piece each one is (-1 for nobody yet). */
const food=(name:string,bars:number,parts:number,who:(bar:number,i:number)=>number,each='sandwich',extra:FigureItem[]=[]):Tool=>draw(name,[...Array.from({length:bars},(_,j):FigureItem[]=>[
 ...cells(parts,4/parts,i=>{const k=who(j,i);return k<0?'paper':HUE[k%4];},j*5,0,2.4),label(j*5+2,-.9,bars>3?String(j+1):`${each} ${j+1}`)]).flat(),...extra]);

const CHILD=['Ana','Ben','Cy','Dee'];
/* ---------- areas ---------- */
/** A triangle on a base, with its height dropped from the top corner. */
const tri=(name:string,a:Pt,b:Pt,c:Pt,extra:FigureItem[]=[],fill:Fill='c'):Tool=>draw(name,[{k:'poly',p:[a,b,c],fill},...extra]);
const height=(x:number,y0:number,y1:number,dir=1):FigureItem[]=>[{k:'line',p:[[x,y0],[x,y1]],dash:true},{k:'angle',at:[x,y0],a:[x,y1],b:[x+dir,y0],right:true}];
/** The third corner of the triangle used in the exterior-angle example (40° and 65° on a base of 7). */
const apex7=():Pt=>polar([0,0],7*Math.sin(65*Math.PI/180)/Math.sin(75*Math.PI/180),40);
/* ---------- solids ---------- */
const DX=.5,DY=.35;
/** Unit cubes: `a` across, `b` layers high, `c` deep. */
const cubes=(name:string,a:number,b:number,c:number,x=0):FigureItem[]=>[
 ...Array.from({length:a*b},(_,i):FigureItem=>({k:'poly',p:box(x+i%a,Math.floor(i/a),1,1),fill:'c',thin:true})),
 ...Array.from({length:a*c},(_,i):FigureItem=>{const u=x+i%a+Math.floor(i/a)*DX,v=b+Math.floor(i/a)*DY;return {k:'poly',p:[[u,v],[u+1,v],[u+1+DX,v+DY],[u+DX,v+DY]],fill:'a',thin:true};}),
 ...Array.from({length:b*c},(_,i):FigureItem=>{const j=Math.floor(i/b),u=x+a+j*DX,v=i%b+j*DY;return {k:'poly',p:[[u,v],[u+DX,v+DY],[u+DX,v+DY+1],[u,v+1]],fill:'b',thin:true};}),
 label(x+a/2,-.8,name)];
const solid=(name:string,a:number,b:number,c:number):Tool=>draw(`${a} by ${c} by ${b} unit cubes`,cubes(name,a,b,c));
/** A glass tank `l` long, `w` wide, `h` high, with water `d` deep. Units are centimetres. */
const tank=(l:number,w:number,h:number,d:number,names:{l?:string;w?:string;h?:string;d?:string}):Tool=>{
 const s=.55,dx=w*s,dy=w*s*.7;
 const items:FigureItem[]=[
  {k:'poly',p:box(0,0,l,d),fill:'c'},{k:'poly',p:[[0,d],[l,d],[l+dx,d+dy],[dx,d+dy]],fill:'c',thin:true},{k:'poly',p:[[l,0],[l+dx,dy],[l+dx,d+dy],[l,d]],fill:'c',thin:true},
  {k:'poly',p:box(0,0,l,h)},{k:'line',p:[[0,h],[dx,h+dy],[l+dx,h+dy],[l,h]]},{k:'line',p:[[l+dx,h+dy],[l+dx,dy],[l,0]]}];
 if(names.l)items.push({k:'side',a:[0,0],b:[l,0],t:names.l,flip:true,bar:true});
 if(names.d)items.push({k:'side',a:[0,0],b:[0,d],t:names.d,bar:true});
 if(names.h)items.push({k:'side',a:[l+dx,dy],b:[l+dx,h+dy],t:names.h,flip:true,bar:true});
 if(names.w)items.push(label(l+dx/2+1.6,dy/2-.6,names.w));
 return draw('A rectangular tank with water in it',items);
};
/* ---------- pie charts ---------- */
/** Sectors clockwise from the top; `share` is each one's fraction of the circle. */
const pie=(name:string,parts:[share:number,text:string][],shade:number[]=parts.map((_,i)=>i)):Tool=>{
 let from=90;
 return draw(name,parts.flatMap(([share,text],i):FigureItem[]=>{const to=from-share*360,mid=(from+to)/2,c=Math.cos(mid*Math.PI/180),out:FigureItem[]=[{k:'sector',c:[0,0],r:4,from:to,to:from,fill:shade.includes(i)?HUE[i%4]:'paper'},{k:'text',at:polar([0,0],4.9,mid),t:text,dx:c*text.length*3}];from=to;return out;}));
};

const lessons:OwnLessons={
/* ================= Fractions ================= */
'p6f-frac-01':{
 outcome:'say what each person gets, as a fraction, when some wholes are shared equally',
 warm:{link:'Sharing gives equal pieces. First, name pieces of one whole.',ask:'A cake is cut into 5 equal pieces. What fraction of the cake are 2 pieces?',answer:'2/5',clue:'The bottom number counts all the equal pieces. The top number counts the pieces you take.',then:'There are 5 equal pieces and you take 2, so it is 2/5.',tool:strip(5,2)},
 play:[
  cutRound('1 pizza is shared equally by 4 children. Cut the pizza, then shade what 1 child gets.','circle',[1,0],[4,1],'1 pizza shared by 4 gives 1 quarter each. The shaded piece is 1 out of 4 equal pieces.','4 children need 4 equal pieces. Then shade the pieces for only 1 child.'),
  cutRound('Now 3 pizzas for 4 children. Each child takes 1 quarter from every pizza. On this one circle, shade everything 1 child gets.','circle',[1,0],[4,3],'3 pizzas shared by 4 gives 3 quarters each. 3 shared by 4 is written 3 over 4.','How many pizzas are there? The child gets one quarter from each of them.'),
  cutRound('2 waffles are shared equally by 5 children. Each child takes 1 fifth of every waffle. Show 1 child’s share on this bar.','bar',[1,0],[5,2],'2 shared by 5 gives 2 fifths each. The number shared is on top and the number of children is below.','5 children means 5 equal pieces in a waffle. There are 2 waffles to take from.')],
 predict:{ask:'3 cakes are shared equally by 4 children. Does 1 child get more than 1 whole cake or less?',right:'Less than 1 whole cake',wrong:'More than 1 whole cake',why:'There are fewer cakes than children, so nobody can have a whole one. 4 whole cakes would be needed for that.',look:'Ask who is sharing and what is shared. What is shared goes on top. The number of sharers goes below.',goal:'write a sharing story as a fraction'},
 guide:{title:'Share every whole',setup:'2 sandwiches are shared equally by 3 children. What fraction of a sandwich does each child get?',frames:[
  f('Here are 2 sandwiches and 3 children. There are not enough for 1 whole sandwich each, so we cut.',food('2 whole sandwiches',2,1,()=>-1)),
  f('Cut every sandwich into 3 equal pieces, because there are 3 children.',food('2 sandwiches cut into thirds',2,3,()=>-1)),
  f('Give each child 1 piece from each sandwich. Each colour shows 1 child. Ana has 2 pieces, and each piece is 1 third.',food('Each colour is one child; Ana has the gold pieces',2,3,(_,i)=>i,'sandwich',[label(.67,3.1,'Ana'),label(5.67,3.1,'Ana')]),'1/3 + 1/3 = 2/3'),
  f('So 2 sandwiches shared by 3 gives each child 2 thirds. The line in a fraction means shared by.',food('Ana gets the gold pieces',2,3,(_,i)=>i===0?0:-1),'2 ÷ 3 = 2/3')]},
 together:{problem:'3 sheets of paper are shared equally by 8 pupils. What fraction of a sheet does each pupil get?',steps:[
  {text:'There are 8 pupils, so we cut every sheet into equal pieces, one piece for each pupil.',tool:food('3 whole sheets',3,1,()=>-1,'sheet')},
  {text:'Each pupil takes 1 piece from every sheet.',tool:food('3 sheets cut into eighths',3,8,(_,i)=>i===0?0:-1,'sheet'),ask:{prompt:'Into how many equal pieces is each sheet cut?',answer:'8',hint:'One piece for each pupil.',wrong:{'3':'3 is the number of sheets. The pieces are for the pupils.','24':'24 counts the pieces in all 3 sheets. Count one sheet.'}}},
  {text:'The gold pieces are what 1 pupil gets. Name them as part of one sheet.',tool:food('One pupil gets the gold pieces',3,8,(_,i)=>i===0?0:-1,'sheet'),ask:{prompt:'What fraction of a sheet does each pupil get?',answer:'3/8',hint:'Count the gold pieces. How big is each one?',wrong:{'8/3':'That is more than 2 whole sheets each. The sheets are shared, so the number of sheets goes on top.','1/8':'That is the piece from just one sheet. The pupil gets one from every sheet.'}}},
  {text:'Each pupil gets 3 eighths of a sheet. So 3 shared by 8 is 3 eighths.',math:'3 ÷ 8 = 3/8'}]},
 trap:{story:'2 pies are shared equally by 5 people. Ali says each person gets 5/2 of a pie. What went wrong?',tool:food('2 pies cut into fifths',2,5,(_,i)=>i===0?0:-1,'pie'),right:'He put the people on top. The pies being shared go on top',wrong:[['He should have added 2 and 5 to get 7','Adding does not share anything. Picture each pie cut for 5 people.'],['Each person should get 1 fifth of a pie','That is the share from only one pie. There are two pies.']],clue:'Can one person get more than a whole pie when 5 people share only 2?',fix:'The 2 pies are shared by 5, so each person gets 2/5 of a pie.'},
 explain:{ask:'Explain to a friend why 2 sandwiches shared by 3 gives 2 thirds each.',say:['Cut each sandwich into 3 equal pieces.','Each child takes 1 piece from each sandwich.','That is 2 pieces, and each piece is 1 third.'],tool:food('Each colour is one child',2,3,(_,i)=>i)}},

'p6f-frac-02':{
 outcome:'write a division such as 5 ÷ 4 as a fraction, and as a mixed number when it is more than 1',
 warm:{link:'Some shares are more than 1 whole. Count small pieces inside wholes.',ask:'How many quarters make 2 wholes?',answer:'8',clue:'How many quarters make 1 whole? Then think about 2 wholes.',then:'1 whole is 4 quarters, so 2 wholes are 8 quarters.'},
 play:[
  sortRound('Is each share more than 1 whole, or less than 1 whole?',['Less than 1','More than 1'],['2 ÷ 3','7 ÷ 2','3 ÷ 8','9 ÷ 4','5 ÷ 6'],[0,1,0,1,0],'When the number shared is smaller than the number of sharers, each gets less than 1. When it is bigger, each gets more than 1.','Think of cakes and children. Is there at least 1 cake for every child?'),
  slideRound('9 oranges are shared by 2 people. Move the marker to what each person gets.',0,6,.5,0,4.5,'Each person gets 4 wholes and 1 half. So 9 ÷ 2 is 9 halves, which is the same as 4 and a half.','Give out whole oranges first. Then share the one left over.',{ticks:6}),
  sortRound('Match each division with its fraction.',['is 3/4','is 4/3','is 5/2'],['3 ÷ 4','4 ÷ 3','5 ÷ 2','6 ÷ 8','10 ÷ 4'],[0,1,2,0,2],'The first number goes on top and the second goes below. Some divisions give equal fractions.','Write each card as a fraction first, then make it simpler.')],
 predict:{ask:'5 waffles are shared equally by 4 children. Does 1 child get more than 1 whole waffle?',right:'Yes, 1 whole and a bit more',wrong:'No, only 4 fifths of a waffle',why:'There is 1 waffle for each child and still 1 left over. So each share is bigger than 1 whole. 4 fifths has the numbers the wrong way round.',look:'The number being shared goes on top. Then check whether there is enough for 1 whole each.',goal:'write a division as a fraction or mixed number'},
 guide:{title:'More than one each',setup:'5 waffles are shared equally by 4 children. How much waffle does each child get?',frames:[
  f('Here are 5 waffles and 4 children. First give each child 1 whole waffle. Each colour is 1 child.',food('4 waffles given out, 1 left',5,1,j=>j<4?j:-1,'waffle')),
  f('1 waffle is left. Cut it into 4 equal pieces and give 1 quarter to each child.',food('The last waffle cut into quarters',5,4,(j,i)=>j<4?j:i,'waffle')),
  f('So each child has 1 whole and 1 quarter. Count it in quarters and that is 5 quarters.',food('Ana gets the gold parts',5,4,(j,i)=>j===0||j===4&&i===0?0:-1,'waffle'),'1 + 1/4 = 5/4'),
  f('So 5 shared by 4 is 5 quarters. The 5 goes on top because it was shared. It is the same as 1 and a quarter.',food('Ana gets 5 quarters',5,4,(j,i)=>j===0||j===4&&i===0?0:-1,'waffle'),'5 ÷ 4 = 5/4')]},
 together:{problem:'7 m of rope is cut into 2 equal pieces. How long is each piece?',steps:[
  {text:'We need 2 equal pieces from 7 m of rope. First give each piece as many whole metres as we can.',tool:{kind:'line',min:0,max:7,start:0,jumps:[3,3],step:1}},
  {text:'The 2 pieces have 3 whole metres each, and 1 metre is still left.',math:'7 − 3 − 3 = 1',tool:{kind:'line',min:0,max:7,start:0,jumps:[3,3],step:1},ask:{prompt:'The last metre is shared by the 2 pieces. What fraction of a metre does each get?',answer:'1/2',hint:'1 shared by 2.',wrong:{'2':'That is the number of pieces. Each gets only part of the last metre.','1':'Then one piece gets the whole metre and the other gets none.'}}},
  {text:'Now write the whole division as one fraction.',math:'7 ÷ 2',tool:food('Two equal pieces of rope',2,1,()=>-1,'piece'),ask:{prompt:'What is 7 ÷ 2 as a fraction?',answer:'7/2',hint:'What was shared goes on top.',wrong:{'2/7':'That puts the number of pieces on top. 2/7 of a metre is very short.','3':'3 leaves out the last metre, which was shared too.'}}},
  {text:'Each piece is 7 halves of a metre, which is 3 and a half metres.',math:'7 ÷ 2 = 7/2'}]},
 trap:{story:'Mei pours 3 litres of juice equally into 10 cups. She writes that each cup gets 10/3 litres. What went wrong?',tool:strip(10,3),right:'She swapped the numbers. The 3 litres being shared go on top',wrong:[['She should have taken 3 away from 10','Taking away does not share the juice equally among the cups.'],['Each cup should get 7 litres','7 litres is more than all the juice. Each cup gets a small part.']],clue:'Would 1 cup hold more juice than you had to begin with?',fix:'3 litres are shared by 10 cups, so each cup gets 3/10 of a litre.'},
 explain:{ask:'Explain to a friend why 5 ÷ 4 is 5 quarters.',say:['5 waffles are shared by 4 children.','Each child gets 1 whole waffle and 1 quarter of the last one.','1 whole is 4 quarters, so the share is 5 quarters.'],tool:food('Ana gets the gold parts',5,4,(j,i)=>j===0||j===4&&i===0?0:-1,'waffle')}},

'p6f-frac-03':{
 outcome:'write a fraction as a decimal by renaming it in tenths or hundredths',
 warm:{link:'Decimals are counted in tenths and hundredths.',ask:'How many hundredths make 1 tenth?',answer:'10',clue:'Picture a square of 100 small squares. One column is 1 tenth.',then:'1 column has 10 small squares, so 1 tenth is 10 hundredths.'},
 play:[
  {ask:'This strip is 1 whole, cut into 10 tenths. Shade 1 half of it.',tool:hand({mode:'grid',w:10,h:1,on:[]}),done:hand({mode:'grid',w:10,h:1,on:[0,1,2,3,4]}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===5,yes:'1 half covers 5 tenths, so 1 half is 0.5.',hint:'Half of the 10 pieces.'},
  {ask:'This square has 100 small squares. Shade 1 fifth of it.',tool:hand({mode:'grid',w:10,h:10,on:[]}),done:hand({mode:'grid',w:10,h:10,on:Array.from({length:20},(_,i)=>i)}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===20,yes:'1 fifth covers 20 small squares. That is 20 hundredths, or 0.20, the same as 0.2.',hint:'Share the 100 squares into 5 equal groups. Shade one group. You can drag to shade rows.'},
  sortRound('Which decimal is each fraction?',['0.5','0.2','0.75'],['1/2','3/4','1/5','5/10','75/100','2/10'],[0,2,1,0,2,1],'Fractions that cover the same part of the whole get the same decimal.','Change each fraction into hundredths. A half of 100 is 50.')],
 predict:{ask:'1 quarter of a 100-square grid is shaded. Which decimal is it?',right:'0.25',wrong:'0.4',why:'1 quarter is 25 of the 100 squares, so it is 25 hundredths. 0.4 is 4 tenths, which is 40 squares.',look:'Turn the fraction into tenths or hundredths first. The bottom number is not the decimal.',goal:'turn a fraction into a decimal'},
 guide:{title:'Rename, then write',setup:'Write 3/5 and 1/4 as decimals.',frames:[
  f('This strip is 1 whole. 3 fifths of it is shaded.',strip(5,3),'3/5'),
  f('A decimal needs tenths. Cut each fifth into 2, and you get 10 tenths. The same part is 6 tenths.',strip(10,6),'3/5 = 6/10'),
  f('6 tenths is written 0.6. The first place after the point is for tenths.',strip(10,6),'6/10 = 0.6'),
  f('Quarters cannot be cut evenly into tenths, so use 100 squares. 1 quarter is 25 squares.',{kind:'hundred',shaded:25,hideValue:true},'1/4 = 25/100'),
  f('25 hundredths is written 0.25. That is 2 tenths and 5 hundredths.',{kind:'hundred',shaded:25,hideValue:true},'25/100 = 0.25')]},
 together:{problem:'Write 7/20 as a decimal.',steps:[
  {text:'20 goes into 100 exactly, so we can rename twentieths as hundredths. Each twentieth is 5 small squares.',tool:{kind:'hundred',shaded:5},math:'1/20 = 5/100'},
  {text:'Now we have 7 twentieths.',tool:strip(20,7),ask:{prompt:'How many hundredths is 7 twentieths?',answer:'35',hint:'Each twentieth is 5 hundredths.',wrong:{'7':'7 is the number of twentieths. Each one is worth 5 small squares.','12':'Multiply 7 by 5. Do not add them.'}}},
  {text:'Write those hundredths as a decimal.',tool:strip(20,7),ask:{prompt:'What is 7/20 as a decimal?',answer:'0.35',hint:'Hundredths need 2 places after the point.',wrong:{'0.7':'0.7 is 7 tenths. We have twentieths, not tenths.','3.5':'That is more than 3 wholes. 7/20 is less than 1.'}}},
  {text:'7 twentieths is 0.35. It is a bit less than half, which fits.',math:'7/20 = 35/100 = 0.35'}]},
 trap:{story:'Devi writes 3/4 as 3.4. What went wrong?',tool:strip(4,3),right:'She copied the two numbers around a point instead of renaming in hundredths',wrong:[['She should have written 4.3','Swapping the digits still does not show how big the part is.'],['She should have written 0.34','That still just copies the digits. Find how many hundredths 3 quarters is.']],clue:'Is 3 quarters more than 3 wholes or less than 1 whole?',fix:'3/4 = 75/100 = 0.75.'},
 explain:{ask:'Explain to a friend why 3/5 is 0.6, using the strip.',say:['Cut each fifth into 2 to make tenths.','The 3 fifths become 6 tenths.','6 tenths is written 0.6.'],tool:strip(10,6)}},

'p6f-frac-04':{
 outcome:'divide a fraction by a whole number and name one share as part of the whole',
 warm:{link:'To share a fraction, you often cut its pieces smaller.',ask:'How many sixths make 1/2?',answer:'3',clue:'Cut a bar into 6 equal pieces. How many of them cover half?',then:'Half of 6 pieces is 3 pieces, so 1/2 is 3 sixths.',tool:strip(2,1)},
 play:[
  cutRound('Half a bar of chocolate is shaded. 2 children share it. Cut the bar so you can shade 1 child’s share.','bar',[2,1],[4,1],'Half shared by 2 is 1 quarter of the bar. The share got smaller and the piece count got bigger.','Cut the whole bar into more pieces. Then shade half of the old shaded part.'),
  cutRound('Now 1 third of a bar is shared by 2. Show 1 share.','bar',[3,1],[6,1],'1 third shared by 2 is 1 sixth of the whole bar.','Cut every third into 2. How many pieces does the whole bar have then?'),
  cutRound('3 fifths of a bar is shared by 2 friends. Show 1 friend’s share.','bar',[5,3],[10,3],'Cutting every fifth in half makes 6 shaded tenths, so each friend gets 3 tenths.','3 pieces cannot be split fairly yet. Cut every piece in half.')],
 predict:{ask:'3 quarters of a cake is shared by 2 children. Is 1 share more or less than 3 quarters?',right:'Less than 3 quarters',wrong:'More than 3 quarters',why:'Sharing gives each child only part of what was there. More than 3 quarters for each would be more cake than you have.',look:'Cut the shaded part into equal shares. Then count pieces of the whole, not just the shaded ones.',goal:'share a fraction and name one share'},
 guide:{title:'Cut smaller, then share',setup:'3/4 of a cake is shared equally by 2 children. What fraction of the whole cake does 1 child get?',frames:[
  f('The strip is the whole cake. We have 3 quarters of it to share between 2 children.',strip(4,3),'3/4'),
  f('3 pieces do not split fairly into 2. So cut every quarter in half. Now there are 8 eighths, and 6 are shaded.',strip(8,6),'3/4 = 6/8'),
  f('Share the 6 shaded pieces between 2 children. Each child gets 3 pieces.',strip(8,3),'6 ÷ 2 = 3'),
  f('Name the share using the whole cake. There are 8 pieces in the whole cake, so 1 child gets 3 eighths.',strip(8,3),'3/4 ÷ 2 = 3/8')]},
 together:{problem:'2/3 of a litre of milk is poured equally into 3 cups. What fraction of a litre is in each cup?',steps:[
  {text:'There are 3 cups but only 2 pieces of milk. That cannot be shared fairly yet, so we cut every third into 3 smaller pieces.',tool:strip(3,2)},
  {text:'The whole litre is now cut into smaller pieces, all the same size.',tool:strip(9,6),ask:{prompt:'How many small pieces are in the whole litre?',answer:'9',hint:'3 thirds, and each is cut into 3.',wrong:{'6':'6 counts only the milk. Count the whole litre.','3':'That was before we cut each third.'}}},
  {text:'The milk is 6 of those pieces. Share the 6 pieces among the 3 cups.',math:'2/3 = 6/9',tool:strip(9,6),ask:{prompt:'What fraction of a litre is in 1 cup?',answer:'2/9',hint:'Find how many pieces 1 cup gets. Each piece is 1 ninth.',wrong:{'2/6':'Name the pieces out of the whole litre, not out of the milk.','6/9':'That is all the milk. Share it among the 3 cups.','2':'2 is the number of pieces in 1 cup. Name them as a fraction of a litre.'}}},
  {text:'Each cup holds 2 ninths of a litre. Check: 3 cups of 2 ninths make 6 ninths, which is 2 thirds.',math:'2/3 ÷ 3 = 2/9',tool:strip(9,2)}]},
 trap:{story:'Ravi works out 1/2 ÷ 3 and writes 3/2. What went wrong?',tool:strip(2,1),right:'He made 3 lots of one half instead of cutting it into 3 shares',wrong:[['He should have taken 3 away from 2','Taking away does not cut the half into equal shares.'],['Half cannot be shared by 3 because 3 is odd','It can. Cut each half into 3, and there are sixths.']],clue:'Should 1 share be bigger or smaller than what we started with?',fix:'Cut each half into 3. One share is 1 sixth, so 1/2 ÷ 3 = 1/6.'},
 explain:{ask:'Explain to a friend why 3 quarters shared by 2 is 3 eighths.',say:['Cut every quarter in half.','The 3 quarters become 6 eighths.','Share 6 pieces between 2, so each gets 3 eighths.'],tool:strip(8,3)}},

'p6f-frac-05':{
 outcome:'find how many fraction-sized pieces fit into a whole number or a fraction',
 warm:{link:'To fit pieces into an amount, cut the amount into the same size.',ask:'How many sixths make 2/3?',answer:'4',clue:'Cut each third into 2 pieces. Count the pieces in 2 thirds.',then:'1 third is 2 sixths, so 2 thirds is 4 sixths.',tool:strip(3,2)},
 play:[
  {...cutRound('This ribbon is 1 m long. Cut it into pieces of 1/4 m and shade every piece that fits.','bar',[1,0],[4,4],'4 pieces fit in 1 m. So 1 ÷ 1/4 = 4. The answer is bigger than 1.','Cut the metre into quarters. Then shade all of them.'),goal:t=>t.kind==='hands'&&t.mode==='cut'&&t.parts===4&&t.shaded===4},
  {ask:'This bar is 1 m of ribbon, and 1/2 m is shaded. Cut the bar into sixths and keep the same length shaded.',tool:cut('bar',2,1),done:cut('bar',6,3),yes:'3 sixths fill the half. So 3 pieces of 1/6 m fit into 1/2 m.',hint:'Cut the whole bar into 6. The shaded length must not change.'},
  sortRound('How many pieces fit? Put each card in its box.',['2 fit','4 fit','6 fit'],['1 ÷ 1/2','1 ÷ 1/4','2 ÷ 1/2','3 ÷ 1/2','2 ÷ 1/3','1/2 ÷ 1/4'],[0,1,1,2,2,0],'Dividing asks how many pieces fit. Small pieces give big answers.','Ask how many pieces fit into 1 whole first. Then count the wholes.')],
 predict:{ask:'2 cups of rice are served in scoops of 1/3 cup. Will there be more than 2 scoops or fewer?',right:'More than 2 scoops',wrong:'Fewer than 2 scoops',why:'Each scoop is smaller than 1 cup, so every cup gives several scoops. Dividing by a fraction does not make it smaller.',look:'Ask how many of the small size fit inside the big amount. Cut both into the same size pieces.',goal:'find how many pieces of a fraction fit'},
 guide:{title:'How many fit?',setup:'A pot has 2 litres of soup. A small cup holds 1/3 of a litre. How many cups can be filled?',frames:[
  f('Here are 2 litres of soup, shown as 2 bars. We ask how many thirds of a litre fit inside.',food('2 litres',2,1,()=>-1,'litre')),
  f('Cut each litre into 3 thirds. Each third fills 1 cup.',food('2 litres cut into thirds',2,3,()=>-1,'litre')),
  f('1 litre fills 3 cups. 2 litres have 2 lots of 3, so 6 cups can be filled.',food('6 thirds in 2 litres',2,3,j=>j,'litre'),'2 × 3 = 6'),
  f('So 2 divided by 1 third makes 6. It is the same as multiplying by 3, the fraction turned upside down.',food('6 cups in 2 litres',2,3,j=>j,'litre'),'2 ÷ (1/3) = 6')]},
 together:{problem:'A ribbon is 3/4 m long. How many pieces of 3/8 m can be cut from it?',steps:[
  {text:'The pieces are measured in eighths, so we count the ribbon in eighths too.',tool:strip(4,3),math:'3/4'},
  {text:'Cut every quarter into 2 to make eighths.',tool:strip(8,6),ask:{prompt:'3/4 of a metre is how many eighths?',answer:'6',hint:'Each quarter is 2 eighths.',wrong:{'3':'3 is the number of quarters. Each quarter holds 2 eighths.','8':'8 eighths make the whole metre. The ribbon is shorter.'}}},
  {text:'Each piece uses 3 eighths of a metre.',tool:strip(8,6),ask:{prompt:'How many pieces can be cut?',answer:'2',hint:'Group the shaded eighths in threes.',wrong:{'6':'6 is the number of eighths. Each piece needs 3 of them.','3':'3 is the size of one piece in eighths. Count the groups.'}}},
  {text:'2 pieces fit. The shortcut agrees, because 3 quarters times 8 thirds makes 2.',math:'3/4 ÷ (3/8) = 2'}]},
 trap:{story:'Jun works out 3 ÷ 1/4 and writes 3/4. What went wrong?',tool:food('3 wholes cut into quarters',3,4,()=>-1,'whole'),right:'He found a quarter of 3 instead of counting the quarters inside 3',wrong:[['He should have taken 1/4 away from 3','Taking away once does not tell how many quarters fit.'],['A whole number cannot be divided by a fraction','It can. It asks how many of that fraction fit inside.']],clue:'How many quarters are there in just 1 whole?',fix:'1 whole has 4 quarters, so 3 wholes have 12. So 3 ÷ 1/4 = 12.'},
 explain:{ask:'Explain to a younger pupil why 2 ÷ 1/3 is 6.',say:['It asks how many thirds fit into 2 wholes.','Each whole holds 3 thirds.','So 2 wholes hold 6 thirds.'],tool:food('6 thirds in 2 wholes',2,3,j=>j,'whole')}},
/* ================= Decimals ================= */
'p6f-dec-01':{
 outcome:'multiply and divide decimals by counting in tenths, and check that the answer is a sensible size',
 warm:{link:'Decimals are just counts of tenths and hundredths.',ask:'3 groups of 4 tenths make how many tenths?',answer:'12',clue:'Count 4 tenths, then 4 tenths more, then 4 tenths more.',then:'3 × 4 tenths is 12 tenths.'},
 play:[
  {ask:'Make 4 groups of 0.3. Then swap ten tenths for 1 one.',tool:hand({mode:'blocks',places:[1,.1],counts:[0,0]}),done:hand({mode:'blocks',places:[1,.1],counts:[1,2]}),yes:'4 lots of 3 tenths are 12 tenths. That is 1 one and 2 tenths, or 1.2.',hint:'How many tenths are in 4 lots of 3? Add them, then swap ten of them.'},
  {ask:'This square is 1 whole. Shade a rectangle 6 squares across and 3 squares down.',tool:hand({mode:'grid',w:10,h:10,on:[]}),done:hand({mode:'grid',w:10,h:10,on:[0,1,2,3,4,5,10,11,12,13,14,15,20,21,22,23,24,25]}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&isBlock(t.on,6,3),yes:'6 tenths by 3 tenths gives 18 hundredths. So 0.6 × 0.3 = 0.18, smaller than both.',hint:'3 rows, with 6 squares in each row.'},
  sortRound('Without working it out fully, is each answer bigger or smaller than 4?',['Bigger than 4','Smaller than 4'],['4 × 1.5','4 × 0.5','4 ÷ 0.5','4 ÷ 2'],[0,1,0,1],'Multiplying by less than 1 makes it smaller. Dividing by less than 1 makes it bigger.','Ask: is it more than 1 lot, or only part of 4? And how many halves fit in 4?')],
 predict:{ask:'0.4 of a square is shaded. We keep only 0.3 of that shaded part. Is the answer more or less than 0.4?',right:'Less than 0.4',wrong:'More than 0.4',why:'Keeping only part of a part leaves less than you had. So multiplying by a decimal under 1 makes a smaller answer.',look:'Count in tenths or hundredths first. Then check if the answer should be bigger or smaller.',goal:'multiply and divide decimals and check the size'},
 guide:{title:'Parts of parts',setup:'Find 0.4 × 0.3. Then find 0.8 ÷ 0.2.',frames:[
  f('The square is 1 whole. Shade 4 columns. That is 4 tenths of the square.',draw('A 10 by 10 square with 4 columns shaded',Array.from({length:100},(_,i):FigureItem=>({k:'poly',p:box(i%10,Math.floor(i/10),1,1),fill:i%10<4?'c':'paper',thin:true}))),'0.4'),
  f('Now keep 3 tenths of that shaded part. That means 3 rows of the shaded columns.',draw('3 rows of the 4 shaded columns are darker',Array.from({length:100},(_,i):FigureItem=>({k:'poly',p:box(i%10,9-Math.floor(i/10),1,1),fill:i%10<4?(i<30?'shade':'c'):'paper',thin:true}))),'0.4 × 0.3'),
  f('The dark part has 12 small squares out of 100. That is 12 hundredths, so the answer is 0.12.',draw('12 dark squares out of 100',Array.from({length:100},(_,i):FigureItem=>({k:'poly',p:box(i%10,9-Math.floor(i/10),1,1),fill:i%10<4&&i<30?'shade':'paper',thin:true}))),'0.4 × 0.3 = 0.12'),
  f('For dividing, ask how many fit. 0.8 is 8 tenths, and 0.2 is 2 tenths. 4 lots of 2 tenths fit into 8 tenths.',draw('8 tenths grouped in 4 pairs',cells(8,1.2,i=>HUE[Math.floor(i/2)])),'0.8 ÷ 0.2 = 4')]},
 together:{problem:'A ribbon is 1.4 m long. Find 0.3 of its length.',steps:[
  {text:'Count the length in tenths. 1.4 is 14 tenths, and 0.3 is 3 tenths.',tool:{kind:'line',min:0,max:2,start:0,jumps:[1.4],step:.2}},
  {text:'Multiply the two counts first. Tenths of tenths will be hundredths.',tool:{kind:'line',min:0,max:2,start:0,jumps:[1.4],step:.2},ask:{prompt:'What is 14 × 3?',answer:'42',hint:'3 lots of 10, and 3 lots of 4.',wrong:{'17':'Multiply the two numbers. Do not add them.'}}},
  {text:'The answer counts hundredths.',ask:{prompt:'What is 0.3 of 1.4 m, in metres?',answer:'0.42',hint:'Write that many hundredths. It should be shorter than the ribbon.',unit:'m',wrong:{'4.2':'That is longer than the ribbon. A part of the ribbon must be shorter.','42':'That is the count of hundredths. Put the digits in their places.'}}},
  {text:'0.3 of the ribbon is 0.42 m. It is shorter than 1.4 m, so the size makes sense.',math:'1.4 × 0.3 = 0.42'}]},
 trap:{story:'Siti works out 0.2 × 0.4 and writes 0.8. What went wrong?',right:'She did not notice that tenths times tenths gives hundredths',wrong:[['She should have added 0.2 and 0.4','Adding does not find part of a part.'],['She should have written 8','8 wholes is far bigger than either number.']],clue:'On a 100-square grid, how many squares are 2 columns by 4 rows?',fix:'2 tenths of 4 tenths is 8 small squares out of 100, so 0.2 × 0.4 = 0.08.'},
 explain:{ask:'Explain to a friend why 0.8 ÷ 0.2 is 4.',say:['Dividing asks how many 0.2 fit into 0.8.','0.8 is 8 tenths and 0.2 is 2 tenths.','8 tenths holds 4 groups of 2 tenths.'],tool:draw('8 tenths grouped in 4 pairs',cells(8,1.2,i=>HUE[Math.floor(i/2)]))}},

'p6f-dec-02':{
 outcome:'keep sharing into tenths and hundredths to write a division as a decimal',
 warm:{link:'First share whole things and see what is left over.',ask:'13 marbles are shared among 4 children, 3 each. How many are left?',answer:'1',clue:'How many marbles do 4 children with 3 each use?',then:'4 × 3 = 12, and 13 − 12 leaves 1.'},
 play:[
  {ask:'3 dollars are shared by 4 friends. Put 1 friend’s share on the counter.',tool:hand({mode:'pay',coins:[100,50,20,10,5],paid:[0,0,0,0,0]}),done:hand({mode:'pay',coins:[100,50,20,10,5],paid:[0,1,1,0,1]}),yes:'Each friend gets 75 cents. 3 ÷ 4 = 0.75, even though no whole dollar could be given.',hint:'No friend can have a whole dollar. Think of 300 cents shared by 4.'},
  slideRound('5 m of rope is shared into 4 equal pieces. Move the marker to the length of 1 piece.',1,2,.05,1,1.25,'Each piece is 1.25 m. The last 1 m was cut into quarters, which are 25 hundredths.','Each piece gets 1 whole metre first. Then share the 1 m left over.',{unit:'m'}),
  {ask:'Put the steps for 9 ÷ 4 as a decimal in order.',tool:hand({mode:'order',cards:['Share the tenths','Change what is left into tenths','Share the whole ones','Share hundredths if some are left']}),done:hand({mode:'order',cards:['Share the whole ones','Change what is left into tenths','Share the tenths','Share hundredths if some are left']}),yes:'Share the biggest units first, then change the leftover into smaller units and share again.',hint:'Which can you share first: whole ones or tiny pieces?'}],
 predict:{ask:'4 children share 7 wholes. Each gets 1 and there are 3 left. What should happen to the 3 left?',right:'Cut them into tenths and keep sharing',wrong:'Write the 3 after the point',why:'The 3 left are whole ones, not tenths. Cutting them into 30 tenths lets everyone have an equal share. Writing 1.3 would be a different amount.',look:'When something is left over, change it into units 10 times smaller, then share again.',goal:'divide and write the answer as a decimal'},
 guide:{title:'Keep on sharing',setup:'Find 7 ÷ 4 as a decimal.',frames:[
  f('There are 7 wholes and 4 children. Each child gets 1 whole, and 3 wholes are left.',draw('4 children each have 1 whole; 3 wholes are left',[...[0,1,2,3].flatMap((i):FigureItem[]=>[{k:'poly',p:box(i*2,3,1.6,1.6),fill:HUE[i]},label(i*2+.8,2.4,CHILD[i])]),...[0,1,2].map((i):FigureItem=>({k:'poly',p:box(i*2,0,1.6,1.6),fill:'paper'})),label(8,.8,'left')]),'7 − 4 = 3'),
  f('Cut the 3 wholes into 30 tenths. Each child gets 7 tenths, and 2 tenths are left.',draw('Each child has 7 tenths',[...[0,1,2,3].flatMap((i):FigureItem[]=>[...cells(7,.35,()=>HUE[i],0,i*1.2,.8),label(-1,i*1.2+.4,CHILD[i])]),...cells(2,.35,()=>'paper',4,0,.8),label(5.8,.4,'left')]),'30 − 28 = 2'),
  f('Cut the 2 tenths into 20 hundredths. Each child gets 5 hundredths, and nothing is left.',draw('Each child has 7 tenths and 5 hundredths',[0,1,2,3].flatMap((i):FigureItem[]=>[...cells(7,.35,()=>HUE[i],0,i*1.2,.8),...cells(5,.12,()=>'shade',2.7,i*1.2,.8),label(-1,i*1.2+.4,CHILD[i])])),'20 ÷ 4 = 5'),
  f('So each child gets 1 and 7 tenths and 5 hundredths. Write it as 1.75.',draw('1 whole and 75 hundredths',[{k:'poly',p:box(0,0,10,10),fill:'c'},...Array.from({length:100},(_,i):FigureItem=>({k:'poly',p:box(12+Math.floor(i/10),9-i%10,1,1),fill:i<75?'c':'paper',thin:true})),label(5,-1.2,'1'),label(17,-1.2,'0.75')]),'7 ÷ 4 = 1.75')]},
 together:{problem:'9 litres of water are poured equally into 4 pails. How much is in each pail?',steps:[
  {text:'First give whole litres. Each pail gets 2 litres, and 1 litre is left.',math:'9 − 8 = 1',tool:{kind:'share',total:9,people:4,given:[2,2,2,2],mode:'share'}},
  {text:'Change the last litre into 10 tenths and share again.',tool:{kind:'share',total:10,people:4,given:[0,0,0,0],mode:'share'},ask:{prompt:'How many tenths does each pail get from the 10 tenths?',answer:'2',hint:'4 pails, 10 tenths. Some will be left.',wrong:{'2.5':'Give whole tenths first. The rest becomes hundredths.','4':'4 is the number of pails. Share 10 among them.'}}},
  {text:'2 tenths are still left. Change them into 20 hundredths, so each pail gets 5 hundredths.',math:'20 ÷ 4 = 5',ask:{prompt:'How many litres are in each pail?',answer:'2.25',unit:'litres',hint:'Put together the whole litres, the tenths and the hundredths.',wrong:{'2.1':'The 1 left over is 1 whole litre, not 0.1 litre.','2.7':'The 5 is 5 hundredths, not 5 tenths. Do not add it to the 2 tenths.'}}},
  {text:'Each pail holds 2.25 litres. Check: 4 lots of 2.25 make 9.',math:'2.25 × 4 = 9'}]},
 trap:{story:'Kai works out 14 ÷ 4 as 3 remainder 2, then writes 3.2. What went wrong?',right:'He wrote the leftover after the point instead of changing it into tenths',wrong:[['He should have written 2.3','Swapping the digits does not share the 2 left over.'],['14 cannot be divided by 4','It can. Keep sharing into tenths.']],clue:'What do the 2 left over turn into when you cut each into tenths?',fix:'2 wholes are 20 tenths, and 20 tenths shared by 4 is 5 tenths. So 14 ÷ 4 = 3.5.'},
 explain:{ask:'Explain to a friend what you do with the 3 left over in 7 ÷ 4.',say:['Change the 3 wholes into 30 tenths and share them.','2 tenths are left, so change them into 20 hundredths.','Each child gets 1.75.'],tool:{kind:'hundred',shaded:75,hideValue:true}}},

'p6f-dec-03':{
 outcome:'round an answer to 1 or 2 decimal places when a question asks',
 warm:{link:'Rounding starts with the halfway point.',ask:'What number is halfway between 40 and 50?',answer:'45',clue:'The gap is 10. Go half of the gap from 40.',then:'Half of 10 is 5, and 40 + 5 = 45.'},
 play:[
  slideRound('Move the marker to 2.47. Watch which tenth lights up.',2,3,.01,2,2.47,'2.47 is between 2.4 and 2.5 and nearer to 2.5. To 1 decimal place it is 2.5.','Slide right, or press the plus button, until you reach 2.47.',{snap:.1}),
  slideRound('Start at 3.6 and move up. Find the FIRST number that rounds up to 3.7.',3.6,3.7,.01,3.6,3.65,'From 3.65 the number is at halfway or past it, so it rounds up.','Watch when the light jumps from 3.6 to 3.7.',{snap:.1}),
  sortRound('Round each number to 1 decimal place.',['5.7','5.8','5.9'],['5.83','5.78','5.85','5.74'],[1,1,2,0],'Look at the hundredths digit. 5 or more rounds up, and less than 5 stays.','Each number lies between two tenths. Which is nearer?')],
 predict:{ask:'3.167 is between 3.16 and 3.17. Which one is it nearer to?',right:'3.17',wrong:'3.16',why:'The halfway number is 3.165, and 3.167 is past it. So it is nearer to 3.17.',look:'Mark the two numbers it lies between. Look at the next digit to see if it is past halfway.',goal:'round answers to the places asked'},
 guide:{title:'Which is nearer?',setup:'Find 19 ÷ 6 and give it to 2 decimal places.',frames:[
  f('19 shared by 6 gives 3.166 and the 6 goes on and on. We stop after 3 places to decide.',draw('The long decimal 3.1666 with the third place marked',[...['3','.','1','6','6','6'].map((_,i):FigureItem=>({k:'poly',p:box(i*1.6,0,1.4,2),fill:i===5?'b':'paper'})),...['3','.','1','6','6','6'].map((d,i):FigureItem=>({k:'text',at:[i*1.6+.7,1],t:d,big:true})),label(8.7,-.8,'look here')]),'19 ÷ 6 = 3.1666…'),
  f('For 2 places, the number is between 3.16 and 3.17. The halfway number is 3.165.',draw('A number line from 3.16 to 3.17 with halfway 3.165',[{k:'line',p:[[0,0],[10,0]]},...[0,5,10].flatMap((x,i):FigureItem[]=>[{k:'line',p:[[x,-.4],[x,.4]]},label(x,-1.2,['3.16','3.165','3.17'][i])])])),
  f('3.1666 is past halfway, so it is nearer to 3.17. The third digit 6 told us that.',draw('The number sits past halfway, near 3.17',[{k:'line',p:[[0,0],[10,0]]},...[0,5,10].flatMap((x,i):FigureItem[]=>[{k:'line',p:[[x,-.4],[x,.4]]},label(x,-1.2,['3.16','3.165','3.17'][i])]),{k:'dot',at:[6.66,0]},label(6.66,1.2,'3.1666')])),
  f('So to 2 decimal places the answer is 3.17. To 1 decimal place, look at the second digit 6 and round up to 3.2.',{kind:'table',headers:['Asked for','Look at','Answer'],rows:[['2 places','third digit 6','3.17'],['1 place','second digit 6','3.2']],caption:'Rounding 3.1666…'})]},
 together:{problem:'17 ÷ 7 is 2.4285… Give it to 2 decimal places.',steps:[
  {text:'For 2 places, keep 2 digits after the point, and look at the next digit to decide.',math:'2.4285…',tool:{kind:'table',headers:['ones','tenths','hundredths','next'],rows:[['2','4','2','8']],caption:'The digits of 2.428…'}},
  {text:'The number lies between two hundredths.',ask:{prompt:'Which two hundredths is it between?',answer:'2.42 and 2.43',choices:['2.41 and 2.42','2.42 and 2.43','2.4 and 2.5'],hint:'Cut the number after the second digit, then go one step up.',wrong:{'2.4 and 2.5':'Those are tenths. We need hundredths.','2.41 and 2.42':'2.428 is bigger than 2.42.'}}},
  {text:'The next digit is 8, which is 5 or more.',ask:{prompt:'What is 2.4285… to 2 decimal places?',answer:'2.43',hint:'Past halfway means round up.',wrong:{'2.42':'That just cuts off the rest. 8 is more than 5, so round up.','2.4':'That is 1 decimal place.'}}},
  {text:'The answer is 2.43. The exact value goes on for ever, so we say about 2.43.',math:'17 ÷ 7 ≈ 2.43'}]},
 trap:{story:'Ravi rounds 4.349 to 1 decimal place. He makes 4.35 first and then 4.4. What went wrong?',right:'He rounded twice. Only the digit next to the tenths decides',wrong:[['He should have rounded up to 5','We keep 1 decimal place, not a whole number.'],['4.349 cannot be rounded','Every number can be rounded to a place.']],clue:'Which two tenths is 4.349 between, and is it past halfway?',fix:'The hundredths digit is 4, which is less than 5. So 4.349 is 4.3 to 1 decimal place.'},
 explain:{ask:'Explain to a friend how to round 3.1666 to 2 decimal places.',say:['It lies between 3.16 and 3.17.','The next digit is 6, which is past halfway.','So it rounds up to 3.17.']}},

/* ================= Percentage ================= */
'p6f-pct-01':{
 outcome:'say what percentage of a whole is shaded or chosen, even when the whole is not 100',
 warm:{link:'Percent counts hundredths, so start by making hundredths.',ask:'7 tenths is the same as how many hundredths?',answer:'70',clue:'1 tenth is 10 hundredths.',then:'7 tenths is 7 × 10 = 70 hundredths.'},
 play:[
  {ask:'This square has 100 small squares. Shade 30% of it.',tool:hand({mode:'grid',w:10,h:10,on:[]}),done:hand({mode:'grid',w:10,h:10,on:Array.from({length:30},(_,i)=>i)}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===30,yes:'30% means 30 out of 100. You shaded 30 small squares.',hint:'Each row has 10 squares. You can drag to shade.'},
  {ask:'Now there are only 50 squares. Shade 30% of this grid.',tool:hand({mode:'grid',w:10,h:5,on:[]}),done:hand({mode:'grid',w:10,h:5,on:Array.from({length:15},(_,i)=>i)}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&t.on.length===15,yes:'Here 30% is 15 squares, not 30. Percent means out of every 100, so half as big a grid needs half as many.',hint:'30 out of every 100. This grid is half of 100.'},
  sortRound('Which percentage is each the same as?',['25%','40%'],['1/4','4/10','25 out of 100','2/5','5/20','20 out of 50'],[0,1,0,1,0,1],'Different ways of writing can be the same share. Make each into a number out of 100.','Change each one to something out of 100.')],
 predict:{ask:'A class has 20 pupils and 10 wear glasses. Is that 10%?',right:'No, it is half, which is 50%',wrong:'Yes, because 10 pupils wear glasses',why:'10% would be 10 out of every 100. 10 out of 20 is half the class, which is 50 out of every 100.',look:'Find the whole first. Then ask what the part would be if the whole had 100 equal parts.',goal:'turn a share into a percentage'},
 guide:{title:'Out of every hundred',setup:'3 pupils out of 20 walk to school. What percentage is that?',frames:[
  f('This grid is 1 whole with 100 equal squares. 40 of them are shaded, so we call it 40%.',{kind:'hundred',shaded:40},'40% = 40/100'),
  f('Now think of 20 pupils. Each box is 1 pupil, and 3 of them walk.',draw('20 boxes, 3 shaded',cells(20,.7,i=>i<3?'b':'paper')),'3 out of 20'),
  f('To get a whole of 100, take 5 copies of the class. There are 5 lots of 3 walkers.',draw('5 rows of 20 boxes with 3 shaded in each',Array.from({length:5},(_,r)=>cells(20,.7,i=>i<3?'b':'paper',0,r,.8)).flat()),'5 × 20 = 100'),
  f('So 15 out of 100 pupils walk. That is 15%. The share did not change, only the way we say it.',{kind:'hundred',shaded:15},'3/20 = 15/100')]},
 together:{problem:'A wall has 25 tiles. 9 of them are blue. What percentage are blue?',steps:[
  {text:'Percent means out of 100. We have 25 tiles, so take 4 copies of the wall.',tool:draw('25 tiles with 9 blue',Array.from({length:25},(_,i):FigureItem=>({k:'poly',p:box(i%5,Math.floor(i/5),1,1),fill:i<9?'c':'paper'}))),math:'4 × 25 = 100'},
  {text:'The blue tiles must be copied 4 times too.',ask:{prompt:'How many blue tiles are there in 100 tiles?',answer:'36',hint:'4 lots of the blue tiles.',wrong:{'9':'That is out of 25. We need it out of 100.','13':'Multiply by 4. Do not add 4.'}}},
  {text:'Now say it with the percent sign.',math:'9/25',ask:{prompt:'What percentage of the tiles are blue?',answer:'36',unit:'%',hint:'Out of 100 means percent.',wrong:{'9':'9% would mean 9 out of 100, but 9 out of 25 is much more.','64':'That is the part that is not blue.'}}},
  {text:'36% of the tiles are blue, so 64% are not.',math:'36 + 64 = 100'}]},
 trap:{story:'Hui scored 8 marks out of 50 and wrote 8%. What went wrong?',right:'He used 8 as if the whole were 100, but it is 50',wrong:[['He should have written 50%','50 is the whole, not the part.'],['He should have written 42%','42 is the marks he did not get, and it is still out of 50.']],clue:'If the test had 100 marks, how many would the same share be?',fix:'Double both numbers: 8 out of 50 is 16 out of 100, so it is 16%.'},
 explain:{ask:'Explain to a friend why 3 out of 20 is 15%.',say:['Percent means out of 100.','5 lots of 20 make 100.','So 5 lots of 3 make 15, which is 15%.'],tool:{kind:'hundred',shaded:15}}},

'p6f-pct-02':{
 outcome:'find a percentage of an amount by finding 10% or 1% first',
 warm:{link:'A tenth is a quick first step.',ask:'What is 1 tenth of 90?',answer:'9',clue:'Share 90 into 10 equal parts.',then:'90 ÷ 10 = 9.'},
 play:[
  {ask:'The bar is 60 sweets. Move it to show 10%. How many sweets is that?',tool:{kind:'percent',whole:60,percent:0,step:10},done:{kind:'percent',whole:60,percent:10,step:10},goal:t=>t.kind==='percent'&&t.percent===10,yes:'10% is 1 of 10 equal parts. 60 shared into 10 is 6 sweets.',hint:'Press the plus button once.'},
  {ask:'Same 60 sweets. Find the percentage that is 18 sweets.',tool:{kind:'percent',whole:60,percent:0,step:10},done:{kind:'percent',whole:60,percent:30,step:10},goal:t=>t.kind==='percent'&&t.percent===30,yes:'18 is 3 lots of 6, so it is 3 lots of 10%, which is 30%.',hint:'10% is 6 sweets. How many of those make 18?'},
  {ask:'Now the bar is 80 dollars. Find the percentage that is $60.',tool:{kind:'percent',whole:80,percent:0,step:5,unit:'$'},done:{kind:'percent',whole:80,percent:75,step:5,unit:'$'},goal:t=>t.kind==='percent'&&t.percent===75,yes:'$60 is 3 quarters of $80, so it is 75%. The same percentage is a different amount in a different whole.',hint:'10% of 80 is 8. Or think in quarters.'}],
 predict:{ask:'10% of 70 and 10% of 300. Are they the same amount?',right:'No, the wholes are different',wrong:'Yes, both are 10%',why:'10% is 1 tenth of its own whole. A tenth of 300 is far bigger than a tenth of 70.',look:'Find 10% of the whole first. Then build the percentage you need from it.',goal:'find a percentage of an amount'},
 guide:{title:'Build from 10%',setup:'A school has 70 books on a shelf. 30% are story books. How many story books are there?',frames:[
  f('The whole bar is all 70 books. That is 100%.',{kind:'percent',whole:70,percent:100,step:10},'100% = 70'),
  f('Cut the bar into 10 equal parts. Each part is 10%, which is 7 books.',{kind:'percent',whole:70,percent:10,step:10},'70 ÷ 10 = 7'),
  f('30% is 3 of those parts. 3 lots of 7 books make 21 books.',{kind:'percent',whole:70,percent:30,step:10},'3 × 7 = 21'),
  f('So 30% of 70 is 21 books. It is less than half of 70, as it should be.',{kind:'percent',whole:70,percent:30,step:10},'30/100 × 70 = 21')]},
 together:{problem:'Find 40% of 90 m.',steps:[
  {text:'The bar is 90 m, which is 100%. We start with 10% because it is easy.',tool:{kind:'percent',whole:90,percent:10,step:10,unit:' m',hideValue:true}},
  {text:'Share the whole into 10 equal parts.',tool:{kind:'percent',whole:90,percent:10,step:10,unit:' m',hideValue:true},ask:{prompt:'What is 10% of 90 m?',answer:'9',unit:'m',hint:'One of 10 equal parts.',wrong:{'80':'10% is not taking 10 away. It is 1 tenth.'}}},
  {text:'40% is 4 lots of 10%.',ask:{prompt:'What is 40% of 90 m?',answer:'36',unit:'m',hint:'Make 4 lots of the 10% amount.',wrong:{'40':'40 is the percentage, not the number of metres.','13':'Multiply the 10% amount by 4. Do not add 4.'}}},
  {text:'40% of 90 m is 36 m. It is less than half of 90 m, which fits.',math:'40/100 × 90 = 36'}]},
 trap:{story:'Ali finds 20% of 40 and writes 20. What went wrong?',right:'He used the percentage number as the amount',wrong:[['He should have taken 20 away from 40','That finds 40 less 20, not a percentage of 40.'],['He should have added 20 and 40','Adding makes a bigger number. A part of 40 is smaller.']],clue:'How big is 1 tenth of 40? Is 20% only 2 of those?',fix:'10% of 40 is 4, so 20% is 2 × 4 = 8.'},
 explain:{ask:'Explain to a friend how to find 30% of 70.',say:['First find 10% by sharing 70 into 10 parts.','Each part is 7.','30% is 3 parts, so it is 21.'],tool:{kind:'percent',whole:70,percent:30,step:10}}},

'p6f-pct-03':{
 outcome:'find a sale price, a price with GST, or money with a year of interest',
 warm:{link:'Every price change starts with a percentage of an amount.',ask:'What is 10% of $70?',answer:'7',unit:'dollars',clue:'Share $70 into 10 equal parts.',then:'$70 ÷ 10 = $7.'},
 play:[
  sortRound('Does each one make the money go down or up?',['Goes down','Goes up'],['20% discount','GST added','Sale: 30% off','1 year of interest'],[0,1,0,1],'A discount takes money off. GST and interest put money on.','Would you pay more or less in a sale? A bank gives you interest.'),
  {ask:'A game costs $80 and has 25% off. Put down the sale price.',tool:hand({mode:'pay',coins:[5000,1000,500,100],paid:[0,0,0,0]}),done:hand({mode:'pay',coins:[5000,1000,500,100],paid:[1,1,0,0]}),yes:'25% of $80 is $20, and $80 take away $20 is $60.',hint:'25% is a quarter. Find that first, then take it away.'},
  slideRound('A $200 toy has 9% GST added. Move the marker to the price you pay.',190,230,1,190,218,'9% of $200 is $18. Added on, you pay $218.','1% of $200 is $2. How much is 9%?',{unit:'$',ticks:8})],
 predict:{ask:'A shirt usually costs $60 and has 25% off. What is the 25% taken from?',right:'The usual price, $60',wrong:'The sale price',why:'The discount is worked out before we know the sale price. So the usual price of $60 is 100%.',look:'Find the amount that is 100% first. Then work out the change, then add it or take it away.',goal:'work out prices and interest'},
 guide:{title:'Find the change, then the new amount',setup:'A shirt usually costs $60. There is 25% off. What is the sale price?',frames:[
  f('The whole bar is the usual price of $60. It is 100%.',{kind:'percent',whole:60,percent:100,step:25,unit:'$'},'100% = $60'),
  f('The discount is 25%, which is 1 of 4 equal parts. That is $15.',{kind:'percent',whole:60,percent:25,step:25,unit:'$'},'$60 ÷ 4 = $15'),
  f('A discount comes off. Take the $15 away from $60 and you pay $45.',draw('A bar of 4 parts of 15 dollars; 1 part is taken off',[...cells(4,3,i=>i<3?'c':'d'),span(0,9,'pay $45'),span(9,12,'off $15',2,false)]),'$60 − $15 = $45'),
  f('For GST or interest, find the percentage the same way, but add it on. With 9% GST, $100 becomes $109.',draw('A bar of 100 dollars with 9 dollars added',[...cells(1,10,()=>'c'),...cells(1,1.2,()=>'b',10),span(0,10,'$100'),span(10,11.2,'+$9',2,false)]),'$100 + $9 = $109')]},
 together:{problem:'Mrs Tan puts $600 in a bank for 1 year. The bank gives 3% interest. How much does she have after 1 year?',steps:[
  {text:'$600 is the money at the start, so it is 100%. Find 1% first.',math:'1% of $600 = $6',tool:{kind:'percent',whole:600,percent:10,step:10,unit:'$',hideValue:true}},
  {text:'The interest is 3%, which is 3 lots of 1%.',tool:draw('1 percent is 6 dollars, shown 3 times',[...cells(3,2,()=>'b'),label(1,-.8,'$6'),label(3,-.8,'$6'),label(5,-.8,'$6')]),ask:{prompt:'How many dollars of interest does she get?',answer:'18',unit:'dollars',hint:'3 lots of the 1% amount.',wrong:{'3':'3 is the percentage. Find 3% of $600.','180':'That is 30%, not 3%.'}}},
  {text:'Interest is added to the money in the bank.',ask:{prompt:'How much money does she have after 1 year?',answer:'618',unit:'dollars',hint:'Add the interest to what she put in.',wrong:{'582':'Interest goes up, not down. Add it.','18':'That is only the interest. She still has her $600 too.'}}},
  {text:'She has $618 after 1 year.',math:'$600 + $18 = $618'}]},
 trap:{story:'A bag costs $80 with 20% off. Nurul says the sale price is $60. What went wrong?',right:'She took $20 off instead of 20% of $80',wrong:[['She should have added $20','A discount makes the price go down, not up.'],['The sale price should be $20','$20 is a quarter of the price. Find 20% of $80.']],clue:'Is 20% the same as 20 dollars when the price is $80?',fix:'10% of $80 is $8, so 20% is $16. The sale price is $80 − $16 = $64.'},
 explain:{ask:'Explain to a friend how to find the price when $200 has 9% GST.',say:['$200 is 100% because it is the price before GST.','1% is $2, so 9% is $18.','GST is added, so you pay $218.']}},
/* ================= Area ================= */
'p6f-area-01':{
 outcome:'pick the height that goes with a chosen base of a triangle',
 warm:{link:'A height meets its base in a square corner.',ask:'How many degrees is a square corner?',answer:'90',clue:'4 square corners make one full turn.',then:'A full turn is 360 degrees, and 360 ÷ 4 = 90.'},
 play:[
  {ask:'A height meets the base at a square corner. Open this angle to make a square corner.',tool:{kind:'geometry',mode:'angle',a:40,b:0},done:{kind:'geometry',mode:'angle',a:90,b:0},goal:t=>t.kind==='geometry'&&t.a===90,yes:'90° is a square corner. A height always makes this with its base.',hint:'Look for the corner of a book or a table.'},
  {ask:'The bottom row is the base. The single square is the top corner. Shade the height.',tool:hand({mode:'grid',w:7,h:5,on:[],fixed:[2,28,29,30,31,32,33,34]}),done:hand({mode:'grid',w:7,h:5,on:[9,16,23],fixed:[2,28,29,30,31,32,33,34]}),yes:'The height drops straight down from the top corner to the base.',hint:'Go from the single square straight to the base, without moving sideways.'},
  {ask:'Now the base is the LEFT column. Shade the height from the far corner to this base.',tool:hand({mode:'grid',w:7,h:5,on:[],fixed:[0,7,14,21,28,12]}),done:hand({mode:'grid',w:7,h:5,on:[8,9,10,11],fixed:[0,7,14,21,28,12]}),yes:'This height goes across, not down. It still meets the base at a square corner.',hint:'Which way must you go to hit the left column at a square corner?'}],
 predict:{ask:'PQ is the base of this triangle. Which line is the height: the slanted side PR or the dashed line RS?',right:'The dashed line RS',wrong:'The slanted side PR',why:'RS meets the base at a square corner. PR leans, so it is longer than the true height.',look:'Start at the corner opposite the base. Go to the base so that you make a square corner.',goal:'choose the height that goes with a base'},
 guide:{title:'Find the height',setup:'In triangle PQR, the base is PQ. Which line is the height?',frames:[
  f('PQ is the base. The corner that is not on the base is R. The height will start from R.',tri('Triangle PQR with base PQ and dashed line RS',[0,0],[8,0],[3,5],[label(-.6,0,'P'),label(8.6,0,'Q'),label(3,5.6,'R'),{k:'line',p:[[3,0],[3,5]],dash:true},label(3,-.7,'S')])),
  f('From R, go straight to the base so that you make a square corner. That dashed line RS is the height.',tri('Height RS',[0,0],[8,0],[3,5],[label(-.6,0,'P'),label(8.6,0,'Q'),label(3,5.6,'R'),...height(3,0,5),label(3,-.7,'S')])),
  f('The side PR starts at R too, but it leans and does not make a square corner with PQ. So it is not the height.',tri('PR is a slanted side',[0,0],[8,0],[3,5],[label(-.6,0,'P'),label(8.6,0,'Q'),label(3,5.6,'R'),...height(3,0,5),label(3,-.7,'S'),label(.7,2.8,'leans')])),
  f('So the height for base PQ is RS. A base and its height always meet at a square corner.',tri('Base PQ and height RS',[0,0],[8,0],[3,5],[label(4.6,2,'height'),...height(3,0,5),label(5.5,-.8,'base')]))]},
 together:{problem:'Triangle ABC has a square corner at A. The base is AB. Find its height.',steps:[
  {text:'AB is the base. The other corner is C, so the height must start at C.',tool:tri('Right-angled triangle ABC',[0,0],[6,0],[0,4],[{k:'angle',at:[0,0],a:[6,0],b:[0,4],right:true},label(-.6,0,'A'),label(6.6,0,'B'),label(0,4.6,'C')])},
  {text:'We need a line from C that meets AB at a square corner.',ask:{prompt:'Which line is the height?',answer:'Side AC',choices:['Side BC','Side AC','Side AB'],hint:'Look for the little square.',wrong:{'Side BC':'BC leans. It does not make a square corner with AB.','Side AB':'AB is the base itself.'}}},
  {text:'AC is 4 cm long and AB is 6 cm long.',tool:tri('AB 6 cm and AC 4 cm',[0,0],[6,0],[0,4],[{k:'angle',at:[0,0],a:[6,0],b:[0,4],right:true},{k:'side',a:[0,0],b:[6,0],t:'6 cm',flip:true},{k:'side',a:[0,0],b:[0,4],t:'4 cm'}]),ask:{prompt:'What is the height for base AB, in centimetres?',answer:'4',unit:'cm',hint:'Use the line you just chose.',wrong:{'6':'6 cm is the base.'}}},
  {text:'The height is 4 cm. Here a side of the triangle is also the height, because it meets the base at a square corner.'}]},
 trap:{story:'The triangle has base 8 cm, a slanted side 5 cm and a dashed line 3 cm. Devi says the height is 5 cm. What went wrong?',tool:tri('Triangle with slant side 5 cm and dashed height 3 cm',[0,0],[8,0],[4,3],[...height(4,0,3),{k:'side',a:[0,0],b:[4,3],t:'5 cm'},{k:'side',a:[0,0],b:[8,0],t:'8 cm',flip:true},label(5,1.2,'3 cm')]),right:'She took a slanted side, which does not meet the base at a square corner',wrong:[['The height should be 8 cm','8 cm is the base. The height goes from the base to the top.'],['The height should be 5 plus 3','The height is one straight line, not two lines added.']],clue:'Which line makes the little square with the base?',fix:'The height is the dashed line, 3 cm.'},
 explain:{ask:'Explain to a friend how to find the height for a base.',say:['Look for the corner that is not on the base.','Go from that corner to the base so you make a square corner.','That line is the height.'],tool:tri('Triangle with height',[0,0],[8,0],[3,5],height(3,0,5))}},

'p6f-area-02':{
 outcome:'find the area of a triangle as half of base times height',
 warm:{link:'A triangle area comes from a rectangle area.',ask:'What is the area of a rectangle 6 cm long and 5 cm wide, in square centimetres?',answer:'30',clue:'Count the squares: rows of equal length.',then:'6 × 5 = 30 square centimetres.'},
 play:[
  {ask:'Make the rectangle that just holds a triangle with base 8 and height 3.',see:tri('A triangle with base 8 and height 3',[0,0],[8,0],[5,3],[...height(5,0,3,-1),label(4,-.8,'base 8'),label(6.6,1.6,'3')]),tool:{kind:'geometry',mode:'rectangle',a:4,b:4},done:{kind:'geometry',mode:'rectangle',a:8,b:3},goal:t=>t.kind==='geometry'&&t.a===8&&t.b===3,yes:'The rectangle is 8 by 3, with 24 squares. The triangle inside covers half of them, 12.',hint:'The base gives the width and the height gives the height.'},
  {ask:'This triangle sits in a rectangle 6 squares wide and 4 high. Make a rectangle with as many squares as the triangle covers.',see:draw('A triangle inside a 6 by 4 rectangle, split by its height',[{k:'poly',p:box(0,0,2,4),fill:'paper'},{k:'poly',p:box(2,0,4,4),fill:'paper'},{k:'poly',p:[[0,0],[6,0],[2,4]],fill:'c'},label(3,-.8,'6'),label(-.8,2,'4')]),tool:{kind:'geometry',mode:'rectangle',a:2,b:3},done:{kind:'geometry',mode:'rectangle',a:6,b:2},goal:t=>t.kind==='geometry'&&t.a*t.b===12,yes:'In each part, the blue piece matches the white piece. So the triangle covers half of 24 squares, which is 12.',hint:'Compare each blue piece with the white piece beside it. How much of the 24 squares is blue?'},
  sortRound('Which area does each triangle have?',['12 cm²','10 cm²'],['base 6 cm, height 4 cm','base 4 cm, height 5 cm','base 8 cm, height 3 cm','base 10 cm, height 2 cm'],[0,1,0,1],'Multiply base and height, then halve. Different triangles can have the same area.','Find the rectangle first. Then take half.')],
 predict:{ask:'This triangle stands on a base and has a height. How much of the rectangle around it does it cover?',right:'Half of the rectangle',wrong:'All of the rectangle',why:'The empty parts outside the triangle match the parts inside it. So the triangle is half.',look:'Picture the rectangle with the same base and height. The triangle is half of it.',goal:'find the area of a triangle'},
 guide:{title:'Half of a rectangle',setup:'Find the area of a triangle with base 8 cm and perpendicular height 5 cm.',frames:[
  f('The triangle stands on a base of 8 cm. Its height is 5 cm.',tri('Triangle base 8 cm height 5 cm',[0,0],[8,0],[3,5],[...height(3,0,5),{k:'side',a:[0,0],b:[8,0],t:'8 cm',flip:true},label(3.9,2.2,'5 cm')])),
  f('Draw a rectangle around it with the same base and height. The height splits the rectangle into 2 small rectangles.',draw('Rectangle around the triangle',[{k:'poly',p:box(0,0,3,5),fill:'paper'},{k:'poly',p:box(3,0,5,5),fill:'paper'},{k:'poly',p:[[0,0],[8,0],[3,5]],fill:'c'}])),
  f('In each small rectangle, the blue part and the white part match. So the triangle is half of the big rectangle.',draw('Each blue part has a matching white part',[{k:'poly',p:[[0,0],[3,0],[3,5]],fill:'c'},{k:'poly',p:[[0,0],[0,5],[3,5]],fill:'paper'},{k:'poly',p:[[3,0],[8,0],[3,5]],fill:'c'},{k:'poly',p:[[8,0],[8,5],[3,5]],fill:'paper'}])),
  f('The rectangle has 8 times 5, which is 40 square centimetres. Half of it is 20 square centimetres.',draw('Half of 40 is 20',[{k:'poly',p:box(0,0,8,5),fill:'paper'},{k:'poly',p:[[0,0],[8,0],[3,5]],fill:'c'},label(3.7,1.8,'20 cm²')]),'8 × 5 ÷ 2 = 20')]},
 together:{problem:'A triangle has base 6 cm and perpendicular height 7 cm. Find its area.',steps:[
  {text:'First picture the rectangle with the same base and height.',tool:tri('Triangle base 6 height 7',[0,0],[6,0],[2,7],[...height(2,0,7),{k:'side',a:[0,0],b:[6,0],t:'6 cm',flip:true},label(3,3.2,'7 cm')])},
  {text:'The rectangle is 6 cm long and 7 cm high.',ask:{prompt:'What is the area of the rectangle, in square centimetres?',answer:'42',unit:'cm²',hint:'Multiply the two sides.',wrong:{'13':'Area needs 6 rows of 7, not 6 add 7.','21':'That is already the triangle. First find the whole rectangle.'}}},
  {text:'The triangle is only part of that rectangle.',ask:{prompt:'What is the area of the triangle, in square centimetres?',answer:'21',unit:'cm²',hint:'What part of the rectangle does the triangle cover?',wrong:{'42':'That is the whole rectangle. The triangle is half.','84':'The triangle is smaller than the rectangle, so halve it.'}}},
  {text:'The area is 21 square centimetres.',math:'6 × 7 ÷ 2 = 21'}]},
 trap:{story:'Ravi says a triangle with base 10 cm and height 4 cm has area 40 cm². What went wrong?',right:'He found the whole rectangle and did not halve it',wrong:[['He should have added 10 and 4','Adding gives a length, not an area.'],['He should have multiplied by 2','The triangle is smaller than the rectangle, not bigger.']],clue:'Does the triangle fill the whole rectangle around it?',fix:'10 × 4 = 40 is the rectangle. The triangle is half, so 20 cm².'},
 explain:{ask:'Explain to a friend why we halve base times height.',say:['Base times height gives the rectangle around the triangle.','The parts outside the triangle match the parts inside.','So the triangle is half of the rectangle.'],tool:draw('Triangle inside its rectangle',[{k:'poly',p:box(0,0,8,5),fill:'paper'},{k:'poly',p:[[0,0],[8,0],[3,5]],fill:'c'}])}},

'p6f-area-03':{
 outcome:'find the area and outer perimeter of a shape made from rectangles and triangles',
 warm:{link:'A shape made of parts needs each part first.',ask:'A triangle has base 6 cm and height 2 cm. What is its area in square centimetres?',answer:'6',clue:'Find the rectangle around it, then halve.',then:'6 × 2 = 12, and half of 12 is 6.'},
 play:[
  sortRound('A house is a rectangle with a triangle roof, split by a dotted line. Which lines count for the outer perimeter?',['On the outside','Inside, do not count'],['floor','left wall','right wall','roof slopes','dotted ceiling line'],[0,0,0,0,1],'Perimeter goes round the outside only. The dotted line is inside the house.','Imagine walking round the house outside. Which lines do you walk along?'),
  {...slideRound('A house has floor 8 cm, two walls of 5 cm and two roof slopes of 6 cm. Move to its outer perimeter.',0,40,1,0,30,'8 + 5 + 5 + 6 + 6 makes 30 cm. That is all 5 outside sides.','Add the 5 outside sides, one by one.',{unit:'cm'}),see:draw('A house with floor 8 cm, walls 5 cm and roof slopes 6 cm',[{k:'poly',p:[[0,0],[8,0],[8,5],[4,9.47],[0,5]],fill:'c'},{k:'line',p:[[0,5],[8,5]],dash:true},label(4,-.9,'8 cm'),label(-1.4,2.5,'5 cm'),label(9.4,2.5,'5 cm'),label(.4,8,'6 cm'),label(7.6,8,'6 cm')])},
  {...slideRound('A rectangle 4 cm by 3 cm has a triangle roof with base 4 cm and height 2 cm. Move to the whole area.',0,30,1,0,16,'The rectangle is 12 cm² and the roof is 4 cm². Together they make 16 cm².','Find the two areas, then add. The roof is half of 4 by 2.',{unit:'cm²'}),see:draw('A 4 cm by 3 cm rectangle with a roof 2 cm high',[{k:'poly',p:box(0,0,4,3),fill:'c'},{k:'poly',p:[[0,3],[4,3],[2,5]],fill:'b'},{k:'line',p:[[0,3],[4,3]],dash:true},...height(2,3,5),label(2,-.5,'4 cm'),label(-.8,1.5,'3 cm'),label(2.7,3.7,'2 cm')])}],
 predict:{ask:'A house shape is a rectangle and a roof. Which is the best way to find its area?',right:'Find each part and add them',wrong:'Multiply all the numbers together',why:'The parts do not overlap, so their areas add up. Multiplying every number mixes up lengths from different parts.',look:'Split the shape into rectangles and triangles. For perimeter, only walk round the outside.',goal:'find areas and perimeters of joined shapes'},
 guide:{title:'Split, then add',setup:'A house shape has a rectangle 8 cm by 5 cm and a roof with base 8 cm, height 3 cm and slopes 5 cm. Find its area and perimeter.',frames:[
  f('Split the house at the dotted line. We get a rectangle and a triangle.',draw('A house split by a dashed line',[{k:'poly',p:box(0,0,8,5),fill:'c'},{k:'poly',p:[[0,5],[8,5],[4,8]],fill:'b'},{k:'line',p:[[0,5],[8,5]],dash:true},{k:'side',a:[0,0],b:[8,0],t:'8 cm',flip:true},{k:'side',a:[8,0],b:[8,5],t:'5 cm',flip:true},{k:'side',a:[0,5],b:[4,8],t:'5 cm'},{k:'side',a:[4,8],b:[8,5],t:'5 cm'}])),
  f('The rectangle is 8 by 5, so 40 square centimetres. The roof is half of 8 by 3, so 12.',draw('Rectangle area 40 and roof area 12',[{k:'poly',p:box(0,0,8,5),fill:'c'},{k:'poly',p:[[0,5],[8,5],[4,8]],fill:'b'},label(4,2.5,'40 cm²'),label(4,6,'12 cm²')]),'8 × 5 = 40, 8 × 3 ÷ 2 = 12'),
  f('Add the two parts. The whole house has area 52 square centimetres.',draw('Total 52',[{k:'poly',p:[[0,0],[8,0],[8,5],[4,8],[0,5]],fill:'a'},label(4,3.5,'52 cm²')]),'40 + 12 = 52'),
  f('For the perimeter, walk round the outside. Floor, wall, slope, slope, wall. The dotted line is inside, so skip it.',draw('The outside of the house',[{k:'poly',p:[[0,0],[8,0],[8,5],[4,8],[0,5]]},{k:'line',p:[[0,5],[8,5]],dash:true},label(4,-.8,'8'),label(-.8,2.5,'5'),label(8.8,2.5,'5'),label(1.4,7,'5'),label(6.6,7,'5')]),'8 + 5 + 5 + 5 + 5 = 28')]},
 together:{problem:'A shape has a rectangle 6 cm by 3 cm and a roof with base 6 cm, height 4 cm and slopes 5 cm. Find its area and perimeter.',steps:[
  {text:'Split it into a rectangle and a triangle. The rectangle area is 6 by 3, which is 18.',tool:draw('A 6 by 3 rectangle with a tall roof',[{k:'poly',p:box(0,0,6,3),fill:'c'},{k:'poly',p:[[0,3],[6,3],[3,7]],fill:'b'},{k:'line',p:[[0,3],[6,3]],dash:true},...height(3,3,7),label(3,-.8,'6 cm'),label(-1,1.5,'3 cm'),label(1,5.8,'5 cm'),label(5,5.8,'5 cm'),label(3.9,4.6,'4 cm')]),math:'6 × 3 = 18'},
  {text:'Now find the roof. It is a triangle.',ask:{prompt:'What is the area of the roof in square centimetres?',answer:'12',unit:'cm²',hint:'Half of base times height. Use the dashed height.',wrong:{'24':'That is the whole rectangle around the roof. Halve it.','15':'Use the height 4, not the slope 5.'}}},
  {text:'The two parts do not overlap.',ask:{prompt:'What is the total area in square centimetres?',answer:'30',unit:'cm²',hint:'Add the two parts.',wrong:{'216':'Add the two areas, do not multiply them.'}}},
  {text:'Now walk round the outside: floor, two walls and two slopes.',ask:{prompt:'What is the outer perimeter in centimetres?',answer:'22',unit:'cm',hint:'Add the 5 outside sides. Skip the dashed lines.',wrong:{'28':'The dashed ceiling line is inside. Do not count it.','30':'That is the area. Perimeter is the length round the outside.'}}}]},
 trap:{story:'A house is a 10 cm by 6 cm rectangle with roof slopes of 13 cm. Jun says its perimeter is 58 cm. What went wrong?',tool:draw('House with dashed ceiling line',[{k:'poly',p:[[0,0],[10,0],[10,6],[5,18],[0,6]]},{k:'line',p:[[0,6],[10,6]],dash:true},label(5,-1.2,'10 cm'),label(-2.5,3,'6 cm'),label(12.5,3,'6 cm'),label(.2,12,'13 cm'),label(9.8,12,'13 cm')]),right:'He counted the dashed line, which is inside the shape',wrong:[['He should have multiplied 10 by 6','That finds the area of the rectangle, not the distance round.'],['He should have left out the floor','The floor is on the outside, so it counts.']],clue:'Walk round the outside of the house. Which line do you never touch?',fix:'10 + 6 + 6 + 13 + 13 = 48 cm. The dashed line does not count.'},
 explain:{ask:'Explain to a friend the difference between the area and the perimeter of the house.',say:['Area is all the space inside, so add the areas of the parts.','Perimeter is the distance round the outside.','The dotted line inside is not part of the perimeter.']}},

/* ================= Volume ================= */
'p6f-vol-01':{
 outcome:'find the volume of a cube or cuboid by counting one layer, then all the layers',
 warm:{link:'A layer of cubes is like an array of squares.',ask:'How many squares are in 3 rows of 5 squares?',answer:'15',clue:'Count one row, then count the rows.',then:'3 rows of 5 makes 3 × 5 = 15.'},
 play:[
  {ask:'This solid is 3 cubes deep. Make it 4 cubes wide and 1 layer high.',tool:{kind:'geometry',mode:'solid',a:1,b:1,c:3},done:{kind:'geometry',mode:'solid',a:4,b:1,c:3},goal:t=>t.kind==='geometry'&&t.a===4&&t.b===1,yes:'1 layer has 4 by 3, which is 12 cubes.',hint:'Slide the width to 4 and keep the height at 1.'},
  {ask:'Still 3 deep. Build a solid with 24 cubes.',tool:{kind:'geometry',mode:'solid',a:2,b:1,c:3},done:{kind:'geometry',mode:'solid',a:4,b:2,c:3},goal:t=>t.kind==='geometry'&&t.a*t.b*(t.c??3)===24,yes:'Width times depth gives a layer. Layers times that gives 24 cubes.',hint:'Each layer is width by 3. How many layers do you need?'},
  {ask:'This one is 2 deep. Build a solid with 30 cubes.',tool:{kind:'geometry',mode:'solid',a:3,b:2,c:2},done:{kind:'geometry',mode:'solid',a:5,b:3,c:2},goal:t=>t.kind==='geometry'&&t.a*t.b*(t.c??2)===30,yes:'2 deep, so width times height must be 15. The three sides multiply to the volume.',hint:'30 cubes made 2 deep means 15 cubes in each slice.'}],
 predict:{ask:'1 layer of a box holds 10 cubes. There are 4 equal layers. How do you find all the cubes?',right:'10 × 4',wrong:'10 + 4',why:'Each of the 4 layers holds 10 cubes, so there are 4 lots of 10. Adding 4 would add only 4 more cubes.',look:'Find the cubes in one layer. Then multiply by the number of layers.',goal:'find the volume of a box'},
 guide:{title:'Layer by layer',setup:'A cuboid is 5 cm long, 2 cm wide and 4 cm high. Find its volume.',frames:[
  f('Start with 1 row of 1 cm cubes. It is 5 cubes long.',solid('1 row of 5 cubes',5,1,1)),
  f('The box is 2 cm wide, so 1 layer has 2 rows. That is 10 cubes.',solid('1 layer of 10 cubes',5,1,2),'5 × 2 = 10'),
  f('The box is 4 cm high, so there are 4 layers. Some cubes are hidden inside, but they still count.',solid('4 layers',5,4,2),'4 × 10 = 40'),
  f('The volume is 40 cubic centimetres. Multiply length, width and height.',solid('Volume 40 cubic cm',5,4,2),'5 × 2 × 4 = 40')]},
 together:{problem:'A cuboid is 6 cm long, 3 cm wide and 2 cm high. Find its volume.',steps:[
  {text:'Look at the bottom layer. It is 6 cubes long and 3 cubes wide.',tool:solid('1 layer',6,1,3)},
  {text:'Count the cubes in that layer.',tool:solid('1 layer',6,1,3),ask:{prompt:'How many cubes are in 1 layer?',answer:'18',hint:'3 rows of 6.',wrong:{'9':'9 is 6 add 3. There are 3 rows of 6, so multiply.'}}},
  {text:'The box is 2 cm high.',tool:solid('2 layers',6,2,3),ask:{prompt:'What is the volume in cubic centimetres?',answer:'36',unit:'cm³',hint:'Count 2 layers.',wrong:{'20':'2 more cubes are not enough. There is a second whole layer.','11':'Multiply the sides. Do not add them.'}}},
  {text:'The volume is 36 cubic centimetres.',math:'6 × 3 × 2 = 36'}]},
 trap:{story:'Nurul finds the volume of a 3 cm by 4 cm by 2 cm cuboid and writes 9 cm³. What went wrong?',tool:solid('3 by 4 by 2',3,2,4),right:'She added the three sides instead of multiplying them',wrong:[['She should have multiplied 3 by 4 only','That counts just 1 layer. There are 2 layers.'],['She should have written 24 cm²','Cubes measure volume in cubic centimetres. Check the number too.']],clue:'How many cubes are in just the bottom layer?',fix:'3 × 4 × 2 = 24 cm³.'},
 explain:{ask:'Explain to a friend how layers give the volume.',say:['Count the cubes in the bottom layer.','Count how many layers there are.','Multiply the two numbers.'],tool:solid('4 layers of 10',5,4,2)}},

'p6f-vol-02':{
 outcome:'find the volume of water in a rectangular tank using the water depth',
 warm:{link:'Water in a tank is shaped like a cuboid.',ask:'What is the volume of a cuboid 4 cm by 2 cm by 3 cm, in cubic centimetres?',answer:'24',clue:'Find one layer, then count layers.',then:'4 × 2 × 3 = 24.'},
 play:[
  {ask:'These cubes are water in a tank 5 cm long and 4 cm wide. Raise the water to 3 cm deep.',tool:{kind:'geometry',mode:'solid',a:5,b:1,c:4},done:{kind:'geometry',mode:'solid',a:5,b:3,c:4},goal:t=>t.kind==='geometry'&&t.a===5&&t.b===3,yes:'Each 1 cm of depth is a layer of 20 cubes. 3 cm of water is 60 cm³.',hint:'Change the height, which is the water depth.'},
  {ask:'Keep the tank 5 cm long and 4 cm wide. Pour until there is 80 cm³ of water.',tool:{kind:'geometry',mode:'solid',a:5,b:2,c:4},done:{kind:'geometry',mode:'solid',a:5,b:4,c:4},goal:t=>t.kind==='geometry'&&t.a===5&&t.b===4,yes:'Each layer is 20 cm³, so 80 cm³ is 4 cm deep.',hint:'How many cm³ does 1 cm of depth hold?'},
  sortRound('A tank is 6 cm long, 2 cm wide and 9 cm high. The water is 4 cm deep. Which numbers give the water volume?',['Use it','Do not use it'],['length 6 cm','width 2 cm','water depth 4 cm','tank height 9 cm'],[0,0,0,1],'The water stops at 4 cm, so the tank height does not matter here.','Think about the space the water fills, not the whole tank.')],
 predict:{ask:'A tank is 10 cm high and has water 6 cm deep. Which height gives the water volume?',right:'The 6 cm water depth',wrong:'The 10 cm tank height',why:'The water only fills up to 6 cm. Using 10 cm would count the empty air above.',look:'Use the length, the width and how deep the water is.',goal:'find the volume of water in a tank'},
 guide:{title:'Only the water',setup:'A tank is 8 cm long, 5 cm wide and 10 cm high. The water is 6 cm deep. What is the volume of water?',frames:[
  f('The tank is 10 cm high. The blue water reaches only 6 cm.',tank(8,5,10,6,{l:'8 cm',w:'5 cm',h:'10 cm',d:'6 cm'})),
  f('The water is a cuboid, 8 cm by 5 cm. Its bottom layer holds 40 cubic centimetres.',tank(8,5,10,1,{l:'8 cm',w:'5 cm',d:'1 cm'}),'8 × 5 = 40'),
  f('The water is 6 cm deep, so there are 6 layers like that. The water volume is 240 cubic centimetres.',tank(8,5,10,6,{l:'8 cm',w:'5 cm',d:'6 cm'}),'40 × 6 = 240'),
  f('The 4 cm of space above is air, so it does not count. The answer is 240 cubic centimetres.',tank(8,5,10,6,{d:'6 cm',h:'10 cm'}),'8 × 5 × 6 = 240')]},
 together:{problem:'A tank is 6 cm long, 4 cm wide and 8 cm high. The water is 5 cm deep. Find the water volume.',steps:[
  {text:'Use the length, width and water depth. The tank height is extra.',tool:tank(6,4,8,5,{l:'6 cm',w:'4 cm',h:'8 cm',d:'5 cm'})},
  {text:'First find the bottom layer of water.',ask:{prompt:'How many cubic centimetres are in 1 cm of depth?',answer:'24',unit:'cm³',hint:'Length times width.',wrong:{'10':'Multiply 6 and 4, do not add them.'}}},
  {text:'The water has several layers.',ask:{prompt:'What is the water volume in cubic centimetres?',answer:'120',unit:'cm³',hint:'Count the layers from the water depth.',wrong:{'192':'You used the tank height, 8 cm. Use the water depth.','29':'Multiply the layer by the depth. Do not add.'}}},
  {text:'The water volume is 120 cubic centimetres.',math:'6 × 4 × 5 = 120'}]},
 trap:{story:'A tank is 7 cm by 3 cm and 9 cm high, with water 4 cm deep. Siti says there are 189 cm³ of water. What went wrong?',tool:tank(7,3,9,4,{l:'7 cm',w:'3 cm',h:'9 cm',d:'4 cm'}),right:'She used the tank height instead of the water depth',wrong:[['She should have added 7, 3 and 4','Volume needs multiplying, not adding.'],['She should have used 9 and 4 together','The water only reaches 4 cm, so 9 is not needed.']],clue:'Where does the water stop?',fix:'7 × 3 × 4 = 84 cm³.'},
 explain:{ask:'Explain to a friend why the tank height is not used.',say:['The water only goes up to its own depth.','The space above is air.','So multiply length, width and water depth.'],tool:tank(8,5,10,6,{d:'6 cm',h:'10 cm'})}},

'p6f-vol-03':{
 outcome:'change between litres, millilitres and cubic centimetres',
 warm:{link:'Litres and millilitres are old friends.',ask:'How many millilitres are in 2 litres?',answer:'2000',clue:'Think how many millilitres make 1 litre.',then:'1 litre is 1000 ml, so 2 litres is 2000 ml.'},
 play:[
  {ask:'A big cube holds 1000 cm³, which is 1 litre. A flat holds 100 cm³. Make 1 litre and 300 cm³.',tool:hand({mode:'blocks',places:[1000,100],counts:[0,0]}),done:hand({mode:'blocks',places:[1000,100],counts:[1,3]}),goal:t=>t.kind==='hands'&&t.mode==='blocks'&&t.counts[0]*1000+t.counts[1]*100===1300,yes:'1 litre and 300 cm³ is 1300 cm³. 1 cm³ holds 1 millilitre, so that is also 1300 ml.',hint:'1 big cube first, then the flats.'},
  {ask:'Show 2.4 litres with the blocks.',tool:hand({mode:'blocks',places:[1000,100],counts:[1,0]}),done:hand({mode:'blocks',places:[1000,100],counts:[2,4]}),goal:t=>t.kind==='hands'&&t.mode==='blocks'&&t.counts[0]*1000+t.counts[1]*100===2400,yes:'2.4 litres is 2400 cm³. The 4 tenths of a litre are 400 cm³.',hint:'1 tenth of a litre is 100 cm³.'},
  sortRound('Is each amount less than, equal to, or more than 1 litre?',['Less than 1 litre','1 litre','More than 1 litre'],['900 cm³','1000 cm³','1000 ml','0.7 litre','1200 cm³','1100 ml'],[0,1,1,0,2,2],'1000 cm³ and 1000 ml are the same amount: 1 litre.','Change each to millilitres. 1 cm³ holds 1 ml.')],
 predict:{ask:'A small cube is 1 cm on every side. How much water fills it?',right:'1 millilitre',wrong:'1 litre',why:'This cube is tiny, like a sugar cube. 1 litre needs 1000 of these cubes.',look:'Remember that 1 cm³ holds 1 ml, and 1 litre is 1000 cm³.',goal:'change between litres and cubic centimetres'},
 guide:{title:'Same space, two names',setup:'How many cubic centimetres are in 2.5 litres?',frames:[
  f('This is a 1 cm cube. It takes up 1 cubic centimetre, and it holds exactly 1 millilitre of water.',draw('1 cube of 1 cm on each side',cubes('1 cm³ holds 1 ml',1,1,1))),
  f('A cube 10 cm on every side holds 10 by 10 by 10 small cubes. That is 1000 cubic centimetres, or 1 litre.',draw('A cube of 1000 small cubes',cubes('1000 cm³ = 1 litre',10,10,10)),'10 × 10 × 10 = 1000'),
  f('For 2.5 litres we need 2 big cubes and half of another one.',draw('Two and a half big cubes',[...cubes('1000',10,10,10),...cubes('1000',10,10,10,17),...cubes('500',10,5,10,34)])),
  f('That is 1000 and 1000 and 500, so 2.5 litres is 2500 cubic centimetres. Going back, divide by 1000.',draw('2500 cubic cm',[...cubes('1000',10,10,10),...cubes('1000',10,10,10,17),...cubes('500',10,5,10,34)]),'2.5 × 1000 = 2500')]},
 together:{problem:'A jug holds 3.2 litres. Another pot holds 4500 cm³. Change both.',steps:[
  {text:'1 litre is 1000 cubic centimetres, so multiply litres by 1000.',math:'1 litre = 1000 cm³',tool:{kind:'table',headers:['Litres','cm³'],rows:[['1','1000'],['3.2','?']],caption:'Times 1000'}},
  {text:'Change the jug.',ask:{prompt:'How many cubic centimetres is 3.2 litres?',answer:'3200',unit:'cm³',hint:'3 litres first, then the 2 tenths.',wrong:{'320':'That multiplies by 100. A litre has 1000.','3002':'The 2 is 2 tenths of a litre, which is 200.'}}},
  {text:'Now go the other way for the pot.',ask:{prompt:'How many litres is 4500 cm³?',answer:'4.5',unit:'litres',hint:'Share it into thousands.',wrong:{'45':'That divides by 100. Divide by 1000.','4500000':'Going to litres the number gets smaller.'}}},
  {text:'Litres to cubic centimetres makes the number bigger, and the other way makes it smaller.',math:'4500 ÷ 1000 = 4.5'}]},
 trap:{story:'Devi writes that 1.2 litres is 120 cm³. What went wrong?',right:'She multiplied by 100, but 1 litre is 1000 cubic centimetres',wrong:[['She should have written 1.2 cm³','That keeps the number the same, but the units are not the same size.'],['She should have written 12,000 cm³','That is 12 litres, ten times too much.']],clue:'How many cubic centimetres are in just 1 litre?',fix:'1.2 × 1000 = 1200 cm³.'},
 explain:{ask:'Explain to a friend why 1 litre is 1000 cm³.',say:['A cube 10 cm on each side holds 1 litre.','It holds 10 by 10 by 10 small cubes.','That makes 1000 cubic centimetres.'],tool:draw('A cube of 1000 small cubes',cubes('1 litre',10,10,10))}},

/* ================= Shapes and angles ================= */
'p6f-shape-01':{
 outcome:'use the marks and rules of rectangles, squares and triangles to find missing sides and angles',
 warm:{link:'Square corners come up again and again.',ask:'How many degrees do 2 square corners make together?',answer:'180',clue:'1 square corner is 90 degrees.',then:'90 + 90 = 180.'},
 play:[
  sortRound('Which facts are true for both a square and a rectangle, and which only for a square?',['Square and rectangle','Square only'],['4 square corners','4 sides','all 4 sides equal','opposite sides equal'],[0,0,1,0],'A square is a special rectangle with all sides equal.','Picture a long thin rectangle. Which facts are still true for it?'),
  {ask:'Make a square out of 25 small squares.',tool:{kind:'geometry',mode:'rectangle',a:3,b:6},done:{kind:'geometry',mode:'rectangle',a:5,b:5},goal:t=>t.kind==='geometry'&&t.a===5&&t.b===5,yes:'A square has equal sides, so 5 by 5.',hint:'Both sides must be the same.'},
  {ask:'Make a rectangle with perimeter 18 units where one side is twice the other.',tool:{kind:'geometry',mode:'rectangle',a:4,b:4},done:{kind:'geometry',mode:'rectangle',a:6,b:3},goal:t=>t.kind==='geometry'&&(t.a===6&&t.b===3||t.a===3&&t.b===6),yes:'6, 3, 6 and 3 make 18. Opposite sides of a rectangle are equal.',hint:'Half of 18 is one long side and one short side.'}],
 predict:{ask:'A rectangle has a top side of 9 cm. How long is the bottom side?',right:'9 cm, the same as the top',wrong:'We cannot know',why:'Opposite sides of a rectangle are always equal, so the shape itself tells us.',look:'Think about what the shape always has: equal sides, square corners or equal angles.',goal:'use shape rules to find what is missing'},
 guide:{title:'The shape tells you more',setup:'A rectangle is 9 cm by 4 cm, a square has side 6 cm, and a triangle has two equal sides. What else do we know?',frames:[
  f('This rectangle shows only 2 lengths. Opposite sides of a rectangle are equal.',draw('Rectangle with 9 cm and 4 cm',[{k:'poly',p:box(0,0,9,4),fill:'c'},label(4.5,4.6,'9 cm'),label(10,2,'4 cm')])),
  f('So the bottom is 9 cm and the other side is 4 cm. All 4 corners are square.',draw('All four sides',[{k:'poly',p:box(0,0,9,4),fill:'c'},label(4.5,4.6,'9 cm'),label(10,2,'4 cm'),label(4.5,-.6,'9 cm'),label(-1,2,'4 cm')])),
  f('A square has 4 equal sides. One side of 6 cm tells us all of them.',draw('Square with all sides 6 cm',[{k:'poly',p:box(0,0,6,6),fill:'a'},label(3,6.6,'6 cm'),label(3,-.6,'6 cm'),label(-1.2,3,'6 cm'),label(7.2,3,'6 cm')])),
  f('A triangle with 2 equal sides has 2 equal angles, opposite those sides. If one is 65°, the other is 65° too.',tri('Isosceles triangle with two 65 degree angles',[0,0],[6,0],[3,6.4],[{k:'equal',a:[0,0],b:[3,6.4]},{k:'equal',a:[3,6.4],b:[6,0]},{k:'angle',at:[0,0],a:[6,0],b:[3,6.4],t:'65°'},{k:'angle',at:[6,0],a:[0,0],b:[3,6.4],t:'65°'}],'b'))]},
 together:{problem:'A rectangle is 12 cm long and 5 cm wide. A triangle has two equal sides and one bottom angle of 72°. Find the perimeter of the rectangle and the other angles of the triangle.',steps:[
  {text:'Start with the rectangle. Its opposite sides are equal, so it has two sides of 12 cm and two of 5 cm.',tool:draw('Rectangle 12 by 5',[{k:'poly',p:box(0,0,12,5),fill:'c'},label(6,5.7,'12 cm'),label(13.3,2.5,'5 cm')])},
  {text:'Now walk round all 4 sides.',ask:{prompt:'What is its perimeter in centimetres?',answer:'34',unit:'cm',hint:'Two long sides and two short sides.',wrong:{'17':'That is only 2 sides.','60':'That is the area. Perimeter is round the outside.'}}},
  {text:'Now the triangle. The two angles next to the unequal side are equal.',tool:tri('Isosceles triangle with a 72 degree angle',[0,0],[4,0],[2,6.2],[{k:'equal',a:[0,0],b:[2,6.2]},{k:'equal',a:[2,6.2],b:[4,0]},{k:'angle',at:[0,0],a:[4,0],b:[2,6.2],t:'72°'}],'b'),ask:{prompt:'What is the other bottom angle, in degrees?',answer:'72',unit:'°',hint:'The equal sides give equal angles.',wrong:{'108':'108 is 180 take away 72. The two bottom angles are equal, so no taking away is needed yet.','18':'This is not part of a square corner. The two bottom angles are equal.'}}},
  {text:'The 3 angles of a triangle make 180°.',ask:{prompt:'What is the top angle, in degrees?',answer:'36',unit:'°',hint:'Take both bottom angles from 180.',wrong:{'108':'You took only one bottom angle away. There are two.'}}}]},
 trap:{story:'A rectangle has sides 8 cm and 3 cm. Ali writes its perimeter as 11 cm. What went wrong?',right:'He added only 2 sides, but a rectangle has 4',wrong:[['He should have multiplied 8 by 3','That finds the area, not the distance round.'],['He should have taken 3 from 8','Perimeter adds lengths. It never takes them away.']],clue:'How many sides does a rectangle have?',fix:'8 + 3 + 8 + 3 = 22 cm.'},
 explain:{ask:'Explain to a friend why 2 lengths are enough for all 4 sides of a rectangle.',say:['Opposite sides of a rectangle are equal.','So the top tells us the bottom.','One side tells us the other side.']}},

'p6f-shape-02':{
 outcome:'find a missing angle in a triangle using 180°',
 warm:{link:'Angles on a straight line add to 180°.',ask:'Two angles make a straight line. One is 130°. How big is the other, in degrees?',answer:'50',clue:'A straight line is 180°.',then:'180 − 130 = 50.'},
 play:[
  {ask:'The 3 corners of a triangle were torn off and put side by side. Make the angle they cover altogether.',see:draw('Three torn corners side by side',[{k:'sector',c:[0,0],r:4,from:110,to:180,fill:'b'},{k:'sector',c:[0,0],r:4,from:45,to:110,fill:'c'},{k:'sector',c:[0,0],r:4,from:0,to:45,fill:'a'}]),tool:{kind:'geometry',mode:'angle',a:90,b:0},done:{kind:'geometry',mode:'angle',a:180,b:0},goal:t=>t.kind==='geometry'&&t.a===180,yes:'The 3 corners make a straight line, which is 180°. So the 3 angles of a triangle add to 180°.',hint:'Look at the bottom edge of the 3 pieces. Open your angle to match it.'},
  {ask:'A triangle has angles 80° and 60°. Make the third angle.',tool:{kind:'geometry',mode:'angle',a:10,b:0},done:{kind:'geometry',mode:'angle',a:40,b:0},goal:t=>t.kind==='geometry'&&t.a===40,yes:'80 and 60 use 140°. That leaves 40°.',hint:'How much of 180° is already used?'},
  {ask:'A triangle has two equal angles and one angle of 100°. Make one of the equal angles.',tool:{kind:'geometry',mode:'angle',a:100,b:0},done:{kind:'geometry',mode:'angle',a:40,b:0},goal:t=>t.kind==='geometry'&&t.a===40,yes:'180 less 100 leaves 80°, shared into two equal angles of 40°.',hint:'First find what is left after 100°. Then share it.'}],
 predict:{ask:'You tear off all 3 corners of a triangle and put them side by side. What do they make?',right:'A straight line, 180°',wrong:'A full turn, 360°',why:'The 3 corners fit exactly along a straight line, for any triangle. A full turn would need twice as much.',look:'Add the angles you know. Take the total from the angle sum of a triangle.',goal:'find the third angle of a triangle'},
 guide:{title:'Three corners make a line',setup:'A triangle has angles 80° and 45°. Find the third angle.',frames:[
  f('The triangle has angles of 80° and 45°. The third corner is unknown.',tri('Triangle with angles 80 and 45 degrees',[0,0],[8,0],polar([0,0],8*Math.sin(55*Math.PI/180)/Math.sin(80*Math.PI/180),45),[{k:'angle',at:polar([0,0],8*Math.sin(55*Math.PI/180)/Math.sin(80*Math.PI/180),45),a:[0,0],b:[8,0],t:'80°'},{k:'angle',at:[0,0],a:[8,0],b:[1,1],t:'45°'},{k:'angle',at:[8,0],a:[0,0],b:polar([0,0],8*Math.sin(55*Math.PI/180)/Math.sin(80*Math.PI/180),45),t:'?'}],'paper')),
  f('Tear off the 3 corners and put them together. They make a straight line, which is 180°.',draw('Three angles side by side making a straight line',[{k:'sector',c:[0,0],r:4,from:100,to:180,fill:'b'},{k:'sector',c:[0,0],r:4,from:55,to:100,fill:'c'},{k:'sector',c:[0,0],r:4,from:0,to:55,fill:'a'},label(-2.2,1.6,'80°'),label(.6,2.6,'45°'),label(2.4,1.2,'?')])),
  f('80° and 45° use 125°. The part left is 180° take away 125°, which is 55°.',draw('The last part is 55 degrees',[{k:'sector',c:[0,0],r:4,from:100,to:180,fill:'b'},{k:'sector',c:[0,0],r:4,from:55,to:100,fill:'c'},{k:'sector',c:[0,0],r:4,from:0,to:55,fill:'a'},label(-2.2,1.6,'80°'),label(.6,2.6,'45°'),label(2.4,1.2,'55°')]),'180 − 125 = 55'),
  f('Check it. 80°, 45° and 55° add to 180°. So the third angle is 55°.',tri('All three angles',[0,0],[8,0],polar([0,0],8*Math.sin(55*Math.PI/180)/Math.sin(80*Math.PI/180),45),[label(3,2,'80°, 45°, 55°')],'a'),'80 + 45 + 55 = 180')]},
 together:{problem:'A triangle has angles 35° and 75°. Find the third angle.',steps:[
  {text:'All 3 angles of a triangle add to 180°. First add the two we know.',tool:tri('Triangle with 35 and 75 degrees',[0,0],[8,0],polar([0,0],8*Math.sin(75*Math.PI/180)/Math.sin(70*Math.PI/180),35),[{k:'angle',at:[0,0],a:[8,0],b:polar([0,0],1,35),t:'35°'},{k:'angle',at:polar([0,0],8*Math.sin(75*Math.PI/180)/Math.sin(70*Math.PI/180),35),a:[0,0],b:[8,0],t:'?'},{k:'angle',at:[8,0],a:[0,0],b:polar([0,0],8*Math.sin(75*Math.PI/180)/Math.sin(70*Math.PI/180),35),t:'75°'}],'paper')},
  {text:'Add the known corners.',ask:{prompt:'What do 35° and 75° make together, in degrees?',answer:'110',unit:'°',hint:'Add the two numbers.',wrong:{'100':'Check the ones: 5 and 5 make another ten.'}}},
  {text:'Now find what is left of the straight line.',ask:{prompt:'What is the third angle, in degrees?',answer:'70',unit:'°',hint:'Take the used part from 180.',wrong:{'250':'A triangle has 180°, not 360°.','110':'That is the two corners you already have.'}}},
  {text:'The third angle is 70°. Check: 35, 75 and 70 make 180.',math:'35 + 75 + 70 = 180'}]},
 trap:{story:'Two angles of a triangle are 50° and 60°. Kai says the third is 250°. What went wrong?',right:'He took the angles from 360°, but a triangle adds to 180°',wrong:[['He should have added 50 and 60 and stopped','That gives the two corners, not the third.'],['He should have taken 60 from 50','We need what is left of the whole angle sum.']],clue:'Could one angle of a triangle be bigger than a straight line?',fix:'180 − 110 = 70°.'},
 explain:{ask:'Explain to a friend why the third angle is found from 180°.',say:['The 3 corners of a triangle fit into a straight line.','A straight line is 180°.','So take the two known angles from 180°.']}},

'p6f-shape-03':{
 outcome:'find an angle in a joined figure one step at a time',
 warm:{link:'Some angles share a square corner.',ask:'A square corner is split into 2 equal angles. How big is each, in degrees?',answer:'45',clue:'A square corner is 90°.',then:'90 ÷ 2 = 45.'},
 play:[
  {ask:'A square corner is split into 2 angles. One is 25°. Make the other.',tool:{kind:'geometry',mode:'angle',a:10,b:0},done:{kind:'geometry',mode:'angle',a:65,b:0},goal:t=>t.kind==='geometry'&&t.a===65,yes:'25 and 65 make 90°, a square corner.',hint:'The two parts add to 90°.'},
  {ask:'2 angles sit on a straight line. One is 140°. Make the other.',tool:{kind:'geometry',mode:'angle',a:90,b:0},done:{kind:'geometry',mode:'angle',a:40,b:0},goal:t=>t.kind==='geometry'&&t.a===40,yes:'140 and 40 make 180°, a straight line.',hint:'The two parts add to 180°.'},
  sortRound('Which total does each one use?',['90°','180°'],['corner of a square','angles on a straight line','angles inside a triangle','corner of a rectangle'],[0,1,1,0],'A square corner is 90°. Angles on a straight line, or inside a triangle, make 180°.','A square corner and a straight line are different sizes.')],
 predict:{ask:'x is outside the triangle, next to one of its corners. What should we find first?',right:'The angle inside, next to x',wrong:'x is equal to the 70° angle',why:'The inside angle and x make a straight line. The 70° angle is at a different corner, so it is not equal to x.',look:'Find an angle you can work out first. Look for a straight line, a square corner or a triangle.',goal:'solve angle puzzles in two steps'},
 guide:{title:'One step at a time',setup:'In the figure, BC is extended to D. Angles at A and B are 70° and 50°. Find x.',frames:[
  f('The corners at A and B are 70° and 50°. The angle x is outside the triangle at C.',draw('Triangle ABC with BC extended to D',[{k:'poly',p:[[0,0],[6,0],[6-6*Math.sin(50*Math.PI/180)/Math.sin(70*Math.PI/180)*.5,6*Math.sin(50*Math.PI/180)/Math.sin(70*Math.PI/180)*Math.sin(60*Math.PI/180)]],fill:'paper'},{k:'line',p:[[6,0],[9.5,0]]},{k:'angle',at:[0,0],a:[6,0],b:[2.3473,2.7975],t:'50°'},{k:'angle',at:[3.554,4.235],a:[0,0],b:[6,0],t:'70°'},{k:'angle',at:[6,0],a:[9.5,0],b:[3.554,4.235],t:'x'},label(-.6,0,'B'),label(3.55,4.9,'A'),label(6,-.7,'C'),label(10,0,'D')])),
  f('We cannot get x at once. First find the inside angle at C. It is 180° take away 70° and 50°, which is 60°.',draw('The inside angle at C is 60 degrees',[{k:'poly',p:[[0,0],[6,0],[3.554,4.235]],fill:'paper'},{k:'line',p:[[6,0],[9.5,0]]},{k:'angle',at:[6,0],a:[0,0],b:[3.554,4.235],t:'60°'},{k:'angle',at:[6,0],a:[9.5,0],b:[3.554,4.235],t:'x'}]),'180 − 70 − 50 = 60'),
  f('Now B, C and D lie on a straight line. The inside angle and x make 180°.',draw('60 degrees and x on a straight line',[{k:'line',p:[[0,0],[9.5,0]]},{k:'line',p:[[6,0],[3.554,4.235]]},{k:'angle',at:[6,0],a:[0,0],b:[3.554,4.235],t:'60°'},{k:'angle',at:[6,0],a:[9.5,0],b:[3.554,4.235],t:'x'}])),
  f('So x is 180° take away 60°, which is 120°. We used the triangle first, then the line.',draw('x is 120 degrees',[{k:'line',p:[[0,0],[9.5,0]]},{k:'line',p:[[6,0],[3.554,4.235]]},{k:'angle',at:[6,0],a:[0,0],b:[3.554,4.235],t:'60°'},{k:'angle',at:[6,0],a:[9.5,0],b:[3.554,4.235],t:'120°'}]),'180 − 60 = 120')]},
 together:{problem:'A triangle has angles 40° and 65°. A side is extended at the third corner, making angle y outside. Find y.',steps:[
  {text:'y sits outside the triangle. Start with the inside angle next to it.',tool:draw('Triangle with a side extended',[{k:'poly',p:[[0,0],[7,0],apex7()],fill:'paper'},{k:'line',p:[[7,0],[11,0]]},{k:'angle',at:[0,0],a:[7,0],b:apex7(),t:'40°'},{k:'angle',at:apex7(),a:[0,0],b:[7,0],t:'65°'},{k:'angle',at:[7,0],a:[11,0],b:apex7(),t:'y'}])},
  {text:'Use the triangle.',ask:{prompt:'What is the inside angle next to y, in degrees?',answer:'75',unit:'°',hint:'The 3 angles of the triangle add to 180°.',wrong:{'105':'That is the two known corners together. Take it from 180°.'}}},
  {text:'The inside angle and y lie on a straight line.',ask:{prompt:'What is y, in degrees?',answer:'105',unit:'°',hint:'A straight line is 180°.',wrong:{'75':'That is the inside angle. y is the other part of the line.','285':'Use the straight line, 180°, not a full turn.'}}},
  {text:'y is 105°. First the triangle, then the straight line.',math:'180 − 75 = 105'}]},
 trap:{story:'A line splits a square corner into 40° and x. Mei writes x = 140°. What went wrong?',tool:draw('A square corner split into 40 and x',[{k:'line',p:[[0,5],[0,0],[5,0]]},{k:'line',p:[[0,0],[4.6,3.86]]},{k:'angle',at:[0,0],a:[5,0],b:[4.6,3.86],t:'40°'},{k:'angle',at:[0,0],a:[4.6,3.86],b:[0,5],t:'x'}]),right:'She used a straight line of 180°, but this is a square corner of 90°',wrong:[['She should have added 40 and 90','x is one part of the corner, so it must be smaller than 90°.'],['x should be 40° too','The line does not have to cut the corner into equal parts.']],clue:'What is the size of the whole corner here?',fix:'x = 90 − 40 = 50°.'},
 explain:{ask:'Explain to a friend how to find an outside angle in two steps.',say:['First use the triangle to find the inside angle next to it.','Those two angles make a straight line.','Take the inside angle from 180°.']}},

/* ================= Data and averages ================= */
'p6f-graph-01':{
 outcome:'read a pie chart and work out how many each slice stands for',
 warm:{link:'A slice of a circle is a fraction of everyone.',ask:'What is 1 quarter of 20?',answer:'5',clue:'Share 20 into 4 equal groups.',then:'20 ÷ 4 = 5.'},
 play:[
  cutRound('40 pupils are asked how they go to school. 10 walk. Shade the walking slice.','circle',[1,0],[4,1],'10 out of 40 is 1 quarter, so the walking slice is a quarter of the circle.','What fraction of 40 is 10?'),
  cutRound('24 pupils choose a sport. 12 choose football. Shade the football slice.','circle',[1,0],[2,1],'12 is half of 24, so football takes half the circle.','Compare 12 with 24.'),
  cutRound('32 pupils are asked. 24 go by bus. Shade the bus slice.','circle',[1,0],[4,3],'24 out of 32 is 3 quarters. A big slice means a big part of everyone.','Share 32 into 4 equal groups first.')],
 predict:{ask:'Apple takes half of this pie chart. What does that tell us?',right:'Half of all the pupils chose apple',wrong:'50 pupils chose apple',why:'A slice shows a part of the whole group, not a count. We need to know the total to find how many.',look:'Find what fraction of the circle the slice is. Then take that fraction of the total.',goal:'read slices of a pie chart'},
 guide:{title:'The whole circle is everybody',setup:'40 pupils chose a favourite fruit. The pie chart shows their choices. How many chose each fruit?',frames:[
  f('The whole circle stands for all 40 pupils. Apple takes half of it.',pie('Fruit choices',[[.5,'apple'],[.25,'mango'],[.125,'kiwi'],[.125,'pear']]),'circle = 40 pupils'),
  f('Half of 40 is 20, so 20 pupils chose apple.',pie('Apple is half',[[.5,'apple 20'],[.25,'mango'],[.125,'kiwi'],[.125,'pear']],[0]),'40 ÷ 2 = 20'),
  f('Mango is a quarter, which you can see from its square corner. A quarter of 40 is 10.',pie('Mango is a quarter',[[.5,'apple'],[.25,'mango 10'],[.125,'kiwi'],[.125,'pear']],[1]),'40 ÷ 4 = 10'),
  f('Kiwi and pear split the last quarter equally, so each is 5. Check: 20, 10, 5 and 5 make 40.',pie('Kiwi and pear are 5 each',[[.5,'apple 20'],[.25,'mango 10'],[.125,'kiwi 5'],[.125,'pear 5']],[2,3]),'20 + 10 + 5 + 5 = 40')]},
 together:{problem:'60 pupils chose a colour. The chart shows red 1/2, blue 1/3 and green 1/6.',steps:[
  {text:'The circle is 60 pupils. Red is half, so 30 pupils chose red.',tool:pie('Colours',[[1/2,'red 1/2'],[1/3,'blue 1/3'],[1/6,'green 1/6']]),math:'60 ÷ 2 = 30'},
  {text:'Now read the blue slice.',ask:{prompt:'How many pupils chose blue?',answer:'20',unit:'pupils',hint:'Share 60 into 3 equal parts.',wrong:{'3':'3 is the number of parts. Share 60 into them.','30':'30 is half, which is red.'}}},
  {text:'Now put two slices together.',ask:{prompt:'How many pupils chose red or green?',answer:'40',unit:'pupils',hint:'Find green first, then add it to red.',wrong:{'10':'10 is only green. Add the red pupils too.','30':'30 is only red. Add the green pupils too.'}}},
  {text:'Red is 30 and green is 10, so together they are 40. Check: 30, 20 and 10 make 60.',math:'30 + 20 + 10 = 60'}]},
 trap:{story:'32 pupils are shown on a pie chart. The swimming slice is a quarter. Kai says 4 pupils swim. What went wrong?',tool:pie('Swimming is a quarter',[[.25,'swim'],[.75,'other']]),right:'He read the 4 in one quarter as a number of pupils',wrong:[['He should have said 25 pupils swim','A quarter is 25 out of every 100, but there are only 32 pupils.'],['A quarter slice cannot be counted','It can. Take a quarter of the total.']],clue:'What does the whole circle stand for?',fix:'32 ÷ 4 = 8 pupils swim.'},
 explain:{ask:'Explain to a friend how to read a slice of a pie chart.',say:['The whole circle is everyone.','Find what fraction of the circle the slice is.','Take that fraction of the total.'],tool:pie('Fruit choices',[[.5,'apple'],[.25,'mango'],[.125,'kiwi'],[.125,'pear']])}},

'p6f-avg-01':{
 outcome:'use average, total and number of items to find the one that is missing',
 warm:{link:'An average is a fair share.',ask:'15 marbles are shared equally among 5 children. How many does each get?',answer:'3',clue:'Give 1 each, again and again, until none are left.',then:'15 ÷ 5 = 3.'},
 play:[
  {ask:'3 towers have 2, 4 and 6 blocks. Move blocks until all towers are the same height.',tool:hand({mode:'grid',w:3,h:8,on:[18,21,13,16,19,22,8,11,14,17,20,23]}),done:hand({mode:'grid',w:3,h:8,on:Array.from({length:12},(_,i)=>12+i)}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&[0,1,2].every(c=>t.on.filter(k=>k%3===c).length===4),yes:'Each tower has 4. 4 is the average, and there are still 12 blocks.',hint:'Take from the tallest tower and give to the shortest.'},
  {ask:'Now 4 towers have 1, 5, 2 and 4 blocks. Make them fair.',tool:hand({mode:'grid',w:4,h:6,on:[20,5,9,13,17,21,18,22,11,15,19,23]}),done:hand({mode:'grid',w:4,h:6,on:Array.from({length:12},(_,i)=>12+i)}),goal:t=>t.kind==='hands'&&t.mode==='grid'&&[0,1,2,3].every(c=>t.on.filter(k=>k%4===c).length===3),yes:'12 blocks in 4 towers makes 3 each. Average is total shared by the number of towers.',hint:'How many blocks are there altogether? Share them into 4.'},
  slideRound('6 matches had an average of 7 points. Move to the total points.',0,60,1,0,42,'6 matches of 7 points make 42. Average times number gives total.','If every match had exactly 7 points, what would they add up to?')],
 predict:{ask:'3 children have 2, 4 and 6 counters. They share them equally. What happens to the total?',right:'It stays the same',wrong:'It gets smaller',why:'Counters only move from one child to another. None are added or taken away.',look:'Remember: total shared by the number of items gives the average.',goal:'work with totals and averages'},
 guide:{title:'Fair shares',setup:'3 children have 3, 8 and 4 stickers. What is the average? Then 4 children average 5 stickers. What is their total?',frames:[
  f('Here are 3, 8 and 4 stickers. The shares are not equal.',draw('Three stacks of 3, 8 and 4',[3,8,4].flatMap((n,i):FigureItem[]=>[...Array.from({length:n},(_,j):FigureItem=>({k:'poly',p:box(i*3,j,2,1),fill:HUE[i]})),label(i*3+1,-.8,String(n))]))),
  f('Put them all together and count. 3 and 8 and 4 make 15.',draw('All 15 in one row',cells(15,.8,i=>i<3?'b':i<11?'c':'a')),'3 + 8 + 4 = 15'),
  f('Share the 15 fairly among 3 children. Each gets 5. The average is 5.',draw('Three stacks of 5',[0,1,2].flatMap((i):FigureItem[]=>[...Array.from({length:5},(_,j):FigureItem=>({k:'poly',p:box(i*3,j,2,1),fill:HUE[i]})),label(i*3+1,-.8,'5')])),'15 ÷ 3 = 5'),
  f('Turn it round. If 4 children average 5 stickers, the total is 4 lots of 5, which is 20.',draw('Four stacks of 5',[0,1,2,3].flatMap((i):FigureItem[]=>Array.from({length:5},(_,j):FigureItem=>({k:'poly',p:box(i*3,j,2,1),fill:HUE[i]})))),'4 × 5 = 20')]},
 together:{problem:'Ana reads 6, 9, 5 and 8 pages on 4 days. Find the average.',steps:[
  {text:'First find the total of all 4 days. Then share it equally among the 4 days.',tool:{kind:'table',headers:['Day 1','Day 2','Day 3','Day 4'],rows:[['6','9','5','8']],caption:'Pages read'}},
  {text:'Add the pages.',ask:{prompt:'How many pages did Ana read altogether?',answer:'28',unit:'pages',hint:'Add all 4 days.',wrong:{'20':'Check that all 4 days are added.'}}},
  {text:'Now share the total fairly over the days.',ask:{prompt:'What is the average number of pages a day?',answer:'7',unit:'pages',hint:'Share the total into 4 equal days.',wrong:{'28':'28 is the total, not the average for 1 day.','4':'4 is the number of days.'}}},
  {text:'The average is 7 pages a day. It lies between the smallest day, 5, and the biggest, 9.',math:'28 ÷ 4 = 7'}]},
 trap:{story:'The average of 5 numbers is 9. Devi says their total is 14. What went wrong?',right:'She added the average and the number of items instead of multiplying',wrong:[['She should have divided 9 by 5','Dividing finds a share. We want all the numbers together.'],['The total is 9','9 is what each would be if shared equally, not all together.']],clue:'If all 5 numbers were 9, what would they add up to?',fix:'5 × 9 = 45.'},
 explain:{ask:'Explain to a friend how to get the total from an average.',say:['The average is what each would have if shared fairly.','Picture every item being exactly that size.','Multiply the average by the number of items.']}},
};
export default lessons;
