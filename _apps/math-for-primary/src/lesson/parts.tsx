import {useEffect,useRef,useState} from 'react';
import {Icon} from '../ui/Icon';

export const commas=(s:string)=>/^\d{4,}$/.test(s)?s.replace(/\B(?=(\d{3})+$)/g,','):s;
/** The green or amber sheet at the bottom. It always says why, and holds the only button. */
export interface Sheet {good:boolean;text:string}
export type Report=(r:{sheet?:Sheet|null;ready?:boolean;label?:string;act?:(()=>void)|null;first?:boolean;/** The answer had to be shown. */shown?:boolean;answer?:string})=>void;

export function Keypad({value,set,extra,onEnter}:{value:string;set:(v:string)=>void;extra:string[];onEnter:()=>void}){
 // The newest value is kept at hand, so very quick taps never lose a digit.
 const now=useRef(value);now.current=value;const put=(v:string)=>{now.current=v;set(v);},add=(k:string)=>{if(now.current.length<9)put(now.current+k);};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.target instanceof HTMLInputElement)return;if(/^\d$/.test(e.key)||extra.includes(e.key)){add(e.key);e.preventDefault();}else if(e.key==='Backspace')put(now.current.slice(0,-1));else if(e.key==='Enter')onEnter();};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);});
 return <div className="fl-pad" role="group" aria-label="Number keys">{[...'1234567890',...extra].map(k=><button key={k} type="button" onClick={()=>add(k)}>{k}</button>)}<button type="button" className="wipe" aria-label="Delete" disabled={!value} onClick={()=>put(now.current.slice(0,-1))}><Icon name="backspace" size={30}/></button></div>;
}
export const Slot=({value,good,unit}:{value:string;good:boolean|null;unit?:string})=><div className={`fl-slot ${value?'':'empty'} ${good===true?'good':good===false?'bad':''}`} aria-live="polite" aria-label={value?`Your answer: ${value}`:'No answer yet'}>{unit==='$'&&<em>$</em>}<span>{value?commas(value):' '}</span>{unit&&unit!=='$'&&<em>{unit}</em>}</div>;

/** How long a child works on one screen before a quiet “Show me” is offered, so nobody is ever trapped. */
export const STUCK_MS=20000;
/** True once `ms` have passed since the screen opened. */
export function useLate(ms=STUCK_MS){const [late,setLate]=useState(false);useEffect(()=>{const t=window.setTimeout(()=>setLate(true),ms);return()=>clearTimeout(t);},[ms]);return late;}
