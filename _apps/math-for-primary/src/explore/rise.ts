import type {WorldSave} from './save';
import {hatched,ringing} from './story';

/**
 * Two things that only ever grow. The explorer level comes from what a child has learned and done; it can never fall.
 * The gift boxes open one a day, in order, on whichever days the child comes: nothing is lost by staying away.
 */
export interface Prize {icon:string;name:string;stars?:number;cash?:number;/** Something to wear, to drive, or for the garden. */wear?:string;ride?:string;decor?:string}
export const points=(w:WorldSave)=>(w.n.right??0)*10+(w.n.wins??0)*30+(hatched(w)+ringing(w))*60+(w.n.riders??0)*50+w.album.length*20+(w.n.events??0)*80+(w.n.monsters??0)*25+w.seen.length*8+w.chests.length*10;
/** Points needed to reach a level. The first ones come quickly. */
export const need=(level:number)=>Math.round((50*(level-1)**1.55)/10)*10;
export const TOP_LEVEL=60;
export function levelOf(p:number){let l=1;while(l<TOP_LEVEL&&p>=need(l+1))l++;const from=need(l),to=need(l+1);return {level:l,from,to,share:l>=TOP_LEVEL?1:(p-from)/(to-from),left:Math.max(0,to-p)};}
const TITLES:[from:number,name:string][]=[[1,'New Explorer'],[5,'Street Explorer'],[10,'City Explorer'],[16,'Island Explorer'],[23,'World Explorer'],[31,'Number Hero'],[40,'Maths Master'],[50,'Maths Legend']];
export const titleOf=(level:number)=>TITLES.filter(t=>t[0]<=level).at(-1)![1];
const SPECIAL:Record<number,Prize>={2:{icon:'🪙',name:'$5 for snacks',cash:500},3:{icon:'👓',name:'Round glasses',wear:'round-glasses'},4:{icon:'🚴',name:'Racing bicycle',ride:'roadbike'},5:{icon:'⭐',name:'10 stars',stars:10},6:{icon:'🌸',name:'A blossom tree',decor:'appletree'},7:{icon:'🧶',name:'Woolly hat',wear:'woolly-hat'},8:{icon:'🛵',name:'Scooter',ride:'scooter'},10:{icon:'🤠',name:'Cowboy hat',wear:'cowboy-hat'},12:{icon:'🎒',name:'Backpack',wear:'backpack'},14:{icon:'🚙',name:'Jeep',ride:'jeep'},16:{icon:'🏍️',name:'Superbike',ride:'superbike'},18:{icon:'🦸',name:'Hero cape',wear:'hero-cape'},20:{icon:'🎩',name:'Magic hat',wear:'magic-hat'},24:{icon:'🚌',name:'City bus 969',ride:'bus'},28:{icon:'🦋',name:'Fairy wings',wear:'fairy-wings'},32:{icon:'🐍',name:'Green Fang',ride:'viper'},36:{icon:'👑',name:'Gold crown',wear:'gold-crown'},42:{icon:'⚡',name:'Lightning Bolt',ride:'bolt'},50:{icon:'🌙',name:'Night Phantom',ride:'phantom'},60:{icon:'🌟',name:'Star Chaser',ride:'star'}};
/** What reaching a level brings. */
export const prizeFor=(level:number):Prize=>SPECIAL[level]??(level%5===0?{icon:'⭐',name:'20 stars',stars:20}:level%2?{icon:'⭐',name:'8 stars',stars:8}:{icon:'🪙',name:'$8 for the shops',cash:800});
export const nextRide=(level:number)=>Object.entries(SPECIAL).map(([l,p])=>({level:Number(l),p})).find(q=>q.level>level&&q.p.ride);
/** The boxes. After the last one they start again. */
export const BOXES:Prize[]=[{icon:'🪙',name:'$3',cash:300},{icon:'⭐',name:'5 stars',stars:5},{icon:'🪴',name:'A plant pot',decor:'pot'},{icon:'🪙',name:'$6',cash:600},{icon:'⭐',name:'8 stars',stars:8},{icon:'🌻',name:'A sunflower',decor:'sunflower'},{icon:'🥳',name:'Party hat',wear:'party-hat'},
 {icon:'🪙',name:'$8',cash:800},{icon:'⭐',name:'10 stars',stars:10},{icon:'🪑',name:'A garden bench',decor:'bench'},{icon:'🪙',name:'$8',cash:800},{icon:'⭐',name:'12 stars',stars:12},{icon:'🎃',name:'A giant pumpkin',decor:'pumpkin'},{icon:'🕶️',name:'Sunglasses',wear:'sunglasses'},
 {icon:'🪙',name:'$10',cash:1000},{icon:'⭐',name:'12 stars',stars:12},{icon:'🍄',name:'A red mushroom',decor:'mushroom'},{icon:'🪙',name:'$10',cash:1000},{icon:'⭐',name:'15 stars',stars:15},{icon:'🔥',name:'A campfire',decor:'campfire'},{icon:'⛑️',name:'Racing helmet',wear:'racing-helmet'},
 {icon:'🪙',name:'$12',cash:1200},{icon:'⭐',name:'15 stars',stars:15},{icon:'👒',name:'Straw hat',wear:'straw-hat'},{icon:'🪙',name:'$12',cash:1200},{icon:'⭐',name:'20 stars',stars:20},{icon:'🛝',name:'A swing set',decor:'swing'},{icon:'⭐',name:'40 stars',stars:40}];
/** Gives a prize. What the child has already turns into stars, so a box is never empty. */
export function give(w:WorldSave,p:Prize):WorldSave{const have=p.wear&&w.clothes.includes(p.wear)||p.ride&&w.owned.includes(p.ride);return {...w,pay:w.pay+(p.stars??0)+(have?15:0),cash:w.cash+(p.cash??0),clothes:p.wear&&!have?[...w.clothes,p.wear]:w.clothes,owned:p.ride&&!have?[...w.owned,p.ride]:w.owned,decor:p.decor&&!w.decor.includes(p.decor)?[...w.decor,p.decor]:w.decor};}
export const boxDue=(w:WorldSave,day:number)=>(w.n.boxday??0)<day;
export const openBox=(w:WorldSave,day:number):WorldSave=>{if(!boxDue(w,day))return w;const i=w.n.boxes??0;return {...give(w,BOXES[i%BOXES.length]),n:{...w.n,...{boxes:i+1,boxday:day}}};};
