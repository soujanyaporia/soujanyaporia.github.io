import {describe,expect,it} from 'vitest';
import {tallTrail,trailPath,wideTrail} from './trail';
describe('The trail',()=>{
 for(let n=1;n<=16;n++)it(`keeps ${n} stops and the find apart and inside the picture`,()=>{
  const wide=wideTrail(n),tall=tallTrail(n),height=(n+1)*128;
  expect(wide).toHaveLength(n+1);expect(tall).toHaveLength(n+1);
  for(const p of [...wide,...tall]){expect(p.x).toBeGreaterThanOrEqual(8);expect(p.x).toBeLessThanOrEqual(92);expect(p.y).toBeLessThan(97);}
  expect(Math.min(...wide.map(p=>p.y))*5.2).toBeGreaterThan(120); // clear of the title
  expect(tall[0].y*height/100).toBeGreaterThan(60);
  // on a 1100 × 520 picture two stops never touch, and on a phone each one has its own row
  for(let i=0;i<wide.length;i++)for(let j=0;j<i;j++)expect(Math.hypot((wide[i].x-wide[j].x)*11,(wide[i].y-wide[j].y)*5.2)).toBeGreaterThan(n>13?90:110);
  for(let i=1;i<tall.length;i++)expect((tall[i].y-tall[i-1].y)*height/100).toBeGreaterThan(90);
  expect(trailPath(wide)).not.toMatch(/NaN|undefined/);
 });
});
