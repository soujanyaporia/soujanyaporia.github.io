/**
 * List the sentences the demonstrations need a voice for: node scripts/plan-demo-voices.mjs
 * First every sentence of the fixed examples (“Watch one like this”), so those are voiced from start to end. Then the
 * sentences that come back again and again in other questions. Numbers that change each time stay captions. Then run scripts/record-demo-voices.py.
 */
import {createServer} from 'vite';import {writeFileSync} from 'node:fs';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),N=8,OFTEN=4;
const s=await createServer({root,configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true,include:[]}});
const L=p=>s.ssrLoadModule(p),{ACTIVITIES}=await L('/src/primary/catalog.ts'),{makeQuestion}=await L('/src/primary/generate.ts'),{buildDemo}=await L('/src/demo/scenes.ts'),{fixedExamples}=await L('/src/demo/similar.ts'),{narrationKey,speechText}=await L('/src/lib/speechText.ts');
const seen=new Map(),fixed=new Set();let screens=0;
for(const a of ACTIVITIES)if(a.kind!=='daily'&&a.parameter!=='mixed')for(const e of fixedExamples(a))for(const x of buildDemo(e.question).scenes)fixed.add(x.say);
ACTIVITIES.filter(a=>a.kind!=='daily'&&a.parameter!=='mixed').forEach((a,i)=>{for(let k=0;k<N;k++)for(const x of buildDemo(makeQuestion(a,9000+k*7919+i,k)).scenes){screens++;seen.set(x.say,(seen.get(x.say)??0)+1);}});
const kept=[...seen].filter(([t,n])=>n>=(/\d/.test(t)?6:OFTEN)).sort((a,b)=>b[1]-a[1]),list=[...new Map([...fixed,...kept.map(([t])=>t)].map(t=>[narrationKey(t),speechText(t)]))].map(([id,text])=>({id,text}));
writeFileSync(resolve(root,'.generated/demo-voice.json'),JSON.stringify(list,null,1));
console.log(`${fixed.size} sentences voice every fixed example. ${list.length} in all cover ${(100*kept.reduce((a,[,n])=>a+n,0)/screens).toFixed(0)}% of ${screens} screens`);await s.close();process.exit(0);
