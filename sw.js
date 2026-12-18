const root=self.registration.scope
const prefix='mesa:'+root+':'
const version=prefix+'1'
const assets=['index.html','sdk.js','config.js','manifest.json','apple-touch-icon.png','icon-192.png','icon-512.png'].map(file=>new URL(file,root).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search=''
 const key=url.href===root?assets[0]:url.href
 if(!assets.includes(key))return
 e.respondWith((async()=>{
  const cache=await caches.open(version)
  try{
   const res=await fetch(req,{cache:'no-cache'})
   if(res.ok&&!res.redirected)await cache.put(key,res.clone()).catch(()=>{})
   if(res.status<500)return res
  }catch{}
  return (await cache.match(key))||Response.error()
 })())
})
