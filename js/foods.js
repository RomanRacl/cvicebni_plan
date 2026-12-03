// Databáze běžných potravin a jídel: [název, kcal/100 g, bílkoviny/100 g, typická porce v g, popis porce, další názvy pro hledání]
const FDB=[
['Rohlík',300,9,50,'1 ks','rohliky rohlíky'],['Chléb konzumní',250,8,50,'krajíc','chleba'],['Chléb celozrnný',230,9,50,'krajíc','chleba'],['Toustový chléb',270,8,30,'plátek','toust'],
['Bageta',270,9,100,'půlka',''],['Houska',290,9,55,'1 ks','housky'],['Kaiserka',290,9,60,'1 ks',''],['Croissant',410,8,60,'1 ks','loupák'],['Koláč',330,6,80,'1 ks','kolac'],
['Buchta',330,7,90,'1 ks',''],['Knedlík houskový',230,7,50,'plátek','knedliky'],['Knedlík bramborový',160,4,60,'plátek',''],
['Rýže vařená',130,2.7,200,'porce','ryze'],['Těstoviny vařené',150,5,200,'porce','spagety testoviny'],['Brambory vařené',77,2,250,'porce',''],['Hranolky',310,3.5,150,'porce',''],
['Bramborová kaše',100,2,250,'porce','kase'],['Kuskus vařený',112,3.8,200,'porce',''],['Bulgur vařený',83,3,200,'porce',''],['Quinoa vařená',120,4.4,180,'porce','kinoa'],['Čočka vařená',116,9,200,'porce','cocka'],
['Kuřecí prsa pečená',165,31,150,'porce','kure kuřecí'],['Kuřecí stehno pečené',210,26,150,'1 ks','kure'],['Vepřová krkovice',250,18,150,'plátek','vepřové'],['Vepřový řízek smažený',290,18,150,'1 ks','rizek'],
['Kuřecí řízek smažený',260,20,150,'1 ks','rizek'],['Hovězí guláš',140,14,250,'porce','gulas'],['Svíčková s knedlíkem',195,9,450,'porce','svickova'],['Vepřo knedlo zelo',170,8,500,'porce','vepro'],
['Smažený sýr s hranolky',290,10,350,'porce','smazak'],['Párek',280,12,50,'1 ks','parky'],['Klobása',310,14,100,'1 ks',''],['Šunka',110,19,20,'plátek','sunka'],['Salám',400,13,10,'plátek','salam'],
['Slanina',450,12,20,'plátek',''],['Mleté hovězí upečené',220,24,150,'porce','mlete'],['Losos pečený',210,22,150,'porce',''],['Tuňák v konzervě',110,25,110,'konzerva','tunak'],['Treska pečená',90,20,150,'porce',''],
['Vejce',143,12.6,55,'1 ks','vajicko vajíčko'],['Míchaná vejce',150,11,120,'2 vejce',''],['Tofu',120,13,100,'porce',''],['Hummus',270,7,50,'porce',''],
['Mléko polotučné',47,3.4,250,'sklenice','mleko'],['Bílý jogurt',60,4.5,150,'kelímek','jogurt'],['Řecký jogurt 0 %',60,10,150,'kelímek','recky'],['Řecký jogurt 10 %',130,6,150,'kelímek','recky'],
['Skyr',63,11,140,'kelímek',''],['Tvaroh polotučný',115,13,250,'balení','tvaroh'],['Cottage',100,12,180,'balení',''],['Eidam 30 %',265,30,20,'plátek','syr sýr'],['Eidam 45 %',350,25,20,'plátek','syr sýr'],
['Mozzarella',250,18,125,'kulička',''],['Niva',350,21,50,'porce',''],['Hermelín',300,20,120,'1 ks',''],['Máslo',740,0.7,10,'na krajíc','maslo'],['Smetana na vaření',130,3,50,'porce',''],
['Kefír',55,3.3,250,'sklenice',''],['Ovocný jogurt',95,3.5,150,'kelímek','jogurt'],['Pudink',130,3,125,'kelímek',''],['Proteinový pudink',80,10,200,'kelímek',''],
['Banán',90,1,120,'1 ks','banan'],['Jablko',52,0.3,150,'1 ks',''],['Hruška',57,0.4,150,'1 ks',''],['Pomeranč',47,0.9,150,'1 ks',''],['Mandarinka',53,0.8,80,'1 ks',''],
['Hroznové víno',70,0.7,100,'hrst','hrozny'],['Jahody',33,0.7,150,'miska',''],['Borůvky',57,0.7,100,'hrst',''],['Kiwi',61,1.1,75,'1 ks',''],['Meloun',30,0.6,300,'dílek',''],
['Rajče',18,0.9,100,'1 ks','rajcata'],['Okurka',15,0.7,150,'půlka',''],['Paprika',30,1,150,'1 ks',''],['Mrkev',40,0.9,80,'1 ks',''],['Brokolice',34,2.8,150,'porce',''],
['Listový salát',15,1.4,50,'miska',''],['Avokádo',160,2,100,'půlka',''],['Kukuřice sterilovaná',80,3,100,'porce',''],['Hrášek',80,5,100,'porce',''],['Zeleninový salát s dresinkem',90,1.5,200,'miska',''],
['Mléčná čokoláda',540,7,25,'řada','cokolada'],['Hořká čokoláda 70 %',580,8,20,'2 řady','cokolada'],['Čokoládová tyčinka',450,4,50,'1 ks','mars snickers'],['Oplatky',520,7,47,'1 ks','tatranky'],
['Sušenky',480,6,30,'3 ks','susenky'],['Chipsy',540,6,30,'hrst','brambůrky'],['Arašídy',600,26,30,'hrst','arasidy'],['Mandle',580,21,30,'hrst',''],['Vlašské ořechy',650,15,30,'hrst','orechy'],
['Popcorn',400,12,30,'miska',''],['Zmrzlina',210,4,100,'2 kopečky',''],['Proteinová tyčinka',370,30,60,'1 ks','protein'],['Müsli tyčinka',400,6,25,'1 ks',''],['Rýžové chlebíčky',380,8,8,'1 ks',''],
['Med',320,0.3,20,'lžička',''],['Nutella',540,6,15,'lžička',''],['Arašídové máslo',600,25,15,'lžíce',''],['Olej',900,0,10,'lžíce',''],['Majonéza',700,1,15,'lžíce',''],['Kečup',100,1.5,20,'lžíce',''],
['Coca-Cola',42,0,330,'plechovka','kola cola'],['Cola zero',0.3,0,330,'plechovka','kola'],['Pomerančový džus',45,0.7,250,'sklenice','dzus'],['Pivo 10°',38,0.3,500,'půllitr',''],
['Pivo 12°',43,0.4,500,'půllitr',''],['Nealko pivo',22,0.3,500,'půllitr',''],['Víno',75,0,200,'2 dl',''],['Latte',50,3,250,'hrnek','kava káva'],['Cappuccino',40,2.5,200,'šálek','kava káva'],
['Smoothie',55,1,300,'láhev',''],['Energetický nápoj',45,0,250,'plechovka','redbull'],['Syrovátkový protein',380,75,30,'odměrka','protein'],
['Pizza Margherita',250,11,400,'celá',''],['Kebab v pitě',220,12,350,'1 ks',''],['Hamburger',250,13,200,'1 ks','burger'],['Cheeseburger',260,14,120,'1 ks','burger'],
['Kuřecí nugetky',280,15,100,'6 ks',''],['Párek v rohlíku',280,10,140,'1 ks',''],['Bageta šunková',240,10,200,'1 ks',''],['Sushi',150,6,200,'8 ks',''],['Bramboráky',230,4,120,'2 ks',''],
['Langoš',330,7,200,'1 ks',''],['Gyros talíř',200,12,400,'porce',''],['Gulášová polévka',70,4,300,'talíř','polevka'],['Bramboračka',45,1.5,300,'talíř','polevka'],['Vývar s nudlemi',30,2,300,'talíř','polevka'],
['Kulajda',70,2,300,'talíř','polevka'],['Špagety boloňské',150,7,350,'porce',''],['Rizoto',140,6,350,'porce',''],['Lasagne',160,9,350,'porce',''],['Palačinky',220,6,150,'2 ks',''],
['Lívance',220,7,150,'3 ks',''],['Ovesná kaše s mlékem',90,3.5,300,'miska','kase'],['Müsli s mlékem',110,4,250,'miska',''],['Cornflakes',380,7,40,'porce',''],['Oběd v jídelně',150,7,500,'porce','jidelna']];

// Další jídla do generátoru jídelníčku (stejný formát jako POOL)
POOL[0].push(['Toast s cottage a rajčaty',{pecivo:100,cottage:150,zel:150},'vbq',5,'Opeč pečivo, namaž cottage, posyp nakrájenými rajčaty, solí a pepřem.'],
 ['Proteinové lívance z vloček',{vlocky:60,vejce:2,skyr:100,banan:100},'vbZ',15,'Rozmixuj vločky, vejce, skyr a půlku banánu. Na nepřilnavé pánvi peč malé lívance, podávej se zbytkem banánu.'],
 ['Jogurt s müsli a jablkem',{jogurt:250,musli:50,jablko:150},'lvq',3,'Do jogurtu nastrouhej jablko a posyp müsli.'],
 ['Šunková omeleta s brokolicí',{vejce:3,sunka:50,brokolice:150},'bq',12,'Brokolici povař 4 min, přidej ji k rozšlehaným vejcům se šunkou a usmaž omeletu.']);
POOL[1].push(['Skyr s ořechy',{skyr:200,orechy:15},'vbq',2,'Skyr posyp nasekanými ořechy.'],['Tvarohová pomazánka s knäckebrotem',{tvaroh:125,knacke:25,zel:100},'lvbq',4,'Tvaroh ochuť solí a pažitkou, namaž na knäckebrot.']);
POOL[2].push(['Kuřecí kari s rýží',{kure:170,ryze:80,passata:100,jogurt:80,zelmr:150,olej:10},'lbk',25,'Kuře na kostky orestuj s kari kořením, přidej zeleninu a passatu, duš 10 min, nakonec vmíchej jogurt. Podávej s rýží.'],
 ['Hovězí guláš nalehko',{hovezi:170,brambory:150,chleb:60,passata:80,olej:10},'bkZ',60,'Cibuli osmahni na oleji, přidej hovězí na kostky, papriku a kmín, podlij vodou a passatou a duš do měkka. Brambory uvař zvlášť.'],
 ['Krůtí wrap se zeleninou',{tortilla:120,kruti:150,zel:150,jogurt:60},'bq',15,'Krůtí nudličky opeč, zabal do tortilly se zeleninou a jogurtovým dresinkem.'],
 ['Losos s rýží a brokolicí',{losos:140,ryze:70,brokolice:200},'bk',25,'Lososa peč 12–15 min na 200 °C, rýži uvař, brokolici povař 5 min.'],
 ['Těstovinový salát s tuňákem',{testoviny:80,tunak:110,zel:200,olej:10},'lbqL',15,'Uvařené vychladlé těstoviny smíchej s tuňákem, zeleninou, olejem a citronem.'],
 ['Rizoto s kuřecím a zeleninou',{ryze:80,kure:150,zelmr:200,olej:10},'lbk',30,'Kuře orestuj, přidej rýži, postupně podlévej vodou s bujónem, nakonec vmíchej zeleninu.']);
POOL[3].push(['Tvaroh s banánem',{tvaroh:250,banan:100},'lvb',2,'Tvaroh rozmíchej s rozmačkaným banánem.'],['Cottage s jablkem',{cottage:150,jablko:150},'vbq',2,'Cottage s nakrájeným jablkem a skořicí.'],['Kefír s vločkami',{kefir:300,vlocky:30},'lvq',2,'Vločky zamíchej do kefíru a nech 5 min nasáknout.']);
POOL[4].push(['Pečené kuře se zeleninou a bramborem',{kure:180,zelmr:300,brambory:150,olej:10},'lbk',35,'Vše nakrájej na plech, okořeň, pokapej olejem a peč 30 min na 200 °C.'],
 ['Tvarohové knedlíky s borůvkami',{tvaroh:200,vlocky:50,vejce:1,boruvky:100},'lvZ',25,'Z tvarohu, vajíčka a rozmixovaných vloček vytvoř knedlíčky, vař 8 min. Podávej s prohřátými borůvkami.'],
 ['Krůtí s kuskusem a zeleninou',{kruti:160,kuskus:70,zel:200,olej:10},'bkq',15,'Kuskus zalij vroucí vodou, krůtí plátky opeč, přidej zeleninový salát.'],
 ['Vaječný salát s chlebem',{vejce:3,jogurt:60,chleb:80,zel:150},'lvbq',15,'Vejce uvař natvrdo, nakrájej a smíchej s jogurtem, hořčicí a pažitkou. Podávej s chlebem a zeleninou.'],
 ['Zapečené tofu s batátem',{tofu:200,batat:200,brokolice:150,olej:10},'vbk',35,'Batát a tofu na kostky, okořeň paprikou a sójovou omáčkou a peč 25 min na 200 °C. Přidej povařenou brokolici.'],
 ['Hovězí stir-fry s nudlemi',{hovezi:150,nudle:60,zelmr:250,olej:10},'bk',20,'Hovězí nudličky prudce orestuj, přidej zeleninu a sójovou omáčku, vmíchej uvařené nudle.']);

// Rádce: články bez AI
const ART=[
['Proč mi stojí váha?','Hubnutí',`Váha kolísá o 0,5–1,5 kg den ode dne kvůli vodě, soli, sacharidům a trávení. Proto sleduj trend (vyhlazenou čáru v Pokroku), ne jednotlivý den.
Pokud trend stojí 3 týdny: 1) zkontroluj, jestli zapisuješ všechno (oleje, omáčky, pití, víkendy), 2) uber 150 kcal denně nebo přidej 2 000 kroků, 3) spi aspoň 7 hodin.
Když začneš posilovat, svaly zadržují víc vody a glykogenu, takže váha chvíli stojí, i když tuk ubývá. Proto měř i pas a dělej fotky.`],
['Kolik bílkovin a proč','Jídlo',`Při hubnutí potřebuješ víc bílkovin než obvykle: chrání svaly, dlouho sytí a jejich trávení spotřebuje nejvíc energie. Aplikace počítá asi 2 g na kilogram cílové váhy.
Rozlož je do 3–5 jídel po 25–40 g. Nejlevnější zdroje: tvaroh, skyr, vejce, kuřecí prsa, tuňák, luštěniny. Proteinový nápoj je jen pohodlná pomoc ve dnech, kdy jídlo nestačí.`],
['Jídlo před a po jízdě','Trénink',`Do hodiny jízdy v klidném tempu nemusíš jíst nic navíc, stačí voda.
Na delší jízdu: 2–3 hodiny před ní normální jídlo se sacharidy (kaše, rýže, pečivo), 30–60 minut před ní banán. Při jízdě nad 75–90 minut jez 30–60 g sacharidů za hodinu (banán, tyčinka, sušené ovoce) a pij 0,5 l za hodinu.
Po jízdě: do dvou hodin jídlo s bílkovinami a sacharidy, třeba tvaroh s ovocem nebo kuře s rýží.`],
['Spánek a hubnutí','Regenerace',`Po špatné noci máš víc hladu a chuti na sladké, horší výkon a horší regeneraci. Cíl: 7–9 hodin.
Tipy: stejný čas usínání i vstávání, poslední káva do 14–15 h, alkohol jen výjimečně, ložnice chladná a tmavá, hodina před spaním bez práce a mobilu. Velká večeře těsně před spaním může zhoršit spánek, lepší 2–3 hodiny předem.`],
['Alkohol a hubnutí','Jídlo',`Gram alkoholu má 7 kcal a tělo ho spaluje přednostně, takže spalování tuků se na pár hodin zastaví. Navíc zhoršuje spánek a zvyšuje chuť k jídlu.
Půllitr dvanáctky má asi 215 kcal, dvě deci vína asi 160 kcal. Nemusíš abstinovat: drž se 1–2 příležitostí týdně, mezi drinky pij vodu, předem se pořádně najez a nepřidávej k tomu chipsy. Zapisuj alkohol v aplikaci, kalorie se počítají do dne.`],
['Doplňky stravy: co má smysl','Jídlo',`Má smysl: kreatin monohydrát 3–5 g denně (síla a výkon, první týdny může přidat 0,5–1 kg vody), vitamin D 1 000–2 000 IU v zimních měsících, protein jen pro pohodlí.
Volitelně: omega-3, pokud nejíš ryby.
Nemá smysl: spalovače tuků, L-karnitin, detox čaje, BCAA při dostatku bílkovin.
Pokud užíváš léky nebo máš zdravotní potíže, poraď se s lékařem.`],
['Bolí mě koleno','Zdraví',`Svalová únava po tréninku je normální. Ostrá, bodavá bolest v kloubu, otok, zamykání kolena nebo bolest, která se horší, normální nejsou: přestaň a zajdi k lékaři nebo fyzioterapeutovi.
U mírného nepohodlí: zkrať rozsah (dřep jen nad vodorovnou polohu), vyměň cvik za náhradu (most, hip thrust, leg press v menším rozsahu), hlídej, aby kolena mířila nad špičky. Na kole zkontroluj výšku sedla: v dolní poloze má být noha skoro propnutá.`],
['Bolí mě záda','Zdraví',`Nejčastější příčinou je technika (kulatá záda při mrtvém tahu či přítazích) nebo moc velká váha. Sniž váhu, natoč se z boku a porovnej s animací v aplikaci.
Prevence: posiluj střed těla (prkno, mrtvý brouk, bird dog), protahuj kyčle, sed u počítače přerušuj.
Bolest vystřelující do nohy, brnění, necitlivost nebo bolest po pádu: lékař.`],
['Svalovice, nebo zranění?','Regenerace',`Svalovice se objeví 12–48 hodin po tréninku, je to tupá bolest celého svalu a s pohybem se zmírňuje. Pomáhá lehký pohyb, procházka, spánek a jídlo.
Zranění bolí hned nebo ostře, v jednom místě, často v kloubu, a pohybem se zhoršuje. Pak ten pohyb vynech a při přetrvávání vyhledej odborníka. V aplikaci zapiš svalovou únavu, připravenost ti pak navrhne lehčí den.`],
['In-line brusle bezpečně','Trénink',`Vždy helma, chrániče zápěstí, loktů a kolen; zápěstí jsou nejčastější zranění.
Základní postoj: kolena pokrčená, váha nad středem bot, ruce před tělem. Odraz jde do strany a dozadu, ne jen dozadu.
Brzdění: nauč se brzdu patou (brzdná zarážka) a T-stop na prázdném parkovišti dřív, než vyrazíš z kopce. Mokrý asfalt, písek a listí jsou kluzké: vyhni se jim.`],
['Pitný režim','Jídlo',`Základ je asi 30–35 ml na kilogram váhy denně, při tréninku a v teple víc. Na kole počítej 0,5–0,75 l za hodinu.
Barva moči je dobrý ukazatel: světle žlutá je ideál. Při jízdách nad 90 minut v teple přidej sůl nebo iontový nápoj. Žízeň se často plete s hladem: zkus nejdřív sklenici vody.`],
['Večerní hlad','Jídlo',`Nejčastější příčina: málo bílkovin a zeleniny přes den nebo moc velký schodek. Zkontroluj, jestli plníš bílkoviny.
Co pomáhá: večeře s bílkovinami, plánovaná večerní svačina (tvaroh, skyr, cottage), čaj, vyčistit si zuby po večeři, nemít doma sladkosti na očích. Když přijde chuť, dej si sklenici vody a počkej 10 minut.`],
['Jak číst etikety','Jídlo',`Porovnávej hodnoty na 100 g, ne na porci; výrobci porce často zmenšují.
Hlídej energii (kcal), bílkoviny a cukry. Výrobek s „fit“ nebo „protein“ na obalu může mít víc kalorií než obyčejný. Složení je seřazené podle množství: když je cukr mezi prvními třemi, je to spíš sladkost.
V aplikaci můžeš naskenovat čárový kód nebo si výrobek uložit do svých potravin.`],
['Jak měřit pokrok','Pokrok',`Váhu měř ráno nalačno po záchodu, ideálně každý den nebo aspoň 3× týdně, a sleduj trend.
Pas a krk měř jednou za 2 týdny, ráno, ve stejném místě (pas v úrovni pupku). Z nich aplikace spočítá odhad tuku.
Fotky dělej jednou měsíčně, stejné světlo, místo a oblečení. Výkon (váhy v posilovně, rychlost na kole) je taky pokrok, i když váha stojí.`],
['Tepové zóny a zóna 2','Trénink',`Zóna 2 je tempo, kdy mluvíš v celých větách, ale už je to trénink. Spaluje se v ní hodně tuku, buduje vytrvalost a dá se trénovat často. Většina tvých jízd (asi 80 %) má být tady.
Zbytek jsou tvrdší intervaly 1–2× týdně. Přesnější zóny si nastav v záložce Trénink v kartě Výkon na kole, podle FTP nebo tepovky na prahu.`],
['Jak přidávat váhy','Trénink',`Princip se jmenuje progresivní přetížení: tělo se zlepší jen tehdy, když postupně zvyšuješ nároky.
Dvojitá progrese: máš rozsah, třeba 8–10 opakování. Když zvládneš 10 ve všech sériích s dobrou technikou, přidej 2,5 kg (nohy 5 kg) a začni zase od 8. Aplikace ti doporučenou váhu spočítá sama.
Každý 12. týden si dej odlehčení, tělo pak roste dál.`],
['Rozcvička a protažení','Trénink',`Před tréninkem 5–10 minut: lehké kardio, kroužení klouby, dynamické pohyby a 1–2 lehké série prvního cviku. Statické protahování před silovým tréninkem moc nedělej.
Po tréninku nebo večer: protažení stehen, kyčlí, hrudníku a lýtek, 30 s na stranu. Program Mobilita 8 minut v aplikaci je ideální na dny volna.`],
['Jídlo v restauraci a na akcích','Jídlo',`Vyber maso nebo rybu s přílohou a zeleninou, omáčky a smažené jídlo spíš výjimečně. Polévka předem zasytí.
Na oslavě se nejdřív najez bílkovin, pij vodu mezi drinky a nehlídej každé sousto. Jeden den nic nezkazí; rozhoduje, co děláš většinu týdne. Zapiš si odhad, ať vidíš realitu.`],
['Volný den místo „cheat day“','Jídlo',`Celodenní přejídání umí smazat schodek celého týdne. Lepší je plánovaný volný den s +500 kcal (nastavíš ho v Jídle) nebo jedno oblíbené jídlo týdně bez výčitek.
Pravidlo 80/20: 80 % jídla podle plánu, 20 % pro radost. Tak se dá hubnout dlouhodobě.`],
['Jak nevypadnout z rutiny','Motivace',`Spoléhej na návyky, ne na motivaci: trénink ve stejné dny a časy, připravené oblečení, jídlo navařené dopředu.
Pravidlo „nikdy dvakrát za sebou“: jeden vynechaný den je v pohodě, dva už jsou začátek nového zvyku.
Když nemáš chuť, dej si aspoň 10 minut; většinou pak pokračuješ. Sleduj sérii a úrovně v aplikaci a odměň se za splněné týdenní cíle.`],
['Rýsování: kdy a jak','Pokrok',`Svaly na břiše se u mužů obvykle rýsují kolem 12–15 % tuku. Odhad tuku ti aplikace spočítá z pasu a krku.
Až dosáhneš cílové váhy, aplikace přepne na rýsování: menší schodek (−250 kcal), stále hodně bílkovin a hlavně postupné přidávání vah v posilovně. Kardio drž 2–3× týdně. Trpělivost: viditelné změny jsou za 8–12 týdnů.`],
['Kardio, nebo síla?','Trénink',`Na hubnutí obojí: kardio (kolo, brusle) spaluje energii a zlepšuje zdraví srdce, síla drží svaly, takže hubneš tuk, ne svaly, a postava se zpevní.
Ideální týden: 2–3× síla, 2–3× kardio, každý den hodně kroků. Kroky a běžný pohyb spálí za týden často víc než samotné tréninky.`]];
