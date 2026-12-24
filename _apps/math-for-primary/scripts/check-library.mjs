#!/usr/bin/env node
/**
 * Check paper-library question files. No model, no network, a few seconds.
 *   node scripts/check-library.mjs p6-circles            check one file (with p6-circles.check.ts)
 *   node scripts/check-library.mjs p6-circles --show 2   also print 2 questions per pattern
 *   node scripts/check-library.mjs p6-circles --sheet /tmp/sheet.html   write a page with every drawing
 *   node scripts/check-library.mjs --all
 */
import {createServer} from 'vite';import {readdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),dir=root+'/src/primary/library',args=process.argv.slice(2),opt=n=>{const i=args.indexOf(n);return i<0?undefined:args[i+1];};
const files=args[0]==='--all'?readdirSync(dir).filter(f=>/^p[1-6]-[a-z0-9-]+\.ts$/.test(f)).map(f=>f.slice(0,-3)):[args[0]],SEEDS=Number(opt('--seeds')??40);
// Several writers may check at once. Three slots keep this Mac usable; a slot left by a crashed run is reused.
import {mkdirSync,rmSync,statSync} from 'node:fs';import {tmpdir} from 'node:os';
let slot='';for(const began=Date.now();!slot;){for(const n of [1,2,3]){const d=`${tmpdir()}/check-library-slot-${n}`;try{if(Date.now()-statSync(d).mtimeMs>180000)rmSync(d,{recursive:true,force:true});}catch{/* free */}try{mkdirSync(d);slot=d;break;}catch{/* busy */}}if(!slot){if(Date.now()-began>100000)break;await new Promise(r=>setTimeout(r,700));}}
process.on('exit',()=>{if(slot)rmSync(slot,{recursive:true,force:true});});for(const e of ['SIGINT','SIGTERM'])process.on(e,()=>process.exit(1));
const s=await createServer({root,configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true,include:[]}});
const L=p=>s.ssrLoadModule(p),D=await L('/src/primary/library/define.ts'),G=await L('/src/primary/generate.ts'),A=await L('/src/primary/answerFormat.ts'),C=await L('/src/primary/coach.ts'),P=await L('/src/primary/Picture.tsx'),{renderToStaticMarkup}=(await import('react-dom/server')),{createElement}=(await import('react')).default,{CURRICULUM_SKILLS}=await L('/src/school/curriculum.ts');
const skill=new Set(CURRICULUM_SKILLS.map(k=>k.id)),numbers=t=>t.replace(/(\d),(?=\d{3})/g,'$1').match(/\d+(?:\.\d+)?(?:\/\d+)?/g)??[];
const ids=new Map();let failed=0,sheet='';
for(const file of files){
 const bad=new Map(),hit=(id,what,detail='')=>{const k=`${id}: ${what}`;if(!bad.has(k))bad.set(k,{n:0,detail:String(detail).slice(0,330)});bad.get(k).n++;};let list=[],check={};
 try{list=(await L(`/src/primary/library/${file}.ts`)).default;}catch(e){hit(file,'does not load',e.stack);}
 if(existsSync(`${dir}/${file}.check.ts`))check=(await L(`/src/primary/library/${file}.check.ts`)).default;else hit(file,'no .check.ts file');
 const src=readFileSync(`${dir}/${file}.ts`,'utf8');if(/Math\.random|Date\.now|new Date\(|fetch\(|import\(/.test(src))hit(file,'uses something random, timed or remote');
 if(/for\s*\(\s*;\s*;\s*\)|while\s*\(\s*(true|1)\s*\)|do\s*\{(?!m\.tick)/.test(src)){hit(file,'has an endless loop: use m.until(draw, ok) or for(;;m.tick()) or do{m.tick(); instead');list=[];}
 for(const p of list){const began=performance.now();
  const id=p.id;if(ids.has(id))hit(id,'id also used in '+ids.get(id));ids.set(id,file);
  if(!new RegExp(`^p${p.level}-[a-z0-9-]+$`).test(id)||!file.startsWith(`p${p.level}-`))hit(id,'id must start with the level');
  if(!p.title||p.title.length>64||!/[.]$/.test(p.objective))hit(id,'title (up to 64 letters) or objective (full sentence) missing');
  if(!p.skillIds.length||p.skillIds.some(k=>!skill.has(k)))hit(id,'unknown skill',p.skillIds);
  if(p.skillIds.some(k=>Number(k[1])>p.level))hit(id,'skill from a later year',p.skillIds);
  if(!check[id])hit(id,'no independent check');
  const prompts=new Set(),answers=new Set();
  for(let seed=0;seed<SEEDS;seed++)for(let index=0;index<4;index++){
   let q;try{q=D.makeFrom(p,seed,index);}catch(e){hit(id,'throws',`seed ${seed} index ${index} ${e.stack}`);continue;}
   const at=`seed ${seed} index ${index} | ${q.prompt} | answer ${q.answer}`,all=JSON.stringify(q),visible=[q.prompt,q.display??'',...(q.context??[])].join(' ');
   if(JSON.stringify(D.makeFrom(p,seed,index))!==all)hit(id,'not the same twice',at);
   if(/NaN|Infinity|undefined|\[object/.test(all))hit(id,'broken value',all.match(/.{0,60}(NaN|Infinity|undefined|\[object).{0,40}/)?.[0]);
   prompts.add(visible+JSON.stringify(q.picture??'')+(q.choices??[]).join());answers.add(q.answer);
   try{if(!G.correctAnswer(q,q.answer))hit(id,'its own answer is marked wrong',at);if(!A.responseReady(q,q.answer))hit(id,'its own answer cannot be submitted',at);}catch(e){hit(id,'answer throws',e.stack);}
   if(check[id]){let mine;try{const {answer,hint,hints,workedSteps,explanation,mistakes,proof,key,...seen}=q;mine=check[id](seen);if(!G.correctAnswer(q,String(mine)))hit(id,'independent check disagrees',`${at} | check got ${mine}`);}catch(e){hit(id,'independent check throws',at+' '+e.stack);}}
   if(q.choices){if(q.choices.length<2||new Set(q.choices).size!==q.choices.length)hit(id,'repeated or too few choices',q.choices);if(q.choices.filter(c=>G.correctAnswer(q,c)).length!==1)hit(id,'not exactly one right choice',at+' '+q.choices);}
   for(const w of Object.keys(q.mistakes??{}))if(G.correctAnswer(q,w)&&!q.requireSimplified)hit(id,'a listed mistake is actually right',at+' '+w);
   if(!q.workedSteps||q.workedSteps.length<2)hit(id,'needs at least 2 worked steps',at);
   if(!q.hints||q.hints.length!==2||q.hints[0]===q.hints[1])hit(id,'needs two different clues',at);
   const v=G.numberValue(q.answer);
   if(v!==null&&(v<0||(q.answer.split('.')[1]??'').length>3))hit(id,'awkward answer',at);
   const given=numbers(visible+' '+(q.picture?JSON.stringify(q.picture):''));
   if(v!==null&&!q.choices){if(q.hints?.some(h=>numbers(h).includes(q.answer))&&!given.includes(q.answer))hit(id,'a clue gives the answer',at+' '+q.hints);if(!JSON.stringify(q.workedSteps).replace(/(\d),(?=\d{3})/g,'$1').includes(q.answer))hit(id,'worked steps never reach the answer',at);}
   if(/(?<![\d,./])1 (?!(?:less|times|dollars and)\b)(?!is\b|as\b|gas\b|plus\b|minus\b|class\b|glass\b|across\b|has\b|was\b|litres\b)[a-z]+[^s\W]s\b(?! ?’)/.test(visible))hit(id,'check “1 things” wording',visible);
   if(/\$\d+\.\d(?!\d)/.test(visible+JSON.stringify(q.workedSteps)))hit(id,'money needs two decimals',at);
   if(visible.length>520)hit(id,'too much reading',visible.length);
   for(const pic of [q.picture,...(q.workedSteps??[]).map(w=>w.picture)].filter(Boolean)){let html='';try{html=renderToStaticMarkup(createElement(P.Picture,{model:pic}));}catch(e){hit(id,'picture throws',e.stack);continue;}
    if(!html||/NaN|Infinity/.test(html))hit(id,'picture broken',at);
    if(pic===q.picture&&pic.type==='figure'){
     const words=pic.items.flatMap(i=>i.t?[i.t]:[]);if(v!==null&&q.answer.length>1&&(numbers(words.join(' ')).includes(q.answer)||numbers(pic.label).includes(q.answer))&&!numbers(visible).includes(q.answer))hit(id,'the picture shows the answer',at+' '+words+' '+pic.label);
     if(seed<8)for(const i of pic.items)if(i.k==='angle'&&!i.right&&/^\d+(\.\d+)?°$/.test(i.t??'')){const d=(a,b)=>Math.atan2(a[1]-b[1],a[0]-b[0])*180/Math.PI;let z=Math.abs(d(i.a,i.at)-d(i.b,i.at));if(z>180)z=360-z;if(i.reflex)z=360-z;if(Math.abs(z-parseFloat(i.t))>1.5)hit(id,'angle is not drawn to its size',`${at} label ${i.t} drawn ${z.toFixed(1)}°`);}
    }
    if(opt('--sheet')&&pic===q.picture&&seed<2&&index<2)sheet+=`<section><b>${id}</b> <small>${seed}/${index}</small>${html}<p>${(q.context??[]).join(' ')} ${q.prompt}</p><p>= ${q.answer}</p></section>`;}
   if(C.clueLadder(q).length<1)hit(id,'no clue left after leak check',at);
   if(seed<Number(opt('--show')??0)&&index===0)console.log(`\n### ${id} — ${p.title}\n${(q.context??[]).join('\n')}\nQ: ${q.prompt}${q.display?`\n   ${q.display}`:''}${q.choices?`\n   ${q.choices.join(' | ')}`:''}${q.picture?`\n   [${q.picture.type}] ${q.picture.label??q.picture.caption??''}`:''}\nA: ${q.answer} ${q.unit??''}\nclues: ${q.hints?.join(' / ')}\n${(q.workedSteps??[]).map(w=>'  · '+w.text+(w.equation?'  '+w.equation:'')).join('\n')}\n${Object.entries(q.mistakes??{}).map(([k,t])=>`  ✗ ${k}: ${t}`).join('\n')}`);
  }
  if(performance.now()-began>6000)hit(id,'slow: the question or its check takes too long',`${Math.round((performance.now()-began)/SEEDS/4)} ms each`);
  if(prompts.size<24)hit(id,'too few different questions',`${prompts.size} in ${SEEDS*4}`);if(answers.size<2)hit(id,'always the same answer');
 }
 failed+=bad.size;console.log(`\n${bad.size?'✗':'✓'} ${file}: ${list.length} patterns, ${bad.size} problems`);for(const [k,b] of bad)console.log(`  ✗ ${k} (${b.n}×) ${b.detail}`);
}
if(opt('--sheet')){const css=readFileSync(dir+'/figure.css','utf8');writeFileSync(opt('--sheet'),`<!doctype html><meta charset=utf-8><style>${css} body{font:15px system-ui;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;margin:14px} section{border:1px solid #ccc;padding:10px} p{margin:.3em 0} svg{max-width:100%}</style>${sheet}`);}
await s.close();process.exit(failed?1:0);
