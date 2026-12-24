import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-vol-05';
import {litre,scaled,tank} from './shared-solids';

/**
 * Litres and cubes, P6 foundation. The idea: 1 litre is 1000 cm³, and 1 ml is 1 cm³.
 * What children get wrong: they use 100 instead of 1000.
 */
const fill=(v:number):Picture=>[...litre('L',38,80,4.6,v),text('n',135,46,String(100*v),18,'blue'),text('nw',135,58,'ml',9,'blue')];
const jug=(v:number,named=true):Picture=>[...tank('j',44,82,40,70,16,10,v*14),...[1,2,3,4,5].map(n=>text('m'+n,41,85-n*14,n+' ℓ',7,'ink',{at:'end'})),text('n',130,46,`${v} ℓ`,14,'blue'),...(named?[text('nw',130,60,`${v*1000} cm³`,11)]:[])];
const sized=scaled;

const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Fill the cube until it holds 700 ml.',min:0,max:10,start:2,goal:7,pic:fill,off:v=>`${v*100} ml now. We want 700.`,after:'700 ml fills 7 layers: 700 cm³.',hint:'Each layer is 100.'},
  {k:'slide',say:'Now pour until the jug holds 3500 cm³.',min:0,max:5,step:.5,start:1,goal:3.5,pic:jug,off:v=>`${v*1000} cm³. We want 3500.`,after:'3500 cm³ is 3.5 litres.',hint:'1 litre is 1000 cm³.'},
  {k:'choose',story:'Ravi writes 2 ℓ 5 ml = 2500 cm³.',say:'What should it be?',pic:[box('a',44,45,56,30,'sky','2 ℓ 5 ml',{size:11}),text('e',80,50,'=',16),box('b',116,45,56,30,'yellow','? cm³',{size:11})],options:[{t:'2005 cm³',ok:true},{t:'2500 cm³',why:'500 would be half a litre. He has only 5 ml extra.'},{t:'205 cm³',why:'2 litres alone is 2000.'}],after:'2000 + 5 = 2005 cm³.',hint:'5 ml is 5 cm³.'},
  {k:'type',say:'Write 4.25 litres in cm³.',pic:jug(4.25,false),answer:'4250',unit:'cm³',wrong:{'425':'Multiply by 1000, not 100.','4025':'0.25 litres is 250 cm³.'},after:'4.25 × 1000 = 4250 cm³.',hint:'0.25 ℓ is a quarter of 1000.'},
  {k:'type',say:'Write 800 ml in litres.',pic:fill(8),answer:'0.8',unit:'ℓ',wrong:{'8':'8 litres is 8000 ml.','0.08':'0.08 litres is only 80 ml.','80':'800 ml is less than 1 litre.'},after:'800 ÷ 1000 = 0.8 litres.',hint:'It is less than 1 litre.'},
  {k:'many',say:'Tap every amount equal to 2.4 litres.',cards:['2400 ml','240 cm³','2 ℓ 400 ml','2400 cm³','2 ℓ 40 ml'],ok:[0,2,3],wrong:{1:'240 cm³ is less than a quarter of a litre.',4:'2 ℓ 40 ml is 2040 ml.'},after:'2.4 ℓ = 2400 ml = 2400 cm³.',hint:'0.4 ℓ is 400 ml.'},
  {k:'drag',say:'Drag the card that equals 3050 ml.',pic:[box('z',80,30,52,24,'pale','',{line:true,flat:true}),text('t',80,10,'3050 ml',10),box('p',28,70,44,20,'yellow','3 ℓ 5 ml',{size:8}),box('q',80,70,44,20,'sky','3 ℓ 50 ml',{size:8}),box('r',132,70,44,20,'pink','3 ℓ 500 ml',{size:8})],move:['p','q','r'],into:{z:['q']},wrong:'3 litres is 3000 ml. How many millilitres are left over?',after:'3000 + 50 = 3050 ml.',hint:'Take away 3000 first.'},
  {k:'type',say:'This box is full of water. How many litres?',pic:sized('25 cm','20 cm','10 cm'),answer:'5',unit:'ℓ',wrong:{'5000':'That is in cm³. Change it to litres.','50':'1000 cm³ make 1 litre.','55':'Multiply the edges.'},after:'25 × 20 × 10 = 5000 cm³ = 5 ℓ.',hint:'Find cm³ first.'},
  {k:'choose',say:'A 20 cm cube is full. How much does it hold?',pic:sized('20 cm','20 cm','20 cm'),options:[{t:'8 litres',ok:true},{t:'2 litres',why:'Twice the edge in three directions. Work out 20 × 20 × 20.'},{t:'80 litres',why:'8000 cm³ is how many thousands?'}],after:'20 × 20 × 20 = 8000 cm³ = 8 ℓ.',hint:'Multiply 20 three times.'},
  {k:'type',story:'A drink stall has 6 ℓ of sugarcane juice.',say:'How many 300 ml cups can it fill?',pic:[...[0,1,2,3,4,5].map(i=>pic('j'+i,'bottle',20+i*16,44,30)),text('l',60,74,'6 ℓ',12),pic('c','cup',132,46,30),text('t',132,74,'300 ml',11)],answer:'20',wrong:{'2':'6 ℓ is 6000 ml, not 600.','18':'Divide 6000 by 300.'},after:'6000 ÷ 300 = 20 cups.',hint:'Change litres to ml first.'},
  {k:'type',say:'1.2 ℓ of water sits on a floor of 100 cm². Depth?',pic:tank('t',40,76,62,56,24,15,26),answer:'12',unit:'cm',wrong:{'120':'1.2 litres is 1200 cm³. Divide by 100.','1.2':'Change litres to cm³ first.'},after:'1200 ÷ 100 = 12 cm.',hint:'Volume ÷ floor area gives depth.'},
 ],
};
export default lesson;
