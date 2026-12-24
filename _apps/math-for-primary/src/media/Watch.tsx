import {useState} from 'react';
import {byTopic,LevelPicker,useLevel} from '../primary/PrimaryHome';
import {activityById} from '../primary/catalog';
import {TopicPreview} from '../primary/TopicPreview';
import {lessonsForLevel} from '../teach/index';
import {matchesLesson} from '../teach/learningUi';
import {Icon} from '../ui/Icon';
import '../teach/teach.css';
import './studio.css';
/** The narrated picture explanations from the lessons, to watch on their own. */
export function WatchLibrary(){
 const {level,track,select}=useLevel(),[query,setQuery]=useState(''),shown=lessonsForLevel(level,track).filter(l=>matchesLesson(l,query));
 return <main className="learn-page" data-level={level}>
  <header className="learn-top"><div><h1>Watch lessons</h1><p>Moving pictures with a voice. Pause, go back, or watch again.</p></div><div className="level-row"><LevelPicker level={level} track={track} onSelect={select}/></div></header>
  <label className="learn-search"><span className="sr-only">Find something to watch</span><Icon name="search" size={23}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find one: fractions, clocks, division…"/></label>
  <p className="sr-only" role="status">{shown.length} to watch</p>
  {byTopic(shown).map(g=><section className="lesson-group" key={g.code}><header><h2>{g.title}</h2></header><ul className="skill-list">{g.lessons.map(l=><li key={l.id}><a href={`#/watch/${l.id}`}><TopicPreview kind={activityById(l.activityId)?.kind??'count'}/><span><strong>{l.title}</strong><small><Icon name="play" size={14} filled/> Watch</small></span></a></li>)}</ul></section>)}
  {!shown.length&&<section className="lesson-none"><h2>Nothing matches “{query.trim()}”</h2><p>Try a shorter word, or choose another level.</p></section>}
 </main>;
}
