#!/usr/bin/env node
/** Lists every library file for the app: metadata (small, loaded with the catalogue) and generators (loaded with questions). */
import {createServer} from 'vite';import {readdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),dir=root+'/src/primary/library',regions=new Map();
const files=readdirSync(dir).filter(f=>/^p[1-6]-[a-z0-9-]+\.ts$/.test(f)).map(f=>f.slice(0,-3)).sort();
const s=await createServer({root,configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true,include:[]}});
const {makeFrom}=await s.ssrLoadModule('/src/primary/library/define.ts');
// Speed and tessellation left the primary syllabus, so those types stay in their files but never reach the app. They are listed in OFF-SYLLABUS.md.
const OFF=/\bspeeds?\b|\bkm\/h\b|\bk?m per (hour|minute|second)\b|\bc?m\/s\b|tessellat/i,OFF_IDS=new Set(['p6-rates5-round-track','p6-rates5-turn-back','p6-rates5-pool','p6-rates5-tunnel']),off=[];
const outside=p=>{if(OFF_IDS.has(p.id)||OFF.test(p.title+' '+p.objective))return true;let n=0;for(let seed=1;seed<=6;seed++){try{const q=makeFrom(p,seed*7919,seed%6);if(OFF.test([q.prompt,...(q.context??[])].join(' ')))n++;}catch{/* The checker reports types that cannot be made. */}}return n>=4;};
const wanted=new Set(),lists=[];for(const f of files){const all=(await s.ssrLoadModule(`/src/primary/library/${f}.ts`)).default,l=all.filter(p=>{const o=outside(p);if(o)off.push(p);return !o;});lists.push([f,l]);for(const p of l)p.from.forEach(b=>wanted.add(b));}await s.close();
writeFileSync(root+'/OFF-SYLLABUS.md',`# Question types left out of the app\n\nThese ${off.length} types come from older papers. Speed and tessellation are not in the current primary syllabus. Written by scripts/build-library.mjs.\n\n${off.map(p=>`- P${p.level}: ${p.title} (${p.id})`).join('\n')}\n`);
// Where each question type was seen. The scan is private and optional; known places are kept when it is absent.
const metaPath=dir+'/catalog.ts',old=existsSync(metaPath)?JSON.parse(readFileSync(metaPath,'utf8').match(/=(\[[\s\S]*\]);/)?.[1]??'[]'):[],known=new Map(old.map(p=>[p.id,p]));
for(let l=1;l<=6;l++){const p=`${root}/.generated/pattern-census-p${l}${l===6?'-root':''}/regions.jsonl`;if(existsSync(p))for(const line of readFileSync(p,'utf8').split('\n'))if(line){const r=JSON.parse(line);if(wanted.has(r.bankLine))regions.set(r.bankLine,r);}}
const rows=lists.flatMap(([,l])=>l.map(p=>{const r=p.from.map(b=>regions.get(b)).find(Boolean),k=known.get(p.id);
 return {id:p.id,level:p.level,title:p.title,objective:p.objective,skillIds:p.skillIds,family:p.family,paper:r?.paperId??k?.paper??'library',question:String(r?.questionNumber??k?.question??''),page:r?.pages?.[0]??k?.page??1};}));
writeFileSync(metaPath,`// Written by scripts/build-library.mjs. Do not edit.\nexport interface LibraryRow {id:string;level:number;title:string;objective:string;skillIds:string[];family:string;paper:string;question:string;page:number}\nexport const LIBRARY_ROWS:LibraryRow[]=[\n${rows.map(r=>JSON.stringify(r)).join(',\n')}\n];\n`);
writeFileSync(dir+'/all.ts',`// Written by scripts/build-library.mjs. Do not edit.\n${lists.map(([f],i)=>`import f${i} from './${f}';`).join('\n')}\nimport {makeFrom,type LibraryPattern} from './define';\nconst BY_ID=new Map<string,LibraryPattern>([${lists.map((_,i)=>`...f${i}`).join(',')}].map(p=>[p.id,p]));\nexport function makeLibraryQuestion(id:string,seed:number,index:number){const p=BY_ID.get(id);if(!p)throw Error(\`Unknown library pattern: \${id}\`);return makeFrom(p,seed,index);}\n`);
console.log(`${rows.length} question types in ${files.length} files:`,Object.entries(Object.groupBy(rows,r=>'P'+r.level)).map(([l,r])=>`${l} ${r.length}`).join(', '));
