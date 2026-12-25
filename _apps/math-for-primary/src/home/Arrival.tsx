import {useEffect,useRef,useState} from 'react';
import {playNarration,recordingFor} from '../media/narration';
import {placeOrder,still} from '../game3d/World3D';
import {THEMES,type ThemeId} from '../game3d/themes';
import {useProgress} from '../state/ProgressContext';
import {Emblem} from '../ui/Emblem';
import type {Track} from '../school/curriculum';
import {FilmPeek} from './FilmPeek';
import {Photo,Story,Years,photo} from './Story';
import {allStars,readRide} from './garage';
import {HELLO} from './words';
import './home.css';

/** What a new visitor sees: the animals stop the car, ask two questions, and drive off with the child. */
export function Arrival({onGo,resume}:{onGo:(level:number,track:Track,world:ThemeId)=>void;/** Someone who has been here before can go straight back to the road. */resume?:string}){
 const host=useRef<HTMLDivElement>(null),top=useRef<HTMLElement>(null),ask=useRef<HTMLHeadingElement>(null),{progress,scope}=useProgress(),[mineToo]=useState(()=>readRide(scope,allStars(progress)));
 const [level,setLevel]=useState<number|null>(null),[track,setTrack]=useState<Track|null>(null),[live,setLive]=useState(false),step=level===null?'year':level>4&&!track?'path':'world';
 // The picture is there at once. The moving world takes its place when it is ready.
 useEffect(()=>{const el=host.current;if(!el)return;let gone=false,shut=()=>{};const mine=placeOrder();
  import('../game3d/real').then(m=>{Object.assign(m.wear,mineToo);return m.openWorld(mine,'singapore',still(),[8],Array(8).fill('open'));}).then(({world:g,canvas,close})=>{if(gone){close();return;}
   el.prepend(canvas);const fit=()=>g.size(el.clientWidth,el.clientHeight);fit();const ro=new ResizeObserver(fit);ro.observe(el);let n=0;
   // Nothing is drawn while the child reads further down the page.
   const io=new IntersectionObserver(e=>{if(e[0].isIntersecting)g.run();else g.pause();});
   void g.dress(mineToo.who,mineToo.color);g.start(0,0);g.park();g.onFrame=()=>{if(++n===3){setLive(true);/* The first picture is done, so fetch the ones further down. */document.querySelectorAll<HTMLImageElement>('.place .photo img').forEach(i=>{i.loading='eager';});}};shut=()=>{io.disconnect();ro.disconnect();close();};g.ready.then(()=>{if(!gone)io.observe(el);}).catch(()=>{/* The picture stays. */});
  }).catch(()=>{/* The picture stays. */});return()=>{gone=true;shut();};},[]);
 const say=(s:string)=>{if(progress.settings.sound&&recordingFor(s))playNarration(s);};
 useEffect(()=>{if(step!=='year')ask.current?.focus({preventScroll:true});},[step]);
 const year=(n:number)=>{setLevel(n);setTrack(n<5?'standard':null);say(n<5?HELLO.where:HELLO.path);top.current?.scrollIntoView({behavior:still()?'auto':'smooth'});};
 const path=(t:Track)=>{setTrack(t);say(HELLO.where);};
 const go=(w:ThemeId)=>{say(HELLO.off);onGo(level!,track!,w);};
 return <main className="arrive"><section className="hero" ref={top} aria-label="Welcome"><Photo id="singapore" eager hero/><div className={`hero-live ${live?'is-on':''}`} ref={host} aria-hidden="true"/>
   <header className="hero-top"><h1 className="hero-brand"><Emblem/>Singapore Primary Maths</h1><a className="hero-grown" href="#how-it-works" onClick={e=>{e.preventDefault();document.getElementById('place-grown')?.closest('section')?.scrollIntoView({behavior:still()?'auto':'smooth'});}}>For grown-ups</a></header>
   <div className={`bubble hello at-${step}`} key={step}>
    {step==='year'&&<>{resume?<><h2>Hi again!</h2><a className="resume" href="#/">Carry on with {resume}</a><p>Or pick a year.</p></>:<><h2>Hi! Come for a drive.</h2><p>{HELLO.year}</p></>}<Years pick={year}/><p className="small">Free maths for Primary 1 to 6. No sign-up.</p></>}
    {step==='path'&&<><h2 ref={ask} tabIndex={-1}>{HELLO.path}</h2><div className="paths"><button type="button" onClick={()=>path('standard')}><b>Standard</b><span>Most children do this</span></button><button type="button" onClick={()=>path('foundation')}><b>Foundation</b><span>Smaller steps</span></button></div><button type="button" className="again" onClick={()=>setLevel(null)}>Change year</button></>}
    {step==='world'&&<><h2 ref={ask} tabIndex={-1}>{HELLO.where}</h2><ul className="worlds">{THEMES.map((t,i)=><li key={t.id}><button type="button" onClick={()=>go(t.id)} style={{backgroundImage:`url(${photo(t.id,i?'-tall':'')})`}}><b>{t.name}</b></button></li>)}</ul><button type="button" className="again" onClick={()=>{setLevel(null);setTrack(null);}}>Change year</button></>}
   </div>
   <a className="hero-down" href="#how-it-works" onClick={e=>{e.preventDefault();document.getElementById('how-it-works')?.scrollIntoView({behavior:still()?'auto':'smooth'});}}>See how it works <span aria-hidden="true">↓</span></a></section>
  <Story pick={year} film={<FilmPeek id="p3-equivalent-fractions"/>}/></main>;
}
