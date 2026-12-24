import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {poly,seg,tank,type Pt} from './shared-solids';

/**
 * Volume, base and height. The idea: volume = base area × height, whatever the shape of the base; know two and the third follows.
 * What children get wrong: they multiply when they should divide, or use an edge instead of the base area.
 */
/** A solid standing straight on an L shaped or rectangle base, `h` tall. The base is drawn leaning back. */
const L:[number,number][]=[[0,0],[40,0],[40,9],[22,9],[22,22],[0,22]],/** Twice the floor of the narrow block beside it. */
W:[number,number][]=[[0,0],[36,0],[36,22],[0,22]];
function stand(shape:[number,number][],h:number,cx=80,base=78):Picture{
 const at=([x,y]:[number,number],z:number):Pt=>[cx-32+(x+y*.45)*1.3,base-y*.65-z],out:{far:number;s:ReturnType<typeof poly>}[]=[];
 shape.forEach((p,i)=>{const q=shape[(i+1)%shape.length],side=p[0]===q[0];out.push({far:(p[1]+q[1])/2-(p[0]+q[0])/8,s:poly('w'+i,[at(p,0),at(q,0),at(q,h),at(p,h)],side?'blue':'sky',{o:h>0?1:0})});});
 return [...out.sort((a,b)=>b.far-a.far).map(v=>v.s),poly('top',shape.map(p=>at(p,h)),'yellow')];}
const tall=(h:number,area:string,vol:string,hl:string,shape=L):Picture=>[...stand(shape,h,68),...(h?[seg('h1',[113,78],[113,78-h],'red',1.6),text('hl',117,78-h/2+3,hl,9,'red',{at:'start'})]:[]),text('al',68,86,area,9),text('vl',126,18,vol,10,'blue')];
const tri=(v:string,a:string,h:string):Picture=>[box('v',80,20,74,22,'sky',v,{size:10}),box('a',42,62,62,22,'yellow',a,{size:10}),text('x',80,66,'×',14),box('h',118,62,62,22,'pink',h,{size:10})];
const growth=(v:number):Picture=>tall(v*6,'base 20 cm²',`${20*v} cm³`,`${v} cm`);
const spread=(v:number):Picture=>[...tank('t',38,72,v*4,24,20,14,24),text('a',80,85,`base area ${v*5} cm²`,9),text('h',35,62,'6 cm',9,'ink',{at:'end'}),text('v',80,12,`${v*30} cm³`,11,'blue')];

const lesson:FlowLesson={
 can:'find any one of volume, base area and height from the other two',
 beats:[
  {k:'slide',say:'Raise this shape until its volume is 100 cm³.',min:1,max:8,start:1,goal:5,pic:growth,off:v=>`${20*v} cm³. We want 100.`,after:'Each centimetre adds one base of 20. 20 × 5 = 100.',hint:'The base is 20 cm².'},
  {k:'slide',say:'Height stays 6 cm. Widen the base to hold 450 cm³.',min:6,max:21,start:8,goal:15,pic:spread,off:v=>`${30*v} cm³. We want 450.`,after:'450 ÷ 6 = 75 cm² of base.',hint:'Each step of the slide adds 30 cm³.'},
  {k:'drag',say:'Put the right card where the volume goes.',pic:[box('z',80,24,64,26,'pale','',{line:true,flat:true}),text('e',80,54,'= base area × height',9),box('p',30,76,40,18,'sky','volume',{size:9}),box('q',80,76,40,18,'yellow','height',{size:9}),box('r',130,76,40,18,'pink','base',{size:9})],move:['p','q','r'],into:{z:['p']},wrong:'Base area times height tells how much space is filled.',after:'Volume = base area × height.',hint:'Which one is measured in cm³?'},
  {k:'type',say:'Base area 45 cm², height 8 cm. Volume?',pic:tall(48,'45 cm²','? cm³','8 cm'),answer:'360',unit:'cm³',wrong:{'53':'Multiply, do not add.','37':'Multiply the base by the height.'},then:tall(48,'45 cm²','360 cm³','8 cm'),after:'45 × 8 = 360 cm³.',hint:'8 layers of 45.'},
  {k:'type',say:'Volume 280 cm³, base area 35 cm². Height?',pic:tall(48,'35 cm²','280 cm³','?'),answer:'8',unit:'cm',wrong:{'9800':'Multiplying makes it huge. Divide.','245':'Do not take away. How many 35s are in 280?'},then:tall(48,'35 cm²','280 cm³','8 cm'),after:'280 ÷ 35 = 8 cm.',hint:'How many bases stack to 280?'},
  {k:'type',say:'Volume 432 cm³, height 9 cm. Base area?',pic:tall(54,'? cm²','432 cm³','9 cm'),answer:'48',unit:'cm²',wrong:{'3888':'Divide the volume by the height.','423':'Do not take away. Share 432 into 9 layers.'},then:tall(54,'48 cm²','432 cm³','9 cm'),after:'432 ÷ 9 = 48 cm².',hint:'Share the volume into 9 layers.'},
  {k:'choose',story:'A box has volume 600 cm³ and base 12 cm by 10 cm.',say:'Ravi writes 600 ÷ 12 = 50 cm. Why is that wrong?',pic:tank('t',40,76,60,26,30,22,26),options:[{t:'He must divide by the base area',ok:true},{t:'He must multiply by 12',why:'7200 cm tall? Far too big.'},{t:'It is right',why:'Check: 12 × 10 × 50 is 6000, not 600.'}],after:'Base area 120. 600 ÷ 120 = 5 cm.',hint:'The base has two edges.'},
  {k:'choose',say:'Same volume, base area doubled. What happens to height?',pic:[...stand([[0,0],[18,0],[18,22],[0,22]],44,50),...stand(W,0,116).map(s=>({...s,id:'z'+s.id})),text('q',116,48,'height?',10,'red')],then:[...stand([[0,0],[18,0],[18,22],[0,22]],44,50),...stand(W,22,116).map(s=>({...s,id:'z'+s.id}))],options:[{t:'It halves',ok:true},{t:'It doubles',why:'A bigger base holds more per centimetre, so you need less height.'},{t:'It stays the same',why:'Then the volume would double too.'}],after:'Base × 2 means height ÷ 2.',hint:'Each centimetre now holds twice as much.'},
  {k:'many',say:'Tap every solid with volume 240 cm³.',cards:['base 30, height 8','base 40, height 6','base 24, height 100','base 48, height 5','base 60, height 3'],ok:[0,1,3],wrong:{2:'24 × 100 is 2400.',4:'60 × 3 is 180.'},after:'Many bases and heights give the same volume.',hint:'Multiply base by height.'},
  {k:'type',story:'A tank with base area 800 cm² holds 12 litres of water.',say:'How high is the water?',pic:tank('t',40,76,60,48,30,22,22),answer:'15',unit:'cm',wrong:{'1.5':'12 ℓ is 12 000 cm³.','0.015':'Change litres to cm³ first.'},after:'12 000 ÷ 800 = 15 cm.',hint:'1 litre is 1000 cm³.'},
  {k:'type',story:'A solid has volume 1.5 ℓ and height 25 cm.',say:'What is its base area?',pic:tall(52,'? cm²','1.5 ℓ','25 cm'),answer:'60',unit:'cm²',wrong:{'0.06':'Change 1.5 ℓ to 1500 cm³ first.','600':'1500 ÷ 25 is smaller than that.'},after:'1500 ÷ 25 = 60 cm².',hint:'1.5 ℓ = 1500 cm³.'},
 ],
 film:{scenes:[
  {say:'This block has an odd shaped floor. Length times breadth will not work.',pic:tall(30,'base 20 cm²','','5 cm')},
  {say:'But suppose someone tells us the floor area: twenty square centimetres.',pic:tall(0,'base 20 cm²','',''),then:tall(6,'base 20 cm²','20 cm³','1 cm')},
  {say:'One centimetre of height holds twenty cubic centimetres.',pic:tall(6,'base 20 cm²','20 cm³','1 cm')},
  {say:'Raise it to five centimetres. What is the volume?',pic:tall(6,'base 20 cm²','20 cm³','1 cm'),then:tall(30,'base 20 cm²','? cm³','5 cm'),ask:{options:['100 cubic cm','25 cubic cm'],ok:0,no:{1:'That adds. There are five layers of twenty.'}}},
  {say:'Five layers of twenty: one hundred. Base area times height.',pic:tall(30,'base 20 cm²','? cm³','5 cm'),then:tall(30,'base 20 cm²','100 cm³','5 cm')},
  {say:'Now turn it round. The volume is one hundred and forty. How high?',pic:tall(30,'base 20 cm²','100 cm³','5 cm'),then:tall(42,'base 20 cm²','140 cm³','?'),ask:{options:['7 cm','120 cm'],ok:0,no:{1:'That takes twenty away once. How many layers of twenty?'}}},
  {say:'Seven, because one hundred and forty divided by twenty is seven.',pic:tall(42,'base 20 cm²','140 cm³','?'),then:tall(42,'base 20 cm²','140 cm³','7 cm')},
  {say:'So multiply to find volume.',pic:tri('volume','base area','height'),then:tri('?','20','7')},
  {say:'And divide to find the base or the height.',pic:tri('140','?','7'),then:tri('140','20','7')},
  {say:'Remember: volume is base area times height. Know two, find the third.',pic:tri('140','20','7'),then:tri('volume','base area','height')},
 ]},
};
export default lesson;
