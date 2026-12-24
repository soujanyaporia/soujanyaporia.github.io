import {box,pic,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {note} from './shared-things';

/**
 * Count your notes. The idea: start with the biggest note and count on by what each note is worth.
 * What children get wrong is counting the notes (10, 10 and 5 is "3 dollars").
 */
const W:Record<string,number>={'$2':126,'$5':133,'$10':141,'$50':156,'$100':162};
const line=(vs:string[],y=40,u=.26,gap=5,id='c'):Picture=>{const all=vs.reduce((n,v)=>n+W[v]*u,0)+gap*(vs.length-1);let x=80-all/2;return vs.map((v,i)=>{const s=note(`${id}${i}`,x+W[v]*u/2,y,v,u);x+=W[v]*u+gap;return s;});};
const counts=(p:Picture,ns:number[],y=66):Picture=>[...p,...ns.map((n,i)=>text(`n${i}`,p[i].x,y,`$${n}`,10,'blue',{d:250+i*350}))];
const add=(v:number):Picture=>[...line(Array(v).fill('$10'),34,.2,3),text('t',80,70,`$${v*10}`,22,'blue')];
const fill=(v:number):Picture=>[box('h',106,30,94,42,'pale',undefined,{flat:true}),note('a',34,28,'$10',.26),...Array.from({length:v},(_,i)=>note(`b${i}`,76+i%3*30,20+Math.floor(i/3)*18,'$2',.21)),text('t',80,76,`$${10+v*2}`,20,'blue')];
const mixed=line(['$10','$10','$5'],38);
const lesson:FlowLesson={
 can:'count dollar notes, starting with the biggest',
 beats:[
  {k:'slide',say:'Slide to add $10 notes. Make $40.',min:1,max:5,start:1,goal:4,pic:add,off:v=>`That is $${v*10}. We want $40.`,after:'10, 20, 30, 40. Four notes make 40 dollars.',hint:'Each note is 10 dollars.'},
  {k:'choose',say:'Which is more money?',pic:[...['a','b','c'].map((id,i)=>note(id,42,24+i*20,'$2',.26)),note('d',116,44,'$10',.3)],options:[{t:'The one $10 note',ok:true},{t:'The three $2 notes',why:'Count them: 2, 4, 6. Is 6 more than 10?'},{t:'The same',why:'Read the number on each note.'}],after:'1 note of 10 dollars beats 3 notes of 2 dollars.',hint:'Count the dollars, not the notes.'},
  {k:'tap',say:'Which note do we count first? Tap it.',pic:line(['$5','$2','$10']),hit:['c0','c1','c2'],ok:['c2'],wrong:'Find the biggest number.',then:counts(line(['$10','$5','$2']),[10,15,17]),after:'10, then 15, then 17 dollars.',hint:'Start with the biggest.'},
  {k:'choose',story:'Aisha says, “I have 3 dollars.”',say:'Is she right?',pic:mixed,options:[{t:'No, it is $25',ok:true},{t:'Yes, $3',why:'3 is how many notes. Read the numbers.'},{t:'No, it is $30',why:'The last note says 5, not 10.'}],then:counts(mixed,[10,20,25]),after:'10, 20, 25 dollars.',hint:'What is on each note?'},
  {k:'type',say:'How many dollars?',pic:line(['$10','$5','$2','$2']),answer:'19',wrong:{'4':'That is how many notes.','17':'There are two 2 dollar notes.','15':'Count the 2 dollar notes too.'},then:counts(line(['$10','$5','$2','$2']),[10,15,17,19]),after:'10, 15, 17, 19 dollars.',hint:'Start at 10, then count on.'},
  {k:'slide',say:'Add $2 notes to make $20.',min:0,max:6,start:0,goal:5,pic:fill,off:v=>`That is $${10+v*2}. We want $20.`,after:'10, 12, 14, 16, 18, 20.',hint:'Count on in twos from 10.'},
  {k:'drag',say:'Pay $17. Put the notes in the box.',pic:[box('z',80,66,130,40,'pale',undefined,{flat:true,line:true}),...line(['$5','$50','$10','$2'],20,.2,7)],move:['c0','c1','c2','c3'],into:{z:['c0','c2','c3']},wrong:'Count the box again. We want 17.',then:counts(line(['$10','$5','$2'],40),[10,15,17],68),after:'10, 15, 17.',hint:'Start with the 10.'},
  {k:'type',say:'Now with a $50 note. How many dollars?',pic:line(['$50','$10','$10','$5'],40,.22,5),answer:'75',wrong:{'4':'That is how many notes.','70':'Do not forget the 5 dollar note.','65':'There are two 10 dollar notes.'},then:counts(line(['$50','$10','$10','$5'],40,.22,5),[50,60,70,75]),after:'50, 60, 70, 75 dollars.',hint:'Start at 50.'},
  {k:'choose',story:'A toy bus costs $20.',say:'Which notes are just right?',pic:[pic('t','bus',52,45,46),box('tag',116,45,42,26,'yellow','$20',{size:14})],options:[{t:'$10, $5 and $5',ok:true},{t:'$10, $5 and $2',why:'That makes 17. It is not enough.'},{t:'$10, $10 and $2',why:'That makes 22. It is too much.'}],then:counts(line(['$10','$5','$5']),[10,15,20]),after:'10, 15, 20.',hint:'Count each choice.'},
 ],
 film:{scenes:[
  {say:'Jun opens his red packets. Look at all these notes!',pic:line(['$2','$10','$5'],45,.3,6)},
  {say:'Jun says he has three dollars. Is that right?',pic:[pic('b','boy',80,18,24),...line(['$2','$10','$5'],60,.3,6)],ask:{options:['No, he has more','Yes'],ok:0,no:{1:'Three is how many notes he has. Look at the numbers on them.'}}},
  {say:'No! Each note tells you how much it is worth.',pic:line(['$2','$10','$5'],45,.3,6),then:counts(line(['$2','$10','$5'],45,.3,6),[2,10,5],70)},
  {say:'Put the biggest note first. Then the next biggest.',pic:line(['$2','$10','$5'],40,.3,6).map((s,i)=>({...s,id:['e','f','g'][i]})),then:line(['$10','$5','$2'],40,.3,6).map((s,i)=>({...s,id:['f','g','e'][i]}))},
  {say:'Start with ten dollars.',pic:line(['$10','$5','$2'],40,.3,6),then:[...line(['$10','$5','$2'],40,.3,6),text('n0',line(['$10','$5','$2'],40,.3,6)[0].x,68,'$10',11,'blue')]},
  {say:'Now five more. What do we say?',pic:[...line(['$10','$5','$2'],40,.3,6),text('n0',line(['$10','$5','$2'],40,.3,6)[0].x,68,'$10',11,'blue')],ask:{options:['15','11','50'],ok:0,no:{1:'This note is five dollars, not one.',2:'Add five to ten.'}}},
  {say:'Fifteen. Then two more makes seventeen dollars.',pic:[...line(['$10','$5','$2'],40,.3,6),text('n0',line(['$10','$5','$2'],40,.3,6)[0].x,68,'$10',11,'blue')],then:counts(line(['$10','$5','$2'],40,.3,6),[10,15,17],68)},
  {say:'Remember. Biggest first, then count on.',pic:counts(line(['$10','$5','$2'],40,.3,6),[10,15,17],68)},
 ]},
};
export default lesson;
