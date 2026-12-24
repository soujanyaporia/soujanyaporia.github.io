import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

/** Original fixed-count average-change tasks. All givens are visible in the context text; every answer is a whole number. */
export const RAG_PATTERN={
 id:'rag-p6-average-fixed-count-changes',
 level:6,
 title:'Fixed-count changes and corrections to an average',
 objective:'Use total change = number of changed values × change in each value to find a group size, an original mark or a revised average.',
 skillIds:['P6.S.AVG.01','P6.S.AVG.02'],
 canonicalPatternId:'p6-average-fixed-count-changes-corrections',
};

export function makeRagQuestion(seed:number,index=0):Question{
 const id='rag-p6-average-fixed-count-changes';
 const r=new Rng(hashString(`${id}:${seed}:${index}`));
 const key=`${id}:${seed}:${index}`;
 const variant=((((Math.trunc(seed)||0)+index)%4)+4)%4;
 const make=(context:string[],prompt:string,answer:number,unit:string,hint:string,steps:string[]):Question=>({
  key,context,prompt,answer:String(answer),unit,hint,explanation:steps.join(' '),workedSteps:steps.map(text=>({text}))
 });

 if(variant===0){
  let n=20,c=4,d=5,k=1;
  for(const size of r.shuffle([20,24,25,28,30,32,35,36,40,42,45])){
   const rise=r.int(1,4),total=size*rise,options:[number,number][]=[];
   for(let count=3;count<size;count++){
    if(total%count===0){const each=total/count;if(each>=2&&each<=12)options.push([count,each]);}
   }
   if(options.length){const [count,each]=r.pick(options);n=size;c=count;d=each;k=rise;break;}
  }
  const old=r.int(55,80);
  return make(
   [`In a spelling test, the average mark of a class was ${old}.`,`A teacher found that ${c} pupils' marks had each been recorded ${d} marks too low.`,`After ${d} marks were added to each of these ${c} marks, the average became ${old+k}.`],
   'How many pupils are in the class?',n,'pupils',
   'Find how many marks were added altogether. Each pupil shares in the rise of the average.',
   [`The total change is ${c} × ${d} = ${c*d} marks.`,`The average rose by ${k}, so the class total rose by ${k} for every pupil.`,`${c*d} ÷ ${k} = ${n} pupils.`]
  );
 }

 if(variant===1){
  const n=r.int(3,8),k=r.int(1,4),up=r.chance(.5),avg=r.int(55,80),name=r.pick(['Dev','Mei','Hana','Ravi','Ali']);
  const real=up?r.int(35,65):r.int(45,80),other=up?real+n*k:real-n*k,newAvg=up?avg+k:avg-k;
  return make(
   [`${n} pupils took a mathematics quiz. Their average mark was ${avg}.`,`If ${name} had scored ${other} marks instead of the real mark, the average would have been ${newAvg}.`],
   `How many marks did ${name} really score?`,real,'marks',
   'Find how much the total would change when the average changes. Then compare it with the replacement mark.',
   [`The average would be ${k} ${up?'higher':'lower'}, so the total would be ${n} × ${k} = ${n*k} marks ${up?'higher':'lower'}.`,up?`The real mark is ${n*k} less than ${other}: ${other} − ${n*k} = ${real}.`:`The real mark is ${n*k} more than ${other}: ${other} + ${n*k} = ${real}.`]
  );
 }

 if(variant===2){
  let n=20,a=5,x=4,b=10,y=2,k=2;
  const sizes=[4,5,6,8,10,12,15];
  for(const size of r.shuffle([20,24,25,30,36,40,45,50])){
   const options:[number,number,number,number,number][]=[];
   for(const first of sizes)for(const second of sizes){
    if(first===second||first+second>size)continue;
    for(let p=2;p<=9;p++)for(let q=2;q<=9;q++){
     const total=first*p+second*q;
     if(total%size===0&&total/size>=1&&total/size<=6)options.push([first,p,second,q,total/size]);
    }
   }
   if(options.length){const [f,p,s,q,rise]=r.pick(options);n=size;a=f;x=p;b=s;y=q;k=rise;break;}
  }
  const avg=r.int(55,80);
  return make(
   [`A class of ${n} pupils had an average score of ${avg} marks in a quiz.`,`After rechecking, ${a} pupils each gained ${x} marks and ${b} other pupils each gained ${y} marks. No other mark changed.`],
   'What is the new average score?',avg+k,'marks',
   'Find the total increase from both groups. Share it equally among the whole class.',
   [`First group: ${a} × ${x} = ${a*x} marks. Second group: ${b} × ${y} = ${b*y} marks.`,`Total increase = ${a*x} + ${b*y} = ${a*x+b*y} marks.`,`The average rises by ${a*x+b*y} ÷ ${n} = ${k}, so the new average is ${avg} + ${k} = ${avg+k}.`]
  );
 }

 const n=r.int(4,12),u=r.int(1,3),v=u+r.int(1,3),first=n*u,second=n*v,low=r.int(55,80),high=low+v-u;
 return make(
  ['One pupil\'s quiz mark is being checked.',`If ${first} marks were added to that mark, the class average would be ${low}.`,`If ${second} marks were added to that same mark instead, the class average would be ${high}.`],
  'How many pupils are in the class?',n,'pupils',
  'Compare the two cases. The extra marks added and the extra rise in the average are linked by the class size.',
  [`The two added amounts differ by ${second} − ${first} = ${second-first} marks.`,`The two averages differ by ${high} − ${low} = ${high-low}.`,`Each pupil shares the extra marks, so ${second-first} ÷ ${high-low} = ${n} pupils.`]
 );
}
