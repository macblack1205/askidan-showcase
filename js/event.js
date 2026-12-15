(() => {
'use strict';
const root=document.getElementById('event'), icon=ART.icon;
const demoURL='https://macblack1205.github.io/askidan-showcase/';
const chapters=[
 ['bread','Kadıköy, Istanbul','One loaf for you.<br><em>One for a stranger.</em>','With <i>askıda ekmek</i>, you pay for an extra loaf. The baker sets it aside for whoever needs it.','What about a coat?'],
 ['hall','Ayşe · Donor','One more winter<br><em>in this coat.</em>','Ayşe takes a photo, adds the size and chooses a neighborhood pickup point.','List Ayşe’s coat'],
 ['pier','Mert · Student','Eight hundred<br><em>metres away.</em>','Mert finds the coat on his way to class. His local partner has already verified his account. He can keep his story private.','Request the coat'],
 ['shop','Caferağa · Thursday, 18:00','A code instead<br><em>of a name.</em>','Ayşe sees “Verified neighbor.” Mert shows a pickup code at the partner shop. Neither has to share a home address.','Confirm pickup'],
 ['both','Our proposed pilot · Kadıköy','Could we start<br><em>on one street?</em>','Our first test would bring a bakery, a pickup partner and a student support office together. We’d count completed pickups and ask neighbors how the exchange felt.','Watch the ending'],
 [null,'Team 5 · CORE0109.1 · Fall 2026','Your turn.','Scan to explore Askıda’n.']
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let index=0,enteredFull=false,wasOpen=false,paused=false,lastFocus;
root.innerHTML='<div id="backdrops"><video muted playsinline loop></video><video muted playsinline loop></video></div><div class="veil"></div><div class="evtop"><div class="evbrand"><img alt="" src="media/tag.png">Askıda’n</div><div class="evtools"><button data-ev="sound" aria-label="Pause background"></button><button data-ev="full" aria-label="Toggle full screen (F)">'+icon('expand')+'</button><button data-ev="exit" aria-label="Exit presentation (Esc)">'+icon('x')+'</button></div></div><div class="evbody"></div><div class="evfoot"><button data-ev="prev" aria-label="Previous">'+icon('arrow-l')+'</button><div class="evprogress"></div><span class="evcount"></span><button data-ev="next" aria-label="Next">'+icon('arrow-r')+'</button></div>';
const q=sel=>root.querySelector(sel),body=q('.evbody'),backs=[...root.querySelectorAll('#backdrops video')];
q('.evprogress').innerHTML=chapters.map((c,i)=>'<button data-step-event="'+i+'" aria-label="'+c[1]+'"><span></span></button>').join('');
function full(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().then(()=>enteredFull=true).catch(()=>{});
}
function freeze(){
 const btn=q('[data-ev=sound]');btn.hidden=index===5;
 btn.innerHTML=paused?icon('play'):'<span>Ⅱ</span>';btn.ariaLabel=paused?'Play background':'Pause background';
 for(const b of backs)if(!paused&&b.classList.contains('visible'))b.play().catch(()=>{});else b.pause()
}
function backdrop(clip){
 const old=q('#backdrops .visible'),b=old===backs[0]?backs[1]:backs[0];
 if(clip){
  b.muted=true;b.poster='media/'+clip+'.jpg';b.src='media/'+clip+'.mp4';b.classList.add('visible');
 }
 old?.classList.remove('visible');freeze()
}
function insert(i){
 if(i===1)return '<div class="listing-note">'+icon('camera')+' Camel wool coat · Size 48</div>';
 if(i===2)return '<button class="event-item" data-ev="next"><img alt="Ayşe’s coat" src="items/winter-coat.jpg"><span><small>NEARBY · 0.8 KM</small><b>Camel wool coat</b>Size 48 · Caferağa</span>'+icon('arrow-r')+'</button>';
 if(i===3)return '<div class="ticket"><div>'+icon('shield')+' Private pickup</div><strong>AS-4821</strong><span>Thursday · 18:00<br>Caferağa partner point</span><small>Demo code</small></div>';
 return '';
}
function draw(n){
 if(n<0||n>=chapters.length)return;
 const last=q('.finale');if(last){last.pause();last.removeAttribute('src');last.load()}
 index=n;const [file,label,h,p,cta]=chapters[n];root.dataset.scene=n;
 q('.evcount').textContent='0'+(n+1)+' / 06';
 root.querySelectorAll('[data-step-event]').forEach((b,i)=>{b.classList.toggle('past',i<=n);b.setAttribute('aria-current',i===n?'step':'false')});
 q('[data-ev=prev]').disabled=!n;q('[data-ev=next]').disabled=n===5;
 backdrop(file);
 if(n<5){
  body.innerHTML='<div class="evcopy"><div class="evlabel">'+label+'</div><h1>'+h+'</h1><p>'+p+'</p><button class="evcta" data-ev="next">'+cta+icon('arrow-r')+'</button></div>'+insert(n);
 }else{
  const {selected,films}=window.askidaFilms,key=selected();
  const vertical=['parallel','edit'].includes(key);
  body.innerHTML='<div class="evscreen '+(vertical?'portrait':'')+'"><video class="finale" controls playsinline preload="none" poster="media/street.jpg"></video></div><div class="endcopy"><a href="'+demoURL+'" target="_blank" rel="noopener"><img src="media/qr.png" alt="Scan to try the new Askıda’n demo"></a><h1>'+h+'</h1><p>'+p+'</p><div class="evlabel">'+label+'</div><div class="endActions"><button data-ev="replay">Replay film</button><button data-ev="restart">Start over</button></div></div>';
  const film=q('.finale');film.src='media/'+(films[key]||films.edit)+'.mp4';film.play().catch(()=>{});
 }
 if(!reduced.matches)body.animate([{transform:'translateY(12px)',opacity:0},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'});
}
function close(){
 if(!root.open)return;
 root.close();q('.finale')?.pause();body.replaceChildren();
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
  case 'replay':q('.finale').currentTime=0;q('.finale').play().catch(()=>{});break;
 }
});
document.addEventListener('keydown',e=>{
 if(!root.open||e.ctrlKey||e.metaKey||e.altKey)return;
 e.stopImmediatePropagation();
 const k=e.key.toLowerCase();
 if(k==='tab'||(k===' '&&e.target.tagName==='BUTTON'))return;
 if(['escape','p','f','arrowright','arrowleft','pagedown','pageup','home','end',' '].includes(k))e.preventDefault();
 if(e.repeat)return;
 if(k==='escape'||k==='p')close();
 if(k==='f')full();
 if(k==='home')draw(0);if(k==='end')draw(5);
 if(k==='arrowright'||k==='pagedown'||(k===' '&&index<5))draw(index+1);
 if(k==='arrowleft'||k==='pageup')draw(index-1);
 if(k===' '&&index===5){const v=q('.finale');v.paused?v.play().catch(()=>{}):v.pause()}
},true);
root.oncancel=e=>{e.preventDefault();close()};
window.AskidanEvent={start};
})();
