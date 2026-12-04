/* Lehčí na kole – plus: nastavení vzhledu a přístupnosti, přechody, animovaná čísla, kreslené a přibližovatelné grafy,
   prázdné stavy, oslavy se zvukem, úprava rozložení, vibrace, připomínky, synchronizace mezi zařízeními. */
(()=>{'use strict';
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const H=document.documentElement;
const RMQ=matchMedia('(prefers-reduced-motion: reduce)');
const RM=()=>RMQ.matches||UI.rm===1;
const slug=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
function card(sec,id,html,where){let c=document.getElementById(id);if(c)return c;const s=document.getElementById(sec);if(!s)return null;c=el(`<div class="card" id="${id}">${html}</div>`);
  const ref=where&&(typeof where==='string'?document.querySelector(where):where);const rc=ref&&ref.closest('#'+sec+' > *');rc?rc.after(c):s.appendChild(c);return c}
const vib=p=>{try{if(UI.hap!==false&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
window.PX={$$,el,RM,card,slug,vib};

/* ===== 4 + 28: vzhled a přístupnost ===== */
const ACC={oranzova:['#ff4d2e','#ff8a3d','Oranžová'],modra:['#2f7bff','#38bdf8','Modrá'],zelena:['#16a34a','#65d36e','Zelená'],fialova:['#7c5cff','#c084fc','Fialová'],ruzova:['#e11d74','#fb7185','Růžová']};
function applyPrefs(){const a=ACC[UI.acc]||null;
  if(a){H.style.setProperty('--red',a[0]);H.style.setProperty('--red2',a[1])}else{H.style.removeProperty('--red');H.style.removeProperty('--red2')}
  H.dataset.dens=UI.dens||'normal';H.style.setProperty('--fz',UI.fs||1);H.toggleAttribute('data-hc',!!UI.hc);H.toggleAttribute('data-rm',UI.rm===1)}
applyPrefs();
function prefsCard(){const c=card('vic','prefCard',`<h2>Vzhled a přístupnost</h2>
  <p class="mut small">Nastavení platí pro toto zařízení.</p>
  <div class="plbl">Barva zvýraznění</div><div class="accs" id="accs">${Object.entries(ACC).map(([k,v])=>`<button data-acc="${k}" aria-label="${v[2]}" title="${v[2]}" style="--c:${v[0]};--c2:${v[1]}"></button>`).join('')}</div>
  <div class="plbl">Hustota rozložení</div><div class="seg seg-sm" id="densSeg"><button data-v="kompakt">Kompaktní</button><button data-v="normal">Normální</button><button data-v="vzdus">Vzdušné</button></div>
  <div class="plbl">Velikost písma</div><div class="seg seg-sm" id="fsSeg"><button data-v="0.94">Menší</button><button data-v="1">Normální</button><button data-v="1.12">Větší</button><button data-v="1.25">Největší</button></div>
  <div class="tgl"><label><input type="checkbox" id="pHc"> Vysoký kontrast</label><label><input type="checkbox" id="pRm"> Omezit animace</label><label><input type="checkbox" id="pHap"> Vibrace při ťuknutí</label><label><input type="checkbox" id="pSnd"> Zvuky oslav</label></div>
  <div class="row" style="margin-top:10px"><button class="btn ghost sm" id="layBtn">Upravit rozložení karet</button><button class="btn ghost sm" id="layReset">Obnovit rozložení</button></div>`,'#themeSeg');
  if(!c)return;const sync=()=>{$$('#accs button',c).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.acc===(UI.acc||'oranzova'))));
    $$('#densSeg button',c).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===(UI.dens||'normal'))));$$('#fsSeg button',c).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.v===(+UI.fs||1))));
    c.querySelector('#pHc').checked=!!UI.hc;c.querySelector('#pRm').checked=UI.rm===1;c.querySelector('#pHap').checked=UI.hap!==false;c.querySelector('#pSnd').checked=UI.snd!==false};
  if(!c.__b){c.__b=1;c.addEventListener('click',e=>{const a=e.target.closest('[data-acc]');if(a){UI.acc=a.dataset.acc==='oranzova'?null:a.dataset.acc;done()}
      const d=e.target.closest('#densSeg button');if(d){UI.dens=d.dataset.v;done()}const f=e.target.closest('#fsSeg button');if(f){UI.fs=+f.dataset.v;done()}
      if(e.target.closest('#layBtn')){goTab('dnes');setTimeout(()=>layEdit(true),150)}if(e.target.closest('#layReset')){UI.lay={};saveUI();location.reload()}});
    c.addEventListener('change',e=>{const t=e.target;if(t.id==='pHc')UI.hc=t.checked?1:0;if(t.id==='pRm')UI.rm=t.checked?1:0;if(t.id==='pHap')UI.hap=t.checked;if(t.id==='pSnd')UI.snd=t.checked;done()});
    const done=()=>{saveUI();applyPrefs();sync();try{progress()}catch(e){}};}
  sync()}
// přístupnost: odkaz na obsah, popisky ikonových tlačítek, grafy jako obrázky
document.body.prepend(el('<a class="skip" href="#main">Přeskočit na obsah</a>'));
(()=>{const m=document.querySelector('main');if(m&&!m.id)m.id='main';if(m)m.setAttribute('tabindex','-1')})();
function a11y(){$$('button:not([aria-label])').forEach(b=>{if(!b.textContent.trim()){const t=b.title||b.dataset.tip||(b.className.includes('x')?'Smazat':'');if(t)b.setAttribute('aria-label',t)}});
  const w=document.getElementById('wChart');if(w&&w.__pts&&w.__pts.length){w.setAttribute('role','img');w.setAttribute('aria-label','Graf váhy: '+w.__pts[0].t+' až '+w.__pts[w.__pts.length-1].t)}
  const k=document.getElementById('kmChart');if(k&&k.__pts){k.setAttribute('role','img');k.setAttribute('aria-label','Kilometry po týdnech: '+k.__pts.map(p=>p.t).join('; '))}}

/* ===== 1: přechody mezi záložkami (View Transitions) ===== */
let vtBypass=false;const ORDER=['dnes','jidlo','trenink','pokrok','vic'];
document.addEventListener('click',e=>{const b=e.target.closest('nav button[data-t]');if(!b||vtBypass||!document.startViewTransition||RM()||H.classList.contains('vt-on'))return;
  const cur=(document.querySelector('nav button[aria-selected=true]')||{}).dataset;if(!cur||cur.t===b.dataset.t)return;
  e.stopImmediatePropagation();e.preventDefault();H.dataset.vdir=ORDER.indexOf(b.dataset.t)>ORDER.indexOf(cur.t)?'f':'b';H.classList.add('vt-on');
  const t=document.startViewTransition(()=>{vtBypass=true;try{b.click()}finally{vtBypass=false}});const sk=setTimeout(()=>{try{t.skipTransition()}catch(_){}},900);t.finished.finally(()=>{clearTimeout(sk);H.classList.remove('vt-on')})},true);

/* ===== 2: animovaná čísla ===== */
const NUMSEL='.num, .sumgrid b, .pstat b, .stb b, .rsum b';const prevN=new Map();
const parseN=t=>{const m=String(t).match(/^([^\d−-]*?)([−-]?\d{1,3}(?:[\s\u00a0]\d{3})*(?:,\d+)?)(?!\d)(.*)$/s);if(!m)return null;const raw=m[2].replace(/[\s ]/g,'').replace('−','-');const dec=(raw.split(',')[1]||'').length;return{pre:m[1],v:parseFloat(raw.replace(',','.')),dec,suf:m[3]}};
const fmtN=(v,dec)=>v.toLocaleString('cs-CZ',{minimumFractionDigits:dec,maximumFractionDigits:dec});
let numT=null;
function scanNums(){if(document.hidden)return;$$('main section:not([hidden])').forEach(sec=>{const cnt={};sec.querySelectorAll(NUMSEL).forEach(n=>{if(n.children.length)return;const host=n.closest('[id]');const hk=(host?host.id:sec.id);cnt[hk]=(cnt[hk]||0)+1;const key=hk+'#'+cnt[hk];
  const p=parseN(n.textContent.trim());if(!p||!isFinite(p.v))return;const old=prevN.get(key);prevN.set(key,p.v);
  if(old==null||old===p.v||RM()||Math.abs(p.v-old)<Math.pow(10,-p.dec)||n.__anim)return;const t0=performance.now(),dur=650;n.__anim=1;
  const step=now=>{const k=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-k,3);n.textContent=p.pre+fmtN(old+(p.v-old)*e,p.dec)+p.suf;if(k<1)requestAnimationFrame(step);else{n.__anim=0;n.classList.add('nflash');setTimeout(()=>n.classList.remove('nflash'),600)}};requestAnimationFrame(step)})})}
new MutationObserver(()=>{clearTimeout(numT);numT=setTimeout(scanNums,30)}).observe(document.querySelector('main')||document.body,{childList:true,subtree:true});

/* ===== 3: grafy – vykreslení a přiblížení ===== */
const drawn=new WeakMap();
function drawCharts(){if(RM())return;['wChart','liftChart','fcChart'].forEach(id=>{const s=document.getElementById(id);if(!s||!s.clientWidth)return;
  $$('path',s).forEach(p=>{const f=p.getAttribute('fill');if(f&&f!=='none')return;const sig=p.getAttribute('d');if(drawn.get(p)===sig)return;drawn.set(p,sig);
    try{const L=p.getTotalLength();if(L<20)return;p.animate([{strokeDasharray:L,strokeDashoffset:L},{strokeDasharray:L,strokeDashoffset:0}],{duration:Math.min(1400,300+L*1.4),easing:'cubic-bezier(.3,.7,.2,1)'})}catch(e){}});
  $$('circle',s).forEach((c,i)=>{if(drawn.get(c))return;drawn.set(c,1);c.animate([{opacity:0},{opacity:1}],{duration:300,delay:Math.min(900,i*12),fill:'backwards'})})});
  const k=document.getElementById('kmChart');if(k){const sig=k.innerHTML.length;if(drawn.get(k)!==sig){drawn.set(k,sig);$$('rect',k).forEach((r,i)=>{r.style.transformBox='fill-box';r.style.transformOrigin='bottom';r.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:600,delay:i*40,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})})}}}
// přiblížení grafu váhy: Ctrl+kolečko / dva prsty, posun tažením
function zoomBind(){const s=document.getElementById('wChart');if(!s||s.__z)return;s.__z=1;
  const span=()=>{const T=trendSeries();return T.length?Math.max(14,Math.round((D(TODAY)-D(T[0].d))/864e5)):60};
  let raf=0;const redraw=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{saveUI();progress();zoomChip()})};
  const zoom=(f)=>{const all=span();let n=+UI.wr||all;n=Math.round(Math.min(all,Math.max(7,n*f)));UI.wr=n>=all?0:n;UI.wo=Math.min(Math.max(0,+UI.wo||0),Math.max(0,all-n));redraw()};
  const pan=(dd)=>{const all=span(),n=+UI.wr||0;if(!n)return;UI.wo=Math.min(Math.max(0,(+UI.wo||0)+dd),Math.max(0,all-n));redraw()};
  s.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();zoom(e.deltaY>0?1.15:1/1.15)},{passive:false});
  const P=new Map();let last=null,pd=0;
  s.addEventListener('pointerdown',e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){const[a,b]=[...P.values()];pd=Math.hypot(a.x-b.x,a.y-b.y)}else last=e.clientX});
  s.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pd&&Math.abs(d-pd)>12){zoom(pd/d);pd=d}return}
    if(last!=null&&(e.pointerType==='mouse'?e.buttons===1:true)){const dx=e.clientX-last;const n=+UI.wr||0;if(n&&Math.abs(dx)>6){pan(dx/s.clientWidth*n);last=e.clientX}}});
  const up=e=>{P.delete(e.pointerId);if(P.size<2)pd=0;if(!P.size)last=null};s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);s.addEventListener('pointerleave',up);
  s.addEventListener('dblclick',()=>{UI.wr=0;UI.wo=0;redraw()})}
function zoomChip(){const r=document.getElementById('wRange');if(!r)return;let c=document.getElementById('zChip');const on=(+UI.wo||0)>0||(UI.wr&&![30,90,180].includes(+UI.wr));
  if(!c){c=el('<button class="btn ghost sm" id="zChip" hidden>Zrušit přiblížení</button>');r.after(c);c.onclick=()=>{UI.wr=0;UI.wo=0;saveUI();progress();zoomChip()}}c.hidden=!on;
  let h=document.getElementById('zHint');if(!h){h=el('<p class="mut small" id="zHint">Přiblížení: dva prsty nebo Ctrl + kolečko · posun: táhni grafem · dvojklik = vše</p>');const f=document.getElementById('wChart');f&&f.closest('.wfig')&&f.closest('.wfig').after(h)}}

/* ===== 5: prázdné stavy ===== */
const ILL={bike:'<circle cx="34" cy="78" r="20"/><circle cx="108" cy="78" r="20"/><path d="M34 78l22-36h30l22 36M56 42l18 36h14M80 30h14M50 30h14"/>',
  cam:'<rect x="18" y="34" width="106" height="68" rx="12"/><circle cx="71" cy="68" r="20"/><path d="M50 34l8-12h26l8 12"/>',
  plate:'<circle cx="71" cy="64" r="44"/><circle cx="71" cy="64" r="30"/><path d="M14 22v30a8 8 0 0 0 8 8v40M22 22v26M30 22v30M124 22c-8 0-12 14-12 28s4 18 12 18v40"/>',
  map:'<path d="M14 30l36-12 42 12 36-12v84l-36 12-42-12-36 12z"/><path d="M50 18v84M92 30v84"/><path d="M28 70c14-18 30 8 46-10s30-6 40-20" stroke-dasharray="4 6"/>',
  chart:'<path d="M16 106h112M16 106V18"/><path d="M28 86l24-20 20 10 26-30 22 12" /><circle cx="98" cy="46" r="4"/>',
  trophy:'<path d="M46 20h50v26a25 25 0 0 1-50 0zM46 28H28c0 16 8 24 20 26M96 28h18c0 16-8 24-20 26M71 72v18M52 106h38l-4-16H56z"/>'};
function empty(node,ic,title,text,btn){if(!node)return;node.innerHTML=`<div class="empty"><svg viewBox="0 0 142 124" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ILL[ic]}</svg><b>${title}</b><span>${text}</span>${btn?`<button class="btn sm" data-empty="${btn[1]}">${btn[0]}</button>`:''}</div>`}
window.PX.empty=empty;
function empties(){const r=document.getElementById('rides');if(r&&!r.querySelector('.ex')&&!r.querySelector('.empty'))empty(r,'bike',UI.rf&&UI.rf!=='all'?'Žádná aktivita tohoto typu':'Zatím žádná jízda','Zapiš první jízdu výše, nahraj ji přes GPS nebo importuj soubor z hodinek.',['Nahrát jízdu GPS','gps']);
  const p=document.getElementById('photos');if(p&&!p.querySelector('figure')&&!p.querySelector('.empty')&&!p.querySelector('.skel')&&p.textContent.trim().length<80)empty(p,'cam','Zatím žádné fotky','Fotka jednou za 2 týdny ve stejném světle ukáže změnu líp než váha.');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-empty]');if(!b)return;if(b.dataset.empty==='gps'&&window.gpsOpen)gpsOpen()});

/* ===== 6: oslavy se zvukem a nové milníky ===== */
let AC=null;function fanfare(){if(UI.snd===false||(navigator.userActivation&&!navigator.userActivation.hasBeenActive))return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;[523.25,659.25,783.99,1046.5].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(0,t+i*.11);g.gain.linearRampToValueAtTime(.16,t+i*.11+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.11+(i===3?.9:.3));o.connect(g).connect(AC.destination);o.start(t+i*.11);o.stop(t+i*.11+1)})}catch(e){}}
try{const o=celebrate;celebrate=function(){fanfare();return o.apply(this,arguments)}}catch(e){}
function milestones(){if(window.DEMO||!S.log)return;const M=UI.ms||(UI.ms={});const init=!M._i;const fire=(k,t,s,m)=>{if(M[k])return;M[k]=1;saveUI();if(!init)setTimeout(()=>celebrate(t,s,m),500)};
  // osobní rekordy v posilovně (odhad maxima)
  Object.entries(S.lift||{}).forEach(([n,h])=>{if(!h||h.length<2)return;const l=h[h.length-1];if(l.d!==TODAY)return;const E=x=>x.sets?Math.max(...x.sets.map(s=>e1(s[0],s[1]))):e1(x.kg,x.r);
    const prev=Math.max(...h.slice(0,-1).map(E)),now=E(l);if(now>prev+0.4)fire('pr:'+n+':'+Math.round(now),'Osobní rekord!',`${n}: odhad maxima ${f1(now)} kg`,'PR')});
  // nejdelší jízda
  const R=S.rides||[];if(R.length>2){const last=R.reduce((a,r)=>r.id>a.id?r:a,R[0]);const best=Math.max(...R.filter(r=>r!==last).map(r=>r.km||0));if(last.km>best&&last.km>=10&&last.d>=addDays(-1))fire('km:'+Math.round(last.km),'Nejdelší jízda!',`${f1(last.km)} km – tvůj nový rekord`,'KM')}
  // každý celý kilogram dole
  const lost=Math.floor((S.start-trendW())+1e-9);for(let k=1;k<=lost;k++){if(init)M['kg'+k]=1;else fire('kg'+k,`Mínus ${k} kg`,`Trend je na ${f1(trendW())} kg`,'−'+k)}
  // splněné týdenní cíle
  try{const mon=monday(TODAY),wk=Array.from({length:7},(_,i)=>addDays(i,mon)).filter(d=>d<=TODAY);const tr=wk.filter(trainedOn).length,km=R.filter(r=>r.d>=mon).reduce((a,r)=>a+(r.km||0),0),g=S.wgoal||{};
    if(g.tr&&tr>=g.tr&&km>=(g.km||0))fire('wg:'+mon,'Týdenní cíl splněn!',`${tr} tréninků a ${Math.round(km)} km`,'✓')}catch(e){}
  if(init){M._i=1;saveUI()}}

/* ===== 7: úprava rozložení karet ===== */
const keyOf=(c,i)=>c.id||('h-'+slug((c.querySelector('h2,h3')||{}).textContent))||('i'+i);
function layApply(){const L=UI.lay||{};['dnes','jidlo','trenink','pokrok','vic'].forEach(sid=>{const s=document.getElementById(sid);if(!s)return;const ch=[...s.children].filter(c=>c.nodeType===1&&c.tagName!=='SCRIPT');
  const conf=L[sid];ch.forEach((c,i)=>{c.dataset.lk=c.dataset.lk||keyOf(c,i);c.classList.toggle('lay-hid',!!(conf&&conf.h&&conf.h.includes(c.dataset.lk)))});
  if(conf&&conf.o&&conf.o.length){const pos=k=>{const i=conf.o.indexOf(k);return i<0?999:i};const sorted=ch.slice().sort((a,b)=>pos(a.dataset.lk)-pos(b.dataset.lk));
    if(sorted.some((c,i)=>c!==ch[i]))sorted.forEach(c=>s.appendChild(c))}})}
function laySave(sid){const s=document.getElementById(sid);UI.lay=UI.lay||{};const ch=[...s.children].filter(c=>c.dataset&&c.dataset.lk);UI.lay[sid]={o:ch.map(c=>c.dataset.lk),h:ch.filter(c=>c.classList.contains('lay-hid')).map(c=>c.dataset.lk)};saveUI()}
let layOn=false;
function layEdit(on){layOn=on;H.classList.toggle('lay-edit',on);const s=[...$$('main section')].find(x=>!x.hidden);if(!s)return;
  $$('.lay-bar').forEach(b=>b.remove());let bar=document.getElementById('layTop');
  if(!on){bar&&bar.remove();notify('Rozložení uloženo');return}
  if(!bar){bar=el('<div class="lay-top" id="layTop"><span>Úprava rozložení: přetáhni kartu za úchyt, šipkami posuň, okem skryj.</span><button class="btn sm">Hotovo</button></div>');bar.querySelector('button').onclick=()=>layEdit(false);document.body.appendChild(bar)}
  [...s.children].filter(c=>c.dataset&&c.dataset.lk&&!c.hidden).forEach(c=>{const b=el(`<div class="lay-bar"><button class="lay-h" aria-label="Přetáhnout">⠿</button><b>${(c.querySelector('h2,h3')||{}).textContent||'Karta'}</b><button data-l="up" aria-label="Nahoru">↑</button><button data-l="dn" aria-label="Dolů">↓</button><button data-l="hide" aria-label="Skrýt nebo zobrazit">${c.classList.contains('lay-hid')?'◌':'◉'}</button></div>`);c.prepend(b)})}
document.addEventListener('click',e=>{const b=e.target.closest('.lay-bar [data-l]');if(!b)return;const c=b.closest('[data-lk]'),s=c.parentElement;
  if(b.dataset.l==='up'&&c.previousElementSibling)s.insertBefore(c,c.previousElementSibling);
  if(b.dataset.l==='dn'&&c.nextElementSibling)s.insertBefore(c.nextElementSibling,c);
  if(b.dataset.l==='hide'){c.classList.toggle('lay-hid');b.textContent=c.classList.contains('lay-hid')?'◌':'◉'}
  if(!RM())c.animate([{transform:'scale(.98)'},{transform:'none'}],{duration:200});laySave(s.id)});
document.addEventListener('pointerdown',e=>{const h=e.target.closest('.lay-h');if(!h)return;e.preventDefault();const c=h.closest('[data-lk]'),s=c.parentElement;c.classList.add('lay-drag');h.setPointerCapture(e.pointerId);
  const mv=ev=>{const y=ev.clientY;const sib=[...s.children].filter(x=>x!==c&&x.dataset.lk&&!x.hidden);for(const x of sib){const r=x.getBoundingClientRect();if(y>r.top&&y<r.bottom&&(ev.clientX>r.left&&ev.clientX<r.right)){if(y<r.top+r.height/2)s.insertBefore(c,x);else x.after(c);break}}
    if(y<60)scrollBy(0,-12);if(y>innerHeight-90)scrollBy(0,12)};
  const up=()=>{c.classList.remove('lay-drag');h.removeEventListener('pointermove',mv);laySave(s.id);vib(10)};h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up,{once:true});h.addEventListener('pointercancel',up,{once:true})});

/* ===== 8: vibrace ===== */
document.addEventListener('click',e=>{if(e.target.closest('.btn, nav button, .seg button, .gchip, [data-got], .ck'))vib(8)},true);
document.addEventListener('change',e=>{if(e.target.matches('input[type=checkbox]'))vib(12)},true);

/* ===== 24: připomínky ===== */
const REM=[['vaha','Ranní vážení','Zvaž se po probuzení a zapiš váhu.','07:15'],['trenink','Dnešní trénink','Podívej se na plán a vyraz.','17:00'],['voda','Pitný režim','Dej si sklenici vody.','každé 2 h'],['jidlo','Zápis jídla','Zapiš, co jsi dnes snědl.','20:30']];
function remCard(){const c=card('vic','remCard',`<h2>Připomínky</h2><p class="mut small">Upozornění chodí, dokud je aplikace otevřená nebo nainstalovaná na ploše. Prohlížeč bez serveru je neumí poslat do úplně zavřené aplikace.</p>
  <div id="remList"></div><div class="row" style="margin-top:8px"><button class="btn sm" id="remAsk">Povolit upozornění</button><button class="btn ghost sm" id="remTest">Vyzkoušet</button></div><p class="mut small" id="remSt"></p>`,'#prefCard');if(!c)return;
  const R=UI.rem||{};document.getElementById('remList').innerHTML=REM.map(([k,n,,t])=>`<div class="ex"><label class="cl"><input type="checkbox" class="ck" data-rem="${k}" ${R[k]&&R[k].on?'checked':''}><span>${n}</span></label>${k==='voda'?`<span class="mut small">8–20 h, ${t}</span>`:`<input type="time" data-remt="${k}" value="${(R[k]&&R[k].t)||t}" style="width:110px">`}</div>`).join('');
  const st=document.getElementById('remSt');st.textContent=!('Notification' in window)?'Tento prohlížeč upozornění nepodporuje.':Notification.permission==='granted'?'Upozornění jsou povolená.':Notification.permission==='denied'?'Upozornění jsou v prohlížeči zakázaná – povol je v nastavení webu.':'';
  if(!c.__b){c.__b=1;c.addEventListener('change',e=>{const t=e.target;UI.rem=UI.rem||{};if(t.dataset.rem){const k=t.dataset.rem;UI.rem[k]=Object.assign(UI.rem[k]||{},{on:t.checked});if(t.checked&&window.Notification&&Notification.permission==='default')Notification.requestPermission().then(remCard)}
      if(t.dataset.remt){const k=t.dataset.remt;UI.rem[k]=Object.assign(UI.rem[k]||{},{t:t.value})}saveUI()});
    c.addEventListener('click',e=>{if(e.target.id==='remAsk'&&window.Notification)Notification.requestPermission().then(()=>{remCard();regSync()});if(e.target.id==='remTest')push('Lehčí na kole','Takhle bude vypadat připomínka.')})}}
async function push(t,b){try{if(!window.Notification||Notification.permission!=='granted'){notify(t+': '+b,'info');return}const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
  if(r)r.showNotification(t,{body:b,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'lehci-'+t,data:{url:location.href}});else new Notification(t,{body:b})}catch(e){notify(t+': '+b,'info')}}
async function regSync(){try{const r=await navigator.serviceWorker.getRegistration();if(r&&r.periodicSync){const p=await navigator.permissions.query({name:'periodic-background-sync'});if(p.state==='granted')await r.periodicSync.register('lehci-rem',{minInterval:6*3600e3})}}catch(e){}}
function remTick(){const R=UI.rem;if(!R||window.DEMO)return;const n=new Date(),hm=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');UI.nf=UI.nf||{};
  const once=(k,f)=>{const id=k+TODAY;if(UI.nf[id])return;UI.nf[id]=1;Object.keys(UI.nf).forEach(x=>{if(!x.endsWith(TODAY))delete UI.nf[x]});saveUI();f()};
  REM.forEach(([k,n0,b,t])=>{const r=R[k];if(!r||!r.on)return;
    if(k==='voda'){const h=n.getHours();if(h>=8&&h<=20&&h%2===0&&n.getMinutes()<5)once(k+h,()=>push(n0,b));return}
    const tt=r.t||t;if(hm>=tt&&hm<tt.replace(/:(\d+)/,(m,x)=>':'+String(Math.min(59,+x+20)).padStart(2,'0'))){
      if(k==='vaha'&&(S.log||[]).some(x=>x.d===TODAY))return;if(k==='trenink'&&(trainedOn(TODAY)||!isTrain(TODAY)))return;if(k==='jidlo'&&eaten(TODAY).kc>800)return;
      once(k,()=>push(n0,k==='trenink'?`Dnes: ${sesTitle(planFor(TODAY),TODAY)}`:b))}})}
setInterval(remTick,30000);

/* ===== 25: synchronizace mezi zařízeními ===== */
const byKey=(a,b,k)=>{const m=new Map();(a||[]).forEach(x=>m.set(k(x),x));(b||[]).forEach(x=>{if(!m.has(k(x)))m.set(k(x),x)});return[...m.values()]};
function mergeState(loc,rem){if(!loc||!loc._ts||!rem)return rem;const newer=(rem._ts||0)>=(loc._ts||0)?rem:loc,older=newer===rem?loc:rem;const out=Object.assign({},older,newer);
  out.log=byKey(newer.log,older.log,x=>x.d).sort((a,b)=>a.d<b.d?-1:1);
  out.rides=byKey(newer.rides,older.rides,x=>String(x.id));
  out.wlog=byKey(newer.wlog,older.wlog,x=>JSON.stringify(x).slice(0,60));
  out.meas=byKey(newer.meas,older.meas,x=>x.d);
  ['eat','done','water','mood','notes','steps','drinks','sick','light','rain','got','sw','lock','rpe','hr','sale'].forEach(k=>{if(older[k]||newer[k])out[k]=Object.assign({},older[k]||{},newer[k]||{})});
  out.lift=Object.assign({},older.lift||{});Object.entries(newer.lift||{}).forEach(([n,h])=>{out.lift[n]=byKey(h,(older.lift||{})[n],x=>x.d+'|'+x.kg+'|'+x.r).sort((a,b)=>a.d<b.d?-1:1).slice(-30)});
  out.routes=byKey(newer.routes,older.routes,x=>String(x.id));out._ts=Math.max(loc._ts||0,rem._ts||0);return out}
window.mergeState=mergeState;
window.onRemote=r=>{if(!r||!r._ts||r._dev===S._dev||window.DEMO)return;if(r._ts<=(S._ts||0))return;S=Object.assign(defaults(),mergeState(S,r));try{localStorage.setItem('lehci',JSON.stringify(S))}catch(e){}all();syncDot('ok');notify('Data aktualizována z jiného zařízení','info',{ms:2500})};
function syncDot(st){let d=document.getElementById('syncDot');const ab=document.querySelector('.appbar .ab');if(!ab)return;if(!d){d=el('<span class="sdot" id="syncDot" role="status"></span>');ab.insertBefore(d,ab.querySelector('.cmdk-btn'))}
  st=st||(!navigator.onLine?'off':window.__cloud?'ok':'loc');d.dataset.s=st;d.title=d.ariaLabel={ok:'Synchronizováno s účtem',off:'Offline – změny se uloží a odešlou po připojení',loc:'Data jen v tomto zařízení'}[st]}
addEventListener('online',()=>{syncDot();notify('Zase online – synchronizuji','info',{ms:2000});try{save()}catch(e){}});addEventListener('offline',()=>{syncDot();notify('Jsi offline. Vše se ukládá a odešle později.','info')});

/* ===== napojení na vykreslování ===== */
let allBusy=false;
try{const o=all;all=function(){const r=o.apply(this,arguments);if(!allBusy){allBusy=true;try{after()}catch(e){console.warn(e)}allBusy=false}return r}}catch(e){}
try{const o=progress;progress=function(){const r=o.apply(this,arguments);try{zoomBind();zoomChip();requestAnimationFrame(drawCharts)}catch(e){}return r}}catch(e){}
try{const o=plan;plan=function(){const r=o.apply(this,arguments);try{empties()}catch(e){}return r}}catch(e){}
try{const o=loadPhotos;loadPhotos=async function(){const r=await o.apply(this,arguments);try{empties()}catch(e){}return r}}catch(e){}
const HOOKS=[];window.PX.after=f=>HOOKS.push(f);
function after(){layApply();prefsCard();remCard();empties();a11y();milestones();syncDot();requestAnimationFrame(drawCharts);HOOKS.forEach(f=>{try{f()}catch(e){console.warn(e)}});if(layOn)layEdit(true)}
document.addEventListener('click',e=>{if(e.target.closest('nav button[data-t]'))setTimeout(()=>{if(layOn)layEdit(true);requestAnimationFrame(drawCharts)},60)});
function boot(){try{after()}catch(e){console.warn(e)}setTimeout(()=>{prevN.clear();scanNums()},400)}
document.readyState==='loading'?addEventListener('DOMContentLoaded',boot):setTimeout(boot,0);
})();
