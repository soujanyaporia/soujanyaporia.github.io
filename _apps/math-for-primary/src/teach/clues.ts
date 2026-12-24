import type {Item} from './model';

/**
 * Clues help a child start; they never finish the question. A clue ending in the answer
 * (“93 − 50 = 43”) becomes the step to try (“93 − 50 = ?”), and one that only names the answer is dropped.
 */
type Asked=Pick<Item,'prompt'|'answer'>&{display?:string};
const clean=(s:string)=>s.replace(/(\d),(?=\d{3})/g,'$1');
const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const token=(answer:string)=>new RegExp(`(^|[^\\d./:])${escape(clean(answer.trim()))}(?![\\d/:]|\\.\\d)`);
const result=(answer:string)=>new RegExp(`([=<>]|\\b(?:is|gives|makes|make|leaves|equals)) *\\$?${escape(clean(answer.trim()))}(?![\\d/:]|\\.\\d)`);
/** Only answers with a digit can be given away by a number in a clue. */
export function reveals(text:string,item:Asked):boolean{
 if(!/\d/.test(item.answer))return false;
 const asked=clean(`${item.prompt} ${item.display??''}`),t=clean(text);
 return result(item.answer).test(t)||token(item.answer).test(t)&&!token(item.answer).test(asked);
}
export function tidyClues(clues:string[],item:Asked,limit=3):string[]{
 const out:string[]=[];
 for(const raw of clues){
  let clue=raw?.trim();if(!clue||clue.length<5)continue;
  if(reveals(clue,item)){
   const sum=clean(clue).replace(new RegExp(`= *\\$?${escape(clean(item.answer.trim()))}(?![\\d/:]|\\.\\d)[^=]*$`),'= ?');
   if(!/\d.*= \?$/.test(sum)||reveals(sum.replace(/= \?$/,''),item))continue;
   clue=sum;
  }
  if(!out.includes(clue))out.push(clue);
 }
 return out.slice(0,limit);
}
export function tidyItem(item:Item):Item{
 const hints=tidyClues(item.hints,item);
 return {...item,hints:hints.length?hints:['Read the question once more. What do you know, and what do you need to find?'],...(item.simpler?{simpler:tidyItem(item.simpler)}:{})};
}
