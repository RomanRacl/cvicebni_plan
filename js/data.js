// [název, kcal/100 g, bílkoviny/100 g, vláknina/100 g, Kč za kg (u kusů za kus), g na kus (0 = váží se), balení v g (0 = na váhu)]
const I={
chleb:['žitný chléb',240,8,6,60,0,800],pecivo:['celozrnné pečivo',250,9,6,110,0,300],knacke:['knäckebrot',360,10,15,220,0,250],
vlocky:['ovesné vločky',370,13,10,45,0,500],musli:['müsli',400,9,7,140,0,500],ryze:['rýže',350,7,1,45,0,1000],
testoviny:['těstoviny',355,12,3,50,0,500],bulgur:['bulgur',345,12,8,90,0,500],nudle:['nudle',360,12,2,80,0,250],
kuskus:['kuskus',360,12,5,70,0,500],tortilla:['celozrnná tortilla',300,8,6,130,0,360],brambory:['brambory',77,2,2,22,0,2000],
batat:['batáty',86,1.6,3,60,0,0],cocka:['červená čočka',330,24,11,60,0,500],fazole:['fazole v konzervě',90,6,6,60,0,240],
cizrna:['cizrna v konzervě',120,7,6,60,0,240],kure:['kuřecí prsa',110,23,0,190,0,500],kruti:['krůtí prsa',105,24,0,240,0,500],
stehna:['kuřecí stehenní řízky',140,19,0,150,0,600],hovezi:['libové hovězí',130,22,0,330,0,500],mlete:['mleté hovězí 5 %',135,21,0,260,0,500],
panenka:['vepřová panenka',120,22,0,220,0,500],losos:['losos',200,20,0,450,0,250],treska:['treska mražená',80,18,0,260,0,400],
tunak:['tuňák ve vlastní šťávě',105,24,0,300,0,110],sunka:['šunka nejvyšší jakosti',110,19,0,260,0,100],tofu:['tofu',120,13,1,150,0,180],
tvaroh:['polotučný tvaroh',115,13,0,110,0,250],skyr:['skyr',63,11,0,140,0,400],recky:['řecký jogurt 0 %',60,10,0,130,0,400],
jogurt:['bílý jogurt',60,4.5,0,65,0,400],cottage:['cottage',100,12,0,160,0,180],kefir:['kefír',55,3.3,0,40,0,500],
mleko:['mléko polotučné',47,3.4,0,20,0,1000],eidam:['eidam 30 %',265,30,0,200,0,100],mozz:['mozzarella light',160,18,0,200,0,125],
hummus:['hummus',270,7,6,200,0,200],orechy:['vlašské ořechy',650,15,7,380,0,100],arasid:['arašídové máslo',600,25,6,220,0,350],
med:['med',320,0,0,220,0,500],kakao:['kakao',360,20,30,250,0,150],banan:['banán',90,1,2.6,35,0,0],jablko:['jablko',52,.3,2.4,40,0,0],
boruvky:['borůvky mražené',50,1,2.5,180,0,400],zel:['čerstvá zelenina',25,1,1.5,70,0,0],zelmr:['mražená zelenina',35,2,3,60,0,450],
brokolice:['brokolice',34,3,2.6,90,0,0],mrkev:['mrkev',40,1,2.8,25,0,1000],zeli:['kysané zelí',20,1,2.5,50,0,500],
passata:['rajčatová passata',35,1.5,1.5,50,0,500],olej:['olej',900,0,0,60,0,1000],vejce:['vejce',143,12.6,0,5.5,55,10],protein:['syrovátkový protein',380,75,0,600,0,1000]};
const VEG=['banan','jablko','boruvky','zel','zelmr','brokolice','mrkev','zeli','passata','batat'];
// skupiny, které jde vyloučit
const EXCL={'Ryby':['losos','treska','tunak'],'Vepřové':['panenka'],'Hovězí':['hovezi','mlete'],'Luštěniny':['cocka','fazole','cizrna','hummus'],
'Vejce':['vejce'],'Ořechy':['orechy','arasid'],'Tofu':['tofu'],'Mléko a kefír':['mleko','kefir']};
const SLOTS=['Snídaně','Svačina','Oběd','Svačina','Večeře','Doplněk'];
// [název, suroviny, tagy, minut, postup]  tagy: l levné, v bez masa, b bílkoviny, q rychlé, Z teplé zimní, L letní, k do krabičky
const POOL=[
[['Míchaná vejce s chlebem a zeleninou',{vejce:3,chleb:100,zel:150,olej:5},'lvbq',10,'Vejce rozšlehej se solí, na pánvi s kapkou oleje míchej na mírném ohni, dokud nezatuhnou. Podávej s chlebem a nakrájenou zeleninou.'],
 ['Ovesná kaše s banánem',{vlocky:80,mleko:250,banan:120,med:10},'lvZ',8,'Vločky vař v mléce 3–4 minuty za stálého míchání. Přidej nakrájený banán a med.'],
 ['Omeleta se šunkou',{vejce:3,sunka:60,chleb:50,zel:150},'bq',10,'Rozšlehaná vejce vlij na rozpálenou pánev, posyp nakrájenou šunkou, přelož napůl a dopeč 2 minuty.'],
 ['Tvarohová pomazánka na chlebu',{tvaroh:150,chleb:100,zel:150},'lvbq',5,'Tvaroh rozmíchej se solí, pepřem a pažitkou nebo sladkou paprikou. Namaž na chléb, přidej zeleninu.'],
 ['Skyr s müsli a borůvkami',{skyr:250,musli:40,boruvky:80},'vbq',3,'Do misky dej skyr, posyp müsli a rozmraženými borůvkami.'],
 ['Bageta s cottage a šunkou',{pecivo:120,cottage:100,sunka:40,zel:100},'bq',5,'Rozkroj bagetu, namaž cottage, obloží šunkou a zeleninou.'],
 ['Kaše s arašídovým máslem a jablkem',{vlocky:70,mleko:250,arasid:15,jablko:150},'lvZ',8,'Uvař vločky v mléce, vmíchej arašídové máslo, navrch nastrouhej jablko a posyp skořicí.'],
 ['Vločky přes noc se skyrem',{vlocky:60,skyr:150,mleko:100,boruvky:80},'vbqL',5,'Večer smíchej vločky, skyr, mléko a borůvky v uzavíratelné nádobě a nech přes noc v lednici.'],
 ['Vaječné toasty se sýrem',{vejce:2,chleb:100,eidam:30,zel:100},'lvq',10,'Chléb namoč v rozšlehaném vejci, opeč na nepřilnavé pánvi, poslední minutu s plátkem sýra.'],
 ['Tvarohové lívance s borůvkami',{tvaroh:200,vejce:1,vlocky:40,boruvky:80},'lvbZ',20,'Tvaroh, vejce a rozmixované vločky smíchej na hustší těsto. Na nepřilnavé pánvi peč malé lívance z obou stran. Podávej s borůvkami.']],
[['Jogurt s ořechy a jablkem',{jogurt:250,orechy:20,jablko:150},'lvq',2,'Jablko nakrájej do jogurtu a posyp ořechy.'],
 ['Cottage se zeleninou a knäckebrotem',{cottage:150,knacke:20,zel:150},'vbq',3,'Cottage smíchej s nakrájenou zeleninou, jez s knäckebrotem.'],
 ['Hummus s mrkví a tortillou',{hummus:70,mrkev:150,tortilla:60},'vq',3,'Mrkev nakrájej na hranolky a namáčej v hummusu.'],
 ['Banán a kefír',{banan:120,kefir:500},'lvq',1,'Bez přípravy.'],
 ['Chléb se šunkou a sýrem',{chleb:60,sunka:50,eidam:20,zel:100},'lbq',3,'Obložený chléb se zeleninou.'],
 ['Tuňák s knäckebrotem',{tunak:110,knacke:30,zel:150},'bq',3,'Sceď tuňáka, smíchej s nakrájenou zeleninou, jez s knäckebrotem.'],
 ['Vejce natvrdo a zelenina',{vejce:2,zel:200,chleb:30},'lvbq',10,'Vejce vař 9 minut a zchlaď ve studené vodě.'],
 ['Jablko s arašídovým máslem',{jablko:180,arasid:20},'lvq',2,'Jablko nakrájej na měsíčky a namáčej v arašídovém másle.']],
[['Kuřecí prsa, brambory, okurkový salát',{kure:180,brambory:300,zel:150,olej:10},'lbk',30,'Brambory vař 20 minut v osolené vodě. Kuře osol, opepři a opeč na oleji 5–6 minut z každé strany. Okurku nakrájej a zakápni octem.'],
 ['Krůtí plátek, rýže, dušená zelenina',{kruti:180,ryze:80,zelmr:200,olej:10},'bk',25,'Uvař rýži. Krůtí plátky opeč na oleji, zeleninu duš pod pokličkou 8 minut s trochou vody.'],
 ['Hovězí nudličky, bulgur, velký salát',{hovezi:170,bulgur:80,zel:200,olej:10},'bk',25,'Bulgur zalij dvojnásobkem vroucí vody a nech 15 minut odstát. Hovězí nakrájej na nudličky a prudce orestuj 4 minuty.'],
 ['Čočkový dal s rýží a jogurtem',{cocka:80,ryze:60,passata:150,jogurt:100,olej:10},'lvkZ',30,'Na oleji krátce orestuj kari koření, přidej čočku, passatu a 300 ml vody a vař 20 minut doměkka. Podávej s rýží a lžící jogurtu.'],
 ['Kuřecí stehna, rýže, mrkvový salát',{stehna:200,ryze:80,mrkev:150,olej:10},'lbk',35,'Stehna okořeň paprikou a česnekem, peč 25 minut na 200 °C. Mrkev nastrouhej a zakápni citronem.'],
 ['Těstoviny s kuřecím v rajčatové omáčce',{testoviny:90,kure:150,passata:150,olej:5},'lbk',20,'Uvař těstoviny. Kuře na kostky orestuj, zalij passatou, přidej česnek a bazalku a 5 minut povař.'],
 ['Fazolový guláš s chlebem',{fazole:250,passata:100,chleb:100,olej:10},'lvkZ',25,'Na oleji osmahni cibuli s paprikou a kmínem, přidej fazole a passatu a duš 15 minut.'],
 ['Vepřová panenka, batáty, brokolice',{panenka:170,batat:250,brokolice:200,olej:10},'bk',35,'Batáty na kostky peč 25 minut na 200 °C. Panenku nakrájej na medailonky a opeč 3 minuty z každé strany. Brokolici povař 5 minut.'],
 ['Boloňské špagety nalehko',{testoviny:90,mlete:130,passata:200,olej:5},'lbkZ',30,'Maso orestuj, přidej passatu a oregano a duš 15 minut. Podávej s těstovinami.'],
 ['Kuskus s cizrnou a zeleninou',{kuskus:80,cizrna:200,zel:200,olej:10},'lvkqL',10,'Kuskus zalij vroucí vodou v poměru 1:1, po 5 minutách načechraj vidličkou. Přimíchej scezenou cizrnu, zeleninu, olej a citron.'],
 ['Kuřecí salát s bramborami',{kure:160,brambory:250,zel:250,jogurt:80},'lbkL',30,'Uvařené brambory a opečené kuře nakrájej, smíchej se zeleninou a jogurtem ochuceným hořčicí.'],
 ['Čočková polévka a chléb se šunkou',{cocka:70,brambory:150,mrkev:100,chleb:80,sunka:60},'lbkZ',35,'Čočku, brambory a mrkev vař 25 minut v litru vody, okořeň majoránkou a česnekem. K tomu chléb se šunkou.']],
[['Tvaroh s medem',{tvaroh:250,med:10},'lvbq',2,'Tvaroh rozmíchej s medem a lžící mléka.'],
 ['Skyr s borůvkami',{skyr:200,boruvky:80},'vbq',2,'Skyr s rozmraženými borůvkami.'],
 ['Řecký jogurt s jablkem a ořechy',{recky:200,jablko:150,orechy:10},'vbq',3,'Jablko nakrájej do jogurtu, posyp ořechy.'],
 ['Tvaroh s kakaem',{tvaroh:250,kakao:10},'lvbq',2,'Tvaroh rozmíchej s kakaem, trochou mléka a sladidlem.'],
 ['Kefír a banán',{kefir:400,banan:120},'lvq',1,'Bez přípravy.'],
 ['Chlebíček s vejcem',{vejce:2,chleb:50,zel:100},'lvq',10,'Vejce uvař natvrdo, nakrájej na chléb a přidej zeleninu.'],
 ['Cottage s rajčaty',{cottage:180,zel:150},'vbq',2,'Cottage s nakrájenými rajčaty, solí a pepřem.'],
 ['Tuňákový wrap',{tortilla:60,tunak:110,zel:80},'bq',5,'Tortillu potři hořčicí, přidej scezeného tuňáka a zeleninu a zaroluj.']],
[['Losos, pečený batát, zelenina',{losos:150,batat:150,zelmr:200,olej:5},'bk',30,'Batát na kostky peč 15 minut na 200 °C, přidej lososa a zeleninu a peč dalších 12 minut.'],
 ['Treska, brambory, brokolice',{treska:200,brambory:250,brokolice:150,olej:10},'lbk',30,'Brambory uvař. Tresku osol, opepři, zakápni citronem a opeč 3–4 minuty z každé strany. Brokolici povař 5 minut.'],
 ['Tofu wok s nudlemi',{tofu:200,zelmr:200,nudle:60,olej:10},'vbk',20,'Tofu na kostky opeč dozlatova, přidej zeleninu a sójovou omáčku a 5 minut restuj. Vmíchej uvařené nudle.'],
 ['Kuřecí tortilla se zeleninou',{tortilla:120,kure:130,zel:150,jogurt:80},'b',15,'Kuře na nudličky opeč s paprikou, zabal do tortilly se zeleninou a jogurtem s česnekem.'],
 ['Chléb, šunka, sýr, zelenina',{chleb:100,sunka:100,eidam:30,zel:150},'lbq',5,'Studená večeře bez vaření.'],
 ['Zeleninová omeleta s mozzarellou',{vejce:3,mozz:60,zelmr:200,chleb:50,olej:5},'vb',15,'Zeleninu orestuj, zalij rozšlehanými vejci, navrch dej mozzarellu a pod pokličkou dopeč.'],
 ['Tvaroh se zeleninou a chlebem',{tvaroh:250,chleb:60,zel:200},'lvbq',5,'Tvaroh osol, opepři, přidej pažitku nebo papriku a jez se zeleninou a chlebem.'],
 ['Fazolový salát s vejcem',{fazole:200,vejce:2,zel:150,olej:10},'lvqL',12,'Scezené fazole smíchej se zeleninou, olejem a octem, přidej vejce natvrdo.'],
 ['Kuřecí vývar s nudlemi',{kure:150,nudle:50,zelmr:200,mrkev:100},'lbkZ',40,'Kuře a mrkev vař 30 minut v litru osolené vody, přidej zeleninu a nudle a vař dalších 5 minut.'],
 ['Krůtí karbanátky s bramborovou kaší',{kruti:180,brambory:300,mleko:50,zel:150},'bkZ',35,'Krůtí maso nameleté nebo najemno nasekané ochuť, vytvaruj karbanátky a peč 20 minut na 200 °C. Brambory uvař a rozmačkej s mlékem.'],
 ['Mleté hovězí s kysaným zelím a bramborem',{mlete:150,zeli:200,brambory:200,olej:5},'lbkZ',30,'Maso orestuj s kmínem, přidej zelí a 10 minut duš. Podávej s vařenými brambory.'],
 ['Tuňákový salát s vejcem',{tunak:110,vejce:2,zel:250,olej:10,chleb:50},'bqL',12,'Zeleninu nakrájej, přidej scezeného tuňáka, vejce natvrdo a zálivku z oleje a citronu.'],
 ['Šakšuka',{vejce:3,passata:250,chleb:80,olej:10},'lvZ',20,'Na oleji orestuj cibuli a papriku, přidej passatu a koření, vytvoř důlky, rozklepni do nich vejce a pod pokličkou duš 6–8 minut.']]];
const QUICK=[['Proteinový nápoj (1 odměrka)',120,24],['Oběd v jídelně',750,35],['Pivo 0,5 l',215,2],['Rohlík',150,5],['Káva s mlékem',60,3],['Bageta z benzínky',450,20],['Párek v rohlíku',400,14],
['Pizza (celá)',1100,45],['Kebab',750,40],['Smažák s hranolky',1050,35],['Čokoláda 100 g',540,7],['Chipsy 100 g',540,6],['Sušenky 3 ks',210,3],
['Banán',105,1],['Sklenice vína',130,0],['Burger s hranolky',950,35],['Koláč / buchta',350,6]];
const SES=[
 {id:'long',a:'kolo',t:'Dlouhá vyjížďka',m:90,z:'Rotoped 60 min + procházka',n:'Klidné tempo (zóna 2), vezmi pití a banán.'},
 {id:'silaA',a:'sila',t:'Síla',m:45,fix:1},
 {id:'kolo',a:'kolo',t:'Kolo – klidná vytrvalost',m:45,z:'Rotoped / trenažér',n:'Tempo, při kterém zvládneš mluvit (zóna 2).'},
 {id:'silaB',a:'sila',t:'Síla',m:45,fix:1},
 {id:'brusle',a:'brusle',t:'In-line brusle',m:45,z:'Lední bruslení nebo svižná chůze',n:'Plynulá jízda, dlouhé odrazy.'},
 {id:'silaC',a:'sila',t:'Síla',m:45,fix:1}];
const REST={id:'rest',a:'chuze',t:'Aktivní odpočinek',m:40,fix:1,n:'Procházka 40 min a protažení. Kroky se počítají!'};
// posilovna: trénink A a B (celé tělo), [cvik, série×opakování, jak na to]
const GYM=[[['Dřep s osou','3×6–10','Osa na trapézech, sed dozadu, stehna aspoň do vodorovné polohy, záda rovná.'],['Bench press','3×6–10','Lopatky stažené, osa ke spodní části hrudníku, lokty asi 45° od těla.'],
 ['Přítahy v předklonu','3×8–12','Předklon asi 45°, rovná záda, přitahuj k pupíku.'],['Rumunský mrtvý tah','3×8–10','Kolena lehce pokrčená, boky posílej dozadu, osa jede těsně po stehnech.'],['Plank','3×45 s','Tělo rovné, břicho a hýždě zpevněné.']],
 [['Leg press','3×10–12','Chodidla na šíři ramen, kolena nepropínej.'],['Tlaky s jednoručkami nad hlavu','3×8–12','Vsedě s opěrkou, tlač nahoru, nezakláněj se.'],
 ['Stahování kladky','3×8–12','Široký úchop, stahuj k horní části hrudníku, lokty dolů a dozadu.'],['Výpady s jednoručkami','3×10–12','Velký krok, zadní koleno k zemi, trup vzpřímený.'],
 ['Zakopávání na stroji','3×10–15','Pomalu dolů, nahoře krátce podrž.'],['Biceps + triceps na kladce','2×10–15','Lokty u těla, bez švihu.']]];
const SUP=[['kre','Kreatin','3–5 g denně s jídlem'],['d3','Vitamin D3','1 000–2 000 IU s jídlem (říjen–duben)'],['omega','Omega-3','asi 1 g EPA+DHA, jen když nejíš ryby 2× týdně']];
const CIRC=[
 {n:'Dřepy',r:'15×',how:'Chodidla na šíři ramen, zadek posílej dozadu jako na židli, kolena míří nad špičky, záda rovná.',lv:['Dřep na židli (sednout a vstát)','Dřep','Dřep s batohem 5–10 kg','Dřep s výskokem']},
 {n:'Kliky',r:'8–12×',how:'Ruce na šíři ramen, tělo v jedné linii od hlavy po paty, hrudník ke zemi, lokty asi 45° od těla.',lv:['Kliky o stůl','Kliky z kolen','Kliky','Kliky s nohama na židli']},
 {n:'Výpady',r:'10× na nohu',how:'Velký krok vpřed, zadní koleno klesá k zemi, přední koleno zůstává nad kotníkem, trup vzpřímený.',lv:['Výpady s oporou o zeď','Výpady na místě','Chodecké výpady','Výpady s batohem']},
 {n:'Přítahy',r:'12×',how:'V předklonu s rovnými zády přitahuj závaží k pupíku a lopatky stáhni k sobě.',lv:['Přítahy s gumou','Přítahy s 2l lahvemi','Přítahy s batohem','Přítahy vleže pod pevným stolem']},
 {n:'Most',r:'15×',how:'Leh na zádech, kolena pokrčená, zvedni pánev, až tělo tvoří rovnou linii, nahoře stiskni hýždě.',lv:['Most','Most s výdrží 2 s nahoře','Most na jedné noze','Most s batohem na pánvi']},
 {n:'Prkno',r:'30–45 s',how:'Opora na předloktích, tělo rovné, břicho a hýždě zpevněné, neprohýbej se v bedrech.',lv:['Prkno z kolen','Prkno 30 s','Prkno 45 s','Prkno se zvednutou nohou']}];
const WARM=['Krouživé pohyby rameny a pažemi – 30 s','Kroužení boky a koleny – 30 s','Pochod na místě s vysokými koleny – 1 min','Výpony na špičky – 15×','Lehké dřepy bez zátěže – 10×','Předklony a úklony – 30 s'];
const STRETCH=['Přední strana stehna (patu k zadku, u zdi) – 30 s na nohu','Zadní strana stehna (předklon s rovnými zády) – 30 s','Lýtka (výpad proti zdi) – 30 s na nohu','Kyčle (výpad, koleno na zemi, pánev vpřed) – 30 s na stranu','Hrudník (ruka o zárubeň, otočit se) – 30 s na stranu','Hýždě (leh, kotník na koleno) – 30 s na stranu'];
const SWEET=['Chuť na sladké přichází často z hladu: odpolední tvaroh nebo skyr ji výrazně tlumí.','Měj doma připravené ovoce a mražené borůvky se skyrem jako „dezert“.','Tvaroh s kakaem a sladidlem chutná jako pudink a má 30 g bílkovin.','Čokoládu kupuj hořkou a v malém balení; 2 čtverečky po obědě nejsou problém.','Večer si vyčisti zuby hned po večeři – mlsání pak výrazně ubude.','Nekupuj sladkosti „pro návštěvy“. Co není doma, nesníš.','Unavený a nevyspalý jíš víc – v takový den si naplánuj vydatnější večeři.','Při chuti na slané: okurky, ředkvičky, popcorn bez másla.'];
