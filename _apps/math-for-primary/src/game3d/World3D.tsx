import {useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import type {KV} from '../primary/sessionStore';
import {Icon} from '../ui/Icon';
import {TILE_WORDS,type TileState} from '../ui/Mosaic';
import {useDialogFocus} from '../ui/useDialogFocus';
import type {World} from './real/world';
import {placeAt} from './real/places';
import {THEMES,themeOf,type ThemeId} from './themes';
import './world3d.css';

export interface Level {id:string;title:string;idea:string;state:TileState;stars:number}
export interface Zone {code:string;title:string;levels:Level[];practise:string|null}
/** Counts requests for a world, in the order they were made. */
let asked=0;
const themeKey=(s:string)=>`math-for-primary.game-world.v1:${s}`,spotKey=(s:string)=>`math-for-primary.game-spot.v1:${s}`;
const read=(kv:KV|null,k:string)=>{try{return kv?.getItem(k)??null;}catch{return null;}},write=(kv:KV|null,k:string,v:string)=>{try{kv?.setItem(k,v);}catch{/* Only a preference. */}};
const whole=(s:string)=>s.replace(/(\d) (?=\d{3})/g,'$1\u00a0');
const still=()=>document.documentElement.dataset.motion==='reduced'||(typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches);
/** The whole year as one road through a 3D world. Every stop is a lesson, and every stop is open. */
export function World3D({zones,next,scope,kv,year,yearName,picker}:{yearName:string;/** The year buttons, shown in the menu on small screens. */picker:ReactNode;zones:Zone[];/** The lesson to do next. */next:string;scope:string;kv:KV|null;/** Changes when the year or path changes. */year:string}){
 const levels=useMemo(()=>zones.flatMap(z=>z.levels),[zones]),nextAt=Math.max(0,levels.findIndex(l=>l.id===next)),looks=levels.map(l=>l.state).join();
 const [themeId,setTheme]=useState<ThemeId>(()=>themeOf(read(kv,themeKey(scope))).id),theme=themeOf(themeId);
 const box=useRef<HTMLDivElement>(null),host=useRef<HTMLDivElement>(null),labels=useRef<HTMLOListElement>(null),game=useRef<World|null>(null);
 const [zone,setZone]=useState(0),[card,setCard]=useState<number|null>(null),[menu,setMenu]=useState(false),[flat,setFlat]=useState(false),[away,setAway]=useState(false),[ready,setReady]=useState(false),[step,setStep]=useState(0),[place,setPlace]=useState(''),want=useRef<number|null>(null);
 const cardRef=useDialogFocus(card!==null,()=>setCard(null)),menuRef=useDialogFocus(menu,()=>setMenu(false));
 useEffect(()=>{const el=box.current,on=host.current;if(!el||!on)return;let gone=false,shut=()=>{};const mine=++asked;setReady(false);setStep(0);
  const state=levels.map((l,i)=>i===nextAt?'next' as const:l.state==='mastered'?'star' as const:['learned','due'].includes(l.state)?'done' as const:'open' as const);
  import('./real').then(m=>m.openWorld(mine,theme.id,still(),zones.map(z=>z.levels.length),state)).then(({world:g,canvas,close})=>{if(gone){close();return;}
   game.current=g;(window as unknown as {__game?:unknown}).__game=g;on.prepend(canvas);const kept=read(kv,`${spotKey(scope)}:${year}`),saved=Number(kept),from=kept!==null&&Number.isInteger(saved)&&saved>=0&&saved<levels.length?saved:nextAt;
   const fit=()=>g.size(el.clientWidth,el.clientHeight);fit();const ro=new ResizeObserver(fit);ro.observe(el);g.start(from,nextAt);write(kv,`${spotKey(scope)}:${year}`,String(nextAt));
   let last=-1,spot='',shown=false;g.onStep=setStep;g.onArrive=()=>{if(want.current!==null){setCard(want.current);want.current=null;}};
   g.onFrame=()=>{if(!shown){shown=true;setReady(true);}const n=g.landNow,p=placeAt(theme.id,g.along);if(n!==last){last=n;setZone(n);}if(p!==spot){spot=p;setPlace(p);}
    const ls=labels.current?.children;if(ls)for(let i=0;i<ls.length;i++){const v=g.spot(i,.2),li=ls[i] as HTMLElement,s=li.style;s.visibility=v.shown?'visible':'hidden';if(v.shown){s.transform=`translate(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px) scale(${v.scale.toFixed(2)})`;li.classList.toggle('is-here',g.on(i));}}};
   shut=()=>{ro.disconnect();close();game.current=null;};g.ready.then(()=>{if(!gone)g.run();}).catch(()=>{if(!gone)setFlat(true);});
  }).catch(()=>{if(!gone)setFlat(true);});
  return()=>{gone=true;shut();};
 },[theme,year,looks,nextAt]);
 // Drag, wheel or arrow keys to look along the road.
 const drag=useRef<{y:number;x:number;moved:number}|null>(null);
 const pan=(d:number)=>{game.current?.pan(d);setAway(true);};
 const go=(i:number)=>{const g=game.current;if(!g||flat){setCard(i);return;}want.current=i;setAway(false);g.drive(i);};
 const l=card===null?null:levels[card],z=l&&zones.find(q=>q.levels.includes(l)),here=zones[Math.min(zone,zones.length-1)],doneIn=here.levels.filter(q=>['learned','mastered','due'].includes(q.state)).length,stars=levels.reduce((n,q)=>n+q.stars,0),nextLevel=levels[nextAt];
 return <section className={`game ${flat?'is-flat':''}`} ref={box} aria-label={`${theme.name}: your maths journey`}>
  <div className="game-view" ref={host} tabIndex={0} role="application" aria-label="The road through your world. Use the arrow keys to look ahead." onKeyDown={e=>{const d={ArrowUp:6,ArrowRight:6,ArrowDown:-6,ArrowLeft:-6}[e.key];if(d){e.preventDefault();pan(d);}}}
   onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY,moved:0};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{const d=drag.current;if(!d)return;const m=(e.clientY-d.y)-(e.clientX-d.x)*.5;d.x=e.clientX;d.y=e.clientY;d.moved+=Math.abs(m);pan(m*.06);}} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onWheel={e=>pan(-e.deltaY*.02)}/>
  {!flat&&<div className={`game-poster ${ready?'is-gone':''}`} aria-hidden={ready} style={{backgroundImage:`url(${import.meta.env.BASE_URL}worlds/${theme.id}.jpg)`}}><p role="status">{ready?'':`Off to ${theme.name}`}</p><span><i style={{width:`${Math.round(8+step*92)}%`}}/></span></div>}
  <ol className="game-stops" ref={labels} aria-label="Lessons along the road">{levels.map((q,i)=><li key={q.id} style={{visibility:flat?'visible':'hidden'}}><button type="button" className={`is-${q.state} ${i===nextAt?'is-next':''}`} onClick={()=>go(i)}><b aria-hidden="true">{q.state==='mastered'?'★':q.state==='learned'?'✓':q.state==='due'?'↻':i+1}</b><span>{whole(q.title)}</span><i className="sr-only">, {TILE_WORDS[q.state]}</i></button></li>)}</ol>
  <div className="game-place"><strong>{here.title}</strong><span>{place||theme.name}</span><span className="game-bar" role="img" aria-label={`${doneIn} of ${here.levels.length} lessons done`}>{here.levels.map(q=><i key={q.id} className={['learned','mastered','due'].includes(q.state)?'on':''}/>)}</span></div>
  <div className="game-side"><span className="game-stars" role="img" aria-label={`${stars} stars`}>★ {stars}</span><button type="button" onClick={()=>setMenu(true)}><Icon name="map" size={22}/><span className="game-small">{yearName}</span><span className="game-big">Worlds</span></button></div>
  <div className="game-go">{away&&!flat&&<button type="button" className="game-back" onClick={()=>{game.current?.back();setAway(false);}}>Back to me</button>}{!(away&&!flat)&&<button type="button" className="game-start" onClick={()=>go(nextAt)}><strong>{nextLevel.state==='started'?'CARRY ON':'GO!'}</strong><span>{whole(nextLevel.title)}</span></button>}</div>
  {l&&z&&<div className="game-shade" onClick={()=>setCard(null)}><div ref={cardRef} className="game-card" role="dialog" aria-modal="true" aria-labelledby="game-card-title" onClick={e=>e.stopPropagation()}>
   <button type="button" className="game-x" aria-label="Close" onClick={()=>setCard(null)}><Icon name="close" size={22}/></button>
   <p>{z.title}, stop {z.levels.indexOf(l)+1}</p><h2 id="game-card-title">{whole(l.title)}</h2><div className="game-three" role="img" aria-label={`${l.stars} of 3 stars`}>{[1,2,3].map(n=><i key={n} className={n<=l.stars?'on':''}>★</i>)}</div><p>{l.idea}</p>
   <a className="game-play" href={`#/teach/${l.id}${l.state==='due'?'/review':''}`}>{l.state==='started'?'Carry on':l.state==='due'?'Look again':l.state==='new'?'Start':'Play again'}</a>
   <div className="game-more"><a href={`#/watch/${l.id}`}>Watch first</a>{['learned','mastered','due'].includes(l.state)&&<a href={`#/teach/${l.id}/challenge`}>Harder one</a>}{z.practise&&<a href={z.practise}>Practise more</a>}</div></div></div>}
  {menu&&<div className="game-shade" onClick={()=>setMenu(false)}><div ref={menuRef} className="game-card wide" role="dialog" aria-modal="true" aria-labelledby="game-menu-title" onClick={e=>e.stopPropagation()}>
   <button type="button" className="game-x" aria-label="Close" onClick={()=>setMenu(false)}><Icon name="close" size={22}/></button><div className="game-years"><h3>Your year</h3>{picker}</div><h2 id="game-menu-title">Pick a world</h2><p>Your lessons and stars come with you.</p>
   <div className="game-worlds">{THEMES.map(t=><button key={t.id} type="button" aria-pressed={t.id===themeId} style={{backgroundImage:`url(${import.meta.env.BASE_URL}worlds/${t.id}.jpg)`}} onClick={()=>{setTheme(t.id);write(kv,themeKey(scope),t.id);setMenu(false);}}><span><strong>{t.name}</strong><small>{t.line}</small></span></button>)}</div>
   <h3>Jump to a place</h3><div className="game-jump">{zones.map((q,i)=><button key={q.code} type="button" onClick={()=>{setMenu(false);setAway(true);game.current?.see(i);}}>{q.title}</button>)}</div></div></div>}
 </section>;
}
