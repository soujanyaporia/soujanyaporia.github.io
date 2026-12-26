import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {many,boulder,meadow,put,tufts} from './country-kit';
import {lantern} from './wilds-kit';
import {Mason} from '../mason';
import {barkOf} from '../trees';
import {shining} from '../stuff';
import {Beast,bell,blink,chain,curve,crag,cycad,frond,fold,grown,mix,noise,sat,soft,tone,type Look,type P3} from './dino-kit';

/**
 * T. rex Ridge. An adult Tyrannosaurus, 12 m long and 3.6 m high at the hip, after the skeletons in the museums: a level back over
 * deep ribs, a heavy tail that balances the great head, thighs like barrels, bird's feet with three toes, short strong arms with two
 * fingers, eyes that look forwards under horned brows, and lips that cover the teeth. It stands on its ridge and looks about, calm.
 */
type Foot={x:number;y:number;z:number};
export function* rex(feet:[Foot,Foot]){const b=new Beast();
 // ---- Bones.
 const root=b.bone('root',-1,[0,0,0]),ribs=b.bone('ribs',root,[0,3.0,1.0]),NZ=[2.75,3.3,3.8],neck:number[]=[];neck.push(b.bone('neck',root,[0,3.2,2.75]));neck.push(b.bone('neck',neck[0],[0,3.5,3.3]));neck.push(b.bone('head',neck[1],[0,3.82,3.82]));const head=neck[2];
 const TZ=[1.1,1.9,2.8,3.7,4.7,5.7],tail:number[]=[];TZ.forEach((z,i)=>tail.push(b.bone('tail',i?tail[i-1]:root,[0,2.9,-z])));
 // ---- The trunk from the tip of the tail to the back of the skull.
 const spine=b.hose([[0,2.92,-6.85],[0,2.8,-5.6],[0,2.77,-4.1],[0,2.86,-2.6],[0,2.97,-1.3],[0,3.02,-.35],[0,2.97,.6],[0,2.92,1.45],[0,2.98,2.2],[0,3.2,2.78],[0,3.56,3.2],[0,3.88,3.58],[0,4.05,4.05]],
  [[.022,.022,.022],[.125,.15,.16],[.255,.3,.32],[.38,.46,.53],[.49,.62,.74],[.53,.68,.86],[.62,.72,1.0],[.76,.77,1.08],[.75,.73,1.02],[.6,.62,.86],[.5,.54,.7],[.45,.49,.62],[.4,.4,.5]],.2,34);
 b.egg([0,3.36,-.05],[.36,.38,.85],.25);/* the hip bones under the back */
 for(const s of [1,-1]){b.egg([s*.3,2.8,-1.2],[.31,.5,1.15],.22,[.05,0,0]);/* the great muscle from tail to thigh */
  b.egg([s*.55,2.98,2.3],[.18,.55,.44],.2,[.45,0,0]);b.egg([s*.52,2.58,2.78],[.19,.3,.26],.14);/* shoulder blade and shoulder */
  b.bar([s*.27,3.45,2.55],[s*.2,4.2,3.95],.27,.24,.3);/* neck muscles behind the skull */}
 // ---- The head: 1.5 m of skull, deep and wide behind, narrower at the snout. Drawn in its own measures, then stretched to size.
 const HY=4.2,HZ=4.08,sx=1.24,sy=1.52,sz=1.13,E=(x:number,y:number,h:number):P3=>[x*sx,HY+y*sy,HZ+h*sz],R=(a:number,b0:number,c:number):P3=>[a*sx,b0*sy,c*sz];
 const mouth=curve([.2,-.14],[.4,-.165],[.7,-.192],[1.0,-.186],[1.2,-.168],[1.42,-.16]);
 b.egg(E(0,.03,.2),R(.35,.3,.38),.12);b.hose([E(0,.06,.15),E(0,.07,.6),E(0,.05,1.0),E(0,.02,1.25)],[R(.33,.27,.24),R(.245,.225,.24),R(.187,.2,.235),R(.145,.17,.2)],.08,7);
 b.bar(E(0,.235,.5),E(0,.165,1.14),.09,.075,.12);
 b.hose([E(0,-.22,.08),E(0,-.27,.45),E(0,-.255,.9),E(0,-.235,1.25)],[R(.315,.2,.15),R(.235,.16,.115),R(.17,.13,.09),R(.115,.11,.08)],.03,7);/* lower jaw */
 b.hose([E(0,-.15,.1),E(0,-.16,.6),E(0,-.165,1.0),E(0,-.16,1.29)],[R(.3,.1,.1),R(.2,.09,.09),R(.15,.08,.08),R(.095,.075,.07)],.03,6);b.egg(E(0,-.3,-.08),R(.25,.2,.42),.2);/* throat */
 for(const s of [1,-1]){
  b.egg(E(s*.27,-.06,.14),R(.17,.27,.25),.12);b.bar(E(s*.315,-.1,.32),E(s*.22,-.1,.8),.095,.075,.12);/* jaw muscles, cheek bone */
  b.egg(E(s*.285,.045,.77),R(.06,.075,.14),.12,[0,-s*.14,0],true);/* hollow in front of the eye */
  b.egg(E(s*.435,.08,.13),R(.06,.12,.08),.12,[0,0,0],true);/* hollow behind it */
  b.egg(E(s*.305,.15,.45),[.1,.09,.105],.04,[0,0,0],true);/* socket */
  for(const [q,o,w] of [[.032,.004,.046],[-.045,-.012,.044]])for(const [h0,h1] of [[.28,.62],[.62,.96],[.96,1.2],[1.2,1.31]]){const X=curve([.28,.292],[.62,.222],[.96,.166],[1.2,.112],[1.31,.05]);b.bar(E(s*(X(h0)+o),mouth(h0)+q,h0-(q<0?.02:0)),E(s*(X(h1)+o),mouth(h1)+q,h1-(q<0?.02:0)),w,w,q<0?.05:.1);}/* lips */
  b.egg(E(s*.225,.245,.52),R(.055,.05,.12),.09,[.16,s*.12,0]);b.egg(E(s*.3,.225,.3),R(.06,.055,.11),.1,[-.25,0,0]);/* horn before the eye, boss behind */
  b.bar(E(s*.268,.222,.55),E(s*.322,.2,.35),.036,.038,.045);b.bar(E(s*.285,.09,.53),E(s*.325,.1,.35),.026,.03,.05);/* brow, lower rim */
  b.egg(E(s*.135,.08,1.27),[.04,.032,.055],.035,[.3,s*.5,0],true);b.egg(E(s*.4,-.02,.0),[.03,.055,.025],.08,[0,0,0],true);/* nostril, ear */
 }
 // ---- Arms: short, but as thick as a man's thigh.
 for(const s of [1,-1]){const e:P3=[s*.66,2.17,2.6],w:P3=[s*.54,1.98,2.88];b.bar([s*.55,2.55,2.8],e,.14,.095,.12);b.bar(e,w,.08,.055,.05);for(const [dx,dz,k] of [[.035,.03,1],[-.045,.02,.85]]){const f:P3=[w[0]+s*dx,w[1]-.1*k,w[2]+dz+.06],q:P3=[f[0],f[1]-.09*k,f[2]-.0];b.bar(w,f,.045,.036,.03);b.bar(f,q,.036,.028,.02);
   b.spike([[q[0],q[1]+.02,q[2]],[q[0],q[1]-.055*k,q[2]-.0],[q[0],q[1]-.115*k,q[2]-.05]],t=>.024*(1-t)**.7+.0015,claw,ribs);}}
 // ---- Legs: thigh, shank, the long foot, three toes and the small one behind.
 feet.forEach((f,i)=>{const s=i?-1:1,dz=f.z,up=f.y,hip:P3=[s*.4,3.12,-.08],knee:P3=[s*.6,1.8+up*.6,.55+dz*.55],ank:P3=[f.x,.8+up,-.3+dz*.95],base:P3=[f.x,.17+up,.06+dz];
  b.hose([hip,[s*.5,2.62,.1+dz*.12],[s*.57,2.15,.34+dz*.36],knee],[[.26,.55,.62],[.36,.68,.7],[.33,.55,.54],[.235,.29,.32]],.16,7);
  b.egg([knee[0],knee[1]+.02,knee[2]+.05],[.13,.17,.13],.08);
  b.hose([knee,[mix(knee[0],ank[0],.3),mix(knee[1],ank[1],.3),mix(knee[2],ank[2],.3)],[mix(knee[0],ank[0],.68),mix(knee[1],ank[1],.68),mix(knee[2],ank[2],.68)],ank],[[.23,.24,.3],[.25,.25,.41],[.175,.175,.24],[.15,.165,.165]],.08,7);
  b.bar([mix(ank[0],knee[0],.5),mix(ank[1],knee[1],.5),mix(ank[2],knee[2],.5)-.13],[ank[0],ank[1]+.02,ank[2]-.09],.075,.075,.09);/* the tendon to the heel */
  b.egg([ank[0],ank[1],ank[2]],[.14,.14,.16],.06);b.hose([ank,[f.x,mix(ank[1],base[1],.5),mix(ank[2],base[2],.5)+.0],base],[[.15,.16,.155],[.155,.145,.16],[.195,.155,.17]],.06,4);
  b.egg([f.x,.12+up,f.z+.04],[.17,.115,.2],.06);
  for(const [a,L,w] of [[-.5,.54,.112],[.02,.72,.125],[.52,.53,.106]] as const){const c=Math.sin(a*s),d=Math.cos(a),P=(k:number,y:number):P3=>[f.x+c*(k+.06),up+y,f.z+.06+d*k];
   b.hose([P(0,.13),P(L*.4,.125),P(L*.75,.09),P(L,.075)],[[w,.08,.11],[w*.92,.075,.115],[w*.85,.06,.085],[w*.6,.05,.065]],.04,4,[d,0,-c]);
   b.egg(P(L*.28,.06),[w*.95,.06,.11],.03,[0,a*s,0]);b.egg(P(L*.66,.055),[w*.9,.055,.1],.03,[0,a*s,0]);/* pads */
   b.spike([P(L-.05,.09),P(L+.07,.085),P(L+.17,.02)],(t,q)=>(.047*(1-t)**.65+.002)*(1-.22*Math.max(0,-Math.sin(q))),claw,root,{side:[d,0,-c],flat:.8});}
  {const q:P3=[f.x-s*.11,.34+up,f.z-.1];b.bar([f.x-s*.07,.42+up,f.z-.1],q,.05,.042,.04);b.bar(q,[q[0]-s*.03,q[1]-.12,q[2]-.03],.042,.03,.02);b.spike([[q[0]-s*.03,q[1]-.1,q[2]-.03],[q[0]-s*.04,q[1]-.18,q[2]-.01],[q[0]-s*.04,q[1]-.23,q[2]+.03]],t=>.026*(1-t)**.7+.0015,claw,root);}
 });
 // ---- Colours: dark umber above with broken bands, warm clay on the flanks, pale below, a rusty brow.
 const TOP=tone('#352f26'),SIDE=tone('#75603f'),LOW=tone('#bda57c'),BAND=tone('#231f1a'),RUST=tone('#8a4a2a'),LIP=tone('#2c2320'),FOOT=tone('#4a4034');
 const put3=(o:P3,c:P3,k:number)=>{o[0]+=(c[0]-o[0])*k;o[1]+=(c[1]-o[1])*k;o[2]+=(c[2]-o[2])*k;};
 const paint=(x:number,y:number,z:number,nx:number,ny:number,nz:number,shade:number):Look=>{void nx;const h=(z-HZ)/sz,H=(y-HY)/sy,on=Beast.on(spine,x,Math.max(y,1.9),Math.min(4.05,z)),leg=soft(2.45,1.7,y)*soft(3.2,2.6,z),n1=noise(x*1.7+9,y*1.7,z*1.7),n2=noise(x*6,y*6+4,z*6),n3=noise(x*23,y*23,z*23),face=soft(-.05,.2,h);
  const hi=sat(on.up*.5+.5)*(1-leg)+leg*.5,c:P3=[...SIDE];put3(c,TOP,soft(.48,.82,hi+(n1-.5)*.35));put3(c,LOW,soft(.42,.12,hi+(n1-.5)*.25)*(.55+.45*soft(.3,-.6,ny)));
  /* Broken bands run down from the back. */const w=z*1.75+.9*noise(z*.9,y*1.3,3)+Math.abs(x)*.3,band=soft(.5,.72,.5+.5*Math.sin(w*Math.PI*1.35)+(n2-.5)*.5)*soft(.3,.62,hi+(n1-.5)*.2)*(1-face);put3(c,BAND,band*.72);
  if(leg>0){put3(c,LOW,leg*.35*soft(.1,-.8,nz)*soft(.6,1.6,y));put3(c,FOOT,leg*soft(1.5,.5,y)*.8);put3(c,BAND,leg*.35*soft(.55,.75,n1*.7+n2*.3));}
  if(face>0){put3(c,SIDE,face*.5*soft(.25,0,H));put3(c,LOW,face*soft(-.16,-.36,H+(n2-.5)*.1)*.6);put3(c,RUST,face*(.26*bell(H-.24,.07)*bell(h-.45,.24)+.22*bell(H-.22,.08)*soft(.6,.9,h)*soft(1.25,1.0,h)));
   const d=Math.sqrt((h-.44)**2+(H-.15)**2);put3(c,BAND,face*.75*soft(.19,.085,d));const m=Math.abs(H-mouth(h));put3(c,LIP,face*soft(.03,.008,m)*soft(.14,.26,h)*.9);put3(c,BAND,face*.4*soft(.58,.75,n2)*soft(1.3,.9,h));}
  const g=(.8+.28*n2+.14*(n3-.5))*mix(.5,1,shade);
  const big=.75*soft(.35,.75,hi)*(1-leg*.7)*(1-face*.35)+.35*leg*soft(1.0,.3,y),wet=face*(.35*soft(.03,.006,Math.abs(H-mouth(h)))*soft(.2,.3,h));return {r:c[0]*g,g:c[1]*g,b:c[2]*g,big,fine:.9,wet};};
 // ---- Folds: rings round the neck, creases at the throat, knee and heel, ribs that show faintly, rough bosses on the snout.
 const relief=(x:number,y:number,z:number,nx:number,ny:number,nz:number)=>{void nz;let d=(noise(x*2.6,y*2.6,z*2.6)-.5)*.045*soft(4.3,3.9,z);const ax=Math.abs(x);
  if(z>2.5&&z<4.35){const n=noise(ax*2.4+5,y*2.2-z*2.2,(z+y*.45)*3.9),k=soft(2.5,3.0,z)*soft(4.35,4.1,z);d-=.034*k*bell(n-.5,.1);d+=.012*k*fold(n);}
  if(z>.7&&z<2.6&&y>2.1)d+=.009*Math.sin((z+(y-3)*.38)*15)*soft(.7,1.1,z)*soft(2.6,2.2,z)*soft(3.45,3.2,y)*Math.abs(nx);
  if(z<2.6&&y<2.5&&y>.35){const n=noise(ax*2.4+2,y*3.6+z*1.2,z*2.2);d-=.018*bell(n-.5,.1)*soft(.35,.6,y)*soft(2.5,2.2,y)*(.15+.85*Math.max(bell(y-1.75,.22),bell(y-.8,.16)));}
  if(z<.8&&y>2){const n=noise(ax*1.6+7,y*1.6,z*2.7);d-=.024*bell(n-.5,.12)*soft(-6,-4.5,z);}
  if(z>4.1){const h=(z-HZ)/sz,H=(y-HY)/sy,top=soft(.05,.2,H);d+=.026*top*soft(.55,.75,h)*(noise(x*17,y*17,z*17)-.35);d+=.012*(noise(x*30,y*30,z*30)-.5)*(1-.5*top);
   const m=H-mouth(h),g=soft(.16,.3,h);d-=.032*bell(m,.012)*g;d+=.011*bell(m-.035,.022)*g+.006*bell(m+.032,.018)*g;/* lips */
   d-=.02*soft(-.2,-.34,H)*bell(noise(x*2+3,y*7+h*4,h*2.4)-.5,.1)*soft(.7,.3,h);}
  void ny;return d;};
 const weigh=(x:number,y:number,z:number):[number,number][]=>{if(z>2.35&&y>2.45){const k=chain(z+(y-3.4)*.35,NZ,neck,ribs);return k;}if(z<-.55&&y>1.9)return chain(-z,TZ,tail,root);if(y<2)return z>2?[[ribs,1]]:[[root,1]];void x;const r=soft(.1,.9,z)*soft(1.9,2.4,y);return [[ribs,r],[root,1-r]];};
 yield* b.cover({patches:[{lo:[-.65,3.3,4.02],hi:[.65,5.0,5.95],c:.0215},...[1,-1].map(s=>({lo:[s>0?.36:-.85,1.6,2.3],hi:[s>0?.85:-.36,2.4,3.15],c:.019}) as {lo:P3;hi:P3;c:number}),...feet.map(f=>({lo:[f.x-.5,-.05+f.y,f.z-.45],hi:[f.x+.5,.62+f.y,f.z+.85],c:.026}) as {lo:P3;hi:P3;c:number}),{lo:[-1.15,.5,-.75],hi:[1.15,1.95,1.25],c:.05},{lo:[-.9,2.2,2.6],hi:[.9,4.8,4.2],c:.04},{lo:[-.3,2.5,-7.1],hi:[.3,3.3,-5.2],c:.035},{lo:[-1.15,.3,-5.6],hi:[1.15,4.2,2.9],c:.065}],relief,paint,weigh});
 const lids=[1,-1].map(s=>b.eye([s*.312,HY+.226,HZ+.5],.082,[s*.84,.0,.62],head,['#94601f','#46270f'],{r:.04,g:.029,b:.02,big:.2,fine:1,wet:0},{iris:.8,pupil:.34,open:.27,low:.42}));
 return ()=>{const {mesh,bones}=b.mesh();/* A living curve in the tail and neck. */return {mesh,step:(t:number)=>{const s=(p:number,o=0)=>Math.sin(t*6.2832/p+o),look=.26+.3*s(17)+.12*s(7.3,1);bones[ribs].scale.set(1+.014*s(4.6),1+.012*s(4.6),1);neck.forEach((n,i)=>{bones[n].rotation.set(.03*s(9.7,i*.5)+[.03,.02,.17][i]+.006*s(4.6),look*[.3,.36,.5][i],i===2?.05*s(13,1):0);});tail.forEach((n,i)=>{bones[n].rotation.set([.03,.02,.01,-.02,-.04,-.04][i]+.014*s(8.3,-i*.6),(.045+.012*i)*s(11,-i*.55)-.055,0);});const q=blink(t)*.72;lids.forEach(l=>bones[l.bone].quaternion.setFromAxisAngle(l.axis,q));}};};}
const CLAW=tone('#2b2622'),CLAWTIP=tone('#75695a');
function claw(t:number):Look{const k=soft(.35,1,t),g=1-.35*soft(.1,0,t);return {r:mix(CLAW[0],CLAWTIP[0],k)*g,g:mix(CLAW[1],CLAWTIP[1],k)*g,b:mix(CLAW[2],CLAWTIP[2],k)*g,big:0,fine:.12,wet:.35};}

// ---- The ridge: a long back of layered rock, flat where the feet stand.
const TOPY=1.5,AT:P3=[-1.5,TOPY,-2.2],TURN=.72,FEET:[Foot,Foot]=[{x:.52,y:0,z:.4},{x:-.48,y:0,z:-.5}],co=Math.cos(TURN),si=Math.sin(TURN);
function ridge(x:number,z:number){const X=x-AT[0],Z=z-AT[2],u=X*si+Z*co,w=X*co-Z*si,d=Math.sqrt((u/9.6)**2+(w/5.2)**2)+.42*(noise(x*.34+4,1,z*.34)-.5)+.26*(noise(x*1.1,5,z*1.1)-.5);let h=TOPY*1.12*soft(1.04,.6,d)+.5*(noise(x*.6,9,z*.6)-.5)*soft(1,.7,d);
 const q=h/.42,f=q-Math.floor(q);h=mix(h,.42*(Math.floor(q)+soft(.7,.95,f)),.86)+.09*(noise(x*2.6,2,z*2.6)-.5)+.05*(noise(x*6,2,z*6)-.5);let near=0;for(const e of FEET){const k=Math.sqrt((w-e.x)**2+((u-e.z-.25)*.8)**2);near=Math.max(near,soft(1.7,.75,k));}return mix(h,TOPY,near)-.12*soft(.9,1.15,d);}
const SHAPE=await grown(rex(FEET));
export function trex():Moving{const g=new T.Group(),{mesh,step}=SHAPE();mesh.position.set(...AT);mesh.rotation.y=TURN;g.add(mesh);
 const stone=crag(),crest=new Mason(),NX=82,NZ=82,R=12.5;crest.sheet(NX,NZ,(i,j)=>{const x=AT[0]+(i/NX*2-1)*R,z=AT[2]+(j/NZ*2-1)*R;return [x,ridge(x,z),z];},(i,j)=>[i*.3,j*.3],true);g.add(crest.mesh(stone));
 const kinds=[boulder(1.6,1.1,1.3,3,{cut:[5,5,5],round:3.4,wear:.34}),boulder(1.2,.7,1.5,8,{cut:[5,4,5],round:3,wear:.3})],spots:T.Matrix4[][]=[[],[]],fern:[number,number,number][]=[],grass:[number,number,number,number][]=[];
 for(let i=0;i<50;i++){const a=i*2.39996,r=6+10.6*Math.sqrt(noise(i*3.7,1,2)),x=Math.sin(a)*r-1,z=Math.cos(a)*r-1.5,h=ridge(x,z);if(z>2&&Math.abs(x)<4.5||Math.hypot(x,z)>18)continue;if(h<.12&&i%3===0)spots[i%2].push(put(x,-.12,z,i*1.9,.6+.8*noise(i,4,4)));else if(h<.3&&i%2)fern.push([x,z,1.1+1.1*noise(i*1.3,7,3)]);}
 for(let i=0;i<140;i++){const a=i*2.39996+1,r=18.2*Math.sqrt((i+.5)/140),x=Math.sin(a)*r,z=Math.cos(a)*r,h=ridge(x,z);if(Math.abs(x)<1.6&&z>4)continue;if(h<.05)grass.push([x,z,.35+.4*noise(i,2,8),.07]);}
 g.add(meadow(19,'float d=abs(p.x+.6*sin(p.y*.35));return (1.-smoothstep(.7,1.7,d))*smoothstep(1.,4.,p.y);'));
 /* Blocks that have broken off lean against the ridge. */for(let i=0;i<17;i++){const a=i/17*6.2832+.2*Math.sin(i*5),q=.92+.16*noise(i*2.3,1,1),u=Math.cos(a)*9.2*q,w=Math.sin(a)*4.9*q,x=AT[0]+u*si+w*co,z=AT[2]+u*co-w*si;if(z<2.5||Math.abs(x)>3)spots[i%2].push(put(x,Math.min(ridge(x,z),ridge(x+(x-AT[0])*.13,z+(z-AT[2])*.13),ridge(x+.7,z),ridge(x-.7,z),ridge(x,z+.7),ridge(x,z-.7))-.3,z,i*2.1,.75+.75*noise(i*1.9,6,2),.7+.7*noise(i*1.1,3,2),.8+.6*noise(i,8,2),.25*Math.sin(i*3),.25*Math.cos(i*4)));}
 kinds.forEach((k,i)=>g.add(many(k,stone,spots[i],true)));
 /* Ferns in the grass, at the foot of the rock and in its cracks. */for(const [x,z] of [[-7.6,.6],[2.6,-6.6],[-5.4,-7.2],[5.4,1.6],[-4.6,4.4],[7.6,-3],[-5.6,8.6],[5.6,7.8]])fern.push([x,z,1.1]);g.add(many(cycad({high:.06,thick:.07,leaves:12,long:1.05,droop:.62,pairs:15,seed:4}),frond(),fern.map(([x,z,k])=>put(x,Math.max(.05,ridge(x,z)-.05),z,x*3+z,k)),true));
 g.add(tufts(grass,.35));g.add(many(cycad({high:3.4,thick:.17,leaves:18,long:2.5,droop:.7,pairs:17}),frond(),[[-13,-11,1.1],[-8.6,-14.6,1.35],[-2,-16.4,1.15],[5.5,-14.6,1.4],[11.4,-11.4,1.1],[15.4,-5.4,.95],[-16.2,-3.4,1],[-11,-13.6,.8],[8.4,-14.4,.85]].map(([x,z,k])=>put(x,0,z,x*2,k)),true),many(cycad({high:.55,thick:.24,leaves:24,long:1.35,droop:.4}),frond(),[[-10.6,3.8,1.1],[10.6,-1.6,1.2],[-13.6,-6.4,1.3],[13.2,1.8,.9],[-9.4,-9.8,1],[4,-12.6,1.2]].map(([x,z,k])=>put(x,.05,z,z,k)),true));
 /* A fallen trunk. */const log=new Mason();log.sheet(14,14,(i,j)=>{const t=i/14,a=j/14*Math.PI*2,r=(.36-.14*t)*(1+.09*Math.sin(a*3+t*4)+.08*Math.sin(a*7));return [9.4+Math.cos(a)*r*.6+t*2.6,.3+Math.sin(a)*r,4.6-t*5.2+Math.cos(a)*r*.7];},(i,j)=>[j*.17,i*.45]);g.add(log.mesh(barkOf()));
 const iron=new Mason(),glow=new Mason();lantern(iron,glow,[-6.6,.05,11.6],2.6);lantern(iron,glow,[7.4,.05,11],2.6);g.add(iron.mesh(new T.MeshStandardMaterial({color:'#2b2d2e',roughness:.6,metalness:.5})),glow.mesh(shining('#ffc98a',1.8,.3),false));
 step(0);return {group:g,tick:step};}
