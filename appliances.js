// How to set the appliances in this kitchen for each recipe.
// Oven Brandt BOPH314BB: shelves 1 to 6 counted from the bottom, chosen by the most similar dish in the manual (pages 48 to 50). °C and minutes belong to the recipe.
// Air fryer and microwave: what says „asi“ is our own estimate, the rest is in the manuals.
// Hob Brandt BPI364DPB: levels 1 to 14 and the Boil button. The manual does not say which food needs which level, that is our conversion.
// Microwave Whirlpool MBNA900B: 750, 500, 350 and 160 W. Air fryer Tefal EY905B10: drawer 1 is the large one on the left.
export const MODELS = { hob: 'Brandt BPI364DPB', oven: 'Brandt BOPH314BB', fry: 'Tefal EY905B10', micro: 'Whirlpool MBNA900B' };
export const WATTS = [750, 500, 350, 160];

const table = text => new Map(text.trim().split('\n').map(l => { const [id, ...rest] = l.split('|'); return [id, rest]; }));

// recipe|°C|shelf|minutes, always with the function Tradičné (heat from above and below)
export const OVEN = new Map([...table(`
kura-plech|200|2|40
kura-zapekane|200|3|20
fasirky-morka|200|3|25
losos-plech|200|3|20 + 15
falafel|200|3|25
karfiolove-placky|200|3|25
gnocchi-spenat|200|3|15
tekvica-cestoviny|200|3|30
bryndza-zemiaky|200|3|35
brokolicove-fasirky|200|3|25
chleby-sunka|200|3|8
frittata|180|2|25
sekana|180|2|55
ryzovy-nakyp|180|2|35
pecena-kasa|180|2|35
vajecne-muffiny|180|3|20
krupicovy-nakyp|180|2|40
syr-omeleta|180|2|30
jablkovy-kolac|180|2|35
bublanina|180|2|30
ovsene-kolaciky|180|3|15 až 18
mrkvove-muffiny|180|3|20 až 22
musaka|190|3|35
treska-karfiol|190|3|30
francuzske|190|2|30
pecene-jablka|190|3|25
cuketove-muffiny|190|3|22 až 25
bulgur-salat|210|3|30
rezen-rura|210|3|20
rybie-prsty|210|3|15
domaci-chlieb|180|2|30 až 35
bananovy-chlieb|175|2|45
cviklova-babovka|175|2|40
granola|160|3|20 až 25
`)].map(([id, [t, shelf, min]]) => [id, { t: +t, shelf: +shelf, min }]));

// The air fryer instead of the oven or the pan: recipe|what: setting; what: setting
const FRY = table(`
kura-plech|Zelenina: zásuvka 1, 200 °C, 22 minút, najviac 1 kg naraz, 4× potras; Kura: zásuvka 2, 200 °C, asi 16 minút, raz otoč a skontroluj v strede
losos-plech|Zemiaky: zásuvka 1, 180 °C, 40 minút, 500 g naraz, 4× potras; Losos: zásuvka 2, 200 °C, 8 až 10 minút, 2 kusy naraz; Brokolica: 200 °C, asi 8 minút
fasirky-morka|Fašírky: 180 °C, asi 14 minút, v jednej vrstve, raz otoč
falafel|Falafel: 200 °C, asi 12 minút, v jednej vrstve, raz otoč
karfiolove-placky|Placky: 180 °C, asi 15 minút, v jednej vrstve, raz otoč
brokolicove-fasirky|Fašírky: 180 °C, asi 15 minút, v jednej vrstve, raz otoč
rezen-rura|Rezne: 200 °C, asi 12 minút, zásuvka 1 najviac 4 kusy, zásuvka 2 najviac 2, raz otoč
rybie-prsty|Rybie prsty: 200 °C, asi 10 minút, v jednej vrstve, raz otoč
bryndza-zemiaky|Zemiaky: 180 °C, zásuvka 1: 500 g 40 minút, zásuvka 2: 200 g 35 minút, 4× potras
bulgur-salat|Zelenina: 200 °C, 22 minút, zásuvka 1 najviac 1 kg, zásuvka 2 najviac 600 g, 4× potras
tekvica-cestoviny|Tekvica s cesnakom: zásuvka 1, 200 °C, 22 minút, najviac 1 kg, 4× potras, syr roztlač až do horúcej tekvice
tofu-ryza|Tofu: 200 °C, asi 12 minút, raz potras
losos-kuskus|Losos: 200 °C, 8 až 10 minút, zásuvka 1 najviac 4 kusy, zásuvka 2 najviac 2
vajecne-muffiny|Muffiny: 160 °C, asi 16 minút, zásuvka 1: 6 až 8 kusov, zásuvka 2: 4 kusy
mrkvove-muffiny|Muffiny: 160 °C, 16 minút, zásuvka 1: 6 až 8 kusov, zásuvka 2: 4 kusy
cuketove-muffiny|Muffiny: 160 °C, 16 minút, zásuvka 1: 6 až 8 kusov, zásuvka 2: 4 kusy
bananovy-chlieb|Chlieb: forma do zásuvky 1, 160 °C, asi 35 minút, potom skúška špajdľou
jablkovy-kolac|Koláč: forma do zásuvky 1, 160 °C, asi 30 až 35 minút, potom skúška špajdľou
bublanina|Bublanina: forma do zásuvky 1, 160 °C, asi 30 až 35 minút, potom skúška špajdľou
cviklova-babovka|Bábovka: forma do zásuvky 1, 160 °C, asi 35 minút, potom skúška špajdľou
ovsene-kolaciky|Koláčiky: 160 °C, asi 10 minút, v jednej vrstve
pecene-jablka|Jablká: 160 °C, asi 18 minút
chleby-sunka|Chleby: 180 °C, asi 5 minút
hraskova|Krutóny: 180 °C, asi 5 minút, raz potras
cesnakova|Krutóny: 180 °C, asi 5 minút, raz potras
`);

export const fryOf = id => FRY.has(id) ? FRY.get(id)[0] : '';

// Warming up one portion on the next days. What is not here and is a lunch or a dinner for more days goes on 750 W.
const set = s => new Set(s.trim().split(/\s+/));
const GENTLE = set('kura-zapekane musaka losos-plech ryba-rajcina losos-cestoviny treska-karfiol gnocchi-spenat gnocchi-hrasok francuzske frittata leco sakshuka ryzovy-nakyp krupicovy-nakyp pecena-kasa vajecne-muffiny syr-omeleta pohanka-huby losos-kuskus');
const CRISP = set('fasirky-morka falafel karfiolove-placky brokolicove-fasirky rezen-rura rybie-prsty cuketove-placky bryndza-zemiaky'); // soft in a microwave, crisp again in the air fryer
const MASH = set('fasirky-morka brokolicove-fasirky rezen-rura rybie-prsty');
const PORRIDGE = set('ryzova-kasa psenova-kasa kakaova-kasa ovsena-noc');
const PAN = set('livance spenatove-lievance');
const COLD = set('bulgur-salat kuskus-cicer');
const NOBOIL = set('fazulova zemiakova-polievka paradajkova rybacia karfiolova'); // cream or eggs would curdle
export function reheat(rec) {
  const id = rec.id, out = [], meal = rec.keep > 1 && /[OV]/.test(rec.slots);
  if (CRISP.has(id)) out.push(['fry', `160 °C, 5 až 8 minút, najviac 10${MASH.has(id) ? ', kaša zvlášť' : ''}`]);
  if (MASH.has(id)) out.push(['micro', 'kaša s lyžicou mlieka 750 W, asi 2 minúty, premiešaj']);
  else if (GENTLE.has(id) || NOBOIL.has(id)) out.push(['micro', '500 W, asi 3 až 4 minúty, prikryté, v polovici otoč alebo premiešaj']);
  else if (!CRISP.has(id) && !COLD.has(id) && !PAN.has(id) && (meal || PORRIDGE.has(id))) out.push(['micro', '750 W, asi 2 až 3 minúty, prikryté, v polovici premiešaj']);
  if (rec.soup && rec.keep > 1) out.push(['hob', NOBOIL.has(id) ? '5, len nech sa parí, nesmie vrieť' : '6, kým nezovrie']);
  if (PAN.has(id)) out.push(['hob', '6 na suchej panvici, minútu z každej strany']);
  return out;
}

// Levels of the hob in a text, in the order they come: "na stupni 14 … stiahni na stupeň 5" → ['14', '5']; the Boil button counts too.
export const levels = text => [...text.matchAll(/stup(?:ni|eň|ňa) (\d+)|\bBoil\b/g)].map(m => m[1] || 'Boil').filter((x, i, a) => x !== a[i - 1]);
export const levelText = list => list.join(', potom ');
const SHORT = { 'Uvar ryžu': 'Ryža', 'Uvar cestoviny': 'Cestoviny', 'Uvar gnocchi': 'Gnocchi', 'Uvar zemiaky': 'Zemiaky', 'Uvar zemiaky v šupke': 'Zemiaky v šupke', 'Uvar vajcia natvrdo': 'Vajcia natvrdo', 'Dieťa': 'Mrkva pre dieťa' };

// A short step has its levels in brackets: "Na oleji opeč cibuľu. [8]", "[14>5]" is 14 and then 5, B is the Boil button. Split into text and levels.
export const parts = step => step.split(/ ?\[([B\d>]+)\]/).map((t, i) => i % 2 ? { lv: t.split('>').map(x => x === 'B' ? 'Boil' : x) } : { t }).filter(p => p.lv || p.t);

// The overview for a recipe: [{ key, rows: [[label, text]] }]. steps: the detailed ones, [[title, text]].
export function settings(rec, steps) {
  const out = { hob: [], oven: [], fry: [], micro: [] }, o = OVEN.get(rec.id), f = FRY.get(rec.id);
  for (const [title, text] of steps) { const l = levels(text); if (l.length) out.hob.push([SHORT[title] || title, levelText(l)]); }
  if (o) out.oven.push(['Tradičné', `${o.t} °C, výška ${o.shelf}, ${o.min} minút`]);
  if (f) for (const row of f[0].split('; ')) { const i = row.indexOf(': '); out.fry.push([row.slice(0, i), row.slice(i + 2)]); }
  for (const [key, text] of reheat(rec)) out[key].push(['Zohriatie', text]);
  return Object.entries(out).filter(([, rows]) => rows.length).map(([key, rows]) => ({ key, rows }));
}

export const GUIDE = {
  hob: 'Má stupne 1 až 14. Mínus hneď po zapnutí zóny nastaví rovno 14, dvojité plus skočí na 6, potom na 10 a na 14. Boil privedie vodu do varu sám: nastav, koľko je v hrnci litrov, a po zapípaní vsyp cestoviny a stlač ho znova. Stupeň platí, kým v postupe nie je iný. Výrobca neuvádza, ktorý stupeň patrí ku ktorému jedlu, je to prepočet: keď sa jedlo pripaľuje, uber 1, keď ledva hreje, pridaj 1. Hrniec má mať ploché dno približne také veľké ako zóna.',
  oven: 'Tradičné je horný a spodný ohrev. Výšky sa počítajú odspodu, 1 až 6. Jedlo vlož, až keď rúra zapípa, vtedy je nahriata. Keď pečieš na dvoch plechoch naraz, zvoľ Vykurovanie s ventilátorom, uber 20 °C a v polovici plechy vymeň.',
  fry: 'Dá sa použiť namiesto rúry alebo panvice. Zásuvka 1 je veľká vľavo, zásuvka 2 menšia. Mriežku v nich nechaj vždy, predhrievať netreba. SYNC zariadi, aby obe skončili naraz. Čo sa nezmestí do jednej vrstvy, uprav na dvakrát.',
  micro: 'Výkon 750, 500, 350 alebo 160 W sa prepína opakovaným stláčaním tlačidla mikrovĺn. Maslo roztopíš na 350 W, zmäkčíš na 160 W. Mäso rozmrazíš cez Jet Defrost podľa váhy. Nádoba musí byť bez kovu. Celé vajce nezohrievaj, vybuchne. Detskú porciu premiešaj a ochutnaj, miestami býva horúca.',
};
