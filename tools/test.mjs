// Checks the recipes and the logic of Jedálniček. Run: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FOODS } from '../foods.js';
import { SHOP } from '../kaufland.js';
import { RECIPES } from '../recipes.js';
import { detail, detailIds, WORDS } from '../details.js';
import * as A from '../appliances.js';
import { SIZES, fit, hasLayout, layoutOf, readSizes } from '../boxes.js';
import { deal, pieces, plateText, serveIds, serveOf, shape } from '../portions.js';
import { PRICES, cost, readEuro, total } from '../prices.js';
import * as P from '../plan.js';
import { MORE, ROWS, daily } from '../nutrients.js';
import { photoIds, photoOf } from '../photos.js';
import * as Work from '../work.js';
import { BREAD, dough } from '../bread.js';
import { readFileSync, readdirSync } from 'node:fs';
import { access, dayMap, news, readKey, send, tryKey } from '../push.js';

const people = [
  { name: 'Žena', sex: 'f', kg: 70, cm: 168, age: 30, act: 1.4, goal: 1 },
  { name: 'Muž', sex: 'm', kg: 90, cm: 182, age: 35, act: 1.4, goal: 1 },
  { name: 'Dieťa', sex: 'd', age: '2' },
].map(p => ({ ...p, kcal: P.target(p) }));
const byId = new Map(RECIPES.map(r => [r.id, r]));
const seeded = s => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const from = '2027-01-04', to = '2027-01-10';
const days = (a, n) => Array.from({ length: n }, (_, i) => P.addDays(a, i));
const gen = (o = {}) => P.plan({ from, to, batches: [], recipes: RECIPES, people, rnd: seeded(7), ...o });

test('foods: calories agree with protein, carbs and fat', () => {
  for (const o of FOODS.values()) {
    if (['citron', 'chia', 'drozdie'].includes(o.id)) continue; // mostly acids or fibre
    assert.ok(Math.abs(4 * o.p + 4 * o.c + 9 * o.f - o.kcal) <= Math.max(12, o.kcal * 0.1), o.id);
  }
});

test('nutrition values: every food has all of them and they fit together', () => {
  assert.deepEqual([...MORE.keys(), BREAD.food].sort(), [...FOODS.keys()].sort()); // bread is counted from what it is baked from
  for (const f of FOODS.values()) {
    for (const { k } of ROWS) if (k !== 'kj') assert.ok(Number.isFinite(f[k]) && f[k] >= 0, `${f.id}: ${k} ${f[k]}`);
    assert.ok(f.sat <= f.f + 0.05, `${f.id}: saturated ${f.sat} of ${f.f} g fat`);
    assert.ok(f.sug <= f.c + 0.05, `${f.id}: sugars ${f.sug} of ${f.c} g carbs`);
    assert.ok(f.p + f.c + f.f + f.fib + f.salt <= 101.5, `${f.id}: over 100 g in 100 g`);
    const e = 4 * f.p + 4 * f.c + 9 * f.f + 2 * f.fib;
    assert.ok(Math.abs(e - f.kcal) <= Math.max(11, f.kcal * 0.1), `${f.id}: ${f.kcal} kcal, with fibre ${Math.round(e)}`);
  }
});

test('nutrition values: portions add up to the whole, a day to its meals', () => {
  const r = id => RECIPES.find(x => x.id === id), pp = [{ kcal: 2400 }, { kcal: 2600 }, { kcal: 1100 }];
  const scs = [P.scale(r('gulas'), 'O', 3, pp), P.scale(r('ovsena-noc'), 'R', 2, pp)], v = scs.map(s => P.values(s.ing));
  const day = P.dayValues(scs, [{ who: 1, kcal: 120, p: 23 }], 3), none = P.dayValues(scs, [], 3);
  assert.ok(Math.abs(v[0].kcal - scs[0].total.kcal) < 1e-6 && Math.abs(v[0].p - scs[0].total.p) < 1e-6);
  for (const { k } of ROWS) {
    const sum = none.reduce((a, t) => a + t[k], 0), want = v[0][k] / 3 + v[1][k] / 2;
    assert.ok(Math.abs(sum - want) < 1e-6 * (1 + want), `${k}: ${sum} and ${want}`);
    if (!['kcal', 'kj', 'p'].includes(k)) assert.equal(day[1][k], none[1][k], k);
  }
  assert.ok(Math.abs(day[1].kcal - none[1].kcal - 120) < 1e-6 && Math.abs(day[1].p - none[1].p - 23) < 1e-6 && day[0].kcal === none[0].kcal);
  assert.ok(Math.abs(day[1].kj - day[1].kcal * 4.184) < 1e-6);
});

test('nutrition values: what a day should hold', () => {
  const f = { sex: 'f', kg: 70 }, w = daily(f, 2000), m = daily({ ...f, milk: 400 }, 2400), x = daily({ ...f, milk: 500 }, 2500), d = daily({ sex: 'd', age: '2' }, 1100);
  assert.deepEqual([w.ca, w.fe, w.vc, w.fib, w.salt], [[950], [16], [95], [25], [null, 5]]);
  assert.deepEqual([m.vc, m.a, m.fol, m.b12], [[155], [1300], [500], [5]]);
  assert.ok(Math.abs(w.p[0] - 58.1) < 0.01 && Math.abs(m.p[0] - 71.1) < 0.01 && Math.abs(x.p[0] - 77.1) < 0.01);
  assert.deepEqual([d.ca, d.fib, d.sat, d.p], [[450], [10], undefined, [12]]);
  assert.equal(daily({ sex: 'm', custom: 2000 }, 2000).p, undefined); // weight not known
  for (const t of [w, m, x, d]) for (const { k, micro } of ROWS) if (micro) assert.ok(t[k][0] > 0, k);
});

test('recipes are complete', () => {
  assert.equal(byId.size, RECIPES.length);
  for (const r of RECIPES) {
    for (const [f, g] of r.ing) assert.ok(FOODS.has(f) && g > 0, `${r.id}: ${f}`);
    assert.ok(r.keep === 2 || r.keep === 3 || (r.keep === 1 && /^[VR]$/.test(r.slots) && r.total <= P.QUICK), r.id);
    assert.ok(r.steps.length >= 2 && r.store && r.kid && r.total >= r.act, r.id);
    const k = P.nutr(r.ing).kcal / 4, [lo, hi] = /[OV]/.test(r.slots) ? [420, 760] : r.slots === 'R' ? [380, 580] : [150, 270];
    assert.ok(k >= lo && k <= hi, `${r.id}: ${k}`);
    assert.ok(!(r.side === 'ryza' && r.keep === 3 && !/čerstvú/.test(r.store)), `${r.id}: rice must be cooked fresh`);
  }
});

test('no tuna or other canned fish', () => {
  for (const r of RECIPES) assert.ok(!/tuniak|sardin|makrel|ančovi|šprot/i.test(JSON.stringify(r)), r.id);
  assert.ok(![...FOODS.keys()].includes('tuniak'));
});

test('Kaufland products: known foods, sane packs, understood when typed into Zásoby', () => {
  for (const [id, { name, brand, pack, label }] of SHOP) {
    const o = FOODS.get(id); assert.ok(o, id);
    assert.ok(name && !/,\s|;/.test(name) && pack >= 0 && label >= pack, id);
    if (o.unit === 'konzerva') assert.equal(o.piece, pack, id);
    const r = P.parseFoods(`${brand} ${name} 300 g`);
    assert.deepEqual(r, { foods: [[id, 300]], spices: [], unknown: [] }, name);
  }
});

test('targets', () => {
  assert.equal(people[0].kcal, 2010); assert.equal(people[1].kcal, 2610); assert.equal(people[2].kcal, 1100);
  assert.ok(P.target({ sex: 'f', kg: 50, cm: 150, age: 60, act: 1.4, goal: 0.5 }) >= P.bmr({ sex: 'f', kg: 50, cm: 150, age: 60 }) - 5);
  assert.equal(P.target({ sex: 'f', custom: 1800 }), 1800);
  const f = { sex: 'f', kg: 70, cm: 168, age: 30, act: 1.4, goal: 1 };
  for (const [kcal] of P.MILK) assert.equal(P.target({ ...f, milk: kcal }), 2010 + kcal);
  assert.equal(P.target({ ...f, goal: 0.85, milk: 400 }), 2110);
  assert.equal(P.target({ ...f, kg: 50, cm: 155, goal: 0.85, milk: 200 }), 1800); // never too little while breastfeeding
  assert.equal(P.target({ ...f, sex: 'm', milk: 400 }), P.target({ ...f, sex: 'm' }));
  assert.equal(P.target({ sex: 'f', custom: 2300, milk: 400 }), 2300);
});

test('every day has all meals, each cooked for 2 or 3 days, and fits the calories', () => {
  const need = people.map(p => daily(p, p.kcal).p[0]), got = [[], []];
  for (let s = 1; s <= 25; s++) {
    const { set } = gen({ rnd: seeded(s), tries: 20 });
    for (const b of set) { assert.ok(b.slot === 'R' && P.weekend(b.start) ? b.days === 1 : b.days === 2 || b.days === 3, b.id + ' ' + b.days); assert.ok(byId.get(b.r).keep >= b.days); }
    for (const d of days(from, 7)) {
      const sum = [0, 0, 0], prot = [0, 0, 0];
      for (const { id } of P.SLOTS) {
        const b = P.batchAt(set, d, id); assert.ok(b, `${d} ${id}`);
        P.scale(byId.get(b.r), id, b.days, people).per.forEach((p, i) => { sum[i] += p.kcal; prot[i] += p.p; });
      }
      people.forEach((p, i) => assert.ok(Math.abs(sum[i] / p.kcal - 1) < 0.06, `${d} ${p.name} ${sum[i]}`));
      people.slice(0, 2).forEach((p, i) => { assert.ok(prot[i] >= need[i], `${d} ${p.name} protein ${prot[i]}, at least ${need[i]}`); got[i].push(prot[i]); });
    }
  }
  got.forEach((l, i) => { const mean = l.reduce((a, b) => a + b, 0) / l.length; assert.ok(mean > 1.5 * need[i], `protein on average ${mean}`); });
});

test('breastfeeding: days still fit, only the portion of the one who breastfeeds grows', () => {
  const more = people.map((p, i) => i ? p : { ...p, milk: 500, kcal: P.target({ ...p, milk: 500 }) });
  const { set } = gen({ people: more, tries: 20 });
  for (const d of days(from, 7)) {
    const a = [0, 0, 0], b = [0, 0, 0];
    for (const { id } of P.SLOTS) {
      const x = P.batchAt(set, d, id), r = byId.get(x.r);
      P.scale(r, id, x.days, more).per.forEach((p, i) => { a[i] += p.kcal; }); P.scale(r, id, x.days, people).per.forEach((p, i) => { b[i] += p.kcal; });
    }
    more.forEach((p, i) => assert.ok(Math.abs(a[i] / p.kcal - 1) < 0.06, `${d} ${p.name} ${a[i]}`));
    assert.ok(a[0] - b[0] > 380 && Math.abs(a[1] - b[1]) < 130 && Math.abs(a[2] - b[2]) < 60, `${d} ${a} ${b}`);
  }
});

test('the plan is varied', () => {
  let batches = [], start = from;
  for (let w = 0; w < 4; w++) {
    const { set } = P.plan({ from: start, to: P.addDays(start, 6), batches, recipes: RECIPES, people, rnd: seeded(w + 3) });
    const mains = set.filter(b => 'OV'.includes(b.slot)).map(b => byId.get(b.r));
    assert.ok(mains.some(r => r.main === 'ryba') || batches.some(b => byId.get(b.r).main === 'ryba' && P.endOf(b) > start), 'fish');
    assert.ok(mains.some(r => r.main === 'strukoviny') || batches.some(b => byId.get(b.r).main === 'strukoviny' && P.endOf(b) > start), 'legumes');
    assert.ok(mains.filter(r => r.main === 'maso').length <= 2, 'red meat');
    batches = [...batches, ...set]; start = P.addDays(start, 7);
  }
  const mains = batches.filter(b => 'OV'.includes(b.slot)).map(b => b.r);
  assert.ok(new Set(mains).size >= mains.length - 1, 'main dishes do not repeat in 4 weeks');
});

test('saturated fat stays under a tenth of the energy on average, without losing calcium', () => {
  const by = new Map(RECIPES.map(r => [r.id, r])), weeks = []; let batches = [];
  for (let w = 0; w < 8; w++) {
    const start = P.addDays(from, w * 7), end = P.addDays(start, 6), { set } = P.plan({ from: start, to: end, batches, recipes: RECIPES, people, rnd: seeded(w + 21) });
    batches = [...batches, ...set]; weeks.push(P.averageOf(set.map(b => ({ b, rec: by.get(b.r) })), start, end));
  }
  const mean = k => weeks.reduce((a, x) => a + x[k], 0) / weeks.length;
  assert.ok(mean('sat') < P.SAT, `saturated fat ${mean('sat').toFixed(1)} %`);
  assert.ok(weeks.every(x => x.sat < P.SAT + 1), weeks.map(x => x.sat.toFixed(1)).join(', '));
  assert.ok(mean('ca') >= P.CALCIUM, `calcium ${mean('ca').toFixed(1)}`);
});

test('average of days: weighted by the size of meals, only the days asked for', () => {
  const rec = (sat, ca) => ({ ing: [[sat, 100], [ca, 100]] }), day = { b: { slot: 'O', start: from, days: 3 }, rec: rec('maslo', 'olej') }, next = { b: { slot: 'V', start: P.addDays(from, 1), days: 2 }, rec: rec('ryza', 'jogurt') };
  const a = P.richness(day.rec), b = P.richness(next.rec);
  assert.ok(a.sat > 30 && b.sat < 10 && b.ca > a.ca);
  const one = P.averageOf([day, next], from, from); assert.ok(Math.abs(one.sat - a.sat) < 1e-9 && Math.abs(one.ca - a.ca) < 1e-9 && one.days === 0.3);
  const two = P.averageOf([day, next, { b: day.b, rec: undefined }], from, P.addDays(from, 1));
  assert.ok(Math.abs(two.sat - (2 * 0.3 * a.sat + 0.25 * b.sat) / 0.85) < 1e-9);
  assert.deepEqual(P.averageOf([], from, from), { sat: 0, ca: 0, days: 0 });
});

test('changing a meal: after rich days lighter meals are offered first', () => {
  const id = (n, s, r) => ({ id: P.batchId(P.addDays(from, n), s), slot: s, start: P.addDays(from, n), days: 3, r }), b = id(0, 'V', 'dal');
  // The same lunch, only breakfast and snacks differ, so nothing else changes the order.
  const first = (r, d, l) => {
    const around = [id(-1, 'O', 'cina'), id(-1, 'R', r), id(-1, 'D', d), id(-1, 'L', l)], top = P.others(b, { batches: [b, ...around], recipes: RECIPES, people }).slice(0, 12);
    return top.reduce((x, y) => x + P.richness(y.rec).sat, 0) / top.length;
  };
  const rich = first('chlieb-syr', 'syr-hrozno', 'rozok-syr'), light = first('pecena-kasa', 'ovocny-salat', 'jablkovy-kolac');
  assert.ok(rich < light - 1, `${rich} % after rich meals, ${light} % after light ones`);
});

test('weekend breakfasts: a classic for one day, eggs at least once, not on weekdays', () => {
  const classics = new Set(RECIPES.filter(r => r.slots === 'R' && r.keep === 1).map(r => r.id)), isEgg = b => byId.get(b.r).ing.some(([f, g]) => f === 'vajcia' && g >= 200);
  assert.ok(classics.size >= 9 && classics.has('miesane-vajicka') && classics.has('volske-oka'));
  for (let s = 0; s < 12; s++) {
    const start = P.addDays('2027-01-01', s % 7), { set } = P.plan({ from: start, to: P.addDays(start, 13), batches: [], recipes: RECIPES, people, rnd: seeded(s + 1), tries: 10 });
    for (const b of set.filter(b => b.slot === 'R')) assert.equal(classics.has(b.r), P.weekend(b.start), `${b.id} ${b.r}`);
    for (const d of days(start, 13)) if (P.toDate(d).getDay() === 6) { // a Saturday with its Sunday
      const two = [d, P.addDays(d, 1)].map(x => P.batchAt(set, x, 'R')); assert.ok(two.some(isEgg) && two[0].r !== two[1].r, two.map(b => b.r).join());
    }
  }
  const four = P.plan({ from: '2027-01-02', to: '2027-01-24', batches: [], recipes: RECIPES, people, rnd: seeded(5) }).set.filter(b => b.slot === 'R' && P.weekend(b.start)).map(b => b.r);
  assert.ok(four.length === 8 && new Set(four).size >= 7, four.join()); assert.ok(four.includes('miesane-vajicka') && four.includes('volske-oka'), four.join());
  // No eggs: other breakfasts take their place.
  const none = gen({ exclude: ['vajcia'] }).set; for (const d of days(from, 7)) assert.ok(P.batchAt(none, d, 'R'), d);
});

test('planning again keeps cooked and running meals', () => {
  const { set } = gen();
  const cooked = set.find(b => b.slot === 'V' && b.start > from); cooked.cooked = true;
  const again = P.plan({ from: P.addDays(from, 1), to, batches: set, recipes: RECIPES, people, rnd: seeded(99) });
  const all = [...set.filter(b => !again.del.includes(b.id) && !again.set.some(n => n.id === b.id)), ...again.set];
  assert.ok(all.includes(cooked));
  for (const { id } of P.SLOTS) for (const d of days(from, 7)) assert.equal(all.filter(b => b.slot === id && b.start <= d && d < P.endOf(b)).length, 1, `${d} ${id}`);
});

test('foods to avoid never appear', () => {
  const { set } = gen({ exclude: ['arasidove', 'orechy', 'losos', 'treska'], banned: ['gulas'] });
  for (const b of set) for (const [f] of byId.get(b.r).ing) assert.ok(!['arasidove', 'orechy', 'losos', 'treska'].includes(f));
});

test('food at home is used', () => {
  const stock = new Map([['tekvica', { g: 1500, soon: true }], ['cervenasosovica', { g: 1000 }], ['kokosmlieko', { g: 400 }], ['cibula', { g: null }]]);
  let hits = 0;
  for (let s = 1; s <= 10; s++) if (gen({ stock, rnd: seeded(s) }).set.some(b => byId.get(b.r).ing.some(([f]) => f === 'tekvica'))) hits++;
  assert.ok(hits >= 9, `pumpkin used ${hits}× of 10`);
  assert.equal(P.fromStock({ recipes: RECIPES, people, stock })[0].rec.id, 'tekvicova-sosovica');
});

test('quick dinner: fast, for one day, first what is at home', () => {
  const b = { id: P.batchId(from, 'V'), slot: 'V', start: from, days: 1, r: '' }, o = { batches: [], recipes: RECIPES, people };
  const l = P.quick(P.others(b, o));
  assert.ok(l.length >= 15 && l.every(x => x.rec.total <= 30 && x.rec.slots.includes('V')), String(l.length));
  assert.ok(l.slice(0, 6).every(x => x.rec.total <= 20) && new Set(l.slice(0, 5).map(x => x.rec.main)).size >= 3, l.slice(0, 6).map(x => x.rec.id).join());
  const two = P.quick(P.others({ ...b, days: 2 }, o));
  assert.ok(two.length >= 10 && two.every(x => x.rec.keep >= 2));
  const has = s => new Map(s.split(' ').map(id => [id, { g: 2000 }])), first = s => P.quick(P.others(b, { ...o, stock: has(s) }))[0];
  assert.equal(first('vajcia mlieko syr hrasok paradajky maslo chlieb').rec.id, 'omeleta');
  assert.equal(first('cestoviny passata mozzarella mrkva cesnak olej').rec.id, 'cestoviny-mozzarella');
  assert.deepEqual(first('ryza vajcia hrasok mrkva cibula olej').cover.missing, []);
  // A dinner eaten yesterday is not offered first again.
  const y = { id: 'y', slot: 'V', start: P.addDays(from, -1), days: 1, r: 'omeleta', cooked: true };
  assert.notEqual(P.quick(P.others(b, { ...o, batches: [y], stock: has('vajcia mlieko syr hrasok paradajky maslo chlieb') }))[0].rec.id, 'omeleta');
});

test('quick dinner stays when the plan is made from the next day', () => {
  const q = { id: P.batchId(from, 'V'), slot: 'V', start: from, days: 1, r: 'omeleta', cooked: false };
  for (let s = 1; s <= 10; s++) {
    const { set, del } = gen({ from: P.addDays(from, 1), to: P.addDays(from, 7), batches: [q], rnd: seeded(s), tries: 20 });
    assert.ok(!del.includes(q.id) && !set.some(b => b.start <= from) && P.batchAt(set, P.addDays(from, 1), 'V'));
    assert.ok(set.every(b => byId.get(b.r).keep >= b.days));
  }
});

test('a protein shake: the day still fits, only that person and the meals still to come get smaller', () => {
  const { set } = gen(), total = (list, d, slots = P.SLOTS) => {
    const pp = P.withExtras(people, list), sum = [0, 0, 0];
    for (const { id } of slots) { const b = P.batchAt(set, d, id); P.scale(byId.get(b.r), id, b.days, pp, b.start, P.diffDays(b.start, d)).per.forEach((p, i) => { sum[i] += p.kcal; }); }
    for (const x of P.extrasOn(list, d)) sum[x.who] += x.kcal;
    return sum;
  };
  const near = (a, b, m) => assert.ok(Math.abs(a - b) <= b * 0.06, `${m}: ${a} ${b}`);
  for (const from of ['R', 'O', 'L', 'V']) for (const d of days('2027-01-04', 7)) {
    const x = { who: 1, kcal: 240, p: 32, day: d, from };
    total([x], d).forEach((k, i) => near(k, people[i].kcal, `${d} ${from} ${people[i].name}`));
    for (const e of days('2027-01-04', 7)) if (e !== d) assert.equal(P.cutOf([x], 1, 2610, e, 'V'), 0);
    for (const s of P.SLOTS) { const before = P.SLOTS.findIndex(q => q.id === s.id) < P.SLOTS.findIndex(q => q.id === from); assert.equal(P.cutOf([x], 1, 2610, d, s.id) === 0, before); assert.equal(P.cutOf([x], 0, 2010, d, s.id), 0); }
  }
  const all = { who: 0, kcal: 120, p: 23, day: '2027-01-05', from: 'R', first: 'V', daily: true, skip: ['2027-01-07'], to: '2027-01-08' }, sum = d => P.SLOTS.reduce((a, s) => a + P.cutOf([all], 0, 2010, d, s.id), 0);
  assert.deepEqual(days('2027-01-04', 6).map(d => Math.round(sum(d))), [0, 120, 120, 0, 120, 0]);
  assert.equal(P.cutOf([all], 0, 2010, '2027-01-05', 'R'), 0); assert.ok(P.cutOf([all], 0, 2010, '2027-01-06', 'R') > 25);
  // A meal never shrinks below a half, and late in the evening there is nothing left to shrink.
  assert.equal(P.cutOf([{ who: 0, kcal: 900, day: '2027-01-05', from: 'V' }], 0, 2000, '2027-01-05', 'V'), 250);
  assert.equal(P.cutOf([{ who: 0, kcal: 900, day: '2027-01-05', from: P.nextSlot(22) }], 0, 2000, '2027-01-05', 'V'), 0);
  assert.deepEqual([7, 10, 12, 15, 18, 22].map(P.nextSlot), ['R', 'D', 'O', 'L', 'V', '']);
});

test('a daily protein shake: less is bought, portions of a cooking add up to all of it', () => {
  const batches = [{ id: 'x', slot: 'O', start: '2027-01-05', days: 3, r: 'bolonske' }].map(b => ({ ...b, r: byId.has(b.r) ? b.r : 'dal' }));
  const list = [{ who: 1, kcal: 400, p: 60, day: '2027-01-06', from: 'R', daily: true }], pp = P.withExtras(people, list), b = batches[0];
  const buy = q => P.shopping({ batches, recipes: RECIPES, people: q, stock: new Map(), from: '2027-01-04' }).buy.reduce((a, x) => a + x.need, 0);
  assert.ok(buy(pp) < buy(people));
  const d = [0, 1, 2].map(n => P.scale(byId.get(b.r), 'O', 3, pp, b.start, n)), t = d[0].total.kcal;
  assert.ok(Math.abs(d.flatMap(s => s.per).reduce((a, p) => a + p.kcal, 0) - t) < 1 && Math.abs(d.reduce((a, s) => a + s.one, 0) - 1) < 1e-9);
  assert.ok(d[0].per[1].kcal - d[1].per[1].kcal > 90 && Math.abs(d[0].per[0].kcal - d[1].per[0].kcal) < 1);
});

test('soups: cooked twice a week, never two at once', () => {
  const soups = RECIPES.filter(r => r.soup); assert.ok(soups.length >= 17 && soups.every(r => /[OV]/.test(r.slots)), String(soups.length));
  const isSoup = b => 'OV'.includes(b.slot) && byId.get(b.r).soup, apart = l => days(from, 30).every(d => l.filter(b => b.start <= d && d < P.endOf(b)).length <= 1);
  for (let s = 0; s < 14; s++) { // one week starting on any day, and two weeks
    const start = P.addDays(from, s % 7), n = s < 7 ? 7 : 14, l = gen({ from: start, to: P.addDays(start, n - 1), rnd: seeded(s + 1), tries: 20 }).set.filter(isSoup);
    assert.equal(l.length, n / 7 * 2, `${start} ${n}: ${l.map(b => b.r)}`); assert.ok(apart(l)); assert.equal(new Set(l.map(b => b.r)).size, l.length);
  }
  // Week after week, planned on a Friday: each calendar week has two.
  let all = []; for (let w = 0; w < 4; w++) { const f = P.addDays('2027-01-08', w * 7); all = all.concat(gen({ from: f, to: P.addDays(f, 6), batches: all, rnd: seeded(w + 30), tries: 20 }).set); }
  for (let w = 1; w < 4; w++) { const m = P.addDays(from, w * 7); assert.equal(all.filter(b => isSoup(b) && b.start >= m && b.start < P.addDays(m, 7)).length, 2, m); }
  // Soups that are already cooked count; without any soup allowed the plan is still full.
  const old = [{ id: P.batchId(from, 'O'), slot: 'O', start: from, days: 3, r: 'gulasova', cooked: true }], more = gen({ batches: old, tries: 20 }).set; assert.equal(more.filter(isSoup).length, 1); assert.ok(apart([...old, ...more.filter(isSoup)]));
  const none = gen({ banned: soups.map(r => r.id), tries: 5 }).set; assert.ok(!none.some(isSoup)); assert.ok(none.filter(b => 'OV'.includes(b.slot)).length >= 5);
});

test('detailed steps: every recipe has them and they agree with the short ones', () => {
  assert.deepEqual(detailIds().sort(), [...RECIPES, BREAD].map(r => r.id).sort());
  const nums = (s, re) => new Set([...s.matchAll(re)].flatMap(m => [m[1], m[2]]).filter(Boolean).map(Number)), words = new Set();
  for (const rec of [...RECIPES, BREAD]) {
    const share = new Map(), d = detail(rec, { text: (id, n) => { share.set(id, (share.get(id) || 0) + n); return 'X'; }, water: () => 'V' });
    for (const [id] of rec.ing) assert.ok(share.has(id), `${rec.id}: ${id} is not in the steps`);
    for (const [id, n] of share) assert.ok(n > 0.45 && n < 1.01, `${rec.id}: ${id} ${n}`);
    assert.ok(d.tools && d.wrong && d.steps.length >= 2, rec.id);
    const long = d.steps.map(([t, x]) => { assert.ok(t && x && !/[{}]|undefined/.test(t + x), `${rec.id}: ${t}`); return x; }).join(' '), short = rec.steps.join(' ');
    for (const t of nums(short, /(\d+) °C/g)) assert.ok(nums(long, /(\d+) °C/g).has(t), `${rec.id}: ${t} °C`);
    for (const t of nums(short, /(\d+)(?: až (\d+))? min/g)) if (t >= 8) assert.ok(nums(long, /(\d+)(?: až (\d+))? min/g).has(t), `${rec.id}: ${t} min`);
    if (rec.ing.some(([id]) => id === 'kurprsia' || id === 'kurstehna')) assert.ok(d.words.some(([t]) => t.startsWith('Je kura')), rec.id);
    d.words.forEach(([t]) => words.add(t));
  }
  assert.equal(words.size, WORDS.length, 'every explanation is used somewhere');
  assert.equal(detail({ id: 'moj-recept', ing: [] }, {}), null);
});

test('appliances: every recipe says the exact level, shelf and power', () => {
  const ids = new Set([...RECIPES, BREAD].map(r => r.id)), plain = rec => detail(rec, { text: () => 'X', water: () => 'V' });
  for (const id of A.OVEN.keys()) assert.ok(ids.has(id), id);
  for (const rec of [...RECIPES, BREAD]) {
    const d = plain(rec), long = d.steps.map(s => s[1]).join('\n'), all = [long, d.wrong, ...rec.steps, ...d.words.map(w => w[1])].join('\n'), o = A.OVEN.get(rec.id);
    assert.ok(!/\bohň|\bohni|oheň/.test(all), `${rec.id}: heat without a number`);
    for (const [, n] of all.matchAll(/stup(?:ni|eň|ňa) (\d+)/g)) assert.ok(n >= 1 && n <= 14, `${rec.id}: ${n}`);
    for (const [, w] of all.matchAll(/(\d+) W\b/g)) assert.ok(A.WATTS.includes(+w), `${rec.id}: ${w} W`);
    assert.ok(!/stup\S+ \d+ \d/.test(all), `${rec.id}: two numbers in a row`);
    // the short steps use the levels of the detailed ones, and one that cooks on the hob always has one
    const lv = new Set(A.levels(long)), ps = rec.steps.map(A.parts);
    for (const l of ps.flat().flatMap(p => p.lv || [])) assert.ok(lv.has(l), `${rec.id}: level ${l}`);
    assert.equal(ps.some(p => p.some(x => x.lv)), lv.size > 0 && rec.id !== 'zelenina-dip' && rec.id !== 'hummus-mrkva', `${rec.id}: levels in the short steps`);
    for (const p of ps) { const s = p.map(x => x.t || '').join(' '); if (/opeč|opekaj|povar\b|restuj|osmaž|\bvar\b|\b[Dd]us\b|[Uu]var\b/.test(s)) assert.ok(p.some(x => x.lv), `${rec.id}: ${s}`); assert.ok(!/[[\]]/.test(s), s); }
    // the oven: one temperature everywhere, the shelf and the minutes too
    assert.equal(!!o, /predhrej/.test(rec.steps.join(' ')), rec.id); assert.equal(!!o, d.steps.some(s => s[0] === 'Zapni rúru'), rec.id);
    if (o) {
      assert.ok(o.t >= 35 && o.t <= 275 && o.shelf >= 1 && o.shelf <= 6, rec.id);
      assert.ok(rec.steps.some(s => s.includes(`predhrej na ${o.t} °C`)), rec.id); assert.ok(long.includes(`nastav ${o.t} °C`) && long.includes(`výšku ${o.shelf}`), rec.id);
      for (const m of o.min.match(/\d+/g)) assert.ok(new RegExp(`\\b${m}(?: až \\d+)? minút`).test(long), `${rec.id}: ${m} min`);
    }
    const set = A.settings(rec, d.steps), rows = set.flatMap(g => g.rows.map(r => [g.key, ...r]));
    assert.equal(set.length === 0, !o && !lv.size && !A.reheat(rec).length, rec.id);
    for (const [key, label, text] of rows) {
      assert.ok(label && text && !/undefined/.test(label + text), rec.id);
      if (key === 'fry') for (const [, t] of text.matchAll(/(\d+) °C/g)) assert.ok(t >= 40 && t <= 200, `${rec.id}: ${t} °C in the air fryer`);
      if (key === 'fry' || key === 'micro') assert.ok(/\d+ (?:°C|W)/.test(text) && /minút/.test(text), `${rec.id}: ${text}`);
      if (key === 'micro') for (const [, w] of text.matchAll(/(\d+) W/g)) assert.ok(A.WATTS.includes(+w), rec.id);
    }
    if (rec.keep > 1 && /[OV]/.test(rec.slots) && !['bulgur-salat', 'kuskus-cicer'].includes(rec.id)) assert.ok(rows.some(r => r[1] === 'Zohriatie'), `${rec.id}: how to warm it up`);
  }
  assert.deepEqual(A.levels('Na stupni 14 priveď do varu, stiahni na stupeň 5. Stlač Boil.'), ['14', '5', 'Boil']);
  assert.deepEqual(A.parts('Uvar ryžu [14>3]. Podávaj.'), [{ t: 'Uvar ryžu' }, { lv: ['14', '3'] }, { t: '. Podávaj.' }]);
  assert.deepEqual(A.parts('Cestoviny uvar [B>12]'), [{ t: 'Cestoviny uvar' }, { lv: ['Boil', '12'] }]);
});

test('portions: everything cooked is on somebody\'s plate, in grams, millilitres or pieces', () => {
  const ids = new Set(RECIPES.map(r => r.id)); for (const id of serveIds()) assert.ok(ids.has(id), id);
  const sum = a => a.reduce((x, y) => x + y, 0);
  for (const r of RECIPES) {
    const S = serveOf(r), has = r.ing.map(x => x[0]); for (const f of [...S.parts.flatMap(p => [...p.foods, ...(p.by ? [p.by] : [])]), ...S.plus, ...S.of]) assert.ok(has.includes(f), `${r.id}: ${f}`);
    for (const slot of r.slots) for (let days = 1; days <= r.keep; days++) {
      const scs = Array.from({ length: days }, (_, n) => P.scale(r, slot, days, people, '', n)), all = scs.map((_, n) => P.portions(r, slot, days, people, '', n)), name = `${r.id} ${slot}${days}`;
      const rows = all.flatMap(x => x.rows.filter(w => !w.of)), g = sum(rows.flatMap(w => w.g)); assert.ok(Math.abs(g - scs[0].total.g) < 1, `${name}: ${g} g of ${scs[0].total.g}`);
      // Every food once, whole eggs and slices used up, each person gets about the same part as of the calories.
      assert.deepEqual(all[0].rows.flatMap(w => w.ids).sort(), scs[0].ing.map(x => x[0]).sort(), name);
      for (const w of all[0].rows) if (w.n && !w.dish) { const id = w.ids[0] || S.of.find(f => w.label.includes(FOODS.get(f).name.toLowerCase())); const n = sum(all.flatMap(x => x.rows.find(v => v.label === w.label).n)); assert.ok(Math.abs(n * FOODS.get(id).piece - scs[0].ing.find(x => x[0] === id)[1]) <= FOODS.get(id).piece / 4 + 0.01, `${name}: ${n} ${id}`); }
      for (const x of all) people.forEach((_, i) => { const t = plateText(x, i); assert.match(t, /\d|pol |štvr/, name); assert.doesNotMatch(t, /undefined|NaN|!/, name); assert.ok(x.rows.every(w => !w.n || w.n[i] >= 0.25), `${name}: ${t}`); });
      for (const m of all[0].made) assert.equal(sum(all.map(x => x.made[0].day)), m.all, name);
    }
  }
});

test('portions: eggs and sausages in pieces, words, shaping', () => {
  const at = (id, slot, days) => { const x = P.portions(byId.get(id), slot, days, people); return people.map((_, i) => plateText(x, i)); };
  assert.match(at('volske-oka', 'R', 1)[1], /^\d vajc\w+ \+ \d kraj\w+ chleba \+ maslo a paprika \d+ g$/); assert.match(at('omeleta', 'V', 1)[1], /^\d+ g \/ \d+ ml \(z \d vajec\) \+ \d krajce chleba$/); assert.match(at('fasirky-morka', 'O', 3)[0], /^\d faší\w+ \+ mrkvová kaša \d+ g \/ \d+ ml$/);
  const own = { id: 'x', own: true, name: 'Párky', slots: 'V', keep: 1, side: '', main: 'maso', ing: [['parky', 440], ['rozok', 270], ['paradajky', 200]] }, t = P.portions(own, 'V', 1, people);
  assert.ok(people.every((_, i) => /^[\d,]+ párk|^\d párky|^1 párok|^pol párka/.test(plateText(t, i).replace(/^.*\+ (?=.*párk|.*párok)/, ''))), people.map((_, i) => plateText(t, i)).join(' | '));
  assert.deepEqual([0.25, 0.5, 1, 1.5, 2, 5].map(n => pieces(n, ['vajce', 'vajcia', 'vajec', 'vajca'])), ['štvrť vajca', 'pol vajca', '1 vajce', '1,5 vajca', '2 vajcia', '5 vajec']);
  assert.deepEqual(deal(10, [0.42, 0.38, 0.2]), [4, 4, 2]); assert.deepEqual(deal(8, [0.395, 0.425, 0.18]), [3, 4, 1]); // not two eggs for the child assert.deepEqual(deal(3, [0.45, 0.4, 0.15]), [1.5, 1, 0.5]); assert.equal(deal(4, Array(9).fill(1 / 9), true).reduce((a, b) => a + b), 4); assert.ok(deal(4, [.14, .12, .07, .14, .12, .07, .14, .13, .07], true).every(n => n > 0));
  const n = shape(1000, 50, [0.44, 0.38, 0.18]); assert.ok(n.every(Number.isInteger) && Math.abs(n[0] / (n[0] + n[1] + n[2]) - 0.44) < 0.04);
  // The detailed steps tell the number, and leave the sentence out when it is not known.
  const r = byId.get('gulky-rajcina'), d = ctx => detail(r, { text: () => 'x', water: () => 'x', ctx }).steps.find(s => s[0] === 'Guľky')[1];
  assert.match(d({ pieces: { n: '36', each: '32 g' } }), /Spolu ich má byť 36, na jeden kus daj asi 32 g zmesi\.$/); assert.doesNotMatch(d({}), /\{|Spolu/);
  for (const x of RECIPES) if (serveOf(x).parts.some(p => p.forms)) assert.ok(detail(x, { text: () => 'x', water: () => 'x', ctx: { pieces: { n: '§7§', each: '30 g' } } }).steps.some(s => s[1].includes('§7§')), x.id);
});

test('bread: its values and price are those of the dough', () => {
  const o = FOODS.get(BREAD.food), t = P.values(dough(1)), near = (a, b, m) => assert.ok(Math.abs(a - b) <= Math.max(0.05, Math.abs(b) * 0.01), `${m}: ${a} ${b}`);
  for (const { k } of ROWS) if (k !== 'kj') near(o[k] * BREAD.yield / 100, t[k] + (k === 'salt' ? BREAD.salt : 0), k);
  assert.ok(o.kcal > 250 && o.kcal < 340); assert.ok(!PRICES.has(BREAD.food)); near(cost(BREAD.food, BREAD.yield).v, total(dough(1)).v, 'price'); near(cost(BREAD.food, 350, { maslo: 3 }).v, total(dough(1), { maslo: 3 }).v / 2, 'own price');
  const raw = dough(1).reduce((a, [id, g]) => a + (id === 'vajcia' ? 0 : g), BREAD.salt); assert.equal(raw, 786); assert.ok(BREAD.yield / raw > 0.85 && BREAD.yield / raw < 0.92);
  assert.deepEqual(dough(2).filter(([id]) => id === 'vajcia' || id === 'muka'), [['muka', 900], ['vajcia', 55]]); assert.equal(dough(3).at(-1)[1], 110);
  for (const s of ['toast 500 g', 'domáci chlieb 500 g', 'sendvič 500 g']) assert.deepEqual(P.parseFoods(s).foods, [['chlieb', 500]], s); assert.deepEqual(P.parseFoods('droždie').foods, [['drozdie', null]]);
  // Who leaves out milk does not get this bread either.
  assert.equal(P.allowed(byId.get('hummus-chlieb'), ['mlieko'], []), false); assert.equal(P.allowed(byId.get('hummus-chlieb'), ['ryza'], []), true);
});

test('bread: baked the day before it is needed, its ingredients are in the shopping instead of it', () => {
  const b = (slot, d, r, days, x = {}) => ({ id: P.batchId(`2027-01-${d}`, slot), slot, start: `2027-01-${d}`, days, r, cooked: false, ...x }), day = '2027-01-04';
  const need = x => P.scale(byId.get(x.r), x.slot, x.days, people, x.start).ing.find(([id]) => id === 'chlieb')[1], st = g => new Map([['chlieb', { g }]]);
  const A = b('R', '06', 'hummus-chlieb', 3), B = b('V', '07', 'leco', 2), C = b('R', '12', 'tvarohova-natierka', 2), N = b('O', '05', 'kari-cicer', 3), q = { batches: [C, N, B, A], recipes: RECIPES, people, stock: new Map(), from: day };
  let k = P.bakings(q); assert.deepEqual(k.map(x => x.start), ['2027-01-05', '2027-01-11']); assert.equal(k[0].n, Math.ceil((need(A) + need(B)) / 700 - 0.1)); assert.deepEqual(k[0].for, [A, B]); assert.deepEqual(k[1].for, [C]);
  assert.equal(P.bakings({ ...q, from: A.start })[0].start, A.start); // too late for the day before
  assert.deepEqual(P.bakings({ ...q, stock: st(need(A) + need(B)) }).map(x => x.start), ['2027-01-11']); assert.deepEqual(P.bakings({ ...q, stock: st(9000) }), []); assert.deepEqual(P.bakings({ ...q, stock: st(null) }), []);
  assert.deepEqual(P.bakings({ ...q, batches: [{ ...A, cooked: true }, N] }), []); assert.deepEqual(P.bakings({ ...q, batches: [A], stock: st(need(A) - 60) }), []); // two slices
  const g = (l, id) => (l.buy.find(x => x.id === id) || { need: 0 }).need, all = P.shopping(q), n = k[0].n + k[1].n;
  assert.ok(!all.buy.some(x => x.id === 'chlieb')); assert.equal(g(all, 'muka'), 450 * n); assert.equal(g(all, 'drozdie'), 20 * n); assert.ok(all.buy.find(x => x.id === 'muka').use.includes(BREAD.name)); assert.ok(all.spice.includes('soľ'));
  assert.equal(g(P.shopping({ ...q, to: '2027-01-04' }), 'muka'), 0); assert.equal(g(P.shopping({ ...q, to: '2027-01-05' }), 'muka'), 450 * k[0].n);
  assert.deepEqual(P.shopping({ ...q, stock: st(null) }).assumed, ['chlieb']); assert.equal(g(P.shopping({ ...q, stock: st(null) }), 'muka'), 0);
  // The day of baking is one to shop for, and it does not take the flour of the next one.
  const cd = P.cookDays({ ...q, bake: k }); assert.deepEqual(cd.map(x => x[0]), ['2027-01-05', '2027-01-06', '2027-01-07', '2027-01-11', '2027-01-12']); assert.equal(cd[0][1][0].slot, P.BAKE);
  assert.ok(P.shoppingOn('2027-01-05', q).buy.some(x => x.id === 'drozdie')); assert.ok(!P.shoppingOn('2027-01-06', q).buy.some(x => x.id === 'drozdie'));
  // Yeast: a cube is for two doughs, the other half is kept for the next baking within a week.
  const one = { ...q, batches: [b('R', '06', 'tvarohova-natierka', 1), b('R', '10', 'tvarohova-natierka', 1, { days: 2 })] }, two = P.bakings({ ...one, stock: st(0) });
  if (two.length === 2 && two.every(x => x.n === 1)) { const l = P.leftovers({ ...one, bake: two }); assert.ok(l.left.get(two[0].id).some(x => x.id === 'drozdie' && x.next === two[1])); }
  // For whole made weeks there is always bread, baked on two to four days, and nothing is baked for nobody.
  for (let s = 1; s <= 4; s++) {
    const { set } = P.plan({ from: day, to: '2027-01-10', batches: [], recipes: RECIPES, people, rnd: seeded(s), tries: 8 }), l = P.bakings({ batches: set, recipes: RECIPES, people, from: day }); let have = 0, ate = 0;
    const ev = [...l.map(x => [x.start, 0, x.n * 700]), ...set.filter(x => byId.get(x.r).ing.some(([id]) => id === 'chlieb')).map(x => [x.start, 1, -need(x)])].sort((x, y) => x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1]);
    for (const [d, , v] of ev) { assert.ok(have + v > -71, `${s} ${d}: ${have} ${v}`); have = Math.max(0, have + v); if (v < 0) ate -= v; } assert.ok(have < 700 && l.length <= 4, `${s}: ${have} ${l.length}`); assert.ok(l.every(x => x.for.length && x.n <= 3));
    assert.equal(new Set(l.map(x => x.start)).size, l.length);
  }
});

test('moving meals: two trade places, days fit what keeps, nothing is lost', () => {
  const b = (slot, d, r, days, x = {}) => ({ id: P.batchId(`2027-01-0${d}`, slot), slot, start: `2027-01-0${d}`, days, r, cooked: false, ...x }), today = '2027-01-04';
  const q = batches => ({ batches, recipes: RECIPES, today }), go = (l, x) => { const m = new Map(l.map(y => [y.id, y])); x.del.forEach(id => m.delete(id)); x.set.forEach(y => m.set(y.id, y)); return [...m.values()]; };
  const line = (l, slot) => days('2027-01-04', 6).map(d => (P.batchAt(l, d, slot) || { r: '-' }).r.slice(0, 2)).join(' ');
  const A = b('O', 4, 'gulas', 3), B = b('O', 7, 'kari-cicer', 2), C = b('V', 4, 'dal', 2), E = b('V', 6, 'fazulova', 3), l = [A, B, C, E];
  assert.equal(line(l, 'O'), 'gu gu gu ka ka -');
  let x = P.moveMeal(A, B, q(l)); assert.equal(x.kind, 'swap'); assert.equal(line(go(l, x), 'O'), 'ka ka ka gu gu -'); assert.equal(line(go(l, x), 'V'), line(l, 'V')); assert.deepEqual(go(l, P.moveMeal(B, A, q(l))).map(y => y.id + y.r + y.days).sort(), go(l, x).map(y => y.id + y.r + y.days).sort());
  x = P.moveMeal(A, E, q(l)); assert.equal(line(go(l, x), 'O') + '|' + line(go(l, x), 'V'), 'fa fa fa ka ka -|da da gu gu gu -'); // lunch with dinner
  // A dish that keeps two days does not stay for three: each keeps its days, the one between moves.
  const F = b('O', 4, 'gulas', 3), G = b('O', 7, 'dal', 1), H = b('O', 8, 'losos-plech', 2), m = [F, G, H]; x = P.moveMeal(F, H, q(m)); assert.equal(x.kind, 'shift'); assert.equal(line(go(m, x), 'O'), 'lo lo da gu gu gu');
  x = P.moveMeal(H, F, q([F, { ...G, cooked: true }, H])); assert.equal(x.kind, 'hole'); assert.deepEqual(x.hole, { slot: 'O', start: '2027-01-06' }); assert.equal(line(go(m, x), 'O'), 'lo lo - da gu gu');
  // Empty places, the days that are free there.
  x = P.moveMeal(B, { slot: 'O', start: '2027-01-09' }, q(l)); assert.equal(x.kind, 'move'); assert.equal(line(go(l, x), 'O'), 'gu gu gu - - ka'); x = P.moveMeal(E, { slot: 'O', start: '2027-01-09' }, q([...l, b('O', 9, 'x', 1, { start: '2027-01-10', id: '2027-01-10_O' })])); assert.equal(x.kind, 'short'); assert.equal(x.set[0].days, 1);
  // What cannot be done.
  const R = b('R', 4, 'kakaova-kasa', 2), D = b('D', 4, 'jogurt-ovocie', 2), L = b('L', 4, 'mrkvove-muffiny', 3), all = [...l, R, D, L], err = (u, v) => P.moveMeal(u, v, q(all)).err;
  assert.equal(err(A, R), 'slot'); assert.equal(err(D, A), 'slot'); assert.equal(err(A, A), 'same'); assert.equal(err({ ...A, cooked: true }, B), 'done'); assert.equal(err(A, { ...B, cooked: true }), 'done'); assert.equal(err(A, { slot: 'O', start: '2027-01-03' }), 'past'); assert.equal(err(R, { slot: 'V', start: '2027-01-09' }), 'slot'); assert.equal(P.moveMeal(D, L, q(all)).err, undefined);
  // Started before today and not cooked: only the days from today on are traded.
  const Y = { ...b('O', 4, 'gulas', 3), start: '2027-01-02', id: '2027-01-02_O' }, Z = b('O', 5, 'dal', 2); x = P.moveMeal(Y, Z, q([Y, Z])); assert.deepEqual(x.set.map(y => [y.id, y.r, y.days]), [['2027-01-05_O', 'gulas', 2], ['2027-01-04_O', 'dal', 1]]); assert.deepEqual(x.del, ['2027-01-02_O']);
  // Any two meals of a whole made plan: every recipe stays, none longer than it keeps, no day twice.
  const { set } = P.plan({ from: '2027-01-04', to: '2027-01-10', batches: [], recipes: RECIPES, people }); let n = 0;
  for (const u of set) for (const v of set) {
    const y = P.moveMeal(u, v, q(set)); if (y.err) continue; n++; const after = go(set, y);
    assert.deepEqual(after.map(w => w.r).sort(), set.map(w => w.r).sort()); for (const w of after) { assert.ok(w.days > 0 && byId.get(w.r).keep >= w.days, `${w.r} ${w.days}`); assert.equal(w.id, P.batchId(w.start, w.slot)); }
    for (const s of P.SLOTS) for (const d of days('2027-01-04', 9)) assert.ok(after.filter(w => w.slot === s.id && w.start <= d && d < P.endOf(w)).length < 2);
    if (y.kind !== 'hole') assert.equal(after.reduce((z, w) => z + w.days, 0), set.reduce((z, w) => z + w.days, 0));
  }
  assert.ok(n > 50, n);
});

test('surprise: a random meal that suits the plan, offered once until all have been', () => {
  const b = { id: '2027-01-06_O', slot: 'O', start: '2027-01-06', days: 2, r: 'gulas' }, near = { id: '2027-01-02_O', slot: 'O', start: '2027-01-02', days: 2, r: 'dal' }, old = { id: '2026-12-14_O', slot: 'O', start: '2026-12-14', days: 2, r: 'chilli' };
  const l = P.others(b, { batches: [b, near, old], recipes: RECIPES, people }), by = id => l.find(x => x.rec.id === id);
  assert.equal(by('dal').again, true); assert.equal(by('chilli').again, false); assert.equal(by('gulas'), undefined);
  const half = Math.ceil(l.length / 2), seen = new Set(), got = []; for (let i = 0; i < half; i++) got.push(P.surprise(l, seen).rec.id);
  assert.equal(new Set(got).size, half); assert.ok(!got.includes('dal')); assert.ok(half > 20);
  const next = P.surprise(l, seen).rec.id; assert.notEqual(next, got.at(-1)); assert.ok(got.includes(next)); // starts again, not with the same one
  const first = new Set(Array.from({ length: 300 }, () => P.surprise(l).rec.id)); assert.ok(first.size > 15, `${first.size} different`);
  assert.equal(P.surprise([]), undefined); const one = new Set(); assert.equal(P.surprise(l.slice(0, 1), one), P.surprise(l.slice(0, 1), one));
  assert.ok(P.quick(l).every(x => 'again' in x));
});

test('whole pieces: no half peppers or potatoes, and the calories still fit', () => {
  const off = [];
  for (const rec of RECIPES) for (const { id: slot } of P.SLOTS) if (P.fits(rec, slot)) for (let n = rec.keep === 1 ? 1 : 2; n <= rec.keep; n++) for (const pp of [people, people.map(p => ({ ...p, kcal: p.kcal * 1.17 }))]) {
    const sc = P.scale(rec, slot, n, pp), want = pp.reduce((a, p) => a + p.kcal, 0) * P.slotOf(slot).share * n;
    for (const [id, g] of sc.ing) { const o = FOODS.get(id), k = g / o.piece; if (o.unit) assert.ok(Math.abs(k - Math.round(k)) < 1e-9 && k >= 1 || (o.unit === 'konzerva' && k === 0.5), `${rec.id}: ${id} ${k}`); }
    off.push(Math.abs(sc.total.kcal / want - 1)); assert.ok(off.at(-1) < 0.15, `${rec.id} ${slot} ${n}: ${(off.at(-1) * 100).toFixed(0)} %`);
  }
  assert.ok(off.reduce((a, b) => a + b, 0) / off.length < 0.02, 'on average');
  assert.equal(P.roundG('paprika', 225), 300); assert.equal(P.roundG('paprika', 200), 150); assert.equal(P.roundG('zemiaky', 50), 120); assert.equal(P.roundG('citron', 20), 20);
  assert.equal(P.roundG('cicer', 350), 240); assert.equal(P.roundG('cicer', 370), 480); assert.equal(P.roundG('kokosmlieko', 240), 200); assert.equal(P.roundG('kokosmlieko', 310), 400);
});

test('boxes: every meal for several days has its layout and sensible sizes', () => {
  for (const r of RECIPES) {
    const L = layoutOf(r), ids = new Set(r.ing.map(x => x[0])); if (r.keep > 1) assert.ok(hasLayout(r.id), r.id);
    for (const f of [...L.apart, ...L.inside, ...L.pot, ...L.together.flatMap(t => t.foods)]) assert.ok(ids.has(f), `${r.id}: ${f}`);
    if (r.keep === 1) { assert.equal(P.boxesFor(r, r.slots[0], 1, people).n, 0); continue; }
    const slot = r.slots[0], x = P.boxesFor(r, slot, r.keep, people), own = x.rows.filter(w => !w.shared);
    for (const w of x.rows) assert.ok(w.size * (w.shared ? w.n : w.n / r.keep) * 0.9 >= w.ml - 1, `${r.id} ${w.name}: ${w.ml} ml`);
    if (own.length) {
      assert.equal(own.length, 3); const [f, m, d] = own.map(w => w.ml), [lo, hi] = 'OV'.includes(slot) ? [150, 1250] : slot === 'R' ? [300, 850] : [70, 450];
      assert.ok(f >= lo && f <= hi && m > f && d < f, `${r.id}: ${[f, m, d].map(Math.round)}`);
      assert.ok(own.every(w => w.n >= r.keep));
    }
    // Nothing gets lost: every food is in a box or named as left out.
    if (L.kind === '-') for (const f of ids) assert.ok(x.apart.includes(f) || L.together.some(t => t.foods.includes(f)), `${r.id}: ${f}`);
  }
});

test('boxes: sizes, the first day, a smaller portion, how many at once', () => {
  assert.deepEqual([200, 440, 460, 900, 1300, 3000].map(v => fit(v, SIZES)), [[250, 1], [500, 1], [750, 1], [1000, 1], [1500, 1], [1000, 4]]);
  assert.deepEqual(fit(700, [400]), [400, 2]); assert.deepEqual(readSizes('1000, 500 ml; 750 500 0,5 l'), [500, 750, 1000]); assert.deepEqual(readSizes('nič'), []);
  const r = byId.get('gulasova'), all = P.boxesFor(r, 'O', 3, people), later = P.boxesFor(r, 'O', 3, people, '', { all: false });
  assert.equal(all.n, 9); assert.equal(later.n, 6); assert.deepEqual(all.apart, ['chlieb']);
  assert.equal(P.tally(all.rows).reduce((a, t) => a + t[1], 0), 9);
  // Soup is water with pieces in it: a litre of it weighs about a kilogram.
  const s = P.scale(r, 'O', 3, people).per[1], g = all.rows[1].ml; assert.ok(g > s.g * 0.8 && g <= s.g, `${g} ml ${s.g} g`);
  // A protein shake makes one portion smaller, not the others.
  const pp = P.withExtras(people, [{ who: 1, kcal: 600, day: '2027-01-05', from: 'O' }]), less = P.boxesFor(r, 'O', 3, pp, '2027-01-04', { sizes: [300, 600, 900, 1200] });
  assert.ok(less.rows.filter(w => w.name === 'Muž').length === 2 && less.rows.filter(w => w.name === 'Žena').length === 1 && less.n === 9);
  const b = (start, slot, r) => ({ id: P.batchId(start, slot), start, slot, days: 3, r }), o = { recipes: RECIPES, people, from: '2027-01-04', days: 7 };
  const sum = l => P.boxesAtOnce({ ...o, batches: l }).reduce((a, t) => a + t[1], 0);
  assert.equal(sum([b('2027-01-04', 'O', 'gulasova')]), 9); assert.equal(sum([b('2027-01-04', 'O', 'gulasova'), b('2027-01-07', 'O', 'gulasova')]), 9); // washed and used again
  assert.equal(sum([b('2027-01-04', 'O', 'gulasova'), b('2027-01-05', 'V', 'gulasova')]), 15);
});

test('inserting a meal makes room', () => {
  const B = (start, days, r) => ({ id: P.batchId(start, 'O'), slot: 'O', start, days, r });
  const all = [B('2027-01-04', 3, 'a'), B('2027-01-07', 3, 'b')];
  const { set, del } = P.insertBatch(all, B('2027-01-06', 2, 'x'));
  const left = new Map(all.map(b => [b.id, b])); del.forEach(d => left.delete(d)); set.forEach(b => left.set(b.id, b));
  const line = days('2027-01-04', 6).map(d => P.batchAt([...left.values()], d, 'O').r).join('');
  assert.equal(line, 'aaxxbb');
});

test('shopping for one day: only the nearest cooking, food at home is kept for the earlier one', () => {
  const b = (id, slot, start, r, x = {}) => ({ id, slot, start, days: 2, r, ...x }), batches = [b('c', 'V', '2027-01-06', 'kari-cicer'), b('a', 'O', '2027-01-04', 'gulas'), b('d', 'R', '2027-01-04', 'ovsena-noc', { cooked: true }), b('e', 'V', '2027-01-04', 'dal'), b('z', 'O', '2027-01-02', 'gulas')];
  const q = { batches, recipes: RECIPES, people, from: '2027-01-04', stock: new Map() }, days = P.cookDays(q);
  assert.deepEqual(days.map(([d, l]) => [d, l.map(x => x.id).sort().join('')]), [['2027-01-04', 'ae'], ['2027-01-06', 'c']]);
  const g = l => new Map(l.map(x => [x.id, x.g])), now = P.shoppingOn('2027-01-04', q), next = P.shoppingOn('2027-01-06', q), all = P.shopping(q);
  assert.deepEqual(now.buy, P.shopping({ ...q, to: '2027-01-04' }).buy); assert.equal(now.before, 0); assert.equal(next.before, now.buy.length);
  assert.ok(g(now.buy).has('hovadzie') && !g(now.buy).has('kurprsia') && g(next.buy).has('kurprsia') && !g(next.buy).has('hovadzie'));
  assert.ok(next.buy.every(x => x.use.length === 1 && /kari/.test(x.use[0]))); // nothing about the other days
  // Both days together are the whole shopping.
  const a = g(now.buy), c = g(next.buy); for (const x of all.buy) assert.ok(Math.abs((a.get(x.id) || 0) + (c.get(x.id) || 0) - x.g) < 0.5, x.id);
  // Onions at home are for Monday, so Wednesday still asks for its own; after Monday is cooked nothing of it is left on the list.
  const need = P.scale(byId.get('gulas'), 'O', 2, people, '2027-01-04').ing.find(x => x[0] === 'cibula')[1] + P.scale(byId.get('dal'), 'V', 2, people, '2027-01-04').ing.find(x => x[0] === 'cibula')[1];
  const s = { ...q, stock: new Map([['cibula', { g: need }], ['olej', { g: null }]]) };
  assert.ok(!g(P.shoppingOn('2027-01-04', s).buy).has('cibula') && g(P.shoppingOn('2027-01-06', s).buy).has('cibula')); assert.deepEqual(P.shoppingOn('2027-01-06', s).assumed, ['olej']);
  const bought = { ...q, stock: new Map(now.buy.map(x => [x.id, { g: x.g }])) }; assert.deepEqual(P.shoppingOn('2027-01-04', bought).buy, []); assert.equal(P.shoppingOn('2027-01-06', bought).before, 0);
  assert.deepEqual(P.cookDays({ ...q, batches: [] }), []);
});

test('shopping: needs less what is at home, in packs', () => {
  const batches = [{ id: 'x', slot: 'V', start: from, days: 3, r: 'dal' }, { id: 'y', slot: 'O', start: from, days: 3, r: 'gulas', cooked: true }];
  const s = P.shopping({ batches, recipes: RECIPES, people, from, stock: new Map([['ryza', { g: 5000 }], ['olej', { g: null }]]) });
  const ids = s.buy.map(x => x.id);
  assert.ok(ids.includes('cervenasosovica') && !ids.includes('ryza') && !ids.includes('olej') && !ids.includes('voda') && !ids.includes('hovadzie'));
  assert.deepEqual(s.assumed, ['olej']);
  for (const x of s.buy) assert.ok(x.g >= x.need * 0.9, x.id);
  const bought = new Map([['ryza', { g: 5000 }], ['olej', { g: null }], ...s.buy.map(x => [x.id, { g: x.g }])]);
  assert.deepEqual(P.shopping({ batches, recipes: RECIPES, people, from, stock: bought }).buy, [], 'nothing is asked for twice');
  assert.equal(P.packed('knacke', 264), 250); assert.equal(P.packed('knacke', 290), 500); assert.equal(P.packed('chia', 20), 300);
  assert.equal(P.packed('vajcia', 605), 1100); assert.equal(P.packed('cesnak', 20), 50);
});

test('opened packs: what is bought, what spoils and which meal takes the rest', () => {
  const o = (l, home, rest) => P.opened('cicer', l, home, rest), near = (a, b, m) => assert.ok(Math.abs(a - b) < 0.001, `${m}: ${a}`); // a can has 240 g and keeps 4 days
  let rest = []; near(o([[0, 120], [3, 120]], 0, rest).waste, 0, 'both halves eaten'); assert.equal(o([[0, 120], [3, 120]]).buy, 1); assert.deepEqual(rest, [[120, 1], [0, -1]]);
  rest = []; const late = o([[0, 120], [6, 120]], 0, rest); assert.equal(late.buy, 2, 'after 6 days a new can'); near(late.waste, 0.5 + 0.3, 'late'); assert.deepEqual(rest, [[120, -1], [120, -1]]);
  assert.equal(o([[0, 250]]).buy, 1, 'a few grams are not worth a can'); near(o([[0, 230]]).waste, 0, 'and not a leftover');
  assert.equal(o([[0, 360]], 480).buy, 0); assert.equal(o([[0, 600]], 240).buy, 2); near(o([], 120).waste, 0.3, 'a half at home waits to be used');
});

const canned = (id, g) => ({ id, name: id, slots: 'OV', main: 'strukoviny', side: id, act: 10, total: 20, keep: 3, spice: '', steps: [], ing: [['cicer', g], ['ryza', 300]] });
test('opened packs: the recipe says where the rest goes, shopping counts a new pack when it would spoil', () => {
  const rs = [canned('a', 36), canned('b', 36)], at = (start, r, x) => ({ id: `${start}_O`, slot: 'O', start, days: 2, r, cooked: false, ...x }), half = P.scale(rs[0], 'O', 2, people).ing[0][1];
  assert.equal(half, 120, 'half a can');
  const soon = [at('2027-01-04', 'a'), at('2027-01-07', 'b')], late = [at('2027-01-04', 'a'), at('2027-01-11', 'b')], q = batches => ({ batches, recipes: rs, people, stock: new Map(), from: '2027-01-04' });
  const a = P.leftovers(q(soon)), x = a.left.get('2027-01-04_O')[0];
  assert.equal(x.next.id, '2027-01-07_O'); assert.equal(x.g, 240 - half); assert.equal(x.until, '2027-01-08'); assert.equal(a.take.get('2027-01-07_O')[0].from.id, '2027-01-04_O');
  assert.equal(P.leftovers(q(late)).left.get('2027-01-04_O')[0].next, null);
  const cans = l => P.shopping(q(l)).buy.find(y => y.id === 'cicer').g / 240; assert.equal(cans(soon), 1); assert.equal(cans(late), 2);
  assert.equal(P.leftovers({ ...q(soon), stock: new Map([['cicer', { g: null }]]) }).left.size, 0, 'nobody knows how much is at home');
  assert.equal(P.leftovers(q(soon.map(b => ({ ...b, cooked: true })))).left.size, 0);
  // Changing a meal: what finishes the can is marked and comes first.
  const l = P.others({ ...at('2027-01-07', 'zzz') }, { ...q([soon[0]]), recipes: [canned('a', 36), { ...canned('b', 36), ing: [['fazula', 36], ['ryza', 300]] }, { ...canned('c', 36), side: 'x' }] });
  assert.equal(l[0].rec.id, 'c'); assert.deepEqual(l[0].rest, ['cicer']); assert.deepEqual(l.find(y => y.rec.id === 'b').rest, []);
});

test('opened packs: the plan uses up what it opens', () => {
  const kinds = new Map(); let waste = 0, rests = 0, used = 0;
  for (let w = 0; w < 10; w++) {
    const { set } = P.plan({ from, to: P.addDays(from, 6), batches: [], recipes: RECIPES, people, rnd: seeded(w + 40) }), x = P.leftovers({ batches: set, recipes: RECIPES, people });
    for (const [bid, l] of x.left) for (const r of l) {
      const b = set.find(y => y.id === bid), o = FOODS.get(r.id); if (r.next) { assert.ok(P.diffDays(b.start, r.next.start) <= o.open && b.start <= r.next.start, bid); } else waste += r.g / o.pack;
      if (o.unit === 'konzerva') { rests++; if (r.next) used++; }
    }
  }
  assert.ok(waste / 10 < 1.5, `packs left over in a week: ${waste / 10}`); assert.ok(rests - used <= 2, `cans left open in 10 weeks: ${rests - used} of ${rests}`);
  // Half a can at home is used.
  let n = 0; for (let w = 0; w < 6; w++) { const { set } = P.plan({ from, to: P.addDays(from, 6), batches: [], recipes: RECIPES, people, stock: new Map([['kokosmlieko', { g: 200 }]]), rnd: seeded(w + 60), tries: 20 }); n += set.some(b => byId.get(b.r).ing.some(([f]) => f === 'kokosmlieko')); }
  assert.ok(n >= 5, `coconut milk used in ${n} of 6`);
});

test('prices: every food has one, packs and pieces add up, a corrected price counts', () => {
  for (const o of FOODS.values()) {
    if (o.id === 'voda' || o.id === BREAD.food) continue; const p = PRICES.get(o.id); assert.ok(p && p.v > 0, o.id);
    assert.ok(p.unit === 'kg' || (p.unit === 'ks' ? o.piece : p.unit === 'bal' && o.pack) > 0, `${o.id} ${p.unit}`);
    const kg = cost(o.id, 1000).v; assert.ok(kg > 0.5 && kg < 35, `${o.id}: ${kg.toFixed(2)} € / kg`);
  }
  for (const id of PRICES.keys()) assert.ok(FOODS.has(id), id);
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.001, `${a} ${b}`);
  near(cost('cicer', 480).v, 1.52); near(cost('uhorka', 600).v, 1.98); near(cost('mrkva', 500).v, 0.645); near(cost('cicer', 240, { cicer: 1 }).v, 1); near(cost('cicer', 240, { cicer: 0 }).v, 0.76);
  assert.equal(cost('zeler', 100).est, false); assert.equal(cost('spenat', 100).est, true); assert.equal(cost('spenat', 100, { spenat: 5 }).est, false);
  const t = total([['cicer', 240], ['spenat', 1000]]); near(t.v, 5.26); assert.equal(t.est, 1);
  for (const [text, v] of [['1,29', 1.29], ['1.29 €', 1.29], ['2', 2], ['', 0], ['abc', null], ['-1', null], ['1,299', null], ['0', null]]) assert.equal(readEuro(text), v, text);
});

test('reading foods from text', () => {
  const f = t => Object.fromEntries(P.parseFoods(t).foods);
  assert.deepEqual(f('2 cibule, mlieko 1 l, 500 g kuracích pŕs, 6 vajec'), { cibula: 200, mlieko: 1000, kurprsia: 500, vajcia: 330 });
  assert.deepEqual(f('mlieko vajcia kuracie prsia'), { mlieko: null, vajcia: null, kurprsia: null });
  assert.deepEqual(f('mlieko 1 l vajcia 10 ks maslo'), { mlieko: 1000, vajcia: 550, maslo: null });
  assert.deepEqual(f('pol kg mletého mäsa\n1,5 kg zemiakov\n2 konzervy cícera'), { mlete: 500, zemiaky: 1500, cicer: 480 });
  assert.deepEqual(f('kyslá smotana, smotana na varenie 200 ml, červená šošovica 20 dkg'), { kyslasmotana: null, smotana: 200, cervenasosovica: 200 });
  assert.deepEqual(f('3 PL oleja, 2 strúčiky cesnaku, 1/2 brokolice'), { olej: 36, cesnak: 10, brokolica: 200 });
  assert.deepEqual(f('krájané paradajky, paradajkový pretlak, paradajky 4 ks'), { paradajkykonz: null, pretlak: null, paradajky: 400 });
  assert.deepEqual(f('mleté morčacie 400 g, kuracie stehná 1 kg, kukuričná krupica'), { mletemorka: 400, kurstehna: 1000, polenta: null });
  assert.deepEqual(f('1 cibuľa a 2 mrkvy'), { cibula: 100, mrkva: 160 });
  const p = P.parseFoods('mletá paprika, soľ, plienky, syr 200 g');
  assert.deepEqual(p.foods, [['syr', 200]]); assert.deepEqual(p.unknown, ['plienky']); assert.equal(p.spices.length, 2);
  for (const o of FOODS.values()) { if (o.id === 'voda') continue; const g = P.parseFoods(o.name.replace(/\(.*?\)/g, '')).foods; assert.ok(g.some(([id]) => id === o.id) || /file|morcacie|hovadzie|petrzlen|bravcove|feta|polotucn/.test(P.norm(o.name)), `${o.name} → ${JSON.stringify(g)}`); }
});

test('amounts in words', () => {
  const n = s => s.replace(/\u00a0/g, ' ');
  assert.equal(n(P.amount('vajcia', 330)), '6 ks');
  assert.equal(n(P.amount('cicer', 480)), '2 konzervy (480 g)');
  assert.equal(n(P.packText('mlieko', 2000)), '2× 1 l');
  assert.equal(n(P.packText('cicer', P.packed('cicer', 300))), '2× 400 g');
  assert.equal(n(P.packText('kokosmlieko', 400)), '400 ml');
  assert.equal(n(P.packText('uhorky', P.packed('uhorky', 100))), '670 g');
  assert.equal(n(P.packText('vajcia', P.packed('vajcia', 330))), '10 ks');
  assert.equal(n(P.amount('cesnak', 25)), '5 strúčikov (25 g)');
});

const nm = id => byId.get(id).name, opt = { today: '2027-01-04', who: 'Jana', name: nm };
const pb = (start, slot, r, n = 3) => ({ id: P.batchId(start, slot), start, slot, days: n, r });
test('notices: what is said about a change of the plan', () => {
  const a = [pb('2027-01-03', 'O', 'gulas'), pb('2027-01-04', 'V', 'dal', 2)], m = dayMap(a, '2027-01-04');
  assert.deepEqual(m, { '2027-01-04|O': 'gulas', '2027-01-05|O': 'gulas', '2027-01-04|V': 'dal', '2027-01-05|V': 'dal' });
  assert.equal(news(m, m, opt), null); assert.equal(news(m, { ...m }, { ...opt, gen: { from: '2027-01-04', to: '2027-01-10' } }), null);
  assert.deepEqual(news(m, dayMap([a[0], pb('2027-01-04', 'V', 'minestrone', 2)], '2027-01-04'), opt),
    { title: 'Zmena v jedálničku (Jana)', body: `Večera po 4. 1. – ut 5. 1.: Minestrone s fazuľou a cestovinou (namiesto: ${nm('dal')})`, day: '2027-01-04' });
  assert.equal(news(m, dayMap([a[1]], '2027-01-04'), { ...opt, today: '2027-01-05', who: '' }).body, 'Obed ut 5. 1.: vynechané Hovädzí guláš so zemiakmi');
  assert.equal(news(m, {}, { ...opt, today: '2027-01-06' }), null); // only the past differs
  const g = news(m, dayMap([pb('2027-01-11', 'O', 'chilli'), pb('2027-01-14', 'O', 'gulas'), pb('2027-01-11', 'V', 'dal', 2), pb('2027-01-11', 'D', 'bublanina')], '2027-01-04'), { ...opt, gen: { from: '2027-01-11', to: '2027-01-17' } });
  assert.deepEqual(g, { title: 'Nový jedálniček (Jana)', body: `po 11. 1. – ne 17. 1.\nObed: ${nm('chilli')}, ${nm('gulas')}\nVečera: ${nm('dal')}`, day: '2027-01-11' });
  const many = news({}, dayMap(['R', 'D', 'O', 'L', 'V'].flatMap(s => [pb('2027-01-05', s, 'dal'), pb('2027-01-08', s, 'gulas')]), '2027-01-04'), opt); assert.equal(many.body.split('\n').length, 7); assert.match(many.body, /Ďalšie zmeny: 4$/); assert.doesNotMatch(many.body, /namiesto/);
  // A whole new week fits into one message (Firebase takes 4096 bytes).
  for (let s = 1; s <= 10; s++) { const n = news({}, dayMap(gen({ rnd: seeded(s), tries: 5 }).set, from), { ...opt, today: from, gen: { from, to: P.addDays(from, 13) } }); assert.ok(Buffer.byteLength(JSON.stringify(n)) < 3000 && /\nObed: .+\nVečera: .+\nRaňajky: ./.test(n.body), n.body); }
});

test('notices: the key is checked, signed for and used; nothing but sending is asked for', async () => {
  const { privateKey, publicKey } = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const pem = `-----BEGIN PRIVATE KEY-----\n${Buffer.from(await crypto.subtle.exportKey('pkcs8', privateKey)).toString('base64').replace(/(.{64})/g, '$1\n')}\n-----END PRIVATE KEY-----\n`;
  const file = { type: 'service_account', project_id: 'demo', private_key_id: 'k1', private_key: pem, client_email: 'hlasenia@demo.iam.gserviceaccount.com' };
  assert.match(readKey('abc', 'demo').err, /nie je súbor/); assert.match(readKey(JSON.stringify(file), 'iny').err, /inému projektu/);
  assert.match(readKey(JSON.stringify({ ...file, client_email: 'firebase-adminsdk-x@demo.iam.gserviceaccount.com' }), 'demo').err, /hlavný kľúč/);
  const { key } = readKey(JSON.stringify(file), 'demo'), calls = [], real = globalThis.fetch; let answer = [200, {}];
  globalThis.fetch = async (url, o) => { calls.push([String(url), o]); return String(url).includes('oauth2') ? Response.json({ access_token: 'T', expires_in: 3600 }) : Response.json(answer[1], { status: answer[0] }); };
  try {
    assert.equal(await send(key, 'demo', 'F1', { title: 'A', body: 'B', day: '2027-01-04', tag: 'z' }), 'ok');
    const [h, c, s] = calls[0][1].body.get('assertion').split('.'), un = x => Buffer.from(x, 'base64url');
    assert.ok(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', publicKey, un(s), new TextEncoder().encode(`${h}.${c}`)));
    const claims = JSON.parse(un(c)); assert.equal(claims.scope, 'https://www.googleapis.com/auth/firebase.messaging'); assert.equal(claims.iss, file.client_email); assert.ok(claims.exp - claims.iat <= 3600);
    assert.equal(calls[1][0], 'https://fcm.googleapis.com/v1/projects/demo/messages:send'); assert.equal(calls[1][1].headers.authorization, 'Bearer T');
    assert.deepEqual(JSON.parse(calls[1][1].body).message.data, { title: 'A', body: 'B', day: '2027-01-04', tag: 'z' }); assert.equal(JSON.parse(calls[1][1].body).message.fid, 'F1');
    answer = [404, {}]; assert.equal(await send(key, 'demo', 'F2', { title: 'A' }), 'gone'); assert.equal(calls.length, 3); // one access for more messages
    answer = [403, { error: { message: 'no' } }]; await assert.rejects(tryKey(key, 'demo'), { code: 403 }); assert.equal(JSON.parse(calls[3][1].body).validateOnly, true);
  } finally { globalThis.fetch = real; }
});

test('notices: the service worker always shows something and opens the plan', async () => {
  const on = {}, shown = [], opened = [], posted = []; let wins = [];
  const self = { addEventListener: (k, f) => { on[k] = f; }, registration: { scope: 'https://x.test/jedalnicek/', showNotification: async (t, o) => shown.push([t, o]) }, clients: { matchAll: async () => wins, openWindow: async u => opened.push(u) } };
  new Function('self', 'location', 'caches', readFileSync(new URL('../sw.js', import.meta.url), 'utf8'))(self, { origin: 'https://x.test' }, {});
  const fire = async (k, e) => { let p; on[k]({ ...e, waitUntil: x => { p = x; } }); await p; };
  await fire('push', { data: { json: () => ({ data: { title: 'T', body: 'B', day: '2027-01-11', tag: 'z1' } }) } }); assert.equal(shown[0][0], 'T'); assert.equal(shown[0][1].tag, 'z1');
  await fire('push', { data: null }); assert.ok(shown[1][0] && shown[1][1].body);
  const n = { close() {}, data: shown[0][1].data }; await fire('notificationclick', { notification: n }); assert.deepEqual(opened, ['https://x.test/jedalnicek/?d=2027-01-11#plan']);
  let focus = 0; wins = [{ postMessage: m => posted.push(m), focus: async () => { focus++; } }]; await fire('notificationclick', { notification: n }); assert.deepEqual(posted, [{ plan: '2027-01-11' }]); assert.equal(focus, 1); assert.equal(opened.length, 1);
});

test('photos: every recipe has its own, with an author and both sizes', () => {
  assert.deepEqual(photoIds().sort(), [...RECIPES, BREAD].map(r => r.id).sort());
  const names = dir => readdirSync(new URL(`../photos/${dir}`, import.meta.url)).filter(f => f.endsWith('.webp')).sort(), used = photoIds().map(id => photoOf(id).big.split('/').pop()).sort();
  assert.equal(new Set(used).size, used.length, 'no photo is used twice');
  assert.deepEqual(names(''), used); assert.deepEqual(names('s/'), used);
  for (const id of photoIds()) { const f = photoOf(id); assert.ok(f.by.trim(), id); assert.match(f.page, /^https:\/\/www\.flickr\.com\/photos\/[^/]+\/\d+$/, id); }
  assert.equal(photoOf('own1'), null);
});

/* ---------- several meals at once ---------- */
const toCook = (id, over = {}) => { const r = [...RECIPES, BREAD].find(x => x.id === id); return { rec: r, steps: detail(r, { text: i => i, water: () => 'voda', ctx: {} }).steps, k: 1.9, now: r.keep === 1, box: r.keep > 1 ? 'Do krabičiek.' : '', fry: 'Fritéza.', pieces: 18, ...over }; };
test('cooking at once: every recipe has its times and they agree with the recipe', () => {
  assert.deepEqual(Work.workIds().sort(), [...RECIPES, BREAD].map(r => r.id).sort());
  for (const r of [...RECIPES, BREAD]) {
    const m = toCook(r.id, { k: 1, now: true, box: '' }), l = Work.tasks(m), end = [];
    assert.equal(Work.workOf(r.id).length, m.steps.length, `${r.id}: one entry for each step`);
    l.forEach((x, i) => { assert.ok(x.t && x.x && x.a >= 1, `${r.id}: ${x.t}`); assert.ok(x.pre.every(([p]) => p < i), r.id); end[i] = Math.max(0, ...x.pre.map(([p]) => end[p])) + x.a + x.w; });
    const work = l.reduce((a, x) => a + x.a, 0), long = Math.max(...end);
    assert.ok(Math.abs(work - r.act) <= 11, `${r.id}: work ${work}, the recipe says ${r.act}`);
    assert.ok(long >= r.total * 0.6 - 3 && long <= r.total * 1.5 + 25 + (r.id === 'cviklova-babovka' ? 30 : 0), `${r.id}: ${long} min, the recipe says ${r.total}`);
    assert.equal(l.some(x => x.on === 'o'), A.OVEN.has(r.id), `${r.id}: oven`);
    if (A.OVEN.has(r.id)) assert.ok(l.some(x => x.out), `${r.id}: out of the oven`);
  }
});
test('cooking at once: hands, zones and the oven are enough, nothing starts too soon', () => {
  const all = [...RECIPES, BREAD]; let s = 3; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let q = 0; q < 60; q++) {
    const ms = Array.from({ length: 2 + q % 4 }, () => toCook(all[Math.floor(rnd() * all.length)].id, { k: 0.7 + rnd() * 1.6 })), cooks = 1 + q % 2, p = Work.schedule(ms, { cooks, tries: 80 }), name = ms.map(m => m.rec.id).join(' + ');
    assert.ok(p.end <= p.apart, `${name}: ${p.end} min, one by one ${p.apart}`);
    const hands = [[], []], hob = [], oven = [];
    p.items.forEach((x, i) => {
      for (let t = x.s; t < x.s + x.a; t++) { assert.ok(!hands[x.who][t], `${name}: two things at once in minute ${t}`); hands[x.who][t] = 1; }
      assert.ok(x.who < cooks); if (x.on === 'h') for (let t = x.s; t < x.s + x.a + x.w; t++) hob[t] = (hob[t] || 0) + 1;
      if (x.on === 'o') for (let t = x.s; t < x.s + x.a + x.w; t++) (oven[t] = oven[t] || new Set()).add(x.m);
      for (const [j, wait] of x.pre) { assert.ok(j < i || p.items[j].s === x.s, name); assert.ok(x.s >= p.items[j].s + wait, `${name}: ${x.t} before ${p.items[j].t} is ready`); }
    });
    assert.ok(hob.every(n => !(n > Work.HOB)), `${name}: zones`);
    for (const o of oven) if (o) { assert.ok(o.size <= 2, name); const t = [...o].map(m => A.OVEN.get(ms[m].rec.id).t); assert.ok(Math.max(...t) - Math.min(...t) <= 10, `${name}: temperatures ${t}`); }
    if (oven.length) assert.ok(p.items.some(x => x.heat), `${name}: the oven is switched on`);
  }
});
test('cooking at once: the same choice gives the same plan, two people are quicker', () => {
  const ms = ['kari-cicer', 'bolonske', 'mrkvove-muffiny'].map(id => toCook(id)), a = Work.schedule(ms), b = Work.schedule(ms, { cooks: 2 });
  assert.deepEqual(a, Work.schedule(ms)); assert.ok(a.end < a.apart * 0.8, `${a.end} of ${a.apart}`); assert.ok(b.end < a.end); assert.deepEqual(JSON.parse(JSON.stringify(a)), a, 'can be kept in the phone');
});
test('cooking at once: the clock follows what is done, food on the heat goes first', () => {
  const { items, end } = Work.schedule(['kari-cicer', 'fazulova', 'mrkvove-muffiny'].map(id => toCook(id))), plan = items.map(x => x.s), last = s => Math.max(...s.map((t, i) => t + items[i].a + items[i].w));
  assert.deepEqual(Work.retime(items, {}, 0), plan); assert.equal(last(plan), end);
  const on = {}; items.forEach((x, i) => { assert.equal(Work.current(items, on, 1, x.s)[0], i, `step ${i} is on turn`); on[i] = x.s + x.a; assert.deepEqual(Work.retime(items, on, on[i]), plan); }); // everything on time
  assert.deepEqual(Work.current(items, on, 1, end), []);
  const late = Work.retime(items, { 0: items[0].a + 15 }, items[0].a + 15); assert.ok(last(late) > end && last(late) <= end + 15, 'a delay moves the end');
  const out = items.findIndex(x => x.out), bake = items[out].pre[0][0], before = Object.fromEntries(items.slice(0, bake + 1).map((x, i) => [i, x.s + x.a])), burn = items[bake].s + items[bake].a + items[bake].w + 5;
  const hot = Work.urgent(items, before, burn); assert.ok(hot.includes(out), 'out of the oven before anything else'); assert.equal(Work.current(items, before, 1, burn)[0], hot[0]); assert.ok(Work.retime(items, before, burn)[out] < burn + 5);
  assert.ok(Work.running(items, before, burn).some(x => x.i === bake && x.until < burn));
});
