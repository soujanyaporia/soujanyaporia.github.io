import type {Track} from '../school/curriculum';
import {CROWNS,CROWN_WINS,LEVELS,SLOTS,titleOf,topicOf,yearKey,type Slot} from './jobs';
import {spots,type Region,type Spot} from './plan';
import type {WorldSave} from './save';

/** The missions of a child's year, laid out over the map. */
export interface Task {slot:Slot;title:string;topic:string;medal:number;tries:number;/** Wins still needed before it opens. */locked:number}
export interface Stop {spot:Spot;tasks:Task[]}
export const jobKey=(place:string,level:number,track:Track,slot:Slot)=>`${yearKey(level,track)}:${place}:${slot}`;
const dist=(a:Spot,b:Spot)=>Math.hypot(a.door[0]-b.door[0],a.door[1]-b.door[1]);
let order:Spot[]|null=null;
/** One pleasant tour: every place of a region by the nearest next one, then on to the nearest new region. */
export function tour():Spot[]{if(order)return order;const left=[...spots()],out=[left.splice(left.findIndex(s=>s.id==='merlion'),1)[0]];while(left.length){const at=out[out.length-1],home=left.filter(s=>s.region===at.region),from=home.length?home:left;let best=from[0];for(const s of from)if(dist(at,s)<dist(at,best))best=s;out.push(best);left.splice(left.indexOf(best),1);}return order=out;}
const winsIn=(region:Region,level:number,track:Track,w:WorldSave)=>spots().filter(s=>s.region===region).reduce((n,s)=>n+SLOTS.filter(q=>w.jobs[jobKey(s.id,level,track,q)]?.medal).length,0);
export function stopAt(s:Spot,level:number,track:Track,w:WorldSave):Stop{const slots:Slot[]=CROWNS[s.region]===s.id?[...SLOTS,'crown']:SLOTS;return {spot:s,tasks:slots.map(slot=>{const b=w.jobs[jobKey(s.id,level,track,slot)];return {slot,title:titleOf(s.id,slot,b?.tries??0),topic:slot==='crown'?'Three jobs in one':topicOf(s.id,level,track,slot,b?.tries??0),medal:b?.medal??0,tries:b?.tries??0,locked:slot==='crown'?Math.max(0,CROWN_WINS-winsIn(s.region,level,track,w)):0};})};}
/** Everything on the map, in the order of the tour. */
export const stops=(level:number,track:Track,w:WorldSave):Stop[]=>tour().map(s=>stopAt(s,level,track,w));
/** Where to go next: an open crown mission nearby in the tour, else the first place with the fewest wins. */
export function nextStop(all:Stop[]):Stop|null{const crown=all.find(s=>s.tasks.some(t=>t.slot==='crown'&&!t.locked&&!t.medal));if(crown)return crown;let best:Stop|null=null,few=9;for(const s of all){const n=s.tasks.filter(t=>t.medal&&t.slot!=='crown').length;if(n<3&&n<few){best=s;few=n;}}return best;}
export {LEVELS};
