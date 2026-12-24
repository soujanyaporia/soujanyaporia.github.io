import type {FlowLesson} from '../types';
import base from './p4s-wn-02';

/** Twin of p4s-wn-02: same hill film, its own numbers. The idea: a number on a hill rolls to the nearer round number. */
const lesson:FlowLesson={
 ...base,
 can:'round a number to the nearest 10, 100 or 1,000',
 beats:[
  {k:'place',say:'Drag the ball to 83. Then let go.',hill:{lo:80,hi:90},at:83,start:88,after:'It rolled down to 80, the nearer ten.',hint:'Slide left until it says 83.'},
  {k:'place',say:'Now try 88.',hill:{lo:80,hi:90},at:88,start:82,after:'It rolled up to 90.',hint:'Slide right until it says 88.'},
  {k:'end',say:'The ball is at 121. Which end will it reach?',hill:{lo:120,hi:130},ball:121,after:'121 rolls back to 120.',wrong:'121 has not reached the top at 125.',hint:'Which side of 125 is it on?'},
  {k:'place',say:'Find the very top of this hill.',hill:{lo:400,hi:500},at:450,start:410,after:'450 is halfway between 400 and 500.',hint:'Halfway from 400 to 500.'},
  {k:'choose',story:'Aisha rounds 96 to the nearest 10. She writes 90, because it starts with 9.',say:'What went wrong?',options:[{t:'96 is nearer to 100 than to 90',ok:true},{t:'She should look at the first digit',why:'The first digit cannot tell you which end is nearer.'},{t:'Nothing is wrong',why:'96 is 6 past 90 and only 4 short of 100.'}],after:'96 is past 95, so it rolls up to 100.',hint:'Which tens are on each side of 96?'},
  {k:'type',say:'What is 39 to the nearest 10?',answer:'40',hill:{lo:30,hi:40},ball:39,wrong:{'30':'39 is past the top at 35.','39':'Which end does it roll to?'},after:'39 is just 1 short of 40.',hint:'Which end is nearer?'},
  {k:'type',say:'Round 1,647 to the nearest 100.',answer:'1600',hill:{lo:1600,hi:1700},ball:1647,wrong:{'1700':'The top is 1,650. 1,647 is just before it.','1650':'That is the top, or the nearest 10.','2000':'That is the nearest 1,000.'},after:'1,647 has not reached 1,650, so it rolls back to 1,600.',hint:'Where is the top?'},
  {k:'type',say:'Round 971 to the nearest 100.',answer:'1000',hill:{lo:900,hi:1000},ball:971,wrong:{'900':'971 is past 950.','970':'That is the nearest 10.'},after:'971 is past 950, so it rolls to 1,000.',hint:'Which hundreds are on each side?'},
  {k:'type',say:'Round 3,779 to the nearest 1,000.',answer:'4000',hill:{lo:3000,hi:4000},ball:3779,wrong:{'3000':'3,779 is past 3,500.','3800':'That is the nearest 100.','3780':'That is the nearest 10.'},after:'3,779 is past 3,500, so it rolls to 4,000.',hint:'The top is 3,500.'},
  {k:'choose',say:'14,874 to the nearest 1,000 is…',options:[{t:'15,000',ok:true},{t:'14,000',why:'14,874 is past the top, 14,500.'},{t:'14,900',why:'That is the nearest 100.'}],after:'It is past 14,500, so it rolls to 15,000.',hint:'Which thousands are on each side?'},
  {k:'many',say:'Tap every number that rounds to 500.',cards:['449','450','499','549','550'],ok:[1,2,3],wrong:{0:'449 is before 450, so it goes to 400.',4:'550 is halfway, so it goes up to 600.'},after:'From 450 to 549, all round to 500.',hint:'Numbers come from both sides.'},
  {k:'type',story:'There are 2,350 pupils in a school.',say:'Round that to the nearest 100.',answer:'2400',hill:{lo:2300,hi:2400},ball:2350,wrong:{'2300':'2,350 is exactly halfway. Halfway goes up.','2000':'That is the nearest 1,000.'},after:'Halfway goes up: 2,400.',hint:'Where is the top?'},
 ],
};
export default lesson;
