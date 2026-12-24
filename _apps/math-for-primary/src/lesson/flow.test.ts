import {describe,expect,it} from 'vitest';
import {lessonById} from '../teach/catalog';
import {FLOW_IDS,loadFlow} from './index';
import {faults} from './check';

describe('Rebuilt lessons',()=>{
 for(const id of FLOW_IDS)it(`${id}: short screens, true pictures, a reply to every slip`,async()=>{expect(lessonById(id)).toBeDefined();expect(faults(await loadFlow(id))).toEqual([]);});
 it('puts practice questions on the right hill',async()=>{
  const p=(await loadFlow('p4s-wn-02')).picture!;
  expect(p('Round 1624 to the nearest 100.')).toEqual({hill:{lo:1600,hi:1700},ball:1624});
  expect(p('Round the number to the nearest hundred. 14396')).toEqual({hill:{lo:14300,hi:14400},ball:14396});
  expect(p('Round 8,050 to the nearest 1,000.')).toEqual({hill:{lo:8000,hi:9000},ball:8050});
  expect(p('Add 204 to 39 tens. Round off the answer to the nearest ten.')).toBeNull();
 });
});
