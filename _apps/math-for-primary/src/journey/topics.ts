import type {Track} from '../school/curriculum';
import type {ProgressState} from '../state/progress';
import {PRACTICE_TOPIC_NAMES} from '../primary/topicPractice';
import {lessonsForLevel,type LessonMeta} from '../teach/index';
import {lessonState} from '../teach/progress';

export const topicCode=(skillId:string)=>skillId.split('.')[2]??'WN';
export interface TopicGroup {code:string;title:string;lessons:LessonMeta[]}
/** Lessons in teaching order, grouped by syllabus topic. Each topic is one place on the journey. */
export function byTopic(lessons:LessonMeta[]):TopicGroup[]{
 const groups=new Map<string,LessonMeta[]>();for(const l of lessons){const code=topicCode(l.skillIds[0]);groups.set(code,[...(groups.get(code)??[]),l]);}
 return [...groups].map(([code,items])=>({code,title:PRACTICE_TOPIC_NAMES[code]??code,lessons:items}));
}
export const lessonDone=(progress:ProgressState,l:Parameters<typeof lessonState>[1])=>['learned','mastered','due'].includes(lessonState(progress,l,undefined));
/** Every topic of a year with how much of it is finished. This is the whole state of the journey. */
export const journeyTopics=(progress:ProgressState,level:number,track:Track)=>byTopic(lessonsForLevel(level,track)).map(t=>({...t,done:t.lessons.filter(l=>lessonDone(progress,l)).length,total:t.lessons.length}));
