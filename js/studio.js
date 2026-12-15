(()=>{
'use strict';
const $=q=>document.querySelector(q), A=window.ASKIDA,ic=ART.icon;
const field=$('.finder input'),details=$('#details'),nav=$('.nav .screen-nav'),groups=nav.querySelectorAll('.nav-g');
const icons='home lock users note shield truck home map box heart check grid plus check users cal msg list user truck msg msg user scale bell'.split(' ');
nav.querySelectorAll('button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin',ic(icons[i]||'box')));
field.oninput=()=>groups.forEach(g=>{
 for(const b of g.querySelectorAll('button'))b.hidden=!b.textContent.toLowerCase().includes(field.value.trim().toLowerCase());
 g.hidden=!g.querySelector('button:not([hidden])');
});
field.onkeydown=e=>{
 if(e.key==='Enter')nav.querySelector('button:not([hidden])')?.click();
 if(e.key==='Escape'||e.key==='Enter'){field.value='';field.oninput();field.blur()}
};
const watch=$('#watch'),video=$('#watch video'),scan=$('#scan');
const films={edit:'edit','the-coat':'the-coat',parallel:'parallel',en:'askidan-piano-EN',tr:'askidan-piano-TR',classic:'film'};
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
const selected=()=>read('askidan-finale')||'edit';
const filmChoices=[['edit','The edit','0:15 · Vertical'],['the-coat','The coat','0:37 · Cinema'],['parallel','Two strangers','0:24 · Vertical'],['en','The full story','1:20 · English'],['tr','Askıda’n','1:20 · Türkçe']];
window.askidaFilms={films,selected};
const menu=document.createElement('div');
menu.className='film-options';
menu.innerHTML=filmChoices.map(([key,label,time])=>'<button data-watch="'+key+'">'+ic('play')+'<b>'+label+'</b><small>'+time+'</small></button>').join('')+'<button data-watch="classic">'+ic('play')+'<b>Original score</b><small>1:20 · English</small></button><label>Presentation finale<select id="filmChoice">'+filmChoices.map(([key,label,time])=>'<option value="'+key+'">'+label+' · '+time.slice(0,4)+'</option>').join('')+'</select></label>';
const choice=menu.querySelector('select');choice.value=selected();
choice.onchange=()=>{write('askidan-finale',choice.value);window.askidaFilms.selected=()=>choice.value};
function play(key){
 if(!films[key])key='edit';
 watch.classList.toggle('tall',['edit','parallel'].includes(key));watch.showModal();
 video.src='media/'+films[key]+'.mp4';video.play().catch(()=>{});
}
watch.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
document.addEventListener('keydown',e=>{
 if(watch.open||scan.open||$('#event').open||e.target.closest('input,textarea,select,[contenteditable]')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='/'&&field.offsetWidth){e.preventDefault();field.focus()}
 if(e.key.toLowerCase()==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});
});
document.addEventListener('click',e=>{
 const it=e.target.closest('[data-view]'),mv=e.target.closest('[data-watch]');
 if(mv)play(mv.dataset.watch);
 if(e.target.closest('[data-qr]'))scan.showModal();
 for(const d of [watch,scan])if(e.target===d||e.target.closest('#'+d.id+' > button'))d.close();
 if(it){Proto.openItem(it.dataset.view);document.body.classList.remove('drawer-open')}
 if(e.target.closest('.persona'))document.body.classList.remove('drawer-open');
});
const mobile=matchMedia('(max-width:760px)'),small=matchMedia('(max-width:999px)');
let mode='guide',last='',frame=0;
details.innerHTML='<div id="info"></div><div id="extras"><section id="near"><h4 class="nearby">'+ic('pin')+' Nearby listings <button data-jump="explore">See all →</button></h4><div class="samples"></div><small>Demo listings · Illustrative photos</small></section><button class="movie" data-watch="edit">'+ic('play')+'<span>Watch the edit<small>Askıda’n · 15 sec</small></span>'+ic('expand')+'</button><div class="more-actions"><button data-qr>'+ic('grid')+' QR code</button><button data-ctl="present">'+ic('play')+' Present</button></div><details class="film-library"><summary>Compare films &amp; choose finale</summary></details></div><div class="mobilelist"></div>';
$('.film-library').append(menu);
function list(){
 if(small.matches&&!$('.mobilelist .screen-nav')){
  const copy=nav.cloneNode(true);copy.querySelectorAll('[hidden]').forEach(n=>n.hidden=false);$('.mobilelist').innerHTML='<h4>All screens</h4>';$('.mobilelist').append(copy);
 }else if(!small.matches)$('.mobilelist').replaceChildren();
}
function nearby(){
 const items=Proto.nearby().slice(0,3),box=$('.samples'),key=items.map(i=>i.id).join(',');
 $('#near').hidden=!items.length;
 if(box.dataset.key===key)return;
 box.dataset.key=key;
 box.replaceChildren(...items.map(x=>{
  const b=document.createElement('button'),img=new Image();img.decoding='async';img.loading='lazy';
  img.src=(x.photo||'media/autumn.webp').replace(/(sneakers|pastries|coffee)\.jpg$/,'$1-small.webp');
  img.alt=x.title;b.title=x.title;b.dataset.view=x.id;b.append(img,document.createTextNode(x.km.toFixed(1)+' km'));return b
 }));
}
function render(){
 if(mobile.matches&&!document.body.classList.contains('drawer-open'))return;
 const i=A.SCREENS.findIndex(x=>x.id===Proto.current()),s=A.SCREENS[i];if(!s)return;
 list();
 if(mode==='guide')nearby();
 if(last===mode+s.id)return;last=mode+s.id;
 for(const id of ['guide','films','notes','feedback'])$('#'+id).classList.toggle('active',mode===id);
 $('#extras').hidden=mode!=='guide';
 const content=$('#info');
 let html='<div class="meter"><span>'+String(i+1).padStart(2,'0')+' / '+A.SCREENS.length+'</span> '+A.GROUPS[s.group]+'</div><h2>'+s.title.replace(' Screen','')+'</h2>';
 if(mode==='films'){
   html='<div class="meter">Team 5 · Film library</div><h2>Choose a cut</h2><p>Preview a film, then choose which one plays at the end of the presentation.</p><div id="filmsHere"></div><button class="journey-link" data-ctl="present">'+ic('play')+' Start presentation</button><button class="full-film" data-qr>Show QR code</button>';
 }else if(mode==='guide'){
  html+='<p>'+s.what+'</p>'+(i===0?'<button class="journey-link" data-jump="journey">'+ic('truck')+' Try the six-step handoff '+ic('arrow-r')+'</button><h4>Try a demo account</h4>'+['Mert Yılmaz','Ayşe T.'].map((n,j)=>'<button class="persona" data-ctl="role" data-role="'+(j?'donor':'recipient')+'"><i></i><span><b>'+n+'</b><small>'+(j?'Donor · Share an item':'Recipient · Find an item')+'</small></span>'+ic('arrow-r')+'</button>').join(''):
  '<h4>Try it on the phone</h4>'+s.try.map(t=>'<div class="task">'+ic('pointer')+'<span>'+t+'</span></div>').join('')+'<details><summary>Why it matters</summary><p>'+s.why+'</p></details>');
 }else if(mode==='notes')html+='<p>'+s.why+'</p><h4>Presenter notes</h4><textarea aria-label="Presenter notes" placeholder="Write a reminder for this screen…"></textarea><small>Saved on this browser only</small>';
 else html+='<p>Share an idea for this screen with Team 5. GitHub opens a draft for you to review. Submitted issues are public.</p><a class="journey-link" target="_blank" rel="noopener" href="https://github.com/macblack1205/askidan-showcase/issues/new?title='+encodeURIComponent('['+s.title+'] ')+'">Suggest a change ↗</a><a class="full-film" target="_blank" rel="noopener" href="https://github.com/macblack1205/askidan-showcase/issues">Read team feedback ↗</a>';
 content.innerHTML=html;
 if(mode==='films')$('#filmsHere').append(menu);else if(!$('.film-library').contains(menu))$('.film-library').append(menu);
 if(mode==='notes'){
  const ta=content.querySelector('textarea'),k='askidan-note-'+s.id;ta.value=read(k)||'';
  ta.oninput=()=>{if(!write(k,ta.value))ta.nextElementSibling.textContent='Storage unavailable'};
 }
 details.scrollTop=0;
 const curr=nav.querySelector('.on'),side=$('.nav');
 if(!small.matches&&curr&&!field.value){
  const rect=curr.getBoundingClientRect(),view=side.getBoundingClientRect();
  if(rect.top<view.top||rect.bottom>view.bottom)side.scrollTop+=rect.top-view.top-view.height*.3;
 }
}
for(const id of ['guide','films','notes','feedback'])$('#'+id).onclick=()=>{mode=id;render()};
function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
window.addEventListener('proto:screen',schedule);
document.addEventListener('click',e=>{if(e.target.closest('[data-ctl=drawer]'))schedule()});
small.addEventListener('change',schedule);mobile.addEventListener('change',schedule);
if(location.hash==='#films'||location.search.includes('films=1')){
 mode='films';if(mobile.matches)document.body.classList.add('drawer-open');
}
render();
})();
