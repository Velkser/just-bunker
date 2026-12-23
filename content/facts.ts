import type { Card } from './Card.ts'

export const facts: Card[] = [
  {
    id: 'fact-field-medic',
    text: {
      ru: 'Два года работы полевым санитаром: крови не боится до сих пор',
      sk: 'Dva roky poľný zdravotník: krvi sa dodnes nebojí',
      en: 'Spent two years as a field medic and still isn\'t scared of blood',
    },
    tags: ['medic'],
    art: 'A canvas field stretcher with a first-aid satchel and a calm cartoon cat sitting on it, unbothered by a dripping bandage.',
  },
  {
    id: 'fact-fraud',
    text: {
      ru: 'Три года тюрьмы за мошенничество с несуществующими санаториями',
      sk: 'Tri roky väzenia za podvod s neexistujúcimi kúpeľmi',
      en: 'Served 3 years for selling holidays at spas that never existed',
    },
    tags: ['criminal'],
    art: 'A glossy holiday brochure for a lavish spa, with a prison cell window and a deck chair visible behind the cover.',
  },
  {
    id: 'fact-cant-swim',
    text: {
      ru: 'Не умеет плавать и боится даже глубоких луж',
      sk: 'Nevie plávať a bojí sa aj hlbokých mlák',
      en: 'Can\'t swim and is afraid of deep puddles',
    },
    tags: [],
    art: 'A tiny puddle with a huge inflatable swim ring and armbands floating in it, a pair of rubber boots standing nervously at the edge.',
  },
  {
    id: 'fact-sand-filter',
    text: {
      ru: 'Умеет собрать фильтр для воды из песка, угля и пластиковой бутылки',
      sk: 'Vie zostrojiť filter na vodu z piesku, uhlia a plastovej fľaše',
      en: 'Can build a water filter out of sand, charcoal and a plastic bottle',
    },
    tags: ['water'],
    art: 'An upside-down plastic bottle packed with layers of sand and charcoal, murky water dripping in at the top and clear drops falling into a mug.',
  },
  {
    id: 'fact-arsonist',
    text: {
      ru: 'В юности — поджог школы. Говорит, что случайно. Дважды',
      sk: 'V mladosti podpálenie školy. Vraj omylom. Dvakrát',
      en: 'Set fire to a school as a teen. Says it was an accident. Twice',
    },
    tags: ['criminal', 'chaos'],
    art: 'A small schoolhouse with flames in two windows, a fire bucket and a burnt matchbox innocently left on the doorstep.',
  },
  {
    id: 'fact-fixed-reactor',
    text: {
      ru: 'Однажды удалось починить трансформаторную будку жвачкой и скрепкой',
      sk: 'Raz sa podarilo opraviť trafostanicu žuvačkou a kancelárskou sponkou',
      en: 'Once fixed a transformer box with chewing gum and a paperclip',
    },
    tags: ['engineer'],
    art: 'A humming transformer box with a giant paperclip bent across its terminals and a wad of chewing gum holding a cable together, sparks flying.',
  },
  {
    id: 'fact-smuggler',
    text: {
      ru: 'Десять лет контрабанды сигарет через границу в арбузах',
      sk: 'Desať rokov pašovania cigariet cez hranicu v melónoch',
      en: 'Smuggled cigarettes across the border inside watermelons for ten years',
    },
    tags: ['criminal'],
    art: 'A cracked-open watermelon packed with cigarette cartons, parked in front of a striped border barrier.',
  },
  {
    id: 'fact-hacker',
    text: {
      ru: 'Сайт налоговой взломан ради шутки. Виновного до сих пор ищут',
      sk: 'Web daňového úradu nabúraný pre srandu. Vinníka dodnes hľadajú',
      en: 'Hacked the tax office website for a laugh. Still wanted',
    },
    tags: ['criminal', 'comms'],
    art: 'An old desktop monitor wearing a party hat and a clown nose, with a magnifying glass and a bloodhound sniffing around its cables.',
  },
  {
    id: 'fact-cult-leader',
    text: {
      ru: 'На счету небольшая секта поклонников квашеной капусты, основанная лично',
      sk: 'Na konte malá sekta uctievačov kyslej kapusty, založená osobne',
      en: 'Founded a small cult that worships sauerkraut',
    },
    tags: ['leader', 'chaos'],
    art: 'A glass jar of sauerkraut on a candlelit altar, small hooded figures kneeling around it with raised arms.',
  },
  {
    id: 'fact-army-cook',
    text: {
      ru: 'Служба поваром в армии: накормит сотню людей из ведра крупы',
      sk: 'Vojenčina v kuchyni: z vedra krúp nakŕmi stovku ľudí',
      en: 'Was an army cook: can feed a hundred people from a bucket of grain',
    },
    tags: ['food'],
    art: 'A giant field cauldron on a campfire stirred with an oar-sized ladle, a single tin bucket of grain beside it and a long queue of empty bowls.',
  },
  {
    id: 'fact-radio-ham',
    text: {
      ru: 'Знает азбуку Морзе и простукивает её во сне',
      sk: 'Ovláda Morseovku a vyťukáva ju aj v spánku',
      en: 'Knows Morse code and taps it out in their sleep',
    },
    tags: ['comms'],
    art: 'A sleeping figure under a blanket whose tapping finger sends dots and dashes of light up from a telegraph key on the pillow.',
  },
  {
    id: 'fact-sleepwalker',
    text: {
      ru: 'Ходит во сне. Ночью открывает двери. Любые',
      sk: 'Chodí v spánku. V noci otvára dvere. Akékoľvek',
      en: 'Sleepwalks. Opens doors at night. Any doors',
    },
    tags: ['chaos'],
    art: 'A figure in a nightgown and nightcap walking with outstretched arms toward a huge vault door standing slightly ajar, a moon behind.',
  },
  {
    id: 'fact-boxing-champion',
    text: {
      ru: 'Звание чемпиона области по боксу среди ветеранов',
      sk: 'Titul krajského majstra v boxe v kategórii veteránov',
      en: 'Regional veterans\' boxing champion',
    },
    tags: ['defense'],
    art: 'A dented golden trophy shaped like a boxing glove, a pair of worn gloves and a walking cane hanging beside it.',
  },
  {
    id: 'fact-camp-counselor',
    text: {
      ru: 'Двенадцать лет вожатства в лагере: умеет успокоить толпу и спеть у костра',
      sk: 'Dvanásť rokov táborového vedenia: upokojí dav a zaspieva pri ohni',
      en: 'Twelve years as a summer camp counsellor: calms crowds, sings by the fire',
    },
    tags: ['morale', 'leader'],
    art: 'A campfire with a guitar leaning on a log, a whistle on a lanyard hanging from it and a ring of tiny tents around.',
  },
  {
    id: 'fact-afraid-dark',
    text: {
      ru: 'Панически боится темноты и спит только с ночником',
      sk: 'Panicky sa bojí tmy a spí iba s nočnou lampičkou',
      en: 'Terrified of the dark and only sleeps with a night light',
    },
    tags: [],
    art: 'A bed tucked in tightly with a blanket pulled up to the eyes, a glowing mushroom night light on the bedside table and wide eyes peeking out.',
  },
  {
    id: 'fact-mushroom-expert',
    text: {
      ru: 'Отличает съедобный гриб от ядовитого по запаху',
      sk: 'Jedlú hubu od jedovatej rozozná podľa vône',
      en: 'Can tell an edible mushroom from a poisonous one by smell',
    },
    tags: ['food'],
    art: 'A giant nose sniffing two mushrooms in a forest basket, one with a tiny skull on its cap and one with a happy smile.',
  },
  {
    id: 'fact-snores',
    text: {
      ru: 'Храпит так, что дрожат вентиляционные решётки',
      sk: 'Chrápe tak, že sa trasú vetracie mriežky',
      en: 'Snores loudly enough to rattle the air vents',
    },
    tags: ['chaos'],
    art: 'A sleeping lump under a blanket exhaling visible sawtooth sound waves that bend a ventilation grille off its screws.',
  },
  {
    id: 'fact-electrician',
    text: {
      ru: 'Проводку чувствует пальцами. Буквально: током било уже 14 раз',
      sk: 'Elektrinu cíti v prstoch. Doslova: prúdom to už zasiahlo 14-krát',
      en: 'Can feel wiring with their fingers. Literally: shocked 14 times so far',
    },
    tags: ['engineer'],
    art: 'An outstretched hand with frizzy standing hair above it, touching a bundle of wires and lightning zigzagging up the arm.',
  },
  {
    id: 'fact-ex-mayor',
    text: {
      ru: 'Четыре срока мэром посёлка, и все без конкурентов',
      sk: 'Štyri volebné obdobia na čele obce, všetky bez protikandidáta',
      en: 'Was a village mayor, re-elected four times unopposed',
    },
    tags: ['leader'],
    art: 'A ceremonial mayor\'s chain and sash draped over a lone ballot box, with a single empty podium facing an empty square.',
  },
  {
    id: 'fact-well-digger',
    text: {
      ru: 'На даче вырыто три колодца своими руками: знает, где искать воду',
      sk: 'Na chate vlastnoručne vykopané tri studne: vie, kde hľadať vodu',
      en: 'Dug three wells at the summer house and knows where to find water',
    },
    tags: ['water'],
    art: 'A garden with three stone wells in a row, a dowsing rod in a hand pointing at the fourth spot and a shovel stuck in the soil.',
  },
  {
    id: 'fact-pharmacist',
    text: {
      ru: 'Опыт работы фармацевтом: дозировки всех таблеток помнит наизусть',
      sk: 'Prax v lekárni: dávkovanie všetkých tabletiek vie naspamäť',
      en: 'Worked as a pharmacist and knows every pill dosage by heart',
    },
    tags: ['medic'],
    art: 'A mortar and pestle surrounded by an absurdly long paper scroll of pill dosages unrolling across the floor.',
  },
  {
    id: 'fact-pathological-liar',
    text: {
      ru: 'Врёт патологически. Возможно, и этот факт — враньё',
      sk: 'Klame patologicky. Možno aj tento fakt je výmysel',
      en: 'Pathological liar. This fact may be a lie too',
    },
    tags: ['chaos'],
    art: 'A wooden puppet-like figure with a nose so long it holds up a shelf, a bird perched on its tip.',
  },
  {
    id: 'fact-bank-robber',
    text: {
      ru: 'Ограбление банка в костюме зайца. Деньги так и не нашли',
      sk: 'Vykradnutie banky v kostýme zajaca. Peniaze sa nikdy nenašli',
      en: 'Robbed a bank in a bunny costume. The money was never found',
    },
    tags: ['criminal'],
    art: 'A discarded bunny costume head lying in front of an empty open bank vault, one carrot left on the floor.',
  },
  {
    id: 'fact-sniper',
    text: {
      ru: 'Попадает из рогатки в муху с двадцати метров',
      sk: 'Prakom trafí muchu na dvadsať metrov',
      en: 'Can hit a fly with a slingshot from twenty metres',
    },
    tags: ['defense'],
    art: 'A wooden slingshot stretched to the limit, a tiny fly with a bullseye ring around it far away at the end of a dotted line.',
  },
  {
    id: 'fact-stand-up',
    text: {
      ru: 'Опыт стендапа: умеет рассмешить даже на похоронах',
      sk: 'Skúsenosti so stand-upom: rozosmeje aj na pohrebe',
      en: 'Used to do stand-up and can get a laugh even at a funeral',
    },
    tags: ['morale'],
    art: 'A microphone on a stand facing a row of mourners in black, one of them laughing so hard that the flowers on the coffin shake.',
  },
  {
    id: 'fact-claustrophobia',
    text: {
      ru: 'Страдает клаустрофобией, но скрывает это',
      sk: 'Trpí klaustrofóbiou, ale tají to',
      en: 'Claustrophobic, but keeps it quiet',
    },
    tags: ['chaos'],
    art: 'A tiny cramped elevator packed with sweating figures, one pressing flat against the wall with a painted-on calm smile and bulging eyes.',
  },
  {
    id: 'fact-built-a-boat',
    text: {
      ru: 'Гараж хранит самодельные лодку, мотоцикл и, по слухам, вертолёт',
      sk: 'Garáž ukrýva domácu loďku, motorku a vraj aj vrtuľník',
      en: 'Built a boat, a motorbike and, rumour has it, a helicopter in the garage',
    },
    tags: ['engineer'],
    art: 'A garage opening onto a patchwork homemade rowboat on wheels, a motorbike with sails and a rotor blade poking from under a tarp.',
  },
  {
    id: 'fact-midwife-grandma',
    text: {
      ru: 'Детство рядом с бабушкой-акушеркой и однажды приём родов у соседки в лифте',
      sk: 'Detstvo pri babke pôrodnej asistentke a raz pôrod susedy vo výťahu',
      en: 'Raised by a midwife grandma; once delivered a neighbour\'s baby in a lift',
    },
    tags: ['medic'],
    art: 'An elevator with open doors, a stork wearing a hard hat and an old doctor\'s bag and a knitted baby blanket on the floor.',
  },
  {
    id: 'fact-allergic-everything',
    text: {
      ru: 'Аллергия на пыль, шерсть, орехи и, кажется, на людей',
      sk: 'Alergia na prach, srsť, orechy a asi aj na ľudí',
      en: 'Allergic to dust, fur, nuts and, apparently, people',
    },
    tags: [],
    art: 'A giant mid-sneeze handkerchief beside a dust bunny, a walnut and a tuft of fur, each wearing a tiny guilty expression.',
  },
  {
    id: 'fact-forger',
    text: {
      ru: 'Подделка дипломов в прошлом. Может, и собственного тоже',
      sk: 'Falšovanie diplomov v minulosti. Možno aj toho vlastného',
      en: 'Forged diplomas. Possibly including their own',
    },
    tags: ['criminal'],
    art: 'A rolled diploma with a ribbon being copied by a tiny printing press, a magnifying glass revealing smudged ink on the original.',
  },
  {
    id: 'fact-greenhouse',
    text: {
      ru: 'Помидоры на балконе девятого этажа круглый год, всё своими руками',
      sk: 'Paradajky na balkóne na deviatom poschodí celý rok, všetko vlastnoručne',
      en: 'Grew tomatoes year-round on a ninth-floor balcony',
    },
    tags: ['food'],
    art: 'A tall apartment block with a tiny balcony bursting with tomato vines climbing up to the roof and ripe tomatoes dangling.',
  },
  {
    id: 'fact-negotiator',
    text: {
      ru: 'Опыт переговоров с террористами. Один раз даже успешный',
      sk: 'Skúsenosti s vyjednávaním s teroristami. Raz dokonca úspešné',
      en: 'Was a hostage negotiator. Succeeded once, even',
    },
    tags: ['leader', 'defense'],
    art: 'An old rotary telephone and a megaphone on a table, with a single white flag stuck into a cup of cold coffee.',
  },
  {
    id: 'fact-talks-to-plants',
    text: {
      ru: 'Разговаривает с растениями. Растения, похоже, отвечают',
      sk: 'Rozpráva sa s rastlinami. Zdá sa, že odpovedajú',
      en: 'Talks to plants. The plants seem to answer',
    },
    tags: ['chaos', 'food'],
    art: 'A potted fern leaning toward a person-shaped silhouette with a speech bubble full of leaf-shaped replies.',
  },
  {
    id: 'fact-satellite-dish',
    text: {
      ru: 'Спутниковая антенна из дуршлага собрана своими руками и ловит японское ТВ',
      sk: 'Satelit zo sitka na cestoviny zložený vlastnoručne, chytá japonskú televíziu',
      en: 'Built a satellite dish from a colander and picked up Japanese TV',
    },
    tags: ['comms', 'engineer'],
    art: 'A metal colander mounted on a pole on a rooftop like a satellite dish, a small CRT television showing a smiling sushi roll.',
  },
  {
    id: 'fact-eats-at-night',
    text: {
      ru: 'По ночам тайком ест чужие запасы',
      sk: 'V noci potajomky je zásoby ostatných',
      en: 'Secretly eats other people\'s supplies at night',
    },
    tags: ['chaos'],
    art: 'A fridge door open in the dark, light spilling out across crumbs, a spoon and a tin can left on the floor.',
  },
  {
    id: 'fact-choir',
    text: {
      ru: 'Стаж в церковном хоре, голос как у ангела с похмелья',
      sk: 'Skúsenosť v kostolnom zbore, hlas ako anjel po flámovaní',
      en: 'Sang in a church choir; voice like a hungover angel',
    },
    tags: ['morale'],
    art: 'A tiny angel with a crooked halo, wings drooping and an ice pack on its head, clutching a hymnal.',
  },
  {
    id: 'fact-security-guard',
    text: {
      ru: 'Двадцать лет охраны склада и ни разу сна на посту',
      sk: 'Dvadsať rokov stráženia skladu a ani raz zaspatie v službe',
      en: 'Guarded a warehouse for twenty years and never once dozed off',
    },
    tags: ['defense'],
    art: 'A tall stack of warehouse crates, a flashlight, a thermos and an alert owl perched wide awake on top.',
  },
  {
    id: 'fact-bigamist',
    text: {
      ru: 'В браке одновременно в двух городах. Обе семьи не в курсе',
      sk: 'V manželstve naraz v dvoch mestách. Ani jedna rodina o tom nevie',
      en: 'Married in two cities at once. Neither family knows',
    },
    tags: ['criminal'],
    art: 'Two wedding rings on a string stretched between two different tiny cities, each with a house and a family photo frame.',
  },
  {
    id: 'fact-plumber',
    text: {
      ru: 'Знает трубы лучше, чем людей. И любит больше',
      sk: 'Rúry pozná lepšie ako ľudí. A má ich aj radšej',
      en: 'Understands pipes better than people. Likes them more, too',
    },
    tags: ['water', 'engineer'],
    art: 'A copper pipe elbow tenderly tucked into a baby blanket and cradled like an infant, a wrench lying beside it.',
  },
  {
    id: 'fact-quit-everything',
    text: {
      ru: 'Всё начатое брошено: курсы, спорт, три брака',
      sk: 'Všetko začaté opustené: kurzy, šport, tri manželstvá',
      en: 'Has quit everything they started: courses, sports, three marriages',
    },
    tags: [],
    art: 'A heap of abandoned things: a half-knitted scarf, a deflated football, a dusty textbook and three tarnished wedding rings.',
  },
]
