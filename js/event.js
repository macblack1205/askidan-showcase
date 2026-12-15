(() => {
'use strict';
const root=document.getElementById('event'), icon=ART.icon;
const demoURL='https://macblack1205.github.io/askidan-showcase/';
if(document.body.classList.contains('on-stage'))return;
const chapters=[
 ['hall','Ayşe · Caferağa','A coat to <em>pass on.</em>','At a bakery, you can pay for an extra loaf and leave it <i>askıda</i> for someone else. Ayşe does the same with her winter coat.','Meet Mert','donate'],
 ['pier','Mert · Student','On his way <em>to class.</em>','Mert spots the coat 800 metres away. His account is verified, so he can ask for it without explaining why he needs it.','Arrange pickup','item'],
 ['shop','Thursday · 18:00','A code is <em>enough.</em>','Ayşe leaves the coat at a local support point. Mert shows his code to collect it. They never need to exchange addresses.','Play the film · 1:20','chat'],
 [null,'Askıda’n · Film']
];
const finale=chapters.length-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let index=0,enteredFull=false,wasOpen=false,paused=false,lastFocus;
root.innerHTML='<div id="backdrops"><video muted playsinline loop></video><video muted playsinline loop></video></div><div class="veil"></div><div class="evtop"><div class="evbrand"><img alt="" src="media/tag.png">Askıda’n</div><div class="evtools"><button data-ev="sound" aria-label="Pause background"></button><button data-ev="full" aria-label="Toggle full screen (F)">'+icon('expand')+'</button><button data-ev="exit" aria-label="Exit presentation (Esc)">'+icon('x')+'</button></div></div><div class="evbody"></div><div class="evfoot"><button data-ev="prev" aria-label="Previous">'+icon('arrow-l')+'</button><div class="evprogress"></div><span class="evcount"></span><button data-ev="next" aria-label="Next">'+icon('arrow-r')+'</button></div>';
const q=sel=>root.querySelector(sel),body=q('.evbody'),backs=[...root.querySelectorAll('#backdrops video')];
q('.evprogress').innerHTML=chapters.map((c,i)=>'<button data-step-event="'+i+'" aria-label="'+c[1]+'"><span></span></button>').join('');
function full(){
 if(document.fullscreenElement){enteredFull=false;document.exitFullscreen().catch(()=>{})}
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().then(()=>enteredFull=true).catch(()=>{});
}
function freeze(){
 const btn=q('[data-ev=sound]');btn.hidden=index===finale;
 btn.innerHTML=paused?icon('play'):'<span>Ⅱ</span>';btn.ariaLabel=paused?'Play background':'Pause background';
 for(const b of backs)if(!paused&&b.classList.contains('visible'))b.play().catch(()=>{});else b.pause()
}
function backdrop(clip){
 const old=q('#backdrops .visible'),b=old===backs[0]?backs[1]:backs[0];
 if(clip && !reduced.matches){
  b.muted=true;b.poster='media/'+clip+'.jpg';b.src='media/'+clip+'.mp4';b.classList.add('visible');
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
 if(film){film.pause();film.removeAttribute('src');film.load()}
}
function credits(){
 root.dataset.mode='credits';
 body.innerHTML='<div class="credit"><a href="'+demoURL+'" target="_blank" rel="noopener"><img src="media/qr.png" alt="Scan to open the Askıda’n showcase"></a><h1>Try Askıda’n</h1><p>Team 5 · CORE0109.1 · Fall 2026</p><div><button data-ev="restart">Start over</button><button data-ev="replay">Replay film</button></div></div>';
}
function showFilm(){
 root.dataset.mode='cinema';
 body.innerHTML='<video class="finale" aria-label="Askıda’n · English piano film" playsinline controls></video>';
 const film=q('.finale');
 film.src='media/'+window.askidaFilms.films.en+'.mp4';
 film.onended=credits;
 film.focus({preventScroll:true});
 film.onpause=()=>root.classList.remove('playing');
 film.onplaying=()=>root.classList.add('playing');
 film.play().catch(()=>{});
}
function draw(n){
 if(n<0||n>finale)return;
 stopFilm();
 root.classList.remove('playing');
 index=n;
 const [file,label,title,copy,cta,screen]=chapters[n];
 q('.evcount').textContent=n<finale?'0'+(n+1)+' / 0'+finale:'Film';
 root.querySelectorAll('[data-step-event]').forEach((b,i)=>{
  b.classList.toggle('past',i<=n);b.setAttribute('aria-current',i===n?'step':'false');
 });
 q('[data-ev=prev]').disabled=!n;
 backdrop(file);
 if(n===finale){showFilm();return}
 root.dataset.mode='tour';
 body.innerHTML='<div class="evcopy" aria-live="polite"><div class="evlabel">'+label+'</div><h1>'+title+'</h1><p>'+copy+'</p><button class="evcta" data-ev="next">'+cta+icon(n===finale-1?'play':'arrow-r')+'</button></div><div class="live-device"><iframe title="Interactive demo · '+label+'" src="index.html?v=4&amp;stage='+screen+'"></iframe></div>';
 fitPhone();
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
 if(b.hasAttribute('data-step-event'))return draw(+b.dataset.stepEvent);
 switch(b.dataset.ev){
  case 'next':draw(index+1);break;
  case 'prev':draw(index-1);break;
  case 'sound':paused=!paused;freeze();break;
  case 'exit':close();break;
  case 'full':full();break;
  case 'restart':draw(0);break;
  case 'replay':draw(finale);break;
 }
});
function key(k){
 if(k==='escape'||k==='p')close();
 if(k==='f')full();
 if(k==='home')draw(0);
 if(k==='end')draw(finale);
 if(k==='arrowright'||k==='pagedown'||(k===' '&&index<finale))draw(index+1);
 if(k==='arrowleft'||k==='pageup')draw(index-1);
 if(k===' '&&index===finale){
  const v=q('.finale');if(v)v.paused?v.play().catch(()=>{}):v.pause()
 }
}
window.addEventListener('message',e=>{
 if(root.open&&e.data?.type==='askidan-stage'&&e.source===q('iframe')?.contentWindow)key(e.data.key);
});
document.addEventListener('keydown',e=>{
 if(!root.open||e.ctrlKey||e.metaKey||e.altKey)return;
 e.stopImmediatePropagation();
 const k=e.key.toLowerCase();
 if(k==='tab'||(k===' '&&e.target.tagName==='BUTTON'&&index!==finale))return;
 if(['escape','p','f','arrowright','arrowleft','pagedown','pageup','home','end',' '].includes(k))e.preventDefault();
 if(!e.repeat)key(k);
},true);
document.addEventListener('fullscreenchange',()=>{
 if(enteredFull&&!document.fullscreenElement&&root.open)close();
});
root.oncancel=e=>{e.preventDefault();close()};
window.AskidanEvent={start};
})();
