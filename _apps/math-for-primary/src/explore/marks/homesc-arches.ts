import {Mason,type V3} from '../mason';
import type {Side} from './homesc-parts';

/** An opening with a round top: left, right, foot, where the curve starts, how high it rises. */
export type Opening=[number,number,number,number,number];
/** A wall with arched openings, cut through with their jambs. Openings must not overlap from left to right. */
export function arched(f:Side,m:Mason,u0:number,u1:number,y0:number,y1:number,list:Opening[],deep=.35){let u=u0;for(const [a,b,c,s,r] of [...list].sort((p,q)=>p[0]-q[0])){if(a>u)f.pane(m,u,a,y0,y1);if(c>y0)f.pane(m,a,b,y0,c);f.arch(m,a,b,s,r,y1,deep);f.reveal(m,[a,b,c,s],deep,0,false);u=b;}if(u<u1)f.pane(m,u,u1,y0,y1);}
/** Level courses of another stone that stop at the openings. */
export function courses(f:Side,m:Mason,u0:number,u1:number,y0:number,y1:number,step:number,high:number,out:number,list:Opening[]=[],gap=.12){for(let y=y0;y<y1-high;y+=step){let u=u0;for(const [a,b,c,s,r] of [...list].sort((p,q)=>p[0]-q[0])){if(y+high<c||y>s+r+gap)continue;if(a-gap>u)f.block(m,u,a-gap,y,y+high,0,out,'b');u=b+gap;}if(u<u1)f.block(m,u,u1,y,y+high,0,out,'b');}}
/** A turned stone post, as in a balustrade. */
export function turned(m:Mason,p:V3,h:number,r=.075,n=8){const S:[number,number][]=[[0,1.15],[.08,1.15],[.12,.6],[.3,1.05],[.42,.95],[.72,.5],[.86,.62],[.9,1.1],[1,1.1]];m.sheet(S.length-1,n,(i,j)=>{const a=j/n*Math.PI*2;return [p[0]+Math.sin(a)*S[i][1]*r,p[1]+S[i][0]*h,p[2]+Math.cos(a)*S[i][1]*r];},(i,j)=>[j*.05,i*.1],true);}
/** A balustrade along a wall. */
export function balustrade(f:Side,m:Mason,u0:number,u1:number,y:number,h:number,o:number,every=.24){f.block(m,u0,u1,y,y+.1,o-.14,o+.14);f.block(m,u0,u1,y+h-.12,y+h,o-.15,o+.15);const n=Math.round((u1-u0)/every);for(let i=0;i<n;i++)turned(m,f.at(u0+(i+.5)*(u1-u0)/n,y+.1,o),h-.22,.07,7);}
/** A flat round face looking along x (`d` 1 or -1). */
export const face=(m:Mason,x:number,y:number,z:number,r0:number,r1:number,d:1|-1,n=20)=>m.sheet(1,n,(i,j)=>{const a=j/n*Math.PI*2,r=i?r1:Math.max(.002,r0);return [x,y+Math.sin(a)*r,z+Math.cos(a)*r];},(i,j)=>{const a=j/n*Math.PI*2,r=i?r1:r0;return [Math.sin(a)*r,Math.cos(a)*r];},d>0);
/** The same, looking to +z. */
export const front=(m:Mason,x:number,y:number,z:number,r0:number,r1:number,n=20)=>m.sheet(1,n,(i,j)=>{const a=j/n*Math.PI*2,r=i?r1:Math.max(.002,r0);return [x+Math.cos(a)*r,y+Math.sin(a)*r,z];},(i,j)=>{const a=j/n*Math.PI*2,r=i?r1:r0;return [Math.cos(a)*r,Math.sin(a)*r];});
/** A wheel lying along x. */
export function wheel(rubber:Mason,metal:Mason,x:number,y:number,z:number,r:number,w:number){for(const d of [1,-1] as const){face(rubber,x+d*w/2,y,z,r*.6,r*.94,d,28);face(metal,x+d*w*.38,y,z,.002,r*.6,d,24);metal.sheet(1,24,(i,j)=>{const a=j/24*Math.PI*2;return [x+d*w*(i?.5:.38),y+Math.sin(a)*r*.6,z+Math.cos(a)*r*.6];},(i,j)=>[i,j],d<0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;metal.rod([x+d*w*.38,y+Math.sin(a)*r*.36,z+Math.cos(a)*r*.36],[x+d*w*.46,y+Math.sin(a)*r*.36,z+Math.cos(a)*r*.36],r*.05,6);}metal.rod([x+d*w*.38,y,z],[x+d*w*.52,y,z],r*.2,14,r*.15);face(metal,x+d*w*.52,y,z,.002,r*.15,d,14);}
 const S:[number,number][]=[[-.5,.94],[-.42,1],[.42,1],[.5,.94]];rubber.sheet(3,32,(i,j)=>{const a=j/32*Math.PI*2;return [x+S[i][0]*w,y+Math.sin(a)*S[i][1]*r,z+Math.cos(a)*S[i][1]*r];},(i,j)=>[i,j]);for(let i=0;i<32;i++){const a=i/32*Math.PI*2;for(const e of [-1,1]){const p=(v:number,t:number):V3=>[x+e*v*w,y+Math.sin(a+t)*r*1.012,z+Math.cos(a+t)*r*1.012],A=p(.08,0),B=p(.4,.05),C=p(.4,.14),D=p(.08,.09);e>0?rubber.quad(A,B,C,D):rubber.quad(B,A,D,C);}}}
