import * as T from 'three';
import {paint} from '../game3d/real/kit';
import {Mason,type V3} from './mason';
import {plates,shining} from './stuff';
import {HIGH} from './railway';

/**
 * Tram stops and the stations of the train, coded from scratch at their real size. A tram stop is a glass shelter with a lit roof,
 * a bench, a lit poster, a ticket machine and a stop pole, with tactile paving along the kerb. A train station is a side platform
 * level with the floor of the train, following the bridge round its bends, under a long canopy with lit strips, glass railings, name
 * boards, benches, frames that carry it, and a glass tower with stairs and a lift down to the pavement where passengers wait.
 */
type At=(s:number,v:number)=>{x:number;z:number;dir:number};
export interface Halt {name:string;s:number;dir:number;at:[number,number]}
/** The floor of the platform: level with the floor of the train. */
export const FLOOR=HIGH+1.3;
const mats=new Map<string,T.Material>();
const mat=(key:string,make:()=>T.Material)=>{let m=mats.get(key);if(!m){mats.set(key,m=make());m.userData.own=false;}return m;};
const STD=(color:string,rough=.6,metal=0)=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const M={concrete:()=>mat('concrete',()=>plates({color:'#cfcbc3',wide:3.6,high:1.2,rough:.9,metal:0,joint:.01})),tiles:()=>mat('tiles',()=>plates({color:'#b8b3a9',wide:.6,high:.6,rough:.7,metal:0,joint:.006})),steel:()=>mat('steel',()=>STD('#3d4449',.42,.65)),white:()=>mat('white',()=>STD('#e4e7e9',.35,.35)),
 glass:()=>mat('glass',()=>new T.MeshPhysicalMaterial({color:'#a8c3cb',transparent:true,opacity:.26,roughness:.05,metalness:.1,envMapIntensity:1.4,depthWrite:false,side:T.DoubleSide})),light:()=>mat('light',()=>shining('#fff3dc',3.2,.35)),
 yellow:()=>mat('yellow',()=>STD('#e2bf2a',.55)),tactile:()=>mat('tactile',()=>plates({color:'#d6cd9c',wide:.3,high:.3,rough:.8,metal:0,joint:.012})),coping:()=>mat('coping',()=>STD('#ecebe6',.6)),wood:()=>mat('wood',()=>STD('#8e6440',.55)),dark:()=>mat('dark',()=>STD('#1d2125',.5,.3)),
 ink:(c:string)=>mat('ink'+c,()=>STD(c,.35,.3))};
export const forgetStations=()=>{for(const m of mats.values()){for(const v of Object.values(m))if(v instanceof T.Texture)v.dispose();m.dispose();}mats.clear();};
/** A sign that glows a little by day and brightly at night. */
function lit(draw:(c:CanvasRenderingContext2D)=>void,w:number,h:number,night=1.7){const t=paint(w,h,draw);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;const m=shining('#ffffff',night,.45);m.color.set('#ffffff');m.map=t;m.emissiveMap=t;m.userData.own=true;return m;}
const nameBoard=(name:string,ink:string,icon:string)=>lit(c=>{c.fillStyle=ink;c.fillRect(0,0,1024,192);c.fillStyle='#ffffff';c.fillRect(0,170,1024,22);c.beginPath();c.arc(96,90,62,0,7);c.fill();c.fillStyle=ink;c.font='800 82px "Gabarito Variable",Gabarito,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(icon,96,96);c.fillStyle='#ffffff';let q=96;do{c.font=`800 ${q}px "Gabarito Variable",Gabarito,system-ui,sans-serif`;q-=2;}while(c.measureText(name).width>800);c.textAlign='left';c.fillText(name,190,96);},1024,192);
/** A poster with a sum on it, for the stops. */
const poster=()=>mat('poster',()=>lit(c=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#173a6b');g.addColorStop(1,'#0d2140');c.fillStyle=g;c.fillRect(0,0,320,512);c.fillStyle='#ffc93a';c.beginPath();c.arc(250,90,120,0,7);c.fill();c.fillStyle='#ffffff';c.textAlign='center';c.font='800 92px "Gabarito Variable",Gabarito,system-ui,sans-serif';c.fillText('7 × 8',160,250);c.fillStyle='#ffc93a';c.fillText('= 56',160,350);c.fillStyle='#d9e6f5';c.font='700 30px "Gabarito Variable",Gabarito,system-ui,sans-serif';c.fillText('Times tables',160,425);c.fillText('every day',160,462);},320,512,1.4));
/** Puts every piece of masonry into the group, one mesh for each material. */
const into=(g:T.Group,parts:[Mason,T.Material,boolean?][])=>{for(const [m,q,shade] of parts)if(m.size)g.add(m.mesh(q,shade??true));return g;};

/** A tram stop: the group stands on the pavement where passengers wait; +x looks along the line, +z to the road. */
export function tramStop(name:string,ink:string):T.Group{const g=new T.Group(),steel=new Mason(),white=new Mason(),glass=new Mason(),light=new Mason(),wood=new Mason(),inkM=new Mason(),dark=new Mason(),tact=new Mason(),post=new Mason(),plate=new Mason(),board=new Mason(),screen=new Mason();
 // The frame, the roof with its coloured edge and a lit strip underneath.
 for(const x of [-9.1,-6.2,-3.3])steel.box(x,1.3,-.95,.09,2.5,.09);steel.box(-6.2,2.5,-.95,5.9,.09,.09);white.box(-6.2,2.615,-.1,6.4,.13,2.1);inkM.box(-6.2,2.615,.955,6.42,.14,.02);inkM.box(-6.2,2.615,-1.155,6.42,.14,.02);for(const x of [-9.41,-2.99])inkM.box(x,2.615,-.1,.02,.14,2.12);light.box(-6.2,2.54,.25,5.6,.02,.1);light.box(-6.2,2.54,-.45,5.6,.02,.1);
 for(const [x0,x1] of [[-9.06,-6.24],[-6.16,-3.34]] as [number,number][])glass.quad([x1,.16,-.95],[x0,.16,-.95],[x0,2.45,-.95],[x1,2.45,-.95]);for(const x of [-9.1,-3.3])glass.quad([x,.16,-.9],[x,.16,.35],[x,2.45,.35],[x,2.45,-.9]);steel.box(-9.1,.12,-.3,.06,.08,1.3);steel.box(-3.3,.12,-.3,.06,.08,1.3);for(const x of [-9.1,-3.3])steel.box(x,2.47,-.3,.07,.07,1.3);
 // A bench of slats on steel legs, and a rail to lean on.
 for(let i=0;i<4;i++)wood.box(-6.2,.46,-.78+i*.1,4.2,.04,.08);for(const x of [-8.1,-6.2,-4.3])steel.box(x,.23,-.62,.06,.46,.36);steel.rod([-8.6,.9,-.88],[-3.8,.9,-.88],.025,8);
 // A lit poster at the end, a ticket machine, a bin.
 dark.box(-9.18,1.15,-.25,.14,1.95,1.32);board.quad([-9.255,.27,-.87],[-9.255,.27,.37],[-9.255,2.05,.37],[-9.255,2.05,-.87],[0,0,1,1]);board.quad([-9.105,.27,.37],[-9.105,.27,-.87],[-9.105,2.05,-.87],[-9.105,2.05,.37],[0,0,1,1]);
 white.box(-2.4,.7,-.55,.5,1.4,.36);inkM.box(-2.4,1.47,-.55,.52,.14,.38);dark.box(-2.4,1.22,-.36,.46,.5,.02);dark.box(-2.4,.82,-.36,.3,.12,.03);steel.box(-2.4,.05,-.55,.56,.1,.42);screen.quad([-2.6,1.05,-.348],[-2.2,1.05,-.348],[-2.2,1.4,-.348],[-2.6,1.4,-.348],[0,0,1,1]);
 steel.rod([-1.6,0,-.6],[-1.6,.86,-.6],.22,14);dark.rod([-1.6,.86,-.6],[-1.6,.9,-.6],.24,14);inkM.rod([-1.6,.55,-.6],[-1.6,.62,-.6],.225,14);
 // The stop pole by the kerb, with the sign of the tram and the name.
 steel.rod([.6,0,1.25],[.6,3.05,1.25],.05,10);inkM.box(.6,2.8,1.25,.6,.6,.1);post.quad([.3,2.52,1.305],[.9,2.52,1.305],[.9,3.08,1.305],[.3,3.08,1.305],[0,0,1,1]);post.quad([.9,2.52,1.195],[.3,2.52,1.195],[.3,3.08,1.195],[.9,3.08,1.195],[0,0,1,1]);dark.box(.6,2.2,1.25,.98,.3,.08);plate.quad([.11,2.06,1.295],[1.09,2.06,1.295],[1.09,2.34,1.295],[.11,2.34,1.295],[0,0,1,1]);plate.quad([1.09,2.06,1.205],[.11,2.06,1.205],[.11,2.34,1.205],[1.09,2.34,1.205],[0,0,1,1]);
 // Tactile paving along the kerb, the length of a tram.
 tact.quad([-20,.006,1.75],[2,.006,1.75],[2,.006,1.3],[-20,.006,1.3]);
 const sign=mat('tsign'+ink,()=>lit(c=>{c.fillStyle=ink;c.fillRect(0,0,256,256);c.fillStyle='#ffffff';c.fillRect(0,0,256,10);c.fillRect(0,246,256,10);c.font='800 200px "Gabarito Variable",Gabarito,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('T',128,140);},256,256)),named=lit(c=>{c.fillStyle='#14181c';c.fillRect(0,0,512,146);c.fillStyle='#ffffff';c.textAlign='center';c.textBaseline='middle';let q=86;do{c.font=`800 ${q}px "Gabarito Variable",Gabarito,system-ui,sans-serif`;q-=2;}while(c.measureText(name).width>480);c.fillText(name,256,78);},512,146);
 const display=lit(c=>{c.fillStyle='#050606';c.fillRect(0,0,256,224);c.fillStyle='#ffb21e';c.font='700 44px ui-monospace,Menlo,monospace';c.textBaseline='middle';c.fillText('Tram  2 min',14,60);c.fillText('Tram 11 min',14,120);c.fillStyle='#7be08a';c.fillText('Tap card',14,180);},256,224);
 into(g,[[steel,M.steel()],[white,M.white()],[glass,M.glass(),false],[light,M.light()],[wood,M.wood()],[inkM,M.ink(ink)],[dark,M.dark()],[tact,M.tactile(),false],[post,sign as T.Material,false],[plate,named,false],[board,poster(),false],[screen,display,false]]);return g;}
/** Where a tram stop is solid, in its own measures. */
export const TRAM_POSTS:[number,number,number][]=[[-9.1,-.3,.35],[-8,-.85,.3],[-6.9,-.85,.3],[-5.8,-.85,.3],[-4.7,-.85,.3],[-3.6,-.85,.3],[-3.3,-.3,.3],[-2.4,-.55,.35],[-1.6,-.6,.25],[.6,1.25,.12]];

/** Where the edge of the platform lies: further out where the bend swings the cars towards it. */
const edgeAt=(at:At,s:number)=>{const a=at(s-5,0).dir,b=at(s+5,0).dir,k=Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))/10;return 1.45+Math.min(.6,k*16*.62);};
/** A train station along the line `at`, from 54 m behind the stop to 4 m beyond it, in the world's own measures. */
export function trainStation(h:Halt,at:At,ink:string):T.Group{const g=new T.Group(),S0=h.s-54,S1=h.s+4,ss:number[]=[];for(let s=S0;s<S1;s+=1.5)ss.push(s);ss.push(S1);
 const conc=new Mason(),tiles=new Mason(),coping=new Mason(),yellow=new Mason(),tact=new Mason(),steel=new Mason(),white=new Mason(),glass=new Mason(),light=new Mason(),inkM=new Mason(),wood=new Mason(),dark=new Mason(),boards=new Mason();
 const P=(s:number,v:number,y:number):V3=>{const p=at(s,v);return [p.x,y,p.z];},put=(m:Mason,s:number,v:number,y:number,w:number,h:number,d:number)=>{const p=at(s,v);m.box(p.x,y,p.z,w,h,d,p.dir);},P0=FLOOR,yd=HIGH-.1,top=P0+4,E=(s:number)=>edgeAt(at,s);
 /** A band along the platform between two points of its cross-section; `want` says which way it faces (to the left, up). */
 const run=(m:Mason,a:(s:number)=>[number,number],b:(s:number)=>[number,number],want:[number,number],from=S0,to=S1)=>{const l=ss.filter(s=>s>=from&&s<=to);if(l[0]>from)l.unshift(from);if(l[l.length-1]<to)l.push(to);if(l.length<2)return;const pt=(i:number,j:number)=>{const s=l[i],[v,y]=(j?b:a)(s);return P(s,v,y);},A=pt(0,0),B=pt(1,0),C=pt(0,1),di=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],dj=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],n=[di[1]*dj[2]-di[2]*dj[1],di[2]*dj[0]-di[0]*dj[2],di[0]*dj[1]-di[1]*dj[0]],d=at(l[0],0).dir,side=(n[0]*Math.cos(d)-n[2]*Math.sin(d))*want[0]+n[1]*want[1],wide=Math.hypot(...dj);m.sheet(l.length-1,1,pt,(i,j)=>[l[i]-S0,j*wide],side<0);};
 const out=5.4;
 // The platform: tiles on top, a white coping and a yellow line at the edge, tactile paving behind it, concrete below.
 run(tiles,s=>[E(s)+.85,P0],()=>[out,P0],[0,1]);run(coping,s=>[E(s),P0],s=>[E(s)+.3,P0],[0,1]);run(yellow,s=>[E(s)+.3,P0+.002],s=>[E(s)+.4,P0+.002],[0,1]);run(tact,s=>[E(s)+.4,P0+.001],s=>[E(s)+.85,P0+.001],[0,1]);
 run(conc,s=>[E(s),P0-.45],s=>[E(s),P0],[-1,0]);run(conc,()=>[out,P0-.45],()=>[out,P0],[1,0]);run(conc,s=>[E(s),P0-.45],()=>[out,P0-.45],[0,-1]);for(const s of [S0,S1])put(conc,s,(E(s)+out)/2,P0-.225,out-E(s),.45,.02);
 // The canopy over platform and train, with a coloured edge and lit strips under it.
 run(white,()=>[.9,top],()=>[out+.35,top],[0,-1]);run(white,()=>[.9,top+.28],()=>[out+.35,top+.28],[0,1]);run(inkM,()=>[.9,top],()=>[.9,top+.28],[-1,0]);run(inkM,()=>[out+.35,top],()=>[out+.35,top+.28],[1,0]);for(const v of [2.3,4.1])run(light,()=>[v,top-.012],()=>[v+.12,top-.012],[0,-1]);
 for(const s of [S0,S1])put(inkM,s,(out+1.25)/2,top+.14,out-.55,.28,.03);
 for(let s=S0+3;s<S1-1;s+=9){put(steel,s,4.9,(P0+top)/2,.22,top-P0,.22);put(steel,s,3.2,top-.18,3.6,.2,.16);}
 // Glass railings on the outer edge, with a steel handrail.
 run(glass,()=>[out-.05,P0+.05],()=>[out-.05,P0+1.08],[1,0],S0,h.s-6.6);run(glass,()=>[out-.05,P0+.05],()=>[out-.05,P0+1.08],[1,0],h.s-.8,S1);const rail=(a:number,b:number)=>{for(let s=a;s<b-.01;s+=1.5){const e=Math.min(b,s+1.5);steel.rod(P(s,out-.05,P0+1.1),P(e,out-.05,P0+1.1),.03,8);steel.rod(P(s,out-.05,P0),P(s,out-.05,P0+1.1),.022,6);}};rail(S0,h.s-6.6);rail(h.s-.8,S1);
 // Benches, and name boards hanging under the canopy.
 for(const s of [h.s-14,h.s-28,h.s-42]){for(let i=0;i<4;i++)put(wood,s,4.18+i*.1,P0+.46,.08,.04,2.2);for(const e of [-.9,.9])put(steel,s+e,4.35,P0+.23,.36,.46,.06);}
 for(const s of [h.s-9,h.s-33]){const {x,z,dir:d}=at(s,3.1);dark.box(x,top-.8,z,.08,.56,2.7,d);for(const e of [-1,1]){const n=[Math.cos(d)*e,-Math.sin(d)*e],c:V3=[x+n[0]*.045,0,z+n[1]*.045],f=[Math.sin(d),Math.cos(d)],q=(a:number,y:number):V3=>[c[0]+f[0]*a*e,y,c[2]+f[1]*a*e];boards.quad(q(1.3,top-1.05),q(-1.3,top-1.05),q(-1.3,top-.55),q(1.3,top-.55),[0,0,1,1]);}for(const e of [-1,1])steel.rod([x+Math.sin(d)*e,top-.52,z+Math.cos(d)*e],[x+Math.sin(d)*e,top,z+Math.cos(d)*e],.015,5);}
 // Frames that carry bridge and platform: a leg on each pavement, a beam under the bridge, a beam under the platform.
 for(let s=S0+2;s<S1;s+=11){for(const v of [-7.35,5]){const hi=v<0?yd-3.05:P0-.45;put(conc,s,v,(.1+hi)/2,.75,hi-.1,.75);}put(conc,s,-1.2,yd-2.525,13.4,1.05,1.3);put(conc,s,3.85,P0-.7,3.2,.5,.8);for(const v of [-.8,.8])put(dark,s,v,yd-1.95,.5,.1,.5);}
 // A glass tower with stairs and a lift where passengers wait, joined to the platform at the top.
 tower(h,at,{steel,white,glass,light,inkM,conc,dark});
 const name=nameBoard(h.name,ink,'M');into(g,[[conc,M.concrete()],[tiles,M.tiles(),false],[coping,M.coping(),false],[yellow,M.yellow(),false],[tact,M.tactile(),false],[steel,M.steel()],[white,M.white()],[glass,M.glass(),false],[light,M.light(),false],[inkM,M.ink(ink)],[wood,M.wood()],[dark,M.dark()],[boards,name,false]]);
 // A pillar by the pavement with the sign of the train on it, lit.
 const icon=new Mason(),t=at(h.s+.7,7.5),f=[Math.sin(t.dir),Math.cos(t.dir)],l=[Math.cos(t.dir),-Math.sin(t.dir)],Q=(a:number,y:number,e:number):V3=>[t.x+l[0]*a*e+f[0]*.13*e,y,t.z+l[1]*a*e+f[1]*.13*e];dark.box(t.x,1.5,t.z,.5,3,.24,t.dir);for(const e of [-1,1])icon.quad(Q(-.24,2.3,e),Q(.24,2.3,e),Q(.24,2.78,e),Q(-.24,2.78,e),[0,0,1,1]);
 into(g,[[icon,mat('msign'+ink,()=>lit(c=>{c.fillStyle=ink;c.fillRect(0,0,256,256);c.fillStyle='#ffffff';c.font='800 190px "Gabarito Variable",Gabarito,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('M',128,140);},256,256)),false]]);return g;}
/** The tower of stairs: six flights round two landings a floor, glass walls, a roof, and a lift beside it. */
function tower(h:Halt,at:At,m:Record<'steel'|'white'|'glass'|'light'|'inkM'|'conc'|'dark',Mason>){const o=at(h.s-.5,6.55),d=o.dir,c=Math.cos(d),s=Math.sin(d),W=(x:number,z:number):[number,number]=>[o.x+x*c+z*s,o.z-x*s+z*c],V=(x:number,y:number,z:number):V3=>{const [a,b]=W(x,z);return [a,y,b];},box=(q:Mason,x:number,y:number,z:number,w:number,h:number,dd:number)=>{const [a,b]=W(x,z);q.box(a,y,b,w,h,dd,d);};
 const H=FLOOR,rise=(H-.1)/6,x0=-1.35,x1=1.35,z0=-6.4,z1=-1;
 for(let k=0;k<6;k++){const y0=.1+k*rise,lane=k%2?-.68:.68,back=k%2===0;for(let i=0;i<10;i++){const y=y0+(i+1)*rise/10,z=back?-2.1-i*.29:-5.2+i*.29;box(m.steel,lane,y-.03,z-(back?.145:-.145),1.15,.06,.3);}
  const zl=back?-5.8:-1.55;box(m.steel,0,y0+rise-.07,zl,2.6,.14,back?1.1:.9);m.steel.rod(V(lane+(lane>0?.58:-.58),y0+.95,back?-2.1:-5.2),V(lane+(lane>0?.58:-.58),y0+rise+.95,back?-5.0:-2.3),.022,6);}
 box(m.conc,0,.05,-3.7,2.8,.1,5.6);
 for(const [x,z] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1]] as [number,number][])box(m.steel,x,(H+2.9)/2,z,.12,H+2.9,.12);for(let k=1;k<=6;k++)for(const [x,z,w,dd] of [[0,z0,2.7,.1],[0,z1,2.7,.1],[x0,-3.7,.1,5.4],[x1,-3.7,.1,5.4]] as [number,number,number,number][])box(m.steel,x,.1+k*rise,z,w,.08,dd);
 const pane=(a:V3,b:V3,y0:number,y1:number)=>m.glass.quad([a[0],y0,a[2]],[b[0],y0,b[2]],[b[0],y1,b[2]],[a[0],y1,a[2]]);pane(V(x1,0,z0),V(x0,0,z0),.1,H+2.8);pane(V(x0,0,z1),V(x1,0,z1),2.4,H+2.8);pane(V(x1,0,z1),V(x1,0,z0),.1,H+2.8);pane(V(x0,0,z0),V(x0,0,z1),.1,H-.1);
 box(m.white,0,H+2.95,-3.7,3.0,.2,5.8);box(m.inkM,0,H+2.95,z1+.11,3.02,.22,.04);box(m.inkM,0,H+2.95,z0-.11,3.02,.22,.04);box(m.light,0,H+2.83,-3.7,1.6,.03,.12);box(m.light,0,2.5,z1-.2,1.6,.03,.1);
  // The lift: a glass shaft on steel posts, its car waiting halfway up.
 const l0=-9.1,l1=-6.7;for(const [x,z] of [[-1,l0],[1,l0],[-1,l1],[1,l1]] as [number,number][])box(m.steel,x,(H+2.9)/2,z,.1,H+2.9,.1);pane(V(1,0,l0),V(-1,0,l0),.1,H+2.8);pane(V(-1,0,l1),V(1,0,l1),.1,H+2.8);pane(V(1,0,l1),V(1,0,l0),.1,H+2.8);pane(V(-1,0,l0),V(-1,0,l1),.1,H+2.8);box(m.white,0,H+2.95,(l0+l1)/2,2.2,.2,2.6);box(m.dark,0,H*.45,(l0+l1)/2,1.7,2.3,2.0);box(m.light,0,H*.45+1.1,(l0+l1)/2,1.4,.04,1.6);}
/** Where a train station is solid at street level: its legs, the tower and the lift. */
export function stationPosts(h:Halt,at:At):[number,number,number][]{const out:[number,number,number][]=[];for(let s=h.s-52;s<h.s+4;s+=11)for(const v of [-7.35,5]){const p=at(s,v);out.push([p.x,p.z,.5]);}const o=at(h.s-.5,6.55),c=Math.cos(o.dir),sn=Math.sin(o.dir);for(const z of [-2,-3.7,-5.4,-7.9])out.push([o.x+z*sn,o.z+z*c,z<-7?1.2:1.15]);return out;}
