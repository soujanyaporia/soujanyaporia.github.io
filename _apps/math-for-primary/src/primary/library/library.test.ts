import offSyllabus from '../../../OFF-SYLLABUS.md?raw';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import {clueLadder} from '../coach';
import {correctAnswer,type Question} from '../generate';
import {responseReady} from '../answerFormat';
import {Picture} from '../Picture';
import {LIBRARY_ROWS} from './catalog';
import type {Check} from './check';
import {makeFrom,type LibraryPattern} from './define';

const files=import.meta.glob<LibraryPattern[]>(['./p[1-6]-*.ts','!./*.check.ts'],{eager:true,import:'default'}),checks=import.meta.glob<Record<string,Check>>('./p[1-6]-*.check.ts',{eager:true,import:'default'});
const skills=new Set(CURRICULUM_SKILLS.map(s=>s.id)),all=Object.values(files).flat();
/** Only what a pupil sees reaches the checker, which solves the question again its own way. */
function seen(q:Question){const {answer:_a,hint:_h,hints:_c,workedSteps:_w,explanation:_e,mistakes:_m,proof:_p,key:_k,...rest}=q;return rest;}
describe('Question types from the paper library',()=>{
 it('lists every type once, with skills no later than its own year',()=>{
  expect(new Set(all.map(p=>p.id)).size).toBe(all.length);
  // Types from older papers that left the syllabus stay in their files, are listed in OFF-SYLLABUS.md, and never reach a child.
  const off=[...offSyllabus.matchAll(/\((p\d-[\w-]+)\)$/gm)].map(m=>m[1]),shown=LIBRARY_ROWS.map(r=>r.id);
  expect([...shown,...off].sort()).toEqual(all.map(p=>p.id).sort());expect(shown.filter(id=>off.includes(id))).toEqual([]);
  for(const p of all){expect(p.id.startsWith(`p${p.level}-`),p.id).toBe(true);for(const s of p.skillIds){expect(skills.has(s),`${p.id} ${s}`).toBe(true);expect(Number(s[1]),p.id).toBeLessThanOrEqual(p.level);}}
 });
 for(const [path,list] of Object.entries(files))it(`gives answers that a second method agrees with: ${path.slice(2,-3)}`,()=>{
  const check=checks[path.replace('.ts','.check.ts')];expect(check,path).toBeTruthy();
  for(const p of list)for(let seed=100;seed<112;seed++)for(let index=0;index<4;index++){
   const q=makeFrom(p,seed,index),name=`${p.id} seed ${seed} index ${index}: ${q.prompt}`;
   expect(makeFrom(p,seed,index),name).toEqual(q);expect(correctAnswer(q,q.answer),name).toBe(true);expect(responseReady(q,q.answer),name).toBe(true);
   expect(correctAnswer(q,String(check[p.id](seen(q)))),`${name} (answer ${q.answer})`).toBe(true);
   if(q.choices){expect(new Set(q.choices).size,name).toBe(q.choices.length);expect(q.choices.filter(c=>correctAnswer(q,c)),name).toHaveLength(1);}
   if(!q.requireSimplified)for(const wrong of Object.keys(q.mistakes??{}))expect(correctAnswer(q,wrong),`${name} mistake ${wrong}`).toBe(false);
   expect(clueLadder(q).length,name).toBeGreaterThan(0);expect(q.workedSteps!.length,name).toBeGreaterThan(1);expect(JSON.stringify(q),name).not.toMatch(/NaN|Infinity|undefined/);
   if(q.picture&&index===0&&seed<104)expect(renderToStaticMarkup(createElement(Picture,{model:q.picture})),name).not.toMatch(/NaN|undefined/);
  }
 },30000);
});
