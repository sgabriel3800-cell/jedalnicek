// The rest of the nutrition values, per 100 g raw. Energy, protein, carbohydrates and fat are in foods.js.
// Raw foods: USDA National Nutrient Database SR28 (public domain). Saturated fat, sugars, fibre and salt of packaged foods: usual values from labels.
// Foods enriched with vitamins are not used as a source, in Slovakia they mostly are not. Everything is before cooking, without the salt added while cooking.
// id | saturated fat, sugars, fibre, salt (g) | Ca Fe Mg K Zn (mg), A (µg), C (mg), D B12 folate (µg)
const TABLE = `
cibula|0 4.2 1.7 0.01|23 0.21 10 146 0.17 0 7.4 0 0 19
cesnak|0.1 1 2.1 0.04|181 1.7 25 401 1.16 0 31.2 0 0 3
mrkva|0 4.7 2.8 0.17|33 0.3 12 320 0.24 835 5.9 0 0 19
petrzlen|0.1 5 4 0.03|36 0.59 29 375 0.59 0 17 0 0 67
zeler|0.1 1.6 1.8 0.25|43 0.7 20 300 0.33 0 8 0 0 8
cvikla|0 6.8 2.8 0.2|16 0.8 23 325 0.35 2 4.9 0 0 109
zemiaky|0 0.8 2.1 0.01|12 0.81 23 425 0.3 0 19.7 0 0 15
bataty|0 4.2 3 0.14|30 0.61 25 337 0.3 709 2.4 0 0 11
paprika|0 3.9 2.1 0.01|7 0.43 12 211 0.25 157 127.7 0 0 46
paradajky|0 2.6 1.2 0.01|10 0.27 11 237 0.17 42 13.7 0 0 15
uhorka|0 1.7 0.5 0.01|16 0.28 13 147 0.2 5 2.8 0 0 7
cuketa|0.1 2.1 1 0.02|16 0.37 18 261 0.32 10 17.9 0 0 24
baklazan|0 2.9 3 0.01|9 0.23 14 229 0.16 1 2.2 0 0 22
brokolica|0 1.7 2.6 0.08|47 0.73 21 316 0.41 31 89.2 0 0 63
karfiol|0.1 1.9 2 0.07|22 0.42 15 299 0.27 0 48.2 0 0 57
spenat|0.1 0.4 2.2 0.2|99 2.71 79 558 0.53 469 28.1 0 0 194
kapusta|0 3.2 2.5 0.04|40 0.47 12 170 0.18 5 36.6 0 0 43
kyslakapusta|0 1.4 2.9 1.5|30 1.47 13 170 0.19 1 14.7 0 0 24
por|0 3.9 1.8 0.05|59 2.1 28 180 0.12 83 12 0 0 64
tekvica|0 2.2 1.5 0.01|28 0.58 14 350 0.21 68 12.3 0 0 24
sampinony|0 2 1 0.01|3 0.5 9 318 0.52 0 2.1 0.2 0.04 17
salat|0 0.8 1.3 0.07|36 0.86 13 194 0.18 370 9.2 0 0 38
redkovka|0 1.8 1.6 0.1|25 0.34 10 233 0.28 0 14.8 0 0 25
citron|0 2.5 2.8 0.01|26 0.6 8 138 0.06 1 53 0 0 11
jablko|0 10.4 2.4 0|6 0.12 5 107 0.04 3 4.6 0 0 3
banan|0.1 12.2 2.6 0|5 0.26 27 358 0.15 3 8.7 0 0 20
hruska|0 9.8 3.1 0|9 0.18 7 116 0.1 1 4.3 0 0 7
pomaranc|0 9.3 2.4 0|40 0.1 10 181 0.07 11 53.2 0 0 30
mandarinka|0 10.6 1.8 0.01|37 0.15 12 166 0.07 34 26.7 0 0 16
hrozno|0.1 15.5 0.9 0.01|10 0.36 7 191 0.07 3 3.2 0 0 2
ovocie|0 5.8 3.8 0|16 0.54 13 118 0.21 2 23.3 0 0 15
hrasok|0.1 5 4.5 0.02|22 1.53 26 153 0.82 103 18 0 0 53
fazulky|0 2.2 2.6 0.01|42 0.85 22 186 0.26 27 12.9 0 0 15
kurprsia|0.6 0 0 0.11|5 0.37 28 334 0.68 9 0 0 0.21 9
kurstehna|3 0 0 0.2|7 0.68 18 204 1.29 23 0 0.1 0.62 3
mletemorka|2.1 0 0 0.14|19 1.09 23 237 2.35 20 0 0.4 1 7
morka|0.3 0 0 0.28|11 0.73 28 242 1.28 6 0 0.1 0.63 7
hovadzie|3.7 0 0 0.2|13 2.12 21 367 5.43 2 0 0.1 2.3 3
mlete|6.5 0 0 0.17|15 2.09 18 295 4.48 4 0 0.1 2.17 6
bravcove|2.7 0 0 0.14|19 0.63 25 343 1.77 2 0 0.5 0.53 0
sunka|0.4 0.8 0 2.2|5 0.58 18 490 1.58 0 0 0.7 0.36 0
parky|8.6 0.7 0 2.1|11 1.15 11 170 1.8 5 0 0.9 1.3 4
losos|3 0 0 0.15|9 0.34 27 363 0.36 58 3.9 11 3.23 26
treska|0.2 0 0 0.3|12 0.27 34 331 0.4 5 0 0.8 1.5 3
vajcia|3.1 0.4 0 0.35|56 1.75 12 138 1.29 160 0 2 0.89 47
mlieko|2.3 4.7 0 0.1|120 0.02 11 140 0.48 46 0.2 0 0.53 5
smotana|7.8 4.1 0 0.1|107 0.05 10 132 0.39 97 0.9 0 0.19 3
kyslasmotana|9.8 4 0 0.1|104 0.07 10 129 0.5 102 0.9 0.2 0.3 11
jogurt|2.4 4.6 0 0.12|121 0.05 12 155 0.59 27 0.5 0.1 0.37 7
greckyjogurt|6.7 3.8 0 0.12|121 0.05 12 155 0.59 80 0.5 0.1 0.37 7
kefir|0.8 4.1 0 0.1|130 0.04 12 164 0.46 10 0.2 0 0.29 13
tvaroh|2.7 3.4 0 0.1|83 0.07 8 104 0.4 37 0 0.1 0.43 12
cottage|2.9 3 0 0.7|83 0.07 8 104 0.4 37 0 0.1 0.43 12
syr|11.3 0.1 0 1.8|731 0.44 30 188 3.75 243 0 0.5 1.54 16
mozzarella|13 1 0 0.5|400 0.44 20 76 2.92 179 0 0.4 2.28 7
feta|14.5 1.5 0 3.5|493 0.65 19 62 2.88 125 0 0.4 1.69 32
parmezan|18 0 0 1.6|1184 0.82 44 92 2.75 207 0 0.5 1.2 7
bryndza|14.5 0.5 0 2.3|529 0.65 19 62 2.88 125 0 0.4 1.69 32
cerstvysyr|15 4 0 0.75|97 0.11 9 132 0.5 308 0 0 0.22 9
maslo|54 0.6 0 0.03|24 0.02 2 24 0.09 684 0 0 0.17 3
tofu|1.5 0.6 0.9 0.05|201 1.61 37 148 0.83 0 0.2 0 0 19
rozok|0.4 2.5 3 1.4|10 0.8 15 73 0.48 0 0 0 0 18
tortilla|3 2 6 1.2|16 1.55 53 154 1.08 0 0 0 0 22
knacke|0.9 2 14 1.1|31 2.43 78 319 2.39 0 0 0 0 47
gnocchi|0.1 0.6 2 1.2|11 0.8 20 319 0.35 0 3 0 0 16
ryza|0.2 0.1 1.3 0.01|28 0.8 25 115 1.09 0 0 0 0 8
cestoviny|0.3 2.7 3.2 0.01|21 1.3 53 223 1.41 0 0 0 0 18
bulgur|0.2 0.4 8 0.04|35 2.46 164 410 1.93 0 0 0 0 27
kuskus|0.2 2 5 0.03|24 1.08 44 166 0.83 0 0 0 0 20
pohanka|0.6 0.9 5 0.03|17 2.47 221 320 2.42 0 0 0 0 42
krupy|0.3 0.8 9 0.02|29 2.5 79 280 2.13 1 0 0 0 23
pseno|0.6 1.5 4 0.01|8 3.01 114 195 1.68 0 0 0 0 85
polenta|0.2 1.6 3 0.02|3 1.1 32 142 0.66 11 0 0 0 30
krupica|0.2 1 3.9 0|17 1.23 47 186 1.05 0 0 0 0 72
vlocky|1.2 1 10.1 0.01|52 4.25 138 362 3.64 0 0 0 0 32
drozdie|0.2 0 8.1 0.08|19 3.25 59 601 9.97 0 0.1 0 0.01 785
muka|0.2 0.3 2.7 0.01|15 1.17 22 107 0.7 0 0 0 0 26
struhanka|0.6 3 4 1.3|14 1.11 21 102 0.66 0 0 0 0 25
cervenasosovica|0.3 2 10.8 0.02|48 7.39 59 668 3.6 3 1.7 0 0 204
sosovica|0.2 2 10.7 0.01|35 6.51 47 677 3.27 2 4.5 0 0 479
cicer|0.2 0.8 6.4 0.6|45 1.07 26 126 0.63 1 0.1 0 0 48
fazula|0.1 0.8 6.5 0.6|57 1.5 30 277 0.75 0 0.2 0 0 28
kukurica|0.2 6 3 0.5|3 0.27 13 132 0.32 2 1.8 0 0 36
paradajkykonz|0 3.5 1 0.05|33 0.57 10 191 0.12 20 12.6 0 0 8
passata|0.1 3 1.5 0.3|18 1.78 23 439 0.36 26 10.6 0 0 11
pretlak|0.1 13 4.1 0.15|36 2.98 42 1014 0.63 76 21.9 0 0 12
kokosmlieko|17.7 1.5 0.5 0.03|18 3.3 46 220 0.56 0 1 0 0 14
uhorky|0 2.5 1 1.3|57 0.26 7 117 0.1 6 2.3 0 0 8
olivy|2 0 3.3 3|52 0.49 11 42 0.04 20 0 0 0 3
orechy|6.5 2.6 6.7 0.01|98 2.91 158 441 3.09 1 1.3 0 0 98
arasidove|9.4 7 6 0.7|49 1.74 168 558 2.51 0 0 0 0 87
tahini|7.7 0.5 9.3 0|141 6.35 353 459 10.45 3 0 0 0 98
semienka|4.9 2.6 8.6 0.02|78 5.25 325 645 5 3 1.4 0 0 227
chia|3.5 0.5 34.4 0.04|631 7.72 335 407 4.58 0 1.6 0 0 49
hrozienka|0.2 59.2 3.7 0.03|50 1.88 32 749 0.22 0 2.3 0 0 5
med|0 79 0.2 0.01|6 0.42 2 52 0.22 0 0.5 0 0 2
kakao|13 0.6 30 0.05|128 13.86 499 1524 6.81 0 0 0 0 32
dzem|0.1 55 1.1 0.08|20 0.49 4 77 0.06 0 8.8 0 0 11
cukor|0 100 0 0|1 0.05 0 2 0.01 0 0 0 0 0
olej|9.5 0 0 0|0 0 0 0 0 0 0 0 0 0
voda|0 0 0 0|0 0 0 0 0 0 0 0 0 0
`;

const KEYS = ['sat', 'sug', 'fib', 'salt', 'ca', 'fe', 'mg', 'k', 'zn', 'a', 'vc', 'd', 'b12', 'fol'];
export const MORE = new Map(TABLE.trim().split('\n').map(line => {
  const [id, a, b] = line.split('|'), v = `${a} ${b}`.split(' ').map(Number);
  return [id, Object.fromEntries(KEYS.map((k, i) => [k, v[i]]))];
}));

// Rows of the table in the order of a food label. part: belongs to the row above it, dec: decimal places.
export const ROWS = [
  { k: 'kcal', name: 'Energia', unit: 'kcal' }, { k: 'kj', name: 'Energia', unit: 'kJ' },
  { k: 'f', name: 'Tuky', unit: 'g' }, { k: 'sat', name: 'z toho nasýtené', unit: 'g', part: true },
  { k: 'c', name: 'Sacharidy', unit: 'g' }, { k: 'sug', name: 'z toho cukry', unit: 'g', part: true },
  { k: 'fib', name: 'Vláknina', unit: 'g' }, { k: 'p', name: 'Bielkoviny', unit: 'g' }, { k: 'salt', name: 'Soľ', unit: 'g', dec: 1 },
  { k: 'ca', name: 'Vápnik', unit: 'mg', micro: true }, { k: 'fe', name: 'Železo', unit: 'mg', dec: 1, micro: true }, { k: 'mg', name: 'Horčík', unit: 'mg', micro: true },
  { k: 'k', name: 'Draslík', unit: 'mg', micro: true }, { k: 'zn', name: 'Zinok', unit: 'mg', dec: 1, micro: true },
  { k: 'a', name: 'Vitamín A', unit: 'µg', micro: true }, { k: 'vc', name: 'Vitamín C', unit: 'mg', micro: true }, { k: 'd', name: 'Vitamín D', unit: 'µg', dec: 1, micro: true },
  { k: 'b12', name: 'Vitamín B12', unit: 'µg', dec: 1, micro: true }, { k: 'fol', name: 'Kyselina listová', unit: 'µg', micro: true },
];

// Daily reference values of EFSA for vitamins and minerals, zinc for an ordinary mixed diet; f breastfeeding has its own.
const DAILY = {
  m: { ca: 950, fe: 11, mg: 350, k: 3500, zn: 11.7, a: 750, vc: 110, d: 15, b12: 4, fol: 330 },
  f: { ca: 950, fe: 16, mg: 300, k: 3500, zn: 9.3, a: 650, vc: 95, d: 15, b12: 4, fol: 330 },
  milk: { ca: 950, fe: 16, mg: 300, k: 4000, zn: 12.2, a: 1300, vc: 155, d: 15, b12: 5, fol: 500 },
  d: { ca: 450, fe: 7, mg: 170, k: 800, zn: 4.3, a: 250, vc: 20, d: 15, b12: 1.5, fol: 120 },
};
// What a day should hold for one person: key → [from, to], either may be missing. p: a person from the settings, kcal: the daily target.
export function daily(p, kcal) {
  const kid = p.sex === 'd', milk = p.sex === 'f' && p.milk > 0, o = {};
  for (const [k, v] of Object.entries(DAILY[milk ? 'milk' : p.sex] || {})) o[k] = [v];
  o.f = (kid ? [0.35, 0.4] : [0.2, 0.35]).map(x => x * kcal / 9);
  o.c = [0.45, 0.6].map(x => x * kcal / 4);
  if (!kid) o.sat = [null, kcal * 0.1 / 9]; // WHO: under a tenth of the energy
  o.fib = [kid ? 10 : 25];
  o.salt = [null, kid ? 2.8 : 5];
  if (kid) o.p = [12]; else if (p.kg > 0) o.p = [0.83 * p.kg + (milk ? (p.milk >= 500 ? 19 : 13) : 0)];
  return o;
}
