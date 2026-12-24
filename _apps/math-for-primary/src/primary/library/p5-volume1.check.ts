import type {Check} from './check';
import {nums} from './check';
const all=(q:{context?:string[]})=>nums((q.context??[]).join(' '));
const R=(x:number)=>Number(x.toFixed(6));
const checks:Record<string,Check>={
 'p5-tank-fraction-gap':q=>{const [l,w,h]=nums(q.context![0]),[x,n,d]=nums(q.context![1]);const target=Math.round(l*w*h*n/d),first=Math.round(x*1000);return /poured out/.test(q.prompt)?first-target:target-first;},
 'p5-cubes-ratio-row':q=>{const p=q.picture as {items:{k:string;p?:number[][]}[]};let v=0;for(const it of p.items)if(it.k==='poly'&&it.p){const xs=it.p.map(a=>a[0]),e=Math.max(...xs)-Math.min(...xs);v+=e*e*e;}const [,,r,s]=all(q),L=nums(q.context![1]);const total=L[2];const edges=p.items.filter(i=>i.k==='poly').length;if(!(r>=s)||!total||!edges)throw Error('read');return v;},
 'p5-multiple-total-in-bigger-unit':q=>{const c=all(q);if(/small/.test(q.context![0])){const [k,nb,ns,T]=c;for(let s=1;s<=5000;s++)if(Math.abs((nb*k+ns)*s-T*1000)<1e-6)return s;throw Error('none');}const [x,k]=c;return /cm long/.test(q.context![0])?R(x*(1+k)/100):R(x*(1+k)/1000);},
 'p5-water-left-then-bottles':q=>{if(/bucket/.test(q.context![1])){const [l,w,,dp]=nums(q.context![0]),[n,c]=nums(q.context![1]);const left=l*w*dp-n*c;return JSON.stringify([String(Math.floor(left/1000)),String(left%1000)]);}const [l,w,h]=nums(q.context![0]),[R0,c]=nums(q.context![1]);const left=l*w*h-R0;let b=0,cap=0;while(cap<left){cap+=c;b++;}return JSON.stringify([String(R(left/1000)),String(b)]);},
 'p5-capacity-from-multiple':q=>{const cx=q.context!;if(cx.length===2){const [k]=nums(cx[0]),[l,w,h]=nums(cx[1]);return R(l*w*h/k/1000);}const [k]=nums(cx[1]),[l,w,h]=nums(cx[2]);return /height/.test(q.prompt)?h/k:l*w*h/k;},
 'p5-equal-shares-and-leftover':q=>{const c=q.context!;if(/at first/.test(q.prompt)){const [n,e,r]=all(q);return R(n*e+r);}if(/millilitres/.test(q.prompt)){const [l,w,,dp]=nums(c[0]),[n,R0]=nums(c[1]);return (l*w*dp-R0*1000)/n;}const [X,Y,n]=all(q);return R((X-Y)/n);},
 'p5-tins-heavier-than-category':q=>{const [ns,nb,T]=nums(q.context![0]),[d]=nums(q.context![1]);let sol:[number,number]|null=null;for(let b=1;b<=20000;b++){const B=nb*b,s=B+d;if(ns*s+B===Math.round(T*1000)){if(sol)throw Error('two');sol=[s,b];}}if(!sol)throw Error('none');return JSON.stringify([String(R(sol[0]/1000)),String(R(sol[1]/1000))]);},
 'p5-reverse-pour-into-tank':q=>{const cx=q.context!,[n,d]=nums(cx[1]),[l,w,h]=nums(cx[2]),VC=l*w*h,water=VC*d/n;if(/left/.test(q.prompt))return R((water-VC)/1000);const f=nums(cx[0]);if(f.length===2)return R(water*f[1]/f[0]/1000);return R(water/1000);},
 'p5-overflow-blocks':q=>{const [l,w,h,W]=nums(q.context![0]),cap=l*w*h,gap=cap-Math.round(W*1000),c=nums(q.context![1]);if(/overflowed/.test(q.prompt)&&c.length===2){const [k,vb]=c;return k*vb-gap;}const [k,O]=c;return (gap+O)/k;},
 'p5-cube-tank-into-containers':q=>{const cx=q.context!;if(/bottle|jug/.test(cx[1])){const [s]=nums(cx[0]),[c]=nums(cx[1]);const V=s**3;let n=0,left=V;while(left>=c){left-=c;n++;}return JSON.stringify([String(n),String(left)]);}const [s]=nums(cx[0]),[a,b,c]=nums(cx[1]),V=s**3;let n=0,left=V;while(left>=a*b*c){left-=a*b*c;n++;}if(left)throw Error('rem');return JSON.stringify([String(V),String(n)]);},
 'p5-equal-ribbon-remainders':q=>{const [n1,r1,n2,r2]=nums(q.context![1]),a=Math.round(r1*100),b=Math.round(r2*100);let u=0;for(let x=1;x<=2000;x++)if(n1*x+a===n2*x+b){if(u)throw Error('two');u=x;}if(!u)throw Error('none');const Lc=n1*u+a;return /greatest/.test(q.prompt)?Math.floor(Lc/u):/one bow/.test(q.prompt)?u:R(Lc/100);},
};
export default checks;
