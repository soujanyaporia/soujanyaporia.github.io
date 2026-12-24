import {ACTIVITIES,type Activity} from '../primary/catalog';
import {makeQuestion,type Question} from '../primary/generate';
import {paperCompositionGroup,paperReasoningFamily} from '../primary/paperBlueprints';
import {adaptedPattern} from '../primary/paperImports/catalog';
import {Rng,hashString} from '../engine/random';
import type {LessonMeta} from './handIndex';
import {LESSON_INDEX} from './index';
import {activityById} from '../primary/catalog';
type Scope=Pick<LessonMeta,'id'|'level'|'track'|'skillIds'>&{activityId?:string};
type Example={activity:Activity;question:Question};
const position=(id:string)=>LESSON_INDEX.findIndex(l=>l.id===id);
/** Taught by the time a pupil finishes this lesson: an earlier year, or an earlier lesson of the same year. */
function taughtBy(lesson:Scope):(skill:string)=>boolean{
 const at=position(lesson.id),known=new Set(LESSON_INDEX.filter((l,i)=>l.level===lesson.level&&i<=at).flatMap(l=>l.skillIds));
 return skill=>lesson.skillIds.includes(skill)||Number(skill[1])<lesson.level||at>=0&&known.has(skill);
}
/** Paper-style questions that use this lesson and nothing that has not been taught yet. */
function examplesFor(lesson:Scope,seed:number):Example[]{
 const taught=taughtBy(lesson),pool=ACTIVITIES.filter(a=>a.kind==='paper'&&a.parameter!=='mixed'&&a.level===lesson.level&&(lesson.track==='both'||a.track===lesson.track)&&adaptedPattern(a.parameter??'')&&a.skillIds.some(id=>lesson.skillIds.includes(id))&&a.skillIds.every(taught));
 const seen=new Set<string>(),problems:Example[]=[],sums:Example[]=[];
 for(const activity of new Rng(hashString(`${lesson.id}:${seed}`)).shuffle(pool)){
  const question=makeQuestion(activity,hashString(`${lesson.id}:${seed}:${activity.id}`),0),family=paperReasoningFamily(activity,question);
  if(seen.has(family))continue;
  seen.add(family);(paperCompositionGroup(activity,question)==='computation'?sums:problems).push({activity,question});
 }
 // The lesson's main skill first; plain sums only when there are not enough problems.
 const main=(e:Example)=>lesson.skillIds.includes(e.activity.skillIds[0]);
 return [...problems.filter(main),...problems.filter(e=>!main(e)),...sums];
}
const effort=(e:Example)=>(e.question.workedSteps?.length??1)*200+[e.question.prompt,...(e.question.context??[])].join(' ').length;
/** School-paper questions for this lesson, from short to long, each a different type. */
export const paperLadder=(lesson:Scope,seed:number,most=10):Question[]=>examplesFor(lesson,seed).slice(0,most).sort((a,b)=>effort(a)-effort(b)).map(e=>e.question);
export function lessonApplications(lesson:Scope,seed:number,count=3):{examples:Example[];fromPapers:boolean}{
 const all=examplesFor(lesson,seed).slice(0,6);
 // Climb: the shortest working, one in the middle, and the longest.
 const hard=(e:Example)=>(e.question.workedSteps?.length??1)*200+[e.question.prompt,...(e.question.context??[])].join(' ').length;
 all.sort((a,b)=>hard(a)-hard(b));
 if(all.length)return {fromPapers:true,examples:all.length<=count?all:Array.from({length:count},(_,i)=>all[Math.round(i*(all.length-1)/(count-1))])};
 // No school-paper type fits (Foundation lessons, mostly): a story, a question worked backwards and a stretch.
 const activity=lesson.activityId?activityById(lesson.activityId):undefined,seen=new Set<string>();
 return {fromPapers:false,examples:activity?[2,3,7].map(i=>({activity,question:makeQuestion(activity,hashString(`${lesson.id}:${seed}:own`),i)})).filter(e=>{const k=e.question.prompt+(e.question.context??[]).join();return !seen.has(k)&&!!seen.add(k);}):[]};
}
/** One paper-style question for a lesson; later indexes give more. */
export function lessonApplication(lesson:Scope,seed:number,index=0):Example|undefined{
 const examples=examplesFor(lesson,seed);if(!examples.length)return undefined;
 const selected=examples[index%examples.length];
 return index<examples.length?selected:{activity:selected.activity,question:makeQuestion(selected.activity,hashString(`${lesson.id}:${seed}:${index}:${selected.activity.id}`),index%6)};
}
