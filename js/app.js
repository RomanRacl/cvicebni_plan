// Lehčí na kole — hlavní logika aplikace
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>{const z=new Date(d);z.setMinutes(z.getMinutes()-z.getTimezoneOffset());return z.toISOString().slice(0,10)};
const TODAY=iso(new Date());
const D=s=>new Date(s+'T12:00:00');
const addDays=(n,from)=>{const d=D(from||TODAY);d.setDate(d.getDate()+n);return iso(d)};
const wdOf=s=>(D(s).getDay()+6)%7;
const dayNum=s=>Math.round(D(s).getTime()/864e5);
const f1=x=>(Math.round(x*10)/10).toLocaleString('cs-CZ');
const kc=x=>Math.round(x).toLocaleString('cs-CZ');
const czk=x=>Math.round(x).toLocaleString('cs-CZ')+' Kč';
const r50=x=>Math.round(x/50)*50;
const pl=(n,a,b,c)=>n+'\u00a0'+(n===1?a:n>=2&&n<=4?b:c);
const DAYS=['Po','Út','St','Čt','Pá','So','Ne'];
const DLONG=['pondělí','úterý','středa','čtvrtek','pátek','sobota','neděle'];
const DNAME=d=>D(d).toLocaleDateString('cs-CZ',{weekday:'short',day:'numeric',month:'numeric'});
const monday=d=>addDays(-wdOf(d),d);
const m0=new Date().getMonth();

function defaults(){return{v:2,age:31,h:185,start:97,goal:85,act:1.45,since:TODAY,season:(m0>=10||m0<=2)?'zima':'leto',log:[{d:TODAY,kg:97}],done:{},
 style:'vse',sw:{},prices:{},eat:{},water:{},mood:{},rides:[],meas:[],notes:{},budget:1500,two:false,pk:1800,nm:5,free:-1,prep:false,ex:{},fav:{},ban:{},
 got:{},pantry:{olej:true,med:true,kakao:true},mode:'rychle',phaseMode:'auto',gym:false,lift:{},sup:{},supOn:{kre:true,d3:true,omega:false,prot:true},steps:{},fastAck:'',wlog:[],voice:true,smart:false,foods:[],recipes:[],board:false,aiWeek:{},drinks:{},sick:{},light:{},custom:[],wgoal:{tr:4,km:60,st:8000},morning:{},aiPlan:null,aiOn:false,ftp:null,lthr:null,gymStart:null,theme:'auto',lvl:[1,1,1,1,0,1],avail:[1,1,1,1,1,1,1],perm:null,rain:{},adj:0,msSeen:0,stagAck:''}}
let S=defaults();
let UI={};try{UI=JSON.parse(localStorage.getItem('lehci-ui')||'{}')||{}}catch(e){}
function saveUI(){try{localStorage.setItem('lehci-ui',JSON.stringify(UI))}catch(e){}}
const wRF=T=>{const n=+UI.wr||0;if(!n)return T;const o=Math.max(0,Math.round(+UI.wo||0)),f=addDays(-n-o),t=addDays(-o);const r=T.filter(x=>x.d>=f&&x.d<=t);return r.length>1?r:T.slice(-2)};
const DEVID=(()=>{try{let d=localStorage.getItem('lehci-dev');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('lehci-dev',d)}return d}catch(e){return 'x'}})();
const GGRP={nohy:['quad','ham','glute','calf'],tlak:['chest','shoulder','tri'],tah:['back','bi'],stred:['core']};
function gFilt(k){const e=EXG[k],q=(UI.gq||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),f=UI.gf||'vse';
  if(q&&!(e.n+' '+e.sv).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q))return false;
  if(f==='mob')return!!e.mob;if(f==='vaha')return!e.mob&&(!e.pr||Object.keys(e.pr).every(x=>['box','wall','step'].includes(x)));if(f==='vyb')return!!e.pr&&!Object.keys(e.pr).every(x=>['box','wall','step'].includes(x));
  if(GGRP[f])return!e.mob&&(e.mu||[]).some(m=>GGRP[f].includes(m));return true}
try{const L=JSON.parse(localStorage.getItem('lehci')||'null');if(L&&L.log)S=Object.assign(defaults(),L)}catch(e){}
if(!S.thm2){S.theme='dark';S.thm2=1}
let ref=null,saveT=null,dayOff=0,pickDay=-1;

/* ---------- ukládání a „zpět“ ---------- */
function save(){
  if(window.DEMO){memoReset();return}
  memoReset();S._ts=Date.now();S._dev=DEVID;
  try{localStorage.setItem('lehci',JSON.stringify(S))}catch(e){}
  try{boardPush()}catch(e){}
  if(ref){clearTimeout(saveT);saveT=setTimeout(()=>{(()=>{const sp=splitForDb();archWrite(sp.arch);return ref.set(JSON.parse(JSON.stringify(sp.main)))})().then(()=>{$('saveTxt').textContent='Data se ukládají k tvému účtu, uvidíš je i na jiném zařízení.'}).catch(()=>{})},700)}
}
let toastT=null;
function act(label,fn){const prev=JSON.stringify(S);fn();save();all();
  $('toastTxt').textContent=label;$('toast').hidden=false;clearTimeout(toastT);
  $('toastBtn').onclick=()=>{S=Object.assign(defaults(),JSON.parse(prev));save();all();$('toast').hidden=true};
  toastT=setTimeout(()=>{$('toast').hidden=true},6000)}
function upd(fn){fn();save();all()}

/* ---------- váha a kalorie ---------- */
function sortedLog(){return S.log.slice().sort((a,b)=>a.d<b.d?-1:1)}
function trendSeries(){const L=sortedLog();let t=null;return L.map(x=>{t=t===null?x.kg:t+0.3*(x.kg-t);return{d:x.d,kg:x.kg,t}})}
function trendW(){if(TWc!=null)return TWc;return TWc=trendW0()}
function trendW0(){const T=trendSeries();return T.length?T[T.length-1].t:S.start}
function trendAt(d){const T=trendSeries().filter(x=>x.d<=d);return T.length?T[T.length-1].t:null}
const bmr=w=>10*w+6.25*S.h-5*S.age+5;
const tdee=w=>bmr(w)*S.act;
const curPhase=()=>S.phaseMode&&S.phaseMode!=='auto'?S.phaseMode:((S.ph&&S.ph.cur)||(trendW()<=S.goal?'rysovani':'hubnuti'));
const maint=()=>curPhase()!=='hubnuti';
const phDays=()=>S.ph&&S.ph.since?Math.max(0,Math.round((D(TODAY)-D(S.ph.since))/864e5)):99;
const rate=()=>S.mode==='rychle'?0.8:0.5;
let BK=null,TWc=null;function memoReset(){BK=null;TWc=null}
function baseK(){if(BK!=null)return BK;BK=baseK0();return BK}
function baseK0(){const w=trendW(),f=tdee(w);let t=f;if(S.smart){const s=smartEst();if(s.est)t=Math.max(f-500,Math.min(f+500,s.est))}const ph=curPhase();return (ph==='nabirani'?r50(t+250+((S.ph&&S.ph.bk)||0)):ph==='udrzba'?r50(t-250*(1-Math.min(1,phDays()/21))):ph==='rysovani'?r50(t-250):Math.max(1900,r50(bmr(w)),r50(t-(S.mode==='rychle'?750:500))))+S.adj}
function target(d){let k=baseK();if(planFor(d).id==='long')k+=300;if(S.free>=0)k+=wdOf(d)===S.free?500:-80;return k}
const prot=()=>{const ph=curPhase();return ph==='nabirani'?Math.round(trendW()*2/5)*5:Math.round(S.goal*(ph==='rysovani'?2.2:ph==='udrzba'?1.8:2)/5)*5};

/* ---------- tréninkový plán ---------- */
const week=()=>Math.max(1,Math.floor((D(TODAY)-D(S.since))/864e5/7)+1);
const phase=()=>week()<=4?1:week()<=8?2:3;
const mult=()=>[1,1,1.25,1.5][phase()];
function basePlan(){
  const av=[0,1,2,3,4,5,6].filter(i=>S.avail[i]);const n=Math.min(av.length,6);const out=Array(7).fill(REST);if(!n)return out;
  let ld=[5,6].find(i=>S.avail[i]);if(ld===undefined)ld=av[av.length-1];out[ld]=SES[0];
  av.filter(i=>i!==ld).forEach((d,k)=>{if(k<n-1)out[d]=SES[k+1]});return out}
function weekPlan(){const b=basePlan(),p=S.perm||[0,1,2,3,4,5,6];return p.map(i=>b[i])}
function planFor(d){const W=weekPlan(),o=S.ovr&&S.ovr[d];if(o!=null){if(o<0)return W.find(p=>p.id==='rest')||REST;return W[o]||W[wdOf(d)]}return W[wdOf(d)]}
const mins=p=>p.a==='sila'?(S.gym?55:35):p.fix?p.m:Math.round(p.m*mult()/5)*5;
const indoor=d=>S.season==='zima'||!!S.rain[d];
const wkOf=p=>(({silaA:0,silaB:1,silaC:0,silaD:1}[p.id]||0)+week()-1)%2;
function sesTitle(p,d){if(p.a==='sila')return`Síla ${'AB'[wkOf(p)]} – ${S.gym?'posilovna':'doma'}`;if(p.id==='kolo'&&phase()===3)return indoor(d)?'Rotoped – intervaly 6× 2 min':'Kolo – intervaly 6× 2 min';return indoor(d)&&p.z?p.z:p.t}
const sesNote=p=>p.a==='sila'?(S.gym?`Trénink ${'AB'[wkOf(p)]} je v záložce Trénink, zapisuj váhy.`:'Okruh v záložce Trénink, můžeš spustit časovač.'):p.n;
const isTrain=d=>planFor(d).id!=='rest';
function trainedOn(d){return !!S.done[d]||S.rides.some(r=>r.d===d)}

/* ---------- jídelníček ---------- */
const saleOf=k=>{const s=S.sale&&S.sale[k];return s&&s.u>=TODAY?s:null};
const price=k=>{const s=saleOf(k);if(s)return s.p;return(S.prices&&S.prices[k]!=null)?S.prices[k]:I[k][4]};
function line(k,q){const x=I[k],g=x[5]?q*x[5]:q;return{k,q,g,kc:x[1]*g/100,p:x[2]*g/100,fib:x[3]*g/100,c:x[5]?q*price(k):price(k)*g/1000}}
function activeSlots(){return S.nm==3?[0,2,4]:S.nm==4?[0,2,3,4]:[0,1,2,3,4]}
function exSet(){const s=new Set();for(const g in S.ex)if(S.ex[g])(EXCL[g]||[]).forEach(k=>s.add(k));return s}
function cands(si,d,st){
  const X=exSet(),sea=S.season==='zima'?'L':'Z';const pool=POOL[si];
  const okEx=m=>!Object.keys(m[1]).some(k=>X.has(k))&&!S.ban[m[0]];
  const tries=[m=>okEx(m)&&!m[2].includes(sea)&&(st==='vse'||m[2].includes(st)),m=>okEx(m)&&(st==='vse'||m[2].includes(st)),m=>okEx(m),m=>!S.ban[m[0]],()=>true];
  for(const t of tries){const c=pool.filter(t);if(c.length){const out=[];c.forEach(m=>{out.push(m);if(S.fav[m[0]])out.push(m);if(S.sale&&Object.keys(m[1]).some(k=>saleOf(k)))out.push(m)});return out}}
  return pool}
function rawPick(d,si){const lk=S.lock&&S.lock[d+'|'+si];if(lk){const lm=POOL[si].find(x=>x[0]===lk)||POOL.flat().find(x=>x[0]===lk);if(lm)return lm}const am=aiMeal(d,si);if(am)return am;
  let st=S.style||'vse';if(si===3&&isTrain(d)&&st!=='v'&&st!=='q')st='b';
  const C=cands(si,d,st);const sw=(S.sw&&S.sw[d+'|'+si])||0;
  let i=(dayNum(d)+si*3+sw)%C.length;
  // ať se stejné jídlo neopakuje dva dny po sobě
  const prev=C[(dayNum(d)-1+si*3+((S.sw&&S.sw[addDays(-1,d)+'|'+si])||0))%C.length];
  if(C.length>2&&C[i]===prev)i=(i+1)%C.length;
  return C[i]}
function prepLunch(d){if(!S.prep||(S.sw&&S.sw[d+'|2']))return null;const m=rawPick(addDays(-1,d),4);return m[2].includes('k')?m:null}
function dayMenu(d){
  const T=target(d);const sl=activeSlots();
  const picks=sl.map(si=>{if(si===2){const p=prepLunch(d);if(p)return{si,m:p,prep:1}}return{si,m:rawPick(d,si)}});
  const base=picks.reduce((a,x)=>a+Object.entries(x.m[1]).reduce((b,[k,q])=>b+line(k,q).kc,0),0);
  const build=Tt=>{const f=Math.min(1.5,Math.max(.7,Tt/base));return picks.map(x=>{const L=Object.entries(x.m[1]).map(([k,q])=>{const ii=I[k];
      const qq=ii[5]?Math.max(1,Math.round(q*f)):(['olej','med','kakao'].includes(k)?q:Math.round(q*f/5)*5);return line(k,qq)});
    const sum=key=>L.reduce((a,y)=>a+y[key],0);
    return{si:x.si,m:x.m,n:x.m[0],prep:x.prep,L,kc:sum('kc'),p:sum('p'),fib:sum('fib'),c:sum('c'),veg:L.filter(y=>VEG.includes(y.k)).reduce((a,y)=>a+y.g,0)}})};
  let meals=build(T);const need=prot()-meals.reduce((a,y)=>a+y.p,0);
  if(S.supOn.prot!==false&&need>12){const g=Math.min(45,Math.ceil(need/.75/5)*5);meals=build(T-g*3.8);const L=[line('protein',g)];
    meals.push({si:5,m:['Proteinový nápoj',{protein:g},'vbq',2,'Prášek protřep s 300 ml vody. Nejlépe po tréninku nebo jako svačinu. Aplikace ho přidá jen v den, kdy jídlo nepokryje bílkoviny.'],n:'Proteinový nápoj',L,kc:L[0].kc,p:L[0].p,fib:0,c:L[0].c,veg:0})}
  const sum=key=>meals.reduce((a,y)=>a+y[key],0);
  return{d,T,meals,kc:sum('kc'),p:sum('p'),fib:sum('fib'),c:sum('c'),veg:sum('veg')}}
const twoF=d=>S.two?1+S.pk/target(d):1;
const SICO=['<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 4v3M4.9 8.9l2 2M19.1 8.9l-2 2"/>','<path d="M12 7c-3-2-7 0-7 4 0 5 3 9 5 9 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-4 5-9 0-4-4-6-7-4zM12 7c0-2 1-4 3-4"/>','<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>','<path d="M12 7c-3-2-7 0-7 4 0 5 3 9 5 9 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-4 5-9 0-4-4-6-7-4zM12 7c0-2 1-4 3-4"/>','<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>','<path d="M8 3h8l-1 4H9zM9 7h6l1 14H8z"/>'];
const sico=i=>`<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SICO[i]}</svg>`;
const qty=x=>I[x.k][5]?x.q+' ks':x.g>=1000?f1(x.g/1000)+' kg':Math.round(x.g)+' g';

/* ---------- zápis jídla ---------- */
const eatOf=d=>S.eat[d]||{m:{},x:[]};
function eaten(d){const e=S.eat[d],dk=drKc(d);if(!e)return{kc:dk,p:0};let k=0,p=0;for(const s in e.m){k+=e.m[s].kc;p+=e.m[s].p}(e.x||[]).forEach(x=>{k+=x.kc;p+=x.p});return{kc:k+dk,p}}
function ensureEat(d){if(!S.eat[d])S.eat[d]={m:{},x:[]};if(!S.eat[d].x)S.eat[d].x=[];return S.eat[d]}

/* ---------- pohyb ---------- */
function met(a,min,km){const v=km&&min?km/(min/60):0;
  if(a==='kolo')return !v?6.8:v<16?5.8:v<19?6.8:v<22?8:v<25?10:12;
  if(a==='brusle')return v&&v>=15?9.8:7.5;
  return {rotoped:6.8,led:5.5,sila:3.8,chuze:4.3,beh:9}[a]||5}
const ANAME={kolo:'Kolo',rotoped:'Rotoped',brusle:'In-line brusle',led:'Lední bruslení',sila:'Posilování',chuze:'Chůze',beh:'Běh'};
function ridesIn(a,b){return S.rides.filter(r=>r.d>=a&&r.d<=b)}
function trainDays(a,b){const s=new Set(ridesIn(a,b).map(r=>r.d));for(const d in S.done)if(S.done[d]&&d>=a&&d<=b)s.add(d);return s.size}
const glassT=d=>10+(isTrain(d)?2:0);

/* ---------- série a odznaky ---------- */
function success(d){if(S.sick&&S.sick[d])return true;const tr=planFor(d).id==='rest'||trainedOn(d);const e=eaten(d).kc;return tr&&(e===0||e<=target(d)+150)}
function streakAt(end){let c=0,d=end;while(d>=S.since&&success(d)){c++;d=addDays(-1,d)}return c}
function streak(){return success(TODAY)?streakAt(TODAY):streakAt(addDays(-1))}
function bestStreak(){let b=0,c=0;for(let d=S.since;d<=TODAY;d=addDays(1,d)){c=success(d)?c+1:0;b=Math.max(b,c)}return b}
const totalKm=()=>S.rides.reduce((a,r)=>a+(+r.km||0),0);
function badges(){const lost=S.start-trendW(),bs=bestStreak(),km=totalKm(),sila=S.rides.filter(r=>r.a==='sila').length+Object.keys(S.done).filter(d=>S.done[d]&&planFor(d).a==='sila').length;
  const fed=Object.keys(S.eat).filter(d=>eaten(d).kc>0).length;
  return[['1.','První trénink',S.rides.length>0||Object.values(S.done).some(Boolean)],['100','Prvních 100 km',km>=100],['500','500 km',km>=500],['1000','1 000 km',km>=1000],
  ['60′','Jízda přes hodinu',S.rides.some(r=>(r.a==='kolo'||r.a==='brusle')&&r.min>=60)],['−1','Mínus 1 kg',lost>=1],['−5','Mínus 5 kg',lost>=5],['−10','Mínus 10 kg',lost>=10],
  ['Cíl','Cílová váha',maint()],['7','Série 7 dní',bs>=7],['30','Série 30 dní',bs>=30],['10×','10 posilování',sila>=10],['30d','30 dní zapsané jídlo',fed>=30],['cm','První měření',S.meas.length>0]]}

/* ---------- vykreslení: horní část ---------- */
function countTo(el,v,fmt){if(!el)return;const from=el._v??v*0.6,t0=performance.now(),d=reduceMo?0:700;el._v=v;
  const step=now=>{const k=d?Math.min(1,(now-t0)/d):1,e=1-Math.pow(1-k,3);el.textContent=fmt(from+(v-from)*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
const RG=[['kcal','var(--red)',90],['bílkoviny','var(--lime)',76],['voda','var(--cyan)',62],['kroky','var(--vio)',48]];
function rings(){const svg=$('rings');if(!svg.firstChild){svg.innerHTML='<defs><linearGradient id="rgK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d2e"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient></defs>'+RG.map((r,i)=>{const c=2*Math.PI*r[2];
   return`<circle cx="100" cy="100" r="${r[2]}" fill="none" stroke="${r[1]}" stroke-opacity=".16" stroke-width="11"/><circle class="ring" id="rg${i}" cx="100" cy="100" r="${r[2]}" fill="none" stroke="${i?r[1]:'url(#rgK)'}" stroke-width="11" stroke-linecap="round" transform="rotate(-90 100 100)" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${c.toFixed(1)}"/>`}).join('')}
  const E=eaten(TODAY),T=target(TODAY),w=S.water[TODAY]||0,gt=glassT(TODAY),st=S.steps[TODAY]||0;
  const vals=[E.kc/T,E.p/prot(),w/gt,st/8000];
  requestAnimationFrame(()=>vals.forEach((v,i)=>{const c=2*Math.PI*RG[i][2];$('rg'+i).setAttribute('stroke-dashoffset',(c*(1-Math.min(1,v))).toFixed(1))}));
  const left=T-E.kc;countTo($('rKcal'),Math.abs(left),x=>kc(x));$('rKcalL').textContent=left>=0?'kcal zbývá':'kcal přes cíl';
  $('rLeg').innerHTML=[[`${kc(E.kc)}/${kc(T)}`,'kcal'],[`${Math.round(E.p)}/${prot()} g`,'bílkoviny'],[`${f1(w*.25)}/${f1(gt*.25)} l`,'voda'],[`${(st/1000).toLocaleString('cs-CZ',{maximumFractionDigits:1})}k/8k`,'kroky']]
   .map((x,i)=>`<div><i style="background:${RG[i][1]}"></i>${x[1]}<b>${x[0]}</b></div>`).join('')}
function hero(){
  const now=trendW(),lost=S.start-now,left=Math.max(0,now-S.goal);
  $('left').innerHTML=maint()?({udrzba:'Fáze 3',nabirani:'Nabírání',rysovani:'Fáze 2'})[curPhase()]:f1(left)+'<i>kg</i>';
  $('heroSub').textContent=`${week()}. týden · ${({hubnuti:'hubnutí',rysovani:'rýsování',udrzba:'udržování',nabirani:'nabírání svalů'})[curPhase()]}`;
  countTo($('sNow'),now,f1);$('sDelta').textContent=(lost>=0?'▼ ':'▲ ')+f1(Math.abs(lost))+' kg od startu';
  $('sBmi').textContent=f1(now/((S.h/100)**2));countTo($('sKcal'),target(TODAY),kc);$('sStreak').textContent=streak();
  try{const n=lvlOf(xpCalc());$('lvN').textContent='Lv '+n;if(S.lvlSeen!=null&&n>S.lvlSeen){S.lvlSeen=n;save();setTimeout(()=>celebrate(`Úroveň ${n}!`,LVL[Math.min(n-1,LVL.length-1)],'L'+n),400)}else if(S.lvlSeen==null){S.lvlSeen=n}}catch(e){}
  rings();drawRoute(Math.min(1,Math.max(0,lost/((S.start-S.goal)||1))))}
function drawRoute(p){
  const s=$('route'),W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const pts=[];for(let i=0;i<=60;i++){const x=i/60;pts.push([x*W,H-26-(H-56)*(1-x)*(0.75+0.25*Math.sin(x*9))])}
  const path=a=>a.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' ');
  const k=Math.round(p*60),r=pts[k];
  const ms=[];for(let kg=S.start-3;kg>S.goal;kg-=3){const i=Math.round((S.start-kg)/(S.start-S.goal)*60);ms.push(`<line x1="${pts[i][0]}" x2="${pts[i][0]}" y1="${pts[i][1]}" y2="${H}" stroke="#ffffff22"/>`)}
  s.innerHTML=`<defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff4d2e" stop-opacity=".45"/><stop offset="1" stop-color="#ff4d2e" stop-opacity="0"/></linearGradient></defs>
  <path d="${path(pts)} L${W} ${H} L0 ${H}Z" fill="url(#g)"/>${ms.join('')}
  <path d="${path(pts)}" fill="none" stroke="#5a616b" stroke-width="3"/>
  <path d="${path(pts.slice(0,k+1))}" fill="none" stroke="#c6f432" stroke-width="4" stroke-linecap="round" style="filter:drop-shadow(0 0 6px rgba(198,244,50,.6))"/>
  <text x="4" y="${pts[0][1]-10}" fill="#8d97a5" font-size="12" font-family="JetBrains Mono,monospace">${f1(S.start)} kg</text>
  <text x="${W-4}" y="${pts[60][1]-12}" fill="#c6f432" font-size="12" font-family="JetBrains Mono,monospace" text-anchor="end">cíl ${f1(S.goal)}</text>
  <circle cx="${r[0]}" cy="${r[1]}" r="14" fill="#ff4d2e" opacity=".25"/><circle cx="${r[0]}" cy="${r[1]}" r="7" fill="#ff4d2e" stroke="#fff" stroke-width="3"/>`}

/* ---------- Dnes ---------- */
function alerts(){
  const out=[],lost=S.start-trendW(),ms=Math.floor(lost/3);
  if(maint()&&!S.msSeen2)out.push(`<div class="card cele pop"><h3>Fáze 2: rýsování</h3><p>Hubnutí máš za sebou. Teď jíš jen 250 kcal pod výdejem (${kc(baseK())} kcal), držíš ${prot()} g bílkovin a hlavní je síla: každý týden o kousek víc váhy nebo opakování. Tuk pomalu dál ubývá a svaly se začnou rýsovat. Sleduj pas a fotky, váha už tolik neřekne.</p><button class="btn sm" id="ph2Ok">Jdu na to</button></div>`);
  else if(ms>S.msSeen)out.push(`<div class="card cele pop"><h3>Mínus ${ms*3} kg!</h3><p>Další mezicíl je pokořený. Tělo se mění — mrkni na míry v pase a udělej si fotku pro srovnání.</p><button class="btn sm" id="msOk">Díky, jedu dál</button></div>`);
  const T=trendSeries(),first=T.find(x=>x.d>=addDays(-21));
  if(!maint()&&T.length>=4&&D(TODAY)-D(T[0].d)>=21*864e5&&first&&first.t-trendW()<0.3&&(!S.stagAck||S.stagAck<addDays(-14)))
    out.push(`<div class="card alert"><h3>Váha 3 týdny stojí</h3><p>To je normální, tělo se přizpůsobuje. Nejjednodušší řešení: ubrat 150 kcal denně (třeba menší přílohu k večeři) a přidat jednu procházku týdně.</p><div class="row"><button class="btn sm" id="stagYes">Uber 150 kcal</button><button class="btn ghost sm" id="stagNo">Zatím ne</button></div></div>`);
  const f21=T.find(x=>x.d>=addDays(-21));
  if(!maint()&&f21&&D(TODAY)-D(S.since)>=21*864e5&&D(TODAY)-D(f21.d)>=14*864e5&&(f21.t-trendW())/((D(TODAY)-D(f21.d))/864e5/7)>1.3&&(!S.fastAck||S.fastAck<addDays(-14)))
    out.push(`<div class="card alert"><h3>Hubneš moc rychle</h3><p>Přes 1,3 kg týdně už tělo bere i svaly a ty budeš chtít pak rýsovat. Přidej 200 kcal denně.</p><div class="row"><button class="btn sm" id="fastYes">Přidat 200 kcal</button><button class="btn ghost sm" id="fastNo">Nechat</button></div></div>`);
  $('alerts').innerHTML=out.join('');
  if($('fastYes'))$('fastYes').onclick=()=>act('Přidáno 200 kcal denně',()=>{S.adj+=200;S.fastAck=TODAY});
  if($('fastNo'))$('fastNo').onclick=()=>upd(()=>S.fastAck=TODAY);
  if($('ph2Ok'))$('ph2Ok').onclick=()=>upd(()=>S.msSeen2=1);
  if($('msOk'))$('msOk').onclick=()=>upd(()=>S.msSeen=ms);
  if($('stagYes'))$('stagYes').onclick=()=>act('Ubráno 150 kcal denně',()=>{S.adj-=150;S.stagAck=TODAY});
  if($('stagNo'))$('stagNo').onclick=()=>upd(()=>S.stagAck=TODAY)}
function todayCard(){
  const p=planFor(TODAY),done=trainedOn(TODAY),rest=p.id==='rest';
  $('todayCard').innerHTML=`<span class="tag ${p.a}">${DAYS[wdOf(TODAY)]} · ${phase()}. fáze</span>
  <h2 style="margin-top:8px">${sesTitle(p,TODAY)}</h2>
  <p><span class="res">${Math.round(mins(p)*(p.a==='sila'?1:lightF(TODAY)))}</span> <span class="mut">minut</span>${S.light[TODAY]?' <span class="tag">lehčí verze</span>':''}</p>
  ${WX&&WX.today&&WX.today.bad&&p.z&&!indoor(TODAY)?`<p class="small" style="color:var(--red);margin:0 0 6px">Předpověď: ${WXC(WX.today.c)}, ${Math.round(WX.today.tx)} °C, srážky ${WX.today.pp} %. Zvaž variantu pod střechou.</p>`:''}
  <p class="mut">${p.id==='kolo'&&phase()===3?'10 min rozjetí, pak 6× 2 min ostře a 2 min volně, nakonec 5 min vyjetí. Použij časovač.':sesNote(p)}${indoor(TODAY)&&p.z?' Dnes varianta pod střechou.':''}</p>
  <div class="row">${!done&&!S.sick[TODAY]&&sickLeft()>0?'':''}<button class="btn ${done?'done':''}" id="doneBtn">${done?'Splněno ✓':rest?'Prošel jsem se':'Mám hotovo'}</button>
  ${S.sick[TODAY]?'<button class="btn on sm" id="sickBtn">✓ Nemocný / volno</button>':sickLeft()>0?`<button class="btn ghost sm" id="sickBtn">Nemocný (chrání sérii, zbývá ${sickLeft()}×)</button>`:''}${p.z?`<button class="btn ghost sm" id="rainBtn">${S.rain[TODAY]?'Přece jen jdu ven':'Dnes nejdu ven'}</button>`:''}
  ${p.a==='sila'?'<button class="btn sm" id="goWk">Začít trénink</button>':''}${p.a==='sila'&&!S.gym?'<button class="btn ghost sm" id="goCirc">Časovač okruhu</button>':''}${p.id==='kolo'&&phase()===3?'<button class="btn ghost sm" id="goInt">Časovač intervalů</button>':''}</div>
  ${p.a==='kolo'&&indoor(TODAY)?`<p class="small" style="margin:10px 0 0">Na trenažéru doporučuju: <button class="btn ghost sm" data-cw="${['z2','ss','z2','thr','z2','ss','z2','vo2'][(week()-1)%8]}">${CW.find(w=>w.id===['z2','ss','z2','thr','z2','ss','z2','vo2'][(week()-1)%8]).n}</button></p>`:''}
  ${readyHtml()}
  <p class="mut" style="margin-top:10px">Tento týden ${pl(trainDays(monday(TODAY),TODAY),'trénink','tréninky','tréninků')} · série ${pl(streak(),'den','dny','dní')} v řadě.</p>`;
  $('doneBtn').onclick=()=>{const on=!S.done[TODAY];upd(()=>{S.done[TODAY]=on});if(on)celebrate('Trénink splněn!',`Série ${pl(streak(),'den','dny','dní')} v řadě`,'✓')};
  if($('sickBtn'))$('sickBtn').onclick=()=>upd(()=>{S.sick=S.sick||{};S.sick[TODAY]=!S.sick[TODAY]});
  if($('lightBtn'))$('lightBtn').onclick=()=>upd(()=>{S.light[TODAY]=!S.light[TODAY]});
  if($('goWk'))$('goWk').onclick=()=>startWk(S.gym?'AB'[wkOf(p)]:'home');
  if($('rainBtn'))$('rainBtn').onclick=()=>upd(()=>{S.rain[TODAY]=!S.rain[TODAY]});
  if($('goCirc'))$('goCirc').onclick=startCirc;if($('goInt'))$('goInt').onclick=()=>$('tInt').click()}
function foodToday(){
  const M=dayMenu(TODAY),e=eatOf(TODAY),E=eaten(TODAY),T=M.T;
  $('eatTxt').innerHTML=`<b>${kc(E.kc)}</b> z ${kc(T)} kcal · ${Math.round(E.p)} z ${prot()} g bílkovin`;
  const left=T-E.kc;$('eatLeft').textContent=left>=0?`zbývá ${kc(left)} kcal`:`přes o ${kc(-left)} kcal`;
  $('eatBar').className='bar'+(left>=0?' ok':'');$('eatBar').firstElementChild.style.width=Math.min(100,E.kc/T*100)+'%';
  $('eatList').innerHTML=M.meals.map(m=>{const on=!!e.m[m.si];return`<div class="ex"><label class="cl"><input type="checkbox" class="ck" data-eat="${m.si}" ${on?'checked':''}><span>${sico(m.si)}${SLOTS[m.si]}: ${esc(m.n)}</span></label><span class="num mut">${kc(m.kc)} kcal</span></div>`}).join('');
  $('extraList').innerHTML=(e.x||[]).map((x,i)=>`<div class="ex swp"><span>${esc(x.n)} <span class="mut">${kc(x.kc)} kcal · ${Math.round(x.p)} g B</span></span><button class="x" data-xdel="${i}" aria-label="Smazat">×</button></div>`).join('');
  const w=S.water[TODAY]||0,gt=glassT(TODAY);$('waterTxt').innerHTML=`<b>${f1(w*.25)} l</b> z ${f1(gt*.25)} l`;
  $('glass').innerHTML=Array.from({length:Math.max(gt,w)},(_,i)=>`<span class="${i<w?'f':''}"></span>`).join('');
  const mo=+TODAY.slice(5,7),act2=SUP.filter(x=>S.supOn[x[0]]&&(x[0]!=='d3'||mo>=10||mo<=4)),sp=S.sup[TODAY]||{};
  $('supCard').hidden=!act2.length;
  $('supList').innerHTML=act2.map(x=>`<div class="ex"><label class="cl"><input type="checkbox" class="ck" data-sup="${x[0]}" ${sp[x[0]]?'checked':''}><span>${x[1]}<br><span class="mut small">${x[2]}</span></span></label></div>`).join('')+(S.supOn.prot!==false?'<p class="mut small">Proteinový nápoj je v jídelníčku jen ve dny, kdy jídlo nepokryje bílkoviny.</p>':'');
  $('mK').value=S.steps[TODAY]??'';fsRender();
  const md=S.mood[TODAY]||{};$('mU').value=md.u??'';drinksCard();mornCard();const gr=dayGrade(TODAY);$('dayScore').textContent=gr?gr[0]:'';$('dayScore').style.cssText=gr?`margin-left:8px;background:${gr[1]};color:${gr[2]};border-color:transparent`:'display:none';$('mS').value=md.s??'';$('mE').value=md.e??'';$('mH').value=md.h??''}
$('eatList').onchange=e=>{const si=e.target.dataset.eat;if(si==null)return;const M=dayMenu(TODAY).meals.find(m=>m.si==si);
  upd(()=>{const x=ensureEat(TODAY);if(e.target.checked)x.m[si]={n:M.n,kc:M.kc,p:M.p};else delete x.m[si]})};
$('qSel').innerHTML=QUICK.map((q,i)=>`<option value="${i}">${q[0]} (${q[1]} kcal)</option>`).join('');
$('qAdd').onclick=()=>{const q=QUICK[$('qSel').value];upd(()=>ensureEat(TODAY).x.push({n:q[0],kc:q[1],p:q[2]}))};
$('cForm').onsubmit=e=>{e.preventDefault();const n=$('cName').value.trim().slice(0,60),k=+$('cKc').value,p=+$('cP').value||0;if(!n||!(k>0))return;
  upd(()=>ensureEat(TODAY).x.push({n,kc:k,p}));$('cName').value=$('cKc').value=$('cP').value=''};
$('extraList').onclick=e=>{const b=e.target.closest('[data-xdel]');if(!b)return;act('Položka smazána',()=>S.eat[TODAY].x.splice(+b.dataset.xdel,1))};
$('supList').onchange=e=>{const k=e.target.dataset.sup;if(k)upd(()=>{const s=S.sup[TODAY]||(S.sup[TODAY]={});s[k]=e.target.checked})};
$('mK').onchange=()=>upd(()=>{const v=parseInt($('mK').value);if(v>=0)S.steps[TODAY]=v;else delete S.steps[TODAY]});
$('wPlus').onclick=()=>upd(()=>{S.water[TODAY]=(S.water[TODAY]||0)+1});
$('wMinus').onclick=()=>upd(()=>{S.water[TODAY]=Math.max(0,(S.water[TODAY]||0)-1)});
$('mU').onchange=()=>upd(()=>{const m=S.mood[TODAY]||(S.mood[TODAY]={});const v=parseFloat($('mU').value);m.u=isNaN(v)?undefined:v});
['mS','mE','mH'].forEach((id,i)=>$(id).onchange=()=>upd(()=>{const m=S.mood[TODAY]||(S.mood[TODAY]={});const v=parseFloat($(id).value);m['seh'[i]]=isNaN(v)?undefined:v}));

/* ---------- Jídlo ---------- */
function menu(){
  document.querySelectorAll('#styleSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===(S.style||'vse')));
  $('daySeg').innerHTML=[0,1,2,3,4,5,6].map(i=>`<button data-o="${i}" aria-pressed="${i===dayOff}">${i?DNAME(addDays(i)):'Dnes'}</button>`).join('');
  const d=addDays(dayOff),M=dayMenu(d),wd=wdOf(d);const notes=[];
  if(planFor(d).id==='long')notes.push('den dlouhé jízdy, proto +300 kcal');
  if(S.free===wd)notes.push('volný den, +500 kcal');
  if(isTrain(d)&&activeSlots().includes(3))notes.push('odpolední svačina je bílkovinná kvůli tréninku');
  if(S.two)notes.push(`vaříš pro dva: její porce jsou asi ×${f1(S.pk/M.T)}`);
  $('dayNote').textContent=`Porce na ${kc(M.T)} kcal`+(notes.length?' — '+notes.join(', ')+'.':'.');
  const nextPrep=prepLunch(addDays(1,d));
  $('menu').innerHTML=M.meals.map(m=>`<div class="meal"><div class="mh"><div></div><div><b>${sico(m.si)}${SLOTS[m.si]}: ${esc(m.n)}</b>${S.fav[m.n]?' <span class="tag">oblíbené</span>':''}
    ${m.prep?'<div class="mut small">Zbytek ze včerejší večeře — vezmi v krabičce.</div>':''}${m.si===4&&nextPrep?'<div class="mut small">Uvař dvojnásobek, polovina je zítřejší oběd.</div>':''}
    <div class="mut">${m.L.map(x=>`${I[x.k][0]} ${qty(x)} <span style="white-space:nowrap">(${czk(x.c)})</span>`).join(' · ')}</div></div>
    <div class="num"><b>${czk(m.c)}</b><br>${kc(m.kc)} kcal<br><span class="mut">${Math.round(m.p)} g B</span></div></div>
    <details style="margin-top:6px"><summary class="mut">Postup · ${m.m[3]} min</summary><p style="margin:6px 0">${m.m[4]}</p></details>
    ${m.si===5?'':`<div class="row" style="margin-top:6px"><button class="btn ghost sm" data-sw="${m.si}">Jiné</button><button class="btn ghost sm ${S.fav[m.n]?'on':''}" data-fav="${esc(m.n)}">${S.fav[m.n]?'Oblíbené ✓':'Oblíbit'}</button><button class="btn ghost sm" data-ban="${esc(m.n)}">Nechci</button></div>`}</div>`).join('');
  $('menuTot').innerHTML=`<span>Celkem</span><span>${czk(M.c)} · ${kc(M.kc)} kcal · ${Math.round(M.p)} g B</span>`;
  $('fibBar').firstElementChild.style.width=Math.min(100,M.fib/30*100)+'%';$('fibTxt').textContent=`Vláknina ${Math.round(M.fib)} g z doporučených 30 g`;
  $('vegBar').firstElementChild.style.width=Math.min(100,M.veg/500*100)+'%';$('vegTxt').textContent=`Zelenina a ovoce ${Math.round(M.veg)} g z doporučených 500 g`;
  const W=[0,1,2,3,4,5,6].map(i=>dayMenu(addDays(i)));const wk=W.reduce((a,x)=>a+x.c*twoF(x.d),0);
  $('weekFood').innerHTML=W.map((x,i)=>`<div class="ex"><span>${i?DNAME(x.d):'Dnes'} <span class="mut">· ${esc((x.meals.find(m=>m.si===2)||x.meals[0]).n)}</span></span><b class="num">${czk(x.c*twoF(x.d))}</b></div>`).join('')+
    `<div class="tot"><span>7 dní${S.two?' pro dva':''}</span><span>${czk(wk)}</span></div>`;
  const over=wk>S.budget;$('budBar').className='bar'+(over?'':' ok');$('budBar').firstElementChild.style.width=Math.min(100,wk/(S.budget||1)*100)+'%';
  $('budTxt').textContent=`Rozpočet ${czk(S.budget)} na týden. `+(over?`Jsi o ${czk(wk-S.budget)} přes — zkus styl „Levně“ nebo vyměň dražší jídla (losos, hovězí).`:`Zbývá ${czk(S.budget-wk)}.`);
  shop(W);favs();exChips();prep();recipes();aiPlanCard()}
function shop(W){
  const agg={};W.forEach(x=>{const f=twoF(x.d);x.meals.forEach(m=>m.L.forEach(l=>{const a=agg[l.k]||(agg[l.k]={k:l.k,q:0,g:0});a.q+=l.q*f;a.g+=l.g*f}))});
  let tot=0;const rows=Object.values(agg).map(a=>{const x=I[a.k],pr=price(a.k);let txt,c;
    if(x[5]){const n=Math.ceil(a.q),pk=Math.ceil(n/x[6]);txt=`${n} ks → ${pk}× balení po ${x[6]} ks`;c=pk*x[6]*pr}
    else if(x[6]){const pk=Math.ceil(a.g/x[6]);txt=`${Math.round(a.g)} g → ${pk}× ${x[6]>=1000?f1(x[6]/1000)+' kg':x[6]+' g'}`;c=pk*x[6]/1000*pr}
    else{const g=Math.ceil(a.g/50)*50;txt=`${g>=1000?f1(g/1000)+' kg':g+' g'} (na váhu)`;c=g/1000*pr}
    const home=!!S.pantry[a.k];if(!home)tot+=c;return{k:a.k,txt,c,home}}).sort((a,b)=>(a.home-b.home)||(b.c-a.c));
  $('shop').innerHTML=rows.map(r=>`<div class="ex" style="${r.home?'opacity:.5':''}"><label class="cl" style="${S.got[r.k]?'text-decoration:line-through;opacity:.55':''}"><input type="checkbox" class="ck" data-got="${r.k}" ${S.got[r.k]?'checked':''} ${r.home?'disabled':''}><span>${I[r.k][0]}<br><span class="mut small">${r.txt}</span></span></label>
    <span class="row" style="flex-wrap:nowrap"><b class="num">${r.home?'doma':czk(r.c)}</b><button class="btn ghost sm" data-home="${r.k}">${r.home?'Koupit':'Doma'}</button></span></div>`).join('');
  $('shopTot').innerHTML=`<span>U pokladny</span><span>${czk(tot)}</span>`}
function favs(){const f=Object.keys(S.fav).filter(k=>S.fav[k]),b=Object.keys(S.ban).filter(k=>S.ban[k]);
  $('favList').innerHTML=(f.length||b.length)?[...f.map(n=>`<div class="ex"><span>Oblíbené: ${esc(n)}</span><button class="x" data-unfav="${esc(n)}" aria-label="Odebrat">×</button></div>`),...b.map(n=>`<div class="ex"><span>Nechci: ${esc(n)}</span><button class="x" data-unban="${esc(n)}" aria-label="Vrátit">×</button></div>`)].join(''):'Zatím nic. U jídla dej „Oblíbit“ (bude častěji) nebo „Nechci“ (už se nenabídne).'}
function exChips(){$('fEx').innerHTML=Object.keys(EXCL).map(g=>`<button class="btn ghost sm ${S.ex[g]?'on':''}" data-ex="${g}">${S.ex[g]?'✓ ':''}${g}</button>`).join('');
  $('fNm').value=String(S.nm);$('fFree').value=String(S.free);$('fBud').value=S.budget;$('fPk').value=S.pk;
  $('fPrep').classList.toggle('on',!!S.prep);$('fTwo').classList.toggle('on',!!S.two);
  if(!$('prices').childElementCount)$('prices').innerHTML=Object.keys(I).map(k=>`<label>${I[k][0]} (Kč/${I[k][5]?'ks':'kg'})<input type="number" step="0.5" min="0" data-p="${k}" value="${price(k)}" inputmode="decimal"></label>`).join('')}
$('styleSeg').onclick=e=>{const b=e.target.closest('button');if(b)upd(()=>S.style=b.dataset.s)};
$('daySeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;dayOff=+b.dataset.o;menu()};
const bump=(d,si)=>{S.sw=S.sw||{};const k=d+'|'+si;S.sw[k]=(S.sw[k]||0)+1};
$('menu').onclick=e=>{const t=e.target.closest('button');if(!t)return;const d=addDays(dayOff);
  if(t.dataset.sw!=null)upd(()=>bump(d,+t.dataset.sw));
  else if(t.dataset.fav!=null)upd(()=>{S.fav[t.dataset.fav]=!S.fav[t.dataset.fav]});
  else if(t.dataset.ban!=null)act(`„${t.dataset.ban}“ se už nenabídne`,()=>{S.ban[t.dataset.ban]=true;S.fav[t.dataset.ban]=false})};
$('rerollDay').onclick=()=>upd(()=>{const d=addDays(dayOff);[0,1,2,3,4].forEach(i=>bump(d,i))});
$('favList').onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.unfav!=null)upd(()=>{S.fav[t.dataset.unfav]=false});if(t.dataset.unban!=null)upd(()=>{S.ban[t.dataset.unban]=false})};
$('shop').onclick=e=>{const h=e.target.closest('[data-home]');if(h)upd(()=>{S.pantry[h.dataset.home]=!S.pantry[h.dataset.home]})};
$('shop').onchange=e=>{const k=e.target.dataset.got;if(k)upd(()=>{S.got[k]=e.target.checked})};
$('shopReset').onclick=()=>act('Odškrtnutí vymazáno',()=>{S.got={}});
$('fEx').onclick=e=>{const b=e.target.closest('[data-ex]');if(b)upd(()=>{S.ex[b.dataset.ex]=!S.ex[b.dataset.ex]})};
$('fNm').onchange=()=>upd(()=>S.nm=+$('fNm').value);$('fFree').onchange=()=>upd(()=>S.free=+$('fFree').value);
$('fBud').onchange=()=>upd(()=>S.budget=Math.max(0,+$('fBud').value||0));$('fPk').onchange=()=>upd(()=>S.pk=Math.min(3500,Math.max(1000,+$('fPk').value||1800)));
$('fPrep').onclick=()=>upd(()=>S.prep=!S.prep);$('fTwo').onclick=()=>upd(()=>S.two=!S.two);
$('prices').onchange=e=>{const k=e.target.dataset.p;if(!k)return;const v=parseFloat(e.target.value);if(v>=0)upd(()=>{S.prices[k]=v})};
$('sweet').innerHTML=SWEET.map(t=>`<li>${t}</li>`).join('');

/* ---------- Trénink ---------- */
function plan(){
  document.querySelectorAll('#seasonSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===S.season));
  $('avail').innerHTML=DAYS.map((d,i)=>`<button class="btn ghost sm ${S.avail[i]?'on':''}" data-av="${i}">${d}</button>`).join('');
  const ph=phase(),P=weekPlan(),mon=monday(TODAY);
  $('phaseTxt').textContent=(isDeload()?'ODLEHČOVACÍ TÝDEN. ':'')+(curPhase()==='nabirani'?'Nabírání: 4× síla je hlavní, kardio 2× klidně pro zdraví a regeneraci. ':curPhase()==='udrzba'?'Udržování: 3× síla udrží svaly, kolo a brusle pro radost a zdraví. ':maint()?'Rýsování: 4× síla je základ, kolo a brusle pálí zbytek tuku. ':'Hubnutí: 3× síla drží svaly, kolo a brusle pálí tuk. ')+['','Týden 1–4: rozjezd, hlavně pravidelnost.','Týden 5–8: kardio o čtvrtinu delší.','Týden 9+: kardio o polovinu delší, místo klidného kola intervaly.'][ph]+` Teď jsi v ${week()}. týdnu. Mimo tréninky choď: cíl 8 000+ kroků denně.`;
  const lab={kolo:'kolo',brusle:'brusle',sila:'síla',chuze:'odpočinek'};
  $('week').innerHTML=P.map((p,i)=>{const d=addDays(i,mon);return`<li class="${d===TODAY?'today':''} ${pickDay===i?'pick':''}"><div class="day">${DAYS[i]}</div>
    <div><b>${sesTitle(p,d)}</b>${trainedOn(d)?' <span class="tag">✓</span>':''}<br><span class="tag ${p.a}">${lab[p.a]}</span> <span class="mut">${sesNote(p)}</span><br><button class="btn ghost sm" data-mv="${i}" style="margin-top:6px">${pickDay===i?'Zrušit':pickDay>=0?'Sem':'Přesunout'}</button></div>
    <div class="min">${mins(p)} min</div></li>`}).join('');
  document.querySelectorAll('#gymSeg button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.g==='1')===!!S.gym));
  $('tCirc').hidden=!!S.gym;$('wkB').hidden=!S.gym;$('wkA').textContent=S.gym?'Trénink krok za krokem: A':'Trénink krok za krokem';$('wkB').textContent='Trénink B';
  if(S.gym){$('circTxt').textContent='Střídáš trénink A a B (3× týdně). Pauza mezi sériemi 90–120 s. Když ve všech sériích zvládneš horní hranici opakování, příště přidej 2,5 kg. Na začátku 2 týdny s lehčí váhou, nauč se techniku.';
    $('circuit').innerHTML=GYM.map((W,wi)=>`<h3 style="font-size:20px;margin-top:10px">Trénink ${'AB'[wi]}</h3>`+W.map(e=>{const h=(S.lift[e[0]]||[]),l=h[h.length-1],up=+((e[1].match(/–(\d+)/)||[])[1]||0);
      return`<div class="ex" style="grid-template-columns:1fr"><div class="exrow"><svg class="thumb" viewBox="0 0 200 200" aria-hidden="true">${thumb(GKEY[e[0]])}</svg><div style="flex:1"><b>${e[0]}</b> · ${e[1]}${l?` <span class="tag">naposledy ${f1(l.kg)} kg × ${l.r}</span>`:''}
      ${l&&up&&l.r>=up?'<br><span style="color:#5b8a00;font-weight:600">Příště přidej 2,5 kg</span>':''}
      <p class="small mut" style="margin:4px 0">${e[2]}</p><button type="button" class="btn ghost sm" data-guide="${GKEY[e[0]]}">Návod s animací</button></div>
      <form class="row" data-lift="${esc(e[0])}"><input type="number" step="0.5" min="0" placeholder="kg" style="width:80px" inputmode="decimal" aria-label="Váha kg"><input type="number" min="1" max="50" placeholder="opak." style="width:80px" inputmode="numeric" aria-label="Opakování"><button class="btn ghost sm">Zapsat</button></form></div></div>`}).join('')).join('')}
  else{$('circTxt').textContent=['','3 kola, každý cvik 40 s, pauza 20 s, mezi koly 90 s.','4 kola, cvik 40 s, pauza 20 s.','4 kola, cvik 45 s, pauza 15 s. Když je to lehké, zvyš úroveň.'][ph]+' Na rýsování časem pomůže posilovna nebo aspoň jednoručky.';
  $('circuit').innerHTML=CIRC.map((c,i)=>{const l=S.lvl[i]??1;return`<div class="ex" style="grid-template-columns:1fr"><div class="exrow"><svg class="thumb" viewBox="0 0 200 200" aria-hidden="true">${thumb(GKEY[c.n])}</svg><div style="flex:1"><b>${c.n}</b> · ${c.r} <span class="tag">úroveň ${l+1}/4</span><br><span>${c.lv[l]}</span>
    <p class="small mut" style="margin:4px 0">${c.how}</p>
    <div class="row"><button class="btn ghost sm" data-guide="${GKEY[c.n]}">Návod s animací</button><button class="btn ghost sm" data-lv="${i}" data-dir="-1" ${l<=0?'disabled':''}>Lehčí</button><button class="btn ghost sm" data-lv="${i}" data-dir="1" ${l>=3?'disabled':''}>Bylo to lehké → těžší</button></div></div></div></div>`}).join('')}
  $('deloadTxt').hidden=!isDeload();$('deloadTxt').textContent='Tento týden je odlehčovací: o sérii méně, váhy o 20 % lehčí a kardio jen v pohodě. Tělo zregeneruje a pak poroste dál.';
  $('plateCard').hidden=!S.gym;mobility();progCard();customCard();ftpCard();
  guide();
  $('warm').innerHTML=WARM.map(t=>`<li>${t}</li>`).join('');$('stretch').innerHTML=STRETCH.map(t=>`<li>${t}</li>`).join('');
  const mx=Math.round(208-0.7*S.age);$('hrTxt').textContent=`Tvoje maximální tepovka je odhadem ${mx} tepů/min (vzorec 208 − 0,7 × věk). Přesnější je změřit ji sporttesterem.`;
  const Z=[[50,60,'Zóna 1 – regenerace','procházka, vyjetí'],[60,70,'Zóna 2 – pálení tuků','většina jízd, mluvíš v celých větách'],[70,80,'Zóna 3 – tempo','svižná jízda, mluvíš v krátkých větách'],[80,90,'Zóna 4 – práh','intervaly, mluvit nejde'],[90,100,'Zóna 5 – maximum','krátké sprinty, zatím nepotřebuješ']];
  $('hr').innerHTML=Z.map(z=>`<div class="ex"><span><b>${z[2]}</b><br><span class="mut small">${z[3]}</span></span><b class="num">${Math.round(mx*z[0]/100)}–${Math.round(mx*z[1]/100)}</b></div>`).join('');
  const t=trendW();
  $('runCard').innerHTML=t<90?`<h3>Běh odemčen</h3><p class="mut">Pod 90 kg jsou klouby připravenější. Začni 2× týdně místo jedné jízdy, střídání chůze a běhu, každý týden o krok dál:</p>
    ${[['1',1,2,8],['2',2,2,6],['3',3,2,5],['4',5,2,4],['5',8,2,3],['6',12,2,2],['7',20,0,1],['8',30,0,1]].map(r=>`<div class="ex"><span>Týden ${r[0]}</span><span class="num">${r[3]}× ${r[1]} min běh${r[2]?' + '+r[2]+' min chůze':''}</span></div>`).join('')}`
    :`<h3>Běh</h3><p class="mut">Při současné váze jsou kolo a brusle k kloubům šetrnější. Běžecký plán se odemkne pod 90 kg — zbývá ${f1(t-90)} kg.</p>`;
  const R=S.rides.filter(r=>!UI.rf||UI.rf==='all'||r.a===UI.rf).sort((a,b)=>a.d<b.d?1:-1).slice(0,30);
  $('rides').innerHTML=R.length?R.map(r=>`<div class="ex swp"><span>${DNAME(r.d)} · <b>${ANAME[r.a]||esc(r.a)}</b> <span class="mut">${r.min} min${r.km?' · '+f1(r.km)+' km · '+f1(r.km/(r.min/60))+' km/h':''}</span></span><span class="row" style="flex-wrap:nowrap"><span class="num">${kc(r.kc)} kcal</span><button class="x" data-rdel="${r.id}" aria-label="Smazat">×</button></span></div>`).join(''):'<p class="mut">Zatím žádné zapsané jízdy.</p>';
  if(!$('rD').value)$('rD').value=TODAY;burn()}
$('seasonSeg').onclick=e=>{const b=e.target.closest('button');if(b)upd(()=>S.season=b.dataset.s)};
$('avail').onclick=e=>{const b=e.target.closest('[data-av]');if(!b)return;upd(()=>{S.avail[+b.dataset.av]=S.avail[+b.dataset.av]?0:1;S.perm=null})};
$('week').onclick=e=>{const b=e.target.closest('[data-mv]');if(!b)return;const i=+b.dataset.mv;
  if(pickDay<0){pickDay=i;plan()}else if(pickDay===i){pickDay=-1;plan()}else{const a=pickDay;pickDay=-1;act(`Prohozeno: ${DAYS[a]} ↔ ${DAYS[i]}`,()=>{const p=(S.perm||[0,1,2,3,4,5,6]).slice();[p[a],p[i]]=[p[i],p[a]];S.perm=p})}};
$('gymSeg').onclick=e=>{const b=e.target.closest('button');if(b)upd(()=>S.gym=b.dataset.g==='1')};
$('circuit').onsubmit=e=>{e.preventDefault();const f=e.target.closest('[data-lift]');if(!f)return;const [k,r]=f.querySelectorAll('input');const kg=parseFloat(k.value),rr=parseInt(r.value);if(!(kg>=0&&rr>0))return;
  upd(()=>{const h=S.lift[f.dataset.lift]||(S.lift[f.dataset.lift]=[]);h.push({d:TODAY,kg,r:rr});if(h.length>20)h.shift();S.done[TODAY]=true})};
$('circuit').onclick=e=>{const b=e.target.closest('[data-lv]');if(!b)return;upd(()=>{const i=+b.dataset.lv;S.lvl[i]=Math.min(3,Math.max(0,(S.lvl[i]??1)+(+b.dataset.dir)))})};
let gKey='drep';const gOpt={th:-.6,spd:1,bad:false};const THC={};const thumb=k=>THC[k]||(THC[k]=figThumb(k));
function gMark(){const st=ANIMS.get($('gAnim'));if(!st)return;
  document.querySelectorAll('#gView button').forEach(b=>b.setAttribute('aria-pressed',Math.abs(+b.dataset.v-st.th)<.01));
  document.querySelectorAll('#gSpd button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===st.spd));
  document.querySelectorAll('#gMode button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m==='1')===!!st.bad));
  $('gPlay').textContent=st.paused?'Přehrát':'Pauza'}
function guide(){
  $('gList').innerHTML=Object.keys(EXG).filter(gFilt).map(k=>`<button class="gchip ${k===gKey?'on':''}" data-g="${k}"><svg viewBox="0 0 200 200" aria-hidden="true">${thumb(k)}</svg>${EXG[k].n}</button>`).join('');
  const g=EXG[gKey];$('gMode').hidden=!g.bad;if(!g.bad)gOpt.bad=false;
  setAnim($('gAnim'),gKey,{drag:true,th:g.view??gOpt.th,spd:gOpt.spd,bad:gOpt.bad,labels:true,onRep:r=>{$('gReps').textContent='opakování '+r},onView:()=>{gOpt.th=ANIMS.get($('gAnim')).th;gMark()}});
  $('gReps').textContent='opakování 0';gMark();
  $('gText').innerHTML=`<h3 style="font-size:26px">${g.n}</h3><p class="mut small" style="margin:0 0 6px">Zapojuje: ${g.sv}</p>
   <div class="chips" style="margin-bottom:8px">${(g.mu||[]).map(m=>`<span class="tag kolo">${{quad:'přední stehna',ham:'zadní stehna',glute:'hýždě',core:'střed těla',chest:'prsa',back:'záda',shoulder:'ramena',bi:'biceps',tri:'triceps',calf:'lýtka'}[m]}</span>`).join('')}</div>
   ${gOpt.bad&&g.bad?`<div class="card alert" style="margin:0 0 10px;padding:12px"><b>Ukázaná chyba: ${g.bad.t}</b><p class="small" style="margin:4px 0 0">Přepni na „Správně“ a porovnej. Animace je ve stejném tempu.</p></div>`:''}
   <b>Postup</b><ol>${g.st.map(x=>`<li>${x}</li>`).join('')}</ol>
   <b>Na co si dát pozor</b><ul class="warn">${g.ch.map(x=>`<li>${x}</li>`).join('')}</ul>
   <p><b>Dýchání:</b> ${g.br}</p>${g.sf?`<p><b>Bezpečnost:</b> ${g.sf}</p>`:''}
   ${altHtml(gKey)}
   ${SAMPLE&&SLIM&&SLIM.images?`<p style="margin:12px 0 4px"><b>Kontrola techniky z fotky</b></p><p class="mut small" style="margin:0 0 6px">Nech se vyfotit z boku v nejtěžší poloze cviku.</p><label class="btn ghost sm" style="display:inline-flex;align-items:center;cursor:pointer">Nahrát fotku<input type="file" id="techIn" accept="image/*" capture="environment" hidden></label><div id="techOut" class="aiout" style="white-space:pre-wrap"></div>`:''}
   <p class="mut small">Červeně žhnou pracující svaly, modrá čárkovaná je dráha závaží, oblouk ukazuje úhel v kloubu (zeleně = cílová hloubka). Tempo: asi 2 s do těžší fáze, 1 s zpět.</p>`}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='techIn'){const f=e.target.files[0];e.target.value='';if(f)techPhoto(f)}});
function openGuide(k){if(!EXG[k])return;gKey=k;CUR='trenink';plan();document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-selected',x.dataset.t==='trenink'));
  document.querySelectorAll('main section').forEach(x=>x.hidden=x.id!=='trenink');$('dash').hidden=true;movePill();guide();$('guideCard').scrollIntoView({behavior:reduceMo?'auto':'smooth',block:'start'})}
const gSt=()=>ANIMS.get($('gAnim'));
$('gPlay').onclick=()=>{const st=gSt();if(!st)return;st.paused=!st.paused;gMark()};
$('gPrev').onclick=()=>{const st=gSt();if(!st)return;st.paused=true;st.vt-=PER/16;drawAnim($('gAnim'),st);gMark()};
$('gNext').onclick=()=>{const st=gSt();if(!st)return;st.paused=true;st.vt+=PER/16;drawAnim($('gAnim'),st);gMark()};
$('gSpd').onclick=e=>{const b=e.target.closest('button'),st=gSt();if(!b||!st)return;st.spd=gOpt.spd=+b.dataset.s;gMark()};
$('gView').onclick=e=>{const b=e.target.closest('button'),st=gSt();if(!b||!st)return;st.th=gOpt.th=+b.dataset.v;drawAnim($('gAnim'),st);gMark()};
$('gMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;gOpt.bad=b.dataset.m==='1';guide()};
$('gList').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;gKey=b.dataset.g;guide()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-guide]');if(b){e.preventDefault();openGuide(b.dataset.guide)}});
function rideKc(a,min,km){return met(a,min,km)*trendW()*min/60}
function rPrev(){const a=$('rA').value,m=+$('rM').value,k=+$('rK').value;$('rPrev').textContent=m>0?`Odhad: ${kc(rideKc(a,m,k))} kcal`+(k&&m?` · průměr ${f1(k/(m/60))} km/h`:''):''}
['rA','rM','rK'].forEach(id=>$(id).oninput=rPrev);
$('rForm').onsubmit=e=>{e.preventDefault();const a=$('rA').value,m=+$('rM').value,k=+$('rK').value||0,d=$('rD').value||TODAY;if(!(m>0))return;
  upd(()=>{S.rides.push({id:Date.now(),d,a,min:m,km:k,kc:Math.round(rideKc(a,m,k))});S.done[d]=true});$('rM').value=$('rK').value='';$('rPrev').textContent='Uloženo.'};
$('rides').onclick=e=>{const b=e.target.closest('[data-rdel]');if(b)act('Záznam smazán',()=>{S.rides=S.rides.filter(r=>String(r.id)!==b.dataset.rdel)})};
$('gpx').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const x=new DOMParser().parseFromString(await f.text(),'application/xml');
  const pts=[...x.getElementsByTagName('trkpt')].map(p=>({la:+p.getAttribute('lat'),lo:+p.getAttribute('lon'),t:p.getElementsByTagName('time')[0]?.textContent}));
  if(pts.length<2)throw 0;let km=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],R=6371,dl=(b.la-a.la)*Math.PI/180,dn=(b.lo-a.lo)*Math.PI/180;
    const h=Math.sin(dl/2)**2+Math.cos(a.la*Math.PI/180)*Math.cos(b.la*Math.PI/180)*Math.sin(dn/2)**2;km+=2*R*Math.asin(Math.sqrt(h))}
  const t0=Date.parse(pts[0].t),t1=Date.parse(pts[pts.length-1].t);const m=isNaN(t0)||isNaN(t1)?0:Math.round((t1-t0)/6e4);
  $('rK').value=f1(km).replace(',','.');if(m)$('rM').value=m;if(!isNaN(t0))$('rD').value=iso(new Date(t0));
  $('rA').value=m&&km/(m/60)<15?'brusle':'kolo';rPrev();$('rPrev').textContent=`Načteno ${f1(km)} km${m?' za '+m+' min':''}. Zkontroluj aktivitu a dej Uložit.`}
  catch(_){$('rPrev').textContent='Soubor se nepodařilo přečíst. Potřebuji GPX se záznamem trasy.'}e.target.value=''};
const ACTS=[['Kolo pohodově (16–19 km/h)',6.8],['Kolo svižně (19–22 km/h)',8],['Rotoped / trenažér střední',6.8],['In-line brusle rekreačně',7.5],['In-line brusle svižně',9.8],['Lední bruslení',5.5],['Svižná chůze',4.3],['Posilovací okruh',3.8]];
$('act').innerHTML=ACTS.map((a,i)=>`<option value="${i}">${a[0]}</option>`).join('');
function burn(){const a=ACTS[$('act').value];$('burn').textContent=kc(a[1]*trendW()*(+$('mins').value||0)/60)}
$('act').onchange=burn;$('mins').oninput=burn;

/* ---------- časovač ---------- */
let TT=null,steps=[],si=0,left=0,paused=false,ac=null,wake=null;
function beep(f,l){try{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.value=.15;o.start();o.stop(ac.currentTime+(l||.15))}catch(e){}}
function runSteps(st,onEnd){steps=st;si=0;left=st[0].s;paused=false;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>wake=w).catch(()=>{})}catch(e){}
  $('timer').hidden=false;$('tPause').textContent='Pauza';showStep();clearInterval(TT);
  TT=setInterval(()=>{if(paused)return;left--;if(left<=3&&left>0)beep(660);if(left<=0){si++;if(si>=steps.length){stopT();onEnd&&onEnd();return}left=steps[si].s;beep(990,.35);showStep()}$('tClock').textContent=fmt(left);tArc()},1000)}
function tArc(){const s=steps[si];if(!s)return;$('tArc').setAttribute('stroke-dashoffset',(553*(1-left/s.s)).toFixed(1))}
const fmt=s=>s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):String(s);
function showStep(){const s=steps[si];say(s.n==='Pauza'||s.n==='Přesun'?(s.g&&EXG[s.g]?'Další: '+EXG[s.g].n:'Pauza'):s.n+(s.s<=90?`, ${s.s} sekund`:''));setAnim($('tAnim'),s.g||null,{labels:false});$('tAnim').style.display=s.g?'':'none';$('tPhase').textContent=s.ph;$('tName').textContent=s.n;$('tClock').textContent=fmt(left);$('tNext').textContent=steps[si+1]?'Další: '+steps[si+1].n:'Poslední část';$('tArc').style.transition='none';tArc();requestAnimationFrame(()=>$('tArc').style.transition='stroke-dashoffset 1s linear')}
function stopT(){clearInterval(TT);setAnim($('tAnim'),null);$('timer').hidden=true;try{wake&&wake.release()}catch(e){}}
$('tPause').onclick=()=>{paused=!paused;const ta=ANIMS.get($('tAnim'));if(ta)ta.paused=paused;$('tPause').textContent=paused?'Pokračovat':'Pauza'};
$('tSkip').onclick=()=>{left=1};$('tStop').onclick=stopT;
function startCirc(){const ph=phase(),rounds=ph===1?3:4,work=ph===3?45:40,rest=ph===3?15:20,st=[{n:'Rozcvička',s:180,ph:'Krouž rameny, boky, pochoduj na místě'}];
  for(let r=1;r<=rounds;r++){CIRC.forEach((c,i)=>{st.push({n:CIRC[i].lv[S.lvl[i]??1],s:work,ph:`Kolo ${r}/${rounds} · ${c.n}`,g:GKEY[c.n]});if(i<CIRC.length-1)st.push({n:'Pauza',s:rest,ph:`Kolo ${r}/${rounds}`,g:GKEY[CIRC[i+1].n]})});if(r<rounds)st.push({n:'Odpočinek mezi koly',s:90,ph:`Hotovo kolo ${r}/${rounds}`})}
  st.push({n:'Protažení',s:240,ph:'Stehna, lýtka, kyčle, hrudník'});
  runSteps(st,()=>upd(()=>{S.done[TODAY]=true}))}
$('tCirc').onclick=startCirc;
$('tInt').onclick=()=>{const st=[{n:'Rozjetí – lehce',s:600,ph:'Zóna 2'}];for(let i=1;i<=6;i++){st.push({n:'Ostře!',s:120,ph:`Interval ${i}/6 · zóna 4`});st.push({n:'Volně',s:120,ph:`Odpočinek ${i}/6`})}st.push({n:'Vyjetí',s:300,ph:'Lehce'});runSteps(st,()=>upd(()=>{S.done[TODAY]=true}))};

/* ---------- Pokrok ---------- */
function road(){const w=trendW(),cut=!maint(),wk=Math.max(0,Math.ceil((w-S.goal)/rate()));
  const end=new Date(Date.now()+wk*7*864e5).toLocaleDateString('cs-CZ',{month:'long',year:'numeric'});
  $('road').innerHTML=`<div class="ex" style="grid-template-columns:1fr;${cut?'':'opacity:.6'}"><div><span class="tag" style="${cut?'background:var(--red);color:#fff':''}">Fáze 1${cut?' · teď':' · hotovo'}</span> <b>Hubnutí</b><br>
   ${S.mode==='rychle'?'750':'500'} kcal pod výdejem, ${prot()} g bílkovin, 3× síla + 3× kolo/brusle, 8 000+ kroků. Tempo kolem ${f1(rate())} kg týdně${cut?` → ${f1(S.goal)} kg odhadem za ${wk} týdnů (${end}).`:'.'}<br>
   <span class="mut small">Rychleji to nejde bez ztráty svalů — a ty chceš potom rýsovat.</span></div></div>
   <div class="ex" style="grid-template-columns:1fr;border:0;${cut?'opacity:.75':''}"><div><span class="tag" style="${!cut?'background:var(--red);color:#fff':''}">Fáze 2${!cut?' · teď':''}</span> <b>Rýsování</b><br>
   250 kcal pod výdejem, pořád ${prot()} g bílkovin, síla 3× týdně s postupným přidáváním váhy (nejlépe posilovna), kardio 2–3×. Výsledek měř pasem a fotkami, váha se už moc nehne.</div></div>`}
function progress(){xpCard();wgoalCard();road();heat();liftCard();bfCard();boardCard();if(S.aiWeek&&S.aiWeek[monday(TODAY)]&&!$('revOut').textContent)$('revOut').textContent=S.aiWeek[monday(TODAY)];
  const T=trendSeries(),s=$('wChart'),W=s.clientWidth,H=s.clientHeight;
  if(T.length>1){const first=T[0],last=T[T.length-1],days=(D(last.d)-D(first.d))/864e5;const pw=days>=7?(first.t-last.t)/days*7:null;
    $('pace').textContent=pw===null?'Tempo spočítám po týdnu záznamů. Važ se aspoň 2× týdně.':`Tempo ${f1(pw)} kg za týden. `+(pw>1.3?'Moc rychlé — přidej jídlo, ať nepřicházíš o svaly. ':pw<0.2?'Pomalé; když to vydrží 3 týdny, aplikace ti navrhne úpravu. ':'Zdravé tempo, takhle dál. ')+(pw>0.1&&!maint()?'Cíl odhadem '+new Date(Date.now()+(last.t-S.goal)/pw*7*864e5).toLocaleDateString('cs-CZ',{month:'long',year:'numeric'})+'.':'')}
  else $('pace').textContent='Při 0,5 kg týdně dojedeš do cíle zhruba za '+Math.max(0,Math.ceil((trendW()-S.goal)/0.5))+' týdnů. Zapisuj váhu nahoře v tmavé liště.';
  if(W)(T=>{const t0=D(T.length?T[0].d:S.since),last=T.length?D(T[T.length-1].d):t0,span=Math.max(last-t0,864e5*14);
    const ks=T.map(x=>x.kg).concat([S.goal,S.start]),mx=Math.max(...ks)+1,mn=Math.min(...ks)-1,P=30;
    const X=d=>P+(W-P-10)*((D(d)-t0)/span),Y=k=>10+(H-34)*(mx-k)/(mx-mn);
    const pl=d=>Math.max(S.goal,S.start-rate()*(D(d)-D(S.since))/(7*864e5));const endD=iso(new Date(t0.getTime()+span));
    s.innerHTML=`<line x1="${P}" x2="${W-10}" y1="${Y(S.goal)}" y2="${Y(S.goal)}" stroke="#7fa10a" stroke-dasharray="5 5" stroke-width="2"/>
    <text x="${W-12}" y="${Y(S.goal)-6}" text-anchor="end" font-size="13" fill="currentColor" opacity=".7">cíl ${f1(S.goal)}</text>
    <line x1="${X(S.since)}" y1="${Y(pl(S.since))}" x2="${X(endD)}" y2="${Y(pl(endD))}" stroke="currentColor" opacity=".35" stroke-dasharray="3 5" stroke-width="2"/>
    ${[Math.ceil(mn+1),Math.floor(mx-1)].map(k=>`<text x="0" y="${Y(k)+4}" font-size="13" fill="currentColor" opacity=".6">${k}</text>`).join('')}
    ${T.map(x=>`<circle cx="${X(x.d)}" cy="${Y(x.kg)}" r="3.5" fill="#e3381f" opacity=".7"/>`).join('')}
    <path d="${T.map((x,i)=>(i?'L':'M')+X(x.d).toFixed(1)+' '+Y(x.t).toFixed(1)).join(' ')}" fill="none" stroke="#e3381f" stroke-width="3.5" stroke-linejoin="round"/>`;s.__pts=T.map(x=>({x:X(x.d),y:Y(x.t),t:DNAME(x.d)+': '+f1(x.kg)+' kg · trend '+f1(x.t)}))})(wRF(T))
  const lost=S.start-trendW(),M=[];for(let k=3;S.start-k>S.goal;k+=3)M.push(k);
  $('miles').innerHTML=M.map(k=>`<span class="tag" style="${lost>=k?'background:#8db600;color:#fff':''}">${lost>=k?'✓ ':''}${f1(S.start-k)} kg</span>`).join('')+`<span class="tag" style="${maint()?'background:#8db600;color:#fff':''}">cíl ${f1(S.goal)} kg</span>`;
  const ms=S.meas.slice().sort((a,b)=>a.d<b.d?-1:1),m0=ms[0],ml=ms[ms.length-1];
  $('measList').innerHTML=ms.length?(ms.length>1?`<p><b>Od začátku:</b> pas ${dlt(m0.pas,ml.pas)}, hrudník ${dlt(m0.hr,ml.hr)}, boky ${dlt(m0.bo,ml.bo)}</p>`:'')+ms.slice().reverse().map(m=>`<div class="ex swp"><span>${DNAME(m.d)}</span><span class="row" style="flex-wrap:nowrap"><span class="num">${m.pas||'–'} / ${m.hr||'–'} / ${m.bo||'–'} cm</span><button class="x" data-mdel="${m.d}" aria-label="Smazat">×</button></span></div>`).join(''):'<p class="mut">Zatím žádné míry.</p>';
  const mon=monday(TODAY),ms1=TODAY.slice(0,8)+'01',wr=ridesIn(mon,TODAY),mr=ridesIn(ms1,TODAY);
  const st=(R)=>[R.reduce((a,r)=>a+(+r.km||0),0),R.reduce((a,r)=>a+r.min,0),R.reduce((a,r)=>a+r.kc,0)];const [wk,wm,wkc]=st(wr),[mk,mm,mkc]=st(mr);
  $('moveStats').innerHTML=[['Tento týden',`${f1(wk)} km`,`${f1(wm/60)} h · ${kc(wkc)} kcal`],['Tento měsíc',`${f1(mk)} km`,`${f1(mm/60)} h · ${kc(mkc)} kcal`],['Celkem',`${f1(totalKm())} km`,`${S.rides.length} záznamů`]].map(x=>`<div><span class="mut small">${x[0]}</span><div class="res" style="font-size:32px">${x[1]}</div><span class="mut small">${x[2]}</span></div>`).join('');
  kmChart();weekSum();sleepIns();chal();
  $('badges').innerHTML=badges().map(b=>`<div class="badge ${b[2]?'got':''}"><b>${b[0]}</b>${b[1]}</div>`).join('');
  loadPhotos()}
const dlt=(a,b)=>a&&b?(b-a>0?'+':'')+f1(b-a)+' cm':'–';
function kmChart(){const s=$('kmChart'),W=s.clientWidth,H=s.clientHeight;if(!W)return;const mon=monday(TODAY);
  const wk=[7,6,5,4,3,2,1,0].map(i=>{const a=addDays(-7*i,mon);return{a,km:ridesIn(a,addDays(6,a)).reduce((x,r)=>x+(+r.km||0),0)}});const mx=Math.max(20,...wk.map(w=>w.km));const bw=(W-10)/8;
  s.innerHTML=wk.map((w,i)=>{const h=(H-36)*w.km/mx;return`<rect x="${5+i*bw+4}" y="${H-20-h}" width="${bw-8}" height="${h}" rx="4" fill="${i===7?'#e3381f':'#e3381f88'}"/>
  ${w.km?`<text x="${5+i*bw+bw/2}" y="${H-24-h}" text-anchor="middle" font-size="13" fill="currentColor">${Math.round(w.km)}</text>`:''}
  <text x="${5+i*bw+bw/2}" y="${H-4}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".6">${W<420&&i%2?'':D(w.a).getDate()+'.'+(D(w.a).getMonth()+1)+'.'}</text>`}).join('');s.__pts=wk.map((w,i)=>({x:5+i*bw+bw/2,y:H-20-(H-36)*w.km/mx,t:'Týden od '+DNAME(w.a)+': '+f1(w.km)+' km'}))}
function weekSum(){const a=addDays(-6),days=[0,1,2,3,4,5,6].map(i=>addDays(-i));const fed=days.filter(d=>eaten(d).kc>0);
  const t0=trendAt(a)??S.start,t1=trendW(),R=ridesIn(a,TODAY);const wat=days.reduce((x,d)=>x+(S.water[d]||0),0)/7;
  $('weekSum').innerHTML=`<div class="ex"><span>Tréninky</span><b class="num">${trainDays(a,TODAY)}</b></div><div class="ex"><span>Kilometry</span><b class="num">${f1(R.reduce((x,r)=>x+(+r.km||0),0))} km</b></div>
  <div class="ex"><span>Průměrně snědeno (${fed.length} dní zapsáno)</span><b class="num">${fed.length?kc(fed.reduce((x,d)=>x+eaten(d).kc,0)/fed.length)+' kcal':'–'}</b></div>
  <div class="ex"><span>Voda denně</span><b class="num">${f1(wat*.25)} l</b></div><div class="ex"><span>Změna trendu váhy</span><b class="num">${t1-t0>0?'+':''}${f1(t1-t0)} kg</b></div>
  <p class="mut">${trainDays(a,TODAY)>=4?'Pohyb výborný. ':'Zkus příští týden aspoň 4 tréninky. '}${fed.length&&fed.reduce((x,d)=>x+eaten(d).kc,0)/fed.length>target(TODAY)+150?'Jídlo přestřeluje cíl — hlídej svačiny a pití. ':''}${wat<8?'Pij víc vody.':''}</p>`;
  $('note').value=S.notes[monday(TODAY)]||''}
$('note').onchange=()=>upd(()=>{S.notes[monday(TODAY)]=$('note').value.slice(0,1000)});
function sleepIns(){const r=Object.entries(S.mood).filter(([d,m])=>m&&m.s!=null&&m.h!=null);const lo=r.filter(x=>x[1].s<7),hi=r.filter(x=>x[1].s>=7);
  const av=a=>a.reduce((x,y)=>x+y[1].h,0)/a.length;
  $('sleepIns').textContent=lo.length>=3&&hi.length>=3?`Po spánku pod 7 h máš hlad průměrně ${f1(av(lo))}/5, po delším spánku ${f1(av(hi))}/5. `+(av(lo)>av(hi)+.3?'Spánek tě opravdu ovlivňuje — chraň si ho.':'Rozdíl je zatím malý.'):`Zapisuj v záložce Dnes spánek a hlad. Po pár dnech s krátkým i delším spánkem ti ukážu, jak spolu souvisí (zapsáno ${r.length} dní).`}
function chal(){const ms1=TODAY.slice(0,8)+'01',mr=ridesIn(ms1,TODAY),mkm=mr.reduce((a,r)=>a+(+r.km||0),0),mkc=mr.reduce((a,r)=>a+r.kc,0);
  let wDays=0;for(let d=ms1;d<=TODAY;d=addDays(1,d))if((S.water[d]||0)>=10)wDays++;
  let wk4=0;for(let i=0;i<4;i++){const a=addDays(-7*i,monday(TODAY));if(trainDays(a,addDays(6,a))>=4)wk4++;else if(i>0)break}
  const C=[['100 km za měsíc',mkm,100,'km'],['12 tréninků za měsíc',trainDays(ms1,TODAY),12,''],['20 dní s 2,5 l vody',wDays,20,'dní'],['4 týdny po sobě aspoň 4 tréninky',wk4,4,'týdnů'],['10 000 kcal pohybem za měsíc',mkc,10000,'kcal']];
  $('chal').innerHTML=C.map(c=>`<div style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><span>${c[1]>=c[2]?'✓ ':''}${c[0]}</span><span class="mut num">${kc(Math.min(c[1],c[2]))} / ${kc(c[2])} ${c[3]}</span></div><div class="bar ${c[1]>=c[2]?'ok':''}"><i style="width:${Math.min(100,c[1]/c[2]*100)}%"></i></div></div>`).join('')}
$('mForm').onsubmit=e=>{e.preventDefault();const v=id=>{const x=$(id);return x?parseFloat(x.value)||null:null};const m={d:TODAY,pas:v('mPas'),hr:v('mHr'),bo:v('mBo'),nk:v('mNk'),st:v('mSt'),pa:v('mPa')};if(!m.pas&&!m.hr&&!m.bo&&!m.nk&&!m.st&&!m.pa)return;
  upd(()=>{S.meas=S.meas.filter(x=>x.d!==TODAY);S.meas.push(m)});['mPas','mHr','mBo','mNk','mSt','mPa'].forEach(id=>{const x=$(id);if(x)x.value=''})};
$('measList').onclick=e=>{const b=e.target.closest('[data-mdel]');if(b)act('Měření smazáno',()=>{S.meas=S.meas.filter(m=>m.d!==b.dataset.mdel)})};

/* ---------- fotky (jen v zařízení) ---------- */
function idb(){return new Promise((res,rej)=>{try{const r=indexedDB.open('lehci-foto',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
async function loadPhotos(){try{const db=await idb();const all=await new Promise((res,rej)=>{const q=db.transaction('f').objectStore('f').getAll();q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
  all.sort((a,b)=>a.d<b.d?-1:1);compare(all);$('photos').innerHTML=all.length?all.map(p=>`<figure><img src="${p.u}" alt="Fotka ${DNAME(p.d)}"><figcaption class="row" style="justify-content:space-between">${DNAME(p.d)}<button class="x" data-pdel="${p.id}" aria-label="Smazat fotku">×</button></figcaption></figure>`).join(''):'<p class="mut">Zatím žádné fotky.</p>'}
  catch(e){$('photos').innerHTML='<p class="mut">Tento prohlížeč neumožňuje ukládat fotky.</p>'}}
$('photoIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const img=await createImageBitmap(f);const sc=Math.min(1,720/Math.max(img.width,img.height));
  const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const u=c.toDataURL('image/jpeg',.78);const db=await idb();await new Promise((res,rej)=>{const t=db.transaction('f','readwrite');t.objectStore('f').put({id:Date.now(),d:TODAY,u});t.oncomplete=res;t.onerror=()=>rej(t.error)});loadPhotos()}
  catch(_){$('photos').insertAdjacentHTML('afterbegin','<p class="mut">Fotku se nepodařilo uložit.</p>')}e.target.value=''};
$('photos').onclick=async e=>{const b=e.target.closest('[data-pdel]');if(!b)return;try{const db=await idb();db.transaction('f','readwrite').objectStore('f').delete(+b.dataset.pdel).onsuccess=loadPhotos}catch(_){}};

/* ---------- Víc ---------- */
const origTheme=document.documentElement.getAttribute('data-theme');
function applyTheme(){const r=document.documentElement;if(S.theme==='auto'){if(origTheme)r.setAttribute('data-theme',origTheme);else r.removeAttribute('data-theme')}else r.setAttribute('data-theme',S.theme)}
function more(){bkCard();$('pAge').value=S.age;$('pH').value=S.h;$('pStart').value=S.start;$('pGoal').value=S.goal;$('pAct').value=String(S.act);
  const t=tdee(trendW());$('kcalExplain').textContent=`Výdej bez tréninku ${kc(t)} kcal. `+(curPhase()==='nabirani'?`Fáze nabírání: jíš asi ${250+((S.ph&&S.ph.bk)||0)} kcal nad výdejem, aby rostly svaly a ne tuk.`:curPhase()==='udrzba'?(phDays()<21?`Fáze udržování: kalorie postupně zvedám k výdeji (${Math.min(21,phDays())}/21 dní).`:'Fáze udržování: jíš tolik, kolik vydáš.'):maint()?'Fáze rýsování: jíš 250 kcal pod výdejem, víc bílkovin a síly.':`Fáze hubnutí: ${S.mode==='rychle'?'750':'500'} kcal pod výdejem (nikdy ne pod 1 900 kcal ani pod klidový výdej).`)+`${S.adj?` Ruční úprava ${S.adj>0?'+':''}${S.adj} kcal.`:''} Dnes tedy ${kc(target(TODAY))} kcal a ${prot()} g bílkovin.`;
  const se=smartEst();$('smartTxt').textContent=se.est?`Podle tvých dat (${se.n} zapsaných dní a vývoje váhy) je tvůj skutečný výdej asi ${kc(se.est)} kcal denně, vzorec počítá s ${kc(tdee(trendW()))} kcal.${S.smart?' Cíl se podle toho dolaďuje (max. ±500 kcal).':''}`:`Aplikace spočítá tvůj skutečný výdej z jídla a vývoje váhy. Potřebuje aspoň 10 dní se zapsaným jídlem a 2 týdny vážení (máš ${se.n} dní).`;
  $('smartBtn').textContent=S.smart?'✓ Chytré kalorie zapnuté':'Zapnout chytré kalorie';$('smartBtn').classList.toggle('on',!!S.smart);
  $('voiceBtn').textContent=S.voice?'✓ Hlas zapnutý':'Hlas vypnutý';$('voiceBtn').classList.toggle('on',!!S.voice);
  document.querySelectorAll('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===(S.mode==='rychle'?'rychle':'pohoda')));
  document.querySelectorAll('#phSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===S.phaseMode));
  $('supSet').innerHTML=[...SUP.map(x=>[x[0],x[1]]),['prot','Proteinový nápoj v jídelníčku']].map(x=>`<button class="btn ghost sm ${S.supOn[x[0]]!==false&&S.supOn[x[0]]?'on':''}" data-sup="${x[0]}">${S.supOn[x[0]]?'✓ ':''}${x[1]}</button>`).join('');
  document.querySelectorAll('#themeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th===S.theme));
  const lost=S.start-trendW(),a=addDays(-6);
  $('shareTxt').textContent=`Lehčí na kole — ${week()}. týden\nStart ${f1(S.start)} kg → teď ${f1(trendW())} kg (${lost>=0?'−':'+'}${f1(Math.abs(lost))} kg)\nZa posledních 7 dní: ${pl(trainDays(a,TODAY),'trénink','tréninky','tréninků')}, ${f1(ridesIn(a,TODAY).reduce((x,r)=>x+(+r.km||0),0))} km\nSérie: ${pl(streak(),'den','dny','dní')} v řadě\nCíl: ${f1(S.goal)} kg`}
[['pAge','age'],['pH','h'],['pStart','start'],['pGoal','goal'],['pAct','act']].forEach(([id,k])=>$(id).onchange=()=>{const v=parseFloat($(id).value);if(v>0)upd(()=>S[k]=v)});
$('adjMinus').onclick=()=>upd(()=>S.adj-=100);$('adjPlus').onclick=()=>upd(()=>S.adj+=100);$('adjReset').onclick=()=>upd(()=>S.adj=0);
$('modeSeg').onclick=e=>{const b=e.target.closest('button');if(b)upd(()=>S.mode=b.dataset.m)};
$('phSeg').onclick=e=>{const b=e.target.closest('button');if(b)upd(()=>S.phaseMode=b.dataset.p)};
$('supSet').onclick=e=>{const b=e.target.closest('[data-sup]');if(b)upd(()=>{S.supOn[b.dataset.sup]=!S.supOn[b.dataset.sup]})};
$('themeSeg').onclick=e=>{const b=e.target.closest('button');if(b)upd(()=>S.theme=b.dataset.th)};
async function copy(t,msgEl,ok){try{await navigator.clipboard.writeText(t);$(msgEl).textContent=ok}catch(e){$(msgEl).textContent='Kopírování se nepovedlo — označ text a zkopíruj ručně.'}}
$('shareCopy').onclick=async()=>{const b=$('shareCopy');try{await navigator.clipboard.writeText($('shareTxt').textContent);b.textContent='Zkopírováno ✓'}catch(e){b.textContent='Nejde — označ text a zkopíruj ručně'}setTimeout(()=>b.textContent='Kopírovat text',2500)};
function csv(){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"',L=[];const n=x=>String(x??'').replace('.',',');
  L.push('VÁHA');L.push('Datum;Váha kg;Trend kg');trendSeries().forEach(x=>L.push([x.d,n(x.kg),n(Math.round(x.t*10)/10)].join(';')));
  L.push('');L.push('POHYB');L.push('Datum;Aktivita;Minut;Km;kcal');S.rides.slice().sort((a,b)=>a.d<b.d?-1:1).forEach(r=>L.push([r.d,q(ANAME[r.a]||r.a),r.min,n(r.km),r.kc].join(';')));
  L.push('');L.push('MÍRY');L.push('Datum;Pas;Hrudník;Boky');S.meas.forEach(m=>L.push([m.d,n(m.pas),n(m.hr),n(m.bo)].join(';')));
  L.push('');L.push('DEN');L.push('Datum;Snědeno kcal;Cíl kcal;Voda l;Kroky;Spánek h;Energie;Hlad;Trénink');
  const ds=new Set([...Object.keys(S.eat),...Object.keys(S.water),...Object.keys(S.mood),...Object.keys(S.done),...Object.keys(S.steps)]);[...ds].sort().forEach(d=>{const m=S.mood[d]||{};L.push([d,Math.round(eaten(d).kc),target(d),n((S.water[d]||0)*.25),S.steps[d]??'',n(m.s),m.e??'',m.h??'',trainedOn(d)?'ano':''].join(';'))});
  return '﻿'+L.join('\r\n')}
async function dl(name,data){try{const d=await claude.use('downloads');if(!d)throw{code:'unavailable'};await d.save({filename:name,data});$('expMsg').textContent='Hotovo.'}
  catch(e){if(e&&e.code==='declined')$('expMsg').textContent='Stažení zrušeno.';else copy(data,'expMsg','Stažení tu nejde, data jsem zkopíroval do schránky — vlož je do poznámek nebo Excelu.')}}
$('expCsv').onclick=()=>dl('lehci-na-kole.csv',csv());
$('expJson').onclick=()=>dl('lehci-na-kole-zaloha.json',JSON.stringify(S));
$('copyJson').onclick=()=>copy(JSON.stringify(S),'expMsg','Záloha zkopírována do schránky.');
$('impJson').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(!o||!Array.isArray(o.log))throw 0;act('Data obnovena ze zálohy',()=>{S=Object.assign(defaults(),o)});$('expMsg').textContent='Obnoveno.'}catch(_){$('expMsg').textContent='Tohle není záloha z této aplikace.'}e.target.value=''};

/* ---------- oslavy ---------- */
let celeT=null;
function celebrate(title,sub,medal){const p=$('celepop');p.innerHTML=`<div class="medal">${esc(medal||'★')}</div><b>${esc(title)}</b><span class="mut">${esc(sub||'')}</span>`;p.classList.add('on');clearTimeout(celeT);celeT=setTimeout(()=>p.classList.remove('on'),2600);
  try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}
  if(reduceMo)return;const c=$('confetti');c.hidden=false;const W=c.width=innerWidth,H=c.height=innerHeight,x=c.getContext('2d');
  const col=['#ff4d2e','#ff8a3d','#c6f432','#3cc8ff','#a385ff','#ffffff'];const P=Array.from({length:150},()=>({x:W/2,y:H*.42,vx:(Math.random()-.5)*14,vy:-Math.random()*13-3,r:Math.random()*6+3,c:col[Math.random()*6|0],a:Math.random()*6,va:(Math.random()-.5)*.4}));
  const t0=performance.now();const f=now=>{const k=(now-t0)/1900;x.clearRect(0,0,W,H);for(const q of P){q.vy+=.38;q.vx*=.99;q.x+=q.vx;q.y+=q.vy;q.a+=q.va;x.save();x.translate(q.x,q.y);x.rotate(q.a);x.globalAlpha=Math.max(0,1-k);x.fillStyle=q.c;x.fillRect(-q.r/2,-q.r/4,q.r,q.r/2);x.restore()}
    if(k<1)requestAnimationFrame(f);else{x.clearRect(0,0,W,H);c.hidden=true}};requestAnimationFrame(f)}
function checkBadges(){const got=badges().filter(b=>b[2]);if(!S.bSeen){S.bSeen=got.map(b=>b[1]);save();return}
  const nw=got.filter(b=>!S.bSeen.includes(b[1]));if(nw.length){S.bSeen=got.map(b=>b[1]);save();setTimeout(()=>celebrate('Nový odznak!',nw[0][1],nw[0][0]),300)}}

/* ---------- tréninkový režim krok za krokem ---------- */
let WK=null,wkT=null;
function parseRx(r){const m=String(r).match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*(×|s)?/);return m?{lo:+m[1],hi:+(m[2]||m[1]),u:m[3]==='s'?'s':'×'}:{lo:10,hi:12,u:'×'}}
function startWk(type){const ph=phase();let list;
  if(type==='home')list=CIRC.map((c,i)=>{const x=parseRx(c.r);return{n:c.n,sub:c.lv[S.lvl[i]??1],key:GKEY[c.n],sets:ph===1?3:4,...x,kg:false}});
  else if(type.startsWith('C:')){const w=(S.custom||[]).find(x=>x.id===type.slice(2));if(!w)return;list=w.items.filter(c=>EXG[c.k]).map(c=>{const it=itemFor(c.k,c.s,c.r),h=S.lift[it.n]||[];it.last=h[h.length-1];it.sug=it.kg?sugKg(it.n,it.lo,it.hi,false):null;return it})}
  else list=GYM['AB'.indexOf(type)].map(e=>{const m=e[1].match(/(\d+)×(\d+)(?:–(\d+))?\s*(s)?/);const h=S.lift[e[0]]||[],l=h[h.length-1];
    const b=gymBlock(),B=BLK[b],it={n:e[0],sub:e[2],key:GKEY[e[0]],sets:+m[1],lo:+m[2],hi:+(m[3]||m[2]),u:m[4]?'s':'×',kg:!m[4],last:l};
    if(!m[4]){it.sets=Math.max(2,B.s-(GYM['AB'.indexOf(type)].indexOf(e)>=3?1:0));it.lo=B.r[0];it.hi=B.r[1];it.sug=sugKg(e[0],it.lo,it.hi,b===4)}return it});
  if(type!=='home'&&!type.startsWith('C:')&&!S.gymStart){S.gymStart=TODAY;save()}
  if(S.light&&S.light[TODAY])list.forEach(e=>{e.sets=Math.max(1,e.sets-1);if(e.sug)e.sug=Math.round(e.sug*.9/2.5)*2.5});
  if(isDeload()&&!S.gym)list.forEach(e=>{e.sets=Math.max(2,e.sets-1);if(e.last)e.last={...e.last,kg:Math.round(e.last.kg*.8/2.5)*2.5}});
  WK={type,list,i:0,set:0,log:{},t0:Date.now(),ph:'ex',label:type.startsWith('C:')?((S.custom||[]).find(x=>x.id===type.slice(2))||{n:'Vlastní trénink'}).n:type==='home'?'Trénink doma':'Trénink '+type};say(`${type==='home'?'Trénink doma':'Trénink '+type}. Začínáme: ${list[0].n}.`);try{ac=ac||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>wake=w).catch(()=>{})}catch(e){}
  $('wk').hidden=false;document.body.style.overflow='hidden';wkRender()}
function wkTotal(){return WK.list.reduce((a,e)=>a+e.sets,0)}
function wkDone(){return Object.values(WK.log).reduce((a,x)=>a+x.length,0)}
function wkHead(){return`<div class="wkh"><span>${esc(WK.label)} · cvik ${Math.min(WK.i+1,WK.list.length)}/${WK.list.length}</span><button class="btn ghost sm" id="wkEnd">Ukončit</button></div><div class="wkbar"><i style="width:${wkDone()/wkTotal()*100}%"></i></div>`}
function wkRender(){clearInterval(wkT);const box=$('wkin');
  if(WK.ph==='ex'){const e=WK.list[WK.i],done=WK.log[e.n]||[],last=e.last;
    const kg0=WK.nk!=null&&e.kg?WK.nk:done.length?done[done.length-1][0]:e.sug!=null?e.sug:last?last.kg:'',r0=done.length?done[done.length-1][1]:e.hi;
    box.innerHTML=wkHead()+`<div class="wkfig"><svg id="wkAnim" viewBox="0 0 200 200"></svg></div>
     <div><h2>${e.n}</h2><p class="mut" style="margin:2px 0">${e.sub||''}</p></div>
     <div class="row" style="justify-content:space-between"><span class="tag" style="color:#fff">cíl ${e.sets}× ${e.lo}${e.hi!==e.lo?'–'+e.hi:''}${e.u==='s'?' s':''}</span>${last?`<span class="hint">minule ${f1(last.kg)} kg × ${last.r}</span>`:''}</div>${e.sug!=null&&e.kg?`<p class="hint" style="margin:0;color:var(--cyan)">doporučeno ${f1(e.sug)} kg (podle posledního výkonu)</p>`:''}
     <div class="sets">${Array.from({length:e.sets},(_,k)=>`<span class="${k<done.length?'d':k===done.length?'c':''}">${k<done.length?(e.kg?f1(done[k][0])+'×':'')+done[k][1]:'série '+(k+1)}</span>`).join('')}</div>
     <div class="grid2">${e.kg?`<label>Váha (kg)<div class="stepper"><button data-st="kg" data-d="-2.5">−</button><input id="wkKg" type="number" step="0.5" inputmode="decimal" value="${kg0}"><button data-st="kg" data-d="2.5">+</button></div></label>`:''}
      <label>${e.u==='s'?'Sekund':'Opakování'}<div class="stepper"><button data-st="r" data-d="-1">−</button><input id="wkR" type="number" inputmode="numeric" value="${r0}"><button data-st="r" data-d="1">+</button></div></label></div>
     ${isBar(e.n)?`<p class="hint" id="wkPl" style="margin:0;color:var(--lime)"></p>`:''}
     ${isBar(e.n)&&!done.length&&kg0>=40?`<p class="mut small" style="margin:0">Rozcvičovací série: ${warmups(kg0).join(' → ')}</p>`:''}
     ${isDeload()?'<p class="mut small" style="margin:0;color:var(--cyan)">Odlehčovací týden: o sérii méně a o 20 % lehčí.</p>':''}
     <p class="mut small" style="margin:0">Pozor: ${EXG[e.key]?EXG[e.key].ch[0]:''}</p>
     <button class="btn" id="wkSet" style="min-height:56px;font-size:18px">Série ${done.length+1} hotová ✓</button>
     <div class="row" style="justify-content:space-between"><button class="btn ghost sm" id="wkGuide">Návod</button><button class="btn ghost sm" id="wkAlt">Nemůžu / bolí mě</button><button class="btn ghost sm" id="wkSkip">Přeskočit</button></div><div id="wkAltBox"></div>`;
    setAnim($('wkAnim'),e.key,{labels:true,th:-.6,drag:true});
    const plU=()=>{if($('wkPl'))$('wkPl').textContent=plates(parseFloat($('wkKg')&&$('wkKg').value))};plU();if($('wkKg'))$('wkKg').oninput=plU;
    box.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const i=$(b.dataset.st==='kg'?'wkKg':'wkR');i.value=Math.max(0,(parseFloat(i.value)||0)+(+b.dataset.d));plU()});
    $('wkSet').onclick=()=>{const kg=e.kg?parseFloat($('wkKg').value)||0:0,r=parseInt($('wkR').value)||0;if(r<=0)return;WK.nk=null;if(e.kg&&kg>0){if(r>=e.hi+2)WK.nk=kg+2.5;else if(r<e.lo)WK.nk=Math.max(0,kg-2.5)}WK.lastR=r;(WK.log[e.n]=WK.log[e.n]||[]).push([kg,r]);beep(880,.12);
      if(WK.log[e.n].length<e.sets){WK.ph='rest';WK.rest=e.kg?90:45}else{WK.i++;WK.set=0;if(WK.i>=WK.list.length)return wkFinish();WK.ph='rest';WK.rest=e.kg?120:60}WK.rest0=WK.rest;say(`Pauza ${WK.rest} sekund.`);wkRender()};
    $('wkAlt').onclick=()=>{const A=ALT[e.key]||[];$('wkAltBox').innerHTML=A.length?`<p class="mut small" style="margin:6px 0">Vyber náhradu. Při ostré bolesti přestaň a poraď se s fyzioterapeutem.</p><div class="chips">${A.map(k=>`<button class="btn ghost sm" data-alt="${k}">${EXG[k].n}</button>`).join('')}</div>`:'<p class="mut small">Pro tenhle cvik náhradu nemám, raději ho přeskoč.</p>';
      $('wkAltBox').onclick=ev=>{const b=ev.target.closest('[data-alt]');if(!b)return;const it=itemFor(b.dataset.alt,e.sets,`${e.lo}–${e.hi}${e.u==='s'?' s':''}`);it.kg=it.kg&&(S.gym||!WK.type.startsWith('home'));const h=S.lift[it.n]||[];it.last=h[h.length-1];it.sug=it.kg?sugKg(it.n,it.lo,it.hi,false):null;WK.list[WK.i]=it;wkRender()}};
    $('wkSkip').onclick=()=>{WK.i++;if(WK.i>=WK.list.length)return wkFinish();wkRender()};
    $('wkGuide').onclick=()=>{wkClose();openGuide(e.key)}}
  else if(WK.ph==='rest'){const e=WK.list[WK.i],n=(WK.log[e.n]||[]).length;
    box.innerHTML=wkHead()+`<div style="flex:1;display:grid;place-items:center;gap:12px;text-align:center"><div><span class="hint">ODPOČINEK</span><h2>Dýchej, pij</h2></div>
     <div class="tring" style="width:min(64vw,240px)"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" stroke="rgba(255,255,255,.1)" stroke-width="10" fill="none"/><circle id="wkArc" cx="100" cy="100" r="88" stroke="var(--cyan)" stroke-width="10" fill="none" stroke-linecap="round" transform="rotate(-90 100 100)" stroke-dasharray="553" stroke-dashoffset="0" style="transition:stroke-dashoffset 1s linear;filter:drop-shadow(0 0 8px rgba(60,200,255,.5))"/></svg><div class="clock" id="wkClock" style="color:var(--cyan)">${fmt(WK.rest)}</div></div>
     <p class="mut">Další: ${e.n} · série ${n+1}/${e.sets}</p>${WK.nk!=null?`<p class="hint" style="color:var(--lime);margin:0">${WK.lastR}× bylo ${WK.lastR>=e.hi?'lehké':'těžké'} → další série ${f1(WK.nk)} kg</p>`:''}<div class="row" style="justify-content:center"><button class="btn ghost" id="wkPlus">+15 s</button><button class="btn" id="wkGo">Jdu na to</button></div></div>`;
    $('wkPlus').onclick=()=>{WK.rest+=15;WK.rest0+=15};$('wkGo').onclick=()=>{WK.ph='ex';wkRender()};
    wkT=setInterval(()=>{WK.rest--;if(WK.rest<=3&&WK.rest>0){beep(660);try{if(S.voice&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(['','jedna','dva','tři'][WK.rest]);u.lang='cs-CZ';u.rate=1.1;speechSynthesis.speak(u)}}catch(_){}}if(WK.rest===10){try{if(S.voice&&window.speechSynthesis){const u=new SpeechSynthesisUtterance('Deset sekund');u.lang='cs-CZ';speechSynthesis.speak(u)}}catch(_){}}if(WK.rest<=0){beep(990,.35);say(`Konec pauzy. ${e.n}, série ${n+1}.`);try{navigator.vibrate&&navigator.vibrate(200)}catch(e){}WK.ph='ex';return wkRender()}
      $('wkClock').textContent=fmt(WK.rest);$('wkArc').setAttribute('stroke-dashoffset',(553*(1-WK.rest/WK.rest0)).toFixed(1))},1000)}
  $('wkEnd').onclick=()=>{wkDone()?wkFinish():wkClose()}}
function e1(kg,r){return kg*(1+r/30)}
function bestE1(h){return Math.max(0,...(h||[]).map(x=>x.sets?Math.max(...x.sets.map(s=>e1(s[0],s[1]))):e1(x.kg,x.r)))}
function wkFinish(){clearInterval(wkT);const dur=Math.round((Date.now()-WK.t0)/1000);let vol=0,sets=0;const prs=[];
  for(const [n,arr] of Object.entries(WK.log)){if(!arr.length)continue;sets+=arr.length;const isKg=arr.some(x=>x[0]>0);
    if(isKg){vol+=arr.reduce((a,x)=>a+x[0]*x[1],0);const prev=bestE1(S.lift[n]),now=Math.max(...arr.map(x=>e1(x[0],x[1])));if(prev>0&&now>prev+.1)prs.push([n,now-prev]);
      const top=Math.max(...arr.map(x=>x[0]));(S.lift[n]=S.lift[n]||[]).push({d:TODAY,kg:top,r:Math.min(...arr.filter(x=>x[0]===top).map(x=>x[1])),sets:arr});if(S.lift[n].length>40)S.lift[n].shift()}
    else vol+=arr.reduce((a,x)=>a+x[1],0)}
  const prev=(S.wlog||[]).filter(w=>w.type===WK.type).slice(-1)[0];
  if(sets){S.wlog=S.wlog||[];S.wlog.push({d:TODAY,type:WK.type,dur,vol:Math.round(vol),sets});S.done[TODAY]=true;save()}
  const diff=prev&&prev.vol?Math.round((vol/prev.vol-1)*100):null,unit=WK.type==='home'?'opak.':'kg';
  $('wkin').innerHTML=`<div style="flex:1;display:grid;align-content:center;gap:14px"><div><span class="hint">TRÉNINK DOKONČEN</span><h2>${sets?'Skvělá práce!':'Trénink ukončen'}</h2></div>
   <div class="sumgrid"><div><span class="lbl">ČAS</span><b>${Math.floor(dur/60)}:${String(dur%60).padStart(2,'0')}</b></div><div><span class="lbl">SÉRIE</span><b>${sets}</b></div>
   <div><span class="lbl">OBJEM</span><b>${kc(vol)}</b><span class="hint">${unit}</span></div><div><span class="lbl">VS. MINULE</span><b style="color:${diff==null?'#fff':diff>=0?'var(--lime)':'var(--red)'}">${diff==null?'–':(diff>0?'+':'')+diff+' %'}</b></div></div>
   ${prs.length?`<div class="card cele" style="margin:0;color:var(--ink)"><b>Nové osobní rekordy</b>${prs.map(p=>`<div class="ex"><span>${p[0]}</span><b class="num">+${f1(p[1])} kg (odhad max.)</b></div>`).join('')}</div>`:''}
   <button class="btn" id="wkClose" style="min-height:56px">Hotovo</button></div>`;
  $('wkClose').onclick=()=>{wkClose();all()};if(sets)say(`Trénink hotový. ${sets} sérií. Skvělá práce!`);if(sets)celebrate(prs.length?'Nový rekord!':'Trénink hotový!',`${sets} sérií · ${kc(vol)} ${unit}`,prs.length?'PR':'✓')}
function wkClose(){clearInterval(wkT);$('wk').hidden=true;document.body.style.overflow='';setAnim($('wkAnim'),null);try{wake&&wake.release()}catch(e){}WK=null}
$('wkA').onclick=()=>startWk(S.gym?'A':'home');$('wkB').onclick=()=>startWk('B');

/* ---------- síla a kalendář aktivity ---------- */
function liftCard(){const names=Object.keys(S.lift).filter(k=>(S.lift[k]||[]).length);const sel=$('liftSel');
  if(!names.length){sel.hidden=true;$('liftChart').innerHTML='';$('liftStats').innerHTML='<p class="mut" style="grid-column:1/-1">Zatím žádná data. Odcvič trénink krok za krokem nebo zapiš váhy u cviků — tady uvidíš, jak sílíš.</p>';$('wHist').innerHTML='';return}
  sel.hidden=false;const cur=names.includes(sel.value)?sel.value:names[0];sel.innerHTML=names.map(n=>`<option ${n===cur?'selected':''}>${esc(n)}</option>`).join('');
  const h=S.lift[cur],pts=h.map(x=>({d:x.d,v:x.sets?Math.max(...x.sets.map(s=>e1(s[0],s[1]))):e1(x.kg,x.r)}));
  const svg=$('liftChart'),W=svg.clientWidth,H=svg.clientHeight;
  if(W){const mx=Math.max(...pts.map(p=>p.v))*1.08,mn=Math.min(...pts.map(p=>p.v))*.9,X=i=>30+(W-44)*(pts.length>1?i/(pts.length-1):.5),Y=v=>10+(H-34)*(mx-v)/((mx-mn)||1);
    const d=pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.v).toFixed(1)).join(' ');
    svg.innerHTML=`<defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d2e" stop-opacity=".35"/><stop offset="1" stop-color="#ff4d2e" stop-opacity="0"/></linearGradient></defs>
     ${pts.length>1?`<path d="${d} L${X(pts.length-1)} ${H-24} L${X(0)} ${H-24}Z" fill="url(#lg)"/>`:''}<path d="${d}" fill="none" stroke="#ff4d2e" stroke-width="3" stroke-linejoin="round"/>
     ${pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.v)}" r="4" fill="#ff4d2e" stroke="var(--card2)" stroke-width="2"/>`).join('')}
     <text x="0" y="${Y(mx/1.08)+4}" font-size="12" fill="currentColor" opacity=".6" font-family="JetBrains Mono,monospace">${Math.round(mx/1.08)}</text>
     <text x="${X(0)}" y="${H-6}" font-size="11" fill="currentColor" opacity=".6" font-family="JetBrains Mono,monospace">${DNAME(pts[0].d)}</text>${pts.length>1?`<text x="${X(pts.length-1)}" y="${H-6}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6" font-family="JetBrains Mono,monospace">${DNAME(pts[pts.length-1].d)}</text>`:''}`;svg.__pts=pts.map((p,i)=>({x:X(i),y:Y(p.v),t:DNAME(p.d)+': odhad max. '+f1(p.v)+' kg'}))}
  const l=h[h.length-1],first=pts[0].v,best=Math.max(...pts.map(p=>p.v));
  $('liftStats').innerHTML=[['ODHAD MAXIMA',f1(best)+' kg'],['POSLEDNÍ SÉRIE',f1(l.kg)+' × '+l.r],['ZLEPŠENÍ',(best-first>=0?'+':'')+f1(best-first)+' kg'],['TRÉNINKŮ',h.length]].map(x=>`<div><span class="lbl" style="color:var(--mut)">${x[0]}</span><b style="font:700 24px var(--head)">${x[1]}</b></div>`).join('');
  const WL=(S.wlog||[]).slice(-5).reverse();$('wHist').innerHTML=WL.length?'<b>Poslední tréninky</b>'+WL.map(w=>`<div class="ex"><span>${DNAME(w.d)} · ${w.type==='home'?'doma':'trénink '+w.type}</span><span class="num mut">${w.sets} sérií · ${kc(w.vol)} ${w.type==='home'?'opak.':'kg'} · ${Math.round(w.dur/60)} min</span></div>`).join(''):''}
$('liftSel').onchange=liftCard;
function actMin(d){let m=S.rides.filter(r=>r.d===d).reduce((a,r)=>a+r.min,0)+(S.wlog||[]).filter(w=>w.d===d).reduce((a,w)=>a+w.dur/60,0);if(!m&&S.done[d])m=30;return m}
function heat(){const start=addDays(-7*19,monday(TODAY));let html='',act=0;for(let i=0;i<140;i++){const d=addDays(i,start);if(d>TODAY){html+='<i style="visibility:hidden"></i>';continue}const m=actMin(d);if(m)act++;
  html+=`<i class="${m===0?'':m<30?'l1':m<60?'l2':m<90?'l3':'l4'} ${d===TODAY?'td':''}" title="${DNAME(d)}: ${Math.round(m)} min"></i>`}
  $('heat').innerHTML=html;$('heatTxt').textContent=`${act} aktivních dní za 20 týdnů`}

/* ---------- průvodce prvním spuštěním ---------- */
let OB=0;const obD={};
function onb(){const box=$('onbin');const dots=`<div class="dots">${[0,1,2,3,4].map(i=>`<i class="${i<=OB?'on':''}"></i>`).join('')}</div>`;
  if(OB===0)box.innerHTML=dots+`<svg class="logo" viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:64px;height:64px"><circle cx="8" cy="21" r="5"/><circle cx="24" cy="21" r="5"/><path d="M8 21l5-9h7l4 9M13 12l3 9h-8M18 8h3"/></svg>
    <h2>Vítej v Lehčí na kole</h2><p>Za minutu ti nastavím kalorie, jídelníček a tréninkový plán na kolo, brusle a sílu. Všechno půjde později změnit.</p><button class="btn" id="obN" style="min-height:52px">Začít</button><button class="btn ghost" id="obSkip">Přeskočit</button>`;
  if(OB===1)box.innerHTML=dots+`<h2>Tvoje údaje</h2><p>Z nich spočítám výdej energie.</p><div class="grid2">
    <label>Věk<input id="obAge" type="number" value="${S.age}" inputmode="numeric"></label><label>Výška (cm)<input id="obH" type="number" value="${S.h}" inputmode="numeric"></label>
    <label>Dnešní váha (kg)<input id="obW" type="number" step="0.1" value="${f1(cur0()).replace(',','.')}" inputmode="decimal"></label><label>Cílová váha (kg)<input id="obG" type="number" step="0.1" value="${S.goal}" inputmode="decimal"></label></div>
    <label>Práce a běžný den<select id="obAct"><option value="1.3">Sedavá práce</option><option value="1.45">Práce převážně na nohou</option><option value="1.6">Fyzicky náročná práce</option></select></label><button class="btn" id="obN" style="min-height:52px">Pokračovat</button>`;
  if(OB===2)box.innerHTML=dots+`<h2>Tempo a místo</h2><p>Jak rychle chceš hubnout a kde budeš posilovat?</p>
    <div class="seg" id="obMode"><button data-v="rychle">Rychle (−750 kcal)</button><button data-v="pohoda">Pohodově (−500 kcal)</button></div>
    <div class="seg" id="obGym"><button data-v="0">Doma bez nářadí</button><button data-v="1">Posilovna</button></div><button class="btn" id="obN" style="min-height:52px">Pokračovat</button>`;
  if(OB===3)box.innerHTML=dots+`<h2>Kdy máš čas?</h2><p>Vyber dny, kdy můžeš trénovat. Plán se podle nich poskládá.</p><div class="chips" id="obAv">${DAYS.map((d,i)=>`<button class="btn ${S.avail[i]?'':'ghost'} sm" data-i="${i}" style="min-width:52px">${d}</button>`).join('')}</div><button class="btn" id="obN" style="min-height:52px">Pokračovat</button>`;
  if(OB===4)box.innerHTML=dots+`<h2>Hotovo, jedeme!</h2><div class="sumgrid"><div><span class="lbl">KALORIE DENNĚ</span><b>${kc(target(TODAY))}</b></div><div><span class="lbl">BÍLKOVINY</span><b>${prot()} g</b></div><div><span class="lbl">TRÉNINKŮ TÝDNĚ</span><b>${weekPlan().filter(p=>p.id!=='rest').length}</b></div><div><span class="lbl">CÍL ZA</span><b>${Math.max(0,Math.ceil((trendW()-S.goal)/rate()))} týd.</b></div></div>
    <p>Každé ráno se zvaž, odškrtávej jídlo a trénink. Zbytek pohlídám já.</p><button class="btn" id="obN" style="min-height:52px">Pojďme na to</button>`;
  if($('obAct'))$('obAct').value=String(S.act);
  const segs=(id,key,fn)=>{const el=$(id);if(!el)return;const mark=()=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(fn())));mark();el.onclick=e=>{const b=e.target.closest('button');if(!b)return;obD[key]=b.dataset.v;key==='gym'?S.gym=b.dataset.v==='1':S.mode=b.dataset.v;mark()}};
  segs('obMode','mode',()=>S.mode==='rychle'?'rychle':'pohoda');segs('obGym','gym',()=>S.gym?'1':'0');
  if($('obAv'))$('obAv').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;S.avail[i]=S.avail[i]?0:1;S.perm=null;b.classList.toggle('ghost',!S.avail[i])};
  if($('obSkip'))$('obSkip').onclick=()=>{S.onb=1;save();$('onb').hidden=true};
  $('obN').onclick=()=>{if(OB===1){const v=id=>parseFloat($(id).value);if(v('obAge')>0)S.age=v('obAge');if(v('obH')>0)S.h=v('obH');if(v('obG')>0)S.goal=v('obG');S.act=parseFloat($('obAct').value);
      const w=v('obW');if(w>40&&w<250&&Math.abs(w-cur0())>.05){S.log=S.log.filter(x=>x.d!==TODAY);S.log.push({d:TODAY,kg:w});if(S.log.length===1)S.start=w}}
    if(OB===4){S.onb=1;save();all();$('onb').hidden=true;celebrate('Plán je připravený','Hodně štěstí!','GO');return}
    OB++;save();onb()}}
function cur0(){const L=sortedLog();return L.length?L[L.length-1].kg:S.start}

/* ---------- gesta ---------- */
let sw=null;
document.addEventListener('pointerdown',e=>{const row=e.target.closest('.swp'),mn=e.target.closest('#menu');if(e.target.closest('button,input,select,a,summary'))return;if(row||mn)sw={row,mn,x:e.clientX,y:e.clientY,dx:0}});
document.addEventListener('pointermove',e=>{if(!sw)return;sw.dx=e.clientX-sw.x;const dy=e.clientY-sw.y;if(Math.abs(dy)>Math.abs(sw.dx)){if(sw.row)sw.row.style.transform='';sw=null;return}
  if(sw.row&&sw.dx<0)sw.row.style.transform=`translateX(${Math.max(-110,sw.dx)}px)`});
document.addEventListener('pointerup',()=>{if(!sw)return;const s=sw;sw=null;if(s.row){if(s.dx<-80){const x=s.row.querySelector('.x');x&&x.click()}else s.row.style.transform=''}
  else if(s.mn&&Math.abs(s.dx)>70){dayOff=Math.min(6,Math.max(0,dayOff+(s.dx<0?1:-1)));menu()}});

/* ================= AI, hlas, diktování ================= */
let SAMPLE=null,SLIM=null,TTS=null,ttsOk=true,DICT=null;
(async()=>{try{if(!window.claude||!claude.use)return;
  const [sa,tt,di]=await Promise.all([claude.use('sample').catch(()=>null),claude.use('tts').catch(()=>null),claude.use('dictation').catch(()=>null)]);
  SAMPLE=sa;TTS=tt;DICT=di;if(SAMPLE)SLIM=await SAMPLE.limits().catch(()=>null);aiUI()}catch(e){}})();
function aiUI(){if(!SAMPLE){document.querySelectorAll('.ai-only').forEach(el=>el.hidden=true);$('fab').hidden=false;$('fabL').textContent='Rádce';$('fab').onclick=()=>{$('radce').hidden=false;radce()};$('qlMic').hidden=$('chMic').hidden=!DICT;return}document.querySelectorAll('.ai-only').forEach(el=>el.hidden=!SAMPLE||(el.querySelector('#fPhoto,#fLabel')&&!SLIM?.images));
  $('fab').hidden=!SAMPLE;$('qlMic').hidden=$('chMic').hidden=!DICT}
function say(t){if(!S.voice||!t)return;
  if(TTS&&ttsOk){TTS.speak(String(t).slice(0,1900),{language:'cs'}).catch(e=>{if(e&&e.code==='not_granted')ttsOk=false});return}
  if(!TTS&&window.speechSynthesis){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='cs-CZ';speechSynthesis.speak(u)}catch(e){}}}
function bindMic(btn,ta){btn.onclick=()=>{if(!DICT)return;if(DICT.active()){DICT.stop().catch(()=>{});return}
  const offF=DICT.onFinal(({text})=>{ta.value=(ta.value+text).replace(/^\s+/,'')}),offS=DICT.onState(({state})=>{btn.classList.toggle('on',state!=='idle');if(state==='idle'){offF();offS()}});
  DICT.start().catch(e=>{btn.classList.remove('on');offF();offS();if(e&&e.code==='not_granted'){btn.hidden=true}})}}
bindMic($('qlMic'),$('qlIn'));bindMic($('chMic'),$('chIn'));
const aiErr=e=>({not_granted:'AI není povolená. Povolit ji můžeš v nabídce Oprávnění u aplikace.',rate_limited:'Teď je toho moc najednou, zkus to za chvíli.',refused:'Na tohle AI neodpoví, zkus to formulovat jinak.',image_rejected:'Fotka nejde použít, zkus jinou.',session_expired:'Přihlas se prosím znovu.',sampling_disabled:'AI není pro tvůj účet dostupná.'}[e&&e.code]||'Nepovedlo se, zkus to znovu.');
function ctx(){const L=sortedLog().slice(-10).map(x=>`${x.d} ${x.kg} kg`).join(', ');const days=[];
  for(let i=13;i>=0;i--){const d=addDays(-i),E=eaten(d),m=S.mood[d]||{};days.push(`${d} (${DAYS[wdOf(d)]}): snědeno ${Math.round(E.kc)} kcal/${Math.round(E.p)} g B (cíl ${target(d)}), trénink ${trainedOn(d)?'ano':'ne'} (plán: ${sesTitle(planFor(d),d)}), voda ${f1((S.water[d]||0)*.25)} l, kroky ${S.steps[d]??'?'}, spánek ${m.s??'?'} h, hlad ${m.h??'?'}/5`)}
  const lifts=Object.entries(S.lift).map(([n,h])=>{const l=h[h.length-1];return`${n}: ${l.kg} kg × ${l.r} (${l.d})`}).join('; ');
  const M=dayMenu(TODAY);
  return`PROFIL: muž ${S.age} let, ${S.h} cm, start ${S.start} kg, trend teď ${f1(trendW())} kg, cíl ${S.goal} kg. Fáze: ${({hubnuti:'hubnutí',rysovani:'rýsování',udrzba:'udržování',nabirani:'nabírání svalů'})[curPhase()]} (${S.mode==='rychle'?'−750':'−500'} kcal). Denní cíl ${target(TODAY)} kcal, bílkoviny ${prot()} g. Cvičí ${S.gym?'v posilovně':'doma'}, rád jezdí na kole a in-line bruslích. Týden ${week()} programu${isDeload()?' (odlehčovací týden)':''}.
VÁHA (posledních 10): ${L}
POSLEDNÍCH 14 DNÍ:\n${days.join('\n')}
JÍZDY (posledních 8): ${S.rides.slice(-8).map(r=>`${r.d} ${ANAME[r.a]||r.a} ${r.min} min ${r.km||0} km`).join('; ')||'žádné'}
SÍLA: ${lifts||'zatím nic'}
DNEŠNÍ JÍDELNÍČEK: ${M.meals.map(m=>SLOTS[m.si]+': '+m.n).join('; ')}
TÝDENNÍ PLÁN: ${weekPlan().map((p,i)=>DAYS[i]+' '+sesTitle(p,addDays(i,monday(TODAY)))).join(', ')}
NEJÍ: ${Object.keys(S.ex).filter(k=>S.ex[k]).join(', ')||'nic'}`}
const RULES=()=>`Jsi osobní trenér a výživový poradce v české aplikaci „Lehčí na kole“. Mluvíš česky, tykáš, jsi věcný, povzbudivý a stručný (obvykle do 150 slov, krátké odstavce nebo odrážky s pomlčkou, bez Markdown nadpisů a tučného písma). Vycházej z dat uživatele níže a buď konkrétní (čísla, jídla, cviky). Nejsi lékař: při bolesti, zranění, závratích nebo zdravotních potížích doporuč lékaře či fyzioterapeuta a nabídni jen bezpečné alternativy. Nedoporučuj příjem pod 1 800 kcal ani hubnutí rychlejší než 1 % váhy týdně. Když uživatel výslovně chce něco zapsat nebo změnit, použij nástroje.\n\n${ctx()}`;

/* ---------- chat ---------- */
let CH=[],chCtl=null;
const QPROMPTS=['Proč mi stojí váha?','Co uvařit z toho, co mám doma?','Bolí mě koleno, čím nahradit dřep?','Jak mám jíst před dlouhou jízdou?','Uprav mi plán na tento týden','Jak se rychleji zlepšit v benchi?'];
function chRender(){const box=$('msgs');box.innerHTML='';if(!CH.length){const n=document.createElement('div');n.className='msg a';n.textContent=`Ahoj! Jsem tvůj trenér. Vidím tvoje jídlo, tréninky a váhu (trend ${f1(trendW())} kg). Na co se chceš zeptat?`;box.append(n)}
  for(const m of CH){const d=document.createElement('div');d.className='msg '+(m.role==='user'?'u':m.note?'n':'a');d.textContent=m.content;box.append(d)}box.scrollTop=box.scrollHeight}
$('qchips').innerHTML=QPROMPTS.map(q=>`<button class="btn ghost sm" data-q="${esc(q)}">${esc(q)}</button>`).join('');
$('qchips').onclick=e=>{const b=e.target.closest('[data-q]');if(b){$('chIn').value=b.dataset.q;chSend()}};
$('fab').onclick=()=>{$('coach').hidden=false;chRender();setTimeout(()=>$('chIn').focus(),100)};
$('chClose').onclick=()=>{chCtl&&chCtl.abort();$('coach').hidden=true};
$('coach').onclick=e=>{if(e.target===$('coach'))$('chClose').click()};
$('chNew').onclick=()=>{chCtl&&chCtl.abort();CH=[];chRender()};
$('chSend').onclick=()=>{if(chCtl){chCtl.abort();return}chSend()};
$('chIn').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();chSend()}};
const TOOLS=[
 {name:'add_food',description:'Zapíše do dnešního dne snědené jídlo mimo plán. Vrací potvrzení.',inputSchema:{type:'object',properties:{name:{type:'string'},kcal:{type:'number'},protein:{type:'number'}},required:['name','kcal']},
  execute:i=>{const n=String(i.name||'Jídlo').slice(0,60),k=Math.max(0,Math.min(4000,Number(i.kcal)||0)),p=Math.max(0,Math.min(300,Number(i.protein)||0));act(`Zapsáno: ${n}`,()=>ensureEat(TODAY).x.push({n,kc:k,p}));return'zapsáno'}},
 {name:'log_weight',description:'Zapíše dnešní váhu v kg.',inputSchema:{type:'object',properties:{kg:{type:'number'}},required:['kg']},
  execute:i=>{const v=Number(i.kg);if(!(v>40&&v<250))throw new Error('neplatná váha');act(`Zapsáno ${f1(v)} kg`,()=>{S.log=S.log.filter(x=>x.d!==TODAY);S.log.push({d:TODAY,kg:v})});return'zapsáno'}},
 {name:'adjust_calories',description:'Trvale upraví denní kalorický cíl o zadaný rozdíl v kcal (−300 až +300). Použij jen na výslovné přání uživatele.',inputSchema:{type:'object',properties:{delta:{type:'number'}},required:['delta']},
  execute:i=>{const d=Math.round(Math.max(-300,Math.min(300,Number(i.delta)||0))/50)*50;act(`Kalorie upraveny o ${d>0?'+':''}${d} kcal`,()=>{S.adj+=d});return`cíl je teď ${target(TODAY)} kcal`}}];
async function chSend(){const q=$('chIn').value.trim();if(!q||!SAMPLE)return;$('chIn').value='';CH.push({role:'user',content:q});chRender();
  const box=$('msgs'),b=document.createElement('div');b.className='msg a';b.innerHTML='<span class="spin"></span>Přemýšlím…';box.append(b);box.scrollTop=box.scrollHeight;
  chCtl=new AbortController();$('chSend').textContent='Stop';
  const turns=[{role:'user',content:RULES()},{role:'assistant',content:'Rozumím, mám tvoje data a jsem připravený.'},...CH.filter(m=>!m.note).slice(-12)];
  const opts={signal:chCtl.signal,cache:false,onText:({text})=>{b.textContent=text;box.scrollTop=box.scrollHeight}};if(SLIM&&SLIM.tools){opts.tools=TOOLS;delete opts.cache}
  try{const {text}=await SAMPLE(turns,opts);b.textContent=text;CH.push({role:'assistant',content:text})}
  catch(e){if(e&&e.text){b.textContent=e.text;CH.push({role:'assistant',content:e.text})}else b.remove();if(!e||e.code!=='cancelled')CH.push({role:'assistant',content:aiErr(e),note:1})}
  chCtl=null;$('chSend').textContent='Poslat';chRender()}

/* ---------- rychlý zápis ---------- */
function liftNames(){return [...new Set([...GYM.flat().map(e=>e[0]),...CIRC.map(c=>c.n)])]}
function applyActions(A){const done=[];act('Zapsáno',()=>{for(const a of A||[]){try{
  if(a.type==='food'&&a.name){const k=Math.max(0,Math.min(4000,+a.kcal||0)),p=Math.max(0,Math.min(300,+a.protein||0));ensureEat(TODAY).x.push({n:String(a.name).slice(0,60),kc:k,p});done.push(`${a.name} ${kc(k)} kcal`)}
  else if(a.type==='weight'&&a.kg>40&&a.kg<250){S.log=S.log.filter(x=>x.d!==TODAY);S.log.push({d:TODAY,kg:+a.kg});done.push(`váha ${f1(a.kg)} kg`)}
  else if(a.type==='water'&&a.glasses>0){S.water[TODAY]=(S.water[TODAY]||0)+Math.round(+a.glasses);done.push(`voda +${Math.round(a.glasses)} skl.`)}
  else if(a.type==='steps'&&a.count>=0){S.steps[TODAY]=Math.round(+a.count);done.push(`${a.count} kroků`)}
  else if(a.type==='sleep'&&a.hours>0){(S.mood[TODAY]=S.mood[TODAY]||{}).s=+a.hours;done.push(`spánek ${a.hours} h`)}
  else if(a.type==='ride'&&a.min>0){const ac=ANAME[a.activity]?a.activity:'kolo',m=+a.min,k=+a.km||0;S.rides.push({id:Date.now()+Math.random(),d:TODAY,a:ac,min:m,km:k,kc:Math.round(rideKc(ac,m,k))});S.done[TODAY]=true;done.push(`${ANAME[ac]} ${m} min`)}
  else if(a.type==='lift'&&a.exercise&&a.reps>0){const n=liftNames().find(x=>x.toLowerCase()===String(a.exercise).toLowerCase())||String(a.exercise).slice(0,40),kg=+a.kg||0,r=+a.reps,ss=Math.max(1,Math.min(10,+a.sets||1));
    (S.lift[n]=S.lift[n]||[]).push({d:TODAY,kg,r,sets:Array.from({length:ss},()=>[kg,r])});S.done[TODAY]=true;done.push(`${n} ${f1(kg)} kg ${ss}×${r}`)}}catch(e){}}});
  $('toastTxt').textContent=done.length?'Zapsáno: '+done.join(', '):'Nic jsem nerozpoznal';return done}
function localParse(t){const A=[],s=t.toLowerCase().replace(',','.');let m;
  if(m=s.match(/(?:váha|vážím|vazim|vaha)\D{0,6}(\d{2,3}(?:\.\d)?)/))A.push({type:'weight',kg:+m[1]});
  if(m=s.match(/(\d+)\s*(?:sklenic|skl)/))A.push({type:'water',glasses:+m[1]});
  if(m=s.match(/(\d[\d ]{2,6})\s*krok/))A.push({type:'steps',count:+m[1].replace(/ /g,'')});
  if(m=s.match(/(kolo|brusle|rotoped|chůze|běh)\D{0,10}(\d+)\s*min(?:\D{0,10}(\d+(?:\.\d)?)\s*km)?/))A.push({type:'ride',activity:{chůze:'chuze',běh:'beh'}[m[1]]||m[1],min:+m[2],km:+(m[3]||0)});
  return A}
$('qlGo').onclick=async()=>{const t=$('qlIn').value.trim();if(!t)return;const out=$('qlOut');
  if(!SAMPLE){const r=parseQuick(t);if(r.acts.length){applyActions(r.acts);$('qlIn').value=r.miss.join(', ')}out.innerHTML=r.miss.length?`<p class="mut small">Nerozpoznal jsem: ${esc(r.miss.join(', '))}. Zkus jiný název, třeba „200 g tvaroh“, nebo potravinu najdi v hledání.</p>`:r.acts.length?'':'<p class="mut small">Nic jsem nerozpoznal.</p>';return}
  out.innerHTML='<p class="mut"><span class="spin"></span>Zpracovávám…</p>';$('qlGo').disabled=true;
  try{const r=await SAMPLE.json(`Převeď zápis uživatele fitness aplikace na akce. Text: """${t.slice(0,1500)}"""
Vrať JSON {"actions":[...]} kde každá akce je jedna z:
{"type":"food","name":"krátký český název s množstvím","kcal":číslo,"protein":číslo} (odhadni běžné porce a české výrobky; každé jídlo zvlášť)
{"type":"weight","kg":číslo} | {"type":"water","glasses":počet sklenic 0,25 l} | {"type":"steps","count":číslo} | {"type":"sleep","hours":číslo}
{"type":"ride","activity":"kolo|brusle|rotoped|led|chuze|beh|sila","min":číslo,"km":číslo}
{"type":"lift","exercise":"přesně jeden z: ${liftNames().join(', ')}","kg":číslo,"reps":číslo,"sets":číslo}
Nic nevymýšlej navíc. Když nic nerozpoznáš, vrať {"actions":[]}.`,{modelTier:'quick',cache:false});
    const A=Array.isArray(r&&r.actions)?r.actions:[];const done=applyActions(A);out.innerHTML=done.length?'':'<p class="mut">Nic jsem nerozpoznal, zkus to napsat konkrétněji.</p>';if(done.length)$('qlIn').value=''}
  catch(e){out.innerHTML=`<p class="mut">${esc(aiErr(e))}</p>`}$('qlGo').disabled=false};
/* ---------- fotka jídla a etikety ---------- */
async function photoAI(file,label){const out=$('qlOut');out.innerHTML='<p class="mut"><span class="spin"></span>Prohlížím fotku…</p>';
  try{if(!label){const r=await SAMPLE.json('Na fotce je jídlo. Odhadni každou složku na talíři: český název, gramy, kcal a bílkoviny. Počítej s běžnými českými recepty a viditelným olejem či omáčkou. Vrať JSON {"items":[{"name":string,"grams":number,"kcal":number,"protein":number}],"note":"krátká poznámka k přesnosti"}. Když na fotce jídlo není, vrať {"items":[],"note":"…"}.',{images:[file],modelTier:'default'});
      const it=(r&&Array.isArray(r.items)?r.items:[]).filter(x=>x&&x.name).slice(0,12);if(!it.length){out.innerHTML=`<p class="mut">${esc(r&&r.note||'Na fotce jsem jídlo nenašel.')}</p>`;return}
      const tot=it.reduce((a,x)=>[a[0]+(+x.kcal||0),a[1]+(+x.protein||0)],[0,0]);
      out.innerHTML=`<div class="card" style="margin:0;box-shadow:none"><b>Odhad z fotky</b>${it.map(x=>`<div class="ex"><span>${esc(x.name)} <span class="mut small">${Math.round(+x.grams||0)} g</span></span><span class="num">${kc(+x.kcal||0)} kcal · ${Math.round(+x.protein||0)} g B</span></div>`).join('')}
       <div class="tot"><span>Celkem</span><span>${kc(tot[0])} kcal · ${Math.round(tot[1])} g B</span></div><p class="mut small">${esc(r.note||'')} Odhad z fotky bývá ±20 %.</p><div class="row"><button class="btn" id="phAdd">Přidat do dneška</button><button class="btn ghost" id="phNo">Zahodit</button></div></div>`;
      $('phAdd').onclick=()=>{applyActions(it.map(x=>({type:'food',name:`${x.name} (${Math.round(+x.grams||0)} g)`,kcal:+x.kcal||0,protein:+x.protein||0})));out.innerHTML=''};$('phNo').onclick=()=>out.innerHTML=''}
    else{const r=await SAMPLE.json('Na fotce je etiketa potraviny (nutriční hodnoty). Vyčti název výrobku a hodnoty na 100 g. Vrať JSON {"name":string,"kcal100":number,"protein100":number,"carbs100":number,"fat100":number,"serving_g":number|null}. Pokud hodnoty nejsou čitelné, vrať {"name":null}.',{images:[file],modelTier:'default'});
      if(!r||!r.name||!(+r.kcal100>=0)){out.innerHTML='<p class="mut">Etiketu se nepodařilo přečíst. Zkus ostřejší fotku tabulky s hodnotami.</p>';return}
      const nm=String(r.name).slice(0,60),k=+r.kcal100,p=+r.protein100||0;
      out.innerHTML=`<div class="card" style="margin:0;box-shadow:none"><b>${esc(nm)}</b><p class="mut small">Na 100 g: ${kc(k)} kcal · ${f1(p)} g bílkovin · ${f1(+r.carbs100||0)} g sacharidů · ${f1(+r.fat100||0)} g tuků</p>
       <div class="row"><input id="lbG" type="number" value="${Math.round(+r.serving_g||100)}" style="width:100px" inputmode="numeric" aria-label="Gramy"> g <button class="btn" id="lbAdd">Přidat do dneška</button><button class="btn ghost sm" id="lbSave">Uložit do mých potravin</button></div></div>`;
      $('lbAdd').onclick=()=>{const g=+$('lbG').value||100;applyActions([{type:'food',name:`${nm} (${g} g)`,kcal:k*g/100,protein:p*g/100}]);out.innerHTML=''};
      $('lbSave').onclick=()=>{upd(()=>S.foods.push({id:'f'+Date.now(),n:nm,kc:k,p}));$('lbSave').textContent='Uloženo ✓'}}}
  catch(e){out.innerHTML=`<p class="mut">${esc(aiErr(e))}</p>`}}
$('fPhoto').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f&&SAMPLE)photoAI(f,false)};
$('fLabel').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f&&SAMPLE)photoAI(f,true)};
/* ---------- rozbor týdne ---------- */
$('revGo').onclick=async()=>{const out=$('revOut'),wk=monday(TODAY);out.innerHTML='<span class="spin"></span>Trenér prochází tvůj týden…';$('revGo').disabled=true;
  try{const {text}=await SAMPLE(RULES()+'\n\nÚKOL: Udělej rozbor posledních 7 dní. Struktura: 1) Co se povedlo (2–3 body), 2) Co brzdí (2–3 body s čísly z dat), 3) Plán na příští týden: 3 konkrétní úpravy (jídlo, trénink, regenerace). Do 220 slov.',{modelTier:'default',cache:{gcTime:6*3600e3},onText:({text})=>{out.textContent=text}});
    out.textContent=text;S.aiWeek=S.aiWeek||{};S.aiWeek[wk]=text.slice(0,4000);save()}
  catch(e){out.textContent=(e&&e.text)||aiErr(e)}$('revGo').disabled=false};

/* ================= jídlo: hledání, vlastní potraviny, recepty, meal prep ================= */
function srcList(){return foodIndex()}
function srcList0(){return[...Object.keys(I).map(k=>({id:'i:'+k,n:I[k][0],kc:I[k][1],p:I[k][2],u:'g'})),...S.foods.map(f=>({id:'f:'+f.id,n:f.n,kc:f.kc,p:f.p,u:'g'})),
  ...S.recipes.map(r=>{const v=recipeVals(r);return{id:'r:'+r.id,n:r.n+' (recept)',kc:v.kc,p:v.p,u:'porce'}})]}
function srcVal(id,g){if(id.startsWith('i:')){const k=id.slice(2);return I[k]?line(k,I[k][5]?Math.max(1,Math.round(g/I[k][5])):g):null}
  if(id.startsWith('f:')){const f=S.foods.find(x=>x.id===id.slice(2));return f?{kc:f.kc*g/100,p:f.p*g/100,c:0}:null}return null}
function recipeVals(r){let kc0=0,p=0,c=0;for(const [id,g] of r.items){const v=srcVal(id,g);if(v){kc0+=v.kc;p+=v.p;c+=v.c||0}}const n=Math.max(1,r.por||1);return{kc:kc0/n,p:p/n,c:c/n}}
let fsSel=null;
function fsRender(){const q=$('fsQ').value.trim().toLowerCase();const box=$('fsRes');if(q.length<2){box.innerHTML='';return}
  const nq=norm(q),R=srcList().filter(x=>x.k.includes(nq)).sort((a,b)=>(b.k.startsWith(nq)-a.k.startsWith(nq))).slice(0,10);
  box.innerHTML=R.length?R.map(x=>`<div class="ex"><button class="btn ghost sm" data-fs="${esc(x.id)}" style="text-align:left;justify-content:flex-start">${esc(x.n)}</button><span class="num mut small">${kc(x.kc)} kcal · ${f1(x.p)} g B / ${x.u==='porce'?'porce':'100 g'}${x.u!=='porce'&&x.pl&&x.pl!=='100 g'?`<br>${esc(x.pl)} = ${Math.round(x.por)} g`:''}</span></div>
   ${fsSel===x.id?`<div class="row" style="margin:6px 0 10px"><input id="fsG" type="number" value="${x.u==='porce'?1:Math.round(x.por||100)}" step="${x.u==='porce'?0.5:10}" style="width:100px" inputmode="decimal" aria-label="Množství"> ${x.u==='porce'?'porce':'g'} <button class="btn sm" id="fsAdd">Přidat</button></div>`:''}`).join(''):'<p class="mut small">Nic nenalezeno. Ulož si vlastní potravinu v záložce Jídlo.</p>';
  if($('fsAdd'))$('fsAdd').onclick=()=>{const x=srcList().find(y=>y.id===fsSel),a=+$('fsG').value||0;if(!x||a<=0)return;const f=x.u==='porce'?a:a/100;
    act(`Zapsáno: ${x.n}`,()=>ensureEat(TODAY).x.push({n:`${x.n} (${x.u==='porce'?f1(a)+' porce':Math.round(a)+' g'})`,kc:x.kc*f,p:x.p*f}));fsSel=null;$('fsQ').value='';fsRender()}}
$('fsQ').oninput=()=>{fsSel=null;fsRender()};$('fsRes').onclick=e=>{const b=e.target.closest('[data-fs]');if(b){fsSel=fsSel===b.dataset.fs?null:b.dataset.fs;fsRender()}};
let RC=[];
function recipes(){$('cfList').innerHTML=S.foods.map(f=>`<div class="ex swp"><span>${esc(f.n)} <span class="mut small">${kc(f.kc)} kcal · ${f1(f.p)} g B / 100 g</span></span><button class="x" data-cfdel="${esc(f.id)}" aria-label="Smazat">×</button></div>`).join('');
  const opts=[...Object.keys(I).map(k=>[`i:${k}`,I[k][0]+(I[k][5]?' (ks)':'')]),...S.foods.map(f=>['f:'+f.id,f.n])];
  if($('rcSel').options.length!==opts.length)$('rcSel').innerHTML=opts.map(o=>`<option value="${esc(o[0])}">${esc(o[1])}</option>`).join('');
  $('rcItems').innerHTML=RC.map((it,i)=>{const nm=it[0].startsWith('i:')?I[it[0].slice(2)][0]:(S.foods.find(f=>'f:'+f.id===it[0])||{n:'?'}).n;return`<div class="ex"><span>${esc(nm)} <span class="mut">${it[1]} ${it[0].startsWith('i:')&&I[it[0].slice(2)][5]?'ks':'g'}</span></span><button class="x" data-rcdel="${i}" aria-label="Odebrat">×</button></div>`}).join('');
  const v=recipeVals({items:RC,por:+$('rcP').value||1});$('rcSum').textContent=RC.length?`Na porci: ${kc(v.kc)} kcal · ${Math.round(v.p)} g bílkovin · asi ${czk(v.c)}`:'';
  $('rcList').innerHTML=S.recipes.length?'<b>Uložené recepty</b>'+S.recipes.map(r=>{const v=recipeVals(r);return`<div class="ex swp"><span>${esc(r.n)} <span class="mut small">${r.por} porcí · ${kc(v.kc)} kcal · ${Math.round(v.p)} g B · ${czk(v.c)} / porce</span></span><button class="x" data-rdel2="${esc(r.id)}" aria-label="Smazat">×</button></div>`}).join(''):''}
$('cfForm').onsubmit=e=>{e.preventDefault();const n=$('cfN').value.trim().slice(0,60),k=+$('cfK').value,p=+$('cfP').value||0;if(!n||!(k>=0))return;upd(()=>S.foods.push({id:'f'+Date.now(),n,kc:k,p}));$('cfN').value=$('cfK').value=$('cfP').value=''};
$('cfList').onclick=e=>{const b=e.target.closest('[data-cfdel]');if(b)act('Potravina smazána',()=>{S.foods=S.foods.filter(f=>f.id!==b.dataset.cfdel)})};
$('rcAdd').onclick=()=>{const g=+$('rcG').value;if(!(g>0))return;RC.push([$('rcSel').value,g]);$('rcG').value='';recipes()};
$('rcItems').onclick=e=>{const b=e.target.closest('[data-rcdel]');if(b){RC.splice(+b.dataset.rcdel,1);recipes()}};$('rcP').oninput=recipes;
$('rcSave').onclick=()=>{const n=$('rcN').value.trim().slice(0,60);if(!n||!RC.length)return;upd(()=>S.recipes.push({id:'r'+Date.now(),n,por:Math.max(1,+$('rcP').value||1),items:RC}));RC=[];$('rcN').value='';recipes()};
$('rcList').onclick=e=>{const b=e.target.closest('[data-rdel2]');if(b)act('Recept smazán',()=>{S.recipes=S.recipes.filter(r=>r.id!==b.dataset.rdel2)})};
function prep(){const days=[0,1,2,3].map(i=>dayMenu(addDays(i))),agg={};const lunches=days.map(d=>d.meals.find(m=>m.si===2)).filter(Boolean);
  lunches.forEach(m=>m.L.forEach(l=>{agg[l.k]=(agg[l.k]||0)+l.g}));const G=['ryze','testoviny','bulgur','kuskus','cocka','nudle','brambory','batat'],M=['kure','kruti','stehna','hovezi','mlete','panenka','losos','treska','tofu'],V=['zel','zelmr','brokolice','mrkev','zeli'];
  const fmtL=ks=>ks.filter(k=>agg[k]).map(k=>`${I[k][0]} ${agg[k]>=1000?f1(agg[k]/1000)+' kg':Math.round(agg[k])+' g'}`).join(', ');
  const st=[];const mt=fmtL(M),gr=fmtL(G),vg=fmtL(V);
  if(mt)st.push(['Trouba na 200 °C',`Upeč ${mt}. Maso 25–30 min, ryby 12–15 min. Okořeň každý druh jinak, ať se to nejí stejně.`]);
  if(gr)st.push(['Mezitím přílohy',`Uvař ${gr} (hmotnost syrové/neuvařené).`]);
  if(vg)st.push(['Zelenina',`Připrav ${vg}. Syrovou nakrájej zvlášť, mraženou stačí podusit 6 min.`]);
  st.push(['Krabičky',`Rozděl do ${lunches.length} krabiček podle jídelníčku níže, nech vychladnout a dej do lednice (vydrží 4 dny).`]);
  $('prep').innerHTML=`<ol class="tips" style="padding-left:20px">${st.map(s=>`<li><b>${s[0]}:</b> ${s[1]}</li>`).join('')}</ol><p class="mut small">Obědy: ${lunches.map((m,i)=>`${i?DNAME(addDays(i)):'dnes'} ${esc(m.n)}`).join(' · ')}. Celkem asi 60–75 min.</p>`}

/* ================= trénink: kotouče, deload, mobilita ================= */
const isDeload=()=>(S.dlU&&S.dlU>=TODAY)||(S.gym?gymBlock()===4:week()%7===0);
function plates(kg,bar){bar=bar||20;let r=(kg-bar)/2;if(!(kg>0))return'';if(r<0)return`lehčí než osa (${bar} kg)`;const P=[25,20,15,10,5,2.5,1.25],o=[];for(const p of P)while(r>=p-1e-9){o.push(p);r-=p}
  return o.length?o.map(p=>p.toLocaleString('cs-CZ')).join(' + ')+' kg na každou stranu'+(r>.01?` (+${f1(r*2)} kg nejde přesně)`:''):`jen osa (${bar} kg)`}
const isBar=n=>!!(EXG[GKEY[n]]&&EXG[GKEY[n]].pr&&EXG[GKEY[n]].pr.bar);
function warmups(kg){const r=x=>Math.max(20,Math.round(x/2.5)*2.5);return kg>=40?[`osa 20 kg × 10`,`${f1(r(kg*.5))} kg × 6`,`${f1(r(kg*.7))} kg × 4`,`${f1(r(kg*.85))} kg × 2`]:[]}
$('plKg').oninput=$('plBar').onchange=()=>{$('plOut').textContent=plates(+$('plKg').value,+$('plBar').value)};
function mobility(){$('mobList').innerHTML=MOB.map(k=>`<div class="ex"><div class="exrow"><svg class="thumb" viewBox="0 0 200 200" aria-hidden="true">${thumb(k)}</svg><div><b>${EXG[k].n}</b><br><span class="mut small">${EXG[k].sv}</span></div></div><button class="btn ghost sm" data-guide="${k}">Návod</button></div>`).join('')}
$('mobGo').onclick=()=>{const st=[];for(let r=1;r<=2;r++)MOB.forEach((k,i)=>{st.push({n:EXG[k].n,s:45,ph:`Mobilita · kolo ${r}/2`,g:k});if(!(r===2&&i===MOB.length-1))st.push({n:'Přesun',s:10,ph:'Připrav se',g:MOB[(i+1)%MOB.length]})});runSteps(st,()=>{say('Mobilita hotová. Výborně.')})};

/* ================= pokrok: tuk, porovnání fotek, report, výzva ================= */
function bfOf(m){if(!m||!m.pas||!m.nk||m.pas<=m.nk)return null;return 495/(1.0324-0.19077*Math.log10(m.pas-m.nk)+0.15456*Math.log10(S.h))-450}
function bfCard(){const ms=S.meas.slice().sort((a,b)=>a.d<b.d?-1:1).filter(m=>bfOf(m)!=null);
  if(!ms.length){$('bf').innerHTML='<p class="mut">Zapiš v Mírách pas a krk — spočítám odhad procenta tuku (metoda americké armády, přesnost asi ±3 %).</p>';return}
  const l=ms[ms.length-1],b=bfOf(l),f=ms[0],bf0=bfOf(f),w=trendW(),fat=w*b/100,lean=w-fat;
  const cat=b<14?'atletická postava, svaly se rýsují':b<18?'fit, obrysy svalů viditelné':b<25?'průměr, rýsování začíná pod 15 %':'nadprůměr tuku, hubnutí má smysl';
  $('bf').innerHTML=`<div class="grid2"><div><span class="lbl" style="color:var(--mut)">TUK</span><div class="res">${f1(b)} %</div><span class="mut small">${cat}</span></div><div><span class="lbl" style="color:var(--mut)">TUK / ČISTÁ HMOTA</span><b style="font:700 26px var(--head)">${f1(fat)} / ${f1(lean)} kg</b>${ms.length>1?`<br><span class="mut small">od ${DNAME(f.d)}: ${b-bf0>0?'+':''}${f1(b-bf0)} %</span>`:''}</div></div>
   <div class="bar ok"><i style="width:${Math.max(4,Math.min(100,(35-b)/25*100))}%"></i></div><p class="mut small">Svaly na břiše se u mužů obvykle rýsují kolem 12–15 % tuku.</p>`}
function compare(all){const box=$('cmpBox');if(!all||all.length<2){box.innerHTML='';return}
  const a=all[0],b=all[all.length-1];box.innerHTML=`<div class="cmp" id="cmp"><img src="${b.u}" alt="Později"><img src="${a.u}" alt="Dříve" id="cmpA" style="clip-path:inset(0 50% 0 0)"><span class="lab" style="left:8px">${DNAME(a.d)}</span><span class="lab" style="right:8px">${DNAME(b.d)}</span><input type="range" min="0" max="100" value="50" id="cmpR" aria-label="Posuvník před a po"></div><p class="mut small" style="text-align:center">Posuň a porovnej první a poslední fotku.</p>`;
  $('cmpR').oninput=e=>{$('cmpA').style.clipPath=`inset(0 ${100-e.target.value}% 0 0)`}}
async function report(){const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,1350);g.addColorStop(0,'#1c232d');g.addColorStop(1,'#0b0e12');x.fillStyle=g;x.fillRect(0,0,1080,1350);
  const rg=x.createRadialGradient(900,100,10,900,100,500);rg.addColorStop(0,'rgba(255,77,46,.45)');rg.addColorStop(1,'rgba(255,77,46,0)');x.fillStyle=rg;x.fillRect(0,0,1080,700);
  const mo=new Date().toLocaleDateString('cs-CZ',{month:'long',year:'numeric'}),ms1=TODAY.slice(0,8)+'01',R=ridesIn(ms1,TODAY),km=R.reduce((a,r)=>a+(+r.km||0),0);
  const t0=trendAt(ms1)??S.start,t1=trendW(),WL=(S.wlog||[]).filter(w=>w.d>=ms1),vol=WL.reduce((a,w)=>a+(w.type==='home'?0:w.vol),0);
  x.fillStyle='#fff';x.font='700 84px "Barlow Condensed",sans-serif';x.fillText('Lehčí na kole',70,150);x.fillStyle='#8d97a5';x.font='36px "JetBrains Mono",monospace';x.fillText('Měsíční report · '+mo,72,210);
  const tiles=[['VÁHA',`${t1-t0>0?'+':'−'}${f1(Math.abs(t1-t0))} kg`,`teď ${f1(t1)} kg`],['TRÉNINKY',String(trainDays(ms1,TODAY)),'dní s tréninkem'],['KILOMETRY',f1(km),'kolo a brusle'],['ZVEDNUTO',kc(vol)+' kg',`${WL.length} silových tréninků`],['SÉRIE',String(bestStreak()),'nejdelší řada dní'],['DO CÍLE',maint()?'rýsování':f1(Math.max(0,t1-S.goal))+' kg',`cíl ${f1(S.goal)} kg`]];
  tiles.forEach((t,i)=>{const X=70+(i%2)*480,Y=280+Math.floor(i/2)*250;x.fillStyle='rgba(255,255,255,.05)';x.beginPath();x.roundRect?x.roundRect(X,Y,450,220,28):x.rect(X,Y,450,220);x.fill();
    x.fillStyle='#8d97a5';x.font='28px "JetBrains Mono",monospace';x.fillText(t[0],X+34,Y+60);x.fillStyle=i===0?'#c6f432':'#fff';x.font='700 86px "Barlow Condensed",sans-serif';x.fillText(t[1],X+30,Y+150);x.fillStyle='#aeb6c2';x.font='30px Barlow,sans-serif';x.fillText(t[2],X+34,Y+195)});
  const T=trendSeries().filter(p=>p.d>=addDays(-60));if(T.length>1){const mx=Math.max(...T.map(p=>p.t))+.5,mn=Math.min(...T.map(p=>p.t))-.5;x.strokeStyle='#ff4d2e';x.lineWidth=8;x.lineJoin='round';x.beginPath();
    T.forEach((p,i)=>{const X=70+940*i/(T.length-1),Y=1080+170*(mx-p.t)/(mx-mn);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();x.fillStyle='#8d97a5';x.font='26px "JetBrains Mono",monospace';x.fillText('trend váhy · 60 dní',70,1060)}
  const b=await new Promise(r=>c.toBlob(r,'image/png'));const name=`lehci-na-kole-${TODAY.slice(0,7)}.png`;
  try{const d=await claude.use('downloads');if(!d)throw 0;await d.save({filename:name,data:b});$('repOut').innerHTML='<p class="mut small">Report uložen.</p>'}
  catch(e){if(e&&e.code==='declined'){$('repOut').innerHTML='';return}$('repOut').innerHTML=`<img src="${c.toDataURL('image/png')}" alt="Měsíční report" style="width:100%;border-radius:14px;margin:8px 0"><p class="mut small">Podrž prst na obrázku a ulož ho nebo sdílej.</p>`}}
$('repBtn').onclick=report;
let BNAME='',BDB=null,BUID=null,BUSER=null,BOARD=[],boardSub=null,lastBoard='';
function boardData(){const ms1=TODAY.slice(0,8)+'01';return{n:BNAME||'Parťák',m:TODAY.slice(0,7),km:Math.round(ridesIn(ms1,TODAY).reduce((a,r)=>a+(+r.km||0),0)*10)/10,tr:trainDays(ms1,TODAY)}}
function boardPush(){if(!S.board||!BDB||!BUID)return;const v=boardData(),k=JSON.stringify(v);if(k===lastBoard)return;lastBoard=k;BDB.doc('board/'+BUID).set(v).catch(()=>{lastBoard=''})}
async function boardCard(){const box=$('board');
  if(!BDB||!BUID){box.innerHTML='<p class="mut">Výzva funguje, když jsi přihlášený. Pošli přítelkyni nebo kamarádovi odkaz na aplikaci, ať se přihlásí a zapojí.</p>';return}
  const mo=TODAY.slice(0,7),rows=BOARD.filter(r=>r.m===mo).sort((a,b)=>b.km-a.km||b.tr-a.tr);let names={};
  try{if(BUSER&&rows.length)names=await BUSER.profiles(rows.map(r=>r.id))}catch(e){}
  box.innerHTML=`<p class="mut small">Kdo najede víc km na kole a bruslích a víc tréninků tento měsíc. Sdílí se jen tyto dvě čísla.</p>`+
   (rows.length?rows.map((r,i)=>`<div class="ex" style="${r.id===BUID?'background:color-mix(in srgb,var(--red) 10%,transparent);border-radius:10px;padding-inline:8px':''}"><span><b style="font:700 20px var(--head);margin-right:8px">${i+1}.</b><span data-nm="${esc(r.id)}"></span></span><span class="num">${f1(+r.km||0)} km · ${+r.tr||0} tr.</span></div>`).join(''):'<p class="mut">Zatím se nikdo nezapojil.</p>')+
   `<button class="btn ${S.board?'ghost':''} sm" id="bdBtn" style="margin-top:10px">${S.board?'Odejít z výzvy':'Zapojit se'}</button>`;
  box.querySelectorAll('[data-nm]').forEach(el=>{const id=el.dataset.nm;const rr=rows.find(x=>x.id===id);el.textContent=id===BUID?'Ty':((rr&&rr.n)||(names[id]&&names[id].name)||'Parťák')});
  $('bdBtn').onclick=()=>{const on=!S.board;upd(()=>S.board=on);if(on){lastBoard='';boardPush()}else BDB.doc('board/'+BUID).delete().catch(()=>{})}}
(async()=>{try{if(!window.claude||!claude.use)return;const db=await claude.use('db'),u=await claude.use('user');if(!db||!u)return;BUID=await u.id();BUSER=u;BDB=db;try{BNAME=((await u.me())||{}).name||''}catch(e){}if(!BUID)return;
  boardSub=db.collection('board').onSnapshot(s=>{BOARD=s.docs.map(d=>({id:d.id,...(d.data()||{})}));if(!$('pokrok').hidden)boardCard()},()=>{});boardCard();boardPush()}catch(e){}})();
(async()=>{try{if(!window.claude||!claude.use)return;const d=await claude.use('desktop');const st=d&&d.install?await d.install.state():null;
  if(st==='available'||st==='installed'){$('deskCard').hidden=false;$('deskBtn').textContent=st==='installed'?'Otevřít aplikaci':'Nainstalovat';$('deskBtn').onclick=()=>{st==='installed'?d.install.open&&d.install.open():d.install.request().catch(()=>{})}}}catch(e){}})();
/* ---------- chytré kalorie ---------- */
function smartEst(){const fed=[];for(let i=1;i<=28;i++){const d=addDays(-i),e=eaten(d).kc;if(e>800)fed.push(e)}if(fed.length<10)return{n:fed.length};
  const T=trendSeries(),a=T.find(x=>x.d>=addDays(-28));if(!a)return{n:fed.length};const span=(D(TODAY)-D(a.d))/864e5;if(span<14)return{n:fed.length};
  const avg=fed.reduce((x,y)=>x+y,0)/fed.length;return{n:fed.length,est:Math.round(avg+(a.t-trendW())*7700/span),avg}}
$('smartBtn').onclick=()=>upd(()=>S.smart=!S.smart);
$('voiceBtn').onclick=()=>upd(()=>S.voice=!S.voice);$('voiceTest').onclick=()=>{const v=S.voice;S.voice=true;say('Ahoj, jsem tvůj hlasový trenér. Jdeme na to!');S.voice=v};

/* ================= SPOLEHLIVOST: archiv, zálohy ================= */
const AMAPS=['eat','water','mood','steps','sup','done','rain','drinks','sick','light'];
const ACUT=()=>addDays(-120);
let ARCH_LAST={},ARCH_COL=null;
function splitForDb(){const cut=ACUT(),main={...S},arch={};
  for(const m of AMAPS){const src=S[m]||{},keep={};for(const d in src){if(d>=cut)keep[d]=src[d];else{const mo=d.slice(0,7);((arch[mo]=arch[mo]||{})[m]=arch[mo][m]||{})[d]=src[d]}}main[m]=keep}
  if(S.aiWeek){const ks=Object.keys(S.aiWeek).sort().slice(-6);main.aiWeek={};ks.forEach(k=>main.aiWeek[k]=S.aiWeek[k])}
  if(S.morning){const ks=Object.keys(S.morning).sort().slice(-5);main.morning={};ks.forEach(k=>main.morning[k]=S.morning[k])}
  return{main,arch}}
function archWrite(arch){if(!ARCH_COL)return;for(const mo in arch){const j=JSON.stringify(arch[mo]);if(ARCH_LAST[mo]===j)continue;ARCH_LAST[mo]=j;ARCH_COL.doc('a-'+mo).set(JSON.parse(j)).catch(()=>{delete ARCH_LAST[mo]})}}
function archMerge(docs){for(const d of docs){if(!d.id.startsWith('a-'))continue;const v=d.data()||{};ARCH_LAST[d.id.slice(2)]=JSON.stringify(v);for(const m of AMAPS)if(v[m]){S[m]=S[m]||{};for(const k in v[m])if(!(k in S[m]))S[m][k]=v[m][k]}}}
function bkDb(){return new Promise((res,rej)=>{try{const r=indexedDB.open('lehci-bk',1);r.onupgradeneeded=()=>r.result.createObjectStore('b',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
async function bkAll(){const db=await bkDb();return new Promise((res,rej)=>{const q=db.transaction('b').objectStore('b').getAll();q.onsuccess=()=>res(q.result.sort((a,b)=>a.id<b.id?1:-1));q.onerror=()=>rej(q.error)})}
async function bkAuto(force){try{const all=await bkAll();if(!force&&all.length&&all[0].id>addDays(-7))return;const db=await bkDb();
  await new Promise((res,rej)=>{const t=db.transaction('b','readwrite'),st=t.objectStore('b');st.put({id:TODAY,j:JSON.stringify(S)});all.slice(7).forEach(b=>st.delete(b.id));t.oncomplete=res;t.onerror=()=>rej(t.error)});if(!$('vic').hidden)bkCard()}catch(e){}}
async function bkCard(){try{const all=await bkAll();$('bk').innerHTML=(all.length?all.map(b=>`<div class="ex"><span>${DNAME(b.id)} <span class="mut small">${Math.round(b.j.length/1024)} kB</span></span><span class="row" style="flex-wrap:nowrap"><button class="btn ghost sm" data-bkr="${b.id}">Obnovit</button><button class="btn ghost sm" data-bkd="${b.id}">Stáhnout</button></span></div>`).join(''):'<p class="mut">Zatím žádná záloha.</p>')+'<button class="btn ghost sm" id="bkNow" style="margin-top:8px">Zálohovat teď</button>';
  $('bkNow').onclick=()=>bkAuto(true)}catch(e){$('bk').innerHTML='<p class="mut">Tento prohlížeč neumožňuje zálohy v zařízení. Použij „Stáhnout zálohu“ níže.</p>'}}
$('bk').onclick=async e=>{const r=e.target.closest('[data-bkr]'),d=e.target.closest('[data-bkd]');if(!r&&!d)return;const all=await bkAll(),b=all.find(x=>x.id===(r||d).dataset[r?'bkr':'bkd']);if(!b)return;
  if(r)act(`Obnovena záloha z ${DNAME(b.id)}`,()=>{S=Object.assign(defaults(),JSON.parse(b.j))});else dl(`lehci-zaloha-${b.id}.json`,b.j)};

/* ================= PŘIPRAVENOST, LEHČÍ DEN, OCHRANA SÉRIE ================= */
function readiness(d){const m=S.mood[d]||{};if(m.s==null&&m.e==null&&m.u==null)return null;
  const sl=Math.min(1,Math.max(0,((m.s??7)-4)/4)),en=((m.e??3)-1)/4,un=(5-(m.u??2))/4;return Math.round(100*(.4*sl+.35*en+.25*un))}
function readyHtml(){const r=readiness(TODAY),p=planFor(TODAY);if(r==null)return`<p class="mut small" style="margin-top:8px">Zapiš níže spánek, energii a svalovou únavu, spočítám ranní připravenost na trénink.</p>`;
  const lvl=r>=70?['Jeď naplno','var(--lime)']:r>=45?['Normální den, bez rekordů','#ffb74a']:['Lehčí den','var(--red)'];
  return`<div class="row" style="margin-top:10px;justify-content:space-between;flex-wrap:nowrap"><div><span class="lbl" style="color:var(--mut)">PŘIPRAVENOST</span><b style="font:700 28px var(--head);color:${lvl[1]}">${r} %</b> <span class="small">${lvl[0]}</span></div>
   ${r<55&&p.id!=='rest'?`<button class="btn ${S.light[TODAY]?'on':'ghost'} sm" id="lightBtn">${S.light[TODAY]?'✓ Lehčí verze':'Dát si lehčí verzi'}</button>`:''}</div>
   ${r<45?'<p class="mut small" style="margin:4px 0 0">Tělo potřebuje regeneraci: kardio jen klidně a o třetinu kratší, posilování o sérii méně a o 10 % lehčí, nebo jen mobilita.</p>':''}`}
const lightF=d=>S.light&&S.light[d]?.7:1;
function sickLeft(){const mo=TODAY.slice(0,7);return 2-Object.keys(S.sick||{}).filter(d=>d.startsWith(mo)&&S.sick[d]).length}

/* ================= KÁVA A ALKOHOL ================= */
const DRK={kava:['Káva černá',2,0,0],kavam:['Káva s mlékem',60,0,0],pivo:['Pivo 0,5 l',215,1,1],vino:['Víno 2 dl',160,1,1],panak:['Panák 4 cl',100,1,1],koktejl:['Míchaný drink',250,1,1.5]};
const drOf=d=>(S.drinks&&S.drinks[d])||[];
function drKc(d){return drOf(d).reduce((a,x)=>a+(DRK[x.t]?DRK[x.t][1]:0),0)}
function drinksCard(){$('drBtns').innerHTML=Object.entries(DRK).map(([k,v])=>`<button class="btn ghost sm" data-dr="${k}">+ ${v[0]}</button>`).join('');
  const L=drOf(TODAY);$('drList').innerHTML=L.map((x,i)=>`<div class="ex swp"><span>${DRK[x.t][0]} <span class="mut small">${x.h} · ${DRK[x.t][1]} kcal</span></span><button class="x" data-drdel="${i}" aria-label="Smazat">×</button></div>`).join('');
  const wk=[0,1,2,3,4,5,6].map(i=>drOf(addDays(-i))).flat(),units=wk.reduce((a,x)=>a+(DRK[x.t]?DRK[x.t][3]:0),0),akc=wk.filter(x=>DRK[x.t]&&DRK[x.t][2]).reduce((a,x)=>a+DRK[x.t][1],0);
  const late=L.find(x=>(x.t==='kava'||x.t==='kavam')&&x.h>='15:00'),cof=L.filter(x=>x.t.startsWith('kava')).length;
  $('drTip').textContent=`Alkohol za 7 dní: ${f1(units)} ${units===1?'nápoj':units>=2&&units<5?'nápoje':'nápojů'} (${kc(akc)} kcal). `+(akc>900?'To je skoro půl dne jídla navíc — alkohol navíc zpomaluje spalování tuku a zhoršuje spánek. ':'')+(late?'Káva po 15. hodině může zhoršit spánek. ':'')+(cof>4?'Víc než 4 kávy denně už nemají smysl, zkus vodu. ':'')}
$('drBtns').onclick=e=>{const b=e.target.closest('[data-dr]');if(!b)return;const n=new Date(),h=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');
  upd(()=>{S.drinks=S.drinks||{};(S.drinks[TODAY]=S.drinks[TODAY]||[]).push({t:b.dataset.dr,h})})};
$('drList').onclick=e=>{const b=e.target.closest('[data-drdel]');if(b)act('Smazáno',()=>S.drinks[TODAY].splice(+b.dataset.drdel,1))};

/* ================= HODNOCENÍ DNE ================= */
function dayGrade(d){const E=eaten(d);if(E.kc<300)return null;const T=target(d);let s=0;
  if(Math.abs(E.kc-T)<=T*.1)s++;if(E.p>=prot()*.9)s++;if((S.water[d]||0)>=glassT(d)*.8)s++;
  const e=S.eat[d];const veg=e?Object.keys(e.m||{}).length>=Math.max(2,activeSlots().length-1):false;if(veg)s++;
  return s>=3?['zelený den','var(--lime)','#11160a']:s===2?['oranžový den','#ffb74a','#2a1a00']:['červený den','var(--red)','#fff']}

/* ================= XP A ÚROVNĚ ================= */
const LVL=['Nováček','Rozjezd','Jezdec','Vytrvalec','Bojovník','Atlet','Mašina','Legenda','Ikona','Nesmrtelný'];
function xpCalc(){let xp=0;const wd=new Set(S.log.map(x=>x.d));for(let d=S.since;d<=TODAY;d=addDays(1,d)){if(trainedOn(d))xp+=50;if(eaten(d).kc>0)xp+=20;if(success(d))xp+=30;if((S.water[d]||0)>=glassT(d))xp+=10;if(wd.has(d))xp+=10}
  xp+=(S.wlog||[]).length*20;return xp}
const xpFor=n=>150*n*(n-1);
function lvlOf(xp){let n=1;while(xp>=xpFor(n+1))n++;return n}
function xpCard(){const xp=xpCalc(),n=lvlOf(xp),a=xpFor(n),b=xpFor(n+1);$('lvN').textContent='Lv '+n;
  $('xp').innerHTML=`<div class="row" style="justify-content:space-between"><div><span class="lbl" style="color:var(--mut)">ÚROVEŇ ${n}</span><b style="font:700 30px var(--head)">${LVL[Math.min(n-1,LVL.length-1)]}</b></div><span class="num mut">${kc(xp)} XP</span></div>
   <div class="bar"><i style="width:${(xp-a)/(b-a)*100}%"></i></div><p class="mut small">Do úrovně ${n+1}: ${kc(b-xp)} XP. Body: trénink 50, splněný den 30, zapsané jídlo 20, silový trénink 20, pitný režim 10, vážení 10.</p>`;
  if(S.lvlSeen==null){S.lvlSeen=n;save()}else if(n>S.lvlSeen){S.lvlSeen=n;save();setTimeout(()=>celebrate(`Úroveň ${n}!`,LVL[Math.min(n-1,LVL.length-1)],'L'+n),400)}}

/* ================= TÝDENNÍ CÍLE ================= */
function wgoalCard(){const g=S.wgoal||{tr:4,km:60,st:8000},mon=monday(TODAY),R=ridesIn(mon,TODAY),km=R.reduce((a,r)=>a+(+r.km||0),0),tr=trainDays(mon,TODAY);
  const ds=[0,1,2,3,4,5,6].map(i=>addDays(i,mon)).filter(d=>d<=TODAY),stv=ds.map(d=>S.steps[d]).filter(x=>x!=null),st=stv.length?stv.reduce((a,b)=>a+b,0)/stv.length:0;
  const rows=[['Tréninky',tr,g.tr,''],['Kilometry',km,g.km,' km'],['Kroky průměrně',st,g.st,'']];
  $('wgoal').innerHTML=rows.map(r=>`<div style="margin-bottom:8px"><div class="row" style="justify-content:space-between"><span>${r[1]>=r[2]?'✓ ':''}${r[0]}</span><span class="num mut">${kc(r[1])} / ${kc(r[2])}${r[3]}</span></div><div class="bar ${r[1]>=r[2]?'ok':''}"><i style="width:${Math.min(100,r[1]/(r[2]||1)*100)}%"></i></div></div>`).join('')+
   `<div class="grid2"><label>Tréninků<input id="wgTr" type="number" min="1" max="14" value="${g.tr}" inputmode="numeric"></label><label>Km<input id="wgKm" type="number" min="0" step="10" value="${g.km}" inputmode="numeric"></label><label>Kroků denně<input id="wgSt" type="number" min="0" step="500" value="${g.st}" inputmode="numeric"></label></div>`;
  ['wgTr','wgKm','wgSt'].forEach((id,i)=>$(id).onchange=()=>upd(()=>{S.wgoal={...g,[['tr','km','st'][i]]:Math.max(0,+$(id).value||0)}}));
  const all=rows.every(r=>r[1]>=r[2]);S.wgDone=S.wgDone||{};if(all&&!S.wgDone[mon]){S.wgDone[mon]=1;save();setTimeout(()=>celebrate('Týdenní cíle splněné!','Všechny tři','★'),300)}}

/* ================= NÁHRADY CVIKŮ A KONTROLA TECHNIKY ================= */
function altHtml(k){const a=ALT[k]||[];return a.length?`<p style="margin:10px 0 4px"><b>Náhrady</b> <span class="mut small">(když nemáš vybavení nebo tě něco bolí)</span></p><div class="chips">${a.map(x=>`<button class="btn ghost sm" data-guide="${x}">${EXG[x].n}</button>`).join('')}</div>`:''}
async function techPhoto(file){const out=$('techOut');out.innerHTML='<span class="spin"></span>Trenér prohlíží fotku…';const g=EXG[gKey];
  try{const {text}=await SAMPLE(`Jsi trenér silového tréninku. Na fotce uživatel předvádí cvik „${g.n}“. Správná technika: ${g.st.join(' ')} Časté chyby: ${g.ch.join(' ')}
Zhodnoť česky a stručně (do 120 slov): 1) co vypadá dobře, 2) co opravit a jak (konkrétně), 3) jak moc si jsi jistý (fotka ukazuje jen jeden okamžik). Pokud cvik na fotce nevidíš, řekni to. Nehodnoť postavu, jen techniku.`,{images:[file],modelTier:'default',cache:false,onText:({text})=>{out.textContent=text}});out.textContent=text}
  catch(e){out.textContent=(e&&e.text)||aiErr(e)}}

/* ================= EDITOR VLASTNÍCH TRÉNINKŮ ================= */
let CU=[];
function customCard(){const ks=Object.keys(EXG);if($('cuEx').options.length!==ks.length)$('cuEx').innerHTML=ks.map(k=>`<option value="${k}">${EXG[k].n}</option>`).join('');
  $('cuItems').innerHTML=CU.map((c,i)=>`<div class="ex"><div class="exrow"><svg class="thumb" viewBox="0 0 200 200" aria-hidden="true">${thumb(c.k)}</svg><span>${EXG[c.k].n}<br><span class="mut small">${c.s}× ${esc(c.r)}</span></span></div><button class="x" data-cudel="${i}" aria-label="Odebrat">×</button></div>`).join('');
  const L=S.custom||[];$('cuList').innerHTML=L.length?L.map(w=>`<div class="ex swp"><span><b>${esc(w.n)}</b><br><span class="mut small">${w.items.map(c=>EXG[c.k]?EXG[c.k].n:'').join(' · ')}</span></span><span class="row" style="flex-wrap:nowrap"><button class="btn sm" data-cugo="${esc(w.id)}">Spustit</button><button class="x" data-cuw="${esc(w.id)}" aria-label="Smazat">×</button></span></div>`).join(''):'<p class="mut">Zatím žádný vlastní trénink.</p>'}
$('cuAdd').onclick=()=>{const k=$('cuEx').value,s=Math.max(1,Math.min(10,+$('cuS').value||3)),r=$('cuR').value.trim().slice(0,12)||'10';CU.push({k,s,r});customCard()};
$('cuItems').onclick=e=>{const b=e.target.closest('[data-cudel]');if(b){CU.splice(+b.dataset.cudel,1);customCard()}};
$('cuSave').onclick=()=>{const n=$('cuN').value.trim().slice(0,40);if(!n||!CU.length)return;upd(()=>{S.custom=S.custom||[];S.custom.push({id:'c'+Date.now(),n,items:CU})});CU=[];$('cuN').value='';customCard()};
$('cuList').onclick=e=>{const g=e.target.closest('[data-cugo]'),d=e.target.closest('[data-cuw]');if(g)startWk('C:'+g.dataset.cugo);if(d)act('Trénink smazán',()=>{S.custom=S.custom.filter(w=>w.id!==d.dataset.cuw)})};
function itemFor(k,sets,rx){const x=parseRx(rx);return{n:EXG[k].n,sub:EXG[k].st[0],key:k,sets,...x,kg:KG_EX.has(k)&&x.u!=='s'}}

/* ================= PROGRAM 12 TÝDNŮ ================= */
const BLK=[null,{n:'Základ',r:[10,12],s:3,t:'3 série po 10–12 opakováních, technika a objem.'},{n:'Síla a objem',r:[8,10],s:4,t:'4 série po 8–10, váhy jdou nahoru.'},{n:'Síla',r:[5,8],s:4,t:'4 série po 5–8, těžší váhy, delší pauzy.'},{n:'Odlehčení',r:[10,10],s:2,t:'2 lehké série po 10, tělo nabírá sílu.'}];
function gymWeek(){if(!S.gymStart)return 1;return Math.max(1,Math.floor((D(TODAY)-D(S.gymStart))/864e5/7)+1)}
function gymBlock(){const w=((gymWeek()-1)%12)+1;return w<=4?1:w<=8?2:w<=11?3:4}
function sugKg(name,lo,hi,deload){const h=S.lift[name]||[],l=h[h.length-1];if(!l)return null;const e=l.sets?Math.max(...l.sets.map(s=>e1(s[0],s[1]))):e1(l.kg,l.r);
  let kg=e/(1+((lo+hi)/2)/30)*.97;if(deload)kg*=.8;return Math.max(0,Math.round(kg/2.5)*2.5)}
function progCard(){$('progCard').hidden=!S.gym;if(!S.gym)return;const b=gymBlock(),w=((gymWeek()-1)%12)+1;
  $('prog').innerHTML=`<div class="row" style="gap:4px;flex-wrap:nowrap">${[1,2,3,4].map(i=>`<div style="flex:${i===4?1:i===3?3:4};height:34px;border-radius:8px;display:grid;place-items:center;font:600 12px var(--mono);background:${i===b?'linear-gradient(135deg,var(--red),var(--red2))':'var(--soft)'};color:${i===b?'#fff':'var(--mut)'};border:1px solid var(--line)">${BLK[i].n}</div>`).join('')}</div>
   <p style="margin:10px 0 4px"><b>Týden ${w} z 12 · ${BLK[b].n}</b></p><p class="mut small" style="margin:0">${BLK[b].t} Aplikace ti u každého cviku spočítá doporučenou váhu z tvého posledního výkonu. Po 12. týdnu začne nový cyklus, silnější.</p>`}

/* ================= VÝKON NA KOLE: FTP, ZÓNY, INTERVALY ================= */
const CW=[{id:'z2',n:'Vytrvalost 60 min',d:'Klidná jízda v zóně 2, základ spalování tuků.',st:[[600,'Rozjetí',[50,65]],[2700,'Zóna 2',[65,75]],[300,'Vyjetí',[45,55]]]},
 {id:'ss',n:'Sweet spot 3× 10 min',d:'Nejlepší poměr únavy a zlepšení.',st:[[600,'Rozjetí',[50,65]],...[1,2,3].flatMap(i=>[[600,`Sweet spot ${i}/3`,[88,93]],[300,'Volně',[50,60]]]),[300,'Vyjetí',[45,55]]]},
 {id:'thr',n:'Práh 2× 15 min',d:'Zvedá FTP, tempo na hraně.',st:[[600,'Rozjetí',[50,65]],[900,'Práh 1/2',[95,100]],[300,'Volně',[50,60]],[900,'Práh 2/2',[95,100]],[300,'Vyjetí',[45,55]]]},
 {id:'vo2',n:'VO2max 5× 3 min',d:'Krátké tvrdé úseky, nejvyšší výkon.',st:[[600,'Rozjetí',[50,65]],...[1,2,3,4,5].flatMap(i=>[[180,`Ostře ${i}/5`,[110,120]],[180,'Volně',[45,55]]]),[300,'Vyjetí',[45,55]]]},
 {id:'test',n:'FTP test 20 min',d:'Jednou za 6–8 týdnů. Výsledek × 0,95 = FTP.',st:[[900,'Rozjetí',[50,70]],[300,'Ostře',[105,110]],[600,'Volně',[50,60]],[1200,'TEST: co nejvíc vydržíš',[100,110]],[600,'Vyjetí',[45,55]]]}];
const pctHr=p=>p<56?[0,81]:p<76?[81,89]:p<91?[90,93]:p<106?[94,102]:[103,106];
function tgtTxt(r){const ftp=S.ftp,lt=S.lthr;const w=ftp?`${Math.round(ftp*r[0]/100)}–${Math.round(ftp*r[1]/100)} W`:'';const h=lt?(()=>{const a=pctHr(r[0]),b=pctHr(r[1]);return`${Math.round(lt*a[0]/100)}–${Math.round(lt*b[1]/100)} tepů`})():'';return[w,h].filter(Boolean).join(' · ')||`${r[0]}–${r[1]} % FTP`}
function ftpCard(){const ftp=S.ftp,lt=S.lthr,rec=CW[[0,1,0,2,0,1,0,3][(week()-1)%8]];
  const Z=[['Z1 regenerace',0,55],['Z2 vytrvalost',56,75],['Z3 tempo',76,90],['Z4 práh',91,105],['Z5 VO2max',106,120]];
  $('ftp').innerHTML=`<div class="grid2"><label>FTP (W, s wattmetrem)<input id="ftpW" type="number" min="50" max="500" value="${ftp||''}" inputmode="numeric"></label><label>Tepovka na prahu (LTHR)<input id="ftpH" type="number" min="100" max="210" value="${lt||''}" inputmode="numeric"></label></div>
   <p class="mut small">Bez wattmetru: jeď 30 min co nejrychleji rovnoměrně, průměrná tepovka posledních 20 min je tvoje LTHR. S wattmetrem udělej FTP test níže.</p>
   ${ftp||lt?Z.map(z=>`<div class="ex"><span>${z[0]}</span><b class="num">${tgtTxt([z[1]||45,z[2]])}</b></div>`).join(''):''}
   <p style="margin:12px 0 4px"><b>Tréninky na trenažér</b> <span class="mut small">· tento týden doporučuju: ${rec.n}</span></p>
   ${CW.map(w=>`<div class="ex"><span><b>${w.n}</b><br><span class="mut small">${w.d} ${Math.round(w.st.reduce((a,s)=>a+s[0],0)/60)} min</span></span><button class="btn ${w===rec?'':'ghost'} sm" data-cw="${w.id}">Start</button></div>`).join('')}`;
  $('ftpW').onchange=()=>upd(()=>S.ftp=+$('ftpW').value||null);$('ftpH').onchange=()=>upd(()=>S.lthr=+$('ftpH').value||null)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cw]');if(!b)return;const w=CW.find(x=>x.id===b.dataset.cw);if(!w)return;const lf=lightF(TODAY);
  runSteps(w.st.map((s,i)=>({n:s[1],s:Math.round(s[0]*(s[2][0]>=88?1:lf)),ph:`${w.n} · ${tgtTxt(s[2])}`})),()=>{upd(()=>{S.rides.push({id:Date.now(),d:TODAY,a:'rotoped',min:Math.round(w.st.reduce((a,s)=>a+s[0],0)/60),km:0,kc:Math.round(rideKc('rotoped',w.st.reduce((a,s)=>a+s[0],0)/60,0))});S.done[TODAY]=true});say('Trénink hotový, výborně!')})});

/* ================= AI: jídelníček, ranní zpráva ================= */
$('apGo').onclick=async()=>{if(!SAMPLE)return;const out=$('apOut'),pref=$('apIn').value.trim().slice(0,600);out.innerHTML='<span class="spin"></span>AI skládá tvůj týden… (může to trvat i minutu)';$('apGo').disabled=true;
  const keys=Object.keys(I).filter(k=>k!=='protein').map(k=>`${k}=${I[k][0]}${I[k][5]?' (v kusech)':' (g)'}`).join(', ');
  try{const r=await SAMPLE.json(`Sestav 7denní jídelník pro hubnoucího muže (cíl asi ${baseK()} kcal a ${prot()} g bílkovin denně), ${activeSlots().length} jídel denně: ${activeSlots().map(i=>SLOTS[i]).join(', ')}.
Přání uživatele: """${pref||'bez zvláštních přání'}"""
Používej VÝHRADNĚ tyto suroviny (klíč=název): ${keys}.
Množství piš v gramech, u surovin v kusech počet kusů. Porce aplikace sama přepočítá na kalorický cíl, takže stačí rozumné poměry. Jídla střídej, česká kuchyně, jednoduché recepty.
Vrať JSON {"days":[{"meals":[{"slot":číslo z [${activeSlots().join(',')}],"name":"název","items":{"klíč":množství},"min":minut přípravy,"recipe":"postup 1–2 věty"}]}]} se 7 dny.`,{modelTier:'default',cache:false});
    const days=(r&&Array.isArray(r.days)?r.days:[]).slice(0,7).map(d=>({meals:(Array.isArray(d.meals)?d.meals:[]).map(m=>{const it={};for(const k in (m.items||{}))if(I[k]&&+m.items[k]>0)it[k]=Math.min(I[k][5]?6:600,+m.items[k]);
      return{slot:+m.slot,name:String(m.name||'Jídlo').slice(0,60),items:it,min:Math.min(120,+m.min||15),recipe:String(m.recipe||'').slice(0,300)}}).filter(m=>Object.keys(m.items).length&&activeSlots().includes(m.slot))}));
    if(days.filter(d=>d.meals.length).length<5)throw{code:'bad'};
    upd(()=>{S.aiPlan={start:TODAY,days};S.aiOn=true});out.innerHTML='<p class="mut small">Hotovo! Jídelníček výše teď ukazuje plán od AI na 7 dní, včetně cen a nákupu.</p>'}
  catch(e){out.textContent=e&&e.code==='bad'?'AI vrátila neúplný plán, zkus to prosím znovu.':aiErr(e)}$('apGo').disabled=false};
$('apOn').onclick=()=>upd(()=>S.aiOn=!S.aiOn);$('apDel').onclick=()=>act('AI jídelníček smazán',()=>{S.aiPlan=null});
function aiPlanCard(){const has=!!(S.aiPlan&&S.aiPlan.days);$('apOn').hidden=$('apDel').hidden=!has;if(has){const end=addDays(6,S.aiPlan.start);$('apOn').textContent=S.aiOn?'✓ Používám AI jídelníček':'Používat AI jídelníček';$('apOn').classList.toggle('on',!!S.aiOn);
  if(end<TODAY)$('apOut').innerHTML='<p class="mut small">Plán od AI už skončil, nech si sestavit nový týden.</p>'}}
function aiMeal(d,si){if(!S.aiOn||!S.aiPlan||!S.aiPlan.days)return null;const i=Math.round((D(d)-D(S.aiPlan.start))/864e5);if(i<0||i>6)return null;
  const m=(S.aiPlan.days[i]||{meals:[]}).meals.find(x=>x.slot===si);return m?[m.name,m.items,'k',m.min,m.recipe||'Postup podle AI.']:null}
$('mornGo').onclick=async()=>{if(!SAMPLE)return;const out=$('mornOut');out.innerHTML='<span class="spin"></span>Trenér píše…';$('mornGo').disabled=true;
  try{const r=readiness(TODAY);const {text}=await SAMPLE(RULES()+`\n\nÚKOL: Napiš ranní zprávu na dnešek (${DLONG[wdOf(TODAY)]}). Max 90 slov, 3 krátké body s pomlčkou: 1) trénink dne (${sesTitle(planFor(TODAY),TODAY)}, připravenost ${r??'nezadána'} %), 2) jídlo dne (cíl ${target(TODAY)} kcal, ${prot()} g bílkovin, oběd: ${(dayMenu(TODAY).meals.find(m=>m.si===2)||{n:'-'}).n}), 3) jedna věc, na kterou si dnes dát pozor podle včerejška. Na konec jedna krátká motivační věta.`,{modelTier:'default',cache:false,onText:({text})=>{out.textContent=text}});
    out.textContent=text;upd(()=>{S.morning=S.morning||{};S.morning[TODAY]=text.slice(0,1500)})}
  catch(e){out.textContent=(e&&e.text)||aiErr(e)}$('mornGo').disabled=false};
function mornCard(){const t=S.morning&&S.morning[TODAY];if(t&&!$('mornOut').textContent)$('mornOut').textContent=t;$('mornGo').hidden=!!t}

