/* Lehčí na kole – jídlo plus: odhad talíře z fotky, nákup po odděleních, vlastní recepty v jídelníčku,
   vaření dopředu a plán týdne, akce z letáků. */
(()=>{'use strict';
const {$$,el,card,empty}=window.PX;

/* ===== 16: nákupní seznam po odděleních ===== */
const AISLE=[['Ovoce a zelenina',['brambory','batat','banan','jablko','zel','mrkev','brokolice']],['Pečivo',['chleb','pecivo','tortilla','knacke']],
  ['Maso a ryby',['kure','kruti','stehna','hovezi','mlete','panenka','losos','sunka']],['Mléčné a chlazené',['tvaroh','skyr','recky','jogurt','cottage','kefir','mleko','eidam','mozz','hummus','tofu','vejce','zeli']],
  ['Mražené',['treska','boruvky','zelmr']],['Trvanlivé',['vlocky','musli','ryze','testoviny','bulgur','nudle','kuskus','cocka','fazole','cizrna','passata','tunak','olej','med','kakao','orechy','arasid']],['Doplňky',['protein']]];
const aisleOf=k=>{const a=AISLE.find(x=>x[1].includes(k));return a?a[0]:'Ostatní'};window.PX.aisleOf=aisleOf;
let lastShop='';
try{shop=function(W){const agg={};W.forEach(x=>{const f=twoF(x.d);x.meals.forEach(m=>m.L.forEach(l=>{const a=agg[l.k]||(agg[l.k]={k:l.k,q:0,g:0});a.q+=l.q*f;a.g+=l.g*f}))});
  let tot=0,save0=0;const rows=Object.values(agg).map(a=>{const x=I[a.k],pr=price(a.k);let txt,c;
    if(x[5]){const n=Math.ceil(a.q),pk=Math.ceil(n/x[6]);txt=`${n} ks → ${pk}× balení po ${x[6]} ks`;c=pk*x[6]*pr}
    else if(x[6]){const pk=Math.ceil(a.g/x[6]);txt=`${Math.round(a.g)} g → ${pk}× ${x[6]>=1000?f1(x[6]/1000)+' kg':x[6]+' g'}`;c=pk*x[6]/1000*pr}
    else{const g=Math.ceil(a.g/50)*50;txt=`${g>=1000?f1(g/1000)+' kg':g+' g'} (na váhu)`;c=g/1000*pr}
    const home=!!S.pantry[a.k],sale=saleOf(a.k);if(!home){tot+=c;if(sale){const n0=(S.prices&&S.prices[a.k]!=null)?S.prices[a.k]:I[a.k][4];save0+=c*(n0/sale.p-1)}}return{k:a.k,txt,c,home,sale,al:aisleOf(a.k)}});
  const G={};rows.forEach(r=>(G[r.al]=G[r.al]||[]).push(r));const order=[...AISLE.map(a=>a[0]),'Ostatní'];
  const left=rows.filter(r=>!r.home&&!S.got[r.k]).length,all=rows.filter(r=>!r.home).length;
  $('shop').innerHTML=`<div class="shop-top"><div class="shop-pr"><i style="width:${all?Math.round((all-left)/all*100):0}%"></i></div><span class="mut small">${all-left}/${all} v košíku</span><button class="btn ghost sm" id="shShare">Sdílet seznam</button><button class="btn ghost sm" id="shClr">Odškrtnout vše zpět</button></div>`+
   order.filter(o=>G[o]).map(o=>{const L=G[o].sort((a,b)=>(a.home-b.home)||(!!S.got[a.k]-!!S.got[b.k])||(b.c-a.c));const dn=L.filter(r=>r.home||S.got[r.k]).length;
    return`<div class="aisle ${dn===L.length?'done':''}"><h4>${o}<span>${dn}/${L.length}</span></h4>${L.map(r=>`<div class="ex" style="${r.home?'opacity:.5':''}"><label class="cl" style="${S.got[r.k]?'text-decoration:line-through;opacity:.55':''}"><input type="checkbox" class="ck" data-got="${r.k}" ${S.got[r.k]?'checked':''} ${r.home?'disabled':''}><span>${I[r.k][0]}${r.sale?' <span class="tag sale">akce</span>':''}<br><span class="mut small">${r.txt}</span></span></label>
    <span class="row" style="flex-wrap:nowrap"><b class="num">${r.home?'doma':czk(r.c)}</b><button class="btn ghost sm" data-home="${r.k}">${r.home?'Koupit':'Doma'}</button></span></div>`).join('')}</div>`}).join('');
  $('shopTot').innerHTML=`<span>U pokladny${save0>1?` <small class="mut">(ušetříš ${czk(save0)} na akcích)</small>`:''}</span><span>${czk(tot)}</span>`;
  lastShop=order.filter(o=>G[o]).map(o=>o.toUpperCase()+'\n'+G[o].filter(r=>!r.home).map(r=>`${S.got[r.k]?'✓':'☐'} ${I[r.k][0]} – ${r.txt.replace(/ \(na váhu\)/,'')}`).join('\n')).filter(s=>s.includes('\n')).join('\n\n')}}catch(e){}
document.addEventListener('click',async e=>{if(e.target.id==='shShare'){const t='Nákup – Lehčí na kole\n\n'+lastShop;try{if(navigator.share){await navigator.share({title:'Nákupní seznam',text:t});return}}catch(_){return}
    try{await navigator.clipboard.writeText(t);notify('Seznam zkopírován – vlož ho do zpráv')}catch(_){dl('nakup.txt',t)}}
  if(e.target.id==='shClr')act('Košík vyprázdněn',()=>{S.got={}})});

/* ===== 19: akce z letáků ===== */
function saleCard(){const c=card('jidlo','saleCard',`<div class="cardh"><h2>Akce z letáků</h2><span class="mut small" id="saleN"></span></div><p class="mut small">Zadej akční cenu suroviny. Nákup ji započítá a jídelníček bude častěji vybírat jídla, kde se použije.</p>
  <form class="sale-f" id="saleF"><select id="saleK" aria-label="Surovina">${Object.keys(I).sort((a,b)=>I[a][0].localeCompare(I[b][0],'cs')).map(k=>`<option value="${k}">${I[k][0]}</option>`).join('')}</select><label class="sinput sm"><input id="saleP" type="number" step="0.1" min="0" inputmode="decimal" placeholder="cena" required><span id="saleU" class="mut small">Kč/kg</span></label><input id="saleD" type="date" aria-label="Platí do"><button class="btn sm">Přidat</button></form><div id="saleL"></div>`,'#shop');if(!c)return;
  const L=Object.entries(S.sale||{}).filter(([k,s])=>s.u>=TODAY&&I[k]);c.querySelector('#saleN').textContent=L.length?L.length+' aktivní':'';
  c.querySelector('#saleL').innerHTML=L.length?L.map(([k,s])=>{const n0=(S.prices&&S.prices[k]!=null)?S.prices[k]:I[k][4],pct=Math.round((1-s.p/n0)*100);return`<div class="ex swp"><span><b>${I[k][0]}</b> <span class="mut small">${f1(s.p)} Kč/${I[k][5]?'ks':'kg'} místo ${f1(n0)} · do ${DNAME(s.u)}</span></span><span class="row" style="flex-wrap:nowrap">${pct>0?`<span class="tag sale">−${pct} %</span>`:''}<button class="x" data-sdel="${k}" aria-label="Smazat akci">×</button></span></div>`}).join(''):'';
  if(c.__b)return;c.__b=1;const k=c.querySelector('#saleK'),u=c.querySelector('#saleU'),d=c.querySelector('#saleD');d.value=addDays(6);const up=()=>{u.textContent=I[k.value][5]?'Kč/ks':'Kč/kg';c.querySelector('#saleP').placeholder=f1(price(k.value))};k.onchange=up;up();
  c.querySelector('#saleF').onsubmit=e=>{e.preventDefault();const p=parseFloat(c.querySelector('#saleP').value);if(!(p>0))return;const kk=k.value;act(`Akce: ${I[kk][0]} za ${f1(p)} Kč`,()=>{S.sale=S.sale||{};S.sale[kk]={p,u:d.value||addDays(6)};Object.keys(S.sale).forEach(x=>{if(S.sale[x].u<TODAY)delete S.sale[x]})});c.querySelector('#saleP').value=''};
  c.addEventListener('click',e=>{const b=e.target.closest('[data-sdel]');if(b)act('Akce odebrána',()=>{delete S.sale[b.dataset.sdel]})})}

/* ===== 17: vlastní recepty v jídelníčku ===== */
const MEAT=['kure','kruti','stehna','hovezi','mlete','panenka','losos','treska','tunak','sunka'];
function syncMy(){if(typeof POOL==='undefined')return;POOL.forEach(P=>{for(let i=P.length-1;i>=0;i--)if(P[i].my)P.splice(i,1)});
  (S.recipes||[]).forEach(r=>{if(r.slot==null||!r.items||!r.items.every(it=>it[0].startsWith('i:')&&I[it[0].slice(2)]))return;const n=Math.max(1,r.por||1),ing={};
    r.items.forEach(([id,g])=>{const k=id.slice(2);ing[k]=(ing[k]||0)+(I[k][5]?Math.max(1,Math.round(g/n)):Math.round(g/n))});
    let p=0,c=0;Object.entries(ing).forEach(([k,q])=>{const l=line(k,q);p+=l.p;c+=l.c});const tg=(p>=30?'b':'')+(Object.keys(ing).some(k=>MEAT.includes(k))?'':'v')+(c<40?'l':'')+((r.t||30)<=15?'q':'')+(r.box?'k':'');
    const m=[r.n,ing,tg,r.t||30,r.how||'Vlastní recept.'];m.my=1;const si=+r.slot;(POOL[si]||POOL[2]).push(m);if(si===1&&POOL[3])POOL[3].push(Object.assign([...m],{my:1}))});try{memoReset()}catch(e){}}
function recDecor(){const box=document.getElementById('rcList');if(!box)return;$$('.ex.swp',box).forEach(row=>{if(row.querySelector('[data-rmenu]'))return;const x=row.querySelector('[data-rdel2]');if(!x)return;const r=S.recipes.find(q=>q.id===x.dataset.rdel2);if(!r)return;
  const ok=r.items.every(it=>it[0].startsWith('i:'));const b=el(`<button class="btn ${r.slot!=null?'':'ghost'} sm" data-rmenu="${r.id}" ${ok?'':'disabled title="Recept obsahuje vlastní potravinu – do jídelníčku jdou jen suroviny ze seznamu"'}>${r.slot!=null?'✓ V jídelníčku':'Do jídelníčku'}</button>`);x.before(b)})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rmenu]');if(!b)return;const r=S.recipes.find(q=>q.id===b.dataset.rmenu);if(!r)return;
  const body=el(`<div class="form"><label>Chod<select id="rmS">${[0,1,2,4].map(i=>`<option value="${i}" ${+r.slot===i?'selected':''}>${SLOTS[i]}</option>`).join('')}</select></label><label>Příprava (minut)<input id="rmT" type="number" min="1" max="240" value="${r.t||30}"></label><label class="cl"><input type="checkbox" id="rmB" ${r.box?'checked':''}> Hodí se do krabičky</label><label>Postup<textarea id="rmH" rows="4" maxlength="800" placeholder="Jak recept připravit">${esc(r.how||'')}</textarea></label></div>`);
  modal({title:'Recept v jídelníčku: '+r.n,body,actions:[{label:'Uložit',fn:()=>{act(`${r.n} je v jídelníčku`,()=>{r.slot=+body.querySelector('#rmS').value;r.t=+body.querySelector('#rmT').value||30;r.box=body.querySelector('#rmB').checked;r.how=body.querySelector('#rmH').value.trim()})}},
    ...(r.slot!=null?[{label:'Vyřadit z jídelníčku',ghost:true,fn:()=>act('Recept vyřazen z jídelníčku',()=>{delete r.slot})}]:[]),{label:'Zrušit',ghost:true}]})});

/* ===== 18: plán týdne a vaření dopředu ===== */
function weekCard(){const c=card('jidlo','wkMeal',`<div class="cardh"><h2>Týden dopředu</h2><span class="mut small">ťukni na jídlo</span></div><div class="wmg" id="wmG"></div>
  <div class="row" style="margin-top:10px"><button class="btn ghost sm" id="wmLock">Zamknout celý týden</button><button class="btn ghost sm" id="wmFree">Odemknout týden</button></div><p class="mut small">Zamčená jídla se při střídání nemění. Uvařené porce navíc se automaticky naplánují na další dny jako oběd.</p>`,'#menu');if(!c)return;
  const sl=activeSlots(),days=Array.from({length:7},(_,i)=>addDays(i));const L=S.lock||{};
  c.querySelector('#wmG').innerHTML=`<div class="wmh"></div>${sl.map(si=>`<div class="wmh">${SLOTS[si]}</div>`).join('')}`+days.map(d=>{let M;try{M=dayMenu(d).meals}catch(e){M=[]}
    return`<div class="wmd ${d===TODAY?'t':''}">${DNAME(d).split(' ')[0]}<small>${+d.slice(8)}.${+d.slice(5,7)}.</small></div>`+sl.map(si=>{const m=M.find(x=>x.si===si);return m?`<button class="wmc ${L[d+'|'+si]?'lk':''} ${m.prep?'pr':''}" data-wd="${d}" data-ws="${si}" title="${esc(m.n)}"><span>${esc(m.n)}</span><small>${kc(m.kc)} kcal${L[d+'|'+si]?' · 🔒':''}</small></button>`:'<div></div>'}).join('')}).join('');
  c.querySelector('#wmG').style.gridTemplateColumns=`auto repeat(${sl.length},minmax(110px,1fr))`;
  if(c.__b)return;c.__b=1;
  c.addEventListener('click',e=>{if(e.target.id==='wmLock')act('Týden zamčen',()=>{S.lock=S.lock||{};days7().forEach(d=>dayMenu(d).meals.forEach(m=>{if(m.si<5)S.lock[d+'|'+m.si]=m.n}))});
    if(e.target.id==='wmFree')act('Týden odemčen',()=>{days7().forEach(d=>activeSlots().forEach(si=>{if(S.lock)delete S.lock[d+'|'+si]}))});
    const b=e.target.closest('[data-wd]');if(!b)return;const d=b.dataset.wd,si=+b.dataset.ws,m=dayMenu(d).meals.find(x=>x.si===si);if(!m)return;const lk=(S.lock||{})[d+'|'+si];
    modal({title:m.n,body:`<p class="mut">${SLOTS[si]} · ${DNAME(d)} · ${kc(m.kc)} kcal · ${Math.round(m.p)} g bílkovin · ${czk(m.c)}</p><p>${esc(m.m[4]||'')}</p>
      <div class="plbl">Uvařit víc porcí a jíst je další dny k obědu</div><div class="seg seg-sm" id="mpN">${[1,2,3].map(n=>`<button data-n="${n}">+${n} ${n===1?'den':'dny'}</button>`).join('')}</div>`,
      actions:[{label:lk?'Odemknout':'Zamknout',fn:()=>act(lk?'Odemčeno':'Zamčeno',()=>{S.lock=S.lock||{};if(lk)delete S.lock[d+'|'+si];else S.lock[d+'|'+si]=m.n})},{label:'Recept',ghost:true,fn:()=>{setTimeout(()=>window.catalog&&catalog(),50)}},{label:'Zavřít',ghost:true}],
      onOpen:md=>md.querySelector('#mpN').onclick=ev=>{const x=ev.target.closest('[data-n]');if(!x)return;const n=+x.dataset.n;closeModal();
        act(`${m.n}: uvaříš ${n+1} porce, další ${n===1?'den':n+' dny'} k obědu`,()=>{S.lock=S.lock||{};S.lock[d+'|'+si]=m.n;for(let i=1;i<=n;i++)S.lock[addDays(i,d)+'|2']=m.n})}})})}
const days7=()=>Array.from({length:7},(_,i)=>addDays(i));

/* ===== 15: talíř z fotky ===== */
const PROT={kure:['Kuřecí / krůtí maso',165,31,1.9],vepr:['Vepřové / hovězí',220,26,1.9],ryba:['Ryba',140,22,1.8],vejce:['Vejce',155,13,1.6],tofu:['Tofu',120,13,1.8],lust:['Luštěniny',120,8,1.6],syr:['Sýr / tvaroh',250,22,1.3],nic:['Žádná',0,0,0]};
const SIDE={ryze:['Rýže',130,2.7,1.6],bram:['Brambory',80,2,1.7],test:['Těstoviny',150,5.5,1.4],peci:['Pečivo',250,9,0.6],kusk:['Kuskus / bulgur',112,3.8,1.5],hran:['Hranolky',290,3.4,1.1],nic:['Žádná',0,0,0]};
const VEGT={syr:['Syrová zelenina',25,1.2,.5],dus:['Dušená / pečená',45,2,1],nic:['Žádná',0,0,0]};
const FAT=[['Bez omáčky',0],['Trochu omáčky / oleje',70],['Hodně omáčky / smažené',170]];
const PLATE=[['Dezertní 20 cm',20],['Mělký 26 cm',26],['Velký 28 cm',28],['Miska',18]];
let PL={pl:1,p:'kure',pf:.25,s:'ryze',sf:.25,v:'syr',vf:.5,h:1,f:1,img:null};
function plateCalc(){const D0=PLATE[PL.pl][1]-4,A=Math.PI*(D0/2)**2,hh=[0.7,1,1.4][PL.h];const part=(T,k,fr)=>{const x=T[k];const g=A*fr*x[3]*hh;return{g,kc:g*x[1]/100,p:g*x[2]/100}};
  const a=part(PROT,PL.p,PL.pf),b=part(SIDE,PL.s,PL.sf),c=part(VEGT,PL.v,PL.vf);return{a,b,c,kc:a.kc+b.kc+c.kc+FAT[PL.f][1],p:a.p+b.p+c.p}}
function plateCard(){const c=card('jidlo','plCard',`<div class="cardh"><h2>Talíř z fotky</h2><span class="tag">odhad ±30 %</span></div><p class="mut small">Vyfoť jídlo, které nemáš v jídelníčku (restaurace, návštěva). Podle velikosti talíře a toho, kolik zabírá maso, příloha a zelenina, odhadnu kalorie.</p>
  <div class="row"><label class="btn ghost sm" for="plIn">📷 Vyfotit talíř</label><input id="plIn" type="file" accept="image/*" capture="environment" hidden><button class="btn ghost sm" id="plOpen">Odhadnout bez fotky</button></div>`,'#fsQ');if(!c||c.__b)return;c.__b=1;
  c.querySelector('#plIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const im=await createImageBitmap(f);const big=document.createElement('canvas'),sc=Math.min(1,560/Math.max(im.width,im.height));big.width=im.width*sc;big.height=im.height*sc;big.getContext('2d').drawImage(im,0,0,big.width,big.height);
    const sm=document.createElement('canvas'),s2=56/Math.max(im.width,im.height);sm.width=Math.round(im.width*s2);sm.height=Math.round(im.height*s2);sm.getContext('2d').drawImage(im,0,0,sm.width,sm.height);PL.img=big.toDataURL('image/jpeg',.8);PL.th=sm.toDataURL('image/jpeg',.6)}catch(_){PL.img=null}plateModal()};
  c.querySelector('#plOpen').onclick=()=>{PL.img=null;PL.th=null;plateModal()}}
function plateModal(){const opt=(T,cur,id)=>`<select id="${id}">${Object.entries(T).map(([k,v])=>`<option value="${k}" ${k===cur?'selected':''}>${v[0]}</option>`).join('')}</select>`;
  const fr=(id,v)=>`<div class="seg seg-sm" data-fr="${id}">${[[0,'0'],[.125,'⅛'],[.25,'¼'],[.375,'⅜'],[.5,'½'],[.75,'¾']].map(([x,t])=>`<button data-v="${x}" aria-pressed="${x===v}">${t}</button>`).join('')}</div>`;
  const body=el(`<div class="plate">${PL.img?`<div class="pl-img"><img src="${PL.img}" alt="Fotka talíře"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><path d="M50 4v92M4 50h92" /></svg></div>`:''}
    <div class="form"><label>Talíř<div class="seg seg-sm" id="plP">${PLATE.map((p,i)=>`<button data-v="${i}" aria-pressed="${i===PL.pl}">${p[0]}</button>`).join('')}</div></label>
    <label>Maso / bílkovina ${opt(PROT,PL.p,'plA')}</label>${fr('pf',PL.pf)}<label>Příloha ${opt(SIDE,PL.s,'plB')}</label>${fr('sf',PL.sf)}<label>Zelenina ${opt(VEGT,PL.v,'plC')}</label>${fr('vf',PL.vf)}
    <label>Výška porce<div class="seg seg-sm" id="plH">${['Tenká vrstva','Běžná','Vrchovatá'].map((t,i)=>`<button data-v="${i}" aria-pressed="${i===PL.h}">${t}</button>`).join('')}</div></label>
    <label>Omáčka a tuk<div class="seg seg-sm" id="plF">${FAT.map((t,i)=>`<button data-v="${i}" aria-pressed="${i===PL.f}">${t[0]}</button>`).join('')}</div></label></div>
    <div class="pl-res" id="plR"></div></div>`);
  const upd2=()=>{const r=plateCalc();body.querySelector('#plR').innerHTML=`<div class="pstat"><div><b>${kc(r.kc)}</b><span>kcal (${kc(r.kc*.75)}–${kc(r.kc*1.3)})</span></div><div><b>${Math.round(r.p)} g</b><span>bílkovin</span></div></div><p class="mut small">${PROT[PL.p][0]} ~${Math.round(r.a.g)} g · ${SIDE[PL.s][0]} ~${Math.round(r.b.g)} g · ${VEGT[PL.v][0]} ~${Math.round(r.c.g)} g</p>`};
  body.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;const g=b.parentElement;const v=+b.dataset.v;if(g.id==='plP')PL.pl=v;else if(g.id==='plH')PL.h=v;else if(g.id==='plF')PL.f=v;else if(g.dataset.fr)PL[g.dataset.fr]=v;$$('button',g).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));upd2()});
  body.addEventListener('change',e=>{const t=e.target;if(t.id==='plA')PL.p=t.value;if(t.id==='plB')PL.s=t.value;if(t.id==='plC')PL.v=t.value;upd2()});upd2();
  modal({title:'Odhad talíře',body,wide:true,actions:[{label:'Zapsat do dneška',fn:()=>{const r=plateCalc();const n=[PROT[PL.p][0],SIDE[PL.s][0]].filter(x=>x!=='Žádná').join(' + ')||'Talíř';act(`Zapsáno: ${n} (~${kc(r.kc)} kcal)`,()=>ensureEat(TODAY).x.push({n:n+' (odhad z talíře)',kc:Math.round(r.kc),p:Math.round(r.p),th:PL.th||undefined}))}},{label:'Zrušit',ghost:true}]})}

/* ===== napojení ===== */
try{const o=all;all=function(){syncMy();return o.apply(this,arguments)}}catch(e){}
try{const o=menu;menu=function(){const r=o.apply(this,arguments);try{saleCard();weekCard();plateCard();recDecor()}catch(e){console.warn(e)}return r}}catch(e){}
try{const o=recipes;recipes=function(){const r=o.apply(this,arguments);try{recDecor()}catch(e){}return r}}catch(e){}
syncMy();
})();
