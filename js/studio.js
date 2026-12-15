(()=>{
const $=q=>document.querySelector(q), A=window.ASKIDA, ic=ART.icon;
const field=$('.finder input'), details=$('#details'), dialog=$('#watch'), video=$('#watch video');
const nav=$('.nav .screen-nav'), groups=nav.querySelectorAll('.nav-g');
const icons='home lock users note shield truck home map box heart check grid plus check users cal msg list user truck msg msg user scale bell'.split(' ');
nav.querySelectorAll('button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin',ic(icons[i]||'box')));
field.oninput=()=>groups.forEach(g=>{
 for(const b of g.querySelectorAll('button'))b.hidden=!b.textContent.toLowerCase().includes(field.value.trim().toLowerCase());
 g.hidden=!g.querySelector('button:not([hidden])')
});
field.onkeydown=e=>{if(e.key==='Enter')nav.querySelector('button:not([hidden])')?.click();if(e.key==='Escape'||e.key==='Enter'){field.value='';field.oninput();field.blur()}};
document.addEventListener('keydown',e=>{
 if(dialog.open){e.stopImmediatePropagation();return}
 if(e.key==='/'&&!e.target.closest('input,textarea')){e.preventDefault();field.focus()}
 if(e.key.toLowerCase()==='f'&&!e.target.closest('input,textarea')&&!e.ctrlKey&&!e.metaKey)document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
},true);
document.addEventListener('click',e=>{
 if(e.target.closest('[data-watch]')){dialog.showModal();video.src=e.target.closest('[data-film]')?'media/film.mp4':(e.target.closest('[data-tr]')?'media/askidan-piano-TR.mp4':'media/askidan-piano-EN.mp4');video.play().catch(()=>{})}
 if(e.target===dialog||e.target.closest('#watch button'))dialog.close();
 const it=e.target.closest('[data-view]');
 if(it){Proto.openItem(it.dataset.view);document.body.classList.remove('drawer-open')}
 if(e.target.closest('.persona'))document.body.classList.remove('drawer-open')
});
dialog.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
let writing=false;
function render(){
 const i=A.SCREENS.findIndex(x=>x.id===Proto.current()), s=A.SCREENS[i];if(!s)return;
 $('#guide').classList.toggle('active',!writing);$('#notes').classList.toggle('active',writing);
 const items=Proto.nearby().slice(0,3);
 details.innerHTML='<div class="meter"><span>'+String(i+1).padStart(2,'0')+' / '+A.SCREENS.length+'</span> '+A.GROUPS[s.group]+'</div><h2>'+s.title.replace(' Screen','')+'</h2>'+
 (writing?'<p>'+s.why+'</p><h4>Presenter notes</h4><textarea aria-label="Presenter notes" placeholder="Write a reminder for this screen…"></textarea><small>Saved on this browser only</small>':
 '<p>'+s.what+'</p>'+
 (i===0?'<button class="journey-link" data-jump="journey">'+ic('truck')+' Try the six-step handoff '+ic('arrow-r')+'</button><h4>Try a demo account</h4>'+['Mert Yılmaz','Ayşe T.'].map((n,j)=>'<button class="persona" data-ctl="role" data-role="'+(j?'donor':'recipient')+'"><i></i><span><b>'+n+'</b><small>'+(j?'Donor · Share an item':'Recipient · Find an item')+'</small></span>'+ic('arrow-r')+'</button>').join(''):
 '<h4>Try it on the phone</h4>'+s.try.map(t=>'<div class="task">'+ic('pointer')+'<span>'+t+'</span></div>').join('')+'<details><summary>Why it matters</summary><p>'+s.why+'</p></details>')+
 (items.length?'<h4 class="nearby">'+ic('pin')+' Nearby listings <button data-jump="explore">See all →</button></h4><div class="samples"></div><small>Demo listings · Generated photos</small>':'')+
 '<button class="movie" data-watch>'+ic('play')+'<span>Watch the story<small>Askıda’n · 1:20</small></span>'+ic('expand')+'</button><button data-watch data-tr class="full-film">Türkçe · 1:20 ↗</button><button data-watch data-film class="full-film">Original film · 1:20 ↗</button>')+
 '<div class="mobilelist"><h4>All screens</h4>'+nav.outerHTML+'</div>';
 if(writing){
  const ta=details.querySelector('textarea'), k='askidan-note-'+s.id;
  try{ta.value=localStorage.getItem(k)||''}catch{}
  ta.oninput=()=>{try{localStorage.setItem(k,ta.value)}catch{ta.nextElementSibling.textContent='Storage unavailable'}};
 }else for(const x of items){
  const b=document.createElement('button'),img=new Image();img.src=x.photo||'media/share.webp';img.alt=x.title;b.title=x.title;b.dataset.view=x.id;b.append(img,document.createTextNode(x.km.toFixed(1)+' km'));$('.samples').append(b)
 }
 details.scrollTop=0;
 const current=nav.querySelector('.on');if(current&&!field.value)current.scrollIntoView({block:'nearest'});
}
$('#guide').onclick=()=>{writing=false;render()};$('#notes').onclick=()=>{writing=true;render()};
window.addEventListener('proto:screen',render);render();
})();
