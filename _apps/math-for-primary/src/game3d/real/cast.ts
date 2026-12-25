import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {baked,Clay} from './sculpt';
import {glass,gloss,matt,mesh,paint,steel,tube,v3} from './kit';

/** Our own characters and vehicle, sculpted in code. Fronts face +z. */
const dark=()=>new T.MeshPhysicalMaterial({color:'#17110d',roughness:.12,clearcoat:1});
const eye=(x:number,y:number,z:number,r:number)=>{const g=new T.Group();for(const s of [-1,1]){g.add(mesh(new T.SphereGeometry(r,20,16),dark(),x*s,y,z,false));g.add(mesh(new T.SphereGeometry(r*.3,10,8),new T.MeshBasicMaterial({color:'#ffffff'}),x*s+r*.3,y+r*.42,z+r*.8,false));}return g;};

/** Every friend shares one friendly shape, with its own colours, ears, muzzle and tail. */
export interface Pet {fur:string;pale:string;deep:string;ear:'round'|'point'|'huge'|'flop';tail:'thick'|'bushy'|'cat'|'none';/** How far the nose sticks out. */nose?:number;mask?:string;tip?:string;rings?:boolean;sheen?:string}
export const PETS={
 otter:{fur:'#7d5238',pale:'#ead3b0',deep:'#5d3a27',ear:'round',tail:'thick'},
 fox:{fur:'#d9692a',pale:'#fbf1e2',deep:'#3b2a24',ear:'point',tail:'bushy',nose:.12,tip:'#fbf1e2'},
 cat:{fur:'#7f8794',pale:'#f3f3f1',deep:'#565d69',ear:'point',tail:'cat',nose:-.04,sheen:'#cfd6e2'},
 corgi:{fur:'#d68a45',pale:'#fff8ec',deep:'#b06a2e',ear:'huge',tail:'none',nose:.06},
 raccoon:{fur:'#8b8a8c',pale:'#eeebe6',deep:'#3a383b',ear:'round',tail:'bushy',nose:.06,mask:'#2f2d31',rings:true,sheen:'#d5d5da'},
 fennec:{fur:'#e6bf86',pale:'#fff6e4',deep:'#b98d56',ear:'huge',tail:'bushy',nose:.04,tip:'#5b4330'},
 dino:{fur:'#6fb04c',pale:'#f3ecb4',deep:'#3f7d3b',ear:'round',tail:'thick',nose:.12,sheen:'#c8e89a'},
} satisfies Record<string,Pet>;
const skins=new Map<string,T.BufferGeometry>();
/** `sit` is the driver: arms forward, no feet showing. */
export function pet(who:keyof typeof PETS,sit=false,scarf='#f2b632'){
 const l:Pet=PETS[who],{fur,pale,deep}=l,n=l.nose??0,key=`${who}${sit}`,scaly=who==='dino';
 const make=()=>{const c=new Clay().egg([0,.62,0],[.44,.62,.4],fur,.1).egg([0,1.1,.02],[.33,.42,.3],fur,.22).egg([0,1.66,.05],[.46,.4,.42],fur,.16)
   .egg([.24,1.52,.27],[.19,.16,.18],l.ear==='point'||l.ear==='huge'?pale:fur,.1,{pair:true}).egg([.11,1.5,.41+n*.6],[.15,.12,.13+n*.5],pale,.07,{pair:true}).egg([0,1.4,.36+n*.4],[.14,.08,.12+n*.4],pale,.06);
  if(scaly)for(let i=0;i<7;i++){const a=i/6,y=2.02-a*1.55,z=-.12-Math.sin(a*2.4)*.34;c.egg([0,y,z],[.06,.13,.13],'#e8a33c',.05);}
  else if(l.ear==='round')c.egg([.37,1.93,-.02],[.11,.11,.07],deep,.06,{pair:true});
  else if(l.ear==='point')c.limb([.27,1.92,0],[.35,2.24,-.02],.13,.03,fur,.08,{pair:true}).limb([.28,1.95,.07],[.34,2.13,.05],.06,.02,pale,.03,{pair:true});
  else if(l.ear==='huge')c.limb([.3,1.9,0],[.52,2.4,-.04],.17,.06,fur,.08,{pair:true}).limb([.32,1.98,.1],[.49,2.3,.05],.09,.03,'#eab9a4',.03,{pair:true});
  if(l.mask)c.egg([.2,1.72,.36],[.2,.12,.16],l.mask,.08,{pair:true,op:'dye'});else if(l.ear==='huge'&&who==='corgi')c.egg([0,1.86,.36],[.07,.3,.2],pale,.07,{op:'dye'});
  if(sit)c.limb([.34,1.16,.05],[.36,.86,.52],.12,.1,fur,.1,{pair:true}).egg([.34,.88,.6],[.12,.1,.12],deep,.06,{pair:true});
  else{c.limb([.34,1.14,.05],[.42,.76,.28],.125,.1,fur,.1,{pair:true}).egg([.4,.7,.34],[.12,.11,.12],deep,.06,{pair:true}).egg([.25,.09,.2],[.17,.1,.28],deep,.08,{pair:true});
   if(l.tail==='thick')c.limb([0,.2,-.3],[.1,.1,-.85],.2,.12,fur,.14).limb([.1,.1,-.85],[.34,.09,-1.25],.12,.05,fur,.1);
   if(l.tail==='cat')c.limb([0,.16,-.32],[.2,.12,-.8],.09,.08,fur,.1).limb([.2,.12,-.8],[.42,.62,-1.02],.08,.075,fur,.08).limb([.42,.62,-1.02],[.36,.95,-.9],.075,.05,deep,.05);
   if(l.tail==='bushy'){c.limb([0,.2,-.3],[.12,.26,-.72],.12,.2,fur,.12).egg([.2,.5,-.98],[.2,.38,.24],fur,.16,{lean:-.5}).egg([.27,.86,-1.12],[.11,.18,.13],l.tip??fur,.1);if(l.rings)for(let i=0;i<3;i++)c.egg([.14+i*.05,.3+i*.24,-.8-i*.12],[.34,.055,.34],deep,.03,{op:'dye',lean:-.5});}
   if(l.tail==='none')c.egg([0,.34,-.4],[.12,.12,.12],pale,.08);}
  return c.egg([0,.68,.3],[.3,.5,.16],pale,.16,{op:'dye'}).egg([0,1.24,.3],[.2,.24,.14],pale,.12,{op:'dye'}).bake(key,[-.78,-.1,-1.45],[.78,2.55,.85],.045);};
 let geo=skins.get(key);if(!geo)skins.set(key,geo=make());const g=new T.Group(),m=new T.MeshPhysicalMaterial({vertexColors:true,roughness:scaly?.5:.72,sheen:scaly?0:.7,sheenRoughness:.5,sheenColor:new T.Color(l.sheen??'#d9a878')});
 g.add(mesh(geo,m),eye(.19,1.74,.4,.073));if(!scaly){const q=mesh(new T.SphereGeometry(.085,18,14),dark(),0,1.6,.545+n*1.05,false);q.scale.set(1.2,.8,.7);g.add(q);}
 const s=mesh(new T.TorusGeometry(.3,.085,12,34),matt(scarf,.85),0,1.3,.03);s.rotation.x=Math.PI/2-.12;g.add(s);
 return g;
}
/** Worlds are thrown away when a child leaves them, and their shapes with them. */
export const forget=()=>{skins.clear();baked.clear();};
export const pal=(who:keyof typeof PETS)=>(star:boolean)=>pet(who,false,star?'#ffc02e':'#35b46f');
/** The driver and paint a child has chosen. Empty means the animal and colour of the place. `HOME` is the file each animal is stored in. */
export const wear:{who:keyof typeof PETS|null;color:string|null}={who:null,color:null};
export const HOME:Record<keyof typeof PETS,string>={otter:'singapore',fox:'alps',cat:'paris',corgi:'london',raccoon:'newyork',fennec:'dubai',dino:'dino'};
/** An open-top tour car, about four units long. */
export function car(local:keyof typeof PETS='otter',paintIt='#e8432f',top?:'taxi'|'rack'){const who=wear.who??local,color=wear.color??paintIt;
 const g=new T.Group(),b=new Clay().box([0,.72,0],[.98,.34,2.08],.3,'#ffffff',.1).box([0,.98,1.25],[.78,.2,.8],.2,'#ffffff',.24).box([0,1.02,-1.45],[.82,.24,.62],.22,'#ffffff',.2).egg([.84,.72,1.28],[.3,.44,.62],'#ffffff',.16,{pair:true}).egg([.84,.74,-1.3],[.32,.48,.68],'#ffffff',.16,{pair:true})
  .box([0,1.22,-.2],[.7,.62,.86],.18,'#ffffff',.05,{op:'cut'}).own((x,y,z)=>Math.max(Math.hypot(y-.44,z-1.28)-.5,.72-Math.abs(x)),'#ffffff',.04,'cut').own((x,y,z)=>Math.max(Math.hypot(y-.44,z+1.3)-.5,.72-Math.abs(x)),'#ffffff',.04,'cut').box([0,.12,0],[1.4,.2,2.6],.02,'#ffffff',.04,{op:'cut'}).bake('car',[-1.3,.2,-2.35],[1.3,1.6,2.35],.034);
 const paintwork=gloss(color);g.add(mesh(b,paintwork));
 const chrome=steel('#f4f7f9',.14),tyre=matt('#1d2024',.85),wheels:T.Object3D[]=[];
 for(const [x,z] of [[-.92,1.28],[.92,1.28],[-.92,-1.3],[.92,-1.3]]){const w=new T.Group(),t=mesh(new T.TorusGeometry(.31,.13,16,36),tyre),h=mesh(new T.CylinderGeometry(.27,.27,.16,28),matt('#fff6e6',.35)),k=mesh(new T.SphereGeometry(.13,18,12),chrome,Math.sign(x)*.07,0,0);t.rotation.y=Math.PI/2;t.scale.z=1.25;h.rotation.z=Math.PI/2;k.scale.x=.5;w.add(t,h,k);for(let i=0;i<5;i++){const a=i/5*6.283,n=mesh(new T.SphereGeometry(.03,8,6),chrome,Math.sign(x)*.085,Math.cos(a)*.19,Math.sin(a)*.19,false);w.add(n);}w.position.set(x,.44,z);g.add(w);wheels.push(w);}
 for(const x of [-.6,.6]){g.add(mesh(new T.SphereGeometry(.2,24,18),chrome,x,.9,1.93));const l=mesh(new T.SphereGeometry(.165,24,18),new T.MeshPhysicalMaterial({color:'#fffbe8',emissive:'#fff0c0',emissiveIntensity:.5,roughness:.05,clearcoat:1}),x,.9,1.99,false);g.add(l);g.add(mesh(new RoundedBoxGeometry(.24,.14,.1,3,.04),new T.MeshPhysicalMaterial({color:'#c3161c',emissive:'#c3161c',emissiveIntensity:.4,roughness:.1,clearcoat:1}),x*1.05,.92,-2.05,false));}
 g.add(tube([v3(-.92,.55,1.72),v3(-.6,.52,2.13),v3(0,.52,2.2),v3(.6,.52,2.13),v3(.92,.55,1.72)],.065,chrome,40,10),tube([v3(-.92,.55,-1.78),v3(-.6,.52,-2.1),v3(0,.52,-2.16),v3(.6,.52,-2.1),v3(.92,.55,-1.78)],.065,chrome,40,10));
 for(const y of [.64,.72,.8])g.add(tube([v3(-.3,y,2.03),v3(0,y,2.08),v3(.3,y,2.03)],.018,chrome,12,6));
 const pane=mesh(new T.CylinderGeometry(1.05,1.12,.5,30,1,true,-.72,1.44),glass('#d8f1f7'),0,1.36,-.26,false);(pane.material as T.Material).side=T.DoubleSide;g.add(pane);g.add(tube(Array.from({length:9},(_,i)=>{const a=-.72+i*.18;return v3(Math.sin(a)*1.05,1.61,-.26+Math.cos(a)*1.05);}),.024,chrome,30,8));
 const hide=matt('#f3e2c4',.6);for(const [z,h] of [[-.75,.5],[-.02,.12]] as [number,number][]){g.add(mesh(new RoundedBoxGeometry(1.26,.2,.56,4,.09),hide,0,.8,z+.2));if(h>.3)g.add(mesh(new RoundedBoxGeometry(1.26,.62,.18,4,.08),hide,0,1.1,z-.12));}
 const wheel=mesh(new T.TorusGeometry(.17,.022,10,30),matt('#2a2320',.4),.3,1.2,.36);wheel.rotation.x=-.5;g.add(wheel);
 const drv=pet(who,true);drv.scale.setScalar(.72);drv.position.set(.3,.58,-.32);g.add(drv);const mate=pet(who,true,'#3fa7c9');mate.scale.setScalar(.6);mate.position.set(-.32,.66,-.36);g.add(mate);
 if(top==='taxi'){const c=paint(256,64,q=>{for(let i=0;i<16;i++)for(let j=0;j<2;j++){q.fillStyle=(i+j)%2?'#17181b':'#fff7dc';q.fillRect(i*16,j*32,16,32);}},{x:2});for(const x of [-1,1]){const b=mesh(new T.PlaneGeometry(1.35,.13),new T.MeshStandardMaterial({map:c,roughness:.35}),x*.992,.8,-.02,false);b.rotation.y=x*Math.PI/2;g.add(b);}g.add(mesh(new RoundedBoxGeometry(.6,.2,.2,3,.06),new T.MeshStandardMaterial({color:'#fff3c4',emissive:'#ffd95c',emissiveIntensity:.5}),0,1.72,.72));}
 if(top==='rack'){g.add(mesh(new T.TorusGeometry(.34,.13,14,32),tyre,0,1.02,-2.22));for(const x of [-.86,.86])g.add(tube([v3(x,1,-.95),v3(x,2.05,-.85),v3(x,2.1,.3),v3(x,1.1,.75)],.04,chrome,24,8));g.add(tube([v3(-.86,2.07,-.85),v3(.86,2.07,-.85)],.04,chrome,2,8),tube([v3(-.86,2.12,.28),v3(.86,2.12,.28)],.04,chrome,2,8));}
 return {group:g,wheels,heads:[drv,mate]};
}
/** The Merlion: a lion’s head on a fish’s body, in pale stone. */
export function merlion(){
 const st='#f3f1ea',sh='#cfccc2',c=new Clay().limb([0,.6,-.3],[0,2.6,-.1],1,.85,st,.3).limb([0,2.6,-.1],[0,4.4,.25],.85,.72,st,.3).egg([0,5.2,.5],[.86,.86,.86],st,.3).egg([.26,4.98,1.24],[.34,.28,.36],st,.14,{pair:true}).egg([0,5.26,1.2],[.25,.24,.44],st,.12).egg([0,4.62,1.12],[.3,.16,.3],st,.1).egg([0,4.8,1.42],[.2,.1,.3],sh,.06,{op:'cut'}).egg([.33,5.52,1.12],[.24,.1,.14],st,.1,{pair:true}).egg([.66,5.98,.42],[.2,.24,.12],st,.1,{pair:true});
 for(let r=0;r<4;r++)for(let i=0;i<13;i++){const a=-2.45+i/12*4.9+Math.PI,R=.98+r*.12,y=5.9-r*.62+Math.cos(a)*.1;c.limb([Math.sin(a)*R*.86,y,.18+Math.cos(a)*R*.74],[Math.sin(a+.12)*R*1.12,y-.66,.1+Math.cos(a+.12)*R*.98],.2,.05,st,.07);}
 c.limb([0,.7,-.6],[.7,.55,-1.5],.7,.4,st,.25).limb([.7,.55,-1.5],[.5,1.7,-2.2],.4,.2,st,.2).egg([.15,2.3,-2.3],[.5,.72,.12],st,.12).egg([.85,2.2,-2.25],[.46,.7,.12],st,.12);
 const geo=c.bake('merlion',[-1.8,-.3,-2.7],[1.8,6.6,2],.08).clone(),p=geo.attributes.position as T.BufferAttribute,C=geo.attributes.color as T.BufferAttribute;
 // Scales on the body: rows of overlapping arcs.
 for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i),z=p.getZ(i);if(y>4||y<.4||z<-1.2)continue;const row=y/.3,k=Math.floor(row),a=Math.atan2(x,z)*3.4+(k%2)*.5,u=(a-Math.floor(a)-.5)*2,e=row-k-(1-Math.sqrt(Math.max(0,1-u*u))),s=e<.16&&e>-.05?.72:1-.12*Math.max(0,1-e);C.setXYZ(i,C.getX(i)*s,C.getY(i)*s,C.getZ(i)*s);}
 const g=new T.Group();g.add(mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.62})));
 for(const x of [-1,1])g.add(mesh(new T.SphereGeometry(.09,14,10),matt('#8b8778',.4),x*.32,5.38,1.27,false));
 return g;
}
