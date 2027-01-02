// Cooking several meals at once: puts their steps in an order in which everything is ready as soon as possible.
// The steps are those of details.js, here is only how long each of them takes and what it keeps busy. The minutes are our estimate.
import { OVEN } from './appliances.js';

// One line per recipe: id|one entry for every detailed step, divided by spaces. An entry: `-` is nothing to do (said elsewhere), `@` a step shared by many
// recipes (SHARED below), otherwise parts divided by a slash, each of them [chain:][<joins>][on]minutes of work[+minutes of waiting][flags][[sentences]]["Title|more text"]
//   chain: steps without it go one after another, `a:` is a thing of its own that can be made meanwhile (a dip, a side), `A:` the same, but not before what stands in front of it
//   joins: `<a>` only after the chain a is ready, `<>` after all of them; the last step joins all of them anyway
//   on: h a zone of the hob, o the oven, x taking out of the oven (added when it is missing)
//   flags: ~ nothing happens when it waits longer (a stew), ! the next step follows right away (beaten egg whites, a batter), s serving: only when all of it is eaten at once
//   sentences: how many sentences of the step belong to this part, the last one gets the rest
const WORK = new Map(`
kura-plech|- 7 2 3 o1+20/o1+20 x1 a:2 @
kari-cicer|@ 8 @ h2+3 h1 h4 h2+13 h2 @
paprikas|8 h3+5 h1 h3 h2+29~ h4+1 @ @
burrito|7 @ 1 h5 h1+3 h1+7 5s h5s 1s
vyvar|4 h2+13 h1+30~ a:6[1]"Zelenina do vývaru|Teraz ju len priprav, pridáš ju, keď bude vývar variť pol hodiny."/<a>h1+25~"Zelenina do hrnca|Pridaj pripravenú zeleninu." @ 4 h1+3 @ 2s
morka-pseno|a:h2+6[2]"Pšeno"/a:h1+20"Pšeno vrie|Najprv ho prikry, stiahni na stupeň 3 a var 15 minút." 8 h5 h1+6 h2+2 @
morcaci-segedin|8 h2+4 h1 h4+19~ h1+20~ @ h4+1 @
kura-zapekane|- 6 a:h2+10[2]"Voda na cestoviny a brokolicu"/a:h1+8[0]"Vsyp cestoviny|Brokolicu pridaj na posledné 3 minúty."/a:h1"Sceď cestoviny s brokolicou" B:h3+3 h6 1 <>3 o1+20 
fasirky-morka|- 3 4+10 6 o1+12/o1+13 a:h7+10[2]"Zemiaky a mrkva"/a:h1+18[1]"Zemiaky a mrkva vrú"/a:h1"Sceď zemiaky s mrkvou" a:3 @
bolonske|8 h2+4 h5+2 h2 h1+24~ @ @ 1s
chilli|6 @ h4+4 h3 h2+20~ @ @ 1s
gulas|8 h4+6 h5 h1 h3+78~ a:7[1]"Zelenina do guláša|Pridáš ju, keď bude mäso skoro mäkké."/<a>h1+20~"Zelenina do hrnca" 1 @ 2s
gulky-rajcina|5 4 7 h3+5 h2+20~ @ @
plnena-paprika|7 h4+3 h4+1 h3+5 h1+20 h1+10 @
bravcove-zelenina|@ 8 h4 h4+4 h2+9 <>h2 @
musaka|a:h3+10[1]"Zemiaky v šupke"/a:h1+15[1]"Zemiaky vrú"/a:5+5"Olúp a nakrájaj zemiaky" - h10+5 h1+10 b:h6 b:1 <>5 o1+35
losos-plech|- 6[2]/o1+20"Zemiaky do rúry" a:4 <a>o2+15 x1 b:2 @
ryba-rajcina|3 6 h2+7 h2+8 h2+9 @ @
losos-cestoviny|6 @ - h2+3 h4 h2 <>2 @
treska-karfiol|- 3 8 h2+14 3 2 o1+30 @
dal|@ 6 h3+3 h3+18~ h2+2 @ 1s
sosovicovy-privarok|h4+33~ 1 a:h5+3 <a>h2 h2+5 @ @ 1s
falafel|@ 1 5+10 - 7 o1+12/o1+13 @ a:4 a:2 @
quesadilla|6 @ h4+7 1 4s h6s 1s
fazulova|8 @ h3+4 h2+20~ h1+10 2 2 @ 1s
tekvicova-sosovica|7 3 h3+4 h2+22~ 3 a:h3 @ 1s
minestrone|9 @ h3+4 h2+15~ h1+12 @ 1s
hraskova|6 h2+14~ h1+6 3 a:h4+1 @ 2s
sakshuka|7 @ h3+4 h2+9 h2 h1+8 @ 1s
leco|8 h2+3 h2+8 h1+11 h4 @ 1s
frittata|- h5+14 a:h4+2 3 <a>2! o1+25 x1s
karfiolove-placky|h4+14[2]/2+5"Sceď karfiol" - 5+10 6 o1+15/o1+10 @ a:2 @
cuketove-placky|4+10 4 h8 h10 a:2
gnocchi-spenat|- @ h4+3 h1+5 <>2 o1+15 @
krupoto-cvikla|1 6 h4+2 h3+33~ 1 2 @ 1s
pohanka-huby|a:h2+6[1]"Pohánka"/a:1+15"Pohánka vrie" 7 h4+4 h1+5 <>h2 @
bulgur-salat|- 9 o1+15/o1+5/<b>o1+10"Prisyp cícer k zelenine" b:@ - @ <>3 @
tekvica-cestoviny|- 7 o1+30 @ - x3 <>2 @
polenta-huby|h8+6 h3+12 a:h3+6 a:h5 a:1 @ 1s
bryndza-zemiaky|- 5 o1+35 a:4 a:4 1s
brokolicove-fasirky|h3+13[2]/2"Sceď a nasekaj brokolicu" - 5+10 6 o1+15/o1+10 a:@ a:3 @
fazulkovy|@ a:h2+14[1]/a:1"Sceď fazuľky" h5+1 h4 <a>h2+5 @ @
tofu-ryza|@ 2+5 7 2 h3+5 h2+3 h2
gulasova|9 h5+8 h1 h2+75~ a:7[1]"Zelenina do polievky|Teraz ju len nakrájaj, pridáš ju, keď bude mäso skoro mäkké."/<a>h1+20~"Zelenina do hrnca|Pridaj nakrájanú zeleninu a var ju 20 minút na stupni 6." 1 1 @ 1s
kapustnica|9 h2+4 h1 h2+25~ h1+15~ 2 1s
borsc|a:h4+78~ 6 h2+10~ b:6[1]"Zemiaky a kapusta|Pridáš ich, keď bude mäso mäkké."/<ab>h1+11~"Zemiaky a kapusta do hrnca" h2+10~ 2 @ 1s
kokosova|8 @ h2+3 h2+14 2 1s
rybacia|3 6 h2+4 h2+19~ h2+5 @ 1s
paradajkova|6 h2+5 h2+6 h1+18 2 @ 1s
cesnakova|h6+22 a:h5+1 b:2 h2+2 <b>2 @ 1s
karfiolova|8 h3 h3+6 h1+17~ h2+2 2 @ 1s
brokolicova|7 h2+15~ h1+7 3 @ 1s
sosovicova-polievka|9 h3+4 h2+30~ h1+15~ 2 @ 1s
cicerova|7 @ h3+4 h2+15~ h2+9 @ 1s
rezen-rura|- a:@ 5 3 7 o1+10/o1+10 a:3 @ 1s
cina|@ 5 7 h6 h6 h2 1
rizoto-kura|7 h3+5 h2 h4+20 1 @ 1s
sekana|- 6 5 o1+28/o1+27"Pečenie|Polej sekanú šťavou z pekáča a podľa potreby dolej vodu." x1+10 @ @ 2s
rybie-prsty|- 5 a:h7+10[1]"Zemiaky na kašu"/a:h1+15[2]"Zemiaky vrú"/a:h1"Sceď zemiaky s hráškom" 8 o1+8/o1+7 a:3 @ 1s
spenat-oko|@ h4 h2+5 <>h6 @
francuzske|a:h2+10[1]"Zemiaky v šupke"/a:h1+20[1]"Zemiaky vrú"/a:5"Olúp zemiaky" b:h1+7"Vajcia natvrdo"/b:h1+10"Vlož vajcia|Var ich 10 minút."/b:3+2"Olúp vajcia|Schlaď ich v studenej vode a olúp." - <>6 4 2 o1+30
halusky|3 h2+4 @ - a:1 <>2
strapacky|7 h2+4 h2+14~ @ <>h2 1s
zemiakova-polievka|9 h3+4 h2+31~ 2 1 @ 1s
cestoviny-tvaroh|@ h4+3 <>2 1s
ryzovy-nakyp|h3+28 1+10 - 3! 4! 5! o1+35
omeleta|a:h1+6 4 h1 h2+7 <>1 @ 1s
tortilly-sunka|5 4 h5 1s
chleby-sunka|- 3 4 o1+8 x2s
ryza-vajce|@ 6 h2+3 h3 <>h2 1
krupicova|h1+7 h2 h3 1s
gnocchi-hrasok|h1+12 h3 a:h3 <>h2 1s
kuskus-cicer|@ 7 @ <>2 1s
cestoviny-mozzarella|@ h4 h1+10 <>2 @ 1s
kura-hrasok|@ 6 h5+4 h2+3 <>2 @
losos-kuskus|@ 4 2 h1+4[2]/h1+4"Otoč lososa" 1 @ 1s
sosovicova-rychla|4 h2+2 h2+19~ 3 @ 1s
miesane-vajicka|4 h2+3 h4 - @ 1s
volske-oka|h2+2 h1 h4 - @ 1s
hemendex|h3 h2+3 1 1s
prazenica-huby|5 h4+7 h4 @ 1s
omeleta-sunka|3 h2+5 1 1s
chlieb-vajce|2 3 h10 @ 1s
varene-vajicka|h1+16 1+4 3 3s
palacinky|4 1+5 h2 h16 3s
kefirove-lievance|3 3 h14 a:h1+3 1s
kakaova-kasa|h2+3 h3+2 1s
tvaroh-vlocky|3 a:h3 <>3 1s
sunkova-natierka|4 4 1s
bryndzova-natierka|1+10 3 4 1s
chlieb-syr|2 3 1s
ovsena-noc|4 4 1 -
pecena-kasa|- 5 2 o1+35 x1
vajecne-muffiny|- 2 7 3! o1+20 x1
tvarohova-natierka|1 4 3 @ 1s
hummus-chlieb|@ 4 1 @ 2s
fazulova-natierka|@ 3 3 1 @ 2s
vajickova-natierka|@ <>3 3 @ 1s
livance|2 3+5 h12 a:h1+3 1s
ryzova-kasa|h2+9 h3+25 1 2s
chia-puding|4+10 1 1 3
krupicovy-nakyp|h5+10 - 3! 4! 5! o1+40
granola|- 4 o1+8/o1+8/o1+7 x1 2s
psenova-kasa|2 h4+22 1 a:h6 1s
sosovicova-natierka|h2+16 a:h5+3 <>3 @ 1s
spenatove-lievance|2 3+5 h13 1s
syr-omeleta|3 - 4 3+10 o1+30 x1
jablkovy-kolac|- 8 6! 2! o1+35 x1
bublanina|- 5! 3! 2! o1+30
krupicovy-puding|h2+6 h4 2 a:h1+3
tvaroh-napoj|2 2 1s
mandarinky-orechy|4 1
rozok-syr|2 2 1s
sunkove-rolky|3 3 4 -
bananovy-chlieb|- 2! 3! 3! o1+45 x1
jogurt-ovocie|2 2 1s
jablko-arasidove|3 1 1
tvaroh-kakao|3 1s
zelenina-dip|6 3 a:h2+11 1s
ovsene-kolaciky|- 3+5 5 o1+16 x1
cottage-knacke|2 3
pecene-jablka|- 4 4 o1+25 x1s
mrkvove-muffiny|- 6 4! 3! o1+21
syr-hrozno|3 1 1 -
ovocny-salat|7 1 1s
cuketove-muffiny|- 4 5! 3! o1+24
hummus-mrkva|@ 4 a:h4+12 @ 1s
gulky-vlocky|1+10 3 9 1+15
hruska-tvaroh|2 2 1s
kefir-banan|3 1s
cviklova-babovka|h2+60~ - 7 4! 3! o1+40
domaci-chlieb|3+3 4 9 1+45 8 1+60 - 2 o1+32 x2
`.trim().split('\n').map(l => { const i = l.indexOf('|'); return [l.slice(0, i), l.slice(i + 1).trim()]; }));

// Steps that many recipes share, by their title: which parts they have; `side` is a thing of its own.
const SHARED = {
  'Uvar ryžu': { side: true, parts: 'h2+5[1]"Daj variť ryžu|Zapni stupeň 14."/h1+20"Ryža vrie"' },
  'Uvar cestoviny': { side: true, parts: 'h2+10[2]"Voda na cestoviny"/h1+8[3]"Vsyp cestoviny"/h1"Sceď cestoviny"' },
  'Uvar gnocchi': { side: true, parts: 'h1+9[1]"Voda na gnocchi"/h4"Uvar gnocchi"' },
  'Uvar zemiaky': { side: true, parts: 'h7+10[2]"Zemiaky|Zapni stupeň 14."/h1+16[1]"Zemiaky vrú"/h1"Sceď zemiaky"' },
  'Uvar zemiaky v šupke': { side: true, parts: 'h2+10[1]"Zemiaky v šupke|Zapni stupeň 14."/h1+22[1]"Zemiaky vrú"/4"Olúp zemiaky"' },
  'Uvar vajcia natvrdo': { side: true, parts: 'h1+7[1]"Voda na vajcia"/h1+10[1]"Vlož vajcia"/1+5"Schlaď vajcia"/2"Olúp vajcia|Keď vychladnú, olúp ich."' },
  'Priprav kuskus': { side: true, parts: '2+5[1]"Zalej kuskus"/1"Prehrab kuskus"' },
  'Priprav bulgur': { side: true, parts: '2+15[1]"Zalej bulgur"/1"Prehrab bulgur"' },
  'Detská porcia a soľ': { join: true, parts: '1' },
};
const CAN = { parts: '1' }; // „Cícer z konzervy“

// What is baked spread on a tray fills two trays when there is a lot of it, the rest goes into one dish. What can share the oven: only salty with salty and sweet with sweet.
const TRAY = new Set('kura-plech losos-plech fasirky-morka falafel karfiolove-placky brokolicove-fasirky bulgur-salat rezen-rura rybie-prsty bryndza-zemiaky ovsene-kolaciky granola chleby-sunka mrkvove-muffiny cuketove-muffiny vajecne-muffiny domaci-chlieb'.split(' '));
const SWEET = new Set('ryzovy-nakyp pecena-kasa krupicovy-nakyp jablkovy-kolac bublanina ovsene-kolaciky mrkvove-muffiny pecene-jablka bananovy-chlieb cviklova-babovka granola'.split(' '));
// The air fryer instead of the oven: [minutes, how many pieces fit at once in both drawers]. Muffins and cutlets are in the manual, the rest is our estimate.
const FRYER = { 'fasirky-morka': [14, 10], falafel: [12, 16], 'karfiolove-placky': [15, 10], 'brokolicove-fasirky': [15, 10], 'rezen-rura': [12, 6], 'rybie-prsty': [10, 14], 'vajecne-muffiny': [16, 10], 'mrkvove-muffiny': [16, 10], 'cuketove-muffiny': [16, 10], 'ovsene-kolaciky': [10, 12] };
export const HOB = 4, PREHEAT = 12, RESET = 8; // zones; minutes until the oven is hot, until it gets to another temperature

const ENTRY = /^(?:([a-zA-Z]):)?(?:<([a-z]*)>)?([hox]?)(\d+)(?:\+(\d+))?([~!s]*)(?:\[(\d+)\])?(?:"([^"]*)")?$/;
const entries = line => line.match(/(?:"[^"]*"|[^\s"])+/g) || [];
const pieces = entry => entry.match(/(?:"[^"]*"|[^/"])+/g) || [];
const sentences = text => text.replace(/([.!?]) (?=\u0001?[A-ZÁČĎÉÍĽŇÓŠŤÚÝŽ])/g, '$1\n').split('\n');
export const workIds = () => [...WORK.keys()];
export const workOf = id => entries(WORK.get(id) || '');

// More food means more cutting, but not twice as much for twice as much food.
const longer = (a, k) => a < 3 ? a : Math.max(1, Math.round(a * (1 + 0.35 * (Math.min(3, k) - 1))));

// The steps of one meal: [{ t: title, x: text, a: work, w: waiting after it, on, pre: [[index, how long it may wait at most]], chain }].
// meal: { rec, steps: [[title, text]], k: how many times the basic amount, now: all of it is eaten at once, rice: false when it is cooked on another day, box: text of the last step, pieces }
export function tasks(meal, fry = false) {
  const { rec, steps = [], k = 1, now = true, box = '' } = meal, out = [], last = new Map(), line = WORK.has(rec.id) && workOf(rec.id), fryer = fry && FRYER[rec.id], later = [];
  const slack = (p, c) => p.soon ? 2 : p.on === 'o' || p.on === 'f' ? 2 : p.on === 'h' ? (p.loose ? 20 : p.w ? 2 : c.on === 'h' ? 1 : 4) : p.w >= 30 ? 20 : Infinity;
  const push = (x, chain, joins) => {
    const side = chain.toLowerCase(), pre = [], from = last.has(side) ? side : chain !== side ? '' : null;
    if (chain === '' && last.has('')) pre.push([last.get(''), slack(out[last.get('')], x)]);
    else if (chain && from !== null && last.has(from)) pre.push([last.get(from), from ? slack(out[last.get(from)], x) : Infinity]);
    for (const c of joins) if (c !== side && last.has(c)) { const p = out[last.get(c)]; pre.push([last.get(c), p.on === 'h' && p.w && !p.loose ? 4 : Infinity]); last.delete(c); }
    out.push({ ...x, chain: side, pre }); last.set(side, out.length - 1);
  };
  const open = () => [...last.keys()].filter(c => c);
  const takeOut = () => { const p = out[last.get('')]; if (p && (p.on === 'o' || p.on === 'f')) push({ t: p.on === 'o' ? 'Vyber z rúry' : 'Vyber z fritézy', x: 'Skontroluj, či je to hotové, a vyber to.', a: 1, w: 0, on: '', out: true }, '', []); };
  if (!line) { // own recipes have only the whole time
    const act = Math.min(rec.act || rec.total || 20, rec.total || 20);
    push({ t: 'Uvar podľa receptu', x: (rec.steps || []).join(' ') || 'Postup je v recepte.', a: act, w: Math.max(0, (rec.total || act) - act), on: '' }, '', []);
  } else line.forEach((entry, i) => {
    if (entry === '-' || !steps[i]) return;
    const [title, text] = steps[i], m = entry.match(/^(?:([a-z]):)?@$/), sh = m && (SHARED[title] || CAN);
    if (title === 'Uvar ryžu' && meal.rice === false) return;
    const chain0 = m ? m[1] || (sh.side ? `_${i}` : '') : null, left = sentences(text);
    pieces(m ? sh.parts : entry).forEach((part, n) => {
      const [, ch = '', joins, on, a, w = 0, flags, count, words = ''] = part.match(ENTRY), chain = m ? chain0 : ch;
      const [name, more = ''] = words.split('|');
      if (flags.includes('s') && !now) { if (title !== 'Podávanie' && title !== 'Ráno') later.push(title.toLowerCase()); return; }
      const own = left.splice(0, count ? +count : left.length).join(' ');
      const x = { t: name || title, x: [own, more].filter(Boolean).join(' ') || (on === 'o' ? 'V polovici otvor rúru, otoč to alebo premiešaj a vráť späť.' : ''), a: longer(+a, k), w: +w, on: on === 'x' ? '' : on, loose: flags.includes('~'), soon: flags.includes('!'), out: on === 'x' };
      if (fryer && on === 'o') { // baked in the air fryer, in rounds
        if (out.some(y => y.on === 'f')) return;
        const rounds = Math.ceil((meal.pieces || 1) / fryer[1]);
        for (let q = 0; q < rounds; q++) push({ t: `Do fritézy${rounds > 1 ? `, ${q + 1}. dávka z ${rounds}` : ''}`, x: meal.fry || '', a: 2, w: fryer[0], on: 'f' }, '', []);
        return;
      }
      if (chain === '' && on !== 'o' && !x.out) takeOut();
      push(x, chain, m ? (sh.join ? open() : []) : joins === undefined ? [] : joins === '' ? open() : [...joins]);
    });
  });
  takeOut();
  if (box) push({ t: 'Do krabičiek', x: box, a: 3, w: 0, on: '' }, '', open());
  else if (open().length && out.length) { const end = last.get(''); if (end !== undefined) for (const c of open()) if (last.get(c) < end && !reaches(out, end, last.get(c))) out[end].pre.push([last.get(c), Infinity]); }
  if (later.length && out.length) out[out.length - 1].x += ` Až pred jedlom ostáva: ${later.join(', ')}.`;
  return out;
}
const reaches = (l, from, to) => from === to || l[from].pre.some(([i]) => reaches(l, i, to));

/* ---------- the order of work ---------- */
// One or two people have hands for one step each; the hob has four zones; the oven takes two dishes when they need nearly the same temperature.
// Steps of one pot that follow closely make a run, runs are placed one by one at the earliest minute where everything fits. Many orders are tried, the quickest stays.
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const share = (a, b) => Math.abs(a.t - b.t) <= 10 && a.sweet === b.sweet && a.size + b.size <= 2;

function build(meals, fry) { // all steps of all meals in one list
  const l = [];
  meals.forEach((m, i) => { const at = l.length; for (const x of tasks(m, fry.has(i))) l.push({ ...x, m: i, pre: x.pre.map(([p, s]) => [p + at, s]) }); });
  const runs = [], of = [];
  l.forEach((x, i) => {
    const own = x.pre.find(([p, s]) => s !== Infinity && l[p].chain === x.chain && l[p].m === x.m);
    if (own) { of[i] = of[own[0]]; runs[of[i]].push(i); } else { of[i] = runs.length; runs.push([i]); }
  });
  const need = runs.map(r => new Set(r.flatMap(i => l[i].pre.map(([p]) => of[p])).filter(q => q !== of[r[0]])));
  const next = l.map(() => []); l.forEach((x, i) => x.pre.forEach(([p]) => next[p].push(i)));
  const tail = []; for (let i = l.length - 1; i >= 0; i--) tail[i] = l[i].a + l[i].w + Math.max(0, ...next[i].map(j => tail[j]));
  return { l, runs, need, next, tail: runs.map(r => tail[r[0]]) };
}

function place({ l, runs, need, next }, keys, meals, cooks) {
  const start = [], hands = [], hob = [], ovens = [], fryers = [], done = new Set(), held = [];
  const used = (arr, a, z, max) => { for (let t = a; t < z; t++) if ((arr[t] || 0) >= max) return true; return false; }, fill = (arr, a, z, v = 1) => { for (let t = a; t < z; t++) arr[t] = (arr[t] || 0) + v; };
  for (let n = 0; n < runs.length; n++) {
    let r = -1; for (let q = 0; q < runs.length; q++) if (!done.has(q) && [...need[q]].every(x => done.has(x)) && (r < 0 || keys[q] > keys[r])) r = q;
    done.add(r); const run = runs[r], inRun = new Set(run);
    const ready = run.map(i => Math.max(0, ...l[i].pre.filter(([p]) => !inRun.has(p)).map(([p]) => start[p] + l[p].a + l[p].w)));
    for (let t = ready[0]; ; t++) {
      const s = []; let ok = true;
      for (let j = 0; j < run.length && ok; j++) {
        const x = l[run[j]], p = j && l[run[j - 1]], from = j ? s[j - 1] + p.a + p.w : t, to = j ? from + x.pre.find(([q]) => q === run[j - 1])[1] : t;
        let at = Math.max(from, ready[j]); while (at <= to && used(hands, at, at + x.a, cooks)) at++;
        if (at > to) ok = false; else s.push(at);
      }
      if (!ok) continue;
      // what is held: a zone until the next step in the same pot, the oven and the fryer until the food is out
      const pots = [], bake = [], fries = [];
      run.forEach((i, j) => {
        const x = l[i], e = s[j] + x.a + x.w, nx = run[j + 1], z = nx !== undefined ? s[j + 1] : e;
        if (x.on === 'h') pots.push([s[j], Math.max(e, nx !== undefined && l[nx].on === 'h' ? z : e)]);
        if (x.on === 'f') fries.push([s[j], z]);
        if (x.on === 'o') { const b = bake[bake.length - 1]; if (b && b.j === j - 1) { b.e = z; b.j = j; } else bake.push({ s: s[j], e: z, j, i }); }
      });
      if (pots.some(([a, z]) => used(hob, a, z, HOB)) || fries.some(([a, z]) => fryers.some(([b, y]) => a < y && b < z))) continue;
      for (const b of bake) {
        const m = meals[l[b.i].m], o = OVEN.get(m.rec.id); Object.assign(b, { t: o.t, shelf: o.shelf, size: TRAY.has(m.rec.id) && (m.k || 1) > 1.4 ? 2 : 1, sweet: SWEET.has(m.rec.id) });
        if (b.s < PREHEAT) ok = false;
        const over = ovens.filter(c => b.s < c.e && c.s < b.e); if (over.length > 1 || over.some(c => !share(b, c))) ok = false;
        if (ovens.some(c => !over.includes(c) && Math.abs(c.t - b.t) > 10 && (b.s >= c.e ? b.s - c.e : c.s - b.e) < RESET)) ok = false;
      }
      if (!ok) continue;
      run.forEach((i, j) => { start[i] = s[j]; fill(hands, s[j], s[j] + l[i].a); }); pots.forEach(([a, z]) => fill(hob, a, z)); held[r] = pots; ovens.push(...bake); fryers.push(...fries);
      break;
    }
  }
  // Pasta, rice and the like would only get cold: when nothing waits for them yet, they start later.
  for (const r of [...runs.keys()].sort((a, b) => start[runs[b][0]] - start[runs[a][0]])) {
    const run = runs[r], z = run[run.length - 1]; if (!l[z].chain || run.some(i => l[i].on === 'o' || l[i].on === 'f')) continue;
    const room = Math.min(...run.flatMap(i => next[i].filter(j => !run.includes(j)).map(j => start[j] - start[i] - l[i].a - l[i].w))); if (!(room > (run.some(i => l[i].w) ? 5 : 20) && room < Infinity)) continue;
    const all = v => { run.forEach(i => fill(hands, start[i], start[i] + l[i].a, v)); held[r].forEach(([a, e]) => fill(hob, a, e, v)); };
    all(-1);
    for (let by = room - 2; by > 0; by--) if (!run.some(i => used(hands, start[i] + by, start[i] + by + l[i].a, cooks)) && !held[r].some(([a, e]) => used(hob, a + by, e + by, HOB))) { run.forEach(i => { start[i] += by; }); held[r] = held[r].map(([a, e]) => [a + by, e + by]); break; }
    all(1);
  }
  // Minutes in which nothing happens at all are cut out.
  const busy = []; l.forEach((x, i) => fill(busy, start[i], start[i] + x.a + x.w)); ovens.forEach(b => fill(busy, b.s - PREHEAT, b.s));
  const cut = [0]; for (let t = 0; t < busy.length; t++) cut[t + 1] = cut[t] + (busy[t] ? 0 : 1);
  start.forEach((t, i) => { start[i] = t - cut[t]; }); ovens.forEach(b => { b.s -= cut[b.s]; b.e -= cut[b.e]; });
  let end = 0, c = 0;
  l.forEach((x, i) => { end = Math.max(end, start[i] + x.a + x.w); for (const [p, s] of x.pre) { const idle = start[i] - start[p] - l[p].a - l[p].w; c += idle * 0.02 + Math.max(0, idle - 25) * 0.05 + (s !== Infinity ? Math.max(0, idle - s) : 0); } });
  const order = l.map((_, i) => i).sort((a, b) => start[a] - start[b]); for (let i = 1; i < order.length; i++) if (l[order[i]].m !== l[order[i - 1]].m) c += 0.04;
  return { start, end, cost: end + c, ovens };
}

const rank = l => l.map(k => l.filter(q => q < k).length);
function search(set, meals, cooks, tries, rnd, known = []) {
  const d = set; let best = null, keys = null;
  const least = Math.max(Math.ceil(d.l.reduce((a, x) => a + x.a, 0) / cooks), ...d.tail);
  for (let n = 0; n < tries; n++) {
    const k = !n ? d.tail : n <= known.length ? known[n - 1] : n < tries / 2 ? d.tail.map(t => t * (1 - 0.8 * rnd())) : rank(keys).map(t => rnd() < 2.5 / keys.length ? t + (rnd() - 0.5) * keys.length * (rnd() < 0.3 ? 2 : 0.7) : t), x = place(d, k, meals, cooks);
    if (!best || x.cost < best.cost) { best = x; keys = k; }
    if (best.end <= least && n > tries / 4) break;
  }
  for (let n = 0; n < 4; n++) { const k = d.runs.map(r => -best.start[r[0]]), x = place(d, k, meals, cooks); if (x.cost < best.cost) { best = x; keys = k; } else break; } // closes the gaps
  return { ...best, keys };
}

// The whole plan: { items: [{ m, t, x, a, w, on, out, who, s: minute it starts, pre: [[index, minutes after it]] }], end, apart: how long it would take one after another }
// meals: see tasks(); cooks: 1 or 2. It comes out the same every time.
export function schedule(meals, { cooks = 1, tries = meals.length > 5 ? 300 : 600, seed = 7 } = {}) {
  const baked = meals.map((m, i) => i).filter(i => OVEN.has(meals[i].rec.id)), swap = baked.length > 1 ? baked.filter(i => FRYER[meals[i].rec.id] && meals[i].fry && meals[i].pieces && meals[i].pieces <= 2 * FRYER[meals[i].rec.id][1]) : [];
  // First each meal by itself. One after another in any order is where the search starts, so it never ends worse than that.
  const alone = meals.map(m => { const s = build([m], new Set()); return s.l.length ? { s, x: search(s, [m], 1, 40, seeded(seed)) } : null; }), apart = alone.reduce((a, o) => a + (o ? o.x.end : 0), 0);
  let best = null, d = null;
  for (const fry of [new Set(), ...swap.map(i => new Set([i]))]) {
    const set = build(meals, fry), one = fry.size ? [] : alone.flatMap(o => o ? o.x.keys.map(k => o.x.keys.filter(q => q > k).length) : []); // in which order its runs were placed
    const known = fry.size || meals.length < 2 ? [] : meals.map((_, n) => set.runs.map((r, i) => -one[i] - 1000 * ((set.l[r[0]].m + n) % meals.length)));
    const x = set.l.length ? search(set, meals, cooks, tries, seeded(seed), known) : { start: [], end: 0, cost: 0, ovens: [] }; x.cost += fry.size * 3;
    if (!best || x.cost < best.cost) { best = x; d = set; }
  }
  const items = d.l.map((x, i) => ({ ...x, s: best.start[i], pre: x.pre.map(([p]) => [p, d.l[p].a + d.l[p].w]) }));
  heat(items, best.ovens, meals);
  // A switch is pressed between two steps, not in the middle of one.
  for (const h of items.filter(x => x.heat)) { const on = items.filter(x => x.a && x.s < h.s && h.s < x.s + x.a); if (on.length >= cooks) { const at = Math.max(...on.map(x => x.s)); if (h.w === PREHEAT || at >= h.s) h.s = at; } }
  const order = items.map((_, i) => i).sort((a, b) => items[a].s - items[b].s || items[a].a - items[b].a || a - b), at = new Map(order.map((i, n) => [i, n]));
  const list = order.map(i => ({ ...items[i], pre: items[i].pre.map(([p, w]) => [at.get(p), w]) }));
  const free = [0, 0], had = [-1, -1];
  for (const x of list) {
    const can = Array.from({ length: cooks }, (_, c) => c).filter(c => free[c] <= x.s), c = can.find(q => had[q] === x.m) ?? can.sort((a, b) => free[a] - free[b])[0] ?? 0;
    x.who = c; if (x.a) { free[c] = x.s + x.a; had[c] = x.m; }
  }
  return { items: list.map(({ chain, soon, ...x }) => x), end: best.end, apart };
}

// Switching the oven on, to another temperature and off.
function heat(items, ovens, meals) {
  const l = [...ovens].sort((a, b) => a.s - b.s), groups = [];
  for (const b of l) { const g = groups[groups.length - 1]; if (g && g.some(c => b.s < c.e)) g.push(b); else groups.push([b]); }
  let before = null;
  for (const g of groups) {
    const t = Math.max(...g.map(b => b.t)), s = g[0].s, two = g.length > 1, trays = !two && g[0].size > 1, last = before && Math.max(...before.map(b => b.e)), now = two ? t - 20 : t, was = before && before.now;
    g.now = now;
    const cold = !before || s - last > 25, text = two ? `Zvoľ Vykurovanie s ventilátorom a nastav ${now} °C, budú sa v nej piecť dve jedlá naraz: ${g.map(b => meals[b.m ?? items[b.i].m].rec.name).join(' a ')}. Jedno daj nižšie, druhé vyššie a v polovici ich vymeň.`
      : `Zvoľ Tradičné a nastav ${t} °C, výška ${g[0].shelf}.${trays ? ` Keď to vyjde na dva plechy naraz, zvoľ Vykurovanie s ventilátorom a ${t - 20} °C a v polovici ich vymeň.` : ''}`;
    if (cold || was !== now || two) {
      const i = items.length; items.push({ m: items[g[0].i].m, t: cold ? 'Zapni rúru' : 'Prestav rúru', x: text + (cold ? ' Jedlo vlož, až keď zapípa.' : ''), a: 0, w: cold ? PREHEAT : Math.min(RESET, s - last), on: '', heat: true, pre: [], s: cold ? s - PREHEAT : last });
      const w = items[i].w; for (const b of g) items[b.i].pre.push([i, w]);
      if (!cold) for (const b of before) items[i].pre.push([b.i, b.e - b.s]);
    }
    else if (before) for (const b of g) for (const c of before) items[b.i].pre.push([c.i, c.e - c.s]);
    if (two) for (const b of g) items[b.i].x += ` Pečú sa dve jedlá naraz, rúra preto ostáva na ${now} °C s ventilátorom. Môže to trvať o pár minút dlhšie, pred vybratím to skontroluj.`;
    before = g;
  }
  const end = l.length && l.reduce((a, b) => b.e > a.e ? b : a), y = end && items.find(x => x.out && x.m === items[end.i].m); if (y) y.x += ' Rúru potom vypni.';
}

/* ---------- while cooking ---------- */
// Food that is ready in the oven or on the hob does not wait for anybody: these steps go before all others when they are late.
export function urgent(items, done, now) {
  const over = x => Math.max(...x.pre.map(([p, w]) => { const y = items[p], most = y.on === 'o' || y.on === 'f' ? 2 : y.on === 'h' && !y.loose ? 4 : Infinity; return y.w ? now - (done[p] - y.a + w) - most : -Infinity; }), -Infinity);
  return items.map((x, i) => i).filter(i => !(i in done) && items[i].a && items[i].pre.every(([p, w]) => p in done && done[p] - items[p].a + w <= now) && over(items[i]) > 0).sort((a, b) => over(items[b]) - over(items[a]));
}
// What the clock says: the order stays, the times follow what is really done. done: { index: minute when it was finished }, now: minutes from the start.
// Returns the minute each step starts. A step that was finished starts at its end less its length.
export function retime(items, done, now) {
  const end = [], s = [], free = [0, 0], late = urgent(items, done, now), rest = items.map((_, i) => i).filter(i => !(i in done) && !late.includes(i)), first = rest[0];
  if (!rest.length && !late.length) return items.map((x, i) => done[i] - x.a);
  const after = i => Math.max(0, ...items[i].pre.map(([p, w]) => (p in done ? done[p] - items[p].a : s[p]) + w));
  for (const [i, x] of items.entries()) if (i in done) { s[i] = done[i] - x.a; end[i] = done[i]; }
  let ahead = 0;
  for (const i of [...late, ...rest]) {
    const x = items[i], soon = Math.max(after(i), x.a ? free[x.who] : 0, now);
    if (i === first) ahead = Math.min(0, soon - x.s);
    s[i] = Math.max(soon, x.s + (late.includes(i) ? -Infinity : ahead)); end[i] = s[i] + x.a; if (x.a) free[x.who] = end[i];
  }
  return s;
}
// What cooks or bakes by itself right now: [{ i, until }], the one that ends first goes first.
export function running(items, done, now) {
  return items.map((x, i) => ({ i, until: (done[i] ?? 0) + x.w })).filter(({ i }) => i in done && items[i].w && !items.some((y, j) => j in done && y.pre.some(([p]) => p === i))).sort((a, b) => a.until - b.until);
}
// The next step for each cook: what is late on the heat, otherwise the first one that is not done.
export function current(items, done, cooks, now = 0) {
  const late = urgent(items, done, now);
  return Array.from({ length: cooks }, (_, c) => late.find(i => items[i].who === c) ?? items.findIndex((x, i) => !(i in done) && x.who === c)).filter(i => i >= 0);
}
