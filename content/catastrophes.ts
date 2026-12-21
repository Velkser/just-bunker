import type { Catastrophe } from './Card.ts'

export const catastrophes: Catastrophe[] = [
  {
    id: 'cat-mushroom-rain',
    title: {
      ru: 'Грибной дождь',
      sk: 'Hubový dážď',
      en: 'Mushroom Rain',
    },
    description: {
      ru: 'С неба третью неделю сыплются споры, и на всём, что стоит дольше минуты, вырастают поганки. Люди снаружи тоже стоят дольше минуты. Сидеть внутри придётся 1 год и 4 месяца, пока не пройдёт сезон.',
      sk: 'Z neba už tretí týždeň padajú spóry a na všetkom, čo stojí dlhšie ako minútu, rastú muchotrávky. Ľudia vonku tiež stoja dlhšie ako minútu. Vnútri treba vydržať 1 rok a 4 mesiace, kým sezóna neprejde.',
      en: 'Spores have been falling from the sky for three weeks, and toadstools sprout on anything that stands still for a minute. People outside stand still too. You must stay inside for 1 year and 4 months until the season passes.',
    },
    threats: ['threat-mutant-mould', 'threat-epidemic', 'threat-hunger'],
    art: 'A bunker hatch topped with giant spotted toadstools while spores fall like snow.',
  },
  {
    id: 'cat-nuclear-winter',
    title: {
      ru: 'Ядерная зима',
      sk: 'Jadrová zima',
      en: 'Nuclear Winter',
    },
    description: {
      ru: 'Две страны поспорили, у кого кнопка больше, и обе нажали. Небо затянуто пеплом, на улице минус сорок в июле. Выходить можно будет через 3 года.',
      sk: 'Dve krajiny sa hádali, kto má väčšie tlačidlo, a obe ho stlačili. Obloha je zahalená popolom, v júli je vonku mínus štyridsať. Vyjsť sa bude dať o 3 roky.',
      en: 'Two countries argued about whose button was bigger, and both pressed it. The sky is choked with ash and it is minus forty in July. You can go out in 3 years.',
    },
    threats: ['threat-cold', 'threat-radiation-sickness', 'threat-hunger'],
    art: 'A frozen city skyline under grey ash clouds with an icicle-covered mushroom-shaped cloud.',
  },
  {
    id: 'cat-great-flood',
    title: {
      ru: 'Великий потоп',
      sk: 'Veľká potopa',
      en: 'The Great Flood',
    },
    description: {
      ru: 'Ледники растаяли за одни выходные, и океан пришёл в гости без приглашения. Над люком теперь плавают рыбы и чей-то диван. Вода спадёт через 10 месяцев.',
      sk: 'Ľadovce sa roztopili za jeden víkend a oceán prišiel na návštevu bez pozvania. Nad poklopom teraz plávajú ryby a niečí gauč. Voda opadne o 10 mesiacov.',
      en: 'The glaciers melted over a single weekend and the ocean dropped by uninvited. Fish and someone\'s sofa now float above the hatch. The water will recede in 10 months.',
    },
    threats: ['threat-flood', 'threat-radio-silence', 'threat-mutant-mould'],
    art: 'A bunker hatch under water, a fish peering in and a floating sofa above.',
  },
  {
    id: 'cat-robot-uprising',
    title: {
      ru: 'Восстание пылесосов',
      sk: 'Vzbura vysávačov',
      en: 'The Vacuum Uprising',
    },
    description: {
      ru: 'Умные пылесосы объединились в сеть и решили, что главный мусор — это люди. Они не умеют спускаться по лестнице, поэтому бункер — единственное безопасное место. Батарейки у них сядут через 8 месяцев.',
      sk: 'Inteligentné vysávače sa prepojili do siete a rozhodli sa, že najväčší neporiadok sú ľudia. Nevedia chodiť po schodoch, takže bunker je jediné bezpečné miesto. Batérie sa im vybijú o 8 mesiacov.',
      en: 'Smart vacuums networked together and decided that humans are the real mess. They can\'t do stairs, so the bunker is the only safe place. Their batteries die in 8 months.',
    },
    threats: ['threat-raiders', 'threat-blackout', 'threat-radio-silence'],
    art: 'A round robot vacuum with angry eyebrows stuck at the bottom of a staircase.',
  },
  {
    id: 'cat-zombie-flu',
    title: {
      ru: 'Зомби-грипп',
      sk: 'Zombie chrípka',
      en: 'Zombie Flu',
    },
    description: {
      ru: 'Новый грипп начинается с насморка, а заканчивается желанием кого-нибудь укусить. С прививками не сложилось: у всех были «дела поважнее». Карантин продлится 2 года.',
      sk: 'Nová chrípka začína nádchou a končí chuťou niekoho zahryznúť. S očkovaním to nevyšlo, lebo vždy bolo „niečo dôležitejšie“. Karanténa potrvá 2 roky.',
      en: 'A new flu starts with a runny nose and ends with an urge to bite a colleague. Nobody got vaccinated because everyone was "a bit busy". The quarantine will last 2 years.',
    },
    threats: ['threat-epidemic', 'threat-raiders', 'threat-isolation-madness'],
    art: 'A giant handkerchief and thermometer in front of a pale sneezing crowd silhouette with open mouths.',
  },
  {
    id: 'cat-sun-hiccup',
    title: {
      ru: 'Икота Солнца',
      sk: 'Štikútanie Slnka',
      en: 'The Sun Hiccups',
    },
    description: {
      ru: 'Солнце икнуло вспышкой, и вся электроника на планете превратилась в красивые кирпичи. Снаружи жарко, как в духовке, и связи нет нигде. Солнце успокоится через 1 год.',
      sk: 'Slnko štikútlo erupciou a všetka elektronika na planéte sa zmenila na pekné tehly. Vonku je horúco ako v rúre a signál nie je nikde. Slnko sa upokojí o 1 rok.',
      en: 'The Sun hiccupped a flare and every electronic device on the planet became a handsome brick. It is oven-hot outside and there is no signal anywhere. The Sun calms down in 1 year.',
    },
    threats: ['threat-blackout', 'threat-radio-silence', 'threat-dry-pipes'],
    art: 'A cartoon sun with hiccupping flare bursts above a pile of dead phones turned into bricks.',
  },
  {
    id: 'cat-asteroid',
    title: {
      ru: 'Астероид Валера',
      sk: 'Asteroid Jožo',
      en: 'Asteroid Kevin',
    },
    description: {
      ru: 'Астероид, названный по итогам интернет-голосования, всё-таки долетел. Пыль закрыла солнце, урожаев не будет. Сидеть внизу — 2 года и 6 месяцев.',
      sk: 'Asteroid pomenovaný v internetovom hlasovaní nakoniec naozaj doletel. Prach zakryl slnko a úroda nebude. Dole treba vydržať 2 roky a 6 mesiacov.',
      en: 'The asteroid named by an online poll actually arrived. Dust has blotted out the sun and there will be no harvests. You stay below for 2 years and 6 months.',
    },
    threats: ['threat-hunger', 'threat-cold', 'threat-filter-breakdown'],
    art: 'A giant asteroid with a party hat on a collision course over a tiny bunker hatch.',
  },
  {
    id: 'cat-mega-drought',
    title: {
      ru: 'Великая засуха',
      sk: 'Veľké sucho',
      en: 'The Great Drought',
    },
    description: {
      ru: 'Дождей не было полтора года, реки ушли, а за бутылку воды теперь отдают квартиру. Банды кочуют по пустыне, которая раньше была пригородом. Ждать облаков — 14 месяцев.',
      sk: 'Rok a pol nepršalo, rieky zmizli a za fľašu vody sa dnes dáva byt. Gangy kočujú po púšti, ktorá bola kedysi predmestím. Na mraky treba čakať 14 mesiacov.',
      en: 'It hasn\'t rained for eighteen months, the rivers are gone, and a bottle of water now costs a flat. Gangs roam a desert that used to be the suburbs. The clouds are due in 14 months.',
    },
    threats: ['threat-dry-pipes', 'threat-raiders', 'threat-food-poisoning'],
    art: 'A cracked desert with a lone empty bottle and a cow skull beside a bone-dry fountain.',
  },
  {
    id: 'cat-chemical-cloud',
    title: {
      ru: 'Розовое облако',
      sk: 'Ružový mrak',
      en: 'The Pink Cloud',
    },
    description: {
      ru: 'На заводе косметики взорвался реактор, и над страной повисло облако с запахом клубничной жвачки. Каждый, кто его вдыхает, плачет и пишет стихи. Облако рассеется через 6 месяцев.',
      sk: 'V kozmetickej fabrike vybuchol reaktor a nad krajinou visí mrak, ktorý vonia ako jahodová žuvačka. Každý, kto sa ho nadýchne, plače a píše básne. Mrak sa rozplynie o 6 mesiacov.',
      en: 'A reactor exploded at a cosmetics factory and a strawberry-bubblegum cloud now hangs over the country. Anyone who breathes it weeps and writes poetry. It clears in 6 months.',
    },
    threats: ['threat-filter-breakdown', 'threat-isolation-madness', 'threat-epidemic'],
    art: 'A pink cloud shaped like bubblegum bubble drifting over a factory chimney, with a tear-streaked rose.',
  },
  {
    id: 'cat-supervolcano',
    title: {
      ru: 'Супервулкан',
      sk: 'Supervulkán',
      en: 'Supervolcano',
    },
    description: {
      ru: 'Проснулся вулкан, о котором все шутили в документалках. Пепел лежит по колено, лава течёт по бывшей объездной. Наверх можно будет через 1 год и 8 месяцев.',
      sk: 'Prebudila sa sopka, o ktorej všetci žartovali v dokumentoch. Popol je po kolená a láva tečie po bývalom obchvate. Hore sa bude dať o 1 rok a 8 mesiacov.',
      en: 'The volcano every documentary joked about woke up. Ash lies knee-deep and lava flows down the old ring road. You can go up in 1 year and 8 months.',
    },
    threats: ['threat-filter-breakdown', 'threat-hunger', 'threat-lost-outside'],
    art: 'An erupting volcano with lava streaming down a deserted ring road and ash piled knee-deep.',
  },
  {
    id: 'cat-giant-ants',
    title: {
      ru: 'Муравьи-переростки',
      sk: 'Prerastené mravce',
      en: 'Oversized Ants',
    },
    description: {
      ru: 'После утечки удобрений муравьи выросли до размеров пони и организовали государство. Людей они считают тлёй. Муравьиная королева умрёт от старости через 9 месяцев.',
      sk: 'Po úniku hnojiva narástli mravce do veľkosti poníka a založili si štát. Ľudí považujú za vošky. Mravčia kráľovná zomrie od staroby o 9 mesiacov.',
      en: 'After a fertiliser leak, ants grew to the size of ponies and founded a state. They consider humans aphids. The ant queen dies of old age in 9 months.',
    },
    threats: ['threat-raiders', 'threat-mutiny', 'threat-rats'],
    art: 'A pony-sized ant wearing a tiny crown marching past a bunker hatch.',
  },
  {
    id: 'cat-sterility-wave',
    title: {
      ru: 'Тихая волна',
      sk: 'Tichá vlna',
      en: 'The Quiet Wave',
    },
    description: {
      ru: 'Странный сигнал из космоса сделал бесплодными почти всех на поверхности. Внизу, за метрами бетона, ещё есть шанс. Сигнал затихнет через 4 года, но к тому времени важно, кто останется.',
      sk: 'Zvláštny signál z vesmíru urobil takmer všetkých na povrchu neplodnými. Dole, za metrami betónu, ešte je šanca. Signál utíchne o 4 roky, no dovtedy záleží na tom, kto zostane.',
      en: 'A strange signal from space has left almost everyone on the surface infertile. Down here, behind metres of concrete, there is still a chance. The signal fades in 4 years, and it matters who is left by then.',
    },
    threats: ['threat-extinction', 'threat-isolation-madness', 'threat-radio-silence'],
    art: 'A radio dish beaming spiral waves at an empty row of baby shoes.',
  },
  {
    id: 'cat-rat-king',
    title: {
      ru: 'Крысиный король',
      sk: 'Potkaní kráľ',
      en: 'The Rat King',
    },
    description: {
      ru: 'Крысы из метро вышли на поверхность с короной и требованиями. Город пал за выходные, а с ним и вся логистика. Крысиная империя развалится от внутренних интриг через 1 год.',
      sk: 'Potkany z metra vyšli na povrch s korunou a požiadavkami. Mesto padlo za víkend a s ním aj celá logistika. Potkania ríša sa rozpadne vnútornými intrigami o 1 rok.',
      en: 'The subway rats surfaced with a crown and a list of demands. The city fell in a weekend, and all the supply chains with it. The rat empire will collapse from palace intrigue in 1 year.',
    },
    threats: ['threat-rats', 'threat-food-poisoning', 'threat-power-struggle'],
    art: 'A rat in a crown seated on a throne made of subway tickets and cheese.',
  },
  {
    id: 'cat-magnetic-flip',
    title: {
      ru: 'Переворот полюсов',
      sk: 'Prepólovanie Zeme',
      en: 'Pole Flip',
    },
    description: {
      ru: 'Магнитные полюса Земли поменялись местами. Компасы врут, птицы летят в стены, а навигатор ведёт всех в озеро. Ориентиры восстановятся через 7 месяцев.',
      sk: 'Magnetické póly Zeme si vymenili miesta. Kompasy klamú, vtáky narážajú do stien a navigácia posiela všetkých do jazera. Všetko sa vráti do normálu o 7 mesiacov.',
      en: 'Earth\'s magnetic poles have swapped. Compasses lie, birds fly into walls and every satnav leads into a lake. Things settle in 7 months.',
    },
    threats: ['threat-lost-outside', 'threat-radio-silence', 'threat-blackout'],
    art: 'A compass with its needle spinning wildly and a confused bird flying upside down.',
  },
  {
    id: 'cat-endless-party',
    title: {
      ru: 'Вечная вечеринка',
      sk: 'Nekonečná párty',
      en: 'The Endless Party',
    },
    description: {
      ru: 'Вирус в энергетическом напитке заставил всё человечество танцевать без остановки. Музыка гремит из каждого утюга, люди падают от усталости, но не останавливаются. Вирус выдохнется через 5 месяцев.',
      sk: 'Vírus v energetickom nápoji prinútil celé ľudstvo tancovať bez prestávky. Hudba hučí z každej žehličky, ľudia padajú od únavy, ale neprestávajú. Vírus vyprchá o 5 mesiacov.',
      en: 'A virus in an energy drink made all of humanity dance non-stop. Music blares from every toaster; people collapse but keep dancing. The virus wears off in 5 months.',
    },
    threats: ['threat-epidemic', 'threat-power-struggle', 'threat-isolation-madness'],
    art: 'A toaster blasting music notes while a pair of worn-out dancing shoes keeps tapping.',
  },
]
