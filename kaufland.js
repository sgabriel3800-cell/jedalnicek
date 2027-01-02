// What to take off the shelf in Kaufland Slovensko for each food. One per line:
// food id | product | brand | pack in grams; "240/400" = drained weight / weight printed on the can or jar | days the rest keeps in the fridge after opening
// (in a box, not in the can; no number = it keeps for weeks or is frozen, so nothing has to be used up)
// The brand is filled in only where the product was found in a Slovak Kaufland offer or on a label sold in Slovakia (checked 1. 1. 2027).
// Giana beans were chosen by hand: the pack is that of other Giana beans, this kind was not looked up in Kaufland.
// No brand = any will do. Packs of frozen peas and beans and the drained weights are the usual ones, not checked. No pack = sold by weight. Foods that are not here (fresh vegetables and fruit) are bought loose.
// Since March 2026 K-Favourites is K-Gold Edition, K-Bio is K-Bio Organic and K-Take it Veggie is K-Plant Based.
const TABLE = `
cesnak|Cesnak||50
kyslakapusta|Kyslá kapusta||500|7
sampinony|Šampiňóny||250|5
ovocie|Mrazená zmes bobuľového ovocia|K-Classic|750
hrasok|Mrazený hrášok|K-Classic|450
fazulky|Mrazené krájané fazuľové struky|K-Classic|450
kurprsia|Kuracie prsné rezne|K-Purland|
kurstehna|Kuracie stehenné rezne|K-Purland|
mletemorka|Mleté morčacie mäso||
morka|Morčacie prsia bez kosti a kože||
hovadzie|Hovädzie mäso na guláš|K-Purland|
mlete|Mleté hovädzie mäso|K-Purland|500|1
bravcove|Bravčové karé bez kosti|K-Purland|
sunka|Dusená šunka|K-Classic|200|4
parky|Frankfurtské párky||220|3
losos|Losos atlantický|K-Blue Bay|
treska|Mrazená aljašská treska|K-Classic|400
vajcia|Podstielkové vajcia M|K-Classic|550
mlieko|Trvanlivé polotučné mlieko 1,5 %|K-Classic|1000|5
smotana|Smotana na varenie 12 %|K-Classic|200|4
kyslasmotana|Kyslá smotana|K-Classic|200|5
jogurt|Biely jogurt|K-Classic|500|5
greckyjogurt|Grécky jogurt|K-Classic|500|5
kefir|Kefírové mlieko|K-Classic|950|4
tvaroh|Polotučný tvaroh|K-Classic|250|4
cottage|Cottage Cheese|K-Classic|200|4
syr|Eidam v bloku|K-Classic|250|10
mozzarella|Mozzarella|K-Classic|125|3
feta|Syr balkánskeho typu 45 %|K-Classic|200|7
parmezan|Grana Padano|K-Gold Edition|200
bryndza|Bryndza 48 %|K-Classic|125|5
cerstvysyr|Smotanový syr|Philadelphia|125|7
maslo|Maslo 82 %|K-Classic|250
tofu|Biele tofu|K-Plant Based|180|3
chlieb|Celozrnný toastový chlieb|K-Classic|500
tortilla|Celozrnné tortilly|K-Classic|370|7
knacke|Sezamový knäckebrot|K-Classic|250
gnocchi|Zemiakové gnocchi|K-Classic|600|5
ryza|Ryža|K-Classic|1000
cestoviny|Cestoviny|K-Classic|500
bulgur|Bulgur|Mánya|500
kuskus|Kuskus|K-Classic|500
pohanka|Pohánka|K-Classic|500
krupy|Jačmenné krúpy|Mánya|500
pseno|Pšeno||500
polenta|Kukuričná krupica (polenta)||500
krupica|Detská krupica|Z lásky k tradícii|500
vlocky|Ovsené vločky|K-Classic|500
muka|Hladká pšeničná múka|K-Classic|1000
struhanka|Strúhanka|Z lásky k tradícii|500
cervenasosovica|Červená šošovica|Marianna|250
sosovica|Šošovica|K-Bio Organic|500
cicer|Cícer v náleve|K-Classic|240/400|4
fazula|Červená fazuľa v slanom náleve|Giana|240/400|4
kukurica|Sladká kukurica|K-Classic|285/340|4
paradajkykonz|Lúpané krájané paradajky|K-Classic|400|4
passata|Pacírované paradajky|K-Classic|400|5
pretlak|Paradajkový pretlak|K-Classic|70|7
kokosmlieko|Kokosové mlieko|K-Asia|400 ml|4
uhorky|Sterilizované uhorky|K-Classic|360/670
olivy|Olivy||200
orechy|Vlašské orechy|K-Classic|200
arasidove|Arašidové maslo|K-Classic|350
tahini|Tahini||250
semienka|Lúpané slnečnicové semienka|K-Classic|400
chia|Chia semienka|K-Bio Organic|300
hrozienka|Hrozienka|K-Classic|250
med|Kvetový med|K-Classic|250
kakao|Kakao|K-Classic|250
dzem|Džem|K-Classic|450
cukor|Kryštálový cukor||1000
olej|Slnečnicový olej|K-Classic|1000
`;

export const SHOP = new Map(TABLE.trim().split('\n').map(line => {
  const [id, name, brand, pack, open] = line.split('|'), [g, label] = pack.split('/').map(parseFloat);
  return [id, { name, brand, pack: g || 0, label: label || g || 0, ml: pack.endsWith('ml'), open: +open || 0 }];
}));
