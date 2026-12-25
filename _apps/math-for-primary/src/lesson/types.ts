import type {Tool} from '../teach/model';
import type {Film,Picture} from '../stage/types';
import type {TableSpec} from './tableTypes';

/** A hill between two round numbers. The ball rolls to the nearer end; the top is exactly halfway. */
export interface HillSpec {lo:number;hi:number}
/**
 * One screen of a lesson: one short sentence, one thing to do, one button.
 * `say` is at most about 14 words. `after` is what the child has just seen, in one sentence.
 */
export type Beat=({
 say:string;
 /** What the child has just found out. Shown when the screen is done. */
 after:string;
 /** One gentle push when the light bulb is pressed. */
 hint?:string;
 /** What the picture turns into once the child has done it. */
 then?:Picture;
 /** The real table instead of a drawing. The drawing stays for devices that cannot show it. On a `slide` it follows the number. */
 table?:TableSpec|((v:number)=>TableSpec);
 thenTable?:TableSpec;
 /** On a `slide` with a table: what is counted, for one and for more. Shown between a minus and a plus button. */
 count?:[one:string,many:string];
}&(
 /** Drag along the picture to change a number; the picture follows the finger. The best way to meet an idea. */
 |{k:'slide';min:number;max:number;step?:number;start:number;goal:number;pic:(v:number)=>Picture;/** What to say when it is not there yet. */off?:(v:number)=>string}
 /** Tap parts of the picture. `ok` are the right ones. */
 |{k:'tap';pic:Picture;hit:string[];ok:string[];wrong:string|Record<string,string>}
 /** Drag pieces into boxes. For each box id: which pieces, or just how many. */
 |{k:'drag';pic:Picture;move:string[];into:Record<string,string[]|number>;wrong:string}
 /** Watch it happen, then go on. */
 |{k:'watch';pic:Picture;hill?:undefined}
 |{k:'watch';hill:HillSpec;ball:number;to?:'lo'|'hi';show?:string;pic?:undefined}
 /** Tap one answer. Each wrong one has its own reply. */
 |{k:'choose';options:{t:string;ok?:boolean;why?:string}[];pic?:Picture;story?:string}
 /** Key in a number. On a hill the ball rolls to show it. */
 |{k:'type';answer:string;wrong?:Record<string,string>;hill?:HillSpec;ball?:number;pic?:Picture;story?:string;unit?:string}
 /** Tap every card that fits. */
 |{k:'many';cards:string[];ok:number[];wrong:Record<number,string>;pic?:Picture}
 /** Put the ball at a number and let go. */
 |{k:'place';hill:HillSpec;at:number;start?:number}
 /** The ball waits on the hill. Tap the end it will roll to. */
 |{k:'end';hill:HillSpec;ball:number;wrong:string}
 /** Any other hands-on model. */
 |{k:'make';tool:Tool;done?:Tool;goal?:(t:Tool)=>boolean}));
export interface FlowLesson {
 /** Practice uses this lesson’s own picture when the question fits it. */
 picture?:(prompt:string)=>{hill:HillSpec;ball:number}|null;
 /** “Now you can …” */
 can:string;
 beats:Beat[];
 /** The short film behind “Watch first”. */
 film?:Film;
}
