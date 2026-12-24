import {box,line,pic,text} from '../../stage/kit';
import type {Pic,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';

/**
 * Picture graphs with a key. The idea: read the key first; every picture stands for that many, so count on in steps of it.
 * What children get wrong: counting the pictures and ignoring the key.
 */
type Row=[string,number];
const X=(i:number)=>55+i*13,Y=(j:number)=>14+j*22;
/** One star stands for `k`. `lit` shows the running count under the given row. */
const graph=(rows:Row[],k:number,o:{key?:boolean;lit?:number;p?:Pic;who?:string}={}):Picture=>[box('bg',80,45,156,88,'white',undefined,{flat:true}),line('ax',47,5,47,66,'ink',{w:1.1}),
 ...rows.flatMap(([t,n],j)=>[text(`t${j}`,43,Y(j)+3,t,8,'ink',{at:'end'}),...Array.from({length:n},(_,i)=>pic(`r${j}_${i}`,o.p??'star',X(i),Y(j),11.5,i*60))]),
 ...(o.lit===undefined?[]:Array.from({length:rows[o.lit][1]},(_,i)=>text(`c${i}`,X(i),Y(o.lit!)+10,String(k*(i+1)),6,'blue',{d:250+i*300}))),
 ...(o.key===false?[]:[box('kb',80,77,112,14,'pale',undefined,{flat:true,line:true}),pic('ks',o.p??'star',32,77,10),text('kt',85,80,`stands for ${k} ${o.who??'children'}`,8)])];
const sport:Row[]=[['Soccer',5],['Swim',3],['Chess',2]];
const lesson:FlowLesson={
 can:'use the key to read a picture graph',
 beats:[
  {k:'slide',say:'Each star is 2 children. Show 10 who like chess.',min:1,max:7,start:1,goal:5,pic:v=>graph([['Chess',v]],2,{lit:0}),off:v=>`${v} stars make ${v*2}. We need 10.`,after:'5 stars. Count 2, 4, 6, 8, 10.',hint:'Count in twos.'},
  {k:'slide',say:'Now each star is 5 children. Show 30.',min:1,max:8,start:2,goal:6,pic:v=>graph([['Dancing',v]],5,{lit:0}),off:v=>`${v} stars make ${v*5}. We need 30.`,after:'6 stars of 5 make 30.',hint:'Count in fives.'},
  {k:'choose',say:'How many children like soccer?',pic:graph(sport,5),options:[{t:'25',ok:true},{t:'5',why:'Each star is 5 children. Count in fives.'},{t:'30',why:'Count the stars again.'}],then:graph(sport,5,{lit:0}),after:'5 stars of 5 make 25.',hint:'Read the key.'},
  {k:'choose',story:'Mina says 2 more like soccer than swimming.',say:'How many more, really?',pic:graph(sport,4),options:[{t:'8',ok:true},{t:'2',why:'2 more stars. But each star stands for 4 children.'},{t:'20',why:'20 is all the soccer children.'}],then:graph(sport,4,{lit:0}),after:'2 more stars, each 4: that is 8 more.',hint:'Extra stars, then the key.'},
  {k:'type',say:'How many children like swimming?',pic:graph(sport,10),answer:'30',wrong:{'3':'Each star is 10 children.','13':'3 lots of 10, not 3 and 10.','20':'Count the stars again.'},then:graph(sport,10,{lit:1}),after:'3 stars of 10 make 30.',hint:'10, 20, 30.'},
  {k:'choose',say:'What should the key be?',pic:graph([['Cats',4]],3,{key:false}),options:[{t:'1 star is 3 cats',ok:true},{t:'1 star is 12 cats',why:'Then 4 stars would be 48.'},{t:'1 star is 4 cats',why:'4 stars of 4 are 16, not 12.'}],story:'This row shows 12 cats.',then:graph([['Cats',4]],3,{lit:0,who:'cats'}),after:'4 stars of 3 make 12.',hint:'4 lots of what make 12?'},
  {k:'type',say:'How many children altogether?',pic:graph(sport,2),answer:'20',wrong:{'10':'Each star is 2 children.','12':'Add all three rows, then use the key.','18':'Count all the stars again.'},after:'10 stars of 2 make 20.',hint:'Count all the stars.'},
  {k:'tap',say:'Tap the row that shows 15 children.',pic:graph(sport,5).flatMap(s=>s.id==='bg'?[s,...[0,1,2].map(j=>box(`bar${j}`,92,Y(j),92,18,'pale',undefined,{flat:true}))]:[s]).concat([0,1,2].map(j=>box(`h${j}`,80,Y(j),150,20,'none',undefined,{flat:true}))),hit:['h0','h1','h2'],ok:['h1'],wrong:{h0:'5 stars of 5 make 25.',h2:'2 stars of 5 make 10.'},then:graph(sport,5,{lit:1}),after:'3 stars of 5 make 15.',hint:'How many stars make 15?'},
  {k:'many',say:'With 1 star = 3, tap rows that show 12.',cards:['4 stars','12 stars','3 stars + 1 star','2 stars + 2 stars','6 stars'],ok:[0,2,3],wrong:{1:'12 stars would be 36.',4:'6 stars would be 18.'},after:'4 stars always make 12.',hint:'4 lots of 3.'},
 ],
 film:{scenes:[
  {say:'Ravi asked fifty children what they like. Drawing fifty stars takes ages!',pic:graph([['Soccer',6]],1,{key:false})},
  {say:'So he lets one star stand for five children. That is the key.',pic:graph(sport,5,{key:false}),then:graph(sport,5)},
  {say:'Now how many like soccer?',pic:graph(sport,5),ask:{options:['25','5','6'],ok:0,no:{1:'Five stars, but each is five children.',2:'Do not add. Count five for every star.'}}},
  {say:'Count in fives. Five, ten, fifteen, twenty, twenty five.',pic:graph(sport,5),then:graph(sport,5,{lit:0})},
  {say:'What if the key changes to ten? Same stars, but more children.',pic:graph(sport,5),then:graph(sport,10)},
  {say:'Now how many like chess?',pic:graph(sport,10),ask:{options:['20','2'],ok:0,no:{1:'Each star is ten children now.'}}},
  {say:'Twenty. Ten, twenty.',pic:graph(sport,10),then:graph(sport,10,{lit:2})},
  {say:'Remember. Check the key before you count.',pic:graph(sport,10),then:graph(sport,2)},
 ]},
};
export default lesson;
