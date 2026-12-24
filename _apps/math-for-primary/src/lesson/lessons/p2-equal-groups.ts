import {box,text} from '../../stage/kit';
import type {Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {array,plates,say} from './shared-numbers';

/**
 * From groups to times. The idea: when every group is the same size, "4 groups of 3" is written 4 × 3.
 * What children miss: 4 × 3 is not 4 + 3, and unequal groups cannot be multiplied.
 */
const grp=(n:number,each:number,label='',y=40):Picture=>[...plates({n,each,y,w:Math.min(156,n*44),cols:Math.min(each,each>3?3:2),r:Math.min(6.5,n>3?5.6:6.5)}),...(label?say(label,77,12):[])];
const adds=(n:number,each:number)=>Array(n).fill(each).join(' + ');
/** Unequal plates: 3, 3, 2, 3. */
const uneven:Picture=grp(4,3).filter(s=>s.id!=='c8');
const rows=(r:number,c:number,label:string,turn=false):Picture=>{const g=Math.min(14,62/Math.max(4,r));return [...array('a',r,c,80-(c-1)*g/2,38-(r-1)*g/2,g,'orange',turn),...say(label,84)];};
const lesson:FlowLesson={
 can:'turn equal groups into a times sentence and work it out',
 beats:[
  {k:'slide',say:'Each plate has 3 buns. Slide to make 4 plates.',min:1,max:4,start:1,goal:4,pic:v=>grp(v,3,adds(v,3)),off:v=>`That is ${v} plate${v>1?'s':''}. We want 4.`,after:'4 groups of 3. 3 + 3 + 3 + 3 = 12.',hint:'Slide to the end.'},
  {k:'slide',say:'Now put 5 buns on every plate.',min:1,max:6,start:2,goal:5,pic:v=>grp(3,v,`3 groups of ${v}`),off:v=>v<5?`Only ${v} on each. Add more.`:'Too many on each plate.',then:grp(3,5,'3 × 5 = 15'),after:'3 groups of 5 is written 3 × 5. That is 15.',hint:'Slide until each plate has 5.'},
  {k:'tap',say:'One plate spoils the equal groups. Tap it.',pic:uneven,hit:['plate0','plate1','plate2','plate3'],ok:['plate2'],wrong:{plate0:'This plate has 3. Count the others.',plate1:'This plate has 3, like two more plates.',plate3:'This plate has 3. Which one is different?'},then:grp(4,3,'4 × 3'),after:'Times only works when every group is the same.',hint:'Count each plate.'},
  {k:'choose',say:'Which is the same as 2 + 2 + 2 + 2 + 2?',pic:grp(5,2),options:[{t:'5 × 2',ok:true},{t:'5 + 2',why:'That is just 7 buns. Count all the buns.'},{t:'2 × 2',why:'That is only 2 groups. How many plates are here?'}],then:grp(5,2,'5 × 2 = 10'),after:'5 groups of 2: 5 × 2 = 10.',hint:'Count the plates, then what is on each.'},
  {k:'choose',story:'Mei says 4 × 3 is 7.',say:'What did she do?',pic:grp(4,3),options:[{t:'She added 4 and 3',ok:true},{t:'She counted right',why:'Count every bun on the plates.'},{t:'She took away',why:'4 take 3 is 1, not 7.'}],then:grp(4,3,'4 × 3 = 12'),after:'4 × 3 means 4 groups of 3: 12, not 7.',hint:'What does the plate picture show?'},
  {k:'drag',say:'Make 3 × 4. Drag the cards.',pic:[...plates({n:3,each:4,y:58,w:126,cols:2,r:4}),box('n',24,16,22,22,'sky','3',{size:13}),box('m',136,16,22,22,'lime','4',{size:13}),box('z0',58,16,24,24,'pale','',{flat:true,line:true}),text('t',80,21,'×',14),box('z1',102,16,24,24,'pale','',{flat:true,line:true})],move:['n','m'],into:{z0:['n'],z1:['m']},wrong:'First the number of plates, then how many on each.',after:'3 plates with 4 on each: 3 × 4.',hint:'How many plates?'},
  {k:'type',say:'Buns in rows. How many in 3 rows of 4?',pic:rows(3,4,'3 rows of 4'),answer:'12',wrong:{'7':'Count all the buns, not 3 and 4.','9':'Each row has 4.'},then:rows(3,4,'3 × 4 = 12'),after:'Rows are groups too: 3 × 4 = 12.',hint:'Count one row, then add the others.'},
  {k:'watch',say:'Turn the rows on their side. Watch.',pic:rows(3,4,'3 × 4'),then:rows(4,3,'4 × 3',true),after:'4 rows of 3 is the same buns: still 12.',hint:'Count again.'},
  {k:'choose',say:'You know 5 × 3 = 15. What is 3 × 5?',pic:rows(5,3,'5 × 3 = 15'),options:[{t:'15',ok:true},{t:'8',why:'That is 5 + 3. Turn the picture and count.'},{t:'53',why:'Numbers do not sit side by side. Count the dots.'}],then:rows(3,5,'3 × 5 = 15',true),after:'Turned round, the total stays the same.',hint:'Turn the picture.'},
  {k:'many',say:'Tap every one that means 4 × 2.',cards:['2 + 2 + 2 + 2','4 + 2','4 groups of 2','2 rows of 4','4 + 4 + 4 + 4'],ok:[0,2,3],wrong:{1:'4 + 2 is 6. That is not 4 groups.',4:'That is 4 groups of 4.'},after:'Groups, adds and rows can all show 4 × 2.',hint:'4 × 2 is 8 dots.'},
  {k:'type',story:'At a hawker stall, 5 bowls each have 2 fish balls.',say:'How many fish balls altogether?',pic:grp(5,2),answer:'10',wrong:{'7':'That is 5 + 2. Count every fish ball.','5':'That is the number of bowls.'},then:grp(5,2,'5 × 2 = 10'),after:'5 × 2 = 10 fish balls.',hint:'5 groups of 2.'},
 ],
 film:{scenes:[
  {say:'Aunty Siti is packing buns. Three on a plate.',pic:grp(1,3,'3 buns')},
  {say:'She fills four plates, three buns each.',pic:grp(1,3,'3 buns'),then:grp(4,3)},
  {say:'We could add: three, and three, and three, and three.',pic:grp(4,3),then:grp(4,3,'3 + 3 + 3 + 3')},
  {say:'Four groups of three. How can we write it shorter?',pic:grp(4,3,'3 + 3 + 3 + 3'),ask:{options:['Four times three','Four plus three','Four take three'],ok:0,no:{1:'Four plus three is only seven. Count the buns.',2:'Nothing is taken away here.'}}},
  {say:'Four times three. It means four groups of three, which is twelve.',pic:grp(4,3,'3 + 3 + 3 + 3'),then:grp(4,3,'4 × 3 = 12')},
  {say:'Now one plate gets only two. Can we still write times?',pic:uneven,ask:{options:['No, the groups differ','Yes, four times three'],ok:0,no:{1:'One plate has fewer. Then it is not four groups of three.'}}},
  {say:'Groups must be equal. Fill that plate again.',pic:uneven,then:grp(4,3,'equal groups')},
  {say:'Move the buns into rows. Three rows of four, or four rows of three: still twelve.',pic:rows(3,4,'3 × 4'),then:rows(4,3,'4 × 3',true)},
  {say:'Remember: equal groups let us say times.',pic:grp(4,3,'4 × 3 = 12'),then:rows(4,3,'4 × 3 = 12')},
 ]},
};
export default lesson;
