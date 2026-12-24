import {gridDrawingReady,type GridDrawingSpec} from './gridDrawingModel';
import type {AngleConstructionSpec} from './paperImports/batch8AnglesPicture';
import {structuredResponseReady,type Batch6MiddleResponseSpec} from './paperImports/batch6MiddleResponse';
import {groupingReady,type GroupingSpec} from './groupingAnswer';
export type SentenceOperation='+'|'-'|'*'|'/';
export interface NumberSentenceSpec {numbers:number[];operation:SentenceOperation;missingResult?:boolean;chooseOperation?:boolean;freeEntry?:boolean}
export const operationSymbol=(operation:SentenceOperation|'?')=>operation==='-'?'−':operation==='*'?'×':operation==='/'?'÷':operation;
export const operationName=(operation:SentenceOperation)=>({'+':'addition','-':'subtraction','*':'multiplication','/':'division'}[operation]);
export const operationFamily=(operation:SentenceOperation):SentenceOperation[]=>operation==='+'||operation==='-'?['+','-']:['*','/'];
export interface AnswerFormat {answer:string;gridDrawing?:GridDrawingSpec;angleConstruction?:AngleConstructionSpec;structuredResponse?:Batch6MiddleResponseSpec;grouping?:GroupingSpec;answerFormat?:'number-words'|'pi';numberSentence?:NumberSentenceSpec}
export const normaliseNumberWords=(value:string)=>value.toLowerCase().trim().replace(/\band\b/g,' ').replace(/[-\s]+/g,' ').trim();
export function parseSentence(value:string):{slots:(number|null)[];operation:SentenceOperation|'?'}{
 const m=value.trim().replace(/−/g,'-').replace(/[×x]/g,'*').replace(/÷/g,'/').match(/^(\d+|\?)\s*([+?*/-])\s*(\d+|\?)\s*=\s*(\d+|\?)$/);
 return m?{slots:[m[1],m[3],m[4]].map(v=>v==='?'?null:Number(v)),operation:m[2] as SentenceOperation|'?'}:{slots:[null,null,null],operation:'?'};
}
export function sentenceSlots(value:string,operation:SentenceOperation):(number|null)[]{const parsed=parseSentence(value);return parsed.operation===operation?parsed.slots:[null,null,null];}
export const sentenceValue=(slots:(number|null)[],operation:SentenceOperation|'?')=>`${slots[0]??'?'} ${operation} ${slots[1]??'?'} = ${slots[2]??'?'}`;
export function validNumberSentence(spec:NumberSentenceSpec,value:string):boolean{
 const slots=sentenceSlots(value,spec.operation);
 if(spec.numbers.length<(spec.missingResult?2:3)||slots.some(n=>n===null||!Number.isSafeInteger(n)||n<0))return false;
 const values=slots as number[],available=[...spec.numbers];
 for(const n of spec.missingResult?values.slice(0,2):values){const at=available.indexOf(n);if(at<0)return false;available.splice(at,1);}
 switch(spec.operation){case '+':return values[0]+values[1]===values[2];case '-':return values[0]-values[1]===values[2];case '*':return values[0]*values[1]===values[2];case '/':return values[1]!==0&&values[0]/values[1]===values[2];}
}
export const responseReady=(q:AnswerFormat,value:string)=>q.gridDrawing?gridDrawingReady(q.gridDrawing,value):q.angleConstruction?/^(0|[1-9]\d{0,2})$/.test(value.trim())&&Number(value)<=180:q.structuredResponse?structuredResponseReady(q.structuredResponse,value):q.grouping?groupingReady(q.grouping,value):q.numberSentence?parseSentence(value).operation!=='?'&&parseSentence(value).slots.every(n=>n!==null):!!value.trim();
export const numberEntry=(q:AnswerFormat)=>!q.gridDrawing&&!q.angleConstruction&&!q.structuredResponse&&!q.grouping&&!q.numberSentence&&!q.answerFormat&&/^-?\d+(?:[.,\d]*|(?:\s+\d+)?\/\d+)$/.test(q.answer.trim());
export const answerInputMode=(q:AnswerFormat):'text'|'decimal'=>numberEntry(q)&&!q.answer.includes('/')?'decimal':'text';
export const answerLimit=(q:AnswerFormat)=>Math.min(200,Math.max(40,q.answer.length+30));

/** A coefficient of pi remains exact; no decimal approximation or expression evaluation. */
export function piCoefficient(value:string):number|null{
 const text=value.toLowerCase().replace(/\s+/g,'');
 const m=/^([+-]?(?:\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?)?)\*?(?:π|pi)$/.exec(text);if(!m)return null;
 const coefficient=m[1]===''||m[1]==='+'?'1':m[1]==='-'?'-1':m[1],parts=coefficient.split('/').map(Number);
 const result=parts.length===2?(parts[1]===0?NaN:parts[0]/parts[1]):parts[0];return Number.isFinite(result)?result:null;
}

/** An example of the way to type an answer. It is never the answer itself, or equal to it. */
export function typingExample(q:{answer:string;answerFormat?:'number-words'|'pi';requireMixed?:boolean}):string|null{
 const value=(s:string)=>{const m=/^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s.trim());return m?Number(m[1]??0)+Number(m[2])/Number(m[3]):null;};
 const other=(options:string[])=>options.find(o=>o!==q.answer.trim()&&(value(o)===null||value(o)!==value(q.answer)))!;
 if(q.answerFormat==='pi')return other(['42π','35π']);
 if(q.requireMixed||/^\d+ \d+\/\d+$/.test(q.answer.trim()))return other(['4 2/7','5 3/8']);
 if(q.answer.includes('/'))return other(['5/9','3/7']);
 if(/^\d{1,2}:\d{2}/.test(q.answer.trim()))return /[ap]\.?m/i.test(q.answer)?other(['7:40 am','4:25 pm']):other(['7:40','4:25']);
 return null;
}
