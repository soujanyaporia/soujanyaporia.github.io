import {box,change,frac,pic,pie,strip,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {TableSpec} from '../tableTypes';
import type {FlowLesson} from '../types';

/**
 * Which slice is bigger? The idea: the more people share one cake, the smaller each slice.
 * What children miss: 1/8 looks bigger than 1/4 because 8 is bigger than 4.
 */
/** The real pizza on the table: friends sit down round it, and it is cut again for each of them. */
const share=(n:number):TableSpec=>({pies:[{id:'a',n,out:n>1?[0]:[],name:[1,n]}],friends:true}),pair=(a:number,b:number,k=1):TableSpec=>({pies:[{id:'a',n:a,out:Array.from({length:k},(_,i)=>i),name:[k,a]},{id:'b',n:b,out:Array.from({length:k},(_,i)=>i),name:[k,b]}]});
const cake=(id:string,x:number,n:number,on=1,r=26,y=42):Picture=>pie(id,x,y,r,n,on);
/** One bar cut into n equal parts, with its first part named. */
const cut=(n:number):Picture=>[...strip('s',14,40,132,26,n,1),text('n',80,76,`${n} equal parts. Each one is`,8),frac('f',142,73,1,n,9)];
const two=(a:number,b:number):Picture=>[...cake('a',42,a),...cake('b',118,b),frac('fa',42,80,1,a,8),frac('fb',118,80,1,b,8)];
/** The two slices lifted out and laid one on the other. */
const laid=(a:number,b:number):Picture=>[...pie('a',52,64,46,a,1,'orange').slice(0,1),...pie('b',52,64,46,b,1,'yellow').slice(0,1),frac('fa',122,30,1,a,12,'orange'),frac('fb',122,64,1,b,12,'yellow')];
const lesson:FlowLesson={
 can:'tell which slice is bigger, just by looking at the bottom number',
 beats:[
  {k:'slide',say:'Two friends share a pizza. Two more sit down. Press plus.',min:2,max:8,start:2,goal:4,pic:cut,table:share,count:['friend','friends'],off:v=>`${v} friends. We want 4.`,after:'Four friends, four equal slices. Each slice is one quarter.',thenTable:{...share(4),served:true},hint:'Press plus until 4 friends are at the table.'},
  {k:'slide',say:'Here come more! Keep going until 8 friends sit down. Watch the slice.',min:2,max:10,start:4,goal:8,pic:cut,table:share,count:['friend','friends'],off:v=>`That is ${v} friends. We need 8.`,after:'More friends, smaller slices. Each slice is one eighth.',thenTable:{...share(8),served:true},hint:'Keep pressing plus until there are 8 friends.'},
  {k:'slide',say:'You are hungry! Make the slices as big as you can.',min:2,max:10,start:8,goal:2,pic:cut,table:share,count:['friend','friends'],off:v=>`One ${['','','half','third','quarter','fifth','sixth','seventh','eighth','ninth','tenth'][v]} is not the biggest yet.`,after:'Only 2 friends, so each slice is big: one half.',hint:'Fewer friends, bigger slices.'},
  {k:'tap',say:'Two pizzas, the same size. Tap the one with the bigger slices.',pic:two(4,8),table:pair(4,8),thenTable:{lay:[4,8]},hit:['a0','b0'],ok:['a0'],wrong:'This pizza was cut into 8, so its slices are thin.',then:laid(4,8),after:'One quarter is bigger. One eighth fits inside it.',hint:'Which pizza was cut into fewer slices?'},
  {k:'choose',say:'You are very hungry! Which slice do you ask for?',table:{pies:[{id:'a',n:3,out:[0]},{id:'b',n:6,out:[0]},{id:'c',n:10,out:[0]}]},thenTable:{pies:[{id:'a',n:3,have:[0],name:[1,3]},{id:'b',n:6,have:[0],name:[1,6]},{id:'c',n:10,have:[0],name:[1,10]}]},pic:[pic('p','pizza',34,42,34),pic('b','boy',122,46,34)],options:[{t:'1/3 of the pizza',ok:true},{t:'1/6 of the pizza',why:'6 people share that one, so each slice is small.'},{t:'1/10 of the pizza',why:'That is shared by 10 people. You would get a tiny slice.'}],then:[...cake('a',30,3,1,21,40),...cake('b',80,6,1,21,40),...cake('c',130,10,1,21,40),frac('fa',30,76,1,3,8),frac('fb',80,76,1,6,8),frac('fc',130,76,1,10,8)],after:'Shared by only 3, so each slice is bigger.',hint:'Fewer people sharing means more for you.'},
  {k:'drag',say:'Drag the bigger fraction into the box.',pic:[box('z',80,62,60,38,'pale','',{flat:true,line:true}),box('p',46,20,26,26,'yellow','1/5',{size:9}),box('q',114,20,26,26,'orange','1/9',{size:9})],move:['p','q'],into:{z:['p']},wrong:'9 parts makes thin slices. Which one has fewer parts?',then:[...strip('a',14,28,132,20,5,1,'yellow'),...strip('b',14,58,132,20,9,1)],after:'One fifth is bigger than one ninth, even though 9 is more than 5.',hint:'The bottom number says how many share it.'},
  {k:'choose',story:'Mei says, “1/8 is bigger than 1/3, because 8 is bigger than 3.”',say:'What would you tell Mei?',table:pair(8,3),thenTable:{lay:[3,8]},pic:[pic('g','girl',26,44,34),frac('x',84,42,1,8,16),frac('y',128,42,1,3,16)],options:[{t:'More parts means smaller parts',ok:true},{t:'Mei is right',why:'Think of a real pizza. Do you get more when 8 share it, or when 3 share it?'},{t:'They are the same size',why:'Both have one part, but the parts are different sizes.'}],then:laid(3,8),after:'Lay them on each other: one third is much bigger.',hint:'Picture the pizza with 8 slices, then with 3.'},
  {k:'many',say:'Tap every slice that is smaller than 1/4.',cards:['1/2','1/3','1/5','1/6','1/10'],ok:[2,3,4],wrong:{0:'Half a cake is bigger than a quarter.',1:'Shared by 3 is bigger than shared by 4.'},after:'More than 4 parts, so every slice is thinner than a quarter.',hint:'They must be cut into more than 4 parts.'},
  {k:'choose',say:'Now 2 slices each. Which is more?',table:pair(5,8,2),thenTable:{pies:[{id:'a',n:5,have:[0,1],name:[2,5]},{id:'b',n:8,have:[0,1],name:[2,8]}]},pic:[...cake('a',42,5,2),...cake('b',118,8,2),frac('fa',42,80,2,5,8),frac('fb',118,80,2,8,8)],options:[{t:'2/5',ok:true},{t:'2/8',why:'2 slices each, but these slices are thinner.'},{t:'The same, both have 2',why:'Both have 2 slices. Are the slices the same size?'}],after:'The same number of slices, so the bigger slices win.',hint:'Both have 2 slices. Whose slices are bigger?'},
  {k:'type',say:'Which is the biggest? Key in its bottom number.',pic:[box('a',30,45,30,34,'sky','1/7',{size:11}),box('b',80,45,30,34,'lime','1/4',{size:11}),box('c',130,45,30,34,'pink','1/12',{size:11})],answer:'4',wrong:{'12':'12 parts makes the smallest slice of all.','7':'7 is not the fewest. Look again.','1':'All of them have 1 on top. Look underneath.'},then:[...strip('a',14,18,132,16,4,1,'lime'),...strip('b',14,45,132,16,7,1,'sky'),...strip('c',14,72,132,16,12,1,'pink')],after:'One quarter has the fewest parts, so it is the biggest slice.',hint:'Fewest parts, biggest slice.'},
 ],
 film:{scenes:[
  {say:'Here is one cake, just for you. Yum!',pic:[...cake('a',100,1,1,34,45),pic('b','boy',36,56,38)]},
  {say:'A friend comes. Cut it in two. Now you get one half.',pic:[...cake('a',80,1,1,32,44),pic('b','boy',26,58,30),pic('c','girl',134,58,30)],then:[...cake('a',80,2,1,32,44),pic('b','boy',26,58,30),pic('c','girl',134,58,30),frac('f',124,20,1,2,10,'orange')]},
  {say:'Two more friends come. Now there are four of you, and you get one quarter.',pic:[...cake('a',80,2,1,32,44),pic('b','boy',26,58,30),pic('c','girl',134,58,30)],then:[...cake('a',80,4,1,32,44),pic('b','boy',26,58,28),pic('c','girl',134,58,28),pic('d','boy',10,60,18),pic('e','girl',151,60,18),frac('f',124,20,1,4,10,'orange')]},
  {say:'Now eight friends share it. What happens to your slice?',pic:[...cake('a',80,4,1,32,44),frac('f',124,44,1,4,12,'orange')],ask:{options:['It gets smaller','It gets bigger','It stays the same'],ok:0,no:{1:'More friends are eating the same cake. Is there more for you, or less?',2:'It is still one cake. Eight people now need a slice.'}}},
  {say:'It gets smaller. One eighth is a thin little slice.',pic:cake('a',80,8,1,32,44),then:[...cake('a',80,8,1,32,44),frac('f',124,44,1,8,12,'orange')]},
  {say:'Look at the bottom number. It tells you how many share the cake.',pic:[frac('p',34,44,1,2,16),frac('q',80,44,1,4,16),frac('r',126,44,1,8,16)],then:[...cake('a',34,2,1,20,34),...cake('b',80,4,1,20,34),...cake('c',126,8,1,20,34),frac('p',34,72,1,2,11),frac('q',80,72,1,4,11),frac('r',126,72,1,8,11)]},
  {say:'So which is bigger, one third or one tenth?',pic:[frac('p',50,44,1,3,18),frac('q',110,44,1,10,18)],ask:{options:['One third','One tenth'],ok:0,no:{1:'Ten people share that one. Those slices are tiny.'}}},
  {say:'One third! Only three people share it, so every slice is big.',pic:[frac('p',50,44,1,3,18),frac('q',110,44,1,10,18)],then:[...cake('a',44,3,1,28,40),...cake('b',116,10,1,28,40),frac('p',44,80,1,3,8),frac('q',116,80,1,10,8)]},
  {say:'Remember: more people sharing, smaller slices.',pic:strip('s',14,44,132,26,3,1),then:change(strip('s',14,44,132,26,10,1),{})},
 ]},
};
export default lesson;
