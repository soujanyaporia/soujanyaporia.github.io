import {box,hop} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {board,of} from './shared-numbers';

/**
 * Number patterns. The idea: the same jump happens between every pair of neighbours.
 * What children miss: checking only one gap, or writing 207 after 297 because they forget the new hundred.
 */
const X=[22,60,98,136];
/** Four number cards in a row, with the jumps written over them when `jump` is given. */
const row=(v:string[],jump='',hot=-1,y=46,pre='k'):Picture=>[...v.map((t,i)=>box(pre+i,X[i],y,30,22,i===hot?'yellow':'sky',t,{size:12,line:true})),...(jump?[0,1,2].flatMap(i=>hop(pre+'h'+i,X[i]+4,X[i+1]-4,y-13,jump,10,jump.startsWith('−')?'red':'orange')):[])];
/** A pattern with the blocks of one of its numbers underneath. */
const build=(v:string[],n:number,hot=3):Picture=>[...board(of(n)).map(s=>({...s,y:s.y*.6+36,...('y2' in s?{y2:s.y2*.6+36}:{}),...(s.k==='box'?{h:s.h*.6}:{})})),...v.map((t,i)=>box('k'+i,X[i],17,30,19,i===hot?'yellow':'sky',t,{size:11,line:true}))];
const lesson:FlowLesson={
 can:'find the jump in a number pattern and write the next numbers',
 beats:[
  {k:'slide',say:'420, 430, 440. Slide to the next number.',min:410,max:480,step:10,start:410,goal:450,pic:v=>build(['420','430','440',String(v)],v),off:v=>v<450?'Keep going. What does each step add?':'A bit too far. Make the same jump as before.',after:'Each step adds 10, so 450 comes next.',hint:'Watch the tens.'},
  {k:'slide',say:'Now 250, 350, 450. Slide to the next.',min:250,max:750,step:100,start:250,goal:550,pic:v=>build(['250','350','450',String(v)],v),off:v=>v<550?'Go up by the same jump.':'Too far. One jump only.',after:'Each step adds 100. Only the hundreds change.',hint:'Watch the big squares.'},
  {k:'choose',say:'277, 287, 297. What comes next?',pic:row(['277','287','297','?']),options:[{t:'307',ok:true},{t:'207',why:'That goes down. The tens filled up, so a new hundred is born.'},{t:'298',why:'That adds only 1. The jump here is bigger.'}],then:row(['277','287','297','307'],'+10'),after:'9 tens and 1 more ten make 10 tens, a new hundred.',hint:'297 and 10 more.'},
  {k:'type',say:'900, 800, 700. What comes next?',pic:row(['900','800','700','?']),answer:'600',wrong:{'800':'The numbers are getting smaller.','690':'The jump is a whole hundred.'},then:row(['900','800','700','600'],'−100'),after:'Each step takes away 100.',hint:'Are they going up or down?'},
  {k:'tap',say:'One card breaks the pattern. Tap it.',pic:row(['315','325','355','345']),hit:['k0','k1','k2','k3'],ok:['k2'],wrong:{k0:'315 to 325 adds 10. Which other card fits with them?',k1:'315 to 325 is fine. Look further along.',k3:'345 is 2 jumps of 10 after 325. Check the card before it.'},then:row(['315','325','335','345'],'+10'),after:'Every gap must be 10, so 335 belongs there, not 355.',hint:'Check every gap, not just the first.'},
  {k:'type',say:'Fill the hole: 640, ?, 660, 670',pic:row(['640','?','660','670']),answer:'650',wrong:{'641':'Look at 660 to 670. The jump is 10.','740':'The jump is 10, not 100.'},then:row(['640','650','660','670'],'+10'),after:'The jump is 10, so 650 fits.',hint:'Look at 660 and 670.'},
  {k:'choose',say:'2, 4, 6. What is the rule?',pic:row(['2','4','6','?']),options:[{t:'Add 2',ok:true},{t:'Double',why:'Double 4 is 8, but 6 comes after 4.'},{t:'Add 4',why:'2 add 4 is 6, but 4 comes after 2.'}],then:row(['2','4','6','8'],'+2'),after:'A rule must work for every gap.',hint:'Check both gaps.'},
  {k:'type',say:'500, 497, 494. What comes next?',pic:row(['500','497','494','?']),answer:'491',wrong:{'497':'Keep going down.','490':'The jump is 3, not 4.','493':'The jump is 3, not 1.'},then:row(['500','497','494','491'],'−3'),after:'Take away 3 each time.',hint:'How far from 500 to 497?'},
  {k:'many',say:'Tap every pattern that adds 100.',cards:['5, 105, 205','800, 810, 820','367, 467, 567','900, 800, 700'],ok:[0,2],wrong:{1:'Those jump by 10.',3:'Those take away 100.'},after:'Adding 100 changes only the hundreds digit.',hint:'Watch which digit changes.'},
  {k:'type',story:'Siti saves $10 each week. She has $385 now.',say:'How much will she have after 3 more weeks?',pic:row(['385','?','?','?']),answer:'415',wrong:{'388':'Each week adds 10, not 1.','395':'That is after only 1 week.','685':'She adds 10, not 100.'},then:row(['385','395','405','415'],'+10'),after:'395, 405, 415.',hint:'Jump 10, three times.'},
 ],
 film:{scenes:[
  {say:'These lockers have numbers. Three hundred and seventy, three hundred and eighty, three hundred and ninety.',pic:row(['370','380','390','?'])},
  {say:'How big is each jump? Ten.',pic:row(['370','380','390','?']),then:row(['370','380','390','?'],'+10')},
  {say:'What comes after three hundred and ninety?',pic:row(['370','380','390','?'],'+10'),ask:{options:['Four hundred','Three hundred and ninety-one','Three hundred'],ok:0,no:{1:'That only jumps one.',2:'That goes backwards.'}}},
  {say:'Nine tens and one more ten make a new hundred. Four hundred.',pic:build(['370','380','390','?'],390,3),then:build(['370','380','390','400'],400)},
  {say:'Patterns can go down too. Six hundred, five hundred, four hundred.',pic:row(['600','500','400','?']),then:row(['600','500','400','?'],'−100')},
  {say:'What is the next one?',pic:row(['600','500','400','?'],'−100'),ask:{options:['Three hundred','Five hundred'],ok:0,no:{1:'Five hundred is going back up. The pattern goes down.'}}},
  {say:'Three hundred. The same jump, again.',pic:row(['600','500','400','?'],'−100'),then:row(['600','500','400','300'],'−100')},
  {say:'Careful! Check every gap. Which jump is different here?',pic:row(['21','31','41','61'],'',-1),then:row(['21','31','41','61'],'',3)},
  {say:'Remember: find the jump, then use it again.',pic:row(['21','31','41','?'],'+10'),then:row(['21','31','41','51'],'+10')},
 ]},
};
export default lesson;
