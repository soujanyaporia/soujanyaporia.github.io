import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {DAY} from '../alive';
import {Mason,type V3} from '../mason';
import {laid,plates,polish,rooms,shining} from '../stuff';
import {bush,foliage} from '../trees';

/**
 * The glass splinter of London: eight leaning sheets of glass that never quite touch. Between them run open cracks, and at the top
 * the sheets end at different heights round a bare frame of steel. The front looks to +z; all measures are metres.
 */
const ST=2.9,LOB=6.6,FLOORS=31,CAGE=LOB+FLOORS*ST,MOD=1.5,C:[number,number]=[.2,0];
/** Each sheet: its foot from left to right as seen from outside, the height where it would end in a point, and where it is cut. */
const SHEETS:[[number,number],[number,number],number,number][]=[[[-10.4,10],[6.3,11.3],129,120.5],[[7.1,10.9],[11.6,6.5],134,111],[[11.8,5.6],[11,-6.2],128,118],[[10.4,-7],[6.3,-10.9],133,109],[[5.4,-11.3],[-7.2,-10.5],129,119],[[-8,-10.1],[-11.3,-6],134,107.5],[[-11.7,-5.1],[-11.6,5],128,116],[[-11.4,5.9],[-11,9.4],138,105]];
const facet=(k:number)=>{const [a,b,apex,cut]=SHEETS[k],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),d:V3=[dx/len,0,dz/len],mid=[(a[0]+b[0])/2-C[0],(a[1]+b[1])/2-C[1]],flat:V3=[-d[2],0,d[0]],reach=mid[0]*flat[0]+mid[1]*flat[2],l=Math.hypot(apex,reach),n:V3=[flat[0]*apex/l,reach/l,flat[2]*apex/l],half=(y:number)=>len/2*(1-y/apex),at=(u:number,y:number,o=0):V3=>{const s=1-y/apex;return [C[0]+mid[0]*s+d[0]*u+n[0]*o,y+n[1]*o,C[1]+mid[1]*s+d[2]*u+n[2]*o];};return {at,half,len,apex,cut,d,n,flat,k,turn:Math.atan2(flat[0],flat[2])};};
/** Pale glass that mirrors more sky and has white blinds instead of curtains. */
const sky=(m:T.MeshStandardMaterial)=>{const old=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{old.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('mix(.16,1.,','mix(.46,1.,').replace('open=.12+.8*q2','open=.62+.7*q2').replace('vec3(.52,.42,.36)','vec3(.8,.82,.83)');};m.customProgramCacheKey=()=>key.call(m)+'sky';return m;};
export function shard():Moving{const g=new T.Group(),glass=new Mason(),hall=new Mason(),clear=new Mason(),white=new Mason(),steel=new Mason(),dark=new Mason(),band=new Mason(),deck=new Mason(),glow=new Mason(),stone=new Mason(),green:T.Matrix4[]=[],F=SHEETS.map((_,k)=>facet(k));
 /** A straight bar lying on a sheet, from one point to another. */
 const bar=(m:Mason,f:typeof F[number],a:[number,number],b:[number,number],w:number,o0:number,o1:number)=>{const up=Math.abs(b[1]-a[1])>Math.abs(b[0]-a[0]),[x,y]=up?[w/2,0]:[0,w/2],P=(q:[number,number],s:number,o:number)=>f.at(q[0]+x*s,q[1]+y*s,o),e=up?1:-1;m.quad(P(a,-e,o1),P(a,e,o1),P(b,e,o1),P(b,-e,o1));m.quad(P(a,e,o1),P(a,e,o0),P(b,e,o0),P(b,e,o1));m.quad(P(a,-e,o0),P(a,-e,o1),P(b,-e,o1),P(b,-e,o0));};
 F.forEach((f,k)=>{
  // Glass, pane by pane. Panes at the leaning edges are cut to fit.
  for(let i=0;LOB+i*ST<f.cut;i++){const y0=LOB+i*ST,last=y0+ST>=f.cut,y1=last?f.cut:y0+ST,w0=f.half(y0),w1=f.half(y1),high=y0>=CAGE-.1,m=high?clear:glass,n=Math.ceil(w0/MOD);
   for(let j=-n;j<n;j++){const a=Math.max(j*MOD,-w0),b=Math.min((j+1)*MOD,w0),c=Math.max(j*MOD,-w1),d=Math.min((j+1)*MOD,w1);if(b-a<.01)continue;const lift=(u:number)=>last?y1-(u+w1)*.5:y1;const c1=Math.min(c,w1),d1=Math.max(d,-w1),U=k*180+90;m.quad(f.at(a,y0),f.at(b,y0),f.at(Math.max(c1,Math.min(d1,w1)),lift(d1)),f.at(Math.min(c1,d1),lift(c1)),[U+a,i*ST,U+b,i*ST+y1-y0]);}
   // The floor line: a pale band behind the glass skin and a thin steel lip.
   if(!high){const s=f.half(y0+.34);band.quad(f.at(-w0,y0,.012),f.at(w0,y0,.012),f.at(s,y0+.34,.012),f.at(-s,y0+.34,.012),[-w0,0,w0,.34]);}bar(steel,f,[-w0,y0],[w0,y0],.07,0,.09);if(!high)bar(steel,f,[-f.half(y0+.34),y0+.34],[f.half(y0+.34),y0+.34],.035,0,.04);else bar(steel,f,[-f.half(y0+ST/2),y0+ST/2],[f.half(y0+ST/2),y0+ST/2],.05,-.03,.04);}
  // Upright bars run straight up until the leaning edge cuts them off.
  for(let j=-Math.ceil(f.len/2/MOD);j<=f.len/2/MOD;j++){const u=j*MOD,y=Math.min(f.cut-.9,f.apex*(1-2*Math.abs(u)/f.len));if(y>LOB+2)bar(steel,f,[u,LOB],[u,y],j%3?.05:.08,0,j%3?.08:.13);}
  // The two edges stand out like the edge of a blade.
  for(const e of [-1,1])for(let i=0;i<12;i++){const y0=LOB-.5+(f.cut-(e>0?1:0)-LOB+.5)*i/12,y1=LOB-.5+(f.cut-(e>0?1:0)-LOB+.5)*(i+1)/12;bar(white,f,[e*(f.half(y0)+.1),y0],[e*(f.half(y1)+.1),y1],.2,-.18,.12);}
  // The crack to the next sheet: dark glass set back, a small floor at every storey, and slats that let in air.
  const q=F[(k+1)%8],top=Math.min(f.cut,q.cut,CAGE+1);for(let i=0;LOB+i*ST<top;i++){const y0=LOB+i*ST,y1=Math.min(top,y0+ST),A=(y:number,o:number)=>f.at(f.half(y),y,o),B=(y:number,o:number)=>q.at(-q.half(y),y,o);dark.quad(A(y0,-.75),B(y0,-.75),B(y1,-.75),A(y1,-.75),[0,0,1,ST]);dark.quad(A(y0,0),A(y0,-.75),A(y1,-.75),A(y1,0));dark.quad(B(y0,-.75),B(y0,0),B(y1,0),B(y1,-.75));
   for(let e=0;e<5;e++){const y=y0+.05+e*.58,h=e?.05:.2,o=e?-.45:-.12;if(y>y1)break;const a=A(y,o),b=B(y,o),c=B(y,-.75),d=A(y,-.75),m=e?steel:white,u=(p:V3):V3=>[p[0],p[1]+h,p[2]];m.quad(a,b,u(b),u(a));m.quad(u(a),u(b),u(c),u(d));m.quad(d,c,b,a);}}
 });
 // ---- The bare frame at the top: floors of steel grating, eight posts, braces, and a stair round the middle.
 const inside=(k:number,e:number,y:number,o:number)=>F[k].at(e*F[k].half(y),y,o),ring=(y:number,o:number)=>F.flatMap((_,k)=>[inside(k,-1,y,o),inside(k,1,y,o)]);
 for(let i=0;i<8;i++){const y=CAGE+i*ST,o=-.35,r=ring(y,o),n=ring(Math.min(y+ST,122),o);if(y>118)break;const c:V3=[C[0],y,C[1]],wide=1-y/129;for(let e=0;e<16;e++){const a=r[e],b=r[(e+1)%16];deck.quad(c,a,b,c);deck.quad([c[0],y-.14,c[2]],[b[0],y-.14,b[2]],[a[0],y-.14,a[2]],[c[0],y-.14,c[2]]);steel.quad([a[0],y-.14,a[2]],[b[0],y-.14,b[2]],b,a);}
  F.forEach((f,k)=>{if(y+ST>f.cut+1)return;steel.rod(r[k*2],n[k*2],.07,6);steel.rod(r[k*2+1],n[k*2+1],.07,6);if(k%2===0)i%2?steel.rod(r[k*2],n[k*2+1],.035,5):steel.rod(r[k*2+1],n[k*2],.035,5);});glow.rod([c[0],y+.2,c[2]],[c[0],y+ST-.3,c[2]],Math.max(.1,wide*1.6),10);for(let e=0;e<10;e++){const t=(e+i*10)*.6,R=wide*3.4+.25;steel.box(c[0]+Math.sin(t)*R,y+e*ST/10,c[2]+Math.cos(t)*R,.5,.04,.24,t+Math.PI/2);}}
 white.rod([C[0],CAGE,C[1]],[C[0],121.5,C[1]],.12,8,.05);
 // The roof of the last closed floor keeps rain out.
 // ---- The lobby: a tall glass hall set back below the leaning sheets, with white pillars that follow their edges.
 const foot=F.map(f=>[f.at(-f.half(0),0,-1.3),f.at(f.half(0),0,-1.3)] as [V3,V3]);const lob=foot.flat();for(let e=0;e<16;e++){const a=lob[e],b=lob[(e+1)%16],L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(L/2)),P=(k:number,y:number):V3=>[a[0]+(b[0]-a[0])*k,y,a[2]+(b[2]-a[2])*k],t=Math.atan2(-(b[2]-a[2]),b[0]-a[0]);
  for(let i=0;i<n;i++){hall.quad(P(i/n,.35),P((i+1)/n,.35),P((i+1)/n,LOB),P(i/n,LOB),[e*30+i*L/n,0,e*30+(i+1)*L/n,LOB-.35]);const p=P(i/n,0);steel.box(p[0],LOB/2,p[2],.08,LOB,.24,t);}for(const y of [2.7,4.65]){const p=P(.5,y);steel.box(p[0],y,p[2],L,.06,.16,t);}{const p=P(.5,.2);stone.box(p[0],.22,p[2],L+.1,.27,.24,t);}
  // The ceiling over the pavement, with a line of light.
  const f=F[e>>1],q=e%2?F[((e>>1)+1)%8]:f,y=LOB-.12,A=e%2?f.at(f.half(y),y):f.at(-f.half(y),y),B=e%2?q.at(-q.half(y),y):f.at(f.half(y),y);white.quad([a[0],y,a[2]],[b[0],y,b[2]],B,A);if(!(e%2)){const n=Math.round(L/1.6);for(let i=0;i<n;i++){const k=(i+.5)/n,x=(a[0]+(b[0]-a[0])*k+A[0]+(B[0]-A[0])*k)/2,z=(a[2]+(b[2]-a[2])*k+A[2]+(B[2]-A[2])*k)/2;glow.rod([x,y-.03,z],[x,y+.02,z],.11,10);glow.quad([x-.1,y-.035,z-.1],[x+.1,y-.035,z-.1],[x+.1,y-.035,z+.1],[x-.1,y-.035,z+.1]);}}}
 F.forEach(f=>{for(const e of [-1,1]){const a=f.at(e*f.half(0),.1,-.3),b=f.at(e*f.half(LOB),LOB,-.3);white.rod(a,b,.24,14);steel.rod([a[0],.1,a[2]],[a[0],.22,a[2]],.36,14);}});
 // ---- The way in: a sloping canopy of glass on white ribs, a round door and two pairs of doors.
 const entry=(k:number,shift:number,W:number,OUT:number)=>{const f=F[k],s=Math.sin(f.turn),c=Math.cos(f.turn),o=f.at(0,0),at=(u:number,y:number,z:number):V3=>[o[0]+c*u+c*shift+s*z,y,o[2]-s*u-s*shift+c*z],N=Math.round(W/1.6);
  for(let i=0;i<=N;i++){const u=-W/2+i*W/N,A=at(u,5.3,-1.2),B=at(u,4.35,OUT);const p=at(u,4.8,(OUT-1.2)/2);void p;for(const q of [0,1]){const w=(q-.5)*.09,a=at(u+w,5.3,-1.2),b=at(u+w,4.35,OUT),a1:V3=[a[0],a[1]-.42,a[2]],b1:V3=[b[0],b[1]-.12,b[2]];q?white.quad(b1,a1,a,b):white.quad(a1,b1,b,a);if(q)white.quad(at(u-.045,4.23,OUT),at(u+.045,4.23,OUT),b,at(u-.045,4.35,OUT));}if(i<N){const a=at(u+W/N,5.3,-1.2),b=at(u+W/N,4.35,OUT);clear.quad([B[0],B[1]+.05,B[2]],[b[0],b[1]+.05,b[2]],[a[0],a[1]+.05,a[2]],[A[0],A[1]+.05,A[2]],[0,0,1.6,4]);const g0=at(u+W/N/2,4.7,OUT*.35);glow.box(g0[0],4.62,g0[2],.9,.04,.06,f.turn);}}
  steel.box(...at(0,4.36,OUT),W+.1,.14,.1,f.turn);for(const e of [-1,1]){white.rod(at(e*W*.36,.1,OUT-.6),at(e*W*.36,4.3,OUT-.6),.1,12);steel.rod(at(e*W*.36,.1,OUT-.6),at(e*W*.36,.2,OUT-.6),.2,12);}
  // Doors.
  const z=-1.18;for(let i=0;i<4;i++){const t=.4+i*Math.PI/4,p=at(0,0,z);hall.box(p[0],1.35,p[2],2.1,2.3,.03,t);steel.box(p[0],2.52,p[2],2.14,.07,.06,t);steel.box(p[0],.25,p[2],2.14,.1,.06,t);}steel.rod(at(0,2.55,z),at(0,2.95,z),1.25,28);steel.rod(at(0,.09,z),at(0,.16,z),1.25,28);{const p=at(0,0,z);for(let i=0;i<28;i++){const a=i/28*Math.PI*2,b=(i+1)/28*Math.PI*2;steel.quad([p[0],2.95,p[2]],[p[0]+Math.sin(a)*1.25,2.95,p[2]+Math.cos(a)*1.25],[p[0]+Math.sin(b)*1.25,2.95,p[2]+Math.cos(b)*1.25],[p[0],2.95,p[2]]);}}
  for(const e of [-1,1]){const u=e*2.7;hall.box(...at(u,1.35,z+.2),1.9,2.5,.05,f.turn);for(const q of [-.97,0,.97])steel.box(...at(u+q,1.4,z+.25),.07,2.6,.08,f.turn);for(const y of [.18,2.68])steel.box(...at(u,y,z+.25),2,.09,.08,f.turn);for(const q of [-.12,.12])steel.rod(at(u+q,.9,z+.34),at(u+q,1.7,z+.34),.022,6);}
  stone.box(...at(0,.13,.6),W*.8,.08,3.4,f.turn);};
 entry(0,1.5,9.6,3);entry(2,0,6.4,2.5);
 // ---- The square: slabs in two tones, a stone edge, round seats with plants, thin lamps, posts.
 const pave=new Mason(),R=15.8;pave.sheet(1,64,(i,j)=>{const a=j/64*Math.PI*2,r=i?R:0;return [Math.sin(a)*r,.1,Math.cos(a)*r];},(i,j)=>{const a=j/64*Math.PI*2,r=i?R:0;return [Math.sin(a)*r,Math.cos(a)*r];});for(let i=0;i<56;i++){const a=(i+.5)/56*Math.PI*2;stone.box(Math.sin(a)*(R-.05),.1,Math.cos(a)*(R-.05),1.8,.14,.3,a);}
 for(const [x,z] of [[-9,11.9],[9.6,11],[-13.6,2.5],[-13.6,-2.5]]){stone.rod([x,.1,z],[x,.6,z],.85,24);steel.rod([x,.6,z],[x,.66,z],.88,24);for(let i=0;i<24;i++){const a=i/24*Math.PI*2,b=(i+1)/24*Math.PI*2;stone.quad([x,.62,z],[x+Math.sin(a)*.86,.62,z+Math.cos(a)*.86],[x+Math.sin(b)*.86,.62,z+Math.cos(b)*.86],[x,.62,z]);}for(let i=0;i<4;i++)green.push(new T.Matrix4().compose(new T.Vector3(x+Math.sin(i*1.57)*.32*(i?1:0),.58,z+Math.cos(i*1.57)*.32*(i?1:0)),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),i*1.9+x),new T.Vector3(.55,.75+(i?0:.35),.55)));}
 for(const [x,z] of [[-6.4,13.6],[-1.7,14.7],[4.6,14.6],[12.7,8.2],[14.4,-3.4]]){steel.rod([x,.1,z],[x,4.6,z],.07,10,.045);steel.rod([x,.1,z],[x,.3,z],.13,12);steel.box(x,4.62,z,.12,.05,.9,Math.atan2(x,z));glow.box(x,4.585,z,.09,.03,.8,Math.atan2(x,z));}
 for(let i=-4;i<=4;i++){const a=.03+i*.075;steel.rod([Math.sin(a)*15.2,.1,Math.cos(a)*15.2],[Math.sin(a)*15.2,.95,Math.cos(a)*15.2],.07,10);steel.rod([Math.sin(a)*15.2,.95,Math.cos(a)*15.2],[Math.sin(a)*15.2,1,Math.cos(a)*15.2],.07,10,.03);}
 const thin=polish(new T.MeshPhysicalMaterial({color:'#d8e8ee',transparent:true,opacity:.34,roughness:.04,metalness:.1,envMapIntensity:1.5,side:T.DoubleSide,depthWrite:false})),frame=polish(new T.MeshStandardMaterial({color:'#aab4ba',roughness:.3,metalness:.7})),light=shining('#e4f1ff',4.5,.12);light.color.set('#a9b4ba');
 /* After dark the glass of the open top holds a soft light. */thin.onBeforeCompile=s=>{s.uniforms.uDay=DAY;s.fragmentShader='uniform float uDay;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.62,.8,1.)*(1.-uDay)*1.5;');};
 g.add(glass.mesh(sky(rooms({wide:MOD*3,high:ST,deep:7,office:true,awake:.5,tint:'#bcd3e0'}))),band.mesh(polish(new T.MeshStandardMaterial({color:'#9fb4c0',roughness:.12,metalness:.6})),false),hall.mesh(sky(rooms({wide:5,high:LOB,deep:9,office:true,awake:.96,tint:'#a9bcc4'})),false),clear.mesh(thin,false),white.mesh(plates({color:'#dde3e6',wide:1.5,high:2.9,rough:.35,metal:.25,joint:.008})),steel.mesh(frame),dark.mesh(polish(new T.MeshStandardMaterial({color:'#2f3b43',roughness:.16,metalness:.6,side:T.DoubleSide})),false),deck.mesh(new T.MeshStandardMaterial({color:'#7d868b',roughness:.6,metalness:.4})),glow.mesh(light,false),stone.mesh(plates({color:'#8f8f8d',wide:.9,high:.5,rough:.7,metal:0,joint:.008})),pave.mesh(laid('paving',2.2,'#d3d3cf',.84),false));
 {const b=bush(),o=new T.InstancedMesh(b.leaves[1],foliage('bush'),green.length);green.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();g.add(o);}
 // Small red lamps warn aeroplanes at night.
 const red=new T.MeshStandardMaterial({color:'#5c1414',emissive:'#ff2a1c'}),warn=new T.InstancedMesh(new T.SphereGeometry(.14,10,8),red,3);[[C[0],121.6,C[1]],F[2].at(0,117.3,.1),F[4].at(0,118.2,.1)].forEach((p,i)=>warn.setMatrixAt(i,new T.Matrix4().makeTranslation(p[0],p[1],p[2])));warn.computeBoundingSphere();g.add(warn);
 return {group:g,tick:t=>{red.emissiveIntensity=.3+(1-DAY.value)*4*(.5+.5*Math.sin(t*1.5));}};}
