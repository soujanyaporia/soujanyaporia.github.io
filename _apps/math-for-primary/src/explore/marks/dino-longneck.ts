import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {boulder,many,meadow,put,tufts} from './country-kit';
import {lantern,stillWater} from './wilds-kit';
import {Mason} from '../mason';
import {shining} from '../stuff';
import {Beast,bell,blink,chain,curve,crag,cycad,fold,frond,grown,mix,noise,sat,soft,tone,type Look,type P3} from './dino-kit';

/**
 * Long-neck Lake. Two Brachiosaurus, the greater one 21 m from nose to tail: front legs longer than the hind ones, so that the back
 * slopes; a neck of nearly 8 m; a small head with a high arch over the nose. One looks out over the trees; the other drinks.
 */
const NZ=[3.1,4.0,4.9,5.8,6.7,7.6,8.5,9.4,10.12],TZ=[2.7,3.7,4.8,5.9,7.0,8.0],WATER=.15,MOUTH=new T.Vector3(0,7.14,11.12);
function* brachio(){const b=new Beast(),root=b.bone('root',-1,[0,0,0]),ribs=b.bone('ribs',root,[0,4.1,.4]);
 const spine=b.hose([[0,1.75,-9.4],[0,1.9,-7.6],[0,2.45,-5.6],[0,3.15,-3.9],[0,3.55,-2.7],[0,3.62,-1.6],[0,3.78,-.3],[0,4.08,1.0],[0,4.5,2.1],[0,4.95,3.0],[0,5.38,4.1],[0,5.9,5.6],[0,6.46,7.2],[0,7.0,8.8],[0,7.4,10.1],[0,7.47,10.45]],
  [[.03,.03,.03],[.12,.13,.14],[.26,.29,.31],[.46,.5,.54],[.74,.7,.86],[.95,.86,1.16],[1.18,.96,1.36],[1.2,1.05,1.44],[1.0,1.04,1.36],[.72,.8,1.06],[.52,.6,.74],[.41,.46,.54],[.34,.38,.43],[.28,.31,.35],[.215,.235,.26],[.18,.19,.2]],.25,46);
 const yAt=(z:number)=>{let y=0;for(let i=0;i<=spine.n;i++){y=spine.h[i*12+1];if(spine.h[i*12+2]>=z)break;}return y;},neck:number[]=[],tail:number[]=[];
 NZ.forEach((z,i)=>neck.push(b.bone(i===8?'head':'neck',i?neck[i-1]:root,[0,i===8?7.42:yAt(z),z])));TZ.forEach((z,i)=>tail.push(b.bone('tail',i?tail[i-1]:root,[0,yAt(-z),-z])));const head=neck[8];
 for(const s of [1,-1]){
  b.egg([s*.62,4.5,2.25],[.42,1.05,.72],.35,[.25,0,0]);b.egg([s*.5,3.75,-1.75],[.5,.85,.8],.35);b.egg([s*.34,3.1,-3.1],[.32,.42,.95],.3,[-.3,0,0]);
  /* Front leg: a tall straight pillar on a horseshoe of bones. */const f=s>0?.28:-.22,sh:P3=[s*.84,4.5,2.35],el:P3=[s*.97,2.75,2.02+f*.5],wr:P3=[s*.94,1.22,2.2+f],ft:P3=[s*.94,.16,2.22+f];
  b.hose([sh,[s*.93,3.6,2.15+f*.2],el,[s*.95,1.95,2.12+f*.8],wr,ft],[[.4,.62,.62],[.38,.5,.52],[.29,.35,.36],[.25,.29,.31],[.215,.24,.24],[.27,.29,.27]],.2,12);
  b.egg([s*.97,2.78,1.86+f*.5],[.22,.26,.2],.15);b.egg([s*.94,.12,2.26+f],[.31,.17,.33],.1);
  b.spike([[s*.76,.24,2.42+f],[s*.69,.13,2.52+f],[s*.68,.04,2.6+f]],t=>.075*(1-t)**.6+.003,nail,root);for(const a of [-.55,0,.55])b.egg([s*.94+Math.sin(a)*.27,.1,2.28+f+Math.cos(a)*.29],[.085,.1,.07],.05);
  /* Hind leg. */const h=s>0?-.3:.3,hp:P3=[s*.62,3.6,-1.85],kn:P3=[s*.84,2.02,-1.45+h*.6],an:P3=[s*.82,.72,-1.9+h],hf:P3=[s*.82,.17,-1.78+h];
  b.hose([hp,[s*.76,2.8,-1.68+h*.3],kn,[s*.84,1.35,-1.68+h*.85],an,hf],[[.42,.72,.78],[.42,.58,.62],[.32,.36,.39],[.27,.29,.36],[.23,.25,.27],[.3,.32,.29]],.2,12);
  b.egg([s*.82,.13,-1.66+h],[.34,.18,.42],.1);for(const [a,k] of [[-.5,1.1],[0,1],[.45,.8]] as const){const c=Math.sin(a*s+.12*s),d=Math.cos(a),x=s*.82+c*.32,z=-1.66+h+d*.38;b.egg([x,.12,z-.03],[.1,.11,.1],.05);b.spike([[x-c*.05,.17,z-d*.02],[x+c*.06,.13,z+d*.08],[x+c*.1,.03,z+d*.13]],t=>(.075*(1-t)**.5+.004)*k,nail,root,{flat:1.2,side:[d,0,-c]});}}
 // ---- The head: 85 cm, a high arch of bone over the nose, a broad blunt muzzle.
 b.egg([0,7.52,10.4],[.19,.18,.28],.1);b.hose([[0,7.47,10.45],[0,7.42,10.72],[0,7.33,11.0]],[[.175,.14,.14],[.155,.12,.11],[.145,.085,.075]],.07,6);b.egg([0,7.64,10.58],[.075,.13,.19],.11,[.35,0,0]);
 b.hose([[0,7.31,10.32],[0,7.26,10.65],[0,7.215,10.97]],[[.14,.08,.08],[.12,.07,.06],[.118,.06,.05]],.025,5);
 const mouth=curve([10.4,7.32],[10.55,7.295],[10.8,7.265],[11.0,7.25],[11.15,7.255]);
 for(const s of [1,-1]){b.egg([s*.13,7.41,10.36],[.075,.17,.16],.08);b.egg([s*.195,7.515,10.6],[.05,.048,.055],.03,[0,0,0],true);b.bar([s*.145,7.585,10.7],[s*.165,7.58,10.52],.028,.03,.04);b.bar([s*.15,7.455,10.7],[s*.165,7.46,10.52],.02,.022,.04);b.egg([s*.075,7.385,11.04],[.022,.018,.03],.02,[.3,s*.4,0],true);b.egg([s*.205,7.47,10.28],[.02,.035,.018],.04,[0,0,0],true);}
 // ---- Colours: slate and olive above, warm grey on the sides, paler below; soft pale rings on the neck.
 const TOP=tone('#39392b'),SIDE=tone('#6b6248'),LOW=tone('#ab9b78'),SPOT=tone('#2a2a20'),RING=tone('#948a66'),LIP=tone('#35302a'),put3=(o:P3,c:P3,k:number)=>{o[0]+=(c[0]-o[0])*k;o[1]+=(c[1]-o[1])*k;o[2]+=(c[2]-o[2])*k;};
 const paint=(x:number,y:number,z:number,nx:number,ny:number,nz:number,shade:number):Look=>{void nx;void nz;const leg=soft(2.9,2.0,y)*soft(3.3,2.9,z)*soft(-3.4,-2.6,z),on=Beast.on(spine,x,leg>.5?3.4:y,z),n1=noise(x*.9+9,y*.9,z*.9),n2=noise(x*3.4,y*3.4+4,z*3.4),n3=noise(x*13,y*13,z*13),hi=sat(on.up*.5+.5)*(1-leg)+leg*.45,face=soft(10.2,10.5,z),c:P3=[...SIDE];
  put3(c,TOP,soft(.5,.88,hi+(n1-.5)*.4));put3(c,LOW,soft(.42,.1,hi+(n1-.5)*.25)*(.5+.5*soft(.3,-.6,ny)));put3(c,SPOT,.5*soft(.54,.72,n2*.6+n1*.4)*soft(.3,.6,hi));
  const r=.5+.5*Math.sin(z*3.6+1.6*noise(z*.8,y,x*.8));put3(c,RING,.55*soft(.62,.95,r)*soft(3.2,4.6,z)*soft(10,9.2,z)*soft(.35,.6,hi)*soft(1.05,.8,hi));put3(c,TOP,leg*.45*soft(1.2,.3,y));
  if(face>0){put3(c,SIDE,face*.4);const m=Math.abs(y-mouth(z)),d=Math.sqrt((z-10.6)**2+(y-7.515)**2);put3(c,LIP,face*soft(.02,.005,m)*soft(10.4,10.5,z)*.85);put3(c,SPOT,face*.7*soft(.1,.05,d));put3(c,LOW,face*.5*soft(7.28,7.18,y));}
  const g=(.8+.26*n2+.14*(n3-.5))*mix(.48,1,shade);return {r:c[0]*g,g:c[1]*g,b:c[2]*g,big:mix(.85,.3,face),fine:.8,wet:face*.25*soft(.02,.005,Math.abs(y-mouth(z)))};};
 // ---- Folds, as an elephant has: rings on the neck, sags at shoulder and flank, creases at knee and heel.
 const relief=(x:number,y:number,z:number,nx:number,ny:number,nz:number)=>{void ny;void nz;const ax=Math.abs(x);let d=(noise(x*1.5,y*1.5,z*1.5)-.5)*.07*soft(10,9,z);
  if(z>2.6&&z<10.3){const k=soft(2.6,3.6,z)*soft(10.3,9.9,z),q=soft(5,9,z),wv=.5*noise(x*1.9+3,y*1.4,z*.7),n=noise(ax*1.3+5,y*1.1-z*.3+wv,(z+y*.25+wv)*mix(2.2,3.6,q));d-=mix(.03,.017,q)*k*bell(n-.5,.1);d+=.01*k*fold(n);}
  if(z>-1.6&&z<2.4&&y>3)d+=.014*Math.sin((z+(y-4)*.35)*8.5)*soft(-1.4,-.8,z)*soft(2.4,1.7,z)*soft(4.9,4.5,y)*Math.abs(nx);
  if(z<3.1&&z>-3.4){const n=noise(ax*1.2+2,y*1.9+z*.7,z*1.3);d-=.045*bell(n-.5,.1)*soft(4.6,3.6,y)*soft(.3,.8,y);const m=noise(ax*3+2,y*5+z,z*2.4);d-=.02*bell(m-.5,.12)*soft(2.4,1.9,y)*soft(.3,.5,y);}
  if(z<-2.6){const n=noise(ax*1.2+7,y*1.2,z*1.8);d-=.035*bell(n-.5,.11)*soft(-8.5,-5.5,z);}
  if(z>10.25){d+=.008*(noise(x*24,y*24,z*24)-.5);const m=y-mouth(z),g=soft(10.42,10.52,z);d-=.018*bell(m,.008)*g;d+=.006*(bell(m-.022,.013)+bell(m+.02,.012))*g;}return d;};
 const weigh=(x:number,y:number,z:number):[number,number][]=>{void x;if(z>2.4&&y>4.0-.6*(z-2.8))return chain(z+(y-5)*.2*soft(5,3,z),NZ,neck,root);if(z<-2.2&&y>1.5&&y>2.6+(z+2.6)*.6)return chain(-z,TZ,tail,root);const r=soft(-1.5,-.5,z)*soft(2.4,1.4,z)*soft(2.3,3.0,y);return [[ribs,r],[root,1-r]];};
 yield* b.cover({patches:[{lo:[-.36,7.0,10.16],hi:[.36,7.95,11.3],c:.0165},{lo:[-1.45,-.08,1.55],hi:[1.45,.55,3.0],c:.05},{lo:[-1.45,-.08,-2.7],hi:[1.45,.55,-.7],c:.05},{lo:[-.75,4.2,3.9],hi:[.75,8.0,10.4],c:.062},{lo:[-.45,1.4,-9.6],hi:[.45,3.2,-5.4],c:.06},{lo:[-1.75,.4,-5.6],hi:[1.75,6.6,4.2],c:.098}],relief,paint,weigh});
 const lids=[1,-1].map(s=>b.eye([s*.158,7.515,10.605],.043,[s*.9,.02,.42],head,['#5e3d1c','#2b1a0c'],{r:.05,g:.05,b:.037,big:0,fine:.8,wet:.05},{iris:.95,pupil:.45,open:.33,low:.5}));
 return {geo:b,lids,bones:{ribs,neck,tail,root}};}
const NAIL=tone('#5d5444'),NAILT=tone('#8a7f69');function nail(t:number):Look{const k=soft(.3,1,t);return {r:mix(NAIL[0],NAILT[0],k),g:mix(NAIL[1],NAILT[1],k),b:mix(NAIL[2],NAILT[2],k),big:0,fine:.3,wet:.2};}
const SHAPE=await grown(brachio());
/** One animal of the shape. `down` bends its neck to the water; `seed` gives it moments of its own. */
function one(first:{mesh:T.SkinnedMesh}|null,down:boolean,seed:number){const {geo,lids,bones:B}=SHAPE,m=geo.mesh(first?.mesh.geometry),b=m.bones;let dip=1;
 const pose=(t:number)=>{t+=seed*31;const s=(p:number,o=0)=>Math.sin(t*6.2832/p+o),look=down?.015*s(23):.32*s(29)+.12*s(12.7,1);b[B.ribs].scale.set(1+.012*s(6.2),1+.01*s(6.2),1);
  B.neck.forEach((n,i)=>{if(i===8)b[n].rotation.set(down?.02+.03*s(5.2):.78+.05*s(15),look*.6,.04*s(19)*(down?0:1));else if(down)b[n].rotation.set(dip*[.32,.27,.17,.09,.05,.03,.02,.01][i],look*.12+.03,0);else b[n].rotation.set([-.17,-.16,-.13,-.1,-.08,-.06,-.05,-.04][i]+.012*s(17,-i*.4),look*.1,0);});
  B.tail.forEach((n,i)=>b[n].rotation.set([.02,.02,0,-.03,-.05,-.06][i]+.012*s(11,-i*.5),(.035+.014*i)*s(14.5,-i*.5)+(seed?.05:-.04),0));const q=blink(t,seed)*.86;lids.forEach(l=>b[l.bone].quaternion.setFromAxisAngle(l.axis,q));};
 /** Bends the neck just so far that the lips touch the water, `level` above the feet. */
 const reach=(t:number,level:number)=>{pose(t);let lo=.5,hi=1.9;const v=new T.Vector3();for(let i=0;i<18;i++){dip=(lo+hi)/2;pose(t);m.mesh.updateMatrixWorld(true);v.copy(MOUTH).applyMatrix4(b[B.neck[8]].matrixWorld.clone().multiply(m.mesh.skeleton.boneInverses[B.neck[8]]));if(m.mesh.worldToLocal(v).y>level)lo=dip;else hi=dip;}return v;};
 return {...m,pose,reach};}
// ---- The lake, its bank of mud, and the meadow round it.
const LX=2.6,LZ=1.2,shore=(x:number,z:number)=>{const a=Math.atan2(x-LX,z-LZ);return Math.sqrt(((x-LX)/8.2)**2+((z-LZ)/6.3)**2)*(1+.09*Math.sin(a*3+1)+.06*Math.sin(a*5+2.2)+.03*Math.sin(a*9));},lift=(x:number,z:number)=>.3*soft(.9,1.3,shore(x,z))*soft(21.5,17,Math.hypot(x,z))+.12*(noise(x*.25,3,z*.25)-.5)*soft(1.3,1.8,shore(x,z))*soft(21,17,Math.hypot(x,z));
export function longneck():Moving{const g=new T.Group(),tall=one(null,false,0),wet=one(tall,true,1),K=.86;tall.mesh.position.set(-8.8,.24,-8.4);tall.mesh.rotation.y=.86;wet.mesh.position.set(13.4,.24,-6);wet.mesh.rotation.y=-1.08;wet.mesh.scale.setScalar(K);g.add(tall.mesh,wet.mesh);
 const muzzle=wet.reach(0,(WATER-.24-.015)/K);wet.mesh.localToWorld(muzzle);
 g.add(meadow(22,`vec2 q=p-vec2(${LX.toFixed(1)},${LZ.toFixed(1)});float a=atan(q.x,q.y),d=length(q/vec2(8.2,6.3))*(1.+.09*sin(a*3.+1.)+.06*sin(a*5.+2.2)+.03*sin(a*9.));return max(smoothstep(1.32,1.08,d),smoothstep(1.4,.5,abs(p.x+.5+.5*sin(p.y*.4)))*smoothstep(6.,9.,p.y));`,lift,44,110));
 const lake=stillWater('#2c4a47'),w=new Mason();w.sheet(1,72,(i,j)=>{const a=j/72*Math.PI*2;return [LX+Math.sin(a)*9.6*i,WATER,LZ+Math.cos(a)*7.5*i];},(i,j)=>[Math.sin(j/72*6.2832)*9.6*i,Math.cos(j/72*6.2832)*7.5*i]);const sheet=w.mesh(lake.mat,false);g.add(sheet);
 /* Rings run out from where it drinks. */const rings=[0,1,2,3].map(()=>{const o=new T.Mesh(new T.RingGeometry(.955,1,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#cfe4e8',transparent:true,depthWrite:false}));o.position.set(muzzle.x,WATER+.012,muzzle.z);o.renderOrder=2;g.add(o);return o;});
 const stone=crag(),kinds=[boulder(1.5,1,1.2,3,{cut:[5,5,5],round:3.2,wear:.32}),boulder(1.1,.6,1.4,8,{cut:[5,4,5],round:3,wear:.3})],spots:T.Matrix4[][]=[[],[]],fern:T.Matrix4[]=[],reeds:[number,number,number,number][]=[],grass:[number,number,number,number][]=[];
 const busy=(x:number,z:number)=>Math.hypot(x+8,z+7)<5.5||Math.hypot(x-13,z+6)<5.5||z>6&&Math.abs(x)<3.4,Y=(x:number,z:number)=>.09+lift(x,z);
 for(let i=0;i<26;i++){const a=i/26*6.2832+.13*Math.sin(i*7),q=1.02+.16*noise(i*1.7,2,2),x=LX+Math.sin(a)*8.2*q,z=LZ+Math.cos(a)*6.3*q;if(Math.hypot(x-muzzle.x,z-muzzle.z)<4.5||busy(x,z))continue;if(i%3===0)spots[i%2].push(put(x,.0,z,i*2,.4+.7*noise(i,1,5)));else for(let e=0;e<5;e++){const X=x+Math.sin(e*2.4+i)*.5,Z=z+Math.cos(e*2.4+i)*.5;reeds.push([X,Z,1.0+.6*noise(i,e,1),Y(X,Z)-.05]);}}
 for(let i=0;i<150;i++){const a=i*2.39996,r=21*Math.sqrt((i+.5)/150),x=Math.sin(a)*r,z=Math.cos(a)*r;if(shore(x,z)<1.35||Math.abs(x+.5)<1.6&&z>6)continue;if(i%7===0&&!busy(x,z))fern.push(put(x,Y(x,z)-.04,z,i,1.1+.9*noise(i*1.3,7,3)));else grass.push([x,z,.35+.4*noise(i,2,8),Y(x,z)-.03]);}
 kinds.forEach((k,i)=>g.add(many(k,stone,spots[i],true)));g.add(many(cycad({high:.06,thick:.07,leaves:12,long:1.05,droop:.62,pairs:13,seed:4}),frond(),fern,true),tufts([...reeds,...grass],.3));
 g.add(many(cycad({high:3.4,thick:.15,leaves:18,long:2.3,droop:.7,pairs:21}),frond(),[[-17,-10,1.9],[-13.6,-14.4,1.6],[-3.6,-18.6,2.1],[2.6,-17.8,1.6],[19,-6,1.5],[-19.4,2.4,1.5],[6.6,-19.6,1.8]].map(([x,z,k])=>put(x,Y(x,z)-.1,z,x*2,k)),true));
 const iron=new Mason(),glow=new Mason();lantern(iron,glow,[-8.6,Y(-8.6,11.4),11.4],2.6);lantern(iron,glow,[9.4,Y(9.4,11.6),11.6],2.6);g.add(iron.mesh(new T.MeshStandardMaterial({color:'#2b2d2e',roughness:.6,metalness:.5})),glow.mesh(shining('#ffc98a',1.8,.3),false));
 const tick=(t:number)=>{tall.pose(t);wet.pose(t);lake.tex.offset.set(t*.012,t*.008);rings.forEach((o,i)=>{const u=(t*.16+i/4)%1,s=.16+2.2*u;o.scale.set(s,1,s);(o.material as T.MeshBasicMaterial).opacity=.15*Math.sin(Math.PI*Math.sqrt(u))*(1-u);});};tick(0);return {group:g,tick};}
