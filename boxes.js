// How a cooked meal is packed into boxes, and how much room it takes.
import { FOODS } from './foods.js';

export const SIZES = [250, 500, 750, 1000, 1500]; // ml, until someone enters their own
const FULL = 0.9; // a box is filled to nine tenths, so that the lid closes

// One line per recipe: id|kind|left out|together|cooked in the pot
// kind: empty = pieces, sauce fills the gaps between them; k = soup, porridge, bake, spread; m = with mashed vegetables;
//   p = patties and omelettes; c = cakes; - = no box for each portion.
// left out: added when eating, or cooked fresh each day. Bread is never packed unless it is baked in (+chlieb).
// together: what has one box for all portions, `label=foods`; more of them are divided by a semicolon.
// cooked in the pot: takes up the water or milk that is in the recipe already, so its weight does not grow.
const LAYOUT = new Map(`
kura-plech|||Dip=greckyjogurt,cesnak
kari-cicer||ryza
paprikas
burrito||kyslasmotana
vyvar|k||Rezance=cestoviny
morka-pseno
morcaci-segedin
kura-zapekane
fasirky-morka|m
bolonske||||cervenasosovica
chilli||ryza,kyslasmotana
gulas
gulky-rajcina
plnena-paprika||||ryza
rezen-rura|m|uhorka
cina||ryza
rizoto-kura||||ryza
sekana||uhorky
rybie-prsty|m
spenat-oko||vajcia
francuzske|k
halusky|-|gnocchi|Bryndzová zmes=bryndza,smotana;Šunka s cibuľou=sunka,cibula,olej
strapacky||kyslasmotana
zemiakova-polievka|k
cestoviny-tvaroh||tvaroh,cukor
ryzovy-nakyp|k|||ryza
bravcove-zelenina
musaka|k
losos-plech||citron|Dip=jogurt
ryba-rajcina
losos-cestoviny
treska-karfiol
dal|k|ryza,jogurt||cervenasosovica
sosovicovy-privarok|k|vajcia,uhorky||sosovica
falafel||uhorka,paradajky|Dip=greckyjogurt,tahini
quesadilla||kyslasmotana,syr
fazulova|k
tekvicova-sosovica|k|semienka||cervenasosovica
minestrone|k|parmezan||cestoviny
hraskova|k|feta,jogurt
sakshuka||vajcia,feta
leco||syr
frittata|p|paradajky,jogurt
karfiolove-placky|p||Dip=greckyjogurt
cuketove-placky|p||Dip=tvaroh,jogurt,feta
gnocchi-spenat
krupoto-cvikla||jogurt,orechy||krupy
pohanka-huby
bulgur-salat
tekvica-cestoviny
polenta-huby||mozzarella||polenta
bryndza-zemiaky||uhorka,redkovka|Dip=bryndza,tvaroh,jogurt
brokolicove-fasirky|m
fazulkovy||vajcia
tofu-ryza
gnocchi-hrasok
kuskus-cicer
cestoviny-mozzarella||mozzarella
kura-hrasok
losos-kuskus||citron|Uhorkový šalát=uhorka,jogurt
sosovicova-rychla|k|jogurt||cervenasosovica
paradajkova|k|syr||ryza
kapustnica|k|kyslasmotana
gulasova|k
cesnakova|k|syr
karfiolova|k
brokolicova|k
kokosova|k||Rezance=cestoviny
borsc|k|kyslasmotana
sosovicova-polievka|k|kyslasmotana||sosovica
cicerova|k|parmezan||cestoviny
rybacia|k
kakaova-kasa|k|banan
tvaroh-vlocky|k|vlocky
sunkova-natierka|-|uhorka|Nátierka=sunka,cerstvysyr,jogurt
bryndzova-natierka|-|paprika|Nátierka=bryndza,tvaroh,maslo,cibula
chlieb-syr|-|maslo,syr,paprika,uhorka
ovsena-noc|k
pecena-kasa|k
vajecne-muffiny|p|paradajky
tvarohova-natierka|-|paprika|Nátierka=tvaroh,jogurt,maslo,redkovka,cibula
hummus-chlieb|-|uhorka,paradajky|Hummus=cicer,tahini,olej,cesnak,citron
fazulova-natierka|-|uhorka,paprika|Nátierka=fazula,cerstvysyr,olej,cibula
vajickova-natierka|-|paradajky|Nátierka=vajcia,greckyjogurt,maslo,cibula
livance|p|greckyjogurt|Ovocie=ovocie
ryzova-kasa|k|||ryza
chia-puding|k
krupicovy-nakyp|k
granola|-|jogurt,banan|Granola=vlocky,orechy,semienka,olej,med;Ovocie=ovocie
psenova-kasa|k|||pseno
sosovicova-natierka|-|uhorka,syr|Nátierka=cervenasosovica,cibula,pretlak,olej,cesnak
spenatove-lievance|p|cottage,paradajky
syr-omeleta|p|+chlieb,paprika
jablkovy-kolac|c
bublanina|c
krupicovy-puding|k
tvaroh-napoj|k
mandarinky-orechy|-|mandarinka,orechy
rozok-syr|-|cerstvysyr,redkovka
sunkove-rolky
bananovy-chlieb|c
jogurt-ovocie|k
jablko-arasidove|-|jablko,arasidove
tvaroh-kakao|k
zelenina-dip|||Dip=greckyjogurt,olej
ovsene-kolaciky|c
cottage-knacke|-|cottage,paradajky
pecene-jablka||jogurt
mrkvove-muffiny|c
syr-hrozno
ovocny-salat||banan,orechy
cuketove-muffiny|c
hummus-mrkva|||Hummus=cicer,tahini,citron,cesnak
gulky-vlocky|p
hruska-tvaroh|k|hruska
kefir-banan|k
cviklova-babovka|c
`.trim().split('\n').map(line => {
  const [id, kind = '', apart = '', together = '', pot = ''] = line.split('|'), ids = s => s.split(',').filter(Boolean);
  return [id, {
    kind, pot: ids(pot), apart: ids(apart).filter(f => f[0] !== '+'), inside: ids(apart).filter(f => f[0] === '+').map(f => f.slice(1)),
    together: together.split(';').filter(Boolean).map(t => { const [label, f] = t.split('='); return { label, foods: ids(f) }; }),
  }];
}));
export const hasLayout = id => LAYOUT.has(id);
const NONE = { kind: '', pot: [], apart: [], inside: [], together: [] };
// Recipes added in the app have no line: soups are recognised by their name, the rest is taken as pieces.
export const layoutOf = rec => LAYOUT.get(rec.id) || (rec.soup ? { ...NONE, kind: 'k' } : NONE);

// Grams of the cooked food that fit into 1 ml when it lies loosely, from the usual weights of a cup. What is missing here is liquid or soft.
const LOOSE = new Map(`ryza .68,cestoviny .58,bulgur .75,kuskus .65,pohanka .7,krupy .65,pseno .72,gnocchi .65,zemiaky .65,bataty .7,cicer .68,fazula .73,
  kukurica .65,sosovica .82,cervenasosovica .85,hrasok .67,fazulky .52,kurprsia .58,kurstehna .58,morka .58,hovadzie .6,bravcove .6,mlete .65,mletemorka .65,
  losos .57,treska .57,sunka .55,tofu .6,vajcia .57,brokolica .5,karfiol .5,spenat .75,kapusta .6,kyslakapusta .6,cibula .88,por .5,mrkva .65,petrzlen .65,zeler .65,
  cvikla .7,paprika .57,paradajky .75,uhorka .5,cuketa .75,baklazan .45,tekvica .7,sampinony .65,salat .2,redkovka .5,jablko .5,banan .62,hruska .6,
  pomaranc .75,mandarinka .8,hrozno .65,ovocie .65,hrozienka .6,orechy .45,semienka .55,olivy .57,uhorky .6,syr .47,feta .6,mozzarella .47,parmezan .4,
  vlocky .38,chlieb .3,rozok .3,tortilla .5,knacke .25`.split(',').map(s => s.trim().split(' ')).map(([id, d]) => [id, +d]));
const MASH = ['zemiaky', 'hrasok', 'mrkva'];
const BREAD = ['chlieb', 'rozok', 'tortilla', 'knacke'];

// Weight of a food in the finished meal.
export const cookedG = (rec, id, g) => { const o = FOODS.get(id); return !o ? 0 : layoutOf(rec).pot.includes(id) ? g : g * o.cook; };
export function volume(rec, ing, kind) {
  let solid = 0, all = 0;
  for (const [id, g0] of ing) {
    const g = cookedG(rec, id, g0), d = kind === 'm' && MASH.includes(id) ? 1 : LOOSE.get(id);
    all += g; if (d) solid += g / d;
  }
  return kind === 'k' ? all : kind === 'p' ? all / 0.6 : kind === 'c' ? all / 0.45 : Math.max(solid * 0.9, all);
}
// The whole cooking divided into: main (ml to be split among the portions), together [{ label, ml }], apart [food ids].
export function pack(rec, ing) {
  const L = layoutOf(rec), shared = L.together.flatMap(t => t.foods);
  const out = id => L.apart.includes(id) || (BREAD.includes(id) && !L.inside.includes(id));
  return {
    main: L.kind === '-' ? 0 : volume(rec, ing.filter(([id]) => !out(id) && !shared.includes(id)), L.kind),
    together: L.together.map(t => ({ label: t.label, ml: volume(rec, ing.filter(([id]) => t.foods.includes(id)), /Dip|Nátierka|Hummus|zmes/.test(t.label) ? 'k' : '') })),
    apart: ing.map(x => x[0]).filter(out),
  };
}
// The box that holds it with the least room to spare, or several of the same size: [size, how many].
export const fit = (ml, sizes) => sizes.map(s => [s, Math.max(1, Math.ceil(ml / FULL / s))])
  .sort((a, b) => a[1] * (a[0] + 500) - b[1] * (b[0] + 500))[0];
// From what someone typed: sizes in ml, sorted, without repeating.
export const readSizes = text => [...new Set((String(text).match(/\d+/g) || []).map(Number).filter(n => n >= 50 && n <= 5000))].sort((a, b) => a - b);
