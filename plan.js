// Pure logic, no screen and no database: calories, portions, the planner, shopping and reading foods from text.
import { serve } from './portions.js';
import { FOODS, SPICES } from './foods.js';
import { isSoup } from './recipes.js';
import { SIZES, cookedG, fit, pack } from './boxes.js';
import { ROWS } from './nutrients.js';
import { BREAD, dough } from './bread.js';

export const SLOTS = [
  { id: 'R', name: 'Raňajky', share: 0.25 },
  { id: 'D', name: 'Desiata', share: 0.10 },
  { id: 'O', name: 'Obed', share: 0.30 },
  { id: 'L', name: 'Olovrant', share: 0.10 },
  { id: 'V', name: 'Večera', share: 0.25 },
];
export const slotOf = id => SLOTS.find(s => s.id === id);
// Both snacks choose from the same recipes.
export const fits = (rec, slot) => rec.slots.includes(slot === 'L' ? 'D' : slot);

/* ---------- days ---------- */
const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return ymd(d); };
export const diffDays = (a, b) => Math.round((Date.UTC(...parts(b)) - Date.UTC(...parts(a))) / 864e5);
const parts = s => { const [y, m, d] = s.split('-').map(Number); return [y, m - 1, d]; };

/* ---------- calories ---------- */
export const ACT = [[1.4, 'Väčšinou sedím'], [1.6, 'Dosť chodím alebo 2–3× týždenne cvičím'], [1.8, 'Fyzická práca alebo šport skoro denne']];
export const GOAL = [[1, 'Udržať váhu'], [0.85, 'Pomaly schudnúť (−15 %)']];
// Breastfeeding, kcal a day on top: EFSA +500 for the first 6 months of full breastfeeding, CDC 330 to 400 and FAO about 460 when the child eats other food too;
// once or twice a day is an estimate from the amount of milk.
export const MILK = [[0, 'Nie'], [200, '1 až 2× denne (+200 kcal)'], [400, 'Viackrát denne (+400 kcal)'], [500, 'Len mliekom, do 6 mesiacov (+500 kcal)']];
const MILK_MIN = 1800; // not less than this while breastfeeding, even when losing weight
// Under 3 years: average daily need, the child eats as much as it wants.
export const KID = [['1', '1 až 2 roky', 900], ['2', '2 až 3 roky', 1100]];

export const bmr = p => 10 * p.kg + 6.25 * p.cm - 5 * p.age + (p.sex === 'm' ? 5 : -161); // Mifflin–St Jeor
export const ready = p => p.custom > 0 || (p.kg > 0 && p.cm > 0 && p.age > 0);
export function target(p) {
  if (p.sex === 'd') return (KID.find(k => k[0] === String(p.age)) || KID[1])[2];
  if (p.custom > 0) return Math.round(p.custom);
  const b = bmr(p), milk = p.sex === 'f' && p.milk > 0 ? p.milk : 0;
  return Math.round(Math.max(b, b * (p.act || 1.4) * (p.goal || 1) + milk, milk && MILK_MIN) / 10) * 10; // never below what the body needs at rest
}

/* ---------- portions ---------- */
export const nutr = ing => {
  const t = { kcal: 0, p: 0, c: 0, f: 0, g: 0 };
  for (const [id, g] of ing) {
    const o = FOODS.get(id); if (!o) continue;
    t.kcal += o.kcal * g / 100; t.p += o.p * g / 100; t.c += o.c * g / 100; t.f += o.f * g / 100; t.g += g * o.cook;
  }
  return t;
};
// Every value of the table for these ingredients: { kcal, kj, f, sat, ... }. A portion is its part of it.
export function values(ing) {
  const t = Object.fromEntries(ROWS.map(r => [r.k, 0]));
  for (const [id, g] of ing) { const o = FOODS.get(id); if (o) for (const k in t) if (k !== 'kj') t[k] += o[k] * g / 100; }
  t.kj = t.kcal * 4.184;
  return t;
}
// The same for everything a person eats in a day. scs: results of scale() for that day, extra: things on top, of which only energy and protein are known.
export function dayValues(scs, extra, n) {
  const all = scs.map(sc => [sc, values(sc.ing)]);
  return Array.from({ length: n }, (_, i) => {
    const t = values([]);
    for (const [sc, v] of all) for (const k in t) t[k] += v[k] * sc.per[i].part;
    for (const x of extra) if (x.who === i) { t.kcal += x.kcal; t.p += x.p || 0; }
    t.kj = t.kcal * 4.184;
    return t;
  });
}
// Amounts that make sense in a kitchen: what comes in pieces is used whole, nobody wants half a pepper left. Only a can may be halved, when a whole one
// would change the meal too much; the plan then finds another meal for the rest. A pinch of something (under 30 % of a piece) stays in grams.
export function roundG(id, g) {
  const o = FOODS.get(id), n = o && o.unit ? g / o.piece : 0;
  if (id === 'vajcia' || n >= 0.3) {
    const whole = Math.max(1, Math.round(n));
    return (o.unit === 'konzerva' && Math.abs(whole - n) > n / 3 + 0.001 ? 0.5 : whole) * o.piece;
  }
  const step = g < 20 ? 1 : g < 100 ? 5 : g < 1000 ? 10 : 50;
  return Math.max(1, Math.round(g / step) * step);
}
// How much of a recipe to cook so that everyone gets the calories of that meal. With the first day known, whoever had
// something on top of the plan gets less on that day. per: portions on the n-th day, one: that day's part of the whole.
export function scale(rec, slot, days, people, start = '', n = 0) {
  const base = nutr(rec.ing).kcal || 1, share = slotOf(slot).share, add = l => l.reduce((a, b) => a + b, 0);
  const want = Array.from({ length: days }, (_, d) => people.map(p => p.kcal * share - (start && p.cut ? p.cut(addDays(start, d), slot) : 0)));
  const all = add(want.map(add)) || 1, mine = want[n], sum = add(mine) || 1;
  // Whole pieces first, the rest then makes up for what was rounded, by a few per cent at most.
  const k0 = all / base, inPieces = ([id, g]) => !!FOODS.get(id).unit, whole = rec.ing.filter(inPieces).map(([id, g]) => [id, roundG(id, g * k0)]), loose = nutr(rec.ing.filter(x => !inPieces(x))).kcal;
  const k = loose ? Math.min(1.15, Math.max(0.85, (all - nutr(whole).kcal) / (loose * k0))) * k0 : k0;
  const ing = rec.ing.map(x => [x[0], roundG(x[0], x[1] * (inPieces(x) ? k0 : k))]);
  const t = nutr(ing); t.g = add(ing.map(([id, g]) => cookedG(rec, id, g)));
  return {
    ing, total: t, one: sum / all,
    per: people.map((p, i) => {
      const k = mine[i] / all;
      return { ...p, part: k, share: mine[i] / sum, kcal: t.kcal * k, p: t.p * k, c: t.c * k, f: t.f * k, g: t.g * k };
    }),
  };
}

// What is on the plate of each person on the n-th day, see serve() in portions.js.
export const portions = (rec, slot, days, people, start = '', n = 0) => serve(rec, Array.from({ length: days }, (_, d) => scale(rec, slot, days, people, start, d)), n);

/* ---------- boxes ---------- */
// Boxes for a cooking that lasts several days: { rows: [{ name, ml, size, n, left }], apart: [food ids], n }.
// ml: food in one portion, size: of the box in ml, left(d): how many of them are still full on the d-th day.
// all: also the portions of the first day are packed, otherwise they are eaten right after cooking.
export function boxesFor(rec, slot, days, people, start = '', { sizes = SIZES, all = true } = {}) {
  if (days < 2) return { rows: [], apart: [], n: 0 };
  const sc = Array.from({ length: days }, (_, n) => scale(rec, slot, days, people, start, n)), { main, together, apart } = pack(rec, sc[0].ing);
  const packed = sc.map((s, n) => [s, n]).slice(all ? 0 : 1), rows = [];
  if (main > 0) people.forEach((p, i) => {
    const by = new Map(); // a day with a smaller portion may do with a smaller box
    for (const [s, n] of packed) {
      const ml = main * s.per[i].part, [size, k] = fit(ml, sizes), key = `${size}x${k}`, o = by.get(key);
      if (o) { o.on.push(n); o.ml = Math.max(o.ml, ml); } else by.set(key, { ml, size, k, on: [n] });
    }
    for (const o of by.values()) rows.push({ name: p.name, ml: o.ml, size: o.size, n: o.on.length * o.k, left: d => o.on.filter(n => n >= d).length * o.k });
  });
  for (const t of together) {
    const ml = t.ml * packed.reduce((a, [s]) => a + s.one, 0), [size, n] = fit(ml, sizes);
    rows.push({ name: t.label, shared: true, ml, size, n, left: () => n });
  }
  return { rows, apart, n: rows.reduce((a, r) => a + r.n, 0) };
}
// How many boxes of each size: [[size, number]], the largest first.
export function tally(rows, count = r => r.n) {
  const m = new Map(); for (const r of rows) if (count(r) > 0) m.set(r.size, (m.get(r.size) || 0) + count(r));
  return [...m].sort((a, b) => b[0] - a[0]);
}
// How many boxes of each size have to be at home so that they are enough on every day from `from` on.
export function boxesAtOnce({ batches, recipes, people, from, days, opts }) {
  const byId = new Map(recipes.map(r => [r.id, r])), most = new Map(), end = addDays(from, days);
  const l = batches.filter(b => byId.has(b.r) && b.start < end && endOf(b) > from).map(b => ({ b, rows: boxesFor(byId.get(b.r), b.slot, b.days, people, b.start, opts).rows }));
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i), full = l.filter(({ b }) => b.start <= d && d < endOf(b)).flatMap(({ b, rows }) => rows.map(r => ({ size: r.size, n: r.left(diffDays(b.start, d)) })));
    for (const [size, n] of tally(full)) most.set(size, Math.max(most.get(size) || 0, n));
  }
  return [...most].sort((a, b) => b[0] - a[0]);
}

/* ---------- on top of the plan ---------- */
// For example a protein shake: { who: index of the person, name, kcal, p, day, from: the first meal made smaller ('' = none),
// daily: every day since `day` up to `to` without the days in `skip`, first: `from` for the first of them }.
export const extrasOn = (list, day) => list.filter(x => x.daily ? x.day <= day && !(x.to && day > x.to) && !(x.skip || []).includes(day) : x.day === day);
const MOST = 0.5; // no meal gets smaller than a half
// How many kcal less a person gets at this meal.
export function cutOf(list, who, kcal, day, slot) {
  let c = 0; const at = SLOTS.findIndex(s => s.id === slot);
  for (const x of extrasOn(list, day)) {
    if (x.who !== who) continue;
    const i = SLOTS.findIndex(s => s.id === (x.daily && x.day === day && x.first !== undefined ? x.first : x.from));
    if (i >= 0 && i <= at) c += x.kcal * SLOTS[at].share / SLOTS.slice(i).reduce((a, s) => a + s.share, 0);
  }
  return Math.min(c, kcal * SLOTS[at].share * MOST);
}
export const withExtras = (people, list) => people.map((p, i) => list.some(x => x.who === i) ? { ...p, cut: (day, slot) => cutOf(list, i, p.kcal, day, slot) } : p);
// The first meal still to be eaten at this hour.
export const nextSlot = h => h < 9 ? 'R' : h < 11 ? 'D' : h < 14 ? 'O' : h < 17 ? 'L' : h < 21 ? 'V' : '';

/* ---------- plan ---------- */
// A batch is one cooking that lasts several days: { id, slot, start: 'YYYY-MM-DD', days, r: recipe id, cooked }.
export const endOf = b => addDays(b.start, b.days); // first day after it
export const batchId = (start, slot) => `${start}_${slot}`;
export const batchAt = (batches, day, slot) => batches.find(b => b.slot === slot && b.start <= day && day < endOf(b)) || null;

// Puts a batch into the plan and makes room for it: what it covers is cut from the others.
export function insertBatch(batches, nb) {
  const end = endOf(nb), set = [], del = [];
  for (const b of batches) {
    if (b.slot !== nb.slot || b.start >= end || endOf(b) <= nb.start) continue;
    if (b.start < nb.start) set.push({ ...b, days: diffDays(b.start, nb.start) });
    else {
      if (b.id !== nb.id) del.push(b.id);
      const left = diffDays(end, endOf(b));
      if (left > 0) set.push({ ...b, id: batchId(end, b.slot), start: end, days: left });
    }
  }
  set.push(nb);
  return { set, del };
}

// Lunch and dinner can trade places, and so can the two snacks; breakfast only with breakfast, unless the recipe is for both.
export const suits = (rec, slot) => fits(rec, slot) || ('OV'.includes(slot) && /[OV]/.test(rec.slots));
export const movable = (b, today) => !b.cooked && endOf(b) > today;
// Moves the meal a to another place of the plan. to: another batch, the two trade places, or an empty { slot, start }.
// Each takes over the days of the other. When it does not keep for so long, both stay as long as they were and what is between them moves by a day or two;
// where that is not possible (lunch with dinner, something cooked between them), the last days stay empty.
// Returns { set, del, kind: swap | shift | hole | move | short, hole: { slot, start } } or { err: same | done | slot | past }.
export function moveMeal(a, to, { batches, recipes, today }) {
  const rec = b => recipes.find(r => r.id === b.r), ra = rec(a), put = (b, slot, start, days) => ({ id: batchId(start, slot), slot, start, days, r: b.r, cooked: false });
  const out = (set, old, kind, hole) => ({ set, del: old.map(b => b.id).filter(id => !set.some(b => b.id === id)), kind, ...(hole ? { hole } : {}) });
  if (!movable(a, today)) return { err: 'done' };
  if (!to.r) {
    if (to.start < today) return { err: 'past' };
    if (!suits(ra, to.slot)) return { err: 'slot' };
    const rest = batches.filter(b => b.id !== a.id); let n = 0; while (n < a.days && !batchAt(rest, addDays(to.start, n), to.slot)) n++;
    return n ? out([put(a, to.slot, to.start, n)], [a], n < a.days ? 'short' : 'move') : { err: 'same' };
  }
  if (to.id === a.id) return { err: 'same' };
  if (!movable(to, today)) return { err: 'done' };
  const rt = rec(to); if (!suits(ra, to.slot) || !suits(rt, a.slot)) return { err: 'slot' };
  const spot = b => { const start = b.start < today ? today : b.start; return { slot: b.slot, start, days: diffDays(start, endOf(b)) }; }, pa = spot(a), pt = spot(to); // days that are over do not count
  if (ra.keep >= pt.days && rt.keep >= pa.days) return out([put(a, pt.slot, pt.start, pt.days), put(to, pa.slot, pa.start, pa.days)], [a, to], 'swap');
  if (a.slot === to.slot) {
    const [x, y] = a.start < to.start ? [a, to] : [to, a], px = spot(x), py = spot(y), by = py.days - px.days, mid = batches.filter(b => b.slot === a.slot && b.start > x.start && b.start < y.start);
    if (mid.every(b => movable(b, today))) return out([put(y, px.slot, px.start, py.days), ...mid.map(b => put(b, b.slot, addDays(b.start, by), b.days)), put(x, py.slot, addDays(py.start, by), px.days)], [x, ...mid, y], mid.length ? 'shift' : 'swap');
  }
  const na = Math.min(pt.days, ra.keep), nt = Math.min(pa.days, rt.keep), [p, n] = na < pt.days ? [pt, na] : [pa, nt];
  return out([put(a, pt.slot, pt.start, na), put(to, pa.slot, pa.start, nt)], [a, to], 'hole', { slot: p.slot, start: addDays(p.start, n) });
}

// People count a stock of unknown amount (g: null) as enough.
export const stockHas = (stock, id) => { const s = stock.get(id); return !!s && (s.g === null || s.g > 0.5); };
// How much of a recipe is at home, and what is missing.
export function cover(ing, stock) {
  const list = ing.filter(([id]) => id !== 'voda'); let sum = 0; const missing = [], have = [];
  for (const [id, g] of list) {
    const s = stock.get(id), q = !s ? 0 : s.g === null ? 1 : Math.min(1, Math.max(0, s.g) / g);
    sum += q; if (q < 0.9) missing.push([id, g - (s && s.g > 0 ? s.g : 0)]); if (q > 0) have.push(id);
  }
  return { part: list.length ? sum / list.length : 0, missing, have };
}

/* ---------- opened packs ---------- */
// What happens with the packs of one food that does not keep after opening. uses: [[day number, grams]] in the order of cooking, home: grams at home.
// waste: what nobody eats, in packs. What is opened at the end of the plan may still be eaten, so it counts only partly.
// buy: packs needed from the shop. rest, when given, gets for each use [grams left open after it, index of the use that takes them or -1].
const CRUMB = 0.1; // less than a tenth of a pack is not worth another pack, and not a leftover either
export function opened(id, uses, home = 0, rest = null) {
  const { pack, open } = FOODS.get(id), crumb = pack * CRUMB; let full = Math.floor((home + crumb) / pack), left = Math.max(0, home - full * pack), since = Infinity, by = -1, waste = 0, buy = 0;
  if (left <= crumb) left = 0;
  for (let i = 0; i < uses.length; i++) {
    const [day, g] = uses[i]; let need = g;
    if (left && day - since > open) { waste += left; left = 0; }
    if (left) { if (rest && by >= 0) rest[by][1] = i; const t = Math.min(left, need); left -= t; need -= t; }
    while (need > crumb) { if (full > 0) full--; else buy++; since = day; const t = Math.min(pack, need); left = pack - t; need -= t; }
    if (left <= crumb) left = 0;
    if (rest) rest[i] = [left, -1];
    by = left ? i : -1;
  }
  return { buy, waste: (waste + left * 0.6) / pack };
}
// The same for all such foods while meals are being chosen. batches: what is in the plan already, day: how much more is wasted when rec is cooked too.
function restOf(batches, byId, people, stock, zero) {
  const use = new Map(), memo = new Map(), home = id => { const s = stock.get(id); return s && s.g > 0 ? s.g : 0; };
  const need = (rec, slot, days) => { // what rec takes from such packs; what is at home in an unknown amount is left out
    const k = rec.id + slot + days; let v = memo.get(k);
    if (!v) memo.set(k, v = scale(rec, slot, days, people).ing.filter(([id]) => FOODS.get(id).open && !(stock.has(id) && stock.get(id).g === null)));
    return v;
  };
  const get = id => { let u = use.get(id); if (!u) { const h = home(id); use.set(id, u = { l: [], w: h ? opened(id, [], h).waste : 0, h }); } return u; };
  const put = (u, day, g) => { let i = u.l.length; while (i && u.l[i - 1][0] > day) i--; return [...u.l.slice(0, i), [day, g], ...u.l.slice(i)]; };
  const add = (rec, slot, days, start) => { const day = diffDays(zero, start); for (const [id, g] of need(rec, slot, days)) { const u = get(id), l = put(u, day, g); use.set(id, { l, w: opened(id, l, u.h).waste, h: u.h }); } };
  for (const id of stock.keys()) if (FOODS.has(id) && FOODS.get(id).open && home(id)) get(id);
  for (const b of batches) if (!b.cooked && byId.has(b.r)) add(byId.get(b.r), b.slot, b.days, b.start);
  const first = new Map(use);
  return {
    add, reset: () => { use.clear(); for (const [id, u] of first) use.set(id, u); },
    sum: () => { let w = 0; for (const u of use.values()) w += u.w; return w; },
    change: (rec, slot, days, start) => { // { up: newly wasted, down: saved, both in packs, by: foods of which it takes the rest }
      const day = diffDays(zero, start), by = []; let up = 0, down = 0;
      for (const [id, g] of need(rec, slot, days)) { const u = get(id), d = opened(id, put(u, day, g), u.h).waste - u.w; if (d > 0) up += d; else if (d < -CRUMB) { down -= d; by.push(id); } }
      return { up, down, by };
    },
  };
}
/* ---------- bread baked at home ---------- */
// When to bake so that there is bread for the meals still to be cooked from day `from` on: the day before the meal that would run short (or at once), for three days of meals together.
// A few slices missing are not worth another baking. They look like batches of the plan, but are never saved in it:
// { id, slot: BAKE, start, days: 1, r, n: how many doughs, for: [the meals it is baked for] }
export const BAKE = 'P';
export function bakings({ batches, recipes, people, stock = new Map(), from }) {
  const s = stock.get(BREAD.food), byId = new Map(recipes.map(r => [r.id, r])), crumb = BREAD.yield * CRUMB, out = []; if (s && s.g === null) return out;
  const uses = batches.filter(b => !b.cooked && b.start >= from && byId.has(b.r) && byId.get(b.r).ing.some(([id]) => id === BREAD.food)).sort(order)
    .map(b => [b, scale(byId.get(b.r), b.slot, b.days, people, b.start).ing.find(([id]) => id === BREAD.food)[1]]);
  let have = s ? s.g : 0;
  uses.forEach(([b, g], i) => {
    if (g - have > crumb) {
      const until = addDays(b.start, 2), all = uses.slice(i).filter(([x]) => x.start <= until).reduce((a, x) => a + x[1], 0), before = addDays(b.start, -1), start = before < from ? from : before;
      const n = Math.max(1, Math.ceil((all - have) / BREAD.yield - CRUMB)); have += n * BREAD.yield;
      out.push({ id: batchId(start, BAKE), slot: BAKE, start, days: 1, r: BREAD.id, n, for: [] });
    }
    have = Math.max(0, have - g); if (out.length) out[out.length - 1].for.push(b);
  });
  return out;
}
// What a batch of the plan or a baking takes from the kitchen.
const takes = (b, byId, people) => b.slot === BAKE ? dough(b.n) : scale(byId.get(b.r), b.slot, b.days, people, b.start).ing;

// What stays open after meals that are still to be cooked, and which of them take it. bake: the bakings among them.
// { left: batch id → [{ id, g, next: batch which takes it or null, until: the last day it keeps }], take: batch id → [{ id, g, from: batch which opened it }] }
export function leftovers({ batches, recipes, people, stock = new Map(), bake = [] }) {
  const byId = new Map(recipes.map(r => [r.id, r])), list = [...batches.filter(b => !b.cooked && byId.has(b.r)), ...bake].sort(order), use = new Map(), left = new Map(), take = new Map();
  const note = (m, b, x) => { if (!m.has(b.id)) m.set(b.id, []); m.get(b.id).push(x); };
  for (const b of list) for (const [id, g] of takes(b, byId, people)) {
    const s = stock.get(id); if (!FOODS.get(id).open || (s && s.g === null)) continue;
    if (!use.has(id)) use.set(id, []); use.get(id).push([b, g]);
  }
  for (const [id, l] of use) {
    const s = stock.get(id), rest = []; opened(id, l.map(([b, g]) => [diffDays(list[0].start, b.start), g]), s && s.g > 0 ? s.g : 0, rest);
    rest.forEach(([g, n], i) => { if (!g) return; const b = l[i][0], next = n >= 0 ? l[n][0] : null; note(left, b, { id, g, next, until: addDays(b.start, FOODS.get(id).open) }); if (next) note(take, next, { id, g, from: b }); });
  }
  return { left, take };
}
const order = (a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : SLOTS.findIndex(s => s.id === a.slot) - SLOTS.findIndex(s => s.id === b.slot);

const MAINS = ['O', 'V'];
export const weekend = d => [0, 6].includes(toDate(d).getDay());
const FAVOURITE = ['miesane-vajicka', 'volske-oka']; // asked for by name, so they come more often
const RARE = ['fazula', 'cicer', 'tekvica', 'cvikla']; // not twice within a few days, not even at different meals
const eggs = r => r.ing.some(([f, g]) => f === 'vajcia' && g >= 200);
const gapDays = (b, start, days) => { // full days between two cookings; 0 = they touch or overlap
  const e = endOf(b), e2 = addDays(start, days);
  return b.start >= e2 ? diffDays(e2, b.start) : e <= start ? diffDays(e, start) : 0;
};

// On average over several days, a rich meal is fine when lighter ones are around it: saturated fat under a tenth of the energy (WHO).
// Leaving out cheese would take the calcium away too, so that is watched together with it: 41 mg in 100 kcal is 950 mg in 2 300 kcal.
export const SAT = 10, CALCIUM = 41;
const foodMemo = new WeakMap();
// Of a recipe: { sat: % of the energy which comes from saturated fat, ca: mg of calcium in 100 kcal }.
export function richness(rec) {
  let v = foodMemo.get(rec);
  if (!v) { const t = values(rec.ing), e = t.kcal || 1; foodMemo.set(rec, v = { sat: t.sat * 900 / e, ca: t.ca * 100 / e }); }
  return v;
}
// The same for everything eaten on the days from..to, days: how many days' worth of food it is. list: [{ b, rec }]
export function averageOf(list, from, to) {
  let sat = 0, ca = 0, all = 0; const after = addDays(to, 1);
  for (const { b, rec } of list) {
    if (!rec || b.start >= after || endOf(b) <= from) continue;
    const e = diffDays(b.start > from ? b.start : from, endOf(b) < after ? endOf(b) : after) * slotOf(b.slot).share, q = richness(rec);
    sat += e * q.sat; ca += e * q.ca; all += e;
  }
  return all ? { sat: sat / all, ca: ca / all, days: all } : { sat: 0, ca: 0, days: 0 };
}
// Cost of a whole plan: a little under the limit is the aim, so that changing a meal by hand does not break it.
const AIM = SAT - 0.4;
const averageCost = a => Math.max(0, a.sat - AIM + 0.8) * 120 + Math.max(0, CALCIUM - a.ca) * 14;
// Running account while meals are being chosen: how much is over the limits so far, and after one more cooking. A rich meal costs something only
// when lighter ones have not made room for it, otherwise some recipes would never come up.
const account = a => ({ sat: (a.sat - AIM) * a.days, ca: (CALCIUM - a.ca) * a.days });
const added = (acc, rec, slot, days) => { const q = richness(rec), e = slotOf(slot).share * days; return { sat: acc.sat + e * (q.sat - AIM), ca: acc.ca + e * (CALCIUM - q.ca) }; };
const overCost = (acc, k) => Math.max(0, acc.sat) * k + Math.max(0, acc.ca) * 0.35;

// What is around a place of the plan (history and plan), with the days between; the same for every recipe tried there.
const around = (placed, start, days) => placed.filter(x => x.rec).map(x => ({ ...x, gap: gapDays(x.b, start, days) }));
// Cost of cooking rec at this place of the plan; lower is better. placed: from around().
function cost(rec, slot, start, days, placed, ctx, work = !weekend(start)) {
  const rest = ctx.rest.change(rec, slot, days, start);
  let c = (rest.up * 15 - rest.down * 60) * (slot === 'R' && rec.keep === 1 ? 0.4 : 1), busy = 0; // busy: minutes of work already planned for that day
  for (const { b, rec: o, gap } of placed) {
    if (b.start === start && b.slot !== slot) busy += o.act;
    if (o.id === rec.id) c += gap < 7 ? 150 : gap < 14 ? 60 : gap < 21 ? 25 : gap < 30 ? 8 : 0;
    if (gap < 5 && RARE.some(f => !rest.by.includes(f) && o.ing.some(x => x[0] === f) && rec.ing.some(x => x[0] === f))) c += 30; // unless it finishes a can
    if (gap > 0) continue;
    if (eggs(rec) && eggs(o)) c += 16;
    const main = MAINS.includes(slot) && MAINS.includes(b.slot), snack = 'DL'.includes(slot) && 'DL'.includes(b.slot);
    if (main || snack || b.slot === slot) {
      if (o.main === rec.main) c += main ? 28 : 14;
      if (main && o.side === rec.side) c += 12;
      if (main && o.soup && rec.soup) c += 24;
    }
    if (main && b.slot !== slot && b.start === start) c += 10; // two big cookings in one day
  }
  c += Math.max(0, busy + rec.act - (work ? 40 : 70)) * 0.7;
  // Weekend mornings are for what is best straight from the pan, above all eggs; on weekdays there is no time for that.
  if (slot === 'R' && rec.keep === 1) c += work ? 30 : FAVOURITE.includes(rec.id) ? -75 : eggs(rec) ? -55 : -40;
  if (work) c += Math.max(0, rec.total - 50) / 4 + Math.max(0, rec.act - 20) / 2;
  c += overCost(added(ctx.acc, rec, slot, days), ctx.strict);
  const cv = ctx.cover(rec, slot, days);
  c -= cv.part * 30;
  for (const id of cv.have) if (ctx.soon.has(id)) c -= 22;
  return c;
}

// A week should have fish and legumes, not too much red meat and some days without meat.
function weekCost(mains, days) {
  const w = Math.max(1, days / 7), n = k => mains.filter(r => r && r.main === k).length;
  let c = 0;
  if (n('ryba') < 1) c += 220; if (n('ryba') > 2 * w) c += 25;
  if (n('strukoviny') < 1) c += 180;
  c += Math.max(0, n('sladke') - w) * 30;
  c += Math.max(0, n('maso') - 2 * w) * 30 + Math.max(0, n('hydina') - 2 * w) * 15;
  if (mains.filter(r => r && !['maso', 'hydina', 'ryba'].includes(r.main)).length < 2) c += 20;
  return c;
}

// Eggs on Saturday or on Sunday morning, every weekend. picks: [[start, recipe]] of breakfasts
function eggCost(picks) {
  const by = new Map(); for (const [start, rec] of picks) if (weekend(start)) { const sat = toDate(start).getDay() ? start : addDays(start, -1); by.set(sat, by.get(sat) || eggs(rec)); }
  return [...by.values()].filter(x => !x).length * 80;
}

// Soup is cooked twice a week, Monday to Sunday. Picks the places for it at random: never two soups on one day, soups that stay count too.
// Returns { at: set of places, c: cost }.
export const SOUPS = 2;
function soupPlaces(gaps, kept, from, to, rnd) {
  const at = new Set(), busy = [...kept], on = (a, b) => a.start < endOf(b) && b.start < endOf(a); let c = 0;
  const monday = d => addDays(d, -((toDate(d).getDay() + 6) % 7));
  for (let w = monday(from); w <= to; w = addDays(w, 7)) {
    const a = w < from ? from : w, z = addDays(w, 6) > to ? to : addDays(w, 6), inWeek = b => b.start >= w && b.start < addDays(w, 7);
    // A part of a week gets its share, seven days always give two.
    let want = Math.min(SOUPS - kept.filter(inWeek).length, Math.round(SOUPS * (diffDays(a, z) + 1) / 7));
    const free = gaps.filter(g => MAINS.includes(g.slot) && g.start >= a && g.start <= z).map(g => [rnd(), g]).sort((x, y) => x[0] - y[0]);
    for (const [, g] of free) {
      if (want <= 0) break;
      if (busy.some(b => on(b, g))) continue;
      if (busy.some(b => endOf(b) === g.start || endOf(g) === b.start)) c += 10; // better with a break between them
      at.add(g); busy.push(g); want--;
    }
    c += Math.max(0, want) * 80;
  }
  return { at, c };
}

// Whether one of these foods is in the recipe, also inside the bread baked for it.
export const hasFood = (rec, ids) => rec.ing.some(([id]) => ids.includes(id) || (id === BREAD.food && BREAD.ing.some(([x]) => ids.includes(x))));
export const allowed = (rec, exclude, banned) => !banned.includes(rec.id) && !hasFood(rec, exclude);

// Fills the days from..to (both included). Cooked meals and those started before `from` stay, the rest is planned anew.
// Returns { set: [batches], del: [ids] }.
export function plan({ from, to, batches, recipes, people, stock = new Map(), exclude = [], banned = [], rnd = Math.random, tries = 60 }) {
  const pool = recipes.filter(r => allowed(r, exclude, banned)), byId = new Map(recipes.map(r => [r.id, r]));
  const keep = batches.filter(b => b.cooked || b.start < from || b.start > to);
  const gone = batches.filter(b => !keep.includes(b));
  const memo = new Map(), soon = new Set([...stock].filter(([id, s]) => s.soon && stockHas(stock, id)).map(([id]) => id));
  const near = addDays(from, -30), past = keep.filter(b => endOf(b) > near).map(b => ({ b, rec: byId.get(b.r) }));
  const ctx = {
    soon, strict: 11, rest: restOf(keep.filter(b => b.start > addDays(from, -8) && b.start < addDays(to, 8)), byId, people, stock, from),
    cover: (rec, slot, days) => {
      const k = rec.id + slot + days; let v = memo.get(k);
      if (!v) memo.set(k, v = cover(scale(rec, slot, days, people).ing, stock));
      return v;
    },
  };
  // Empty places: each meal is cooked for 3 or 2 days, breakfast on Saturday and on Sunday for one. Lunch starts with 3 and dinner with 2, so they are not cooked on the same day.
  const gaps = [];
  for (const { id: slot } of SLOTS) {
    let day = from, long = slot === 'O' || slot === 'R' || slot === 'L';
    while (day <= to) {
      const b = batchAt(keep, day, slot);
      if (b) { day = endOf(b); continue; }
      if (slot === 'R' && weekend(day)) { gaps.push({ slot, start: day, days: 1 }); day = addDays(day, 1); continue; }
      const sat = slot === 'R' ? [addDays(day, 6 - toDate(day).getDay())] : [];
      const next = [...sat, ...keep.filter(k => k.slot === slot && k.start > day).map(k => k.start)].sort()[0];
      const room = Math.min(next ? diffDays(day, next) : 99, diffDays(day, to) + 1);
      let n = room <= 3 ? room : room === 4 ? 2 : long ? 3 : 2;
      if (n === 1 && !(next && diffDays(day, next) < 2)) n = 2; // the last cooking may reach one day past the end
      gaps.push({ slot, start: day, days: n });
      long = !long; day = addDays(day, n);
    }
  }
  gaps.sort((a, b) => MAINS.includes(b.slot) - MAINS.includes(a.slot) || (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  const soupKept = past.filter(x => x.rec && x.rec.soup && MAINS.includes(x.b.slot)).map(x => x.b);
  const acc0 = account(averageOf(past, from, to)); // what stays in the plan
  let best = null;
  for (let t = 0; t < (gaps.length ? tries : 0); t++) {
    const placed = [...past], picks = [], soup = soupPlaces(gaps, soupKept, from, to, rnd); let sum = soup.c;
    ctx.acc = acc0; ctx.rest.reset();
    const used = new Set(); // food at home that should be used first counts once
    for (const g of gaps) {
      let top = null, topC = Infinity, real = 0; const near = around(placed, g.start, g.days), work = !weekend(g.start);
      const can = pool.filter(rec => fits(rec, g.slot) && rec.keep >= g.days), kind = MAINS.includes(g.slot) ? can.filter(rec => !!rec.soup === soup.at.has(g)) : can;
      for (const rec of kind.length ? kind : can) {
        let c = cost(rec, g.slot, g.start, g.days, near, ctx, work);
        for (const id of ctx.cover(rec, g.slot, g.days).have) if (used.has(id)) c += 22;
        const j = c + rnd() * 18;
        if (j < topC) { topC = j; top = rec; real = c; }
      }
      if (!top) continue;
      const b = { id: batchId(g.start, g.slot), slot: g.slot, start: g.start, days: g.days, r: top.id, cooked: false };
      for (const id of ctx.cover(top, g.slot, g.days).have) if (soon.has(id)) used.add(id);
      placed.push({ b, rec: top }); picks.push(b); sum += real; ctx.acc = added(ctx.acc, top, g.slot, g.days); ctx.rest.add(top, g.slot, g.days, g.start);
    }
    const mains = placed.filter(({ b }) => MAINS.includes(b.slot) && endOf(b) > from && b.start <= to).map(x => x.rec);
    sum += weekCost(mains, diffDays(from, to) + 1);
    sum += averageCost(averageOf(placed, from, to)) + ctx.rest.sum() * 110 + eggCost(placed.filter(x => x.rec && x.b.slot === 'R' && x.b.start >= from).map(x => [x.b.start, x.rec]));
    if (!best || sum < best.sum) best = { sum, picks };
  }
  const set = best ? best.picks : [], ids = new Set(set.map(b => b.id));
  return { set, del: gone.map(b => b.id).filter(id => !ids.has(id)) };
}

// Other recipes for the place of batch b, the best ones first.
export function others(b, { batches, recipes, people, stock = new Map(), exclude = [], banned = [] }) {
  const byId = new Map(recipes.map(r => [r.id, r])), placed = around(batches.filter(x => x.id !== b.id).map(x => ({ b: x, rec: byId.get(x.r) })), b.start, b.days);
  const soon = new Set([...stock].filter(([, s]) => s.soon).map(([id]) => id));
  const acc = account(averageOf(placed, addDays(b.start, -3), addDays(endOf(b), 2))); // the days around
  const around8 = batches.filter(x => x.id !== b.id && x.start > addDays(b.start, -8) && x.start < addDays(b.start, 8));
  const ctx = { soon, acc, strict: 4, rest: restOf(around8, byId, people, stock, b.start), cover: (rec, slot, days) => cover(scale(rec, slot, days, people, b.start).ing, stock) };
  return recipes.filter(r => r.id !== b.r && fits(r, b.slot) && r.keep >= b.days && allowed(r, exclude, banned))
    .map(rec => ({ rec, c: cost(rec, b.slot, b.start, b.days, placed, ctx), cover: ctx.cover(rec, b.slot, b.days), rest: ctx.rest.change(rec, b.slot, b.days, b.start).by, again: placed.some(x => x.rec.id === rec.id && x.gap < 14) }))
    .sort((x, y) => x.c - y.c)
    .reduce(mix, []).sort(byCost);
}
const byCost = (x, y) => (x.c + x.more) - (y.c + y.more);
// The same kind of food is spread out, so the first few offer a real choice. Takes a list sorted by c.
const mix = (l, x) => [...l, { ...x, more: 12 * l.filter(y => y.rec.main === x.rec.main).length }];

// A surprise from the list of others(): at random from its better half, so it still suits the days around, and not what was eaten in the last two weeks.
// seen: recipes already offered, they come again only when all the others have been; the chosen one is added to it.
export function surprise(list, seen = new Set(), rnd = Math.random) {
  const fresh = list.filter(x => !x.again), pool = (fresh.length > 1 ? fresh : list).slice(0, Math.max(12, Math.ceil(list.length / 2)));
  let l = pool.filter(x => !seen.has(x.rec.id));
  if (!l.length) { const last = [...seen].pop(); seen.clear(); l = pool.filter(x => x.rec.id !== last); if (!l.length) l = pool; }
  const x = l[Math.floor(rnd() * l.length)]; if (x) seen.add(x.rec.id);
  return x;
}

// The fast ones from the list of others(): what needs the least time and shopping goes first, sweet meals later.
export const QUICK = 30;
export const quick = list => list.filter(x => x.rec.total <= QUICK)
  .map(x => ({ ...x, c: x.c + x.rec.total * 2.5 + x.cover.missing.length * 5 + (x.rec.main === 'sladke' ? 30 : 0) }))
  .sort((x, y) => x.c - y.c).reduce(mix, []).sort(byCost);

// What can be cooked from the food at home, for 2 days if it keeps: the least shopping first.
export function fromStock({ recipes, people, stock, exclude = [], banned = [] }) {
  return recipes.filter(r => allowed(r, exclude, banned)).map(rec => {
    const slot = rec.slots[0], cv = cover(scale(rec, slot, Math.min(2, rec.keep), people).ing, stock);
    const soon = cv.have.filter(id => stock.get(id).soon).length;
    return { rec, slot, ...cv, rank: cv.part + soon * 0.25 - cv.missing.length * 0.02 };
  }).filter(x => x.have.some(id => id !== 'olej') && x.part >= 0.2).sort((a, b) => b.rank - a.rank);
}

/* ---------- shopping ---------- */
// Everything needed for the meals that are still to be cooked from day `from` on (to `to`), less what is at home. Instead of bread it is what the bread is baked from.
export function shopping({ batches, recipes, people, stock, from, to, bake = bakings({ batches, recipes, people, stock, from }) }) {
  const byId = new Map(recipes.map(r => [r.id, r])), need = new Map(), spice = new Set(), use = new Map(), when = new Map();
  for (const b of [...batches, ...bake].sort(order)) {
    const rec = b.slot === BAKE ? BREAD : byId.get(b.r);
    if (!rec || b.cooked || b.start < from || (to && b.start > to)) continue;
    for (const [id, g] of takes(b, byId, people)) {
      if (id === 'voda' || (id === BREAD.food && !(stock.has(id) && stock.get(id).g === null))) continue;
      need.set(id, (need.get(id) || 0) + g);
      if (!when.has(id)) when.set(id, []); when.get(id).push([diffDays(from, b.start), g]);
      if (!use.has(id)) use.set(id, []); if (!use.get(id).includes(rec.name)) use.get(id).push(rec.name);
    }
    for (const s of rec.spice.split(',').map(x => x.trim()).filter(Boolean)) spice.add(s);
  }
  const buy = [], assumed = [];
  for (const [id, g] of need) {
    const s = stock.get(id);
    if (s && s.g === null) { assumed.push(id); continue; }
    const o = FOODS.get(id), home = s && s.g > 0 ? s.g : 0, miss = Math.max(0, g - home);
    const again = o.open ? opened(id, when.get(id), home).buy * o.pack : 0; // the rest of a pack opened too long before the next meal does not count
    const more = miss > g * (id === 'vajcia' ? 0.03 : 0.1) && miss > 2 ? packed(id, miss) : 0;
    if (more || again) buy.push({ id, need: miss, g: Math.max(more, again), use: use.get(id) });
  }
  return { buy, assumed, spice: [...spice].sort((a, b) => a.localeCompare(b, 'sk')) };
}
// Days on which something is still to be cooked or baked, from day `from` on: [[day, [batches]]].
export function cookDays({ batches, recipes, from, bake = [] }) {
  const ids = new Set(recipes.map(r => r.id)), m = new Map();
  for (const b of [...batches.filter(b => !b.cooked && b.start >= from && ids.has(b.r)), ...bake].sort(order)) m.set(b.start, [...(m.get(b.start) || []), b]);
  return [...m];
}
// Only what the cooking on one day needs. What is at home is first kept for the cookings before it, and what they still have to buy is taken as bought;
// before: how many things that is.
export function shoppingOn(day, q) {
  q = { ...q, bake: q.bake || bakings(q) }; // once, from what is really at home
  const earlier = shopping({ ...q, to: addDays(day, -1) }).buy, had = new Map(earlier.map(x => [x.id, x.g])), { assumed, spice, buy } = shopping({ ...q, from: day, to: day, stock: new Map([...q.stock].map(([id, s]) => [id, s.g === null ? s : { ...s, g: 0 }])) });
  const use = new Map(buy.map(x => [x.id, x.use]));
  const all = shopping({ ...q, to: day }).buy.map(x => ({ ...x, g: x.g - (had.get(x.id) || 0) })).filter(x => x.g > 0.5 && use.has(x.id));
  return { buy: all.map(x => ({ ...x, use: use.get(x.id) })), assumed, spice, before: earlier.length };
}
// Rounded up to what can be bought; another pack is not worth it for less than a tenth of it, except for eggs.
export function packed(id, g) {
  const o = FOODS.get(id), up = (n, off = 0.02) => Math.max(1, Math.ceil(g / n - off)) * n;
  return o.pack ? up(o.pack, id === 'vajcia' ? 0.02 : 0.1) : o.piece ? up(o.piece) : up(g > 250 ? 50 : 25);
}

/* ---------- amounts in words ---------- */
const NF = new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 2 });
const UNIT = { ks: ['ks', 'ks', 'ks', 'ks'], konzerva: ['konzerva', 'konzervy', 'konzervy', 'konzerv'], strucik: ['strúčik', 'strúčiky', 'strúčika', 'strúčikov'], krajec: ['krajec', 'krajce', 'krajca', 'krajcov'] };
const unitW = (u, n) => UNIT[u][n === 1 ? 0 : n % 1 ? 2 : n >= 2 && n <= 4 ? 1 : 3];
export const weight = (g, ml) => g >= 1000 ? `${NF.format(Math.round(g / 10) / 100)} ${ml ? 'l' : 'kg'}` : `${NF.format(Math.round(g))} ${ml ? 'ml' : 'g'}`;
export function amount(id, g) {
  const o = FOODS.get(id);
  if (!o) return weight(g);
  if (o.unit && g >= o.piece * 0.45) {
    const n = Math.round(g / o.piece * 2) / 2, t = `${NF.format(n)} ${unitW(o.unit, n)}`;
    return id === 'vajcia' ? t : `${t} (${weight(g)})`;
  }
  if (id === 'olej' && g < 200) { const n = Math.max(0.5, Math.round(g / 10 * 2) / 2); return `${weight(g, true)} (${NF.format(n)} PL)`; }
  return weight(g, o.ml);
}
// For the shopping list: "2× 500 g", "3 ks".
export function packText(id, g) {
  const o = FOODS.get(id);
  if (id === 'cesnak') return g > 50 ? `${Math.round(g / 50)} hlavičky` : '1 hlavička';
  if (id === 'vajcia') return `${Math.round(g / o.piece)} ks`;
  if (o.piece && !o.pack && g / o.piece > 10) return `${weight(g)} (asi ${Math.round(g / o.piece)} ks)`;
  if (o.pack) { const n = Math.round(g / o.pack), t = weight(o.shop.label, o.ml || o.shop.ml); return n === 1 ? t : `${n}× ${t}`; } // what is printed on the pack, for cans with the liquid
  return amount(id, g);
}

/* ---------- reading foods from text ---------- */
export const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const STEMS = [];
const noPct = s => s.replace(/\d+([.,]\d+)?\s*%/g, ' ');
for (const o of FOODS.values()) for (const st of [...o.stems, norm(noPct(o.shop.name)).replace(/[()]/g, ' ').split(/\s+/).filter(Boolean)]) STEMS.push({ id: o.id, st });
for (const st of SPICES) STEMS.push({ id: null, st });
const stemHit = (stem, w) => stem[0] === '=' ? w === stem.slice(1) : w.startsWith(stem);
const NUMW = { pol: 0.5, polovica: 0.5, polovicu: 0.5, stvrt: 0.25, jeden: 1, jedna: 1, jedno: 1, jednu: 1, dva: 2, dve: 2, tri: 3, styri: 4, pat: 5, sest: 6, sedem: 7, osem: 8, devat: 9, desat: 10 };
const FRAC = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
// Grams of one unit; 'p' = one piece, 'b' = one pack.
const UNITS = [
  [/^(g|gr|gram\w*)$/, 1], [/^(dkg|dag|deka\w*|deko)$/, 10], [/^(kg|kilo\w*|kil)$/, 1000],
  [/^(ml|mililit\w*)$/, 1], [/^(dl|deci\w*)$/, 100], [/^(l|lit\w*)$/, 1000],
  [/^(pl|lyzic\w*)$/, 12], [/^(cl|lyzick\w*)$/, 4], [/^(hrnc\w*|salk\w*|hrnk\w*)$/, 200], [/^hrst\w*$/, 30],
  [/^(ks|kus\w*|kusk\w*|strucik\w*|krajec\w*|krajc\w*|platok|platk\w*)$/, 'p'],
  [/^(bal|balen\w*|balik\w*|balic\w*|konzerv\w*|plechov\w*|tehlick\w*|kock\w*|flas\w*|teglik\w*|krabic\w*|vrec\w*|hlavick\w*|bochnik\w*|konz)$/, 'b'],
];
const unitOf = w => { const u = UNITS.find(([re]) => re.test(w)); return u ? u[1] : null; };
// Words that may stand between the amount and the food, or after it, and mean nothing here.
const FILL = /^(a|aj|este|mam|mame|doma|cerstv\w*|mal\w*|velk\w*|stredn\w*|zrel\w*|varen\w*|nakrajan\w*|najemno|nadrobno|nastruhan\w*|strúhan\w*|struhan\w*|mlet\w*|z|zo|s|so|na|v|vo|asi|cca|trochu|podla|chuti|x|kvalitn\w*|domac\w*|svetl\w*|tmav\w*|cervenej|bielej|hladk\w*|polotucn\w*|plnotucn\w*|mrazen\w*|such\w*|celozrnn\w*)$/;

function tokens(seg) {
  const words = norm(noPct(seg).replace(/[½¼¾⅓⅔]/g, c => ` ${FRAC[c]} `)).replace(/(\d)\s*[–-]\s*(\d)/g, '$1 - $2')
    .replace(/(\d)([a-z×])/g, '$1 $2').replace(/[()×*:!?"„“]/g, ' ').split(/\s+/).filter(Boolean);
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/\.$/, '');
    if (!w || w === '-' ) continue;
    const fr = w.match(/^(\d+)\/(\d+)$/), n = fr ? fr[1] / fr[2] : /^\d+([.,]\d+)?$/.test(w) ? +w.replace(',', '.') : NUMW[w];
    if (n !== undefined && isFinite(n)) {
      const last = out[out.length - 1];
      if (last && last.n !== undefined && words[i - 1] === '-') { last.n = n; continue; }          // "2 - 3 ks": the higher one
      if (last && last.n !== undefined && n < 1 && last.n >= 1) { last.n += n; continue; }          // "1 1/2"
      out.push({ n }); continue;
    }
    if (out.length && out[out.length - 1].n !== undefined && out[out.length - 1].u === undefined) {
      const u = unitOf(w); if (u !== null) { out[out.length - 1].u = u; continue; }
    }
    let hit = null, len = 0;
    for (const s of STEMS) {
      if (s.st.length + i > words.length || !s.st.every((t, k) => stemHit(t, words[i + k].replace(/\.$/, '')))) continue;
      const l = s.st.length * 100 + s.st.join('').length;
      if (l > len) { len = l; hit = s; }
    }
    if (hit) { out.push({ id: hit.id }); i += hit.st.length - 1; } else if (!FILL.test(w)) {
      const u = unitOf(w); out.push(u !== null ? { n: 1, u } : { w });
    }
  }
  return out;
}
const grams = (id, q) => {
  if (!q) return null;
  const o = FOODS.get(id), piece = o.piece || o.pack || 100;
  if (q.u === 'p') return q.n * piece;
  if (q.u === 'b') return q.n * (o.pack || o.piece || 250);
  if (q.u) return q.n * q.u;
  return q.n * (q.n >= 20 && !(id === 'vajcia' && q.n <= 60) ? 1 : piece); // "500 kuracie prsia" are grams, "2 cibule" are pieces
};
// An amount typed for one food: "500 g", "3 ks", "1 l"; null when it is empty or not understood.
export function readAmount(id, text) {
  const q = tokens(String(text).replace(/(\d),(\d)/g, '$1.$2')).find(t => t.n !== undefined);
  return q && q.n > 0 ? Math.round(grams(id, q)) : null;
}
// "2 cibule, mlieko 1 l, 500 g kuracích pŕs" → foods: [[id, grams or null]], spices, and words it does not know.
export function parseFoods(text) {
  const foods = [], spices = [], unknown = [];
  const segs = String(text).replace(/(\d),(\d)/g, '$1.$2').split(/[,;\n•]+/).map(s => s.trim()).filter(Boolean);
  for (const seg of segs) {
    const tk = tokens(seg), names = tk.filter(t => t.id !== undefined);
    if (!names.length) { const t = seg.replace(/^[-–\s]+/, '').trim(); if (/\p{L}/u.test(t)) unknown.push(t); continue; }
    // The amount stands before the food unless the text begins with a food.
    const first = tk.find(t => t.id !== undefined || t.n !== undefined), after = first.id !== undefined;
    let q = null;
    for (let i = 0; i < tk.length; i++) {
      const t = tk[i];
      if (t.n !== undefined && !after) q = t;
      if (t.id === undefined) continue;
      if (after) { q = null; for (let j = i + 1; j < tk.length && tk[j].id === undefined; j++) if (tk[j].n !== undefined) { q = tk[j]; break; } }
      if (t.id === null) spices.push(seg); else foods.push([t.id, grams(t.id, q)]);
      q = null;
    }
  }
  const sum = new Map();
  for (const [id, g] of foods) sum.set(id, sum.has(id) && sum.get(id) !== null && g !== null ? sum.get(id) + g : g ?? sum.get(id) ?? null);
  return { foods: [...sum], spices, unknown };
}

/* ---------- own recipes ---------- */
// Own recipes are kept with amounts for 4 portions like the built-in ones; what they are made of is guessed from the foods.
const MAIN_OF = { parky: 'maso', kurprsia: 'hydina', kurstehna: 'hydina', mletemorka: 'hydina', morka: 'hydina', hovadzie: 'maso', mlete: 'maso', bravcove: 'maso', sunka: 'maso', losos: 'ryba', treska: 'ryba',
  cervenasosovica: 'strukoviny', sosovica: 'strukoviny', cicer: 'strukoviny', fazula: 'strukoviny', tofu: 'strukoviny', vajcia: 'vajcia' };
const SIDE_OF = { ryza: 'ryza', cestoviny: 'cestoviny', zemiaky: 'zemiaky', bataty: 'zemiaky', gnocchi: 'zemiaky', kuskus: 'kuskus', bulgur: 'obilniny', pohanka: 'obilniny', krupy: 'obilniny', pseno: 'obilniny', polenta: 'obilniny', chlieb: 'pecivo', rozok: 'pecivo', tortilla: 'pecivo' };
const topOf = (ing, map) => { let b = '', k = 0; for (const [id, g] of ing) if (map[id]) { const v = g * FOODS.get(id).kcal; if (v > k) { k = v; b = map[id]; } } return b; };
export function ownRecipe(id, d) {
  const ing = (Array.isArray(d.ing) ? d.ing : []).map(x => [x.f, +x.g]).filter(([f, g]) => FOODS.has(f) && g > 0);
  const slots = String(d.slots || 'OV').replace(/[^RDOV]/g, '') || 'OV', big = /[OV]/.test(slots);
  return {
    id, own: true, name: String(d.name || 'Recept'), soup: isSoup(String(d.name || '')), slots, ing, act: +d.act || 20, total: +d.total || +d.act || 30, keep: +d.keep === 3 ? 3 : 2,
    main: topOf(ing, MAIN_OF) || (big ? 'syr' : 'sladke'), side: topOf(ing, SIDE_OF) || 'ine',
    spice: String(d.spice || ''), steps: String(d.steps || '').split('\n').map(s => s.trim()).filter(Boolean), store: '', kid: String(d.kid || ''), text: String(d.text || ''), portions: +d.portions || 4,
  };
}
