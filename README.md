# Lehčí na kole

Osobní aplikace na hubnutí a trénink: kolo, in-line brusle, posilovna i cvičení doma, jídelníčky s cenami, nákupní seznam a sledování pokroku. Funguje v mobilu jako aplikace s ikonou, i bez internetu. Data se synchronizují přes Firebase.

Aplikace je **statická** (HTML, CSS, JavaScript bez buildu). Nasazení na Vercel nebo Firebase Hosting proto nemůže selhat na kompilaci a nic se neinstaluje.

## Co aplikace umí

- **Dnes:** denní plán, trénink dne s připraveností (spánek, energie, únava), rychlý zápis textem („2 rohlíky, váha 95,8, dřep 60 kg 3x10“), čtečka čárových kódů (Open Food Facts), hledání ve ~140 běžných potravinách, voda, káva a alkohol, kroky, doplňky, hodnocení dne.
- **Jídlo:** jídelníček generovaný na tvůj kalorický cíl (72 jídel s postupem), styly (levně, bílkoviny, bez masa, rychle), ceny potravin, nákupní seznam po baleních, vaření na týden dopředu, vlastní potraviny a recepty, rozpočet, vaření pro dva.
- **Trénink:** týdenní plán podle dnů, kdy máš čas, počasí pro kolo a brusle (Open-Meteo), 51 cviků s 3D animací (svaly, úhly kloubů, ukázka chyby, náhrady), trénink krok za krokem se zápisem sérií a pauzou, program do posilovny na 12 týdnů s doporučenými vahami, vlastní tréninky, výkon na kole (FTP, zóny, 5 tréninků na trenažér), mobilita, časovače s hlasem, kalkulačka kotoučů.
- **Pokrok:** úrovně a body, týdenní cíle, graf váhy s trendem, mezicíle, míry a odhad procenta tuku, graf síly, kalendář aktivity, rozbor týdne, výzva s přáteli, odznaky, fotky před a po.
- **Víc:** profil a kalorie (i „chytré kalorie“ z reálných dat), připomínky do kalendáře (.ics), automatické zálohy, export CSV a JSON, měsíční report jako obrázek.
- **Rádce:** 22 článků o hubnutí, jídle, tréninku a zdraví.
- **Prémiové rozhraní**: písmo Inter, jemné ohraničení, vrstvené stíny, glassmorphism, světlý i tmavý režim, na počítači postranní panel a rozvržení do sloupců.
- **Paleta příkazů** (Ctrl/⌘ + K nebo /): hledání cviků, jídel, potravin, článků a akcí.
- **Klávesové zkratky**: 1–5 záložky, N rychlý zápis, W váha, M katalog jídel, T motiv, G návody, E export CSV, ? nápověda, Esc zavřít.
- **Toast notifikace, modální okna a skeleton načítání** (počasí, výrobky, výzva, fotky).
- **Interaktivní grafy** s popisky po najetí nebo ťuknutí, výběr rozsahu váhy (1 M / 3 M / 6 M / Vše), graf kalorií za 14 dní proti cíli.
- **Filtry**: cviky podle partie a vybavení s hledáním, jízdy podle aktivity se součty, katalog jídel (chod, styl, čas přípravy, kalorie) s možností dát jídlo na konkrétní den.
- **Ukázková data**: 8 týdnů realistických zápisů na vyzkoušení; skutečná data zůstanou nedotčená.
- Stav rozhraní (záložka, filtry, rozsah grafu) se pamatuje v localStorage.
- **Záznam jízdy přes GPS** s mapou (OpenStreetMap), rychlostí, stoupáním a výškovým profilem; během záznamu drží displej zapnutý. Detail každé jízdy s mapou a exportem do GPX.
- **Import aktivit** ze souborů GPX, TCX a FIT (hodinky, cyklopočítače) a z exportu Stravy (activities.csv); hlídá duplicity.
- **Oblíbené trasy** s povrchem, poznámkou a odhadem času. **Náročnost tréninku (RPE)**, výpočet zátěže a návrh lehčího týdne.
- **Přesun tréninků tažením**, hlasový odpočet pauzy a návrh váhy na další sérii.
- **Jídlo:** odhad talíře z fotky, nákup rozdělený podle oddělení se sdílením, vlastní recepty v jídelníčku, plán týdne se zamykáním a vařením dopředu, akce z letáků.
- **Statistiky:** měsíční a roční přehled jako příběh (s obrázkem ke sdílení), srovnání fotek (posuvník / vedle sebe / prolnutí), předpověď cíle s rozptylem, odznaky s 5 úrovněmi a sezónní výzvy, report do PDF.
- **Import kroků, spánku a tepu** z exportu Google Takeout, Samsung Health a dalších (CSV/JSON).
- **Vzhled a přístupnost:** barva zvýraznění, hustota, velikost písma, vysoký kontrast, omezení animací, úprava a skrývání karet, vibrace, zvuky oslav, plynulé přechody, animovaná čísla, přibližování grafu váhy.
- **Připomínky** (vážení, trénink, pití, zápis jídla), **slučování dat** mezi zařízeními a indikátor synchronizace.

- **Úvodní obrazovka přes celý displej** s videem, které střídá kolo, posilovnu, běh, kardio stroje, brusle a rotoped (bezplatná videa z Mixkit). Vypíná se ve Víc → Vzhled; videa změníš v `js/hero.js` (seznam CLIPS).
- **Styl Noir** v celé aplikaci (tmavý, písmo Archivo, skleněná tlačítka) a záhlaví každé záložky s videem a obřím nápisem; ve Víc → Vzhled lze přepnout na Klasický styl nebo vypnout videa.
- **Tisk týdenního jídelníčku a tréninkového plánu** (série, opakování, zátěž, pauzy).
- **Jen dnešek:** jedno tlačítko schová vše kromě dnešního tréninku, jídla a váhy. **Průvodce aplikací** při prvním spuštění (znovu ve Víc → Vzhled).
- **Chytré řazení:** karty, na které 3 týdny nesáhneš, se samy přesunou dolů (vypnutelné). **Rychlé akce z ikony** nainstalované aplikace: váha, GPS jízda, jízda, jídlo.
- **Video návod ke cviku** (YouTube) a **hlasové vedení** série po sérii během tréninku.
- **Program se přizpůsobuje:** návrhy na přidání či ubrání zátěže, posun úrovně cviků doma a přesun vynechaného tréninku (i automaticky).
- **Kalendář tréninků** s barvou podle aktivity a zátěže, detail každého dne. **Srovnání jízd na stejné trase.**
- **Ceny z účtenky** (rozpoznání textu z fotky nebo vložený text), **lednice** – jídelníček spotřebuje, co máš doma, **vaření krok za krokem** s časovači a hlasem.
- **Společný cíl** kilometrů s parťákem ve výzvě a povzbuzení 💪. **Nedělní souhrn týdne** s plánem a tiskem na další týden.
- **Šifrovaná záloha** heslem (AES-256). Videa se nenačítají při úsporném režimu dat nebo pomalém připojení.
- **Snímače přes Bluetooth** (Chrome na Androidu / počítači): hrudní pás a snímač kadence a rychlosti; tep a zóny při GPS záznamu i intervalech, průměrný a maximální tep se uloží k jízdě.
- **Intervaly s hlasem:** HIIT, sprinty, pyramida, tempo a zóna 2 pro rotoped a kolo – hlasové pokyny, pípání, barva podle zóny.
- **Fotodeník jídla** (fotky zůstávají v zařízení), **míry s grafem** včetně stehna a paže a poměru pas k výšce.
- **Regenerace dnes:** spánek, protažení a válec podle zátěže, spánku a tepu, s hlasem provedeným protažením.
- **Sezónní plán:** v zimě rotoped místo venkovních jízd, na jaře postupný návrat, v létě delší jízdy (vypnutelné).
- **Export do Stravy a Garminu:** TCX (čas, vzdálenost, kalorie, tep, trasa) nebo GPX, víc jízd najednou v ZIPu.
- **Kdy budu na cílové váze?** Aktuálním tempem (z trendu, s rozptylem) i podle plánu fáze, pro hubnutí i nabírání; „co kdyby“ s jinou cílovou váhou, u nabírání realisticky v blocích s rýsováním a odhadem, kolik bude svalů.
- **Fáze programu: hubnutí → rýsování → udržování.** Po týdnu pod cílovou váhou se aplikace zeptá, jak dál. Rýsování: −250 kcal, 2,2 g bílkovin/kg, 4× síla, jídla s víc bílkovinami. Udržování: kalorie se během 3 týdnů zvednou na výdej, 1,8 g bílkovin/kg, hlídání pásma váhy a případně 4 týdny hubnutí („mini cut“). **Nabírání svalů:** +250 kcal nad výdej (každý týden doladěno o ±100 kcal podle tempa 0,1–0,3 kg/týden), 2 g bílkovin/kg, 4× síla, kardio 2× klidně; sleduje sílu i růst pasu a po 16 týdnech nebo +5 kg nabídne rýsování.

## Struktura

```
index.html              vzhled a obrazovky
manifest.webmanifest    instalace jako aplikace (PWA)
sw.js                   offline režim
js/firebase-config.js   SEM VLOŽÍŠ KONFIGURACI FIREBASE
js/bridge.js            propojení aplikace s prohlížečem a Firebase
js/firebase.js          přihlášení a databáze Firestore
js/data.js              suroviny, ceny, jídla, tréninkový plán
js/ex.js, ex2.js, ex3.js cviky a 3D figurína
js/foods.js             databáze potravin, další jídla, články
js/app.js               hlavní logika
js/web.js               čárové kódy, počasí, rádce, kalendář, rozbor
js/start.js             navigace a spuštění
css/fx.css, js/fx.js    pozadí a animace
css/premium.css         prémiový vzhled, světlý/tmavý režim, rozvržení pro počítač
js/premium.js           paleta příkazů, zkratky, toasty, modály, filtry, grafy, ukázková data
css/plus.css, js/plus.js  nastavení vzhledu, přechody, rozložení, připomínky, synchronizace
js/track.js             GPS, mapy, import GPX/TCX/FIT/Strava, trasy, zátěž (RPE)
js/food2.js             talíř z fotky, nákup po odděleních, recepty, plán týdne, akce
js/plan.js              detailní plán tréninku a tisk
js/hero.js              úvodní obrazovka s videem
css/lux.css, js/lux.js  styl Noir a záhlaví záložek s videem
css/more.css, js/more.js  jen dnešek, průvodce, kalendář, účtenka, lednice, vaření, souhrn, šifrovaná záloha…
css/fit.css, js/fit.js  Bluetooth, intervaly, fotodeník, míry, regenerace, sezóna, export TCX
js/phase.js             fáze hubnutí / rýsování / udržování / nabírání
js/eta.js               kdy budu na cílové váze
tests/full.py           podrobný test funkcí
js/stats.js             přehled měsíce/roku, fotky, předpověď, odznaky, PDF, import zdraví
tests/smoke.py          automatický test (spouští ho GitHub Actions)
.github/workflows/ci.yml  testy při každém pushi + volitelné nasazení na Firebase
firestore.rules         bezpečnostní pravidla databáze
vercel.json, firebase.json  nastavení hostingu
```

## Nasazení krok za krokem

### 1. GitHub (uložení kódu)
1. Na [github.com](https://github.com) se přihlas a vpravo nahoře dej **New repository**.
2. Název třeba `lehci-na-kole`, zvol **Private** a dej **Create repository**.
3. Na stránce repozitáře klikni na **uploading an existing file**, přetáhni **všechny soubory a složky z tohoto zipu** (ne zip samotný) a dej **Commit changes**.

   Nebo přes příkazovou řádku ve složce projektu:
   ```
   git init
   git add .
   git commit -m "Lehčí na kole"
   git branch -M main
   git remote add origin https://github.com/TVUJ-UCET/lehci-na-kole.git
   git push -u origin main
   ```

### 2. Firebase (účty a databáze)
1. Na [console.firebase.google.com](https://console.firebase.google.com) dej **Vytvořit projekt** (Google Analytics nepotřebuješ). Stačí bezplatný tarif Spark.
2. **Build → Authentication → Začít.** V záložce *Sign-in method* zapni **Google** a **E-mail/heslo**.
3. **Build → Firestore Database → Vytvořit databázi**, region `eur3 (Europe)`, režim *production*.
4. V Firestore otevři záložku **Pravidla (Rules)**, vlož obsah souboru `firestore.rules` a dej **Publikovat**.
5. **Nastavení projektu (ozubené kolo) → Obecné → Tvoje aplikace → ikona `</>` (Web)**. Pojmenuj ji, Firebase Hosting zatím nezaškrtávej a dej **Registrovat**.
6. Zobrazí se `firebaseConfig = {...}`. Hodnoty zkopíruj do souboru **`js/firebase-config.js`** místo `null` (vzor je v souboru). V GitHubu soubor otevři, klikni na tužku, uprav a dej *Commit changes*.

   Tyhle údaje nejsou tajné. Data chrání pravidla Firestore: každý vidí jen svoje.

### 3. Vercel (zveřejnění)
1. Na [vercel.com](https://vercel.com) se přihlas přes GitHub.
2. **Add New → Project**, vyber repozitář `lehci-na-kole` a dej **Import**.
3. Framework Preset nech **Other**, nic dalšího nevyplňuj a dej **Deploy**.
4. Za chvíli dostaneš adresu typu `lehci-na-kole.vercel.app`.
5. Zpátky ve Firebase: **Authentication → Settings → Authorized domains → Add domain** a vlož `lehci-na-kole.vercel.app`. Bez toho nepůjde přihlášení přes Google.

Každá změna nahraná na GitHub se na Vercelu nasadí sama.

### Alternativa: Firebase Hosting místo Vercelu
```
npm install -g firebase-tools
firebase login
firebase use --add            (vyber svůj projekt)
firebase deploy
```
Nasadí web i pravidla databáze. Adresa bude `tvuj-projekt.web.app`.

### 4. Přenos dat ze současné verze v Claude
1. Ve staré verzi (odkaz v Claude) otevři **Víc → Export a záloha → Stáhnout zálohu** (nebo *Kopírovat zálohu* a ulož text do souboru `.json`).
2. V nové aplikaci se přihlas a dej **Víc → Obnovit ze zálohy** a vyber soubor.

### 5. Do mobilu
- **Android (Chrome):** otevři adresu, v aplikaci Víc dej **Nainstalovat aplikaci**, nebo menu ⋮ → *Přidat na plochu*.
- **iPhone (Safari):** Sdílet → **Přidat na plochu**.

## Poznámky
- **Čtečka čárových kódů kamerou** funguje v Chrome na Androidu. Na iPhonu napíšeš číslo pod kódem a výrobek se dohledá stejně.
- **Hlas trenéra a diktování** používají hlasové funkce prohlížeče. Diktování funguje v Chrome a Edge, v Safari použij mikrofon na klávesnici.
- **Fotky pokroku** zůstávají jen v zařízení (soukromí).
- **Po úpravě souborů** zvyš v `sw.js` číslo verze (`lehci-v1` → `lehci-v2`), aby se telefonům nahrála nová verze.
- **Ceny potravin** jsou orientační (listopad 2026), přepíšeš je v aplikaci v Jídle → Ceny potravin.
- **Bezplatné limity** Firebase (Spark) a Vercelu (Hobby) jsou pro jednoho až pár uživatelů víc než dost.
- **Výzva s přáteli:** kamarád otevře stejnou adresu, přihlásí se a v Pokroku dá *Zapojit se*.

Aplikace nenahrazuje lékaře. Při bolesti, zdravotních potížích nebo užívání léků se poraď s odborníkem.

## Automatické testy a nasazení (GitHub Actions)

Po nahrání na GitHub se při každém pushi spustí test `tests/smoke.py` (záložka **Actions**). Vercel nasazuje sám po každém pushi do větve main.

Chceš-li nasazovat i na Firebase Hosting automaticky:
1. Ve Firebase konzoli → Nastavení projektu → Účty služeb → **Vygenerovat nový soukromý klíč** (stáhne se JSON).
2. Na GitHubu v repozitáři → Settings → Secrets and variables → Actions:
   - záložka **Secrets**: přidej `FIREBASE_SERVICE_ACCOUNT` a vlož celý obsah JSON souboru,
   - záložka **Variables**: přidej `FIREBASE_PROJECT_ID` s ID projektu.
3. Další push do main aplikaci nasadí i na Firebase.

Test můžeš spustit i u sebe: `pip install playwright`, `python -m playwright install chromium`, `python tests/smoke.py`.

## Co webová aplikace neumí (a proč)

- **Napojení na Stravu** potřebuje tajný klíč na serveru, proto aplikace importuje export dat ze Stravy a soubory z hodinek.
- **Upozornění při úplně zavřené aplikaci** by potřebovala server, který je posílá. Připomínky chodí, když je aplikace otevřená; nainstalovaná aplikace v Chrome umí i občasnou ranní a večerní připomínku.
- **Google Fit / Health Connect:** Google Fit API se ruší a Health Connect je jen pro nativní aplikace v Androidu, proto import z exportu dat.
- **GPS se zhasnutým displejem:** prohlížeč polohu nedostává, proto aplikace během záznamu drží displej rozsvícený.
