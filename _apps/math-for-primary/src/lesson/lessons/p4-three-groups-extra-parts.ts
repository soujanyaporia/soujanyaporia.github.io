import {box,text,bar} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {work} from './shared-bignumbers';

/**
 * Put the extra to one side. The idea: take the extra away and only equal parts are left, so share by the number of parts.
 * What children get wrong: dividing the whole total, extra and all.
 */
const X=46,U=20;
/** Red is like blue with an extra on the end; blue is k greens. `gone` slides the extra away. */
const model=(k:number,extra:string,o:{gone?:number;unit?:string;total?:string}={}):Picture=>{const gone=o.gone??0,u=k===3?19:U,unit=o.unit??'',rows:[string,number,'pink'|'sky'|'lime',string][]=[['red',k,'pink','r'],['blue',k,'sky','b'],['green',1,'lime','g']];const out:Picture=rows.flatMap(([n,c,f,id],r)=>[text(`${id}n`,32,23+21*r,n,9,r===0?'red':r===1?'blue':'green'),...bar(id,X,20+21*r,u*c,14,Array.from({length:c},()=>({v:1,t:unit,fill:f})))]);const ex=X+u*k;out.push(box('x',ex+13+gone*14,20-gone*4,24,14,'yellow',extra,{size:9,flat:true,line:true}));if(o.total)out.push(text('tot',80,81,o.total,11,'ink'));return out;};
/** The same bars with the film’s three friends for names. */
const friends=(...a:Parameters<typeof model>):Picture=>model(...a).map(s=>s.id==='rn'?{...s,t:'Mei'}:s.id==='bn'?{...s,t:'Ravi'}:s.id==='gn'?{...s,t:'Siti'}:s);
const lesson:FlowLesson={
 can:'take the extra away, then share into equal parts',
 beats:[
  {k:'slide',say:'Red has 22 extra. Slide it away from the total.',min:0,max:2,start:0,goal:2,pic:v=>model(2,'22',{gone:v,total:['112 altogether','112 altogether','90 in equal parts'][v]}),off:v=>v?'Take the whole 22 away.':'Slide the yellow piece off.',after:'112 − 22 = 90. Now only equal parts are left.',hint:'Slide all the way.'},
  {k:'tap',say:'Tap every equal part that is left.',pic:model(2,'22',{gone:2}),hit:['r0','r1','b0','b1','g0','x'],ok:['r0','r1','b0','b1','g0'],wrong:{x:'The yellow piece is the extra. It was set aside.'},then:model(2,'22',{gone:2,total:'5 equal parts'}),after:'2 red, 2 blue and 1 green: 5 equal parts.',hint:'Count the pink, blue and green boxes.'},
  {k:'type',say:'90 shared into 5 parts. What is one part?',pic:model(2,'22',{gone:2,unit:'?',total:'90 in equal parts'}),answer:'18',wrong:{'45':'There are 5 parts, not 2.','30':'Count the boxes again: there are 5.','22':'That is the extra.'},then:model(2,'22',{gone:2,unit:'18'}),after:'90 ÷ 5 = 18.',hint:'90 ÷ 5.'},
  {k:'type',say:'Blue is 2 parts. How many blue buttons?',pic:model(2,'22',{unit:'18'}),answer:'36',wrong:{'18':'That is one part. Blue has two.','58':'That is the red total.','72':'Blue is 2 parts, not 4.'},then:model(2,'22',{unit:'18',total:'blue = 2 × 18 = 36'}),after:'Blue is 2 parts of 18, so 36.',hint:'Count the blue boxes.'},
  {k:'choose',story:'Ben divides 112 straight by 5.',say:'What did he forget?',pic:model(2,'22',{total:'112 altogether'}),options:[{t:'To take the extra 22 away first',ok:true},{t:'To divide by 3',why:'There are 5 equal parts, not 3 colours.'},{t:'To multiply by 5',why:'We want one part, so we share.'}],then:model(2,'22',{gone:2,total:'(112 − 22) ÷ 5 = 18'}),after:'The extra is not one of the equal parts. Take it away first.',hint:'Is the yellow piece the same as the others?'},
  {k:'type',say:'Red has 8 extra. How many are in the equal parts?',pic:model(3,'8',{total:'155 altogether'}),answer:'147',wrong:{'163':'Take the extra away, do not add it.','131':'Take away only 8.'},then:model(3,'8',{gone:2,total:'147 in equal parts'}),after:'155 − 8 = 147.',hint:'Start by taking away the extra.'},
  {k:'type',say:'How much is one part now?',pic:model(3,'8',{gone:2,unit:'?',total:'147 in equal parts'}),answer:'21',wrong:{'49':'Count all the parts: 3 + 3 + 1.','147':'That is all the parts together.'},then:model(3,'8',{gone:2,unit:'21'}),after:'3 + 3 + 1 = 7 parts, and 147 ÷ 7 = 21.',hint:'Count every box.'},
  {k:'type',say:'So how many blue buttons are there?',pic:model(3,'8',{unit:'21',total:'155 altogether'}),answer:'63',wrong:{'21':'That is one part. Blue is 3 parts.','71':'That is red, with the extra 8.'},then:model(3,'8',{unit:'21',total:'blue = 3 × 21 = 63'}),after:'Blue is 3 parts: 63 buttons.',hint:'Blue has 3 parts.'},
  {k:'tap',say:'175 altogether. Tap the piece to set aside first.',pic:model(2,'10',{total:'175 altogether'}),hit:['r0','b0','g0','x'],ok:['x'],wrong:'That is one of the equal parts. Which piece is a different size?',then:model(2,'10',{gone:2,total:'165 in equal parts'}),after:'175 − 10 = 165. Now share only the equal parts.',hint:'Red has an extra bit.'},
  {k:'type',say:'Finish it. How many blue buttons?',pic:model(2,'10',{gone:2,total:'165 in equal parts'}),answer:'66',wrong:{'33':'That is one part. Blue has 2.','70':'Share 165, not 175.'},then:model(2,'10',{unit:'33',total:'blue = 2 × 33 = 66'}),after:'165 ÷ 5 = 33, and 2 × 33 = 66.',hint:'165 ÷ 5 first.'},
  {k:'type',story:'A shop has 183 red, blue and green buttons. Red has 8 more than blue. Blue is 2 times green.',say:'How many blue buttons?',pic:model(2,'8',{total:'183 altogether'}),answer:'70',wrong:{'35':'That is green, one part.','78':'That is red.','175':'That is all the equal parts together.'},then:model(2,'8',{unit:'35',total:'blue = 70'}),after:'183 − 8 = 175, ÷ 5 = 35, and blue is 70.',hint:'Take away 8, then share by 5.'},
 ],
 film:{scenes:[
  {say:'Mei, Ravi and Siti have one hundred and three stickers together.',pic:work(['103 stickers','3 friends'])},
  {say:'Ravi has twice as many as Siti. Mei has twenty three more than Ravi.',pic:friends(2,'23',{total:'103 altogether'})},
  {say:'Can we just share one hundred and three equally between the boxes?',pic:friends(2,'23',{total:'103 altogether'}),ask:{options:['No, one piece is different','Yes'],ok:0,no:{1:'Look at the yellow piece. Is it the same size as the others?'}}},
  {say:'First put the extra twenty three to one side.',pic:friends(2,'23',{total:'103 altogether'}),then:friends(2,'23',{gone:2,total:'80 in equal parts'})},
  {say:'How many equal parts are left?',pic:friends(2,'23',{gone:2,total:'80 in equal parts'}),ask:{options:['Five','Three'],ok:0,no:{1:'Three people, but count the boxes.'}}},
  {say:'Five. So each part is eighty shared by five, which is sixteen.',pic:friends(2,'23',{gone:2,total:'80 in equal parts'}),then:friends(2,'23',{gone:2,unit:'16',total:'80 ÷ 5 = 16'})},
  {say:'Ravi has two parts, thirty two. Mei has that and twenty three more.',pic:friends(2,'23',{gone:2,unit:'16'}),then:friends(2,'23',{unit:'16',total:'55 + 32 + 16 = 103'})},
  {say:'Remember: put the extra aside, then share the equal parts.',pic:friends(2,'23',{total:'103 altogether'}),then:friends(2,'23',{gone:2,total:'80 in equal parts'})},
 ]},
};
export default lesson;
