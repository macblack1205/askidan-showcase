(()=>{
 if(window.parent!==window)return;
 const set=s=>document.documentElement.style.setProperty('--ready',JSON.stringify(s));
 if(location.protocol==='file:'){set('Local copy');return}
 if(!('serviceWorker' in navigator)){set('Online only');return}
 let retry,attempt=0;
 async function start(){
  clearTimeout(retry);
  set('Preparing offline…');
  try{
   const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   if(reg.installing)reg.installing.addEventListener('statechange',e=>{
    if(e.target.state==='redundant'&&!reg.active)failed();
   });
   const ready=await navigator.serviceWorker.ready;
   ready.active.postMessage('save-main-film');
  }catch{failed()}
 }
 function failed(){
  set('Offline copy unavailable');
  clearTimeout(retry);
  if(navigator.onLine&&attempt++<2)retry=setTimeout(start,7000*attempt);
 }
 navigator.serviceWorker.addEventListener('message',e=>{
  if(e.data?.type!=='askidan-cache')return;
  if(e.data.status==='Download paused')failed();
  else set(e.data.status);
 });
 window.addEventListener('online',()=>{attempt=0;start()});
 start();
})();
