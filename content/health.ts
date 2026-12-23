import type { Card } from './Card.ts'

export const health: Card[] = [
  {
    id: 'health-textbook',
    text: {
      ru: 'Идеальное здоровье, анализы хоть в рамку вешай',
      sk: 'Dokonalé zdravie, výsledky krvi by sa dali zarámovať',
      en: 'Perfectly healthy, blood tests worth framing',
    },
    tags: ['healthy'],
    art: 'A framed blood-test sheet hanging on a wall, with a tiny glowing halo above the frame.',
  },
  {
    id: 'health-marathoner',
    text: {
      ru: 'Здоровье как у быка, за плечами десять марафонов',
      sk: 'Zdravie ako z reklamy, za sebou desať maratónov',
      en: 'Fit as a fiddle, has run ten marathons',
    },
    tags: ['healthy'],
    art: 'A tall stack of worn-out running shoes with ten finish ribbons draped over them.',
  },
  {
    id: 'health-iron-immunity',
    text: {
      ru: 'Железный иммунитет, последняя простуда была ещё в школе',
      sk: 'Železná imunita, posledná nádcha bola ešte na základnej škole',
      en: 'Iron immune system, last cold was back in primary school',
    },
    tags: ['healthy'],
    art: 'A cold virus knocking on a riveted iron shield and bouncing off, bent.',
  },
  {
    id: 'health-fully-vaccinated',
    text: {
      ru: 'Никаких болячек, прививки от всего, включая скуку',
      sk: 'Žiadne neduhy, očkovanie proti všetkému vrátane nudy',
      en: 'Not a thing wrong, vaccinated against everything including boredom',
    },
    tags: ['healthy'],
    art: 'A bandaged upper arm covered in rows of adhesive plasters, with a bored yawning clock beside it.',
  },
  {
    id: 'health-cat-allergy',
    text: {
      ru: 'Аллергия на кошек (в бункере живёт кот)',
      sk: 'Alergia na mačky (v bunkri žije kocúr)',
      en: 'Allergic to cats (the bunker has a cat)',
    },
    tags: ['sick'],
    art: 'A faceless figure in a gas mask sneezing at a smug cat sitting on a bunker bed.',
  },
  {
    id: 'health-insomnia',
    text: {
      ru: 'Бессонница: бодрствует по 20 часов и всё комментирует',
      sk: 'Nespavosť: je hore 20 hodín denne a všetko komentuje',
      en: 'Insomnia: awake 20 hours a day, narrating everything',
    },
    tags: ['sick'],
    art: 'A wide-awake silhouette with propped-open eyelids and a pile of empty coffee cups beside a clock.',
  },
  {
    id: 'health-sleepwalking',
    text: {
      ru: 'Лунатизм, по ночам ходит строго в сторону запасов еды',
      sk: 'Námesačnosť, v noci chodí vždy smerom k zásobám jedla',
      en: 'Sleepwalking, always heads straight for the food supplies',
    },
    tags: ['sick', 'chaos'],
    art: 'A sleepwalking silhouette in a nightcap, arms outstretched, tiptoeing toward a shelf of canned food.',
  },
  {
    id: 'health-asthma',
    text: {
      ru: 'Астма, ингалятора хватит месяца на два',
      sk: 'Astma, inhalátor vydrží asi dva mesiace',
      en: 'Asthma, the inhaler will last about two months',
    },
    tags: ['sick'],
    art: 'A single inhaler with a tiny countdown of puffs drawn as little cloud wisps.',
  },
  {
    id: 'health-kleptomania',
    text: {
      ru: 'Клептомания, чья-то ложка уже загадочно пропала',
      sk: 'Kleptománia, niečia lyžička už záhadne zmizla',
      en: 'Kleptomania, someone\'s spoon has already mysteriously vanished',
    },
    tags: ['sick'],
    art: 'A hand slipping a spoon into a sleeve while a row of other spoons watches.',
  },
  {
    id: 'health-claustrophobia',
    text: {
      ru: 'Лёгкая клаустрофобия — пока дверь открыта',
      sk: 'Mierna klaustrofóbia — kým sú dvere otvorené',
      en: 'Mild claustrophobia — as long as the door stays open',
    },
    tags: ['sick'],
    art: 'A figure standing frozen in a small bunker doorway, one foot out, with the heavy door propped open.',
  },
  {
    id: 'health-snoring',
    text: {
      ru: 'Храп на уровне перфоратора',
      sk: 'Chrápanie na úrovni zbíjačky',
      en: 'Snores at jackhammer volume',
    },
    tags: ['sick', 'chaos'],
    art: 'A sleeping silhouette on a cot with a jackhammer-shaped sound wave cracking the concrete ceiling.',
  },
  {
    id: 'health-lactose-intolerance',
    text: {
      ru: 'Непереносимость лактозы, а в запасах одна сгущёнка',
      sk: 'Laktózová intolerancia, a v zásobách je len kondenzované mlieko',
      en: 'Lactose intolerant, and the stores are nothing but condensed milk',
    },
    tags: ['sick'],
    art: 'A pyramid of condensed milk cans with a nervous cartoon stomach hiding behind it.',
  },
  {
    id: 'health-hay-fever',
    text: {
      ru: 'Сенная лихорадка, чихает даже на гербарий',
      sk: 'Senná nádcha, kýcha aj na herbár',
      en: 'Hay fever, sneezes even at a pressed-flower album',
    },
    tags: ['sick'],
    art: 'A sneezing silhouette blowing petals off a pressed-flower album.',
  },
  {
    id: 'health-bad-back',
    text: {
      ru: 'Сорванная спина, нельзя поднимать ничего тяжелее чайника',
      sk: 'Zničený chrbát, nesmie dvíhať nič ťažšie než kanvicu',
      en: 'Bad back, can\'t lift anything heavier than a kettle',
    },
    tags: ['sick'],
    art: 'A bent spine drawn as a crooked tree trunk, a kettle dangling heavily from a branch.',
  },
  {
    id: 'health-diabetes',
    text: {
      ru: 'Диабет первого типа, инсулина на три месяца',
      sk: 'Cukrovka 1. typu, inzulín na tri mesiace',
      en: 'Type 1 diabetes, insulin for three months',
    },
    tags: ['sick'],
    art: 'A row of insulin vials lined up in a cool box, three calendar months drawn as three tiny moons.',
  },
  {
    id: 'health-hypochondria',
    text: {
      ru: 'Ипохондрия, в списке собственных диагнозов уже 14 пунктов',
      sk: 'Hypochondria, zoznam vlastných diagnóz má už 14 položiek',
      en: 'Hypochondria, the self-diagnosis list is up to 14 items',
    },
    tags: ['sick', 'chaos'],
    art: 'A thermometer, stethoscope and a long scroll of self-diagnoses unrolling across the floor.',
  },
  {
    id: 'health-motion-sickness',
    text: {
      ru: 'Укачивает даже на офисном кресле',
      sk: 'Kinetóza, nevoľno je aj na otáčacej stoličke',
      en: 'Motion sickness, even an office chair is too much',
    },
    tags: ['sick'],
    art: 'A green-tinged silhouette clutching the armrests of a spinning office chair.',
  },
  {
    id: 'health-broken-leg',
    text: {
      ru: 'Нога в гипсе — сломана на лестнице в бункер',
      sk: 'Noha v sadre — zlomená na schodoch do bunkra',
      en: 'Leg in a cast — broken on the bunker stairs',
    },
    tags: ['sick'],
    art: 'A leg in a plaster cast tangled at the foot of a steep bunker staircase.',
  },
  {
    id: 'health-migraine',
    text: {
      ru: 'Мигрени, особенно от громких споров',
      sk: 'Migrény, hlavne z hlasných hádok',
      en: 'Migraines, especially from loud arguments',
    },
    tags: ['sick'],
    art: 'A head with a lightning bolt drilled through it between two shouting speech bubbles without words.',
  },
  {
    id: 'health-flu',
    text: {
      ru: 'Грипп, температура 38,5, и лезет всех обнимать',
      sk: 'Chrípka, 38,5 °C a lezie všetkých objímať',
      en: 'Flu, 38.5 °C and trying to hug everyone',
    },
    tags: ['sick', 'chaos'],
    art: 'A feverish silhouette wrapped in a blanket with a thermometer in the mouth, arms wide to hug.',
  },
  {
    id: 'health-sugar-addiction',
    text: {
      ru: 'Сахарная зависимость, без шоколада звереет',
      sk: 'Závislosť od cukru, bez čokolády sa mení na šelmu',
      en: 'Sugar addiction, turns feral without chocolate',
    },
    tags: ['sick'],
    art: 'A wild snarling beast in a pile of chocolate wrappers, clutching a giant chocolate bar.',
  },
  {
    id: 'health-fear-of-dark',
    text: {
      ru: 'Боязнь темноты, спит только при свете',
      sk: 'Strach z tmy, spí len pri svetle',
      en: 'Afraid of the dark, sleeps with the light on',
    },
    tags: ['sick'],
    art: 'A small bed with a bare lamp shining bright above it and shadows lurking in the corners.',
  },
  {
    id: 'health-peanut-allergy',
    text: {
      ru: 'Аллергия на арахис, а у всех в рюкзаках арахисовые батончики',
      sk: 'Alergia na arašidy, a všetci majú v batohu arašidové tyčinky',
      en: 'Peanut allergy, and everyone\'s backpack is full of peanut bars',
    },
    tags: ['sick'],
    art: 'A backpack overflowing with peanut bars and one swollen red hand reaching out.',
  },
  {
    id: 'health-short-sighted',
    text: {
      ru: 'Близорукость −7, очки в единственном экземпляре',
      sk: 'Krátkozrakosť −7, okuliare iba jedny',
      en: 'Short-sighted at −7, only one pair of glasses',
    },
    tags: ['sick'],
    art: 'A single pair of thick-lensed round glasses resting on a map, magnifying one tiny ant.',
  },
  {
    id: 'health-hiccups',
    text: {
      ru: 'Хроническая икота, уже третий год',
      sk: 'Chronické štikútanie, už tretí rok',
      en: 'Chronic hiccups, going on three years',
    },
    tags: ['sick'],
    art: 'A silhouette with a hiccup bubble popping upward, a calendar with three torn-off years behind.',
  },
  {
    id: 'health-sleep-talking',
    text: {
      ru: 'Разговаривает во сне и выбалтывает чужие секреты',
      sk: 'Rozpráva zo sna a vyzradí cudzie tajomstvá',
      en: 'Talks in their sleep and spills other people\'s secrets',
    },
    tags: ['sick', 'chaos'],
    art: 'A sleeping silhouette with a huge speech bubble leaking out little padlocks and keys.',
  },
  {
    id: 'health-high-blood-pressure',
    text: {
      ru: 'Гипертония, давление подскакивает на каждом голосовании',
      sk: 'Vysoký tlak, vyskočí pri každom hlasovaní',
      en: 'High blood pressure, spikes at every vote',
    },
    tags: ['sick'],
    art: 'A blood-pressure gauge with its needle bursting through the glass, next to a ballot box.',
  },
  {
    id: 'health-dust-allergy',
    text: {
      ru: 'Аллергия на пыль, а бункер не убирали с 1987 года',
      sk: 'Alergia na prach, a bunker od roku 1987 nikto neupratoval',
      en: 'Dust allergy, and nobody has cleaned the bunker since 1987',
    },
    tags: ['sick'],
    art: 'A bunker shelf covered in thick dust with a sneezing nose-shaped cloud rising from it.',
  },
  {
    id: 'health-wisdom-tooth',
    text: {
      ru: 'Ноет зуб мудрости, стоматолога пока не видно',
      sk: 'Bolí zub múdrosti, zubára zatiaľ nikde nevidno',
      en: 'Aching wisdom tooth, no dentist in sight',
    },
    tags: ['sick'],
    art: 'A huge aching tooth with a little hammer banging inside and a distant empty dentist chair.',
  },
  {
    id: 'health-germophobia',
    text: {
      ru: 'Боязнь микробов: моет руки после каждого рукопожатия. И до него тоже.',
      sk: 'Strach z baktérií: umýva si ruky po každom podaní ruky. Aj pred ním.',
      en: 'Germophobia: washes hands after every handshake. And before it, too.',
    },
    tags: ['sick'],
    art: 'A pair of hands scrubbed in soap foam, with a soap bar worn down to a sliver.',
  },
]
