import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {balance,load} from './shared-ratio';

/**
 * Solve for the letter. The idea: x went through a machine step by step; walk back, undoing the last step first.
 * What children get wrong: they repeat the same operation instead of the opposite one, or undo in the wrong order.
 */
/** A number goes in on the left, through the steps, and comes out on the right. `back` shows the undoing row. */
const machine=(steps:string[],start:string,end:string,back:string[]=[],mids:string[]=[],top=back.length?28:45):Picture=>{const n=steps.length,xs=Array.from({length:n+2},(_,i)=>80+(i-(n+1)/2)*(n===1?48:40));
 const chip=(id:string,x:number,y:number,t:string,fill:'yellow'|'white'|'sky'|'lime'):Picture[number]=>box(id,x,y,n===1?34:28,18,fill,t,{size:11,line:true});
 const arrow=(id:string,x:number,y:number,x2:number):Picture[number]=>({id,k:'line',x,y,x2,y2:y,arrow:true,w:1.2});
 const gap=n===1?19:15.5;
 return [chip('in',xs[0],top,start,'sky'),...steps.map((s,i)=>chip(`s${i}`,xs[i+1],top,s,'yellow')),chip('out',xs[n+1],top,end,'sky'),...xs.slice(1).map((x,i)=>arrow(`a${i}`,xs[i]+gap,top,x-gap)),
  ...(back.length?[...back.map((s,i)=>chip(`u${i}`,xs[n-i],64,s,'lime')),chip('uo',xs[n+1],64,end,'sky'),chip('ui',xs[0],64,mids[0]??'?','white'),...xs.slice(1).map((x,i)=>arrow(`b${i}`,x-gap,64,xs[i]+gap))]:[])];};
const scale=(b:number,l:number,r:number,t:string):Picture=>[...balance(),...load('L',0,b,l),...load('R',1,0,r),text('eq',80,12,t,11)];
const lesson:FlowLesson={
 can:'solve for a letter by undoing each step, last step first',
 beats:[
  {k:'slide',say:'x goes in, 7 is added, 12 comes out. Slide x.',min:0,max:9,start:1,goal:5,pic:v=>machine(['+ 7'],String(v),String(v+7)),off:v=>`${v} + 7 = ${v+7}. We want 12 to come out.`,after:'x = 5. Going back from 12, you take away 7.',hint:'What plus 7 makes 12?'},
  {k:'tap',say:'x + 7 = 12. Tap the step that undoes + 7.',pic:[...machine(['+ 7'],'x','12'),box('a',36,70,30,17,'white','+ 7',{size:11,line:true}),box('b',80,70,30,17,'white','− 7',{size:11,line:true}),box('c',124,70,30,17,'white','× 7',{size:11,line:true})],hit:['a','b','c'],ok:['b'],wrong:{a:'That adds 7 again. Start at 12 and go back: would 19 be x?',c:'Multiplying does not take the 7 away.'},then:machine(['+ 7'],'x','12',['− 7'],['5']),after:'− 7 undoes + 7: 12 − 7 = 5.',hint:'The opposite of adding.'},
  {k:'choose',say:'x goes × 4 and gives 28. How do we go back?',pic:machine(['× 4'],'x','28'),options:[{t:'÷ 4',ok:true},{t:'× 4',why:'That makes it even bigger. x was smaller than 28.'},{t:'− 4',why:'− 4 undoes adding 4. Here x was multiplied.'}],then:machine(['× 4'],'x','28',['÷ 4'],['7']),after:'Dividing undoes multiplying: x = 7.',hint:'What is the opposite of times?'},
  {k:'drag',say:'3x + 4 = 19. Drag the undo steps into place.',pic:[...machine(['× 3','+ 4'],'x','19',[],[],28),box('z1',100,62,26,16,'white','',{flat:true,line:true}),box('z2',60,62,26,16,'white','',{flat:true,line:true}),{id:'go',k:'line',x:85,y:62,x2:75,y2:62,arrow:true,w:1.4},text('t1',100,81,'first undo',7),text('t2',60,81,'then',7),box('p1',136,58,24,13,'yellow','− 4',{size:9}),box('p2',136,76,24,13,'yellow','÷ 3',{size:9}),box('p3',22,58,24,13,'yellow','+ 4',{size:9}),box('p4',22,76,24,13,'yellow','× 3',{size:9})],move:['p1','p2','p3','p4'],into:{z1:['p1'],z2:['p2']},wrong:'Undo the last step first, using its opposite.',then:machine(['× 3','+ 4'],'x','19',['− 4','÷ 3'],['5']),after:'19 − 4 = 15, then 15 ÷ 3 = 5.',hint:'+ 4 happened last, so it comes off first.'},
  {k:'watch',say:'The same thing on the balance: take 4, then share.',pic:scale(3,4,19,'3x + 4 = 19'),then:scale(3,0,15,'3x = 15'),after:'Each step is done to both sides. 3x = 15, so x = 5.'},
  {k:'type',say:'Solve 2x − 5 = 9.',pic:machine(['× 2','− 5'],'x','9'),answer:'7',wrong:{'2':'Undo − 5 by adding 5, not taking it away.','14':'That is 2x. Halve it.','4':'That is 9 − 5. To undo − 5, add 5.'},then:machine(['× 2','− 5'],'x','9',['+ 5','÷ 2'],['7']),after:'9 + 5 = 14, then 14 ÷ 2 = 7.',hint:'Add 5 first, then divide by 2.'},
  {k:'choose',story:'Jun solves x + 9 = 15 by writing x = 15 + 9.',say:'What is wrong?',pic:machine(['+ 9'],'x','15'),options:[{t:'He should subtract 9',ok:true},{t:'He should divide by 9',why:'Dividing undoes multiplying. Here 9 was added.'},{t:'Nothing is wrong',why:'Put 24 back in: is 24 + 9 equal to 15?'}],then:machine(['+ 9'],'x','15',['− 9'],['6']),after:'x = 15 − 9 = 6. Check: 6 + 9 = 15.',hint:'Check his x in the first line.'},
  {k:'type',say:'Solve 6y = 42.',pic:machine(['× 6'],'y','42'),answer:'7',wrong:{'36':'6y means 6 × y. Divide instead of taking away.','48':'Dividing undoes times 6.','252':'That multiplies again. Go back, not forward.'},then:machine(['× 6'],'y','42',['÷ 6'],['7']),after:'42 ÷ 6 = 7.',hint:'6 times what makes 42?'},
  {k:'type',story:'Mei buys 5 equal notebooks and pays a $3 bag fee. The bill is $28.',say:'Solve 5n + 3 = 28. What is n?',pic:machine(['× 5','+ 3'],'n','28'),answer:'5',unit:'$',wrong:{'25':'That is 5 notebooks. Share it by 5.','31':'Take 3 away. Do not add.','6':'Undo + 3 first: 28 − 3.'},then:machine(['× 5','+ 3'],'n','28',['− 3','÷ 5'],['5']),after:'28 − 3 = 25, and 25 ÷ 5 = 5.',hint:'The bag fee came last.'},
  {k:'many',say:'Tap every equation where x = 6.',cards:['x + 8 = 14','3x = 18','2x + 1 = 14','x − 2 = 8','4x − 4 = 20'],ok:[0,1,4],wrong:{2:'2 × 6 + 1 is 13, not 14.',3:'6 − 2 is 4, not 8.'},after:'Put 6 in and check that both sides are equal.',hint:'Swap x for 6 in each card.'},
 ],
 film:{scenes:[
  {say:'Siti has a number machine. A secret number goes in: x.',pic:machine(['× 3','+ 4'],'x','?')},
  {say:'It is tripled, then four is added. Out comes nineteen.',pic:machine(['× 3','+ 4'],'x','?'),then:machine(['× 3','+ 4'],'x','19')},
  {say:'To find x, we walk back. Which step do we undo first?',pic:machine(['× 3','+ 4'],'x','19'),ask:{options:['The plus four','The times three'],ok:0,no:{1:'Think of socks and shoes. The last thing on comes off first.'}}},
  {say:'The last step first. Take away four to get fifteen.',pic:machine(['× 3','+ 4'],'x','19'),then:machine(['× 3','+ 4'],'x','19',['− 4','?'],['?'])},
  {say:'Now undo the times three.',pic:machine(['× 3','+ 4'],'x','19',['− 4','?'],['?']),ask:{options:['Divide by three','Times three'],ok:0,no:{1:'Times three would make it bigger still. We are going back.'}}},
  {say:'Fifteen divided by three is five. So x is five.',pic:machine(['× 3','+ 4'],'x','19',['− 4','?'],['?']),then:machine(['× 3','+ 4'],'x','19',['− 4','÷ 3'],['5'])},
  {say:'Check it. Five, tripled, plus four. Nineteen!',pic:machine(['× 3','+ 4'],'x','19',['− 4','÷ 3'],['5']),then:machine(['× 3','+ 4'],'5','19')},
  {say:'Undo each step with its opposite, last step first.',pic:machine(['× 3','+ 4'],'x','19'),then:machine(['× 3','+ 4'],'x','19',['− 4','÷ 3'],['x'])},
 ]},
};
export default lesson;
