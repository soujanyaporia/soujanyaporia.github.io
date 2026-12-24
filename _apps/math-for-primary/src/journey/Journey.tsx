import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {Icon} from '../ui/Icon';
import {recordingFor} from '../media/narration';
import {speak} from '../lib/speech';
import {TILE_WORDS,type TileState} from '../ui/Mosaic';
import type {Track} from '../school/curriculum';
import {useProgress} from '../state/ProgressContext';
import {browserStorage} from '../primary/sessionStore';
import type {LessonMeta} from '../teach/index';
import {arrived,placeFor,readWorld,useWorldArt,WORLDS,worldInfo,worldStyle,writeWorld} from './themes';
import {Scene,Token} from './Scene';
import {journeyTopics,topicCode} from './topics';
import {tallTrail,trailPath,wideTrail,type Spot} from './trail';
import {PIECES,type WorldId} from './types';

const kv=browserStorage();
/** The world this child picked on this device. `chosen` is false until they have picked one. */
export function useWorld(){
 const {scope}=useProgress(),[pick,setPick]=useState<{scope:string;id:WorldId|null}>(()=>({scope,id:readWorld(kv,scope)}));
 useEffect(()=>setPick({scope,id:readWorld(kv,scope)}),[scope]);
 const chosen=pick.scope===scope?pick.id:readWorld(kv,scope),id=chosen??WORLDS[0].id;
 return {id,info:worldInfo(id),art:useWorldArt(id),chosen:chosen!==null,style:worldStyle(id),choose:(w:WorldId)=>{writeWorld(kv,scope,w);setPick({scope,id:w});}};
}
type WorldState=ReturnType<typeof useWorld>;
export type JourneyTopic=ReturnType<typeof journeyTopics>[number];

/** Paintings are large, so one is drawn only when it is about to be seen. */
function LateScene(p:Parameters<typeof Scene>[0]){
 const ref=useRef<HTMLDivElement>(null),[near,setNear]=useState(()=>typeof IntersectionObserver==='undefined');
 useEffect(()=>{if(near||!ref.current)return;const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting))setNear(true);},{rootMargin:'700px'});io.observe(ref.current);return()=>io.disconnect();},[near]);
 return <div className="late-scene" ref={ref}>{near&&<Scene {...p}/>}</div>;
}
function WorldPicture({id}:{id:WorldId}){const art=useWorldArt(id);return art?<LateScene place={art.places[4]} shown={PIECES} vehicle={art.vehicle}/>:null;}
/** Pick a world. It changes the scenery only, so a child can change their mind at any time. */
export function WorldChooser({world,onDone}:{world:WorldState;onDone?:()=>void}){
 return <section className="world-choose" aria-labelledby="world-title"><h2 id="world-title">{world.chosen?'Change your world':'Where do you want to go?'}</h2><p>{world.chosen?'Your lessons and stars come with you.':'Pick a world for your maths journey. You can change it whenever you like.'}</p>
  <div className="world-pick" role="group" aria-label="Worlds">{WORLDS.map(w=><button key={w.id} type="button" className="world-card" aria-pressed={world.chosen&&w.id===world.id} onClick={()=>{world.choose(w.id);onDone?.();}}><WorldPicture id={w.id}/><span><strong>{w.name}</strong><small>{w.tagline}</small></span></button>)}</div></section>;
}
export interface Stop {id:string;title:string;state:TileState}
/** Keeps 100 000 on one line. */
const whole=(s:string)=>s.replace(/(\d) (?=\d{3})/g,'$1\u00a0');
/** What the listen button on the map says. Recorded with the lesson voices. */
export const nextStopSpeech=(title:string)=>`Your next stop is ${title}. Press start.`;
const spot=(w:Spot,t:Spot)=>({'--x':`${w.x}%`,'--y':`${w.y}%`,'--mx':`${t.x}%`,'--my':`${t.y}%`}) as CSSProperties;
/** One place as a map: follow the trail from stop to stop to the thing at the end. Every stop opens, and the next one is lit. */
export function TripMap({world,topics,at,stops,next,practise}:{world:WorldState;topics:JourneyTopic[];/** The place the child is in now. */at:number;stops:(t:JourneyTopic)=>Stop[];/** The lesson to do next. */next:string;practise:(t:JourneyTopic)=>string|null}){
 const [view,setView]=useState(at),strip=useRef<HTMLOListElement>(null);
 useEffect(()=>{const li=strip.current?.children[view] as HTMLElement|undefined;if(li&&strip.current)strip.current.scrollLeft=li.offsetLeft-strip.current.offsetLeft-60;},[view]);
 const t=topics[view],place=placeFor(world.art,view,topics.length),list=stops(t),wide=wideTrail(list.length),tall=tallTrail(list.length),here=list.findIndex(l=>l.id===next),done=t.done>=t.total,href=practise(t);
 const say=here>=0?nextStopSpeech(list[here].title):'';
 return <div className="trip">
  <div className="trip-title"><h2>{t.title}</h2>{place&&<p>{place.name}, {whole(place.mark).replace(/^On/,'on')}</p>}{say&&recordingFor(say)&&<button type="button" aria-label="Hear what to do next" onClick={()=>speak(say)}><Icon name="speaker" size={26}/></button>}</div>
  <div className="trip-map" style={{'--tall':`${(list.length+1)*128+50}px`,...(place?{background:`linear-gradient(${place.tone[0]},${place.tone[1]})`}:{})} as CSSProperties}>
   {place&&<Scene key={view} place={place} shown={arrived(t.done,t.total)}/>}
   {(['wide','tall'] as const).map(k=><svg key={k} className={`trip-line ${k}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={trailPath(k==='wide'?wide:tall)}/></svg>)}
   <ol aria-label={`${t.title} lessons`}>{list.map((l,i)=>{const now=l.id===next;return <li key={l.id} className={`trip-stop is-${l.state} ${now?'is-next':''}`} style={spot(wide[i],tall[i])}><a href={`#/teach/${l.id}`}>{now&&world.art&&<svg className="trip-ride" viewBox="0 0 120 80" overflow="visible" aria-hidden="true">{world.art.vehicle}</svg>}<span className="trip-dot" aria-hidden="true">{l.state==='mastered'?'★':l.state==='learned'?'✓':l.state==='due'?'↻':i+1}</span><span className="trip-name">{whole(l.title)}{now&&<b>{l.state==='started'?'Carry on':'Start'}</b>}</span><span className="sr-only">, {TILE_WORDS[l.state]}</span></a></li>;})}</ol>
   {place&&<div className="trip-goal" style={spot(wide[list.length],tall[list.length])}><Token art={place.find.art} hidden={!done}/><span className="trip-name">{done?place.find.name:'What is this?'}</span></div>}
  </div>
  <div className="trip-under"><p>{done?<><strong>You found it!</strong> {place?.find.fact}</>:t.done?<><strong>{t.done} of {t.total} done.</strong> Keep following the trail.</>:<><strong>{here>=0?'Start at the lit stop.':'Want to look ahead?'}</strong> {here>=0?'Follow the trail to find what is at the end.':'You can open any stop.'}</>}</p>{href&&<a className="btn-line" href={href}>Practise {t.title.toLowerCase()}</a>}</div>
  <nav className="trip-places" aria-label="Places on your journey"><button type="button" aria-label="Place before" disabled={view===0} onClick={()=>setView(v=>v-1)}>‹</button>
   <ol ref={strip}>{topics.map((x,i)=>{const p=placeFor(world.art,i,topics.length),all=x.done>=x.total;return <li key={x.code}><button type="button" aria-pressed={i===view} onClick={()=>setView(i)}><span className="trip-thumb">{p&&<LateScene place={p} shown={arrived(x.done,x.total)}/>}{(all||i===at)&&<i>{all?'✓':'You are here'}</i>}</span><strong>{x.title}</strong><small>{x.done} of {x.total}</small></button></li>;})}</ol>
   <button type="button" aria-label="Next place" disabled={view===topics.length-1} onClick={()=>setView(v=>v+1)}>›</button></nav>
 </div>;
}
/** The vehicle travels along the top of a lesson. It moves only when a step is finished. */
export function LessonRide({world,step,steps}:{world:WorldState;step:number;steps:number}){
 return world.art?<div className="journey-ride" aria-hidden="true" style={{'--along':steps>1?Math.min(1,step/(steps-1)):0} as CSSProperties}><svg viewBox="0 0 120 80" overflow="visible">{world.art.vehicle}</svg></div>:null;
}
/** After a lesson: what it brought to the place, and the find when the place is finished. */
export function LessonArrival({world,lesson,track,first}:{world:WorldState;lesson:Pick<LessonMeta,'level'|'skillIds'>;track:Track;/** This is the first time the lesson was finished. */first:boolean}){
 const {progress}=useProgress(),topics=journeyTopics(progress,lesson.level,track),i=topics.findIndex(t=>t.code===topicCode(lesson.skillIds[0])),t=topics[i],place=placeFor(world.art,i,topics.length);
 if(!t||!place)return null;
 const shown=arrived(t.done,t.total),fresh=first&&shown>arrived(t.done-1,t.total)?shown-1:-1,done=t.done>=t.total,left=t.total-t.done;
 return <section className="journey-arrival" aria-labelledby="arrival"><Scene place={place} shown={shown} fresh={fresh} vehicle={world.art!.vehicle}/><div>{done&&<Token art={place.find.art}/>}<div>
  <h2 id="arrival">{done?`You found: ${place.find.name}`:fresh>=0?`Something new at ${place.name}`:place.name}</h2>
  <p>{done?`${place.find.fact} ${first?`You have finished ${t.title}. Look out for the ${place.friend}.`:''}`:`${left} more ${left===1?'lesson':'lessons'} in ${t.title} and you will find something to keep.`}</p></div></div></section>;
}
/** Everything found so far in this year, with its fact, and the shapes of what is still out there. */
export function JourneyFinds({level,track}:{level:number;track:Track}){
 const world=useWorld(),{progress}=useProgress(),topics=journeyTopics(progress,level,track);
 if(!world.art)return null;
 return <section className="journey-found" aria-labelledby="finds" style={world.style}><div className="home-section-head"><h2 id="finds">Found in {world.info.name}</h2><p>Finish every lesson of a topic to add its find.</p></div>
  <ul className="journey-finds">{topics.map((t,i)=>{const p=placeFor(world.art,i,topics.length)!,done=t.done>=t.total;return <li key={t.code}><Token art={p.find.art} hidden={!done}/><strong>{done?p.find.name:'Not found yet'}</strong><p>{done?p.find.fact:`${t.title}: ${t.done} of ${t.total} lessons done`}</p></li>;})}</ul></section>;
}
