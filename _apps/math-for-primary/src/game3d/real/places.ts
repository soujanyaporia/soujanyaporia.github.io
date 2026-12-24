/** What a child is driving past, by how far round the loop they are (0 to 1). */
const PLACES:Record<string,[number,string][]>={
 singapore:[[0,'Merlion Park'],[.1,'City towers'],[.29,'Marina Bay Sands'],[.42,'ArtScience Museum'],[.52,'Helix Bridge'],[.58,'Singapore Flyer'],[.68,'Gardens by the Bay'],[.86,'Shophouse Row']],
 alps:[[0,'Village green'],[.1,'Wildflower meadow'],[.24,'The Eiger'],[.4,'Cable car'],[.55,'Pine forest'],[.7,'Cow pasture'],[.84,'Chalet street']],
 dino:[[0,'Park gate'],[.1,'Fern valley'],[.26,'Long-neck lake'],[.42,'Volcano'],[.56,'T. rex ridge'],[.7,'Three-horn meadow'],[.85,'Nest bay']],
 paris:[[0,'The Seine'],[.1,'Garden walk'],[.22,'Eiffel Tower'],[.42,'Arc de Triomphe'],[.54,'The Louvre'],[.7,'Montmartre'],[.84,'Café street']],
 london:[[0,'Thames path'],[.1,'City towers'],[.27,'Big Ben'],[.44,'London Eye'],[.56,'Tower Bridge'],[.7,'Royal park'],[.84,'Red door terrace']],
 newyork:[[0,'Harbour walk'],[.08,'Downtown'],[.28,'Empire State Building'],[.44,'Statue of Liberty'],[.56,'Brooklyn Bridge'],[.7,'Central Park'],[.84,'Brownstone street']],
 dubai:[[0,'The marina'],[.1,'Palm walk'],[.24,'Burj Khalifa'],[.4,'Dancing fountains'],[.5,'Burj Al Arab'],[.64,'Dubai Frame'],[.76,'Camel dunes'],[.9,'Old wind towers']],
};
export const placeAt=(world:string,t:number)=>(PLACES[world]??PLACES.singapore).filter(p=>t>=p[0]).pop()![1];
