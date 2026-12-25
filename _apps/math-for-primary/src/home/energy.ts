import {useEffect,useSyncExternalStore} from 'react';
import {browserStorage} from '../primary/sessionStore';

/**
 * The battery of the big map. Playing uses it up, learning fills it: with the usual settings half an hour of play for a quarter of an hour of
 * lessons or practice. It is full again every morning. Once it is empty the map rests until it is full, but never in the middle of a mission.
 */
export interface Rules {on:boolean;/** Minutes of play on a full battery, and minutes of learning that fill an empty one. */play:number;learn:number}
export interface Battery {day:string;/** Seconds of play left. */left:number;/** Empty: resting until it is full. */rest:boolean}
export const USUAL:Rules={on:true,play:30,learn:15},PLAY=[15,20,30,45,60],LEARN=[5,10,15,20,30];
const kv=browserStorage(),at=(scope:string)=>`math-for-primary.energy.v1:${scope}`,rulesAt=(scope:string)=>`math-for-primary.energy-rules.v1:${scope}`,today=(now=Date.now())=>new Date(now+8*3600000).toISOString().slice(0,10);
const read=(k:string):unknown=>{try{return JSON.parse(kv?.getItem(k)??'null');}catch{return null;}},write=(k:string,v:unknown)=>{try{kv?.setItem(k,JSON.stringify(v));}catch{/* Then it is full again next time. */}for(const f of ears)f();},ears=new Set<()=>void>();
const one=(v:unknown,l:number[],usual:number)=>typeof v==='number'&&l.includes(v)?v:usual;
export function readRules(scope:string):Rules{const r=read(rulesAt(scope)) as Partial<Rules>|null;return {on:r?.on!==false,play:one(r?.play,PLAY,USUAL.play),learn:one(r?.learn,LEARN,USUAL.learn)};}
export const writeRules=(scope:string,r:Rules)=>write(rulesAt(scope),r);
/** The battery as it is now. A new day starts with a full one. */
export function battery(scope:string,now=Date.now()):Battery{const r=readRules(scope),full=r.play*60,b=read(at(scope)) as Partial<Battery>|null,day=today(now);if(!b||b.day!==day||typeof b.left!=='number'||!Number.isFinite(b.left))return {day,left:full,rest:false};return {day,left:Math.max(0,Math.min(full,b.left)),rest:!!b.rest&&b.left<full};}
/** Some seconds of play. */
export function spend(scope:string,secs:number,now=Date.now()):Battery{const r=readRules(scope),b=battery(scope,now);if(!r.on||b.rest)return b;const left=Math.max(0,b.left-secs),n={...b,left,rest:left<=0};write(at(scope),n);return n;}
/** Some seconds of learning. */
export function charge(scope:string,secs:number,now=Date.now()):Battery{const r=readRules(scope),b=battery(scope,now),full=r.play*60;if(!r.on||b.left>=full)return b;const left=Math.min(full,b.left+secs*r.play/r.learn),n={...b,left,rest:b.rest&&left<full};write(at(scope),n);return n;}
/** From 0 to 1, and how many minutes of learning are still needed for a full battery. */
export const share=(scope:string)=>battery(scope).left/(readRules(scope).play*60);
export const toLearn=(scope:string)=>{const r=readRules(scope);return Math.ceil((1-share(scope))*r.learn-1e-6);};
/** A battery that redraws itself when it changes. */
export function useBattery(scope:string){const key=useSyncExternalStore(f=>{ears.add(f);return()=>{ears.delete(f);};},()=>{const b=battery(scope),r=readRules(scope);return `${r.on}|${b.rest}|${Math.ceil(b.left/(r.play*60)*40)}|${r.play}|${r.learn}`;}),r=readRules(scope);void key;return {rules:r,rest:r.on&&battery(scope).rest,share:share(scope),need:toLearn(scope)};}
/** Learning counts while the child is really doing something: a lesson left open does not fill the battery. */
export function useLearningClock(scope:string,learning:boolean){useEffect(()=>{if(!learning)return;let last=Date.now(),active=Date.now();const touch=()=>{active=Date.now();},tick=()=>{const now=Date.now(),secs=Math.min(10,(now-last)/1000);last=now;if(!document.hidden&&now-active<60000)charge(scope,secs);},t=window.setInterval(tick,5000),on=['pointerdown','keydown','input'] as const;for(const e of on)document.addEventListener(e,touch,true);return()=>{clearInterval(t);tick();for(const e of on)document.removeEventListener(e,touch,true);};},[scope,learning]);}
