import type {FigureItem,Pt} from '../../primary/library/figure';
import type {PlayRound,RevealStep,Tool} from '../model';
import type {HandsTool} from '../tools/Hands';
import type {VisualGuide} from '../build/guides';
import type {Warm} from '../warm';

/** What is written by hand for one lesson. Anything left out keeps what the lesson builder makes. */
export interface OwnLesson {
 /** The start of the lesson: 3 hands-on challenges that let the child find the idea before it is explained. */
 play?:PlayRound[];
 /** What the child can do at the end, in the child's words: finishes “By the end, you can …”. Everything below serves it. */
 outcome?:string;
 /** The question before the walkthrough. `why` answers it; `look` is the first clue in practice; `goal` finishes “I can …”. */
 predict?:{ask:string;right:string;wrong:string;why:string;look:string;goal:string};
 /** The picture walkthrough: `setup` is the question, then 3 to 5 pictures that answer it. The words are recorded. */
 guide?:VisualGuide;
 warm?:Warm;
 /** Solved together with new numbers. Early steps are shown; the child does the key step and the last one (`ask`). */
 together?:{problem:string;tool?:Tool;steps:RevealStep[]};
 /** Somebody's real mistake on this outcome. The child finds what went wrong; each wrong choice gets a reply. */
 trap?:{story:string;tool?:Tool;right:string;wrong:[choice:string,reply:string][];clue:string;fix:string};
 /** Explaining the idea to someone else: the question to answer, and what a good answer says. */
 explain?:{ask:string;say:string[];tool?:Tool};
}
export type OwnLessons=Record<string,OwnLesson>;
export const f=(text:string,tool:Tool,math?:string):RevealStep=>({text,tool,...(math?{math}:{})});
/** Any labelled drawing, to scale. See src/primary/library/figure.ts for the items. */
export const draw=(label:string,items:FigureItem[]):Tool=>({kind:'diagram',picture:{type:'figure',label,items},caption:label});
export const list=(headers:string[],rows:(string|number)[][],caption:string):Tool=>({kind:'table',headers,rows:rows.map(r=>r.map(String)),caption});
type Hand=HandsTool extends infer H?H extends {kind:'hands'}?Omit<H,'kind'>:never:never;
/** A hands-on model, for `play`. */
export const hand=(t:Hand):Tool=>({kind:'hands',...t}) as Tool;
export const box=(x:number,y:number,w:number,h:number):Pt[]=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
