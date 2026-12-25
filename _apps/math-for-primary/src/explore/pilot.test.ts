import {expect,it} from 'vitest';
import {Pilot,type Solid} from './pilot';
import {city,route,spotById,type P2} from './plan';

/** A very simple car: turns and speeds up a little like the real one, and never passes through anything. */
function drive(from:P2,to:P2,gap:number){const way=route(from,to),start=way[0],rocks:Solid[]=[];if(gap)for(let i=1;i<way.length;i++){const [ax,az]=way[i-1],[bx,bz]=way[i],l=Math.hypot(bx-ax,bz-az);for(let d=24;d<l-20;d+=gap){const side=[2.7,0,3.4,-1][rocks.length%4];rocks.push([ax+(bx-ax)*d/l+(bz-az)/l*side,az+(bz-az)*d/l-(bx-ax)/l*side,1.5,false]);}}
 const left=way.slice(1),p=new Pilot(start),me={x:start[0],z:start[1],dir:Math.atan2(left[0][0]-start[0],left[0][1]-start[1]),speed:0,wide:1.15,reach:1.1,foot:false};let t=0,jumps=0,hits=0;for(;t<240;t+=1/30){const o=p.steer(1/30,me,left,()=>rocks,()=>false);if(o.done)return {t,jumps,hits,far:0};if(o.jump){jumps++;[me.x,me.z,me.dir]=o.jump;me.speed=0;continue;}me.speed+=Math.max(-1,Math.min(.5,o.want*26-me.speed));me.dir+=Math.max(-1,Math.min(1,o.turn*2.1))*Math.min(1,Math.max(Math.abs(me.speed)/5.5,.3))*2.1/30*(me.speed<0?-1:1);const x=me.x+Math.sin(me.dir)*me.speed/30,z=me.z+Math.cos(me.dir)*me.speed/30,near=rocks.some(([a,b,r])=>[-1.1,1.1].some(k=>Math.hypot(x+Math.sin(me.dir)*k-a,z+Math.cos(me.dir)*k-b)<r+1.15));if(near){hits++;me.speed*=.2;}else{me.x=x;me.z=z;}}
 return {t,jumps,hits,far:Math.hypot(me.x-to[0],me.z-to[1])};}
const TRIPS=[['merlion','concert'],['bigben','bookshop'],['eiffel','artist'],['empire','station'],['camels','souk']] as const;
it('drives to every place on a free road',()=>{expect(city().streets.length).toBeGreaterThan(100);for(const [a,b] of TRIPS){const r=drive(spotById(a)!.door as P2,spotById(b)!.door as P2,0);expect(r.t,`${a} ${b}`).toBeLessThan(150);expect(r.jumps).toBe(0);}});
it('steers round things that stand in its lane',()=>{for(const [a,b] of TRIPS){const r=drive(spotById(a)!.door as P2,spotById(b)!.door as P2,46);expect(r.t,`${a} ${b} ${JSON.stringify(r)}`).toBeLessThan(230);expect(r.jumps).toBeLessThanOrEqual(2);}});
