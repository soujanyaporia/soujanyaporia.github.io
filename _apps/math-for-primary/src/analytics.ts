import {href,type Route} from './app/router';
import type {ProgressEvent} from './school/events';

/**
 * Google Analytics for the whole app. It uses the same tag as the main website, so a visitor who moves
 * between the two is counted once.
 *
 * What is sent: pages opened, lessons and activities, whether answers were right, stars and paper scores,
 * and whether the visitor is a guest, a pupil or staff. What is never sent: names, usernames, emails,
 * nicknames, account or class IDs, recovery codes, and the text somebody typed. Google's terms forbid
 * personal details, and the web address here can hold a recovery code, so nothing below reads it directly.
 * Say so in the About page (AboutScreen.tsx) whenever this list changes.
 */
export const TAG_ID='G-H4JB4HZRJ2';
/** Only the live site counts. Development, tests and copies of the site send nothing. */
export const LIVE_HOST='soujanyaporia.github.io';
type Value=string|number|boolean;
type Params=Record<string,Value|undefined>;
declare global {interface Window {dataLayer?:unknown[]}}

/** Loads the tag, with every advertising feature off. Shared with the lesson guide pages by build-seo.mjs. */
export const loaderScript=(path:string)=>`if(location.hostname==='${LIVE_HOST}'){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${TAG_ID}',{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+${JSON.stringify(path)}});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${TAG_ID}';document.head.appendChild(s)}`;

const enabled=()=>typeof window!=='undefined'&&window.location.hostname===LIVE_HOST;
/** gtag reads the `arguments` object itself, not an array. */
function gtag(..._args:unknown[]){(window.dataLayer??=[]).push(arguments);}
let started=false;
function start(){
 if(started)return;started=true;
 gtag('js',new Date());
 gtag('config',TAG_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
 const s=document.createElement('script');s.async=true;s.src=`https://www.googletagmanager.com/gtag/js?id=${TAG_ID}`;document.head.append(s);
}

const safeId=(s:string|undefined)=>s&&/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(s)?s:undefined;
/** The page's own name, rebuilt from the app's list of pages. Anything unexpected in the address is dropped. */
export function pagePath(route:Route):string{
 const parts=href(route).replace(/^#\/?/,'').split('/').filter(Boolean).map(p=>safeId(p)??'other');
 return `/singapore-primary-maths/${parts.length?`app/${parts.join('/')}`:''}`;
}
export function trackPage(route:Route){
 if(!enabled())return;start();
 const path=pagePath(route),location=window.location.origin+path;
 gtag('set',{page_location:location,page_title:path});
 gtag('event','page_view',{page_location:location,page_title:path});
}
export function track(name:string,params:Params={}){
 if(!enabled())return;start();
 gtag('event',name,Object.fromEntries(Object.entries(params).filter(([,v])=>v!==undefined)));
}
export function trackVisitor(role:string|undefined){
 if(!enabled())return;start();
 gtag('set','user_properties',{visitor_type:role?role==='student'?'school pupil':'school staff':'guest'});
}

const levelOf=(id:string|undefined)=>{const m=/^(?:[a-z]+\.)?p([1-6])/.exec(id??'');return m?Number(m[1]):undefined;};
/** The analytics event for a learning event, or null when there is nothing to count. */
export function learningEvent(e:ProgressEvent):[string,Params]|null{
 switch(e.kind){
  case 'primary_answer':return ['question_answered',{activity_id:safeId(e.activityId),level:levelOf(e.activityId),correct:e.correct,first_try:e.firstTry,tries:e.tries,hints:e.hints}];
  case 'primary_complete':return ['activity_complete',{activity_id:safeId(e.activityId),level:levelOf(e.activityId),stars:e.stars}];
  case 'primary_selection':return ['level_selected',{level:e.level,track:e.track}];
  case 'session':return ['lesson_complete',{lesson_id:safeId(e.lessonId),level:levelOf(e.lessonId),stars:e.stars}];
  case 'attempt':return ['question_answered',{level:Number(e.outcome.level)||undefined,correct:e.outcome.correct,first_try:e.outcome.firstTry,tries:e.outcome.tries,hints:e.outcome.hints}];
  default:return null;
 }
}
const counted=new Set<string>();
export function trackLearning(e:ProgressEvent){
 if(!enabled()||counted.has(e.id))return;counted.add(e.id);
 const event=learningEvent(e);if(event)track(...event);
}
