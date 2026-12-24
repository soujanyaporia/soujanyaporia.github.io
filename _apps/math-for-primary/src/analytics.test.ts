import {afterEach,describe,expect,it,vi} from 'vitest';
import {LIVE_HOST,learningEvent,loaderScript,pagePath,trackLearning,trackPage} from './analytics';
import {parseRoute} from './app/router';

afterEach(()=>vi.unstubAllGlobals());
describe('Google Analytics',()=>{
 it('names pages from the app’s own list, and never passes on a code from the address',()=>{
  expect(pagePath(parseRoute('#/'))).toBe('/singapore-primary-maths/');
  expect(pagePath(parseRoute('#/teach/p6s-circle-03/challenge'))).toBe('/singapore-primary-maths/app/teach/p6s-circle-03/challenge');
  expect(pagePath(parseRoute('#/papers/p6s/FRAC'))).toBe('/singapore-primary-maths/app/papers/p6s/FRAC');
  expect(pagePath(parseRoute('#/guest?restore=otter-lamp-river-stone'))).not.toContain('otter');
  expect(pagePath(parseRoute('#/activity/mei%40school.sg'))).toBe('/singapore-primary-maths/app/activity/other');
 });
 it('sends results but not what was typed or who typed it',()=>{
  const e=learningEvent({id:'x',at:1,kind:'primary_answer',activityId:'p4s-divide-n5',questionKey:'secret-key',answer:'My name is Mei',correct:false,firstTry:false,hints:1,tries:2})!;
  expect(e[0]).toBe('question_answered');expect(e[1]).toMatchObject({activity_id:'p4s-divide-n5',level:4,correct:false,tries:2,hints:1});expect(JSON.stringify(e)).not.toMatch(/Mei|secret/);
  expect(learningEvent({id:'s',at:1,kind:'settings',patch:{}})).toBeNull();
 });
 it('keeps ad features off, counts only the live site, and counts each event once',()=>{
  expect(loaderScript('/singapore-primary-maths/lessons/')).toContain('allow_ad_personalization_signals:false');expect(loaderScript('/a')).toContain(LIVE_HOST);
  const page=(hostname:string)=>{const w={location:{hostname,origin:`https://${hostname}`},dataLayer:undefined as unknown[]|undefined};vi.stubGlobal('window',w);vi.stubGlobal('document',{createElement:()=>({}),head:{append(){}}});return w;};
  const local=page('localhost');trackPage({name:'home'});expect(local.dataLayer).toBeUndefined();
  const live=page(LIVE_HOST);trackPage({name:'daily'});const done={id:'done-1',at:1,kind:'session' as const,stars:3,lessonId:'learn.p1s-wn-01'};trackLearning(done);trackLearning(done);
  const sent=live.dataLayer!.map(a=>Array.from(a as ArrayLike<unknown>));
  expect(sent.filter(a=>a[1]==='page_view')).toHaveLength(1);expect(sent.filter(a=>a[1]==='lesson_complete')).toHaveLength(1);
  expect(sent.find(a=>a[0]==='config')![2]).toMatchObject({allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:false});
 });
});
