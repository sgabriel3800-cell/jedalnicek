// The toast bread is baked at home, not bought: wherever a recipe has the food „chlieb“, it means this one.
// After the recipe „Domáci sendvič“ by tejaja, https://varecha.pravda.sk/recepty/domaci-sendvic/87377-recept.html (amounts, times and temperature; the words are ours).
// The weight after baking is our estimate: 786 g of dough lose a little over a tenth in the oven. The detailed steps are in details.js, the oven in appliances.js.
export const BREAD = {
  id: 'domaci-chlieb', food: 'chlieb', name: 'Domáci toastový chlieb', slots: '', act: 30, total: 170, keep: 3, spice: 'soľ',
  source: { name: 'Domáci sendvič', by: 'tejaja', site: 'Varecha.sk', url: 'https://varecha.pravda.sk/recepty/domaci-sendvic/87377-recept.html' },
  yield: 700, loaves: 2, salt: 6, // from one dough, in grams; salt is a teaspoon
  ing: [['muka', 450], ['mlieko', 250], ['cukor', 10], ['drozdie', 20], ['maslo', 50], ['vajcia', 55]],
  steps: ['Múku, vlažné mlieko, cukor, rozdrobené droždie, rozpustené maslo a soľ (1 ČL na 450 g múky) vymies na hladké cesto.',
    'Prikry utierkou a nechaj 45 minút kysnúť.',
    'Rozdeľ na kusy po 390 g. Každý vyvaľkaj na obdĺžnik hrubý 1 cm, zroluj a konce zahni dospodu.',
    'Polož ich na plech s papierom a nechaj ešte 60 minút kysnúť.',
    'Rúru predhrej na 180 °C. Vajce rozšľahaj s lyžicou vody a potri ním vrch.',
    'Peč 30 až 35 minút. Na mriežke nechaj celkom vychladnúť, až potom krájaj.'],
  store: 'V zatvorenom vrecku alebo chlebníku 2 až 3 dni, nie v chladničke, tam rýchlo tvrdne. Čo do 2 dní nezjete, nakrájaj a zmraz. Krajce potom opekaj rovno zmrazené, vydržia mesiac.',
  kid: 'Kôrku odkroj a krajec nakrájaj na prúžky. Čerstvý chlieb sa v ústach lepí, na druhý deň alebo opečený sa dieťaťu hryzie ľahšie.',
};
// What goes into n doughs at once. One egg is enough to brush four loaves.
export const dough = n => BREAD.ing.map(([id, g]) => [id, id === 'vajcia' ? g * Math.ceil(n / 2) : g * n]);
