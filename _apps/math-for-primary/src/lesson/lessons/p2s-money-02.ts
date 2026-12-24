import {box,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Which costs more? The idea: look at the dollars first; only when they match do the cents decide.
 * What children get wrong: comparing the cents first ($4.85 looks bigger than $5.20 because 85 is more than 20).
 */
const amt=(c:number)=>`$${Math.floor(c/100)}.${String(c%100).padStart(2,'0')}`;
/** A price tag split into dollars and cents. `hot` lights the part that decides. */
const tag=(id:string,x:number,y:number,c:number,hot:''|'d'|'c'=''):Picture=>[box(`${id}b`,x,y,60,32,'white',undefined,{line:true,flat:true,r:4}),text(`${id}s`,x-23,y+6,'$',13),box(`${id}d`,x-11,y,15,22,hot==='d'?'yellow':'pale',String(Math.floor(c/100)),{size:14,flat:true}),text(`${id}p`,x,y+6,'.',14),box(`${id}c`,x+14,y,22,22,hot==='c'?'yellow':'pale',String(c%100).padStart(2,'0'),{size:14,flat:true})];
const two=(a:number,b:number,hot:''|'d'|'c'='',pa:Pic='book',pb:Pic='ball'):Picture=>[pic('ia',pa,42,20,28),pic('ib',pb,118,20,28),...tag('a',42,60,a,hot),...tag('b',118,60,b,hot)];
const sign=(a:number,b:number,hot:''|'d'|'c'):Picture=>[...tag('a',38,45,a,hot),text('sg',80,52,a>b?'>':'<',20,'blue'),...tag('b',122,45,b,hot)];
/** Bars the length of each amount, one above the other. */
const bars=(a:number,b:number):Picture=>{const u=120/Math.max(a,b),row=(id:string,y:number,c:number,f:'blue'|'orange')=>[box(`${id}r`,34+c*u/2,y,c*u,15,f,undefined,{flat:true}),text(`${id}v`,31,y+3,amt(c),8,'ink',{at:'end'})];return [...row('a',33,a,'blue'),...row('b',57,b,'orange')];};
const lesson:FlowLesson={
 can:'say which of two prices costs more',
 beats:[
  {k:'slide',say:'Make the ball cost more than the book.',min:250,max:450,step:10,start:250,goal:310,pic:v=>two(295,v),off:v=>v<295?'The ball is still cheaper.':'Stop as soon as it costs more. Go back a bit.',then:two(295,310,'d'),after:'3 dollars beats 2 dollars, even with only 10 cents.',hint:'Cross over to 3 dollars.'},
  {k:'choose',say:'Which costs more?',pic:two(485,520,'', 'bag','shirt'),options:[{t:'The shirt, $5.20',ok:true},{t:'The bag, $4.85',why:'85 cents is more, but look at the dollars first.'},{t:'The same',why:'Look at the dollars.'}],then:two(485,520,'d','bag','shirt'),after:'5 dollars is more than 4 dollars. The cents do not matter.',hint:'Look before the point first.'},
  {k:'tap',say:'Which part do you look at first? Tap it.',pic:tag('a',80,45,364).map(s=>({...s,x:80+(s.x-80)*2,y:45+(s.y-45)*2,...(s.k==='box'?{w:s.w*2,h:s.h*2,size:(s.size??0)*1.8||undefined}:{}),...(s.k==='text'?{size:24}:{})})),hit:['ad','ac'],ok:['ad'],wrong:'These are cents. Dollars are bigger money.',after:'Dollars first.',hint:'Which part is worth more?'},
  {k:'choose',say:'Same dollars. Now which costs more?',pic:two(630,675,'','cake','pizza'),options:[{t:'The pizza, $6.75',ok:true},{t:'The cake, $6.30',why:'The dollars tie. Compare 30 cents and 75 cents.'},{t:'The same',why:'6 and 6 match. Now look at the cents.'}],then:two(630,675,'c','cake','pizza'),after:'Dollars match, so the cents decide.',hint:'Look after the point.'},
  {k:'choose',say:'Which sign fits? $3.09 ☐ $3.90',pic:[...tag('a',38,45,309),box('sg',80,45,16,22,'white','?',{size:13,line:true,flat:true}),...tag('b',122,45,390)],options:[{t:'<',ok:true},{t:'>',why:'9 cents is less than 90 cents.'},{t:'=',why:'09 and 90 are not the same.'}],then:sign(309,390,'c'),after:'9 cents is less than 90 cents, so $3.09 < $3.90.',hint:'Is 09 more or less than 90?'},
  {k:'drag',say:'Put the dearer price in the box.',pic:[box('z',80,64,70,40,'pale','',{flat:true,line:true}),box('p',40,20,44,22,'sky','$7.05',{size:11}),box('q',120,20,44,22,'yellow','$6.99',{size:11})],move:['p','q'],into:{z:['p']},wrong:'99 cents is nearly a dollar, but the dollars are 6.',then:bars(705,699),after:'$7.05 is more: 7 dollars beats 6.',hint:'Look at the dollars.'},
  {k:'many',say:'Tap every price more than $4.50.',cards:['$4.05','$5.00','$4.90','$3.99','$4.55'],ok:[1,2,4],wrong:{0:'05 cents is less than 50 cents.',3:'Only 3 dollars.'},after:'More dollars wins. Same dollars, more cents wins.',hint:'Check dollars, then cents.'},
  {k:'choose',story:'Siti has $8.',say:'Which can she buy?',pic:two(820,790,'','bag','gift'),options:[{t:'The gift, $7.90',ok:true},{t:'The bag, $8.20',why:'$8.20 is more than $8.00.'},{t:'Neither',why:'7 dollars is less than 8.'}],then:bars(820,790),after:'$7.90 is less than $8.',hint:'Compare each with $8.00.'},
 ],
 film:{scenes:[
  {say:'Jun wants the cheaper toy. One is four dollars eighty five.',pic:[pic('ia','car',80,20,28),...tag('a',80,60,485)],then:two(485,520,'','car','ball')},
  {say:'The other is five dollars twenty. Which costs more?',pic:two(485,520,'','car','ball'),ask:{options:['Five dollars twenty','Four dollars eighty five'],ok:0,no:{1:'Eighty five is big, but it is only cents. Look at the dollars.'}}},
  {say:'Look at the dollars first. Five is more than four.',pic:two(485,520,'','car','ball'),then:two(485,520,'d','car','ball')},
  {say:'See them as bars. Five dollars twenty is longer.',pic:two(485,520,'d','car','ball'),then:bars(485,520)},
  {say:'But what if the dollars are the same?',pic:two(360,340)},
  {say:'Three sixty, or three forty?',pic:two(360,340),ask:{options:['Three dollars sixty','Three dollars forty'],ok:0,no:{1:'The dollars tie. Which has more cents?'}}},
  {say:'Then the cents decide. Sixty is more than forty.',pic:two(360,340),then:two(360,340,'c')},
  {say:'Remember. Dollars first, then cents.',pic:sign(520,485,'d')},
 ]},
};
export default lesson;
