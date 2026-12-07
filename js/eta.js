/* Lehčí na kole – „Kdy budu na cílové váze?“ pro hubnutí, rýsování, udržování i nabírání.
   Počítá aktuální tempo z trendu (s rozptylem) a plánované tempo z kalorií fáze; umí i „co kdyby“. */
(()=>{'use strict';
const {$$,el,card}=window.PX;
const NAME={hubnuti:'Hubnutí',rysovani:'Rýsování',udrzba:'Udržování',nabirani:'Nabírání'};
const goalFor=p=>p==='nabirani'?((S.phc&&S.phc.bulkGoal)||Math.round((trendW()+5)*2)/2):S.goal;
window.bulkGoal=()=>goalFor('nabirani');
// plánované tempo (kg/týden, záporné = hubnutí) z kalorií fáze: 7 700 kcal ≈ 1 kg
function planPace(p){const t=tdee(trendW());if(p==='hubnuti')return-(S.mode==='rychle'?750:500)*7/7700;if(p==='rysovani')return-250*7/7700;if(p==='udrzba')return 0;
  return(250+((S.ph&&S.ph.bk)||0))*7/7700}
const PLANR={hubnuti:[.75,1.15],rysovani:[.6,1.4],nabirani:[.45,1.35]};// rozptyl plánu (tělo reaguje různě)
// skutečné tempo z trendu za posledních 5 týdnů (lineární regrese)
function actualPace(){const T=trendSeries().filter(x=>x.d>=addDays(-35));if(T.length<6)return null;const X=T.map(x=>(D(x.d)-D(TODAY))/864e5/7),Y=T.map(x=>x.t),n=X.length;
  const mx=X.reduce((a,b)=>a+b,0)/n,my=Y.reduce((a,b)=>a+b,0)/n;let sxx=0,sxy=0;X.forEach((x,i)=>{sxx+=(x-mx)**2;sxy+=(x-mx)*(Y[i]-my)});if(sxx<.5)return null;
  const b=sxy/sxx;let sse=0;X.forEach((x,i)=>sse+=(Y[i]-(my+b*(x-mx)))**2);return{v:b,se:Math.sqrt(sse/Math.max(1,n-2)/sxx),n,wk:(X[n-1]-X[0])}}
const wks=(diff,pace)=>pace&&Math.sign(pace)===Math.sign(diff)&&Math.abs(pace)>=.02?diff/pace:null;
const when=w=>w==null?'–':DNAME(addDays(Math.round(w*7)));
const dur=w=>{if(w==null)return'tímto tempem ne';if(w<1)return'do týdne';const m=w/4.35;return w<10?`${Math.round(w)} týdnů`:m<12?`${Math.round(w)} týdnů (${f1(m)} měs.)`:`${f1(m/12)} roku`};
function calc(p,goal){const now=trendW(),diff=goal-now,a=actualPace(),pl=planPace(p),r=PLANR[p]||[1,1];
  const out={now,goal,diff,p,a,pl,act:null,actR:null,plan:null,planR:null,warn:'',done:Math.abs(diff)<.3};
  if(a){out.act=wks(diff,a.v);out.actR=[wks(diff,a.v-1.28*a.se),wks(diff,a.v+1.28*a.se)].filter(x=>x!=null).sort((x,y)=>x-y)}
  out.plan=wks(diff,pl);out.planR=[wks(diff,pl*r[1]),wks(diff,pl*r[0])];
  if(p==='udrzba'&&Math.abs(diff)>.5)out.warn='Při udržování se váha nemění – pro změnu přepni na hubnutí, rýsování nebo nabírání.';
  else if(diff>0&&p!=='nabirani')out.warn='Cíl je nad tvou váhou – to je nabírání. Zvol fázi Nabírání.';
  else if(diff<0&&p==='nabirani')out.warn='Cíl je pod tvou váhou – zvol Hubnutí nebo Rýsování.';
  // nabírání: realisticky v blocích s rýsováním mezi nimi
  if(p==='nabirani'&&diff>0&&out.plan){const bw=(S.phc&&S.phc.bulkW)||16,blocks=Math.ceil(out.plan/bw);out.blocks=blocks;out.withCuts=out.plan+(blocks-1)*7;
    out.muscle=[diff*.4,diff*.6];out.monthsMuscle=diff*.5/.75}
  return out}
window.etaCalc=calc;
function etaHTML(o){const a=o.a;const sign=v=>(v>0?'+':v<0?'−':'')+f1(Math.abs(v));
  if(o.done)return`<p class="eta-done">🎯 Jsi na cíli (${f1(o.now)} kg).</p>`;
  return`<div class="eta-g"><div class="eta-b"><small>Aktuálním tempem</small><b>${a?dur(o.act):'–'}</b><span>${a?(o.act!=null?`kolem ${when(o.act)}`:`tempo ${sign(a.v)} kg/týden jde opačným směrem`):'potřebuju aspoň 6 vážení za 5 týdnů'}</span>${a&&o.actR&&o.actR.length===2&&o.act!=null?`<em>${dur(o.actR[0])} až ${dur(o.actR[1])}</em>`:''}</div>
   <div class="eta-b"><small>Podle plánu fáze</small><b>${dur(o.plan)}</b><span>${o.plan!=null?`kolem ${when(o.plan)} · ${sign(o.pl)} kg/týden`:'tato fáze váhu nemění'}</span>${o.plan!=null&&o.planR[0]!=null?`<em>${dur(o.planR[0])} až ${dur(o.planR[1])}</em>`:''}</div></div>
   ${a?`<p class="mut small">Tvoje skutečné tempo: <b>${sign(a.v)} kg týdně</b> (± ${f1(Math.max(.1,1.28*a.se))}) z trendu za ${Math.round(a.wk)} týdnů.</p>`:''}
   ${o.p==='nabirani'&&o.diff>0&&o.plan?`<div class="eta-n"><b>Realisticky s rýsováním:</b> ${o.blocks>1?`${o.blocks} bloky nabírání po ${(S.phc&&S.phc.bulkW)||16} týdnech a mezi nimi 6–8 týdnů rýsování ≈ <b>${dur(o.withCuts)}</b>.`:`stačí jeden blok nabírání, pak 6–8 týdnů rýsování.`}<br>Z +${f1(o.diff)} kg bude svalů asi ${f1(o.muscle[0])}–${f1(o.muscle[1])} kg, zbytek voda, glykogen a trochu tuku. Začátečník nabere zhruba 0,5–1 kg svalů měsíčně, pokročilý méně.</div>`:''}
   ${o.warn?`<p class="warn">${o.warn}</p>`:''}`}
function etaCard(){const w=document.getElementById('wChart');const cur=curPhase();const st=UI.eta||{};let p=st.p||cur;if(!NAME[p])p=cur;const goal=st.g!=null?st.g:goalFor(p);
  const c=card('pokrok','etaCard',`<div class="cardh"><h2>Kdy budu na cílové váze?</h2><span class="tag" id="etaT"></span></div>
   <div class="eta-f"><label>Cílová váha<span class="eta-in"><input id="etaG" type="number" step="0.5" min="40" max="200" inputmode="decimal"><i>kg</i></span></label><label>Fáze<div class="seg seg-sm" id="etaP">${Object.entries(NAME).map(([k,v])=>`<button data-p="${k}">${v}</button>`).join('')}</div></label></div>
   <div id="etaR"></div><div class="row" id="etaA" style="margin-top:8px"></div>`,w);if(!c)return;
  const o=calc(p,goal);c.querySelector('#etaT').textContent=`${f1(o.now)} → ${f1(goal)} kg`;const gi=c.querySelector('#etaG');if(document.activeElement!==gi)gi.value=goal;
  $$('#etaP button',c).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.p===p)));c.querySelector('#etaR').innerHTML=etaHTML(o);
  const isCur=p===cur&&Math.abs(goal-goalFor(p))<.05;c.querySelector('#etaA').innerHTML=isCur?'<span class="mut small">Počítáno pro tvůj aktuální cíl a fázi.</span>':`<button class="btn sm" id="etaSet">Nastavit ${f1(goal)} kg${p!==cur?' a fázi '+NAME[p].toLowerCase():' jako cíl'}</button><button class="btn ghost sm" id="etaRst">Zpět na můj plán</button>`;
  if(c.__b)return;c.__b=1;let t;
  c.addEventListener('input',e=>{if(e.target.id!=='etaG')return;clearTimeout(t);t=setTimeout(()=>{const v=parseFloat(e.target.value);if(!(v>=40&&v<=200))return;UI.eta=Object.assign(UI.eta||{},{g:v});
      const now=trendW();if(!(UI.eta.p))UI.eta.p=v>now+.3?'nabirani':v<now-.3?(curPhase()==='nabirani'?'rysovani':curPhase()==='udrzba'?'hubnuti':curPhase()):curPhase();saveUI();etaCard()},250)});
  c.addEventListener('click',e=>{const b=e.target.closest('#etaP button');if(b){UI.eta=Object.assign(UI.eta||{},{p:b.dataset.p});if(UI.eta.g==null)UI.eta.g=goalFor(b.dataset.p);saveUI();etaCard()}
    if(e.target.id==='etaRst'){UI.eta={};saveUI();etaCard()}
    if(e.target.id==='etaSet'){const s=UI.eta||{},p2=s.p||curPhase(),g=s.g!=null?s.g:goalFor(p2);const min=20.5*(S.h/100)**2;if(g<min){notify(`Cíl pod ${f1(min)} kg nedoporučuju`,'err');return}
      act(`Cíl ${f1(g)} kg`,()=>{if(p2==='nabirani')S.phc=Object.assign({},S.phc||{},{bulkGoal:g});else S.goal=g});UI.eta={};saveUI();
      if(p2!==curPhase()){if(p2==='nabirani'&&window.bulkAsk)setTimeout(bulkAsk,300);else if(window.setPhase)setTimeout(()=>setPhase(p2,'z výpočtu cíle'),300)}}})}
window.etaCard=etaCard;
// konec nabírání při dosažení cíle nabírání
PX.after(()=>{try{if(window.DEMO||curPhase()!=='nabirani'||!(S.phc&&S.phc.bulkGoal))return;const g=S.phc.bulkGoal,T=trendSeries();let n=0;for(let i=0;i<7;i++){const x=T.filter(q=>q.d<=addDays(-i)).pop();if(x&&x.t>=g-.1)n++;else break}
  if(n>=5&&S.ph&&S.ph.bgAsk!==TODAY.slice(0,7)){S.ph.bgAsk=TODAY.slice(0,7);save();celebrate(`${f1(g)} kg!`,'Cíl nabírání splněn','💪');setTimeout(()=>modal({title:'Cíl nabírání splněn',body:'<p>Teď je ideální čas na 6–8 týdnů rýsování, aby se nové svaly ukázaly.</p>',actions:[{label:'Rýsování',fn:()=>setPhase('rysovani','cíl nabírání')},{label:'Udržování',ghost:true,fn:()=>setPhase('udrzba','cíl nabírání')},{label:'Pokračovat',ghost:true}]}),1600)}}catch(e){}});
// stará karta předpovědi se nahrazuje touto
const hideOld=()=>{const f=document.getElementById('fcCard');if(f)f.hidden=true};
try{const o=progress;progress=function(){const r=o.apply(this,arguments);try{etaCard();hideOld()}catch(e){console.warn(e)}return r}}catch(e){}
PX.after(()=>{const p=document.getElementById('pokrok');if(p&&!p.hidden){etaCard();hideOld()}});
document.addEventListener('click',e=>{const b=e.target.closest('nav button[data-t]');if(b&&b.dataset.t==='pokrok')setTimeout(()=>{try{etaCard();hideOld()}catch(_){}},150)});
// krátká informace v záhlaví Pokroku
window.etaShort=()=>{try{const o=calc(curPhase(),goalFor(curPhase()));return o.done?'na cíli':o.act!=null?`cíl ${f1(o.goal)} kg za ${dur(o.act)}`:o.plan!=null?`cíl ${f1(o.goal)} kg asi za ${dur(o.plan)}`:''}catch(e){return''}};
window.EXTRA_CMDS=(window.EXTRA_CMDS||[]).concat([{t:'Kdy budu na cílové váze?',fn:()=>{goTab('pokrok');setTimeout(()=>{const c=document.getElementById('etaCard');c&&c.scrollIntoView({behavior:'smooth'})},250)}}]);
})();
