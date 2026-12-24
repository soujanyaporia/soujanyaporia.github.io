import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {coin,note} from './shared-things';

/**
 * Count dollars and cents. The idea: notes first, then coins; every 100 cents of coins becomes one more dollar.
 * What children get wrong: joining the numbers ($2, 50¢ and 10¢ as $62) or writing more than 99 cents.
 */
const amt=(c:number)=>`$${Math.floor(c/100)}.${String(c%100).padStart(2,'0')}`;
type V='$2'|'$5'|'$10'|'$1'|'50'|'20'|'10'|'5';
const W:Record<V,number>={'$2':25,'$5':27,'$10':28,'$1':16,'50':15,'20':14,'10':12.5,'5':11.5};
/** Notes and coins in a row, centred. */
const row=(vs:V[],y=38,gap=8):Picture=>{const all=vs.reduce((n,v)=>n+W[v],0)+gap*(vs.length-1),s=Math.min(1.5,150/all);let x=80-all*s/2;return vs.map((v,i)=>{const cx=x+W[v]*s/2;x+=(W[v]+gap)*s;const id=`m${i}`;return v==='$2'||v==='$5'||v==='$10'?note(id,cx,y,v,.2*s):coin(id,cx,y,v,.65*s);});};
const val=(v:V)=>v.startsWith('$')?Number(v.slice(1))*100:Number(v);
const counted=(vs:V[],y=38):Picture=>{let t=0;const p=row(vs,y);return [...p,...vs.map((v,i)=>text(`n${i}`,p[i].x,y+24+(vs.length>5&&i%2?9:0),amt(t+=val(v)),vs.length>5?6:7,'blue',{d:250+i*300}))];};
/** Slide cents on top of 3 dollars; 100 cents become a new dollar. */
const more=(c:number):Picture=>[...[0,1,2].map(i=>coin(`d${i}`,30+i*20,28,'$1',.7)),...(c>=100?[coin('d3',90,28,'$1',.7)]:[]),...Array.from({length:Math.floor((c%100)/10)},(_,i)=>coin(`c${i}`,26+i%5*15,50+Math.floor(i/5)*14,'10',.65)),text('t',130,48,amt(300+c),15,'blue')];
const lesson:FlowLesson={
 can:'count notes and coins and write the total',
 beats:[
  {k:'slide',say:'Add 10¢ coins until you have $4.00.',min:0,max:100,step:10,start:60,goal:100,pic:more,off:v=>`You have ${amt(300+v)}. Add more coins.`,after:'100 cents turned into 1 more dollar.',hint:'10 coins of 10 cents.'},
  {k:'choose',story:'Raju has a $2 note, a 50¢ coin and a 10¢ coin. He says $62.',say:'How much is it?',pic:row(['$2','50','10']),options:[{t:'$2.60',ok:true},{t:'$62',why:'Cents are not dollars. 50 and 10 are cents.'},{t:'$2.06',why:'50 cents and 10 cents make 60 cents.'}],then:counted(['$2','50','10']),after:'$2, then 60 cents more. $2.60.',hint:'Notes first, then cents.'},
  {k:'tap',say:'Count which one first? Tap it.',pic:row(['20','$5','$1','50']),hit:['m0','m1','m2','m3'],ok:['m1'],wrong:'Start with the biggest money. Notes come first.',then:counted(['$5','$1','50','20']),after:'$5, $6, $6.50, $6.70.',hint:'Find the note.'},
  {k:'type',say:'How much money? Key in the dollars.',pic:row(['$2','$1','50','20']),answer:'3.70',unit:'',wrong:{'73':'Cents go after the point.','2.70':'Count the $1 coin too.','4':'Count dollars, then cents. Put a point between.'},then:counted(['$2','$1','50','20']),after:'$3.70.',hint:'Dollars: 2 and 1. Cents: 50 and 20.'},
  {k:'choose',say:'What are 50¢, 50¢ and 20¢?',pic:row(['50','50','20']),options:[{t:'$1.20',ok:true},{t:'$0.120',why:'100 cents make a dollar. Money has two cent places.'},{t:'$120',why:'These are cents, not dollars.'}],then:counted(['50','50','20']),after:'120 cents is 1 dollar and 20 cents.',hint:'50 and 50 make a dollar.'},
  {k:'type',say:'Count these. Watch the cents.',pic:row(['$5','50','50','50']),answer:'6.50',wrong:{'5.150':'100 cents become a new dollar.','6':'There is 50 cents left over.','5.50':'3 coins of 50 cents make $1.50.'},then:counted(['$5','50','50','50']),after:'$5.50, $6.00, $6.50.',hint:'Two 50s make a dollar.'},
  {k:'drag',say:'Pay $2.70. Drag the money into the box.',pic:[box('z',80,68,100,36,'pale','',{flat:true,line:true}),...row(['$2','$5','50','20','10'],22)],move:['m0','m1','m2','m3','m4'],into:{z:['m0','m2','m3']},wrong:'Count the box. 2 dollars and 70 cents.',then:counted(['$2','50','20']),after:'$2, $2.50, $2.70.',hint:'The $2 note, then 70 cents.'},
  {k:'type',say:'One more. How much?',pic:row(['$10','$2','$2','$1','20','5']),answer:'15.25',wrong:{'15':'Add the cents after the point.','40':'Count money values, not numbers of pieces.','13.25':'There are two $2 notes.'},then:counted(['$10','$2','$2','$1','20','5']),after:'$15.25.',hint:'Notes and dollar coin first.'},
  {k:'choose',story:'A bun is $1.20.',say:'Which pays exactly?',pic:[pic('c','cookie',52,45,42),box('tag',112,45,44,26,'yellow','$1.20',{size:13})],options:[{t:'$1, 10¢, 10¢',ok:true},{t:'$1, 20¢, 10¢',why:'That is $1.30.'},{t:'50¢, 50¢, 10¢',why:'That is $1.10.'}],then:counted(['$1','10','10']),after:'$1.00, $1.10, $1.20.',hint:'Add up each set.'},
 ],
 film:{scenes:[
  {say:'Ben has been saving. He empties his money box.',pic:row(['50','$2','20','$1','50'])},
  {say:'How do we count it? Notes first, then coins.',pic:row(['50','$2','20','$1','50']).map((s,i)=>({...s,id:`k${i}`})),then:row(['$2','$1','50','50','20']).map((s,i)=>({...s,id:`k${[1,3,0,4,2][i]}`}))},
  {say:'Two dollars, then one more dollar.',pic:row(['$2','$1','50','50','20']),then:counted(['$2','$1','50','50','20']).filter(s=>!['n2','n3','n4'].includes(s.id))},
  {say:'Now fifty cents, and fifty cents. What do two fifties make?',pic:counted(['$2','$1','50','50','20']).filter(s=>!['n2','n3','n4'].includes(s.id)),ask:{options:['One dollar','Ten cents','Five thousand dollars'],ok:0,no:{1:'Fifty and fifty is one hundred cents.',2:'These are cents, not dollars.'}}},
  {say:'One dollar! So we are at four dollars.',pic:counted(['$2','$1','50','50','20']).filter(s=>!['n2','n3','n4'].includes(s.id)),then:counted(['$2','$1','50','50','20']).filter(s=>s.id!=='n4')},
  {say:'Then twenty cents more. What is the total?',pic:counted(['$2','$1','50','50','20']).filter(s=>s.id!=='n4'),ask:{options:['4 dollars 20 cents','24 dollars','3 dollars 120 cents'],ok:0,no:{1:'Keep cents after the point.',2:'One hundred of those cents is another dollar.'}}},
  {say:'Four dollars twenty.',pic:counted(['$2','$1','50','50','20']).filter(s=>s.id!=='n4'),then:counted(['$2','$1','50','50','20'])},
  {say:'Remember. Notes, then coins. A hundred cents is a new dollar.',pic:more(90),then:more(100)},
 ]},
};
export default lesson;
