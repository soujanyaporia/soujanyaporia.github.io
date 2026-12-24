import type {Activity} from './catalog';
import type {Track} from '../school/curriculum';
import {makeQuestion} from './generate';
import {paperReasoningFamily,paperCompositionGroup} from './paperBlueprints';
import {hashString} from '../engine/random';
import {DAILY_DAYS,DAILY_QUESTIONS,dailyPlanDay,parseDailyId,provideDailySources,type DailyTopic} from './dailyCalendar';
export * from './dailyCalendar';

export const DAILY_PLAN_VERSION=15;
/** Cache by catalogue identity; each path is deterministic and independent of opening order. */
const sourcePlans=new WeakMap<Activity[],Map<string,Activity[][]>>();
type SourceProfile={families:string[];applied:boolean};
const sourceProfiles=new WeakMap<Activity,SourceProfile>();
/** Sample lazily: generate.ts imports the daily dispatcher, so never generate at module initialisation. */
function sourceProfile(activity:Activity):SourceProfile{
 const known=sourceProfiles.get(activity);if(known)return known;
 const questions=Array.from({length:4},(_,i)=>makeQuestion(activity,hashString(`daily-profile:${activity.id}:${i}`),i));
 const families=[...new Set(questions.map(q=>paperReasoningFamily(activity,q)))];
 const applied=questions.every(q=>{const group=paperCompositionGroup(activity,q);return group==='story'||group==='visual-data'||!!(q.gridDrawing||q.angleConstruction||q.structuredResponse||q.numberSentence||q.grouping);});
 const profile={families,applied};sourceProfiles.set(activity,profile);return profile;
}
function buildSourcePlan(level:number,track:Track,activities:Activity[]):Activity[][]{
 const used=new Map<string,number>(),days:Activity[][]=[];
 for(let day=1;day<=DAILY_DAYS;day++){
  const plan=dailyPlanDay(level,track,day,activities);if(!plan)return [];
  const {topic,available,topicIndex,topics}=plan;
  const introducedSkills=new Set([...topics.slice(0,topicIndex).flatMap(t=>t.activities),...available].flatMap(a=>a.skillIds));
  const readyPaper=(t:DailyTopic)=>t.paper.filter(a=>a.skillIds.every(id=>{
   if(introducedSkills.has(id)||Number(id.match(/^P(\d+)/)?.[1])<level)return true;
   const prerequisite=topics.findIndex(part=>part.code===id.split('.')[2]);
   return prerequisite>=0&&(prerequisite<topicIndex||prerequisite===topicIndex&&available.length===topic.activities.length);
  }));
  // Least-used ready tasks avoid starving larger paper pools or skills whose prerequisites
  // become available in a later topic. No task can appear before its prerequisites.
  const earlier=topics.find(t=>t.code==='REVIEW'); // work from earlier years comes back on every weekly review day
  const eligible=plan.review?[...topics.slice(0,topicIndex+1).flatMap(readyPaper),...(earlier?readyPaper(earlier):[])]:readyPaper(topic);
  const baseline=plan.review?[...topics.slice(0,topicIndex).flatMap(t=>t.activities),...available]:available;
  const pool=[...new Map([...baseline,...eligible].map(a=>[a.id,a])).values()];
  const picked=new Map<string,number>(),families=new Map<string,number>(),sources:Activity[]=[];
  const record=(a:Activity)=>{sources.push(a);used.set(a.id,(used.get(a.id)??0)+1);picked.set(a.id,(picked.get(a.id)??0)+1);for(const f of sourceProfile(a).families)families.set(f,(families.get(f)??0)+1);};
  // Keep one introduced task as the teaching anchor. The other five positions
  // can use ready school-paper tasks rather than four copies of the first drill.
  record(baseline.reduce((best,a)=>(used.get(a.id)??0)<(used.get(best.id)??0)?a:best));
  const appliedFamilies=new Set(pool.filter(a=>sourceProfile(a).applied).flatMap(a=>sourceProfile(a).families));
  const appliedTarget=Math.min(2,appliedFamilies.size);
  const compare=(a:number[],b:number[])=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;};
  while(sources.length<DAILY_QUESTIONS){
   const appliedCount=sources.filter(a=>sourceProfile(a).applied).length;
   const score=(a:Activity)=>{const profile=sourceProfile(a);return [Math.max(...profile.families.map(f=>families.get(f)??0)),picked.get(a.id)??0,Number(appliedCount<appliedTarget&&!profile.applied),used.get(a.id)??0,a.kind==='paper'?0:1];};
   const next=pool.reduce((best,a)=>compare(score(a),score(best))<0?a:best);record(next);
  }
  days.push(sources);
 }
 return days;
}
/** Six sources a day; every fifth day revisits introduced topics and less-practised paper tasks. */
export function dailySources(activity:Activity,activities:Activity[]):Activity[]{
 const address=parseDailyId(activity.id);if(!address)return [];
 let paths=sourcePlans.get(activities);if(!paths){paths=new Map();sourcePlans.set(activities,paths);}
 const key=`${address.level}:${address.track}`;
 if(!paths.has(key))paths.set(key,buildSourcePlan(address.level,address.track,activities));
 return [...(paths.get(key)![address.day-1]??[])];
}
export function sourceForDailyQuestion(activity:Activity,index:number,activities:Activity[]):Activity{
 const sources=dailySources(activity,activities);if(!sources.length)throw new Error(`Invalid daily practice: ${activity.id}`);
 return sources[((index%DAILY_QUESTIONS)+DAILY_QUESTIONS)%DAILY_QUESTIONS];
}
provideDailySources(dailySources);
