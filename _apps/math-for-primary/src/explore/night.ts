import * as T from 'three';
import {rng} from '../game3d/real/kit';

/** The sky after dark: deep blue that glows over the city, the band of the Milky Way, sharp stars that twinkle, and the moon with its seas and craters. */
const MOON=new T.Vector3(.715,.471,.517).normalize();
export class Night{
 readonly group=new T.Group();private u={t:{value:0},moon:{value:MOON},px:{value:1}};
 constructor(low:boolean){
  const dome=new T.Mesh(new T.SphereGeometry(900,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:true,fog:false,uniforms:this.u,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform vec3 moon;
float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
float fb(vec3 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+9.)*.15+n(p*8.7+1.)*.08;}
void main(){vec3 v=normalize(d);float up=max(v.y,0.);vec3 c=mix(vec3(.052,.074,.155),vec3(.006,.010,.032),pow(up,.48));c+=vec3(.105,.075,.055)*exp(-up*9.);
 vec3 a=normalize(vec3(.42,.36,-.83));float b=dot(v,a)*3.1,band=exp(-b*b);float dust=fb(v*5.+2.);c+=vec3(.052,.056,.085)*band*smoothstep(.28,.75,dust)*smoothstep(.05,.4,v.y);
 c+=vec3(.012,.013,.02)*smoothstep(.5,.8,fb(v*vec3(2.4,7.,2.4)))*smoothstep(0.,.25,v.y);
 float m=dot(v,moon),r=acos(clamp(m,-1.,1.));c+=vec3(.30,.34,.46)*exp(-r*r*130.)*.55+vec3(.10,.12,.2)*exp(-r*7.)*.5;const float R=.0205;if(r<R*1.06){vec3 x=normalize(cross(vec3(0,1,0),moon)),y=cross(moon,x);vec2 q=vec2(dot(v,x),dot(v,y))/R;float e=dot(q,q);if(e<1.){vec3 s=vec3(q,sqrt(1.-e));float sea=smoothstep(.42,.62,fb(s*2.3+4.)),pit=0.;for(int i=0;i<3;i++){float k=5.+float(i)*6.;vec3 g=floor(s*k),f=fract(s*k)-.5;float z=h(g+float(i)*7.);pit+=(z>.72?(1.-smoothstep(.3,.36,length(f)))*.16-(1.-smoothstep(0.,.07,abs(length(f)-.34)))*.22:0.);}float lit=smoothstep(-.12,.35,dot(s,normalize(vec3(-.45,.25,.85))));vec3 k=mix(vec3(1.,.97,.9),vec3(.55,.55,.56),sea*.62)*(1.-pit);c=mix(c,k*1.75*lit*(.72+.28*s.z)+.02,(1.-smoothstep(.965,1.,e)));}}
 gl_FragColor=vec4(c,1.);}`}));dome.renderOrder=-20;dome.frustumCulled=false;this.group.add(dome);
  const r=rng(41),n=low?1100:3600,P:number[]=[],K:number[]=[],C:number[]=[],v=new T.Vector3();for(let i=0;i<n;){v.set(r()*2-1,r(),r()*2-1);if(v.lengthSq()>1||v.y<.02)continue;v.normalize();if(v.angleTo(MOON)<.05)continue;const near=Math.exp(-((v.dot(new T.Vector3(.42,.36,-.83))*3.1)**2));if(r()>.45+.55*near)continue;i++;P.push(v.x*880,v.y*880,v.z*880);const b=r()**5.5;K.push(.75+b*2.1,.22+b*1.6+r()*.12,r()*6.28);const t=r();C.push(...(t<.14?[1,.8,.62]:t<.3?[1,.93,.82]:t>.8?[.72,.83,1]:[1,1,1]));}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('k',new T.Float32BufferAttribute(K,3));g.setAttribute('ink',new T.Float32BufferAttribute(C,3));const stars=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:this.u,vertexShader:'attribute vec3 k,ink;varying vec3 c;uniform float t,px;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;float low=smoothstep(.02,.3,normalize(position).y);c=ink*k.y*low*(.8+.2*sin(t*(1.6+k.z*.7)+k.z*9.));gl_PointSize=(k.x+1.1)*px;}',fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*exp(-d*d*4.5)*1.5,1.);}'}));stars.renderOrder=-19;stars.frustumCulled=false;this.group.add(stars);this.group.visible=false;}
 step(on:boolean,at:T.Vector3,t:number,px:number){this.group.visible=on;if(!on)return;this.group.position.copy(at);this.u.t.value=t%1000;this.u.px.value=px;}
}
