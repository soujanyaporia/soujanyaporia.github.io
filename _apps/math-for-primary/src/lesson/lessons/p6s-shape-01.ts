import {box,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {at,dir,lab,mark,seg,shape,ticks,type P} from './shared-angles';

/**
 * Angles in joined shapes. The idea: joined shapes share sides, so equal sides travel from one shape to the next.
 * What children get wrong: at a shared corner they always add, even when the second shape lies inside the first.
 */
const SI=64,SO=44;
/** Square ABCD with an equal-sided triangle BEC on its bottom side, inside (up) or outside (down). */
const pts=(out:boolean):{A:P;B:P;C:P;D:P;E:P}=>{const S=out?SO:SI,top=out?45-(S*1.866)/2:45-S/2,x=80-S/2,y=top+S;return {A:[x,top],B:[x,y],C:[x+S,y],D:[x+S,top],E:[80,out?y+S*.866:y-S*.866]};};
const name=(id:string,p:P,t:string,dx:number,dy:number)=>text(id,p[0]+dx,p[1]+dy+2.5,t,7,'ink');
const names=(out:boolean):Picture=>{const q=pts(out);return [name('nA',q.A,'A',-5,0),name('nB',q.B,'B',-5,out?0:2),name('nC',q.C,'C',5,out?0:2),name('nD',q.D,'D',5,0),name('nE',q.E,'E',out?-6:0,out?-1:-5)];};
const turn=(v:P,p:P,q:P):[number,number]=>{const a=dir(v,p),b=dir(v,q),s=(b-a+360)%360;return s<=180?[a,a+s]:[b,b+360-s];};
/** An angle mark at v between the sides to p and q. */
const ang=(id:string,v:P,p:P,q:P,t:string,fill:Paint,r=9,far=17):Picture=>{const [a,b]=turn(v,p,q);return [mark(id+'m',v[0],v[1],r,a,b,fill),...(t?[lab(id+'t',v[0],v[1],far,(a+b)/2,t,7,fill)]:[])];};
interface Show {line?:boolean;marks?:boolean;abe?:string;ebc?:string;bae?:string;aeb?:string}
const fig=(out:boolean,o:Show={}):Picture=>{const q=pts(out);return [...shape('sq',[q.A,q.B,q.C,q.D],'sky'),...shape('tr',[q.B,q.E,q.C],'yellow'),...(o.line?[seg('AE',q.A,q.E,'red',1.3)]:[]),
 ...(o.marks?[...ticks('t1',q.A,q.B),...ticks('t2',q.B,q.C),...ticks('t3',q.B,q.E),...ticks('t4',q.C,q.E)]:[]),
 ...(o.ebc?ang('ebc',q.B,q.E,q.C,o.ebc,'purple',8,15):[]),...(o.abe?ang('abe',q.B,q.A,q.E,o.abe,'orange',out?11:13,out?20:25):[]),
 ...(o.bae?[...ang('bae',q.A,q.B,q.E,'','blue',out?14:13),out?lab('baet',q.A[0],q.A[1],27,277,o.bae,7,'blue'):text('baet',q.A[0]-10,q.A[1]+14,o.bae,7,'blue')]:[]),...(o.aeb?ang('aeb',q.E,q.A,q.B,o.aeb,'blue',out?14:9,out?27:15):[]),...names(out)];};
/** Triangle on side BC, its bottom corners opened to v. */
const grow=(v:number):Picture=>{const q=pts(false),h=SI/2*Math.tan(v*Math.PI/180),E:P=[80,q.B[1]-h];return [...shape('sq',[q.A,q.B,q.C,q.D],'sky'),...shape('tr',[q.B,E,q.C],'yellow'),...ang('ebc',q.B,E,q.C,`${v}°`,'purple',8,15),...ang('abe',q.B,q.A,E,`${90-v}°`,'orange',13,25),text('s',80,86,`base 8 cm, slant side ${Math.round(4/Math.cos(v*Math.PI/180)*10)/10} cm`,7)];};
/** An equal-sided triangle under a rhombus whose bottom left corner is a degrees. */
const R=40,rh=(a:number)=>{const h=R*Math.sin(a*Math.PI/180),th=R*.866,y=45-(th+h)/2+h,x=80-(R+R*Math.cos(a*Math.PI/180))/2,B:P=[x,y],C:P=[x+R,y];return {A:at(x,y,R,a),B,C,D:at(x+R,y,R,a),E:at(x,y,R,-60)};};
const combo=(a:number,o:{big?:string;a1?:string;a2?:string;line?:boolean}):Picture=>{const q=rh(a);return [...shape('rh',[q.B,q.C,q.D,q.A],'lime'),...shape('et',[q.B,q.E,q.C],'yellow'),...ticks('r1',q.B,q.A),...ticks('r2',q.A,q.D),...ticks('r3',q.D,q.C),...ticks('r4',q.B,q.C),...ticks('r5',q.B,q.E),...ticks('r6',q.C,q.E),
 ...(o.line?[seg('AE',q.A,q.E,'red',1.3)]:[]),...ang('top',q.B,q.C,q.A,`${a}°`,'orange',7,19),...(o.big?[...ang('big',q.B,q.E,q.A,'','purple',11),lab('bigt',q.B[0],q.B[1],23,-22,o.big,7,'purple')]:[]),
 ...(o.a1?ang('a1',q.A,q.B,q.E,o.a1,'blue',11,16):[]),...(o.a2?ang('a2',q.E,q.A,q.B,o.a2,'blue',11,15):[]),
 name('nA',q.A,'A',-4,-3),name('nB',q.B,'B',-6,0),name('nC',q.C,'C',5,2),name('nD',q.D,'D',5,-2),name('nE',q.E,'E',-5,2)];};
/** Two square tiles and an equal-sided tile meeting at one point. */
const tiles=(t:string):Picture=>{const O:P=[80,48],s=32,p=(a:number,l=s)=>at(O[0],O[1],l,a),d=s*Math.SQRT2;return [...shape('s1',[O,p(0),p(45,d),p(90)],'sky'),...shape('s2',[O,p(90),p(135,d),p(180)],'sky'),...shape('t1',[O,p(240),p(300)],'yellow'),mark('gm',O[0],O[1],11,300,360,'orange'),lab('gt',O[0],O[1],21,330,t,8,'orange')];};
const card=(id:string,x:number,y:number,t:string)=>box(id,x,y,66,13,'white',t,{line:true,size:6.5});

const lesson:FlowLesson={
 can:'find angles where shapes are joined, by following the equal sides',
 beats:[
  {k:'slide',say:'Open the triangle until all its sides are equal.',min:30,max:65,step:5,start:40,goal:60,pic:grow,off:v=>v<60?'The slant sides are shorter than the base. Open more.':'The slant sides are longer than the base. Close a little.',then:fig(false,{marks:true,ebc:'60°',abe:'30°'}),after:'Equal sides give 60°. The square corner keeps 90° − 60° = 30°.',hint:'Make the slant side 8 cm, like the base.'},
  {k:'drag',say:'ABCD is a square. Drag every side that equals AB.',pic:[...fig(false,{line:true}).map(s=>({...s,x:s.x-32,...('x2' in s?{x2:s.x2-32}:{})})),box('z',128,62,54,50,'pale','',{flat:true,line:true}),text('zt',128,32,'equal to AB',7),...['BC','AE','BE','EC'].map((t,i)=>box('s'+t,114+i%2*28,9+Math.floor(i/2)*11,24,10,'white',t,{line:true,size:7}))],move:['sBC','sAE','sBE','sEC'],into:{z:['sBC','sBE','sEC']},wrong:'AE is the new red line, not a side of either shape. BC is shared.',then:fig(false,{line:true,marks:true}),after:'BC is shared, so AB, BC, BE and EC are all equal.',hint:'Start with the square, then use the triangle.'},
  {k:'choose',story:'Kavya says angle ABE is 90° + 60° = 150°.',say:'What went wrong?',pic:fig(false,{marks:true,abe:'?'}),options:[{t:'The triangle is inside, so subtract',ok:true},{t:'Nothing, it is 150°',why:'Look at the orange angle. Is it wider than a square corner?'},{t:'She should add 90° and 90°',why:'The triangle corner is 60°, not 90°.'}],then:fig(false,{marks:true,ebc:'60°',abe:'30°'}),after:'Inside the square: 90° − 60° = 30°.',hint:'Is the orange angle bigger or smaller than the square corner?'},
  {k:'type',say:'AB = BE, and angle ABE is 30°. Find angle BAE.',pic:fig(false,{line:true,marks:true,abe:'30°',bae:'?'}),answer:'75',wrong:{'150':'That is both equal angles together. Share it.','60':'Triangle ABE is not equal-sided: its angle at B is 30°.','30':'30° is at B. The two equal angles are at A and E.'},then:fig(false,{line:true,marks:true,abe:'30°',bae:'75°',aeb:'75°'}),after:'(180° − 30°) ÷ 2 = 75°.',hint:'Two sides of triangle ABE are equal.'},
  {k:'type',say:'Now the triangle is outside. Find angle ABE.',pic:fig(true,{marks:true,abe:'?'}),answer:'150',wrong:{'30':'That was for the triangle inside. Now they sit side by side.','210':'Take the angle inside the shapes, the orange one.'},then:fig(true,{marks:true,abe:'150°'}),after:'Side by side, the corners add: 90° + 60° = 150°.',hint:'Add the square corner and the triangle corner.'},
  {k:'type',say:'Triangle outside. Angle ABE is 150°. Find angle AEB.',pic:fig(true,{line:true,marks:true,abe:'150°',aeb:'?'}),answer:'15',wrong:{'30':'That is both equal angles together. Share it.','75':'75° was for the triangle inside. Use 150° now.'},then:fig(true,{line:true,marks:true,abe:'150°',bae:'15°',aeb:'15°'}),after:'(180° − 150°) ÷ 2 = 15°.',hint:'AB = BE again.'},
  {k:'type',say:'A rhombus and an equal-sided triangle. Find angle ABE.',pic:combo(70,{big:'?'}),answer:'130',wrong:{'10':'They sit side by side, so add.','150':'This corner of the rhombus is 70°, not a square corner.','170':'The rhombus corner at B is 70°, not 110°.'},then:combo(70,{big:'130°'}),after:'70° + 60° = 130°.',hint:'The triangle gives 60°.'},
  {k:'type',say:'All the marked sides are equal. Find angle BAE.',pic:combo(70,{big:'130°',line:true,a1:'?'}),answer:'25',wrong:{'50':'Share 50° between the two equal angles.','65':'Take the whole 130° from 180° first.'},then:combo(70,{big:'130°',line:true,a1:'25°',a2:'25°'}),after:'AB = BE, so (180° − 130°) ÷ 2 = 25°.',hint:'Triangle ABE has two equal sides.'},
  {k:'drag',say:'Drag each fact onto the shape that always has it.',pic:[box('z1',42,66,70,40,'sky','',{flat:true,line:true}),box('z2',118,66,70,40,'lime','',{flat:true,line:true}),text('h1',42,42,'square',9),text('h2',118,42,'rhombus, any lean',8),card('a',35,9,'4 square corners'),card('b',125,9,'facing angles equal'),card('c',80,25,'4 sides equal')],move:['a','b','c'],into:{z1:['a','c'],z2:['b']},wrong:'A leaning rhombus has no square corners. Put the shared side fact with the square.',after:'Only the square promises 90°. A rhombus promises equal facing angles.',hint:'Think of a rhombus pushed over.'},
  {k:'type',story:'Two square tiles and an equal-sided triangle tile meet at one point.',say:'The two gaps are equal. How big is one?',pic:tiles('?'),answer:'60',wrong:{'120':'That is both gaps together. They are equal.','240':'That is what the tiles cover. The gap is the rest of 360°.'},then:tiles('60°'),after:'360° − 90° − 90° − 60° = 120°, in two equal gaps of 60°.',hint:'A full turn is 360°. There are two gaps.'},
 ],
 film:{scenes:[
  {say:'Here is a square, A B C D. All four sides are equal.',pic:fig(false).filter(s=>!/^(tr|nE)/.test(s.id)),then:[...fig(false).filter(s=>!/^(tr|nE)/.test(s.id)),...ticks('t1',pts(false).A,pts(false).B),...ticks('t2',pts(false).B,pts(false).C)]},
  {say:'A triangle with equal sides sits inside, on the side B C.',pic:fig(false),then:fig(false,{marks:true})},
  {say:'The square corner at B is ninety degrees. How big is angle A B E?',pic:fig(false,{marks:true,ebc:'60°',abe:'?'}),ask:{options:['30°','150°','60°'],ok:0,no:{1:'The triangle is inside the corner. It cannot make it bigger.',2:'Sixty is the triangle corner. What is left over?'}}},
  {say:'Thirty. The triangle takes sixty of the ninety.',pic:fig(false,{marks:true,ebc:'60°',abe:'?'}),then:fig(false,{marks:true,ebc:'60°',abe:'30°'})},
  {say:'Look at the line A E. A B and B E are both equal to B C.',pic:fig(false,{marks:true,abe:'30°'}),then:fig(false,{line:true,marks:true,abe:'30°'})},
  {say:'So the other two angles of triangle A B E are equal. How big is each?',pic:fig(false,{line:true,marks:true,abe:'30°',bae:'?',aeb:'?'}),ask:{options:['75°','60°'],ok:0,no:{1:'Two sixties and thirty make only one hundred and fifty.'}}},
  {say:'Seventy five each, because one hundred and fifty is shared by two.',pic:fig(false,{line:true,marks:true,abe:'30°',bae:'?',aeb:'?'}),then:fig(false,{line:true,marks:true,abe:'30°',bae:'75°',aeb:'75°'})},
  {say:'Now flip the triangle outside. The two corners at B add up.',pic:fig(false,{marks:true}),then:fig(true,{marks:true})},
  {say:'Ninety and sixty make one hundred and fifty.',pic:fig(true,{marks:true}),then:fig(true,{marks:true,abe:'150°'})},
  {say:'Remember: start with the shape you know, then follow the equal sides.',pic:fig(true,{marks:true,abe:'150°'}),then:fig(false,{marks:true,abe:'30°'})},
 ]},
};
export default lesson;
