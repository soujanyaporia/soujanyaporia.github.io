import type {Picture,Shape} from './types';

export type Rect=[number,number,number,number];
export const textWidth=(t:string,z:number)=>[...t].reduce((n,c)=>n+(/[iIl.,:;'’|!1 ]/.test(c)?.32:/[mwMW%]/.test(c)?.88:/[A-Z\d+=×÷]/.test(c)?.63:.54),0)*z;
/** Roughly where the words of a shape are drawn. */
export function wordsAt(s:Shape):Rect|null{const w=textWidth;
 if(s.k==='text'){const z=s.size??8,l=w(s.t,z),x=s.at==='start'?s.x:s.at==='end'?s.x-l:s.x-l/2;return s.t?[x,s.y-z*.74,x+l,s.y+z*.2]:null;}
 if(s.k==='frac'){const z=s.size??10,l=Math.max(s.n.length,s.b.length)*z*.62;return [s.x-l/2,s.y-z,s.x+l/2,s.y+z];}
 if(s.k==='brace'){const z=s.size??7.5,l=w(s.t,z),m=(s.x+s.x2)/2,y=s.over?s.y-7.4:s.y+6.8+z*.74;return s.t?[m-l/2,y-z*.74,m+l/2,y+z*.2]:null;}return null;}
/** The box a shape fills: left, top, right, bottom. */
export function edges(s:Shape):Rect{switch(s.k){case 'box':return [s.x-s.w/2,s.y-s.h/2,s.x+s.w/2,s.y+s.h/2];case 'pie':{const at=(d:number):[number,number]=>[Math.sin(d*Math.PI/180)*s.r,-Math.cos(d*Math.PI/180)*s.r],q=[[0,0] as [number,number],at(s.from),at(s.to),...[90,180,270].filter(d=>d>s.from&&d<s.to).map(at)];return [s.x+Math.min(...q.map(v=>v[0])),s.y+Math.min(...q.map(v=>v[1])),s.x+Math.max(...q.map(v=>v[0])),s.y+Math.max(...q.map(v=>v[1]))];}case 'dot':case 'arc':return s.k==='arc'?[s.x,s.y,s.x,s.y]:[s.x-s.r,s.y-s.r,s.x+s.r,s.y+s.r];case 'pic':return [s.x-s.w/2,s.y-s.w/2,s.x+s.w/2,s.y+s.w/2];case 'line':return [Math.min(s.x,s.x2),Math.min(s.y,s.y2),Math.max(s.x,s.x2),Math.max(s.y,s.y2)];case 'hop':return [Math.min(s.x,s.x2),Math.min(s.y-s.up,s.y),Math.max(s.x,s.x2),Math.max(s.y,s.y-s.up)];case 'poly':return [s.x+Math.min(...s.pts.map(p=>p[0])),s.y+Math.min(...s.pts.map(p=>p[1])),s.x+Math.max(...s.pts.map(p=>p[0])),s.y+Math.max(...s.pts.map(p=>p[1]))];default:return wordsAt(s)??[s.x,s.y,s.x,s.y];}}
export const bounds=(p:Picture):Rect=>{const e=p.filter(s=>(s.o??1)>.05).map(edges);return [Math.min(...e.map(q=>q[0])),Math.min(...e.map(q=>q[1])),Math.max(...e.map(q=>q[2])),Math.max(...e.map(q=>q[3]))];};
