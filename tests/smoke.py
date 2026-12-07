"""Kouřový test: spustí aplikaci, projde záložky a hlavní funkce a selže při chybě v JavaScriptu.
Spuštění: pip install playwright && python -m playwright install chromium && python tests/smoke.py"""
import http.server, threading, functools, os, sys
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Tichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Tichy,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_address[1]}/'
GPX='<?xml version="1.0"?><gpx version="1.1" xmlns="http://www.topografix.com/GPX/1/1"><trk><type>cycling</type><trkseg>'+''.join(f'<trkpt lat="{50+i*0.001}" lon="{14+i*0.001}"><ele>{200+i}</ele><time>2026-01-01T10:{i:02d}:00Z</time></trkpt>' for i in range(30))+'</trkseg></trk></gpx>'
fails=[]
def check(n,ok):
    print(('OK   ' if ok else 'CHYBA'),n)
    if not ok: fails.append(n)
with sync_playwright() as p:
    b=p.chromium.launch()
    for vw in [(390,844),(1366,900)]:
        ctx=b.new_context(viewport={'width':vw[0],'height':vw[1]},service_workers='block');pg=ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        for pat in ['**/fonts.*/**','**/open-meteo.com/**','**/tile.openstreetmap.org/**','https://www.gstatic.com/**']:pg.route(pat,lambda r:r.abort())
        pg.goto(U);pg.wait_for_timeout(1500)
        if pg.is_visible('#obSkip'):pg.click('#obSkip')
        pg.evaluate('demoEnter()');pg.wait_for_timeout(500)
        for t in ['jidlo','trenink','pokrok','vic','dnes']:
            pg.click(f'nav button[data-t={t}]');pg.wait_for_timeout(1000)
            check(f'{vw[0]}px záložka {t}',pg.evaluate("[...document.querySelectorAll('main section')].find(s=>!s.hidden).id")==t)
        pg.keyboard.press('Control+k');pg.wait_for_timeout(200);check('paleta příkazů',pg.locator('.cmdk').count()==1);pg.keyboard.press('Escape')
        check('kódování trasy',pg.evaluate("JSON.stringify(TRK.dec(TRK.enc([[50.1,14.2],[50.2,14.25]])))")=='[[50.1,14.2],[50.2,14.25]]')
        check('slučování dat',pg.evaluate("mergeState({_ts:1,log:[{d:'a',kg:1}],rides:[]},{_ts:2,log:[{d:'b',kg:2}],rides:[]}).log.length")==2)
        check('import zdraví',pg.evaluate("Object.keys(parseHealth('Date,Step count\\n2026-01-01,5000\\n2026-01-02,7000','x.csv').days).length")==2)
        pg.click('nav button[data-t=trenink]');pg.wait_for_timeout(800)
        pg.set_input_files('#impIn',files=[{'name':'a.gpx','mimeType':'application/gpx+xml','buffer':GPX.encode()}]);pg.wait_for_timeout(600)
        check('import GPX',pg.locator('.pmodal .imp .ex').count()==1);pg.keyboard.press('Escape');pg.wait_for_timeout(300)
        check('plán tréninku do detailu',pg.locator('#wpCard .wp-r').count()>1)
        check(f'{vw[0]}px bez chyb JavaScriptu',not errs)
        if errs:print('\n'.join(errs))
        ctx.close()
srv.shutdown()
print('\nVýsledek:', 'vše v pořádku' if not fails else f'{len(fails)} chyb');sys.exit(1 if fails else 0)
