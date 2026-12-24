import {box,brace,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cards,work} from './shared-bignumbers';

/**
 * Numbers to 10 million. The idea: cut the digits into threes from the right; read each group, then its name.
 * What children get wrong: writing what they hear (3,6,50) instead of filling every group with three digits.
 */
/** Digit cards cut into groups of `size` from the right; names appear when the groups are threes. */
export const grouped=(n:string,size=3,named=size===3):Picture=>{const w=17,gap=7,L=n.length,cut=(i:number)=>Math.floor((L-1-i)/size),groups=cut(0),total=L*w+groups*gap,x=(i:number)=>80-total/2+w*(i+.5)+gap*(groups-cut(i)),out:Picture=[],paints=['lime','sky','pink','yellow','pale','white','grey'] as const;n.split('').forEach((d,i)=>out.push(box(`d${i}`,x(i),38,w-1.5,26,named?paints[cut(i)]:'white',d,{size:15,line:true,flat:true})));for(let i=0;i<L-1;i++)if(cut(i)!==cut(i+1))out.push(text(`c${cut(i+1)}`,(x(i)+x(i+1))/2,56,',',16,'red'));if(named)for(let g=0;g<=groups;g++){const ix=n.split('').map((_,i)=>i).filter(i=>cut(i)===g);out.push(brace(`br${g}`,x(ix[0])-7,x(ix.at(-1)!)+7,60,['ones','thousand','million'][g],{size:8,fill:(['green','blue','red'] as const)[g]}));}return out;};
export const three=(m:string,th:string,rest:string,words:string[]=[]):Picture=>[box('m',34,30,34,26,'pink',m,{size:15}),box('th',80,30,42,26,'sky',th,{size:15}),box('o',128,30,42,26,'lime',rest,{size:15}),text('mn',34,52,'million',8,'red'),text('tn',80,52,'thousand',8,'blue'),text('on',128,52,'ones',8,'green'),...words.map((w,i)=>text(`w${i}`,80,66+11*i,w,9,'ink'))];
const home:Picture=[box('zm',34,70,40,26,'pale','',{flat:true,line:true}),box('zt',80,70,40,26,'pale','',{flat:true,line:true}),box('zo',126,70,40,26,'pale','',{flat:true,line:true}),text('lm',34,49,'million',8,'red'),text('lt',80,49,'thousand',8,'blue'),text('lo',126,49,'ones',8,'green'),...cards('c',['025','4','007','25','7'],18,{w:30,size:11})];
const lesson:FlowLesson={
 can:'read and write any number up to 10 million',
 beats:[
  {k:'slide',say:'Slide to cut this number into groups from the right.',min:1,max:5,start:1,goal:3,pic:v=>grouped('4025007',v),off:v=>`Groups of ${v}. Each comma needs three digits after it.`,after:'Groups of 3: 4 million, 25 thousand and 7.',hint:'Try groups of three.'},
  {k:'tap',say:'Tap every digit in the thousands group.',pic:grouped('6571974',3,false),hit:['d0','d1','d2','d3','d4','d5','d6'],ok:['d1','d2','d3'],wrong:'The thousands group is the middle one, between the two commas.',then:grouped('6571974'),after:'6 million, 571 thousand, 974.',hint:'Look between the two commas.'},
  {k:'drag',say:'Make four million, twenty-five thousand and seven.',pic:home,move:['c0','c1','c2','c3','c4'],into:{zm:['c1'],zt:['c0'],zo:['c2']},wrong:'The thousands and ones groups always have exactly 3 digits.',then:three('4','025','007',['4,025,007']),after:'The zeros keep each group three digits wide.',hint:'Which cards have three digits?'},
  {k:'choose',story:'Ravi writes “three million six thousand and fifty” as 3,6,50.',say:'What went wrong?',pic:three('3','6','50'),options:[{t:'Thousands and ones need 3 digits each',ok:true},{t:'He should put thousands before millions',why:'Millions are bigger, so they come first.'},{t:'He should not use commas',why:'Commas are fine. Look at how many digits sit after each.'}],then:three('3','006','050',['3,006,050']),after:'006 thousands and 050: 3,006,050.',hint:'Count the digits after each comma.'},
  {k:'type',say:'Write nine million, nine hundred and eighty-three thousand, 778.',pic:three('?','?','?',['nine million','983 thousand, 778']),answer:'9983778',wrong:{'983778':'Do not drop the 9 million.','99837780':'That has one digit too many.','9983000778':'Each group has just 3 digits.'},then:three('9','983','778',['9,983,778']),after:'9,983,778.',hint:'Million group, thousand group, ones group.'},
  {k:'type',say:'Write five million, 424 thousand and 205.',pic:three('?','?','?'),answer:'5424205',wrong:{'542425':'The ones group needs 205.','54242050':'Each group has 3 digits. No more.','5424000205':'Put 424 and 205 side by side.'},then:three('5','424','205',['5,424,205']),after:'5,424,205.',hint:'5, then 424, then 205.'},
  {k:'choose',say:'Which words say 2,703,975?',pic:grouped('2703975'),options:[{t:'two million, seven hundred and three thousand, nine hundred and seventy-five',ok:true},{t:'two million, seventy-three thousand, nine hundred and seventy-five',why:'The thousands group is 703, not 73.'},{t:'twenty-seven million, three thousand, nine hundred and seventy-five',why:'The million group is just the 2.'}],after:'The 703 is read as one number, then “thousand”.',hint:'Read one group at a time.'},
  {k:'type',say:'Write one million, ten thousand and sixty-five.',pic:three('?','?','?',['one million','ten thousand','and sixty-five']),answer:'1010065',wrong:{'101065':'The thousands group must be 010.','11065':'Each group needs 3 digits.','1010650':'Sixty-five is 065 in the ones.'},then:three('1','010','065',['1,010,065']),after:'1,010,065: 010 thousands and 065.',hint:'Ten thousand fills its group as 010.'},
  {k:'many',say:'Tap every number with 25 in the thousands group.',cards:['4,025,007','4,250,007','25,300','1,000,025','7,025,900'],ok:[0,2,4],wrong:{1:'Its thousands group is 250.',3:'Its thousands group is 000. The 25 is in the ones.'},after:'025 and 25 both mean twenty-five thousand.',hint:'Look just before the last comma.'},
  {k:'choose',say:'Which is the biggest?',pic:work(['3,099,999','3,100,000','999,999'],12),options:[{t:'3,100,000',ok:true},{t:'3,099,999',why:'Compare the thousands groups: 099 against 100.'},{t:'999,999',why:'It has no millions at all.'}],after:'Compare millions first, then thousands, then ones.',hint:'Which has the most millions, then thousands?'},
  {k:'type',story:'A new town will have seven million and eighty thousand bricks.',say:'Write that number.',pic:three('?','?','?',['seven million','eighty thousand']),answer:'7080000',wrong:{'7800000':'Eighty thousand is 080, not 800.','780000':'Keep both groups three digits wide.','708000':'Millions need the thousands and ones groups behind them.'},then:three('7','080','000',['7,080,000']),after:'7,080,000. The ones group is 000.',hint:'Eighty thousand goes in as 080.'},
 ],
 film:{scenes:[
  {say:'This is a big number. Can you read it without stopping? It is hard!',pic:grouped('8406025',1,false).map(s=>s.id.startsWith('c')?{...s,o:0}:s)},
  {say:'Here is the trick. Cut it into groups of three, from the right.',pic:grouped('8406025',9,false),then:grouped('8406025',3,false)},
  {say:'Each group gets a name: ones, then thousand, then million.',pic:grouped('8406025',3,false),then:grouped('8406025')},
  {say:'Read one group at a time. What is in the thousands group?',pic:grouped('8406025'),ask:{options:['Four hundred and six','Forty six'],ok:0,no:{1:'The zero is in the middle of the group. Read all three digits.'}}},
  {say:'Eight million, four hundred and six thousand, and twenty five.',pic:grouped('8406025'),then:three('8','406','025',['8,406,025'])},
  {say:'Now write two million and nine thousand. What goes in the thousands group?',pic:three('2','?','000',['two million','nine thousand']),ask:{options:['0 0 9','9','9 0 0'],ok:0,no:{1:'One digit is not enough. Every group has three.',2:'That would say nine hundred thousand.'}}},
  {say:'Zero zero nine. Fill every empty place with a zero.',pic:three('2','?','000',['two million','nine thousand']),then:three('2','009','000',['2,009,000'])},
  {say:'Remember: groups of three, read each group, say its name.',pic:grouped('8406025'),then:grouped('2009000')},
 ]},
};
export default lesson;
