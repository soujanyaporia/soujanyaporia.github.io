import type {Item,Stage,Tool} from './model';
import {ownLesson} from './own';

/**
 * Warm-ups written by hand for lessons whose automatic one asked about something unrelated (the
 * prerequisite map only knows topics) or far too easy for the year. Each takes one step towards the
 * lesson: solving it should make the first picture feel familiar.
 */
export interface Warm {link:string;ask:string;answer:string;clue:string;then:string;choices?:string[];unit?:string;tool?:Tool;exact?:boolean}
const count12:Warm={link:'An average is a fair share. Start with a fair share you know.',ask:'Share 12 counters equally among 3 children. How many does each child get?',answer:'4',clue:'Give one to each child until none are left. Or think: 3 times what makes 12?',then:'3 × 4 = 12, so each child gets 4.',tool:{kind:'share',total:12,people:3,given:[1,1,1],mode:'share',hideValue:true}};
const onePen:Warm={link:'A rate tells you how much for one. You have done this with prices.',ask:'3 identical pens cost $6. How much does 1 pen cost?',answer:'2',unit:'dollars',clue:'Share the $6 equally among the 3 pens.',then:'$6 ÷ 3 = $2.'};
const squares:Warm={link:'Volume counts cubes that fill a space. Area counts squares that cover a surface.',ask:'A rectangle is 4 cm long and 3 cm wide. How many 1 cm squares cover it?',answer:'12',clue:'Count the squares in one row. Then count the rows.',then:'3 rows of 4 squares make 3 × 4 = 12 squares.',tool:{kind:'array',rows:3,cols:4}};
const words:Warm={link:'You can already write numbers in the ten thousands. Millions work the same way.',ask:'Write “thirty-seven thousand and fifty-two” in numerals.',answer:'37052',clue:'First write how many thousands there are. Then write exactly three digits for the rest.',then:'37 thousands, then 052 for fifty-two: 37,052.'};
const steps:Warm={link:'This lesson is about which step to do first. Try a story with two steps.',ask:'There are 3 boxes with 4 pens in each box. There are 5 more pens on the table. How many pens are there?',answer:'17',clue:'Find the pens in the boxes first.',then:'3 × 4 = 12, then 12 + 5 = 17.',tool:{kind:'groups',groups:3,size:4}};
const base:Warm={link:'A triangle has a base and a height. A rectangle has two sides that do the same job.',ask:'A rectangle is 5 cm long and 3 cm wide. What is its area?',answer:'15',unit:'cm²',clue:'Think of 3 rows with 5 squares in each row.',then:'5 × 3 = 15 cm².',tool:{kind:'array',rows:3,cols:5}};
const round:Warm={link:'Rounding a decimal works just like rounding a whole number.',ask:'Round 47 to the nearest 10.',answer:'50',clue:'47 is between 40 and 50. Which is nearer?',then:'47 is 3 away from 50 and 7 away from 40, so it rounds to 50.',tool:{kind:'line',min:40,max:50,start:40,jumps:[],step:1,mark:47}};
const mixed:Warm={link:'Mixed numbers have a whole part and a fraction part. Start with just the fractions.',ask:'What is 1/2 + 1/4?',answer:'3/4',clue:'Change 1/2 into quarters first.',then:'1/2 = 2/4, and 2/4 + 1/4 = 3/4.',tool:{kind:'fractions',denominators:[2,4],shaded:[1,1],hideValue:true}};
const hundredths:Warm={link:'Percent means “out of 100”. Start with a fraction out of 100.',ask:'40 out of 100 squares are blue. Which fraction is blue?',answer:'40/100',choices:['40/100','4/100','100/40'],clue:'The bottom number tells you how many squares there are altogether.',then:'There are 100 squares and 40 are blue, so the fraction is 40/100.',tool:{kind:'hundred',shaded:40,hideValue:true}};
const WARM:Record<string,Warm>={
 'p1s-money-01':{link:'Counting coins is counting in steps. Try counting in tens.',ask:'10, 20, 30, 40, … What number comes next?',answer:'50',clue:'Each number is 10 more than the one before.',then:'40 and 10 more is 50.',tool:{kind:'line',min:0,max:50,start:0,jumps:[10,10,10,10],step:10}},
 'p2s-measure-01':{link:'A longer measurement has a bigger number. Compare two numbers first.',ask:'Which number is bigger, 12 or 9?',answer:'12',choices:['12','9'],clue:'12 has a ten. Does 9?',then:'12 is 1 ten and 2 ones, so it is bigger than 9.'},
 'p2s-money-02':{link:'To compare prices, you compare numbers.',ask:'Which number is bigger, 45 or 54?',answer:'54',choices:['45','54'],clue:'Look at the tens first.',then:'54 has 5 tens and 45 has 4 tens, so 54 is bigger.'},
 'p2s-money-03':{link:'100 cents make one dollar. Start by counting coins in tens.',ask:'How many 10-cent coins make 50 cents?',answer:'5',clue:'Count in tens until you reach 50.',then:'10, 20, 30, 40, 50. That is 5 coins.',tool:{kind:'line',min:0,max:50,start:0,jumps:[10],step:10}},
 'p2s-money-04':{link:'You know how to count coins. Dollars and cents are the next step.',ask:'Ben has a 50-cent coin, a 20-cent coin and a 10-cent coin. How many cents does he have?',answer:'80',unit:'cents',clue:'Start with the biggest coin and count on.',then:'50 + 20 = 70, and 70 + 10 = 80 cents.'},
 'p3s-as-02':{link:'You will add in your head in this lesson. Adding tens is the first trick.',ask:'What is 46 + 20?',answer:'66',clue:'Add 2 tens. The ones stay the same.',then:'4 tens and 2 tens make 6 tens, so 46 + 20 = 66.'},
 'p4s-dec-04':round,'p5f-dec-04':round,
 'p4s-fact-01':{link:'Factors are numbers that multiply to make another number.',ask:'6 × 4 = 24. Which other pair also makes 24?',answer:'3 × 8',choices:['3 × 8','3 × 7','5 × 5'],clue:'Work out each choice.',then:'3 × 8 = 24.',tool:{kind:'array',rows:3,cols:8}},
 'p4s-md-02':{link:'To multiply by two digits, you first need to multiply by one digit.',ask:'What is 23 × 4?',answer:'92',clue:'Do 20 × 4. Then do 3 × 4.',then:'80 + 12 = 92.'},
 'p5f-md-01':{link:'Bigger multiplying uses the tables you know.',ask:'What is 20 × 4?',answer:'80',clue:'Think of 2 tens, 4 times.',then:'2 tens × 4 = 8 tens, which is 80.'},
 'p5f-as-01':{link:'Adding hundreds uses the same steps as adding tens.',ask:'What is 36 + 27?',answer:'63',clue:'Add the ones first. 6 + 7 is more than 10.',then:'6 + 7 = 13. Write 3 and carry 1 ten. 3 + 2 + 1 = 6 tens. The answer is 63.'},
 'p5s-wn-01':words,'p5f-wn-01':words,'p5s-wn-03':steps,'p5f-wn-03':steps,
 'p5s-rate-01':onePen,'p5f-rate-01':onePen,'p5s-frac-04':mixed,'p5s-pct-01':hundredths,'p6f-pct-01':hundredths,
 'p5s-area-01':base,'p6f-area-01':base,'p5f-area-01':{...base,link:'This lesson is about the space inside a shape and the distance around it. Start with the inside.'},
 'p5s-vol-01':squares,'p5f-vol-01':squares,
 'p6s-frac-01':{link:'Sharing a fraction makes smaller equal pieces.',ask:'Half a cake is shared equally by 2 children. What fraction of the whole cake does each child get?',answer:'1/4',clue:'Cut the other half the same way too. How many equal pieces are in the whole cake?',then:'The whole cake has 4 equal pieces, so each child gets 1/4.'},
 'p6f-frac-04':{link:'Sharing a fraction makes smaller equal pieces.',ask:'Half a cake is shared equally by 2 children. What fraction of the whole cake does each child get?',answer:'1/4',clue:'Cut the other half the same way too. How many equal pieces are in the whole cake?',then:'The whole cake has 4 equal pieces, so each child gets 1/4.'},
 'p6s-ratio-01':{link:'A ratio compares amounts in equal groups. Start by making equal groups.',ask:'There are 4 red and 6 blue counters. They make 2 groups that are exactly the same. How many blue counters are in each group?',answer:'3',clue:'Share the 6 blue counters between the 2 groups.',then:'6 ÷ 2 = 3 blue counters in each group.'},
 'p6s-alg-01':{link:'In algebra a letter stands for a number. You have already used a box for this.',ask:'□ + 7 = 12. What number does □ stand for?',answer:'5',clue:'Which number and 7 make 12?',then:'5 + 7 = 12, so □ is 5.'},
 'p6s-pct-01':{link:'You will work back from a percentage in this lesson. First, go forwards.',ask:'What is 30% of 50?',answer:'15',clue:'Find 10% of 50 first.',then:'10% of 50 is 5, so 30% is 3 × 5 = 15.',tool:{kind:'percent',whole:50,percent:30}},
 'p6s-avg-01':count12,'p6f-avg-01':count12,
 'p6s-circle-01':{link:'The distance around a circle has its own name. You know how to go around a square.',ask:'Each side of a square is 5 cm. What is the distance around it?',answer:'20',unit:'cm',clue:'A square has 4 equal sides.',then:'4 × 5 = 20 cm.'},
};
export const HAND_WARMED=Object.keys(WARM);
/** The hand-written warm-up for a lesson, or the one it already has. */
export function warmed(lessonId:string,stage:Extract<Stage,{kind:'readiness'}>):Extract<Stage,{kind:'readiness'}>{
 const w=ownLesson(lessonId)?.warm??WARM[lessonId];if(!w)return stage;
 const item:Item={key:`warm-${lessonId}`,prompt:w.ask,answer:w.answer,hints:[w.clue],steps:[w.clue,w.then],check:w.then,...(w.choices?{choices:w.choices}:{}),...(w.unit?{unit:w.unit}:{}),...(w.tool?{tool:w.tool,requiresModel:true}:{})};
 return {...stage,text:w.link,items:[item],booster:[{text:w.clue,...(w.tool?{tool:w.tool}:{})},{text:w.then}],flow:{phase:'watch',label:'Get ready for the new idea',transition:w.link}};
}
