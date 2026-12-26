import {generateFreshPracticePaper,readPaperHistory,rememberPaper} from './freshPracticePaper';
import {GridDrawing} from './GridDrawing';
import {Batch8AngleConstruction} from './paperImports/Batch8AngleConstruction';
import {StructuredResponseGivens} from './StructuredResponseGivens';
import {Batch6MiddleAnswer} from './paperImports/batch6MiddleAnswer';
import {GroupingBuilder,GroupingObjects} from './GroupingBuilder';
import {shownAnswer,showQuestionPicture} from './answerDisplay';
import {operationSymbol} from './answerFormat';
import {NumberSentence} from './NumberSentence';
import {numberEntry,answerInputMode,answerLimit,typingExample} from './answerFormat';
import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react';
import {useProgress} from '../state/ProgressContext';
import type {Track} from '../school/curriculum';
import {Picture} from './Picture';
import {PaperMaterials} from './PaperMaterials';
import {QuestionContext} from './QuestionContext';
import {fractionColumns} from './pictureLayout';
import type {Question} from './generate';
import {DemoCard,DemoLike} from '../demo/DemoCard';
import {solutionFrames} from '../media/solution';
import {Scratchpad} from '../ui/Scratchpad';
import {Icon} from '../ui/Icon';
import {questionCount,schoolFormats,totalMarks} from './schoolPaper';
import {generatePracticePaper,practicePaperTopics,parsePracticePaperCode,type PracticePaper} from './practicePaper';
import {browserStorage} from './sessionStore';
import {createPaperAttempt,readPaperAttemptState,writePaperAttempt,paperMarks,updatePaperAnswer,movePaperQuestion,markPaperAttempt,type PaperAttempt} from './paperAttempt';
import {LevelPicker,PractiseTabs,ReadingLinks} from './PrimaryHome';
import {lessonsForActivity} from '../teach/index';
import {track as trackEvent} from '../analytics';
import {notePaper} from '../explore/save';
import {allStars} from '../home/garage';
import './practicePapers.css';


type PaperPreset={level?:number;track?:Track;topic?:string};
export function PracticePapers({preset={}}:{preset?:PaperPreset}){const {scope}=useProgress();return <PaperWorkspace key={scope} scope={scope} preset={preset}/>;}
function PaperWorkspace({scope,preset}:{scope:string;preset:PaperPreset}){
 const {progress}=useProgress(),selection=progress.primary?.selection;
 const initialRead=useMemo(()=>readPaperAttemptState(browserStorage(),scope),[scope]),initial=initialRead.restored;
 const [restoreNotice,setRestoreNotice]=useState(initialRead.status==='incompatible');
 const [watching,setWatching]=useState(-1),[paper,setPaper]=useState<PracticePaper|null>(initial?.paper??null),[saved,setSaved]=useState<PaperAttempt|null>(initial?.saved??null);
 const [setup,setSetup]=useState(true),[level,setLevel]=useState(preset.level??selection?.level??1),[track,setTrack]=useState<Track>(preset.track??selection?.track??'standard');
 const [school,setSchool]=useState(!preset.topic),[format,setFormat]=useState(''),[topic,setTopic]=useState(preset.topic??'mixed'),[count,setCount]=useState<6|12|18>(6),[code,setCode]=useState(''),[error,setError]=useState(''),[storageError,setStorageError]=useState(false),[confirmMark,setConfirmMark]=useState(false),[printAnswers,setPrintAnswers]=useState(false);
 const topics=useMemo(()=>practicePaperTopics(level,level<5?'standard':track),[level,track]);
 const path:Track=level<5?'standard':track,formats=schoolFormats(level,path),chosen=formats.find(f=>f.id===format)??formats[0],wholePaper=school&&!!chosen;
 const selectedTopic=topics.find(t=>t.id===topic),maxCount=selectedTopic?.maxCount??6;
 useEffect(()=>{if(!topics.some(t=>t.id===topic)){setTopic('mixed');setError('This topic does not yet have enough questions for a full set. You can choose mixed practice.');}},[topics,topic]);
 useEffect(()=>{if(count>maxCount)setCount(maxCount);},[count,maxCount]);
 const questionHeading=useRef<HTMLHeadingElement>(null),questionJump=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{if(saved)setStorageError(!writePaperAttempt(browserStorage(),scope,saved));},[saved,scope]);
 useEffect(()=>{if(!setup)questionHeading.current?.focus();},[saved?.position,setup,saved?.marked]);
 const paperFacts=(p:PracticePaper)=>({level:p.request.level,track:p.request.track,paper_type:p.request.topic,questions:p.items.length});
 function open(next:PracticePaper){trackEvent('paper_start',paperFacts(next));setPaper(next);setSaved(createPaperAttempt(next));setSetup(false);setConfirmMark(false);setPrintAnswers(false);setRestoreNotice(false);setError('');window.scrollTo({top:0});}
 function generate(e:FormEvent){e.preventDefault();try{const kv=browserStorage(),next=generateFreshPracticePaper({level,track:path,...(wholePaper?{count:0,topic:chosen.id}:{count,topic})},Array.from(crypto.getRandomValues(new Uint32Array(16))),readPaperHistory(kv,scope));rememberPaper(kv,scope,next);open(next);}catch{setError('This topic needs a smaller set. Choose six questions or mix all topics, then try again.');}}
 function fromCode(e:FormEvent){e.preventDefault();const request=parsePracticePaperCode(code.trim());if(!request){setError('Check the paper code and try again.');return;}try{open(generatePracticePaper(request));}catch{setError('This paper code cannot be opened in this version. Make a fresh paper instead.');}}
 function answer(value:string){setSaved(s=>s?updatePaperAnswer(s,value):s);setConfirmMark(false);}
 function move(position:number){setSaved(s=>s?movePaperQuestion(s,position):s);setConfirmMark(false);if(questionJump.current)questionJump.current.open=false;}
 /** Opens the demonstration of a missed question, then offers the next one. */
 function watch(position:number){move(position);setWatching(position);}
 function mark(){if(paper&&saved&&!saved.marked){const m=paperMarks(paper,saved.answers);trackEvent('paper_complete',{...paperFacts(paper),answered:m.answered,marks:m.earned,total_marks:m.total,score_percent:Math.round(100*m.earned/m.total)});notePaper(scope,allStars(progress),`p${paper.request.level}${paper.request.level>=5&&paper.request.track==='foundation'?'f':'s'}.${paper.request.topic}`,m.earned/m.total);}setSaved(s=>s?markPaperAttempt(s):s);setConfirmMark(false);window.scrollTo({top:0});}
 if(setup||!paper||!saved){const names=topics.filter(t=>t.id!=='mixed'),variety=selectedTopic?.repeatedStructurePractice?`This topic has ${selectedTopic.structureCount===1?'one kind of question':`${selectedTopic.structureCount} kinds of question`}, with new numbers each time.`:topic!=='mixed'&&selectedTopic&&selectedTopic.structureCount<=count?'Some kinds of question will come up more than once.':topic==='mixed'?'A mix of topics, with few repeats from your recent papers.':'Different kinds of question on this topic.';
  return <main className="learn-page paper-setup" data-level={level}><PractiseTabs now="papers"/><header className="learn-top"><div><h1>Make a paper</h1><p>Fresh questions to do here or print. Stuck? Every question has a moving picture that shows how it works.</p></div></header>
  {restoreNotice&&<p className="paper-error" role="status">We have new questions, so your last paper has gone. Make a fresh one here.</p>}
  {paper&&saved&&<section className="learn-flag"><h2>{saved.marked?'Your last paper is marked':`You are on question ${saved.position+1} of ${paper.items.length}`}</h2><button type="button" className="btn-main" onClick={()=>setSetup(false)}>{saved.marked?'See my answers':'Carry on'}</button></section>}
  <form className="paper-form" onSubmit={generate}>
   <fieldset><legend>Level</legend><div className="level-row"><LevelPicker level={level} track={track} onSelect={(n,t)=>{setLevel(n);setTrack(n<5?'standard':t);setTopic('mixed');}}/></div></fieldset>
   {formats.length>0&&<fieldset><legend>What kind?</legend><div className="paper-kinds"><button type="button" aria-pressed={school} onClick={()=>setSchool(true)}><strong>Like a school paper</strong><span>Sections, marks and a time, as schools set them.</span></button><button type="button" aria-pressed={!school} onClick={()=>setSchool(false)}><strong>A short set</strong><span>Pick a topic and how many questions.</span></button></div></fieldset>}
   {wholePaper?<fieldset><legend>Which paper?</legend><div className="paper-formats">{formats.map(f=><label key={f.id} className={f.id===chosen.id?'selected':''}><input className="sr-only" type="radio" name="paper-format" checked={f.id===chosen.id} onChange={()=>setFormat(f.id)}/><strong>{f.title}</strong><span>{questionCount(f)} questions · {totalMarks(f)} marks</span><span>{f.minutes} minutes{f.calculator===undefined?'':f.calculator?' · calculator allowed':' · no calculator'}</span></label>)}</div></fieldset>:<>
   <fieldset><legend>Topic</legend><div className="topic-choices"><button type="button" aria-pressed={topic==='mixed'} onClick={()=>setTopic('mixed')}>A mix of everything</button>{names.map(t=><button type="button" key={t.id} aria-pressed={topic===t.id} onClick={()=>setTopic(t.id)}>{t.title}</button>)}</div></fieldset>
   <fieldset><legend>How many questions?</legend><div className="count-choices">{([6,12,18] as const).map(n=><label key={n} className={count===n?'selected':''}><input className="sr-only" type="radio" name="paper-size" checked={count===n} disabled={n>maxCount} onChange={()=>setCount(n)}/><span className="count-tiles" aria-hidden="true">{Array.from({length:n},(_,k)=><i key={k}/>)}</span><strong>{n}</strong><span>{n>maxCount?'Choose the mix for a longer paper':n===6?'About 10 minutes':n===12?'About 20 minutes':'About 30 minutes'}</span></label>)}</div></fieldset>
   </>}
   <div className="paper-go"><button className="btn-main" type="submit">Make my paper</button><p role="status">{wholePaper?'Topics come up as often as they do in school papers. You can stop and carry on later.':variety}</p></div>
  </form>
  {error&&<p className="paper-error" role="alert">{error}</p>}
  <details className="paper-code-entry"><summary>I have a paper code</summary><form onSubmit={fromCode}><label htmlFor="paper-code">Paper code</label><div><input id="paper-code" value={code} onChange={e=>setCode(e.target.value)} spellCheck={false} autoComplete="off" placeholder="Paste the code here" maxLength={200}/><button className="btn-line" type="submit">Open paper</button></div></form><p>The same code always opens the same questions. It does not share anyone’s answers.</p></details>
  <ReadingLinks level={level} track={path}/>
  <p className="app-note">Original practice for Singapore primary maths. These are not official MOE or PSLE papers.</p>
 </main>;}
 const current=paper.items[saved.position],q=current.question,marks=paperMarks(paper,saved.answers),answered=marks.answered;
 const missed=saved.marked?paper.items.flatMap((_,i)=>marks.right[i]?[]:[i]):[],nextMissed=missed.find(i=>i>saved.position)??-1;
 const correct=saved.marked?marks.correct:0,section=paper.sections?.find(x=>saved.position>=x.start&&saved.position<x.start+x.count),plan=paper.sections&&schoolFormats(paper.request.level,paper.request.track).find(f=>f.id===paper.request.topic);
 return <main className="papers-page paper-open" data-level={paper.request.level}><div className="paper-screen"><header className="paper-open-heading"><button className="papers-back" onClick={()=>setSetup(true)}>Back to papers</button><span>Primary {paper.request.level}{paper.request.track==='foundation'?' · Foundation':''} · {paper.items.length} questions</span><button className="paper-print" onClick={()=>window.print()}>Print</button></header>
  {saved.marked?<section className="paper-results" aria-label="Paper results"><div><h1>{paper.sections?`${marks.earned} out of ${marks.total} marks`:`${correct} out of ${paper.items.length}`}</h1><p>{paper.sections?`${correct} of ${paper.items.length} questions correct. `:''}{missed.length?`Watch how to do the ${missed.length===1?'one':`${missed.length}`} you missed.`:'You can watch how any of them works.'}</p>{missed.length>0&&<button type="button" className="paper-watch" onClick={()=>watch(missed[0])}><i aria-hidden="true"><Icon name="play" size={20} filled/></i>{missed.length===1?`Watch question ${missed[0]+1}`:`Watch all ${missed.length}, one by one`}</button>}</div></section>:<div className="paper-attempt-title"><h1>{plan?plan.title:'My paper'}</h1><p>{plan?`${marks.total} marks · ${plan.minutes} minutes in school${plan.calculator===undefined?'':plan.calculator?' · calculator allowed':' · no calculator'}. There is no clock here.`:'Take your time. You check everything at the end.'}</p></div>}
  {saved.marked&&<LessonsToRevisit paper={paper} right={marks.right}/>}
  <details className="paper-jump" ref={questionJump}><summary>Question {saved.position+1} of {paper.items.length}<span>All questions</span></summary><nav className="paper-question-nav" aria-label="Paper questions">{paper.items.map((_,i)=>{const right=saved.marked&&marks.right[i],status=marks.statuses[i];return <button key={i} onClick={()=>move(i)} aria-current={i===saved.position?'step':undefined} aria-label={`Question ${i+1}, ${saved.marked?right?'correct':'to revisit':status==='complete'?'answered':status==='partial'?'not finished':'not answered'}`} className={`${i===saved.position?'current ':''}${saved.marked?right?'right':'revisit':status==='complete'?'answered':''}`}><span>{i+1}</span>{saved.marked&&<small aria-hidden="true">{right?'✓':'▶'}</small>}</button>;})}</nav></details>
  <section className="paper-question" key={q.key}><div className="paper-question-label"><span>Question {saved.position+1} of {paper.items.length}</span>{current.marks&&<span className="paper-marks">{current.marks} mark{current.marks===1?'':'s'}</span>}</div>{section&&<p className="paper-section"><strong>{section.title}</strong> {section.note}</p>}<QuestionContext question={q} id="paper-question-context"/><h2 tabIndex={-1} ref={questionHeading} aria-describedby={q.context?.length?'paper-question-context':undefined}>{q.prompt}</h2>{q.display&&<div className="math-display">{q.display}</div>}{!q.angleConstruction&&q.picture&&showQuestionPicture(q)&&<PaperMaterials model={q.picture}/>}
   {saved.marked&&q.grouping&&<GroupingBuilder spec={q.grouping} value={saved.answers[saved.position]} onChange={()=>{}} disabled/>}
   {saved.marked?<PaperMarkedAnswer question={q} value={saved.answers[saved.position]} correct={marks.right[saved.position]}/>:<PaperAnswer question={q} value={saved.answers[saved.position]} onChange={answer} level={paper.request.level}/>}
   {saved.marked?<><DemoCard key={`demo-${q.key}-${watching===saved.position}`} question={q} missed={!marks.right[saved.position]} where="paper" start={watching===saved.position} onClosed={()=>setWatching(-1)} after={nextMissed>=0&&!marks.right[saved.position]?{label:`Watch question ${nextMissed+1} next`,act:()=>watch(nextMissed)}:undefined}/><details className="paper-steps"><summary>Read the steps</summary><ol>{solutionFrames(q).map((f,i)=><li key={i}>{f.text}{f.equation&&<b>{f.equation}</b>}</li>)}</ol></details></>:<DemoLike key={`like-${q.key}`} question={q} where="paper"/>}
  </section>
  <PaperActions position={saved.position} count={paper.items.length} marked={saved.marked} answered={answered} confirming={confirmMark} onMove={move} onFinish={()=>answered===paper.items.length?mark():setConfirmMark(true)} onConfirm={mark} onCancel={()=>setConfirmMark(false)} onCreate={()=>setSetup(true)}/>

  {!saved.marked&&<div className="paper-working"><Scratchpad storageKey={`paper:${scope}:${paper.code}:${saved.position}`}/></div>}
  <footer className="paper-session-footer"><p role="status">{storageError?'This browser could not save your paper. Keep this tab open to continue.':'Your answers are saved on this device.'}</p><details><summary>Paper code &amp; printing</summary><label>Same questions, any time<input value={paper.code} readOnly onFocus={e=>e.currentTarget.select()} aria-label="This paper’s code"/></label>{saved.marked&&<label className="paper-print-option"><input type="checkbox" checked={printAnswers} onChange={e=>setPrintAnswers(e.target.checked)}/>Include answers and worked steps when printing</label>}<button onClick={()=>window.print()}>Print {printAnswers?'with solutions':'questions only'}</button><p>Diagram sizes may be illustrative. Practice papers are saved on this device and do not yet sync to school accounts.</p></details></footer>
 </div><PrintPaper paper={paper} answers={printAnswers&&saved.marked}/></main>;
}

/** The lessons behind the questions that went wrong, the most missed first. */
export function lessonsToRevisit(paper:PracticePaper,right:boolean[],limit=3){
 const found=new Map<string,{id:string;title:string;numbers:number[]}>();
 paper.items.forEach((item,i)=>{if(right[i])return;const skill=item.activity.skillIds[0],all=lessonsForActivity(item.activity.id),lesson=all.find(l=>l.level===paper.request.level&&l.skillIds.includes(skill))??all.find(l=>l.skillIds.includes(skill));if(!lesson)return;
  const entry=found.get(lesson.id)??{id:lesson.id,title:lesson.title,numbers:[]};entry.numbers.push(item.number);found.set(lesson.id,entry);});
 return [...found.values()].sort((a,b)=>b.numbers.length-a.numbers.length).slice(0,limit);
}
function LessonsToRevisit({paper,right}:{paper:PracticePaper;right:boolean[]}){
 const lessons=lessonsToRevisit(paper,right);if(!lessons.length)return null;
 return <section className="paper-lessons" aria-labelledby="revisit"><h2 id="revisit">Learn these next</h2><p>These lessons teach the questions you missed.</p><ul>{lessons.map(l=><li key={l.id}><a href={`#/teach/${l.id}`}>{l.title}<span>Question{l.numbers.length>1?'s':''} {l.numbers.slice(0,4).join(', ')}{l.numbers.length>4?' …':''}</span></a></li>)}</ul></section>;
}

/** The marked review retains the same visible options as the question controls. */
export function PaperMarkedAnswer({question:q,value,correct}:{question:Question;value:string;correct:boolean}){
 return <>{q.gridDrawing&&<GridDrawing spec={q.gridDrawing} value={value} onChange={()=>{}} disabled/>}{q.angleConstruction&&<Batch8AngleConstruction spec={q.angleConstruction} value={value} onChange={()=>{}} disabled/>}<StructuredResponseGivens spec={q.structuredResponse} choices={q.choices}/><div className={`paper-answer-result ${correct?'right':'revisit'}`}><span>Your answer: <strong>{value.trim()?shownAnswer(q,value):'Not answered'}</strong> {value.trim()?q.unit:''}</span><span>{q.numberSentence||q.grouping||q.structuredResponse?'One correct answer: ':'Correct answer: '}<strong>{shownAnswer(q,q.answer)}</strong> {q.unit}</span></div></>;
}

export function PaperAnswer({question:q,value,onChange,level}:{question:Question;value:string;onChange:(value:string)=>void;level:number}){
 if(q.gridDrawing)return <GridDrawing spec={q.gridDrawing} value={value} onChange={onChange}/>;
 if(q.angleConstruction)return <Batch8AngleConstruction spec={q.angleConstruction} value={value} onChange={onChange}/>;
 if(q.structuredResponse)return <Batch6MiddleAnswer spec={q.structuredResponse} value={value} onChange={onChange}/>;
 if(q.grouping)return <GroupingBuilder spec={q.grouping} value={value} onChange={onChange}/>;
 if(q.numberSentence)return <NumberSentence spec={q.numberSentence} value={value} onChange={onChange}/>;
 if(q.choices)return <fieldset className="paper-choices"><legend>Choose one answer</legend>{q.choices.map(option=><button type="button" key={option} aria-pressed={value===option} className={value===option?'selected':''} onClick={()=>onChange(option)}>{option}</button>)}</fieldset>;
 if(q.order){const picks=value?value.split(','):[];return <div className="paper-order"><p>Tap each number in order. Tap a filled place to undo it.</p><div className="paper-order-slots">{q.order.map((_,i)=><button key={i} disabled={!picks[i]} aria-label={picks[i]?`Remove ${picks[i]}`:`Empty place ${i+1}`} onClick={()=>onChange(picks.filter((_,j)=>j!==i).join(','))}>{picks[i]??'?'}</button>)}</div><div className="paper-order-options">{q.order.filter(n=>!picks.includes(n)).map(n=><button key={n} onClick={()=>onChange([...picks,n].join(','))}>{n}</button>)}</div></div>;}
 if(q.fractionBuilder){const shaded=value?Number(value.split('/')[0]):0;return <div className="paper-fraction"><p>Tap the number of equal parts to shade.</p><div className="paper-fraction-parts" style={{display:'grid',gridTemplateColumns:`repeat(${fractionColumns(q.fractionBuilder)},minmax(0,1fr))`}} role="group" aria-label="Choose shaded parts">{Array.from({length:q.fractionBuilder},(_,i)=><button key={i} aria-label={`Shade ${i+1} of ${q.fractionBuilder} parts`} aria-pressed={i<shaded} className={i<shaded?'selected':''} onClick={()=>onChange(`${shaded===i+1?0:i+1}/${q.fractionBuilder}`)}>{i<shaded?'✓':i+1}</button>)}</div></div>;}
 return <div className="paper-number-answer"><label htmlFor="paper-answer">My answer</label><div><input id="paper-answer" value={value} onChange={e=>onChange(e.target.value)} maxLength={answerLimit(q)} inputMode={answerInputMode(q)} autoComplete="off" placeholder={typingExample(q)?`For example, ${typingExample(q)}`:'Type here'}/>{q.unit&&<span>{q.unit}</span>}</div>{level<=2&&numberEntry(q)&&<div className="paper-keypad" aria-label="Number keypad">{['1','2','3','4','5','6','7','8','9',q.answer.includes('/')?'/':'.','0','⌫'].map(key=><button key={key} aria-label={key==='⌫'?'Delete digit':key} onClick={()=>onChange(key==='⌫'?value.slice(0,-1):(value+key).slice(0,40))}>{key}</button>)}</div>}</div>;
}

function PrintPaper({paper,answers}:{paper:PracticePaper;answers:boolean}){return <article className="paper-print-sheet"><header><p>SINGAPORE PRIMARY MATHS</p><h1>Primary {paper.request.level}{paper.request.track==='foundation'?' Foundation':''} · Practice paper</h1><p>Name: _________________________ &nbsp; Date: ______________</p><small>Original practice · {paper.code} · Diagrams may not be to scale</small></header>{paper.items.map(({question:q,number,marks})=><section className="paper-print-question" key={number}>{paper.sections?.filter(x=>x.start===number-1).map(x=><h2 className="paper-print-section" key={x.title}>{x.title}<small>{x.note}</small></h2>)}<QuestionContext question={q}/><h2>{number}. {q.prompt}{marks?` [${marks}]`:''}</h2>{q.display&&<p className="math-display">{q.display}</p>}{q.gridDrawing?<GridDrawing spec={q.gridDrawing} value="" onChange={()=>{}} print/>:q.grouping?<GroupingObjects spec={q.grouping}/>:q.picture&&showQuestionPicture(q)&&<PaperMaterials model={q.picture}/>}{q.choices&&<p>{q.choices.map((v,i)=>`(${i+1}) ${v}`).join('     ')}</p>}{q.order&&<p>{q.order.join('     ')}</p>}{q.structuredResponse&&<PrintedStructuredResponse spec={q.structuredResponse}/>}{q.numberSentence&&<p>{!q.numberSentence.freeEntry&&<>Number cards: {q.numberSentence.numbers.join(' · ')}<br/></>}□ {q.numberSentence.chooseOperation?'□':operationSymbol(q.numberSentence.operation)} □ = □</p>}{q.fractionBuilder&&<Picture model={{type:'fraction',parts:q.fractionBuilder,filled:0}}/>}<div className="paper-print-working"/><p>{q.gridDrawing?"Complete your drawing on the grid.":q.angleConstruction?"Draw and label the second ray on the diagram.":<>Answer: __________________ {q.unit}</>}</p></section>)}{answers&&<section className="paper-print-solutions"><h1>Answers &amp; worked steps</h1>{paper.items.map(({question:q,number})=><section key={number}><h2>{number}. {shownAnswer(q,q.answer)} {q.unit}</h2><ol>{solutionFrames(q).map((frame,i)=><li key={i}>{frame.text}{frame.equation&&<p>{frame.equation}</p>}{frame.model&&<PaperMaterials model={frame.model}/>}</li>)}</ol></section>)}</section>}</article>;}

/** One finish/check action at a time. Complete papers mark immediately; only unfinished work asks. */
export function PaperActions({position,count,marked,answered,confirming,onMove,onFinish,onConfirm,onCancel,onCreate}:{position:number;count:number;marked:boolean;answered:number;confirming:boolean;onMove:(position:number)=>void;onFinish:()=>void;onConfirm:()=>void;onCancel:()=>void;onCreate:()=>void}){
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(confirming)heading.current?.focus();},[confirming]);
 if(confirming)return <section className="paper-mark-confirm" role="region" aria-label="Finish paper"><h2 ref={heading} tabIndex={-1}>{count-answered} question{count-answered===1?' is':'s are'} not finished.</h2><p>You can go back to them, or finish and learn from the steps.</p><button className="papers-primary" onClick={onConfirm}>Check my answers</button><button onClick={onCancel}>Keep working</button></section>;
 return <><div className="paper-next"><button disabled={!position} onClick={()=>onMove(position-1)}>Back</button>{position<count-1?<button className="papers-primary" onClick={()=>onMove(position+1)}>Next question</button>:marked?<button className="papers-primary" onClick={onCreate}>Make another paper</button>:<button className="papers-primary" onClick={onFinish}>Check my answers</button>}</div>{!marked&&<div className="paper-submit"><span>{answered} of {count} answered</span>{position<count-1&&<button onClick={onFinish}>Finish early</button>}</div>}</>;
}

/** Printed tasks retain visible choices and blank response slots. */
export function PrintedStructuredResponse({spec}:{spec:NonNullable<Question['structuredResponse']>}){
 if(spec.kind==='number-fields')return <div>{spec.fields.map((field,i)=><p key={i}>{field.label}: __________</p>)}</div>;
 if(spec.kind==='fraction-pair'||spec.kind==='named-pair')return <p>Choices: {spec.options.join('   ')}<br/>First: __________ &nbsp; Second: __________</p>;
 if(spec.kind==='number-pair')return <p>{spec.firstLabel}: __________ &nbsp; {spec.secondLabel}: __________</p>;
 if(spec.kind==='factor-pairs')return <div>{Array.from({length:spec.rows},(_,i)=><p key={i}>{i+1}. __________ groups of __________ students</p>)}</div>;
 return <p>From: __________ &nbsp; To: __________</p>;
}
