// Návody ke cvikům: pozice kloubů z boku (viewBox 200×200, podlaha y=190), dvě krajní polohy, mezi nimi se animuje
const EXG={
drep:{n:'Dřep',sv:'stehna, hýždě, střed těla',
 st:['Chodidla na šíři ramen, špičky mírně ven.','Nadechni se a zpevni břicho, jako bys čekal ránu do žaludku.','Posílej zadek dozadu a dolů jako na židli, kolena jdou ve směru špiček.','Jdi aspoň do vodorovné polohy stehen, pokud udržíš rovná záda.','Odraz se celými chodidly nahoru a vydechni.'],
 ch:['Kolena padají dovnitř → aktivně je tlač ven nad špičky.','Paty se zvedají → váha na celém chodidle, klidně zkrať rozsah.','Kulatá záda dole → nechoď tak hluboko, hrudník drž nahoře.','Pád dolů → 2 s dolů, plynule nahoru.'],
 br:'Nádech nahoře, zadrž při cestě dolů, výdech při zvedání.',
 p:[{H:[100,40],N:[100,58],P:[100,110],K:[102,150],A:[100,188],E:[120,62],W:[140,62]},{H:[124,93],N:[113,108],P:[80,148],K:[118,154],A:[100,188],E:[133,112],W:[153,110]}]},
drepOsa:{n:'Dřep s osou',sv:'stehna, hýždě, záda, střed těla',
 st:['Osa leží na trapézech (svaly pod krkem), ne na krční páteři.','Úchop o něco širší než ramena, lokty pod osou, lopatky stažené.','Vykroč ze stojanu dvěma krátkými kroky, chodidla na šíři ramen.','Nádech, zpevni břicho, posílej zadek dozadu a dolů.','Stehna aspoň do vodorovné polohy, pak se odraz nahoru.'],
 ch:['Osa na krku → posuň ji níž na trapézy.','Kolena padají dovnitř → tlač je ven.','Předklon a kulatá záda → lehčí váha, hrudník nahoru.','Paty se zvedají → váha na celém chodidle.'],
 br:'Velký nádech nahoře, zadrž dolů, výdech v horní polovině.',sf:'Cvič v kleci se zarážkami nastavenými těsně pod spodní polohu.',pr:{bar:1},
 p:[{H:[100,40],N:[100,58],P:[100,110],K:[102,150],A:[100,188],E:[86,74],W:[96,54]},{H:[124,93],N:[113,108],P:[80,148],K:[118,154],A:[100,188],E:[99,124],W:[109,104]}]},
kliky:{n:'Kliky',sv:'prsa, ramena, triceps, střed těla',
 st:['Dlaně o něco šířeji než ramena, prsty dopředu.','Tělo v jedné linii od hlavy po paty — zpevni břicho a hýždě.','Spouštěj hrudník k zemi, lokty míří asi 45° od těla.','Dole se hrudníkem skoro dotkneš země, pak vytlač nahoru.'],
 ch:['Propadlá bedra → víc zpevni břicho a hýždě.','Zadek trčí nahoru → srovnej tělo do linie.','Lokty do stran v pravém úhlu → bolí ramena, dej je blíž k tělu.','Hlava padá dolů → dívej se kousek před ruce.'],
 br:'Nádech dolů, výdech nahoru.',f:[3,5],
 p:[{H:[44,124],N:[58,132],P:[118,156],K:[152,170],A:[186,184],E:[59,160],W:[60,188]},{H:[44,162],N:[58,170],P:[118,177],K:[152,180],A:[186,184],E:[82,166],W:[60,188]}]},
vypad:{n:'Výpady',sv:'stehna, hýždě',
 st:['Stoj vzpřímeně, ruce volně nebo v bok.','Udělej velký krok vpřed.','Pokrč obě kolena, zadní koleno klesá skoro k zemi.','Přední koleno zůstává nad kotníkem, trup vzpřímený.','Odraz se přední nohou zpět nahoru.'],
 ch:['Přední koleno jde přes špičku nebo dovnitř → delší krok, koleno nad kotník.','Krátký krok → zbytečně zatěžuje koleno.','Trup padá dopředu → hrudník nahoru, dívej se před sebe.','Zadní koleno bouchá o zem → zastav těsně nad ní.'],
 br:'Nádech dolů, výdech při odrazu.',
 p:[{H:[94,42],N:[94,60],P:[94,112],K:[118,146],A:[130,188],K2:[82,148],A2:[58,184],E:[96,86],W:[98,110]},{H:[92,70],N:[92,88],P:[92,140],K:[130,150],A:[130,188],K2:[88,178],A2:[56,186],E:[94,114],W:[96,138]}]},
pritah:{n:'Přítahy v předklonu',sv:'záda, zadní ramena, biceps',
 st:['Mírně pokrč kolena a předkloň se v kyčlích asi o 45°, záda rovná.','Závaží (lahve, jednoručky, batoh) visí pod rameny.','Přitáhni je k pupíku, lokty jedou těsně podél těla.','Nahoře stáhni lopatky k sobě a krátce podrž.','Pomalu spusť dolů.'],
 ch:['Kulatá záda → hrudník dopředu, menší předklon.','Švihání trupem → lehčí váha, trup drž v klidu.','Táhneš jen rukama → mysli na lopatky a lokty.','Krčení ramen k uším → ramena drž dole.'],
 br:'Výdech při přitažení, nádech při spouštění.',pr:{db:1},
 p:[{H:[134,64],N:[121,77],P:[84,114],K:[108,150],A:[100,188],E:[122,105],W:[123,133]},{H:[134,64],N:[121,77],P:[84,114],K:[108,150],A:[100,188],E:[98,92],W:[112,116]}]},
most:{n:'Most (hýždě)',sv:'hýždě, zadní strana stehen, střed těla',
 st:['Lehni na záda, kolena pokrč, chodidla na šíři boků blízko zadku.','Ruce volně podél těla.','Zatlač patami do země a zvedni pánev, až ramena, boky a kolena tvoří linii.','Nahoře pevně stiskni hýždě 1–2 s.','Pomalu dolů, pánví se jen lehce dotkni země.'],
 ch:['Prohnutí v bedrech nahoře → nejdi výš, než dovolí hýždě, zpevni břicho.','Tlačíš špičkami → váha na patách.','Rychlé opakování → nahoře vždy podrž.'],
 br:'Výdech nahoru, nádech dolů.',
 p:[{H:[34,176],N:[52,180],P:[110,182],K:[142,150],A:[160,188],E:[80,184],W:[104,186]},{H:[34,176],N:[52,180],P:[108,156],K:[146,148],A:[160,188],E:[80,184],W:[104,186]}]},
prkno:{n:'Prkno',sv:'střed těla, břicho, ramena',
 st:['Lokty pod rameny, předloktí rovnoběžně na zemi.','Natáhni nohy, opři se o špičky.','Tělo v jedné linii, stáhni pupík a stiskni hýždě.','Klidně dýchej a drž.'],
 ch:['Prohnutá bedra → víc stáhni břicho a hýždě.','Zadek nahoře → srovnej do linie.','Hlava visí → krk prodloužení páteře.','Zadržený dech → dýchej klidně a pravidelně.'],
 br:'Klidně a pravidelně, nezadržuj dech.',f:[3,5],
 p:[{H:[40,150],N:[56,160],P:[116,166],K:[152,174],A:[186,182],E:[58,186],W:[86,188]},{H:[40,149],N:[56,159],P:[116,163],K:[152,173],A:[186,182],E:[58,186],W:[86,188]}]},
bench:{n:'Bench press',sv:'prsa, přední ramena, triceps',
 st:['Lehni na lavici, oči pod osou, chodidla pevně na zemi.','Stáhni lopatky k sobě a dolů, v hrudní páteři mírný oblouk.','Úchop o něco širší než ramena, sundej osu nad ramena.','Spouštěj ji ke spodní části hrudníku, lokty asi 45–70° od těla.','Lehce se dotkni hrudníku a vytlač nahoru.'],
 ch:['Odraz osy od hrudníku → kontrolovaně, krátký dotek.','Zadek se zvedá z lavice → chodidla tlač do země, zadek zůstává dole.','Lokty do stran v pravém úhlu → přitáhni je víc k tělu.','Zalomená zápěstí → osa leží nad předloktím.'],
 br:'Nádech dolů, výdech při tlaku nahoru.',sf:'S těžší vahou vždy s jistícím parťákem nebo v kleci se zarážkami.',pr:{bench:[30,150,120],bar:1},
 p:[{H:[36,140],N:[54,144],P:[112,146],K:[150,148],A:[158,188],E:[56,116],W:[57,88]},{H:[36,140],N:[54,144],P:[112,146],K:[150,148],A:[158,188],E:[72,158],W:[62,132]}]},
rdl:{n:'Rumunský mrtvý tah',sv:'zadní strana stehen, hýždě, spodní záda',
 st:['Stoj na šíři boků, osa u stehen, úchop na šíři ramen.','Kolena lehce pokrč a v tomhle úhlu je nech.','Posílej boky dozadu, osa klouže těsně po stehnech dolů.','Jdi, dokud cítíš tah v zadní straně stehen (obvykle těsně pod kolena), záda rovná.','Vrať se nahoru tím, že zatlačíš boky dopředu.'],
 ch:['Kulatá záda → menší rozsah a lehčí váha.','Osa daleko od nohou → drž ji u těla.','Dřepuješ místo předklonu → kolena se skoro nehýbou, pohyb jde z boků.','Záklon nahoře → nahoře jen stůj rovně.'],
 br:'Nádech a zpevnění nahoře, výdech při návratu.',pr:{bar:1},
 p:[{H:[100,40],N:[100,58],P:[100,110],K:[104,150],A:[100,188],E:[101,86],W:[102,112]},{H:[139,80],N:[123,88],P:[78,114],K:[112,150],A:[100,188],E:[121,114],W:[118,142]}]},
legpress:{n:'Leg press',sv:'stehna, hýždě',
 st:['Záda a zadek opři celou plochou o opěradlo.','Chodidla na šíři ramen doprostřed plošiny.','Odjisti a pomalu spouštěj, dokud se pánev neodlepuje (kolena asi v pravém úhlu).','Vytlač plošinu zpět, kolena nahoře nepropínej.'],
 ch:['Zadek se dole odlepuje → zkrať rozsah.','Propnutá kolena nahoře → nech je mírně pokrčená.','Kolena padají dovnitř → tlač je ven.','Malý rozsah s velkou váhou → raději lehčí a celý pohyb.'],
 br:'Nádech dolů, výdech při tlaku.',f:[4,-8],pr:{legpress:1},
 p:[{H:[28,88],N:[38,110],P:[66,160],K:[108,132],A:[146,108],E:[56,140],W:[74,160]},{H:[28,88],N:[38,110],P:[66,160],K:[84,118],A:[122,132],E:[56,140],W:[74,160]}]},
tlak:{n:'Tlaky s jednoručkami nad hlavu',sv:'ramena, triceps',
 st:['Sedni na lavici s opěrkou, jednoručky u ramen, dlaně dopředu.','Zpevni břicho, záda opři.','Tlač nahoru, až se ruce skoro propnou nad hlavou.','Pomalu zpět k ramenům.'],
 ch:['Záklon a prohnutá bedra → zpevni břicho, záda na opěrce.','Lokty moc vzadu → lehce před tělem.','Švih nohama → lehčí váha.'],
 br:'Výdech nahoru, nádech dolů.',pr:{seat:1,db:1},
 p:[{H:[94,76],N:[94,94],P:[96,146],K:[134,148],A:[134,188],E:[80,112],W:[88,92]},{H:[94,76],N:[94,94],P:[96,146],K:[134,148],A:[134,188],E:[92,68],W:[96,42]}]},
kladka:{n:'Stahování kladky',sv:'široký sval zádový, biceps',
 st:['Nastav opěrky stehen, aby tě držely na sedačce.','Chyť osu široce, mírně se zakloň.','Stahuj osu k horní části hrudníku, lokty jdou dolů a dozadu.','Pomalu ji pusť nahoru, až se ruce natáhnou.'],
 ch:['Stahování za hlavu → vždy před obličej k hrudníku.','Velký záklon a švih → lehčí váha.','Ramena u uší → nejdřív stáhni lopatky dolů.','Taháš bicepsy → mysli na lokty, ruce jsou jen háky.'],
 br:'Výdech při stahování, nádech nahoru.',pr:{seat:1,cable:1},
 p:[{H:[96,76],N:[94,94],P:[96,146],K:[134,148],A:[134,188],E:[100,66],W:[104,40]},{H:[90,76],N:[90,94],P:[96,146],K:[134,148],A:[134,188],E:[82,118],W:[98,100]}]},
vypadDb:{n:'Výpady s jednoručkami',sv:'stehna, hýždě',
 st:['Jednoručky drž volně podél těla.','Udělej velký krok vpřed.','Zadní koleno klesá skoro k zemi, přední zůstává nad kotníkem.','Trup vzpřímený, odraz se přední nohou zpět.'],
 ch:['Přední koleno dovnitř nebo přes špičku → delší krok.','Trup padá dopředu → hrudník nahoru.','Ztráta rovnováhy → chodidla mírně od sebe do stran, jako na kolejích.'],
 br:'Nádech dolů, výdech nahoru.',pr:{db:1},
 p:[{H:[94,42],N:[94,60],P:[94,112],K:[118,146],A:[130,188],K2:[82,148],A2:[58,184],E:[95,88],W:[96,116]},{H:[92,70],N:[92,88],P:[92,140],K:[130,150],A:[130,188],K2:[88,178],A2:[56,186],E:[93,116],W:[94,144]}]},
zakop:{n:'Zakopávání na stroji',sv:'zadní strana stehen',
 st:['Lehni na břicho, polštář nad patami, kolena těsně za hranou lavice.','Chyť madla a přitlač pánev k lavici.','Přitáhni paty k zadku a nahoře krátce podrž.','Pomalu, 2–3 s, spouštěj dolů.'],
 ch:['Pánev se zvedá → lehčí váha.','Švih → plynulý pohyb.','Rychlé spouštění → brzdi celou cestu dolů.'],
 br:'Výdech při přitažení, nádech dolů.',f:[2,8],pr:{bench:[20,150,126],pad:1},
 p:[{H:[28,138],N:[44,144],P:[104,146],K:[146,147],A:[186,148],E:[44,164],W:[26,166]},{H:[28,138],N:[44,144],P:[104,146],K:[146,147],A:[156,110],E:[44,164],W:[26,166],f:[8,-2]}]},
biceps:{n:'Biceps + triceps',sv:'biceps, triceps',
 st:['Biceps: stoj rovně, lokty u těla, zvedej závaží k ramenům bez švihu, pomalu spouštěj.','Triceps na kladce: lokty přilepené k tělu, propni ruce dolů, nahoru jen do pravého úhlu.','Oba cviky dělej pomalu, 2 s dolů.'],
 ch:['Švihání trupem → lehčí váha.','Lokty jdou dopředu → drž je u boků.','Krátký rozsah → celé opakování.'],
 br:'Výdech při zátěži, nádech zpět.',pr:{db:1},
 p:[{H:[100,40],N:[100,58],P:[100,110],K:[102,150],A:[100,188],E:[102,86],W:[104,114]},{H:[100,40],N:[100,58],P:[100,110],K:[102,150],A:[100,188],E:[102,86],W:[122,70]}]}};
Object.assign(EXG,{
kocka:{n:'Kočka a kráva',sv:'páteř, střed těla',mob:1,
 st:['Klekni na všechny čtyři: dlaně pod rameny, kolena pod boky.','S nádechem prohni záda dolů a zvedni hlavu (kráva).','S výdechem vyhrb záda ke stropu a hlavu sklop (kočka).','Pohybuj se pomalu, obratel po obratli.'],
 ch:['Pohyb jen v krku → hýbej celou páteří.','Spěch → 3–4 s na každou polohu.'],br:'Nádech do prohnutí, výdech do vyhrbení.',mu:['back','core'],lat:{E:15,W:14,K:9,A:9},f:[6,-1],
 p:[{H:[52,120],N:[66,134],M:[94,152],P:[122,146],K:[122,186],A:[158,188],E:[66,160],W:[66,186]},{H:[58,154],N:[68,136],M:[94,120],P:[122,146],K:[122,186],A:[158,188],E:[67,161],W:[66,186]}]},
kycle:{n:'Protažení kyčlí',sv:'flexory kyčle, přední stehna',mob:1,
 st:['Klekni do výpadu: přední noha vpředu, zadní koleno na podložce.','Stáhni hýždě zadní nohy a posuň pánev vpřed, dokud necítíš tah v přední části kyčle.','Zvedni ruku na straně zadní nohy nad hlavu.','Drž a klidně dýchej, pak vyměň strany.'],
 ch:['Prohýbáš se v bedrech → stáhni břicho a hýždě.','Přední koleno přes špičku → delší krok.'],br:'Klidně, s každým výdechem povol o kousek.',mu:['quad'],lat:{K:9,A:9},
 p:[{H:[92,78],N:[92,96],P:[92,148],K:[132,150],A:[130,188],K2:[84,186],A2:[52,188],E:[80,120],W:[92,146]},{H:[102,82],N:[102,100],P:[102,152],K:[132,150],A:[130,188],K2:[84,186],A2:[52,188],E:[104,70],W:[106,44]}]},
ramena:{n:'Ramena u zdi',sv:'ramena, horní záda',mob:1,view:-1.5708,
 st:['Stoupni si zády ke zdi, paty kousek od ní.','Ruce dej do tvaru W, lokty a zápěstí opři o zeď.','Pomalu suň ruce nahoru, až jsou nad hlavou, pak zpět do W.','Bedra drž u zdi.'],
 ch:['Bedra se odlepují → zpevni břicho, zmenši rozsah.','Lokty odjíždějí od zdi → jdi jen tak vysoko, jak udržíš kontakt.'],br:'Výdech nahoru, nádech dolů.',mu:['shoulder','back'],
 p:[{H:[100,40],N:[100,58],P:[100,110],K:[102,150],A:[100,188],E:[100,76],W:[100,52],L:{E:36,W:34}},{H:[100,40],N:[100,58],P:[100,110],K:[102,150],A:[100,188],E:[100,36],W:[100,16],L:{E:24,W:12}}]},
predklon:{n:'Předklon',sv:'zadní strana stehen, záda',mob:1,
 st:['Stoj na šíři boků, kolena lehce povolená.','Posílej boky dozadu a nech ruce klouzat po stehnech k holením.','Dole chvíli zůstaň a dýchej do zad.','Pomalu se vrať nahoru.'],
 ch:['Natlačuješ se do hloubky s kulatými zády → stačí tah v zadní straně stehen.','Propnutá kolena → lehce je povol.'],br:'Výdech dolů, nádech nahoru.',mu:['ham','glute'],
 p:[{H:[100,40],N:[100,58],P:[100,110],K:[104,150],A:[100,188],E:[101,86],W:[102,112]},{H:[145,96],N:[128,99],P:[78,112],K:[106,150],A:[100,188],E:[128,127],W:[128,155]}]}});
const MOB=['kocka','kycle','ramena','predklon','most'];
const GKEY={'Dřepy':'drep','Kliky':'kliky','Výpady':'vypad','Přítahy':'pritah','Most':'most','Prkno':'prkno','Dřep s osou':'drepOsa','Bench press':'bench','Přítahy v předklonu':'pritah',
 'Rumunský mrtvý tah':'rdl','Plank':'prkno','Leg press':'legpress','Tlaky s jednoručkami nad hlavu':'tlak','Stahování kladky':'kladka','Výpady s jednoručkami':'vypadDb','Zakopávání na stroji':'zakop','Biceps + triceps na kladce':'biceps'};
// ---- rozšíření: svaly, úhly, chyby, šířky (3D) ----
const EXT={
drep:{mu:['quad','glute','core'],ang:'K',goal:['lt',100,'stehna aspoň vodorovně'],lat:{K:14,A:13},bad:{t:'Kolena padají dovnitř a kulatá záda',lat:{K:4},B:{M:[90,123],H:[122,104]}}},
drepOsa:{mu:['quad','glute','core','back'],ang:'K',goal:['lt',100,'stehna aspoň vodorovně'],lat:{K:14,A:13,W:24,E:26},bad:{t:'Kolena padají dovnitř a kulatá záda',lat:{K:4},B:{M:[90,123],H:[122,104]}}},
kliky:{mu:['chest','tri','shoulder','core'],ang:'E',goal:['lt',100,'loket asi v pravém úhlu'],lat:{W:24,E:24},bad:{t:'Propadlá bedra a lokty do stran',lat:{E:38},A:{P:[118,166],K:[152,176]},B:{P:[118,186],K:[152,186]}}},
vypad:{mu:['quad','glute'],ang:'K',goal:['lt',110,'přední koleno asi 90°'],lat:{K:9,A:9},bad:{t:'Přední koleno daleko přes špičku',B:{P:[104,140],K:[146,148]}}},
pritah:{mu:['back','bi','shoulder'],ang:'E',lat:{W:16,E:19},bad:{t:'Kulatá záda',A:{M:[94,86],H:[130,74]},B:{M:[94,86],H:[130,74]}}},
most:{mu:['glute','ham','core'],ang:'P',goal:['gt',160,'boky propnuté do linie'],lat:{E:22,W:24,K:12,A:12},bad:{t:'Prohnutí v bedrech nahoře',B:{P:[106,140],M:[80,160]}}},
prkno:{mu:['core','shoulder'],ang:'P',goal:['gt',168,'tělo rovné jako prkno'],lat:{E:15,W:12},bad:{t:'Propadlá bedra',A:{P:[116,178],M:[86,172]},B:{P:[116,179],M:[86,173]}}},
bench:{mu:['chest','tri','shoulder'],ang:'E',lat:{W:30,E:30},bad:{t:'Zadek se zvedá a lokty do stran',lat:{E:42},A:{P:[112,132]},B:{P:[112,128]}}},
rdl:{mu:['ham','glute','back'],ang:'P',lat:{W:17,E:19},bad:{t:'Kulatá záda',B:{M:[106,94],H:[134,98]}}},
legpress:{mu:['quad','glute'],ang:'K',goal:['lt',100,'koleno asi v pravém úhlu'],lat:{K:13,A:14},bad:{t:'Zadek se dole odlepuje',B:{P:[76,146],M:[60,126]}}},
tlak:{mu:['shoulder','tri'],ang:'E',lat:{E:26,W:22},bad:{t:'Záklon a prohnutá záda',A:{N:[86,96],H:[82,78],M:[97,124]},B:{N:[86,96],H:[82,78],M:[97,124]}}},
kladka:{mu:['back','bi'],ang:'E',lat:{W:38,E:34},bad:{t:'Velký záklon a švih',B:{N:[74,100],H:[66,86],M:[86,124]}}},
vypadDb:{mu:['quad','glute'],ang:'K',goal:['lt',110,'přední koleno asi 90°'],lat:{K:9,A:9,W:22},bad:{t:'Přední koleno daleko přes špičku',B:{P:[104,140],K:[146,148]}}},
zakop:{mu:['ham'],ang:'K',goal:['lt',80,'paty co nejblíž k zadku'],lat:{E:20,W:18},bad:{t:'Pánev se zvedá z lavice',B:{P:[104,130],M:[74,136]}}},
biceps:{mu:['bi'],ang:'E',goal:['lt',60,'plný rozsah nahoru'],lat:{W:20,E:20},bad:{t:'Švihání trupem',B:{N:[92,60],H:[90,42],M:[96,86],E:[94,88],W:[114,72]}}}};
for(const k in EXT)Object.assign(EXG[k],EXT[k]);
// ---- vlastní 3D renderer (pravoúhlá projekce, otáčení kolem svislé osy, mírný nadhled) ----
const LAT0={sh:17,hip:10,K:11,A:12,E:21,W:19};
const PER=3200,SC=.9,PHI=.2,OY=14;
function lerp2(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
function poseOf(ex,t,bad){
  const bA=bad&&ex.bad?ex.bad.A||{}:{},bB=bad&&ex.bad?ex.bad.B||{}:{};
  const A={...ex.p[0],...bA},B={...ex.p[1],...bB},o={};
  for(const k of new Set([...Object.keys(A),...Object.keys(B)])){if(k==='f'||k==='L')continue;const x=A[k]||B[k],y=B[k]||A[k];o[k]=lerp2(x,y,t)}
  o.f=lerp2(A.f||ex.f||[12,0],B.f||ex.f||[12,0],t);
  if(!o.K2)o.K2=o.K;if(!o.A2)o.A2=o.A;if(!o.E2)o.E2=o.E;if(!o.W2)o.W2=o.W;
  if(!o.M){o.M=lerp2(o.N,o.P,.5)}
  if(A.L||B.L){o.Lx={};const la=A.L||B.L,lb=B.L||A.L;for(const k in la)o.Lx[k]=la[k]+((lb[k]??la[k])-la[k])*t}
  return o}
function latOf(ex,bad){return{...LAT0,...(ex.lat||{}),...(bad&&ex.bad&&ex.bad.lat||{})}}
function mkProj(th){const c=Math.cos(th),s=Math.sin(th),cp=Math.cos(PHI),sp=Math.sin(PHI);
  return v=>{const X=v[0]-100,Y=v[1],Z=v[2],x=X*c+Z*s,z=-X*s+Z*c;return[100+x*SC,OY+(Y*cp+z*sp)*SC,z]}}
function joints(o,L){const p=(q,z)=>[q[0],q[1],z],add=(a,f)=>[a[0]+f[0],a[1]+f[1]];
  return{H:p(o.H,0),N:p(o.N,0),M:p(o.M,0),P:p(o.P,0),Sr:p(o.N,L.sh),Sl:p(o.N,-L.sh),Hr:p(o.P,L.hip),Hl:p(o.P,-L.hip),
   Kr:p(o.K,L.K),Kl:p(o.K2,-L.K),Ar:p(o.A,L.A),Al:p(o.A2,-L.A),Fr:p(add(o.A,o.f),L.A),Fl:p(add(o.A2,o.f),-L.A),
   Er:p(o.E,L.E),El:p(o.E2,-L.E),Wr:p(o.W,L.W),Wl:p(o.W2,-L.W)}}
function ang3(a,b,c){const u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[c[0]-b[0],c[1]-b[1],c[2]-b[2]];const d=u[0]*v[0]+u[1]*v[1]+u[2]*v[2],n=Math.hypot(...u)*Math.hypot(...v);return n?Math.acos(Math.max(-1,Math.min(1,d/n)))*180/Math.PI:0}
const r1=v=>v.toFixed(1);
function renderFig(st,t,tg){
  const ex=st.ex,bad=st.bad,o=poseOf(ex,t,bad),L={...latOf(ex,bad),...(o.Lx||{})},J=joints(o,L),pj=mkProj(st.th),Q={};for(const k in J)Q[k]=pj(J[k]);
  const pr=ex.pr||{},prims=[],mu=new Set(ex.mu||[]),inten=.3+.6*t;
  const cap=(a,b,w,col,tags,extra)=>{const z=(a[2]+b[2])/2;prims.push({k:'c',a,b,w,col,z,hl:!extra});if(tags&&tags.some(x=>mu.has(x)))prims.push({k:'m',a,b,w,z:z+.01})};
  const ball=(p,r,col,tags,z)=>{prims.push({k:'b',p,r,col,z:z??p[2]})};
  const tone=z=>z<-3?'var(--figd)':'var(--fig)';
  // podlaha a stín
  let s='';const cp=Math.cos(PHI);
  for(let x=-80;x<=80;x+=20){const a=pj([100+x,190,-50]),b=pj([100+x,190,50]);s+=`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="var(--mut)" stroke-opacity=".16"/>`}
  for(let z=-50;z<=50;z+=25){const a=pj([20,190,z]),b=pj([180,190,z]);s+=`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="var(--mut)" stroke-opacity=".16"/>`}
  const sh=pj([o.P[0],190,0]);s+=`<ellipse cx="${r1(sh[0])}" cy="${r1(sh[1])}" rx="${r1(44+Math.abs(Math.sin(st.th))*-10)}" ry="9" fill="#000" opacity=".28"/>`;
  // vybavení
  const box=(x1,x2,y1,y2,zz,col)=>{const c=[[x1,y1,-zz],[x2,y1,-zz],[x2,y1,zz],[x1,y1,zz]].map(pj),f=[[x1,y1,zz],[x2,y1,zz],[x2,y2,zz],[x1,y2,zz]].map(pj),b=[[x1,y1,-zz],[x2,y1,-zz],[x2,y2,-zz],[x1,y2,-zz]].map(pj),l=[[x1,y1,-zz],[x1,y1,zz],[x1,y2,zz],[x1,y2,-zz]].map(pj),r=[[x2,y1,-zz],[x2,y1,zz],[x2,y2,zz],[x2,y2,-zz]].map(pj);
    for(const [P,sh2] of [[c,1],[f,.8],[b,.8],[l,.65],[r,.65]])prims.push({k:'p',pts:P,col,op:sh2,z:P.reduce((a,q)=>a+q[2],0)/4-(P===c?0:2)})};
  if(pr.bench){const[x,y,w]=pr.bench;box(x,x+w,y,y+8,16,'var(--eq)');for(const xx of[x+10,x+w-10])for(const zz of[-11,11])cap(pj([xx,y+8,zz]),pj([xx,190,zz]),4,'var(--eq2)',null,1)}
  if(pr.seat){box(78,132,150,157,16,'var(--eq)');box(72,79,68,150,14,'var(--eq)');cap(pj([104,157,0]),pj([104,190,0]),5,'var(--eq2)',null,1)}
  if(pr.legpress){const bk=[[20,96],[60,168]];for(const zz of[-18,18])cap(pj([bk[0][0],bk[0][1],zz]),pj([bk[1][0],bk[1][1],zz]),5,'var(--eq2)',null,1);
    prims.push({k:'p',pts:[[20,96,-18],[60,168,-18],[60,168,18],[20,96,18]].map(pj),col:'var(--eq)',op:.9,z:-1});prims.push({k:'p',pts:[[60,168,-18],[96,168,-18],[96,168,18],[60,168,18]].map(pj),col:'var(--eq)',op:1,z:0});
    for(const zz of[-22,22])cap(pj([110,160,zz]),pj([196,104,zz]),3,'var(--eq2)',null,1);
    const A=o.A,c0=[A[0]+4,A[1]-3],n=[.55,.84];prims.push({k:'p',pts:[[c0[0]-n[0]*22,c0[1]-n[1]*22,-24],[c0[0]+n[0]*22,c0[1]+n[1]*22,-24],[c0[0]+n[0]*22,c0[1]+n[1]*22,24],[c0[0]-n[0]*22,c0[1]-n[1]*22,24]].map(pj),col:'var(--red)',op:.85,z:30})}
  if(pr.cable){const top=pj([104,8,0]),mid=pj([(o.W[0]+o.W2[0])/2,(o.W[1]+o.W2[1])/2,0]);ball(top,5,'var(--eq2)');prims.push({k:'l',a:top,b:mid,z:-40});
    cap(pj([o.W[0],o.W[1],-44]),pj([o.W[0],o.W[1],44]),4,'var(--eq2)',null,1)}
  if(pr.pullbar){cap(pj([100,o.W[1]-2,-62]),pj([100,o.W[1]-2,62]),5,'var(--eq2)',null,1);for(const zz of[-62,62])cap(pj([100,o.W[1]-2,zz]),pj([100,190,zz]),5,'var(--eq2)',null,1)}
  if(pr.incl){prims.push({k:'p',pts:[[85,166,-17],[85,166,17],[57,108,17],[57,108,-17]].map(pj),col:'var(--eq)',op:.95,z:-2});box(85,128,164,170,16,'var(--eq)');cap(pj([104,170,0]),pj([104,190,0]),5,'var(--eq2)',null,1);cap(pj([70,136,0]),pj([70,190,0]),5,'var(--eq2)',null,1)}
  if(pr.row){box(40,96,160,168,15,'var(--eq)');cap(pj([68,168,0]),pj([68,190,0]),5,'var(--eq2)',null,1);box(146,152,146,180,18,'var(--eq2)');const top=pj([194,128,0]);ball(top,5,'var(--eq2)');prims.push({k:'l',a:top,b:pj([o.W[0],o.W[1],0]),z:-40});cap(pj([o.W[0],o.W[1],-10]),pj([o.W[0],o.W[1],10]),5,'var(--red)',null,1)}
  if(pr.step){const[x,y,w]=pr.step;box(x,x+w,y,190,22,'var(--eq)')}
  if(pr.box){const[x,y,w]=pr.box;box(x,x+w,y,190,22,'var(--eq)')}
  if(pr.dip){for(const zz of[-30,30]){cap(pj([62,116,zz]),pj([146,116,zz]),5,'var(--eq2)',null,1);cap(pj([70,116,zz]),pj([70,190,zz]),4,'var(--eq2)',null,1);cap(pj([138,116,zz]),pj([138,190,zz]),4,'var(--eq2)',null,1)}}
  if(pr.fp){const top=pj([196,50,0]);ball(top,5,'var(--eq2)');prims.push({k:'l',a:top,b:pj([(o.W[0]+o.W2[0])/2,(o.W[1]+o.W2[1])/2,0]),z:-40})}
  if(pr.db1){const a=pj([o.W[0],o.W[1]-9,0]),b=pj([o.W[0],o.W[1]+9,0]);cap(a,b,4,'var(--eq2)',null,1);prims.push({k:'c',a:pj([o.W[0],o.W[1]-10,-7]),b:pj([o.W[0],o.W[1]-10,7]),w:9,col:'var(--red)',z:a[2]+5,hl:1});prims.push({k:'c',a:pj([o.W[0],o.W[1]+10,-7]),b:pj([o.W[0],o.W[1]+10,7]),w:9,col:'var(--red)',z:b[2]+5,hl:1})}
  if(pr.wall){prims.push({k:'p',pts:[[66,20,-40],[66,20,40],[66,190,40],[66,190,-40]].map(pj),col:'var(--eq)',op:.6,z:-60})}
  if(pr.kb){const c=pj([o.W[0],o.W[1]+12,0]);prims.push({k:'b',p:c,r:11,col:'var(--red)',z:c[2]+30});cap(pj([o.W[0],o.W[1],-6]),pj([o.W[0],o.W[1],6]),4,'var(--eq2)',null,1)}
  // tělo
  cap(Q.N,Q.M,26,'var(--fig)',['chest','back']);cap(Q.M,Q.P,23,'var(--fig)',['core','back']);
  cap(Q.Sl,Q.Sr,13,'var(--fig)');cap(Q.Hl,Q.Hr,16,'var(--fig)');cap(Q.N,Q.H,8,'var(--fig)');
  prims.push({k:'h',p:Q.H,r:11,z:Q.H[2]});
  for(const sd of['l','r']){const S=Q['S'+sd],Hh=Q['H'+sd],K=Q['K'+sd],A=Q['A'+sd],F=Q['F'+sd],E=Q['E'+sd],W=Q['W'+sd],tn=tone((K[2]+E[2])/2);
    cap(Hh,K,16,tn,['quad','ham']);cap(K,A,12,tn,['calf']);cap(A,F,8,tn);cap(S,E,12,tn,['bi','tri']);cap(E,W,10,tn);ball(W,5.5,tn);
    if(mu.has('shoulder'))prims.push({k:'mb',p:S,r:9,z:S[2]+.02});
    if(mu.has('glute')){const g=pj([o.P[0]-7,o.P[1]+2,(sd==='r'?1:-1)*L.hip]);prims.push({k:'mb',p:g,r:10,z:g[2]+.02})}}
  // závaží
  if(pr.bar){const bl=pj([o.W[0],o.W[1],-54]),br=pj([o.W[0],o.W[1],54]);cap(bl,br,4,'var(--eq2)',null,1);
    for(const zz of[-44,-50,44,50]){const c=pj([o.W[0],o.W[1],zz]);prims.push({k:'pl',p:c,r:Math.abs(zz)===44?17:13,z:c[2]})}}
  if(pr.db||pr.dbR)for(const sd of(pr.dbR?['r']:['l','r'])){const W=J['W'+sd],a=pj([W[0],W[1],W[2]-9]),b=pj([W[0],W[1],W[2]+9]);cap(a,b,4,'var(--eq2)',null,1);prims.push({k:'pl',p:a,r:6.5,z:a[2]});prims.push({k:'pl',p:b,r:6.5,z:b[2]})}
  if(pr.pad){const a=pj([o.A[0]+4,o.A[1]+6,-16]),b=pj([o.A[0]+4,o.A[1]+6,16]);prims.push({k:'c',a,b,w:13,col:'var(--red)',z:(a[2]+b[2])/2+1,hl:1})}
  prims.sort((a,b)=>a.z-b.z);
  const ln=(a,b,w,col,ex2)=>`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${ex2||''}/>`;
  // duch (předchozí poloha)
  if(tg!=null&&st.labels){const og=poseOf(ex,tg,bad),Jg=joints(og,L),G={};for(const k in Jg)G[k]=pj(Jg[k]);
    s+=`<g opacity=".16" stroke="var(--cyan)">`+[[G.N,G.P],[G.Hr,G.Kr],[G.Kr,G.Ar],[G.Sr,G.Er],[G.Er,G.Wr],[G.Hl,G.Kl],[G.Kl,G.Al],[G.Sl,G.El],[G.El,G.Wl]].map(([a,b])=>ln(a,b,6,'var(--cyan)')).join('')+`<circle cx="${r1(G.H[0])}" cy="${r1(G.H[1])}" r="9" fill="var(--cyan)"/></g>`}
  for(const p of prims){
    if(p.k==='c'){s+=ln(p.a,p.b,p.w,p.col);if(p.hl&&p.w>7&&p.col!=='var(--red)')s+=ln(p.a,p.b,p.w*.3,'rgba(255,255,255,.32)',` transform="translate(${r1(-p.w*.14)} ${r1(-p.w*.16)})"`)}
    else if(p.k==='m')s+=ln(p.a,p.b,p.w+6,'var(--red)',` opacity="${r1(inten*.35)}"`)+ln(p.a,p.b,p.w-3,'var(--red)',` opacity="${r1(inten*.75)}"`);
    else if(p.k==='mb')s+=`<circle cx="${r1(p.p[0])}" cy="${r1(p.p[1])}" r="${p.r+3}" fill="var(--red)" opacity="${r1(inten*.3)}"/><circle cx="${r1(p.p[0])}" cy="${r1(p.p[1])}" r="${p.r-2}" fill="var(--red)" opacity="${r1(inten*.7)}"/>`;
    else if(p.k==='b')s+=`<circle cx="${r1(p.p[0])}" cy="${r1(p.p[1])}" r="${p.r}" fill="${p.col}"/>`;
    else if(p.k==='h')s+=`<circle cx="${r1(p.p[0])}" cy="${r1(p.p[1])}" r="${p.r}" fill="var(--fig)"/><circle cx="${r1(p.p[0]-3)}" cy="${r1(p.p[1]-4)}" r="4" fill="rgba(255,255,255,.35)"/>`;
    else if(p.k==='p')s+=`<polygon points="${p.pts.map(q=>r1(q[0])+','+r1(q[1])).join(' ')}" fill="${p.col}" opacity="${p.op}"/>`;
    else if(p.k==='pl'){const rx=Math.max(3,p.r*Math.abs(Math.cos(st.th)));s+=`<ellipse cx="${r1(p.p[0])}" cy="${r1(p.p[1])}" rx="${r1(rx)}" ry="${p.r}" fill="var(--red)"/><ellipse cx="${r1(p.p[0])}" cy="${r1(p.p[1])}" rx="${r1(rx*.35)}" ry="${r1(p.r*.35)}" fill="rgba(0,0,0,.35)"/>`}
    else if(p.k==='l')s+=ln(p.a,p.b,1.5,'var(--mut)')}
  // stopa závaží / ruky
  if(st.labels&&ex.pr&&(ex.pr.bar||ex.pr.db||ex.pr.cable)||st.labels&&['kliky','biceps'].includes(st.key)){
    const pts=[];for(let i=0;i<=12;i++){const oo=poseOf(ex,i/12,bad);pts.push(pj([oo.W[0],oo.W[1],L.W]))}
    s+=`<polyline points="${pts.map(q=>r1(q[0])+','+r1(q[1])).join(' ')}" fill="none" stroke="var(--cyan)" stroke-width="1.6" stroke-dasharray="3 4" opacity=".8"/>`;
    if(tg!=null){const a=pj([...poseOf(ex,tg,bad).W,L.W]),b=Q.Wr,dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
      if(d>.6){const ux=dx/d,uy=dy/d,tip=[b[0]+ux*14,b[1]+uy*14];s+=`<polygon points="${r1(tip[0])},${r1(tip[1])} ${r1(tip[0]-ux*8-uy*5)},${r1(tip[1]-uy*8+ux*5)} ${r1(tip[0]-ux*8+uy*5)},${r1(tip[1]-uy*8-ux*5)}" fill="var(--cyan)"/>`}}}
  // úhel v kloubu
  if(st.labels&&ex.ang){const m={K:['Hr','Kr','Ar','koleno'],E:['Sr','Er','Wr','loket'],P:['N','P','Kr','kyčel']}[ex.ang];
    const a=J[m[0]],b=J[m[1]],c=J[m[2]],deg=Math.round(ang3(a,b,c)),B=Q[m[1]],A2=Q[m[0]],C2=Q[m[2]];
    const a1=Math.atan2(A2[1]-B[1],A2[0]-B[0]),a2=Math.atan2(C2[1]-B[1],C2[0]-B[0]);let da=a2-a1;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
    const R=16,p1=[B[0]+R*Math.cos(a1),B[1]+R*Math.sin(a1)],p2=[B[0]+R*Math.cos(a2),B[1]+R*Math.sin(a2)];
    const ok=!st.bad&&ex.goal?(ex.goal[0]==='lt'?deg<=ex.goal[1]:deg>=ex.goal[1]):false,col=ok?'var(--lime)':'#fff';
    s+=`<path d="M${r1(p1[0])} ${r1(p1[1])} A${R} ${R} 0 0 ${da>0?1:0} ${r1(p2[0])} ${r1(p2[1])}" fill="none" stroke="${col}" stroke-width="2.5"/>`;
    s+=`<g font-family="JetBrains Mono,monospace" font-size="9"><rect x="6" y="6" rx="6" width="${ex.goal?118:74}" height="${ex.goal?30:18}" fill="rgba(0,0,0,.55)"/><text x="12" y="18" fill="${col}">${m[3]} ${deg}°${ok?' ✓':''}</text>${ex.goal?`<text x="12" y="30" fill="#aeb6c2">cíl ${ex.goal[0]==='lt'?'≤':'≥'}${ex.goal[1]}°</text>`:''}</g>`}
  if(st.bad&&st.labels)s+=`<g><rect x="${st.ex.goal?128:84}" y="6" rx="6" width="${st.ex.goal?66:110}" height="18" fill="var(--red)"/><text x="${st.ex.goal?161:139}" y="18" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="9" fill="#fff">✗ CHYBA</text></g>`;
  return s}
const ANIMS=new Map();let animRaf=0,animLast=0;
const reduceMo=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})();
const tOf=vt=>{const ph=((vt%PER)+PER)%PER/PER,tri=ph<.5?ph*2:2-ph*2,t0=Math.min(1,Math.max(0,(tri-.12)/.76));return t0*t0*(3-2*t0)};
function setAnim(svg,key,opts){if(!svg)return null;if(!key||!EXG[key]){ANIMS.delete(svg);svg.innerHTML='';return null}
  const old=ANIMS.get(svg);const st=Object.assign({key,ex:EXG[key],th:-.6,spd:1,paused:false,vt:0,bad:false,labels:true},opts||{});
  if(old&&old.keep){st.th=old.th;st.spd=old.spd}
  st.vt=reduceMo&&!opts?.vt?PER/2:(opts?.vt||0);if(reduceMo)st.paused=true;
  ANIMS.set(svg,st);drawAnim(svg,st);if(!animRaf){animLast=performance.now();animRaf=requestAnimationFrame(tickAnim)}
  if(opts&&opts.drag&&!svg._drag){svg._drag=1;let x0=null,th0=0;svg.style.touchAction='pan-y';
    svg.addEventListener('pointerdown',e=>{const s2=ANIMS.get(svg);if(!s2)return;x0=e.clientX;th0=s2.th;svg.setPointerCapture(e.pointerId)});
    svg.addEventListener('pointermove',e=>{if(x0===null)return;const s2=ANIMS.get(svg);if(!s2)return;s2.th=th0+(e.clientX-x0)*.012;s2.onView&&s2.onView();drawAnim(svg,s2)});
    const up=()=>{x0=null};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up)}
  return st}
function drawAnim(svg,st){const t=tOf(st.vt),tg=tOf(st.vt-260);svg.innerHTML=renderFig(st,t,tg)}
function tickAnim(now){animRaf=0;const dt=Math.min(100,now-animLast);animLast=now;if(!ANIMS.size)return;
  for(const [svg,st] of ANIMS){if(!svg.isConnected){ANIMS.delete(svg);continue}if(!st.paused){st.vt+=dt*st.spd;if(st.onRep){const r=Math.floor(st.vt/PER);if(r!==st.rep){st.rep=r;st.onRep(r)}}}
    if(!st.paused&&svg.getClientRects().length)drawAnim(svg,st)}
  if(ANIMS.size)animRaf=requestAnimationFrame(tickAnim)}
function figThumb(key){const st={key,ex:EXG[key],th:-.6,bad:false,labels:false};return renderFig(st,1,null)}
