import base from './p5s-area-03';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {box,cm,dash,edge,poly,text,type Pt} from './shared-area';

/**
 * Shapes made of shapes, with P6 numbers, area and perimeter. The idea: split into parts you know; only the outside lines make the perimeter.
 * What children get wrong: counting the dashed joining line in the perimeter, and not halving the triangle.
 */
/** A house: wall 12 cm by 7 cm, roof 8 cm high with two sides of 10 cm. */
const U=4.6,X=52.4,Y=78,P=(a:number,b:number):Pt=>[X+a*U,Y-b*U];
const wall=[P(0,0),P(12,0),P(12,7),P(0,7)],roof=[P(0,7),P(12,7),P(6,15)],out=[P(0,0),P(12,0),P(12,7),P(6,15),P(0,7)];
const names:Picture=[text('b',80,87,'12 cm',8),text('wt',49,64,'7 cm',8,'ink',{at:'end'}),text('s',96,26,'10 cm',8,'ink',{at:'start'})];
const house=(words:[string,string]=['',''],h=true):Picture=>[poly('w',wall,'sky'),poly('r',roof,'red'),dash('j',P(0,7)[0],P(0,7)[1],P(12,7)[0],P(12,7)[1],'ink',.9),...(h?[dash('h',P(6,15)[0],P(6,15)[1],P(6,7)[0],P(6,7)[1],'white',1),text('hw',76,43,'8 cm',7.5,'white',{at:'end'})]:[]),...(words[0]?[text('wa',80,66,words[0],11)]:[]),...(words[1]?[text('ra',91,43,words[1],9,'white')]:[]),...names];
const lit:Picture=edge('o',out,'orange',2.4,true,220);
const lesson:FlowLesson={
 ...base,
 beats:[
  {k:'slide',say:'Slide to lift the roof off the wall.',min:0,max:6,start:0,goal:6,pic:g=>[poly('w',wall,'sky'),poly('r',roof.map(([x,y])=>[x,y-g] as Pt),'red'),...names.filter(s=>s.id!=='s')],off:()=>'Lift it a little higher.',after:'A rectangle and a triangle, both easy.',hint:'Slide to the end.'},
  {k:'type',say:'Area of the wall, in cm²?',pic:house(),answer:'84',unit:'cm²',wrong:{'38':'That is round the edge of the wall.','180':'The wall is only 7 cm high.'},then:house(['84','']),after:'12 × 7 = 84 cm².',hint:'Length × breadth.'},
  {k:'type',say:'Area of the roof, in cm²?',pic:house(['84','']),answer:'48',unit:'cm²',wrong:{'96':'Halve it: a triangle is half a rectangle.','60':'10 cm is a slanting side. Use height 8.'},then:house(['84','48']),after:'12 × 8 ÷ 2 = 48 cm².',hint:'Base 12, height 8.'},
  {k:'type',say:'What is the area of the whole house?',pic:house(['84','48']),answer:'132',unit:'cm²',wrong:{'36':'Add the parts, do not subtract.','180':'12 × 15 fills the empty corners.'},then:[...house(['84','48']),text('n',137,40,'132 cm²',9,'red')],after:'84 + 48 = 132 cm².',hint:'Add.'},
  {k:'tap',say:'For the perimeter, tap the line that does not count.',pic:[poly('w',wall,'sky'),poly('r',roof,'red'),...edge('o',out,'ink',2),dash('j',P(0,7)[0],P(0,7)[1],P(12,7)[0],P(12,7)[1],'yellow',2.4),...names],hit:['j','o0','o2'],ok:['j'],wrong:{o0:'That bottom edge is outside. It counts.',o2:'The roof slope is outside. It counts.'},after:'The joining line is inside the shape, so it is not walked.',hint:'Which line is inside?'},
  {k:'type',say:'So what is the perimeter?',pic:[poly('w',wall,'sky'),poly('r',roof,'red'),...names,text('s2',64,26,'10 cm',8,'ink',{at:'end'}),text('w2',111,64,'7 cm',8,'ink',{at:'start'})],answer:'46',unit:'cm',wrong:{'58':'The 12 cm joining line is inside. Leave it out.','38':'Both roof slopes count.','36':'Count both walls and both slopes.'},then:[poly('w',wall,'sky'),poly('r',roof,'red'),...lit,...names,text('s2',64,26,'10 cm',8,'ink',{at:'end'}),text('w2',111,64,'7 cm',8,'ink',{at:'start'})],after:'12 + 7 + 10 + 10 + 7 = 46 cm.',hint:'Walk round the outside only.'},
  {k:'choose',story:'A house is a 10 cm by 6 cm rectangle with roof slopes of 13 cm. Jun says its perimeter is 58 cm.',say:'What went wrong?',pic:[poly('w',cm(60,55,4,[[0,0],[10,0],[10,6],[0,6]]),'sky'),poly('r',[[60,55],[100,55],[80,7]],'red'),dash('j',60,55,100,55,'ink',1),text('a',80,87,'10 cm',8),text('b',56,70,'6 cm',8,'ink',{at:'end'}),text('c',93,28,'13 cm',8,'ink',{at:'start'})],options:[{t:'He counted the joining line',ok:true},{t:'He left out a slope',why:'58 is too big, not too small.'},{t:'He should multiply',why:'Perimeter adds lengths.'}],after:'6 + 10 + 6 + 13 + 13 = 48 cm. The 10 cm join is inside.',hint:'Subtract 48 from 58. Which side is that?'},
  {k:'drag',say:'A square with a triangle bite. Which working gives its area?',pic:[poly('n',cm(56,6,6,[[0,0],[4,3],[8,0],[8,8],[0,8]]),'teal'),dash('h',80,6,80,24,'ink',.9),text('a',80,62,'8 cm',8),text('c',84,13,'3 cm',8,'ink',{at:'start'}),box('z',80,78,46,14,'pale','',{flat:true,line:true}),box('p',26,70,40,13,'yellow','64 − 12',{size:8}),box('q',134,70,40,13,'pink','64 + 12',{size:8}),box('s',26,86,40,8,'sky','64 − 24',{size:6.5})],move:['p','q','s'],into:{z:['p']},wrong:'The bite is half of 8 × 3, and it is taken away.',after:'64 − 12 = 52 cm².',hint:'Triangle area is 8 × 3 ÷ 2.'},
  {k:'type',say:'That bitten square has two cut edges of 5 cm. Perimeter?',pic:[poly('n',cm(48,13,8,[[0,0],[4,3],[8,0],[8,8],[0,8]]),'teal'),...edge('e',cm(48,13,8,[[0,0],[4,3],[8,0],[8,8],[0,8]]),'ink',1.4),text('a',80,87,'8 cm',8),text('b',45,48,'8 cm',8,'ink',{at:'end'}),text('c',63,17,'5 cm',8),text('d',97,17,'5 cm',8)],answer:'34',unit:'cm',wrong:{'32':'The top is now two 5 cm edges, not 8 cm.','42':'The old 8 cm top is gone.','24':'The two cut edges count too.'},after:'8 + 8 + 8 + 5 + 5 = 34 cm: longer, though the area shrank.',hint:'Walk the edge of the teal shape.'},
  {k:'many',say:'Tap every true sentence about joined shapes.',cards:['Area adds the parts','The joining line is in the perimeter','A cut-out is taken away','Perimeter adds all part perimeters','A bite can make the perimeter longer'],ok:[0,2,4],wrong:{1:'The joining line is inside the shape.',3:'That counts the joins twice. Walk outside only.'},after:'Area adds or subtracts. Perimeter follows the outside.',hint:'Think of the house.'},
 ],
};
export default lesson;
