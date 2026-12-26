import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {DAY} from '../alive';
import {Mason} from '../mason';
import {shining} from '../stuff';
import {Rock,crag,firerock,floor,hotwater,rough,steam,steps,stones,wood,type Puff} from './fire-kit';
import {tufts} from './country-kit';
import {board,guard,postLamp,seat,timber} from './islands-kit';
import {spot} from './turned';
import {TAU,blend,earth,ink,mix,net,noise,picture,plants,ss,strewn,turf,type Tint,type V3} from './nusa-kit';

/**
 * Rainbow Falls: a horseshoe of dark lava rock, twelve metres high and hung with ferns, round a deep green pool. The river leaps from a
 * notch in its lip, clear of a cave behind it; spray rises where it lands, and by day a rainbow stands in the spray. Visitors look
 * on from a timber deck at the edge of the pool. Front looks to +z; metres.
 */
const CZ=-7.4,RW=9.2,SEA=.4,R=21.8,T0=2.12;
const notch=(t:number)=>ss(.27,.17,Math.abs(t)),high=(t:number)=>12.3*(1-.95*ss(.85,2.02,Math.abs(t)))+.9*(noise(t*3.1+7,2,3)-.5)*ss(2.1,1.5,Math.abs(t))-.95*notch(t);
const wall=(t:number,y:number):V3=>{const s=Math.sin(t),c=Math.cos(t),h=high(t),cave=2.3*Math.exp(-((t/.5)**2))*ss(5.4,3.2,y),lean=.9*(Math.max(0,y)/12)**1.5,x0=s*RW,z0=CZ-c*RW,r=RW+cave+lean+crag(x0*.8,y*.9,z0*.8)*(1-.8*notch(t)*ss(h-2,h-.2,y))*.95;return [s*r,y,CZ-c*r];};
const crown=(t:number,k:number):V3=>{const s=Math.sin(t),c=Math.cos(t),h=high(t),p=wall(t,h),r0=Math.hypot(p[0],p[2]-CZ),rim=CZ*c+Math.sqrt(R*R-CZ*CZ+CZ*CZ*c*c),r=mix(r0,Math.max(r0+.6,rim),k),x=s*r,z=CZ-c*r;return [x,(h+(1-notch(t))*(.55*ss(0,.12,k)+.9*rough(x*.4,2,z*.4,3)*ss(0,.3,k)))*(1-ss(.42,1,k))+.04,z];};
const pool=(x:number,z:number)=>Math.hypot(x/8.9,(z-CZ)/8.6)*(1+.05*Math.sin(Math.atan2(z-CZ,x)*3+1)+.07*(noise(x*.7,1,z*.7)-.5));
const way=(z:number)=>.7*Math.sin(z*.32-1.4);
const land=(x:number,z:number)=>{const d=pool(x,z),y=.09+.34*noise(x*.28,2,z*.28)*ss(1.6,4,Math.abs(x-way(z)))*ss(R,R-4,Math.hypot(x,z));return mix(-.9,mix(SEA+.16,y,ss(1.04,1.3,d)),ss(.8,1.04,d));};
/** Falling water, foam and the rainbow: one kind of stuff. The whole part of uv.x tells them apart. */
const veil=(time:{value:number})=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,premultipliedAlpha:true,uniforms:{uT:time,uDay:DAY},vertexShader:'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vU;varying vec3 vP;uniform float uT,uDay;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float x=fract(vU.x),y=vU.y,light=mix(.16,1.,uDay);
 if(vU.x<8.){float k=y-uT,layer=floor(vU.x)*7.3,X=vP.x+layer,big=n(vec2(X*1.7,k*2.3)),mid=n(vec2(X*5.5+big,k*3.6+layer)),fine=n(vec2(X*17.+mid*1.5,k*3.1)),hair=n(vec2(X*46.,k*4.5)),fan=smoothstep(.15,1.5,y),s=big*.3+mid*.34+fine*.24+hair*.12,e=smoothstep(0.,.08+.3*fan,x-(.05+.2*fan)*n(vec2(k*2.6,layer)))*smoothstep(1.,.92-.3*fan,x+(.05+.2*fan)*n(vec2(k*2.6,layer+5.)));
  float a=e*smoothstep(mix(.14,.36,fan),mix(.46,.7,fan),s)*mix(.95,.8,fan);vec3 c=mix(vec3(.5,.62,.64),vec3(.95,.975,.985),smoothstep(.28,.62,s+fan*.12));gl_FragColor=vec4(c*light*a,a);}
 else if(vU.x<12.){vec2 q=vP.xz-vec2(0.,${(CZ-RW+2.4).toFixed(2)});float r=length(q*vec2(.8,1.)),b=n(q*1.3+vec2(0.,-uT*.35)),f=n(q*4.+vec2(uT*.3,-uT*.9)+b*2.),g=n(q*11.-vec2(uT*.4,uT*1.3)),s=b*.4+f*.35+g*.25,a=smoothstep(4.6,.4,r+b*1.6)*smoothstep(.36+.05*r,.6+.05*r,s+.28*smoothstep(1.6,.2,r));gl_FragColor=vec4(vec3(.92,.96,.96)*light*a,a)*.88;}
 else{vec3 w=vec3(smoothstep(.42,.72,y)*smoothstep(1.,.84,y),smoothstep(.2,.5,y)*smoothstep(.8,.55,y),smoothstep(.0,.26,y)*smoothstep(.56,.32,y))+vec3(.3,0.,.35)*smoothstep(0.,.1,y)*smoothstep(.24,.12,y);float m=.72+.5*n(vP.xy*.7+vec2(uT*.05,-uT*.12)),a=smoothstep(0.,.26,x)*smoothstep(1.,.7,x)*smoothstep(.45,.95,uDay)*smoothstep(-.05,.35,y)*smoothstep(1.05,.7,y);gl_FragColor=vec4(w*a*m*.125,0.);}}`});
export function falls():Moving{const g=new T.Group(),rock=new Rock(),boards=timber(.16),frame=timber(.2),rail=timber(.09),metal=new Mason(),glow=new Mason(),face=new Mason(),fx=new Mason(),stone:Tint=ink('#4a443f');
 const mossy=(c:Tint,p:V3,up:number,k=.85):Tint=>blend(c,blend(ink('#33501f'),ink('#6b8a35'),noise(p[0]*1.7,p[1]*1.7,p[2]*1.7)),k*ss(.3,.75,up+.7*(noise(p[0]*.8,p[1]*.8,p[2]*.8)-.45)));
 // ---- The horseshoe: bare rock below, wet and dark behind the water; the forest floor over its lip and down its back.
 const NT=176,NW=52,NB=14;rock.sheet(NW+NB,NT,(i,j)=>{const t=T0-2*T0*j/NT;if(i<=NW)return wall(t,-.7+(high(t)+.7)*(1-(1-i/NW)**1.05));return crown(t,((i-NW)/NB)**1.25);},(i,j,p,up)=>{const t=T0-2*T0*j/NT,b=noise(p[0]*.9,p[1]*1.6,p[2]*.9),damp=Math.exp(-((t/.34)**2));let c=blend(ink('#2f2a28'),ink('#5d534b'),b);c=blend(c,ink('#6b4a35'),.4*ss(.55,.8,noise(p[0]*.4,p[1]*.9,p[2]*.4)));c=blend(c,ink('#1f2321'),.75*damp);c=mossy(c,p,up[1],.9);c=blend(c,ink('#3d5a28'),.5*ss(.6,.78,noise(p[0]*.6+4,p[1]*.22,p[2]*.6))*(1-damp)*ss(1,3,p[1]));return i>NW?blend(c,notch(t)>.5&&i<NW+9?ink('#2b2a26'):turf(p[0],p[2]),ss(NW,NW+3,i)):c;});
 net(rock,R,104,land,(x,y,z)=>{const d=pool(x,z),w=way(z);let c=blend(earth(x,z),turf(x,z),z>3?ss(1,1.9,Math.abs(x-w)+.9*(noise(x*1.3,3,z*1.3)-.5)):ss(1.12,1.35,d));if(d<1.12)c=blend(c,ink('#3b3a30'),ss(1.12,1,d));return d<1.02&&y<SEA-.1?ink('#2d3a30'):c;});
 // ---- Boulders in and round the pool.
 const S=stones(5,7,31),small=stones(5,4,31),lay=(x:number,z:number,k:number,i:number,y:number,flat=.8)=>rock.put((k>.9?S:small)[i%5],spot(x,y,z,[k*1.1,k*flat,k],i*2.13,.2*Math.sin(i),.16*Math.cos(i*3)),(p,up)=>mossy(blend(ink('#37322f'),ink('#6d635a'),noise(p[0]*1.1+i,p[1]*2,p[2]*1.1)),p,up[1],.7));let n=0;
 for(let i=0;i<34;i++){const a=i/34*TAU,x0=Math.cos(a),z0=Math.sin(a);if(z0<-.15)continue;const f=1.03+.09*noise(i,4,4),x=x0*8.9*f,z=CZ+z0*8.6*f;lay(x,z,Math.abs(x)<6&&z>-.4?.42+.2*noise(i,2,1):.6+.75*noise(i*1.7,3,3),n++,SEA-.06);}
 for(const [x,z,k,y] of [[-9.6,-2.2,1.9,.6],[9.9,-2.6,2,.7],[-11.6,-1.2,1.3,.4],[11.9,-1.4,1.2,.4],[-8.3,-6.5,1.2,.5],[8.4,-7.2,1.3,.5],[-3.4,-14.8,1.1,.5],[3.7,-14.9,1.3,.4],[1.9,-13.4,.7,.4],[-6.4,-12.2,.9,.4],[6.6,-11.7,.8,.4]] as const)lay(x,z,k,n++,y);
 for(const [x,z,k] of [[-6.6,7.4,.7],[7.4,9.2,.9],[-12.5,9,1],[13.8,5.6,1.1],[4.6,14.6,.6],[-5.2,15.6,.55]] as const)lay(x,z,k,n++,land(x,z)+.1);void stone;
 const water=new Mason();water.sheet(20,72,(i,j)=>{const a=-j/72*TAU,k=i/20*1.2;return [Math.cos(a)*8.9*k,SEA,CZ+Math.sin(a)*8.6*k];},(i,j)=>{const a=-j/72*TAU,k=i/20*1.2;return [Math.cos(a)*8.9*k,Math.sin(a)*8.6*k];});
 const lake=hotwater(water,(x,_y,z):Tint=>{const d=pool(x,z);return blend(blend(ink('#123f3a'),ink('#2f7a66'),ss(.25,.85,d)),ink('#6f8f63'),.5*ss(.85,1.02,d));},{wave:.16,clear:.12});lake.mesh.castShadow=false;const fire=firerock();g.add(rock.mesh(fire.mat),lake.mesh);
 // ---- The river on top, the leap in three layers, two thin side falls, foam, the bow of the rainbow.
 const lipT=high(0)+.12,lip=wall(0,high(0)),Z0=lip[2]+.25,G=(y0:number)=>Math.sqrt((y0-SEA)/4.9),leap=(w:number,y0:number,x0:number,z0:number,push:number,kind:number)=>{const D=G(y0);fx.sheet(26,12,(i,j)=>{const s=i/26*D,u=j/12*2-1;return [x0+u*w*(1+(.2+.16*kind)*s)+.05*Math.sin(j*2.1+s*5),y0-4.9*s*s-.05*u*u,z0+push*s+.1*Math.sin(j*1.3+kind)];},(i,j)=>[kind+j/12*.998,i/26*D]);};
 fx.sheet(8,8,(i,j)=>[(j/8*2-1)*1.75,lipT+.02+(1-i/8)*.12,Z0-3*(1-i/8)],(i,j)=>[1+j/8*.998,(i/8-1)*.5]);leap(1.72,lipT,0,Z0,1.15,0);leap(1.6,lipT-.03,0,Z0-.12,.85,1);leap(1.45,lipT+.03,0,Z0+.1,1.5,2);
 for(const [t,w,y] of [[-.46,.3,10.9],[.5,.22,10.7]] as const){const p=wall(t,Math.min(y,high(t)));leap(w,p[1],p[0]*.93,p[2]+.8,.5,t<0?3:4);}
 fx.sheet(12,40,(i,j)=>{const a=-j/40*TAU,r=i/12*5.4;return [Math.cos(a)*r*1.1,SEA+.03,CZ-RW+2.4+Math.sin(a)*r];},(i,j)=>[9+i/13,j/40]);
 {const N=80;fx.sheet(N,6,(i,j)=>{const a=Math.PI*(.02+.96*i/N),r=6.4+1.6*j/6;return [Math.cos(a)*r,.2+Math.sin(a)*r*.98,CZ-4.4];},(i,j)=>[13+i/N*.998,j/6]);}
 const time={value:0},fxm=fx.mesh(veil(time),false);fxm.receiveShadow=false;fxm.renderOrder=4;g.add(fxm);
 const puffs:Puff[]=[];for(let i=0;i<46;i++)puffs.push({from:[(noise(i,1,1)-.5)*4.4,SEA+.1,CZ-RW+1.9+noise(i,2,2)*2],drift:[(noise(i,3,3)-.5)*.9,.75+.75*noise(i,4,4),.35+.5*noise(i,5,5)],size:.7,grow:3.2,life:5+(i%5)*.7,thick:.24});for(let i=0;i<16;i++)puffs.push({from:[(noise(i,6,1)-.5)*3.4,SEA+.1,CZ-RW+2.2+noise(i,7,2)],drift:[(noise(i,8,3)-.5)*2.2,2.4+1.4*noise(i,9,4),.5],size:.35,grow:1.3,life:1.7,fall:2.6,thick:.4});const mist=steam(puffs);g.add(mist.mesh);
 // ---- The deck: out over the edge of the pool, with railings, benches and steps down to the path.
 const DY=1.05;floor(boards,frame,-5.4,5.4,-.5,3.9,DY,(x,z)=>land(x,z),{pile:2.4});guard(rail,[[-1.35,DY,3.84],[-5.34,DY,3.84],[-5.34,DY,-.44],[5.34,DY,-.44],[5.34,DY,3.84],[1.35,DY,3.84]],{high:1.05,gap:1.5,w:.09});steps(boards,frame,[0,.12,5.5],[0,DY,3.9],2.5,5,rail);for(const x of [-3.4,3.4])seat(boards,frame,x,2.7,Math.PI,DY,1.7);
 for(let i=0;i<3;i++){const z=8.2+i*4.6,x=way(z)+(i%2?-2.8:2.8);postLamp(metal,glow,x,z,land(x,z)-.03,2.7);}for(const x of [-5.34,5.34])postLamp(metal,glow,x,3.84,DY+1.05,1.1);board(rail,face,-3.7,6.4,.35,1.5,1,land(-3.7,6.4)-.05);
 const add=(m:Mason,k:T.Material,s=true)=>g.add(m.mesh(k,s));add(boards,wood());add(frame,wood(true));add(rail,wood());add(metal,new T.MeshStandardMaterial({color:'#2d2a27',roughness:.5,metalness:.6}));add(glow,shining('#ffd09a',1.5,.25),false);
 add(face,picture(300,200,x=>{x.fillStyle='#efe8d6';x.fillRect(0,0,300,200);const s=x.createLinearGradient(0,10,0,190);s.addColorStop(0,'#8fc4dc');s.addColorStop(1,'#d8ecec');x.fillStyle=s;x.fillRect(10,10,280,180);x.fillStyle='#3a3a38';x.beginPath();x.moveTo(10,60);x.quadraticCurveTo(80,40,130,56);x.lineTo(130,150);x.lineTo(172,150);x.lineTo(172,56);x.quadraticCurveTo(230,38,290,64);x.lineTo(290,190);x.lineTo(10,190);x.fill();x.fillStyle='#f6fbfc';x.fillRect(136,52,30,104);x.fillStyle='#2f7a66';x.fillRect(10,150,280,40);x.fillStyle='#4d7a35';x.fillRect(10,44,120,16);x.fillRect(172,42,118,16);['#d9423f','#ea8a34','#eccf45','#57a65a','#3c7fc4','#7857b0'].forEach((c,i)=>{x.strokeStyle=c;x.globalAlpha=.85;x.lineWidth=5;x.beginPath();x.arc(150,168,104-i*5,Math.PI*1.06,Math.PI*1.94);x.stroke();});}),false);
 // ---- The forest on the lip, ferns on every ledge, palms and broad leaves round the lawn.
 const palms:T.Matrix4[]=[],trees:T.Matrix4[]=[],shrubs:T.Matrix4[]=[],ferns:T.Matrix4[]=[],broad:T.Matrix4[]=[];
 for(let i=0;i<44;i++){const t=(i/43*2-1)*1.95,k=.05+.12*noise(i,3,3);if(Math.abs(t)<.27)continue;const p=crown(t,k);(i%2?shrubs:broad).push(spot(p[0],p[1]-.15,p[2],i%2?.8+.5*noise(i,1,1):.8+.4*noise(i,2,1),i*2.3));}for(let i=0;i<70;i++){const t=(noise(i*1.31,2,7)*2.4-1.2)*1.75,k=.2+.7*noise(i*2.3,1,1);if(Math.abs(t)<.3&&k<.4||Math.abs(t)>2.05)continue;const p=crown(t,k);if(i%6===0&&p[1]>3)trees.push(spot(p[0],p[1]-.3,p[2],.6+.3*noise(i,2,2),i));else if(i%6===3&&p[1]>4&&palms.length<1)palms.push(spot(p[0],p[1]-.3,p[2],.75,i,.05,.05));else shrubs.push(spot(p[0],p[1]-.2,p[2],1+.7*noise(i,5,5),i*2.1));}
 for(let i=0;i<120;i++){const t=(noise(i*1.31,2,7)-.5)*4.3,y=1+(high(t)-1.3)*noise(i*2.71,5,3);if(Math.abs(t)<.3||y<.8)continue;const p=wall(t,y),q=wall(t,y-.35),out=Math.hypot(q[0],q[2]-CZ)-Math.hypot(p[0],p[2]-CZ);if(out<-.02)ferns.push(spot(p[0]*.985,p[1]-.05,CZ+(p[2]-CZ)*.985,.5+.55*noise(i,9,9),i*1.7,.35*Math.cos(t),-.35*Math.sin(t)));}
 for(const [x,z,k] of [[-14.6,2.4,.95],[15.2,1.6,.9],[17.3,6.6,1],[-13.4,12.6,.85]] as const)palms.push(spot(x,land(x,z)-.12,z,k,x*1.3,.03,.03));
 for(const [x,z,i] of strewn(150,R-.8,(x,z)=>z>-1&&pool(x,z)>1.22&&Math.abs(x-way(z))>3&&!(Math.abs(x)<7&&z<5.6)&&!(z>13&&Math.abs(x)<6)&&!(Math.abs(x+3.7)<2&&z<9))){const q=noise(x*.35+4,1,z*.35);if(q<.42)continue;const y=land(x,z)-.06;(i%3===0?shrubs:i%3===1?ferns:broad).push(spot(x,y,z,i%3===1?1+.7*noise(i,4,1):.55+.55*noise(i,4,1),i*1.7));}
 {const l:[number,number,number,number][]=[];for(const [x,z,i] of strewn(620,R-.5,(x,z)=>z>-2&&pool(x,z)>1.2&&Math.abs(x-way(z))>1.7+.8*noise(x,z,1)&&!(Math.abs(x)<5.8&&z<5)))if(noise(x*.5,2,z*.5)>.36)l.push([x,z,.16+.2*noise(i,2,8),land(x,z)-.03]);g.add(tufts(l));}
 plants(g,{palms,trees,shrubs,ferns,broad});
 return {group:g,tick:t=>{time.value=t;mist.time.value=t;lake.tick(t);}};}
