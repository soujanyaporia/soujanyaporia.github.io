import '../../explore/thrift';
import {Curtain} from '../../explore/curtain';
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Water} from 'three/examples/jsm/objects/Water.js';
import {coarse,fuse,gloss,many,matt,mesh,paint,put,ripples,rng,speckle,steel,thin,tube,v3} from './kit';
import {palmTree} from '../../explore/palms';
import {forgetBeasts} from './beasts';
import {forget,wear} from './cast';
import {fetchCar,pelicanCar,RED,standing} from './rider';
import {CLOCK,DAY,SUNWARD} from '../../explore/alive';
import {forgetGrown,GROWN,grown} from './grove';
import {Atmosphere,type Mood} from './mood';
import {KIT,type Place,type Plant,type Ride} from './place';
import type {Moving} from './landmarks';
import {fetchClay,unzip} from './sculpt';

/** One world: a loop of road round some water. Each place in ./lands says what stands there. */
export interface View {x:number;y:number;shown:boolean;scale:number}
export type Look='done'|'star'|'next'|'open';
const SUN=v3(.715,.471,.517).normalize(),BASE=import.meta.env.BASE_URL,UP=v3(0,1,0);
const SECT=26;
/** The road round the bay, always 2 units above the water. The bay is on the right. */
const ring=new T.CatmullRomCurve3(Array.from({length:18},(_,i)=>{const a=(80+i*20)/180*Math.PI,w=1+.05*Math.sin(a*3+1)+.035*Math.sin(a*5);return v3(Math.cos(a)*104*w,0,Math.sin(a)*76*w);}),true,'centripetal');
ring.arcLengthDivisions=900;

export class World{
 at=0;cam=0;onFrame:()=>void=()=>{};onArrive:()=>void=()=>{};stats={corners:0,built:0,calls:0,ms:0,steps:[] as number[]};
 private gl:T.WebGLRenderer;scene=new T.Scene();private eye=new T.PerspectiveCamera(46,1,.5,900);private sun=new T.DirectionalLight('#fff0d2',4.2);
 end=ring.getLength();private pads:number[]=[];private starts:number[]=[];private goal=0;private camGoal=0;private follow=true;private next=0;private done=true;private raf=0;private last=0;private w=1;private h=1;private dead=false;private built=false;private loading=false;private state:Look[]=[];private marks=new T.Group();onStep:(done:number)=>void=()=>{};lost=false;private dpr=1;private slow=0;
 low:boolean;wind={value:0};private ride!:Ride;private beacon=new T.Group();moving:Moving[]=[];boats:{g:T.Group;r:number;a:number;v:number}[]=[];private pals:{act:(p:number|null)=>void}[]=[];private small=new T.Group();private near:{mid:T.Vector3;close:T.Object3D[];far:T.Object3D[]}[]=[];private water:T.Mesh|null=null;private ripple!:T.DataTexture;private look=v3(0,0,0);private greet=0;private face=0;private leap=false;/** The hello view: ahead of the car, to its side, up; then where to look. */shot=[7.2,-1.35,2.5,-.25,1];/** How far the car stands from the middle of a wide screen. */lean=-.2;/** Raises the picture by this part of the screen, to keep the car clear of the lesson card. */lift=0;private hemi=new T.HemisphereLight('#eaf4ff','#b9c79a',.8);private bulbs:T.MeshStandardMaterial|null=null;private lampAt:T.Vector3[]=[];private lawns:T.Material[]=[];private leafy:T.Material[]=[];private air:Atmosphere|null=null;private want:Mood={time:'day',weather:'clear'};private tour=false;private lit='';
 ready:Promise<void>=Promise.resolve();private curtain:Curtain|null=null;
 /** `place` says what this world looks like. */
 constructor(cv:HTMLCanvasElement,private still:boolean,private place:Place){
  this.low=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<620;
  this.gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});this.gl.debug.checkShaderErrors=import.meta.env.DEV;this.gl.toneMapping=T.ACESFilmicToneMapping;this.gl.toneMappingExposure=.96;this.gl.shadowMap.enabled=true;this.gl.shadowMap.type=T.PCFShadowMap;
  cv.addEventListener('webglcontextlost',()=>{this.lost=true;});
  this.dpr=Math.min(this.low?1.5:1.75,devicePixelRatio||1);}
 point(s:number,side=0,up=0){const t=((s/this.end)%1+1)%1,p=ring.getPointAt(t%1),d=ring.getTangentAt(t%1);return p.add(v3(d.z*side,up,-d.x*side));}/* side>0 is the land side */
 heading(s:number){const d=ring.getTangentAt(((s/this.end)%1+1)%1);return Math.atan2(d.x,d.z);}
 /** Put out the stops for a year. The place itself is built only once. */
 lay(counts:number[],state:Look[]){const n=state.length,a=26,b=this.end-26,gap=(b-a)/Math.max(1,n-1);this.pads=state.map((_,i)=>a+i*gap);let k=0;this.starts=counts.map(c=>{const s=k?this.pads[k]-gap/2:0;k+=c;return s;});this.state=state;
  if(this.built)this.stops();else if(!this.loading){const t0=performance.now();this.loading=true;this.ready=this.load().then(()=>{this.stats.built=Math.round(performance.now()-t0);this.built=!this.dead;});this.ready.catch(()=>{});}return this.ready;}
 /** Every plant this place sets out. */
 private names(){const p=this.place.plants,names=new Set<string>([p.water?.[0]??'',...p.shade[0],...p.groves,...p.belt,...p.beds.map(b=>b[0]),'Grass_Common_Short','Rock_Medium_1','Rock_Medium_2']);for(const [k,t] of Object.entries(this.place.tints??{}))if(names.has(k))names.add(t.from);return names;}
 /** The models to fetch: trees and bushes are grown here instead. */
 private needs(){const names=this.names();return KIT.filter(k=>names.has(k)&&!(k in GROWN));}
 private async load(){const began=performance.now();
  const S=this.scene,loader=new GLTFLoader(),pl:Record<string,T.Mesh[]>={},pm=new T.PMREMGenerator(this.gl);
  const [sky,light]=await Promise.all([new T.TextureLoader().loadAsync(`${BASE}models/sky/sky.webp`),new HDRLoader().loadAsync(`${BASE}models/sky/light.hdr`),fetchClay(`${BASE}models/clay/${this.place.clay}.bin.gz`).catch(()=>{/* It is sculpted here instead. */}),fetchCar(),...this.needs().map(async n=>{const g=await loader.parseAsync(await unzip(`${BASE}models/nature/${n}.glb.gz`),`${BASE}models/nature/`),ms:T.Mesh[]=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if((o as T.Mesh).isMesh)ms.push(o as T.Mesh);});pl[n]=ms;})]);
  if(this.dead)return;this.stats.steps.push(Math.round(performance.now()-began));
  sky.mapping=light.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace;S.background=sky;S.environment=pm.fromEquirectangular(light).texture;S.environmentIntensity=1.45;S.backgroundIntensity=1.45;light.dispose();pm.dispose();S.fog=new T.Fog(this.place.fog,...(this.place.haze??[110,560] as [number,number]));
  this.sun.castShadow=true;const q=this.low?1024:2048,c=this.sun.shadow.camera;this.sun.shadow.mapSize.set(q,q);c.left=c.bottom=-46;c.right=c.top=46;c.near=20;c.far=320;this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.06;S.add(this.sun,this.sun.target,this.hemi);
  // Build in short steps, so the page never freezes.
  let tick=performance.now();const lap=()=>{const n=performance.now();this.stats.steps.push(Math.round(n-tick));tick=n;};const breathe=()=>new Promise<void>(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0);}),jobs=[()=>this.ground(),()=>this.bay(),()=>this.street(),()=>this.plant(pl),()=>this.landmarks(),()=>{this.worn=this.paint;this.ride=pelicanCar(this.paint);S.add(this.ride.group);},()=>{S.add(this.small,this.marks);this.stops();}];
  for(let i=0;i<jobs.length;i++){jobs[i]();lap();this.onStep((i+1)/(jobs.length+1));await breathe();if(this.dead)return;}
  this.air=new Atmosphere({scene:S,sun:this.sun,hemi:this.hemi,dayFog:this.place.fog,haze:this.place.haze??[110,560],daySky:sky,water:this.water,waterDay:this.place.water,bulbs:this.bulbs,lamps:this.lampAt,ground:this.lawns,leaves:this.leafy,low:this.low});this.air.set(this.want);
  this.aim();/* The first picture shows what is near; the rest comes into view as soon as the graphics chip is ready for it. */this.curtain=new Curtain(this.gl,S,null);await this.curtain.open(this.eye,this.eye.position,30,this.still?60000:1500,60000,()=>{if(!this.dead)this.gl.render(S,this.eye);},()=>{});lap();
 }
 private aim(){const s=this.cam;this.eye.position.copy(this.point(s-14.5,-2.1,5.1));this.eye.lookAt(this.point(s+24,-2.4,5.6));this.eye.updateMatrixWorld();}
 /** Bands of ground laid along the road: quay, promenade, road, path, lawn and hills. */
 private ground(){const N=360,strip=(sides:number[],ups:(number|((s:number)=>number))[],m:T.Material,len:number,wide:number,shade=false)=>{const p:number[]=[],u:number[]=[],ix:number[]=[],K=sides.length;for(let i=0;i<=N;i++){const s=i/N*this.end;let v=0;for(let k=0;k<K;k++){const h=ups[k],q=this.point(s,sides[k],typeof h==='function'?h(s):h);if(k)v+=Math.abs(sides[k]-sides[k-1])||1;p.push(q.x,q.y,q.z);u.push(v/wide,s/len);if(i<N&&k<K-1){const a=i*K+k,b=a+1,c=a+K,d=c+1;ix.push(a,c,b,b,c,d);}}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal as T.BufferAttribute;if(n.getY(Math.floor(K/2))<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix);g.computeVertexNormals();}const o=mesh(g,m,0,0,0,false);o.receiveShadow=true;o.castShadow=shade;this.scene.add(o);return o;};
  const P=this.place;const stone=paint(512,512,c=>{const r=rng(5);c.fillStyle='#b9b2a4';c.fillRect(0,0,512,512);for(let y=0;y<8;y++)for(let x=0;x<4;x++){const k=r();c.fillStyle=`hsl(${34+r()*8},${12+r()*8}%,${76+k*9}%)`;c.fillRect((x*128+(y%2)*64)%512+2,y*64+2,124,60);if((x*128+(y%2)*64)%512>384)c.fillRect(-126,y*64+2,124,60);}for(let i=0;i<5000;i++){c.fillStyle=`rgba(70,60,45,${r()*.1})`;c.fillRect(r()*512,r()*512,1.5,1.5);}});
  const road=paint(256,1024,c=>{const r=rng(6);if(P.road==='dirt'){c.fillStyle='#b08d5e';c.fillRect(0,0,256,1024);for(let i=0;i<15000;i++){const k=r();c.fillStyle=k<.5?`rgba(90,62,34,${r()*.2})`:`rgba(240,214,170,${r()*.2})`;const z=1+r()*3;c.fillRect(r()*256,r()*1024,z,z*1.6);}for(const x of [70,186]){const g=c.createLinearGradient(x-26,0,x+26,0);g.addColorStop(0,'rgba(84,58,32,0)');g.addColorStop(.5,'rgba(84,58,32,.42)');g.addColorStop(1,'rgba(84,58,32,0)');c.fillStyle=g;c.fillRect(x-26,0,52,1024);}return;}
   if(P.road==='cobble'){c.fillStyle='#6d6a66';c.fillRect(0,0,256,1024);for(let y=0;y<64;y++)for(let x=-1;x<16;x++){c.fillStyle=`hsl(${28+r()*14},${5+r()*6}%,${54+r()*16}%)`;c.beginPath();c.roundRect(x*17+(y%2)*8.5,y*16+1,15,13.5,4);c.fill();}return;}
   c.fillStyle='#565b62';c.fillRect(0,0,256,1024);for(let i=0;i<16000;i++){const k=r();c.fillStyle=k<.5?`rgba(20,24,30,${r()*.22})`:`rgba(230,232,235,${r()*.13})`;c.fillRect(r()*256,r()*1024,2,2);}c.fillStyle='rgba(255,255,255,.88)';c.fillRect(8,0,7,1024);c.fillRect(241,0,7,1024);c.fillStyle='#ffd257';for(let i=0;i<4;i++)c.fillRect(125,i*256+40,6,130);});
  const lawn=speckle(P.lawn[0],P.lawn[1],2),lm=matt('#ffffff',.96,{map:lawn});
  this.lawns.push(lm);strip([-2.72,2.72],[0,0],matt('#ffffff',.82,{map:road}),16,5.44);
  if(P.shore==='quay'){strip([-7,-7.02,-6.4,-6.38],[-3,.34,.34,.02],matt('#d8d3c7',.8),8,8);strip([-6.4,-3],[.02,.02],matt(P.stone??'#ffffff',.72,{map:stone}),6.8,3.4);strip([-3.02,-3,-2.72,-2.7],[0,.15,.15,-.02],matt('#e9e6de',.8),8,8);strip([2.7,2.72,3,3.02],[-.02,.15,.15,0],matt('#e9e6de',.8),8,8);strip([3,5.6],[.03,.03],matt(P.stone??'#ffffff',.72,{map:stone}),6.8,3.4);}
  else{const sand=matt('#ffffff',.95,{map:speckle(P.shore,['rgba(80,60,40,1)','#ffffff',P.shore],12)}),verge=(k:number)=>(s:number)=>-.02+.05*Math.sin(s*.7+k);strip([-19,-13,-9,-6.4],[-4.5,-2.3,-1.05,-.12],sand,9,9);strip([-6.6,-5,-2.68],[-.13,verge(1),-.02],lm,14,14);strip([2.68,4,5.62],[-.02,verge(2),.02],lm,14,14);}
  const roll=(k:number,h:number)=>(s:number)=>{const f=s/this.end*6.28318;return h*(.55+.45*Math.sin(f*7+k)*Math.sin(f*3+k*2)+.2*Math.sin(f*13+k));};
  strip([5.6,9,15,24,36,55,80,120,190],[.02,.12,.25,.3,.3,.35,roll(1,P.hills[0]),roll(2,P.hills[1]),roll(4,P.hills[2])],lm,14,14);
 }
 /** A boat that sails round and round. */
 sail(g:T.Group,i:number){this.scene.add(g);this.boats.push({g,r:.34+.09*(i%3),a:i*1.3,v:(i%2?-1:1)*(.018+.004*i)});}
 private bay(){const g=new T.PlaneGeometry(1400,1400),n=this.ripple=ripples();
  if(this.low||this.still){n.repeat.set(110,110);const m=new T.MeshPhysicalMaterial({color:this.place.water,roughness:.12,metalness:.1,normalMap:n,normalScale:new T.Vector2(.45,.45),envMapIntensity:1.25});this.water=mesh(g,m,0,-1.5,0,false);this.water.rotation.x=-Math.PI/2;this.scene.add(this.water);return;}
  const w=new Water(g,{textureWidth:512,textureHeight:512,waterNormals:n,sunDirection:SUN,sunColor:0xfff0d0,waterColor:this.place.water,distortionScale:1.5,fog:true});(w.material as T.ShaderMaterial).uniforms.size.value=5;
  /* The mirror picture is developed just like the picture on the screen, so that both use the same programs; the water takes that back when it reads it. */
  {const wm=w.material as T.ShaderMaterial,t=wm.uniforms.mirrorSampler.value as T.Texture&{renderTarget:T.WebGLRenderTarget&{isXRRenderTarget?:boolean}};t.colorSpace=T.SRGBColorSpace;t.renderTarget.isXRRenderTarget=true;const read='texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion )';if(wm.fragmentShader.includes(read))wm.fragmentShader=wm.fragmentShader.replace(read,'plain( '+read+'.rgb )').replace('void main() {','vec3 plain(vec3 c){c=mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,step(c,vec3(.04045)));return c/(1.06-.7*c);}\nvoid main() {');}
  w.rotation.x=-Math.PI/2;w.position.y=-1.5;const old=w.onBeforeRender;w.onBeforeRender=(...a)=>{const near=this.near.filter(n=>n.close[0]?.visible);this.small.visible=false;for(const n of near){for(const o of n.close)o.visible=false;for(const o of n.far)o.visible=true;}old.apply(w,a);for(const n of near){for(const o of n.close)o.visible=true;for(const o of n.far)o.visible=false;}this.small.visible=true;};this.water=w;this.scene.add(w);}
 stand(m:Moving|T.Object3D,t:number,side:number,turn=0,scale=1,y=0){const g='group' in m?m.group:m,s=t*this.end;if(!('tick' in m))fuse(g);const p=this.point(s,side,y);g.position.copy(p);g.rotation.y=this.heading(s)+turn;g.scale.setScalar(scale);this.scene.add(g);if('group' in m&&m.tick)this.moving.push(m);return g;}
 /** A round island in the water with a little bridge to the road. */
 isle(t:number,side:number,r:number,grass='#79ae49',edge='#d9d3c6'){const g=new T.Group(),L=Math.abs(side)-6.6;g.add(mesh(new T.CylinderGeometry(r,r*1.03,3.2,64),matt(edge,.75),0,-1.52,0),mesh(new T.CylinderGeometry(r-1,r-1,.2,64),matt('#ffffff',.95,{map:speckle(grass,['#4d8a30','#98c65c'],7)}),0,.12,0),mesh(new T.BoxGeometry(L,.3,3.2),matt('#cbb79a',.7),L/2,.02,0));return this.stand(g,t,side);}
 private landmarks(){this.place.build(this);
  }
 /** Lamps, railings, benches: small things that make a place feel real. */
 private street(){const lamps:T.Matrix4[]=[],bulbs:T.Matrix4[]=[],posts:T.Matrix4[]=[],seats:T.Matrix4[]=[];const P=this.place,quay=P.shore==='quay';if(P.lamp!==null)for(let s=4;s<this.end;s+=quay?11:19){for(const side of quay?[-3.5,3.7]:[3.9]){const p=this.point(s+(side>0?5.5:0),side);lamps.push(put(p.x,0,p.z));bulbs.push(put(p.x,3.35,p.z));this.lampAt.push(v3(p.x,0,p.z));}}
  if(quay)for(let s=0;s<this.end;s+=1.6){const p=this.point(s,-6.7);posts.push(put(p.x,.34,p.z));}for(let s=9;s<this.end;s+=22){const p=this.point(s,-5.2);seats.push(put(p.x,0,p.z,1,this.heading(s)));}
  const dark=steel(P.lampColour??'#39454d',.45);if(lamps.length){const pole=new T.LatheGeometry([[.17,0],[.17,.2],[.08,.35],[.055,.6],[.045,3.1],[.13,3.2],[.13,3.28]].map(([x,y])=>new T.Vector2(x,y)),12);this.scene.add(many(pole,dark,lamps),many(P.lamp==='lantern'?new T.CylinderGeometry(.2,.12,.42,6).translate(0,.06,0):new T.SphereGeometry(.21,18,14),this.bulbs=new T.MeshStandardMaterial({color:'#fffdf4',emissive:'#fff1cf',emissiveIntensity:.35,roughness:.25}),bulbs,false));if(P.lamp==='lantern')this.scene.add(many(new T.ConeGeometry(.27,.2,6).translate(0,.37,0),dark,bulbs));}
  if(quay)this.scene.add(many(new T.CylinderGeometry(.028,.028,.86,8).translate(0,.43,0),steel('#dfe6ea',.25),posts));
  if(quay){const rail=Array.from({length:201},(_,i)=>this.point(i/200*this.end,-6.7,1.2)),st=steel('#eef3f5',.2);this.scene.add(tube(rail.slice(0,-1),.045,st,800,8,true),tube(rail.slice(0,-1).map(p=>p.clone().setY(.78)),.018,st,800,6,true));}
  this.scene.add(many(new RoundedBoxGeometry(.62,.1,2.1,3,.05).translate(0,.48,0),matt('#a86f3d',.55),seats),many(new RoundedBoxGeometry(.4,.44,.16,2,.04).translate(0,.22,.7),steel('#47545c',.5),seats));}
 /** Set out trees and flowers in groups, so only the ones in view are drawn. */
 private plant(pl:Record<string,T.Mesh[]>){const wind=this.wind,mats=new Map<T.Material,T.Material>(),alive=(m:T.Material)=>{if(m.userData.own)return m;let q=mats.get(m) as T.MeshStandardMaterial|undefined;if(q)return q;q=(m as T.MeshStandardMaterial).clone();q.metalness=0;q.roughness=.9;q.envMapIntensity=.9;const leafy=/Lea|Grass|Flow/.test(q.name);if(leafy){q.alphaTest=.42;q.alphaToCoverage=true;q.transparent=false;q.side=T.DoubleSide;q.vertexColors=false;if(q.name.includes('Grass'))q.color.set('#8fc452');q.onBeforeCompile=s=>{s.uniforms.wind=wind;s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 float ph=instanceMatrix[3][0]*.35+instanceMatrix[3][2]*.27;
 transformed.x+=sin(wind*1.5+ph+position.y*.5)*.018*position.y;transformed.z+=cos(wind*1.2+ph)*.012*position.y;transformed.y+=sin(wind*3.1+position.x*3.+ph)*.012;
 #endif`);
   const t=q!.userData.tint as {dark:number[];light:number[]}|undefined??(q!.name.includes('Twisted')?{dark:[.05,.15,.03],light:[.26,.5,.09]}:undefined),vec=(v:number[])=>`vec3(${v.map(n=>n.toFixed(3)).join()})`;
   if(t)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n{float l=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));diffuseColor.rgb=mix(${vec(t.dark)},${vec(t.light)},clamp(l*1.3,0.,1.));}`);
   // Leaves glow a little where the sun comes through them.
   s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.1;reflectedLight.indirectSpecular*=.1;').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.13;\n#include <opaque_fragment>');};}
   const key=q.name;q.customProgramCacheKey=()=>key;mats.set(m,q);if(leafy)this.leafy.push(q);return q;};
  pl.palm=palmTree();for(const q of pl.palm)(q.material as T.Material).userData.own=true;SUNWARD.value.copy(SUN);
  // Trees and bushes grown in code, as in the open world.
  for(const n of this.names())if(n in GROWN)pl[n]=grown(n);
  // The same trees with leaves of another colour.
  for(const [k,t] of Object.entries(this.place.tints??{})){if(t.from in GROWN){pl[k]=grown(t.from,t);continue;}const from=pl[t.from];if(from)pl[k]=from.map(m=>{const q=(m.material as T.Material).clone();if(/Leaves/.test(q.name)){q.name=`Leaves_${k}`;q.userData.tint=t;}return mesh(m.geometry,q);});}
  const r=rng(21),P=this.place,L=P.plants,bins:Record<string,T.Matrix4[]>[]=Array.from({length:SECT},()=>({})),free=(t:number,o:number)=>P.free(((t%1)+1)%1,o,r),pick=<A,>(a:readonly A[])=>a[Math.floor(r()*a.length)];
  const add=(n:Plant,s:number,o:number,k:number,y?:number)=>{const t=((s/this.end)%1+1)%1,p=this.point(t*this.end,o),h=y??(o>5.6?Math.min(.3,.02+(o-5.6)*.03):.03),sink=o>80?6:0;(bins[Math.floor(t*SECT)][n]??=[]).push(put(p.x,h+sink-.05,p.z,k*(.85+r()*.3),r()*6.28));};
  // Trees beside the water and the road first, then groves, a belt of woodland, and loose planting.
  for(let s=6;s<this.end;s+=11){const t=s/this.end,n=Math.floor(s/11);if(L.water&&n%L.water[2]===0&&!(P.isles??[]).some(([a,side,R])=>Math.abs(t-a)*this.end<R+2&&side>-16))add(L.water[0],s,-5.9,L.water[1]*(.95+r()*.2));if(L.shade[0].length&&free(t,6.6))add(pick(L.shade[0]),s+4,6.9,L.shade[1]);}
  const D=this.low?.55:1;for(let i=0;i<(L.groveCount??58)*D;i++){const s=r()*this.end,o=13+r()*24,kind=pick(L.groves),big=kind.startsWith('Tw')||/rain/.test(kind),n=big?1:3+Math.floor(r()*3);for(let k=0;k<n;k++){const q=s+(r()-.5)*9,u=o+(r()-.5)*8;if(free(q/this.end,u))add(kind,q,Math.max(10,u),big?.8+r()*.3:.75+r()*.45);}}
  if(L.belt.length)for(let i=0;i<(L.beltCount??330)*D;i++){const s=r()*this.end,o=38+r()**1.5*34;if(free(s/this.end,o))add(pick(L.belt),s,o,1.3+r()*.9);}
  const beds=L.beds,thick=L.grass??1;
  for(let s=2;s<this.end;s+=this.low?1.5:.9){const b=beds[Math.floor(r()*beds.length)],clump=Math.sin(s*.21)+Math.sin(s*.083+1);if(clump>-.5&&r()<b[2])add(b[0],s,6.05+r()*1.5,b[1]);for(let k=0;k<2;k++)if(r()<.75*thick)add('Grass_Common_Short',s+r(),7.4+r()**1.6*12,.55+r()*.3);if(r()<.5){const b=beds[Math.floor(Math.abs(clump)*2.9)%beds.length];add(b[0],s,7.4+r()*2.4,b[1]*.9);};if(r()<.16&&free(s/this.end,9))add(b[0],s,8+r()*8,b[1]*1.2);if(r()<.02)add(r()<.5?'Rock_Medium_1':'Rock_Medium_2',s,9+r()*5,.6);}
  for(const [t,side,R] of P.isles??[])for(let i=0;i<R*5;i++){const a=r()*6.283,b=beds[Math.floor(r()*beds.length)],p=this.point(t*this.end,side),q=R*(.93+r()*.08);(bins[Math.floor(t*SECT)][b[0]]??=[]).push(put(p.x+Math.cos(a)*q,.2,p.z+Math.sin(a)*q,b[1]*.9,r()*6));}
  // Close trees are drawn in full; far ones with fewer, larger leaves. Small plants vanish with distance.
  const light=new Map<T.BufferGeometry,T.BufferGeometry>(),far=(g:T.BufferGeometry,leaf:boolean)=>{if(!g.index)return g;let q=light.get(g);if(!q)light.set(g,q=leaf?thin(g,.3,1.75):coarse(g,.34));return q;};
  bins.forEach((b,i)=>{const cell={mid:this.point((i+.5)/SECT*this.end,8),close:[] as T.Object3D[],far:[] as T.Object3D[]};for(const [n,at] of Object.entries(b)){const tiny=/Grass|Flower|Fern|Bush|Plant/.test(n);for(const m of pl[n]){const mt=alive(m.material as T.Material),leaf=/Leaves/.test(mt.name),o=many(m.geometry,mt,at,!/Grass|Flower/.test(n));(tiny?this.small:this.scene).add(o);if(tiny){cell.close.push(o);continue;}const g=(m.userData.far as T.BufferGeometry|undefined)??far(m.geometry,leaf);if(g===m.geometry)continue;cell.close.push(o);const q=many(g,mt,at,true);q.visible=false;this.scene.add(q);cell.far.push(q);}}this.near.push(cell);});}
 private stops(){const state=this.state;this.marks.clear();this.pals=[];const colour={next:'#ff5a47',done:'#35b46f',star:'#ffc02e',open:'#ffffff'},base:Record<Look,T.Matrix4[]>={next:[],done:[],star:[],open:[]},rim:T.Matrix4[]=[];this.pads.forEach((s,i)=>{const p=this.point(s);base[state[i]].push(put(p.x,.05,p.z));rim.push(put(p.x,.02,p.z));});
  const disc=new T.LatheGeometry([[1.45,0],[1.45,.05],[1.42,.13],[1.32,.17],[0,.17]].map(([x,y])=>new T.Vector2(x,y)),56),ringG=new T.LatheGeometry([[1.74,0],[1.72,.12],[1.64,.17],[1.52,.17],[1.44,.13],[1.42,0]].map(([x,y])=>new T.Vector2(x,y)),56);this.marks.add(many(ringG,steel('#f6d27a',.24),rim));for(const k of Object.keys(base) as Look[])if(base[k].length)this.marks.add(many(disc,gloss(colour[k]),base[k]));
  // A pelican waits on the quay by each finished lesson: the first eight, four on a phone.
  let n=0;state.forEach((k,i)=>{if((k!=='done'&&k!=='star')||n>=(this.low?4:8))return;n++;const f=standing(),o=f.group,s=this.pads[i],p=this.point(s+1.2,-4.1);o.position.copy(p).setY(.02);o.rotation.y=this.heading(s)+Math.PI/2+.7-(i%3)*.35;this.pals.push(f);this.marks.add(o);});
  const glow=new T.Mesh(new T.TorusGeometry(1.95,.07,10,60),new T.MeshBasicMaterial({color:'#fff1b8'}));glow.rotation.x=Math.PI/2;this.beacon.clear();this.beacon.add(glow);this.marks.add(this.beacon);}
 // ---- Controls, the same as the older worlds.
 start(from:number,next:number){this.next=this.pads[next]??0;this.at=this.still?this.next:this.pads[from]??0;this.goal=this.next;this.cam=this.camGoal=this.at;this.follow=true;this.done=false;}
 drive(to:number){this.goal=this.pads[to];this.follow=true;this.done=false;if(this.still)this.at=this.goal;}
 /** Pull the car along the road by hand. Returns the stop it is nearest to. */
 pull(d:number){const p=this.pads;this.follow=true;this.done=false;this.goal=Math.max(p[0]-6,Math.min(p[p.length-1]+6,this.goal+d));if(this.still)this.at=this.goal;let k=0;p.forEach((s,i)=>{if(Math.abs(s-this.goal)<Math.abs(p[k]-this.goal))k=i;});return k;}
 see(k:number){this.follow=false;this.camGoal=this.starts[k]+10;}
 back(){this.follow=true;}
 /** Wait at the prettiest view, before the first stop, so that setting off is a drive past the sights. */
 park(){const [t,side]=this.place.hello,lamp=4+11*Math.round((t*this.end+1.6)/11);this.at=this.goal=this.cam=this.camGoal=lamp-5.6-this.end;this.shot[1]=side;this.follow=true;this.done=true;this.hello(true,true);}
 /** Set off from the hello view to the next stop. */
 leave(){this.hello(false);this.tour=true;this.goal=this.next;this.done=false;if(this.still)this.at=this.cam=this.goal;}
 private worn='';private get paint(){return wear.color??RED;}
 /** Change the paint. The pelican always drives, as in the open world; `who` is kept for older saves. */
 async dress(who:typeof wear.who,color:string|null){wear.who=who;wear.color=color;await this.ready;if(this.dead||this.worn===this.paint)return;this.worn=this.paint;this.scene.remove(this.ride.group);this.ride=pelicanCar(this.paint);this.scene.add(this.ride.group);this.lit='';}
 /** Turn the camera to look at the faces in the car (true), or swing round behind it to drive (false). */
 hello(on:boolean,now=false){this.greet=on?1:0;if(now||this.still){this.face=this.greet;this.leap=true;}}
 get landNow(){let k=0;this.starts.forEach((s,i)=>{if(this.cam+4>=s)k=i;});return k;}
 /** How far round the bay we are looking, 0 to 1. */
 get along(){return (((this.cam+14)/this.end)%1+1)%1;}
 /** Change the time of day and the weather. */
 mood(m:Mood){this.want=m;this.lit='';DAY.value=m.time==='night'?.05:m.time==='sunset'?.6:m.weather==='clear'?1:.62;this.air?.set(m);if(this.air){const f=this.scene.fog as T.Fog;f.near=this.air.near;f.far=this.air.far;}}
 size(w:number,h:number){this.w=w;this.h=h;this.gl.setPixelRatio(this.dpr);this.gl.setSize(w,h,false);this.eye.aspect=w/h;this.eye.fov=h>w?66:58;this.eye.updateProjectionMatrix();}
 private project(p:T.Vector3):View{const d=p.distanceTo(this.eye.position);p.project(this.eye);return {x:(p.x*.5+.5)*this.w,y:(.5-p.y*.5)*this.h,shown:this.built&&p.z<1&&d>7&&d<46&&Math.abs(p.x)<1.02&&Math.abs(p.y)<1.05,scale:Math.min(1.05,Math.max(.62,17/d))};}
 spot(i:number,up=0){return this.project(this.point(this.pads[i],0,up));}
 /** Is the car parked on this stop? */
 on(i:number){return Math.abs(this.at-this.pads[i])<2.6;}
 gate(_k:number):View{return {x:0,y:0,shown:false,scale:1};}
 /** Stop drawing, but keep everything. */
 rest(){cancelAnimationFrame(this.raf);this.raf=0;this.onFrame=()=>{};this.onArrive=()=>{};this.onStep=()=>{};}
 /** Stop drawing for a moment. */
 pause(){cancelAnimationFrame(this.raf);this.raf=0;}
 run(){if(this.raf)return;this.last=performance.now();const f=(t:number)=>{if(this.dead)return;this.raf=requestAnimationFrame(f);if(document.hidden||!this.built)return;const dt=Math.min(.05,(t-this.last)/1000);this.last=t;this.step(dt,t/1000);};this.raf=requestAnimationFrame(f);}
 stop(){this.dead=true;forget();forgetBeasts();forgetGrown();cancelAnimationFrame(this.raf);this.scene.traverse(o=>{const m=o as T.Mesh;if(!m.isMesh||m.userData.shared)return;m.geometry.dispose();for(const q of [m.material].flat()){for(const v of Object.values(q))if(v instanceof T.Texture)v.dispose();q.dispose();}});this.gl.dispose();this.gl.forceContextLoss();}
 /** Draw one frame. Also used by checks when the page is hidden. */
 step(dt:number,t:number){const began=performance.now(),far=this.goal-this.at,v=Math.sign(far)*Math.min(Math.abs(far),dt*(4+Math.min(this.tour?46:60,Math.abs(far)*(this.tour?1.25:2.4)))*(this.tour?Math.max(.04,1-this.face):1));this.at+=v;if(!this.done&&Math.abs(this.goal-this.at)<.02){this.done=true;this.tour=false;this.onArrive();}
  if(this.follow)this.camGoal=this.at;this.cam+=(this.camGoal-this.cam)*Math.min(1,dt*4);const move=!this.still;
  const tall=this.h>this.w,s=this.cam,/* Low behind the car and looking level, so that the skyline and the sky fill the picture rather than the road; it sways a little, as if someone held it. */drift=this.still?0:Math.sin(t*.21),p=this.point(s-(tall?15:15.5),(tall?-1:-1.5)+drift*.4,(tall?7.6:5.6)+Math.sin(t*.13)*(this.still?0:.22)),aim=this.point(s+(tall?14:24),(tall?-1:-2.4)+drift*.3,tall?4.2:5.6);
  this.face+=Math.sign(this.greet-this.face)*Math.min(Math.abs(this.greet-this.face),dt*.5);const f=this.face,e=f*f*(3-2*f);
  // Hello: stand on the road in front of the car. On the way back the camera swings round over the water.
  if(e>0){const a=this.at,sway=this.still?0:Math.sin(t*.35)*.5;const q=this.shot;p.lerp(this.point(a+q[0]*(tall?1.25:1),q[1]*(tall?.5:1)+sway,q[2]*(tall?1.2:1)),e);const m=Math.sin(e*Math.PI);p.add(this.point(a,-10*m).sub(this.point(a)));p.y-=m*1.2;aim.lerp(this.point(a+q[3],0,q[4]),e);}
  this.marks.visible=e<.35;
  // On a wide screen the car sits on the right, and the words go on the left. On a phone it sits high, and the words go below.
  {const x=tall?0:this.lean*this.w*e,y=this.h*(this.lift*(1-e)+(tall?.34:0)*e);if(x||y)this.eye.setViewOffset(this.w,this.h,x,y,this.w,this.h);else if(this.eye.view?.enabled)this.eye.clearViewOffset();}
  if(dt===0||this.look.lengthSq()===0||this.leap){this.leap=false;this.eye.position.copy(p);this.look.copy(aim);}else{const k=Math.min(1,dt*7);this.eye.position.lerp(p,k);this.look.lerp(aim,k);}this.eye.up.copy(UP);this.eye.lookAt(this.look);
  const c=this.point(s+18,0);this.sun.target.position.copy(c);this.sun.position.copy(c).addScaledVector(SUN,150);
  // The car backs up when pulled back, as a real one would: it never spins round on the spot.
  const R=this.ride,r=R.group,q=this.point(this.at,0,.005);r.position.copy(q);r.rotation.set(0,this.heading(this.at),0);for(const w of R.wheels)w.rotation.x=(w.rotation.x+v/(R.r??.34)*(w.userData.flip?-1:1))%(Math.PI*2);
  const bend=Math.atan2(Math.sin(this.heading(this.at+1.5)-this.heading(this.at-1.5)),Math.cos(this.heading(this.at+1.5)-this.heading(this.at-1.5)))/3;for(const w of R.steer??[])w.o.rotation.y=w.base+Math.max(-.5,Math.min(.5,Math.atan(2.6*bend)))*Math.min(1,Math.abs(v)*30);if(move)R.act?.(null);
  // Brake lamps while it closes on a stop and while it stands; white lamps when it backs up; headlamps after dark and in rain.
  const back=v<-.001,brake=Math.abs(this.goal-this.at)<4,night=this.want.time!=='day'||this.want.weather!=='clear',lit=`${back}${brake}${night}`;if(lit!==this.lit&&R.lamps){this.lit=lit;R.lamps.set({back,brake,left:false,right:false,night});}
  const n=this.point(this.next,0,.3);this.beacon.position.copy(n);if(move)this.beacon.scale.setScalar(1+.07*Math.sin(t*3));
  if(move){this.wind.value=t;CLOCK.value=t;for(const m of this.moving)m.tick?.(t);for(const f of this.pals)f.act(null);}
  for(const b of this.boats){const a=b.a+(move?t*b.v:0);b.g.position.set(Math.cos(a)*104*b.r*1.25,-1.62+(move?Math.sin(t*1.3+b.a)*.06:0),Math.sin(a)*76*b.r*1.25);b.g.rotation.set(move?Math.sin(t+b.a)*.02:0,Math.atan2(-Math.sin(a)*104,Math.cos(a)*76)+(b.v<0?Math.PI:0),move?Math.sin(t*1.1+b.a)*.03:0);}
  for(const n of this.near){const close=n.mid.distanceToSquared(this.eye.position)<(this.low?48:66)**2;for(const o of n.close)o.visible=close;for(const o of n.far)o.visible=!close;}
  this.air?.tick(t,this.eye.position,this.still);
  const w=this.water;if(w&&move){const u=(w.material as T.ShaderMaterial).uniforms;if(u?.time)u.time.value=t*.55;else this.ripple.offset.set(t*.012,t*.009);}
  this.gl.info.autoReset=false;this.gl.info.reset();this.curtain?.step(this.eye,this.eye.position);this.gl.render(this.scene,this.eye);this.stats.corners=this.gl.info.render.triangles*3;this.stats.calls=this.gl.info.render.calls;this.stats.ms=performance.now()-began;
  // If the device is struggling, draw slightly fewer pixels.
  if(dt>.034)this.slow++;else this.slow=Math.max(0,this.slow-1);if(this.slow>45&&this.dpr>.9){this.slow=0;this.dpr=Math.max(.85,this.dpr*.82);this.size(this.w,this.h);}
  this.onFrame();}
}
