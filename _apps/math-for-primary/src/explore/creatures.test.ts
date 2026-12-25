import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {describe,expect,it} from 'vitest';
import {VEHICLES} from './cars';
import {FRIENDS,isPerson} from './characters';
import {REAL} from './creatures';
import {MONSTERS} from './monsters';
import {rolled,smeared} from './motion';
import {makeJob,paced} from './jobs';
import {THINGS} from './things';
import {modelsOf} from './vehicles';

const at=(id:string)=>`public/models/creatures/${id}`,head=(id:string)=>{const b=gunzipSync(readFileSync(`${at(id)}.bin.gz`));return JSON.parse(b.subarray(4,4+b.readUInt32LE(0)).toString()) as {n:number;t:number;frames:number;size:number[];parts:{name:string;start:number;count:number;y?:number;r?:number}[]};};
describe('real models',()=>{
 it('are all there, with a picture',()=>{for(const id of new Set([...Object.values(REAL).flat(),...MONSTERS.map(m=>m.model),...Object.values(THINGS).map(t=>t.model),...modelsOf(...VEHICLES.map(v=>v.id)),'blackcab','saloon','tram','metro','eagle','pteranodon','trex','triceratops','stegosaurus','brachiosaurus'])){expect(existsSync(`${at(id)}.bin.gz`),id).toBe(true);expect(existsSync(`${at(id)}.webp`),id).toBe(true);}});
 it('stand with their wheels on the road',()=>{for(const id of modelsOf(...VEHICLES.map(v=>v.id))){const w=head(id).parts.filter(p=>p.r);expect(w.length,id).toBe(2);for(const p of w){expect(Math.abs(p.y!-p.r!),id).toBeLessThan(.03);expect(p.count,id).toBeGreaterThan(300);}}});
 it('have a light version of every street object',()=>{for(const [w,t] of Object.entries(THINGS)){if(t.model==='cactus'||t.model==='crab')continue;const far=head(t.model).parts.find(p=>p.name==='far');expect(far!.count/3,t.model).toBeLessThan(w.startsWith('house:')?8000:420);expect(far!.count,t.model).toBeGreaterThan(30);}});
 it('gives every friend a real face',()=>{for(const f of Object.values(FRIENDS))expect(isPerson(f.id)).toBe(true);});
});
describe('wheels',()=>{
 it('turn by exactly the distance the car moved, at every speed',()=>{for(const v of [-3,.2,4,14,28,40]){let a=0,d=0;for(let i=0;i<600;i++){a+=rolled(v,.35,1/60);d+=v/60;}expect(a*.35).toBeCloseTo(d,6);}});
 it('blur before single spokes would seem to turn backwards',()=>{expect(smeared(rolled(2.5,.35,1/60))).toBe(0);/* Five spokes stand 72 degrees apart: from 36 degrees in one picture they would seem to turn the wrong way. */for(const fps of [60,40,30])for(let v=0;v<40;v+=.5){const turn=rolled(v,.35,1/fps);if(turn>Math.PI/5)expect(smeared(turn)).toBe(1);}});
});
it('gives slow rides more time for a mission',()=>{const j=makeJob('merlion',3,'standard','easy');expect(paced(j,17).limit).toBeGreaterThan(j.limit);expect(paced(j,28).limit).toBe(j.limit);});
