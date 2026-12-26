import * as T from 'three';
import {barkOf,bush,fir,foliage,grow,type Grown} from '../../explore/trees';
import type {Tint} from './place';

/**
 * The trees and bushes of the open world (explore/trees.ts), grown in code, stand in for these models of the kit:
 * which kind, and how large next to the model it replaces.
 */
export const GROWN:Record<string,[kind:'round'|'tall'|'twist'|'fir'|'bush',size:number]>={CommonTree_1:['round',1],CommonTree_3:['tall',.95],CommonTree_5:['round',.88],TwistedTree_1:['twist',1.45],TwistedTree_3:['twist',1.3],Pine_2:['fir',.72],Pine_4:['fir',.98],Pine_5:['fir',.84],Bush_Common:['bush',.85],Bush_Common_Flowers:['bush',.75]};
const made=new Map<string,Grown>(),vec=(v:number[])=>`vec3(${v.map(n=>n.toFixed(3)).join()})`;
/** One tree as the planting wants it: meshes to draw close by, each with `userData.far`, a lighter shape for further off. */
export function grown(name:string,tint?:Tint):T.Mesh[]{const [kind,k]=GROWN[name],G=made.get(kind)??(()=>{const g=kind==='fir'?fir():kind==='bush'?bush():grow(kind);made.set(kind,g);return g;})(),out:T.Mesh[]=[];
 const leaf=foliage(kind==='fir'?'needle':kind==='bush'?'bush':'leaf');
 // Leaves of another colour keep their light and shade.
 if(tint){const before=leaf.onBeforeCompile,key=leaf.customProgramCacheKey();leaf.onBeforeCompile=(s,r)=>{before.call(leaf,s,r);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n{float l=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));diffuseColor.rgb=mix(${vec(tint.dark)},${vec(tint.light)},clamp(l*1.3,0.,1.));}`);};leaf.customProgramCacheKey=()=>key+vec(tint.light);}
 const add=(l:[T.BufferGeometry,T.BufferGeometry,T.BufferGeometry],m:T.Material)=>{m.userData.own=true;const o=new T.Mesh(l[0].clone().scale(k,k,k),m);o.userData.far=l[1].clone().scale(k,k,k);out.push(o);};
 if(G.bark)add(G.bark,barkOf());add(G.leaves,leaf);return out;}
export const forgetGrown=()=>made.clear();
