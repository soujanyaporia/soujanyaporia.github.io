import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {paint} from '../game3d/real/kit';
import {rnd} from './plan';

/** A paper sky lantern, about 1.2 metres tall: four sheets of thin paper over a bamboo ring, and a small flame under the opening. */
export function skyLantern(small=false):{geo:T.BufferGeometry;mat:T.Material}{
 const [round,up]=small?[14,8]:[28,16],p:number[]=[],u:number[]=[],ix:number[]=[];
 // The paper: narrow below, widest two thirds up, closed on top; a little square, with a dent between the seams.
 for(let j=0;j<=up;j++){const t=j/up,R=t<.72?.29+.17*Math.sin(t/.72*Math.PI/2):.46*Math.sqrt(Math.max(0,1-((t-.72)/.28)**2.2));for(let i=0;i<=round;i++){const a=i/round*Math.PI*2,k=1+.035*Math.cos(a*4)+.012*Math.sin(a*9+t*7);p.push(Math.sin(a)*R*k,t*1.2-.5,Math.cos(a)*R*k);u.push(i/round,.06+t*.94);}}
 for(let j=0;j<up;j++)for(let i=0;i<round;i++){const a=j*(round+1)+i,b=a+round+1;ix.push(a,a+1,b,b,a+1,b+1);}
 const paper=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3)).setAttribute('uv',new T.Float32BufferAttribute(u,2));paper.setIndex(ix);paper.computeVertexNormals();
 const strip=(g:T.BufferGeometry,x:number,v:number)=>{const q=g.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,x,v);return g;};
 const ring=strip(new T.TorusGeometry(.29,.012,5,round).rotateX(Math.PI/2).translate(0,-.5,0),.75,.02),rods=[0,1].map(k=>strip(new T.CylinderGeometry(.006,.006,.58,4).rotateZ(Math.PI/2).rotateY(k*Math.PI/2).translate(0,-.5,0),.75,.02)),
  flame=strip(new T.SphereGeometry(.055,8,6).scale(1,2,1).translate(0,-.38,0),.25,.02);
 const geo=mergeGeometries([paper,ring,...rods,flame])!;
 const draw=(glow:boolean)=>paint(512,512,c=>{const r=rnd(31),g=c.createLinearGradient(0,512,0,0);for(const [at,ink] of (glow?[[0,'#fff0b8'],[.12,'#ffd58a'],[.35,'#ff9f45'],[.7,'#c9541c'],[1,'#7a2a0e']]:[[0,'#f6e3c0'],[1,'#e9c698']]) as [number,string][])g.addColorStop(at,ink);c.fillStyle=g;c.fillRect(0,0,512,512);
  // Creases of thin paper, and the four glued seams.
  for(let i=0;i<260;i++){const x=r()*512,y=r()*512,l=14+r()*70,d=r()<.5;c.strokeStyle=d?`rgba(90,30,8,${.05+r()*.1})`:`rgba(255,236,190,${.05+r()*.12})`;c.lineWidth=.8+r()*2;for(const o of [-512,0,512]){c.beginPath();c.moveTo(x+o,y);c.quadraticCurveTo(x+o+(r()-.5)*26,y+l*.5,x+o+(r()-.5)*18,y+l);c.stroke();}}
  for(let k=0;k<4;k++){const x=k*128+64;c.fillStyle='rgba(96,34,10,.5)';c.fillRect(x-3,0,6,512);c.fillStyle='rgba(255,226,170,.35)';c.fillRect(x+3,0,2,512);}
  // Two patches at the lower edge: the flame, and the bamboo.
  c.fillStyle=glow?'#fffbe6':'#fff';c.fillRect(0,492,256,20);c.fillStyle=glow?'#2a1404':'#8a6a3c';c.fillRect(256,492,256,20);});
 const mat=new T.MeshStandardMaterial({map:draw(false),emissiveMap:draw(true),emissive:'#ffffff',emissiveIntensity:1.15,roughness:.85,side:T.DoubleSide});
 // Each lantern's own paper colours its light too.
 mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance*=vColor.rgb;\n#endif');};mat.customProgramCacheKey=()=>'sky lantern';
 return {geo,mat};}
