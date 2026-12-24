#!/usr/bin/env node
/** Check the themed worlds and draw a sheet of every place: node scripts/check-journey.mjs [world] [--draft]   (free, a few seconds) */
import {createServer} from 'vite';import {renderToStaticMarkup} from 'react-dom/server';import React from 'react';import {mkdirSync,writeFileSync,readdirSync} from 'node:fs';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),args=process.argv.slice(2),draft=args.includes('--draft'),only=args.find(a=>!a.startsWith('--'));
const s=await createServer({root,configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true,include:[]}}),L=p=>s.ssrLoadModule(p);
const {lessonsForLevel}=await L('/src/teach/index.ts'),{PLACES,PIECES}=await L('/src/journey/types.ts'),{Scene,Token}=await L('/src/journey/Scene.tsx'),{placeIndex}=await L('/src/journey/themes.ts');
let bad=0;const hit=(w,m)=>{bad++;console.log(`  ✗ ${w}: ${m}`);},h=React.createElement;
const counts=[[1],[2],[3],[4],[5,'standard'],[5,'foundation'],[6,'standard'],[6,'foundation']].map(([n,t='standard'])=>{const c={};for(const l of lessonsForLevel(n,t)){const k=l.skillIds[0].split('.')[2]??'WN';c[k]=(c[k]??0)+1;}return [`P${n}${t[0]}`,Object.keys(c).length];});
console.log('topics per year',counts.map(c=>c.join(' ')).join(', '));const most=Math.max(...counts.map(c=>c[1]));if(most>PLACES)hit('all',`a year has ${most} topics but a world has ${PLACES} places`);
for(const [y,n] of counts){const seen=new Set(Array.from({length:n},(_,i)=>placeIndex(i,n,PLACES)));if(seen.size!==n)hit(y,'two topics share a place');}
mkdirSync(`${root}/.generated/journey`,{recursive:true});
for(const file of readdirSync(`${root}/src/journey/worlds`).filter(f=>/^\w+\.tsx$/.test(f)&&(!only||f===`${only}.tsx`))){
 const id=file.replace('.tsx',''),w=(await L(`/src/journey/worlds/${file}`)).default,names=new Set(),finds=new Set(),pics=new Set();let html='';
 if(!draft&&w.places.length!==PLACES)hit(id,`${w.places.length} places, not ${PLACES}`);
 for(const [i,p] of w.places.entries()){const at=`${id} ${i+1} ${p.name}`;
  if(!p.mark||p.tone?.length!==2)hit(at,'needs mark and two tones');if(p.pieces.length!==PIECES)hit(at,`${p.pieces.length} pieces, not ${PIECES}`);
  if(p.name.split(' ').length>4)hit(at,'the name is too long');if(p.line.split(/\s+/).length>14)hit(at,'the arrival line is too long');if(!/[.!?]$/.test(p.line)||!/[.!?]$/.test(p.find.fact))hit(at,'a sentence needs its full stop');
  if(p.find.fact.split(/\s+/).length>26)hit(at,'the fact is too long');for(const [set,v,what] of [[names,p.name,'name'],[finds,p.find.name,'find']]){if(set.has(v))hit(at,`uses the same ${what} twice: ${v}`);set.add(v);}
  try{const one=n=>renderToStaticMarkup(h(Scene,{place:p,shown:n,vehicle:w.vehicle}),{identifierPrefix:`p${i}n${n}`}),full=one(PIECES),empty=one(0),tok=a=>renderToStaticMarkup(h(Token,{art:a}));
   for(const m of [full,tok(p.find.art)]){if(/NaN|undefined|Infinity/.test(m))hit(at,'a drawing has a broken number');if(/<text|<image|href=|https?:|<style|<script/.test(m))hit(at,'drawings are shapes only: no text, images or links');}
   if(full.length>150000)hit(at,`very heavy drawing (${full.length} characters)`);const key=renderToStaticMarkup(p.back);if(pics.has(key))hit(at,'same scenery as another place');pics.add(key);
   for(const [k,x] of p.pieces.entries())if(renderToStaticMarkup(x).length<60)hit(at,`piece ${k+1} is empty`);
   html+=`<section><h3>${i+1}. ${p.name}</h3>${empty}${full}<div>${tok(p.find.art)}</div><p>${p.line}<br><b>${p.friend}</b> · ${p.mark} · <b>${p.find.name}</b>: ${p.find.fact}</p></section>`;
  }catch(e){hit(at,'does not draw: '+String(e.message).slice(0,160));}}
 writeFileSync(`${root}/.generated/journey/${id}.html`,`<!doctype html><meta charset=utf-8><style>body{font:13px system-ui;margin:10px;display:grid;grid-template-columns:repeat(2,1fr);gap:12px}h3{margin:0 0 4px}.scene{width:49%;margin-right:1%}.journey-token{display:inline-block;width:80px;height:80px;background:#0f1c2c;border-radius:8px}p{margin:4px 0}</style>${html}`);
 console.log(`${id}: ${w.places.length} places → .generated/journey/${id}.html`);
}
await s.close();console.log(bad?`✗ ${bad} problems`:'✓ 0 problems');process.exit(bad?1:0);
