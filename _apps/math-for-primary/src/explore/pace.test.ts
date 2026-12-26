import {describe,expect,it} from 'vitest';
import {LOWEST,look,Pace} from './pace';

/** Feeds pictures for some seconds; gives the time at the end. */
const feed=(p:Pace,secs:number,dt:number,from=0,work=6,chip=0)=>{let t=from;for(let i=0;i<secs/dt;i++){t+=dt;p.frame(dt,work,chip,t);}return t;};

describe('the game steps down only under pressure',()=>{
 it('keeps everything while pictures come quickly',()=>{const p=new Pace();feed(p,60,1/60);expect(p.level).toBe(0);});
 it('a single slow moment changes nothing',()=>{const p=new Pace();let t=feed(p,10,1/60);t=feed(p,1,.03,t);feed(p,10,1/60,t);expect(p.level).toBe(0);});
 it('steps down when pictures stay slow, one step at a time',()=>{const p=new Pace();feed(p,3.1,.025);expect(p.level).toBe(1);feed(p,30,.025);expect(p.level).toBeGreaterThan(2);});
 it('steps down at once when pictures are very slow',()=>{const p=new Pace();feed(p,1.6,.045);expect(p.level).toBe(1);});
 it('climbs all the way back once the machine is free',()=>{const p=new Pace();let t=feed(p,20,.03);expect(p.level).toBeGreaterThan(3);t=feed(p,120,1/60,t);expect(p.level).toBe(0);});
 it('goes back down at once when a step it tries is too much, and waits longer before trying again',()=>{const p=new Pace();let t=feed(p,3.1,.025);t=feed(p,4.7,.025,t);expect(p.level).toBe(2);
  // Quick at step 2: it tries step 1, which turns out slow.
  t=feed(p,7.8,1/60,t);expect(p.level).toBe(1);t=feed(p,3.1,.025,t);expect(p.level).toBe(2);
  // Quick again, but step 1 is not tried before 40 seconds have passed.
  const failed=t;t=feed(p,30,1/60,t);expect(p.level).toBe(2);t=feed(p,15,1/60,t);expect(t-failed).toBeGreaterThan(40);expect(p.level).toBeLessThan(2);});
 it('a slow screen is not a slow machine: no step down when the game itself is quick',()=>{const p=new Pace();feed(p,30,.03,0,3,5);expect(p.level).toBe(0);});
 it('at thirty pictures a second, thirty is not slow',()=>{const p=new Pace();feed(p,120,.04);expect(p.level).toBe(LOWEST);const q=new Pace();q.level=7;feed(q,30,1/30,0,12);expect(q.level).toBe(7);});
});

describe('the steps',()=>{
 it('the top step is everything, the lowest caps the pictures',()=>{expect(look(0,false)).toMatchObject({res:1,corners:true,shadow:2048,mirror:true,cap:0});expect(look(LOWEST,false).cap).toBe(30);expect(look(LOWEST,false).res).toBeLessThan(.7);});
 it('each step gives up something',()=>{for(let l=1;l<=LOWEST;l++)expect(look(l,false)).not.toEqual(look(l-1,false));});
 it('small devices never get the costliest parts',()=>{for(let l=0;l<=LOWEST;l++){const q=look(l,true);expect(q.corners).toBe(false);expect(q.shadow).toBeLessThanOrEqual(1024);expect(q.mid).toBeLessThanOrEqual(150);}});
});
