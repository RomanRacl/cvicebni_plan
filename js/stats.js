/* Lehčí na kole – statistiky plus: měsíční/roční přehled (Wrapped), srovnání fotek, předpověď cíle s rozptylem,
   odznaky s úrovněmi a sezónní výzvy, report do PDF, import kroků/spánku/tepu ze zdravotních aplikací. */
(()=>{'use strict';
const {$$,el,RM,card,empty}=window.PX;
const tAt=d=>{const T=trendSeries().filter(x=>x.d<=d);return T.length?T[T.length-1].t:null};
const ymd=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
function range(k){const n=new Date(TODAY+'T12:00');if(k==='m')return[ymd(new Date(n.getFullYear(),n.getMonth(),1)),TODAY,n.toLocaleDateString('cs-CZ',{month:'long',year:'numeric'})];
  if(k==='pm'){const a=new Date(n.getFullYear(),n.getMonth()-1,1),b=new Date(n.getFullYear(),n.getMonth(),0);return[ymd(a),ymd(b),a.toLocaleDateString('cs-CZ',{month:'long',year:'numeric'})]}
  if(k==='30')return[addDays(-29),TODAY,'posledních 30 dní'];return[n.getFullYear()+'-01-01',TODAY,'rok '+n.getFullYear()]}
function sum(a,b){const R=S.rides.filter(r=>r.d>=a&&r.d<=b),by={};R.forEach(r=>{const x=by[r.a]||(by[r.a]={km:0,min:0,n:0});x.km+=r.km||0;x.min+=r.min;x.n++});
  const days=[];for(let d=a;d<=b;d=addDays(1,d))days.push(d);const tr=days.filter(d=>trainedOn(d)).length;const w0=tAt(a)??(trendSeries()[0]||{}).t,w1=tAt(b);
  const longest=R.reduce((x,r)=>(r.km||0)>((x&&x.km)||0)?r:x,null),fast=R.filter(r=>r.km>=5&&r.min).reduce((x,r)=>!x||r.km/r.min>x.km/x.min?r:x,null);
  const wk={};R.forEach(r=>{const m=monday(r.d);wk[m]=(wk[m]||0)+(r.km||0)});const bw=Object.entries(wk).sort((x,y)=>y[1]-x[1])[0];
  let pr=0;Object.values(S.lift||{}).forEach(h=>{let best=0;h.forEach(x=>{const e=x.sets?Math.max(...x.sets.map(s=>e1(s[0],s[1]))):e1(x.kg,x.r);if(e>best+0.4&&best>0&&x.d>=a&&x.d<=b)pr++;best=Math.max(best,e)})});
  const gym=days.filter(d=>(S.done[d]&&planFor(d).a==='sila')||(S.rpe||{})[d]).length,fed=days.filter(d=>d<=TODAY&&eaten(d).kc>0);
  const kcIn=fed.length?fed.reduce((x,d)=>x+eaten(d).kc,0)/fed.length:0;
  return{R,by,km:R.reduce((x,r)=>x+(r.km||0),0),min:R.reduce((x,r)=>x+r.min,0),kc:R.reduce((x,r)=>x+(r.kc||0),0),tr,days:days.filter(d=>d<=TODAY).length,w0,w1,longest,fast,bw,pr,gym,fed:fed.length,kcIn,up:R.reduce((x,r)=>x+(r.up||0),0)}}

/* ===== 20: Wrapped ===== */
function wrapped(k){const[a,b,name]=range(k),s=sum(a,b),dw=s.w0!=null&&s.w1!=null?s.w1-s.w0:null;const h=Math.floor(s.min/60);
  const topA=Object.entries(s.by).sort((x,y)=>y[1].min-x[1].min);
  const eq=s.km>=1000?'skoro z Prahy do Paříže a zpět':s.km>=330?`víc než z Prahy do Brna a zpět (${Math.round(s.km/410*100)} %)`:s.km>=200?'víc než z Prahy do Brna':s.km>=100?'jako z Prahy do Hradce Králové a zpět':s.km>=40?'jako z Prahy do Berouna a zpět':'první kilometry se počítají';
  const SL=[
    `<div class="ws-k">Tvůj přehled</div><h2 class="ws-big">${name}</h2><p>${s.tr} dní s pohybem z ${s.days}</p>`,
    `<div class="ws-k">Najeto a nachozeno</div><div class="ws-big" data-n="${Math.round(s.km)}">${Math.round(s.km).toLocaleString('cs-CZ')}<small> km</small></div><p>${eq}</p><p class="mut">${h} h ${s.min%60} min v pohybu${s.up?` · ${s.up.toLocaleString('cs-CZ')} m stoupání`:''}</p>`,
    `<div class="ws-k">Čemu ses věnoval</div>${topA.length?`<div class="ws-bars">${topA.map(([x,v])=>`<div><span>${ANAME[x]||x}</span><i style="--w:${Math.round(v.min/topA[0][1].min*100)}%"></i><b>${v.n}× · ${f1(v.km)} km</b></div>`).join('')}</div>`:'<p>V tomto období zatím žádná aktivita.</p>'}`,
    `<div class="ws-k">Váha (trend)</div><div class="ws-big">${dw==null?'–':(dw<=0?'−':'+')+f1(Math.abs(dw))}<small> kg</small></div><p>${dw==null?'Zapisuj váhu a příště tu bude změna.':dw<0?`Z ${f1(s.w0)} na ${f1(s.w1)} kg. Takhle vypadá vytrvalost.`:'Váha stojí nebo roste – mrkni na kalorie a spánek.'}</p>`,
    `<div class="ws-k">Rekordy</div>${s.longest?`<p>Nejdelší jízda <b>${f1(s.longest.km)} km</b> (${DNAME(s.longest.d)})</p>`:''}${s.fast?`<p>Nejrychlejší průměr <b>${f1(s.fast.km/(s.fast.min/60))} km/h</b></p>`:''}${s.bw?`<p>Nejlepší týden <b>${f1(s.bw[1])} km</b></p>`:''}<p>Osobní rekordy v posilovně <b>${s.pr}</b> · posilování <b>${s.gym}×</b></p>`,
    `<div class="ws-k">Shrnutí</div><div class="ws-grid"><div><b>${Math.round(s.km)}</b>km</div><div><b>${s.tr}</b>dní s pohybem</div><div><b>${Math.round(s.kc).toLocaleString('cs-CZ')}</b>kcal spáleno</div><div><b>${dw==null?'–':(dw<=0?'−':'+')+f1(Math.abs(dw))}</b>kg</div><div><b>${s.R.length}</b>aktivit</div><div><b>${s.fed}</b>dní zapsané jídlo</div></div><button class="btn" id="wsShare">Uložit jako obrázek</button>`];
  const o=el(`<div class="ws" role="dialog" aria-modal="true" aria-label="Přehled ${name}"><div class="ws-bar">${SL.map(()=>'<i><b></b></i>').join('')}</div><button class="pm-x ws-x" aria-label="Zavřít">×</button><div class="ws-s"></div><button class="ws-p" aria-label="Předchozí"></button><button class="ws-n" aria-label="Další"></button></div>`);
  document.body.appendChild(o);document.documentElement.classList.add('pm-lock');let i=0,tm=null;const bars=$$('.ws-bar i b',o);
  const show=n=>{i=Math.max(0,Math.min(SL.length-1,n));const s2=o.querySelector('.ws-s');s2.innerHTML=SL[i];o.dataset.i=i;bars.forEach((b,j)=>{b.getAnimations().forEach(x=>x.cancel());b.style.transform=j<i?'scaleX(1)':'scaleX(0)'});
    if(!RM()){s2.animate([{opacity:0,transform:'translateY(16px) scale(.98)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});bars[i].animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:5200,fill:'forwards'})}
    clearTimeout(tm);if(i<SL.length-1)tm=setTimeout(()=>show(i+1),5200);const sh=o.querySelector('#wsShare');if(sh)sh.onclick=()=>shareImg(name,s,dw)};
  const close=()=>{clearTimeout(tm);o.remove();document.documentElement.classList.remove('pm-lock')};
  o.querySelector('.ws-x').onclick=close;o.querySelector('.ws-n').onclick=()=>show(i+1);o.querySelector('.ws-p').onclick=()=>show(i-1);
  o.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1);if(e.key==='Escape')close()});o.tabIndex=-1;o.focus();show(0)}
async function shareImg(name,s,dw){const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');const acc=getComputedStyle(document.documentElement).getPropertyValue('--red').trim()||'#ff4d2e';
  const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#0b0c10');g.addColorStop(1,'#1d1013');x.fillStyle=g;x.fillRect(0,0,1080,1350);
  x.fillStyle=acc;x.globalAlpha=.25;x.beginPath();x.arc(900,180,320,0,7);x.fill();x.globalAlpha=1;
  const F='Inter, system-ui, sans-serif';x.fillStyle='#fff';x.font=`600 40px ${F}`;x.fillText('LEHČÍ NA KOLE',80,130);x.fillStyle='#9aa0aa';x.font=`500 44px ${F}`;x.fillText(name,80,200);
  x.fillStyle='#fff';x.font=`800 230px ${F}`;x.fillText(Math.round(s.km).toLocaleString('cs-CZ'),70,470);x.fillStyle=acc;x.font=`700 70px ${F}`;x.fillText('km',80,560);
  const it=[[s.tr,'dní s pohybem'],[Math.round(s.kc).toLocaleString('cs-CZ'),'kcal spáleno'],[dw==null?'–':(dw<=0?'−':'+')+f1(Math.abs(dw)),'kg (trend)'],[s.R.length,'aktivit']];
  it.forEach((q,i)=>{const X=80+(i%2)*480,Y=740+Math.floor(i/2)*240;x.fillStyle='rgba(255,255,255,.06)';x.beginPath();x.roundRect?x.roundRect(X,Y-130,440,200,28):x.rect(X,Y-130,440,200);x.fill();x.fillStyle='#fff';x.font=`800 84px ${F}`;x.fillText(String(q[0]),X+32,Y-10);x.fillStyle='#9aa0aa';x.font=`500 34px ${F}`;x.fillText(q[1],X+32,Y+40)});
  x.fillStyle='#6b717c';x.font=`500 30px ${F}`;x.fillText('kolo · brusle · síla',80,1270);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));const fn=`lehci-${window.PX.slug(name)}.png`;
  try{const f=new File([blob],fn,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Můj přehled'});return}}catch(e){}dl(fn,blob)}
function wrapCard(){const c=card('pokrok','wrapCard',`<div class="wrap-h"><div><h2>Tvůj přehled</h2><p class="mut small">Kilometry, váha, rekordy a nejlepší týden jako příběh.</p></div><div class="row"><button class="btn sm" data-wr="m">Tento měsíc</button><button class="btn ghost sm" data-wr="pm">Minulý</button><button class="btn ghost sm" data-wr="y">Rok</button></div></div>`);
  if(!c)return;const s=document.getElementById('pokrok');const sh=document.getElementById('sh-pokrok');if((sh?sh.nextElementSibling:s.firstElementChild)!==c&&!(UI.lay&&UI.lay.pokrok)){sh?sh.after(c):s.prepend(c)}if(!c.__b){c.__b=1;c.onclick=e=>{const b=e.target.closest('[data-wr]');if(b)wrapped(b.dataset.wr)}}}

/* ===== 21: srovnání fotek ===== */
let PH=[];
try{compare=function(all){PH=all||[];const box=$('cmpBox');if(PH.length<2){box.innerHTML='';return}const C=UI.cmp||{};let a=PH.find(p=>p.id===C.a)||PH[0],b=PH.find(p=>p.id===C.b)||PH[PH.length-1];if(a===b)b=PH[PH.length-1];const m=C.m||'slide';
  const opt=sel=>PH.map(p=>`<option value="${p.id}" ${p===sel?'selected':''}>${DNAME(p.d)}</option>`).join('');const days=Math.round((D(b.d)-D(a.d))/864e5);
  const ta=tAt(a.d),tb=tAt(b.d);
  box.innerHTML=`<div class="cmp-c"><label>Před<select id="cmpSa">${opt(a)}</select></label><label>Po<select id="cmpSb">${opt(b)}</select></label><div class="seg seg-sm" id="cmpM"><button data-m="slide" aria-pressed="${m==='slide'}">Posuvník</button><button data-m="side" aria-pressed="${m==='side'}">Vedle sebe</button><button data-m="fade" aria-pressed="${m==='fade'}">Prolnutí</button></div></div>
   ${m==='side'?`<div class="cmp-side"><figure><img src="${a.u}" alt="Před ${DNAME(a.d)}"><figcaption>${DNAME(a.d)}</figcaption></figure><figure><img src="${b.u}" alt="Po ${DNAME(b.d)}"><figcaption>${DNAME(b.d)}</figcaption></figure></div>`
   :`<div class="cmp" id="cmp"><img src="${b.u}" alt="Po"><img src="${a.u}" alt="Před" id="cmpA" style="${m==='fade'?'opacity:.5':'clip-path:inset(0 50% 0 0)'}"><span class="lab" style="left:8px">${DNAME(a.d)}</span><span class="lab" style="right:8px">${DNAME(b.d)}</span>${m==='slide'?'<i class="cmp-line" id="cmpL"></i>':''}<input type="range" min="0" max="100" value="50" id="cmpR" aria-label="${m==='fade'?'Prolnutí':'Posuvník před a po'}"></div>`}
   <p class="mut small">${days} dní mezi fotkami${ta!=null&&tb!=null?` · trend váhy ${f1(ta)} → ${f1(tb)} kg (${tb-ta<=0?'−':'+'}${f1(Math.abs(tb-ta))})`:''}</p>`;
  const R=$('cmpR');if(R)R.oninput=e=>{const v=+e.target.value;if(m==='fade')$('cmpA').style.opacity=1-v/100;else{$('cmpA').style.clipPath=`inset(0 ${100-v}% 0 0)`;$('cmpL').style.left=v+'%'}};
  const sv=()=>{UI.cmp={a:+$('cmpSa').value,b:+$('cmpSb').value,m:(UI.cmp||{}).m||m};saveUI();compare(PH)};$('cmpSa').onchange=sv;$('cmpSb').onchange=sv;
  $('cmpM').onclick=e=>{const x=e.target.closest('[data-m]');if(!x)return;UI.cmp=Object.assign(UI.cmp||{},{a:a.id,b:b.id,m:x.dataset.m});saveUI();compare(PH)}}}catch(e){}

/* ===== 22: předpověď s rozptylem ===== */
function fcCard(){const w=document.getElementById('wChart');const c=card('pokrok','fcCard',`<div class="cardh"><h2>Předpověď cíle</h2><span class="mut small" id="fcR"></span></div><div class="fc3" id="fc3"></div><div class="wfig sm"><svg id="fcChart" aria-label="Předpověď váhy"></svg></div><p class="mut small" id="fcT"></p>`,w);if(!c)return;
  const T=trendSeries().filter(x=>x.d>=addDays(-42));const box=c.querySelector('#fc3'),txt=c.querySelector('#fcT');
  if(T.length<6){box.innerHTML='';txt.textContent='Pro předpověď potřebuju aspoň 6 vážení za poslední 6 týdnů. Važ se klidně každé ráno – trend je pak přesnější.';c.querySelector('#fcChart').innerHTML='';return}
  const X=T.map(x=>(D(x.d)-D(TODAY))/864e5),Y=T.map(x=>x.kg),n=X.length,mx=X.reduce((a,b)=>a+b,0)/n,my=Y.reduce((a,b)=>a+b,0)/n;let sxx=0,sxy=0;X.forEach((x,i)=>{sxx+=(x-mx)**2;sxy+=(x-mx)*(Y[i]-my)});
  const b=sxy/sxx,a0=my-b*mx;let sse=0;X.forEach((x,i)=>sse+=(Y[i]-(a0+b*x))**2);const se=Math.sqrt(sse/Math.max(1,n-2)/sxx);const now=trendW(),goal=S.goal,left=now-goal;
  const sl=[b-1.28*se,b,b+1.28*se];const dd=sl.map(s=>s<-0.005&&left>0?left/(-s):null);const lab=['Optimisticky','Realisticky','Pesimisticky'];
  c.querySelector('#fcR').textContent=`tempo ${f1(-b*7)} kg/týden ± ${f1(1.28*se*7)}`;
  box.innerHTML=left<=0?'<p>Cíle jsi dosáhl – teď rýsování.</p>':dd.map((x,i)=>`<div class="${i===1?'mid':''}"><span>${lab[i]}</span><b>${x&&x<1500?DNAME(addDays(Math.round(x))):'–'}</b><small>${x&&x<1500?Math.round(x/7)+' týdnů':'při tomto tempu ne'}</small></div>`).join('');
  txt.textContent=left<=0?'':b>=-0.005?'Za posledních 6 týdnů trend neklesá. Zkus ubrat 150–200 kcal denně nebo přidat jednu jízdu týdně.':-b*7>1.2?'Hubneš hodně rychle – hlídej bílkoviny a sílu, ať nepřicházíš o svaly.':'Rozptyl vychází z kolísání vážení. Čím víc vážení, tím užší odhad.';
  const s=c.querySelector('#fcChart'),W=s.clientWidth||320,Hh=s.clientHeight||150;s.setAttribute('viewBox',`0 0 ${W} ${Hh}`);const end=Math.min(365,Math.max(30,...dd.filter(Boolean).map(x=>Math.ceil(x)+7)));const x0=X[0];
  const xs=d=>8+(W-16)*(d-x0)/(end-x0),lo=Math.min(goal,...Y)-1,hi=Math.max(...Y)+1,ys=v=>8+(Hh-24)*(hi-v)/(hi-lo);
  const pr=s2=>`M${xs(0)} ${ys(now)}L${xs(end)} ${ys(Math.max(goal-2,now+s2*end))}`;
  s.innerHTML=`<line x1="0" x2="${W}" y1="${ys(goal)}" y2="${ys(goal)}" class="fc-g"/><text x="${W-6}" y="${ys(goal)-5}" text-anchor="end" class="fc-tx">cíl ${f1(goal)}</text>
   <path d="M${xs(0)} ${ys(now)}L${xs(end)} ${ys(Math.max(goal-2,now+sl[0]*end))}L${xs(end)} ${ys(Math.min(hi,now+sl[2]*end))}Z" class="fc-fan"/>
   ${T.map((x,i)=>`<circle cx="${xs(X[i])}" cy="${ys(x.kg)}" r="2.5" class="fc-pt"/>`).join('')}<path d="${T.map((x,i)=>(i?'L':'M')+xs(X[i]).toFixed(1)+' '+ys(x.t).toFixed(1)).join('')}" class="fc-tr"/>
   <path d="${pr(sl[1])}" class="fc-m"/><line x1="${xs(0)}" x2="${xs(0)}" y1="0" y2="${Hh-14}" class="fc-now"/><text x="${xs(0)+4}" y="${Hh-2}" class="fc-tx">dnes</text>`;
  s.__pts=dd.map((x,i)=>x?{x:xs(Math.min(end,x)),y:ys(goal),t:`${lab[i]}: ${DNAME(addDays(Math.round(x)))}`}:null).filter(Boolean).concat(T.map((x,i)=>({x:xs(X[i]),y:ys(x.kg),t:`${DNAME(x.d)}: ${f1(x.kg)} kg`})));
  if(!s.__bound){s.__bound=1;s.classList.add('ichart');const tip=document.querySelector('.ctip');s.addEventListener('pointermove',e=>{const r=s.getBoundingClientRect(),px=e.clientX-r.left;let best=null,bd=1e9;s.__pts.forEach(p=>{const d=Math.abs(p.x-px);if(d<bd){bd=d;best=p}});if(best&&tip){tip.textContent=best.t;tip.hidden=false;tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left+best.x-tip.offsetWidth/2))+'px';tip.style.top=(r.top+best.y-tip.offsetHeight-12)+'px'}});s.addEventListener('pointerleave',()=>{if(tip)tip.hidden=true})}}

/* ===== 23: odznaky s úrovněmi + sezónní výzva ===== */
const TIERS=['Bronz','Stříbro','Zlato','Platina','Diamant'];
function tierDefs(){const lost=Math.max(0,S.start-trendW()),gymN=Object.keys(S.done).filter(d=>S.done[d]&&planFor(d).a==='sila').length+Object.keys(S.rpe||{}).length;
  const wd=Object.keys(S.water||{}).filter(d=>(S.water[d]||0)>=glassT(d)).length;
  return[['🚴','Kilometry',totalKm(),[100,500,1500,3000,6000],'km'],['🛼','Brusle',S.rides.filter(r=>r.a==='brusle').reduce((a,r)=>a+(r.km||0),0),[25,100,300,750,1500],'km'],
   ['⏱','Aktivity',S.rides.length,[10,50,150,300,600],''],['⚖️','Shozená kila',lost,[2,5,8,12,15],'kg'],['🔥','Nejdelší série',bestStreak(),[7,21,45,90,180],'dní'],
   ['🏋️','Posilování',gymN,[10,30,75,150,300],'×'],['💧','Dny s pitím',wd,[7,30,90,180,365],'dní'],['📒','Zapsané dny',Object.keys(S.eat).filter(d=>eaten(d).kc>0).length,[14,60,150,250,365],'dní']]}
function season(){const m=+TODAY.slice(5,7),y=+TODAY.slice(0,4);
  if(m===12||m<=2){const s=m===12?`${y}-12-01`:`${y-1}-12-01`,e=m===12?`${y+1}-02-28`:`${y}-02-28`;return{n:'Zimní dříč',t:'300 km na rotopedu nebo kole od prosince do února',s,e,v:S.rides.filter(r=>r.d>=s&&r.d<=e&&['rotoped','kolo'].includes(r.a)).reduce((a,r)=>a+(r.km||(r.a==='rotoped'?r.min/60*22:0)),0),g:300,u:'km'}}
  if(m<=5){const s=`${y}-03-01`,e=`${y}-05-31`;return{n:'Jarní brusle',t:'150 km na bruslích za jaro',s,e,v:S.rides.filter(r=>r.d>=s&&r.d<=e&&r.a==='brusle').reduce((a,r)=>a+(r.km||0),0),g:150,u:'km'}}
  if(m<=8){const s=`${y}-06-01`,e=`${y}-08-31`;return{n:'Letní stovka',t:'600 km za léto a aspoň jedna jízda přes 60 km',s,e,v:S.rides.filter(r=>r.d>=s&&r.d<=e).reduce((a,r)=>a+(r.km||0),0),g:600,u:'km',x:S.rides.some(r=>r.d>=s&&r.d<=e&&r.km>=60)}}
  const s=`${y}-09-01`,e=`${y}-11-30`;return{n:'Podzimní vytrvalost',t:'36 tréninků za podzim (3× týdně)',s,e,v:(()=>{let c=0;for(let d=s;d<=e&&d<=TODAY;d=addDays(1,d))if(trainedOn(d))c++;return c})(),g:36,u:'tréninků'}}
function tierCard(){const c=card('pokrok','tierCard',`<div class="cardh"><h2>Odznaky s úrovněmi</h2><span class="mut small" id="tierN"></span></div><div class="sea" id="sea"></div><div class="tiers" id="tiers"></div>`,'#chal');if(!c)return;
  const D0=tierDefs();let got=0;const seen=UI.tiers||{},nw=[];
  c.querySelector('#tiers').innerHTML=D0.map(([ic,n,v,th,u])=>{const t=th.filter(x=>v>=x).length;got+=t;if(seen[n]!=null&&t>seen[n])nw.push([n,t]);seen[n]=t;const nx=th[t],pv=t?th[t-1]:0;const p=nx?Math.min(100,(v-pv)/(nx-pv)*100):100;
    return`<div class="tier t${t}"><span class="ti">${ic}</span><div><b>${n}</b><small>${t?TIERS[t-1]:'Bez úrovně'} · ${Math.round(v*10)/10} ${u}</small><div class="tbar2"><i style="width:${p.toFixed(0)}%"></i></div><small class="mut">${nx?`další úroveň (${TIERS[t]}) při ${nx} ${u}`:'maximální úroveň'}</small></div></div>`}).join('');
  c.querySelector('#tierN').textContent=`${got}/${D0.length*5} úrovní`;const first=UI.tiers==null;UI.tiers=seen;saveUI();if(!first&&nw.length&&!window.DEMO)setTimeout(()=>celebrate(`${TIERS[nw[0][1]-1]}: ${nw[0][0]}`,'Odznak postoupil o úroveň výš','★'),600);
  const z=season(),pc=Math.min(100,z.v/z.g*100),left=Math.max(0,Math.round((D(z.e)-D(TODAY))/864e5));
  c.querySelector('#sea').innerHTML=`<div class="sea-c ${pc>=100&&(z.x!==false)?'done':''}"><div><span class="tag">Sezónní výzva</span><b>${z.n}</b><small>${z.t}</small></div><div class="sea-r"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="18" class="p" style="stroke-dasharray:${(113*pc/100).toFixed(1)} 113"/></svg><b>${Math.round(pc)} %</b></div><small class="mut">${Math.round(z.v)} / ${z.g} ${z.u}${z.x===false?' · chybí jízda přes 60 km':''} · zbývá ${left} dní</small></div>`}

/* ===== 29: report do PDF ===== */
function repHTML(k){const[a,b,name]=range(k),s=sum(a,b);const T=trendSeries().filter(x=>x.d>=a&&x.d<=b);const W=640,Hh=180;let ch='';
  if(T.length>1){const mn=Math.min(...T.map(x=>x.kg))-.5,mx=Math.max(...T.map(x=>x.kg))+.5,t0=D(T[0].d),sp=Math.max(1,D(T[T.length-1].d)-t0),X=d=>30+(W-40)*(D(d)-t0)/sp,Y=v=>10+(Hh-30)*(mx-v)/(mx-mn);
    ch=`<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}"><g font-size="10" fill="#666">${[mx,(mx+mn)/2,mn].map(v=>`<text x="0" y="${Y(v)+3}">${f1(v)}</text><line x1="30" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eee"/>`).join('')}</g>${T.map(x=>`<circle cx="${X(x.d)}" cy="${Y(x.kg)}" r="2.5" fill="#bbb"/>`).join('')}<path d="${T.map((x,i)=>(i?'L':'M')+X(x.d).toFixed(1)+' '+Y(x.t).toFixed(1)).join('')}" fill="none" stroke="#e3412a" stroke-width="2.5"/></svg>`}
  const wk={};for(let d=monday(a);d<=b;d=addDays(7,d))wk[d]=1;
  const wrows=Object.keys(wk).map(m=>{const e=addDays(6,m),R=S.rides.filter(r=>r.d>=m&&r.d<=e),days=Array.from({length:7},(_,i)=>addDays(i,m)).filter(d=>d<=TODAY),fed=days.filter(d=>eaten(d).kc>0);
    return`<tr><td>${DNAME(m)}</td><td>${days.filter(trainedOn).length}</td><td>${f1(R.reduce((x,r)=>x+(r.km||0),0))}</td><td>${fed.length?Math.round(fed.reduce((x,d)=>x+eaten(d).kc,0)/fed.length):'–'}</td><td>${tAt(e)!=null?f1(tAt(e>TODAY?TODAY:e)):'–'}</td></tr>`}).join('');
  const lifts=Object.entries(S.lift||{}).map(([n,h])=>{const best=h.reduce((x,y)=>Math.max(x,y.sets?Math.max(...y.sets.map(z=>e1(z[0],z[1]))):e1(y.kg,y.r)),0),l=h[h.length-1];return`<tr><td>${esc(n)}</td><td>${f1(l.kg)} kg × ${l.r}</td><td>${f1(best)} kg</td></tr>`}).join('');
  const dw=s.w0!=null&&s.w1!=null?s.w1-s.w0:null;
  return`<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><title>Report ${name} – Lehčí na kole</title><style>@page{size:A4;margin:16mm}body{font:11pt/1.45 Inter,system-ui,Arial,sans-serif;color:#111;margin:0}h1{font-size:22pt;margin:0 0 2mm}h2{font-size:13pt;margin:7mm 0 2mm;border-bottom:1px solid #ddd;padding-bottom:1mm}.k{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}.k div{border:1px solid #e5e5e5;border-radius:3mm;padding:3mm}.k b{display:block;font-size:16pt}.k span{color:#666;font-size:9pt}table{width:100%;border-collapse:collapse;font-size:10pt}td,th{text-align:left;padding:1.4mm 2mm;border-bottom:1px solid #eee}th{color:#666;font-weight:600}.m{color:#666}footer{margin-top:8mm;color:#888;font-size:8.5pt}</style></head><body>
   <h1>Report: ${name}</h1><p class="m">${DNAME(a)} – ${DNAME(b)} · ${S.age} let · ${S.h} cm · start ${f1(S.start)} kg · cíl ${f1(S.goal)} kg</p>
   <div class="k"><div><b>${dw==null?'–':(dw<=0?'−':'+')+f1(Math.abs(dw))} kg</b><span>změna trendu váhy</span></div><div><b>${Math.round(s.km)} km</b><span>${s.R.length} aktivit · ${Math.floor(s.min/60)} h ${s.min%60} min</span></div><div><b>${s.tr}</b><span>dní s pohybem z ${s.days}</span></div><div><b>${s.kcIn?Math.round(s.kcIn):'–'}</b><span>kcal denně (průměr, ${s.fed} dní)</span></div></div>
   <h2>Váha</h2>${ch||'<p class="m">Málo vážení v tomto období.</p>'}
   <h2>Po týdnech</h2><table><tr><th>Týden od</th><th>Dny s pohybem</th><th>km</th><th>kcal/den</th><th>Trend váhy</th></tr>${wrows}</table>
   <h2>Aktivity</h2><table><tr><th>Datum</th><th>Aktivita</th><th>Čas</th><th>km</th><th>kcal</th></tr>${s.R.sort((x,y)=>x.d<y.d?-1:1).map(r=>`<tr><td>${DNAME(r.d)}</td><td>${ANAME[r.a]||r.a}</td><td>${r.min} min</td><td>${r.km?f1(r.km):'–'}</td><td>${kc(r.kc)}</td></tr>`).join('')||'<tr><td colspan="5" class="m">Žádné aktivity</td></tr>'}</table>
   ${lifts?`<h2>Posilování</h2><table><tr><th>Cvik</th><th>Poslední série</th><th>Odhad maxima</th></tr>${lifts}</table>`:''}
   <footer>Vytvořeno v aplikaci Lehčí na kole ${DNAME(TODAY)}. Hodnoty kalorií jsou odhady.</footer></body></html>`}
function repPrint(k){const h=repHTML(k);const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  f.onload=()=>{try{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),4000)}catch(e){f.remove();dl('report.html',h);notify('Tisk tu není dostupný – stáhl jsem report, otevři ho a ulož jako PDF.','info')}};f.srcdoc=h}
function repCard(){const c=card('pokrok','repCard',`<h2>Report do PDF</h2><p class="mut small">Přehled pro sebe, trenéra nebo lékaře: váha s grafem, týdny, aktivity a posilování. V okně tisku zvol „Uložit jako PDF“.</p>
  <div class="seg seg-sm" id="repK"><button data-k="m" aria-pressed="true">Tento měsíc</button><button data-k="pm">Minulý měsíc</button><button data-k="30">30 dní</button><button data-k="y">Rok</button></div><div class="row" style="margin-top:8px"><button class="btn sm" id="repGo">Vytvořit PDF</button><button class="btn ghost sm" id="repDl">Stáhnout jako stránku</button></div>`,'#tierCard');if(!c||c.__b)return;c.__b=1;
  let k='m';c.querySelector('#repK').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;k=b.dataset.k;$$('#repK button',c).forEach(x=>x.setAttribute('aria-pressed',String(x===b)))};
  c.querySelector('#repGo').onclick=()=>repPrint(k);c.querySelector('#repDl').onclick=()=>dl(`report-${k}.html`,repHTML(k))}
window.repHTML=repHTML;

/* ===== 30: import kroků, spánku a tepu ===== */
function parseHealth(txt,name){let rows;txt=txt.replace(/^﻿/,'');
  if(/^\s*[\[{]/.test(txt)){let j=JSON.parse(txt);if(!Array.isArray(j))j=Object.values(j).find(Array.isArray)||[];const keys=[...new Set(j.flatMap(o=>Object.keys(o||{})))];rows=[keys,...j.map(o=>keys.map(k=>o[k]))]}
  else{rows=csvRows(txt);while(rows.length>1&&rows[0].length<2)rows.shift();if(rows.length>2&&rows[0].length<rows[1].length)rows.shift()}
  if(rows.length<2)return null;const h=rows[0].map(x=>String(x||'').trim().toLowerCase().replace(/^com\.samsung\.health\.[a-z_.]+\./,''));
  const find=(re,no)=>h.findIndex(x=>re.test(x)&&!(no&&no.test(x)));const fsl=/sleep|spán|span/.test((name||'').toLowerCase());
  const iD=find(/^(date|datum|day|den|day_time|start_time|start time|starttime|timestamp|time|create_time)$/),iDe=find(/^(end_time|end time|endtime)$/);
  const iS=find(/step|krok/,/goal|cíl|speed|distance|calor/);let iSl=find(/sleep.*(duration|minutes|hours|time)|^(sleep|spánek|spanek)$|^asleep/,/start|end|score|stage/);
  const iH=(()=>{const r=find(/rest.*heart|klidov|resting/);if(r>=0)return r;const a=find(/(average|avg|prům).*(heart|tep|bpm)|heart.*(average|avg)/);if(a>=0)return a;return find(/^(heart_rate|heart rate|tep|pulse|bpm|hr)$/)})();
  if(iSl<0&&fsl)iSl=find(/^(duration|minutes|hours|délka)$/);if(iD<0)return{err:'Nenašel jsem sloupec s datem.'};
  const toD=v=>{if(v==null||v==='')return null;if(/^\d{12,13}$/.test(String(v)))return ymd(new Date(+v));const s=String(v).trim();const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[0];const c=s.match(/^(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4})/);if(c)return`${c[3]}-${c[2].padStart(2,'0')}-${c[1].padStart(2,'0')}`;const t=Date.parse(s);return isFinite(t)?ymd(new Date(t)):null};
  const num=v=>{const x=parseFloat(String(v==null?'':v).replace(/\s/g,'').replace(',','.'));return isFinite(x)?x:null};
  const out={};rows.slice(1).forEach(r=>{let d=toD(r[iD]);if(!d)return;const o=out[d]||(out[d]={});
    if(iS>=0){const v=num(r[iS]);if(v!=null&&v<100000)o.st=Math.max(o.st||0,Math.round(v))}
    if(iSl>=0){let v=num(r[iSl]);if(v!=null&&v>0){v=v>2000?v/3.6e6:v>24?v/60:v;if(v<=16){const dd=iDe>=0&&toD(r[iDe])?toD(r[iDe]):d;const oo=out[dd]||(out[dd]={});oo.sl=(oo.sl||0)+v}}}
    else if(fsl&&iDe>=0){const a=Date.parse(r[iD])||+r[iD],b=Date.parse(r[iDe])||+r[iDe];if(a&&b&&b>a){const hh=(b-a)/3.6e6;if(hh<16){const dd=toD(r[iDe]);const oo=out[dd]||(out[dd]={});oo.sl=(oo.sl||0)+hh}}}
    if(iH>=0){const v=num(r[iH]);if(v!=null&&v>30&&v<220){o.hrs=(o.hrs||0)+v;o.hrn=(o.hrn||0)+1}}});
  return{days:out,cols:{steps:iS>=0,sleep:iSl>=0||(fsl&&iDe>=0),hr:iH>=0}}}
function healthCard(){const c=card('vic','hlCard',`<h2>Import ze zdravotních aplikací</h2><p class="mut small">Načti kroky, spánek a tep z exportu dat: Google Takeout (Fit / Fitbit – „Daily activity metrics“), Samsung Health (CSV), Garmin, Mi Fit / Zepp a další. Přímé napojení na Google Fit už Google ruší a Health Connect je jen pro nativní aplikace v Androidu.</p>
  <div class="row"><label class="btn sm" for="hlIn">Vybrat soubory (CSV, JSON)</label><input id="hlIn" type="file" accept=".csv,.json,text/csv,application/json" multiple hidden></div><div id="hlSum" class="mut small" style="margin-top:8px"></div>`,'#acct');if(!c)return;
  const hr=S.hr||{},d7=Array.from({length:7},(_,i)=>addDays(-i)).map(d=>hr[d]).filter(Boolean),d28=Array.from({length:28},(_,i)=>addDays(-7-i)).map(d=>hr[d]).filter(Boolean);
  const av=a=>a.reduce((x,y)=>x+y,0)/a.length;c.querySelector('#hlSum').innerHTML=Object.keys(hr).length?`Tep: průměr za 7 dní <b>${d7.length?Math.round(av(d7)):'–'}</b> tepů/min${d28.length&&d7.length?` (předtím ${Math.round(av(d28))}${av(d7)-av(d28)>4?' – vyšší tep může znamenat únavu nebo nemoc, zvaž lehčí trénink':''})`:''}.`:'';
  if(c.__b)return;c.__b=1;c.querySelector('#hlIn').onchange=async e=>{const F=[...e.target.files];e.target.value='';const all={};const cols={steps:0,sleep:0,hr:0};
    for(const f of F){try{const r=parseHealth(await f.text(),f.name);if(!r||r.err){notify(`${f.name}: ${r&&r.err||'neznámý formát'}`,'err');continue}Object.entries(r.days).forEach(([d,o])=>{const a=all[d]||(all[d]={});if(o.st)a.st=Math.max(a.st||0,o.st);if(o.sl)a.sl=(a.sl||0)+o.sl;if(o.hrn){a.hrs=(a.hrs||0)+o.hrs;a.hrn=(a.hrn||0)+o.hrn}});Object.keys(cols).forEach(k=>{if(r.cols[k])cols[k]=1})}catch(_){notify(`${f.name}: soubor se nepodařilo přečíst`,'err')}}
    const D1=Object.keys(all).filter(d=>d<=TODAY).sort();if(!D1.length){notify('V souborech nejsou žádná data po dnech.','err');return}
    const nS=D1.filter(d=>all[d].st).length,nL=D1.filter(d=>all[d].sl).length,nH=D1.filter(d=>all[d].hrn).length;
    modal({title:'Import zdravotních dat',body:`<div class="pstat"><div><b>${nS}</b><span>dní s kroky</span></div><div><b>${nL}</b><span>dní se spánkem</span></div><div><b>${nH}</b><span>dní s tepem</span></div></div><p class="mut small">Období ${DNAME(D1[0])} – ${DNAME(D1[D1.length-1])}. Kroky přepíšou nižší ručně zapsané hodnoty, spánek doplní jen dny bez zápisu.</p>`,
      actions:[{label:'Importovat',fn:()=>{upd(()=>{S.hr=S.hr||{};D1.forEach(d=>{const o=all[d];if(o.st)S.steps[d]=Math.max(S.steps[d]||0,o.st);if(o.sl){const m=S.mood[d]||(S.mood[d]={});if(m.s==null)m.s=Math.round(o.sl*2)/2}if(o.hrn)S.hr[d]=Math.round(o.hrs/o.hrn)})});notify(`Importováno ${D1.length} dní`)}},{label:'Zrušit',ghost:true}]})}}
window.parseHealth=parseHealth;

PX.after(()=>{const p=document.getElementById('pokrok');if(p&&!p.hidden){wrapCard();fcCard();tierCard();repCard()}const v=document.getElementById('vic');if(v&&!v.hidden)healthCard()});
try{const o=progress;progress=function(){const r=o.apply(this,arguments);try{wrapCard();fcCard();tierCard();repCard()}catch(e){console.warn(e)}return r}}catch(e){}
document.addEventListener('click',e=>{if(e.target.closest('nav button[data-t="vic"]'))setTimeout(healthCard,80)});
})();
