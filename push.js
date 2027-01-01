// Notices to the other phone: what to say about a change of the plan, and sending it through Firebase Cloud Messaging.
// There is no server: the phone that made the change sends the message itself, with a key that can do nothing but send messages.
import { SLOTS, addDays, diffDays, endOf, slotOf, toDate } from './plan.js';

/* ---------- what changed ---------- */
// Which meal is planned for which place: { '2027-01-04|O': recipe id }, from the day `from` on.
export function dayMap(plan, from) {
  const o = {};
  for (const b of plan) for (let d = b.start < from ? from : b.start; d < endOf(b); d = addDays(d, 1)) o[`${d}|${b.slot}`] = b.r;
  return o;
}
const WS = ['ne', 'po', 'ut', 'st', 'št', 'pi', 'so'];
const short = d => { const x = toDate(d); return `${WS[x.getDay()]} ${x.getDate()}. ${x.getMonth() + 1}.`; };
const range = (a, b) => a === b ? short(a) : `${short(a)} – ${short(b)}`;
const MOST = 6; // lines in one notice
// The message about the difference between two dayMaps, or null when there is none from today on (a change taken back).
// gen: { from, to } when a whole plan was made; name: recipe id → name; who: who did it.
export function news(before, after, { gen, today, who = '', name }) {
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(k => k.slice(0, 10) >= today && before[k] !== after[k]).sort();
  if (!keys.length) return null;
  const by = who ? ` (${who})` : '', first = keys[0].slice(0, 10);
  if (gen) { // the days and what will be eaten, lunch and dinner first: a closed notice shows only a few lines
    const meals = slot => [...new Set(Object.keys(after).filter(k => k.endsWith('|' + slot) && k.slice(0, 10) >= gen.from && k.slice(0, 10) <= gen.to).sort().map(k => name(after[k])))];
    const lines = ['O', 'V', 'R'].map(s => [slotOf(s).name, meals(s)]).filter(x => x[1].length).map(([n, l]) => `${n}: ${l.join(', ')}`);
    return { title: `Nový jedálniček${by}`, body: [range(gen.from, gen.to), ...lines].join('\n'), day: gen.from };
  }
  const runs = [];
  for (const { id } of SLOTS) for (const k of keys.filter(k => k.endsWith('|' + id))) {
    const d = k.slice(0, 10), l = runs.at(-1);
    if (l && l.slot === id && l.r === after[k] && diffDays(l.to, d) === 1) l.to = d; else runs.push({ slot: id, r: after[k], from: d, to: d, was: new Set() });
    if (before[k]) runs.at(-1).was.add(before[k]);
  }
  runs.sort((a, b) => a.from < b.from ? -1 : a.from > b.from ? 1 : 0);
  const lines = runs.slice(0, MOST).map(x => {
    const was = [...x.was].map(name).join(', ');
    return `${slotOf(x.slot).name} ${range(x.from, x.to)}: ${x.r ? name(x.r) + (was ? ` (namiesto: ${was})` : '') : `vynechané ${was}`}`;
  });
  if (runs.length > MOST) lines.push(`Ďalšie zmeny: ${runs.length - MOST}`);
  return { title: `Zmena v jedálničku${by}`, body: lines.join('\n'), day: first };
}

/* ---------- the key ---------- */
// From the file downloaded from Google Cloud: { key } or { err }.
export function readKey(text, project) {
  let k; try { k = JSON.parse(text); } catch { k = null; }
  if (!k || k.type !== 'service_account' || !k.private_key || !k.client_email) return { err: 'Toto nie je súbor s kľúčom. Má príponu .json a stiahne sa z Google Cloud.' };
  if (k.project_id !== project) return { err: 'Kľúč patrí k inému projektu Firebase.' };
  if (/^firebase-adminsdk/.test(k.client_email)) return { err: 'Toto je hlavný kľúč k celému projektu, ten sem nepatrí. Vytvor nový účet podľa návodu.' };
  return { key: { email: k.client_email, pem: k.private_key, kid: k.private_key_id || '' } };
}
const b64 = x => btoa(typeof x === 'string' ? x : String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const problem = (code, text) => Object.assign(new Error(text || String(code)), { code });
let pass = null; // { kid, token, until }
// Access to sending, valid for an hour.
export async function access(key, now = Date.now()) {
  if (pass && pass.kid === key.kid && pass.until > now + 60000) return pass.token;
  const der = Uint8Array.from(atob(key.pem.replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0));
  const k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const iat = Math.floor(now / 1000) - 10, aud = 'https://oauth2.googleapis.com/token';
  const head = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: key.kid }))}.${b64(JSON.stringify({ iss: key.email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud, iat, exp: iat + 3600 }))}`;
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, new TextEncoder().encode(head));
  const r = await fetch(aud, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${b64(sig)}` }) });
  const x = await r.json().catch(() => ({}));
  if (!r.ok || !x.access_token) throw problem(r.status === 400 ? 401 : r.status, x.error_description || x.error);
  pass = { kid: key.kid, token: x.access_token, until: now + (x.expires_in || 3600) * 1000 };
  return pass.token;
}
async function post(key, project, body) {
  const t = await access(key);
  // keepalive: the message leaves even if the app is being closed.
  const r = await fetch(`https://fcm.googleapis.com/v1/projects/${project}/messages:send`, { method: 'POST', keepalive: true, headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (r.ok) return 'ok';
  if (r.status === 404) return 'gone'; // that phone does not receive messages any more
  throw problem(r.status, (await r.json().catch(() => ({}))).error?.message);
}
// Sends msg { title, body, day, tag } to one phone: 'ok' or 'gone'; throws an error with the HTTP code otherwise.
export const send = (key, project, fid, msg) => post(key, project, {
  message: { fid, data: Object.fromEntries(Object.entries(msg).map(([k, v]) => [k, String(v)])), webpush: { headers: { TTL: '172800', Urgency: 'high' } } },
});
// Is the key allowed to send? Nothing is delivered.
export const tryKey = (key, project) => post(key, project, { validateOnly: true, message: { topic: 'skuska', data: { a: '1' } } });
