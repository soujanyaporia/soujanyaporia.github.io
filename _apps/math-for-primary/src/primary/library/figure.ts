/**
 * One general diagram for paper-style questions: exact points in, a clean labelled figure out.
 * Coordinates are ordinary maths units with y going UP. The drawing is scaled to fit, so a figure
 * built from the question's own numbers is always to scale.
 */
export type Pt=[number,number];
/** 'a' green, 'b' gold, 'c' blue, 'd' pink, 'shade' = the shaded part, 'paper' = background (use it to cut a hole). */
export type Fill='a'|'b'|'c'|'d'|'shade'|'paper'|'none';
export type FigureItem=
 |{k:'poly';p:Pt[];fill?:Fill;dash?:boolean;thin?:boolean}
 |{k:'line';p:Pt[];dash?:boolean;thin?:boolean;arrow?:boolean}
 |{k:'circle';c:Pt;r:number;fill?:Fill;dash?:boolean}
 /** A pie slice from one direction to another, in degrees anticlockwise from east. */
 |{k:'sector';c:Pt;r:number;from:number;to:number;fill?:Fill}
 |{k:'arc';c:Pt;r:number;from:number;to:number;dash?:boolean}
 /** A closed outline of straight and circular edges. `r` makes that edge an arc; `cw` bends it clockwise. */
 |{k:'outline';start:Pt;to:{p:Pt;r?:number;cw?:boolean;large?:boolean}[];fill?:Fill}
 |{k:'dot';at:Pt}
 |{k:'text';at:Pt;t:string;dx?:number;dy?:number;big?:boolean}
 /** Marks angle a–at–b (the smaller one, unless `reflex`). `right` draws the square corner instead. */
 |{k:'angle';at:Pt;a:Pt;b:Pt;t?:string;right?:boolean;reflex?:boolean;far?:number}
 /** Writes a length beside the segment a→b, on its left-hand side; `flip` puts it on the other side. `bar` adds a measuring line. */
 |{k:'side';a:Pt;b:Pt;t:string;flip?:boolean;bar?:boolean}
 /** n little strokes for equal lengths, or n chevrons for parallel lines. */
 |{k:'equal';a:Pt;b:Pt;n?:number}
 |{k:'parallel';a:Pt;b:Pt;n?:number};
export interface FigurePicture {type:'figure';label:string;items:FigureItem[];note?:string}
export interface TablePicture {type:'table';caption:string;head:string[];rows:string[][]}

const rad=(d:number)=>d*Math.PI/180;
/** The point `r` away from `c` in direction `deg` (anticlockwise from east). */
export const polar=(c:Pt,r:number,deg:number):Pt=>[c[0]+r*Math.cos(rad(deg)),c[1]+r*Math.sin(rad(deg))];
export const mid=(a:Pt,b:Pt):Pt=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
export const rect=(x:number,y:number,w:number,h:number):Pt[]=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
/** Third corner of a triangle standing on a→b (a left, b right) with the given angles at a and b. */
export function apex(a:Pt,b:Pt,atA:number,atB:number):Pt{const w=Math.hypot(b[0]-a[0],b[1]-a[1]),tilt=Math.atan2(b[1]-a[1],b[0]-a[0]),r=w*Math.sin(rad(atB))/Math.sin(rad(atA+atB));return [a[0]+r*Math.cos(tilt+rad(atA)),a[1]+r*Math.sin(tilt+rad(atA))];}
/** Size in degrees of angle a–at–b, measured from the drawn points. Checkers use it to read a figure. */
export function angleOf(at:Pt,a:Pt,b:Pt):number{const d=Math.abs(Math.atan2(a[1]-at[1],a[0]-at[0])-Math.atan2(b[1]-at[1],b[0]-at[0]))*180/Math.PI;return d>180?360-d:d;}
export const figure=(label:string,items:FigureItem[],note?:string):FigurePicture=>({type:'figure',label,items,...(note?{note}:{})});
export const table=(caption:string,head:(string|number)[],rows:(string|number)[][]):TablePicture=>({type:'table',caption,head:head.map(String),rows:rows.map(r=>r.map(String))});

/** Points that decide how large the drawing is. */
export function extent(items:FigureItem[]):{x0:number;y0:number;x1:number;y1:number}{
 const p:Pt[]=[];
 for(const i of items){
  if(i.k==='poly'||i.k==='line')p.push(...i.p);
  else if(i.k==='circle')p.push([i.c[0]-i.r,i.c[1]-i.r],[i.c[0]+i.r,i.c[1]+i.r]);
  else if(i.k==='sector'||i.k==='arc'){if(i.k==='sector')p.push(i.c);for(let d=0;d<=24;d++)p.push(polar(i.c,i.r,i.from+(i.to-i.from)*d/24));}
  else if(i.k==='outline'){let from=i.start;p.push(from);for(const e of i.to){p.push(e.p);if(e.r)p.push(...bulge(from,e.p,e.r,!!e.cw,!!e.large));from=e.p;}}
  else if(i.k==='dot'||i.k==='text')p.push(i.at);
 }
 const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return {x0:Math.min(...xs),y0:Math.min(...ys),x1:Math.max(...xs),y1:Math.max(...ys)};
}
/** Sample points along a circular edge, so that curved outlines are measured properly. */
function bulge(a:Pt,b:Pt,r:number,cw:boolean,large:boolean):Pt[]{
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,R=Math.max(r,d/2),h=Math.sqrt(Math.max(0,R*R-d*d/4)),side=(cw!==large)?-1:1;
 const c:Pt=[(a[0]+b[0])/2-side*h*dy/d,(a[1]+b[1])/2+side*h*dx/d];
 let s=Math.atan2(a[1]-c[1],a[0]-c[0]),e=Math.atan2(b[1]-c[1],b[0]-c[0]);
 if(cw){while(e>=s)e-=2*Math.PI;}else while(e<=s)e+=2*Math.PI;
 return Array.from({length:13},(_,i)=>[c[0]+R*Math.cos(s+(e-s)*i/12),c[1]+R*Math.sin(s+(e-s)*i/12)] as Pt);
}
