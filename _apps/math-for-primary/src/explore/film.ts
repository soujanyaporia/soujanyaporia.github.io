import * as T from 'three';

/**
 * What a camera does after the light has come in. The world is first drawn with its full range of light; then corners and places where
 * things touch get darker, bright lamps and sunny edges glow a little, and the colours are developed like film.
 */
/** A mirror of the sun can be brighter than the picture has numbers for. One such dot would spread through every reflection, so light has a ceiling. */
if(!T.ShaderChunk.opaque_fragment.includes('ceiling')){T.ShaderChunk.lights_physical_pars_fragment=T.ShaderChunk.lights_physical_pars_fragment.replace('return RECIPROCAL_PI * a2 / pow2( denom );','return min( RECIPROCAL_PI * a2 / pow2( denom ), 900.0 );');T.ShaderChunk.opaque_fragment=T.ShaderChunk.opaque_fragment+'\n/* ceiling */ gl_FragColor.rgb = min( max( gl_FragColor.rgb, vec3( 0.0 ) ), vec3( 400.0 ) );\n';}
const VERT='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH=`uniform sampler2D depth;uniform vec2 planes;uniform vec2 lens;
float far(vec2 p){float d=texture2D(depth,p).r*2.-1.;return 2.*planes.x*planes.y/(planes.y+planes.x-d*(planes.y-planes.x));}
vec3 at(vec2 p){float z=far(p);return vec3((p*2.-1.)*lens*z,-z);}`;
const shade=(frag:string,uniforms:Record<string,{value:unknown}>)=>new T.ShaderMaterial({vertexShader:VERT,fragmentShader:`varying vec2 v;\n${frag}`,uniforms,depthTest:false,depthWrite:false,toneMapped:false});
const target=(type:T.TextureDataType=T.HalfFloatType)=>new T.WebGLRenderTarget(4,4,{type,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
export class Film{
 /** Corners and contact shadows: the costly part, the first to go on a slow machine. */
 corners=true;glow=.5;/** From 0 to 1: how late it is. */night=0;
 private full:T.WebGLRenderTarget;private ao=target(T.UnsignedByteType);private ao2=target(T.UnsignedByteType);private steps=Array.from({length:4},()=>target());private quad=new T.Mesh(new T.PlaneGeometry(2,2));private flat=new T.Scene();private cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 private px={value:new T.Vector2(1,1)};private planes={value:new T.Vector2(.4,1200)};private lens={value:new T.Vector2(1,1)};private src={value:null as T.Texture|null};private depth:{value:T.Texture|null};
 private find:T.ShaderMaterial;private soften:T.ShaderMaterial;private down:T.ShaderMaterial;private up:T.ShaderMaterial;private last:T.ShaderMaterial;
 constructor(private gl:T.WebGLRenderer){const z=new T.DepthTexture(4,4,T.UnsignedIntType);this.full=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:z});this.depth={value:z};this.quad.frustumCulled=false;this.flat.add(this.quad);const {px,planes,lens,src,depth}=this;
  this.find=shade(`${DEPTH}uniform vec2 px;
float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 dot0(vec2 q){return (floor(q/px)+.5)*px;}
void main(){vec2 v0=dot0(v);vec3 p=at(v0);float z=-p.z;if(z>150.){gl_FragColor=vec4(1.);return;}
 vec3 r=at(v0+vec2(px.x,0.))-p,l=p-at(v0-vec2(px.x,0.)),u=at(v0+vec2(0.,px.y))-p,d=p-at(v0-vec2(0.,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(u.z)<abs(d.z)?u:d;vec3 n=normalize(cross(dx,dy));
 float turn=noise(gl_FragCoord.xy)*6.2832,sum=0.;
 // Two sizes: a wide one for walls and streets, a small one for feet, wheels and kerbs.
 for(int k=0;k<2;k++){float R=k==0?2.6:.55,part=0.;float s=R/(z*lens.y*2.);s=min(s,.16);for(int i=0;i<8;i++){float f=(float(i)+.5+.5*noise(gl_FragCoord.yx+float(k)*7.))/8.5,a=turn+float(i)*2.39996+float(k)*1.3;vec2 q=dot0(v0+vec2(cos(a)*lens.y/lens.x,sin(a))*s*sqrt(f));vec3 w=at(q)-p;float m=dot(w,w);part+=min(1.,max(0.,dot(w,n)-.004*z-.014)/(m+.03*R)*R)*smoothstep(R*R*1.6,0.,m);}sum+=part/8.*(k==0?1.25:.95);}
 float a=clamp(1.-sum*(.72+.4*smoothstep(2.,14.,z)),0.,1.);a=mix(a,1.,smoothstep(70.,150.,z));gl_FragColor=vec4(a,fract(z*.05),0.,1.);}`,{depth,planes,lens,px});
  this.soften=shade(`${DEPTH}uniform sampler2D src;uniform vec2 px;void main(){float z=far(v),sum=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 q=v+vec2(float(x),float(y))*px;float k=1./(1.+abs(far(q)-z)*(9./(1.+z*.12)));sum+=texture2D(src,q).r*k;w+=k;}gl_FragColor=vec4(sum/w);}`,{depth,planes,lens,px,src});
  this.down=shade(`uniform sampler2D src;uniform vec2 px;uniform float first;vec3 g(vec2 o){vec3 c=min(texture2D(src,v+o*px).rgb,vec3(7.));if(first>.5){float b=max(c.r,max(c.g,c.b));c*=smoothstep(1.05,2.6,b);c/=1.+b*.1;}return c;}void main(){vec3 c=g(vec2(0.))*4.+(g(vec2(-1.))+g(vec2(1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.)))*2.+g(vec2(2.,0.))+g(vec2(-2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.));gl_FragColor=vec4(c/16.,1.);}`,{src,px,first:{value:0}});
  this.up=shade('uniform sampler2D src;uniform vec2 px;void main(){vec3 c=texture2D(src,v).rgb*4.;for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(src,v+vec2(cos(a),sin(a))*px*1.6).rgb*(i%2==0?2.:1.);}gl_FragColor=vec4(c/16.,1.);}',{src,px});this.up.blending=T.AdditiveBlending;this.up.transparent=true;
  this.last=shade(`#include <common>
#include <tonemapping_pars_fragment>
uniform sampler2D src,ao,bloom;uniform vec2 px;uniform float corners,glow,night,t;
void main(){vec3 c=texture2D(src,v).rgb;float a=mix(1.,texture2D(ao,v).r,corners);float bright=dot(c,vec3(.3,.6,.1));/* Shadows in corners are a little cool, and lamps are not darkened. */vec3 k=mix(vec3(a*.94,a*.97,a),vec3(a),a);c*=mix(k,vec3(1.),smoothstep(1.2,4.,bright)*.8);c+=texture2D(bloom,v).rgb*glow;
 c=AgXToneMapping(c*1.42);c=clamp(c,0.,1.);
 // Developed a touch warmer in the light and cooler in the shade, with the richness AgX takes away given back.
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,mix(1.32,1.2,night));c=pow(max(c,0.),vec3(1.13));c*=mix(vec3(.985,.995,1.025),vec3(1.025,1.005,.965),smoothstep(.12,.75,l));
 vec2 e=v-.5;c*=1.-dot(e,e)*.36;c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.011;
 gl_FragColor=vec4(sRGBTransferOETF(vec4(clamp(c,0.,1.),1.)).rgb,1.);}`,{src:{value:this.full.texture},ao:{value:this.ao2.texture},bloom:{value:this.steps[0].texture},px,corners:{value:1},glow:{value:1},night:{value:0},t:{value:0}});}
 size(w:number,h:number){w=Math.max(4,Math.round(w));h=Math.max(4,Math.round(h));if(this.full.width===w&&this.full.height===h)return;this.full.setSize(w,h);const a=w>>1,b=h>>1;this.ao.setSize(a,b);this.ao2.setSize(a,b);this.steps.forEach((s,i)=>s.setSize(Math.max(2,w>>i+2),Math.max(2,h>>i+2)));}
 private pass(m:T.ShaderMaterial,to:T.WebGLRenderTarget|null,clear=true){this.quad.material=m;this.gl.setRenderTarget(to);const was=this.gl.autoClear;this.gl.autoClear=clear;this.gl.render(this.flat,this.cam);this.gl.autoClear=was;}
 /** What the world is drawn into: programs are made for exactly this. */get stage(){return this.full;}
 /** The steps of the film itself are prepared before the first picture as well. */
 warm(){const {gl}=this,was=gl.getRenderTarget();for(const [m,to] of [[this.find,this.ao],[this.soften,this.ao],[this.down,this.steps[0]],[this.up,this.steps[0]],[this.last,null]] as [T.ShaderMaterial,T.WebGLRenderTarget|null][]){this.quad.material=m;gl.setRenderTarget(to);gl.compile(this.flat,this.cam);}gl.setRenderTarget(was);}
 render(scene:T.Scene,eye:T.PerspectiveCamera,t:number){const {gl,full,steps}=this;gl.setRenderTarget(full);gl.render(scene,eye);/* The passes after this have no shadows of their own. */gl.shadowMap.needsUpdate=false;this.planes.value.set(eye.near,eye.far);const k=Math.tan(eye.fov*Math.PI/360);this.lens.value.set(k*eye.aspect,k);
  if(this.corners){this.px.value.set(1/full.width,1/full.height);this.pass(this.find,this.ao);this.px.value.set(1/this.ao.width,1/this.ao.height);this.src.value=this.ao.texture;this.pass(this.soften,this.ao2);}
  let from:T.WebGLRenderTarget=full;for(const [i,s] of steps.entries()){this.src.value=from.texture;this.px.value.set(1.4/from.width,1.4/from.height);this.down.uniforms.first.value=i?0:1;this.pass(this.down,s);from=s;}
  for(let i=steps.length-1;i>0;i--){this.src.value=steps[i].texture;this.px.value.set(1/steps[i].width,1/steps[i].height);this.pass(this.up,steps[i-1],false);}
  const u=this.last.uniforms;u.corners.value=this.corners?1:0;u.glow.value=this.glow*(1+this.night*.5);u.night.value=this.night;u.t.value=t%100;this.pass(this.last,null);}
 dispose(){for(const r of [this.full,this.ao,this.ao2,...this.steps])r.dispose();for(const m of [this.find,this.soften,this.down,this.up,this.last])m.dispose();}
}
