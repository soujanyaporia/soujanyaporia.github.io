import {clock,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import base from './p3s-time-02';
import {at,jump,mark,t24,timeline,type Line} from './shared-data';

/**
 * Start, finish, how long, on the 24-hour clock. The idea: jump to the next whole hour, then count on.
 * What children get wrong: they subtract clock times as if an hour had 100 minutes.
 */
const h=(hh:number,mm=0)=>hh*60+mm;
const L=(from:number,to:number):Line=>({from,to,y:62,fmt:t24,show:Array.from({length:(to-from)/60+1},(_,i)=>from+60*i)});
const ends=(o:Line,a:number,b:number,q=''):Picture=>{const x=at(o.from,o.to);const keep=(v:number)=>Math.min(143,Math.max(17,v)),gap=Math.max(0,34-(x(b)-x(a)))/2;return [text('ta',keep(x(a)-gap),19,t24(a),10,'green'),text('tb',keep(x(b)+gap),19,q||t24(b),10,'red')];};
/** Two or three jumps along the line. */
const hops=(o:Line,stops:number[],labels:string[],total=''):Picture=>{const x=at(o.from,o.to);const out:Picture=[...timeline('tl',o),...labels.flatMap((l,i)=>{const near=x(stops[i+1])-x(stops[i])<28;return jump(`j${i}`,o,stops[i],stops[i+1],l,near?28-(i?0:16):18,(['orange','blue','green'] as const)[i]).map(q=>near&&i===0&&q.id==='j0t'?{...q,x:Math.min(q.x,x(stops[1])-14)}:q);}),...stops.map((t,i)=>mark(`m${i}`,o,t,i===0?'green':i===stops.length-1?'red':'ink',i===0||i===stops.length-1?3.6:2.4)),...ends(o,stops[0],stops[stops.length-1]),...(total?[text('sum',80,86,total,9)]:[])];return out;};
const bare=(o:Line,a:number,b:number,q=''):Picture=>[...timeline('tl',o),mark('m0',o,a,'green'),mark('mx',o,b,'red'),...ends(o,a,b,q)];
const A=L(h(9),h(11)),B=L(h(11),h(14)),C=L(h(17),h(20)),D=L(h(7),h(10));
const walk=(t:number):Picture=>[...clock('c',44,29,28,Math.floor(t/60),t%60),text('lab',116,18,'now',8,'grey'),text('t',116,36,t24(t),18),...timeline('tl',L(h(13),h(15))),mark('s',L(h(13),h(15)),h(13,45),'green'),mark('w',L(h(13),h(15)),t,'red')];
const lesson:FlowLesson={
 film:base.film,
 can:'find start times, finish times and how long, using 24-hour time',
 beats:[
  {k:'slide',say:'A match starts at 13:45. Slide to the next whole hour.',min:h(13,45),max:h(14,45),step:5,start:h(13,45),goal:h(14),pic:walk,off:t=>t<h(14)?'Not at the whole hour yet.':'You passed 14:00. Come back.',after:'13:45 to 14:00 is 15 minutes.',hint:'The next whole hour is 14:00.'},
  {k:'slide',say:'The match lasts 50 minutes. Slide to the finish.',min:h(13,45),max:h(14,45),step:5,start:h(13,45),goal:h(14,35),pic:walk,off:t=>`That is ${t-h(13,45)} minutes. The match lasts 50.`,then:hops(L(h(13),h(15)),[h(13,45),h(14),h(14,35)],['15 min','35 min']),after:'15 minutes to 14:00, then 35 more: 14:35.',hint:'50 minutes is 15 and 35.'},
  {k:'choose',story:'Devi finds the time from 9:50 to 10:15. She works out 1015 − 950 = 65 minutes.',say:'What went wrong?',pic:bare(A,h(9,50),h(10,15)),options:[{t:'An hour has 60 minutes, not 100',ok:true},{t:'She should add the times',why:'Adding two clock times does not say how long.'},{t:'She should start at 10:15',why:'She can jump from 9:50. It is the counting that is wrong.'}],then:hops(A,[h(9,50),h(10),h(10,15)],['10 min','15 min'],'10 + 15 = 25 minutes'),after:'10 minutes to 10:00, then 15 more: 25 minutes.',hint:'Jump to 10:00.'},
  {k:'type',say:'From 11:25 to 13:10. How many minutes?',pic:bare(B,h(11,25),h(13,10)),answer:'105',unit:'min',wrong:{'185':'That takes 1125 from 1310. Jump to whole hours.','45':'There is one full hour in the middle too.','165':'35 + 60 + 10. Check the whole hour is 60.'},then:hops(B,[h(11,25),h(12),h(13),h(13,10)],['35 min','1 h','10 min'],'35 + 60 + 10 = 105 minutes'),after:'35 + 60 + 10 = 105 minutes.',hint:'Jump to 12:00, then 13:00.'},
  {k:'choose',say:'Dinner took 1 h 35 min and ended at 19:20. When did it start?',pic:bare(C,h(17,45),h(19,20),'19:20').filter(s=>!['ta','m0'].includes(s.id)),options:[{t:'17:45',ok:true},{t:'18:45',why:'That is only 35 minutes before. Go back the hour too.'},{t:'20:55',why:'Dinner started before it ended. Jump back.'}],then:hops(C,[h(17,45),h(18),h(19),h(19,20)],['15 min','1 h','20 min']),after:'Back 1 hour to 18:20, then 35 minutes to 17:45.',hint:'Jump back 1 hour first.'},
  {k:'type',say:'A bus leaves at 7:50 and arrives at 9:10. How many minutes?',pic:bare(D,h(7,50),h(9,10)),answer:'80',unit:'min',wrong:{'160':'There is no such thing as a 100-minute hour.','120':'Count from 7:50, not from 7:00.','20':'Add the whole hour from 8:00 to 9:00.'},then:hops(D,[h(7,50),h(8),h(9),h(9,10)],['10 min','1 h','10 min']),after:'10 + 60 + 10 = 80 minutes.',hint:'Jump to 8:00.'},
  {k:'tap',say:'12:00 and 60 minutes later is? Tap it.',pic:[pic('s','sun',80,18,16),...['12:60','13:00','12:10'].map((t,i)=>({id:`b${i}`,k:'box' as const,x:30+50*i,y:58,w:40,h:20,fill:'white' as const,line:true,t,size:12}))],hit:['b0','b1','b2'],ok:['b1'],wrong:{b0:'Minutes stop at 59. A new hour begins.',b2:'That is only 10 minutes later.'},after:'60 minutes is one hour, so it is 13:00.',hint:'60 minutes make 1 hour.'},
  {k:'choose',say:'The MRT is 25 minutes late. It was due at 18:50. When now?',pic:[pic('b','bus',44,45,48),{id:'t',k:'text',x:114,y:52,t:'18:50',size:22,fill:'ink',bold:true}],options:[{t:'19:15',ok:true},{t:'18:75',why:'Past 60 minutes means a new hour.'},{t:'19:25',why:'10 minutes reach 19:00. Only 15 more are left.'}],then:hops(L(h(18),h(20)),[h(18,50),h(19),h(19,15)],['10 min','15 min']),after:'10 minutes to 19:00, then 15 more: 19:15.',hint:'How many minutes to 19:00?'},
  {k:'many',say:'Tap every pair that is exactly 45 minutes apart.',cards:['07:30 and 08:15','09:50 and 10:45','14:40 and 15:25','11:15 and 12:00','13:30 and 13:75'],ok:[0,2,3],wrong:{1:'9:50 to 10:45 is 10 + 45 = 55 minutes.',4:'There is no time 13:75.'},after:'Jump to the whole hour, then count on.',hint:'Count each in two jumps.'},
 ],
};
export default lesson;
