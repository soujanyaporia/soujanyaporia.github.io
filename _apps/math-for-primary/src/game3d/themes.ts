/** The worlds a child can drive through. Each is built in ./real/lands. */
export const THEMES=[
 {id:'singapore',name:'Singapore',line:'Drive round Marina Bay with two otters'},
 {id:'dino',name:'Dino Island',line:'Drive in, if you dare'},
 {id:'alps',name:'Grindelwald',line:'Red trains, cable cars and a snowy peak'},
 {id:'paris',name:'Paris',line:'The Eiffel Tower, cafés and river boats'},
 {id:'london',name:'London',line:'Red buses, Big Ben and a drawbridge'},
 {id:'newyork',name:'New York',line:'Golden trees, tall towers and a yellow cab'},
 {id:'dubai',name:'Dubai',line:'The tallest tower, fountains and camels'},
] as const;
export type Theme=typeof THEMES[number];
export type ThemeId=Theme['id'];
export const themeOf=(id:string|null|undefined):Theme=>THEMES.find(t=>t.id===id)??THEMES[0];
