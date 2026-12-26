import * as T from 'three';
import {ripples} from '../../game3d/real/kit';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import {DAY} from '../alive';
import {Mason,type V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {bush,foliage} from '../trees';
import {flowerBed,petalsOf} from '../blooms';
import {many,noise,spot} from './turned';
import {crafted,planks} from './homes-parts';
import {TAU,timber,bar,flames,grove,guard,hip,lavaWall,postLamp,straw,tiki} from './islands-kit';

/**
 * The Aloha Hotel: a curved slab of rooms that looks over its garden, stepped down towards both ends, every room with a lanai.
 * In front, the arrival pavilion under a steep Polynesian roof on columns of lava stone; a walk lined with torches and
 * frangipani; on the left a pool on a terrace of lava stone, on the right a lawn with a thatched bar. Front looks to +z; metres.
 */
const RF=30,RB=41,CZ=12,LOBBY=5.4,STEP=3.1,BAYS=12,TH=.75,FL=[5,5,7,7,9,9,9,9,7,7,5,5];
const P=(t:number,r:number,y:number):V3=>[Math.sin(t)*r,y,CZ-Math.cos(t)*r];
export function resort():Moving{const g=new T.Group(),white=new Mason(),glassA=new Mason(),glassB=new Mason(),back=new Mason(),rail=new Mason(),pane=new Mason(),tile=new Mason(),stone=new Mason(),koa=timber(),roofs=new Mason(),pave=new Mason(),lawn=new Mason(),cop=new Mason(),gravel=new Mason(),cane=new Mason(),pot=new Mason(),metal=new Mason(),glow=new Mason(),thatch=new Mason(),chairs:T.Matrix4[]=[],torches:T.Matrix4[]=[];
 const th=(b:number)=>-TH+2*TH*b/BAYS,top=(b:number)=>b<0||b>=BAYS?0:LOBBY+FL[b]*STEP,RG=RF+1.9;
 // ---- The slab of rooms, bay by bay and floor by floor.
 for(let b=0;b<BAYS;b++){const t0=th(b),t1=th(b+1),tm=(t0+t1)/2,F=FL[b];for(let f=0;f<F;f++){const y0=LOBBY+f*STEP,y1=y0+STEP;
   glassA.quad(P(t0,RG,y0),P(t1,RG,y0),P(t1,RG,y1),P(t0,RG,y1),[b*3.75+40*f,y0,b*3.75+3.75+40*f,y1]);
   tile.quad(P(t0,RF,y0),P(t1,RF,y0),P(t1,RG,y0),P(t0,RG,y0),[0,0,3.75,1.9]);white.quad(P(t0,RF,y0-.32),P(t1,RF,y0-.32),P(t1,RF,y0),P(t0,RF,y0));white.quad(P(t1,RF,y0-.32),P(t0,RF,y0-.32),P(t0,RG,y0-.32),P(t1,RG,y0-.32));
   bar(white,P(t0,(RF+RG)/2-.1,y0+STEP/2-.16),P(t0,RG+.05,y0+STEP/2-.16),.18,STEP-.32);if(b===BAYS-1)bar(white,P(t1,(RF+RG)/2-.1,y0+STEP/2-.16),P(t1,RG+.05,y0+STEP/2-.16),.18,STEP-.32);
   // A pair of chairs and a little table on every lanai.
   for(const e of [-.28,.28]){const p=P(tm+e*(t1-t0),RF+1.05,y0);chairs.push(spot(p[0],p[1],p[2],1,-tm+e*.6));}
   // The corridor side: plaster with one window to each room.
   back.quad(P(t1,RB,y0),P(t0,RB,y0),P(t0,RB,y1),P(t1,RB,y1),[(BAYS-b)*3.75,y0,(BAYS-b)*3.75-3.75,y1]);glassB.quad(P(tm+.012,RB+.06,y0+.9),P(tm-.012,RB+.06,y0+.9),P(tm-.012,RB+.06,y0+2.4),P(tm+.012,RB+.06,y0+2.4),[b*1.1,y0+.9,b*1.1+.9,y0+2.4]);}
  // The roof: a slab, a parapet, gravel and plant rooms; where a neighbour stands lower, a wall closes the side.
  const Y=top(b);gravel.quad(P(t0,RF,Y),P(t1,RF,Y),P(t1,RB,Y),P(t0,RB,Y),[0,0,3.75,11]);white.quad(P(t0,RF-.02,Y-.32),P(t1,RF-.02,Y-.32),P(t1,RF-.02,Y+1),P(t0,RF-.02,Y+1));white.quad(P(t1,RF,Y-.32),P(t0,RF,Y-.32),P(t0,RG,Y-.32),P(t1,RG,Y-.32));white.quad(P(t1,RF+.2,Y),P(t0,RF+.2,Y),P(t0,RF+.2,Y+1),P(t1,RF+.2,Y+1));white.quad(P(t0,RF-.02,Y+1),P(t1,RF-.02,Y+1),P(t1,RF+.2,Y+1),P(t0,RF+.2,Y+1));back.quad(P(t1,RB,Y),P(t0,RB,Y),P(t0,RB,Y+1),P(t1,RB,Y+1));white.quad(P(t0,RB-.2,Y),P(t1,RB-.2,Y),P(t1,RB-.2,Y+1),P(t0,RB-.2,Y+1));white.quad(P(t0,RB-.2,Y+1),P(t1,RB-.2,Y+1),P(t1,RB,Y+1),P(t0,RB,Y+1));
  if(b%4===1)white.box(...P(tm,RB-3.5,Y+1.3),3,2.6,3.6,-tm);
  for(const [nb,t,s] of [[b-1,t0,-1],[b+1,t1,1]] as const){const lo=top(nb);if(lo<Y){const a=P(t,RF-.02,0),c=P(t,RB,0);s>0?back.quad([a[0],lo,a[2]],[c[0],lo,c[2]],[c[0],Y+1,c[2]],[a[0],Y+1,a[2]],[0,lo,11,Y+1]):back.quad([c[0],lo,c[2]],[a[0],lo,a[2]],[a[0],Y+1,a[2]],[c[0],Y+1,c[2]],[0,lo,11,Y+1]);}}
  // The ground floor: a colonnade of lava stone in front of shops, the lobby and the restaurant behind glass.
  glassB.quad(P(t0,RF+3.2,.12),P(t1,RF+3.2,.12),P(t1,RF+3.2,LOBBY-.3),P(t0,RF+3.2,LOBBY-.3),[b*3.75,0,b*3.75+3.75,LOBBY]);white.quad(P(t1,RG,LOBBY-.32),P(t0,RG,LOBBY-.32),P(t0,RF+3.2,LOBBY-.32),P(t1,RF+3.2,LOBBY-.32));white.quad(P(t0,RF,LOBBY-.9),P(t1,RF,LOBBY-.9),P(t1,RF,LOBBY-.32),P(t0,RF,LOBBY-.32));back.quad(P(t1,RB,0),P(t0,RB,0),P(t0,RB,LOBBY),P(t1,RB,LOBBY));
  stone.box(...P(t0,RF+.5,(LOBBY-.3)/2),.8,LOBBY-.3,.8,-t0);if(b===BAYS-1)stone.box(...P(t1,RF+.5,(LOBBY-.3)/2),.8,LOBBY-.3,.8,-t1);}
 for(let f=0;f<9;f++){const l:number[]=[];for(let b=0;b<BAYS;b++)if(FL[b]>f)l.push(b);if(l.length)guard(rail,[...l.map(b=>P(th(b),RF+.08,LOBBY+f*STEP)),P(th(l[l.length-1]+1),RF+.08,LOBBY+f*STEP)],{glass:pane,gap:4,w:.06,high:1.08});}
 // The two ends of the slab.
 for(const [t,s] of [[-TH,-1],[TH,1]] as const){const a=P(t,RF-.02,0),c=P(t,RB,0),H=top(s<0?0:BAYS-1)+1;s>0?back.quad([a[0],0,a[2]],[c[0],0,c[2]],[c[0],H,c[2]],[a[0],H,a[2]],[0,0,11,H]):back.quad([c[0],0,c[2]],[a[0],0,a[2]],[a[0],H,a[2]],[c[0],H,c[2]],[0,0,11,H]);}
 // ---- The arrival pavilion: six columns of lava stone, beams of koa, a steep roof of cedar shakes with a lifted ridge.
 const PZ=-10.5,PW=7,PD=5.4;for(const x of [-PW+.6,0,PW-.6])for(const z of [PZ-PD+.6,PZ+PD-.6]){stone.box(x,.25,z,1.2,.5,1.2);stone.box(x,2.3,z,.86,3.6,.86);koa.box(x,4.25,z,1.05,.3,1.05);}
 for(const z of [PZ-PD+.6,PZ+PD-.6])koa.box(0,4.6,z,PW*2+.3,.4,.34);for(const x of [-PW+.6,0,PW-.6])koa.box(x,4.6,PZ,.34,.4,PD*2-.6);for(let i=-6;i<=6;i++)koa.box(i*1.05,4.86,PZ,.12,.14,PD*2+.6);koa.quad([-PW-.2,4.93,PZ-PD-.3],[PW+.2,4.93,PZ-PD-.3],[PW+.2,4.93,PZ+PD+.3],[-PW-.2,4.93,PZ+PD+.3]);
 hip(roofs,0,PZ,4.95,PW+1.9,PD+1.6,6.4,{thick:.32,top:.12});koa.box(0,11.6,PZ,5.6,.25,.3);for(const x of [-2.6,2.6])koa.rod([x,11.6,PZ],[x*1.25,12.6,PZ],.07,6,.04);
 pave.quad([-PW-1,.14,PZ+PD+1],[PW+1,.14,PZ+PD+1],[PW+1,.14,-17.5],[-PW-1,.14,-17.5],[0,0,16,12]);
 // ---- The walk to the door, the court before the hotel, lawns.
 pave.quad([-2.6,.14,33],[2.6,.14,33],[2.6,.14,PZ+PD+1],[-2.6,.14,PZ+PD+1],[0,0,5.2,30]);for(let i=0;i<5;i++){const z=31-i*6.6;for(const e of [-1,1]){torches.push(tiki(cane,pot,e*3.3,z,.06));stone.box(e*2.75,.08,z-3.3,.3,.16,6.4);}}
 lawn.sheet(24,72,(i,j)=>{const a=-j/72*TAU,r=1+33*i/24,x=Math.cos(a)*r,z=Math.sin(a)*r;return [x,.04+.05*noise(x*.2,z*.2,3),z];},(i,j)=>{const a=-j/72*TAU,r=1+33*i/24;return [Math.cos(a)*r,Math.sin(a)*r];});
 // ---- The pool on its terrace: lava-stone wall, pale coping, sun loungers.
 const PX=-17,PZ2=7,rp=(a:number)=>(5+1.2*Math.cos(2*a+.6)+.4*Math.sin(3*a))*(1+.05*Math.cos(a)),rt=(a:number)=>rp(a)+2.6+.5*Math.cos(a-2.6),N=96,pp=(a:number,r:number,y:number):V3=>[PX+Math.cos(a)*r*1.12,y,PZ2+Math.sin(a)*r*.86];
 pave.sheet(2,N,(i,j)=>{const a=-j/N*TAU;return pp(a,rp(a)+.4+(rt(a)-rp(a)-.4)*i/2,.52);},(i,j)=>{const p=pp(-j/N*TAU,rp(-j/N*TAU)+.4+(rt(-j/N*TAU)-rp(-j/N*TAU)-.4)*i/2,0);return [p[0],p[2]];});
 cop.sheet(1,N,(i,j)=>{const a=-j/N*TAU;return pp(a,rp(a)+.4*i,.54);},(i,j)=>[j/N*44,i*.4]);cop.sheet(1,N,(i,j)=>{const a=-j/N*TAU;return pp(a,rp(a),.54-i*.16);},(i,j)=>[j/N*44,i*.16],true);
 const lavaRim=new Mason();lavaRim.sheet(1,N,(i,j)=>{const a=-j/N*TAU;return pp(a,rt(a),.56-.6*i);},(i,j)=>[j/N*60,i*.6]);lavaRim.sheet(1,N,(i,j)=>{const a=-j/N*TAU;return pp(a,rt(a)-.3*(1-i),.56);},(i,j)=>[j/N*60,i*.3]);
 const water=new Mason();water.sheet(10,N,(i,j)=>{const a=-j/N*TAU;return pp(a,rp(a)*i/10,.42);},(i,j)=>{const p=pp(-j/N*TAU,rp(-j/N*TAU)*i/10,0);return [p[0],p[2]];});
 {const p=pp(0,rt(0),0);for(const [s,h] of [[0,.35],[1,.17]] as const)stone.box(p[0]+.17+s*.34,h/2,p[2],.36,h,2.4);}
 const loungers:T.Matrix4[]=[],shades:T.Matrix4[]=[];for(let i=0;i<9;i++){const a=-2.1-i*.42,p=pp(a,rp(a)+1.9,.52);if(i!==4)loungers.push(spot(p[0],p[1],p[2],1,-a-Math.PI/2));if(i%3===1)shades.push(spot(...pp(a-.2,rp(a-.2)+2.9,.52),1));}
 // ---- On the lawn to the right: a thatched bar with stools, and a hula mound of lava stone with flowers.
 {const X=16,Z=8;for(const a of [-1,1])for(const b of [-1,1])koa.rod([X+a*2.6,.05,Z+b*2],[X+a*2.6,2.9,Z+b*2],.13,10,.11);for(const b of [-1,1])koa.box(X,2.95,Z+b*2,5.6,.22,.24);for(const a of [-1,1])koa.box(X+a*2.6,2.95,Z,.24,.22,4.2);hip(thatch,X,Z,3.05,3.9,3.2,2.6,{thick:.3});stone.box(X,.55,Z+.9,3.6,1.1,.6);koa.box(X,1.14,Z+1,3.9,.07,.86);stone.box(X,.5,Z-1.3,3,1,.5);for(let i=0;i<4;i++)chairs.push(spot(X-1.35+i*.9,.06,Z+1.95,[.8,1.15,.8],Math.PI));}
 const bushes:T.Matrix4[]=[],beds:T.Matrix4[]=[],palms:T.Matrix4[]=[],trees:T.Matrix4[]=[];for(const [x,z,s] of [[-8.6,-3,1],[8.6,-3,.94],[-25,-4,1.1],[25,-4,1],[-27,14,.9],[-10,18,.85],[10,24,.95],[24,18,1.05],[-20,24,.9],[27,4,.85],[-4,-19.5,.6],[4,-19.5,.62]] as const)palms.push(spot(x,.05,z,s*.95,x+z,.04*Math.sin(x),.04*Math.cos(z)));
 for(let i=0;i<4;i++)for(const e of [-1,1])trees.push(spot(e*(5.2+.6*(i%2)),.05,29-i*8.4+(e>0?2.2:-1.2),.8+.08*((i*3+e)%3),i*1.7+e));for(const [x,z] of [[22,-6],[-22,-6],[18,22]] as const)trees.push(spot(x,.05,z,1,x));
 for(let i=0;i<40;i++){const a=i/40*TAU,x=Math.cos(a)*31.5,z=Math.sin(a)*31.5;if(Math.abs(x)<5&&z>0)continue;if(z<-12&&Math.abs(x)<30)continue;bushes.push(spot(x,.04,z,.9+.3*noise(i,2,1),i));}for(let i=0;i<14;i++){const a=i/14*TAU;beds.push(spot(16+Math.cos(a)*5.6,.05,8+Math.sin(a)*4.8,1.6,i));}
 for(const x of [-12,-6,6,12])for(const z of [-5])beds.push(spot(x,.05,z,1.8,x));for(const [x,z] of [[-7,26],[7,30],[-4.5,-1],[4.5,-1],[-26,20]] as const)postLamp(metal,glow,x,z,.05,3.2);
 // ---- Materials.
 const paint=plates({color:'#f2ede2',wide:3.75,high:STEP,rough:.62,metal:0}),add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 add(white,paint);add(back,plates({color:'#ebe3d3',wide:1.9,high:STEP,rough:.8,metal:0}));add(glassA,rooms({wide:3.75,high:STEP,awake:.55,deep:6}));add(glassB,rooms({wide:3.75,high:LOBBY,awake:.85,deep:9,office:true,tint:'#b4c2c4'}));
 add(rail,polish(new T.MeshStandardMaterial({color:'#f4f4f0',roughness:.3,metalness:.6})));add(pane,polish(new T.MeshPhysicalMaterial({color:'#cfe3e8',transparent:true,opacity:.24,roughness:.04,envMapIntensity:1.4,side:T.DoubleSide,depthWrite:false})),false);
 add(tile,laid('paving',.9,'#d9cdb9',.6),false);add(stone,lavaWall(.42));add(koa,planks({color:'#87512c',wide:.14,long:2.6,rough:.5,worn:.1}));add(lavaRim,lavaWall(.38));add(cop,laid('paving',1.2,'#efe7d6',.7),false);
 add(roofs,crafted('shakes',`float row=floor(vAt.y/.26),u=vAt.x+h1(vec2(row,1.))*3.,id=floor(u/.21),t=h1(vec2(id,row)),r=fract(vAt.y/.26),e=min(fract(u/.21),1.-fract(u/.21))*.21,w=max(px.x,px.y),near=1.-smoothstep(.01,.06,w);c=vec3(.4,.31,.23)*(.62+.55*t)*(.8+.35*n3(vec3(vAt.x*9.,vAt.y*1.5,t*9.)));c=mix(c,vec3(.45,.45,.42),.35*fb3(vOwn*.6));c*=mix(.45,1.,smoothstep(0.,.1,r));c*=1.-.45*(1.-smoothstep(.003,.008+w,e))*near;ro=.92;bump=((1.-r)*.025+n3(vec3(vAt.x*30.,vAt.y*3.,t))*.004)*near;`));
 add(pave,laid('paving',2.2,'#e6dccb',.8),false);add(lawn,laid('grass',3.2,'#a7c983',.96),false);add(gravel,laid('rubble',1.6,'#b3aca0',.95),false);add(cane,crafted('bamboo','float k=fract(vAt.y/.42);c=vec3(.72,.6,.38)*(.8+.3*n3(vOwn*vec3(40.,2.,40.)));c*=1.-.35*smoothstep(.04,0.,abs(k-.5)-.46);ro=.5;'));add(pot,new T.MeshStandardMaterial({color:'#2a2420',roughness:.6,metalness:.3}));
 add(metal,new T.MeshStandardMaterial({color:'#2d2a27',roughness:.45,metalness:.6}));add(glow,shining('#ffcf8a',5,.3),false);add(thatch,straw());
 // The pool shines turquoise from its own lamps after dark.
 const ripple=ripples();ripple.repeat.set(.3,.3);const pw=polish(new T.MeshStandardMaterial({color:'#7fd6dc',roughness:.05,metalness:.05,emissive:'#1aa0b3',envMapIntensity:1.2,normalMap:ripple,normalScale:new T.Vector2(.25,.25)}));pw.onBeforeCompile=s=>{s.uniforms.uDay=DAY;s.fragmentShader='uniform float uDay;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(1.4,.06,uDay);');};add(water,pw,false);
 const chair=new Mason();chair.box(0,.42,0,.5,.05,.5);chair.box(0,.72,-.23,.5,.55,.05);for(const a of [-1,1])for(const b of [-1,1])chair.box(a*.22,.21,b*.22,.04,.42,.04);for(const a of [-1,1])chair.box(a*.24,.62,0,.04,.04,.5);many(g,chair.mesh(new T.MeshBasicMaterial()).geometry,planks({color:'#9b6a43',wide:.05,long:.6,rough:.55}),chairs);
 const lounge=new Mason();lounge.box(0,.3,.15,.66,.08,1.5);lounge.box(0,.5,-.78,.66,.08,.62);lounge.box(0,.18,0,.6,.04,1.9);for(const a of [-1,1])for(const b of [-.8,.8])lounge.box(a*.3,.14,b,.04,.28,.04);many(g,lounge.mesh(new T.MeshBasicMaterial()).geometry,new T.MeshStandardMaterial({color:'#f3efe6',roughness:.8}),loungers);
 {const s=new Mason();s.rod([0,0,0],[0,2.5,0],.03,8);const cone=new T.ConeGeometry(1.5,.55,12,1,true).translate(0,2.6,0);many(g,s.mesh(new T.MeshBasicMaterial()).geometry,new T.MeshStandardMaterial({color:'#d8d2c4',roughness:.4,metalness:.5}),shades);many(g,cone,new T.MeshStandardMaterial({color:'#efe3c8',roughness:.9,side:T.DoubleSide}),shades);}
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms);grove(g,trees);many(g,bush().leaves[1],foliage('bush'),bushes);many(g,flowerBed()[2],petalsOf(),beds,false);
 const fire=flames(torches);g.add(fire.mesh);
 return {group:g,tick:t=>{fire.time.value=t;ripple.offset.set(t*.01,t*.007);}};}
