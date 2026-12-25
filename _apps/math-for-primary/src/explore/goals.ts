import {rnd} from './plan';
import type {WorldSave} from './save';

/** Milestones for everything there is to do, and three goals for each day. All are counted from what the child really did. */
export type Count='coins'|'chests'|'friends'|'wins'|'gold'|'crowns'|'monsters'|'bosses'|'helped'|'meals'|'clothes'|'fuel'|'tram'|'bus'|'train'|'fed'|'lent'|'places'|'regions'|'km'|'right'|'steps'|'market'|'gifts'|'riders'|'races'|'visits';
export interface Goal {id:string;what:Count;need:number;name:string;icon:string;stars:number}
const row=(what:Count,icon:string,steps:[number,number][],name:(n:number)=>string):Goal[]=>steps.map(([need,stars])=>({id:`${what}-${need}`,what,need,name:name(need),icon,stars})),s=(n:number,one:string,many=`${one}s`)=>`${n.toLocaleString('en-SG')} ${n===1?one:many}`;
export const GOALS:Goal[]=[
 ...row('wins','🏁',[[1,2],[5,4],[15,6],[40,10],[80,15],[150,25],[309,60]],n=>`Win ${s(n,'mission')}`),
 ...row('gold','🏅',[[1,3],[10,6],[30,12],[100,30]],n=>`Win ${n} with 3 medals`),
 ...row('crowns','👑',[[1,8],[4,15],[12,50]],n=>`Win ${s(n,'crown mission')}`),
 ...row('right','🧠',[[10,2],[50,4],[200,8],[600,15],[1500,30],[4000,60]],n=>`Get ${s(n,'answer')} right`),
 ...row('monsters','👾',[[1,3],[5,6],[20,12],[60,25]],n=>`Make friends with ${s(n,'monster')}`),
 ...row('bosses','🐉',[[1,6],[5,15],[15,35]],n=>`Win over ${s(n,'boss','bosses')}`),
 ...row('places','📍',[[3,2],[12,5],[30,10],[60,18],[103,40]],n=>`Visit ${s(n,'place')}`),
 ...row('regions','🌍',[[2,3],[5,8],[12,25]],n=>`See ${n} parts of the world`),
 ...row('km','🛣️',[[2,2],[10,5],[42,12],[150,30],[500,80]],n=>`Drive ${n} km`),
 ...row('steps','👟',[[200,2],[1000,5],[5000,15]],n=>`Walk ${n.toLocaleString('en-SG')} m`),
 ...row('coins','🪙',[[10,2],[60,5],[250,10],[1000,30],[2600,80]],n=>`Pick up ${s(n,'coin')}`),
 ...row('chests','💰',[[1,2],[10,6],[50,15],[240,60]],n=>`Open ${s(n,'treasure chest')}`),
 ...row('friends','🐾',[[1,3],[10,10],[48,40]],n=>`Find ${s(n,'lost friend')}`),
 ...row('riders','🏁',[[1,3],[3,8],[6,15],[10,40]],n=>n===1?'Beat a rider in a race':n===10?'Beat all 10 riders':`Beat ${n} different riders`),
 ...row('helped','🙋',[[1,2],[10,6],[40,15],[150,40]],n=>`Help ${n===1?'1 person':`${n} people`}`),
 ...row('lent','🔑',[[1,3],[8,10]],n=>`Borrow ${s(n,'car')}`),
 ...row('meals','🍜',[[1,2],[10,6],[40,15]],n=>`Buy ${s(n,'meal')}`),
 ...row('market','🧺',[[1,2],[8,8]],n=>`Shop at ${n===1?'a market':`markets ${n} times`}`),
 ...row('gifts','🎁',[[1,3],[10,10]],n=>`Give ${s(n,'present')}`),
 ...row('clothes','👕',[[1,3],[5,8],[13,25]],n=>`Own ${s(n,'thing')} to wear`),
 ...row('fuel','⛽',[[1,2],[10,8]],n=>`Fill the tank ${n===1?'once':`${n} times`}`),
 ...row('tram','🚊',[[1,3],[10,8]],n=>`Ride ${s(n,'tram')}`),...row('bus','🚌',[[1,3],[10,8]],n=>`Ride ${s(n,'bus','buses')}`),...row('train','🚆',[[1,4],[12,15]],n=>`Ride ${s(n,'train')}`),
 ...row('fed','🍎',[[1,2],[15,8]],n=>`Feed ${s(n,'animal')}`),
];
export const count=(w:WorldSave,c:Count)=>w.n[c]??0;
export const reached=(w:WorldSave)=>GOALS.filter(g=>count(w,g.what)>=g.need&&!w.goals.includes(g.id));
/** The next step of each kind that is still open. */
export const nextGoals=(w:WorldSave)=>{const seen=new Set<Count>();return GOALS.filter(g=>{if(w.goals.includes(g.id)||seen.has(g.what))return false;seen.add(g.what);return true;});};
const DAY:[Count,number,string,string][]=[['wins',2,'🏁','Win 2 missions'],['right',12,'🧠','Get 12 answers right'],['helped',2,'🙋','Help 2 people'],['meals',1,'🍜','Buy something to eat'],['coins',15,'🪙','Pick up 15 coins'],['places',1,'📍','Visit a new place'],['monsters',1,'👾','Make friends with a monster'],['train',1,'🚆','Ride a train'],['tram',1,'🚊','Ride a tram'],['bus',1,'🚌','Ride a bus'],['steps',150,'👟','Walk 150 m'],['chests',1,'💰','Open a treasure chest'],['fed',2,'🍎','Feed 2 animals'],['lent',1,'🔑','Borrow a car'],['market',1,'🧺','Shop at a market'],['gifts',1,'🎁','Give someone a toy'],['gold',1,'🏅','Win 3 medals in one mission']];
export interface DayGoal {what:Count;need:number;icon:string;name:string;have:number;done:boolean}
export const DAY_STARS=4,ALL_THREE=6;
/** Three goals for this date: one about maths first, then two adventures. */
export function dayGoals(day:string,w:WorldSave):DayGoal[]{let h=11;for(const c of day)h=(h*33+c.charCodeAt(0))>>>0;const r=rnd(h),maths=DAY.filter(d=>['wins','right','gold','helped'].includes(d[0])),rest=DAY.filter(d=>!maths.includes(d)),a=maths[Math.floor(r()*maths.length)],i=Math.floor(r()*rest.length),j=(i+1+Math.floor(r()*(rest.length-1)))%rest.length;return [a,rest[i],rest[j]].map(([what,need,icon,name])=>{const have=Math.max(0,Math.min(need,count(w,what)-(w.today.day===day?w.today.from[what]??0:count(w,what))));return {what,need,icon,name,have,done:have>=need};});}
