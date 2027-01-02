# Jedálniček

Appka do telefónu pre rodinu: navrhuje celodenný jedálniček pre dvoch dospelých a malé dieťa, ku každému jedlu dá recept so surovinami, eviduje zásoby doma a robí nákupný zoznam. Na iPhone sa pridá na plochu ako vlastná appka (PWA), dáta sú spoločné pre oba telefóny a funguje aj bez internetu.

- **Hosting:** GitHub Pages, len kód, žiadne osobné údaje. Váha, výška a vek sa zadávajú v appke a sú iba v databáze.
- **Dáta a prihlásenie:** Firebase (Firestore + Authentication) z [`firebase-config.js`](firebase-config.js). Je to rovnaký projekt a prihlásenie ako pri Rodinnom rozpočte, Jedálniček však píše len do vlastných kolekcií `jedlo_*`. Ak má mať vlastnú databázu, stačí založiť nový projekt Firebase a vymeniť údaje v tomto súbore.

## Na iPhone

1. Otvor adresu appky v Safari a prihlás sa.
2. Vyplň váhu, výšku, vek a pohyb.
3. **Zdieľať → Pridať na plochu**.

## Ako funguje

- **Kalórie:** denný cieľ sa ráta z váhy, výšky, veku a pohybu (Mifflin–St Jeor), pri dojčení sa pripočíta 200 až 500 kcal, dieťa má orientačnú potrebu svojho veku. Deň sa delí 25 % raňajky, 10 % desiata, 30 % obed, 10 % olovrant, 25 % večera a množstvá v recepte sa prepočítajú tak, aby každý dostal porciu podľa svojho cieľa.
- **Výživové hodnoty:** pri každom recepte (porcia každého človeka aj 100 g) a za celý deň na obrazovke Dnes: energia, tuky a z toho nasýtené, sacharidy a z toho cukry, vláknina, bielkoviny, soľ, 5 minerálov a 5 vitamínov. Pri dni je vedľa odporúčané množstvo (EFSA, nasýtené tuky WHO). Sú vyrátané zo surovín pred varením, soľ pridaná pri varení v nich nie je.
- **Plán:** každé jedlo sa varí raz na 2 až 3 dni. Raňajky v sobotu a v nedeľu sú na jeden deň a sú to klasiky z panvice, hlavne vajíčka. Plánovač neopakuje jedlá zhruba mesiac, strieda druhy mäsa a prílohy, dá do týždňa rybu a strukoviny, najviac dvakrát červené mäso, stráži, aby nasýtené tuky dávali v priemere menej než 10 % energie a aby pritom neubudlo vápnika, nedáva veľa varenia na jeden deň a prednostne použije to, čo je doma.
- **Podrobný postup:** pri každom recepte sa dá rozbaliť postup pre začiatočníka s presnými množstvami, náradím a vysvetlením pojmov (`details.js`).
- **Nastavenie spotrebičov:** každý recept má presný stupeň platne (Brandt BPI364DPB, 1 až 14), funkciu, teplotu a výšku v rúre (Brandt BOPH314BB), nastavenie teplovzdušnej fritézy (Tefal EY905B10), kde ju možno použiť, a výkon mikrovlnky na zohriatie (Whirlpool MBNA900B). Funkcie a výšky v rúre, tabuľka fritézy a výkony mikrovlnky sú podľa návodov, teplota a čas v rúre patria k receptu a časy s „asi“ sú odhad. Návod k platni stupne pre jedlá neuvádza, sú prepočítané.
- **Fotky jedál:** sú ilustračné, nie sú to fotky týchto receptov. Všetky sú od autorov na Flickri pod licenciou [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) (nájdené cez zbierku [Open Images](https://storage.googleapis.com/openimages/web/index.html)), orezané a niekoľko zosvetlených. Autor a odkaz sú pod každou fotkou aj v `photos.js`.
- **Celé kusy:** zelenina, ovocie a iné kusové suroviny sú v receptoch vždy celé, kalórie dorovnajú ostatné suroviny. Len konzerva môže byť polovičná.
- **Zvyšky z balení:** keď recept minie len časť konzervy, smotany, tvarohu a podobne, plánovač dá na najbližšie dni ďalšie jedlo, ktoré zvyšok použije. Pri recepte je napísané, kam zvyšok pôjde, v Nákupe čo ostane nevyužité. Keď by otvorené balenie do ďalšieho jedla nevydržalo, v nákupe je nové.
- **Ceny:** pri každej surovine v recepte aj v nákupe, s celkovým súčtom a s tým, koľko je už kúpené. Sú to bežné ceny bez zliav, odhady sú označené „asi“. Cez **Nákup → Upraviť ceny** sa dajú opraviť, platia potom na oboch telefónoch.
- **Rýchla večera** na obrazovke Dnes ponúkne jedlá do 30 minút, keď na dnešný večer ešte nič nie je. Prvé sú tie, na ktoré netreba nakupovať. Recepty s `keep` 1 sa dajú variť len na jeden deň.
- **Porcie na tanier:** pri každom jedle je, koľko má kto dostať, v gramoch aj mililitroch. Čo sa dá rátať, je v kusoch: vajcia, párky, krajce chleba, tortilly, fašírky, guľky, lievance, muffiny. Pri tvarovaných jedlách recept povie aj to, koľko kusov spraviť.
- **Domáci chlieb:** toastový chlieb sa nekupuje, ale pečie. Appka z plánu vyráta, v ktorý deň ho upiecť a koľko, a do nákupu dá múku, mlieko, maslo a droždie. Po ťuknutí na **Upečené** sa chlieb pridá do zásob. Recept je podľa [Domáceho sendviča od tejaja na Varecha.sk](https://varecha.pravda.sk/recepty/domaci-sendvic/87377-recept.html), je v `bread.js`.
- **Variť naraz:** na obrazovke Dnes alebo Plán si zaškrtneš jedlá, ktoré ideš variť spolu (aj chlieb a recepty mimo plánu), a appka zostaví poradie práce pre jedného alebo dvoch ľudí tak, aby bolo všetko čo najskôr hotové. Počíta so štyrmi platňami, jednou rúrou a fritézou, povie čo nakrájať naraz a pri varení posúva časy podľa odškrtnutých krokov. Minúty sú odhad, appka nezvoní.
- **Presúvanie jedál:** v Pláne sa cez **Presúvať jedlá** potiahne jedlo na iné a vymenia si dni, alebo sa ťukne na jedno a potom na druhé. Dá sa presunúť aj na prázdne miesto, obed sa dá vymeniť s večerou. Keď jedlo tak dlho nevydrží, ostatné sa o deň posunú.
- **Výmena jedla** ponúkne najvhodnejšie recepty, hľadanie a tlačidlo **Navrhni náhodné jedlo**. Náhodné sa berie z lepšej polovice ponuky, nie z toho, čo bolo v pláne posledné dva týždne, a dá sa premiešať znova. To isté je pri rýchlej večeri a pri prázdnom mieste v pláne.
- **Navyše:** proteín alebo čokoľvek mimo plánu si dospelý zapíše na obrazovke Dnes, na jeden deň alebo na každý. O rovnaké kalórie sa mu zmenšia porcie, ktoré ten deň ešte len budú, a podľa toho aj nákup.
- **Polievky:** v každom týždni (pondelok až nedeľa) sa navrhnú dve varenia polievky, nikdy nie dve polievky na ten istý deň.
- **Krabičky:** pri každom jedle na viac dní je napísané, koľko krabičiek a akého objemu treba pre koho, v Pláne aj to, koľko ich treba naraz. Objemy, ktoré máte doma, sa zadajú v Nastaveniach.
- **Hlásenia:** keď niekto zmení jedálniček alebo navrhne nový, druhému telefónu príde hlásenie, v ktorom je napísané, ktoré jedlo sa zmenilo a za čo, alebo jedlá z nového jedálnička. Zmeny urobené krátko po sebe prídu ako jedno, vrátená zmena sa nehlási. Zapína sa v Nastaveniach na každom telefóne zvlášť, na iPhone len v appke pridanej na plochu (iOS 16.4 a novší).
- **Nákup na deň, na 3 dni alebo na celý plán:** na deň ukáže len to, čo treba kúpiť na najbližšie varenie, a čo sa vtedy varí. Šípkami sa prejde na ďalšie varenie.
- **Nákup** ukazuje konkrétne výrobky a balenia z Kauflandu Slovensko, značka je len pri tých, ktoré sa podarilo overiť.
- **Hotovo** odráta suroviny zo zásob, odškrtnutie v nákupe ich do zásob pridá.
- Recepty sú vlastné, písané pre túto appku, bez tuniaka a rybích konzerv. Ďalšie sa pridávajú cez **Recepty → Pridať vlastný**.

## Úpravy kódu

- `prices.js` ceny: za kilogram, kus alebo balenie, odhad má pred cenou `~`. Nová potravina tu potrebuje riadok.
- `kaufland.js` čo presne kúpiť v Kauflande: výrobok, značka, balenie a koľko dní vydrží po otvorení ku každej potravine. Keď Kaufland niečo zmení, stačí upraviť riadok tu.
- `appliances.js` nastavenia rúry, fritézy a mikrovlnky k receptom. Stupne platne sú priamo v postupoch: v `details.js` slovami („na stupni 8“), v `recipes.js` v hranatej zátvorke na konci kroku, `[14>5]` je 14 a potom 5, `B` je tlačidlo Boil. Prehľad v recepte sa z nich skladá sám. Recept do rúry tu potrebuje riadok.
- `photos.js` ktorá fotka patrí ku ktorému receptu a kto je autor, súbory sú v `photos/` (880 × 660) a `photos/s/` (160 × 160). Názov súboru je číslo fotky na Flickri. Telefón si fotku uloží, keď ju prvýkrát ukáže. Recept bez fotky má v zozname len farebný štvorec.
- `work.js` koľko trvá ktorý krok receptu, čo zamestná a ako sa kroky viacerých jedál poskladajú za sebou. Nový recept tu potrebuje riadok, jeden údaj na každý podrobný krok.
- `boxes.js` ako sa ktorý recept balí do krabičiek a koľko miesta zaberú suroviny. Nový recept na 2 a viac dní tu potrebuje riadok.
- `push.js` text hlásenia a jeho odoslanie cez Firebase Cloud Messaging. Server netreba: správu pošle telefón, ktorý zmenu urobil. Použije na to kľúč účtu služby s jedinou rolou *Firebase Cloud Messaging API Admin*, ktorý sa vkladá v appke a je uložený iba v databáze. **Kľúč nikdy nepatrí do tohto repozitára.**
- `foods.js` potraviny, ich energia, bielkoviny, sacharidy a tuky na 100 g, `nutrients.js` ostatné hodnoty (USDA SR28 a etikety) a odporúčané denné množstvá (nová potravina potrebuje riadok v oboch), `recipes.js` recepty (množstvá na 4 porcie), `details.js` podrobné postupy k nim, `plan.js` výpočty a plánovač bez obrazovky, `app.js` obrazovky, `store.js` databáza.
- Kontrola receptov a výpočtov: `npm test`.
- Po každej zmene súborov zvýš `VERSION` v [`sw.js`](sw.js) a `BUILD` v [`app.js`](app.js), aby si telefóny stiahli novú verziu.
- Nová verzia knižnice Firebase: `npm install && npm run build`. Ikona: `python3 tools/icon.py`.

## Štruktúra dát (Firestore)

| Cesta | Obsah |
|---|---|
| `jedlo_nastavenia/main` | `people` (traja: `name`, `sex` `f`/`m`/`d`, `kg`, `cm`, `age`, `act`, `goal`, `milk` = kcal navyše pri dojčení, voliteľne `custom` kcal), `exclude` (čo sa neje), `banned` (recepty, ktoré sa nenavrhujú), `boxes` (`sizes` objemy krabičiek v ml, `all` či sa balia aj porcie na prvý deň) |
| `jedlo_plan/{RRRR-MM-DD_S}` | jedno varenie: `slot` (`R` raňajky, `D` desiata, `O` obed, `L` olovrant, `V` večera), `start`, `days`, `r` (recept), `cooked`, `used` (čo sa odrátalo zo zásob) |
| `jedlo_zasoby/{potravina}` | `g` gramy, `null` = je toho dosť; `soon` = minúť čo najskôr; veci mimo databázy potravín majú `name` |
| `jedlo_kosik/{potravina}` | kúpené `g`, alebo vlastná položka `name`, `done` a voliteľne `price` |
| `jedlo_navyse/{id}` | zjedené mimo plánu: `who` (0 alebo 1, poradie v `people`), `name`, `kcal`, `p`, `day`, `from` (od ktorého jedla sa zmenšia porcie), pri `daily` aj `to`, `skip`, `first` |
| `jedlo_recepty/{id}` | vlastný recept: `name`, `slots`, `ing` (na 4 porcie), `steps`, `text`, `portions`, `keep`, `total` |
| `jedlo_telefony/{id}` | telefón, ktorý dostáva hlásenia: `name`, `at`; `id` je Firebase Installation ID |
| `jedlo_nastavenia/ceny` | opravené ceny: `{potravina}` = eurá za jednotku z `prices.js`, `0` = platí pôvodná |
| `jedlo_nastavenia/hlasenia` | kľúč na posielanie hlásení: `email`, `pem`, `kid` |
