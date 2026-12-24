import {useEffect,useState} from 'react';
import {FilmPlayer} from '../film/FilmPlayer';
import {hasFlow,loadFlow} from '../lesson';
import type {Film} from '../stage/types';
import {lessonById} from '../teach/catalog';
import {SoundToggle} from '../ui/Adventure';
import {Icon} from '../ui/Icon';
import {WalkthroughControls} from './WalkthroughControls';
import {frameNarration} from './frames';
import {CinemaModel} from './CinemaModel';
import {CinemaCheck,quickCheck} from './CinemaCheck';
import {VOICE} from '../teach/voice';
import '../teach/teach.css';
import './studio.css';
import './cinema.css';
/** The lesson’s own film when it has one; otherwise the older step-by-step pictures. */
export function WatchLesson({id}:{id:string}){
 const lesson=lessonById(id),[film,setFilm]=useState<Film|null|undefined>(()=>hasFlow(id)?undefined:null);
 useEffect(()=>{if(!hasFlow(id))return;let on=true;loadFlow(id).then(f=>{if(on)setFilm(f.film??null);}).catch(()=>{if(on)setFilm(null);});return()=>{on=false;};},[id]);
 if(lesson&&film===undefined)return <main className="film" aria-busy="true"/>;
 return lesson&&film?<FilmPlayer lesson={lesson} film={film}/>:<StepPictures id={id}/>;
}
function StepPictures({id}:{id:string}){
 const lesson=lessonById(id),[at,setAt]=useState(0);
 if(!lesson)return <main className="teach"><h1>Let’s find a walkthrough.</h1><a className="btn" href="#/watch">Watch & learn</a></main>;
 const explanation=lesson.stages.find(s=>s.kind==='explain'&&s.frames?.length),worked=lesson.stages.find(s=>s.kind==='worked'),frames=explanation?.kind==='explain'?explanation.frames!:worked?.kind==='worked'?worked.steps:[],f=frames[at];
 if(!f)return <main className="teach"><h1>{lesson.title}</h1><a className="btn" href={`#/teach/${id}`}>Open lesson</a></main>;
 const last=at===frames.length-1,idea=VOICE.get(id)?.idea;
 return <main className="player teach lesson-player watch-player" data-level={lesson.level}>
  <header className="player-bar"><div className="player-bar-inner"><a href="#/watch" className="player-close" aria-label="Back to Watch lessons"><Icon name="close" size={24}/></a><h1>{lesson.title}</h1><div className="player-bar-end"><SoundToggle compact/></div>
   <div className="step-tiles" role="progressbar" aria-label={`Picture ${at+1} of ${frames.length}`} aria-valuemin={1} aria-valuemax={frames.length} aria-valuenow={at+1}>{frames.map((_,i)=><i key={i} className={i<at?'done':i===at?'now':''}/>)}</div></div></header>
  <div className="player-body"><section className="stage-card" aria-label="Moving picture lesson">
   <figure className="teaching-figure"><CinemaModel tool={f.tool}/></figure>
   <h2>{explanation?.title??lesson.title}</h2><p className="picture-count">Picture {at+1} of {frames.length}</p>
   <div className="visual-tutor-say" aria-live="polite"><p>{f.text}</p></div>
   {f.math&&<p className="stage-math" key={f.math}>{f.math}</p>}
   <div className="cinema-transport"><WalkthroughControls compact segments={frames.map(frame=>frameNarration(frame))} index={at} onFrame={setAt}/></div>
   {(f.because||f.caption)&&<details className="cinema-insight"><summary>Why does this work?</summary><p>{f.because??f.caption}</p></details>}
   {last&&idea&&<section className="big-idea"><span>The big idea</span><p>{idea}</p></section>}
   {last&&quickCheck(f.tool)&&<CinemaCheck key={id} tool={f.tool}/>}
  </section></div>
  <nav className="player-foot" aria-label="Picture steps"><div className="player-foot-inner">{at>0&&<button className="btn-line" onClick={()=>setAt(n=>n-1)}>Back</button>}<span className="stage-need"/>{last?<a className="btn-main" href={`#/teach/${id}`}>Try it yourself</a>:<button className="btn-main" onClick={()=>setAt(n=>n+1)}>Next picture</button>}</div></nav>
 </main>;
}
