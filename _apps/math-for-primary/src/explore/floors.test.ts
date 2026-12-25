import {describe,expect,it} from 'vitest';
import {MARKS} from './marks';
import {floored,stands} from './floors';
import {spotById} from './plan';

const here=(id:string,u:number,v:number)=>{const s=spotById(id)!,c=Math.cos(s.turn),q=Math.sin(s.turn);return stands(s,s.at[0]+u*c+v*q,s.at[1]-u*q+v*c);};
describe('the floor maps of the landmarks',()=>{
 it('are there for every coded landmark and leave the way to its door free',()=>{for(const id of Object.keys(MARKS)){const s=spotById(id)!;expect(floored(s),id).toBe(true);expect(stands(s,...s.door),id).toBe(false);}});
 it('let a child walk under the tower and through the spice market, but not through their walls',()=>{
  const through=(id:string,wide:number)=>{const r=Math.ceil(spotById(id)!.r),seen=new Set(['0,'+r]),todo=[[0,r]];while(todo.length){const [u,v]=todo.pop()!;if(v===-r)return true;for(const [a,b] of [[u+1,v],[u-1,v],[u,v+1],[u,v-1]])if(Math.abs(a)<=wide&&Math.abs(b)<=r&&!seen.has(`${a},${b}`)&&!here(id,a+.5,b+.5)){seen.add(`${a},${b}`);todo.push([a,b]);}}return false;};
  expect(through('eiffel',12)).toBe(true);expect(through('souk',8)).toBe(true);expect(through('louvre',3)).toBe(false);
  for(const [id,u,v] of [['eiffel',18,18],['souk',-8,6],['paul',0,0],['arch',0,0]] as [string,number,number][])expect(here(id,u,v),id).toBe(true);});
});
