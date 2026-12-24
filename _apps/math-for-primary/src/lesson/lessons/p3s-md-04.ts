import {box,line,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Long division. The idea: share the biggest blocks first; open what is left into the next size and share again.
 * What children get wrong: leaving out the 0 when a place cannot give everyone one (618 ÷ 6 = 103, not 13).
 * Left of the board: the blocks. Right: the written steps, one for one.
 */
type Size=0|1|2;
const HUE=['green','blue','yellow'] as const;
/** A hundred is ten rods side by side, so opening it is just pulling them apart. */
const block=(id:string,size:Size,x:number,y:number):Picture=>size===0?Array.from({length:10},(_,i)=>box(`${id}-${i}`,x+i*.9+.45,y+4.5,.72,9,'green',undefined,{flat:true,r:.1}))
 :size===1?[box(id,x+.8,y+4.5,1.6,9,'blue',undefined,{flat:true,r:.3})]:[box(id,x+1.1,y+1.1,2.2,2.2,'yellow',undefined,{flat:true,line:true,r:.3})];
/** The moment `f` of sharing n among k: 0 start, then for each place "share" (odd) and "write what is left, open it" (even). */
function long(n:number,k:number,f:number):Picture{
 const d=String(n).padStart(3,'0').split('').map(Number),held:string[][]=[[],[],[]],trays:string[][][]=Array.from({length:k},()=>[[],[],[]]);
 d.forEach((v,p)=>{for(let i=0;i<v;i++)held[p].push(p===0?'h'+i:p===1?'t'+i:'o'+i);});
 const DX=[125,137,149],row=(i:number)=>34+i*10.4,q:[number,number][]=[],rows:{y:number;end:number;t:string;rule?:boolean}[]=[];
 let rest=0,r=0,step=0,started=false;
 for(let p=0;p<3;p++){const value=rest*10+d[p],give=Math.floor(value/k);
  if(++step>f)break;
  for(let t=0;t<k;t++)trays[t][p].push(...held[p].splice(0,give));
  if(give||started){q.push([p,give]);if(give){rows.push({y:row(r),end:p,t:String(give*k),rule:true});r++;}}
  started=started||give>0;rest=value-give*k;
  if(++step>f)break;
  if(p<2){const open=held[p].splice(0);for(const id of open)for(let i=0;i<10;i++)held[p+1].push(p===0?`${id}-${i}`:`${id}o${i}`);
   const next=String(rest*10+d[p+1]);
   if(started){if(give||!rows.length||rows.at(-1)!.rule)rows.push({y:row(r),end:p+1,t:rest?next:String(d[p+1])});else rows[rows.length-1]={y:rows.at(-1)!.y,end:p+1,t:next};if(Math.floor((rest*10+d[p+1])/k))r++;}}
  else rows.push({y:row(r),end:2,t:String(rest)});}
 const out:Picture=[];
 // The pile still to share.
 held[0].forEach((id,i)=>out.push(...block(id,0,3+i*10.6,3)));
 held[1].forEach((id,i)=>out.push(...block(id,1,3+(i%34)*2.75,16)));
 held[2].forEach((id,i)=>out.push(...block(id,2,3+(i%32)*2.95,29+Math.floor(i/32)*3)));
 // One tray for each friend.
 const w=98/k;
 for(let t=0;t<k;t++){const left=1+w*t,mid=left+w/2,[h,te,o]=trays[t];out.push(box('tray'+t,mid,66,w-1.4,46,'pale',undefined,{flat:true,line:true,r:3}));
  h.forEach((id,i)=>{const per=w>22?2:1,in_=Math.min(per,h.length);out.push(...block(id,0,mid-(in_*10-1)/2+(i%per)*10,45+Math.floor(i/per)*10));});
  const under=45+Math.ceil(h.length/(w>22?2:1))*10+1;
  te.forEach((id,i)=>out.push(...block(id,1,mid-(Math.min(5,te.length)*2.4-.8)/2+(i%5)*2.4,(h.length?under:45)+Math.floor(i/5)*10)));
  const low=(h.length?under:45)+Math.ceil(te.length/5)*10+1;
  o.forEach((id,i)=>{const per=w>15?4:3;out.push(...block(id,2,mid-(Math.min(per,o.length)*3-.8)/2+(i%per)*3,low+Math.floor(i/per)*3));});}
 // The written steps.
 out.push(line('wall',101,3,101,87,'grey',{w:.6}),text('by',110,22,String(k),11),line('br1',116,13.5,116,25,'ink',{w:1}),line('br2',116,13.5,156,13.5,'ink',{w:1}));
 d.forEach((v,p)=>out.push(text('d'+p,DX[p],22,String(v),11,HUE[p]==='yellow'?'orange':HUE[p])));
 q.forEach(([p,v])=>out.push(text('q'+p,DX[p],10.5,String(v),11)));
 rows.forEach((x,i)=>{const s=[...x.t];s.forEach((c,j)=>{const col=x.end-s.length+1+j;out.push(text(`w${i}_${col}`,DX[col],x.y+1,c,9));});if(x.rule)out.push(line('u'+i,DX[x.end-s.length+1]-5,x.y+3.4,DX[x.end]+4,x.y+3.4,'ink',{w:.7}));});
 return out;}
const slide=(n:number,k:number)=>(v:number):Picture=>long(n,k,v);
/** Six hundreds to be handed out by finger. */
const hand:Picture=[...Array.from({length:6},(_,i)=>box('h'+i,15+i*26,18,20,20,'green','100',{size:8,ink:'white',r:2})),...[0,1,2].map(i=>box('z'+i,28+i*52,62,48,40,'pale','',{flat:true,line:true}))];
const handed:Picture=[...[0,1,2].map(i=>box('z'+i,28+i*52,62,48,40,'pale','',{flat:true,line:true})),...Array.from({length:6},(_,i)=>box('h'+i,17+Math.floor(i/2)*52+(i%2)*22,62,20,20,'green','100',{size:8,ink:'white',r:2})),text('s',80,22,'6 hundreds ÷ 3 = 2 hundreds',11)];
const note=(p:Picture,t:string):Picture=>[...p.filter(s=>!s.id.startsWith('tray')&&!/^[hto]\d/.test(s.id)),text('note',50,48,t,11)];
const lesson:FlowLesson={
 can:'divide a 3-digit number by a 1-digit number, one place at a time, even when a place gives 0',
 beats:[
  {k:'drag',say:'Give each of 3 friends the same number of hundreds.',pic:hand,move:['h0','h1','h2','h3','h4','h5'],into:{z0:2,z1:2,z2:2},wrong:'Fair means every box holds the same number.',then:handed,after:'6 hundreds shared by 3 is 2 hundreds each.',hint:'One each, then one each again.'},
  {k:'slide',say:'Share 732 among 3. Slide, biggest blocks first.',min:0,max:6,start:0,goal:6,pic:slide(732,3),off:()=>'Keep going until nothing is left to share.',after:'What is left opens into smaller blocks. Each friend gets 244.',hint:'Slide all the way.'},
  {k:'slide',say:'Share 618 among 6. Watch the tens.',min:0,max:6,start:0,goal:6,pic:slide(618,6),off:()=>'Keep going to the ones.',after:'1 ten cannot go round 6 friends. Write 0, then open it.',hint:'Slide all the way.'},
  {k:'tap',say:'612 ÷ 3. The answer has a 0. Tap that column.',pic:long(612,3,0),hit:['d0','d1','d2'],ok:['d1'],wrong:{d0:'6 hundreds give each friend 2.',d2:'Those are ones. Which place cannot go round 3 friends?'},then:long(612,3,6),after:'1 ten cannot go to 3 friends, so the answer is 204.',hint:'Look for a tens digit smaller than 3.'},
  {k:'choose',story:'Siti works out 824 ÷ 4 and writes 26.',say:'What went wrong?',pic:long(824,4,0),options:[{t:'She left out the 0 for tens',ok:true},{t:'She should share the ones first',why:'Start with the biggest place, so leftovers can be opened.'},{t:'Nothing, 26 is right',why:'4 lots of 26 is only 104, not 824.'}],then:long(824,4,6),after:'2 tens cannot go to 4 friends. The answer is 206.',hint:'Can 2 tens be shared by 4?'},
  {k:'type',say:'One hundred each is shared. How many tens are left to share?',pic:long(852,6,1),answer:'25',wrong:{'5':'The 2 hundreds left over can open into tens too.','7':'Each hundred left is 10 tens, not 1.','20':'There are 5 tens waiting as well.'},then:long(852,6,2),after:'2 hundreds open into 20 tens. With 5 tens, that is 25.',hint:'2 hundreds are how many tens?'},
  {k:'type',say:'Now finish it. 852 ÷ 6 = ?',pic:long(852,6,2),answer:'142',wrong:{'140':'The ones still need sharing.','14':'Hundreds, tens and ones each give a digit.','141':'1 ten opens into 10 ones. Add the 2 ones.'},then:long(852,6,6),after:'4 tens each, 1 ten opens, 12 ones give 2 each.',hint:'25 tens among 6 first.'},
  {k:'choose',say:'348 ÷ 6. Only 3 hundreds for 6 friends. What now?',pic:long(348,6,0),options:[{t:'Open them into tens',ok:true},{t:'Stop, it cannot be done',why:'A hundred can be swapped for smaller blocks.'},{t:'Start with the ones instead',why:'The hundreds still need sharing. Think of what a hundred is made of.'}],then:long(348,6,2),after:'3 hundreds and 4 tens make 34 tens.',hint:'What can a hundred turn into?'},
  {k:'type',say:'Now 34 tens and 8 ones. 348 ÷ 6 = ?',pic:long(348,6,2),answer:'58',wrong:{'508':'No friend gets a hundred, and the 5 is tens.','50':'4 tens and 8 ones are still waiting.','54':'4 tens are left. Open them and share all 48 ones.'},then:long(348,6,6),after:'5 tens each, then 48 ones give 8 each: 58.',hint:'5 sixes are 30.'},
  {k:'many',say:'Tap every one with 0 tens in its answer.',cards:['408 ÷ 4','936 ÷ 3','545 ÷ 5','684 ÷ 2','721 ÷ 7'],ok:[0,2,4],wrong:{1:'3 tens go to 3 friends: 1 ten each.',3:'8 tens go to 2 friends: 4 tens each.'},after:'When the tens cannot go round, write 0.',hint:'Compare the tens digit with the number you divide by.'},
  {k:'choose',say:'852 ÷ 6 = 142. How can you check it?',pic:long(852,6,6),options:[{t:'142 × 6',ok:true},{t:'852 × 6',why:'That would be far bigger. Put the 6 shares back together.'},{t:'142 + 6',why:'There are 6 shares of 142, not 6 more.'}],then:note(long(852,6,6),'142 × 6 = 852'),after:'6 shares of 142 make 852 again.',hint:'Put all the shares back.'},
  {k:'type',story:'4 hawker stalls share 816 satay sticks equally.',say:'How many sticks does each stall get?',pic:long(816,4,0),answer:'204',wrong:{'24':'The tens give each stall nothing. Show that with a digit.','240':'The 0 belongs in the tens place, not at the end.','812':'Sharing means divide, not take away.'},then:long(816,4,6),after:'2 hundreds, 0 tens and 4 ones: 204 sticks.',hint:'Start with the 8 hundreds.'},
 ],
 film:{scenes:[
  {say:'Three classes share four hundred and thirty-five stickers. How many does each class get?',pic:long(435,3,0)},
  {say:'Biggest blocks first. One hundred for each class, and one hundred left over.',pic:long(435,3,0),then:long(435,3,1)},
  {say:'What can we do with that last hundred?',pic:long(435,3,1),ask:{options:['Open it into tens','Throw it away'],ok:0,no:{1:'Those are a hundred real stickers. Someone should get them.'}}},
  {say:'Open it into ten tens. Now there are thirteen tens.',pic:long(435,3,1),then:long(435,3,2)},
  {say:'Four tens for each class. One ten is left.',pic:long(435,3,2),then:long(435,3,3)},
  {say:'Open that ten. Fifteen ones, so five each.',pic:long(435,3,4),then:long(435,3,5)},
  {say:'Every class gets one hundred and forty-five.',pic:long(435,3,5),then:long(435,3,6)},
  {say:'Now six hundred and twenty-four, shared by six. One hundred each. Look at the tens.',pic:long(624,6,0),then:long(624,6,2)},
  {say:'Only two tens for six classes. What goes in the tens place?',pic:long(624,6,2),ask:{options:['Zero','Nothing at all'],ok:0,no:{1:'With nothing there, one hundred and four would look like fourteen.'}}},
  {say:'Write zero. Open the tens into ones. The answer is one hundred and four.',pic:long(624,6,2),then:long(624,6,6)},
  {say:'Remember: biggest place first, and after that every place gets a digit.',pic:long(435,3,6),then:long(624,6,6)},
 ]},
};
export default lesson;
