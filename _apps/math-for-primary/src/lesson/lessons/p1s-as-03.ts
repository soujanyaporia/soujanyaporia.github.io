import {box} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {bond,row,say} from './shared-early';

/** The idea: one bond (whole and two parts) holds two adding and two taking-away facts. What children get wrong: starting a take away with a part, 5 − 8. */
const b=(w:number|string,a:number|string,c:number|string,x=40):Picture=>bond('b',x,22,w,a,c,{dx:22,dy:40,r:13});
const beads=(k:number,n:number,y=30,x=116):Picture=>[...row('d',n,y,{x,gap:9.4,r:4.2,fill:i=>i<k?'blue':'pink'})];
const fact=(id:string,a:number,op:string,c:number,r:number,y:number,x=116):Picture=>say(id,[a,op,c,'=',r],y,10,x);
const family=(w:number,a:number,c:number,n:number):Picture=>[...b(w,a,c),...[fact('f',a,'+',c,w,18),fact('g',c,'+',a,w,37),fact('h',w,'−',a,c,58),fact('i',w,'−',c,a,77)].slice(0,n).flat()];
const balls=(v:number):Picture=>[...b(9,v,9-v,36),...row('d',9,26,{x:114,gap:9.4,r:4.2,fill:i=>i<v?'blue':'pink'}),...say('f',[v,'+',9-v,'=',9],56,11,114)];
const lesson:FlowLesson={
 can:'make four number sentences from one number bond',
 beats:[
  {k:'slide',say:'Slide to make 5 blue and 4 pink.',min:1,max:8,start:2,goal:5,pic:balls,off:v=>`That is ${v} blue. We want 5.`,after:'5 and 4 are the two parts of 9.',hint:'Count the blue beads.'},
  {k:'drag',say:'Swap the 6 and the 3. Still 9?',pic:[...b(9,'','',40),...fact('e',6,'+',3,9,30),box('p',98,70,22,14,'sky','6',{size:10}),box('q',134,70,22,14,'pink','3',{size:10})],move:['p','q'],into:{ba:['q'],bb:['p']},wrong:'Put the 3 on the left and the 6 on the right.',then:[...b(9,3,6,40),...beads(3,9,30,116),...fact('f',3,'+',6,9,52),...fact('g',6,'+',3,9,70)],after:'3 + 6 = 9 and 6 + 3 = 9. Same whole.',hint:'3 goes on the left.'},
  {k:'choose',say:'Take the blue ones away. What is left?',pic:[...b(8,5,3),...beads(5,8)],options:[{t:'3',ok:true},{t:'8',why:'8 is what we had before taking any away.'},{t:'13',why:'Taking away makes fewer.'}],then:[...b(8,5,3),...beads(5,8).map((s,i)=>i<5?{...s,o:.15}:s),...fact('h',8,'−',5,3,56)],after:'8 − 5 = 3. The other part is left.',hint:'Cover the blue beads.'},
  {k:'choose',story:'Dan writes 5 − 8 = 3 for this bond.',say:'What should he write?',pic:b(8,5,3,80),options:[{t:'8 − 5 = 3',ok:true},{t:'5 − 8 = 3',why:'You cannot take 8 from 5. What is the whole?'},{t:'3 − 5 = 8',why:'Start a take away with the biggest number.'}],then:[...b(8,5,3),...fact('h',8,'−',5,3,40)],after:'A take away starts with the whole.',hint:'Start at the top of the bond.'},
  {k:'tap',say:'Tap the number a take away starts with.',pic:b(10,7,3,80),hit:['bw','ba','bb'],ok:['bw'],wrong:'That is a part. Start with all of them.',then:family(10,7,3,4),after:'10 − 7 = 3 and 10 − 3 = 7.',hint:'It is at the top.'},
  {k:'type',say:'7 + 4 = 11. So 11 − 4 = ?',pic:b(11,7,4,80),answer:'7',wrong:{'15':'11 is the whole. Taking away makes less.','4':'You took 4 away. Which part stays?'},then:family(11,7,4,4),after:'The other part is 7.',hint:'Look at the bond.'},
  {k:'many',say:'Tap every sentence in this family.',pic:b(9,6,3,80),cards:['6 + 3 = 9','9 − 3 = 6','9 + 3 = 6','9 − 6 = 3','3 − 9 = 6'],ok:[0,1,3],wrong:{2:'9 and 3 make 12, not 6.',4:'A take away starts with 9.'},after:'One bond, a whole family of sentences.',hint:'Start takes with 9.'},
  {k:'type',story:'Mei has 12 marbles. 8 are green. The rest are red.',say:'How many are red?',pic:[...Array.from({length:8},(_,i)=>({id:`g${i}`,k:'dot' as const,x:24+i*16,y:32,r:6.4,fill:'green' as const})),...Array.from({length:4},(_,i)=>({id:`r${i}`,k:'dot' as const,x:24+i*16,y:58,r:6.4,fill:'grey' as const}))],answer:'4',wrong:{'20':'She has only 12 in all.','8':'8 are the green ones.'},then:[...Array.from({length:8},(_,i)=>({id:`g${i}`,k:'dot' as const,x:24+i*16,y:32,r:6.4,fill:'green' as const})),...Array.from({length:4},(_,i)=>({id:`r${i}`,k:'dot' as const,x:24+i*16,y:58,r:6.4,fill:'red' as const}))],after:'12 − 8 = 4, because 8 + 4 = 12.',hint:'8 and what make 12?'},
  {k:'choose',say:'You know 6 + 8 = 14. What else do you know?',pic:b(14,6,8,80),options:[{t:'14 − 8 = 6',ok:true},{t:'14 + 8 = 6',why:'Adding to 14 makes more than 14.'},{t:'8 − 6 = 14',why:'8 take away 6 is only 2.'}],then:family(14,6,8,4),after:'One fact gives you three more.',hint:'Start a take away with 14.'},
 ],
 film:{scenes:[
  {say:'Meet the number family. Nine is the parent. Five and four are the children.',pic:b(9,5,4,80)},
  {say:'Five and four hold hands. Together they make nine.',pic:[...b(9,5,4),...beads(5,9)],then:[...b(9,5,4),...beads(5,9),...fact('f',5,'+',4,9,52)]},
  {say:'Now the children swap places. Is it still nine?',pic:[...b(9,5,4),...beads(5,9),...fact('f',5,'+',4,9,52)],ask:{options:['Yes, still 9','No, more'],ok:0,no:{1:'Count the beads. None came, none went.'}}},
  {say:'Yes! Four and five make nine too.',pic:[...b(9,5,4),...fact('f',5,'+',4,9,18)],then:family(9,5,4,2)},
  {say:'Now five goes off to play. Who is left in the family?',pic:family(9,5,4,2),then:family(9,5,4,3)},
  {say:'And if four goes off to play instead?',pic:family(9,5,4,3),ask:{options:['5 stays','9 stays'],ok:0,no:{1:'Nine is everyone. Someone left, so fewer remain.'}}},
  {say:'Five stays! So one family gives four number sentences.',pic:family(9,5,4,3),then:family(9,5,4,4)},
  {say:'Remember: take aways always start from the whole.',pic:family(9,5,4,4),then:family(8,6,2,4)},
 ]},
};
export default lesson;
