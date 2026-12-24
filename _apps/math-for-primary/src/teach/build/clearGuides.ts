import type {RevealStep,Tool} from '../model';
import type {FigureItem,Pt} from '../../primary/library/figure';
import type {PlanEntry} from './plan';
import type {VisualGuide} from './guides';
import {ownLesson} from '../own';

/**
 * Picture walkthroughs written for one lesson each, where the topic's general walkthrough showed a
 * neighbouring idea and left out the step this lesson is about. Every frame's text is also narrated:
 * after a change, record it again (see README, “Narration”).
 */
const f=(text:string,tool:Tool,math?:string):RevealStep=>({text,tool,...(math?{math}:{})});
const draw=(label:string,items:FigureItem[]):Tool=>({kind:'diagram',picture:{type:'figure',label,items},caption:label});
const list=(headers:string[],rows:string[][],caption:string):Tool=>({kind:'table',headers,rows,caption});
const rect=(x:number,y:number,w:number,h:number):Pt[]=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const grid=(n:number):FigureItem[]=>[...Array.from({length:n-1},(_,i):FigureItem=>({k:'line',p:[[i+1,0],[i+1,n]],thin:true})),...Array.from({length:n-1},(_,i):FigureItem=>({k:'line',p:[[0,i+1],[n,i+1]],thin:true}))];
const slab=(n:number):FigureItem[]=>{const s=.5;return [{k:'poly',p:rect(0,0,n,n),fill:'c'},...grid(n),{k:'poly',p:[[0,n],[n*s,n+n*s],[n+n*s,n+n*s],[n,n]],fill:'a'},{k:'poly',p:[[n,0],[n+n*s,n*s],[n+n*s,n+n*s],[n,n]],fill:'b'}];};
const leaning:Pt[]=[[0,0],[8,0],[10.5,5],[2.5,5]],even:Pt[]=[[0,0],[6,0],[9,5.2],[3,5.2]],bridge:Pt[]=[[0,0],[10,0],[7.5,5],[2.5,5]];
const sameWay=(p:Pt[]):FigureItem[]=>[{k:'parallel',a:p[0],b:p[1]},{k:'parallel',a:p[3],b:p[2]}];
const otherWay=(p:Pt[]):FigureItem[]=>[{k:'parallel',a:p[0],b:p[3],n:2},{k:'parallel',a:p[1],b:p[2],n:2}];

const house=(more:FigureItem[]):FigureItem[]=>[{k:'outline',start:[0,0],to:[{p:[14,0]},{p:[14,10]},{p:[0,10],r:7}],fill:'c'},{k:'line',p:[[0,10],[14,10]],dash:true},{k:'side',a:[0,0],b:[14,0],t:'14 cm',flip:true},...more];

const GUIDES:Record<string,VisualGuide>={
 'p6s-vol-03':{title:'Work back to the edge',setup:'A square has an area of 25 cm². How long is each side?',frames:[
  f('A square has an area of 25 square centimetres. All its sides are the same length.',draw('A square with area 25 square centimetres. The side is not known.',[{k:'poly',p:rect(0,0,5,5),fill:'c'},{k:'text',at:[2.5,2.5],t:'25 cm²'},{k:'side',a:[0,0],b:[5,0],t:'?',flip:true}])),
  f('Which number times itself makes 25? Five rows of five make 25, so each side is 5 centimetres. Five is the square root of 25.',draw('A square of 5 rows with 5 small squares in each.',[{k:'poly',p:rect(0,0,5,5),fill:'c'},...grid(5),{k:'side',a:[0,0],b:[5,0],t:'5 cm',flip:true}]),'5 × 5 = 25'),
  f('A cube has a volume of 64 cubic centimetres. Its length, breadth and height are all the same.',draw('A cube with volume 64 cubic centimetres. The edge is not known.',[...slab(4),{k:'side',a:[0,0],b:[4,0],t:'?',flip:true}])),
  f('Now use one number three times. Four times four makes one layer of 16. Four layers make 64. The edge is 4 centimetres, the cube root of 64.',draw('A cube with every edge 4 centimetres.',[...slab(4),{k:'side',a:[0,0],b:[4,0],t:'4 cm',flip:true}]),'4 × 4 × 4 = 64')]},
 'p6s-circle-03':{title:'Split it into shapes you know',setup:'A rectangle has a semicircle on top. How do we find its area and its perimeter?',frames:[
  f('This figure is a rectangle with a semicircle on top. The dashed line shows where they join.',draw('A rectangle 14 cm wide and 10 cm high with a semicircle of diameter 14 cm on top.',house([])),undefined),
  f('For the area, find each part and add. The rectangle is 14 times 10, which is 140. The semicircle has a radius of 7, so its area is 77.',draw('The rectangle has area 140 square centimetres and the semicircle has area 77 square centimetres.',house([{k:'text',at:[7,5],t:'140 cm²'},{k:'text',at:[7,12.5],t:'77 cm²'}])),'140 + 77 = 217 cm²'),
  f('For the perimeter, walk around the outside only. The dashed line is inside, so leave it out.',draw('The outside edge has two sides of 10 cm, a bottom of 14 cm and a curve of 22 cm.',house([{k:'side',a:[0,0],b:[0,10],t:'10 cm'},{k:'side',a:[14,10],b:[14,0],t:'10 cm'},{k:'text',at:[7,18.3],t:'22 cm'}]))),
  f('The curve is half of a circle: 22. Add the two sides of 10 and the bottom of 14. The perimeter is 56 centimetres.',list(['Outside edge','Length'],[['curve','22 cm'],['two sides','10 cm + 10 cm'],['bottom','14 cm']],'Count each outside edge once'),'22 + 10 + 10 + 14 = 56 cm')]},
 'p5s-shape-02':{title:'Which sides are parallel?',setup:'A parallelogram, a rhombus and a trapezium each have four sides. What makes each one special?',frames:[
  f('This is a parallelogram. The arrows show which sides are parallel. Both pairs of opposite sides are parallel, and opposite sides are equal.',draw('A parallelogram. Opposite sides are parallel.',[{k:'poly',p:leaning,fill:'a'},...sameWay(leaning),...otherWay(leaning)])),
  f('Its opposite angles are equal. Two angles next to each other make 180 degrees.',draw('A parallelogram with angles 63, 117, 63 and 117 degrees.',[{k:'poly',p:leaning,fill:'a'},{k:'angle',at:leaning[0],a:leaning[1],b:leaning[3],t:'63°'},{k:'angle',at:leaning[1],a:leaning[0],b:leaning[2],t:'117°'},{k:'angle',at:leaning[2],a:leaning[1],b:leaning[3],t:'63°'},{k:'angle',at:leaning[3],a:leaning[0],b:leaning[2],t:'117°'}]),'63° + 117° = 180°'),
  f('A rhombus is a parallelogram with four equal sides. The small marks show equal sides.',draw('A rhombus with four equal sides.',[{k:'poly',p:even,fill:'c'},...even.map((p,i):FigureItem=>({k:'equal',a:p,b:even[(i+1)%4]}))])),
  f('A trapezium has a pair of parallel sides. The other two sides may lean in different ways.',draw('A trapezium. Only the top and the bottom are parallel.',[{k:'poly',p:bridge,fill:'b'},...sameWay(bridge)]))]},
 'p3s-as-02':{title:'Jump the tens, then the ones',setup:'What is 46 + 23? Work it out in your head.',frames:[
  f('We want to add 46 and 23 in our heads. Start at 46.',{kind:'line',min:40,max:75,start:46,jumps:[],step:5}),
  f('Split 23 into 20 and 3. Add the tens first. 46 and 20 make 66. The ones have not changed.',{kind:'line',min:40,max:75,start:46,jumps:[20],step:5},'46 + 20 = 66'),
  f('Now add the 3 ones. 66 and 3 make 69.',{kind:'line',min:40,max:75,start:46,jumps:[20,3],step:5},'66 + 3 = 69'),
  f('Taking away works the same way. For 69 take away 23, go back 20, then go back 3.',{kind:'line',min:40,max:75,start:69,jumps:[-20,-3],step:5},'69 − 20 − 3 = 46')]},
 'p3s-md-01':{title:'Use a fact you know',setup:'What is 7 × 6? You already know 5 × 6.',frames:[
  f('We want 7 rows of 6. That is a new fact.',{kind:'array',rows:7,cols:6}),
  f('Start with a fact you know. 5 rows of 6 make 30.',{kind:'array',rows:5,cols:6},'5 × 6 = 30'),
  f('There are 2 more rows. 2 rows of 6 make 12.',{kind:'array',rows:2,cols:6},'2 × 6 = 12'),
  f('Join the two parts. 30 and 12 make 42, so 7 times 6 is 42.',{kind:'bar',whole:42,parts:[30,12],labels:['5 rows of 6','2 rows of 6']},'7 × 6 = 30 + 12 = 42')]},
 'p1s-wn-03':{title:'Say it, then write it',setup:'How do we write thirty-two in numbers?',frames:[
  f('Listen: thirty-two. The name has two parts, thirty and two.',list(['Part of the name'],[['thirty'],['two']],'The number name in two parts')),
  f('Thirty is 3 tens. Write 3 in the tens place.',list(['Tens','Ones'],[['3','']],'3 tens')),
  f('Two is 2 ones. Write 2 in the ones place. Thirty-two is 32.',list(['Tens','Ones'],[['3','2']],'3 tens and 2 ones'),'thirty-two = 32'),
  f('Now try thirty by itself. There are 3 tens and no ones, so write 0 in the ones place.',list(['Tens','Ones'],[['3','0']],'3 tens and 0 ones'),'thirty = 30')]},
 'p2s-wn-03':{title:'Say the hundreds first',setup:'How do we say 302 in words?',frames:[
  f('Look at 302. Read the hundreds first: three hundred.',list(['Hundreds','Tens','Ones'],[['3','0','2']],'3 hundreds, 0 tens and 2 ones')),
  f('There are no tens and 2 ones. Say “and”, then say the rest: three hundred and two.',list(['Part of the number','What we say'],[['300','three hundred'],['2','and two']],'Join the parts with “and”'),'302 = three hundred and two'),
  f('Now go the other way. Four hundred and fifteen is 4 hundreds, 1 ten and 5 ones. Write 415.',list(['Hundreds','Tens','Ones'],[['4','1','5']],'4 hundreds, 1 ten and 5 ones'),'four hundred and fifteen = 415')]},
 'p5s-pct-04':{title:'Take some off, or add some on?',setup:'A discount, GST and interest are all percentages. What happens to the money each time?',frames:[
  f('A bag costs $80. A 25% discount is taken off the price. 25% of $80 is $20.',{kind:'percent',whole:80,percent:25,unit:'$',step:5},'25% of $80 = $20'),
  f('Take the $20 off. The sale price is $60.',{kind:'bar',whole:80,parts:[20,60],labels:['discount','sale price']},'$80 − $20 = $60'),
  f('GST is added on. A shop charges $100 before GST. With 9% GST you pay $9 more, which is $109.',{kind:'bar',whole:109,parts:[100,9],labels:['price','GST']},'$100 + $9 = $109'),
  f('Interest is extra money from a bank. If you keep $100 for a year at 2% interest, the bank pays you $2.',{kind:'bar',whole:102,parts:[100,2],labels:['your money','interest']},'2% of $100 = $2')]},
 'p2s-md-04':{title:'One picture, four facts',setup:'Look at 3 rows of 4 counters. How many facts can we find?',frames:[
  f('Here are 3 rows of 4 counters. There are 12 counters.',{kind:'array',rows:3,cols:4},'3 × 4 = 12'),
  f('Turn the picture. Now there are 4 rows of 3. There are still 12 counters.',{kind:'array',rows:4,cols:3},'4 × 3 = 12'),
  f('Share the 12 counters into 3 equal rows. Each row gets 4.',{kind:'groups',groups:3,size:4},'12 ÷ 3 = 4'),
  f('Share the 12 counters into 4 equal rows. Each row gets 3. These four facts are one family.',{kind:'groups',groups:4,size:3},'12 ÷ 4 = 3')]},
 'p3s-measure-01':{title:'Small units and big units',setup:'When do we use kilometres? When do we use millilitres?',frames:[
  f('We measure a short walk in metres. For a long way, such as a bus ride, we use kilometres.',list(['What we measure','Unit'],[['a short walk','metres (m)'],['a bus ride','kilometres (km)']],'Choose a unit that fits the distance')),
  f('1 kilometre is the same as 1000 metres.',{kind:'bar',whole:1000,parts:[500,500],labels:['500 m','500 m']},'1 km = 1000 m'),
  f('A big bottle holds about 1 litre. For a small amount, such as a spoon of medicine, we use millilitres.',list(['What we measure','Unit'],[['a big bottle of water','litres (ℓ)'],['a spoon of medicine','millilitres (ml)']],'Choose a unit that fits the amount')),
  f('1 litre is the same as 1000 millilitres. Two half-litre bottles, 500 millilitres each, fill 1 litre.',{kind:'bar',whole:1000,parts:[500,500],labels:['500 ml','500 ml']},'1 ℓ = 1000 ml')]},
 'p4s-md-02':{title:'Multiply by the ones, then by the tens',setup:'What is 23 × 14? Split 14 into 10 and 4.',frames:[
  f('We want 23 times 14. Split 14 into 10 and 4, because those are easy to multiply by.',{kind:'bar',whole:14,parts:[10,4],labels:['10','4']},'14 = 10 + 4'),
  f('First multiply by the 4 ones. 23 times 4 is 92.',draw('A rectangle 23 long. The top strip is 4 wide and holds 92.',[{k:'poly',p:rect(0,0,23,10)},{k:'poly',p:rect(0,10,23,4),fill:'b'},{k:'text',at:[11.5,12],t:'23 × 4 = 92'},{k:'side',a:[0,10],b:[0,14],t:'4'},{k:'side',a:[0,14],b:[23,14],t:'23'}]),'23 × 4 = 92'),
  f('Then multiply by the 1 ten. 23 times 10 is 230.',draw('A rectangle 23 long. The big part is 10 wide and holds 230.',[{k:'poly',p:rect(0,0,23,10),fill:'c'},{k:'poly',p:rect(0,10,23,4),fill:'b'},{k:'text',at:[11.5,5],t:'23 × 10 = 230'},{k:'text',at:[11.5,12],t:'92'},{k:'side',a:[0,0],b:[0,10],t:'10'},{k:'side',a:[0,10],b:[0,14],t:'4'},{k:'side',a:[0,14],b:[23,14],t:'23'}]),'23 × 10 = 230'),
  f('Add the two parts. 92 and 230 make 322.',{kind:'bar',whole:322,parts:[92,230],labels:['× 4','× 10']},'23 × 14 = 92 + 230 = 322')]},
 'p4s-frac-04':{title:'Find a size both can share',setup:'What is 1/2 + 1/3? The pieces are different sizes.',frames:[
  f('We want to add one half and one third. The pieces are different sizes, so we cannot count them together yet.',{kind:'fractions',denominators:[2,3],shaded:[1,1]}),
  f('Count up in twos: 2, 4, 6. Count up in threes: 3, 6. Both reach 6, so cut both strips into sixths.',{kind:'fractions',denominators:[6,6],shaded:[3,2]},'1/2 = 3/6 and 1/3 = 2/6'),
  f('Now every piece is a sixth. Three sixths and two sixths make five sixths.',{kind:'fractions',denominators:[6],shaded:[5]},'3/6 + 2/6 = 5/6'),
  f('Taking away works the same way. Five sixths take away two sixths leaves three sixths, which is one half.',{kind:'fractions',denominators:[6],shaded:[3]},'5/6 − 2/6 = 3/6 = 1/2')]},
};
export const CLEAR_GUIDES=Object.keys(GUIDES);
export const clearGuide=(p:PlanEntry):VisualGuide|undefined=>ownLesson(p.id)?.guide??GUIDES[p.id];
