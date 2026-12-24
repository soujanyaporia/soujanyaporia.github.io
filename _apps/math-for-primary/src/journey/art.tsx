/** Shapes shared by the worlds. Flat colour, round corners, one shade and one shine. */
export const P=({d,c,o}:{d:string;c:string;o?:number})=><path d={d} fill={c} opacity={o}/>;
export const O=({x,y,r,ry,c,o}:{x:number;y:number;r:number;ry?:number;c:string;o?:number})=><ellipse cx={x} cy={y} rx={r} ry={ry??r} fill={c} opacity={o}/>;
export const R=({x,y,w,h,r=0,c,o}:{x:number;y:number;w:number;h:number;r?:number;c:string;o?:number})=><rect x={x} y={y} width={w} height={h} rx={r} fill={c} opacity={o}/>;
/** A rounded line, for stems, legs and smiles. */
export const L=({d,c,w=4,o}:{d:string;c:string;w?:number;o?:number})=><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o}/>;
export const At=({x,y,s=1,flip=false,turn=0,children}:{x:number;y:number;s?:number;flip?:boolean;turn?:number;children:React.ReactNode})=><g transform={`translate(${x} ${y}) rotate(${turn}) scale(${flip?-s:s} ${s})`}>{children}</g>;
export const Eye=({x,y,r=4}:{x:number;y:number;r?:number})=><><circle cx={x} cy={y} r={r} fill="#17233f"/><circle cx={x+r*.35} cy={y-r*.35} r={r*.36} fill="#fff"/></>;
export const Smile=({x,y,w=8,c='#17233f'}:{x:number;y:number;w?:number;c?:string})=><L d={`M${x-w/2} ${y}q${w/2} ${w*.6} ${w} 0`} c={c} w={2.4}/>;
/** Rolling ground across the picture, highest near `y`. */
export const Ground=({y,c,lift=12}:{y:number;c:string;lift?:number})=><P c={c} d={`M0 ${y+lift*.5}Q60 ${y-lift} 140 ${y+lift*.3}T290 ${y}T400 ${y+lift*.2}V240H0Z`}/>;
export const Cloud=({x,y,s=1,c='#fff',o=.9}:{x:number;y:number;s?:number;c?:string;o?:number})=><At x={x} y={y} s={s}><g opacity={o}><O x={0} y={0} r={18} ry={13} c={c}/><O x={20} y={-7} r={18} ry={16} c={c}/><O x={42} y={0} r={18} ry={12} c={c}/><R x={-6} y={0} w={54} h={12} r={6} c={c}/></g></At>;
export const Bubbles=({x,y,c='#fff'}:{x:number;y:number;c?:string})=><g fill="none" stroke={c} strokeWidth="2" opacity=".75"><circle cx={x} cy={y} r="5"/><circle cx={x+10} cy={y-16} r="3.5"/><circle cx={x-3} cy={y-30} r="6"/></g>;
export const Star=({x,y,r,c}:{x:number;y:number;r:number;c:string})=><polygon fill={c} stroke={c} strokeWidth={r*.28} strokeLinejoin="round" points={Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;return `${(x+q*Math.cos(a)).toFixed(1)},${(y+q*Math.sin(a)).toFixed(1)}`;}).join(' ')}/>;
