"""Podrobný test funkcí (spouští ho GitHub Actions po kouřovém testu).
Spuštění: python tests/full.py   (volitelně URL jako argument, jinak si spustí vlastní server)"""
import http.server, threading, functools, os, sys, struct, json, time
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Tichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
if len(sys.argv)>1: U=sys.argv[1]; srv=None
else:
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Tichy,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_address[1]}/'
def fit():
    r=bytes([0x40,0,0])+struct.pack('<H',20)+bytes([4,253,4,0x86,0,4,0x85,1,4,0x85,78,4,0x86])
    for i in range(40):r+=bytes([0])+struct.pack('<IiiI',1100000000+i*10,int((50.08+i*.0006)/180*2**31),int((14.42+i*.0004)/180*2**31),int((250+i*.5+500)*5))
    r+=bytes([0x41,0,0])+struct.pack('<H',18)+bytes([4,5,1,0,7,4,0x86,9,4,0x86,2,4,0x86])+bytes([1])+struct.pack('<BIII',30,400000,300000,1100000000)
    return struct.pack('<BBHI4sH',14,0x10,2093,len(r),b'.FIT',0)+r+b'\0\0'
GPX=('<?xml version="1.0"?><gpx version="1.1" xmlns="http://www.topografix.com/GPX/1/1"><trk><type>cycling</type><trkseg>'+''.join(f'<trkpt lat="{50.1+i*.001}" lon="{14.4+i*.0012}"><ele>{200+i}</ele><time>2026-11-01T10:{i:02d}:00Z</time></trkpt>' for i in range(50))+'</trkseg></trk></gpx>').encode()
CSV=b'Activity ID,Activity Date,Activity Name,Activity Type,Elapsed Time,Distance,Moving Time\n1,"Nov 20, 2026, 5:10:00 PM",Jizda,Ride,3600,25.4,3400\n2,"Nov 22, 2026, 9:00:00 AM",Brusle,InlineSkate,2700,11.2,2600\n'
GEO="""(()=>{let cb=null;Object.defineProperty(navigator,'geolocation',{value:{watchPosition:(s)=>{cb=s;return 1},clearWatch:()=>{cb=null},getCurrentPosition:s=>s({coords:{latitude:50,longitude:14,accuracy:5}})},configurable:true});window.__feed=(la,lo,al,t)=>cb&&cb({coords:{latitude:la,longitude:lo,altitude:al,accuracy:6,speed:null},timestamp:t})})()"""
BTM="""(()=>{const L={};const ch=k=>({startNotifications:async()=>{},addEventListener:(t,f)=>{L[k]=f}});const dev=k=>({name:k==='hr'?'Pas TEST':'CSC TEST',addEventListener(){},gatt:{connect:async()=>({getPrimaryService:async s=>({getCharacteristic:async()=>ch(s==='heart_rate'?'hr':'csc')})})}});
Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async o=>dev(o.filters[0].services[0]==='heart_rate'?'hr':'csc')},configurable:true});
window.__hr=v=>L.hr&&L.hr({target:{value:new DataView(new Uint8Array([0,v]).buffer)}});
window.__csc=(c,ct)=>{const b=new DataView(new ArrayBuffer(5));b.setUint8(0,2);b.setUint16(1,c,true);b.setUint16(3,ct,true);L.csc&&L.csc({target:{value:b}})}})()"""
fails=[]
def ok(n,c,info=''):
    print(('OK   ' if c else 'CHYBA'),n,info if not c else '')
    if not c:fails.append(n)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':1280,'height':900},service_workers='block',accept_downloads=True);pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    for pat in ['**/fonts.*/**','**/open-meteo.com/**','**/tile.openstreetmap.org/**','**/assets.mixkit.co/**','https://www.gstatic.com/**','**/cdn.jsdelivr.net/**']:pg.route(pat,lambda r:r.abort())
    pg.add_init_script(GEO);pg.add_init_script(BTM)
    pg.goto(U);pg.wait_for_timeout(1500)
    if pg.is_visible('#obSkip'):pg.click('#obSkip')
    pg.evaluate('demoEnter()');pg.wait_for_timeout(600)
    E=lambda js:pg.evaluate(js)
    S=lambda js:pg.evaluate("(()=>{const s=(window.__lehci||{}).S;return %s})()"%js)
    def tab(t):pg.click(f'nav button[data-t={t}]');pg.wait_for_timeout(900)
    # Jen dnešek
    E('focusSet(true)');pg.wait_for_timeout(300);ok('jen dnešek skryje navigaci',not pg.is_visible('nav button[data-t=jidlo]'))
    E('focusSet(false)');pg.wait_for_timeout(300);ok('jen dnešek vypnout',pg.is_visible('nav button[data-t=jidlo]'))
    # Průvodce
    E('tour(0)');pg.wait_for_timeout(300);ok('průvodce',pg.locator('.tour').count()==1);pg.click('[data-tq]')
    # Souhrn týdne
    E("UI.wsForce=1;goTab('dnes')");E("(window.PX.after,0)");pg.evaluate("all()");pg.wait_for_timeout(300);ok('souhrn týdne',pg.locator('#wkSumCard').count()==1);E('UI.wsForce=0')
    # Trénink: import, GPS, plán, kalendář
    tab('trenink')
    pg.set_input_files('#impIn',files=[{'name':'a.gpx','mimeType':'application/gpx+xml','buffer':GPX},{'name':'b.fit','mimeType':'application/octet-stream','buffer':fit()},{'name':'activities.csv','mimeType':'text/csv','buffer':CSV}]);pg.wait_for_timeout(700)
    ok('import GPX+FIT+Strava',pg.locator('.pmodal .imp .ex').count()==4,pg.locator('.pmodal .imp .ex').count())
    n0=S('s.rides.length');pg.click('.pmodal footer .btn:not(.ghost)');pg.wait_for_timeout(500);ok('import uložen',S('s.rides.length')-n0>=3)
    pg.click('#gpsBtn');pg.wait_for_timeout(300);pg.click('#gpsGo');t0=int(time.time()*1000)
    for i in range(30):E(f'__feed({50.08+i*.0003},{14.42+i*.0002},{250+i*.4},{t0+i*4000})')
    pg.wait_for_timeout(1200);pg.click('#gpsEnd');pg.wait_for_timeout(800)
    ok('GPS jízda uložena',S("!!s.rides.find(r=>r.src==='gps'&&r.trk)"));
    if pg.locator('.rpe button').count():pg.click('.rpe [data-r="6"]');pg.wait_for_timeout(300)
    ok('plán tréninku do detailu',pg.locator('#wpCard .wp-r').count()>1)
    pg.click('#wpPrint');pg.wait_for_timeout(400);ok('tisk tréninku',len(E('window.__lastPrint||""'))>2000)
    ok('karta posunu programu',pg.locator('#adaptCard').count()==1)
    E("UI.lay=UI.lay||{}");d=E("addDays(-1)")
    # Bluetooth + intervaly
    pg.click('#ivCard [data-iv=hiit]');pg.wait_for_timeout(400);ok('intervaly: přehrávač',pg.locator('#ivp').count()==1)
    pg.click('#ivp .bt-btn[data-btc=hr]');pg.wait_for_timeout(300)
    for v in [120,135,150]:E(f'__hr({v})')
    pg.click('#ivp .bt-btn[data-btc=csc]');pg.wait_for_timeout(300);E('__csc(100,0)');E('__csc(103,2048)');pg.wait_for_timeout(200)
    ok('Bluetooth tep a kadence',pg.inner_text('#ivp [data-bt=hr]')=='150' and pg.inner_text('#ivp [data-bt=cad]')=='90',[pg.inner_text('#ivp [data-bt=hr]'),pg.inner_text('#ivp [data-bt=cad]')])
    E("(()=>{const v=document.getElementById('ivp');})()");pg.evaluate("Date.__n=Date.now;Date.now=()=>Date.__n()+5*60000");pg.wait_for_timeout(600);pg.click('#ivEnd');pg.wait_for_timeout(600);pg.evaluate("Date.now=Date.__n")
    ok('intervaly uložené s tepem',S("!!s.rides.find(r=>r.src==='int'&&r.hr===135&&r.hrMax===150)"),S("JSON.stringify(s.rides.filter(r=>r.src==='int'))"))
    if pg.locator('.rpe button').count():pg.click('.rpe [data-r="7"]');pg.wait_for_timeout(300)
    ok('sezónní plán (zima: kolo → rotoped)',E("(()=>{const W=weekPlan();return W.some(p=>p.a==='kolo')?Array.from({length:7},(_,i)=>planFor(addDays(i))).every(p=>p.a!=='kolo'):true})()"))
    ok('export TCX + ZIP',E("(async()=>{const r=__lehci.S.rides.find(x=>x.trk);const t=tcxOf(r);const z=zipFiles([['a.tcx',t],['b.tcx',t]]);const b=new Uint8Array(await z.arrayBuffer());return t.includes('<Trackpoint>')&&b[0]===0x50&&b[1]===0x4b})()"))
    ok('karty: intervaly, sezóna, export',all(pg.locator(x).count()==1 for x in ['#ivCard','#seaCard','#expCard']))
    # Jídlo
    tab('jidlo')
    ok('nákup po odděleních',pg.locator('#shop .aisle').count()>2)
    pg.click('#pb-jidlo [data-pb="0"]');pg.wait_for_timeout(400);ok('tisk jídelníčku',len(E('window.__lastPrint||""'))>3000)
    r=E("parseReceipt('KURECI PRSA 0,5 KG   89,90\\nSKYR 140G 19,90\\nPIVO 0,5L 24,90')");ok('účtenka → ceny',len(r)>=1,r)
    pg.select_option('#frK','kure');pg.click('#frAdd');pg.wait_for_timeout(300);ok('lednice',S("!!(s.fridge||{}).kure")and pg.locator('#frS .ex').count()>0)
    ok('vaření krok za krokem',E("(()=>{const m=POOL.flat().find(x=>x[4]&&x[4].length>40);cook(m);const ok=!!document.querySelector('.cook');document.querySelector('.cook .pm-x').click();return ok})()"))
    import base64;png=base64.b64decode(E("(()=>{const c=document.createElement('canvas');c.width=40;c.height=30;const g=c.getContext('2d');g.fillStyle='#c84';g.fillRect(0,0,40,30);return c.toDataURL('image/png').split(',')[1]})()"))
    pg.set_input_files('#fdIn',files=[{'name':'j.png','mimeType':'image/png','buffer':png}]);pg.wait_for_timeout(900);ok('fotodeník jídla',pg.locator('#fdG .fd-i').count()>=1)
    # Pokrok
    tab('pokrok')
    ok('kalendář',pg.locator('#calG .cal-d').count()>=28)
    pg.locator('#calG .cal-d.kolo, #calG .cal-d.sila, #calG .cal-d.brusle').first.click();pg.wait_for_timeout(300);ok('detail dne',pg.locator('.pmodal').count()==1);pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    ok('předpověď a odznaky',pg.locator('#etaCard').count()==1 and pg.locator('#tierCard .tier').count()>=6)
    pg.fill('#mPas','104');pg.fill('#mSt','62');pg.click('#mForm .btn');pg.wait_for_timeout(300)
    E("upd(()=>{__lehci.S.meas.push({d:addDays(-30),pas:110,bo:112,st:65,pa:36})})");pg.wait_for_timeout(400)
    ok('míry s grafem (stehno, pas k výšce)',pg.locator('#mChart path.ml').count()>=2 and 'Pas k výšce' in pg.inner_text('#mWh'))
    r=E("(()=>{const o=etaCalc('hubnuti',__lehci.S.goal);return[o.plan,o.act]})()");ok('kdy budu na cíli (hubnutí)',r[0] is not None and r[0]>0,r)
    r=E("(()=>{const o=etaCalc('nabirani',trendW()+5);return[o.plan,o.blocks,o.withCuts]})()");ok('kdy budu na cíli (nabírání 5 kg)',r[0] and 15<r[0]<30 and r[1]>=1,r)
    pg.fill('#etaG',str(round(E('trendW()'))+4));pg.wait_for_timeout(600);ok('karta: zadání vyšší váhy přepne na nabírání',pg.locator('#etaP [data-p=nabirani][aria-pressed=true]').count()==1 and 'Realisticky' in pg.inner_text('#etaR'),pg.inner_text('#etaR')[:200])
    ok('karta fáze',pg.locator('#phCard .ph-tl').count()==1)
    E("setPhase('rysovani','test')");pg.wait_for_timeout(300)
    ok('rýsování: 4× síla a víc bílkovin',E("Array.from({length:7},(_,i)=>planFor(addDays(i))).filter(p=>p.a==='sila').length")>=4 and E("prot()===Math.round(__lehci.S.goal*2.2/5)*5"))
    E("setPhase('udrzba','test')");pg.wait_for_timeout(300)
    ok('udržování: pozvolný návrat kalorií',E("baseK()")<=E("r50(tdee(trendW()))")+E("__lehci.S.adj||0") and pg.locator('#phCard .ph-band').count()==1)
    E("setPhase('nabirani','test')");pg.wait_for_timeout(300)
    ok('nabírání: přebytek kalorií, 2 g/kg, 4× síla',E("baseK()>=r50(tdee(trendW()))+200")and E("prot()===Math.round(trendW()*2/5)*5") and E("Array.from({length:7},(_,i)=>planFor(addDays(i))).filter(p=>p.a==='sila').length")>=4,[E("baseK()"),E("tdee(trendW())")])
    ok('nabírání: karta s tempem a sílou',pg.locator('#phCard .ph-band').count()==1 and 'síla' in pg.inner_text('#phCard'))
    E("setPhase('hubnuti','test')")
    ok('report',len(E("repHTML('m')"))>1500)
    tab('dnes');ok('regenerace dnes',pg.locator('#recCard [data-rc]').count()>=3)
    pg.click('#rcGo');pg.wait_for_timeout(300);ok('protažení s hlasem',pg.locator('#ivp').count()==1);pg.click('#ivp .pm-x');pg.wait_for_timeout(200)
    # Víc
    tab('vic')
    rt=E("(async()=>{const t=await encBackup('heslo12345');const d=await decBackup(t,'heslo12345');let bad=false;try{await decBackup(t,'spatne-heslo')}catch(e){bad=true}return d.log.length>0&&bad})()")
    ok('šifrovaná záloha (a špatné heslo selže)',rt)
    ok('slučování dat',E("mergeState({_ts:1,log:[{d:'a',kg:1}],rides:[]},{_ts:2,log:[{d:'b',kg:2}],rides:[]}).log.length")==2)
    ok('import zdraví',E("Object.keys(parseHealth('Date,Step count,Average heart rate (bpm)\\n2026-01-01,5000,62\\n2026-01-02,7000,60','x.csv').days).length")==2)
    ok('kódování trasy',E("JSON.stringify(TRK.dec(TRK.enc([[50.1,14.2],[50.2,14.25]])))")=='[[50.1,14.2],[50.2,14.25]]')
    pg.keyboard.press('Control+k');pg.wait_for_timeout(200);pg.keyboard.type('tisk');pg.wait_for_timeout(200);ok('paleta: tisk',pg.locator('.ck-i').count()>=2);pg.keyboard.press('Escape')
    ok('bez chyb JavaScriptu',not errs,errs)
    ctx.close()
    # rychlá akce z ikony
    ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block');pg=ctx.new_page();e2=[];pg.on('pageerror',lambda e:e2.append(str(e)))
    for pat in ['**/fonts.*/**','**/assets.mixkit.co/**','https://www.gstatic.com/**']:pg.route(pat,lambda r:r.abort())
    pg.add_init_script("localStorage.setItem('lehci',JSON.stringify({onb:1,log:[{d:'2026-11-01',kg:97}],since:'2026-11-01'}))")
    pg.goto(U+'?a=vaha');pg.wait_for_timeout(1800);ok('zkratka Zapsat váhu',pg.evaluate("document.activeElement&&document.activeElement.id")=='qwIn')
    ok('mobil bez chyb',not e2,e2);ctx.close()
if srv:srv.shutdown()
print('\nVýsledek:','vše v pořádku' if not fails else f'{len(fails)} chyb: '+', '.join(fails));sys.exit(1 if fails else 0)
