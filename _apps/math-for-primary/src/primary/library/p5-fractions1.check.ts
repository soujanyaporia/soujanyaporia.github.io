import type {Check,Seen} from './check';
import {nums} from './check';

/** Every answer is found again by trying whole numbers or exact fractions until the story fits. */
const ctx=(q:Seen)=>(q.context??[]).join(' ');
const g=(a:number,b:number):number=>b?g(b,a%b):Math.abs(a);
const frac=(n:number,d:number)=>{const k=g(n,d)||1;return d/k===1?String(n/k):`${n/k}/${d/k}`;};
const only=(found:number[])=>{if(found.length!==1)throw Error(`${found.length} answers: ${found.slice(0,4)}`);return found[0];};
const parts=(t:string):number[]=>(t.match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?/g)??[]).map(s=>{const m=/^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s);return m?Number(m[1]??0)+Number(m[2])/Number(m[3]):Number(s);});
const r3=(x:number)=>Math.round(x*1000+1e-9)/1000;

const checks:Record<string,Check>={
 'p5-bill-one-pays-a-fraction':q=>{
  const [n,a,b,d]=nums(ctx(q)),T=only(Array.from({length:2000},(_,i)=>i+1).filter(t=>{const pay=t*a/b,each=(t-pay)/n;return Number.isInteger(pay)&&Number.isInteger(each)&&pay-each===d;}));
  const pay=T*a/b;return /total bill/.test(q.prompt)?T:/each friend/.test(q.prompt)?(T-pay)/n:pay;
 },
 'p5-sold-some-bought-more':q=>{
  const [T,a,b,c,p,qq]=nums(ctx(q)),R=only(Array.from({length:T},(_,i)=>i+1).filter(r=>{if(r%b)return false;const red=r-r*a/b,blue=T-r+c;return blue*qq===red*p&&T-r>0;})),B=T-R;
  if(/\(a\)/.test(q.prompt))return JSON.stringify([String(B+c),String(R-B)]);
  return /did the shop sell/.test(q.prompt)?R*a/b:B;
 },
 'p5-fraction-of-finishers':q=>{
  if(/who finished/.test(q.prompt)){
   const [a,b,c,d,e,f]=nums(ctx(q)),N=b*d*f,men=N*a/b,mf=men*c/d,fin=N-N*e/f;return frac(fin-mf,fin);
  }
  const [N,a,b,c,d,k]=nums(ctx(q)),girls=N*a/b,gl=girls*c/d;return frac(gl-k,girls-k);
 },
 'p5-two-colours-then-give-away':q=>{
  const n=nums(ctx(q)),[a,b,c,d,R]=n,T=only(Array.from({length:2000},(_,i)=>i+1).filter(t=>{const blue=t*a/b,red=t-blue;return Number.isInteger(blue)&&Number.isInteger(red*(d-c)/d)&&red*(d-c)/d===R;})),blue=T*a/b;
  if(/at first/.test(q.prompt))return T;
  const e=n[5],f=n[6],given=blue*e/f;return /give away/.test(q.prompt)?given:blue-given+R;
 },
 'p5-missing-fraction-removed':q=>{
  if(/bus/.test(q.prompt)){const [T,a,b,c,d,L]=nums(ctx(q)),rem=T-T*a/b;return rem-rem*c/d-L;}
  if(/What fraction/.test(q.prompt)){
   const [c,d,e,f]=nums(ctx(q)),out:string[]=[];for(let h=2;h<=60;h++)for(let gg=1;gg<h;gg++)if(g(gg,h)===1&&(h-gg)*(d-c)*f===e*h*d)out.push(`${gg}/${h}`);if(out.length!==1)throw Error('fractions');return out[0];
  }
  const [sold,c,d,e,f]=nums(ctx(q));return only(Array.from({length:3000},(_,i)=>i+1).filter(t=>(t-sold)*(d-c)*f===t*e*d));
 },
 'p5-difference-after-giving-away':q=>{
  const n=nums(ctx(q));
  if(/left/.test(q.prompt)){const [d,p,qq,f,gg]=n;return only(Array.from({length:2000},(_,i)=>i+1).filter(b=>{const bl=b-qq,al=b+d-p;return bl>0&&al>0&&bl*gg===f*(bl+al);})).valueOf()-qq;}
  const [d,c,f,gg]=n;return only(Array.from({length:2000},(_,i)=>i+1).filter(b=>(b-c)*gg===f*(b+d)));
 },
 'p5-add-fractions-and-decimals':q=>{
  const expr=/(?:Express|value of) (.*?)(?: as a decimal|\. Give)/.exec(q.prompt)?.[1]??'';const s=expr.split(' + ');
  const total=parts(expr.replace(/(\d) (\d+\/\d+)/g,'$1 $2')).length?s.map(t=>parts(t)[0]).reduce((x,y)=>x+y,0):0;
  return /2 decimal places/.test(q.prompt)?Math.round(total*100+1e-9)/100:r3(total);
 },
 'p5-halfway-number-line':q=>{
  const m=/stands for (.+?) and \w stands for (.+)\./.exec(q.context![0]);if(!m)throw Error('line');const x=parts(m[1])[0],y=parts(m[2])[0];
  return /\//.test(m[1])?r3((x+y)/2):r3(2*y-x);
 },
 'p5-scaled-multiplication-fact':q=>{
  const [p,qq,P]=nums(ctx(q)),[P2,div]=nums(q.prompt);if(p*qq!==P||P2!==P)throw Error('fact');return r3(P/div);
 },
 'p5-count-unit-fractions':q=>{
  const word=/many (\w+) are/.exec(q.prompt)?.[1]??'',d=({halves:2,thirds:3,quarters:4,fifths:5,sixths:6,eighths:8,tenths:10,twelfths:12} as Record<string,number>)[word];if(!d)throw Error('unit');
  const rest=q.prompt.split(' in ')[1].replace('?',''),m=/^(?:(\d+) )?(\d+)\/(\d+)$/.exec(rest);
  let n=0;const total=m?Number(m[1]??0)+Number(m[2])/Number(m[3]):Number(rest);while(Math.abs(n/d-total)>1e-9&&n<500)n++;if(n>=500)throw Error('count');return n;
 },
};
export default checks;
