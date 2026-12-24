import {line,text} from '../../stage/kit';
import type {Paint,Picture,Shape} from '../../stage/types';

/** Drawing helpers for the shapes, solids and volume lessons. */
export type Pt=[number,number];
/** A straight-sided shape given by where its corners are on the board. */
export const poly=(id:string,pts:Pt[],fill:Paint,more:Partial<Extract<Shape,{k:'poly'}>>={}):Shape=>({id,k:'poly',x:0,y:0,pts,fill,line:true,...more});
export const seg=(id:string,a:Pt,b:Pt,fill:Paint='ink',w=1,dash=false):Shape=>line(id,a[0],a[1],b[0],b[1],fill,{w,dash});

/** Front, top and side paints of a solid. */
export type Tone=[Paint,Paint,Paint];
export const BLUE:Tone=['sky','pale','blue'],GOLD:Tone=['yellow','pale','orange'],ORANGE:Tone=['orange','yellow','brown'],GREEN:Tone=['lime','pale','green'],PINK:Tone=['pink','pale','red'],GHOST:Tone=['pale','white','grey'];

/** How far one unit of depth moves a point to the right and up. */
export const DX=.5,DY=.4;
export interface CubeOpts {
 tone?:Tone|((i:number,d:number,k:number)=>Tone);
 /** Which cubes are there. */
 show?:(i:number,d:number,k:number)=>boolean;
 /** Extra space between layers, so they can be told apart. */
 lift?:number;
}
/** Where the left edge must be for a block L long and D deep to sit with its middle at cx. */
export const midX=(cx:number,u:number,L:number,D:number)=>cx-(L+D*DX)*u/2;
/** Where the bottom must be for a block D deep and H high to sit with its middle at cy. */
export const midY=(cy:number,u:number,D:number,H:number,lift=0)=>cy+((H+D*DY)*u+(H-1)*lift)/2;
/**
 * Unit cubes, L along the front, D going back, H high. x and y are the front bottom left corner.
 * They are drawn back to front, so nearer cubes cover farther ones. Ids follow each cube, so layers glide.
 */
export function cubes(id:string,x:number,y:number,u:number,L:number,D:number,H:number,o:CubeOpts={}):Picture{
 const out:Picture=[],has=(i:number,d:number,k:number)=>i>=0&&d>=0&&k>=0&&i<L&&d<D&&k<H&&(o.show?.(i,d,k)??true),a=u*DX,b=u*DY,lift=o.lift??0;
 for(let d=D-1;d>=0;d--)for(let k=0;k<H;k++)for(let i=0;i<L;i++){if(!has(i,d,k))continue;
  const X=x+i*u+d*a,Y=y-k*(u+lift)-d*b,t=typeof o.tone==='function'?o.tone(i,d,k):o.tone??BLUE,n=`${id}${i}_${d}_${k}`;
  // A face that another cube covers completely is left out.
  if(!has(i,d-1,k))out.push(poly(n+'f',[[X,Y],[X+u,Y],[X+u,Y-u],[X,Y-u]],t[0]));
  if(lift>0||!has(i,d,k+1))out.push(poly(n+'t',[[X,Y-u],[X+a,Y-u-b],[X+u+a,Y-u-b],[X+u,Y-u]],t[1]));
  if(!has(i+1,d,k))out.push(poly(n+'s',[[X+u,Y],[X+u+a,Y-b],[X+u+a,Y-u-b],[X+u,Y-u]],t[2]));
 }
 return out;
}

/** A plain solid box. Front face w by h; its depth goes dx to the right and dy up. */
export const solid=(id:string,x:number,y:number,w:number,h:number,dx:number,dy:number,t:Tone=BLUE):Picture=>[
 poly(id+'f',[[x,y],[x+w,y],[x+w,y-h],[x,y-h]],t[0]),
 poly(id+'t',[[x,y-h],[x+dx,y-h-dy],[x+w+dx,y-h-dy],[x+w,y-h]],t[1]),
 poly(id+'s',[[x+w,y],[x+w+dx,y-dy],[x+w+dx,y-h-dy],[x+w,y-h]],t[2])];
/** Words for the length, the depth and the height of a box drawn with `solid`. Leave one '' to skip it. */
export const dims=(id:string,x:number,y:number,w:number,h:number,dx:number,dy:number,[l,d,t]:[string,string,string],size=8):Picture=>[
 ...(l?[text(id+'l',x+w/2,y+size*.9+1.5,l,size)]:[]),
 ...(d?[text(id+'d',x+w+dx/2+3,y-dy/2+size*.6,d,size,'ink',{at:'start'})]:[]),
 ...(t?[text(id+'h',x-2.5,y-h/2+size*.3,t,size,'ink',{at:'end'})]:[])];

/** A glass tank with water `wh` board units deep. The water keeps its ids, so it rises smoothly. */
export function tank(id:string,x:number,y:number,w:number,h:number,dx:number,dy:number,wh:number):Picture{
 const back:Picture=[seg(id+'b1',[x+dx,y-dy],[x+dx,y-dy-h],'grey',.7,true),seg(id+'b2',[x+dx,y-dy],[x+w+dx,y-dy],'grey',.7,true),seg(id+'b3',[x,y],[x+dx,y-dy],'grey',.7,true)];
 const water:Picture=solid(id+'w',x,y,w,wh,dx,dy,['sky','blue','blue']).map(s=>({...s,o:wh>.2?.92:0}));
 const front:Picture=([[[x,y],[x+w,y]],[[x,y],[x,y-h]],[[x+w,y],[x+w,y-h]],[[x,y-h],[x+w,y-h]],[[x,y-h],[x+dx,y-h-dy]],[[x+w,y-h],[x+w+dx,y-h-dy]],[[x+dx,y-h-dy],[x+w+dx,y-h-dy]],[[x+w,y],[x+w+dx,y-dy]],[[x+w+dx,y-dy],[x+w+dx,y-h-dy]]] as [Pt,Pt][]).map(([a,b],i)=>seg(id+'e'+i,a,b,'ink',.8));
 return [...back,...water,...front];
}

// ---- Isometric dot paper: one edge goes up to the right, one up to the left, one straight up.
export const iso=(ox:number,oy:number,u:number)=>(i:number,j:number,k:number):Pt=>[ox+(i-j)*u*.866,oy-(i+j)*u*.5-k*u];
/** Dots of isometric paper: `cols` columns either side of ox. */
export const isoDots=(ox:number,oy:number,u:number,left:number,right:number,rows:number,r=.7):Picture=>{const out:Picture=[];for(let c=-left;c<=right;c++)for(let n=0;n<rows;n++){const y=oy-n*u-(Math.abs(c)%2)*u/2;out.push({id:`dp${c}_${n}`,k:'dot',x:ox+c*u*.866,y,r,fill:'grey'});}return out;};
/** A cuboid on isometric paper, L up to the right, D up to the left, H high. */
export const isoBox=(id:string,ox:number,oy:number,u:number,L:number,D:number,H:number,t:Tone=BLUE):Picture=>{const p=iso(ox,oy,u);return [
 poly(id+'f',[p(0,0,0),p(L,0,0),p(L,0,H),p(0,0,H)],t[0]),
 poly(id+'s',[p(0,0,0),p(0,D,0),p(0,D,H),p(0,0,H)],t[2]),
 poly(id+'t',[p(0,0,H),p(L,0,H),p(L,D,H),p(0,D,H)],t[1])];};

// ---- Folding a net.
type V=[number,number,number];
const add=(a:V,b:V,s=1):V=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
/** A face of a flat net: left, front edge, width, depth. The first face stays on the table. */
export type Face=[number,number,number,number];
export const squares=(cells:[number,number][]):Face[]=>cells.map(([x,y])=>[x,y,1,1]);
/**
 * The net drawn after folding every crease by `deg` (0 is flat, 90 is shut). The table is seen from the front and above.
 * ox and oy are where the net's (0,0) goes; u is the size of one unit. Faces that would land on each other really do.
 */
export function net(id:string,faces:Face[],deg:number,ox:number,oy:number,u:number,paints:Paint[]):Picture{
 const c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180),K=.45,J=.55;
 type F={o:V;a:V;b:V;n:V};const at:(F|undefined)[]=faces.map(()=>undefined);
 const [x0,y0]=faces[0];at[0]={o:[x0,y0,0],a:[1,0,0],b:[0,1,0],n:[0,0,1]};
 const queue=[0];
 while(queue.length){const p=queue.shift()!,P=at[p]!,[px,py,pw,ph]=faces[p];
  faces.forEach(([qx,qy,qw,qh],q)=>{if(at[q])return;
   const sideBySide=Math.min(py+ph,qy+qh)-Math.max(py,qy)>0,stacked=Math.min(px+pw,qx+qw)-Math.max(px,qx)>0;
   const turn=(e:V,n:V,sign:1|-1):[V,V]=>[add([e[0]*c,e[1]*c,e[2]*c],n,sign*s),add([n[0]*c,n[1]*c,n[2]*c],e,-sign*s)];
   let f:F|undefined;
   if(sideBySide&&qx===px+pw){const [a,n]=turn(P.a,P.n,1);f={o:add(add(P.o,P.a,pw),P.b,qy-py),a,b:P.b,n};}
   else if(sideBySide&&qx+qw===px){const [a,n]=turn(P.a,P.n,-1);f={o:add(add(P.o,P.b,qy-py),a,-qw),a,b:P.b,n};}
   else if(stacked&&qy===py+ph){const [b,n]=turn(P.b,P.n,1);f={o:add(add(P.o,P.b,ph),P.a,qx-px),a:P.a,b,n};}
   else if(stacked&&qy+qh===py){const [b,n]=turn(P.b,P.n,-1);f={o:add(add(P.o,P.a,qx-px),b,-qh),a:P.a,b,n};}
   if(f){at[q]=f;queue.push(q);}
  });
 }
 const screen=([X,Y,Z]:V):Pt=>[ox+(X+Y*K)*u,oy-(Y*J+Z)*u];
 return faces.map(([,,w,h],i)=>{const f=at[i]!,corners=[f.o,add(f.o,f.a,w),add(add(f.o,f.a,w),f.b,h),add(f.o,f.b,h)],m=corners.reduce((t,v)=>add(t,v,.25),[0,0,0] as V);
  return {far:m[1]-K*m[0]-J*m[2],i,shape:poly(id+i,corners.map(screen),paints[i%paints.length],{o:deg>1?.9:1})};}).sort((a,b)=>b.far-a.far||a.i-b.i).map(v=>v.shape);
}

// ---- Folding along a line.
/** Each point turned about the line through a and b: 0 leaves it, 180 is its mirror image. */
export const flip=(pts:Pt[],a:Pt,b:Pt,deg:number,lift=.22):Pt[]=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180);return pts.map(([x,y])=>{const t=((x-a[0])*dx+(y-a[1])*dy)/l,fx=a[0]+t*dx,fy=a[1]+t*dy,px=x-fx,py=y-fy;return [fx+px*c,fy+py*c-Math.hypot(px,py)*s*lift];});};
/** The little square that says a corner is square. */
export const square=(id:string,[x,y]:Pt,sx:number,sy:number,z=4,fill:Paint='orange'):Picture=>[seg(id+'a',[x+sx*z,y],[x+sx*z,y+sy*z],fill,.9),seg(id+'b',[x,y+sy*z],[x+sx*z,y+sy*z],fill,.9)];
/** A short mark across the middle of a side: sides with the same number of marks are the same length. */
export const ticks=(id:string,a:Pt,b:Pt,n=1,fill:Paint='ink'):Picture=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;return Array.from({length:n},(_,i)=>{const o=(i-(n-1)/2)*2.2,x=mx+ux*o,y=my+uy*o;return seg(id+i,[x-uy*2.4,y+ux*2.4],[x+uy*2.4,y-ux*2.4],fill,.9);});};

/**
 * A 1000 cm³ cube, 10 small cubes on every edge, built to `h` layers. u is the size of one small cube.
 * Drawn with lines rather than a thousand cubes.
 */
export function litre(id:string,x:number,y:number,u:number,h:number,t:Tone=BLUE):Picture{
 const w=10*u,H=Math.max(.01,h*u),dx=w*DX*.8,dy=w*DY*.8,lines:Picture=[],op=h>0?1:0;
 const l=(n:string,a:Pt,b:Pt,on=true)=>lines.push({...seg(id+n,a,b,'white',.45),o:on&&h>0?1:0});
 for(let i=1;i<10;i++){const f=i/10;l('v'+i,[x+i*u,y],[x+i*u,y-H]);l('tv'+i,[x+i*u,y-H],[x+i*u+dx,y-H-dy]);l('td'+i,[x+dx*f,y-H-dy*f],[x+w+dx*f,y-H-dy*f]);l('sd'+i,[x+w+dx*f,y-dy*f],[x+w+dx*f,y-dy*f-H]);l('h'+i,[x,y-i*u],[x+w,y-i*u],i<h);l('sh'+i,[x+w,y-i*u],[x+w+dx,y-i*u-dy],i<h);}
 // The whole cube is always outlined, so a part-built one shows what is still missing.
 const T=y-w,frame=([[[x,y],[x,T]],[[x+w,y],[x+w,T]],[[x+w+dx,y-dy],[x+w+dx,T-dy]],[[x,T],[x+w,T]],[[x,T],[x+dx,T-dy]],[[x+w,T],[x+w+dx,T-dy]],[[x+dx,T-dy],[x+w+dx,T-dy]],[[x,y],[x+w,y]]] as [Pt,Pt][]).map(([a,b],i)=>seg(id+'o'+i,a,b,'grey',.6,true));
 return [...frame,...solid(id,x,y,w,H,dx,dy,t).map(s=>({...s,o:op})),...lines];
}

/** A plain cuboid drawn to scale from its labels, such as ('8 cm','3 cm','5 cm'): length, breadth, height. */
export const scaled=(l:string,d:string,h:string):Picture=>{const L=parseFloat(l)||7,D=parseFloat(d)||4,H=parseFloat(h)||5,s=Math.min(76/(L+D*.55),50/(H+D*.4)),w=L*s,ht=H*s,dx=D*s*.55,dy=D*s*.4,x=80-(w+dx)/2,y=45+(ht+dy)/2-3;return [...solid('s',x,y,w,ht,dx,dy),...dims('s',x,y,w,ht,dx,dy,[l,d,h],9)];};
