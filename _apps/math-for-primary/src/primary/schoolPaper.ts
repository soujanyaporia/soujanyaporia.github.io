import {Rng,hashString} from '../engine/random';
import type {Activity} from './catalog';
import {correctAnswer,makeQuestion,numberValue,type Question} from './generate';
import {paperReasoningFamily} from './paperBlueprints';

/**
 * Whole papers laid out like the ones schools set. The sections, marks and times below were counted in
 * the downloaded 2024–2026 papers (see PAPERS.md), and so was each topic's share of the questions.
 * Topics that have since moved to another year are left out. The questions themselves are original.
 */
export interface PaperSection {title:string;note:string;start:number;count:number}
type Kind='mcq'|'short'|'long';
/** [kind, marks of each question in order]. */
type Row=[Kind,number[]];
const each=(n:number,marks:number)=>Array.from({length:n},()=>marks);
export interface SchoolFormat {id:string;level:number;title:string;minutes:number;rows:Row[];calculator?:boolean}
const FORMATS:SchoolFormat[]=[
 {id:'PAPER',level:1,title:'School paper',minutes:45,rows:[['mcq',each(8,1)],['short',each(12,1)],['short',each(5,2)]]},
 {id:'PAPER',level:2,title:'School paper',minutes:45,rows:[['mcq',each(10,1)],['short',each(10,2)],['long',[3,3]]]},
 {id:'PAPER',level:3,title:'School paper',minutes:105,rows:[['mcq',each(15,2)],['short',each(15,2)],['long',[3,3,3,3,4,4]]]},
 {id:'PAPER',level:4,title:'School paper',minutes:105,rows:[['mcq',each(15,2)],['short',each(20,2)],['long',[3,3,4,4,4,4,4,4]]]},
 ...[5,6].flatMap((level):SchoolFormat[]=>[
  {id:'PAPERONE',level,title:'Paper 1',minutes:70,rows:[['mcq',each(10,1)],['mcq',each(8,2)],['short',each(12,2)]],calculator:false},
  {id:'PAPERTWO',level,title:'Paper 2',minutes:80,rows:[['short',each(5,2)],['long',[3,3,3,4,4,4,4,5,5,5]]],calculator:true}]),
];
const half=(f:SchoolFormat):SchoolFormat=>({...f,id:f.id+'HALF',title:`Half ${f.title.toLowerCase()}`,minutes:Math.ceil(f.minutes/10)*5,rows:f.rows.map(([k,m])=>[k,m.filter((_,i)=>i%2===0)] as Row)});
const ALL=FORMATS.flatMap(f=>[f,half(f)]);
export const schoolFormats=(level:number,track:string):SchoolFormat[]=>track==='standard'?ALL.filter(f=>f.level===level):[];
export const schoolFormat=(level:number,track:string,id:string)=>schoolFormats(level,track).find(f=>f.id===id);
export const questionCount=(f:SchoolFormat)=>f.rows.reduce((s,r)=>s+r[1].length,0);
export const totalMarks=(f:SchoolFormat)=>f.rows.flatMap(r=>r[1]).reduce((a,b)=>a+b,0);

/** Percentage of questions on each group of skill codes, from the papers read question by question. */
export const SHARES:Record<number,[codes:string,share:number][]>={
 1:[['AS',32],['WN',21],['MD',15],['MONEY',8],['SHAPE SYM SOLID',8],['GRAPH',6],['TIME',5],['LENGTH MEASURE',5]],
 2:[['MEASURE LENGTH',20],['MD',18],['AS',13],['MONEY',12],['WN',9],['SHAPE SYM SOLID',9],['FRAC',8],['TIME',6],['GRAPH',5]],
 3:[['MD',19],['MONEY',14],['WN',14],['MEASURE LENGTH',13],['AS',11],['FRAC',8],['TIME',6],['GRAPH',6],['AREA',5],['ANGLE LINES SHAPE',4]],
 4:[['FRAC',19],['WN FACT',17],['MD AS MONEY',15],['DEC MEASURE TIME',14],['ANGLE',10],['SHAPE SYM SOLID LINES',9],['AREA',9],['GRAPH',7]],
 5:[['FRAC',20],['WN MD AS FACT MONEY',14],['AREA',11],['PCT',11],['DEC MEASURE',11],['ANGLE',9],['VOL',8],['RATE TIME',7],['SHAPE SYM LINES SOLID',6],['GRAPH',3]],
 6:[['SHAPE ANGLE LINES',15],['CIRCLE AREA',13],['RATIO',11],['FRAC',10],['PCT',10],['ALG',8],['WN MD AS FACT MONEY',7],['GRAPH',6],['VOL',6],['AVG',5],['RATE TIME MEASURE',4],['DEC',3],['SYM SOLID',2]],
};

const steps=(q:Question)=>(q.workedSteps?.length??1)+(q.structuredResponse?1:0);
/**
 * Four choices for a question that normally has a typed answer. The wrong ones come from its known
 * mistakes first, then from results along the way in its own working, then from nearby values.
 */
export function asChoice(q:Question,r:Rng):Question|null{
 if(q.choices)return q;
 const v=numberValue(q.answer);
 if(v===null||v<=0||q.structuredResponse||q.gridDrawing||q.angleConstruction||q.numberSentence||q.grouping||q.order||q.fractionBuilder||q.answerFormat||q.requireSimplified||q.requireImproper||q.requireMixed||!/^\d+(\.\d+)?$/.test(q.answer))return null;
 const places=(q.answer.split('.')[1]??'').length,wrong:string[]=[],add=(n:number)=>{const s=n.toFixed(places);if(wrong.length<3&&n>0&&Number(s)>0&&Number(s)<=v*12&&Number(s)>=v/12&&!wrong.includes(s)&&!correctAnswer(q,s))wrong.push(s);};
 for(const m of Object.keys(q.mistakes??{})){const n=numberValue(m);if(n!==null&&(m.split('.')[1]??'').length<=places)add(n);}
 for(const s of [...(q.workedSteps??[])].reverse()){const m=/=\s*\$?([\d,]+(?:\.\d+)?)(?!\S*\/)[^=]*$/.exec(s.equation??'');if(m&&(m[1].split('.')[1]??'').length<=places)add(Number(m[1].replace(/,/g,'')));}
 const unit=places===2?(v>=20?1:v>=5?.5:.1):places?10**-places:v>=1000?100:v>=100?10:v>=30?r.pick([2,10]):1;
 for(const k of r.shuffle([1,-1,2,-2]))add(v+k*unit);for(const k of [3,4,5])add(v+k*unit);
 if(wrong.length<3)return null;
 const {mistakes,...rest}=q;
 return {...rest,...(mistakes?{mistakes}:{}),choices:[q.answer,...wrong].sort((a,b)=>Number(a)-Number(b))};
}
const reading=(q:Question)=>[q.prompt,...(q.context??[])].join(' ').length;
const suits=(kind:Kind,marks:number,q:Question):boolean=>{const n=steps(q);if(marks===1&&reading(q)>190)return false;return kind==='long'?n>=4&&!q.choices:kind==='mcq'?marks===1?n<=3:n>=2&&n<=5:!q.choices&&(marks===1?n<=3:n>=2&&n<=5);};
const NOTES:Record<Kind,string>={mcq:'Choose the correct answer.',short:'Write your answer in the space given.',long:'Show your working for each question.'};

export interface SchoolItem {activity:Activity;question:Question;marks:number}
export function composeSchoolPaper(f:SchoolFormat,code:string,pool:Activity[]):{items:SchoolItem[];sections:PaperSection[]}{
 const r=new Rng(hashString(`${code}:school`)),shares=SHARES[f.level],group=(a:Activity)=>shares.findIndex(([codes])=>codes.split(' ').includes(a.skillIds[0]?.split('.')[2]??''));
 // One draw from every activity. Paper-style ones come first, as they are closest to what schools ask.
 const bank=r.shuffle(pool).map(activity=>({activity,question:makeQuestion(activity,hashString(`${code}:${activity.id}`),r.int(0,5)),group:group(activity)})).filter(x=>x.group>=0&&(f.calculator!==false||!/calculator|3\.14/.test(JSON.stringify([x.question.prompt,x.question.context])))).sort((a,b)=>Number(b.activity.kind==='paper')-Number(a.activity.kind==='paper'));
 const total=questionCount(f),sum=shares.reduce((s,x)=>s+x[1],0),used=shares.map(()=>0),families=new Set<string>(),taken=new Set<string>(),items:SchoolItem[]=[],sections:PaperSection[]=[];
 for(const [kind,marks] of f.rows){
  const picked:SchoolItem[]=[];
  for(const mark of marks){
   const order=shares.map((s,i)=>({i,need:s[1]/sum*total-used[i]+r.int(0,9)/20})).sort((a,b)=>b.need-a.need).map(x=>x.i);
   let found:SchoolItem|undefined;
   for(const relax of [0,1,2]){
    for(const g of order){
     for(const x of bank){
      if(x.group!==g||taken.has(x.activity.id))continue;
      if(!suits(kind,mark,x.question)&&!(relax&&(kind==='long'?steps(x.question)>=3:kind==='mcq'||!x.question.choices))&&relax<2)continue;
      const family=paperReasoningFamily(x.activity,x.question);if(families.has(family))continue;
      const question=kind==='mcq'?asChoice(x.question,r):x.question;if(!question)continue;
      found={activity:x.activity,question,marks:mark};families.add(family);taken.add(x.activity.id);used[g]++;break;
     }
     if(found)break;
    }
    if(found)break;
   }
   if(!found)throw new RangeError('Not enough question types for this paper.');
   picked.push(found);
  }
  // Papers climb from easy to hard within a section; the marks climb with them.
  const sorted=[...picked].sort((a,b)=>steps(a.question)-steps(b.question)).map((x,i)=>({...x,marks:marks[i]}));
  const last=sections.at(-1),name={mcq:'Multiple choice',short:'Short answers',long:'Longer problems'}[kind];
  if(last&&last.title.endsWith(name))last.count+=sorted.length;else sections.push({title:`Section ${'ABC'[sections.length]} · ${name}`,note:NOTES[kind],start:items.length,count:sorted.length});
  items.push(...sorted);
 }
 return {items,sections};
}
