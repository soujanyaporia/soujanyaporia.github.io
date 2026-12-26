import {useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import type {KV} from '../primary/sessionStore';
import {Icon} from '../ui/Icon';
import {TILE_WORDS,type TileState} from '../ui/Mosaic';
import {useDialogFocus} from '../ui/useDialogFocus';
import type {World} from './real/world';
import {THEMES,themeOf,type ThemeId} from './themes';
import {Photo} from '../home/Story';
import {PAINTS,allStars,readRide,saveRide,type Ride} from '../home/garage';
import {buy,readWorld,wallet,writeWorld,type WorldSave} from '../explore/save';
import type {Mood} from './real/mood';
import {speak} from '../lib/speech';
import {recordingFor} from '../media/narration';
import {useProgress} from '../state/ProgressContext';
import './world3d.css';

export interface Level {id:string;title:string;idea:string;state:TileState;stars:number}
export interface Zone {code:string;title:string;levels:Level[];practise:string|null}
/** Counts requests for a world, in the order they were made. */
let asked=0;
export const placeOrder=()=>++asked;
export const themeKey=(s:string)=>`math-for-primary.game-world.v1:${s}`,spotKey=(s:string)=>`math-for-primary.game-spot.v1:${s}`;
const read=(kv:KV|null,k:string)=>{try{return kv?.getItem(k)??null;}catch{return null;}},write=(kv:KV|null,k:string,v:string)=>{try{kv?.setItem(k,v);}catch{/* Only a preference. */}};
const whole=(s:string)=>s.replace(/(\d) (?=\d{3})/g,'$1\u00a0');
export const still=()=>document.documentElement.dataset.motion==='reduced'||(typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches);
/** A different day each visit. Someone new sees the sun first, and snow stays away from warm places. */
function moodFor(id:ThemeId,first:boolean):Mood{if(first)return {time:'day',weather:'clear'};const a=Math.random(),b=Math.random(),cold=['newyork','london','paris','alps'].includes(id);return {time:a<.5?'day':a<.75?'sunset':'night',weather:b<.55||id==='dubai'?'clear':cold&&b<.8?'snow':id==='alps'?'snow':'rain'};}
/** The whole year as one road through a 3D world. Every stop is a lesson, and every stop is open. */
export function World3D({zones,next,scope,kv,year,yearName,picker,arriving=false,hello,modes,aloud=false}:{yearName:string;/** Open with the hello view and a drive past the sights. */arriving?:boolean;/** A short greeting for someone who has been here before. */hello?:string;/** Lessons or Explore. */modes?:ReactNode;/** Read lesson names aloud, for children who are learning to read. */aloud?:boolean;/** The year buttons, shown in the menu on small screens. */picker:ReactNode;zones:Zone[];/** The lesson to do next. */next:string;scope:string;kv:KV|null;/** Changes when the year or path changes. */year:string}){
 const {progress}=useProgress(),sounds=progress.settings.sound,[world,setWorld]=useState(()=>readWorld(scope,allStars(progress))),keepWorld=(q:WorldSave)=>{const w={...q,saved:Date.now()};setWorld(w);writeWorld(scope,w,true);},won=wallet(progress,world),levels=useMemo(()=>zones.flatMap(z=>z.levels),[zones]),nextAt=Math.max(0,levels.findIndex(l=>l.id===next)),looks=levels.map(l=>l.state).join();
 const [themeId,setTheme]=useState<ThemeId>(()=>themeOf(read(kv,themeKey(scope))).id),theme=themeOf(themeId);
 const box=useRef<HTMLDivElement>(null),host=useRef<HTMLDivElement>(null),game=useRef<World|null>(null);
 const [pick,setPick]=useState(nextAt),[list,setList]=useState(false),[garage,setGarage]=useState(false),[ride,setRide]=useState<Ride>(()=>readRide(scope)),mine0=useRef(ride),[menu,setMenu]=useState(false),[flat,setFlat]=useState(false),[ready,setReady]=useState(false),[step,setStep]=useState(0),toured=useRef(false),[touring,setTouring]=useState(arriving),[greet,setGreet]=useState(!!hello);
 useEffect(()=>{if(!greet||!ready)return;const t=window.setTimeout(()=>setGreet(false),4200);return()=>clearTimeout(t);},[greet,ready]);
 const listRef=useDialogFocus(list,()=>setList(false)),menuRef=useDialogFocus(menu,()=>setMenu(false));
 useEffect(()=>{const el=box.current,on=host.current;if(!el||!on)return;let gone=false,shut=()=>{};const mine=placeOrder();setReady(false);setStep(0);
  const state=levels.map((l,i)=>i===nextAt?'next' as const:l.state==='mastered'?'star' as const:['learned','due'].includes(l.state)?'done' as const:'open' as const);
  import('./real').then(m=>{Object.assign(m.wear,mine0.current);return m.openWorld(mine,theme.id,still(),zones.map(z=>z.levels.length),state);}).then(({world:g,canvas,close})=>{if(gone){close();return;}
   game.current=g;void g.dress(mine0.current.who,mine0.current.color);(window as unknown as {__game?:unknown}).__game=g;on.prepend(canvas);const kept=read(kv,`${spotKey(scope)}:${year}`),saved=Number(kept),from=kept!==null&&Number.isInteger(saved)&&saved>=0&&saved<levels.length?saved:nextAt;
   const fit=()=>{const w=el.clientWidth,h=el.clientHeight;g.lift=h>w?.2:.18;g.size(w,h);};fit();const ro=new ResizeObserver(fit);ro.observe(el);g.start(from,nextAt);g.hello(false,true);if(arriving&&!toured.current){g.park();setTouring(true);}write(kv,`${spotKey(scope)}:${year}`,String(nextAt));
   let shown=false;setPick(nextAt);g.mood(moodFor(theme.id,arriving||!!hello&&!progress.totals.attempted));g.onStep=setStep;g.onArrive=()=>setTouring(false);g.onFrame=()=>{if(!shown){shown=true;setReady(true);}};
   shut=()=>{ro.disconnect();close();game.current=null;};g.ready.then(()=>{if(gone)return;g.run();if(arriving&&!toured.current){toured.current=true;window.setTimeout(()=>{if(!gone)g.leave();},still()?0:700);}}).catch(e=>{if(!gone){console.warn('The 3D world could not open',e);setFlat(true);}});
  }).catch(e=>{if(!gone){console.warn('The 3D world could not open',e);setFlat(true);}});
  return()=>{gone=true;shut();};
 },[theme,year,looks,nextAt]);
 // The garage: the camera turns to the faces while the child chooses.
 const choose=(r:Ride)=>{setRide(r);mine0.current=r;saveRide(scope,r);void game.current?.dress(r.who,r.color);},openGarage=(on:boolean)=>{setGarage(on);setGreet(false);game.current?.hello(on);};
 // Pull the road with a finger and the car rides along; a flick rolls on. The arrows and arrow keys go one stop at a time.
 const go=(i:number)=>{const to=Math.max(0,Math.min(levels.length-1,i));setGreet(false);setTouring(false);setPick(to);game.current?.drive(to);if(aloud&&sounds&&recordingFor(levels[to].title))speak(levels[to].title);};
 const hand=useRef<{x:number;y:number;at:number;speed:number}|null>(null),roll=useRef(0);
 const pull=(d:number)=>{const g=game.current;if(!g||touring)return;setGreet(false);const k=g.pull(d);setPick(p=>p===k?p:k);return k;};
 const settle=(k:number|undefined)=>{if(k!==undefined)game.current?.drive(k);};
 useEffect(()=>()=>clearTimeout(roll.current),[]);
 const l=levels[Math.min(pick,levels.length-1)],z=zones.find(q=>q.levels.includes(l))!,stars=levels.reduce((n,q)=>n+q.stars,0),done=(q:Level)=>['learned','mastered','due'].includes(q.state);
 return <section className={`game ${garage?'is-garage':''} ${flat?'is-flat':''} ${touring?'is-touring':''}`} ref={box} aria-label={`${theme.name}: your maths journey`}>
  <div className="game-view" ref={host} aria-hidden="true"
   onPointerDown={e=>{hand.current={x:e.clientX,y:e.clientY,at:performance.now(),speed:0};e.currentTarget.setPointerCapture(e.pointerId);}}
   onPointerMove={e=>{const h=hand.current;if(!h)return;const now=performance.now(),d=((e.clientY-h.y)-(e.clientX-h.x)*.7)*.075;h.speed=h.speed*.6+d/Math.max(8,now-h.at)*.4;h.x=e.clientX;h.y=e.clientY;h.at=now;pull(d);}}
   onPointerUp={()=>{const h=hand.current;hand.current=null;if(h)settle(pull(performance.now()-h.at<90?h.speed*260:0));}} onPointerCancel={()=>{if(hand.current){hand.current=null;settle(pull(0));}}}
   onWheel={e=>{const k=pull(e.deltaY*.03);clearTimeout(roll.current);roll.current=window.setTimeout(()=>settle(k),220);}}/>
  {!flat&&<div className={`game-poster ${ready?'is-gone':''}`} aria-hidden={ready} style={{backgroundImage:`url(${import.meta.env.BASE_URL}worlds/${theme.id}.jpg)`}}><Photo id={theme.id} eager/><p role="status">{ready?'':`Off to ${theme.name}`}</p><span hidden={ready}><i style={{width:`${Math.round(8+step*92)}%`}}/></span></div>}
  {modes&&<div className="explore-top">{modes}</div>}
  <div className="game-side"><span className="game-stars" role="img" aria-label={`${stars} stars`}>★ {stars}</span><button type="button" onClick={()=>setList(true)}><Icon name="book" size={22}/><span>All lessons</span></button><button type="button" onClick={()=>openGarage(true)}><Icon name="star" size={22}/><span>Garage</span></button><button type="button" onClick={()=>setMenu(true)}><Icon name="map" size={22}/><span>{yearName}</span><span className="game-big">{theme.name}</span></button></div>
  {hello&&greet&&ready&&!flat&&<p className="game-hello" role="status">{hello}</p>}
  <div className="ride" onKeyDown={e=>{if(e.key==='ArrowRight')go(pick+1);if(e.key==='ArrowLeft')go(pick-1);}}>
   <button type="button" className="ride-arrow" aria-label="Lesson before" disabled={pick===0} onClick={()=>go(pick-1)}><Icon name="back" size={34}/></button>
   <div className="ride-card" key={l.id}><p className="ride-where"><b>{z.title}</b><span>{z.levels.indexOf(l)+1} of {z.levels.length}</span>{aloud&&recordingFor(l.title)&&<button type="button" className="ride-say" aria-label="Read it to me" onClick={()=>speak(l.title)}><Icon name="speaker" size={26}/></button>}</p>
    <h2 aria-live="polite">{whole(l.title)}</h2>
    {l.stars>0&&<div className="ride-stars" role="img" aria-label={`${l.stars} of 3 stars`}>{[1,2,3].map(n=><i key={n} className={n<=l.stars?'on':''}>★</i>)}</div>}
    <div className="ride-do"><a className="ride-start" href={`#/teach/${l.id}${l.state==='due'?'/review':''}`}>{l.state==='started'?'Carry on':l.state==='due'?'Look again':done(l)?'Play again':'Start'}</a><a className="ride-watch" href={`#/watch/${l.id}`}><Icon name="play" size={24} filled/>Watch first</a>{done(l)&&<a className="ride-watch" href={`#/teach/${l.id}/challenge`}>Harder one</a>}</div></div>
   <button type="button" className="ride-arrow is-next" aria-label="Next lesson" disabled={pick===levels.length-1} onClick={()=>go(pick+1)}><Icon name="back" size={34}/></button>
  </div>
  {list&&<div className="game-shade" onClick={()=>setList(false)}><div ref={listRef} className="game-card wide all" role="dialog" aria-modal="true" aria-labelledby="game-list-title" onClick={e=>e.stopPropagation()}>
   <button type="button" className="game-x" aria-label="Close" onClick={()=>setList(false)}><Icon name="close" size={26}/></button><h2 id="game-list-title">All lessons</h2>
   {zones.map(q=><section key={q.code}><h3>{q.title}<span>{q.levels.filter(done).length} of {q.levels.length} done</span></h3><ol>{q.levels.map(v=>{const at=levels.indexOf(v);return <li key={v.id}><button type="button" className={`is-${v.state}`} aria-current={at===pick?'true':undefined} onClick={()=>{setList(false);go(at);}}><b aria-hidden="true">{done(v)?'★':at+1}</b><span>{whole(v.title)}</span><i className="sr-only">, {TILE_WORDS[v.state]}</i></button></li>;})}</ol>{q.practise&&<a className="all-more" href={q.practise}>Practise {q.title.toLowerCase()}</a>}</section>)}</div></div>}
  {garage&&<Garage world={world} stars={won} color={ride.color} onClose={()=>openGarage(false)} onPick={c=>{choose({...ride,color:c});keepWorld({...world,color:c});}} onBuy={(id,price)=>{const n=buy(progress,world,id,price);if(!n)return;keepWorld({...n,color:id});choose({...ride,color:id});}}/>}
  {menu&&<div className="game-shade" onClick={()=>setMenu(false)}><div ref={menuRef} className="game-card wide" role="dialog" aria-modal="true" aria-labelledby="game-menu-title" onClick={e=>e.stopPropagation()}>
   <button type="button" className="game-x" aria-label="Close" onClick={()=>setMenu(false)}><Icon name="close" size={22}/></button><div className="game-years"><h2>Your year</h2>{picker}</div><h2 id="game-menu-title">Pick a world</h2><p>Your lessons and stars come with you.</p>
   <div className="game-worlds">{THEMES.map(t=><button key={t.id} type="button" aria-pressed={t.id===themeId} style={{backgroundImage:`url(${import.meta.env.BASE_URL}worlds/big/${t.id}.webp)`}} onClick={()=>{setTheme(t.id);write(kv,themeKey(scope),t.id);setMenu(false);}}><span><strong>{t.name}</strong><small>{t.line}</small></span></button>)}</div></div></div>}
 </section>;
}
/** Paint for the car. The pelican drives, as in the open world; paint is won with stars and kept with the open world's things. */
function Garage({world,stars,color,onPick,onBuy,onClose}:{world:WorldSave;stars:number;color:string|null;onPick:(c:string)=>void;onBuy:(id:string,price:number)=>void;onClose:()=>void}){
 const box=useDialogFocus(true,onClose),on=color??world.color;
 return <div className="garage shop" ref={box} role="dialog" aria-modal="true" aria-labelledby="shop-title"><button type="button" className="game-x" aria-label="Close" onClick={onClose}><Icon name="close" size={26}/></button><h2 id="shop-title">Garage</h2><p>You have <b>★ {stars}</b> to spend.</p>
  <h3>Paint</h3><ul className="garage-paints">{PAINTS.map(c=>{const mine=world.owned.includes(c.id),can=stars>=c.stars;return <li key={c.id}><button type="button" className={mine?'':can?'can-buy':'too-dear'} aria-pressed={on===c.id} style={{background:c.id}} aria-label={mine?c.name:can?`Buy ${c.name} for ${c.stars} stars`:`${c.name}, ${c.stars} stars. You need ${c.stars-stars} more`} aria-disabled={!mine&&!can} onClick={()=>mine?onPick(c.id):can?onBuy(c.id,c.stars):undefined}><span>{mine?c.name:`★ ${c.stars}`}</span></button></li>;})}</ul>
  <button type="button" className="garage-go" onClick={onClose}>Let’s drive!</button></div>;
}
