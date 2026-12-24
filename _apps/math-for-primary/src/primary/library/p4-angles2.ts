import {define,type Maker,type Pattern} from './define';
import {figure,polar,type FigureItem,type Pt} from './figure';
import {NAMES,fraction,type Slip,type Step} from '../core/kit';

/** Angles: true statements about a figure, estimating angles and turns, and the turn of a clock hand. */
const s=(value:number|string,slip:string,say:string):Slip=>({value,slip,say});

type Fact={kind:string;yes:string;no:string;why:string};
const BIG='greater than a right angle',SMALL='smaller than a right angle';
const size=(name:string,deg:number,wrong:number):Fact=>({kind:`size ${name}`,yes:`${name} is ${deg}°.`,no:`${name} is ${wrong}°.`,why:`${name} = ${deg}°`});
const kindOf=(name:string,deg:number):Fact=>({kind:`kind ${name}`,yes:`${name} is ${deg>90?BIG:SMALL}.`,no:`${name} is ${deg>90?SMALL:BIG}.`,why:`${name} = ${deg}°, which is ${deg>90?BIG:SMALL}`});
const sum=(a:string,b:string,total:number,wrong:number):Fact=>({kind:`sum ${a} ${b}`,yes:`${a} and ${b} add up to ${total}°.`,no:`${a} and ${b} add up to ${wrong}°.`,why:`${a} and ${b} make ${total}°`});

const statements=(m:Maker)=>{
 const v=m.variant(2),findFalse=m.r.int(0,2)===0;
 let items:FigureItem[],context:string[],label:string,facts:Fact[],start:string,first:Step;
 const R=5,O:Pt=[0,0];
 const ray=(deg:number,len=R):FigureItem=>({k:'line',p:[O,polar(O,len,deg)]});
 const tag=(t:string,deg:number,r=R+.5):FigureItem=>({k:'text',at:polar(O,r,deg),t});
 if(v===0){
  const d=m.r.pick([20,25,30,35,40,50,55,60,65,70]);
  items=[{k:'line',p:[[-R,0],[R,0]]},ray(90),ray(d),{k:'angle',at:O,a:[-R,0],b:[0,R],right:true},{k:'angle',at:O,a:[R,0],b:polar(O,R,d),t:`${d}°`},
   tag('A',180),tag('B',0),tag('C',90),tag('D',d),{k:'text',at:O,t:'O',dy:-14}];
  context=['AOB is a straight line. ∠AOC is a right angle.',`∠BOD is ${d}°.`];
  label=`A straight line AOB. A line OC makes a right angle with OA. A line OD lies between OC and OB, and angle BOD is ${d} degrees.`;
  facts=[size('∠COD',90-d,d===45?50:d),size('∠AOD',180-d,90+d),kindOf('∠AOD',180-d),kindOf('∠BOD',d),sum('∠COD','∠BOD',90,180),sum('∠AOD','∠BOD',180,90),
   {kind:'equal',yes:'∠AOC is equal to ∠BOC.',no:'∠AOD is equal to ∠BOD.',why:'∠AOC and ∠BOC are both right angles'}];
  start=`AOB is straight, so it measures 180°. ∠BOC is the other right angle.`;
  first=['Find the angles that are not given.',`∠COD = 90° − ${d}° = ${90-d}°, ∠AOD = 180° − ${d}° = ${180-d}°`];
 }else{
  const [a,c]=m.until(()=>[5*m.r.int(4,9),5*m.r.int(4,9)],([x,y])=>x!==y&&90-x-y>=20),g=90-a-c;
  items=[ray(90),ray(0),ray(90-a),ray(c),{k:'angle',at:O,a:[0,R],b:[R,0],right:true},{k:'angle',at:O,a:[0,R],b:polar(O,R,90-a),t:`${a}°`},{k:'angle',at:O,a:[R,0],b:polar(O,R,c),t:`${c}°`},
   tag('A',90),tag('C',0),tag('D',90-a),tag('E',c),{k:'text',at:O,t:'B',dy:-14,dx:-8}];
  context=['∠ABC is a right angle.',`∠ABD is ${a}° and ∠EBC is ${c}°.`];
  label=`A right angle ABC with two lines BD and BE inside it, in that order from BA. Angle ABD is ${a} degrees and angle EBC is ${c} degrees.`;
  facts=[size('∠DBE',g,90-a),size('∠ABE',90-c,90+c),size('∠DBC',90-a,180-a),kindOf('∠DBC',90-a),
   sum('∠ABD','∠DBC',90,180),sum('∠ABE','∠EBC',90,180),
   {kind:'compare',yes:a>c?'∠ABD is greater than ∠EBC.':'∠EBC is greater than ∠ABD.',no:'∠ABD is equal to ∠EBC.',why:`${a}° and ${c}° are different`}];
  start=`The three small angles make the right angle, which is 90°.`;
  first=['Find the angle between BD and BE.',`∠DBE = 90° − ${a}° − ${c}° = ${g}°`];
 }
 const picked=m.r.shuffle(facts).filter((f,i,all)=>all.findIndex(o=>o.kind.split(' ').pop()===f.kind.split(' ').pop())===i).slice(0,4);
 const odd=picked[0],answer=findFalse?odd.no:odd.yes,others=picked.slice(1).map(f=>findFalse?f.yes:f.no);
 return m.choose({ask:`Which statement is ${findFalse?'false':'true'}?`,answer,context,picture:figure(label,items),
  clue:'Work out the angles you do not know first. Then check the statements one at a time.',start,
  steps:[first,['Check each statement with these sizes.',odd.why],[`So this statement is ${findFalse?'false':'true'}.`,answer]],
  slips:others.map(o=>s(o,findFalse?'a true statement was chosen':'a false statement was chosen',findFalse?'That one is true. Look for the statement that does not fit the angles.':'Check that one again with the sizes of the angles.'))},others);
};

/** One angle with its vertex at `at`, opened `deg` anticlockwise from direction `turn`. */
const opening=(at:Pt,deg:number,turn:number,len:number,t?:string):FigureItem[]=>{
 const a=polar(at,len,turn),b=polar(at,len,turn+deg);
 return [{k:'line',p:[a,at,b]},{k:'dot',at},{k:'angle',at,a,b,...(t?{t}:{}),...(deg>180?{reflex:true}:{})}];
};
const estimate=(m:Maker)=>{
 const v=m.variant(3);
 if(v===0){
  const a=m.r.pick([25,30,35,45,55,60,65,115,120,125,135,145,150,155]),turn=m.r.int(0,11)*30;
  const wrong=m.until(()=>m.r.shuffle([20,45,70,90,110,135,160,180]).reduce<number[]>((have,d)=>have.length<3&&[a,...have].every(x=>Math.abs(x-d)>=35)?[...have,d]:have,[]),w=>w.length===3);
  const range=a<90?'smaller than a right angle':'greater than a right angle but smaller than two right angles';
  return m.choose({ask:'Which is the best estimate of the marked angle?',answer:`${a}°`,
   picture:figure(`An angle drawn with two straight arms. Its opening is ${a<45?'less than half a right angle':a<90?'between half a right angle and a right angle':a<135?'a little more than a right angle':'much more than a right angle, but not a straight line'}.`,opening([0,0],a,turn,4)),
   clue:'Compare the opening with a right angle (90°) and with a straight line (180°).',start:'First decide whether the opening is smaller or greater than a right angle.',
   steps:[['Compare with a right angle and a straight line.',`The angle is ${range}.`],['Compare it with half a right angle too.',a<45?'less than 45°':a<90?'between 45° and 90°':a<135?'between 90° and 135°':'between 135° and 180°'],['Pick the closest estimate.',`${a}°`]],
   slips:[s(`${180-a}°`,'the other scale idea was used',`Is the opening ${a<90?'smaller':'greater'} than a square corner? Check that first.`),s('90°','a right angle was chosen','This opening is clearly not a square corner.')]},wrong.map(x=>`${x}°`));
 }
 if(v===1){
  const names=['p','q','r','s'],sizes=m.until(()=>m.r.shuffle([20,35,50,65,80,100,115,130,145,160]).reduce<number[]>((have,d)=>have.length<4&&have.every(x=>Math.abs(x-d)>=30)?[...have,d]:have,[]),x=>x.length===4);
  const i=m.r.int(0,3),target=sizes[i],at:Pt[]=[[0,9],[11,9],[0,0],[11,0]];
  const items=sizes.flatMap((d,j)=>opening(at[j],d,m.r.pick([0,15,30]),4,names[j]));
  const order=sizes.map((d,j)=>[d,names[j]] as const).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
  return m.choose({ask:`Which angle is closest to ${target}°?`,answer:`∠${names[i]}`,
   picture:figure(`Four angles marked p, q, r and s. From the smallest opening to the widest they are ${order.join(', ')}.`,items),
   clue:'Picture a right angle (90°) and use it to judge how wide each angle is.',start:`Is ${target}° smaller or greater than a right angle? Keep only the angles that match.`,
   steps:[['Decide how wide the angle must be.',`${target}° is ${target<90?'smaller':'greater'} than 90°`],['Put the four angles in order of opening.',order.map(n=>`∠${n}`).join(', ')],['Pick the one with that opening.',`∠${names[i]}`]],
   slips:[]},names.filter((_,j)=>j!==i).map(n=>`∠${n}`));
 }
 const q=m.r.int(0,3),a=90*q+5*m.r.int(5,13),who=m.r.pick(NAMES);
 const bounds=['between 0 and 1/4 of a turn','between 1/4 and 1/2 of a turn','between 1/2 and 3/4 of a turn','between 3/4 of a turn and 1 whole turn'];
 const P=polar([0,0],4,0),Q=polar([0,0],4,a);
 return m.choose({ask:`How big is the turn made by ${who}'s pointer?`,answer:bounds[q],
  context:[`${who} turns a pointer anticlockwise from OA to OB, less than one whole turn. The curved mark shows the turn.`],
  picture:figure(`A pointer turns anticlockwise about O from OA to OB. It passes ${q} of the quarter turn positions and stops before the next one.`,[
   {k:'line',p:[P,[0,0],Q]},{k:'dot',at:[0,0]},{k:'angle',at:[0,0],a:P,b:Q,...(a>180?{reflex:true}:{})},
   {k:'text',at:P,t:'A',dx:12},{k:'text',at:Q,t:'B',dx:14*Math.cos(a*Math.PI/180),dy:14*Math.sin(a*Math.PI/180)},{k:'text',at:[0,0],t:'O',dx:-10,dy:-12}]),
  clue:'A quarter turn is a right angle. Count how many whole quarter turns fit inside the turn.',start:'Imagine a square corner at OA. Then imagine a straight line, then three quarters.',
  steps:[['Mark the quarter turns from OA.','1/4 turn, 1/2 turn, 3/4 turn'],['Count the quarter turns that the pointer passes.',`${q} passed`],['Name the two fractions around OB.',bounds[q]]],
  slips:[s(bounds[3-q],'the turn was followed the wrong way round','Follow the curved mark from OA, going anticlockwise.')]},bounds.filter((_,j)=>j!==q));
};

const clockTurn=(m:Maker)=>{
 const v=m.variant(3),name=m.r.pick(NAMES),ap=m.r.pick(['a.m.','p.m.']);
 let ask:string,part:number,whole:number,context:string[],count:Step,hand:string,unit:string;
 if(v<2){
  const h=m.r.int(1,9),mins=5*m.r.int(v===0?1:2,11),from=v===0?5*m.r.int(0,Math.floor((55-mins)/5)):5*m.r.int(Math.ceil((65-mins)/5),11),end=from+mins;
  const t=(x:number)=>`${h+Math.floor(x/60)}.${String(x%60).padStart(2,'0')} ${ap}`;
  part=mins;whole=60;hand='minute';unit='minutes';
  context=[`${name} watches a clock from ${t(from)} to ${t(end)}.`];
  count=['Find the time that passed.',v===0?`${end%60||60} − ${from} = ${mins} minutes`:`${60-from} + ${end-60} = ${mins} minutes`];
  ask='What fraction of a complete turn does the minute hand make? Give your answer in its simplest form.';
 }else{
  const start=m.r.int(1,9),hours=m.r.int(1,11),end=start+hours,past=end>12;
  part=hours;whole=12;hand='hour';unit='hours';
  context=[`${name} looks at a clock at ${start} a.m. and again at ${past?end-12:end} ${end>=12?'p.m.':'a.m.'} on the same day.`];
  if(end===12)context=[`${name} looks at a clock at ${start} a.m. and again at 12 noon on the same day.`];
  count=['Find the time that passed.',past?`${12-start} + ${end-12} = ${hours} hours`:`${end} − ${start} = ${hours} hours`];
  ask='What fraction of a complete turn does the hour hand make between these times? Give your answer in its simplest form.';
 }
 const answer=fraction(part,whole);
 return m.ask({ask,answer,context,extra:{requireSimplified:true},
  clue:`The ${hand} hand makes one complete turn in ${whole} ${unit}.`,start:`First find how many ${unit} pass. Write that number over ${whole}.`,
  steps:[count,[`A complete turn takes ${whole} ${unit}.`,`${part}/${whole}`],['Write the fraction in its simplest form.',`${part}/${whole} = ${answer}`]],
  slips:[s(fraction(whole-part,whole),'the part of the turn still left was given','That is the part the hand has not turned. Use the time that passed.'),
   v<2?s(fraction(part,100),'an hour was taken as 100 minutes','1 hour has 60 minutes, so put the minutes over 60.'):s(fraction(part,24),'a day of 24 hours was used','The hour hand goes all the way round in 12 hours.')]});
};

const PATTERNS:Pattern[]=[
 {id:'p4-angle-statements',family:'read:p4-023',from:[30055,87548],title:'Which statement about the angles is right?',objective:'Work out angles from a right angle or a straight line, then test statements about them.',skillIds:['P4.S.ANGLE.01'],make:statements},
 {id:'p4-angle-estimate',family:'read:p4-024',from:[115213,71868],title:'Estimate the size of an angle or turn',objective:'Compare an opening with quarter turns to estimate how big an angle or turn is.',skillIds:['P4.S.ANGLE.02','P4.S.ANGLE.01'],make:estimate},
 {id:'p4-clock-turn-fraction',family:'read:p4-060',from:[91214,55407],title:'Fraction of a turn made by a clock hand',objective:'Write the time that passed as a fraction of one complete turn of a clock hand.',skillIds:['P4.S.FRAC.03','P3.S.TIME.02'],make:clockTurn},
];
export default define(4,PATTERNS);
