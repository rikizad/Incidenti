// Cambiare VERSIONE a ogni aggiornamento dei file
const PRE='individuazioni-',VERSIONE=PRE+'v1.0',FILE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSIONE).then(c=>c.addAll(FILE)).then(()=>self.skipWaiting())));
// Cancella solo le proprie copie vecchie: le altre app dello stesso sito non si toccano
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==VERSIONE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Prima la rete; se manca o ci mette piu' di 4 secondi, la copia salvata
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(VERSIONE),rete=fetch(e.request).then(r=>{if(r.ok)e.waitUntil(c.put(e.request,r.clone()));return r});
  rete.catch(()=>{});
  const copia=()=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('./index.html'):undefined));
  try{const r=await Promise.race([rete,new Promise(s=>setTimeout(s,4000))]);if(r&&r.ok)return r}catch{}
  return(await copia())||rete})())});
