#!/usr/bin/env node
/** Save the list of paper topics for every year, so that the Papers page opens at once: node scripts/build-paper-topics.mjs. Run it after adding question types. */
import {createServer} from 'vite';import {existsSync,writeFileSync} from 'node:fs';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),file=`${root}/src/primary/paperTopics.json`;if(!existsSync(file))writeFileSync(file,'{}');
const s=await createServer({root,configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true,include:[]}}),{measurePaperTopics}=await s.ssrLoadModule('/src/primary/practicePaper.ts'),out={};
for(const level of [1,2,3,4,5,6])for(const track of level<5?['standard']:['standard','foundation'])out[`${level}:${track}`]=measurePaperTopics(level,track);
writeFileSync(file,JSON.stringify(out));console.log(Object.entries(out).map(([k,v])=>`${k} ${v.length}`).join(', '));await s.close();
