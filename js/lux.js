/* Lehčí na kole – styl Noir: celá aplikace ve stylu úvodní obrazovky (tmavá, Archivo, skleněná tlačítka)
   a záhlaví každé záložky s videem a obřím nápisem. */
(()=>{'use strict';
const {el}=window.PX;const H=document.documentElement;
const V='https://assets.mixkit.co/videos/';
const SEC={dnes:['DNES','44340'],jidlo:['JÍDLO','49231'],trenink:['TRÉNINK','52091'],pokrok:['POKROK','32813'],vic:['PROFIL','34548']};
const noir=()=>UI.style!=='klasik';
function applyStyle(){H.toggleAttribute('data-noir',noir());if(noir())H.setAttribute('data-theme','dark');else try{applyTheme()}catch(e){}}
try{const o=applyTheme;applyTheme=function(){const r=o.apply(this,arguments);if(noir())H.setAttribute('data-theme','dark');return r}}catch(e){}
applyStyle();
const vidOn=()=>noir()&&UI.lvid!==0&&!(navigator.connection&&navigator.connection.saveData);
function sub(id){try{if(id==='dnes'){const p=planFor(TODAY);return[DNAME(TODAY),`${sesTitle(p,TODAY)} · ${kc(Math.max(0,target(TODAY)-eaten(TODAY).kc))} kcal zbývá`]}
  if(id==='jidlo')return['Jídelníček',`cíl ${kc(target(TODAY))} kcal · ${prot()} g bílkovin denně`];
  if(id==='trenink'){const m=monday(TODAY),d=Array.from({length:7},(_,i)=>addDays(i,m));const pl=d.filter(isTrain).length,dn=d.filter(x=>x<=TODAY&&trainedOn(x)).length,km=S.rides.filter(r=>r.d>=m).reduce((a,r)=>a+(r.km||0),0);return[`${week()}. týden`,`${dn} z ${pl} tréninků · ${f1(km)} km tento týden`]}
  if(id==='pokrok'){const t=trendW(),l=S.start-t;const e=window.etaShort?etaShort():'';return['Tvoje cesta',`${l>=0?'−':'+'}${f1(Math.abs(l))} kg od startu · trend ${f1(t)} kg${e?' · '+e:' · cíl '+f1(S.goal)+' kg'}`]}
  return['Nastavení','profil, vzhled, zálohy a připomínky']}catch(e){return['','']}}
const play=v=>{try{const p=v.play();p&&p.catch&&p.catch(()=>{})}catch(e){}};
let dog=null;
function banner(id){const s=id==='dnes'&&document.getElementById('dash')||document.getElementById(id);if(!s)return;let b=document.getElementById('sh-'+id);const[t]=SEC[id];
  if(!noir()){b&&b.remove();return}
  if(!b){b=el(`<div class="shero" id="sh-${id}"><div class="shero-v" aria-hidden="true"></div><div class="shero-ov" aria-hidden="true"></div><div class="shero-c"><span class="shero-k"></span><h1 class="shero-big">${t}</h1><p class="shero-s"></p></div></div>`);}
  if(s.firstElementChild!==b)s.prepend(b);const[k,line]=sub(id);b.querySelector('.shero-k').textContent=k;b.querySelector('.shero-s').textContent=line}
function videos(){const cur=(document.querySelector('nav button[aria-selected=true]')||{dataset:{}}).dataset.t;
  Object.keys(SEC).forEach(id=>{const b=document.getElementById('sh-'+id);if(!b)return;const box=b.querySelector('.shero-v');let v=box.querySelector('video');
    if(id===cur&&vidOn()){if(!v){const q=innerWidth<760?'360':'720';v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'auto'});v.setAttribute('muted','');v.setAttribute('playsinline','');v.src=`${V}${SEC[id][1]}/${SEC[id][1]}-${q}.mp4`;
        v.addEventListener('error',()=>{if(!v.dataset.f){v.dataset.f=1;v.src=`${V}${SEC[id][1]}/${SEC[id][1]}-360.mp4`}});['pause','ended','loadedmetadata','canplay'].forEach(t=>v.addEventListener(t,()=>{if(v.isConnected&&!document.hidden&&b.offsetParent!==null)play(v)}));
        v.addEventListener('playing',()=>box.classList.add('on'));box.appendChild(v)}play(v)}
    else if(v){try{v.pause()}catch(e){}if(id!==cur){v.removeAttribute('src');v.load();v.remove();box.classList.remove('on')}}});
  clearInterval(dog);dog=setInterval(()=>{const v=[...document.querySelectorAll('.shero video')].find(x=>x.offsetParent!==null);if(v&&v.paused&&!document.hidden)play(v)},1000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){const v=[...document.querySelectorAll('.shero video')].find(x=>x.offsetParent!==null);v&&play(v)}});
function all2(){applyStyle();Object.keys(SEC).forEach(banner);videos();prefs()}
function prefs(){const c=document.getElementById('prefCard');if(!c||c.querySelector('#styleSeg2'))return;const a=c.querySelector('.plbl');if(!a)return;
  a.insertAdjacentHTML('beforebegin','<div class="plbl">Styl aplikace</div><div class="seg seg-sm" id="styleSeg2"><button data-v="noir">Noir (jako úvod)</button><button data-v="klasik">Klasický</button></div><div class="tgl" style="margin-top:8px"><label><input type="checkbox" id="pLvid"> Videa v záhlaví záložek</label></div><p class="mut small" id="noirHint"></p>');
  const sync=()=>{c.querySelectorAll('#styleSeg2 button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===(UI.style||'noir'))));c.querySelector('#pLvid').checked=UI.lvid!==0;c.querySelector('#noirHint').textContent=noir()?'Noir je vždy tmavý. Světlý režim funguje se stylem Klasický.':''};sync();
  c.querySelector('#styleSeg2').onclick=e=>{const b=e.target.closest('button');if(!b)return;UI.style=b.dataset.v;saveUI();applyStyle();all2();sync();try{progress()}catch(_){}};
  c.querySelector('#pLvid').onchange=e=>{UI.lvid=e.target.checked?1:0;saveUI();videos()}}
window.PX.after(all2);
document.addEventListener('click',e=>{if(e.target.closest('nav button[data-t]'))setTimeout(()=>{Object.keys(SEC).forEach(banner);videos()},80)});
const boot=()=>setTimeout(all2,50);document.readyState==='loading'?addEventListener('DOMContentLoaded',boot):boot();
})();
