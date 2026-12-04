/* Lehčí na kole – prémiová vrstva: paleta příkazů, zkratky, toasty, modály, skeletony,
   interaktivní grafy, filtry, katalog jídel, ukázková data, stav UI v localStorage. */
(()=>{'use strict';
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IC={ok:'<path d="M5 12l5 5L20 7"/>',err:'<path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',cmd:'<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/>',
  tab:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',dumb:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
  book:'<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M4 16a4 4 0 0 1 4-4h10"/>',food:'<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M3 3v8a2 2 0 0 0 2 2M17 21V3c2 0 4 2 4 6s-2 5-4 5"/>'};
const svg=(k,c='')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]||''}</svg>`;

/* ---------- toasty ---------- */
const stack=el('<div class="tstack" role="status" aria-live="polite"></div>');document.body.appendChild(stack);
function notify(msg,type='ok',o={}){
  const t=el(`<div class="tst ${type}">${svg(type==='err'?'err':type==='info'?'info':'ok','ti')}<span>${msg}</span>${o.action?`<button>${o.action}</button>`:''}<i class="tbar"></i></div>`);
  stack.appendChild(t);while(stack.children.length>4)stack.firstElementChild.remove();
  const ms=o.ms||3800,bar=t.querySelector('.tbar');
  if(!RM){t.animate([{opacity:0,transform:'translateY(12px) scale(.96)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1.2)'});
    bar.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:ms,easing:'linear',fill:'forwards'})}
  const close=()=>{if(!t.isConnected)return;const a=RM?null:t.animate([{opacity:1},{opacity:0,transform:'translateY(8px) scale(.97)'}],{duration:200});a?a.onfinish=()=>t.remove():t.remove()};
  const tm=setTimeout(close,ms);if(o.action)t.querySelector('button').onclick=()=>{clearTimeout(tm);close();o.onAction&&o.onAction()};
  t.onclick=e=>{if(e.target.tagName!=='BUTTON'){clearTimeout(tm);close()}};return t}
window.notify=notify;

/* ---------- modály ---------- */
let modalOpen=null;
function modal({title,body,actions=[],wide=false,onOpen}){
  closeModal();const m=el(`<div class="pmodal" role="dialog" aria-modal="true" aria-label="${title}"><div class="pm-back"></div><div class="pm-card ${wide?'wide':''}"><header><h3>${title}</h3><button class="pm-x" aria-label="Zavřít">×</button></header><div class="pm-body"></div>${actions.length?'<footer></footer>':''}</div></div>`);
  const b=m.querySelector('.pm-body');typeof body==='string'?b.innerHTML=body:b.appendChild(body);
  actions.forEach(a=>{const x=el(`<button class="btn ${a.ghost?'ghost':''} sm">${a.label}</button>`);x.onclick=()=>{if(a.fn&&a.fn()===false)return;closeModal()};m.querySelector('footer').appendChild(x)});
  m.querySelector('.pm-back').onclick=m.querySelector('.pm-x').onclick=closeModal;
  document.body.appendChild(m);modalOpen=m;document.documentElement.classList.add('pm-lock');
  if(!RM){m.querySelector('.pm-back').animate([{opacity:0},{opacity:1}],{duration:200});m.querySelector('.pm-card').animate([{opacity:0,transform:'translateY(16px) scale(.97)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.9,.3,1.1)'})}
  onOpen&&onOpen(m);const f=m.querySelector('input,select,button:not(.pm-x)');f&&setTimeout(()=>f.focus(),30);return m}
function closeModal(){const m=modalOpen;if(!m)return;modalOpen=null;document.documentElement.classList.remove('pm-lock');
  if(RM){m.remove();return}const a=m.querySelector('.pm-card').animate([{opacity:1},{opacity:0,transform:'translateY(10px) scale(.98)'}],{duration:160});m.querySelector('.pm-back').animate([{opacity:1},{opacity:0}],{duration:160});a.onfinish=()=>m.remove()}
window.modal=modal;window.closeModal=closeModal;

/* ---------- skeletony ---------- */
const skel=(n=3,h=14)=>`<div class="skw" aria-busy="true" aria-label="Načítám">${Array.from({length:n},(_,i)=>`<i class="skel" style="height:${h}px;width:${[92,76,84,60,70][i%5]}%"></i>`).join('')}</div>`;
const skelGrid=n=>`<div class="skg" aria-busy="true">${Array.from({length:n},()=>'<i class="skel"></i>').join('')}</div>`;
window.skel=skel;
try{const o=wxLoad;wxLoad=async function(){const b=document.getElementById('wx');if(b&&S.loc&&!b.querySelector('b'))b.innerHTML=skelGrid(7);try{return await o.apply(this,arguments)}finally{try{if(b&&b.querySelector('.skg'))wxCard()}catch(e){}}}}catch(e){}
try{const o=lookupCode;lookupCode=function(c){const p=o.apply(this,arguments);const out=document.getElementById('qlOut');if(out&&out.querySelector('.spin'))out.innerHTML=skel(3);return p}}catch(e){}
try{const o=boardCard;boardCard=function(){const b=document.getElementById('board');if(b&&!b.children.length)b.innerHTML=skel(4,18);return o.apply(this,arguments)}}catch(e){}
try{const o=loadPhotos;loadPhotos=function(){const b=document.getElementById('photos');if(b&&!b.children.length)b.innerHTML=skelGrid(3);return o.apply(this,arguments)}}catch(e){}

/* ---------- toasty k exportu a zálohám ---------- */
try{const o=dl;dl=async function(name){const r=await o.apply(this,arguments);const m=(document.getElementById('expMsg')||{}).textContent||'';
  /hotovo/i.test(m)?notify('Staženo: '+name):m?notify(m,'err'):0;return r}}catch(e){}
try{const o=bkAuto;bkAuto=async function(f){if(window.DEMO)return;const r=await o.apply(this,arguments);if(f)notify('Záloha vytvořena');return r}}catch(e){}
try{const o=boardPush;boardPush=function(){if(window.DEMO)return;return o.apply(this,arguments)}}catch(e){}

/* ---------- navigace, přechody, stav UI ---------- */
const nav=document.querySelector('nav');
function goTab(t){const b=document.querySelector(`nav button[data-t="${t}"]`);if(b&&b.getAttribute('aria-selected')!=='true')b.click()}
window.goTab=goTab;
function enter(){if(RM||document.documentElement.classList.contains('vt-on'))return;const s=$$('main section').find(x=>!x.hidden);if(!s)return;
  $$(':scope > .card, :scope > .grid2 > .card, :scope > div > .card',s).slice(0,8).forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,delay:i*40,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}
nav&&nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;UI.tab=b.dataset.t;saveUI();requestAnimationFrame(()=>{enter();decorate();movePill()})});
const isSide=()=>innerWidth>=1024;
movePill=function(){const b=document.querySelector('nav button[aria-selected=true]'),p=document.getElementById('pill');if(!b||!p)return;
  if(isSide()){p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px';p.style.top=b.offsetTop+'px';p.style.height=b.offsetHeight+'px'}
  else{p.style.top='';p.style.height='';p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px'}};
addEventListener('resize',()=>requestAnimationFrame(movePill));

/* ---------- sidebar extras + tlačítko palety ---------- */
const nv=document.querySelector('nav .nv');
if(nv){nv.prepend(el(`<div class="sb-brand"><span class="sb-logo">L</span><span>Lehčí na kole</span></div>`));
  nv.appendChild(el(`<div class="sb-foot"><button class="sb-k" data-cmd>${svg('search')}<span>Hledat</span><kbd>⌘K</kbd></button><button class="sb-k" data-help><span>Klávesové zkratky</span><kbd>?</kbd></button></div>`))}
const ab=document.querySelector('.appbar .ab');
if(ab){const k=el(`<button class="cmdk-btn" data-cmd aria-label="Hledat a příkazy (Ctrl+K)">${svg('search')}<span>Hledat…</span><kbd>⌘K</kbd></button>`);ab.appendChild(k)}
document.addEventListener('click',e=>{if(e.target.closest('[data-cmd]'))openPalette();if(e.target.closest('[data-help]'))helpModal()});

/* ---------- paleta příkazů ---------- */
function themeToggle(){const cur=document.documentElement.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
  upd(()=>S.theme=cur==='dark'?'light':'dark');notify(S.theme==='dark'?'Tmavý režim':'Světlý režim','info',{ms:1800})}
function focusEl(t,id){goTab(t);setTimeout(()=>{const x=document.getElementById(id);if(x){x.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});x.focus({preventScroll:true});flash(x.closest('.card')||x)}},120)}
function flash(x){if(!RM&&x)x.animate([{boxShadow:'0 0 0 0 var(--acc-ring)'},{boxShadow:'0 0 0 6px var(--acc-ring)'},{boxShadow:'0 0 0 0 transparent'}],{duration:900})}
function items(){const L=[];const T=[['dnes','Dnes','1'],['jidlo','Jídlo','2'],['trenink','Trénink','3'],['pokrok','Pokrok','4'],['vic','Víc','5']];
  T.forEach(([t,n,k])=>L.push({g:'Navigace',ic:'tab',t:'Přejít na '+n,k,fn:()=>goTab(t)}));
  L.push({g:'Akce',ic:'bolt',t:'Zapsat váhu',k:'W',fn:()=>focusEl('dnes','qwIn')},{g:'Akce',ic:'bolt',t:'Rychlý zápis jídla nebo jízdy',k:'N',fn:()=>focusEl('dnes','qlIn')},
   {g:'Akce',ic:'bolt',t:'Zapsat jízdu (kolo / brusle)',fn:()=>focusEl('trenink','rM')},{g:'Akce',ic:'bolt',t:'Katalog jídel s filtry',k:'M',fn:catalog},
   {g:'Akce',ic:'bolt',t:'Přepnout světlý / tmavý režim',k:'T',fn:themeToggle},{g:'Akce',ic:'bolt',t:'Export dat (CSV)',fn:()=>dl('lehci-na-kole.csv',csv())},
   {g:'Akce',ic:'bolt',t:'Export zálohy (JSON)',fn:()=>dl('lehci-na-kole-zaloha.json',JSON.stringify(S))},
   {g:'Akce',ic:'bolt',t:window.DEMO?'Ukončit ukázková data':'Vyzkoušet s ukázkovými daty',fn:window.DEMO?demoExit:demoAsk},
   {g:'Akce',ic:'bolt',t:'Klávesové zkratky',k:'?',fn:helpModal});
  (window.EXTRA_CMDS||[]).forEach(x=>L.push(Object.assign({g:'Akce',ic:'bolt'},x)));
  if(typeof EXG!=='undefined')Object.keys(EXG).forEach(k=>L.push({g:'Cviky',ic:'dumb',t:EXG[k].n,s:EXG[k].sv,fn:()=>{openGuide(k);setTimeout(()=>{const c=document.getElementById('guideCard');c&&c.scrollIntoView({behavior:RM?'auto':'smooth'})},80)}}));
  if(typeof ART!=='undefined'&&document.getElementById('radce'))ART.forEach((a,i)=>L.push({g:'Články',ic:'book',t:a[0],s:a[1],fn:()=>{artOpen=i;document.getElementById('radce').hidden=false;radce()}}));
  if(typeof POOL!=='undefined')POOL.forEach((P,si)=>P.forEach(m=>L.push({g:'Jídla',ic:'food',t:m[0],s:SLOTS[si]+' · '+m[3]+' min',fn:()=>mealModal(m,si)})));
  if(typeof FDB!=='undefined')FDB.forEach(f=>L.push({g:'Potraviny',ic:'food',t:f[0],s:f[1]+' kcal · '+f[2]+' g bílk. / 100 g',x:f[5],fn:()=>foodModal(f)}));
  return L}
function score(q,s){if(!q)return 1;s=nz(s);if(s.startsWith(q))return 3;if(s.includes(' '+q))return 2.5;if(s.includes(q))return 2;let i=0;for(const c of s)if(c===q[i])i++;return i===q.length?1:0}
let pal=null;
function openPalette(){if(pal){pal.querySelector('input').focus();return}closeModal();const ALL=items();let sel=0,cur=[];
  pal=el(`<div class="cmdk" role="dialog" aria-modal="true" aria-label="Paleta příkazů"><div class="pm-back"></div><div class="ck-card"><div class="ck-in">${svg('search')}<input placeholder="Hledej cvik, jídlo, potravinu, článek nebo akci…" aria-label="Hledat" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div><div class="ck-list" role="listbox"></div><div class="ck-foot"><span><kbd>↑</kbd><kbd>↓</kbd> výběr</span><span><kbd>↵</kbd> otevřít</span><span class="ck-n"></span></div></div></div>`);
  const inp=pal.querySelector('input'),list=pal.querySelector('.ck-list');
  const render=()=>{const q=nz(inp.value.trim());cur=ALL.map(x=>({x,s:Math.max(score(q,x.t),score(q,x.x||'')*.8,q.length>2?score(q,x.s||'')*.5:0)})).filter(o=>o.s>0);
    if(q){cur.sort((a,b)=>b.s-a.s);const go=[];cur.forEach(o=>{if(!go.includes(o.x.g))go.push(o.x.g)});cur.sort((a,b)=>go.indexOf(a.x.g)-go.indexOf(b.x.g)||b.s-a.s)}else cur=cur.filter(o=>o.x.g==='Navigace'||o.x.g==='Akce');cur=cur.slice(0,60).map(o=>o.x);sel=Math.min(sel,Math.max(0,cur.length-1));let g='';
    list.innerHTML=cur.length?cur.map((x,i)=>{const h=x.g!==g?`<div class="ck-g">${g=x.g}</div>`:'';return h+`<div class="ck-i ${i===sel?'on':''}" role="option" data-i="${i}">${svg(x.ic)}<span class="ck-t">${x.t}${x.s?`<small>${x.s}</small>`:''}</span>${x.k?`<kbd>${x.k}</kbd>`:''}</div>`}).join(''):'<div class="ck-empty">Nic nenalezeno</div>';
    pal.querySelector('.ck-n').textContent=cur.length+' výsledků'};
  const move=d=>{sel=(sel+d+cur.length)%Math.max(1,cur.length);$$('.ck-i',list).forEach((x,i)=>x.classList.toggle('on',i===sel));const o=list.querySelector('.ck-i.on');o&&o.scrollIntoView({block:'nearest'})};
  const run=i=>{const x=cur[i];closePalette();x&&setTimeout(x.fn,10)};
  inp.oninput=()=>{sel=0;render()};
  inp.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();move(1)}else if(e.key==='ArrowUp'){e.preventDefault();move(-1)}else if(e.key==='Enter'){e.preventDefault();run(sel)}else if(e.key==='Escape'){e.preventDefault();closePalette()}};
  list.onclick=e=>{const o=e.target.closest('.ck-i');if(o)run(+o.dataset.i)};list.onmousemove=e=>{const o=e.target.closest('.ck-i');if(o&&+o.dataset.i!==sel){sel=+o.dataset.i;$$('.ck-i',list).forEach((x,i)=>x.classList.toggle('on',i===sel))}};
  pal.querySelector('.pm-back').onclick=closePalette;document.body.appendChild(pal);render();
  if(!RM)pal.querySelector('.ck-card').animate([{opacity:0,transform:'translateY(-8px) scale(.98)'},{opacity:1,transform:'none'}],{duration:200,easing:'cubic-bezier(.2,.9,.3,1)'});inp.focus()}
function closePalette(){if(!pal)return;const p=pal;pal=null;if(RM){p.remove();return}p.querySelector('.ck-card').animate([{opacity:1},{opacity:0,transform:'scale(.98)'}],{duration:120}).onfinish=()=>p.remove()}
window.openPalette=openPalette;

function foodModal(f){modal({title:f[0],body:`<div class="pstat"><div><b>${f[1]}</b><span>kcal / 100 g</span></div><div><b>${f[2]} g</b><span>bílkovin / 100 g</span></div><div><b>${Math.round(f[1]*f[3]/100)}</b><span>kcal / ${f[4]} (${f[3]} g)</span></div></div>`,
  actions:[{label:'Zapsat porci',fn:()=>{const d=TODAY;upd(()=>{ensureEat(d).x.push({n:f[0]+' ('+f[4]+')',kc:Math.round(f[1]*f[3]/100),p:Math.round(f[2]*f[3]/10)/10})});notify('Zapsáno: '+f[0])}},{label:'Zavřít',ghost:true}]})}

/* ---------- klávesové zkratky ---------- */
const KEYS=[['⌘K / Ctrl K','Paleta příkazů a hledání'],['/','Hledat'],['1 – 5','Přepnout záložku'],['N','Rychlý zápis'],['W','Zapsat váhu'],['M','Katalog jídel'],['T','Světlý / tmavý režim'],['G','Návody ke cvikům'],['E','Export CSV'],['P','Vytisknout jídelníček / trénink'],['?','Tato nápověda'],['Esc','Zavřít okno']];
function helpModal(){modal({title:'Klávesové zkratky',body:`<div class="kbl">${KEYS.map(([k,t])=>`<div><span>${t}</span><span>${k.split(' / ').map(x=>`<kbd>${x}</kbd>`).join(' ')}</span></div>`).join('')}</div>`})}
document.addEventListener('keydown',e=>{const tg=e.target,typing=tg&&(tg.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName));
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal?closePalette():openPalette();return}
  if(e.key==='Escape'){if(pal){closePalette();return}if(modalOpen){closeModal();return}
    const ov=$$('.overlay:not([hidden]),#radce:not([hidden]),#coach:not([hidden])').filter(x=>x.id!=='timer'&&x.id!=='wk'&&x.id!=='onb'&&x.id!=='login');if(ov.length){ov[ov.length-1].hidden=true}return}
  if(typing||e.metaKey||e.ctrlKey||e.altKey||pal||modalOpen)return;
  if($$('#timer:not([hidden]),#wk:not([hidden]),#onb:not([hidden]),#login:not([hidden])').length)return;
  const k=e.key;
  if(/^[1-5]$/.test(k)){goTab(['dnes','jidlo','trenink','pokrok','vic'][+k-1]);e.preventDefault()}
  else if(k==='/'){e.preventDefault();openPalette()}
  else if(k==='?'){e.preventDefault();helpModal()}
  else if(k==='n'){e.preventDefault();focusEl('dnes','qlIn')}
  else if(k==='w'){e.preventDefault();focusEl('dnes','qwIn')}
  else if(k==='m'){e.preventDefault();catalog()}
  else if(k==='t'){e.preventDefault();themeToggle()}
  else if(k==='g'){e.preventDefault();goTab('trenink');setTimeout(()=>{const c=document.getElementById('guideCard');c&&c.scrollIntoView({behavior:RM?'auto':'smooth'})},120)}
  else if(k==='e'){e.preventDefault();dl('lehci-na-kole.csv',csv())}});

/* ---------- interaktivní tooltipy grafů ---------- */
const tip=el('<div class="ctip" role="tooltip" hidden></div>');document.body.appendChild(tip);
function chartHover(e){const s=e.currentTarget,P=s.__pts;if(!P||!P.length){tip.hidden=true;return}const r=s.getBoundingClientRect(),vb=s.viewBox&&s.viewBox.baseVal&&s.viewBox.baseVal.width?s.viewBox.baseVal:null;
  const sx=vb?vb.width/r.width:1,x=(e.clientX-r.left)*sx;let b=P[0],bd=1e9;for(const p of P){const d=Math.abs(p.x-x);if(d<bd){bd=d;b=p}}
  let dot=s.querySelector('.cdot');if(!dot){dot=document.createElementNS('http://www.w3.org/2000/svg','g');dot.setAttribute('class','cdot');dot.innerHTML='<line y1="0" y2="9999"/><circle r="5"/>';s.appendChild(dot)}
  dot.querySelector('line').setAttribute('x1',b.x);dot.querySelector('line').setAttribute('x2',b.x);const c=dot.querySelector('circle');c.setAttribute('cx',b.x);c.setAttribute('cy',b.y);dot.style.display='';
  tip.textContent=b.t;tip.hidden=false;const px=r.left+b.x/sx,py=r.top+b.y/(vb?vb.height/r.height:1);
  const w=tip.offsetWidth;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,px-w/2))+'px';tip.style.top=Math.max(8,py-tip.offsetHeight-14)+'px'}
function chartOut(e){tip.hidden=true;const d=e.currentTarget.querySelector('.cdot');if(d)d.style.display='none'}
function bindCharts(){['wChart','kmChart','liftChart','kcChart'].forEach(id=>{const s=document.getElementById(id);if(s&&!s.__bound){s.__bound=1;s.classList.add('ichart');s.addEventListener('pointermove',chartHover);s.addEventListener('pointerdown',chartHover);s.addEventListener('pointerleave',chartOut)}})}

/* ---------- Pokrok: rozsah váhy + graf kalorií ---------- */
function decorate(){
  const w=document.getElementById('wChart');
  if(w&&!document.getElementById('wRange')){const seg=el(`<div class="seg seg-sm" id="wRange" role="group" aria-label="Rozsah grafu">${[['30','1 M'],['90','3 M'],['180','6 M'],['0','Vše']].map(([v,t])=>`<button data-wr="${v}">${t}</button>`).join('')}</div>`);
    w.closest('.wfig').before(seg);seg.onclick=e=>{const b=e.target.closest('button');if(!b)return;UI.wr=+b.dataset.wr;UI.wo=0;saveUI();progress();decorate()}}
  $$('#wRange button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.wr===(+UI.wr||0))));
  const wc=w&&w.closest('.card');
  if(wc&&!document.getElementById('kcCard')){wc.after(el(`<div class="card" id="kcCard"><div class="cardh"><h2>Kalorie za 14 dní</h2><span class="mut small" id="kcAvg"></span></div><div class="wfig"><svg id="kcChart" aria-label="Příjem kalorií proti cíli"></svg></div><p class="mut small">Sloupce = snědeno (zelená v cíli, oranžová nad), čárkovaně = denní cíl. Najeď nebo ťukni na sloupec.</p></div>`))}
  // Trénink: filtr jízd
  const rd=document.getElementById('rides');
  if(rd&&!document.getElementById('rFilt')){const f=el(`<div class="rfilt"><div class="seg seg-sm" id="rFilt">${[['all','Vše'],['kolo','Kolo'],['brusle','Brusle'],['rotoped','Rotoped'],['chuze','Chůze'],['beh','Běh']].map(([v,t])=>`<button data-rf="${v}">${t}</button>`).join('')}</div><div class="rsum mut small" id="rSum"></div></div>`);
    rd.before(f);f.querySelector('#rFilt').onclick=e=>{const b=e.target.closest('button');if(!b)return;UI.rf=b.dataset.rf;saveUI();plan();decorate()}}
  if(document.getElementById('rFilt')){$$('#rFilt button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rf===(UI.rf||'all'))));
    const R=S.rides.filter(r=>!UI.rf||UI.rf==='all'||r.a===UI.rf),km=R.reduce((a,r)=>a+(r.km||0),0),mn=R.reduce((a,r)=>a+r.min,0),kc=R.reduce((a,r)=>a+(r.kc||0),0);
    document.getElementById('rSum').innerHTML=`<span><b>${R.length}</b> aktivit</span><span><b>${f1(km)}</b> km</span><span><b>${Math.floor(mn/60)} h ${mn%60} min</b></span><span><b>${Math.round(kc).toLocaleString('cs')}</b> kcal</span>`}
  // Trénink: filtr cviků
  const gl=document.getElementById('gList');
  if(gl&&!document.getElementById('gFilt')){const f=el(`<div class="gfilt" id="gFilt"><label class="sinput">${svg('search')}<input id="gQ" type="search" placeholder="Hledat cvik…" aria-label="Hledat cvik"></label><div class="seg seg-sm" id="gSeg">${[['vse','Vše'],['nohy','Nohy'],['tlak','Tlak'],['tah','Tah'],['stred','Střed'],['mob','Mobilita'],['vaha','Vlastní váha'],['vyb','S vybavením']].map(([v,t])=>`<button data-gf="${v}">${t}</button>`).join('')}</div><span class="mut small" id="gCnt"></span></div>`);
    gl.before(f);const q=f.querySelector('#gQ');q.value=UI.gq||'';let tm;q.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{UI.gq=q.value;saveUI();guide();decorate()},120)};
    f.querySelector('#gSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;UI.gf=b.dataset.gf;saveUI();guide();decorate()}}
  if(document.getElementById('gSeg')){$$('#gSeg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gf===(UI.gf||'vse'))));
    const n=gl.children.length;document.getElementById('gCnt').textContent=n?`${n} z ${Object.keys(EXG).length} cviků`:'';if(!n)gl.innerHTML='<p class="mut small">Žádný cvik neodpovídá filtru.</p>'}
  // Jídlo: tlačítko katalogu
  const mn=document.getElementById('menu');
  if(mn&&!document.getElementById('catBtn')){const b=el(`<button class="btn ghost sm" id="catBtn">${svg('food')}Katalog jídel <kbd>M</kbd></button>`);(document.getElementById('styleSeg')||mn).before(b);b.onclick=catalog}
  kcChart();bindCharts()}
function kcChart(){const s=document.getElementById('kcChart');if(!s||!s.clientWidth||document.getElementById('pokrok').hidden)return;const W=s.clientWidth,H=s.clientHeight||170;
  const days=Array.from({length:14},(_,i)=>addDays(i-13)),v=days.map(d=>({d,k:Math.round(eaten(d).kc),t:Math.round(target(d))}));
  const mx=Math.max(...v.map(x=>Math.max(x.k,x.t)),1)*1.12,bw=(W-8)/14,Y=k=>H-22-(H-34)*k/mx;
  s.setAttribute('viewBox',`0 0 ${W} ${H}`);
  s.innerHTML=v.map((x,i)=>{const h=Math.max(x.k?3:0,(H-22)-Y(x.k)),over=x.k>x.t*1.05;return`<rect class="kb ${x.k?over?'over':'in':'none'}" x="${4+i*bw+bw*.18}" y="${Y(x.k)}" width="${bw*.64}" height="${h}" rx="4" style="--i:${i}"/>`+
    `<line class="kt" x1="${4+i*bw+bw*.08}" x2="${4+i*bw+bw*.92}" y1="${Y(x.t)}" y2="${Y(x.t)}"/>`+(i%2===1||W>520?`<text x="${4+i*bw+bw/2}" y="${H-6}" text-anchor="middle">${+x.d.slice(8)}.</text>`:'')}).join('');
  s.__pts=v.map((x,i)=>({x:4+i*bw+bw/2,y:Y(Math.max(x.k,1)),t:`${DNAME(x.d)}: ${x.k.toLocaleString('cs')} / ${x.t.toLocaleString('cs')} kcal`+(x.k?` (${x.k>x.t?'+':''}${(x.k-x.t).toLocaleString('cs')})`:' · nezapsáno')}));
  const L=v.filter(x=>x.k);document.getElementById('kcAvg').textContent=L.length?`průměr ${Math.round(L.reduce((a,x)=>a+x.k,0)/L.length).toLocaleString('cs')} kcal · v cíli ${L.filter(x=>x.k<=x.t*1.05).length}/${L.length} dní`:''}
const wrapD=o=>function(){const r=o.apply(this,arguments);try{decorate()}catch(e){console.warn(e)}return r};
progress=wrapD(progress);plan=wrapD(plan);guide=wrapD(guide);menu=wrapD(menu);
if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>kcChart());const t=setInterval(()=>{const s=document.getElementById('kcChart');if(s){ro.observe(s);clearInterval(t)}},300)}

/* ---------- katalog jídel ---------- */
function mealVals(m){let kc=0,p=0,c=0;try{for(const k in m[1]){const l=line(k,m[1][k]);kc+=l.kc;p+=l.p;c+=l.c}}catch(e){}return{kc:Math.round(kc),p:Math.round(p),c}}
const TAGN={l:'Levně',b:'Hodně bílkovin',v:'Bez masa',q:'Rychle',k:'Do krabičky'};
function catalog(){const F=Object.assign({si:'all',tag:'',t:60,q:'',kc:1200},UI.cat||{});
  const body=el(`<div class="cat"><div class="cat-f"><label class="sinput">${svg('search')}<input type="search" id="ctQ" placeholder="Hledat jídlo nebo surovinu…"></label>
   <div class="seg seg-sm" id="ctSi"><button data-v="all">Vše</button>${SLOTS.slice(0,5).map((s,i)=>i===3?'':`<button data-v="${i}">${s}</button>`).join('')}</div>
   <div class="seg seg-sm" id="ctTag"><button data-v="">Jakékoli</button>${['l','b','v','q'].map(t=>`<button data-v="${t}">${TAGN[t]}</button>`).join('')}</div>
   <div class="cat-r"><label>Max. příprava <b id="ctTv"></b><input type="range" id="ctT" min="5" max="60" step="5"></label><label>Max. kcal <b id="ctKv"></b><input type="range" id="ctK" min="200" max="1200" step="50"></label></div></div>
   <div class="cat-meta"><span id="ctN" class="mut small"></span><span class="mut small">Den: <b id="ctD"></b></span></div><div class="cat-l" id="ctL"></div></div>`);
  const d=typeof dayOff!=='undefined'?addDays(dayOff):TODAY;body.querySelector('#ctD').textContent=DNAME(d);
  const all=[];POOL.forEach((P,si)=>P.forEach(m=>all.push({m,si,v:mealVals(m)})));
  const draw=()=>{UI.cat=F;saveUI();const q=nz(F.q);
    const L=all.filter(o=>(F.si==='all'||o.si==+F.si||(+F.si===1&&o.si===3))&&(!F.tag||o.m[2].includes(F.tag))&&o.m[3]<=F.t&&o.v.kc<=F.kc&&(!q||nz(o.m[0]+' '+Object.keys(o.m[1]).join(' ')).includes(q)));
    body.querySelector('#ctN').textContent=`${L.length} z ${all.length} jídel`;body.querySelector('#ctTv').textContent=F.t+' min';body.querySelector('#ctKv').textContent=F.kc+' kcal';
    $$('#ctSi button',body).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===String(F.si))));$$('#ctTag button',body).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===F.tag)));
    const lk=S.lock||{};body.querySelector('#ctL').innerHTML=L.length?L.map((o,i)=>`<div class="cat-i" data-i="${all.indexOf(o)}"><div><b>${o.m[0]}</b><div class="mut small">${SLOTS[o.si]} · ${o.m[3]} min · ${o.v.kc} kcal · ${o.v.p} g bílk. · ${Math.round(o.v.c)} Kč</div>
      <div class="chips">${o.m[2].split('').filter(t=>TAGN[t]).map(t=>`<span class="tag">${TAGN[t]}</span>`).join('')}</div></div>
      <div class="cat-a"><button class="btn ghost sm" data-show>Recept</button><button class="btn sm" data-lock>${lk[d+'|'+o.si]===o.m[0]?'✓ Na dni':'Dát na den'}</button></div></div>`).join(''):'<div class="ck-empty">Žádné jídlo neodpovídá filtrům.<br><button class="btn ghost sm" data-reset style="margin-top:10px">Zrušit filtry</button></div>'};
  const q=body.querySelector('#ctQ'),t=body.querySelector('#ctT'),k=body.querySelector('#ctK');q.value=F.q;t.value=F.t;k.value=F.kc;
  q.oninput=()=>{F.q=q.value;draw()};t.oninput=()=>{F.t=+t.value;draw()};k.oninput=()=>{F.kc=+k.value;draw()};
  body.querySelector('#ctSi').onclick=e=>{const b=e.target.closest('button');if(b){F.si=b.dataset.v;draw()}};
  body.querySelector('#ctTag').onclick=e=>{const b=e.target.closest('button');if(b){F.tag=b.dataset.v;draw()}};
  body.querySelector('#ctL').onclick=e=>{if(e.target.closest('[data-reset]')){Object.assign(F,{si:'all',tag:'',t:60,q:'',kc:1200});q.value='';t.value=60;k.value=1200;draw();return}
    const it=e.target.closest('.cat-i');if(!it)return;const o=all[+it.dataset.i];
    if(e.target.closest('[data-show]'))return mealModal(o.m,o.si);
    if(e.target.closest('[data-lock]')){const key=d+'|'+o.si;const on=(S.lock||{})[key]===o.m[0];
      act(on?'Jídlo uvolněno':`${SLOTS[o.si]} ${DNAME(d)}: ${o.m[0]}`,()=>{S.lock=S.lock||{};if(on)delete S.lock[key];else S.lock[key]=o.m[0];if(S.sw)delete S.sw[key]});draw()}};
  draw();modal({title:'Katalog jídel',body,wide:true})}
function mealModal(m,si){const v=mealVals(m);modal({title:m[0],body:`<div class="pstat"><div><b>${v.kc}</b><span>kcal</span></div><div><b>${v.p} g</b><span>bílkovin</span></div><div><b>${m[3]} min</b><span>příprava</span></div><div><b>${Math.round(v.c)} Kč</b><span>cena</span></div></div>
  <h4>Suroviny</h4><ul class="ing">${Object.entries(m[1]).map(([k,q])=>`<li><span>${(I[k]&&I[k][0])||k}</span><span class="mut">${I[k]&&I[k][5]?q+' ks':q+' g'}</span></li>`).join('')}</ul><h4>Postup</h4><p>${m[4]||''}</p>`,
  actions:[{label:'Zavřít',ghost:true}]})}
window.catalog=catalog;

/* ---------- ukázková data ---------- */
function rnd(seed){return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}}
function demoData(){const r=rnd(42),n=56,S0=defaults();S0.onb=1;S0.theme=S.theme;S0.start=97;S0.goal=85;S0.since=addDays(-n);S0.log=[];S0.rides=[];S0.eat={};S0.done={};S0.lift={};S0.steps={};S0.board=false;S0.lock={};
  for(let i=n;i>=0;i--){const d=addDays(-i),day=n-i,kg=97-day*.085-Math.min(1.2,day*.05)+(r()-.5)*.9+Math.sin(day/3.5)*.25;
    if(r()<.78||i===0)S0.log.push({d,kg:Math.round(kg*10)/10});
    const wd=wdOf(d);
    if([1,3].includes(wd)||(wd===5&&r()<.7)){const a=r()<.62?'kolo':'brusle',m=Math.round(35+r()*55+(wd===5?40:0)),k=Math.round(m/60*(a==='kolo'?20.5:16)*(.9+r()*.2)*10)/10;S0.rides.push({id:+new Date(d)+1,d,a,min:m,km:k,kc:Math.round((a==='kolo'?8:8.5)*(kg)*m/60)});S0.done[d]=true}
    if(wd===0&&r()<.6){S0.rides.push({id:+new Date(d)+2,d,a:'chuze',min:Math.round(40+r()*40),km:Math.round((3+r()*3)*10)/10,kc:Math.round(4.3*kg*.9)});S0.done[d]=true}
    if([2,4].includes(wd)&&r()<.85){S0.done[d]=true;[['Dřep s osou',60],['Bench press',55],['Přítahy v předklonu',50]].forEach(([e,b])=>{const h=S0.lift[e]||(S0.lift[e]=[]);h.push({d,kg:Math.round((b+day*.12+(r()-.3)*2)*2)/2,r:8+Math.round(r()*3)})})}
    if(i>0||r()<.5){const e={m:{},x:[]},tk=2050+(r()-.5)*350;[[0,.24],[1,.1],[2,.32],[4,.27]].forEach(([s,f])=>{if(r()<.93)e.m[s]={kc:Math.round(tk*f*(.85+r()*.3)),p:Math.round(tk*f*.07)}});if(r()<.18)e.x.push({n:'Pivo 0,5 l',kc:215,p:2});if(r()<.12)e.x.push({n:'Čokoláda',kc:270,p:3});S0.eat[d]=e}
    S0.steps[d]=Math.round(6000+r()*7000)}
  Object.values(S0.lift).forEach(h=>h.splice(0,Math.max(0,h.length-20)));return S0}
function demoAsk(){modal({title:'Ukázková data',body:'<p>Načte se realistických 8 týdnů: zápisy váhy, jízdy na kole a bruslích, posilování a jídlo. Uvidíš, jak vypadají grafy, statistiky a filtry.</p><p class="mut small">Tvoje skutečná data zůstanou nedotčená – v ukázce se nic neukládá ani nesynchronizuje. Ukázku ukončíš tlačítkem v liště nebo obnovením stránky.</p>',
  actions:[{label:'Zobrazit ukázku',fn:demoEnter},{label:'Zrušit',ghost:true}]})}
function demoEnter(){window.DEMO=true;try{ref=null}catch(e){}try{ARCH_COL=null}catch(e){}S=Object.assign(defaults(),demoData());
  document.documentElement.classList.add('is-demo');if(!document.getElementById('demoBar')){const b=el(`<div class="demobar" id="demoBar"><span><i></i>Ukázková data – nic se neukládá</span><button>Ukončit</button></div>`);b.querySelector('button').onclick=demoExit;document.body.appendChild(b)}
  all();decorate();notify('Ukázková data načtena','info')}
function demoExit(){location.reload()}
window.demoEnter=demoEnter;
Object.defineProperty(window,'__lehci',{value:{get S(){return S}},configurable:true});

/* ---------- start ---------- */
function boot(){try{decorate()}catch(e){console.warn(e)}if(UI.tab&&UI.tab!=='dnes')goTab(UI.tab);setTimeout(movePill,60);
  if(!UI.seenK&&matchMedia('(pointer:fine)').matches){UI.seenK=1;saveUI();setTimeout(()=>notify('Tip: <kbd>⌘K</kbd> otevře hledání, <kbd>?</kbd> ukáže všechny zkratky.','info',{ms:6000}),2400)}}
document.readyState==='loading'?addEventListener('DOMContentLoaded',boot):boot();
})();
