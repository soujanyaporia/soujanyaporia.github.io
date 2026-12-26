import {define,type Maker,type Pattern} from './define';
import {figure,mid,polar,rect,type FigureItem,type Pt} from './figure';
import {plain} from '../core/kit';

/** More area and perimeter: grids, tiles, circle parts, borders and triangles inside rectangles. Every drawing is to scale. */
const side=(a:Pt,b:Pt,t:string,flip=true,bar=true):FigureItem=>({k:'side',a,b,t,flip,bar});
const text=(at:Pt,t:string,dx=0,dy=0):FigureItem=>({k:'text',at,t,dx,dy});
const poly=(p:Pt[],fill:'shade'|'paper'|'none'|'a'|'b'|'c'|'d'='none'):FigureItem=>({k:'poly',p,fill});
const line=(p:Pt[],dash=false,thin=false):FigureItem=>({k:'line',p,dash,thin});
const fix=(n:number)=>Number(n.toFixed(6));
const PI=3.14;

/* 1. A rectangle to match a triangle drawn on a grid */
function gridEqualArea(m:Maker){
 const v=m.variant(3);
 const pairsOf=(target:number)=>{const out:[number,number][]=[];for(let p=2;p<=target/2;p++)if(Number.isInteger(target/p)&&p<=target/p)out.push([p,target/p]);return out;};
 const d=m.until(()=>({b:m.r.int(3,8),h:m.r.int(2,6),c:m.r.int(0,6)}),x=>x.c<=x.b&&(x.b*x.h)%(v===2?4:2)===0&&x.b*x.h/2*[1,2,.5][v]>=4&&pairsOf(x.b*x.h/2*[1,2,.5][v]).length>0);
 const {b,h,c}=d,T=b*h/2,target=T*[1,2,.5][v],pairs=pairsOf(target);
 const [p,q]=m.r.pick(pairs);
 const wrong:[number,number][]=[[b,h],[p+1,q],[p,q+2],[p+2,q],[q+1,p+1],[b,h-1],[b+1,h]].filter(([x,y])=>x*y!==target) as [number,number][];
 const opt=([x,y]:[number,number])=>`${x} cm by ${y} cm`,right=opt([p,q]),ws=[...new Set(wrong.map(opt))].filter(s=>s!==right);
 const W=b+2,H=h+2,items:FigureItem[]=[];
 for(let i=0;i<=W;i++)items.push(line([[i,0],[i,H]],false,true));
 for(let j=0;j<=H;j++)items.push(line([[0,j],[W,j]],false,true));
 const A:Pt=[1,1],B:Pt=[1+b,1],C:Pt=[1+c,1+h];
 items.push(poly([A,B,C],'shade'),text(mid(A,mid(B,C)),'T'));
 const what=v===0?'the same area as':v===1?'twice the area of':'half the area of';
 return m.choose({ask:`Which rectangle has ${what} triangle T?`,answer:right,
  context:['Triangle T is drawn on a grid of squares.','Each small square has sides of 1 cm.'],
  picture:figure(`Triangle T drawn on a square grid. Its base is ${b} squares long along a grid line and its corner is ${h} squares above the base. Each square has sides of 1 centimetre.`,items),
  clue:'Count the base and the height of the triangle on the grid. Area of a triangle = ½ × base × height.',start:`The base is ${b} squares and the height is ${h} squares.`,
  steps:[['Find the area of the triangle.',`1/2 × ${b} × ${h} = ${plain(T)} cm²`],...(v===0?[]:[[`Find ${v===1?'twice':'half'} of it.`,`${plain(T)} ${v===1?'× 2':'÷ 2'} = ${plain(target)} cm²`] as [string,string]]),['Find the rectangle whose length × breadth is this area.',`${p} × ${q} = ${plain(target)} cm²`]],
  slips:[{value:opt([b,h]),slip:'the base and height were used as the sides of the rectangle',say:'This rectangle is too big for the triangle’s area. The area of a triangle is half of base × height.'}]},ws.slice(0,3));
}

/* 2. A floor of two alternating tile designs */
function patternedTiles(m:Maker){
 const v=m.variant(3),s=m.r.pick([10,20,30,40]);
 const odd=(a:number,z:number)=>{const k=m.r.int(a,z);return k%2?k:k+1;},even=(a:number,z:number)=>{const k=m.r.int(a,z);return k%2?k+1:k;};
 const nx=v===0?even(4,8):odd(3,9),ny=v===0?even(2,6):odd(3,7),N=nx*ny;
 const A=PI*s*s/4,B=s*s-A;
 const ans=v===0?N/2*s*s:v===1?(N-1)/2*s*s+B:(N+1)/2*A+(N-1)/2*B;
 const corners:[Pt,number][]=[[[0,0],0],[[s,0],90],[[s,s],180],[[0,s],270]],gap=s*0.3;
 const items:FigureItem[]=[poly(rect(0,0,s,s),'none'),...corners.map(([c,f])=>({k:'sector' as const,c,r:s/2,from:f,to:f+90,fill:'shade' as const})),
  poly(rect(s+gap,0,s,s),'shade'),...corners.map(([c,f])=>({k:'sector' as const,c:[c[0]+s+gap,c[1]] as Pt,r:s/2,from:f,to:f+90,fill:'paper' as const})),
  text([s/2,s],'Tile A',0,-14),text([s+gap+s/2,s],'Tile B',0,-14),side([0,0],[s,0],`${s} cm`,true)];
 const lay=`The tiles are laid like a chessboard: Tile A and Tile B take turns in every row and every column. No tile is cut.`;
 const context=[`A floor measures ${nx*s} cm by ${ny*s} cm. It is covered with square tiles of side ${s} cm.`,lay+(v===2?' A Tile A is at each corner of the floor.':'')];
 const ask=v===1?'What is the smallest possible total shaded area on the floor? Take π = 3.14.':'Find the total shaded area on the floor. Take π = 3.14.';
 const steps:[string,string][]=[['Find the number of tiles in a row and in a column.',`${nx*s} ÷ ${s} = ${nx}, ${ny*s} ÷ ${s} = ${ny}`],['Find the number of tiles.',`${nx} × ${ny} = ${N}`],
  ['The 4 quarter circles of Tile A make one whole circle of radius half the side. This is the shaded area of Tile A.',`3.14 × ${s/2} × ${s/2} = ${plain(A)} cm²`],['Tile B is shaded where Tile A is not.',`${s} × ${s} − ${plain(A)} = ${plain(B)} cm²`]];
 if(v===0)steps.push(['Half the tiles are A and half are B. One A and one B together are shaded in a whole square.',`${N/2} × ${s} × ${s} = ${plain(ans)} cm²`]);
 else if(v===1)steps.push(['One more tile is of one design. Tile B has less shading, so let the extra tile be B.',`${(N-1)/2} × ${s} × ${s} + ${plain(B)} = ${plain(ans)} cm²`]);
 else steps.push([`The corner tiles are A, so there is one more A than B: ${(N+1)/2} A and ${(N-1)/2} B.`,`${(N+1)/2} × ${plain(A)} + ${(N-1)/2} × ${plain(B)} = ${plain(ans)} cm²`]);
 return m.ask({ask,answer:fix(ans),unit:'cm²',context,
  picture:figure(`Two square tiles of side ${s} centimetres. Tile A has a shaded quarter circle at each corner, of radius half the side. Tile B is shaded everywhere except those four quarter circles.`,items),
  clue:'Find how many tiles of each design there are. Then find the shaded area of each design.',start:`Divide each side of the floor by ${s} to count the tiles.`,steps,
  slips:[{value:N*A,slip:'every tile was taken as Tile A',say:'Tile A and Tile B take turns, so about half the tiles are B.'},{value:N/2*A,slip:'only the Tile A tiles were counted',say:'Tile B is shaded too. Add its shaded area.'}]});
}

/* 3. A square cut along steps and made into a rectangle */
function squareToRectangle(m:Maker){
 const [k,h]=m.r.pick<[number,number]>([[2,2],[2,4],[2,6],[2,8],[2,10],[3,3],[3,6],[3,9],[4,4],[4,8],[5,5],[5,10]]),s=(k+1)*h,w=s/k,thing=m.r.pick(['square','square of card','square of paper','square of felt']);
 const cut:Pt[]=[[0,h]];for(let i=1;i<=k;i++){cut.push([i*w,i*h]);if(i<k)cut.push([i*w,(i+1)*h]);}
 const end=cut[cut.length-1],upper:Pt[]=[[0,s],...cut,[s,s]],lower:Pt[]=[[0,0],[s,0],end,...[...cut].reverse().slice(1)];
 const ox=s+s*0.35,move=(p:Pt[],dx:number,dy:number):Pt[]=>p.map(([x,y])=>[x+dx,y+dy]);
 const L=s+w,Bd=s-h;
 const items:FigureItem[]=[poly(upper,'a'),poly(lower,'b'),text([s*0.22,s*0.82],'1'),text([s*0.7,s*0.3],'2'),
  poly(move(upper,ox,0),'a'),poly(move(lower,ox+w,h),'b'),text([ox+s*0.22,s*0.82],'1'),text([ox+w+s*0.7,s*0.3+h],'2'),
  side([0,s],[s,s],`${plain(s)} cm`,false),side([0,0],[w,0],`${plain(w)} cm`,true),side([0,0],[0,h],`${plain(h)} cm`,false)];
 return m.pair({ask:'(a) Find the area of the rectangle. (b) Find the perimeter of the rectangle.',
  context:[`A ${thing} of side ${plain(s)} cm is cut along a staircase line into 2 pieces. All the steps are equal.`,`The 2 pieces are slid together, without any gap, to make a rectangle.`],
  picture:figure(`On the left, a square of side ${plain(s)} centimetres cut into 2 pieces along a staircase of ${k} equal steps. Each step is ${plain(w)} centimetres across and ${plain(h)} centimetres high. On the right, the 2 pieces joined to make a rectangle.`,items),
  clue:'The pieces are only moved, so the area stays the same. The sides of the rectangle are longer or shorter than the square’s side by the size of one step.',
  start:`The rectangle is 1 step (${plain(w)} cm) longer and 1 step (${plain(h)} cm) lower than the square.`,
  steps:[['The area does not change.',`${plain(s)} × ${plain(s)} = ${plain(s*s)} cm²`],['Find the length of the rectangle: the square’s side plus the width of a step.',`${plain(s)} + ${plain(w)} = ${plain(L)} cm`],['Find the breadth: the square’s side minus the height of a step.',`${plain(s)} − ${plain(h)} = ${plain(Bd)} cm`],['Check the area.',`${plain(L)} × ${plain(Bd)} = ${plain(L*Bd)} cm²`],['Find the perimeter.',`2 × (${plain(L)} + ${plain(Bd)}) = ${plain(2*(L+Bd))} cm`]]},
  [fix(s*s),fix(2*(L+Bd))],['(a) Area (cm²)','(b) Perimeter (cm)']);
}

/* 4. The radius from a difference of perimeters of circle parts */
function ringPerimeterDifference(m:Maker){
 const semi=m.variant(2)===1,shape=semi?'semicircle':'quadrant',r=m.r.int(2,16),D=fix((semi?2:1)*PI*r),area=fix((semi?1.5:0.75)*PI*r*r),O:Pt=[0,0],to=semi?180:90;
 const dtext=plain(D);
 return m.pair({ask:`(a) Find the radius of the unshaded ${shape}. (b) Find the area of the shaded part. Take π = 3.14.`,
  context:[`The figure shows a big ${shape} and a small ${shape} with the same centre O. The radius of the big ${shape} is twice the radius of the small ${shape}.`,`The perimeter of the shaded part is ${dtext} cm longer than the perimeter of the unshaded ${shape}.`],
  picture:figure(`A big ${shape} with centre O. A small ${shape} with the same centre is unshaded inside it. The ring-shaped part between them is shaded. The big radius is twice the small radius.`,[
   {k:'sector',c:O,r:2*r,from:0,to:to,fill:'shade'},{k:'sector',c:O,r:r,from:0,to:to,fill:'paper'},text(O,'O',-10,-10)]),
  clue:'Write each perimeter with arcs and straight edges. The straight edges of the two shapes are different, so see what is left when you take one perimeter from the other.',
  start:`The unshaded ${shape} has one arc and ${semi?'a diameter of 2 radii':'2 straight edges of 1 radius each'}. The shaded part has two arcs and 2 straight edges of 1 radius each.`,
  steps:semi?[['Shaded perimeter: big arc + small arc + 2 straight edges of 1 radius. Unshaded semicircle: small arc + diameter, and the diameter is 2 radii.','The small arc and the 2 radii are in both perimeters, so they cancel.'],
   [`What is left is the big arc, a half circle of radius 2r, equal to ${dtext} cm.`,`1/2 × 2 × 3.14 × 2 × r = 6.28 × r = ${dtext}, so r = ${r} cm`],['Find the area of the shaded part: half of the big circle take away half of the small circle.',`1/2 × 3.14 × (${2*r} × ${2*r} − ${r} × ${r}) = ${plain(area)} cm²`]]
  :[['Shaded perimeter: big arc + small arc + 2 straight edges of 1 radius. Unshaded quadrant: small arc + 2 straight edges of 1 radius.','The small arcs and the straight edges are the same in both.'],
   [`What is left is the big arc, a quarter of a circle of radius 2r, equal to ${dtext} cm.`,`1/4 × 2 × 3.14 × 2 × r = 3.14 × r = ${dtext}, so r = ${r} cm`],['Find the area of the shaded part: a quarter of the big circle take away a quarter of the small circle.',`1/4 × 3.14 × (${2*r} × ${2*r} − ${r} × ${r}) = ${plain(area)} cm²`]]},
  [plain(r),plain(area)],['(a) Radius (cm)','(b) Area (cm²)'],true);
}

/* 5. Tiles that cover a path round a pond */
function pathTiles(m:Maker){
 const v=m.variant(3);
 const pondFig=(L:number,B:number,w:number,showSides:boolean):FigureItem[]=>[poly(rect(-w,-w,L+2*w,B+2*w),'b'),poly(rect(0,0,L,B),'c'),text([L/2,B/2],'pond'),
  side([L*0.3,B],[L*0.3,B+w],`${plain(w)} m`,false,false),...(showSides?[side([0,0],[L,0],`${plain(L)} m`,true),side([0,0],[0,B],`${plain(B)} m`,false)]:[])];
 if(v===1){
  const d=m.r.pick([1,0.5]),w=d===1?m.r.pick([2,3]):1,L=m.r.int(6,14),B=m.r.int(4,L-1),outer=(L+2*w)*(B+2*w),area=outer-L*B,n=area/(d*d);
  return m.ask({ask:'How many circular tiles are needed to fill the footpath?',answer:n,
   context:[`A rectangular pond is ${L} m long and ${B} m wide. A footpath ${plain(w)} m wide goes all round it.`,`Circular tiles of diameter ${plain(d)} m fill the footpath in straight rows, each touching its neighbours. Each tile takes up a square of side ${plain(d)} m.`],
   picture:figure(`A rectangular pond ${L} metres by ${B} metres with a footpath ${plain(w)} ${w===1?'metre':'metres'} wide all round it.`,pondFig(L,B,w,true)),
   clue:'Find the area of the footpath. Then find the area that each tile takes up.',start:`Each tile takes up a square of side ${plain(d)} m. Find the whole area with the footpath and take away the pond.`,
   steps:[['Find the outer length and breadth.',`${L} + 2 × ${plain(w)} = ${plain(L+2*w)} m, ${B} + 2 × ${plain(w)} = ${plain(B+2*w)} m`],['Find the area of the footpath: outer rectangle take away pond.',`${plain(L+2*w)} × ${plain(B+2*w)} − ${L} × ${B} = ${plain(area)} m²`],['Divide by the area that one tile takes up.',`${plain(area)} ÷ (${plain(d)} × ${plain(d)}) = ${plain(n)}`]],
   slips:[{value:fix(outer/(d*d)),slip:'the pond was not taken away',say:'The pond has no tiles. Take its area away from the whole.'},{value:fix(area/(PI*d*d/4)),slip:'the area of a circle was used for a tile',say:'The tiles are laid in a grid, so each takes up a square.'}]});
 }
 const circ=v===2,w0=circ?m.r.pick([1,2]):1,t=circ?1:m.r.pick([0.5,0.25]),w=w0,L=m.r.int(5,16),B=m.r.int(4,L),n=(2*w*(L+B)+4*w*w)/(t*t),P=2*(L+B);
 const things=circ?`${n} circular tiles of diameter ${plain(t)} m fill the footpath. They are laid in straight rows, each touching its neighbours, so each tile takes up a square of side ${plain(t)} m.`:`The footpath is covered completely with ${n} square tiles. Each tile has sides of ${plain(t)} m.`;
 const area=n*t*t;
 return m.ask({ask:'Find the perimeter of the pond.',answer:P,unit:'m',
  context:[`A rectangular pond has a footpath ${plain(w)} m wide all round it.`,things],
  picture:figure(`A rectangular pond with a footpath ${plain(w)} ${w===1?'metre':'metres'} wide all round it. The size of the pond is not given.`,pondFig(7,5,w,false)),
  clue:'Cut the footpath into 4 strips along the pond’s sides and 4 corner squares. The 4 strips together are as long as the perimeter.',start:`Find the area of the footpath from the number of tiles. Take away the 4 corner squares, each ${plain(w)} m by ${plain(w)} m.`,
  steps:[['Find the area of the footpath.',`${n} × ${plain(t)} × ${plain(t)} = ${plain(area)} m²`],['Find the area of the 4 corner squares.',`4 × ${plain(w)} × ${plain(w)} = ${plain(4*w*w)} m²`],['The 4 strips along the sides are what is left.',`${plain(area)} − ${plain(4*w*w)} = ${plain(area-4*w*w)} m²`],['The 4 strips are the width of the footpath times the perimeter of the pond.',`${plain(area-4*w*w)} ÷ ${plain(w)} = ${plain(P)} m`]],
  slips:[{value:fix(area/w),slip:'the corner squares were not taken away',say:'The footpath also has 4 corner squares. Take their area away first.'},{value:fix((area-4*w*w)/(2*w)),slip:'the answer is half the perimeter',say:'The strips along the 2 lengths and 2 breadths use the whole perimeter, so do not stop at length + breadth.'}]});
}

/* 6. Two rectangles that share a triangle */
function sharedTriangle(m:Maker){
 const sq=m.variant(2)===0;
 const d=m.until(()=>{const p=m.r.int(8,40),q=sq?p:m.r.int(8,40),x=m.r.int(p+1,Math.floor(Math.hypot(p,q))),e2=x*x-p*p;return {p,q,x,e2};},
  z=>(z.p*z.q)%z.x===0&&z.e2>0&&Math.sqrt(z.e2)<z.q&&z.q*Math.sqrt(z.e2)<z.x*z.x*0.9&&z.p*z.q/z.x>=6);
 const {p,q,x}=d,e=Math.sqrt(d.e2),g=p*q/x,A:Pt=[0,0],Bp:Pt=[p,0],C:Pt=[p,q],D:Pt=[0,q],E:Pt=[p,e],n:Pt=[-e/x,p/x],G:Pt=[g*n[0],g*n[1]],F:Pt=[E[0]+G[0],E[1]+G[1]];
 return m.ask({ask:'Find the length of AG.',answer:g,unit:'cm',
  context:[`ABCD is a ${sq?'square':'rectangle'} and AEFG is a rectangle.`,'E is on BC and D is on FG.',sq?`AB = ${p} cm and GF = ${x} cm.`:`AB = ${p} cm, AD = ${q} cm and GF = ${x} cm.`],
  picture:figure(`${sq?'Square':'Rectangle'} ABCD and a slanting rectangle AEFG that share the corner A. Point E is on side BC and point D is on side FG. AB is ${p} centimetres${sq?'':`, AD is ${q} centimetres`} and GF is ${x} centimetres.`,[
   poly([A,E,F,G],'none'),poly([A,Bp,C,D],'a'),poly([A,E,D],'shade'),
   text(A,'A',-9,-9),text(Bp,'B',9,-9),text(C,'C',9,7),text(D,'D',-6,9),text(E,'E',11,-2),text(F,'F',10,8),text(G,'G',-10,6),
   side(A,Bp,`${p} cm`,true),side(G,F,`${x} cm`,false,false),...(sq?[]:[side(A,D,`${q} cm`,false)])]),
  clue:'The shaded triangle AED is half of ABCD. It is also half of AEFG. So the 2 rectangles have the same area.',start:`Find the area of ABCD. AEFG has the same area, and its length AE is ${x} cm (the same as GF).`,
  steps:[['Triangle AED has base AD and height AB, so it is half of ABCD. It also has base AE and height AG, so it is half of AEFG.','So ABCD and AEFG have equal areas.'],['Find the area of ABCD.',`${p} × ${q} = ${p*q} cm²`],['AE is equal to GF. Area of AEFG = AE × AG.',`${x} × AG = ${p*q}`],['Divide.',`AG = ${p*q} ÷ ${x} = ${plain(g)} cm`]],
  slips:[{value:p*q/x/2,slip:'half of the area was used',say:'The two rectangles have equal areas. Use the whole area, not half of it.'},{value:x-p,slip:'two lengths were subtracted',say:'The sides do not work like that. Use the area that the two rectangles share.'}]});
}

/* 7. A rectangle inside a quadrant */
function rectangleInQuadrant(m:Maker){
 const [a0,b0,c0]=m.r.pick([[3,4,5],[5,12,13],[8,15,17],[6,8,10],[7,24,25]]),k=c0>=17||c0===13?m.r.int(1,2):m.r.int(1,4),sw=m.r.int(0,1)===1,a=(sw?b0:a0)*k,b=(sw?a0:b0)*k,R=c0*k,given=m.variant(2)===1;
 const O:Pt=[0,0],A:Pt=[a,0],Bp:Pt=[a,b],C:Pt=[0,b];
 const items:FigureItem[]=[{k:'sector',c:O,r:R,from:0,to:90,fill:'a'},poly([O,A,Bp,C],'b'),line([A,C],true),text(O,'O',-9,-9),text(A,'A',4,-12),text(Bp,'B',10,8),text(C,'C',-10,4),
  ...(given?[side([0,0],[0,R],`${R} cm`,false),side([0,0],[a,0],`${a} cm`,true)]:[side([0,0],[a,0],`${a} cm`,true),text([a/2,b/2],`${R} cm`,8,8)])];
 if(given)return m.ask({ask:'Find the length of AC.',answer:R,unit:'cm',
  context:['OABC is a rectangle inside a quadrant with centre O.','B is on the curved edge.',`The radius of the quadrant is ${R} cm and OA = ${a} cm.`],
  picture:figure(`A quadrant with centre O. Rectangle OABC is inside it, with corner B on the curved edge. The diagonal AC is dashed. The radius of the quadrant is ${R} centimetres and OA is ${a} centimetres.`,items),
  clue:'The two diagonals of a rectangle are equal. One diagonal, OB, is a radius of the quadrant.',start:'AC is equal to OB. Which length in the question is OB?',
  steps:[['The diagonals of a rectangle are equal, so AC = OB.','OB is a radius of the quadrant.'],['So AC is equal to the radius.',`AC = ${R} cm`]],
  slips:[{value:a+b,slip:'the two sides were added',say:'The diagonal is across the rectangle, so it is shorter than the 2 sides added together.'}]});
 // Finding a diagonal from two sides needs Pythagoras, which primary pupils do not learn: give the diagonal and ask for the quadrant.
 const area=Number((3.14*R*R/4).toFixed(3));
 return m.ask({ask:'Find the area of the quadrant. Take π = 3.14.',answer:area,unit:'cm²',
  context:['OABC is a rectangle inside a quadrant with centre O.','B is on the curved edge.',`AC = ${R} cm and OA = ${a} cm.`],
  picture:figure(`A quadrant with centre O. Rectangle OABC is inside it, with corner B on the curved edge. The diagonal AC is dashed and is ${R} centimetres long. OA is ${a} centimetres.`,items),
  clue:'The two diagonals of a rectangle are equal. The other diagonal, OB, is a radius of the quadrant.',start:'OB = AC, and OB goes from the centre to the curved edge.',
  steps:[['The diagonals of a rectangle are equal, so OB = AC.',`OB = ${R} cm`],['OB is a radius. A quadrant is a quarter of a circle.',`1/4 × 3.14 × ${R} × ${R} = ${area} cm²`]],
  slips:[{value:Number((3.14*R*R).toFixed(3)),slip:'the area of the whole circle was found',say:'A quadrant is a quarter of a circle. Divide by 4.'},{value:Number((3.14*a*a/4).toFixed(3)),slip:'OA was used as the radius',say:'OA is a side of the rectangle. The radius is OB, which is as long as AC.'}]});
}

/* 8. A border with a letter in it */
function borderLetter(m:Maker){
 if(m.variant(2)===0){
  const w=m.r.int(1,4),L=m.r.int(8,30),a=2*w,b=2*w*L+4*w*w,y0=m.r.int(L-4,L+6),unit=m.r.pick(['m','cm']);
  const ex=(p:number,q:number)=>`${p===1?'':p}y + ${q}`,right=ex(a,b);
  const wrong=[ex(a,2*w*L),ex(L+2*w,2*w*(L+2*w)),ex(w,w*L+w*w)].filter(s=>s!==right);
  return m.choose({ask:`Which expression gives the area of the grass patch, in ${unit}²?`,answer:right,
   context:[`A rectangular field is ${L} ${unit} long and y ${unit} wide.`,`A grass patch ${w} ${unit} wide goes all round the outside of the field.`],
   picture:figure(`A rectangular field ${L} ${unit} long and y ${unit} wide, with a grass patch ${w} ${unit} wide all round it. The drawing is not to scale.`,[poly(rect(-w,-w,L+2*w,y0+2*w),'a'),poly(rect(0,0,L,y0),'paper'),text([L/2,y0/2],'field'),side([0,0],[L,0],`${L} ${unit}`,true),side([0,0],[0,y0],`y ${unit}`,false),side([L/2,y0],[L/2,y0+w],`${w} ${unit}`,false,false)]),
   clue:'Area of the grass patch = area of the outer rectangle − area of the field. The outer rectangle is longer and wider by the patch width on both sides.',
   start:`The outer rectangle is ${L} + 2 × ${w} long and y + 2 × ${w} wide.`,
   steps:[['Find the outer length and breadth.',`${L} + ${2*w} = ${L+2*w}, y + ${2*w}`],['Find the area of the outer rectangle.',`${L+2*w} × (y + ${2*w}) = ${L+2*w}y + ${2*w*(L+2*w)}`],['Take away the area of the field.',`${L+2*w}y + ${2*w*(L+2*w)} − ${L}y = ${right}`]],
   slips:[{value:ex(a,2*w*L),slip:'the 4 corner squares were left out',say:`Do not forget the 4 corners, each ${w} by ${w}.`},{value:ex(L+2*w,2*w*(L+2*w)),slip:'the area of the outer rectangle was given',say:'That is the whole outer rectangle. Take the field away.'}]},wrong);
 }
 const r=m.r.int(1,6),L=m.r.int(8,20),B=m.r.int(5,L-1),P=2*(L+B)+8*r;
 return m.ask({ask:'Find the value of r.',answer:r,unit:'cm',
  context:[`A rectangular piece of paper is ${L} cm long and ${B} cm wide. It is pasted on a rectangular cardboard so that there is a border of width r cm all round it.`,`The perimeter of the cardboard is ${P} cm.`],
  picture:figure(`A rectangular piece of paper ${L} centimetres by ${B} centimetres on a rectangular cardboard. A border of width r centimetres is all round the paper.`,[poly(rect(-r,-r,L+2*r,B+2*r),'b'),poly(rect(0,0,L,B),'a'),text([L/2,B/2],'paper'),side([0,0],[L,0],`${L} cm`,true),side([0,0],[0,B],`${B} cm`,false),side([B/2,B],[B/2,B+r],'r cm',false,true)]),
  clue:'The cardboard is longer and wider than the paper by r on each side. Half of its perimeter is its length + breadth.',start:`Half of ${P} cm is the cardboard’s length + breadth.`,
  steps:[['Half of the perimeter is the length + breadth of the cardboard.',`${P} ÷ 2 = ${P/2} cm`],['For the paper, length + breadth is',`${L} + ${B} = ${L+B} cm`],['The difference comes from 4 border widths: r on each of the 2 lengths and 2 breadths.',`${P/2} − ${L+B} = ${P/2-L-B} cm`],['Find one border width.',`${P/2-L-B} ÷ 4 = ${r} cm`]],
  slips:[{value:(P/2-L-B)/2,slip:'the difference was shared by 2 instead of 4',say:'Each of the length and the breadth gets a border on both ends, so there are 4 border widths.'},{value:P/2-L-B,slip:'the 4 border widths were not shared out',say:'That is the width of all 4 borders together. Find one.'}]});
}

/* 9. Triangles that meet at a point inside a rectangle */
function trianglesMeet(m:Maker){
 const {W,H,x,y}=m.until(()=>{const W=2*m.r.int(4,11),H=2*m.r.int(3,8);return {W,H,x:m.r.int(Math.ceil(W/4),Math.floor(3*W/4)),y:m.r.int(Math.ceil(H/4),Math.floor(3*H/4))};},z=>new Set([z.W*z.y,z.H*(z.W-z.x),z.W*(z.H-z.y),z.H*z.x]).size===4),Q:Pt=[x,y];
 const tri:Record<string,Pt[]>={bottom:[[0,0],[W,0],Q],right:[[W,0],[W,H],Q],top:[[W,H],[0,H],Q],left:[[0,H],[0,0],Q]};
 const area:Record<string,number>={bottom:W*y/2,right:H*(W-x)/2,top:W*(H-y)/2,left:H*x/2};
 const cen=(p:Pt[]):Pt=>[(p[0][0]+p[1][0]+p[2][0])/3,(p[0][1]+p[1][1]+p[2][1])/3];
 if(m.variant(2)===0){
  const names=['bottom','right','top','left'],hid=m.r.pick(names),fills=['a','b','c','d'] as const;
  const items:FigureItem[]=names.map((n,i)=>poly(tri[n],fills[i])),lab=names.map(n=>`the ${n} triangle ${n===hid?'is not given':`${area[n]} square centimetres`}`).join(', ');
  names.forEach(n=>items.push(text(cen(tri[n]),n===hid?'?':`${area[n]} cm²`)));
  const opp=names[(names.indexOf(hid)+2)%4],others=names.filter(n=>n!==hid&&n!==opp),ans=area[hid];
  return m.ask({ask:'Find the area of the triangle marked ?',answer:ans,unit:'cm²',
   context:['A rectangle is split into 4 triangles. The 4 triangles all meet at one point inside the rectangle.','The areas of 3 of the triangles are shown.'],
   picture:figure(`A rectangle split into 4 triangles that meet at one point inside it: ${lab}.`,items),
   clue:'Two triangles on opposite sides together make half of the rectangle, wherever the point is. The other 2 triangles also make half.',start:`The ${hid} triangle and the ${opp} triangle are on opposite sides.`,
   steps:[['Each pair of opposite triangles is half of the rectangle. So both pairs have the same total area.','So (the ? triangle + its opposite) = (the other 2 triangles added).'],[`Add the other 2 triangles.`,`${area[others[0]]} + ${area[others[1]]} = ${area[others[0]]+area[others[1]]} cm²`],['Take the known opposite triangle away.',`${area[others[0]]+area[others[1]]} − ${area[opp]} = ${ans} cm²`]],
   slips:[{value:area[others[0]]+area[others[1]],slip:'the area of the pair was given',say:'That is the whole pair. The triangle opposite is already part of its pair.'},{value:area[others[0]]+area[others[1]]+area[opp],slip:'the three areas were added',say:'Opposite triangles make half of the rectangle each pair. Compare the two pairs.'}]});
 }
 const decoy=x;
 return m.ask({ask:'Find the total area of the 2 shaded triangles.',answer:W*H/2,unit:'cm²',
  context:[`A rectangle is ${W} cm long and ${H} cm wide. Point Q is inside the rectangle.`,'The 2 shaded triangles have Q as a corner and have the top side and the bottom side of the rectangle as their bases.'],
  picture:figure(`A rectangle ${W} centimetres long and ${H} centimetres wide. Point Q is inside it, ${decoy} centimetres from the left side. Q is joined to the four corners. The triangles on the top side and the bottom side are shaded.`,[
   poly(tri.bottom,'shade'),poly(tri.top,'shade'),poly(tri.left,'none'),poly(tri.right,'none'),{k:'dot',at:Q},text(Q,'Q',8,-6),side([0,0],[W,0],`${W} cm`,true),side([0,0],[0,H],`${H} cm`,false),side([0,y],[x,y],`${decoy} cm`,false,false)]),
  clue:'The 2 shaded triangles have the same base as the rectangle’s length. Their heights add up to the rectangle’s breadth.',start:'Add the two heights. Does the position of Q matter?',
  steps:[['The 2 triangles both have a base of '+W+' cm. Their heights together reach from the bottom side to the top side.',`height + height = ${H} cm`],['Total area = 1/2 × base × (height + height).',`1/2 × ${W} × ${H} = ${W*H/2} cm²`]],
  slips:[{value:W*H,slip:'the area of the whole rectangle was given',say:'The shaded triangles are only half of the rectangle.'},{value:x*W/2+(H-y)*W/2,slip:'the wrong measure was used for a height',say:'Do not use the distance from the left side. Use the heights between the top and bottom sides.'}]});
}

/* 10. The grass an animal can reach round a house */
function tethered(m:Maker){
 const v=m.variant(3),animal=m.r.pick(['goat','dog','horse','cow']),s=v===2?2*m.r.int(2,5):m.r.int(4,10);
 let L:number,t=0,steps:[string,string][],ans:number,tie:Pt,items:FigureItem[];
 const house=poly(rect(0,0,s,s),'c'),D:Pt=[0,s],C:Pt=[s,s],A:Pt=[0,0];
 if(v===0){
  L=m.r.int(Math.ceil(s/2),s);ans=PI*0.75*L*L;tie=D;
  steps=[['The rope is no longer than the wall, so it cannot turn a corner. The house blocks 1 quarter of the circle, so the rope sweeps 3 quarters.','3/4 of a circle of radius '+L+' m'],['Find the area.',`3/4 × 3.14 × ${L} × ${L} = ${plain(ans)} m²`]];
  items=[{k:'sector',c:D,r:L,from:0,to:270,fill:'shade'},house];
 }else if(v===1){
  t=m.r.int(1,s);L=s+t;ans=PI*(0.75*L*L+0.5*t*t);tie=D;
  steps=[['Most of the rope swings round 3 quarters of a circle of radius '+L+' m.',`3/4 × 3.14 × ${L} × ${L} = ${plain(PI*0.75*L*L)} m²`],[`The rope reaches the corners C and A after ${s} m. ${t} m of rope is left. It swings round each of these corners in a quarter circle of radius ${t} m. Two quarter circles make half a circle.`,`1/2 × 3.14 × ${t} × ${t} = ${plain(PI*0.5*t*t)} m²`],['Add the areas.',`${plain(PI*0.75*L*L)} + ${plain(PI*0.5*t*t)} = ${plain(ans)} m²`]];
  items=[{k:'sector',c:D,r:L,from:0,to:270,fill:'shade'},{k:'sector',c:C,r:t,from:270,to:360,fill:'shade'},{k:'sector',c:A,r:t,from:270,to:360,fill:'shade'},house];
 }else{
  t=m.r.int(1,s);L=s/2+t;ans=PI*(0.5*L*L+0.5*t*t);const M:Pt=[s/2,s];tie=M;
  steps=[['Most of the rope swings round half a circle of radius '+L+' m on the side away from the house.',`1/2 × 3.14 × ${L} × ${L} = ${plain(PI*0.5*L*L)} m²`],[`The rope reaches each end of the wall after ${s/2} m. ${t} m of rope is left. It swings round each of the 2 corners in a quarter circle of radius ${t} m. Two quarter circles make half a circle.`,`1/2 × 3.14 × ${t} × ${t} = ${plain(PI*0.5*t*t)} m²`],['Add the areas.',`${plain(PI*0.5*L*L)} + ${plain(PI*0.5*t*t)} = ${plain(ans)} m²`]];
  items=[{k:'sector',c:M,r:L,from:0,to:180,fill:'shade'},{k:'sector',c:C,r:t,from:270,to:360,fill:'shade'},{k:'sector',c:D,r:t,from:180,to:270,fill:'shade'},house];
 }
 items.push(text(D,'D',-9,9),text(C,'C',9,9),text(A,'A',-9,-9),text([s,0],'B',9,-9),text([s/2,s/2],'house'),{k:'dot',at:tie});
 const where=v===2?'the middle of wall DC':'corner D';
 const clue=v===0?'The house stops the rope from going round. Find what part of a circle the rope can sweep.':'Find the part of a circle the rope sweeps. Then see if there is any rope left when it goes round a corner.';
 return m.ask({ask:`Find the greatest area of grass the ${animal} can reach. Take π = 3.14.`,answer:fix(ans),unit:'m²',
  context:[`ABCD is a square house with sides of ${s} m. It stands in a very large field of grass.`,`A ${animal} is tied to ${where} by a rope ${L} m long.`],
  picture:figure(`A square house ABCD with sides of ${s} metres, with D at the top left and C at the top right. The ${animal} is tied at ${where}. The grass it can reach is shaded.`,items),
  clue,start:v===0?`The rope is no longer than the wall, so it cannot go round a corner. Which part of a circle does it sweep?`:`The ${animal} can walk ${v===2?s/2:s} m along a wall to the corner and then the rope turns round the corner.`,
  steps,slips:[{value:PI*L*L,slip:'a whole circle was used',say:'The house is in the way, so the rope cannot sweep a whole circle.'},...(v?[{value:PI*0.75*L*L,slip:'the rope round the corners was left out',say:'The rope can also swing round the corners of the house.'}]:[])]});
}

/* 11. The biggest space inside a frame of tiles */
function frameTiles(m:Maker){
 const t=m.r.pick([1,2,3,4,5]),S=m.r.int(8,28),n=2*S+4,half=Math.floor(S/2),best=half*(S-half);
 const frame=(L:number,B:number,ox:number):FigureItem[]=>{const out:FigureItem[]=[];for(let i=0;i<L;i++)for(let j=0;j<B;j++)if(i===0||j===0||i===L-1||j===B-1)out.push(poly(rect(ox+i,j,1,1),'a'));out.push(poly(rect(ox+1,1,L-2,B-2),'shade'));return out;};
 const items:FigureItem[]=[...frame(4,4,0),...frame(5,3,6),text([2,4.8],'Way 1',0,-6),text([8.5,4.8],'Way 2',0,-6)];
 const unit=t===1?'1 cm':`${t} cm`;
 return m.ask({ask:'What is the largest possible shaded area?',answer:best*t*t,unit:'cm²',
  context:[`Square tiles with sides of ${unit} make a rectangular frame that is 1 tile wide. The figure shows 2 ways to make a frame with 12 tiles. The shaded part is the space inside the frame.`,`Jamie makes a frame with ${n} tiles in the same way.`],
  picture:figure('Two frames made of 12 square tiles each, one tile wide. Way 1 is a square frame, 4 tiles by 4 tiles outside. Way 2 is a rectangular frame, 5 tiles by 3 tiles outside. The space inside each frame is shaded.',items),
  clue:'Look at the shaded space. If it is x tiles long and y tiles wide, count the tiles round it, remembering the 4 corners.',start:`A frame round a space x tiles by y tiles needs 2 × x + 2 × y + 4 tiles. Make this equal to ${n}.`,
  steps:[['Write the number of tiles.',`2 × x + 2 × y + 4 = ${n}`],['Find x + y.',`(${n} − 4) ÷ 2 = ${S}`],['The product is greatest when x and y are as close as possible.',`${half} + ${S-half} = ${S}`],['Largest number of shaded squares.',`${half} × ${S-half} = ${best}`],...(t===1?[]:[[`Each square tile has an area of ${t} × ${t} = ${t*t} cm².`,`${best} × ${t*t} = ${best*t*t} cm²`] as [string,string]])],
  slips:[{value:(Math.floor(S/2)+2)*(S-Math.floor(S/2)+2)*t*t,slip:'the outer size of the frame was used',say:'The shaded space is smaller than the whole frame. Take the frame’s tiles away on every side.'}]});
}

/* 12. A corner of one square at the centre of another */
function cornerAtCentre(m:Maker){
 const a=2*m.r.int(4,10),p=m.r.int(1,a/2-1),b=a+m.r.int(1,6),tan=1-2*p/a,phi=Math.atan(tan)*180/Math.PI,h=a/2;
 const O:Pt=[0,0],X=polar(O,b,phi),Z=polar(O,b,phi+90),Y:Pt=[X[0]+Z[0],X[1]+Z[1]],Ep:Pt=[h,h*tan],F:Pt=[-h*tan,h],Cc:Pt=[h,h];
 return m.ask({ask:'Find the area of the shaded part.',answer:a*a/4,unit:'cm²',
  context:[`ABCD is a square of side ${a} cm. WXYZ is a square of side ${b} cm. Corner W is exactly at the centre of ABCD.`,`The sides of WXYZ cut BC at E and CD at F. CE = ${p} cm and CF = ${a-p} cm.`,'The part where the 2 squares overlap is shaded.'],
  picture:figure(`Square ABCD of side ${a} centimetres and a tilted square WXYZ of side ${b} centimetres. Corner W is at the centre of ABCD. The sides of WXYZ cut BC at E and CD at F, where CE is ${p} centimetres and CF is ${a-p} centimetres. The overlap of the two squares is shaded.`,[
   poly(rect(-h,-h,a,a),'a'),poly([O,X,Y,Z],'none'),poly([O,Ep,Cc,F],'shade'),text([-h,-h],'A',-9,-9),text([h,-h],'B',9,-9),text(Cc,'C',9,8),text([-h,h],'D',-9,8),
   text(O,'W',-10,-8),text(X,'X',9,-4),text(Y,'Y',6,9),text(Z,'Z',-8,8),text(Ep,'E',10,-3),text(F,'F',0,12),
   side([-h,-h],[h,-h],`${a} cm`,true),side(Cc,Ep,`${p} cm`,false,false),side(F,Cc,`${a-p} cm`,false,false)]),
  clue:'Imagine turning WXYZ about W. The overlap changes shape, but see what it is a part of when the sides of WXYZ are parallel to the sides of ABCD.',start:'When the sides of WXYZ are parallel to ABCD, the overlap is one of 4 equal parts of ABCD.',
  steps:[['Turn WXYZ about W until its sides are parallel to ABCD. The overlap is then one of 4 equal squares that fill ABCD.','The overlap is 1/4 of ABCD. Turning it does not change this, because the part gained matches the part lost.'],['Find the area of ABCD.',`${a} × ${a} = ${a*a} cm²`],['Find a quarter of it.',`${a*a} ÷ 4 = ${a*a/4} cm²`]],
  slips:[{value:a*a/2,slip:'half of the square was used',say:'The corner of the second square is at the centre, so the overlap is a quarter, not a half.'},{value:p*(a-p),slip:'CE and CF were multiplied',say:'CE and CF are not the sides of the shaded part. The overlap does not depend on them.'}]});
}

const PATTERNS:Pattern[]=[
 {id:'p6-shapes4-grid-equal-area',family:'read:p6-001',from:[2162,14094],title:'Choose a rectangle to match a triangle on a grid',objective:'Find the area of a triangle on a grid, then find a rectangle with the same, double or half the area.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:gridEqualArea},
 {id:'p6-shapes4-patterned-tiles',family:'read:p6-003',from:[5014,38802],title:'Floor covered with two alternating tile designs',objective:'Count the tiles of each design on a floor and find the total shaded area when tiles carry quarter circles.',skillIds:['P6.S.CIRCLE.03','P5.S.AREA.02'],make:patternedTiles},
 {id:'p6-shapes4-square-to-rectangle',family:'read:p6-013',from:[94486,41059],title:'A square cut along steps and made into a rectangle',objective:'Use the fact that cutting and moving pieces keeps the area, and read the new sides from one step, to find the area and perimeter.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:squareToRectangle},
 {id:'p6-shapes4-ring-perimeter-difference',family:'read:p6-014',from:[24951,3083],title:'Radius from a difference in perimeters of circle parts',objective:'Use the difference between two perimeters to find the radius of circle parts, then find an area.',skillIds:['P6.S.CIRCLE.03'],make:ringPerimeterDifference},
 {id:'p6-shapes4-path-tiles',family:'read:p6-027',from:[43659,51549],title:'Tiles that cover a path round a pond',objective:'Link the number of tiles on a path with the area of the path, the width and the perimeter of the pond inside.',skillIds:['P5.S.AREA.02','P4.S.AREA.02'],make:pathTiles},
 {id:'p6-shapes4-shared-triangle',family:'read:p6-028',from:[23581,26355],title:'Two rectangles that share a triangle',objective:'Use the fact that a triangle that is half of two rectangles makes their areas equal, to find a missing side.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:sharedTriangle},
 {id:'p6-shapes4-rectangle-in-quadrant',family:'read:p6-029',from:[100719,95203],title:'A rectangle inside a quadrant',objective:'Use equal diagonals of a rectangle to see that a diagonal is also a radius of the quadrant.',skillIds:['P6.S.CIRCLE.03','P5.S.AREA.03'],make:rectangleInQuadrant},
 {id:'p6-shapes4-border-letter',family:'read:p6-055',from:[104227,26348],title:'A border with a letter in it',objective:'Find the area of a border when one side is a letter, or find the border width from a perimeter.',skillIds:['P6.S.ALG.03','P4.S.AREA.02'],make:borderLetter},
 {id:'p6-shapes4-triangles-meet',family:'read:p6-056',from:[96523,100704],title:'Triangles that meet at a point inside a rectangle',objective:'Use the fact that two triangles on opposite sides together make half the rectangle, wherever the point is.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:trianglesMeet},
 {id:'p6-shapes4-tethered',family:'read:p6-057',from:[34965,35013],title:'The grass an animal can reach round a house',objective:'Add the parts of circles that a rope can sweep round a house to find the area the animal can reach.',skillIds:['P6.S.CIRCLE.03'],make:tethered},
 {id:'p6-shapes4-frame-tiles',family:'read:p6-099',from:[100741],title:'The biggest space inside a frame of tiles',objective:'Use the number of tiles in a one-tile-wide frame to find which space inside has the largest area.',skillIds:['P5.S.AREA.02','P4.S.AREA.02'],make:frameTiles},
 {id:'p6-shapes4-corner-at-centre',family:'read:p6-100',from:[99132],title:'A square corner placed at the centre of another square',objective:'See that two squares with one corner at the other’s centre always overlap in a quarter of the square.',skillIds:['P5.S.AREA.02','P5.S.AREA.03'],make:cornerAtCentre},
];
export default define(6,PATTERNS);
