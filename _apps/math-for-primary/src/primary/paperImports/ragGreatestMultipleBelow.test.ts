import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragGreatestMultipleBelow';

// Independent solver: reads only the visible prompt text, using search instead of division formulas.
function solve(prompt: string): {answer: number; kind: string; exactBound: boolean} {
 let m = /greatest multiple of (\d+) that is less than (\d+)/.exec(prompt);
 if (m) {
  const n = Number(m[1]), bound = Number(m[2]);
  let x = bound - 1;
  while (x % n !== 0) x--;
  return {answer: x, kind: 'greatest-below', exactBound: bound % n === 0};
 }
 m = /so that (\d+) × □ is less than (\d+)/.exec(prompt);
 if (m) {
  const n = Number(m[1]), bound = Number(m[2]);
  let k = 0;
  while (n * (k + 1) < bound) k++;
  return {answer: k, kind: 'greatest-multiplier', exactBound: bound % n === 0};
 }
 m = /has (\d+) stickers and puts them into groups of (\d+)/.exec(prompt);
 if (m) {
  let left = Number(m[1]);
  const n = Number(m[2]);
  let groups = 0;
  while (left >= n) {left -= n; groups++;}
  return {answer: groups, kind: 'full-groups', exactBound: false};
 }
 m = /smallest multiple of (\d+) that is greater than (\d+)/.exec(prompt);
 if (m) {
  const n = Number(m[1]), bound = Number(m[2]);
  let x = bound + 1;
  while (x % n !== 0) x++;
  return {answer: x, kind: 'least-above', exactBound: bound % n === 0};
 }
 throw new Error(`Unrecognised prompt: ${prompt}`);
}

describe('ragGreatestMultipleBelow', () => {
 it('has valid pattern metadata', () => {
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-greatest-multiple-below-bound');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
 });

 it('matches an independent solution across many seeds and indices', () => {
  const kinds = new Set<string>();
  let strictCases = 0;
  for (let seed = 1; seed <= 60; seed++) {
   for (let index = 0; index < 8; index++) {
    const q = makeRagQuestion(seed, index);
    const solved = solve(q.prompt);
    kinds.add(solved.kind);
    if (solved.exactBound && solved.kind !== 'least-above') strictCases++;
    expect(q.answer).toBe(String(solved.answer));
    expect(Number(q.answer)).toBeGreaterThan(0);
   }
  }
  expect(kinds.size).toBe(4);
  expect(strictCases).toBeGreaterThan(10);
 });

 it('is deterministic and gives each index a distinct key', () => {
  expect(makeRagQuestion(7, 3)).toEqual(makeRagQuestion(7, 3));
  const keys = new Set(Array.from({length: 8}, (_, i) => makeRagQuestion(7, i).key));
  expect(keys.size).toBe(8);
 });

 it('treats an exact-multiple bound strictly', () => {
  let checked = 0;
  for (let seed = 1; seed <= 80 && checked < 5; seed++) {
   const q = makeRagQuestion(seed, 0);
   const m = /greatest multiple of (\d+) that is less than (\d+)/.exec(q.prompt);
   if (m && Number(m[2]) % Number(m[1]) === 0) {
    expect(Number(q.answer)).toBeLessThan(Number(m[2]));
    expect(Number(q.answer)).toBe(Number(m[2]) - Number(m[1]));
    checked++;
   }
  }
  expect(checked).toBeGreaterThan(0);
 });

 it('includes a hint, explanation and worked steps', () => {
  for (let index = 0; index < 8; index++) {
   const q = makeRagQuestion(11, index);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation.length).toBeGreaterThan(10);
   expect(q.workedSteps?.length).toBeGreaterThanOrEqual(3);
   expect(q.picture).toBeUndefined();
  }
 });
});
