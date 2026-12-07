/* Lehčí na kole – další vylepšení: režim „jen dnešek“, průvodce, chytré řazení karet, rychlé akce z ikony,
   videa a hlasové vedení cviků, automatický posun programu a přeplánování, kalendář, srovnání tras,
   účtenka → ceny, lednice, vaření krok za krokem, společný cíl s parťákem, nedělní souhrn, šifrovaná záloha. */
(()=>{'use strict';
const {$$,el,RM,card,vib}=window.PX;const H=document.documentElement;
const say=t=>{try{if(!S.voice||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='cs-CZ';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}};

/* ===== 1: režim „jen dnešek“ ===== */
const FOCUS=k=>['todayCard','alerts','wkSumCard','fixCard'].includes(k)||/^h-(dnesni-plan|rychly-zapis|jidlo-dnes)/.test(k);
function focusApply(){const on=!!UI.focus;H.toggleAttribute('data-focus',on);$$('#dnes > [data-lk]').forEach(c=>c.classList.toggle('fx-hide',on&&!FOCUS(c.dataset.lk)));
  let b=document.getElementById('focusBtn');const ab=document.querySelector('.appbar .ab');if(!b&&ab){b=el('<button class="cmdk-btn focus-btn" id="focusBtn" aria-pressed="false" title="Jen dnešek"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0"/></svg><span>Jen dnešek</span></button>');ab.insertBefore(b,ab.querySelector('.cmdk-btn'));b.onclick=()=>focusSet(!UI.focus)}
  if(b){b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=on?'Celá aplikace':'Jen dnešek'}
  const sc=document.querySelector('#sh-dnes .shero-c');if(sc&&!sc.querySelector('.focus-chip')){const x=el('<button class="btn sm focus-chip">◎ Jen dnešek</button>');x.onclick=()=>focusSet(!UI.focus);sc.appendChild(x)}const fc=document.querySelector('.focus-chip');fc&&(fc.textContent=on?'◎ Celá aplikace':'◎ Jen dnešek');
  let bar=document.getElementById('focusBar');if(on&&!bar){bar=el('<div class="focus-bar" id="focusBar"><span>Režim jen dnešek: trénink, jídlo a váha</span><button class="btn sm">Celá aplikace</button></div>');bar.querySelector('button').onclick=()=>focusSet(false);const d=document.getElementById('dnes');d&&d.prepend(bar)}if(!on&&bar)bar.remove()}
function focusSet(on){UI.focus=on?1:0;saveUI();if(on)goTab('dnes');focusApply();notify(on?'Jen dnešek: zbytek je schovaný':'Zobrazena celá aplikace','info',{ms:1800})}
window.focusSet=focusSet;

/* ===== 2: průvodce aplikací ===== */
const TOUR=[['nav button[data-t=dnes]','Dnes','Tady začínáš každý den: dnešní trénink, jídlo, váha a pitný režim. Tlačítkem „Jen dnešek“ nahoře schováš všechno ostatní.'],
 ['nav button[data-t=jidlo]','Jídlo','Jídelníček na míru s cenami, nákupní seznam podle oddělení, katalog jídel, lednice a tisk na celý týden.'],
 ['nav button[data-t=trenink]','Trénink','Týdenní plán s cviky, sériemi, zátěží a pauzami. Jízdy zapisuj ručně, přes GPS nebo importem z hodinek.'],
 ['nav button[data-t=pokrok]','Pokrok','Graf váhy, předpověď cíle, kalendář tréninků, odznaky a měsíční přehled.'],
 ['.cmdk-btn[data-cmd],.sb-k[data-cmd]','Hledání','Najde cvik, jídlo, potravinu i akci. Na počítači Ctrl + K.'],
 ['nav button[data-t=vic]','Víc','Profil, vzhled, připomínky, zálohy a importy. Průvodce tu kdykoli spustíš znovu.']];
function tour(i=0){$$('.tour').forEach(x=>x.remove());if(i>=TOUR.length){UI.tour=1;saveUI();notify('Hotovo – hezké hubnutí!');return}
  const[sel,t,txt]=TOUR[i];const tg=[...document.querySelectorAll(sel)].find(x=>x.offsetParent!==null);if(!tg)return tour(i+1);const r=tg.getBoundingClientRect(),pad=6;
  const o=el(`<div class="tour" role="dialog" aria-modal="true" aria-label="Průvodce"><div class="tour-hole" style="left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px"></div>
   <div class="tour-tip"><small>${i+1} / ${TOUR.length}</small><b>${t}</b><p>${txt}</p><div class="row"><button class="btn ghost sm" data-tq>Přeskočit</button><button class="btn sm" data-tn>${i===TOUR.length-1?'Hotovo':'Další'}</button></div></div></div>`);
  document.body.appendChild(o);const tp=o.querySelector('.tour-tip'),below=r.top<innerHeight/2;tp.style.top=below?Math.min(innerHeight-tp.offsetHeight-12,r.bottom+14)+'px':Math.max(12,r.top-tp.offsetHeight-14)+'px';tp.style.left=Math.max(12,Math.min(innerWidth-tp.offsetWidth-12,r.left+r.width/2-tp.offsetWidth/2))+'px';
  o.querySelector('[data-tn]').onclick=()=>tour(i+1);o.querySelector('[data-tq]').onclick=()=>{UI.tour=1;saveUI();o.remove()};o.querySelector('[data-tn]').focus()}
window.tour=tour;

/* ===== 3: chytré řazení – málo používané karty dolů ===== */
UI.d0=UI.d0||TODAY;UI.use=UI.use||{};
document.addEventListener('pointerdown',e=>{const c=e.target.closest('main section > [data-lk]');if(!c)return;const k=c.dataset.lk;UI.use[k]=TODAY;clearTimeout(window.__ut);window.__ut=setTimeout(saveUI,800)},true);
function smartSort(){if(UI.smart===0||window.DEMO)return;const age=(D(TODAY)-D(UI.d0))/864e5;if(age<21)return;const lim=addDays(-21);
  ['dnes','jidlo','trenink','pokrok','vic'].forEach(sid=>{if(UI.lay&&UI.lay[sid])return;const s=document.getElementById(sid);if(!s)return;
    [...s.children].filter(c=>c.dataset&&c.dataset.lk&&!/^sh-|^pb-|printbar|alerts|focusBar/.test(c.id||c.dataset.lk)&&!(c.id||'').startsWith('pb-')).forEach(c=>{const u=UI.use[c.dataset.lk];const stale=!u||u<lim;c.classList.toggle('stale',stale);if(stale&&s.lastElementChild!==c)s.appendChild(c)})})}

/* ===== 4: rychlé akce z ikony aplikace (manifest shortcuts) ===== */
function shortcut(){const a=new URLSearchParams(location.search).get('a');if(!a)return;try{history.replaceState(null,'',location.pathname)}catch(e){}
  setTimeout(()=>{if(a==='vaha'){goTab('dnes');const x=document.getElementById('qwIn');x&&(x.scrollIntoView({block:'center'}),x.focus())}
    else if(a==='gps'){goTab('trenink');setTimeout(()=>window.gpsOpen&&gpsOpen(),300)}
    else if(a==='jizda'){goTab('trenink');setTimeout(()=>{const x=document.getElementById('rM');x&&(x.scrollIntoView({block:'center'}),x.focus())},300)}
    else if(a==='jidlo'){goTab('dnes');const x=document.getElementById('qlIn');x&&(x.scrollIntoView({block:'center'}),x.focus())}
    else if(a==='tisk'){goTab('trenink');setTimeout(()=>window.printTrain&&printTrain(0),400)}},600)}

/* ===== 5: video návod ke cviku + hlasové vedení série po sérii ===== */
const ytq=n=>'https://www.youtube.com/results?search_query='+encodeURIComponent(n+' správná technika provedení');
function guideVideo(){const g=document.getElementById('guideCard');if(!g||typeof gKey==='undefined'||!EXG[gKey])return;let b=g.querySelector('#gVid');const n=EXG[gKey].n;
  if(!b){b=el(`<a class="btn ghost sm" id="gVid" target="_blank" rel="noopener">▶ Video návod</a>`);const h=g.querySelector('h2,h3');h&&h.after(b)}b.href=ytq(n);b.title='Otevře videa „'+n+'“ na YouTube'}
try{const o=guide;guide=function(){const r=o.apply(this,arguments);try{guideVideo()}catch(e){}return r}}catch(e){}
let lastSay='';
try{const o=wkRender;wkRender=function(){const r=o.apply(this,arguments);try{if(WK&&WK.ph==='ex'){const e=WK.list[WK.i],dn=(WK.log[e.n]||[]).length,k=WK.i+'|'+dn;
    if(k!==lastSay&&dn<e.sets){lastSay=k;const kg=e.kg?parseFloat((document.getElementById('wkKg')||{}).value):0;say(`${dn===0?e.n+'. ':''}Série ${dn+1} ze ${e.sets}. ${e.lo}${e.hi!==e.lo?' až '+e.hi:''} ${e.u==='s'?'sekund':'opakování'}${kg?', '+String(kg).replace('.',',')+' kilo':''}.`)}
    const box=document.getElementById('wkin');if(box&&!box.querySelector('#wkVid')){const g=box.querySelector('#wkGuide');g&&g.after(el(`<a class="btn ghost sm" id="wkVid" href="${ytq(e.n)}" target="_blank" rel="noopener">▶ Video</a>`))}}}catch(e){}return r}}catch(e){}

/* ===== 6: automatický posun programu + přeplánování vynechaného tréninku ===== */
function progSugs(){const out=[];
  if(!S.gym){(CIRC||[]).forEach((c,i)=>{const l=S.lvl[i]??1;if(l>=c.lv.length-1)return;const ds=Object.keys(S.done).filter(d=>S.done[d]&&planFor(d).a==='sila'&&d>=addDays(-21)).sort();const easy=ds.slice(-2).every(d=>((S.rpe||{})[d]||6)<=6);
    if(ds.length>=3&&easy)out.push({k:'lv'+i,t:`${c.n}: přejdi na „${c.lv[l+1]}“`,s:'3 tréninky za sebou bez problémů a náročnost do 6/10.',fn:()=>{S.lvl[i]=l+1}})})}
  else Object.entries(S.lift||{}).forEach(([n,h])=>{if(h.length<2)return;const l=h[h.length-1],p=h[h.length-2];const g=(GYM[0].concat(GYM[1])).find(x=>x[0]===n);if(!g)return;
    const hi=+((g[1].match(/–(\d+)/)||[])[1]||(g[1].match(/×(\d+)/)||[])[1]||10);if(l.r>=hi&&p.r>=hi&&l.kg>=p.kg&&!(S.pw&&S.pw[n]>l.kg))out.push({k:'pw'+n,t:`${n}: zvyš na ${f1(l.kg+2.5)} kg`,s:`Dvakrát po sobě ${hi}+ opakování s ${f1(l.kg)} kg.`,fn:()=>{S.pw=S.pw||{};S.pw[n]=l.kg+2.5}})
    else if(l.r<(+((g[1].match(/×(\d+)/)||[])[1]||6))-1&&p.r<l.r+2&&l.kg>0)out.push({k:'pd'+n,t:`${n}: uber na ${f1(Math.max(0,l.kg-2.5))} kg`,s:'Dvakrát po sobě pod spodní hranicí opakování.',fn:()=>{S.pw=S.pw||{};S.pw[n]=Math.max(0,l.kg-2.5)}})});
  return out.filter(x=>!(UI.pdis||{})[x.k+TODAY.slice(0,7)])}
function missed(){const out=[];for(let i=1;i<=3;i++){const d=addDays(-i);if(d<(S.since||'')||!isTrain(d)||trainedOn(d)||(S.sick||{})[d])continue;if(S.ovr&&S.ovr[d]!=null)continue;out.push(d)}return out}
function progCard(){const sg=progSugs(),ms=missed(),auto=UI.autoProg===1;if(auto&&sg.length&&!window.DEMO){act(`Program posunut: ${sg.map(x=>x.t.split(':')[0]).join(', ')}`,()=>sg.forEach(x=>x.fn()));return}
  const c=card('trenink','adaptCard',`<div class="cardh"><h2>Program se přizpůsobuje</h2><label class="cl small"><input type="checkbox" id="adOn"> Posouvat automaticky</label></div><div id="apL"></div>`,'#pb-trenink');if(!c)return;
  c.querySelector('#adOn').checked=auto;const free=d=>!isTrain(d)&&!trainedOn(d);
  const ml=ms.map(d=>{const nx=[TODAY,addDays(1),addDays(2)].find(x=>free(x)||x===TODAY&&!trainedOn(TODAY));return`<div class="ex"><span><b>Utekl ti trénink: ${sesTitle(planFor(d),d)}</b><small class="mut">${DNAME(d)}</small></span><span class="row" style="flex-wrap:nowrap">${nx?`<button class="btn sm" data-mv="${d}|${nx}">Přesunout na ${nx===TODAY?'dnes':DNAME(nx)}</button>`:''}<button class="btn ghost sm" data-mvx="${d}">Vynechat</button></span></div>`}).join('');
  const sl=sg.map(x=>`<div class="ex"><span><b>${x.t}</b><small class="mut">${x.s}</small></span><span class="row" style="flex-wrap:nowrap"><button class="btn sm" data-ap="${x.k}">Použít</button><button class="btn ghost sm" data-apx="${x.k}">Ne</button></span></div>`).join('');
  c.querySelector('#apL').innerHTML=ml+sl||'<p class="mut small">Zatím není co měnit. Až zvládneš horní hranici opakování nebo vynecháš trénink, navrhnu úpravu.</p>';c.hidden=false;
  if(c.__b)return;c.__b=1;c.addEventListener('change',e=>{if(e.target.id==='adOn'){UI.autoProg=e.target.checked?1:0;saveUI();progCard()}});
  c.addEventListener('click',e=>{const m=e.target.closest('[data-mv]');if(m){const[d,t]=m.dataset.mv.split('|');act(`Trénink přesunut na ${t===TODAY?'dnes':DNAME(t)}`,()=>{S.ovr=S.ovr||{};S.ovr[t]=wdOf(d);S.ovr[d]=-1})}
    const x=e.target.closest('[data-mvx]');if(x)act('Trénink vynechán',()=>{S.ovr=S.ovr||{};S.ovr[x.dataset.mvx]=-1});
    const a=e.target.closest('[data-ap]');if(a){const s=progSugs().find(q=>q.k===a.dataset.ap);s&&act(s.t,s.fn)}
    const n=e.target.closest('[data-apx]');if(n){UI.pdis=UI.pdis||{};UI.pdis[n.dataset.apx+TODAY.slice(0,7)]=1;saveUI();progCard()}})}

/* ===== 7: kalendář tréninků ===== */
let calM=null;
function calCard(){const c=card('pokrok','calCard',`<div class="cardh"><h2>Kalendář</h2><div class="row"><button class="btn ghost sm" data-cm="-1" aria-label="Předchozí měsíc">‹</button><b id="calT"></b><button class="btn ghost sm" data-cm="1" aria-label="Další měsíc">›</button></div></div><div class="cal" id="calG"></div><div class="cal-l"><span class="k kolo"></span>kolo <span class="k brusle"></span>brusle <span class="k sila"></span>síla <span class="k jine"></span>jiné <span class="k plan"></span>plán</div>`,'#etaCard');if(!c)return;
  calM=calM||TODAY.slice(0,7);const[y,m]=calM.split('-').map(Number),first=new Date(y,m-1,1),n=new Date(y,m,0).getDate(),off=(first.getDay()+6)%7;
  c.querySelector('#calT').textContent=first.toLocaleDateString('cs-CZ',{month:'long',year:'numeric'});const L=window.loadOf||(()=>0);let mx=1;const ds=[];
  for(let i=1;i<=n;i++){const d=`${calM}-${String(i).padStart(2,'0')}`;ds.push(d);if(d<=TODAY)mx=Math.max(mx,L(d))}
  c.querySelector('#calG').innerHTML=['Po','Út','St','Čt','Pá','So','Ne'].map(x=>`<span class="cal-h">${x}</span>`).join('')+'<span></span>'.repeat(off)+ds.map(d=>{const R=S.rides.filter(r=>r.d===d),gym=S.done[d]&&!R.length;
    const t=R.length?(R.some(r=>r.a==='kolo'||r.a==='rotoped')?'kolo':R.some(r=>r.a==='brusle')?'brusle':'jine'):gym?'sila':'';const fut=d>TODAY,pl=fut&&isTrain(d);const ld=L(d);
    return`<button class="cal-d ${t} ${d===TODAY?'t':''} ${pl?'plan':''}" data-cd="${d}" style="--a:${t?(.35+.65*Math.min(1,ld/mx)).toFixed(2):0}" aria-label="${DNAME(d)}${t?', trénink':''}"><span>${+d.slice(8)}</span>${(S.log||[]).some(x=>x.d===d)?'<i></i>':''}</button>`}).join('');
  if(c.__b)return;c.__b=1;c.addEventListener('click',e=>{const b=e.target.closest('[data-cm]');if(b){const[yy,mm]=calM.split('-').map(Number),dt=new Date(yy,mm-1+(+b.dataset.cm),1);calM=dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0');calCard()}
    const d=e.target.closest('[data-cd]');if(d)dayModal(d.dataset.cd)})}
function dayModal(d){const R=S.rides.filter(r=>r.d===d),Lf=Object.entries(S.lift||{}).flatMap(([n,h])=>h.filter(x=>x.d===d).map(x=>[n,x])),w=(S.log||[]).find(x=>x.d===d),ea=eaten(d),p=planFor(d);
  modal({title:DNAME(d),body:`<div class="pstat"><div><b>${w?f1(w.kg)+' kg':'–'}</b><span>váha</span></div><div><b>${ea.kc?kc(ea.kc):'–'}</b><span>kcal snědeno</span></div><div><b>${R.reduce((a,r)=>a+(r.km||0),0)?f1(R.reduce((a,r)=>a+(r.km||0),0))+' km':'–'}</b><span>najeto</span></div></div>
   <h4>Plán</h4><p>${sesTitle(p,d)}${(S.ovr||{})[d]!=null?' <span class="tag">přeplánováno</span>':''}</p>${R.length?`<h4>Aktivity</h4>${R.map(r=>`<div class="ex"><span>${ANAME[r.a]||r.a} · ${r.min} min${r.km?' · '+f1(r.km)+' km':''}${r.rpe?' · RPE '+r.rpe:''}</span>${r.trk?`<button class="btn ghost sm" data-rmap="${r.id}">Mapa</button>`:''}</div>`).join('')}`:''}
   ${Lf.length?`<h4>Posilování</h4>${Lf.map(([n,x])=>`<div class="ex"><span>${esc(n)}</span><span class="num">${f1(x.kg)} kg × ${x.r}</span></div>`).join('')}`:''}${(S.notes||{})[d]?`<h4>Poznámka</h4><p>${esc(S.notes[d])}</p>`:''}`,actions:[{label:'Zavřít',ghost:true}]})}

/* ===== 8: srovnání jízd na stejné trase ===== */
function sameRoute(r,P){if(!window.TRK||!P||P.length<2)return[];const{hav,dec}=TRK;const a0=P[0],a1=P[P.length-1];
  return S.rides.filter(x=>x.trk&&x.km&&Math.abs(x.km-r.km)/r.km<0.12).filter(x=>{const Q=dec(x.trk);if(Q.length<2)return false;const ok=(s,e)=>hav(a0,s)<300&&hav(a1,e)<300;return ok(Q[0],Q[Q.length-1])||ok(Q[Q.length-1],Q[0])}).sort((a,b)=>a.d<b.d?-1:1)}
window.routeHist=r=>{const P=window.ptsOf?ptsOf(r):[];const R=sameRoute(r,P);if(!R.length)return'<p class="mut small">Až pojedeš tuhle trasu znovu (z GPS nebo importu), uvidíš tu srovnání časů.</p>';
  const sp=x=>x.km/(x.min/60),best=R.reduce((a,x)=>sp(x)>sp(a)?x:a,R[0]),W=300,Hh=70,mn=Math.min(...R.map(sp))-1,mx=Math.max(...R.map(sp))+1;
  const pts=R.map((x,i)=>[R.length>1?10+(W-20)*i/(R.length-1):W/2,Hh-8-(Hh-18)*(sp(x)-mn)/(mx-mn)]);
  return`<h4>Tvoje jízdy po této trase (${R.length})</h4><svg viewBox="0 0 ${W} ${Hh}" class="rh"><path d="${pts.map((p,i)=>(i?'L':'M')+p.join(' ')).join('')}"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${R[i]===best?5:3}" class="${R[i]===best?'b':''}"/>`).join('')}</svg>
   <div class="rh-l">${R.slice(-6).reverse().map(x=>`<div class="ex"><span>${DNAME(x.d)}${x===best?' <span class="tag">nejrychlejší</span>':''}</span><span class="num">${x.min} min · ${f1(sp(x))} km/h</span></div>`).join('')}</div>${R.length>1?`<p class="mut small">Oproti první jízdě ${sp(R[R.length-1])>=sp(R[0])?'rychleji':'pomaleji'} o ${f1(Math.abs(sp(R[R.length-1])-sp(R[0])))} km/h.</p>`:''}`};

/* ===== 9: ceny z účtenky (rozpoznání textu) ===== */
function loadOCR(){return new Promise((ok,ko)=>{if(window.Tesseract)return ok(window.Tesseract);const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=()=>window.Tesseract?ok(window.Tesseract):ko();s.onerror=ko;document.head.appendChild(s)})}
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]+/g,' ');
function parseReceipt(txt){const out=[];const names=Object.keys(I).map(k=>{const al=[I[k][0]];(typeof FDB!=='undefined'?FDB:[]).forEach(f=>{if(nz(f[0]).includes(nz(I[k][0]).split(' ')[0]))al.push(f[0])});return[k,al.map(nz)]});
  String(txt).split(/\r?\n/).forEach(line=>{const m=line.match(/(\d{1,4}[,.]\d{2})\s*(?:kč|czk|[a-z])?\s*$/i);if(!m)return;const price=parseFloat(m[1].replace(',','.'));if(!(price>0&&price<2000))return;
    const t=nz(line.slice(0,m.index));if(t.trim().length<3)return;let best=null,bs=0;names.forEach(([k,al])=>al.forEach(a=>{const w=a.split(' ').filter(x=>x.length>2);const hit=w.filter(x=>t.includes(x.slice(0,Math.max(4,x.length-2)))).length;const sc=hit/Math.max(1,w.length);if(sc>bs){bs=sc;best=k}}));
    if(best&&bs>=.5){const x=I[best];const wm=t.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ks)\b/);let unit=null;if(x[5]){const pc=wm&&wm[2]==='ks'?+wm[1]:x[6]||1;unit=price/pc}else{const g=wm?(wm[2]==='kg'?parseFloat(wm[1].replace(',','.'))*1000:+wm[1]):x[6];if(g)unit=price/(g/1000)}
      if(unit&&isFinite(unit))out.push({k:best,line:line.trim(),price,unit:Math.round(unit*10)/10,old:price0(best)})}});return out}
const price0=k=>(S.prices&&S.prices[k]!=null)?S.prices[k]:I[k][4];
window.parseReceipt=parseReceipt;
function receiptReview(L){if(!L.length){notify('Na účtence jsem nenašel žádnou známou surovinu s cenou.','err');return}
  const body=el(`<div><p class="mut small">Zkontroluj, co jsem přečetl. Cena se přepočítá na kg nebo kus podle velikosti balení.</p><div class="imp">${L.map((x,i)=>`<div class="ex"><label class="cl"><input type="checkbox" class="ck" data-ri="${i}" checked><span><b>${I[x.k][0]}</b><small class="mut">${esc(x.line)}</small></span></label><span class="num">${f1(x.old)} → <b>${f1(x.unit)}</b> Kč/${I[x.k][5]?'ks':'kg'}</span></div>`).join('')}</div></div>`);
  modal({title:'Ceny z účtenky',body,wide:true,actions:[{label:'Uložit ceny',fn:()=>{const sel=L.filter((x,i)=>body.querySelector(`[data-ri="${i}"]`).checked);act(`Aktualizováno ${sel.length} cen`,()=>{S.prices=S.prices||{};sel.forEach(x=>S.prices[x.k]=x.unit)})}},{label:'Zrušit',ghost:true}]})}
function receiptCard(){const c=card('jidlo','rcptCard',`<div class="cardh"><h2>Ceny z účtenky</h2></div><p class="mut small">Vyfoť účtenku a aplikace podle ní aktualizuje ceny surovin. Text se rozpozná přímo v telefonu (při prvním použití se stáhne asi 10 MB). Když to nejde, text účtenky sem vlož.</p>
  <div class="row"><label class="btn sm" for="rcIn">📷 Vyfotit účtenku</label><input id="rcIn" type="file" accept="image/*" capture="environment" hidden><button class="btn ghost sm" id="rcTxt">Vložit text</button></div><div id="rcSt" class="mut small"></div>`,'#saleCard');if(!c||c.__b)return;c.__b=1;
  c.querySelector('#rcIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const st=c.querySelector('#rcSt');st.innerHTML=window.skel?skel(2):'Čtu…';
    try{const T=await loadOCR();const r=await T.recognize(f,'ces',{logger:m=>{if(m.status==='recognizing text')st.textContent=`Čtu účtenku… ${Math.round(m.progress*100)} %`}});st.textContent='';receiptReview(parseReceipt(r.data.text))}
    catch(_){st.textContent='Rozpoznání textu tu není dostupné. Použij „Vložit text“ (např. z aplikace obchodu nebo e-účtenky).'}};
  c.querySelector('#rcTxt').onclick=()=>{const b=el('<div><textarea id="rcT" rows="8" placeholder="KUŘECÍ PRSA 0,5 KG   89,90\nSKYR 140G   19,90"></textarea></div>');modal({title:'Text účtenky',body:b,actions:[{label:'Načíst',fn:()=>{setTimeout(()=>receiptReview(parseReceipt(b.querySelector('#rcT').value)),50)}},{label:'Zrušit',ghost:true}]})}}

/* ===== 10: co mám v lednici ===== */
function fridgeCard(){const c=card('jidlo','frCard',`<div class="cardh"><h2>Co mám v lednici</h2><span class="mut small" id="frN"></span></div><p class="mut small">Vyber suroviny, které potřebuješ spotřebovat. Jídelníček je bude upřednostňovat a níž uvidíš, co z nich uvařit.</p>
  <div class="row"><select id="frK" aria-label="Surovina">${Object.keys(I).sort((a,b)=>I[a][0].localeCompare(I[b][0],'cs')).map(k=>`<option value="${k}">${I[k][0]}</option>`).join('')}</select><button class="btn sm" id="frAdd">Přidat</button></div><div class="chips" id="frL"></div><div id="frS"></div>`,'#saleCard');if(!c)return;
  const F=Object.keys(S.fridge||{}).filter(k=>I[k]&&S.fridge[k]>=TODAY);c.querySelector('#frN').textContent=F.length?F.length+' surovin':'';
  c.querySelector('#frL').innerHTML=F.map(k=>`<button class="tag fr" data-frx="${k}" title="Odebrat">${I[k][0]} ×</button>`).join('');
  const sc=POOL.flatMap((P,si)=>P.map(m=>({m,si,n:Object.keys(m[1]).filter(k=>F.includes(k)).length}))).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,5);
  c.querySelector('#frS').innerHTML=sc.length?`<h4>Uvař z toho</h4>${sc.map(x=>`<div class="ex"><span><b>${esc(x.m[0])}</b><small class="mut">${SLOTS[x.si]} · použije ${x.n} z lednice · ${x.m[3]} min</small></span><button class="btn ghost sm" data-frm="${x.si}|${esc(x.m[0])}">Na zítra</button></div>`).join('')}`:'';
  if(c.__b)return;c.__b=1;c.addEventListener('click',e=>{if(e.target.id==='frAdd'){const k=c.querySelector('#frK').value;act(`V lednici: ${I[k][0]}`,()=>{S.fridge=S.fridge||{};S.fridge[k]=addDays(5)})}
    const x=e.target.closest('[data-frx]');if(x)act('Odebráno z lednice',()=>{delete S.fridge[x.dataset.frx]});
    const m=e.target.closest('[data-frm]');if(m){const[si,n]=m.dataset.frm.split('|');act(`Zítra: ${n}`,()=>{S.lock=S.lock||{};S.lock[addDays(1)+'|'+si]=n})}})}
try{const o=cands;cands=function(si,d,st){const r=o.apply(this,arguments);try{const F=Object.keys(S.fridge||{}).filter(k=>S.fridge[k]>=TODAY);if(F.length){const add=r.filter(m=>Object.keys(m[1]).some(k=>F.includes(k)));return r.concat(add,add)}}catch(e){}return r}}catch(e){}

/* ===== 11: vaření krok za krokem s časovači ===== */
function cook(m){const steps=String(m[4]||'').split(/(?<=[.!])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ0-9])/).map(s=>s.trim()).filter(Boolean);if(!steps.length)return;let i=0,tm=null,left=0,wl=null;
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(x=>wl=x).catch(()=>{})}catch(e){}
  const o=el(`<div class="cook" role="dialog" aria-modal="true" aria-label="Vaření: ${esc(m[0])}"><header><button class="pm-x" aria-label="Zavřít">×</button><b>${esc(m[0])}</b><span class="mut small" id="ckN"></span></header><div class="ck-ing">${Object.entries(m[1]).map(([k,q])=>`<span class="tag">${I[k]?I[k][0]:k} ${I[k]&&I[k][5]?q+' ks':q+' g'}</span>`).join('')}</div><div class="ck-step" id="ckS"></div><div class="ck-tm" id="ckT"></div><div class="gps-b"><button class="btn ghost" id="ckP">Zpět</button><button class="btn" id="ckX">Další krok</button></div></div>`);
  document.body.appendChild(o);H.classList.add('pm-lock');
  const draw=()=>{clearInterval(tm);const s=steps[i];o.querySelector('#ckN').textContent=`krok ${i+1} z ${steps.length}`;o.querySelector('#ckS').textContent=s;say(s);
    const mm=s.match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*(min|minut|minuty|s\b|sekund)/i);const T=o.querySelector('#ckT');
    if(mm){const sec=(+(mm[2]||mm[1]))*(/^s/i.test(mm[3])?1:60);left=sec;T.innerHTML=`<button class="btn sm" id="ckGo">⏱ Spustit časovač ${mm[0]}</button>`;T.querySelector('#ckGo').onclick=()=>{T.innerHTML=`<b class="ck-c" id="ckC"></b>`;const up=()=>{const c=T.querySelector('#ckC');if(c)c.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`};up();
      tm=setInterval(()=>{left--;up();if(left<=0){clearInterval(tm);T.innerHTML='<b class="ck-c done">Hotovo!</b>';try{beep(880);setTimeout(()=>beep(880),300)}catch(e){}vib([200,100,200]);say('Čas vypršel');if(document.hidden&&window.Notification&&Notification.permission==='granted')new Notification('Hotovo',{body:s})}},1000)}}else T.innerHTML='';
    o.querySelector('#ckP').disabled=i===0;o.querySelector('#ckX').textContent=i===steps.length-1?'Dobrou chuť ✓':'Další krok'};
  const close=()=>{clearInterval(tm);try{wl&&wl.release()}catch(e){}o.remove();H.classList.remove('pm-lock');try{speechSynthesis.cancel()}catch(e){}};
  o.querySelector('.pm-x').onclick=close;o.querySelector('#ckP').onclick=()=>{if(i>0){i--;draw()}};o.querySelector('#ckX').onclick=()=>{if(i<steps.length-1){i++;draw()}else close()};draw()}
window.cook=cook;
// tlačítko „Vařit“ v detailu jídla (katalog i týden dopředu)
new MutationObserver(()=>{const md=document.querySelector('.pmodal');if(!md||md.querySelector('#ckBtn'))return;const t=(md.querySelector('h3')||{}).textContent;const m=POOL.flat().find(x=>x[0]===t);if(!m||!m[4])return;
  const f=md.querySelector('footer')||md.querySelector('.pm-body');const b=el('<button class="btn sm" id="ckBtn">👨‍🍳 Vařit krok za krokem</button>');b.onclick=()=>{closeModal();setTimeout(()=>cook(m),200)};f.prepend(b)}).observe(document.body,{childList:true});

/* ===== 12: společný cíl s parťákem a povzbuzení ===== */
try{const o=boardData;boardData=function(){const v=o.apply(this,arguments);if(UI.cg)v.g=+UI.cg;if(UI.ch)v.ch=UI.ch;return v}}catch(e){}
try{const o=boardCard;boardCard=async function(){const r=await o.apply(this,arguments);try{const box=document.getElementById('board');if(!box||!BDB||!BUID||box.querySelector('#cgBox'))return r;const mo=TODAY.slice(0,7),rows=BOARD.filter(x=>x.m===mo);
    const goal=Math.max(+UI.cg||0,...rows.map(x=>+x.g||0))||300,sum=rows.reduce((a,x)=>a+(+x.km||0),0),pc=Math.min(100,sum/goal*100);
    const cheers=rows.filter(x=>x.ch&&x.ch[BUID]&&x.ch[BUID].slice(0,10)>=addDays(-3)&&x.id!==BUID).length;
    box.insertAdjacentHTML('afterbegin',`<div id="cgBox" class="cg"><div class="cardh"><b>Společný cíl: ${goal} km tento měsíc</b><span class="num">${f1(sum)} km</span></div><div class="tbar2"><i style="width:${pc.toFixed(0)}%"></i></div>
      <div class="row" style="margin-top:8px"><label class="small mut">Cíl <input type="number" id="cgIn" min="50" step="50" value="${goal}" style="width:90px;min-height:30px"></label>${cheers?`<span class="tag">💪 ${cheers}× tě někdo povzbudil</span>`:''}</div></div>`);
    box.querySelectorAll('[data-nm]').forEach(n=>{const id=n.dataset.nm;if(id===BUID||n.parentElement.querySelector('[data-chr]'))return;n.insertAdjacentHTML('afterend',` <button class="btn ghost sm" data-chr="${esc(id)}" title="Povzbudit">💪</button>`)});
    box.querySelector('#cgIn').onchange=e=>{UI.cg=Math.max(50,+e.target.value||300);saveUI();lastBoard='';boardPush();notify('Společný cíl nastaven')};
    box.addEventListener('click',e=>{const b=e.target.closest('[data-chr]');if(!b)return;UI.ch=UI.ch||{};UI.ch[b.dataset.chr]=new Date().toISOString();saveUI();lastBoard='';boardPush();vib(20);notify('Povzbuzení odesláno 💪')})}catch(e){}return r}}catch(e){}

/* ===== 13: nedělní souhrn týdne ===== */
function weekSum(){const now=new Date(),wd=now.getDay(),h=now.getHours();const show=(wd===0&&h>=16)||(wd===1&&h<12)||UI.wsForce;const c=document.getElementById('wkSumCard');
  if(!show){c&&c.remove();return}const m=wd===1?monday(addDays(-1)):monday(TODAY),days=Array.from({length:7},(_,i)=>addDays(i,m)).filter(d=>d<=TODAY);
  const pl=days.filter(isTrain).length,dn=days.filter(trainedOn).length,km=S.rides.filter(r=>r.d>=m&&r.d<=addDays(6,m)).reduce((a,r)=>a+(r.km||0),0);
  const T=trendSeries(),t0=(T.filter(x=>x.d<m).pop()||T[0]||{}).t,t1=(T.filter(x=>x.d<=addDays(6,m)).pop()||{}).t;const dw=t0&&t1?t1-t0:null;
  const fed=days.filter(d=>eaten(d).kc>0),avg=fed.length?fed.reduce((a,d)=>a+eaten(d).kc,0)/fed.length:0,tg=target(TODAY);
  const good=dn>=pl&&pl?'Všechny tréninky splněny':dw!=null&&dw<0?`Trend dolů o ${f1(-dw)} kg`:km>=30?`${f1(km)} km na kole a bruslích`:fed.length>=5?'Poctivě zapsané jídlo':'Vydržel jsi u toho';
  const tip=dn<pl-1?'Příští týden si tréninky dej do kalendáře na pevný čas.':avg>tg*1.07?`Jíš v průměru ${kc(avg-tg)} kcal nad cílem – zkus menší večeře.`:fed.length<4?'Zapisuj jídlo aspoň 5 dní – jinak nevíme, co funguje.':dw!=null&&dw>0.2?'Váha stoupla – zkontroluj sůl, spánek a pití; trend se ukáže za pár dní.':'Drž tempo, přidej o 10 % víc kilometrů.';
  const nx=Array.from({length:7},(_,i)=>addDays(i,addDays(7,m)));
  const html=`<div class="cardh"><h2>Souhrn týdne</h2><span class="mut small">${DNAME(m)} – ${DNAME(addDays(6,m))}</span></div><div class="pstat"><div><b>${dn}/${pl}</b><span>tréninků</span></div><div><b>${f1(km)}</b><span>km</span></div><div><b>${dw==null?'–':(dw<=0?'−':'+')+f1(Math.abs(dw))}</b><span>kg trend</span></div><div><b>${avg?kc(avg):'–'}</b><span>kcal/den (cíl ${kc(tg)})</span></div></div>
   <p><b>Povedlo se:</b> ${good}.<br><b>Zlepšit:</b> ${tip}</p><h4>Příští týden</h4><div class="ws-nx">${nx.map((d,i)=>`<span><b>${DAYS[i]}</b>${sesTitle(planFor(d),d).replace(/ – .*/,'')}</span>`).join('')}</div><div class="row" style="margin-top:8px"><button class="btn sm" id="wsPr">🖨 Vytisknout plán na příští týden</button><button class="btn ghost sm" id="wsMn">Jídelníček na příští týden</button></div>`;
  const cc=card('dnes','wkSumCard',html);if(!cc)return;cc.innerHTML=html;const s=document.getElementById('dnes'),f=s.querySelector('#focusBar');(f||null)?f.after(cc):s.prepend(cc);
  cc.querySelector('#wsPr').onclick=()=>printTrain(wd===1?0:1);cc.querySelector('#wsMn').onclick=()=>printMenu(wd===1?0:1);
  if(wd===0&&h>=18&&UI.rem&&UI.rem.jidlo&&UI.rem.jidlo.on&&!UI['wsn'+TODAY]&&window.Notification&&Notification.permission==='granted'){UI['wsn'+TODAY]=1;saveUI();try{new Notification('Souhrn týdne je připravený',{body:`${dn}/${pl} tréninků · ${f1(km)} km`})}catch(e){}}}

/* ===== 15: šetrnější videa ===== */
const slow=()=>{const c=navigator.connection;return c&&(c.saveData||/2g|3g/.test(c.effectiveType||''))};
if(slow()&&UI.lvid==null){UI.lvid=0;saveUI()}

/* ===== 16: šifrovaná záloha ===== */
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function encBackup(pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const data=new TextEncoder().encode(JSON.stringify(S));
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pw,salt),data);return JSON.stringify({app:'lehci-na-kole',v:1,alg:'AES-GCM/PBKDF2-SHA256-250k',salt:b64(salt),iv:b64(iv),data:b64(ct)})}
async function decBackup(txt,pw){const j=JSON.parse(txt);if(j.app!=='lehci-na-kole')throw new Error('Toto není záloha aplikace');const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(j.iv)},await key(pw,ub64(j.salt)),ub64(j.data));return JSON.parse(new TextDecoder().decode(pt))}
window.encBackup=encBackup;window.decBackup=decBackup;
function encCard(){const c=card('vic','encCard',`<h2>Šifrovaná záloha</h2><p class="mut small">Záloha všech dat zamčená heslem (AES-256). Bez hesla ji nikdo nepřečte – heslo si zapamatuj, nejde obnovit.</p>
  <div class="row"><input type="password" id="encPw" placeholder="Heslo (min. 8 znaků)" autocomplete="new-password" style="flex:1 1 180px"><button class="btn sm" id="encGo">Stáhnout zálohu</button><label class="btn ghost sm" for="encIn">Obnovit ze zálohy</label><input type="file" id="encIn" accept=".lehci,application/json" hidden></div>`,'#hlCard');if(!c||c.__b)return;c.__b=1;
  c.querySelector('#encGo').onclick=async()=>{const pw=c.querySelector('#encPw').value;if(pw.length<8){notify('Heslo musí mít aspoň 8 znaků','err');return}try{const t=await encBackup(pw);dl(`lehci-zaloha-${TODAY}.lehci`,t);c.querySelector('#encPw').value=''}catch(e){notify('Šifrování se nepodařilo','err')}};
  c.querySelector('#encIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const pw=c.querySelector('#encPw').value;if(!pw){notify('Nejdřív zadej heslo zálohy','err');return}
    try{const d=await decBackup(await f.text(),pw);if(!d||!Array.isArray(d.log))throw 0;modal({title:'Obnovit zálohu?',body:`<p>Záloha obsahuje ${d.log.length} vážení a ${(d.rides||[]).length} aktivit. Současná data se nahradí (akci jde vrátit).</p>`,actions:[{label:'Obnovit',fn:()=>act('Data obnovena ze zálohy',()=>{S=Object.assign(defaults(),d)})},{label:'Zrušit',ghost:true}]})}
    catch(_){notify('Špatné heslo nebo poškozený soubor','err')}}}

/* ===== napojení ===== */
window.EXTRA_CMDS=(window.EXTRA_CMDS||[]).concat([{t:'Jen dnešek (zapnout / vypnout)',fn:()=>focusSet(!UI.focus)},{t:'Průvodce aplikací',fn:()=>tour(0)},{t:'Souhrn týdne',fn:()=>{UI.wsForce=1;goTab('dnes');weekSum();UI.wsForce=0}}]);
try{const o=plan;plan=function(){const r=o.apply(this,arguments);try{progCard()}catch(e){console.warn(e)}return r}}catch(e){}
try{const o=menu;menu=function(){const r=o.apply(this,arguments);try{receiptCard();fridgeCard()}catch(e){console.warn(e)}return r}}catch(e){}
try{const o=progress;progress=function(){const r=o.apply(this,arguments);try{calCard()}catch(e){console.warn(e)}return r}}catch(e){}
PX.after(()=>{weekSum();smartSort();focusApply();const pk=document.getElementById('pokrok');if(pk&&!pk.hidden)try{calCard()}catch(e){console.warn(e)}const tr=document.getElementById('trenink');if(tr&&!tr.hidden)try{progCard()}catch(e){}const v=document.getElementById('vic');if(v&&!v.hidden)encCard();
  const pc=document.getElementById('prefCard');if(pc&&!pc.querySelector('#tourBtn')){const r=pc.querySelector('#layReset');r&&r.insertAdjacentHTML('afterend','<button class="btn ghost sm" id="tourBtn">Průvodce aplikací</button>');const t=pc.querySelector('.tgl');t&&t.insertAdjacentHTML('beforeend','<label><input type="checkbox" id="pSmart"> Málo používané karty řadit dolů</label>');
    const tb=pc.querySelector('#tourBtn');tb&&(tb.onclick=()=>{goTab('dnes');setTimeout(()=>tour(0),300)});const sm=pc.querySelector('#pSmart');if(sm){sm.checked=UI.smart!==0;sm.onchange=()=>{UI.smart=sm.checked?1:0;saveUI();if(!sm.checked)$$('.stale').forEach(x=>x.classList.remove('stale'))}}}});
document.addEventListener('click',e=>{const b=e.target.closest('nav button[data-t]');if(!b)return;const t=b.dataset.t;setTimeout(()=>{try{if(t==='vic')encCard();if(t==='pokrok')calCard()}catch(_){}},120)});
function boot(){shortcut();if(UI.tour||navigator.webdriver)return;let n=0;const t=setInterval(()=>{if(++n>120){clearInterval(t);return}if(!S.onb||document.getElementById('hero')||document.querySelector('.pmodal,#onb:not([hidden])'))return;clearInterval(t);goTab('dnes');setTimeout(()=>tour(0),500)},1000)}
document.readyState==='loading'?addEventListener('DOMContentLoaded',boot):boot();
})();
