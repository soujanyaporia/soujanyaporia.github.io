import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason} from '../mason';
import {shining} from '../stuff';
import {Rock,crag,firerock,hotwater,rough,stones,wood} from './fire-kit';
import {curve} from './dino-kit';
import {tufts} from './country-kit';
import {board,guard,postLamp,scope,seat,surf,timber} from './islands-kit';
import {spot} from './turned';
import {TAU,blend,earth,ink,mix,net,noise,picture,plants,sandy,ss,strewn,turf,type Tint,type V3} from './nusa-kit';

/**
 * Dinosaur Cliff: a long headland of white limestone that lies round a turquoise bay like a sleeping dinosaur. Its tail begins by the
 * gate, its back is the highest hill, the neck dips, and the head rests in the sea, with a brow, a hollow for an eye and a crack for a
 * mouth. A path with railings runs along the ridge to a lookout on the head; below lies a white beach. Front looks to +z; metres.
 */
const R=35.6,SEA=.42;
/** The spine: place, height, half width, half width of the flat path, how much of the height is bare cliff. */
const K:[x:number,z:number,h:number,w:number,p:number,c:number][]=[[-11.5,31.4,.3,1.7,1.3,.3],[-20,24.5,2.7,2.7,1.3,.45],[-25.6,14.5,6.6,3.9,1.3,.55],[-26.4,3,11,5.2,1.35,.62],[-20.8,-9.4,15,6.8,2.6,.66],[-10,-17,13.2,5,1.4,.63],[2,-18.8,10.6,3.7,1.3,.58],[13.2,-15.4,14.8,6.2,3.1,.8],[21.2,-9,12.6,5,1.2,.85],[26.6,-2.8,8.4,3.5,.9,.82],[29.2,1.6,.5,.7,.3,.7]],N=K.length-1;
const spine=new T.CatmullRomCurve3(K.map(k=>new T.Vector3(k[0],0,k[1])),false,'centripetal'),of=(e:number)=>curve(...K.map((k,i)=>[i,k[e]] as [number,number])),tall=of(2),wide=of(3),flat=of(4),bare=of(5);
/** Where the spine is at `u` (0 to 10), and the way to the bay from it. */
const LINE=spine.getPoints(400),at=(u:number)=>{const k=Math.max(0,Math.min(399.999,u*40)),i=Math.floor(k),f=k-i,p=LINE[i],q=LINE[i+1],a=LINE[Math.max(0,i-1)],b=LINE[Math.min(400,i+2)],x0=q.x-a.x,z0=q.z-a.z,x1=b.x-p.x,z1=b.z-p.z,tx=x0*(1-f)+x1*f,tz=z0*(1-f)+z1*f,l=Math.hypot(tx,tz)||1;return {x:mix(p.x,q.x,f),z:mix(p.z,q.z,f),nx:-tz/l,nz:tx/l};};
const hump=(v:number,w:number)=>Math.exp(-(v*v)/(w*w));
/** The dinosaur's features, on the side of the bay: hind leg, arm, brow, eye, mouth, nostril. */
const lips=(u:number)=>3.7+(u-8)*.5,face=(u:number,y:number)=>{const a=(q:number)=>(u-q)*9.6,jaw=ss(7.45,7.9,u)*ss(9.9,9.6,u),m=y-lips(u);return 2.1*hump(a(3.85),2.6)*hump(y-3,3.6)+1.2*hump(a(4.2),1.5)*hump(y-1,1.4)+1.1*hump(a(5.35),1)*hump(y-4.4,2)+1.9*hump(a(7.72),2.1)*hump(y-11.4,.85)-3.4*hump(a(7.8),1.55)*hump(y-9.5,1.15)-2.6*hump(m,.62)*jaw+.95*hump(m-.85,.5)*jaw*(.45+.55*Math.sin(a(8)*4.6))+.8*hump(m+1.1,.7)*jaw-1.2*hump(a(9.22),.55)*hump(y-7.1,.5);};
/** Half a slice through the headland: k from 0 at its foot to 1 on the ridge. */
const CUT=.68,slice=(u:number,side:number,k:number):V3=>{const q=at(u),h=tall(u),w=wide(u),P=Math.min(flat(u),w*.8),H=h*bare(u),nose=ss(N,N-.35,u),big=ss(.4,3,h);let d:number,y:number,r=0;
 if(k<CUT){const e=k/CUT;y=-.9+(H+.9)*e;d=w+.9*(1-e)**3*big-.5*e*big;r=1-ss(.93,1,e)*.5;}else{const e=(k-CUT)/(1-CUT),o=Math.min(1,e/.86);y=H+(h-H)*Math.sin(o*Math.PI/2)**.9;d=mix(w-.5*big,P,o);if(e>.86)d=P*(1-(e-.86)/.14);r=.5*(1-ss(.1,.8,o));}
 const x0=q.x+q.nx*side*d,z0=q.z+q.nz*side*d;const l=y*.78+.5*rough(x0*.12,y*.2,z0*.12,2)+7,f=l-Math.floor(l);let out=(crag(x0*.62,y*.85,z0*.62,.8)*.85+(ss(0,.16,f)-f)*(.45+.6*noise(Math.floor(l)*3.1,x0*.2,z0*.2)))*big*r;if(k<CUT){out-=.75*hump(y-.75,.42)*big;if(side>0)out+=face(u,y)*Math.min(1,r*1.4);}else out+=.35*rough(x0*.5,y*.5,z0*.5,2)*r;d=Math.max(.02,d+out*nose);return [q.x+q.nx*side*d,y,q.z+q.nz*side*d];};
const bay=(x:number,z:number)=>Math.hypot((x-7.4)/24.6,(z+1.2)/17.2)*(1+.03*Math.sin(Math.atan2(z,x)*4+1)+.05*(noise(x*.25,1,z*.25)-.5));
const ROADS:[number,number][][]=[[[0,37],[.6,29],[2.4,22.5],[2.6,17]],[[.2,33],[-5,31.6],[-12,31.2]]];
const road=(x:number,z:number)=>{let b=99;for(const l of ROADS)for(let i=1;i<l.length;i++){const [a,c]=l[i-1],[d,e]=l[i],q=Math.max(0,Math.min(1,((x-a)*(d-a)+(z-c)*(e-c))/((d-a)**2+(e-c)**2)));b=Math.min(b,Math.hypot(x-a-(d-a)*q,z-c-(e-c)*q));}return b+.5*(noise(x*.9,3,z*.9)-.5);};
const land=(x:number,z:number)=>{const e=bay(x,z);if(e<1)return SEA+.02-1.5*ss(1,.74,e);const y=.1+.4*noise(x*.16,2,z*.16)*ss(2,5,road(x,z))*ss(R,R-5,Math.hypot(x,z));return mix(SEA+.02+.42*ss(1,1.14,e),y,ss(1.12,1.36,e));};
export function rexcliff():Moving{const g=new T.Group(),rock=new Rock(),soil=new Rock(),logs=timber(.16),rail=timber(.09),frame=timber(.2),metal=new Mason(),glow=new Mason(),sign=new Mason();
 // ---- The headland. Limestone in thin beds, bleached and streaked; scrub and grass on its back; the trodden path on the ridge.
 const NU=226,HALF=35,U=(i:number)=>{const k=i/NU;return N*(k<.62?k/.62*.72:.72+(k-.62)/.38*.28);};rock.sheet(NU,HALF*2,(i,j)=>{const u=U(i),s=j<=HALF?1:-1,k=j<=HALF?j/HALF:(2*HALF-j)/HALF;return slice(u,s,k);},(i,j,p,up)=>{const u=U(i),k=(j<=HALF?j:2*HALF-j)/HALF,h=tall(u),a=noise(p[0]*.3,p[1]*2.2,p[2]*.3),b=noise(p[0]*1.3,p[1]*1.1,p[2]*1.3),streak=noise(p[0]*1.1,p[1]*.13,p[2]*1.1);
  let c=blend(ink('#dccfb2'),ink('#fff8e6',1.12),.35*a+.75*b);c=blend(c,ink('#c79f6c'),.42*ss(.6,.82,noise(p[0]*.25+5,p[1]*.8,p[2]*.25)));c=blend(c,ink('#77756c'),.62*ss(.56,.78,streak)*ss(.6,2.4,p[1]));c=blend(c,ink('#5d594c'),.8*ss(1.35,.55,p[1]));const l=p[1]*.78+.5*rough(p[0]*.12,p[1]*.2,p[2]*.12,2)+7,f=l-Math.floor(l);c=blend(c,ink('#8f836a'),.55*ss(.8,1,f)+.35*ss(.12,0,f));let hole=0;if(j<=HALF){hole=ss(.5,1.6,-face(u,p[1]));const a=(u-7.8)*9.6,m=p[1]-lips(u);hole=Math.max(hole,hump(a,1.35)*hump(p[1]-9.5,1),.95*hump(m,.5)*ss(7.45,7.9,u)*ss(9.9,9.6,u));c=blend(c,ink('#231f1a'),.9*Math.min(1,hole*1.25));}
  const green=blend(blend(ink('#35501f'),ink('#6f8a3a'),noise(p[0]*.9,3,p[2]*.9)),ink('#98a052'),.4*ss(.5,.8,noise(p[0]*.35,1,p[2]*.35)));c=blend(c,green,Math.max(ss(CUT-.03,CUT+.05,k+.12*(b-.5)),.95*ss(.5,.72,up[1]+.3*(a-.5))*ss(1.2,2.4,p[1])*(k<CUT&&u>7.2?.12:1))*(1-ss(.05,.3,hole)));if(k>.9)c=blend(c,earth(p[0],p[2]),ss(1.15,.75,(1-k)/(.14*(1-CUT))*Math.min(flat(u),1.35)/1.35*(flat(u)>2?.6:1))*ss(.2,.5,h));return c;});
 net(soil,R,112,land,(x,y,z)=>{const e=bay(x,z),q=road(x,z),t=noise(x*.6,5,z*.6);let c=blend(turf(x,z),blend(ink('#e2d6b8'),earth(x,z),.45),ss(1.5,.9,q));c=blend(c,sandy(x,y,z,SEA,'#8fd6c8'),ss(1.3,1.2,e+.1*(t-.5)));return c;});
 // ---- Blocks fallen from the cliff, reefs in the bay.
 const S=stones(5,5,51,{sharp:60}),lay=(x:number,z:number,k:number,i:number,y=land(x,z),f=.8)=>rock.put(S[i%5],spot(x,y+k*.2,z,[k*1.1,k*f,k],i*2.1,.2*Math.sin(i),.2*Math.cos(i*3)),(p,up)=>{const c=blend(ink('#b5a98f'),ink('#f3ead6'),noise(p[0]*1.4,p[1]*2,p[2]*1.4));return blend(blend(c,ink('#5b5a4a'),.75*ss(SEA+.35,SEA+.05,p[1])),ink('#5f7436'),.5*ss(.75,.98,up[1])*ss(SEA+.9,SEA+1.4,p[1]));});let n=0;
 for(const [u,k,o] of [[3.5,1.1,1.5],[4.4,1.5,1.6],[4.9,.9,1.9],[5.4,1.3,1.4],[6.1,1.6,1.3],[6.5,.9,1.9],[7,1.2,1.3],[8.2,1.1,1.2],[8.9,1.3,1.4],[9.5,.8,1.7]] as const){const q=at(u),d=wide(u)+o;lay(q.x+q.nx*d,q.z+q.nz*d,k,n++,Math.max(land(q.x+q.nx*d,q.z+q.nz*d),-.3));}
 for(let i=0;i<20;i++){const u=1.5+i/19*8,q=at(u),d=wide(u)+1.1+.8*noise(i,1,1),k=.5+.9*noise(i*1.7,2,2);lay(q.x-q.nx*d,q.z-q.nz*d,k,n++);}
 for(const [x,z,k,y] of [[30.6,8,1.5,.1],[33,3.4,1.2,.2],[32.4,12,.9,.3],[29.6,13.6,.7,.3],[32.6,-4.4,1.3,.2],[17.5,2.6,.8,-.1],[18.7,3.4,.5,-.1],[-10.8,-4,1.1,-.2],[-9.4,-5.2,.6,-.1]] as const)lay(x,z,k,n++,y);
 const fire=firerock(),loose=firerock({soft:true});g.add(rock.mesh(fire.mat),soil.mesh(loose.mat));
 // ---- The bay: pale over sand, turquoise, blue under the head. Small waves die on the beach.
 const water=new Mason(),M=96;water.sheet(26,M,(i,j)=>{const a=-j/M*TAU,k=i/26*1.12;return [7.4+Math.cos(a)*24.6*k,SEA,-1.2+Math.sin(a)*17.2*k];},(i,j)=>{const a=-j/M*TAU,k=i/26*1.12;return [Math.cos(a)*24.6*k,Math.sin(a)*17.2*k];});
 const lake=hotwater(water,(x,_y,z):Tint=>{const e=bay(x,z)+.12*(noise(x*.2,8,z*.2)-.5),far=ss(-6,20,x)*ss(9,-6,z);let c=blend(ink('#0a8fa8'),ink('#0d6f94'),far);c=blend(c,ink('#12a5ac'),ss(.4,.8,e));return blend(c,ink('#6cd6c8'),ss(.86,1,e));},{wave:.2,clear:.2});lake.mesh.castShadow=false;g.add(lake.mesh);
 const shore:V3[]=[],out:[number,number][]=[];for(let i=0;i<=54;i++){const a=2.98-i/54*2.5,c=Math.cos(a),s=Math.sin(a);let k=.8;while(k<1.2&&bay(7.4+c*24.6*k,-1.2+s*17.2*k)<1)k+=.004;shore.push([7.4+c*24.6*k,SEA+.01,-1.2+s*17.2*k]);const l=Math.hypot(c/24.6,s/17.2);out.push([-c/24.6/l,-s/17.2/l]);}const foam=surf(shore,i=>out[i],3.4,{rows:3,speed:.06});g.add(foam.mesh);
 // ---- The way along the ridge: logs as steps, railings on both sides, round the lookouts on the back and on the head.
 const U1=7.35,left:V3[]=[],right:V3[]=[];for(let i=0;i<=66;i++){const u=.55+(U1-.55)*i/66,q=at(u),d=flat(u)-.12+.0,y=tall(u)-.02;left.push([q.x+q.nx*d,y,q.z+q.nz*d]);right.push([q.x-q.nx*d,y,q.z-q.nz*d]);}guard(rail,left,{high:1.1,gap:1.7,w:.09});guard(rail,right,{high:1.1,gap:1.7,w:.09});guard(rail,[left[66],right[66]],{high:1.1,gap:1.5,w:.09});
 for(let u=.35;u<U1-.5;u+=.055){const q=at(u),slope=Math.abs(tall(u+.03)-tall(u-.03))/.06/9.6;if(slope<.12)continue;const y=tall(u)+.03;logs.box(q.x,y-.02,q.z,2.1,.16,.17,Math.atan2(-q.nz,q.nx));}
 const place=(u:number,o:number)=>{const q=at(u);return {x:q.x+q.nx*o,z:q.z+q.nz*o,y:tall(u),turn:Math.atan2(q.nx,q.nz)};};{const a=place(7.02,-1.9),b=place(7.12,2.3),c=place(4,-1.7),d=place(4.02,1.9);seat(logs,frame,a.x,a.z,a.turn,a.y,1.7);scope(metal,b.x,b.z,b.turn+Math.PI,b.y);seat(logs,frame,c.x,c.z,c.turn,c.y,1.8);scope(metal,d.x,d.z,d.turn+Math.PI,d.y);}
 for(const u of [1.05,1.9,2.75,3.55,4.6,5.5,6.45,7.25]){const o=(flat(u)+.14)*(u*20%2<1?1:-1),p=place(u,o);postLamp(metal,glow,p.x,p.z,p.y-.35,2.5);}for(const [x,z] of [[-2.6,32.4],[3.6,27],[-7.6,32.6],[5,21]] as const)postLamp(metal,glow,x,z,land(x,z)-.03,2.8);
 board(frame,sign,-4.6,28.4,.25,2.2,1.35,land(-4.6,28.4)-.05);seat(logs,frame,8.4,21.6,Math.PI,land(8.4,21.6),1.9);seat(logs,frame,13.6,20.6,Math.PI,land(13.6,20.6),1.9);
 const add=(m:Mason,k:T.Material,s=true)=>g.add(m.mesh(k,s));add(logs,wood());add(rail,wood());add(frame,wood(true));add(metal,new T.MeshStandardMaterial({color:'#2d2a27',roughness:.5,metalness:.6}));add(glow,shining('#ffd09a',1.5,.25),false);
 add(sign,picture(440,270,c=>{c.fillStyle='#f2ead8';c.fillRect(0,0,440,270);c.fillStyle='#9fdcdd';c.fillRect(14,14,412,242);c.fillStyle='#2fb0b8';c.fillRect(14,190,412,66);const l:[number,number][]=[[20,190],[44,176],[84,140],[120,96],[170,66],[214,84],[250,112],[282,104],[306,70],[346,58],[392,84],[412,116],[410,150],[380,160],[336,164],[318,190]];c.fillStyle='#f7f1e0';c.beginPath();c.moveTo(20,206);for(const p of l)c.lineTo(...p);c.lineTo(318,206);c.fill();c.strokeStyle='#5f8a3a';c.lineWidth=13;c.lineJoin='round';c.beginPath();l.slice(0,12).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();c.fillStyle='#38423a';c.beginPath();c.ellipse(352,92,8,6,0,0,7);c.fill();c.strokeStyle='#8b8470';c.lineWidth=4;c.beginPath();c.moveTo(410,136);c.lineTo(340,132);c.stroke();}),false);
 // ---- Green: scrub on the slopes, palms by the beach, grass on the lawn.
 const palms:T.Matrix4[]=[],shrubs:T.Matrix4[]=[],trees:T.Matrix4[]=[],ferns:T.Matrix4[]=[],broad:T.Matrix4[]=[],tuft:[number,number,number,number][]=[];
 for(let i=0;i<128;i++){const u=.9+8.4*((i*.61803)%1),s=i%2?1:-1,k=CUT+.03+(1-CUT)*.72*noise(i*1.9,3,5),p=slice(u,s,k);if(tall(u)<1.4)continue;const f=.5+.7*noise(i,7,7);if(u>7.4&&i%3===0&&trees.length<5&&s<0)trees.push(spot(p[0],p[1]-.2,p[2],.34+.12*noise(i,1,1),i));shrubs.push(spot(p[0],p[1]-.22*f,p[2],[f,f*.75,f],i*2.3));}
 for(let i=0;i<150;i++){const u=.6+8.6*((i*.61803+.3)%1),s=i%3?1:-1,p=slice(u,s,CUT+.02+.2*noise(i*1.3,2,2));tuft.push([p[0],p[2],.35+.35*noise(i,4,4),p[1]-.04]);}
 for(const [x,z,k,l] of [[-16.4,20.6,.95,.09],[23.4,21.4,1,-.07],[27.6,17.4,.85,.05]] as const)palms.push(spot(x,land(x,z)-.12,z,k,x*1.3,l,.04));
 for(const [x,z,i] of strewn(330,R-.7,(x,z)=>bay(x,z)>1.26&&road(x,z)>1.7&&!(Math.abs(x+4.6)<1.9&&z<33&&z>26)&&Math.hypot(x-8.4,z-21.8)>2.2&&Math.hypot(x-13.6,z-20.8)>2.2)){let near=99;for(let u=0;u<=N;u+=.25){const q=at(u);near=Math.min(near,Math.hypot(x-q.x,z-q.z)-wide(u));}if(near<.7)continue;const y=land(x,z)-.05,q=noise(x*.22+4,1,z*.22);if(i%3===0&&q>.45&&(z<18||Math.abs(x)>9))(i%2?shrubs:broad).push(spot(x,y,z,.6+.7*noise(i,4,1),i*1.7));else tuft.push([x,z,.2+.25*noise(i,2,8),y]);}
 plants(g,{palms,trees,shrubs,ferns,broad});g.add(tufts(tuft,.25));
 return {group:g,tick:t=>{lake.tick(t);foam.time.value=t;}};}
