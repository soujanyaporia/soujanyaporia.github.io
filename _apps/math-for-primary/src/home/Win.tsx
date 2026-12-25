import {useEffect,useState} from 'react';
import type {Track} from '../school/curriculum';
import {speak,stopSpeaking} from '../lib/speech';
import {recordingFor} from '../media/narration';
import {allStars,newlyWon,toldAbout} from './garage';
import {readWorld,wallet} from '../explore/save';
import {nowYouCan} from './words';
import {themeKey} from '../game3d/World3D';
import {themeOf} from '../game3d/themes';
import {byTopic,lessonDone} from '../journey/topics';
import {browserStorage} from '../primary/sessionStore';
import {useProgress} from '../state/ProgressContext';
import {lessonsForLevel} from '../teach/index';
import type {Lesson} from '../teach/model';
import {CompletionParty} from '../ui/Adventure';
import {Charged} from './Battery';
import {Photo} from './Story';
import './home.css';

const CHEERS=['You did it!','Hooray!','Brilliant driving!','Way to go!','High five!'];
/** The end of a lesson: the animals cheer, say what the child can do now, and offer the next stop. */
export function Win({lesson,can,stars,again}:{lesson:Lesson;can:string;stars:number;/** Climb once more, when there are stars left to win. */again?:()=>void}){
 const {progress,scope}=useProgress(),world=themeOf(browserStorage()?.getItem(themeKey(scope))).id,track:Track=lesson.level<5?'standard':lesson.track==='both'?progress.primary?.selection?.track??'standard':lesson.track;
 const list=lessonsForLevel(lesson.level,track),here=list.findIndex(l=>l.id===lesson.id),done=(l:(typeof list)[number])=>l.id===lesson.id||lessonDone(progress,l),next=list.slice(here+1).find(l=>!done(l))??list.find(l=>!done(l)),count=list.filter(done).length;
 const topic=byTopic(list).find(t=>t.lessons.some(l=>l.id===lesson.id)),whole=!!topic&&topic.lessons.every(done);
 const won=allStars(progress),[prizes]=useState(()=>{const total=won+(progress.nodes[`learn.${lesson.id}`]?0:stars),w=readWorld(scope,won),left=wallet(progress,w)+total-won;return newlyWon(scope,total).filter(p=>p.stars<=left&&!w.owned.includes(p.id));});
 useEffect(()=>{toldAbout(scope,won);},[scope,won]);
 useEffect(()=>{const say=nowYouCan(can);if(lesson.level>2||!progress.settings.sound||!recordingFor(say))return;const t=window.setTimeout(()=>speak(say),1500);return()=>{clearTimeout(t);stopSpeaking();};},[]);// eslint-disable-line react-hooks/exhaustive-deps
 return <main className="arrive win"><section className="hero" aria-label="Lesson finished"><Photo id={world} eager/><CompletionParty/>
  <div className="bubble hello"><p className="win-cheer">{!next?`You finished every lesson in P${lesson.level}!`:whole?`You finished ${topic!.title}!`:CHEERS[Math.max(0,here)%CHEERS.length]}</p>
   <div className="win-stars" role="img" aria-label={`${stars} of 3 stars`}>{[1,2,3].map(n=><i key={n} className={n<=stars?'on':''} style={{animationDelay:`${.25+n*.22}s`}}>★</i>)}</div>
   <p className="win-now">Now you can</p><h1>{can}</h1>
   {prizes.length>0&&<p className="win-prize"><b>You can buy this now:</b> {prizes[0].what}. Look in the garage.</p>}
   {next&&<a className="resume win-next" href={`#/teach/${next.id}`}><span>Next lesson</span><b>{next.title}</b></a>}
   <div className="win-more">{again&&<button type="button" onClick={again}>Get more stars</button>}<a href="#/play">Play on the map</a><a href="#/">All lessons</a></div>
   <Charged scope={scope}/><div className="win-bar"><i style={{width:`${100*count/Math.max(1,list.length)}%`}}/></div><p className="small">{count} of {list.length} lessons done in P{lesson.level}</p></div></section></main>;
}
