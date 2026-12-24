import type {Check,Seen} from './check';

/** Each check reads what the pupil sees and counts or tries values until the facts fit. */
const text=(q:Seen)=>[...(q.context??[]),q.prompt].join(' ');
const find=(q:Seen,re:RegExp)=>{const hit=text(q).match(re);if(!hit)throw Error('cannot read '+re);return hit.slice(1).map(x=>Number(x.replace(/,/g,'')));};
const only=(from:number,to:number,ok:(x:number)=>boolean,step=1)=>{const all:number[]=[];for(let i=0;from+i*step<=to+1e-9;i++){const x=Math.round((from+i*step)*1000)/1000;if(ok(x))all.push(x);}if(all.length!==1)throw Error(`${all.length} answers`);return all[0];};
const same=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const rows=(q:Seen)=>(q.picture as {rows:string[][]}).rows;
type Poly={p:[number,number][];fill?:string};
const area=(p:[number,number][])=>Math.abs(p.reduce((s,[x,y],i)=>{const [a,b]=p[(i+1)%p.length];return s+x*b-a*y;},0))/2;
const checks:Record<string,Check>={
 'p6-pct-offers-budget':q=>{const t=text(q);
  if(/saving for/.test(t)){const [a,x]=find(q,/With (\d+)% more[^$]*\$(\d+) short/),[b,y]=find(q,/With (\d+)% more[^$]*\$(\d+) left over/);const S=only(1,5000,s=>same(s*(100+a)/100+x,s*(100+b)/100-y));return S*(100+a)/100+x;}
  if(/P and Q/.test(t)){const [p,off]=find(q,/(\d+)% discount and \w[^$]*\$(\d+) discount/),[s]=find(q,/\$(\d+) short/),[l]=find(q,/\$(\d+) left/);const U=only(1,3000,u=>same(u-off-s,u*(100-p)/100+l));return JSON.stringify([String(U),String(U-off-s)]);}
  const [U]=find(q,/usual price of \$([\d,]+)/),[p]=find(q,/(\d+)% discount/),[off]=find(q,/takes \$(\d+)/);return Math.abs((U-off)-U*(100-p)/100);},
 'p6-pct-opposite-changes':q=>{if(/balloons/.test(text(q))){const [T]=find(q,/were (\d+) \w+ and/),[k]=find(q,/Then (\d+)/),[p]=find(q,/by (\d+)%/),[F]=find(q,/end, there were (\d+)/);return only(0,T,P=>same(T-k+(T-P)*p/100,F));}
  const [p,left]=find(q,/by (\d+)% to (\d+)/),[N]=find(q,/Then (\d+) senior/),[end]=find(q,/were (\d+) junior/),J=only(1,1000,j=>same(j*(100-p)/100,left)),first=J+end-left-N;
  if(!q.choices)return first;const d=end-first;return `It went ${d>0?'up':'down'} by ${Math.abs(d)}`;},
 'p6-money-ratio-sets':q=>{const t=text(q),[a,b]=find(q,/(\d+) : (\d+)/);
  if(/notes/.test(t)){const [p,qq]=find(q,/only \$(\d+) notes and \$(\d+) notes/),[total]=find(q,/value of \$([\d,]+)/);const k=only(1,200,x=>x*(a*p+b*qq)===total);return a*k*p;}
  const [p]=find(q,/costs \$(\d+) and/),[s]=find(q,/costs \$\d+ and [^$]*\$(\d+)/),[total]=find(q,/bill was \$([\d,]+)/),k=only(1,200,x=>x*(a*p+b*s)===total);
  if(/more was spent/.test(t))return Math.abs(a*k*p-b*k*s);return /altogether/.test(q.prompt)?(a+b)*k:a*k;},
 'p6-money-buy-get-free':q=>{const [price,b,f]=find(q,/costs \$(\d+\.\d\d)\. For every (\d+) bought, (\d+) more/),got=(n:number)=>{let have=0;for(let i=1;i<=n;i++){have++;if(i%b===0)have+=f;}return have;};
  if(/least amount/.test(q.prompt)){const [n]=find(q,/to get (\d+)/);let paid=0;while(got(paid)<n)paid++;return Math.round(paid*price*100)/100;}
  const [M]=find(q,/has \$(\d+)\./);let paid=0;while(Math.round((paid+1)*price*100)<=M*100)paid++;return got(paid);},
 'p6-money-sales-table':q=>{const r=rows(q);
  if(/tub/.test(text(q))){const [p,l]=find(q,/costs \$(\d+) and a large tub costs \$(\d+)/);return Math.max(...r.map(x=>Number(x[1])*p+Number(x[2])*l));}
  const money=r.map(x=>Math.round(Number(x[1].slice(1))*100)*Number(x[2])/100),sold=r.map(x=>Number(x[2]));
  if(q.choices){const top=Math.max(...money);if(money.filter(x=>x===top).length!==1)throw Error('tie');return r[money.indexOf(top)][0];}
  return Math.abs(money[sold.indexOf(Math.max(...sold))]-money[sold.indexOf(Math.min(...sold))]);},
 'p6-pct-shaded-figure':q=>{const polys=(q.picture as unknown as {items:Poly[]}).items,cells=polys.filter(i=>area(i.p)===1).length,shaded=polys.filter(i=>i.fill==='shade').reduce((s,i)=>s+area(i.p),0),pct=shaded*100/cells;
  if(/How many more/.test(q.prompt)){const [t]=find(q,/so that (\d+)%/);return only(0,cells,x=>same((shaded+x)*100/cells,t));}
  return /not shaded/.test(q.prompt)?100-pct:pct;},
 'p6-pct-relative-shares':q=>{if(/hall/.test(text(q))){const [d]=find(q,/were (\d+) more/),[p]=find(q,/was (\d+)% less/),big=only(1,5000,x=>same(x*p/100,d));return 2*big-d;}
  const [total]=find(q,/have ([\d,]+) \w+ altogether/),[p]=find(q,/(\d+)% more/),[c]=find(q,/(\d+)% fewer/),B=only(1,3000,x=>same(x*(3+p/100-c/100),total)),a=B*(100+p)/100;
  return /How many more/.test(q.prompt)?a-B*(100-c)/100:a;},
 'p6-pct-composition-change':q=>{const t=text(q);
  if(/marbles/.test(t)){const [p,out]=[find(q,/(\d+)% of the marbles/)[0],find(q,/(\d+)% of the blue/)[0]],red=p*100,blue=(100-p)*100*(100-out)/100;return red*100/(red+blue);}
  if(/fair/.test(t)){const [a]=find(q,/first, (\d+)%/),[b]=find(q,/Now (\d+)%/),group=a*b,before=only(1,20000,x=>same(x*a/100,group)),after=only(1,20000,x=>same(x*b/100,group));return (after-before)*100/before;}
  const [p]=find(q,/(\d+)% of the beads in/),[n]=find(q,/Now (\d+)%/),red=only(p,2000,x=>same(x*100/(x+100-p),n),.5);return (red-p)*100/p;},
 'p6-pct-counts-changed':q=>{if(/notes/.test(text(q))){const [N]=find(q,/had (\d+) notes/),[p]=find(q,/spent (\d+)%/),[k]=find(q,/given (\d+) more/),t=/twice/.test(text(q))?2:find(q,/was (\d+) times/)[0];
   let out=-1,n=0;for(let five=0;five<=N;five++){const left=five*(100-p)/100;if(Number.isInteger(left)&&N-five+k===t*left){out=left*5+t*left*2;n++;}}if(n!==1)throw Error(n+' answers');return out;}
  const [T]=find(q,/had ([\d,]+) chicken/),[a]=find(q,/chicken pies went up by (\d+)%/),[b]=find(q,/apple pies went up by (\d+)%/),[x,y]=find(q,/(\d+) : (\d+)/);return only(0,T,C=>same(C*(100+a)*y,(T-C)*(100+b)*x));},
 'p6-pct-groups-weighted':q=>{const t=text(q);
  if(q.picture)return rows(q).reduce((s,x)=>{let n=0;for(let i=0;i<Number(x[1]);i++)if((i%20)*5>=Number(x[2]))n++;return s+n;},0);
  if(/glasses/.test(t)){const [total]=find(q,/has ([\d,]+) pupils/),[g]=find(q,/(\d+)% of them are girls/),[a,b]=find(q,/(\d+)% of the girls and (\d+)%/),G=total*g/100;return (G*a+(total-G)*b)/100;}
  const [s]=find(q,/sold (\d+)% of all/),[blue]=find(q,/sold (\d+) blue/),[rr]=find(q,/(\d+)% of the pens sold/),[tt]=find(q,/sold, (\d+)% were/),sold=only(1,5000,x=>same(x*(100-rr)/100,blue)),all=only(1,20000,x=>same(x*s/100,sold));return sold-blue+(all-sold)*(100-tt)/100;},
 'p6-pct-same-price-discounts':q=>{const [a]=find(q,/a (\d+)% discount on the first/),[b]=find(q,/a (\d+)% discount on the second/),[paid]=find(q,/paid \$([\d.,]+) for both/),U=only(1,1000,u=>same(u*(100-a)/100+u*(100-b)/100,paid));
  if(/save/.test(q.prompt))return 2*U-paid;if(/not a member/.test(q.prompt)){const [c]=find(q,/gets a (\d+)%/);return U-U*c/100;}return U;},
 'p6-pct-of-a-percentage':q=>{const t=text(q);
  if(/GST/.test(t)){const [U]=find(q,/before GST, is \$([\d,]+)/),[off]=find(q,/at a (\d+)% discount/),[g]=find(q,/GST of (\d+)%/);return (U-U*off/100)*g/100;}
  if(/women/.test(t)){const [p]=find(q,/(\d+)% of the members/),[m]=find(q,/(\d+)% of the adults/);let women=0;for(let i=0;i<p*100;i++)if(i%100>=m)women++;return women/100;}
  const [a,b]=find(q,/What is (\d+)% of (\d+)%/);return a*b/100;},
 'p6-pct-combined-discounts':q=>{const t=text(q);
  const [D]=find(q,/total discount[^$]*\$([\d.]+)/i),[a]=find(q,/(\d+)% discount/);
  if(/more for the/.test(t)){const [paid]=find(q,/paid \$([\d.]+) for a/),[more]=find(q,/paid \$([\d.]+) more/),x=t.match(/The ([a-z ]+?) had a/)![1],P=(paid+(t.includes(`more for the ${x} than`)?more:-more))/2,U=only(1,1000,u=>same(u*(100-a)/100,P));return D-(U-P);}
  const [P]=find(q,/paid \$([\d.]+) for a/),U=only(1,1000,u=>same(u*(100-a)/100,P)),D2=D-(U-P);
  if(/usual price of the/.test(q.prompt)){const [b]=find(q,/at a (\d+)% discount/);return only(1,1000,w=>same(w*b/100,D2));}
  const [Q]=find(q,/also paid \$([\d.]+)/);return only(1,100,b=>same((Q+D2)*b/100,D2));},
 'p6-money-bundle-discount':q=>{const t=text(q);
  if(/half price/.test(t)){const [p]=find(q,/costs \$(\d+)\./),[have]=find(q,/has \$(\d+)/);let n=0,spent=0;for(;;){const next=n%2?p/2:p;if(spent+next>have)return n;spent+=next;n++;}}
  const [p]=find(q,/costs \$(\d+)\./),[size,off]=find(q,/every (\d+) \w+ bought, there is a \$(\d+)/),[M]=/change/.test(t)?[(([note,ch])=>note-ch)(find(q,/paid with \$(\d+) and received \$(\d+)/))]:find(q,/has \$(\d+)/);
  const cost=(n:number)=>{let c=0;for(let i=1;i<=n;i++){c+=p;if(i%size===0)c-=off;}return c;};
  if(/change/.test(t))return only(1,300,n=>cost(n)===M);let n=0;while(cost(n+1)<=M)n++;return n;},
};
export default checks;
