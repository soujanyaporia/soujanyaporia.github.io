#!/usr/bin/env node
/** What the app knows about a lesson, for its writer: node scripts/flow-notes.mjs <id> [more ids] */
import {createServer} from 'vite';import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),dir=`${root}/.generated/flow-notes`,all=process.argv.includes('--all');
// The notes are written once for every lesson, then simply read.
if(!all&&existsSync(dir)){for(const id of process.argv.slice(2)){const f=`${dir}/${id}.txt`;console.log(existsSync(f)?readFileSync(f,'utf8'):`No lesson ${id}`);}process.exit(0);}
const s=await createServer({root,configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true,include:[]}}),L=p=>s.ssrLoadModule(p);
const {LESSONS}=await L('/src/teach/catalog.ts'),{VOICE}=await L('/src/teach/voice.ts'),{ownLesson}=await L('/src/teach/own/index.ts');
mkdirSync(dir,{recursive:true});for(const id of LESSONS.map(l=>l.id)){const out=[],console={log:t=>out.push(t)};const l=LESSONS.find(x=>x.id===id);if(!l){console.log('No lesson',id);continue;}const p=l.stages.find(x=>x.kind==='practice'),o=ownLesson(id);console.log(`\n## ${id} (P${l.level} ${l.track}) ${l.title}\nIdea: ${VOICE.get(id)?.idea??''}\nObjectives: ${l.objectives.join(' / ')}\nCan do: ${l.canDo.join(' / ')}\nSlips: ${l.misconceptions.map(m=>`${m.name} → ${m.fix}`).join(' / ')}`);if(o?.play)console.log('Older hands-on rounds: '+o.play.map(r=>r.ask).join(' / '));if(o?.trap)console.log('Older trap: '+JSON.stringify(o.trap).slice(0,260));
 const g=p?.gen??l.stages.find(x=>x.gen)?.gen;if(g)console.log('Practice: '+[0,1,2,3,4,5].map(i=>{try{const q=g(11+i*7,i);return `${q.prompt}${q.display?' ['+q.display+']':''} → ${q.answer}`;}catch{return '';}}).filter(Boolean).join(' | '));writeFileSync(`${dir}/${id}.txt`,out.join('\n'));}
await s.close();
