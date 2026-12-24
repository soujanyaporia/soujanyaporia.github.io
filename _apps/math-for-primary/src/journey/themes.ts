import {useEffect,useState,type CSSProperties} from 'react';
import type {KV} from '../primary/sessionStore';
import {PIECES,type Place,type World,type WorldId,type WorldInfo} from './types';

const ALL:WorldInfo[]=[
 {id:'ocean',name:'Deep Blue',tagline:'Dive from the beach to the bottom of the sea',vehicle:'submarine',colours:{main:'#5cc8ee',deep:'#22a5d6',soft:'#e0f5fd',ink:'#0a4d68'}},
 {id:'world',name:'Around the World',tagline:'Fly from Singapore to the South Pole',vehicle:'plane',colours:{main:'#ffc94a',deep:'#f2a900',soft:'#fff4d6',ink:'#6b4700'}},
 {id:'space',name:'Star Trail',tagline:'Blast off and hop from planet to planet',vehicle:'rocket',colours:{main:'#b3a2ff',deep:'#8f78f5',soft:'#efebff',ink:'#3c2a94'}},
 {id:'dino',name:'Dinosaur Valley',tagline:'Drive through the land of the dinosaurs',vehicle:'jeep',colours:{main:'#9ed65c',deep:'#74b52d',soft:'#eff9e0',ink:'#35560d'}},
 {id:'castle',name:'Dragon Kingdom',tagline:'Ride a friendly dragon to the cloud castle',vehicle:'dragon',colours:{main:'#ff9fc4',deep:'#f26fa3',soft:'#ffecf4',ink:'#7d1d49'}},
 {id:'robot',name:'Robot City',tagline:'Ride the hover tram to the sky tower',vehicle:'tram',colours:{main:'#5fdcc0',deep:'#25b998',soft:'#dff8f2',ink:'#0b5746'}},
];
const files=import.meta.glob<{default:World}>('./worlds/*.tsx');
const loader=(id:WorldId)=>files[`./worlds/${id}.tsx`];
/** Only worlds that have been drawn can be picked. */
export const WORLDS=ALL.filter(w=>loader(w.id));
export const worldInfo=(id:WorldId)=>WORLDS.find(w=>w.id===id)??WORLDS[0];

const key=(scope:string)=>`math-for-primary.world.v1:${scope}`;
/** The chosen world for this child on this device, or null before they have chosen. */
export function readWorld(kv:KV|null,scope:string):WorldId|null{try{const id=kv?.getItem(key(scope));return WORLDS.some(w=>w.id===id)?id as WorldId:null;}catch{return null;}}
export function writeWorld(kv:KV|null,scope:string,id:WorldId){try{kv?.setItem(key(scope),id);}catch{/* Only a preference. */}}

const loaded=new Map<WorldId,World>();
export async function loadWorld(id:WorldId):Promise<World>{const have=loaded.get(id);if(have)return have;const w=(await loader(id)()).default;loaded.set(id,w);return w;}
/** The drawings, loaded when first needed. Screens work without them, so a slow connection never blocks a lesson. */
export function useWorldArt(id:WorldId):World|null{
 const [art,setArt]=useState<{id:WorldId;world:World}|null>(()=>{const w=loaded.get(id);return w?{id,world:w}:null;});
 useEffect(()=>{let live=true;loadWorld(id).then(world=>{if(live)setArt({id,world});}).catch(()=>{/* The page stays plain. */});return()=>{live=false;};},[id]);
 return art?.id===id?art.world:loaded.get(id)??null;
}
/** Which place a topic is: in order, and the last topic is always the last place. */
export const placeIndex=(topic:number,topics:number,places:number)=>topic>=topics-1&&topics>1?places-1:Math.min(topic,places-1);
export const placeFor=(world:World|null,topic:number,topics:number):Place|null=>world?.places[placeIndex(topic,topics,world.places.length)]??null;
/** How many of the six things have arrived. The first lesson always brings one, and all six mean the place is finished. */
export const arrived=(done:number,total:number)=>done<=0||total<=0?0:done>=total?PIECES:Math.min(PIECES-1,Math.max(1,Math.floor(PIECES*done/total)));
/** A topic is where the child is now if it is the first with a lesson still to do. */
export const currentTopic=(topics:{done:number;total:number}[])=>{const i=topics.findIndex(t=>t.done<t.total);return i<0?topics.length-1:i;};
export const worldStyle=(id:WorldId)=>{const c=worldInfo(id).colours;return {'--lv':c.main,'--lv-deep':c.deep,'--lv-soft':c.soft,'--lv-ink':c.ink,'--lv-tile':c.deep} as CSSProperties;};
