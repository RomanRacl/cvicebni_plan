/* Lehčí na kole – trasy: záznam jízdy přes GPS, mapa, import GPX/TCX/FIT a exportu ze Stravy,
   oblíbené trasy, hodnocení náročnosti (RPE) a únava, přesun tréninků tažením. */
(()=>{'use strict';
const {$$,el,RM,card,vib,empty}=window.PX;
const R2=Math.PI/180;
const hav=(a,b)=>{const dLa=(b[0]-a[0])*R2,dLo=(b[1]-a[1])*R2,x=Math.sin(dLa/2)**2+Math.cos(a[0]*R2)*Math.cos(b[0]*R2)*Math.sin(dLo/2)**2;return 12742000*Math.asin(Math.sqrt(x))};
const fmtT=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
/* --- kódování trasy (Google polyline, přesnost 5) --- */
function enc(pts){let o='',pl=0,pn=0;const e=v=>{v=v<0?~(v<<1):v<<1;let s='';while(v>=32){s+=String.fromCharCode((32|(v&31))+63);v>>=5}return s+String.fromCharCode(v+63)};
  for(const p of pts){const la=Math.round(p[0]*1e5),lo=Math.round(p[1]*1e5);o+=e(la-pl)+e(lo-pn);pl=la;pn=lo}return o}
function dec(s){const out=[];let i=0,la=0,lo=0;const d=()=>{let r=0,sh=0,b;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5}while(b>=32);return r&1?~(r>>1):r>>1};
  while(i<(s||'').length){la+=d();lo+=d();out.push([la/1e5,lo/1e5])}return out}
function thin(P,maxN=1500){let step=6,out;do{out=[P[0]];for(let i=1;i<P.length;i++){if(hav(out[out.length-1],P[i])>=step)out.push(P[i])}if(out[out.length-1]!==P[P.length-1])out.push(P[P.length-1]);step*=1.6}while(out.length>maxN);return out}
function stats(P){let km=0,up=0,dn=0,le=null;for(let i=1;i<P.length;i++)km+=hav(P[i-1],P[i]);
  const E=P.map(p=>p[2]).filter(v=>v!=null&&isFinite(v));if(E.length>2){let s=E[0];for(const v of E){const sm=s+(v-s)*.3;if(sm-s>0)up+=sm-s;else dn+=s-sm;s=sm}}return{km:km/1000,up:Math.round(up),dn:Math.round(dn)}}
window.TRK={enc,dec,hav,thin,stats};

/* --- mapa z dlaždic OpenStreetMap + čára trasy (bez knihoven) --- */
function mapView(box,P,o={}){const W=box.clientWidth||320,Hh=box.clientHeight||220;box.classList.add('mapv');
  if(!P||!P.length){box.innerHTML=`<div class="map-empty">${o.wait||'Čekám na polohu…'}</div>`;return}
  const px=(la,lo,z)=>{const n=256*2**z,s=Math.sin(la*R2);return[(lo+180)/360*n,(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n]};
  let la0=90,la1=-90,lo0=180,lo1=-180;P.forEach(p=>{la0=Math.min(la0,p[0]);la1=Math.max(la1,p[0]);lo0=Math.min(lo0,p[1]);lo1=Math.max(lo1,p[1])});
  let z=17;for(;z>3;z--){const a=px(la1,lo0,z),b=px(la0,lo1,z);if(b[0]-a[0]<W-36&&b[1]-a[1]<Hh-36)break}if(P.length===1)z=16;
  const c=px((la0+la1)/2,(lo0+lo1)/2,z),ox=c[0]-W/2,oy=c[1]-Hh/2;
  let tiles='';if(o.tiles!==false){const x0=Math.floor(ox/256),x1=Math.floor((ox+W)/256),y0=Math.floor(oy/256),y1=Math.floor((oy+Hh)/256),N=2**z;
    for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){if(y<0||y>=N)continue;const xx=((x%N)+N)%N;tiles+=`<img alt="" draggable="false" loading="lazy" src="https://tile.openstreetmap.org/${z}/${xx}/${y}.png" style="left:${(x*256-ox).toFixed(0)}px;top:${(y*256-oy).toFixed(0)}px">`}}
  const pts=P.map(p=>{const q=px(p[0],p[1],z);return[(q[0]-ox).toFixed(1),(q[1]-oy).toFixed(1)]});
  const d='M'+pts.map(q=>q.join(' ')).join('L'),s=pts[0],e=pts[pts.length-1];
  box.innerHTML=`<div class="tiles">${tiles}</div><svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true"><path d="${d}" class="rt-sh"/><path d="${d}" class="rt"/>${P.length>1?`<circle cx="${s[0]}" cy="${s[1]}" r="6" class="rt-s"/>`:''}<circle cx="${e[0]}" cy="${e[1]}" r="${o.live?8:6}" class="rt-e ${o.live?'live':''}"/></svg><span class="attr">© OpenStreetMap</span>`;
  const im=box.querySelectorAll('img');let bad=0;im.forEach(i=>i.onerror=()=>{if(++bad>=Math.min(2,im.length))box.classList.add('notile')});if(!im.length)box.classList.add('notile')}
function elevSvg(P,W=600,Hh=90){const E=[];let km=0;for(let i=0;i<P.length;i++){if(i)km+=hav(P[i-1],P[i])/1000;if(P[i][2]!=null)E.push([km,P[i][2]])}if(E.length<3)return'';
  const mx=Math.max(...E.map(x=>x[1])),mn=Math.min(...E.map(x=>x[1])),K=E[E.length-1][0]||1,X=k=>k/K*W,Y=v=>Hh-6-(Hh-16)*(v-mn)/Math.max(10,mx-mn);
  const d=E.map((x,i)=>(i?'L':'M')+X(x[0]).toFixed(1)+' '+Y(x[1]).toFixed(1)).join('');
  return`<svg class="elev" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" aria-label="Výškový profil ${Math.round(mn)}–${Math.round(mx)} m"><path d="${d}L${W} ${Hh}L0 ${Hh}Z" class="ef"/><path d="${d}" class="el"/><text x="4" y="12">${Math.round(mx)} m</text><text x="4" y="${Hh-2}">${Math.round(mn)} m</text></svg>`}
window.mapView=mapView;

/* ===== 9: záznam jízdy přes GPS ===== */
const ACTS=[['kolo','Kolo'],['brusle','Brusle'],['chuze','Chůze'],['beh','Běh']];
let REC=null,wid=null,tick=null,wl=null,lastSave=0;
const recLoad=()=>{try{return JSON.parse(localStorage.getItem('lehci-trk')||'null')}catch(e){return null}};
const recStore=(f)=>{if(!REC)return;const n=Date.now();if(!f&&n-lastSave<5000)return;lastSave=n;try{localStorage.setItem('lehci-trk',JSON.stringify(REC))}catch(e){}};
async function lock(){try{if('wakeLock' in navigator&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(REC&&REC.on&&document.visibilityState==='visible')lock()});
function gpsOpen(){if(document.getElementById('gps'))return;const saved=recLoad();
  const o=el(`<div class="gps" id="gps" role="dialog" aria-modal="true" aria-label="Záznam jízdy"><header><button class="pm-x" id="gpsX" aria-label="Zavřít">×</button><b>Záznam jízdy</b><span class="gps-st" id="gpsSt">GPS vypnuto</span></header>
   <div class="gps-map" id="gpsMap"></div>
   <div class="gps-g"><div><span>Čas</span><b id="gT">0:00</b></div><div><span>Vzdálenost</span><b id="gD">0,00<small> km</small></b></div><div><span>Rychlost</span><b id="gV">0,0<small> km/h</small></b></div><div><span>Průměr</span><b id="gA">0,0<small> km/h</small></b></div><div><span>Stoupání</span><b id="gU">0<small> m</small></b></div><div><span>Kalorie</span><b id="gK">0</b></div></div>
   <div class="seg seg-sm" id="gpsAct">${ACTS.map(([k,n])=>`<button data-a="${k}">${n}</button>`).join('')}</div>
   <div class="gps-b"><button class="btn" id="gpsGo">Start</button><button class="btn ghost" id="gpsPause" hidden>Pauza</button><button class="btn ghost" id="gpsEnd" hidden>Uložit</button></div>
   <p class="mut small" id="gpsHint">Během záznamu nech displej rozsvícený – aplikace ho drží zapnutý. Po zhasnutí telefon polohu do prohlížeče neposílá.</p></div>`);
  document.body.appendChild(o);document.documentElement.classList.add('pm-lock');
  if(saved&&saved.pts&&saved.pts.length&&!REC){REC=saved;REC.on=false;REC.pause=true;notify('Obnoven nedokončený záznam – pokračuj nebo ho ulož.','info')}
  const A=()=>REC?REC.a:(UI.gpsA||'kolo');const segU=()=>$$('#gpsAct button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a===A())));segU();
  o.querySelector('#gpsAct').onclick=e=>{const b=e.target.closest('button');if(!b)return;UI.gpsA=b.dataset.a;saveUI();if(REC)REC.a=b.dataset.a;segU();draw()};
  o.querySelector('#gpsX').onclick=()=>{if(REC&&REC.on&&!confirmClose())return;gpsClose()};
  o.querySelector('#gpsGo').onclick=()=>{if(!REC){REC={a:A(),t0:Date.now(),mv:0,el:0,pts:[],on:true,pause:false,last:null};window.BT&&BT.start()}else{REC.on=true;REC.pause=false;REC.last=Date.now()}start()};
  o.querySelector('#gpsPause').onclick=()=>{REC.pause=!REC.pause;if(!REC.pause)REC.last=Date.now();draw();recStore(1)};
  o.querySelector('#gpsEnd').onclick=finish;draw();if(!REM)try{o.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(e){}}
const REM=RM();const confirmClose=()=>{notify('Záznam běží dál na pozadí okna. Ukonči ho tlačítkem Uložit.','info');return true};
function gpsClose(){const o=document.getElementById('gps');o&&o.remove();document.documentElement.classList.remove('pm-lock')}
window.gpsOpen=gpsOpen;
function start(){if(!('geolocation' in navigator)){notify('Tento prohlížeč neumí zjistit polohu.','err');return}lock();
  if(wid==null)wid=navigator.geolocation.watchPosition(onPos,err=>{const st=document.getElementById('gpsSt');if(st)st.textContent=err.code===1?'Poloha zakázána':'Hledám signál…';if(err.code===1)notify('Povol přístup k poloze v nastavení prohlížeče.','err')},{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
  clearInterval(tick);tick=setInterval(()=>{if(REC&&REC.on&&!REC.pause){const n=Date.now();REC.mv+=n-(REC.last||n);REC.last=n}draw()},1000);REC.last=Date.now();draw()}
function onPos(p){if(!REC||!REC.on)return;const c=p.coords,st=document.getElementById('gpsSt');if(st)st.textContent=`GPS ±${Math.round(c.accuracy)} m`;
  if(REC.pause||c.accuracy>40)return;const q=[+c.latitude.toFixed(6),+c.longitude.toFixed(6),c.altitude!=null?Math.round(c.altitude*10)/10:null,p.timestamp];const L=REC.pts[REC.pts.length-1];
  if(L){const d=hav(L,q),dt=(q[3]-L[3])/1000;if(d<4)return;if(dt>0&&d/dt>25)return;REC.v=c.speed!=null&&c.speed>=0?c.speed*3.6:dt>0?d/dt*3.6:0}REC.pts.push(q);recStore();draw(true)}
let mapT=0;
function draw(m){if(!REC){$$('#gpsGo').forEach(b=>{b.hidden=false;b.textContent='Start'});return}const s=stats(REC.pts),t=REC.mv/1000,v=REC.pause?0:(REC.v||0);
  const g=id=>document.getElementById(id);if(!g('gT'))return;g('gT').textContent=fmtT(t);g('gD').innerHTML=s.km.toLocaleString('cs-CZ',{minimumFractionDigits:2,maximumFractionDigits:2})+'<small> km</small>';
  g('gV').innerHTML=f1(v)+'<small> km/h</small>';g('gA').innerHTML=f1(t>0?s.km/(t/3600):0)+'<small> km/h</small>';g('gU').innerHTML=s.up+'<small> m</small>';g('gK').textContent=kc(rideKc(REC.a,t/60,s.km));
  g('gpsGo').hidden=REC.on;g('gpsGo').textContent='Pokračovat';g('gpsPause').hidden=!REC.on;g('gpsPause').textContent=REC.pause?'Pokračovat':'Pauza';g('gpsEnd').hidden=!REC.pts.length&&!REC.mv;
  g('gps').classList.toggle('paused',!!REC.pause);const n=Date.now();if(m||n-mapT>8000){mapT=n;mapView(g('gpsMap'),REC.pts.map(p=>[p[0],p[1]]),{live:REC.on&&!REC.pause})}}
function finish(){const P=REC.pts,s=stats(P),min=Math.max(1,Math.round(REC.mv/60000)),d=TODAY,id=Date.now();
  if(wid!=null){navigator.geolocation.clearWatch(wid);wid=null}clearInterval(tick);try{wl&&wl.release()}catch(e){}wl=null;
  const T=P.length>1?thin(P):P,r={id,d,a:REC.a,min,km:Math.round(s.km*100)/100,kc:Math.round(rideKc(REC.a,min,s.km)),up:s.up,src:'gps'};{const h=window.BT&&BT.stats&&BT.stats();if(h)Object.assign(r,h)}
  if(T.length>1){r.trk=enc(T);if(T.some(p=>p[2]!=null))r.ele=T.map(p=>p[2]==null?'':Math.round(p[2])).join(',')}
  REC=null;try{localStorage.removeItem('lehci-trk')}catch(e){}gpsClose();upd(()=>{S.rides.push(r);S.done[d]=true});notify(`Uloženo: ${f1(r.km)} km za ${min} min`);setTimeout(()=>rpeAsk(r.id),400)}
const ptsOf=r=>{const P=dec(r.trk||'');if(r.ele){const E=r.ele.split(',');P.forEach((p,i)=>{const v=E[i];p[2]=v===''||v==null?null:+v})}return P};
window.ptsOf=ptsOf;

/* --- detail jízdy s mapou --- */
function rideModal(id){const r=S.rides.find(x=>String(x.id)===String(id));if(!r)return;const P=ptsOf(r),sp=r.km&&r.min?r.km/(r.min/60):0;
  const m=modal({title:`${ANAME[r.a]||r.a} · ${DNAME(r.d)}`,wide:true,body:`<div class="pstat"><div><b>${f1(r.km||0)} km</b><span>vzdálenost</span></div><div><b>${fmtT(r.min*60)}</b><span>čas</span></div><div><b>${f1(sp)} km/h</b><span>průměr</span></div><div><b>${r.up||0} m</b><span>stoupání</span></div><div><b>${kc(r.kc)}</b><span>kcal</span></div>${r.rpe?`<div><b>${r.rpe}/10</b><span>náročnost</span></div>`:''}</div>
    ${P.length>1?`<div class="mapbox" id="rdMap"></div>${elevSvg(P)}`:'<p class="mut">Tato aktivita nemá zaznamenanou trasu.</p>'}`,
    actions:[...(P.length>1?[{label:'Uložit jako oblíbenou trasu',fn:()=>{routeSave(r);return false}},{label:'Stáhnout GPX',ghost:true,fn:()=>{dl(`jizda-${r.d}.gpx`,gpx(P,`${ANAME[r.a]} ${r.d}`));return false}}]:[]),{label:'Zavřít',ghost:true}]});
  if(P.length>1)requestAnimationFrame(()=>mapView(document.getElementById('rdMap'),P))}
function gpx(P,n){return`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Lehčí na kole" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(n)}</name><trkseg>${P.map(p=>`<trkpt lat="${p[0]}" lon="${p[1]}">${p[2]!=null?`<ele>${p[2]}</ele>`:''}</trkpt>`).join('')}</trkseg></trk></gpx>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rmap]');if(b)rideModal(b.dataset.rmap)});
function ridesDecor(){const box=document.getElementById('rides');if(!box)return;$$('.ex.swp',box).forEach(row=>{if(row.querySelector('[data-rmap]'))return;const x=row.querySelector('[data-rdel],[data-del],.x');const id=x&&(x.dataset.rdel||x.dataset.del||x.dataset.id);if(!id)return;
  const r=S.rides.find(q=>String(q.id)===String(id));if(!r)return;const b=el(`<button class="btn ghost sm" data-rmap="${r.id}">${r.trk?'Mapa':'Detail'}</button>`);x.before(b);if(r.rpe){const t=el(`<span class="tag rpe" title="Náročnost">RPE ${r.rpe}</span>`);b.before(t)}})}

/* ===== 10: import GPX / TCX / FIT / Strava CSV ===== */
function parseXML(txt){const x=new DOMParser().parseFromString(txt,'application/xml');const out=[];const tag=(n,t)=>n.getElementsByTagNameNS('*',t);
  if(tag(x,'gpx').length){[...tag(x,'trk'),...tag(x,'rte')].forEach(t=>{const pts=[...tag(t,'trkpt'),...tag(t,'rtept')].map(p=>{const e=tag(p,'ele')[0],ti=tag(p,'time')[0];return[+p.getAttribute('lat'),+p.getAttribute('lon'),e?+e.textContent:null,ti?Date.parse(ti.textContent):null]}).filter(p=>isFinite(p[0])&&isFinite(p[1]));
    const ty=(tag(t,'type')[0]||{}).textContent||'';if(pts.length>1)out.push({name:(tag(t,'name')[0]||{}).textContent||'Trasa',type:ty,pts})})}
  else if(tag(x,'TrainingCenterDatabase').length){[...tag(x,'Activity')].forEach(a=>{const pts=[...tag(a,'Trackpoint')].map(p=>{const la=tag(p,'LatitudeDegrees')[0],lo=tag(p,'LongitudeDegrees')[0],e=tag(p,'AltitudeMeters')[0],ti=tag(p,'Time')[0];return la&&lo?[+la.textContent,+lo.textContent,e?+e.textContent:null,ti?Date.parse(ti.textContent):null]:null}).filter(Boolean);
    let sec=0,m=0;[...tag(a,'Lap')].forEach(l=>{const t=tag(l,'TotalTimeSeconds')[0],d=tag(l,'DistanceMeters')[0];sec+=t?+t.textContent:0;m+=d?+d.textContent:0});
    out.push({name:'Aktivita',type:a.getAttribute('Sport')||'',pts,sec,dist:m/1000,start:Date.parse((tag(a,'Id')[0]||{}).textContent||'')})})}
  return out.map(fin)}
function parseFIT(buf){const v=new DataView(buf),hs=v.getUint8(0);if(String.fromCharCode(v.getUint8(8),v.getUint8(9),v.getUint8(10),v.getUint8(11))!=='.FIT')throw new Error('Není FIT');
  const end=Math.min(buf.byteLength,hs+v.getUint32(4,true));let o=hs,lastTs=0;const defs={},pts=[];const ses={};const EPOCH=631065600;
  const rd=(off,size,base,le)=>{const b=base&0x1f;try{if(b===1)return v.getInt8(off);if(b===0||b===2||b===10||b===13)return size===1?v.getUint8(off):null;if(b===3&&size===2){const x=v.getInt16(off,le);return x===0x7fff?null:x}
    if((b===4||b===11)&&size===2){const x=v.getUint16(off,le);return x===0xffff?null:x}if(b===5&&size===4){const x=v.getInt32(off,le);return x===0x7fffffff?null:x}if((b===6||b===12)&&size===4){const x=v.getUint32(off,le);return x===0xffffffff?null:x}
    if(b===8&&size===4)return v.getFloat32(off,le)}catch(e){}return null};
  while(o<end){const h=v.getUint8(o++);
    if(h&0x80){const loc=(h>>5)&3,off=h&0x1f,d=defs[loc];if(!d)break;let ts=(lastTs&~0x1f)+off;if(off<(lastTs&0x1f))ts+=0x20;lastTs=ts;const f=read(d);f[253]=ts;use(d,f)}
    else if(h&0x40){const loc=h&0x0f,dev=h&0x20;o++;const le=v.getUint8(o++)===0,gl=v.getUint16(o,le);o+=2;const n=v.getUint8(o++),F=[];for(let i=0;i<n;i++){F.push([v.getUint8(o),v.getUint8(o+1),v.getUint8(o+2)]);o+=3}
      let ds=0;if(dev){const nd=v.getUint8(o++);for(let i=0;i<nd;i++){ds+=v.getUint8(o+1);o+=3}}defs[loc]={gl,le,F,ds}}
    else{const d=defs[h&0x0f];if(!d)break;const f=read(d);if(f[253]!=null)lastTs=f[253];use(d,f)}}
  function read(d){const f={};for(const[n,sz,b]of d.F){f[n]=rd(o,sz,b,d.le);o+=sz}o+=d.ds;return f}
  function use(d,f){if(d.gl===20){if(f[0]!=null&&f[1]!=null){const alt=f[78]!=null?f[78]/5-500:f[2]!=null?f[2]/5-500:null;pts.push([f[0]*180/2147483648,f[1]*180/2147483648,alt!=null?Math.round(alt*10)/10:null,f[253]!=null?(f[253]+EPOCH)*1000:null])}}
    else if(d.gl===18){if(f[5]!=null)ses.sport=f[5];if(f[7]!=null)ses.sec=f[7]/1000;if(f[9]!=null)ses.dist=f[9]/100000;if(f[2]!=null)ses.start=(f[2]+EPOCH)*1000}}
  const SP={1:'running',2:'cycling',11:'walking',30:'inline_skating',17:'hiking',10:'training'};return[fin({name:'Aktivita z hodinek',type:SP[ses.sport]||'',pts,sec:ses.sec,dist:ses.dist,start:ses.start})]}
function guessA(t,kmh){t=(t||'').toLowerCase();if(/inline|skat|brusl/.test(t)&&!/ice/.test(t))return'brusle';if(/ice/.test(t))return'led';if(/virtual|indoor|spin|rotoped/.test(t))return'rotoped';if(/cycl|bik|ride|kolo|biking/.test(t))return'kolo';if(/run|běh|beh/.test(t))return'beh';if(/walk|hik|chůz|chuz/.test(t))return'chuze';if(/weight|strength/.test(t))return'sila';
  return kmh>15?'kolo':kmh>9?'brusle':kmh>6.5?'beh':'chuze'}
function fin(a){const P=a.pts||[];const s=P.length>1?stats(P):{km:a.dist||0,up:0};const ts=P.map(p=>p[3]).filter(Boolean);const t0=a.start||ts[0]||Date.now();
  const sec=a.sec||(ts.length>1?(ts[ts.length-1]-ts[0])/1000:0);const km=a.dist||s.km;const d=new Date(t0);const day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  return{name:a.name,d:day,min:Math.max(1,Math.round(sec/60)),km:Math.round(km*100)/100,up:s.up||0,a:guessA(a.type,sec?km/(sec/3600):0),pts:P}}
function parseStravaCSV(txt){const rows=csvRows(txt);if(rows.length<2)return[];const h=rows[0].map(x=>x.trim().toLowerCase());const ix=n=>h.indexOf(n);
  const iD=ix('activity date'),iT=ix('activity type'),iE=ix('elapsed time'),iM=ix('moving time'),iK=ix('distance'),iN=ix('activity name');if(iD<0||iT<0)return null;
  return rows.slice(1).filter(r=>r.length>3).map(r=>{const t=Date.parse(r[iD]);const d=new Date(isFinite(t)?t:Date.now());const sec=+(r[iM]||r[iE]||0)||+r[iE]||0;let km=parseFloat(String(r[iK]||'0').replace(',','.'))||0;if(km>1000)km/=1000;
    return{name:r[iN]||'Strava',d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),min:Math.max(1,Math.round(sec/60)),km:Math.round(km*100)/100,up:0,a:guessA(r[iT],sec?km/(sec/3600):0),pts:[]}})}
function csvRows(t){const out=[];let row=[],cur='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}else if(c==='"')q=true;else if(c===','||c===';'&&!t.slice(0,200).includes(',')){row.push(cur);cur=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(cur);out.push(row);row=[];cur=''}else cur+=c}if(cur||row.length){row.push(cur);out.push(row)}return out}
window.csvRows=csvRows;
async function importFiles(files){const acts=[];for(const f of files){try{const n=f.name.toLowerCase();
    if(n.endsWith('.fit'))acts.push(...parseFIT(await f.arrayBuffer()));
    else if(n.endsWith('.csv')){const r=parseStravaCSV(await f.text());if(r===null)notify(`${f.name}: nepoznal jsem formát CSV (čekám export ze Stravy)`,'err');else acts.push(...r)}
    else acts.push(...parseXML(await f.text()))}catch(e){notify(`${f.name}: soubor se nepodařilo přečíst`,'err')}}
  if(!acts.length){notify('V souborech jsem nenašel žádnou aktivitu.','err');return}importPreview(acts)}
window.importActs=importFiles;
function importPreview(A){A.forEach(a=>{a.dup=S.rides.some(r=>r.d===a.d&&Math.abs((r.km||0)-a.km)<0.3&&Math.abs(r.min-a.min)<6);a.on=!a.dup&&a.a!=='sila'});
  const body=el(`<div><p class="mut small">Zkontroluj typ aktivity. Duplicitní (stejný den, délka a čas) jsou odškrtnuté.</p><div class="imp">${A.map((a,i)=>`<div class="ex ${a.dup?'dup':''}"><label class="cl"><input type="checkbox" class="ck" data-i="${i}" ${a.on?'checked':''}><span><b>${DNAME(a.d)}</b> · ${f1(a.km)} km · ${a.min} min${a.pts.length>1?' · s trasou':''}${a.dup?' · <i>už zapsáno</i>':''}</span></label>
    <select data-ia="${i}" aria-label="Typ aktivity">${Object.entries(ANAME).map(([k,n])=>`<option value="${k}" ${k===a.a?'selected':''}>${n}</option>`).join('')}</select></div>`).join('')}</div></div>`);
  body.addEventListener('change',e=>{const t=e.target;if(t.dataset.i)A[+t.dataset.i].on=t.checked;if(t.dataset.ia)A[+t.dataset.ia].a=t.value});
  modal({title:`Import: ${A.length} ${A.length===1?'aktivita':A.length<5?'aktivity':'aktivit'}`,body,wide:true,actions:[{label:'Importovat vybrané',fn:()=>{const sel=A.filter(a=>a.on);if(!sel.length)return false;
    upd(()=>sel.forEach((a,i)=>{const r={id:Date.now()+i,d:a.d,a:a.a,min:a.min,km:a.km,kc:Math.round(rideKc(a.a,a.min,a.km)),up:a.up,src:'import'};if(a.pts.length>1){const T=thin(a.pts);r.trk=enc(T);if(T.some(p=>p[2]!=null))r.ele=T.map(p=>p[2]==null?'':Math.round(p[2])).join(',')}S.rides.push(r);S.done[a.d]=true}));
    notify(`Importováno ${sel.length} aktivit`)}},{label:'Zrušit',ghost:true}]})}
function gpsCard(){const c=card('trenink','gpsCard',`<div class="cardh"><h2>Záznam a import jízd</h2></div><p class="mut small">Nahraj jízdu přes GPS v telefonu, nebo importuj soubory z hodinek a cyklopočítače (GPX, TCX, FIT) či export ze Stravy (activities.csv z „Stáhnout archiv dat“).</p>
  <div class="row"><button class="btn" id="gpsBtn">● Nahrát jízdu GPS</button><label class="btn ghost" for="impIn">Importovat soubory</label><input id="impIn" type="file" accept=".gpx,.tcx,.fit,.csv,application/gpx+xml" multiple hidden></div>
  <div class="dropz" id="dropZ">nebo sem soubory přetáhni</div>`,'#rForm');if(!c||c.__b)return;c.__b=1;
  c.querySelector('#gpsBtn').onclick=gpsOpen;c.querySelector('#impIn').onchange=e=>{importFiles([...e.target.files]);e.target.value=''};
  const z=c.querySelector('#dropZ');['dragover','dragenter'].forEach(t=>c.addEventListener(t,e=>{e.preventDefault();z.classList.add('on')}));['dragleave','drop'].forEach(t=>c.addEventListener(t,()=>z.classList.remove('on')));
  c.addEventListener('drop',e=>{e.preventDefault();importFiles([...e.dataTransfer.files])})}

/* ===== 14: oblíbené trasy ===== */
const SURF={asfalt:'Hladký asfalt',hruby:'Hrubý asfalt',stezka:'Cyklostezka',sterk:'Štěrk / šotolina',mix:'Smíšený'};
function routeSave(r,P){S.routes=S.routes||[];const n=`${ANAME[r.a]||'Trasa'} ${f1(r.km||0)} km`;const body=el(`<div class="form"><label>Název<input id="rtN" value="${esc(n)}" maxlength="60"></label><label>Povrch<select id="rtS">${Object.entries(SURF).map(([k,v])=>`<option value="${k}" ${r.a==='brusle'&&k==='asfalt'?'selected':''}>${v}</option>`).join('')}</select></label><label>Poznámka<textarea id="rtP" rows="2" maxlength="300" placeholder="Např. pozor na kořeny za mostem, ráno klid"></textarea></label></div>`);
  modal({title:'Uložit oblíbenou trasu',body,actions:[{label:'Uložit',fn:()=>{const n2=body.querySelector('#rtN').value.trim()||n;upd(()=>S.routes.push({id:Date.now(),n:n2,a:r.a,surf:body.querySelector('#rtS').value,note:body.querySelector('#rtP').value.trim(),trk:r.trk,ele:r.ele||'',km:r.km,up:r.up||0}));notify('Trasa uložena');goTab('trenink')}},{label:'Zrušit',ghost:true}]})}
function routesCard(){const c=card('trenink','rtCard',`<div class="cardh"><h2>Oblíbené trasy</h2><label class="btn ghost sm" for="rtIn">Přidat z GPX</label><input type="file" id="rtIn" accept=".gpx,.tcx,.fit" hidden></div><div id="rtList"></div>`,'#gpsCard');if(!c)return;
  const L=S.routes||[];const box=c.querySelector('#rtList');
  if(!L.length)empty(box,'map','Žádné uložené trasy','Ulož si trasu z detailu jízdy (tlačítko Mapa) nebo nahraj GPX. Uvidíš povrch, délku a poznámky.');
  else box.innerHTML=`<div class="rts">${L.map(r=>{const P=dec(r.trk);let la0=90,la1=-90,lo0=180,lo1=-180;P.forEach(p=>{la0=Math.min(la0,p[0]);la1=Math.max(la1,p[0]);lo0=Math.min(lo0,p[1]);lo1=Math.max(lo1,p[1])});
    const k=Math.cos((la0+la1)/2*R2),w=(lo1-lo0)*k||1e-4,h=(la1-la0)||1e-4,sc=Math.min(84/w,52/h);const d=P.map((p,i)=>(i?'L':'M')+(8+((p[1]-lo0)*k)*sc).toFixed(1)+' '+(60-(p[0]-la0)*sc).toFixed(1)).join('');
    return`<button class="rt-i" data-rt="${r.id}"><svg viewBox="0 0 100 68" aria-hidden="true"><path d="${d}"/></svg><span><b>${esc(r.n)}</b><small>${f1(r.km)} km · ${SURF[r.surf]||''}${r.up?' · ↑'+r.up+' m':''}</small>${r.note?`<small class="mut">${esc(r.note)}</small>`:''}</span></button>`}).join('')}</div>`;
  if(c.__b)return;c.__b=1;
  c.querySelector('#rtIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const A=f.name.toLowerCase().endsWith('.fit')?parseFIT(await f.arrayBuffer()):parseXML(await f.text());const a=A[0];if(!a||a.pts.length<2)throw 0;const T=thin(a.pts);
    routeSave({a:a.a,km:a.km,up:a.up,trk:enc(T),ele:T.some(p=>p[2]!=null)?T.map(p=>p[2]==null?'':Math.round(p[2])).join(','):''})}catch(_){notify('Trasu se nepodařilo načíst','err')}};
  c.addEventListener('click',e=>{const b=e.target.closest('[data-rt]');if(!b)return;const r=(S.routes||[]).find(x=>String(x.id)===b.dataset.rt);if(!r)return;const P=ptsOf(r);
    modal({title:r.n,wide:true,body:(window.routeHist?routeHist(r):'')+`<div class="pstat"><div><b>${f1(r.km)} km</b><span>délka</span></div><div><b>${r.up||0} m</b><span>stoupání</span></div><div><b>${SURF[r.surf]||'–'}</b><span>povrch</span></div><div><b>${Math.round(r.km/(r.a==='brusle'?16:20)*60)} min</b><span>odhad času</span></div></div>${r.note?`<p>${esc(r.note)}</p>`:''}<div class="mapbox" id="rtMap"></div>${elevSvg(P)}`,
      actions:[{label:'Stáhnout GPX',fn:()=>{dl(slug(r.n)+'.gpx',gpx(P,r.n));return false}},{label:'Smazat',ghost:true,fn:()=>act('Trasa smazána',()=>{S.routes=S.routes.filter(x=>x!==r)})},{label:'Zavřít',ghost:true}]});requestAnimationFrame(()=>mapView(document.getElementById('rtMap'),P))})}
const slug=window.PX.slug;

/* ===== 13: náročnost (RPE) a únava ===== */
const RPEN=['','Velmi lehké','Lehké','Lehké','Střední','Střední','Náročné','Náročné','Velmi náročné','Skoro maximum','Maximum'];
function rpeAsk(rid,gym){const body=el(`<div><p class="mut">Jak těžké to bylo? 1 = procházka, 10 = nemohl bych pokračovat.</p><div class="rpe">${[1,2,3,4,5,6,7,8,9,10].map(i=>`<button data-r="${i}" style="--h:${130-i*12}"><b>${i}</b></button>`).join('')}</div><p class="mut small" id="rpeN">&nbsp;</p></div>`);
  body.addEventListener('pointerover',e=>{const b=e.target.closest('[data-r]');if(b)body.querySelector('#rpeN').textContent=RPEN[+b.dataset.r]});
  body.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;const v=+b.dataset.r;closeModal();upd(()=>{if(rid){const r=S.rides.find(x=>String(x.id)===String(rid));if(r)r.rpe=v}else{S.rpe=S.rpe||{};S.rpe[TODAY]=Math.max(v,S.rpe[TODAY]||0)}});notify(`Náročnost ${v}/10 uložena`)});
  modal({title:'Náročnost tréninku',body,actions:[{label:'Přeskočit',ghost:true}]})}
window.rpeAsk=rpeAsk;
function loadOf(d){let L=0;S.rides.filter(r=>r.d===d).forEach(r=>L+=(r.rpe||5)*r.min);const g=(S.rpe||{})[d];if(g)L+=g*(S.gym?55:35);else if(S.done[d]&&!S.rides.some(r=>r.d===d))L+=5*(S.gym?55:35);return L}
window.loadOf=loadOf;
function fatigueCard(){const c=card('trenink','fatCard',`<div class="cardh"><h2>Zátěž a únava</h2><span class="mut small" id="fatR"></span></div><svg id="fatChart" class="fat" aria-label="Denní zátěž za 28 dní"></svg><p id="fatTxt"></p><div class="row" id="fatAct"></div>`,'#rtCard');if(!c)return;
  const days=Array.from({length:28},(_,i)=>addDays(i-27)),L=days.map(loadOf),a7=L.slice(-7).reduce((a,b)=>a+b,0)/7,c28=L.reduce((a,b)=>a+b,0)/28,acwr=c28>0?a7/c28:0;
  const rp=[...S.rides.filter(r=>r.rpe&&r.d>=addDays(-10)).map(r=>r.rpe),...Object.entries(S.rpe||{}).filter(([d])=>d>=addDays(-10)).map(x=>x[1])];const avg=rp.length?rp.reduce((a,b)=>a+b,0)/rp.length:0;
  const s=c.querySelector('#fatChart'),W=s.clientWidth||320,Hh=90,mx=Math.max(...L,1);s.setAttribute('viewBox',`0 0 ${W} ${Hh}`);const bw=W/28;
  s.innerHTML=L.map((v,i)=>`<rect x="${i*bw+1}" y="${Hh-4-(Hh-14)*v/mx}" width="${bw-2}" height="${Math.max(v?2:0,(Hh-14)*v/mx)}" rx="2" class="${i>=21?'n':''}"/>`).join('');s.__pts=L.map((v,i)=>({x:i*bw+bw/2,y:Hh-4-(Hh-14)*v/mx,t:`${DNAME(days[i])}: zátěž ${Math.round(v)}`}));
  const hi=acwr>1.5||avg>=8.3,lo=c28>0&&acwr<0.6;c.querySelector('#fatR').textContent=c28?`poměr zátěže ${acwr.toFixed(2)}${rp.length?' · průměr RPE '+f1(avg):''}`:'';
  c.querySelector('#fatTxt').innerHTML=!c28?'Po každém tréninku ohodnoť náročnost 1–10. Z času a náročnosti spočítám zátěž a poznám, kdy přidat a kdy ubrat.':
    isDeload()&&S.dlU>=TODAY?`<b>Lehčí týden běží do ${DNAME(S.dlU)}.</b> O sérii méně, váhy o 20 % lehčí, kardio v pohodě.`:
    hi?'<b>Tento týden toho bylo hodně.</b> Zátěž je výrazně nad tvým průměrem nebo hodnotíš tréninky jako velmi těžké. Ulehči, ať tělo zregeneruje a nehrozí zranění.':
    lo?'Zátěž je nízko pod tvým průměrem. Pokud se cítíš dobře, klidně přidej.':'Zátěž je vyvážená – takhle pokračuj.';
  c.querySelector('#fatAct').innerHTML=hi&&!(S.dlU>=TODAY)?'<button class="btn sm" id="dlGo">Ulehčit zbytek týdne</button>':S.dlU>=TODAY?'<button class="btn ghost sm" id="dlNo">Zrušit lehčí týden</button>':'<button class="btn ghost sm" id="rpeNow">Ohodnotit dnešní trénink</button>';
  if(!c.__b){c.__b=1;c.addEventListener('click',e=>{if(e.target.id==='dlGo')act('Lehčí týden zapnut',()=>{S.dlU=addDays(6,monday(TODAY))});if(e.target.id==='dlNo')act('Lehčí týden zrušen',()=>{delete S.dlU});if(e.target.id==='rpeNow'){const r=S.rides.filter(x=>x.d===TODAY).pop();rpeAsk(r&&r.id)}})}}
document.addEventListener('submit',e=>{if(e.target.id==='rForm')setTimeout(()=>{const r=S.rides.reduce((a,x)=>!a||x.id>a.id?x:a,null);if(r&&Date.now()-r.id<5000)notify('Jízda uložena. Jak těžká byla?','info',{action:'Ohodnotit',ms:7000,onAction:()=>rpeAsk(r.id)})},300)});
try{const o=wkFinish;wkFinish=function(){const r=o.apply(this,arguments);setTimeout(()=>notify('Trénink hotový. Jak těžký byl?','info',{action:'Ohodnotit',ms:8000,onAction:()=>rpeAsk(null,true)}),900);return r}}catch(e){}

/* ===== 12: přesun tréninků tažením ===== */
function weekDrag(){const W=document.getElementById('week');if(!W||W.__d)return;W.__d=1;let src=-1,ghost=null;
  W.addEventListener('pointerdown',e=>{const h=e.target.closest('.wk-h');if(!h)return;e.preventDefault();const li=h.closest('li');src=[...W.children].indexOf(li);li.classList.add('wdrag');h.setPointerCapture(e.pointerId);
    ghost=el(`<div class="wghost">${li.querySelector('b').textContent}</div>`);document.body.appendChild(ghost);mv(e)});
  const tgt=e=>{const n=document.elementFromPoint(e.clientX,e.clientY);return n&&n.closest&&n.closest('#week > li')};
  const mv=e=>{if(src<0)return;ghost.style.transform=`translate(${e.clientX+12}px,${e.clientY-14}px)`;$$('#week > li').forEach(l=>l.classList.toggle('wover',l===tgt(e)&&[...W.children].indexOf(l)!==src))};
  W.addEventListener('pointermove',mv);
  W.addEventListener('pointerup',e=>{if(src<0)return;const t=tgt(e),i=t?[...W.children].indexOf(t):-1,a=src;src=-1;ghost&&ghost.remove();$$('#week > li').forEach(l=>l.classList.remove('wover','wdrag'));
    if(i>=0&&i!==a){vib(15);act(`Prohozeno: ${DAYS[a]} ↔ ${DAYS[i]}`,()=>{const p=(S.perm||[0,1,2,3,4,5,6]).slice();[p[a],p[i]]=[p[i],p[a]];S.perm=p})}});
  W.addEventListener('pointercancel',()=>{src=-1;ghost&&ghost.remove();$$('#week > li').forEach(l=>l.classList.remove('wover','wdrag'))})}
function weekHandles(){$$('#week > li').forEach(li=>{if(li.querySelector('.wk-h'))return;const d=li.querySelector('.day');d&&d.prepend(el('<button class="wk-h" aria-label="Přetáhnout trénink na jiný den" title="Přetáhni na jiný den">⠿</button>'))})}

try{const o=plan;plan=function(){const r=o.apply(this,arguments);try{gpsCard();routesCard();fatigueCard();ridesDecor();weekDrag();weekHandles()}catch(e){console.warn(e)}return r}}catch(e){}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('gps')&&!(REC&&REC.on))gpsClose()});
})();
