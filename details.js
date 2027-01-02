// The detailed version of every recipe, for someone who cooks for the first time. Kept apart from recipes.js, which has the short steps.
// #recipe|what you need to have at hand, then one step per line: "Title: text". {food} is the amount in this cooking, {food:0.5} a part of it,
// {~food*2} that many times its weight, as water. A line with @ is a step shared by many recipes (SHARED below), ! is what most often goes wrong.
// Heat is always a level of the hob (1 to 14), „na stupni 8“; the oven comes from appliances.js.
// Seasoning stands in spoons and does not scale; the child's portion always goes aside before salt.
import { OVEN } from './appliances.js';

const TEXT = `
#kura-plech|veľký plech, papier na pečenie, nôž a doska, miska
@rura
Zelenina: Zemiaky ({zemiaky}), mrkvu ({mrkva}) a petržlen ({petrzlen}) umy, olúp a nakrájaj na kocky asi 2 cm. Čím sú rovnakejšie, tým rovnomernejšie sa upečú. Cibuľu ({cibula}) olúp a rozkroj na 8 mesiačikov.
Na plech: Plech vylož papierom, nasyp naň zeleninu, polej ju olejom ({olej:0.67}) a posyp 1 ČL tymianu. Premiešaj rukami, aby sa každý kúsok leskol, a rozhrň do jednej vrstvy. Keď sa nezmestí, použi dva plechy.
Mäso: Kuracie stehná ({kurstehna}) osuš papierovou utierkou, potri zvyškom oleja ({olej:0.33}) a 1 ČL sladkej papriky. Polož ich na zeleninu. Ruky hneď umy mydlom.
Pečenie: Plech zasuň na výšku 2 a peč 40 minút. Po 20 minútach plech opatrne vytiahni, zeleninu okolo mäsa premiešaj a vráť späť.
Je to hotové?: Najhrubší kus mäsa prepichni nožom. Keď vytečie číra šťava a mäso vnútri nie je ružové, je hotové. Inak pridaj 5 až 10 minút.
Dip: Cesnak ({cesnak}) pretlač do gréckeho jogurtu ({greckyjogurt}) a premiešaj.
@sol
!Zelenina je bledá a mäkká? Bola na plechu príliš natlačená. Rozhrň ju a pridaj 10 minút.
#kari-cicer|hrniec s pokrievkou na ryžu, hlboká panvica alebo širší hrniec, sitko, nôž a doska
@ryza
Priprav si všetko vopred: Cibuľu ({cibula}) nakrájaj nadrobno, cesnak ({cesnak}) pretlač. Kuracie prsia ({kurprsia}) osuš a nakrájaj na kocky asi 2 cm.
@konz cicer
Cibuľa: V hlbokej panvici zohrej na stupni 8 olej ({olej}). Pridaj cibuľu a 5 minút miešaj, kým nie je sklovitá.
Korenie: Pridaj cesnak, 2 ČL kari, pol ČL kurkumy a pol ČL zázvoru. Miešaj len pol minúty, kým to nerozvonia. Dlhšie nie, zhorklo by.
Mäso: Zvýš na stupeň 10, pridaj kura a 4 až 5 minút ho obracaj, kým nie je zo všetkých strán biele. Vnútri ešte hotové byť nemusí.
Omáčka: Prilej paradajky ({paradajkykonz}) a kokosové mlieko ({kokosmlieko}), pridaj cícer. Keď to zovrie, stiahni na stupeň 6 a 12 minút nechaj jemne bublať, občas premiešaj.
Špenát: Vhoď špenát ({spenat}) a miešaj minútu až dve, kým nezvädne. Zdá sa ho veľa, ale hneď spľasne.
@sol
!Je to riedke? Nechaj 5 minút bublať na stupni 7 bez pokrievky. Je to husté? Prilej trochu vody.
#paprikas|väčší hrniec s pokrievkou, veľký hrniec na cestoviny, sitko, hrnček, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj čo najmenšie, omáčku zahustí práve ona. Papriku ({paprika}) zbav jadrovníka a nakrájaj na kúsky. Kuracie stehná ({kurstehna}) osuš a nakrájaj na kocky 3 cm.
Cibuľa: V hrnci zohrej olej ({olej}) a opekaj cibuľu 8 minút na stupni 8, kým nie je zlatistá. Miešaj každú minútu.
Mletá paprika: Hrniec odstav z platne a až potom vmiešaj 1 PL sladkej papriky. Na horúcom by sa spálila a zhorkla.
Mäso: Hneď pridaj kura a nakrájanú papriku, vráť na platňu na stupeň 8 a 3 minúty miešaj.
Dusenie: Zalej vodou ({voda}), pridaj pol ČL rasce a na stupni 14 priveď do varu. Prikry, stiahni na stupeň 5 a 25 minút dus. Má to len jemne bublať. Mäso je hotové, keď sa dá rozdeliť vidličkou.
Smotana: V hrnčeku rozmiešaj smotanu ({smotana}) s múkou ({muka}), nech nie sú hrudky. Pridaj 2 lyžice horúcej omáčky, premiešaj a vlej do hrnca. Ešte 5 minút var na stupni 6 a miešaj, kým nezhustne.
@cestoviny
@sol
!Zrazila sa smotana alebo sú v omáčke hrudky? Vyber mäso a omáčku krátko rozmixuj.
#burrito|hlboká panvica, druhá panvica bez tuku, sitko, strúhadlo, nôž a doska
Priprav si: Kuracie prsia ({kurprsia}) nakrájaj na tenké rezance, cibuľu ({cibula}) nadrobno, papriku ({paprika}) na pásiky. Syr ({syr}) nastrúhaj.
@konz fazula
Kukurica: Kukuricu ({kukurica}) sceď.
Mäso: V panvici zohrej olej ({olej}) na stupni 10. Pridaj kura s cibuľou, 1 ČL sladkej papriky, pol ČL rasce a pol ČL oregana. Miešaj 5 minút, kým mäso nie je celé biele.
Paprika: Pridaj papriku, stiahni na stupeň 8 a 4 minúty opekaj.
Náplň: Prilej passatu ({passata}), pridaj fazuľu a kukuricu a 8 minút povar na stupni 7 bez pokrievky. Náplň má byť hustá, tekutina by z tortilly vytiekla.
Plnenie: Tortillu ({tortilla}) polož na tanier, doprostred daj 2 až 3 lyžice náplne a trochu syra. Zahni spodok, potom oba boky a zroluj.
Opečenie: Rolky polož spojom dole na suchú panvicu rozohriatu na stupni 8 a opekaj 1 až 2 minúty z každej strany dozlatista.
Podávanie: Podávaj s kyslou smotanou ({kyslasmotana}).
!Trhá sa tortilla? Zohrej ju pred plnením 15 sekúnd na suchej panvici na stupni 8 alebo v mikrovlnke na 750 W, zmäkne.
#vyvar|veľký hrniec (aspoň 5 litrov), menší hrniec na rezance, naberačka, sitko, nôž a doska
Začni studenou vodou: Kura ({kurstehna}) daj do veľkého hrnca, zalej studenou vodou ({voda}), pridaj olúpanú cibuľu ({cibula}) vcelku, 5 guľôčok čierneho korenia a 1 bobkový list.
Pomaly do varu: Na stupni 8 priveď do varu, trvá to asi 15 minút. Na hladine sa objaví sivá pena, pozbieraj ju naberačkou.
Slabý var: Stiahni na stupeň 5 a var 30 minút, hladina má len občas zabublať. Keď vývar prudko vrie, zakalí sa.
Zelenina: Mrkvu ({mrkva}), petržlen ({petrzlen}) a zeler ({zeler}) olúp, nakrájaj na kolieska asi 1 cm a pridaj. Var ďalších 25 minút na stupni 6.
@cestoviny
Mäso: Mäso vyber na tanier a dvomi vidličkami ho natrhaj. Cibuľu, korenie a bobkový list vyhoď.
Hrášok: Do vývaru nasyp hrášok ({hrasok}), var 3 minúty na stupni 7 a vráť mäso.
@sol
Podávanie: Rezance daj do taniera a zalej polievkou, tak sa v hrnci nerozvaria. Posyp petržlenovou vňaťou a pridaj chlieb ({chlieb}).
!Rezance skladuj oddelene od polievky, inak do druhého dňa napijú všetok vývar.
#morka-pseno|hrniec s pokrievkou, hlboká panvica s pokrievkou, sitko, strúhadlo, nôž a doska
Pšeno: Pšeno ({pseno}) v sitku prelej horúcou vodou, odstráni to horkosť. Daj ho do hrnca s {~pseno*2} vody, na stupni 14 priveď do varu, prikry, stiahni na stupeň 3 a var 15 minút. Vypni a nechaj 5 minút stáť.
Priprav si: Morčacie prsia ({morka}) osuš a nakrájaj na rezance hrubé ako prst. Mrkvu ({mrkva}) nakrájaj na tenké kolieska, brokolicu ({brokolica}) rozober na malé ružičky, hlúbik olúp a nakrájaj tiež. Cesnak ({cesnak}) pretlač, parmezán ({parmezan}) nastrúhaj.
Mäso: V panvici zohrej na stupni 11 olej ({olej}). Morku rozlož v jednej vrstve, 2 minúty s ňou nehýb, potom obracaj ešte 3 minúty.
Zelenina: Pridaj mrkvu, brokolicu a pol hrnčeka vody. Prikry a dus 6 minút na stupni 8. Brokolica má byť zelená a na vidličke mäkká.
Omáčka: Vlej smotanu ({smotana}) s cesnakom, pridaj štipku muškátového orieška a 3 minúty nechaj bublať na stupni 6 bez pokrievky. Vypni a vmiešaj parmezán.
@sol
!Morka je suchá? Opekala sa pridlho. Nabudúce ju z panvice vyber a vráť až so smotanou.
#morcaci-segedin|väčší hrniec s pokrievkou, hrniec na zemiaky, sitko, hrnček, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, morku ({morka}) na kocky 2 cm. Kyslú kapustu ({kyslakapusta}) v sitku prepláchni, vyžmýkaj rukou a prekrájaj, nech nie je v dlhých nitiach.
Cibuľa: V hrnci zohrej olej ({olej}) a opekaj cibuľu dozlatista 6 minút na stupni 8.
Mletá paprika: Hrniec odstav z platne a vmiešaj 1 PL sladkej papriky, na horúcom by zhorkla.
Mäso: Pridaj morku, vráť na platňu na stupeň 10 a 4 minúty miešaj. Zalej vodou ({voda}), pridaj pol ČL rasce a 1 bobkový list a na stupni 14 priveď do varu. Prikry a 15 minút dus na stupni 5.
Kapusta: Pridaj kapustu, prikry a dus ďalších 20 minút na stupni 6, kým nezmäkne.
@zemiaky
Smotana: V hrnčeku rozmiešaj smotanu ({smotana}) s múkou ({muka}) dohladka, pridaj 2 lyžice horúcej šťavy a vlej do hrnca. Miešaj a 5 minút povar na stupni 6. Bobkový list vyber.
@sol
!Je to kyslé? Pridaj štipku cukru alebo lyžicu smotany navyše.
#kura-zapekane|veľký hrniec, panvica, menší hrniec, metlička, pekáč, strúhadlo, sitko
@rura
Priprav si: Brokolicu ({brokolica}) rozober na malé ružičky, syr ({syr}) nastrúhaj, kuracie prsia ({kurprsia}) nakrájaj na kocky 2 cm.
Cestoviny a brokolica: Vodu priveď do varu tlačidlom Boil, zľahka osoľ a cestoviny ({cestoviny}) v nej var na stupni 12 o 2 minúty kratšie, ako píše obal, v rúre sa ešte dovaria. Na posledné 3 minúty k nim vhoď brokolicu. Sceď.
Mäso: Na panvici zohrej olej ({olej}) a opekaj kura 6 minút na stupni 10, kým najhrubší kúsok nie je vnútri biely.
Bešamel: V hrnci na stupni 5 roztop maslo ({maslo}), prisyp múku ({muka}) a minútu miešaj metličkou. Prilievaj mlieko ({mlieko}) po troškách a stále miešaj. Asi za 5 minút zhustne ako riedky puding.
Syr: Odstav, vmiešaj polovicu syra a štipku muškátového orieška.
Do pekáča: Všetko zmiešaj v pekáči, zarovnaj a posyp zvyškom syra.
Pečenie: Peč 20 minút, kým povrch nie je zlatistý a na krajoch nebublá. Pred krájaním nechaj 5 minút postáť.
!Hrudky v bešameli? Stiahni z platne a rozšľahaj ho metličkou, prípadne prelej cez sitko.
#fasirky-morka|plech, papier na pečenie, veľká misa, strúhadlo, hrniec, roztláčadlo na zemiaky
@rura
Cuketa: Cuketu ({cuketa}) nastrúhaj nahrubo, zober do hrsti a nad drezom silno vyžmýkaj. Inak sa fašírky rozpadnú.
Zmes: V mise spoj mleté morčacie ({mletemorka}), vločky ({vlocky}), vajcia ({vajcia}), nadrobno nakrájanú cibuľu ({cibula}), cuketu a 1 ČL majoránu. Mies rukou asi minútu, kým zmes nelepí pokope, a nechaj 10 minút stáť. Vločky nasiaknu.
Tvarovanie: Mokrými rukami rob placky veľké ako dlaň, hrubé asi 2 cm. Klaď ich na plech s papierom a potri olejom ({olej}). Spolu ich má byť {#}, na jeden kus daj asi {#g} zmesi.
Pečenie: Peč 25 minút, po 12 minútach ich otoč lopatkou. Jednu prekroj: vnútri nesmie byť ružová.
Zemiaky a mrkva: Zemiaky ({zemiaky}) a mrkvu ({mrkva}) olúp. Mrkvu nakrájaj na tenké kolieska, zemiaky na kocky 3 cm, spolu zalej vodou. Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 18 minút domäkka. Vodu zlej.
Kaša: Mlieko ({mlieko}) zohrej v mikrovlnke, 1 až 2 minúty na 750 W, prilej k zemiakom s maslom ({maslo}) a roztlač dohladka.
@sol
!Nemixuj kašu tyčovým mixérom, bola by lepkavá ako glej. Stačí roztláčadlo alebo vidlička.
#bolonske|široký hrniec, veľký hrniec na špagety, sitko, strúhadlo, nôž a doska
Priprav si: Cibuľu ({cibula}), mrkvu ({mrkva}) a zeler ({zeler}) olúp a nakrájaj na drobné kocky, alebo ich nastrúhaj nahrubo, ide to rýchlejšie. Cesnak ({cesnak}) pretlač. Červenú šošovicu ({cervenasosovica}) prepláchni v sitku.
Zelenina: V hrnci zohrej na stupni 8 olej ({olej}) a 6 minút opekaj cibuľu, mrkvu a zeler, kým nezmäknú.
Mäso: Zvýš na stupeň 10, pridaj mleté mäso ({mlete}) a varechou ho rozdrobuj. Opekaj 6 až 8 minút, kým nie je hnedé a neodparí sa z neho voda. Pridaj cesnak a pol minúty miešaj.
Omáčka: Prisyp šošovicu, prilej paradajky ({paradajkykonz}), passatu ({passata}) a vodu ({voda}). Pridaj 1 ČL oregana, 1 ČL bazalky a bobkový list.
Varenie: Stiahni na stupeň 6 a nechaj 25 minút jemne bublať, každých 5 minút premiešaj až odspodu, šošovica sa rada pripáli. Hotové je, keď sa rozpadne. Bobkový list vyber.
@cestoviny
@sol
Podávanie: Daj na špagety a posyp strúhaným parmezánom ({parmezan}).
!Je omáčka príliš hustá? Šošovica pije vodu, pokojne prilej pol hrnčeka, aj pri ohrievaní.
#chilli|široký hrniec, hrniec s pokrievkou na ryžu, sitko, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, papriku ({paprika}) na kocky, cesnak ({cesnak}) pretlač.
@konz fazula
Mäso: V hrnci zohrej na stupni 10 olej ({olej}), pridaj mleté mäso ({mlete}) s cibuľou a varechou ho rozdrobuj. Opekaj 8 minút, kým nezhnedne.
Korenie: Pridaj cesnak, papriku, 1 ČL mletej rasce a 2 ČL sladkej papriky. Stiahni na stupeň 8 a 3 minúty miešaj.
Varenie: Prilej paradajky ({paradajkykonz}), pridaj fazuľu, scedenú kukuricu ({kukurica}) a na špičku noža kakaa. Var 20 minút na stupni 6 bez pokrievky, občas premiešaj.
@ryza
@sol
Podávanie: Daj na ryžu a pridaj lyžicu kyslej smotany ({kyslasmotana}). Kto chce pálivé, pridá si čili až na tanieri.
!Chutí kyslo? Paradajky skrotí štipka cukru.
#gulas|ťažší hrniec s pokrievkou (alebo tlakový hrniec), nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno. Je jej veľa, lebo práve ona guláš zahustí. Hovädzie ({hovadzie}) osuš a nakrájaj na kocky 3 cm.
Cibuľa: V hrnci zohrej na stupni 8 olej ({olej}) a cibuľu 10 minút opekaj, kým nie je zlatohnedá. Miešaj, aby sa nepripálila.
Mäso: Zvýš na stupeň 10, pridaj mäso a 5 minút ho obracaj, kým nie je zo všetkých strán hnedé.
Paprika a pretlak: Hrniec odstav z platne, vmiešaj 1 a pol PL sladkej papriky a pretlak ({pretlak}).
Dusenie: Zalej vodou ({voda}), pridaj 1 ČL rasce a bobkový list a na stupni 14 priveď do varu. Prikry a na stupni 5 dus 75 minút. Každých 20 minút premiešaj, a keď mäso trčí z vody, dolej. V tlakovom hrnci stačí 35 minút od zasyčania.
Zelenina: Zemiaky ({zemiaky}) a mrkvu ({mrkva}) olúp a spolu s paprikou ({paprika}) nakrájaj na kocky 2 cm. Pridaj a var ešte 20 minút na stupni 6.
Je to hotové?: Mäso sa dá rozdeliť vidličkou a zemiak sa pri stlačení rozpadne. Ak je mäso tuhé, potrebuje len viac času. Vmiešaj 1 ČL majoránu a bobkový list vyber.
@sol
Podávanie: Podávaj s chlebom ({chlieb}).
!Guláš chutí lepšie na druhý deň, pokojne ho navar večer vopred.
#gulky-rajcina|široký hrniec s pokrievkou, veľká misa, strúhadlo, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno a rozdeľ na dve kôpky. Mrkvu ({mrkva}) nastrúhaj najemno, cesnak ({cesnak}) pretlač.
Mäsová zmes: V mise spoj mleté mäso ({mlete}), vločky ({vlocky}), vajcia ({vajcia}), jednu kôpku cibule a 1 ČL oregana. Mies rukou minútu.
Guľky: Mokrými rukami vytvaruj guľky veľké ako vlašský orech a odkladaj na tanier. Spolu ich má byť {#}, na jeden kus daj asi {#g} zmesi.
Omáčka: V hrnci zohrej na stupni 8 olej ({olej}), 5 minút opekaj zvyšnú cibuľu s mrkvou, pridaj cesnak a pol minúty miešaj. Prilej passatu ({passata}), pol hrnčeka vody a 1 ČL bazalky a na stupni 10 priveď do varu.
Varenie: Guľky po jednej ukladaj do omáčky, prvých 5 minút nemiešaj, aby sa nerozpadli. Prikry a 20 minút var na stupni 6. Jednu prekroj, vnútri nesmie byť ružová.
@kuskus
@sol
!Rozpadajú sa guľky? Pridaj do zmesi lyžicu vločiek a nechaj 5 minút stáť.
#plnena-paprika|široký hrniec s pokrievkou, sitko, nôž a doska
Priprav si: Papriku ({paprika}) zbav jadrovníka a nakrájaj na kúsky 3 cm, cibuľu ({cibula}) nadrobno. Ryžu ({ryza}) prepláchni v sitku.
Mäso: V hrnci zohrej na stupni 10 olej ({olej}), pridaj mleté mäso ({mlete}) s cibuľou, rozdrobuj ho varechou a 7 minút opekaj dohneda.
Paprika: Pridaj papriku, stiahni na stupeň 8 a 5 minút opekaj.
Ryža a omáčka: Prisyp ryžu, prilej passatu ({passata}) a vodu ({voda}), pridaj 1 ČL majoránu a štipku škorice. Premiešaj a na stupni 10 priveď do varu.
Varenie: Prikry a 20 minút var na stupni 6. Každých 5 minút premiešaj odspodu, aby sa ryža nepripálila.
Dôjdenie: Ochutnaj ryžu. Ak je ešte tvrdá, prilej trochu vody a pridaj 5 minút. Potom vypni a nechaj 5 minút stáť pod pokrievkou.
@sol
!Ryža vypila všetko a je to husté? Vmiešaj trochu horúcej vody, tak to má byť aj pri ohrievaní.
#bravcove-zelenina|veľká panvica, misa na bulgur, tanier, nôž a doska
@bulgur
Priprav si: Mäso ({bravcove}) osuš a nakrájaj naprieč vláknam na tenké rezance. Cibuľu ({cibula}) nakrájaj na prúžky, mrkvu ({mrkva}) na tenké kolieska, papriku ({paprika}) a cuketu ({cuketa}) na kocky.
Mäso: V panvici zohrej na stupni 11 polovicu oleja ({olej:0.5}). Mäso daj v jednej vrstve, radšej na dvakrát, a opekaj 3 až 4 minúty. Vyber ho na čistý tanier.
Zelenina: Pridaj zvyšok oleja ({olej:0.5}), stiahni na stupeň 8 a 5 minút opekaj cibuľu s mrkvou. Pridaj papriku a cuketu a opekaj ďalšie 3 minúty.
Omáčka: Prilej paradajky ({paradajkykonz}), pridaj 1 ČL sladkej papriky a 1 ČL tymianu a 10 minút dus na stupni 6.
Spojenie: Vráť mäso aj so šťavou z taniera a 2 minúty prehrej na stupni 6. Dlhšie nie, stvrdlo by. Prekroj jeden kúsok, v strede nemá byť ružový.
@sol
!Mäso púšťa vodu a nehnedne? Je ho na panvici priveľa naraz.
#musaka|hrniec na zemiaky, veľká panvica, menší hrniec, metlička, pekáč, strúhadlo
Zemiaky: Zemiaky ({zemiaky}) umy, zalej vodou a na stupni 14 priveď do varu. Stiahni na stupeň 7 a v šupke ich var 15 minút, majú ostať trochu pevné. Zlej, nechaj vychladnúť, olúp a nakrájaj na kolieska hrubé ako prst.
@rura
Mäsová vrstva: Cibuľu ({cibula}) nakrájaj nadrobno, baklažán ({baklazan}) na kocky 1,5 cm. Na panvici zohrej na stupni 8 olej ({olej}) a 7 minút ich opekaj. Pridaj mleté mäso ({mlete}), zvýš na stupeň 10 a 6 minút ho rozdrobuj dohneda.
Omáčka: Prilej paradajky ({paradajkykonz}), pridaj 1 ČL oregana a štipku škorice a 10 minút povar na stupni 7 bez pokrievky, nech zhustne.
Bešamel: V hrnci na stupni 5 roztop maslo ({maslo}), prisyp múku ({muka}) a minútu miešaj metličkou. Po troškách prilievaj mlieko ({mlieko}) a miešaj asi 5 minút, kým nezhustne. Odstav a nechaj 2 minúty chladnúť.
Vajce: Do bešamelu rýchlo vmiešaj rozšľahané vajcia ({vajcia}) a štipku muškátového orieška. Keby bol vriaci, vajce by sa zrazilo.
Vrstvenie: Do pekáča daj polovicu zemiakov, na ne všetko mäso, navrch zvyšok zemiakov. Zalej bešamelom a posyp strúhaným syrom ({syr}).
Pečenie: Peč 35 minút, kým vrch nie je zlatohnedý. Pred krájaním nechaj 10 minút stáť, inak sa rozsype.
!Hnedne vrch priskoro? Prikry ho alobalom.
#losos-plech|veľký plech, papier na pečenie, miska, nôž a doska
@rura
Zemiaky: Zemiaky ({zemiaky}) dobre umy, šupka môže ostať. Nakrájaj ich na mesiačiky hrubé asi 1,5 cm, na plechu s papierom premiešaj s olejom ({olej}) a rozlož v jednej vrstve. Plech zasuň na výšku 3 a peč 20 minút.
Brokolica a losos: Brokolicu ({brokolica}) rozober na ružičky. Lososa ({losos}) osuš a prejdi po ňom prstom, kosti vytiahni pinzetou.
Druhé pečenie: Plech vytiahni, zemiaky posuň nabok, pridaj brokolicu a lososa kožou dole. Pokvapkaj ho šťavou z polovice citróna ({citron}) a peč ďalších 15 minút.
Je to hotové?: Losos je hotový, keď je vnútri svetloružový, nie priesvitný, a pod vidličkou sa delí na lupienky.
Dip: Jogurt ({jogurt}) zmiešaj s 1 PL sekaného kôpru a trochou citrónovej šťavy.
@sol
!Biele kvapky na lososovi sú len bielkovina, nič sa nepokazilo.
#ryba-rajcina|široká panvica s pokrievkou, misa na kuskus, nôž a doska
Ryba: Filé ({treska}) nechaj cez noc rozmraziť v chladničke, zlej vodu, osuš a nakrájaj na kusy asi 5 cm. Skontroluj, či nemá kosti.
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, papriku ({paprika}) a cuketu ({cuketa}) na kocky 1,5 cm, cesnak ({cesnak}) pretlač, olivy ({olivy}) prekroj.
Zelenina: V panvici zohrej na stupni 8 olej ({olej}), 4 minúty opekaj cibuľu, pridaj papriku a cuketu a opekaj ďalších 5 minút.
Omáčka: Pridaj cesnak a pol minúty miešaj. Prilej passatu ({passata}), pridaj 1 ČL oregana, 1 ČL bazalky a olivy a 8 minút povar na stupni 6.
Dusenie ryby: Kusy ryby polož do omáčky, polej ich ňou, prikry a na stupni 5 dus 8 až 10 minút. Nemiešaj, ryba by sa rozpadla. Hotová je, keď je biela a delí sa na lupienky.
@kuskus
@sol
!Pustila ryba veľa vody? Vyber ju na tanier a omáčku 3 minúty povar na stupni 8 bez pokrievky.
#losos-cestoviny|veľký hrniec, hlboká panvica, sitko, hrnček, nôž a doska
Priprav si: Lososa ({losos}) osuš, vytiahni kosti, odrež kožu a nakrájaj na kocky 2 cm. Cibuľu ({cibula}) nakrájaj nadrobno, cesnak ({cesnak}) pretlač.
@cestoviny
Voda z varenia: Kým cestoviny scedíš, naber si hrnček vody, v ktorej sa varili. Zjemní ti omáčku.
Cibuľa: V panvici zohrej olej ({olej}) a opekaj cibuľu 4 minúty na stupni 8. Pridaj cesnak a pol minúty miešaj.
Losos: Pridaj lososa a na stupni 8 ho 4 minúty opatrne obracaj.
Špenát a smotana: Pridaj špenát ({spenat}), miešaj, kým nezvädne, vlej smotanu ({smotana}) a 2 minúty povar na stupni 6.
Spojenie: Vmiešaj cestoviny. Ak je to suché, pridaj pár lyžíc vody z varenia. Dochuť citrónovou šťavou ({citron}) po troškách a kôprom.
@sol
!Citrón pridaj až na konci a po odstavení, inak sa smotana zrazí.
#treska-karfiol|veľký hrniec, pekáč, sitko, strúhadlo, nôž a doska
@rura
Ryba: Filé ({treska}) nechaj cez noc rozmraziť v chladničke, zlej vodu a dobre osuš.
Zelenina: Zemiaky ({zemiaky}) olúp a nakrájaj na kolieska tenké ako minca. Karfiol ({karfiol}) rozober na malé ružičky.
Predvarenie: V hrnci priveď na stupni 14 do varu vodu, vhoď oboje a var 6 minút na stupni 8. Sceď a nechaj odpariť.
Do pekáča: Pekáč vymasti maslom ({maslo}). Rozlož zemiaky s karfiolom, na ne rybu a pokvapkaj citrónom ({citron}).
Smotana: Smotanu ({smotana}) zmiešaj s 1 PL kôpru a štipkou muškátového orieška, rovnomerne polej a posyp strúhaným syrom ({syr}).
Pečenie: Peč 30 minút. Hotové je, keď je syr zlatistý, ryba biela a delí sa na lupienky a zemiak je na vidličke mäkký.
@sol
!Ryba musí byť pred pečením naozaj suchá, inak bude na dne voda.
#dal|širší hrniec, hrniec s pokrievkou na ryžu, sitko, strúhadlo, nôž a doska
@ryza
Priprav si: Červenú šošovicu ({cervenasosovica}) v sitku preplachuj, kým nie je voda číra. Mrkvu ({mrkva}) nastrúhaj, cibuľu ({cibula}) nakrájaj nadrobno, cesnak ({cesnak}) pretlač.
Cibuľa a korenie: V hrnci zohrej na stupni 8 olej ({olej}) a 5 minút opekaj cibuľu. Pridaj cesnak, 1 ČL kurkumy, 1 ČL mletej rasce, pol ČL zázvoru a 2 ČL kari a pol minúty miešaj.
Varenie: Pridaj šošovicu, mrkvu, paradajky ({paradajkykonz}) a vodu ({voda}). Na stupni 14 priveď do varu, stiahni na stupeň 6 a var 15 minút, často miešaj odspodu. Šošovica sa má rozpadnúť na kašu.
Dokončenie: Vlej kokosové mlieko ({kokosmlieko}), vmiešaj špenát ({spenat}) a 3 minúty povar na stupni 6.
@sol
Podávanie: Daj na ryžu a pridaj lyžicu jogurtu ({jogurt}).
!Pri ohrievaní prilej trochu vody, šošovica cez noc zhustne.
#sosovicovy-privarok|väčší hrniec, panvica, malý hrniec na vajcia, sitko, nôž a doska
Šošovica: Šošovicu ({sosovica}) prebrať netreba, len ju prepláchni. Mrkvu ({mrkva}) nakrájaj na malé kocky. Spolu s bobkovým listom zalej vodou ({voda}). Na stupni 14 priveď do varu, stiahni na stupeň 6 a var 25 až 30 minút. Nesoľ, v slanej vode mäkne pomalšie.
Je mäkká?: Ochutnaj pár zrniek. Majú byť mäkké, no celé. Ak nie, pridaj 5 minút.
Zápražka: Cibuľu ({cibula}) nakrájaj nadrobno a na panvici ju na oleji ({olej}) 7 minút opekaj na stupni 8 dozlatista. Zasyp múkou ({muka}) a minútu miešaj.
Zahustenie: K cibuli prilej naberačku vody zo šošovice, rozmiešaj dohladka a vlej do hrnca. Miešaj a na stupni 8 nechaj prevrieť.
Smotana: Kyslú smotanu ({kyslasmotana}) rozmiešaj v hrnčeku s 2 lyžicami horúceho prívarku a vlej späť. Pridaj 1 ČL majoránu, 1 ČL octu a 5 minút povar na stupni 5.
@vajcia
@sol
Podávanie: Podávaj s vajcom, chlebom ({chlieb}) a kyslou uhorkou ({uhorky}).
!Ocot pridávaj po lyžičke a ochutnávaj, pridať sa dá, ubrať nie.
#falafel|plech, papier na pečenie, mixér alebo tyčový mixér s nádobou, sitko, misa
@konz cicer
Osušenie: Cícer vysyp na utierku a dôkladne osuš. Mokrý by spravil kašu, z ktorej sa nedá tvarovať.
Zmes: Do mixéra daj cícer, vločky ({vlocky}), cibuľu ({cibula}) na štvrtky, cesnak ({cesnak}), 1 ČL rasce, 1 ČL koriandra a hrsť petržlenovej vňate. Mixuj krátkymi stlačeniami, zmes má ostať hrubá ako mokrý piesok. Nechaj 10 minút stáť.
@rura
Tvarovanie: Mokrými rukami vytvaruj placôčky veľké ako ping-pongová loptička, trochu ich stlač a polož na plech s papierom. Potri ich olejom ({olej}) z oboch strán. Spolu ich má byť {#}, na jeden kus daj asi {#g} zmesi.
Pečenie: Peč 25 minút, po 12 minútach ich otoč. Majú byť navrchu chrumkavé a zlaté.
@kuskus
Šalát: Uhorku ({uhorka}) a paradajky ({paradajky}) nakrájaj na malé kocky, vmiešaj do vychladnutého kuskusu a pokvapkaj citrónom.
Dip: Grécky jogurt ({greckyjogurt}) rozmiešaj s tahini ({tahini}).
@sol
!Rozpadá sa zmes? Pridaj lyžicu vločiek a počkaj 5 minút.
#quesadilla|hlboká panvica, druhá panvica bez tuku, sitko, strúhadlo, nôž a doska
Priprav si: Cibuľu ({cibula}) a papriku ({paprika}) nakrájaj na malé kocky, syr ({syr}) nastrúhaj. Kukuricu ({kukurica}) sceď.
@konz fazula
Náplň: V panvici zohrej na stupni 8 olej ({olej}) a 6 minút opekaj cibuľu s paprikou. Pridaj fazuľu, passatu ({passata}), 1 ČL rasce, 1 ČL sladkej papriky a pol ČL oregana a 5 minút povar na stupni 6.
Roztlačenie: Vidličkou alebo roztláčadlom rozmliaždi asi polovicu fazule, náplň potom drží. Vmiešaj kukuricu.
Plnenie: Na polovicu tortilly ({tortilla}) rozotri 2 až 3 lyžice náplne, posyp syrom a druhú polovicu prelož navrch.
Opečenie: Na suchej panvici na stupni 8 opekaj 2 až 3 minúty z každej strany, zľahka pritlač lopatkou. Má byť zlatá a syr roztopený.
Podávanie: Nakrájaj na trojuholníky a podávaj s kyslou smotanou ({kyslasmotana}).
!Otáčaj cez preloženú hranu, náplň nevypadne.
#fazulova|veľký hrniec, sitko, tyčový mixér, hrnček, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, mrkvu ({mrkva}), petržlen ({petrzlen}) a zeler ({zeler}) na kocky 1 cm, zemiaky ({zemiaky}) na kocky 2 cm.
@konz fazula
Základ: V hrnci zohrej na stupni 8 olej ({olej}) a 7 minút opekaj cibuľu s koreňovou zeleninou. Zasyp múkou ({muka}), minútu miešaj, odstav a vmiešaj 2 ČL sladkej papriky.
Varenie: Prilievaj vodu ({voda}) po troškách a miešaj, aby neostali hrudky. Pridaj zemiaky a bobkový list. Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 15 minút.
Fazuľa: Pridaj fazuľu a pretlačený cesnak ({cesnak}) a na stupni 7 var ešte 10 minút. Bobkový list vyber.
Zahustenie: Odober asi štvrtinu polievky do nádoby, rozmixuj ju a vráť do hrnca.
Smotana: Kyslú smotanu ({kyslasmotana}) rozmiešaj v hrnčeku s naberačkou polievky a vlej do hrnca. Pridaj 1 ČL majoránu a už nevar.
@sol
Podávanie: Podávaj s chlebom ({chlieb}).
!Kyslá smotana sa vo vriacej polievke zrazí, preto ju najprv rozmiešaj v hrnčeku.
#tekvicova-sosovica|veľký hrniec, tyčový mixér, sitko, panvica, pevný nôž a doska
Tekvica: Hokkaido ({tekvica}) dobre umy, šupka sa je. Na pevnej doske ju rozkroj, lyžicou vyber semená a nakrájaj na kocky 2 cm.
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, mrkvu ({mrkva}) na kolieska. Červenú šošovicu ({cervenasosovica}) prepláchni.
Základ: V hrnci zohrej na stupni 8 olej ({olej}), 4 minúty opekaj cibuľu, pridaj tekvicu a mrkvu a opekaj ďalšie 3 minúty.
Varenie: Pridaj 1 ČL zázvoru, pol ČL kurkumy, šošovicu a vodu ({voda}). Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 18 minút, tekvica sa má dať rozpučiť o stenu hrnca.
Mixovanie: Odstav, vlej kokosové mlieko ({kokosmlieko}) a rozmixuj dohladka. Pridaj štipku muškátového orieška.
Semienka: Slnečnicové semienka ({semienka}) 3 minúty opekaj na suchej panvici na stupni 7 a stále miešaj, zhoria za pár sekúnd.
@sol
Podávanie: Posyp semienkami a podávaj s chlebom ({chlieb}).
!Je tekvica tvrdá na krájanie? Daj ju celú na 3 minúty do mikrovlnky na 750 W, predtým ju viackrát prepichni.
#minestrone|veľký hrniec, sitko, strúhadlo, nôž a doska
Priprav si: Cibuľu ({cibula}), mrkvu ({mrkva}) a zeler ({zeler}) nakrájaj na malé kocky do 1 cm, cuketu ({cuketa}) na kocky 1,5 cm, cesnak ({cesnak}) pretlač.
@konz fazula
Základ: V hrnci zohrej na stupni 8 olej ({olej}) a 7 minút opekaj cibuľu, mrkvu a zeler.
Vývar: Pridaj cesnak, pol minúty miešaj, prilej paradajky ({paradajkykonz}) a vodu ({voda}), pridaj 1 ČL bazalky a 1 ČL oregana. Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 10 minút.
Cestoviny: Pridaj cuketu, zelené fazuľky ({fazulky}), cestoviny ({cestoviny}) a fazuľu a var 12 minút na stupni 8. Občas premiešaj, cestoviny si rady sadnú na dno.
@sol
Podávanie: Posyp strúhaným parmezánom ({parmezan}) a podávaj s chlebom ({chlieb}).
!Na druhý deň cestoviny napijú vývar, pri ohrievaní prilej vodu.
#hraskova|veľký hrniec, panvica, tyčový mixér, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, zemiaky ({zemiaky}) olúp a nakrájaj na kocky 1 cm. Čím sú menšie, tým skôr zmäknú.
Základ: V hrnci zohrej na stupni 8 polovicu oleja ({olej:0.5}) a 4 minúty opekaj cibuľu. Pridaj zemiaky a vodu ({voda}). Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 10 minút.
Hrášok: Pridaj mrazený hrášok ({hrasok}) a cesnak ({cesnak}). Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 4 minúty. Dlhšie nie, stratil by zelenú farbu.
Mixovanie: Odstav, vlej smotanu ({smotana}) a rozmixuj dohladka.
Krutóny: Chlieb ({chlieb}) nakrájaj na kocky a na panvici so zvyškom oleja ({olej:0.5}) 5 minút obracaj na stupni 8, kým nie je chrumkavý.
@sol
Podávanie: Do taniera daj lyžicu jogurtu ({jogurt}) s nasekanou mätou alebo vňaťou, rozdrobený syr ({feta}) a krutóny.
!Krutóny syp až na tanieri, v krabičke by zmäkli.
#sakshuka|široká panvica s pokrievkou, sitko, malá miska, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, papriku ({paprika}) na tenké pásiky, cesnak ({cesnak}) pretlač.
@konz cicer
Základ: V panvici zohrej na stupni 8 olej ({olej}) a 7 minút opekaj cibuľu s paprikou domäkka. Pridaj cesnak, 1 ČL rasce a 2 ČL sladkej papriky a pol minúty miešaj.
Omáčka: Prilej paradajky ({paradajkykonz}), pridaj cícer a 10 minút povar na stupni 7 bez pokrievky. Má byť taká hustá, že po lyžici na chvíľu ostane stopa.
Vajcia: Lyžicou sprav v omáčke jamky. Vajcia ({vajcia}) rozbíjaj po jednom do misky a z nej ich zosúvaj do jamiek, tak sa do jedla nedostane škrupina.
Dovarenie: Prikry a na stupni 5 var 8 minút, kým bielok aj žĺtok nie sú celkom tuhé. Dieťaťu tekutý žĺtok nedávaj.
@sol
Podávanie: Posyp rozdrobeným syrom ({feta}) a vňaťou a podávaj s chlebom ({chlieb}).
!Na druhý deň je lepšie uvariť vajcia čerstvé, do omáčky ich daj len toľko, koľko dnes zjete.
#leco|široká panvica alebo hrniec, miska, strúhadlo, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj na tenké prúžky, papriku ({paprika}) zbav jadrovníka a nakrájaj na pásiky, paradajky ({paradajky}) na štvrtky.
Cibuľa: V panvici zohrej na stupni 8 olej ({olej}) a 5 minút opekaj cibuľu, kým nie je sklovitá.
Paprika: Pridaj papriku a pol ČL rasce, prikry a 10 minút dus na stupni 6. Paradajky zatiaľ nepridávaj, v kyslom paprika mäkne pomaly.
Paradajky: Pridaj paradajky a 2 ČL sladkej papriky a dus bez pokrievky ďalších 12 minút na stupni 7, nech sa voda odparí.
Vajcia: Vajcia ({vajcia}) rozšľahaj vidličkou v miske, vlej ich do leča a na stupni 5 pomaly miešaj 3 až 4 minúty, kým nie sú celkom tuhé.
@sol
Podávanie: Posyp strúhaným syrom ({syr}) a podávaj s chlebom ({chlieb}).
!Je lečo vodnaté? Nechaj ho odpariť ešte pred pridaním vajec.
#frittata|zapekacia forma, hrniec, panvica, veľká miska, metlička alebo vidlička, strúhadlo
@rura
Zemiaky: Zemiaky ({zemiaky}) olúp, nakrájaj na kolieska tenké ako minca a vhoď do vody, ktorú privedieš do varu na stupni 14. Var 8 minút na stupni 8. Sceď ich.
Špenát: Cibuľu ({cibula}) nakrájaj nadrobno a na panvici na oleji ({olej}) 5 minút opekaj na stupni 8. Pridaj špenát ({spenat}) a miešaj, kým sa voda neodparí. To je dôležité, inak bude frittata mokrá.
Vajcia: Vajcia ({vajcia}) rozšľahaj s mliekom ({mlieko}), štipkou muškátového orieška a čiernym korením.
Do formy: Formu vymasti, rozlož zemiaky so špenátom, zalej vajcami a posyp strúhaným syrom ({syr}).
Pečenie: Peč 25 minút. Formou potras: keď sa stred netrasie ako voda, je hotové. Nechaj 5 minút stáť, ľahšie sa krája.
Podávanie: Podávaj s paradajkami ({paradajky}) a jogurtom ({jogurt}).
!Bežná malá forma na tri dni nestačí. Keď je vrstva hrubšia ako 5 cm, pridaj 10 minút alebo použi dve formy.
#karfiolove-placky|hrniec, plech, papier na pečenie, veľká misa, strúhadlo, sitko
Karfiol: Karfiol ({karfiol}) rozober na ružičky a vhoď do vody, ktorú privedieš do varu na stupni 14. Var 6 minút na stupni 8. Sceď, nechaj 5 minút odpariť a roztlač vidličkou na hrubé kúsky.
@rura
Zmes: Pridaj vajcia ({vajcia}), vločky ({vlocky}), strúhaný syr ({syr}), nadrobno nakrájanú cibuľu ({cibula}) a pretlačený cesnak ({cesnak}). Premiešaj a nechaj 10 minút stáť, vločky nasiaknu.
Placky: Na plech s papierom klaď kopčeky po 2 lyžiciach a stlač ich na hrúbku 1,5 cm. Potri olejom ({olej}). Spolu ich má byť {#}, na jeden kus daj asi {#g} zmesi.
Pečenie: Peč 25 minút, po 15 minútach ich otoč. Skôr sa prilepia a potrhajú.
@supka
Dip: Grécky jogurt ({greckyjogurt}) zmiešaj s 2 PL nasekanej pažítky.
@sol
!Zmes je riedka? Karfiol bol mokrý, pridaj 2 lyžice vločiek.
#cuketove-placky|veľká panvica, misa, strúhadlo, tanier s papierovou utierkou
Cuketa: Cuketu ({cuketa}) nastrúhaj nahrubo, pridaj pol ČL soli a nechaj 10 minút stáť. Potom ju po hrstiach silno vyžmýkaj nad drezom. Z toho závisí, či budú placky držať.
Cesto: K cukete daj vajcia ({vajcia}), múku ({muka}), vločky ({vlocky}), pretlačený cesnak ({cesnak}) a rozdrobený syr ({feta}). Premiešaj, cesto má z lyžice padať v kusoch, nie tiecť.
Smaženie: Na panvici zohrej na stupni 8 lyžicu oleja. Naber lyžicu cesta, stlač na placku a opekaj 3 až 4 minúty. Otoč, keď sú okraje hnedé, a opekaj rovnako z druhej strany. Spolu ich má byť {#}, na jeden kus daj asi {#g} cesta.
Ďalšie dávky: Pokračuj, pred každou dávkou pridaj trochu oleja (spolu {olej}). Hotové odkladaj na papierovú utierku.
Dip: Tvaroh ({tvaroh}) vymiešaj s jogurtom ({jogurt}) a 1 PL kôpru.
!Zvonku tmavé a vnútri surové? Stiahni na stupeň 7 a rob tenšie placky.
#gnocchi-spenat|veľký hrniec, hlboká panvica, pekáč, sitko, strúhadlo
@rura
@gnocchi
Omáčka: Cibuľu ({cibula}) nakrájaj nadrobno a na oleji ({olej}) ju 5 minút opekaj na stupni 8. Pridaj pretlačený cesnak ({cesnak}), pol minúty miešaj, potom špenát ({spenat}) a nechaj ho zvädnúť.
Passata: Prilej passatu ({passata}), pridaj 1 ČL bazalky a štipku muškátového orieška a 5 minút povar na stupni 6.
Do pekáča: Vmiešaj gnocchi, presuň do pekáča. Mozzarellu ({mozzarella}) sceď a natrhaj na kúsky, rozlož navrch a posyp parmezánom ({parmezan}).
Pečenie: Peč 15 minút, kým syr nie je roztopený a miestami zlatistý.
@sol
!Gnocchi nevar dlhšie, rozvarené sa v rúre rozpadnú na kašu.
#krupoto-cvikla|široký hrniec, sitko, strúhadlo, nôž a doska
Krúpy vopred: Krúpy ({krupy}) prepláchni. Ak si spomenieš večer vopred, namoč ich na noc do vody, uvaria sa skôr.
Cvikla: Cviklu ({cvikla}) olúp a nastrúhaj nahrubo. Farbí, daj si rukavice alebo si ruky hneď umy.
Základ: Cibuľu ({cibula}) nakrájaj nadrobno, na oleji ({olej}) ju 5 minút opekaj na stupni 8, pridaj pretlačený cesnak ({cesnak}) a krúpy a minútu miešaj.
Varenie: Pridaj cviklu, 1 ČL tymianu a polovicu vody ({voda:0.5}), na stupni 14 priveď do varu, stiahni na stupeň 6 a var 30 až 35 minút. Vždy keď sa voda vpije, prilej trochu zo zvyšku ({voda:0.5}) a premiešaj.
Je to hotové?: Krúpy majú byť mäkké, no v strede trochu pružné, a všetko má byť krémové. Ak treba, prilej vodu a pridaj 5 minút.
Syr: Odstav, dochuť citrónovou šťavou a vmiešaj polovicu rozdrobeného syra ({feta:0.5}).
@sol
Podávanie: Na tanieri posyp zvyškom syra a nasekanými orechmi ({orechy}) a pridaj lyžicu jogurtu ({jogurt}).
!Balkánsky syr je slaný, najprv ho vmiešaj a až potom ochutnaj, či treba soľ.
#pohanka-huby|hrniec s pokrievkou, veľká panvica, sitko, strúhadlo, nôž a doska
Pohánka: Pohánku ({pohanka}) prepláchni v sitku, daj do hrnca s {~pohanka*2} vody a na stupni 14 priveď do varu. Hneď vypni, prikry a nechaj 15 minút dôjsť. Nemiešaj ju, rozvarila by sa.
Priprav si: Šampiňóny ({sampinony}) očisti vlhkou utierkou, vodou ich nemáčaj. Nakrájaj ich na plátky. Cibuľu ({cibula}) nakrájaj nadrobno, cesnak ({cesnak}) pretlač, parmezán ({parmezan}) nastrúhaj.
Huby: V panvici zohrej na stupni 11 olej ({olej}), huby rozlož čo najtenšie a 3 minúty nemiešaj. Potom obracaj ešte 4 až 5 minút, kým sa voda neodparí a nie sú hnedé.
Zelenina: Stiahni na stupeň 8, pridaj cibuľu, cesnak, 1 ČL tymianu a hrášok ({hrasok}) a 5 minút opekaj.
Spojenie: Vlej smotanu ({smotana}), na stupni 6 nechaj prevrieť a vmiešaj pohánku a parmezán. Posyp vňaťou.
@sol
!Huby sa varia vo vlastnej šťave? Je ich na panvici veľa, opekaj ich na dvakrát.
#bulgur-salat|veľký plech, papier na pečenie, misa, sitko, nôž a doska
@rura
Zelenina: Papriku ({paprika}), cuketu ({cuketa}) a baklažán ({baklazan}) nakrájaj na kocky 2 cm, cibuľu ({cibula}) na mesiačiky. Na plechu s papierom premiešaj s olejom ({olej}) a 1 ČL oregana. Rozhrň do jednej vrstvy, radšej na dva plechy.
Pečenie: Peč 30 minút, po 15 minútach premiešaj.
@konz cicer
Cícer: Posledných 10 minút prisyp cícer na plech k zelenine.
@bulgur
Spojenie: Vo veľkej mise zmiešaj bulgur so zeleninou, pokvapkaj šťavou z citróna ({citron}), posyp rozdrobeným syrom ({feta}) a vňaťou.
@sol
!Chutí teplé aj studené, do práce ho netreba ohrievať.
#tekvica-cestoviny|pekáč, veľký hrniec, sitko, hrnček, vidlička alebo mixér, pevný nôž a doska
@rura
Do pekáča: Tekvicu hokkaido ({tekvica}) umy, rozkroj, lyžicou vyber semená a aj so šupkou nakrájaj na kocky 2 cm. Daj ju do pekáča s neolúpaným cesnakom ({cesnak}) a doprostred polož syr ({feta}) vcelku. Polej olejom ({olej}) a pridaj 1 ČL tymianu.
Pečenie: Peč 30 minút. Tekvica sa má dať rozpučiť vidličkou.
@cestoviny
Voda a špenát: Pred scedením si odlož hrnček vody z varenia. Do hrnca k cestovinám hoď na posledných 30 sekúnd špenát ({spenat}) a sceď ich spolu.
Omáčka: Cesnak vytlač zo šupky späť do pekáča, šupky vyhoď. Všetko roztlač vidličkou a prilievaj vodu z varenia, kým nie je omáčka krémová. Kto ju chce úplne hladkú, rozmixuje ju.
Spojenie: Vmiešaj cestoviny so špenátom, pridaj štipku muškátového orieška a posyp nasekanými orechmi ({orechy}).
@sol
!Syr je slaný, soľ pridaj až po ochutnaní.
#polenta-huby|hrniec s hrubším dnom, metlička, veľká panvica, strúhadlo, nôž a doska
Ragú, huby: Šampiňóny ({sampinony}) očisti vlhkou utierkou a nakrájaj na plátky. V panvici zohrej na stupni 11 olej ({olej}) a opekaj ich 7 minút, kým sa voda neodparí a nezhnednú.
Ragú, omáčka: Stiahni na stupeň 8, pridaj nadrobno nakrájanú cibuľu ({cibula}), 4 minúty opekaj, pridaj pretlačený cesnak ({cesnak}), passatu ({passata}) a 1 ČL tymianu a 10 minút povar na stupni 6.
Polenta: V hrnci na stupni 10 priveď do varu mlieko ({mlieko}) s vodou ({voda}). Stiahni na stupeň 5, jednou rukou pomaly syp polentu ({polenta}), druhou stále šľahaj metličkou. Keby šla naraz, budú v nej hrudky.
Varenie polenty: Na stupni 5 miešaj toľko, koľko píše obal, instantná potrebuje 3 až 5 minút, obyčajná 20 až 30. Bublá a prská, daj pozor na ruky.
Parmezán: Odstav a vmiešaj strúhaný parmezán ({parmezan}).
@sol
Podávanie: Polentu daj na tanier, na ňu ragú a natrhanú mozzarellu ({mozzarella}).
!Polenta v chladničke stuhne. Nakrájaj ju na plátky a opeč na panvici na stupni 8, alebo ju rozmiešaj s horúcim mliekom.
#bryndza-zemiaky|veľký plech, papier na pečenie, miska, nôž a doska
@rura
Zemiaky: Zemiaky ({zemiaky}) kefkou dobre umy, šupka ostáva. Osuš ich a rozpoľ, väčšie na štvrtky. Na plechu s papierom premiešaj s olejom ({olej}) a 1 ČL rasce a polož reznou stranou dole, budú chrumkavé.
Pečenie: Peč 35 minút. Hotové sú, keď nôž vojde bez odporu a spodok je zlatohnedý.
Dip: Bryndzu ({bryndza}) roztlač vidličkou, pridaj tvaroh ({tvaroh}), jogurt ({jogurt}), pol ČL sladkej papriky a 2 PL pažítky a vymiešaj dohladka.
Zelenina: Uhorku ({uhorka}) a reďkovky ({redkovka}) umy a nakrájaj na kolieska.
Podávanie: Zemiaky nesoľ, bryndza je slaná dosť. Podávaj s dipom a zeleninou.
!Dip skladuj zvlášť a neohrievaj ho.
#brokolicove-fasirky|hrniec na brokolicu, hrniec na zemiaky, plech, papier na pečenie, misa, strúhadlo, roztláčadlo
Brokolica: Brokolicu ({brokolica}) rozober na ružičky a vhoď do vody, ktorú privedieš do varu na stupni 14. Var 5 minút na stupni 8. Sceď, nechaj odpariť a nožom nadrobno posekaj.
@rura
Zmes: Zmiešaj ju s vajcami ({vajcia}), strúhaným syrom ({syr}), vločkami ({vlocky}) a nadrobno nakrájanou cibuľou ({cibula}). Nechaj 10 minút stáť, vločky zmes spoja.
Tvarovanie: Mokrými rukami vytvaruj placky hrubé 2 cm, polož na plech s papierom a potri olejom ({olej}). Spolu ich má byť {#}, na jeden kus daj asi {#g} zmesi.
Pečenie: Peč 25 minút, po 15 minútach ich lopatkou otoč.
@zemiaky
Kaša: Mlieko ({mlieko}) zohrej v mikrovlnke, 1 až 2 minúty na 750 W, a spolu s maslom ({maslo}) a štipkou muškátového orieška ho zapracuj roztláčadlom do zemiakov.
@sol
!Zmes sa nelepí? Pridaj lyžicu vločiek alebo jedno vajce.
#fazulkovy|hrniec na zemiaky, hrniec na fazuľky, širší hrniec, metlička, malý hrniec na vajcia
@zemiaky
Fazuľky: Mrazené fazuľky ({fazulky}) daj do vody, ktorú privedieš do varu na stupni 14, má ich len prikryť, a var 8 minút na stupni 8. Sceď, ale hrnček vody si odlož.
Základ: Cibuľu ({cibula}) nakrájaj nadrobno a na masle ({maslo}) ju 4 minúty opekaj na stupni 8. Zasyp múkou ({muka}) a minútu miešaj, nesmie zhnednúť.
Omáčka: Za stáleho miešania metličkou prilievaj po troškách mlieko ({mlieko}) a potom vodu z fazuliek. Na stupni 7 miešaj, kým nezhustne.
Dokončenie: Pridaj fazuľky, smotanu ({smotana}) a 2 PL kôpru a 5 minút povar na stupni 5. Dochuť 1 až 2 ČL octu alebo citrónovej šťavy.
@vajcia
@sol
!Hrudky v omáčke zmiznú, keď ju pred pridaním fazuliek krátko rozmixuješ.
#tofu-ryza|veľká panvica, hrniec s pokrievkou na ryžu, miska, tanier, nôž a doska
@ryza
Tofu: Tofu ({tofu}) vybaľ, zabaľ do papierovej utierky a 5 minút ho zaťaž tanierom, nech z neho odtečie voda. Nakrájaj na kocky 2 cm.
Priprav si: Mrkvu ({mrkva}) nakrájaj na tenké pásiky, papriku ({paprika}) na prúžky, brokolicu ({brokolica}) na malé ružičky, cesnak ({cesnak}) pretlač.
Omáčka: V miske rozmiešaj arašidové maslo ({arasidove}), med ({med}), 2 PL sójovej omáčky, pol ČL zázvoru, lyžicu citrónovej šťavy a 4 PL teplej vody, kým nie je hladká.
Opečenie tofu: V panvici zohrej na stupni 10 olej ({olej}) a tofu opekaj 6 až 8 minút, každé 2 minúty ho otoč. Zlaté vyber na tanier.
Zelenina: Na tú istú panvicu daj zeleninu a cesnak, podlej pol hrnčekom vody a 5 minút opekaj na stupni 10. Má ostať trochu chrumkavá, dieťaťu ju potom dodus domäkka.
Spojenie: Vráť tofu, vlej omáčku a minútu prehrej na stupni 6.
!Sójová omáčka je slaná, ďalej už nesoľ. Detskú porciu odlož skôr, než omáčku vleješ.
#gulasova|veľký hrniec s pokrievkou, nôž a doska
Priprav si: Hovädzie ({hovadzie}) osuš a nakrájaj na kocky 1,5 cm. Cibuľu ({cibula}) nakrájaj nadrobno.
Cibuľa a mäso: V hrnci zohrej na stupni 8 olej ({olej}) a 8 minút opekaj cibuľu dozlatista. Zvýš na stupeň 10, pridaj mäso a 5 minút ho obracaj dohneda.
Paprika a pretlak: Odstav z platne, vmiešaj 1 PL sladkej papriky, 1 ČL rasce a pretlak ({pretlak}).
Varenie mäsa: Zalej vodou ({voda}), na stupni 14 priveď do varu, prikry a na stupni 5 var 70 minút.
Zelenina: Mrkvu ({mrkva}), papriku ({paprika}) a zemiaky ({zemiaky}) nakrájaj na kocky 1,5 cm, pridaj a var ešte 20 minút na stupni 6.
Je to hotové?: Mäso sa má dať rozdeliť lyžicou. Ak nie, var ďalej a skúšaj po 10 minútach.
Dochutenie: Vmiešaj 2 ČL majoránu a 2 pretlačené strúčiky cesnaku.
@sol
Podávanie: Podávaj s chlebom ({chlieb}).
!Hustejšiu ju spravíš tak, že pár kociek zemiakov roztlačíš o stenu hrnca.
#kapustnica|veľký hrniec, sitko, nôž a doska
Priprav si: Kyslú kapustu ({kyslakapusta}) prepláchni v sitku, vyžmýkaj a prekrájaj. Šunku ({sunka}) nakrájaj na kocky, cibuľu ({cibula}) nadrobno, zemiaky ({zemiaky}) na kocky 1,5 cm.
Základ: V hrnci zohrej na stupni 8 olej ({olej}) a 6 minút opekaj cibuľu so šunkou.
Paprika a pretlak: Odstav, vmiešaj 2 ČL sladkej papriky a pretlak ({pretlak}).
Kapusta: Pridaj kapustu, pol ČL rasce, bobkový list a vodu ({voda}). Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 20 minút.
Zemiaky: Pridaj zemiaky a var ďalších 15 minút na stupni 7. V kyslom mäknú pomalšie, preto idú dnu až po kapuste. Jeden ochutnaj.
Dochutenie: Vyber bobkový list, pridaj 1 ČL majoránu a pretlačený strúčik cesnaku. Šunka aj kapusta sú slané, soľ asi netreba.
Podávanie: Podávaj s lyžicou kyslej smotany ({kyslasmotana}) a chlebom ({chlieb}).
!Príliš kyslá? Pridaj štipku cukru alebo viac smotany.
#borsc|veľký hrniec, panvica, strúhadlo, nôž a doska
Mäso: Hovädzie ({hovadzie}) nakrájaj na kocky 2 cm, zalej studenou vodou ({voda}), pridaj bobkový list a na stupni 10 priveď do varu. Penu z hladiny pozbieraj lyžicou a na stupni 5 var 70 minút.
Cvikla: Cviklu ({cvikla}) a mrkvu ({mrkva}) olúp a nastrúhaj nahrubo, cibuľu ({cibula}) nakrájaj nadrobno. Cvikla farbí, použi rukavice.
Dusenie cvikly: Na panvici zohrej olej ({olej}), pridaj cibuľu, mrkvu, cviklu, pretlak ({pretlak}) a 1 PL octu. 10 minút dus na stupni 7. Ocot udrží červenú farbu.
Zemiaky a kapusta: Zemiaky ({zemiaky}) nakrájaj na kocky, kapustu ({kapusta}) na tenké rezance. Pridaj k mäsu a var 10 minút na stupni 7.
Spojenie: Pridaj cviklu z panvice a var ešte 10 minút na stupni 6. Mäso aj zemiaky majú byť mäkké.
Dochutenie: Vyber bobkový list a vmiešaj 2 pretlačené strúčiky cesnaku.
@sol
Podávanie: Podávaj s kyslou smotanou ({kyslasmotana}) a chlebom ({chlieb}).
!Po pridaní cvikly už polievku nevar prudko, zhnedla by.
#kokosova|širší hrniec, hrniec na rezance, sitko, nôž a doska
Priprav si: Kuracie prsia ({kurprsia}) nakrájaj na tenké prúžky. Mrkvu ({mrkva}) a papriku ({paprika}) na tenké prúžky, šampiňóny ({sampinony}) na plátky, cesnak ({cesnak}) pretlač.
@cestoviny
Základ: V hrnci zohrej na stupni 8 olej ({olej}), pridaj cesnak a pol ČL zázvoru a pol minúty miešaj. Pridaj mäso, zvýš na stupeň 10 a 4 minúty ho obracaj, kým nie je biele.
Varenie: Pridaj mrkvu, papriku a huby, zalej vodou ({voda}) a kokosovým mliekom ({kokosmlieko}). Na stupni 14 priveď do varu, stiahni na stupeň 6 a var 10 minút.
Detská porcia a dochutenie: Odlož porciu pre dieťa. Do zvyšku pridaj 1 až 2 PL sójovej omáčky a šťavu z pol citróna, ochutnaj.
Podávanie: Rezance daj do taniera a zalej polievkou.
!Kokosové mlieko sa v konzerve oddelí, pred otvorením ňou zatras. Hrudky sa v polievke rozpustia.
#rybacia|veľký hrniec, nôž a doska
Ryba: Filé ({treska}) nechaj cez noc rozmraziť v chladničke, osuš, skontroluj kosti a nakrájaj na kúsky 3 cm.
Zelenina: Pór ({por}) pozdĺžne rozrež, dôkladne vypláchni piesok medzi listami a nakrájaj na tenké polkolieska. Mrkvu ({mrkva}) nakrájaj na malé kocky, zemiaky ({zemiaky}) na kocky 1,5 cm.
Základ: V hrnci roztop maslo ({maslo}) a dus pór s mrkvou 5 minút na stupni 8.
Varenie: Pridaj zemiaky, bobkový list a vodu ({voda}). Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 15 minút.
Mlieko a ryba: Stiahni na stupeň 5, vlej mlieko ({mlieko}) a smotanu ({smotana}). Keď sa z polievky parí, pridaj rybu a 5 minút ju nechaj len slabo vrieť. Hotová je, keď je biela a rozpadáva sa.
@sol
Podávanie: Vyber bobkový list, posyp kôprom a podávaj s chlebom ({chlieb}).
!Prudký var mlieko zrazí a rybu rozbije, drž stupeň 5.
#paradajkova|veľký hrniec, strúhadlo, sitko, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, mrkvu ({mrkva}) nastrúhaj najemno, osladí kyslé paradajky. Ryžu ({ryza}) prepláchni.
Základ: V hrnci zohrej na stupni 8 olej ({olej}) a 6 minút opekaj cibuľu s mrkvou.
Varenie: Pridaj passatu ({passata}), vodu ({voda}), 1 ČL bazalky, pol ČL oregana a strúčik cesnaku. Na stupni 10 priveď do varu, pozor, paradajky prskajú.
Ryža: Nasyp ryžu a na stupni 6 var 18 minút, každých pár minút premiešaj odspodu.
Smotana: Kyslú smotanu ({kyslasmotana}) rozmiešaj v hrnčeku s naberačkou polievky, vlej do hrnca a už nevar.
@sol
Podávanie: Posyp strúhaným syrom ({syr}) a podávaj s chlebom ({chlieb}).
!Ryža do druhého dňa zhustne, pri ohrievaní prilej vodu.
#cesnakova|veľký hrniec, panvica, miska, strúhadlo, nôž a doska
Zemiaky: Zemiaky ({zemiaky}) olúp a nakrájaj na kocky 1 cm. Daj do hrnca s vodou ({voda}) a pol ČL rasce. Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 15 minút domäkka.
Krutóny: Chlieb ({chlieb}) nakrájaj na kocky a na panvici s olejom ({olej}) ho 5 minút obracaj na stupni 8, kým nie je chrumkavý.
Cesnak: Cesnak ({cesnak}) olúp a pretlač rovno do polievky. Pridávaj ho až teraz, dlhým varením stratí chuť.
Vajcia: Vajcia ({vajcia}) v miske rozšľahaj. Polievku miešaj dookola a vajcia lej tenkým prúdom, spravia sa jemné nitky. 3 minúty povar na stupni 6.
Dochutenie: Pridaj 1 ČL majoránu a vňať.
@sol
Podávanie: Do taniera daj strúhaný syr ({syr}), zalej polievkou a posyp krutónmi.
!Pre dieťa odober polievku ešte pred cesnakom, alebo ho daj len trochu.
#karfiolova|veľký hrniec, metlička, miska, nôž a doska
Priprav si: Karfiol ({karfiol}) rozober na malé ružičky, mrkvu ({mrkva}) a zemiaky ({zemiaky}) nakrájaj na kocky 1 cm.
Zápražka: V hrnci na stupni 5 roztop maslo ({maslo}), prisyp múku ({muka}) a 2 minúty miešaj, kým nezačne voňať po orieškoch.
Voda: Prilievaj vodu ({voda}), prvý hrnček po troškách, a šľahaj metličkou, aby neostali hrudky. Na stupni 14 priveď do varu.
Zelenina: Pridaj mrkvu a zemiaky, stiahni na stupeň 7 a var 8 minút. Pridaj karfiol a var ďalších 10 minút.
Vajcia: Vajcia ({vajcia}) rozšľahaj v miske a za stáleho miešania ich vlej tenkým prúdom. 3 minúty povar na stupni 6.
Smotana: Vlej smotanu ({smotana}), pridaj štipku muškátového orieška a odstav.
@sol
Podávanie: Posyp vňaťou a podávaj s chlebom ({chlieb}).
!Horúci hrniec so zápražkou a prvá voda prskne, lej ju pomaly a z nízka.
#brokolicova|veľký hrniec, tyčový mixér, strúhadlo, panvica alebo hriankovač, nôž a doska
Priprav si: Brokolicu ({brokolica}) rozober na ružičky, hlúbik olúp a nakrájaj tiež. Zemiaky ({zemiaky}) nakrájaj na kocky 1 cm, cibuľu ({cibula}) nadrobno, syr ({syr}) nastrúhaj.
Základ: V hrnci zohrej na stupni 8 olej ({olej}) a 4 minúty opekaj cibuľu. Pridaj zemiaky a vodu ({voda}). Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 10 minút.
Brokolica: Pridaj brokolicu a strúčik cesnaku a var 7 minút na stupni 7. Má byť mäkká, ale ešte sýtozelená.
Mixovanie: Odstav, vlej smotanu ({smotana}), pridaj syr a štipku muškátového orieška a rozmixuj dohladka.
@sol
Podávanie: Chlieb ({chlieb}) opeč nasucho na panvici na stupni 8 alebo v hriankovači a podávaj k polievke.
!Je hustá? Pridaj vodu po pol hrnčeku a znova premixuj.
#sosovicova-polievka|veľký hrniec, sitko, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, mrkvu ({mrkva}) a zeler ({zeler}) na kocky 1 cm, zemiaky ({zemiaky}) na kocky 1,5 cm. Šošovicu ({sosovica}) prepláchni v sitku.
Základ: V hrnci zohrej na stupni 8 olej ({olej}) a 7 minút opekaj cibuľu, mrkvu a zeler.
Šošovica: Pridaj šošovicu, bobkový list a vodu ({voda}). Na stupni 14 priveď do varu, stiahni na stupeň 6 a var 25 minút. Soľ zatiaľ nie, šošovica by mäkla pomaly.
Zemiaky: Pridaj zemiaky a var ešte 15 minút na stupni 6, kým nie je všetko mäkké.
Dochutenie: Vyber bobkový list, pridaj 1 ČL majoránu, pretlačený strúčik cesnaku a 1 ČL octu.
@sol
Podávanie: Podávaj s kyslou smotanou ({kyslasmotana}) a chlebom ({chlieb}).
!Pri ohrievaní prilej vodu, šošovica zhustne.
#cicerova|veľký hrniec, sitko, strúhadlo, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, mrkvu ({mrkva}) na malé kocky.
@konz cicer
Základ: V hrnci zohrej na stupni 8 olej ({olej}) a 6 minút opekaj cibuľu s mrkvou. Pridaj 2 pretlačené strúčiky cesnaku a pol ČL rozmarínu a pol minúty miešaj.
Varenie: Prilej paradajky ({paradajkykonz}) a vodu ({voda}), pridaj cícer. Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 10 minút.
Cestoviny: Nasyp cestoviny ({cestoviny}) a var ich na stupni 8 podľa času na obale, občas premiešaj odspodu. Na posledné 2 minúty pridaj špenát ({spenat}).
@sol
Podávanie: Posyp strúhaným parmezánom ({parmezan}).
!Keď varíš na viac dní, uvar cestoviny zvlášť a pridávaj ich do taniera, nerozmočia sa.
#rezen-rura|plech, papier na pečenie, 3 hlboké taniere, hrniec, roztláčadlo, nôž a doska
@rura
@zemiaky
Mäso: Kuracie prsia ({kurprsia}) osuš a naplocho rozrež na plátky hrubé asi 1 cm. Hrubšie prikry fóliou a naklep. Spolu má byť plátkov {#}.
Tri taniere: Do prvého daj múku ({muka}), do druhého rozšľahané vajcia ({vajcia}), do tretieho strúhanku ({struhanka}).
Obaľovanie: Každý plátok obaľ v múke a oklep, ponor do vajca a nechaj odkvapkať, nakoniec obaľ v strúhanke a zľahka pritlač. Jednou rukou rob suché, druhou mokré, prsty sa ti neobalia.
Pečenie: Polož ich na plech s papierom tak, aby sa nedotýkali, a rovnomerne pokvapkaj olejom ({olej}). Peč 20 minút, po 10 minútach ich otoč. Majú byť zlaté a v strede biele.
Kaša: Mlieko ({mlieko}) zohrej v mikrovlnke, 1 až 2 minúty na 750 W, a s maslom ({maslo}) zapracuj roztláčadlom do zemiakov.
@sol
Podávanie: Podávaj s uhorkou ({uhorka}).
!Strúhanka ostala biela? Chýba jej olej, pokvapkaj suché miesta a pridaj 3 minúty.
#cina|veľká panvica alebo wok, hrniec s pokrievkou na ryžu, misa, tanier, nôž a doska
@ryza
Mäso: Kuracie prsia ({kurprsia}) nakrájaj na tenké prúžky a v mise premiešaj s múkou ({muka}). Ostanú šťavnaté a omáčka zhustne.
Zelenina: Pór ({por}) pozdĺžne rozrež, vypláchni piesok a nakrájaj na prúžky. Mrkvu ({mrkva}) a papriku ({paprika}) nakrájaj na tenké rezance. Kukuricu ({kukurica}) sceď.
Opečenie mäsa: V panvici zohrej na stupni 11 polovicu oleja ({olej:0.5}), mäso rozhrň a 6 minút opekaj, občas obráť. Vyber ho na čistý tanier.
Opečenie zeleniny: Pridaj zvyšok oleja ({olej:0.5}), stiahni na stupeň 10 a 6 minút opekaj pór, mrkvu a papriku. Stále miešaj.
Spojenie: Vráť mäso, pridaj kukuricu, 5 PL vody a štvrť ČL zázvoru a 2 minúty prehrej na stupni 8.
Detská porcia a dochutenie: Odlož porciu pre dieťa. Zvyšok dochuť 2 PL sójovej omáčky, soľ už netreba.
!Mäso sa lepí na panvicu? Nebola dosť horúca, počkaj minútu a samo sa pustí.
#rizoto-kura|široký hrniec s pokrievkou, sitko, strúhadlo, kanvica, nôž a doska
Priprav si: Kuracie prsia ({kurprsia}) nakrájaj na kocky 2 cm, cibuľu ({cibula}) nadrobno, mrkvu ({mrkva}) nastrúhaj nahrubo. Vodu ({voda}) daj zovrieť do kanvice. Ryžu ({ryza}) prepláchni v sitku.
Cibuľa a mäso: V hrnci zohrej na stupni 8 olej ({olej}), 4 minúty opekaj cibuľu, pridaj kura a 5 minút ho obracaj, kým nie je biele.
Ryža: Pridaj mrkvu a ryžu a minútu miešaj, nech sa ryža obalí olejom.
Varenie: Zalej horúcou vodou, na stupni 14 priveď do varu, prikry a na stupni 5 var 18 minút. Na posledných 5 minút prisyp hrášok ({hrasok}).
Je to hotové?: Ochutnaj ryžu. Ak je tvrdá a voda sa už vpila, prilej pol hrnčeka horúcej vody a pridaj 3 minúty.
@sol
Podávanie: Vmiešaj strúhaný parmezán ({parmezan}) a posyp vňaťou.
!Ryžu s mäsom daj do hodiny do chladničky a zjedz najneskôr na druhý deň.
#sekana|pekáč, veľká misa, hrniec na zemiaky, nôž a doska
@rura
Zmes: V mise spoj mleté hovädzie ({mlete}) a morčacie ({mletemorka}), vajcia ({vajcia}), strúhanku ({struhanka}), nadrobno nakrájanú cibuľu ({cibula}), pretlačený cesnak ({cesnak}), 2 ČL majoránu a 1 ČL sladkej papriky. Mies rukou 2 minúty, kým nie je zmes hladká a lepivá.
Šiška: Pekáč vymasti olejom ({olej}). Mokrými rukami vytvaruj šišku hrubú asi 8 cm a uhlaď praskliny. Pre veľké množstvo sprav radšej dve menšie.
Pečenie: Podlej pohárom vody a peč 55 minút. Každých 15 minút ju polej šťavou z pekáča a podľa potreby dolej vodu.
Je to hotové?: Prepichni ju v strede. Šťava má byť číra, s teplomerom aspoň 72 °C. Pred krájaním ju nechaj 10 minút odpočívať, inak sa rozpadne.
@zemiaky
@sol
Podávanie: Podávaj s kyslou uhorkou ({uhorky}).
!Soľ v mäse pocítiš celú: pre dieťa vytvaruj malú šišku zvlášť a len zvyšok osoľ.
#rybie-prsty|plech, papier na pečenie, 3 hlboké taniere, hrniec, roztláčadlo, nôž a doska
@rura
Ryba: Filé ({treska}) nechaj cez noc rozmraziť v chladničke. Veľmi dobre ho osuš papierovou utierkou, skontroluj kosti a nakrájaj na prúžky široké 2 prsty. Spolu má byť prúžkov {#}.
Zemiaky: Zemiaky ({zemiaky}) olúp, nakrájaj na kocky 3 cm, zalej studenou vodou. Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 15 minút. Na posledné 3 minúty pridaj hrášok ({hrasok}). Vodu zlej.
Obaľovanie: Do troch tanierov daj múku ({muka}), rozšľahané vajcia ({vajcia}) a strúhanku ({struhanka}). Rybu obaľ v tomto poradí a zľahka pritlač.
Pečenie: Polož na plech s papierom, pokvapkaj olejom ({olej}) a peč 15 minút, po 8 minútach opatrne otoč. Vnútri má byť biela a deliť sa na lupienky.
Kaša: Mlieko ({mlieko}) zohrej v mikrovlnke, 1 až 2 minúty na 750 W, a s maslom ({maslo}) ho zapracuj do zemiakov s hráškom.
@sol
Podávanie: Rybu pokvapkaj citrónom.
!Obal padá dole? Ryba bola mokrá, nabudúce ju osuš dvakrát.
#spenat-oko|hrniec na zemiaky, širší hrniec, metlička, panvica s pokrievkou
@zemiaky
Základ: V hrnci na stupni 5 roztop tretinu masla ({maslo:0.33}), prisyp múku ({muka}) a minútu miešaj. Po troškách prilievaj mlieko ({mlieko}) a šľahaj metličkou asi 3 minúty, kým nezhustne.
Špenát: Pridaj špenát ({spenat}) a pretlačený cesnak ({cesnak}), miešaj, kým sa neprehreje, a 5 minút povar na stupni 5. Pridaj štipku muškátového orieška.
Volské oká: Na panvici roztop zvyšok masla ({maslo:0.67}) na stupni 6. Vajcia ({vajcia}) rozbi vedľa seba, radšej na dvakrát. Prikry a 4 až 5 minút opekaj. Bielok má byť celý biely. Dieťaťu nechaj stuhnúť aj žĺtok.
@sol
!Mrazený špenát nemusíš rozmrazovať, len ho povar na stupni 5 o 5 minút dlhšie.
#francuzske|hrniec na zemiaky, malý hrniec, zapekacia misa, miska, strúhadlo, nôž a doska
Zemiaky: Zemiaky ({zemiaky}) umy, zalej vodou a na stupni 14 priveď do varu. Stiahni na stupeň 7 a v šupke ich var 20 minút, majú ostať pevné. Zlej, nechaj vychladnúť a olúp.
Vajcia natvrdo: Dve tretiny vajec ({vajcia:0.67}) polož lyžicou do vriacej vody, stiahni zo stupňa 14 na stupeň 8, var 10 minút, schlaď v studenej vode a olúp.
@rura
Krájanie: Zemiaky a uvarené vajcia nakrájaj na kolieska, cibuľu ({cibula}) na tenké polkolieska, šunku ({sunka}) na prúžky.
Vrstvenie: Misu vymasti olejom ({olej}). Striedaj zemiaky, cibuľu, šunku a vajcia, hore nech sú zemiaky.
Zálievka: Kyslú smotanu ({kyslasmotana}) rozšľahaj s mliekom ({mlieko}), zvyšnými surovými vajcami ({vajcia:0.33}) a čiernym korením. Rovnomerne polej a misou potras, nech zatečie aj dolu.
Pečenie: Posyp strúhaným syrom ({syr}) a pažítkou a peč 30 minút dozlatista. Nechaj 10 minút postáť.
!Zemiaky si uvar deň vopred, studené sa krájajú oveľa krajšie.
#halusky|veľký hrniec, panvica, sitko, hrnček, misa, nôž a doska
Priprav si: Šunku ({sunka}) a cibuľu ({cibula}) nakrájaj nadrobno.
Šunka: Na panvici zohrej olej ({olej}) a opekaj cibuľu so šunkou dozlata 6 minút na stupni 8.
@gnocchi
Voda z varenia: Pred scedením si naber pol hrnčeka vody.
Bryndza: V mise rozmiešaj bryndzu ({bryndza}) so smotanou ({smotana}) a 3 až 4 lyžicami horúcej vody z varenia, kým nie je krémová.
Spojenie: Horúce gnocchi vmiešaj do bryndze, nevar ich spolu, bryndza by sa zrazila. Posyp šunkou s cibuľou a pažítkou.
!Nesoľ vôbec, bryndza aj šunka sú slané.
#strapacky|široká panvica s pokrievkou, veľký hrniec, sitko, nôž a doska
Priprav si: Kyslú kapustu ({kyslakapusta}) v sitku prepláchni, vyžmýkaj a prekrájaj. Cibuľu ({cibula}) nakrájaj nadrobno, šunku ({sunka}) na kocky.
Základ: Na panvici zohrej na stupni 8 olej ({olej}) a 6 minút opekaj cibuľu so šunkou a pol ČL rasce.
Kapusta: Pridaj kapustu, 1 ČL sladkej papriky a pol hrnčeka vody. Prikry a 15 minút dus na stupni 6, občas premiešaj. Ak sa prichytáva, podlej.
@gnocchi
Spojenie: Gnocchi vmiešaj do kapusty a minútu prehrej na stupni 8.
Podávanie: Podávaj s kyslou smotanou ({kyslasmotana}). Ochutnaj, soľ väčšinou netreba.
!Chrumkavejšie budú, keď gnocchi pred zmiešaním 3 minúty opečieš na panvici na stupni 9.
#zemiakova-polievka|veľký hrniec, hrnček, nôž a doska
Priprav si: Zemiaky ({zemiaky}) olúp a nakrájaj na kocky 1,5 cm, mrkvu ({mrkva}) a petržlen ({petrzlen}) na kocky 1 cm, cibuľu ({cibula}) nadrobno, šampiňóny ({sampinony}) na plátky.
Základ: V hrnci zohrej na stupni 8 olej ({olej}) a 7 minút opekaj cibuľu s hubami, kým sa neodparí voda. Zapráš múkou ({muka}) a minútu miešaj.
Varenie: Po troškách prilievaj vodu ({voda}) a miešaj, aby neboli hrudky. Pridaj zemiaky, mrkvu, petržlen, pol ČL rasce a 1 ČL majoránu. Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 25 minút.
Smotana: Kyslú smotanu ({kyslasmotana}) rozmiešaj v hrnčeku s naberačkou polievky a vlej ju späť. Už nevar.
Dochutenie: Pridaj pretlačený strúčik cesnaku.
@sol
Podávanie: Podávaj s chlebom ({chlieb}).
!Pri ohrievaní ju len zohrej, neprivádzaj do varu, smotana by sa zrazila.
#cestoviny-tvaroh|veľký hrniec, panvica, sitko, strúhadlo
@cestoviny
Jablká: Jablká ({jablko}) umy, nastrúhaj nahrubo a zahoď jadrovník. Na panvici na stupni 6 roztop polovicu masla ({maslo:0.5}), pridaj jablká a pol ČL škorice a 5 minút dus, kým nezmäknú.
Spojenie: Scedené horúce cestoviny zmiešaj so zvyškom masla ({maslo:0.5}), nezlepia sa.
Podávanie: Na tanieri posyp rozdrobeným tvarohom ({tvaroh}) a cukrom ({cukor}) a pridaj jablká. Dieťaťu cukor vynechaj, jablká sú sladké dosť.
!Jablká a tvaroh maj v krabičke zvlášť, cestoviny prehrej s lyžicou vody v mikrovlnke na 750 W.
#ryzovy-nakyp|hrniec s hrubším dnom, zapekacia forma, strúhadlo, šľahač, 2 misky, sitko
Ryža: Ryžu ({ryza}) prepláchni, daj do hrnca s mliekom ({mlieko}) a na stupni 5 var 25 minút. Miešaj každé 2 minúty odspodu, mlieko sa ľahko pripáli. Má vzniknúť hustá kaša.
Chladnutie: Kašu nechaj 10 minút vychladnúť, inak by sa vajcia zrazili.
@rura
Žĺtky: Vajcia ({vajcia}) rozbi a oddeľ žĺtky od bielkov. Do kaše vmiešaj žĺtky, tvaroh ({tvaroh}), cukor ({cukor}) a trochu vanilky.
Sneh: Bielky šľahaj v čistej suchej miske 3 až 4 minúty, kým nie sú pevné a pri naklonení netečú. Lyžicou ich zľahka vmiešaj do kaše, nemiešaj dlho.
Vrstvenie: Formu vymasti maslom ({maslo}). Daj polovicu kaše, na ňu nastrúhané jablká ({jablko}) s 1 ČL škorice a navrch zvyšok kaše.
Pečenie: Peč 35 minút dozlatista. Pred krájaním nechaj 10 minút stáť.
!Keď sa do bielkov dostane trochu žĺtka, nevyšľahajú sa. Rozbíjaj vajcia po jednom nad hrnčekom.
#omeleta|panvica s pokrievkou, malý hrniec, miska, strúhadlo
Hrášok: Hrášok ({hrasok}) zalej trochou vody, na stupni 14 priveď do varu, var 3 minúty na stupni 8 a sceď.
Vajcia: Vajcia ({vajcia}) rozšľahaj vidličkou s mliekom ({mlieko}) a čiernym korením a vmiešaj hrášok. Syr ({syr}) nastrúhaj.
Panvica: Na stupni 6 roztop maslo ({maslo}). Keď spení, vlej vajcia. Väčšie množstvo rob na dvakrát, nie naraz.
Pečenie: Prikry a 6 až 8 minút nehýb. Hotová je, keď sa povrch nelepí na prst a pri naklonení nič netečie.
Dokončenie: Posyp syrom a pažítkou, prelož lopatkou napoly a zosuň na tanier.
@sol
Podávanie: Podávaj s paradajkami ({paradajky}) a chlebom ({chlieb}).
!Spodok hnedne a vrch je tekutý? Oheň je prisilný, stiahni ho a nechaj prikryté.
#tortilly-sunka|veľká panvica, strúhadlo, nôž a doska
Priprav si: Syr ({syr}) nastrúhaj, šunku ({sunka}) a papriku ({paprika}) nakrájaj na malé kúsky.
Plnenie: Polovicu každej tortilly ({tortilla}) potri kyslou smotanou ({kyslasmotana}), posyp syrom, šunkou, paprikou a štipkou oregana. Druhú polovicu prelož navrch a pritlač.
Opečenie: Suchú panvicu zohrej na stupni 8. Tortilly opekaj 2 až 3 minúty z každej strany, kým nie sú zlaté a syr sa neroztopí.
Podávanie: Nechaj minútu postáť, syr je horúci. Nakrájaj na trojuholníky a podávaj s uhorkou ({uhorka}).
!Nedávaj veľa náplne, inak pri otáčaní vypadne.
#chleby-sunka|plech, papier na pečenie, strúhadlo, nôž a doska
@rura
Priprav si: Paradajky ({paradajky}) nakrájaj na tenké plátky a polož na papierovú utierku, chleby nerozmočia. Syr ({syr}) nastrúhaj.
Obloženie: Chleby ({chlieb}) rozlož na plech s papierom, potri kyslou smotanou ({kyslasmotana}), polož šunku ({sunka}), paradajky a navrch syr. Posyp oreganom.
Pečenie: Peč 8 minút, kým syr nebublá a okraje nie sú chrumkavé.
Podávanie: Papriku ({paprika}) nakrájaj na pásiky a podávaj k chlebom.
!Posledné 2 minúty pri rúre stoj, syr zhnedne veľmi rýchlo.
#ryza-vajce|veľká panvica, hrniec s pokrievkou, miska, tanier, strúhadlo
@ryza
Priprav si: Mrkvu ({mrkva}) nastrúhaj nahrubo, cibuľu ({cibula}) nakrájaj nadrobno, vajcia ({vajcia}) rozšľahaj v miske.
Zelenina: V panvici zohrej na stupni 8 polovicu oleja ({olej:0.5}) a 5 minút opekaj cibuľu, mrkvu a hrášok ({hrasok}). Odlož na tanier.
Vajcia: Pridaj zvyšok oleja ({olej:0.5}), vlej vajcia a na stupni 6 stále miešaj 2 až 3 minúty, kým nie sú celkom tuhé a drobné.
Spojenie: Pridaj ryžu a zeleninu a 2 minúty premiešavaj na stupni 10.
Detská porcia a dochutenie: Odlož porciu pre dieťa. Zvyšok dochuť 1 až 2 PL sójovej omáčky, soľ už netreba.
!Najlepšie ide s ryžou, ktorá pár minút chladla na tanieri, čerstvá horúca sa lepí.
#krupicova|hrniec s hrubším dnom, metlička
Mlieko: Mlieko ({mlieko}) zohrievaj na stupni 8 a občas premiešaj. Stoj pri ňom, vykypí za pár sekúnd.
Krupica: Keď začne stúpať, stiahni na stupeň 5. Jednou rukou pomaly syp krupicu ({krupica}) tenkým prúdom, druhou stále šľahaj metličkou.
Hustnutie: Miešaj 3 až 4 minúty, kým kaša nezhustne. Na tanieri ešte stuhne, radšej ju nechaj redšiu.
Podávanie: Na tanier daj kúsok masla ({maslo}), posyp kakaom ({kakao}) a škoricou a pridaj banán ({banan}) na kolieska.
!Hrudky rozbiješ metličkou alebo tyčovým mixérom.
#gnocchi-hrasok|veľký hrniec, hlboká panvica, sitko, strúhadlo
Voda a hrášok: Vo veľkom hrnci priveď do varu vodu, asi {~gnocchi*4}, na stupni 14. Stiahni na stupeň 10. Vsyp hrášok ({hrasok}) a var 3 minúty.
Gnocchi: K hrášku pridaj gnocchi ({gnocchi}) a raz premiešaj. Keď vyplávajú, zvyčajne za 2 až 3 minúty, všetko sceď.
Omáčka: Na panvici na stupni 5 zohrej mlieko ({mlieko}) s pretlačeným cesnakom ({cesnak}), nemusí vrieť. Po lyžiciach doň rozmiešaj smotanový syr ({cerstvysyr}), kým nie je omáčka hladká.
Spojenie: Vmiešaj gnocchi s hráškom, minútu prehrej na stupni 6 a pridaj bazalku a čierne korenie.
Podávanie: Posyp strúhaným parmezánom ({parmezan}). Je slaný, soľ asi netreba.
!Omáčka zhustla? Pridaj lyžicu mlieka.
#kuskus-cicer|misa s tanierom na prikrytie, sitko, nôž a doska
@kuskus
Zelenina: Uhorku ({uhorka}) a paradajky ({paradajky}) umy a nakrájaj na malé kocky.
@konz cicer
Spojenie: Do kuskusu vmiešaj olej ({olej}), šťavu z citróna ({citron}), cícer, zeleninu, hrsť nasekanej vňate a pol ČL sladkej papriky.
Podávanie: Posyp rozdrobeným syrom ({feta}). Syr je slaný, najprv ochutnaj.
!Šťavu z citróna pridávaj po lyžici a ochutnávaj, celý nemusíš minúť.
#cestoviny-mozzarella|veľký hrniec, hlboká panvica, sitko, strúhadlo
@cestoviny
Základ: Mrkvu ({mrkva}) nastrúhaj najemno, omáčku prirodzene osladí. Na oleji ({olej}) ju s pretlačeným cesnakom ({cesnak}) 2 minúty opekaj na stupni 8.
Omáčka: Prilej passatu ({passata}), pridaj 1 ČL oregana a 1 ČL bazalky a 10 minút povar na stupni 6. Prskanie zastaví pootvorená pokrievka.
Spojenie: Zmiešaj s cestovinami.
@sol
Podávanie: Mozzarellu ({mozzarella}) sceď, natrhaj na kúsky a daj na tanier až pri podávaní.
!Cestoviny na ďalšie dni skladuj už zmiešané s omáčkou, nevyschnú.
#kura-hrasok|hlboká panvica, veľký hrniec, sitko, nôž a doska
@cestoviny
Priprav si: Kuracie prsia ({kurprsia}) nakrájaj na kúsky 1,5 cm, cibuľu ({cibula}) nadrobno.
Cibuľa a mäso: V panvici zohrej na stupni 8 olej ({olej}), 3 minúty opekaj cibuľu, pridaj kura a 6 minút ho obracaj. Najväčší kúsok prekroj, má byť celý biely.
Omáčka: Pridaj hrášok ({hrasok}), 1 ČL sladkej papriky a smotanu ({smotana}) a 4 minúty povar na stupni 6.
Spojenie: Zmiešaj s cestovinami.
@sol
!Hrášok nemusíš rozmrazovať, daj ho rovno z mrazničky.
#losos-kuskus|panvica, misa s tanierom na prikrytie, strúhadlo, miska
@kuskus
Šalát: Uhorku ({uhorka}) nastrúhaj, zľahka vyžmýkaj a zmiešaj s jogurtom ({jogurt}), 1 PL kôpru a lyžicou citrónovej šťavy.
Losos: Lososa ({losos}) osuš papierovou utierkou a vytiahni kosti. Suchý sa neprilepí.
Opekanie: V panvici zohrej na stupni 9 olej ({olej}). Lososa polož kožou dole a 4 minúty s ním nehýb. Otoč a opekaj ďalšie 4 minúty.
Je to hotové?: Vidličkou ho v najhrubšom mieste rozdeľ. Má sa deliť na lupienky a nebyť priesvitný.
@sol
Podávanie: Pokvapkaj zvyškom citróna ({citron}) a podávaj s kuskusom a šalátom.
!Šalát pusti vodu, sprav ho tesne pred jedlom alebo ho pred podávaním premiešaj.
#sosovicova-rychla|veľký hrniec, sitko, strúhadlo, podľa chuti tyčový mixér
Priprav si: Cibuľu ({cibula}) a mrkvu ({mrkva}) olúp a nastrúhaj nahrubo. Červenú šošovicu ({cervenasosovica}) prepláchni v sitku.
Základ: V hrnci zohrej na stupni 8 olej ({olej}), pridaj cibuľu, mrkvu, 1 ČL rasce a 1 ČL sladkej papriky a 3 minúty miešaj.
Varenie: Pridaj šošovicu, passatu ({passata}) a vodu ({voda}). Na stupni 14 priveď do varu, stiahni na stupeň 6 a var 15 minút, často miešaj odspodu. Hotová je, keď sa šošovica rozpadne.
Mixovanie: Kto chce hladkú, rozmixuje ju. Pridaj pár kvapiek citróna.
@sol
Podávanie: Podávaj s lyžicou jogurtu ({jogurt}) a chlebom ({chlieb}).
!Na začiatku sa tvorí pena, zober ju lyžicou a stiahni na stupeň 5, inak vykypí.
#miesane-vajicka|panvica, miska, varecha, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, paradajky ({paradajky}) na mesiačiky. Vajcia ({vajcia}) rozbi do misky a vidličkou rozšľahaj, aby bola farba rovnaká.
Cibuľa: Na panvici roztop na stupni 8 maslo ({maslo}) a 5 minút opekaj cibuľu, kým nie je sklovitá.
Vajcia: Stiahni na stupeň 5, vlej vajcia a pomaly ich varechou zhŕňaj od krajov do stredu. Trvá to 3 až 5 minút.
Kedy skončiť: Dospelým stačí, keď sú vláčne a už netečú. Detskú porciu nechaj na panvici ešte minútu, kým nie je celkom tuhá.
@sol
Podávanie: Posyp pažítkou a podávaj s chlebom ({chlieb}) a paradajkami.
!Suché a gumové vajíčka znamenajú, že platňa bola privysoko. Odstav panvicu o chvíľu skôr, dôjdu vlastným teplom.
#volske-oka|panvica s pokrievkou, hriankovač alebo druhá panvica, lopatka
Chlieb: Chlieb ({chlieb}) opeč v hriankovači alebo na suchej panvici na stupni 8, 2 minúty z každej strany. Papriku ({paprika}) nakrájaj na pásiky.
Panvica: Na stupni 6 roztop maslo ({maslo}). Má jemne peniť, nie hnednúť.
Vajcia: Vajcia ({vajcia}) rozbíjaj nízko nad panvicou, po 3 až 4 naraz, aby sa nedotýkali. Opekaj 3 až 4 minúty, kým celý bielok nestuhne.
Žĺtok: Kto ho chce tekutý, berie hneď. Pre tuhý panvicu prikry ešte na 2 minúty. Dieťaťu daj vždy tuhý.
@sol
Podávanie: Zlož lopatkou na chlieb, okoreň a podávaj s paprikou.
!Bielok strieka a má hnedé čipky? Oheň je prisilný.
#hemendex|panvica s pokrievkou, lopatka
Šunka: Na panvici roztop na stupni 8 maslo ({maslo}) a plátky šunky ({sunka}) opekaj minútu z každej strany.
Vajcia: Na šunku rozbi vajcia ({vajcia}), stiahni na stupeň 6, prikry a 4 minúty opekaj. Bielok má byť biely aj okolo žĺtka.
Dieťa: Detskú porciu nechaj prikrytú o 2 minúty dlhšie, nech stuhne aj žĺtok.
Podávanie: Okoreň, posyp pažítkou a podávaj s chlebom ({chlieb}) a uhorkou ({uhorka}).
!Nesoľ, šunka je slaná.
#prazenica-huby|panvica, miska, varecha, nôž a doska
Priprav si: Cibuľu ({cibula}) nakrájaj nadrobno, šampiňóny ({sampinony}) očisti vlhkou utierkou a nakrájaj na plátky. Vajcia ({vajcia}) rozšľahaj v miske.
Huby: Na panvici na stupni 8 roztop maslo ({maslo}), 3 minúty opekaj cibuľu, pridaj huby a štipku rasce a na stupni 10 opekaj 6 až 8 minút, kým sa neodparí všetka voda.
Vajcia: Stiahni na stupeň 5, vlej vajcia a varechou ich pomaly zhŕňaj 3 až 5 minút, kým nie sú tuhé.
@sol
Podávanie: Posyp vňaťou a podávaj s chlebom ({chlieb}).
!Vodu z húb nechaj odpariť celú, inak bude praženica riedka.
#omeleta-sunka|panvica s pokrievkou, miska, lopatka
Vajcia: Vajcia ({vajcia}) rozšľahaj vidličkou s mliekom ({mlieko}) a čiernym korením.
Pečenie: Na panvici roztop na stupni 6 maslo ({maslo}), vlej vajcia, prikry a peč 5 až 7 minút, kým vrch nie je tuhý. Veľké množstvo rozdeľ na dve omelety.
Náplň: Na jednu polovicu polož šunku ({sunka}) a tenké plátky paradajok ({paradajky}), druhú polovicu lopatkou prelož navrch.
Podávanie: Posyp pažítkou a podávaj s rožkom ({rozok}).
!Neodkrývaj každú chvíľu, para pod pokrievkou upečie vrch.
#chlieb-vajce|panvica, hlboký tanier, lopatka, tanier s papierovou utierkou
Vajcia: V hlbokom tanieri rozšľahaj vajcia ({vajcia}) s mliekom ({mlieko}) a pol ČL sladkej papriky.
Namáčanie: Krajce chleba ({chlieb}) namáčaj po jednom asi 10 sekúnd z každej strany. Majú nasiaknuť, nie sa rozpadnúť.
Opekanie: Na panvici zohrej na stupni 8 časť oleja a krajce opekaj 2 až 3 minúty z každej strany dozlata. Pred každou dávkou pridaj trochu oleja (spolu {olej}).
@sol
Podávanie: Nechaj odkvapkať na papierovej utierke a podávaj s paradajkami ({paradajky}).
!Starší chlieb je lepší, čerstvý sa trhá.
#varene-vajicka|malý hrniec, misa so studenou vodou, lyžica, nôž a doska
Vajíčka: V hrnci na stupni 14 priveď do varu toľko vody, aby vajcia prikryla. Vajcia ({vajcia}) do nej lyžicou opatrne polož, stiahni na stupeň 8 a stopni čas: 10 minút natvrdo, 5 minút namäkko. Dieťaťu len natvrdo.
Chladenie: Hneď ich prelož do studenej vody na 3 minúty. Zastaví sa varenie a ľahšie sa lúpu.
Lúpanie: Vajce poklep o stôl, pokotúľaj a lúp od širšieho konca pod tečúcou vodou.
Podávanie: Na tanier daj vajcia, šunku ({sunka}), syr ({syr}), reďkovku ({redkovka}) a rožky ({rozok}) s maslom ({maslo}).
!Praskajú vo vode? Nechaj ich pred varením 10 minút mimo chladničky.
#palacinky|palacinková alebo nelepivá panvica, misa, metlička, naberačka, lopatka
Cesto: V mise rozšľahaj vajcia ({vajcia}) s tretinou mlieka, prisyp múku ({muka}) a štipku soli a vymiešaj dohladka. Až potom prilej zvyšok mlieka (spolu {mlieko}). Takto nebudú hrudky.
Odpočinok: Nechaj 5 minút stáť. Cesto má byť tekuté ako riedka smotana, inak pridaj trochu mlieka.
Panvica: Zohrej ju na stupni 8 a potri pár kvapkami oleja (na všetky spolu {olej}). Kvapka vody na nej má zasyčať.
Pečenie: Nalej asi pol naberačky cesta a panvicou hneď krúž, aby sa rozlialo natenko. Po minúte, keď okraj zhnedne a sám sa dvíha, otoč a peč ešte pol minúty. Spolu ich má byť {#}, na jeden kus daj asi {#g} cesta.
Plnenie: Natri tvarohom ({tvaroh}) a džemom ({dzem}) a zroluj. Dieťaťu stačí tvaroh s trochou ovocia.
!Prvá palacinka sa takmer vždy nepodarí, panvica sa ešte len rozohrieva.
#kefirove-lievance|panvica, misa, metlička, malý hrniec, lopatka
Suché suroviny: Múku ({muka}) zmiešaj s cukrom ({cukor}) a 1 kypriacim práškom (asi 12 g).
Cesto: Prilej kefír ({kefir}) a vajcia ({vajcia}) a premiešaj len krátko. Malé hrudky nevadia, dlhým miešaním by lievance stvrdli. Cesto má z lyžice padať pomaly.
Pečenie: Na panvici na stupni 7 zohrej trochu oleja (na všetky spolu {olej}). Klaď lyžicu cesta na jeden lievanec. Keď sa na povrchu spravia bublinky a prasknú, asi po 2 minútach, otoč a peč ďalšie 2 minúty. Spolu ich má byť {#}, na jeden kus daj asi {#g} cesta.
Ovocie: Mrazené ovocie ({ovocie}) 3 minúty prehrej v hrnci na stupni 6, kým nepustí šťavu.
Podávanie: Podávaj s ovocím a jogurtom ({jogurt}).
!Zvonku hnedé a vnútri surové? Stiahni na stupeň 6 a rob menšie.
#kakaova-kasa|hrniec, varecha
Do hrnca: Vločky ({vlocky}), kakao ({kakao}) a mlieko ({mlieko}) rozmiešaj ešte zastudena, kakao sa nezhrčkuje.
Varenie: Na stupni 8 priveď do varu, stiahni na stupeň 5 a 5 minút stále miešaj, aby sa neprichytila.
Podávanie: Pridaj banán ({banan}) na kolieska a škoricu. Sladiť netreba.
!Na druhý deň zhustne, pri ohrievaní prilej mlieko.
#tvaroh-vlocky|misa, panvica, poháre alebo krabičky
Krém: Tvaroh ({tvaroh}) vymiešaj s jogurtom ({jogurt}), medom ({med}) a trochou vanilky, kým nie je hladký. Tyčovým mixérom bude ešte jemnejší.
Vločky: Vločky ({vlocky}) opekaj nasucho a stále miešaj 3 minúty na stupni 8, kým nezavoňajú.
Vrstvenie: Do pohárov striedaj krém a ovocie ({ovocie}). Mrazené ovocie sa do rána rozmrazí samo.
Podávanie: Vločky nasyp navrch až pred jedlom, ostanú chrumkavé.
!Vychladnuté vločky drž v suchej krabičke mimo chladničky.
#sunkova-natierka|miska, nôž a doska alebo mixér
Šunka: Šunku ({sunka}) posekaj čo najmenšie, alebo krátko rozmixuj.
Miešanie: Smotanový syr ({cerstvysyr}) vymiešaj s jogurtom ({jogurt}), pridaj šunku, 1 PL pažítky, štipku čierneho korenia a pol ČL horčice.
Podávanie: Natri na chlieb ({chlieb}) a podávaj s uhorkou ({uhorka}).
!Nesoľ, šunka je slaná. Dieťaťu horčicu vynechaj.
#bryndzova-natierka|miska, vidlička, nôž a doska
Maslo: Maslo ({maslo}) vyber z chladničky pol hodiny vopred, tvrdé sa nedá vymiešať.
Miešanie: Maslo roztlač vidličkou s bryndzou ({bryndza}), pridaj tvaroh ({tvaroh}) a vymiešaj dohladka.
Ochutenie: Pridaj veľmi nadrobno nakrájanú cibuľu ({cibula}), 1 ČL sladkej papriky, štipku rasce a pažítku.
Podávanie: Natri na chlieb ({chlieb}) a podávaj s paprikou ({paprika}) na pásiky.
!Je tuhá? Pridaj lyžicu mlieka.
#chlieb-syr|nôž a doska
Zelenina: Papriku ({paprika}) a uhorku ({uhorka}) umy, papriku zbav jadrovníka a nakrájaj na pásiky, uhorku na kolieska.
Chlieb: Chlieb ({chlieb}) natri maslom ({maslo}). Keď je tvrdé, nastrúhaj ho alebo nechaj 10 minút zmäknúť.
Podávanie: Polož plátky syra ({syr}), posyp pažítkou a pridaj zeleninu.
!Maž čerstvé každé ráno, zeleninu si pokojne nakrájaj na dva dni vopred.
#ovsena-noc|misa, strúhadlo, poháre alebo krabičky s vekom
Základ: Večer v mise zmiešaj vločky ({vlocky}), mlieko ({mlieko}), jogurt ({jogurt}), chia ({chia}) a 1 ČL škorice.
Jablká: Jablká ({jablko}) umy, aj so šupkou nastrúhaj nahrubo a vmiešaj. Jogurt ich ochráni pred zhnednutím.
Cez noc: Rozdeľ do pohárov, zatvor a daj do chladničky aspoň na 6 hodín.
Ráno: Premiešaj, a ak je kaša hustá, pridaj mlieko. Posyp nasekanými orechmi ({orechy}) a pokvapkaj medom ({med}). Dieťaťu daj orechy len mleté.
!Je sa studená. Kto chce teplú, ohreje ju minútu v mikrovlnke na 750 W.
#pecena-kasa|zapekacia forma, misa, vidlička
@rura
Zmes: Banány ({banan}) roztlač vidličkou, pridaj vajcia ({vajcia}) a mlieko ({mlieko}) a rozšľahaj. Vmiešaj vločky ({vlocky}), 1 ČL škorice a 1 ČL kypriaceho prášku.
Do formy: Formu vylož papierom alebo vymasti a vlej zmes. Navrch rozlož ovocie ({ovocie}), môže byť mrazené, a nasekané orechy ({orechy}).
Pečenie: Peč 35 minút. Hotová je, keď sa stred pri potrasení nehýbe a okraje sú zlatisté.
Krájanie: Nechaj 10 minút vychladnúť a nakrájaj na kocky. Dá sa jesť teplá aj studená.
!Pri viacerých dňoch je zmesi veľa. Vrstva má mať najviac 4 cm, inak použi dve formy.
#vajecne-muffiny|forma na muffiny, miska, strúhadlo, nôž a doska
@rura
Forma: Formu dobre vymasti olejom alebo použi silikónové košíčky, papierové sa prilepia.
Náplň: Papriku ({paprika}), špenát ({spenat}) a šunku ({sunka}) nakrájaj nadrobno a rozdeľ do formy.
Vajcia: Vajcia ({vajcia}) rozšľahaj s mliekom ({mlieko}) a čiernym korením, pridaj strúhaný syr ({syr}) a nalej do formy, najviac do troch štvrtín. Pečením narastú. Vyjde z toho {#} muffinov, v jednom je asi {#g} zmesi.
Pečenie: Peč 20 minút, kým stred nie je pevný.
Podávanie: Nechaj 5 minút chladnúť, potom ich vylúpni nožom. Podávaj s chlebom ({chlieb}) a paradajkami ({paradajky}).
!Po vybratí spľasnú, to je normálne.
#tvarohova-natierka|miska, strúhadlo, nôž a doska
Tvaroh: Zmäknuté maslo ({maslo}) vymiešaj vidličkou s tvarohom ({tvaroh}) a jogurtom ({jogurt}).
Reďkovky: Reďkovky ({redkovka}) umy, nastrúhaj nahrubo a zľahka vyžmýkaj.
Ochutenie: Vmiešaj reďkovky, veľmi nadrobno nakrájanú cibuľu ({cibula}), pažítku a pol ČL sladkej papriky.
@sol
Podávanie: Natri na chlieb ({chlieb}) a podávaj s paprikou ({paprika}).
!Pustila nátierka vodu? Stačí ju premiešať.
#hummus-chlieb|mixér alebo tyčový mixér s vysokou nádobou, sitko, nôž a doska
@konz cicer
Mixovanie: Do mixéra daj cícer, tahini ({tahini}), olej ({olej}), cesnak ({cesnak}), pol ČL rasce a polovicu šťavy z citróna ({citron}). Mixuj 2 minúty.
Jemnosť: Prilievaj studenú vodu po lyžiciach, zvyčajne 3 až 5, a mixuj, kým nie je hummus hladký a nadýchaný.
@sol
Podávanie: Ochutnaj a pridaj zvyšok citróna podľa chuti. Natri na chlieb ({chlieb}) a podávaj s uhorkou ({uhorka}) a paradajkami ({paradajky}).
!Tahini v pohári pred použitím premiešaj až odspodu, olej sa oddeľuje.
#fazulova-natierka|mixér alebo tyčový mixér, sitko, miska, nôž a doska
@konz fazula
Mixovanie: Fazuľu rozmixuj so smotanovým syrom ({cerstvysyr}), olejom ({olej}), 1 ČL sladkej papriky a 1 ČL majoránu. Bez mixéra ju roztlač vidličkou.
Zelenina: Papriku ({paprika}) rozdeľ: polovicu nakrájaj na drobné kocky do nátierky, polovicu na pásiky k chlebu. Cibuľu ({cibula}) nakrájaj čo najmenšie.
Ochutenie: Vmiešaj kocky papriky a cibuľu a dochuť citrónovou šťavou.
@sol
Podávanie: Natri na chlieb ({chlieb}) a podávaj s paprikou a uhorkou ({uhorka}).
!Je hustá? Pridaj lyžicu vody alebo jogurtu.
#vajickova-natierka|malý hrniec, miska, vidlička, nôž a doska
@vajcia
Roztlačenie: Vychladnuté vajcia roztlač vidličkou, alebo ich nastrúhaj.
Miešanie: Pridaj grécky jogurt ({greckyjogurt}), zmäknuté maslo ({maslo}), 1 ČL horčice, veľmi nadrobno nakrájanú cibuľu ({cibula}) a pažítku.
@sol
Podávanie: Natri na chlieb ({chlieb}) a podávaj s paradajkami ({paradajky}).
!Vajcia nechaj úplne vychladnúť, v teplých sa maslo roztopí.
#livance|mixér, panvica, malý hrniec, lopatka
Múka z vločiek: Vločky ({vlocky}) rozmixuj nasucho na hrubú múku.
Cesto: Pridaj banány ({banan}), vajcia ({vajcia}), mlieko ({mlieko}), 1 ČL škorice a 1 ČL kypriaceho prášku a rozmixuj. Nechaj 5 minút stáť, zhustne.
Pečenie: Na panvici na stupni 6 zohrej trochu oleja (na všetky spolu {olej}). Klaď po lyžici cesta a peč asi 2 minúty, kým sa navrchu nespravia bublinky. Otoč a peč ešte minútu až dve. Spolu ich má byť {#}, na jeden kus daj asi {#g} cesta.
Ovocie: Mrazené ovocie ({ovocie}) 3 minúty prehrej na stupni 6, kým nepustí šťavu.
Podávanie: Podávaj s ovocím a gréckym jogurtom ({greckyjogurt}).
!Banán rýchlo hnedne, nechoď nad stupeň 6 a rob malé lievance, ľahšie sa otáčajú.
#ryzova-kasa|hrniec s hrubším dnom, sitko, nôž a doska
Predvarenie: Ryžu ({ryza}) prepláchni, zalej vodou, na stupni 14 priveď do varu, 3 minúty povar na stupni 8 a sceď. Kaša bude krémovejšia a mlieko sa menej pripáli.
Varenie: Zalej ju mliekom ({mlieko}), pridaj vanilku a na stupni 5 var 25 minút. Každé 2 až 3 minúty premiešaj odspodu.
Dokončenie: Odstav, vmiešaj maslo ({maslo}) a hrozienka ({hrozienka}), zmäknú v teple.
Podávanie: Hrušky ({hruska}) umy a nakrájaj na kocky. Daj na kašu so škoricou a nasekanými orechmi ({orechy}).
!Na druhý deň kaša stuhne, rozmiešaj ju s trochou mlieka.
#chia-puding|misa, metlička, mixér, poháre s vekom
Miešanie: V mise zmiešaj chia ({chia}), vločky ({vlocky}), mlieko ({mlieko}), jogurt ({jogurt}), med ({med}) a vanilku.
Druhé premiešanie: Po 10 minútach znova dôkladne premiešaj, inak sa semienka zlepia do hrudiek na dne.
Cez noc: Rozdeľ do pohárov, zatvor a nechaj aspoň 6 hodín v chladničke.
Ovocie: Rozmrazené ovocie ({ovocie}) rozmixuj s banánom ({banan}) a nalej navrch.
!Ostal riedky? Pridaj lyžicu chia, premiešaj a daj na hodinu späť.
#krupicovy-nakyp|hrniec, metlička, zapekacia forma, šľahač, 2 misky, strúhadlo
Kaša: Mlieko ({mlieko}) priveď na stupni 8 do varu, stiahni na stupeň 5 a za stáleho šľahania doň pomaly syp krupicu ({krupica}). Miešaj 3 minúty, kým nie je veľmi hustá. Odstav a nechaj 15 minút chladnúť.
@rura
Žĺtky: Vajcia ({vajcia}) rozdeľ na žĺtky a bielky. Do vlažnej kaše vmiešaj maslo ({maslo}), tvaroh ({tvaroh}), žĺtky, cukor ({cukor}) a vanilku.
Sneh: Bielky so štipkou soli vyšľahaj v čistej miske na pevný sneh, trvá to 3 až 4 minúty. Zľahka ho lyžicou primiešaj.
Vrstvenie: Do vymastenej formy daj polovicu zmesi, na ňu nastrúhané jablká ({jablko}) s 1 ČL škorice a prikry zvyškom.
Pečenie: Peč 40 minút dozlatista. Pred krájaním nechaj aspoň 15 minút stáť.
!Z veľmi šťavnatých jabĺk vodu najprv vyžmýkaj.
#granola|plech, papier na pečenie, misa, varecha
@rura
Zmes: V mise zmiešaj vločky ({vlocky}), nasekané orechy ({orechy}) a semienka ({semienka}). Pridaj olej ({olej}), med ({med}) a 1 ČL škorice a miešaj, kým nie je všetko obalené.
Pečenie: Rozhrň natenko na plech s papierom a peč 20 až 25 minút. Po 8 a 16 minútach premiešaj, okraje hnednú skôr.
Chladnutie: Vyber, keď je zlatá, aj keď sa zdá mäkká. Schrumkavie až po vychladnutí. Až potom ju daj do uzavretej nádoby.
Podávanie: Nasyp na jogurt ({jogurt}) s ovocím ({ovocie}) a banánom ({banan}) na kolieska.
!Med sa pripaľuje, posledných 5 minút rúru stráž.
#psenova-kasa|hrniec s hrubším dnom, sitko, malá panvica, nôž a doska
Pšeno: Pšeno ({pseno}) v sitku dvakrát prelej horúcou vodou. Zmyje to horkosť.
Varenie: Zalej ho mliekom ({mlieko}) a na stupni 5 var 20 minút. Miešaj každú minútu či dve, mlieko sa ľahko pripáli.
Je to hotové?: Zrnká majú byť mäkké a kaša hustá. Ak je suchá a zrnká tvrdé, prilej mlieko a pridaj 5 minút.
Jablká: Jablká ({jablko}) nakrájaj na kocky 1 cm a na masle ({maslo}) s 1 ČL škorice ich na stupni 6 dus 5 minút domäkka.
Podávanie: Kašu daj do misky, pridaj jablká, med ({med}) a nasekané orechy ({orechy}).
!Na druhý deň zhustne, zrieď ju mliekom.
#sosovicova-natierka|malý hrniec, panvica, sitko, tyčový mixér
Šošovica: Červenú šošovicu ({cervenasosovica}) prepláchni a s {~cervenasosovica*2} vody priveď na stupni 14 do varu. Stiahni na stupeň 6 a var 12 minút, kým sa nerozpadne. Ak ostala voda, zlej ju.
Cibuľa: Cibuľu ({cibula}) nakrájaj nadrobno a na oleji ({olej}) ju 7 minút opekaj na stupni 8 dozlatista. Pridaj pretlačený cesnak ({cesnak}), pretlak ({pretlak}) a 1 ČL sladkej papriky a pol minúty miešaj.
Mixovanie: Šošovicu a cibuľu spolu rozmixuj, pridaj 1 ČL majoránu a citrónovú šťavu podľa chuti.
@sol
Podávanie: Nechaj vychladnúť, zhustne. Natri na chlieb ({chlieb}) a podávaj so syrom ({syr}) a uhorkou ({uhorka}).
!Je riedka? Nechaj ju na panvici na stupni 6 pár minút odpariť.
#spenatove-lievance|mixér, misa, panvica, lopatka
Zelený základ: Špenát ({spenat}), vajcia ({vajcia}), mlieko ({mlieko}) a štipku muškátového orieška rozmixuj dohladka. Mrazený špenát najprv rozmraz a vyžmýkaj.
Cesto: V mise zmiešaj múku ({muka}), vločky ({vlocky}) a 1 ČL kypriaceho prášku, vlej zelenú zmes a krátko premiešaj. Nechaj 5 minút stáť.
Pečenie: Na panvici na stupni 7 zohrej trochu oleja (na všetky spolu {olej}). Klaď po lyžici cesta, po 2 minútach, keď sú navrchu bublinky, otoč a peč ešte 2 minúty. Spolu ich má byť {#}, na jeden kus daj asi {#g} cesta.
Podávanie: Podávaj s cottage ({cottage}) a paradajkami ({paradajky}).
!Cesto je riedke a rozlieva sa? Pridaj lyžicu múky.
#syr-omeleta|zapekacia forma, misa, strúhadlo, nôž a doska
Chlieb: Chlieb ({chlieb}) nakrájaj na kocky 2 cm a daj do vymastenej formy. Starší je lepší.
@rura
Náplň: Brokolicu ({brokolica}) rozober na veľmi malé ružičky, surová sa inak neupečie, a rozlož medzi chlieb. Pridaj polovicu strúhaného syra ({syr:0.5}).
Vajcia: Vajcia ({vajcia}) rozšľahaj s mliekom ({mlieko}), štipkou muškátového orieška a čiernym korením. Zalej nimi chlieb, pritlač lyžicou a nechaj 10 minút nasiaknuť.
Pečenie: Posyp zvyškom syra ({syr:0.5}) a peč 30 minút. Hotové je, keď sa v strede netrasie a po zapichnutí noža nevyteká vajce.
Podávanie: Nechaj 5 minút stáť a podávaj s čerstvou paprikou ({paprika}).
!Dá sa pripraviť večer, nechať v chladničke a ráno len upiecť.
#jablkovy-kolac|menšia forma na pečenie, papier na pečenie, misa, šľahač alebo metlička, strúhadlo
@rura
Jablká: Jablká ({jablko}) umy, aj so šupkou nastrúhaj nahrubo a zmiešaj s 1 ČL škorice.
Cesto: Vajcia ({vajcia}) šľahaj s cukrom ({cukor}) 2 minúty, kým nezbelejú, a vmiešaj olej ({olej}).
Spojenie: Múku ({muka}) zmiešaj s 1 ČL kypriaceho prášku, pridaj k vajciam spolu s jablkami a krátko premiešaj. Cesto je husté, jablká pustia šťavu.
Pečenie: Formu vylož papierom, cesto rozotri na hrúbku asi 3 cm a peč 35 minút.
Je to hotové?: Pichni do stredu špajdľou, má vyjsť suchá. Nechaj vychladnúť, teplý sa drobí.
!Je ho málo na veľký plech, rozlial by sa a vysušil. Použi malú formu.
#bublanina|menšia forma na pečenie, papier na pečenie, misa, šľahač
@rura
Pena: Vajcia ({vajcia}) šľahaj s cukrom ({cukor}) 4 až 5 minút, kým nie je pena svetlá a hustá. Ona spraví koláč nadýchaný.
Cesto: Prilej olej ({olej}) a mlieko ({mlieko}) a premiešaj. Múku ({muka}) zmiešaj s 1 ČL kypriaceho prášku a zľahka vmiešaj lyžicou.
Ovocie: Cesto nalej do formy s papierom a rozsyp ovocie ({ovocie}). Mrazené nerozmrazuj, pustilo by vodu.
Pečenie: Peč 30 minút dozlatista. Špajdľa zo stredu má vyjsť suchá.
!Prvých 20 minút rúru neotváraj, cesto by spadlo.
#krupicovy-puding|hrniec, metlička, poháre, malý hrniec
Mlieko: Mlieko ({mlieko}) s cukrom ({cukor}) a vanilkou priveď na stupni 8 do varu. Stoj pri ňom, ľahko vykypí.
Krupica: Stiahni na stupeň 5, pomaly syp krupicu ({krupica}) a stále šľahaj metličkou. Miešaj 4 minúty, kým nezhustne.
Chladnutie: Rozlej do pohárov. Chladením ešte stuhne.
Ovocie: Ovocie ({ovocie}) 3 minúty prehrej na stupni 6, roztlač vidličkou a nalej navrch.
!Na povrchu sa robí koža? Prikry ho fóliou tak, aby sa dotýkala pudingu.
#tvaroh-napoj|mixér alebo tyčový mixér s vysokou nádobou, poháre
Do mixéra: Daj mlieko ({mlieko}), tvaroh ({tvaroh}), banány ({banan}) a ovocie ({ovocie}). Mlieko daj prvé, nože sa nezaseknú.
Mixovanie: Mixuj minútu až dve, kým v tom nie sú hrudky tvarohu.
Podávanie: Keď je hustý, prilej mlieko. V chladničke sa usadí, pred pitím ho pretrep.
!Banány ber zrelé, s bodkami. Sladiť potom netreba.
#mandarinky-orechy|miska
Mandarínky: Mandarínky ({mandarinka}) olúp a rozdeľ na mesiačiky. Dieťaťu každý prekroj a vyber kôstky.
Orechy: Orechy ({orechy}) rozdeľ do misiek. Dieťa do 3 rokov smie len mleté, celé môže vdýchnuť.
!Lúp ich až pred jedlom, olúpané rýchlo schnú.
#rozok-syr|nôž a doska
Priprav si: Reďkovky ({redkovka}) umy, odrež konce a nakrájaj na tenké plátky.
Natieranie: Rožky ({rozok}) pozdĺžne prekroj a natri smotanovým syrom ({cerstvysyr}).
Podávanie: Rozlož reďkovky a posyp pažítkou.
!Robíš do krabičky? Reďkovku daj zvlášť, rožok nezvlhne.
#sunkove-rolky|nôž a doska
Uhorka: Uhorku ({uhorka}) umy a nakrájaj na prúžky dlhé ako šírka šunky.
Plnenie: Smotanový syr ({cerstvysyr}) zmiešaj s pažítkou. Plátky šunky ({sunka}) osuš utierkou a natenko natri.
Rolovanie: Na kraj polož prúžok uhorky a zroluj. V chladničke za 10 minút stuhnú. Spolu má byť roliek {#}.
Podávanie: Podávaj s knäckebrotom ({knacke}).
!Trhá sa šunka? Polož na seba dva plátky.
#bananovy-chlieb|malá chlebíková forma, papier na pečenie, misa, vidlička
@rura
Banány: Veľmi zrelé banány ({banan}) roztlač vidličkou na kašu. Čím tmavšia šupka, tým sladší chlieb.
Mokré: Vmiešaj vajcia ({vajcia}), olej ({olej}) a 1 ČL škorice.
Suché: Pridaj múku ({muka}), vločky ({vlocky}), 1 ČL kypriaceho prášku a nasekané orechy ({orechy}). Premiešaj len toľko, aby nebolo vidno múku.
Pečenie: Daj do formy s papierom a peč 45 minút. Malá dávka je hotová skôr, skús ju po 30 minútach.
Je to hotové?: Špajdľa zo stredu má vyjsť suchá. Nechaj aspoň 20 minút chladnúť, potom krájaj.
!Hnedne vrch priskoro? Prikry ho alobalom.
#jogurt-ovocie|misky alebo poháre
Ovocie: Ovocie ({ovocie}) daj večer rozmraziť do chladničky v miske, pustí šťavu. Rýchlejšie 1 minútu v mikrovlnke na 350 W.
Jogurt: Jogurt ({jogurt}) zmiešaj s vločkami ({vlocky}) a medom ({med}). Po 10 minútach vločky zmäknú.
Podávanie: Navrch daj ovocie aj so šťavou.
!Dieťaťu väčšie bobule rozpuč vidličkou.
#jablko-arasidove|nôž a doska
Jablká: Jablká ({jablko}) umy, rozkroj na štvrtky, vyrež jadrovník a nakrájaj na mesiačiky.
Podávanie: Arašidové maslo ({arasidove}) daj do misky na namáčanie a pridaj štipku škorice.
Dieťa: Surové jablko mu nastrúhaj alebo mäkko uvar, tvrdé kúsky sú rizikové. Maslo daj len natenko rozotreté, nie na lyžičke.
!Nakrájané jablko nezhnedne, keď ho pokvapkáš citrónom.
#tvaroh-kakao|mixér alebo tyčový mixér s vysokou nádobou
Mixovanie: Tvaroh ({tvaroh}), mlieko ({mlieko}), kakao ({kakao}), med ({med}) a polovicu banánov (spolu {banan}) rozmixuj dohladka.
Podávanie: Zvyšné banány nakrájaj na kolieska a daj navrch.
!Je hustý? Pridaj po lyžici mlieko.
#zelenina-dip|škrabka, nôž a doska, miska
Zelenina: Mrkvu ({mrkva}) olúp, papriku ({paprika}) zbav jadrovníka a uhorku ({uhorka}) umy. Všetko nakrájaj na paličky hrubé ako ceruzka.
Dip: Grécky jogurt ({greckyjogurt}) zmiešaj s olejom ({olej}), pažítkou a trochou pretlačeného cesnaku.
Dieťa: Surová mrkva je pre dieťa do 3 rokov tvrdá. Paličky mu zalej vodou, na stupni 14 priveď do varu a 6 minút povar na stupni 7, alebo ju nastrúhaj.
Podávanie: Podávaj s chlebom ({chlieb}).
!Nakrájaná zelenina ostane chrumkavá v krabičke s vlhkou utierkou.
#ovsene-kolaciky|plech, papier na pečenie, misa, vidlička
@rura
Cesto: Banány ({banan}) roztlač na kašu, vmiešaj arašidové maslo ({arasidove}), vločky ({vlocky}), hrozienka ({hrozienka}) a 1 ČL škorice. Nechaj 5 minút stáť.
Tvarovanie: Lyžicou klaď na plech s papierom kopčeky a mokrými prstami ich stlač na hrúbku 1 cm. Pečením sa neroztečú. Spolu ich má byť {#}, na jeden kus daj asi {#g} zmesi.
Pečenie: Peč 15 až 18 minút, kým okraje nie sú zlaté.
Chladnutie: Nechaj ich na plechu 10 minút, horúce sú mäkké a lámu sa.
!Cesto je riedke? Banány boli veľké, pridaj vločky.
#cottage-knacke|nôž a doska
Paradajky: Paradajky ({paradajky}) umy a nakrájaj na tenké plátky.
Obloženie: Na knäckebrot ({knacke}) daj cottage ({cottage}), navrch paradajky, pažítku a čierne korenie.
!Obkladaj tesne pred jedlom, knäckebrot rýchlo zmäkne.
#pecene-jablka|zapekacia forma, nôž a doska
@rura
Jablká: Jablká ({jablko}) umy, rozkroj na štvrtky a vyrež jadrovník. Polož ich do formy šupkou dole a podlej lyžicou vody.
Posýpka: Posyp nasekanými orechmi ({orechy}), hrozienkami ({hrozienka}) a 1 ČL škorice. Hrozienka zasuň medzi jablká, navrchu by zhoreli.
Pečenie: Peč 25 minút, kým nie sú na vidličke mäkké.
Podávanie: Podávaj teplé alebo studené s jogurtom ({jogurt}).
!Dieťaťu šupku stiahni a orechy vynechaj alebo pomeľ.
#mrkvove-muffiny|forma na muffiny, papierové košíčky, misa, metlička, strúhadlo
@rura
Mokré: Vajcia ({vajcia}) vyšľahaj s olejom ({olej}), jogurtom ({jogurt}) a cukrom ({cukor}). Mrkvu ({mrkva}) nastrúhaj najemno a vmiešaj.
Suché: Múku ({muka}), vločky ({vlocky}), 1 ČL kypriaceho prášku a 1 ČL škorice zmiešaj zvlášť, prisyp a len krátko premiešaj.
Do formy: Košíčky napln do dvoch tretín. Vyjde z toho {#} muffinov, v jednom je asi {#g} zmesi.
Pečenie: Peč 20 až 22 minút. Špajdľa zo stredu má vyjsť suchá.
!Dlhým miešaním muffiny stvrdnú, hrudky v ceste nevadia.
#syr-hrozno|nôž a doska
Syr: Syr ({syr}) nakrájaj na kocky.
Hrozno: Hrozno ({hrozno}) dôkladne umy a osuš.
Dieťa: Každú bobuľu mu pozdĺžne rozkroj na štvrtiny a syr daj na tenké plátky. Celé hrozno môže dieťa udusiť.
Podávanie: Podávaj s knäckebrotom ({knacke}).
!Hrozno umývaj až pred jedlom, vlhké sa rýchlo kazí.
#ovocny-salat|misa, nôž a doska
Ovocie: Jablká ({jablko}) umy a zbav jadrovníka, pomaranče ({pomaranc}) a banány ({banan}) olúp. Všetko nakrájaj na kocky.
Citrón: Hneď pokvapkaj citrónovou šťavou a premiešaj, ovocie nezhnedne.
Podávanie: Posyp nasekanými orechmi ({orechy}) a škoricou. Dieťaťu jablko nastrúhaj a orechy pomeľ.
!Na druhý deň pridaj banán až čerstvý, v šaláte zmäkne.
#cuketove-muffiny|forma na muffiny, misa, strúhadlo
@rura
Cuketa: Cuketu ({cuketa}) nastrúhaj nahrubo a po hrstiach silno vyžmýkaj nad drezom.
Zmes: Zmiešaj ju s vajcami ({vajcia}), jogurtom ({jogurt}), olejom ({olej}) a strúhaným syrom ({syr}).
Múka: Múku ({muka}) zmiešaj s 1 ČL kypriaceho prášku a pol ČL oregana, prisyp a krátko premiešaj.
Pečenie: Rozdeľ do vymastenej formy do troch štvrtín a peč 22 až 25 minút dozlatista. Špajdľa má vyjsť suchá. Vyjde z toho {#} muffinov, v jednom je asi {#g} zmesi.
!Syr je slaný, soľ do cesta nedávaj.
#hummus-mrkva|mixér alebo tyčový mixér, sitko, škrabka, nôž a doska
@konz cicer
Mixovanie: Cícer rozmixuj s tahini ({tahini}), cesnakom ({cesnak}), štipkou rasce a polovicou šťavy z citróna ({citron}). Prilievaj studenú vodu po lyžici, kým nie je hladký.
Mrkva: Mrkvu ({mrkva}) olúp a nakrájaj na paličky. Dieťaťu ju zalej vodou, na stupni 14 priveď do varu a 6 minút povar na stupni 7 domäkka.
@sol
Podávanie: Ochutnaj, podľa potreby pridaj citrón a podávaj s mrkvou a chlebom ({chlieb}).
!Chceš ho jemnejší? Zohrej cícer pred mixovaním minútu v mikrovlnke na 750 W.
#gulky-vlocky|mixér, miska, sitko
Hrozienka: Hrozienka ({hrozienka}) zalej horúcou vodou, po 10 minútach sceď. Mäkké zmes zlepia a osladia.
Mixovanie: Rozmixuj ich s vločkami ({vlocky}), arašidovým maslom ({arasidove}), kakaom ({kakao}), mliekom ({mlieko}) a štipkou škorice na lepivú hmotu.
Tvarovanie: Mokrými rukami vytvaruj guľky veľké ako vlašský orech. Spolu ich má byť {#}, na jeden kus daj asi {#g} zmesi.
Chladenie: Daj ich aspoň na 15 minút do chladničky, stuhnú.
!Rozpadá sa hmota? Pridaj lyžičku mlieka. Lepí sa? Pridaj vločky.
#hruska-tvaroh|miska, nôž a doska
Tvaroh: Tvaroh ({tvaroh}) vymiešaj s jogurtom ({jogurt}) a pol ČL škorice dohladka.
Hrušky: Hrušky ({hruska}) umy, zbav jadrovníka a nakrájaj na kocky.
Podávanie: Zmiešaj a posyp nasekanými orechmi ({orechy}), dieťaťu len mletými.
!Hrušky krájaj v deň, keď ich zjete, rýchlo hnednú.
#kefir-banan|mixér alebo tyčový mixér s vysokou nádobou, poháre alebo fľaša
Mixovanie: Kefír ({kefir}), banány ({banan}), ovocie ({ovocie}) a vločky ({vlocky}) mixuj minútu až dve dohladka. Ovocie môže byť mrazené, koktail bude studený.
Podávanie: Nalej do pohárov. Vločky po chvíli napučia, hustý zrieď kefírom alebo mliekom.
!V chladničke sa usadí, pred pitím ho pretrep.
#cviklova-babovka|menšia bábovková alebo chlebíková forma, hrniec, mixér, misa, metlička
Cvikla: Cviklu ({cvikla}) v šupke zalej vodou, na stupni 14 priveď do varu, stiahni na stupeň 6 a var 45 až 60 minút, kým do nej nôž nevojde ľahko. Schlaď, olúp a rozmixuj. Kúpená varená ušetrí hodinu, zober ju bez octu.
@rura
Mokré: K cvikle pridaj vajcia ({vajcia}), olej ({olej}), jogurt ({jogurt}), cukor ({cukor}) a vanilku a vyšľahaj.
Suché: Múku ({muka}) zmiešaj s kakaom ({kakao}) a 1 ČL kypriaceho prášku, prisyp a krátko premiešaj.
Forma: Vymasti ju a vysyp múkou, prebytok vyklep. Cesto nalej najviac do dvoch tretín.
Pečenie: Peč 40 minút, špajdľa má vyjsť suchá. Nechaj 10 minút chladnúť a až potom vyklop.
!Neprilepí sa, keď ju vyklápaš vlažnú, nie horúcu ani studenú.
#domaci-chlieb|veľká misa, varecha alebo robot s hákom, utierka, valček, plech, papier na pečenie, štetec, mriežka
Maslo a mlieko: Maslo ({maslo}) roztop v mikrovlnke na 350 W, asi minútu, a nechaj ho trochu vychladnúť. Mlieko ({mlieko}) zohrej len tak, aby bolo na prste príjemne vlažné. Horúce by droždie zničilo.
Cesto: Do mlieka rozdrob droždie ({drozdie}), pridaj cukor ({cukor}) a zamiešaj. Do veľkej misy daj múku ({muka}) a soľ (1 ČL na 450 g múky), prilej mlieko s droždím a maslo a premiešaj varechou.
Miesenie: Mies 8 až 10 minút rukami alebo asi 5 minút robotom s hákom, kým nie je cesto hladké a neprestane sa lepiť na misu. Keď sa lepí stále, pridaj lyžicu múky. Keď je suché a trhá sa, pridaj lyžicu mlieka.
Prvé kysnutie: Nechaj ho v mise, prikry utierkou a polož na teplé miesto bez prievanu na 45 minút.
Tvarovanie: Cesto vyklop na dosku. Rozdeľ ho na {#} rovnaké kusy, jeden má asi {#g}. Každý vyvaľkaj na obdĺžnik hrubý asi 1 cm a zroluj ako roládu. Konce zahni dospodu, aby neostali otvorené.
Druhé kysnutie: Plech vylož papierom a polož naň sendviče spojom dole. Nechaj medzi nimi miesto, ešte narastú. Na jeden plech patria dva. Prikry utierkou a nechaj 60 minút kysnúť. Asi 15 minút pred koncom zapni rúru.
@rura
Potretie: Vajce ({vajcia}) rozšľahaj vidličkou s lyžicou vody a štetcom ním potri vrch aj boky.
Pečenie: Plech zasuň na výšku 2 a peč 30 až 35 minút dozlatista. Hotový chlieb znie duto, keď naň zospodu poklopeš. Keď vrch tmavne priskoro, prikry ho papierom na pečenie.
Chladnutie: Hneď ho prelož na mriežku, na plechu by sa zaparil. Nechaj ho celkom vychladnúť, aspoň hodinu. Jeden sendvič potom nakrájaj na 14 krajcov, jeden má asi 25 g a tak s ním rátajú porcie.
!Cesto nekysne? Mlieko bolo príliš horúce alebo je droždie staré. Vyskúšaj ho: v troche vlažného mlieka s cukrom má do 10 minút speniť. Namiesto 20 g čerstvého stačí 7 g sušeného, to je jedno vrecúško.
`;

const CANS = { cicer: 'Cícer', fazula: 'Fazuľa' };
// ctx: { rice: text about cooking rice daily or '' }
const SHARED = {
  rura: (_, ctx, o) => ['Zapni rúru', `Zvoľ funkciu Tradičné a nastav ${o.t} °C. Rošt alebo plech patrí na výšku ${o.shelf}, počíta sa odspodu. Jedlo vlož, až keď rúra zapípa, vtedy je nahriata.`],
  ryza: (_, ctx) => ['Uvar ryžu', `Ryžu (${ctx.daily ? `dnes ${ctx.daily}` : '{ryza}'}) prepláchni v sitku studenou vodou a daj do hrnca s dvojnásobkom vody (${ctx.daily ? ctx.dailyWater : '{~ryza*2}'}). Na stupni 14 priveď do varu, hneď stiahni na stupeň 3, prikry a 15 minút neodkrývaj. Vypni, nechaj 5 minút stáť a prehrab vidličkou.${ctx.daily ? ' Na ďalšie dni var vždy čerstvú.' : ''}`],
  cestoviny: () => ['Uvar cestoviny', 'Do najväčšieho hrnca daj aspoň {~cestoviny*5} vody izbovej teploty a polož ho na najväčšiu zónu. Stlač Boil a nastav, koľko je v hrnci litrov. Keď platňa zapípa, voda vrie. Zľahka ju osoľ, nasyp cestoviny ({cestoviny}), hneď premiešaj, aby sa nezlepili, a znova stlač Boil. Platňa prejde na stupeň 12 alebo 13 podľa zóny a odráta 8 minút, čas uprav podľa obalu. Minútu pred koncom jednu ochutnaj: má byť mäkká, v strede ešte pevná. Sceď do sitka v dreze, pozor na horúcu paru.'],
  gnocchi: () => ['Uvar gnocchi', 'Vo veľkom hrnci priveď na stupni 14 do varu vodu, asi {~gnocchi*4}. Stiahni na stupeň 10, vsyp gnocchi ({gnocchi}) a raz premiešaj. Keď vyplávajú na hladinu, zvyčajne za 2 až 3 minúty, sú hotové. Sceď ich.'],
  zemiaky: () => ['Uvar zemiaky', 'Zemiaky ({zemiaky}) umy, olúp škrabkou a nakrájaj na rovnaké kusy, asi 3 cm. V hrnci ich zalej studenou vodou tak, aby boli práve ponorené. Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 15 až 18 minút s pootvorenou pokrievkou. Hotové sú, keď do nich nôž vojde bez odporu. Vodu zlej.'],
  supka: () => ['Uvar zemiaky v šupke', 'Zemiaky ({zemiaky}) kefkou umy, vyber podobne veľké a zalej studenou vodou. Na stupni 14 priveď do varu, stiahni na stupeň 7 a var 20 až 25 minút, kým do nich nôž nevojde bez odporu. Zlej a olúp ich, keď sa dajú chytiť.'],
  vajcia: () => ['Uvar vajcia natvrdo', 'Vodu priveď do varu na stupni 14 a stiahni na stupeň 8. Vajcia ({vajcia}) do nej polož lyžicou a var 10 minút. Hneď ich prelož do studenej vody, po 5 minútach sa dobre lúpu.'],
  kuskus: () => ['Priprav kuskus', 'Kuskus ({kuskus}) daj do veľkej misy, zalej vriacou vodou z kanvice ({~kuskus*1.25}) a prikry tanierom. Po 5 minútach ho prehrab vidličkou, aby bol sypký. Variť ho netreba.'],
  bulgur: () => ['Priprav bulgur', 'Bulgur ({bulgur}) daj do misy, zalej vriacou vodou z kanvice ({~bulgur*2}), prikry tanierom a nechaj 15 minút napučať. Ak ostala voda, zlej ju a bulgur prehrab vidličkou.'],
  konz: id => [`${CANS[id]} z konzervy`, `${id === 'cicer' ? 'Cícer ({cicer}) vysyp do sitka a preplachuj ho' : 'Fazuľu ({fazula}) vysyp do sitka a preplachuj ju'} studenou vodou, kým voda neprestane peniť. Zmyješ tak väčšinu soli.`],
  sol: () => ['Detská porcia a soľ', 'Najprv odlož porciu pre dieťa. Až potom osoľ: začni s pol ČL, premiešaj, ochutnaj a pridávaj po štipkách.'],
};

// How things are done and what the words mean. Shown under the steps when the recipe needs it: has = one of these foods, or a word in the steps.
export const WORDS = [
  ['Lyžice a hrnček', '', /./, 'PL je polievková lyžica, ČL čajová lyžička, štipka toľko, čo vezmeš medzi dva prsty. Bez váhy pomôže hrnček na 250 ml: je v ňom asi 200 g ryže, 90 g vločiek, 150 g múky alebo 180 g kuskusu. Jedna PL je asi 10 g múky, 12 g cukru alebo 20 g medu.'],
  ['Zohriaty olej', '', /zohrej.*olej/, 'Olej je pripravený, keď sa po panvici rozteká ľahko ako voda a kúsok cibule v ňom zasyčí. Keď dymí, je prehriaty, panvicu odstav.'],
  ['Cibuľa nadrobno', '', /cibuľ[^.]*(nadrobno|najmenšie|malé kocky)|nadrobno nakrájan[^.]*cibuľ/i, 'Cibuľu rozkroj cez koreň na polovice a olúp. Polož ju plochou stranou dole, narež na tenké prúžky, pri koreni nechaj držať spolu, a potom krájaj naprieč.'],
  ['Cibuľa sklovitá a zlatistá', '', /sklovit|cibuľ[^.]*(dozlata|zlatist)/i, 'Sklovitá je mäkká a priehľadná, asi po 5 minútach. Zlatistá má hnedasté okraje, asi po 8 minútach. Keď tmavne priskoro, uber dva stupne a pridaj lyžicu vody.'],
  ['Cesnak', 'cesnak', /cesnak/i, 'Strúčik pritlač plochou stranou noža, šupka praskne sama. Pretlač ho lisom alebo nasekaj. Na panvici mu stačí pol minúty, spálený horkne.'],
  ['Papriku očistiť', 'paprika', null, 'Odrež vrch so stopkou, vytiahni jadrovník, vyklep semienka a vyrež biele blany.'],
  ['Dusiť a slabo vrieť', '', /\bdus|bublaj|bublať|slabo vrieť/i, 'Dusí sa pod pokrievkou na stupni 5 až 6 v malom množstve tekutiny. Má to len občas zabublať, nie prudko vrieť.'],
  ['Priviesť do varu', '', /do varu/i, 'Voda vrie, až keď bublinkuje v celom hrnci. Až potom stiahni stupeň a začni počítať minúty, nie od zapnutia platne. S pokrievkou je to rýchlejšie.'],
  ['Surové mäso a ryba', 'kurprsia kurstehna mletemorka morka hovadzie mlete bravcove losos treska', null, 'Mäso neumývaj, len ho osuš papierovou utierkou. Krájaj ho na inej doske než zeleninu a potom dosku, nôž aj ruky umy horúcou vodou so saponátom.'],
  ['Je kura alebo morka hotová?', 'kurprsia kurstehna morka mletemorka', null, 'Prekroj najhrubší kúsok. Vnútri má byť celý biely, bez ružového, a šťava číra. Teplomer má ukázať 74 °C.'],
  ['Polievka a mixér', '', /tyčový mixér|rozmixuj/i, 'Hlavu tyčového mixéra drž ponorenú, kým sa točí, inak horúce strieka. Do stolného mixéra nedávaj vriace, para vyrazí vrchnák.', r => r.soup],
  ['Múka bez hrudiek', '', /zasyp múkou|prisyp múku|zapráš múkou/i, 'Múku s tukom minútu miešaj. Tekutinu prilievaj najprv po troškách a vždy rozmiešaj dohladka, až potom pridaj zvyšok.'],
  ['Skúška špajdľou', '', /špajdľ/i, 'Pichni ju do stredu. Keď vyjde suchá, je upečené. Keď je na nej cesto, peč ešte 5 minút a skús znova.'],
  ['Hladké cesto', 'drozdie', null, 'Cesto tlač dlaňou od seba, prelož, otoč o štvrtinu a opakuj. Hladké je vtedy, keď sa nelepí na ruky a po zatlačení prstom sa pomaly vráti.'],
  ['Kysnutie', 'drozdie', null, 'Cesto má narásť asi na dvojnásobok. V chladnej kuchyni to trvá dlhšie, riaď sa radšej objemom než hodinkami. Pomôže vypnutá rúra so zapnutým svetlom.'],
  ['Kypriaci prášok', '', /kypriac/i, 'Nie je to sóda. Jedno bežné vrecúško má asi 12 g, čo sú 3 ČL.'],
];

let all = null;
function load() {
  all = new Map();
  for (const part of TEXT.split(/^#/m).slice(1)) {
    const [head, ...lines] = part.trim().split('\n'), [id, tools] = head.split('|');
    all.set(id, { tools, lines: lines.filter(l => l[0] !== '!'), wrong: (lines.find(l => l[0] === '!') || '').slice(1) });
  }
}
export const detailIds = () => { if (!all) load(); return [...all.keys()]; };
// rec: recipe; text(id, share): an amount in words; water(grams): the same for water; ctx: see SHARED. Returns { tools, steps: [[title, text]], wrong, words: [[title, text]] } or null.
export function detail(rec, { text, water, ctx = {} }) {
  if (!all) load();
  const d = all.get(rec.id); if (!d) return null;
  // {#}: how many pieces to shape, {#g}: grams for one; the sentence is left out when it is not known
  const many = s => ctx.pieces ? s.replace('{#}', ctx.pieces.n).replace('{#g}', ctx.pieces.each) : s.replace(/ [^.]*\{#\}[^.]*\./g, '');
  const grams = new Map(rec.ing), fill = s => many(s).replace(/\{(~?)(\w+)(?:([:*])([\d.]+))?\}/g, (_, w, id, op, n) => {
    if (!grams.has(id)) throw new Error(`${rec.id}: {${id}}`);
    return w ? water(id, +n) : text(id, n ? +n : 1);
  });
  const steps = d.lines.map(l => {
    if (l[0] === '@') { const [, name, arg] = l.match(/^@(\w+) ?(.*)$/); return SHARED[name](arg, ctx, OVEN.get(rec.id)).map(fill); }
    const i = l.indexOf(': '); return [l.slice(0, i), fill(l.slice(i + 2))];
  });
  const said = steps.map(s => s[1]).join('\n');
  const words = WORDS.filter(([, has, re, , only]) => (!has || has.split(' ').some(id => grams.has(id))) && (!re || re.test(said)) && (!only || only(rec))).map(w => [w[0], w[3]]);
  return { tools: d.tools, steps, wrong: d.wrong, words };
}
