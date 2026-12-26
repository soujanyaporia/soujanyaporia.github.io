import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {DAY} from '../alive';
import {palmTree} from '../palms';
import {petalsOf} from '../blooms';
import {many,noise,rough,spot,vapour} from './turned';
import {planks,rock} from './country-kit';
import {TAU,broadLeaves,ferns,frame,jungleTrees,liana,rocks,stillWater} from './wilds-kit';

/**
 * A waterfall in the forest: a curved cliff of wet rock with moss on its ledges; a river pours over a notch at the top and falls
 * twelve metres into a pool, churning it white and throwing up spray. The pool spills into a stream that runs out towards the
 * front, crossed by stepping stones; a timber lookout with a rail stands on one side. Front looks to +z; metres.
 */
const CX=0,CZ=-6,R=11,H=12.8,PZ=-10.4,PR=5.1,WY=.32;
const top=(a:number)=>{const k=Math.sin((a-Math.PI)/Math.PI*Math.PI),notch=Math.exp(-(((a-Math.PI*1.5)/.14)**2))*.75;return H*k**.7*(1+.08*rough(a*3,1,2,2))-notch;};
export function waterfall():Moving{const g=new T.Group(),cliff=new Mason(),stones=new Mason(),wet=new Mason(),run=new Mason(),wood=new Mason(),green=new Mason();
 // ---- The cliff: a bowl of rock open to the front, rough and stepped, rounding over at its crest.
 cliff.sheet(26,60,(i,j)=>{const a=Math.PI+j/60*Math.PI,h=top(a),t=i/26,y=t<.85?h*t/.85:h+(t-.85)/.15*.6*Math.max(0,h-.5)/H,back=t<.85?0:(t-.85)/.15*3.2,calm=1-Math.exp(-(((a-Math.PI*1.5)/.28)**2)),n=rough(Math.cos(a)*2.2,y*.35,Math.sin(a)*2.2,4)*calm,ledge=Math.sin(y*1.7+a*3)*.35*calm,r=R+n*1.3+ledge*(t<.85?1:0)-Math.max(0,.6-y)*.0+back;return [CX+Math.cos(a)*r,Math.min(y,h+.6)-.05,CZ+Math.sin(a)*r];},(i,j)=>[j*.55,i*.6],true);
 // ---- The pool, its rim of boulders, the stream that leaves it and its banks.
 const pool=stillWater('#2d4b43');wet.sheet(1,48,(i,j)=>{const a=j/48*TAU,q=PR*(1+.08*Math.sin(a*3)+.05*Math.sin(a*7))*i;return [Math.sin(a)*q,WY,PZ+Math.cos(a)*q];},(i,j)=>{const a=j/48*TAU;return [Math.sin(a)*PR*i,Math.cos(a)*PR*i];});
 const ring:[number,number,number,number][]=[];for(let i=0;i<22;i++){const a=i/22*TAU;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.32)continue;const q=PR*(1+.08*Math.sin(a*3)+.05*Math.sin(a*7))+.4;ring.push([Math.sin(a)*q,PZ+Math.cos(a)*q,.7+noise(i,1,1)*.7,.45+noise(i,2,2)*.6]);}rocks(stones,ring,-.05);
 const path:[number,number][]=Array.from({length:15},(_,i)=>{const z=PZ+PR-.4+i*(21-PZ-PR)/14;return [Math.sin(i*.55)*1.6,z];}),W=(i:number)=>1.2+.25*Math.sin(i*1.3);
 run.sheet(14,2,(i,j)=>{const [x,z]=path[i],[x2,z2]=path[Math.min(14,i+1)],[x0,z0]=path[Math.max(0,i-1)],dx=x2-x0,dz=z2-z0,l=Math.hypot(dx,dz),e=(j-1)*W(i);return [x+dz/l*e,WY-.08-i*.012,z-dx/l*e];},(i,j)=>[(j-1)*W(i),i*1.6]);
 const bank:[number,number,number,number][]=[];path.forEach(([x,z],i)=>{if(i%2)return;for(const e of [-1,1])bank.push([x+e*(W(i)+.5),z+(noise(i,e,3)-.5),.5+noise(i,e,4)*.5,.3+noise(i,e,5)*.35]);});rocks(stones,bank,-.05);
 for(let i=0;i<5;i++){const [x,z]=path[9];stones.sheet(6,12,(a,b)=>{const t=a/6*Math.PI/2,q=b/12*TAU,s=.36;return [x-1.6+i*.8+Math.cos(q)*Math.cos(t)*s,WY-.05+Math.sin(t)*.18,z+.2*Math.sin(i*2)+Math.sin(q)*Math.cos(t)*s*.8];},(a,b)=>[a*.1,b*.1]);}
 rocks(stones,[[-7.4,-13.6,2.2,2.6],[7.6,-13.2,2.4,3],[-9.6,-7,1.6,1.4],[9.4,-6,1.8,1.6],[-3.6,-16,1.8,3.4],[4.2,-16.2,1.6,3]],-.1);
 // ---- The lookout: a deck of planks on posts, a rail, steps down to the path.
 {const F=frame(8.2,1.4,.47);for(const e of [-1,1])for(const f of [-1,1])F.box(wood,e*1.6,.55,f*1.1,.16,1.1,.16);F.box(wood,0,1.1,0,3.4,.08,2.4);for(const [u,w,L,t] of [[0,-1.15,3.4,0],[-1.65,0,2.4,Math.PI/2],[1.65,0,2.4,Math.PI/2]] as const){F.box(wood,u,2.1,w,t?.08:L,.08,t?L:.08);F.box(wood,u,1.6,w,t?.05:L,.05,t?L:.05);for(let k=0;k<=4;k++){const s=-L/2+k*L/4;F.box(wood,u+(t?0:s),1.6,w+(t?s:0),.08,1,.08);}}for(let i=0;i<4;i++)F.box(wood,.6,.14+i*.27,1.5+i*-.0+(3-i)*.28,1.2,.06,.3);}
 // ---- Green: trees above the cliff and beside the pool, palms, ferns, broad leaves, lianas down the rock.
 jungleTrees(g,[[-12,-18,1.2],[11.6,-18.6,1.25],[0,-21,1.1],[-17,-6,1],[16.6,-4,1.05]]);for(const p of palmTree())many(g,p.geometry,p.material as T.Material,[spot(-8.6,0,1.4,.9,1),spot(13.4,0,-7,1,2.2),spot(-12,0,11,.85,3)]);
 ferns(g,[[-6.4,-4,2.2],[6.6,-3.6,2],[-3.6,3.4,1.6],[3.8,5.4,1.7],[-4,10,1.8],[4.4,13,1.6],[-9.6,-11,2.4],[9.8,-10.4,2.3],[-6,-14.4,1.8],[6.6,-14.6,1.9],[-2.6,16.6,1.5],[13,2,1.9],[-13,4,2]]);
 many(g,broadLeaves(),petalsOf(),[[-5.6,1,1.5],[5.4,.4,1.4],[-3.4,7,1.3],[3.4,9.6,1.4],[-10.6,-3,1.6],[11.6,-1,1.5],[-7,15,1.4],[7.6,16,1.3]].map(([x,z,k])=>spot(x,.02,z,k,x+z)),false);
 for(let k=0;k<12;k++){const a=Math.PI*1.12+k/11*Math.PI*.76;if(Math.abs(a-Math.PI*1.5)<.3)continue;const r=R+.8,h=top(a);liana(green,[CX+Math.cos(a)*r,h+.2,CZ+Math.sin(a)*r],[CX+Math.cos(a)*(r-1.4),h*.35+k%3,CZ+Math.sin(a)*(r-1.4)],.8,.03);}
 // ---- The falling water: a sheet that leaves the lip and drops, streaked and moving; a river above; foam below; spray.
 const time={value:0},LIP:V3=[0,top(Math.PI*1.5)-.15,CZ-R+.25],fall=new Mason(),river=new Mason();fall.sheet(8,30,(i,j)=>{const t=j/30*1.58,u=i/8*2-1,y=LIP[1]-4.9*t*t,z=LIP[2]+1.25*t,w=1.7*(1+.35*j/30);return [u*w+Math.sin(j*.9+i)*.04,Math.max(WY,y),z];},(i,j)=>[i/8,j/30],true);
 river.sheet(2,8,(i,j)=>[(i-1)*1.65,LIP[1]+.02,LIP[2]-j*.6],(i,j)=>[i/2,-j/8]);
 const veil=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:time,uDay:DAY},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vU;uniform float uT,uDay;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float s=n(vec2(vU.x*38.,vU.y*5.-uT*3.2))*.55+n(vec2(vU.x*90.,vU.y*11.-uT*4.6))*.3+n(vec2(vU.x*12.,vU.y*2.-uT*2.))*.25,edge=smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x);vec3 c=mix(vec3(.55,.68,.7),vec3(.97,.99,1.),smoothstep(.35,.85,s)+vU.y*.3);float a=(.55+.45*smoothstep(.3,.8,s))*edge*(.75+.25*vU.y);gl_FragColor=vec4(c*mix(.22,1.,uDay),a);}'});
 const flow=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:time,uDay:DAY},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vU;uniform float uT,uDay;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float s=n(vec2(vU.x*14.,vU.y*9.+uT*2.4))*.6+n(vec2(vU.x*30.,vU.y*20.+uT*3.))*.4;vec3 c=mix(vec3(.1,.17,.15),vec3(.8,.88,.88),smoothstep(.72,.95,s)*(.35+.4*vU.y));gl_FragColor=vec4(c*mix(.22,1.,uDay),.9);}'});
 const foam=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:time,uDay:DAY},vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 vP;uniform float uT,uDay;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 d=vP-vec2(0.,${(LIP[2]+1.98).toFixed(2)});float r=length(d*vec2(.62,1.15)),a=atan(d.y,d.x),s=n(vec2(a*6.,r*3.-uT*1.4))*.6+n(vec2(a*14.,r*7.-uT*2.2))*.4,k=smoothstep(4.2,.6,r);gl_FragColor=vec4(vec3(.95,.98,1.)*mix(.22,1.,uDay),k*smoothstep(.45,.75,s+k*.35)*.9);}`});
 const sheet=fall.mesh(veil,false);sheet.renderOrder=4;const up=river.mesh(flow,false);up.renderOrder=3;const streamM=run.mesh(flow,false);streamM.renderOrder=3;g.add(sheet,up,streamM);
 const disc=new T.Mesh(new T.CircleGeometry(3.6,40).rotateX(-Math.PI/2),foam);disc.position.set(0,WY+.02,LIP[2]+2.5);disc.renderOrder=4;g.add(disc);
 const spray=vapour(Array.from({length:30},(_,i)=>({from:[(noise(i,1,1)-.5)*3.4,.6+noise(i,2,2)*.6,LIP[2]+1.9+(noise(i,3,3)-.5)*1.2] as V3,drift:[(noise(i,4,4)-.5)*.6,.7+noise(i,5,5)*.5,.55] as V3,size:1.1,grow:2.4,life:4+i%4})),{color:'#f4f8fa',thick:.34});g.add(spray.mesh);
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};
 add(cliff,rock({color:'#86837a',moss:.85,lichen:.35,bump:.08,grain:.8,streak:.6}));add(stones,rock({color:'#7d7a70',moss:.9,lichen:.2,bump:.06,grain:1.3,streak:.3}));add(wet,pool.mat,false);add(wood,planks({color:'#8e6a46',wide:.14,worn:.35}));add(green,new T.MeshStandardMaterial({color:'#3f5a2a',roughness:.85}));
 return {group:g,tick:t=>{time.value=t;spray.time.value=t;pool.tex.offset.set(Math.sin(t*.2)*.05,t*.02);}};}
