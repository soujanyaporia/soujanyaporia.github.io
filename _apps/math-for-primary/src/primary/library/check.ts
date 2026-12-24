import type {Question} from '../generate';
/** What a pupil can see. Answers, clues, steps and replies are removed before a check runs. */
export type Seen=Omit<Question,'answer'|'hint'|'hints'|'workedSteps'|'explanation'|'mistakes'|'proof'|'key'>;
/** Solves the question again from what the pupil sees, by a different method where one exists. */
export type Check=(q:Seen)=>string|number;
/** Every number in some text, in order; 1,250 reads as 1250. */
export const nums=(t:string):number[]=>(t.replace(/(\d),(?=\d{3})/g,'$1').match(/\d+(?:\.\d+)?/g)??[]).map(Number);
