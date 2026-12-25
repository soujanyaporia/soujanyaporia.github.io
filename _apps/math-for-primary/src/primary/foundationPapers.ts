import {PAPER_PATTERNS,type PaperPattern} from './paperCatalog';
import {ownPatterns} from './foundationOwn';
import {directEnough} from './foundationDirect';

/**
 * Foundation pupils meet the same ideas as Standard pupils, often a year or two later. Each Foundation skill is paired
 * here with the Standard skills that teach the same thing, so that its question types can be shared.
 * A question type is used only when every skill in it has a partner: nothing outside the Foundation syllabus gets in.
 */
const P5=`WN.01=P5.S.WN.01 WN.02=P4.S.WN.01,P4.S.WN.05,P3.S.WN.03 WN.03=P4.S.WN.02 AS.01=P3.S.AS.01 AS.02=P3.S.AS.02 MD.01=P3.S.MD.03,P3.S.MD.04 MD.02=P5.S.WN.02 MD.03=P5.S.WN.03 MD.04=P3.S.MD.01
FACT.01=P4.S.FACT.01,P4.S.FACT.02 FACT.02=P4.S.FACT.03 FRAC.01=P4.S.FRAC.03 FRAC.02=P3.S.FRAC.01,P3.S.FRAC.02 FRAC.03=P3.S.FRAC.03 FRAC.04=P4.S.FRAC.01,P4.S.FRAC.02 FRAC.05=P3.S.FRAC.05,P4.S.FRAC.04 FRAC.06=P5.S.FRAC.04 FRAC.07=P5.S.FRAC.05 FRAC.08=P5.S.FRAC.06 FRAC.09=P3.S.FRAC.04
DEC.01=P4.S.DEC.01 DEC.02=P4.S.DEC.02 DEC.03=P4.S.DEC.03 DEC.04=P4.S.DEC.04 DEC.05=P4.S.DEC.05 DEC.06=P5.S.DEC.01 DEC.07=P5.S.DEC.02 DEC.08=P4.S.DEC.08 RATE.01=P5.S.RATE.01 RATE.02=P5.S.RATE.02 TIME.01=P2.S.TIME.02 TIME.02=P3.S.TIME.02 TIME.03=P3.S.TIME.03
AREA.01=P3.S.AREA.02,P3.S.AREA.03 AREA.02=P4.S.AREA.01 AREA.03=P4.S.AREA.02 VOL.01=P5.S.VOL.01 VOL.02=P5.S.VOL.02 LINES.01=P3.S.LINES.01,P3.S.LINES.02 ANGLE.01=P4.S.ANGLE.01,P4.S.ANGLE.02 ANGLE.02=P4.S.ANGLE.03 ANGLE.03=P5.S.ANGLE.01,P5.S.ANGLE.02,P5.S.ANGLE.03 ANGLE.04=P5.S.ANGLE.04
SHAPE.01=P4.S.SHAPE.01 SHAPE.02=P4.S.SHAPE.02 GRAPH.01=P4.S.GRAPH.01 GRAPH.02=P3.S.GRAPH.01 GRAPH.03=P4.S.GRAPH.02 GRAPH.04=P4.S.GRAPH.04`;
const P6=`FRAC.01=P5.S.FRAC.01 FRAC.02=P5.S.FRAC.02 FRAC.03=P5.S.FRAC.03 FRAC.04=P6.S.FRAC.01 FRAC.05=P6.S.FRAC.02 DEC.01=P4.S.DEC.06 DEC.02=P4.S.DEC.07 PCT.01=P5.S.PCT.01 PCT.02=P5.S.PCT.03 PCT.03=P5.S.PCT.04 AREA.01=P5.S.AREA.01 AREA.02=P5.S.AREA.02 AREA.03=P5.S.AREA.03
VOL.01=P5.S.VOL.03 VOL.02=P5.S.VOL.04 VOL.03=P5.S.VOL.05 SHAPE.01=P4.S.SHAPE.01 SHAPE.02=P5.S.SHAPE.01 SHAPE.03=P5.S.SHAPE.03 GRAPH.01=P4.S.GRAPH.03 AVG.01=P6.S.AVG.01,P6.S.AVG.02`;
const partners=(level:number,text:string)=>new Map(text.split(/\s+/).flatMap(row=>{const [skill,from]=row.split('=');return from.split(',').map(s=>[s,`P${level}.F.${skill}`] as const);}));
const FIVE=partners(5,P5),SIX=partners(6,P6);
/** Question types that join three or more skills, or need a long read, are left to Standard papers. */
const MOST_SKILLS=2;
/** Enough variety for each skill, without one skill filling every paper. */
const PER_SKILL=24;
function choose(level:5|6):PaperPattern[]{
 const own=level===5?FIVE:SIX,all=level===5?FIVE:new Map([...FIVE,...SIX]),count=new Map<string,number>(),out:PaperPattern[]=ownPatterns(level);
 // Older pupils first get the question types written closest to their own age.
 for(const p of PAPER_PATTERNS.filter(p=>p.level<=level).sort((a,b)=>b.level-a.level)){
  const ids=[...new Set(p.skillIds)];if(!directEnough(p.parameter,level)||ids.length>MOST_SKILLS||!ids.some(s=>own.has(s))||!ids.every(s=>all.has(s)))continue;
  const skillIds=[...new Set(ids.map(s=>all.get(s)!))].sort((a,b)=>Number(b.startsWith(`P${level}`))-Number(a.startsWith(`P${level}`))),main=skillIds[0],n=count.get(main)??0;
  if(n>=PER_SKILL)continue;count.set(main,n+1);out.push({...p,level,skillIds});
 }
 return out;
}
const lists=new Map<number,PaperPattern[]>();
export function foundationPatterns(level:number):PaperPattern[]{if(level!==5&&level!==6)return [];const known=lists.get(level);if(known)return known;const made=choose(level);lists.set(level,made);return made;}
