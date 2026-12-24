import type {CSSProperties,ReactNode} from 'react';
import type {Place} from './types';
import './journey.css';

/** A place as a painting. Decoration only: whatever it shows is also said in words beside it. */
export function Scene({place,shown,vehicle,at=[300,place.ride??430],fresh=-1,className=''}:{place:Place;shown:number;vehicle?:ReactNode;/** Where the vehicle is on the canvas. */at?:[number,number];/** Index of the piece that has just arrived. */fresh?:number;className?:string}){
 return <svg className={`scene ${className}`} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <g>{place.back}</g>
  {place.pieces.slice(0,shown).map((p,i)=><g key={i} className={i===fresh?'scene-new':undefined} style={{'--i':i} as CSSProperties}>{p}</g>)}
  {vehicle&&<svg x={at[0]} y={at[1]} width="270" height="180" viewBox="0 0 120 80" overflow="visible"><g className="scene-ride">{vehicle}</g></svg>}
 </svg>;
}
/** Something found, on a dark plate like a museum tray. Finds not yet earned show only their shape. */
export function Token({art,hidden=false,className=''}:{art:ReactNode;hidden?:boolean;className?:string}){
 return <span className={`journey-token ${hidden?'is-hidden':''} ${className}`}><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">{art}</svg></span>;
}
