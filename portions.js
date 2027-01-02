// What each person gets on the plate: grams and millilitres of everything that is ladled, pieces of everything that can be counted.
import { FOODS } from './foods.js';
import { cookedG, layoutOf, volume } from './boxes.js';

// One line per recipe: id|parts|counted foods
// parts, divided by a semicolon: `Label=foods` (`Label!` = millilitres make no sense there); `*Label` names what is left. In pieces:
//   `Label#food=foods` is counted by the pieces of that food (a filled tortilla), `Label/one,two,five,half/grams=foods` is shaped while cooking,
//   grams is the weight of one before cooking that the recipe describes; `!` after it = the weight is not told (there is a coating on top).
// counted foods: +food stands on the plate in pieces, ~food is mixed in, but it is good to know how many.
// Bread, rolls, tortillas, sausages and mandarins are always counted, unless a part has them. What the boxes leave out has a row of its own.
const FAS = 'fašírka,fašírky,fašírok,fašírky', GUL = 'guľka,guľky,guliek,guľky', PLA = 'placka,placky,placiek,placky', LIE = 'lievanec,lievance,lievancov,lievanca', MUF = 'muffin,muffiny,muffinov,muffinu';
const SERVE = new Map(`
kura-plech|Kura!=kurstehna;Jogurtový dip=greckyjogurt,cesnak;*Zelenina
kari-cicer|*Kari
paprikas|*Paprikáš;Cestoviny=cestoviny
burrito|Plnené tortilly#tortilla=kurprsia,fazula,kukurica,paprika,cibula,passata,syr,tortilla,olej
morka-pseno|*Mäso so zeleninou;Pšeno=pseno
morcaci-segedin|*Segedín;Zemiaky=zemiaky
kura-zapekane|*Zapekané cestoviny
fasirky-morka|Fašírky/${FAS}/80=mletemorka,vlocky,vajcia,cibula,cuketa,olej;*Mrkvová kaša
bolonske|*Omáčka;Špagety=cestoviny
chilli|*Chilli
gulas|*Guláš
gulky-rajcina|Mäsové guľky/${GUL}/30=mlete,vlocky,vajcia;*Omáčka;Kuskus=kuskus
bravcove-zelenina|*Mäso so zeleninou;Bulgur=bulgur
losos-plech|Losos#losos=losos;*Zemiaky s brokolicou;Jogurtový dip=jogurt
ryba-rajcina|*Ryba v omáčke;Kuskus=kuskus
dal|*Dal
sosovicovy-privarok|*Prívarok|+vajcia
falafel|Falafel/falafel,falafely,falafelov,falafelu/35=cicer,vlocky,cibula,cesnak,olej;Kuskus so zeleninou=kuskus,uhorka,paradajky;Jogurtový dip=greckyjogurt,tahini
quesadilla|Quesadilly#tortilla=tortilla,fazula,syr,paprika,kukurica,cibula,passata,olej
sakshuka|*Omáčka s cícerom|+vajcia
leco|*Lečo|~vajcia
frittata|*Frittata!|~vajcia
karfiolove-placky|Karfiolové placky/${PLA}/60=karfiol,vajcia,vlocky,syr,cibula,cesnak,olej;Zemiaky=zemiaky;Jogurtový dip=greckyjogurt
cuketove-placky|Cuketové placky/${PLA}/55=cuketa,vajcia,muka,vlocky,cesnak,feta,olej;Tvarohový dip=tvaroh,jogurt
krupoto-cvikla|*Krúpoto
polenta-huby|Polenta=polenta,mlieko,voda,parmezan;*Hubové ragú
bryndza-zemiaky|*Pečené zemiaky;Bryndzový dip=bryndza,tvaroh,jogurt;Zelenina=uhorka,redkovka
brokolicove-fasirky|Fašírky/${FAS}/70=brokolica,syr,vajcia,vlocky,cibula,olej;*Zemiaková kaša
fazulkovy|*Prívarok;Zemiaky=zemiaky|+vajcia
tofu-ryza|*Tofu so zeleninou;Ryža=ryza
rezen-rura|Rezne/rezeň,rezne,rezňov,rezňa/90!=kurprsia,muka,vajcia,struhanka,olej;*Zemiaková kaša
cina|*Kura so zeleninou
rizoto-kura|*Rizoto
sekana|Sekaná!=mlete,mletemorka,vajcia,struhanka,cibula,cesnak,olej;*Zemiaky
rybie-prsty|Rybie prsty/rybí prst,rybie prsty,rybích prstov,rybieho prsta/40!=treska,muka,vajcia,struhanka,olej;*Hrášková kaša
spenat-oko|*Špenát;Zemiaky=zemiaky|+vajcia
francuzske|*Zapekané zemiaky|~vajcia
halusky|Halušky=gnocchi,bryndza,smotana,sunka,cibula,olej
strapacky|*Strapačky
cestoviny-tvaroh|Cestoviny s tvarohom=cestoviny,tvaroh,maslo,jablko,cukor
ryzovy-nakyp|*Nákyp
omeleta|*Omeleta;Paradajky=paradajky|~vajcia
tortilly-sunka|Plnené tortilly#tortilla=tortilla,sunka,syr,paprika,kyslasmotana;Uhorka=uhorka
chleby-sunka|Zapečené chleby#chlieb=chlieb,sunka,syr,paradajky,kyslasmotana;Paprika=paprika
ryza-vajce|*Ryža s vajcom|~vajcia
krupicova|*Kaša
kura-hrasok|*Kura na smotane;Cestoviny=cestoviny
losos-kuskus|Losos#losos=losos;Kuskus=kuskus;*Uhorkový šalát
miesane-vajicka|*Miešané vajíčka;Paradajky=paradajky|~vajcia
volske-oka|Paprika=paprika;*Maslo|+vajcia
hemendex|*Šunka;Uhorka=uhorka|+vajcia
prazenica-huby|*Praženica|~vajcia
omeleta-sunka|*Omeleta so šunkou;Paradajky=paradajky|~vajcia
chlieb-vajce|Chlieb vo vajíčku#chlieb=chlieb,vajcia,mlieko,olej;Paradajky=paradajky|~vajcia
varene-vajicka|*Šunka, syr a maslo;Reďkovka=redkovka|+vajcia
palacinky|Palacinky/palacinka,palacinky,palaciniek,palacinky/65=muka,mlieko,vajcia,olej;*Tvaroh s džemom
kefirove-lievance|Lievance/${LIE}/40=muka,kefir,vajcia,cukor,olej;Ovocie=ovocie;Jogurt=jogurt
kakaova-kasa|*Kaša|+banan
tvaroh-vlocky|*Tvarohový krém
sunkova-natierka|Nátierka=sunka,cerstvysyr,jogurt
bryndzova-natierka|Nátierka=bryndza,tvaroh,maslo,cibula
chlieb-syr|Zelenina=paprika,uhorka
ovsena-noc|*Kaša
pecena-kasa|*Kaša
vajecne-muffiny|Vaječné muffiny/${MUF}/75=vajcia,paprika,spenat,sunka,syr,mlieko
tvarohova-natierka|Nátierka=tvaroh,jogurt,maslo,redkovka,cibula
hummus-chlieb|Hummus=cicer,tahini,olej,cesnak,citron;Zelenina=uhorka,paradajky
fazulova-natierka|Nátierka=fazula,cerstvysyr,olej,cibula;Zelenina=uhorka,paprika
vajickova-natierka|Nátierka=vajcia,greckyjogurt,maslo,cibula|~vajcia
livance|Lievance/${LIE}/45=vlocky,banan,vajcia,mlieko,olej;Ovocie=ovocie
ryzova-kasa|*Kaša
chia-puding|*Puding
krupicovy-nakyp|*Nákyp
granola|Granola=vlocky,orechy,semienka,olej,med;Ovocie=ovocie|+banan
psenova-kasa|*Kaša
sosovicova-natierka|Nátierka=cervenasosovica,cibula,pretlak,olej,cesnak
spenatove-lievance|Lievance/${LIE}/45=spenat,vajcia,mlieko,muka,vlocky,olej
syr-omeleta|Zapekané vajcia!=chlieb,vajcia,mlieko,brokolica,syr|~vajcia
jablkovy-kolac|*Koláč!
bublanina|*Bublanina!
krupicovy-puding|*Puding
tvaroh-napoj|*Nápoj
sunkove-rolky|Šunkové rolky/rolka,rolky,roliek,rolky/70!=sunka,cerstvysyr,uhorka
bananovy-chlieb|*Banánový chlieb!
jogurt-ovocie|*Jogurt s ovocím
jablko-arasidove||+jablko
tvaroh-kakao|*Tvarohový krém
zelenina-dip|*Zelenina;Jogurtový dip=greckyjogurt,olej
ovsene-kolaciky|Koláčiky/koláčik,koláčiky,koláčikov,koláčika/35=vlocky,banan,hrozienka,arasidove
pecene-jablka|Pečené jablká#jablko=jablko,orechy,hrozienka
mrkvove-muffiny|Muffiny/${MUF}/50=mrkva,muka,vlocky,vajcia,jogurt,olej,cukor
syr-hrozno|Hrozno=hrozno;*Syr
ovocny-salat|Ovocný šalát=jablko,pomaranc,banan,orechy
cuketove-muffiny|Muffiny/${MUF}/55=cuketa,muka,vajcia,syr,jogurt,olej
hummus-mrkva|Hummus=cicer,tahini,citron,cesnak;*Mrkva
gulky-vlocky|Guľky/${GUL}/25=vlocky,hrozienka,arasidove,kakao,mlieko
hruska-tvaroh|Tvaroh s hruškou=hruska,tvaroh,jogurt,orechy
kefir-banan|*Nápoj
cviklova-babovka|*Bábovka!
`.trim().split('\n').map(line => {
  const [id, parts = '', count = ''] = line.split('|'), o = { parts: [], rest: '', plus: [], of: [] };
  for (const p of parts.split(';').filter(Boolean)) {
    if (p[0] === '*') { o.rest = p.slice(1); continue; }
    const [head, foods] = p.split('='), [label, forms, size] = head.split('/'), [name, by = ''] = label.split('#');
    o.parts.push({ label: name, by, foods: foods.split(','), forms: forms ? forms.split(',') : null, size: parseInt(size) || 0, coat: /!/.test(size || '') });
  }
  for (const c of count.split(',').filter(Boolean)) (c[0] === '~' ? o.of : o.plus).push(c.slice(1));
  return [id, o];
}));
export const serveOf = rec => SERVE.get(rec.id) || { parts: [], rest: '', plus: [], of: rec.own ? ['vajcia'] : [] };
export const serveIds = () => [...SERVE.keys()];

// One, two to four, five and more, a part of one: 1 vajce, 2 vajcia, 5 vajec, 1,5 vajca.
const FORMS = {
  vajcia: 'vajce,vajcia,vajec,vajca', parky: 'párok,párky,párkov,párka', chlieb: 'krajec chleba,krajce chleba,krajcov chleba,krajca chleba', rozok: 'rožok,rožky,rožkov,rožka',
  tortilla: 'tortilla,tortilly,tortíl,tortilly', knacke: 'knäckebrot,knäckebroty,knäckebrotov,knäckebrotu', mandarinka: 'mandarínka,mandarínky,mandarínok,mandarínky',
  jablko: 'jablko,jablká,jabĺk,jablka', banan: 'banán,banány,banánov,banána', losos: 'filet lososa,filety lososa,filetov lososa,filetu lososa',
};
export const COUNTED = ['parky', 'chlieb', 'rozok', 'tortilla', 'knacke', 'mandarinka'];
const FRUIT = ['jablko', 'banan'];
// Nobody measures these in millilitres, grams are enough.
const COLD = ['uhorka', 'paradajky', 'paprika', 'redkovka', 'uhorky', 'syr', 'maslo', 'sunka', 'orechy', 'semienka', 'hrozno', 'parmezan', 'feta', 'mozzarella', 'olivy', 'mrkva'];

const NF = new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 2 }), PART = { 0.25: 'štvrť', 0.5: 'pol', 0.75: 'tri štvrtiny' };
export const pieces = (n, forms) => PART[n] ? `${PART[n]} ${forms[3]}` : `${NF.format(n)} ${forms[n % 1 ? 3 : n === 1 ? 0 : n < 5 ? 1 : 2]}`;
// "from so many": z 1 vajca, z 2 vajec, z 1,5 vajca
const outOf = (n, forms) => `z ${PART[n] ? PART[n] + ' ' : NF.format(n) + ' '}${forms[n % 1 || n === 1 ? 3 : 2]}`;

// Pieces divided among the portions so that nothing is left over: w are parts of the whole, one for each portion. Whole pieces when there are enough of them.
// A piece more or less matters most to the one who eats the least, so the difference is measured against the portion.
export function deal(total, w, fruit = false) {
  const avg = total / w.length, step = avg >= 2 && total % 1 === 0 ? 1 : fruit && avg < 0.75 ? 0.25 : 0.5, all = Math.round(total / step), least = all >= w.length ? 1 : 0;
  const want = w.map(x => x * all), n = want.map(x => Math.max(least, Math.floor(x + 1e-9)));
  const pick = (ok, by) => n.map((_, i) => i).filter(ok).sort((a, b) => Math.round((by(b) - by(a)) * 1e6) || a - b)[0];
  let sum = n.reduce((a, b) => a + b, 0);
  for (; sum < all; sum++) n[pick(() => true, i => (2 * (want[i] - n[i]) - 1) / want[i])]++;
  for (; sum > all; sum--) n[pick(i => n[i] > least, i => (2 * (n[i] - want[i]) - 1) / want[i])]--;
  return n.map(x => x * step);
}
// How many pieces to shape so that everybody gets whole ones and as close to their part as possible. size: the usual weight of one.
export function shape(raw, size, w) {
  let best = null;
  for (let k = 0.8; k < 1.26; k += 0.025) {
    const n = w.map(x => Math.max(1, Math.round(x * raw / (size * k)))), sum = n.reduce((a, b) => a + b, 0);
    const c = n.reduce((a, x, i) => a + (x / sum - w[i]) ** 2 / w[i], 0) + Math.log(k) ** 2 * 0.05;
    if (!best || c < best.c - 1e-12) best = { c, n, sum };
  }
  return best.n;
}

// scs: results of scale() for every day of the cooking. Returns what is on the plates on the n-th day:
// rows: [{ label, g: [for each person], ml: the same or null, n: pieces or null, forms, dish: a main thing in pieces, of: only says how many are in the food above }],
// named: what is ladled goes after the pieces, with its name; main: [{ g, ml }] for each person, everything that is not in pieces, together; made: [{ label, all, day, each }] pieces to shape; same: the pieces are the same every day.
export function serve(rec, scs, n = 0) {
  const S = serveOf(rec), L = layoutOf(rec), ing = new Map(scs[0].ing), np = scs[0].per.length;
  const w = scs.flatMap(s => s.per.map(p => p.part)), mine = a => a.slice(n * np, (n + 1) * np), part = mine(w);
  const weigh = ids => ids.reduce((a, id) => a + cookedG(rec, id, ing.get(id) || 0), 0), count = id => Math.round((ing.get(id) || 0) / FOODS.get(id).piece * 2) / 2;
  const left = new Set(ing.keys()), rows = [], made = []; let same = true;
  const take = ids => { const l = ids.filter(id => left.has(id)); l.forEach(id => left.delete(id)); return l; };
  const add = (label, ids, x) => { const g = weigh(ids); rows.push({ label, ids, g: part.map(p => g * p), ml: null, n: null, ...x }); };
  const inPieces = (all, forms, g) => { // g: weight of all of them
    const total = all.reduce((a, b) => a + b, 0);
    if (scs.some((_, d) => all.slice(d * np, (d + 1) * np).some((x, i) => x !== all[i]))) same = false;
    return { n: mine(all), forms, g: mine(all).map(x => g * x / total) };
  };
  const bare = (label, ids, kind = '', food = false) => { // something ladled or cut
    if (!ids.length) return;
    const dry = label.endsWith('!'), ml = dry || ids.every(id => COLD.includes(id)) ? 0 : volume(rec, ids.map(id => [id, ing.get(id)]), kind);
    add(dry ? label.slice(0, -1) : label, ids, { food, ...(ml ? { ml: part.map(p => ml * p) } : {}) });
  };
  for (const p of S.parts) {
    const ids = take(p.foods); if (!ids.length) continue;
    if (p.by && count(p.by) >= 1) add(p.label, ids, { ...inPieces(deal(count(p.by), w, FRUIT.includes(p.by)), FORMS[p.by].split(','), weigh(ids)), dish: true });
    else if (p.forms) {
      const raw = ids.reduce((a, id) => a + ing.get(id) * (FOODS.get(id).dept === 'zel' ? FOODS.get(id).cook : 1), 0), all = shape(raw, p.size, w), sum = all.reduce((a, b) => a + b, 0), x = inPieces(all, p.forms, weigh(ids));
      add(p.label, ids, { ...x, dish: true }); made.push({ label: p.label, all: sum, day: x.n.reduce((a, b) => a + b, 0), each: p.coat ? 0 : raw / sum });
    } else bare(p.label, ids, '');
  }
  const sides = [];
  for (const id of [...left]) if ((COUNTED.includes(id) || S.plus.includes(id)) && count(id) >= 1) { left.delete(id); sides.push([id, inPieces(deal(count(id), w, FRUIT.includes(id)), FORMS[id].split(','), weigh([id]))]); }
  const apart = take(L.apart.filter(id => id !== 'citron'));
  const at = rows.findIndex(r => !r.dish), rest = [...left], k = L.kind;
  if (rest.length) { // the rest goes before the other things that are ladled
    const tail = at < 0 ? [] : rows.splice(at); bare(S.rest || (rec.soup ? 'Polievka' : 'Jedlo'), rest, k === '-' || (k === 'p' && rows.length) ? '' : k); rows.push(...tail);
  }
  for (const id of S.of) { const host = rows.find(r => r.ids.includes(id)); if (host && count(id) >= 1) rows.splice(rows.indexOf(host) + 1, 0, { label: `z toho ${FOODS.get(id).name.toLowerCase()}`, ids: [], ml: null, of: true, ...inPieces(deal(count(id), w), FORMS[id].split(','), weigh([id])) }); }
  for (const id of apart) bare(FOODS.get(id).name.replace(/ (\(|mrazené|polotučný|šalátová).*/, ''), [id], '', true);
  for (const [id, x] of sides) add(id === 'chlieb' ? 'Chlieb, krajce' : FOODS.get(id).name, [id], x);
  const loose = rows.filter(r => !r.n), ids = loose.flatMap(r => r.ids), one = loose.length === 1 ? loose[0].ml : null;
  const ml = !loose.some(r => r.ml) || S.rest.endsWith('!') ? 0 : volume(rec, ids.map(id => [id, ing.get(id)]), k === '-' || (k === 'p' && rows.some(r => r.dish)) ? '' : k);
  const named = loose.every(r => r.food) || (k === '-' && sides.some(([id]) => COUNTED.includes(id)));
  return { rows, made, same, named, main: part.map((p, i) => ({ g: weigh(ids) * p, ml: one ? one[i] : ml * p })) };
}

// The portion of the i-th person in one line: „430 g / 430 ml + 1 vajce + 2 krajce chleba“.
export const about = v => v <= 0 ? 0 : v < 50 ? Math.max(5, Math.round(v / 5) * 5) : Math.round(v / 10) * 10;
const size = (g, ml) => `${NF.format(about(g))} g${ml ? ` / ${NF.format(about(ml))} ml` : ''}`;
export function plateText(x, i) {
  const word = r => pieces(r.n[i], r.forms), some = r => r.n && !r.of && r.n[i] > 0, loose = x.rows.filter(r => !r.n), of = x.rows.find(r => r.of && r.n[i] > 0), m = x.main[i];
  const first = x.rows.filter(r => some(r) && (r.dish || x.named || !m.ml)), then = x.rows.filter(r => some(r) && !first.includes(r));
  const t = first.map(word), names = loose.map(r => r.label.toLowerCase()), both = names.join(' a ');
  if (loose.length) t.push((first.length ? (names.length < 3 && both.length < 27 ? both : x.named || !m.ml ? 'ostatné' : 'príloha') + ' ' : '') + size(m.g, m.ml));
  if (of) t[x.rows.some(r => r.dish) ? 0 : t.length - 1] += ` (${outOf(of.n[i], of.forms)})`;
  return [...t, ...then.map(word)].join(' + ');
}
