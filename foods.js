import { SHOP } from './kaufland.js';
import { MORE } from './nutrients.js';
import { BREAD } from './bread.js';

// Foods the app knows; what exactly to buy and in which pack is in kaufland.js, and where a label is known, the values here are from it. One per line:
// id | name | department | kcal protein carbs fat (per 100 g raw, carbs without fibre like on a label) | weight after cooking ÷ raw | piece: unit grams | word stems it is recognised by
// Stems are written without diacritics; "=word" has to match the whole word. Liquids are marked "ml" and counted 1 ml = 1 g.
const TABLE = `
cibula|Cibuľa|zel|40 1.1 7.6 0.1|.75|ks 100|cibul
cesnak|Cesnak|zel|149 6.4 30.9 0.5|1|strucik 5|cesnak
mrkva|Mrkva|zel|41 0.9 6.8 0.2|.9|ks 80|mrkv
petrzlen|Petržlen (koreň)|zel|55 2.3 8 0.5|.9|ks 80|petrzlen koren, koren petrzlen
zeler|Zeler|zel|42 1.5 7.4 0.3|.9||zeler
cvikla|Cvikla|zel|43 1.6 6.8 0.2|.9|ks 150|cvikl, cerven rep
zemiaky|Zemiaky|zel|77 2 15.4 0.1|.95|ks 120|zemiak, brambor, krumpl
bataty|Batáty|zel|86 1.6 17 0.1|.9|ks 250|batat, sladk zemiak
paprika|Paprika|zel|31 1 3.9 0.3|.85|ks 150|paprik
paradajky|Paradajky|zel|18 0.9 2.7 0.2|.9|ks 100|paradajk, rajcin, rajciak
uhorka|Uhorka šalátová|zel|15 0.7 3.1 0.1|1|ks 300|uhork, salatov uhork
cuketa|Cuketa|zel|17 1.2 2.1 0.3|.8|ks 250|cuket
baklazan|Baklažán|zel|25 1 2.9 0.2|.8|ks 300|baklazan
brokolica|Brokolica|zel|34 2.8 4 0.4|.9|ks 400|brokolic
karfiol|Karfiol|zel|25 1.9 3 0.3|.9|ks 700|karfiol
spenat|Špenát|zel|23 2.9 1.4 0.4|.7||spenat
kapusta|Biela kapusta|zel|25 1.3 3.3 0.1|.85||kapust, biel kapust
kyslakapusta|Kyslá kapusta|zel|19 0.9 1.4 0.1|.95||kysl kapust, kvasen kapust
por|Pór|zel|61 1.5 12.2 0.3|.85|ks 200|=por, =poru, =pory
tekvica|Tekvica hokkaido|zel|40 1.2 7.5 0.2|.85|ks 1000|tekvic, hokkaid, dyna
sampinony|Šampiňóny|zel|22 3.1 2.3 0.3|.7||sampinon, =huby, =hub, hriby
salat|Hlávkový šalát|zel|15 1.4 1.6 0.2|1|ks 300|salat, rukol
redkovka|Reďkovka|zel|16 0.7 1.8 0.1|1||redkovk, redkvick
citron|Citrón|zel|29 1.1 6.5 0.3|1|ks 100|citron
jablko|Jablká|zel|52 0.3 11.4 0.2|.9|ks 160|jablk, jablc
banan|Banány|zel|89 1.1 20.2 0.3|.95|ks 120|banan
hruska|Hrušky|zel|57 0.4 11.9 0.1|.95|ks 170|hrusk, hrusiek
pomaranc|Pomaranče|zel|47 0.9 9.4 0.1|1|ks 180|pomaranc
mandarinka|Mandarínky|zel|53 0.8 11.5 0.3|1|ks 70|mandarin
hrozno|Hrozno|zel|69 0.7 17.1 0.2|1||hrozno, =hrozna
ovocie|Lesné ovocie mrazené|mra|34 0.9 6.1 0.2|.95||lesn ovoc, cucoried, malin, jahod, bobul
hrasok|Hrášok mrazený|mra|75 5.5 10.5 0.5|.95||hrasok, hrask
fazulky|Zelené fazuľky mrazené|mra|24 2 3.7 0.1|.95||fazulk, zelen fazul
kurprsia|Kuracie prsia|mas|120 22.5 0 2.6|.75||kurac prs, kurac, =kura, =kurca, kurat
kurstehna|Kuracie stehná vykostené|mas|175 18.5 0 11|.72||kurac steh, kurac horn steh
mletemorka|Mleté morčacie|mas|150 19 0 8|.78||mlet morc, mlet morcac mas, mlet kurac, mlet kurac mas
morka|Morčacie prsia|mas|112 24 0 1.5|.75||morc, morcac prs, moriak
hovadzie|Hovädzie na dusenie|mas|165 21 0 9|.65||hovadz, hovadz mas
mlete|Mleté hovädzie|mas|215 19 0 15.5|.75||mlet, mlet mas, mlet hovadz, mlet hovadz mas
bravcove|Bravčové karé|mas|160 21 0 8|.7||bravc, bravc mas, kare, panenk
sunka|Šunka (aspoň 90 % mäsa)|mas|104 20 1 2|1||sunk
parky|Párky|mas|265 13 1 23.3|1|ks 55|park, parok, frankfurt, frankfurt park, detsk park
losos|Losos|mas|200 20 0 13|.8|ks 150|losos
treska|Filé z bielej ryby|mas|75 17 0 0.8|.8||tresk, biel ryb, ryb file, =file, =ryba, =ryby, =rybu
vajcia|Vajcia|mli|143 12.6 0.7 9.5|.95|ks 55|vajc, vajec, vajic
mlieko|Mlieko plnotučné|mli|64 3.3 4.7 3.5|.95|ml|mliek
smotana|Smotana na varenie|mli|136 2.8 4.1 12|.95|ml|smotan, smotan na varen
kyslasmotana|Kyslá smotana|mli|165 3 4 15|1||kysl smotan
jogurt|Biely jogurt|mli|67 3.8 4.6 3.7|1||jogurt, biel jogurt
greckyjogurt|Grécky jogurt|mli|122 4.2 3.8 10|1||greck jogurt
kefir|Kefír|mli|39 3.2 4.1 1.1|1|ml|kefir, acidk
tvaroh|Tvaroh polotučný|mli|94 11 3.4 4.1|1||tvaroh
cottage|Cottage cheese|mli|98 12 3 4.5|1||cottage
syr|Tvrdý syr (eidam, gouda)|mli|263 27 0.4 17|1||=syr, =syra, =syry, eidam, goud, tvrd syr, cedar
mozzarella|Mozzarella|mli|249 18 1.5 19|1|ks 125|mozzarel, mozarel
feta|Balkánsky syr / feta|mli|265 15 2 22|1||feta, fety, balkan, balkan syr
parmezan|Parmezán|mli|398 33 0 29|1||parmez, parmaz, =grana
bryndza|Bryndza|mli|270 17 2 21.5|1||bryndz
cerstvysyr|Smotanový syr (typ Lučina)|mli|250 6 4 23|1||cerstv syr, smotanov syr, lucin, philadelph, zerve
maslo|Maslo|mli|742 0.5 0.6 82|1||masl
tofu|Tofu|mli|137 15 0.7 8|.9||tofu
chlieb|Domáci toastový chlieb|pec|0 0 0 0|1|krajec 25|chlieb, chleb, =toast, =toasty, =sendvic, =sendvice
rozok|Rožky|pec|280 9 54 3|1|ks 45|=rozok, =rozky, =rozkov, zeml, baget
tortilla|Tortilly|pec|283 9.5 40 7.2|1|ks 60|tortil, wrap
knacke|Knäckebrot|pec|350 13 58 7.3|1|ks 12|knack, chrumkav chlieb
gnocchi|Zemiakové gnocchi|pec|160 4 34 0.5|1.05||gnocc, gnoc, noky
ryza|Ryža|trv|351 7.4 79 0.6|2.7||ryz
cestoviny|Cestoviny|trv|360 12 73 1.5|2.2||cestovin, spaget, penne, makaron, fusil, kolienk, vreten, rezanc
bulgur|Bulgur|trv|345 12 70 1.4|2.7||bulgur
kuskus|Kuskus|trv|355 12.5 72 1|2.5||kuskus
pohanka|Pohánka|trv|345 12 70 2.7|2.6||pohank
krupy|Jačmenné krúpy|trv|340 9 73 1.3|2.8||=krupy, =krup, krupk, jacmenn krup
pseno|Pšeno|trv|360 11 71 3.5|2.8||=pseno, =psena
polenta|Polenta (kukuričná krupica)|trv|350 8 76 1.5|4||polent, kukuricn krupic
krupica|Detská krupica|trv|350 11 72 1.2|1||krupic, detsk krupic
drozdie|Čerstvé droždie|mli|105 8.4 10 1.9|1||drozdi, kvasnic
vlocky|Ovsené vločky|trv|370 13.5 59 7|1||vlock, ovsen vlock
muka|Hladká múka|trv|358 11 74 1.3|1||=muka, =muky, =muku, hladk muk, psenicn muk, spaldov muk
struhanka|Strúhanka|trv|370 12 72 4|1||struhank
cervenasosovica|Červená šošovica|trv|345 24 57 1.8|2.4||cerven sosovic
sosovica|Šošovica|trv|335 24 54 1.5|2.3||sosovic, hned sosovic, zelen sosovic
cicer|Cícer v konzerve|trv|130 7.5 18 2.5|1|konzerva 240|cicer
fazula|Fazuľa v konzerve|trv|98 8 12 0.7|1|konzerva 240|fazul, cerven fazul, biel fazul, borlotti
kukurica|Kukurica v konzerve|trv|85 2.8 16 1.2|1|konzerva 285|kukuric
paradajkykonz|Krájané paradajky v konzerve|trv|24 1.2 4 0.2|.85|konzerva 400|paradajk v konzerv, paradajk konzerv, konzerv paradajk, krajan paradajk, drven paradajk, lupan paradajk
passata|Paradajková passata|trv|20 1.3 3 0.5|.85||passat, pasat, paradajk pyre
pretlak|Paradajkový pretlak|trv|94 4.5 17 0.5|1||pretlak, paradajkov pretlak
kokosmlieko|Kokosové mlieko|trv|202 1.6 3.1 20|.95|konzerva 400|kokosov mliek
uhorky|Kyslé uhorky|trv|15 0.6 3 0.1|1||kysl uhork, sterilizovan uhork, nakladan uhork
olivy|Olivy|trv|150 1 1 15|1||=olivy, =oliv
orechy|Vlašské orechy|trv|712 15.5 3.7 69|1||orech, vlassk orech
arasidove|Arašidové maslo|trv|604 25 16 47|1||arasidov masl, orieskov masl
tahini|Tahini|trv|625 20 13 55|1||tahin
semienka|Slnečnicové semienka|trv|643 24 5.8 57|1||semienk, slnecnicov semienk, slnecnic
chia|Chia semienka|trv|453 21 5.2 32|1||=chia, chia semienk
hrozienka|Hrozienka|trv|343 3.3 75 1.8|1||hrozienk
med|Med|trv|318 0.5 79 0|1||=med, =medu
kakao|Kakao|trv|355 21 14 21|1||kaka
dzem|Džem|trv|242 0.5 60 0.5|1||dzem, lekvar, marmelad
cukor|Cukor|trv|400 0 100 0|1||cukor, cukr
olej|Olej|trv|828 0 0 92|1|ml|olej, olivov olej, repkov olej, slnecnicov olej
voda|Voda|voda|0 0 0 0|.9|ml|=voda, =vody
`;

export const DEPTS = [
  ['zel', 'Zelenina a ovocie'], ['mas', 'Mäso a ryby'], ['mli', 'Mliečne a vajcia'],
  ['pec', 'Pečivo'], ['trv', 'Trvanlivé'], ['mra', 'Mrazené'],
];

export const FOODS = new Map(TABLE.trim().split('\n').map(line => {
  const [id, name, dept, nut, cook, unit, stems] = line.split('|'), shop = SHOP.get(id) || { name, brand: '', pack: 0, label: 0, open: 0 };
  const [kcal, p, c, f] = nut.split(' ').map(Number);
  const [u, g] = unit.split(' ');
  return [id, {
    id, name, dept, kcal, p, c, f, ...MORE.get(id), cook: +cook,
    ml: u === 'ml', unit: u && u !== 'ml' ? u : '', piece: +g || 0, pack: shop.pack, open: shop.open, shop,
    stems: stems.split(',').map(s => s.trim().split(' ')),
  }];
}));
// 100 g of the bread baked at home hold what was put into it.
{
  const o = FOODS.get(BREAD.food), sum = k => BREAD.ing.reduce((a, [id, g]) => a + FOODS.get(id)[k] * g, 0) / BREAD.yield;
  for (const k of ['kcal', 'p', 'c', 'f', ...Object.keys(MORE.get('muka'))]) o[k] = +sum(k).toFixed(k === 'kcal' ? 0 : 2);
  o.salt = +(o.salt + BREAD.salt * 100 / BREAD.yield).toFixed(2);
}

// Seasoning is always taken as being at home: it has no amount and no calories.
export const SPICES = `sol, soli, soľou, korenie, korenia, rasc, majoran, kurkum, kari, kary, skoric, oregan, bazalk, tymian, rozmarin,
  mlet paprik, sladk paprik, udena paprik, paprik mlet, chilli, cili, muskat, bobkov, vanilk, zazvor, petrzlenov vnat, petrzlen vnat, petrzlen, pazitk, kopor, koriander,
  horcic, ocot, octu, sojov omack, bujon, vyvar, prask do peciv, prasok do peciv, kyprici, sod, bylin`
  .split(',').map(s => s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(' ')).filter(s => s[0]);

// Shown as quick buttons in Zásoby.
export const COMMON = ['vajcia', 'mlieko', 'maslo', 'jogurt', 'syr', 'tvaroh', 'chlieb', 'zemiaky', 'cibula', 'cesnak', 'mrkva', 'paprika',
  'paradajky', 'jablko', 'banan', 'kurprsia', 'mlete', 'ryza', 'cestoviny', 'vlocky', 'muka', 'olej', 'paradajkykonz', 'cicer', 'fazula', 'cervenasosovica', 'hrasok'];
