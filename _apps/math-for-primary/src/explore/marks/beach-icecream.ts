import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {DAY} from '../alive';
import {shining} from '../stuff';
import {at,bushes,canvas,coat,crafted,fused,Mason,planks,TAU} from './homes-parts';
import {clear,side} from './homesc-parts';
import {gull,gullCoat} from './coast-kit';
import {turned} from './turned';
import {bar,beachSand,dice,many,parasol,sculpt,spot} from './shores-kit';

/**
 * The ice cream hut: a small kiosk of painted boards on a deck above the sand. Its front opens in a wide serving hatch under a
 * striped awning; behind the glass of the freezer lie tubs of every colour, and a big cone of real waffle with two scoops stands on
 * the roof. Tables with parasols, a sign with a picture, bulbs strung across the deck. The front looks to +z; measures are metres.
 */
const R=8.6,DY=.25,W=4.2,D=2.8,Z0=-3.1,Z1=Z0+D,H=2.5,TOPY=DY+H;
export function icecream():Moving{const g=new T.Group(),r=dice(4),sand=new Mason(),deck=new Mason(),beam=new Mason(),boards=new Mason(),inner=new Mason(),trim=new Mason(),steel=new Mason(),glass=new Mason(),cloth=new Mason(),light=new Mason(),wafer=new Mason(),wire=new Mason(),art=new Mason(),dark=new Mason();
 const ground=(x:number,z:number)=>.03+.025*(.5+.5*Math.sin(x*.9+z*.6));
 sand.sheet(30,96,(i,j)=>{const a=j/96*TAU,q=R*i/30,x=Math.sin(a)*q,z=Math.cos(a)*q;return [x,ground(x,z),z];},(i,j)=>[i,j]);
 // ---- The deck on short posts, two wide steps down to the sand.
 const dx=3.7;for(let i=0;i<5;i++)for(let k=0;k<3;k++)beam.box(-dx+.3+i*(2*dx-.6)/4,(DY-.05)/2,-3.2+k*2.6,.12,DY-.05,.12,0,'tu');
 deck.box(0,DY-.025,-.6,2*dx,.05,5.8,0,'u');for(const [z,y] of [[2.55,.17],[2.85,.09]] as const){deck.box(0,y-.025,z,2*dx-.4,.05,.3,0,'u');beam.box(0,(y-.05)/2,z,2*dx-.4,y-.05,.28,0,'tu');}
 beam.box(0,DY-.13,2.32,2*dx,.2,.04);beam.box(0,DY-.13,-3.52,2*dx,.2,.04);for(const e of [-1,1])beam.box(e*dx,DY-.13,-.6,.04,.2,5.84);
 // ---- The hut: walls of boards, a serving hatch in front, a door at the side, a flat roof with a white edge.
 const fr=side(0,Z1,0),fi=side(0,Z1-.1,Math.PI),lr=side(W/2,(Z0+Z1)/2,Math.PI/2),li=side(W/2-.1,(Z0+Z1)/2,-Math.PI/2),lf=side(-W/2,(Z0+Z1)/2,-Math.PI/2),lfi=side(-W/2+.1,(Z0+Z1)/2,Math.PI/2),bk=side(0,Z0,Math.PI),bki=side(0,Z0+.1,0);
 const hatch:[number,number,number,number]=[-1.35,1.35,DY+1.0,DY+2.08],door:[number,number,number,number]=[-.9,-.05,DY,DY+2.05];
 fr.holes(boards,-W/2,W/2,DY,TOPY,[hatch],.1);fi.holes(inner,-W/2+.1,W/2-.1,DY,TOPY,[[-1.35,1.35,hatch[2],hatch[3]]],0);
 lr.holes(boards,-D/2,D/2,DY,TOPY,[door],.1);li.holes(inner,-D/2+.1,D/2-.1,DY,TOPY,[[.05,.9,DY,DY+2.05]],0);lf.pane(boards,-D/2,D/2,DY,TOPY);lfi.pane(inner,-D/2+.1,D/2-.1,DY,TOPY);bk.pane(boards,-W/2,W/2,DY,TOPY);bki.pane(inner,-W/2+.1,W/2-.1,DY,TOPY);
 inner.quad([-W/2,TOPY-.02,Z0],[W/2,TOPY-.02,Z0],[W/2,TOPY-.02,Z1],[-W/2,TOPY-.02,Z1]);
 trim.box(0,TOPY+.09,(Z0+Z1)/2,W+.5,.18,D+.5);trim.box(0,TOPY+.2,(Z0+Z1)/2,W+.42,.04,D+.42);
 for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])trim.box(x*(W/2+.02),DY+H/2,z>0?Z1+.02:Z0-.02,.12,H,.12);trim.box(0,DY+.08,Z1+.03,W,.16,.05);
 // The frame of the hatch, a steel counter outside it, and the door of the side with its panels and handle.
 for(const e of [-1,1])fr.block(trim,e>0?1.35:-1.47,e>0?1.47:-1.35,DY+.95,DY+2.14,-.1,.05);fr.block(trim,-1.47,1.47,DY+2.08,DY+2.18,-.1,.05);fr.block(steel,-1.6,1.6,DY+.97,DY+1.02,-.05,.42);for(const e of [-1,1])bar(steel,[e*1.3,DY+.98,Z1+.38],[e*1.3,DY+.55,Z1+.02],.03,.03);
 lr.pane(trim,-.9,-.05,DY+.02,DY+2.03,-.03);for(const [a,b,c,d] of [[-.82,-.13,DY+1.1,DY+1.95],[-.82,-.13,DY+.12,DY+1.0]])lr.block(boards,a,b,c,d,-.03,0);lr.block(steel,-.2,-.12,DY+1.02,DY+1.06,0,.06);
 // The awning: striped canvas sloping out over the hatch, a valance that waves at its edge, thin steel arms.
 {const y0=DY+2.42,y1=DY+2.02,z1=Z1+1.15,n=24;cloth.sheet(1,n,(i,j)=>{const x=-1.75+3.5*j/n;return i?[x,y1,z1]:[x,y0,Z1+.02];},(i,j)=>[j/n*3.5/.35,i*1.3]);
  cloth.sheet(1,n*2,(i,j)=>{const x=1.75-3.5*j/(n*2),k=(j%4)/4,d=.18-.06*Math.sin(k*Math.PI);return [x,y1-(i?0:d),z1];},(i,j)=>[j/(n*2)*3.5/.35,i*.2]);
  for(const e of [-1,1]){steel.rod([e*1.7,DY+1.55,Z1+.03],[e*1.7,y1+.02,z1-.04],.018,6);steel.rod([e*1.7,y0+.04,Z1+.02],[e*1.7,y1+.02,z1-.04],.012,6);}steel.rod([-1.76,y1+.01,z1],[1.76,y1+.01,z1],.015,6);}
 // ---- Inside: the freezer with its sloping glass and the tubs, a back counter with cones and a soft-ice machine, a picture menu.
 const tubs:[Mason,string][]=['#f2b8c6','#f3e6c4','#9fd8b8','#6b4330','#f5d36b','#c9a0dc','#f08a6a','#a8d8ef','#fff4e6','#e45b7a','#cfe9a0','#8a5a3c'].map(c=>[new Mason(),c]);
 {const z=Z1-.55,y=DY+.92;steel.box(0,(DY+y)/2,z,2.5,y-DY,.7,0,'u');dark.box(0,y+.005,z,2.3,.01,.55);for(let i=0;i<12;i++){const x=-1.0+(i%6)*.4,zz=z-.12+Math.floor(i/6)*.26,m=tubs[i][0];m.box(x,y+.05,zz,.34,.1,.22);for(let k=0;k<3;k++)m.rod([x-.08+k*.08,y+.09,zz+(r()-.5)*.06],[x-.08+k*.08,y+.14,zz],.045,8,.02,true);}
  glass.quad([-1.2,y+.32,z-.3],[1.2,y+.32,z-.3],[1.2,y+.02,z+.34],[-1.2,y+.02,z+.34]);for(const e of [-1,1])steel.box(e*1.22,y+.17,z,.04,.32,.66);steel.box(0,y+.33,z-.3,2.48,.04,.05);}
 {const z=Z0+.45,y=DY+.92;trim.box(0,(DY+y)/2,z,3.6,y-DY,.6,0,'u');steel.box(0,y+.02,z,3.66,.04,.64);
  steel.box(-1.1,y+.38,z,.55,.72,.5);for(const e of [-1,1]){steel.rod([-1.1+e*.13,y+.45,z+.25],[-1.1+e*.13,y+.3,z+.3],.025,8);steel.rod([-1.1+e*.13,y+.62,z+.26],[-1.1+e*.13,y+.72,z+.32],.01,5,.01,true);}
  for(let k=0;k<4;k++)turned(wafer,[[.0,y+.04],[.035,y+.04],[.035,y+.06+k*.015],[.04,y+.3+k*.015],[.0,y+.3+k*.015]],{x:.4+k*.14,z,sides:12});
  for(const [x,c] of [[1.1,'#f5d36b'],[1.35,'#e45b7a'],[1.6,'#9fd8b8']] as const){const m=tubs.find(t=>t[1]===c)![0];turned(m,[[.07,y+.04],[.08,y+.24],[0,y+.25]],{x,z:z-.05,sides:12});}
  // The menu: coloured squares in rows, each with a little cone drawn beside it.
  art.quad([-1.5,DY+1.45,Z0+.125],[1.5,DY+1.45,Z0+.125],[1.5,DY+2.25,Z0+.125],[-1.5,DY+2.25,Z0+.125],[0,0,1,1]);trim.box(0,DY+1.85,Z0+.11,3.1,.9,.02);}
 light.box(0,TOPY-.04,(Z0+Z1)/2,2.6,.03,.3);
 // ---- The big cone on the roof: waffle, two scoops that have run a little, standing on a steel bracket.
 const cy=TOPY+.25;{turned(wafer,[[.0,cy],[.07,cy+.25],[.36,cy+1.25],[.43,cy+1.3],[.43,cy+1.38],[.38,cy+1.4]],{z:(Z0+Z1)/2,sides:40});steel.rod([0,TOPY+.2,(Z0+Z1)/2],[0,cy+.6,(Z0+Z1)/2],.06,10);steel.box(0,TOPY+.24,(Z0+Z1)/2,.8,.06,.8);
  const scoop=(m:Mason,y:number,s:number)=>{const l:[number,number][]=[[.0,y],[.3*s,y+.02],[.44*s,y+.04],[.47*s,y+.1],[.43*s,y+.2],[.46*s,y+.26],[.44*s,y+.36],[.36*s,y+.5],[.22*s,y+.6],[.08*s,y+.64],[0,y+.645]];turned(m,l,{z:(Z0+Z1)/2,sides:40,soft:true});};
  const pink=tubs[0][0],cream=tubs[1][0];scoop(cream,cy+1.28,1);scoop(pink,cy+1.78,.86);
  for(let i=0;i<7;i++){const a=i/7*TAU+.3,l=.12+r()*.14;cream.rod([Math.sin(a)*.45,cy+1.4,(Z0+Z1)/2+Math.cos(a)*.45],[Math.sin(a)*.4,cy+1.4-l,(Z0+Z1)/2+Math.cos(a)*.4],.04,6,.025,true);}}
 // ---- On the deck: two round tables with small parasols and four chairs each side, planters with shrubs, a bin.
 const shades:T.Matrix4[]=[],chairs:T.Matrix4[]=[],green:T.Matrix4[]=[];for(const [x,z] of [[-2.35,.9],[2.35,.9]] as const){shades.push(spot(x,DY,z,.82,r()));turned(trim,[[.32,DY],[.32,DY+.02],[.05,DY+.04],[.035,DY+.7],[.4,DY+.72],[.4,DY+.75],[0,DY+.75]],{x,z,sides:28});for(const a of [0,Math.PI*.95])chairs.push(spot(x+Math.sin(a+.6)*.68,DY,z+Math.cos(a+.6)*.68,1,a+.6+Math.PI));}
 for(const [x,z] of [[-3.35,-2.9],[3.35,-2.9],[-3.35,2.0],[3.35,2.0]] as const){beam.box(x,DY+.25,z,.55,.5,.55);beam.box(x,DY+.51,z,.6,.04,.6);green.push(at(x,DY+.5,z,[.6,.55,.6],x*3+z));}
 {const x=-3.1,z=-.6;turned(steel,[[.24,DY],[.26,DY+.85],[.27,DY+.88],[.2,DY+.9],[0,DY+.9]],{x,z,sides:20});}
 // A chair: a frame of bent tube, a seat and back of slats.
 const chair=new Mason(),seatM=new Mason();{const y=.46;for(const e of [-1,1]){chair.rod([e*.21,0,.2],[e*.21,y,.18],.012,6);chair.rod([e*.21,0,-.2],[e*.21,y,-.18],.012,6);chair.rod([e*.21,y,-.18],[e*.21,y+.42,-.26],.012,6);}chair.rod([-.21,y-.02,.18],[.21,y-.02,.18],.01,5);for(let i=0;i<5;i++)seatM.box(0,y+.015,-.16+i*.085,.44,.02,.07);for(let i=0;i<3;i++){const k=.16+i*.11;seatM.box(0,y+k,-.18-k*.19,.44,.07,.02,0);}}
 // ---- The sign in the sand: two boards with a picture of a cone and a scoop, on a frame that opens like an A.
 {const x=2.2,z=4.6,y=ground(x,z),t=-.3,c=Math.cos(t),s=Math.sin(t),P=(u:number,h:number,v:number):V3=>[x+u*c+v*s,y+h,z-u*s+v*c];for(const e of [1,-1]){const top=P(0,1.05,e*.05),bot=(u:number):V3=>P(u,0,e*.38);art.quad(e>0?P(-.3,.25,e*.31):P(.3,.25,e*.31),e>0?P(.3,.25,e*.31):P(-.3,.25,e*.31),e>0?P(.3,1.0,e*.08):P(-.3,1.0,e*.08),e>0?P(-.3,1.0,e*.08):P(.3,1.0,e*.08),[0,0,1,1]);for(const u of [-.33,.33])bar(beam,bot(u),[top[0]+u*c,top[1],top[2]-u*s],.05,.05);}}
 // ---- Bulbs strung from the roof to two posts at the front of the deck.
 const bulbs:T.Matrix4[]=[];{const posts:V3[]=[[-3.55,DY+2.7,2.15],[3.55,DY+2.7,2.15]];for(const p of posts){beam.box(p[0],(DY+p[1])/2,p[2],.1,p[1]-DY,.1);steel.rod(p,[p[0],p[1]+.08,p[2]],.05,8,.01,true);}
  const runs:[V3,V3][]=[[[-W/2-.2,TOPY+.02,Z1+.2],posts[1]],[[W/2+.2,TOPY+.02,Z1+.2],posts[0]],[posts[0],posts[1]]];for(const [a,b] of runs){let l=a;const n=14;for(let i=1;i<=n;i++){const k=i/n,p:V3=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-Math.sin(k*Math.PI)*.35,a[2]+(b[2]-a[2])*k];wire.rod(l,p,.006,4);if(i<n)bulbs.push(at(p[0],p[1]-.06,p[2]));l=p;}}}
 // ---- Materials.
 const add=(m:Mason,k:T.Material,s=true)=>{if(m.size){const o=m.mesh(k,s);g.add(o);return o;}return null;};
 add(sand,beachSand('#e7d2a3','smoothstep(5.,2.5,length(q-vec2(0.,1.)))*.7'),false);add(deck,planks({color:'#b28b64',wide:.14,long:3,gap:.01,worn:.35}));add(beam,planks({color:'#8f7a63',wide:.16,long:2.6,gap:.004,worn:.6}));
 add(boards,planks({color:'#a9dccd',wide:.12,long:4.4,gap:.007,worn:.12,rough:.6}));add(inner,planks({color:'#f1ebdf',wide:.12,long:3,gap:.004,worn:.05,rough:.7}));add(trim,coat('#f4f2ec',.5));add(steel,coat('#c7cdd0',.28,.85));add(dark,coat('#7b8a90',.4,.3),false);
 {const o=add(glass,clear('#e6f2f4',.18),false);if(o)o.renderOrder=3;}add(cloth,canvas('#e9758f','#f6f1e7',.3),true);add(light,shining('#fff2d8',4,.8),false);add(wire,coat('#222628',.6),false);
 add(wafer,crafted('waffle',`vec2 p=vAt*vec2(1.,1.)/.07;float a=abs(fract((p.x+p.y)*.5)-.5),b=abs(fract((p.x-p.y)*.5)-.5),w=max(fwidth(p.x),1e-4)*.5,ridge=max(1.-smoothstep(.08,.08+w,a),1.-smoothstep(.08,.08+w,b));c=mix(vec3(.78,.55,.27),vec3(.6,.38,.17),ridge)*(.9+.2*n3(vOwn*12.));ro=.75;bump=ridge*.004;`));
 {const o=fused(tubs.filter(t=>t[0].size),crafted('ice',`float s=n3(vOwn*40.),f=fb3(vOwn*9.);c*=.92+.12*f;ro=.55-.25*s;bump=f*.008+s*.001;`));sculpt(o.geometry,.012,.12);g.add(o);}
 add(art,crafted('picture',`vec2 p=vAt;float row=floor(p.y*4.),col=floor(p.x*3.);vec2 f=fract(p*vec2(3.,4.));vec3 ink=vec3(.95,.93,.88);float on=step(.12,f.x)*step(f.x,.42)*step(.2,f.y)*step(f.y,.8);vec3 k=vec3(h1(vec2(row,col)),h1(vec2(row,col)+3.),h1(vec2(row,col)+7.));c=mix(vec3(.16,.32,.36),mix(vec3(.95,.6,.7),vec3(.95,.9,.7),k.x)*(.8+.3*k.y),on);vec2 q=f-vec2(.7,.5);float cone=step(abs(q.x),.07*(.5-q.y)/.4)*step(-.35,q.y)*step(q.y,.05),ball=step(length(q-vec2(0.,.13)),.12);c=mix(c,vec3(.82,.6,.3),cone);c=mix(c,mix(vec3(.96,.7,.78),vec3(.66,.88,.75),k.z),ball);ro=.6;`,{more:'uniform float uDay;',uniforms:{uDay:DAY},glow:'c*.25*(1.-uDay)'}),false);
 const umb=parasol(1.15,2.05);many(g,umb.cloth,canvas('#2b8a92','#f6f1e7',.05),shades,true);many(g,umb.frame,coat('#e9e6df',.4,.3),shades,false);
 many(g,chair.mesh(new T.Material()).geometry,coat('#2b6f78',.35,.6),chairs,true);many(g,seatM.mesh(new T.Material()).geometry,planks({color:'#c89b6a',wide:.07,long:.5,gap:.002}),chairs,true);bushes(g,green);
 many(g,new T.SphereGeometry(.034,10,8),shining('#ffd79a',7,.35),bulbs,false);many(g,gull(),gullCoat(),[at(1.2,TOPY+.22,Z1+.15,1,.4),at(-2.9,DY+.53,2.0,1,-1.1)],true);
 return {group:g};}
