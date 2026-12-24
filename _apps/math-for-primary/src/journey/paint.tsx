import type {ReactNode} from 'react';

/**
 * The painting kit. Every world is a landscape painted in layers on a 1600 × 900 canvas: light first, then haze, far, middle and near.
 * Everything is worked out from a seed, so a place looks the same on every visit, and nothing has to be downloaded.
 */
export const W=1600,H=900;
export function random(seed:number){let a=seed*2654435761>>>0;return()=>{a=a+0x6d2b79f5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const n1=(v:number)=>Math.round(v*10)/10;
const hash=(s:string)=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36);};
/** A colour, or a list of colours from top to bottom. `at` moves the stops; "#rrggbb00" is clear. */
export type Paint=string|string[];
export function Fill({c,children,across=false,round=false}:{c:Paint;children:(fill:string)=>ReactNode;across?:boolean;round?:boolean}){
 if(typeof c==='string')return <>{children(c)}</>;
 const id='p'+hash(c.join()+across+round),stops=c.map((x,i)=><stop key={i} offset={n1(100*i/(c.length-1))+'%'} stopColor={x}/>);
 return <>{round?<radialGradient id={id}>{stops}</radialGradient>:<linearGradient id={id} x1="0" y1="0" x2={across?1:0} y2={across?0:1}>{stops}</linearGradient>}{children(`url(#${id})`)}</>;
}
export const Shape=({d,c,o,across}:{d:string;c:Paint;o?:number;across?:boolean})=><Fill c={c} across={across}>{f=><path d={d} fill={f} opacity={o}/>}</Fill>;
export const Line=({d,c,w=4,o}:{d:string;c:string;w?:number;o?:number})=><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o}/>;
export const Box=({x=0,y=0,w=W,h=H,c,o}:{x?:number;y?:number;w?:number;h?:number;c:Paint;o?:number})=><Fill c={c}>{f=><rect x={x} y={y} width={w} height={h} fill={f} opacity={o}/>}</Fill>;
export const Put=({x,y,s=1,turn=0,flip=false,o,children}:{x:number;y:number;s?:number;turn?:number;flip?:boolean;o?:number;children:ReactNode})=><g transform={`translate(${x} ${y}) rotate(${turn}) scale(${flip?-s:s} ${s})`} opacity={o}>{children}</g>;
/** Soft light: a sun, a lamp, the glow of an animal, or a patch of haze when it is wide. */
export const Glow=({x,y,r,ry,c,o=1}:{x:number;y:number;r:number;ry?:number;c:string;o?:number})=><Fill round c={[c,c+'88',c+'2e',c+'00']}>{f=><ellipse cx={x} cy={y} rx={r} ry={ry??r} fill={f} opacity={o}/>}</Fill>;
/** A band of haze between two layers. This is what gives distance. */
export const Haze=({y,h=260,c,o=1}:{y:number;h?:number;c:string;o?:number})=><Box y={y-h/2} h={h} c={[c+'00',c,c+'00']} o={o}/>;

/** Height of a ridge along the canvas. `rough` 0 is dunes and swell, 1 is broken rock. */
export function ridgeLine(seed:number,y:number,amp:number,rough=.4,points=90){
 const r=random(seed),parts=Array.from({length:7},(_,k)=>({f:(1.3+r()*.8)*2**k/W*3.1,p:r()*6.28,a:k<2?1/(k+1):rough*1.5/(k+1)**1.25}));
 return Array.from({length:points+1},(_,i)=>{const x=i*W/points;return [n1(x),n1(y+amp*parts.reduce((s,q,k)=>{const v=Math.sin(x*q.f+q.p);return s+q.a*(k>1&&rough>.5?1-2*Math.abs(v):v);},0))] as const;});
}
export const Ridge=({seed,y,amp=40,rough=.4,c,o}:{seed:number;y:number;amp?:number;rough?:number;c:Paint;o?:number})=><Shape c={c} o={o} d={`M0 ${H}L${ridgeLine(seed,y,amp,rough).map(p=>p.join(' ')).join('L')}L${W} ${H}Z`}/>;
/** The same from above, for cave roofs and hanging rock. */
export const Roof=({seed,y,amp=40,rough=.8,c}:{seed:number;y:number;amp?:number;rough?:number;c:Paint})=><Shape c={c} d={`M0 0L${ridgeLine(seed,y,amp,rough).map(p=>p.join(' ')).join('L')}L${W} 0Z`}/>;
/** Rock at one side of the picture, to look past. */
export const Wall=({seed,x,amp=50,right=false,c}:{seed:number;x:number;amp?:number;right?:boolean;c:Paint})=>{const pts=ridgeLine(seed,x,amp,.75,60).map(([a,b])=>`${n1(right?W-b:b)} ${n1(a*H/W)}`).join('L');return <Shape across c={c} d={`M${right?W:0} 0L${pts}L${right?W:0} ${H}Z`}/>;};
/** Light coming down through water, leaves or cloud, from one point. */
export const Shafts=({seed,x=1000,c='#ffffff',o=.22,n=9,len=820}:{seed:number;x?:number;c?:string;o?:number;n?:number;len?:number})=>{const r=random(seed);return <g opacity={o}>{Array.from({length:n},(_,i)=>{const a=-.62+1.24*(i+r()*.7)/n,w=26+r()*70,x0=x+a*220,x1=x+a*1150;return <Shape key={i} c={[c,c+'55',c+'00']} o={.35+r()*.65} d={`M${n1(x0-w*.2)} -10H${n1(x0+w*.2)}L${n1(x1+w)} ${n1(len*(.7+r()*.3))}H${n1(x1-w)}Z`}/>;})}</g>;};
/** Dust, plankton, snow, embers or stars. */
export const Motes=({seed,n=60,c='#ffffff',o=.6,size=2.6,y0=0,y1=H}:{seed:number;n?:number;c?:string;o?:number;size?:number;y0?:number;y1?:number})=>{const r=random(seed);return <g fill={c}>{Array.from({length:n},(_,i)=><circle key={i} cx={n1(r()*W)} cy={n1(y0+r()*(y1-y0))} r={n1(.7+r()**3*size)} opacity={n1(o*(.25+r()*.75)*10)/10}/>)}</g>;};
/** Water seen from above: broken bands of light that spread as they come nearer. */
export const Water=({seed,y,h,c,light='#ffffff',sun}:{seed:number;y:number;h:number;c:Paint;light?:string;/** Where the light falls on the water. */sun?:number})=>{const r=random(seed);return <><Box y={y} h={h} c={c}/><g fill={light}>{Array.from({length:70},(_,i)=>{const t=(i/70)**1.7,yy=y+4+t*h,w=(14+r()*70)*(.4+t*2),x=sun===undefined||r()<.35?r()*W:sun+(r()-.5)*(90+t*620);return <rect key={i} x={n1(x-w/2)} y={n1(yy)} width={n1(w)} height={n1(1.2+t*4)} rx="2" opacity={n1((sun===undefined?.1:.16)+r()*.4)}/>;})}</g></>;};

/* ---- Living things: true shapes, lit from above ---- */
/** Blades of grass or weed bending the same way. */
export const Grass=({seed,x0=0,x1=W,y,h=120,n=70,c,w=7,lean=30}:{seed:number;x0?:number;x1?:number;y:number;h?:number;n?:number;c:string[];w?:number;lean?:number})=>{const r=random(seed);return <g>{Array.from({length:n},(_,i)=>{const x=x0+(x1-x0)*(i+r())/n,k=h*(.5+r()*.6),b=lean*(.4+r()),q=w*(.6+r()*.6);return <path key={i} fill={c[i%c.length]} d={`M${n1(x-q/2)} ${n1(y+r()*18)}Q${n1(x-q/2)} ${n1(y-k*.55)} ${n1(x+b)} ${n1(y-k)}Q${n1(x+q)} ${n1(y-k*.5)} ${n1(x+q/2)} ${y+18}Z`}/>;})}</g>;};
/** One long frond with leaves down both sides, from the bottom of the canvas upwards. */
export const Frond=({seed,x,y=H,h=800,c,leaf=74,sway=46}:{seed:number;x:number;y?:number;h?:number;c:[stem:string,light:string,dark:string];leaf?:number;sway?:number})=>{const r=random(seed),p=r()*6,at=(t:number)=>x+Math.sin(p+t*4.6)*sway*t,steps=Math.round(h/34);return <g>
 {Array.from({length:steps},(_,i)=>{const t=(i+.6)/steps,yy=y-t*h,side=i%2?1:-1,l=leaf*(.65+r()*.6)*(1-t*.35),up=l*(.25+r()*.35);return <path key={i} fill={r()>.45?c[1]:c[2]} d={`M${n1(at(t))} ${n1(yy)}q${n1(side*l*.35)} ${n1(-up*1.1)} ${n1(side*l)} ${n1(-up)}q${n1(-side*l*.45)} ${n1(up*.75)} ${n1(-side*l)} ${n1(up)}Z`}/>;})}
 <Line c={c[0]} w={6} d={`M${Array.from({length:14},(_,i)=>`${n1(at(i/13))} ${n1(y-h*i/13)}`).join('L')}`}/></g>;};
/** Branching growth: coral, bare trees, frost. */
export const Branch=({seed,x,y,s=1,c,depth=5,spread=.52,w=15}:{seed:number;x:number;y:number;s?:number;c:string;depth?:number;spread?:number;w?:number})=>{const r=random(seed),by:string[]=Array(depth).fill('');const go=(px:number,py:number,a:number,l:number,k:number)=>{if(k>=depth)return;const ex=px+Math.cos(a)*l,ey=py+Math.sin(a)*l;by[k]+=`M${n1(px)} ${n1(py)}Q${n1((px+ex)/2+(r()-.5)*l*.3)} ${n1((py+ey)/2)} ${n1(ex)} ${n1(ey)}`;const m=k===0?3:2;for(let i=0;i<m;i++)go(ex,ey,a+spread*(i-(m-1)/2)*(1+r()*.7)+(r()-.5)*.2,l*(.7+r()*.16),k+1);};go(x,y,-Math.PI/2,46*s,0);return <g>{by.map((d,k)=><Line key={k} d={d} c={c} w={n1(w*s*.72**k)}/>)}</g>;};
/** Many small fish turning together. */
export const Shoal=({seed,x,y,n=46,rx=210,ry=80,s=1,c,flip=false}:{seed:number;x:number;y:number;n?:number;rx?:number;ry?:number;s?:number;c:string[];flip?:boolean})=>{const r=random(seed);return <g>{Array.from({length:n},(_,i)=>{const a=r()*6.283,q=Math.sqrt(r()),dx=Math.cos(a)*q*rx,dy=Math.sin(a)*q*ry+Math.sin(dx/rx*2.4)*ry*.5,k=s*(.7+r()*.6);return <path key={i} fill={c[i%c.length]} transform={`translate(${n1(x+dx)} ${n1(y+dy)}) rotate(${n1(Math.cos(dx/rx*2.4)*14*(flip?-1:1))}) scale(${n1((flip?-k:k)*100)/100} ${n1(k*100)/100})`} d="M20 0C13-7 0-8-10-2L-20-8Q-16 0-20 8L-10 2C0 8 13 7 20 0Z"/>;})}</g>;};
export const Birds=({x,y,s=1,c='#1c2b3f',n=7,seed=3}:{x:number;y:number;s?:number;c?:string;n?:number;seed?:number})=>{const r=random(seed);return <g fill={c}>{Array.from({length:n},(_,i)=>{const k=s*(.6+r()*.7);return <path key={i} transform={`translate(${n1(x+i*46*s+r()*30)} ${n1(y-Math.abs(i-n/2)*-16*s+r()*22)}) scale(${n1(k*100)/100})`} d="M0 0C-9-13-22-15-34-9C-22-10-12-6 0 5C12-6 22-10 34-9C22-15 9-13 0 0Z"/>;})}</g>;};
export const Whale=({c,belly,line}:{c:Paint;belly:string;line:string})=><g><Shape c={c} d="M-212-4C-196-42-122-64-30-58C52-53 112-32 160-7C178 2 198-6 212-30C222-44 238-48 250-42C236-30 230-8 216 5C230 12 240 26 242 42C222 38 202 24 184 13C130 34 60 52-20 54C-112 56-196 38-212-4Z"/><Shape c={belly} o={.8} d="M-210 2C-170 14-90 22-14 20C-40 40-70 52-104 48C-164 42-200 24-210 2Z"/><Line c={line} w={2.4} o={.6} d="M-190 16Q-120 34-50 32M-176 25Q-120 42-62 41M-156 34Q-116 48-76 48"/><Shape c={c} d="M-86 30C-84 66-62 102-22 120C-26 86-32 56-44 34Z"/><Shape c={line} o={.5} d="M44-50C58-68 74-72 84-70C78-60 76-50 78-43Z"/><circle cx="-150" cy="0" r="4.600" fill="#07121f"/></g>;
export const Manta=({c,belly}:{c:Paint;belly:string})=><g><Line c={belly} w={4} d="M0 52Q10 110-10 168"/><Shape c={c} d="M0-32C30-37 62-28 100-4C132 15 162 10 196-10C168 32 112 42 62 42C32 43 14 52 0 66C-14 52-32 43-62 42C-112 42-168 32-196-10C-162 10-132 15-100-4C-62-28-30-37 0-32Z"/><Shape c={belly} o={.55} d="M0-24C20-26 44-16 66 4C40 10 16 22 0 42C-16 22-40 10-66 4C-44-16-20-26 0-24Z"/><Shape c={c} d="M-26-32C-36-46-34-62-24-68C-22-56-16-44-8-34ZM26-32C36-46 34-62 24-68C22-56 16-44 8-34Z"/></g>;
export const Turtle=({shell,skin,line}:{shell:Paint;skin:Paint;line:string})=><g><Shape c={skin} d="M-62 6C-92 16-112 34-118 56C-94 56-66 44-46 24ZM74-14C88-28 112-30 122-18C130-6 120 8 102 10C90 11 78 8 72 2Z"/><Shape c={shell} d="M-82 2C-72-44-4-62 50-38C76-26 90-8 84 8C44 30-42 30-82 2Z"/><Line c={line} w={2.600} o={.55} d="M-82 2C-40 14 40 16 84 8M-40-36L-30-8L-48 10M0-50L-2-20L-30-8M-2-20L26-4L20 12M44-40L42-22L26-4M42-22L70-10"/><Shape c={skin} d="M42 8C58 44 46 96 6 126C4 88 8 46 14 14Z"/><circle cx="107" cy="-14" r="3.400" fill="#0b1720"/></g>;
export const Jelly=({c,glow}:{c:string;glow:string})=><g><Glow x={0} y={0} r={150} c={glow} o={.5}/>{[-44,-28,-12,6,22,40].map((x,i)=><Line key={x} c={c} w={2.600} o={.55} d={`M${x} 16q${i%2?18:-18} 50 0 ${96+i*9}t${i%2?-10:12} ${70+i%3*30}`}/>)}{[-16,0,16].map((x,i)=><Line key={x} c={c} w={9} o={.35} d={`M${x} 14q${i%2?16:-16} 34 0 70t4 56`}/>)}<Shape c={[c,c+'aa',c+'44']} d="M-66 14C-70-40-36-68 0-68S70-40 66 14C56 26 46 12 34 20S12 14 0 22S-22 12-34 20S-56 26-66 14Z"/><Shape c={['#ffffffcc','#ffffff00']} d="M-44-14C-40-42-20-54 2-56C-14-44-26-30-30-8Z"/></g>;
/** A deep, laterally flat reef fish. */
export const ReefFish=({c,bar}:{c:Paint;bar:string})=><g><Shape c={c} d="M54 0C40-26 14-40-14-30C-26-50-44-62-58-64C-54-44-52-28-46-16L-70-30Q-62 0-70 30L-46 16C-52 28-54 44-58 64C-44 62-26 50-14 30C14 40 40 26 54 0Z"/><Shape c={bar} o={.7} d="M30-22C24-8 24 8 30 22C24 27 18 30 12 31C6 12 6-12 12-31C18-30 24-27 30-22ZM-14-30C-20-12-20 12-14 30L-26 26C-32 10-32-10-26-26Z"/><circle cx="37" cy="-5" r="4" fill="#0b1720"/></g>;
