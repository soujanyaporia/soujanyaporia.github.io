import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigurePicture,TablePicture,Pt} from './figure';

const fig=(q:Seen)=>q.picture as FigurePicture;
const lines=(q:Seen)=>fig(q).items.flatMap(i=>i.k==='line'?[i]:[]);
const seq=(t:string)=>t.split(',').map(x=>x.trim()==='?'?null:Number(x));
const only=(a:(string|number)[])=>{const u=[...new Set(a)];if(u.length!==1)throw Error(`answers: ${u.join(' / ')}`);return u[0];};
const answerOf=(q:Seen,full:number[])=>{const hidden=seq(q.context![1]).flatMap((x,i)=>x===null?[full[i]]:[]);return hidden.reduce((a,b)=>a+b,0);};

const checks:Record<string,Check>={
 'p4-f2-grid-position':q=>{
  const t=q.picture as TablePicture,k=t.head.length-1,first=t.rows.map(r=>r.slice(1).map(Number)),step=Math.abs(first[0][1]-first[0][0]),zig=first[1][0]>first[1][1],N=nums(q.prompt)[0];
  let v=0;
  for(let row=0;row<200;row++){const cells=Array(k).fill(0);for(let i=0;i<k;i++){v+=step;cells[zig&&row%2===1?k-1-i:i]=v;}
   if(row<3&&cells.join()!==first[row].join())throw Error('table does not fit');
   const at=cells.indexOf(N);if(at>=0)return /which row/.test(q.prompt)?row+1:`Column ${'ABCDEFGH'[at]}`;}
  throw Error('number not found');
 },
 'p4-f2-alternating-steps':q=>{
  const t=seq(q.context![1]),n=t.length,found:number[]=[];
  // Rule 1: two steps take turns. Rule 2: every other number goes up by the same step.
  for(const gap of [1,2]){
   const steps:(number|null)[]=[null,null];let ok=true;
   for(let i=0;i+gap<n;i++){const a=t[i],b=t[i+gap];if(a===null||b===null)continue;const c=i%2,d=b-a;if(steps[c]===null)steps[c]=d;else if(steps[c]!==d)ok=false;}
   if(!ok||steps[0]===null||steps[1]===null)continue;
   const full=[...t];
   for(let pass=0;pass<n;pass++)for(let i=0;i+gap<n;i++){const a=full[i],b=full[i+gap],d=steps[i%2]!;if(a!==null&&b===null)full[i+gap]=a+d;if(a===null&&b!==null)full[i]=b-d;}
   found.push(answerOf(q,full as number[]));
  }
  return only(found);
 },
 'p4-f2-horizontal-vertical':q=>{
  const items=fig(q).items;
  if(!q.choices){
   let h=0,v=0;const edges:[Pt,Pt][]=lines(q).map(l=>[l.p[0],l.p[1]]);
   for(const i of items)if(i.k==='poly')i.p.forEach((a,j)=>edges.push([a,i.p[(j+1)%i.p.length]]));
   for(const [a,b] of edges){if(a[1]===b[1])h++;else if(a[0]===b[0])v++;}
   return JSON.stringify([String(h),String(v)]);
  }
  const want=/horizontal/.test(q.prompt)?1:0,hit:string[]=[];
  items.forEach((i,j)=>{if(i.k!=='line')return;const [a,b]=i.p;if(a[want]!==b[want])return;const x=items[j+1],y=items[j+2];if(x.k==='text'&&y.k==='text')hit.push(x.t+y.t);});
  return only(hit);
 },
 'p4-f2-count-squares':q=>{
  const l=lines(q),rows=l.filter(x=>x.p[0][1]===x.p[1][1]).length-1,cols=l.filter(x=>x.p[0][0]===x.p[1][0]).length-1;let count=0;
  for(let x=0;x<cols;x++)for(let y=0;y<rows;y++)for(let s=/not small/.test(q.prompt)?2:1;x+s<=cols&&y+s<=rows;s++)count++;
  return count;
 },
 'p4-f2-growing-multiplier':q=>{
  const t=seq(q.context![1]),found:number[]=[];
  for(let s=2;s<=12;s++){
   const factor=t.map((_,i)=>{let f=1;for(let j=0;j<i;j++)f*=s+j;return f;}),j=t.findIndex(x=>x!==null),t0=t[j]!/factor[j];
   if(Number.isInteger(t0)&&t.every((x,i)=>x===null||x===t0*factor[i]))found.push(t0*factor[t.indexOf(null)]);
  }
  return only(found);
 },
 'p4-f2-cut-square-rectangle':q=>{
  const [L,W]=nums(q.context![0]);
  if(q.choices){
   const items=fig(q).items,good:string[]=[];
   for(const l of lines(q)){const x=l.p[0][0];if(x===W||L-x===W){const name=items.find(i=>i.k==='text'&&i.at[0]===x);if(name?.k==='text')good.push(`Line ${name.t}`);}}
   return only(good);
  }
  let x=1;while(x!==W)x++;
  return JSON.stringify([String(x),String(L-x)]);
 },
 'p4-f2-triangles-from-paper':q=>{
  const n=nums(q.context![0]),[a,b,p]=n,w=/rectangles as/.test(q.context![0])?n[3]:p;let count=0;
  for(let x=0;x+p<=a;x+=p)for(let y=0;y+w<=b;y+=w)count+=2;
  return count;
 },
 'p4-f2-wrong-output-row':q=>{
  const [one,two]=q.context![1].split('Step 2:'),a=nums(one.split('Step 1:')[1])[0],b=nums(two)[0],t=q.picture as TablePicture;
  const bad=t.rows.filter(([,i,o])=>{const x=Number(i),mid=/Step 1: Add/.test(one)?x+a:/Step 1: Multiply/.test(one)?x*a:x-a,out=/^ Multiply/.test(two)?mid*b:mid-b;return out!==Number(o);});
  return only(bad.map(r=>r[0]));
 },
 'p4-f2-square-number-jumps':q=>{
  const t=seq(q.context![1]),found:number[]=[];
  for(let k=1;k<=30;k++){
   const full=[t[0]!];for(let i=1;i<t.length;i++)full.push(full[i-1]+(k+i-1)**2);
   if(t.every((x,i)=>x===null||x===full[i]))found.push(full[t.indexOf(null)]);
  }
  return only(found);
 },
};
export default checks;
