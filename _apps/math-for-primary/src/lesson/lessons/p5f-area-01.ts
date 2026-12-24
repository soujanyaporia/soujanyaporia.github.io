import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {block,box,cm,edge,line,sides,text,tiles,walk,type Pt} from './shared-area';

/**
 * Inside and around. The idea: area is the squares that cover the inside (cm²), perimeter is the length of the line round the edge (cm).
 * What children get wrong: swapping the two, adding two sides for area, multiplying for perimeter, and writing the wrong unit.
 */
const pal=['orange','yellow'] as const;
/** A w by h card with squares of 1 cm: `inside` of them coloured and `round` of the edge walked. */
const card=(w:number,h:number,u:number,inside:number,round:number,words=true):Picture=>{const x=80-w*u/2,y=40-h*u/2,R:Pt[]=[[0,0],[w,0],[w,h],[0,h]];return [...tiles('t',x,y,u,block(w,h),i=>i<inside?pal[Math.floor(i/w)%2]:'white',0),...edge('o',cm(x,y,u,R),'grey',1.2),...walk('w',x,y,u,R,round).filter(s=>round>0||s.id!=='want'),...(words?[text('a',80,y+h*u+10,`${w} cm`,8.5),text('b',x-4,43,`${h} cm`,8.5,'ink',{at:'end'})]:[])];};
const named=(p:Picture,n:string,fill:'red'|'orange'='orange'):Picture=>[...p,text('n',80,87,n,10,fill)];
const thin=(n:string,fill:'red'|'orange'='orange'):Picture=>[...card(9,1,12,9,20),text('n',80,68,n,10,fill)];
const plain=(w:number,h:number,u:number,a=`${w} cm`,b=`${h} cm`,i=''):Picture=>sides('s',80-w*u/2,40-h*u/2,w*u,h*u,'sky',a,b,i);
const lesson:FlowLesson={
 can:'find both the area and the perimeter of a rectangle or square, with the right units',
 beats:[
  {k:'slide',say:'Slide to paint the whole inside. Count the squares.',min:0,max:24,start:0,goal:24,pic:v=>named(card(6,4,13,v,0),`${v} squares painted`),off:v=>`${24-v} squares are still white.`,after:'Covering the inside takes 24 squares. The area is 24 cm².',hint:'Fill every square.'},
  {k:'slide',say:'Now slide to walk the edge of the same card.',min:0,max:20,start:0,goal:20,pic:v=>named(card(6,4,13,0,v),`${v} cm walked`,'red'),off:v=>`${v} cm so far. Get back to the start.`,after:'The walk round is 20 cm. That is the perimeter.',hint:'Go all four sides.'},
  {k:'drag',say:'Match each word to the picture that shows it.',pic:[...tiles('a',14,10,13,block(3,3),'orange',0),...edge('r',cm(107,10,13,[[0,0],[3,0],[3,3],[0,3]]),'red',2.4),box('z1',34,66,46,18,'pale','',{flat:true,line:true}),box('z2',126,66,46,18,'pale','',{flat:true,line:true}),box('p',80,58,38,13,'yellow','perimeter',{size:7.5}),box('q',80,78,38,13,'sky','area',{size:8})],move:['p','q'],into:{z1:['q'],z2:['p']},wrong:'Orange covers the inside. Red goes round the outside.',after:'Area covers the inside. Perimeter goes round the edge.',hint:'Which one is a line round the edge?'},
  {k:'type',say:'A card is 9 cm by 5 cm. What is its area?',pic:plain(9,5,11),answer:'45',unit:'cm²',wrong:{'28':'That is the walk round. Area is rows of squares.','14':'Adding two sides is not area. 5 rows of 9.','90':'No need to double for area.'},then:card(9,5,11,45,0),after:'5 rows of 9 squares: 45 cm².',hint:'Length × breadth.'},
  {k:'type',say:'Same card. What is its perimeter?',pic:plain(9,5,11),answer:'28',unit:'cm',wrong:{'45':'That is the area. Walk round the edge instead.','14':'That is only half way round.','23':'Count all four sides.'},then:card(9,5,11,0,28),after:'9 + 5 + 9 + 5 = 28 cm.',hint:'Add all four sides.'},
  {k:'choose',story:'Lina writes that the perimeter of an 8 cm by 5 cm card is 40 cm.',say:'What did she do?',pic:plain(8,5,11),options:[{t:'She found the area, not the perimeter',ok:true},{t:'She should write 40 cm²',why:'The unit alone will not fix it. Which was she asked for?'},{t:'She should add 8 and 5 only',why:'That only goes half way round.'}],then:card(8,5,11,0,26),after:'Perimeter is 8 + 5 + 8 + 5 = 26 cm. 40 cm² is the area.',hint:'Which one multiplies?'},
  {k:'tap',say:'Which unit belongs to area? Tap it.',pic:[box('a',44,45,56,40,'sky','cm',{size:18}),box('b',116,45,56,40,'lime','cm²',{size:18})],hit:['a','b'],ok:['b'],wrong:'cm measures a length, like a line round the edge.',then:[...tiles('t',96,25,13,block(3,3),'lime',0),line('l',20,45,68,45,'red',{w:3}),text('x',44,62,'cm: length',9,'red'),text('y',116,78,'cm²: squares',9)],after:'cm² counts squares inside. cm measures length.',hint:'Think of little squares.'},
  {k:'choose',say:'Both cards have perimeter 16 cm. Do they have the same area?',pic:[...tiles('a',24,19,13,block(4,4),'sky',0),...tiles('b',90,32,9,block(7,1),'pink',0),text('p',50,83,'4 by 4',9),text('q',121,83,'7 by 1',9)],options:[{t:'No, 16 cm² and 7 cm²',ok:true},{t:'Yes, same edge same area',why:'Count the squares inside each one.'},{t:'Yes, both use 16 squares',why:'16 is the walk round. How many squares are in the strip?'}],after:'The same edge can hold very different insides.',hint:'Count inside squares.'},
  {k:'many',say:'Tap every sentence about a 7 cm square that is true.',cards:['area 49 cm²','perimeter 28 cm','area 28 cm²','perimeter 49 cm','perimeter 14 cm'],ok:[0,1],wrong:{2:'28 is the walk round: 4 sides of 7.',3:'49 is the squares inside, not the walk.',4:'14 is only two sides.'},after:'7 × 7 = 49 cm² inside, and 4 × 7 = 28 cm round.',hint:'Inside multiplies. Round adds four sides.'},
  {k:'type',story:'A garden bed is 12 m by 3 m. It needs a fence all round.',say:'How many metres of fence?',pic:plain(12,3,9,'12 m','3 m'),answer:'30',unit:'m',wrong:{'36':'That is the soil area. A fence goes round the edge.','15':'The fence needs all four sides.'},then:card(12,3,9,0,30,false),after:'12 + 3 + 12 + 3 = 30 m.',hint:'Fence means perimeter.'},
  {k:'type',story:'The same 12 m by 3 m bed is covered with grass.',say:'How much grass, in m²?',pic:plain(12,3,9,'12 m','3 m'),answer:'36',unit:'m²',wrong:{'30':'That is the fence. Grass covers the inside.','15':'Multiply, do not add.'},then:card(12,3,9,36,0,false),after:'12 × 3 = 36 m² of grass.',hint:'Grass covers the inside.'},
 ],
 film:{scenes:[
  {say:'Ben has a frame, six by four. He wants a photo inside and ribbon round it.',pic:plain(6,4,13)},
  {say:'The photo covers the inside. We count it in squares.',pic:card(6,4,13,0,0),then:card(6,4,13,6,0)},
  {say:'Row after row. Four rows of six squares.',pic:card(6,4,13,6,0),then:named(card(6,4,13,24,0),'area 24 cm²')},
  {say:'Now the ribbon. It goes round the edge. How long should it be?',pic:card(6,4,13,24,0),ask:{options:['20 cm','24 cm','10 cm'],ok:0,no:{1:'That is the number of squares inside. Ribbon follows the edge.',2:'Ten goes round only two sides.'}}},
  {say:'Six, four, six, four. Twenty centimetres of ribbon.',pic:card(6,4,13,24,0),then:named(card(6,4,13,24,20),'perimeter 20 cm','red')},
  {say:'Now a long thin frame, nine by one. It uses the same ribbon.',pic:thin('perimeter 20 cm','red')},
  {say:'So does it hold the same size photo?',pic:thin('perimeter 20 cm','red'),ask:{options:['No, smaller','Yes, the same'],ok:0,no:{1:'Count the squares inside this thin one.'}}},
  {say:'Only nine squares. Same edge, much smaller inside.',pic:card(9,1,12,9,20),then:thin('area 9 cm²')},
  {say:'Inside is area, in square centimetres. Around is perimeter, in centimetres.',pic:card(6,4,13,0,0,false),then:[...card(6,4,13,24,20,false),text('a',80,10,'around: cm',9,'red'),text('b',80,78,'inside: cm²',9,'orange')]},
 ]},
};
export default lesson;
