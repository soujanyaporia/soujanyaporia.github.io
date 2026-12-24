import {box,pic,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {square} from './shared-decimals';

/**
 * Smaller than one. The idea: cut one square into ten strips (tenths), then cut each strip into ten (hundredths).
 * What children get wrong: 0.35 looks bigger than 0.4, because 35 is more than 4.
 */
const big=(n:number,cut:1|10|100,label='',more:Picture=[]):Picture=>[...square('s',16,5,80,n,cut),...(label?[text('lab',128,52,label,20,'blue')]:[]),...more];
const cuts=(v:number):Picture=>{const s:Picture=[box('sbg',56,45,80,80,'white',undefined,{flat:true,line:true,r:.6})];for(let k=1;k<v;k++)s.push({id:`sv${k}`,k:'line',x:16+80*k/v,y:5,x2:16+80*k/v,y2:85,fill:'ink',w:.8});return [...s,text('lab',128,44,String(v),24,'blue'),text('lab2',128,58,v===1?'whole':'equal strips',8)];};
const pair=(a:number,b:number):Picture=>[...square('a',18,6,56,a,100),...square('b',86,6,56,b,100,'orange'),text('ta',46,78,'0.35',13,'blue'),text('tb',114,78,'0.4',13,'orange')];
const boxes=(p:Picture=[]):Picture=>[...square('a',8,6,46,70,100),...square('b',106,6,46,7,100),box('za',31,72,42,22,'pale','',{flat:true,line:true}),box('zb',129,72,42,22,'pale','',{flat:true,line:true}),...p];
const cards=[box('p',80,22,30,18,'yellow','0.07',{size:10}),box('q',80,54,30,18,'yellow','0.7',{size:10})];
const lesson:FlowLesson={
 can:'write tenths and hundredths as decimals, and tell which decimal is bigger',
 beats:[
  {k:'slide',say:'This square is 1 whole. Slide to cut 10 equal strips.',min:1,max:10,start:1,goal:10,pic:cuts,off:v=>v===1?'It is still one whole. Slide to cut it.':`That is ${v} strips. We want 10.`,then:big(10,10,'0.1'),after:'1 whole cut into 10. Each strip is one tenth, written 0.1.',hint:'Slide all the way to 10.'},
  {k:'slide',say:'Now colour 3 tenths.',min:0,max:10,start:0,goal:3,pic:v=>big(v*10,10,'',[text('lab',128,44,String(v),24,'blue'),text('lab2',128,58,v===1?'tenth':'tenths',9)]),off:v=>`That is ${v} of the strips. We want 3.`,then:big(30,10,'0.3'),after:'3 tenths is 0.3. The point comes after the ones.',hint:'Each strip is one tenth.'},
  {k:'slide',say:'Each strip is now cut in 10. Colour 35 tiny squares.',min:0,max:60,start:20,goal:35,pic:v=>big(v,100,'',[text('lab',128,44,String(v),24,'blue'),text('lab2',128,58,'tiny squares',8)]),off:v=>v<35?`That is ${v}. Colour some more.`:`That is ${v}. Colour a few less.`,then:big(35,100,'0.35'),after:'35 hundredths: 3 whole strips and 5 tiny squares. We write 0.35.',hint:'30 is 3 strips. Then 5 more.'},
  {k:'choose',say:'In 0.35, what does the 5 stand for?',pic:big(35,100,'0.35'),options:[{t:'5 hundredths',ok:true},{t:'5 tenths',why:'5 tenths would be 5 whole strips. Where is the 5 in 0.35?'},{t:'5 ones',why:'5 ones would be 5 whole squares!'}],then:[...square('s',16,5,80,35,100,i=>i<30?'sky':'orange'),text('lab',128,30,'0.3',14,'blue'),text('lab2',128,52,'0.05',14,'orange'),text('lab3',128,72,'= 0.35',10)],after:'The 5 is in the second place, so it is 5 hundredths.',hint:'3 strips, then 5 tiny squares.'},
  {k:'choose',story:'Ben says, “0.35 is bigger than 0.4, because 35 is bigger than 4.”',say:'What would you tell Ben?',pic:[pic('g','boy',30,45,40),text('ta',80,52,'0.35',18,'blue'),text('tb',130,52,'0.4',18,'orange')],options:[{t:'0.4 is bigger',ok:true},{t:'Ben is right',why:'Picture both squares. 0.4 is 4 whole strips. How many whole strips has 0.35?'},{t:'They are equal',why:'4 tenths is 40 hundredths. 0.35 is only 35 hundredths.'}],then:pair(35,40),after:'4 strips beat 3 strips and a bit. So 0.4 is bigger than 0.35.',hint:'Count the whole strips in each number.'},
  {k:'drag',say:'Drag each number under its picture.',pic:boxes(cards),move:['p','q'],into:{za:['q'],zb:['p']},wrong:'Look at the shapes: 7 whole strips, or 7 tiny squares?',then:boxes([box('p',129,72,30,18,'yellow','0.07',{size:10}),box('q',31,72,30,18,'yellow','0.7',{size:10})]),after:'0.7 is 7 tenths. 0.07 is only 7 hundredths.',hint:'A strip is a tenth. A tiny square is a hundredth.'},
  {k:'type',say:'Write the coloured part as a decimal.',pic:big(60,10,'?'),answer:'0.6',wrong:{'6':'6 would be 6 whole squares. This is less than 1.','0.06':'That is 6 tiny squares. These are whole strips.'},then:big(60,10,'0.6'),after:'6 strips are 6 tenths, so 0.6.',hint:'Each strip is one tenth.'},
  {k:'type',say:'And this one?',pic:big(4,100,'?'),answer:'0.04',wrong:{'0.4':'0.4 is 4 whole strips. Are these strips?','4':'4 would be 4 whole squares. This is much less.'},then:big(4,100,'0.04'),after:'No tenths, 4 hundredths. The 0 holds the tenths place.',hint:'There is not even one full strip.'},
  {k:'type',say:'7 tenths and 3 hundredths. Key in the decimal.',pic:[...square('s',42,7,76,0,100)],answer:'0.73',wrong:{'0.37':'The tenths come first, right after the point.','7.3':'7.3 is more than 7 wholes. Start with 0.','0.703':'The 3 goes straight after the 7, in the hundredths place.'},then:square('s',42,7,76,73,100,i=>i<70?'blue':'orange'),after:'7 tenths then 3 hundredths: 0.73.',hint:'Ones, point, tenths, hundredths.'},
  {k:'tap',say:'Tap the digit in the tenths place.',pic:[box('a',44,45,26,40,'white','2',{size:24,line:true}),box('p',68,62,10,6,'none','.',{size:24,flat:true}),box('b',92,45,26,40,'white','4',{size:24,line:true}),box('c',122,45,26,40,'white','7',{size:24,line:true})],hit:['a','b','c'],ok:['b'],wrong:{a:'2 stands before the point, so it counts whole ones.',c:'That is the second place after the point: hundredths.'},after:'Tenths is the first place after the point.',hint:'Look just after the point.'},
  {k:'many',say:'Tap every number that is the same as 0.5.',cards:['5/10','50/100','5/100','0.50','0.05'],ok:[0,1,3],wrong:{2:'5 hundredths is 5 tiny squares. 0.5 is 5 strips.',4:'0.05 has no tenths at all.'},pic:square('s',52,17,56,50,100),after:'5 tenths, 50 hundredths and 0.50 all colour half the square.',hint:'How many tiny squares does 0.5 colour?'},
  {k:'type',story:'A path at East Coast Park is 1 km long, marked in 10 equal parts.',say:'Siti walks 8 parts. How many km is that?',pic:[...strip('s',14,45,132,20,10,8,'teal'),pic('g','girl',120,22,20),text('a',14,70,'0',9),text('b',146,70,'1 km',9)],answer:'0.8',unit:'km',wrong:{'8':'8 km is far longer than the whole 1 km path.','0.08':'Each part is one tenth of a km, not one hundredth.'},after:'8 tenths of a kilometre is 0.8 km.',hint:'Each part is 0.1 km.'},
 ],
 film:{scenes:[
  {say:'Here is one whole square. But what about amounts that are smaller than one?',pic:square('s',48,13,64,100,1),then:square('s',48,13,64,0,1)},
  {say:'Cut it into ten equal strips. Each strip is one tenth.',pic:square('s',48,13,64,0,1),then:square('s',48,13,64,10,10)},
  {say:'We write one tenth like this: zero point one. No whole ones, one tenth.',pic:square('s',48,13,64,10,10),then:[...square('s',18,13,64,10,10),text('n',122,54,'0.1',28,'blue')]},
  {say:'Now here are three strips. How would you write that?',pic:[...square('s',18,13,64,30,10),text('n',122,54,'?',28,'blue')],ask:{options:['0.3','3','0.03'],ok:0,no:{1:'Three would be three whole squares. This is less than one.',2:'These are big strips. Which place did we use for strips?'}}},
  {say:'Zero point three. Three tenths.',pic:[...square('s',18,13,64,30,10),text('n',122,54,'?',28,'blue')],then:[...square('s',18,13,64,30,10),text('n',122,54,'0.3',28,'blue')]},
  {say:'Cut every strip into ten. How many tiny squares are there now?',pic:square('s',48,13,64,30,10),ask:{options:['100','20','10'],ok:0,no:{1:'There are ten strips, and each one is cut into ten.',2:'That was the number of strips. Each strip is now cut again.'}}},
  {say:'One hundred! So each tiny square is one hundredth.',pic:square('s',48,13,64,30,10),then:[...square('s',48,13,64,1,100)]},
  {say:'Three strips and five tiny squares. That is zero point three five.',pic:[...square('s',18,13,64,30,100),text('n',122,54,'0.3',24,'blue')],then:[...square('s',18,13,64,35,100),text('n',122,54,'0.35',24,'blue')]},
  {say:'So which is bigger: zero point three five, or zero point four?',pic:[...square('a',18,6,56,0,100),...square('b',86,6,56,0,100),text('ta',46,78,'0.35',13,'blue'),text('tb',114,78,'0.4',13,'orange')],ask:{options:['0.4','0.35','They are equal'],ok:0,no:{1:'Thirty-five sounds big, but they are tiny squares. Think in strips.',2:'One of them fills more of the square. Which?'}}},
  {say:'Zero point four fills four whole strips. It wins, even with fewer digits.',pic:pair(0,0),then:pair(35,40)},
  {say:'Remember: tenths first, then hundredths.',pic:pair(35,40),then:[...square('s',18,13,64,35,100,i=>i<30?'blue':'orange'),text('n',122,38,'0.35',24),text('u',122,58,'3 tenths',9,'blue'),text('u2',122,72,'5 hundredths',9,'orange')]},
 ]},
};
export default lesson;
