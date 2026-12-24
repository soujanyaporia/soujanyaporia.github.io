import type {FigurePicture,TablePicture} from './library/figure';
import type {Batch10EarlyPicture} from './paperImports/batch10EarlyPicture';
import type {Batch11UpperPicture} from './paperImports/batch11UpperPicture';
import type {Batch10MiddlePicture} from './paperImports/batch10MiddlePicture';
import {validGridDrawing,type GridDrawingSpec,type GridDrawingPicture} from './gridDrawingModel';
import type {Batch9MiddlePicture} from './paperImports/batch9MiddlePicture';
import type {Batch9EarlyPicture} from './paperImports/batch9EarlyPicture';
import type {Batch8AnglesPicture,AngleConstructionSpec} from './paperImports/batch8AnglesPicture';
import {structuredResponseCorrect,type Batch6MiddleResponseSpec} from './paperImports/batch6MiddleResponse';
import type {P6CatholicPicture} from './paperImports/p6CatholicPicture';
import type {P5MahaBodhiPicture} from './paperImports/p5MahaBodhiPicture';
import type {Batch2EarlyPicture} from './paperImports/batch2EarlyPicture';
import type {Batch2UpperPicture} from './paperImports/batch2UpperPicture';
import type {Batch4EarlyPicture} from './paperImports/batch4EarlyPicture';
import type {P4NanyangPicture} from './paperImports/p4NanyangPicture';
import {validGrouping,type GroupingSpec} from './groupingAnswer';
import type {MissingDigitColumnModel} from './paperImports/missingDigitModel';
import type {P3RafflesPicture} from './paperImports/p3RafflesPicture';
import { Rng,hashString } from '../engine/random';
import * as N from './core/number';
import * as F from './core/fractions';
import * as M from './core/measure';
import * as P from './core/proportion';
import * as D from './core/data';
import {formAt,type Ctx} from './core/kit';
import {ACTIVITIES,type Activity} from './catalog';
import {makePaperQuestion} from './paperQuestions';
import {sourceForDailyQuestion} from './dailyPlan';
import type {PaperPicture} from './paperPicture';
import type {AngleDiagramModel} from './AngleDiagram';
import type {CorpusPicture} from './corpusPaperQuestions';
import {normaliseNumberWords,piCoefficient,validNumberSentence,type NumberSentenceSpec} from './answerFormat';
export type Picture = FigurePicture | TablePicture | Batch10EarlyPicture | Batch11UpperPicture | Batch10MiddlePicture | Batch9EarlyPicture | Batch9MiddlePicture | GridDrawingPicture | Batch8AnglesPicture | Batch4EarlyPicture | Batch2EarlyPicture | Batch2UpperPicture | P5MahaBodhiPicture | P6CatholicPicture | P4NanyangPicture | MissingDigitColumnModel | P3RafflesPicture | CorpusPicture | AngleDiagramModel | PaperPicture | {type:'parts';parts:number[];joined?:number[];reveal?:boolean}|{type:'counters';count:number;group?:number;parts?:number[];removed?:number}|{type:'fraction';parts:number;filled:number}|{type:'clock';minutes:number}|{type:'shape';shape:string;labels?:string[]}|{type:'bars';labels:string[];values:number[];scale:number;line?:boolean;pictures?:boolean}|{type:'pie';labels:string[];values:number[]}|{type:'angle';degrees:number;label?:string}|{type:'ruler';length:number}|{type:'net';cells:[number,number][]}|{type:'pattern';items:string[]}|{type:'solid';shape:string;a?:number;b?:number;c?:number}|{type:'area';a:number;b:number;cut?:number};
export interface Question {key:string;prompt:string;context?:string[];display?:string;answer:string;answerFormat?:'number-words'|'pi';gridDrawing?:GridDrawingSpec;angleConstruction?:AngleConstructionSpec;structuredResponse?:Batch6MiddleResponseSpec;numberSentence?:NumberSentenceSpec;grouping?:GroupingSpec;choices?:string[];unit?:string;hint:string;explanation:string;picture?:Picture;order?:string[];fractionBuilder?:number;proof?:Proof;requireSimplified?:boolean;requireImproper?:boolean;requireMixed?:boolean;sourceActivityId?:string;workedSteps?:{text:string;equation?:string;picture?:Picture}[];
 /** Clues in order: the idea, then how to begin with this question's numbers. */
 hints?:string[];
 /** Replies to the wrong answers children commonly give, keyed by that answer. */
 mistakes?:Record<string,string>}
export type Proof=number|{op:'+'|'-'|'*'|'/'|'round'|'floor';a:Proof;b:Proof};
export {fraction} from './core/kit';
import {gcd} from './core/kit';
import {numberValue} from './numberValue';
export {numberValue} from './numberValue';
export function correctAnswer(q:Question,input:string){
 if(q.gridDrawing)return validGridDrawing(q.gridDrawing,input,q.answer);
 if(q.structuredResponse)return structuredResponseCorrect(q.structuredResponse,q.answer,input);
 if(q.grouping)return validGrouping(q.grouping,input);
 if(q.numberSentence)return validNumberSentence(q.numberSentence,input);
 if(q.answerFormat==='pi'){const a=piCoefficient(q.answer),b=piCoefficient(input);return a!==null&&b!==null&&Math.abs(a-b)<1e-7;}
 if(q.answerFormat==='number-words')return normaliseNumberWords(input)===normaliseNumberWords(q.answer);
 if(q.order)return input===q.answer;
 const text=input.trim().replace(/\s+/g,' ');
 if(q.requireMixed){const m=/^([1-9]\d*) (\d+)\/(\d+)$/.exec(text);if(!m||Number(m[2])<=0||Number(m[2])>=Number(m[3]))return false;}
 if(q.requireSimplified&&!/^-?\d+$/.test(text)){
  const m=/^(-?\d+)(?: (\d+))?\/(\d+)$/.exec(text);if(!m)return false;
  const n=Number(m[2]??m[1]),d=Number(m[3]);
  if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||d<=0||gcd(Math.abs(n),d)!==1||(m[2]&&(n<=0||n>=d)))return false;
 }
 if(q.requireImproper){const m=/^(\d+)\/([1-9]\d*)$/.exec(text);if(!m||Number(m[1])<Number(m[2]))return false;}
 const a=numberValue(q.answer),b=numberValue(text);
 return a!==null&&b!==null?Math.abs(a-b)<1e-7:text.toLowerCase()===q.answer.trim().toLowerCase();
}
/** One module per strand. Each core kind returns a question that already carries its own teaching. */
const CORE:Partial<Record<Activity['kind'],(c:Ctx)=>Question>>={
 count:N.counting,place:N.place,compare:N.compare,order:N.order,pattern:N.pattern,ordinal:N.ordinal,add:c=>N.addSubtract(c,false),subtract:c=>N.addSubtract(c,true),bond:N.bond,missing:N.bond,groups:N.groups,share:N.share,multiply:N.multiply,divide:N.divide,remainder:N.remainder,oddEven:N.oddEven,round:N.round,factor:N.factor,multiple:N.multiple,operations:N.operations,money:N.coins,moneyChange:N.change,
 fractionShade:F.shade,fractionCompare:F.compareFractions,fractionAdd:c=>F.addFractions(c,false),fractionSubtract:c=>F.addFractions(c,true),fractionEquivalent:F.equivalent,fractionSimplify:F.simplify,mixedFraction:F.mixedNumbers,fractionSet:F.ofSet,fractionMultiply:F.multiplyFractions,fractionDivide:F.divideFractions,fractionDecimal:F.toDecimal,decimalPlace:F.decimalPlace,decimalCompare:F.compareDecimals,decimalRound:F.roundDecimal,decimalAdd:F.addDecimals,decimalMultiply:c=>F.scaleDecimals(c,false),decimalDivide:c=>F.scaleDecimals(c,true),
 length:M.length,clock:M.clock,duration:M.duration,unitConvert:M.convert,shape:M.shape,shapePattern:M.shapePattern,solid:M.solid,perimeter:M.perimeter,area:M.area,angleType:M.angle,parallel:M.lines,symmetry:M.symmetry,net:M.net,triangleArea:M.triangleArea,volume:M.volume,angleFacts:M.angleFacts,triangleAngle:M.triangleAngle,quadrilateral:M.quadrilateral,circle:M.circle,volumeMissing:M.missingLength,
 percent:P.percent,discount:P.discount,rate:P.rate,reversePercent:P.reversePercent,percentChange:P.percentChange,ratio:P.ratio,ratioShare:P.ratioShare,algebra:P.algebra,equation:P.equation,average:P.average,
 pictureGraph:c=>D.chart(c,'picture'),barGraph:c=>D.chart(c,'bar'),lineGraph:c=>D.chart(c,'line'),pieChart:D.pie,
 story:c=>c.p==='discount'?P.discount(c):c.p==='percent'?P.reversePercent(c):c.p==='fraction'?F.divideFractions({...c,p:'whole'}):c.g===6?P.ratioShare(c):c.g===5?P.upperStory(c):N.story(c),
};
export function makeQuestion(activity:Activity,seed:number,index=0):Question{
 const key=`${activity.id}:${seed}:${index}`;
 if(activity.kind==='paper')return makePaperQuestion(activity,seed,index);
 if(activity.kind==='daily'){const source=sourceForDailyQuestion(activity,index,ACTIVITIES);return {...makeQuestion(source,seed,index),key,sourceActivityId:source.id};}
 const make=CORE[activity.kind];if(!make)throw new Error(`Unimplemented activity ${activity.kind}`);
 return make({r:new Rng(hashString(key)),g:activity.level,f:activity.track==='foundation',p:activity.parameter,form:formAt(index),key,activity,seed,index});
}
export function gameSession(activity:Activity,seed:number,count=8):Question[]{const result:Question[]=[],seen=new Set<string>();for(let i=0;i<1000&&result.length<count;i++){const q=makeQuestion(activity,seed,i),key=JSON.stringify([q.prompt,q.display,q.picture,q.answer,...(q.context?.length?[q.context]:[])]);if(!seen.has(key)){seen.add(key);result.push(q);}}return result;}
