import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {box,cm,dash,edge,poly,text,type Pt} from './shared-area';

/**
 * Shapes made of shapes. The idea: cut the shape into rectangles and triangles you know, then add them, or take a piece away.
 * What children get wrong: using the outside measurements as one rectangle, and using the wall height (or the whole height) for the roof.
 */
const U=9,X=44,Y=81,at=(pts:Pt[])=>cm(X,Y,U,pts.map(([a,b])=>[a,-b] as Pt));
/** A house: wall 8 cm by 5 cm, roof 3 cm high. */
const wall:Pt[]=[[0,0],[8,0],[8,5],[0,5]],roof:Pt[]=[[0,5],[8,5],[4,8]];
const dims=(total=false):Picture=>[text('wb',80,88,'8 cm',8),text('wh',40,61,'5 cm',8,'ink',{at:'end'}),...(total?[text('th',126,50,'8 cm',8,'ink',{at:'start'}),dash('tl',120,9,120,81,'grey')]:[text('rh',84,27,'3 cm',8,'ink',{at:'start'})])];
const house=(gap=0,words:[string,string]=['',''],more:Picture=dims(),fill:[Paint,Paint]=['sky','red']):Picture=>[poly('w',at(wall),fill[0]),poly('r',at(roof).map(([x,y])=>[x,y-gap] as Pt),fill[1]),...(gap?[]:[dash('h',80,9,80,36,'ink',.9)]),...(words[0]?[text('wa',80,62,words[0],11)]:[]),...(words[1]?[text('ra',68,34-gap,words[1],9,'white')]:[]),...more];
/** A square card 8 cm with a triangle cut out of one side: base 8, height 3. */
const notch=(filled:boolean,words:string[]=[]):Picture=>{const c=cm(48,13,8,[[0,0],[4,3],[8,0],[8,8],[0,8]]);return [poly('n',c,'teal'),...(filled?[poly('t',cm(48,13,8,[[0,0],[8,0],[4,3]]),'pink')]:[]),...edge('e',c,'ink',1.2),dash('h',80,13,80,37,'ink',.9),text('a',80,87,'8 cm',8),text('b',45,48,'8 cm',8,'ink',{at:'end'}),text('c',84,21,'3 cm',8,'ink',{at:'start'}),...(words[0]?[text('p',80,62,words[0],12,'white')]:[]),...(words[1]?[text('q',136,25,words[1],10,'red')]:[])];};
/** A square and a triangle leaning on its side: an arrow sign. */
const arrow=(open:number,words=false):Picture=>[poly('s',cm(34,22,9,[[0,0],[6,0],[6,6],[0,6]]),'yellow'),poly('t',cm(34+54+open,22,9,[[0,0],[4,3],[0,6]]),'orange'),text('a',61,87,'6 cm',8.5),text('b',30,52,'6 cm',8.5,'ink',{at:'end'}),dash('h',88+open,49,124+open,49,'ink',.9),text('c',106+open,62,'4 cm',8),...(words?[text('p',61,52,'36',13),text('q',99+open,43,'12',10)]:[])];
const lesson:FlowLesson={
 can:'split a shape into rectangles and triangles, then add or take away their areas',
 beats:[
  {k:'slide',say:'Slide to lift the roof off the house.',min:0,max:8,start:0,goal:8,pic:g=>house(g),off:()=>'Lift it higher until there is a clear gap.',after:'Now it is two shapes you know: a rectangle and a triangle.',hint:'Slide all the way up.'},
  {k:'tap',say:'Tap the shape whose area is base × height ÷ 2.',pic:house(3),hit:['w','r'],ok:['r'],wrong:'The wall is a rectangle. Its area needs no halving.',after:'The roof is a triangle. Its base is the wall’s top, 8 cm.',hint:'Which one has three sides?'},
  {k:'type',say:'What is the area of the wall?',pic:house(3),answer:'40',unit:'cm²',wrong:{'26':'That is round the edge. Multiply 8 by 5.','64':'The wall is 5 cm high, not 8.'},then:house(3,['40','']),after:'8 × 5 = 40 cm².',hint:'Rectangle: length × breadth.'},
  {k:'type',say:'The roof is 3 cm high. What is its area?',pic:house(3,['40','']),answer:'12',unit:'cm²',wrong:{'24':'A triangle is half of its rectangle.','20':'The roof is 3 cm high, not 5.','32':'The roof rises only 3 cm above the wall.'},then:house(3,['40','12']),after:'8 × 3 ÷ 2 = 12 cm².',hint:'8 × 3, then halve.'},
  {k:'drag',say:'Put them back together. Which sum gives the house?',pic:[...house(0,['40','12']),box('z',140,30,32,16,'pale','',{flat:true,line:true}),box('a',20,20,34,14,'yellow','40 + 12',{size:7.5}),box('b',20,40,34,14,'pink','40 − 12',{size:7.5})],move:['a','b'],into:{z:['a']},wrong:'The roof is added on top. It is not cut out of the wall.',then:[...house(0,['40','12']),text('n',138,30,'= 52 cm²',9,'red')],after:'40 + 12 = 52 cm².',hint:'Two pieces side by side add up.'},
  {k:'choose',story:'Ahmad’s house is 8 cm wide and 8 cm tall altogether. He writes 8 × 8 = 64.',say:'What did he do wrong?',pic:house(0,['',''],dims(true)),options:[{t:'He filled the two empty corners',ok:true},{t:'He should halve it all',why:'Only the roof is a triangle. The wall is a full rectangle.'},{t:'Nothing',why:'Does the roof fill the whole top strip?'}],then:[...house(0,['40','12'],dims(true))],after:'The top strip is only half filled: 40 + 12 = 52, not 64.',hint:'Look at the corners beside the roof.'},
  {k:'watch',say:'Sometimes a piece is cut away. Fill it first.',pic:notch(false),then:notch(true,['64']),after:'The full square is 8 × 8 = 64 cm². Then the pink triangle goes.'},
  {k:'type',say:'Now take the triangle away. What area is left?',pic:notch(true),answer:'52',unit:'cm²',wrong:{'40':'The triangle is half of 8 × 3, not all of it.','76':'The piece was cut away. Subtract it.','64':'The pink piece is not part of the shape.','12':'That is the piece taken away. What is left?'},then:notch(false,['64 − 12','52 cm²']),after:'64 − 12 = 52 cm².',hint:'Area of triangle: 8 × 3 ÷ 2.'},
  {k:'choose',say:'This sign is a square and a triangle. Which adds up right?',pic:arrow(0),options:[{t:'36 + 12',ok:true},{t:'36 + 24',why:'24 is the rectangle round the triangle. Halve it.'},{t:'6 × 10',why:'That fills the corners above and below the point.'}],then:arrow(8,true),after:'Square 36 plus triangle 12 is 48 cm².',hint:'Triangle base 6, height 4.'},
  {k:'many',say:'Tap every way that finds a shape’s area correctly.',cards:['Cut into pieces and add them','Multiply the longest sides','Fill a hole, then take it away','Add up all the side lengths','Move a piece to make a rectangle'],ok:[0,2,4],wrong:{1:'The longest sides only give a box round the shape.',3:'Adding sides gives perimeter, not area.'},after:'Split, subtract, or move pieces. All keep the area honest.',hint:'Area counts what covers the inside.'},
  {k:'type',story:'A wall is 10 m long and 4 m high, with a triangle top 2 m high.',say:'One tin of paint covers 25 m². How many tins?',pic:[poly('w',cm(30,35,10,[[0,0],[10,0],[10,4],[0,4]]),'sky'),poly('r',cm(30,35,10,[[0,0],[5,-2],[10,0]]),'red'),dash('h',80,15,80,35,'ink',.9),text('a',80,85,'10 m',9),text('b',27,58,'4 m',9,'ink',{at:'end'}),text('c',84,29,'2 m',8,'ink',{at:'start'})],answer:'2',wrong:{'50':'That is the area. How many tins of 25 cover it?','1':'One tin covers only 25 m². The wall is bigger.','3':'Find the area: 40 and 10.'},after:'40 + 10 = 50 m², which is 2 tins.',hint:'Wall area plus top area, then ÷ 25.'},
 ],
 film:{scenes:[
  {say:'Mei wants to paint this card house. There is no rule for a house shape.',pic:house(0)},
  {say:'So she cuts it into shapes she knows.',pic:house(0),then:house(9)},
  {say:'A rectangle, eight by five. That is forty.',pic:house(9),then:house(9,['40',''])},
  {say:'The roof has base eight and height three. How big is it?',pic:house(9,['40','']),ask:{options:['12','24','11'],ok:0,no:{1:'That is a whole rectangle. A triangle is half of it.',2:'Eight and three are multiplied, not added.'}}},
  {say:'Twelve. Forty and twelve make fifty two square centimetres.',pic:house(9,['40','12']),then:[...house(0,['40','12']),text('n',136,30,'52 cm²',10,'red')]},
  {say:'Now a card with a bite out of the top. Cutting it up is fiddly.',pic:notch(false)},
  {say:'Fill the bite in. What should we do with the pink piece afterwards?',pic:notch(false),then:notch(true),ask:{options:['Take it away','Add it on'],ok:0,no:{1:'The bite is empty space. It must not be counted.'}}},
  {say:'Take it away. Sixty four minus twelve leaves fifty two.',pic:notch(true,['64']),then:notch(false,['64 − 12','52 cm²'])},
  {say:'Split and add, or fill and subtract. Then every odd shape is easy.',pic:arrow(0),then:arrow(8,true)},
 ]},
};
export default lesson;
