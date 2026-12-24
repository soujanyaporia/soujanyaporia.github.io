import {Rng,hashString} from '../../engine/random';
import type {Question,Picture} from '../generate';

export const RAG_PATTERN = {
 id:'p6-rag-polygon-composite-area',
 level:6,
 title:'Composite area of squares, rectangles and triangles',
 objective:'Combine areas of squares, rectangles and triangles, using given dimensions to find missing lengths and avoid counting an overlap twice.',
 skillIds:['P5.S.AREA.02','P5.S.AREA.03'],
 canonicalPatternId:'p6-polygon-composite-area-from-dimensions',
};

type Mark=
 |{kind:'line';x1:number;y1:number;x2:number;y2:number}
 |{kind:'text';x:number;y:number;text:string}
 |{kind:'path';d:string;fill?:string};
const n=(v:number)=>Number(v.toFixed(3));
const line=(x1:number,y1:number,x2:number,y2:number):Mark=>({kind:'line',x1:n(x1),y1:n(y1),x2:n(x2),y2:n(y2)});
const text=(x:number,y:number,t:string):Mark=>({kind:'text',x:n(x),y:n(y),text:t});
const path=(d:string,fill?:string):Mark=>fill?{kind:'path',d,fill}:{kind:'path',d};
const fig=(label:string,marks:Mark[])=>({type:'batch11-upper',label,marks}) as unknown as Picture;

type Parts={key:string;context:string[];prompt:string;answer:number;hint:string;steps:{text:string;equation?:string}[];picture:Picture};
const build=(p:Parts):Question=>({
 key:p.key,context:p.context,prompt:p.prompt,answer:String(p.answer),unit:'cm²',hint:p.hint,
 workedSteps:p.steps,explanation:p.steps.map(s=>s.equation?`${s.text} ${s.equation}.`:s.text).join(' '),picture:p.picture,
});

/** Square WXYZ with a rectangle built on its diagonal WY; corner X touches the far side UV. */
function diagonalRectangle(r:Rng,key:string):Question{
 const s=r.pick([6,8,10,12,14,16,18,20]),square=s*s,overlap=square/2,answer=square+square-overlap;
 const S=90,wx=110,wy=70,ux=wx+S/2,uy=wy-S/2,vx=wx+S*1.5,vy=wy+S/2;
 const marks:Mark[]=[
 line(wx,wy,wx+S,wy),line(wx+S,wy,wx+S,wy+S),line(wx+S,wy+S,wx,wy+S),line(wx,wy+S,wx,wy),
 line(wx,wy,wx+S,wy+S),line(wx,wy,ux,uy),line(ux,uy,vx,vy),line(vx,vy,wx+S,wy+S),
 text(wx-14,wy-2,'W'),text(ux-4,uy-6,'U'),text(wx+S+4,wy-4,'X'),text(vx+6,vy+4,'V'),text(wx+S+2,wy+S+16,'Y'),text(wx-14,wy+S+16,'Z'),text(wx-62,wy+S/2+4,`${s} cm`),
 ];
 return build({key,
 context:[`The figure is made from square WXYZ and rectangle WUVY. WZ = ${s} cm.`,`Side WY of the rectangle is a diagonal of the square. Corner X of the square lies on side UV of the rectangle.`],
 prompt:'What is the area of the whole figure?',answer,
 hint:'Compare triangle WXY with the square and with the rectangle. It is part of both shapes, so do not count it twice.',
 steps:[
 {text:'Find the area of the square.',equation:`${s} × ${s} = ${square} cm²`},
 {text:'Triangle WXY is half of the square. It is also half of the rectangle, because it has the same base WY and X is on the opposite side UV. So the rectangle has the same area as the square.',equation:`Rectangle = ${square} cm²`},
 {text:'Triangle WXY is inside both shapes. Add the two areas, then take away the part counted twice.',equation:`${square} + ${square} − ${overlap} = ${answer} cm²`},
 ],
 picture:fig(`Square WXYZ with side ${s} centimetres. Rectangle WUVY has the diagonal WY as one side, and corner X touches the opposite side UV.`,marks)});
}

/** Rectangle PQRS with a triangle below it; PU is a straight line through T on SR. */
function rectangleTriangle(r:Rng,key:string):Question{
 let h=4,k=6,m=3;
 for(let i=0;i<300;i++){
  const hh=r.pick([4,6,8,10,12]),kk=r.int(2,9),mm=r.int(1,8),uu=hh*mm/kk;
  if((hh*mm)%kk===0&&kk+mm>=6&&kk+mm<=15&&uu>=1&&uu<=12){h=hh;k=kk;m=mm;break;}
 }
 const w=k+m,u=h*m/k,A=k*h/2,tri=k*u/2,answer=w*h+tri;
 const sc=Math.min(180/w,130/(h+u)),ox=60,oy=34;
 const P=[ox,oy],Q=[ox+w*sc,oy],R=[ox+w*sc,oy+h*sc],S=[ox,oy+h*sc],T=[ox+k*sc,oy+h*sc],U=[ox+w*sc,oy+(h+u)*sc];
 const pt=(a:number[])=>`${n(a[0])} ${n(a[1])}`;
 const marks:Mark[]=[
 path(`M ${pt(P)} L ${pt(Q)} L ${pt(R)} L ${pt(T)} L ${pt(U)} L ${pt(S)} Z`,'#dcefe6'),
 line(P[0],P[1],U[0],U[1]),line(S[0],S[1],R[0],R[1]),
 text(P[0]-14,P[1]+4,'P'),text(Q[0]+4,Q[1]+4,'Q'),text(R[0]+4,R[1]+14,'R'),text(S[0]-14,S[1]+4,'S'),text(T[0]+2,T[1]-4,'T'),text(U[0]+6,U[1]+10,'U'),
 text(P[0]+w*sc/2-14,P[1]-8,`${w} cm`),text(Q[0]+8,Q[1]+h*sc/2,`${h} cm`),text(P[0]+3,S[1]-8,`${A} cm²`),
 ];
 return build({key,
 context:[`PQRS is a rectangle with PQ = ${w} cm and QR = ${h} cm.`,`Point U is on the line QR extended beyond R. The straight line PU crosses side SR at T. The area of triangle PTS is ${A} cm².`],
 prompt:'Find the area of the figure PQRTUS, which is the rectangle together with triangle STU.',answer,
 hint:'Use the area of triangle PTS to find ST. Then use the straight line PU to find how far U is below R.',
 steps:[
 {text:`Triangle PTS has height PS = ${h} cm, so find its base ST.`,equation:`ST = 2 × ${A} ÷ ${h} = ${k} cm`},
 {text:'Find TR on side SR.',equation:`TR = ${w} − ${k} = ${m} cm`},
 {text:`PU is a straight line. It drops ${h} cm over ST = ${k} cm, so over TR = ${m} cm it drops the same fraction as far.`,equation:`RU = ${h} × ${m} ÷ ${k} = ${u} cm`},
 {text:'Triangle STU has base ST and height RU.',equation:`½ × ${k} × ${u} = ${tri} cm²`},
 {text:'Add the rectangle and triangle STU.',equation:`${w} × ${h} + ${tri} = ${answer} cm²`},
 ],
 picture:fig(`Rectangle PQRS, ${w} centimetres by ${h} centimetres. Line PU crosses SR at T, and U is below R on line QR extended. Triangle PTS has area ${A} square centimetres. The shaded figure is PQRTUS.`,marks)});
}

/** Square ABCD overlapped by rectangle PQRS whose corner P is the square's centre. */
function centreOverlap(r:Rng,key:string):Question{
 const s=r.pick([8,10,12,14,16]),half=s/2,top=Math.min(half+8,1.5*s);
 const l=r.int(half+2,top),w=r.int(half+2,top),overlap=half*half,answer=s*s+l*w-overlap;
 const Sx=76,x0=40,y0=24,sc=Sx/s,cx=x0+Sx/2,cy=y0+Sx/2,rx=cx+l*sc,ry=cy+w*sc;
 const marks:Mark[]=[
 path(`M ${n(cx)} ${n(cy)} H ${n(x0+Sx)} V ${n(y0+Sx)} H ${n(cx)} Z`,'#cce8dc'),
 path(`M ${x0} ${y0} H ${x0+Sx} V ${y0+Sx} H ${x0} Z`),
 path(`M ${n(cx)} ${n(cy)} H ${n(rx)} V ${n(ry)} H ${n(cx)} Z`),
 text(x0-12,y0-4,'A'),text(x0+Sx+3,y0-4,'B'),text(x0+Sx+3,y0+Sx-3,'C'),text(x0-12,y0+Sx+12,'D'),
 text(cx-13,cy-4,'P'),text(rx+4,cy-4,'Q'),text(rx+4,ry+12,'R'),text(cx-13,ry+12,'S'),
 text(x0+Sx/2-14,y0-8,`${s} cm`),text(cx+l*sc/2-14,ry+16,`${l} cm`),text(rx+8,cy+w*sc/2,`${w} cm`),
 ];
 return build({key,
 context:[`Square ABCD has side ${s} cm. Rectangle PQRS is ${l} cm long and ${w} cm wide.`,`P is the centre of the square. The sides of the rectangle are parallel to the sides of the square, and corner C of the square lies inside the rectangle.`],
 prompt:'Find the area of the whole figure made by the two shapes.',answer,
 hint:'From P to corner C is half a side across and half a side down. That shows the size of the overlap.',
 steps:[
 {text:'Find the area of the square.',equation:`${s} × ${s} = ${s*s} cm²`},
 {text:'Find the area of the rectangle.',equation:`${l} × ${w} = ${l*w} cm²`},
 {text:`The overlap is a square from P to C. Its side is half of ${s} cm, which is ${half} cm.`,equation:`${half} × ${half} = ${overlap} cm²`},
 {text:'The overlap is counted twice, so take it away once.',equation:`${s*s} + ${l*w} − ${overlap} = ${answer} cm²`},
 ],
 picture:fig(`Square ABCD with side ${s} centimetres. Rectangle PQRS, ${l} centimetres long and ${w} centimetres wide, starts at the centre P of the square and covers corner C. The overlap is shaded.`,marks)});
}

export function makeRagQuestion(seed:number,index=0):Question{
 const variant=(((Math.trunc(seed)+index)%3)+3)%3,key=`rag-polygon-composite-area:${variant}:${seed}:${index}`;
 const r=new Rng(hashString(key));
 return variant===0?diagonalRectangle(r,key):variant===1?rectangleTriangle(r,key):centreOverlap(r,key);
}
