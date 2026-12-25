import * as T from 'three';
import {paint,rng} from './kit';

/** The time of day and the weather. Each visit can feel different; the maths never changes. */
export type Time='day'|'sunset'|'night';
export type Weather='clear'|'rain'|'snow';
export interface Mood {time:Time;weather:Weather}
export interface Lit {scene:T.Scene;sun:T.DirectionalLight;hemi:T.HemisphereLight;dayFog:string;haze:[number,number];daySky:T.Texture;water:T.Mesh|null;waterDay:number;bulbs:T.MeshStandardMaterial|null;lamps:T.Vector3[];ground:T.Material[];leaves:T.Material[];low:boolean}
const SUN=new T.Vector3(.715,.471,.517).normalize();
/** Where a direction lands on a round-the-world picture, as fractions of its width and height. */
const onSky=(d:T.Vector3)=>[Math.atan2(d.z,d.x)/(2*Math.PI)+.5,.5-Math.asin(d.y)/Math.PI] as const;
const skies=new Map<string,T.Texture>();
function sky(kind:'night'|'sunset'|'grey'){const known=skies.get(kind);if(known)return known;
 const W=1536,H=768,t=paint(W,H,c=>{const r=rng(5),g=c.createLinearGradient(0,0,0,H*.56),stops=kind==='night'?['#050b22','#0d1a42','#243a75','#4a5c96']:kind==='sunset'?['#33458a','#7c6aa6','#e58f7f','#ffc27a']:['#74889b','#8fa1b0','#aebcc6','#c9d3d9'];stops.forEach((s,i)=>g.addColorStop(i/3,s));c.fillStyle=g;c.fillRect(0,0,W,H);
  const [u,v]=onSky(SUN),x=u*W,y=kind==='sunset'?H*.46:v*H;
  if(kind==='night'){for(let i=0;i<900;i++){const q=r();c.globalAlpha=.25+r()*.75;c.fillStyle=q>.85?'#ffe9c4':'#ffffff';c.beginPath();c.arc(r()*W,r()**1.4*H*.5,.4+q*q*1.5,0,7);c.fill();}c.globalAlpha=1;const m=c.createRadialGradient(x,y,8,x,y,150);m.addColorStop(0,'rgba(255,250,225,.75)');m.addColorStop(.2,'rgba(210,222,255,.25)');m.addColorStop(1,'rgba(160,185,255,0)');c.fillStyle=m;c.fillRect(x-160,y-160,320,320);c.fillStyle='#fffbe9';c.beginPath();c.arc(x,y,25,0,7);c.fill();c.fillStyle='rgba(214,208,186,.6)';for(const [a,b,q] of [[-8,-5,5],[7,6,7],[4,-11,3]]){c.beginPath();c.arc(x+a,y+b,q,0,7);c.fill();}}
  if(kind==='sunset'){const m=c.createRadialGradient(x,y,6,x,y,330);m.addColorStop(0,'rgba(255,246,214,1)');m.addColorStop(.09,'rgba(255,221,150,.9)');m.addColorStop(.4,'rgba(255,170,110,.35)');m.addColorStop(1,'rgba(255,150,110,0)');c.fillStyle=m;c.fillRect(x-340,y-340,680,680);}
  if(kind!=='night'){c.filter='blur(9px)';for(let i=0;i<(kind==='grey'?150:46);i++){const a=r()*W,b=H*(kind==='grey'?.02+r()*.44:.2+r()*.24),w=60+r()*(kind==='grey'?190:230),h=kind==='grey'?16+r()*36:4+r()*9;c.globalAlpha=kind==='grey'?.16+r()*.22:.3+r()*.3;c.fillStyle=kind==='grey'?(r()>.45?'#dfe6ea':'#66798a'):r()>.4?'#ffd2b0':'#a87ba6';for(const o of [-W,0,W]){c.beginPath();c.ellipse(a+o,b,w,h,0,0,7);c.fill();}}c.filter='none';c.globalAlpha=1;}});
 t.mapping=T.EquirectangularReflectionMapping;t.wrapT=T.ClampToEdgeWrapping;skies.set(kind,t);return t;}
/** Rain or snow that falls round the camera. Each drop wraps from the bottom to the top, so a few look like many. */
function falling(kind:'rain'|'snow',low:boolean){const n=(kind==='rain'?1500:1100)*(low?.55:1)|0,r=rng(3),p:number[]=[],k:number[]=[],BOX=new T.Vector3(70,44,70);
 for(let i=0;i<n;i++){const at=[r()*BOX.x,r()*BOX.y,r()*BOX.z],q=.6+r()*.8;if(kind==='rain'){p.push(...at,...at);k.push(0,q,1,q);}else{p.push(...at);k.push(0,q);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(k,2));g.boundingSphere=new T.Sphere(new T.Vector3(),1e5);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},eye:{value:new T.Vector3()},box:{value:BOX},ink:{value:new T.Color(kind==='rain'?'#dcebf5':'#ffffff')},px:{value:Math.min(2,devicePixelRatio||1)}},
  vertexShader:kind==='rain'?'attribute vec2 k;uniform float t;uniform vec3 eye,box;varying float a;void main(){vec3 q=position+vec3(t*3.,-t*34.*k.y,0.);q=mod(q-eye+box*.5,box)-box*.5+eye;q+=vec3(-.08,.9,0.)*k.x;vec4 v=viewMatrix*vec4(q,1.);a=.5*smoothstep(1.5,5.,-v.z);gl_Position=projectionMatrix*v;}'
   :'attribute vec2 k;uniform float t,px;uniform vec3 eye,box;varying float a;void main(){vec3 q=position+vec3(sin(t*.7*k.y+position.y)*1.4,-t*3.2*k.y,cos(t*.5+position.x)*1.2);q=mod(q-eye+box*.5,box)-box*.5+eye;vec4 v=viewMatrix*vec4(q,1.);a=smoothstep(1.,4.,-v.z);gl_PointSize=clamp(95.*k.y/-v.z,2.,13.)*px;gl_Position=projectionMatrix*v;}',
  fragmentShader:kind==='rain'?'uniform vec3 ink;varying float a;void main(){gl_FragColor=vec4(ink,a);}':'uniform vec3 ink;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(ink,a*smoothstep(.5,.18,d));}'});
 return kind==='rain'?new T.LineSegments(g,m):new T.Points(g,m);}
const glowMap=()=>paint(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,226,160,1)');g.addColorStop(.25,'rgba(255,205,120,.45)');g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.fillRect(0,0,128,128);});

export class Atmosphere{
 private extra=new T.Group();private fall:T.LineSegments|T.Points|null=null;mood:Mood={time:'day',weather:'clear'};private warm=new Map<T.Material,number>();
 /** How far one can see: close when driving, far when looking down at the map. */
 near=110;far=560;
 constructor(private w:Lit){w.scene.add(this.extra);}
 set({time,weather}:Mood){const {scene,sun,hemi,low}=this.w;this.mood={time,weather};this.extra.clear();this.fall=null;
  const wet=weather!=='clear',night=time==='night',eve=time==='sunset';
  scene.background=night?sky('night'):eve&&!wet?sky('sunset'):wet?sky('grey'):this.w.daySky;scene.backgroundIntensity=night?1.05:eve?1.15:wet?1.1:1.45;
  sun.color.set(night?'#a9c0ff':eve?'#ffb274':wet?'#eef2f5':'#fff0d2');sun.intensity=night?1.5:eve?3.6:wet?1.7:4.2;
  hemi.color.set(night?'#8ea6e8':eve?'#ffd9c4':'#eaf4ff');hemi.groundColor.set(night?'#2b3a52':eve?'#a88a78':weather==='snow'?'#dfe8f0':'#b9c79a');hemi.intensity=night?.75:eve?.85:wet?1.15:.8;
  scene.environmentIntensity=night?.38:eve?.95:wet?1.15:1.45;
  const fog=scene.fog as T.Fog;fog.color.set(night?'#2a3c6c':eve&&!wet?'#f3b18f':wet?'#bfcad2':this.w.dayFog);[this.near,this.far]=wet&&!night?[60,380]:this.w.haze;
  const m=this.w.water?.material as (T.ShaderMaterial&{color?:T.Color})|undefined,u=m?.uniforms;if(u?.waterColor){u.waterColor.value.set(night?0x10264f:eve?0x8a6a7c:this.w.waterDay);u.sunColor.value.set(night?0xb9ccff:eve?0xffb070:wet?0x9aa6ad:0xfff0d0);}else if(m?.color)m.color.set(night?0x14305f:eve?0x9a7f8c:this.w.waterDay);
  // Windows and lamps shine after dark.
  scene.traverse(o=>{const q=(o as T.Mesh).material;for(const x of q?[q].flat():[]){const s=x as T.MeshStandardMaterial;if(!s.emissiveMap||s.userData.own)continue;if(!this.warm.has(s))this.warm.set(s,s.emissiveIntensity);s.emissiveIntensity=night?Math.max(1.5,this.warm.get(s)!*3):eve?Math.max(.7,this.warm.get(s)!*1.5):this.warm.get(s)!;}});
  if(this.w.bulbs)this.w.bulbs.emissiveIntensity=night?3.2:eve?1.8:.35;
  // Snow lies on the grass and the leaves.
  const white=new T.Color('#e8f0f8');for(const [list,k] of [[this.w.ground,night?.2:.62],[this.w.leaves,night?.07:.2]] as [T.Material[],number][])for(const x of list){const s=x as T.MeshStandardMaterial;if(!s.emissive||s.emissiveMap)continue;s.emissive.copy(white);s.emissiveIntensity=weather==='snow'?k:0;}
  if(night||eve){const glow=glowMap(),g=new T.BufferGeometry().setFromPoints(this.w.lamps.map(p=>p.clone().setY(3.4)));this.extra.add(new T.Points(g,new T.PointsMaterial({map:glow,size:night?5.2:3.2,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:night?.85:.5,fog:false})));
   if(night){const pool=new T.InstancedMesh(new T.PlaneGeometry(8.5,8.5).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.34}),this.w.lamps.length),x=new T.Matrix4();this.w.lamps.forEach((p,i)=>pool.setMatrixAt(i,x.makeTranslation(p.x,.16+i%2*.01,p.z)));pool.frustumCulled=false;this.extra.add(pool);}}
  if(wet){this.fall=falling(weather as 'rain'|'snow',low);this.extra.add(this.fall);}}
 tick(t:number,eye:T.Vector3,still:boolean){if(!this.fall)return;const u=(this.fall.material as T.ShaderMaterial).uniforms;if(!still)u.t.value=t%4000;u.eye.value.copy(eye);}
}
export const forgetSkies=()=>{for(const t of skies.values())t.dispose();skies.clear();};
