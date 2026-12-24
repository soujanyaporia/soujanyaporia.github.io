import type {Check,Seen} from './check';
import {nums} from './check';

const ctx=(q:Seen)=>(q.context??[]).join(' ');
/** The only value in lo…hi that passes. */
const only=(lo:number,hi:number,ok:(n:number)=>boolean,step=1)=>{const found:number[]=[];for(let i=lo;i<=hi;i+=step)if(ok(i))found.push(i);if(found.length!==1)throw Error(`${found.length} answers: ${found.slice(0,4)}`);return found[0];};
/** An expression read from the words and evaluated with each letter replaced by its number. */
const evaluate=(prompt:string)=>{
 const m=/value of (.+?) when (.+)\.$/.exec(prompt);if(!m)throw Error('shape');
 let e=m[1].replace(/−/g,'-').replace(/÷/g,'/').replace(/×/g,'*');
 for(const [,l,val] of m[2].matchAll(/([a-z]) = ([\d.]+)/g))e=e.replace(new RegExp(`(\\d)${l}`,'g'),`$1*(${val})`).replace(new RegExp(l,'g'),`(${val})`);
 if(!/^[\d+\-*/.() ]+$/.test(e))throw Error('left over letters: '+e);
 return Number(Number(Function(`return ${e}`)()).toFixed(6));
};

const checks:Record<string,Check>={
 'p6-pct3-simple-interest':q=>{
  const c=nums(ctx(q));
  if(/interest does/.test(q.prompt)){const [P,r]=c,N=nums(q.prompt)[0];let I=0;for(let y=0;y<N;y++)I+=P*r/100;return I;}
  if(/in the bank after/.test(q.prompt)){const [P,r]=c,N=nums(q.prompt)[0];let b=P;for(let y=0;y<N;y++)b+=P*r/100;return b;}
  if(/at first/.test(q.prompt)){const [r,N,I]=c;return only(1,200000,P=>Math.abs(P*r*N/100-I)<1e-6);}
  const [P,N,I]=c;return only(1,30,r=>Math.abs(P*r*N/100-I)<1e-6);
 },
 'p6-pct3-percent-and-fixed':q=>{
  const c=nums(ctx(q)),text=ctx(q);
  if(/original price of one/.test(q.prompt)){
   const pctFirst=!/first took/.test(text),[d,f,n,total]=pctFirst?c:[c[1],c[0],c[2],c[3]];
   return only(1,2000,o=>{const each=pctFirst?o*(100-d)/100-f:(o-f)*(100-d)/100;return Math.abs(each*n-total)<1e-6;});
  }
  const [d,s,f]=c,o=only(1,5000,o=>Math.abs(o*(100-d)/100-s)<1e-6),disc=o-s+f;
  if(/percentage/.test(q.prompt)){const p=disc*100/o;if(Math.abs(p-Math.round(p))>1e-9)throw Error('not whole');return p;}
  return disc;
 },
 'p6-pct3-coins-after-spending':q=>{
  const [c0,c1]=q.context!,W:Record<string,number>={five:5,ten:10,twenty:20,fifty:50},wd=(t:string)=>[...t.matchAll(/(five|ten|twenty|fifty)-cent/g)].map(x=>W[x[1]]),[nb,ns]=nums(c0),[B,S]=wd(c0),[X,Y]=wd(c1),Dc=Math.round(nums(c1)[0]*100),remaining=X===B?ns*S:nb*B;
  if(X!==B&&X!==S)throw Error('spent');
  return only(1,5000,T=>T*Y===remaining+Dc);
 },
 'p6-pct3-pair-and-unequal':q=>{
  const [T,n1,n2]=nums(q.context![0]),S=nums(q.context![1])[0],T1=Math.round(T*100),S1=Math.round(S*100);
  const f=only(1,S1-1,f=>n1*(S1-f)+n2*f===T1),p=S1-f;
  if(/How much does one/.test(q.prompt))return f/100;
  const [m1,m2]=nums(q.prompt);return (m1*p+m2*f)/100;
 },
 'p6-pct3-money-notes-placeholder':()=>0,
 'p6-pct3-value-shares-counts':q=>{
  const [c0,c1]=q.context!;
  if(/notes only/.test(c0)){
   const [V,d1,d2,a,b]=nums(c0+' '+c1);
   const n1=only(0,V/d1,n=>{const r=V-n*d1;return r>=0&&r%d2===0&&n*d1*b===a*V;});return n1+(V-n1*d1)/d2;
  }
  const [capA,pa,pb]=nums(c0),[,k,,R]=nums(c1);
  const sold=only(1,capA,sa=>{const r=R-pa*sa;return r>0&&r%pb===0&&pa*sa===k*pb*(r/pb);});return capA-sold;
 },
 'p6-pct3-three-coins-fraction':q=>{
  const [N,a,b,d1,d2,d3,Vd]=nums(ctx(q)),V=Math.round(Vd*100),n1=N*a/b;
  if(!Number.isInteger(n1))throw Error('fraction');
  return only(0,N-n1,c3=>{const c2=N-n1-c3;return n1*d1+c2*d2+c3*d3===V;});
 },
 'p6-pct3-substitute':q=>evaluate(q.prompt),
};
delete checks['p6-pct3-money-notes-placeholder'];
export default checks;
