(() => {
'use strict';
const root=document.getElementById('event'), icon=ART.icon;
const demoURL='https://macblack1205.github.io/askidan-showcase/';
if(document.body.classList.contains('on-stage'))return;
const chapters=[
 {clip:'bread',label:'The tradition · Askıda ekmek',title:'One loaf for you. <em>One for a stranger.</em>',copy:'In Türkiye, you can pay for an extra loaf at the bakery. The baker sets it aside for whoever needs it.',cta:'Meet Askıda’n'},
 {clip:'coat',label:'The idea · Askıda’n',title:'What if it were <em>a winter coat?</em>',copy:'Askıda’n is a neighborhood app where people give away useful items and verified neighbors request them for free.',cta:'Play the film · 1:20'},
 {mode:'cinema',label:'Watch the film'},
 {clip:'hall',label:'Giving · Ayşe',title:'List an item. <em>See who it helps.</em>',copy:'Ayşe chooses a drop-off point and whether to show her name. Her dashboard tracks incoming requests and how many neighbors she’s helped.',views:[['donate','Listing'],['dashboard','Dashboard']],cta:'Find the coat'},
 {clip:'pier',label:'Requesting · Mert',title:'What’s available <em>nearby?</em>',copy:'Mert finds the coat 800 metres away. He can filter by distance and check how many requests he has left in each category this month.',views:[['explore','Map'],['limits','Monthly limits']],cta:'Arrange pickup'},
 {clip:'shop',label:'Private pickup · Thursday, 18:00',title:'A code is <em>enough.</em>',copy:'Mert shows his pickup code at the support point. In Ayşe’s chat, his name stays hidden behind “Verified neighbor.”',views:[['chat','Mert’s view'],['dchat','Ayşe’s view']],cta:'Show QR code'},
 {mode:'credits',label:'Try Askıda’n'}
];
const cinema=chapters.findIndex(c=>c.mode==='cinema'),end=chapters.length-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let index=0,enteredFull=false,wasOpen=false,paused=false,lastFocus;
root.innerHTML='<div id="backdrops"><video muted playsinline loop></video><video muted playsinline loop></video></div><div class="veil"></div><div class="evtop"><div class="evbrand"><img alt="" src="media/tag-light.png">Askıda’n</div><div class="evtools"><button data-ev="sound" aria-label="Pause background"></button><button data-ev="full" aria-label="Toggle full screen (F)">'+icon('expand')+'</button><button data-ev="exit" aria-label="Exit presentation (Esc)">'+icon('x')+'</button></div></div><div class="evbody"></div><div class="evfoot"><button data-ev="prev" aria-label="Previous">'+icon('arrow-l')+'</button><div class="evprogress"></div><span class="evcount"></span><button data-ev="next" aria-label="Next">'+icon('arrow-r')+'</button></div>';
const q=sel=>root.querySelector(sel),body=q('.evbody'),backs=[...root.querySelectorAll('#backdrops video')];
q('.evprogress').innerHTML=chapters.slice(0,end).map((c,i)=>'<button data-step-event="'+i+'" aria-label="'+c.label+'"><span></span></button>').join('');
function full(){
 if(document.fullscreenElement){enteredFull=false;document.exitFullscreen().catch(()=>{})}
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().then(()=>enteredFull=true).catch(()=>{});
}
function freeze(){
 const btn=q('[data-ev=sound]');btn.hidden=!chapters[index].clip||reduced.matches||!navigator.onLine;
 btn.innerHTML=paused?icon('play'):'<span>Ⅱ</span>';btn.ariaLabel=paused?'Play background':'Pause background';
 for(const b of backs)if(!paused&&b.hasAttribute('src')&&b.classList.contains('visible'))b.play().catch(()=>{});else b.pause()
}
function backdrop(clip){
 const old=q('#backdrops .visible'),b=old===backs[0]?backs[1]:backs[0];
 if(clip){
  b.muted=true;b.poster='media/'+clip+'.jpg';if(navigator.onLine&&!reduced.matches)b.src='media/'+clip+'.mp4';else{b.removeAttribute('src');b.load()}b.classList.add('visible');
 }
 old?.classList.remove('visible');freeze();
 if(!clip)for(const v of backs){v.removeAttribute('src');v.removeAttribute('poster');v.load()}
}

function fitPhone(){
 const box=q('.live-device');
 if(!box)return;
 box.style.setProperty('--scale', Math.min(box.clientHeight/844,box.clientWidth/390));
}
new ResizeObserver(fitPhone).observe(body);
function stopFilm(){
 const film=q('.finale');
 if(film){film.onended=null;film.onerror=null;film.pause();film.removeAttribute('src');film.load()}
}
function credits(){
 root.dataset.mode='credits';
 body.innerHTML='<div class="credit"><a href="'+demoURL+'" target="_blank" rel="noopener"><img src="media/qr.png" alt="Scan to open the Askıda’n showcase"></a><h1>Try Askıda’n</h1><p>Team 5 · CORE0109.1 · Fall 2026</p><div><button data-ev="prev">Back to demo</button><button data-ev="restart">Start over</button><button data-ev="replay">Replay film</button></div></div>';
}
function showFilm(){
 root.dataset.mode='cinema';
 body.innerHTML='<video class="finale" aria-label="Askıda’n · English piano film" playsinline controls></video><button class="skip-film" data-ev="next">Go to live demo '+icon('arrow-r')+'</button>';
 const film=q('.finale');
 film.src='media/'+window.askidaFilms.films.en+'.mp4';
 film.onerror=()=>{
  if(!film.isConnected)return;
  film.onerror=null;
  film.setAttribute('aria-label','Askıda’n · Türkçe piyano filmi');
  film.src='media/'+window.askidaFilms.films.tr+'.mp4';
  film.play().catch(()=>{});
 };
 film.onended=()=>draw(cinema+1);
 film.focus({preventScroll:true});
 film.onpause=()=>root.classList.remove('playing');
 film.onplaying=()=>root.classList.add('playing');
 film.play().catch(()=>{});
}
function markView(screen){
 root.querySelectorAll('[data-demo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.demo===screen)));
}
function draw(n){
 if(n<0||n>end)return;
 stopFilm();
 root.classList.remove('playing');
 index=n;
 const {clip,label,title,copy,cta,views,mode}=chapters[n];
 q('.evcount').textContent=n<cinema?'Intro '+(n+1)+' / '+cinema:'Demo '+(n-cinema)+' / '+(end-cinema-1);
 root.querySelectorAll('[data-step-event]').forEach((b,i)=>{
  b.classList.toggle('past',i<=n);b.setAttribute('aria-current',i===n?'step':'false');
 });
 q('[data-ev=prev]').disabled=!n;
 backdrop(clip);
 if(mode==='cinema'){showFilm();return}
 if(mode==='credits'){credits();return}
 root.dataset.mode=views?'tour':'intro';
 const toggles=views?'<div class="view-switch" role="group" aria-label="Change the live screen">'+views.map(([id,name])=>'<button data-demo="'+id+'">'+name+'</button>').join('')+'</div>':'';
 const phone=views?'<div class="live-device"><iframe title="Interactive demo · '+label+'" src="index.html?v=7&amp;stage='+views[0][0]+'"></iframe></div>':'';
 body.innerHTML='<div class="evcopy" aria-live="polite"><div class="evlabel">'+label+'</div><h1>'+title+'</h1><p>'+copy+'</p>'+toggles+'<button class="evcta" data-ev="next">'+cta+icon(n===cinema-1?'play':'arrow-r')+'</button></div>'+phone;
 if(views){markView(views[0][0]);fitPhone()}
 if(!reduced.matches)q('.evcopy').animate([{transform:'translateY(10px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'ease-out'});
}
function close(){
 if(!root.open)return;
 root.close();stopFilm();body.replaceChildren();
 for(const b of backs){b.pause();b.removeAttribute('src');b.removeAttribute('poster');b.load();b.classList.remove('visible')}
 if(enteredFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 enteredFull=false;if(wasOpen)document.body.classList.add('drawer-open');lastFocus?.focus({preventScroll:true});
}
let swipe=null;
root.addEventListener('touchstart',e=>{swipe=e.target.closest('video,button,a')?null:e.touches[0]},{passive:true});
root.addEventListener('touchend',e=>{
 if(!swipe)return;
 const end=e.changedTouches[0],dx=end.clientX-swipe.clientX,dy=end.clientY-swipe.clientY;
 if(Math.abs(dx)>65&&Math.abs(dx)>1.7*Math.abs(dy))draw(index-Math.sign(dx));swipe=null;
},{passive:true});
function start(){
 if(root.open)return;
 wasOpen=document.body.classList.contains('drawer-open');lastFocus=document.activeElement;
 document.body.classList.remove('drawer-open');paused=reduced.matches;
 root.showModal();draw(0);if(!document.fullscreenElement)full()
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.demo){
  q('iframe').contentWindow.postMessage({type:'show-view',screen:b.dataset.demo},'*');
  return;
 }
 if(b.hasAttribute('data-step-event'))return draw(+b.dataset.stepEvent);
 switch(b.dataset.ev){
  case 'next':draw(index+1);break;
  case 'prev':draw(index-1);break;
  case 'sound':paused=!paused;freeze();break;
  case 'exit':close();break;
  case 'full':full();break;
  case 'restart':draw(0);break;
  case 'replay':draw(cinema);break;
 }
});
function key(k){
 if(k==='escape'||k==='p')close();
 if(k==='f')full();
 if(k==='home')draw(0);
 if(k==='end')draw(end);
 if(k==='arrowright'||k==='pagedown'||(k===' '&&index!==cinema))draw(index+1);
 if(k==='arrowleft'||k==='pageup')draw(index-1);
 if(k===' '&&index===cinema){
  const v=q('.finale');if(v)v.paused?v.play().catch(()=>{}):v.pause()
 }
}
window.addEventListener('message',e=>{
 if(!root.open||!q('iframe')||e.source!==q('iframe').contentWindow)return;
 if(e.data?.type==='askidan-stage')key(e.data.key);
 if(e.data?.type==='stage-screen')markView(e.data.screen);
});
document.addEventListener('keydown',e=>{
 if(!root.open||e.ctrlKey||e.metaKey||e.altKey)return;
 e.stopImmediatePropagation();
 const k=e.key.toLowerCase();
 if(k==='tab'||(k===' '&&e.target.tagName==='BUTTON'&&index!==cinema))return;
 if(['escape','p','f','arrowright','arrowleft','pagedown','pageup','home','end',' '].includes(k))e.preventDefault();
 if(!e.repeat)key(k);
},true);
document.addEventListener('fullscreenchange',()=>{
 if(enteredFull&&!document.fullscreenElement&&root.open)close();
});
root.oncancel=e=>{e.preventDefault();close()};
window.AskidanEvent={start};
})();
