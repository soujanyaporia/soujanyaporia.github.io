import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,polish,shining} from '../stuff';
import {ripples} from '../../game3d/real/kit';
import {flowerBed,petalsOf} from '../blooms';
import {many,spot,turned} from './turned';
import {grown} from './dino-kit';
import {COW,cattle,cow,gather,girdle,wave as swing} from './herd-kit';
import {Mason as Timber,fence,meadow,planks,roll,slates,strawy,tufts} from './country-kit';
import {TAU,bench,casement,chalet,face,firs,frame,gableRoof,heap,ice,icicle,lantern,logEnd,rocks,snowRock,snowy,wallOf,type Hut} from './wilds-kit';

/**
 * The cow meadow of an Alpine farm in spring: a barn of logs on a stable of stone, its hay loft door open under a hoist; a pasture
 * inside a rail fence with an open gate; a hollowed log trough fed by a spout of running water; a rack of great cowbells on
 * embroidered straps, milk churns, hay, round bales. Five cows are out: brown ones with horns, one of them with her bell on, and black and
 * white ones; two graze, one lies and chews, one is at the hay. Front looks to +z; metres.
 */
const GRAZE=await grown(cow('graze')),STAND=await grown(cow('stand')),LIE=await grown(cow('lie'));
export function cows():Moving{const g=new T.Group(),H:Hut={stone:new Mason(),logs:new Mason(),trim:new Mason(),roof:new Mason(),snow:new Mason(),pane:new Mason(),paint:new Mason(),ends:[],ice:[]},rail=new Timber(true),wood=new Mason(),iron=new Mason(),brass=new Mason(),strap=new Mason(),tin=new Mason(),hay=new Timber(),water=new Mason(),stream=new Mason(),stones=new Mason(),shade=new Mason(),glow=new Mason();
 // ---- The barn: stable below, hay loft above, its gable to the pasture.
 const B=frame(-9.5,-8.5,.45),W=4.5,D=6,base=2.8,top=base+3.2;chalet(H,{x:-9.5,z:-8.5,turn:.45,w:9,d:12,base,up:3.2,pitch:.58,over:.9,balcony:false,door:false,glass:false});
 {const G=wallOf(B,0),q=D+.06;for(const s of [-2.3,2.3]){G.box(H.paint,s,1.06,q+.03,1.2,2.12,.08);G.box(H.trim,s,1.06,q+.09,.06,2.1,.04);G.box(H.trim,s,1.08,q+.09,1.2,.08,.05);for(const e of [-1,1])G.box(H.stone,s+e*.72,1.1,q+.06,.24,2.2,.16);G.box(H.stone,s,2.27,q+.08,1.7,.26,.22);for(const y of [.35,1.75])G.box(iron,s+.45,y,q+.1,.36,.05,.02);}
  casement(H,G,0,1.25,.6,.9,q,{stone:true,bars:false});for(let i=0;i<5;i++)G.box(iron,-.36+i*.18,1.55,q+.06,.025,.62,.025);
  /* The hay loft door stands open; above it a beam with a pulley and a rope. */const y0=base+.25,dh=2.3,dw=2.5;G.box(shade,0,y0+dh/2,D+.02,dw,dh,.06);for(const e of [-1,1]){const h=G.sub(e*dw/2,D+.05,e*-1.25);h.box(H.paint,e*dw/4,y0+dh/2,0,dw/2,dh,.07);h.box(H.trim,e*dw/4,y0+.3,.05,dw/2-.1,.12,.04);h.box(H.trim,e*dw/4,y0+dh-.3,.05,dw/2-.1,.12,.04);}
  for(let i=0;i<7;i++)G.box(hay,(i%3-1)*.72+(i>2?.3:0),y0+.18+Math.floor(i/3)*.34,D+.08-(i%2)*.05,.8,.36,.2);const r=top+W*.58;G.box(H.trim,0,r-.75,D+.4,.24,.26,2.2);
  {const p=G.at(0,r-.95,D+1.25);brass.rod([p[0]-.06,p[1],p[2]],[p[0]+.06,p[1],p[2]],.12,12);iron.rod([p[0],p[1]-.12,p[2]],[p[0],p[1]-3.1,p[2]],.012,4);iron.rod([p[0],p[1]-3.1,p[2]],[p[0]+.06,p[1]-3.3,p[2]],.014,4);}}
 for(const k of [1,3]){const G=wallOf(B,k);for(const s of [-3,0,3]){casement(H,G,s,base+.9,.9,.7,W,{shutters:true});casement(H,G,s,1.4,.5,.7,W+.06,{stone:true,bars:false});}}
 bench(wood,iron,B,-3.75,D+.55,0,1.3);{const G=wallOf(B,0);lantern(iron,glow,G.at(0,2.05,D+.4),0,false);iron.rod(G.at(0,2.47,D+.06),G.at(0,2.47,D+.4),.03,6);}
 // ---- The pasture: rail fence, an open gate, a trodden way to the barn and round the trough.
 const pen:[number,number][]=[[-.5,1.3],[-1.2,6.5],[4.5,13.6],[13.5,14.2],[19.2,6.6],[18.6,-5.8],[11.2,-12.4],[2.4,-11.8],[-.2,-5.8],[-.4,-1.3]];fence(rail,pen,{high:1.25,rails:2,step:2.4,y:.05});
 {const G=frame(-.4,-1.3,-.35);G.box(rail,1.3,.75,0,2.5,.12,.06);G.box(rail,1.3,1.18,0,2.5,.12,.06);for(const u of [.1,2.5])G.box(rail,u,.68,0,.1,1.25,.08);rail.rod(G.at(.1,.7,0),G.at(2.5,1.18,0),.035,6);}
 // ---- The trough: a log hollowed out, on two stones, and the spout that never stops.
 const tx0=7.4,tx1=10.6,tz=9.4,ty=.62,R=.44,r2=.35,arc=(r:number,f:boolean)=>wood.sheet(1,18,(i,j)=>{const a=-.5+j/18*(Math.PI+1);return [tx0+(tx1-tx0)*i,ty-r*Math.sin(a),tz+r*Math.cos(a)];},(i,j)=>[i*3.2,j*.14],f);arc(R,true);arc(r2,false);
 for(const [x,f] of [[tx1,false],[tx0,true]] as const)wood.sheet(1,18,(i,j)=>{const a=-.5+j/18*(Math.PI+1),q=i?R:r2;return [x,ty-q*Math.sin(a),tz+q*Math.cos(a)];},(i,j)=>[i,j*.1],f);for(const a of [-.5,Math.PI+.5]){const p=(x:number,q:number):V3=>[x,ty-q*Math.sin(a),tz+q*Math.cos(a)];face(wood,p(tx0,r2),p(tx1,r2),p(tx1,R),p(tx0,R),[0,.88,a<0?-.48:.48]);}
 const wl=ty+.12,wz=Math.sqrt(r2*r2-.12*.12)+.01;water.quad([tx0,wl,tz+wz],[tx1,wl,tz+wz],[tx1,wl,tz-wz],[tx0,wl,tz-wz],[0,0,3.2,wz*2]);rocks(stones,[[tx0+.5,tz,.42,.32],[tx1-.5,tz,.42,.3]],-.05);
 wood.box(tx1+.28,.72,tz,.22,1.44,.22);wood.box(tx1+.28,1.46,tz,.3,.06,.3);iron.rod([tx1+.18,1.05,tz],[tx1-.18,1.05,tz],.03,8);const fall:V3[]=Array.from({length:9},(_,i)=>{const t=i/8;return [tx1-.18-.34*t,1.04-.3*t*t-.02,tz];});for(let i=1;i<fall.length;i++)stream.rod(fall[i-1],fall[i],.02,8);
 // ---- A rack of cowbells, each on its embroidered strap, under a little roof.
 {const G=frame(-4.6,11.6,.3);for(const e of [-1,1])G.box(wood,e*2.1,1.25,0,.18,2.5,.18);G.box(wood,0,2.42,0,4.6,.2,.22);for(const e of [-1,1])wood.rod(G.at(e*2.1,1.8,0),G.at(e*1.5,2.35,0),.05,6);gableRoof({roof:H.roof,under:H.trim,snow:H.snow},G.sub(0,0,Math.PI/2),.4,-2.5,2.5,2.55,.55,.22,.08,false,.12);
  [.36,.32,.28,.25,.22].forEach((k,i)=>{const bell:[number,number][]=[[0,0],[.12,-.01],[.24,-.06],[.36,-.22],[.42,-.48],[.5,-.66],[.53,-.72],[.48,-.73],[.4,-.62],[.33,-.42],[.22,-.12],[0,-.08]];bell.reverse();const s=-1.6+i*.8,y=2.3-.55-k*.4;for(const e of [-1,1])G.box(strap,s+e*k*.5,(2.32+y)/2,0,.12,2.32-y,.03);G.box(strap,s,y-.02,0,k+.12,.1,.035);const p=G.at(s,y-.07,0);turned(brass,bell.map(([a,b])=>[a*k*1.1,p[1]+b*k*1.6] as [number,number]),{x:p[0],z:p[2],sides:24});iron.rod([p[0],p[1]-.4*k,p[2]],[p[0],p[1]-1.05*k,p[2]],.03*k*3,6);});}
 // ---- Milk churns on their stand, hay in a rack, round bales.
 {const G=frame(-12.9,-1.6,.45);G.box(wood,0,.5,0,1.9,.06,.62);for(const e of [-1,1])for(const f of [-1,1])G.box(wood,e*.85,.25,f*.24,.06,.5,.06);for(let i=0;i<3;i++){const p=G.at(-.6+i*.6,0,0);turned(tin,[[0,.53],[.17,.53],[.18,.55],[.18,.95],[.13,1.04],[.09,1.08],[.09,1.16],[.115,1.18],[.115,1.24],[0,1.26]],{x:p[0],z:p[2],sides:22});iron.rod([p[0]-.12,1.0,p[2]],[p[0]+.12,1.0,p[2]],.012,4);}}
 {const G=frame(12.6,-3.6,-.4);for(const e of [-1,1]){wood.rod(G.at(e*1.4,0,-.7),G.at(e*1.4,1.6,0),.06,6);wood.rod(G.at(e*1.4,0,.7),G.at(e*1.4,1.6,0),.06,6);}G.box(wood,0,1.62,0,3,.12,.12);for(let i=0;i<9;i++){const u=-1.2+i*.3;for(const f of [-1,1])wood.rod(G.at(u,.5,f*.48),G.at(u,1.55,f*.06),.025,4);}G.box(hay,0,1.15,0,2.7,.8,.75);G.box(wood,0,.45,0,2.9,.1,1.1);gableRoof({roof:H.roof,under:H.trim,snow:H.snow},G.sub(0,0,Math.PI/2),.5,-1.7,1.7,1.85,.5,.3,.08,false,.12);}
 roll(hay,-2.6,.7,-10.6,.68,1.2,.4);roll(hay,-1.2,.7,-12.4,.68,1.2,1.1);roll(hay,-2.2,2.06,-11.4,.68,1.2,.8);
 // ---- The ground: spring grass, a worn way, the last snow in the shade, rocks, firs and flowers.
 const way=(a:string,b:string)=>`{vec2 a=vec2(${a}),b=vec2(${b}),q=p-a,e=b-a;d=min(d,length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)));}`;
 const ground=meadow(22,`float d=99.;${way('-.5,0.','1.,24.')}${way('-.5,0.','-6.,-2.6')}${way('-.5,0.','8.,6.')}return max(1.-smoothstep(.8,1.9,d),smoothstep(2.4,.9,length((p-vec2(9.,9.4))*vec2(.6,1.))));`);g.add(ground);
 for(const [x,z,w,d,h] of [[-14,-14,4,3,.22],[-4,-17,3.4,2,.18],[-18,-4,2.2,4,.2],[17.6,-11,2,1.6,.16],[-7,-15,1.4,1.1,.12]] as const)heap(H.snow,x,z,w,d,h,.06);
 rocks(stones,[[-16.4,-9,1.6,1.4],[-6,-19,1.4,1.1],[20.6,-1,1.3,1.1],[-19.6,2.6,1.1,.9],[9.4,-17.6,1.6,1.2],[-17.4,13.4,1.2,1]]);
 firs(g,[[-17,-14,.9],[-12,-18.6,.8],[-20,-7,.72],[-1.6,-19.6,.7],[18.6,-14,.85],[21,-6.4,.6],[-20.6,8.6,.66],[4.6,-20,.62]].map(([x,z,s])=>spot(x,.02,z,s,x+z)));
 g.add(tufts(Array.from({length:150},(_,i)=>{const a=i*2.39996,r=3+Math.sqrt(i/150)*19,x=Math.cos(a)*r,z=Math.sin(a)*r;return [x,z,.5+(i%5)*.12] as [number,number,number];}).filter(([x,z])=>Math.hypot(x+9.5,z+8.5)>8&&Math.abs(x+.5)>2)));
 many(g,flowerBed()[1],petalsOf(),Array.from({length:22},(_,i)=>{const a=i*2.1+.4,r=4+(i*7.3)%9;return spot(8+Math.cos(a)*r,.07,1+Math.sin(a)*r*.8,.9,i);}),false);
 // ---- The cows.
 const lawn=.09,herd=gather(g,[{kind:STAND,at:[3.1,lawn,7.3],turn:-.5},{kind:GRAZE,coat:1,at:[6.6,lawn,.9],turn:.35},{kind:LIE,coat:1,at:[10.3,lawn,.4],turn:-.35,flip:true},{kind:GRAZE,at:[14.2,lawn,6.2],turn:-1.9,k:.97,flip:true},{kind:STAND,coat:1,at:[11.3,lawn,-6.6],turn:.42,k:1.02}]),moods=(['stand','graze','lie','graze','stand'] as const).map((p,i)=>cattle(herd[i],p,i+1));
 const collar=new Mason(),toll=new Mason(),ring=girdle(STAND.coats[0],[0,1.29,.98],[0,.55,.83],28,.017);collar.sheet(1,28,(i,j)=>{const p=ring[j%28];return [p[0],p[1]+(i-.5)*.07*.55,p[2]+(i-.5)*.07*.83];},(i,j)=>[i,j/28*.62]);{const l=ring[0],f=(a:number,b:number):[number,number]=>[a*.17,l[1]-.035+b*.24];collar.sheet(1,28,(i,j)=>{const p=ring[j%28],k=.0035;return [p[0]*(1-k*9),p[1]+(i-.5)*.07*.55+.003,p[2]+(i-.5)*.07*.83];},(i,j)=>[i,j/28*.62],true);turned(toll,([[0,-.08],[.22,-.12],[.33,-.42],[.4,-.62],[.48,-.73],[.53,-.72],[.5,-.66],[.42,-.48],[.36,-.22],[.24,-.06],[.12,-.01],[0,0]] as [number,number][]).map(([a,b])=>f(a,b)),{x:0,z:l[2],sides:26});turned(toll,[f(0,-.9),f(.09,-.86),f(.09,-.78),f(.02,-.7),f(.02,-.1)].reverse(),{x:0,z:l[2],sides:8});for(const e of [-1,1])toll.rod([e*.022,l[1]-.045,l[2]],[e*.022,l[1]+.012,l[2]],.005,6);toll.rod([-.022,l[1]+.012,l[2]],[.022,l[1]+.012,l[2]],.005,6);}
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};const wave=ripples(),fast=ripples();wave.repeat.set(.6,.6);fast.repeat.set(1,.4);
 const band=document.createElement('canvas');band.width=64;band.height=256;{const c=band.getContext('2d')!;c.fillStyle='#a4161f';c.fillRect(0,0,64,256);c.fillStyle='#1d1a18';c.fillRect(0,0,6,256);c.fillRect(58,0,6,256);for(let i=0;i<8;i++){const y=16+i*32;c.fillStyle='#f4efe4';for(let k=0;k<5;k++){const a=k/5*TAU;c.beginPath();c.ellipse(32+Math.cos(a)*8,y+Math.sin(a)*8,7,3.5,a,0,TAU);c.fill();}c.fillStyle='#e9b52b';c.beginPath();c.arc(32,y,3.5,0,TAU);c.fill();}}const bt=new T.CanvasTexture(band);bt.colorSpace=T.SRGBColorSpace;bt.wrapS=bt.wrapT=T.RepeatWrapping;bt.repeat.set(8.3,2);
 add(H.stone,laid('stone',2.2,'#b2aca1',.92));add(H.logs,planks({color:'#7a5232',wide:.21,across:true,worn:.15,rough:.9}));add(H.trim,laid('wood',1.6,'#5c3f2a',.8));add(H.roof,slates({color:'#6d655c',moss:.3,wide:.32,high:.24}));add(H.snow,snowy());add(H.pane,new T.MeshStandardMaterial({color:'#20282d',roughness:.15,metalness:.4}),false);add(H.paint,planks({color:'#6e4a30',wide:.14,worn:.3}));
 add(rail,planks({color:'#8a7a66',wide:.12,worn:.5,bare:'#9a9184'}));add(wood,laid('wood',1.4,'#b3906a',.8));add(glow,shining('#ffc27a',6,.4),false);add(iron,new T.MeshStandardMaterial({color:'#2a2d30',roughness:.5,metalness:.6}));const gold=polish(new T.MeshStandardMaterial({color:'#c99a45',roughness:.26,metalness:1}));add(brass,gold);const belt=new T.MeshStandardMaterial({map:bt,roughness:.75});add(strap,belt,false);
 add(tin,polish(new T.MeshStandardMaterial({color:'#d4d9dc',roughness:.24,metalness:.9})));add(hay,strawy('#b39a62'));add(water,polish(new T.MeshStandardMaterial({color:'#36606a',roughness:.04,metalness:.15,normalMap:wave,normalScale:new T.Vector2(.25,.25),envMapIntensity:1.3})),false);
 add(stream,new T.MeshStandardMaterial({color:'#e4f3f8',roughness:.05,transparent:true,opacity:.6,normalMap:fast,depthWrite:false}),false);add(stones,snowRock());
 many(g,logEnd(),laid('wood',1,'#6b482c',.85),H.ends);many(g,icicle(),ice(),H.ice,false);add(shade,new T.MeshStandardMaterial({color:'#17120d',roughness:1}),false);
 const neck=herd[0].B[COW.neck2],nb=STAND.bones[COW.neck2].at,band0=collar.mesh(belt),bell=toll.mesh(gold),pin=new T.Group();band0.position.set(-nb[0],-nb[1],-nb[2]);bell.position.set(-ring[0][0],-ring[0][1],-ring[0][2]);pin.position.set(ring[0][0]-nb[0],ring[0][1]-nb[1],ring[0][2]-nb[2]);pin.add(bell);neck.add(band0,pin);
 return {group:g,tick:t=>{for(const f of moods)f(t);pin.rotation.set(-.12+.05*swing(t,1.9),0,.09*swing(t,2.3,1));wave.offset.set(Math.sin(t*1.3)*.02,t*.05);fast.offset.set(0,-t*1.6);}};}
