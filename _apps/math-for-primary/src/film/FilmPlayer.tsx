import {useCallback,useEffect,useRef,useState} from 'react';
import {playNarration,recordingFor,type VoicePlayback} from '../media/narration';
import {Stage} from '../stage/Stage';
import type {Film} from '../stage/types';
import type {Lesson} from '../teach/model';
import {Icon} from '../ui/Icon';
import {useFeedbackSound} from '../ui/Adventure';
import {themeKey} from '../game3d/World3D';
import {themeOf,type ThemeId} from '../game3d/themes';
import {Photo} from '../home/Story';
import {browserStorage} from '../primary/sessionStore';
import {useProgress} from '../state/ProgressContext';
import './film.css';

/** The animal that drives in each world tells the story there. */
const HOST:Record<ThemeId,string>={singapore:'otter',dino:'dino',alps:'fox',paris:'cat',london:'corgi',newyork:'raccoon',dubai:'fennec'};
/** The scene to show. Before the start it is the first one; after the end it stays on the last one. */
export const sceneAt=(film:Film,at:number)=>film.scenes[Math.max(0,Math.min(film.scenes.length-1,at))];
const wordsIn=(s:string)=>s.trim().split(/\s+/);
/**
 * “Watch first”: a short film. The picture moves while the voice talks, and each word lights up as it is said.
 * At a question the film waits for the child’s guess, and then shows why.
 */
export function FilmPlayer({lesson,film}:{lesson:Lesson;film:Film}){
 const {scope}=useProgress(),[world]=useState(()=>themeOf(browserStorage()?.getItem(themeKey(scope))).id),n=film.scenes.length,[at,setAt]=useState(-1),[playing,setPlaying]=useState(false),[part,setPart]=useState(0),[over,setOver]=useState(false),[guess,setGuess]=useState<number|null>(null),[won,setWon]=useState(false),sound=useFeedbackSound(),voice=useRef<VoicePlayback|null>(null),from=useRef(0),scene=sceneAt(film,at),ended=at>=n;
 const go=useCallback((i:number,play=true)=>{from.current=0;setAt(i);setPart(0);setOver(false);setGuess(null);setWon(false);setPlaying(play&&i<n);},[n]);
 // Speak the scene, or keep the same pace in silence when there is no recording.
 useEffect(()=>{if(!playing||at<0||at>=n||over)return;const say=film.scenes[at].say;
  if(recordingFor(say)){let live=true;voice.current=playNarration(say,{startAt:from.current,onTime:t=>{from.current=t;},onProgress:f=>{if(live)setPart(f);},onEnd:()=>{if(live){setPart(1);setOver(true);}},onError:()=>{if(live){setPart(1);setOver(true);}},onInterrupt:()=>{if(live)setPlaying(false);}});return()=>{live=false;voice.current?.stop();voice.current=null;};}
  const long=1100+wordsIn(say).length*340,began=performance.now()-from.current*1000,t=window.setInterval(()=>{const ms=performance.now()-began;from.current=ms/1000;setPart(Math.min(1,ms/long));if(ms>=long){clearInterval(t);setOver(true);}},90);return()=>clearInterval(t);
 },[playing,at,over,film,n]);
 useEffect(()=>{if(!over||!playing||at<0||at>=n)return;if(scene.ask&&!won)return;const t=window.setTimeout(()=>{if(at+1<n)go(at+1);else{setAt(n);setPlaying(false);}},won?950:900);return()=>clearTimeout(t);},[over,playing,at,won,n,scene,go]);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.target instanceof HTMLButtonElement&&e.key===' ')return;if(e.key==='ArrowRight'&&at<n)go(Math.min(n,at+1));if(e.key==='ArrowLeft'&&at>0)go(at-1);if(e.key===' '){e.preventDefault();if(at<0||at>=n)go(0);else setPlaying(p=>!p);}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k);},[at,n,go]);
 const words=wordsIn(scene.say),total=scene.say.length,host=HOST[world],talking=playing&&!over&&at>=0&&!ended,asking=!!scene.ask&&over&&!won&&at>=0&&!ended;let seen=0;
 const pic=ended?(film.scenes[n-1].then??film.scenes[n-1].pic):scene.then&&(part>.42||over)?scene.then:scene.pic;
 return <main className="film" data-level={lesson.level}><Photo id={world} eager/>
  <header className="film-top"><a href="#/" aria-label="Close"><Icon name="close" size={26}/></a><h1>{lesson.title}</h1><div className="film-bar" role="progressbar" aria-label={`Part ${Math.max(1,Math.min(n,at+1))} of ${n}`} aria-valuemin={1} aria-valuemax={n} aria-valuenow={Math.max(1,Math.min(n,at+1))}>{film.scenes.map((s,i)=><button key={i} type="button" tabIndex={-1} aria-label={`Part ${i+1}`} className={s.ask?'is-ask':''} onClick={()=>go(i)}><i style={{width:`${i<at?100:i===at?Math.round(part*100):0}%`}}/></button>)}</div></header>
  <section className="film-screen"><div className="film-board">
   <Stage pic={pic} label={scene.say} span={850}/>
   {at<0&&<button type="button" className="film-play" aria-label="Play the film" onClick={()=>go(0)}><span><Icon name="play" size={64} filled/></span></button>}
   {ended&&<div className="film-end"><p>Now you try.</p><a className="film-go" href={`#/teach/${lesson.id}`}>Start the lesson</a><button type="button" onClick={()=>go(0)}><Icon name="refresh" size={22}/>Watch again</button></div>}
  </div></section>
  <section className="film-say"><img src={`${import.meta.env.BASE_URL}friends/${host}.webp`} alt="" width="150" height="150" className={talking?'talks':won?'hops':''}/>
   <div className="film-words">{at>=0&&!ended?<>{(guess===null||won||!scene.ask)&&<p aria-label={scene.say}>{words.map((w,i)=>{const on=seen/total<=part;seen+=w.length+1;return <span key={i} className={on||over?'on':''}>{w} </span>;})}</p>}{guess!==null&&!won&&scene.ask&&<p className="film-no" role="status">{scene.ask.no[guess]}</p>}
    {scene.ask&&(asking||won)&&<div className="film-ask">{scene.ask.options.map((o,i)=><button key={o} type="button" disabled={won} className={guess===i?(i===scene.ask!.ok?'good':'bad'):''} onClick={()=>{setGuess(i);if(i===scene.ask!.ok){sound('correct');setWon(true);setPlaying(true);}else sound('retry');}}>{o}</button>)}</div>}</>:<p className="film-hello">{ended?'That is the whole idea!':'Press play. I will show you.'}</p>}</div></section>
  <nav className="film-keys" aria-label="Film controls"><button type="button" aria-label="Back" disabled={at<=0} onClick={()=>go(Math.min(at,n)-1)}><Icon name="back" size={28}/></button><button type="button" className="main" aria-label={playing?'Pause':'Play'} onClick={()=>{if(at<0||ended)go(0);else setPlaying(p=>!p);}}><Icon name={playing?'pause':'play'} size={34} filled/></button><button type="button" aria-label="Next" disabled={at<0||ended} onClick={()=>go(at+1)}><Icon name="back" size={28} style={{transform:'scaleX(-1)'}}/></button></nav>
 </main>;
}
