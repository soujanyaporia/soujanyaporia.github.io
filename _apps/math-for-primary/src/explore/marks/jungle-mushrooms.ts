import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import {Mason,type V3} from '../mason';
import {laid,shining} from '../stuff';
import {barkOf} from '../trees';
import {palmTree} from '../palms';
import {petalsOf} from '../blooms';
import {many,noise,railing,spot,turned,vapour} from './turned';
import {planks,rock} from './country-kit';
import {TAU,broadLeaves,ferns,frame,jungleTrees,lantern,rocks} from './wilds-kit';

/**
 * The mushroom ring: in a mossy glade a ring of wild mushrooms has come up round an old stump, red caps with white flecks, brown
 * ceps and pale parasols, the largest as broad as a table. Shelf fungi climb the stump and a fallen trunk; tiny bells grow in clusters
 * and glow green in the dark. A boardwalk on low posts goes round at a careful distance, with a board that names them. Front +z.
 */
export function mushrooms():Moving{const g=new T.Group(),moss=new Mason(),bark=new Mason(),deck=new Mason(),post=new Mason(),iron=new Mason(),glow=new Mason(),board=new Mason(),boulders=new Mason(),red:T.Matrix4[]=[],brown:T.Matrix4[]=[],pale:T.Matrix4[]=[],stems:T.Matrix4[]=[],stemInk:T.Color[]=[],shelves:T.Matrix4[]=[],bells:T.Matrix4[]=[];
 // ---- The glade: a carpet of moss, darker towards the middle.
 moss.sheet(10,72,(i,j)=>{const a=j/72*TAU,r=i/10*(10+1.4*noise(Math.cos(a)*2,Math.sin(a)*2,3));return [Math.sin(a)*r,.075+.05*noise(Math.sin(a)*r*.6,Math.cos(a)*r*.6,1)*(1-i/10),Math.cos(a)*r];},(i,j)=>{const a=j/72*TAU,r=i/10*10;return [Math.sin(a)*r,Math.cos(a)*r];});
 // ---- The stump in the middle, hollow-topped, and the fallen trunk with its roots in the air.
 bark.sheet(8,40,(i,j)=>{const t=i/8,a=j/40*TAU,f=Math.max(0,Math.cos(a*4+1))**4*(1-t)**2*.7,r=(1.05-.15*t+f)*(1+.04*noise(a*3,t*4,2)),y=t*1.25+.12*noise(a*2,9,1)*t;return [Math.cos(a)*r,y-.1,-.4+Math.sin(a)*r];},(i,j)=>[j/40*6.5,i/8*1.3]);turned(bark,[[.9,1.24],[.55,1.08],[0,1.02]],{z:-.4,sides:30});
 const LA:V3=[-7.4,.55,-5.8],LB:V3=[1.6,.5,-9.6];bark.rod(LA,LB,.62,20,.52);for(let k=0;k<7;k++){const a=k/7*TAU;bark.rod(LA,[LA[0]-1.2+Math.cos(a)*.2,LA[1]+Math.sin(a)*1.4+.6,LA[2]+.5+Math.cos(a)*1.3],.16,6,.03);}
 // ---- The ring: some forty mushrooms of three kinds, the biggest on the far side.
 for(let i=0;i<44;i++){const a=i/44*TAU+.13*Math.sin(i*3),r=4.6+.35*Math.sin(i*1.7),x=Math.sin(a)*r,z=-.4+Math.cos(a)*r,big=Math.cos(a)<-.3?1.6:1,k=(.08+.17*noise(i,1,1)**2)*big*(i%11===3?1.9:1),h=k*(1.4+.6*noise(i,2,2)),kind=i%3,lean=0;stems.push(spot(x,.06,z,[k*(kind===1?1.7:1),h,k*(kind===1?1.7:1)],a,lean,0));stemInk.push(new T.Color(kind===1?'#d9c7a2':'#f2ede2'));(kind===0?red:kind===1?brown:pale).push(spot(x+Math.sin(lean)*h*.0,.06+h*.98,z,[k*(kind===2?1.4:1),k*(kind===2?.7:1),k*(kind===2?1.4:1)],a*2,lean*.6,0));}
 for(let i=0;i<30;i++){const a=i*2.4,r=.8+noise(i,4,4)*2.6,x=Math.sin(a)*r,z=-.4+Math.cos(a)*r;if(r<1.3)continue;const k=.06+.06*noise(i,5,5);stems.push(spot(x,.06,z,[k,k*1.6,k],a));stemInk.push(new T.Color('#efe7d6'));pale.push(spot(x,.06+k*1.55,z,[k*1.2,k*.8,k*1.2],a));}
 /* Shelf fungi on the stump and the trunk; clusters of little glowing bells. */
 for(let i=0;i<22;i++){const a=i*1.9,y=.15+(i%7)*.15,c=Math.cos(a),s=Math.sin(a),r=1.05-.12*y/1.25;shelves.push(spot(c*(r-.02),y,-.4+s*(r-.02),[.22+.1*noise(i,6,6),.2,.22+.1*noise(i,7,7)],Math.PI/2-a+Math.PI/2*0));}
 for(let i=0;i<26;i++){const t=.1+i/26*.8,p:V3=[LA[0]+(LB[0]-LA[0])*t,LA[1]+(LB[1]-LA[1])*t,LA[2]+(LB[2]-LA[2])*t],a=(i%2?1:-1)*1.2+noise(i,8,8),dx=LB[0]-LA[0],dz=LB[2]-LA[2],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,R=.6-.1*t;shelves.push(spot(p[0]+nx*Math.cos(a)*R,p[1]+Math.sin(a)*R*.8,p[2]+nz*Math.cos(a)*R,[.26,.22,.26],Math.atan2(nx*Math.cos(a),nz*Math.cos(a))));}
 const cluster=(p:V3,n:number,seed:number)=>{for(let i=0;i<n;i++){const a=i*2.4+seed,r=.03+.11*Math.sqrt(i/n),k=.022+.016*noise(i,seed,9);bells.push(spot(p[0]+Math.cos(a)*r,p[1],p[2]+Math.sin(a)*r,[k,k*(2.2+noise(i,seed,4)),k],a,(noise(i,seed,5)-.5)*.5));}};
 for(let i=0;i<9;i++){const t=.12+i*.09;cluster([LA[0]+(LB[0]-LA[0])*t,LA[1]+.56,LA[2]+(LB[2]-LA[2])*t],9,i);}for(let i=0;i<6;i++){const a=i*1.1;cluster([Math.cos(a)*.6,1.06,-.4+Math.sin(a)*.6],8,10+i);}for(let i=0;i<8;i++){const a=i*.8+.3;cluster([Math.sin(a)*2.8,.08,-.4+Math.cos(a)*2.8],7,20+i);}
 // ---- The boardwalk: planks on low posts all the way round, a rail of rope between posts, two ways on.
 const RB=8.2,WB=1.4,n=130;for(let i=0;i<n;i++){const a=i/n*TAU,F=frame(Math.sin(a)*RB,-.4+Math.cos(a)*RB,a+Math.PI/2);F.box(deck,0,.44,0,WB,.05,TAU*RB/n-.02);if(i%5===0)for(const e of [-1,1])F.box(post,e*(WB/2-.1),.21,0,.12,.42,.12);if(i%5===0)F.box(post,0,.38,0,WB,.07,.12);}
 for(const e of [-1,1]){const l:V3[]=[];for(let i=0;i<=64;i++){const a=i/64*TAU;if(Math.abs(Math.sin(a/2))<.12||Math.abs(Math.cos(a/2))<.1){if(l.length>1)railing(post,l.splice(0),.85,1.6,.025);else l.length=0;continue;}l.push([Math.sin(a)*(RB+e*(WB/2-.05)),.46,-.4+Math.cos(a)*(RB+e*(WB/2-.05))]);}if(l.length>1)railing(post,l,.85,1.6,.025);}
 for(const e of [1,-1]){const F=frame(0,-.4+e*(RB+.7),e>0?0:Math.PI);for(let k=0;k<4;k++)F.box(deck,0,(.38-k*.11)/2,.15+k*.3,WB,.38-k*.11,.3,0,'u');}
 {const F=frame(3.4,10.4,-.3);for(const e of [-1,1])F.box(post,e*1,.9,0,.12,1.8,.12);F.box(post,0,1.42,-.03,2.14,1.06,.06);const p=(u:number,v:number):V3=>F.at(u,v,.01);board.quad(p(-1,.92),p(1,.92),p(1,1.92),p(-1,1.92),[0,0,1,1]);}for(const [x,z] of [[-3,10.6],[3,-11.2]] as const)lantern(iron,glow,[x,.05,z],2.6);
 // ---- The forest round the glade, and mist.
 jungleTrees(g,[[-14.6,-7,1.15],[14,-8.4,1.2],[1,-16,1.1]]);for(const p of palmTree())many(g,p.geometry,p.material as T.Material,[spot(-11,0,1.6,.85,1),spot(11.4,0,-1,.9,2)]);
 ferns(g,[[-9.6,-4,2],[9.8,-4.4,2.2],[-10.6,5,1.8],[10.4,4.6,1.7],[-5.6,-11,2],[5.6,-11.4,2.1],[-6,10.6,1.6],[6.6,11.6,1.5],[-1.6,-12.6,2]]);many(g,broadLeaves(),petalsOf(),[[-11.6,-1,1.4],[11.6,2.6,1.3],[-8.4,-9.4,1.5],[8.4,-9.6,1.4]].map(([x,z,k])=>spot(x,.02,z,k,x+z)),false);rocks(boulders,[[-3.6,-6.6,.7,.5],[6.4,1.6,.6,.45]]);
 const mist=vapour(Array.from({length:18},(_,i)=>{const a=i*2.4,r=3+(i%4)*2.2;return {from:[Math.sin(a)*r,1,-.4+Math.cos(a)*r] as V3,drift:[.12,.02,.08] as V3,size:1.4,grow:1.6,life:16+i%5};}),{color:'#e6eee8',thick:.16});g.add(mist.mesh);
 // ---- The mushrooms themselves: a cap with gills beneath, a stem with a skirt; three skins for three kinds.
 const cap=new Mason();turned(cap,[[.13,.02],[.4,-.03],[.8,-.06],[.97,-.04],[1,.02],[.97,.16],[.85,.32],[.62,.46],[.32,.53],[0,.55]],{sides:28,soft:true});turned(cap,[[0,.03],[.13,.02]],{sides:28});
 const stem=new Mason();turned(stem,[[.14,0],[.16,.04],[.12,.3],[.1,.7],[.11,.86],[.2,.82],[.21,.8],[.1,.88],[.09,1]],{sides:14,soft:true});const bell=new Mason();turned(bell,[[.03,0],[.03,.5],[.25,.55],[.5,.6],[.48,.8],[.3,.95],[0,1]],{sides:8,soft:true});
 const shelf=new Mason();turned(shelf,[[0,0],[.8,.06],[1,.1],[.95,.18],[.6,.24],[0,.26]],{sides:14,from:0,to:Math.PI,soft:true});
 const skin=(base:string,spot_:string|null,n:number)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!;x.fillStyle=base;x.fillRect(0,0,256,256);for(let i=0;i<n;i++){x.fillStyle=spot_??'#000';x.globalAlpha=spot_?.95:.12;x.beginPath();x.ellipse((i*97)%256,(i*57)%256,4+(i%4)*3,3+(i%3)*2,i,0,TAU);x.fill();}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);return new T.MeshStandardMaterial({map:t,roughness:.55});};
 many(g,cap.mesh(new T.MeshBasicMaterial()).geometry,skin('#b8231b','#f3eee2',40),red,false);many(g,cap.mesh(new T.MeshBasicMaterial()).geometry,skin('#7a4a26',null,120),brown,false);many(g,cap.mesh(new T.MeshBasicMaterial()).geometry,skin('#e8ddc6','#8a6a48',70),pale,false);
 const st=many(g,stem.mesh(new T.MeshBasicMaterial()).geometry,new T.MeshStandardMaterial({color:'#ffffff',roughness:.7}),stems,false);stemInk.forEach((c,i)=>st.setColorAt(i,c));
 many(g,shelf.mesh(new T.MeshBasicMaterial()).geometry,laid('plaster',.5,'#c08a3e',.85),shelves,false);const lit=shining('#6dffb8',2.6,0);lit.color.set('#d9e6cf');many(g,bell.mesh(new T.MeshBasicMaterial()).geometry,lit,bells,false);
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size)g.add(m.mesh(k,s));};const pic=document.createElement('canvas');pic.width=512;pic.height=256;{const c=pic.getContext('2d')!;c.fillStyle='#efe6cf';c.fillRect(0,0,512,256);c.strokeStyle='#4a3a26';c.lineWidth=8;c.strokeRect(4,4,504,248);const m=(x:number,w:number,h:number,col:string,dots:boolean)=>{c.fillStyle='#f4efe4';c.fillRect(x-w*.12,200-h,w*.24,h);c.fillStyle=col;c.beginPath();c.ellipse(x,200-h,w/2,w*.32,0,Math.PI,0);c.fill();if(dots){c.fillStyle='#fff';for(let i=0;i<6;i++){c.beginPath();c.arc(x-w*.32+i*w*.13,200-h-w*.12-(i%2)*w*.08,w*.04,0,TAU);c.fill();}}};m(100,120,80,'#b8231b',true);m(260,110,60,'#7a4a26',false);m(410,150,110,'#d8cbb0',false);}const pt=new T.CanvasTexture(pic);pt.colorSpace=T.SRGBColorSpace;
 add(moss,rock({color:'#5f7a3a',moss:1,bump:.04,grain:.7}),false);add(bark,barkOf());add(deck,planks({color:'#8e6a46',wide:.16,worn:.35}));add(post,laid('wood',1,'#6e5236',.85));add(iron,new T.MeshStandardMaterial({color:'#2a2d30',roughness:.5,metalness:.6}));add(glow,shining('#ffc27a',5,.3),false);add(board,new T.MeshStandardMaterial({map:pt,roughness:.8}),false);add(boulders,rock({color:'#8d8b7c',moss:.9,lichen:.3,bump:.06,grain:1.3}));
 return {group:g,tick:t=>{mist.time.value=t;}};}
