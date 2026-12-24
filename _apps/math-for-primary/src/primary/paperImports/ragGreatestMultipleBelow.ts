import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';

export const RAG_PATTERN = {
 id: 'p5-greatest-multiple-below-bound',
 level: 5,
 title: 'Multiples and groups around a bound',
 objective: 'Use whole-number division to find the greatest or least multiple next to a strict bound, or the number of full groups.',
 skillIds: ['P4.S.FACT.03', 'P3.S.MD.02'],
 canonicalPatternId: 'p5-greatest-multiple-below-bound',
};

type Variant = 'greatest-below' | 'greatest-multiplier' | 'full-groups' | 'least-above';
const VARIANTS: Variant[] = ['greatest-below', 'greatest-multiplier', 'full-groups', 'least-above'];
const NAMES = ['Mei', 'Ravi', 'Aisha', 'Ben', 'Chen', 'Dara'];

export function makeRagQuestion(seed: number, index = 0): Question {
 const r = new Rng(hashString(`${RAG_PATTERN.id}:${seed}:${index}`));
 const variant = VARIANTS[(Math.abs(Math.trunc(seed)) + index) % VARIANTS.length];
 const key = `${RAG_PATTERN.id}:${seed}:${index}`;
 const n = r.int(6, 12);
 const k = r.int(3, 12);
 const exact = r.chance(0.4);
 const leftover = exact ? 0 : r.int(1, n - 1);
 const bound = n * k + leftover;

 if (variant === 'greatest-below') {
  const multiplier = leftover === 0 ? k - 1 : k;
  const answer = n * multiplier;
  return {
   key,
   prompt: `Find the greatest multiple of ${n} that is less than ${bound}.`,
   answer: String(answer),
   hint: `Divide ${bound} by ${n}. Remember the answer must be less than ${bound}, not equal to it.`,
   explanation: `${n} × ${multiplier} = ${answer}, and the next multiple, ${n * (multiplier + 1)}, is not less than ${bound}. So the answer is ${answer}.`,
   workedSteps: [
    {text: `See how many groups of ${n} fit into ${bound}.`, equation: `${bound} ÷ ${n} = ${k} remainder ${leftover}`},
    leftover === 0
     ? {text: `${bound} is itself a multiple, but the answer must be less than it, so use one group fewer.`, equation: `${k} − 1 = ${multiplier}`}
     : {text: `The leftover shows that ${n} × ${k} is below ${bound} and the next multiple is above it.`, equation: `${n} × ${k} = ${n * k}`},
    {text: 'Multiply to find the multiple.', equation: `${n} × ${multiplier} = ${answer}`},
   ],
  };
 }

 if (variant === 'greatest-multiplier') {
  const multiplier = leftover === 0 ? k - 1 : k;
  return {
   key,
   prompt: `Find the greatest whole number that can replace the box so that ${n} × □ is less than ${bound}.`,
   display: `${n} × □ < ${bound}`,
   answer: String(multiplier),
   hint: `Find how many groups of ${n} fit into ${bound}. The product must be strictly less than ${bound}.`,
   explanation: `${n} × ${multiplier} = ${n * multiplier}, which is less than ${bound}. ${n} × ${multiplier + 1} = ${n * (multiplier + 1)}, which is not less than ${bound}.`,
   workedSteps: [
    {text: `Divide ${bound} by ${n}.`, equation: `${bound} ÷ ${n} = ${k} remainder ${leftover}`},
    leftover === 0
     ? {text: `${n} × ${k} equals ${bound}, which is not less than ${bound}, so use one fewer.`, equation: `${k} − 1 = ${multiplier}`}
     : {text: `${n} × ${k} is already less than ${bound}.`, equation: `${n} × ${k} = ${n * k}`},
    {text: 'Check the next whole number is too large.', equation: `${n} × ${multiplier + 1} = ${n * (multiplier + 1)} ≥ ${bound}`},
   ],
  };
 }

 if (variant === 'full-groups') {
  const total = n * k + r.int(1, n - 1);
  const name = r.pick(NAMES);
  const left = total - n * k;
  return {
   key,
   prompt: `${name} has ${total} stickers and puts them into groups of ${n}. How many groups are completely filled?`,
   answer: String(k),
   unit: 'groups',
   hint: `Divide ${total} by ${n}. Only whole groups count.`,
   explanation: `${total} ÷ ${n} = ${k} remainder ${left}. The ${left} left over cannot fill another group, so ${k} groups are full.`,
   workedSteps: [
    {text: `Share the stickers into groups of ${n}.`, equation: `${total} ÷ ${n} = ${k} remainder ${left}`},
    {text: 'Check that the full groups use that many stickers.', equation: `${n} × ${k} = ${n * k}`},
    {text: `The ${left} leftover stickers are fewer than ${n}, so they do not make another full group.`, equation: `${left} < ${n}`},
   ],
  };
 }

 const answer = n * (k + 1);
 return {
  key,
  prompt: `Find the smallest multiple of ${n} that is greater than ${bound}.`,
  answer: String(answer),
  hint: `Divide ${bound} by ${n}, then move to the next multiple above ${bound}. It must be greater, not equal.`,
  explanation: `${n} × ${k} = ${n * k}, which is not greater than ${bound}. The next multiple is ${n} × ${k + 1} = ${answer}.`,
  workedSteps: [
   {text: `See how many groups of ${n} fit into ${bound}.`, equation: `${bound} ÷ ${n} = ${k} remainder ${leftover}`},
   {text: `${n} × ${k} is not greater than ${bound}, so go up by one group.`, equation: `${k} + 1 = ${k + 1}`},
   {text: 'Multiply to find the multiple.', equation: `${n} × ${k + 1} = ${answer}`},
  ],
 };
}
