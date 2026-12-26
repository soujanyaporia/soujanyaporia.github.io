/**
 * Reads the equation of one worked step, for example “$96 ÷ 4 = $24”, and says which moving picture shows it.
 * A picture is chosen only when the arithmetic is really true, so a demonstration can never draw something false.
 * Anything it cannot read becomes `words`: the equation is still written out, without a picture of its own.
 */
export interface Qty {v:number;text:string;unit:string;frac?:[number,number];whole?:number}
export type Model=
 /** Pieces that join (+) or are taken off (−). `per` is the size of one tick for fractions. */
 |{k:'terms';look:'bar'|'dots'|'angle';terms:{v:number;text:string;take:boolean}[];total:Qty;per?:number}
 /** n equal groups of `each`. */
 |{k:'groups';n:number;each:Qty;total:Qty;dots:boolean}
 /** `total` cut into n equal parts, `take` of them kept. */
 |{k:'share';n:number;take:number;total:Qty;part:Qty;dots:boolean}
 /** How many times `size` fits into `total`, with a possible remainder. */
 |{k:'measure';count:number;rest:number;size:Qty;total:Qty;dots:boolean}
 |{k:'percent';marks:{pct:number;text:string}[];find:number}
 /** A rectangle: `grid` draws the unit squares, `half` keeps a triangle, `split` shows tens and ones. */
 |{k:'area';a:Qty;b:Qty;total:Qty;look:'grid'|'plain'|'half'|'split'}
 |{k:'solid';a:Qty;b:Qty;c:Qty;total:Qty}
 |{k:'same';a:Qty;b:Qty}
 |{k:'ratio';rows:number[][]}
 /** Numbers placed in order on a line. */
 |{k:'order';items:Qty[];signs:string[]}
 |{k:'cards';items:string[];arrow:boolean}
 /** Rounding: `v` lies between two marks and goes to the nearer one. */
 |{k:'round';v:Qty;lo:number;hi:number;to:number}
 /** A journey along the clock, in minutes after midnight. */
 |{k:'time';from:number;to:number;labels:[string,string];gap:string}
 |{k:'words'};

const NUM=String.raw`\d[\d,]*(?:\.\d+)?`;
const clean=(s:string)=>s.replace(/−|–/g,'-').replace(/[∗*·]/g,'×').replace(/\u00a0|\u2009|\u202f/g,' ').trim();
/** Two-part measures, as [big unit, small unit, how many small in one big]. */
const PAIRS:[RegExp,number][]=[[/^h(?:ours?)?$/i,60],[/^kg$/i,1000],[/^km$/i,1000],[/^(?:ℓ|l|litres?)$/i,1000],[/^m$/i,100],[/^min(?:utes?)?$/i,60]];
const SMALL:Record<string,string>={min:'60',s:'60',g:'1000',m:'1000',ml:'1000','mℓ':'1000',cm:'100'};
const num=(s:string)=>Number(s.replace(/,/g,''));
type Tok={t:'q';q:Qty}|{t:'op';op:string}|{t:'('}|{t:')'}|{t:'w';w:string};

/** Splits one side of an equation into quantities and signs. */
export function tokens(side:string):Tok[]{
 let s=clean(side);const out:Tok[]=[];
 const last=()=>out.at(-1);
 while((s=s.trimStart())){
  let m:RegExpExecArray|null;
  if((m=/^(\d+) ?h(?:ours?)? (\d+) ?min(?:utes?)?|^(\d+) ?(kg|km|m|ℓ|l) (\d+) ?(g|m|cm|mℓ|ml)(?![a-z²³])/i.exec(s))){
   const big=num(m[1]??m[3]),small=num(m[2]??m[5]),unit=m[1]?'h':m[4],per=PAIRS.find(([r])=>r.test(unit))![1],sub=m[1]?'min':m[6];
   if(m[1]||SMALL[sub.toLowerCase()]===String(per)){out.push({t:'q',q:{v:big*per+small,text:m[0],unit:sub}});s=s.slice(m[0].length);continue;}
  }
  if((m=new RegExp(`^(-?\\$?)(${NUM})(?: (\\d+)/(\\d+)|/(\\d+))?`).exec(s))&&!(m[1].startsWith('-')&&last()&&last()!.t!=='op'&&last()!.t!=='(')){
   const [all,sign,a,mn,md,d]=m,money=sign.includes('$');let v=num(a),frac:[number,number]|undefined,whole:number|undefined;
   if(md){whole=v;frac=[num(mn),num(md)];v+=frac[0]/frac[1];}else if(d){frac=[v,num(d)];v=frac[0]/frac[1];}
   if(sign.startsWith('-'))v=-v;
   s=s.slice(all.length);let text=all,unit=money?'$':'';
   const suffix=/^ ?(%|°C?|¢|π)/.exec(s);if(suffix){s=s.slice(suffix[0].length);text+=suffix[1];unit=suffix[1];if(unit==='%')v/=100;if(unit==='π')v*=Math.PI;}
   else if(/^[a-z²³ℓ]/i.test(s)){const u=/^[a-zℓ]+[²³]?/i.exec(s)?.[0]??'';s=s.slice(u.length);text+=u;unit=u;}
   out.push({t:'q',q:{v,text,unit,...(frac?{frac}:{}),...(whole!==undefined?{whole}:{})}});continue;
  }
  if((m=/^(?:of\b|[+×÷()\-:<>≈→])/.exec(s))){const c=m[0];s=s.slice(c.length);out.push(c==='('?{t:'('}:c===')'?{t:')'}:{t:'op',op:c==='of'?'×':c});continue;}
  if((m=/^π/.exec(s))){s=s.slice(1);out.push({t:'q',q:{v:Math.PI,text:'π',unit:'π'}});continue;}
  m=/^[^\s\d+×÷()\-:<>≈→$]+|^./.exec(s)!;const w=m[0];s=s.slice(w.length);const l=last();
  if(l?.t==='q'&&l.q.text!=='π'){l.q.text+=' '+w;l.q.unit=(l.q.unit?l.q.unit+' ':'')+w;}else out.push({t:'w',w});
 }
 return out;
}
type Term={v:number;text:string;q?:Qty;parts:{op:string;x:Term}[]};
/** Ordinary order of operations. Returns null when a side is not pure arithmetic. */
function read(ts:Tok[]):{sum:{sign:1|-1;x:Term}[];v:number}|null{
 let i=0;
 const show=(from:number)=>ts.slice(from,i).map(t=>t.t==='q'?t.q.text:t.t==='op'?` ${t.op==='-'?'−':t.op} `:t.t==='w'?t.w:t.t).join('');
 const atom=():Term|null=>{const t=ts[i];if(!t)return null;if(t.t==='q'){i++;return {v:t.q.v,text:t.q.text,q:t.q,parts:[]};}
  if(t.t==='('){const from=i;i++;const inside=sum();if(!inside||ts[i]?.t!==')')return null;i++;return {v:inside.v,text:show(from),parts:[]};}return null;};
 const product=():Term|null=>{const from=i,first=atom();if(!first)return null;let v=first.v;const parts=[{op:'',x:first}];
  for(;;){const t=ts[i];if(t?.t!=='op'||(t.op!=='×'&&t.op!=='÷'))break;i++;const x=atom();if(!x)return null;v=t.op==='×'?v*x.v:v/x.v;parts.push({op:t.op,x});}
  return parts.length===1?first:{v,text:show(from),parts};};
 function sum():{sum:{sign:1|-1;x:Term}[];v:number}|null{const x=product();if(!x)return null;const out:{sign:1|-1;x:Term}[]=[{sign:1,x}];let v=x.v;
  for(;;){const t=ts[i];if(t?.t!=='op'||(t.op!=='+'&&t.op!=='-'))break;i++;const y=product();if(!y)return null;const sign=t.op==='+'?1:-1;v+=sign*y.v;out.push({sign,x:y});}
  return {sum:out,v};}
 const r=sum();return r&&i===ts.length?r:null;
}
const near=(a:number,b:number)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(a),Math.abs(b));
const int=(n:number)=>Number.isInteger(n);
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const qty=(x:Term):Qty=>x.q??{v:x.v,text:x.text,unit:''};
const single=(ts:Tok[]):Qty|null=>ts.length===1&&ts[0].t==='q'?ts[0].q:null;
const sameUnit=(a:Qty,b:Qty)=>!!a.unit&&a.unit.split(' ')[0]===b.unit.split(' ')[0];
const DOTS=30;

function fromSum(sum:{sign:1|-1;x:Term}[],total:Qty):Model|null{
 if(sum.some(s=>s.x.v<0||!Number.isFinite(s.x.v))||total.v<0||sum.length>10)return null;
 const live=sum.filter(s=>s.x.v>0);if(live.length<1||sum[0].x.v<=0&&sum.some(s=>s.sign<0))return null;
 const terms=live.map(s=>({v:s.x.v,text:s.x.text,take:s.sign<0})),plus=terms.filter(t=>!t.take).reduce((a,t)=>a+t.v,0);
 if(terms.length<2)return null;
 if(live.every(s=>s.x.q?.unit==='°')&&total.unit==='°'&&plus<=360)return {k:'terms',look:'angle',terms,total};
 const fr=[...live.map(s=>s.x),{q:total}].map(x=>x.q?.frac?.[1]??1).reduce((a,b)=>a*b/gcd(a,b),1);
 if(fr>1&&live.every(s=>near(s.x.v*fr,Math.round(s.x.v*fr)))&&plus*fr<=60)return {k:'terms',look:'bar',terms,total,per:1/fr};
 const dots=terms.every(t=>int(t.v))&&plus<=20&&!/[$%°²³]/.test(total.unit+live.map(s=>s.x.text).join(''));
 return {k:'terms',look:dots?'dots':'bar',terms,total};
}
function fromProduct(parts:{op:string;x:Term}[],total:Qty):Model|null{
 const ops=parts.map(p=>p.op).join(''),q=parts.map(p=>qty(p.x));
 if(q.some(x=>!(x.v>0)||x.text.includes('π'))||total.text.includes('π')||!(total.v>0))return null;
 const pctOf=(whole:Qty,p:number,part:Qty):Model|null=>p>0&&p<=400?{k:'percent',marks:p===100?[{pct:100,text:whole.text}]:[{pct:100,text:whole.text},{pct:p,text:part.text}],find:p}:null;
 if(ops==='×'){
  const [a,b]=q;
  const p=q.findIndex(x=>x.unit==='%');if(p>=0&&q[1-p].unit!=='%'&&total.unit!=='%')return pctOf(q[1-p],q[p].v*100,total);
  const h=q.findIndex(x=>x.frac?.[1]===100);if(h>=0&&!q[1-h].frac&&total.unit!=='%')return pctOf(q[1-h],Math.round(q[h].v*1e6)/1e4,total);
  const f=q.findIndex(x=>x.frac&&x.whole===undefined&&x.frac[0]<x.frac[1]);
  if(f>=0&&!q[1-f].unit.includes('%')){const [n,d]=q[f].frac!;if(d<=24&&(!q[1-f].frac||q[1-f].v<=1))return {k:'share',n:d,take:n,total:q[1-f],part:total,dots:false};}
  if(/[²]/.test(total.unit)&&!q.some(x=>/²/.test(x.unit)))return {k:'area',a,b,total,look:int(a.v)&&int(b.v)&&a.v<=20&&b.v<=20?'grid':'plain'};
  const small=(x:Qty)=>int(x.v)&&x.v<=12&&!x.unit.startsWith('$')&&!x.frac,g=small(a)?0:small(b)?1:-1;
  if(g>=0&&q[g].v>1)return {k:'groups',n:q[g].v,each:q[1-g],total,dots:int(q[1-g].v)&&q[1-g].v<=10&&total.v<=DOTS&&!/[$²³°%]/.test(total.unit+q[1-g].unit)};
  if(int(a.v)&&int(b.v)&&a.v>12&&b.v>12&&a.v<1000&&b.v<100)return {k:'area',a,b,total,look:'split'};
  const n=int(a.v)&&!a.unit.startsWith('$')?0:int(b.v)&&!b.unit.startsWith('$')?1:-1;
  if(n>=0&&q[n].v>1&&q[n].v<=1e6)return {k:'groups',n:q[n].v,each:q[1-n],total,dots:false};
  return null;
 }
 if(ops==='÷'){
  const [a,b]=q;
  if(total.frac&&total.whole===undefined&&int(a.v)&&int(b.v)&&a.v<b.v&&b.v<=24)return {k:'share',n:b.v,take:a.v,total:{v:1,text:'1 whole',unit:''},part:total,dots:false};
  if((sameUnit(a,b)||/^(?:groups?|times|trips?|rounds?)\b/.test(total.unit))&&int(total.v)&&total.v>=1)return {k:'measure',count:total.v,rest:0,size:b,total:a,dots:int(a.v)&&int(b.v)&&a.v<=DOTS&&!/[$²³°%]/.test(a.unit)};
  if(int(b.v)&&b.v>1&&b.v<=12&&!b.unit.startsWith('$'))return {k:'share',n:b.v,take:1,total:a,part:total,dots:int(a.v)&&a.v<=DOTS&&int(total.v)&&!/[$²³°%]/.test(a.unit+total.unit)};
  if(int(total.v)&&total.v>=1&&total.v<=1000)return {k:'measure',count:total.v,rest:0,size:b,total:a,dots:false};
  if(int(b.v)&&b.v>12)return {k:'share',n:b.v,take:1,total:a,part:total,dots:false};
  return null;
 }
 if(ops==='÷×'||ops==='×÷'){
  const a=q[0],n=ops==='÷×'?q[1]:q[2],m=ops==='÷×'?q[2]:q[1];
  if(total.unit==='%'||(m.v===100&&/%/.test(m.text))){const p=Math.round(a.v/n.v*1e6)/1e4;return p<=400?{k:'percent',marks:[{pct:100,text:n.text},{pct:p,text:a.text}],find:p}:null;}
  if(n.v===100)return pctOf(a,m.v,total);
  if(m.v===100&&n.v<=400&&n.v>10)return {k:'percent',marks:[{pct:n.v,text:a.text},{pct:100,text:total.text}],find:100};
  if(int(n.v)&&int(m.v)&&n.v>1&&n.v<=24&&m.v<=24)return {k:'share',n:n.v,take:m.v,total:a,part:total,dots:false};
  if(ops==='÷×'&&int(m.v)&&m.v>1)return {k:'groups',n:m.v,each:{v:a.v/n.v,text:`${a.text} ÷ ${n.text}`,unit:''},total,dots:false};
  return null;
 }
 if(ops==='××'){
  const [a,b,c]=q;
  if(a.frac&&a.frac[0]===1&&a.frac[1]===2&&a.whole===undefined&&/²/.test(total.unit))return {k:'area',a:b,b:c,total,look:'half'};
  if(/³|ℓ|ml/.test(total.unit)&&!q.some(x=>/[²³]/.test(x.unit)||x.frac))return {k:'solid',a,b,c,total};
  if(int(a.v)&&int(b.v)&&a.v*b.v<=12&&a.v>1&&b.v>1)return {k:'groups',n:a.v*b.v,each:c,total,dots:false};
 }
 if(/^×+$/.test(ops)&&int(q[0].v)&&q[0].v>1&&q[0].v<=12&&!/²/.test(total.unit))return {k:'groups',n:q[0].v,each:{v:total.v/q[0].v,text:parts.slice(1).map(p=>p.x.text).join(' × '),unit:''},total,dots:false};
 return null;
}
/** “9:40 a.m. + 35 min = 10:15 a.m.” or “from 9:40 a.m. to 10:15 a.m.” */
const CLOCK=/(\d{1,2})[:.](\d{2}) ?(a\.?m\.?|p\.?m\.?)/gi;
const minutes=(h:string,m:string,half:string)=>Number(h)%12*60+Number(m)+(/p/i.test(half)?720:0);
function clockStep(s:string):Model|null{
 const seen=[...s.matchAll(CLOCK)];if(seen.length!==2||!/[=→]|\bto\b/.test(s)||/-/.test(s))return null;
 const [a,b]=seen.map(m=>minutes(m[1],m[2],m[3])),gap=(b-a+1440)%1440,words=/(?:(\d+) ?h(?:ours?)?\b)? ?(?:(\d+) ?min(?:utes?)?\b)?/gi;
 let said=0,text='';for(const m of s.matchAll(words))if(m[0].trim()){said+=Number(m[1]??0)*60+Number(m[2]??0);text=m[0].trim();}
 return gap>0&&gap<=720&&said===gap?{k:'time',from:a,to:a+gap,labels:[seen[0][0],seen[1][0]],gap:text}:null;
}
function rounding(s:string):Model|null{
 const [l,r,more]=s.split('≈').map(x=>single(tokens(x.trim())));if(!l||!r||more||l.frac||r.frac||l.v<=0)return null;
 const places=Math.max(...[l.text,r.text].map(x=>(x.split('.')[1]??'').length)),k=10**places,v=Math.round(l.v*k),to=Math.round(r.v*k);
 for(let step=1;step<=v*10;step*=10){const lo=Math.floor(v/step)*step,hi=lo+step;if(v!==to&&(to===lo||to===hi)&&Math.abs(v-to)*2<=step&&step>1&&(to/step%10!==0||step*10>v*10))return {k:'round',v:l,lo:lo/k,hi:hi/k,to:to/k};}
 return null;
}
/** One statement such as “a + b = c”, already split away from its neighbours. */
function clause(text:string):Model|null{
 const s=clean(text).replace(/^(?!\d)[^=≈\d$(]{1,40}(?:\d+ (?:units?|parts?))?\s*:\s*(?=[\d$(])/i,'');
 const time=clockStep(s);if(time)return time;
 if(s.includes('≈')&&!s.includes('='))return rounding(s);
 if(/[<>]/.test(s)&&!s.includes('=')){const items=s.split(/[<>]/).map(x=>single(tokens(x))),signs=s.match(/[<>]/g)!;
  if(items.length>=2&&items.length<=8&&items.every(Boolean)){const v=items as Qty[],unit=v.every(x=>!x.unit||x.unit===v[0].unit);if(unit&&signs.every((g,i)=>g==='<'?v[i].v<v[i+1].v:v[i].v>v[i+1].v))return {k:'order',items:v,signs};}return null;}
 if(s.includes('→')){const items=s.split('→').map(x=>x.trim()).filter(Boolean);return items.length>=2&&items.length<=8?{k:'cards',items:items.map(x=>x.replace(/-/g,'−')),arrow:true}:null;}
 if(/\d\s+:\s*\d|\d:\d/.test(s)&&!/\d:\s/.test(s)&&!/\d:\d\d(?!\d)/.test(s)){
  const rows=s.split('=').map(x=>x.replace(/^[^\d]*(?=\d)/,'').split(':').map(y=>/^\s*(\d+)\s*(?:units?|parts?)?\s*$/.exec(y)?.[1]).map(Number)).filter(r=>r.length>1&&r.every(n=>int(n)&&n>0));
  const good=rows.filter(r=>r.every(n=>n<=14)&&r.length===rows[0].length&&r.reduce((a,b)=>a+b,0)<=30);
  return good.length&&rows.every(r=>r.length===rows[0].length&&r.every((n,i)=>near(n*rows[0][0],rows[0][i]*r[0])))?{k:'ratio',rows:good.slice(-1)}:null;}
 let sides=s.split('=').map(x=>x.trim());
 // “1 unit = 42 ÷ 2 = 21”: the first side is a name, not an amount. “450 = 400 + 50” reads the other way round.
 if(sides.length>2&&/^1 (?:units?|parts?|groups?|shares?)\b/i.test(sides[0]))sides=sides.slice(1);
 if(/^[a-z][^\d]* \(?\$?\d/i.test(sides[0])&&/[+×÷-]/.test(sides[0]))sides[0]=sides[0].replace(/^[a-z][^\d$(]* /i,'');
 if(sides.length===2&&!/[+×÷]|\d ?- ?\d/.test(sides[0])&&/[+×÷]|\d ?- ?[\d$]/.test(sides[1]))sides.reverse();
 if(sides.length<2){const list=s.split(/,\s+/);return list.length>=3&&list.length<=14&&list.every(x=>x.length<=14)?{k:'cards',items:list.map(x=>x.replace(/^-/,'−')),arrow:false}:null;}
 const parsed=sides.map(tokens),first=parsed.findIndex(ts=>ts.some(t=>t.t==='q'));if(first<0)return null;
 // “17 ÷ 5 = 3 remainder 2”
 const left=read(parsed[first]);
 if(!left)return null;
 const words=sides[first+1]??'',rem=/^(\d+)\b\D*?\b(?:R|r|remainder|left over|and|with)\D*?(\d+)\b/.exec(words);
 if(rem&&left.sum.length===1&&left.sum[0].x.parts.length===2&&left.sum[0].x.parts[1].op==='÷'){
  const [a,b]=left.sum[0].x.parts.map(p=>qty(p.x)),n=Number(rem[1]),r=Number(rem[2]);
  return int(a.v)&&int(b.v)&&a.v===b.v*n+r&&r<b.v&&r>0&&n>=1?{k:'measure',count:n,rest:r,size:b,total:a,dots:a.v<=DOTS&&!/[$²³°%]/.test(a.unit)}:null;}
 const ends=parsed.slice(first+1).map(single);
 // Every side that is a plain amount must agree, or nothing is drawn.
 const values=parsed.slice(first).map(ts=>read(ts)?.v);
 if(values.some(v=>v===undefined||!near(v,left.v)))return null;
 const total=[...ends].reverse().find(Boolean);
 if(!total)return null;
 if(left.sum.length>1)return fromSum(left.sum,total);
 const x=left.sum[0].x;
 if(x.parts.length>1){const mixed=x.parts.length===2&&ends[0]?.frac&&x.parts[1].op==='÷'?ends[0]!:total;return fromProduct(x.parts,mixed);}
 const a=x.q,b=ends[0];
 const ten=(p:Qty,d:Qty)=>!!p.frac&&(p.frac[1]===10||p.frac[1]===100)&&!d.frac&&!int(d.v)&&p.v<=1;
 if(a&&b&&a.unit===b.unit&&(ten(a,b)||ten(b,a)))return {k:'same',a,b};
 if(a?.frac&&b&&(b.frac||int(b.v))&&a.text!==b.text&&a.v<=4&&Math.max(a.frac[1],b.frac?.[1]??1)<=40&&a.unit===b.unit)return {k:'same',a,b};
 return null;
}
/** Splits “5 + 3 = 8 units; 513 − 25 = 488” into its statements, without breaking a list of numbers. */
export function statements(eq:string):string[]{
 const parts=eq.split(/\s*;\s*|,\s+so\s+|\s+(?:and|so|then)\s+(?=[^=]*=)|,\s+(?=[^,=]*=)/).map(s=>s.replace(/^(?:so|then|and)\s+/,'').trim()).filter(Boolean);
 return parts.length>1&&(parts.every(p=>/[=<>:→≈]/.test(p))||/,\s+so\s/.test(eq))?parts:[eq];
}
/** Equations hidden in a sentence, in order: “Total = 3 + 6 = 9 units = 9 × 8 = $72.” holds two. */
export function equationsIn(text:string):string[]{
 const out:string[]=[],find=/(?:\(?-?\$?\d)[^=:;?!]*?[+−×÷-][^=:;?!]*=\s*-?\$?\d[\d,]*(?:\.\d+)?(?: \d+\/\d+|\/\d+)?(?:\s?(?:%|°|[a-zℓ]+[²³]?))?/gi;
 for(const m of text.matchAll(find)){const words=m[0].split('=')[0].replace(/[\d\s+−×÷()$.,/%°-]/g,'');if(words.length<=24&&clause(m[0]))out.push(m[0].trim());}
 if(!out.length)for(const m of text.matchAll(/(?<![\d.:/])\d+(?: ?: ?\d+)+(?![\d.:/]\d)/g)){const r=m[0].split(':').map(x=>x.trim()).join(' : ');if(!/^\d{1,2} : \d\d$/.test(r)||/ratio/i.test(text))if(clause(r)&&!out.includes(r))out.push(r);}
 return out.slice(0,4);
}
export const modelOf=(eq:string):Model=>clause(eq)??{k:'words'};
/** Every number written in a piece of text, as values, for matching a step to the question. */
export function numbersIn(text:string):{at:number;end:number;v:number;text:string}[]{
 const out=[];for(const m of text.matchAll(/\d[\d,]*(?:\.\d+)?(?: \d+\/\d+|\/\d+)?/g)){let raw=m[0].replace(/,+$/,'');const q=tokens(raw)[0];if(q?.t==='q')out.push({at:m.index,end:m.index+raw.length,v:q.q.v,text:raw});}
 return out;
}
