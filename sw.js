// Restricted to the Askıda’n showcase. The main film survives shell revisions.
const prefix='askidan-showcase-shell-';
const shell=prefix+'5.2';
const previous='askidan-showcase-media-230918a1';
const videos='askidan-showcase-media-0e31cc89';
const url=path=>new URL(path,self.registration.scope).href;
const english=url('media/askidan-piano-EN.mp4');
const film=url('media/askidan-piano-TR.mp4');
const bytes=61413224;
const files=[
 "app.html",
 "css/event.css?v=6",
 "css/studio.css?v=3",
 "css/styles.css",
 "fonts/Fraunces-mini-latin-ext.woff2",
 "fonts/Fraunces-mini-latin.woff2",
 "fonts/PlusJakartaSans-mini-latin-ext.woff2",
 "fonts/PlusJakartaSans-mini-latin.woff2",
 "fonts/quick.css",
 "index.html?v=7",
 "items/backpack.jpg",
 "items/backpack.webp",
 "items/bike.jpg",
 "items/bike.webp",
 "items/coat.jpg",
 "items/coat.webp",
 "items/coffee-small.webp",
 "items/coffee.jpg",
 "items/coffee.webp",
 "items/denim.jpg",
 "items/guitar.jpg",
 "items/guitar.webp",
 "items/headphones.jpg",
 "items/headphones.webp",
 "items/keyboard.jpg",
 "items/keyboard.webp",
 "items/lamp.jpg",
 "items/lamp.webp",
 "items/pastries-small.webp",
 "items/pastries.jpg",
 "items/pastries.webp",
 "items/sneakers-small.webp",
 "items/sneakers.jpg",
 "items/sneakers.webp",
 "items/textbooks.jpg",
 "items/textbooks.webp",
 "items/winter-coat.jpg",
 "js/app.js?v=7",
 "js/art.js?v=6",
 "js/data.js?v=3",
 "js/event.js?v=7",
 "js/offline.js?v=5",
 "js/studio.js?v=7",
 "media/autumn.webp",
 "media/both.jpg",
 "media/bread.jpg",
 "media/coat.jpg",
 "media/ferry.jpg",
 "media/groceries.png",
 "media/groceries.webp",
 "media/hall.jpg",
 "media/pier.jpg",
 "media/qr.png",
 "media/role1.png",
 "media/role1.webp",
 "media/role2.png",
 "media/role2.webp",
 "media/role3.png",
 "media/role3.webp",
 "media/role4.png",
 "media/role4.webp",
 "media/role5.png",
 "media/role5.webp",
 "media/share.webp",
 "media/shop.jpg",
 "media/shore.jpg",
 "media/street-small.webp",
 "media/street.jpg",
 "media/tag-light.png",
 "media/tag.png"
];
const urls=new Map(files.map(f=>[url(f).split('?')[0],url(f)]));
urls.set(url('./'),url('index.html?v=7'));

self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(shell);
 for(let i=0;i<files.length;i+=10)await cache.addAll(files.slice(i,i+10).map(f=>new Request(url(f),{cache:'no-cache'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==shell)await caches.delete(name);
 await self.clients.claim();
})()));

let saving;
async function report(status){
 const pages=await self.clients.matchAll({type:'window'});
 for(const page of pages)page.postMessage({type:'askidan-cache',status});
}
async function prepare(){
 const cache=await caches.open(videos);
 if(await cache.match(film))return report('Ready offline');
 await report('Saving film · 0%');
 const response=await fetch(film,{cache:'no-store'});
 if(response.status!==200||!response.body)throw Error('No complete film');
 const reader=response.body.getReader();
 let loaded=0,percent=0;
 const stream=new ReadableStream({
  async pull(controller){
   const {done,value}=await reader.read();
   if(done){
    if(loaded!==bytes)throw Error('Incomplete video');
    controller.close();return;
   }
   loaded+=value.byteLength;
   const next=Math.min(99,Math.floor(100*loaded/bytes));
   if(next>percent){percent=next;await report('Saving film · '+percent+'%')}
   controller.enqueue(value);
  },
  cancel(){return reader.cancel()}
 });
 await cache.put(film,new Response(stream,{headers:{'Content-Type':'video/mp4','Content-Length':String(bytes),'Accept-Ranges':'bytes'}}));
 await report('Ready offline');
}
self.addEventListener('message',event=>{
 if(event.data!=='save-main-film')return;
 if(!saving)saving=prepare().catch(()=>report('Download paused')).finally(()=>{saving=null});
 event.waitUntil(saving);
});

// MP4 players seek with byte ranges, including on an offline reload.
async function video(request){
 const saved=await caches.match(request.url,{cacheName:request.url===english?previous:videos});
 if(!saved)return fetch(request);
 const range=request.headers.get('range');
 if(!range)return saved;
 const match=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!match)return saved;
 const blob=await saved.blob();
 const start=match[1]?Number(match[1]):Math.max(0,blob.size-Number(match[2]));
 const last=match[1]&&match[2]?Math.min(blob.size-1,Number(match[2])):blob.size-1;
 if(start>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
 return new Response(blob.slice(start,last+1),{status:206,headers:{
  'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(last-start+1),
  'Content-Range':'bytes '+start+'-'+last+'/'+blob.size
 }});
}
self.addEventListener('fetch',event=>{
 const r=event.request;
 if(r.method!=='GET')return;
 if(r.url===film||r.url===english){event.respondWith(video(r));return}
 const target=urls.get(r.url.split(/[?#]/)[0]);
 if(!target)return;
 event.respondWith(caches.match(target,{cacheName:shell}).then(hit=>hit||fetch(r)));
});
