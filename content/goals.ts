import type { GoalCard } from './Card.ts'

/** Each goal is met in roughly 30-50% of simulated games (see decks.test.ts). */
export const goals: GoalCard[] = [
  {
    id: 'goal-healthy',
    text: {
      ru: 'Ипохондрия не отпускает. Цель: среди выживших есть хотя бы один действительно здоровый человек.',
      sk: 'Hypochondria nepustí. Cieľ: medzi preživšími je aspoň jeden skutočne zdravý človek.',
      en: 'Hypochondria never lets go. Goal: at least one survivor is truly healthy.',
    },
    check: { kind: 'survivorHasTag', tag: 'healthy' },
    art: 'A nervous figure holding a thermometer up to a smiling potted plant with a stethoscope pressed to its leaves.',
  },
  {
    id: 'goal-no-water',
    text: {
      ru: 'Вы страдаете водобоязнью. Цель: среди выживших нет того, кто добывает воду.',
      sk: 'Trpíte strachom z vody. Cieľ: medzi preživšími nie je nik, kto zháňa vodu.',
      en: 'You are afraid of water. Goal: no survivor brings water.',
    },
    check: { kind: 'noSurvivorHasTag', tag: 'water' },
    art: 'A figure clinging to a ceiling pipe above a puddle while a leaky bucket drips beneath.'
  },
  {
    id: 'goal-no-power',
    text: {
      ru: 'Вы боитесь розеток и всего, что гудит. Цель: среди выживших нет того, кто даёт энергию.',
      sk: 'Bojíte sa zásuviek a všetkého, čo bzučí. Cieľ: medzi preživšími nie je nik, kto dáva energiu.',
      en: 'You are afraid of sockets and anything that hums. Goal: no survivor brings power.',
    },
    check: { kind: 'noSurvivorHasTag', tag: 'power' },
    art: 'A wary figure holding a wooden stick toward a wall socket that has big startled eyes-less holes and a lightning spark.',
  },
  {
    id: 'goal-no-leader',
    text: {
      ru: 'Командовать должны вы сами, а не кто-то другой. Цель: среди выживших нет лидера.',
      sk: 'Velieť máte vy a nikto iný. Cieľ: medzi preživšími nie je žiadny líder.',
      en: 'You do the bossing around here. Goal: no survivor is a leader.',
    },
    check: { kind: 'noSurvivorHasTag', tag: 'leader' },
    art: 'A small figure wearing an oversized paper crown sitting alone on a throne made of stacked cardboard boxes.',
  },
  {
    id: 'goal-no-criminals',
    text: {
      ru: 'За плечами годы службы в участке и привычка пересчитывать ложки. Цель: среди выживших нет преступника.',
      sk: 'Roky na policajnej stanici a zvyk počítať lyžičky. Cieľ: medzi preživšími nie je žiadny zločinec.',
      en: 'Years at a police station and a habit of counting spoons. Goal: no survivor is a criminal.',
    },
    check: { kind: 'noSurvivorHasTag', tag: 'criminal' },
    art: 'A figure counting spoons laid out in neat rows on a table, magnifying glass in hand.',
  },
  {
    id: 'goal-exile-criminal',
    text: {
      ru: 'Когда-то вас обокрали, и вы ничего не забыли. Цель: изгнан хотя бы один преступник.',
      sk: 'Kedysi vás okradli a nič ste nezabudli. Cieľ: vyhostený je aspoň jeden zločinec.',
      en: 'You were robbed once and you remember everything. Goal: at least one criminal is exiled.',
    },
    check: { kind: 'exiledHasTag', tag: 'criminal' },
    art: 'A striped-sack burglar tiptoeing out through a bunker door carrying a spoon and a candlestick.',
  },
  {
    id: 'goal-exile-power',
    text: {
      ru: 'Генераторы гудят, а голова болит. Цель: изгнан тот, кто даёт энергию.',
      sk: 'Generátory hučia a hlava bolí. Cieľ: vyhostený je niekto, kto dáva energiu.',
      en: 'The generators drone on and your head aches. Goal: someone who brings power is exiled.',
    },
    check: { kind: 'exiledHasTag', tag: 'power' },
    art: 'A figure with hands over ears next to a chunky humming generator with wavy sound lines.',
  },
  {
    id: 'goal-exile-healthy',
    text: {
      ru: 'Чужое крепкое здоровье вызывает у вас лёгкое раздражение. Цель: изгнан здоровяк.',
      sk: 'Cudzie pevné zdravie vás mierne dráždi. Cieľ: vyhostený je niekto zdravý ako buk.',
      en: 'Other people\'s robust health slightly irritates you. Goal: a picture of health is exiled.',
    },
    check: { kind: 'exiledHasTag', tag: 'healthy' },
    art: 'A beaming muscular figure flexing, being politely shown the door by a coughing figure wrapped in a scarf.',
  },
  {
    id: 'goal-fertile-pair',
    text: {
      ru: 'Мечта о крестинах не даёт спать. Цель: среди выживших есть фертильные мужчина и женщина.',
      sk: 'Sen o krstinách vás nenechá spať. Cieľ: medzi preživšími sú plodný muž a plodná žena.',
      en: 'The dream of a christening keeps you up at night. Goal: the survivors include a fertile man and a fertile woman.',
    },
    check: { kind: 'fertilePair' },
    art: 'An empty wooden cradle tied with a ribbon, decorated with paper garlands and a rattle.',
  },
  {
    id: 'goal-see-the-world',
    text: {
      ru: 'Мир большой, а вы видели только свой двор. Цель: вас изгнали.',
      sk: 'Svet je veľký a vy ste videli len svoj dvor. Cieľ: vás vyhostili.',
      en: 'The world is big and you have only seen your own backyard. Goal: you are exiled.',
    },
    check: { kind: 'selfExiled' },
    art: 'A cheerful traveller with a bundle on a stick stepping out of a bunker hatch toward a sunrise over the horizon.',
  },
  {
    id: 'goal-same-fate',
    text: {
      ru: 'Вы в одной лодке. Ваш человек: {name}. Цель: вы оба внутри или оба снаружи.',
      sk: 'Ste na jednej lodi. Váš človek: {name}. Cieľ: obaja ste vnútri alebo obaja vonku.',
      en: 'You are in the same boat. Your person: {name}. Goal: you are both inside or both outside.',
    },
    check: { kind: 'sameFate' },
    art: 'Two figures sharing one tiny rowing boat, each holding one oar and looking at the other.',
  },
  {
    id: 'goal-grudge',
    text: {
      ru: 'Старые счёты. Ваш враг: {name}. Цель: этот игрок изгнан.',
      sk: 'Staré účty. Váš nepriateľ: {name}. Cieľ: tento hráč je vyhnaný.',
      en: 'An old grudge. Your enemy: {name}. Goal: this player is exiled.',
    },
    check: { kind: 'targetExiled' },
    art: 'A figure crossing out a stick-figure portrait on a wall with a fat brush.',
  },
  {
    id: 'goal-guardian',
    text: {
      ru: 'Вы дали слово. Ваш подопечный: {name}. Цель: этот игрок остаётся в бункере.',
      sk: 'Dali ste slovo. Váš chránenec: {name}. Cieľ: tento hráč zostane v bunkri.',
      en: 'You gave your word. In your care: {name}. Goal: this player stays in the bunker.',
    },
    check: { kind: 'targetSurvives' },
    art: 'A figure holding a big umbrella over a smaller figure under falling bricks.',
  },
  {
    id: 'goal-outlast',
    text: {
      ru: 'Вечное соперничество. Ваш соперник: {name}. Цель: этот игрок вылетает раньше вас.',
      sk: 'Večné súperenie. Váš súper: {name}. Cieľ: tento hráč vypadne skôr ako vy.',
      en: 'A lifelong rivalry. Your rival: {name}. Goal: this player is out before you are.',
    },
    check: { kind: 'outlast' },
    art: 'Two snails racing toward a bunker hatch, one a nose ahead and very smug.',
  },
]
