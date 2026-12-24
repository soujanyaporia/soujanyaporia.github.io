import {box,brace,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {cup,cups,rows,units} from './shared-ratio';

/**
 * Equal ratios. The idea: scale every number by the same amount (copy the whole group, or split it into equal trays).
 * What children get wrong: they add or take away the same amount from each number.
 */
/** n lots of the 2 : 3 drink, one lot to a row. */
const lots=(n:number):Picture=>[...Array.from({length:n},(_,j)=>cups(`j${j}`,12,45-(n-1)*9+j*18,[{n:2,fill:'red'},{n:3,fill:'sky'}],10)).flat(),text('r',122,50,`${2*n} : ${3*n}`,18)];
/** 8 syrup and 12 water shared into n trays. */
const trays=(n:number,a=8,b=12):Picture=>{const ok=a%n===0&&b%n===0;return [...Array.from({length:n},(_,j)=>{const x=80+(j-(n-1)/2)*37;return [box(`t${j}`,x,40,n===1?84:34,60,'pale','',{flat:true,line:true}),...(ok?[...cups(`c${j}`,x-(a/n*(n===1?9.5:8.5))/2,23,[{n:a/n,fill:'red'}],n===1?8:7),...Array.from({length:b/n},(_,i)=>{const c=n===1?6:3,w=n===1?8:7;return cup(`d${j}_${i}`,x-(Math.min(c,b/n)-1)*(w+1.5)/2+i%c*(w+1.5),40+Math.floor(i/c)*13,'sky',w);}).flat()]:[text(`q${j}`,x,45,'?',18)])];}).flat(),text('y',80,83,ok?`each tray  ${a/n} : ${b/n}`:'not equal trays',10,ok?'ink':'orange')];};
/** Two bars of the same unit size. */
const bars=(a:number,b:number,t='',u=14):Picture=>rows('r',[{name:'syrup',n:a,fill:'red',t},{name:'water',n:b,fill:'sky',t}],{x:92-Math.max(a,b)*u/2,y:30,u,h:16,gap:28});
const three=(a:number,b:number,c:number,u=9):Picture=>rows('z',[{name:'red',n:a,fill:'red'},{name:'blue',n:b,fill:'blue'},{name:'yellow',n:c,fill:'yellow'}],{x:92-Math.max(a,b,c)*u/2,y:20,u,h:15,gap:24});
const lesson:FlowLesson={
 can:'make equal ratios and write a ratio in its simplest form',
 beats:[
  {k:'slide',say:'A drink is 2 : 3. Slide until you have 8 syrup.',min:1,max:4,start:1,goal:4,pic:lots,off:v=>`That gives ${2*v} syrup. We want 8.`,after:'4 lots: 8 : 12. Both numbers were multiplied by 4.',hint:'Each row adds 2 syrup and 3 water.'},
  {k:'slide',say:'Now share 8 : 12 into the most equal trays.',min:1,max:4,start:1,goal:4,pic:v=>trays(v),off:v=>v===3?'3 trays cannot take 8 cups equally.':v===2?'Equal, but each tray can still be split again.':'Just one tray so far. Try more.',after:'4 trays of 2 : 3. We divided both numbers by 4.',hint:'Find the biggest number that divides both 8 and 12.'},
  {k:'choose',story:'Ben says, “Add 4 to both. So 2 : 3 is the same as 6 : 7.”',say:'What would you say to Ben?',pic:[...bars(2,3,'',13),text('a',80,80,'+4 cups each?',10,'orange')],options:[{t:'Multiply both, do not add',ok:true},{t:'Ben is right',why:'In 6 : 7, syrup is almost as much as water. Is that true of 2 : 3?'},{t:'He should add 6 to both',why:'Adding any number changes the taste. Think of lots of the whole group.'}],then:[...rows('r',[{name:'syrup',n:6,fill:'red'},{name:'water',n:9,fill:'sky'}],{x:38,y:30,u:12,h:16,gap:28}),text('a',80,80,'3 lots: 6 : 9',11)],after:'3 lots of 2 : 3 is 6 : 9. Adding would spoil it.',hint:'6 syrup is 3 lots. How much water is that?'},
  {k:'type',say:'2 : 5 = 6 : ? Key in the missing number.',pic:[...bars(2,5,'',20),text('q',80,80,'2 : 5 = 6 : ?',11)],then:[...bars(2,5,'3',20),text('q',80,80,'2 : 5 = 6 : 15',11)],answer:'15',wrong:{'9':'2 did not get 4 added. It was multiplied by 3.','5':'Each part now holds 3, the water parts too.','11':'That adds 6. Multiply 5 by the same number as 2.'},after:'Both multiplied by 3: 6 : 15.',hint:'2 became 6. How many times as much?'},
  {k:'many',say:'Tap every ratio equal to 3 : 4.',cards:['6 : 8','4 : 5','15 : 20','8 : 6','9 : 12','13 : 14'],ok:[0,2,4],wrong:{1:'1 was added to each. That is not the same ratio.',3:'This one is 4 : 3, with the order swapped.',5:'10 was added to each. Adding changes a ratio.'},after:'Each right one is 3 and 4 multiplied by the same number.',hint:'Can you multiply 3 and 4 by one number to get it?'},
  {k:'tap',say:'Tap the simplest form of 12 : 18.',pic:[...rows('s',[{name:'syrup',n:12,fill:'red'},{name:'water',n:18,fill:'sky'}],{x:34,y:14,u:6.5,h:10,gap:16}),box('a',42,62,34,22,'white','6 : 9',{size:11,line:true}),box('b',80,62,34,22,'white','2 : 3',{size:11,line:true}),box('c',118,62,34,22,'white','1 : 7',{size:11,line:true})],hit:['a','b','c'],ok:['b'],wrong:{a:'Equal, but 6 and 9 can both still be divided by 3.',c:'Taking 11 from both changes the ratio. Divide instead.'},after:'Divide both by 6. 2 and 3 share no more factors.',hint:'Keep dividing until nothing divides both.'},
  {k:'choose',say:'Simplify 6 : 9 : 12.',pic:three(6,9,12),options:[{t:'2 : 3 : 4',ok:true},{t:'3 : 6 : 9',why:'3 was taken away from each. Divide each by 3 instead.'},{t:'2 : 3 : 12',why:'The third number must be divided too.'}],then:three(2,3,4),after:'All three divided by 3. Every number gets the same treatment.',hint:'What divides 6, 9 and 12?'},
  {k:'type',say:'Key in the missing third number.',pic:[...three(4,3,5,9),text('e',80,84,'4 : 3 : 5 = 12 : 9 : ?',9)],then:[...three(4,3,5,9),text('q',132,36,'× 3',16,'orange'),text('e',80,84,'4 : 3 : 5 = 12 : 9 : 15',9)],answer:'15',wrong:{'13':'8 was added to the first. Multiplying is what keeps the ratio.','5':'The third number is multiplied too.','11':'6 was added to the second. Look for times, not plus.'},after:'Every number times 3: 12 : 9 : 15.',hint:'4 became 12. What is that, times?'},
  {k:'type',story:'A mural uses blue and white tiles in the ratio 5 : 3. It uses 40 blue tiles.',say:'How many white tiles?',pic:[...units('b',30,30,5,20,'blue','',17),...units('w',30,58,3,20,'white','?',17),brace('br',30,130,19,'40 blue',{over:true,size:8})],then:[...units('b',30,30,5,20,'blue','8',17),...units('w',30,58,3,20,'white','8',17),brace('br',30,130,19,'40 blue',{over:true,size:8})],answer:'24',wrong:{'38':'35 was added to 5, but adding to 3 does not keep the ratio.','8':'8 is one part. White has 3 parts.','120':'Multiply 3 by the size of one part, 8, not by 40.'},after:'40 is 5 lots of 8, so white is 3 lots of 8.',hint:'5 became 40. Do the same to 3.'},
 ],
 film:{scenes:[
  {say:'Siti mixed one jug of drink, two syrup and three water. It was perfect.',pic:cups('j0',51,45,[{n:2,fill:'red'},{n:3,fill:'sky'}],10),then:lots(1)},
  {say:'Now she needs three times as much. She makes the same jug three times.',pic:lots(1),then:lots(3)},
  {say:'Six to nine. It tastes the same, because every group is the same.',pic:lots(3),then:[...lots(3),text('m',122,70,'× 3 both',10,'orange')]},
  {say:'Jun takes a short cut. He just adds four cups to each.',pic:bars(2,3),then:bars(6,7)},
  {say:'Will Jun\u2019s drink taste the same?',pic:bars(6,7),ask:{options:['No, too sweet','Yes, the same'],ok:0,no:{1:'Six syrup is three groups of two. How much water would three groups need?'}}},
  {say:'Too sweet! Six syrup needs nine water, not seven.',pic:bars(6,7),then:[...bars(6,9),text('n',80,80,'6 : 9, not 6 : 7',10)]},
  {say:'It works backwards too. Eight to twelve can be packed into four equal trays.',pic:trays(1),then:trays(4)},
  {say:'So eight to twelve equals something smaller. What is it?',pic:[text('n',80,54,'8 : 12',28)],ask:{options:['Two to three','Four to eight'],ok:0,no:{1:'That takes four from each. Divide instead.'}}},
  {say:'Two to three. That is the simplest form: nothing else divides both.',pic:[text('n',80,54,'8 : 12',28)],then:[text('n',80,32,'8 : 12',18),text('m',80,70,'2 : 3',28,'orange')]},
  {say:'Remember: multiply or divide every number by the same amount. Never add.',pic:[text('a',80,32,'× and ÷',22,'green'),text('b',80,68,'+ and −',22,'grey')],then:[text('a',80,32,'× and ÷',22,'green'),text('b',80,68,'+ and −',22,'grey'),{id:'x',k:'line',x:50,y:61,x2:110,y2:61,fill:'red',w:2}]},
 ]},
};
export default lesson;
