import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN={
 id:'p5-missing-cuboid-dimension',
 level:5,
 title:'Missing cuboid dimension',
 objective:'Find a missing cuboid dimension or water depth by dividing a volume by a base area or by two known dimensions',
 skillIds:['P5.S.VOL.03','P5.S.VOL.04','P5.S.VOL.05'],
 canonicalPatternId:'p5-missing-cuboid-dimension',
};

const DIMS=['length','width','height'];
const BASE_AREAS=[250,400,500,800,1000,1250,2000,2500];
const SIDES=[10,15,20,25,40,50];

/** Whole-number water depths between 5 cm and 80 cm, avoiding the exact numbers of any source question. */
const BASE_CASES=BASE_AREAS.flatMap(area=>Array.from({length:60},(_,i)=>i+1).map(litres=>({area,litres,height:litres*1000/area})))
 .filter(c=>Number.isInteger(c.height)&&c.height>=5&&c.height<=80&&!(c.area===2000&&c.litres===40));
const TANK_CASES=SIDES.flatMap(length=>SIDES.map(width=>({length,width}))).flatMap(({length,width})=>Array.from({length:60},(_,i)=>i+1).map(litres=>({length,width,litres,height:litres*1000/(length*width)})))
 .filter(c=>Number.isInteger(c.height)&&c.height>=5&&c.height<=60&&!(c.litres===4&&[c.length,c.width].sort().join()==='10,20'));

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`p5-missing-cuboid-dimension:${seed}:${index}`));
 const variant=(Math.abs(Math.trunc(seed))+index)%3;
 const key=`p5-missing-cuboid-dimension:${seed}:${index}`;
 const build=(prompt:string,context:string[],answer:number,hint:string,workedSteps:{text:string;equation?:string}[]):Question=>({
  key,prompt,context,answer:String(answer),unit:'cm',hint,workedSteps,
  explanation:workedSteps.map(s=>[s.text,s.equation].filter(Boolean).join(' ')).join(' '),
 });
 if(variant===0){
  const missing=r.pick(DIMS);
  let unknown=0,first=0,second=0;
  do{unknown=r.int(3,15);first=r.int(3,12);second=r.int(3,9);}
  while(unknown*first*second===192&&[first,second].sort((a,b)=>a-b).join()==='4,6');
  const volume=unknown*first*second,given=DIMS.filter(d=>d!==missing),product=first*second;
  return build(`What is its ${missing}?`,
   [`A cuboid-shaped box has a volume of ${volume} cm³.`,`Its ${given[0]} is ${first} cm and its ${given[1]} is ${second} cm.`],
   unknown,'Volume = length × width × height. Multiply the two known sides first, then find what number completes the volume.',
   [{text:'Multiply the two known dimensions.',equation:`${first} × ${second} = ${product} cm²`},
    {text:`Divide the volume by that product to find the ${missing}.`,equation:`${volume} ÷ ${product} = ${unknown} cm`}]);
 }
 if(variant===1){
  const c=r.pick(BASE_CASES),cm3=c.litres*1000;
  return build('What is the height of the water in the container?',
   [`A rectangular container has a base area of ${c.area} cm². It holds ${c.litres} litres of water.`,'1 litre = 1000 cm³.'],
   c.height,'Change litres to cm³ first. Water volume = base area × water height.',
   [{text:'Change the water to cm³.',equation:`${c.litres} × 1000 = ${cm3} cm³`},
    {text:'Divide the water volume by the base area to find the height.',equation:`${cm3} ÷ ${c.area} = ${c.height} cm`}]);
 }
 const c=r.pick(TANK_CASES),cm3=c.litres*1000,base=c.length*c.width;
 return build('What is the height of the water in the tank?',
  [`A rectangular tank is ${c.length} cm long and ${c.width} cm wide. It holds ${c.litres} litres of water.`,'1 litre = 1000 cm³.'],
  c.height,'Find the base area and change litres to cm³. Then divide the water volume by the base area.',
  [{text:'Find the area of the base.',equation:`${c.length} × ${c.width} = ${base} cm²`},
   {text:'Change the water to cm³.',equation:`${c.litres} × 1000 = ${cm3} cm³`},
   {text:'Divide the water volume by the base area to find the height.',equation:`${cm3} ÷ ${base} = ${c.height} cm`}]);
}
