import {dot,line,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Copy a shape on a grid. The idea: go from corner to corner, counting spaces across and up or down.
 * What children get wrong: copying the rough look, or counting dots instead of the spaces between them.
 */
type P=[number,number];
/** Dot grid: column c, row r (row 0 is the top). */
const X=(c:number)=>10+c*14,Y=(r:number)=>10+r*14;
const grid=(cols=11,rows=6):Picture=>Array.from({length:cols*rows},(_,i)=>dot(`g${i%cols}_${Math.floor(i/cols)}`,X(i%cols),Y(Math.floor(i/cols)),1.4,'grey'));
const path=(id:string,pts:P[],fill:Paint='blue',close=true):Picture=>(close?pts:pts.slice(0,-1)).map((p,i)=>{const q=pts[(i+1)%pts.length];return line(`${id}${i}`,X(p[0]),Y(p[1]),X(q[0]),Y(q[1]),fill,{w:2.2});});
const spaces=(a:P,b:P):Picture=>{const n=Math.abs(b[0]-a[0])||Math.abs(b[1]-a[1]),dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n;return Array.from({length:n},(_,i)=>text(`s${i}`,X(a[0]+dx*(i+.5))+(dy?6:0),Y(a[1]+dy*(i+.5))+(dy?3:10),String(i+1),9,'red',{d:i*250}));};
const tri:P[]=[[1,4],[4,4],[1,1]],copy:P[]=[[6,4],[9,4],[6,1]];
const lesson:FlowLesson={
 can:'copy a shape on a grid by counting spaces',
 beats:[
  {k:'slide',say:'Make your line as long as the blue one.',min:1,max:5,start:1,goal:3,pic:v=>[...grid(),...path('a',[[1,2],[4,2]],'blue',false),line('m',X(1),Y(4),X(1+v),Y(4),'orange',{w:2.4}),dot('e',X(1+v),Y(4),2.6,'orange')],off:v=>`Yours is ${v} spaces. Count the blue spaces.`,after:'3 spaces long. Count the gaps, not the dots.',then:[...grid(),...path('a',[[1,2],[4,2]],'blue',false),line('m',X(1),Y(4),X(4),Y(4),'orange',{w:2.4}),dot('e',X(4),Y(4),2.6,'orange'),...spaces([1,2],[4,2])],hint:'Count the gaps between the dots.'},
  {k:'choose',say:'How many spaces long is this line?',pic:[...grid(),...path('a',[[3,3],[7,3]],'blue',false),...[3,4,5,6,7].map(c=>dot(`h${c}`,X(c),Y(3),2.8,'blue'))],options:[{t:'4',ok:true},{t:'5',why:'You counted the dots. Count the gaps between them.'},{t:'3',why:'Put a finger on each gap and count again.'}],then:[...grid(),...path('a',[[3,3],[7,3]],'blue',false),...spaces([3,3],[7,3])],after:'5 dots, but only 4 spaces.',hint:'Hop from dot to dot.'},
  {k:'tap',say:'Copy the line. Tap where it ends.',pic:[...grid(),...path('a',[[1,1],[1,4]],'blue',false),dot('s',X(6),Y(1),2.8,'orange'),dot('u',X(6),Y(3),3.4,'white'),dot('v',X(6),Y(4),3.4,'white'),dot('w',X(6),Y(5),3.4,'white')],hit:['u','v','w'],ok:['v'],wrong:{u:'That is only 2 spaces down. Count the blue line.',w:'That is 4 spaces. Count the blue line.'},then:[...grid(),...path('a',[[1,1],[1,4]],'blue',false),...path('b',[[6,1],[6,4]],'orange',false),...spaces([6,1],[6,4])],after:'3 spaces down, the same as the blue line.',hint:'Count the blue gaps first.'},
  {k:'tap',say:'Copy the triangle. Tap the last corner.',pic:[...grid(),...path('a',tri),...path('b',[copy[0],copy[1]],'orange',false),dot('p',X(6),Y(1),3.4,'white'),dot('q',X(7),Y(1),3.4,'white'),dot('r',X(6),Y(2),3.4,'white')],hit:['p','q','r'],ok:['p'],wrong:{q:'Is the blue top corner right above the left corner?',r:'Count up on the blue shape. How many spaces?'},then:[...grid(),...path('a',tri),...path('b',copy,'orange')],after:'3 spaces straight up, just like the blue one.',hint:'From the left corner, go up.'},
  {k:'choose',say:'From the dot, the blue line goes…',pic:[...grid(),...path('a',[[2,4],[6,2]],'blue',false),dot('s',X(2),Y(4),2.8,'blue')],options:[{t:'4 right, 2 up',ok:true},{t:'2 right, 4 up',why:'Count across first. How many spaces to the right?'},{t:'4 right, 2 down',why:'Does the line climb or fall?'}],then:[...grid(),...path('a',[[2,4],[6,2]],'blue',false),line('x',X(2),Y(4),X(6),Y(4),'red',{w:1,dash:true}),line('y',X(6),Y(4),X(6),Y(2),'red',{w:1,dash:true}),dot('s',X(2),Y(4),2.8,'blue')],after:'Across 4, then up 2.',hint:'Count across, then up.'},
  {k:'choose',say:'Which orange shape is a true copy?',pic:[...grid(),...path('a',[[0,1],[3,1],[3,3],[0,3]]),...path('b',[[4,1],[6,1],[6,3],[4,3]],'orange'),...path('c',[[7,1],[10,1],[10,3],[7,3]],'orange'),text('n',X(5),Y(4),'A',10),text('m',X(8.5),Y(4),'B',10)],options:[{t:'B',ok:true},{t:'A',why:'Count along the top of A. Is it as long as the blue one?'}],after:'B is 3 across and 2 down, like the blue one.',hint:'Count the spaces along the top.'},
  {k:'type',say:'How many spaces across is your copy’s bottom?',pic:[...grid(),...path('a',[[1,1],[3,3],[5,3],[5,4],[1,4]]),dot('s',X(1),Y(4),2.4,'blue')],answer:'4',wrong:{'5':'That is the number of dots. Count the gaps.','2':'Look at the whole bottom line.','3':'Count the gaps along the bottom again.'},then:[...grid(),...path('a',[[1,1],[3,3],[5,3],[5,4],[1,4]]),...spaces([1,4],[5,4])],after:'4 spaces across. So your copy needs 4 too.',hint:'Count gaps along the bottom.'},
  {k:'tap',say:'Copy the square. Tap the last corner.',pic:[...grid(),...path('a',[[1,1],[3,1],[3,3],[1,3]]),...path('b',[[6,2],[8,2],[8,4],[6,4]],'orange',false),dot('p',X(6),Y(4),3.4,'white'),dot('q',X(5),Y(4),3.4,'white'),dot('r',X(6),Y(5),3.4,'white')],hit:['p','q','r'],ok:['p'],wrong:{q:'Then the bottom would be longer than 2.',r:'Then the side would be longer than 2.'},then:[...grid(),...path('a',[[1,1],[3,1],[3,3],[1,3]]),...path('b',[[6,2],[8,2],[8,4],[6,4]],'orange')],after:'Every side is 2 spaces. A true copy.',hint:'Each side is 2 spaces.'},
 ],
 film:{scenes:[
  {say:'Jun drew a shape. Mei wants to copy it exactly.',pic:[...grid(),...path('a',tri)]},
  {say:'She does not guess. She counts the spaces between the dots.',pic:[...grid(),...path('a',tri)],then:[...grid(),...path('a',tri),...spaces([1,4],[4,4])]},
  {say:'Three spaces across the bottom. So she draws three spaces too.',pic:[...grid(),...path('a',tri),...spaces([1,4],[4,4])],then:[...grid(),...path('a',tri),...path('b',[copy[0],copy[1]],'orange',false),...spaces([6,4],[9,4])]},
  {say:'Look. Four dots on that line. How many spaces?',pic:[...grid(),...path('a',[[3,3],[6,3]],'blue',false),...[3,4,5,6].map(c=>dot(`h${c}`,X(c),Y(3),3,'blue'))],ask:{options:['Three','Four'],ok:0,no:{1:'Spaces are the gaps between dots.'}}},
  {say:'Three gaps. Count the gaps, not the dots.',pic:[...grid(),...path('a',[[3,3],[6,3]],'blue',false),...[3,4,5,6].map(c=>dot(`h${c}`,X(c),Y(3),3,'blue'))],then:[...grid(),...path('a',[[3,3],[6,3]],'blue',false),...spaces([3,3],[6,3])]},
  {say:'Back to the triangle. Now three spaces straight up.',pic:[...grid(),...path('a',tri),...path('b',[copy[0],copy[1]],'orange',false)],then:[...grid(),...path('a',tri),...path('b',[copy[0],copy[1]],'orange',false),line('u',X(6),Y(4),X(6),Y(1),'orange',{w:2.2})]},
  {say:'How does she finish the shape?',pic:[...grid(),...path('a',tri),...path('b',[copy[0],copy[1]],'orange',false),line('u',X(6),Y(4),X(6),Y(1),'orange',{w:2.2})],ask:{options:['Join the two open ends','Draw another square'],ok:0,no:{1:'The blue shape has only three sides.'}}},
  {say:'Join the ends. It matches, corner for corner.',pic:[...grid(),...path('a',tri),...path('b',[copy[0],copy[1]],'orange',false),line('u',X(6),Y(4),X(6),Y(1),'orange',{w:2.2})],then:[...grid(),...path('a',tri),...path('b',copy,'orange')]},
 ]},
};
export default lesson;
