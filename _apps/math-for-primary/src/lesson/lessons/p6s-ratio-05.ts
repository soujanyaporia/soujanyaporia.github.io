import {box,brace,frac,text} from '../../stage/kit';
import type {Paint,Picture} from '../../stage/types';
import type {FlowLesson} from '../types';
import {units} from './shared-ratio';

/**
 * Ratios and fractions. The idea: in 2 : 3 the whole is 2 + 3 = 5 equal parts, so the first is 2/5 of the total but 2/3 of the second.
 * What children get wrong: they say the first is 2/3 of the whole.
 */
/** One bar of a orange then b sky parts. */
const one=(a:number,b:number,u=20,y=42,colours:[Paint,Paint]=['orange','sky']):Picture=>{const x=80-(a+b)*u/2;return [...units('a',x,y,a,u,colours[0],'',18),...units('b',x+a*u,y,b,u,colours[1],'',18)];};
const names=(a:number,b:number,first:string,second:string,u=20,y=42,col:[Paint,Paint]=['orange','blue']):Picture=>{const x=80-(a+b)*u/2;return [text('na',x+a*u-2,y-14,first,9,col[0],{at:'end'}),text('nb',x+a*u+2,y-14,second,9,col[1],{at:'start'})];};
const all=(a:number,b:number,t:string,u=20,y=42):Picture=>[brace('br',80-(a+b)*u/2,80+(a+b)*u/2,y+11,t,{size:8})];
const cats=(a:number,b:number,u=20):Picture=>[...one(a,b,u),...names(a,b,'cats','dogs',u)];
/** Two bars, one above the other, to compare one part with the other. */
const beside=(a:number,b:number,u=22):Picture=>[text('na',42,31,'cats',9,'orange',{at:'end'}),text('nb',42,63,'dogs',9,'blue',{at:'end'}),...units('a',48,28,a,u,'orange','',17),...units('b',48,60,b,u,'sky','',17)];
const paint=(extra:Picture=[]):Picture=>[...one(3,7,13,42,['red','blue']),...names(3,7,'red','blue',13,42,['red','blue']),...extra];
const lesson:FlowLesson={
 can:'turn a ratio into a fraction of the whole, or of the other part',
 beats:[
  {k:'slide',say:'Cats : dogs = 1 : 2. Slide to add 2 more groups.',min:1,max:4,start:1,goal:3,pic:v=>[...one(v,2*v,12),...names(v,2*v,'cats','dogs',12),text('r',80,76,`${v} ${v===1?'cat':'cats'}, ${2*v} dogs, ${3*v} animals`,9)],off:v=>`That is ${v} ${v===1?'group':'groups'}. We want 3.`,then:[...units('a',26,42,3,12,'orange','',18),...units('b',62,42,6,12,'sky','',18),...names(3,6,'cats','dogs',12),text('r',80,76,'cats are 3 of 9, which is 1/3',10)],after:'The cats stay one third of all the animals.',hint:'Each group is 1 cat and 2 dogs.'},
  {k:'tap',say:'Cats : dogs = 2 : 3. Tap the number of equal parts.',pic:[...one(2,3),...names(2,3,'cats','dogs'),box('p2',42,72,30,16,'white','2',{size:11,line:true}),box('p3',80,72,30,16,'white','3',{size:11,line:true}),box('p5',118,72,30,16,'white','5',{size:11,line:true})],hit:['p2','p3','p5'],ok:['p5'],wrong:{p2:'2 are the cat parts. The dogs are animals too.',p3:'3 are the dog parts. The cats are animals too.'},then:[...one(2,3),...names(2,3,'cats','dogs'),...all(2,3,'5 parts, so cats are 2/5')],after:'The whole is 2 + 3 = 5 parts, so cats are 2/5 of all.',hint:'Count every box in the bar.'},
  {k:'choose',story:'Farah says, “Flour : sugar is 4 : 1, so sugar is 1/4 of the mix.”',say:'What fraction of the mix is sugar?',pic:[...one(4,1,24,42,['yellow','pink']),...names(4,1,'flour','sugar',24,42,['yellow','pink'])],options:[{t:'1/5',ok:true},{t:'1/4',why:'1/4 compares sugar with flour. The sugar is in the mix too.'},{t:'4/5',why:'That is the flour. We asked about sugar.'}],then:[...one(4,1,24,42,['yellow','pink']),...names(4,1,'flour','sugar',24,42,['yellow','pink']),...all(4,1,'5 parts in the mix',24)],after:'The mix is 4 + 1 = 5 parts, and sugar is 1 of them.',hint:'Count every part in the mix.'},
  {k:'drag',say:'Tea : milk = 5 : 2. Drag the fraction that is milk.',pic:[...one(5,2,16,30,['brown','pale']),...names(5,2,'tea','milk',16,30,['brown','grey']),box('z',80,58,34,20,'white','',{flat:true,line:true}),text('q',52,61,'milk =',9,'ink',{at:'end'}),text('w',100,61,'of the mix',9,'ink',{at:'start'}),box('f1',44,79,22,15,'yellow','2/5',{size:9}),box('f2',80,79,22,15,'yellow','2/7',{size:9}),box('f3',116,79,22,15,'yellow','5/7',{size:9})],move:['f1','f2','f3'],into:{z:['f2']},wrong:'Count tea and milk parts together for the bottom number.',after:'Milk is 2 of 7 parts: 2/7 of the mix.',hint:'How many parts are in the whole cup?'},
  {k:'choose',say:'Cats : dogs = 2 : 3. Cats are what fraction of dogs?',pic:beside(2,3),options:[{t:'2/3',ok:true},{t:'2/5',why:'2/5 compares the cats with all the animals. Now we compare with dogs.'},{t:'3/2',why:'That is the dogs as a fraction of the cats.'}],after:'“Of dogs” means dogs are the whole you compare with.',hint:'The word after “of” goes underneath.'},
  {k:'type',say:'Red : blue = 3 : 7. What fraction is red?',pic:paint(),answer:'3/10',wrong:{'3/7':'That compares red with blue. Use all the paint underneath.','7/10':'That is the blue share.','1/3':'Count all the parts: 3 of red and 7 of blue.'},then:paint(all(3,7,'10 parts of paint',13)),after:'10 parts altogether, 3 of them red.',hint:'Bottom number: red and blue parts together.'},
  {k:'choose',say:'3/8 of a class are boys. What is boys : girls?',pic:[...one(3,5,16,42,['teal','pink']),text('q',80,72,'3/8 are boys',11)],options:[{t:'3 : 5',ok:true},{t:'3 : 8',why:'8 is the whole class. Girls are only the other parts.'},{t:'5 : 3',why:'Boys are named first.'}],then:[...one(3,5,16,42,['teal','pink']),...names(3,5,'3 boys','5 girls',16,42,['teal','pink'])],after:'8 parts minus 3 boys leaves 5 parts of girls.',hint:'How many of the 8 parts are not boys?'},
  {k:'many',say:'Lions : tigers = 4 : 5. Tap the true ones.',pic:[...one(4,5,15,42,['yellow','orange']),...names(4,5,'lions','tigers',15,42,['yellow','orange'])],cards:['Lions are 4/9 of all','Lions are 4/5 of the tigers','Lions are 4/5 of all','Tigers are 5/9 of all','Tigers are 5/4 of the lions'],ok:[0,1,3,4],wrong:{2:'4/5 compares lions with tigers, not with all of them.'},after:'“Of all” uses 9. “Of the tigers” uses 5, “of the lions” uses 4.',hint:'Look at what comes after “of”.'},
  {k:'type',story:'At a shelter, cats and dogs are in the ratio 3 : 4. There are 35 animals.',say:'How many are cats?',pic:[...one(3,4,18,42),...names(3,4,'cats','dogs',18),...all(3,4,'35 animals',18)],answer:'15',wrong:{'20':'That is the dogs. Cats have 3 parts.','5':'That is one part. Cats have 3.','21':'3/5 is not the share. Count all 7 parts.'},after:'Cats are 3/7 of 35, which is 15.',hint:'7 equal parts make 35.'},
 ],
 film:{scenes:[
  {say:'A shelter has two cats for every three dogs.',pic:cats(2,3)},
  {say:'A visitor says, so two thirds of the animals are cats!',pic:[...cats(2,3),frac('f',146,42,2,3,13,'red')]},
  {say:'Is that right? What fraction of all the animals are cats?',pic:cats(2,3),ask:{options:['Two fifths','Two thirds'],ok:0,no:{1:'Two thirds would be more than half. Are more than half the animals cats?'}}},
  {say:'Two fifths. The whole shelter is five parts, and two of them are cats.',pic:cats(2,3),then:[...cats(2,3),...all(2,3,'5 parts'),frac('f',146,42,2,5,13,'orange')]},
  {say:'So where does two thirds come in? Put the bars side by side.',pic:cats(2,3),then:beside(2,3)},
  {say:'Cats are two thirds of the dogs. The dogs are the whole you compare with.',pic:beside(2,3),then:[...beside(2,3),frac('f',140,44,2,3,14,'orange')]},
  {say:'Now a shelter has one cat for every three dogs.',pic:cats(1,3)},
  {say:'What fraction of the animals are cats?',pic:cats(1,3),ask:{options:['One quarter','One third'],ok:0,no:{1:'One third compares the cat with the dogs. The cat is an animal too.'}}},
  {say:'One quarter, because there are four parts altogether.',pic:cats(1,3),then:[...cats(1,3),...all(1,3,'4 parts'),frac('f',140,42,1,4,13,'orange')]},
  {say:'Listen for the word after “of”. That is your bottom number.',pic:[text('a',80,32,'of all: add the parts',11,'green'),text('b',80,62,'of the dogs: dog parts',11,'blue')]},
 ]},
};
export default lesson;
