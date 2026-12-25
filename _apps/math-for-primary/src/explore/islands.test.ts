import {createHash} from 'node:crypto';
import {existsSync,readdirSync,readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {FRIENDS} from './characters';
import {buildings} from './fill';
import {loadOf} from './jobs';
import {nameFor} from './names';
import {BELLS,keyOf,STORY} from './story';
import {cellAt,city,hidden,lift,onLand,PEAKS,peakNear,regionAt,roadLength,SEAM,nearestStreet,signSpot,spotById,spots,shore,HALF_X,HALF_Z,SOUTH} from './plan';
import {dash,met,nextRider,RIDERS} from './rivals';
import {SITES} from './sites';
import {comingUp,specials,WEEKENDS} from './special';
import {HOUSES,THINGS} from './things';
import {postsNear,setPosts,dropPosts} from './posts';

/** The land as it was before the islands. */
const OLD={nodes:1125,streets:1823,spots:103,gems:2635,chests:240,friends:48,sum:'739bea12ecf755b3349b1e9948f9d1224ccc128e'};
const ISLES=['country','volcano','bali','nusa','hawaii'] as const;
describe('the islands',()=>{
 it('came without moving anything a child has found on the old land',()=>{const c=city(),h=hidden(),cut=(n:number[][])=>n.map(p=>p.map(v=>Math.round(v*100)/100)),sum=createHash('sha1').update(JSON.stringify([cut(c.nodes.slice(0,OLD.nodes)),c.streets.slice(0,c.old).map(s=>[s.a,s.b]),spots().slice(0,OLD.spots).map(s=>[s.id,...cut([s.at])[0]]),cut(h.gems.slice(0,OLD.gems)),cut(h.chests.slice(0,OLD.chests)),cut(h.friends.slice(0,OLD.friends).map(f=>f.at)),cellAt(0,0),cellAt(900,-700)])).digest('hex');expect(c.old).toBe(OLD.streets);expect(sum).toBe(OLD.sum);});
 it('can all be reached by road, from place to place',()=>{for(const id of ['village','lava','heaven','rexcliff','resort']){const d=roadLength(spotById('merlion')!.door,spotById(id)!.door);expect(d,id).toBeGreaterThan(1500);expect(d,id).toBeLessThan(6500);}});
 it('have places on dry land, off the mountains, with models and something to carry',()=>{for(const k of ISLES){const l=spots().filter(s=>s.region===k);expect(l.length,k).toBeGreaterThan(6);for(const s of l){expect(onLand(...s.at,4),s.id).toBe(true);expect(peakNear(...s.at),s.id).toBeUndefined();expect(SITES[s.id],s.id).toBeTruthy();expect(loadOf(s.id).goods,s.id).not.toBe('parcels');for(const [m] of SITES[s.id].big)expect(existsSync(`public/models/creatures/${m}.bin.gz`),m).toBe(true);for(const [w] of SITES[s.id].things??[])expect(THINGS[w]||w==='shell',`${s.id} ${w}`).toBeTruthy();}}});
 it('have mountains without streets, and houses',()=>{const c=city();for(const s of c.streets.slice(c.old))for(const f of [0,.25,.5,.75,1]){const [ax,az]=c.nodes[s.a],[bx,bz]=c.nodes[s.b];expect(lift(ax+(bx-ax)*f,az+(bz-az)*f)).toBe(0);}for(const p of PEAKS)expect(regionAt(p.x,p.z)).toMatch(/country|volcano|bali|nusa|hawaii/);const h=buildings().filter(b=>b.z>SEAM);expect(h.length).toBeGreaterThan(500);for(const l of Object.values(HOUSES))for(const w of l!)expect(THINGS[w]).toBeTruthy();});
});
describe('riders',()=>{
 it('race to a place that is a good distance away',()=>{let n=0;for(let i=0;i<40;i++){const c=city(),s=c.streets[(i*53)%c.streets.length],d=dash(c.nodes[s.a],i,i+1);if(!d)continue;n++;expect(d.long).toBeGreaterThan(300);expect(d.long).toBeLessThan(1100);expect(d.rings.length).toBeGreaterThan(3);for(const t of d.turbo)expect(t).toBeLessThan(d.rings.length-1);}expect(n).toBeGreaterThan(24);});
 it('are met one after the other, new ones first',()=>{const n:Record<string,number>={};let last='';for(let i=0;i<10;i++){const r=nextRider(n,i,last);expect(n[`beat_${r.id}`]).toBeUndefined();n[`beat_${r.id}`]=1;last=r.id;}expect(met(n)).toBe(RIDERS.length);expect(nextRider(n,3,last).id).not.toBe(last);for(const r of RIDERS)expect(existsSync(`public/models/people/face/${r.look}.webp`),r.look).toBe(true);});
});
describe('twelve weekends',()=>{
 it('start tomorrow and fall on the right dates',()=>{expect(WEEKENDS.length).toBe(12);expect(new Set(WEEKENDS.map(w=>w.id)).size).toBe(12);const at=(d:string)=>specials(d).event?.id;expect(at('2026-12-26')).toBe('lights');expect(at('2026-12-27')).toBe('lights');expect(at('2026-12-28')).toBeUndefined();expect(at('2027-01-02')).toBe('newyear');expect(at('2027-02-06')).toBe('lunar');expect(at('2027-02-20')).toBe('lanternfest');expect(at('2027-03-14')).toBe('pi');expect(at('2027-03-20')).toBe('lights');for(const w of WEEKENDS)expect(spotById(w.place),w.place).toBeTruthy();});
 it('say what comes next',()=>{expect(comingUp('2026-12-25',2).map(q=>[q.event.id,q.inDays])).toEqual([['lights',1],['newyear',8]]);expect(comingUp('2026-12-27',1)[0]).toMatchObject({from:'2026-12-26',inDays:-1});});
});
describe('where one can go',()=>{
 it('has no invisible walls: whatever stops a rider as water is close to water one can see',()=>{const sea=(x:number,z:number)=>shore(x,z)<-.7,bad:string[]=[];for(let x=-HALF_X+40;x<HALF_X-40;x+=9)for(let z=-HALF_Z+40;z<SOUTH-40;z+=9){const s=shore(x,z);if(s>=2.6||s<-.7)continue;let near=false;for(const r of [3,6,9])for(let i=0;i<12&&!near;i++)near=sea(x+Math.cos(i*.5236)*r,z+Math.sin(i*.5236)*r);if(!near)bad.push(`${Math.round(x)},${Math.round(z)}`);}expect(bad.slice(0,12),`${bad.length} places`).toEqual([]);});
 it('puts no street sign on a road',()=>{const c=city();let n=0;for(let i=0;i<c.nodes.length;i++){const p=signSpot(i);if(!p)continue;n++;expect(nearestStreet(...p).d).toBeGreaterThan(8);}expect(n).toBeGreaterThan(700);});
 it('lets every street be driven, with a bridge wherever there is water',()=>{const c=city(),bad:string[]=[];for(const s of c.streets){const [ax,az]=c.nodes[s.a],[bx,bz]=c.nodes[s.b];if(s.bridge)continue;for(let k=1;k<20;k++){const x=ax+(bx-ax)*k/20,z=az+(bz-az)*k/20;if(shore(x,z)<1.4)bad.push(`${Math.round(x)},${Math.round(z)}`);}}expect(bad.slice(0,8),`${bad.length}`).toEqual([]);});
});
describe('small things',()=>{
 it('has every picture that a card asks for',()=>{const files=readdirSync('src/explore').filter(f=>/\.tsx?$/.test(f)&&!f.includes('.test.')),ids=files.flatMap(f=>[...readFileSync(`src/explore/${f}`,'utf8').matchAll(/portrait\('([\w-]+)'\)/g)].map(m=>m[1]));expect(ids).toContain('goldbell');for(const id of [...ids,...Object.values(FRIENDS).map(f=>f.id),'egg','chick'])expect(existsSync(`public/models/people/face/${id}.webp`)||existsSync(`public/models/creatures/face/${id}.webp`),id).toBe(true);});
 it('give everybody a name, and not the same one twice',()=>{const had:string[]=[];for(let i=0;i<8;i++){const n=nameFor('male_adult_07',i*7,had);expect(n).toMatch(/^[A-Z][a-z]+( [A-Z][a-z]+)?$/);expect(had).not.toContain(n);had.push(n);}});
 it('keep every story place real',()=>{expect(BELLS.length).toBe(10);for(const c of [...STORY,...BELLS])expect(spotById(c.place)?.region,c.place).toBe(c.region);expect(new Set([...STORY,...BELLS].map(keyOf)).size).toBe(22);});
 it('find solid things nearby',()=>{setPosts('t',[[10,10,.4],[500,500,1]]);expect(postsNear(12,9,5)).toEqual([[10,10,.4]]);dropPosts('t');expect(postsNear(12,9,5)).toEqual([]);});
});
