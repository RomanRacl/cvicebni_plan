/* Lehčí na kole – úvodní obrazovka přes celý displej s videem (kolo, běh, posilovna, stroje, brusle). */
(()=>{'use strict';
const V='https://assets.mixkit.co/videos/';
// sportovní záběry (Mixkit, bezplatná licence) – střídají se prolínáním
const CLIPS=[['44340','Kolo'],['52091','Posilovna'],['32813','Běh'],['52084','Kardio stroje'],['34548','Brusle'],['50972','Rotoped'],['52317','Kruhový trénink']];
const src=(id,q)=>`${V}${id}/${id}-${q}.mp4`;
const SWAP=7000;
function shouldShow(){if(/[?&]a=/.test(location.search))return false;if(navigator.webdriver&&!/[?&#]hero/.test(location.href))return false;try{if(UI.hero===0||sessionStorage.getItem('lehci-hero'))return false}catch(e){}return !!(S&&S.onb)}
let mounted=null;
function mount(){if(mounted||!shouldShow())return;try{sessionStorage.setItem('lehci-hero','1')}catch(e){}
  const q=innerWidth<760?'360':'720';
  const h=document.createElement('section');h.className='hero';h.id='hero';h.setAttribute('aria-label','Úvod');
  h.innerHTML=`<div class="hero-v" aria-hidden="true">${CLIPS.map(([id],i)=>`<video muted loop playsinline preload="${i<2?'auto':'metadata'}" data-id="${id}" class="${i===0?'on':''}" src="${src(id,q)}"></video>`).join('')}</div>
  <div class="hero-ov" aria-hidden="true"></div>
  <div class="hero-nav" role="navigation" aria-label="Hlavní"><div class="hero-l"><a href="#" data-go="dnes" class="act">Dnes</a><a href="#" data-go="jidlo">Jídlo</a><a href="#" data-go="trenink">Trénink</a><a href="#" data-go="pokrok">Pokrok</a></div>
   <a href="#" class="hero-logo" data-go="dnes">LEHČÍ NA KOLE</a>
   <a href="#" class="hero-btn" data-go="dnes">Otevřít aplikaci <span aria-hidden="true">→</span></a></div>
  <h1 class="hero-big" aria-hidden="true">BEZ VÝMLUV</h1>
  <div class="hero-copy"><h2>Zhubni pohybem, který tě baví</h2><p>Kolo, brusle, běh i posilovna v jednom plánu – s cviky krok za krokem, jídelníčkem a pokrokem, který uvidíš.</p>
   <a href="#" class="hero-cta" data-go="trenink">ZAČÍT TRÉNINK <span aria-hidden="true">↗</span></a></div>`;
  document.body.appendChild(h);document.documentElement.classList.add('hero-open');
  const vids=[...h.querySelectorAll('video')];let cur=0;
  // nepřetržité přehrávání: play() při startu, po pauze, konci, načtení, návratu na kartu a hlídač každou sekundu
  const play=v=>{try{const p=v.play();p&&p.catch&&p.catch(()=>{})}catch(e){}};
  const fall=v=>{if(v.dataset.f)return;v.dataset.f=1;v.src=src(v.dataset.id,'360');play(v)};
  vids.forEach(v=>{v.muted=true;v.defaultMuted=true;['pause','ended','loadedmetadata','canplay'].forEach(t=>v.addEventListener(t,()=>{if(v.classList.contains('on'))play(v)}));v.addEventListener('error',()=>fall(v));});
  play(vids[0]);if(vids[1])vids[1].load();
  const vis=()=>{if(document.visibilityState==='visible')play(vids[cur])};document.addEventListener('visibilitychange',vis);
  const dog=setInterval(()=>{const v=vids[cur];if(v&&v.paused)play(v)},1000);
  const rot=setInterval(()=>{const nx=(cur+1)%vids.length,n=vids[nx];if(n.readyState<2){n.preload='auto';n.load();return}play(n);n.classList.add('on');vids[cur].classList.remove('on');const old=cur;cur=nx;
    setTimeout(()=>{try{vids[old].pause()}catch(e){}},1200);const pre=vids[(cur+1)%vids.length];if(pre.preload!=='auto'){pre.preload='auto';pre.load()}},SWAP);
  h.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();close(a.dataset.go)});
  const key=e=>{if(e.key==='Escape'||e.key==='Enter')close('dnes')};document.addEventListener('keydown',key);
  let ty=null;h.addEventListener('wheel',e=>{if(e.deltaY>30)close('dnes')},{passive:true});
  h.addEventListener('touchstart',e=>{ty=e.touches[0].clientY},{passive:true});h.addEventListener('touchend',e=>{if(ty!=null&&ty-e.changedTouches[0].clientY>60)close('dnes');ty=null},{passive:true});
  function close(tab){if(!mounted)return;mounted=null;clearInterval(dog);clearInterval(rot);document.removeEventListener('visibilitychange',vis);document.removeEventListener('keydown',key);
    document.documentElement.classList.remove('hero-open');try{goTab(tab)}catch(e){}
    const done=()=>{vids.forEach(v=>{try{v.pause();v.removeAttribute('src');v.load()}catch(e){}});h.remove()};
    if(window.PX&&PX.RM()){done();return}h.classList.add('out');setTimeout(done,700)}
  mounted={close};}
window.heroOpen=()=>{try{sessionStorage.removeItem('lehci-hero')}catch(e){}const u=UI.hero;UI.hero=1;mount();UI.hero=u};
// přepínač v nastavení vzhledu
window.PX&&PX.after(()=>{const c=document.getElementById('prefCard');if(!c||c.querySelector('#pHero'))return;const t=c.querySelector('.tgl');if(!t)return;
  t.insertAdjacentHTML('beforeend','<label><input type="checkbox" id="pHero"> Úvodní obrazovka s videem</label>');const x=c.querySelector('#pHero');x.checked=UI.hero!==0;
  x.onchange=()=>{UI.hero=x.checked?1:0;saveUI()};const r=c.querySelector('#layBtn');r&&r.insertAdjacentHTML('beforebegin','<button class="btn ghost sm" id="heroShow">Zobrazit úvod</button>');
  const s=c.querySelector('#heroShow');s&&(s.onclick=()=>window.heroOpen())});
window.EXTRA_CMDS=(window.EXTRA_CMDS||[]).concat([{t:'Zobrazit úvodní obrazovku',fn:()=>window.heroOpen()}]);
const go=()=>setTimeout(mount,700);document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go();
})();
