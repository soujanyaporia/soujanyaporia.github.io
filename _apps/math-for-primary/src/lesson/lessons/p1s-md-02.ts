import {box,pic} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {zone} from './shared-early';

/** The idea: fair sharing gives everyone the same amount; give one each, again and again. What children get wrong: giving unequal amounts, or confusing the number of friends with each share. */
const KIDS:Pic[]=['girl','boy','girl','boy','girl'];
/** Give out `g` cookies one at a time to n friends; the rest wait at the top. */
const share=(total:number,n:number,g:number):Picture=>{const x=(i:number)=>80+(i-(n-1)/2)*(n>4?29:36);return [...Array.from({length:n},(_,i)=>pic(`k${i}`,KIDS[i],x(i),66,22)),...Array.from({length:total},(_,c)=>{if(c>=g)return pic(`c${c}`,'cookie',80+((c-g)%8-3.5)*11,7+Math.floor((c-g)/8)*10,9.5);const who=c%n,row=Math.floor(c/n);return pic(`c${c}`,'cookie',x(who),46-row*9.6,9.5);})];};
const lesson:FlowLesson={
 can:'share things fairly and say how many each one gets',
 beats:[
  {k:'slide',say:'Slide to give out 12 cookies to 3 friends.',min:0,max:12,start:0,goal:12,pic:v=>share(12,3,v),off:()=>'Give them all out.',after:'Each friend gets 4. Fair!',hint:'One each, round and round.'},
  {k:'choose',say:'Is it fair now?',pic:share(8,2,8).map(s=>s.id==='c7'?{...s,x:(s as {x:number}).x-36,y:7.6}:s),options:[{t:'No',ok:true},{t:'Yes',why:'Count each pile. Are they the same?'}],then:share(8,2,8),after:'Fair means the same for everyone.',hint:'Count each pile.'},
  {k:'drag',say:'Share 6 cookies between 2 friends.',pic:[zone('a',44,58,62,46),zone('b',116,58,62,46),...Array.from({length:6},(_,i)=>pic(`c${i}`,'cookie',18+i*25,16,14))],move:['c0','c1','c2','c3','c4','c5'],into:{a:3,b:3},wrong:'One for this friend, one for that one.',then:share(6,2,6),after:'6 shared by 2 gives 3 each.',hint:'Take turns.'},
  {k:'type',say:'10 cookies, 5 friends. How many each?',pic:share(10,5,0),answer:'2',wrong:{'5':'5 is the number of friends.','10':'All the cookies cannot go to one friend.'},then:share(10,5,10),after:'Each friend gets 2.',hint:'Give one each, then again.'},
  {k:'slide',say:'Now give 15 cookies to 3 friends.',min:0,max:15,start:0,goal:15,pic:v=>share(15,3,v),off:()=>'Give out every one.',after:'15 shared by 3 gives 5 each.',hint:'Round and round.'},
  {k:'choose',story:'Ravi shares 8 cookies between 4 friends. He says each gets 4.',say:'What should it be?',pic:share(8,4,0),options:[{t:'2 each',ok:true},{t:'4 each',why:'4 friends times 4 would need 16.'},{t:'8 each',why:'Only 8 in all.'}],then:share(8,4,8),after:'8 shared by 4 is 2 each.',hint:'4 is the number of friends.'},
  {k:'type',say:'12 cookies, 4 friends. Each gets?',pic:share(12,4,0),answer:'3',wrong:{'4':'4 is the number of friends.','8':'Sharing is not taking away.'},then:share(12,4,12),after:'3 each, and none left.',hint:'Give out one each.'},
  {k:'tap',say:'Tap the fair share of 4.',pic:[box('a',28,45,44,62,'sky','',{flat:true}),box('b',80,45,44,62,'sky','',{flat:true}),box('c',132,45,44,62,'sky','',{flat:true}),...[[1,3],[2,2],[4,0]].flatMap((g,i)=>g.flatMap((c,j)=>Array.from({length:c},(_,k)=>pic(`d${i}_${j}_${k}`,'cookie',28+i*52-9+j*18,28+k*11,9.5))))],hit:['a','b','c'],ok:['b'],wrong:'Are both piles the same?',after:'2 and 2: fair.',hint:'Each side the same.'},
  {k:'many',say:'Tap every share that is fair.',cards:['3, 3, 3','4, 5, 4','2, 2','6, 4'],ok:[0,2],wrong:{1:'One friend got more.',3:'6 and 4 are not the same.'},after:'Same number for everyone.',hint:'All numbers equal.'},
 ],
 film:{scenes:[
  {say:'Mum baked twelve cookies. Three friends are waiting. Yum!',pic:share(12,3,0)},
  {say:'One for Mei, one for Ravi, one for Siti.',pic:share(12,3,0),then:share(12,3,3)},
  {say:'Round again, and again.',pic:share(12,3,3),then:share(12,3,9)},
  {say:'Three cookies are left. Who gets them?',pic:share(12,3,9),ask:{options:['One each','All to Mei'],ok:0,no:{1:'That is not fair. Everyone must have the same.'}}},
  {say:'One each! Now everyone has four.',pic:share(12,3,9),then:share(12,3,12)},
  {say:'A fourth friend comes. Share the twelve again.',pic:share(12,3,12),then:share(12,4,0)},
  {say:'With four friends, how many each?',pic:share(12,4,0),ask:{options:['3','4'],ok:0,no:{1:'Four each would need sixteen cookies.'}}},
  {say:'Three each. More friends, smaller shares. Still fair!',pic:share(12,4,0),then:share(12,4,12)},
 ]},
};
export default lesson;
