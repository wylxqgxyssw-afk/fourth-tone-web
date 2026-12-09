'use strict';
const SCOPE=new URL(self.registration.scope),ENTRY=new URL('index.html',SCOPE).href,KEY=new URL('__hu_authorized_local__',SCOPE).href,LOCAL='hu-authorized-local-v1',ENCRYPTED='hu-private-entry-v1';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{const u=new URL(event.request.url);if(event.request.method!=='GET'||event.request.mode!=='navigate'||u.origin!==SCOPE.origin||![SCOPE.pathname,new URL(ENTRY).pathname].includes(u.pathname))return;
 event.respondWith((async()=>{let local=null,encrypted=null;try{const c=await caches.open(LOCAL);local=await c.match(KEY);if(local&&!/^ft-[a-f0-9]{24}$/.test(local.headers.get('X-Hu-Release')||''))local=null;}catch(e){}
 const requested=u.searchParams.get('_ft_release');if(local&&(!requested||local.headers.get('X-Hu-Release')===requested))return local;
 try{const r=await fetch(event.request,{cache:'no-store'});if(!r.ok)throw Error('entry unavailable');const html=await r.clone().text();if(!html.includes('id="ft-envelope"')||(requested&&!html.includes('name="ft-release-id" content="'+requested+'"')))throw Error('unexpected release');try{encrypted=await caches.open(ENCRYPTED);await encrypted.put(ENTRY,r.clone());}catch(e){}return r;}catch(e){if(local)return local;try{encrypted=encrypted||await caches.open(ENCRYPTED);const old=await encrypted.match(ENTRY);if(old)return old;}catch(e){}return new Response('网络连接失败，请重试。',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
 })());});
