import {box,dot,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {at,dir,mark,onP,seg,type P} from './shared-angles';

/**
 * Name an angle. The idea: walk point, corner, point; the corner letter is always in the middle.
 * What children get wrong: they put an end letter in the middle, or name the angle by an end.
 */
const lt=(id:string,p:P,t:string,fill:Paint='ink',dx=0,dy=0):Picture=>[text(id,p[0]+dx,p[1]+dy+3,t,10,fill)];
/** A, the corner B, C. `hot` marks the angle. */
const A:P=[120,20],B:P=[40,68],C:P=[134,68];
const abc=(hot=true,v:'B'|''=''):Picture=>[...(hot?[mark('m',B[0],B[1],18,0,dir(B,A))]:[]),seg('ba',B,A,'ink',2),seg('bc',B,C,'ink',2),...lt('A',A,'A','ink',8,-3),...lt('B',B,'B',v?'red':'ink',-9,3),...lt('C',C,'C','ink',9,0)];
/** An ant walking from A down to B and along to C. */
const walk=(s:number):Picture=>{const p:P=s<=5?[A[0]+(B[0]-A[0])*s/5,A[1]+(B[1]-A[1])*s/5]:[B[0]+(C[0]-B[0])*(s-5)/5,B[1]];const passed=['A',...(s>=5?['B']:[]),...(s>=10?['C']:[])];return [...abc(s>=10),dot('ant',p[0],p[1],3.6,'red'),text('w',80,87,`Walked: ${passed.join(' ')}`,9,'blue')];};
const D:P=[30,22],E:P=[122,32],F:P=[92,72];
const def=(on:boolean):Picture=>[...(on?[mark('m',E[0],E[1],14,dir(E,D),dir(E,F))]:[]),seg('ed',E,D,'ink',2),seg('ef',E,F,'ink',2),...lt('D',D,'D','ink',-8),...lt('E',E,'E',on?'red':'ink',9,0),...lt('F',F,'F','ink',0,9),...[D,E,F].map((p,i)=>dot(`p${i}`,p[0],p[1],3,'blue'))];
/** Three letter tiles and three places. */
const tiles=(done:boolean):Picture=>[...[0,1,2].map(i=>box(`z${i}`,50+i*30,66,24,24,i===1?'yellow':'pale','',{flat:true,line:true})),box('P',done?50:40,done?66:20,18,18,'sky','P',{size:11}),box('Q',done?80:70,done?66:20,18,18,'sky','Q',{size:11}),box('R',done?110:100,done?66:20,18,18,'sky','R',{size:11}),text('k',136,23,'corner: Q',8,'red')];
/** Two angles at one corner: names need three letters. */
const O:P=[44,70],K:P=at(44,70,66,55),L:P=at(44,70,94,25),M:P=[140,70];
const fan=(hot:number):Picture=>[...(hot?[mark('m',O[0],O[1],24,hot===1?25:0,hot===1?55:25)]:[]),seg('a',O,K,'ink',1.8),seg('b',O,L,'ink',1.8),seg('c',O,M,'ink',1.8),...lt('O',O,'O','ink',-9,2),...lt('K',K,'K','ink',3,-6),...lt('L',L,'L','ink',8,-1),...lt('M',M,'M','ink',9,0)];
const prot=(v:number,show=false):Picture=>[...onP(v,'left'),...(show?[text('nm',22,16,'∠XYZ',9,'red')]:[])];
const lesson:FlowLesson={
 can:'name an angle with three letters, with the corner letter in the middle',
 beats:[
  {k:'slide',say:'Walk the ant from A to C. Watch the letters.',min:0,max:10,start:0,goal:10,pic:walk,off:v=>v<5?'Keep going. The ant has not reached the corner.':'You reached the corner. Carry on to C.',after:'A, B, C. The corner B is in the middle, so this is angle ABC.',hint:'Slide all the way to the right.'},
  {k:'tap',say:'Tap the corner of this angle.',pic:def(false),hit:['p0','p1','p2'],ok:['p1'],wrong:{p0:'D is at the end of one line. Where do the lines meet?',p2:'F is at the end of a line. Find where the two lines meet.'},then:def(true),after:'The corner is E. So E goes in the middle: angle DEF.',hint:'Find where the two lines meet.'},
  {k:'choose',say:'Which names this angle?',pic:def(true),options:[{t:'∠DEF',ok:true},{t:'∠EDF',why:'That puts D in the middle. Is the marked corner at D?'},{t:'∠DFE',why:'F is in the middle there, but the mark is not at F.'}],after:'∠ means angle. E is in the middle.',hint:'Which letter sits at the mark?'},
  {k:'choose',story:'Tom sees arms from B to A and to C. He calls it ∠ACB.',say:'What is wrong with his name?',pic:abc(true),options:[{t:'The corner B must be in the middle',ok:true},{t:'He should start with B',why:'Starting with B still leaves another letter in the middle.'},{t:'Nothing is wrong',why:'∠ACB has its corner at C. Is the mark at C?'}],then:abc(true,'B'),after:'∠ABC, or ∠CBA. Both have B in the middle.',hint:'Read the middle letter of ∠ACB.'},
  {k:'drag',say:'The corner is Q. Put P, Q, R in order to name it.',pic:tiles(false),move:['P','Q','R'],into:{z0:['P'],z1:['Q'],z2:['R']},wrong:'Put the corner letter in the middle place, P first and R last.',then:tiles(true),after:'∠PQR. You could also say ∠RQP.',hint:'The yellow place is for the corner.'},
  {k:'choose',say:'The purple angle sits between OL and OM. Name it.',pic:fan(2).map(s=>s.id==='m'?{...s,fill:'purple' as Paint}:s),options:[{t:'∠LOM',ok:true},{t:'∠O',why:'Three lines meet at O, so O alone could mean several angles.'},{t:'∠KOM',why:'That is the big angle, from OK all the way to OM.'}],after:'With several angles at one corner, three letters say which one.',hint:'Name a point, the corner, then the other point.'},
  {k:'many',say:'Tap every name for the marked angle.',pic:fan(1),cards:['∠KOL','∠LOK','∠OKL','∠KOM','∠O'],ok:[0,1],wrong:{2:'That puts K in the middle. The corner is O.',3:'M is not on this angle.',4:'O alone is not enough here. Which angle at O?'},after:'∠KOL and ∠LOK are the same angle, read either way.',hint:'The middle letter is O. Which two arms hold the mark?'},
  {k:'slide',say:'Open angle XYZ on the protractor to 70°.',min:10,max:170,step:10,start:130,goal:70,pic:v=>prot(v),off:v=>v<70?`That is ${v}°. Open it more.`:`That is ${v}°. Close it a little.`,then:prot(70,true),after:'∠XYZ is 70°. Count from 0 on the still arm.',hint:'Read the blue numbers, starting at 0 on the left.'},
  {k:'choose',story:'Aisha draws the path she walks: home H, the bus stop B, then school S.',say:'Which names the turn at the bus stop?',pic:[seg('a',[30,24],[72,68],'ink',2),seg('b',[72,68],[136,48],'ink',2),mark('m',72,68,16,dir([72,68],[136,48]),dir([72,68],[30,24])),dot('h',30,24,6.5,'blue','H'),dot('bb',72,68,6.5,'orange','B'),dot('s',136,48,6.5,'green','S')],options:[{t:'∠HBS',ok:true},{t:'∠HSB',why:'S is in the middle there. The turn is not at school.'},{t:'∠BHS',why:'That is an angle at home, not at the bus stop.'}],after:'The bus stop is the corner, so B goes in the middle.',hint:'The corner is where she turns.'},
 ],
 film:{scenes:[
  {say:'An ant is going for a walk along two lines.',pic:walk(0),then:walk(2)},
  {say:'It walks to the corner B, turns, and heads to C.',pic:walk(2),then:walk(5)},
  {say:'Then on to C. It passed A, then B, then C.',pic:walk(5),then:walk(10)},
  {say:'The name of the angle is the path. Which letter is in the middle?',pic:abc(true),ask:{options:['B, the corner','A, the start'],ok:0,no:{1:'The ant started at A. What did it pass on the way?'}}},
  {say:'B is in the middle, because the corner is in the middle of the walk.',pic:abc(true),then:[...abc(true,'B'),text('n',80,87,'∠ABC',11,'red')]},
  {say:'Walk the other way, from C. Is this still the same angle?',pic:[...abc(true,'B'),text('n',80,87,'∠CBA',11,'red')],ask:{options:['Yes, same corner','No, a new angle'],ok:0,no:{1:'The lines and the corner have not moved.'}}},
  {say:'Yes. Both ends can swap. The corner stays in the middle.',pic:[...abc(true,'B'),text('n',80,87,'∠CBA',11,'red')],then:[...abc(true,'B'),text('n',80,87,'∠CBA or ∠ABC',10,'red')]},
  {say:'Here two angles share one corner. So we need all three letters.',pic:fan(1),then:fan(2)},
  {say:'Remember: the middle letter is the corner.',pic:def(false),then:[...def(true),text('n',42,70,'∠DEF',11,'red')]},
 ]},
};
export default lesson;
