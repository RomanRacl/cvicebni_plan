/* ================= FUNKCE BEZ AI ================= */
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
/* ---------- hledání ve všech potravinách ---------- */
function foodIndex(){return[...FDB.map((f,i)=>({id:'d:'+i,n:f[0],kc:f[1],p:f[2],u:'g',por:f[3],pl:f[4],k:norm(f[0]+' '+f[5])})),
  ...Object.keys(I).filter(k=>k!=='protein').map(k=>({id:'i:'+k,n:I[k][0],kc:I[k][1],p:I[k][2],u:'g',por:I[k][5]||100,pl:I[k][5]?'1 ks':'100 g',k:norm(I[k][0])})),
  ...S.foods.map(f=>({id:'f:'+f.id,n:f.n,kc:f.kc,p:f.p,u:'g',por:f.por||100,pl:f.por?'porce':'100 g',k:norm(f.n)})),
  ...S.recipes.map(r=>{const v=recipeVals(r);return{id:'r:'+r.id,n:r.n+' (recept)',kc:v.kc,p:v.p,u:'porce',por:1,pl:'porce',k:norm(r.n)}})]}
function findFood(q){const t=norm(q);if(!t)return null;const toks=t.split(' ').filter(w=>w.length>1);const L=foodIndex();let best=null,bs=0;
  for(const f of L){let s=0;if(f.k===t)s=100;else if(f.k.startsWith(t))s=80;else if(f.k.includes(t))s=60;else{const hit=toks.filter(w=>f.k.includes(w.slice(0,Math.max(3,w.length-2)))).length;s=hit?hit/toks.length*50:0}
    if(f.id.startsWith('d:'))s+=2;if(s>bs){bs=s;best=f}}return bs>=25?best:null}
/* ---------- rychlý zápis bez AI ---------- */
const NUMW={jeden:1,jedna:1,jedno:1,dva:2,dve:2,tri:3,ctyri:4,pet:5,sest:6,pul:.5,pulka:.5};
function parseQuick(text){const acts=[],miss=[];const parts=text.split(/,(?!\d)|[;\n]+|\s+a\s+|\s+plus\s+/i).map(s=>s.trim()).filter(Boolean);
  const exNames=Object.keys(EXG).map(k=>[k,norm(EXG[k].n)]).sort((a,b)=>b[1].length-a[1].length);
  for(const raw of parts){const s=norm(raw).replace(/(\d) (\d)(?=\d{2}\b)/g,'$1$2'),num=raw.replace(',','.');let m;
    if(m=s.match(/^(?:vaha|vazim|vahu)\D*(\d{2,3}(?: \d)?)/)){acts.push({type:'weight',kg:parseFloat(num.match(/\d{2,3}(?:\.\d)?/)[0])});continue}
    if(m=s.match(/(\d+)\s*(?:sklenic|skl|sklenice)/)){acts.push({type:'water',glasses:+m[1]});continue}
    if(m=s.match(/(\d+(?: \d)?)\s*l(?:itr)?u? vod/)){acts.push({type:'water',glasses:Math.round(parseFloat(num.match(/\d+(?:\.\d)?/)[0])*4)});continue}
    if(m=s.match(/(\d{3,6})\s*krok/)){acts.push({type:'steps',count:+m[1]});continue}
    if(m=s.match(/(?:spal|spanek|spani)\D*(\d+(?: \d)?)/)){acts.push({type:'sleep',hours:parseFloat(num.match(/\d+(?:\.\d)?/)[0])});continue}
    if(m=s.match(/(kolo|brusle|rotoped|trenazer|chuze|prochazka|beh|led|posilovani)\D{0,12}(\d+)\s*(?:min|minut)(?:\D{0,12}(\d+(?: \d)?)\s*km)?/)){
      const A={trenazer:'rotoped',chuze:'chuze',prochazka:'chuze',beh:'beh',posilovani:'sila'}[m[1]]||m[1];acts.push({type:'ride',activity:A,min:+m[2],km:m[3]?parseFloat(m[3].replace(' ','.')):0});continue}
    const ex=exNames.find(e=>s.includes(e[1])||s.includes(e[1].split(' ')[0])&&e[1].split(' ')[0].length>4);
    if(ex&&/\d/.test(s)){const kg=(s.match(/(\d+(?: \d)?)\s*(?:kg|kilo)/)||[])[1],sx=s.match(/(\d+)\s*x\s*(\d+)/)||s.match(/(\d+)\s*seri\D*(\d+)/),r=s.match(/(\d+)\s*(?:opak|krat)/);
      acts.push({type:'lift',exercise:EXG[ex[0]].n,kg:kg?parseFloat(kg.replace(' ','.')):0,sets:sx?+sx[1]:1,reps:sx?+sx[2]:r?+r[1]:10});continue}
    let q=1,g=null,rest=s;const mq=s.match(/^(\d+(?: \d+)?)\s*(g|gramu|kg|ks|kusy|kusu|porce|porci|platky|platek|platku|krajice|krajic|sklenice|lzice|lzic|kelimek|kelimky)?\s+(.*)$/);
    if(mq){const n=parseFloat(mq[1].replace(' ','.'));rest=mq[3];if(mq[2]&&mq[2].startsWith('g'))g=n;else if(mq[2]==='kg')g=n*1000;else q=n}
    else{const w=s.split(' ')[0];if(NUMW[w]!=null){q=NUMW[w];rest=s.slice(w.length).trim()}}
    const f=findFood(rest);if(!f){miss.push(raw);continue}
    const grams=g!=null?g:f.u==='porce'?null:q*f.por,factor=f.u==='porce'?q:grams/100;
    acts.push({type:'food',name:`${f.n} (${f.u==='porce'?f1(q)+' porce':Math.round(grams)+' g'})`,kcal:f.kc*factor,protein:f.p*factor})}
  return{acts,miss}}
/* ---------- čtečka čárových kódů + Open Food Facts ---------- */
let scanStream=null,scanTimer=null;
async function scanOpen(){$('scan').hidden=false;$('scanMsg').textContent='Namiř kameru na čárový kód.';const v=$('scanVid');
  if(!('BarcodeDetector' in window)){$('scanMsg').textContent='Tento prohlížeč neumí číst kódy kamerou (funguje v Chrome na Androidu). Napiš číslo pod čárovým kódem.';v.hidden=true;return}
  try{scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});v.hidden=false;v.srcObject=scanStream;await v.play();
    const det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});
    scanTimer=setInterval(async()=>{try{const c=await det.detect(v);if(c&&c[0]){const code=c[0].rawValue;scanClose();lookupCode(code)}}catch(e){}},350)}
  catch(e){$('scanMsg').textContent='Kamera není dostupná. Povol ji v prohlížeči, nebo napiš číslo kódu.';v.hidden=true}}
function scanClose(){clearInterval(scanTimer);if(scanStream)scanStream.getTracks().forEach(t=>t.stop());scanStream=null;$('scan').hidden=true}
async function lookupCode(code){code=String(code).replace(/\D/g,'');if(code.length<8)return;const out=$('qlOut');out.innerHTML='<p class="mut"><span class="spin"></span>Hledám výrobek '+esc(code)+'…</p>';
  try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_cs,brands,nutriments,serving_quantity`);const j=await r.json();
    const p=j&&j.product;const nu=p&&p.nutriments||{};const k=+nu['energy-kcal_100g']||(nu.energy_100g?nu.energy_100g/4.184:NaN);
    if(!p||isNaN(k)){out.innerHTML=`<p class="mut">Výrobek ${esc(code)} v databázi Open Food Facts není nebo nemá hodnoty. Ulož si ho ručně v Jídle → Moje potraviny.</p>`;return}
    const nm=String(p.product_name_cs||p.product_name||'Výrobek').slice(0,50)+(p.brands?` (${String(p.brands).split(',')[0].slice(0,20)})`:''),pr=+nu.proteins_100g||0,sv=Math.round(+p.serving_quantity||100);
    out.innerHTML=`<div class="card" style="margin:0;box-shadow:none"><b>${esc(nm)}</b><p class="mut small">Na 100 g: ${kc(k)} kcal · ${f1(pr)} g bílkovin · ${f1(+nu.carbohydrates_100g||0)} g sacharidů · ${f1(+nu.fat_100g||0)} g tuků</p>
      <div class="row"><input id="bcG" type="number" value="${sv}" style="width:100px" inputmode="numeric" aria-label="Gramy"> g <button class="btn" id="bcAdd">Přidat do dneška</button><button class="btn ghost sm" id="bcSave">Uložit do mých potravin</button></div><p class="hint">Data: Open Food Facts</p></div>`;
    $('bcAdd').onclick=()=>{const g=+$('bcG').value||100;applyActions([{type:'food',name:`${nm} (${g} g)`,kcal:k*g/100,protein:pr*g/100}]);out.innerHTML=''};
    $('bcSave').onclick=()=>{upd(()=>S.foods.push({id:'f'+Date.now(),n:nm,kc:Math.round(k),p:pr,por:sv}));$('bcSave').textContent='Uloženo ✓'}}
  catch(e){out.innerHTML='<p class="mut">Nepodařilo se spojit s databází výrobků. Jsi online?</p>'}}
$('scanBtn').onclick=scanOpen;$('scanX').onclick=scanClose;$('scanGo').onclick=()=>{const c=$('scanCode').value;scanClose();lookupCode(c)};
/* ---------- rádce ---------- */
let artCat='Vše',artQ='',artOpen=null;
function radce(){const cats=['Vše',...new Set(ART.map(a=>a[1]))],box=$('rdBody');
  if(artOpen!=null){const a=ART[artOpen];box.innerHTML=`<button class="btn ghost sm" id="rdBack">‹ Zpět</button><h2 style="margin:12px 0 4px">${a[0]}</h2><span class="tag">${a[1]}</span>${a[2].split('\n').map(p=>`<p>${p}</p>`).join('')}`;$('rdBack').onclick=()=>{artOpen=null;radce()};return}
  const q=norm(artQ),L=ART.map((a,i)=>[a,i]).filter(([a])=>(artCat==='Vše'||a[1]===artCat)&&(!q||norm(a[0]+' '+a[2]).includes(q)));
  box.innerHTML=`<input id="rdQ" placeholder="Hledat: koleno, alkohol, protein…" value="${esc(artQ)}" style="width:100%"><div class="seg" style="margin-top:10px">${cats.map(c=>`<button data-rc="${c}" aria-pressed="${c===artCat}">${c}</button>`).join('')}</div>`+
   (L.length?L.map(([a,i])=>`<button class="ex" data-ra="${i}" style="width:100%;background:none;border:0;border-bottom:1px dashed var(--line);color:var(--ink);text-align:left;cursor:pointer;font:inherit"><span><b>${a[0]}</b><br><span class="mut small">${a[2].slice(0,90)}…</span></span><span class="tag">${a[1]}</span></button>`).join(''):'<p class="mut">Nic nenalezeno.</p>');
  $('rdQ').oninput=e=>{artQ=e.target.value;const pos=e.target.selectionStart;radce();const i=$('rdQ');i.focus();i.setSelectionRange(pos,pos)}}
$('rdBody').onclick=e=>{const c=e.target.closest('[data-rc]'),a=e.target.closest('[data-ra]');if(c){artCat=c.dataset.rc;radce()}if(a){artOpen=+a.dataset.ra;radce();$('rdBody').scrollTop=0}};
$('rdClose').onclick=()=>{$('radce').hidden=true};$('radce').onclick=e=>{if(e.target===$('radce'))$('radce').hidden=true};
/* ---------- denní plán a rozbor týdne (pravidla) ---------- */
function dayPlan(){const p=planFor(TODAY),r=readiness(TODAY),M=dayMenu(TODAY),y=addDays(-1),Ey=eaten(y),L=[];
  L.push(`Trénink: ${p.id==='rest'?'odpočinek, dej si procházku nebo mobilitu':sesTitle(p,TODAY)+', '+Math.round(mins(p)*(p.a==='sila'?1:lightF(TODAY)))+' min'}${r!=null?` · připravenost ${r} %`:''}${WX&&WX.today&&WX.today.bad&&p.z&&!indoor(TODAY)?' · venku nevlídno, zvaž variantu pod střechou':''}.`);
  L.push(`Jídlo: ${kc(target(TODAY))} kcal a ${prot()} g bílkovin. K obědu ${(M.meals.find(m=>m.si===2)||M.meals[0]).n.toLowerCase()}.`);
  L.push(`Pití: ${f1(glassT(TODAY)*.25)} l vody${isTrain(TODAY)?' (tréninkový den)':''}.`);
  const tips=[];if(Ey.kc>0&&Ey.p<prot()*.8)tips.push(`Včera jen ${Math.round(Ey.p)} g bílkovin. Přidej tvaroh nebo skyr ke svačině.`);
  if(Ey.kc>target(y)+250)tips.push(`Včera o ${kc(Ey.kc-target(y))} kcal nad cílem. V pohodě, dnes prostě podle plánu.`);
  const sl=(S.mood[TODAY]||{}).s;if(sl!=null&&sl<6.5)tips.push('Krátký spánek zvyšuje hlad. Měj po ruce bílkovinnou svačinu a večer jdi dřív spát.');
  if(!trainedOn(y)&&planFor(y).id!=='rest')tips.push('Včera trénink vypadl, dnes ho nevynech: pravidlo „nikdy dvakrát za sebou“.');
  if((S.steps[y]??10000)<5000)tips.push('Včera málo kroků. Zkus dnes 2 procházky po 15 minutách.');
  if(!tips.length)tips.push('Včera dobrý den. Jen tak dál!');L.push('Pozor: '+tips[0]);
  $('dpOut').innerHTML=L.map(x=>`<div class="ex" style="grid-template-columns:1fr"><span>${esc(x)}</span></div>`).join('')}
function ruleReview(){const days=[1,2,3,4,5,6,7].map(i=>addDays(-i)),fed=days.filter(d=>eaten(d).kc>0),good=[],bad=[],todo=[];
  const avgK=fed.length?fed.reduce((a,d)=>a+eaten(d).kc,0)/fed.length:0,avgP=fed.length?fed.reduce((a,d)=>a+eaten(d).p,0)/fed.length:0,tr=trainDays(days[6],days[0]),plan=days.filter(d=>planFor(d).id!=='rest').length;
  const sl=days.map(d=>(S.mood[d]||{}).s).filter(x=>x!=null),avgS=sl.length?sl.reduce((a,b)=>a+b,0)/sl.length:null,wat=days.reduce((a,d)=>a+(S.water[d]||0),0)/7,t0=trendAt(days[6]),t1=trendW();
  if(fed.length<4){bad.push(`Jídlo zapsané jen ${fed.length} ze 7 dní`);todo.push('Zapisuj jídlo aspoň 5 dní v týdnu, i odhadem. Bez dat nejde poradit.')}
  else{if(Math.abs(avgK-baseK())<=150)good.push(`Kalorie v cíli (průměr ${kc(avgK)} kcal)`);else if(avgK>baseK())bad.push(`Průměrně o ${kc(avgK-baseK())} kcal nad cílem`),todo.push('Hlídej svačiny, pití a víkendy, tam bývá nejvíc navíc.');else{bad.push(`Průměrně o ${kc(baseK()-avgK)} kcal pod cílem`);todo.push('Nejez moc málo, přidej porci přílohy. Velký schodek bere svaly a energii.')}
    if(avgP>=prot()*.9)good.push(`Bílkoviny v pořádku (${Math.round(avgP)} g)`);else{bad.push(`Málo bílkovin (${Math.round(avgP)} z ${prot()} g)`);todo.push('Ke každému jídlu přidej zdroj bílkovin: tvaroh, skyr, vejce, maso, luštěniny.')}}
  if(tr>=plan)good.push(`Všechny plánované tréninky (${tr})`);else{bad.push(`Tréninky ${tr} z ${plan}`);todo.push('Naplánuj si tréninky do kalendáře na konkrétní čas (Víc → Připomínky).')}
  if(avgS!=null){if(avgS>=7)good.push(`Spánek ${f1(avgS)} h`);else{bad.push(`Spánek jen ${f1(avgS)} h`);todo.push('Posuň večerku o 30 minut dřív, poslední káva do 14 h.')}}
  if(wat>=8)good.push(`Pitný režim ${f1(wat*.25)} l denně`);else todo.push('Pij víc: měj u sebe láhev a odškrtávej sklenice.');
  const dw=t0!=null?t1-t0:null;
  $('rrOut').innerHTML=`${dw!=null?`<p><b>Trend váhy za týden: ${dw>0?'+':''}${f1(dw)} kg</b> ${!maint()&&dw<-1.3?'· moc rychle, přidej trochu jídla':!maint()&&dw>-.2&&fed.length>=5?'· pomalu, viz doporučení':''}</p>`:''}
   <b>Co se povedlo</b><ul class="tips">${(good.length?good:['Začátek je za tebou, to se počítá.']).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   ${bad.length?`<b style="display:block;margin-top:8px">Co brzdí</b><ul class="tips warn">${bad.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
   <b style="display:block;margin-top:8px">Na příští týden</b><ul class="tips">${(todo.length?todo.slice(0,3):['Drž současný režim, funguje.']).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`}
/* ---------- počasí (Open-Meteo, bez klíče) ---------- */
let WX=null;const WXC=c=>c===0?'jasno':c<=2?'polojasno':c===3?'zataženo':c<=48?'mlha':c<=57?'mrholení':c<=67?'déšť':c<=77?'sníh':c<=82?'přeháňky':c<=86?'sněhové přeháňky':'bouřky';
async function wxLoad(){if(!S.loc)return;try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${S.loc.lat}&longitude=${S.loc.lon}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max&timezone=auto&forecast_days=7`);
  const j=await r.json(),d=j.daily;WX={days:d.time.map((t,i)=>{const pp=d.precipitation_probability_max[i]??0,tx=d.temperature_2m_max[i],w=d.windspeed_10m_max[i],c=d.weathercode[i];
    const bad=pp>=60||c>=61&&c<=99||tx<3||w>40,ok=!bad&&(pp>=30||tx<10||w>25);return{t,pp,tx,tn:d.temperature_2m_min[i],w,c,bad,ok,best:!bad&&!ok}})};WX.today=WX.days.find(x=>x.t===TODAY);
  if(!$('trenink').hidden)wxCard();if(!$('dnes').hidden){todayCard();dayPlan()}}catch(e){WX={err:1};if(!$('trenink').hidden)wxCard()}}
function wxCard(){const box=$('wx');if(!S.loc){box.innerHTML=`<p class="mut small">Nastav místo a aplikace ti řekne, kdy se hodí kolo a brusle venku a kdy raději pod střechou.</p><div class="row"><button class="btn sm" id="wxGeo">Použít moji polohu</button><input id="wxCity" placeholder="nebo město" style="flex:1"><button class="btn ghost sm" id="wxFind">Hledat</button></div>`}
  else if(!WX)box.innerHTML=`<p class="mut"><span class="spin"></span>Načítám počasí pro ${esc(S.loc.name)}…</p>`;
  else if(WX.err)box.innerHTML='<p class="mut">Počasí se nepodařilo načíst.</p>';
  else box.innerHTML=`<p class="mut small">${esc(S.loc.name)} · <button class="btn ghost sm" id="wxReset">změnit</button></p><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center">${WX.days.map(d=>`<div style="padding:8px 2px;border-radius:12px;background:${d.bad?'color-mix(in srgb,var(--red) 15%,transparent)':d.best?'color-mix(in srgb,var(--lime) 18%,transparent)':'var(--soft)'}"><b style="font:700 15px var(--head)">${d.t===TODAY?'Dnes':DAYS[wdOf(d.t)]}</b><div style="font:600 15px var(--mono)">${Math.round(d.tx)}°</div><div class="small mut">${d.pp}%</div><div style="font-size:11px">${WXC(d.c)}</div></div>`).join('')}</div>
   <p class="mut small">Zelená = ideální na kolo/brusle, červená = raději pod střechu (déšť, pod 3 °C nebo silný vítr).</p>`;
  if($('wxGeo'))$('wxGeo').onclick=()=>{navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{upd(()=>S.loc={lat:+p.coords.latitude.toFixed(3),lon:+p.coords.longitude.toFixed(3),name:'Moje poloha'});WX=null;wxLoad()},()=>{box.insertAdjacentHTML('beforeend','<p class="mut small">Poloha není povolená, zadej město.</p>')}):0};
  if($('wxFind'))$('wxFind').onclick=async()=>{const q=$('wxCity').value.trim();if(!q)return;try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=cs`),j=await r.json(),g=j.results&&j.results[0];
    if(!g){box.insertAdjacentHTML('beforeend','<p class="mut small">Město nenalezeno.</p>');return}upd(()=>S.loc={lat:+g.latitude.toFixed(3),lon:+g.longitude.toFixed(3),name:g.name});WX=null;wxLoad()}catch(e){}};
  if($('wxReset'))$('wxReset').onclick=()=>{upd(()=>S.loc=null);WX=null}}
/* ---------- připomínky do kalendáře (.ics) ---------- */
function icsCard(){const R=S.rem||{w:1,wt:'07:00',t:1,tt:'17:30',v:1,m:1,s:1};
  $('ics').innerHTML=`<p class="mut small">Stáhni soubor s opakovanými připomínkami a otevři ho v telefonu: přidá se do kalendáře (Google, Apple) a bude ti chodit upozornění.</p>
   ${[['w','Vážení (po, st, pá)','wt'],['t','Trénink podle plánu','tt'],['v','Pitný režim (10:00, 14:00, 18:00)'],['s','Doplňky ráno (8:00)'],['m','Měření a fotka (každé 2 týdny, neděle 9:00)']].map(x=>`<label class="cl" style="margin:8px 0"><input type="checkbox" class="ck" data-rem="${x[0]}" ${R[x[0]]?'checked':''}><span style="flex:1">${x[1]}</span>${x[2]?`<input type="time" data-remt="${x[2]}" value="${R[x[2]]}" style="width:120px">`:''}</label>`).join('')}
   <button class="btn" id="icsGo">Stáhnout připomínky do kalendáře</button>`;
  $('ics').onchange=e=>{const k=e.target.dataset.rem,t=e.target.dataset.remt;if(k||t)upd(()=>{S.rem={...R,...(k?{[k]:e.target.checked}:{}),...(t?{[t]:e.target.value}:{})}})};
  $('icsGo').onclick=()=>{const R2=S.rem||R,BD=['MO','TU','WE','TH','FR','SA','SU'],st=addDays(0).replace(/-/g,''),ev=[];let n=0;
    const add=(title,time,rule,desc)=>{const [h,m]=time.split(':');ev.push(['BEGIN:VEVENT',`UID:lehci-${Date.now()}-${n++}@lehcinakole`,`DTSTAMP:${st}T000000Z`,`DTSTART:${st}T${h}${m}00`,`DURATION:PT15M`,`RRULE:${rule}`,`SUMMARY:${title}`,`DESCRIPTION:${desc}`,'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${title}`,'TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n'))};
    if(R2.w)add('Vážení – Lehčí na kole',R2.wt,'FREQ=WEEKLY;BYDAY=MO,WE,FR','Ráno nalačno, zapiš do aplikace.');
    if(R2.t){const P=weekPlan();const days=P.map((p,i)=>p.id!=='rest'?BD[i]:null).filter(Boolean);if(days.length)add('Trénink – Lehčí na kole',R2.tt,`FREQ=WEEKLY;BYDAY=${days.join(',')}`,'Dnešní trénink najdeš v aplikaci.')}
    if(R2.v)['10:00','14:00','18:00'].forEach(t=>add('Napij se',t,'FREQ=DAILY','Sklenice vody.'));
    if(R2.s)add('Doplňky – kreatin, vitamin D','08:00','FREQ=DAILY','Odškrtni v aplikaci.');
    if(R2.m)add('Měření pasu a fotka',  '09:00','FREQ=WEEKLY;INTERVAL=2;BYDAY=SU','Pas, krk a fotka do aplikace.');
    const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lehci na kole//CS','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR'].join('\r\n');dl('lehci-na-kole-pripominky.ics',ics)}}
/* ---------- instalace jako aplikace ---------- */
let instEv=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;if($('instBtn'))$('instBtn').hidden=false});
$('instBtn').onclick=async()=>{if(!instEv)return;instEv.prompt();try{await instEv.userChoice}catch(e){}instEv=null;$('instBtn').hidden=true};
/* ---------- účet ---------- */
function acctCard(){const b=$('acct'),fb=window.__fb;
  if(!window.FIREBASE_CONFIG){b.innerHTML='<p class="mut small">Cloud (Firebase) není nastavený, data jsou jen v tomto zařízení. Jak ho zapnout, najdeš v README.md.</p>';return}
  if(fb&&fb.user){b.innerHTML=`<p style="margin:0 0 6px">Přihlášen: <b>${esc(fb.user.name)}</b></p><p class="mut small">Data se ukládají do Firebase a máš je na všech zařízeních.</p><button class="btn ghost sm" id="soBtn">Odhlásit</button>`;$('soBtn').onclick=()=>fb.signOut()}
  else{b.innerHTML='<p class="mut small">Nejsi přihlášený, data jsou jen v tomto zařízení.</p><button class="btn sm" id="siBtn">Přihlásit se</button>';$('siBtn').onclick=()=>{try{localStorage.removeItem('lehci-local')}catch(e){}fb&&fb.showLogin()}}}
