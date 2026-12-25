import {describe,expect,it} from 'vitest';
import {makeJob,PAPER,paperTry} from './jobs';
import {challenge,MONSTERS,whoComes} from './monsters';
import {loadPapers} from './papers';
import {rnd} from './plan';

describe('paper questions on the road',()=>{for(const key of ['1','2','3','4','5','6','5F','6F'])it(`has plenty for ${key}`,async()=>{await loadPapers(key);const {quick,story}=PAPER[key],r=rnd(7);if(process.env.SHOW){console.log(key,'quick',quick.length,'story',story.length);for(const [n,l] of [['Q',quick],['S',story]] as const)for(let i=0;i<9;i++){const t=l[Math.floor(r()*l.length)],q=t.make(Math.floor(r()*1e6));console.log(`  ${n} [${t.hard}] ${q?.prompt} -> ${q?.answer} | ${q?.wrong.join(' ; ')} | ${q?.hint}`);}}
  expect(story.length).toBeGreaterThan(12);for(const l of [quick,story])for(const t of l)for(let i=0;i<4;i++){const q=t.make(Math.floor(r()*1e7));if(!q)continue;expect(q.wrong,q.prompt).not.toContain(q.answer);expect(q.wrong.length,q.prompt).toBeGreaterThanOrEqual(2);expect(q.prompt,q.prompt).not.toMatch(/\b(undefined|NaN|figure|diagram|graph|below|shown)\b/i);}
  const level=Number(key[0]),track=key.endsWith('F')?'foundation' as const:'standard' as const;const a=makeJob('merlion',level,track,'medium',0),b=makeJob('merlion',level,track,'medium',1),c=makeJob('merlion',level,track,'medium',4);expect(a.title===b.title&&a.acts[0].kind===b.acts[0].kind).toBe(false);expect(JSON.stringify(a.acts)).not.toBe(JSON.stringify(c.acts));
  for(const m of MONSTERS){const one=challenge(m,level,track,1),two=challenge(m,level,track,2);expect(one.length).toBeGreaterThanOrEqual(m.trick==='hungry'?2:m.need);expect(one.map(q=>q.prompt)).not.toEqual(two.map(q=>q.prompt));for(const q of one)for(const x of q.right)expect(q.options).toContain(x);}
  expect(paperTry(key,'story',r,1)).not.toBeNull();},60000);
 it('sends all monsters everywhere, with changing puzzles',()=>{const r=rnd(3),who=new Set<string>(),how=new Set<string>();for(let i=0;i<400;i++){const m=whoComes('paris',{boulder:1},i%7,r);who.add(m.id);how.add(m.id+m.trick);}expect(who.size).toBe(MONSTERS.length);expect(how.size).toBeGreaterThan(25);});
});
