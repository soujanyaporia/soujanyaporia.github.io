#!/usr/bin/env node
/** Every lesson with its title, big idea and slips: node scripts/list-lessons.mjs [prefix] */
import {createServer} from 'vite';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),s=await createServer({root,configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true,include:[]}});
const {LESSONS}=await s.ssrLoadModule('/src/teach/catalog.ts'),{VOICE}=await s.ssrLoadModule('/src/teach/voice.ts');for(const l of LESSONS)if(!process.argv[2]||l.id.startsWith(process.argv[2]))console.log([l.id,'P'+l.level,l.track,l.title,VOICE.get(l.id)?.idea??''].join(' | '));await s.close();
