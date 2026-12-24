import {Rng,hashString} from '../../engine/random';
import type {Question,Picture} from '../generate';
import type {Batch11UpperMark,Batch11UpperPicture} from './batch11UpperPicture';

export const RAG_PATTERN={
 id:'p6-compass-intersecting-constraints',
 level:6,
 title:'Find a place from two compass clues',
 objective:'Use two compass-direction clues on a square grid to find a square, then give a direction from it',
 skillIds:['P1.S.SHAPE.03','P5.S.ANGLE.04'],
 canonicalPatternId:'p6-location-from-intersecting-compass-constraints',
};

interface Dir{name:string;dx:number;dy:number}
interface Pt{c:number;r:number}
interface Scenario{W:number;H:number;a:Pt;b:Pt;d1:Dir;d2:Dir;k1:number;k2:number;target:Pt;z?:Pt;d3?:Dir;m?:number}

// Rows count downwards, so north is dy = -1.
const DIRS:Dir[]=[
 {name:'north',dx:0,dy:-1},{name:'north-east',dx:1,dy:-1},{name:'east',dx:1,dy:0},{name:'south-east',dx:1,dy:1},
 {name:'south',dx:0,dy:1},{name:'south-west',dx:-1,dy:1},{name:'west',dx:-1,dy:0},{name:'north-west',dx:-1,dy:-1},
];
const CELL=28,X0=44,Y0=26;
const plural=(n:number)=>`${n} square${n===1?'':'s'}`;
const diagonal=(d:Dir)=>d.dx!==0&&d.dy!==0;
const cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
const phrase=(d:Dir,point:string)=>`${diagonal(d)?'diagonally':'straight'} ${d.name} of point ${point}`;
const moveText=(d:Dir,k:number)=>diagonal(d)?`${plural(k)} ${d.dy<0?'north':'south'} and ${plural(k)} ${d.dx<0?'west':'east'}`:`${plural(k)} ${d.name}`;

/** True when p lies k >= 1 squares from `from` in direction d. */
function onRay(from:Pt,d:Dir,p:Pt):boolean{
 const dc=p.c-from.c,dr=p.r-from.r,k=d.dx!==0?dc/d.dx:dr/d.dy;
 return Number.isInteger(k)&&k>=1&&dc===k*d.dx&&dr===k*d.dy;
}

function scenario(r:Rng,withZ:boolean):Scenario{
 for(let attempt=0;attempt<2000;attempt++){
  const W=r.int(6,7),H=r.int(5,6),d1=r.pick(DIRS),d2=r.pick(DIRS);
  if(d1.dx*d2.dy-d1.dy*d2.dx===0)continue;
  const k1=r.int(1,4),k2=r.int(1,4),target:Pt={c:r.int(1,W),r:r.int(1,H)};
  const a:Pt={c:target.c-k1*d1.dx,r:target.r-k1*d1.dy},b:Pt={c:target.c-k2*d2.dx,r:target.r-k2*d2.dy};
  const inside=(p:Pt)=>p.c>=1&&p.c<=W&&p.r>=1&&p.r<=H;
  if(!inside(a)||!inside(b)||(a.c===b.c&&a.r===b.r))continue;
  let hits=0;
  for(let c=1;c<=W;c++)for(let row=1;row<=H;row++){const p={c,r:row};if(onRay(a,d1,p)&&onRay(b,d2,p))hits++;}
  if(hits!==1)continue;
  if(!withZ)return {W,H,a,b,d1,d2,k1,k2,target};
  const d3=r.pick(DIRS),m=r.int(1,4),z:Pt={c:target.c+m*d3.dx,r:target.r+m*d3.dy};
  const same=(p:Pt,q:Pt)=>p.c===q.c&&p.r===q.r;
  if(!inside(z)||same(z,a)||same(z,b))continue;
  return {W,H,a,b,d1,d2,k1,k2,target,z,d3,m};
 }
 throw new Error('No valid compass scenario found');
}

function figure(W:number,H:number,points:[string,Pt][]):Picture{
 const marks:Batch11UpperMark[]=[];
 for(const [,p] of points)marks.push({kind:'path',d:`M ${X0+(p.c-1)*CELL} ${Y0+(p.r-1)*CELL} h ${CELL} v ${CELL} h ${-CELL} Z`,fill:'#dcefe6'});
 for(let i=0;i<=W;i++)marks.push({kind:'line',x1:X0+i*CELL,y1:Y0,x2:X0+i*CELL,y2:Y0+H*CELL});
 for(let j=0;j<=H;j++)marks.push({kind:'line',x1:X0,y1:Y0+j*CELL,x2:X0+W*CELL,y2:Y0+j*CELL});
 for(let c=1;c<=W;c++)marks.push({kind:'text',x:X0+(c-0.5)*CELL-3,y:Y0-7,text:String(c)});
 for(let row=1;row<=H;row++)marks.push({kind:'text',x:X0-14,y:Y0+(row-0.5)*CELL+4,text:String(row)});
 for(const [name,p] of points)marks.push({kind:'text',x:X0+(p.c-0.5)*CELL-4,y:Y0+(p.r-0.5)*CELL+5,text:name});
 marks.push({kind:'line',x1:282,y1:72,x2:282,y2:122},{kind:'line',x1:282,y1:72,x2:276,y2:84},{kind:'line',x1:282,y1:72,x2:288,y2:84},{kind:'text',x:278,y:64,text:'N'});
 const label=`Square grid with ${W} columns and ${H} rows. Column 1 is on the left, row 1 is at the top and north is at the top. `+points.map(([n,p])=>`${n}: column ${p.c}, row ${p.r}.`).join(' ');
 return ({type:'batch11-upper',label,marks} satisfies Batch11UpperPicture) as unknown as Picture;
}

export function makeRagQuestion(seed:number,index=0):Question{
 const r=new Rng(hashString(`rag-p6-compass-intersection:${seed}:${index}`));
 const locate=Math.abs(seed+index)%2===0;
 const sc=scenario(r,!locate),who=r.pick(['Eve','Sam','Mei','Raj']);
 const points:[string,Pt][]=[['X',sc.a],['Y',sc.b]];
 if(sc.z)points.push(['Z',sc.z]);
 const picture=figure(sc.W,sc.H,points);
 const clue=`${who} stands in a square that is ${phrase(sc.d1,'X')} and ${phrase(sc.d2,'Y')}.`;
 const context=[
  'The grid is a map. North is at the top. Columns are counted from the left and rows from the top.',
  'Straight means along one row or one column. Diagonally means corner to corner, with the same number of squares across and up or down.',
  clue,
 ];
 const t=sc.target;
 const steps=[
  `Follow the line from point X (column ${sc.a.c}, row ${sc.a.r}) ${sc.d1.name}. After ${moveText(sc.d1,sc.k1)} it reaches column ${t.c}, row ${t.r}.`,
  `Follow the line from point Y (column ${sc.b.c}, row ${sc.b.r}) ${sc.d2.name}. After ${moveText(sc.d2,sc.k2)} it reaches the same square, column ${t.c}, row ${t.r}.`,
 ];
 const key=`rag-p6-compass-intersection:${seed}:${index}`;
 if(locate){
  steps.push(`The two lines meet only in column ${t.c}, row ${t.r}, so ${who} is there.`);
  return {key,context,prompt:`Which square is ${who} in? Give the column number and the row number.`,answer:JSON.stringify([String(t.c),String(t.r)]),structuredResponse:{kind:'number-pair',firstLabel:'Column',secondLabel:'Row'},hint:'Follow the line from each point in the direction it says. The right square is where the two lines meet.',workedSteps:steps.map(text=>({text})),explanation:steps.join(' '),picture};
 }
 const z=sc.z!,d3=sc.d3!,answer=cap(d3.name);
 steps.push(`Point Z (column ${z.c}, row ${z.r}) is ${moveText(d3,sc.m!)} from ${who}, so Z is to the ${d3.name} of ${who}.`);
 const others=r.shuffle(DIRS.filter(d=>d.name!==d3.name).map(d=>cap(d.name))).slice(0,3);
 return {key,context,prompt:`In which direction is point Z from ${who}?`,answer,choices:r.shuffle([answer,...others]),hint:`First find ${who}'s square where the two lines meet. Then compare the column and row of Z with that square.`,workedSteps:steps.map(text=>({text})),explanation:steps.join(' '),picture};
}
