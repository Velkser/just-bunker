import type { Card } from './Card.ts'

export const facts: Card[] = [
  {
    id: 'fact-field-medic',
    text: {
      ru: 'Два года был полевым санитаром и до сих пор не боится крови',
      sk: 'Dva roky bol poľným zdravotníkom a krvi sa dodnes nebojí',
      en: 'Spent two years as a field medic and still isn\'t scared of blood',
    },
    tags: ['medic'],
  },
  {
    id: 'fact-fraud',
    text: {
      ru: 'Отсидел 3 года за мошенничество с несуществующими санаториями',
      sk: 'Odsedel si 3 roky za podvod s neexistujúcimi kúpeľmi',
      en: 'Served 3 years for selling holidays at spas that never existed',
    },
    tags: ['criminal'],
  },
  {
    id: 'fact-cant-swim',
    text: {
      ru: 'Не умеет плавать и боится даже глубоких луж',
      sk: 'Nevie plávať a bojí sa aj hlbokých mlák',
      en: 'Can\'t swim and is afraid of deep puddles',
    },
    tags: [],
  },
  {
    id: 'fact-sand-filter',
    text: {
      ru: 'Умеет собрать фильтр для воды из песка, угля и пластиковой бутылки',
      sk: 'Vie zostrojiť filter na vodu z piesku, uhlia a plastovej fľaše',
      en: 'Can build a water filter out of sand, charcoal and a plastic bottle',
    },
    tags: ['water'],
  },
  {
    id: 'fact-arsonist',
    text: {
      ru: 'В юности поджёг школу. Говорит, что случайно. Дважды',
      sk: 'V mladosti podpálil školu. Vraj omylom. Dvakrát',
      en: 'Set fire to a school as a teen. Says it was an accident. Twice',
    },
    tags: ['criminal', 'chaos'],
  },
  {
    id: 'fact-fixed-reactor',
    text: {
      ru: 'Однажды починил трансформаторную будку жвачкой и скрепкой',
      sk: 'Raz opravil trafostanicu žuvačkou a kancelárskou sponkou',
      en: 'Once fixed a transformer box with chewing gum and a paperclip',
    },
    tags: ['engineer'],
  },
  {
    id: 'fact-smuggler',
    text: {
      ru: 'Десять лет возил через границу сигареты в арбузах',
      sk: 'Desať rokov pašoval cez hranicu cigarety v melónoch',
      en: 'Smuggled cigarettes across the border inside watermelons for ten years',
    },
    tags: ['criminal'],
  },
  {
    id: 'fact-hacker',
    text: {
      ru: 'Взломал сайт налоговой ради шутки. Его до сих пор ищут',
      sk: 'Pre srandu hackol web daňového úradu. Dodnes ho hľadajú',
      en: 'Hacked the tax office website for a laugh. Still wanted',
    },
    tags: ['criminal', 'comms'],
  },
  {
    id: 'fact-cult-leader',
    text: {
      ru: 'Основал небольшую секту поклонников квашеной капусты',
      sk: 'Založil malú sektu uctievačov kyslej kapusty',
      en: 'Founded a small cult that worships sauerkraut',
    },
    tags: ['leader', 'chaos'],
  },
  {
    id: 'fact-army-cook',
    text: {
      ru: 'Служил поваром в армии: накормит сотню людей из ведра крупы',
      sk: 'Na vojenčine bol kuchár: z vedra krúp nakŕmi stovku ľudí',
      en: 'Was an army cook: can feed a hundred people from a bucket of grain',
    },
    tags: ['food'],
  },
  {
    id: 'fact-radio-ham',
    text: {
      ru: 'Знает азбуку Морзе и простукивает её во сне',
      sk: 'Ovláda Morseovku a vyťukáva ju aj v spánku',
      en: 'Knows Morse code and taps it out in their sleep',
    },
    tags: ['comms'],
  },
  {
    id: 'fact-sleepwalker',
    text: {
      ru: 'Лунатик. Ночью открывает двери. Любые',
      sk: 'Námesačník. V noci otvára dvere. Akékoľvek',
      en: 'Sleepwalks. Opens doors at night. Any doors',
    },
    tags: ['chaos'],
  },
  {
    id: 'fact-boxing-champion',
    text: {
      ru: 'Чемпион области по боксу среди ветеранов',
      sk: 'Krajský majster v boxe v kategórii veteránov',
      en: 'Regional veterans\' boxing champion',
    },
    tags: ['defense'],
  },
  {
    id: 'fact-camp-counselor',
    text: {
      ru: 'Двенадцать лет был вожатым в лагере: умеет успокоить толпу и спеть у костра',
      sk: 'Dvanásť rokov robil vedúceho v tábore: upokojí dav a zaspieva pri ohni',
      en: 'Twelve years as a summer camp counsellor: calms crowds, sings by the fire',
    },
    tags: ['morale', 'leader'],
  },
  {
    id: 'fact-afraid-dark',
    text: {
      ru: 'Панически боится темноты и спит только с ночником',
      sk: 'Panicky sa bojí tmy a spí iba s nočnou lampičkou',
      en: 'Terrified of the dark and only sleeps with a night light',
    },
    tags: [],
  },
  {
    id: 'fact-mushroom-expert',
    text: {
      ru: 'Отличает съедобный гриб от ядовитого по запаху',
      sk: 'Jedlú hubu od jedovatej rozozná podľa vône',
      en: 'Can tell an edible mushroom from a poisonous one by smell',
    },
    tags: ['food'],
  },
  {
    id: 'fact-snores',
    text: {
      ru: 'Храпит так, что дрожат вентиляционные решётки',
      sk: 'Chrápe tak, že sa trasú vetracie mriežky',
      en: 'Snores loudly enough to rattle the air vents',
    },
    tags: ['chaos'],
  },
  {
    id: 'fact-electrician',
    text: {
      ru: 'Проводку чувствует пальцами. Буквально — его било током 14 раз',
      sk: 'Elektrinu cíti v prstoch. Doslova, kopla ho už 14-krát',
      en: 'Can feel wiring with their fingers. Literally: shocked 14 times so far',
    },
    tags: ['engineer'],
  },
  {
    id: 'fact-ex-mayor',
    text: {
      ru: 'Был мэром посёлка и переизбирался четыре раза без конкурентов',
      sk: 'Bol starostom obce a štyrikrát ho zvolili bez protikandidáta',
      en: 'Was a village mayor, re-elected four times unopposed',
    },
    tags: ['leader'],
  },
  {
    id: 'fact-well-digger',
    text: {
      ru: 'Выкопал три колодца на даче и знает, где искать воду',
      sk: 'Na chate vykopal tri studne a vie, kde hľadať vodu',
      en: 'Dug three wells at the summer house and knows where to find water',
    },
    tags: ['water'],
  },
  {
    id: 'fact-pharmacist',
    text: {
      ru: 'Работал фармацевтом и помнит дозировки всех таблеток наизусть',
      sk: 'Robil lekárnika a dávkovanie všetkých tabletiek vie naspamäť',
      en: 'Worked as a pharmacist and knows every pill dosage by heart',
    },
    tags: ['medic'],
  },
  {
    id: 'fact-pathological-liar',
    text: {
      ru: 'Патологический лжец. Возможно, и этот факт — враньё',
      sk: 'Patologický klamár. Možno aj tento fakt je výmysel',
      en: 'Pathological liar. This fact may be a lie too',
    },
    tags: ['chaos'],
  },
  {
    id: 'fact-bank-robber',
    text: {
      ru: 'Ограбил банк в костюме зайца. Деньги так и не нашли',
      sk: 'Vykradol banku v kostýme zajaca. Peniaze sa nikdy nenašli',
      en: 'Robbed a bank in a bunny costume. The money was never found',
    },
    tags: ['criminal'],
  },
  {
    id: 'fact-sniper',
    text: {
      ru: 'Попадает из рогатки в муху с двадцати метров',
      sk: 'Prakom trafí muchu na dvadsať metrov',
      en: 'Can hit a fly with a slingshot from twenty metres',
    },
    tags: ['defense'],
  },
  {
    id: 'fact-stand-up',
    text: {
      ru: 'Выступал со стендапом и умеет рассмешить даже на похоронах',
      sk: 'Robil stand-up a rozosmeje aj na pohrebe',
      en: 'Used to do stand-up and can get a laugh even at a funeral',
    },
    tags: ['morale'],
  },
  {
    id: 'fact-claustrophobia',
    text: {
      ru: 'Страдает клаустрофобией, но скрывает это',
      sk: 'Trpí klaustrofóbiou, ale tají to',
      en: 'Claustrophobic, but keeps it quiet',
    },
    tags: ['chaos'],
  },
  {
    id: 'fact-built-a-boat',
    text: {
      ru: 'Собрал в гараже лодку, мотоцикл и, по слухам, вертолёт',
      sk: 'V garáži postavil loďku, motorku a vraj aj vrtuľník',
      en: 'Built a boat, a motorbike and, rumour has it, a helicopter in the garage',
    },
    tags: ['engineer'],
  },
  {
    id: 'fact-midwife-grandma',
    text: {
      ru: 'Вырос с бабушкой-акушеркой и принимал роды у соседки в лифте',
      sk: 'Vyrastal s babkou pôrodníčkou a raz odrodil susedu vo výťahu',
      en: 'Raised by a midwife grandma; once delivered a neighbour\'s baby in a lift',
    },
    tags: ['medic'],
  },
  {
    id: 'fact-allergic-everything',
    text: {
      ru: 'Аллергия на пыль, шерсть, орехи и, кажется, на людей',
      sk: 'Alergia na prach, srsť, orechy a asi aj na ľudí',
      en: 'Allergic to dust, fur, nuts and, apparently, people',
    },
    tags: [],
  },
  {
    id: 'fact-forger',
    text: {
      ru: 'Подделывал дипломы. Может, и свой тоже',
      sk: 'Falšoval diplomy. Možno aj ten svoj',
      en: 'Forged diplomas. Possibly including their own',
    },
    tags: ['criminal'],
  },
  {
    id: 'fact-greenhouse',
    text: {
      ru: 'Выращивал помидоры на балконе девятого этажа круглый год',
      sk: 'Celý rok pestoval paradajky na balkóne na deviatom poschodí',
      en: 'Grew tomatoes year-round on a ninth-floor balcony',
    },
    tags: ['food'],
  },
  {
    id: 'fact-negotiator',
    text: {
      ru: 'Работал переговорщиком с террористами. Один раз даже успешно',
      sk: 'Robil vyjednávača s teroristami. Raz dokonca úspešne',
      en: 'Was a hostage negotiator. Succeeded once, even',
    },
    tags: ['leader', 'defense'],
  },
  {
    id: 'fact-talks-to-plants',
    text: {
      ru: 'Разговаривает с растениями. Растения, похоже, отвечают',
      sk: 'Rozpráva sa s rastlinami. Zdá sa, že odpovedajú',
      en: 'Talks to plants. The plants seem to answer',
    },
    tags: ['chaos', 'food'],
  },
  {
    id: 'fact-satellite-dish',
    text: {
      ru: 'Собрал спутниковую антенну из дуршлага и ловил японское ТВ',
      sk: 'Zo sitka na cestoviny zložil satelit a chytal japonskú televíziu',
      en: 'Built a satellite dish from a colander and picked up Japanese TV',
    },
    tags: ['comms', 'engineer'],
  },
  {
    id: 'fact-eats-at-night',
    text: {
      ru: 'По ночам тайком ест чужие запасы',
      sk: 'V noci potajomky je zásoby ostatných',
      en: 'Secretly eats other people\'s supplies at night',
    },
    tags: ['chaos'],
  },
  {
    id: 'fact-choir',
    text: {
      ru: 'Пел в церковном хоре, голос — как у ангела с похмелья',
      sk: 'Spieval v kostolnom zbore, hlas má ako anjel po flámovaní',
      en: 'Sang in a church choir; voice like a hungover angel',
    },
    tags: ['morale'],
  },
  {
    id: 'fact-security-guard',
    text: {
      ru: 'Двадцать лет охранял склад и ни разу не уснул на посту',
      sk: 'Dvadsať rokov strážil sklad a ani raz nezaspal',
      en: 'Guarded a warehouse for twenty years and never once dozed off',
    },
    tags: ['defense'],
  },
  {
    id: 'fact-bigamist',
    text: {
      ru: 'Женат одновременно в двух городах. Обе семьи не в курсе',
      sk: 'Je ženatý naraz v dvoch mestách. Ani jedna rodina o tom nevie',
      en: 'Married in two cities at once. Neither family knows',
    },
    tags: ['criminal'],
  },
  {
    id: 'fact-plumber',
    text: {
      ru: 'Знает трубы лучше, чем людей. И любит больше',
      sk: 'Rúry pozná lepšie ako ľudí. A má ich aj radšej',
      en: 'Understands pipes better than people. Likes them more, too',
    },
    tags: ['water', 'engineer'],
  },
  {
    id: 'fact-quit-everything',
    text: {
      ru: 'Бросал всё, что начинал: курсы, спорт, три брака',
      sk: 'Vzdal všetko, čo začal: kurzy, šport, tri manželstvá',
      en: 'Has quit everything they started: courses, sports, three marriages',
    },
    tags: [],
  },
]
