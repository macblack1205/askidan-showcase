const $ = id => document.getElementById(id);
const steps = [
 ['bread','welcome','The tradition','It started with bread.','With askıda ekmek, you pay for an extra loaf and the baker sets it aside for someone who needs it.'],
 ['shop','verify','Mert · Verification','Who checks a request?','A local partner reviews Mert’s student ID so he can request items without showing his documents to donors.'],
 ['street','explore','Mert · Nearby','A coat, 800 metres away.','Mert finds a wool coat in Caferağa and taps the listing to take a closer look.'],
 ['coat','item','Mert · The listing','Will it fit?','The coat is a size 48, worn for one winter and freshly dry-cleaned.'],
 ['ferry','request','Mert · Request','A private request.','Mert chooses a pickup point and can leave a note without sharing his name.'],
 ['shore','limits','Mert · Fair access','Room for others.','Mert can have three active requests at a time, with separate monthly limits for each category.'],
 ['both','chat','Mert · Messages','Thursday at six?','Ayşe and Mert agree on a time in a private chat where she sees him as a verified neighbor.'],
 ['pier','requested','Mert · Collection','One code for pickup.','Mert shows AS-4821 at the Caferağa partner point to collect his coat.'],
 ['hall','dashboard','Ayşe · Dashboard','Meet Ayşe.','On the other side of the exchange, Ayşe can see her listings, new requests and upcoming pickups.'],
 ['hall','donate','Ayşe · Donate','How the coat got here.','Ayşe photographs the coat, adds its size and condition, and chooses where to leave it.'],
 ['shop','incoming','Ayşe · Requests','Who needs it most?','Ayşe can read each neighbor’s note and see how many items they’ve already received this month.'],
 ['both','dprofile','Ayşe · Impact','Where did it all go?','Ayşe can look back at her donations month by month and see how many neighbors she has helped.']
];
const bg=$('landscape'), player=$('player'), modal=$('cinema'), menu=$('contents'), frame=$('screen');
let pos=0, paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('brand').innerHTML=ART.logo('#ffb677')+'Askıda’n';
function background(){
 if(paused||modal.open) bg.pause();else bg.play().catch(()=>{});
 $('pause').innerHTML=paused?'<i></i>':'<svg viewBox="0 0 24 24"><path stroke-width="3" d="M9 5v14m6-14v14"/></svg>';
 $('pause').title=paused?'Play background':'Pause background';
 $('pause').setAttribute('aria-label',$('pause').title);
}
function show(n){
 pos=Math.min(13,Math.max(0,n));
 const step=steps[pos-1], clip=step?step[0]:pos?'shore':'ferry';
 if(menu.open)menu.close();
 if(modal.open)modal.close();
 $('intro').hidden=$('teaser').hidden=$('credit').hidden=!!pos;
 $('controls').hidden=!pos;
 $('story').hidden=!step;
 $('last').hidden=pos!==13;
 if(!bg.src.endsWith('/'+clip+'.mp4')){
  bg.poster='media/'+clip+'.jpg';bg.src='media/'+clip+'.mp4';
 }
 background();
 document.body.classList.toggle('inside',!!pos);
 if(step){
  $('chapter').textContent=step[2]+"  ·  Demo";$('headline').textContent=step[3];$('line').textContent=step[4];
  frame.src='app.html?scene='+step[1];
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('copy').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:380});
 }else frame.removeAttribute('src');
 $('count').textContent=pos===13?'End':String(pos).padStart(2,'0')+' / 12';
 $('next').textContent=pos===13?'↺':'→';
 $('next').ariaLabel=pos===13?'Back to opening':'Next chapter';
 document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-current',+b.dataset.n===pos?'step':'false'));
 fit();
}
function fit(){
 const h=$('story').clientHeight;
 const scale=Math.min(1.24,(h-12)/828,innerWidth*.41/410);
 $('device').style.setProperty('--scale',innerWidth<=720?Math.min((h-$('copy').offsetHeight-24)/828,innerWidth*.88/410):scale);
}
window.onresize=fit;document.fonts.ready.then(fit);
['Opening',...steps.map(s=>s[3]),'Try Askıda’n'].forEach((name,n)=>{
 const b=document.createElement('button');b.dataset.n=n;b.textContent=name;b.onclick=()=>show(n);$('links').append(b);
 if(n){const dot=b.cloneNode();dot.title=name;dot.ariaLabel=name;dot.onclick=b.onclick;$('rail').append(dot)}
});
$('menu').onclick=()=>menu.showModal();
$('pause').onclick=()=>{paused=!paused;background()};
$('brand').onclick=()=>show(0);
$('start').onclick=$('again').onclick=()=>show(1);
$('prev').onclick=()=>show(pos-1);
$('next').onclick=()=>show((pos+1)%14);
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});
function play(file){modal.showModal();background();player.src='media/'+file+'.mp4';player.play().catch(()=>{})}
$('film').onclick=()=>play('film');$('teaser').onclick=()=>play('short');
modal.onclose=()=>{player.pause();player.removeAttribute('src');player.load();background()};
player.onended=()=>modal.close();
for(const d of [modal,menu])d.onclick=e=>{if(e.target===d||e.target.closest('.close'))d.close()};
function key(k){
 if(modal.open||menu.open)return;
 if(k==='ArrowRight')show(pos+1);
 if(k==='ArrowLeft')show(pos-1);
 if(k==='Escape')location.href='app.html';
 if(k.toLowerCase()==='f')$('full').click();
 if(k.toLowerCase()==='p')show(pos?0:1);
}
window.onkeydown=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey)key(e.key)};
window.onmessage=e=>{if(e.source===frame.contentWindow&&typeof e.data?.key==='string')key(e.data.key)};
show(0);
