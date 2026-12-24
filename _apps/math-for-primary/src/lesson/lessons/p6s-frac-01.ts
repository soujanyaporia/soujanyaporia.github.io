import {box} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {area,frame,maths} from './shared-fractionsb';

/**
 * Share a fraction. The idea: the yellow is what there is; cut it across into equal shares, and one
 * share is counted out of ALL the pieces of the whole tray. So 1/2 ÷ 3 = 1/6.
 * What children get wrong: 3/7 ÷ 2 = 6/7 (multiplying), or naming a share as part of the yellow only.
 */
/** `c` of `cols` columns are there to share, cut into `rows` rows; the top row is one person’s share. */
export const share=(c:number,cols:number,rows:number,...words:string[]):Picture=>[...area('s',8,7,76,76,cols,rows,(i,j)=>i<c?(j===0&&rows>1?'orange':'yellow'):'white'),...frame('f',8,7,76,76),...words.flatMap((w,i)=>maths(`e${i}`,122,45+(i-(words.length-1)/2)*30,w,10))];
/** Whole columns handed out: the first half orange, the second sky. */
const columns=(done:boolean):Picture=>[...area('s',8,7,76,76,5,1,i=>(i>=4?'white':done?(i<2?'orange':'sky'):'yellow') as Paint),...frame('f',8,7,76,76),...maths('e0',122,done?30:45,'4/5 ÷ 2',11),...(done?maths('e1',122,60,'= 2/5',11):[])];
const lesson:FlowLesson={
 can:'share a fraction equally and name one share of the whole',
 beats:[
  {k:'slide',say:'Half a tray of kueh, 3 friends. Slide to share it.',min:1,max:5,start:1,goal:3,pic:v=>share(1,2,v,`1/2 ÷ ${v}`),off:v=>v===1?'One person has it all. Cut it for 3 friends.':`That makes ${v} shares. There are 3 friends.`,after:'Each friend gets one orange piece of the yellow half.',hint:'Cut the half into 3 equal rows.'},
  {k:'type',say:'What fraction of the whole tray does each friend get?',pic:share(1,2,3,'1/2 ÷ 3'),answer:'1/6',wrong:{'1/3':'That is a third of the half. Count the pieces in the whole tray.','3/2':'Sharing cannot give each friend more than there was.','2/3':'The friends share only the half. Count the pieces in the tray.','1/5':'Count the pieces in the whole tray, both halves.'},then:share(1,2,3,'1/2 ÷ 3','= 1/6'),after:'The whole tray has 6 such pieces, so 1/2 ÷ 3 = 1/6.',hint:'Cut the white half the same way in your head.'},
  {k:'slide',say:'Now share 2/3 of a tray between 4 friends.',min:1,max:6,start:1,goal:4,pic:v=>share(2,3,v,`2/3 ÷ ${v}`),off:v=>`That makes ${v} ${v===1?'share':'shares'}. There are 4 friends.`,then:share(2,3,4,'2/3 ÷ 4','= 2/12'),after:'Each gets 2 small pieces out of 12: 2/12, which is 1/6.',hint:'Cut 4 equal rows.'},
  {k:'choose',story:'Ravi works out 3/7 ÷ 2 and writes 6/7.',say:'What went wrong?',pic:maths('q',80,45,'3/7 ÷ 2 = 6/7',19),options:[{t:'Sharing makes less: it is 3/14',ok:true},{t:'It should be 1/7',why:'2 shares of 1/7 make only 2/7. Where is the rest?'},{t:'Ravi is right',why:'Can each of 2 people get more than the 3/7 there was?'},{t:'It should be 3/5',why:'Do not take 2 from 7. Cut each seventh into 2.'}],then:share(3,7,2,'3/7 ÷ 2','= 3/14'),after:'Cut each seventh in 2: there are 14 pieces, and one share has 3.',hint:'Should a share be bigger or smaller than 3/7?'},
  {k:'choose',say:'4/5 of a tray for 2 people. How much each?',pic:columns(false),options:[{t:'2/5',ok:true},{t:'2/10',why:'No cutting is needed. 4 fifths split into 2 piles.'},{t:'8/5',why:'Sharing cannot give more than there was.'}],then:columns(true),after:'4 fifths shared by 2 is 2 fifths each. No new cuts.',hint:'There are 4 yellow columns.'},
  {k:'type',say:'What is 3/4 ÷ 5?',pic:share(3,4,1,'3/4 ÷ 5'),answer:'3/20',wrong:{'15/4':'That is 5 lots of 3/4. Sharing makes it smaller.','3/5':'The pieces must be cut: 3 quarters into 5 shares.','3/9':'Do not add 5 to the bottom. Each quarter is cut into 5.','1/20':'One share has a piece from all 3 quarters.'},then:share(3,4,5,'3/4 ÷ 5','= 3/20'),after:'Cut into 5 rows: 20 pieces, and one share has 3 of them.',hint:'Cut the square into 5 rows. How many small pieces?'},
  {k:'drag',say:'Drag each share to its sharing.',pic:[...[['1/2 ÷ 4',30],['1/4 ÷ 3',80],['2/3 ÷ 2',130]].flatMap(([t,x],i)=>[...maths(`l${i}`,x as number,13,t as string,10),box(`z${i}`,x as number,39,40,28,'pale','',{flat:true,line:true})]),box('a',30,76,28,19,'yellow','1/3',{size:9}),box('b',80,76,28,19,'yellow','1/8',{size:9}),box('c',130,76,28,19,'yellow','1/12',{size:9})],move:['a','b','c'],into:{z0:['b'],z1:['c'],z2:['a']},wrong:'Picture the tray cut across into that many shares.',after:'1/8, 1/12 and 1/3.',hint:'2 thirds shared by 2 needs no new cuts.'},
  {k:'many',say:'Tap every one that equals 1/8.',cards:['1/2 ÷ 4','1/4 ÷ 2','1/2 ÷ 6','3/8 ÷ 3','1/4 ÷ 4'],ok:[0,1,3],wrong:{2:'Half cut into 6 makes twelfths.',4:'A quarter cut into 4 makes sixteenths.'},after:'Different sharings can give the same size of piece.',hint:'Work out each one.'},
  {k:'type',story:'Aisha pours 5/6 litre of syrup equally into 4 bottles.',say:'What fraction of a litre is in each bottle?',pic:share(5,6,1,'5/6 ÷ 4'),answer:'5/24',wrong:{'20/6':'That is 4 lots. Sharing gives each bottle less.','5/10':'Do not add 4 to the 6. Cut each sixth into 4.','1/24':'Each bottle gets a piece from all 5 sixths.'},then:share(5,6,4,'5/6 ÷ 4','= 5/24'),after:'Cut into 4 rows: 24 pieces, and one bottle has 5.',hint:'Cut each sixth into 4.'},
 ],
 film:{scenes:[
  {say:'Only one third of the cake tray is left. Four friends want to share it.',pic:share(1,3,1,'1/3')},
  {say:'Will each friend get more than one third, or less?',pic:share(1,3,1,'1/3 ÷ 4'),ask:{options:['Less','More'],ok:0,no:{1:'One third is all there is, and four people share it.'}}},
  {say:'Cut the third across into four equal pieces.',pic:share(1,3,1,'1/3 ÷ 4'),then:share(1,3,4,'1/3 ÷ 4')},
  {say:'The whole tray would hold twelve of those pieces. Each friend gets one twelfth.',pic:share(1,3,4,'1/3 ÷ 4'),then:share(1,3,4,'1/3 ÷ 4','= 1/12')},
  {say:'Now three fifths of a tray, shared by two.',pic:share(3,5,1,'3/5'),then:share(3,5,1,'3/5 ÷ 2')},
  {say:'What does each one get?',pic:share(3,5,1,'3/5 ÷ 2'),ask:{options:['Three tenths','Six fifths','One fifth'],ok:0,no:{1:'That is twice as much as before. Sharing gives each person less.',2:'Two people with one fifth each leaves one fifth over.'}}},
  {say:'Cut across into two. Three pieces out of ten: three tenths.',pic:share(3,5,1,'3/5 ÷ 2'),then:share(3,5,2,'3/5 ÷ 2','= 3/10')},
  {say:'Remember: sharing cuts every piece smaller.',pic:maths('m',80,45,'3/5 ÷ 2 = 3/10',17),then:maths('m',80,45,'3/5 ÷ 2 = 3/10',17,{4:'orange'})},
 ]},
};
export default lesson;
