import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {cabin} from './cabin';

/**
 * Trams and metro trains, written from scratch at their real size: a lofted body with a rounded nose and openings for the bogies,
 * glass with the inside and its passengers behind it, doors with seals, lamps and destination signs that light at night, and on the
 * roof the fairings, the cooling and the pantograph that touches the wire. Bogies and bellows are pieces of their own, so that they
 * follow the rails round a bend. Everything of one kind shares one painted sheet and one material: small parts take their colour from
 * swatches on that sheet. Paint that is pure white on the sheet takes the colour of the line.
 */
export type Stock='tram'|'metro';
type V3=[number,number,number];type P2=[number,number];
const sm=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
interface Mod {len:number;nose:boolean;arches:number[];band:0|1;x0:number;bogies:number[]}
interface Kind {prof:P2[];waist:number;cant:number;p:number;nose:(y:number)=>number;px:number;arch:[number,number];floors:[number,number][];inner:number;mods:Record<string,Mod>;sign:[number,number,number,number];swatch:[number,number,number];/** Where the bellows start and end, up the side. */joint:[number,number];gap:number;order:string[];wheel:number}
const W=1.325;
export const KINDS:Record<Stock,Kind>={
 // A modern low-floor tram of five modules: cab, suspended module with doors, centre module on a bogie with the pantograph, and back.
 tram:{prof:[[0,.3],[.9,.3],[1.17,.305],[1.25,.33],[1.29,.39],[1.305,.52],[1.316,.75],[1.325,.98],[1.325,1.06],[1.318,1.5],[1.306,2],[1.293,2.38],[1.283,2.52],[1.266,2.64],[1.228,2.745],[1.145,2.835],[.99,2.905],[.72,2.948],[.37,2.968],[0,2.975]],waist:.98,cant:2.64,p:2.5,
  nose:y=>1.15-.1*(1-sm(.3,.55,y))-.32*sm(1.1,2.62,y)-.45*sm(2.55,2.975,y)**1.5,px:186,arch:[.68,1.22],floors:[[.36,2.42]],inner:7.9,
  mods:{A:{len:7.6,nose:true,arches:[-1.9],band:0,x0:0,bogies:[-1.9]},S:{len:5.4,nose:false,arches:[],band:1,x0:0,bogies:[]},C:{len:5,nose:false,arches:[0],band:1,x0:1024,bogies:[0]}},sign:[1604,232,440,44],swatch:[1604,8,13],joint:[.36,2.86],gap:.5,order:['A','S','C','S','A'],wheel:.3},
 // A light metro of four cars: a cab at each end, high floors level with the platform, two pairs of doors a side.
 metro:{prof:[[0,.98],[.9,.98],[1.16,.985],[1.245,1.01],[1.288,1.07],[1.31,1.2],[1.322,1.45],[1.325,1.8],[1.325,1.95],[1.318,2.4],[1.305,2.85],[1.29,3.02],[1.268,3.14],[1.225,3.25],[1.14,3.345],[.98,3.415],[.7,3.455],[.36,3.472],[0,3.478]],waist:1.8,cant:3.14,p:2.3,
  nose:y=>1.75-.25*(1-sm(.98,1.4,y))-.62*sm(1.95,3.12,y)-.55*sm(3,3.478,y)**1.5,px:146,arch:[1,1],floors:[[1.12,3.15]],inner:7,
  mods:{K:{len:12.6,nose:true,arches:[],band:0,x0:0,bogies:[3.85,-4.35]},M:{len:11.8,nose:false,arches:[],band:1,x0:0,bogies:[4.25,-4.25]}},sign:[1746,860,296,44],swatch:[1746,524,9],joint:[1.02,3.36],gap:.7,order:['K','M','M','K'],wheel:.42}};
/** The swatches: colour, roughness, metalness, and which light it gives (red channel: headlamp, green: tail lamp, blue: always). */
const SWATCH:Record<string,[string,number,number,string?]>={paint:['#ffffff',.32,.3],black:['#0b0c0d',.2,.1],dark:['#2b2f33',.55,.25],mid:['#5d646b',.45,.45],light:['#b8bec3',.45,.3],steel:['#9aa2a9',.3,.85],chrome:['#e2e6e9',.22,1],rubber:['#151617',.85,0],head:['#f6f7f8',.3,0,'#ff0000'],tail:['#a10d0a',.3,0,'#00ff00'],amber:['#d9790f',.3,0],carbon:['#222222',.7,0],insul:['#6e3420',.25,0],signbg:['#060707',.3,0],wheel:['#6f767c',.35,.8],iron:['#3b4045',.5,.6],cover:['#d3d7da',.42,.15],green:['#2fd06a',.3,0,'#0000ff'],end:['#3a3f44',.6,.2],silver:['#dfe3e6',.3,.55],cream:['#d8cfa3',.6,0],hub:['#8c949b',.3,.9],led:['#fff3d6',.3,0,'#0000ff']};
const NAMES=Object.keys(SWATCH);
const SW=2048,SH=1024,ROW=512;
interface Look {c:string;r:number;m:number;g?:string}
const look=(c:string,r:number,m:number,g?:string):Look=>({c,r,m,g});
/** Three canvases painted together: colour, roughness and metalness, light. */
class Sheet{m:CanvasRenderingContext2D;s:CanvasRenderingContext2D;g:CanvasRenderingContext2D;
 constructor(){const mk=(w:number,h:number)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')!;};this.m=mk(SW,SH);this.s=mk(SW/2,SH/2);this.g=mk(SW/2,SH/2);this.s.scale(.5,.5);this.g.scale(.5,.5);}
 shape(path:(c:CanvasRenderingContext2D)=>void,o:Look){for(const [c,ink] of [[this.m,o.c],[this.s,`rgb(0,${Math.round(o.r*255)},${Math.round(o.m*255)})`],[this.g,o.g??'#000000']] as [CanvasRenderingContext2D,string][]){c.fillStyle=ink;c.beginPath();path(c);c.fill();}}
 rect(x:number,y:number,w:number,h:number,o:Look,r=0){if(w<=0||h<=0)return;this.shape(c=>r>0?c.roundRect(x,y,w,h,Math.min(r,w/2,h/2)):c.rect(x,y,w,h),o);}
 ring(x:number,y:number,r:number,o:Look){this.shape(c=>c.arc(x,y,r,0,Math.PI*2),o);}
 textures(){const t=(c:CanvasRenderingContext2D,colour:boolean)=>{const x=new T.CanvasTexture(c.canvas);x.anisotropy=8;x.wrapS=x.wrapT=T.ClampToEdgeWrapping;x.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace;return x;};return {map:t(this.m,true),shine:t(this.s,false),glow:t(this.g,false)};}
}
const PAINT=look('#ffffff',.32,.3),GLASS=look('#0a0c0e',.04,.59),FRIT=look('#0b0c0d',.2,.08),SEAL=look('#050606',.85,0),ROOF=look('#c3c8cc',.55,.2),SKIRT=look('#1d2023',.6,.2),SILVER=look('#d5d9dc',.25,.8),END=look('#3a3f44',.6,.2);
/** Where on the sheet one swatch lies, as texture coordinates. */
function swatch(K:Kind,name:string):P2{const i=NAMES.indexOf(name),[x,y,cols]=K.swatch;return [(x+(i%cols)*32+16)/SW,1-(y+Math.floor(i/cols)*32+16)/SH];}
/** Measures round the body: how far up the side and over the roof each point of the cross-section lies. */
const measured=new Map<Kind,ReturnType<typeof measure>>();
const measures=(K:Kind)=>{let m=measured.get(K);if(!m)measured.set(K,m=measure(K));return m;};
function measure(K:Kind){const g=[0];for(let j=1;j<K.prof.length;j++)g.push(g[j-1]+Math.hypot(K.prof[j][0]-K.prof[j-1][0],K.prof[j][1]-K.prof[j-1][1]));const jb=K.prof.findIndex(p=>p[0]>=W-.05),jc=K.prof.findIndex(p=>p[1]>=K.cant),gB=g[jb],gC=g[jc],gE=g[g.length-1];
 /** The row on the sheet of a point so far round: little room for the floor, most for the side, some for the roof. */
 const row=(q:number)=>q<=gB?ROW-1-10*q/gB:q<=gC?ROW-11-450*(q-gB)/(gC-gB):50-50*(q-gC)/(gE-gC);
 /** How far round a height on the side is. */
 const up=(y:number)=>{for(let j=1;j<K.prof.length;j++){const a=K.prof[j-1][1],b=K.prof[j][1];if(y<=b&&b>a)return g[j-1]+(g[j]-g[j-1])*Math.max(0,(y-a)/(b-a));}return gE;};
 /** Half the width at a height on the side. */
 const half=(y:number)=>{for(let j=1;j<K.prof.length;j++){const a=K.prof[j-1],b=K.prof[j];if(y<=b[1]&&b[1]>a[1])return a[0]+(b[0]-a[0])*Math.max(0,(y-a[1])/(b[1]-a[1]));}return 0;};
 return {g,row,up,half};}
/** The point on the nose of a cab at a width and a height, and which way the surface looks there. */
function noseAt(K:Kind,m:Mod,x:number,y:number):{p:V3;n:V3}{const {half}=measures(K),zF=noseFrom(K,m),S=(x:number,y:number):V3=>{const w=half(y)||1,k=Math.min(.9999,Math.abs(x)/w),t=Math.pow(1-Math.pow(k,K.p),1/K.p);return [x,y,zF+t*K.nose(y)];};
 const e=.01,a=S(x-e,y),b=S(x+e,y),c=S(x,y-e),d=S(x,y+e),u:V3=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v:V3=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],n:V3=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;return {p:S(x,y),n:[n[0]/l,n[1]/l,n[2]/l]};}
/** Where the straight body ends and the nose begins. */
const noseFrom=(K:Kind,m:Mod)=>m.len/2-Math.max(...K.prof.map(q=>K.nose(q[1])));

/** Geometry with a position, a direction, a place on the sheet and whether it is a sign. */
class Kit{p:number[]=[];n:number[]=[];u:number[]=[];s:number[]=[];i:number[]=[];
 get size(){return this.p.length/3;}
 vert(p:V3,n:V3,u:P2,s=0){this.p.push(...p);this.n.push(...n);this.u.push(...u);this.s.push(s);return this.size-1;}
 /** Any three.js shape, moved and turned, in one swatch. */
 put(g:T.BufferGeometry,m:T.Matrix4,uv:P2){const P=g.attributes.position,N=g.attributes.normal,o=this.size,nm=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm);if(v.lengthSq()<1e-12)v.set(0,1,0);v.normalize();this.n.push(v.x,v.y,v.z);this.u.push(uv[0],uv[1]);this.s.push(0);}if(g.index)for(const i of g.index.array)this.i.push(o+i);else for(let i=0;i<P.count;i++)this.i.push(o+i);g.dispose();return this;}
 geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('aSign',new T.Float32BufferAttribute(this.s,1));g.setIndex(this.size>65535?new T.Uint32BufferAttribute(this.i,1):new T.Uint16BufferAttribute(this.i,1));return g;}
}
const UPY=new T.Vector3(0,1,0),FWD=new T.Vector3(0,0,1);
const put=(x:number,y:number,z:number,q=new T.Quaternion(),k:V3=[1,1,1])=>new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(...k));
const facing=(n:V3)=>new T.Quaternion().setFromUnitVectors(FWD,new T.Vector3(...n).normalize());
/** Small parts in the swatches of one kind. */
class Parts{constructor(readonly k:Kit,readonly K:Kind){}
 box(x:number,y:number,z:number,w:number,h:number,d:number,s:string,r=0,q?:T.Quaternion){this.k.put(r>0?new RoundedBoxGeometry(w,h,d,r>=.05?2:1,Math.min(r,w/2-.001,h/2-.001,d/2-.001)):new T.BoxGeometry(w,h,d),put(x,y,z,q),swatch(this.K,s));return this;}
 rod(a:V3,b:V3,r:number,s:string,sides=8,r2=r){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length();if(l<1e-4)return this;this.k.put(new T.CylinderGeometry(r2,r,l,sides),new T.Matrix4().compose(A.clone().lerp(B,.5),new T.Quaternion().setFromUnitVectors(UPY,d.normalize()),new T.Vector3(1,1,1)),swatch(this.K,s));return this;}
 disc(x:number,y:number,z:number,r:number,deep:number,s:string,q:T.Quaternion,sides=16){this.k.put(new T.CylinderGeometry(r,r,deep,sides).rotateX(Math.PI/2),put(x,y,z,q),swatch(this.K,s));return this;}
 /** A thin band that lies on a surface, given by points and their directions, with texture rows for a sign. */
 band(bot:V3[],top:V3[],dirs:V3[],uv:(i:number,up:boolean)=>P2,sign=1){const o=this.k.size;for(let i=0;i<bot.length;i++){this.k.vert(bot[i],dirs[i],uv(i,false),sign);this.k.vert(top[i],dirs[i],uv(i,true),sign);}for(let i=0;i<bot.length-1;i++){const a=o+i*2,b=a+2;this.k.i.push(a,b,b+1,a,b+1,a+1);}return this;}
}

/** The body of one module: rings along its length, each the cross-section, pressed up over the bogies and drawn in at the nose. */
function body(K:Kind,m:Mod,k:Kit,coarse:boolean){const {g,row}=measures(K),P=coarse?K.prof.filter((_,j)=>j%2===0||j===K.prof.length-1):K.prof,G=coarse?g.filter((_,j)=>j%2===0||j===g.length-1):g,M=P.length-1,bottom=K.prof[0][1],[hi,half]=K.arch,zR=-m.len/2,zF=m.nose?noseFrom(K,m):m.len/2;
 // Rings along the straight body: evenly, and close together where the body rises over a bogie.
 const zs=new Set<number>();const step=coarse?2.6:.95;for(let z=zR;z<zF-.05;z+=step)zs.add(+z.toFixed(3));zs.add(zF);for(const c of m.arches)for(const d of coarse?[half+.22,half,0]:[half+.24,half+.17,half+.1,half+.04,half-.06,half/2,0])for(const e of [-1,1])if(c+e*d>zR&&c+e*d<zF)zs.add(+(c+e*d).toFixed(3));
 const arch=(z:number)=>Math.max(bottom,...m.arches.map(c=>bottom+(hi-bottom)*sm(half+.24,half,Math.abs(z-c))));
 const rings:{z:number;t:number;a:number}[]=[...zs].sort((a,b)=>a-b).map(z=>({z,t:-1,a:arch(z)}));if(m.nose)for(const t of coarse?[.25,.5,.72,.88,.97,1]:[.08,.18,.3,.42,.53,.63,.72,.8,.87,.925,.965,.99,1])rings.push({z:zF,t,a:bottom});
 const pt=(x0:number,y0:number,r:{z:number;t:number;a:number}):V3=>{let y=y0,x=x0,z=r.z;if(r.a>bottom&&y0<K.waist)y=r.a+(y0-bottom)*(K.waist-r.a)/(K.waist-bottom);if(r.t>=0){const q=Math.pow(1-Math.pow(r.t,K.p),1/K.p);x=x0*q;z=zF+r.t*K.nose(y0);}return [x,y,z];};
 // Round the ring: up the right side from the middle underneath, over the roof, down the left side.
 const J=2*M,grid:V3[][]=rings.map(r=>Array.from({length:J+1},(_,j)=>{const q=P[j<=M?j:J-j];return pt(j<=M?q[0]:-q[0],q[1],r);}));const U=grid.map(()=>new Array<number>(J+1).fill(0));for(let i=1;i<grid.length;i++)for(let j=0;j<=J;j++){const a=grid[i-1][j],b=grid[i][j];U[i][j]=U[i-1][j]+Math.hypot(b[0]-a[0],b[2]-a[2]);}
 const o=k.size,R=rings.length-1;let most=0;
 for(let i=0;i<=R;i++)for(let j=0;j<=J;j++){const c=grid[i],jl=j===0?J-1:j-1,jr=j===J?1:j+1,dj=[c[jr][0]-c[jl][0],c[jr][1]-c[jl][1],c[jr][2]-c[jl][2]];let n:V3=[0,0,0];for(const [p,q] of [[Math.min(R,i+1),Math.max(0,i-1)],[Math.min(R,i+2),Math.max(0,i-2)]]){const di=[grid[p][j][0]-grid[q][j][0],grid[p][j][1]-grid[q][j][1],grid[p][j][2]-grid[q][j][2]],x:V3=[dj[1]*di[2]-dj[2]*di[1],dj[2]*di[0]-dj[0]*di[2],dj[0]*di[1]-dj[1]*di[0]],l=Math.hypot(...x);if(l>1e-9){n=[x[0]/l,x[1]/l,x[2]/l];break;}}if(!n[0]&&!n[1]&&!n[2])n=[0,0,1];
  const X=m.x0+U[i][j]*K.px;most=Math.max(most,X-m.x0);k.vert(c[j],n,[Math.min(SW-2,X)/SW,1-(m.band*ROW+row(G[j<=M?j:J-j]))/SH]);}
 for(let i=0;i<R;i++)for(let j=0;j<J;j++){const a=o+i*(J+1)+j,b=a+J+1;k.i.push(a,a+1,b,b,a+1,b+1);}
 // The ends: a plate behind the bellows, and at the back of a cab.
 const end=swatch(K,'end');for(const [i,s] of (m.nose?[[0,-1]]:[[0,-1],[R,1]]) as [number,number][]){const c=grid[i],mid:V3=[0,(K.prof[0][1]+K.prof[M][1])/2,c[0][2]],q=k.vert(mid,[0,0,s],end);const first=k.size;for(let j=0;j<=J;j++)k.vert(c[j],[0,0,s],end);for(let j=0;j<J;j++)s<0?k.i.push(q,first+j+1,first+j):k.i.push(q,first+j,first+j+1);}
 return most;}

/** The painted sheet of a kind: every module's sides, its windows and doors, the swatches and the signs of all lines. */
function sheetOf(kind:Stock,signs:string[]){const K=KINDS[kind],S=new Sheet(),{row,up}=measures(K),Y=(m:Mod,y:number)=>m.band*ROW+row(up(y)),BODY=kind==='tram'?PAINT:look('#e1e5e8',.3,.55);
 S.rect(0,0,SW,SH,BODY);
 for(const [name,m] of Object.entries(K.mods)){const L=m.len,zF=m.nose?noseFrom(K,m):L/2,X=(z:number)=>m.x0+(z+L/2)*K.px,top=m.band*ROW,end=m.x0+(m.nose?2047-m.x0:1022),box=(z0:number,z1:number,y0:number,y1:number,o:Look,r=0)=>S.rect(X(z0),Y(m,y1),X(z1)-X(z0),Y(m,y0)-Y(m,y1),o,r*K.px),glass=(z0:number,z1:number,y0:number,y1:number,r=.06)=>{box(z0,z1,y0,y1,FRIT,r+.02);box(z0+.04,z1-.04,y0+.04,y1-.04,GLASS,r);};
  const cant=K.cant+.02,full=(y0:number,y1:number,o:Look)=>S.rect(m.x0,Y(m,y1),end-m.x0,Y(m,y0)-Y(m,y1),o);
  // The roof and the floor, a rain gutter, a skirt and a silver line.
  S.rect(m.x0,top,end-m.x0,Y(m,cant)-top,ROOF);S.rect(m.x0,Y(m,K.cant),end-m.x0,2.5,SEAL);S.rect(m.x0,Y(m,K.prof[0][1]+.08),end-m.x0,top+ROW-Y(m,K.prof[0][1]+.08),SKIRT);
  if(kind==='tram'){full(.955,.985,SILVER);full(.4,.42,SILVER);}else{full(1.5,1.68,PAINT);full(1.46,1.5,SILVER);full(1.68,1.7,SILVER);full(1.86,1.9,SEAL);}
  const sill=kind==='tram'?1.02:1.9,head=kind==='tram'?2.4:2.9,floor=K.floors[0][0];
  // Windows, between the doors.
  const doors:number[]=kind==='tram'?name==='A'?[.9]:name==='S'?[0]:[]:name==='K'?[1.9,-2.9]:[2.95,-2.95],dw=kind==='tram'?1.3:1.4,cut:[number,number][]=doors.map(d=>[d-dw/2-.06,d+dw/2+.06]);
  const from=-L/2+.18,to=m.nose?zF-(kind==='tram'?1.05:.95):L/2-.18,spans:[number,number][]=[];let a=from;for(const [p,q] of [...cut].sort((x,y)=>x[0]-y[0])){if(p-a>.4)spans.push([a,p]);a=q;}if(to-a>.4)spans.push([a,to]);
  for(const [p,q] of spans){box(p,q,sill,head,FRIT);const n=Math.max(1,Math.round((q-p)/(kind==='tram'?1.35:1.6))),w=(q-p)/n;for(let i=0;i<n;i++){box(p+i*w+.05,p+(i+1)*w-.05,sill+.05,head-.05,GLASS,.06);if(kind==='metro'&&i%2===0)box(p+i*w+.05,p+(i+1)*w-.05,head-.38,head-.34,FRIT);}}
  // Doors: two leaves, each with a window, a black seal round them and between them, a button that glows.
  for(const d of doors){const z0=d-dw/2,z1=d+dw/2,y1=kind==='tram'?2.33:3.02;box(z0-.025,z1+.025,floor-.03,y1+.025,SEAL,.04);for(const [p,q] of [[z0,d-.012],[d+.012,z1]]){box(p,q,floor,y1,PAINT,.03);glass(p+.075,q-.075,kind==='tram'?1.04:1.62,y1-.14,.05);}box(z0+.05,z1-.05,floor-.06,floor,look('#9aa2a9',.3,.85));for(const e of [-1,1])S.ring(X(d+e*.1),Y(m,kind==='tram'?1.22:1.55),.032*K.px,look('#1b1d1f',.4,.2,'#000000')),S.ring(X(d+e*.1),Y(m,kind==='tram'?1.22:1.55),.022*K.px,look('#2fd06a',.3,0,'#0000ff'));}
  // The cab: a side window for the driver, and the windscreen right round the nose.
  if(m.nose){const N0=X(zF),fz=(u:number)=>N0+u*K.px;if(kind==='tram'){glass(zF-1.0,zF-.1,1.12,2.36,.05);S.rect(X(zF-.1),Y(m,2.62),end-X(zF-.1),Y(m,1.12)-Y(m,2.62),FRIT);S.rect(fz(.06),Y(m,2.58),end-fz(.06),Y(m,1.17)-Y(m,2.58),GLASS,10);S.rect(X(zF-.1),Y(m,.52),end-X(zF-.1),Y(m,.3)-Y(m,.52),look('#17191b',.5,.1));S.rect(fz(.25),Y(m,2.86),end-fz(.25),Y(m,cant)-Y(m,2.86),BODY);}
   else{glass(zF-.9,zF-.1,1.95,2.85,.05);S.rect(X(zF-.1),Y(m,3.12),end-X(zF-.1),Y(m,1.72)-Y(m,3.12),FRIT);S.rect(fz(.08),Y(m,3.06),end-fz(.08),Y(m,2.0)-Y(m,3.06),GLASS,10);S.rect(fz(.3),Y(m,3.3),end-fz(.3),Y(m,cant)-Y(m,3.3),BODY);S.rect(X(zF-.1),Y(m,1.25),end-X(zF-.1),Y(m,.98)-Y(m,1.25),look('#17191b',.5,.1));}}
  // The ends of the module, where it meets the bellows.
  box(-L/2,-L/2+.06,K.prof[0][1],K.cant,END);if(!m.nose)box(L/2-.06,L/2,K.prof[0][1],K.cant,END);}
 // The swatches, and one strip a line for the destination signs.
 NAMES.forEach((n,i)=>{const [c,r,mt,g]=SWATCH[n],[x,y,cols]=K.swatch;S.rect(x+(i%cols)*32,y+Math.floor(i/cols)*32,32,32,look(c,r,mt,g));});
 const [sx,sy,sw,sh]=K.sign;signs.forEach((t,i)=>{const y=sy+i*sh;S.rect(sx,y,sw,sh,look('#050505',.3,0,'#0000ff'));const c=S.m;c.save();c.fillStyle='#ffb21e';c.textBaseline='middle';const [n,...rest]=t.split('  '),to=rest.join(' ');let q=sh*.78;c.font=`800 ${q}px "Gabarito Variable",Gabarito,system-ui,sans-serif`;c.textAlign='left';c.fillText(n,sx+8,y+sh*.54);const left=sx+16+c.measureText(n).width+10;q=sh*.66;do{c.font=`700 ${q}px "Gabarito Variable",Gabarito,system-ui,sans-serif`;q-=1;}while(c.measureText(to).width>sx+sw-8-left&&q>8);c.textAlign='center';c.fillText(to,(left+sx+sw-8)/2,y+sh*.54);c.fillStyle='rgba(0,0,0,.35)';for(let k=0;k<sh;k+=3)c.fillRect(sx,y+k,sw,1);c.restore();});
 return S.textures();}

/** The cab front: lamps in black housings, a sign along the top of the windscreen, a wiper, camera arms, and a bumper. */
function cab(K:Kind,m:Mod,q:Parts,kind:Stock,coarse:boolean){const zF=noseFrom(K,m),{half}=measures(K),[sx,sy,sw,sh]=K.sign,tram=kind==='tram';
 // The destination sign follows the curve of the glass.
 const y0=tram?2.4:2.9,y1=tram?2.58:3.08,xs=Array.from({length:coarse?5:13},(_,i)=>-.74+1.48*i/(coarse?4:12));const B:V3[]=[],Tp:V3[]=[],D:V3[]=[];for(const x of xs){const a=noseAt(K,m,x,y0),b=noseAt(K,m,x,y1),off=(p:V3,n:V3):V3=>[p[0]+n[0]*.008,p[1]+n[1]*.008,p[2]+n[2]*.008];B.push(off(a.p,a.n));Tp.push(off(b.p,b.n));D.push(a.n);}q.band(B,Tp,D,(i,up)=>[(sx+2+(sw-4)*i/(xs.length-1))/SW,1-(sy+(up?2:sh-2))/SH]);
 // The same sign on each side, behind the first window.
 if(!coarse)for(const e of [1,-1]){const ys=tram?[2.13,2.29]:[2.52,2.7],z0=tram?-.95:-1.6,z1=tram?.15:-.1,n=6,b:V3[]=[],t:V3[]=[],d:V3[]=[];for(let i=0;i<=n;i++){const z=e>0?z1-(z1-z0)*i/n:z0+(z1-z0)*i/n;b.push([e*(half(ys[0])+.006),ys[0],z]);t.push([e*(half(ys[1])+.006),ys[1],z]);d.push([e,0,0]);}q.band(b,t,d,(i,up)=>[(sx+2+(sw-4)*i/n)/SW,1-(sy+(up?2:sh-2))/SH]);}
 // Lamps: a headlamp and a tail lamp in one black housing on each side, small lamps at the top corners.
 const ly=tram?.8:1.52;for(const e of [1,-1]){const c=noseAt(K,m,e*(tram?.8:.84),ly),f=facing(c.n),o=(d:number,s:number):V3=>{const v=new T.Vector3(s,0,d).applyQuaternion(f);return [c.p[0]+v.x,c.p[1]+v.y,c.p[2]+v.z];};
  q.box(...o(-.01,0),tram?.44:.5,tram?.17:.15,.07,'black',.03,f);const lens=o(.025,e*.07);q.disc(...lens,tram?.06:.05,.03,'chrome',f);q.disc(...o(.035,e*.07),tram?.048:.04,.03,'head',f);if(!tram)q.disc(...o(.035,e*-.05),.035,.03,'head',f);q.box(...o(.03,e*(tram?-.11:-.17)),.1,.06,.03,'tail',.012,f);if(!coarse)q.box(...o(.03,e*(tram?-.18:.19)),.05,.04,.03,'amber',.01,f);
  const top=noseAt(K,m,e*(tram?.66:.7),tram?2.68:3.18),g=facing(top.n);q.box(top.p[0],top.p[1],top.p[2],.09,.045,.04,'head',.015,g);if(!coarse)q.box(top.p[0]-e*.11,top.p[1],top.p[2]-.02,.07,.045,.04,'tail',.015,g);}
 if(coarse)return;
 // A wiper parked at the bottom of the windscreen, and the bumper.
 {const a=noseAt(K,m,-.42,tram?1.24:2.08),b=noseAt(K,m,.46,tram?1.24:2.08),n=a.n;q.rod([a.p[0]+n[0]*.02,a.p[1],a.p[2]+n[2]*.02],[b.p[0]+n[0]*.02,b.p[1],b.p[2]+n[2]*.02],.009,'black',6);const c=noseAt(K,m,.5,tram?1.2:2.04);q.box(c.p[0],c.p[1],c.p[2]+.01,.05,.05,.04,'black',.015);}
 {const ys=tram?[.36,.5]:[1.0,1.16],xs=Array.from({length:15},(_,i)=>-1.16+2.32*i/14),bot:V3[]=[],top:V3[]=[],d:V3[]=[];for(const x of xs){const a=noseAt(K,m,x,ys[0]),b=noseAt(K,m,x,ys[1]);bot.push([a.p[0]+a.n[0]*.035,a.p[1],a.p[2]+a.n[2]*.035]);top.push([b.p[0]+b.n[0]*.035,b.p[1],b.p[2]+b.n[2]*.035]);d.push(a.n);}const r=swatch(K,'rubber');q.band(bot,top,d,()=>r,0);q.band(bot.map(p=>[p[0],p[1],p[2]-.035] as V3),bot,bot.map(()=>[0,-1,0] as V3),()=>r,0);q.band(top,top.map(p=>[p[0],p[1],p[2]-.035] as V3),top.map(()=>[0,1,0] as V3),()=>r,0);}
 // Cameras instead of mirrors, on short arms at the front corners.
 for(const e of [1,-1]){const y=tram?2.2:2.75,z=zF+.05,x=half(y);q.rod([e*(x-.02),y,z],[e*(x+.2),y+.06,z+.16],.022,'black',6);q.box(e*(x+.22),y+.06,z+.18,.08,.2,.13,'black',.03);q.disc(e*(x+.22),y+.02,z+.25,.025,.02,'chrome',new T.Quaternion());}
 if(!tram){// A skirt that closes the nose down to the rails, and the ribbed anti-climber above it.
  const xs=Array.from({length:15},(_,i)=>-1.2+2.4*i/14),top:V3[]=[],bot:V3[]=[],d:V3[]=[];for(const x of xs){const a=noseAt(K,m,x,1.0);top.push([a.p[0],1.0,a.p[2]-.02]);bot.push([a.p[0]*.96,.42,a.p[2]-.16]);const h=Math.hypot(a.n[0],a.n[2])||1;d.push([a.n[0]/h*.97,.24,a.n[2]/h*.97]);}const dk=swatch(K,'dark');q.band(bot,top,d,()=>dk,0);q.band(top,bot,d.map(n=>[-n[0],-n[1],-n[2]] as V3),()=>dk,0);
  for(const y of [1.03,1.08,1.13]){const pts=xs.slice(2,-2).map(x=>{const a=noseAt(K,m,x,1.08);return [a.p[0],y,a.p[2]+.03] as V3;});for(let i=1;i<pts.length;i++)q.rod(pts[i-1],pts[i],.018,'steel',6);}}}

/** Bellows between two modules: a ribbed rubber tunnel a little smaller than the body, every fold catching the light. */
function bellows(K:Kind,coarse:boolean):T.BufferGeometry{const k=new Kit(),[lo,hi]=K.joint,P=K.prof.filter(p=>p[1]>=lo-.001),pts=[[P[0][0]-.06,lo],...P.map(p=>[p[0]-.06,Math.min(p[1],hi-(1-p[0]/W)*.08)])].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.02) as P2[],M=pts.length-1,J=2*M,ribs=coarse?3:12,len=K.gap+.5,r=swatch(K,'rubber'),cy=(lo+hi)/2;
 const ring=Array.from({length:J+1},(_,j)=>{const q=pts[j<=M?j:J-j];return [j<=M?q[0]:-q[0],q[1]] as P2;}),at=(i:number,j:number):V3=>{const [x,y]=ring[j],d=i%2?.04:0,l=Math.hypot(x,(y-cy)*.7)||1;return [x-x/l*d,y-(y-cy)*.7/l*d,-len/2+len*i/(ribs*2)];};
 for(let i=0;i<ribs*2;i++)for(let j=0;j<J;j++){const a=at(i,j),b=at(i,j+1),c=at(i+1,j+1),d=at(i+1,j),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l<1e-9)continue;const N:V3=[n[0]/l,n[1]/l,n[2]/l],o=k.size;for(const p of [a,b,c,d])k.vert(p,N,r);k.i.push(o,o+1,o+2,o,o+2,o+3);}
 new Parts(k,K).box(0,lo-.03,0,2.3,.06,len,'rubber');return k.geometry();}

/** One bogie: two wheelsets in a frame, springs, axle boxes, brakes; for the metro also the air springs and the shoe for the third rail. */
function bogie(K:Kind,kind:Stock):T.BufferGeometry{const k=new Kit(),q=new Parts(k,K),R=K.wheel,y=R+.012,base=kind==='tram'?1.8:2.1,turn=new T.Quaternion().setFromAxisAngle(UPY,Math.PI/2),G=.7175+.04;
 for(const z of [-base/2,base/2])for(const e of [1,-1]){q.disc(e*G,y,z,R,.11,'wheel',turn,20);q.disc(e*(G+.045),y,z,R*.72,.03,'iron',turn,16);q.disc(e*(G+.06),y,z,R*.3,.05,'hub',turn,10);q.disc(e*(G-.06),y,z,R*1.06,.025,'wheel',turn,20);}
 for(const z of [-base/2,base/2])q.rod([-G,y,z],[G,y,z],.07,'iron',8);
 if(kind==='tram'){for(const e of [1,-1]){q.box(e*.98,.43,0,.13,.2,2.3,'dark',.05);for(const z of [-base/2,base/2]){q.box(e*.97,y,z,.2,.22,.24,'iron',.03);q.box(e*.98,.5,z,.17,.08,.22,'rubber',.02);q.box(e*.98,.555,z,.2,.03,.25,'steel');}q.box(e*.76,.085,0,.11,.1,1.05,'dark',.03);q.rod([e*.76,.13,-.3],[e*.98,.4,-.3],.02,'iron',5);q.rod([e*.76,.13,.3],[e*.98,.4,.3],.02,'iron',5);q.rod([e*.82,.52,base/2+.12],[e*.8,.1,base/2+.18],.014,'steel',5);}
  q.box(0,.46,0,1.9,.16,.34,'dark',.04);q.box(.42,.36,.42,.5,.28,.45,'iron',.04);q.box(-.42,.36,-.42,.5,.28,.45,'iron',.04);}
 else{for(const e of [1,-1]){q.box(e*1.06,.62,0,.16,.3,2.9,'dark',.05);q.box(e*1.06,.5,0,.15,.16,1.1,'dark',.04);for(const z of [-base/2,base/2]){q.box(e*1.06,y,z,.22,.26,.3,'iron',.03);q.rod([e*1.06,y+.13,z],[e*1.06,.73,z],.085,'steel',10);for(let i=0;i<2;i++)q.k.put(new T.TorusGeometry(.09,.016,4,10).rotateX(Math.PI/2),put(e*1.06,y+.19+i*.07,z),swatch(K,'steel'));}
  q.disc(e*1.0,.86,0,.27,.22,'rubber',new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2),18);q.rod([e*1.12,.45,-.4],[e*1.12,.8,.2],.03,'steel',6);q.box(e*.82,y,-.68,.14,.26,.12,'iron',.02);q.box(e*.82,y,.68,.14,.26,.12,'iron',.02);}
  q.box(0,.62,0,1.95,.22,.42,'dark',.04);q.rod([-.5,.42,.55],[.5,.42,.55],.2,'iron',12);q.rod([-.5,.42,-.55],[.5,.42,-.55],.2,'iron',12);
  // The shoe that runs on the third rail, on the right.
  q.box(-1.2,.34,1.4,.3,.08,.5,'iron',.02);q.box(-1.37,.27,1.4,.12,.04,.42,'steel');}
 return k.geometry();}

/** Roof, doors and underframe of one module. */
function details(K:Kind,name:string,m:Mod,q:Parts,kind:Stock,coarse:boolean){const {half}=measures(K),top=K.prof[K.prof.length-1][1],L=m.len,zF=m.nose?noseFrom(K,m):L/2;
 if(kind==='tram'){
  if(name==='A'){q.box(0,top+.15,-.65,1.86,.34,5.3,'cover',.12);if(!coarse){for(const z of [-2.1,-.4,1.1])q.box(0,top+.15,z,1.9,.35,.012,'dark');q.box(0,top+.33,-2.6,.5,.04,.7,'mid',.015);q.box(0,top+.05,zF+.2,.06,.14,.3,'black',.02);}}
  if(name==='S'){q.box(0,top+.14,0,1.7,.3,2.5,'cover',.1);if(!coarse)for(let i=0;i<7;i++)q.box(0,top+.295,-.9+i*.3,1.3,.012,.12,'dark');}
  if(name==='C'){q.box(0,top+.13,-1.6,1.2,.28,1.4,'cover',.08);if(!coarse)for(let i=0;i<5;i++)q.box(0,top+.275,-2.1+i*.25,1.0,.01,.1,'dark');pantograph(q,top,coarse);}
  if(!coarse)for(const d of name==='A'?[.9]:name==='S'?[0]:[])for(const e of [1,-1])q.box(e*(half(2.37)+.022),2.37,d,.045,.065,1.48,'mid',.015);}
 else{for(const z of (name==='K'?[1.4,-3.6]:[3,-3]))q.box(0,top+.15,z,1.7,.32,2.3,'cover',.1);if(!coarse){for(const z of (name==='K'?[1.4,-3.6]:[3,-3]))for(let i=0;i<6;i++)q.box(0,top+.31,z-.75+i*.3,1.3,.012,.13,'dark');q.box(0,top+.01,0,.6,.02,L-2.5,'mid');if(name==='K')q.rod([0,top,zF-.6],[0,top+.32,zF-.75],.012,'black',5);}
  // The underframe: boxes of equipment between the bogies.
  const span:[number,number][]=name==='K'?[[-2.9,-1.1],[-.7,1.2],[1.5,2.6]]:[[-3,-1.2],[-.8,.8],[1.2,3]];for(const [a,b] of span)q.box(0,.73,(a+b)/2,2.15,.48,b-a,'dark',.04);if(!coarse)for(const [a,b] of span)for(let z=a+.15;z<b-.1;z+=.22)for(const e of [1,-1])q.box(e*1.08,.73,z,.02,.36,.06,'iron');
  if(!coarse)for(const d of name==='K'?[1.9,-2.9]:[2.95,-2.95])for(const e of [1,-1])q.box(e*(half(3.06)+.02),3.06,d,.04,.06,1.6,'mid',.015);}}
/** A single-arm pantograph raised to the wire, on insulators. Its carbon strip touches the wire 5.6 m above the rails. */
export const WIRE=5.6;
function pantograph(q:Parts,top:number,coarse:boolean){const b=top+.24;if(!coarse)for(const x of [-.4,.4])for(const z of [-.75,.55]){q.rod([x,top,z],[x,b-.02,z],.045,'insul',8);for(let i=0;i<3;i++)q.disc(x,top+.06+i*.05,z,.075,.015,'insul',new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2),10);}
 q.box(0,b,-.1,1.0,.05,1.5,'iron',.02);if(!coarse)q.box(0,b+.08,-.72,.36,.14,.3,'dark',.03);
 const hinge:V3=[0,b+.06,-.7],knee:V3=[0,top+1.48,.78],head:V3=[0,WIRE-.09,-.18];for(const x of [-.14,.14])q.rod([x,hinge[1],hinge[2]],[x*.35,knee[1],knee[2]],.032,'iron',7);q.rod([0,b+.12,-.88],[0,knee[1]-.06,knee[2]-.1],.012,'steel',5);
 for(const x of [-.2,.2])q.rod(knee,[x,head[1],head[2]],.024,'iron',6);if(!coarse)q.rod([0,knee[1]-.15,knee[2]-.08],[0,head[1]-.1,head[2]+.05],.01,'steel',5);
 q.box(0,head[1],head[2],.5,.04,.05,'iron');for(const z of [-.12,.12]){q.box(0,WIRE-.035,head[2]+z,1.25,.03,.05,'steel');q.box(0,WIRE-.01,head[2]+z,1.15,.02,.04,'carbon');if(!coarse)for(const e of [1,-1])q.rod([e*.6,WIRE-.035,head[2]+z],[e*.8,WIRE-.16,head[2]+z],.012,'steel',5);}}

export interface Built {near:Record<string,T.BufferGeometry>;far:Record<string,T.BufferGeometry>;bogie:T.BufferGeometry;joint:T.BufferGeometry;jointFar:T.BufferGeometry;mat:T.MeshPhysicalMaterial}
const made=new Map<Stock,Built>();
export const forgetStock=()=>{made.clear();};
/** Everything one kind needs, built once. `signs` holds one destination a line, as "1  Harbour". */
export function stock(kind:Stock,signs:string[]):Built{let b=made.get(kind);if(b)return b;const K=KINDS[kind],near:Record<string,T.BufferGeometry>={},far:Record<string,T.BufferGeometry>={};
 for(const [name,m] of Object.entries(K.mods))for(const coarse of [false,true]){const k=new Kit(),q=new Parts(k,K),most=body(K,m,k,coarse);if(most>(m.nose?2047:1022))console.warn('stock sheet too small',kind,name,most);if(m.nose)cab(K,m,q,kind,coarse);details(K,name,m,q,kind,coarse);const g=k.geometry();g.setAttribute('aCab',new T.Float32BufferAttribute(new Float32Array(k.size).fill(m.nose?1:0),1));(coarse?far:near)[name]=g;}
 const map=sheetOf(kind,signs),cabM=Object.values(K.mods).find(m=>m.nose)!,mat=livery(cabin({map:map.map,shine:map.shine,size:[2*W,3,K.inner*2],up:0,floors:K.floors,rows:true}),map.glow,K,noseFrom(K,cabM),kind==='tram'?1:.95);
 b={near,far,bogie:bogie(K,kind),joint:bellows(K,false),jointFar:bellows(K,true),mat};made.set(kind,b);return b;}
/** The cabin glass and lacquer, plus: line colour only where the sheet is pure white, lamps that light at the right end, signs per line. */
function livery(m:T.MeshPhysicalMaterial,glow:T.Texture,K:Kind,zF:number,deep:number){const f=(v:number)=>v.toFixed(3);m.emissiveMap=glow;m.emissive=new T.Color('#ffffff');const base=m.onBeforeCompile,key=m.customProgramCacheKey(),rowV=(K.sign[3]/SH).toFixed(6);
 m.onBeforeCompile=(s,r)=>{base.call(m,s,r);s.vertexShader='attribute float aLead;\nattribute float aRow;\nattribute float aSign;\nattribute float aCab;\nvarying float vLead;\nvarying float vCab;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>\n vLead=aLead;vCab=aCab;\n #ifdef USE_MAP\n vMapUv.y-=aRow*aSign*${rowV};\n #endif\n #ifdef USE_EMISSIVEMAP\n vEmissiveMapUv.y-=aRow*aSign*${rowV};\n #endif`);
  s.fragmentShader='varying float vLead;\nvarying float vCab;\n'+s.fragmentShader.replace('vec3 c=inner(vO-n*.04,d,lo,hi,lamp);','vec3 c=inner(vO-n*.04,d,lo,hi,lamp);if(vCab>.5&&vO.z>'+f(zF-deep)+')c=cabIn(vO-n*.04,d,lo,hi,lamp);').replace('#include <common>',`#include <common>
float boxT(vec3 p,vec3 d,vec3 a,vec3 b,out vec3 nrm){vec3 inv=1./(d+vec3(1e-5)*sign(d+1e-6)),t0=(a-p)*inv,t1=(b-p)*inv,lo=min(t0,t1),hi=max(t0,t1);float tn=max(max(lo.x,lo.y),lo.z),tf=min(min(hi.x,hi.y),hi.z);nrm=-sign(d)*vec3(step(max(lo.y,lo.z),lo.x),step(max(lo.x,lo.z),lo.y),step(max(lo.x,lo.y),lo.z));return tn<tf&&tn>0.?tn:1e9;}
/** The driver's cab behind the windscreen: back wall with a door, a desk with screens, a seat, and the driver at the leading end. */
vec3 cabIn(vec3 p,vec3 d,float lo,float hi,out float glow){glow=0.;float zb=${f(zF-deep)},zf=${f(zF)};vec3 inv=1./(d+vec3(1e-5)*sign(d+1e-6)),nn,c;
 float tx=((d.x>0.?1.24:-1.24)-p.x)*inv.x,ty=((d.y>0.?hi:lo)-p.y)*inv.y,tz=d.z<0.?(zb-p.z)*inv.z:1e9,t=min(tx,min(ty,tz)),u;vec3 q=p+d*t;
 if(t==tz){c=vec3(.3,.32,.34);if(abs(q.x-.55)<.36&&q.y<lo+1.95){c=vec3(.16,.17,.18);if(abs(q.x-.55)<.22&&q.y>lo+1.15)c=vec3(.45,.5,.54);}}else if(t==ty)c=d.y>0.?vec3(.5,.51,.52):vec3(.08,.08,.09);else c=vec3(.24,.26,.28);
 u=boxT(p,d,vec3(-1.15,lo,zf-.05),vec3(1.15,lo+.82,zf+2.5),nn);if(u<t){t=u;vec3 a=p+d*u;c=vec3(.07,.075,.08)*(.6+.4*nn.y);if(nn.y>.5&&abs(a.x)<.6&&a.z>zf+.02&&a.z<zf+.32&&abs(fract(a.x*2.)-.5)<.4){c=vec3(.12,.3,.42);glow=.5;}}
 u=boxT(p,d,vec3(-.28,lo+.38,zf-.88),vec3(.28,lo+.52,zf-.36),nn);if(u<t){t=u;c=vec3(.07,.07,.08);}
 u=boxT(p,d,vec3(-.27,lo+.5,zf-.92),vec3(.27,lo+1.34,zf-.8),nn);if(u<t){t=u;c=vec3(.09,.09,.1);}
 if(vLead>.5){u=boxT(p,d,vec3(-.21,lo+.52,zf-.78),vec3(.21,lo+1.2,zf-.48),nn);if(u<t){t=u;c=vec3(.07,.11,.2)*(.55+.45*max(0.,dot(nn,-d)));}
  vec3 o=vec3(0.,lo+1.37,zf-.62),h=o-p;float b=dot(h,d),e=dot(h,h)-b*b;if(e<.0132&&b>0.){float s=b-sqrt(.0132-e);if(s<t){vec3 m=normalize(p+d*s-o);c=mix(vec3(.62,.44,.33),vec3(.06,.045,.04),smoothstep(-.1,.2,m.y-m.z*.7))*(.45+.55*max(0.,dot(m,-d)));}}}
 return c;}`).replace('#include <color_fragment>',`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
 {float paintMask=smoothstep(.955,.99,min(sampledDiffuseColor.r,min(sampledDiffuseColor.g,sampledDiffuseColor.b)));diffuseColor.rgb*=mix(vec3(1.),vColor.rgb,paintMask);}
#endif`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 q=totalEmissiveRadiance;float dark=1.-uDay;totalEmissiveRadiance=q.r*vec3(1.,.93,.82)*mix(1.1,6.,dark)*vLead+q.g*vec3(1.,.05,.02)*mix(.9,4.,dark)*(1.-vLead)+q.b*diffuseColor.rgb*mix(1.6,5.,dark);}`);};
 m.customProgramCacheKey=()=>key+'stock';return m;}

/** How the modules of one vehicle sit on the line: each between two points of the path, bogies on the rails, bellows between. */
export interface Placed {mods:{name:string;x:number;z:number;dir:number;len:number;lead:number}[];bogies:{x:number;z:number;dir:number}[];joints:{x:number;z:number;dir:number}[]}
type At=(s:number)=>{x:number;z:number;dir:number};
const turn=(a:number,b:number)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))/2;
export function layout(kind:Stock,s:number,at:At):Placed{const K=KINDS[kind],out:Placed={mods:[],bogies:[],joints:[]},n=K.order.length,on=(q:number)=>{const a=at(q-.9),b=at(q+.9);return {...at(q),dir:Math.atan2(b.x-a.x,b.z-a.z)};};
 if(kind==='tram'){// Modules with a bogie stand on it and turn with the rails; the modules between them hang from their neighbours, as on real trams.
  const fwd=(d:number):P2=>[Math.sin(d),Math.cos(d)];let front=s;const keep:({x:number;z:number;dir:number}|null)[]=[];
  for(let i=0;i<n;i++){const m=K.mods[K.order[i]],flip=i===n-1&&m.nose;if(m.bogies.length){const zb=flip?-m.bogies[0]:m.bogies[0],B=on(front-m.len/2+zb),[fx,fz]=fwd(B.dir);keep.push({x:B.x-fx*zb,z:B.z-fz*zb,dir:B.dir});out.bogies.push(B);}else keep.push(null);front-=m.len+K.gap;}
  const end=(i:number,e:number):P2=>{const q=keep[i]!,[fx,fz]=fwd(q.dir),l=K.mods[K.order[i]].len/2+K.gap/2;return [q.x+fx*l*e,q.z+fz*l*e];};
  for(let i=0;i<n;i++)if(!keep[i]){const a=end(i-1,-1),b=end(i+1,1),d=Math.atan2(a[0]-b[0],a[1]-b[1]);keep[i]={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,dir:d};}
  keep.forEach((q,i)=>{const name=K.order[i],m=K.mods[name];out.mods.push({name,x:q!.x,z:q!.z,dir:i===n-1&&m.nose?q!.dir+Math.PI:q!.dir,len:m.len,lead:i===0?1:0});});
  for(let i=0;i<n-1;i++){const a=end(i,-1),b=end(i+1,1);out.joints.push({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,dir:turn(keep[i]!.dir,keep[i+1]!.dir)});}}
 else{// Cars ride on their two bogies; couplers and gangways between them.
  let front=s;for(let i=0;i<n;i++){const name=K.order[i],m=K.mods[name],flip=i===n-1&&m.nose,c=front-m.len/2,[b1,b2]=m.bogies.map(z=>flip?-z:z).sort((a,b)=>b-a),F=at(c+b1),R=at(c+b2),l=Math.hypot(F.x-R.x,F.z-R.z)||1,ux=(F.x-R.x)/l,uz=(F.z-R.z)/l,mx=(F.x+R.x)/2-ux*(b1+b2)/2,mz=(F.z+R.z)/2-uz*(b1+b2)/2,dir=Math.atan2(ux,uz);
   out.mods.push({name,x:mx,z:mz,dir:flip?dir+Math.PI:dir,len:m.len,lead:i===0?1:0});out.bogies.push(on(c+b1),on(c+b2));front-=m.len+K.gap;}
  for(let i=0;i<n-1;i++){const a=out.mods[i],b=out.mods[i+1],ad=a.dir,bd=b.dir+(i+1===n-1?Math.PI:0),ax=a.x-Math.sin(ad)*a.len/2,az=a.z-Math.cos(ad)*a.len/2,bx=b.x+Math.sin(bd)*b.len/2,bz=b.z+Math.cos(bd)*b.len/2;out.joints.push({x:(ax+bx)/2,z:(az+bz)/2,dir:turn(ad,bd)});}}
 return out;}
/** How long one vehicle is, front to back along the line. */
export const lengthOf=(kind:Stock)=>{const K=KINDS[kind];return K.order.reduce((a,n)=>a+K.mods[n].len,0)+K.gap*(K.order.length-1);};

/** Every module, bogie and bellows of one kind on screen, each shape one instanced mesh, all with one material. A key ending in ~ is the far shape. */
export class Fleet{private sets=new Map<string,{o:T.InstancedMesh;n:number;lead:T.InstancedBufferAttribute;row:T.InstancedBufferAttribute}>();private m=new T.Matrix4();private q=new T.Quaternion();private v=new T.Vector3();private one=new T.Vector3(1,1,1);private c=new T.Color();
 constructor(scene:T.Scene,readonly kind:Stock,signs:string[],mirrors:Set<T.MeshStandardMaterial>,max:Record<string,number>){const b=stock(kind,signs);mirrors.add(b.mat);
  const add=(key:string,g:T.BufferGeometry,n:number)=>{const lead=new T.InstancedBufferAttribute(new Float32Array(n),1),row=new T.InstancedBufferAttribute(new Float32Array(n),1);lead.setUsage(T.DynamicDrawUsage);row.setUsage(T.DynamicDrawUsage);g.setAttribute('aLead',lead);g.setAttribute('aRow',row);const o=new T.InstancedMesh(g,b.mat,n);o.count=0;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;scene.add(o);this.sets.set(key,{o,n:0,lead,row});};
  for(const name of Object.keys(KINDS[kind].mods)){add(name,b.near[name],max[name]??8);add(name+'~',b.far[name],max[name]??8);}add('bogie',b.bogie,max.bogie??16);add('joint',b.joint,max.joint??16);add('joint~',b.jointFar,max.joint??16);}
 /** The shape behind a key, for the lamps of the street to measure. */
 shape(key:string){return this.sets.get(key)?.o.geometry;}
 begin(){for(const s of this.sets.values())s.n=0;}
 put(key:string,x:number,y:number,z:number,dir:number,ink='#ffffff',lead=0,row=0){const s=this.sets.get(key);if(!s||s.n>=s.o.instanceMatrix.count)return;const i=s.n++;this.q.setFromAxisAngle(UPY,dir);s.o.setMatrixAt(i,this.m.compose(this.v.set(x,y,z),this.q,this.one));s.o.setColorAt(i,this.c.set(ink));s.lead.setX(i,lead);s.row.setX(i,row);}
 end(){for(const s of this.sets.values()){s.o.count=s.n;s.o.instanceMatrix.needsUpdate=true;if(s.o.instanceColor)s.o.instanceColor.needsUpdate=true;s.lead.needsUpdate=s.row.needsUpdate=true;}}
}
