/* Lehčí na kole – týdenní plán do detailu (cviky, série, opakování, pauzy, zátěž) a tisk jídelníčku i tréninku. */
(()=>{'use strict';
const {$$,el,card}=window.PX;
/* ---------- tisk ---------- */
const PCSS=`@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:10pt/1.4 Inter,system-ui,Arial,sans-serif;color:#111;margin:0}
h1{font-size:19pt;margin:0 0 1mm}h2{font-size:13pt;margin:0 0 2mm}h3{font-size:11pt;margin:3mm 0 1mm}.m{color:#666}.s{font-size:8.5pt}
table{width:100%;border-collapse:collapse;margin:1mm 0 3mm}td,th{text-align:left;vertical-align:top;padding:1.3mm 1.6mm;border-bottom:.3mm solid #e3e3e3}th{font-size:8.5pt;color:#555;font-weight:600;background:#f6f6f6}
.day{break-inside:avoid;page-break-inside:avoid;border:.3mm solid #ddd;border-radius:3mm;padding:3mm 4mm;margin:0 0 4mm}.day h2{display:flex;justify-content:space-between}.day h2 span{font-size:9.5pt;color:#666;font-weight:500}
.pb{page-break-before:always;break-before:page}.tag{display:inline-block;border:.3mm solid #bbb;border-radius:2mm;padding:0 1.6mm;font-size:8pt;color:#444}
.box{display:inline-block;width:11mm;height:6mm;border:.3mm solid #999;border-radius:1mm;margin-right:1mm}.grid td{font-size:8.5pt}.r{text-align:right}.tot td{font-weight:700;border-top:.5mm solid #999}
ul{margin:1mm 0 2mm;padding-left:5mm}.cols{columns:2;column-gap:8mm}.cols div{break-inside:avoid}footer{color:#999;font-size:8pt;margin-top:4mm}`;
function printDoc(title,body){const h=`<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><title>${title}</title><style>${PCSS}</style></head><body>${body}<footer>Lehčí na kole · vytištěno ${DNAME(TODAY)}</footer></body></html>`;
  window.__lastPrint=h;const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  f.onload=()=>{try{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),5000)}catch(e){f.remove();dl(window.PX.slug(title)+'.html',h);notify('Tisk tu není dostupný – stáhl jsem stránku, otevři ji a vytiskni.','info')}};f.srcdoc=h}
window.printDoc=printDoc;
const weekDays=off=>{const m=addDays(7*off,monday(TODAY));return Array.from({length:7},(_,i)=>addDays(i,m))};

/* ---------- výpočet zátěže ---------- */
// startovní odhad (podíl tělesné váhy pro 1 opakovací maximum začátečníka); u jednoruček na jednu ruku
const EST={'Dřep s osou':[.6],'Bench press':[.5],'Přítahy v předklonu':[.45],'Rumunský mrtvý tah':[.6],'Leg press':[1.2],'Tlaky s jednoručkami nad hlavu':[.13,1],'Stahování kladky':[.5],'Výpady s jednoručkami':[.11,1],'Zakopávání na stroji':[.25],'Biceps + triceps na kladce':[.15]};
const COMP=['Dřep s osou','Bench press','Přítahy v předklonu','Rumunský mrtvý tah','Leg press'];
function kgFor(n,lo,hi,deload){const pw=(S.pw||{})[n];if(pw!=null&&pw!=='')return{kg:+pw,src:'tvoje'};
  const s=sugKg(n,lo,hi,deload);if(s)return{kg:s,src:'z historie'};const e=EST[n];if(!e)return null;
  const rm=e[0]*trendW(),mid=(lo+hi)/2;let kg=rm/(1+mid/30)*.9;if(deload)kg*=.8;const st=e[1]?1:2.5;return{kg:Math.max(st,Math.round(kg/st)*st),src:'odhad',db:!!e[1]}}
function gymDay(p,d){const type=wkOf(p),b=gymBlock(),B=BLK[b],dl=isDeload(),G=GYM[type];
  const items=G.map((e,i)=>{const m=e[1].match(/(\d+)×(\d+)(?:–(\d+))?\s*(s)?/);const timed=!!m[4];let sets=+m[1],lo=+m[2],hi=+(m[3]||m[2]);
    if(!timed){sets=Math.max(2,B.s-(i>=3?1:0));lo=B.r[0];hi=B.r[1]}if(dl&&b!==4)sets=Math.max(2,sets-1);
    const comp=COMP.includes(e[0]),rest=timed?60:comp?(b===3?150:120):75;const w=timed?null:kgFor(e[0],lo,hi,dl||b===4);
    return{n:e[0],key:GKEY[e[0]],sets,reps:timed?`${lo} s`:`${lo}${hi!==lo?'–'+hi:''}`,rest,kg:w,tip:e[2],prog:timed?'Přidej 15 s, až to půjde snadno':`Když ve všech sériích zvládneš ${hi} opakování, příště +${w&&w.db?'1 kg na ruku':'2,5 kg'}`}});
  return{kind:'gym',title:`Síla ${'AB'[type]} – posilovna`,sub:`Blok ${b}/4: ${B.n}${dl?' · odlehčovací týden':''}`,items,mins:mins(p)}}
const LVKG=[null,null,'batoh 5–10 kg',null];
function homeDay(p,d){const ph=phase(),rounds=ph===1?3:4,work=ph===3?45:40,rest=ph===3?15:20,dl=isDeload();
  return{kind:'home',title:'Síla doma – kruhový trénink',sub:`${dl?rounds-1:rounds} kola · ${work} s cvik / ${rest} s pauza · 90 s mezi koly${dl?' · odlehčovací týden':''}`,rounds:dl?rounds-1:rounds,work,rest,
    items:CIRC.map((c,i)=>{const l=S.lvl[i]??1,nm=c.lv[l];return{n:nm,base:c.n,key:GKEY[c.n],sets:dl?rounds-1:rounds,reps:`${work} s (cíl ${c.r})`,rest,kg:/batoh/i.test(nm)?{txt:'batoh 5–10 kg'}:/lahv/i.test(nm)?{txt:'2× 2 l lahev'}:null,tip:c.how,prog:l<3?`Až to bude lehké, přejdi na: ${c.lv[l+1]}`:'Nejtěžší úroveň – přidej opakování'}})}}
function hrZ(a,b){const mx=Math.round(208-.7*S.age);return`${Math.round(mx*a/100)}–${Math.round(mx*b/100)} tepů/min`}
function cardioDay(p,d){const m=mins(p),ind=indoor(d),ph=phase(),A={kolo:'Kolo',brusle:'In-line brusle',chuze:'Chůze'};const t=sesTitle(p,d);
  if(p.id==='rest')return{kind:'rest',title:'Aktivní odpočinek',sub:`${m} min`,blocks:[['Procházka',`${m} min svižnou chůzí, klidně rozdělit na 2×`,hrZ(50,60)],['Protažení','10 min – viz seznam protažení','']],note:'Kroky se počítají: cíl 8 000+.'};
  if(p.id==='kolo'&&ph===3)return{kind:'cardio',title:t,sub:`${m} min · intervaly`,blocks:[['Rozjetí','10 min lehce, zóna 2',hrZ(60,70)],['Intervaly','6× 2 min ostře (zóna 4) / 2 min volně',hrZ(80,90)],['Vyjetí','5 min lehce',hrZ(50,60)],['Zbytek času',`${Math.max(0,m-39)} min klidně, zóna 2`,hrZ(60,70)]],note:p.n||''};
  const main=Math.max(10,m-15);return{kind:'cardio',title:ind&&p.z?p.z:t,sub:`${m} min${ind?' · uvnitř':''}`,blocks:[['Rozjetí','10 min lehce, postupně zrychluj',hrZ(55,65)],[A[p.a]||'Hlavní část',`${main} min plynule, zóna 2 – zvládneš mluvit v celých větách`,hrZ(60,70)],['Vyjetí + protažení','5 min lehce, pak 5 min protažení',hrZ(50,60)]],note:p.id==='long'?'Vezmi 0,75 l pití a banán nebo tyčinku na každou hodinu.':p.n||''}}
function dayPlan(d){const p=planFor(d);if(p.a==='sila')return S.gym?gymDay(p,d):homeDay(p,d);return cardioDay(p,d)}
window.dayTrainPlan=dayPlan;

/* ---------- karta v Tréninku ---------- */
let selD=null;
function wpCard(){const c=card('trenink','wpCard',`<div class="cardh"><h2>Plán tréninku do detailu</h2><div class="row"><div class="seg seg-sm" id="wpWk"><button data-o="0">Tento týden</button><button data-o="1">Příští</button></div><button class="btn sm" id="wpPrint">🖨 Vytisknout týden</button></div></div>
  <div class="wp-days" id="wpDays"></div><div id="wpBody"></div>`,'#week');if(!c)return;const off=+UI.wpo||0,days=weekDays(off);if(!selD||!days.includes(selD))selD=days.includes(TODAY)?TODAY:days[0];
  $$('#wpWk button',c).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.o===off)));
  c.querySelector('#wpDays').innerHTML=days.map((d,i)=>{const p=planFor(d);return`<button data-d="${d}" aria-pressed="${d===selD}" class="${d===TODAY?'t':''} a-${p.a}"><b>${DAYS[i]}</b><small>${p.id==='rest'?'volno':p.a==='sila'?'síla':ANAME[p.a]||p.a}</small></button>`}).join('');
  const P=dayPlan(selD);c.querySelector('#wpBody').innerHTML=`<div class="wp-h"><div><b>${P.title}</b><small class="mut">${DNAME(selD)} · ${P.sub}</small></div>${P.kind==='gym'||P.kind==='home'?`<button class="btn ghost sm" data-wpgo="${P.kind}">Spustit trénink</button>`:''}</div>`+
   (P.items?`<div class="wp-t"><div class="wp-r wp-hd"><span>Cvik</span><span>Série × opak.</span><span>Zátěž</span><span>Pauza</span></div>${P.items.map(it=>`<div class="wp-r"><span><b>${esc(it.n)}</b><small class="mut">${esc(it.prog)}</small></span><span class="wpn">${it.sets} × ${it.reps}</span>
     <span>${it.kg&&it.kg.kg!=null?`<label class="wp-kg"><input type="number" step="${it.kg.db?1:2.5}" min="0" inputmode="decimal" value="${it.kg.kg}" data-pw="${esc(it.n)}" aria-label="Zátěž ${esc(it.n)} v kg"><i>kg${it.kg.db?' / ruka':''}</i></label><small class="mut">${it.kg.src}</small>`:it.kg&&it.kg.txt?esc(it.kg.txt):'vlastní váha'}</span>
     <span class="wpn">${it.rest} s</span></div>`).join('')}</div>${P.kind==='home'?`<p class="mut small">${P.rounds} kola za sebou: cvik ${P.work} s, pauza ${P.rest} s, mezi koly 90 s. Na začátku 5 min rozcvičky, na konci protažení.</p>`:`<p class="mut small">Před prvním cvikem 5–8 min rozcvičky a 1–2 lehké zahřívací série. Zátěž „odhad“ je start podle tvé váhy – první trénink si ji ověř a uprav; změnu si aplikace zapamatuje.</p>`}`
   :`<div class="wp-t">${P.blocks.map(b=>`<div class="wp-r c3"><span><b>${b[0]}</b></span><span>${b[1]}</span><span class="wpn mut">${b[2]}</span></div>`).join('')}</div>${P.note?`<p class="mut small">${P.note}</p>`:''}`);
  if(c.__b)return;c.__b=1;
  c.addEventListener('click',e=>{const w=e.target.closest('#wpWk button');if(w){UI.wpo=+w.dataset.o;saveUI();selD=null;wpCard()}const d=e.target.closest('[data-d]');if(d){selD=d.dataset.d;wpCard()}
    if(e.target.closest('#wpPrint'))printTrain(+UI.wpo||0);const g=e.target.closest('[data-wpgo]');if(g)startWk(g.dataset.wpgo==='home'?'home':'AB'[wkOf(planFor(selD))])});
  c.addEventListener('change',e=>{const t=e.target;if(t.dataset.pw==null)return;const v=parseFloat(t.value);act(`Zátěž: ${t.dataset.pw} ${isFinite(v)?f1(v)+' kg':'automaticky'}`,()=>{S.pw=S.pw||{};if(isFinite(v)&&v>=0)S.pw[t.dataset.pw]=v;else delete S.pw[t.dataset.pw]})})}
// zapsaná série přepíše ručně nastavenou zátěž – plán pak jede podle historie
try{const o=wkFinish;wkFinish=function(){try{if(WK&&WK.log)Object.keys(WK.log).forEach(n=>{if(S.pw)delete S.pw[n]})}catch(e){}return o.apply(this,arguments)}}catch(e){}

/* ---------- tisk tréninku ---------- */
function printTrain(off){const days=weekDays(off);const P=days.map(dayPlan);
  const ov=`<table><tr><th>Den</th><th>Trénink</th><th>Délka</th><th>Hotovo</th></tr>${days.map((d,i)=>`<tr><td><b>${DAYS[i]}</b> ${+d.slice(8)}. ${+d.slice(5,7)}.</td><td>${P[i].title}<div class="m s">${P[i].sub}</div></td><td>${P[i].mins||mins(planFor(d))} min</td><td><span class="box"></span></td></tr>`).join('')}</table>`;
  const det=days.map((d,i)=>{const x=P[i];if(x.kind==='rest'&&!x.blocks)return'';
    if(x.items)return`<div class="day"><h2>${DNAME(d)} – ${x.title}<span>${x.sub}</span></h2><table><tr><th>Cvik</th><th>Série × opak.</th><th>Zátěž</th><th>Pauza</th><th>Zapiš (kg × opak.)</th></tr>${x.items.map(it=>`<tr><td><b>${esc(it.n)}</b><div class="m s">${esc(it.tip||'')}</div></td><td>${it.sets} × ${it.reps}</td><td>${it.kg&&it.kg.kg!=null?f1(it.kg.kg)+' kg'+(it.kg.db?' / ruka':''):it.kg&&it.kg.txt?esc(it.kg.txt):'vlastní váha'}</td><td>${it.rest} s</td><td>${Array.from({length:it.sets},()=>'<span class="box"></span>').join('')}</td></tr>`).join('')}</table>
      <div class="s m">${x.kind==='home'?`${x.rounds} kola: cvik ${x.work} s, pauza ${x.rest} s, mezi koly 90 s.`:'Rozcvička 5–8 min + 1–2 lehké zahřívací série. '+esc(x.items[0].prog)}</div></div>`;
    return`<div class="day"><h2>${DNAME(d)} – ${x.title}<span>${x.sub}</span></h2><table><tr><th>Část</th><th>Co dělat</th><th>Tep</th></tr>${x.blocks.map(b=>`<tr><td><b>${b[0]}</b></td><td>${b[1]}</td><td>${b[2]}</td></tr>`).join('')}</table>${x.note?`<div class="s m">${x.note}</div>`:''}</div>`}).join('');
  const ex=`<div class="cols"><div><h3>Rozcvička</h3><ul>${WARM.map(t=>`<li>${t}</li>`).join('')}</ul></div><div><h3>Protažení</h3><ul>${STRETCH.map(t=>`<li>${t}</li>`).join('')}</ul></div></div>`;
  printDoc(`Tréninkový plán ${DNAME(days[0])}`,`<h1>Tréninkový plán</h1><p class="m">${DNAME(days[0])} – ${DNAME(days[6])} · ${week()+off}. týden · ${S.gym?'posilovna':'doma'} · max. tep asi ${Math.round(208-.7*S.age)}</p>${ov}${ex}<div class="pb"></div>${det}`)}

/* ---------- tisk jídelníčku ---------- */
function printMenu(off){const days=weekDays(off),M=days.map(d=>{try{return dayMenu(d)}catch(e){return{meals:[]}}}),sl=activeSlots();
  const grid=`<table class="grid"><tr><th>Den</th>${sl.map(si=>`<th>${SLOTS[si]}</th>`).join('')}<th class="r">kcal</th></tr>${days.map((d,i)=>`<tr><td><b>${DAYS[i]}</b> ${+d.slice(8)}.${+d.slice(5,7)}.</td>${sl.map(si=>{const m=M[i].meals.find(x=>x.si===si);return`<td>${m?esc(m.n):''}</td>`}).join('')}<td class="r">${kc(M[i].meals.reduce((a,m)=>a+m.kc,0))}</td></tr>`).join('')}</table>`;
  const det=days.map((d,i)=>{const ms=M[i].meals,t=k=>ms.reduce((a,m)=>a+m[k],0);
    return`<div class="day"><h2>${DNAME(d)}<span>${kc(t('kc'))} kcal · ${Math.round(t('p'))} g bílkovin · ${czk(t('c'))}</span></h2><table><tr><th style="width:18%">Chod</th><th>Jídlo a suroviny</th><th class="r">kcal</th><th class="r">B</th><th class="r">Kč</th></tr>
     ${ms.map(m=>`<tr><td>${SLOTS[m.si]||'Doplněk'}${m.prep?'<div class="tag">z krabičky</div>':''}</td><td><b>${esc(m.n)}</b><div class="s">${m.L.map(l=>`${I[l.k][0]} ${qty(l)}`).join(' · ')}</div>${m.m[4]?`<div class="s m">${esc(m.m[4])}</div>`:''}</td><td class="r">${kc(m.kc)}</td><td class="r">${Math.round(m.p)}</td><td class="r">${Math.round(m.c)}</td></tr>`).join('')}
     <tr class="tot"><td colspan="2">Celkem (cíl ${kc(target(d))} kcal)</td><td class="r">${kc(t('kc'))}</td><td class="r">${Math.round(t('p'))}</td><td class="r">${Math.round(t('c'))}</td></tr></table></div>`}).join('');
  const agg={};days.forEach((d,i)=>{const f=twoF(d);M[i].meals.forEach(m=>m.L.forEach(l=>{const a=agg[l.k]||(agg[l.k]={k:l.k,q:0,g:0});a.q+=l.q*f;a.g+=l.g*f}))});
  const al=window.PX.aisleOf||(()=>'Nákup'),G={};let tot=0;Object.values(agg).forEach(a=>{if(S.pantry[a.k])return;const x=I[a.k];const txt=x[5]?Math.ceil(a.q)+' ks':a.g>=1000?f1(a.g/1000)+' kg':Math.ceil(a.g/10)*10+' g';const c=x[5]?Math.ceil(a.q)*price(a.k):a.g/1000*price(a.k);tot+=c;(G[al(a.k)]=G[al(a.k)]||[]).push(`<li><span class="box" style="width:4mm;height:4mm"></span> ${x[0]} – ${txt}</li>`)});
  const shopH=`<h2>Nákupní seznam na týden</h2><p class="m s">Bez surovin, které máš doma. Odhad ceny ${czk(tot)}${S.two?' (vaříš pro dva)':''}.</p><div class="cols">${Object.entries(G).map(([k,v])=>`<div><h3>${k}</h3><ul style="list-style:none;padding:0">${v.join('')}</ul></div>`).join('')}</div>`;
  printDoc(`Jídelníček ${DNAME(days[0])}`,`<h1>Jídelníček na týden</h1><p class="m">${DNAME(days[0])} – ${DNAME(days[6])} · cíl ${kc(target(days[0]))} kcal a ${prot()} g bílkovin denně</p>${grid}<div class="pb"></div>${det}<div class="pb"></div>${shopH}`)}
window.printMenu=printMenu;window.printTrain=printTrain;
function menuPrintBtn(){const c=document.getElementById('wkMeal');if(!c||c.querySelector('#mpPrint'))return;const r=c.querySelector('.row');if(!r)return;
  r.insertAdjacentHTML('beforeend','<button class="btn sm" id="mpPrint">🖨 Vytisknout jídelníček</button><button class="btn ghost sm" id="mpPrint2">Příští týden</button>');
  c.querySelector('#mpPrint').onclick=()=>printMenu(0);c.querySelector('#mpPrint2').onclick=()=>printMenu(1)}

function printBar(sec,kind){const id='pb-'+sec;if(document.getElementById(id))return;const s=document.getElementById(sec);if(!s)return;
  const c=el(`<div class="card printbar" id="${id}"><span class="pb-i" aria-hidden="true">🖨</span><div><b>${kind==='m'?'Vytisknout jídelníček':'Vytisknout tréninkový plán'}</b><small class="mut">${kind==='m'?'7 dní s gramážemi, postupy a nákupním seznamem':'cviky, série, opakování, zátěž a pauzy na každý den'}</small></div><div class="row"><button class="btn sm" data-pb="0">Tento týden</button><button class="btn ghost sm" data-pb="1">Příští</button></div></div>`);
  c.onclick=e=>{const b=e.target.closest('[data-pb]');if(b)(kind==='m'?printMenu:printTrain)(+b.dataset.pb)};s.prepend(c)}
window.EXTRA_CMDS=[{t:'Vytisknout jídelníček na týden',k:'P',fn:()=>printMenu(0)},{t:'Vytisknout jídelníček na příští týden',fn:()=>printMenu(1)},{t:'Vytisknout tréninkový plán na týden',k:'P',fn:()=>printTrain(0)},{t:'Vytisknout tréninkový plán na příští týden',fn:()=>printTrain(1)}];
try{const o=plan;plan=function(){const r=o.apply(this,arguments);try{printBar('trenink','t');wpCard()}catch(e){console.warn(e)}return r}}catch(e){}
try{const o=menu;menu=function(){const r=o.apply(this,arguments);try{printBar('jidlo','m');menuPrintBtn()}catch(e){console.warn(e)}return r}}catch(e){}
document.addEventListener('keydown',e=>{if(e.key==='p'&&!(e.metaKey||e.ctrlKey||e.altKey)&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!document.querySelector('.pmodal,.cmdk')){const t=(document.querySelector('nav button[aria-selected=true]')||{}).dataset;if(t&&t.t==='jidlo'){e.preventDefault();printMenu(0)}else if(t&&t.t==='trenink'){e.preventDefault();printTrain(0)}}});
})();
