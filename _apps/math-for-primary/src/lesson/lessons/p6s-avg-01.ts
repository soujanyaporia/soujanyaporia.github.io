import {line,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {card,ground,towers} from './shared-percent';

/**
 * What average means. The idea: move blocks from tall towers to short ones until all are level; that level is the average.
 * What children get wrong: picking the biggest or middle number, or forgetting to count a zero.
 */
/** A dashed level across the towers. */
const level=(v:number,tall:number,x1=24,x2=136,y=ground(tall),u=7):Picture=>{const at=y-v*Math.min(u,60/tall);return [line('lv',x1,at,x2,at,'red',{dash:true,w:1}),text('lt',x2+2,at+3,String(v),9,'red',{at:'start'})];};
const three=(a:number[],now=a,names=['Ali','Mei','Jun']):Picture=>towers(a,now,{gap:36,names,counts:true});
const lesson:FlowLesson={
 can:'find an average by sharing equally',
 beats:[
  {k:'slide',say:'Slide the red line until the extra blocks fill the gaps.',min:1,max:8,start:8,goal:4,pic:v=>{const t=[2,6,4],over=t.reduce((n,h)=>n+Math.max(0,h-v),0),under=t.reduce((n,h)=>n+Math.max(0,v-h),0);return [...towers(t,t,{gap:36,names:['Ali','Mei','Jun'],counts:true,y:76}),...level(v,8,24,136,76),text('s',80,9,`above: ${over}   gaps: ${under}`,9)];},off:v=>v>4?'The gaps need more blocks than there are above the line.':'There are blocks left over above the line.',then:[...towers([2,6,4],[4,4,4],{gap:36,names:['Ali','Mei','Jun'],counts:true,y:76}),...level(4,8,24,136,76),text('s',80,9,'above: 0   gaps: 0',9)],after:'2 blocks above fill 2 gaps. Every tower becomes 4.',hint:'Above and gaps must be equal.'},
  {k:'drag',say:'Level the towers. Drag blocks from Ali to Mei.',pic:[{id:'z',k:'box',x:80,y:ground(7)-7*4,w:19,h:14,fill:'pale',line:true,flat:true},...three([7,3,5])],move:['t0_6','t0_5'],into:{z:2},wrong:'Ali has 7 and Mei has 3. Both extra blocks must move.',then:[...three([7,3,5],[5,5,5]),...level(5,7)],after:'Now each has 5. The average of 7, 3 and 5 is 5.',hint:'Move 2 blocks into the gap.'},
  {k:'type',say:'What is the average of 4, 8 and 6?',pic:three([4,8,6]),answer:'6',wrong:{'18':'That is the total. Share it among the 3.','8':'That is the tallest. Level them first.','4':'That is the shortest. The extra blocks fill it up.'},then:[...three([4,8,6],[6,6,6]),...level(6,8)],after:'4 + 8 + 6 = 18, and 18 ÷ 3 = 6.',hint:'Total first, then share by 3.'},
  {k:'choose',story:'Ben says, “The average of 2, 3 and 10 is 10, because 10 is biggest.”',say:'What is the average?',pic:towers([2,3,10],undefined,{gap:36,names:['A','B','C'],counts:true,y:70}),options:[{t:'5',ok:true},{t:'10',why:'Can every tower be 10? There are only 15 blocks.'},{t:'3',why:'3 is in the middle, but the blocks have not been shared yet.'}],then:[...towers([2,3,10],[5,5,5],{gap:36,names:['A','B','C'],counts:true,y:70}),...level(5,10,24,136,70)],after:'15 blocks shared by 3 is 5 each.',hint:'How many blocks are there altogether?'},
  {k:'tap',say:'The average is 5. Tap the names of towers that give blocks.',pic:[...towers([8,2,7,3],undefined,{gap:30,names:['A','B','C','D'],counts:true}),...level(5,8,20,140)],hit:['tn0','tn1','tn2','tn3'],ok:['tn0','tn2'],wrong:'A tower below the line needs blocks. It does not give them.',then:[...towers([8,2,7,3],[5,5,5,5],{gap:30,names:['A','B','C','D'],counts:true}),...level(5,8,20,140)],after:'Towers above the average give; towers below receive.',hint:'Which names stand under towers above the line?'},
  {k:'type',story:'In 4 matches, Siti scored 3, 9, 0 and 4 goals.',say:'What is her average per match?',pic:towers([3,9,0,4],undefined,{gap:30,u:6.5,counts:true}),answer:'4',wrong:{'16':'That is the total. Share it over the matches.','5.3':'The match with 0 goals still counts. Share by 4.','9':'That is her best match.'},then:towers([3,9,0,4],[4,4,4,4],{gap:30,u:6.5,counts:true}),after:'16 goals over 4 matches is 4. The zero match counts.',hint:'How many matches are there?'},
  {k:'choose',say:'Can an average of 2, 5, 6 and 7 be 9?',pic:towers([2,5,6,7],undefined,{gap:30,counts:true}),options:[{t:'No, 9 is taller than them all',ok:true},{t:'Yes, any number can be',why:'Levelling moves blocks from tall to short. Can a tower grow past the tallest?'},{t:'Yes, because 2 + 7 = 9',why:'The average is what each gets after sharing.'}],then:[...towers([2,5,6,7],[5,5,5,5],{gap:30,counts:true})],after:'The average is 5. It lies between the smallest and biggest.',hint:'Can levelling make a tower taller than the tallest one?'},
  {k:'many',say:'Tap every set with an average of 5.',cards:['4, 5, 6','1, 9','5, 5, 8','2, 4, 9','10, 0'],ok:[0,1,3,4],wrong:{2:'5 + 5 + 8 = 18, and 18 ÷ 3 = 6.'},after:'Different numbers can share out to the same average.',hint:'Total ÷ how many.'},
  {k:'type',story:'Siti’s MRT rides took 12, 15, 9 and 16 minutes.',say:'What was the average time, in minutes?',pic:[pic('g','girl',26,44,36),card('a',66,44,'12',24,24,'white',11),card('b',93,44,'15',24,24,'white',11),card('c',120,44,'9',24,24,'white',11),card('d',147,44,'16',24,24,'white',11)],answer:'13',wrong:{'52':'That is the total of all four rides.','16':'That is the longest ride.','12':'Add all four, then share by 4.'},after:'52 minutes ÷ 4 rides = 13 minutes.',hint:'Add them, then divide by 4.'},
 ],
 film:{scenes:[
  {say:'Three friends stack their game coins. Ravi has the most. Aisha has the fewest.',pic:towers([3,8,4],undefined,{gap:36,names:['Aisha','Ravi','Ben'],counts:true})},
  {say:'“Not fair!” says Aisha. They decide to share so everyone has the same.',pic:towers([3,8,4],undefined,{gap:36,names:['Aisha','Ravi','Ben'],counts:true})},
  {say:'How many coins will each friend have?',pic:towers([3,8,4],undefined,{gap:36,names:['Aisha','Ravi','Ben'],counts:true}),ask:{options:['5','8','3'],ok:0,no:{1:'There are not enough coins for everyone to have eight.',2:'Then some coins are left over.'}}},
  {say:'Watch Ravi’s extra coins move to the others.',pic:towers([3,8,4],undefined,{gap:36,names:['Aisha','Ravi','Ben'],counts:true}),then:towers([3,8,4],[5,5,5],{gap:36,names:['Aisha','Ravi','Ben'],counts:true})},
  {say:'Five each. We say the average is five.',pic:towers([3,8,4],[5,5,5],{gap:36,names:['Aisha','Ravi','Ben'],counts:true}),then:[...towers([3,8,4],[5,5,5],{gap:36,names:['Aisha','Ravi','Ben'],counts:true}),...level(5,8)]},
  {say:'A quicker way: put all the coins together, then share. Fifteen among three.',pic:towers([3,8,4],undefined,{gap:36,counts:true}),then:[card('a',80,26,'3 + 8 + 4 = 15',96,22,'white',12),card('b',80,62,'15 ÷ 3 = 5',96,22,'yellow',12)]},
  {say:'Now a fourth friend joins with no coins at all. Does the average stay five?',pic:towers([5,5,5,0],undefined,{gap:30,counts:true}),ask:{options:['No, it drops','Yes, it stays'],ok:0,no:{1:'The same coins now have to be shared by four.'}}},
  {say:'It drops. Fifteen coins shared by four is less than four each.',pic:towers([5,5,5,0],undefined,{gap:30,counts:true}),then:[card('a',80,26,'15 ÷ 4',80,22,'white',12),card('b',80,62,'3.75 each',80,22,'yellow',12)]},
  {say:'Remember: an average is what each gets when you share equally.',pic:towers([2,6,4],undefined,{gap:36}),then:[...towers([2,6,4],[4,4,4],{gap:36}),...level(4,6)]},
 ]},
};
export default lesson;
