// Photos of the dishes: recipe|author|author's Flickr address/photo number. They are only illustrations, all CC BY 2.0
// (found through Open Images) and edited (cropped, a few made brighter). The files are photos/<number>.webp (880 x 660) and photos/s/<number>.webp (160 x 160).
const LIST = `
kura-plech|Naotake Murayama|naotakem/8574009864
kari-cicer|Marcus Irven|mirven/5346910732
paprikas|Fernando Guillen|d2clon/9582850238
burrito|Seph Swain|seph_swain/5054382707
vyvar|Carol VanHook|97651299@N00/16175473916
morka-pseno|Jem Stone|jemstone/9402408
morcaci-segedin|Javier Lastras|jlastras/4406560457
kura-zapekane|Rooey202|rooey/6015299990
fasirky-morka|David Blaine|39718079@N00/4074681031
bolonske|Iain Cameron|igcameron/16731607164
chilli|homecooked by deedee|29850859@N05/3355112630
gulas|Br3nda|taniwha/8676599317
gulky-rajcina|Ruth Hartnup|ruthanddave/10811112693
plnena-paprika|jeffreyw|jeffreyww/15301994655
bravcove-zelenina|Krista|scaredykat/314265506
musaka|Ian Hughes|epredator/14564122269
losos-plech|William Beutler|washingtoncanard/12255073275
ryba-rajcina|jules|stone-soup/7437997104
losos-cestoviny|David Pursehouse|mdid/3319153890
treska-karfiol|tenaciousme|tenaciousme/3944590952
dal|Rooey202|rooey/5255877895
sosovicovy-privarok|Rooey202|rooey/8439948994
falafel|young shanahan|youngshanahan/9762350012
quesadilla|Krista|scaredykat/477850958
fazulova|Rachel Hathaway|rachelhathaway/6063498585
tekvicova-sosovica|Ruth Hartnup|ruthanddave/6517125375
minestrone|rusvaplauke|rusvaplauke/869970713
hraskova|mari|birdies-perch/2595363953
sakshuka|Joy|joyosity/14288758258
leco|Foodista|foodista/3408292274
frittata|Beck|beckayork/3705393086
karfiolove-placky|Laura Brunow Miner|brunow/1466027166
cuketove-placky|Joy|joyosity/4551011288
gnocchi-spenat|blue.tofu|bluetofu/2050768153
krupoto-cvikla|Vegan Feast Catering|veganfeast/4915228860
pohanka-huby|Tom Purves|thomaspurves/4260454799
bulgur-salat|Scatteredmom|cookienotes/3997369768
tekvica-cestoviny|Javier Leiva|catorze/5597252134
polenta-huby|shivery timbers|shiverytimbers/3969958737
bryndza-zemiaky|benjgibbs|bengibbs/5299854353
brokolicove-fasirky|rusvaplauke|rusvaplauke/2298907166
fazulkovy|princesspumpernickel|princesspumpernickel/5259496096
tofu-ryza|Chloe Lim|kfoodaddict/6229385375
gulasova|Kitchen Life of a Navy Wife|51047615@N06/8358882824
kapustnica|Carol VanHook|librariesrock/13230981665
borsc|Edinburgh Blog|theedinburghblog/5568908814
kokosova|Beau Giles|beaugiles/5055403721
rybacia|jeffreyw|jeffreyww/4335314079
paradajkova|dirt|dirt/406107725
cesnakova|flippinyank|26326001@N08/4066711232
karfiolova|Ruth Hartnup|ruthanddave/6265029634
brokolicova|jules|stone-soup/6682643901
sosovicova-polievka|Salvatore D'Alia|saldalia/8252384965
cicerova|jules|stone-soup/7369939328
rezen-rura|Alper Çuğun|alper/18304898204
cina|Ruocaled|ruocaled/6329796781
rizoto-kura|jules|stone-soup/14953078493
sekana|Kitchen Life of a Navy Wife|51047615@N06/8357818363
rybie-prsty|Edinburgh Blog|theedinburghblog/755838068
spenat-oko|homecooked by deedee|29850859@N05/5372562132
francuzske|jeffreyw|jeffreyww/4448232361
halusky|young shanahan|youngshanahan/11713191864
strapacky|Seph Swain|seph_swain/4659260222
zemiakova-polievka|Celeste Lindell|averagejane/2238550149
cestoviny-tvaroh|Evan Bench|austinevan/8151767982
ryzovy-nakyp|Annie Mole|anniemole/2798851172
omeleta|Clotee Allochuku|clotee_allochuku/11701146753
tortilly-sunka|Rusty Clark - On the Air M-F 8am-noon|rusty_clark/10631895424
chleby-sunka|Masahiko OHKUBO|mah_japan/8061960135
ryza-vajce|motiqua|motiqua/6362202495
krupicova|Vegan Feast Catering|veganfeast/4647033631
gnocchi-hrasok|Adriel Hampton|adrielhampton/15977744163
kuskus-cicer|jules|stone-soup/1102730459
cestoviny-mozzarella|kae71463|75231152@N00/6889539839
kura-hrasok|Audreys6|89836183@N02/8234600529
losos-kuskus|Larry Hoffman|dinesarasota/6790988359
sosovicova-rychla|F_A|seelensturm/3836993624
miesane-vajicka|pulaw|pulaw/12110457094
volske-oka|Naotake Murayama|naotakem/18305106570
hemendex|City Foodsters|cityfoodsters/10129965034
prazenica-huby|Katherine Lim|ultrakml/8121597563
omeleta-sunka|Jun Seita|jseita/12278122093
chlieb-vajce|Ralph Daily|ralphandjenny/7712232718
varene-vajicka|Counse|cbroders/21336473635
palacinky|yoppy|spilt-milk/2915803474
kefirove-lievance|Mecca Ibrahim|mexbeadyeyes/5833118254
kakaova-kasa|Chris Phan|functoruser/2276800807
tvaroh-vlocky|Danielle Elder|heydanielle/4975131185
sunkova-natierka|Palmetto Cheese|pimentocheese/16140289937
bryndzova-natierka|Viaggio Routard|viaggioroutard/16780449014
chlieb-syr|DeepBluC|deepsphotos/7212184004
ovsena-noc|jules|stone-soup/201670804
pecena-kasa|TheCulinaryGeek|preppybyday/5076894938
vajecne-muffiny|Steven Depolo|stevendepolo/17036058791
tvarohova-natierka|T.Tseng|68147320@N02/14654365918
hummus-chlieb|Walter Lim|coolinsights/15821625847
fazulova-natierka|Keith McDuffee|gudlyf/3758076863
vajickova-natierka|Steven Depolo|stevendepolo/7000281383
livance|Scott Veg|thrivingveg/8623590985
ryzova-kasa|Kimberly Vardeman|kimberlykv/2858139997
chia-puding|Larry Jacobsen|ljguitar/4613912108
krupicovy-nakyp|zingyyellow...!|zingyyellow/3375309464
granola|Arnold Gatilao|arndog/16696981528
psenova-kasa|opacity|opacity/8673215959
sosovicova-natierka|Marita|marikoiv/5523190544
spenatove-lievance|jules|stone-soup/15324846967
syr-omeleta|digitalprimate|digitalprimate/566043307
jablkovy-kolac|Cara Faus|39794839@N03/4949471273
bublanina|Deborah Main|deborahmain/6226793324
krupicovy-puding|t-mizo|tmizo/6243404813
tvaroh-napoj|Cara Faus|39794839@N03/4761319340
mandarinky-orechy|Andrea Passoni|andrepax/12724127554
rozok-syr|Erich Ferdinand|erix/6052599703
sunkove-rolky|Foodista|foodista/9418154316
bananovy-chlieb|flippinyank|26326001@N08/13367676624
jogurt-ovocie|Pen Waggener|epw/4903134042
jablko-arasidove|Jeremy Keith|adactio/42126750
tvaroh-kakao|ella|cookylida/3758682596
zelenina-dip|apium|apium/4673065525
ovsene-kolaciky|Paul Martin|jugglerpm/2393657950
cottage-knacke|regan76|j_regan/852668863
pecene-jablka|Arnold Gatilao|arndog/4003186944
mrkvove-muffiny|regan76|j_regan/5608103075
syr-hrozno|Didriks|dinnerseries/6378255287
ovocny-salat|jeffreyw|jeffreyww/20220475958
cuketove-muffiny|Dani Lurie|slushpup/4072152571
hummus-mrkva|Didriks|dinnerseries/6092874231
gulky-vlocky|Le living and co|lelivingandco/8389743107
hruska-tvaroh|Shari's Berries|sharisberries/16613092594
kefir-banan|Foodista|foodista/3469565974
cviklova-babovka|Kimberly Vardeman|kimberlykv/2324747491
domaci-chlieb|jeffreyw|jeffreyww/5307865320
`;
export const LICENCE = { name: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' };
const MAP = new Map(LIST.trim().split('\n').map(l => { const [id, by, at] = l.split('|'), n = at.split('/')[1]; return [id, { by, page: `https://www.flickr.com/photos/${at}`, small: `./photos/s/${n}.webp`, big: `./photos/${n}.webp` }]; }));
export const photoIds = () => [...MAP.keys()];
// { small, big, by, page } or null when the dish has none (own recipes).
export const photoOf = id => MAP.get(id) || null;
