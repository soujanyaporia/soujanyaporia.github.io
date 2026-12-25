import {mkdir,readdir,writeFile,rm} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
const root=resolve(import.meta.dirname,'..'),out=join(root,'dist-legacy'),base='/singapore-primary-maths/';
await rm(out,{recursive:true,force:true});
/* GitHub Pages cannot send a 301, so each old page redirects with an instant meta refresh, which Google treats as a
   permanent move. The script runs only when the address carries a search or a saved #/ route, which the refresh would
   drop. Before 25 Dec 2026 it ran every time: Google's renderer followed it, filed the new page under the old address
   and never crawled the new one, so search kept showing /math-for-primary/. */
async function walk(path,relative=''){for(const entry of await readdir(path,{withFileTypes:true})){if(entry.isDirectory())await walk(join(path,entry.name),join(relative,entry.name));else if(entry.name==='index.html'){const target=base+(relative?relative.replaceAll('\\','/')+'/':''),url=`https://soujanyaporia.github.io${target}`;const html=`<!doctype html><html lang="en-SG"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${url}"><link rel="canonical" href="${url}"><script>if(location.search||location.hash)location.replace(${JSON.stringify(target)}+location.search+location.hash)</script><meta name="viewport" content="width=device-width,initial-scale=1"><title>Singapore Primary Maths — new address</title></head><body><h1>Singapore Primary Maths</h1><p>Our new address is ready. <a href="${url}">Continue learning</a>.</p></body></html>`;const file=join(out,relative,'index.html');await mkdir(dirname(file),{recursive:true});await writeFile(file,html);}}}
await walk(join(root,'dist'));console.log('URL migration: built redirects for the old app and every public lesson page; search and saved hash routes are preserved.');
