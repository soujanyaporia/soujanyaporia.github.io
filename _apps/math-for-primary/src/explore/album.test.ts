import {describe,expect,it} from 'vitest';
import {ANIMALS,animalById,animalQuestion,AT_PLACE} from './album';
import {REAL} from './creatures';
import {spotById} from './plan';
import {STORY,foundEgg,openChapter} from './story';
import {cleanSave,freshSave} from './save';
import {FRIENDS} from './characters';
const value=(s:string)=>Number(s.replace(/[^\d.]/g,''));
describe('the animal album',()=>{
 it('knows every animal that can be met',()=>{for(const id of Object.values(REAL).flat())expect(animalById(id),id).toBeTruthy();for(const [p,id] of Object.entries(AT_PLACE)){expect(spotById(p),p).toBeTruthy();expect(animalById(id),id).toBeTruthy();}});
 it('asks questions that are right, with three different wrong answers',()=>{const show:string[]=[];for(const a of ANIMALS)for(let level=1;level<=6;level++)for(let s=1;s<25;s++){const q=animalQuestion(a,level,s*97+level),l=[q.answer,...q.wrong];expect(new Set(l).size,q.prompt).toBe(4);expect(q.prompt).not.toMatch(/undefined|NaN/);const n=[...q.prompt.replace(/\u00a0/g,'').matchAll(/\d+/g)].map(m=>Number(m[0])),ans=value(q.answer);
   const ok=/%/.test(q.prompt)?n[0]*n[1]*(n.at(-1)??0)*n[2]/100===ans||n[0]*(n.at(-1)??0)*n[2]/100===ans:/altogether/.test(q.prompt)?n[1]/n[0]*n[2]===ans:n.length>3?n[0]*n[2]*n[3]===ans:n[0]*(n.at(-1)??0)===ans;expect(ok,`${q.prompt} -> ${q.answer}`).toBe(true);if(s===3&&process.env.SHOW)show.push(`${level} ${q.prompt} -> ${q.answer} | ${q.wrong.join(' ; ')}`);}if(show.length)throw new Error(show.join('\n'));});
});
describe('the story of the lost eggs',()=>{
 it('has a real place and a friend for every chapter, one in each part of the world',()=>{expect(new Set(STORY.map(c=>c.region)).size).toBe(12);for(const c of STORY){expect(spotById(c.place)?.region,c.place).toBe(c.region);expect(FRIENDS[c.who]).toBeTruthy();}});
 it('opens two chapters a day and keeps the rest for tomorrow',()=>{let w=freshSave(0);const go=(day:string)=>{const o=openChapter(w,day);if(o.chapter)w=foundEgg(w,o.chapter,day);return o;};go('2026-12-25');go('2026-12-25');expect(openChapter(w,'2026-12-25')).toMatchObject({chapter:null,tomorrow:true,at:2});expect(openChapter(w,'2026-12-26').chapter?.region).toBe('beach');for(let d=26;d<31;d++){go(`2026-12-${d}`);go(`2026-12-${d}`);}expect(w.eggs.length).toBe(12);expect(openChapter(w,'2027-01-01')).toMatchObject({at:12});expect(w.pay).toBe(12*6+30);expect(openChapter(w,'2027-01-01').chapter?.book).toBe(2);for(let d=1;d<6;d++){go(`2027-01-0${d}`);go(`2027-01-0${d}`);}expect(w.eggs.length).toBe(22);expect(openChapter(w,'2027-01-08')).toMatchObject({chapter:null,tomorrow:false,at:22});expect(w.pay).toBe(22*6+60);expect(cleanSave(JSON.parse(JSON.stringify(w)))!.eggs.length).toBe(22);});
});
