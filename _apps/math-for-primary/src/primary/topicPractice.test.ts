import {it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {practiceTopicHref,topicPracticeChoices} from './topicPractice';
import {ACTIVITIES} from './catalog';
import {parseRoute,href} from '../app/router';
import {lessonMeta,LESSON_INDEX} from '../teach/index';
import {lessonApplication,lessonApplications} from '../teach/lessonApplicationSelection';
import {LessonApplication} from '../teach/LessonApplicationCard';
import {lessonTopicPractice} from '../teach/lessonPractice';
import {correctAnswer} from './generate';
import {responseReady} from './answerFormat';
import {makeQuestion} from './generate';
import {paperReasoningFamily} from './paperBlueprints';
it('links grade-specific topics to paper setup without losing the selected path',()=>{
 for(const [level,track] of [[1,'standard'],[5,'standard'],[6,'foundation']] as const){const link=practiceTopicHref(level,track,'DEC');expect(parseRoute(link)).toEqual({name:'papers',level,track,topic:'DEC'});expect(href(parseRoute(link))).toBe(link);}
 expect(parseRoute('#/papers/p2f/DEC')).toEqual({name:'papers'});expect(parseRoute('#/papers')).toEqual({name:'papers'});
 const choices=topicPracticeChoices(ACTIVITIES.filter(a=>a.level===5&&a.track==='standard'));expect(choices.find(t=>t.code==='DEC')?.examples).toContain('Plan equal ribbon pieces');
 expect(lessonTopicPractice(lessonMeta('p5s-dec-01')!)?.href).toBe('#/papers/p5s/DEC');
});
it('ends lessons with paper questions that need nothing taught later',()=>{
 let available=0;
 for(const lesson of LESSON_INDEX){const e=lessonApplication(lesson,17);if(!e)continue;available++;expect(e.activity.level).toBe(lesson.level);expect(e.activity.skillIds.some(id=>lesson.skillIds.includes(id))).toBe(true);const at=LESSON_INDEX.indexOf(lesson),taught=new Set(LESSON_INDEX.slice(0,at+1).filter(l=>l.level===lesson.level).flatMap(l=>l.skillIds));expect(e.activity.skillIds.every(id=>taught.has(id)||Number(id.match(/^P(\d+)/)?.[1])<lesson.level),lesson.id).toBe(true);expect(correctAnswer(e.question,e.question.answer),lesson.id).toBe(true);expect(responseReady(e.question,e.question.answer),lesson.id).toBe(true);expect(e.question.workedSteps?.length,lesson.id).toBeGreaterThan(0);}
 expect(available).toBeGreaterThan(150);
 for(const lesson of LESSON_INDEX){const {examples}=lessonApplications(lesson,17);expect(examples.length,lesson.id).toBeGreaterThan(0);expect(new Set(examples.map(e=>e.question.prompt+(e.question.context??[]).join()+JSON.stringify(e.question.picture??e.question.display??''))).size,lesson.id).toBe(examples.length);for(const e of examples)expect(correctAnswer(e.question,e.question.answer),lesson.id).toBe(true);}
 const lesson=lessonMeta('p5s-dec-01')!;const a=lessonApplication(lesson,17);expect(a).toEqual(lessonApplication(lesson,17));expect(a?.question.context?.length).toBeGreaterThan(0);
 const html=renderToStaticMarkup(createElement(LessonApplication,{lesson,seed:17}));expect(html).toContain('In a school paper');expect(html).toContain('Question 1 of 3');
});
it('does not count correction wording as a second compound-mass conversion pattern',()=>{
 const plain=ACTIVITIES.find(a=>a.parameter==='p5-convert')!,correction=ACTIVITIES.find(a=>a.parameter==='b12d-conversion-mistake')!;
 expect(paperReasoningFamily(plain,makeQuestion(plain,17,0))).toBe(paperReasoningFamily(correction,makeQuestion(correction,17,0)));
});
