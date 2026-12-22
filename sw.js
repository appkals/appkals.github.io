// kals: busca sempre a versão nova; sem internet, usa a última salva
const CACHE="kals-v2",SDK="https://www.gstatic.com/firebasejs/";
const FILES=["./","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png"];
const LIBS=["app","auth","firestore"].map(n=>SDK+"13.4.0/firebase-"+n+".js");
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(FILES);await c.addAll(LIBS).catch(()=>{})}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("kals-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
 if(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(q.url)){e.respondWith(caches.open(CACHE).then(async c=>{const h=await c.match(q.url);const n=fetch(q).then(r=>{if(r.ok)c.put(q.url,r.clone());return r}).catch(()=>h);return h||n}));return}
 if(q.url.startsWith(SDK)){e.respondWith(caches.match(q.url).then(h=>h||fetch(q).then(r=>{if(r.ok){const x=r.clone();caches.open(CACHE).then(c=>c.put(q.url,x))}return r})));return}
 if(u.origin!==location.origin)return;
 const id=q.mode==="navigate"?"./":q.url;
 const net=fetch(q.url,{cache:"no-cache"}).then(async r=>{if(r.ok)await(await caches.open(CACHE)).put(id,r.clone());return r});
 e.waitUntil(net.catch(()=>{}));
 const saved=()=>caches.match(id,{ignoreSearch:true});
 // internet lenta: depois de 4 s abre a cópia salva
 const slow=new Promise(ok=>setTimeout(()=>saved().then(h=>h&&ok(h)),4000));
 e.respondWith(Promise.race([net.catch(async()=>(await saved())||Response.error()),slow]))});
