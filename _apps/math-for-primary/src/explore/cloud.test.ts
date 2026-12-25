import {expect,it} from 'vitest';
import {WorldCloud} from './cloud';
import {freshSave,type WorldSave} from './save';

const server=()=>{let rev=0,world:unknown=null;return {api:async(_:string,m='GET',b?:unknown)=>{if(m==='GET')return {rev,world};const q=b as {rev:number;world:unknown};if(q.rev!==rev)throw Object.assign(new Error('409'),{status:409,data:{rev,world}});world=JSON.parse(JSON.stringify(q.world));return {rev:++rev};},get:()=>world as WorldSave};};
const device=(s:ReturnType<typeof server>,w:WorldSave)=>{const d={w,c:null as unknown as WorldCloud};d.c=new WorldCloud(s.api,()=>d.w,n=>{d.w=n;});return d;};
it('joins the worlds of two devices without losing anything',async()=>{const s=server(),a=device(s,{...freshSave(0),gems:[1,2],pay:5,saved:10,at:{x:1,z:2,dir:0}}),b=device(s,{...freshSave(0),gems:[3],eggs:['bay'],saved:20});await a.c.open();await b.c.open();expect(b.w.gems).toEqual([1,2,3]);expect(b.w.pay).toBe(5);
 a.w={...a.w,album:['cow'],saved:30};await a.c.save();expect(a.w.gems).toEqual([1,2,3]);expect(a.w.eggs).toEqual(['bay']);await a.c.save();expect(s.get().album).toEqual(['cow']);expect(s.get().at).toBeNull();expect(a.w.at).toEqual({x:1,z:2,dir:0});});
it('stays on the device when the service does not know worlds',async()=>{let n=0;const w=freshSave(0),c=new WorldCloud(async()=>{n++;throw Object.assign(new Error('x'),{status:404});},()=>w,()=>{throw new Error('changed');});await c.open();await c.save();expect(n).toBe(1);});
