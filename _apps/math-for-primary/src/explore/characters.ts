/** Who the child can be: the pelican, drawn by our own code, and real-looking people, children first. All of them are free. */
export interface Me {id:string;name:string}
export const PEOPLE:Me[]=[{id:'pelican',name:'Pelican'},{id:'female_child_01',name:'Lily'},{id:'male_child_01',name:'Ben'},{id:'female_child_02',name:'Aisha'},{id:'male_child_02',name:'Kofi'},{id:'female_adult_12',name:'Mei'},{id:'male_adult_01',name:'Leo'},{id:'female_adult_03',name:'Jia'},{id:'male_adult_17',name:'Ravi'},{id:'female_adult_05',name:'Anna'},{id:'male_adult_07',name:'Marco'},{id:'female_adult_06',name:'Nur'},{id:'male_adult_15',name:'Omar'},{id:'female_adult_02',name:'Clara'},{id:'male_adult_13',name:'Dan'},{id:'male_adult_03',name:'Mr Tan'},{id:'chef_female_01',name:'Chef Lin'}];
export const isPerson=(id:string)=>PEOPLE.some(p=>p.id===id);
export const portrait=(id:string)=>`${import.meta.env.BASE_URL}models/people/face/${id}.webp`;
/** The seven friends who wait, get lost and forget things. */
export const FRIENDS={otter:{id:'female_adult_12',name:'Mei'},cat:{id:'female_child_01',name:'Lily'},corgi:{id:'male_child_01',name:'Ben'},fox:{id:'male_adult_01',name:'Leo'},raccoon:{id:'male_adult_15',name:'Omar'},fennec:{id:'female_child_02',name:'Aisha'},dino:{id:'male_adult_17',name:'Ravi'}} as const;
