import type {FlowLesson} from '../types';
import base,{fit} from './p6s-frac-02';

/**
 * How many fit? (foundation). The idea: dividing by a fraction is counting how many pieces of that size
 * fit, so lay them along the bar. What children get wrong: 3 ÷ 1/4 = 3/4.
 */
const lesson:FlowLesson={
 ...base,
 can:'count how many fraction pieces fit, and write it as a division',
 beats:[
  {k:'slide',say:'1 m of tape. How many 1/4 m pieces fit?',min:0,max:6,start:1,goal:4,pic:v=>fit(2,4,4,1,v,`${v} × 1/4 m`),off:v=>v<4?'There is still yellow tape left.':'The red pieces go past the end of the tape.',then:fit(2,4,4,1,4,'1 ÷ 1/4 = 4'),after:'4 quarters fit into 1 m, so 1 ÷ 1/4 = 4.',hint:'Cover the yellow tape exactly.'},
  {k:'slide',say:'Now 2 m of tape. How many 1/3 m pieces?',min:0,max:8,start:1,goal:6,pic:v=>fit(3,3,6,1,v,`${v} × 1/3 m`),off:v=>v<6?'Some tape is still uncovered.':'You have gone past the tape.',then:fit(3,3,6,1,6,'2 ÷ 1/3 = 6'),after:'3 fit in each metre, so 6 fit in 2 m.',hint:'How many thirds are in 1 m?'},
  {k:'type',say:'What is 4 ÷ 1/2?',pic:fit(4,2,8,1,0,'4 ÷ 1/2 = ?'),answer:'8',wrong:{'2':'That is half of 4. Count how many halves fit into 4.','1/8':'Halves are small pieces: more than one of them fits in 4.','4':'4 would mean each piece is 1 m long. A half is shorter.'},then:fit(4,2,8,1,8,'4 ÷ 1/2 = 8'),after:'2 halves in each metre, 4 metres: 8 halves.',hint:'How many halves are in 1 m?'},
  {k:'choose',story:'Jun works out 3 ÷ 1/4 and writes 3/4.',say:'What would you tell him?',pic:fit(3,4,12,1,0,'3 ÷ 1/4 = 3/4 ?'),options:[{t:'12 quarters fit into 3',ok:true},{t:'He is right',why:'3/4 is less than one piece. But one metre alone holds 4 quarters.'},{t:'It should be 1/12',why:'Count the quarter pieces in all 3 metres.'},{t:'It should be 7',why:'Count the pieces in each metre: 4 and 4 and 4.'}],then:fit(3,4,12,1,12,'3 ÷ 1/4 = 12'),after:'He found a quarter of 3. Dividing counts the quarters: 12.',hint:'How many quarters are in one whole?'},
  {k:'slide',say:'How many 1/6 m pieces fit into 1/2 m?',min:0,max:6,start:0,goal:3,pic:v=>fit(1,6,3,1,v,`${v} × 1/6 m`),off:v=>v<3?'There is still yellow tape left.':'The red pieces go past the half.',then:fit(1,6,3,1,3,'1/2 ÷ 1/6 = 3'),after:'1/2 is 3 sixths, so 3 pieces fit.',hint:'How many sixths make a half?'},
  {k:'type',say:'What is 3/4 ÷ 1/8?',pic:fit(1,8,6,1,0,'3/4 ÷ 1/8 = ?'),answer:'6',wrong:{'3/32':'That is 1/8 of 3/4. Count how many eighths fit.','3':'3 quarters are how many eighths? Each quarter is 2 of them.','1/6':'The small pieces fit several times. Count them.'},then:fit(1,8,6,1,6,'3/4 ÷ 1/8 = 6'),after:'3/4 is 6/8, so 6 eighths fit.',hint:'Change 3/4 into eighths.'},
  {k:'choose',say:'Which is 2 ÷ 2/5?',pic:fit(2,5,10,2,0,'2 ÷ 2/5 = ?'),options:[{t:'5',ok:true},{t:'10',why:'10 is the number of fifths. Each piece uses 2 of them.'},{t:'4/5',why:'That is 2 × 2/5. We ask how many 2/5 fit into 2.'},{t:'1/5',why:'2/5 is shorter than 2, so more than one fits.'}],then:fit(2,5,10,2,5,'2 ÷ 2/5 = 5'),after:'10 fifths in groups of 2 make 5.',hint:'2 m is how many fifths?'},
  {k:'many',say:'Tap every one whose answer is more than 3.',cards:['3 ÷ 1/2','3 ÷ 3','3 × 1/2','3 ÷ 1/4','3 ÷ 3/4'],ok:[0,3,4],wrong:{1:'3 ÷ 3 is 1.',2:'Half of 3 is 1 1/2.'},after:'Dividing by less than 1 gives more than you started with.',hint:'Is the piece smaller than 1 whole?'},
  {k:'type',story:'A jug holds 2 litres of soya bean milk. Each cup holds 1/5 litre.',say:'How many cups can be filled?',pic:fit(2,5,10,1,0,'2 ÷ 1/5 = ?','1 litre'),answer:'10',wrong:{'2/5':'That is 1/5 of 2. Count how many cups fit.','5':'That is for 1 litre. There are 2 litres.','7':'Each litre fills 5 cups, and there are 2 litres.'},then:fit(2,5,10,1,10,'2 ÷ 1/5 = 2 × 5 = 10','1 litre'),after:'Each litre fills 5 cups, so 2 litres fill 10.',hint:'How many cups from 1 litre?'},
 ],
};
export default lesson;
