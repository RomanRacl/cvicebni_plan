// Lehčí na kole — navigace a start aplikace
/* ---------- váha, navigace, start ---------- */
$('qwForm').onsubmit=e=>{e.preventDefault();const v=parseFloat(String($('qwIn').value).replace(',','.'));if(!(v>40&&v<250))return;
  act(`Zapsáno ${f1(v)} kg`,()=>{S.log=S.log.filter(x=>x.d!==TODAY);S.log.push({d:TODAY,kg:v})});$('qwIn').value=''};
function movePill(){const b=document.querySelector('nav button[aria-selected=true]'),p=$('pill');if(!b||!p)return;p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px'}
window.addEventListener('resize',movePill);
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;CUR=b.dataset.t;setTimeout(movePill,0);$('dash').hidden=b.dataset.t!=='dnes';
  document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-selected',x===b));
  document.querySelectorAll('main section').forEach(x=>x.hidden=x.id!==b.dataset.t);all();window.scrollTo({top:0})};
function prune(){const lim=addDays(-14);for(const k in S.sw)if(k.slice(0,10)<lim)delete S.sw[k];for(const k in S.rain)if(k<lim)delete S.rain[k]}
let CUR='dnes';
function renderTab(t){if(t==='dnes'){alerts();todayCard();foodToday();dayPlan()}else if(t==='jidlo')menu();else if(t==='trenink'){plan();wxCard()}else if(t==='pokrok'){progress();ruleReview()}else if(t==='vic'){more();icsCard();acctCard()}}
function all(){memoReset();prune();applyTheme();hero();renderTab(CUR);checkBadges()}
all();movePill();wxLoad();if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});setTimeout(()=>bkAuto(false),4000);setTimeout(()=>{$('splash').classList.add('out');if(!S.onb){OB=0;$('onb').hidden=false;onb()}},650);
new ResizeObserver(()=>hero()).observe($('route'));
const ro2=new ResizeObserver(()=>{if(!$('pokrok').hidden)progress()});ro2.observe($('wChart'));

(async()=>{try{if(!window.claude||!claude.use)return;
  const tm=()=>new Promise(r=>setTimeout(()=>r(null),10000));
  const db=await Promise.race([claude.use('db'),tm()]),u=await Promise.race([claude.use('user'),tm()]);
  if(!db||!u)return;const id=await u.id();if(!id)return;
  ref=db.collection('data/users/'+id).doc('stav');
  ARCH_COL=db.collection('data/users/'+id);
  const snap=await ref.get();const v=snap&&(typeof snap.data==='function'?snap.data():snap);
  let ad=[];try{ad=(await ARCH_COL.get()).docs}catch(e){}
  if(v&&Array.isArray(v.log)&&v.log.length){S=Object.assign(defaults(),window.mergeState?mergeState(S,v):v);archMerge(ad);if(!S.thm2){S.theme='dark';S.thm2=1;save()}try{localStorage.setItem('lehci',JSON.stringify(S))}catch(e){}all()}else save();
  $('saveTxt').textContent='Data se ukládají k tvému účtu, uvidíš je i na jiném zařízení.';window.__cloud=true;
  try{ref.onSnapshot&&ref.onSnapshot(s=>{const r=s&&(typeof s.data==='function'?s.data():s);if(window.onRemote)onRemote(r)},()=>{})}catch(e){}}catch(e){}})();
