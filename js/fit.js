/* Lehčí na kole – snímače přes Bluetooth (tep, kadence, rychlost), intervaly s hlasem, fotodeník jídla,
   míry s grafem, plán regenerace, sezónní plán a export do Stravy / Garminu (TCX, GPX, ZIP). */
(()=>{'use strict';
const {$$,el,card,vib,empty}=window.PX;const H=document.documentElement;
const say=t=>{try{if(UI.ivVoice===0||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='cs-CZ';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}};
const bp=f=>{try{beep(f||880)}catch(e){}};
const fmt=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const maxHR=()=>Math.round(208-.7*(S.age||31));
const ZN=[[0,.6,'Z1 regenerace'],[.6,.7,'Z2 vytrvalost'],[.7,.8,'Z3 tempo'],[.8,.9,'Z4 práh'],[.9,1.1,'Z5 maximum']];
const zoneOf=h=>{const r=h/maxHR();return ZN.findIndex(z=>r>=z[0]&&r<z[1])};
const zRange=z=>`${Math.round(maxHR()*ZN[z][0])}–${Math.round(maxHR()*Math.min(1,ZN[z][1]))}`;

/* ===== 5: snímače přes Bluetooth ===== */
const BT={hr:null,cad:null,spd:null,dist:0,names:{},rec:null,last:{}};window.BT=BT;
const btOK=()=>!!(navigator.bluetooth&&navigator.bluetooth.requestDevice);
function btUI(){$$('[data-bt]').forEach(x=>{const k=x.dataset.bt;const v=BT[k];x.textContent=v==null?'–':Math.round(v)});
  $$('[data-btz]').forEach(x=>{const z=BT.hr?zoneOf(BT.hr):-1;x.textContent=z>=0?ZN[z][2]:'';x.dataset.z=z});
  $$('.bt-btn').forEach(b=>{const k=b.dataset.btc;b.classList.toggle('on',!!BT.names[k]);b.querySelector('span').textContent=BT.names[k]?BT.names[k]:(k==='hr'?'Hrudní pás':'Kadence / rychlost')})}
function parseHR(v){const f=v.getUint8(0);return f&1?v.getUint16(1,true):v.getUint8(1)}
function parseCSC(v){const f=v.getUint8(0);let o=1;const now={};if(f&1){now.w=v.getUint32(o,true);now.wt=v.getUint16(o+4,true);o+=6}if(f&2){now.c=v.getUint16(o,true);now.ct=v.getUint16(o+2,true)}
  const L=BT.last;if(now.c!=null&&L.c!=null){const dr=(now.c-L.c+65536)%65536,dt=((now.ct-L.ct+65536)%65536)/1024;if(dt>0)BT.cad=Math.min(200,dr/dt*60);else if(Date.now()-(L.cts||0)>3000)BT.cad=0}
  if(now.w!=null&&L.w!=null){const dw=now.w-L.w,dt=((now.wt-L.wt+65536)%65536)/1024;const circ=(UI.wheel||2105)/1000;if(dt>0&&dw>=0&&dw<200){BT.spd=dw*circ/dt*3.6;BT.dist+=dw*circ/1000}}
  Object.assign(BT.last,now);if(now.c!=null)BT.last.cts=Date.now()}
async function btConnect(kind){if(!btOK()){notify('Tento prohlížeč neumí Bluetooth. Použij Chrome na Androidu nebo na počítači.','err');return}
  const svc=kind==='hr'?'heart_rate':'cycling_speed_and_cadence',chr=kind==='hr'?'heart_rate_measurement':'csc_measurement';
  try{const dev=await navigator.bluetooth.requestDevice({filters:[{services:[svc]}]});const g=await dev.gatt.connect();const s=await g.getPrimaryService(svc);const c=await s.getCharacteristic(chr);await c.startNotifications();
    c.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value;if(kind==='hr'){BT.hr=parseHR(v);if(BT.rec)BT.rec.push(BT.hr)}else parseCSC(v);btUI()});
    BT.names[kind]=dev.name||(kind==='hr'?'Pás':'Snímač');dev.addEventListener('gattserverdisconnected',()=>{delete BT.names[kind];if(kind==='hr')BT.hr=null;else{BT.cad=null;BT.spd=null}btUI();notify(`${dev.name||'Snímač'} odpojen`,'info')});
    vib(30);notify(`Připojeno: ${BT.names[kind]}`);btUI()}catch(e){if(e&&e.name!=='NotFoundError')notify('Připojení se nepodařilo: '+(e.message||e),'err')}}
BT.start=()=>{BT.rec=[];BT.dist=0};BT.stats=()=>{const r=BT.rec||[];BT.rec=null;if(!r.length)return null;return{hr:Math.round(r.reduce((a,b)=>a+b,0)/r.length),hrMax:Math.max(...r)}};
window.btConnect=btConnect;
const btBar=()=>`<div class="bt-bar"><button class="bt-btn" data-btc="hr"><i>❤</i><span>Hrudní pás</span></button><button class="bt-btn" data-btc="csc"><i>⟳</i><span>Kadence / rychlost</span></button></div>
  <div class="bt-live"><div><small>Tep</small><b data-bt="hr">–</b><em data-btz></em></div><div><small>Kadence</small><b data-bt="cad">–</b><em>ot./min</em></div><div><small>Rychlost</small><b data-bt="spd">–</b><em>km/h</em></div></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('.bt-btn');if(b)btConnect(b.dataset.btc)});
// do záznamu GPS
new MutationObserver(()=>{const g=document.getElementById('gps');if(g&&!g.querySelector('.bt-bar')){const x=g.querySelector('.gps-g');x&&x.insertAdjacentHTML('afterend',btBar());btUI()}}).observe(document.body,{childList:true});

/* ===== 6: intervaly s hlasem (a obecný přehrávač – použije ho i protažení) ===== */
const P=(n,s,z,cue)=>({n,s,z,cue});
const IV={hiit:['Rotoped HIIT',()=>[P('Rozjetí',600,1),...Array.from({length:6},(_,i)=>[P(`Interval ${i+1}/6 – naplno`,120,3),P('Volně',120,0)]).flat(),P('Vyjetí',300,0)],'6× 2 min ostře, 39 min'],
  sprint:['Krátké sprinty',()=>[P('Rozjetí',480,1),...Array.from({length:8},(_,i)=>[P(`Sprint ${i+1}/8`,20,4),P('Volně',40,0)]).flat(),P('Pauza',180,0),...Array.from({length:8},(_,i)=>[P(`Sprint ${i+9}/16`,20,4),P('Volně',40,0)]).flat(),P('Vyjetí',300,0)],'2× 8 sprintů 20 s, 35 min'],
  pyr:['Pyramida',()=>[P('Rozjetí',600,1),...[1,2,3,4,3,2,1].flatMap((m,i)=>[P(`${m} min v prahovém tempu`,m*60,3),P('Volně',m*60,0)]),P('Vyjetí',300,0)],'1-2-3-4-3-2-1 min, 47 min'],
  tempo:['Tempo',()=>[P('Rozjetí',600,1),...Array.from({length:3},(_,i)=>[P(`Tempo ${i+1}/3`,480,2),P('Volně',180,0)]).flat(),P('Vyjetí',300,0)],'3× 8 min, 48 min'],
  z2:['Klidná vytrvalost',()=>[P('Rozjetí',300,0),...Array.from({length:4},(_,i)=>P(`Zóna 2 – ${i*10+10}. min`,600,1,i?'Hlídej kadenci 85 až 95':'')),P('Vyjetí',300,0)],'40 min v zóně 2']};
const ZLAB=['lehce','zóna 2','tempo','naplno','sprint'];
function player(title,phases,o={}){if(document.getElementById('ivp'))return;const tot=phases.reduce((a,p)=>a+p.s,0);let i=0,t0=Date.now(),paused=0,pAt=0,said={},wl=null,tm=null;
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(x=>wl=x).catch(()=>{})}catch(e){}
  const v=el(`<div class="ivp" id="ivp" role="dialog" aria-modal="true" aria-label="${title}"><header><button class="pm-x" aria-label="Ukončit">×</button><b>${title}</b><span class="mut small" id="ivTot"></span></header>
   <div class="iv-prog"><i id="ivBar"></i></div><div class="iv-main"><span class="iv-ph" id="ivPh"></span><b class="iv-t" id="ivT"></b><span class="iv-z" id="ivZ"></span></div><div class="iv-next" id="ivN"></div>${o.bt?btBar():''}
   <div class="gps-b"><button class="btn ghost" id="ivPause">Pauza</button><button class="btn ghost" id="ivSkip">Přeskočit</button><button class="btn" id="ivEnd">Ukončit a uložit</button></div></div>`);
  document.body.appendChild(v);H.classList.add('pm-lock');if(o.bt){BT.start();btUI()}
  const el0=()=>((paused?pAt:Date.now())-t0)/1000;
  const tick=()=>{let e=el0(),acc=0,k=0;for(;k<phases.length;k++){if(e<acc+phases[k].s)break;acc+=phases[k].s}if(k>=phases.length){done(true);return}
    const p=phases[k],left=acc+p.s-e;if(k!==i||!said['s'+k]){i=k;said['s'+k]=1;bp(k?660:880);vib(80);say(`${p.n}. ${p.s>=60?Math.round(p.s/60)+' minut':p.s+' sekund'}${p.z!=null?', '+ZLAB[p.z]:''}.${p.cue?' '+p.cue:''}`)}
    if(p.s>=90&&left<=30.5&&left>29.5&&!said['h'+k]){said['h'+k]=1;say('Třicet sekund')}
    if(left<=3.5&&left>0.5){const n=Math.ceil(left-.5);if(!said['c'+k+n]){said['c'+k+n]=1;bp(520)}}
    v.dataset.z=p.z==null?'':p.z;v.querySelector('#ivPh').textContent=p.n;v.querySelector('#ivT').textContent=fmt(left);
    v.querySelector('#ivZ').textContent=p.z!=null&&o.hr!==false?`${ZLAB[p.z]} · cíl ${zRange(Math.min(4,p.z===4?4:p.z===3?3:p.z===2?2:p.z===1?1:0))} tepů`:(p.d||'');
    const nx=phases[k+1];v.querySelector('#ivN').textContent=nx?`Další: ${nx.n} (${fmt(nx.s)})`:'Poslední část';
    v.querySelector('#ivBar').style.width=(e/tot*100).toFixed(1)+'%';v.querySelector('#ivTot').textContent=`${fmt(e)} / ${fmt(tot)}`;
    if(BT.hr&&p.z!=null){const zz=zoneOf(BT.hr);v.classList.toggle('hr-hi',zz>p.z+0);v.classList.toggle('hr-lo',zz<p.z-0&&p.z>0)}};
  const done=(fin)=>{clearInterval(tm);try{wl&&wl.release()}catch(e){}const sec=Math.min(tot,el0());v.remove();H.classList.remove('pm-lock');try{speechSynthesis.cancel()}catch(e){}if(fin)say('Hotovo, skvělá práce!');o.onEnd&&o.onEnd(sec,fin)};
  v.querySelector('.pm-x').onclick=()=>done(false);v.querySelector('#ivEnd').onclick=()=>done(false);
  v.querySelector('#ivPause').onclick=e=>{if(paused){t0+=Date.now()-pAt;paused=0;e.target.textContent='Pauza'}else{paused=1;pAt=Date.now();e.target.textContent='Pokračovat';try{speechSynthesis.cancel()}catch(_){}}};
  v.querySelector('#ivSkip').onclick=()=>{let acc=0;for(let k=0;k<=i;k++)acc+=phases[k].s;const e=el0();t0-=(acc-e)*1000};
  tm=setInterval(tick,250);tick();return v}
window.ivPlayer=player;
function ivCard(){const c=card('trenink','ivCard',`<div class="cardh"><h2>Intervaly s hlasem</h2><span class="mut small">rotoped · kolo</span></div><p class="mut small">Hlas a pípání tě provedou celým tréninkem – nemusíš koukat na displej. S hrudním pásem uvidíš, jestli jsi ve správné zóně (max. tep asi ${maxHR()}).</p>
  <div class="iv-l">${Object.entries(IV).map(([k,v])=>`<button class="iv-i" data-iv="${k}"><b>${v[0]}</b><small>${v[2]}</small></button>`).join('')}</div>
  <div class="row" style="margin-top:8px"><div class="seg seg-sm" id="ivA"><button data-a="rotoped">Rotoped</button><button data-a="kolo">Kolo</button></div><label class="cl small"><input type="checkbox" id="ivV"> Hlasové pokyny</label></div>`,'#gpsCard');if(!c)return;
  $$('#ivA button',c).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a===(UI.ivA||'rotoped'))));c.querySelector('#ivV').checked=UI.ivVoice!==0;
  if(c.__b)return;c.__b=1;c.addEventListener('change',e=>{if(e.target.id==='ivV'){UI.ivVoice=e.target.checked?1:0;saveUI()}});
  c.addEventListener('click',e=>{const a=e.target.closest('#ivA button');if(a){UI.ivA=a.dataset.a;saveUI();ivCard()}const b=e.target.closest('[data-iv]');if(!b)return;const k=b.dataset.iv,[n,f]=IV[k],act0=UI.ivA||'rotoped';
    player(n,f(),{bt:true,onEnd:(sec)=>{const min=Math.round(sec/60);if(min<3){notify('Trénink kratší než 3 min se neukládá','info');return}const st=BT.stats();const km=BT.dist?Math.round(BT.dist*100)/100:0;
      const r={id:Date.now(),d:TODAY,a:act0,min,km,kc:Math.round(rideKc(act0,min,km)),src:'int',n};if(st)Object.assign(r,st);upd(()=>{S.rides.push(r);S.done[TODAY]=true});notify(`Uloženo: ${n}, ${min} min`);setTimeout(()=>window.rpeAsk&&rpeAsk(r.id),400)}})})}

/* ===== 7: fotodeník jídla ===== */
function fdb(){return new Promise((ok,ko)=>{try{const r=indexedDB.open('lehci-jidlo',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}})}
const fAll=async()=>{const db=await fdb();return new Promise(ok=>{const q=db.transaction('p').objectStore('p').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ok([])})};
const fPut=async x=>{const db=await fdb();return new Promise(ok=>{const t=db.transaction('p','readwrite');t.objectStore('p').put(x);t.oncomplete=ok})};
const fDel=async id=>{const db=await fdb();return new Promise(ok=>{const t=db.transaction('p','readwrite');t.objectStore('p').delete(id);t.oncomplete=ok})};
async function shrink(f,max=900){const im=await createImageBitmap(f);const c=document.createElement('canvas'),s=Math.min(1,max/Math.max(im.width,im.height));c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.72)}
async function addFoodPhoto(f,si){try{const u=await shrink(f);await fPut({id:Date.now(),d:TODAY,si,u,t:new Date().toTimeString().slice(0,5)});notify('Fotka přidána do deníku');fotoCard(true)}catch(e){notify('Fotku se nepodařilo uložit','err')}}
window.addFoodPhoto=addFoodPhoto;
let fotoBusy=false;
async function fotoCard(force){const c=card('jidlo','fotoCard',`<div class="cardh"><h2>Fotodeník jídla</h2><span class="mut small" id="fdN"></span></div><p class="mut small">Fotky zůstávají jen v tomto zařízení. Pomůžou ti zpětně vidět, co a kolik jíš.</p>
  <div class="row"><select id="fdS" aria-label="Chod">${SLOTS.slice(0,5).map((s,i)=>`<option value="${i}">${s}</option>`).join('')}<option value="9">Jiné</option></select><label class="btn sm" for="fdIn">📷 Přidat fotku</label><input id="fdIn" type="file" accept="image/*" capture="environment" hidden></div><div id="fdG"></div>`,'#plCard');if(!c||fotoBusy)return;
  if(!c.__b){c.__b=1;c.querySelector('#fdIn').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)addFoodPhoto(f,+c.querySelector('#fdS').value)};
    const h=new Date().getHours();c.querySelector('#fdS').value=h<10?0:h<12?1:h<15?2:h<18?3:4;
    c.addEventListener('click',e=>{const p=e.target.closest('[data-fp]');if(!p)return;const id=+p.dataset.fp;fAll().then(L=>{const x=L.find(q=>q.id===id);if(!x)return;
      modal({title:`${SLOTS[x.si]||'Jídlo'} · ${DNAME(x.d)} ${x.t||''}`,wide:true,body:`<img src="${x.u}" alt="Fotka jídla" style="width:100%;border-radius:12px">`,actions:[{label:'Smazat',ghost:true,fn:()=>{fDel(id).then(()=>fotoCard(true))}},{label:'Zavřít',ghost:true}]})})})}
  fotoBusy=true;try{const L=(await fAll()).filter(x=>x.d>=addDays(-13)).sort((a,b)=>b.id-a.id);c.querySelector('#fdN').textContent=L.length?L.length+' fotek za 14 dní':'';const G={};L.forEach(x=>(G[x.d]=G[x.d]||[]).push(x));
    c.querySelector('#fdG').innerHTML=L.length?Object.entries(G).map(([d,X])=>`<div class="fd-day"><h4>${DNAME(d)}<span>${eaten(d).kc?kc(eaten(d).kc)+' kcal':''}</span></h4><div class="fd-g">${X.map(x=>`<button class="fd-i" data-fp="${x.id}"><img src="${x.u}" alt="" loading="lazy"><span>${SLOTS[x.si]||'Jiné'} ${x.t||''}</span></button>`).join('')}</div></div>`).join(''):'';
    if(!L.length)empty(c.querySelector('#fdG'),'plate','Zatím žádné fotky','Vyfoť každé jídlo – na konci týdne uvidíš, jak vypadal tvůj jídelníček ve skutečnosti.')}catch(e){}fotoBusy=false}
// rychlé tlačítko v „Jídlo dnes“
function dnesFoto(){const c=[...document.querySelectorAll('#dnes > [data-lk]')].find(x=>/^h-jidlo-dnes/.test(x.dataset.lk));if(!c||c.querySelector('.fd-q'))return;const h=c.querySelector('h2,h3');if(!h)return;
  const b=el('<label class="btn ghost sm fd-q" title="Vyfotit jídlo">📷<input type="file" accept="image/*" capture="environment" hidden></label>');h.after(b);b.querySelector('input').onchange=e=>{const f=e.target.files[0];e.target.value='';const hh=new Date().getHours();if(f)addFoodPhoto(f,hh<10?0:hh<12?1:hh<15?2:hh<18?3:4)}}

/* ===== 8: míry s grafem ===== */
const MK=[['pas','Pas','#ff6b4a'],['bo','Boky','#38bdf8'],['st','Stehno','#a78bfa'],['pa','Paže','#34d399'],['hr','Hrudník','#fbbf24'],['nk','Krk','#9ca3af']];
function measExtra(){const f=document.getElementById('mForm');if(!f||f.querySelector('#mSt'))return;const btn=f.querySelector('button');btn.insertAdjacentHTML('beforebegin','<label>Stehno (cm)<input id="mSt" type="number" step="0.5" inputmode="decimal"></label><label>Paže (cm)<input id="mPa" type="number" step="0.5" inputmode="decimal"></label>')}
function measChart(){const L=document.getElementById('measList');if(!L)return;let box=document.getElementById('mChartBox');const ms=(S.meas||[]).slice().sort((a,b)=>a.d<b.d?-1:1);
  if(ms.length<2){box&&box.remove();return}if(!box){box=el('<div id="mChartBox"><div class="m-leg" id="mLeg"></div><svg id="mChart" class="mch" aria-label="Graf měr"></svg><div id="mWh"></div></div>');L.before(box)}
  const on=UI.mOn||{pas:1,bo:1,st:1,pa:1};box.querySelector('#mLeg').innerHTML=MK.filter(([k])=>ms.some(m=>m[k])).map(([k,n,c])=>`<button data-mk="${k}" aria-pressed="${!!on[k]}" style="--c:${c}"><i></i>${n}</button>`).join('');
  const s=box.querySelector('#mChart'),W=s.clientWidth||320,Hh=170;s.setAttribute('viewBox',`0 0 ${W} ${Hh}`);const keys=MK.filter(([k])=>on[k]&&ms.some(m=>m[k]));
  const vals=keys.flatMap(([k])=>ms.map(m=>m[k]).filter(Boolean));if(!vals.length){s.innerHTML='';return}const mn=Math.min(...vals)-2,mx=Math.max(...vals)+2,t0=D(ms[0].d),sp=Math.max(1,D(ms[ms.length-1].d)-t0);
  const X=d=>30+(W-40)*(D(d)-t0)/sp,Y=v=>8+(Hh-26)*(mx-v)/(mx-mn);
  s.innerHTML=[mn+2,(mn+mx)/2,mx-2].map(v=>`<line x1="30" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" class="mg"/><text x="0" y="${Y(v)+4}" class="mt">${Math.round(v)}</text>`).join('')+keys.map(([k,n,c])=>{const P=ms.filter(m=>m[k]);return`<path d="${P.map((m,i)=>(i?'L':'M')+X(m.d).toFixed(1)+' '+Y(m[k]).toFixed(1)).join('')}" stroke="${c}" class="ml"/>${P.map(m=>`<circle cx="${X(m.d)}" cy="${Y(m[k])}" r="3" fill="${c}"/>`).join('')}`}).join('');
  s.__pts=ms.map(m=>({x:X(m.d),y:Y(m.pas||m.bo||mn+2),t:DNAME(m.d)+': '+MK.filter(([k])=>m[k]).map(([k,n])=>`${n.toLowerCase()} ${f1(m[k])}`).join(', ')}));
  const lp=[...ms].reverse().find(m=>m.pas);const wh=document.getElementById('mWh');if(lp&&S.h){const r=lp.pas/S.h;wh.innerHTML=`<p class="small"><b>Pas k výšce: ${r.toFixed(2).replace('.',',')}</b> <span class="tag ${r<.5?'ok':''}">${r<.5?'zdravé pásmo':r<.6?'zvýšené riziko – pod 0,5 je cíl':'vysoké riziko'}</span> <span class="mut">(pas ${f1(lp.pas)} cm, cíl pod ${Math.round(S.h*.5)} cm)</span></p>`}
  if(!box.__b){box.__b=1;box.addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(!b)return;UI.mOn=Object.assign({pas:1,bo:1,st:1,pa:1},UI.mOn||{});UI.mOn[b.dataset.mk]=UI.mOn[b.dataset.mk]?0:1;saveUI();measChart()});
    if(window.PX)s.addEventListener('pointermove',ev=>{const tip=document.querySelector('.ctip');if(!tip||!s.__pts)return;const r=s.getBoundingClientRect(),x=ev.clientX-r.left;const p=s.__pts.reduce((a,q)=>Math.abs(q.x-x)<Math.abs(a.x-x)?q:a);tip.textContent=p.t;tip.hidden=false;tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left+p.x-tip.offsetWidth/2))+'px';tip.style.top=(r.top+p.y-tip.offsetHeight-12)+'px'});
    s.addEventListener('pointerleave',()=>{const tip=document.querySelector('.ctip');tip&&(tip.hidden=true)})}}

/* ===== 9: plán regenerace ===== */
const ROLL={nohy:['Přední strana stehen (válec) – 60 s','Lýtka (válec) – 45 s na nohu','Hýždě (míček) – 45 s na stranu'],horni:['Hrudní páteř (válec napříč) – 60 s','Široký sval zádový – 45 s na stranu','Prsní sval (míček u zdi) – 30 s na stranu']};
function recPlan(){const L=window.loadOf||(()=>0),l3=[0,1,2].map(i=>L(addDays(-i))),y=l3[1]+l3[0]*.5,sl=((S.mood||{})[TODAY]||{}).s??((S.mood||{})[addDays(-1)]||{}).s;
  const R=S.rides.filter(r=>r.d>=addDays(-2)),legs=R.some(r=>['kolo','brusle','rotoped','beh'].includes(r.a))||[0,1,2].some(i=>planFor(addDays(-i)).a==='sila'&&trainedOn(addDays(-i))),upper=[0,1,2].some(i=>planFor(addDays(-i)).a==='sila'&&trainedOn(addDays(-i)));
  const hr=(S.hr||{})[TODAY],hrB=Object.entries(S.hr||{}).filter(([d])=>d<TODAY&&d>=addDays(-28)).map(x=>x[1]);const hrUp=hr&&hrB.length>4&&hr>hrB.reduce((a,b)=>a+b,0)/hrB.length+5;
  const lvl=y>500||hrUp||(sl!=null&&sl<6)?2:y>220?1:0;const sleepT=lvl===2?8.5:lvl===1?8:7.5;
  const st=STRETCH.filter((s,i)=>legs?[0,1,2,3,5].includes(i):upper?[4,3,1].includes(i):true).slice(0,lvl?5:3);
  const roll=[...(legs?ROLL.nohy:[]),...(upper?ROLL.horni.slice(0,2):[])].slice(0,lvl===2?5:3);
  return{lvl,sleepT,st,roll,sl,hrUp,t:['Lehká regenerace','Pořádná regenerace','Odpočinkový den'][lvl],why:lvl===2?(hrUp?'Klidový tep je vyšší než obvykle.':sl!=null&&sl<6?`Spal jsi jen ${f1(sl)} h.`:'Poslední 2 dny byly hodně náročné.'):lvl===1?'Včera byl náročnější trénink.':'Zátěž je v pohodě – stačí krátké protažení.'}}
function recCard(){const R=recPlan(),k=S.rec&&S.rec[TODAY]||{};const items=[['sleep',`Spánek ${String(R.sleepT).replace('.',',')} h – jdi spát do ${R.sleepT>=8.5?'22:00':'22:30'}`],['st',`Protažení ${R.st.length*45>180?Math.round(R.st.length*45/60)+' min':'3 min'} (${R.st.length} cviků)`],...(R.roll.length?[['roll',`Válec ${R.roll.length*1} min – ${R.roll.map(x=>x.split(' (')[0].split(' –')[0].toLowerCase()).join(', ')}`]]:[]),['water','Pití: aspoň 2,5 l, po tréninku bílkoviny do 2 hodin']];
  const html=`<div class="cardh"><h2>Regenerace dnes</h2><span class="tag rc${R.lvl}">${R.t}</span></div><p class="mut small">${R.why}</p>${items.map(([id,t])=>`<label class="cl rc-i"><input type="checkbox" class="ck" data-rc="${id}" ${k[id]?'checked':''}><span>${t}</span></label>`).join('')}
   <div class="row" style="margin-top:8px"><button class="btn sm" id="rcGo">▶ Protažení s hlasem</button>${R.roll.length?'<button class="btn ghost sm" id="rcRoll">▶ Válec s hlasem</button>':''}</div>`;
  const c=card('dnes','recCard',html,'#todayCard');if(!c)return;c.innerHTML=html;
  c.querySelector('#rcGo').onclick=()=>player('Protažení',R.st.flatMap((s,i)=>[{n:s.replace(/ – .*/,''),s:45,d:s.split(' – ')[0]},...(i<R.st.length-1?[{n:'Přesun',s:10}]:[])]),{hr:false,onEnd:(sec)=>{if(sec>60)tick('st')}});
  const rb=c.querySelector('#rcRoll');rb&&(rb.onclick=()=>player('Válec',R.roll.flatMap(s=>[{n:s.replace(/ – .*/,''),s:/60 s/.test(s)?60:45},{n:'Přesun',s:10}]),{hr:false,onEnd:(sec)=>{if(sec>60)tick('roll')}}));
  if(!c.__b){c.__b=1;c.addEventListener('change',e=>{const t=e.target.dataset.rc;if(t)upd(()=>{S.rec=S.rec||{};S.rec[TODAY]=S.rec[TODAY]||{};S.rec[TODAY][t]=e.target.checked;Object.keys(S.rec).forEach(d=>{if(d<addDays(-30))delete S.rec[d]})})})}}
const tick=id=>upd(()=>{S.rec=S.rec||{};S.rec[TODAY]=Object.assign(S.rec[TODAY]||{},{[id]:true})});

/* ===== 10: sezónní plán ===== */
const SEA=()=>{const m=+TODAY.slice(5,7);return m===12||m<=2?'zima':m<=5?'jaro':m<=8?'leto':'podzim'};
const SEAT={zima:['Zima','Venkovní jízdy nahradí rotoped a brusle lední bruslení nebo chůze. Víc síly – tělo si ji udrží i bez kilometrů venku.','Kolo → rotoped, brusle → led / chůze, dlouhá jízda o 20 % kratší'],
  jaro:['Jaro','Postupný návrat ven: první týdny kratší jízdy na bruslích a kole, tempo drž v zóně 2.','Brusle a kolo o 15 % kratší do poloviny dubna'],
  leto:['Léto','Hlavní sezóna kilometrů: delší víkendová jízda, jezdi ráno nebo večer kvůli horku.','Dlouhá jízda o 25 % delší, pitný režim +0,5 l'],
  podzim:['Podzim','Udržuj objem, dokud to počasí dovolí. Začni přidávat sílu na zimu.','Beze změn, při dešti rotoped']};
try{const o=planFor;planFor=function(d){const p=o.apply(this,arguments);if(UI.season===0||!p)return p;const m=+d.slice(5,7),s=m===12||m<=2?'zima':m<=5?'jaro':m<=8?'leto':'podzim';
  if(s==='zima'){if(p.a==='kolo')return Object.assign({},p,{a:'rotoped',t:p.id==='long'?'Rotoped – dlouhý':'Rotoped',m:Math.round(p.m*(p.id==='long'?.8:1)),n:'Zimní režim: '+(p.n||'zóna 2'),sea:1});if(p.a==='brusle')return Object.assign({},p,{a:'chuze',t:'Svižná chůze / lední bruslení',n:'Zimní režim: místo in-line bruslí.',sea:1})}
  if(s==='jaro'&&(p.a==='brusle'||p.a==='kolo')&&d.slice(5)<'04-15')return Object.assign({},p,{m:Math.round(p.m*.85),n:'Jarní nájezd: kratší, klidné tempo. '+(p.n||''),sea:1});
  if(s==='leto'&&p.id==='long')return Object.assign({},p,{m:Math.round(p.m*1.25),n:'Léto: delší jízda, vyraz ráno, 2 lahve pití.',sea:1});return p}}catch(e){}
function seaCard(){const s=SEA(),[n,txt,ch]=SEAT[s];const nx={zima:'jaro',jaro:'leto',leto:'podzim',podzim:'zima'}[s];
  const c=card('trenink','seaCard',`<div class="cardh"><h2>Sezónní plán</h2><span class="tag">${n}</span></div><p>${txt}</p><p class="mut small"><b>Změny v plánu:</b> ${ch}</p><p class="mut small"><b>Další: ${SEAT[nx][0]}</b> – ${SEAT[nx][1]}</p><label class="cl small"><input type="checkbox" id="seaOn"> Upravovat plán podle ročního období</label>`,'#wpCard');if(!c)return;
  const x=c.querySelector('#seaOn');x.checked=UI.season!==0;if(!c.__b){c.__b=1;x.onchange=()=>{UI.season=x.checked?1:0;saveUI();try{memoReset()}catch(e){}all();notify(x.checked?'Plán se přizpůsobuje sezóně':'Sezónní úpravy vypnuté','info')}}}

/* ===== 12: export do Stravy a Garminu ===== */
const SP={kolo:'Biking',rotoped:'Biking',brusle:'Other',led:'Other',chuze:'Other',beh:'Running',sila:'Other'};
function startOf(r){if(r.src==='gps'||r.src==='int')return new Date(r.id-r.min*60000);const d=new Date(r.d+'T17:00:00');return d}
function tcx(r){const P=window.ptsOf&&r.trk?ptsOf(r):[],t0=startOf(r),dur=r.min*60,step=P.length>1?dur/(P.length-1):0;let dist=0;
  const tp=P.map((p,i)=>{if(i)dist+=TRK.hav(P[i-1],p);return`<Trackpoint><Time>${new Date(+t0+i*step*1000).toISOString()}</Time><Position><LatitudeDegrees>${p[0]}</LatitudeDegrees><LongitudeDegrees>${p[1]}</LongitudeDegrees></Position>${p[2]!=null?`<AltitudeMeters>${p[2]}</AltitudeMeters>`:''}<DistanceMeters>${dist.toFixed(1)}</DistanceMeters>${r.hr?`<HeartRateBpm><Value>${r.hr}</Value></HeartRateBpm>`:''}</Trackpoint>`}).join('');
  return`<?xml version="1.0" encoding="UTF-8"?>\n<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2"><Activities><Activity Sport="${SP[r.a]||'Other'}"><Id>${t0.toISOString()}</Id><Lap StartTime="${t0.toISOString()}"><TotalTimeSeconds>${dur}</TotalTimeSeconds><DistanceMeters>${Math.round((r.km||0)*1000)}</DistanceMeters><Calories>${Math.round(r.kc||0)}</Calories>${r.hr?`<AverageHeartRateBpm><Value>${r.hr}</Value></AverageHeartRateBpm><MaximumHeartRateBpm><Value>${r.hrMax||r.hr}</Value></MaximumHeartRateBpm>`:''}<Intensity>Active</Intensity><TriggerMethod>Manual</TriggerMethod>${tp?`<Track>${tp}</Track>`:''}<Notes>${esc((ANAME[r.a]||r.a)+(r.n?' – '+r.n:''))} · Lehčí na kole</Notes></Lap><Creator xsi:type="Device_t" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><Name>Lehci na kole</Name></Creator></Activity></Activities></TrainingCenterDatabase>`}
function gpx(r){const P=ptsOf(r),t0=startOf(r),step=P.length>1?r.min*60/(P.length-1):0;return`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Lehci na kole" xmlns="http://www.topografix.com/GPX/1/1"><metadata><time>${t0.toISOString()}</time></metadata><trk><name>${esc(ANAME[r.a]||r.a)} ${r.d}</name><type>${r.a==='kolo'?'cycling':r.a==='brusle'?'inline_skating':r.a}</type><trkseg>${P.map((p,i)=>`<trkpt lat="${p[0]}" lon="${p[1]}">${p[2]!=null?`<ele>${p[2]}</ele>`:''}<time>${new Date(+t0+i*step*1000).toISOString()}</time></trkpt>`).join('')}</trkseg></trk></gpx>`}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}})();
function zip(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;const d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1)),dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate());
  files.forEach(([n,s])=>{const nb=enc.encode(n),db=enc.encode(s),c=CRC(db);const h=new DataView(new ArrayBuffer(30));[[0,0x04034b50,4],[4,20,2],[6,0x0800,2],[8,0,2],[10,dt,2],[12,dd,2],[14,c,4],[18,db.length,4],[22,db.length,4],[26,nb.length,2],[28,0,2]].forEach(([o,v,l])=>l===4?h.setUint32(o,v,true):h.setUint16(o,v,true));
    parts.push(new Uint8Array(h.buffer),nb,db);const ch=new DataView(new ArrayBuffer(46));[[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x0800,2],[10,0,2],[12,dt,2],[14,dd,2],[16,c,4],[20,db.length,4],[24,db.length,4],[28,nb.length,2],[30,0,2],[32,0,2],[34,0,2],[36,0,2],[38,0,4],[42,off,4]].forEach(([o,v,l])=>l===4?ch.setUint32(o,v,true):ch.setUint16(o,v,true));
    cd.push(new Uint8Array(ch.buffer),nb);off+=30+nb.length+db.length});const cdl=cd.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));[[0,0x06054b50,4],[8,files.length,2],[10,files.length,2],[12,cdl,4],[16,off,4]].forEach(([o,v,l])=>l===4?e.setUint32(o,v,true):e.setUint16(o,v,true));
  return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/zip'})}
window.zipFiles=zip;window.tcxOf=tcx;
function expCard(){const c=card('trenink','expCard',`<div class="cardh"><h2>Export do Stravy a Garminu</h2></div><p class="mut small">Strava: Nahrát aktivitu → Soubor. Garmin Connect: Importovat data. TCX nese čas, vzdálenost, kalorie, tep i trasu; GPX jen trasu.</p>
  <div class="row"><div class="seg seg-sm" id="exF"><button data-f="tcx">TCX</button><button data-f="gpx">GPX</button></div><button class="btn ghost sm" id="exAll">Vybrat vše</button><button class="btn sm" id="exGo">Stáhnout vybrané</button></div><div class="imp ex-l" id="exL"></div>`,'#rtCard');if(!c)return;
  const f=UI.exF||'tcx';$$('#exF button',c).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===f)));const R=S.rides.filter(r=>r.d>=addDays(-60)&&(f==='tcx'||r.trk)).sort((a,b)=>b.id-a.id).slice(0,40);const ex=UI.exd||{};
  c.querySelector('#exL').innerHTML=R.length?R.map(r=>`<label class="ex cl"><input type="checkbox" class="ck" data-xr="${r.id}" ${ex[r.id]?'':'checked'}><span>${DNAME(r.d)} · ${ANAME[r.a]||r.a} · ${r.min} min${r.km?' · '+f1(r.km)+' km':''}${r.trk?' · trasa':''}${r.hr?' · tep':''}</span>${ex[r.id]?'<span class="tag">staženo</span>':''}</label>`).join(''):'<p class="mut small">Za posledních 60 dní tu nic není'+(f==='gpx'?' s trasou':'')+'.</p>';
  if(c.__b)return;c.__b=1;c.addEventListener('click',e=>{const b=e.target.closest('#exF button');if(b){UI.exF=b.dataset.f;saveUI();expCard()}
    if(e.target.id==='exAll'){const cb=$$('[data-xr]',c),all=cb.every(x=>x.checked);cb.forEach(x=>x.checked=!all)}
    if(e.target.id==='exGo'){const ids=$$('[data-xr]',c).filter(x=>x.checked).map(x=>x.dataset.xr);const sel=S.rides.filter(r=>ids.includes(String(r.id)));if(!sel.length){notify('Nic není vybrané','err');return}const fm=UI.exF||'tcx';
      const files=sel.map(r=>[`${r.d}-${r.a}-${String(r.id).slice(-4)}.${fm}`,fm==='tcx'?tcx(r):gpx(r)]);if(files.length===1)dl(files[0][0],files[0][1]);else dl(`lehci-aktivity-${TODAY}.zip`,zip(files));
      UI.exd=UI.exd||{};sel.forEach(r=>UI.exd[r.id]=1);saveUI();setTimeout(expCard,300)}})}
// export jedné jízdy z detailu

document.addEventListener('click',e=>{const b=e.target.closest('[data-rmap]');if(!b)return;const id=b.dataset.rmap;setTimeout(()=>{const m=document.querySelector('.pmodal');if(!m||m.querySelector('#tcxOne'))return;const r=S.rides.find(x=>String(x.id)===String(id));if(!r)return;
  const f=m.querySelector('footer');if(!f)return;const x=el('<button class="btn ghost sm" id="tcxOne">Stáhnout TCX (Strava / Garmin)</button>');x.onclick=()=>dl(`${r.d}-${r.a}.tcx`,tcx(r));f.prepend(x)},150)});

/* ===== napojení ===== */
try{const o=plan;plan=function(){const r=o.apply(this,arguments);try{ivCard();seaCard();expCard()}catch(e){console.warn(e)}return r}}catch(e){}
try{const o=menu;menu=function(){const r=o.apply(this,arguments);try{fotoCard()}catch(e){console.warn(e)}return r}}catch(e){}
try{const o=progress;progress=function(){const r=o.apply(this,arguments);try{measExtra();measChart()}catch(e){console.warn(e)}return r}}catch(e){}
PX.after(()=>{const d=document.getElementById('dnes');if(d&&!d.hidden){try{recCard();dnesFoto()}catch(e){console.warn(e)}}const p=document.getElementById('pokrok');if(p&&!p.hidden){measExtra();measChart()}});
document.addEventListener('click',e=>{const b=e.target.closest('nav button[data-t]');if(!b)return;setTimeout(()=>{try{if(b.dataset.t==='dnes'){recCard();dnesFoto()}if(b.dataset.t==='pokrok'){measExtra();measChart()}}catch(_){}},150)});
window.EXTRA_CMDS=(window.EXTRA_CMDS||[]).concat([{t:'Intervaly s hlasem',fn:()=>{goTab('trenink');setTimeout(()=>{const c=document.getElementById('ivCard');c&&c.scrollIntoView({behavior:'smooth'})},200)}},{t:'Připojit hrudní pás (Bluetooth)',fn:()=>btConnect('hr')},{t:'Protažení s hlasem',fn:()=>{const R=recPlan();player('Protažení',R.st.map(s=>({n:s.replace(/ – .*/,''),s:45})),{hr:false})}},{t:'Export do Stravy / Garminu',fn:()=>{goTab('trenink');setTimeout(()=>{const c=document.getElementById('expCard');c&&c.scrollIntoView({behavior:'smooth'})},200)}}]);
window.recPlan=recPlan;
})();
