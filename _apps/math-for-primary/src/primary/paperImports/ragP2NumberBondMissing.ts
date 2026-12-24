import {Rng,hashString} from '../../engine/random';
import type {Question,Picture} from '../generate';

/** Original P2 practice: complete a three-digit part-whole number bond. */
export const RAG_PATTERN={
 id:'p2-number-bond-missing-entry',
 level:2,
 title:'Complete a three-digit number bond',
 objective:'Read which entry of a part-whole number bond is empty, then add the two parts for a missing whole or subtract the known part from the whole for a missing part.',
 skillIds:['P2.S.AS.01'],
 canonicalPatternId:'p2-number-bond-missing-entry',
};

const VARIANTS=['whole','first','second'] as const;

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p2-number-bond-missing:${seed}:${index}`));
 const slot=((Math.abs(Math.trunc(seed))+Math.max(0,Math.trunc(index)))%3);
 const variant=VARIANTS[slot];
 let a=r.chance(.4)?r.int(11,99):r.int(100,899);
 let b=r.int(11,999-a);
 if(b===a)b=b>11?b-1:b+1;
 if(r.chance(.5))[a,b]=[b,a];
 const whole=a+b;
 const partLabels=[String(a),String(b)];
 let totalLabel=String(whole);
 let answer=whole;
 if(variant==='whole'){totalLabel='?';}
 else if(variant==='first'){partLabels[0]='?';answer=a;}
 else{partLabels[1]='?';answer=b;}
 const picture:Picture={
  type:'paper',layout:'bars',heading:'Number bond',caption:'The two parts join to make the whole.',
  rows:[{label:'Parts',parts:[{size:1,label:partLabels[0],tone:'blue'},{size:1,label:partLabels[1],tone:'green'}]}],
  totalLabel,
 };
 const known=variant==='first'?b:a;
 const steps:[string,string][]=variant==='whole'
  ?[['The whole is made by joining the two parts. Add them.',`${a} + ${b} = ${whole}`],['Check by taking one part away from the whole.',`${whole} − ${a} = ${b}`]]
  :[['The two parts make the whole. Take the known part away from the whole.',`${whole} − ${known} = ${answer}`],['Check by joining the two parts.',`${a} + ${b} = ${whole}`]];
 const hint=variant==='whole'?'The empty entry is the whole. Add the two parts.':'The empty entry is a part. Subtract the known part from the whole.';
 return {
  key:`rag-p2-number-bond-missing:${seed}:${index}`,
  prompt:'Complete the number bond. What number belongs in the empty place?',
  context:['Each bond has two parts and one whole. The whole is the two parts joined together.'],
  answer:String(answer),
  picture,hint,
  workedSteps:steps.map(([text,equation])=>({text,equation})),
  explanation:steps.map(([text,equation])=>`${text} ${equation}`).join(' '),
 };
}
