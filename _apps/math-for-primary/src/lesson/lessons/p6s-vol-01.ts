import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {GOLD,dims,solid,seg} from './shared-solids';

/**
 * Find the missing edge. The idea: the face you know is one layer's size; dividing the volume by it says how many layers, which is the missing edge.
 * What children get wrong: they divide by one edge only, or take edges away.
 */
/** A box L by H by D units (s board units each), with words on its edges. */
const boxed=(L:number,H:number,D:number,s:number,l:[string,string,string],cx=80,cy=45):Picture=>{const w=L*s,h=H*s,dx=D*s*.55,dy=D*s*.4,x=cx-(w+dx)/2,y=cy+(h+dy)/2-3;return [...solid('s',x,y,w,h,dx,dy),...dims('s',x,y,w,h,dx,dy,l,9)];};
/** The box growing one slab of the base at a time, with its volume. */
const rise=(v:number):Picture=>{const s=7,w=6*s,dx=4*s*.55,dy=4*s*.4,x=34,y=61,slabs:Picture=[];for(let k=0;k<v;k++)slabs.push(...solid('k'+k+'_',x,y-k*s,w,s,dx,dy,k%2?GOLD:['sky','pale','blue']));
 return [...slabs,...dims('s',x,y,w,v*s,dx,dy,['6 cm','4 cm',v+' cm'],9),text('n',128,44,String(24*v),18,'blue'),text('nw',128,56,'cm³',9,'blue')];};
/** The box growing sideways: the end face is fixed. */
const stretch=(v:number):Picture=>[...boxed(v,3,4,9,[v+' cm','4 cm','3 cm'],70,45),text('n',138,44,String(12*v),17,'blue'),text('nw',138,56,'cm³',9,'blue')];
/** A box with the known face shaded and named. */
const faced=(face:'top'|'front',area:string,edge:string,vol:string):Picture=>{const x=36,y=72,w=62,h=36,dx=28,dy=20,parts=solid('s',x,y,w,h,dx,dy,['pale','pale','grey']).map(p=>p.id===(face==='top'?'st':'sf')?{...p,fill:'yellow' as const}:p);
 const label=face==='top'?text('a',x+w/2+dx/2,y-h-dy/2+3,area,8):text('a',x+w/2,y-h/2+3,area,9);
 return [...parts,label,...(face==='top'?[text('e',x-3,y-h/2+3,edge,10,'red',{at:'end'}),seg('el',[x,y],[x,y-h],'red',1.8)]:[text('e',x+w+dx/2+4,y-dy/2+6,edge,10,'red',{at:'start'}),seg('el',[x+w,y],[x+w+dx,y-dy],'red',1.8)]),text('v',80,85,vol,9,'blue')];};
const eq=(a:string,op:string,b:string,c:string):Picture=>[box('a',28,45,42,28,'sky',a,{size:a.length>3?9:11}),text('o',55,49,op,14),box('b',80,45,38,28,'yellow',b,{size:11}),text('q',106,49,'=',14),box('c',132,45,38,28,'white',c,{size:11,line:true})];

const lesson:FlowLesson={
 can:'find a missing edge from the volume of a cuboid',
 beats:[
  {k:'slide',say:'Slide the height until the volume is 72 cm³.',min:1,max:5,start:1,goal:3,pic:rise,off:v=>`${24*v} cm³. We want 72.`,after:'Each centimetre adds 24. 72 ÷ 24 = 3 cm.',hint:'Watch how much one slab is worth.'},
  {k:'slide',say:'Now stretch the length until it holds 60 cm³.',min:1,max:8,start:2,goal:5,pic:stretch,off:v=>`${12*v} cm³. We want 60.`,after:'The end face is 12 cm². 60 ÷ 12 = 5 cm.',hint:'Each centimetre of length adds 3 × 4.'},
  {k:'type',say:'The top face is 30 cm². Find the height.',pic:faced('top','30 cm²','?','Volume 120 cm³'),answer:'4',unit:'cm',wrong:{'90':'Do not take away. How many layers of 30 make 120?','3600':'Divide, do not multiply.'},then:faced('top','30 cm²','4 cm','Volume 120 cm³'),after:'120 ÷ 30 = 4 cm.',hint:'How many 30s are in 120?'},
  {k:'choose',story:'Volume 240 cm³, length 8 cm, breadth 5 cm. Mei writes 240 ÷ 8 = 30 cm.',say:'What did she forget?',pic:boxed(8,6,5,6,['8 cm','5 cm','?']),options:[{t:'Divide by the breadth too',ok:true},{t:'Multiply by 5',why:'30 × 5 is 150, and 8 × 5 × 150 is far too big.'},{t:'Nothing',why:'Check: 8 × 5 × 30 is not 240.'}],then:boxed(8,6,5,6,['8 cm','5 cm','6 cm']),after:'8 × 5 = 40 on the floor. 240 ÷ 40 = 6 cm.',hint:'What is the area of the floor?'},
  {k:'type',say:'The front face is 35 cm². Find the depth.',pic:faced('front','35 cm²','?','Volume 210 cm³'),answer:'6',unit:'cm',wrong:{'175':'Divide by the face, do not take it away.','7350':'Divide, do not multiply.'},then:faced('front','35 cm²','6 cm','Volume 210 cm³'),after:'210 ÷ 35 = 6 cm. Any face can be the one you know.',hint:'How many slices of 35 make 210?'},
  {k:'tap',say:'Volume 96 cm³. Tap the face that needs depth 4 cm.',pic:[box('a',30,45,42,40,'sky','16 cm²',{size:9}),box('b',80,45,42,40,'yellow','24 cm²',{size:9}),box('c',130,45,42,40,'pink','32 cm²',{size:9})],hit:['a','b','c'],ok:['b'],wrong:{a:'96 ÷ 16 is 6.',c:'96 ÷ 32 is 3.'},after:'24 × 4 = 96.',hint:'Which face times 4 makes 96?'},
  {k:'type',say:'7 cm high, volume 84 cm³. What is the base area?',pic:boxed(4,7,3,6,['','','7 cm']),answer:'12',unit:'cm²',wrong:{'77':'Divide the volume by the height.','588':'Divide, do not multiply.'},after:'84 ÷ 7 = 12 cm².',hint:'Base area × 7 = 84.'},
  {k:'choose',say:'Which finds the missing length?',pic:boxed(6,3,4,9,['?','4 cm','3 cm']),options:[{t:'Volume ÷ (4 × 3)',ok:true},{t:'Volume ÷ (4 + 3)',why:'4 + 3 is not the area of the end face.'},{t:'Volume − 4 − 3',why:'Volume is made by multiplying, so undo it by dividing.'}],after:'Divide by the area of the end face.',hint:'Find the face you know first.'},
  {k:'type',story:'A tank holds 3000 cm³ of water. Its floor is 25 cm by 20 cm.',say:'How deep is the water?',pic:boxed(25,6,20,2.3,['25 cm','20 cm','?']),answer:'6',unit:'cm',wrong:{'120':'You divided by 25 only. Use the whole floor.','150':'You divided by 20 only. Use the whole floor.','500':'500 is the floor area. How many 500s are in 3000?'},after:'Floor 500 cm². 3000 ÷ 500 = 6 cm.',hint:'Find the floor area first.'},
  {k:'type',story:'A milk carton holds 1.8 ℓ. Its base is 12 cm by 10 cm.',say:'How tall is the milk when full?',pic:boxed(12,15,10,3.2,['12 cm','10 cm','?']),answer:'15',unit:'cm',wrong:{'0.015':'1.8 ℓ is 1800 cm³. Change units first.','150':'You divided by 12 only.','180':'You divided by 10 only.'},after:'1800 ÷ 120 = 15 cm.',hint:'1.8 ℓ = 1800 cm³.'},
 ],
 film:{scenes:[
  {say:'This box holds one hundred and sixty cubic centimetres. But one edge has no label.',pic:[...boxed(8,4,5,7,['8 cm','5 cm','?']),text('v',30,10,'160 cm³',10,'blue')]},
  {say:'We can see the floor. It is eight by five.',pic:[...boxed(8,4,5,7,['8 cm','5 cm','?']),text('v',30,10,'160 cm³',10,'blue')],then:[...boxed(8,4,5,7,['8 cm','5 cm','?']).map(p=>p.id==='st'?{...p,fill:'yellow' as const}:p),text('v',30,10,'160 cm³',10,'blue')]},
  {say:'One layer, one centimetre high, holds forty cubic centimetres.',pic:boxed(8,4,5,7,['8 cm','5 cm','?']),then:[...boxed(8,1,5,7,['8 cm','5 cm','1 cm']),text('v',34,14,'40 cm³',10,'blue')]},
  {say:'How many layers of forty do we need to make one hundred and sixty?',pic:[...boxed(8,1,5,7,['8 cm','5 cm','1 cm']),text('v',34,14,'40 cm³',10,'blue')],ask:{options:['4','120','200'],ok:0,no:{1:'That takes forty away once. How many forties fit?',2:'That adds them. How many forties fit inside?'}}},
  {say:'Two layers make eighty.',pic:[...boxed(8,1,5,7,['8 cm','5 cm','1 cm']),text('v',34,14,'40 cm³',10,'blue')],then:[...boxed(8,2,5,7,['8 cm','5 cm','2 cm']),text('v',34,14,'80 cm³',10,'blue')]},
  {say:'Three, then four. Now it holds one hundred and sixty.',pic:[...boxed(8,3,5,7,['8 cm','5 cm','3 cm']),text('v',30,10,'120 cm³',10,'blue')],then:[...boxed(8,4,5,7,['8 cm','5 cm','4 cm']),text('v',30,10,'160 cm³',10,'blue')]},
  {say:'So the missing edge is volume divided by floor area.',pic:eq('160','÷','40','?'),then:eq('160','÷','40','4')},
  {say:'A box holds ninety. Its front face is fifteen. How deep is it?',pic:faced('front','15 cm²','?','Volume 90 cm³'),ask:{options:['6 cm','75 cm'],ok:0,no:{1:'That takes the face away. How many slices of fifteen make ninety?'}}},
  {say:'Six. Any face can be the one you know.',pic:faced('front','15 cm²','?','Volume 90 cm³'),then:faced('front','15 cm²','6 cm','Volume 90 cm³')},
  {say:'Remember: find the face, then divide.',pic:eq('volume','÷','face','edge'),then:faced('front','face','edge','volume')},
 ]},
};
export default lesson;
