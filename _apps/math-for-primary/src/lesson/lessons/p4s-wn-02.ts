import {box,change,dot,line,numberLine,text} from '../../stage/kit';
import type {Picture,Shape} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Round it. The idea: a number sits on a hill between two round numbers and rolls to the nearer one.
 * The three things children miss, in order: which two ends to use, what happens exactly halfway, and looking once, not rounding twice.
 */
/** “Round 1,624 to the nearest 100” → its hill. */
const picture:FlowLesson['picture']=prompt=>{const m=/\b(?:round|write)\b[^\d]*([\d, ]*\d) .*nearest (10|100|1,?000|ten|hundred|thousand)\b/i.exec(prompt)??(()=>{const n=/^\s*(?:round|write)[^\d]*nearest (10|100|1,?000|ten|hundred|thousand)\b[^\d]*([\d,]*\d)\s*$/i.exec(prompt);return n?[n[0],n[2],n[1]]:null;})();if(!m)return null;const n=Number(m[1].replace(/[, ]/g,'')),u={ten:10,hundred:100,thousand:1000}[m[2].toLowerCase()]??Number(m[2].replace(',','')),lo=Math.floor(n/u)*u;return Number.isFinite(n)&&n>0?{hill:{lo,hi:lo+u},ball:n}:null;};
// ---- The film: the same hill, seen from the side.
const L=22,R=138,TOP=80,hx=(t:number)=>L+(R-L)*t,hy=(t:number)=>66-40*(.5-.5*Math.cos(t*2*Math.PI));
const hill:Shape={id:'hill',k:'poly',x:0,y:0,pts:[[8,66],...Array.from({length:41},(_,i)=>[hx(i/40),hy(i/40)] as [number,number]),[152,66],[152,74],[8,74]],fill:'green'};
const scene=(lo:string,hi:string,t:number,name:string,lit?:'lo'|'hi',more:Picture=[]):Picture=>[hill,box('lo',L,81,30,12,lit==='lo'?'yellow':'white',lo,{size:8}),box('hi',R,81,30,12,lit==='hi'?'yellow':'white',hi,{size:8}),dot('ball',hx(t),hy(t)-5.4,5.4,'red'),text('name',hx(t)+(t>.5?17:t<.5?-17:0),hy(t)-(t===.5?15:8),name,9),...more];
const lesson:FlowLesson={
 film:{scenes:[
  {say:'3,462 people came to the concert. Can you say that quickly? Phew!',pic:[text('n',80,54,'3,462',36)]},
  {say:'It is easier to say “about 3,500”. But how do we know which number to say?',pic:[text('n',80,40,'3,462',26)],then:[text('n',80,34,'3,462',18),text('m',80,68,'about 3,500?',18,'orange')]},
  {say:'Think of a hill. At one end is 3,400. At the other end is 3,500.',pic:change(scene('3,400','3,500',0,''),{ball:null,name:null})},
  {say:'Put the ball where the number is. 3,462 sits here.',pic:scene('3,400','3,500',.62,'3,462')},
  {say:'Now let go! Which way will the ball roll?',pic:scene('3,400','3,500',.62,'3,462'),ask:{options:['To 3,500','To 3,400'],ok:0,no:{1:'It has already gone past the top of the hill. Which way is down?'}}},
  {say:'It rolls down to 3,500, because that is nearer. We call this rounding.',pic:scene('3,400','3,500',.62,'3,462'),then:scene('3,400','3,500',1,'3,500','hi').map(s=>s.id==='name'?{...s,x:112,y:30} as Shape:s)},
  {say:'What about 3,420? It is only a little way up the hill.',pic:scene('3,400','3,500',.2,'3,420'),then:scene('3,400','3,500',0,'3,400','lo').map(s=>s.id==='name'?{...s,x:48,y:30} as Shape:s)},
  {say:'The very top is exactly halfway: 3,450. Where should that one go?',pic:scene('3,400','3,500',.5,'3,450',undefined,[line('mid',TOP,30,TOP,70,'white',{dash:true,w:.8})]),ask:{options:['It goes up to 3,500','It goes back to 3,400','It stays there'],ok:0,no:{1:'It could go either way, so everyone had to agree on one. They chose to go forward.',2:'It has to roll to an end. Everyone agreed on one way.'}}},
  {say:'Everyone in the world agrees: halfway goes up.',pic:scene('3,400','3,500',.5,'3,450'),then:scene('3,400','3,500',1,'3,500','hi').map(s=>s.id==='name'?{...s,x:112,y:30} as Shape:s)},
  {say:'So find the two ends, find the top, and let it roll.',pic:[...numberLine('n',16,144,48,3400,3500,10,{every:5,show:v=>v.toLocaleString('en-SG')}),dot('ball',16+128*.62,40,5.4,'red')],then:scene('3,400','3,500',.62,'3,462')},
 ]},
 picture,
 can:'round any number to the nearest 10, 100 or 1,000',
 beats:[
  {k:'place',say:'Drag the ball to 3,420. Then let go.',hill:{lo:3400,hi:3500},at:3420,start:3460,after:'It rolled down to 3,400.',hint:'Slide it left until it says 3,420.'},
  {k:'place',say:'Now try 3,480.',hill:{lo:3400,hi:3500},at:3480,start:3420,after:'This time it rolled to 3,500. It goes to the nearer end.',hint:'Slide it right until it says 3,480.'},
  {k:'end',say:'The ball is at 3,462. Tap the end it will roll to.',hill:{lo:3400,hi:3500},ball:3462,after:'Yes! 3,462 is past the top, so it rolls to 3,500.',wrong:'It is already past the top of the hill. Which way is down?',hint:'Is it on the left side of the hill, or the right?'},
  {k:'place',say:'Find the very top of the hill.',hill:{lo:3400,hi:3500},at:3450,start:3410,after:'The top is 3,450. It is exactly halfway.',hint:'Halfway between 3,400 and 3,500.'},
  {k:'watch',say:'At the very top, everyone agrees: roll forward.',hill:{lo:3400,hi:3500},ball:3450,to:'hi',after:'So halfway always goes up.'},
  {k:'watch',say:'This is called rounding.',hill:{lo:3400,hi:3500},ball:3462,show:'3,462 is 3,500 to the nearest 100',after:'Round means: go to the nearest one.'},
  {k:'choose',say:'Round 5,730 to the nearest 100. Which hill is it on?',options:[{t:'5,700 to 5,800',ok:true},{t:'5,600 to 5,700',why:'5,730 is bigger than 5,700, so it is past this hill.'},{t:'5,000 to 6,000',why:'That hill has thousands at its ends. We want hundreds.'}],after:'The ends are the hundreds on each side of 5,730.',hint:'Which two hundreds is 5,730 between?'},
  {k:'type',say:'So what is 5,730 to the nearest 100?',answer:'5700',hill:{lo:5700,hi:5800},ball:5730,wrong:{'5800':'The top is 5,750. Has 5,730 reached it?','6000':'That is the nearest 1,000. Look at the ends of this hill.','5730':'Which end does it roll to?'},after:'5,730 is before the top, so it rolls back to 5,700.',hint:'The top of this hill is 5,750.'},
  {k:'choose',say:'Same number, nearest 1,000. Which hill now?',options:[{t:'5,000 to 6,000',ok:true},{t:'5,700 to 5,800',why:'Those ends are hundreds. Now we want thousands.'},{t:'6,000 to 7,000',why:'5,730 has not reached 6,000 yet.'}],after:'A bigger hill, with thousands at its ends.',hint:'Which two thousands is 5,730 between?'},
  {k:'type',say:'What is 5,730 to the nearest 1,000?',answer:'6000',hill:{lo:5000,hi:6000},ball:5730,wrong:{'5000':'The top is 5,500. 5,730 is past it.','5700':'That is the nearest 100. Look at the ends of this hill.'},after:'The top is 5,500. 5,730 is past it, so it rolls to 6,000.',hint:'The top of this hill is 5,500.'},
  {k:'type',say:'Your turn. What is 8,246 to the nearest 10?',answer:'8250',hill:{lo:8240,hi:8250},ball:8246,wrong:{'8240':'The top is 8,245. 8,246 is just past it.','8200':'That is the nearest 100. Tens are smaller hills.','8300':'Tens are smaller hills. Which two tens is it between?'},after:'8,246 is just past 8,245, so it rolls to 8,250.',hint:'It is between 8,240 and 8,250.'},
  {k:'choose',story:'Ben rounds 2,349 to the nearest 100. First he makes it 2,350. Then he makes that 2,400.',say:'What went wrong?',options:[{t:'He rounded twice',ok:true},{t:'He went the wrong way from 2,350',why:'From 2,350 he did go the right way. But was 2,350 the number?'},{t:'Nothing. 2,400 is right',why:'Put 2,349 on the hill from 2,300 to 2,400. The top is 2,350.'}],after:'2,349 is just before the top, so it rolls to 2,300. Look once, at the real number.',hint:'Is 2,349 past the top of the hill, or just before it?'},
  {k:'many',say:'Tap every number that rounds to 4,700.',cards:['4,649','4,650','4,702','4,749','4,750'],ok:[1,2,3],wrong:{0:'4,649 is just before 4,650, so it goes down to 4,600.',4:'4,750 is halfway, so it goes up to 4,800.'},after:'Everything from 4,650 up to 4,749 rounds to 4,700.',hint:'Numbers can roll to 4,700 from both sides.'},
  {k:'type',story:'4,682 people came to the show.',say:'The news says “about ___ people”. Use the nearest 100.',answer:'4700',wrong:{'4600':'4,682 is past 4,650.','5000':'That is the nearest 1,000.','4680':'That is the nearest 10.'},after:'“About 4,700” is easy to say, and close to the truth. That is why we round.',hint:'It is between 4,600 and 4,700.'},
 ],
};
export default lesson;
