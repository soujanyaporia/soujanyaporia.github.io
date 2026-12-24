import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p2-total-known-differences',
 level:2,
 title:'Find the shortest from a total',
 objective:'Use a total and known differences between three measurements to find the shortest one.',
 skillIds:['P2.S.AS.01','P2.S.MD.02'],
 canonicalPatternId:'p2-total-known-differences',
};

type Variant='chain-up'|'chain-down'|'chain-mixed'|'from-shortest';

/** Original practice: three measurements, one total, known differences. The shortest is asked for. */
export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p2-total-known-differences:${seed}:${index}`));
 const ribbons=r.chance(.5);
 const names=ribbons
  ?r.shuffle(['Ribbon A','Ribbon B','Ribbon C']).slice(0,3)
  :r.shuffle(['Nila','Omar','Hana','Ravi','Mei','Zoya','Finn','Ari']).slice(0,3);
 const [S,M,T]=names;
 const more=ribbons?'longer':'taller';
 const variant=r.pick<Variant>(['chain-up','chain-down','chain-mixed','from-shortest']);
 const d1=5*r.int(1,6);
 let d2=5*r.int(1,6);
 if(variant==='from-shortest'&&d2===d1)d2=d1===30?25:d1+5;
 // Extra length of the middle and top names compared with the shortest, S.
 const eM=d1,eT=variant==='from-shortest'?d2:d1+d2;
 const a=ribbons?r.int(30,90):r.int(95,130);
 const total=3*a+eM+eT;
 const sentences=variant==='chain-up'
  ?[`${M} is ${d1} cm ${more} than ${S}.`,`${T} is ${d2} cm ${more} than ${M}.`]
  :variant==='chain-down'
  ?[`${S} is ${d1} cm shorter than ${M}.`,`${M} is ${d2} cm shorter than ${T}.`]
  :variant==='chain-mixed'
  ?[`${M} is ${d1} cm ${more} than ${S}.`,`${M} is ${d2} cm shorter than ${T}.`]
  :[`${M} is ${d1} cm ${more} than ${S}.`,`${T} is ${d2} cm ${more} than ${S}.`];
 const list=`${names[0]}, ${names[1]} and ${names[2]}`;
 const first=ribbons
  ?`Three ribbons, ${list}, are laid end to end. Together they are ${total} cm long.`
  :`${list} stand in a line. Their heights add up to ${total} cm.`;
 const rem=total-eM-eT;
 const steps:[string,string][]=[
  ['Write each measurement as the shortest one plus its extra length.',`${M} = ${S} + ${eM} cm; ${T} = ${S} + ${eT} cm`],
  ['Take all the extra lengths away from the total.',`${total} − ${eM} − ${eT} = ${rem} cm`],
  ['Three equal shortest lengths are left. Share equally.',`${rem} ÷ 3 = ${a} cm`],
 ];
 return {
  key:`rag-p2-total-known-differences:${seed}:${index}`,
  prompt:`How ${ribbons?'long':'tall'} is ${S}?`,
  context:[first,...sentences],
  answer:String(a),
  unit:'cm',
  hint:'Compare everyone with the shortest one. Take away all the extra length before sharing equally.',
  explanation:steps.map(([text,eq])=>`${text} ${eq}.`).join(' '),
  workedSteps:steps.map(([text,equation])=>({text,equation})),
 };
}
