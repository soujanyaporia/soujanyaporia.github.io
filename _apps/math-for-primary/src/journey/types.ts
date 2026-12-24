import type {ReactNode} from 'react';

/** One place on the journey, painted on a 1600 × 900 canvas. See JOURNEY.md for the art rules. */
export interface Place {
 name:string;
 /** How far along the world this is: a depth, a distance, a height. */
 mark:string;
 /** Said on arrival. */
 line:string;
 /** The colours at the top and bottom edge, so one place melts into the next. */
 tone:[top:string,bottom:string];
 /** The landscape and its light. Always there. */
 back:ReactNode;
 /** Six things that arrive as the place's lessons are finished, back to front. */
 pieces:ReactNode[];
 /** Height of the vehicle on the canvas, when it must touch water or ground. */
 ride?:number;
 /** The animal or person you meet here, as it is said in a sentence. */
 friend:string;
 /** Something to keep, on a 100 × 100 plate, with one true fact. */
 find:{name:string;fact:string;art:ReactNode};
}
export type WorldId='ocean'|'world'|'space'|'dino'|'castle'|'robot';
export interface WorldInfo {
 id:WorldId;name:string;tagline:string;
 /** Page colours: main (dark text sits on it), deeper, soft tint, and dark text on the tint. */
 colours:{main:string;deep:string;soft:string;ink:string};
 vehicle:string;
}
/** `vehicle` is drawn in a 120 × 80 box, facing right. */
export interface World {vehicle:ReactNode;places:Place[]}
export const PLACES=14,PIECES=6;
