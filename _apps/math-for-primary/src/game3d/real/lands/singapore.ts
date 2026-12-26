import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {merlion} from '../cast';
import {fuse,glass,gloss,matt,mesh,paint,rng,steel,tube,v3} from '../kit';
import {bumboat,flyer,helix,lotus,skyline,superTree} from '../landmarks';
import {sands} from '../../../explore/sands';
import type {Place} from '../place';
import type {World} from '../world';

function build(w:World){
  // The hotel of the open world (explore/sands.ts), smaller: its long side runs along the road, its straight side faces the bay.
  w.stand(sands(),.345,30,-Math.PI/2,.42);w.stand(skyline(4,13,[24,92]),.185,52);w.stand(skyline(11,10,[20,80]),.2,92,0,1.12);w.stand(skyline(23,7,[16,60]),.42,96,0,.9);
  // Two round islands in the bay carry the museum and the Merlion.
  w.isle(.445,-22,11.5);w.stand(lotus(),.445,-22,0,.86,.2);
  w.isle(.045,-13,5);const m=w.stand(merlion(),.045,-13,-Math.PI/2-.9,1.15,.7);const base=mesh(new T.CylinderGeometry(2,2.3,.9,40),matt('#e7e3d8',.7),0,-.4,-.3);m.add(base);jet(w,m);
  const a=w.point(.475*w.end,-12,.6),b=w.point(.565*w.end,-10,.6),h=helix(a,b);w.scene.add(fuse(h.group));
  w.stand(flyer(),.62,30,Math.PI/2+.35);
  const r=rng(12);for(const [t,side,hh] of [[.7,19,25],[.715,31,30],[.735,17,20],[.75,29,33],[.765,18,24],[.785,27,27],[.8,17,19]])w.stand(superTree(hh,Math.floor(r()*99)),t,side,r()*6);
  // The cooled domes.
  for(const [t,side,x,y,z] of [[.69,62,26,19,16],[.755,64,21,25,15]]){const d=new T.Group(),half=new T.SphereGeometry(1,40,18,0,6.2832,0,Math.PI/2);d.add(mesh(half,glass('#cfe9ee')));const ribs=steel('#f7f8f8',.35);for(let i=0;i<15;i++){const u=-.93+i*.133,q=Math.sqrt(1-u*u);const c=tube(Array.from({length:15},(_,j)=>{const g=j/14*Math.PI;return v3(u,Math.sin(g)*q,Math.cos(g)*q);}),.012,ribs,40,5);d.add(c);}const inner=mesh(new T.SphereGeometry(.86,24,12,0,6.2832,0,Math.PI/2),matt('#5f9a4c'),0,0,0,false);inner.scale.y=.45;d.add(inner);w.stand(d,t,side,Math.PI/2);d.scale.set(z*1.3,y,x);}
  w.stand(skyline(41,12,[26,120]),.56,112,0,.7);w.stand(skyline(52,12,[26,130]),.74,122,0,.62);w.stand(skyline(63,9,[22,90]),.04,104,0,.75);
  houses(w);
  for(let i=0;i<5;i++){const b=bumboat(['#c8402f','#2f7d5b','#2c6da3','#d08a24','#8a3e6b'][i]);fuse(b.group);b.group.scale.setScalar(1.25);w.sail(b.group,i);}
}
/** Water from the Merlion’s mouth. */
function jet(w:World,m:T.Object3D){const n=paint(64,256,c=>{const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(235,248,255,.5)');c.fillStyle=g;for(let i=0;i<70;i++){c.globalAlpha=.25+Math.random()*.5;c.fillRect(Math.random()*64,0,1+Math.random()*4,256);}},{x:3});
  const p=Array.from({length:9},(_,i)=>{const t=i/8;return v3(0,4.8+t*.7-t*t*6.8,1.6+t*5.2);}),f=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),30,.2,12),new T.MeshStandardMaterial({map:n,color:'#f4fcff',transparent:true,opacity:.75,roughness:.1,emissive:'#bfe6f5',emissiveIntensity:.25}),0,0,0,false);m.add(f);w.moving.push({group:new T.Group(),tick:t=>{n.offset.y=t*1.2;}});}
/** A row of painted shophouses with shutters, tiles and five-foot ways. */
function houses(w:World){const pal=[['#e9a7a0','#fff4e6','#2f7d78'],['#8fc7bd','#fffaf0','#b5493c'],['#f2cd7c','#fff8e8','#2d6a8a'],['#a9c4e4','#ffffff','#8a4a2f'],['#f0b48a','#fff6ea','#3c6d4a'],['#c9b3dc','#fffaf4','#3b5f8f'],['#bcd59a','#fffdf2','#a34b3b']],W=5.4,H=9;
  const fronts=pal.map(([wall,trim,shut],k)=>paint(384,640,c=>{c.fillStyle=wall;c.fillRect(0,0,384,640);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,0,384,300);c.fillStyle=trim;for(const y of [0,28,212,238,424])c.fillRect(0,y,384,y===28||y===238?7:18);for(const x of [0,368])c.fillRect(x,0,16,640);
    for(const y of [58,266])for(let i=0;i<3;i++){const x=36+i*108;c.fillStyle=trim;c.beginPath();c.roundRect(x-8,y-8,112,140,k%2?[56,56,0,0]:[8,8,0,0]);c.fill();c.fillStyle='#24323c';c.beginPath();c.roundRect(x,y,96,126,k%2?[48,48,0,0]:4);c.fill();c.fillStyle=shut;for(const q of [0,64])c.fillRect(x+q,y+(k%2?26:4),32,(k%2?100:122));c.fillStyle='rgba(0,0,0,.2)';for(let j=0;j<11;j++)for(const q of [3,67])c.fillRect(x+q,y+32+j*8,26,2.5);}
    c.fillStyle='#2a2f35';c.fillRect(20,456,344,184);c.fillStyle='#ffe2a6';c.fillRect(34,474,130,166);c.fillRect(250,474,100,100);c.fillStyle=shut;c.fillRect(176,470,62,170);c.fillStyle=trim;c.fillRect(20,448,344,12);c.fillRect(172,456,7,184);c.fillRect(238,456,7,184);}));
  const tile=paint(256,256,c=>{c.fillStyle='#b9573a';c.fillRect(0,0,256,256);for(let y=0;y<8;y++)for(let x=0;x<16;x++){c.fillStyle=`hsl(${12+(x*7+y*3)%8},55%,${40+(x*5+y*11)%13}%)`;c.beginPath();c.roundRect(x*16+1,y*32,14,34,[0,0,8,8]);c.fill();}},{x:2,y:2}),roof=matt('#ffffff',.8,{map:tile}),side=fronts.map((_,k)=>matt(pal[k][0],.85));
  const awn=pal.map(p=>gloss(p[2]));const gable=new T.CylinderGeometry(2.9,2.9,W-.1,3,1).rotateZ(Math.PI/2);gable.scale(1,.55,1.35);
  const n=17;for(let i=0;i<n;i++){const s=(.835+i*(.135/n))*w.end,k=(i*3+Math.floor(i/3))%7,h=H*(.94+(i%3)*.06),g=new T.Group();g.add(mesh(new T.BoxGeometry(W,h,8),[side[k],side[k],side[k],side[k],matt('#ffffff',.8,{map:fronts[k]}),side[k]],0,h/2,0),mesh(gable,roof,0,h+.75,-.1),mesh(new RoundedBoxGeometry(W-.3,.12,1.5,2,.05),awn[k],0,h*.31,4.6));for(const x of [-W/2+.25,W/2-.25])g.add(mesh(new T.CylinderGeometry(.16,.18,h*.3,14),matt(pal[k][1]),x,h*.15,5.1));w.stand(g,s/w.end,14.2,-Math.PI/2);}
  w.stand(skyline(31,6,[10,64]),.9,84,0,.62);}

export const singapore:Place={
 hello:[0.7,1.5],clay:'singapore', lawn:['#71a843',['#4d8a30','#8cc052','#a5cf66','#5c9838','#7fb548']],hills:[3,11,16],road:'asphalt',shore:'quay',water:0x1590a8,fog:'#cfe6f2',
 // Trumpet trees turn Singapore’s roads pink after a dry spell.
 tints:{trumpet:{from:'CommonTree_5',dark:[.55,.16,.3],light:[1,.62,.74]}},
 plants:{water:['palm',.5,3],shade:[['CommonTree_1','CommonTree_3','trumpet'],.72],groves:['TwistedTree_1','TwistedTree_3','CommonTree_1','CommonTree_3','CommonTree_5','palm','trumpet'],belt:['CommonTree_3','CommonTree_5'],beds:[['Bush_Common',.7,.5],['Bush_Common_Flowers',.8,1],['Fern_1',.24,.5],['Plant_1_Big',.42,.4],['Flower_3_Group',.62,1],['Flower_4_Group',.58,1],['Grass_Common_Short',.75,1.4]]},
 free:(t,o,r)=>!((t>.27&&t<.415&&o>7.5&&o<50)||(t>.11&&t<.245&&o>30)||(t>.58&&t<.66&&o>12&&o<46)||(t>.82&&t<.98&&o>7.5&&o<21)||(t>.68&&t<.81&&o>13&&o<35&&r()<.8)),
 isles:[[.445,-22,9.6],[.045,-13,3.4]],build,
};
