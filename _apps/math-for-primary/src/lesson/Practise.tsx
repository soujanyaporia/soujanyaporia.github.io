import {useEffect,useRef,useState} from 'react';
import {feedbackFor,isCorrect} from '../teach/gen';
import type {Item} from '../teach/model';
import {ToolView} from '../teach/tools/Tools';
import {questionModel} from '../teach/tools/questionModel';
import {Icon} from '../ui/Icon';
import {correctAnswer,type Question} from '../primary/generate';
import {showQuestionPicture} from '../primary/answerDisplay';
import {PaperMaterials} from '../primary/PaperMaterials';
import {clueLadder} from '../primary/coach';
import {Hill,rollEnd} from './Hill';
import {commas,Keypad,Slot,useLate,type Report} from './parts';
import type {HillSpec} from './types';
/** Everything practice needs. It is large, so it is fetched while the child is still being taught. */
export {climbLevels,climbNext,freshClimb,UP} from '../teach/Climb';
export {PaperTry} from '../teach/LessonApplicationCard';

/** Numbers in questions are written the way they are said: 14,396. */
const tidy=(s:string)=>s.replace(/(?<![\d.,/])\d{4,7}(?![\d/]|\.\d)/g,m=>commas(m));
/** A school-paper question that needs only a number or one choice is shown in the same frame. The others bring their own answer boxes. */
export interface Ask extends Item {story?:string;picture?:Question['picture'];test?:(v:string)=>boolean}
export function plainPaper(q:Question):Ask|null{
 if(q.gridDrawing||q.angleConstruction||q.structuredResponse||q.grouping||q.numberSentence||q.answerFormat||q.order||q.requireMixed||q.requireSimplified||q.requireImproper)return null;
 if(!q.choices&&!/^\d[\d.,/]*$/.test(q.answer))return null;
 return {key:q.key,prompt:q.prompt,display:q.display,answer:q.answer,choices:q.choices,unit:q.choices?undefined:(q as {unit?:string}).unit,hints:clueLadder(q),steps:[],wrong:q.mistakes,check:q.explanation,story:q.context?.join(' '),picture:showQuestionPicture(q)?q.picture:undefined,test:v=>correctAnswer(q,v)};
}
/** A practice question in the same calm frame. */
export function ItemView({item,report,hint,model}:{item:Ask;report:Report;hint:string|null;model?:{hill:HillSpec;ball:number}|null}){
 const [roll,setRoll]=useState(0),after=useRef<()=>void>(()=>{});
 const [text,setText]=useState(''),[bad,setBad]=useState(false),[done,setDone]=useState(false),[tried,setTried]=useState(false),late=useLate(),miss=useRef(0),numeric=/^\d[\d.,/]*$/.test(item.answer.trim());
 /** The answer is shown in the box, with why, and the child goes on. Counted as shown, not as solved. */
 const reveal=(v:string)=>{if(done)return;setDone(true);setBad(false);setText(item.answer);const mid=model?(model.hill.lo+model.hill.hi)/2:0,say=model?`The top is ${commas(String(mid))}. ${commas(String(model.ball))} is ${model.ball===mid?'right at the top, so it rolls forward':model.ball>mid?'past it':'before it'}, so it goes to ${commas(String(model.ball>=mid?model.hill.hi:model.hill.lo))}.`:`The answer is ${tidy(item.answer)}. ${tidy(item.steps.at(-1)??item.check??'')}`;const show=()=>report({sheet:{good:true,text:say},ready:true,label:'Next',act:null,first:false,shown:true,answer:v});if(model){after.current=show;setRoll(1);}else show();};
 const check=(v:string)=>{if(done||!v)return;const mid=model?(model.hill.lo+model.hill.hi)/2:0,hillWhy=model?`The top is ${commas(String(mid))}. ${commas(String(model.ball))} is ${model.ball===mid?'right at the top, so it rolls forward':model.ball>mid?'past it':'before it'}, so it goes to ${commas(String(model.ball>=mid?model.hill.hi:model.hill.lo))}.`:null,why=hillWhy??tidy(item.check??'That is right.');const win=()=>report({sheet:{good:true,text:why},ready:true,label:'Next',act:null,first:miss.current===0,answer:v});if(item.test?item.test(v):isCorrect(item,v)){setDone(true);setBad(false);if(model){after.current=win;setRoll(1);}else win();}else if(miss.current>=2)reveal(v);else{miss.current++;setBad(true);setTried(true);report({sheet:{good:false,text:tidy(feedbackFor(item,v)??item.hints[Math.min(miss.current-1,item.hints.length-1)]??'Not quite. Try again.')}});}};
 useEffect(()=>{if(!done)report(item.choices?{ready:false,label:'',act:null}:{ready:!!text,label:'Check',act:()=>check(text)});},[text,done,bad]);
 return <>{item.story&&<p className="fl-story">{tidy(item.story)}</p>}<h1 className="fl-say">{tidy(item.prompt)}</h1>{item.display&&<p className="fl-sum">{tidy(item.display)}</p>}
  <div className={`fl-model ${model?'k-type':''}`}>{model?<Hill short hill={model.hill} value={model.ball} roll={roll} lit={done&&!bad?rollEnd(model.hill,model.ball):null} onRolled={()=>after.current()}/>:item.picture?<div className="fl-tool paper"><PaperMaterials model={item.picture}/></div>:item.tool&&item.tool.kind!=='table'&&<div className="fl-tool"><ToolView tool={questionModel(item.tool)}/></div>}
   {item.choices?<div className="fl-options">{item.choices.map(c=><button key={c} type="button" disabled={done} className={text===c?(done?'good':bad?'bad':''):''} onClick={()=>{setText(c);check(c);}}>{tidy(c)}</button>)}</div>
   :<div className="fl-enter">{numeric?<><Slot value={text} good={done?true:bad?false:null} unit={item.unit}/>{!done&&<Keypad value={text} set={v=>{setText(v);setBad(false);report({sheet:null});}} extra={[...(/\./.test(item.answer)?['.']:[]),...(/\//.test(item.answer)?['/']:[])]} onEnter={()=>check(text)}/>}</>:<input className="fl-input" autoFocus value={text} disabled={done} aria-label="Your answer" onChange={e=>{setText(e.target.value);setBad(false);report({sheet:null});}} onKeyDown={e=>{if(e.key==='Enter')check(text);}}/>}</div>}</div>
  {(tried||late)&&!done&&<button type="button" className="fl-text" onClick={()=>reveal(text)}>Show me</button>}
  {hint&&!done&&<p className="fl-hint" role="status"><Icon name="bulb" size={24}/>{tidy(hint)}</p>}</>;
}
