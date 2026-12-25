import * as T from 'three';
import {palmTree} from '../../game3d/real/kit';
import {DAY} from '../alive';
import {Mason,type V3} from '../mason';
import {bush,foliage} from '../trees';

/** Small helpers shared by the landmarks of Dubai. */
export const UP=new T.Vector3(0,1,0),TAU=Math.PI*2;
/** Where a copy stands: its place, its size and its turn. */
export const put=(x:number,y:number,z:number,k:number|V3=1,turn=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(UP,turn),typeof k==='number'?new T.Vector3(k,k,k):new T.Vector3(...k));
export const many=(g:T.Group,geo:T.BufferGeometry,m:T.Material,l:T.Matrix4[],shade=false)=>{const o=new T.InstancedMesh(geo,m,l.length);l.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=shade;o.receiveShadow=true;o.computeBoundingSphere();g.add(o);return o;};
/** A flat round plate or ring that looks up (or down). */
export const disc=(m:Mason,x:number,y:number,z:number,r:number,n=32,inner=0,down=false)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(t:number,q:number):V3=>[x+Math.sin(t)*q,y,z+Math.cos(t)*q],k:[number,number,number,number]=[a*r,0,b*r,r-inner];down?m.quad(p(a,inner),p(b,inner),p(b,r),p(a,r),k):m.quad(p(a,r),p(b,r),p(b,inner),p(a,inner),k);}return m;};
/** Turned on a lathe: rings of [radius, height], each step with a crisp edge, or all of them flowing. */
export const turned=(m:Mason,x:number,z:number,line:[number,number][],n=24,soft=false)=>{const one=(l:[number,number][])=>m.sheet(n,l.length-1,(i,j)=>{const a=i/n*TAU;return [x+Math.sin(a)*l[j][0],l[j][1],z+Math.cos(a)*l[j][0]];},(i,j)=>[i/n*TAU*Math.max(...l.map(q=>q[0])),l[j][1]+l[0][0]-l[j][0]]);if(soft)one(line);else for(let i=0;i<line.length-1;i++)one([line[i],line[i+1]]);return m;};
/** A pipe that follows a line of points. */
export const pipe=(m:Mason,l:V3[],r:number|((k:number)=>number),n=8)=>{const N=l.length-1,P=l.map(p=>new T.Vector3(...p)),F=P.map((_,i)=>{const d=P[Math.min(N,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize(),x=new T.Vector3().crossVectors(d,Math.abs(d.y)>.96?new T.Vector3(1,0,0):UP).normalize();return [x,new T.Vector3().crossVectors(d,x)];}),run=[0];for(let i=0;i<N;i++)run.push(run[i]+P[i].distanceTo(P[i+1]));return m.sheet(N,n,(i,j)=>{const a=-j/n*TAU,q=typeof r==='number'?r:r(i/N),p=P[i].clone().addScaledVector(F[i][0],Math.cos(a)*q).addScaledVector(F[i][1],Math.sin(a)*q);return [p.x,p.y,p.z];},(i,j)=>[j/n,run[i]],true);};
export const palms=(g:T.Group,l:T.Matrix4[])=>{for(const p of palmTree())many(g,p.geometry,p.material as T.Material,l,true);};
export const bushes=(g:T.Group,l:T.Matrix4[])=>many(g,bush().leaves[1],foliage('bush'),l,true);
/** Round paving with a raised kerb; its picture lies straight across the ground. */
export const plaza=(pave:Mason,kerb:Mason,R:number,y=.1)=>{pave.sheet(72,1,(i,j)=>[Math.sin(i/72*TAU)*R*(1-j),y,Math.cos(i/72*TAU)*R*(1-j)],(i,j)=>[Math.sin(i/72*TAU)*R*(1-j),Math.cos(i/72*TAU)*R*(1-j)]);turned(kerb,0,0,[[R+.22,0],[R+.22,y+.12],[R-.1,y+.12],[R-.1,y]],72);};
/** Water that is thrown up: a plume that is thick at its foot and breaks into drops. `aDay` follows the time of day. */
export const spray=(tint='#fff0d0')=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uDay:DAY,uT:{value:0},c:{value:new T.Color(tint)}},vertexShader:'varying vec2 q;varying float e;varying float seed;void main(){q=uv;vec4 p=instanceMatrix*vec4(position,1.);seed=fract(instanceMatrix[3].x*3.7+instanceMatrix[3].z*1.9);vec4 m=modelViewMatrix*p;vec3 n=normalize(mat3(modelViewMatrix)*normal);e=abs(dot(n,normalize(m.xyz)));gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec2 q;varying float e;varying float seed;uniform float uDay,uT;uniform vec3 c;float h(vec2 p){p=fract(p*vec2(123.3,456.2));p+=dot(p,p+45.3);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float s=n(vec2(q.x*14.+seed*40.,q.y*7.-uT*5.))*.6+n(vec2(q.x*34.,q.y*22.-uT*9.+seed*9.))*.4;float a=smoothstep(.0,.55,e)*mix(1.,s*1.5-.15,smoothstep(.05,.6,q.y))*(1.-smoothstep(.55,1.,q.y))*.8;vec3 day=vec3(.93,.97,1.),night=c*mix(1.7,.75,q.y);gl_FragColor=vec4(mix(night,day,uDay),clamp(a,0.,1.)*mix(.9,.75,uDay));}'});
/** The shape for one plume: a metre high, slim below, a little wider and ragged above. */
export const plume=()=>{const l=[[.045,0],[.055,.3],[.07,.55],[.1,.75],[.15,.88],[.19,.95],[.2,1]].map(([r,y])=>new T.Vector2(r,y));return new T.LatheGeometry(l,9);};
/** The same furnished rooms, but with fewer and cooler curtains, so that the wall reads as blue glass. */
export const cool=(m:T.MeshStandardMaterial,cloth=.3)=>{const b=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{b.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('vec3(.86,.83,.77),vec3(.52,.42,.36)','vec3(.7,.76,.8),vec3(.38,.44,.5)').replace('cloth*.9',`cloth*${cloth.toFixed(2)}`);};m.customProgramCacheKey=()=>key.call(m)+'cool'+cloth;return m;};
