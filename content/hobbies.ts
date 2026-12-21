import type { Card } from './Card.ts'

export const hobbies: Card[] = [
  {
    id: 'hobby-balcony-gardening',
    text: {
      ru: 'Огород на балконе',
      sk: 'Zeleninová záhradka na balkóne',
      en: 'Growing vegetables on the balcony',
    },
    tags: ['food'],
    art: 'A tiny balcony crammed with tomato plants, cucumber vines and a watering can, towering over a rickety railing.',
  },
  {
    id: 'hobby-ham-radio',
    text: {
      ru: 'Радиолюбительство, позывной «Кефир»',
      sk: 'Rádioamatérstvo, volací znak „Kefír“',
      en: 'Ham radio, call sign “Kefir”',
    },
    tags: ['comms'],
    art: 'A cluttered radio set with a tall antenna, a headset and a jar of kefir sitting beside the dial.',
  },
  {
    id: 'hobby-karate',
    text: {
      ru: 'Карате, коричневый пояс',
      sk: 'Karate, hnedý pás',
      en: 'Karate, brown belt',
    },
    tags: ['defense'],
    art: 'A white martial-arts uniform with a brown belt, mid-kick, splintering a stack of wooden boards.',
  },
  {
    id: 'hobby-board-games',
    text: {
      ru: 'Настольные игры, с собой коробка на шесть часов',
      sk: 'Spoločenské hry, so sebou krabica na šesť hodín',
      en: 'Board games, brought a box that takes six hours to play',
    },
    tags: ['morale'],
    art: 'A teetering tower of huge board game boxes, with a tiny hourglass balanced on top.',
  },
  {
    id: 'hobby-home-brewing',
    text: {
      ru: 'Домашнее пивоварение',
      sk: 'Domáce varenie piva',
      en: 'Home brewing',
    },
    tags: ['food', 'chaos'],
    art: 'A bubbling bathtub-sized fermentation barrel with hoses, bottles and a foam overflow spilling across the floor.',
  },
  {
    id: 'hobby-ice-fishing',
    text: {
      ru: 'Зимняя рыбалка, может сидеть у лунки сутками',
      sk: 'Zimný rybolov, pri diere v ľade vydrží celý deň',
      en: 'Ice fishing, can sit by a hole in the ice all day',
    },
    tags: ['food'],
    art: 'A hooded figure on a stool beside a hole in the ice, a snowdrift piled on their shoulders and a single fish on the line.',
  },
  {
    id: 'hobby-mushroom-picking',
    text: {
      ru: 'Сбор грибов, ядовитые отличает (почти все)',
      sk: 'Zber húb, jedovaté rozozná (skoro všetky)',
      en: 'Mushroom picker, can spot the poisonous ones (most of them)',
    },
    tags: ['food', 'chaos'],
    art: 'A wicker basket of mushrooms with one suspiciously spotted red cap wearing a tiny warning ribbon.',
  },
  {
    id: 'hobby-archery',
    text: {
      ru: 'Стрельба из лука',
      sk: 'Lukostreľba',
      en: 'Archery',
    },
    tags: ['defense'],
    art: 'A bow drawn at a target with arrows clustered everywhere except the bullseye, one stuck in a tree.',
  },
  {
    id: 'hobby-first-aid',
    text: {
      ru: 'Курсы первой помощи, пройдены трижды',
      sk: 'Kurz prvej pomoci, absolvovaný trikrát',
      en: 'First aid courses, taken three times',
    },
    tags: ['medic'],
    art: 'A figure wrapped head to toe in bandages like a mummy, with three completion ribbons pinned on.',
  },
  {
    id: 'hobby-herbalism',
    text: {
      ru: 'Травничество, есть чай от всего',
      sk: 'Bylinkárstvo, má čaj na všetko',
      en: 'Herbalism, has a tea for everything',
    },
    tags: ['medic'],
    art: 'A steaming teapot surrounded by dozens of jars of dried herbs, each with a differently shaped teacup.',
  },
  {
    id: 'hobby-speed-knitting',
    text: {
      ru: 'Вязание носков на скорость',
      sk: 'Pletenie ponožiek na rýchlosť',
      en: 'Speed-knitting socks',
    },
    tags: ['craft'],
    art: 'Two knitting needles blurring in motion, a long chain of socks streaming off them across the floor.',
  },
  {
    id: 'hobby-woodcarving',
    text: {
      ru: 'Резьба по дереву: ложки, ложки и ещё раз ложки',
      sk: 'Rezbárstvo: lyžice, lyžice a zase lyžice',
      en: 'Woodcarving: spoons, spoons and more spoons',
    },
    tags: ['craft'],
    art: 'A workbench buried under a pile of freshly carved wooden spoons, a knife and curly shavings.',
  },
  {
    id: 'hobby-soldering',
    text: {
      ru: 'Паяет схемы из старых радиоприёмников',
      sk: 'Spájkuje obvody zo starých rádií',
      en: 'Solders circuits out of old radios',
    },
    tags: ['engineer', 'comms'],
    art: 'A soldering iron over a tangle of wires and an open old radio, with a thin trail of smoke.',
  },
  {
    id: 'hobby-motorbike-rebuild',
    text: {
      ru: 'Девятый год перебирает в гараже старый мотоцикл',
      sk: 'V garáži už deviaty rok skladá starú motorku',
      en: 'Ninth year of rebuilding an old motorbike in the garage',
    },
    tags: ['engineer'],
    art: 'A disassembled motorbike with parts hung on hooks in a garage, cobwebs on the saddle and nine tally marks on the wall.',
  },
  {
    id: 'hobby-wind-turbine',
    text: {
      ru: 'Ветряк на даче, собранный своими руками',
      sk: 'Na chate stojí svojpomocne postavená veterná turbína',
      en: 'Built a wind turbine at the summer cottage',
    },
    tags: ['power', 'engineer'],
    art: 'A homemade wind turbine made of mismatched blades on a pole beside a tiny cottage, spinning wildly.',
  },
  {
    id: 'hobby-dynamo-bike',
    text: {
      ru: 'Велотренажёр с динамо-машиной, заряжает телефон ногами',
      sk: 'Rotoped s dynamom, mobil si nabíja nohami',
      en: 'Exercise bike with a dynamo, charges the phone by pedalling',
    },
    tags: ['power'],
    art: 'A stationary exercise bike wired to a smartphone with a plugged-in cable and a glowing lightning bolt.',
  },
  {
    id: 'hobby-stargazing',
    text: {
      ru: 'Любительская астрономия с самодельным телескопом',
      sk: 'Amatérska astronómia s domácim ďalekohľadom',
      en: 'Amateur astronomy with a home-made telescope',
    },
    tags: ['science'],
    art: 'A big homemade telescope built from cardboard tubes and duct tape pointed at a starry sky.',
  },
  {
    id: 'hobby-kitchen-chemistry',
    text: {
      ru: 'Химические опыты на кухне, соседи жаловались',
      sk: 'Chemické pokusy v kuchyni, susedia sa sťažovali',
      en: 'Kitchen chemistry experiments, the neighbours complained',
    },
    tags: ['science', 'chaos'],
    art: 'A kitchen stove covered in bubbling flasks and coloured fumes, with a worried neighbour peeking through the window.',
  },
  {
    id: 'hobby-karaoke',
    text: {
      ru: 'Караоке, всегда выбирает самую длинную песню',
      sk: 'Karaoke, vždy si vyberie najdlhšiu pesničku',
      en: 'Karaoke, always picks the longest song',
    },
    tags: ['morale'],
    art: 'A microphone on a stand with an endlessly long scroll of song lyrics unrolling to the floor.',
  },
  {
    id: 'hobby-campfire-guitar',
    text: {
      ru: 'Гитара у костра, четыре аккорда на все случаи',
      sk: 'Gitara pri ohni, štyri akordy na všetky príležitosti',
      en: 'Campfire guitar, four chords for every occasion',
    },
    tags: ['morale'],
    art: 'A guitar leaning against a log by a crackling campfire, with exactly four strings glowing.',
  },
  {
    id: 'hobby-card-tricks',
    text: {
      ru: 'Карточные фокусы, иногда исчезают и чужие вещи',
      sk: 'Kúzla s kartami, občas zmiznú aj cudzie veci',
      en: 'Card tricks; sometimes other people\'s things disappear too',
    },
    tags: ['morale'],
    art: 'A hand fanning playing cards while a wristwatch, a spoon and a key quietly slip out of the sleeve.',
  },
  {
    id: 'hobby-hiking',
    text: {
      ru: 'Походы, разводит костёр одной спичкой',
      sk: 'Turistika, oheň zapáli jednou zápalkou',
      en: 'Hiking, can start a fire with a single match',
    },
    tags: ['craft'],
    art: 'A single match lighting a roaring campfire beside a backpack and a tent on a rocky trail.',
  },
  {
    id: 'hobby-water-filters',
    text: {
      ru: 'Мастерит фильтры для воды из бутылок и угля',
      sk: 'Vyrába filtre na vodu z fliaš a dreveného uhlia',
      en: 'Makes water filters out of bottles and charcoal',
    },
    tags: ['water', 'craft'],
    art: 'A cut plastic bottle filled with layers of sand and charcoal, dripping clear water into a cup.',
  },
  {
    id: 'hobby-rainwater',
    text: {
      ru: 'Собирает дождевую воду и ведёт таблицу осадков',
      sk: 'Zbiera dažďovú vodu a vedie si tabuľku zrážok',
      en: 'Collects rainwater and keeps a rainfall spreadsheet',
    },
    tags: ['water'],
    art: 'A row of buckets and pots under a rain cloud, with a long hand-drawn chart of raindrops pinned behind.',
  },
  {
    id: 'hobby-pickling',
    text: {
      ru: 'Консервирование: 200 банок огурцов в год',
      sk: 'Zaváranie: 200 pohárov uhoriek ročne',
      en: 'Pickling: 200 jars of cucumbers a year',
    },
    tags: ['food'],
    art: 'A towering shelf of glass jars packed with cucumbers, with a final jar being lifted onto the top.',
  },
  {
    id: 'hobby-sourdough',
    text: {
      ru: 'Выращивает закваску, у неё есть имя',
      sk: 'Pestuje kvások, ktorý má aj meno',
      en: 'Keeps a sourdough starter that has a name',
    },
    tags: ['food'],
    art: 'A jar of bubbling sourdough starter wearing a little knitted hat and a name tag on a string.',
  },
  {
    id: 'hobby-yoga',
    text: {
      ru: 'Йога, часами сидит в позе лотоса и молчит',
      sk: 'Joga, hodiny vydrží v lotosovom sede a mlčí',
      en: 'Yoga, can sit in lotus pose in silence for hours',
    },
    tags: ['morale'],
    art: 'A figure in lotus pose floating a few centimetres above a mat, with a cat sleeping on their knee.',
  },
  {
    id: 'hobby-chess',
    text: {
      ru: 'Шахматы, партия против себя и поражение',
      sk: 'Šach, partia proti sebe a prehra',
      en: 'Chess, plays against themself and loses',
    },
    tags: ['leader'],
    art: 'A chessboard with a lone figure on both sides, wearing a defeated slump and a tiny white flag.',
  },
  {
    id: 'hobby-football-captain',
    text: {
      ru: 'Капитанская повязка любительской футбольной команды',
      sk: 'Kapitánska páska amatérskeho futbalového tímu',
      en: 'Captain of an amateur football team',
    },
    tags: ['leader', 'morale'],
    art: 'A football with a captain\'s armband wrapped around it, resting on a muddy patch of grass.',
  },
  {
    id: 'hobby-airsoft',
    text: {
      ru: 'Страйкбол по выходным, камуфляж всегда с собой',
      sk: 'Airsoft cez víkendy, maskáče má vždy so sebou',
      en: 'Weekend airsoft, always has the camo on hand',
    },
    tags: ['defense'],
    art: 'A camouflage jacket and a toy rifle propped on a sandbag fortress made of cushions.',
  },
  {
    id: 'hobby-lockpicking',
    text: {
      ru: 'Вскрывает замки «чисто для спорта»',
      sk: 'Otvára zámky „len tak, športovo“',
      en: 'Lockpicking, “purely as a sport”',
    },
    tags: ['criminal', 'craft'],
    art: 'A huge old padlock held open by two thin lock picks, with a small trophy cup balanced on top.',
  },
  {
    id: 'hobby-cosplay',
    text: {
      ru: 'Косплей, рыцарские доспехи из пенки',
      sk: 'Cosplay, rytierske brnenie z penovky',
      en: 'Cosplay, knight armour made of foam',
    },
    tags: ['craft', 'chaos'],
    art: 'A suit of knight armour made from bright foam panels, with a plush sword and a crooked helmet.',
  },
  {
    id: 'hobby-podcast',
    text: {
      ru: 'Ведёт подкаст, 12 слушателей',
      sk: 'Robí podcast, má 12 poslucháčov',
      en: 'Hosts a podcast with 12 listeners',
    },
    tags: ['comms'],
    art: 'A microphone with a pop filter facing twelve tiny empty chairs arranged in rows.',
  },
  {
    id: 'hobby-morse-code',
    text: {
      ru: 'Учит азбуку Морзе, перестукивается с соседями через батарею',
      sk: 'Učí sa morzeovku, so susedmi si ťuká cez radiátor',
      en: 'Learning Morse code, taps messages to the neighbours through the radiator',
    },
    tags: ['comms'],
    art: 'A radiator with a spoon tapping on it, and a little wall of dots and dashes echoing outward.',
  },
  {
    id: 'hobby-tiktok-dances',
    text: {
      ru: 'Танцы для TikTok',
      sk: 'Tance na TikTok',
      en: 'TikTok dances',
    },
    tags: ['chaos'],
    art: 'A phone propped on a tripod filming a faceless figure striking a wild dance pose with ribbons flying.',
  },
  {
    id: 'hobby-taxidermy',
    text: {
      ru: 'Таксидермия, с собой чучело хорька',
      sk: 'Preparovanie zvierat, so sebou vypchatá fretka',
      en: 'Taxidermy, brought along a stuffed ferret',
    },
    tags: ['chaos'],
    art: 'A stuffed ferret with glass eyes sitting upright on a suitcase, posed like a tiny gentleman.',
  },
  {
    id: 'hobby-conspiracy-theories',
    text: {
      ru: 'Теории заговора, говорит, что всё это было предсказано заранее',
      sk: 'Konšpiračné teórie, vraj to všetko bolo predpovedané',
      en: 'Conspiracy theories, claims to have predicted all of this',
    },
    tags: ['chaos'],
    art: 'A wall covered in newspaper clippings joined by a tangle of red string, with a magnifying glass in the middle.',
  },
  {
    id: 'hobby-tarot',
    text: {
      ru: 'Гадание на таро, расклад на выживание уже сделан',
      sk: 'Veštenie z tarotu, výklad na prežitie je už hotový',
      en: 'Tarot reading, the survival spread is already done',
    },
    tags: ['chaos'],
    art: 'A fan of tarot cards laid out on a table around a candle and a tiny bunker model.',
  },
  {
    id: 'hobby-poetry',
    text: {
      ru: 'Пишет стихи и читает их вслух без предупреждения',
      sk: 'Píše básne a číta ich nahlas bez varovania',
      en: 'Writes poetry and reads it aloud without warning',
    },
    tags: ['morale', 'chaos'],
    art: 'A scroll of verse unrolling from a lectern while a megaphone amplifies it toward a row of covered ears.',
  },
  {
    id: 'hobby-crosswords',
    text: {
      ru: 'Кроссворды, знает все реки Африки из пяти букв',
      sk: 'Krížovky, pozná všetky päťpísmenové africké rieky',
      en: 'Crosswords, knows every five-letter river in Africa',
    },
    tags: [],
    art: 'A giant crossword grid with a map of Africa and a winding river weaving through the squares.',
  },
]
