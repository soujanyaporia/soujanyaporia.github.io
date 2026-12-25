import {roadLength,route,spotById,spots,type P2} from './plan';

/** Bicycle and car races against the child's own best time. Every course is a loop along real streets, through golden rings. */
export interface Course {id:string;name:string;icon:string;place:string}
export const COURSES:Course[]=[{id:'lion',name:'Lion Loop',icon:'🦁',place:'merlion'},{id:'palm',name:'Palm Sprint',icon:'🌴',place:'sands'},{id:'tower',name:'Tower Tour',icon:'🗼',place:'eiffel'},{id:'clock',name:'Clock Chase',icon:'🕰️',place:'bigben'},{id:'desert',name:'Desert Dash',icon:'🏜️',place:'racing'},{id:'harbour',name:'Harbour Hurry',icon:'⚓',place:'port'},{id:'barn',name:'Barn Run',icon:'🚜',place:'barn'},{id:'snow',name:'Snow Circle',icon:'❄️',place:'church'}];
const made=new Map<string,{path:P2[];rings:P2[];long:number}>();
/** The way round: out past two other places nearby and back, with a ring about every fifty metres. */
export function course(c:Course){const had=made.get(c.id);if(had)return had;const s=spotById(c.place)!,near=spots().filter(q=>q.id!==s.id&&q.region===s.region).map(q=>({q,d:roadLength(s.door,q.door)})).filter(o=>o.d>120).sort((a,b)=>a.d-b.d);let best:P2[]=[],low=1e9;for(let i=0;i<Math.min(6,near.length);i++)for(let j=0;j<Math.min(6,near.length);j++){if(i===j)continue;const l=near[i].d+roadLength(near[i].q.door,near[j].q.door)+near[j].d,score=Math.abs(l-900);if(score<low){low=score;best=[...route(s.door,near[i].q.door),...route(near[i].q.door,near[j].q.door).slice(1),...route(near[j].q.door,s.door).slice(1)];}}
 const path=best.filter((p,i)=>!i||Math.hypot(p[0]-best[i-1][0],p[1]-best[i-1][1])>1);for(let i=1;i<path.length-1;){if(Math.hypot(path[i-1][0]-path[i+1][0],path[i-1][1]-path[i+1][1])<2){path.splice(i,2);i=Math.max(1,i-1);}else i++;}
 const rings:P2[]=[];let long=0,next=40;for(let i=1;i<path.length;i++){const [ax,az]=path[i-1],[bx,bz]=path[i],l=Math.hypot(bx-ax,bz-az);while(next<long+l){const t=(next-long)/l;rings.push([ax+(bx-ax)*t+(bz-az)/l*1.6,az+(bz-az)*t-(bx-ax)/l*1.6]);next+=52;}long+=l;}rings.push(path[path.length-1]);const out={path,rings,long};made.set(c.id,out);return out;}
/** Seconds for three, two and one medals, for a ride with this top speed. */
export const raceTimes=(c:Course,top:number)=>{const t=course(c).long/(top*.8)+4;return [t,t*1.25,t*1.7].map(Math.ceil);};
export const RACE_PAY=[0,2,4,6];
export const clock10=(t:number)=>`${Math.floor(t/600)}:${(Math.floor(t/10)%60).toString().padStart(2,'0')}.${t%10}`;
/** Where the child was on the best run, ten times in three seconds, to race against. Kept on this device only. */
export type Ghost=[number,number,number][];
const key=(scope:string,id:string)=>`math-for-primary.ghost.v1:${scope}:${id}`;
export const readGhost=(scope:string,id:string):Ghost=>{try{const v=JSON.parse(localStorage.getItem(key(scope,id))??'[]');return Array.isArray(v)?v.filter(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)).slice(0,1500):[];}catch{return [];}};
export const writeGhost=(scope:string,id:string,g:Ghost)=>{try{localStorage.setItem(key(scope,id),JSON.stringify(g.map(p=>p.map(n=>Math.round(n*10)/10))));}catch{/* Racing alone is fun too. */}};
