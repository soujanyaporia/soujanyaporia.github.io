import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p4-recover-counts-from-totals',
 level:4,
 title:'Recover counts from totals',
 objective:'Subtract the counts you can see from a total to find hidden counts in a table, then combine them.',
 skillIds:['P4.S.GRAPH.01','P4.S.GRAPH.04','P3.S.AS.01'],
 canonicalPatternId:'p4-recover-counts-from-totals-table',
};

type Cell=number|null;
type TableRow={label:string;values:Cell[]};
const table=(caption:string,rowHeader:string,columns:string[],rows:TableRow[]):Question['picture']=>({type:'nanyang-p4',layout:'table',caption,rowHeader,columns,rows}) as unknown as Question['picture'];
const sum=(values:number[])=>values.reduce((a,b)=>a+b,0);
const PAPER='Show your working on paper.';

const SNACK_SETS=[
 {caption:'Favourite snacks in a school club',items:['Popcorn','Fruit','Biscuits']},
 {caption:'Favourite sports of some pupils',items:['Football','Swimming','Badminton']},
 {caption:'Favourite hobbies of some pupils',items:['Reading','Drawing','Dancing']},
];

/** Variant 0: the hidden row is recovered from both column totals. */
function columnTotals(r:Rng,key:string):Question{
 const set=r.pick(SNACK_SETS),t=r.int(0,2);
 const girls=[r.int(20,70),r.int(20,70),r.int(15,60)],boys=[r.int(20,70),r.int(20,70),r.int(15,60)];
 const girlTotal=sum(girls),boyTotal=sum(boys);
 const [k0,k1]=[0,1,2].filter(i=>i!==t);
 const hiddenGirls=girls[t],hiddenBoys=boys[t],answer=hiddenGirls+hiddenBoys;
 const rows:TableRow[]=[...set.items.map((label,i)=>({label,values:i===t?[null,null]:[girls[i],boys[i]]})),{label:'Total',values:[girlTotal,boyTotal]}];
 return {
  key,
  prompt:`How many pupils chose ${set.items[t].toLowerCase()}? ${PAPER}`,
  context:['Each pupil chose only one of the three choices.'],
  picture:table(set.caption,'Choice',['Girls','Boys'],rows),
  answer:String(answer),unit:'pupils',
  hint:'Each column total counts all three rows. Take away the two rows you can see to find the hidden row.',
  explanation:`Girls: ${girlTotal} − ${girls[k0]} − ${girls[k1]} = ${hiddenGirls}. Boys: ${boyTotal} − ${boys[k0]} − ${boys[k1]} = ${hiddenBoys}. Altogether ${hiddenGirls} + ${hiddenBoys} = ${answer} pupils.`,
  workedSteps:[
   {text:'Find the hidden number of girls. Take the two visible girls’ numbers away from the girls’ total.',equation:`${girlTotal} − ${girls[k0]} − ${girls[k1]} = ${hiddenGirls}`},
   {text:'Find the hidden number of boys in the same way.',equation:`${boyTotal} − ${boys[k0]} − ${boys[k1]} = ${hiddenBoys}`},
   {text:'Add the girls and the boys.',equation:`${hiddenGirls} + ${hiddenBoys} = ${answer}`},
  ],
 };
}

const TRAVEL_THEMES=[
 {caption:'How pupils in three classes get to school',columns:['By bus','On foot'],phrases:['travel by bus','walk to school']},
 {caption:'Pets owned by pupils in three classes',columns:['Has a pet','No pet'],phrases:['have a pet','do not have a pet']},
];

/** Variant 1: read the target cell when shown; recover it from the row total when hidden. */
function rowTotals(r:Rng,key:string):Question{
 const theme=r.pick(TRAVEL_THEMES),tc=r.int(0,1),oc=1-tc;
 const names=r.shuffle(['Class 4A','Class 4B','Class 4C']);
 const hiddenColumn=r.shuffle([tc,oc,tc]);
 const data=names.map((label,i)=>{const cells=[r.int(8,30),r.int(8,30)];return {label,cells,total:cells[0]+cells[1],hidden:hiddenColumn[i]};});
 const rows:TableRow[]=data.map(d=>({label:d.label,values:[d.hidden===0?null:d.cells[0],d.hidden===1?null:d.cells[1],d.total]}));
 const targets=data.map(d=>d.cells[tc]),answer=sum(targets);
 const steps=data.map(d=>d.hidden===tc
  ?{text:`${d.label}: the ${theme.columns[tc]} number is hidden. Take the number you can see away from the row total.`,equation:`${d.total} − ${d.cells[oc]} = ${d.cells[tc]}`}
  :{text:`${d.label}: the ${theme.columns[tc]} number is shown in the table.`,equation:`${d.cells[tc]} pupils`});
 steps.push({text:'Add the three numbers.',equation:`${targets.join(' + ')} = ${answer}`});
 return {
  key,
  prompt:`How many pupils in the three classes ${theme.phrases[tc]} altogether? ${PAPER}`,
  context:['Every pupil is counted in exactly one of the first two columns.'],
  picture:table(theme.caption,'Class',[...theme.columns,'Total'],rows),
  answer:String(answer),unit:'pupils',
  hint:'In each row the two columns add up to the total. Read the number you need if it is shown. If it is hidden, take the other number away from the total.',
  explanation:`${data.map(d=>d.hidden===tc?`${d.label}: ${d.total} − ${d.cells[oc]} = ${d.cells[tc]}`:`${d.label}: ${d.cells[tc]}`).join('. ')}. Altogether ${targets.join(' + ')} = ${answer} pupils.`,
  workedSteps:steps,
 };
}

/** Variant 2: subtract the present count from the full count for each group, then add. */
function absentTotal(r:Rng,key:string):Question{
 const count=r.int(3,4),names=r.shuffle(['Class 4A','Class 4B','Class 4C','Class 4D']).slice(0,count);
 const data=names.map(label=>{const full=r.int(28,42),absent=r.int(1,9);return {label,full,present:full-absent,absent};});
 const absentCounts=data.map(d=>d.absent),answer=sum(absentCounts);
 const rows:TableRow[]=data.map(d=>({label:d.label,values:[d.full,d.present]}));
 const steps=data.map(d=>({text:`${d.label}: take the number present away from the number in the class.`,equation:`${d.full} − ${d.present} = ${d.absent}`}));
 steps.push({text:'Add the pupils who were absent from each class.',equation:`${absentCounts.join(' + ')} = ${answer}`});
 return {
  key,
  prompt:`How many pupils were absent from these classes altogether? ${PAPER}`,
  context:['A pupil in the class who is not present is absent.'],
  picture:table('Attendance on one morning','Class',['In the class','Present'],rows),
  answer:String(answer),unit:'pupils',
  hint:'For each class, the pupils who are not present are the pupils who are absent.',
  explanation:`${data.map(d=>`${d.label}: ${d.full} − ${d.present} = ${d.absent}`).join('. ')}. Altogether ${absentCounts.join(' + ')} = ${answer} pupils.`,
  workedSteps:steps,
 };
}

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p4-recover-counts-from-totals:${seed}:${index}`));
 const key=`rag-p4-recover-counts-from-totals:${seed}:${index}`;
 const variant=(((seed+index)%3)+3)%3;
 return variant===0?columnTotals(r,key):variant===1?rowTotals(r,key):absentTotal(r,key);
}
