import {useEffect,useRef,useState} from 'react';
import {useFeedbackSound} from '../ui/Adventure';
import type {PlayRound,Stage,Tool} from './model';
import {handsMatch} from './tools/Hands';
import {ToolView} from './tools/Tools';

/** Has the child done what this round asks? */
export const roundDone=(r:PlayRound,t:Tool):boolean=>r.goal?r.goal(t):!!r.done&&(t.kind==='hands'&&r.done.kind==='hands'?handsMatch(t,r.done):JSON.stringify(t)===JSON.stringify(r.done));
/** Find it out by doing: a few small challenges on one model, before anything is explained. */
export function Play({stage,done,onDone,reward}:{stage:Extract<Stage,{kind:'play'}>;done:boolean;onDone:()=>void;reward:(t:string)=>void}){
 const feedbackSound=useFeedbackSound(),[at,setAt]=useState(0),round=stage.rounds[at],[tool,setTool]=useState<Tool>(round.tool),[state,setState]=useState<'try'|'no'|'yes'|'shown'>('try'),[miss,setMiss]=useState(0),next=useRef<HTMLButtonElement>(null),last=at===stage.rounds.length-1,over=state==='yes'||state==='shown';
 useEffect(()=>{if(over)next.current?.focus({preventScroll:true});},[over]);
 const go=(i:number)=>{setAt(i);setTool(stage.rounds[i].tool);setState('try');setMiss(0);};
 const finish=(s:'yes'|'shown')=>{setState(s);if(s==='yes'){feedbackSound('correct');}if(last&&!done){onDone();reward('You found it out yourself!');}};
 const check=()=>{if(roundDone(round,tool))finish('yes');else{setMiss(n=>n+1);setState('no');}};
 return <section className="stage-card play-stage" aria-labelledby="play-ask"><div className="play-top"><span className="play-tag">Find out</span><ol className="play-dots" aria-label={`Challenge ${at+1} of ${stage.rounds.length}`}>{stage.rounds.map((_,i)=><li key={i} className={i<at||done&&i!==at||i===at&&over?'done':i===at?'now':''}/>)}</ol></div>
  <h2 id="play-ask">{round.ask}</h2>
  {round.see&&<figure className="play-see"><ToolView tool={round.see}/></figure>}
  <div className={`play-table ${state==='yes'?'is-right':''}`}><ToolView tool={tool} onChange={over?undefined:t=>{setTool(t);if(state==='no')setState('try');}}/></div>
  <div className="play-say" aria-live="polite">{state==='no'&&<p className="no"><strong>Not yet.</strong> {round.hint}</p>}{state==='yes'&&<p className="yes"><strong>Yes!</strong> {round.yes}</p>}{state==='shown'&&<p><strong>Look:</strong> {round.yes}</p>}</div>
  <div className="play-go">{over?!last&&<button ref={next} type="button" className="btn-main" onClick={()=>go(at+1)}>Next challenge</button>:<><button type="button" className="btn-main" onClick={check}>Check</button>{tool!==round.tool&&<button type="button" className="btn-line" onClick={()=>{setTool(round.tool);setState('try');}}>Start again</button>}{miss>1&&round.done&&<button type="button" className="btn-line" onClick={()=>{setTool(round.done!);finish('shown');}}>Show me</button>}</>}{over&&last&&<button ref={next} type="button" className="btn-line" onClick={()=>go(0)}>Play again</button>}</div>
 </section>;
}
