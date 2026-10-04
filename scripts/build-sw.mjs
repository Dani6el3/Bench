import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? files(`${dir}/${f.name}`) : [`${dir}/${f.name}`],
  );
}
const assets = files("dist").filter((f) => !f.endsWith("sw.js"));
const version = createHash("sha256")
  .update(
    assets
      .map((f) => readFileSync(f))
      .reduce((a, b) => Buffer.concat([a, b]), Buffer.alloc(0)),
  )
  .digest("hex")
  .slice(0, 12);
const urls = ["/", ...assets.map((f) => f.slice(4))];
writeFileSync(
  "dist/sw.js",
  `const CACHE='bench-${version}';const ASSETS=${JSON.stringify(urls)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(ASSETS);await c.put('/__bench-sync',new Response(JSON.stringify({syncedAt:Date.now(),version:CACHE}),{headers:{'Content-Type':'application/json'}}));})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bench-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE')self.skipWaiting();if(e.data?.type==='GET_SYNC')e.waitUntil(caches.open(CACHE).then(c=>c.match('/__bench-sync')).then(r=>r?r.json():{}).then(data=>e.ports[0]?.postMessage(data)));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(e.request,{ignoreVary:true});if(hit)return hit;if(e.request.mode==='navigate')return await c.match('/index.html',{ignoreVary:true});return fetch(e.request);}));});`,
);
console.log(`Offline cache: ${urls.length} local assets, ${version}`);
