import {useCallback,useRef,useState,type MutableRefObject} from 'react';
import {friendOf,LEVELS,makeJob,paced,medals,payFor,RETRY,shuffled,type Job,type Slot,type Try} from './jobs';
import {spotById,type P2} from './plan';
import type {Best} from './save';
import type {Open} from './world';

/** Runs one mission from the count-down to the medals. The world draws it; this decides what comes next. */
export interface View {job:Job;prompt:string;/** What is being done right now. */kind:string;done:number;of:number;act:number;/** A card to answer, when somebody asks. */ask:{q:Try;options:string[];who:string}|null;/** 3, 2, 1, or null when driving. */count:number|null;slips:number;/** A short word after a right or wrong answer. */word:{t:string;good:boolean;n:number}|null}
export interface Result {job:Job;won:boolean;why:'time'|'slips'|null;medal:number;time:number;pay:number;best:Best;record:boolean}
interface Run {job:Job;act:number;i:number;round:number;got:number;slips:number;used:number;last:number;go:boolean;asking:boolean;over:boolean;at:P2|null}
const YES=['Yes!','Spot on!','Great!','Well done!','Perfect!'];
/** A wrong answer costs a few seconds. */
const SLIP=4;
export function useMission({game,onEnd,onAnswer,onSound}:{game:MutableRefObject<Open|null>;onEnd:(r:Omit<Result,'pay'|'best'|'record'>)=>void;onAnswer:(right:boolean,q?:Try)=>void;onSound:(s:'correct'|'retry'|'tap'|'complete'|'toggle')=>void}){
 const [view,setView]=useState<View|null>(null),run=useRef<Run|null>(null),clock=useRef<HTMLElement>(null),bar=useRef<HTMLElement>(null),timers=useRef<{at:number;f:()=>void}[]>([]),call=useRef({onEnd,onAnswer,onSound});call.current={onEnd,onAnswer,onSound};
 /** Later, by the game's own clock. */
 const wait=(f:()=>void,ms:number)=>{timers.current.push({at:(game.current?.clock??0)+ms/1000,f});},show=(v:Partial<View>)=>setView(o=>o?{...o,...v}:o),word=(t:string,good:boolean)=>show({word:{t,good,n:Date.now()}});
 const tidy=useCallback(()=>{timers.current=[];run.current=null;setView(null);const g=game.current;if(g){g.field?.clear();g.field?.load(0);g.hold=false;}},[game]);
 const end=(won:boolean,why:Result['why'])=>{const r=run.current;if(!r||r.over)return;r.over=true;const time=Math.round(r.used),out={job:r.job,won,why,medal:won?medals(r.used,r.job.limit,r.slips):0,time};call.current.onSound(won?'complete':'retry');const g=game.current;if(g)g.hold=true;wait(()=>{tidy();call.current.onEnd(out);},won?900:500);};
 const slip=(hint:string,q?:Try)=>{const r=run.current;if(!r)return true;r.slips++;r.used+=SLIP;call.current.onAnswer(false,q);call.current.onSound('retry');show({slips:r.slips});word(hint,false);if(r.slips>LEVELS[r.job.slot].slips){end(false,'slips');return true;}return false;};
 const right=(q?:Try)=>{const r=run.current!;call.current.onAnswer(true,q);call.current.onSound('correct');word(YES[(r.i+r.got)%YES.length],true);};
 /** Sets up whatever is next: a row of gates, a friend, some numbers, or the end. */
 const next=()=>{const r=run.current,g=game.current;if(!r||!g||r.over)return;const act=r.job.acts[r.act],spot=spotById(r.job.place)!,n=act.kind==='collect'?act.rules.length:act.tries.length;
  if(r.i>=n){r.act++;r.i=0;r.got=0;g.field.clear();g.field.load(0);if(r.act>=r.job.acts.length){end(true,null);return;}call.current.onSound('toggle');wait(next,900);show({prompt:'Next part!',done:0,of:1,act:r.act,ask:null});return;}
  const seed=r.act*100+r.i+Math.floor(r.used);
  if(act.kind==='gates'){const q=act.tries[r.i],lay=()=>{const labels=shuffled(q,Math.random,3);g.field.gates(labels,i=>{if(run.current!==r||r.over)return;if(labels[i]===q.answer){right(q);r.i++;wait(next,450);}else if(!slip(q.hint,q))wait(lay,700);});};lay();show({kind:'gates',prompt:q.prompt,done:r.i,of:n,ask:null});}
  else if(act.kind==='collect'){const rule=act.rules[r.i],all=[...rule.good,...rule.bad];r.got=0;g.field.items(all,spot.door,seed,i=>{if(run.current!==r||r.over)return;g.field.take(i);if(i<rule.good.length){right();r.got++;show({done:r.got});if(r.got>=rule.good.length){r.i++;wait(next,900);}}else slip(rule.hint);});show({kind:'collect',prompt:rule.prompt,done:0,of:rule.good.length,ask:null});}
  else{const who=friendOf(r.job.place,act.kind==='chase'?0:r.i+1),meet=()=>{if(run.current!==r||r.over)return;g.hold=true;r.asking=true;const q=act.tries[r.i];show({ask:{q,options:shuffled(q),who}});};
   if(act.kind==='deliver'){if(r.i===0)g.field.load(Math.min(4,n));g.field.customer(who,spot.door,seed+r.job.limit,meet);show({kind:'deliver',prompt:`Take the ${act.topic.toLowerCase()} to your friend`,done:r.i,of:n,ask:null});}
   else{if(r.i===0)void g.field.chase(who,meet);show({kind:'chase',prompt:'Catch up with your friend!',done:r.i,of:n,ask:null});}}};
 /** An answer on a friend's card. Says whether it was right. */
 const answer=(o:string)=>{const r=run.current,g=game.current;if(!r||!g||!view?.ask)return false;const act=r.job.acts[r.act],q=act.tries[r.i];if(o!==q.answer){slip(q.hint,q);return false;}right(q);r.i++;const n=act.tries.length;show({done:r.i});wait(()=>{if(run.current!==r||r.over)return;r.asking=false;g.hold=false;show({ask:null});if(act.kind==='deliver'){g.field.cheer();g.field.load(Math.min(4,n-r.i));wait(next,1100);}else if(r.i>=n)next();else{g.field.flee();show({prompt:'Off they go again!'});}},700);return true;};
 const start=(place:string,level:number,track:'standard'|'foundation',slot:Slot,go:number)=>{tidy();const g=game.current;if(!g)return;const job=paced(makeJob(place,level,track,slot,go),g.top);run.current={job,act:0,i:0,round:0,got:0,slips:0,used:0,last:0,go:false,asking:false,over:false,at:null};g.way=[];g.hold=true;g.field.clear();g.job=run.current;setView({job,prompt:'Get ready!',kind:'',done:0,of:1,act:0,ask:null,count:3,slips:0,word:null});
  for(const n of [3,2,1])wait(()=>{show({count:n});call.current.onSound('tap');},(3-n)*750);wait(()=>{const r=run.current;if(!r)return;r.go=true;r.last=g.clock;g.hold=false;show({count:null});call.current.onSound('toggle');next();},2250);};
 /** Every frame: the clock runs while the child drives. On easy missions it waits while they think. */
 const tick=()=>{const g=game.current;if(!g)return;const due=timers.current.filter(t=>t.at<=g.clock);if(due.length){timers.current=timers.current.filter(t=>t.at>g.clock);due.forEach(t=>t.f());}const r=run.current;if(!r?.go||r.over)return;const dt=g.clock-r.last;r.last=g.clock;if(!(r.asking&&r.job.slot==='easy'))r.used+=dt;const left=Math.max(0,r.job.limit-r.used);if(clock.current){const s=Math.ceil(left),t=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(clock.current.textContent!==t){clock.current.textContent=t;clock.current.classList.toggle('is-low',s<=10);if(s<=5&&s>0)call.current.onSound('tap');}}if(bar.current)bar.current.style.width=`${100*left/r.job.limit}%`;if(left<=0)end(false,'time');};
 return {view,start,answer,tick,stop:tidy,clock,bar,running:run};
}
export {RETRY};
export {payFor};
