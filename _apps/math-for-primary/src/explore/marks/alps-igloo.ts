import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,polish,shining} from '../stuff';
import {DAY} from '../alive';
import {many,noise,spot,turned,vapour,washed} from './turned';
import {chamfered} from './country-kit';
import {TAU,firs,frame,heap,lantern,rocks,snowRock,snowy} from './wilds-kit';

/**
 * A camp of igloos high in the snow: three domes laid block by block in rising rings, each with its arched tunnel, one with a
 * window of clear ice; a fire pit ringed with stones and benches of snow under fleeces; sleds, skis stuck in a bank, lanterns
 * and a curved wall of blocks against the wind. After dark the domes glow from within. Front looks to +z; metres.
 */
export function igloo():Moving{const g=new T.Group(),blocks:T.Matrix4[]=[],clear:T.Matrix4[]=[],wood=new Mason(),iron=new Mason(),glow=new Mason(),snow=new Mason(),fleece=new Mason(),stones=new Mason(),red=new Mason(),ash=new Mason(),inside=new Mason();
 /* One dome: rings of blocks that lean in as they climb, a cap, a doorway that leads into a tunnel of arches. */
 const dome=(x:number,z:number,R:number,H:number,toward:number,window_=-1)=>{let phi=.12,k=0;while(true){const r=R*Math.cos(phi),y=H*Math.sin(phi);if(r<.5)break;const n=Math.max(6,Math.round(TAU*r/.58)),L=TAU*r/n;for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*TAU,d=Math.atan2(Math.sin(a-toward),Math.cos(a-toward));if(y<1.05&&Math.abs(d)<.78/R*1.25)continue;const m=spot(x+Math.cos(a)*r,y,z+Math.sin(a)*r,[L-.035+(noise(i,k,x)-.5)*.03,.3,.34],Math.PI/2-a,-phi,(noise(i,k,z)-.5)*.04);(k===window_&&Math.abs(Math.atan2(Math.sin(a-toward-1.9),Math.cos(a-toward-1.9)))<.4?clear:blocks).push(m);}
   phi+=.33/Math.hypot(R*Math.sin(phi),H*Math.cos(phi));k++;}const top=H*Math.sin(phi-.17);turned(snow,Array.from({length:7},(_,i)=>{const q=i/6*Math.PI/2;return [Math.cos(q)*(R*Math.cos(phi)+.25),top+Math.sin(q)*.28] as [number,number];}),{x,z,sides:20,soft:true});
  const G=frame(x,z,Math.PI/2-toward);for(let l=0;l<4;l++)for(let i=0;i<7;i++){const t=(i+.5)/7*Math.PI,w=R-.25+l*.46;blocks.push(spot(...G.at(Math.cos(t)*.86,Math.sin(t)*.86,w),[.32,.36,.44],G.turn,0,t));}
  inside.sheet(1,24,(i,j)=>{const a=j/24*TAU;return [x+Math.cos(a)*(R-.3)*i,.08,z+Math.sin(a)*(R-.3)*i];},(i,j)=>[i,j],true);};
 dome(-5.4,-4.6,2.7,2.45,.95,3);dome(5.8,-5.4,2.25,2.1,2.25);dome(.6,-11.2,1.7,1.65,1.6);
 // ---- The fire pit: a ring of stones, logs leaning together, embers; snow benches with fleeces round it.
 const FX=0,FZ=2.2;for(let i=0;i<11;i++){const a=i/11*TAU;rocks(stones,[[FX+Math.cos(a)*.78,FZ+Math.sin(a)*.78,.2,.18]],.02);}ash.sheet(1,20,(i,j)=>{const a=j/20*TAU;return [FX+Math.cos(a)*.62*i,.07+.02*(1-i),FZ+Math.sin(a)*.62*i];},(i,j)=>[i,j],true);
 for(let i=0;i<5;i++){const a=i/5*TAU+.3;wood.rod([FX+Math.cos(a)*.48,.08,FZ+Math.sin(a)*.48],[FX+Math.cos(a)*.06,.62,FZ+Math.sin(a)*.06],.05,7);}
 for(let i=0;i<3;i++){const a=i/3*TAU+.5,G=frame(FX+Math.cos(a)*2.5,FZ+Math.sin(a)*2.5,Math.PI/2-a);for(let b=0;b<3;b++)blocks.push(spot(...G.at(-.55+b*.55,.2,0),[.52,.36,.5],G.turn));fleece.sheet(10,6,(u,v)=>G.at(-.85+u*.17,.4+.05*noise(u,v,a)-(u===0||u===10||v===0||v===6?.08:0),-.33+v*.11),(u,v)=>[u*.17,v*.11],true);}
 // ---- Sleds, skis in a bank, lanterns on posts, marker poles, a wall against the wind.
 const sled=(x:number,z:number,t:number)=>{const G=frame(x,z,t);for(const e of [-1,1]){const p:V3[]=[[e*.24,.06,-.6],[e*.24,.05,.45],[e*.24,.1,.62],[e*.24,.24,.7],[e*.24,.36,.64]].map(([u,y,w])=>G.at(u,y,w));for(let i=1;i<p.length;i++)iron.rod(p[i-1],p[i],.016,5);for(const w of [-.45,0,.42])wood.rod(G.at(e*.24,.06,w),G.at(e*.22,.27,w),.022,5);G.box(wood,e*.24,.29,-.05,.05,.05,1.05);}for(let i=0;i<6;i++)G.box(wood,0,.31,-.52+i*.19,.6,.025,.12);};
 sled(-1.6,-6.6,.4);sled(8.6,-1.2,-1.1);
 {const G=frame(-8.9,-1.2,.95);heap(snow,G.at(0,0,0)[0],G.at(0,0,0)[2],.9,.6,.55);for(let i=0;i<4;i++){const u=-.45+i*.3;G.box(i%2?red:wood,u,.95,(i%2)*.06,.075,1.8,.018);}for(const u of [-.6,.6]){iron.rod(G.at(u,.2,.2),G.at(u,1.3,.2),.012,5);const p=G.at(u,0,.2);turned(iron,[[.06,.3],[.06,.32]],{x:p[0],z:p[2],sides:10});}}
 for(const [x,z] of [[-2.6,8.6],[2.6,8.6],[-3.4,13.6],[3.4,13.6]] as const){wood.box(x,1.3,z,.14,2.6,.14);wood.box(x+.3,2.55,z,.6,.1,.1);lantern(iron,glow,[x+.52,1.7,z],0,false);iron.rod([x+.52,2.46,z],[x+.52,2.6,z],.012,4);}
 for(const [x,z] of [[-12.6,4],[-14.6,-3.6],[12.8,3.4],[13.6,-6],[0,15.6],[-8,12.4],[8.4,12]] as const){iron.rod([x,0,z],[x,1.75,z],.025,6);red.rod([x,1.75,z],[x,2.15,z],.028,6);}
 for(let i=0;i<34;i++){const a=Math.PI*1.08+i/33*Math.PI*.84,r=14.6;for(let k=0;k<3;k++){if(k===2&&i%3===1)continue;const q=a+(k%2)*.02;blocks.push(spot(Math.cos(q)*r,.17+k*.33,Math.sin(q)*r,[.62,.31,.42],Math.PI/2-q,0,(noise(i,k,1)-.5)*.05));}}
 // ---- Snow all round: drifts against the domes, heaps, rocks and firs.
 for(const [x,z,w,d,h] of [[-9.6,-9,2.4,1.6,.5],[10.4,-9,2.2,1.8,.45],[-11.4,8,2,1.4,.4],[11,8.8,1.8,1.4,.36],[-3,-15.4,3,1.4,.5],[5.4,-15,2.2,1.3,.42],[-15,-10,2.2,2,.5],[15,-12,2,2,.5]] as const)heap(snow,x,z,w,d,h);
 rocks(stones,[[-16.2,-6.4,1.4,1.3],[15.4,-2.6,1.2,1.1],[-6.6,-16.2,1.6,1.4],[10.6,-14.6,1.3,1.2]]);
 firs(g,[[-12.6,-12.4,.82],[-16.6,0,.7],[13.8,-12.6,.9],[16.4,4.4,.62],[-2,-17.4,.74],[8.4,-16.4,.66],[-15.4,9.8,.56]].map(([x,z,s])=>spot(x,.02,z,s,x*1.3+z)),.8);
 // ---- The fire itself and its smoke.
 const time={value:0},flame=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:time,uDay:DAY},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vU;uniform float uT,uDay;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 p=vU;float q=n(vec2(p.x*4.,p.y*3.-uT*2.2))*.6+n(vec2(p.x*9.,p.y*7.-uT*3.4))*.4,w=(.42-p.y*.36)*(1.-p.y);float d=abs(p.x-.5+(q-.5)*.18*p.y),a=smoothstep(w,w*.35,d)*smoothstep(1.,.25,p.y+q*.35)*smoothstep(0.,.08,p.y);vec3 c=mix(vec3(1.,.36,.06),vec3(1.,.86,.45),smoothstep(.6,0.,p.y+d*1.4));gl_FragColor=vec4(c*a*mix(1.6,.85,uDay),1.);}'});
 const fire=new T.Group();for(let i=0;i<3;i++){const o=new T.Mesh(new T.PlaneGeometry(.75,1.05).translate(0,.52,0),flame);o.rotation.y=i/3*Math.PI;o.renderOrder=7;fire.add(o);}fire.position.set(FX,.1,FZ);g.add(fire);
 const smoke=vapour(Array.from({length:14},(_,i)=>({from:[FX+(noise(i,1,1)-.5)*.3,1.1,FZ] as V3,drift:[.08,.55,.03] as V3,size:.35,grow:1.4,life:7+i%4})),{color:'#d8dde2',thick:.22});g.add(smoke.mesh);
 // ---- Materials: the blocks glow faintly from inside at night, warmest at their foot.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};const blockSnow=washed(new T.MeshStandardMaterial({color:'#f1f6fb',roughness:.78,envMapIntensity:.85}),0,2.6,.55,'#ffb766');
 many(g,chamfered(.07),blockSnow,blocks);many(g,chamfered(.07),polish(new T.MeshStandardMaterial({color:'#cfe8f2',roughness:.04,metalness:.1,transparent:true,opacity:.62,envMapIntensity:1.5})),clear,false);
 add(snow,snowy());add(wood,laid('wood',1.2,'#a07a54',.8));add(iron,new T.MeshStandardMaterial({color:'#30353a',roughness:.45,metalness:.6}));add(glow,shining('#ffc27a',6,.4),false);add(fleece,new T.MeshStandardMaterial({color:'#e2d6bf',roughness:1}),false);add(stones,snowRock());add(red,new T.MeshStandardMaterial({color:'#c2362b',roughness:.55}));add(ash,shining('#ff6a1c',2.2,.5),false);add(inside,shining('#ffb060',.9,0),false);
 return {group:g,tick:t=>{time.value=t;smoke.time.value=t;}};}
