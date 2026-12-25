import type {ProgressState} from '../state/progress';
import {browserStorage} from '../primary/sessionStore';

/** Drivers and car colours a child can win with stars. Stars are never spent: reaching the number is enough. */
export type DriverId='otter'|'fox'|'cat'|'corgi'|'raccoon'|'fennec'|'dino';
export const DRIVERS:{id:DriverId;name:string;stars:number}[]=[{id:'otter',name:'Otter',stars:0},{id:'cat',name:'Cat',stars:3},{id:'corgi',name:'Corgi',stars:9},{id:'fox',name:'Fox',stars:18},{id:'raccoon',name:'Raccoon',stars:30},{id:'fennec',name:'Desert fox',stars:45},{id:'dino',name:'Dino',stars:60}];
export const PAINTS:{id:string;name:string;stars:number}[]=[{id:'#e8432f',name:'Red',stars:0},{id:'#2f7fe0',name:'Blue',stars:0},{id:'#f7b91c',name:'Yellow',stars:6},{id:'#2f9d62',name:'Green',stars:12},{id:'#ff7eb0',name:'Pink',stars:24},{id:'#8a63e8',name:'Purple',stars:36},{id:'#f4f1ea',name:'White',stars:48},{id:'#23272e',name:'Black',stars:72}];
export interface Ride {who:DriverId|null;color:string|null}
const key=(scope:string)=>`math-for-primary.car.v1:${scope}`,seenKey=(scope:string)=>`math-for-primary.car-seen.v1:${scope}`,kv=browserStorage();
/** Every star from lessons and puzzles, counted once at its best. */
export const allStars=(p:ProgressState)=>Object.entries(p.nodes??{}).reduce((n,[id,r])=>/^(learn|mission)\./.test(id)&&!id.endsWith('.review')?n+(r.bestStars??0):n,0);
/** The saved choice, as far as this child's stars allow. Nothing chosen means the animal who lives in the world drives. */
export function readRide(scope:string,stars:number):Ride{try{const r=JSON.parse(kv?.getItem(key(scope))??'null');return {who:DRIVERS.find(d=>d.id===r?.who&&d.stars<=stars)?.id??null,color:PAINTS.find(c=>c.id===r?.color&&c.stars<=stars)?.id??null};}catch{return {who:null,color:null};}}
export const saveRide=(scope:string,r:Ride)=>{try{kv?.setItem(key(scope),JSON.stringify(r));}catch{/* Only a preference. */}};
/** What has been won since the child was last told. */
export function newlyWon(scope:string,stars:number){const seen=Number(kv?.getItem(seenKey(scope))??0)||0;return [...DRIVERS.map(d=>({...d,what:d.name+' can drive now'})),...PAINTS.map(c=>({...c,what:c.name+' paint for your car'}))].filter(x=>x.stars>seen&&x.stars<=stars);}
export const toldAbout=(scope:string,stars:number)=>{try{kv?.setItem(seenKey(scope),String(stars));}catch{/* They will be told again. */}};
