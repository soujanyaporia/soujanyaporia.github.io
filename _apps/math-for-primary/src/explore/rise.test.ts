import {describe,expect,it} from 'vitest';
import {wearById} from './daily';
import {decorById} from './home';
import {VEHICLES} from './cars';
import {BOXES,boxDue,give,levelOf,need,openBox,points,prizeFor,TOP_LEVEL} from './rise';
import {cleanSave,freshSave} from './save';
describe('explorer levels',()=>{
 it('come quickly at first and never go down',()=>{for(let l=2;l<=TOP_LEVEL;l++)expect(need(l)).toBeGreaterThan(need(l-1));expect(levelOf(0).level).toBe(1);expect(levelOf(need(2)).level).toBe(2);expect(need(4)).toBeLessThan(400);expect(levelOf(1e9).level).toBe(TOP_LEVEL);const w=freshSave(0);expect(points({...w,n:{right:12}})).toBe(120);});
 it('bring prizes that exist',()=>{for(const p of [...BOXES,...Array.from({length:TOP_LEVEL},(_,i)=>prizeFor(i+1))]){if(p.wear)expect(wearById(p.wear),p.wear).toBeTruthy();if(p.decor)expect(decorById(p.decor),p.decor).toBeTruthy();if(p.ride)expect(VEHICLES.some(v=>v.id===p.ride),p.ride).toBe(true);expect((p.stars??0)+(p.cash??0)>0||!!(p.wear||p.decor||p.ride)).toBe(true);}});
 it('turn what a child has already into stars',()=>{const w={...freshSave(0),clothes:['red-cap'],pay:0};expect(give(w,{icon:'',name:'',wear:'red-cap'}).pay).toBe(15);expect(give(w,{icon:'',name:'',wear:'magic-hat'}).clothes).toContain('magic-hat');});
});
describe('gift boxes',()=>{it('open one a day and wait for whoever stays away',()=>{let w=freshSave(0);expect(boxDue(w,100)).toBe(true);w=openBox(w,100);expect(w.n.boxes).toBe(1);expect(openBox(w,100)).toBe(w);expect(boxDue(w,101)).toBe(true);w=openBox(w,140);expect(w.n.boxes).toBe(2);expect(cleanSave(JSON.parse(JSON.stringify(w)))!.n.boxes).toBe(2);});});
