import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {shining} from '../stuff';
import {bush,foliage} from '../trees';
import {petalsOf} from '../blooms';
import {many,spot} from './turned';
import {Mason} from './country-kit';
import {dyed,tinted} from './homes-parts';
import {broadLeaves,ferns,jungleTrees,lantern} from './wilds-kit';
import {Rock,TAU,blend,firerock,floor,hotwater,ink,mix,noise,ss,stones,wood,type Tint} from './fire-kit';
import {dye,land,plain} from './last-kit';
import {frogskin,treefrog,troop,type Kind,type Pose} from './jungle-treefrog';

/**
 * The frog pond: dark still water under great trees, giant lily pads with upturned rims, water lilies, reeds, drops on the leaves.
 * Eight tree frogs sit about: they breathe, and now and then one hops softly to the next pad and later back. A small jetty with a
 * lantern leads to the water. The front looks to +z; metres.
 */
const POOL=.24,CZ=-2.2,RX=10.2,RZ=8.2;
/** The pond: below 1 there is water. */
const wet=(x:number,z:number)=>{const a=Math.atan2((z-CZ)/RZ,x/RX);return Math.hypot(x/RX,(z-CZ)/RZ)*(1+.07*Math.sin(a*2+.6)+.05*Math.sin(a*3+2)+.03*Math.sin(a*7));};
/** The pads: middle, radius, how the slit is turned. */
const PADS:[x:number,z:number,r:number,t:number][]=[[-2.6,2.2,1.25,.4],[.2,.9,1.05,2],[2.9,2.5,1.2,3.4],[5.6,.6,1.35,1],[3.2,-.9,1.0,5],[-5.6,.4,1.4,4.2],[-3,-1.4,1.1,.2],[-.4,-2.6,1.4,3],[5.9,-3.4,1.25,2.6],[2.6,-4.4,1.3,.8],[-4.6,-4.6,1.35,5.5],[-1.4,-6.2,1.15,1.6],[7.7,-1.4,.85,4],[-7.6,-2.2,1.05,2.2],[.9,-8.1,1,2.9],[5.2,-6.9,1.05,.3]];
/** The frogs, life size for the big kinds (12 to 17 cm): green ones with red eyes, dark green ones, brown ones with golden eyes. */
const GREEN:Kind={back:'#5a9a1c',marks:.12,flank:1,red:1,feet:1},LEAF:Kind={back:'#47861f',marks:.25,flank:1,red:1,feet:1},DARK:Kind={back:'#2f5a24',marks:.7,flank:.75,red:.75,feet:.75},BROWN:Kind={back:'#8a6438',marks:.95,flank:0,red:0,feet:.15},OLIVE:Kind={back:'#6d6a2e',marks:.85,flank:.15,red:.1,feet:.3};
/** Two of them hop between pads: from pad, to pad. */
const HOPS:[a:number,b:number,kind:Kind,size:number][]=[[0,1,GREEN,.165],[2,3,LEAF,.155]];
/** A giant lily pad of radius 1: a flat leaf with ribs, a slit, and a rim that stands up. Colours on its points. */
function pad(){const m=new Mason(),C:number[]=[],c=new T.Color(),n=38,rows:[number,number][]=[[.03,0],[.25,.0],[.5,.0],[.72,.0],[.88,.003],[.95,.012],[.985,.045],[1,.1]],a=(j:number)=>.07+j/n*(TAU-.14);
 const at=(i:number,j:number,o=0):V3=>{const [r,y]=rows[i],t=a(j),rib=.006*Math.pow(Math.abs(Math.cos(t*11)),6)*(r<.93?1:0),R=r*(1+.012*Math.sin(t*5)),k=y+rib+.008*Math.sin(t*3+r*5)*r-o*(r>.9?.2:1);return [Math.sin(t)*(R+(r>.9?o:0)),k,Math.cos(t)*(R+(r>.9?o:0))];},ink=(k:string,f:number)=>{c.set(k).multiplyScalar(f);C.push(c.r,c.g,c.b);};
 m.sheet(7,n,(i,j)=>at(i,j),(i,j)=>[i,j]);for(let i=0;i<=7;i++)for(let j=0;j<=n;j++){const rib=Math.pow(Math.abs(Math.cos(a(j)*11)),6);ink(i>5?'#7f8f3e':noise(i*1.3,j*.25,5)>.68?'#6f8436':'#48732c',(.62+.3*rows[i][0]+.26*rib*(1-rows[i][0]*.5))*(.82+.36*noise(i*1.7,j*.4,2)));}
 m.sheet(3,n,(i,j)=>at(i+4,j,.018),(i,j)=>[i,j],true);for(let i=0;i<=3;i++)for(let j=0;j<=n;j++)ink('#8a4538',.55+.35*noise(j*.6,i,1));
 const g=m.mesh(new T.MeshBasicMaterial()).geometry;g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g;}
/** A water lily 40 cm across, open: rings of pointed petals round golden threads. White takes the colour of the copy. */
function lily(){const petal=(len:number,w:number,up:number,off:number,k:number)=>{const m=new Mason();for(let i=0;i<k;i++){const a=(i+off)/k*TAU,s=Math.sin(a),c=Math.cos(a);m.sheet(5,2,(u,v)=>{const t=u/5,q=w*Math.sin(Math.PI*Math.min(1,.12+t*.88))**.8*(v-1),r=.02+len*t*Math.cos(up*(1-t*.3)),y=.02+len*Math.sin(up)*t+.35*len*t*t*Math.sin(up)+Math.abs(v-1)*.012;return [s*r+c*q,y,c*r-s*q];},(u,v)=>[u,v]);}return m.mesh(new T.MeshBasicMaterial()).geometry;},m=new Mason();for(let i=0;i<34;i++){const a=i*2.4,r=.045*Math.sqrt(i/34);m.rod([Math.sin(a)*r*.6,.02,Math.cos(a)*r*.6],[Math.sin(a)*r*1.3,.085-.02*i/34,Math.cos(a)*r*1.3],.0035,4,.006);}
 return tinted([[petal(.2,.042,.18,0,9),'#ffffff'],[petal(.175,.038,.5,.5,9),'#ffffff'],[petal(.14,.032,.85,.2,8),'#ffffff'],[m.mesh(new T.MeshBasicMaterial()).geometry,'#eeb21e']]);}
/** Great leaves on stalks beside the path, where frogs rest: foot of the stalk, way it hangs, height, length, half width. */
type Leaf=[x:number,z:number,way:number,high:number,long:number,wide:number];
const LEAVES:Leaf[]=[[-1.95,8.35,.75,.92,.72,.29],[-2.0,8.2,1.75,.66,.6,.25],[-2.15,8.3,-.9,.8,.62,.26],[-1.9,8.1,2.9,.98,.6,.25],[1.95,8.75,-.7,.88,.7,.29],[2.05,8.6,-1.8,.62,.6,.25],[2.2,8.7,.9,.78,.62,.26],[2.0,8.5,-2.8,.96,.58,.24]];
/** A point on such a leaf: t runs from the stalk to the tip, w across from -1 to 1. */
const blade=([x,z,a,h,L,W]:Leaf,t:number,w:number):V3=>{const half=W*Math.sin(Math.PI*Math.min(1,.17+.83*t))**.72*(1+.02*Math.sin(t*23+w*2)),s=Math.sin(a),c=Math.cos(a),d=.12+t*L*(1-.12*t),lobe=t<.12?-(.12-t)*Math.abs(w)*1.4*L:0,y=h+.09*t-.36*L*t*t+w*w*half*.13*(1-t*.6)-Math.max(0,Math.abs(w)-.75)*half*.4+.004*Math.sin(t*17+Math.abs(w)*3)*Math.abs(w);return [x+s*(d+lobe)+c*w*half,y,z+c*(d+lobe)-s*w*half];};
/** A clump of reeds with brown heads, 1.7 m high. */
function reeds(){const parts:[T.BufferGeometry,string][]=[],leaf=new Mason(),stem=new Mason(),head=new Mason();for(let i=0;i<13;i++){const a=i*2.4,r=.05+.22*Math.sqrt(i/13),x=Math.sin(a)*r,z=Math.cos(a)*r,h=1+.6*noise(i*1.7,3,3),l=.12+.4*noise(i*2.3,1,5),s=Math.sin(a),c=Math.cos(a);leaf.sheet(6,1,(u,v)=>{const t=u/6,w=.02*(1-t**2.2)+.001,k=v*2-1;return [x+s*l*t*t+c*w*k,h*t*(1-.12*l*t*t),z+c*l*t*t-s*w*k];},(u,v)=>[u,v]);if(i%4===0){const H=h+.35;stem.rod([x,0,z],[x+s*.05,H,z+c*.05],.008,5,.005);head.rod([x+s*.045,H-.3,z+c*.045],[x+s*.05,H-.08,z+c*.05],.026,8,.024);head.rod([x+s*.05,H-.08,z+c*.05],[x+s*.05,H-.05,z+c*.05],.024,8,.004);}}
 const G=(m:Mason)=>m.mesh(new T.MeshBasicMaterial()).geometry;parts.push([G(leaf),'#5c7a2e'],[G(stem),'#7a8a42'],[G(head),'#5a3a20']);return tinted(parts);}
export function frogs():Moving{const g=new T.Group(),earth=new Rock(),rock=new Rock(),plank=new Mason(),log=new Mason(),iron=new Mason(),glow=new Mason();
 // ---- The banks, the bed of the pond, boulders at the water.
 land(earth,16,(x,z)=>{const d=wet(x,z),y=.08+.16*noise(x*.4,2,z*.4)*ss(3,6,Math.abs(x)+Math.max(0,-z)*.8);return mix(y,mix(-.12,.36,ss(.88,1.06,d)),ss(1.3,1.08,d));},p=>{const [x,,z]=p,b=noise(x*1.8,4,z*1.8),a=noise(x*.45,4,z*.45),d=wet(x,z),way=ss(2.6,1.4,Math.abs(x-.3*Math.sin(z)))*ss(5.6,6.6,z);let c=blend(blend(ink('#2f4119'),ink('#5d7036'),b),ink('#5b4a33'),.45*ss(.5,.75,a));c=blend(c,blend(ink('#5f4a34'),ink('#8a7056'),b),way*(.6+.4*a));return blend(c,ink('#3b3022',.7+.6*b),ss(1.16,1.0,d));},80);
 const S=stones(5,4,31),mossy=(p:V3,up:V3):Tint=>{const b=noise(p[0]*1.6,p[1]*1.6,p[2]*1.6);let c=blend(ink('#45423a'),ink('#7c7567'),b);c=blend(c,blend(ink('#35461d'),ink('#627337'),b),ss(.3,.75,up[1]+b*.4-.15));return blend(c,ink('#24261d'),.7*ss(POOL+.16,POOL,p[1]));},set=(x:number,z:number,k:number,i:number,y=0)=>rock.put(S[i%5],spot(x,y+k*.2,z,[k,k*.78,k*1.1],i*2.1,.12*Math.sin(i),.1*Math.cos(i)),mossy);
 let n=0;for(let i=0;i<26;i++){const a=i/26*TAU+.06*Math.sin(i*5),k=1.02+.05*noise(i,4,4);let R=1;while(wet(Math.cos(a)*RX*R,CZ+Math.sin(a)*RZ*R)<k)R+=.01;const x=Math.cos(a)*RX*R,z=CZ+Math.sin(a)*RZ*R;if(z>4&&Math.abs(x)<2.2)continue;set(x,z,.2+.5*noise(i*2.7,1,1)**1.6,n++,.12);}
 for(const [x,z,k] of [[-9.6,3.9,1.1],[-8.4,4.7,.6],[9.8,3.6,1.0],[9.2,-8.6,1.5],[-9.4,-8.4,1.7],[-7.7,-9.6,1.1],[7.3,-10.2,1.2],[1.2,3.5,.42],[-6.6,-1.9,.5],[6.6,2.7,.45]] as const)set(x,z,k,n++,.05);
 g.add(earth.mesh(firerock({soft:true}).mat,false),rock.mesh(firerock().mat));
 // ---- The water, dark and still.
 const w=new Mason();w.sheet(10,64,(i,j)=>{const a=-j/64*TAU,k=i/10*1.13;return [Math.cos(a)*RX*k,POOL,CZ+Math.sin(a)*RZ*k];},(i,j)=>{const a=-j/64*TAU,k=i/10*1.13;return [Math.cos(a)*RX*k,Math.sin(a)*RZ*k];});const calm=hotwater(w,(x,_y,z)=>blend(ink('#12251d'),ink('#3f4f30'),ss(.55,1,wet(x,z))),{wave:.1,clear:.06});calm.mesh.castShadow=false;g.add(calm.mesh);
 // ---- Pads, lilies, small leaves, drops that lie on the pads.
 const leaf=pad(),bob:T.Matrix4[]=PADS.map(([x,z,r,t])=>spot(x,POOL+.012,z,[r,Math.min(1.1,r),r],t));for(let i=0;i<26;i++){const a=i*2.4,q=.35+.62*Math.sqrt(i/26),x=Math.cos(a)*RX*q,z=CZ+Math.sin(a)*RZ*q,r=.16+.2*noise(i*1.3,2,9);if(wet(x,z)>.95||PADS.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+r+.08)||(z>3.2&&Math.abs(x)<1.6))continue;bob.push(spot(x,POOL+.008,z,[r,r*.25,r],i));}
 many(g,leaf,dyed(plain(.55)),bob);
 const L:T.Matrix4[]=[],hue:T.Color[]=[];([[-4.3,2.9,1.2],[1.7,1.75,1],[4.4,1.75,1.2],[-1.6,-.4,1.1],[1.3,-3.2,1.3],[-6.4,-3.4,1.2],[4.2,-5.7,1.2],[6.9,-4.9,1],[7.2,.9,1.1],[-1.05,3.05,1],[4.4,-2.2,1]] as const).forEach(([x,z,k],i)=>{L.push(spot(x,POOL,z,k*1.25,i*1.3,.08*Math.sin(i),.08*Math.cos(i)));hue.push(new T.Color(['#f7f3ee','#eeb3c6','#f7f3ee','#d977a0'][i%4]));});
 const two=dyed(plain(.5));two.side=T.DoubleSide;const fl=many(g,lily(),two,L);L.forEach((_,i)=>fl.setColorAt(i,hue[i]));
 const drops:T.Matrix4[]=[];PADS.forEach(([x,z,r],i)=>{for(let k=0;k<5;k++){const a=k*2.4+i,q=r*(.2+.62*noise(k*1.7,i,3)),s=.008+.018*noise(k*3.1,i,8)**2;drops.push(spot(x+Math.sin(a)*q,POOL+.026,z+Math.cos(a)*q,[s,s*.62,s]));}});
 // ---- Reeds at the back and the sides, trees, ferns, broad leaves.
 const R:T.Matrix4[]=[];for(let i=0;i<28;i++){const a=(i<22?-Math.PI*(.04+.92*i/22):Math.PI*(i%2?.06+.05*(i-22)/2:.94-.05*(i-22)/2))+.05*Math.sin(i*7);let q=.9;while(wet(Math.cos(a)*RX*q,CZ+Math.sin(a)*RZ*q)<.96)q+=.01;R.push(spot(Math.cos(a)*RX*q,POOL-.05,CZ+Math.sin(a)*RZ*q,.75+.5*noise(i*1.9,2,2),i*2));}const rd=dyed(plain(.75));rd.side=T.DoubleSide;many(g,reeds(),rd,R);
 jungleTrees(g,[[-12.6,-6.4,.95],[12.4,-7.6,1],[-1.5,-14.2,1.05]]);ferns(g,[[-10.9,1.7,1.4],[11.2,1.4,1.5],[-8.6,6.2,1.1],[8.8,6,1.2],[-4.8,6.6,.8],[5,6.9,.8],[12.4,4.6,1.4],[-12.6,5.2,1.5]],.1);
 many(g,broadLeaves(),petalsOf(),[[-11.6,-.9,1.1],[11.9,-2.2,1.2],[-10,-10,1.3],[9.9,-11.2,1.2],[-7.4,7.8,.7],[7.8,7.9,.7]].map(([x,z,k])=>spot(x,.05,z,k,x+z)),false);many(g,bush().leaves[1],foliage('bush'),[[-12.9,2.6,1.2],[13.2,1.4,1.2],[3.4,-12.8,1.4],[-4.6,-12.9,1.3],[-10.6,8.3,.8],[10.9,8,.85]].map(([x,z,k],i)=>spot(x,-.05,z,k,i*1.9)));
 // ---- The great leaves by the path, with their veins and drops of rain.
 const green=new Mason(),light=new Mason(),stalk=new Mason();LEAVES.forEach((l,i)=>{for(const o of [0,1])green.sheet(20,o?6:14,(u,v)=>{const p=blade(l,u/20,v/(o?3:7)-1);return [p[0],p[1]-o*.003,p[2]];},(u,v)=>[u/20,o?9:v/7-1],!!o);const at=(t:number,w:number):V3=>{const p=blade(l,t,w);return [p[0],p[1]-(w?.0004:.0),p[2]];};for(let u=0;u<10;u++)light.rod(at(u/10,0),at(Math.min(.995,(u+1)/10),0),.0038*(1.15-u/10),5);for(let k=0;k<7;k++)for(const e of [-1,1]){let q=at(.04+k*.115,0);for(let m=1;m<=7;m++){const w=m/7*.95,p=at(Math.min(.985,.04+k*.115+.09*w+.16*w*w),e*w);light.rod(q,p,.0016*(1.15-w*.85),3);q=p;}}
  const top=blade(l,0,0),foot:V3=[l[0],.05,l[1]],m:V3=[mix(foot[0],top[0],.35),top[1]*.6,mix(foot[2],top[2],.35)];stalk.rod(foot,m,.017,8,.014);stalk.rod(m,top,.014,8,.009);for(let k=0;k<6;k++){const t=.2+.68*noise(i*3.1+k*1.7,1,1),w=(noise(k*2.3,i,2)-.5)*1.2,p=blade(l,t,w),q=.003+.004*noise(k,i,5)**2;drops.push(spot(p[0],p[1]+q*.3,p[2],[q,q*.7,q]));}});
 many(g,new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:'#2c4a30',roughness:.03,metalness:0,envMapIntensity:1.6,transparent:true,opacity:.3,depthWrite:false}),drops,false);
 // ---- A little jetty in front, low, with rope rails and a lantern.
 floor(plank,log,-1.15,1.15,3.55,7.1,.52,()=>-.1,{pile:2.3});plank.box(0,.35,7.3,2.0,.06,.34);for(const e of [-1,1]){log.box(e*.85,.2,7.3,.08,.24,.3);const ps:V3[]=[[e*1.08,.5,7.0],[e*1.08,.5,5.35],[e*1.08,.5,3.65]];ps.forEach((p,i)=>{log.rod(p,[p[0],1.5,p[2]],.055,10,.045,true);if(i)for(const h of [.95,.5]){const q=ps[i-1],m:V3=[p[0],.5+h-.09,(p[2]+q[2])/2];iron.rod([q[0],.5+h,q[2]],m,.016,6);iron.rod(m,[p[0],.5+h,p[2]],.016,6);}});}for(const h of [.95,.5])iron.rod([-1.08,.5+h,3.65],[1.08,.5+h,3.65],.016,6);
 const lamp=new Mason();lantern(lamp,glow,[-2.9,.1,7.0],2.3);const soft=dye([[green,'#2f5c22'],[iron,'#a98a5a'],[lamp,'#26292b'],[light,'#668a45'],[stalk,'#55702f']],plain(.46,.02));
 /* The leaves are paler along their veins, darker between them, and yellow a little at the rim. */{const c=soft.geometry.attributes.color,u=soft.geometry.attributes.uv,p=soft.geometry.attributes.position;for(let i=0;i<green.size;i++){const t=u.getX(i),w=u.getY(i),q=noise(p.getX(i)*9,p.getY(i)*9,p.getZ(i)*9);if(w>5){c.setXYZ(i,c.getX(i)*1.5,c.getY(i)*1.25,c.getZ(i)*1.5);continue;}const a=Math.abs(w),vein=Math.pow(Math.abs(Math.cos((t-.04-.09*a-.16*a*a)/.115*Math.PI)),5),mid=Math.exp(-a*a*90),k=.62+.55*q+.3*vein+.5*mid,y=Math.max(0,a-.8)*2.2+(q>.72?.35:0);c.setXYZ(i,c.getX(i)*k*(1+1.5*y),c.getY(i)*k*(1+.35*y),c.getZ(i)*k);}}
 g.add(plank.mesh(wood()),log.mesh(wood(true)),soft,glow.mesh(shining('#ffc27a',1.9,.3),false));
 // ---- The frogs. Some rest on great leaves beside the path, on the jetty and on the near pads; two hop from pad to pad now and then.
 const fur=frogskin(),still:[Pose,Kind,T.Matrix4][]=[],on=(at:V3,face:V3,up:V3,k:number)=>{const y=new T.Vector3(...up).normalize(),z=new T.Vector3(...face).addScaledVector(y,-y.dot(new T.Vector3(...face))).normalize(),x=new T.Vector3().crossVectors(y,z);return new T.Matrix4().makeBasis(x,y,z).scale(new T.Vector3(k,k,k)).setPosition(at[0],at[1],at[2]);};
 for(const [l,t,w,turn,pose,kind,k] of [[0,.4,.0,.35,'sit',GREEN,.17],[1,.46,.1,-.5,'low',BROWN,.14],[4,.42,.0,-.35,'sit',DARK,.155],[5,.5,-.05,.5,'low',LEAF,.145]] as [number,number,number,number,Pose,Kind,number][]){const L=LEAVES[l],p=blade(L,t,w),a=blade(L,t+.06,w),b=blade(L,t,w+.12),u=new T.Vector3(a[0]-p[0],a[1]-p[1],a[2]-p[2]),v=new T.Vector3(b[0]-p[0],b[1]-p[1],b[2]-p[2]),n=u.clone().cross(v).normalize();if(n.y<0)n.negate();u.normalize().applyAxisAngle(n,turn);still.push([pose,kind,on([p[0]+n.x*.0025,p[1]+n.y*.0025,p[2]+n.z*.0025],[u.x,u.y,u.z],[n.x,n.y,n.z],k)]);}
 still.push(['sit',OLIVE,on([-.86,.525,4.15],[.5,0,.9],[0,1,0],.16)],['low',GREEN,on([PADS[1][0]+.5,POOL+.021,PADS[1][1]+.55],[-.35,0,1],[0,1,0],.15)]);
 const lots=(q:Pose)=>still.filter(f=>f[0]===q),mk=(q:Pose,extra:Kind[])=>{const l=lots(q),o=troop(treefrog(q,q==='leap'?.6:1),fur.mat,[...l.map(f=>f[1]),...extra]);l.forEach((f,i)=>o.setMatrixAt(i,f[2]));g.add(o);return {o,n:l.length};},sit=mk('sit',HOPS.map(h=>h[2])),low=mk('low',[]),leap=mk('leap',HOPS.map(h=>h[2]));low.o.instanceMatrix.needsUpdate=true;
 const M=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),Z=new T.Vector3(),turnTo=(a:number,b:number,k:number)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
 /* Each sits near that edge of its pad which is nearest to the other one. */const seat=(i:number,b:boolean):V3=>{const p=PADS[HOPS[i][b?1:0]],q=PADS[HOPS[i][b?0:1]],d=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])/d*p[2]*.66,POOL+.02,p[1]+(q[1]-p[1])/d*p[2]*.66];};
 const tick=(t:number)=>{calm.tick(t*.5);fur.time.value=t;HOPS.forEach((f,i)=>{const T0=31+i*8.3,u=((t+i*13.1)%(T0*2)+T0*2)%(T0*2),there=u>=T0,v=u%T0,from=seat(i,there),to=seat(i,!there),way=Math.atan2(to[0]-from[0],to[2]-from[2]),D=Math.hypot(to[0]-from[0],to[2]-from[2]),
   /* It turns towards the other pad in small steps, crouches, leaps for half a second, lands soft, and later turns to the front again. */step=(q:number)=>{const a=Math.min(1,Math.max(0,q))*4,b=Math.floor(a);return Math.min(1,(b+ss(.45,1,a-b))/4);},A=6,k=Math.max(0,Math.min(1,(v-A)/.52)),fly=k>0&&k<1,face=(b:boolean)=>.5*Math.sin(i*2.7+(b?2:0)),yaw=turnTo(turnTo(face(there),way,step((v-2.2)/2.6)),face(!there),step((v-10)/3)),down=ss(A-.7,A-.15,v)*(v<A?1:0)+(v>=A+.52?ss(A+1.3,A+.52,v):0),s=f[3];
   P.set(from[0]+(to[0]-from[0])*k,from[1]+Math.sin(Math.PI*k)*(.1+D*.17),from[2]+(to[2]-from[2])*k);E.set(fly?-.75*Math.cos(Math.PI*k):0,yaw,0);Q.setFromEuler(E);Z.set(s*(1+down*.03),s*(1-down*.13),s);M.compose(P,Q,Z);const hide=(o:T.InstancedMesh,j:number,off:boolean)=>{if(off){Z.set(s,s,s);o.setMatrixAt(j,new T.Matrix4().compose(new T.Vector3(P.x,-4,P.z),Q,Z));}else o.setMatrixAt(j,M);o.instanceMatrix.needsUpdate=true;};hide(sit.o,sit.n+i,fly);hide(leap.o,leap.n+i,!fly);});};
 tick(0);return {group:g,tick};}
