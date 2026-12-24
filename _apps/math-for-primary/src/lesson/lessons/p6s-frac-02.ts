import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {frame,maths} from './shared-fractionsb';

/**
 * How many fit? The idea: a ÷ b/c asks how many pieces of size b/c fit into a, so lay them along the bar
 * and count. Smaller than 1 whole means MORE than a of them. What children get wrong: they expect a
 * smaller answer (4 ÷ 1/3 = 4/3), taking a third of 4 instead of counting thirds in 4.
 */
/**
 * A bar of `wholes` metres, each cut into `den`. The first `have` of those small parts are what there is (yellow).
 * `v` pieces, each `num` parts long, are laid on it and numbered.
 */
export const fit=(wholes:number,den:number,have:number,num:number,v:number,words:string,unit='1 m'):Picture=>{const x=8,u=144/(wholes*den),out:Picture=[];
 for(let k=0;k<wholes*den;k++)out.push(box(`b${k}`,x+u*(k+.5),24,u,20,k<have?'yellow':'white',undefined,{flat:true,line:true,r:.4}));
 for(let i=0;i<v;i++)out.push(box(`q${i}`,x+u*num*(i+.5),50,u*num-.8,20,(i+1)*num>have?'red':i%2?'sky':'orange',String(i+1),{flat:true,line:true,r:1,size:Math.min(9,Math.max(6,u*num*.7))}));
 for(let w=0;w<wholes;w++){out.push(...frame(`f${w}_`,x+u*den*w,14,u*den,20,'ink',1));if(wholes>1)out.push(text(`m${w}`,x+u*den*(w+.5),9,unit,7));}
 if(wholes===1)out.push(text('m0',80,9,unit,7));
 out.push(...maths('e',80,75,words,11));return out;};
/** The 3/4 m piece itself, with only the 2 quarters that there is ribbon for. */
const part23:Picture=[...fit(1,4,2,1,0,'1/2 ÷ 3/4 = 2/3'),...[0,1,2].map(i=>box(`q0_${i}`,8+36*(i+.5),50,36,20,i<2?'orange':'white','1/4',{flat:true,line:true,r:1,size:8}))];
/** In 1 m: two whole 2/5 pieces, then only half of a third one. */
const halves=(words:string):Picture=>[...fit(2,5,10,2,2,words),...[0,1].map(i=>box(`q2_${i}`,8+14.4*(4.5+i),50,14.4,20,i?'white':'orange','1/2',{flat:true,line:true,r:1,size:8}))];
const lesson:FlowLesson={
 can:'say how many of one fraction fit into an amount, and divide by a fraction',
 beats:[
  {k:'slide',say:'2 m of ribbon. How many 1/4 m pieces fit?',min:0,max:10,start:1,goal:8,pic:v=>fit(3,4,8,1,v,`${v} × 1/4 m`),off:v=>v<8?'There is still yellow ribbon left.':'The red pieces go past the end of the ribbon.',then:fit(3,4,8,1,8,'2 ÷ 1/4 = 8'),after:'8 quarter metres fit into 2 m. So 2 ÷ 1/4 = 8.',hint:'4 pieces fit in each metre.'},
  {k:'type',say:'What is 3 ÷ 1/4?',pic:fit(3,4,12,1,0,'3 ÷ 1/4 = ?'),answer:'12',wrong:{'3/4':'That is 1/4 of 3. We ask how many quarters fit into 3.','4':'4 fit into 1 whole only. There are 3 wholes.','7':'Count them in groups: each whole holds 4.'},then:fit(3,4,12,1,12,'3 ÷ 1/4 = 3 × 4 = 12'),after:'Each metre holds 4, and there are 3 metres: 12.',hint:'How many fit in 1 m?'},
  {k:'choose',story:'Jun works out 4 ÷ 1/3 and gets 4/3.',say:'What would you tell him?',pic:fit(4,3,12,1,0,'4 ÷ 1/3 = 4/3 ?'),options:[{t:'12 thirds fit into 4',ok:true},{t:'He is right',why:'4/3 is a bit more than 1. Can only about one third fit in 4 m?'},{t:'It should be 3/4',why:'Dividing by less than one gives more pieces, not less.'},{t:'It should be 7',why:'Count thirds in each metre, then in all 4.'}],then:fit(4,3,12,1,12,'4 ÷ 1/3 = 12'),after:'He found a third of 4. Dividing counts how many thirds fit: 12.',hint:'How many thirds are in one whole?'},
  {k:'slide',say:'How many 1/8 m pieces fit into 3/4 m?',min:0,max:8,start:0,goal:6,pic:v=>fit(1,8,6,1,v,`${v} × 1/8 m`),off:v=>v<6?'There is still yellow ribbon left.':'The red pieces go past the yellow part.',then:fit(1,8,6,1,6,'3/4 ÷ 1/8 = 6'),after:'3/4 m is 6 eighths, so 6 pieces fit.',hint:'3/4 is the same as 6/8.'},
  {k:'slide',say:'Now pieces of 2/3 m. How many fit into 2 m?',min:0,max:4,start:0,goal:3,pic:v=>fit(3,3,6,2,v,`${v} × 2/3 m`),off:v=>v<3?'There is still yellow ribbon left.':'The last piece sticks out.',then:fit(3,3,6,2,3,'2 ÷ 2/3 = 3'),after:'2 m is 6 thirds. Each piece takes 2 of them: 3 pieces.',hint:'2 m is how many thirds?'},
  {k:'choose',say:'Which is 3 ÷ 3/4?',pic:fit(3,4,12,3,0,'3 ÷ 3/4 = ?'),options:[{t:'4',ok:true},{t:'9/4',why:'That is 3 × 3/4. We count how many 3/4 m fit into 3 m.'},{t:'1/4',why:'3/4 m is shorter than 3 m, so more than one fits.'},{t:'12',why:'12 is the number of quarters. Each piece uses 3 of them.'}],then:fit(3,4,12,3,4,'3 ÷ 3/4 = 4'),after:'12 quarters in groups of 3 make 4.',hint:'3 m is how many quarters?'},
  {k:'choose',say:'1/2 m ribbon, 3/4 m pieces. How many pieces can you make?',pic:fit(1,4,2,3,1,'1/2 ÷ 3/4 = ?'),options:[{t:'2/3 of a piece',ok:true},{t:'1 1/2 pieces',why:'The piece is longer than the ribbon, so not even one whole fits.'},{t:'3/8 of a piece',why:'That is half of 3/4. We ask how much of the piece the ribbon makes.'},{t:'None at all',why:'Part of a piece still fits. How many of its 3 quarters are covered?'}],then:part23,after:'The ribbon covers 2 of the 3 quarters in a piece, so 2/3 of a piece.',hint:'The red piece has 3 quarters. How many does the ribbon have?'},
  {k:'type',say:'What is 5/6 ÷ 1/12?',pic:fit(1,12,10,1,0,'5/6 ÷ 1/12 = ?'),answer:'10',wrong:{'5/72':'That is 1/12 of 5/6. Count how many twelfths fit.','5':'5 sixths are how many twelfths? Each sixth is 2 of them.','2':'Change 5/6 into twelfths first.'},then:fit(1,12,10,1,10,'5/6 ÷ 1/12 = 10'),after:'5/6 is 10/12, so 10 twelfths fit.',hint:'Change 5/6 into twelfths.'},
  {k:'many',say:'Tap every one whose answer is bigger than 6.',cards:['6 ÷ 1/2','6 ÷ 2','6 × 1/2','6 ÷ 1/6','6 ÷ 3/4'],ok:[0,3,4],wrong:{1:'Sharing 6 by 2 gives 3.',2:'Half of 6 is 3.'},after:'Dividing by less than 1 gives more than you started with.',hint:'Is the piece smaller than 1 whole?'},
  {k:'type',story:'A stall has 3 litres of bandung. Each cup holds 3/8 litre.',say:'How many cups can be filled?',pic:fit(3,8,24,3,0,'3 ÷ 3/8 = ?','1 litre'),answer:'8',wrong:{'9/8':'That is 3 × 3/8. We count how many 3/8 litres fit.','24':'24 is the number of eighths. Each cup holds 3 of them.','1':'Each litre fills more than one cup.'},then:fit(3,8,24,3,8,'3 ÷ 3/8 = 24 ÷ 3 = 8','1 litre'),after:'3 litres is 24 eighths, and 24 ÷ 3 = 8 cups.',hint:'How many eighths are in 3 litres?'},
 ],
 film:{scenes:[
  {say:'Ravi has two metres of string. He cuts pieces two fifths of a metre long.',pic:fit(2,5,10,2,0,'2 ÷ 2/5'),then:fit(2,5,10,2,1,'2 ÷ 2/5')},
  {say:'Will he get fewer than two pieces, or more?',pic:fit(2,5,10,2,1,'2 ÷ 2/5'),ask:{options:['More than two','Fewer than two'],ok:0,no:{1:'One piece is much shorter than a metre. Lots of them will fit.'}}},
  {say:'Lay the pieces along, one after another.',pic:fit(2,5,10,2,1,'2 ÷ 2/5'),then:fit(2,5,10,2,5,'2 ÷ 2/5 = 5')},
  {say:'Five pieces. Dividing asks how many fit.',pic:fit(2,5,10,2,5,'2 ÷ 2/5 = 5')},
  {say:'Look at just one metre. How many pieces fit in it?',pic:fit(2,5,10,2,0,'1 ÷ 2/5 = ?'),then:fit(2,5,10,2,2,'1 ÷ 2/5 = ?'),ask:{options:['Two and a half','Two','Five'],ok:0,no:{1:'Two pieces leave a gap in the first metre. How big is it?',2:'Five fifths are in a metre, but each piece takes two of them.'}}},
  {say:'Two whole pieces, and half of the next one. Five halves!',pic:fit(2,5,10,2,2,'1 ÷ 2/5 = ?'),then:halves('1 ÷ 2/5 = 5/2')},
  {say:'So two metres hold twice as many: two times five halves.',pic:halves('1 ÷ 2/5 = 5/2'),then:fit(2,5,10,2,5,'2 ÷ 2/5 = 2 × 5/2 = 5')},
  {say:'That is why dividing by two fifths is the same as times five halves.',pic:maths('m',80,45,'2 ÷ 2/5 = 2 × 5/2',17),then:maths('m',80,45,'2 ÷ 2/5 = 2 × 5/2 = 5',14)},
 ]},
};
export default lesson;
