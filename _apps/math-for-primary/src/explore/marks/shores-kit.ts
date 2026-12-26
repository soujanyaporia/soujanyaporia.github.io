import * as T from 'three';
import type {V3} from '../mason';
import {crafted,Mason,TAU} from './homes-parts';
import {rough,turned} from './turned';

/** Parts shared by the landmarks of the beach, Dubai and the harbour in this round. Measures are metres; the front looks to +z. */
const rgb=(v:string)=>{const q=new T.Color(v);return `vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`;};
export const spot=(x:number,y:number,z:number,s:number|V3=1,turn=0,tilt=0,roll=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(tilt,turn,roll,'YXZ')),typeof s==='number'?new T.Vector3(s,s,s):new T.Vector3(...s));
export const dice=(seed:number)=>{let a=seed*2654435761>>>0;return()=>{a=a+0x6d2b79f5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
export function many(g:T.Group,geo:T.BufferGeometry,m:T.Material,l:T.Matrix4[],shade=true){const o=new T.InstancedMesh(geo,m,l.length);l.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=shade;o.receiveShadow=true;o.computeBoundingSphere();g.add(o);return o;}
export const smooth=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};

/** Beach sand: fine grains, patches of wind ripples that bend and wander, lumps and footprints where people walk, flecks of shell and dark grains. `trod` (GLSL of vec2 q in metres, 0 to 1) marks busier lanes. */
export const beachSand=(color='#e6d0a2',trod='0.',wet='0.')=>crafted(`beachsand${color}${trod}${wet}`,`vec2 q=vOwn.xz;float w=max(length(fwidth(q)),1e-5),near=1.-smoothstep(.003,.02,w),mid=1.-smoothstep(.02,.14,w),t=clamp(${trod},0.,1.);
 float bend=fb3(vec3(q*.21,4.))*3.6+n3(vec3(q*1.1,9.))*.45,r=sin((q.x*.6+q.y*.8+bend)*61.)*.5+.5,calm=smoothstep(.38,.7,n3(vec3(q*.16,8.)))*(1.-t),crest=r*r*calm*(.5+.5*n3(vec3(q*.45,2.)));
 vec2 cc=floor(q/.62),fq=fract(q/.62)*.62-.31-(vec2(h1(cc+2.),h1(cc+5.))-.5)*.16;float an=h1(cc+11.)*6.283;fq=vec2(cos(an)*fq.x-sin(an)*fq.y,sin(an)*fq.x+cos(an)*fq.y);vec2 f=fq/vec2(.045,.1);float fp=min(length(vec2(f.x,(f.y-.35)*.8)),length(vec2(f.x*1.1,(f.y+.6)*1.3))),walked=step(.68-t*.4,h1(cc+17.))*(1.-calm)*(.6+.4*h1(cc+23.)),dent=walked*(1.-smoothstep(.6,1.,fp)),lip=walked*smoothstep(.9,1.1,fp)*(1.-smoothstep(1.1,1.5,fp));
 c=${rgb(color)}*(.86+.15*n3(vec3(q*.8,1.))+.07*n3(vec3(q*5.,2.)));c*=1.-.04*crest*mid;c*=1.-.035*dent*mid;c=mix(c,c*vec3(.93,.92,.9),t*.4);
 float gr=h1(floor(q*250.));c*=1.+(gr-.5)*.3*near;c=mix(c,vec3(.3,.27,.24),step(.978,h1(floor(q*170.)+3.))*near*.65);c=mix(c,vec3(.97,.95,.9),step(.993,h1(floor(q*38.)+7.))*mid*.8);
 float wt=clamp(${wet},0.,1.);c=mix(c,c*vec3(.66,.64,.62),wt);ro=mix(.97,.55,wt);bump=(crest*.005-dent*.009+lip*.003)*mid*(1.-wt)+(gr-.5)*.0012*near+(n3(vec3(q*2.6,6.))*.012+n3(vec3(q*7.,3.))*.004*(1.-calm))*mid;`);

/** Netting: a square mesh of cord, `cell` metres wide, drawn so the holes are see-through. */
export function netting(cell=.1,color='#ece8dc',cord=.16){const n=64,cv=document.createElement('canvas');cv.width=cv.height=n;const c=cv.getContext('2d')!;c.clearRect(0,0,n,n);c.fillStyle='#fff';const k=Math.max(2,Math.round(n*cord));c.fillRect(0,0,n,k);c.fillRect(0,0,k,n);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/cell,1/cell);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 return new T.MeshStandardMaterial({color,alphaMap:t,alphaTest:.45,transparent:false,side:T.DoubleSide,roughness:.9});}

/** A beach parasol, `H` high under the rim, with `n` panels of canvas sagging between the ribs and a scalloped valance; frame of ribs, stretchers and pole. */
export function parasol(R=1.15,H=2.15,n=8){const cloth=new Mason(),frame=new Mason(),N=n*4,rows=7,apex=H+.34,f=(j:number)=>Math.sin((j%4)/4*Math.PI);
 const at=(k:number,j:number):V3=>{const a=j/N*TAU,r=R*k*(1-.025*f(j)),y=H+(apex-H)*(1-k)**1.15-.075*f(j)*k*(1-k)*3.2-.02*f(j)*k;return [Math.cos(a)*r,y,Math.sin(a)*r];};
 cloth.sheet(rows,N,(i,j)=>at(1-i/rows,j),(i,j)=>[j/4,i/rows*R]);
 cloth.sheet(1,N,(i,j)=>{const p=at(1,j),a=j/N*TAU,d=i?0:.08+.05*f(j);return [Math.cos(a)*R*1.003,p[1]-d,Math.sin(a)*R*1.003];},(i,j)=>[j/4,i*.13]);
 frame.rod([0,-.35,0],[0,apex+.05,0],.021,8);frame.rod([0,apex+.03,0],[0,apex+.14,0],.03,8,.008,true);frame.rod([0,H-.62,0],[0,H-.5,0],.032,8);frame.rod([0,1.05,0],[0,1.13,0],.03,8);
 for(let e=0;e<n;e++){const j=e*4;let l:V3=[0,apex-.03,0];for(let i=1;i<=4;i++){const p=at(i/4,j),q:V3=[p[0],p[1]-.018,p[2]];frame.rod(l,q,.007,4);l=q;}const m=at(.55,j);frame.rod([0,H-.56,0],[m[0],m[1]-.03,m[2]],.006,4);}
 return {cloth:cloth.mesh(new T.Material()).geometry,frame:frame.mesh(new T.Material()).geometry};}

/** A sun lounger of white tubes with a bed of slats; its head end is raised. 1.95 m long along z, head at -z. */
export function lounger(){const tube=new Mason(),slat=new Mason(),y=.34,L=1.95,W=.64,back=.62,lift=.62,bend=(k:number):V3=>{const z=-L/2+back;return k>=0?[0,y,z+k]:[0,y+Math.sin(lift)*-k,z+Math.cos(lift)*k];};
 for(const e of [-1,1]){const x=e*W/2,pts=[-back,0,.5,L-back-.02].map(k=>{const p=bend(k);return [x,p[1],p[2]] as V3;});for(let i=1;i<pts.length;i++)tube.rod(pts[i-1],pts[i],.016,6);
  for(const z of [-L/2+back+.08,L/2-.12])tube.rod([x,.02,z],[x,y,z],.015,6);tube.box(x,.012,-L/2+back+.08,.06,.024,.08);tube.box(x,.012,L/2-.12,.06,.024,.08);
  {const p=bend(-back*.45);tube.rod([x,y,p[2]+.18],[x,p[1],p[2]],.012,5);}}
 for(const z of [-L/2+back+.08,L/2-.12])tube.rod([-W/2,y-.05,z],[W/2,y-.05,z],.013,5);
 for(let i=0;i<20;i++){const k=-back+.04+i*(L-.1)/20,p=bend(k),l=k<0?lift:0;/* The slats of the raised head lie along its slope. */cuboid(slat,[0,p[1]+.02*Math.cos(l),p[2]+.02*Math.sin(l)],[(W-.05)/2,0,0],[0,.009*Math.cos(l),.009*Math.sin(l)],[0,-.035*Math.sin(l),.035*Math.cos(l)]);}
 return {tube:tube.mesh(new T.Material()).geometry,slat:slat.mesh(new T.Material()).geometry};}

/** A towel laid flat, 0.9 by 1.7 m, with stripes across it every `stripe` metres of the first texture measure. */
export function towel(stripe=.22){const m=new Mason(),w=.9,l=1.7,r=dice(3),hy=Array.from({length:7},()=>.006+r()*.01);for(let i=0;i<6;i++){const z0=-l/2+i*l/6,z1=z0+l/6,y1=hy[i],y0=hy[i+1];m.quad([-w/2,y0,z1],[w/2,y0,z1],[w/2,y1,z0],[-w/2,y1,z0],[0,(l-(z1+l/2))/stripe,w/stripe,(l-(z0+l/2))/stripe]);}return m.mesh(new T.Material()).geometry;}

/** A deck of boards across a straight way from (x0,z0) to (x1,z1), `w` wide, its top at `y`: boards, two stringers, joists, posts down to the ground, a fascia board. */
export function walk(deck:Mason,beam:Mason,x0:number,z0:number,x1:number,z1:number,w:number,y:number,ground:(x:number,z:number)=>number,post=1.9){const L=Math.hypot(x1-x0,z1-z0),t=Math.atan2(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2,c=Math.cos(t),s=Math.sin(t),P=(u:number,v:number)=>[cx+u*c+v*s,cz-u*s+v*c] as [number,number];
 deck.box(cx,y-.025,cz,w,.05,L,t,'u');for(const e of [-1,1]){const [a,b]=P(e*(w/2+.015),0);beam.box(a,y-.13,b,.03,.22,L,t);const [p,q]=P(e*(w/2-.12),0);beam.box(p,y-.15,q,.07,.2,L,t,'t');}
 const n=Math.max(1,Math.round(L/post));for(let i=0;i<=n;i++){const v=-L/2+L*i/n;for(const e of [-1,1]){const [a,b]=P(e*(w/2-.12),v),g=ground(a,b);if(y-.25>g-.1)beam.box(a,(y-.25+g-.25)/2,b,.12,y-g,.12,t,'u');}const [a,b]=P(0,v);beam.box(a,y-.1,b,w-.1,.12,.07,t,'t');}}

/** A block from its middle and three half-axes that run like x, y and z (right-handed). */
export function cuboid(m:Mason,c:V3,X:V3,Y:V3,Z:V3,skip=''){const q=(a:number,b:number,e:number):V3=>[c[0]+a*X[0]+b*Y[0]+e*Z[0],c[1]+a*X[1]+b*Y[1]+e*Z[1],c[2]+a*X[2]+b*Y[2]+e*Z[2]];
 if(!skip.includes('f'))m.quad(q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1));if(!skip.includes('b'))m.quad(q(1,-1,-1),q(-1,-1,-1),q(-1,1,-1),q(1,1,-1));if(!skip.includes('r'))m.quad(q(1,-1,1),q(1,-1,-1),q(1,1,-1),q(1,1,1));if(!skip.includes('l'))m.quad(q(-1,-1,-1),q(-1,-1,1),q(-1,1,1),q(-1,1,-1));if(!skip.includes('t'))m.quad(q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1));if(!skip.includes('u'))m.quad(q(-1,-1,-1),q(1,-1,-1),q(1,-1,1),q(-1,-1,1));return m;}
/** A plank or bar from point a to point b, `w` wide and `h` high; it stays upright when it slopes. */
export const bar=(m:Mason,a:V3,b:V3,w:number,h:number,skip='')=>{const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1e-6,u:V3=[dz/l*w/2,0,-dx/l*w/2];return cuboid(m,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],u,[0,h/2,0],[dx/2,(b[1]-a[1])/2,dz/2],skip);};
/** A timber railing along points: square posts with caps, a broad hand rail and two lower rails. */
export function timberRail(m:Mason,p:[number,number][],y:number|((x:number,z:number)=>number),high=1,gap=1.8){const Y=(x:number,z:number)=>typeof y==='number'?y:y(x,z);for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],L=Math.hypot(c-a,d-b),t=Math.atan2(c-a,d-b),n=Math.max(1,Math.round(L/gap));
  for(let e=i>1?1:0;e<=n;e++){const x=a+(c-a)*e/n,z=b+(d-b)*e/n;m.box(x,Y(x,z)+high/2-.02,z,.09,high+.04,.09,t);m.box(x,Y(x,z)+high+.035,z,.12,.03,.12,t);}
  for(const [h,hw,hh] of [[high-.02,.14,.045],[high*.6,.05,.08],[high*.25,.05,.08]] as const)bar(m,[a,Y(a,b)+h,b],[c,Y(c,d)+h,d],hw,hh);}}

/** Shakes every point of a shape a little, the same way wherever two faces meet, so it looks made by hand; then the light is worked out again. */
export function sculpt(geo:T.BufferGeometry,amp:number,size=.7){const p=geo.attributes.position,n=geo.attributes.normal,old=Float32Array.from(n.array as Float32Array);for(let i=0;i<p.count;i++){const x=p.getX(i)/size,y=p.getY(i)/size,z=p.getZ(i)/size;p.setXYZ(i,p.getX(i)+amp*rough(x,y,z,3),p.getY(i)+amp*.5*rough(x+31,y,z,3),p.getZ(i)+amp*rough(x,y+17,z,3));}
 geo.computeVertexNormals();for(let i=0;i<n.count;i++)if(!(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.5))n.setXYZ(i,old[i*3],old[i*3+1],old[i*3+2]);geo.computeBoundingSphere();return geo;}
/** Packed wet sand as sculptors use it: darker and wetter low down, a dry pale crust above; with `bricks` the faces are carved into courses. */
export const packed=(bricks=false,color='#d6bd8a')=>crafted(`packed${bricks}${color}`,`float y=vOwn.y,g=fb3(vOwn*1.6),f=fb3(vOwn*7.);c=mix(${rgb(color)}*vec3(.8,.77,.72),${rgb(color)}*1.05,smoothstep(.4,2.6,y+g*.8));c*=.9+.14*f;float wv=max(max(px.x,px.y),1e-5),near=1.-smoothstep(.004,.03,wv);
 float j=0.;${bricks?`float H=.2,L=.4,row=floor(vAt.y/H),u=vAt.x+mod(row,2.)*L*.5+h1(vec2(row,4.))*.07;vec2 e=vec2(min(fract(u/L),1.-fract(u/L))*L,min(fract(vAt.y/H),1.-fract(vAt.y/H))*H);float m=min(e.x,e.y)+(n3(vOwn*22.)-.5)*.008;j=(1.-smoothstep(.006,.014+wv,m))*clamp(.03/wv,0.,1.);c*=1.-.32*j;`:''}
 float cr=h1(floor(vAt*180.));c*=1.+(cr-.5)*.22*near;ro=.93;bump=-j*.01+f*.006+(cr-.5)*.0015*near+n3(vOwn*3.)*.01;`);
/** A drip-castle spire: blobs of wet sand let fall one on another, from radius `r` at height `y` up to a point `h` higher. */
export const drip=(r:number,y:number,h:number,n=9):[number,number][]=>{const l:[number,number][]=[[r,y]];for(let i=0;i<n;i++){const k=(i+1)/n,q=r*(1-k)**.9;l.push([q*1.28+.02,y+h*(k-.5/n)],[q*.86,y+h*k]);}l.push([0,y+h+.04]);return l;};
/** Boards that stand upright on a wall frame (`at(u,y,o)` as in `side`): the first texture measure runs up them. */
export const upright=(m:Mason,at:(u:number,y:number,o?:number)=>V3,u0:number,u1:number,y0:number,y1:number,o=0)=>m.quad(at(u1,y0,o),at(u1,y1,o),at(u0,y1,o),at(u0,y0,o),[y0,-u1,y1,-u0]);
/** Corrugated sheet metal: waves `pitch` apart along the first texture measure, galvanised grey with rust that runs down from the laps. */
export const corrugated=(color='#a9b0b3',pitch=.076,rust=.35)=>crafted(`corr${color}${pitch}${rust}`,`float k=vAt.x/${pitch.toFixed(3)}*6.2832,w=max(fwidth(k),1e-4),s=sin(k)*clamp(1.6/w,0.,1.);c=${rgb(color)}*(.86+.08*s+.12*fb3(vOwn*1.3));float lap=smoothstep(.0,.4,fract(vAt.y/2.4)),r=smoothstep(.55,.85,fb3(vec3(vAt.x*3.,vAt.y*.4,1.))+(1.-lap)*.3);c=mix(c,vec3(.42,.24,.12),r*${rust.toFixed(2)});ro=mix(.42,.9,r);bump=sin(k)*.012*clamp(1.6/w,0.,1.);`,{metal:.55});
/** A surfboard lying along z, nose at +z: an outline, a rocker, a domed deck and soft rails, three fins under the tail. `round` gives a longboard nose. */
export function surfboard(L=2.1,W=.52,t=.065,round=0){const m=new Mason(),nu=28,nv=20,out=(k:number)=>{const s=k*2-1;return Math.max(.002,(round?Math.sqrt(Math.max(0,1-Math.abs(s)**(2.6+round*2))):(s>0?Math.sqrt(Math.max(0,1-s**1.9)):(1-(-s)**3.2)**.8*.96+.04*(1+s))));};
 m.sheet(nu,nv,(i,j)=>{const k=i/nu,z=(k-.5)*L,w=W/2*out(k),a=-j/nv*TAU,th=t*(.55+.45*out(k)),y=.05*((k-.5)*2)**4*(k>.5?2.2:1)+(Math.sin(a)>0?th*.5*Math.sin(a)**.7:th*.32*Math.sin(a));return [Math.cos(a)*w*(1-.08*Math.max(0,Math.sin(a))),y,z];},(i,j)=>[i/nu,j/nv]);
 for(const [x,z,h] of [[0,-L/2+.1,.12],[-.17,-L/2+.3,.11],[.17,-L/2+.3,.11]] as const){m.box(x,-t*.32-h/2,z,.012,h,.11,x*.6);}return m.mesh(new T.Material()).geometry;}
/** Gel coat over foam: the copy's own colour on the rails and bottom, a paler deck, a thin stringer down the middle. */
export const gelcoat=()=>{const m=crafted('gelcoat',`float v=vAt.y,deck=smoothstep(.56,.6,v)*smoothstep(.94,.9,v),str=1.-smoothstep(.003,.006,abs(v-.75));c=mix(c,mix(c,vec3(.95,.94,.9),.7),deck);c=mix(c,vec3(.45,.33,.2),str*deck);ro=.2+.15*deck;`,{env:1.1});m.vertexColors=false;return m;};
/** A smooth surface through a grid of points whose face is turned towards `dir` (checked in its middle). */
export function sheetToward(m:Mason,nu:number,nv:number,at:(i:number,j:number)=>V3,uv:(i:number,j:number)=>[number,number],dir:V3){const i=Math.floor(nu/2),j=Math.floor(nv/2),a=at(i+1,j),b=at(i-1,j),c=at(i,j+1),d=at(i,j-1),u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];return m.sheet(nu,nv,at,uv,n[0]*dir[0]+n[1]*dir[1]+n[2]*dir[2]<0);}
/** Lime plaster over coral stone: soft and cloudy, dust at the foot, and here and there the plaster has fallen to show the stones. */
export const plaster=(color='#dcc7a3',bare=.25)=>crafted(`plaster${color}${bare}`,`float a=fb3(vOwn*.9),b=fb3(vOwn*4.),y=vOwn.y;c=${rgb(color)}*(.88+.14*a+.06*b);c*=mix(.82,1.,smoothstep(0.,1.2,y));
 float hv=fb3(vOwn*.55+3.)+b*.08,hole=clamp(smoothstep(.62,.66,hv)*${bare.toFixed(2)}*4.,0.,1.),rim=clamp((smoothstep(.57,.62,hv)-hole)*${bare.toFixed(2)}*4.,0.,1.);vec2 s=vAt/vec2(.42,.23)+vec2(n3(vOwn*2.1),n3(vOwn*1.7+4.))*.35;float row=floor(s.y);s.x+=mod(row,2.)*.5+h1(vec2(row,2.))*.3;vec2 e=min(fract(s),1.-fract(s))*vec2(.42,.23);float j=1.-smoothstep(.008,.025,min(e.x,e.y)+(n3(vOwn*12.)-.5)*.01);vec3 coral=mix(vec3(.19,.145,.095)*(.7+.6*h1(floor(s)))*(.75+.5*n3(vOwn*26.)),${rgb(color)}*.72,j);c*=1.-.18*rim;c=mix(c,coral,hole);
 c*=1.-.07*smoothstep(.5,.9,n3(vec3(vOwn.x*3.,vOwn.y*.4,vOwn.z*3.)));ro=.92;bump=b*.004-hole*(.012+j*.01)+n3(vOwn*25.)*.0015;`);
/** Woven goat hair, nearly black, in strips; with `sadu` the strips carry the red and white pattern of the desert. */
export const woven=(sadu=false)=>crafted(`woven${sadu}`,`float st=fract(vAt.x/.62),w=max(fwidth(vAt.x),1e-4),seam=1.-smoothstep(.0,.02+w*2.,min(st,1.-st));float th=n3(vec3(vAt*vec2(60.,8.),1.));c=vec3(.055,.046,.04)*(.85+.3*th);c*=1.-.35*seam;c=mix(c,vec3(.32,.27,.2),smoothstep(.62,.8,n3(vec3(vAt*.6,4.)))*.4);
 ${sadu?`{vec2 p=vAt/vec2(.24,.24);float band=floor(p.y),f=fract(p.y),x=fract(p.x+band*.5),tri=step(abs(x-.5)*2.,f),dia=step(abs(x-.5)+abs(f-.5),.32);vec3 k=mod(band,3.)<1.?vec3(.62,.1,.07):mod(band,3.)<2.?vec3(.9,.86,.78):vec3(.12,.1,.09);c=mix(mix(k,vec3(.9,.86,.78)*(1.-step(1.5,mod(band,3.))*.8),tri),vec3(.85,.6,.2),dia*.8)*(.86+.2*th);}`:''}ro=.95;bump=th*.003-seam*.004;`,{side:T.DoubleSide});
/** A rug: a red field, a border of bands and a row of diamonds, knotted pile that catches the light. uv runs 0 to 1 over it. */
export const rug=(field='#8c1c1a',other='#1d2c4a')=>crafted(`rug${field}${other}`,`vec2 p=vAt,e=min(p,1.-p);float bd=step(min(e.x,e.y),.09),bd2=step(min(e.x,e.y),.05)-step(min(e.x,e.y),.035);vec2 q=fract(p*vec2(3.,5.))-.5;float dia=step(abs(q.x)+abs(q.y),.32)-step(abs(q.x)+abs(q.y),.2);c=mix(${rgb(field)},${rgb(other)},bd);c=mix(c,vec3(.88,.8,.6),max(bd2,dia*(1.-bd)));c=mix(c,vec3(.85,.58,.2),step(abs(q.x)+abs(q.y),.08)*(1.-bd));float pile=n3(vec3(vOwn.xz*400.,1.));c*=.82+.25*pile;ro=1.;bump=pile*.002;`);
/** Fronds of the date palm, laid side by side as a roof or a fence: a picture of leaflets along the first texture measure. */
export const fronds=()=>crafted('fronds',`vec2 p=vAt*vec2(1.,6.);float row=floor(p.y),f=fract(p.y),x=vAt.x+h1(vec2(row,1.))*3.;float leaf=abs(fract(x*9.+f*1.6)-.5),line=smoothstep(.06,.0,abs(f-.5))*.6;c=mix(vec3(.56,.44,.27),vec3(.36,.27,.16),smoothstep(.35,.5,leaf))*(.8+.35*h1(vec2(row,floor(x*9.))));c=mix(c,vec3(.3,.24,.15),line);ro=.95;bump=-smoothstep(.3,.5,leaf)*.01+line*.004;`,{side:T.DoubleSide});
/** A wind tower on a roof: a shaft, a head open on all four sides in tall slots between ribs, a parapet with pointed merlons, and the poles that tie it. `y` is its foot. */
export function windTower(m:{wall:Mason;dark:Mason;wood:Mason},x:number,z:number,y:number,w=2.4,h=5.2){const {wall,dark,wood}=m,y1=y+h*.42,y2=y+h*.9,top=y+h;wall.box(x,(y+y1)/2,z,w*.9,y1-y,w*.9,0,'u');wall.box(x,y1+.08,z,w+.12,.16,w+.12);
 for(let s=0;s<4;s++){const t=s*Math.PI/2,c=Math.cos(t),n=Math.sin(t),P=(u:number,o:number):[number,number]=>[x+u*c+o*n,z-u*n+o*c];for(let i=0;i<=3;i++){const u=-w/2+.09+i*(w-.18)/3,[a,b]=P(u,w/2-.09);wall.box(a,(y1+y2)/2+.08,b,.18,y2-y1,.18,t);}
  for(let i=0;i<3;i++){const u=-w/2+.09+(i+.5)*(w-.18)/3,[a,b]=P(u,w/2-.25);dark.box(a,(y1+y2)/2+.08,b,(w-.18)/3-.16,y2-y1-.1,.04,t);}
  const [a,b]=P(0,w/2-.02);wall.box(a,y2+.12,b,w+.04,.24,.2,t);const [p,q]=P(0,w/2-.02);wall.box(p,top-.14,q,w+.1,.12,.22,t);for(let i=0;i<5;i++){const u=-w/2+.2+i*(w-.4)/4,[e,f]=P(u,w/2-.02);merlon(wall,e,top-.08,f,.2,.36,t);}}
 wall.box(x,(y2+top)/2,z,w-.1,top-y2-.12,w-.1,0,'u');dark.box(x,(y1+y2)/2,z,.1,y2-y1-.1,w-.3);dark.box(x,(y1+y2)/2,z,w-.3,y2-y1-.1,.1);
 for(const hh of [y1-.35,y2+.35])for(const d of [0,1]){const L=w+.7;wood.rod(d?[x-L/2,hh,z+.2]:[x+.2,hh,z-L/2],d?[x+L/2,hh,z+.2]:[x+.2,hh,z+L/2],.045,6);}return top;}
/** A pointed merlon as on the old forts of the Gulf: a small block with a stepped, pointed head. */
export function merlon(m:Mason,x:number,y:number,z:number,w:number,h:number,t=0){m.box(x,y+h*.3,z,w,h*.6,w*.8,t,'u');m.box(x,y+h*.66,z,w*.7,h*.14,w*.56,t,'u');const c=Math.cos(t),s=Math.sin(t),q=(a:number,b:number,e:number):V3=>[x+a*c+e*s,y+b,z-a*s+e*c],k=w*.35,d=w*.28,top=q(0,h,0),A=q(-k,h*.73,d),B=q(k,h*.73,d),C=q(k,h*.73,-d),D=q(-k,h*.73,-d);m.quad(A,B,top,top);m.quad(B,C,top,top);m.quad(C,D,top,top);m.quad(D,A,top,top);return m;}
/** A coffee pot of brass with its long beak and lid, `s` metres high. */
export function dallah(m:Mason,x:number,y:number,z:number,s=.3,t=0){turned(m,[[.0,y],[.2*s,y],[.24*s,y+.06*s],[.26*s,y+.3*s],[.14*s,y+.48*s],[.1*s,y+.58*s],[.16*s,y+.62*s],[.14*s,y+.7*s],[.05*s,y+.86*s],[.02*s,y+s],[0,y+s*1.04]],{x,z,sides:16,soft:true});const c=Math.cos(t),n=Math.sin(t),P=(a:number,h:number):V3=>[x+a*c*s,y+h*s,z-a*n*s];m.rod(P(.2,.25),P(.45,.62),.035*s,6,.02*s);m.rod(P(.45,.62),P(.58,.66),.02*s,6,.012*s);m.rod(P(-.25,.5),P(-.36,.4),.015*s,5);m.rod(P(-.36,.4),P(-.24,.12),.015*s,5);return m;}
/** A pointed arch over an opening in a wall frame (`at` as in `side`): the masonry above the curve up to `top`, and the curved underside `deep` into the wall. */
export function pointed(m:Mason,at:(u:number,y:number,o?:number)=>V3,u0:number,u1:number,spring:number,rise:number,top:number,deep:number,o=0,n=10){const W=u1-u0,s=rise/(W*.866),P=(k:number):[number,number]=>{if(k<=.5){const t=Math.PI-k*2*Math.PI/3;return [u1+W*Math.cos(t),spring+W*Math.sin(t)*s];}const t=(1-k)*2*Math.PI/3;return [u0+W*Math.cos(t),spring+W*Math.sin(t)*s];};
 for(let i=0;i<n*2;i++){const [a,p]=P(i/(n*2)),[b,q]=P((i+1)/(n*2));if(top-p>1e-4||top-q>1e-4)m.quad(at(a,p,o),at(b,q,o),at(b,top,o),at(a,top,o),[a,p,b,top]);if(deep>0)m.quad(at(a,p,o-deep),at(b,q,o-deep),at(b,q,o),at(a,p,o),[a,0,b,deep]);}return P;}
/** The inside of a box-shaped room behind a wall frame (`at` as in `side`): two sides, a back, a ceiling and a floor, all facing in. */
export function room(m:Mason,at:(u:number,y:number,o?:number)=>V3,u0:number,u1:number,y0:number,y1:number,o0:number,o1:number,skip=''){if(!skip.includes('l'))m.quad(at(u0,y0,o0),at(u0,y0,o1),at(u0,y1,o1),at(u0,y1,o0));if(!skip.includes('r'))m.quad(at(u1,y0,o1),at(u1,y0,o0),at(u1,y1,o0),at(u1,y1,o1));if(!skip.includes('b'))m.quad(at(u0,y0,o1),at(u1,y0,o1),at(u1,y1,o1),at(u0,y1,o1));if(!skip.includes('t'))m.quad(at(u0,y1,o1),at(u1,y1,o1),at(u1,y1,o0),at(u0,y1,o0));if(!skip.includes('u'))m.quad(at(u0,y0,o0),at(u1,y0,o0),at(u1,y0,o1),at(u0,y0,o1));return m;}
