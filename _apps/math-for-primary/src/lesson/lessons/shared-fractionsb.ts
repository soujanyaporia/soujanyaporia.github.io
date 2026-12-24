import {box,frac,line,text} from '../../stage/kit';
import {wordsAt} from '../../stage/measure';
import type {Paint,Picture,Shape} from '../../stage/types';

/** Fraction pictures for P5 and P6: a line of working, wholes cut into parts, squares cut both ways, round cakes. */
const wide=(t:string,z:number)=>{const r=wordsAt({id:'w',k:'text',x:0,y:0,t,size:z});return r?r[2]-r[0]+t.split('1').length*z*.2-z*.2:0;};
/**
 * A line of working, centred on x. y is where the fraction bars sit.
 * Words are split by spaces: "3/4" is a fraction, "1_3/4" a mixed number, "~" keeps words together.
 */
export function maths(id:string,x:number,y:number,s:string,size=10,fills:Record<number,Paint>={}):Picture{
 const parts=s.split(' ').map(t=>{const m=/^(?:([\d?]+)_)?([\d?]+)\/([\d?]+)$/.exec(t);
  if(!m){const u=t.replace(/~/g,' ');return {word:u,w:wide(u,size)};}
  const bar=Math.max(m[2].length,m[3].length)*size*.62+size*.25,lead=m[1]?wide(m[1],size*1.15)+size*.12:0;return {m,bar,lead,w:bar+lead};});
 const gap=size*.45,all=parts.reduce((n,p)=>n+p.w,0)+gap*(parts.length-1);let at=x-all/2;const out:Picture=[];
 parts.forEach((p,i)=>{const fill=fills[i]??'ink';
  if('word' in p)out.push(text(`${id}${i}`,at+p.w/2,y+size*.35,p.word!,size,fill));
  else{if(p.m![1])out.push(text(`${id}${i}w`,at+(p.lead!-size*.12)/2,y+size*.4,p.m![1],size*1.15,fill));out.push(frac(`${id}${i}`,at+p.lead!+p.bar!/2,y,p.m![2],p.m![3],size,fill));}
  at+=p.w+gap;});
 return out;}
/** One whole bar with its left edge at x, cut into n parts; `fill(i)` colours part i. */
export const whole=(id:string,x:number,y:number,w:number,h:number,n:number,fill:(i:number)=>Paint):Picture=>Array.from({length:n},(_,i)=>box(`${id}_${i}`,x+w/n*(i+.5),y,w/n,h,fill(i),undefined,{flat:true,line:true,r:.6}));
/** A thick frame around an area, to show what counts as one whole or what is being shared. */
export const frame=(id:string,x:number,y:number,w:number,h:number,fill:Paint='ink',weight=1.3):Picture=>([[x,y,x+w,y],[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y]] as const).map(([a,b,c,d],i):Shape=>({id:`${id}${i}`,k:'line',x:a,y:b,x2:c,y2:d,w:weight,fill}));
/** A square or oblong cut into columns and rows. x, y is its top left corner. */
export const area=(id:string,x:number,y:number,w:number,h:number,cols:number,rows:number,fill:(c:number,r:number)=>Paint):Picture=>Array.from({length:cols*rows},(_,i)=>{const c=i%cols,r=Math.floor(i/cols);return box(`${id}${c}_${r}`,x+w/cols*(c+.5),y+h/rows*(r+.5),w/cols,h/rows,fill(c,r),undefined,{flat:true,line:true,r:.5});});
/** A round cake cut into n slices; `fill(i)` colours slice i. */
export const cake=(id:string,x:number,y:number,r:number,n:number,fill:(i:number)=>Paint):Picture=>Array.from({length:n},(_,i)=>({id:`${id}_${i}`,k:'pie' as const,x,y,r,from:360/n*i,to:360/n*(i+1),fill:fill(i)}));
/** One slice of a cake cut into n, sitting in place `at` of the circle at x,y. */
export const slice=(id:string,x:number,y:number,r:number,n:number,at:number,fill:Paint):Shape=>({id,k:'pie',x,y,r,from:360/n*at,to:360/n*(at+1),fill});
/** Mixed numbers as bars: full wholes, then loose pieces. Each bar is one whole. */
/** n bars side by side holding `full` pieces of `den`; the first `gone` pieces counted from the end are crossed out. */
export function tray(id:string,y:number,den:number,full:number,o:{gone?:number;fill?:(piece:number)=>Paint;bars?:number;h?:number;split?:number}={}):Picture{
 const n=o.bars??Math.ceil(full/den),h=o.h??20,w=Math.min(36,(152-(n-1)*4)/n),left=80-(n*w+(n-1)*4)/2,out:Picture=[];
 for(let b=0;b<n;b++){const x=left+b*(w+4),cut=o.split===undefined||b>=o.split;
  if(cut)out.push(...whole(`${id}${b}`,x,y,w,h,den,i=>b*den+i<full?(o.fill?.(b*den+i)??'orange'):'white'));
  else out.push(...whole(`${id}${b}`,x,y,w,h,1,()=>b*den<full?(o.fill?.(b*den)??'orange'):'white'));
  for(let i=0;i<den;i++){const k=b*den+i;if(k<full&&k>=full-(o.gone??0)){const px=x+w/den*i;out.push(line(`${id}x${k}`,px+1,y-h/2+2,px+w/den-1,y+h/2-2,'red',{w:1.4}));}}}
 return out;}
