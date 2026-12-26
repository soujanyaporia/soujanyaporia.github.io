import {describe,expect,it} from 'vitest';
import type * as T from 'three';
import {palm} from './palms';
import {bush,fir,grow,SPECIES} from './trees';
import {fernClump,flowerBed} from './blooms';

/** Every plant: no broken normals or points, and fewer triangles further off. */
const tris=(g:T.BufferGeometry)=>(g.index?g.index.count:g.attributes.position.count)/3;
function sound(g:T.BufferGeometry){const n=g.attributes.normal,p=g.attributes.position;let bad=0;for(let i=0;i<n.count;i++){const l=Math.hypot(n.getX(i),n.getY(i),n.getZ(i));if(!(l>.5&&l<1.5))bad++;if(![p.getX(i),p.getY(i),p.getZ(i)].every(Number.isFinite))bad++;}if(g.index)for(const i of g.index.array)if(i>=p.count)bad++;return bad;}
const kinds:Record<string,()=>{bark:T.BufferGeometry[]|null;leaves:T.BufferGeometry[]}>={palm,bush,fir,...Object.fromEntries(SPECIES.map(n=>[n,()=>grow(n)])),flowers:()=>({bark:null,leaves:[...flowerBed()]}),ferns:()=>({bark:null,leaves:[...fernClump()]})};
describe('plants',()=>{for(const [name,make] of Object.entries(kinds))it(name,()=>{const t=make(),all=[...(t.bark??[]),...t.leaves];for(const g of all)expect(sound(g)).toBe(0);const sum=(i:number)=>tris(t.leaves[i])+(t.bark?tris(t.bark[i]):0);console.log(name,[0,1,2].map(sum));expect(sum(1)).toBeLessThan(sum(0));expect(sum(2)).toBeLessThan(sum(1));});});
