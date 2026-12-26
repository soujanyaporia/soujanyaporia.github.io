import * as T from 'three';
import type {Moving} from '../../game3d/real/landmarks';
import type {V3} from '../mason';
import {chequered,many,meru,noise,offering,rosette,splitGate,spot,stairs,vapour,type Temple} from './turned';
import {grown} from './dino-kit';
import {Coarse,Ink,add,banner,curl,dip,flag,glowing,guardian,lampStone,painted,palmFibre,plants,rampart,sarong,shade,stony,vined,whitened} from './bali-kit';

/**
 * The temple of a thousand steps. One long straight flight climbs a mountain of three walled terraces. On every terrace it passes
 * between the halves of a split gate, watched by a pair of stone guardians in black and white cloth. On top stand five towers with
 * roofs of black palm fibre, the highest with eleven. Front looks to +z; metres.
 */
const GUARD=await grown(guardian());
const L1=2.9,L2=6.7,L3=11.1,W=4.4;
/** The flights: from z0 at height y0 to z1 at height y1. */
const F=[[24.6,.09,16.6,L1,18],[11.4,L1,3,L2,23],[-2.8,L2,-12.8,L3,27]] as const;
export function thousand():Moving{const g=new T.Group(),body=new Ink().ink('#dcdcd4'),art=new Ink(),brick=new Ink(),step=new Ink().ink('#e4ddce'),thatch=new Coarse(),stuff=new Ink(),glow=new Ink(),curls:T.Matrix4[]=[],rose:T.Matrix4[]=[];
 // ---- Three terraces, each with its wall of carved stone and a paved floor.
 rampart(body,art,curls,-22.5,22.5,-19.5,16.6,.02,L1,3.4);rampart(body,art,curls,-17.5,17.5,-24,3,L1,L2,3.4);rampart(body,art,curls,-12.8,12.8,-27.4,-12.8,L2,L3,3.4);
 const floor=(x:number,z0:number,z1:number,y:number)=>{const n=8;for(let i=0;i<n;i++){const a=-x+2*x*i/n,b=-x+2*x*(i+1)/n;step.ink('#cfc7b6',.92+.16*noise(i,y,2)).quad([a,y+.012,z1],[b,y+.012,z1],[b,y+.012,z0],[a,y+.012,z0],[a,-z1,b,-z0]);}};floor(22.8,-19.8,16.9,L1);floor(17.8,-24.3,3.3,L2);floor(13.1,-27.7,-12.5,L3);
 // ---- The long flight, its side walls, landings that run on through the gates.
 for(const [z0,y0,z1,y1,n] of F){step.ink('#e4ddce',1.05);stairs(step,0,z0,y0,z1,y1,W,n);for(const e of [-1,1]){const x=e*(W/2+.42),a=x-.4,b=x+.4,H=.55,p=(X:number,k:number,up:number):V3=>[X,k<0?.05:y0+(y1-y0)*k+up,z0+.35+(z1-z0-.35)*Math.max(0,k)];body.ink('#dcdcd4').quad(p(b,0,-.4),p(b,1,-(y1-y0)),p(b,1,H),p(b,0,H));body.quad(p(a,1,-(y1-y0)),p(a,0,-.4),p(a,0,H),p(a,1,H));const c=(X:number,k:number,u:number):V3=>p(X,k,H+u);body.quad(c(a-.08,0,.12),c(b+.08,0,.12),c(b+.08,1,.12),c(a-.08,1,.12));body.quad(c(b+.08,0,0),c(b+.08,1,0),c(b+.08,1,.12),c(b+.08,0,.12));body.quad(c(a-.08,1,0),c(a-.08,0,0),c(a-.08,0,.12),c(a-.08,1,.12));body.quad(p(a,0,-.4),p(b,0,-.4),p(b,0,H+.12),p(a,0,H+.12));
   /* A post at the foot with a curled leaf, a lantern at the head. */body.box(x,y0+.55,z0+.5,1,1.1,.7);for(const [w,h,y] of [[1.14,.1,1.1],[1.28,.12,1.2],[1.05,.1,1.32]] as const)body.box(x,y0+y+h/2,z0+.5,w,h,w-.3);art.box(x,y0+.58,z0+.86,.62,.62,.06);for(const s of [-1,1])curls.push(spot(x+s*.42,y0+1.4,z0+.7,.62,s>0?-.6:-Math.PI+.6));lampStone(body,glow,curls,x,y0+1.4,z0+.5,.5);
   for(const k of [.34,.68]){const q=p(x,k,H+.12);curls.push(spot(q[0],q[1]-.05,q[2],.62,-Math.PI/2));}lampStone(body,glow,curls,e*3.9,y1,z1-.62,.72);}}
 // ---- Gates on three levels; low walls of brick and stone run out from them.
 const gate=(z:number,y:number,k:number,wide:number)=>{splitGate({body:dip(body,'#dcdcd4'),art,brick:dip(brick,'#ffffff')},curls,rose,{z,y,k,gap:1.75});const x0=1.75+5.3*k;for(const e of [-1,1]){const n=Math.round((wide-x0)/3.1),l=(wide-x0)/n;for(let i=0;i<n;i++){const x=e*(x0+l*(i+.5));body.box(x,y+.14,z,l,.28,.72);brick.box(x,y+.72,z,l,.9,.44);art.box(x,y+.74,z,l*.52,.54,.54);for(const [h,d,q] of [[.09,.56,1.16],[.11,.7,1.25],[.1,.5,1.36]] as const)body.box(x,y+q+h/2,z,l,h,d);const X=e*(x0+l*(i+1));body.box(X,y+.95,z,.74,1.9,.74);art.box(X,y+.92,z,.5,.86,.8);for(const [w,h,q] of [[.88,.1,1.9],[1.04,.12,2.0],[.72,.14,2.12]] as const)body.box(X,y+q+h/2,z,w,h,w);curls.push(spot(X,y+2.24,z,[.9,1.05,.9],-Math.PI/2));for(const s of [-1,1])curls.push(spot(X+s*.36,y+2.1,z+.36,.42,s>0?-.7:-Math.PI+.7));}}};
 gate(14.9,L1,.62,21.6);gate(1.3,L2,.68,16.6);gate(-14.6,L3,.7,12);
 // ---- The guardians, on pedestals, before every gate.
 const who:T.Matrix4[]=[],put=(x:number,y:number,z:number,k:number,t:number)=>{for(const [w,h,q] of [[1.7,.2,0],[1.44,.14,.2],[1.22,.5,.34],[1.4,.1,.84],[1.54,.12,.94]] as const)body.box(x,y+q+h/2,z,w*k,h,w*k*.9);art.box(x,y+.6,z,1.26*k,.36,1.16*k);who.push(spot(x,y+1.05,z,k,t));};
 for(const e of [-1,1]){put(e*4.2,.05,25.2,1.2,-e*.12);put(e*5.2,L1,12.4,1.1,-e*.15);}
 many(g,GUARD,stony(),who);many(g,sarong(),chequered(),who,false);
 // ---- The towers: eleven, nine, seven, five and three roofs.
 const t:Temple={thatch,wood:dip(stuff,'#6d3a26'),stone:dip(body,'#cfc8b8'),gold:dip(stuff,'#c99a3a'),brick:dip(brick,'#ffffff')};meru(t,0,-22.6,L3,11,2.2,1.06);meru(t,-6.2,-22.4,L3,5,1.75,1.12);meru(t,6.2,-22.4,L3,7,1.8,1.05);meru(t,-10.6,-18.8,L3,3,1.35,1.15);meru(t,10.6,-18.8,L3,3,1.4,1.15);meru(t,-13.6,-5.6,L2,2,1.5,1.3);meru(t,13.6,-5.6,L2,2,1.5,1.3);
 // ---- Parasols, tall banners, offerings.
 for(const e of [-1,1]){shade(stuff,e*3.1,L1,12.5,e>0?'#e6b325':'#f3efe2',.92);shade(stuff,e*6.9,L1,12.6,e>0?'#f3efe2':'#e6b325',.92);shade(stuff,e*3.4,L2,-1.9,e>0?'#f3efe2':'#e6b325',.92);shade(stuff,e*2.6,L3,-18.8,e>0?'#e6b325':'#f3efe2',.95);shade(stuff,e*8.4,L3,-17.4,'#f3efe2',.9);
  banner(stuff,e*8.6,.05,22.6,6.4,'#e4b02c','#f4eddc',-e);banner(stuff,e*13.4,.05,20.6,6.2,'#f1ebdc','#b8402c',-e);banner(stuff,e*11.8,L1,8.6,5.6,'#b8402c','#e4b02c',-e);banner(stuff,e*10.8,L2,-3.4,5.4,'#e4b02c','#f4eddc',-e);}
 const gifts:T.Matrix4[]=[];for(let i=0;i<9;i++)for(const e of [-1,1]){const f=F[i%3],k=((i*.618)%1),n=f[4],s=Math.floor(k*n)+1;gifts.push(spot(e*(1.75+.2*noise(i,e,2)),f[1]+(f[3]-f[1])*s/n+.01,f[0]+(f[2]-f[0])*(s-.45)/n,1.15,i*1.7));}for(let i=0;i<9;i++)gifts.push(spot(-2+i*.5,L3+.02,-18.4+.1*Math.sin(i*2),1.3,i));many(g,offering(),painted(),gifts,false);
 // ---- The way from the front, plants at the foot of every wall, trees and palms on the terraces.
 for(let z=31,i=0;z>25.6;z-=.9,i++)for(const e of [-1,0,1])flag(step.ink('#e6dfd0',1.0+.25*noise(i,e,1)),e*1.2+.08*Math.sin(i*2.1+e),.1+.012*noise(i,e,7),z,.56,.4,i*3+e,.16);step.ink('#cfc7b6').box(0,.05,25,6.4,.1,1.4);
 const bush:T.Matrix4[]=[],fern:T.Matrix4[]=[],bed:T.Matrix4[]=[],palm:T.Matrix4[]=[],tree:T.Matrix4[]=[],leaf:T.Matrix4[]=[];for(const e of [-1,1]){for(let i=0;i<13;i++){const x=e*(4.4+i*1.45);if(Math.hypot(x,18)<30.5)bush.push(spot(x,.02,17.8+.4*Math.sin(i*2.7),[.95+.2*noise(i,1,e),.75+.35*noise(i,2,e),.8],i*1.9));if(i<9)bush.push(spot(e*(4.6+i*1.4),L1,4.3+.3*Math.sin(i*1.9),[.85,.65+.35*noise(i,3,e),.75],i*2.3));if(i<6)bush.push(spot(e*(4+i*1.45),L2,-11.6+.2*Math.sin(i*2),[.8,.7+.3*noise(i,4,e),.7],i));if(i%4===1)bed.push(spot(x,.05,19.6,.85,i));if(i%6===1)fern.push(spot(x,.05,19.2,1,i*2));}
  for(let i=0;i<9;i++)bush.push(spot(e*24,.02,14.5-i*3.9,[1,.9+.3*noise(i,5,e),1.1],i*1.7));palm.push(spot(e*19.6,L1,8.6,.95,e),spot(e*25.6,.0,12.4,1.05,e*2),spot(e*20.2,L1,-12,1.05,e*3),spot(e*15.8,L2,-15.4,.9,e*4));tree.push(spot(e*15.2,L1,8.8,.62,e*2),spot(e*15.4,L2,-10.8,.6,e*1.3),spot(e*20,.0,20.4,.7,e*5));leaf.push(spot(e*17,.0,22.4,1.05,e),spot(e*21.6,0,18.6,1,e*3));}
 for(let i=0;i<14;i++)bush.push(spot(-19+i*2.9,.02,-22.2-3.4*Math.cos((i-6.5)*.18),[1.3,1.2,1.2],i));plants(g,{bush,fern,bed,palm,tree,leaf,fine:1});
 // ---- Materials.
 add(g,body,stony());add(g,art,vined());add(g,brick,stony('redbrick',1.7,'#c08a72'));add(g,step,stony('paving',2.2,'#b3ada0'));add(g,thatch,palmFibre());add(g,stuff,painted());add(g,glow,glowing(),false);many(g,curl(),stony(),curls.filter(q=>q.elements[5]>.31),false);many(g,whitened(rosette()),stony(),rose.map(q=>({q,s:Math.hypot(q.elements[0],q.elements[1],q.elements[2])})).sort((a,b)=>b.s-a.s).slice(0,42).map(v=>v.q),false);
 const smoke=vapour([[-1.9,L1+.1,13.4],[1.9,L1+.1,13.4],[0,L3+.2,-18.2]].flatMap(p=>Array.from({length:7},(_,i)=>({from:p as V3,drift:[.09,.34,.05] as V3,size:.12,grow:.75,life:6+i*.13}))),{thick:.2,color:'#dfe3e6'});g.add(smoke.mesh);
 return {group:g,tick:t=>{smoke.time.value=t;}};}
