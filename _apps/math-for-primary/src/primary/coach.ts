import {numberValue,type Question} from './generate';
import {diagnose} from './sessionQuestions';

/**
 * Help inside a question. Clues come one at a time and get more specific; the last is the first line
 * of the working. None of them gives the answer. Paper-style questions, which carry one clue and a
 * worked solution, get the same ladder.
 */
const clean=(s:string)=>s.replace(/(\d),(?=\d{3})/g,'$1');
function gives(text:string,q:Question):boolean{
 const answer=clean(q.answer.trim());if(!answer)return false;
 if(!/\d/.test(answer))return answer.length>2&&text.toLowerCase().includes(answer.toLowerCase());
 const numbers=(s:string):string[]=>clean(s).match(/\d+(?:\.\d+)?(?:\/\d+)?/g)??[];
 return numbers(text).includes(answer)&&!numbers([q.prompt,q.display??'',...(q.context??[])].join(' ')).includes(answer);
}
export function clueLadder(q:Question):string[]{
 const steps=q.workedSteps??[],opening=steps.length>1?[steps[0].text,steps[0].equation].filter(Boolean).join(' '):'';
 const [idea,...more]=q.hints??[q.hint];
 return [...new Set([idea||q.hint,...[...more,...(q.hints?[]:[opening])].filter(c=>c&&!gives(c,q))])].filter(Boolean);
}
/** A reply that fits the answer given. Falls back to something useful to do, never just “wrong”. */
export function replyTo(q:Question,wrong:string,tries:number):string{
 const listed=q.mistakes?.[wrong.trim()];if(listed)return listed;
 const value=numberValue(wrong);
 if(value!==null)for(const [k,say] of Object.entries(q.mistakes??{})){const v=numberValue(k);if(v!==null&&Math.abs(v-value)<1e-9)return say;}
 const right=numberValue(q.answer);
 if(value!==null&&right!==null&&Math.abs(value-right)<1e-9)return q.requireSimplified?'That is the same amount. Now write it in its simplest form.':q.requireMixed?'That is the same amount. Now write it as a mixed number.':'That is the same amount. Now write it in the form the question asks for.';
 const found=diagnose(q,wrong);if(found)return found;
 if(value!==null&&right!==null&&!q.choices){if(value>right*3)return 'That is much too large. Estimate first: about how big should the answer be?';if(value<right/3)return 'That is much too small. Estimate first: about how big should the answer be?';}
 return tries>1?'Not yet. Open the next clue, then try once more.':q.choices?'Not that one. Read the question once more and test each choice.':'Not yet. Check what the question asks for, then look at your working.';
}
