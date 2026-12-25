import {describe,expect,it} from 'vitest';
import {activitiesFor} from './catalog';
import {foundationPatterns} from './foundationPapers';
import {measurePaperTopics,practicePaperTopics} from './practicePaper';
import {CURRICULUM_SKILLS} from '../school/curriculum';
const PATHS=[[1,'standard'],[2,'standard'],[3,'standard'],[4,'standard'],[5,'standard'],[6,'standard'],[5,'foundation'],[6,'foundation']] as const;
describe('saved paper topics',()=>{
 for(const [level,track] of PATHS)it(`P${level} ${track} matches the question types (if not: node scripts/build-paper-topics.mjs)`,()=>{expect(practicePaperTopics(level,track)).toEqual(measurePaperTopics(level,track));});
});
describe('Foundation practice',()=>{
 it('uses only skills from the Foundation syllabus, and gives every year plenty',()=>{
  for(const level of [5,6]){const list=foundationPatterns(level),ids=new Set(CURRICULUM_SKILLS.filter(s=>s.track==='foundation'&&s.level<=level).map(s=>s.id));
   expect(list.length).toBeGreaterThan(level===5?200:60);expect(new Set(list.map(p=>p.parameter)).size).toBe(list.length);
   for(const p of list){for(const id of p.skillIds)expect(ids.has(id),`${p.parameter}: ${id}`).toBe(true);expect(p.skillIds[0].startsWith(`P${level}.F.`),p.parameter).toBe(true);}}
 });
 it('lets a child practise almost every skill by itself',()=>{for(const [level,track] of PATHS){const skills=CURRICULUM_SKILLS.filter(s=>s.level===level&&s.track===track),have=new Set(activitiesFor(level,track).filter(a=>a.kind!=='paper'||a.onlySkill).map(a=>a.skillIds[0]));expect(skills.filter(s=>!have.has(s.id)).length,`P${level} ${track}`).toBeLessThanOrEqual(2);}});
});
