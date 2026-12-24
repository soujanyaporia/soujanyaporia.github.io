import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {box,brace,circle,dash,dot,edge,line,slices,text,wheel} from './shared-area';

/**
 * Round and inside a circle. The idea: a wheel lays down a bit more than three of its own widths, and a circle cut thin is almost a rectangle, half the rim long and one radius tall.
 * What children get wrong: putting the diameter into the area.
 */
const R=14,X=24,G=62,D=2*R,C=Math.PI*D;
const rolled=(t:number,words:string):Picture=>[...wheel('w',X,G,R,t),text('h',80,14,words,9)];
/** The red line with `n` wheel widths laid under it. */
const widths=(n:number,note=''):Picture=>[line('trail',80-C/2,40,80+C/2,40,'red',{w:3}),text('h',80,29,'one full turn of the wheel',9),dot('floor',80,60,.1,'none'),
 ...Array.from({length:n},(_,i)=>box(`d${i}`,80-C/2+D*(i+.5),54,D-1,11,i%2?'yellow':'orange','1 width',{flat:true,line:true,size:6.5})),
 ...(n===3&&note?[box('bit',80-C/2+3*D+(C-3*D)/2,54,C-3*D,11,'pink',undefined,{flat:true,line:true,r:.3})]:[]),...(note?[text('n',80,73,note,9)]:[])];
/** A circle with its radius or its width drawn and named. */
const round=(label:string,across=false,x=80,y=45,r=34,id='c'):Picture=>[circle(`${id}o`,x,y,r,'sky'),line(`${id}r`,across?x-r:x,y,x+r,y,'red',{w:1.6}),text(`${id}t`,across?x:x+r/2,y-4,label,9),{id:`${id}m`,k:'dot',x,y,r:1.6,fill:'ink'}];
const cut=(n:number,open:boolean,r=32,y=45):Picture=>slices('s',80,y,r,n,open);
/** The almost rectangle with its length and height named. */
const named=(long:string,tall:string,r=32,y=42):Picture=>[...cut(32,true,r,y),brace('b',80-Math.PI*r/2,80+Math.PI*r/2,y+r/2+5,long),text('tall',80-Math.PI*r/2-7,y+3,tall,9,'ink',{at:'end'})];
/** Four squares with the radius as their side, sitting on the circle. */
const squares=(r:number):Picture=>[circle('co',54,45,r,'sky'),...edge('qo',[[54-r,45-r],[54+r,45-r],[54+r,45+r],[54-r,45+r]],'ink',.8),line('qv',54,45-r,54,45+r,'ink',{w:.8}),line('qh',54-r,45,54+r,45,'ink',{w:.8}),text('qa',54-r/2,45-r/2+3,'7 × 7',8),line('rr',54,45,54+r,45,'red',{w:1.8}),text('n1',128,38,'inside =',9),text('n2',128,54,'π × 7 × 7',9),text('n3',128,68,'= 154 cm²',9)];

const lesson:FlowLesson={
 can:'find the circumference and the area of a circle from its radius or diameter',
 beats:[
  {k:'slide',say:'Paint on the rim! Roll the wheel exactly one full turn.',min:0,max:5,start:0,goal:4,pic:v=>rolled(v/4,'the wheel is 7 cm across'),off:v=>v<4?'The red dot of paint has not come back down yet.':'That is more than one turn. Roll back a little.',after:'The red line is as long as the way round: the circumference.',hint:'Stop when the red spoke points down again.'},
  {k:'slide',say:'How many wheel widths fit along the red line? Lay them.',min:0,max:4,start:0,goal:3,pic:v=>widths(v),off:v=>v<3?'There is still room for another whole width.':'The fourth one sticks out past the red line.',then:widths(3,'3 widths and a bit = π widths'),after:'A bit more than 3 widths. That number is π, about 22/7 or 3.14.',hint:'Do not let any width stick out.'},
  {k:'type',say:'The wheel is 7 cm across. How far is one turn?',story:'Use π = 22/7.',pic:rolled(1,'7 cm across'),answer:'22',unit:'cm',wrong:{'21':'3 widths is not quite enough. There is a little bit more.','11':'Is 7 cm the radius here, or the whole width?','154':'That uses 7 twice. One turn is π widths, so π times 7.'},then:[...rolled(1,'7 cm across'),text('n',80,80,'22/7 × 7 = 22 cm',10)],after:'Circumference = π × diameter. Here 22/7 × 7 = 22 cm.',hint:'π times the width.'},
  {k:'type',say:'This circle has radius 14 cm. How far round is it?',story:'Use π = 22/7.',pic:round('14 cm'),answer:'88',unit:'cm',wrong:{'44':'14 cm is only halfway across. How wide is the whole circle?','616':'That is the space inside. We want the way round.'},then:round('28 cm',true),after:'The diameter is 2 radii: 28 cm. Then 22/7 × 28 = 88 cm.',hint:'Find the diameter first.'},
  {k:'slide',say:'Now the inside. Cut thinner slices until it looks straight.',min:4,max:32,step:4,start:4,goal:32,pic:v=>[...cut(v,true),text('n',80,75,`${v} slices`,9)],off:()=>'The edges are still bumpy. Cut it thinner.',after:'Thin slices of the circle make almost a rectangle.',hint:'Slide all the way to the most slices.'},
  {k:'tap',say:'Tap the side that is half of the way round.',pic:[...cut(32,true,32,40),box('long',80,62,100,5,'purple',undefined,{flat:true}),box('tall',24,40,5,32,'teal',undefined,{flat:true})],hit:['long','tall'],ok:['long'],wrong:'That side is one slice long, from the centre to the rim: the radius.',then:named('half the way round: π × r','r',32,42),after:'Orange rim on top, yellow rim below. Each long side is π × radius.',hint:'The rim of the circle is now the two long sides.'},
  {k:'choose',say:'So what is the area of the circle?',pic:named('π × r','r'),options:[{t:'π × r × r',ok:true},{t:'π × r',why:'That is only the length. A rectangle needs length times what?'},{t:'2 × π × r',why:'That goes all round the rim. We want the space inside.'}],after:'Length times height: π × radius × radius.',hint:'Area of a rectangle is length times breadth.'},
  {k:'type',say:'Radius 7 cm. What is the area?',story:'Use π = 22/7.',pic:round('7 cm'),answer:'154',unit:'cm²',wrong:{'44':'That is the way round. The inside needs radius times radius.','616':'You used 14, the diameter. The slices are only 7 cm tall.','49':'7 × 7 is one square. The circle is π of those squares.'},then:squares(32),after:'22/7 × 7 × 7 = 154 cm². That is π squares on the radius.',hint:'π × radius × radius.'},
  {k:'choose',story:'A circle has diameter 14 cm. Siti writes 22/7 × 14 × 14 = 616 cm².',say:'What went wrong?',pic:round('14 cm',true),options:[{t:'She used the diameter, not the radius',ok:true},{t:'She should do 22/7 × 14',why:'That gives the way round, not the space inside.'},{t:'She should halve 616',why:'Halving still leaves it too big. Which length is one slice tall?'}],then:squares(32),after:'The radius is half of 14. So the area is 154 cm².',hint:'Which length goes into the area?'},
  {k:'type',say:'Radius 10 cm. What is the area? Use π = 3.14.',pic:round('10 cm'),answer:'314',unit:'cm²',wrong:{'62.8':'That is the way round. Area uses the radius twice.','1256':'You used 20 cm, the diameter, for the radius.','100':'10 × 10 is one square. Now you need π of them.'},after:'3.14 × 10 × 10 = 314 cm².',hint:'3.14 × radius × radius.'},
  {k:'many',say:'Tap every job that needs the way round.',cards:['fence round a pond','grass on a round lawn','ribbon round a cake tin','paint on a round table top','one turn of a wheel'],ok:[0,2,4],wrong:{1:'Grass covers the space inside.',3:'Paint covers the whole top, the inside.'},after:'Round the edge: circumference. Covering the inside: area.',hint:'Is it along the edge, or does it cover?'},
  {k:'type',say:'A round rug is 42 cm across. What area does it cover?',story:'Use π = 22/7.',pic:round('42 cm',true),answer:'1386',unit:'cm²',wrong:{'5544':'42 cm goes right across. What is the radius?','132':'That is the edge of the rug. We want the space it covers.','441':'That is radius times radius. Now times π.'},then:round('21 cm'),after:'Radius 21 cm, so 22/7 × 21 × 21 = 1386 cm².',hint:'Halve the width first.'},
 ],
 film:{scenes:[
  {say:'This wheel has wet red paint on its rim. Watch it roll once.',pic:wheel('w',36,62,R,0),then:wheel('w',36,62,R,1)},
  {say:'The red line is the way round. How many wheel widths long is it?',pic:wheel('w',36,62,R,1),ask:{options:['About 2','A bit more than 3','About 6'],ok:1,no:{0:'Picture two wheels side by side on the red line. There is room left.',2:'Six wheels side by side would stretch far past the red line.'}}},
  {say:'Three widths, and a little bit more. Every circle does this.',pic:widths(0),then:widths(3,'3 widths and a bit')},
  {say:'That number is called pi. So the way round is pi times the diameter.',pic:widths(3,'3 widths and a bit'),then:widths(3,'circumference = π × diameter')},
  {say:'This circle has radius five centimetres. Pi is about three point one four. How far round?',pic:round('5 cm'),ask:{options:['31.4 cm','15.7 cm'],ok:0,no:{1:'Five is only halfway across. How wide is the whole circle?'}}},
  {say:'It is ten centimetres across. So the way round is thirty one point four centimetres.',pic:round('10 cm',true),then:[...round('10 cm',true,44),text('n',121,40,'3.14 × 10',9),text('n2',121,56,'= 31.4 cm',9)]},
  {say:'What about the inside? Cut the circle into thin slices and lay them out.',pic:cut(32,false),then:cut(32,true)},
  {say:'Almost a rectangle! Its length is half the way round. How tall is it?',pic:[...cut(32,true,32,42),brace('b',80-Math.PI*16,80+Math.PI*16,63,'half the way round')],ask:{options:['One radius','One diameter'],ok:0,no:{1:'Look at one slice. It only goes from the centre to the rim.'}}},
  {say:'One radius tall. So the inside is pi times radius, times radius.',pic:[...cut(32,true,32,42),brace('b',80-Math.PI*16,80+Math.PI*16,63,'half the way round')],then:[...named('π × radius','r'),line('tl',80-Math.PI*16-3,26,80-Math.PI*16-3,58,'red',{w:1.6})]},
  {say:'For radius five, three point one four times five times five is seventy eight point five.',pic:round('5 cm'),then:[...round('5 cm',false,44),text('n',121,40,'3.14 × 5 × 5',9),text('n2',121,56,'= 78.5 cm²',9)]},
  {say:'Remember. Round the edge uses the diameter. The inside uses the radius, twice.',pic:[...round('diameter',true,42,38,26,'a'),...round('radius',false,118,38,26,'b'),dash('mid',80,8,80,84,'grey',.8)],then:[...round('diameter',true,42,38,26,'a'),...round('radius',false,118,38,26,'b'),dash('mid',80,8,80,84,'grey',.8),text('x',42,77,'π × d',10),text('y',118,77,'π × r × r',10)]},
 ]},
};
export default lesson;
