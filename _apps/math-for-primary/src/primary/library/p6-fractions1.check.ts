import type {Check,Seen} from './check';
import {nums} from './check';
import type {FigureItem,Pt} from './figure';

/** Exact fractions as [top, bottom]. */
type Q=[number,number];
const g=(a:number,b:number):number=>b?g(b,a%b):Math.abs(a);
const q=(n:number,d=1):Q=>{const k=g(n,d)||1,s=d<0?-1:1;return [s*n/k,s*d/k];};
const add=(a:Q,b:Q)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub=(a:Q,b:Q)=>add(a,[-b[0],b[1]]),mul=(a:Q,b:Q)=>q(a[0]*b[0],a[1]*b[1]),over=(a:Q,b:Q)=>q(a[0]*b[1],a[1]*b[0]);
const val=(a:Q)=>a[0]/a[1];
const show=([n,d]:Q)=>d===1?String(n):`${n}/${d}`;
const asMixed=([n,d]:Q)=>d===1?String(n):n>d?`${Math.floor(n/d)} ${n%d}/${d}`:`${n}/${d}`;
/** Every fraction, mixed number or whole number in a text. */
const parts=(t:string):Q[]=>(t.match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?/g)??[]).map(read);
function read(s:string):Q{const m=/^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s);if(m)return q(Number(m[1]??0)*Number(m[3])+Number(m[2]),Number(m[3]));const d=(s.split('.')[1]??'').length;return q(Math.round(Number(s)*10**d),10**d);}
const fracs=(t:string):Q[]=>(t.match(/\d+\/\d+/g)??[]).map(read);
const ints=(t:string)=>nums(t.replace(/\d+\/\d+/g,' '));
const half=(x:number,dp:number)=>(Math.floor(x*10**dp+.5+1e-9)/10**dp);
const only=<T,>(list:T[]):T=>{if(list.length!==1)throw Error(`${list.length} answers`);return list[0];};
/** The one whole number up to `max` that fits. */
const find=(max:number,fits:(x:number)=>boolean,min=1)=>{const out:number[]=[];for(let x=min;x<=max;x++)if(fits(x))out.push(x);return only(out);};
const whole=(x:number)=>Math.abs(x-Math.round(x))<1e-9;
const figureItems=(s:Seen)=>(s.picture as {items:FigureItem[];label:string}).items;
/** Reads the number line: labelled ticks and the arrow position. */
function readLine(s:Seen){
 const items=figureItems(s),labels:[number,Q][]=[];let at=NaN;
 for(const i of items){if(i.k==='text'&&i.at[1]<0)labels.push([i.at[0],read(i.t)]);if(i.k==='line'&&i.arrow)at=i.p[1][0];}
 const [[x0,v0],[x1,v1]]=labels,one=over(sub(v1,v0),q(x1-x0));return add(v0,mul(one,q(at-x0)));
}

const checks:Record<string,Check>={
 'p6-fraction-to-decimal':s=>{const v=parts(s.prompt.split('.')[0])[0];return /2 decimal/.test(s.prompt)?half(val(v),2):val(v);},
 'p6-place-value-counts':s=>{const t=s.prompt,unit:Record<string,number>={tens:1000,tenths:10,hundredths:1};
  const got=[...t.matchAll(/(\d+) (tens|tenths|hundredths)/g)].map(m=>Number(m[1])*unit[m[2]]);
  if(/made up/.test(t))return got.reduce((a,b)=>a+b)/100;
  if(/difference/.test(t))return Math.abs(got[0]-got[1])/100;
  if(/Round/.test(t))return half((got[0]+got[1])/100,1);
  return (got[0]+Math.round(nums(t)[1]*100))/100;},
 'p6-decimal-digit-place':s=>{const t=s.prompt,names=['ones','tenths','hundredths','thousandths'];
  if(/In which place/.test(t)){const [d,x]=nums(t),str=x.toFixed(3).replace('.','');return names[str.indexOf(String(d))];}
  const p=names.findIndex((n,i)=>i>0&&t.includes(`the ${n} place`));
  const x=/^Add/.test(t)?(Math.round(nums(t)[0]*1000)+Math.round(nums(t)[1]*1000))/1000:nums(t)[0];
  return Math.floor(Math.round(x*1000)/10**(3-p))%10;},
 'p6-compare-decimals':s=>{const list=s.context![0].split(', ').map(Number),t=s.prompt;
  if(/Which of these/.test(t))return String(/greatest/.test(t)?Math.max(...list):Math.min(...list));
  const down=/from the greatest/.test(t);
  return only(s.choices!.filter(c=>{const v=c.split(', ').map(Number);return v.every((x,i)=>!i||(down?v[i-1]>x:v[i-1]<x));}));},
 'p6-decimal-fraction-convert':s=>{const v=parts(s.context![0])[0];if(/plank/.test(s.context![0]))return half(val(v),1);return /improper/.test(s.prompt)?show(v):asMixed(v);},
 'p6-decimal-expression':s=>{const t=s.prompt;
  if(/Round each/.test(t)){const [a,b,c]=nums(t.split('value of')[1]).map(Math.round);return /−/.test(t)?a*b-c:a*b+c;}
  const [a,k,b,d]=nums(t);return half(a*k+b/d,2);},
 'p6-decimal-scale':s=>val(readLine(s)),
 'p6-changed-groups':s=>{const c=s.context!,f=fracs(c.join(' '));
  if(/more .* than/.test(c[0])){const d=ints(c[0])[0],e=ints(c[2])[0],x=find(3000,b=>{const l=(b+d)*(1-val(f[0])),r=b*(1-val(f[1]));return whole(l)&&whole(r)&&Math.abs(l-r-e)<1e-9;});return 2*x+d;}
  const T=ints(c[0])[0];
  if(/more than/.test(c[1])){const d=ints(c[1])[0];return find(T,A=>whole(A*val(f[0]))&&whole((T-A)*val(f[1]))&&Math.abs(A*val(f[0])-(T-A)*val(f[1])-d)<1e-9);}
  const [x,y]=ints(c[2]);return find(T,A=>{const l=A*(1-val(f[0])),r=(T-A)*(1-val(f[1]));return whole(l)&&whole(r)&&Math.abs(l*y-r*x)<1e-9;});},
 'p6-fixed-balance':s=>{const c=s.context!,all=c.join(' '),f=fracs(all);
  if(/muffins/.test(all)){const [share,sold,left]=f,N=ints(c[1])[0];const T=find(2000,t=>{const b=t*val(share),bs=b*val(sold);return whole(b)&&whole(bs)&&N<=t-b&&Math.abs(t-bs-N-t*val(left))<1e-9;});return T-T*val(left);}
  if(/dress/.test(all)){const [a,b,shoe,left]=f,belt=ints(c[1])[0];const T=find(5000,t=>{const r=t*(1-val(a)-val(b));return Math.abs(r*(1-val(shoe))-belt-t*val(left))<1e-9;});return T*val(a);}
  const [first,less]=f,left=ints(c[2])[0],T=find(3000,t=>Math.abs(t-t*val(first)-t*(val(first)-val(less))-left)<1e-9);return T-left;},
 'p6-fraction-number-line':s=>{if(s.picture){const v=readLine(s);return /mixed/.test(s.prompt)?asMixed(v):show(v);}const [a,b]=fracs(s.prompt);return show(add(a,over(sub(b,a),q(2))));},
 'p6-retained-composition':s=>{const c=s.context!,all=c.join(' '),f=fracs(all);
  if(/pens/.test(all)){const T=ints(c[0])[0],R=find(T,r=>{const a=r*(1-val(f[0])),b=(T-r)*(1-val(f[1]));return whole(a)&&Math.abs(a-b)<1e-9;});return T-2*R*(1-val(f[0]));}
  if(/muffins/.test(all)){const sold=ints(c[1])[0],[x,y]=ints(c[2]);const out:number[]=[];for(let A=1;A<=1500;A++){const sa=A*val(f[0]),la=A-sa;if(!whole(sa))continue;const lb=la*y/x,B=lb/(1-val(f[1]));if(whole(lb)&&whole(B)&&Math.abs(sa+B*val(f[1])-sold)<1e-9)out.push(A+Math.round(B));}return only(out);}
  if(/Drum/.test(all)){const T=ints(c[0])[0],[x,y]=ints(c[2]),A=find(T,a=>Math.abs(a*(1-val(f[0]))*y-(T-a)*(1-val(f[1]))*x)<1e-9);return Math.abs(A*val(f[0])-(T-A)*val(f[1]));}
  const [a,b]=f,apples=q(1),pears=over(sub(q(1),a),sub(q(1),b));return show(over(add(mul(apples,a),mul(pears,b)),add(apples,pears)));},
 'p6-decimal-to-fraction':s=>{const v=read(s.prompt.match(/\d+\.\d+/)![0]);return /mixed/.test(s.prompt)?asMixed(v):show(v);},
 'p6-weighted-groups':s=>{const c=s.context!,all=c.join(' '),f=fracs(all);
  if(/florist/.test(all)){const pct=nums(c[0])[0],pink=ints(c[2])[0],[red,white]=f;return find(20000,T=>Math.abs(T*(100-pct)/100*(1-val(red))*(1-val(white))-pink)<1e-9);}
  if(/fish/.test(all)){const [gu,a,b]=f;return show(add(mul(gu,a),mul(sub(q(1),gu),b)));}
  const [ad,a,b]=f,known=ints(c[2])[0];
  const count=(T:number)=>{const x=T*val(ad),y=T-x,gx=x*val(a),gy=y*val(b);return [x,y,gx,gy].every(whole)?{y,gx,gy}:null;};
  if(/members wear/.test(c[2])&&!/adults wear/.test(c[2]))return find(3000,T=>{const k=count(T);return !!k&&Math.round(k.gx+k.gy)===known;});
  const T=find(3000,t=>{const k=count(t);return !!k&&Math.round(k.gx)===known;}),k=count(T)!,diff=2*k.gy-k.y;
  if((diff>0)!==/wear glasses than do not/.test(s.prompt))throw Error('wrong way round');return Math.round(Math.abs(diff));},
 'p6-overlap-shapes':s=>{
  const polys=figureItems(s).flatMap(i=>i.k==='poly'?[i]:[]),box=(p:Pt[])=>({x0:p[0][0],y0:p[0][1],x1:p[2][0],y1:p[2][1]}),A=box(polys[0].p),B=box(polys[1].p);
  const area=(a:typeof A)=>(a.x1-a.x0)*(a.y1-a.y0),o={x0:Math.max(A.x0,B.x0),y0:Math.max(A.y0,B.y0),x1:Math.min(A.x1,B.x1),y1:Math.min(A.y1,B.y1)},over_=area(o),union=area(A)+area(B)-over_;
  if(/squares/.test(s.context![0])){if(/area of the whole/.test(s.prompt))return union;const shaded=polys[0].fill==='shade'?union-over_:over_;return show(q(shaded,union));}
  const [a,b]=fracs(s.context![1]);if(Math.abs(over_/area(A)-val(a))>1e-9||Math.abs(over_/area(B)-val(b))>1e-9)throw Error('not to scale');
  if(/fraction/.test(s.prompt))return show(q(Math.round(over_*4),Math.round(union*4)));
  return ints(s.context![2])[0]/((union-over_)/over_);},
 'p6-closest-fraction':s=>{if(/closest/.test(s.prompt)){const t=fracs(s.prompt)[0],d=s.choices!.map(c=>Math.abs(val(read(c))-val(t))),best=Math.min(...d);return only(s.choices!.filter((_,i)=>d[i]<best+1e-9));}
  const [lo,hi]=fracs(s.prompt);return only(s.choices!.filter(c=>val(read(c))>val(lo)+1e-9&&val(read(c))<val(hi)-1e-9));},
 'p6-split-remainder':s=>{const c=s.context!,all=c.join(' '),f=fracs(all);
  if(/fruit stall/.test(all)){const T=ints(c[0])[0];let n=0;for(let i=0;i<T;i++)if(i>=T*val(f[0])+T*val(f[1]))n++;return n*val(f[2]);}
  if(/clips/.test(all)){const blue=ints(c[2])[0],[white,red]=f,T=find(4000,t=>{const r=t*(1-val(white));return whole(r)&&Math.abs(r*(1-val(red))-2*blue)<1e-9;});return Math.round(T*(1-val(white))*val(red));}
  const [x,y]=ints(c[1]);return show(mul(sub(q(1),f[0]),q(y,x+y)));},
 'p6-average-age-months':s=>{const ages=s.context!.map(l=>{const [y,m]=nums(l);return y*12+(m??0);}),total=ages.reduce((a,b)=>a+b);
  return only(s.choices!.filter(c=>{const [y,m]=nums(c);return (y*12+(m??0))*ages.length===total;}));},
 'p6-shared-capacity':s=>{const [A,C]=nums(s.context![0]),[a,c]=nums(s.context![1]),room=A*C,used=a*C+c*A,each=/more adults/.test(s.prompt)?C:A;let n=0;while(used+(n+1)*each<=room)n++;return n;},
 'p6-three-part-ratio':s=>{const [a,b]=nums(s.context![0]),[c,d]=nums(s.context![1]);
  return only(s.choices!.filter(t=>{const [x,y,z]=nums(t);return x*b===y*a&&y*d===z*c&&g(g(x,y),z)===1;}));},
};
export default checks;
