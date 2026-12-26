import * as T from 'three';

/** Small things that make surfaces look alive: rooms behind the windows, wind in the leaves, and light that shines through them. */
export const CLOCK={value:0},SUNWARD={value:new T.Vector3(0,1,0)},DAY={value:1};
/**
 * Glass with a room behind it. Every pane looks into a small room of its own, with walls, a ceiling lamp, furniture and sometimes a curtain;
 * the room moves behind the frame as you pass, as real ones do. The wall also gets darker near the ground, where dust and shade gather.
 */
export function glass(m:T.MeshStandardMaterial,deep=3.4){m.onBeforeCompile=s=>{s.uniforms.uDay=DAY;
 s.vertexShader='varying vec3 vSpot;varying vec3 vSide;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSpot=(modelMatrix*vec4(transformed,1.)).xyz;vSide=normalize(mat3(modelMatrix)*normal);');
 s.fragmentShader=`varying vec3 vSpot;varying vec3 vSide;uniform float uDay;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 room(vec3 spot,vec3 n,vec3 ray,out float lamp){vec3 t=vec3(n.z,0.,-n.x);vec2 cell=vec2(3.3,3.05),at=vec2(dot(spot,t),spot.y),id=floor(at/cell),f=fract(at/cell)*cell;vec3 d=vec3(dot(ray,t),ray.y,max(.02,-dot(ray,n)));float q=h21(id+floor(n.xz*3.)),q2=h21(id*1.7+3.1);
 vec3 far=vec3(d.x>0.?cell.x-f.x:-f.x,d.y>0.?cell.y-f.y:-f.y,${deep.toFixed(1)})/vec3(abs(d.x)<1e-4?1e-4:d.x,abs(d.y)<1e-4?1e-4:d.y,d.z);float k=min(far.x,min(far.y,far.z));vec3 p=vec3(f,0.)+d*k;
 vec3 wall=mix(vec3(.72,.66,.56),mix(vec3(.55,.62,.68),vec3(.74,.6,.5),q2),q);vec3 c;if(k==far.z){c=wall*.62;vec2 w=p.xy/cell;float pic=step(abs(w.x-.32-.3*q),.13)*step(abs(w.y-.62),.13);c=mix(c,vec3(.3+.5*q2,.35+.3*q,.5-.3*q2),pic);float unit=step(w.y,.36+.12*q2)*step(.18+.3*q,w.x)*step(w.x,.62+.3*q);c=mix(c,vec3(.26,.18,.12)*(1.+q2),unit);}else if(k==far.y){c=d.y>0.?vec3(.86):mix(vec3(.4,.28,.18),vec3(.42,.42,.44),step(.5,q2));}else c=wall*.5;
 lamp=smoothstep(.45,.0,length(vec2(p.x-cell.x*.5,(p.z-1.5))))*step(k,far.y+.001)*step(0.,d.y);c*=mix(1.15,.4,p.z/${deep.toFixed(1)});
 // Curtains and blinds hang just behind the glass.
 vec2 g=f/cell;float cloth=q>.62?step(g.x,.13+.1*q2)+step(1.-.13-.1*q2,g.x):q<.16?step(1.-.55*q2-.15,g.y):0.;c=mix(c,mix(vec3(.82,.79,.72),vec3(.6,.4,.36),step(.7,q2))*(.75+.18*sin(at.x*42.)),clamp(cloth,0.,1.)*.92);return c;}
`+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(.66,1.,smoothstep(0.,2.6,vSpot.y))*mix(.93,1.05,h21(floor(vSpot.xz*.05+vSpot.y*.02)));').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float pane=smoothstep(.45,.62,metalnessFactor);if(pane>.01){vec3 ray=normalize(vSpot-cameraPosition),n=normalize(vSide);float near=1.-smoothstep(70.,150.,distance(vSpot,cameraPosition));if(near>.01){float lamp;vec3 c=room(vSpot,n,ray,lamp);float face=clamp(-dot(ray,n),0.,1.),mirror=.34+.66*pow(1.-face,2.6);float lit=dot(totalEmissiveRadiance,vec3(.33));
 vec3 inside=c*vec3(.8,.9,1.)*(.15*uDay+lit*1.5)+vec3(1.,.86,.62)*lamp*(.3*uDay+lit*2.2);totalEmissiveRadiance=mix(totalEmissiveRadiance,inside*(1.-mirror),pane*near);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.77,.86)*mirror+.01,pane*near);}}}`);};m.customProgramCacheKey=()=>'glass';return m;}
/** Leaves: they sway, each tree has its own green, and against the sun they glow from behind. */
export function leafy(m:T.Material,o:{soft?:number;glow?:number}={}){const before=m.onBeforeCompile,key=m.customProgramCacheKey();const soft=(o.soft??1).toFixed(2);m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.uniforms.uClock=CLOCK;s.uniforms.uSun=SUNWARD;s.uniforms.uDay=DAY;
 s.vertexShader='uniform float uClock;varying float vTree;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec2 at=instanceMatrix[3].xz;vTree=fract(sin(dot(floor(at*3.),vec2(12.9898,78.233)))*43758.5453);float y=max(0.,transformed.y),gust=.55+.45*sin(uClock*.35+at.x*.02+at.y*.013),a=uClock*1.25+at.x*.17+at.y*.11;transformed.xz+=vec2(sin(a),cos(a*.83))*y*y*.0016*${soft}*gust;float tip=length(transformed.xz);transformed.x+=sin(uClock*4.1+position.y*2.3+position.z*3.1+at.x)*.022*tip*${soft}*gust*.5;transformed.y+=sin(uClock*3.3+position.x*2.7+at.y)*.017*tip*${soft}*gust*.5;}
#else
vTree=.5;
#endif`);
 s.fragmentShader='varying float vTree;uniform vec3 uSun;uniform float uDay;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.rgb*=mix(vec3(.8,.86,.7),vec3(1.12,1.06,.92),vTree);\n#include <alphatest_fragment>').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <map_fragment>','#include <map_fragment>\n{vec2 d=fwidth(vMapUv)*1024.;diffuseColor.a*=1.+.28*max(0.,log2(max(1e-4,max(d.x,d.y))));}').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>${(o.glow??.75)>0?'\n/* A leaf seen from behind would mirror the whole sky and look frosted. */reflectedLight.indirectSpecular*=.12;reflectedLight.directSpecular*=.1;':''}`).replace('#include <opaque_fragment>',`{vec3 to=normalize(vViewPosition),sun=normalize((viewMatrix*vec4(uSun,0.)).xyz);float through=pow(clamp(dot(-to,sun)*.5+.5,0.,1.),4.);outgoingLight+=diffuseColor.rgb*vec3(1.05,1.15,.5)*through*${(o.glow??.75).toFixed(2)}*uDay;}\n#include <opaque_fragment>`);};m.customProgramCacheKey=()=>`${key}-leafy${soft}`;return m;}
