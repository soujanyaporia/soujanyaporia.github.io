import {describe,expect,it} from 'vitest';
import {Orbit,VIEWS} from './orbit';
import {frame,gazeFor} from './lens';

/** Where a point stands on the screen, from 0 (bottom) to 1 (top): `ahead` of the ride, at this height. */
const onScreen=(f:ReturnType<typeof frame>,ahead:number,high:number)=>.5+Math.tan(Math.atan2(high-f.up,f.back+ahead)-f.pitch)/Math.tan(f.fov*Math.PI/360)/2;
describe('what fits in the picture',()=>{
 for(const ride of ['foot','bike','car'] as const)it(`${ride}: the ride stays in the lower part and the sky gets room`,()=>{for(const portrait of [false,true])for(const gaze of [0,.42,1]){const f=frame(ride,portrait,1,0,gaze),long=ride==='car'?2.3:.9;expect(onScreen(f,-long,0)).toBeGreaterThan(.02);expect(onScreen(f,0,1.3)).toBeLessThan(.55);expect(onScreen(f,1e4,0)).toBeLessThan(.56);}});
 it('shows a tower of 60 metres across the square, which the old camera cut off',()=>{expect(onScreen(frame('car',false),90,60)).toBeLessThan(1.03);const top=Math.atan2(100,90);expect(gazeFor(top,false,0)).toBe(1);expect(onScreen(frame('car',false,1,0,1),90,80)).toBeLessThan(1);});
 it('looks up less while driving, and not at all where nothing is tall',()=>{expect(gazeFor(1,false,12)).toBeLessThan(.5);expect(gazeFor(.2,false,0)).toBe(0);});
});
describe('the camera the child can move',()=>{
 it('V goes through every view and back to the first',()=>{const o=new Orbit(),seen:string[]=[];o.onView=v=>seen.push(v.name);for(let i=0;i<VIEWS.length;i++)o.next();expect(seen).toEqual([...VIEWS.slice(1),VIEWS[0]].map(v=>v.name));expect(o.view).toBe(0);});
 it('street level is one of the views',()=>{const o=new Orbit();while(!o.street)o.next();expect(VIEWS[o.view].name).toBe('Street level');});
 it('stays within what can be seen, nor too near or too far',()=>{const o=new Orbit();o.scale(1e5);expect(o.zoom).toBeLessThanOrEqual(5.5);o.scale(1e-9);expect(o.zoom).toBeGreaterThanOrEqual(.5);for(const dy of [1e5,-1e6]){o.turn(0,dy);for(const ride of ['foot','bike','car','bus','train'] as const)for(const portrait of [true,false]){const f=frame(ride,portrait,o.zoom,o.pitch,1);expect(f.up).toBeGreaterThan(.3);expect(Math.abs(f.pitch)).toBeLessThan(1.35);}}});
 it('sways a little once nobody drives, and stops when the child drives off',()=>{const o=new Orbit();for(let i=0;i<60*4;i++)o.step(1/60,0);expect(o.sway).toBeCloseTo(0);let far=0;for(let i=0;i<60*30;i++){o.step(1/60,0);far=Math.max(far,Math.abs(o.sway));}expect(far).toBeGreaterThan(.1);expect(far).toBeLessThan(.3);for(let i=0;i<60*3;i++)o.step(1/60,9);expect(Math.abs(o.sway)).toBeLessThan(.01);});
 it('stays where the child turned it while the car stands, and swings back behind once it drives off',()=>{const o=new Orbit();o.turn(-200,0);const y=o.yaw;for(let i=0;i<120;i++)o.step(1/60,0);expect(o.yaw).toBeCloseTo(y);for(let i=0;i<300;i++)o.step(1/60,12);expect(Math.abs(o.yaw)).toBeLessThan(.05);});
});
