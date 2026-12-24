import {box,line,pic,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import {pick} from './shared-fractionsa';

/**
 * Equal parts. The idea: a piece only has a fraction name when every piece is the same size.
 * What children get wrong: they count the pieces (2 pieces, so halves) and never look at the sizes.
 */
/** A chocolate bar cut at the given places (in twelfths). */
const choc=(cuts:number[],y=42,id='c',h=28):Picture=>{const at=[0,...cuts,12];return at.slice(1).map((b,i)=>box(`${id}${i}`,14+11*(at[i]+b)/2,y,11*(b-at[i])-1.4,h,'brown',undefined,{r:2}));};
const two=(v:number):Picture=>[...choc([v]),pic('b','boy',34,75,18),pic('g','girl',126,75,18)];
const three=(v:number):Picture=>choc([4,v],45);
/** A round cake with slices of the given sizes, in degrees. */
const round=(id:string,x:number,y:number,r:number,sizes:number[]):Picture=>sizes.map((s,i)=>{const from=sizes.slice(0,i).reduce((a,b)=>a+b,0);return {id:`${id}${i}`,k:'pie',x,y,r,from,to:from+s,fill:i?'white':'orange'} as Shape;});
const fair:Picture=[...round('a',30,40,22,[90,90,90,90]),...round('b',80,40,22,[140,70,80,70]),...round('c',130,40,22,[180,60,60,60]),text('ta',30,77,'A',10),text('tb',80,77,'B',10),text('tc',130,77,'C',10)];
const fairTap:Picture=[...fair.filter(s=>s.k!=='text'),pick('A',30,77),pick('B',80,77),pick('C',130,77)];
/** Three lettered bars, one above the other. */
const bars:Picture=[[3,6],[4,8],[6,9]].flatMap((c,i)=>[...choc(c,18+27*i,'abc'[i],18).map(s=>s.k==='box'?{...s,x:30+(s.x-14)*.93,w:s.w*.93}:s),pick('ABC'[i],15,18+27*i)]);
/** Three quarters of a bar, and a gap where the last piece goes. */
const gap=(filled:boolean):Picture=>[...[0,1,2].map(i=>box(`q${i}`,29+i*34,26,33,24,'brown',undefined,{r:2})),box('z',131,26,33,24,filled?'brown':'pale',undefined,{r:2,line:true,flat:!filled}),...(filled?[]:[box('s',27,68,17,24,'brown',undefined,{r:2}),box('m',72,68,33,24,'brown',undefined,{r:2}),box('l',129,68,50,24,'brown',undefined,{r:2})])];
const lesson:FlowLesson={
 can:'say if parts are equal, and name one part',
 beats:[
  {k:'slide',say:'Ben and Mei share this bar. Slide the cut to be fair.',min:1,max:11,start:3,goal:6,pic:two,off:v=>v<6?'Mei has the bigger piece. Not fair yet.':'Ben has the bigger piece. Not fair yet.',then:[...two(6),text('h1',47,16,'half',10),text('h2',113,16,'half',10)],after:'Both pieces are the same size. Each one is a half.',hint:'Make the two pieces look just the same.'},
  {k:'slide',say:'Now 3 friends. Slide the cut to make 3 equal pieces.',min:5,max:11,start:11,goal:8,pic:three,off:v=>v<8?'The last piece is too big.':'The middle piece is too big.',then:[...three(8),...[0,1,2].map(i=>text(`t${i}`,36+44*i,78,'third',9))],after:'3 equal parts. Each one is a third.',hint:'All 3 pieces must be the same size.'},
  {k:'drag',say:'Cut into 4 equal parts. Drag in the missing piece.',pic:gap(false),move:['s','m','l'],into:{z:['m']},wrong:'Put it next to the others. Is it the same size?',then:[...gap(true),text('t',80,60,'4 equal parts = quarters',9)],after:'4 equal parts make quarters.',hint:'Find the piece as long as the other three.'},
  {k:'tap',say:'Tap the cake that is cut into quarters.',pic:fairTap,hit:['A','B','C'],ok:['A'],wrong:{B:'This cake has 4 pieces. Are they all the same size?',C:'One piece here is half the cake. Are all 4 the same?'},after:'Cake A has 4 pieces, all the same size.',hint:'Quarters means 4 equal pieces.'},
  {k:'choose',story:'Ravi cuts his bread like this. He says, “2 pieces, so this is half.”',say:'Is Ravi right?',pic:choc([9],45),options:[{t:'No, the pieces are not equal',ok:true},{t:'Yes, there are 2 pieces',why:'Would you be happy with the small one? Are they the same?'},{t:'No, half needs 3 pieces',why:'Halves need 2 pieces. Look at how big they are.'}],then:[...choc([9],25,'c',20),...choc([6],62,'d',20),line('m',80,10,80,80,'red',{dash:true,w:.8})],after:'Halves are 2 equal pieces. His big piece goes past the middle.',hint:'Look at the size of each piece.'},
  {k:'tap',say:'Tap the bar that shows thirds.',pic:bars,hit:['A','B','C'],ok:['B'],wrong:{A:'Look at the last piece. Is it the same as the others?',C:'The first piece is much longer than the others.'},after:'Bar B has 3 equal pieces.',hint:'Thirds are 3 pieces of the same size.'},
  {k:'choose',say:'This kueh is cut into equal parts. What is one part?',pic:[0,1,2,3,4].map(i=>box(`k${i}`,32+i*24,45,23,30,i?'lime':'orange',undefined,{r:2,line:true})),options:[{t:'one fifth',ok:true},{t:'one quarter',why:'Count every piece, the orange one too.'},{t:'one half',why:'Halves means only 2 pieces. Count them.'}],after:'5 equal parts. Each one is a fifth.',hint:'Count all the pieces.'},
  {k:'type',say:'Each part here is one ___th. Key in the number.',pic:round('a',80,45,38,[60,60,60,60,60,60]),answer:'6',wrong:{'5':'Count the orange piece too.','1':'That is just the orange piece. Count all the pieces.'},after:'6 equal parts. Each one is a sixth.',hint:'How many equal slices are there?'},
  {k:'choose',story:'At the hawker centre, Siti cuts one prata for herself and her brother.',say:'Which cut is fair?',pic:[...round('a',44,42,30,[180,180]),...round('b',116,42,30,[120,240]),text('ta',44,85,'A',10),text('tb',116,85,'B',10)],options:[{t:'A',ok:true},{t:'B',why:'One of them would get much more. Look again.'},{t:'Both are fair',why:'Both have 2 pieces. Are both pairs the same size?'}],after:'A gives two equal halves.',hint:'Fair means the same size.'},
 ],
 film:{scenes:[
  {say:'Mei and Ben want to share one bar of chocolate.',pic:[...choc([]),pic('b','boy',34,75,18),pic('g','girl',126,75,18)]},
  {say:'Snap! Here are two pieces. Ben gets the small one.',pic:[...choc([]),pic('b','boy',34,75,18),pic('g','girl',126,75,18)],then:two(3)},
  {say:'Is that half each?',pic:two(3),ask:{options:['No','Yes'],ok:0,no:{1:'There are two pieces. But does Ben get as much as Mei?'}}},
  {say:'No! Halves must be the same size. Cut in the middle.',pic:two(3),then:[...two(6),text('h1',47,16,'half',10),text('h2',113,16,'half',10)]},
  {say:'Four friends? Make four equal parts. Each part is a quarter.',pic:two(6).slice(0,2),then:choc([3,6,9])},
  {say:'Here are three pieces. Are these thirds?',pic:choc([2,5]),ask:{options:['No','Yes'],ok:0,no:{1:'Count is right. Now look at the sizes.'}}},
  {say:'Not yet. Make all three the same. Now they are thirds.',pic:choc([2,5]),then:choc([4,8])},
  {say:'Remember: first check the parts are equal. Then name them.',pic:choc([4,8]),then:[...choc([4,8]),text('t',80,76,'equal parts',10)]},
 ]},
};
export default lesson;
