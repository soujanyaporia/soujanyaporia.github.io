/** Where the stops of a place sit on its picture, as percentages. The last point is the thing to find. */
export interface Spot {x:number;y:number}
const r1=(v:number)=>Math.round(v*10)/10;
/** Wide screens: left to right in a gentle wave. More than six lessons make a second row that carries on back the other way. */
export function wideTrail(lessons:number):Spot[]{
 const n=lessons+1,rows=n>7?2:1,first=rows===1?n:Math.ceil(n/2);
 return Array.from({length:n},(_,i)=>{const row=i<first?0:1,k=row?i-first:i,size=row?n-first:first,t=size>1?k/(size-1):.5,x=8+84*t;
  return {x:r1(row?100-x:x),y:r1(rows===1?58+(k%2?-8:7):(row?76:31)+(k%2?-4:4))};});
}
/** Phones: from top to bottom, swinging from side to side. */
export function tallTrail(lessons:number):Spot[]{
 const n=lessons+1;return Array.from({length:n},(_,i)=>({x:[27,73][i%2],y:r1((i+.62)/(n+.3)*100)}));
}
/** A smooth line through the stops. */
export const trailPath=(p:Spot[])=>p.map((s,i)=>{if(!i)return `M${s.x} ${s.y}`;const q=p[i-1],across=Math.abs(s.x-q.x)>1&&Math.abs(s.x-q.x)>=Math.abs(s.y-q.y);return across?`C${r1((q.x+s.x)/2)} ${q.y} ${r1((q.x+s.x)/2)} ${s.y} ${s.x} ${s.y}`:`C${q.x>50?Math.min(99,q.x+9):q.x} ${r1((q.y+s.y)/2)} ${s.x>50?Math.min(99,s.x+9):s.x} ${r1((q.y+s.y)/2)} ${s.x} ${s.y}`;}).join('');
