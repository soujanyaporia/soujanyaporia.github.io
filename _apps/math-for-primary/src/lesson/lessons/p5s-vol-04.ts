import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {seg,tank} from './shared-solids';

/**
 * Water in a tank. The idea: the water is itself a cuboid: the tank's base and the water's own height.
 * What children get wrong: they multiply by the height of the tank.
 */
/** A tank h cm tall (s board units each) holding water wh cm deep, with a height mark on the left. */
const view=(h:number,wh:number,o:{l?:string;d?:string;s?:number;w?:number;water?:string;whole?:string}={}):Picture=>{const s=o.s??6,w=o.l?Math.min(96,parseFloat(o.l)*s):o.w??56,dx=o.d?Math.min(44,parseFloat(o.d)*s*.55):24,dy=dx*.65,H=h*s,x=80-(w+dx)/2+2+(o.water?8:0)-(o.whole?9:0),y=45+(H+dy)/2-4,top=y-wh*s;
 return [...tank('t',x,y,w,H,dx,dy,wh*s),
  ...(o.water&&wh?[seg('m1',[x-4,y],[x-4,top],'blue',1.4),seg('m2',[x-6,top],[x-2,top],'blue',1.4),seg('m3',[x-6,y],[x-2,y],'blue',1.4),text('wl',x-7,(y+top)/2+3,o.water,8,'blue',{at:'end'})]:[]),
  ...(o.whole?[seg('h1',[x+w+dx+4,y-dy],[x+w+dx+4,y-dy-H],'grey',1),text('hl',x+w+dx+7,y-dy-H/2+3,o.whole,8,'ink',{at:'start'})]:[]),
  ...(o.l?[text('ll',x+w/2,y+9,o.l,8)]:[]),
  ...(o.d?[text('dl',x+w+dx/2+4,y-dy/2+6,o.d,8,'ink',{at:'start'})]:[])];};
/** The pouring picture, with the amount of water on the left. */
const pour=(v:number,h:number,area:number,l:string,d:string):Picture=>[...view(h,v,{l,d,s:54/h}).map(s=>({...s,x:s.x+14,...('x2' in s?{x2:s.x2+14}:{})}) as typeof s),text('v',22,44,String(area*v),17,'blue'),text('vu',22,55,'cm³',8,'blue'),text('wh',22,70,`${v} cm deep`,7.5)];
const two=(a:number,b:number):Picture=>[...tank('a',16,66,30,54,14,10,a*5.4),...tank('b',84,66,52,40,20,14,b*5.4),text('at',31,62-a*5.4+10,`${a} cm`,8),text('bt',110,62-b*5.4+10,`${b} cm`,8),box('A',38,80,56,14,'white','A: 4 × 4 floor',{size:7,line:true}),box('B',122,80,56,14,'white','B: 10 × 5 floor',{size:7,line:true})];
const lesson:FlowLesson={
 can:'find the volume of water in any rectangular tank',
 beats:[
  {k:'slide',say:'Pour water until there are 120 cm³ in the tank.',min:0,max:10,start:1,goal:4,pic:v=>pour(v,10,30,'6 cm','5 cm'),off:v=>`${30*v} cm³ so far. We want 120.`,after:'Each centimetre of depth holds 30 cm³. 4 cm holds 120.',hint:'Watch how much each centimetre adds.'},
  {k:'slide',say:'This tank is 10 cm tall. Fill it exactly half.',min:0,max:10,start:2,goal:5,pic:v=>pour(v,10,20,'5 cm','4 cm'),off:v=>v<5?'Less than half. Keep pouring.':'Past half. Pour some out.',after:'Half full means 5 cm deep: 5 × 4 × 5 = 100 cm³.',hint:'Half of the tank’s height.'},
  {k:'choose',story:'Farah writes 6 × 4 × 12 = 288 cm³ for the water.',say:'What is the volume of water?',pic:view(12,7,{l:'6 cm',d:'4 cm',water:'7 cm',whole:'12 cm',s:4.6}),options:[{t:'168 cm³',ok:true},{t:'288 cm³',why:'That fills the whole tank. Is the tank full?'},{t:'120 cm³',why:'That is the empty part at the top.'}],after:'Water is 7 cm high, so 6 × 4 × 7 = 168 cm³.',hint:'How high does the water reach?'},
  {k:'type',say:'Find the volume of the water.',pic:view(8,6,{l:'10 cm',d:'5 cm',water:'6 cm',whole:'8 cm'}),answer:'300',unit:'cm³',wrong:{'400':'8 cm is the glass. The water stops lower.','50':'That is the base. How deep is the water?','21':'Multiply, do not add.'},after:'10 × 5 × 6 = 300 cm³.',hint:'Length × breadth × water height.'},
  {k:'tap',say:'Tap the tank that holds more water.',pic:two(9,3),hit:['A','B'],ok:['B'],wrong:'A’s water is tall but thin. Multiply each one out.',after:'A holds 4 × 4 × 9 = 144. B holds 10 × 5 × 3 = 150.',hint:'Taller water does not always mean more water.'},
  {k:'type',say:'How much more water will fill this tank to the top?',pic:view(10,6,{l:'8 cm',d:'5 cm',water:'6 cm',whole:'10 cm',s:5.2}),answer:'160',unit:'cm³',wrong:{'240':'That is the water already in. We want the empty part.','400':'That is the whole tank. Some is filled already.'},then:[...view(10,10,{l:'8 cm',d:'5 cm',water:'10 cm',s:5.2})],after:'The empty part is 4 cm high: 8 × 5 × 4 = 160 cm³.',hint:'How high is the empty part?'},
  {k:'choose',say:'Pour the same water into a wider tank. What happens?',pic:[...tank('a',20,70,24,50,12,8,36),...tank('b',84,70,50,50,16,11,0)],options:[{t:'The water is lower',ok:true},{t:'The water is just as high',why:'The wider floor lets the water spread out.'},{t:'There is less water',why:'Nothing spilled. It is the same water.'}],then:[...tank('a',20,70,24,50,12,8,0),...tank('b',84,70,50,50,16,11,17)],after:'Same volume, bigger base, so smaller height.',hint:'Where does the water go when the floor is wide?'},
  {k:'type',say:'This tank is half full. How much water is in it?',pic:view(16,8,{l:'30 cm',d:'20 cm',whole:'16 cm',s:2.3}),answer:'4800',unit:'cm³',wrong:{'9600':'That would fill it to the top.','600':'That is the base. Use the water’s height.'},then:view(16,8,{l:'30 cm',d:'20 cm',water:'8 cm',whole:'16 cm',s:2.3}),after:'The water is 8 cm high: 30 × 20 × 8 = 4800 cm³.',hint:'Half of 16 cm is the water’s height.'},
  {k:'type',story:'Jun’s fish tank is 40 cm long, 25 cm wide and 30 cm tall.',say:'The water is 20 cm deep. What is its volume?',pic:view(30,20,{l:'40 cm',d:'25 cm',water:'20 cm',whole:'30 cm',s:1.8}),answer:'20000',unit:'cm³',wrong:{'30000':'30 cm is the tank. The water is 20 cm deep.','1000':'That is the base area. Multiply by the depth.'},after:'40 × 25 × 20 = 20,000 cm³.',hint:'Use the water’s depth.'},
  {k:'many',say:'A tank floor is 50 cm². Tap every correct pair.',cards:['2 cm → 100','4 cm → 200','6 cm → 56','7 cm → 350','9 cm → 540'],ok:[0,1,3],wrong:{2:'6 cm deep holds 50 × 6, not 50 + 6.',4:'50 × 9 is 450.'},after:'Volume of water = base area × water height.',hint:'Multiply 50 by the depth.'},
 ],
 film:{scenes:[
  {say:'Ben has a tank. He pours some water in.',pic:view(10,0,{l:'8 cm',d:'5 cm',s:5.4}),then:view(10,3,{l:'8 cm',d:'5 cm',s:5.4})},
  {say:'He pours more. The water climbs.',pic:view(10,3,{l:'8 cm',d:'5 cm',s:5.4}),then:view(10,6,{l:'8 cm',d:'5 cm',s:5.4})},
  {say:'Look at the water alone. It has the shape of a box.',pic:view(10,6,{l:'8 cm',d:'5 cm',s:5.4}),then:view(10,6,{l:'8 cm',d:'5 cm',water:'6 cm',whole:'10 cm',s:5.4})},
  {say:'To find how much water, which height should Ben use?',pic:view(10,6,{l:'8 cm',d:'5 cm',water:'6 cm',whole:'10 cm',s:5.4}),ask:{options:['6 cm','10 cm'],ok:0,no:{1:'The top part of the tank is only air.'}}},
  {say:'Six. The water box is eight long, five wide and six high.',pic:view(10,6,{l:'8 cm',d:'5 cm',water:'6 cm',whole:'10 cm',s:5.4}),then:view(10,6,{l:'8 cm',d:'5 cm',water:'6 cm',s:5.4})},
  {say:'Eight times five times six is two hundred and forty cubic centimetres.',pic:view(10,6,{l:'8 cm',d:'5 cm',water:'6 cm',s:5.4}),then:[...view(10,6,{l:'8 cm',d:'5 cm',water:'6 cm',s:5.4}),text('ans',21,20,'240 cm³',10,'blue')]},
  {say:'Then he drops the level to two centimetres. What changes?',pic:view(10,6,{l:'8 cm',d:'5 cm',water:'6 cm',s:5.4}),then:view(10,2,{l:'8 cm',d:'5 cm',water:'2 cm',s:5.4}),ask:{options:['Only the height','The base too'],ok:0,no:{1:'The glass floor has not moved. Look at its length and width.'}}},
  {say:'Only the height. Forty on the floor, times two, is eighty.',pic:view(10,2,{l:'8 cm',d:'5 cm',water:'2 cm',s:5.4}),then:[...view(10,2,{l:'8 cm',d:'5 cm',water:'2 cm',s:5.4}),text('ans',21,20,'80 cm³',10,'blue')]},
  {say:'Remember: use the height of the water, not the height of the tank.',pic:view(10,2,{water:'water',whole:'tank',s:5.4}),then:view(10,7,{water:'water',whole:'tank',s:5.4})},
 ]},
};
export default lesson;
