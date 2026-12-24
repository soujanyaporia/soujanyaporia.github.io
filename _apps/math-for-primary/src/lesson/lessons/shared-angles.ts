import type {Paint,Picture,Shape} from '../../stage/types';

/** Angles in degrees, anticlockwise from pointing right. Everything is drawn at its true size. */
export type P=[number,number];
const rad=(a:number)=>a*Math.PI/180,fix=(n:number)=>Math.round(n*1000)/1000;
export const at=(x:number,y:number,len:number,a:number):P=>[fix(x+Math.cos(rad(a))*len),fix(y-Math.sin(rad(a))*len)];
export const dir=(from:P,to:P)=>fix((Math.atan2(from[1]-to[1],to[0]-from[0])*180/Math.PI+360)%360);
export const seg=(id:string,a:P,b:P,fill:Paint='ink',w=1.5,dash=false):Shape=>({id,k:'line',x:a[0],y:a[1],x2:b[0],y2:b[1],fill,w,...(dash?{dash}:{})});
export const ray=(id:string,x:number,y:number,len:number,a:number,fill:Paint='ink',w=1.5):Shape=>seg(id,[x,y],at(x,y,len,a),fill,w);
/** The angle mark. A sweep of exactly 90 is drawn as a square. */
export const mark=(id:string,x:number,y:number,r:number,from:number,to:number,fill:Paint='orange'):Shape=>({id,k:'arc',x,y,r,from,to,fill,w:1.3});
/** Words at a distance and direction from a point. */
export const lab=(id:string,x:number,y:number,r:number,a:number,t:string,size=8,fill:Paint='ink'):Shape=>{const [px,py]=at(x,y,r,a);return {id,k:'text',x:px,y:fix(py+size*.34),t,size,fill,bold:true};};
/** A filled corner: the point is at x,y. Turn it with `rot` (clockwise). */
export const wedge=(id:string,x:number,y:number,r:number,from:number,to:number,fill:Paint,rot=0):Shape=>{const n=Math.max(2,Math.ceil((to-from)/8));return {id,k:'poly',x,y,pts:[[0,0],...Array.from({length:n+1},(_,i)=>at(0,0,r,from+(to-from)*i/n))],fill,line:true,...(rot?{rot}:{rot:0})};};
export const poly=(id:string,pts:P[],fill:Paint='pale'):Shape=>({id,k:'poly',x:pts[0][0],y:pts[0][1],pts:pts.map(p=>[fix(p[0]-pts[0][0]),fix(p[1]-pts[0][1])] as P),fill,line:true});
/** A polygon with its sides drawn in ink. */
export const shape=(id:string,pts:P[],fill:Paint='pale',w=1.2):Picture=>[poly(`${id}f`,pts,fill),...pts.map((p,i)=>seg(`${id}s${i}`,p,pts[(i+1)%pts.length],'ink',w))];
/** Where corner i of a polygon starts and ends, the inside way round (corners under 180). */
export const corner=(pts:P[],i:number):[number,number]=>{const v=pts[i],n=pts.length,a=dir(v,pts[(i+1)%n]),b=dir(v,pts[(i+n-1)%n]);const s=(b-a+360)%360;return s<=180?[a,a+s]:[b,b+360-s];};
/** Mark corner i and write inside it. */
export const inside=(id:string,pts:P[],i:number,t:string,o:{r?:number;far?:number;size?:number;fill?:Paint}={}):Picture=>{const [a,b]=corner(pts,i),[x,y]=pts[i],fill=o.fill??'orange';return [mark(`${id}m`,x,y,o.r??7,a,b,fill),...(t?[lab(`${id}t`,x,y,o.far??(o.r??7)+6.5,(a+b)/2,t,o.size??7,fill==='yellow'?'ink':fill)]:[])];};
/** A square corner mark at a point, with its first side pointing at angle `a`. */
export const sq=(id:string,x:number,y:number,a:number,s=7,fill:Paint='teal'):Shape=>mark(id,x,y,s/.8,a,a+90,fill);
/** A triangle on a level base from its two base angles. Left corner, right corner, top. */
export const tri=(x:number,y:number,base:number,A:number,B:number):P[]=>{const t=base*Math.sin(rad(B))/Math.sin(rad(180-A-B));return [[x,y],[x+base,y],at(x,y,t,A)];};
/** Little arrowheads on the middle of a side: sides with the same count are parallel. */
export const chev=(id:string,a:P,b:P,n=1,fill:Paint='blue'):Picture=>{let d=dir(a,b);if(d>135&&d<=315)d=(d+180)%360;const m:P=[(a[0]+b[0])/2,(a[1]+b[1])/2];return Array.from({length:n},(_,k)=>{const c=at(m[0],m[1],(k-(n-1)/2)*3.6+1.4,d);return [seg(`${id}${k}a`,c,at(c[0],c[1],3.6,d+145),fill,1.2),seg(`${id}${k}b`,c,at(c[0],c[1],3.6,d-145),fill,1.2)];}).flat();};
/** Short strokes across a side: sides with the same count are equal. */
export const ticks=(id:string,a:P,b:P,n=1,fill:Paint='red'):Picture=>{const d=dir(a,b),m:P=[(a[0]+b[0])/2,(a[1]+b[1])/2];return Array.from({length:n},(_,k)=>{const c=at(m[0],m[1],(k-(n-1)/2)*2.6,d);return seg(`${id}${k}`,at(c[0],c[1],2.8,d+90),at(c[0],c[1],2.8,d-90),fill,1.1);});};

/** A protractor with its centre at cx,cy. The outer numbers start at 0 on the left, the inner ones at 0 on the right. */
export const PR=73;
export const protractor=(id:string,cx=80,cy=83,o:{outer?:boolean;inner?:boolean;hot?:'outer'|'inner';R?:number}={}):Picture=>{const R=o.R??PR,every=R<66?30:10,out:Picture=[{id:`${id}body`,k:'poly',x:cx,y:cy,pts:[...Array.from({length:37},(_,i)=>at(0,0,R,i*5)),[-R,4],[R,4]],fill:'pale',line:true}];
 for(let a=0;a<=180;a+=10)out.push(seg(`${id}k${a}`,at(cx,cy,R-(a%90?2.6:4.5),a),at(cx,cy,R,a),'ink',.6));
 const row=(key:string,r:number,f:(a:number)=>number,fill:Paint,dim:boolean)=>{for(let a=0;a<=180;a+=every){const [px,py]=at(cx,cy,r,a);out.push({id:`${id}${key}${a}`,k:'text',x:px,y:Math.min(cy-.6,py+1.9),t:String(f(a)),size:5.5,fill,bold:true,o:dim?.25:1});}};
 if(o.outer!==false)row('o',R-6,a=>180-a,'blue',o.hot==='inner');
 if(o.inner!==false)row('i',R-18,a=>a,'brown',o.hot==='outer');
 out.push(seg(`${id}base`,[cx-R,cy],[cx+R,cy],'grey',.6),{id:`${id}hole`,k:'dot',x:cx,y:cy,r:1.6,fill:'red'});return out;};
/** An angle of v degrees lying on a protractor. `zero` is the side its still arm points to. */
export const onP=(v:number,zero:'left'|'right'='left',o:Parameters<typeof protractor>[3]={},cx=80,cy=83):Picture=>{const still=zero==='left'?180:0,end=zero==='left'?180-v:v,p=protractor('p',cx,cy,o);return [p[0],ray('still',cx,cy,PR+2,still,'ink',1.6),ray('move',cx,cy,PR+4,end,'red',1.6),mark('turn',cx,cy,16,Math.min(still,end),Math.max(still,end)),...p.slice(1),{id:'v',k:'dot',x:cx,y:cy,r:1.8,fill:'red'}];};
/** One marked angle at a point with its words in the middle of the opening. */
export const part=(id:string,x:number,y:number,from:number,to:number,t='',o:{r?:number;far?:number;fill?:Paint;size?:number}={}):Picture=>{const fill=o.fill??'orange',r=o.r??14;return [mark(`${id}m`,x,y,r,from,to,fill),...(t?[lab(`${id}t`,x,y,o.far??r+9,(from+to)/2,t,o.size??8,fill==='yellow'?'ink':fill)]:[])];};
/** Arms out of one point. */
export const arms=(id:string,x:number,y:number,dirs:number[],len=50,fill:Paint='ink'):Picture=>dirs.map((d,i)=>ray(`${id}${i}`,x,y,len,d,fill,1.7));
/** Two straight lines crossing at x,y: the first at angle `b`, the second `v` further round. Words go in the four openings, anticlockwise. */
export const cross=(x:number,y:number,b:number,v:number,words:string[]=['','','',''],len=44,id='x'):Picture=>{const e=[b,b+v,b+180,b+180+v,b+360],fills:Paint[]=['orange','blue','orange','blue'];return [...arms(`${id}l`,x,y,[b,b+180],len,'ink'),...arms(`${id}m`,x,y,[b+v,b+v+180],len,'red'),...words.flatMap((t,i)=>{const s=e[i+1]-e[i];return t===''?[]:part(`${id}${i}`,x,y,e[i],e[i+1],t,{fill:fills[i],r:i%2?15:11,far:s<50?32:s<75?26:21});})];};
/** A triangle with its angles written inside. An empty word leaves that corner unmarked. */
export const triPic=(P3:P[],words:string[],o:{fill?:Paint;r?:number;id?:string;size?:number}={}):Picture=>{const id=o.id??'t',cols:Paint[]=['orange','blue','purple'];return [...shape(id,P3,o.fill??'pale'),...words.flatMap((w,i)=>{if(!w)return [];const [a,b]=corner(P3,i),s=b-a,r=o.r??10;return inside(`${id}c${i}`,P3,i,w,{r,far:r+(s<40?16:s<60?11:8),fill:cols[i],size:o.size??7});})];};
