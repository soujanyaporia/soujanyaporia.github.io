import {box,brace,dot,grid,line,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';

/** Flat shapes drawn to scale, for area, perimeter and circles. */
export type Pt=[number,number];
/** A straight-sided shape through these points of the board. */
export const poly=(id:string,pts:Pt[],fill:Paint,o?:number):Shape=>{const x=pts.reduce((n,p)=>n+p[0],0)/pts.length,y=pts.reduce((n,p)=>n+p[1],0)/pts.length;return {id,k:'poly',x,y,pts:pts.map(p=>[p[0]-x,p[1]-y] as Pt),fill,line:true,...(o===undefined?{}:{o})};};
/** A flat rectangle from its top left corner. */
export const rect=(id:string,x:number,y:number,w:number,h:number,fill:Paint,t?:string,size?:number):Shape=>box(id,x+w/2,y+h/2,w,h,fill,t,{flat:true,line:true,r:.4,...(size?{size}:{})});
/** The lines round a shape: one for each side, in order. */
export const edge=(id:string,pts:Pt[],fill:Paint|((i:number)=>Paint)='ink',w=1.6,closed=true,lag=0):Picture=>pts.slice(0,closed?pts.length:pts.length-1).map((p,i)=>{const q=pts[(i+1)%pts.length];return line(`${id}${i}`,p[0],p[1],q[0],q[1],typeof fill==='function'?fill(i):fill,{w,...(lag?{d:i*lag}:{})});});
/** The square corner mark. `from` is the direction of one arm, in degrees anticlockwise from pointing right. */
export const square=(id:string,x:number,y:number,from:number,r=5.5):Shape=>({id,k:'arc',x,y,r,from,to:from+90,fill:'ink',w:.8});
/** A dashed line, for a height or a cut. */
export const dash=(id:string,x:number,y:number,x2:number,y2:number,fill:Paint='red',w=1.2):Shape=>line(id,x,y,x2,y2,fill,{dash:true,w});
/** A slice of a circle, degrees clockwise from the top. */
export const sector=(id:string,x:number,y:number,r:number,from:number,to:number,fill:Paint,d=0):Shape=>({id,k:'pie',x,y,r,from,to,fill,...(d?{d}:{})});
export const circle=(id:string,x:number,y:number,r:number,fill:Paint='sky'):Shape=>sector(id,x,y,r,0,360,fill);
/** A curved line, degrees clockwise from the top. */
export const curve=(id:string,x:number,y:number,r:number,from:number,to:number,fill:Paint='red',w=1.8,n=Math.max(6,Math.round((to-from)/10))):Picture=>{const at=(d:number):Pt=>[x+Math.sin(d*Math.PI/180)*r,y-Math.cos(d*Math.PI/180)*r];return edge(id,Array.from({length:n+1},(_,i)=>at(from+(to-from)*i/n)),fill,w,false);};
/**
 * A circle of radius r cut into n equal slices. `open` false: the whole circle round (x,y).
 * `open` true: the same slices laid in a row, tips up and down in turn, centred on (x,y).
 */
export const slices=(id:string,x:number,y:number,r:number,n:number,open:boolean,fills:[Paint,Paint]=['orange','yellow']):Picture=>{const a=360/n,h=a/2*Math.PI/180,half=r*Math.sin(h),deep=r*Math.cos(h),left=x-(n/2*2*half+half)/2+half,base=y+deep/2;
 return Array.from({length:n},(_,i)=>{const top=i<n/2,fill=fills[top?0:1];
  if(!open){const from=-90+i*a;return sector(`${id}${i}`,x,y,r,from,from+a,fill);}
  /* The top half of the circle becomes the slices that point up, the bottom half those that point down. */
  const k=top?i:n-1-i;return top?sector(`${id}${i}`,left+k*2*half,base,r,-a/2,a/2,fill):sector(`${id}${i}`,left+k*2*half+half,base-deep,r,180-a/2,180+a/2,fill);});};
/** A wheel that has rolled `turn` of a full turn along the ground from x0. The red trail is the rim it has laid down. */
export const wheel=(id:string,x0:number,ground:number,r:number,turn:number):Picture=>{const x=x0+2*Math.PI*r*turn,y=ground-r;
 return [line(`${id}road`,4,ground+1.4,156,ground+1.4,'grey',{w:1}),line(`${id}trail`,x0,ground,x0+Math.max(.01,2*Math.PI*r*turn),ground,'red',{w:2}),{...circle(`${id}tyre`,x,y,r,'sky'),rot:turn*360},{...line(`${id}spoke`,x,y,x,y+r,'red',{w:1.6}),rot:turn*360},{...line(`${id}left`,x,y,x-r,y,'grey',{w:.9}),rot:turn*360},{...line(`${id}right`,x,y,x+r,y,'grey',{w:.9}),rot:turn*360},dot(`${id}hub`,x,y,1.8,'ink')];};
/** Unit squares in a block, coloured row by row: the first `on` squares are filled. */
export const rows=(id:string,x:number,y:number,c:number,cols:number,n:number,on:number,fill:Paint='orange'):Picture=>grid(id,x,y,c,cols,n,(i,j)=>j*cols+i<on?fill:'white').map((s,i)=>({...s,d:i<on?i*30:0}));
/** A labelled rectangle: its width underneath, its height at the left. */
export const sides=(id:string,x:number,y:number,w:number,h:number,fill:Paint,across:string,up:string,inside='',size=9):Picture=>[rect(`${id}r`,x,y,w,h,fill),text(`${id}a`,x+w/2,y+h+size,across,size),text(`${id}u`,x-3,y+h/2+size*.35,up,size,'ink',{at:'end'}),...(inside?[text(`${id}i`,x+w/2,y+h/2+size*.35,inside,size)]:[])];
export {box,brace,dot,line,text};
/** Unit squares of side c at these places (column, row), from the top left x,y. They arrive one by one. */
export const tiles=(id:string,x:number,y:number,c:number,at:Pt[],fill:Paint|((i:number)=>Paint)='orange',lag=60):Picture=>at.map(([i,j],k)=>box(`${id}${k}`,x+c*(i+.5),y+c*(j+.5),c,c,typeof fill==='function'?fill(k):fill,undefined,{flat:true,line:true,r:.6,d:k*lag}));
/** Every place in a cols by n block, row by row. */
export const block=(cols:number,n:number,c0=0,r0=0):Pt[]=>Array.from({length:cols*n},(_,i)=>[c0+i%cols,r0+Math.floor(i/cols)] as Pt);
/** A shape given in centimetres, drawn u board units to the cm with its first corner offset from x,y. */
export const cm=(x:number,y:number,u:number,pts:Pt[]):Pt[]=>pts.map(([a,b])=>[x+a*u,y+b*u]);
/** The corners of every 1 cm step round a shape with square corners, given in cm. */
export const steps=(pts:Pt[]):Pt[]=>pts.flatMap((p,i)=>{const q=pts[(i+1)%pts.length],n=Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1]);return Array.from({length:n},(_,k)=>[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n] as Pt);});
/** An ant that has walked the first n centimetres round a shape: the path it took is red. */
export const walk=(id:string,x:number,y:number,u:number,pts:Pt[],n:number,lag=0):Picture=>{const s=cm(x,y,u,steps(pts)),all=s.length,at=s[n%all];return [...s.map((p,i)=>{const q=s[(i+1)%all],on=i<n;return line(`${id}${i}`,p[0],p[1],on?q[0]:p[0],on?q[1]:p[1],'red',{w:2.4,...(lag?{d:i*lag}:{})});}).map((l,i)=>i<n?l:{...l,o:0}),dot(`${id}ant`,at[0],at[1],3.2,'ink')];};
/** A piece turned `deg` about the point `on`, so it swings there on screen. Half a turn about the middle of a side lays it on the other side of that side. */
export const turned=(id:string,pts:Pt[],on:Pt,deg:number,fill:Paint):Shape=>({id,k:'poly',x:on[0],y:on[1],pts:pts.map(p=>[p[0]-on[0],p[1]-on[1]] as Pt),fill,line:true,rot:deg});
export const mid=(a:Pt,b:Pt):Pt=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
/** `n` equal steps along a curve (degrees clockwise from the top), both ends included. */
export const round=(x:number,y:number,r:number,from:number,to:number,n:number):Pt[]=>Array.from({length:n+1},(_,i)=>{const d=(from+(to-from)*i/n)*Math.PI/180;return [x+Math.sin(d)*r,y-Math.cos(d)*r] as Pt;});
/** `n` equal steps along a straight side, both ends included. */
export const along=(a:Pt,b:Pt,n:number):Pt[]=>Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n] as Pt);
/** Join runs that meet end to start into one closed path, one point for each step. */
export const path=(...runs:Pt[][]):Pt[]=>runs.flatMap(p=>p.slice(0,-1));
/** An ant that has walked the first n steps of a closed path: the way it came is red. */
export const stroll=(id:string,s:Pt[],n:number):Picture=>{const at=s[n%s.length];return [...s.map((p,i)=>{const q=s[(i+1)%s.length],on=i<n;return {...line(`${id}${i}`,p[0],p[1],on?q[0]:p[0],on?q[1]:p[1],'red',{w:2.2}),...(on?{}:{o:0})};}),dot(`${id}ant`,at[0],at[1],3,'ink')];};
/** The top half of a circle, standing on y. The unseen dot marks its crown, so that the picture is measured properly. */
export const dome=(id:string,x:number,y:number,r:number,fill:Paint):Picture=>[sector(id,x,y,r,-90,90,fill),dot(`${id}crown`,x,y-r,.1,'none')];
