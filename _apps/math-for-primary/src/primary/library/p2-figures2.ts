import {define,type Pattern} from './define';
import {figure,type FigureItem,type Pt} from './figure';
import {table} from './figure';
import {NAMES} from '../core/kit';
import {gridDrawingValue,type GridSegment} from '../gridDrawingModel';

const PAT='P2.S.WN.05',SHP='P2.S.SHAPE.01',SOLID='P2.S.SHAPE.02',AS='P2.S.AS.01',COPY='P1.S.SHAPE.03',PLANE='P1.S.SHAPE.02';
const sl=(value:string|number,slip:string,say:string)=>({value,slip,say});
const ORD=['first','second','third','fourth','fifth','sixth','seventh'];
const GLYPH:Record<string,string>={'●':'circle','▲':'triangle','■':'square','★':'star'};
const SOLIDS:Record<string,boolean>={cube:true,cuboid:true,cone:true,cylinder:false,sphere:false};
const seg=(a:Pt,b:Pt):FigureItem=>({k:'line',p:[a,b]});

const PATTERNS:Pattern[]=[
 // ---------- copy a figure on a grid ----------
 {id:'p2-copy-grid-figure',family:'read:p2-001',from:[48839,13044],title:'Copy a figure onto a square grid',objective:'Find each corner of a figure on a grid by counting steps, then draw the same figure on a blank grid.',skillIds:[COPY],
  make:m=>{
   const cols=6,rows=5,v=m.variant(4),name=m.r.pick(NAMES);
   let kind:string,pts:Pt[];
   if(v===0){kind='a triangle';const w=m.r.int(3,5),h=m.r.int(2,4),a=m.r.int(0,w);pts=[[0,0],[w,0],[a,h]];}
   else if(v===1){kind='a house shape';const w=m.r.pick([2,4]),h=m.r.int(1,2),up=m.r.int(1,2);pts=[[0,0],[w,0],[w,h],[w/2,h+up],[0,h]];}
   else if(v===2){kind='an L shape';const w=m.r.int(3,5),h=m.r.int(3,4),t=m.r.int(1,2);pts=[[0,0],[w,0],[w,t],[t,t],[t,h],[0,h]];}
   else{kind='a diamond';const a=m.r.int(1,2);pts=[[a,0],[2*a,a],[a,2*a],[0,a]];}
   const wd=Math.max(...pts.map(p=>p[0])),ht=Math.max(...pts.map(p=>p[1])),ox=m.r.int(0,cols-wd),oy=m.r.int(0,rows-ht);
   const P=pts.map(p=>[p[0]+ox,p[1]+oy] as Pt),edges:GridSegment[]=P.map((p,i)=>[p,P[(i+1)%P.length]] as GridSegment);
   const q=m.ask({ask:'Copy the figure onto the blank grid.',answer:gridDrawingValue(edges),
    context:[`${name} drew ${kind} on a square grid. It has ${P.length} corners and ${P.length} straight sides.`,'Put every corner of your figure on the same grid point as the corner in the picture.'],
    clue:'Find each corner by counting the grid steps across and up. Then join the corners with straight lines.',
    start:`Start with the corner at the bottom left. Count how many steps across and how many steps up it is from the bottom left of the grid.`,
    steps:[['Find each corner of the figure by counting steps across and up.'],['Mark the same points on the blank grid.'],['Join the points in order with straight lines, and close the figure.']],
    extra:{gridDrawing:{kind:'copy-grid',columns:cols,rows,referenceSegments:edges}}});
   q.workedSteps![q.workedSteps!.length-1].picture={type:'grid-drawing',columns:cols,rows,segments:edges,caption:'The complete copied figure'};
   return q;
  }},
 // ---------- number pattern whose step grows ----------
 {id:'p2-growing-step-pattern',family:'read:p2-008',from:[40649,13919],title:'Number pattern whose step keeps growing',objective:'Find the differences between neighbouring numbers, see that they go up by the same amount each time, and carry the pattern on.',skillIds:[PAT],
  make:m=>{
   const v=m.variant(3),d0=m.r.int(2,8),s=m.r.int(1,4),first=v===2?m.r.int(2,9):m.r.int(20,300);
   const t:number[]=[first];for(let i=0;i<6;i++)t.push(t[i]+d0+s*i);
   const diff=(i:number)=>t[i+1]-t[i];
   if(v===2){
    const name=m.r.pick(NAMES),[verb,base,noun]=m.r.pick([['read','read','pages'],['collected','collect','stickers'],['folded','fold','paper cranes']]);
    const ans=t[4];
    return m.ask({ask:`How many ${noun} will ${name} ${base} on Friday?`,answer:ans,unit:noun,
     context:[`${name} ${verb} ${t[0]} ${noun} on Monday, ${t[1]} on Tuesday, ${t[2]} on Wednesday and ${t[3]} on Thursday.`,`Each day ${name} ${base}s more than the day before. The extra amount goes up by the same number each day.`],
     clue:'Find how many more is done each day. Then see how that extra amount changes.',start:`From Monday to Tuesday the amount goes up by ${diff(0)}. From Tuesday to Wednesday it goes up by ${diff(1)}.`,
     steps:[['Find how much it goes up each day.',`${diff(0)}, ${diff(1)}, ${diff(2)}`],['The extra amount goes up by the same number each time.',`${diff(1)} − ${diff(0)} = ${s}`],['The next step is ${diff(3)}. Add it to Thursday.',`${t[3]} + ${diff(3)} = ${ans}`]],
     slips:[sl(t[3]+diff(2),'the last step was used again','The steps are not the same. They keep getting bigger.'),sl(t[3]+diff(2)+2*s,'the step went up twice','The step goes up by one amount only, from one day to the next.')]});
   }
   const next=v===1,g=m.r.int(3,4),shownCount=next?5:6,ansIdx=next?5:g;
   const tokens=Array.from({length:shownCount},(_,i)=>!next&&i===g?'□':String(t[i]));
   const known=ansIdx-1;
   return m.ask({ask:next?'What number comes next?':'What number goes in the box?',answer:t[ansIdx],show:tokens.join(', ')+(next?', …':''),
    clue:'Find the difference between each pair of neighbouring numbers. Then look at how the differences change.',
    start:`The first two differences are ${diff(0)} and ${diff(1)}.`,
    steps:[['Find the difference between neighbouring numbers.',`${t[1]} − ${t[0]} = ${diff(0)}, ${t[2]} − ${t[1]} = ${diff(1)}`],['The differences go up by the same amount each time.',`${diff(1)} − ${diff(0)} = ${s}`],[`The next difference is ${diff(known)}. Add it to ${t[known]}.`,`${t[known]} + ${diff(known)} = ${t[ansIdx]}`]],
    slips:[sl(t[known]+diff(known-1),'the last difference was used again','The differences are not the same each time. They keep getting bigger.'),sl(t[known]+diff(known)+s,'the difference went up one step too many',`Check which difference goes between ${t[known]} and the number you want.`)]});
  }},
 // ---------- count triangles or rectangles ----------
 {id:'p2-count-all-shapes-figure',family:'read:p2-013',from:[82662,78126],title:'Count all the triangles or rectangles in a figure',objective:'Count the small shapes in a figure and the bigger ones made by joining neighbouring pieces.',skillIds:[PLANE],
  make:m=>{
   const v=m.variant(3);
   if(v===0){
    const k=m.r.int(2,4),gaps=Array.from({length:k},()=>m.r.int(1,3)),xs=gaps.reduce<number[]>((a,g)=>[...a,a[a.length-1]+g],[0]),total=xs[xs.length-1],h=m.r.int(2,4),apexX=m.r.int(0,total);
    const apex:Pt=[apexX,h],items:FigureItem[]=[seg([0,0],[total,0]),seg([0,0],apex),seg([total,0],apex),...xs.slice(1,-1).map(x=>seg([x,0],apex))];
    const ans=k*(k+1)/2;
    return m.ask({ask:'How many triangles are there in the figure altogether?',answer:ans,unit:'triangles',
     picture:figure(`A triangle. Its top corner is joined by straight lines to ${k-1} ${k===2?'point':'points'} on the bottom side. This cuts it into ${k} thin triangles.`,items),
     clue:'Count the small triangles first. Then count the bigger triangles made by joining small ones that touch.',start:`There are ${k} small triangles. Now look for triangles made of 2 small ones side by side.`,
     steps:[['Count the small triangles.',`${k}`],...Array.from({length:k-1},(_,i):[string,string]=>[`Count triangles made of ${i+2} small ones side by side.`,`${k-1-i}`]),['Add them all.',`${Array.from({length:k},(_,i)=>k-i).join(' + ')} = ${ans}`]],
     slips:[sl(k,'only the small triangles were counted','The big triangles made of 2 or more small ones count too.'),sl(ans-1,'the whole big triangle was not counted','The whole figure is a triangle too.')]});
   }
   const rowsN=v===1?1:2,n=v===1?m.r.int(3,5):m.r.int(2,3),w=m.r.int(2,3),hh=m.r.int(1,2);
   const items:FigureItem[]=[];
   for(let i=0;i<=n;i++)items.push(seg([i*w,0],[i*w,rowsN*hh]));
   for(let j=0;j<=rowsN;j++)items.push(seg([0,j*hh],[n*w,j*hh]));
   const tn=n*(n+1)/2,ans=v===1?tn:3*tn;
   return m.ask({ask:'How many rectangles are there in the figure altogether?',answer:ans,unit:'rectangles',
    picture:figure(v===1?`A long rectangle cut into ${n} equal small rectangles in one row.`:`A rectangle cut into 2 rows of ${n} equal small rectangles. There are ${2*n} small rectangles.`,items),
    clue:'Count the small rectangles first. Then count the bigger ones made by joining small ones that touch.',start:v===1?`There are ${n} small rectangles in a row. Now look for rectangles made of 2 small ones side by side.`:`Count the rectangles in the top row alone, then the bottom row alone, then those that use both rows.`,
    steps:v===1?[['Count the small rectangles.',`${n}`],...Array.from({length:n-1},(_,i):[string,string]=>[`Count rectangles made of ${i+2} small ones side by side.`,`${n-1-i}`]),['Add them all.',`${Array.from({length:n},(_,i)=>n-i).join(' + ')} = ${ans}`]]:[['Count the rectangles in the top row alone, joining 1, 2 or more neighbours.',`${Array.from({length:n},(_,i)=>n-i).join(' + ')} = ${tn}`],['The bottom row has the same number.',`${tn}`],['Count the rectangles that use both rows. There are the same number again.',`${tn}`],['Add the three counts.',`${tn} + ${tn} + ${tn} = ${ans}`]],
    slips:v===1?[sl(n,'only the small rectangles were counted','Rectangles made of 2 or more small ones count too.'),sl(ans-1,'the whole long rectangle was not counted','The whole figure is a rectangle too.')]:[sl(2*n,'only the small rectangles were counted','Rectangles made of 2 or more small ones count too.'),sl(2*tn,'rectangles that use both rows were left out','Some rectangles are tall enough to use both rows. Count them too.')]});
  }},
 // ---------- name the shaded face ----------
 {id:'p2-shaded-face-shape',family:'read:p2-021',from:[15688],title:'Name the shape of a shaded face',objective:'Look at the flat shaded face of a solid and name its true shape, even though the drawing slants it.',skillIds:[SOLID],
  make:m=>{
   const v=m.variant(4);
   const items:FigureItem[]=[];
   if(v===3){
    const r=m.r.int(2,4),h=m.r.int(3,6),ry=r*0.35,ell=(cy:number,from:number,to:number)=>Array.from({length:19},(_,i)=>{const a=(from+(to-from)*i/18)*Math.PI/180;return [r*Math.cos(a),cy+ry*Math.sin(a)] as Pt;});
    items.push({k:'line',p:[[-r,h],[-r,0],...ell(0,180,360),[r,h]]},{k:'poly',p:ell(h,0,360).slice(0,18),fill:'shade'});
    return m.choose({ask:'What is the shape of the shaded face?',answer:'circle',context:['The solid is a cylinder. One flat face is shaded.'],
     picture:figure('A cylinder standing upright. Its top face is shaded.',items),
     clue:'A flat face is the shape you would get by pressing it on paper and drawing round it.',start:'The top of a cylinder is flat. Think of the lid of a tin.',
     steps:[['The shaded face is the flat top of the cylinder. A drawing makes it look like a squashed circle.'],['Pressed on paper, it would make a round shape with no corners.','circle']],
     slips:[sl('rectangle','the curved side was thought of','A rectangle has 4 straight sides. The shaded top has no straight sides.'),sl('square','the face was called a square','A square has 4 corners. The shaded top has no corners.')]},['rectangle','square','triangle']);
   }
   const d0=m.r.int(2,6);
   const face=m.r.pick(['front','top','right'] as const),idx=face==='front'?[0,1]:face==='top'?[0,2]:[1,2],rest=[0,1,2].find(i=>!idx.includes(i))!;
   const dims:[number,number,number]=[d0,d0,d0];
   if(v!==0){const o=m.r.pick([2,3,4,5,6,7,8].filter(x=>x!==d0));if(v===2){dims[rest]=o;}else{dims[idx[1]]=o;dims[rest]=m.r.int(2,8);}}
   const pairOf=(x:number[])=>[x[idx[0]],x[idx[1]]];
   const [w,h,d]=dims,[p1,p2]=pairOf(dims),square=p1===p2;
   const dx=0.4*d,dy=0.3*d,A:Pt=[0,0],B:Pt=[w,0],C:Pt=[w,h],D:Pt=[0,h],A2:Pt=[dx,dy],B2:Pt=[w+dx,dy],C2:Pt=[w+dx,h+dy],D2:Pt=[dx,h+dy];
   const faces:Record<string,Pt[]>={front:[A,B,C,D],top:[D,C,C2,D2],right:[B,B2,C2,C]};
   for(const f of ['front','top','right'])if(f!==face)items.push({k:'poly',p:faces[f]});
   items.push({k:'poly',p:faces[face],fill:'shade'},seg(A,A2),seg(A2,B2),seg(A2,D2));
   (items[items.length-3] as {dash?:boolean}).dash=true;(items[items.length-2] as {dash?:boolean}).dash=true;(items[items.length-1] as {dash?:boolean}).dash=true;
   const centre:Pt=[(w+dx)/2,(h+dy)/2];
   const edge=(a:Pt,b:Pt,t:string):FigureItem=>{const nx=-(b[1]-a[1]),ny=b[0]-a[0],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,inside=nx*(centre[0]-mx)+ny*(centre[1]-my)>0;return {k:'side',a,b,t,flip:inside};};
   const labelled:[Pt,Pt,number][]=face==='front'?[[A,B,w],[A,D,h]]:face==='top'?[[D2,C2,w],[C,C2,d]]:[[B2,C2,h],[B,B2,d]];
   labelled.forEach(([a,b,len])=>items.push(edge(a,b,`${len} cm`)));
   const where=face==='front'?'front':face==='top'?'top':'right-hand';
   const name=v===0?'cube':'cuboid',answer=square?'square':'rectangle';
   const wrong=square?['circle','triangle']:['square','circle','triangle'];
   return m.choose({ask:'What is the shape of the shaded face?',answer,context:[`The solid is a ${name}. One flat face is shaded.`],
    picture:figure(`A ${name} with its ${where} face shaded. Two edges of the shaded face measure ${p1} cm and ${p2} cm.`,items),
    clue:'Look at the lengths of the two sides of the shaded face. The drawing slants the face, but the lengths tell you its real shape.',start:`The shaded face has sides of ${p1} cm and ${p2} cm. Are they equal?`,
    steps:square?[[`The two sides of the shaded face are ${p1} cm and ${p2} cm. They are equal.`],['A flat face with 4 corners and 4 equal sides is a square.','square']]:[[`The two sides of the shaded face are ${p1} cm and ${p2} cm. They are not equal.`],['A flat face with 4 corners and sides of two different lengths is a rectangle.','rectangle']],
    slips:square?[sl('circle','the slanted drawing was thought round','The face has 4 straight sides and 4 corners. It is not round.')]:[sl('square','the face was called a square',`The sides are ${p1} cm and ${p2} cm, so they are not all equal.`)]},wrong);
  }},
 // ---------- snaking number grid ----------
 {id:'p2-snaking-number-grid',family:'read:p2-025',from:[13955,39058],title:'Number in a row and column of a snaking grid',objective:'See that the rows of a number pattern switch direction, then carry it on to find the number in a given row and column.',skillIds:[PAT],
  make:m=>{
   const w=m.r.int(3,5),start=m.r.int(100,300),shown=4,row=m.r.int(5,9),col=m.r.int(0,w-1),L='ABCDE'[col];
   const rowVals=(r:number)=>{const base=start+(r-1)*w,asc=Array.from({length:w},(_,i)=>base+i);return r%2===1?asc:asc.slice().reverse();};
   const ans=rowVals(row)[col],base0=start+(row-1)*w,wrongDir=row%2===1?base0+(w-1-col):base0+col;
   const head=['',...Array.from({length:w},(_,i)=>'ABCDE'[i])];
   const rows=Array.from({length:shown},(_,i)=>[`Row ${i+1}`,...rowVals(i+1).map(String)]);
   const written=Array.from({length:row-shown},(_,i)=>`Row ${shown+1+i}: ${rowVals(shown+1+i).join(' ')}`).join('; ');
   return m.ask({ask:`Which number will be in Row ${row}, Column ${L}?`,answer:ans,
    picture:table('A number pattern in rows and columns',head,rows),
    clue:'Look at which way each row goes. Each row carries on from the end of the row before.',start:`Row 1 ends with ${start+w-1}. The next number, ${start+w}, goes at the end of Row 2, because Row 2 goes the other way.`,
    steps:[['Odd rows go left to right. Even rows go right to left. Each row carries on from the row before.'],['Write the next rows.',written],[`Read Column ${L} in Row ${row}.`,String(ans)]],
    slips:[sl(wrongDir,'the row was read in the wrong direction','Check which way this row goes. Rows take turns.')]});
  }},
 // ---------- constant step daily total ----------
 {id:'p2-daily-increase-total',family:'read:p2-026',from:[54371,33859],title:'Total of an amount that grows by the same number each day',objective:'Write down the amount for each day when it goes up by the same number, then add them for the days asked.',skillIds:[AS],
  make:m=>{
   const name=m.r.pick(NAMES),a=m.r.int(4,20),d=m.r.int(2,5),n=m.r.int(5,7);
   const [verb,base,noun]=m.r.pick([['skipped','skip','times'],['did','do','sit-ups'],['read','read','pages'],['drew','draw','pictures']]);
   const day=(i:number)=>a+d*i,total=Array.from({length:n},(_,i)=>day(i)).reduce((x,y)=>x+y,0);
   return m.ask({ask:`How many ${noun} did ${name} ${base} altogether in ${n} days?`,answer:total,unit:noun,
    context:[`${name} ${verb} ${day(0)} ${noun} on the ${ORD[0]} day, ${day(1)} on the ${ORD[1]} day and ${day(2)} on the ${ORD[2]} day.`,`Each day ${name} did the same number more ${noun} than the day before.`],
    clue:'Find how many more is done each day. Write the amount for every day, then add.',start:`From the first day to the second day, the amount goes up by ${d}.`,
    steps:[['Find how much more each day.',`${day(1)} − ${day(0)} = ${d}`],['Write the amount for each day.',Array.from({length:n},(_,i)=>day(i)).join(', ')],['Add the amounts for all the days.',`${Array.from({length:n},(_,i)=>day(i)).join(' + ')} = ${total}`]],
    slips:[sl(n*a,'the first day was used for every day','The amount goes up each day. Write the amount for every day.'),sl(total-day(n-1),'the last day was left out',`Add the amounts for all ${n} days.`)]});
  }},
 // ---------- wrong item in a repeating pattern ----------
 {id:'p2-wrong-shape-in-pattern',family:'read:p2-027',from:[8369,2514],title:'Find the shape that breaks a repeating pattern',objective:'Find the repeating group of shapes, spot the one place where it breaks, and say which shape should be there.',skillIds:[SHP],
  make:m=>{
   const v=m.variant(2),u=m.r.pick([2,3]),pool=m.r.shuffle(Object.keys(GLYPH)),unit=pool.slice(0,u),len=u*3+m.r.int(0,u-1);
   const good=Array.from({length:len},(_,i)=>unit[i%u]);
   const pos=m.r.int(u,len-1),wrongGlyph=m.r.pick(pool.filter(g=>g!==good[pos])),items=good.slice();items[pos]=wrongGlyph;
   const say=unit.map(g=>GLYPH[g]).join(', ');
   const base={context:[`${m.r.pick(NAMES)} made a row of shapes with a repeating pattern. One shape in the row is wrong.`],picture:{type:'pattern' as const,items},
    clue:'Find the group of shapes that repeats. Then look for the place where the row does not match it.',start:`The row begins with ${items.slice(0,u).map(g=>GLYPH[g]).join(', ')}. That group repeats.`};
   const steps:[string,string?][]=[[`The group that repeats is ${say}.`],[`Check each shape against the group. Shape ${pos+1} does not match.`,`shape ${pos+1}: ${GLYPH[wrongGlyph]} should be ${GLYPH[good[pos]]}`]];
   if(v===0)return m.ask({ask:'Counting from the left, which place has the wrong shape?',answer:pos+1,...base,steps,
    slips:[sl(pos,'the count started from 0','Count the first shape as 1.'),sl(pos+2,'one place too far','Check the count again from the left. The first shape is 1.')]});
   return m.choose({ask:'Which shape should be in the place of the wrong shape?',answer:GLYPH[good[pos]],...base,steps,
    slips:[sl(GLYPH[wrongGlyph],'the wrong shape itself was chosen','That is the shape that is wrong. Find which shape the pattern needs there.')]},pool.filter(g=>g!==good[pos]).map(g=>GLYPH[g]));
  }},
 // ---------- solids with and without corners ----------
 {id:'p2-solids-with-corners',family:'read:p2-036',from:[15712],title:'Which solids have corners',objective:'Decide which solids have corners and which do not, including the tip of a cone.',skillIds:[SOLID],
  make:m=>{
   const v=m.variant(4),rule='In this question, the tip of a cone counts as a corner.',withC=['cube','cuboid','cone'],withoutC=['cylinder','sphere'];
   const steps=(t:string):[string,string?][]=>[['Think about each solid. A cube and a cuboid have 8 corners and a cone has 1 corner at its tip. A cylinder and a sphere have no corners.'],[t]];
   if(v===0){
    const a=m.r.pick(withoutC);
    return m.choose({ask:'Which solid does not have corners?',answer:a,context:[rule],clue:'A corner is a point where flat faces or edges meet. Think about each solid.',start:'A cube has corners. Check the other solids one by one.',steps:steps(`The solid with no corners is the ${a}.`),
     slips:[sl('cone','the tip of the cone was ignored','The tip of the cone counts as a corner in this question.')]},withC);
   }
   if(v===1){
    const pair=m.r.pick([['cube','cuboid'],['cube','cone'],['cuboid','cone']]),mixes=withC.flatMap(a=>withoutC.map(b=>[a,b])),wrongs=m.r.shuffle(mixes).slice(0,3);
    return m.choose({ask:'Which two solids both have corners?',answer:`${pair[0]} and ${pair[1]}`,context:[rule],clue:'A corner is a point where flat faces or edges meet. Check both solids in each choice.',start:'Check whether a sphere and a cylinder have any corners.',steps:steps(`The ${pair[0]} and the ${pair[1]} both have corners.`)},wrongs.map(p=>`${p[0]} and ${p[1]}`));
   }
   if(v===2){
    const n=m.r.int(4,5),list=m.until(()=>m.r.shuffle(Object.keys(SOLIDS)).slice(0,n),l=>{const c=l.filter(x=>SOLIDS[x]).length;return c>=1&&c<=n-1;}),c=list.filter(x=>SOLIDS[x]).length;
    return m.ask({ask:'How many of these solids have corners?',show:list.join(', '),answer:c,unit:'solids',context:[rule],clue:'A corner is a point where flat faces or edges meet. Check the solids one by one.',start:`Look at the first solid, the ${list[0]}. Does it have corners?`,
     steps:[['Think about each solid. A cube, a cuboid and a cone have corners. A cylinder and a sphere do not.'],['Count the solids in the list that have corners.',`${list.filter(x=>SOLIDS[x]).join(', ')} = ${c}`]],
     slips:[sl(n-c,'the solids without corners were counted','Count the solids that do have corners.')]});
   }
   const grp=m.r.pick([true,false]),pool=grp?withC:withoutC,k=grp?m.r.int(2,3):2,pick=m.r.shuffle(pool).slice(0,k),names=pick.length===3?`${pick[0]}, ${pick[1]} and ${pick[2]}`:`${pick[0]} and ${pick[1]}`;
   return m.choose({ask:`Fill in the blank with the right words: These solids ______ corners.`,show:`${names}`,answer:grp?'have':'do not have',context:[rule],clue:'A corner is a point where flat faces or edges meet. Check each solid in the list.',start:`Think about the ${pick[0]}. Does it have corners?`,steps:steps(`The ${names} ${grp?'all have':'do not have'} corners.`)},[grp?'do not have':'have']);
  }},
 // ---------- which figure uses a given number of sticks ----------
 {id:'p2-which-figure-sticks',family:'read:p2-038',from:[75590],title:'Which figure uses a given number of sticks',objective:'Count the sticks in the first figures, find the constant increase, and keep adding it to see which figure uses a given total.',skillIds:[PAT],
  make:m=>{
   const v=m.variant(3),name=m.r.pick(NAMES);
   const spec=v===0?{label:'Each figure is a row of squares. Figure 1 has 1 square, Figure 2 has 2 squares and Figure 3 has 3 squares.',per:3,first:4,nlo:5,nhi:8}:v===1?{label:'Each figure is a row of triangles. Figure 1 has 1 triangle, Figure 2 has 2 triangles and Figure 3 has 3 triangles.',per:2,first:3,nlo:5,nhi:9}:{label:'Each figure is 2 rows of squares. Each row has as many squares as the figure number.',per:5,first:7,nlo:4,nhi:6};
   const n=m.r.int(spec.nlo,spec.nhi),sticks=(k:number)=>spec.per*(k-1)+spec.first,T=sticks(n);
   const items:FigureItem[]=[];let x0=0;
   const widths:number[]=[];
   for(let k=1;k<=3;k++){
    let wd:number;
    if(v===0){for(let i=0;i<=k;i++)items.push(seg([x0+i,0],[x0+i,1]));for(const y of [0,1])for(let i=0;i<k;i++)items.push(seg([x0+i,y],[x0+i+1,y]));wd=k;}
    else if(v===1){const P=Array.from({length:k+2},(_,i)=>[x0+i*0.5,(i%2)*0.87] as Pt);for(let i=0;i<=k;i++)items.push(seg(P[i],P[i+1]));for(let i=0;i<k;i++)items.push(seg(P[i],P[i+2]));wd=(k+1)/2;}
    else{for(let i=0;i<=k;i++)for(const y of [0,1])items.push(seg([x0+i,y],[x0+i,y+1]));for(const y of [0,1,2])for(let i=0;i<k;i++)items.push(seg([x0+i,y],[x0+i+1,y]));wd=k;}
    items.push({k:'text',at:[x0+wd/2,-0.6],t:`Figure ${k}`});widths.push(wd);x0+=wd+1.5;
   }
   const step=spec.per,list=Array.from({length:n-3},(_,i)=>`Figure ${i+4} = ${sticks(i+4)}`).join(', ');
   return m.ask({ask:`Which figure uses ${T} sticks?`,answer:n,
    context:[`${name} makes a pattern with sticks. It goes on in the same way.`],picture:figure(`Figures 1, 2 and 3 of a pattern made with sticks. ${spec.label}`,items),
    clue:'Count the sticks in each figure. Find how many more sticks each new figure needs.',start:'Count the sticks in Figure 1. Then count the sticks in Figure 2 and see how many more it needs.',
    steps:[['Count the sticks in each figure.',`${sticks(1)}, ${sticks(2)}, ${sticks(3)}`],['Find how many more sticks each new figure needs.',`${sticks(2)} − ${sticks(1)} = ${step}`],['Keep adding the same number for the next figures until you reach the total.',list],[`${T} sticks are used by Figure ${n}.`,String(n)]],
    slips:[sl(n-1,'one figure was missed','Check the count again. Figure 3 uses '+sticks(3)+' sticks, so Figure 4 is the next one.'),sl(n+1,'went one figure too far','Check which figure has exactly '+T+' sticks.')]});
  }},
];
export default define(2,PATTERNS);
