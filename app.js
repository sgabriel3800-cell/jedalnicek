import { configured, init, db, auth, push, project } from './store.js';
import { FOODS, DEPTS, COMMON } from './foods.js';
import { RECIPES } from './recipes.js';
import { detail } from './details.js';
import * as A from './appliances.js';
import { photoOf, LICENCE } from './photos.js';
import { SIZES, readSizes } from './boxes.js';
import { BREAD, dough } from './bread.js';
import { about, plateText } from './portions.js';
import { ROWS, daily } from './nutrients.js';
import { CHECKED, cost, priceOf, readEuro, total } from './prices.js';
import * as P from './plan.js';
import * as Work from './work.js';
import { access, dayMap, news, readKey, send, tryKey } from './push.js';

// Shown in Nastavenia; keep equal to the number in sw.js VERSION.
const BUILD = 29;

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const mem = {
  get: k => { try { return JSON.parse(localStorage.getItem('jedlo_' + k)); } catch { return null; } },
  set: (k, v) => { try { if (v === null) localStorage.removeItem('jedlo_' + k); else localStorage.setItem('jedlo_' + k, JSON.stringify(v)); } catch { /* private window */ } },
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NF = new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 0 });
const NF1 = new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 1 });
const NFK = new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 2 }), n2 = v => NFK.format(v), n0 = v => NF.format(Math.round(v)), n10 = v => NF.format(Math.round(v / 10) * 10);
const NF2 = new Intl.NumberFormat('sk-SK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const eur = (v, est) => `${est ? 'asi\u00a0' : ''}${NF2.format(v)}\u00a0€`;
const today = () => P.ymd(new Date());
const MG = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
const WD = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'], WS = ['ne', 'po', 'ut', 'st', 'št', 'pi', 'so'];
const dayText = d => { const x = P.toDate(d); return `${WD[x.getDay()]} ${x.getDate()}. ${MG[x.getMonth()]}`; };
const dni = n => n === 1 ? 'deň' : n >= 2 && n <= 4 ? 'dni' : 'dní';
const KIND = { hydina: 'Hydina', maso: 'Červené mäso', ryba: 'Ryba', strukoviny: 'Strukoviny', vajcia: 'Vajcia', syr: 'Syr a zelenina', sladke: 'Sladké', slane: 'Slané', natierka: 'Nátierka', pecene: 'Pečené', mliecne: 'Mliečne', ovocne: 'Ovocie' };
// A small photo in lists; a dish without one (own recipes) has the colour of its kind instead.
const thumb = r => { const f = photoOf(r.id); return f ? `<img class="th" src="${f.small}" alt="" width="56" height="56" loading="lazy" decoding="async">` : `<span class="th" ${kv(r.main)}></span>`; };
document.addEventListener('error', e => { if (e.target.matches && e.target.matches('img.th,.photo img')) (e.target.closest('.photo') || e.target).classList.add('gone'); }, true); // offline and never seen before
const kv = m => `style="--k:var(--k-${KIND[m] ? m : 'syr'})"`;
const OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>';
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

/* ---------- data: everything is shared by both phones ---------- */
const C = { plan: 'jedlo_plan', stock: 'jedlo_zasoby', cart: 'jedlo_kosik', own: 'jedlo_recepty', extra: 'jedlo_navyse', phones: 'jedlo_telefony' }, SET = 'jedlo_nastavenia/main', KEY = 'jedlo_nastavenia/hlasenia', PRICE = 'jedlo_nastavenia/ceny';
const S = { plan: [], stock: new Map(), cart: new Map(), own: [], extra: [], phones: [], key: null, prices: {}, set: null }, got = {};
let me = null, subs = [], day = today(), last = day, wstart = day, snacks = false;
let recs = RECIPES, recBy = new Map(RECIPES.map(r => [r.id, r]));
const SID = new Set(P.SLOTS.map(s => s.id)), DAY = /^\d{4}-\d{2}-\d{2}$/;

const first = () => [
  { name: 'Žena', sex: 'f', kg: '', cm: '', age: '', act: 1.4, goal: 1, milk: 400 },
  { name: 'Muž', sex: 'm', kg: '', cm: '', age: '', act: 1.4, goal: 1 },
  { name: 'Dieťa', sex: 'd', age: '2' }];
const isSet = () => !!S.set && Array.isArray(S.set.people) && S.set.people.length === 3 && S.set.people.slice(0, 2).every(P.ready);
// Settings saved before the question about breastfeeding existed count it until someone answers.
const saved = () => S.set.people.map(p => p.sex === 'f' && p.milk == null ? { ...p, milk: 400 } : p);
const people = () => P.withExtras(saved().map(p => ({ name: p.name, sex: p.sex, kcal: P.target(p) })), S.extra);
const exclude = () => (S.set && S.set.exclude) || [], banned = () => (S.set && S.set.banned) || [];
const foodStock = () => S.stock; // other things at home have ids no recipe uses

const fail = e => { console.warn(e); toast(e && e.code === 'permission-denied' ? 'Tento účet nemá prístup k údajom' : 'Uloženie sa nepodarilo, skús to znova'); };
const put = (path, data) => db.doc(path).set(data).catch(fail);
const drop = path => db.doc(path).delete().catch(fail);
const saveSet = ch => { S.set = { exclude: [], banned: [], ...S.set, ...ch }; put(SET, S.set); render(); };

function startData() {
  stopData();
  const err = e => { console.warn(e); if (e && e.code === 'permission-denied') { $('#banner').textContent = 'Tento účet nemá prístup k údajom.'; $('#banner').hidden = false; } };
  const col = (key, fn) => subs.push(db.collection(C[key]).onSnapshot(s => { fn(s.docs); got[key] = true; render(); }, err));
  col('plan', ds => {
    S.plan = ds.map(d => ({ ...d.data(), id: d.id })).filter(b => SID.has(b.slot) && DAY.test(b.start) && b.days > 0);
  });
  col('stock', ds => { S.stock = new Map(ds.map(d => { const x = d.data(); return [d.id, { ...x, g: typeof x.g === 'number' ? x.g : null }]; }).filter(([, x]) => x.g === null || x.g > 0.5)); });
  col('cart', ds => { S.cart = new Map(ds.map(d => [d.id, d.data()])); });
  col('own', ds => {
    S.own = ds.map(d => P.ownRecipe(d.id, d.data()));
    recs = [...S.own, ...RECIPES]; recBy = new Map(recs.map(r => [r.id, r]));
  });
  col('extra', ds => { S.extra = ds.map(d => ({ ...d.data(), id: d.id })).filter(x => (x.who === 0 || x.who === 1) && DAY.test(x.day) && x.kcal > 0); });
  col('phones', ds => { S.phones = ds.map(d => ({ id: d.id, ...d.data() })); setTimeout(newsReady); });
  subs.push(db.doc(KEY).onSnapshot(s => {
    const x = s.exists ? s.data() : null; S.key = x && x.pem && x.email ? x : null;
    if (s.exists || !s.metadata || !s.metadata.fromCache) got.key = true;
    setTimeout(newsReady); render();
  }, err));
  subs.push(db.doc(PRICE).onSnapshot(s => { S.prices = s.exists ? s.data() : {}; render(); }, err));
  subs.push(db.doc(SET).onSnapshot(s => {
    S.set = s.exists ? s.data() : null;
    // A missing document may only mean that the phone is offline and has not read it yet.
    if (s.exists || !s.metadata || !s.metadata.fromCache) got.set = true;
    if (got.set && !isSet() && location.hash !== '#nastavenia') location.hash = '#nastavenia';
    fillPeople(); render();
  }, err));
}
function stopData() { subs.forEach(f => f()); subs = []; for (const k of Object.keys(got)) delete got[k]; }

// Writes changes of the plan in one step; returns a function that takes them back.
const clean = b => { const { id, ...d } = b; for (const k of Object.keys(d)) if (d[k] === undefined) delete d[k]; return d; };
// gen: { from, to } when a whole plan was made.
function writePlan({ set = [], del = [] }, gen) {
  const ids = new Set([...set.map(b => b.id), ...del]), old = S.plan.filter(b => ids.has(b.id)), at = Date.now();
  const ops = (s, d) => [...d.map(id => ['del', `${C.plan}/${id}`]), ...s.map(b => ['set', `${C.plan}/${b.id}`, { ...clean(b), at }])];
  const go = (s, d) => {
    const gone = new Set([...d, ...s.map(b => b.id)]), before = S.plan;
    S.plan = [...S.plan.filter(b => !gone.has(b.id)), ...s]; render();
    db.batch(ops(s, d)).catch(fail); noteChange(before, gen);
  };
  const dd = del.filter(id => !set.some(b => b.id === id));
  go(set, dd);
  return () => go(old, [...ids].filter(id => !old.some(b => b.id === id)));
}

/* ---------- small parts ---------- */
let tt, tAt = 0;
function toast(text, btn, fn) {
  clearTimeout(tt); tAt = Date.now(); $('#ttext').textContent = text; const b = $('#tbtn');
  b.hidden = !btn; b.textContent = btn || ''; b.onclick = () => { $('#toast').hidden = true; fn(); };
  $('#toast').hidden = false; tt = setTimeout(() => { $('#toast').hidden = true; }, btn ? 7000 : 3500);
}
const dots = (b, d) => { const k = P.diffDays(b.start, d); return `<span class="dots" aria-hidden="true">${Array.from({ length: b.days }, (_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</span>`; };
// Who gets how much, one line for each person. x: result of P.portions()
const perLines = (sc, x, id) => `<div class="who" data-act="open" data-id="${id}">${sc.per.map((p, i) => `<p><b>${esc(p.name)}</b><span>${esc(plateText(x, i).replace(/(\d|pol|štvrť|štvrtiny) (?=[\d\p{L}])/gu, '$1\u00a0').replace(/ \/ /g, '\u00a0/\u00a0'))}</span><em>${n10(p.kcal)} kcal</em></p>`).join('')}</div>`;
const nth = (b, d) => Math.min(Math.max(P.diffDays(b.start, d), 0), b.days - 1);
const scaleOf = (b, d = b.start) => P.scale(recBy.get(b.r), b.slot, b.days, people(), b.start, nth(b, d));
const plates = (b, d = b.start) => P.portions(recBy.get(b.r), b.slot, b.days, people(), b.start, nth(b, d));
const minutes = r => r.total > r.act ? `${r.act} min práce, spolu ${r.total} min` : `${r.total} min`;
const boxOpts = () => { const x = (S.set && S.set.boxes) || {}; return { sizes: Array.isArray(x.sizes) && x.sizes.length ? x.sizes : SIZES, all: x.all !== false }; };
const boxText = l => l.map(([size, n]) => `${n}×\u00a0${n0(size)}\u00a0ml`).join(', ');
const keeps = r => r.keep > 1 ? `vydrží ${r.keep} dni` : 'na jedno jedenie';
const foodName = id => { const o = FOODS.get(id), s = S.stock.get(id); return o ? o.name : (s && s.name) || id; };
// The product to look for in the shop, as HTML.
const product = id => { const { name, brand } = FOODS.get(id).shop; return esc(name) + (brand ? ` <span class="maker">${esc(brand)}</span>` : ''); };
const listText = (ids, max = 4) => { const n = ids.map(foodName).map(s => s.replace(/ \(.*/, '')).map((s, i) => i ? s.toLowerCase() : s); return n.length > max + 1 ? `${n.slice(0, max).join(', ')} a ďalšie ${n.length - max}` : n.join(', '); };
const needSetup = () => `<div class="empty"><b>Najprv doplňte výšku, váhu a vek</b><p>Podľa nich vyrátam, koľko má kto zjesť.</p><a class="lnk" href="#nastavenia">Otvoriť nastavenia</a></div>`;
const loading = () => '<p class="mute" style="padding:24px 0">Načítavam…</p>';

/* ---------- Dnes ---------- */
function renderDay() {
  $('#dlabel').textContent = (day === today() ? 'Dnes, ' : day === P.addDays(today(), 1) ? 'Zajtra, ' : '') + dayText(day);
  $('#dnow').hidden = day === today();
  const box = $('#day'), pl = $('#plates');
  if (!isSet()) { pl.innerHTML = ''; $('#dnutr').hidden = true; box.innerHTML = got.set ? needSetup() : loading(); return; }
  const pp = people(), meals = P.SLOTS.map(s => ({ s, b: P.batchAt(S.plan, day, s.id) })).filter(x => !x.b || recBy.has(x.b.r));
  const sum = pp.map(() => 0), prot = pp.map(() => 0); let any = false;
  for (const m of meals) if (m.b) { any = true; m.sc = scaleOf(m.b, day); m.sc.per.forEach((p, i) => { sum[i] += p.kcal; prot[i] += p.p; }); }
  const extra = P.extrasOn(S.extra, day), some = any || extra.length > 0;
  for (const x of extra) { sum[x.who] += x.kcal; prot[x.who] += x.p || 0; }
  const top = Math.max(...pp.map(p => p.kcal));
  pl.innerHTML = pp.map((p, i) => `<div${some ? ` data-act="nutr" data-who="${i}"` : ''}><div class="plate" style="--w:${Math.round(Math.max(74, 122 * Math.sqrt(p.kcal / top)))}px"><b>${some ? n10(sum[i]) : n10(p.kcal)}</b><small>kcal</small></div>
    <span>${esc(p.name)}</span><em>${some ? `z ${n10(p.kcal)}, ${n0(prot[i])} g bielkovín`.replace(', ', '<br>') : 'denný cieľ'}</em></div>`).join('');
  $('#dnutr').hidden = !some;
  if (!got.plan) { box.innerHTML = loading(); return; }
  const more = `<button class="lnk xplus" data-act="extra">Pridať proteín alebo niečo navyše</button>`, xrows = extra.map(x => extraRow(x, pp)).join('');
  if (!any) {
    box.innerHTML = bakeNote(day) + `<div class="empty"><b>Na tento deň ešte nie je jedálniček</b><p>Navrhnem raňajky, obed, večeru aj desiaty. Každé jedlo sa varí raz na 2 až 3 dni.</p><button class="pri" data-act="gen">Navrhnúť jedálniček</button>${day === today() ? '<p>Treba len niečo na dnešný večer?</p><button class="sec" data-act="quick">Rýchla večera</button>' : ''}</div>${xrows ? `<ul class="meals">${xrows}</ul>` : ''}${more}`;
    return;
  }
  const t = today(), late = day === t ? S.plan.filter(b => !b.cooked && b.start < t && b.start >= P.addDays(t, -5) && recBy.has(b.r)) : [];
  const eve = day === t ? S.plan.find(b => b.slot === 'R' && b.start === P.addDays(t, 1) && !b.cooked && recBy.has(b.r) && recBy.get(b.r).keep > 1) : null; // the others are made fresh
  box.innerHTML = (day === t ? cookGo() : '') + (late.length ? `<div class="note"><p><b>Uvarili ste to?</b> ${late.map(b => esc(recBy.get(b.r).name)).join(', ')}</p><div class="drow"><button class="sec" data-act="lateno">Nevarili sme</button><button class="pri sm" data-act="lateyes">Áno, uvarené</button></div></div>` : '') +
    bakeNote(day) + `<ul class="meals">${meals.map(({ s, b, sc }) => {
      if (!b) return `<li class="meal"><button class="mopen" data-act="fill" data-slot="${s.id}" data-day="${day}"><span class="mslot">${s.name}</span><b class="mute">Vybrať jedlo</b></button>${s.id === 'V' && day === t ? '<button class="cook" data-act="quick">Rýchla večera</button>' : ''}</li>`;
      const r = recBy.get(b.r), k = P.diffDays(b.start, day), now = k === 0;
      const st = now ? (b.cooked ? 'Hotové' : r.total > 15 ? 'Variť' : 'Pripraviť') + (b.days > 1 ? ` na ${b.days} ${dni(b.days)}` : b.cooked ? '' : ' len na tento deň') : `${k + 1}. deň z ${b.days}, stačí ${r.side === 'pecivo' || 'DL'.includes(s.id) ? 'vybrať z chladničky' : 'zohriať'}`;
      return `<li class="meal"><button class="mopen pic" data-act="open" data-id="${b.id}">${thumb(r)}<span class="mslot">${s.name}</span><b>${esc(r.name)}</b><span class="mst ${now && !b.cooked ? 'now' : ''}">${dots(b, day)}${st}</span>${now ? boxLine(b) : ''}</button>
        ${now && day <= t ? `<button class="cook ${b.cooked ? 'on' : ''}" data-act="cook" data-id="${b.id}" aria-pressed="${!!b.cooked}">${b.cooked ? OK + 'Hotovo' : 'Hotovo'}</button>` : ''}${perLines(sc, plates(b, day), b.id)}</li>`;
    }).join('')}${xrows}</ul>${more}` +
    (eve ? `<div class="note"><p><b>Dnes večer priprav raňajky na zajtra:</b> ${esc(recBy.get(eve.r).name)}</p><button class="lnk" data-act="open" data-id="${eve.id}">Otvoriť recept</button></div>` : '');
}

/* ---------- bread baked at home ---------- */
const bakes = () => isSet() && got.plan && got.stock ? P.bakings({ batches: S.plan, recipes: recs, people: people(), stock: foodStock(), from: today() }) : [];
const loaves = n => `${n * BREAD.loaves} ${n * BREAD.loaves < 5 ? 'sendviče' : 'sendvičov'}`;
function bakeNote(d) {
  const x = bakes().find(b => b.start === d); if (!x) return '';
  const now = d === today(), l = x.for.map(b => `${{ D: 'desiatu', V: 'večeru' }[b.slot] || P.slotOf(b.slot).name.toLowerCase()} ${shortDay(ON, b.start)}`);
  return `<div class="note bake"><p><b>${now ? 'Dnes' : 'V tento deň'} upeč chlieb: ${loaves(x.n)}</b><br>Na ${l.length > 3 ? `${l.slice(0, 3).join(', ')} a ešte ${l.length - 3}×` : l.join(', ')}<br>${BREAD.act} minút práce, s kysnutím asi 3 hodiny</p>
    <div class="drow"><button class="sec" data-act="bread" data-n="${x.n}">Recept</button>${now ? `<button class="pri sm" data-act="baked" data-n="${x.n}">Upečené</button>` : ''}</div></div>`;
}
let bn = 0; // for how many doughs the recipe is shown, 0 = closed
function renderBread() {
  const ing = dough(bn), r = BREAD, steps = stepsOf(r, ing, 0, { n: bn * r.loaves, each: 390 }), miss = new Set(P.cover(ing, foodStock()).missing.map(x => x[0])), slice = P.values([[r.food, 25]]), t = total(ing, S.prices);
  $('#bbody').innerHTML = `<div class="shead"><h2 id="bname">${r.name}</h2><button class="x" data-act="close" aria-label="Zavrieť">${X}</button></div>
    ${photo(r)}<p class="meta">${r.act} min práce, s kysnutím a pečením asi 3 hodiny<br>Podľa receptu <a href="${r.source.url}" target="_blank" rel="noopener">${r.source.name}</a>, ${r.source.by}, ${r.source.site}</p>
    <div class="seg" role="radiogroup" aria-label="Koľko chleba">${[1, 2].map(n => `<input type="radio" name="bn" id="bn${n}" value="${n}" ${n === bn ? 'checked' : ''}><label for="bn${n}">${loaves(n)}</label>`).join('')}</div>
    <p class="hint">${loaves(bn)} majú spolu asi ${P.weight(bn * r.yield)}, to je ${bn * r.yield / 25} krajcov. Krajec (25 g) má asi ${n0(slice.kcal)} kcal a ${NF1.format(slice.p)} g bielkovín.</p>
    <h3 class="sub">Suroviny</h3>
    <ul class="ings">${ing.map(([id, g]) => `<li>${S.stock.size ? OK.replace('<svg', `<svg class="${miss.has(id) ? 'no' : ''}"`) : ''}<span class="t">${product(id)}</span><span class="v">${P.amount(id, g)}<small>${priceTag(id, g)}</small></span></li>`).join('')}</ul>
    <p class="isum"><span>Suroviny spolu</span><b>${eur(t.v, t.est)}</b></p>
    <p class="mute" style="padding-top:10px">Na dochutenie: ${r.spice}, 1 ČL na 450 g múky. Vajce je na potretie.</p>
    ${gear(r, steps)}
    <h3 class="sub">Postup</h3><ol class="stepl">${r.steps.map(s => `<li>${shortStep(r, s)}</li>`).join('')}</ol>
    ${recipeDetail(steps, '', 1)}
    <div class="kid"><b>Pre dieťa</b>${r.kid}</div>
    <h3 class="sub">Uskladnenie</h3><p>${r.store}</p>
    <div class="ract"><button class="pri" data-act="baked" data-n="${bn}">Upečené, pridať chlieb do zásob</button><p class="hint">Suroviny sa odrátajú zo zásob. Keď nestíhate piecť, zapíšte kúpený chlieb do Zásob a pečenie sa samo posunie.</p></div>`;
}
$('#bbody').addEventListener('change', e => { if (e.target.name === 'bn') { bn = +e.target.value; renderBread(); $(`#bn${bn}`).focus(); } });
$('#bdlg').addEventListener('close', () => { bn = 0; });
function baked(n, quiet) { // returns what takes it back
  const used = dough(n).map(([id, g]) => { const s = S.stock.get(id); return [id, s && s.g > 0 ? Math.round(Math.min(g, s.g)) : 0]; }).filter(x => x[1]);
  const go = k => { for (const [id, g] of used) moveStock(id, -k * g); moveStock(BREAD.food, k * n * BREAD.yield); render(); };
  if ($('#bdlg').open) $('#bdlg').close();
  go(1); if (!quiet) toast(`Chlieb je v zásobách, ${P.weight(n * BREAD.yield)}`, 'Vrátiť', () => go(-1));
  return () => go(-1);
}

/* ---------- nutrition values ---------- */
// A value of the table: whole numbers from 10 up, smaller ones with one decimal place, energy and minerals rounded to tens.
const isE = r => r.k === 'kcal' || r.k === 'kj';
const nv = (r, v) => isE(r) || (v >= 200 && r.unit !== 'g') ? n10(v) : v >= 10 && !r.dec ? n0(v) : NF1.format(v);
// heads: names of the columns, cell(row, i): what is in the i-th one.
const nutrTable = (first, heads, cell) => `<table class="port nut"><thead><tr><th>${first}</th>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>${[false, true].map(m =>
  `<tbody>${m ? `<tr><th colspan="${heads.length + 1}" scope="rowgroup" class="grp">Minerály a vitamíny</th></tr>` : ''}${ROWS.filter(r => !!r.micro === m).map(r => `<tr><th scope="row"${r.part ? ' class="in2"' : ''}>${r.name} <small>${r.unit}</small></th>${heads.map((_, i) => `<td>${cell(r, i)}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')}</table>`;
let nutrOpen = (() => { try { return localStorage.getItem('jedlo_hodnoty') === '1'; } catch { return false; } })(), nwho = 0;
function recipeNutr(sc) {
  const t = P.values(sc.ing);
  return `<details class="more" id="rnut" ${nutrOpen ? 'open' : ''}><summary>Všetky výživové hodnoty</summary>
    ${nutrTable('V porcii', [...sc.per.map(p => p.name), '100 g'], (r, i) => { const v = i < sc.per.length ? t[r.k] * sc.per[i].part : t[r.k] * 100 / sc.total.g; return i === sc.per.length && isE(r) ? n0(v) : nv(r, v); })}
    <p class="hint">Vyrátané zo surovín, 100 g je hotové jedlo. Soľ pridaná pri varení v tom nie je a časť vitamínov sa varením stratí.</p></details>`;
}
// The detailed steps for a beginner. What was left open stays open in the next recipe too.
let detOpen = (() => { try { return localStorage.getItem('jedlo_podrobne') === '1'; } catch { return false; } })();
const few = (id, g) => { const t = P.amount(id, g), spoons = id === 'olej' && t.match(/\((.+ PL)\)/); return spoons ? spoons[1] : t.replace(/ \(.*/, ''); }; // "3 ks (240 g)" → "3 ks"
function stepsOf(r, ing, rice, made) {
  const grams = new Map(ing), mark = t => `\u0001${t}\u0002`;
  return detail(r, { text: (id, share) => mark(few(id, share === 1 ? grams.get(id) : P.roundG(id, grams.get(id) * share))), water: (id, n) => mark(few('voda', P.roundG('voda', grams.get(id) * n))),
    ctx: { ...(made ? { pieces: { n: mark(n0(made.n)), each: mark(`${n0(about(made.each))} g`) } } : {}), ...(rice ? { daily: mark(few('ryza', rice)), dailyWater: mark(few('voda', P.roundG('voda', rice * 2))) } : {}) } });
}
const SETS = /stup(?:ni|eň|ňa) \d+(?: (?:až|alebo) \d+)?|\bBoil\b|\d+ (?:°C|W)(?![a-z])|výšku \d/g; // what is set on an appliance stands out
const stepHtml = t => esc(t).replace(SETS, '<b>$&</b>').replace(/\u0001/g, '<b>').replace(/\u0002/g, '</b>');
function recipeDetail(d, slot, days) {
  if (!d) return '';
  const html = stepHtml, steps = [...d.steps];
  if (days > 1 && 'OV'.includes(slot)) steps.push(['Odlož na ďalšie dni', 'Čo dnes nezjete, nechaj najviac pol hodiny chladnúť, rozdeľ do krabičiek a najneskôr do 2 hodín daj do chladničky. Pri ohrievaní to zohrej tak, aby sa z toho parilo aj v strede.']);
  return `<details class="more" id="rdet" ${detOpen ? 'open' : ''}><summary>Podrobný postup pre začiatočníka</summary>
    <p class="need"><b>Priprav si náradie</b>${esc(d.tools)}</p>
    <ol class="stepl long">${steps.map(([t, x]) => `<li><b class="st">${esc(t)}</b>${html(x)}</li>`).join('')}</ol>
    ${d.wrong ? `<p class="tip"><b>Dobré vedieť</b>${esc(d.wrong)}</p>` : ''}
    <h4 class="sub">Ako sa to robí</h4><dl class="words">${d.words.map(([t, x]) => `<dt>${esc(t)}</dt><dd>${esc(x)}</dd>`).join('')}</dl></details>`;
}
// The settings of the hob, the oven, the air fryer and the microwave for this recipe, and how they are used.
const GEAR = { hob: 'Platňa', oven: 'Rúra', fry: 'Teplovzdušná fritéza', micro: 'Mikrovlnka' };
const NUMS = /zásuvk[ay] \d|výška \d|\d+ (?:°C|W)(?![a-z])|(?:asi )?\d+(?: (?:až|\+) \d+)? minút[ya]?/g;
const pill = t => `<span class="lvl">${esc(t)}</span>`;
function gear(r, d) {
  const list = d ? A.settings(r, d.steps) : []; if (!list.length) return '';
  const has = k => list.some(g => g.key === k), o = has('oven'), alt = list.some(g => g.key === 'fry' && g.rows.some(([l]) => l !== 'Zohriatie'));
  return `<h3 class="sub">Nastavenie spotrebičov</h3><dl class="sets">${list.map(({ key, rows }) => `<dt>${GEAR[key]} <small>${A.MODELS[key]}${key === 'fry' && alt ? `, namiesto ${A.OVEN.has(r.id) ? 'rúry' : 'panvice'}` : ''}</small></dt>
    <dd${key === 'hob' ? ' class="lvs"' : ''}>${rows.map(([l, t]) => key === 'hob' ? `<span>${esc(l)} <b>${/^\d/.test(t) ? 'stupeň ' : ''}${esc(t)}</b></span>` : `<span>${esc(l)}: ${esc(t).replace(NUMS, '<b>$&</b>')}</span>`).join('')}</dd>`).join('')}</dl>
    <details class="more" id="rset"><summary>Ako sa spotrebiče nastavujú</summary><dl class="words">${list.map(({ key }) => `<dt>${GEAR[key]} ${A.MODELS[key]}</dt><dd>${esc(A.GUIDE[key])}</dd>`).join('')}</dl><p class="hint">${[o && 'V rúre je výška podľa najbližšieho jedla v návode, teplota a čas sú z receptu.', has('fry') && 'Čas s „asi“ je pri fritéze odhad, ostatné je z tabuľky v návode.', has('micro') && 'Pri mikrovlnke je podľa návodu výkon, čas je odhad.'].filter(Boolean).join(' ')}</p></details>`;
}
const shortStep = (r, s) => r.own ? esc(s) : A.parts(s).map(p => p.lv ? pill(`${p.lv[0] === 'Boil' ? '' : 'stupeň '}${A.levelText(p.lv)}`) : esc(p.t).replace(/predhrej na \d+ °C/, m => `${m} ${pill(`Tradičné, výška ${A.OVEN.get(r.id)?.shelf}`)}`)).join(' ').replace(/( <span class="lvl">[^<]*<\/span>) ?([.,;])/g, '$2$1');
$('#rbody').addEventListener('toggle', e => {
  const open = e.target.open, save = (k, v) => { try { localStorage.setItem(k, v ? '1' : ''); } catch { /* private mode */ } };
  if (e.target.id === 'rnut') save('jedlo_hodnoty', nutrOpen = open);
  if (e.target.id === 'rdet') save('jedlo_podrobne', detOpen = open);
}, true);
function openNutr(who) {
  nwho = who === undefined ? mine.get() : +who;
  $('#nwho').innerHTML = people().map((p, i) => `<input type="radio" name="nw" id="nw${i}" value="${i}" ${i === nwho ? 'checked' : ''}><label for="nw${i}">${esc(p.name)}</label>`).join('');
  renderNutr(); $('#ndlg').showModal(); $('#ndlg').scrollTop = 0;
}
const limit = (r, l) => !l ? '–' : l[0] == null ? `do ${nv(r, l[1])}` : l[1] == null ? `od ${nv(r, l[0])}` : `${nv(r, l[0])} – ${nv(r, l[1])}`;
function renderNutr() {
  const p = saved()[nwho], all = P.SLOTS.map(s => [s, P.batchAt(S.plan, day, s.id)]), on = all.filter(([, b]) => b && recBy.has(b.r)), none = all.filter(x => !on.includes(x)).map(([s]) => s.name.toLowerCase());
  const extra = P.extrasOn(S.extra, day), mineX = extra.filter(x => x.who === nwho), t = P.dayValues(on.map(([, b]) => scaleOf(b, day)), extra, 3)[nwho], goal = P.target(p), d = { ...daily(p, goal), kcal: [goal], kj: [goal * 4.184] };
  $('#nday').textContent = (day === today() ? 'Dnes, ' : '') + dayText(day);
  $('#nbody').innerHTML = `${none.length ? `<p class="warn">Chýba ${none.join(', ')}, súčet je len z naplánovaných jedál.</p>` : ''}
    ${mineX.length ? `<p class="hint">${mineX.map(x => esc(x.name)).join(', ')}: započítané sú len kalórie a bielkoviny.</p>` : ''}
    ${nutrTable('Za deň', ['v jedle', 'má byť'], (r, i) => i ? (isE(r) ? nv(r, d[r.k][0]) : limit(r, d[r.k])) : `<b>${nv(r, t[r.k])}</b>`)}
    <p class="hint">Vyrátané zo surovín podľa tabuliek a etikiet, počítaj s odchýlkou. Soľ pridaná pri varení v tom nie je a časť vitamínov sa varením stratí.</p>
    <p class="hint">Stĺpec „má byť“ sú odporúčania EFSA a WHO pre ${p.sex === 'd' ? 'deti od 1 do 3 rokov' : p.sex === 'f' ? p.milk > 0 ? 'dojčiace ženy' : 'ženy' : 'mužov'}. Vitamíny a minerály stačí splniť v priemere za viac dní. Vitamínu D býva v jedle málo, telo si ho tvorí hlavne na slnku.</p>`;
}
$('#nwho').addEventListener('change', e => { nwho = +e.target.value; renderNutr(); });

/* ---------- on top of the plan: a protein shake and the like ---------- */
const EXTRAS = [['Proteín s vodou', 120, 23], ['Proteín s mliekom', 280, 31], ['Proteínová tyčinka', 200, 20]];
const SMALLER = [['R', 'Celý deň rovnomerne'], ['D', 'Od desiaty'], ['O', 'Od obeda'], ['L', 'Od olovrantu'], ['V', 'Len z večere'], ['', 'Porcie nezmenšovať']];
const lessText = (x, pp, list = S.extra) => P.SLOTS.map(s => [s.name.toLowerCase(), P.cutOf(list, x.who, pp[x.who].kcal, day, s.id)]).filter(c => c[1] >= 5);
function extraRow(x, pp) {
  const c = lessText(x, pp);
  return `<li class="meal"><button class="mopen" data-act="extra" data-id="${x.id}"><span class="mslot">Navyše${x.daily ? ', každý deň' : ''}</span><b>${esc(x.name)}</b><span class="mk">${esc(pp[x.who].name)} ${n0(x.kcal)} kcal${x.p ? `, ${n0(x.p)} g bielkovín` : ''}</span><span class="mk">${c.length ? `O to menšie porcie: ${c.map(k => k[0]).join(', ')}` : 'Porcie sa nezmenšili'}</span></button></li>`;
}
let ex = null; // the one being edited, or {}
const mine = { get: () => { try { return localStorage.getItem('jedlo_kto') === '1' ? 1 : 0; } catch { return 0; } }, set: v => { try { localStorage.setItem('jedlo_kto', v); } catch { /* private mode */ } } };
const firstSmaller = () => day === today() ? P.nextSlot(new Date().getHours()) : day < today() ? '' : 'R';
function openExtra(x) {
  if (!isSet()) { location.hash = '#nastavenia'; return; }
  ex = x || {}; const pp = people(), who = x ? x.who : mine.get(), kind = x ? EXTRAS.findIndex(e => e[0] === x.name) : 0;
  $('#ewho').innerHTML = pp.slice(0, 2).map((p, i) => `<input type="radio" name="ew" id="ew${i}" value="${i}" ${i === who ? 'checked' : ''}><label for="ew${i}">${esc(p.name)}</label>`).join('');
  $('#ekind').innerHTML = [...EXTRAS.map(e => e[0]), 'Iné'].map((t, i) => `<input type="radio" name="ek" id="ek${i}" value="${i}" ${i === (kind < 0 ? EXTRAS.length : kind) ? 'checked' : ''}><label for="ek${i}">${t}</label>`).join('');
  $('#efrom').innerHTML = SMALLER.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  $('#en').value = x ? x.name : ''; $(x && x.daily ? '#ed1' : '#ed0').checked = true;
  $('#ed0').nextElementSibling.textContent = day === today() ? 'Len dnes' : 'Len tento deň';
  if (x) { $('#ekcal').value = x.kcal; $('#eprot').value = x.p || ''; } else fillExtra();
  $('#efrom').value = x ? x.from : firstSmaller();
  $('#edel').hidden = !x; $('#eskip').hidden = !(x && x.daily); $('#edel').textContent = x && x.daily ? 'Od tohto dňa už nie' : 'Odstrániť';
  noteExtra(); $('#edlg').showModal();
}
// The values used last time for the same thing, so the label has to be read only once.
function fillExtra() {
  const e = EXTRAS[+$('input[name=ek]:checked').value], old = e && S.extra.filter(x => x.name === e[0] && !(x.kcal === 240 && x.p === 32)) // not what was offered with 1,5 % milk
   .sort((a, b) => (b.at || 0) - (a.at || 0))[0];
  $('#ekcal').value = !e ? '' : old ? old.kcal : e[1]; $('#eprot').value = !e ? '' : old ? old.p || '' : e[2];
}
function readExtra() {
  const k = +$('input[name=ek]:checked').value, daily = $('#ed1').checked, from = $('#efrom').value, { first, ...old } = ex;
  const x = { ...old, who: +$('input[name=ew]:checked').value, name: EXTRAS[k] ? EXTRAS[k][0] : $('#en').value.trim() || 'Niečo navyše', kcal: Math.round(+$('#ekcal').value), p: Math.round(+$('#eprot').value || 0), day: ex.day || day, daily, from };
  if (!daily) { delete x.to; delete x.skip; x.day = day; }
  // What was eaten before it was added today cannot get smaller any more.
  else if (ex.daily) { if (first !== undefined) x.first = first; }
  else if (day === today() && from && P.SLOTS.findIndex(s => s.id === from) < P.SLOTS.findIndex(s => s.id === firstSmaller())) x.first = firstSmaller();
  else if (day === today() && from && !firstSmaller()) x.first = '';
  return x;
}
function noteExtra() {
  $('#enl').hidden = !!EXTRAS[+$('input[name=ek]:checked').value];
  const x = readExtra(), pp = people(), n = $('#enote'); if (!(x.kcal > 0)) { n.textContent = ''; return; }
  const list = [...S.extra.filter(y => y.id !== ex.id), x], c = lessText(x, pp, list);
  const over = P.extrasOn(list, day).filter(y => y.who === x.who).reduce((a, y) => a + y.kcal, 0) - c.reduce((a, k) => a + k[1], 0);
  n.textContent = `${pp[x.who].name}${day === today() ? ' dnes' : ''}: ${c.length ? c.map(([t, k]) => `${t} o ${n0(k)} kcal menej`).join(', ') + '.' : 'porcie ostávajú rovnaké.'}${over > 20 ? ` Deň vyjde asi o ${n10(over)} kcal nad cieľ.` : ''}`;
}
$('#eform').addEventListener('input', noteExtra);
$('#eform').addEventListener('change', e => {
  if (e.target.name === 'ek') { fillExtra(); if (!EXTRAS[+e.target.value]) $('#en').value = ''; }
  if (e.target.name === 'ed') $('#efrom').value = e.target.id === 'ed1' ? 'R' : firstSmaller();
  noteExtra();
});
function saveExtra(x, text) { // x without `gone` is written, with it deleted
  const old = S.extra.find(y => y.id === x.id), go = y => {
    const { id, gone, ...d } = y; S.extra = [...S.extra.filter(z => z.id !== id), ...(gone ? [] : [{ id, ...d }])];
    if (gone) drop(`${C.extra}/${id}`); else put(`${C.extra}/${id}`, d); render();
  };
  go(x); $('#edlg').close(); toast(text, 'Vrátiť', () => go(old || { id: x.id, gone: true }));
}
$('#eform').addEventListener('submit', e => {
  e.preventDefault(); const x = readExtra(); if (!(x.kcal > 0)) { $('#ekcal').focus(); return; }
  mine.set(x.who); saveExtra({ ...x, id: ex.id || 'n_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now() }, 'Zapísané, porcie sú prepočítané');
});
$('#edel').onclick = () => { const to = P.addDays(day, -1); saveExtra(ex.daily && to >= ex.day ? { ...ex, to } : { ...ex, gone: true }, 'Odstránené, porcie sú prepočítané'); };
$('#eskip').onclick = () => saveExtra({ ...ex, skip: [...(ex.skip || []), day] }, 'V tento deň vynechané');

const boxLine = b => { const t = boxText(P.tally(P.boxesFor(recBy.get(b.r), b.slot, b.days, people(), b.start, boxOpts()).rows)); return t ? `<span class="mk">Krabičky: ${t}</span>` : ''; };

// Cooked: what was used disappears from the food at home; taking it back returns it.
function cook(b, on) {
  const r = recBy.get(b.r); if (!r || !isSet()) return;
  const nb = { ...b, cooked: on };
  if (on) {
    nb.used = {};
    for (const [id, g] of scaleOf(b).ing) { const s = S.stock.get(id); if (s && s.g > 0) nb.used[id] = Math.round(Math.min(g, s.g)); }
    for (const [id, g] of Object.entries(nb.used)) moveStock(id, -g);
  } else { for (const [id, g] of Object.entries(b.used || {})) moveStock(id, g); delete nb.used; }
  writePlan({ set: [nb] });
}
// Added on the server, so two phones changing the same food both count.
function moveStock(id, g) {
  const s = S.stock.get(id);
  if (s && s.g === null) return;
  if (s) { s.g += g; db.doc(`${C.stock}/${id}`).bump('g', g, g > 0 ? { at: Date.now() } : undefined).catch(fail); if (s.g <= 0.5) S.stock.delete(id); }
  else if (g > 0) { const x = { g, at: Date.now() }; S.stock.set(id, x); put(`${C.stock}/${id}`, x); }
}

/* ---------- Plán ---------- */
let mv = { on: false, pick: '' }, drag = null; // mv: meals are being moved, pick: id of the one chosen by a tap; drag: the one under the finger
function renderPlan() {
  if (drag && drag.ghost) return; // after it is dropped
  const end = P.addDays(wstart, 6), a = P.toDate(wstart), z = P.toDate(end);
  $('#wlabel').textContent = `${a.getDate()}. ${a.getMonth() === z.getMonth() ? '' : MG[a.getMonth()] + ' '}– ${z.getDate()}. ${MG[z.getMonth()]}`;
  if (!isSet()) { $('#week').innerHTML = $('#wbox').innerHTML = $('#wbake').innerHTML = ''; $('#legend').innerHTML = got.set ? needSetup() : ''; return; }
  const cols = P.SLOTS.filter(s => snacks === 'DL'.includes(s.id)), kinds = new Set(), t = today(), from = mv.on && batchBy(mv.pick); if (!from) mv.pick = '';
  // Where the chosen meal can go; before one is chosen, which of them can be moved at all.
  const can = b => P.movable(b, t) && (!from || b.id === from.id || (P.suits(recBy.get(from.r), b.slot) && P.suits(recBy.get(b.r), from.slot)));
  $('#mvbar').innerHTML = !S.plan.some(b => P.movable(b, t) && recBy.has(b.r)) ? '' : !mv.on ? '<button class="sec mvgo" data-act="mvon">Presúvať jedlá</button>' + cookGo()
    : `<div class="note"><p aria-live="polite">${from ? `<b>${esc(recBy.get(from.r).name)}</b><br>Teraz ťukni na jedlo, s ktorým sa má vymeniť, alebo na prázdne miesto.` : '<b>Potiahni jedlo na iné a vymenia sa.</b><br>Alebo ťukni na jedno a potom na druhé.'}</p><div class="drow"><button class="sec" data-act="mvno" ${from ? '' : 'disabled'}>Zrušiť výber</button><button class="pri sm" data-act="mvoff">Hotovo</button></div></div>`;
  $('#week').classList.toggle('moving', mv.on);
  let h = '<span></span>' + cols.map(s => `<span class="wh">${s.name}</span>`).join('');
  for (let i = 0; i < 7; i++) {
    const d = P.addDays(wstart, i), x = P.toDate(d);
    h += `<button class="wd ${d === today() ? 'now' : ''}" style="grid-area:${i + 2}/1" data-act="goday" data-day="${d}" aria-label="${dayText(d)}">${WS[x.getDay()]}<b>${x.getDate()}</b></button>`;
    cols.forEach((s, c) => {
      const b = P.batchAt(S.plan, d, s.id), r = b && recBy.get(b.r);
      if (!r) { h += `<button class="bt add ${mv.on && (d < t || (from && !P.suits(recBy.get(from.r), s.id))) ? 'no' : ''}" style="grid-area:${i + 2}/${c + 2}" data-act="${mv.on ? 'mv' : 'fill'}" data-slot="${s.id}" data-day="${d}" aria-label="Vybrať: ${s.name}, ${dayText(d)}">+</button>`; return; }
      if (b.start !== d && i > 0) return; // continues from the day above
      const n = Math.min(P.diffDays(d, P.endOf(b)), 7 - i);
      kinds.add(r.main);
      h += `<button class="bt ${!mv.on ? '' : b.id === mv.pick ? 'sel' : can(b) ? '' : 'no'}" style="grid-area:${i + 2}/${c + 2}/span ${n};--k:var(--k-${r.main})" data-act="${mv.on ? 'mv' : 'open'}" ${mv.on ? `aria-pressed="${b.id === mv.pick}"` : ''} data-id="${b.id}"><span>${esc(r.name)}</span>${b.cooked ? `<span class="ok" aria-label="Uvarené">${OK.replace('<svg', '<svg class="ok"')}</span>` : ''}</button>`;
    });
  }
  $('#week').style.setProperty('--n', cols.length); $('#week').innerHTML = h;
  const box = P.boxesAtOnce({ batches: S.plan, recipes: recs, people: people(), from: wstart, days: 7, opts: boxOpts() });
  const bk = bakes().filter(x => x.start >= wstart && x.start <= end);
  $('#wbake').innerHTML = bk.length ? `<b>Pečenie chleba</b><br>${bk.map(x => `<button class="lnk" data-act="bread" data-n="${x.n}">${dayText(x.start)}: ${loaves(x.n)}</button>`).join('<br>')}` : '';
  $('#wbox').innerHTML = box.length ? `<b>Krabičky na tento týždeň</b><br>Naraz ich budete potrebovať najviac ${boxText(box)}.` : '';
  $('#legend').innerHTML = [...kinds].map(k => `<span><i ${kv(k)}></i>${KIND[k] || ''}</span>`).join('');
}
// Two meals trade places, or one goes to an empty one. el: the tile it was dropped on.
function moveTo(id, el) {
  const a = batchBy(id), to = el.dataset.id ? batchBy(el.dataset.id) : { slot: el.dataset.slot, start: el.dataset.day }; if (!a || !to) return;
  const x = P.moveMeal(a, to, { batches: S.plan, recipes: recs, today: today() }), name = b => recBy.get(b.r).name;
  mv.pick = '';
  if (x.err) { renderPlan(); if (x.err !== 'same') toast({ done: 'Uvarené jedlo sa už nepresúva', past: 'Tento deň už bol', slot: 'RDL'.includes(a.slot) && a.slot !== 'R' ? 'Desiata a olovrant sa dajú vymeniť len medzi sebou' : a.slot === 'R' || to.slot === 'R' ? 'Raňajky sa dajú vymeniť len s raňajkami' : 'Tieto dve jedlá sa vymeniť nedajú' }[x.err]); return; }
  const undo = writePlan(x), b = x.set[0], where = (s, d) => `${P.slotOf(s).name.toLowerCase()}, ${dayText(d)}`;
  toast({ swap: `Vymenené: ${name(a)} a ${to.r ? name(to) : ''}`, shift: 'Vymenené, jedlá medzi nimi sa posunuli', hole: x.hole ? `Vymenené. Prázdne ostalo: ${where(x.hole.slot, x.hole.start)}` : '',
    move: `${name(a)}: ${where(b.slot, b.start)}`, short: `${name(a)} len na ${b.days} ${dni(b.days)}, ďalej je už iné jedlo` }[x.kind], 'Vrátiť', undo);
}
// Dragging with a finger or a mouse, only while meals are being moved. The week itself holds the pointer, its tiles may be drawn again meanwhile.
const week = $('#week');
week.addEventListener('pointerdown', e => {
  const el = e.target.closest('.bt[data-id]'); if (!mv.on || !el || !e.isPrimary || e.button) return;
  const b = batchBy(el.dataset.id); if (b && P.movable(b, today())) drag = { id: b.id, el, x: e.clientX, y: e.clientY };
});
week.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    const r = drag.el.getBoundingClientRect(), g = drag.el.cloneNode(true); mv.pick = drag.id; renderPlan(); // shows where it can go
    g.className = 'bt ghost'; Object.assign(g.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${Math.min(r.height, 120)}px` }); g.removeAttribute('data-act');
    drag.dy = Math.max(0, drag.y - r.top - 90); document.body.append(g); drag.ghost = g; week.setPointerCapture(e.pointerId); edge();
  }
  drag.at = [e.clientX, e.clientY]; follow();
});
function follow() {
  drag.ghost.style.transform = `translate(${drag.at[0] - drag.x}px,${drag.at[1] - drag.y + drag.dy}px)`;
  const el = document.elementFromPoint(...drag.at), on = el && el.closest('#week .bt'), over = on && !on.classList.contains('no') && on.dataset.id !== drag.id ? on : null;
  for (const x of $$('#week .over')) if (x !== over) x.classList.remove('over');
  if (over) over.classList.add('over'); drag.on = on;
}
// The page scrolls when the finger comes near its edge.
function edge() {
  if (!drag || !drag.ghost) return;
  if (drag.at) { const y = drag.at[1], v = y < 110 ? -8 : y > innerHeight - 130 ? 8 : 0, was = scrollY; if (v) { scrollBy(0, v); if (scrollY !== was) follow(); } }
  requestAnimationFrame(edge);
}
function letGo(e) {
  const d = drag; drag = null; if (!d || !d.ghost) return;
  d.ghost.remove(); dropped = Date.now();
  if (e.type === 'pointerup' && d.on && d.on.dataset.id !== d.id) moveTo(d.id, d.on); else { mv.pick = ''; renderPlan(); }
}
let dropped = 0; // the click that comes after a drag is not a tap
for (const k of ['pointerup', 'pointercancel']) week.addEventListener(k, letGo);
function moveMode(on, pick = '') { mv = { on, pick }; if (location.hash === '#plan') renderPlan(); else location.hash = '#plan'; if (on) setTimeout(() => $('#mvbar').scrollIntoView(), 50); } // as much of the week as fits
function askPlan() {
  if (!isSet()) { location.hash = '#nastavenia'; return; }
  genNote(); $('#gdlg').showModal();
}
function genRange() {
  const from = P.addDays(today(), $('#gf1').checked ? 1 : 0);
  return { from, to: P.addDays(from, ($('#gn14').checked ? 14 : 7) - 1) };
}
function genNote() {
  const { from, to } = genRange(), n = S.plan.filter(b => !b.cooked && b.start >= from && b.start <= to).length;
  $('#gnote').textContent = [n ? 'Jedlá, ktoré ešte nie sú uvarené, sa v týchto dňoch nahradia novými.' : 'Každé jedlo sa varí raz a vydrží 2 až 3 dni, cez víkend sú raňajky čerstvé na každý deň.',
    S.stock.size ? 'Prednostne použijem to, čo máte doma.' : ''].filter(Boolean).join(' ');
}
$('#gform').addEventListener('change', genNote);
$('#gform').addEventListener('submit', e => {
  e.preventDefault(); $('#gdlg').close();
  const { from, to } = genRange();
  const res = P.plan({ from, to, batches: S.plan, recipes: recs, people: people(), stock: foodStock(), exclude: exclude(), banned: banned() });
  if (!res.set.length) { toast('V týchto dňoch už je všetko naplánované alebo uvarené'); return; }
  const old = P.addDays(today(), -60);
  const undo = writePlan({ set: res.set, del: [...res.del, ...S.plan.filter(b => b.start < old).map(b => b.id)] }, { from: res.set.map(b => b.start).sort()[0], to });
  for (const x of S.extra) if ((x.daily ? x.to || today() : x.day) < old) drop(`${C.extra}/${x.id}`);
  wstart = from === P.addDays(today(), 1) && P.SLOTS.some(s => P.batchAt(S.plan, today(), s.id)) ? today() : from;
  location.hash = '#plan'; render(); scrollTo(0, 0);
  toast('Jedálniček je pripravený', 'Vrátiť', undo);
});

/* ---------- recipe ---------- */
let cur = null, lock = null; // cur: { rid, bid, slot, days, one, day: whose portions to show }
function openRecipe(x) {
  if (!isSet()) { location.hash = '#nastavenia'; return; }
  cur = { one: false, ...x }; renderRecipe();
  if (!$('#rdlg').open) $('#rdlg').showModal();
  $('#rdlg').scrollTop = 0;
  if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { lock = l; if (!$('#rdlg').open) l.release(); }).catch(() => {}); // the screen stays on while cooking
}
$('#rdlg').addEventListener('close', () => { cur = null; if (lock) { lock.release().catch(() => {}); lock = null; } });
// Rice is cooked fresh for every day when the meal lasts three: how much for one day, 0 = all of it at once.
const dailyRice = (r, sc, days) => { const x = sc.ing.find(([id]) => id === 'ryza'); return x && r.keep === 3 && days > 1 ? P.roundG('ryza', x[1] * sc.one) : 0; };
function renderRecipe() {
  if (!cur) return;
  const b = cur.bid && S.plan.find(x => x.id === cur.bid), r = recBy.get(b ? b.r : cur.rid);
  if (!r || (cur.bid && !b)) { if ($('#rdlg').open) $('#rdlg').close(); return; }
  const slot = b ? b.slot : cur.slot || r.slots[0], days = b ? b.days : cur.days || Math.min(2, r.keep), at = b && P.addDays(b.start, nth(b, cur.day || b.start)), sc = b ? scaleOf(b, at) : P.scale(r, slot, days, people());
  const px = b ? plates(b, at) : P.portions(r, slot, days, people());
  const uneven = b && !px.same || b && Array.from({ length: days }, (_, i) => P.addDays(b.start, i)).some(d => people().some(p => p.cut && p.cut(d, slot) > 0));
  const ing = cur.one ? sc.ing.map(([id, g]) => [id, P.roundG(id, g * sc.one)]) : sc.ing, cv = P.cover(ing, foodStock()), miss = new Set(cv.missing.map(x => x[0]));
  const rice = sc.ing.find(([id]) => id === 'ryza'), steps = stepsOf(r, ing, cur.one ? 0 : dailyRice(r, sc, days), px.made[0] && { n: cur.one ? px.made[0].day : px.made[0].all, each: px.made[0].each });
  $('#rbody').innerHTML = `<div class="shead"><h2 id="rname">${esc(r.name)}</h2><button class="x" data-act="close" aria-label="Zavrieť">${X}</button></div>
    ${photo(r)}<p class="meta">${minutes(r)}, ${keeps(r)}${b ? `<br>${P.slotOf(slot).name}, ${dayText(b.start)}${b.days > 1 ? ` a ešte ${b.days - 1} ${dni(b.days - 1)}` : ''}` : ''}</p>
    <table class="port"><thead><tr><th>${!uneven ? 'Porcia na deň' : at === today() ? 'Porcia dnes' : `Porcia ${WS[P.toDate(at).getDay()]} ${P.toDate(at).getDate()}.`}</th><th>kcal</th><th>bielkoviny</th><th>podiel</th></tr></thead><tbody>${sc.per.map(p => `<tr><th scope="row">${esc(p.name)}</th><td>${n10(p.kcal)}</td><td>${n0(p.p)} g</td><td>${n0(p.share * 100)} %</td></tr>`).join('')}</tbody></table>
    ${onPlate(px, sc, cur.one || days < 2)}
    ${recipeNutr(sc)}
    <h3 class="sub">Suroviny${days > 1 ? '' : ' na 1 deň'}</h3>
    ${days > 1 ? `<div class="seg" role="radiogroup" aria-label="Množstvo surovín"><input type="radio" name="one" id="one0" ${cur.one ? '' : 'checked'}><label for="one0">Na ${days} ${dni(days)}</label><input type="radio" name="one" id="one1" ${cur.one ? 'checked' : ''}><label for="one1">Na 1 deň</label></div>` : ''}
    <ul class="ings">${ing.map(([id, g]) => `<li>${S.stock.size ? OK.replace('<svg', `<svg class="${id === 'voda' || miss.has(id) ? 'no' : ''}"`) : ''}<span class="t">${product(id)}</span><span class="v">${P.amount(id, g)}${id === 'voda' ? '' : `<small>${priceTag(id, g)}</small>`}</span></li>`).join('')}</ul>
    ${ingSum(ing, cur.one ? 1 : days)}
    ${ing.some(([id]) => id === BREAD.food) ? `<button class="lnk" data-act="bread" data-n="1">Recept na domáci chlieb</button>` : ''}
    ${b && !b.cooked ? restBox(b) : ''}
    ${r.spice ? `<p class="mute" style="padding-top:10px">Na dochutenie: ${esc(r.spice)}</p>` : ''}
    ${S.stock.size ? '<p class="hint" style="padding-top:6px">Fajka znamená, že je toho doma dosť.</p>' : ''}
    ${rice && r.keep === 3 && days > 1 && !cur.one ? `<p class="hint" style="padding-top:6px">Ryžu var každý deň čerstvú, na jeden deň ${P.weight(P.roundG('ryza', rice[1] * sc.one))} suchej.</p>` : ''}
    ${boxes(r, slot, days, b ? b.start : '')}
    ${gear(r, steps)}
    ${r.steps.length ? `<h3 class="sub">Postup</h3><ol class="stepl">${r.steps.map(s => `<li>${shortStep(r, s)}</li>`).join('')}</ol>` : ''}
    ${recipeDetail(steps, slot, cur.one ? 1 : days)}
    <div class="kid"><b>Pre dieťa</b>${esc(r.kid || 'Porciu odober pred solením a nakrájaj nadrobno. Celé orechy a iné tvrdé alebo okrúhle kúsky vynechaj.')}</div>
    <h3 class="sub">Uskladnenie</h3><p>${esc(r.store || `V uzavretej nádobe v chladničke ${r.keep} dni.`)}</p>
    <div class="ract">${b ? `<button class="pri" data-act="cook" data-id="${b.id}">${b.cooked ? 'Zrušiť „hotovo“ a vrátiť suroviny' : 'Hotovo, odrátať suroviny zo zásob'}</button>
      ${b.cooked ? '' : `<button class="sec" data-act="swap" data-id="${b.id}">Vymeniť za iné jedlo</button>${P.movable(b, today()) ? `<button class="sec" data-act="moveit" data-id="${b.id}">Presunúť na iný deň</button>` : ''}<button class="lnk" data-act="unplan" data-id="${b.id}">Vynechať z plánu</button>`}`
      : `<button class="pri" data-act="place" data-r="${r.id}">Zaradiť do plánu</button>`}
      ${r.own ? `<button class="lnk" data-act="own" data-r="${r.id}">Upraviť recept</button>` : ''}
      <button class="lnk" data-act="ban" data-r="${r.id}">${banned().includes(r.id) ? 'Znova navrhovať' : 'Tento recept nenavrhovať'}</button></div>`;
}
// What to put on each plate: a row for every part of the meal, a column for every person.
function onPlate(x, sc, oneDay) {
  const cell = (r, i) => { const a = r.n && (r.n[i] ? `<b>${n2(r.n[i])} ks</b>` : '–'), g = r.of ? '' : `${n0(about(r.g[i]))} g`, ml = r.ml ? `${n0(about(r.ml[i]))} ml` : ''; return a ? a + (g && r.n[i] ? `<small>${g}</small>` : '') : `<b>${g}</b>${ml ? `<small>${ml}</small>` : ''}`; };
  const sum = x.rows.filter(r => !r.of), made = x.made.map(m => `${m.label}: spolu ich sprav <b>${oneDay ? m.day : m.all}</b>${m.each ? `, na jeden kus asi ${n0(about(m.each))} g zmesi` : ''}.`);
  const note = [x.rows.some(r => r.ml) ? 'Mililitre odmeriaš hrnčekom alebo naberačkou.' : '', x.rows.some(r => r.ids[0] === 'chlieb' && r.ids.length === 1) ? 'Krajec chleba má asi 25 g, z jedného domáceho sendviča ich je 14.' : ''].filter(Boolean).join(' ');
  return `<h3 class="sub">Na tanier</h3><table class="port plt"><thead><tr><th></th>${sc.per.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr></thead>
    <tbody>${x.rows.map(r => `<tr${r.of ? ' class="of"' : ''}><th scope="row">${esc(r.label)}</th>${sc.per.map((_, i) => `<td>${cell(r, i)}</td>`).join('')}</tr>`).join('')}${sum.length > 1 ? `<tr class="all"><th scope="row">Spolu</th>${sc.per.map((_, i) => `<td><b>${n0(about(sum.reduce((a, r) => a + r.g[i], 0)))} g</b></td>`).join('')}</tr>` : ''}</tbody></table>
    ${made.length ? `<p class="made">${made.join('<br>')}</p>` : ''}<p class="hint">Váha hotového jedla, všetko je približne.${note ? ' ' + note : ''}</p>`;
}
function photo(r) {
  const f = photoOf(r.id); if (!f) return '';
  return `<figure class="photo"><img src="${f.big}" alt="${esc(r.name)}, ilustračná fotka" width="880" height="660" decoding="async"><figcaption>Ilustračná fotka: <a href="${esc(f.page)}" target="_blank" rel="noopener">${esc(f.by)}</a>, <a href="${LICENCE.url}" target="_blank" rel="noopener">${LICENCE.name}</a>, upravená</figcaption></figure>`;
}
const priceTag = (id, g) => { const c = cost(id, g, S.prices); return eur(c.v, c.est); };
function ingSum(ing, days) {
  const t = total(ing.filter(([id]) => id !== 'voda'), S.prices);
  return `<p class="isum"><span>Suroviny spolu</span><b>${eur(t.v, t.est)}</b></p>${days > 1 ? `<p class="hint">Na deň pre všetkých ${eur(t.v / days, t.est)}. Ráta sa len použité množstvo, v nákupe sú celé balenia.</p>` : ''}`;
}
// What to do with opened packs: which rest this meal takes and where the rest of it goes.
const ON = ['v nedeľu', 'v pondelok', 'v utorok', 'v stredu', 'vo štvrtok', 'v piatok', 'v sobotu'], TILL = ['nedele', 'pondelka', 'utorka', 'stredy', 'štvrtka', 'piatka', 'soboty'];
const shortDay = (names, d) => `${names[P.toDate(d).getDay()]} ${P.toDate(d).getDate()}. ${P.toDate(d).getMonth() + 1}.`;
const shortName = id => foodName(id).replace(/ (\(|v konzerve|v náleve).*/, '');
function restBox(b) {
  const x = P.leftovers({ batches: S.plan, recipes: recs, people: people(), stock: foodStock(), bake: bakes() }), take = x.take.get(b.id) || [], left = x.left.get(b.id) || [];
  if (!take.length && !left.length) return '';
  return `<div class="rest"><b>Otvorené balenia</b><ul>${take.map(t => `<li>${shortName(t.id)}: zober najprv zvyšok z ${shortDay(TILL, t.from.start)}, je ho ${P.amount(t.id, t.g)}.</li>`).join('')}${left.map(l => `<li>${shortName(l.id)}: ostane ${P.amount(l.id, l.g)}. ${l.next ? `Odlož do krabičky, ${shortDay(ON, l.next.start)} sa použije ${l.next.slot === P.BAKE ? 'do chleba' : `do jedla ${esc(recBy.get(l.next.r).name)}`}.` : `V pláne už na to nič nie je, treba to minúť do ${shortDay(TILL, l.until)}`}</li>`).join('')}</ul></div>`;
}
function boxes(r, slot, days, start) {
  const o = boxOpts(), x = P.boxesFor(r, slot, days, people(), start, o);
  if (days < 2) return '<h3 class="sub">Krabičky</h3><p class="mute">Zje sa hneď, krabičky netreba.</p>';
  const apart = x.apart.length ? `<p class="hint" style="padding-top:8px">Mimo krabičiek, až pri jedle: ${listText(x.apart, 9).toLowerCase()}.</p>` : '';
  if (!x.n) return `<h3 class="sub">Krabičky</h3><p class="mute">Skladá sa až pri jedle, krabičky netreba.</p>${apart}`;
  return `<h3 class="sub">Krabičky: ${x.n} ks</h3><p>Priprav si <b>${boxText(P.tally(x.rows))}</b>.</p>
    <div class="seg" style="margin-top:10px" role="radiogroup" aria-label="Ktoré porcie do krabičiek"><input type="radio" name="bx" id="bx1" ${o.all ? 'checked' : ''}><label for="bx1">Všetky porcie</label><input type="radio" name="bx" id="bx0" ${o.all ? '' : 'checked'}><label for="bx0">Prvý deň jeme hneď</label></div>
    <table class="port boxes"><thead><tr><th>Do krabičky</th><th>jedlo</th><th>krabičky</th></tr></thead><tbody>${x.rows.map(w => `<tr><th scope="row">${esc(w.name)}${w.shared ? ' spolu' : ''}</th><td>asi ${n10(w.ml)}&nbsp;ml</td><td>${w.n}×&nbsp;${n0(w.size)}&nbsp;ml</td></tr>`).join('')}</tbody></table>
    ${apart}<a class="lnk" href="#nastavenia">Zmeniť objemy krabičiek</a>`;
}
$('#rbody').addEventListener('change', e => { if (e.target.name === 'bx') saveSet({ boxes: { sizes: boxOpts().sizes, all: e.target.id === 'bx1' } }); if (e.target.name === 'one') { cur.one = e.target.id === 'one1'; const y = $('#rdlg').scrollTop; renderRecipe(); $('#rdlg').scrollTop = y; } });

/* ---------- several meals at once ---------- */
// What is chosen and the plan that is being cooked stay in this phone, the app may be closed meanwhile.
// ks: { ids: planned meals, bread: [days], extra: [{ r, slot, days }], cooks }; kr: { meals: [{ id, bread, r, name, main }], plan, at: when it started, 0 = not yet, done: { step: minute }, cooks }
const ksNew = () => ({ ids: S.plan.filter(b => b.start === today() && !b.cooked && recBy.has(b.r)).map(b => b.id), bread: bakes().filter(x => x.start === today()).map(x => x.start), extra: [], cooks: 1 });
let ks = null, kr = (x => x && x.v === 1 && (x.at ? Date.now() - x.at < 864e5 : x.day === today()) ? x : null)(mem.get('varenie')), kq = '', kopen = new Set(), klock = null, kt = 0;
const keepRun = () => mem.set('varenie', kr), clock = t => new Date(t).toLocaleTimeString('sk-SK', { hour: 'numeric', minute: '2-digit' });
const span = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
const kNow = () => kr && kr.at ? Math.max(0, Math.floor((Date.now() - kr.at) / 60000)) : 0;
const kmeals = n => `${n} ${n === 1 ? 'jedlo' : n < 5 ? 'jedlá' : 'jedál'}`;
// Planned meals that can be cooked today. What is eaten straight from the pan is not cooked ahead.
const kList = () => S.plan.filter(b => !b.cooked && recBy.has(b.r) && P.endOf(b) > today() && b.start < P.addDays(today(), 7) && (b.start <= today() || recBy.get(b.r).keep > 1))
  .sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : P.SLOTS.findIndex(s => s.id === a.slot) - P.SLOTS.findIndex(s => s.id === b.slot));
// Cooked today, it has to be eaten in so many days. Returns the last good day when the plan goes beyond it.
const tooLong = (r, end) => { const good = P.addDays(today(), r.keep - 1); return P.addDays(end, -1) > good ? good : ''; };
const freezes = r => /zmraz/i.test(r.store || '');
function cookGo() {
  if (kr && kr.at) { const end = Math.max(...Work.retime(kr.plan.items, kr.done, kNow()).map((s, i) => s + kr.plan.items[i].a + kr.plan.items[i].w)); return `<div class="note"><p><b>Prebieha varenie</b><br>${Object.keys(kr.done).length < kr.plan.items.length ? `Všetko bude hotové o ${clock(kr.at + end * 60000)}.` : 'Všetko je hotové.'}</p><button class="pri sm" data-act="kgo">Pokračovať</button></div>`; }
  return kList().length + bakes().length > 1 ? '<button class="sec kgo" data-act="kgo">Variť viac jedál naraz</button>' : '';
}
function openCook() {
  if (!isSet()) { location.hash = '#nastavenia'; return; }
  if (!kr) { ks = ks || ksNew(); kq = ''; }
  renderCook(); if (!$('#kdlg').open) $('#kdlg').showModal(); $('#kdlg').scrollTop = 0;
  clearInterval(kt); kt = setInterval(() => { if (kr && kr.at) renderCook(); }, 20000); wake();
}
const wake = () => { if (navigator.wakeLock && kr && kr.at && !klock) navigator.wakeLock.request('screen').then(l => { klock = l; l.addEventListener('release', () => { klock = null; }); if (!$('#kdlg').open) l.release(); }).catch(() => {}); };
$('#kdlg').addEventListener('close', () => { clearInterval(kt); if (klock) klock.release().catch(() => {}); render(); });
function renderCook() {
  const d = $('#kdlg'), y = d.scrollTop, a = document.activeElement, at = a && $('#kbody').contains(a) ? a.id ? `#${a.id}` : a.dataset.act ? `[data-act="${a.dataset.act}"]${a.dataset.k ? `[data-k="${a.dataset.k}"]` : ''}` : '' : '';
  const head = (t, p) => `<div class="shead"><div class="t"><h2 id="kname">${t}</h2>${p ? `<p class="meta">${p}</p>` : ''}</div><button class="x" data-act="close" aria-label="Zavrieť">${X}</button></div>`;
  $('#kbody').innerHTML = !kr ? cookPick(head) : cookPlan(head);
  d.scrollTop = y; const f = at && $('#kbody ' + at); if (f) f.focus({ preventScroll: true });
}
function cookPick(head) {
  const list = kList(), bread = bakes().filter(x => x.start < P.addDays(today(), 7)), days = [...new Set([...list.map(b => b.start < today() ? today() : b.start), ...bread.map(x => x.start)])].sort();
  ks.ids = ks.ids.filter(id => list.some(b => b.id === id)); ks.bread = ks.bread.filter(s => bread.some(x => x.start === s));
  const row = (act, k, on, pic, name, info, warn = '') => `<li><button class="row krow" role="checkbox" aria-checked="${on}" data-act="${act}" data-k="${k}"><span class="ck">${OK}</span>${pic}<span class="t">${esc(name)}<small>${info}</small>${warn ? `<small class="kwarn">${warn}</small>` : ''}</span></button></li>`;
  const meal = b => {
    const r = recBy.get(b.r), good = tooLong(r, P.endOf(b));
    return row('kpick', b.id, ks.ids.includes(b.id), thumb(r), r.name, `${P.slotOf(b.slot).name}${b.days > 1 ? ` na ${b.days} ${dni(b.days)}` : ''}, ${r.act} min práce`,
      good ? `Uvarené dnes vydrží do ${shortDay(TILL, good)}, ${freezes(r) ? 'porcie na neskôr zamraz.' : 'v pláne je dlhšie. Radšej ho uvar neskôr.'}` : '');
  };
  const n = ks.ids.length + ks.bread.length + ks.extra.length, q = P.norm(kq), found = q.length > 1 ? recs.filter(r => P.norm(r.name).includes(q) && !ks.extra.some(x => x.r === r.id)).slice(0, 6) : [];
  return `${head('Variť naraz', 'Zaškrtni, čo ideš variť. Zostavím poradie práce tak, aby bolo všetko čo najskôr hotové.')}
    ${days.map(d => `<h3 class="sub">${d === today() ? 'Dnes' : d === P.addDays(today(), 1) ? 'Zajtra' : cap(dayText(d))}</h3><ul class="rows">${list.filter(b => (b.start < today() ? today() : b.start) === d).map(meal).join('')}${bread.filter(x => x.start === d).map(x => row('kbread', x.start, ks.bread.includes(x.start), thumb(BREAD), BREAD.name, `${loaves(x.n)}, ${BREAD.act} min práce, s kysnutím asi 3 hodiny`)).join('')}</ul>`).join('')}
    <h3 class="sub">Mimo plánu</h3>
    ${ks.extra.length ? `<ul class="rows">${ks.extra.map((x, i) => { const r = recBy.get(x.r); return `${row('kextra', i, true, thumb(r), r.name, `${r.act} min práce`).replace('</li>', '')}${r.keep > 1 ? `<div class="seg seg3 kdays" role="radiogroup" aria-label="Na koľko dní">${Array.from({ length: Math.min(3, r.keep) }, (_, j) => j + 1).map(j => `<input type="radio" name="kd${i}" id="kd${i}_${j}" value="${j}" data-i="${i}" ${x.days === j ? 'checked' : ''}><label for="kd${i}_${j}">Na ${j} ${dni(j)}</label>`).join('')}</div>` : ''}</li>`; }).join('')}</ul>` : ''}
    <input class="in" id="kq" type="search" placeholder="Pridať iný recept" aria-label="Hľadať recept, ktorý nie je v pláne" value="${esc(kq)}" autocomplete="off">
    <ul class="rows" id="kres">${found.map(r => `<li><button class="row" data-act="kadd" data-k="${r.id}">${thumb(r)}<span class="t">${esc(r.name)}<small>${minutes(r)}</small></span><span class="v">Pridať</span></button></li>`).join('')}${q.length > 1 && !found.length ? '<li class="mute" style="padding:12px 0">Taký recept tu nie je.</li>' : ''}</ul>
    <div class="kbar"><div class="seg" role="radiogroup" aria-label="Koľkí budete variť"><input type="radio" name="kc" id="kc1" ${ks.cooks === 1 ? 'checked' : ''}><label for="kc1">Varí jeden</label><input type="radio" name="kc" id="kc2" ${ks.cooks === 2 ? 'checked' : ''}><label for="kc2">Varíme dvaja</label></div>
      <button class="pri" data-act="kmake" ${n ? '' : 'disabled'}>${n ? `Zostaviť plán, ${kmeals(n)}` : 'Zostaviť plán'}</button></div>`;
}
$('#kbody').addEventListener('change', e => {
  if (e.target.name === 'kc') { ks.cooks = e.target.id === 'kc2' ? 2 : 1; renderCook(); }
  if (/^kd\d/.test(e.target.name)) { ks.extra[+e.target.dataset.i].days = +e.target.value; renderCook(); }
});
$('#kbody').addEventListener('input', e => { if (e.target.id === 'kq') { kq = e.target.value; const c = e.target.selectionStart; renderCook(); $('#kq').setSelectionRange(c, c); } });
$('#kbody').addEventListener('toggle', e => { const k = e.target.dataset && e.target.dataset.o; if (k) kopen[e.target.open ? 'add' : 'delete'](k); }, true);
// Everything the work plan needs to know about the chosen meals.
function cookMeals() {
  const one = (r, slot, days, start, id) => {
    const b = { r: r.id, slot, days, start }, sc = id ? scaleOf(b) : P.scale(r, slot, days, people()), px = id ? plates(b) : P.portions(r, slot, days, people()), daily = dailyRice(r, sc, days), sum = l => l.reduce((a, [f, g]) => a + (f === 'voda' ? 0 : g), 0);
    const d = r.own ? null : stepsOf(r, sc.ing, daily, px.made[0] && { n: px.made[0].all, each: px.made[0].each }), later = start > today(), good = tooLong(r, P.addDays(start, days));
    const rows = days > 1 || later ? P.boxesFor(r, slot, days, people(), start, boxOpts()) : { n: 0 }, hot = A.OVEN.has(r.id) || (d && d.steps.some(([, t]) => A.levels(t).length));
    return { id, r: r.id, name: r.name, main: r.main, tools: d ? d.tools : '', ing: daily ? sc.ing.map(([f, g]) => [f, f === 'ryza' ? later ? 0 : daily : g]).filter(x => x[1]) : sc.ing, all: sc.ing,
      rec: r, steps: d ? d.steps : [], k: sum(sc.ing) / (sum(r.ing) || 1), now: days === 1 && !later, rice: !(daily && later), pieces: px.made[0] ? px.made[0].all : 0, fry: A.fryOf(r.id),
      box: rows.n ? `${hot ? 'Nechaj najviac pol hodiny chladnúť, potom rozdeľ' : 'Rozdeľ'} do krabičiek: ${boxText(P.tally(rows.rows))}. ${hot ? 'Najneskôr do 2 hodín daj' : 'Hneď daj'} do chladničky.${good && freezes(r) ? ` Čo sa bude jesť po ${shortDay(AFTER, good)}, zamraz.` : ''}` : '', note: daily ? (later ? 'ryžu uvar až v deň jedla' : 'ryža je len na dnes, na ďalšie dni ju uvar čerstvú') : '' };
  };
  return [...ks.ids.map(batchBy).filter(Boolean).map(b => one(recBy.get(b.r), b.slot, b.days, b.start, b.id)), ...ks.extra.map(x => one(recBy.get(x.r), x.slot, x.days, today(), '')),
    ...bakes().filter(x => ks.bread.includes(x.start)).map(x => { const ing = dough(x.n), d = stepsOf(BREAD, ing, 0, { n: x.n * BREAD.loaves, each: 390 }); return { bread: x.n, r: BREAD.id, name: BREAD.name, main: 'sladke', tools: d.tools, ing, all: ing, rec: BREAD, steps: d.steps, k: x.n, now: false, rice: true, pieces: 0, fry: '', box: '', note: '' }; })];
}
const AFTER = ['nedeli', 'pondelku', 'utorku', 'strede', 'štvrtku', 'piatku', 'sobote'];
// Cutting the same thing for more meals goes faster at one go.
const CUT = ['cibula', 'cesnak', 'zemiaky', 'mrkva', 'petrzlen', 'zeler', 'por', 'paprika', 'cuketa', 'brokolica', 'karfiol', 'jablko', 'syr', 'parmezan'];
function makeCook() {
  const ms = cookMeals(); if (!ms.length) return;
  const plan = Work.schedule(ms, { cooks: ks.cooks }), sum = new Map(); for (const m of ms) for (const [id, g] of m.ing) if (id !== 'voda') sum.set(id, (sum.get(id) || 0) + g);
  const same = CUT.map(id => [id, ms.filter(m => m.ing.some(x => x[0] === id))]).filter(x => x[1].length > 1).map(([id, l]) => `${shortName(id)}: spolu ${few(id, sum.get(id))} (${l.map(m => `${m.name} ${few(id, m.ing.find(x => x[0] === id)[1])}`).join(', ')})`);
  kr = { v: 1, day: today(), at: 0, done: {}, cooks: ks.cooks, plan, same, ing: [...sum], meals: ms.map(m => ({ id: m.id, bread: m.bread, r: m.r, name: m.name, main: m.main, tools: m.tools, note: m.note })) };
  kopen = new Set(); keepRun(); renderCook(); $('#kdlg').scrollTop = 0;
}
function cookPlan(head) {
  const { items, end, apart } = kr.plan, live = kr.at > 0, now = kNow(), s = live ? Work.retime(items, kr.done, now) : items.map(x => x.s), base = kr.at || Date.now(), at = m => clock(base + m * 60000);
  const fin = Math.max(...items.map((x, i) => s[i] + x.a + x.w)), nd = Object.keys(kr.done).length, left = items.length - nd, names = people().map(p => p.name), who = mem.get('kto') === 1 ? [names[1], names[0]] : [names[0], names[1]];
  const tag = x => `<span class="km"><i ${kv(kr.meals[x.m].main)}></i>${esc(x.heat ? 'Rúra' : kr.meals[x.m].name)}</span>`, mins = x => [x.a ? `${x.a} min práce` : '', x.w ? x.heat ? `${x.w} min sa nahrieva` : `${x.a ? 'potom ' : ''}${x.w} min ${x.on === 'h' ? 'na platni' : x.on === 'o' ? 'v rúre' : x.on === 'f' ? 'vo fritéze' : 'čaká'}` : ''].filter(Boolean).join(', ');
  const row = (x, i) => `<li class="kst ${i in kr.done ? 'on' : ''}"><span class="kt">${at(s[i])}</span><details data-o="s${i}" ${kopen.has('s' + i) ? 'open' : ''}><summary><b>${esc(x.t)}</b>${tag(x)}<small>${[kr.cooks > 1 ? esc(who[x.who]) : '', mins(x)].filter(Boolean).join(', ')}</small></summary><p>${stepHtml(x.x)}</p></details>${live ? `<button class="kck" data-act="${i in kr.done ? 'kundo' : 'kdone'}" data-k="${i}" aria-label="${i in kr.done ? 'Vrátiť' : 'Hotovo'}: ${esc(x.t)}">${OK}</button>` : ''}</li>`;
  const rows = f => items.map((x, i) => [x, i]).filter(([, i]) => f(i)).sort((a, b) => s[a[1]] - s[b[1]] || a[1] - b[1]).map(([x, i]) => row(x, i)).join('');
  const more = (k, t, h) => h ? `<details class="more" data-o="${k}" ${kopen.has(k) ? 'open' : ''}><summary>${t}</summary>${h}</details>` : '', stock = foodStock(), miss = new Set(S.stock.size ? P.cover(kr.ing, stock).missing.map(x => x[0]) : []);
  const ready = `${kr.same.length ? `<div class="rest"><b>Nakrájaj naraz pre všetky jedlá</b><ul>${kr.same.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}${kr.meals.some(m => m.note) ? `<p class="hint" style="padding-top:12px">${kr.meals.filter(m => m.note).map(m => `${esc(m.name)}: ${m.note}.`).join('<br>')}</p>` : ''}
    ${more('ing', `Suroviny na všetko${miss.size ? `, chýba ${miss.size}` : ''}`, `<ul class="ings">${kr.ing.map(([id, g]) => `<li>${S.stock.size ? OK.replace('<svg', `<svg class="${miss.has(id) ? 'no' : ''}"`) : ''}<span class="t">${product(id)}</span><span class="v">${P.amount(id, g)}</span></li>`).join('')}</ul>`)}
    ${more('tools', 'Náradie', kr.meals.filter(m => m.tools).map(m => `<p class="need"><b>${esc(m.name)}</b>${esc(m.tools)}</p>`).join(''))}`;
  if (!live) return `${head('Plán práce', kr.meals.length > 4 ? kmeals(kr.meals.length) : kr.meals.map(m => esc(m.name)).join(', '))}
    <div class="ksum"><b>${span(end)}</b><p>Keď začneš teraz, všetko bude hotové o ${at(end)}.${apart - end > 4 ? ` Po jednom by to trvalo ${span(apart)}.` : ''}</p></div>
    <button class="pri kfull" data-act="kstart">Začať variť</button><button class="lnk" data-act="kback">Zmeniť výber</button>
    ${ready}<h3 class="sub">Poradie práce</h3><ol class="ksteps">${rows(() => true)}</ol><p class="hint">Ťukni na krok a uvidíš presný postup. Minúty sú odhad, pri varení sa časy samé posúvajú podľa toho, čo odškrtneš.</p>`;
  const cur = Work.current(items, kr.done, kr.cooks, now), hot = Work.urgent(items, kr.done, now), on = Work.running(items, kr.done, now);
  const card = i => { const x = items[i], wait = Math.max(0, ...x.pre.map(([p, w]) => (p in kr.done ? kr.done[p] - items[p].a : s[p]) + w)) - now; return `<div class="know" aria-live="polite"><p class="kw">${kr.cooks > 1 ? `${esc(who[x.who])}, ` : ''}${wait > 0 ? `o ${span(wait)}, ${at(now + wait)}` : hot.includes(i) ? 'najprv toto, už je to hotové' : 'teraz'}</p><h3>${esc(x.t)}</h3>${tag(x)}<p class="kx">${stepHtml(x.x)}</p><p class="mute">${mins(x) ? cap(mins(x)) + '.' : ''}</p><button class="pri" data-act="kdone" data-k="${i}">Hotovo</button></div>`; };
  return `${head('Varíme', left ? `Všetko bude hotové o <b>${at(fin)}</b>, ostáva ${span(Math.max(1, fin - now))}` : `Trvalo to ${span(Math.max(...Object.values(kr.done)))}`)}
    <div class="kprog" role="progressbar" aria-label="Hotové kroky" aria-valuemin="0" aria-valuemax="${items.length}" aria-valuenow="${nd}"><i style="width:${Math.round(nd / items.length * 100)}%"></i></div>
    ${left ? cur.map(card).join('') : `<div class="know"><h3>Všetko je hotové</h3><p class="kx">Jedlá sa označia ako uvarené a suroviny sa odrátajú zo zásob.</p><button class="pri" data-act="kend">Označiť ako uvarené</button><button class="lnk" data-act="kquit">Zavrieť bez označenia</button></div>`}
    ${on.length ? `<h3 class="sub">Práve sa robí samo</h3><ul class="krun">${on.map(({ i, until }) => `<li class="${until <= now ? 'due' : ''}"><span><b>${esc(items[i].heat ? 'Rúra sa nahrieva' : items[i].t)}</b>${items[i].heat ? '' : esc(kr.meals[items[i].m].name)}</span><span>${until <= now ? 'hotové' : `do ${at(until)}<small>${span(until - now)}</small>`}</span></li>`).join('')}</ul>` : ''}
    ${left > cur.length ? `<h3 class="sub">Potom</h3><ol class="ksteps">${rows(i => !(i in kr.done) && !cur.includes(i))}</ol>` : ''}
    ${nd ? more('done', `Hotové kroky (${nd})`, `<ol class="ksteps">${rows(i => i in kr.done)}</ol>`) : ''}
    ${ready}${left ? '<button class="lnk" data-act="kquit">Ukončiť varenie</button>' : ''}`;
}
const pickOf = (l, k) => l.includes(k) ? l.filter(x => x !== k) : [...l, k];
const COOKING = {
  kgo: () => openCook(),
  kpick: el => { ks.ids = pickOf(ks.ids, el.dataset.k); renderCook(); },
  kbread: el => { ks.bread = pickOf(ks.bread, el.dataset.k); renderCook(); },
  kextra: el => { ks.extra.splice(+el.dataset.k, 1); renderCook(); },
  kadd: el => { const r = recBy.get(el.dataset.k); ks.extra.push({ r: r.id, slot: r.slots[0], days: Math.min(2, r.keep) }); kq = ''; renderCook(); },
  kmake: () => makeCook(),
  kback: () => { kr = null; keepRun(); ks = ks || ksNew(); renderCook(); $('#kdlg').scrollTop = 0; },
  kstart: () => { kr.at = Date.now(); kopen = new Set(); keepRun(); renderCook(); $('#kdlg').scrollTop = 0; wake(); },
  kdone: el => { kr.done[+el.dataset.k] = kNow(); keepRun(); renderCook(); },
  kundo: el => { delete kr.done[+el.dataset.k]; keepRun(); renderCook(); },
  kquit: () => { const old = kr; kr = null; ks = null; keepRun(); $('#kdlg').close(); toast('Varenie je ukončené', 'Vrátiť', () => { kr = old; keepRun(); openCook(); }); },
  kend: () => {
    const undo = []; for (const m of kr.meals) if (m.bread) undo.push(baked(m.bread, true)); // the bread first, the meals take it
    for (const m of kr.meals) { const b = m.id && batchBy(m.id); if (b && !b.cooked && b.r === m.r) { cook(b, true); undo.push(() => { const x = batchBy(m.id); if (x && x.cooked) cook(x, false); }); } }
    kr = null; ks = null; keepRun(); $('#kdlg').close(); toast('Hotovo, suroviny sú odrátané zo zásob', 'Vrátiť', () => { undo.reverse().forEach(f => f()); render(); });
  },
};

/* ---------- choosing another meal ---------- */
let sw = null; // b: the batch whose recipe is being chosen, quick: a dinner to cook right now, rnd: the recipe offered at random, seen: those offered before
const choices = b => P.others(b, { batches: S.plan, recipes: recs, people: people(), stock: foodStock(), exclude: exclude(), banned: banned() });
function openSwap(b, title, quick = false) {
  sw = { b, quick, list: choices(b), rnd: '', seen: new Set() };
  $('#stime').hidden = !'OV'.includes(b.slot); $(quick ? '#st0' : '#st1').checked = true;
  $('#sdays').hidden = !quick || !!P.batchAt(S.plan, P.addDays(b.start, 1), b.slot); $('#sd1').checked = true;
  $('#sname').textContent = title; $('#sq').value = ''; renderSwap(); $('#sdlg').showModal(); $('#sdlg').scrollTop = 0;
}
function missText(cv, rest = []) { const l = cv.missing.map(x => x[0]).filter(id => !rest.includes(id)); return !S.stock.size ? '' : l.length ? toGet(l, 'chýba ', 3).toLowerCase() : 'všetko je doma'; }
const cap = s => s && s[0].toUpperCase() + s.slice(1);
// Bread is not bought but baked.
const toGet = (ids, buy, max) => { const l = ids.filter(id => id !== BREAD.food); return [l.length ? buy + listText(l, max).toLowerCase() : '', l.length < ids.length ? 'upiecť chlieb' : ''].filter(Boolean).join(', '); };
const swapInfo = x => [KIND[x.rec.main], `${x.rec.total} min`, x.rest.length ? `minie zvyšok: ${x.rest.map(shortName).join(', ').toLowerCase()}` : '', missText(x.cover, x.rest)].filter(Boolean).join(', ');
function swapList() { // what fits the time and the search
  const fast = !$('#stime').hidden && $('#st0').checked, q = P.norm($('#sq').value.trim()), all = fast ? P.quick(sw.list) : sw.list;
  return { q, fast, l: all.filter(x => !q || P.norm(x.rec.name).includes(q) || x.rec.ing.some(([id]) => P.norm(foodName(id)).includes(q))) };
}
function renderSwap() {
  const { q, fast, l } = swapList(), x = l.find(x => x.rec.id === sw.rnd);
  $('#srnd').innerHTML = x ? `<div class="rnd"><div class="row">${thumb(x.rec)}<span class="t">${esc(x.rec.name)}<small>${swapInfo(x)}</small></span></div>
    <div class="drow"><button class="sec" data-act="random">Iné náhodné</button><button class="pri sm" data-act="pick" data-r="${x.rec.id}">Vybrať toto</button></div></div>`
    : l.length > 1 ? '<button class="sec" data-act="random">Navrhni náhodné jedlo</button>' : '';
  $('#slist').innerHTML = (sw.quick && !S.stock.size ? '<p class="hint">Zapíš do Zásob, čo máte doma, a prvé budú jedlá, na ktoré netreba nakupovať.</p>' : '') + (l.length ? `<ul class="rows">${l.slice(0, q || fast ? 60 : 12).map(x => `<li><button class="row" data-act="pick" data-r="${x.rec.id}">${thumb(x.rec)}<span class="t">${esc(x.rec.name)}<small>${swapInfo(x)}</small></span></button></li>`).join('')}</ul>` : '<p class="mute" style="padding:16px 0">Nič také tu nie je.</p>');
}
$('#sq').addEventListener('input', renderSwap);
$('#stime').addEventListener('change', renderSwap);
$('#sdays').addEventListener('change', () => { sw.b.days = $('#sd2').checked ? 2 : 1; sw.list = choices(sw.b); renderSwap(); });
function quickDinner() {
  const d = today();
  openSwap({ id: P.batchId(d, 'V'), slot: 'V', start: d, days: 1, r: '', cooked: false }, 'Rýchla večera', true);
}
function fillSlot(slot, d) {
  if (!isSet()) { location.hash = '#nastavenia'; return; }
  const free = P.batchAt(S.plan, P.addDays(d, 1), slot) || (slot === 'R' && P.weekend(d)) ? 1 : 2;
  openSwap({ id: P.batchId(d, slot), slot, start: d, days: free, r: '', cooked: false }, `${P.slotOf(slot).name}, ${dayText(d)}`);
}

/* ---------- placing a recipe into the plan ---------- */
let pl = null;
function openPlace(r) {
  pl = r; $('#arec').textContent = r.name;
  $('#aday').innerHTML = Array.from({ length: 14 }, (_, i) => { const d = P.addDays(today(), i); return `<option value="${d}">${i === 0 ? 'dnes, ' : i === 1 ? 'zajtra, ' : ''}${dayText(d)}</option>`; }).join('');
  $('#aslot').innerHTML = P.SLOTS.filter(s => P.fits(r, s.id)).map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  $('#adays').innerHTML = [2, 3, 1].filter(n => n <= r.keep).map(n => `<option value="${n}">${n} ${dni(n)}</option>`).join('');
  placeNote(); $('#adlg').showModal();
}
function placeBatch() { const start = $('#aday').value, slot = $('#aslot').value; return { id: P.batchId(start, slot), slot, start, days: +$('#adays').value, r: pl.id, cooked: false }; }
function placeNote() {
  const nb = placeBatch(), hit = S.plan.filter(b => b.slot === nb.slot && b.start < P.endOf(nb) && P.endOf(b) > nb.start && recBy.has(b.r));
  $('#anote').textContent = hit.length ? `V tých dňoch nahradí: ${hit.map(b => recBy.get(b.r).name).join(', ')}.` : '';
}
$('#aform').addEventListener('change', placeNote);
$('#aform').addEventListener('submit', e => {
  e.preventDefault(); const nb = placeBatch(), undo = writePlan(P.insertBatch(S.plan, nb));
  $('#adlg').close(); if ($('#rdlg').open) $('#rdlg').close();
  day = nb.start; location.hash = '#dnes'; render(); scrollTo(0, 0); toast('Zaradené do plánu', 'Vrátiť', undo);
});

/* ---------- Zásoby ---------- */
let zk = 'OV', zmore = false, zed = null;
const isFood = id => FOODS.has(id);
function renderStock() {
  $('#zquick').className = 'chipsb scroll';
  $('#zquick').innerHTML = COMMON.filter(id => !S.stock.has(id)).map(id => `<button data-act="zquick" data-id="${id}">${PLUS}${esc(FOODS.get(id).name)}</button>`).join('');
  const items = [...S.stock].filter(([, s]) => s.g === null || s.g > 0.5), known = items.filter(([id]) => isFood(id));
  let h = '';
  if (known.length && isSet()) {
    const all = P.fromStock({ recipes: recs, people: people(), stock: foodStock(), exclude: exclude(), banned: banned() }).filter(x => [...zk].some(k => x.rec.slots.includes(k)));
    const l = all.slice(0, zmore ? 20 : 5);
    h = `<h2 class="sub">Čo z toho uvariť</h2><div class="seg seg3" role="radiogroup" aria-label="Druh jedla">${[['OV', 'Hlavné'], ['R', 'Raňajky'], ['D', 'Desiata']].map(([v, t]) => `<input type="radio" name="zk" id="zk${v}" value="${v}" ${zk === v ? 'checked' : ''}><label for="zk${v}">${t}</label>`).join('')}</div>
      ${l.length ? `<ul class="rows">${l.map(x => `<li><button class="row" data-act="rec" data-r="${x.rec.id}">${thumb(x.rec)}<span class="t">${esc(x.rec.name)}<small>${x.missing.length ? cap(toGet(x.missing.map(m => m[0]), 'dokúpiť: ')) : 'Všetko je doma'}</small></span><span class="v">${n0(x.part * 100)} %</span></button></li>`).join('')}</ul>${all.length > 5 && !zmore ? '<button class="lnk" data-act="zmore">Ukázať ďalšie</button>' : ''}`
        : '<p class="mute" style="padding:14px 0">Z týchto potravín zatiaľ nič nevychádza, pridaj ešte niečo.</p>'}`;
  }
  $('#zcook').innerHTML = h;
  const li = ([id, s]) => {
    const old = s.at ? P.diffDays(P.ymd(new Date(s.at)), today()) : 0, o = FOODS.get(id), fresh = o && ['zel', 'mas', 'mli', 'pec'].includes(o.dept);
    return `<li><button class="row" data-act="zed" data-id="${id}"><span class="t">${esc(foodName(id))}${s.soon ? ' <span class="tag">minúť</span>' : ''}${fresh && old > 6 ? `<small>pridané pred ${old} ${old === 1 ? 'dňom' : 'dňami'}, ešte to máme?</small>` : ''}</span><span class="v ${s.g === null ? 'mute' : ''}">${!o ? '' : s.g === null ? 'dosť' : P.amount(id, s.g)}</span></button></li>`;
  };
  const byName = (a, b) => foodName(a[0]).localeCompare(foodName(b[0]), 'sk');
  const groups = [...DEPTS.map(([d, n]) => [n, known.filter(([id]) => FOODS.get(id).dept === d)]), ['Ostatné', items.filter(([id]) => !isFood(id))]].filter(g => g[1].length);
  $('#zlist').innerHTML = !got.stock ? loading() : groups.length ? groups.map(([n, l]) => `<h2 class="sub">${n}</h2><ul class="rows">${l.sort(byName).map(li).join('')}</ul>`).join('')
    : '<p class="mute" style="padding:18px 0">Zatiaľ tu nič nie je. Zapíš, čo je v chladničke a v komore, a ukážem, čo sa z toho dá uvariť.</p>';
}
$('#zcook').addEventListener('change', e => { if (e.target.name === 'zk') { zk = e.target.value; zmore = false; renderStock(); } });
function addStock(id, g) {
  const s = S.stock.get(id);
  if (s && s.g !== null && g !== null) moveStock(id, g);
  else { const x = { ...s, g, at: Date.now() }; S.stock.set(id, x); put(`${C.stock}/${id}`, x); }
}
$('#zadd').addEventListener('submit', e => {
  e.preventDefault();
  const t = $('#ztext').value.trim(); if (!t) { $('#ztext').focus(); return; }
  const p = P.parseFoods(t);
  for (const [id, g] of p.foods) addStock(id, g === null ? null : Math.round(g));
  for (const u of p.unknown) { const id = 'x_' + Math.random().toString(36).slice(2, 10), x = { name: u.slice(0, 60), g: null, at: Date.now() }; S.stock.set(id, x); put(`${C.stock}/${id}`, x); }
  $('#ztext').value = ''; $('#ztext').blur(); renderStock();
  const n = p.foods.length;
  toast([n ? `Pridané: ${listText(p.foods.map(f => f[0]), 3)}` : '', p.unknown.length ? `Recepty nepoznajú: ${p.unknown.join(', ')}` : '', !n && !p.unknown.length ? 'Korenie netreba zapisovať, rátam s tým, že ho máte' : ''].filter(Boolean).join('. '));
});
$('#ztext').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); $('#zadd').requestSubmit(); } });
function openStock(id) {
  const s = S.stock.get(id); if (!s) return;
  zed = id; $('#zname').textContent = foodName(id); $('#zg').value = s.g === null ? '' : P.amount(id, s.g).replace(/ \(.*/, '');
  $('#zg').closest('.field').hidden = !isFood(id); $('#zsoon').checked = !!s.soon; $('#zsoon').closest('label').hidden = !isFood(id); $('#zdlg').showModal();
}
$('#zform').addEventListener('submit', e => {
  e.preventDefault(); const s = S.stock.get(zed), t = $('#zg').value.trim(), g = t && isFood(zed) ? P.readAmount(zed, t) : null;
  if (t && isFood(zed) && g === null) { toast('Napíš množstvo, napríklad 500 g'); return; }
  const same = s && t && s.g !== null && t === P.amount(zed, s.g).replace(/ \(.*/, '');
  const x = { ...s, g: same ? s.g : g, soon: $('#zsoon').checked, at: Date.now() };
  S.stock.set(zed, x); put(`${C.stock}/${zed}`, x); $('#zdlg').close(); render();
});
$('#zdel').onclick = () => {
  const id = zed, s = S.stock.get(id); S.stock.delete(id); drop(`${C.stock}/${id}`); $('#zdlg').close(); render();
  toast(`Odstránené: ${s && s.name ? s.name : foodName(id)}`, 'Vrátiť', () => { S.stock.set(id, s); put(`${C.stock}/${id}`, s); render(); });
};

/* ---------- Nákup ---------- */
let buyNow = new Map(), nday = ''; // nday: the day of cooking to shop for, '' = the nearest one
const freshCart = x => x && Date.now() - (x.at || 0) < 3 * 864e5;
function renderShop() {
  const box = $('#nlist');
  if (!isSet()) { box.innerHTML = got.set ? needSetup() : loading(); return; }
  if (!got.plan || !got.stock || !got.cart) { box.innerHTML = loading(); return; }
  const t = today(), q = { batches: S.plan, recipes: recs, people: people(), stock: foodStock(), from: t, bake: bakes() }, one = $('#nk1').checked, cd = one ? P.cookDays(q) : [], at = Math.max(0, cd.findIndex(x => x[0] === nday));
  const sh = one && cd.length ? P.shoppingOn(cd[at][0], q) : P.shopping({ ...q, to: one ? t : $('#nk3').checked ? P.addDays(t, 2) : '' });
  buyNow = new Map(sh.buy.map(x => [x.id, x.g]));
  const own = [...S.cart].filter(([, x]) => x.name && !x.done).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
  const done = [...S.cart].filter(([id, x]) => x.name ? x.done : isFood(id) && x.g > 0 && freshCart(x)).filter(([, x]) => !one || x.name || P.ymd(new Date(x.at)) === t); // for one day only what was bought today
  const row = (act, id, name, v, small, on) => `<li><button class="row ${on ? 'on' : ''}" role="checkbox" aria-checked="${!!on}" data-act="${act}" data-id="${id}"><span class="ck">${OK}</span><span class="t">${name}${small ? `<small>${esc(small)}</small>` : ''}</span><span class="v">${v}</span></button></li>`, price = (id, g) => `<small>${priceTag(id, g)}</small>`;
  const use = u => u.length > 1 ? `${u[0]} a ešte ${u.length - 1} ${u.length === 2 ? 'jedlo' : u.length < 6 ? 'jedlá' : 'jedál'}` : u[0];
  let h = DEPTS.map(([d, n]) => {
    const l = sh.buy.filter(x => FOODS.get(x.id).dept === d).sort((a, b) => foodName(a.id).localeCompare(foodName(b.id), 'sk'));
    return l.length ? `<h2 class="sub">${n}</h2><ul class="rows">${l.map(x => row('buy', x.id, product(x.id), P.packText(x.id, x.g) + price(x.id, x.g), use(x.use))).join('')}</ul>` : '';
  }).join('');
  if (sh.buy.length) h += '<p class="hint" style="padding-top:12px">Výrobky a balenia sú z Kauflandu. Kde značka chýba, vezmi ktorúkoľvek.</p>';
  if (own.length) h += `<h2 class="sub">Ostatné</h2><ul class="rows">${own.map(([id, x]) => row('xbuy', id, esc(x.name), x.price > 0 ? eur(x.price) : '', '')).join('')}</ul>`;
  if (!sh.buy.length) h = `<div class="empty"><b>${S.plan.some(b => !b.cooked && b.start >= t) ? one ? 'Na toto varenie máte všetko doma' : 'Na tieto jedlá máte všetko doma' : 'Zatiaľ nie je čo nakúpiť'}</b>${S.plan.some(b => !b.cooked && b.start >= t) ? '' : '<p>Nákup sa vytvorí sám z jedálnička.</p><button class="pri" data-act="gen">Navrhnúť jedálniček</button>'}</div>` + h;
  if (sh.assumed.length) h += `<details><summary>Rátam, že toho máte dosť (${sh.assumed.length})</summary><p>${esc(listText(sh.assumed, 99))}</p></details>`;
  if (sh.spice.length) h += `<details><summary>Korenie a dochutenie</summary><p>Skontroluj, či máte: ${esc(sh.spice.join(', '))}.</p></details>`;
  if (done.length) h += `<h2 class="sub">Kúpené</h2><ul class="rows">${done.map(([id, x]) => row(x.name ? 'xback' : 'back', id, x.name ? esc(x.name) : product(id), x.name ? (x.price > 0 ? eur(x.price) : '') : P.packText(id, x.g) + price(id, x.g), '', true)).join('')}</ul><button class="lnk" data-act="sweep">Vyčistiť kúpené</button>`;
  // The whole shopping: what is still to be bought and what is in the cart already.
  const own2 = l => l.reduce((a, [, x]) => a + (x.price > 0 ? x.price : 0), 0), a = total(sh.buy.map(x => [x.id, x.g]), S.prices), c = total(done.filter(([, x]) => !x.name).map(([id, x]) => [id, x.g]), S.prices);
  const toBuy = a.v + own2(own), inCart = c.v + own2(done.filter(([, x]) => x.name)), est = a.est + c.est, bare = [...own, ...done.filter(([, x]) => x.name)].filter(([, x]) => !(x.price > 0)).length;
  priced = [...sh.buy.map(x => x.id), ...done.filter(([, x]) => !x.name).map(([id]) => id)].filter((id, i, l) => id !== BREAD.food && l.indexOf(id) === i);
  if (toBuy + inCart > 0) h = `<div class="total"><p><span>${one ? 'Tento nákup' : 'Celý nákup'}</span><b>${eur(toBuy + inCart, est)}</b></p>${inCart ? `<p class="part"><span>Už kúpené</span><span>${eur(inCart, c.est)}</span></p><p class="part"><span>Ešte kúpiť</span><span>${eur(toBuy, a.est)}</span></p>` : ''}
    <p class="hint">Bežné ceny v Kauflande bez zliav (${CHECKED}).${est ? ` Pri cene s „asi“ ide o odhad (${est}), oprav ju podľa bločku.` : ''}${bare ? ' Čo ste dopísali bez ceny, v súčte nie je.' : ''}</p><button class="lnk" data-act="prices">Upraviť ceny</button></div>` + h;
  if (cd.length) h = cookDay(cd, at, sh.before) + h;
  const rest = one ? [] : [...P.leftovers({ batches: S.plan.filter(b => b.start >= t), recipes: recs, people: people(), stock: foodStock(), bake: q.bake }).left.values()].flat().filter(x => !x.next);
  if (rest.length) h += `<details><summary>Z balení ostane (${rest.length})</summary><p>Na tieto zvyšky už v pláne nič nie je:</p><ul class="left">${rest.map(x => `<li>${shortName(x.id)} ${P.amount(x.id, x.g)}, minúť do ${shortDay(TILL, x.until)}</li>`).join('')}</ul></details>`;
  const open = [...box.querySelectorAll('details')].map(d => d.open && d.querySelector('summary').textContent.slice(0, 6));
  box.innerHTML = h;
  for (const d of box.querySelectorAll('details')) if (open.includes(d.querySelector('summary').textContent.slice(0, 6))) d.open = true;
}
// Which cooking the list is for; the arrows go to the one before and after.
function cookDay(cd, at, before) {
  const [d, l] = cd[at], t = today(), go = (i, sign, label) => `<button data-act="nday" data-day="${cd[i] ? cd[i][0] : ''}" aria-label="${label}" ${cd[i] ? '' : 'disabled'}>${sign}</button>`;
  return `<div class="cday"><div class="cnav">${go(at - 1, '‹', 'Skoršie varenie')}<div><small>${at ? 'Ďalšie varenie' : 'Najbližšie varenie'}</small><b>${d === t ? 'Dnes, ' : d === P.addDays(t, 1) ? 'Zajtra, ' : ''}${dayText(d)}</b></div>${go(at + 1, '›', 'Ďalšie varenie')}</div>
    <ul>${l.map(b => b.slot === P.BAKE ? `<li><button data-act="bread" data-n="${b.n}"><span>Pečenie</span><b>${BREAD.name}</b><em>${loaves(b.n)}</em></button></li>` : `<li><button data-act="open" data-id="${b.id}"><span>${P.slotOf(b.slot).name}</span><b>${esc(recBy.get(b.r).name)}</b><em>${b.days > 1 ? `na ${b.days} ${dni(b.days)}` : ''}</em></button></li>`).join('')}</ul>${before ? `<p class="hint">Na skoršie varenie ešte ${before === 1 ? 'treba kúpiť 1 vec, tu nie je' : before < 5 ? `treba kúpiť ${before} veci, tu nie sú` : `treba kúpiť ${before} vecí, tu nie sú`}.</p>` : ''}</div>`;
}
/* ---------- prices ---------- */
let priced = []; // foods in the shopping list
const priceNote = id => { const p = priceOf(id, S.prices); return `${perWhat(id)}${p.own ? ', vaša cena' : p.est ? ', odhad' : ''}`; };
const perWhat = id => { const o = FOODS.get(id), u = priceOf(id).unit; return id === 'cesnak' ? 'za hlavičku' : id === 'vajcia' ? 'za 10 ks' : u === 'kg' ? 'za 1 kg' : u === 'ks' ? 'za 1 ks' : `za ${P.weight(o.shop.label, o.ml || o.shop.ml)}`; };
function renderPrices() {
  const line = (id, name, small, v) => `<li class="prow"><label for="c-${id}"><span class="t">${name}<small>${small}</small></span></label><input class="in" id="c-${id}" data-id="${id}" inputmode="decimal" value="${v ? NF2.format(v) : ''}" aria-describedby="chint"><span>€</span></li>`;
  const ids = [...priced].sort((a, b) => DEPTS.findIndex(d => d[0] === FOODS.get(a).dept) - DEPTS.findIndex(d => d[0] === FOODS.get(b).dept) || foodName(a).localeCompare(foodName(b), 'sk'));
  const own = [...S.cart].filter(([, x]) => x.name);
  $('#cbody').innerHTML = `<ul class="rows">${ids.map(id => line(id, product(id), priceNote(id), priceOf(id, S.prices).v)).join('')}</ul>${own.length ? `<h3 class="sub">Ostatné</h3><ul class="rows">${own.map(([id, x]) => line(id, esc(x.name), 'spolu', x.price)).join('')}</ul>` : ''}`;
}
$('#cbody').addEventListener('change', e => {
  const el = e.target, id = el.dataset.id, v = readEuro(el.value), x = S.cart.get(id); if (!id) return;
  if (v === null) { toast('Cenu napíš ako 1,29'); el.select(); return; }
  if (x && x.name) { const y = { ...x, price: v }; S.cart.set(id, y); put(`${C.cart}/${id}`, y); }
  else { S.prices = { ...S.prices, [id]: v }; db.doc(PRICE).merge({ [id]: v }).catch(fail); } // 0 = the price from prices.js again
  // Only this line is redrawn, so that the keyboard stays open for the next field.
  const food = !(x && x.name), now = food ? priceOf(id, S.prices).v : v; el.value = now ? NF2.format(now) : '';
  if (food) el.closest('li').querySelector('small').textContent = priceNote(id);
  render();
});
// Bought food goes straight to the food at home.
function buy(id) {
  const g = buyNow.get(id); if (!g) return;
  moveStock(id, g);
  const x = S.cart.get(id), at = Date.now();
  if (freshCart(x) && x.g > 0) { x.g += g; db.doc(`${C.cart}/${id}`).bump('g', g, { at }).catch(fail); } else { S.cart.set(id, { g, at }); put(`${C.cart}/${id}`, { g, at }); }
  render();
}
function unbuy(id) { const x = S.cart.get(id); if (!x) return; moveStock(id, -x.g); S.cart.delete(id); drop(`${C.cart}/${id}`); render(); }
$('#nadd').addEventListener('submit', e => {
  e.preventDefault(); const t = $('#ntext').value.trim(); if (!t) return;
  const id = 'x_' + Math.random().toString(36).slice(2, 10), x = { name: t, done: false, at: Date.now() };
  S.cart.set(id, x); put(`${C.cart}/${id}`, x); $('#ntext').value = ''; render();
});

/* ---------- Recepty ---------- */
function renderRecipes() {
  const k = $('input[name=rk]:checked').value, q = P.norm($('#rq').value.trim());
  const l = recs.filter(r => q ? P.norm(r.name).includes(q) || r.ing.some(([id]) => P.norm(FOODS.get(id).name).includes(q)) : k === 'S' ? r.soup : [...k].some(s => r.slots.includes(s)))
    .sort((a, b) => !!b.own - !!a.own || a.name.localeCompare(b.name, 'sk'));
  const br = !q || P.norm(`${BREAD.name} ${BREAD.source.name}`).includes(q) ? `<ul class="rows"><li><button class="row" data-act="bread" data-n="1">${thumb(BREAD)}<span class="t">${BREAD.name}<small>pečie sa doma ku všetkým jedlám s chlebom</small></span></button></li></ul>` : '';
  $('#rlist').innerHTML = br + (l.length ? `<ul class="rows">${l.map(r => `<li><button class="row" data-act="rec" data-r="${r.id}">${thumb(r)}<span class="t">${esc(r.name)}<small>${[r.own ? 'váš recept' : '', minutes(r), keeps(r), banned().includes(r.id) ? 'nenavrhuje sa' : ''].filter(Boolean).join(', ')}</small></span></button></li>`).join('')}</ul>` : br && q ? '' : '<p class="mute" style="padding:18px 0">Taký recept tu nie je. Môžeš si ho pridať ako vlastný.</p>');
}
$('#rq').addEventListener('input', renderRecipes);

let oid = null;
function openOwn(r) {
  oid = r ? r.id : null; $('#oform').reset(); $('#oname').textContent = r ? 'Upraviť recept' : 'Vlastný recept'; $('#odel').hidden = !r;
  for (const s of 'RDOV') $(`#os${s}`).checked = r ? r.slots.includes(s) : 'OV'.includes(s);
  if (r) { $('#ot').value = r.name; $('#op').value = r.portions; $('#om').value = r.total; $('#ok').value = r.keep; $('#oi').value = r.text; $('#os').value = r.steps.join('\n'); }
  ownPreview(); $('#odlg').showModal(); $('#odlg').scrollTop = 0;
}
function readOwn() { const p = P.parseFoods($('#oi').value), n = Math.max(1, +$('#op').value || 4); return { ...p, n, good: p.foods.filter(f => f[1] > 0), bare: p.foods.filter(f => !(f[1] > 0)).map(f => f[0]) }; }
function ownPreview() {
  const o = readOwn(), t = P.nutr(o.good);
  $('#oprev').innerHTML = o.good.length || o.unknown.length || o.bare.length ? `${o.good.length ? `<p><b>1 porcia má asi ${n10(t.kcal / o.n)} kcal a ${n0(t.p / o.n)} g bielkovín.</b></p><p>${o.good.map(([id, g]) => `${esc(FOODS.get(id).name)} ${P.amount(id, g)}`).join(', ')}</p>` : ''}
    ${o.bare.length ? `<p class="bad">Doplň množstvo: ${esc(listText(o.bare, 99))}</p>` : ''}${o.unknown.length ? `<p class="bad">Nepoznám, do kalórií sa neráta: ${esc(o.unknown.join(', '))}</p>` : ''}` : '';
}
$('#oi').addEventListener('input', ownPreview); $('#op').addEventListener('input', ownPreview);
$('#oform').addEventListener('submit', e => {
  e.preventDefault(); const o = readOwn(), slots = [...'RDOV'].filter(s => $(`#os${s}`).checked).join('');
  if (!slots) { toast('Vyber, na čo sa recept hodí'); return; }
  if (!o.good.length || P.nutr(o.good).kcal < 50) { toast('Zapíš aspoň hlavné suroviny aj s množstvom'); $('#oi').focus(); return; }
  const min = +$('#om').value || 30, id = oid || 'v_' + Math.random().toString(36).slice(2, 10);
  const d = { name: $('#ot').value.trim(), slots, keep: +$('#ok').value, act: Math.min(min, 30), total: min, portions: o.n, text: $('#oi').value.trim(), steps: $('#os').value.trim(),
    ing: o.good.map(([f, g]) => ({ f, g: Math.round(g * 40 / o.n) / 10 })), spice: [...o.spices, ...o.unknown].join(', '), at: Date.now() };
  put(`${C.own}/${id}`, d); $('#odlg').close(); if ($('#rdlg').open) $('#rdlg').close();
  location.hash = '#recepty'; toast('Recept je uložený');
});
$('#odel').onclick = () => {
  const r = recBy.get(oid), id = oid; if (!r) return;
  const d = { name: r.name, slots: r.slots, keep: r.keep, act: r.act, total: r.total, portions: r.portions, text: r.text, steps: r.steps.join('\n'), ing: r.ing.map(([f, g]) => ({ f, g })), spice: r.spice, at: Date.now() };
  drop(`${C.own}/${id}`); $('#odlg').close(); if ($('#rdlg').open) $('#rdlg').close();
  toast('Recept je zmazaný', 'Vrátiť', () => put(`${C.own}/${id}`, d));
};

/* ---------- Nastavenia ---------- */
function fillPeople() {
  if ($('#pform').contains(document.activeElement) && /^(INPUT|SELECT)$/.test(document.activeElement.tagName)) return; // someone is typing
  const pp = S.set && Array.isArray(S.set.people) && S.set.people.length === 3 ? saved() : first();
  const opt = (l, v) => l.map(([x, t]) => `<option value="${x}" ${String(x) === String(v) ? 'selected' : ''}>${t}</option>`).join('');
  const num = (i, k, t, v, min, max) => `<label class="field">${t}<input class="in" type="number" inputmode="decimal" step="any" min="${min}" max="${max}" data-i="${i}" data-k="${k}" value="${esc(v ?? '')}"></label>`;
  $('#pfields').innerHTML = pp.map((p, i) => `<div class="per"><label class="field">Meno<input class="in" maxlength="20" data-i="${i}" data-k="name" value="${esc(p.name)}"></label>${p.sex === 'd'
    ? `<label class="field">Vek<select class="in" data-i="${i}" data-k="age">${opt(P.KID, p.age)}</select></label>`
    : `<div class="three">${num(i, 'kg', 'Váha (kg)', p.kg, 35, 250)}${num(i, 'cm', 'Výška (cm)', p.cm, 120, 220)}${num(i, 'age', 'Vek', p.age, 18, 100)}</div>
      <label class="field">Pohyb<select class="in" data-i="${i}" data-k="act">${opt(P.ACT, p.act)}</select></label>
      <label class="field">Cieľ<select class="in" data-i="${i}" data-k="goal">${opt(P.GOAL, p.goal)}</select></label>${p.sex === 'f' ? `
      <label class="field">Dojčenie<select class="in" data-i="${i}" data-k="milk">${opt(P.MILK, p.milk || 0)}</select></label>` : ''}
      ${num(i, 'custom', 'Vlastný denný cieľ v kcal (nepovinné)', p.custom || '', 1000, 6000)}`}<p class="kc" data-kc="${i}"></p></div>`).join('');
  showKcal();
}
function readPeople() {
  const pp = [{ sex: 'f' }, { sex: 'm' }, { sex: 'd' }];
  for (const el of $$('#pfields [data-k]')) { const k = el.dataset.k, v = el.value.trim(); pp[el.dataset.i][k] = k === 'name' || (k === 'age' && el.tagName === 'SELECT') ? v : v === '' ? '' : +v; }
  return pp.map((p, i) => { const r = { ...p, name: p.name || first()[i].name }; if (!r.custom) delete r.custom; return r; });
}
function showKcal() { readPeople().forEach((p, i) => { $(`[data-kc="${i}"]`).textContent = p.sex === 'd' || P.ready(p) ? `${n0(P.target(p))} kcal denne${!(p.milk > 0) ? '' : p.custom ? '. Vlastný cieľ sa nemení, dojčenie musí byť už v ňom.' : ', dojčenie je zarátané'}` : 'Doplň váhu, výšku a vek'; }); }
$('#pform').addEventListener('input', showKcal);
$('#pform').addEventListener('submit', e => {
  e.preventDefault(); const pp = readPeople(), bad = pp.slice(0, 2).findIndex(p => !P.ready(p));
  if (bad >= 0) { const el = $$(`#pfields [data-i="${bad}"]`).find(x => ['kg', 'cm', 'age'].includes(x.dataset.k) && !x.value); toast('Doplň váhu, výšku a vek'); if (el) el.focus(); return; }
  if (document.activeElement) document.activeElement.blur();
  const was = isSet(); saveSet({ people: pp });
  $('#toast').hidden = true;
  if (!was) { location.hash = '#dnes'; scrollTo(0, 0); } else toast('Uložené, porcie sú prepočítané');
});
// Words that mean a whole group of foods.
const MILK = ['mlieko', 'smotana', 'kyslasmotana', 'jogurt', 'greckyjogurt', 'kefir', 'tvaroh', 'cottage', 'syr', 'mozzarella', 'feta', 'parmezan', 'bryndza', 'cerstvysyr', 'maslo'];
const WIDE = [[/^(ryb|morsk)/, ['losos', 'treska']], [/^(orech|arasid)/, ['orechy', 'arasidove']], [/^(mliec|lakt)/, MILK], [/^(lepok|lepk|glut)/, ['chlieb', 'rozok', 'tortilla', 'knacke', 'gnocchi', 'cestoviny', 'bulgur', 'kuskus', 'krupy', 'krupica', 'muka', 'struhanka', 'vlocky']],
  [/^huby?$|^hub[ya]/, ['sampinony']], [/^(strukovin)/, ['cervenasosovica', 'sosovica', 'cicer', 'fazula', 'hrasok', 'tofu', 'fazulky']], [/^(maso|mäso)$/, ['kurprsia', 'kurstehna', 'mletemorka', 'morka', 'hovadzie', 'mlete', 'bravcove', 'sunka']], [/^sezam/, ['tahini']], [/^hovadz/, ['hovadzie', 'mlete']], [/^kur(a|c|aci)/, ['kurprsia', 'kurstehna']], [/^morc/, ['morka', 'mletemorka']], [/^sosovic/, ['sosovica', 'cervenasosovica']]];
$('#xadd').addEventListener('submit', e => {
  e.preventDefault(); const add = [], bad = [];
  for (const w of $('#xtext').value.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean)) {
    const g = WIDE.find(([re]) => re.test(P.norm(w))), ids = g ? g[1] : P.parseFoods(w).foods.map(f => f[0]);
    if (ids.length) add.push(...ids); else bad.push(w);
  }
  if (add.length) { saveSet({ exclude: [...new Set([...exclude(), ...add])] }); $('#xtext').value = bad.join(', '); }
  const hit = S.plan.filter(b => !b.cooked && b.start >= today() && recBy.has(b.r) && P.hasFood(recBy.get(b.r), add)).length;
  toast(bad.length ? `Nepoznám: ${bad.join(', ')}` : hit ? 'Uložené. V pláne to ešte je, navrhni nový jedálniček.' : 'Uložené');
});
function renderSettings() {
  $('#xlist').innerHTML = exclude().map(id => `<button data-act="unx" data-id="${id}" aria-label="Znova používať: ${esc(foodName(id))}">${esc(foodName(id))}${X}</button>`).join('');
  const b = banned().filter(id => recBy.has(id));
  $('#blist').innerHTML = b.length ? `<h3 class="sub">Recepty, ktoré sa nenavrhujú</h3><div class="chipsb">${b.map(id => `<button data-act="ban" data-r="${id}" aria-label="Znova navrhovať: ${esc(recBy.get(id).name)}">${esc(recBy.get(id).name)}${X}</button>`).join('')}</div>` : '';
  if (document.activeElement !== $('#btext')) $('#btext').value = boxOpts().sizes.join(', ');
  renderPush();
  $('#who').textContent = me ? me.email || '' : '';
}

$('#bform').addEventListener('submit', e => {
  e.preventDefault(); const sizes = readSizes($('#btext').value);
  if (!sizes.length) { toast('Napíš objemy v ml, napríklad 500, 750'); return; }
  document.activeElement.blur(); saveSet({ boxes: { sizes, all: boxOpts().all } }); toast('Uložené, krabičky sú prepočítané');
});

/* ---------- notices to the other phone ---------- */
// Kept in this phone only (mem): who uses it, its id for notices, and a change that was not announced yet.
const whoName = () => { const i = mem.get('kto'); return isSet() && (i === 0 || i === 1) ? S.set.people[i].name : ''; };
const QUIET = 20000; // several changes in a row make one notice, a change taken back makes none
let newsT, sending = false, pushErr = '', joining = false, checked = false;
function noteChange(before, gen) {
  const n = mem.get('zmena') || { tag: 'z' + Date.now().toString(36), before: dayMap(before, today()) };
  n.after = dayMap(S.plan, today()); n.at = Date.now(); if (gen) n.gen = gen;
  mem.set('zmena', n); clearTimeout(newsT); newsT = setTimeout(sendNews, QUIET);
  if (S.key && others().length) access(S.key).catch(() => {}); // ready in case the app is closed right away
}
const others = () => S.phones.filter(p => p.id !== mem.get('telefon'));
const KEYBAD = 'Kľúč na hlásenia nefunguje. Vlož nový podľa návodu.';
async function sendNews() {
  clearTimeout(newsT); const n = mem.get('zmena');
  if (!n || sending || !got.key || !got.phones) return;
  const to = S.key ? others() : [], m = news(n.before, n.after, { gen: n.gen, today: today(), who: whoName(), name: id => (recBy.get(id) || { name: 'vlastný recept' }).name });
  if (!to.length || !m || Date.now() - n.at > 2 * 864e5) { mem.set('zmena', null); return; }
  sending = true; let keep = false;
  for (const r of await Promise.allSettled(to.map(p => send(S.key, project, p.id, { ...m, tag: n.tag }).then(x => { if (x === 'gone') drop(`${C.phones}/${p.id}`); })))) {
    if (r.status === 'fulfilled') pushErr = '';
    else if (r.reason.code >= 400 && r.reason.code < 429) { pushErr = KEYBAD; toast('Hlásenie sa neposlalo, pozri Nastavenia'); } else keep = true; // no connection: tried again later
  }
  sending = false; const now = mem.get('zmena');
  if (now && now.at !== n.at) { if (!keep) { now.before = n.after; now.tag += 'b'; delete now.gen; mem.set('zmena', now); } newsT = setTimeout(sendNews, QUIET); } else if (!keep) mem.set('zmena', null);
  if (view() === 'nastavenia') renderPush();
}
// Everything is read: send what is left from the last time and renew this phone's sign-up.
function newsReady() {
  if (!me || !got.key || !got.phones || checked) return;
  checked = true; sendNews();
  const id = mem.get('telefon'); if (!id || !push.can()) return;
  if (Notification.permission !== 'granted') { mem.set('telefon', null); drop(`${C.phones}/${id}`); } else join(!S.phones.some(p => p.id === id)).catch(e => console.warn(e));
}
async function join(fresh) {
  const id = await push.on(await navigator.serviceWorker.ready, fresh), old = mem.get('telefon'), name = whoName();
  mem.set('telefon', id); if (old && old !== id) drop(`${C.phones}/${old}`);
  const p = S.phones.find(x => x.id === id); if (!p || p.name !== name) put(`${C.phones}/${id}`, { name, at: Date.now() });
}
async function pushOn() {
  if (!whoName()) { toast('Najprv vyber, kto používa tento telefón'); return; }
  const ask = Notification.requestPermission(); // must come right after the tap
  joining = true; renderPush();
  try {
    if (await ask === 'granted') { await join(true); toast('Hlásenia sú na tomto telefóne zapnuté'); }
  } catch (e) { console.warn(e); toast('Zapnutie sa nepodarilo, skús to znova'); } finally { joining = false; renderPush(); }
}
function pushOff() {
  const id = mem.get('telefon'); if (!id) return Promise.resolve();
  mem.set('telefon', null); S.phones = S.phones.filter(p => p.id !== id);
  return Promise.allSettled([drop(`${C.phones}/${id}`), push.off()]);
}
async function pushTest() {
  const l = S.phones; toast('Posielam…'); let ok = 0, bad = null;
  for (const p of l) { try { if (await send(S.key, project, p.id, { title: 'Jedálniček', body: 'Skúšobné hlásenie. Všetko funguje.', day: today(), tag: 'skuska' }) === 'ok') ok++; else drop(`${C.phones}/${p.id}`); } catch (e) { bad = e; } }
  pushErr = bad && bad.code >= 400 && bad.code < 429 ? KEYBAD : '';
  toast(ok ? `Odoslané na ${ok} ${ok === 1 ? 'telefón' : ok < 5 ? 'telefóny' : 'telefónov'}` : bad && !bad.code ? 'Nie si pripojený na internet' : 'Hlásenie sa neposlalo'); renderPush();
}
const gc = path => `https://console.cloud.google.com/iam-admin/${path}?project=${project}`;
let pboxHtml = ''; // drawn again only when it differs, so that a file being chosen is not lost
const pbox = h => { if (h !== pboxHtml) $('#pbox').innerHTML = pboxHtml = h; };
function renderPush() {
  const id = mem.get('telefon'), on = !!id && S.phones.some(p => p.id === id), i = mem.get('kto'), names = l => l.map(p => esc(p.name || 'bez mena')).join(', ');
  let h = '<p class="mute">Keď jeden z vás zmení jedálniček alebo navrhne nový, druhému príde na telefón hlásenie.</p>';
  if (!isSet() || !got.key) { pbox(h); return; }
  if (pushErr) h += `<p class="warn">${pushErr}</p>`;
  if (!S.key || pushErr) h += `<p>Najprv treba raz vložiť kľúč od Googlu, stačí na jednom zariadení. Najlepšie sa to robí na počítači: prihlás sa tam do Google aj do Jedálnička.</p>
    <ol class="stepl"><li>Otvor <a href="${gc('serviceaccounts/create')}" target="_blank" rel="noopener">vytvorenie účtu na hlásenia</a>, napíš názov <b>hlasenia</b> a ťukni na <b>Create and continue</b>.</li>
    <li>V poli <b>Select a role</b> vyhľadaj a vyber <b>Firebase Cloud Messaging API Admin</b>, potom <b>Continue</b> a <b>Done</b>.</li>
    <li>V <a href="${gc('serviceaccounts')}" target="_blank" rel="noopener">zozname účtov</a> otvor účet hlasenia, kartu <b>Keys</b>, <b>Add key → Create new key → JSON → Create</b>. Stiahne sa súbor.</li>
    <li>Vyber ten súbor tu:</li></ol>
    <label class="sec filebtn">Vybrať súbor s kľúčom<input type="file" id="kfile" accept=".json,application/json"></label>
    <p class="hint">Kľúč vie iba posielať hlásenia. Uloží sa do vašej databázy, kam vidíte len vy dvaja. Stiahnutý súbor potom zmaž a nikomu ho neposielaj.</p>`;
  if (S.key) {
    h += `<p class="flab">Tento telefón používa</p><div class="seg" role="radiogroup" aria-label="Tento telefón používa">${[0, 1].map(k => `<input type="radio" name="kto" id="kto${k}" value="${k}" ${i === k ? 'checked' : ''}><label for="kto${k}">${esc(S.set.people[k].name)}</label>`).join('')}</div>`;
    if (!push.can()) h += '<p class="hint">Hlásenia sa dajú zapnúť v Jedálničku otvorenom z plochy iPhonu (Zdieľať → Pridať na plochu), treba iOS 16.4 alebo novší.</p>';
    else if (Notification.permission === 'denied') h += '<p class="warn">Hlásenia sú v telefóne zakázané. Povoľ ich v iPhone: Nastavenia → Hlásenia → Jedálniček.</p>';
    else if (!on) h += `<button class="pri" data-act="pushon" ${joining ? 'disabled' : ''}>${joining ? 'Zapínam…' : 'Zapnúť hlásenia na tomto telefóne'}</button>`;
    else h += `<p class="good">${OK}Na tomto telefóne sú zapnuté.</p>`;
    if (S.phones.length) h += `<p class="hint">Hlásenia dostáva: ${names(S.phones)}.${S.phones.length < 2 ? ' Zapni ich aj na druhom telefóne.' : ''}</p><p class="btns"><button class="sec" data-act="pushtest">Poslať skúšobné</button>${on ? '<button class="sec" data-act="pushoff">Vypnúť tu</button>' : ''}</p>`;
  }
  pbox(h);
}
$('#pbox').addEventListener('change', async e => {
  if (e.target.name === 'kto') {
    mem.set('kto', +e.target.value); const id = mem.get('telefon'); if (id && S.phones.some(p => p.id === id)) put(`${C.phones}/${id}`, { name: whoName(), at: Date.now() });
  } else if (e.target.id === 'kfile' && e.target.files[0]) {
    const { key, err } = readKey(await e.target.files[0].text(), project); e.target.value = '';
    if (err) { toast(err); return; }
    toast('Skúšam kľúč…');
    try { await tryKey(key, project); } catch (x) {
      console.warn(x); toast(x.code === 403 ? 'Kľúč ešte nemá povolenie posielať. Skontroluj rolu z kroku 2 a skús to o pár minút.' : x.code ? 'Google kľúč neprijal. Vytvor nový.' : 'Nepodarilo sa spojiť s Googlom, skús to znova'); return;
    }
    pushErr = ''; S.key = { ...key, at: Date.now() }; put(KEY, S.key); renderPush(); toast('Kľúč je uložený, teraz zapni hlásenia na telefónoch');
  }
});
addEventListener('online', () => sendNews());
// A tap on a notice opens the plan at the changed day.
function showPlan(d) { if (DAY.test(d || '')) wstart = d >= today() && d < P.addDays(today(), 7) ? today() : d; if (location.hash === '#plan') route(); else location.hash = '#plan'; }

/* ---------- clicks ---------- */
const batchBy = id => S.plan.find(b => b.id === id);
const ACTS = {
  close: el => el.closest('dialog').close(),
  gen: askPlan,
  prices: () => { renderPrices(); $('#cdlg').showModal(); $('#cdlg').scrollTop = 0; },
  open: el => { const b = batchBy(el.dataset.id); if (b) openRecipe({ bid: b.id, day: view() === 'dnes' ? day : b.start }); },
  rec: el => openRecipe({ rid: el.dataset.r }),
  cook: el => { const b = batchBy(el.dataset.id); if (!b) return; const on = !b.cooked; cook(b, on); if ($('#rdlg').open) $('#rdlg').close(); toast(on ? 'Hotovo, suroviny sú odrátané' : 'Vrátené, suroviny sú späť v zásobách'); },
  lateyes: () => { const t = today(); for (const b of S.plan.filter(x => !x.cooked && x.start < t && x.start >= P.addDays(t, -5))) cook(b, true); },
  lateno: () => { const t = today(), l = S.plan.filter(x => !x.cooked && x.start < t && x.start >= P.addDays(t, -5)); toast('Odstránené z plánu', 'Vrátiť', writePlan({ del: l.map(b => b.id) })); },
  mvon: () => moveMode(true), mvoff: () => moveMode(false), mvno: () => { mv.pick = ''; renderPlan(); },
  mv: el => {
    if (Date.now() - dropped < 300) return;
    const b = batchBy(el.dataset.id);
    if (mv.pick) { moveTo(mv.pick, el); return; }
    if (!b) { toast('Najprv ťukni na jedlo, ktoré chceš presunúť'); return; }
    if (!P.movable(b, today())) { toast(b.cooked ? 'Uvarené jedlo sa už nepresúva' : 'Tento deň už bol'); return; }
    mv.pick = b.id; renderPlan(); const x = $('#week .sel'); if (x) x.focus({ preventScroll: true });
  },
  moveit: el => { // from the recipe: its place in the plan is found and the meal is already chosen
    const b = batchBy(el.dataset.id); if (!b) return;
    snacks = 'DL'.includes(b.slot); $(snacks ? '#wkS' : '#wkM').checked = true;
    if (P.endOf(b) <= wstart || b.start > P.addDays(wstart, 6)) wstart = b.start < today() ? today() : b.start;
    $('#rdlg').close(); moveMode(true, b.id);
  },
  swap: el => { const b = batchBy(el.dataset.id); if (b) openSwap(b, 'Vymeniť za iné'); },
  pick: el => {
    const b = { ...sw.b, r: el.dataset.r, cooked: false }; delete b.used; const isNew = !batchBy(b.id) || batchBy(b.id).r !== sw.b.r;
    $('#sdlg').close(); const undo = writePlan(isNew ? P.insertBatch(S.plan, b) : { set: [b] });
    if (sw.quick) { openRecipe({ bid: b.id }); return; } // cooking starts now
    if ($('#rdlg').open) { renderRecipe(); $('#rdlg').scrollTop = 0; } toast(`${P.slotOf(b.slot).name}: ${recBy.get(b.r).name}`, 'Vrátiť', undo);
  },
  random: () => { const x = P.surprise(swapList().l, sw.seen); if (!x) return; sw.rnd = x.rec.id; renderSwap(); const b = $('#srnd [data-act=random]'); if (b) b.focus({ preventScroll: true }); },
  fill: el => fillSlot(el.dataset.slot, el.dataset.day),
  quick: quickDinner,
  nutr: el => openNutr(el.dataset.who),
  extra: el => openExtra(S.extra.find(x => x.id === el.dataset.id)),
  pushon: () => pushOn(),
  pushoff: () => { pushOff(); renderPush(); toast('Hlásenia sú na tomto telefóne vypnuté'); },
  pushtest: () => pushTest(),
  unplan: el => { $('#rdlg').close(); toast('Vynechané z plánu', 'Vrátiť', writePlan({ del: [el.dataset.id] })); },
  place: el => openPlace(recBy.get(el.dataset.r)),
  ban: el => { const id = el.dataset.r, on = banned().includes(id); saveSet({ banned: on ? banned().filter(x => x !== id) : [...banned(), id] }); toast(on ? 'Recept sa bude znova navrhovať' : 'Recept sa už nebude navrhovať'); },
  own: el => openOwn(el.dataset.r ? recBy.get(el.dataset.r) : null),
  goday: el => { day = el.dataset.day; location.hash = '#dnes'; },
  zquick: el => { addStock(el.dataset.id, null); const x = $('#zquick').scrollLeft; render(); $('#zquick').scrollLeft = x; },
  zmore: () => { zmore = true; renderStock(); },
  zed: el => openStock(el.dataset.id),
  buy: el => buy(el.dataset.id), back: el => unbuy(el.dataset.id),
  bread: el => { bn = Math.min(2, +el.dataset.n || 1); renderBread(); if (!$('#bdlg').open) $('#bdlg').showModal(); $('#bdlg').scrollTop = 0; },
  baked: el => baked(+el.dataset.n || 1),
  ...COOKING,
  nday: el => { nday = el.dataset.day; renderShop(); },
  xbuy: el => { const x = { ...S.cart.get(el.dataset.id), done: true }; S.cart.set(el.dataset.id, x); put(`${C.cart}/${el.dataset.id}`, x); render(); },
  xback: el => { const x = { ...S.cart.get(el.dataset.id), done: false }; S.cart.set(el.dataset.id, x); put(`${C.cart}/${el.dataset.id}`, x); render(); },
  sweep: () => { for (const [id, x] of [...S.cart]) if (!x.name || x.done) { S.cart.delete(id); drop(`${C.cart}/${id}`); } render(); },
  unx: el => saveSet({ exclude: exclude().filter(x => x !== el.dataset.id) }),
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) { ACTS[el.dataset.act](el); return; }
  if (e.target.tagName === 'DIALOG' && e.target.id !== 'odlg') { // a tap beside the sheet closes it
    const r = e.target.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) e.target.close();
  }
});
$('#dprev').onclick = () => { day = P.addDays(day, -1); renderDay(); };
$('#dnext').onclick = () => { day = P.addDays(day, 1); renderDay(); };
$('#dnow').onclick = () => { day = today(); renderDay(); };
$('#wprev').onclick = () => { wstart = P.addDays(wstart, -7); renderPlan(); };
$('#wnext').onclick = () => { wstart = P.addDays(wstart, 7); renderPlan(); };
for (const id of ['wkM', 'wkS']) $('#' + id).onchange = () => { snacks = $('#wkS').checked; renderPlan(); };
// This phone remembers for how long it shops, the app may be closed on the way to the shop.
try { const id = localStorage.getItem('jedlo_nakup'); if (['nk1', 'nk3', 'nkA'].includes(id)) $('#' + id).checked = true; } catch { /* the whole plan */ }
for (const id of ['nk1', 'nk3', 'nkA']) $('#' + id).onchange = () => { nday = ''; try { localStorage.setItem('jedlo_nakup', id); } catch { /* not remembered */ } renderShop(); };
for (const el of $$('input[name=rk]')) el.onchange = () => { $('#rq').value = ''; renderRecipes(); };

/* ---------- screens ---------- */
const VIEWS = { dnes: renderDay, plan: renderPlan, zasoby: renderStock, nakup: renderShop, recepty: renderRecipes, nastavenia: renderSettings };
const view = () => { const v = location.hash.slice(1); return VIEWS[v] ? v : 'dnes'; };
function render() { if (!me) return; VIEWS[view()](); if ($('#kdlg').open) renderCook(); if ($('#bdlg').open && bn) { const y = $('#bdlg').scrollTop; renderBread(); $('#bdlg').scrollTop = y; } if ($('#rdlg').open) { const y = $('#rdlg').scrollTop; renderRecipe(); $('#rdlg').scrollTop = y; } if ($('#ndlg').open) { if (isSet()) renderNutr(); else $('#ndlg').close(); } }
function route() {
  const v = view(); if (v !== 'plan') mv = { on: false, pick: '' };
  for (const k of Object.keys(VIEWS)) $('#v-' + k).hidden = k !== v;
  for (const a of $$('.tabs a')) { if (a.hash === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  render();
}
const show = k => { for (const s of ['boot', 'login', 'app']) $('#s-' + s).hidden = s !== k; };
addEventListener('hashchange', () => { for (const d of $$('dialog[open]')) d.close(); if (Date.now() - tAt > 400) $('#toast').hidden = true; route(); scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { sendNews(); return; }
  if (today() !== last) { if (day === last) day = today(); if (wstart === last) wstart = today(); last = today(); }
  render();
});

/* ---------- login ---------- */
const authMsg = e => ({ 'auth/invalid-credential': 'Nesprávny e-mail alebo heslo.', 'auth/wrong-password': 'Nesprávny e-mail alebo heslo.', 'auth/user-not-found': 'Nesprávny e-mail alebo heslo.', 'auth/invalid-email': 'E-mail nie je napísaný správne.', 'auth/too-many-requests': 'Príliš veľa pokusov, skús to o chvíľu.', 'auth/network-request-failed': 'Nie je pripojenie na internet.' }[e && e.code] || 'Prihlásenie sa nepodarilo, skús to znova.');
$('#login').addEventListener('submit', async e => {
  e.preventDefault(); const em = $('#lemail').value.trim(), pw = $('#lpass').value, b = $('#lbtn'); if (!em || !pw) return;
  b.disabled = true; $('#lerr').textContent = '';
  try { await auth.signIn(em, pw); $('#lpass').value = ''; } catch (err) { $('#lerr').textContent = authMsg(err); } finally { b.disabled = false; }
});
$('#forgot').onclick = async () => {
  const em = $('#lemail').value.trim(); if (!em) { $('#lerr').textContent = 'Najprv napíš svoj e-mail.'; $('#lemail').focus(); return; }
  try { await auth.reset(em); $('#lerr').textContent = 'Ak účet existuje, prišiel ti e-mail s odkazom na nové heslo.'; } catch (err) { $('#lerr').textContent = authMsg(err); }
};
$('#out').onclick = async () => { await Promise.race([pushOff(), new Promise(ok => setTimeout(ok, 3000))]); auth.signOut(); };

/* ---------- start ---------- */
$('#ver').textContent = String(BUILD);
const fromNotice = new URLSearchParams(location.search).get('d');
if (fromNotice !== null) { history.replaceState(null, '', location.pathname + location.hash); if (DAY.test(fromNotice)) showPlan(fromNotice); }
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && typeof e.data.plan === 'string' && me) showPlan(e.data.plan); });
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const w = navigator.serviceWorker, had = !!w.controller; let again = false;
  // A new version took over: load it now, unless something is open or being typed.
  w.addEventListener('controllerchange', () => {
    if (!had || again) return;
    const a = document.activeElement;
    if (document.querySelector('dialog[open]') || $('#ztext').value || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) toast('Je pripravená nová verzia', 'Načítať', () => location.reload());
    else { again = true; location.reload(); }
  });
  w.register('./sw.js').then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); })).catch(() => {});
}
if (!configured) $('#s-boot').innerHTML = '<p>Aplikácia nie je prepojená s databázou, postup je v README.</p>';
else {
  init();
  auth.onChange(u => { if (u) { me = u; show('app'); route(); startData(); } else { stopData(); me = null; checked = false; show('login'); } });
}
