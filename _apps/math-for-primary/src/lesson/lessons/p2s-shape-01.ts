import {box,brace,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';
import {shape,type Kind} from './shared-things';

/**
 * Shape patterns. The idea: find the small group that repeats, then say it again and again.
 * What children get wrong: copying only the last piece, or watching the shape and forgetting colour, size or turn.
 */
type Bit=[Kind,Paint,number?,number?];
const X=(i:number,n:number)=>80+(i-(n-1)/2)*Math.min(24,150/n);
const piece=(id:string,[k,f,s=18,r=0]:Bit,x:number,y=45,most=24):Shape=>shape(id,k,x,y,Math.min(s,most),f,r);
/** A pattern of n places, showing the first `shown`; the empty places get a ? box. */
const run=(unit:Bit[],shown:number,n:number,y=45,hot=false):Picture=>[...Array.from({length:shown},(_,i)=>piece(`p${i}`,unit[i%unit.length],X(i,n),y,Math.min(24,150/n)*.82)),...Array.from({length:n-shown},(_,i)=>box(`h${i}`,X(shown+i,n),y,Math.min(19,150/n-2),19,'pale','?',{size:10,flat:true,line:true})),...(hot?[brace('br',X(0,n)-11,X(unit.length-1,n)+11,y+15,'repeats')]:[])];
const ab:Bit[]=[['circle','pink'],['square','sky']],aab:Bit[]=[['circle','pink'],['circle','pink'],['square','sky']],big:Bit[]=[['tri','yellow',22],['tri','yellow',12],['tri','yellow',12]],turn:Bit[]=[['tri','lime',20,0],['tri','lime',20,90],['tri','lime',20,180],['tri','lime',20,270]],two:Bit[]=[['square','orange'],['tri','purple'],['circle','teal']];
/** Choices drawn under the pattern. */
const picks=(list:Bit[],y=75):Picture=>list.map((b,i)=>piece(`c${i}`,b,48+i*32,y));
const lesson:FlowLesson={
 can:'find the part that repeats and keep the pattern going',
 beats:[
  {k:'slide',say:'Slide to carry on the pattern.',min:2,max:6,start:2,goal:6,pic:v=>run(ab,v,6),off:()=>'Keep going to the end.',after:'Circle, square. That pair comes again and again.',then:run(ab,6,6,45,true),hint:'Slide all the way.'},
  {k:'tap',say:'What comes next? Tap it.',pic:[...run(ab,4,5,32),...picks([['square','sky'],['circle','pink'],['tri','yellow']])],hit:['c0','c1','c2'],ok:['c1'],wrong:{c0:'A square was just before. What comes after a square?',c2:'There are no triangles in this pattern.'},then:run(ab,5,5,45,true),after:'After a square comes a circle again.',hint:'Say it aloud: circle, square…'},
  {k:'choose',story:'Sara says blue comes next because it came after pink before.',say:'What comes next: pink, pink, blue, pink…?',pic:run(aab,4,6),options:[{t:'Pink',ok:true},{t:'Blue',why:'Blue comes after TWO pinks. How many pinks since the last blue?'}],then:run(aab,6,6,45,true),after:'The group is pink, pink, blue.',hint:'Find the repeating group first.'},
  {k:'choose',say:'How many shapes are in the repeating group?',pic:run(two,7,7),options:[{t:'3',ok:true},{t:'2',why:'Where does the first shape come back?'},{t:'7',why:'That is all the shapes. Find the part that repeats.'}],then:run(two,7,7,45,true),after:'Square, triangle, circle, then it starts again.',hint:'Find the next square.'},
  {k:'tap',say:'Big, small, small. Tap what comes next.',pic:[...run(big,6,7,32),...picks([['tri','yellow',12],['tri','yellow',22],['square','yellow']])],hit:['c0','c1','c2'],ok:['c1'],wrong:{c0:'Two small ones have just gone by.',c2:'The shape stays a triangle.'},then:run(big,7,7,45,true),after:'After small, small comes big.',hint:'Watch the size.'},
  {k:'choose',say:'The triangle keeps turning. Which way next?',pic:[...run(turn,5,6,32),...picks([['tri','lime',20,90],['tri','lime',20,0],['tri','lime',20,180]])],options:[{t:'Left shape',ok:true},{t:'Middle shape',why:'That came one step before. Keep turning.'},{t:'Right shape',why:'That skips a turn.'}],then:run(turn,6,6),after:'Each step makes the same turn.',hint:'Which way does the point turn?'},
  {k:'choose',say:'Colour and shape both change. What is next?',pic:run([['square','pink'],['circle','sky']],4,5),options:[{t:'Pink square',ok:true},{t:'Blue square',why:'The squares are always pink.'},{t:'Pink circle',why:'The next shape after a circle is a square.'}],then:run([['square','pink'],['circle','sky']],5,5),after:'Check shape AND colour.',hint:'Look at both.'},
  {k:'type',say:'Pink, pink, blue repeats. How many pinks in 9 shapes?',pic:run(aab,9,9),answer:'6',wrong:{'3':'That is how many blues.','2':'That is just one group.','9':'Do not count the blues.'},after:'3 groups, each with 2 pinks.',hint:'Count the groups of 3.'},
  {k:'choose',say:'Which is a pattern that repeats?',pic:[...run(ab,6,6,30).map(s=>({...s,id:`a${s.id}`})),text('A',80,50,'A',9),...run([['tri','yellow'],['square','sky'],['circle','pink'],['square','sky'],['square','sky'],['tri','yellow']],6,6,64).map(s=>({...s,id:`b${s.id}`})),text('B',80,83,'B',9)],options:[{t:'A',ok:true},{t:'B',why:'Can you find one group that comes back again and again?'}],after:'A says circle, square, over and over.',hint:'Look for the group.'},
 ],
 film:{scenes:[
  {say:'Mei is threading beads for a necklace. What comes next?',pic:run(two,4,7)},
  {say:'Look for a group that comes again.',pic:run(two,4,7),then:run(two,4,7,45,true)},
  {say:'Square, triangle, circle. Then square again.',pic:run(two,4,7,45,true)},
  {say:'So what comes after the fourth bead?',pic:run(two,4,7,45,true),ask:{options:['Triangle','Square','Circle'],ok:0,no:{1:'The square is the one just shown.',2:'The circle comes after the triangle.'}}},
  {say:'Triangle, then circle. The group keeps going.',pic:run(two,4,7,45,true),then:run(two,7,7,45,true)},
  {say:'Now pink, pink, blue. A pattern can have two the same.',pic:run(aab,5,7),then:run(aab,5,7,45,true)},
  {say:'What comes next?',pic:run(aab,5,7),ask:{options:['Blue','Pink'],ok:0,no:{1:'Count the pinks since the last blue.'}}},
  {say:'Blue, because two pinks have just gone by.',pic:run(aab,5,7),then:run(aab,7,7)},
  {say:'Remember. Find the group, then say it again.',pic:run(turn,4,8),then:run(turn,8,8)},
 ]},
};
export default lesson;
