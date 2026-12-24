import {describe,expect,it} from 'vitest';
import {LESSONS} from './catalog';
import {climbLevels,climbNext,freshClimb,MOST} from './Climb';
import {roundDone} from './Play';
import {ownLesson} from './own';
import {handsMatch,type HandsTool} from './tools/Hands';

describe('The climb',()=>{
 it('moves up after two right in a row, and down after two misses',()=>{
  let s=freshClimb();s=climbNext(s,'first',4,'a');expect(s.level).toBe(0);s=climbNext(s,'first',4,'b');expect(s.level).toBe(1);
  s=climbNext(s,'helped',4,'c');expect([s.level,s.run]).toEqual([1,0]);
  s=climbNext(s,'shown',4,'d');expect(s.level).toBe(1);s=climbNext(s,'shown',4,'e');expect(s.level).toBe(0);expect(s.top).toBe(1);
 });
 it('ends at the top, and never goes on for ever',()=>{
  let s=freshClimb();for(let i=0;i<8;i++)s=climbNext(s,'first',4,String(i));expect(s.over).toBe(true);expect(s.top).toBe(4);
  s=freshClimb();let n=0;while(!s.over&&n<99){s=climbNext(s,n%2?'first':'helped',4,String(n));n++;}expect(n).toBe(MOST);
 });
 it('has at least two levels of questions in every lesson',()=>{
  for(const l of LESSONS){const levels=climbLevels(l,7);expect(levels.length,l.id).toBeGreaterThanOrEqual(2);for(const v of levels)expect(!!v.gen||(v.papers?.length??0)>0,l.id).toBe(true);}
 },60000);
});
describe('Hands-on challenges',()=>{
 it('start unfinished and can be finished',()=>{
  let n=0;for(const l of LESSONS)for(const r of ownLesson(l.id)?.play??[]){n++;expect(roundDone(r,r.tool),`${l.id}: ${r.ask}`).toBe(false);if(r.done)expect(roundDone(r,r.done),`${l.id}: ${r.ask}`).toBe(true);}
  expect(n).toBeGreaterThan(740);
 });
 it('do not mind the order of taps or which coins make the amount',()=>{
  const grid=(on:number[]):HandsTool=>({kind:'hands',mode:'grid',w:3,h:3,on});expect(handsMatch(grid([4,1]),grid([1,4]))).toBe(true);expect(handsMatch(grid([4]),grid([1,4]))).toBe(false);
  const pay=(paid:number[]):HandsTool=>({kind:'hands',mode:'pay',coins:[50,100],paid});expect(handsMatch(pay([2,0]),pay([0,1]))).toBe(true);
 });
});
