import { FOODS } from './foods.js';
import { BREAD } from './bread.js';

// Usual prices in Kaufland Slovensko in euro, without a discount. One per line: food id | price | for what: kg, ks (one piece as in foods.js), bal (one pack as in kaufland.js)
// No mark = the price or the price before a discount from a Slovak Kaufland offer or leaflet, for the same food and a similar pack (2026 and the first week of 2027).
// "~" = an estimate: no Slovak Kaufland price was found. In the app both can be corrected, the corrected price counts.
export const CHECKED = '1. 1. 2027';
const TABLE = `
cibula|0.89|kg
cesnak|~0.39|bal
mrkva|1.29|kg
petrzlen|~2.49|kg
zeler|1.79|kg
cvikla|~1.49|kg
zemiaky|1.25|kg
bataty|~2.49|kg
paprika|3.99|kg
paradajky|~2.99|kg
uhorka|0.99|ks
cuketa|2.99|kg
baklazan|~2.99|kg
brokolica|1.99|ks
karfiol|1.99|ks
spenat|~4.50|kg
kapusta|~0.99|kg
kyslakapusta|~0.99|bal
por|~0.89|ks
tekvica|1.69|kg
sampinony|0.99|bal
salat|1.59|ks
redkovka|~3.90|kg
citron|4.42|kg
jablko|1.39|kg
banan|1.59|kg
hruska|2.19|kg
pomaranc|2.49|kg
mandarinka|2.49|kg
hrozno|6.98|kg
ovocie|~4.49|bal
hrasok|~1.19|bal
fazulky|~1.19|bal
kurprsia|7.19|kg
kurstehna|6.59|kg
mletemorka|~7.99|kg
morka|9.49|kg
hovadzie|~11.90|kg
mlete|4.29|bal
bravcove|5.49|kg
sunka|2.39|bal
parky|1.75|bal
losos|22.90|kg
treska|4.39|bal
vajcia|~2.79|bal
mlieko|~1.09|bal
smotana|~0.65|bal
kyslasmotana|~0.59|bal
jogurt|~1.19|bal
greckyjogurt|1.49|bal
kefir|~1.09|bal
tvaroh|0.89|bal
cottage|~1.39|bal
syr|~1.89|bal
mozzarella|~0.79|bal
feta|~1.49|bal
parmezan|~4.29|bal
bryndza|~2.19|bal
cerstvysyr|~1.89|bal
maslo|1.49|bal
tofu|~1.79|bal
rozok|~0.12|ks
tortilla|~1.79|bal
knacke|1.45|bal
gnocchi|~1.69|bal
ryza|1.49|bal
cestoviny|~0.89|bal
bulgur|~1.49|bal
kuskus|~1.29|bal
pohanka|~1.99|bal
krupy|~0.89|bal
pseno|~1.49|bal
polenta|~1.19|bal
krupica|~0.89|bal
vlocky|~0.99|bal
drozdie|~0.35|bal
muka|~0.79|bal
struhanka|~0.99|bal
cervenasosovica|~1.49|bal
sosovica|~1.99|bal
cicer|0.76|bal
fazula|~0.79|bal
kukurica|0.66|bal
paradajkykonz|~0.89|bal
passata|~0.89|bal
pretlak|~0.39|bal
kokosmlieko|~1.29|bal
uhorky|~1.49|bal
olivy|~1.29|bal
orechy|3.99|bal
arasidove|~2.29|bal
tahini|~3.99|bal
semienka|~1.49|bal
chia|~2.99|bal
hrozienka|1.29|bal
med|~2.49|bal
kakao|~3.49|bal
dzem|~1.69|bal
cukor|~0.79|bal
olej|1.79|bal
`;

export const PRICES = new Map(TABLE.trim().split('\n').map(line => { const [id, v, unit] = line.split('|'); return [id, { v: parseFloat(v.replace('~', '')), unit, est: v[0] === '~' }]; }));

// own: prices corrected in the app, { food id: euro for the same unit }
export function priceOf(id, own = {}) {
  const p = PRICES.get(id); if (!p) return null;
  return own[id] > 0 ? { ...p, v: own[id], est: false, own: true } : { ...p, own: false };
}
const grams = (id, unit) => unit === 'kg' ? 1000 : unit === 'ks' ? FOODS.get(id).piece : FOODS.get(id).pack;
// What g grams cost: { v: euro, est: whether it is an estimate }. Bread baked at home costs what goes into it.
export function cost(id, g, own) {
  if (id === BREAD.food) { const t = total(BREAD.ing, own); return { v: t.v * g / BREAD.yield, est: t.est > 0 }; }
  const p = priceOf(id, own); return p ? { v: p.v * g / grams(id, p.unit), est: p.est } : { v: 0, est: false };
}
// What a list [[food id, grams]] costs together.
export function total(list, own) { return list.reduce((a, [id, g]) => { const c = cost(id, g, own); return { v: a.v + c.v, est: a.est + (c.est ? 1 : 0) }; }, { v: 0, est: 0 }); }
// Reads "1,29", "1.29 €" or "2": euro, 0 when the field is empty, null when it makes no sense.
export function readEuro(t) {
  const s = String(t).replace(/[\s\u00a0€]|eur/gi, '').replace(',', '.'); if (!s) return 0;
  const v = /^\d{1,4}(\.\d{0,2})?$/.test(s) ? +s : NaN; return v > 0 ? v : null;
}
