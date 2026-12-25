import type {Track} from '../school/curriculum';
import {THEMES} from '../game3d/themes';
import {journeyTopics,lessonDone} from '../journey/topics';
import {useProgress} from '../state/ProgressContext';
import './passport.css';

/** A travel passport: every finished topic of the year is a stamp from one of the worlds. */
export function Passport({level,track}:{level:number;track:Track}){
 const {progress}=useProgress(),topics=journeyTopics(progress,level,track),got=topics.filter(t=>t.done===t.total).length;
 return <section className="passport" aria-labelledby="passport-title"><header><h2 id="passport-title">My passport</h2><p>{got===topics.length?'Every stamp is yours!':got?`${got} of ${topics.length} stamps. Finish a topic to win the next one.`:'Finish every lesson in a topic to win its stamp.'}</p></header>
  <ul>{topics.map((t,i)=>{const world=THEMES[i%THEMES.length],won=t.done===t.total,next=t.lessons.find(l=>!lessonDone(progress,l))??t.lessons[0];return <li key={t.code}><a className={won?'is-won':''} href={`#/teach/${next.id}`} aria-label={`${t.title}: ${won?'stamp won':`${t.done} of ${t.total} lessons done`}`} style={{'--turn':`${[-7,4,-3,8,-5,3,6][i%7]}deg`,'--got':`${360*t.done/t.total}deg`} as React.CSSProperties}>
   <span className="stamp"><img src={`${import.meta.env.BASE_URL}worlds/${world.id}.jpg`} alt="" width="150" height="150" loading="lazy"/>{won&&<i>{world.name}</i>}</span><b>{t.title}</b><small>{won?'Done!':`${t.done} of ${t.total}`}</small></a></li>;})}</ul></section>;
}
