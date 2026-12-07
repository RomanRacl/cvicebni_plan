/* Lehčí na kole – fáze programu: hubnutí → rýsování → udržování.
   Automatický přechod po dosažení cíle, jiné kalorie, bílkoviny, jídelníček a trénink v každé fázi,
   pozvolný návrat kalorií (reverse diet) a hlídání pásma váhy s krátkým „mini cut“. */
(()=>{'use strict';
const {$$,el,card}=window.PX;
const NAME={hubnuti:'Hubnutí',rysovani:'Rýsování',udrzba:'Udržování',nabirani:'Nabírání'};
const ph=()=>curPhase();
const conf=()=>Object.assign({rysW:10,band:2,bulkW:16,bulkMax:5},S.phc||{});
// trend váhy v den d
const tAt=d=>{const T=trendSeries().filter(x=>x.d<=d);return T.length?T[T.length-1].t:null};
const daysBelow=lim=>{let n=0;for(let i=0;i<30;i++){const t=tAt(addDays(-i));if(t==null||t>lim)break;n++}return n};
const daysAbove=lim=>{let n=0;for(let i=0;i<30;i++){const t=tAt(addDays(-i));if(t==null||t<=lim)break;n++}return n};

function setPhase(p,why){upd(()=>{S.ph=Object.assign({},S.ph||{},{cur:p,since:TODAY,prev:(S.ph||{}).cur||'hubnuti'});if(p==='nabirani'){S.ph.bStart=Math.round(trendW()*10)/10;S.ph.bk=0;S.ph.bkD=TODAY;S.ph.e0=strengthSum()}if(S.phaseMode!=='auto')S.phaseMode='auto';S.msSeen2=true;(S.ph.log=S.ph.log||[]).push({d:TODAY,p,why:why||''})})}
window.setPhase=setPhase;
const BIG=['Dřep s osou','Bench press','Přítahy v předklonu','Rumunský mrtvý tah','Tlaky s jednoručkami nad hlavu','Leg press'];
function strengthSum(){let s=0;BIG.forEach(n=>{const h=(S.lift||{})[n];if(!h||!h.length)return;const l=h.slice(-3);s+=Math.max(...l.map(x=>x.sets?Math.max(...x.sets.map(z=>e1(z[0],z[1]))):e1(x.kg,x.r)))});return Math.round(s)}
function readiness(){const m=(S.meas||[]).slice().sort((a,b)=>a.d<b.d?-1:1),lp=[...m].reverse().find(x=>x.pas),lb=[...m].reverse().find(x=>bfOf(x)!=null);
  const whr=lp&&S.h?lp.pas/S.h:null,bf=lb?bfOf(lb):null;const ok=(whr==null||whr<.5)&&(bf==null||bf<=18);
  return{whr,bf,ok,txt:whr==null&&bf==null?'Změř si pas a krk (Pokrok → Míry) – podle nich poznám, jestli je na nabírání ten správný čas.':ok?`Pas k výšce ${whr?whr.toFixed(2).replace('.',','):'–'}${bf!=null?`, tuk asi ${Math.round(bf)} %`:''} – dobrý start pro nabírání.`:`Pas k výšce ${whr?whr.toFixed(2).replace('.',','):'–'}${bf!=null?`, tuk asi ${Math.round(bf)} %`:''}. Doporučuju nejdřív zrýsovat (pod 0,5 a pod 18 % tuku) – nabírání pak jde víc do svalů a méně do tuku.`}}
function bulkAsk(){const r=readiness(),g=S.gym;modal({title:'Nabírání svalové hmoty',wide:true,body:`<p>Jíš asi <b>250 kcal nad výdejem</b> (${kc(tdee(trendW())+250)} kcal), <b>${Math.round(trendW()*2/5)*5} g bílkovin</b> denně a trénuješ <b>4× sílu</b> s postupným přidáváním váhy. Kolo a brusle zůstanou 2× týdně klidně – pro srdce a regeneraci.</p>
  <p>Cílové tempo: <b>+0,1 až 0,3 kg týdně</b>. Aplikace každý týden zkontroluje trend a kalorie sama doladí o ±100 kcal. Délka ${conf().bulkW} týdnů nebo nejvýš +${conf().bulkMax} kg, pak krátké rýsování.</p>
  <p class="${r.ok?'':'warn'}">${r.txt}</p>${g?'':'<p class="warn">Doma s vlastní vahou se svaly nabírají špatně. Pro nabírání doporučuju posilovnu (Trénink → posilovna), nebo aspoň činky.</p>'}`,
  actions:[{label:'Začít nabírat',fn:()=>{setPhase('nabirani','ručně');celebrate('Nabírání začíná','Jez, trénuj, spi','💪')}},{label:'Zrušit',ghost:true}]})}
window.bulkAsk=bulkAsk;

/* ---------- automatické přechody ---------- */
function auto(){if(window.DEMO||S.phaseMode!=='auto')return;S.ph=S.ph||{};const cur=S.ph.cur||(tAt(TODAY)!=null&&tAt(TODAY)<=S.goal&&daysBelow(S.goal+.1)>=7?null:'hubnuti');const c=conf();
  // hubnutí → cíl dosažen (trend 7 dní pod cílem)
  if((cur==null||cur==='hubnuti')&&daysBelow(S.goal+.1)>=7&&!S.ph.asked){S.ph.asked=TODAY;save();goalModal();return}
  // rýsování → udržování po nastavených týdnech
  if(cur==='rysovani'&&phDays()>=c.rysW*7&&S.ph.rAsk!==TODAY.slice(0,7)){S.ph.rAsk=TODAY.slice(0,7);save();
    modal({title:`${c.rysW} týdnů rýsování za tebou`,body:`<p>Skvělá práce. Teď je čas přejít na <b>udržování</b>: kalorie se během 3 týdnů postupně zvednou k tvému výdeji (asi ${kc(tdee(trendW()))} kcal), aby se váha nevracela.</p><p class="mut small">Pokud chceš rýsovat dál, prodluž o 4 týdny.</p>`,
      actions:[{label:'Přejít na udržování',fn:()=>{setPhase('udrzba','po rýsování');celebrate('Fáze 3: udržování','Teď si výsledek udržíš','3')}},{label:'Ještě 4 týdny rýsovat',ghost:true,fn:()=>upd(()=>{S.phc=Object.assign(conf(),{rysW:c.rysW+4})})}]})}
  // udržování → váha nad pásmem 7 dní → mini cut
  if(cur==='udrzba'&&daysAbove(S.goal+c.band)>=7&&S.ph.mcAsk!==TODAY.slice(0,7)){S.ph.mcAsk=TODAY.slice(0,7);save();
    modal({title:'Váha je nad tvým pásmem',body:`<p>Trend je ${f1(tAt(TODAY))} kg, tedy víc než ${f1(S.goal+c.band)} kg už týden. Navrhuju <b>krátké hubnutí na 4 týdny</b> (−500 kcal), pak se vrátíš na udržování.</p>`,
      actions:[{label:'Spustit 4 týdny hubnutí',fn:()=>upd(()=>{S.ph=Object.assign({},S.ph,{cur:'hubnuti',since:TODAY,mini:addDays(28)});S.mode='pohoda';(S.ph.log=S.ph.log||[]).push({d:TODAY,p:'hubnuti',why:'mini cut'})})},{label:'Teď ne',ghost:true}]})}
  // nabírání: každý týden doladit kalorie podle tempa, na konci rýsování
  if(cur==='nabirani'){const ph0=S.ph;if(phDays()>=14&&(!ph0.bkD||D(TODAY)-D(ph0.bkD)>=7*864e5)){const a=tAt(addDays(-14)),b=tAt(TODAY);if(a!=null&&b!=null){const r=(b-a)/2;let d=0;
      if(r>.4)d=-100;else if(r<.1&&phDays()>=21)d=100;upd(()=>{S.ph.bkD=TODAY;if(d){S.ph.bk=Math.max(-200,Math.min(300,(S.ph.bk||0)+d))}});
      if(d)notify(d>0?`Nabírání: přibíráš pomalu (${f1(r)} kg/týden) – přidávám 100 kcal.`:`Nabírání: přibíráš rychle (${f1(r)} kg/týden) – ubírám 100 kcal, ať to nejde do tuku.`,'info',{ms:7000})}}
    const over=ph0.bStart&&tAt(TODAY)>=ph0.bStart+c.bulkMax;
    if((phDays()>=c.bulkW*7||over)&&ph0.bAsk!==TODAY.slice(0,7)){S.ph.bAsk=TODAY.slice(0,7);save();
      modal({title:over?`+${c.bulkMax} kg za tebou`:`${c.bulkW} týdnů nabírání za tebou`,body:`<p>Síla vzrostla o ${Math.max(0,strengthSum()-(ph0.e0||0))} kg (součet odhadů maxima hlavních cviků). Teď je dobrý čas na <b>6–8 týdnů rýsování</b>, aby se svaly ukázaly.</p>`,
        actions:[{label:'Přejít na rýsování',fn:()=>{upd(()=>{S.phc=Object.assign(conf(),{rysW:8})});setPhase('rysovani','po nabírání')}},{label:'Udržování',ghost:true,fn:()=>setPhase('udrzba','po nabírání')},{label:'Ještě 4 týdny',ghost:true,fn:()=>upd(()=>{S.phc=Object.assign(conf(),{bulkW:c.bulkW+4,bulkMax:c.bulkMax+1})})}]})}}
  // konec mini cutu
  if(cur==='hubnuti'&&S.ph.mini&&(TODAY>=S.ph.mini||daysBelow(S.goal+.3)>=5)){const m=S.ph.mini;upd(()=>{S.ph=Object.assign({},S.ph,{cur:'udrzba',since:TODAY,mini:null});(S.ph.log=S.ph.log||[]).push({d:TODAY,p:'udrzba',why:'konec mini cut'})});notify('Zpátky na udržování','info')}}
function goalModal(){celebrate('Cíl dosažen!',`Trend ${f1(tAt(TODAY))} kg – ${f1(S.start-tAt(TODAY))} kg dole`,'🏁');
  setTimeout(()=>modal({title:'Co dál?',wide:true,body:`<p>Tvůj trend je už týden pod cílem ${f1(S.goal)} kg. Teď je ten nejdůležitější krok: <b>udržet výsledek a vyrýsovat svaly</b>.</p>
    <div class="ph-ch"><div><b>1. Rýsování (doporučeno)</b><span>${conf().rysW} týdnů: −250 kcal, ${Math.round(S.goal*2.2/5)*5} g bílkovin, 4× síla týdně. Tuk dál pomalu ubývá, svaly rostou.</span></div>
    <div><b>2. Rovnou udržování</b><span>Kalorie se během 3 týdnů zvednou na výdej, 3× síla, kolo a brusle pro radost.</span></div>
    <div><b>3. Ještě hubnout</b><span>Nastav nový cíl a pokračuj v hubnutí.</span></div></div><p class="mut small">Nabírání svalové hmoty doporučuju až po rýsování – spustíš ho v Pokroku → Fáze programu.</p>`,
    actions:[{label:'Rýsování',fn:()=>setPhase('rysovani','cíl dosažen')},{label:'Udržování',ghost:true,fn:()=>setPhase('udrzba','cíl dosažen')},{label:'Nový cíl',ghost:true,fn:()=>{newGoal();return false}}]}),1800)}
function newGoal(){const b=el(`<div class="form"><label>Nová cílová váha (kg)<input id="ngIn" type="number" step="0.5" min="50" value="${Math.round((S.goal-3)*2)/2}"></label><p class="mut small">Pro zdraví drž BMI nad 20,5 – u tvé výšky je to aspoň ${f1(20.5*(S.h/100)**2)} kg.</p></div>`);
  modal({title:'Nový cíl',body:b,actions:[{label:'Uložit',fn:()=>{const g=parseFloat(b.querySelector('#ngIn').value);const min=20.5*(S.h/100)**2;if(!(g>=min)){notify(`Cíl pod ${f1(min)} kg nedoporučuju`,'err');return false}act(`Nový cíl ${f1(g)} kg`,()=>{S.goal=g;S.ph=Object.assign({},S.ph||{},{cur:'hubnuti',since:TODAY,asked:null})})}},{label:'Zrušit',ghost:true}]})}
window.newGoal=newGoal;

/* ---------- trénink podle fáze ---------- */
try{const o=planFor;planFor=function(d){const p=o.apply(this,arguments);if(!p)return p;const f=ph();
  if(f==='rysovani'){ // 4. silový trénink místo středeční klidné jízdy
    if(p.id==='kolo')return Object.assign({},p,{id:'silaD',a:'sila',t:'Síla',m:45,fix:1,ph:1});
    if(p.id==='long')return Object.assign({},p,{n:(p.n||'')+' Rýsování: klidná zóna 2, nepřepínej se – energie patří do síly.',ph:1})}
  if(f==='nabirani'){if(p.id==='kolo')return Object.assign({},p,{id:'silaD',a:'sila',t:'Síla',m:50,fix:1,ph:1});
    if(p.id==='long')return Object.assign({},p,{m:Math.round(p.m*.7),n:'Nabírání: kratší a klidná jízda (zóna 2), ať zůstane energie na svaly.',ph:1});
    if(p.a==='brusle'||p.a==='rotoped'||p.a==='chuze')return Object.assign({},p,{n:'Nabírání: klidně, zóna 2. '+(p.n||''),ph:1})}
  if(f==='udrzba'&&p.id==='long')return Object.assign({},p,{t:p.t==='Dlouhá vyjížďka'?'Vyjížďka pro radost':p.t,n:'Udržování: jeď, jak dlouho tě to baví. Klidně s přáteli.',ph:1});return p}}catch(e){}
/* ---------- jídlo podle fáze ---------- */
try{const o=cands;cands=function(si){const r=o.apply(this,arguments);try{const f=ph();if(f==='rysovani'||f==='nabirani'){const b=r.filter(m=>m[2].includes('b'));return r.concat(b,b)}if(f==='udrzba'){return r}}catch(e){}return r}}catch(e){}

/* ---------- karta fáze ---------- */
function phCard(){const f=ph(),c0=conf(),w=trendW(),t=tdee(w),k=baseK();const c=card('pokrok','phCard',`<div class="cardh"><h2>Fáze programu</h2><span class="tag">${NAME[f]}</span></div><div id="phB"></div>`,'#wrapCard');if(!c)return;
  const steps=['hubnuti','rysovani','udrzba','nabirani'],ix=steps.indexOf(f);const d=phDays();
  const prog=f==='nabirani'?Math.min(100,d/(c0.bulkW*7)*100):f==='hubnuti'?Math.max(0,Math.min(100,(S.start-w)/Math.max(.1,S.start-S.goal)*100)):f==='rysovani'?Math.min(100,d/(c0.rysW*7)*100):Math.min(100,d/21*100);
  const det={hubnuti:[`${kc(k)} kcal denně (${S.mode==='rychle'?'−750':'−500'} kcal)`,`${prot()} g bílkovin`,'3× síla, 3× kolo nebo brusle',`zbývá ${f1(Math.max(0,w-S.goal))} kg do cíle`],
    rysovani:[`${kc(k)} kcal denně (−250 kcal)`,`${prot()} g bílkovin (2,2 g/kg)`,'4× síla – navíc místo klidné jízdy na kole','jídelníček častěji vybírá jídla s hodně bílkovinami',`týden ${Math.min(c0.rysW,Math.floor(d/7)+1)} z ${c0.rysW}`],
    nabirani:[`${kc(k)} kcal denně (+${250+((S.ph||{}).bk||0)} kcal nad výdejem)`,`${prot()} g bílkovin (2 g/kg)`,'4× síla, kolo a brusle 2× klidně, dlouhá jízda kratší','jídelníček častěji vybírá jídla s hodně bílkovinami',`týden ${Math.min(c0.bulkW,Math.floor(d/7)+1)} z ${c0.bulkW} · cíl ${f1(window.bulkGoal?bulkGoal():trendW()+5)} kg (nejvýš +${c0.bulkMax} kg za blok)`],
    udrzba:[d<21?`${kc(k)} kcal – postupně zvedám na ${kc(t)} (${d}/21 dní)`:`${kc(k)} kcal = tvůj výdej`,`${prot()} g bílkovin (1,8 g/kg)`,'3× síla, kolo a brusle pro radost',`hlídám pásmo ${f1(S.goal-1)}–${f1(S.goal+c0.band)} kg`]}[f];
  const T=trendSeries().filter(x=>x.d>=addDays(-56));let band='';
  if(f==='nabirani'&&S.ph&&S.ph.bStart){const B=trendSeries().filter(x=>x.d>=S.ph.since);const W=c.clientWidth-40||300,Hh=100,wk=Math.max(4,c0.bulkW),b0=S.ph.bStart,X=dd=>8+(W-16)*Math.min(1,(D(dd)-D(S.ph.since))/(wk*7*864e5)),hi=b0+Math.max(wk*.3,c0.bulkMax)+.5,lo=b0-1,Y=v=>6+(Hh-14)*(hi-v)/(hi-lo);
    const end=addDays(wk*7,S.ph.since);const gain=B.length?B[B.length-1].t-b0:0,wks=Math.max(1,d/7),rate=gain/wks;const ms=(S.meas||[]).filter(m=>m.pas).sort((a,b)=>a.d<b.d?-1:1),p0=[...ms].reverse().find(m=>m.d<=S.ph.since)||ms[0],p1=ms[ms.length-1];
    const waist=p0&&p1&&p1.d>S.ph.since&&gain>.3?(p1.pas-p0.pas)/gain:null;const st=strengthSum()-((S.ph||{}).e0||0);
    band=`<svg class="ph-band" viewBox="0 0 ${W} ${Hh}"><path d="M${X(S.ph.since)} ${Y(b0)}L${X(end)} ${Y(b0+wk*.3)}L${X(end)} ${Y(b0+wk*.1)}Z" class="b"/><path d="${B.map((x,i)=>(i?'L':'M')+X(x.d).toFixed(1)+' '+Y(x.t).toFixed(1)).join('')}" class="t"/></svg>
      <div class="pstat" style="margin-top:8px"><div><b>${gain>=0?'+':'−'}${f1(Math.abs(gain))} kg</b><span>od začátku (${f1(rate)} kg/týden)</span></div><div><b>${st>=0?'+':''}${st} kg</b><span>síla (součet maxim)</span></div><div><b>${waist==null?'–':(waist>=0?'+':'')+f1(waist)+' cm'}</b><span>pas na 1 kg</span></div></div>
      <p class="mut small">Zelený klín = ideální tempo 0,1–0,3 kg týdně. ${waist!=null&&waist>1.2?'<b>Pas roste rychle – ubírám kalorie, přibírání jde víc do tuku.</b>':'Pas by neměl růst víc než asi 1 cm na kilo.'}</p>`}
  if(f==='udrzba'&&T.length>1){const W=c.clientWidth-40||300,Hh=90,lo=S.goal-2.5,hi=S.goal+c0.band+1.5,X=i=>8+(W-16)*i/(T.length-1),Y=v=>6+(Hh-12)*(hi-Math.max(lo,Math.min(hi,v)))/(hi-lo);
    band=`<svg class="ph-band" viewBox="0 0 ${W} ${Hh}"><rect x="0" y="${Y(S.goal+c0.band)}" width="${W}" height="${Y(S.goal-1)-Y(S.goal+c0.band)}" class="b"/><line x1="0" x2="${W}" y1="${Y(S.goal)}" y2="${Y(S.goal)}" class="g"/><path d="${T.map((x,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(x.t).toFixed(1)).join('')}" class="t"/></svg><p class="mut small">Zelené pásmo = v pohodě. Když trend zůstane týden nad ním, nabídnu 4 týdny hubnutí.</p>`}
  c.querySelector('#phB').innerHTML=`<div class="ph-tl">${steps.map((s,i)=>`<div class="${i<ix?'done':i===ix?'on':''}"><i>${i<ix?'✓':i+1}</i><span>${NAME[s]}</span></div>`).join('<b></b>')}</div>
   <div class="tbar2" style="margin:10px 0 12px"><i style="width:${prog.toFixed(0)}%"></i></div><ul class="ph-l">${det.map(x=>`<li>${x}</li>`).join('')}</ul>${band}
   <div class="row" style="margin-top:10px">${f!=='rysovani'?'<button class="btn ghost sm" data-ph="rysovani">Rýsování</button>':''}${f!=='udrzba'?'<button class="btn ghost sm" data-ph="udrzba">Udržování</button>':''}${f!=='hubnuti'?'<button class="btn ghost sm" data-ph="hubnuti">Hubnutí</button>':''}${f!=='nabirani'&&f!=='hubnuti'?'<button class="btn sm" data-ph="nabirani">💪 Nabírání</button>':''}<button class="btn ghost sm" id="phNg">Nový cíl</button></div>
   <details class="ph-set"><summary>Nastavení fází</summary><label>Délka rýsování<div class="seg seg-sm" id="phRw">${[8,10,12,16].map(n=>`<button data-v="${n}" aria-pressed="${n===c0.rysW}">${n} týdnů</button>`).join('')}</div></label><label>Horní hranice pásma při udržování<div class="seg seg-sm" id="phBd">${[1,1.5,2,3].map(n=>`<button data-v="${n}" aria-pressed="${n===c0.band}">+${String(n).replace('.',',')} kg</button>`).join('')}</div></label><label>Délka nabírání<div class="seg seg-sm" id="phBw">${[12,16,20,24].map(n=>`<button data-v="${n}" aria-pressed="${n===c0.bulkW}">${n} týdnů</button>`).join('')}</div></label><label class="cl small"><input type="checkbox" id="phAuto" ${S.phaseMode==='auto'?'checked':''}> Přepínat fáze automaticky</label></details>`;
  if(c.__b)return;c.__b=1;c.addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(b){const p=b.dataset.ph;if(p==='nabirani'){bulkAsk();return}modal({title:`Přepnout na ${NAME[p].toLowerCase()}?`,body:`<p>${p==='hubnuti'?'Kalorie klesnou zpět na deficit, trénink 3× síla + 3× kardio.':p==='rysovani'?'−250 kcal, víc bílkovin a 4× síla týdně.':'Kalorie se během 3 týdnů zvednou na výdej.'}</p>`,actions:[{label:'Přepnout',fn:()=>setPhase(p,'ručně')},{label:'Zrušit',ghost:true}]})}
    if(e.target.id==='phNg')newGoal();const r=e.target.closest('#phRw button');if(r)upd(()=>{S.phc=Object.assign(conf(),{rysW:+r.dataset.v})});const bw=e.target.closest('#phBw button');if(bw)upd(()=>{S.phc=Object.assign(conf(),{bulkW:+bw.dataset.v})});const bd=e.target.closest('#phBd button');if(bd)upd(()=>{S.phc=Object.assign(conf(),{band:+bd.dataset.v})})});
  c.addEventListener('change',e=>{if(e.target.id==='phAuto')upd(()=>{if(e.target.checked){S.ph=Object.assign({},S.ph||{},{cur:S.phaseMode&&S.phaseMode!=='auto'?S.phaseMode:ph()});S.phaseMode='auto'}else S.phaseMode=ph()})})}
// přepínač ve Víc: přidat Udržování
function phSeg(){const s=document.getElementById('phSeg');if(!s||s.querySelector('[data-p=udrzba]'))return;s.insertAdjacentHTML('beforeend','<button data-p="udrzba">Udržování</button><button data-p="nabirani">Nabírání</button>');const p=s.nextElementSibling;if(p&&p.tagName==='P')p.textContent='Automaticky: po dosažení cíle rýsování, pak udržování s hlídáním váhy. Nabírání svalů spustíš v Pokroku → Fáze programu.';
  s.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.p===S.phaseMode)))}

PX.after(()=>{try{auto()}catch(e){console.warn(e)}const p=document.getElementById('pokrok');if(p&&!p.hidden)phCard();phSeg()});
try{const o=progress;progress=function(){const r=o.apply(this,arguments);try{phCard()}catch(e){console.warn(e)}return r}}catch(e){}
document.addEventListener('click',e=>{const b=e.target.closest('nav button[data-t]');if(b&&b.dataset.t==='pokrok')setTimeout(()=>{try{phCard()}catch(_){}},150)});
window.EXTRA_CMDS=(window.EXTRA_CMDS||[]).concat([{t:'Fáze programu (hubnutí / rýsování / udržování)',fn:()=>{goTab('pokrok');setTimeout(()=>{const c=document.getElementById('phCard');c&&c.scrollIntoView({behavior:'smooth'})},200)}},{t:'Nastavit nový cíl váhy',fn:()=>newGoal()},{t:'Začít nabírat svalovou hmotu',fn:()=>bulkAsk()}]);
})();
