import {useEffect,useSyncExternalStore} from 'react';
import {browserStorage} from '../primary/sessionStore';

/**
 * The battery of the big map. Playing uses it up, learning fills it: with the usual settings half an hour of play for a quarter of an hour of
 * lessons or practice. It is full again every morning. Once it is empty the map rests until it is full, but never in the middle of a mission.
 * On top of that there is a day's limit (an hour as usual): once it is used up the map stays closed until tomorrow, learning or not.
 */
export interface Rules {on:boolean;/** Minutes of play on a full battery, and minutes of learning that fill an empty one. */play:number;learn:number;/** Minutes of play in one day, at most. */day:number}
export interface Battery {day:string;/** Seconds of play left on the battery. */left:number;/** Empty: resting until it is full. */rest:boolean;/** Seconds played today. */used:number}
export const USUAL:Rules={on:true,play:30,learn:15,day:60},PLAY=[15,20,30,45,60],LEARN=[5,10,15,20,30],DAILY=[30,45,60,90,120];
const kv=browserStorage(),at=(scope:string)=>`math-for-primary.energy.v1:${scope}`,rulesAt=(scope:string)=>`math-for-primary.energy-rules.v1:${scope}`,today=(now=Date.now())=>new Date(now+8*3600000).toISOString().slice(0,10);
const read=(k:string):unknown=>{try{return JSON.parse(kv?.getItem(k)??'null');}catch{return null;}},write=(k:string,v:unknown)=>{try{kv?.setItem(k,JSON.stringify(v));}catch{/* Then it is full again next time. */}for(const f of ears)f();},ears=new Set<()=>void>();
const one=(v:unknown,l:number[],usual:number)=>typeof v==='number'&&l.includes(v)?v:usual,secs=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>0?v:0;
export function readRules(scope:string):Rules{const r=read(rulesAt(scope)) as Partial<Rules>|null;return {on:r?.on!==false,play:one(r?.play,PLAY,USUAL.play),learn:one(r?.learn,LEARN,USUAL.learn),day:one(r?.day,DAILY,USUAL.day)};}
export const writeRules=(scope:string,r:Rules)=>write(rulesAt(scope),r);
/** The battery as it is now. A new day starts with a full one and nothing played. */
export function battery(scope:string,now=Date.now()):Battery{const r=readRules(scope),full=r.play*60,b=read(at(scope)) as Partial<Battery>|null,day=today(now);if(!b||b.day!==day||typeof b.left!=='number'||!Number.isFinite(b.left))return {day,left:full,rest:false,used:0};return {day,left:Math.max(0,Math.min(full,b.left)),rest:!!b.rest&&b.left<full,used:secs(b.used)};}
/** Today's play is used up: the map stays closed until tomorrow. */
export const over=(r:Rules,b:Battery)=>r.on&&b.used>=r.day*60;
/** Seconds of play left just now: whichever limit comes first. */
export const playLeft=(r:Rules,b:Battery)=>!r.on?Infinity:b.rest?0:Math.max(0,Math.min(b.left,r.day*60-b.used));
/** Some seconds of play. Nothing counts while the map rests or after the day's play. */
export function spend(scope:string,s:number,now=Date.now()):Battery{const r=readRules(scope),b=battery(scope,now);if(!r.on||b.rest||over(r,b))return b;const left=Math.max(0,b.left-s),n={...b,left,rest:left<=0,used:b.used+s};write(at(scope),n);return n;}
/** Some seconds of learning. */
export function charge(scope:string,s:number,now=Date.now()):Battery{const r=readRules(scope),b=battery(scope,now),full=r.play*60;if(!r.on||b.left>=full)return b;const left=Math.min(full,b.left+s*r.play/r.learn),n={...b,left,rest:b.rest&&left<full};write(at(scope),n);return n;}
/** From 0 to 1: the time left to play now, measured against a full battery. */
export const share=(scope:string)=>{const r=readRules(scope),b=battery(scope);return Math.min(1,playLeft(r,b)/(r.play*60));};
/** Minutes of learning still needed for a full battery. */
export const toLearn=(scope:string)=>{const r=readRules(scope),b=battery(scope);return Math.ceil((1-b.left/(r.play*60))*r.learn-1e-6);};
/** A battery that redraws itself when it changes (about once a minute while playing). */
export function useBattery(scope:string){const key=useSyncExternalStore(f=>{ears.add(f);return()=>{ears.delete(f);};},()=>{const b=battery(scope),r=readRules(scope);return `${r.on}|${b.rest}|${over(r,b)}|${Math.ceil(b.left/(r.play*60)*40)}|${Math.ceil(playLeft(r,b)/60)}|${r.play}|${r.learn}|${r.day}`;}),r=readRules(scope),b=battery(scope);void key;const left=playLeft(r,b);
 return {rules:r,rest:r.on&&b.rest,over:over(r,b),share:share(scope),/** The battery alone, from 0 to 1. */level:b.left/(r.play*60),need:toLearn(scope),/** Whole minutes of play left now. */mins:Number.isFinite(left)?Math.ceil(left/60-1e-6):Infinity,/** The day's limit is nearer than the battery. */daily:r.on&&r.day*60-b.used<b.left};}
/** A grown-up's 4-digit PIN guards the rules. Only a light hash of it is kept. */
const pinAt=(scope:string)=>`math-for-primary.grown-pin.v1:${scope}`,hash=(p:string)=>{let h=5381;for(const c of `mfp:${p}`)h=(h*33+c.charCodeAt(0))%2147483647;return h.toString(36);},plain=(t:string)=>t.toLowerCase().replace(/[^a-z]+/g,' ').trim();
export const hasPin=(scope:string)=>typeof read(pinAt(scope))==='string';
export const setPin=(scope:string,pin:string)=>{if(!/^\d{4}$/.test(pin))return false;write(pinAt(scope),hash(pin));return true;};
export const pinOk=(scope:string,pin:string)=>hasPin(scope)&&read(pinAt(scope))===hash(pin);
/** What a grown-up types when the PIN is forgotten: too long for a young child to read or copy. */
export const FORGOT='I am a grown-up and I want the usual play rules back';
/** A forgotten PIN goes, and every rule is back to the usual ones, so that clearing it is never a way round them. */
export function clearPin(scope:string,typed:string){if(plain(typed)!==plain(FORGOT))return false;write(pinAt(scope),null);writeRules(scope,USUAL);return true;}
/** Learning counts while the child is really doing something: a lesson left open does not fill the battery. */
export function useLearningClock(scope:string,learning:boolean){useEffect(()=>{if(!learning)return;let last=Date.now(),active=Date.now();const touch=()=>{active=Date.now();},tick=()=>{const now=Date.now(),secs=Math.min(10,(now-last)/1000);last=now;if(!document.hidden&&now-active<60000)charge(scope,secs);},t=window.setInterval(tick,5000),on=['pointerdown','keydown','input'] as const;for(const e of on)document.addEventListener(e,touch,true);return()=>{clearInterval(t);tick();for(const e of on)document.removeEventListener(e,touch,true);};},[scope,learning]);}
