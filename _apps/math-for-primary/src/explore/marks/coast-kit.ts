import * as T from 'three';
import {crafted,tinted} from './homes-parts';

/** Small living things of the coast, shared by the beach landmarks. Each is one shape in several colours for an InstancedMesh. */
const egg=(rx:number,ry:number,rz:number,x:number,y:number,z:number,tilt=0)=>new T.SphereGeometry(1,14,10).scale(rx,ry,rz).rotateX(tilt).translate(x,y,z);
const stick=(r:number,h:number,x:number,y:number,z:number,tilt=0)=>new T.CylinderGeometry(r,r*.8,h,6).translate(0,h/2,0).rotateX(tilt).translate(x,y,z);
/** A herring gull standing, 45 cm long, looking to +z: white head and breast, grey folded wings with black tips, yellow bill, pink legs. */
export function gull(){const w='#f3f1ec',g='#9aa2a8',k='#25282b',y='#e2b53c',p='#d69b84';return tinted([
 [egg(.085,.08,.17,0,.17,0,-.18),w],[egg(.055,.052,.062,0,.27,.14),w],[new T.ConeGeometry(.014,.07,6).rotateX(Math.PI/2).translate(0,.262,.225),y],
 [egg(.03,.055,.19,.07,.19,-.05,-.12),g],[egg(.03,.055,.19,-.07,.19,-.05,-.12),g],[egg(.035,.018,.09,0,.21,-.22,-.25),k],[egg(.045,.018,.07,0,.16,-.17,-.3),w],
 [egg(.011,.011,.011,.04,.285,.165),k],[egg(.011,.011,.011,-.04,.285,.165),k],
 [stick(.008,.1,.03,0,0),p],[stick(.008,.1,-.03,0,0),p],[new T.BoxGeometry(.05,.006,.06).translate(.03,.003,.02),p],[new T.BoxGeometry(.05,.006,.06).translate(-.03,.003,.02),p]]);}
export const gullCoat=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
/** A ball whose skin rises and falls in small lumps, like a fleece. */
const fleece=(rx:number,ry:number,rz:number,x:number,y:number,z:number,seed:number)=>{const g=new T.SphereGeometry(1,18,13),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.045*Math.sin(a*9+seed)*Math.sin(b*8+seed*2)*Math.sin(c*10)+.03*Math.sin(a*17+c*13+seed);p.setXYZ(i,a*k*rx,b*k*ry,c*k*rz);}g.computeVertexNormals();return g.translate(x,y,z);};
/** A ewe 1.3 m long, looking to +z: a deep fleece over body, neck and thighs, a dark face with ears held out sideways, thin dark legs. When `grazing`, her head is down in the grass. */
export function sheep(grazing:boolean,seed=1){const w='#d9d0bd',f='#2c2622',l:[T.BufferGeometry,string][]=[[fleece(.36,.35,.6,0,.73,0,seed),w],[fleece(.24,.24,.26,0,.8,.38,seed+3),w],[fleece(.2,.22,.24,0,.72,-.4,seed+5),w]],
 /* The head is built round the back of the skull and then turned down and put on the neck. */at=new T.Matrix4().compose(new T.Vector3(0,grazing?.44:.9,grazing?.76:.62),new T.Quaternion().setFromEuler(new T.Euler(grazing?1.2:.55,0,0)),new T.Vector3(1,1,1)),
 head:[T.BufferGeometry,string][]=[[egg(.085,.095,.11,0,0,.04),f],[egg(.064,.074,.13,0,-.04,.15,.25),f],[egg(.05,.048,.05,0,-.075,.25),f],[egg(.012,.012,.012,.068,.0,.1),'#0b0a09'],[egg(.012,.012,.012,-.068,.0,.1),'#0b0a09'],[fleece(.068,.045,.07,0,.07,-.03,seed+7),w]];
 for(const e of [-1,1])head.push([new T.SphereGeometry(1,10,6).scale(.085,.012,.028).rotateY(e*.25).translate(e*.13,.03,-.01),f]);for(const [g2,c] of head)l.push([g2.applyMatrix4(at),c]);
 const neckTo=new T.Vector3(0,grazing?.46:.9,grazing?.72:.6),neckFrom=new T.Vector3(0,grazing?.72:.8,.42),d=neckTo.clone().sub(neckFrom),neck=new T.CylinderGeometry(.09,.15,d.length(),12,1,true);neck.applyMatrix4(new T.Matrix4().compose(neckFrom.clone().add(neckTo).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)));l.push([neck,w]);
 for(const [x,z] of [[.16,.3],[-.16,.3],[.16,-.34],[-.16,-.34]]){l.push([fleece(.1,.15,.12,x,.5,z,seed+x*9+z),w],[stick(.03,.48,x,.02,z),f],[new T.CylinderGeometry(.034,.036,.045,8).translate(x,.022,z),'#171412']);}
 l.push([egg(.06,.13,.06,0,.62,-.6,.35),w]);return tinted(l);}
/** Fleece: small curls that catch the light, grey and cream; the dark face and legs stay smooth. */
export const woolCoat=()=>{const m=crafted('wool',`float lum=dot(c,vec3(.333)),wo=step(.4,lum),n=fb3(vOwn*26.),k=fb3(vOwn*7.+3.);c*=mix(.9+.2*n,.74+.4*n,wo)*(.88+.2*k);c=mix(c,c*vec3(1.02,.98,.9),wo*k);ro=mix(.6,1.,wo);bump=wo*(n*.014+k*.008);`,{rough:.95});m.vertexColors=true;return m;};
/** A pig 1.2 m long, looking to +z: a long barrel of a body, a heavy head with a flat snout, ears that flop forward, a curled tail. */
export function pig(){const p='#e6ae9a',d='#cf8f80',k='#2a1f1c',h='#5b463d',l:[T.BufferGeometry,string][]=[[new T.CapsuleGeometry(.28,.5,8,18).rotateX(Math.PI/2).scale(1,1.04,1).translate(0,.46,0),p],[egg(.2,.21,.2,0,.5,.42),p],[egg(.165,.165,.2,0,.49,.58,.25),p],
 [new T.CylinderGeometry(.075,.085,.12,14).rotateX(Math.PI/2).translate(0,.43,.76),p],[new T.CylinderGeometry(.075,.075,.012,14).rotateX(Math.PI/2).translate(0,.43,.822),d],[egg(.014,.02,.008,.026,.43,.828),k],[egg(.014,.02,.008,-.026,.43,.828),k],
 [egg(.013,.013,.013,.095,.56,.7),k],[egg(.013,.013,.013,-.095,.56,.7),k],[new T.TorusGeometry(.035,.009,5,10,Math.PI*1.6).rotateY(Math.PI/2).translate(0,.6,-.56),p]];
 for(const e of [-1,1])l.push([new T.SphereGeometry(1,10,6).scale(.075,.012,.1).rotateX(.75).rotateZ(-e*.35).translate(e*.1,.64,.62),p]);
 for(const [x,z] of [[.15,.3],[-.15,.3],[.15,-.3],[-.15,-.3]])l.push([stick(.062,.28,x,.04,z),p],[new T.CylinderGeometry(.05,.052,.05,8).translate(x,.025,z),h]);return tinted(l);}
/** Pig skin: pale bristles, faint blotches, and the mud of the sty on legs and belly. */
export const pigSkin=()=>{const m=crafted('pig',`float n=fb3(vOwn*5.),q=fb3(vOwn*31.);c*=.9+.16*n+.05*q;c=mix(c,vec3(.33,.24,.16),smoothstep(.36,.12,vOwn.y+n*.1)*.75*step(.4,c.r));ro=.7+.2*q;bump=q*.002;`,{rough:.75});m.vertexColors=true;return m;};
/** A brown hen, 40 cm tall, looking to +z: a deep breast, folded wings, a tail held up; when `pecking` her head is down at the ground. */
export function hen(pecking:boolean){const b='#8b4a25',t='#2f1d12',r='#c22b1d',y='#d9a334',w='#6e3a1d',hz=pecking?.19:.13,hy=pecking?.07:.37,l:[T.BufferGeometry,string][]=[[egg(.095,.095,.155,0,.21,-.01,-.22),b],[egg(.088,.098,.085,0,.2,.07),b],[egg(.03,.065,.12,.068,.22,-.02,-.2),w],[egg(.03,.065,.12,-.068,.22,-.02,-.2),w]];
 for(const e of [-1,0,1])l.push([new T.SphereGeometry(1,10,6).scale(.012,.08,.03).rotateX(-.55).rotateZ(e*.3).translate(e*.025,.3-Math.abs(e)*.015,-.15),t]);
 const nk=new T.Vector3(0,.27,.08),hd=new T.Vector3(0,hy,hz),dn=hd.clone().sub(nk),neck=new T.CylinderGeometry(.03,.055,dn.length(),8,1,true);neck.applyMatrix4(new T.Matrix4().compose(nk.clone().add(hd).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dn.normalize()),new T.Vector3(1,1,1)));l.push([neck,b]);
 const tip=pecking?.6:-.1;l.push([egg(.04,.042,.05,0,hy,hz),b],[egg(.01,.028,.04,0,hy+.045,hz,tip),r],[egg(.012,.02,.012,0,hy-.04,hz+.03),r],[new T.ConeGeometry(.012,.04,6).rotateX(Math.PI/2+tip*.8).translate(0,hy-.006,hz+.055),y],[egg(.007,.007,.007,.03,hy+.01,hz+.02),'#120d0a'],[egg(.007,.007,.007,-.03,hy+.01,hz+.02),'#120d0a']);
 for(const e of [-1,1])l.push([stick(.009,.14,e*.035,0,.01),y],[new T.BoxGeometry(.045,.006,.06).translate(e*.035,.003,.03),y]);return tinted(l);}
export const featherCoat=()=>{const m=crafted('feathers',`float q=fb3(vOwn*60.),n=fb3(vOwn*12.);c*=.85+.25*q*step(.15,c.r)+.1*n;ro=.8;bump=q*.0015;`,{rough:.8});m.vertexColors=true;return m;};
