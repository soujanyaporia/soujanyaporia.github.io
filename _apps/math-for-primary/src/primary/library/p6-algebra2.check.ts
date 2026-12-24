import type {Check,Seen} from './check';
import {nums} from './check';

const text=(q:Seen)=>(q.context??[]).join(' ');
/** Works out a written expression such as $(4d − 60) or 3p − 1. */
function value(e:string,vars:Record<string,number>={}):number{
 let s=e.replace(/\$/g,'').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').trim();
 s=s.replace(/(\d)\s*([a-z(])/g,'$1*$2');
 return Function(...Object.keys(vars),`return ${s}`)(...Object.values(vars)) as number;
}
/** The one choice agreeing with the story at several values of the letter. */
function same(q:Seen,letter:string,story:(x:number)=>number):string{
 const ok=q.choices!.filter(c=>{try{return [41,57,83].every(x=>Math.abs(value(c,{[letter]:x})-story(x))<1e-9);}catch{return false;}});
 if(ok.length!==1)throw Error(`${ok.length} choices fit`);return ok[0];
}
function search(lo:number,hi:number,test:(x:number)=>boolean):number{const out:number[]=[];for(let x=lo;x<=hi;x++)if(test(x))out.push(x);if(out.length!==1)throw Error(`${out.length} answers`);return out[0];}
const letterOf=(t:string)=>(t.match(/\d([a-z])\b/)??[])[1];
const frac=(t:string)=>{const f=t.match(/(\d+)\/(\d+)/);if(!f)throw Error('no fraction');return [Number(f[1]),Number(f[2])];};

const checks:Record<string,Check>={
 'p6-alg2-regroup-total':q=>{
  const t=text(q),n=nums(t);
  if(/rows/.test(t)){const [a,x,b,k]=n;const rows=search(1,500,r=>a*r+x===b*(r+k));return b*(rows+k);}
  const [pupils,away,extra]=n;const each=search(1,2000,s=>pupils*s===(pupils-away)*(s+extra));return pupils*each;
 },
 'p6-alg2-whole-number-line':q=>{
  const items=(q.picture as {items:{k:string;at?:number[];t?:string;p?:number[][];arrow?:boolean}[]}).items;
  const labels=items.filter(i=>i.k==='text'&&/\d/.test(i.t!)).map(i=>({at:i.at![0],v:nums(i.t!)[0]}));
  const arrow=items.find(i=>i.arrow)!.p![0][0];
  if(labels.length!==2)throw Error('two labels needed');
  const [a,b]=labels,step=(b.v-a.v)/(b.at-a.at);
  const hit=(x:number)=>a.v+(x-a.at)*step;
  const marks=Array.from({length:11},(_,i)=>i).filter(i=>Math.abs(i-arrow)<1e-9);
  if(marks.length!==1)throw Error('arrow');
  return hit(marks[0]);
 },
 'p6-alg2-array-position':q=>{
  const t=text(q),n=nums(t.replace(/\d+ (?=chairs?|seats?|desks?) altogether/,''));
  if(/rows are behind/.test(q.prompt)){const [L,R,F,T]=n;const per=L+R+1;let rows=0;while(rows*per<T)rows++;return rows-F-1;}
  const [L,R,F,B]=n,across=L+R+1;let all=0;for(let r=0;r<F+B+1;r++)all+=across;
  return /NOT/.test(q.prompt)?all-across:all;
 },
 'p6-alg2-rectangle-area-letter':q=>{
  const t=text(q),w=letterOf(t)!,n=nums(t);
  if(/made of/.test(t)){const [a,b,e,d,tot]=[n[0],n[1],n[2],n[3],n[4]];return search(1,200,x=>a*x*b+(x+e)*d===tot);}
  if(/\(\w \+ \d+\)/.test(t)){const [e,b,area]=n;return search(1,500,x=>(x+e)*b===area);}
  const [a,b,area]=n;void w;return search(1,500,x=>a*x*b===area);
 },
 'p6-alg2-group-differences':q=>{
  const t=text(q),[dA,dB]=nums(t.replace(/Team [AB]|Class 6[AB]/g,'')),all=[dA,dB];
  // Simulate teams of every even size and read off the asked quantity.
  const out=new Set<number>();
  for(let n=2*Math.max(...all)+2;n<=200;n+=2){
   const bA=(n+dA)/2,gA=(n-dA)/2,gB=(n+dB)/2,bB=(n-dB)/2;
   if(/ltogether, how many more/i.test(q.prompt))out.add((bA+bB)-(gA+gB));
   else if(/in .* than in/.test(q.prompt))out.add(bA-bB);
   else{const g=nums(t)[2];out.add(g+(g+(bA+bB)-(gA+gB)));}
  }
  if(/pupils are there/.test(q.prompt)){const g=nums(t).at(-1)!;return 2*g+(dA-dB);}
  if(out.size!==1)throw Error('not one answer');return [...out][0];
 },
 'p6-alg2-unequal-changes':q=>{
  const t=text(q),n=nums(t);
  if(/three of them/.test(q.prompt)){
   const [d,a,b,c,e,k]=n;
   for(let y=1;y<2000;y++){if(y+d-a+b===k*y)return y+(y+d)+(k*y+c-e);}
   throw Error('none');
  }
  if(/1\/\d+ as many/.test(t)){const [d,A]=n,[,f]=frac(t);return search(1,3000,R=>(R+d-A)*f===R);}
  const [d,a,k]=n;return search(1,3000,y=>y+d-a===k*y);
 },
 'p6-alg2-equalising-transfer':q=>{
  const t=text(q);
  if(!q.choices){
   const [t1,u,k3]=nums(t),k=/twice/.test(t)?2:k3;
   return search(1,2000,J=>{const M=J+2*t1;return M+u===k*(J-u);});
  }
  const L=letterOf(t)!,ex=[...t.matchAll(/has ([^.]*?) (?:stamps|marbles|stickers)\./g)].map(x=>x[1]);
  return same(q,L,x=>(value(ex[0],{[L]:x})-value(ex[1],{[L]:x}))/2);
 },
 'p6-alg2-fraction-of-expression':q=>{
  const t=text(q),L=letterOf(t.replace(/\$/g,''))!,[s,d]=frac(t);
  if(/gave away/.test(t)){const a=Number(t.match(/had (\d+)[a-z]/)![1]),c=Number(t.match(/ate (\d+) /)![1]),g=Number(t.match(/away (\d+)[a-z]/)![1]);return same(q,L,x=>(a*x-c-g*x)*(d-s)/d);}
  if(/on a book/.test(t)){const a=Number(t.match(/had \$(\d+)[a-z]/)![1]),c=Number(t.match(/spent \$(\d+) on/)![1]);return same(q,L,x=>(a*x-c)*(d-s)/d);}
  const a=Number(t.match(/had \$(\d+)[a-z]/)![1]);return same(q,L,x=>a*x*(d-s)/d);
 },
 'p6-alg2-equal-reductions':q=>{
  const [n,r,,k]=nums(text(q).replace(/(\d)(?=\s?(ml|g)\b)/g,'$1')),total=/in all at first/.test(q.prompt);
  const x=search(1,20000,x=>n*x-n*r===k*x);return total?n*x:x;
 },
 'p6-alg2-budget-shortfall':q=>{
  const t=text(q),n=nums(t);
  if(/Durians/.test(t)){const [a,c,T,val]=[n[0],n[1],n[2],n[4]];const price=a*val+c;return search(1,100,kg=>price+kg*val===T);}
  const [u,T,g,s]=n,p=T/u;
  if(!Number.isInteger(p))throw Error('price');
  return /short/.test(t)?g*p-s:g*p+s;
 },
 'p6-alg2-overlapping-sums':q=>{
  const t=text(q),[x,y,k]=nums(t.replace(/\$/g,''));
  if(/three of them/.test(q.prompt)){const A=search(1,y,A=>{return y-A===k*A;});return y+(x-A);}
  return search(1,y,L=>{const J=x-L;return J>0&&y-J===k*L;});
 },
};
export default checks;
