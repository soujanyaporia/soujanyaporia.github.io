import type {ThemeId} from '../themes';
import type {Place} from './place';
import {World,type Look} from './world';
export {wear} from './cast';

/** Only the chosen world is fetched. */
const LANDS:Record<ThemeId,()=>Promise<Place>>={
 singapore:()=>import('./lands/singapore').then(m=>m.singapore),
 dino:()=>import('./lands/dino').then(m=>m.dino),
 alps:()=>import('./lands/alps').then(m=>m.alps),
 paris:()=>import('./lands/paris').then(m=>m.paris),
 london:()=>import('./lands/london').then(m=>m.london),
 newyork:()=>import('./lands/newyork').then(m=>m.newyork),
 dubai:()=>import('./lands/dubai').then(m=>m.dubai),
};
/**
 * One world is kept alive while the child is away in a lesson, so coming back takes no time.
 * It is let go when another world is chosen, or after ten minutes.
 */
let held:{id:ThemeId;world:World;canvas:HTMLCanvasElement;timer:number;turn:number}|null=null;
let queue:Promise<unknown>=Promise.resolve(),newest=0;
/** Openings wait for each other, so a world is never built twice. `mine` is the request number: if two cross, the later one wins. */
export function openWorld(...a:Parameters<typeof open>){const r=queue.then(()=>open(...a));queue=r.catch(()=>{});return r;}
async function open(mine:number,id:ThemeId,still:boolean,counts:number[],state:Look[]){
 if(mine<newest)throw new Error('A newer request is waiting.');newest=mine;
 if(held&&(held.id!==id||held.world.lost)){clearTimeout(held.timer);held.world.stop();held=null;}
 if(!held){const place=await LANDS[id](),canvas=document.createElement('canvas');held={id,canvas,world:new World(canvas,still,place),timer:0,turn:0};}
 const h=held;h.turn=mine;clearTimeout(h.timer);h.world.lay(counts,state);
 return {world:h.world,canvas:h.canvas,close:()=>{/* Someone newer is looking at it. */if(h.turn!==mine)return;h.world.rest();h.canvas.remove();if(held===h)h.timer=window.setTimeout(()=>{if(held===h){h.world.stop();held=null;}},600000);}};
}
export type {World};
