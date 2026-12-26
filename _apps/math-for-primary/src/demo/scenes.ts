import type {Picture,Question} from '../primary/generate';
import {shownAnswer} from '../primary/answerDisplay';
import {solutionFrames,type SolutionFrame} from '../media/solution';
import {equationsIn,modelOf,numbersIn,statements,type Model} from './maths';

/** One screen of a demonstration. */
export interface Scene {
 kind:'idea'|'step'|'answer';
 /** What the tutor says and what stays written under the picture. */
 say:string;eq?:string;model:Model;
 /** A picture for this step only. The question’s own picture stays beside every step. */
 picture?:Picture;counting?:SolutionFrame['counting'];
 step:number;
}
export interface Demo {
 scenes:Scene[];steps:number;
 /** Results found on the way, in order. Each keeps one colour for the whole demonstration. */
 found:{v:number;scene:number}[];
 answer:string;
}
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const NONE:Model={k:'words'};
/** Words for a step that was written as an equation only. */
function sayFor(m:Model):string{
 switch(m.k){
  case 'terms':return m.terms.some(t=>t.take)?m.terms.some((t,i)=>i>0&&!t.take)?'Add, then take away.':'Take away to find what is left.':'Add the parts together.';
  case 'groups':return 'Multiply to find the total of the equal groups.';
  case 'share':return m.take===1?'Divide into equal parts to find one part.':'Divide into equal parts, then take the parts you need.';
  case 'measure':return 'Divide to see how many times it fits.';
  case 'percent':return 'Compare it with one hundred per cent.';
  case 'area':return m.look==='split'?'Multiply the tens and the ones, then add.':'Multiply the two sides.';
  case 'solid':return 'Multiply the length, the breadth and the height.';
  case 'same':return 'Write the same amount in another way.';
  case 'order':return 'Put them in order.';
  case 'round':return 'Go to the nearer one.';
  default:return 'Look at this line.';
 }
}
const MAX_PARTS=5;
/** Turns the worked steps of any question into screens. Every number on them is the question’s own. */
export function buildDemo(q:Question):Demo{
 const scenes:Scene[]=[],frames=solutionFrames(q),answer=[shownAnswer(q,q.answer),q.unit].filter(Boolean).join(' ');
 const first=frames[0];
 if(q.hint&&q.hint.trim()!==first?.text.trim())scenes.push({kind:'idea',say:q.hint,model:NONE,step:0});
 frames.forEach((f,i)=>{
  const own=f.equation?.trim(),hidden=own?[]:equationsIn(f.text),eq=own||hidden.join('; ')||undefined,parts=own?statements(own):hidden,picture=f.model&&!same(f.model,q.picture)?f.model:undefined,base={kind:'step' as const,say:f.text,picture,counting:f.counting,step:i+1};
  if(!eq||f.counting){if(f.text.trim()||f.model||f.counting)scenes.push({...base,say:f.text.trim()||sayFor(NONE),eq:f.counting?undefined:eq,model:NONE});return;}
  const models=parts.map(modelOf);
  // Several statements in one step become several screens only when each has a picture of its own.
  if(parts.length>1&&parts.length<=MAX_PARTS&&models.filter(m=>m.k!=='words').length>1)parts.forEach((p,j)=>scenes.push({...base,say:base.say.trim()||sayFor(models[j]),eq:p,model:models[j]}));
  else{const model=models.length===1?models[0]:models.find(m=>m.k!=='words')??NONE;scenes.push({...base,say:base.say.trim()||sayFor(model),eq,model});}
 });
 scenes.push({kind:'answer',say:q.choices?'That is the one to choose.':'That is the answer.',eq:answer,model:NONE,step:frames.length});
 const found:Demo['found']=[];
 scenes.forEach((s,i)=>{if(s.kind!=='step'||!s.eq)return;const at=Math.max(s.eq.lastIndexOf('='),s.eq.lastIndexOf('≈'));if(at<0)return;const r=numbersIn(s.eq.slice(at+1))[0];if(r&&r.v!==0&&r.v!==1&&!found.some(f=>f.v===r.v))found.push({v:r.v,scene:i});});
 return {scenes,steps:frames.length,found,answer};
}
/** Numbers a screen starts from: everything before the last equals sign. */
export function usedNumbers(s:Scene):number[]{
 if(s.model.k==='cards')return [];
 if(!s.eq||s.kind!=='step')return numbersIn(s.say).map(n=>n.v);
 const at=Math.max(s.eq.lastIndexOf('='),s.eq.lastIndexOf('≈'));
 return numbersIn(at<0?s.eq:s.eq.slice(0,at)).map(n=>n.v);
}
/** The colour number of a result already found before this screen, or −1. */
export const hueOf=(d:Demo,v:number,scene:number,including=false)=>d.found.findIndex(f=>f.v===v&&(f.scene<scene||including&&f.scene===scene));
/** The most telling screen, for the still picture on the button that opens the demonstration. */
export function posterScene(d:Demo):number{
 const worth:Partial<Record<Model['k'],number>>={terms:5,groups:6,share:7,measure:6,percent:7,area:7,solid:7,same:6,ratio:6,order:5,round:5,time:6,cards:3,words:0};
 let best=0,top=-1;d.scenes.forEach((s,i)=>{const w=s.model.k==='terms'&&s.model.look==='angle'?8:worth[s.model.k]??0;if(w>top){top=w;best=i;}});return top>0?best:-1;
}
/** Reading time in milliseconds. Children read about two words a second. */
export const readingTime=(s:Scene)=>Math.min(13000,Math.max(s.kind==='answer'?2600:4200,2200+(s.say.split(/\s+/).length*330)+(s.eq?700:0)));
export const demoSeconds=(d:Demo)=>Math.max(10,Math.round(d.scenes.reduce((a,s)=>a+readingTime(s),0)/10000)*10);
