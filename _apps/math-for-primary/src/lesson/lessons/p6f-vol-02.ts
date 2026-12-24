import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p5s-vol-04';
import {seg,tank} from './shared-solids';

/**
 * Water in a tank, P6 foundation. The idea: the water is a cuboid with the tank's floor and its own height.
 * What children get wrong: they use the height of the tank.
 */
const view=(h:number,wh:number,o:{l?:string;d?:string;water?:string;whole?:string}={}):Picture=>{const s=54/h,w=o.l?Math.min(92,parseFloat(o.l)*s):56,dx=o.d?Math.min(44,parseFloat(o.d)*s*.55):24,dy=dx*.65,x=80-(w+dx)/2+2+(o.water?8:0)-(o.whole?9:0),y=45+(h*s+dy)/2-4,top=y-wh*s;
 return [...tank('t',x,y,w,h*s,dx,dy,wh*s),
  ...(o.water&&wh?[seg('m1',[x-4,y],[x-4,top],'blue',1.4),seg('m2',[x-6,top],[x-2,top],'blue',1.4),seg('m3',[x-6,y],[x-2,y],'blue',1.4),text('wl',x-7,(y+top)/2+3,o.water,8,'blue',{at:'end'})]:[]),
  ...(o.whole?[seg('h1',[x+w+dx+4,y-dy],[x+w+dx+4,y-dy-h*s],'grey',1),text('hl',x+w+dx+7,y-dy-h*s/2+3,o.whole,8,'ink',{at:'start'})]:[]),
  ...(o.l?[text('ll',x+w/2,y+9,o.l,8)]:[]),
  ...(o.d?[text('dl',x+w+dx/2+4,y-dy/2+6,o.d,8,'ink',{at:'start'})]:[])];};
const pour=(v:number,h:number,area:number,l:string,d:string):Picture=>[...view(h,v,{l,d}).map(s=>({...s,x:s.x+12,...('x2' in s?{x2:s.x2+12}:{})}) as typeof s),text('v',22,44,String(area*v),16,'blue'),text('vu',22,55,'cm³',8,'blue'),text('wh',22,70,`${v} cm deep`,7.5)];

const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Raise the water until the tank holds 200 cm³.',min:0,max:8,start:1,goal:5,pic:v=>pour(v,8,40,'8 cm','5 cm'),off:v=>`${40*v} cm³. We want 200.`,after:'Each cm of depth holds 40 cm³, so 5 cm holds 200.',hint:'The floor is 8 by 5.'},
  {k:'slide',say:'This tank is 12 cm tall. Fill three quarters of it.',min:0,max:12,start:3,goal:9,pic:v=>pour(v,12,20,'5 cm','4 cm'),off:v=>v<9?'Not yet three quarters. Pour more.':'Too much. Pour some out.',after:'Three quarters of 12 cm is 9 cm: 180 cm³.',hint:'Cut 12 cm into 4 equal parts.'},
  {k:'choose',story:'Jun works out 20 × 10 × 15 for this water.',say:'Which is the volume of water?',pic:view(15,8,{l:'20 cm',d:'10 cm',water:'8 cm',whole:'15 cm'}),options:[{t:'1600 cm³',ok:true},{t:'3000 cm³',why:'That is a full tank. Where does the water stop?'},{t:'1400 cm³',why:'That is the air above the water.'}],after:'20 × 10 × 8 = 1600 cm³.',hint:'Find the water’s height.'},
  {k:'type',say:'Find the volume of the water.',pic:view(20,12,{l:'25 cm',d:'8 cm',water:'12 cm',whole:'20 cm'}),answer:'2400',unit:'cm³',wrong:{'4000':'20 cm is the tank. The water is 12 cm deep.','200':'That is the floor area.','45':'Multiply, do not add.'},after:'25 × 8 × 12 = 2400 cm³.',hint:'25 × 8 first.'},
  {k:'type',say:'How much more water fills it to the brim?',pic:view(20,12,{l:'10 cm',d:'10 cm',water:'12 cm',whole:'20 cm'}),answer:'800',unit:'cm³',wrong:{'1200':'That is the water inside now.','2000':'That is the whole tank.'},then:view(20,20,{l:'10 cm',d:'10 cm',water:'20 cm'}),after:'8 cm of air: 10 × 10 × 8 = 800 cm³.',hint:'How tall is the empty part?'},
  {k:'choose',say:'Same water, wider floor. What happens to its height?',pic:view(10,7,{}),options:[{t:'It gets lower',ok:true},{t:'It gets higher',why:'A wider floor gives the water more room to spread.'},{t:'It stays the same',why:'Base area × height must give the same volume.'}],after:'A bigger base needs less height.',hint:'Base area times height stays the same.'},
  {k:'tap',say:'Tap the tank that holds more water.',pic:[...tank('a',16,66,30,54,14,10,43),...tank('b',84,66,52,40,20,14,20),text('at',31,40,'8 cm',8),text('bt',110,58,'4 cm',8),box('A',38,80,62,14,'white','A: floor 30 cm²',{size:6.5,line:true}),box('B',122,80,62,14,'white','B: floor 80 cm²',{size:6.5,line:true})],hit:['A','B'],ok:['B'],wrong:'30 × 8 is 240. Now work out tank B.',after:'B holds 80 × 4 = 320 cm³. A holds 30 × 8 = 240 cm³.',hint:'Floor area times water height.'},
  {k:'type',story:'A tank at a seafood stall is 80 cm long, 50 cm wide and 60 cm tall.',say:'Water is 40 cm deep. What is its volume?',pic:view(60,40,{l:'80 cm',d:'50 cm',water:'40 cm',whole:'60 cm'}),answer:'160000',unit:'cm³',wrong:{'240000':'60 cm is the tank, not the water.','4000':'That is the floor area.'},after:'80 × 50 × 40 = 160,000 cm³.',hint:'Use 40, the water’s depth.'},
  {k:'many',say:'Floor area 90 cm². Tap every correct pair.',cards:['2 cm → 180','5 cm → 450','8 cm → 98','10 cm → 900','3 cm → 240'],ok:[0,1,3],wrong:{2:'8 cm holds 90 × 8, not 90 + 8.',4:'90 × 3 is 270.'},after:'Water volume = floor area × water height.',hint:'Multiply 90 by the depth.'},
  {k:'choose',say:'A full tank holds 600 cm³. It is one third full. How much?',pic:view(9,3,{}),options:[{t:'200 cm³',ok:true},{t:'1800 cm³',why:'One third full is less than the whole tank.'},{t:'300 cm³',why:'That is half. One third means 3 equal parts.'}],after:'One third of 600 is 200 cm³.',hint:'Share 600 into 3 equal parts.'},
 ],
};
export default lesson;
