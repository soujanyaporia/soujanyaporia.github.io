import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cards,cut} from './shared-bignumbers';

/**
 * Factors they share. The idea: a common factor is a piece length that cuts both strings with nothing left over.
 * What children get wrong: taking a factor of only one of the two numbers (12 for 18 and 24).
 */
const strings=(a:number,b:number,k:number,u=140/Math.max(a,b),x=80-70):Picture=>[text('an',x,17,`${a} cm`,8,'blue',{at:'start'}),...cut('a',a,k,27,u,'sky',x),text('bn',x,49,`${b} cm`,8,'green',{at:'start'}),...cut('b',b,k,59,u,'lime',x),text('k',80,81,a%k===0&&b%k===0?`pieces of ${k} cm: both fit`:`pieces of ${k} cm: some is left over`,9,a%k===0&&b%k===0?'green':'red')];
const whole=(a:number,b:number):Picture=>strings(a,b,Math.max(a,b)).filter(s=>s.id!=='k').map(s=>s.id==='ar'?{...s,fill:'sky'} as typeof s:s);
/** The factors of two numbers in two rows; shared ones can be lit. */
const list=(a:number,b:number,fa:number[],fb:number[],hot:number[]=[]):Picture=>[text('an',80,14,`factors of ${a}`,9,'blue'),...cards('a',fa,28,{w:22}).map((s,i)=>({...s,fill:hot.includes(fa[i])?'yellow' as const:'sky' as const})),text('bn',80,56,`factors of ${b}`,9,'green'),...cards('b',fb,70,{w:19}).map((s,i)=>({...s,fill:hot.includes(fb[i])?'yellow' as const:'lime' as const}))];
const sort=(put:Record<string,number>):Picture=>[box('za',29,55,46,42,'pale','',{flat:true,line:true}),box('zb',80,55,46,42,'pale','',{flat:true,line:true}),box('zc',131,55,46,42,'pale','',{flat:true,line:true}),text('la',29,86,'12 only',8,'blue'),text('lb',80,86,'both',8,'orange'),text('lc',131,86,'18 only',8,'green'),...Object.entries(put).map(([n,x])=>box(`n${n}`,x%1000,x<1000?14:58,18,15,'white',n,{size:10,line:true}))];
const lesson:FlowLesson={
 can:'find the factors two numbers share, and the biggest one',
 beats:[
  {k:'slide',say:'Cut both strings into equal pieces. Find the longest.',min:1,max:9,start:4,goal:6,pic:v=>strings(12,18,v),off:v=>12%v===0&&18%v===0?`${v} cm fits both. Can you find longer pieces?`:`With ${v} cm pieces, some string is left over.`,after:'6 cm is the longest piece that cuts both with nothing left.',hint:'Try every length, and keep the longest that works.'},
  {k:'many',say:'Tap every length that cuts BOTH 12 cm and 18 cm exactly.',cards:['1','2','3','4','6','9'],ok:[0,1,2,4],wrong:{3:'4 cuts 12, but 18 has 2 left over.',5:'9 cuts 18, but 12 has 3 left over.'},pic:whole(12,18),after:'1, 2, 3 and 6 are the common factors of 12 and 18.',hint:'It must work for both strings.'},
  {k:'drag',say:'Sort each factor: 12 only, both, or 18 only.',pic:sort({'4':25,'6':62,'9':98,'3':135}),move:['n4','n6','n9','n3'],into:{za:['n4'],zb:['n6','n3'],zc:['n9']},wrong:'Check each number against 12 and 18, one at a time.',then:list(12,18,[1,2,3,4,6,12],[1,2,3,6,9,18],[1,2,3,6]),after:'Common means in both lists.',hint:'Does it divide 12? Does it divide 18?'},
  {k:'choose',story:'Priya says the greatest common factor of 18 and 24 is 12.',say:'What is wrong?',pic:strings(18,24,12),options:[{t:'12 does not divide 18 exactly',ok:true},{t:'12 does not divide 24',why:'24 ÷ 12 = 2, so it does.'},{t:'It should be 72',why:'A factor can never be bigger than the number.'}],then:strings(18,24,6),after:'12 fits 24 but not 18. 6 fits both.',hint:'Look at the 18 cm string.'},
  {k:'tap',say:'Tap the greatest common factor in the top row.',pic:list(18,24,[1,2,3,6,9,18],[1,2,3,4,6,8,12,24]),hit:['a0','a1','a2','a3','a4','a5'],ok:['a3'],wrong:{a0:'1 is shared, but a bigger number is too.',a1:'2 is shared. Look for a bigger one.',a2:'3 is shared, but there is a bigger one.',a4:'9 is not in the bottom row.',a5:'18 is not in the bottom row.'},then:list(18,24,[1,2,3,6,9,18],[1,2,3,4,6,8,12,24],[1,2,3,6]),after:'1, 2, 3 and 6 are shared. The greatest is 6.',hint:'Find the biggest number that is in both rows.'},
  {k:'choose',say:'What do 9 and 10 share?',pic:strings(9,10,3),options:[{t:'Only 1',ok:true},{t:'Nothing at all',why:'1 divides every number.'},{t:'3',why:'3 divides 9, but 10 leaves 1 over.'}],then:strings(9,10,1),after:'Every pair of numbers shares the factor 1.',hint:'List the factors of each.'},
  {k:'type',say:'Find the greatest common factor of 16 and 40.',pic:list(16,40,[1,2,4,8,16],[1,2,4,5,8,10,20,40]),answer:'8',wrong:{'4':'4 is shared, but look for a bigger one.','16':'16 does not divide 40.','80':'That is a multiple of both, not a factor.'},then:list(16,40,[1,2,4,8,16],[1,2,4,5,8,10,20,40],[1,2,4,8]),after:'8 is the biggest number that divides both.',hint:'Find the biggest card in both rows.'},
  {k:'many',say:'Tap each pair that shares the factor 4.',cards:['8 and 12','12 and 18','20 and 32','14 and 24','16 and 28'],ok:[0,2,4],wrong:{1:'12 ÷ 4 works, but 18 ÷ 4 leaves 2.',3:'14 ÷ 4 leaves 2.'},after:'Both numbers must divide by 4.',hint:'Divide each number by 4.'},
  {k:'choose',say:'What is the greatest common factor of 24 and 48?',pic:strings(24,48,12),options:[{t:'24',ok:true},{t:'12',why:'12 works, but is there a longer piece? Try 24.'},{t:'48',why:'24 cannot be cut into 48 cm pieces.'}],then:strings(24,48,24),after:'24 divides itself and 48. The smaller number can be the answer.',hint:'Can 24 cm itself be the piece?'},
  {k:'type',story:'Jun has 32 red beads and 24 blue beads. Each bag gets the same mix.',say:'What is the most bags he can fill?',pic:[box('a',44,45,60,44,'red','32 red',{size:13}),box('b',116,45,60,44,'blue','24 blue',{size:13})],answer:'8',wrong:{'4':'4 bags work, but he can fill more.','56':'That is all the beads together.','16':'16 does not divide 24.'},then:[text('a',80,28,'8 bags',14),text('b',80,52,'4 red in each',11,'red'),text('c',80,72,'3 blue in each',11,'blue')],after:'8 is the greatest common factor: each bag gets 4 red and 3 blue.',hint:'The number of bags must divide 32 and 24.'},
 ],
 film:{scenes:[
  {say:'Ravi has two ribbons, sixteen and twenty four centimetres long.',pic:whole(16,24)},
  {say:'He wants equal pieces with no ribbon wasted. Try six centimetres.',pic:whole(16,24),then:strings(16,24,6)},
  {say:'The top ribbon has a bit left over. So six is not shared.',pic:strings(16,24,6)},
  {say:'Will four centimetres work for both?',pic:strings(16,24,6),ask:{options:['Yes','No'],ok:0,no:{1:'Count in fours: four, eight, twelve, sixteen, twenty, twenty four. Where does each ribbon end?'}}},
  {say:'Yes. Four is a factor of sixteen and of twenty four.',pic:strings(16,24,6),then:strings(16,24,4)},
  {say:'Is there an even longer piece? Eight centimetres!',pic:strings(16,24,4),then:strings(16,24,8)},
  {say:'So eight is the greatest common factor.',pic:list(16,24,[1,2,4,8,16],[1,2,3,4,6,8,12,24]),then:list(16,24,[1,2,4,8,16],[1,2,3,4,6,8,12,24],[1,2,4,8])},
  {say:'What about twelve? Can it cut both ribbons?',pic:strings(16,24,8),ask:{options:['No','Yes'],ok:0,no:{1:'Twelve cuts twenty four. Try it on sixteen.'}}},
  {say:'No. A common factor must work for both numbers, not just one.',pic:strings(16,24,8),then:strings(16,24,12)},
 ]},
};
export default lesson;
