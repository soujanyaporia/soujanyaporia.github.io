import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import {FOUNDATION_ROWS} from '../foundationOwn';
import {clueLadder} from '../coach';
import {responseReady} from '../answerFormat';
import {correctAnswer,type Question} from '../generate';
import {Picture} from '../Picture';
import {nums} from './check';
import {FOUNDATION_IDS,FOUNDATION_PATTERNS} from './foundation';
import {makeFrom} from './define';

/** Works the answer out again from the words and the picture only. Fractions are compared as numbers. */
type N=number[];
const frac=(t:string)=>[...t.matchAll(/(?:(\d+) )?(\d+)\/(\d+)/g)].map(m=>Number(m[1]??0)+Number(m[2])/Number(m[3]));
const only=(from:number,to:number,ok:(x:number)=>boolean)=>{const all=[];for(let x=from;x<=to;x++)if(ok(x))all.push(x);if(all.length!==1)throw Error(all.length+' answers');return all[0];};
const round=(x:number,p:number)=>Number((Math.round(x*10**p+1e-7)/10**p).toFixed(p)),near=(a:number,b:number)=>Math.abs(a-b)<1e-7;
const checks:Record<string,(n:N,t:string,q:Question)=>number|string>={
 'f6-share-pizzas':n=>n[0]/n[1],'f6-division-match':(_,t,q)=>q.choices!.filter(c=>{const [a,b]=nums(c);return c.includes('÷')&&near(a/b,frac(t)[0]);})[0],'f6-division-as-fraction':n=>n[0]/n[1],'f6-ribbon-mixed':n=>n[0]/n[1],
 'f6-fraction-to-decimal':(_,t)=>frac(t)[0],'f6-mixed-to-decimal':(_,t)=>frac(t)[0],'f6-fraction-or-decimal':(_,t)=>{const f=t.match(/\d+\/\d+/)![0],d=t.match(/0\.\d+/)![0];return frac(f)[0]>Number(d)?f:d;},
 'f6-share-a-fraction':(n,t)=>frac(t)[0]/n[2],'f6-fraction-divided-by-whole':(n,t)=>frac(t)[0]/n[2],'f6-juice-into-glasses':(n,t)=>frac(t)[0]/n[2],
 'f6-cut-unit-pieces':n=>only(1,200,k=>k*n[1]===n[0]*n[2]),'f6-cups-of-flour':n=>only(1,200,k=>k*n[0]===n[2]*n[1]),'f6-fraction-divided-by-fraction':n=>n[0]*n[3]/n[1]/n[2],
 'f6-buy-several':n=>round(Array(n[1]).fill(n[0]).reduce((a,b)=>a+b,0),2),'f6-share-the-bill':n=>round(n[1]/n[0],2),'f6-packets-mass':n=>round(n[0]*n[1],2),'f6-divide-to-decimal':n=>n[0]/n[1],'f6-equal-bags':n=>n[0]/n[1],
 'f6-divide-and-round':n=>round(n[0]/n[1],n[2]),'f6-nearest-cent':n=>round(n[1]/n[0],2),'f6-round-a-product':n=>round(n[0]*n[1],1),
 'f6-out-of-a-hundred':n=>n[0],'f6-part-to-percent':n=>n[1]/n[0]*100,'f6-the-other-percent':n=>100-n[0],'f6-three-parts':(_,__,q)=>100-(q.picture as unknown as {rows:string[][]}).rows.slice(0,2).reduce((s,r)=>s+parseInt(r[1]),0),
 'f6-percent-of-people':n=>n[0]*n[1]/100,'f6-percent-the-rest':n=>n[0]*(100-n[1])/100,'f6-test-score':n=>n[0]*n[1]/100,'f6-discount-amount':n=>n[0]*n[1]/100,'f6-sale-price':n=>n[0]*(1-n[1]/100),'f6-gst-amount':n=>round(n[0]*.09,2),'f6-price-with-gst':n=>round(n[0]*1.09,2),
 'f6-interest-one-year':n=>n[0]*n[2]/100,'f6-money-after-interest':n=>n[0]*(100+n[2])/100,'f6-which-height':(_,__,q)=>{const a=(q.picture as unknown as {items:{k:string;right?:boolean}[]}).items.find(i=>i.k==='angle'&&i.right);return a?'CD':'';},
 'f6-triangle-sail':n=>n[0]*n[1]/2,'f6-house-shape':(_,__,q)=>shoelace(q),'f6-triangle-cut-out':(_,__,q)=>{const [w,h]=labels(q);return w*h/2;},
 'f6-water-in-tank':n=>n[0]*n[1]*n[3],'f6-fill-the-tank':n=>n[0]*n[1]*n[2]-n[0]*n[1]*n[3],'f6-half-full-tank':(n,t)=>n[0]*n[1]*n[2]*(/half/.test(t)?.5:.25),'f6-litres-to-cubes':n=>round(n[0]*1000,0),'f6-cubes-to-litres':n=>n[0]/1000,
 'f6-litres-and-ml':n=>JSON.stringify([String(Math.floor(n[0]/1000)),String(n[0]%1000)]),'f6-cups-from-jug':n=>only(1,100,k=>near(k*n[1],n[0]*1000)),'f6-angle-outside-triangle':n=>n[0]+n[1],'f6-corner-and-triangle':n=>90-n[0],
 'f6-pie-half-quarter':(n,t,q)=>{const s=slices(q),i=s.findIndex(x=>t.includes('chose '+x.name));return n[0]*s[i].turn/360;},'f6-pie-percent':(n,t,q)=>n[0]*slices(q).find(x=>t.includes('chose '+x.name))!.turn/360,
 'f6-pie-missing-percent':(_,t,q)=>slices(q).find(x=>t.includes('by '+x.name.toLowerCase()))!.turn/3.6,'f6-pie-compare':(n,t,q)=>{const s=slices(q),f=(w:string)=>s.find(x=>x.name.toLowerCase()===w)!.turn/360*n[0],m=t.match(/more (\w+) books than (\w+) books/)!;return f(m[1])-f(m[2]);},
 'f6-find-average':n=>n.slice(1).reduce((a,b)=>a+b,0)/n[0],'f6-total-from-average':n=>n[0]*n[1],'f6-how-many-from-average':n=>only(1,60,k=>k*n[1]===n[0]||k*n[2]===n[0]),'f6-missing-from-average':n=>only(1,200,x=>x+n[3]+n[4]===n[1]*3||x+n[2]+n[3]===n[1]*3),
 'f5-add-mixed':(_,t)=>frac(t).slice(0,2).reduce((a,b)=>a+b,0)||NaN,'f5-subtract-mixed':(_,t)=>frac(t)[0]-frac(t)[1],'f5-fraction-times-whole':(n,t)=>frac(t)[0]*n[2],'f5-part-of-a-group':(n,t)=>n[0]*frac(t)[0],'f5-improper-times-whole':(n,t)=>frac(t)[0]*n[2],
 'f5-fraction-of-fraction':(_,t)=>frac(t)[0]*frac(t)[1],'f5-part-of-what-is-left':(_,t)=>frac(t)[0]*frac(t)[1],'f5-proper-times-improper':(_,t)=>frac(t)[0]*frac(t)[1],'f5-missing-top':n=>only(1,100,x=>x*n[1]===n[0]*n[2]),'f5-missing-bottom':n=>only(1,100,x=>n[0]*x===n[1]*n[2]),
 'f5-decimal-to-fraction':n=>n[0],'f5-decimal-to-mixed':n=>n[0],'f5-hundredths-from-fraction':(_,t)=>frac(t)[0],'f5-price-of-one':n=>round(n[1]/n[0],2),'f5-how-many-each-minute':n=>n[0]/n[1],'f5-rate-total':n=>n[0]*n[1],
 'f5-to-24-hour':(_,t)=>{const m=t.match(/(\d+):(\d\d) p\.m\./)!;return `${Number(m[1])+12}:${m[2]}`;},'f5-from-24-hour':(_,t)=>{const m=t.match(/shows (\d+):(\d\d)/)!;return `${Number(m[1])-12}:${m[2]} p.m.`;},
 'f5-hours-and-minutes':(n,t)=>/How many minutes/.test(t)?n[0]*60+n[1]:JSON.stringify([String(Math.floor(n[0]/60)),String(n[0]%60)]),'f5-mental-add':n=>n[0]+n[1],'f5-mental-subtract':n=>n[0]-n[1],
 'f5-table-fact':(n,t)=>/□/.test(t)?n[1]/n[0]:/÷/.test(t)?n[0]/n[1]:n[0]*n[1],'f5-count-cubes':(_,__,q)=>{const n=(f:string)=>items(q).filter(i=>i.fill===f).length,front=n('a'),side=n('shade'),top=n('paper');return Math.round(Math.sqrt(front*side*top));},'f5-layers-of-cubes':n=>n[0]*n[1],'f5-cubes-to-add':(n,t)=>n[0]*n[1]*n[2]-n[0]*n[1]*(/bottom layer/.test(t)?1:n[3]),
 'f5-iso-edges':n=>only(1,20,h=>h*n[0]*n[1]===n[2]),'f5-iso-cube':n=>n[0]**3-n[1],'f5-straight-line-three':n=>180-n[0]-n[1],'f5-round-a-point':n=>360-n[0]-n[1],'f5-crossing-lines':(n,t)=>/next to/.test(t)?180-n[0]:n[0],'f5-split-right-angle':n=>90-n[0],'f5-equal-angles-on-line':n=>(180-n[0])/2,
 'f5-table-gap':(n,_,q)=>n[0]-(q.picture as unknown as {rows:string[][]}).rows.reduce((s,r)=>s+(Number(r[1])||0),0),'f5-table-from-facts':(n,_,q)=>n[0]+Number((q.picture as unknown as {rows:string[][]}).rows[0][1]),
};
type Item={k:string;fill?:string;t?:string;p?:[number,number][];from?:number;to?:number};
const items=(q:Question)=>(q.picture as unknown as {items:Item[]}).items;
const labels=(q:Question)=>items(q).filter(i=>i.k==='side').map(i=>parseInt(i.t!));
const shoelace=(q:Question)=>items(q).filter(i=>i.k==='poly').reduce((s,i)=>s+Math.abs(i.p!.reduce((a,[x,y],j)=>{const [u,v]=i.p![(j+1)%i.p!.length];return a+x*v-u*y;},0))/2,0);
const slices=(q:Question)=>{const s=items(q).filter(i=>i.k==='sector'),names=items(q).filter(i=>i.k==='text'&&!/%/.test(i.t!)).map(i=>i.t!);return s.map((x,i)=>({name:names[i],turn:x.to!-x.from!}));};
const fold=(t:string)=>t.replace(/(\d),(?=\d{3})/g,'$1');

describe('Foundation question types',()=>{
 it('names every type once, with real Foundation skills',()=>{
  expect(FOUNDATION_ROWS.map(r=>r.id).sort()).toEqual([...FOUNDATION_IDS].sort());expect(Object.keys(checks).sort()).toEqual([...FOUNDATION_IDS].sort());
  const skills=new Set(CURRICULUM_SKILLS.filter(s=>s.track==='foundation').map(s=>s.id));for(const r of FOUNDATION_ROWS)for(const s of r.skillIds)expect(skills.has(s),`${r.id} ${s}`).toBe(true);
 });
 for(const p of FOUNDATION_PATTERNS)it(`${p.id} is right, short and clear`,()=>{
  const shown=new Set<string>();
  for(let seed=100;seed<130;seed++)for(let index=0;index<4;index++){
   const q=makeFrom(p,seed,index),text=fold([...(q.context??[]),q.prompt].join(' ')),name=`${p.id} ${seed}/${index}: ${text} [${q.answer}]`;shown.add(text+JSON.stringify(q.picture??''));
   expect(correctAnswer(q,q.answer),name).toBe(true);expect(responseReady(q,q.answer),name).toBe(true);
   const again=checks[p.id](nums(text),text,q);if(typeof again==='number'){const m=/^(?:(\d+) )?(\d+)\/(\d+)$/.exec(q.answer),value=m?Number(m[1]??0)+Number(m[2])/Number(m[3]):Number(q.answer);expect(value,name).toBeCloseTo(again,6);}else expect(q.answer,name).toBe(again);
   if(q.choices){expect(new Set(q.choices).size,name).toBe(q.choices.length);expect(q.choices.filter(c=>correctAnswer(q,c)),name).toHaveLength(1);}
   for(const wrong of Object.keys(q.mistakes??{}))expect(correctAnswer(q,wrong),`${name} mistake ${wrong}`).toBe(false);
   expect(text.split(/\s+/).length,name).toBeLessThanOrEqual(42);expect(q.workedSteps!.length,name).toBeGreaterThan(1);expect(q.workedSteps!.length,name).toBeLessThanOrEqual(3);expect(clueLadder(q).length,name).toBeGreaterThan(0);
   expect(JSON.stringify(q),name).not.toMatch(/NaN|Infinity|undefined|\b1 (?:pizzas|parts|days|cups|cubes|units)\b/);
   if(q.picture&&index===0&&seed<106)expect(renderToStaticMarkup(createElement(Picture,{model:q.picture})),name).not.toMatch(/NaN|undefined/);
  }
  expect(shown.size,p.id).toBeGreaterThan(15);
 },60000);
});
