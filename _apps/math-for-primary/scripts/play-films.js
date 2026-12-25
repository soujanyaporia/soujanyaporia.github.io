// Plays films to the end in the open app: clicks play, then Next until the last screen, and looks for the end card.
const wait=ms=>new Promise(r=>setTimeout(r,ms)),until=async(f,ms=6000)=>{const t=performance.now();while(performance.now()-t<ms){const v=f();if(v)return v;await wait(15);}return null;};
const $=s=>document.querySelector(s);
export async function play(ids){const bad=[];for(const id of ids){location.hash='#/watch/'+id;const start=await until(()=>location.hash.endsWith(id)&&$('.film h1')&&$('.film-play'));if(!start){bad.push(id+': did not open');continue;}
 start.click();await until(()=>!$('.film-play'));let n=0;while(n++<60){const next=$('.film-keys button[aria-label=Next]');if(!next||next.disabled||$('.film-end'))break;next.click();await wait(20);}
 const go=await until(()=>$('.film-end .film-go'),1500);if(!go||!go.getAttribute('href').endsWith(id))bad.push(id+': '+(document.querySelector('main')?.innerText.slice(0,60)??'blank'));location.hash='#/about';await until(()=>!$('.film'));}return bad;}
