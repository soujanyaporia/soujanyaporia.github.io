import {define,type Maker,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {count,fraction,gcd,lcm,mixed,num,two,NAMES,type Step} from '../core/kit';

type F=[number,number];
const simple={requireSimplified:true};
/** A proper fraction in simplest form. */
const proper=(m:Maker,dens=[3,4,5,6,7,8]):F=>{const d=m.r.pick(dens),n=m.r.pick(Array.from({length:d-1},(_,i)=>i+1).filter(x=>gcd(x,d)===1));return [n,d];};
const f=([a,b]:F)=>`${a}/${b}`;
const slip=(value:string|number,s:string,say:string)=>({value,slip:s,say});
const SKILL=['P5.S.FRAC.06','P6.S.RATIO.05'];

const PATTERNS:Pattern[]=[
 {id:'p6-equal-remainders-start',family:'fractions:F037',from:[54486,756],title:'Equal amounts left: find the amounts at first',objective:'Turn equal amounts left into units, then work back to the amounts at first.',skillIds:SKILL,
  make:m=>{
   const v=m.variant(4),[A,B]=two(m.r);
   const {x,y,l,m2,L,ua,ub}=m.until(()=>{const x=proper(m),y=proper(m),l=x[1]-x[0],m2=y[1]-y[0],L=lcm(l,m2);return {x,y,l,m2,L,ua:L/l*x[1],ub:L/m2*y[1]};},o=>o.ua!==o.ub&&o.ua<=60&&o.ub<=60);
   const same:Step[]=[['Find the fraction each one had left.',`1 − ${f(x)} = ${l}/${x[1]} and 1 − ${f(y)} = ${m2}/${y[1]}`],['The amounts left are equal, so give them the same number of units.',`${l}/${x[1]} = ${L}/${ua} and ${m2}/${y[1]} = ${L}/${ub}`]];
   const clue='The amounts left are equal. Make the top numbers of the two fractions left the same.';
   if(v===0){const k=m.r.int(2,9),T=(ua+ub)*k;
    return m.ask({ask:`How much money did ${A} spend?`,unit:'$',answer:ua*k*x[0]/x[1],context:[`${A} and ${B} had $${num(T)} altogether.`,`${A} spent ${f(x)} of ${A}’s money and ${B} spent ${f(y)} of ${B}’s money.`,'Then they had the same amount of money left.'],
     clue,start:`${A} had ${l}/${x[1]} of the money left. ${B} had ${m2}/${y[1]} left.`,
     steps:[...same,['So at first they had these units.',`${A} = ${ua} units, ${B} = ${ub} units`],['Find 1 unit.',`${T} ÷ ${ua+ub} = ${k}`],[`Find what ${A} spent.`,`${f(x)} × ${ua*k} = ${ua*k*x[0]/x[1]}`]],
     slips:[slip(ua*k,'the money at first was given',`That is what ${A} had at first. Find ${f(x)} of it.`),slip(ub*k*y[0]/y[1],`${B}’s spending was found`,`The question asks about ${A}.`),slip(L*k,'the money left was given',`That is the money left. The question asks what ${A} spent.`)]});}
   if(v===1){const k=2*m.r.int(2,8),left=L*k,value=left*1.5;
    return m.ask({ask:`How much money did ${A} have at first?`,unit:'$',answer:ua*k*0.5,context:[`${A} had only 50-cent coins. ${B} had only one-dollar coins.`,`${A} used ${f(x)} of ${A}’s coins and ${B} used ${f(y)} of ${B}’s coins.`,`Then they had the same number of coins left. The coins left were worth $${value.toFixed(2)} altogether.`],
     clue:'They have the same number of coins left. One coin of each kind together is worth $1.50.',start:`Find the number of coins each had left: $${value.toFixed(2)} ÷ $1.50.`,
     steps:[['Find the number of coins each had left.',`${value.toFixed(2)} ÷ 1.50 = ${left}`],[`This is the fraction of ${A}’s coins that was left.`,`${l}/${x[1]} of the coins = ${left} coins`],[`Find the number of coins ${A} had at first.`,`${left} ÷ ${l} × ${x[1]} = ${ua*k}`],['Change the 50-cent coins to money.',`${ua*k} × 0.50 = ${(ua*k*0.5).toFixed(2)}`]],
     slips:[slip(ua*k,'the number of coins was given','That is the number of coins. Each coin is worth 50 cents.'),slip(left*0.5,'the money left was given',`That is the value of the coins ${A} had left. Find the value at first.`),slip(ub*k,`${B}’s money was found`,`The question asks about ${A}.`)]});}
   if(v===2){const colour=m.until(()=>({x:proper(m),y:proper(m),p:proper(m,[5,7,8,9,10,11,12])}),o=>{const second=(o.p[0]/o.p[1])*(1-o.x[0]/o.x[1])/(1-o.y[0]/o.y[1]);const sn=o.p[0]*(o.x[1]-o.x[0])*o.y[1],sd=o.p[1]*o.x[1]*(o.y[1]-o.y[0]);return o.p[0]/o.p[1]+second<0.96&&lcm(o.p[1],sd/gcd(sn,sd))<=40;});
    const {x:c,y:d,p}=colour,sn=p[0]*(c[1]-c[0])*d[1],sd=p[1]*c[1]*(d[1]-d[0]),g=gcd(sn,sd),s:F=[sn/g,sd/g],D=lcm(p[1],s[1]),rest=D-D/p[1]*p[0]-D/s[1]*s[0],ans=fraction(rest,D);
    return m.ask({ask:'What fraction of the beads were green at first?',answer:ans,extra:simple,context:['A box had red, blue and green beads.',`${f(p)} of the beads were red.`,`${A} used ${f(c)} of the red beads and ${f(d)} of the blue beads.`,'Then the numbers of red beads and blue beads left were equal.'],
     clue:'Find the red beads left as a fraction of all the beads. The blue beads left are the same.',start:`Find the part of the red beads that was not used. Then take that part of ${f(p)}.`,
     steps:[['Red beads left, out of all the beads.',`${c[1]-c[0]}/${c[1]} × ${f(p)} = ${fraction((c[1]-c[0])*p[0],c[1]*p[1])}`],[`This is also ${d[1]-d[0]}/${d[1]} of the blue beads. Find all the blue beads.`,`${fraction((c[1]-c[0])*p[0],c[1]*p[1])} ÷ ${d[1]-d[0]}/${d[1]} = ${f(s)}`],['The rest of the beads were green.',`1 − ${f(p)} − ${f(s)} = ${ans}`]],
     slips:[slip(f(s),'the fraction of blue beads was given','That is the blue beads. Take red and blue away from 1.'),slip(fraction(p[1]-p[0],p[1]),'the blue beads were left out','That is blue and green together. Take away the blue beads too.')]});}
   const k=m.r.int(2,6),T=(ua+ub)*k;
   return m.ask({ask:'How many girls were in the hall at first?',answer:ub*k,context:[`There were ${num(T)} boys and girls in a hall at first.`,`Then ${f(x)} of the boys and ${f(y)} of the girls left the hall.`,'After that, the number of boys and the number of girls in the hall were equal.'],
    clue,start:`${l}/${x[1]} of the boys stayed and ${m2}/${y[1]} of the girls stayed.`,
    steps:[['Find the fraction of each group that stayed.',`boys ${l}/${x[1]}, girls ${m2}/${y[1]}`],['The numbers that stayed are equal, so give them the same number of units.',`${l}/${x[1]} = ${L}/${ua} and ${m2}/${y[1]} = ${L}/${ub}`],['Find 1 unit.',`${T} ÷ (${ua} + ${ub}) = ${k}`],['Find the girls at first.',`${ub} × ${k} = ${ub*k}`]],
    slips:[slip(ua*k,'the number of boys was given','The question asks about the girls.'),slip(L*k,'the number who stayed was given','That is the number of girls who stayed. Find the number at first.')]});
  }},
 {id:'p6-shaded-segments',family:'fractions:F011',from:[96827,16788],title:'Shaded fraction from equal lengths',objective:'Use equal lengths to compare the area of shaded triangles with the whole shape.',skillIds:['P5.S.AREA.03','P5.S.FRAC.04'],
  make:m=>{
   const v=m.variant(3),S=12;
   if(v===0){
    const {n,i,k,j}=m.until(()=>{const n=m.r.pick([2,3,4]),k=m.r.pick([2,3,4]);return {n,k,i:m.r.int(1,n-1),j:m.r.int(1,k-1)};},o=>o.n===2||o.k===2);
    const what=m.r.int(0,2),e=i/n,g=j/k,E:Pt=[S*e,S],F:Pt=[S,S*(1-g)],D:Pt=[0,0];
    const all=2*n*k,inner=all-i*k-(n-i)*j-(k-j)*n,ans=what?fraction(all-inner,all):fraction(inner,all);
    const where=(P:string,from:string,side:string,a:number,b:number)=>b===2?`${P} is the midpoint of ${side}.`:`${P} is on ${side}, and ${from}${P} = ${a}/${b} of ${side}.`;
    const facts=[where('E','A','AB',i,n),where('F','B','BC',j,k)];
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,S,S),fill:what===2?'shade':'none'},{k:'poly',p:[D,E,F],fill:what===2?'paper':'shade'},
     {k:'dot',at:E},{k:'dot',at:F},{k:'text',at:[-.8,S+.5],t:'A'},{k:'text',at:[S+.8,S+.5],t:'B'},{k:'text',at:[S+.8,-.5],t:'C'},{k:'text',at:[-.8,-.5],t:'D'},{k:'text',at:[E[0],S+.9],t:'E'},{k:'text',at:[S+.9,F[1]],t:'F'}];
    return m.ask({ask:what===1?'What fraction of the square is unshaded?':'What fraction of the square is shaded?',answer:ans,extra:simple,context:['ABCD is a square.',...facts],
     picture:figure(`Square ABCD. ${facts.join(' ')} Triangle DEF is ${what===2?'unshaded and the rest of the square is shaded':'shaded'}.`,items),
     clue:'Find the three corner triangles first. Each one is half of a rectangle.',start:'Let the side of the square be a number that is easy to cut, then find the areas of triangles ADE, EBF and FCD.',
     steps:[[`Let the side be ${n*k} units, so the area of the square is ${n*k*n*k} square units.`,`AE = ${i*k}, EB = ${(n-i)*k}, BF = ${j*n}, FC = ${(k-j)*n}`],['Find the three corner triangles.',`ADE = 1/2 × ${n*k} × ${i*k} = ${num(n*k*i*k/2)}, EBF = 1/2 × ${(n-i)*k} × ${j*n} = ${num((n-i)*k*j*n/2)}, FCD = 1/2 × ${(k-j)*n} × ${n*k} = ${num((k-j)*n*n*k/2)}`],['Take them away from the square to get triangle DEF.',`${n*k*n*k} − ${num(n*k*i*k/2+(n-i)*k*j*n/2+(k-j)*n*n*k/2)} = ${num(inner*n*k/2)}`],['Write the fraction asked for.',`${num((what?all-inner:inner)*n*k/2)}/${n*k*n*k} = ${ans}`]],
     slips:[slip(what?fraction(inner,all):fraction(all-inner,all),'the other part was found',what===1?'That is the shaded part. The question asks for the unshaded part.':what===2?'That is triangle DEF, which is not shaded here. Find the shaded part.':'That is the unshaded part. The question asks for the shaded part.')]});}
   if(v===1){
    const k=m.r.int(3,8),j=m.r.int(1,k-1),apex=m.r.int(1,9),W=16,H=10,P:Pt=[W*apex/10,H],chosen=m.r.shuffle(Array.from({length:k},(_,i)=>i)).slice(0,j),ans=fraction(j,2*k);
    const items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H)},...Array.from({length:k},(_,i)=>({k:'poly' as const,p:[P,[W*i/k,0],[W*(i+1)/k,0]] as Pt[],fill:chosen.includes(i)?'shade' as const:'none' as const})),
     ...Array.from({length:k-1},(_,i)=>({k:'dot' as const,at:[W*(i+1)/k,0] as Pt})),{k:'dot',at:P},{k:'text',at:[-.9,H+.5],t:'A'},{k:'text',at:[W+.9,H+.5],t:'B'},{k:'text',at:[W+.9,-.6],t:'C'},{k:'text',at:[-.9,-.6],t:'D'},{k:'text',at:[P[0],H+1],t:'P'}];
    const facts=`The side DC is divided into ${k} equal parts. P is a point on AB. Lines join P to the ends of all the parts.`;
    return m.ask({ask:'What fraction of the rectangle is shaded?',answer:ans,extra:simple,context:['ABCD is a rectangle.',facts],picture:figure(`Rectangle ABCD. ${facts} ${count(j,'of the triangles is','of the triangles are')} shaded.`,items),
     clue:'All the small triangles have equal bases and the same height, so they have equal areas.',start:'Find what fraction of the rectangle triangle PDC is.',
     steps:[['Triangle PDC has the same base and height as the rectangle, so it is half of it.','PDC = 1/2 of the rectangle'],[`The ${k} small triangles are equal.`,`each = 1/2 ÷ ${k} = 1/${2*k} of the rectangle`],['Count the shaded triangles.',`${j} × 1/${2*k} = ${ans}`]],
     slips:[slip(fraction(j,k),'only triangle PDC was used as the whole','That is the fraction of triangle PDC. The question asks for the fraction of the rectangle.'),slip(fraction(j,k+2),'all the triangles were treated as equal','The two side triangles are not the same size as the small ones.')]});}
   const n=m.r.pick([3,4]),w=m.r.int(1,n+1),h=m.r.int(2,n+2),cell=S/n,cells=m.r.shuffle(Array.from({length:n*n},(_,i)=>i)),ans=fraction(2*w+h,2*n*n);
   const items:FigureItem[]=[];
   cells.forEach((c,i)=>{const x=(c%n)*cell,y=Math.floor(c/n)*cell,sq=rect(x,y,cell,cell);items.push({k:'poly',p:sq,fill:i<w?'shade':'none',thin:true});
    if(i>=w&&i<w+h){const skip=m.r.int(0,3);items.push({k:'poly',p:sq.filter((_,q)=>q!==skip),fill:'shade',thin:true});}});
   return m.ask({ask:'What fraction of the big square is shaded?',answer:ans,extra:simple,context:[`A big square is made of ${n*n} identical small squares. Each shaded triangle is half of a small square.`],
    picture:figure(`A big square of ${n} rows and ${n} columns of small squares. ${count(w,'small square is','small squares are')} fully shaded and ${h} others are half shaded.`,items),
    clue:'Two half squares make one whole square. Move the halves together.',start:'Count the fully shaded squares, then count the shaded triangles.',
    steps:[['Count the fully shaded squares and the triangles.',`${count(w,'square')} and ${h} triangles`],['Two triangles make one square.',`${w} + ${h} ÷ 2 = ${num(w+h/2)} squares`],['Write it as a fraction of all the small squares.',`${num(w+h/2)} ÷ ${n*n} = ${ans}`]],
    slips:[slip(fraction(w+h,n*n),'each triangle was counted as a whole square','A triangle is only half of a small square.'),slip(fraction(w,n*n),'the triangles were left out','Count the half squares too.')]});
  }},
 {id:'p6-sold-and-unsold',family:'fractions:F038',from:[13252,26519],title:'Sold and unsold amounts of different kinds',objective:'Keep track of what was there at first, what left and what remained for each kind.',skillIds:SKILL,
  make:m=>{
   const v=m.variant(4),who=m.r.pick(NAMES);
   if(v===0){const o=m.until(()=>{const a=proper(m,[3,4,5]),c=proper(m,[3,4,5,8]),e=proper(m,[3,4,5,8]),t=m.r.int(6,90),R=a[0]*t,G=(a[1]-a[0])*t,Gu=G/c[0]*(c[1]-c[0]),U=Gu/e[0]*e[1];return {a,c,e,R,G,Gu,U,sold:a[1]*t};},o=>Number.isInteger(o.G/o.c[0])&&Number.isInteger(o.Gu/o.e[0])&&o.U<=900&&o.R>=20);
    const {a,c,e,R,G,Gu,U,sold}=o,Ru=U-Gu,ans=R+Ru;
    return m.ask({ask:'How many red apples were there at first?',answer:ans,context:[`${who} had red apples and green apples for sale.`,`${who} sold ${R} red apples. ${f(a)} of all the apples sold were red.`,`${who} sold ${f(c)} of the green apples.`,`${f(e)} of the apples left unsold were green.`],
     clue:'Start with the apples sold. Then use the green apples to find the apples left.',start:`${R} red apples are ${f(a)} of the apples sold.`,
     steps:[['Find the apples sold.',`${R} ÷ ${a[0]} × ${a[1]} = ${sold}, so green sold = ${sold} − ${R} = ${G}`],['Find the green apples left.',`${G} is ${f(c)} of the green apples, so green left = ${G} ÷ ${c[0]} × ${c[1]-c[0]} = ${Gu}`],['Find the red apples left.',`${Gu} ÷ ${e[0]} × ${e[1]-e[0]} = ${Ru}`],['Add the red apples sold and left.',`${R} + ${Ru} = ${ans}`]],
     slips:[slip(Ru,'only the unsold red apples were given','Add the red apples that were sold.'),slip(U+sold,'all the apples were counted','The question asks for red apples only.')]});}
   if(v===1){const o=m.until(()=>({p:proper(m),c:proper(m,[3,4,5,6]),e:proper(m,[3,4,5,6]),k:m.r.int(2,12)}),o=>{const T=o.c[1]*o.e[1]*o.k;return (o.c[1]-o.c[0])*o.e[0]*o.k<o.p[0]*T/o.p[1]&&(o.c[1]-o.c[0])*(o.e[1]-o.e[0])*o.k<(o.p[1]-o.p[0])*T/o.p[1];});
    const {p,c,e,k}=o,T=c[1]*e[1]*k,N=(c[1]-c[0])*(e[1]-e[0])*k,leftN=(c[1]-c[0])*e[1]*k;
    return m.ask({ask:'How many fruits were in the box at first?',answer:T,context:[`${f(p)} of the fruits in a box were apples and the rest were pears.`,`After ${f(c)} of all the fruits were taken out, ${f(e)} of the fruits left were apples.`,`There were ${N} pears left.`],
     clue:'The pears left are a fraction of the fruits left. The fruits left are a fraction of all the fruits.',start:`The pears left are 1 − ${f(e)} of the fruits left.`,
     steps:[['Pears left, as a fraction of the fruits left.',`1 − ${f(e)} = ${e[1]-e[0]}/${e[1]}`],['Find the fruits left.',`${N} ÷ ${e[1]-e[0]} × ${e[1]} = ${leftN}`],['The fruits left are this fraction of the fruits at first.',`1 − ${f(c)} = ${c[1]-c[0]}/${c[1]}`],['Find the fruits at first.',`${leftN} ÷ ${c[1]-c[0]} × ${c[1]} = ${T}`]],
     slips:[slip(leftN,'the fruits left was given','That is the number of fruits left. Find the number at first.'),slip(N/(p[1]-p[0])*p[1],'the pears left were treated as all the pears','Some pears were taken out. Use the fractions of what was left.')]});}
   if(v===2){const o=m.until(()=>({a:proper(m,[3,4,5]),c:proper(m,[3,4,5]),e:proper(m,[3,4,5]),k:m.r.int(1,8)}),o=>o.a[1]*o.c[1]*o.e[1]*o.k<=800);
    const {a,c,e,k}=o,T=a[1]*c[1]*e[1]*k,ch=a[0]*c[1]*e[1]*k,pl=T-ch,N=pl/e[1]*(e[1]-e[0]),sold=ch/c[1]*c[0],D=a[1]*e[1],ln=(a[1]-a[0])*(e[1]-e[0]);
    return m.ask({ask:'How many chocolate buns were sold?',answer:sold,context:[`${f(a)} of the buns in a bakery were chocolate buns. The rest were plain buns.`,`The bakery sold ${f(c)} of the chocolate buns and ${f(e)} of the plain buns.`,`Then there were ${N} plain buns left.`],
     clue:'Write the plain buns left as a fraction of all the buns at first.',start:`Plain buns were 1 − ${f(a)} of all the buns.`,
     steps:[['Plain buns left, out of all the buns.',`(1 − ${f(e)}) × (1 − ${f(a)}) = ${fraction(ln,D)}`],['Find all the buns at first.',`${fraction(ln,D)} of the buns = ${N}, so all = ${T}`],['Find the chocolate buns.',`${f(a)} × ${T} = ${ch}`],['Find the chocolate buns sold.',`${f(c)} × ${ch} = ${sold}`]],
     slips:[slip(ch,'all the chocolate buns were counted',`Only ${f(c)} of them were sold.`),slip(T,'all the buns were counted','The question asks for chocolate buns sold.')]});}
   const o=m.until(()=>({a:proper(m,[3,4,5,6]),b:proper(m,[3,4,5,6]),e:proper(m,[2,3,4,5]),T:60*m.r.int(2,10),x:m.r.int(5,60)}),o=>{const red=o.T*o.a[0]/o.a[1],blue=o.T*o.b[0]/o.b[1],rs=red*o.e[0]/o.e[1];return Number.isInteger(red)&&Number.isInteger(blue)&&Number.isInteger(rs)&&o.T-red-blue>o.x;});
   const {a,b,e,T,x}=o,red=T*a[0]/a[1],blue=T*b[0]/b[1],black=T-red-blue,rs=red*e[0]/e[1],S=rs+x,ans=black-x;
   return m.ask({ask:'How many black pens were left?',answer:ans,context:[`A shop had ${T} pens. ${f(a)} of them were red, ${f(b)} were blue and the rest were black.`,`The shop sold ${f(e)} of the red pens and some black pens. No blue pens were sold.`,`It sold ${S} pens altogether.`],
    clue:'Find the red pens sold first. The other pens sold must be black.',start:`Find the number of red pens: ${f(a)} of ${T}.`,
    steps:[['Find the red and blue pens.',`${f(a)} × ${T} = ${red}, ${f(b)} × ${T} = ${blue}`],['Find the black pens at first.',`${T} − ${red} − ${blue} = ${black}`],['Find the black pens sold.',`${S} − ${f(e)} × ${red} = ${S} − ${rs} = ${x}`],['Find the black pens left.',`${black} − ${x} = ${ans}`]],
    slips:[slip(x,'the number of black pens sold was given','That is the number sold. Take it from the black pens at first.'),slip(black,'no black pens were taken away','Some black pens were sold.')]});
  }},
 {id:'p6-unknown-stage',family:'fractions:F021',from:[25513,42986],title:'Find a missing step in fractions of a whole',objective:'Work back through two steps to find an unknown fraction or the whole.',skillIds:['P5.S.FRAC.06','P6.S.FRAC.02'],
  make:m=>{
   const v=m.variant(4),who=m.r.pick(NAMES);
   if(v===0){const o=m.until(()=>({c:proper(m),r:m.r.pick([[1,2],[1,3],[1,4],[1,5],[2,3],[1,7],[2,5],[3,5],[3,7]] as F[])}),o=>o.r[0]*o.c[1]<(o.r[0]+o.r[1])*(o.c[1]-o.c[0]));
    const {c,r}=o,day3:F=[r[0],r[0]+r[1]],rn=day3[0]*c[1],rd=day3[1]*(c[1]-c[0]),ans=fraction(rd-rn,rd);
    return m.ask({ask:`What fraction of the coupons did ${who} sell on the first day?`,answer:ans,extra:simple,context:[`${who} sold some coupons over three days and had none left.`,`On the second day, ${who} sold ${f(c)} of the coupons left after the first day.`,`On the third day, ${who} sold the rest. This was ${f(r)} of the total number sold on the first two days.`],
     clue:'Compare the third day with the first two days in units. Then find the third day as a fraction of all.',start:`Let the third day be ${count(r[0],'unit')} and the first two days be ${count(r[1],'unit')}.`,
     steps:[['Third day, as a fraction of all the coupons.',`${r[0]}/(${r[0]} + ${r[1]}) = ${f(day3)}`],['The third day is what is left after the second day.',`${c[1]-c[0]}/${c[1]} of the coupons after day 1 = ${f(day3)} of all`],['Find the coupons left after the first day.',`${f(day3)} ÷ ${c[1]-c[0]}/${c[1]} = ${fraction(rn,rd)}`],['Take that from the whole.',`1 − ${fraction(rn,rd)} = ${ans}`]],
     slips:[slip(fraction(rn,rd),'the amount left after day 1 was given','That is what was left after the first day. Take it from 1.'),slip(f(day3),'the third day was given','That is the third day. Work back to the first day.')]});}
   if(v===1){const o=m.until(()=>({a:proper(m),c:proper(m)}),o=>o.c[0]*o.a[1]<o.c[1]*(o.a[1]-o.a[0]));
    const {a,c}=o,bn=c[0]*a[1],bd=c[1]*(a[1]-a[0]),ans=fraction(bd-bn,bd);
    return m.ask({ask:`What fraction of the jug did ${who} drink first?`,answer:ans,extra:simple,context:[`A jug was full of juice. ${who} drank some of the juice.`,`Then ${who}’s friend drank ${f(a)} of the juice that was left.`,`In the end, the jug was ${f(c)} full.`],
     clue:'Work back from the end. The final amount is a fraction of what was left after the first drink.',start:`The friend left 1 − ${f(a)} of the juice.`,
     steps:[['Fraction of the remaining juice that stayed.',`1 − ${f(a)} = ${a[1]-a[0]}/${a[1]}`],['Find the juice left after the first drink.',`${f(c)} ÷ ${a[1]-a[0]}/${a[1]} = ${fraction(bn,bd)}`],['Take that from the full jug.',`1 − ${fraction(bn,bd)} = ${ans}`]],
     slips:[slip(fraction(bn,bd),'the amount left was given','That is how much was left. Take it from 1.'),slip(fraction(c[1]*a[1]-c[0]*a[1]-a[0]*c[1],c[1]*a[1]),'both fractions were taken from the whole',`${f(a)} is of the juice left, not of the whole jug.`)]});}
   if(v===2){const o=m.until(()=>({a:proper(m),c:proper(m),k:m.r.int(1,9)}),o=>{const D=o.a[1]*o.c[1],kept=o.a[0]*(o.c[1]-o.c[0]);return (D-kept)*o.k<=200&&gcd(D,D-kept)<D;});
    const {a,c,k}=o,D=a[1]*c[1],kept=a[0]*(c[1]-c[0]),cap=D*k,N=(D-kept)*k;
    return m.ask({ask:'What is the capacity of the tank?',unit:'ℓ',answer:cap,context:[`A tank was ${f(a)} full of water.`,`${who} used ${f(c)} of the water.`,`${who} then poured in ${N} ℓ of water and the tank was full.`],
     clue:'Find what fraction of the tank was empty just before the water was poured in.',start:`Find the water left: 1 − ${f(c)} of ${f(a)} of the tank.`,
     steps:[['Water left, as a fraction of the tank.',`${c[1]-c[0]}/${c[1]} × ${f(a)} = ${fraction(kept,D)}`],['Empty part of the tank.',`1 − ${fraction(kept,D)} = ${fraction(D-kept,D)}`],['This part holds the water poured in.',`${fraction(D-kept,D)} of the tank = ${N} ℓ, so the tank holds ${cap} ℓ`]],
     slips:[slip(cap-N,'the water left was given','That is the water left before pouring. The question asks for the capacity.')]});}
   const a=proper(m),n=m.r.int(4,10),j=m.r.int(1,n-1),kept=a[0]*(n-j),D=a[1]*n,ans=fraction(D-kept,D);
   return m.ask({ask:'What fraction of the bottle is not filled with water now?',answer:ans,extra:simple,context:[`A bottle was ${f(a)} full of water.`,`${who} shared all of this water equally into ${n} cups and poured ${count(j,'cup')} away.`,`Then ${who} poured the water from the other cups back into the bottle.`],
    clue:'Find the fraction of the water that was kept. It is a fraction of the water, not of the bottle.',start:`${count(n-j,'cup was','cups were')} poured back, out of ${n}.`,
    steps:[['Fraction of the water kept.',`${n-j} ÷ ${n} = ${fraction(n-j,n)}`],['Water in the bottle now.',`${fraction(n-j,n)} × ${f(a)} = ${fraction(kept,D)}`],['The rest of the bottle is not filled.',`1 − ${fraction(kept,D)} = ${ans}`]],
    slips:[slip(fraction(kept,D),'the filled part was given','That is the part with water. The question asks for the part without water.'),slip(fraction(a[1]-a[0],a[1]),'the poured cups were forgotten','Some of the water was poured away.')]});
  }},
 {id:'p6-missing-decimal',family:'decimals:F005',from:[1710,37892],title:'Find a missing number with decimals and fractions',objective:'Write every number in the same form, then add or subtract to find the missing one.',skillIds:['P4.S.DEC.06','P5.S.FRAC.03'],
  make:m=>{
   const v=m.variant(3),F:F[]=[[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[3,8],[5,8],[7,8],[3,20],[7,20],[9,25]];
   if(v===0){const [a,b]=m.r.pick(F),x=m.r.int(5,95)/100,y=m.r.int(5,95)/100,fr=a/b,total=Number((x+fr+y).toFixed(3)),n=Math.round(y*100),ans=fraction(n,100);
    return m.ask({ask:'What fraction goes in the box? Give your answer in simplest form.',show:`${num(x)} + ${a}/${b} + □ = ${num(total)}`,answer:ans,extra:simple,
     clue:'Change the fraction to a decimal. Then take the two known numbers away from the total.',start:`Write ${a}/${b} as a decimal.`,
     steps:[['Change the fraction to a decimal.',`${a}/${b} = ${num(fr)}`],['Take both known numbers from the total.',`${num(total)} − ${num(x)} − ${num(fr)} = ${num(y)}`],['Write the decimal as a fraction in simplest form.',`${num(y)} = ${n}/100 = ${ans}`]],
     slips:[slip(fraction(Math.round((total-x)*1000),1000),'only one number was taken away','Take away both of the known numbers.')]});}
   if(v===1){const a=m.r.int(105,895)/100,x=m.r.int(125,4875)/1000,t=Number((a+x).toFixed(3)),minus=m.r.int(0,1);
    const ans=minus?Number(t.toFixed(3)):x;
    return m.ask({ask:'What number goes in the box?',show:minus?`□ − ${num(a)} = ${num(x)}`:`□ + ${num(a)} = ${num(t)}`,answer:ans,
     clue:minus?'The box is the number you start with, so add back what was taken away.':'The two parts add up to the total. Take away the known part.',start:'Write both numbers with the same number of decimal places.',
     steps:[[minus?'Add the two numbers.':'Subtract the known part from the total.',minus?`${x.toFixed(3)} + ${a.toFixed(3)} = ${num(ans)}`:`${t.toFixed(3)} − ${a.toFixed(3)} = ${num(ans)}`],['Check by putting the number in the box.',minus?`${num(ans)} − ${num(a)} = ${num(x)}`:`${num(ans)} + ${num(a)} = ${num(t)}`]],
     slips:[slip(minus?Number(Math.abs(x-a).toFixed(3)):Number((t+a).toFixed(3)),'the wrong operation was used',minus?'Something was taken away from the box. Add it back.':'The box and the number make the total. Subtract.')]});}
   const [a,b]=m.r.pick(F),y=m.r.int(105,975)/100,ans=Number((a/b+y).toFixed(3));
   return m.ask({ask:'Work out the sum. Give your answer as a decimal.',show:`${a}/${b} + ${num(y)}`,answer:ans,
    clue:'Change the fraction to a decimal before adding.',start:`Divide ${a} by ${b}.`,
    steps:[['Change the fraction to a decimal.',`${a}/${b} = ${num(a/b)}`],['Line up the decimal points and add.',`${num(a/b)} + ${num(y)} = ${num(ans)}`]],
    slips:[slip(Number((y+a/10+b/100).toFixed(3)),'the fraction was copied as digits',`${a}/${b} means ${a} divided by ${b}.`)]});
  }},
 {id:'p6-change-then-fraction',family:'fractions:F026',from:[57294],title:'A change in number that leaves a fraction',objective:'Match the net change to a fraction, then work back to earlier amounts.',skillIds:SKILL,
  make:m=>{
   const v=m.variant(3),[a,b]=proper(m,[3,4,5,6,7,8]),gone=b-a;
   if(v<2){const q=m.until(()=>({k:m.r.int(8,60),Y:m.r.int(2,12)*5,h:m.r.pick([3,4,5,6]),M:m.r.int(2,12)*5}),o=>{const P=b*o.k,S=(P-o.M)*o.h/(o.h-1);return gone*o.k>=10&&P>o.M+40&&Number.isInteger(S)&&P<=800&&S<=900;});
    const {k,Y,h,M}=q,P=b*k,d=gone*k,X=d+Y,C=a*k,S=(P-M)*h/(h-1);
    const atC=[`At Station C, ${X} passengers got off and ${Y} got on.`,`The train then had ${a}/${b} of the number of passengers it had when it left Station B.`];
    const first:Step[]=[['Find the drop in passengers at Station C.',`${X} − ${Y} = ${d}`],[`The drop is 1 − ${a}/${b} = ${gone}/${b} of the number leaving B.`,`${d} ÷ ${gone} = ${k} in each part`]];
    if(v===0)return m.ask({ask:'How many passengers were on the train when it left Station C?',answer:C,context:['A train left Station B with some passengers.',...atC],
     clue:'Find how many fewer passengers there were after Station C. Match this to a fraction.',start:`${X} got off and ${Y} got on, so find the drop.`,
     steps:[...first,[`The train left C with ${a} parts.`,`${a} × ${k} = ${C}`]],slips:[slip(P,'the number leaving B was given','That is the number before Station C.'),slip(d,'the drop was given','That is how many fewer there were. Find the number on the train.')]});
    return m.pair({ask:'(a) How many passengers were on the train when it left Station C? (b) How many passengers were on the train when it left Station A?',context:['A train left Station A with some passengers.',`At Station B, 1/${h} of them got off and ${M} got on.`,...atC],
     clue:'Start at Station C, where you know the drop. Then work back to Station A.',start:`Find the drop at Station C: ${X} − ${Y}.`,
     steps:[...first,['(a) Find the number leaving C.',`${a} × ${k} = ${C}`],['Find the number leaving B, then remove those who got on there.',`${b} × ${k} = ${P}, ${P} − ${M} = ${P-M}`],[`This is ${h-1}/${h} of the number leaving A.`,`(b) ${P-M} ÷ ${h-1} × ${h} = ${S}`]]},[C,S],['(a) Leaving Station C','(b) Leaving Station A']);}
   const o=m.until(()=>({x:proper(m,[3,4,5]),y:proper(m,[3,4,5]),e:proper(m,[3,4,5,6,8]),k:m.r.int(1,12)}),o=>{const D=o.x[1]*o.y[1],keep=(o.x[1]-o.x[0])*(o.y[1]-o.y[0]),diff=o.e[0]*D-keep*o.e[1];return diff>0&&D*o.e[1]*o.k<=600&&diff*o.k>=5;});
   const {x,y,e,k}=o,D=x[1]*y[1],keep=(x[1]-x[0])*(y[1]-y[0]),T=D*e[1]*k,N=(e[0]*D-keep*e[1])*k,L=keep*e[1]*k,end=L+N,who=m.r.pick(NAMES);
   return m.ask({ask:`How much money did ${who} have at first?`,unit:'$',answer:T,context:[`${who} spent ${f(x)} of some money on books and then ${f(y)} of the remainder on a bag.`,`After that, ${who} received $${N}.`,`In the end, the amount ${who} had was ${f(e)} of the amount at first.`],
    clue:'Find the fraction left after the two purchases. The money received fills the gap up to the final fraction.',start:`Find ${y[1]-y[0]}/${y[1]} of ${x[1]-x[0]}/${x[1]}.`,
    steps:[['Fraction left after spending twice.',`${x[1]-x[0]}/${x[1]} × ${y[1]-y[0]}/${y[1]} = ${fraction(keep,D)}`],['The money received is the difference.',`${f(e)} − ${fraction(keep,D)} = ${fraction(N,T)}`],['Find the money at first.',`${fraction(N,T)} of the money = $${N}, so all = ${T}`]],
    slips:[slip(end,'the money in the end was given','That is the money in the end. The question asks for the money at first.')]});
  }},
 {id:'p6-equal-use',family:'fractions:F034',from:[7259,4289],title:'Equal amounts used from different starting amounts',objective:'Make the used amounts equal units, then find each starting amount.',skillIds:SKILL,
  make:m=>{
   const v=m.variant(2);
   if(v===0){const fr:F[]=m.until(()=>[proper(m,[3,4,5,6]),proper(m,[3,4,5,6,7,8]),proper(m,[3,4,5,6,7,8])],o=>new Set(o.map(f)).size===3&&lcm(lcm(o[0][0],o[1][0]),o[2][0])<=12);
    const L=lcm(lcm(fr[0][0],fr[1][0]),fr[2][0]),u=fr.map(([a,b])=>L/a*b),sum=u[0]+u[1]+u[2],k=m.r.int(2,12),T=sum*k,names=m.r.shuffle(['Aisha','Mei','Siti','Hana','Priya']).slice(0,3);
    return m.ask({ask:'How many beads did each girl use?',answer:L*k,context:[`${names[0]}, ${names[1]} and ${names[2]} each used the same number of beads.`,`${names[0]} used ${f(fr[0])} of her beads, ${names[1]} used ${f(fr[1])} of hers and ${names[2]} used ${f(fr[2])} of hers.`,`They had ${num(T)} beads altogether at first.`],
     clue:'The numbers used are equal. Make the top numbers of the three fractions the same.',start:`Write each fraction with top number ${L}.`,
     steps:[['Make the top numbers the same.',fr.map(([a,b],i)=>`${a}/${b} = ${L}/${u[i]}`).join(', ')],['So the beads at first are these units.',`${u.join(' + ')} = ${sum} units`],['Find 1 unit.',`${T} ÷ ${sum} = ${k}`],[`Each girl used ${L} units.`,`${L} × ${k} = ${L*k}`]],
     slips:[slip(T/3,'the total was shared equally','That is a third of all the beads. The girls had different numbers at first.')]});}
   const o=m.until(()=>({x:proper(m),y:proper(m)}),o=>{const s=o.x[1]-o.x[0],t=o.y[1]-o.y[0];return f(o.x)!==f(o.y)&&lcm(s,t)<=20;});
   const {x,y}=o,s=x[1]-x[0],t=y[1]-y[0],L=lcm(s,t),u=L/s*x[1],w=L/t*y[1],ans=fraction(2*L,u+w);
   return m.ask({ask:'What fraction of all the muffins were sold?',answer:ans,extra:simple,context:[`A baker made some chocolate muffins and some vanilla muffins.`,`The baker sold the same number of each kind.`,`Then ${f(x)} of the chocolate muffins and ${f(y)} of the vanilla muffins were left.`],
    clue:'The numbers sold are equal. Give them the same number of units.',start:`Sold: ${s}/${x[1]} of the chocolate muffins and ${t}/${y[1]} of the vanilla muffins.`,
    steps:[['Find the fractions sold.',`1 − ${f(x)} = ${s}/${x[1]}, 1 − ${f(y)} = ${t}/${y[1]}`],['Make the top numbers the same.',`${s}/${x[1]} = ${L}/${u} and ${t}/${y[1]} = ${L}/${w}`],['Find all the units sold and made.',`sold = ${L} + ${L} = ${2*L}, made = ${u} + ${w} = ${u+w}`],['Write the fraction.',`${2*L}/${u+w} = ${ans}`]],
    slips:[slip(fraction(s*y[1]+t*x[1],2*x[1]*y[1]),'the two fractions sold were averaged','The two kinds had different numbers at first. Use units.'),slip(fraction(u+w-2*L,u+w),'the fraction left was given','Find the muffins sold, not the muffins left.')]});
  }},
 {id:'p6-second-removal',family:'fractions:F020',from:[45811,82248],title:'Use one step of spending to find another',objective:'Find the whole or a remainder from one step, then answer about another step.',skillIds:['P5.S.FRAC.05','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES);
   const o=m.until(()=>({a:proper(m,[3,4,5,6,8]),c:proper(m,[2,3,4,5]),k:m.r.int(2,12)}),o=>o.a[1]*o.c[1]*o.k<=900&&o.a[0]*o.c[1]*o.k%2===0);
   const {a,c,k}=o,T=a[1]*c[1]*k,first=a[0]*c[1]*k,rest=T-first,second=rest/c[1]*c[0],left=rest-second;
   if(v===0)return m.ask({ask:`How many stickers did ${who} give to the second friend?`,answer:second,context:[`${who} gave ${f(a)} of a stack of stickers to one friend.`,`Then ${who} gave ${f(c)} of the remainder to a second friend.`,`The first friend received ${first} stickers.`],
    clue:'Use the first friend’s stickers to find the number at first.',start:`${first} stickers are ${f(a)} of all the stickers.`,
    steps:[['Find the stickers at first.',`${first} ÷ ${a[0]} × ${a[1]} = ${T}`],['Find the remainder.',`${T} − ${first} = ${rest}`],['Take the fraction of the remainder.',`${f(c)} × ${rest} = ${second}`]],
    slips:[slip(T,'the number at first was given','Now find how many went to the second friend.'),slip(T/c[1]*c[0],'the fraction was taken of all the stickers',`${f(c)} is of the remainder.`)]});
   const before:Step[]=[['Fraction of the remainder left.',`1 − ${f(c)} = ${c[1]-c[0]}/${c[1]}`],['Find the money after the first purchase.',`${left} ÷ ${c[1]-c[0]} × ${c[1]} = ${rest}`],['Fraction of all the money this is.',`1 − ${f(a)} = ${a[1]-a[0]}/${a[1]}`],['Find the money at first.',`${rest} ÷ ${a[1]-a[0]} × ${a[1]} = ${T}`]];
   if(v===1)return m.ask({ask:`How much did ${who} spend on the shoes?`,unit:'$',answer:first,context:[`${who} spent ${f(a)} of some money on a pair of shoes.`,`Then ${who} spent ${f(c)} of the remainder on lunch.`,`${who} had $${left} left.`],
    clue:'Work back from the money left.',start:`$${left} is what remains after ${f(c)} of the remainder is spent.`,steps:[...before,['Find the cost of the shoes.',`${T} − ${rest} = ${first}`]],
    slips:[slip(T,'all the money at first was given','Now find the part spent on the shoes.'),slip(rest,'the money after the shoes was given','That is the money left after buying the shoes.')]});
   const items=m.r.pick([2,3,4,5,6,8,10,12].filter(x=>first%x===0)),price=first/items;
   return m.ask({ask:'How much did each book cost?',unit:'$',answer:price,context:[`${who} spent ${f(a)} of some money on ${items} books that cost the same.`,`Then ${who} spent ${f(c)} of the remainder on a bag.`,`${who} had $${left} left.`],
    clue:'Work back from the money left to find how much the books cost altogether.',start:`Find the money left after buying the books.`,steps:[...before,['Find the cost of the books, then of one book.',`(${T} − ${rest}) ÷ ${items} = ${price}`]],
    slips:[slip(first,'the cost of all the books was given','Share this cost among the books.')]});
  }},
 {id:'p6-linked-fractions',family:'fractions:F005',from:[22739,96850],title:'Fractions of fractions in a chain',objective:'Follow two linked fraction facts to find a part or the whole.',skillIds:['P5.S.FRAC.06','P6.S.FRAC.02'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES);
   if(v===0){const o=m.until(()=>({a:proper(m,[4,5,6,8,9]),c:proper(m,[3,4,5,6]),k:m.r.int(1,9)}),o=>2*o.a[0]<=o.a[1]&&o.a[1]*o.c[1]*o.k<=1000&&o.a[0]*(o.c[1]-o.c[0])*o.k>=12);
    const {a,c,k}=o,T=a[1]*c[1]*k,one=a[0]*c[1]*k,N=one/c[1]*(c[1]-c[0]);
    return m.ask({ask:'How many pieces are in the whole puzzle?',answer:T,context:[`${who} completed ${f(a)} of a jigsaw puzzle on Monday.`,`On Tuesday, ${who} completed ${f(c)} fewer pieces than on Monday.`,`${who} completed ${N} pieces on Tuesday.`],
     clue:'Tuesday is a fraction of Monday, not of the whole puzzle.',start:`Tuesday is 1 − ${f(c)} of Monday.`,
     steps:[['Tuesday as a fraction of Monday.',`1 − ${f(c)} = ${c[1]-c[0]}/${c[1]}`],['Find the pieces on Monday.',`${N} ÷ ${c[1]-c[0]} × ${c[1]} = ${one}`],['Monday is a fraction of the whole puzzle.',`${one} ÷ ${a[0]} × ${a[1]} = ${T}`]],
     slips:[slip(one,'Monday’s pieces were given','That is Monday only. Find the whole puzzle.'),slip(N/(c[1]-c[0])*c[1]+N,'the two days were added','Two days do not make the whole puzzle.')]});}
   if(v===1){const o=m.until(()=>({a:proper(m,[3,4,5,7,8]),c:proper(m,[2,3,4,5]),k:m.r.int(2,15)}),o=>o.a[1]*o.c[1]*o.k<=900);
    const {a,c,k}=o,T=a[1]*c[1]*k,ch=a[0]*c[1]*k,band=a[0]*c[0]*k;
    return m.ask({ask:'How many pupils are in the school?',answer:T,context:[`${f(a)} of the pupils in a school are in the choir.`,`The number of pupils in the band is ${f(c)} of the number in the choir.`,`There are ${band} pupils in the band.`],
     clue:'Write the band as a fraction of the whole school.',start:`Find ${f(c)} of ${f(a)}.`,
     steps:[['The band as a fraction of the school.',`${f(c)} × ${f(a)} = ${fraction(a[0]*c[0],a[1]*c[1])}`],['Find the whole school.',`${fraction(a[0]*c[0],a[1]*c[1])} of the pupils = ${band}, so all = ${T}`]],
     slips:[slip(ch,'the choir was given','That is the number in the choir. Find the whole school.'),slip(band/c[0]*c[1],'only one fraction was used','You have found the choir. Use the other fraction too.')]});}
   const a=proper(m,[2,3,4,5]),c=proper(m,[2,4,5]),kg=m.r.int(2,9)*c[1]*a[1]*m.r.pick([1,2])/4,g=kg*1000*a[0]*c[0]/(a[1]*c[1]),things=m.r.pick([['sack of rice','box','jar'],['bag of flour','tin','cup'],['drum of sugar','tub','packet']]);
   return m.ask({ask:`What is the mass of the ${things[2]} of food in grams?`,unit:'g',answer:g,context:[`A ${things[0]} has a mass of ${num(kg)} kg.`,`The food in a ${things[1]} has a mass of ${f(a)} of the mass of the ${things[0].split(' ')[0]}.`,`The food in a ${things[2]} has a mass of ${f(c)} of the mass of the food in the ${things[1]}.`],
    clue:'Take one fraction at a time. Change kilograms to grams.',start:`Change ${num(kg)} kg to grams first.`,
    steps:[['Change to grams.',`${num(kg)} × 1000 = ${num(kg*1000)} g`],[`Find the food in the ${things[1]}.`,`${f(a)} × ${num(kg*1000)} = ${num(kg*1000*a[0]/a[1])} g`],[`Find the food in the ${things[2]}.`,`${f(c)} × ${num(kg*1000*a[0]/a[1])} = ${num(g)} g`]],
    slips:[slip(kg*1000*a[0]/a[1],'only the first fraction was used','Now take the second fraction.'),slip(Number((g/1000).toFixed(3)),'the answer was left in kilograms','Change the mass to grams.')]});
  }},
 {id:'p6-one-fraction-link',family:'fractions:F004',from:[3376,41904],title:'Used amounts, lengths and missing factors',objective:'Use one fraction to find a used amount, a starting length or a missing number.',skillIds:['P5.S.FRAC.06','P6.S.FRAC.02'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES);
   if(v===0){const a=proper(m,[3,4,5,7,8,9]),k=m.r.int(4,40),R=(a[1]-a[0])*k,used=a[0]*k,T=a[1]*k;
    return m.ask({ask:`How many beads did ${who} use?`,answer:used,context:[`${who} used ${f(a)} of a box of beads.`,`${who} had ${R} beads left.`],
     clue:'The beads left are the other part of the box.',start:`Find the fraction of the beads left: 1 − ${f(a)}.`,
     steps:[['Fraction left.',`1 − ${f(a)} = ${a[1]-a[0]}/${a[1]}`],['Find one part.',`${R} ÷ ${a[1]-a[0]} = ${k}`],['Find the parts used.',`${a[0]} × ${k} = ${used}`]],
     slips:[slip(T,'the whole box was given','That is all the beads. Find the number used.'),slip(R*a[0]/a[1],'the fraction was taken of the beads left',`${f(a)} is of the whole box.`)]});}
   if(v===1){const a=proper(m,[3,4,5,6]),left=m.until(()=>proper(m,[2,3,4,5,8,10]),x=>x[1]!==a[1]),n=left[0]*a[1],d=left[1]*(a[1]-a[0]),ans=mixed(n,d),isMixed=n>d&&n%d!==0;
    return m.ask({ask:`How long was the ribbon at first? Give your answer in simplest form.`,unit:'m',answer:ans,extra:isMixed?{requireMixed:true}:simple,context:[`${who} used ${f(a)} of a ribbon.`,`${who} then had ${f(left)} m of ribbon left.`],
     clue:'The length left is a fraction of the whole ribbon.',start:`Find the fraction of the ribbon left: 1 − ${f(a)}.`,
     steps:[['Fraction of the ribbon left.',`1 − ${f(a)} = ${a[1]-a[0]}/${a[1]}`],['Divide the length left by this fraction.',`${f(left)} ÷ ${a[1]-a[0]}/${a[1]} = ${ans}`]],
     slips:[slip(mixed(left[0]*(a[1]-a[0]),left[1]*a[1]),'the length was multiplied',`The ribbon at first is longer than ${f(left)} m, so divide.`),slip(mixed(left[0]*a[1],left[1]*a[0]),'the fraction used was divided by','Divide by the fraction left, not the fraction used.')]});}
   const {a,c}=m.until(()=>({a:proper(m),c:proper(m,[3,4,5,8,9,10,12])}),o=>o.c[0]*o.a[1]<o.c[1]*o.a[0]),n=c[0]*a[1],d=c[1]*a[0],ans=fraction(n,d);
   return m.ask({ask:'What fraction goes in the box? Give your answer in simplest form.',show:`□ × ${f(a)} = ${f(c)}`,answer:ans,extra:simple,
    clue:'To undo a multiplication, divide the answer by the known number.',start:`Divide ${f(c)} by ${f(a)}.`,
    steps:[['Divide the product by the known fraction.',`${f(c)} ÷ ${f(a)} = ${f(c)} × ${a[1]}/${a[0]}`],['Simplify.',`${n}/${d} = ${ans}`]],
    slips:[slip(fraction(c[0]*a[0],c[1]*a[1]),'the two fractions were multiplied','The box is a factor. Divide to find it.')]});
  }},
 {id:'p6-fraction-transfers',family:'fractions:F044',from:[36671,60280],title:'Pass fractions from one person to another',objective:'Update both amounts after each pass, always using the current amount.',skillIds:SKILL,
  make:m=>{
   const v=m.variant(3),[A,B]=two(m.r),C=m.r.pick(NAMES.filter(x=>x!==A&&x!==B));
   if(v===0){const o=m.until(()=>({n:m.r.int(2,4),a:proper(m,[3,4,5]),c:proper(m,[2,3,4,5]),k:m.r.int(2,20)}),o=>{const y=o.k*o.a[1],x=o.n*y,y2=y+x*o.a[0]/o.a[1];return Number.isInteger(y2*o.c[0]/o.c[1])&&x+y<=600;});
    const {n,a,c,k}=o,y=k*a[1],x=n*y,T=x+y,g1=x*a[0]/a[1],y2=y+g1,g2=y2*c[0]/c[1],end=x-g1+g2;
    return m.ask({ask:`How many cards did ${A} have in the end?`,answer:end,context:[`${A} had ${n} times as many cards as ${B}. They had ${T} cards altogether.`,`${A} gave ${f(a)} of the cards to ${B}.`,`Then ${B} gave ${f(c)} of the cards ${B} had to ${A}.`],
     clue:'Find the two amounts at first. Then do the passes one at a time.',start:`Draw ${n} units for ${A} and 1 unit for ${B}.`,
     steps:[['Find the amounts at first.',`${B} = ${T} ÷ ${n+1} = ${y}, ${A} = ${x}`],[`${A} gives cards to ${B}.`,`${f(a)} × ${x} = ${g1}, so ${A} = ${x-g1} and ${B} = ${y2}`],[`${B} gives cards back.`,`${f(c)} × ${y2} = ${g2}`],[`Find ${A}’s cards.`,`${x-g1} + ${g2} = ${end}`]],
     slips:[slip(T-end,`${B}’s cards were given`,`The question asks about ${A}.`),slip(x-g1+y*c[0]/c[1],`${B}’s old amount was used`,`${B} had more cards after the first pass.`)]});}
   if(v===1){const o=m.until(()=>({x:m.r.int(4,40)*6,y:m.r.int(2,30)*5,z:m.r.int(2,40)*3,a:proper(m,[3,4,5,6]),c:proper(m,[2,3,4,5])}),o=>Number.isInteger(o.x*o.a[0]/o.a[1])&&Number.isInteger((o.y+o.x*o.a[0]/o.a[1])*o.c[0]/o.c[1]));
    const {x,y,z,a,c}=o,g1=x*a[0]/a[1],y2=y+g1,g2=y2*c[0]/c[1],end=z+g2;
    return m.ask({ask:`How many marbles did ${C} have in the end?`,answer:end,context:[`${A} had ${x} marbles, ${B} had ${y} marbles and ${C} had ${z} marbles.`,`First, ${A} gave ${f(a)} of ${A}’s marbles to ${B}.`,`Then ${B} gave ${f(c)} of the marbles ${B} had to ${C}.`],
     clue:'Change the amounts after each pass before doing the next one.',start:`Find ${f(a)} of ${x}.`,
     steps:[[`${A} gives marbles to ${B}.`,`${f(a)} × ${x} = ${g1}`],[`Find ${B}’s new amount.`,`${y} + ${g1} = ${y2}`],[`${B} gives marbles to ${C}.`,`${f(c)} × ${y2} = ${g2}`],[`Find ${C}’s amount.`,`${z} + ${g2} = ${end}`]],
     slips:[slip(z+y*c[0]/c[1],`${B}’s amount at first was used`,`${B} received marbles from ${A} before giving some away.`),slip(g2,'only the marbles passed on were given',`${C} already had ${z} marbles.`)]});}
   const o=m.until(()=>({p:proper(m,[3,4,5,7]),a:proper(m,[3,4,5,6])}),o=>o.p[0]<o.p[1]);
   const {p,a}=o,top=p[0]*a[1]+p[1]*a[0],bottom=(p[0]+p[1])*a[1],ans=fraction(top,bottom);
   return m.ask({ask:`What fraction of all the stamps did ${A} have in the end?`,answer:ans,extra:simple,context:[`At first, ${A} had ${f(p)} as many stamps as ${B}.`,`Then ${B} gave ${f(a)} of ${B}’s stamps to ${A}.`],
    clue:'Use units that can be cut by the second fraction. The total does not change.',start:`Let ${B} have ${p[1]*a[1]} units and ${A} have ${p[0]*a[1]} units.`,
    steps:[['Draw the amounts at first.',`${A} = ${p[0]*a[1]} units, ${B} = ${p[1]*a[1]} units`],[`${B} gives ${f(a)} away.`,`${f(a)} × ${p[1]*a[1]} = ${p[1]*a[0]} units`],[`Find ${A}’s units and the total.`,`${p[0]*a[1]} + ${p[1]*a[0]} = ${top} units out of ${bottom} units`],['Write the fraction.',`${top}/${bottom} = ${ans}`]],
    slips:[slip(fraction(bottom-top,bottom),`${B}’s fraction was given`,`The question asks about ${A}.`),slip(fraction(p[0]*a[1]+p[1]*a[0],p[1]*a[1]),'the number was compared with the other person’s start','Compare with all the stamps, not one person’s.')]});
  }},
 {id:'p6-selected-subgroup',family:'fractions:F035',from:[3362,11388],title:'Work back from the chosen part of each group',objective:'Find each whole group from the part chosen, then write the fraction asked for.',skillIds:SKILL,
  make:m=>{
   const v=m.variant(3),o=m.until(()=>({a:proper(m,[3,4,5,6,7]),c:proper(m,[3,4,5,6,7]),k:m.r.int(2,6),j:m.r.int(2,6)}),o=>f(o.a)!==f(o.c)&&o.a[1]*o.k<=60&&o.c[1]*o.j<=60);
   const {a,c,k,j}=o,x=a[0]*k,y=c[0]*j,G=a[1]*k,R=c[1]*j,N=x+y,T=G+R,share=fraction(x,N),e:F=[x/gcd(x,N),N/gcd(x,N)];
   const work:Step[]=[[`Split the ${N} by the fraction.`,`${f(e)} × ${N} = ${x} and ${N} − ${x} = ${y}`],['Find each group at first.',`${x} ÷ ${a[0]} × ${a[1]} = ${G} and ${y} ÷ ${c[0]} × ${c[1]} = ${R}`]];
   if(v===0){const ans=fraction(x,T);return m.ask({ask:'What fraction of all the apples were large green apples?',answer:ans,extra:simple,context:['Mei bought some green apples and some red apples.',`${f(a)} of the green apples and ${f(c)} of the red apples were large.`,`She had ${N} large apples altogether. ${share} of the large apples were green.`],
    clue:'Split the large apples into green and red. Then find all the apples of each colour.',start:`Find ${share} of ${N}.`,steps:[...work,['Write the large green apples out of all the apples.',`${x}/(${G} + ${R}) = ${ans}`]],
    slips:[slip(share,'only the large apples were used','That is out of the large apples. Use all the apples.'),slip(fraction(x,G),'only the green apples were used','Use all the apples, not only the green ones.')]});}
   if(v===1){const ans=fraction(N,T);return m.ask({ask:'What fraction of all the flowers were sold?',answer:ans,extra:simple,context:['A florist had some roses and some lilies.',`She sold ${f(a)} of the roses and ${f(c)} of the lilies.`,`${share} of the flowers she sold were roses.`],
    clue:'Choose a number of flowers sold that fits the fraction. Then work back to the flowers at first.',start:`Let the flowers sold be ${N}.`,
    steps:[[`Let the number sold be ${N}.`,`roses sold = ${share} × ${N} = ${x}, lilies sold = ${y}`],['Find the flowers at first.',`roses = ${G}, lilies = ${R}`],['Write sold out of all.',`${N}/${T} = ${ans}`]],
    slips:[slip(fraction(a[0]*c[1]+c[0]*a[1],2*a[1]*c[1]),'the two fractions were averaged','The number of roses and lilies are not the same. Find each one.'),slip(fraction(T-N,T),'the fraction not sold was given','The question asks for the flowers sold.')]});}
   const ans=fraction(N,T);return m.ask({ask:'What fraction of all the pupils wear glasses?',answer:ans,extra:simple,context:[`${x} boys in a club wear glasses. This is ${f(a)} of all the boys.`,`${y} girls in the club wear glasses. This is ${f(c)} of all the girls.`],
    clue:'Find the number of boys and the number of girls first.',start:`${x} is ${f(a)} of the boys.`,
    steps:[['Find all the boys.',`${x} ÷ ${a[0]} × ${a[1]} = ${G}`],['Find all the girls.',`${y} ÷ ${c[0]} × ${c[1]} = ${R}`],['Write the pupils with glasses out of all the pupils.',`(${x} + ${y})/(${G} + ${R}) = ${ans}`]],
    slips:[slip(fraction(a[0]*c[1]+c[0]*a[1],a[1]*c[1]),'the two fractions were added','The fractions are of different groups. Count the pupils.')]});
  }},
 {id:'p6-equal-halves',family:'fractions:F019',from:[11431,42964],title:'Equal starting amounts, different fractions',objective:'Give equal amounts the same units, then use the known combined amount.',skillIds:['P5.S.FRAC.06','P6.S.FRAC.02'],
  make:m=>{
   const v=m.variant(2);
   if(v===0){const {p,q,i,j}=m.until(()=>{const p=m.r.int(3,6),q=m.r.int(3,6);return {p,q,i:m.r.int(1,p-1),j:m.r.int(1,q-1)};},o=>o.p!==o.q);
    const n=i*q+j*p,d=2*p*q,k=m.r.int(2,8),A=d*k,N=n*k,W=20,H=12;
    const strips=(parts:number,shaded:number,y:number)=>Array.from({length:parts},(_,x)=>({k:'poly' as const,p:rect(W*x/parts,y,W/parts,H/2),fill:x<shaded?'shade' as const:'none' as const}));
    const facts=`The rectangle is first cut into two equal halves. The top half is cut into ${p} equal parts and the bottom half into ${q} equal parts.`;
    return m.ask({ask:'What is the area of the rectangle?',unit:'cm²',answer:A,context:[facts,`The total shaded area is ${N} cm².`],
     picture:figure(`${facts} ${count(i,'top part is','top parts are')} shaded and ${count(j,'bottom part is','bottom parts are')} shaded.`,[...strips(p,i,H/2),...strips(q,j,0),{k:'line',p:[[0,H/2],[W,H/2]]}]),
     clue:'Each half is half of the rectangle. Find the shaded part as a fraction of the whole rectangle.',start:`Each top part is 1/${p} of a half.`,
     steps:[['Shaded part of the top half, as a fraction of the rectangle.',`${i}/${p} × 1/2 = ${fraction(i,2*p)}`],['Shaded part of the bottom half.',`${j}/${q} × 1/2 = ${fraction(j,2*q)}`],['Add them.',`${fraction(i,2*p)} + ${fraction(j,2*q)} = ${fraction(n,d)}`],['Find the whole area.',`${fraction(n,d)} of the area = ${N}, so the area = ${A}`]],
     slips:[slip(A/2,'the area of one half was given','That is one half. Find the whole rectangle.'),slip(N*(p+q)/(i+j),'all the parts were treated as equal','The top parts and the bottom parts are different sizes.')]});}
   const [A,B]=two(m.r),o=m.until(()=>({x:proper(m),y:proper(m),k:m.r.int(1,10)}),o=>f(o.x)!==f(o.y)&&o.x[1]*o.y[1]*o.k<=400);
   const {x,y,k}=o,each=x[1]*y[1]*k,gave=x[0]*y[1]*k,lost=y[0]*x[1]*k,left=2*each-gave-lost;
   return m.ask({ask:`How many stickers did ${A} give away?`,answer:gave,context:[`${A} and ${B} each had the same number of stickers.`,`${A} gave away ${f(x)} of ${A}’s stickers. ${B} lost ${f(y)} of ${B}’s stickers.`,`Then they had ${left} stickers left altogether.`],
    clue:'They started with the same number, so use the same units for both.',start:'Give each child the same number of units. Choose a number that both fractions can split into whole units.',
    steps:[['Let each child have the same units.',`${x[1]*y[1]} units each`],['Find the units left.',`${(x[1]-x[0])*y[1]} + ${(y[1]-y[0])*x[1]} = ${(x[1]-x[0])*y[1]+(y[1]-y[0])*x[1]} units`],['Find 1 unit.',`${left} ÷ ${(x[1]-x[0])*y[1]+(y[1]-y[0])*x[1]} = ${k}`],[`Find what ${A} gave away.`,`${x[0]*y[1]} × ${k} = ${gave}`]],
    slips:[slip(each,'the number at first was given',`That is what each child had. Find ${f(x)} of it.`),slip(lost,`${B}’s lost stickers were given`,`The question asks about ${A}.`)]});
  }},
 {id:'p6-weighted-price',family:'fractions:F029',from:[11444,26517],title:'Items that cost or take different amounts',objective:'Count the cheaper item as one unit, then add up all the units.',skillIds:['P5.S.FRAC.06','P6.S.RATIO.03'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES);
   if(v===0){const o=m.until(()=>({a:proper(m,[3,4,5,7,8]),n:m.r.int(2,4),b:m.r.int(2,4)}),o=>o.a[0]*2>=o.a[1]-2);
    const {a,n,b}=o,units=n+b,ans=fraction(a[0],a[1]*units);
    return m.ask({ask:'What fraction of the money was spent on each shirt?',answer:ans,extra:simple,context:[`${who} spent ${f(a)} of some money on a jacket and ${b} identical shirts.`,`The jacket cost ${n} times as much as each shirt.`],
     clue:'Let one shirt be 1 unit. Write the jacket in units too.',start:`The jacket is ${n} units.`,
     steps:[['Count all the units.',`jacket ${n} units + ${b} shirts = ${units} units`],[`The ${units} units make up ${f(a)} of the money.`,`1 unit = ${f(a)} ÷ ${units} = ${ans}`]],
     slips:[slip(fraction(a[0],a[1]*(b+1)),'the jacket was counted as one shirt',`The jacket costs ${n} shirts.`),slip(fraction(a[0]*n,a[1]*units),'the jacket’s share was given','The question asks about one shirt.')]});}
   if(v===1){const n=m.r.int(2,5),p=m.r.int(3,8),q=m.r.int(2,5),price=m.r.int(2,19)*.5,units=p+q*n,T=units*price;
    return m.ask({ask:'What was the cost of one pen?',unit:'$',answer:price,context:[`${who} bought ${p} pens and ${q} files for $${T.toFixed(2)}.`,`Each file cost ${n} times as much as each pen.`],
     clue:'Change every file into pens.',start:`One file costs the same as ${n} pens.`,
     steps:[['Change the files into pens.',`${q} × ${n} = ${q*n} pens`],['Find the total number of pens.',`${p} + ${q*n} = ${units}`],['Find the cost of one pen.',`${T.toFixed(2)} ÷ ${units} = ${price.toFixed(2)}`]],
     slips:[slip(price*n,'the cost of a file was given','The question asks for a pen.'),slip(Number((T/(p+q)).toFixed(2)),'pens and files were treated as equal','A file costs more than a pen.')]});}
   const {x,y}=m.until(()=>({x:m.r.int(1,5),y:m.r.int(1,7)}),o=>o.x!==o.y&&gcd(o.x,o.y)===1),a=m.r.int(3,5),b=m.r.int(1,a-1),per=x*a+y*b,k=m.r.int(2,12),T=per*k,child=y*k;
   return m.ask({ask:'How many children were there?',answer:child,context:[`At a party, each adult got ${a} buns and each child got ${count(b,'bun')}.`,`The ratio of the number of adults to the number of children was ${x} : ${y}.`,`${T} buns were given out altogether.`],
    clue:'Make one small group with this ratio and find how many buns it needs.',start:`A small group has ${count(x,'adult')} and ${count(y,'child','children')}.`,
    steps:[['Buns for one small group.',`${x} × ${a} + ${y} × ${b} = ${per}`],['Find the number of groups.',`${T} ÷ ${per} = ${k}`],['Find the children.',`${y} × ${k} = ${child}`]],
    slips:[slip(x*k,'the number of adults was given','The question asks about the children.'),slip((x+y)*k,'all the people were counted','Count the children only.')]});
  }},
 {id:'p6-fraction-and-fixed',family:'fractions:F023',from:[34737,45835],title:'Take away a fraction and a fixed amount',objective:'Do the two changes in the order given.',skillIds:['P5.S.FRAC.04','P5.S.FRAC.06'],
  make:m=>{
   const v=m.variant(3),who=m.r.pick(NAMES);
   if(v===0){const o=m.until(()=>({w:proper(m,[3,4,5,6,8]),a:proper(m,[2,3,4,5]),g:proper(m,[3,4,5,6,8,10])}),o=>{const d=o.w[1]*o.a[1]*o.g[1],n=o.w[0]*(o.a[1]-o.a[0])*o.g[1]-o.g[0]*o.w[1]*o.a[1];return n>0&&d/gcd(n,d)<=24;});
    const {w,a,g}=o,kn=w[0]*(a[1]-a[0]),kd=w[1]*a[1],n=kn*g[1]-g[0]*kd,d=kd*g[1],ans=fraction(n,d);
    return m.ask({ask:'How much juice was left? Give your answer in simplest form.',unit:'ℓ',answer:ans,extra:simple,context:[`${who} had ${f(w)} ℓ of juice.`,`${who} drank ${f(a)} of it and then gave ${f(g)} ℓ to a friend.`],
     clue:'One fraction is a part of the juice. The other is an amount in litres.',start:`Find what was left after drinking: ${a[1]-a[0]}/${a[1]} of ${f(w)} ℓ.`,
     steps:[['Find the juice left after drinking.',`${a[1]-a[0]}/${a[1]} × ${f(w)} = ${fraction(kn,kd)} ℓ`],['Take away the juice given to the friend.',`${fraction(kn,kd)} − ${f(g)} = ${ans} ℓ`]],
     slips:[slip(fraction(kn,kd),'the friend’s juice was not taken away','Now take away the juice given to the friend.')]});}
   const o=m.until(()=>({a:proper(m,[3,4,5,6,8]),k:m.r.int(5,40),g:m.r.int(3,20)*3}),o=>o.a[1]*o.k<=600&&(o.a[1]-o.a[0])*o.k>o.g);
   const {a,k,g}=o,R=a[1]*k;
   if(v===1){const N=R+g,ans=(a[1]-a[0])*k;
    return m.ask({ask:'How many stamps were left?',answer:ans,context:[`${who} had ${N} stamps.`,`${who} gave ${g} stamps to a cousin and then used ${f(a)} of the remainder.`],
     clue:'Take away the fixed number first. The fraction is of what remains.',start:`Find ${N} − ${g}.`,
     steps:[['Take away the stamps given to the cousin.',`${N} − ${g} = ${R}`],['Find the fraction left.',`1 − ${f(a)} = ${a[1]-a[0]}/${a[1]}`],['Find the stamps left.',`${a[1]-a[0]}/${a[1]} × ${R} = ${ans}`]],
     slips:[slip(a[0]*k,'the number used was given','Find the stamps left, not the stamps used.'),slip(N*(a[1]-a[0])/a[1]-g,'the order was changed','Give away the fixed number first.')]});}
   const T=R,ans=(a[1]-a[0])*k-g;
   return m.ask({ask:'How many eggs were left?',answer:ans,context:[`A baker had ${T} eggs.`,`The baker used ${f(a)} of them for cakes and then ${g} more for tarts.`],
     clue:'Take the fraction first. Then take away the fixed number.',start:`Find the eggs left after the cakes.`,
     steps:[['Find the eggs left after the cakes.',`${a[1]-a[0]}/${a[1]} × ${T} = ${(a[1]-a[0])*k}`],['Take away the eggs for tarts.',`${(a[1]-a[0])*k} − ${g} = ${ans}`]],
     slips:[slip((a[1]-a[0])*k,'the tarts were forgotten','Take away the eggs for tarts too.'),slip((T-g)*(a[1]-a[0])/a[1],'the order was changed','The cakes came first.')]});
  }},
 {id:'p6-ratio-cut-twice',family:'new:ratio-cut-twice',from:[37099],title:'A rope cut twice in ratios',objective:'Cut the longer piece again in units, then find the original length.',skillIds:['P6.S.RATIO.03','P6.S.RATIO.05'],
  make:m=>{
   const {p,q,r,s}=m.until(()=>{const p=m.r.int(2,5),q=m.r.int(1,p-1),r=m.r.int(2,5),s=m.r.int(1,r-1);return {p,q,r,s};},o=>gcd(o.p,o.q)===1&&gcd(o.r,o.s)===1&&new Set([o.p*o.r,o.p*o.s,o.q*(o.r+o.s)]).size===3);
   const [thing,unit]=m.r.pick([['rope','cm'],['wire','cm'],['ribbon','cm']]),pieces=[p*r,p*s,q*(r+s)],long=m.variant(2)===0,pick=long?Math.max(...pieces):Math.min(...pieces),k=m.r.int(2,9),L=pick*k,T=(p+q)*(r+s)*k;
   return m.ask({ask:`What was the length of the ${thing} at first?`,unit,answer:T,context:[`A ${thing} was cut into two pieces in the ratio ${p} : ${q}.`,`The longer piece was then cut into two pieces in the ratio ${r} : ${s}.`,`The ${long?'longest':'shortest'} of the three pieces is ${L} cm long.`],
    clue:'Make the units of the longer piece fit both ratios.',start:`Let the first two pieces be ${p*(r+s)} units and ${q*(r+s)} units.`,
    steps:[['Write the first cut with units that can be cut again.',`${p*(r+s)} units and ${q*(r+s)} units`],['Cut the longer piece.',`${p*r} units and ${p*s} units`],[`Find the ${long?'longest':'shortest'} of the three pieces.`,`${long?'longest':'shortest'} = ${pick} units = ${L} cm, so 1 unit = ${k} cm`],['Add all the units.',`${(p+q)*(r+s)} × ${k} = ${T}`]],
    slips:[slip(L/(long?r:s)*(r+s),'only the longer piece was found','That is the longer piece after the first cut. Add the other piece.'),slip(L*(p+q),'the second cut was ignored','The piece given comes from the second cut.')]});
  }},
];
export default define(6,PATTERNS);
