import type {CSSProperties} from 'react';
import {useDialogFocus} from '../ui/useDialogFocus';

/** One line of the menu: a page, a link, or a switch. */
export interface MenuRow {id:string;icon:string;label:string;note?:string;/** The letter that opens it while driving. */key?:string;/** A switch, on or off. */on?:boolean;href?:string;go?:()=>void;tint:string}
export interface MenuGroup {name:string;rows:MenuRow[]}
/** The pause menu. The world stands still while it is open; everything that is not needed while driving lives here. Arrow keys and Enter, Esc or P to go back, or a finger. */
export function Menu({level,title,share,left,stars,coins,where,time,groups,onResume}:{level:number;title:string;/** How far to the next level, 0 to 1. */share:number;left:number;stars:number;coins:string;/** Where the car is. */where:string;/** Play time left, when there is a limit. */time:string|null;groups:MenuGroup[];onResume:()=>void}){
 const box=useDialogFocus(true,onResume),rows=()=>[...box.current?.querySelectorAll<HTMLElement>('[data-row]')??[]];
 /* The arrow keys go to the nearest choice in their direction, so that rows and tiles both work; Home and End jump to the ends. */
 const move=(e:React.KeyboardEvent)=>{const k=e.key,l=rows();if(k==='Home'||k==='End'){e.preventDefault();l[k==='Home'?0:l.length-1]?.focus();return;}const d=({ArrowDown:[0,1],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]} as Record<string,[number,number]>)[k];if(!d)return;e.preventDefault();
  const at=document.activeElement as HTMLElement,c=(el:HTMLElement)=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width/2,r.height/2];};if(!l.includes(at)){l[0]?.focus();return;}const [x,y,w,h]=c(at);let best:HTMLElement|null=null,low=Infinity;
  /* How far off to the side counts from the edge of the wide Resume button, so that Down from it lands on the first tile. */for(const el of l){if(el===at)continue;const [p,q]=c(el),along=(p-x)*d[0]+(q-y)*d[1],side=d[0]?Math.max(0,Math.abs(q-y)-h):Math.max(0,Math.abs(p-x)-w);if(along<4)continue;const s=along+side*2.5;if(s<low){low=s;best=el;}}
  /* Nothing further that way: down and right wrap round to the start, up and left to the end. */(best??(d[0]+d[1]>0?l[0]:l[l.length-1]))?.focus();};
 /* The mouse and the keys share one highlight. */const hover=(e:React.PointerEvent)=>{if(e.pointerType!=='mouse')return;const t=(e.target as HTMLElement).closest<HTMLElement>('[data-row]');if(t&&t!==document.activeElement)t.focus({preventScroll:true});};
 return <div className="menu-shade" onClick={onResume}>
  <div className="menu" ref={box} role="dialog" aria-modal="true" aria-labelledby="menu-title" onClick={e=>e.stopPropagation()} onKeyDown={move} onPointerMove={hover}>
   <header className="menu-head"><p className="menu-paused" id="menu-title"><i aria-hidden="true"/>Paused</p>
    <div className="menu-me"><b className="menu-level" aria-label={`Level ${level}`}>{level}</b><div><h2>{title}</h2><i className="menu-bar" role="img" aria-label={`${left} points to level ${level+1}`}><u style={{width:`${Math.round(share*100)}%`}}/></i><small>{left.toLocaleString('en-SG')} points to level {level+1}</small></div></div>
    <ul className="menu-purse"><li className="is-stars"><b>★ {stars}</b><small>{stars===1?'star':'stars'}</small></li><li><b>🪙 {coins}</b><small>coins</small></li></ul></header>
   <button type="button" data-row className="menu-resume" onClick={onResume}><span aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg></span>Resume<kbd>Esc</kbd></button>
   {groups.filter(g=>g.rows.length).map(g=><section key={g.name} className="menu-group" aria-label={g.name}><h3>{g.name}</h3><ul style={{'--n':g.rows.length} as CSSProperties}>{g.rows.map(r=>{const inner=<><span className="menu-icon" style={{'--tint':r.tint} as CSSProperties} aria-hidden="true">{r.icon}</span><span className="menu-text"><b>{r.label}</b>{r.note&&<small>{r.note}</small>}</span>{r.on!==undefined?<i className={`menu-switch ${r.on?'is-on':''}`} aria-hidden="true"><u/></i>:r.key?<kbd aria-hidden="true">{r.key}</kbd>:<i className="menu-go" aria-hidden="true"/>}</>;
     return <li key={r.id}>{r.href?<a data-row className="menu-row" href={r.href}>{inner}</a>:<button type="button" data-row className="menu-row" role={r.on!==undefined?'switch':undefined} aria-checked={r.on} onClick={r.go}>{inner}</button>}</li>;})}</ul></section>)}
   <footer className="menu-foot">{time&&<p><span aria-hidden="true">🔋</span>{time}</p>}<a href="#/parents">For grown-ups</a></footer>
  </div>
  <div className="menu-side" aria-hidden="true"><b>Paused</b><span>{where}</span></div>
 </div>;}
