import {define,type Pattern} from './define';
import {figure,rect,type FigureItem,type Pt} from './figure';
import {gcd,lcm,mixed,fraction,num,plain,two,type Slip} from '../core/kit';

/** Primary 4 fractions and decimals: linked amounts, fractions of a set, digits, shaded parts and tiled frames. */
const slip=(value:string|number,what:string,say:string):Slip=>({value,slip:what,say});
const asMixed={requireMixed:true,requireSimplified:true},simple={requireSimplified:true};
const fr=(n:number,d:number)=>`${n}/${d}`;
const coprime=(a:number,b:number)=>gcd(a,b)===1;
const txt=(t:string,at:Pt,dx=0,dy=0):FigureItem=>({k:'text',at,t,dx,dy});

const PATTERNS:Pattern[]=[
 {id:'p4-f2-linked-uses-left',family:'fractions:F013',from:[48360],title:'What is left after two linked fractions are used',objective:'Find the second amount from the first and the gap, add both uses, and take them from the whole to find what is left.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const more=m.variant(2)===0,[A,B]=two(m.r),stuff=m.r.pick(['cloth','ribbon','rope','string']);
   const x=m.until(()=>{
    const d=m.r.pick([3,4,5,6,8,10,12]),e=m.r.pick(Array.from({length:d-1},(_,i)=>i+2).filter(k=>d%k===0).concat([d])),a=m.r.int(1,d-1),c=m.r.int(1,e-1),W=m.r.int(2,6);
    const delta=c*d/e,second=more?a+delta:a-delta,used=a+second;
    return {d,e,a,c,W,delta,second,used,rem:W*d-used};
   },z=>coprime(z.a,z.d)&&coprime(z.c,z.e)&&z.second>=1&&z.rem>z.d&&z.rem%z.d!==0);
   const {d,e,a,c,W,delta,second,used,rem}=x,ans=mixed(rem,d);
   return m.ask({ask:`How much ${stuff} was left? Give your answer as a mixed number in its simplest form.`,answer:ans,unit:'m',extra:asMixed,
    context:[`${A} and ${B} had ${W} m of ${stuff} between them.`,`${A} used ${fr(a,d)} m of the ${stuff}. ${B} used ${fr(c,e)} m ${more?'more':'less'} than ${A}.`],
    clue:`First find how much ${B} used. Then add what both used, and take it from the whole.`,start:`${B} used ${fr(c,e)} m ${more?'more':'less'} than ${A}. ${more?'Add':'Subtract'} ${fr(c,e)} ${more?'to':'from'} ${fr(a,d)}.`,
    steps:[...(e!==d?[[`Write ${fr(c,e)} with ${d} as the bottom number.`,`${fr(c,e)} = ${fr(delta,d)}`] as [string,string]]:[]),
     [`Find how much ${B} used.`,`${fr(a,d)} ${more?'+':'−'} ${fr(delta,d)} = ${fr(second,d)}`],[`Add what both used.`,`${fr(a,d)} + ${fr(second,d)} = ${fr(used,d)}`],
     [`Write ${W} m as ${d}ths and take away what was used.`,`${fr(W*d,d)} − ${fr(used,d)} = ${fr(rem,d)}`],['Write it as a mixed number.',`${fr(rem,d)} = ${ans}`]],
    slips:[slip(mixed(W*d-second,d),`only what ${B} used was taken away`,`${A} used some too. Add both amounts before you take away.`),slip(mixed(W*d-2*a,d),`${B} was thought to use the same as ${A}`,`${B} used ${more?'more':'less'} than ${A}. Work out ${B}'s amount first.`)]});
  }},
 {id:'p4-f2-mixed-from-digits',family:'fractions:F043',from:[110562],title:'The greatest or smallest mixed number from three digits',objective:'Use three digit cards once each as the whole number, the numerator and the denominator to make the greatest or smallest mixed number.',skillIds:['P4.S.FRAC.01','P4.S.FRAC.02'],
  make:m=>{
   const big=m.variant(2)===0;
   const [p,q,r]=m.until(()=>m.r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,3).sort((a,b)=>a-b),([p,q,r])=>big?coprime(p,q):coprime(q,r));
   const ans=big?`${r} ${p}/${q}`:`${p} ${q}/${r}`,other=big?`${p} ${q}/${r}`:`${r} ${p}/${q}`,mid=`${q} ${p}/${r}`;
   const w=big?r:p,nn=big?p:q,dd=big?q:r;
   return m.ask({ask:`Use each of the digits ${p}, ${q} and ${r} once to make a mixed number. The fraction part must be smaller than 1. What is the ${big?'greatest':'smallest'} mixed number you can make?`,answer:ans,extra:asMixed,
    clue:`A mixed number has a whole number part and a fraction part. The whole number part matters most when you compare mixed numbers.`,start:`Which digit should be the whole number part to make the ${big?'greatest':'smallest'} mixed number?`,
    steps:[[`The whole number part decides the size, so use the ${big?'largest':'smallest'} digit for it.`,`Whole number part = ${w}`],[`The other two digits make the fraction. It must be smaller than 1, so the smaller digit is the numerator.`,`${fr(nn,dd)}`],['Put the parts together.',ans]],
    slips:[slip(other,`the ${big?'smallest':'largest'} digit was used as the whole number`,`That makes the ${big?'smallest':'greatest'} mixed number. Choose the ${big?'largest':'smallest'} digit for the whole number.`),slip(mid,'the middle digit was used as the whole number','Look at all three digits. Which one makes the whole number part '+(big?'greatest':'smallest')+'?')]});
  }},
 {id:'p4-f2-other-fraction-of-number',family:'fractions:F028',from:[102912],title:'One fraction of a number from another',objective:'Use one fraction of a number to find the whole number, then find a different fraction of it.',skillIds:['P4.S.FRAC.03'],
  make:m=>{
   const story=m.variant(2)===1;
   const z=m.until(()=>{const b=m.r.pick([2,3,4,5,6,8,10,12]),d=m.r.pick([2,3,4,5,6,8,10,12]),a=m.r.int(1,b-1),c=m.r.int(1,d-1),L=lcm(b,d),N=L*m.r.int(1,6);return {a,b,c,d,N};},
    y=>coprime(y.a,y.b)&&coprime(y.c,y.d)&&y.a*y.d!==y.b*y.c&&y.N>=24&&y.N<=180&&y.c*y.N/y.d>=10&&(!story||y.a*y.d+y.c*y.b<y.b*y.d));
   const {a,b,c,d,N}=z,X=a*N/b,ans=c*N/d,u=N/b;
   const item=m.r.pick(['beads','buttons','stickers','marbles']);
   const [c1,c2]=m.r.pick([['red','blue'],['yellow','green'],['white','black']]);
   const steps:[string,string][]=[...(a>1?[[`${fr(a,b)} of the ${story?item:'number'} is ${X}. Divide by ${a} to find 1/${b}.`,`${X} ÷ ${a} = ${u}`] as [string,string]]:[]),[`${a>1?'Multiply':`1/${b} of the ${story?item:'number'} is ${X}. Multiply`} by ${b} to find the whole.`,`${u} × ${b} = ${N}`],[`Find 1/${d} of the whole.`,`${N} ÷ ${d} = ${N/d}`],...(c>1?[[`Multiply by ${c} to find ${fr(c,d)}.`,`${N/d} × ${c} = ${ans}`] as [string,string]]:[])];
   const slips=[slip(X*c/d,'the number was not found first','The amount you are given is only part of the whole. First find the whole.'),slip(u*c,`1/${b} was used instead of 1/${d}`,`The new fraction has ${d} as its bottom number. Divide the whole by ${d}.`)];
   if(story)return m.ask({ask:`How many ${c2} ${item} are there?`,answer:ans,
    context:[`A bag has ${c1} ${item} and ${c2} ${item} and some others.`,`${fr(a,b)} of the ${item} are ${c1} and ${fr(c,d)} of the ${item} are ${c2}.`,`There are ${X} ${c1} ${item}.`],
    clue:'Use the colour you know to find all the items. Then find the other fraction of all of them.',start:`The ${c1} ${item} are ${fr(a,b)} of all of them. Use this to find all of them.`,steps,slips});
   return m.ask({ask:`What is ${fr(c,d)} of the number?`,answer:ans,context:[`${fr(a,b)} of a number is ${X}.`],
    clue:'Find the whole number first. Then find the other fraction of it.',start:`Use the fraction to find the whole number first.`,steps,slips});
  }},
 {id:'p4-f2-smaller-group-after-share',family:'fractions:F014',from:[28571],title:'Two groups left after one fraction is set aside',objective:'Find the part that is a fraction of the total, then use the difference of the other two groups to find each group.',skillIds:['P4.S.FRAC.03','P4.S.MD.01'],
  make:m=>{
   const [coll,A,B,C]=m.r.pick([['fruits','apples','pears','mangoes'],['flowers','roses','tulips','lilies'],['beads','red beads','blue beads','white beads']]),name=m.r.pick(['Aisha','Ben','Mei','Ravi','Siti','Jun']);
   const askB=m.variant(2)===1;
   const z=m.until(()=>{const b=m.r.pick([3,4,5,6,8,10]),a=m.r.int(1,b-1),T=b*m.r.int(4,15),gap=m.r.int(2,16);return {a,b,T,gap};},
    y=>coprime(y.a,y.b)&&(y.T-y.T*y.a/y.b-y.gap)%2===0&&(y.T-y.T*y.a/y.b-y.gap)/2>=3);
   const {a,b,T,gap}=z,first=T*a/b,rest=T-first,Cn=(rest-gap)/2,Bn=Cn+gap;
   return m.ask({ask:`How many ${askB?B:C} were there?`,answer:askB?Bn:Cn,
    context:[`${name} had ${T} ${coll}. They were ${A}, ${B} and ${C}.`,`${fr(a,b)} of the ${coll} were ${A}.`,`There were ${gap} more ${B} than ${C}.`],
    clue:`Take away the ${A} first. The rest are ${B} and ${C}, and ${B} is ${gap} more.`,start:`Find ${fr(a,b)} of ${T} to see how many were ${A}.`,
    steps:[[`Find the number of ${A}.`,`${T} ÷ ${b} × ${a} = ${first}`],[`Find the ${B} and ${C} together.`,`${T} − ${first} = ${rest}`],[`Take away the extra ${gap}. Then both groups are equal.`,`${rest} − ${gap} = ${rest-gap}`],[`Share equally to find the ${C}.`,`${rest-gap} ÷ 2 = ${Cn}`],...(askB?[[`Add the extra ${gap} to find the ${B}.`,`${Cn} + ${gap} = ${Bn}`] as [string,string]]:[])],
    slips:[slip(askB?Cn:Bn,askB?`the ${C} were found`:`the ${B} were found`,`Read the question again. Which group is asked for?`),slip(rest/2,'the rest was shared equally','One group has more. Take away the extra first, then share equally.'),slip(rest-gap,'the extra was taken away but the answer was not halved',`That is two equal groups together. Divide by 2.`)]});
  }},
 {id:'p4-f2-salary-saved',family:'fractions:F026',from:[113261],title:'Money saved from a salary after two parts are used',objective:'Find the whole salary from one fraction, take away two parts, and find the fraction that was saved.',skillIds:['P4.S.FRAC.03','P4.S.FRAC.04'],
  make:m=>{
   const [N]=two(m.r),use=m.r.pick(['rent','food','bills']),v=m.variant(2),[p,q]=v===0?[1,2]:[1,3];
   const z=m.until(()=>{const b=m.r.pick([2,3,4,5,6,8,10]),d=m.r.pick([2,3,4,5,6,8,10]),a=m.r.int(1,b-1),c=m.r.int(1,d-1),L=lcm(b,d),Y=L*m.r.int(1,40)*(L%10===0?1:5);return {a,b,c,d,Y};},
    y=>coprime(y.a,y.b)&&coprime(y.c,y.d)&&y.a*y.d+y.c*y.b<y.b*y.d-y.b*y.d/6&&y.Y>=1200&&y.Y<=6000&&(y.Y-y.Y*y.a/y.b-y.Y*y.c/y.d)%q===0);
   const {a,b,c,d,Y}=z,S=Y*a/b,P=Y*c/d,R=Y-S-P,sv=R*p/q;
   const lead=v===0?'spent half of the money that was left on transport and saved the rest':'saved 1/3 of the money that was left';
   return m.ask({ask:`How much money did ${N} save?`,answer:sv,unit:'$',
    context:[`${N} spent $${num(S)} on ${use}. This was ${fr(a,b)} of ${N}'s salary.`,`${N} gave ${fr(c,d)} of the salary to ${N}'s parents.`,`${N} ${lead}.`],
    clue:'Find the whole salary first. Then take away the two parts that were used.',start:`Use the money spent on ${use} to find the whole salary.`,
    steps:[...(a>1?[[`Find 1/${b} of the salary.`,`$${num(S)} ÷ ${a} = $${num(S/a)}`] as [string,string]]:[]),[a>1?'Find the whole salary.':`The $${num(S)} is 1/${b} of the salary. Find the whole salary.`,`$${num(S/a)} × ${b} = $${num(Y)}`],[`Find the money given to the parents.`,c>1?`$${num(Y)} ÷ ${d} × ${c} = $${num(P)}`:`$${num(Y)} ÷ ${d} = $${num(P)}`],['Find the money that was left.',`$${num(Y)} − $${num(S)} − $${num(P)} = $${num(R)}`],[v===0?'Half of it was saved.':'One third of it was saved.',`$${num(R)} ÷ ${q} = $${plain(sv)}`]],
    slips:[slip(R,'the money left was given as the savings','Only part of the money left was saved. Find that part.'),slip(R-sv,'the part spent was found','Read which part was saved.'),slip(Y*p/q,'a fraction of the whole salary was used','The fraction saved is of the money that was left, not of the whole salary.')]});
  }},
 {id:'p4-f2-tiles-in-frame',family:'fractions:F009',from:[11794],title:'The part of a frame that tiles cover or leave bare',objective:'Compare the area of tiles with the area of the frame and write the covered or bare part as a fraction in simplest form.',skillIds:['P4.S.FRAC.01','P4.S.AREA.02'],
  make:m=>{
   const bare=m.variant(2)===0;
   const z=m.until(()=>{const tw=m.r.pick([2,3,4]),th=m.r.pick([1,2,3]),cols=m.r.int(3,5),rows=m.r.int(2,4),C=cols*rows,n=m.r.int(Math.ceil(C/3),C-1);return {tw,th,cols,rows,C,n};},y=>y.tw>y.th);
   const {tw,th,cols,rows,C,n}=z,W=cols*tw,H=rows*th,cells=m.r.shuffle(Array.from({length:C},(_,i)=>i)).slice(0,n);
   const asked=bare?C-n:n,ans=fraction(asked,C);
   const items:FigureItem[]=[{k:'poly',p:rect(0,0,W,H),fill:'none'},...cells.map(i=>({k:'poly' as const,p:rect((i%cols)*tw,Math.floor(i/cols)*th,tw,th),fill:'a' as const})),
    {k:'side',a:[0,0],b:[W,0],t:`${W} cm`,flip:true,bar:true},{k:'side',a:[0,0],b:[0,H],t:`${H} cm`,bar:true}];
   return m.ask({ask:`What fraction of the frame is ${bare?'not covered':'covered'} by tiles? Give your answer in its simplest form.`,answer:ans,extra:simple,
    context:[`Some identical rectangular tiles are placed in a rectangular frame. Each tile is ${tw} cm long and ${th} cm wide.`,`The frame is ${W} cm long and ${H} cm wide.`],
    picture:figure(`A rectangular frame ${W} cm long and ${H} cm wide. ${n} identical tiles, each ${tw} cm by ${th} cm, are placed in it. They do not overlap.`,items),
    clue:'Find the area of the frame and the area covered by the tiles in the same unit.',start:`Find the area of one tile. Then count the tiles in the picture.`,
    steps:[['Find the area of one tile.',`${tw} × ${th} = ${tw*th} cm²`],['Count the tiles and find the area they cover.',`${n} × ${tw*th} = ${n*tw*th} cm²`],['Find the area of the frame.',`${W} × ${H} = ${W*H} cm²`],...(bare?[['Take the covered area from the frame to find the area not covered.',`${W*H} − ${n*tw*th} = ${(C-n)*tw*th} cm²`] as [string,string]]:[]),[`Write the area as a fraction of the frame and simplify.`,`${fr(asked*tw*th,W*H)} = ${ans}`]],
    slips:[slip(fraction(C-asked,C),bare?'the covered part was found':'the part not covered was found',`Read the question again: is it the part ${bare?'not covered':'covered'}?`),slip(fraction(n,C-n),'the covered tiles were compared with the bare space instead of the whole frame','A fraction of the frame compares with the whole frame, not with the other part.')]});
  }},
 {id:'p4-f2-midpoint-square-fraction',family:'fractions:F011',from:[97590],title:'The shaded fraction of a square joined at midpoints',objective:'Join the midpoints of the sides of a square and count equal triangles to find what fraction is shaded.',skillIds:['P4.S.FRAC.01','P4.S.AREA.02'],
  make:m=>{
   const v=m.variant(3),s=8,A:Pt=[0,0],C:Pt=[s,0],E:Pt=[s,s],G:Pt=[0,s],B:Pt=[s/2,0],D:Pt=[s,s/2],F:Pt=[s/2,s],H:Pt=[0,s/2];
   const tris:[string,Pt[]][]=[['ABH',[A,B,H]],['BCD',[B,C,D]],['DEF',[D,E,F]],['FGH',[F,G,H]]];
   const k=v===0?0:m.r.int(1,3),on=m.r.shuffle([0,1,2,3]).slice(0,k).sort(),eighths=v===1?k:4+k;
   const ans=fraction(eighths,8),names=on.map(i=>tris[i][0]);
   const nameList=names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0];
   const items:FigureItem[]=[{k:'poly',p:[A,C,E,G]},{k:'poly',p:[B,D,F,H],fill:v===1?'none':'shade'},...tris.map(([,p],i)=>({k:'poly' as const,p,fill:on.includes(i)?'shade' as const:'none' as const})),
    txt('A',A,-.6,-.6),txt('C',C,.6,-.6),txt('E',E,.6,.6),txt('G',G,-.6,.6),txt('B',B,0,-.7),txt('D',D,.7,0),txt('F',F,0,.7),txt('H',H,-.7,0)];
   const what=v===0?'The square BDFH is shaded.':v===1?`The ${k===1?'triangle':'triangles'} ${nameList} ${k===1?'is':'are'} shaded.`:`The square BDFH and the ${k===1?'triangle':'triangles'} ${nameList} ${k===1?'is':'are'} shaded.`;
   return m.ask({ask:'What fraction of the square ACEG is shaded? Give your answer in its simplest form.',answer:ans,extra:simple,
    context:['ACEG is a square. B, D, F and H are the midpoints of its sides AC, CE, EG and GA.'],
    picture:figure(`A square ACEG with A at the bottom left, C at the bottom right, E at the top right and G at the top left. B, D, F and H are the midpoints of AC, CE, EG and GA. Lines join B to D, D to F, F to H and H to B. ${what}`,items),
    clue:'Draw the lines BF and DH. They cut the square into equal small squares and triangles.',start:'Lines BF and DH cut ACEG into 4 equal small squares. Each small square is cut into 2 equal triangles by a side of BDFH.',
    steps:[['Draw the lines BF and DH. ACEG is cut into 4 equal small squares.','4 small squares in all'],['A side of BDFH cuts each small square into 2 equal triangles. ACEG has 8 equal triangles, and BDFH has 4 of them.','4 + 4 = 8 triangles'],[`Count the shaded triangles.`,v===1?`${k} triangle${k>1?'s':''}`:v===0?'4 triangles':`4 + ${k} = ${4+k} triangles`],[ans===fr(eighths,8)?'Write the fraction of the 8 triangles.':'Write the fraction of the 8 triangles and simplify.',ans===fr(eighths,8)?`${ans}`:`${fr(eighths,8)} = ${ans}`]],
    slips:v===1?[slip(fraction(k,4),'each triangle was taken as 1/4','There are 8 equal triangles in the whole square, not 4.')]:v===0?[slip(fraction(1,4),'the square BDFH was taken as 1 of 4 small squares','BDFH is made of 4 triangles. Count all the equal triangles in ACEG.')]:[slip(fraction(4,8),'the corner triangles were not counted','Count the shaded triangles in the corners as well as the middle square.')]});
  }},
 {id:'p4-f2-shade-decimal',family:'decimals:F011',from:[95427],title:'Shade squares to show a decimal',objective:'Use the number of equal squares to find how many are shaded, or how many more must be shaded, to show a decimal part.',skillIds:['P4.S.DEC.01','P4.S.DEC.03'],
  make:m=>{
   const [cols,rows]=m.r.pick([[5,2],[5,4],[5,5],[10,5]]),n=cols*rows,v=m.variant(2);
   const [target,done]=m.until(()=>{const t=m.r.int(3,n-2);return [t,v===0?m.r.int(1,t-1):t];},([t,d])=>![cols,rows,n,d].includes(t-d)&&(v===1||![cols,rows,n].includes(d)));
   const cells=m.r.shuffle(Array.from({length:n},(_,i)=>i)).slice(0,done);
   const dec=plain(target/n);
   const items:FigureItem[]=Array.from({length:n},(_,i)=>({k:'poly' as const,p:rect(i%cols,rows-1-Math.floor(i/cols),1,1),fill:cells.includes(i)?'shade' as const:'none' as const}));
   const pic=figure(`A rectangle made of ${n} equal squares in ${rows} rows of ${cols}. ${done} squares are shaded.`,items);
   if(v===0)return m.ask({ask:`How many more squares must be shaded so that ${dec} of the figure is shaded?`,answer:target-done,context:['The figure is made of equal squares.'],picture:pic,
    clue:'Find how many squares are needed for the decimal. Then take away the squares that are already shaded.',start:`Count all the squares. ${dec} of them must be shaded.`,
    steps:[['Count the squares.',`${n} squares`],[`Find ${dec} of the squares. ${dec} is ${fr(Math.round(target/n*100),100)}, so divide by 100 and multiply.`,`${n} × ${dec} = ${target}`],['Take away the squares already shaded.',`${target} − ${done} = ${target-done}`]],
    slips:[slip(target,'the squares already shaded were not taken away',`${done} ${done===1?'square is':'squares are'} shaded already. Find how many more.`),slip(n-done,'all the other squares were counted','Shade only until the decimal is reached.')]});
   return m.ask({ask:'What decimal of the figure is shaded?',answer:dec,context:['The figure is made of equal squares.'],picture:pic,
    clue:'Write the shaded squares as a fraction of all the squares. Then write the fraction as a decimal.',start:`Count all the squares and the shaded squares.`,
    steps:[['Write the shaded part as a fraction.',`${fr(done,n)}`],['Change it to a fraction with 100 as the bottom number.',`${fr(done,n)} = ${fr(done*100/n,100)}`],['Write it as a decimal.',`${fr(done*100/n,100)} = ${dec}`]],
    slips:[slip(plain(done/100),'the shaded squares were divided by 100','Divide by the number of squares, not by 100.'),slip(plain((n-done)/n),'the unshaded part was found','The question asks for the shaded part.')]});
  }},
];
export default define(4,PATTERNS);
