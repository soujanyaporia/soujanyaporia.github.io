import * as T from 'three';
import {palmTree} from '../palms';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,polish,shining} from '../stuff';
import {bush,foliage} from '../trees';
import {many,noise,rough,spot,vapour} from './turned';
import {planks} from './homes-parts';
import {TAU,board,deck,guard,hip,lava,mound,postLamp,scope,sea,seat,straw,surf,timber} from './islands-kit';
import {carvedOf} from './bali-kit';
import {Beast,bell,grown,noise as fuzz,soft,tone,type P3} from './dino-kit';
import {lay,look} from './herd-kit';

/**
 * Whale Watch: a headland of lava rock that ends in a cliff over the open sea. A path climbs from the gate to a lookout of
 * timber at the edge, with a thatched shelter, coin telescopes, benches and boards that show the whales that pass in winter.
 * A railing runs the whole length of the cliff. Below, the swell breaks on the rock in foam and spray, and a humpback of bronze, as large
 * as life, leaps out of the water. Front looks to +z; metres.
 */
const BRONZE=tone('#5c4229'),GILT=tone('#8f683c'),PATINA=tone('#5f8f80'),DUSKY=tone('#33261a');
/** A humpback in bronze, as large as life, that leaps out of the sea: throat with its long pleats, knobs on jaws and flippers. Its breast
 *  looks to +z; the water stands at y=0. */
function* humpback():Generator<void,T.BufferGeometry>{const b=new Beast();b.bone('root',-1,[0,0,0]);const way:P3[]=[[0,-1.6,.75],[0,.4,.55],[0,2.6,.2],[0,4.7,-.3],[0,6.5,-.95],[0,7.8,-1.6],[0,8.75,-2.15]],body=b.hose(way,[[1.0,.95,1.0],[1.22,1.12,1.2],[1.38,1.22,1.38],[1.4,1.16,1.46],[1.16,.8,1.24],[.8,.42,.86],[.3,.14,.32]],.25,34),c=new T.CatmullRomCurve3(way.map(p=>new T.Vector3(...p)),false,'centripetal');
 /** A spot on the whale: how far along, how far round (0 is the middle of the back), how high above the skin. */const on=(t:number,a:number,o=0):P3=>{const f=Math.min(body.n-1e-3,t*body.n),i=Math.floor(f),e=f-i,h=body.h,v=(k:number)=>h[i*12+k]*(1-e)+h[i*12+12+k]*e,C=Math.cos(a)*((Math.cos(a)>0?v(10):v(11))+o),D=Math.sin(a)*(v(9)+o);return [v(0)+v(3)*C+v(6)*D,v(1)+v(4)*C+v(7)*D,v(2)+v(5)*C+v(8)*D];};void c;
 /* The narrow flat upper jaw with a ridge to the blowholes, the wide lower jaw that wraps it, chin, eyes, the small fin on the back. */b.bar(on(.72,0,-.12),on(.97,0,-.06),.2,.12,.35);for(const s of [1,-1]){b.bar(on(.69,s*.14,.0),on(.735,s*.1,.04),.09,.07,.1);b.egg(on(.71,s*.1,.1),[.03,.1,.05],.04,[.5,0,0],true);const e=on(.66,s*1.62,-.02);b.egg(e,[.16,.13,.13],.12);b.egg([e[0]+s*.12,e[1],e[2]],[.05,.055,.055],.02);}b.egg(on(.955,Math.PI,-.12),[.34,.3,.28],.25);b.egg(on(.18,0,.05),[.1,.38,.32],.3,[.5,0,0]);
 for(let i=0;i<7;i++)b.egg(on(.78+.028*i,0,.05),[.055,.055,.055],.04);b.both(s=>{for(let i=0;i<8;i++){b.egg(on(.75+.03*i,s*(1.0-.05*i),.01),[.058,.058,.058],.045);if(i<6)b.egg(on(.79+.03*i,s*(1.95+.04*(i%2)),.015),[.05,.05,.05],.04);}});
 // The long flippers: one thrown up, one spread out; knobs all along the edge that cuts the water.
 const fins=[1,-1].map(s=>{const p:P3[]=s>0?[[1.05,4.3,.25],[1.9,4.75,.75],[3.0,5.75,1.05],[3.75,7.0,1.0],[4.1,8.0,.75]]:[[-1.05,4.3,.25],[-2.0,4.35,.8],[-3.2,4.75,1.2],[-4.1,5.5,1.25],[-4.7,6.3,1.05]],r:P3[]=[[.2,.42,.42],[.15,.46,.46],[.1,.42,.42],[.07,.32,.32],[.03,.1,.1]],f=b.hose(p,r,.22,24,[0,0,1]),k=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)),false,'centripetal');for(let i=0;i<9;i++){const t=.2+.085*i,q=k.getPoint(t),d=k.getTangent(t),u=new T.Vector3().crossVectors(d,new T.Vector3(0,0,1)).normalize();if(u.y<0)u.negate();const w=f.h[Math.round(t*f.n)*12+10]-.03;b.egg([q.x+u.x*w,q.y+u.y*w,q.z+u.z*w],[.075,.075,.055],.07);}return f;});
 const round=(x:number,y:number,z:number)=>{const o=Beast.on(body,x,y,z);return {t:o.t,a:Math.atan2(Math.abs(o.out),o.up),r:Math.hypot(o.out,o.up)};},gape=(t:number)=>1.42+.35*soft(.75,.62,t)-.22*soft(.85,1,t),
 folds=(o:{t:number;a:number;r:number})=>o.r>1.35?0:soft(1.92,2.12,o.a)*soft(.26,.36,o.t)*soft(.975,.93,o.t),pleat=(o:{t:number;a:number})=>{const q=Math.abs(((Math.PI-o.a)*5.2+.5)%1-.5)*2;return soft(.35,1,q);},lips=(o:{t:number;a:number;r:number})=>o.r>1.3?0:bell(o.a-gape(o.t),.06)*soft(.63,.67,o.t);
 yield* b.cover({patches:[{lo:[-1.75,2.2,-.35],hi:[1.75,7.2,1.75],c:.05},{lo:[-1.4,6.0,-3.0],hi:[1.4,9.6,.4],c:.05},{lo:[1.5,3.6,.1],hi:[4.8,8.6,1.8],c:.062},{lo:[-5.2,3.4,.1],hi:[-1.5,7.0,1.9],c:.062},{lo:[-2,-.9,-2.2],hi:[2,7.6,2.2],c:.105}],
  relief:(x,y,z)=>{const o=round(x,y,z);return -.065*folds(o)*pleat(o)-.075*lips(o)+.02*(fuzz(x*1.3,y*1.3,z*1.3)-.5)+.012*soft(.78,.9,fuzz(x*7,y*7,z*7));},
  paint:(x,y,z,_a,ny,_b,shade)=>{const o=round(x,y,z),n=fuzz(x*1.5,y*.55,z*1.5),m=fuzz(x*9,y*3,z*9),k:P3=[...BRONZE];void fins;lay(k,GILT,.55*soft(.5,.8,m)+.25*soft(0,.8,ny));lay(k,PATINA,.62*soft(.5,.78,n)*soft(.3,.65,m)+.5*soft(1.5,.1,y));lay(k,DUSKY,.75*folds(o)*pleat(o)+.8*lips(o)+.3*soft(.6,.2,shade));lay(k,PATINA,.35*folds(o)*pleat(o)*soft(.4,.7,n));return look(k,.55+.5*shade);},weigh:()=>[[0,1]]});return carvedOf(b);}
const LEAP=await grown(humpback()),WX=6.6,WZ=-13.6;
const R=20,SEA=.3,TOP=3.3;
const ss=(a:number,b:number,v:number)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const edge=(x:number)=>-5.2-1.6*Math.cos(x*.22+.6)-.8*noise(x*.4,1,3)+.06*x*x/4;
const land=(x:number,z:number)=>{const r=Math.hypot(x,z),b=.06+(TOP-.06)*ss(15.5,1.5,z),rim=.06+.36*(1-ss(0,6,z));return b+(rim-b)*ss(16.5,20,r)+.18*rough(x*.25,z*.25,1,3)*ss(15,5,z)*(1-ss(17,19.5,r));};
export function whales():Moving{const g=new T.Group(),turf=new Mason(),cliff=new Mason(),rock=new Mason(),path=new Mason(),boards=new Mason(),frame=timber(.2),rail=timber(.1),koa=timber(.14),thatch=new Mason(),metal=new Mason(),glow=new Mason(),face=new Mason(),stone=new Mason(),palms:T.Matrix4[]=[],shrubs:T.Matrix4[]=[];
 // ---- The headland: grass and rock above the cliff line, each strip of it running from the edge to the rim of the place.
 const NX=80,top=(x:number)=>land(x,edge(x)),X=(j:number)=>-R+.3+(2*R-.6)*j/NX;turf.sheet(24,NX,(i,j)=>{const x=X(j),z0=edge(x),z1=Math.sqrt(Math.max(0,R*R-x*x)),k=i/24,z=z0+(z1-z0)*k**1.2;return [x,land(x,z)+(k<.03?0:0),z];},(i,j)=>{const x=X(j),z0=edge(x),z1=Math.sqrt(Math.max(0,R*R-x*x));return [x,z0+(z1-z0)*(i/24)**1.2];});
 // The cliff: columns and ledges of lava from the top down into the sea, undercut where the waves work.
 cliff.sheet(16,NX*2,(i,j)=>{const x=-R+.3+(2*R-.6)*j/(NX*2),k=i/16,y=top(x)+.05-(top(x)+1.4)*k,z=edge(x)-.05,cut=.5*Math.exp(-((y-SEA-.6)**2)/.5)-.25*k,col=.22*Math.sin(x*4.2+3*noise(x,y*.4,2))*(1-k*.5);return [x,y,z-cut+col+.45*rough(x*.5,y*.6,3,3)*Math.min(1,k*6)];},(i,j)=>[j/(NX*2)*2*R,i/16*(TOP+1.4)],true);
 for(let i=0;i<18;i++){const x=-17+i*2+noise(i,2,3)*1.2,z=edge(x)-1.2-1.6*noise(i*1.7,4,1),s=.6+.9*noise(i*2.1,5,2);if(Math.hypot(x,z)<R-1)mound(rock,x,z,s*1.3,s,s*.9,i*3.3,{y:-.3,nu:8,nv:14});}
 const water=sea(R,SEA,(x,z)=>Math.min(1,Math.max(0,(edge(x)-z-1)/8)),{shallow:'#2f8f95',far:'#0b4864',a0:-.05,a1:-Math.PI+.05,nr:14});g.add(water.mesh);
 const line=Array.from({length:61},(_,i)=>{const x=-18+i*.6;return [x,SEA,edge(x)-.3] as V3;}),foam=surf(line,()=>[0,-1],3.2,{rows:3,speed:.06});g.add(foam.mesh);
 const spray=vapour(Array.from({length:44},(_,i)=>{const x=-17+i*.8;return {from:[x,SEA+.2,edge(x)-.6] as V3,drift:[0,1.1+.6*noise(i,3,3),.25] as V3,size:.8,grow:2.4,life:2.8+(i%5)*.5};}),{thick:.26,fall:1.6});g.add(spray.mesh);
 // ---- The railing along the whole cliff, a metre back from the edge.
 for(const e of [-1,1]){const rl:V3[]=[];for(let x=6.8;x<=19.01;x+=1){const z=edge(e*x)+1.1;if(Math.hypot(x,z)<19.4)rl.push([e*x,land(e*x,z),z]);}guard(rail,rl,{high:1.1,gap:1.8});}
 // ---- The lookout: a deck that reaches a little over the edge, a thatched shelter at its back, telescopes along the rail.
 const DZ=edge(0)+1.4,DY=TOP+.35;deck(boards,frame,[-6.8,DY,DZ],[6.8,DY,DZ],4.6,{foot:TOP-1.2,pile:2.3});for(const x of [-6.6,-3.3,0,3.3,6.6])frame.rod([x,DY-.3,DZ-2.2],[x,top(x)-1.6,edge(x)+.3],.09,8);
 guard(rail,[[-6.8,DY,DZ+1.2],[-6.8,DY,DZ-2.3],[6.8,DY,DZ-2.3],[6.8,DY,DZ+1.2]],{high:1.1,gap:1.7});for(const x of [-5.4,-1.8,1.8,5.4])scope(metal,x,DZ-1.6,Math.PI,DY);
 {const z=DZ+1;for(const a of [-1,1])for(const b of [-1,1])koa.rod([a*2.6,DY,z+b*1.2],[a*2.6,DY+2.6,z+b*1.2],.11,10,.1);for(const b of [-1,1])koa.box(0,DY+2.65,z+b*1.2,5.6,.2,.22);hip(thatch,0,z,DY+2.75,3.6,2.2,2.2,{thick:.26});seat(koa,stone,-1.3,z+.2,Math.PI,DY,1.6);seat(koa,stone,1.3,z+.2,Math.PI,DY,1.6);}
 // Steps from the path up onto the deck, and the path itself from the gate, paved with flat stones.
 for(let i=0;i<3;i++)stone.box(0,DY-.12-i*.12,DZ+2.6+i*.32,2.2,.12+(2-i)*.0,.34);
 path.sheet(40,6,(i,j)=>{const z=DZ+3.4+(19.6-DZ-3.4)*i/40,x=(j/6-.5)*2.4+.6*Math.sin(z*.25);return [x,land(x,z)+.06,z];},(i,j)=>{const z=DZ+3.4+(19.6-DZ-3.4)*i/40;return [(j/6-.5)*2.4,z];});
 for(let z=17;z>DZ+4;z-=4.2)for(const e of [-1,1]){const x=e*1.9+.6*Math.sin(z*.25);postLamp(metal,glow,x,z,land(x,z),2.8);}
 board(rail,face,-3.6,DZ+4.4,.35,1.4,.9,land(-3.6,DZ+4.4)-.05);board(rail,face,3.8,DZ+4.2,-.35,1.4,.9,land(3.8,DZ+4.2)-.05);
 // Lava boulders in the grass, palms bent by the trade wind, shrubs.
 for(const [x,z,s] of [[-9,5,1.2],[10.5,3,1],[-12.5,10,.8],[7,12,.7],[-5,13,.6],[13,-1,.9]] as const)mound(rock,x,z,s*1.4,s,s*.8,x+z,{y:land(x,z)-.3,nu:8,nv:16});
 for(const [x,z,k] of [[-11,2,.95],[-8.6,8.6,.85],[11.6,6,.9],[9,-1.5,.8],[-14,-2,.75]] as const)palms.push(spot(x,land(x,z)-.05,z,k,x,-.1,.05));
 for(let i=0;i<40;i++){const x=-18+i*.9,z=edge(x)+2.2+2.5*noise(i,2,8);if(Math.abs(x)<8||Math.hypot(x,z)>R-1)continue;shrubs.push(spot(x,land(x,z)-.05,z,.6+.4*noise(i,5,1),i));}for(let i=0;i<24;i++){const a=.3+i/23*(Math.PI-.6),x=Math.cos(a)*18.6,z=Math.sin(a)*18.6;if(Math.abs(x)<3)continue;shrubs.push(spot(x,land(x,z)-.05,z,.7+.3*noise(i,7,1),i));}
 // ---- The whale of bronze, on a foot of lava that the sea washes round.
 const cast=new T.Mesh(LEAP,polish(new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.7})));cast.position.set(WX,SEA,WZ);cast.rotation.y=-1.5;cast.castShadow=cast.receiveShadow=true;g.add(cast);for(let i=0;i<7;i++){const a=i/7*TAU+.3;mound(rock,WX+Math.cos(a)*1.75,WZ+.3+Math.sin(a)*1.6,.8+.3*noise(i,1,4),.7,.5+.35*noise(i,3,2),i*4.1,{y:-.05,nu:7,nv:12});}
 const wash=surf(Array.from({length:49},(_,i)=>{const a=-i/48*TAU;return [WX+Math.cos(a)*2.1,SEA+.005,WZ+.3+Math.sin(a)*1.95] as V3;}),i=>[Math.cos(-i/48*TAU),Math.sin(-i/48*TAU)],3.2,{rows:3,speed:.06});g.add(wash.mesh);
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 add(turf,laid('grass',3,'#a9bd78',.96),false);
 add(cliff,lava('#38332f',1.1));add(rock,lava('#3c3632',.9));add(path,laid('paving',1.8,'#8d857a',.9),false);add(boards,planks({color:'#9c7a58',wide:.15,long:3,rough:.7,worn:.4}));add(frame,planks({color:'#6e5440',wide:.2,long:3,rough:.8,worn:.3}));add(rail,planks({color:'#a88a66',wide:.1,long:2,rough:.65,worn:.35}));add(koa,planks({color:'#87512c',wide:.14,long:2.6,rough:.5,worn:.15}));add(thatch,straw());add(stone,lava('#45403b',-5));
 add(metal,polish(new T.MeshStandardMaterial({color:'#3f4a52',roughness:.35,metalness:.75})));add(glow,shining('#ffd49a',5,.3),false);
 {const cv=document.createElement('canvas');cv.width=256;cv.height=168;const x=cv.getContext('2d')!;x.fillStyle='#f4efe2';x.fillRect(0,0,256,168);x.fillStyle='#1f4f73';x.fillRect(0,110,256,58);x.fillStyle='#24323e';x.beginPath();x.moveTo(30,104);x.bezierCurveTo(60,62,150,52,206,86);x.lineTo(236,64);x.lineTo(228,96);x.lineTo(240,118);x.lineTo(206,104);x.bezierCurveTo(150,124,70,124,30,104);x.fill();x.beginPath();x.moveTo(96,108);x.lineTo(74,138);x.lineTo(118,112);x.fill();x.fillStyle='#f4efe2';x.beginPath();x.arc(52,92,4,0,TAU);x.fill();x.strokeStyle='#f4efe2';x.lineWidth=3;for(let i=0;i<4;i++){x.beginPath();x.moveTo(40+i*40,140);x.quadraticCurveTo(60+i*40,128,80+i*40,140);x.stroke();}const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;add(face,new T.MeshStandardMaterial({map:t,roughness:.6}),false);}
 for(const p of palmTree())many(g,p.geometry,p.material as T.Material,palms);many(g,bush().leaves[1],foliage('bush'),shrubs);
 return {group:g,tick:t=>{water.tick(t);foam.time.value=wash.time.value=t;spray.time.value=t;}};}
