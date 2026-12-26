import * as T from 'three';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,shining} from '../stuff';
import {bush,foliage} from '../trees';
import {flowerBed,petalsOf} from '../blooms';
import {many,noise,spot,turned,vapour} from './turned';
import {crafted,planks} from './homes-parts';
import {TAU,timber,blossom,flames,frangiTuft,ground,grove,hip,lava,lavaWall,mound,straw,tiki} from './islands-kit';

/**
 * The Luau Garden: a lawn for a feast. A stage of koa under a thatched roof with drums and garlands, long tables with leaf runners
 * and benches either side of a grass aisle, strings of lamps on tall poles, a ring of torches, the earth oven (imu) steaming under
 * its leaves, and a thatched buffet. Front looks to +z; metres.
 */
export function luau():Moving{const g=new T.Group(),turf=new Mason(),koa=timber(),deck=timber(),stone=new Mason(),rock=new Mason(),thatch=new Mason(),cane=new Mason(),pot=new Mason(),wire=new Mason(),skin=new Mason(),leaf=new Mason(),cloth=new Mason(),torches:T.Matrix4[]=[],bulbs:T.Matrix4[]=[],plates:T.Matrix4[]=[],cups:T.Matrix4[]=[],posies:T.Matrix4[]=[],lei:T.Matrix4[]=[],fruit:{m:T.Matrix4;c:string}[]=[];
 ground(turf,18.2,(x,z)=>.04+.04*noise(x*.3,z*.3,2),{nr:16,na:90});
 // ---- The stage: a deck of koa on a foot of lava stone, steps, a roof of thatch on six posts, a screen of bamboo behind.
 const SZ=-10.4,SW=4.6,SD=2.3,SH=.72;stone.box(0,SH/2-.04,SZ,SW*2,SH-.08,SD*2);for(let i=0;i<Math.round(SW*2/.15);i++)deck.box(-SW+.075+i*.15,SH-.02,SZ,.14,.04,SD*2+.1);koa.box(0,SH-.1,SZ+SD+.05,SW*2+.1,.12,.1);for(const [k,h] of [[0,.48],[1,.24]] as const)stone.box(0,h/2,SZ+SD+.3+k*.36,3.2,h,.36);
 for(const x of [-SW+.2,0,SW-.2])for(const z of [SZ-SD+.2,SZ+SD-.2]){if(!x&&z>SZ)continue;koa.rod([x,SH,z],[x,SH+3,z],.12,10,.1);}for(const z of [SZ-SD+.2,SZ+SD-.2])koa.box(0,SH+3.05,z,SW*2+.4,.24,.24);for(const x of [-SW+.2,0,SW-.2])koa.box(x,SH+3.05,SZ,.22,.22,SD*2);hip(thatch,0,SZ,SH+3.17,SW+1.1,SD+1.1,2.6,{thick:.3});
 for(let i=0;i<88;i++){const x=-SW+.3+i*(SW*2-.6)/87;cane.rod([x,SH,SZ-SD+.08],[x,SH+3-.05,SZ-SD+.08],.045,7);}for(const y of [SH+.9,SH+2.2])cane.rod([-SW+.2,y,SZ-SD+.16],[SW-.2,y,SZ-SD+.16],.03,6);
 // Drums of carved wood with skins laced on, and stools for the players.
 for(const [x,z,k] of [[-2.6,SZ-.9,1],[-1.8,SZ-1.2,.8],[2.4,SZ-1,1.1]] as const){turned(koa,[[.16,SH],[.2,SH+.12],[.13,SH+.34],[.14,SH+.4],[.24,SH+.62],[.25,SH+.9*k]].map(([r,y])=>[r*k,y] as [number,number]),{x,z,sides:20});turned(skin,[[.255*k,SH+.9*k],[.0,SH+.92*k]],{x,z,sides:20});for(let i=0;i<10;i++){const a=i/10*TAU;wire.rod([x+Math.cos(a)*.25*k,SH+.88*k,z+Math.sin(a)*.25*k],[x+Math.cos(a+.3)*.2*k,SH+.42,z+Math.sin(a+.3)*.2*k],.006,3);}}
 for(const x of [-.6,.6]){koa.box(x,SH+.22,SZ-.6,.4,.04,.4);for(const a of [-1,1])for(const b of [-1,1])koa.box(x+a*.16,SH+.1,SZ-.6+b*.16,.04,.2,.04);}
 // Garlands of frangipani hang in swags along the front beam.
 for(let i=0;i<=60;i++){const u=i/60,x=-SW+.2+(SW*2-.4)*u,sag=.35*Math.sin(((u*4)%1)*Math.PI);lei.push(spot(x,SH+2.88-sag,SZ+SD-.08,.5,i*1.3,Math.PI/2+.4));}
 // ---- Long tables with leaf runners, plates, cups and posies, benches either side, two blocks beside the aisle.
 const tables:[number,number][]=[];for(const e of [-1,1])for(const x of [3.4,7,10.6])for(const z of [-1.2,3.8])tables.push([e*x,z]);
 for(const [x,z] of tables){const L=4,W=.95;koa.box(x,.76,z,W,.06,L);for(const k of [-1,1]){koa.box(x,.38,z+k*(L/2-.4),.08,.72,.08);koa.box(x,.08,z+k*(L/2-.4),W-.1,.08,.12);}koa.box(x,.42,z,.08,.08,L-.8);
  for(const s of [-1,1]){koa.box(x+s*.8,.44,z,.32,.05,L-.2);for(const k of [-1,1])koa.box(x+s*.8,.21,z+k*(L/2-.5),.06,.42,.28);}leaf.quad([x-.22,.795,z+L/2-.05],[x+.22,.795,z+L/2-.05],[x+.22,.795,z-L/2+.05],[x-.22,.795,z-L/2+.05],[0,0,.44,L]);
  for(let i=0;i<5;i++)for(const s of [-1,1]){const zz=z-L/2+.4+i*.8;plates.push(spot(x+s*.32,.79,zz,1));cups.push(spot(x+s*.25,.79,zz+.28,1));}for(const k of [-1,0,1])posies.push(spot(x,.8,z+k*1.2,.32,k));}
 // ---- Strings of lamps on tall koa poles, crossing over the tables.
 const poles:V3[]=[[-12.6,0,-4.2],[12.6,0,-4.2],[-12.6,0,9.8],[12.6,0,9.8],[-1.6,0,13.6],[1.6,0,13.6]];for(const p of poles){koa.rod(p,[p[0],4.6,p[2]],.09,8,.07);stone.box(p[0],.12,p[2],.5,.24,.5);}
 for(const [a,b] of [[0,1],[2,3],[0,3],[1,2],[2,4],[3,5]] as const){const A=poles[a],B=poles[b],n=Math.round(Math.hypot(B[0]-A[0],B[2]-A[2])/.65),P=(k:number):V3=>[A[0]+(B[0]-A[0])*k,4.45-1.1*Math.sin(k*Math.PI)*(b>3?.4:1),A[2]+(B[2]-A[2])*k];for(let i=0;i<n;i++){wire.rod(P(i/n),P((i+1)/n),.008,3);if(i)bulbs.push(spot(...P(i/n),1));}}
 // ---- The earth oven: a ring of lava stones, a low mound under banana leaves and sacking, steam rising from it.
 {const x=11,z=-9.4;for(let i=0;i<16;i++){const a=i/16*TAU;mound(rock,x+Math.cos(a)*1.9,z+Math.sin(a)*1.5,.34,.3,.26,i*7,{nu:6,nv:10});}cloth.sheet(8,32,(i,j)=>{const r=i/8*1.6,a=-j/32*TAU;return [x+Math.cos(a)*r,.05+.5*Math.cos(i/8*Math.PI/2)**1.5+.03*noise(i,j*.5,1),z+Math.sin(a)*r*.8];},(i,j)=>[j/32*7,i*.2]);
  for(let i=0;i<7;i++){const a=i/7*TAU+.3;leaf.sheet(6,2,(u,v)=>{const k=u/6,w=.28*Math.sin(Math.min(1,k*1.05)*Math.PI)*(v-1),r=.2+1.45*k;return [x+Math.cos(a)*r-Math.sin(a)*w,.06+.52*Math.cos(Math.min(1,r/1.6)*Math.PI/2)**1.5+.03,z+(Math.sin(a)*r+Math.cos(a)*w)*.8];},(u,v)=>[u/6,v/2]);}}
 const steam=vapour(Array.from({length:14},(_,i)=>({from:[11+Math.cos(i*2.4)*.7,.5,-9.4+Math.sin(i*2.4)*.5] as V3,drift:[.08,.55,.05] as V3,size:.35,grow:1.2,life:4+(i%3)*.8})),{thick:.22,color:'#eef0ee'});g.add(steam.mesh);
 // ---- The buffet: a thatched shelter with a long counter, dishes and fruit.
 {const x=-11.2,z=-7.6;for(const a of [-1,1])for(const b of [-1,1])koa.rod([x+a*2.4,.04,z+b*1.5],[x+a*2.4,2.7,z+b*1.5],.11,10,.09);for(const b of [-1,1])koa.box(x,2.75,z+b*1.5,5.2,.2,.22);hip(thatch,x,z,2.85,3.4,2.3,2.2,{thick:.26});koa.box(x,.85,z+.3,4.2,.08,.9);stone.box(x,.42,z+.3,4,.82,.7);
  for(let i=0;i<6;i++){const xx=x-1.7+i*.68;turned(pot,[[.0,.9],[.2,.9],[.24,.98],[.26,1.02]],{x:xx,z:z+.3,sides:18});for(let k=0;k<5;k++)fruit.push({m:spot(xx+Math.cos(k*2.4+i)*.1,1.0,z+.3+Math.sin(k*2.4+i)*.1,.07),c:['#e8b23a','#d9442f','#7aa83a','#f2d36b','#c46a2f','#9c2f3a'][(i+k)%6]});}}
 // ---- Torches round the lawn and beside the stage, trees and flowers.
 for(let i=0;i<22;i++){const a=i/22*TAU+.07,x=Math.cos(a)*15.6,z=Math.sin(a)*15.6;if(Math.abs(x)<3.2&&z>0)continue;if(Math.abs(x)>9&&z<-5&&z>-12)continue;torches.push(tiki(cane,pot,x,z,.05));}for(const x of [-SW-.7,SW+.7])torches.push(tiki(cane,pot,x,SZ+SD+.4,.05,2.3));
 const palms:T.Matrix4[]=[],trees:T.Matrix4[]=[],bushes:T.Matrix4[]=[],beds:T.Matrix4[]=[];for(const [x,z,k] of [[-7.4,-14,1],[7,-14.6,.9],[-15.6,-1.5,.85],[15.8,2,.95],[-14.5,11,.8],[14,12.2,.9]] as const)palms.push(spot(x,.04,z,k,x,.04,.03));for(const [x,z] of [[-5.4,13.2],[5.4,13.2],[-16.4,5.4],[16.2,-3.4],[0,-16.4]] as const)trees.push(spot(x,.04,z,.9,x));
 for(let i=0;i<30;i++){const a=i/30*TAU,x=Math.cos(a)*17.3,z=Math.sin(a)*17.3;if(Math.abs(x)<3&&z>0)continue;bushes.push(spot(x,.04,z,.75+.3*noise(i,1,3),i));}for(const x of [-SW+.4,-2.4,2.4,SW-.4])beds.push(spot(x,.04,SZ+SD+1,1.3,x));
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 add(turf,laid('grass',3,'#9cc479',.96),false);add(koa,planks({color:'#87512c',wide:.12,long:2.2,rough:.5,worn:.12}));add(deck,planks({color:'#93603a',wide:.14,long:2.6,rough:.45,worn:.2}));add(stone,lavaWall(.36));add(rock,lava('#3c3733',-9));add(thatch,straw('#9b8560'));
 add(cane,crafted('bamboo','float k=fract(vAt.y/.42);c=vec3(.72,.6,.38)*(.8+.3*n3(vOwn*vec3(40.,2.,40.)));c*=1.-.35*smoothstep(.04,0.,abs(k-.5)-.46);ro=.5;'));add(pot,new T.MeshStandardMaterial({color:'#2a2420',roughness:.55,metalness:.3}));add(wire,new T.MeshStandardMaterial({color:'#1d1b19',roughness:.6}),false);
 add(skin,crafted('drumskin','c=vec3(.86,.78,.62)*(.85+.2*fb3(vOwn*9.));ro=.7;'));add(leaf,new T.MeshStandardMaterial({color:'#4f8a2f',roughness:.55,side:T.DoubleSide}),false);add(cloth,crafted('sacking','float w=sin(vAt.x*420.)*sin(vAt.y*420.);c=vec3(.55,.45,.32)*(.8+.3*fb3(vOwn*2.))*(.9+.1*w);c=mix(c,vec3(.32,.42,.2),.4*smoothstep(.5,.7,fb3(vOwn*1.4)));ro=.95;'),false);
 many(g,new T.SphereGeometry(.05,10,8),shining('#ffd38a',6,.35),bulbs,false);many(g,new T.CylinderGeometry(.13,.1,.02,18).translate(0,.01,0),new T.MeshStandardMaterial({color:'#f4f2ec',roughness:.3}),plates,false);many(g,new T.SphereGeometry(.06,12,8,0,TAU,Math.PI*.45,Math.PI*.55).translate(0,.06,0),new T.MeshStandardMaterial({color:'#6b4a2c',roughness:.7,side:T.DoubleSide}),cups,false);
 many(g,flowerBed()[2],petalsOf(),posies,false);many(g,flowerBed()[0],petalsOf(),beds,false);{const t=frangiTuft();many(g,t.flowers,blossom(),lei,false);}{const o=many(g,new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial({color:'#ffffff',roughness:.5}),fruit.map(f=>f.m));fruit.forEach((f,i)=>o.setColorAt(i,new T.Color(f.c)));}
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms);grove(g,trees);many(g,bush().leaves[1],foliage('bush'),bushes);
 const fire=flames(torches);g.add(fire.mesh);
 return {group:g,tick:t=>{fire.time.value=t;steam.time.value=t;}};}
