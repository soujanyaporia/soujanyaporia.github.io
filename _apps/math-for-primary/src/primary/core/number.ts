import type {Proof,Question} from '../generate';
import {addNoCarry,addSteps,build,calc,cap,count,divideSteps,expand,gcd,lcm,money,multiplySteps,NAMES,num,pickOne,plain,spot,subtractSmallest,subtractSteps,two,type Ctx,type Slip,type Spec,type Step} from './kit';

const LIMIT=[0,100,1000,10000,100000,10000000,10000000];
const placeName=(p:number)=>({1:'ones',10:'tens',100:'hundreds',1000:'thousands',10000:'ten thousands',100000:'hundred thousands',1000000:'millions'} as Record<number,string>)[p];
const oneOf=(p:number)=>placeName(p).replace(/s$/,'');

export function counting(c:Ctx):Question{
 const a=c.r.int(3,20);
 return build(c,{ask:'How many fireflies are in the forest?',answer:a,picture:{type:'counters',count:a},proof:a,
  clue:'Count each firefly once. Try making a group of ten.',start:'Tap each firefly as you say its number, so none is counted twice.',
  steps:[],slips:[{value:a-1,slip:'missed one firefly',say:'That is one too few. Tap each firefly as you count, so none is missed.'},{value:a+1,slip:'counted one firefly twice',say:'That is one too many. Tap each firefly as you count, so none is counted twice.'}],
  // The recorded counting walkthrough is matched by this exact sentence.
  extra:{explanation:`There are ${a} fireflies.`,workedSteps:undefined}});
}

export function place(c:Ctx):Question{
 const {r,g,form}=c,max=LIMIT[g],places=g===1?[10,1]:g===2?[100,10,1]:g===3?[1000,100,10,1]:g===4?[10000,1000,100,10,1]:[1000000,100000,10000,1000,100];
 const n=r.int(g===1?12:Math.floor(max/10),max-1),place=r.pick(places),digit=Math.floor(n/place)%10,parts=expand(n);
 const names=(m:number)=>String(m).split('').map((d,i,all)=>[Number(d),10**(all.length-1-i)] as const);
 if(form==='reverse'||form==='story'){
  const said=names(n).filter(([d])=>d).map(([d,p])=>`${count(d,oneOf(p),placeName(p))}`);
  return build(c,{ask:'Which number is this?',show:said.join('  +  '),answer:n,proof:parts.reduce<Proof>((s,v)=>calc('+',s,v),0),
   clue:'Give every place a digit. A place with nothing in it still needs a 0.',start:`Start from the left. The greatest place here is ${placeName(names(n)[0][1])}.`,
   steps:[['Write the value of each part.',parts.map(num).join(' + ')],...(String(n).includes('0')?[['Some places have none, so write 0 to hold them.'] as Step]:[]),['Put the parts together.',`${parts.length>1?parts.map(num).join(' + ')+' = ':''}${num(n)}`]],
   slips:String(n).includes('0')?[{value:Number(String(n).replaceAll('0','')),slip:'left out the zero',say:'A place is missing. Which place has none? Write 0 there so the other digits keep their places.'}]:[]});
 }
 if(form==='stretch'&&g>=2){
  const unit=r.pick(g===2?[10]:g<=4?[10,100]:[1000,10000]),total=r.int(g===2?11:12,g===2?99:g===3?99:999)*unit;
  return build(c,{ask:`How many ${placeName(unit)} are there in ${num(total)} altogether?`,answer:total/unit,proof:calc('/',total,unit),
   clue:'Regroup the larger places too, not just the one digit you can see.',start:`1 ${oneOf(unit*10)} is the same as 10 ${placeName(unit)}.`,
   steps:[[`We are making groups of ${num(unit)}.`],['Divide the whole number into those groups.',`${num(total)} ÷ ${num(unit)} = ${num(total/unit)}`]],
   slips:[{value:(total/unit)%10,slip:`only read the ${placeName(unit)} digit`,say:`That is just the digit in the ${placeName(unit)} place. The larger places are made of ${placeName(unit)} too.`}]});
 }
 return spot(c,{ask:`What is the value of the digit in the ${placeName(place)} place?`,show:num(n),answer:digit*place,proof:calc('*',digit,place),
  clue:'A digit’s value depends on its place: digit × place.',start:`Count places from the right to find the ${placeName(place)} digit. It is ${digit}.`,
  steps:[[`The digit in the ${placeName(place)} place is ${digit}.`],[`${digit?`It stands for ${count(digit,oneOf(place),placeName(place))}.`:'A 0 means there are none in this place.'}`,`${digit} × ${num(place)} = ${num(digit*place)}`]],
  slips:[{value:digit,slip:'gave the digit, not its value',say:`${digit} is the digit. Its value is how much it is worth in the ${placeName(place)} place.`},...(place>1?[{value:digit*place/10,slip:'read the value one place too small',say:'That is ten times too small. Count the places again from the right.'}]:[]),{value:digit*place*10,slip:'read the value one place too large',say:'That is ten times too large. Count the places again from the right.'}]});
}

/** Two numbers that agree in their first digits, so the comparison has to be made place by place. */
function near(c:Ctx,max:number):[number,number]{
 const {r}=c,a=r.int(Math.max(11,Math.floor(max/10)),max-1);
 if(r.chance(.12))return [a,a];
 const s=String(a).split('');
 if(r.chance(.35)&&s.length>1){const i=r.int(0,s.length-2);if(s[i]!==s[i+1]){const t=[...s];[t[i],t[i+1]]=[t[i+1],t[i]];if(t[0]!=='0')return [a,Number(t.join(''))];}}
 const i=r.int(0,s.length-1),d=r.pick(['0','1','2','3','4','5','6','7','8','9'].filter(x=>x!==s[i]&&!(i===0&&x==='0'))),t=[...s];t[i]=d;return [a,Number(t.join(''))];
}
function firstDifference(a:number,b:number){
 const x=String(a),y=String(b);if(x.length!==y.length)return `${num(Math.max(a,b))} has more digits, so it is greater.`;
 const i=[...x].findIndex((d,k)=>d!==y[k]);if(i<0)return 'Every digit matches, so the numbers are equal.';
 return `The ${placeName(10**(x.length-1-i))} are the first digits that differ: ${x[i]} and ${y[i]}.`;
}
export function compare(c:Ctx):Question{
 const {r,g,f,form}=c,max=f?100000:LIMIT[g],[a,b]=near(c,max),sign=a>b?'>':a<b?'<':'=';
 if(form==='stretch'){
  const ds=r.shuffle([1,2,3,4,5,6,7,8,9]).slice(0,Math.min(5,Math.max(2,g===1?2:g+1))),big=r.chance(.5),sorted=[...ds].sort((x,y)=>big?y-x:x-y),answer=Number(sorted.join(''));
  return build(c,{ask:`Use each digit once. What is the ${big?'greatest':'smallest'} number you can make?`,show:ds.join('    '),answer,proof:sorted.reduce<Proof>((s,d)=>calc('+',calc('*',s,10),d),0),
   clue:'The first place matters most. Decide which digit belongs there, then the next place.',start:`Put the ${big?'greatest':'smallest'} digit, ${sorted[0]}, in the first place.`,
   steps:[[`The first digit is worth the most, so choose the ${big?'greatest':'smallest'}: ${sorted[0]}.`],['Choose from the digits left for each next place.',sorted.join(', ')],['Read the number.',num(answer)]],
   slips:[{value:Number([...sorted].reverse().join('')),slip:`made the ${big?'smallest':'greatest'} number instead`,say:`That is the ${big?'smallest':'greatest'} number. Read the question once more.`}]});
 }
 if((form==='story'||form==='reverse')&&a!==b){
  const [x,y]=two(r),more=r.chance(.5),who=(a>b)===more?x:y;
  return pickOne(c,{ask:`Who has ${more?'more':'fewer'} points?`,context:[`${x} has ${num(a)} points.`,`${y} has ${num(b)} points.`],answer:who,
   clue:'Compare from the greatest place. The first digits that differ decide.',start:'Write one number under the other, with ones under ones.',
   steps:[[firstDifference(a,b)],['So we can compare the numbers.',`${num(a)} ${sign} ${num(b)}`],[`${who} has ${more?'more':'fewer'} points.`]],
   slips:[{value:who===x?y:x,slip:'',say:`Check which word the question uses: ${more?'more':'fewer'}. Then compare the greatest places.`}]},[x,y]);
 }
 return pickOne(c,{ask:'Which sign makes this true?',show:`${num(a)}  □  ${num(b)}`,answer:sign,
  clue:'Compare from the greatest place. The first digits that differ decide.',start:'Look at the first digit of each number. If they match, move one place to the right.',
  steps:[[firstDifference(a,b)],[a===b?'Use the equals sign.':'The open side of the sign faces the greater number.',`${num(a)} ${sign} ${num(b)}`]],
  slips:a===b?[]:[{value:a>b?'<':'>',slip:'',say:`Read your sign aloud: “${num(a)} is ${a>b?'less':'greater'} than ${num(b)}.” Is that true?`},{value:'=',slip:'',say:'Equal means exactly the same amount. Look for a digit that is different.'}]},['<','>','=']);
}
export function order(c:Ctx):Question{
 const {r,g,form}=c,max=LIMIT[g],down=form==='reverse'||form==='stretch',base=r.int(1,g===1?6:9)*max/10,close=form!=='core';
 const pool=new Set<number>();while(pool.size<4)pool.add(close?Math.min(max-1,base+r.int(0,Math.max(12,max/10-1))):r.int(1,max));
 const values=[...pool].sort((a,b)=>down?b-a:a-b),list=values.map(String);
 let mixedUp=r.shuffle(list);if(mixedUp.join()===list.join())mixedUp=[...list].reverse();
 return build(c,{ask:`Put the numbers in order. Start with the ${down?'greatest':'smallest'}.`,answer:list.join(','),
  clue:`Find the ${down?'greatest':'smallest'} number first. Compare the greatest places before the smaller ones.`,start:`Look for the ${down?'greatest':'smallest'} number and place it first. Then look again at the numbers left.`,
  steps:[['Compare the greatest places first.'],['When those digits match, compare the next place to the right.'],[`Now they are in order.`,values.map(num).join(down?' > ':' < ')]],
  slips:[{value:[...list].reverse().join(','),slip:'',say:`Your numbers are in order, but they go the other way. Start with the ${down?'greatest':'smallest'}.`}],extra:{order:mixedUp}});
}
export function pattern(c:Ctx):Question{
 const {r,g,form}=c,step=r.pick(g===1?[1,2,5,10]:[2,3,4,5,10,20,50,100]),down=form==='reverse'||form==='stretch'&&r.chance(.5),low=r.int(1,g===1?Math.max(1,99-step*5):Math.min(900,1000-step*5));
 const values=Array.from({length:5},(_,i)=>low+step*i);if(down)values.reverse();
 if(form==='spot'){const right=`${down?'Take away':'Add'} ${step} each time`,near=step===1?2:step-1;return pickOne(c,{ask:'What is the rule for this pattern?',show:values.map(num).join('  →  '),answer:right,clue:'Look at two numbers side by side. How do you get from one to the next?',start:`Go from ${num(values[0])} to ${num(values[1])}.`,steps:[['Find the change between two neighbours.',`${num(Math.max(values[0],values[1]))} − ${num(Math.min(values[0],values[1]))} = ${step}`],['Check the next pair. The change is the same.',`${num(values[1])} ${down?'−':'+'} ${step} = ${num(values[2])}`]],slips:[{value:`${down?'Add':'Take away'} ${step} each time`,slip:'',say:'The size of the change is right. Are the numbers going up or down?'}]},[`${down?'Add':'Take away'} ${step} each time`,`${down?'Take away':'Add'} ${near} each time`,`${down?'Take away':'Add'} ${step*2} each time`]);}
 const hide=form==='stretch'?r.int(1,3):form==='story'?0:4,answer=values[hide],sign=down?'−':'+';
 const s:Spec={ask:'What is the missing number in this pattern?',show:values.map((v,i)=>i===hide?'?':num(v)).join('  →  '),answer,proof:calc(down?'-':'+',values[0],calc('*',hide,step)),
  clue:'Find how much the numbers change each time. Use two numbers that sit side by side.',start:hide===4||hide===0?`Look at ${num(values[1])} and ${num(values[2])}. What is the change?`:`Find two numbers next to each other that you can both see.`,
  steps:[[`The numbers ${down?'go down':'go up'} by ${step} each time.`,`${num(values[hide<=1?2:0])} ${sign} ${step} = ${num(values[hide<=1?3:1])}`],hide===0?[`Work backwards from ${num(values[1])}.`,`${num(values[1])} ${down?'+':'−'} ${step} = ${num(answer)}`]:['Use the same change for the gap.',`${num(values[hide-1])} ${sign} ${step} = ${num(answer)}`]],
  slips:[{value:answer+(down?-step:step),slip:'jumped one step too far',say:'That is one jump too far along the pattern.'},{value:hide===0?values[1]+1:values[hide-1]+(down?-1:1),slip:'changed by 1 only',say:`The pattern does not change by 1. Compare two neighbours again.`}]};
 return build(c,s);
}
const SUFFIX=(n:number)=>`${n}${n===1?'st':n===2?'nd':n===3?'rd':'th'}`,ORDINALS=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
export function ordinal(c:Ctx):Question{
 const {r,form,index}=c;
 if(form==='core'&&index%2===0){const n=r.int(1,10);return pickOne(c,{ask:`Which short form means “${ORDINALS[n-1]}”?`,answer:SUFFIX(n),clue:'Most positions end in “th”. First, second and third are special.',start:`Which number do you hear in “${ORDINALS[n-1]}”?`,
  steps:[[`“${cap(ORDINALS[n-1])}” is position number ${n}.`],[`We write it as ${SUFFIX(n)}.`]]},r.shuffle(ORDINALS.map((_,i)=>SUFFIX(i+1))));}
 const line=r.shuffle(NAMES).slice(0,6),back=form==='reverse'||form==='stretch',n=r.int(2,5),at=back?line.length-n:n-1;
 const picture={type:'pattern' as const,items:line};
 if(form==='story'||form==='spot'){
  return build(c,{ask:`How many children are in front of ${line[at]}?`,context:['The children are in a queue. The first child is on the left.'],picture,answer:at,proof:calc('-',at+1,1),
   clue:'“In front” means nearer the start. Do not count the child who is named.',start:`Find ${line[at]}. Then look only to the left.`,
   steps:[[`${line[at]} is ${SUFFIX(at+1)} in the queue.`],[`The children before ${line[at]} are ${line.slice(0,at).join(', ')}.`],[`That is ${count(at,'child','children')}.`]],
   slips:[{value:at+1,slip:'counted the named child too',say:`You counted ${line[at]} as well. Count only the children in front.`},{value:line.length-at-1,slip:'counted the children behind',say:'Those children are behind. The front of the queue is on the left.'}]});
 }
 return pickOne(c,{ask:`Who is ${SUFFIX(n)} from the ${back?'back':'front'}?`,context:['The children are in a queue. The front is on the left.'],picture,answer:line[at],
  clue:back?'Start at the back and count towards the front.':'Start at the front and count one child at a time.',start:`The ${back?'last child, '+line.at(-1):'first child, '+line[0]}, is number 1.`,
  steps:[[`Start counting from the ${back?'back, on the right':'front, on the left'}.`],[(back?[...line].reverse():line).slice(0,n).map((x,i)=>`${SUFFIX(i+1)} ${x}`).join(', ')+'.']],
  slips:[{value:line[line.length-1-at],slip:'',say:`You counted from the other end. Start at the ${back?'back':'front'}.`}]},[line[line.length-1-at],...r.shuffle(line.filter(x=>x!==line[at]&&x!==line[line.length-1-at]))]);
}

/** Things worth counting in a Singapore day. */
const THINGS=['stickers','marbles','beads','shells','stamps','cards'];
const plus=(a:number,b:number,g:number):Step[]=>g===1&&a+b<=20?(a<10&&b<10&&a+b>10?[[`${Math.max(a,b)} needs ${10-Math.max(a,b)} more to make 10. Take it from the ${Math.min(a,b)}.`,`${Math.max(a,b)} + ${10-Math.max(a,b)} = 10`],[`Add the ${a+b-10} left over.`,`10 + ${a+b-10} = ${a+b}`]]:[[`Start at ${Math.max(a,b)}. Count on ${Math.min(a,b)}.`],['Say the last number.',`${a} + ${b} = ${a+b}`]]):addSteps(a,b);
const minus=(a:number,b:number,g:number):Step[]=>g===1&&a<=20?[[`Start with ${a}. Take away ${b}.`,`${a} − ${b} = ${a-b}`],['Check by putting them back.',`${a-b} + ${b} = ${a}`]]:subtractSteps(a,b);
const plusSlips=(a:number,b:number):Slip[]=>[...(addNoCarry(a,b)!==a+b?[{value:addNoCarry(a,b),slip:'forgot to add the regrouped ten',say:'One place made ten or more. Carry that extra 1 into the next place.'}]:[]),{value:Math.abs(a-b),slip:'took away instead of adding',say:'You found the difference. Here the two amounts are joined together.'},{value:a+b-1,slip:'stopped one short when counting on',say:'So close! It is one more than that. Count on again, starting after the first number.'}];
const minusSlips=(a:number,b:number):Slip[]=>[...(subtractSmallest(a,b)!==a-b?[{value:subtractSmallest(a,b),slip:'took the smaller digit from the larger digit in every place',say:'Look for a place where the top digit is too small. You need to exchange there, not swap the digits.'}]:[]),{value:a+b,slip:'added instead of taking away',say:'You joined the numbers. This question asks for the part that is left, or the difference.'},{value:a-b+1,slip:'counted the starting number as one jump',say:'So close! It is one less than that. Count each jump back, not the starting number.'}];

export function addSubtract(c:Ctx,sub:boolean):Question{
 const {r,g,f,p,form}=c;
 if(p==='three'){
  const parts=[r.int(1,6),r.int(1,6),r.int(1,6)],[a,b,d]=parts,total=a+b+d;
  return build(c,{ask:'How many counters are there in all three groups?',show:`${a} + ${b} + ${d} = ?`,answer:total,proof:calc('+',calc('+',a,b),d),picture:{type:'parts',parts},
   clue:`Join ${a} and ${b} first. Then add the last ${d}.`,start:`${a} and ${b} make ${a+b}. The last group is still waiting.`,steps:[],
   slips:[{value:a+b,slip:'left out the last group',say:`That is only the first two groups. Now add the last ${d}.`}],
   extra:{explanation:`First, ${a} + ${b} = ${a+b}. Then ${a+b} + ${d} = ${total}. All three groups are counted once.`,workedSteps:undefined}});
 }
 const cap_=g===1?(p==='large'?100:20):g===2||f?999:9999,floor=cap_===20?5:cap_===100?21:cap_/9|0,total=r.int(floor,cap_),a=r.int(Math.max(2,Math.floor(total*.15)),Math.max(2,Math.ceil(total*.85)-1)),b=total-a,[x,y]=two(r),thing=r.pick(THINGS);
 const small=g===1&&total<=20,picture=small?{type:'counters' as const,count:total,...(sub?{removed:a}:{parts:[a,b]})}:undefined;
 const askWord=sub?'Find the difference.':'Find the total.';
 if(form==='reverse'){
  const firstMissing=r.chance(.5);
  return sub?build(c,{ask:'Find the missing number.',show:firstMissing?`□ − ${num(a)} = ${num(b)}`:`${num(total)} − □ = ${num(b)}`,answer:firstMissing?total:a,proof:firstMissing?calc('+',a,b):calc('-',total,b),
    clue:firstMissing?'The missing number is the whole. Put the two parts back together.':'The missing number is the part taken away. Compare the whole with what is left.',start:firstMissing?`Something is left (${num(b)}) after ${num(a)} is taken away.`:`${num(total)} is the whole and ${num(b)} is left.`,
    steps:firstMissing?plus(b,a,g):minus(total,b,g),slips:firstMissing?[{value:Math.abs(b-a),slip:'took away again',say:'You took away again. The number you started with must be greater than both parts.'}]:[{value:total+b,slip:'added the whole and a part',say:'That is greater than the whole. The part taken away must be smaller than the whole.'}]})
   :build(c,{ask:'Find the missing number.',show:firstMissing?`□ + ${num(a)} = ${num(total)}`:`${num(a)} + □ = ${num(total)}`,answer:b,proof:calc('-',total,a),
    clue:'You know the whole and one part. Take the part away from the whole.',start:`The whole is ${num(total)}. One part is ${num(a)}.`,steps:minus(total,a,g),slips:[{value:total+a,slip:'added the whole and a part',say:`${num(total)} is already the total. The missing part must be smaller than it.`},...minusSlips(total,a)]});
 }
 if(form==='stretch'){
  const more=r.chance(.5);
  if(sub)return build(c,{ask:`How many ${more?'more':'fewer'} ${thing} does ${more?x:y} have than ${more?y:x}?`,context:[`${x} has ${num(total)} ${thing}.`,`${y} has ${num(a)} ${thing}.`],answer:b,proof:calc('-',total,a),
   clue:'To compare two amounts, find the gap between them.',start:`Line the two amounts up: ${num(total)} and ${num(a)}.`,steps:minus(total,a,g),slips:minusSlips(total,a)});
  const extra=r.int(2,small?6:Math.min(60,g===1?20:60)),start=small?r.int(4,8):b>1000?Math.floor(b/2):Math.min(b,g===1?30:400),both=start+start+extra;
  return build(c,{ask:`How many ${thing} do they have altogether?`,context:[`${x} has ${num(start)} ${thing}.`,`${y} has ${extra} more than ${x}.`],answer:both,proof:calc('+',start,calc('+',start,extra)),
   clue:'There are two steps. First find how many the other child has.',start:`${y} has ${num(start)} and ${extra} more.`,steps:[[`Find how many ${y} has.`,`${num(start)} + ${extra} = ${num(start+extra)}`],['Now add both children’s amounts.',`${num(start)} + ${num(start+extra)} = ${num(both)}`]],
   slips:[{value:start+extra,slip:`stopped after finding ${y}’s amount`,say:`That is how many ${y} has. Now add ${x}’s ${thing} too.`}]});
 }
 if(form==='story'){
  if(sub){const kind=r.int(0,1);return build(c,{ask:kind?`How many ${thing} are left?`:`How many of them are blue?`,context:kind?[`${x} has ${num(total)} ${thing}.`,`${x} gives ${y} ${num(a)} of them.`]:[`A box holds ${num(total)} ${thing}.`,`${num(a)} of them are red. The rest are blue.`],answer:b,proof:calc('-',total,a),
   clue:kind?'Start with the whole amount. Take away the part that leaves.':'Red and blue together make the whole box. Take away the part you know.',start:`The whole is ${num(total)}. One part is ${num(a)}.`,steps:minus(total,a,g),slips:minusSlips(total,a)});}
  const kind=r.int(0,1);return build(c,{ask:kind?`How many ${thing} does ${x} have now?`:`How many ${thing} are there altogether?`,context:kind?[`${x} has ${num(a)} ${thing}.`,`${y} gives ${x} ${num(b)} more.`]:[`One box has ${num(a)} ${thing}.`,`Another box has ${num(b)} ${thing}.`],answer:total,proof:calc('+',a,b),
   clue:kind?'The amount grows. Join the new part to what was there.':'Put the two parts together to make the whole.',start:`The two parts are ${num(a)} and ${num(b)}.`,steps:plus(a,b,g),slips:plusSlips(a,b)});
 }
 return spot(c,{ask:askWord,show:sub?`${num(total)} − ${num(a)} = ?`:`${num(a)} + ${num(b)} = ?`,answer:sub?b:total,proof:sub?calc('-',total,a):calc('+',a,b),...(picture?{picture}:{}),
  clue:small?(sub?'Take away the crossed-out part. Count what stays.':'Start with the bigger number and count on, or make a ten.'):sub?'Line up the places. Start with the ones and exchange when you need to.':'Line up the places. Start with the ones and regroup when you make ten.',
  start:small?(sub?`Start with ${total}. ${a} are crossed out.`:`Start at ${Math.max(a,b)}. Count on ${Math.min(a,b)} more.`):`Look at the ones first: ${sub?`${total%10} and ${a%10}`:`${a%10} + ${b%10}`}.`,
  steps:sub?minus(total,a,g):plus(a,b,g),slips:sub?minusSlips(total,a):plusSlips(a,b)});
}
export function bond(c:Ctx):Question{
 const {r,form,activity}=c,total=form==='core'&&activity.kind==='bond'?r.int(5,10):r.int(8,20),a=r.int(1,total-1),b=total-a,front=r.chance(.5);
 const steps:Step[]=[[`The whole is ${total}. One part is ${a}.`],[`Count on from ${a} to ${total}, or take ${a} away from ${total}.`,`${total} − ${a} = ${b}`],['Check that the parts make the whole.',`${a} + ${b} = ${total}`]];
 const slips:Slip[]=[{value:total+a,slip:'added the whole and the part',say:`${total} is the whole already. The missing part is smaller than ${total}.`},{value:b+1,slip:'counted one too many',say:'One too many. Check: do the two parts make the whole?'},{value:b-1,slip:'counted one too few',say:'One too few. Check: do the two parts make the whole?'}];
 if(form==='story'){const [x]=two(r);return build(c,{ask:'How many are inside the box?',context:[`${x} has ${total} toy cars.`,`${a} ${a===1?'is':'are'} on the table. The rest are in a box.`],answer:b,proof:calc('-',total,a),clue:'The cars on the table and in the box make the whole.',start:`The whole is ${total}. You can see ${a}.`,steps,slips});}
 if(form==='stretch'||form==='reverse'){
  const pairs=r.shuffle(Array.from({length:total-1},(_,i)=>i+1)).slice(0,3),bad=pairs.map(n=>`${n} and ${total-n+r.pick([-1,1,2])}`).filter(t=>!t.endsWith(' 0')),right=`${a} and ${b}`;
  return pickOne(c,{ask:`Which two parts make ${total}?`,answer:right,clue:'Two parts must join to make exactly the whole.',start:'Add each pair and see what whole it makes.',steps:[['Add the parts in each pair.'],['This pair makes the whole.',`${a} + ${b} = ${total}`]]},bad.length>1?bad:[...bad,`${total} and 1`,`${total} and 2`]);
 }
 return spot(c,{ask:'Find the missing part.',show:front?`${a} + □ = ${total}`:`□ + ${a} = ${total}`,answer:b,proof:calc('-',total,a),clue:'The two parts make the whole. Take away the part you know.',start:`Start at ${a}. How many more to reach ${total}?`,steps,slips});
}

const tables=(c:Ctx)=>c.r.pick(c.g===1?[2,3,4]:c.g===2?[2,3,4,5,10]:[3,4,6,7,8,9]);
const PACKS=[['plate','curry puff'],['tray','bun'],['bag','orange'],['box','crayon'],['shelf','book'],['packet','satay stick']] as const;
const packs=(n:number,w:string)=>count(n,w,w==='shelf'?'shelves':w==='box'?'boxes':w+'s');
export function groups(c:Ctx):Question{
 const {r,g,form}=c,n=g===1?r.int(2,5):tables(c),size=r.int(2,g===1?Math.min(8,Math.floor(40/n)):n===10?5:6),total=n*size,[pack,item]=r.pick(PACKS),picture={type:'counters' as const,count:total,group:size};
 const steps:Step[]=[[`Each group has ${size}. There are ${n} groups.`],['Add the same amount once for each group.',`${Array.from({length:n},()=>size).join(' + ')} = ${total}`],...(g>1?[['Write it as multiplication.',`${n} × ${size} = ${total}`] as Step]:[])];
 const slips:Slip[]=[{value:n+size,slip:'added the number of groups and the size of a group',say:`${n} is how many groups. ${size} is how many in each. Count ${size} once for every group.`},{value:total-size,slip:'missed one group',say:'One group is missing. Point to each group as you count.'}];
 if(form==='reverse')return build(c,{ask:`How many are in each group?`,context:[`There are ${total} altogether, in ${n} equal groups.`],picture,answer:size,proof:calc('/',total,n),clue:'Equal groups all have the same number. Look at just one group.',start:'Count the objects in one group.',steps:[['Every group is the same size.'],['Check that the groups make the total.',`${n} groups of ${size} make ${total}`]],slips:[{value:n,slip:'gave the number of groups',say:'That is how many groups there are. Count inside one group.'}]});
 if(form==='story')return build(c,{ask:`How many ${item}s are there altogether?`,context:[`There are ${packs(n,pack)}.`,`Each ${pack} has ${count(size,item)}.`],picture,answer:total,proof:calc('*',n,size),clue:'Count one group. Then count the same amount again for each group.',start:`Skip-count in ${size}s, ${n} times.`,steps,slips});
 if(form==='stretch'){const more=r.int(1,size===2?1:size-1);return build(c,{ask:`How many ${item}s are there now?`,context:[`There are ${packs(n,pack)} with ${count(size,item)} in each.`,`Then ${count(more,'more '+item)} ${more===1?'is':'are'} put on the table.`],answer:total+more,proof:calc('+',calc('*',n,size),more),clue:'Find the equal groups first. Then add the extra ones.',start:`First find ${n} groups of ${size}.`,steps:[...steps,['Add the extra ones.',`${total} + ${more} = ${total+more}`]],slips:[{value:total,slip:'forgot the extra ones',say:'You found the equal groups. Now add the extra ones.'}]});}
 return spot(c,{ask:`There are ${n} equal groups. How many stars altogether?`,picture,answer:total,proof:calc('*',n,size),clue:'Count one group. Then count the same amount again for each group.',start:`One group has ${size} stars. Skip-count in ${size}s.`,steps,slips});
}
export function share(c:Ctx):Question{
 const {r,g,form}=c,n=r.int(2,5),each=r.int(2,g===1?Math.floor(20/n):6),total=n*each,picture={type:'counters' as const,count:total},[x]=two(r);
 if(form==='story'||form==='stretch'||form==='reverse')return build(c,{ask:`How many bags does ${x} need?`,context:[`${x} has ${total} strawberries.`,`${x} puts ${each} strawberries into each bag.`],picture,answer:n,proof:calc('/',total,each),
  clue:'You know the size of each group. Find how many groups you can make.',start:`Take out ${each} at a time. Count the bags.`,steps:[[`Make groups of ${each} until all ${total} are used.`,Array.from({length:n},(_,i)=>each*(i+1)).join(', ')],[`That is ${n} groups.`,g===1?`${n} groups of ${each} make ${total}`:`${total} ÷ ${each} = ${n}`]],
  slips:[{value:total-each,slip:'took away only one bag',say:`You filled one bag. Keep filling bags of ${each} until none are left.`},{value:n+1,slip:'counted one bag too many',say:`Check: how many are ${n+1} bags of ${each}?`}]});
 return spot(c,{ask:`Share ${total} strawberries equally among ${n} friends. How many does each friend get?`,picture,answer:each,proof:calc('/',total,n),
  clue:'Give one to each friend, then go round again until none are left.',start:`One round uses ${n} strawberries.`,steps:[[`Each round gives one strawberry to all ${n} friends.`],[`${each} rounds use all ${total}.`,g===1?`${n} groups of ${each} make ${total}`:`${total} ÷ ${n} = ${each}`]],
  slips:[{value:total-n,slip:'took away one round only',say:'You shared out one round. Keep going until none are left.'},{value:n,slip:'gave the number of friends',say:'That is the number of friends. How many does each friend get?'},{value:each+1,slip:'gave each friend one too many',say:`Check: ${n} friends with ${each+1} each would need ${n*(each+1)}.`}]});
}
export function multiply(c:Ctx):Question{
 const {r,g,f,p,form}=c;let a=tables(c),b=r.int(2,10);
 if(p==='tables')a=r.pick([6,7,8,9]);
 else if(p==='powers'){a=r.int(12,999);b=r.pick([10,100,1000]);const zeros=String(b).length-1;
  if(form==='reverse')return build(c,{ask:'Find the missing number.',show:`□ × ${num(b)} = ${num(a*b)}`,answer:a,proof:calc('/',a*b,b),clue:`Undo the multiplication. Each digit moves ${count(zeros,'place')} to the right.`,start:`Divide ${num(a*b)} by ${num(b)}.`,steps:[['Undo × by dividing.',`${num(a*b)} ÷ ${num(b)} = ${num(a)}`],['Check.',`${num(a)} × ${num(b)} = ${num(a*b)}`]],slips:[{value:a*10,slip:'moved one place too few',say:'Ten times too large. Count the places again.'},{value:a/10,slip:'moved one place too many',say:'Ten times too small. Count the places again.'}]});
  return spot(c,{ask:'Find the product.',show:`${num(a)} × ${num(b)} = ?`,answer:a*b,proof:calc('*',a,b),clue:`Multiplying by ${num(b)} makes every digit worth ${num(b)} times as much.`,start:`Move each digit ${count(zeros,'place')} to the left.`,steps:[[`Every digit moves ${count(zeros,'place')} to the left. Zeros fill the empty places.`],['Write the product.',`${num(a)} × ${num(b)} = ${num(a*b)}`]],slips:[{value:a*b/10,slip:'moved the digits one place too few',say:`Ten times too small. ${num(b)} has ${count(zeros,'zero')}.`},{value:a*b*10,slip:'moved the digits one place too many',say:`Ten times too large. ${num(b)} has ${count(zeros,'zero')}.`}]});}
 else if(g===3){a=r.int(101,999);b=r.int(3,9);}
 else if(g===4){a=form==='core'?r.int(101,499):r.int(101,999);b=r.int(12,99);}
 else if(f){a=r.int(12,99);b=r.int(3,9);}
 const total=a*b,steps=multiplySteps(a,b),big=b>=10,[pack,item]=r.pick(PACKS);
 const slips:Slip[]=[...(big?[{value:a*Math.floor(b/10)+a*(b%10),slip:'forgot the 0 when multiplying by the tens',say:`The ${Math.floor(b/10)} in ${b} means ${Math.floor(b/10)*10}. That row should be ten times larger.`}]:a>12?[{value:expand(a).map(v=>Number(String(v*b/10**(String(v).length-1)).slice(-1))*10**(String(v).length-1)).reduce((s,n)=>s+n,0),slip:'forgot to add what was regrouped',say:'Add the regrouped amount after you multiply each place.'}]:[]),{value:a+b,slip:'added instead of multiplying',say:`You added. ${num(a)} × ${b} means ${b} groups of ${num(a)}.`},{value:a*(b-1),slip:'left out one group',say:`That is only ${count(b-1,'group')} of ${num(a)}. Add one more group.`},{value:a*(b+1),slip:'counted one group too many',say:`That is ${b+1} groups of ${num(a)}. Take one group away.`}];
 const clue=a<=12&&b<=12?'Use a times-table fact you know, then add or take away a group.':'Split a number by place value. Multiply each part, then add.',start=a<=12&&b<=12?(b>5?`You may know 5 × ${a} = ${5*a}. Build on from there.`:`Think of ${count(b,'group')} of ${a}.`):big?`Multiply ${num(a)} by ${b%10||Math.floor(b/10)*10} first.`:`Split ${num(a)} into ${expand(a).map(num).join(' + ')}.`;
 if(form==='reverse')return build(c,{ask:'Find the missing number.',show:`□ × ${b} = ${num(total)}`,answer:a,proof:calc('/',total,b),clue:'Undo the multiplication by dividing.',start:`How many groups of ${b} make ${num(total)}?`,steps:big?[['Undo × by dividing.',`${num(total)} ÷ ${b} = ${num(a)}`],['Check.',`${num(a)} × ${b} = ${num(total)}`]]:divideSteps(total,b),slips:[{value:total-b,slip:'subtracted instead of dividing',say:'You took away. To undo ×, use ÷.'},{value:a+1,slip:'found one group too many',say:`Check: ${num(a+1)} × ${b} = ${num((a+1)*b)}.`}]});
 if(form==='story')return build(c,{ask:`How many ${item}s are there altogether?`,context:[`A shop packs ${packs(b,pack)}.`,`Each ${pack} holds ${count(a,item)}.`],answer:total,proof:calc('*',b,a),clue,start,steps,slips});
 if(form==='stretch'){const gone=r.int(2,Math.min(a-1,50));return build(c,{ask:`How many ${item}s are left?`,context:[`A shop has ${packs(b,pack)} with ${count(a,item)} in each.`,`It sells ${count(gone,item)}.`],answer:total-gone,proof:calc('-',calc('*',a,b),gone),clue:'There are two steps. Find the total first, then take away what is sold.',start:`Find ${num(a)} × ${b}.`,steps:[...steps,[`Take away the ${gone} sold.`,`${num(total)} − ${gone} = ${num(total-gone)}`]],slips:[{value:total,slip:'stopped after the first step',say:'That is the total at the start. Now take away what is sold.'},{value:total+gone,slip:'added the amount sold',say:'Selling makes the total smaller.'}]});}
 return spot(c,{ask:'Find the product.',show:`${num(a)} × ${b} = ?`,answer:total,proof:calc('*',a,b),clue,start,steps,slips});
}
export function divide(c:Ctx):Question{
 const {r,g,f,form}=c,b=tables(c),q=r.int(g===2?2:f?4:12,g===2?10:f?Math.floor(99/b):g===3?Math.floor(999/b):Math.floor(9999/b)),a=b*q,[pack,item]=r.pick(PACKS),steps=divideSteps(a,b);
 const slips:Slip[]=[{value:a-b,slip:'subtracted instead of dividing',say:'You took away once. Division finds how many equal groups fit.'},...(String(q).includes('0')&&q>10?[{value:Number(String(q).replace('0','')),slip:'left out a 0 in the answer',say:`Check the size: ${b} × ${String(q).replace('0','')} is much smaller than ${num(a)}. A place needs a 0.`}]:[]),{value:q+1,slip:'counted one group too many',say:`Check by multiplying: ${num(q+1)} × ${b} = ${num((q+1)*b)}.`},{value:q-1,slip:'stopped one group early',say:`Check by multiplying: ${num(q-1)} × ${b} = ${num((q-1)*b)}. Is anything left?`}];
 const clue='Think of multiplication: what number of groups makes the total?',start=a<=b*10?`Skip-count in ${b}s until you reach ${a}.`:`Start with the greatest place. How many ${b}s fit into ${String(a).slice(0,Number(String(a)[0])>=b?1:2)}?`;
 if(form==='reverse')return build(c,{ask:'Find the missing number.',show:`${num(a)} ÷ □ = ${num(q)}`,answer:b,proof:calc('/',a,q),clue:'The missing number is the size of each group. Which number times the answer makes the total?',start:`Think: □ × ${num(q)} = ${num(a)}.`,steps:[['Turn it into multiplication.',`□ × ${num(q)} = ${num(a)}`],[`${b} works.`,`${b} × ${num(q)} = ${num(a)}`]],slips:[{value:a-q,slip:'subtracted',say:'You took away. Think of groups instead: □ groups of the answer make the total.'}]});
 if(form==='story')return build(c,{ask:`How many ${item}s go ${pack==='shelf'||pack==='plate'||pack==='tray'?'on':'into'} each ${pack}?`,context:[`${count(a,item)} are shared equally.`,`There are ${packs(b,pack)}.`],answer:q,proof:calc('/',a,b),clue,start,steps,slips});
 if(form==='stretch'){const extra=r.int(1,9)*b;return build(c,{ask:`How many ${item}s go ${pack==='shelf'||pack==='plate'||pack==='tray'?'on':'into'} each ${pack}?`,context:[`A baker has ${count(a,item)} and gets ${extra} more.`,`They are shared equally among ${packs(b,pack)}.`],answer:(a+extra)/b,proof:calc('/',calc('+',a,extra),b),clue:'There are two steps. Find the new total before you share.',start:`Add ${num(a)} and ${extra}.`,steps:[['Find the new total.',`${num(a)} + ${extra} = ${num(a+extra)}`],['Share it equally.',`${num(a+extra)} ÷ ${b} = ${num((a+extra)/b)}`]],slips:[{value:q,slip:'forgot the extra ones',say:`You shared the first ${num(a)}. Include the ${extra} more.`},{value:a+extra,slip:'stopped after the first step',say:'That is the new total. Now share it equally.'}]});}
 return spot(c,{ask:'Find the quotient.',show:`${num(a)} ÷ ${b} = ?`,answer:q,proof:calc('/',a,b),clue,start,steps,slips});
}
export function remainder(c:Ctx):Question{
 const {r,form}=c,b=r.int(3,9),q=r.int(3,form==='core'?12:30),rem=r.int(1,b-1),a=b*q+rem,steps:Step[]=[[`Find the largest multiple of ${b} that fits into ${a}.`,`${b} × ${q} = ${b*q}`],['Take it away to see what is left.',`${a} − ${b*q} = ${rem}`],[`${rem} is smaller than ${b}, so no more groups can be made.`]];
 if(form==='story')return build(c,{ask:'How many eggs are left over?',context:[`A stall packs ${a} eggs into boxes of ${b}.`,'It fills as many boxes as it can.'],answer:rem,proof:calc('-',a,calc('*',b,q)),clue:'Fill as many equal groups as you can. The remainder is what is left.',start:`Count in ${b}s and stop before you pass ${a}.`,steps,slips:[{value:q,slip:'gave the number of full boxes',say:'That is how many boxes are full. The question asks for the eggs left over.'}]});
 if(form==='stretch'||form==='reverse')return build(c,{ask:`What is the smallest number of boxes needed to pack every egg?`,context:[`There are ${a} eggs. Each box holds ${b}.`],answer:q+1,proof:calc('+',q,1),clue:'The eggs left over still need a box.',start:`${q} full boxes hold ${b*q} eggs.`,steps:[...steps.slice(0,2),['The eggs left over need one more box.',`${q} + 1 = ${q+1}`]],slips:[{value:q,slip:'left some eggs without a box',say:`${q} boxes hold only ${b*q} eggs. Where do the others go?`},{value:rem,slip:'gave the remainder',say:'That is how many eggs are left over. How many boxes are needed?'}]});
 return spot(c,{ask:`What is the remainder when ${a} is divided by ${b}?`,show:`${a} ÷ ${b}`,answer:rem,proof:calc('-',a,calc('*',b,q)),clue:'Fill as many equal groups as you can. The remainder is what is left.',start:`Count in ${b}s and stop before you pass ${a}.`,steps,slips:[{value:q,slip:'gave the quotient, not the remainder',say:`${q} is how many whole groups fit. The remainder is what is left over.`},{value:rem+b,slip:'stopped one group too early',say:`A remainder must be smaller than ${b}. One more group fits.`},{value:b-rem,slip:'went past the total',say:`You found how many more would fill the next group. Stop before you pass ${a}.`}]});
}
export function oddEven(c:Ctx):Question{
 const {r,form}=c,n=r.int(form==='core'?11:101,999),odd=n%2===1,word=odd?'Odd':'Even',last=n%10;
 if(form==='reverse'||form==='stretch'){const want=r.chance(.5),pool=r.shuffle(Array.from({length:60},()=>r.int(100,999)).filter((v,i,all)=>all.indexOf(v)===i)),good=pool.find(v=>v%2===(want?1:0))!,bad=pool.filter(v=>v%2!==good%2).slice(0,3);
  return pickOne(c,{ask:`Which number is ${want?'odd':'even'}?`,answer:good,clue:'Only the ones digit decides. Even numbers end in 0, 2, 4, 6 or 8.',start:'Cover every digit except the ones digit.',steps:[[`${good} ends in ${good%10}, so it is ${want?'odd':'even'}.`],['The other numbers are not.',bad.map(v=>`${v} ends in ${v%10}`).join(', ')]]},bad);}
 if(form==='story')return pickOne(c,{ask:'Can every child have a partner?',context:[`${n} children line up in pairs.`],answer:odd?'No, one child is left over':'Yes, everyone has a partner',clue:'An even number can be put into pairs with none left over.',start:`Look at the ones digit of ${n}.`,steps:[[`${n} ends in ${last}, so it is ${word.toLowerCase()}.`],[odd?'One child is left without a partner.':'Every child has a partner.']]},['No, one child is left over','Yes, everyone has a partner']);
 return pickOne(c,{ask:`Is ${n} odd or even?`,answer:word,clue:'Only the ones digit decides. Even numbers end in 0, 2, 4, 6 or 8.',start:`The ones digit is ${last}.`,steps:[[`Look at the ones digit: ${last}.`],[odd?`${last} leaves one over when we make pairs, so ${n} is odd.`:`${last} makes pairs with none left over, so ${n} is even.`]],slips:[{value:odd?'Even':'Odd',slip:'',say:`Look only at the ones digit, ${last}. Can it be made into pairs?`}]},['Odd','Even']);
}
export function round(c:Ctx):Question{
 const {r,g,f,form}=c,place=r.pick([10,100,1000]),n=r.int(place,Math.min(g===4||f?100000:LIMIT[g],place*90)),a=Math.round(n/place)*place,low=Math.floor(n/place)*place,high=low+place,next=place/10,digit=Math.floor(n/next)%10,up=a===high&&n!==low;
 const steps:Step[]=[[`${num(n)} lies between ${num(low)} and ${num(high)}.`],[`The halfway point is ${num(low+place/2)}.`],[n===low?`${num(n)} is already a multiple of ${num(place)}.`:`${num(n)} is ${n===low+place/2?'exactly halfway, so we round up':up?'past halfway, so it rounds up':'before halfway, so it rounds down'}.`,`${num(n)} ≈ ${num(a)}`]];
 const slips:Slip[]=[{value:up?low:high,slip:`rounded ${up?'down':'up'} instead of ${up?'up':'down'}`,say:`Look at the digit in the ${placeName(next)} place: ${digit}. ${digit>=5?'5 or more rounds up.':'Less than 5 rounds down.'}`},...(place>10?[{value:Math.round(n/next)*next,slip:`rounded to the nearest ${num(next)}`,say:`You rounded to the nearest ${num(next)}. The question asks for the nearest ${num(place)}.`}]:[{value:Math.round(n/100)*100,slip:'rounded to the nearest 100',say:'You rounded to the nearest 100. The question asks for the nearest 10.'}])];
 if(form==='reverse'||form==='stretch'){const target=r.int(2,60)*place,inside=target+r.pick([-1,1])*r.int(1,Math.max(1,place/2-1)),bad=[target+place/2+r.int(0,Math.max(1,next-1)),target-place/2-r.int(1,Math.max(1,next)),target+place-1];
  return pickOne(c,{ask:`Which number rounds to ${num(target)}, to the nearest ${num(place)}?`,answer:num(inside),clue:'Numbers within half a step of the target round to it.',start:`Half of ${num(place)} is ${num(place/2)}. Look that far on each side of ${num(target)}.`,steps:[[`Numbers from ${num(target-place/2)} up to, but not including, ${num(target+place/2)} round to ${num(target)}.`],[`${num(inside)} is in that range.`]]},bad.map(num));}
 if(form==='story'){const [thing,where]=r.pick([['people','visited a science centre'],['passengers','used an MRT station'],['books','are in a library']] as const);return build(c,{ask:`Round the number to the nearest ${num(place)}.`,context:[`${num(n)} ${thing} ${where}.`],answer:a,proof:{op:'round',a:n,b:place},clue:'Find the two nearest multiples. Which one is closer?',start:`${num(n)} is between ${num(low)} and ${num(high)}.`,steps,slips});}
 return spot(c,{ask:`Round ${num(n)} to the nearest ${num(place)}.`,answer:a,proof:{op:'round',a:n,b:place},clue:'Find the two nearest multiples. Which one is closer?',start:`${num(n)} is between ${num(low)} and ${num(high)}.`,steps,slips});
}
const factorsOf=(n:number)=>Array.from({length:n},(_,i)=>i+1).filter(k=>n%k===0);
export function factor(c:Ctx):Question{
 const {r,form}=c,n=r.pick([12,16,18,20,24,27,28,30,32,36,40,42,45,48,54,56,60,63,64,72]),all=factorsOf(n),inner=all.slice(1,-1);
 if(form==='reverse'||form==='story'){const small=r.pick(inner),big=n/small;return build(c,{ask:'Find the missing factor.',show:`${small} × □ = ${n}`,answer:big,proof:calc('/',n,small),clue:'Factors come in pairs. Divide by the one you know.',start:`How many ${small}s make ${n}?`,steps:[['Divide to find its partner.',`${n} ÷ ${small} = ${big}`],[`${small} and ${big} are a factor pair of ${n}.`]],slips:[{value:n-small,slip:'subtracted',say:'You took away. Factors multiply to make the number.'}]});}
 if(form==='stretch'||form==='spot'){const m=r.pick([12,18,20,24,28,30,36,40,42,48].filter(v=>v!==n)),g=gcd(n,m);return build(c,{ask:`What is the greatest common factor of ${n} and ${m}?`,answer:g,proof:g,clue:'List the factors of both numbers. Find the greatest one in both lists.',start:`Factors of ${Math.min(n,m)}: ${factorsOf(Math.min(n,m)).join(', ')}.`,steps:[[`Factors of ${n}:`,all.join(', ')],[`Factors of ${m}:`,factorsOf(m).join(', ')],[`The greatest number in both lists is ${g}.`]],slips:[{value:lcm(n,m),slip:'found the least common multiple',say:'That is a common multiple. A factor cannot be greater than the numbers themselves.'},...factorsOf(g).slice(0,-1).map(v=>({value:v,slip:'found a smaller common factor',say:`${v} is a common factor, but there is a greater one.`}))]});}
 const yes=r.pick(inner),wrong=r.shuffle(Array.from({length:Math.min(n-2,14)},(_,i)=>i+2).filter(k=>n%k!==0));
 return pickOne(c,{ask:`Which number is a factor of ${n}?`,answer:yes,clue:'A factor divides the number exactly, with nothing left over.',start:`Try dividing ${n} by each choice.`,steps:[[`${n} divides exactly by ${yes}.`,`${n} ÷ ${yes} = ${n/yes}`],['The other choices leave a remainder.']],slips:wrong.slice(0,3).map(w=>({value:w,slip:'',say:`${n} ÷ ${w} = ${Math.floor(n/w)} remainder ${n%w}. A factor leaves no remainder.`}))},wrong.slice(0,3));
}
export function multiple(c:Ctx):Question{
 const {r,form}=c,a=r.pick([2,3,4,5,6,8]),b=r.pick([3,4,5,6,7,8,9,10].filter(n=>n%a!==0&&a%n!==0)),l=lcm(a,b);
 if(form==='reverse'||form==='stretch'||form==='spot')return build(c,{ask:`What is the smallest common multiple of ${a} and ${b}?`,answer:l,proof:l,clue:'Count in the bigger number. Stop at the first one the smaller number also divides.',start:`Multiples of ${Math.max(a,b)}: ${[1,2].map(i=>i*Math.max(a,b)).join(', ')}, …`,steps:[[`Multiples of ${a}:`,Array.from({length:l/a},(_,i)=>a*(i+1)).join(', ')],[`Multiples of ${b}:`,Array.from({length:l/b},(_,i)=>b*(i+1)).join(', ')],[`${l} is the first number in both lists.`]],slips:[{value:a*b,slip:'multiplied the two numbers',say:`${a*b} is a common multiple, but there is a smaller one.`},{value:gcd(a,b),slip:'found a common factor',say:'That is a common factor. A multiple is at least as big as the numbers.'}]});
 if(form==='story')return build(c,{ask:'After how many minutes do both buses leave together again?',context:[`Bus A leaves every ${a} minutes. Bus B leaves every ${b} minutes.`,'They leave together now.'],unit:'minutes',answer:l,proof:l,clue:'Both buses leave at a time that is a multiple of each number.',start:`Bus B leaves after ${b} minutes, then ${2*b}, and so on.`,steps:[[`Bus A:`,Array.from({length:l/a},(_,i)=>a*(i+1)).join(', ')],[`Bus B:`,Array.from({length:l/b},(_,i)=>b*(i+1)).join(', ')],[`The first time in both lists is ${l} minutes.`]],slips:[{value:a+b,slip:'added the two times',say:'Adding does not give a time when both leave. List when each bus leaves.'},{value:a*b,slip:'multiplied the two times',say:`They do meet at ${a*b} minutes, but they also meet sooner.`}]});
 const answer=l*r.int(1,3),wrongs=r.shuffle([...new Set([answer+a,answer+b,answer-a,answer-b])].filter(n=>n>0&&(n%a!==0||n%b!==0)));
 return pickOne(c,{ask:`Which is a common multiple of ${a} and ${b}?`,answer,clue:'A common multiple is in both times tables.',start:`Check each choice: can you divide it by ${a}, and by ${b}?`,steps:[[`${answer} is in both tables.`,`${a} × ${answer/a} = ${answer} and ${b} × ${answer/b} = ${answer}`]],slips:wrongs.map(w=>({value:w,slip:'',say:`${w} is not a multiple of ${w%a?a:b}.`}))},wrongs);
}
export function operations(c:Ctx):Question{
 const {r,form}=c,a=r.int(2,12),b=r.int(2,9),d=r.int(2,9),e=r.int(2,9);
 if(form==='reverse'){const target=(a+b)*d;return pickOne(c,{ask:`Which expression equals ${target}?`,answer:`(${a} + ${b}) × ${d}`,clue:'Work inside brackets first, then × and ÷, then + and −.',start:'Work out each expression in the right order.',steps:[['Brackets come first.',`${a} + ${b} = ${a+b}`],['Then multiply.',`${a+b} × ${d} = ${target}`]]},[`${a} + ${b} × ${d}`,`${a} × ${d} + ${b}`,`${a} + (${b} × ${d})`]);}
 if(form==='story')return build(c,{ask:'How much does she pay altogether, in dollars?',context:[`Mdm Lim buys ${d} sets of stationery.`,`Each set has a $${a} pencil case and a $${b} notebook.`],answer:(a+b)*d,unit:'dollars',proof:calc('*',calc('+',a,b),d),clue:'Find the cost of one set before you multiply.',start:`One set costs $${a} + $${b}.`,steps:[['Find the cost of one set.',`${a} + ${b} = ${a+b}`],[`Multiply by ${d} sets.`,`(${a} + ${b}) × ${d} = ${(a+b)*d}`]],slips:[{value:a+b*d,slip:'multiplied only the notebook',say:`She buys ${d} pencil cases as well as ${d} notebooks.`}]});
 if(form==='stretch'){const q=r.int(2,9),ans=a+q*d-e;return build(c,{ask:'Find the value.',show:`${a} + ${q*b} ÷ ${b} × ${d} − ${e}`,answer:ans<0?0:ans,...(ans<0?{show:`${a+20} + ${q*b} ÷ ${b} × ${d} − ${e}`,answer:ans+20}:{}),proof:calc('-',calc('+',ans<0?a+20:a,calc('*',calc('/',q*b,b),d)),e),clue:'× and ÷ come before + and −. Work from left to right when they are at the same level.',start:`Do ${q*b} ÷ ${b} first.`,steps:[['Divide first: it is the leftmost × or ÷.',`${q*b} ÷ ${b} = ${q}`],['Then multiply.',`${q} × ${d} = ${q*d}`],['Add and subtract from left to right.',`${ans<0?a+20:a} + ${q*d} − ${e} = ${ans<0?ans+20:ans}`]],slips:[{value:((ans<0?a+20:a)+q*b)/b*d-e,slip:'added first',say:'You added first. × and ÷ come before + and −.'}]});}
 const br=r.chance(.5),ans=br?(a+b)*d:a+b*d;
 return spot(c,{ask:'Find the value.',show:br?`(${a} + ${b}) × ${d}`:`${a} + ${b} × ${d}`,answer:ans,proof:br?calc('*',calc('+',a,b),d):calc('+',a,calc('*',b,d)),clue:br?'Work inside the brackets first.':'Multiply before you add.',start:br?`Start with ${a} + ${b}.`:`Start with ${b} × ${d}.`,steps:br?[['Brackets first.',`${a} + ${b} = ${a+b}`],['Then multiply.',`${a+b} × ${d} = ${ans}`]]:[['Multiply first.',`${b} × ${d} = ${b*d}`],['Then add.',`${a} + ${b*d} = ${ans}`]],
  slips:[{value:br?a+b*d:(a+b)*d,slip:br?'ignored the brackets':'added before multiplying',say:br?'The brackets tell you to add first.':'You worked from left to right. Multiplication comes before addition.'},{value:a+b+d,slip:'added all the numbers',say:'One of the signs is ×. Look again.'}]});
}
/** Whole-number stories for P1–P5. Upper-level stories on other topics live with those topics. */
export function story(c:Ctx):Question{
 const {r,g,form}=c,[x,y]=two(r),thing=r.pick(THINGS);
 if(g<=2){
  const big=g===1?20:200,a=r.int(5,Math.floor(big*.55)),b=r.int(2,Math.floor(big*.4)),type=form==='core'?r.int(0,1):form==='story'?r.int(2,3):form==='reverse'?4:5;
  const S=(ask:string,context:string[],answer:number,proof:Proof,clue:string,start:string,steps:Step[],slips:Slip[])=>build(c,{ask,context,answer,proof,clue,start,steps,slips});
  if(type===0)return S(`How many ${thing} does ${x} have now?`,[`${x} has ${a} ${thing}.`,`${y} gives ${x} ${b} more.`],a+b,calc('+',a,b),'The amount grows. Join the new part to what was there.',`Start with ${a}.`,plus(a,b,g),plusSlips(a,b));
  if(type===1)return S(`How many ${thing} are left?`,[`${x} has ${a+b} ${thing}.`,`${x} gives ${y} ${b} of them.`],a,calc('-',a+b,b),'The amount gets smaller. Take away the part that leaves.',`Start with ${a+b}.`,minus(a+b,b,g),minusSlips(a+b,b));
  if(type===2)return S(`How many more ${thing} does ${x} have than ${y}?`,[`${x} has ${a+b} ${thing}.`,`${y} has ${a} ${thing}.`],b,calc('-',a+b,a),'Line up the two amounts. “How many more” is the gap.',`Match ${y}’s ${a} with ${a} of ${x}’s.`,minus(a+b,a,g),minusSlips(a+b,a));
  if(type===3)return S(`How many ${thing} does ${y} have?`,[`${x} has ${a} ${thing}.`,`${y} has ${b} more than ${x}.`],a+b,calc('+',a,b),'“More than” compares with the first child. Start with their amount.',`${y} has as many as ${x}, and ${b} more.`,plus(a,b,g),plusSlips(a,b));
  if(type===4)return S(`How many ${thing} did ${x} have at first?`,[`${x} gave away ${b} ${thing}.`,`${x} has ${a} left.`],a+b,calc('+',a,b),'Work backwards. Put back what was given away.',`${a} are left. ${b} were given away.`,plus(a,b,g),[{value:Math.abs(a-b),slip:'took away again',say:`${x} had more at first, before giving some away.`}]);
  const extra=r.int(1,Math.min(a-1,g===1?5:40)),end=a+b-extra;return S(`How many ${thing} does ${x} have in the end?`,[`${x} has ${a} ${thing} and finds ${b} more.`,`Then ${x} loses ${extra}.`],end,calc('-',calc('+',a,b),extra),'Two things happen. Take them one at a time.',`First find ${a} + ${b}.`,[['First, some are found.',`${a} + ${b} = ${a+b}`],['Then, some are lost.',`${a+b} − ${extra} = ${end}`]],[{value:a+b,slip:'stopped after the first step',say:`That is before ${x} loses any. There is one more step.`},{value:a+b+extra,slip:'added the lost ones',say:'Losing some makes the amount smaller.'}]);
 }
 const n=r.int(3,8),each=r.int(6,20),gone=r.int(2,each-1),kids=r.int(2,5);
 if(form==='story'){const total=n*each,rest=total+gone;return build(c,{ask:`How many ${thing} go into each box?`,context:[`${x} has ${rest} ${thing} and keeps ${gone}.`,`The rest are packed equally into ${n} boxes.`],answer:each,proof:calc('/',calc('-',rest,gone),n),clue:'Find how many are packed before you share them.',start:`Take the ${gone} that ${x} keeps away from ${rest}.`,steps:[[`Take away the ones ${x} keeps.`,`${rest} − ${gone} = ${total}`],['Share the rest equally.',`${total} ÷ ${n} = ${each}`]],slips:[{value:total,slip:'stopped after the first step',say:`That is how many are packed. Now share them among ${n} boxes.`}]});}
 if(form==='reverse'){const small=r.int(20,90),diff=r.int(5,40),total=2*small+diff;return build(c,{ask:`How many ${thing} does ${y} have?`,context:[`${x} and ${y} have ${total} ${thing} altogether.`,`${x} has ${diff} more than ${y}.`],answer:small,proof:calc('/',calc('-',total,diff),2),clue:'Draw two bars. Remove the extra part, and the bars become equal.',start:`Take the extra ${diff} away from ${total}.`,steps:[['Take away the extra part.',`${total} − ${diff} = ${total-diff}`],['Now both bars are equal. Halve it.',`${total-diff} ÷ 2 = ${small}`],['Check the total.',`${small} + ${small+diff} = ${total}`]],slips:[{value:total/2,slip:'halved before removing the extra part',say:'The two amounts are not equal yet. Remove the extra part first.'},{value:small+diff,slip:`found ${x}’s amount`,say:`That is how many ${x} has. The question asks about ${y}.`}]});}
 if(form==='stretch'){const total=n*each*kids;return build(c,{ask:`How many ${thing} does each child get?`,context:[`There are ${n*kids} packets with ${each} ${thing} in each.`,`${kids*2} children share them all equally.`],answer:n*each/2,proof:calc('/',calc('*',n*kids,each),kids*2),clue:'Find the total first. Then share it equally.',start:`Work out ${n*kids} × ${each}.`,steps:[['Find the total.',`${n*kids} × ${each} = ${num(total)}`],['Share it equally.',`${num(total)} ÷ ${kids*2} = ${plain(n*each/2)}`]],slips:[{value:total,slip:'stopped after the first step',say:'That is the total. Now share it among the children.'}]});}
 const total=n*each;return spot(c,{ask:'How many pencils are left?',context:[`A class has ${n} boxes of pencils, with ${each} in each box.`,`It gives away ${gone} pencils.`],answer:total-gone,proof:calc('-',calc('*',n,each),gone),clue:'There are two steps. Find the total in all the boxes first.',start:`Work out ${n} × ${each}.`,steps:[['Find the total.',`${n} × ${each} = ${total}`],['Take away the ones given away.',`${total} − ${gone} = ${total-gone}`]],slips:[{value:total,slip:'stopped after finding the total',say:'That is the total at the start. Some are given away.'},{value:n*(each-gone),slip:'took the pencils away from every box',say:`Only ${gone} pencils are given away in total, not ${gone} from every box.`},{value:total+gone,slip:'added the ones given away',say:'Giving away makes the amount smaller.'}]});
}
export function coins(c:Ctx):Question{
 const {r,g,form}=c;
 if(g===1){
  const n=form==='core'?3:4,set=r.shuffle([5,10,10,20,20,50]).slice(0,n),sum=set.reduce((a,b)=>a+b,0),sorted=[...set].sort((a,b)=>b-a),picture={type:'pattern' as const,items:set.map(v=>v+'¢')};
  if(form==='stretch'||form==='reverse'){const target=100;if(sum<target)return build(c,{ask:'How many more cents make $1?',picture,answer:target-sum,unit:'cents',proof:calc('-',100,set.reduce<Proof>((a,b)=>calc('+',a,b),0)),clue:'One dollar is 100 cents. Find the coins’ total first.',start:`Start with the biggest coin, ${sorted[0]}¢.`,steps:[['Add the coins.',`${sorted.join(' + ')} = ${sum}`],['Find what is missing from 100 cents.',`100 − ${sum} = ${100-sum}`]],slips:[{value:sum,slip:'gave the coins’ total',say:'That is what the coins are worth. How many more cents make 100?'}]});}
  return spot(c,{ask:'How many cents are these coins worth?',picture,answer:sum,unit:'cents',proof:set.reduce<Proof>((a,b)=>calc('+',a,b),0),clue:'Add what each coin is worth. Start with the biggest.',start:`The biggest coin is ${sorted[0]} cents.`,steps:[['Start with the biggest coin and count on.',`${sorted.join(' + ')} = ${sum}`]],slips:[{value:n,slip:'counted the coins, not their value',say:'You counted how many coins. Add how much each one is worth.'},{value:sum-sorted[n-1],slip:'missed out the smallest coin',say:'One coin is missing. Touch each coin as you add it.'}]});
 }
 const cents=r.int(1,60)*100+r.pick([5,10,20,25,40,50,65,75,80,95]),d=Math.floor(cents/100),rest=cents%100;
 if(form==='reverse'||form==='stretch'){const a=r.int(2,30)*5+100,b=r.int(2,30)*5+100;return build(c,{ask:'How much do they cost altogether, in dollars?',context:[`A drink costs ${money(a/100)}. A bun costs ${money(b/100)}.`],answer:(a+b)/100,unit:'dollars',proof:calc('/',calc('+',a,b),100),clue:'Add dollars to dollars and cents to cents. 100 cents make another dollar.',start:`Add the cents: ${a%100} + ${b%100}.`,steps:[['Add the cents.',`${a%100} + ${b%100} = ${a%100+b%100} cents`],['Add the dollars, and any new dollar.',`${money(a/100)} + ${money(b/100)} = ${money((a+b)/100)}`]],slips:[{value:(Math.floor(a/100)+Math.floor(b/100))+((a%100+b%100)%100)/100,slip:'lost the extra dollar',say:'The cents made more than 100. That is one more dollar.'}]});}
 return spot(c,{ask:`Write ${num(cents)} cents in dollars.`,answer:cents/100,unit:'dollars',proof:calc('/',cents,100),clue:'100 cents make 1 dollar. The last two digits are the cents.',start:`How many hundreds are in ${num(cents)}?`,steps:[[`${num(cents)} cents is ${count(d,'dollar')} and ${rest} cents.`],['Write dollars before the point and cents after it.',money(cents/100)]],slips:[{value:cents/10,slip:'put the point one place too far right',say:'There must be exactly two digits for the cents.'},{value:cents,slip:'forgot to change to dollars',say:'That is still in cents. 100 cents make 1 dollar.'}]});
}
export function change(c:Ctx):Question{
 const {r,g,form}=c;
 if(g===2){
  const d=r.int(1,20),k=r.pick([5,8,9,10,15,20,35,45,50,60,75,85,95]),total=d*100+k;
  if(form==='story'||form==='stretch'||form==='reverse'){const paid=r.pick([10,20,50]),cost=r.int(2,paid-1);return build(c,{ask:'How much change does he get, in dollars?',context:[`Mr Tan buys a toy for $${cost}.`,`He pays with a $${paid} note.`],answer:paid-cost,unit:'dollars',proof:calc('-',paid,cost),clue:'Change is what is left after paying. Compare the note with the price.',start:`Count on from $${cost} to $${paid}.`,steps:[['Take the price away from the money paid.',`$${paid} − $${cost} = $${paid-cost}`],['Check.',`$${cost} + $${paid-cost} = $${paid}`]],slips:[{value:paid+cost,slip:'added the price and the note',say:'The change must be less than the note he paid with.'}]});}
  return spot(c,{ask:`How many cents are there in ${money(total/100)}?`,answer:total,unit:'cents',proof:calc('+',calc('*',d,100),k),clue:'Each dollar is 100 cents.',start:`${count(d,'dollar')} is ${d*100} cents.`,steps:[['Change the dollars to cents.',`${d} × 100 = ${num(d*100)}`],['Add the extra cents.',`${num(d*100)} + ${k} = ${num(total)}`]],slips:[{value:d+k,slip:'added dollars and cents together',say:'Dollars and cents are different units. Change the dollars to cents first.'},{value:d*100,slip:'left out the extra cents',say:`Do not forget the ${k} cents.`}]});
 }
 const cost=r.int(25,175)*5,paid=1000,left=paid-cost,[x]=two(r);
 if(form==='stretch'||form==='reverse'){const price=r.int(5,30)*10,n=r.int(2,3),spent=price*n;return build(c,{ask:'How much change does she get, in dollars?',context:[`Mrs Lee buys ${n} drinks at ${money(price/100)} each.`,'She pays with a $10 note.'],answer:(1000-spent)/100,unit:'dollars',proof:calc('/',calc('-',1000,calc('*',price,n)),100),clue:'Find the total cost first. Then find the change.',start:`Work out ${n} × ${money(price/100)}.`,steps:[['Find the cost of all the drinks.',`${n} × ${money(price/100)} = ${money(spent/100)}`],['Take it away from $10.',`$10.00 − ${money(spent/100)} = ${money((1000-spent)/100)}`]],slips:[{value:(1000-price)/100,slip:'paid for only one drink',say:`She buys ${n} drinks, not one.`},{value:spent/100,slip:'gave the cost, not the change',say:'That is what she spends. The change is what is left from $10.'}]});}
 return spot(c,{ask:'How much change does the cashier give, in dollars?',context:[`${x} pays $10.00 for a book.`,`The book costs ${money(cost/100)}.`],answer:left/100,unit:'dollars',proof:calc('/',calc('-',paid,cost),100),clue:'Change is what is left after paying. Count on from the price to the money paid.',start:`Count on from ${money(cost/100)} to the next whole dollar.`,steps:[...(cost%100?[['Count on to the next whole dollar.',`${100-cost%100} cents makes ${money(Math.ceil(cost/100))}`] as Step,['Count on to $10.',`${money(10-Math.ceil(cost/100))} more`] as Step]:[]),['Put the change together.',`$10.00 − ${money(cost/100)} = ${money(left/100)}`]],slips:[...(cost%100?[{value:left/100+1,slip:'forgot to exchange a dollar for cents',say:'One of the ten dollars was exchanged for 100 cents, so one fewer dollar is left.'}]:[]),{value:cost/100,slip:'gave the price',say:'That is the price of the book. Change is what comes back.'},{value:(paid+cost)/100,slip:'added the price',say:'The change must be less than $10.'}]});
}
