import type { ActionCard } from './Card.ts'

export const actionCards: ActionCard[] = [
  {
    id: 'act-swap-profession',
    title: {
      ru: 'Обмен дипломами',
      sk: 'Výmena diplomov',
      en: 'Diploma Swap',
    },
    text: {
      ru: 'Поменяйтесь картой профессии с выбранным игроком.',
      sk: 'Vymeňte si kartu povolania s vybraným hráčom.',
      en: 'Swap your profession card with a player of your choice.',
    },
    effect: { kind: 'swap', trait: 'profession' },
    art: 'Two rolled-up diplomas with ribbons crossing over each other.',
  },
  {
    id: 'act-swap-health',
    title: {
      ru: 'Чужая медкарта',
      sk: 'Cudzia zdravotná karta',
      en: 'Borrowed Medical Record',
    },
    text: {
      ru: 'Поменяйтесь картой здоровья с выбранным игроком.',
      sk: 'Vymeňte si kartu zdravia s vybraným hráčom.',
      en: 'Swap your health card with a player of your choice.',
    },
    effect: { kind: 'swap', trait: 'health' },
    art: 'Two medical folders trading places in mid-air with a stethoscope.',
  },
  {
    id: 'act-swap-biology',
    title: {
      ru: 'Путаница в паспортах',
      sk: 'Zámena pasov',
      en: 'Passport Mix-Up',
    },
    text: {
      ru: 'Поменяйтесь картой биологии с выбранным игроком.',
      sk: 'Vymeňte si kartu biológie s vybraným hráčom.',
      en: 'Swap your biology card with a player of your choice.',
    },
    effect: { kind: 'swap', trait: 'biology' },
    art: 'Two passports with a tiny paw print and a leaf, swapped by crossed arrows.',
  },
  {
    id: 'act-swap-hobby',
    title: {
      ru: 'Обмен увлечениями',
      sk: 'Výmena koníčkov',
      en: 'Hobby Trade',
    },
    text: {
      ru: 'Поменяйтесь картой хобби с выбранным игроком.',
      sk: 'Vymeňte si kartu koníčka s vybraným hráčom.',
      en: 'Swap your hobby card with a player of your choice.',
    },
    effect: { kind: 'swap', trait: 'hobby' },
    art: 'A guitar and a tennis racket passing one another on a conveyor belt.',
  },
  {
    id: 'act-swap-baggage',
    title: {
      ru: 'Перепутанные сумки',
      sk: 'Zamenené tašky',
      en: 'Mixed-Up Bags',
    },
    text: {
      ru: 'Поменяйтесь картой багажа с выбранным игроком.',
      sk: 'Vymeňte si kartu batožiny s vybraným hráčom.',
      en: 'Swap your baggage card with a player of your choice.',
    },
    effect: { kind: 'swap', trait: 'baggage' },
    art: 'Two identical suitcases with one leaking a rubber chicken and a frying pan.',
  },
  {
    id: 'act-swap-fact',
    title: {
      ru: 'Чужое прошлое',
      sk: 'Cudzia minulosť',
      en: 'Someone Else\'s Past',
    },
    text: {
      ru: 'Поменяйтесь картой факта с выбранным игроком.',
      sk: 'Vymeňte si kartu faktu s vybraným hráčom.',
      en: 'Swap your fact card with a player of your choice.',
    },
    effect: { kind: 'swap', trait: 'fact' },
    art: 'A closed old book trading places with a framed sepia photograph.',
  },
  {
    id: 'act-shuffle-baggage',
    title: {
      ru: 'Общий склад',
      sk: 'Spoločný sklad',
      en: 'Common Storeroom',
    },
    text: {
      ru: 'Все карты багажа игроков, ещё оставшихся в игре, перемешиваются и раздаются заново.',
      sk: 'Karty batožiny všetkých hráčov, ktorí sú ešte v hre, sa zamiešajú a rozdajú nanovo.',
      en: 'The baggage cards of all players still in the game are shuffled and dealt out again.',
    },
    effect: { kind: 'shuffle', trait: 'baggage' },
    art: 'A storeroom with backpacks, bags and boxes all flying up in the air.',
  },
  {
    id: 'act-shuffle-health',
    title: {
      ru: 'Перепутанные анализы',
      sk: 'Zamenené výsledky',
      en: 'Lab Mix-Up',
    },
    text: {
      ru: 'Все карты здоровья игроков, ещё оставшихся в игре, перемешиваются и раздаются заново.',
      sk: 'Karty zdravia všetkých hráčov, ktorí sú ešte v hre, sa zamiešajú a rozdajú nanovo.',
      en: 'The health cards of all players still in the game are shuffled and dealt out again.',
    },
    effect: { kind: 'shuffle', trait: 'health' },
    art: 'A tray of test tubes with the labels tangled in a knot of ribbon.',
  },
  {
    id: 'act-shuffle-hobby',
    title: {
      ru: 'Кружок по интересам',
      sk: 'Krúžok záujmov',
      en: 'Hobby Club',
    },
    text: {
      ru: 'Все карты хобби игроков, ещё оставшихся в игре, перемешиваются и раздаются заново.',
      sk: 'Karty koníčkov všetkých hráčov, ktorí sú ešte v hre, sa zamiešajú a rozdajú nanovo.',
      en: 'The hobby cards of all players still in the game are shuffled and dealt out again.',
    },
    effect: { kind: 'shuffle', trait: 'hobby' },
    art: 'A circle of different hobby tools: paintbrush, fishing rod, knitting needles, spinning on a carousel.',
  },
  {
    id: 'act-reveal-flashlight',
    title: {
      ru: 'Фонарик в лицо',
      sk: 'Baterka do tváre',
      en: 'Flashlight in the Face',
    },
    text: {
      ru: 'Выберите игрока и раскройте любую его закрытую карту.',
      sk: 'Vyberte hráča a odkryte ľubovoľnú jeho zatvorenú kartu.',
      en: 'Choose a player and reveal any one of their closed cards.',
    },
    effect: { kind: 'reveal' },
    art: 'A flashlight beam illuminating a shocked cardboard silhouette against a wall.',
  },
  {
    id: 'act-reveal-diary',
    title: {
      ru: 'Найденный дневник',
      sk: 'Nájdený denník',
      en: 'Found Diary',
    },
    text: {
      ru: 'Выберите игрока и раскройте любую его закрытую карту.',
      sk: 'Vyberte hráča a odkryte ľubovoľnú jeho zatvorenú kartu.',
      en: 'Choose a player and reveal any one of their closed cards.',
    },
    effect: { kind: 'reveal' },
    art: 'An open diary with a padlock on the cover and a magnifying glass.',
  },
  {
    id: 'act-reveal-gossip',
    title: {
      ru: 'Сплетня',
      sk: 'Klebeta',
      en: 'Gossip',
    },
    text: {
      ru: 'Выберите игрока и раскройте любую его закрытую карту.',
      sk: 'Vyberte hráča a odkryte ľubovoľnú jeho zatvorenú kartu.',
      en: 'Choose a player and reveal any one of their closed cards.',
    },
    effect: { kind: 'reveal' },
    art: 'Two cups on a string telephone whispering with wavy lines.',
  },
  {
    id: 'act-reveal-xray',
    title: {
      ru: 'Рентген',
      sk: 'Röntgen',
      en: 'X-Ray',
    },
    text: {
      ru: 'Выберите игрока и раскройте любую его закрытую карту.',
      sk: 'Vyberte hráča a odkryte ľubovoľnú jeho zatvorenú kartu.',
      en: 'Choose a player and reveal any one of their closed cards.',
    },
    effect: { kind: 'reveal' },
    art: 'An X-ray frame showing a skeleton holding a tin can.',
  },
  {
    id: 'act-reveal-old-friend',
    title: {
      ru: 'Знакомое лицо',
      sk: 'Povedomá tvár',
      en: 'Old Acquaintance',
    },
    text: {
      ru: '«А я тебя помню!» Выберите игрока и раскройте любую его закрытую карту.',
      sk: '„Ja si ťa pamätám!“ Vyberte hráča a odkryte ľubovoľnú jeho zatvorenú kartu.',
      en: '"Hey, I remember you!" Choose a player and reveal any one of their closed cards.',
    },
    effect: { kind: 'reveal' },
    art: 'A pair of eyes peeking over a raised pointing finger with a tiny spark of recognition.',
  },
  {
    id: 'act-double-vote-loud',
    title: {
      ru: 'Громкий голос',
      sk: 'Hlasný hlas',
      en: 'Loud Voice',
    },
    text: {
      ru: 'Только во время голосования: ваш голос в текущем голосовании считается дважды.',
      sk: 'Iba počas hlasovania: váš hlas sa v aktuálnom hlasovaní počíta dvakrát.',
      en: 'Only during a vote: your vote counts twice in the current vote.',
    },
    effect: { kind: 'doubleVote' },
    art: 'A single ballot with a loudspeaker-shaped shadow doubling it.',
  },
  {
    id: 'act-double-vote-proxy',
    title: {
      ru: 'Доверенность',
      sk: 'Splnomocnenie',
      en: 'Power of Attorney',
    },
    text: {
      ru: 'Только во время голосования: вы голосуете за себя и за «отсутствующего дядю». Ваш голос считается дважды.',
      sk: 'Iba počas hlasovania: hlasujete za seba aj za „neprítomného strýka“. Váš hlas sa počíta dvakrát.',
      en: 'Only during a vote: you vote for yourself and your "absent uncle". Your vote counts twice.',
    },
    effect: { kind: 'doubleVote' },
    art: 'A ballot with a stamp and an empty chair wearing a hat and a moustache next to it.',
  },
  {
    id: 'act-double-vote-megaphone',
    title: {
      ru: 'Мегафон',
      sk: 'Megafón',
      en: 'Megaphone',
    },
    text: {
      ru: 'Только во время голосования: ваш голос в текущем голосовании считается дважды.',
      sk: 'Iba počas hlasovania: váš hlas sa v aktuálnom hlasovaní počíta dvakrát.',
      en: 'Only during a vote: your vote counts twice in the current vote.',
    },
    effect: { kind: 'doubleVote' },
    art: 'A megaphone with two ballot slips flying out of it.',
  },
  {
    id: 'act-cancel-vote-fainting',
    title: {
      ru: 'Обморок',
      sk: 'Mdloba',
      en: 'Fainting Spell',
    },
    text: {
      ru: 'Только во время голосования: вы картинно падаете в обморок. Текущее голосование отменяется и проводится заново после следующего раунда.',
      sk: 'Iba počas hlasovania: divadelne odpadnete. Aktuálne hlasovanie sa ruší a zopakuje sa po ďalšom kole.',
      en: 'Only during a vote: you faint dramatically. The current vote is cancelled and held again after the next round.',
    },
    effect: { kind: 'cancelVote' },
    art: 'A dramatic fainting figure falling backward onto a velvet pillow with a ballot box on the floor.',
  },
  {
    id: 'act-cancel-vote-recount',
    title: {
      ru: 'Требую пересчёта',
      sk: 'Žiadam prepočítanie',
      en: 'I Demand a Recount',
    },
    text: {
      ru: 'Только во время голосования: текущее голосование отменяется и проводится заново после следующего раунда.',
      sk: 'Iba počas hlasovania: aktuálne hlasovanie sa ruší a zopakuje sa po ďalšom kole.',
      en: 'Only during a vote: the current vote is cancelled and held again after the next round.',
    },
    effect: { kind: 'cancelVote' },
    art: 'A ballot box with a magnifying glass and a calculator turned on its side.',
  },
  {
    id: 'act-cancel-vote-fire-alarm',
    title: {
      ru: 'Пожарная тревога',
      sk: 'Požiarny poplach',
      en: 'Fire Alarm',
    },
    text: {
      ru: 'Только во время голосования: вы дёргаете пожарную тревогу. Текущее голосование отменяется и проводится заново после следующего раунда.',
      sk: 'Iba počas hlasovania: spustíte požiarny poplach. Aktuálne hlasovanie sa ruší a zopakuje sa po ďalšom kole.',
      en: 'Only during a vote: you pull the fire alarm. The current vote is cancelled and held again after the next round.',
    },
    effect: { kind: 'cancelVote' },
    art: 'A red fire alarm pull lever with a ballot slip burning on top.',
  },
  {
    id: 'act-steal-pockets',
    title: {
      ru: 'Ловкие руки',
      sk: 'Šikovné prsty',
      en: 'Light Fingers',
    },
    text: {
      ru: 'Заберите у выбранного игрока случайную неиспользованную карту действия.',
      sk: 'Vezmite vybranému hráčovi náhodnú nepoužitú akčnú kartu.',
      en: 'Take a random unused action card from a player of your choice.',
    },
    effect: { kind: 'steal' },
    art: 'A gloved hand sneaking a playing card out of an oversized coat pocket.',
  },
  {
    id: 'act-steal-inspection',
    title: {
      ru: 'Внезапная проверка',
      sk: 'Náhla kontrola',
      en: 'Surprise Inspection',
    },
    text: {
      ru: 'Вы из комиссии. Заберите у выбранного игрока случайную неиспользованную карту действия.',
      sk: 'Ste z komisie. Vezmite vybranému hráčovi náhodnú nepoužitú akčnú kartu.',
      en: 'You are from the committee. Take a random unused action card from a player of your choice.',
    },
    effect: { kind: 'steal' },
    art: 'A stern clipboard with legs marching off with a playing card under its arm.',
  },
  {
    id: 'act-immunity-certificate',
    title: {
      ru: 'Справка с печатью',
      sk: 'Potvrdenie s pečiatkou',
      en: 'Stamped Certificate',
    },
    text: {
      ru: 'В ближайшем голосовании за вас нельзя голосовать. Играйте до его начала.',
      sk: 'V najbližšom hlasovaní za vás nemožno hlasovať. Zahrajte ju pred jeho začiatkom.',
      en: 'Nobody can vote for you in the next vote. Play it before the vote begins.',
    },
    effect: { kind: 'immunity' },
    art: 'A huge ornate rubber stamp standing guard in front of a small nervous figure.',
  },
  {
    id: 'act-immunity-pillar',
    title: {
      ru: 'Держу потолок',
      sk: 'Držím strop',
      en: 'Holding Up the Ceiling',
    },
    text: {
      ru: 'Если вас выгнать, всё рухнет. В ближайшем голосовании за вас нельзя голосовать. Играйте до его начала.',
      sk: 'Ak vás vyhodia, všetko spadne. V najbližšom hlasovaní za vás nemožno hlasovať. Zahrajte ju pred jeho začiatkom.',
      en: 'If you go, it all comes down. Nobody can vote for you in the next vote. Play it before the vote begins.',
    },
    effect: { kind: 'immunity' },
    art: 'A figure heroically holding up a cracked concrete ceiling with both hands.',
  },
  {
    id: 'act-probe-polygraph',
    title: {
      ru: 'Полиграф',
      sk: 'Detektor lži',
      en: 'Polygraph',
    },
    text: {
      ru: 'Выберите игрока и открытую угрозу. Игра честно ответит всем: есть ли среди его закрытых карт та, что против неё поможет.',
      sk: 'Vyberte hráča a otvorenú hrozbu. Hra všetkým pravdivo odpovie, či má medzi zatvorenými kartami takú, čo proti nej pomôže.',
      en: 'Choose a player and an open threat. The game tells everyone the truth: whether one of their closed cards helps against it.',
    },
    effect: { kind: 'probe' },
    art: 'A lie detector machine with a wildly jumping needle strapped to a sweating potato.',
  },
  {
    id: 'act-probe-grandma',
    title: {
      ru: 'Бабушкин взгляд',
      sk: 'Babičkin pohľad',
      en: 'Grandma\'s Stare',
    },
    text: {
      ru: 'Соврать невозможно. Выберите игрока и открытую угрозу. Игра честно ответит всем: есть ли среди его закрытых карт та, что против неё поможет.',
      sk: 'Klamať sa nedá. Vyberte hráča a otvorenú hrozbu. Hra všetkým pravdivo odpovie, či má medzi zatvorenými kartami takú, čo proti nej pomôže.',
      en: 'Lying is impossible. Choose a player and an open threat. The game tells everyone the truth: whether one of their closed cards helps against it.',
    },
    effect: { kind: 'probe' },
    art: 'A pair of huge round spectacles on knitting wool, staring straight ahead.',
  },
  {
    id: 'act-swap-room-blueprint',
    title: {
      ru: 'План вверх ногами',
      sk: 'Plán hore nohami',
      en: 'Blueprint Upside Down',
    },
    text: {
      ru: 'Последняя открытая комната заменяется случайной другой.',
      sk: 'Naposledy otvorená miestnosť sa vymení za náhodnú inú.',
      en: 'The newest open room is replaced with a random other one.',
    },
    effect: { kind: 'swapRoom' },
    art: 'A bunker blueprint held upside down with a tiny door falling off its edge.',
  },
  {
    id: 'act-swap-room-wrecking-ball',
    title: {
      ru: 'Перепланировка',
      sk: 'Prestavba',
      en: 'Renovation',
    },
    text: {
      ru: 'Последняя открытая комната заменяется случайной другой.',
      sk: 'Naposledy otvorená miestnosť sa vymení za náhodnú inú.',
      en: 'The newest open room is replaced with a random other one.',
    },
    effect: { kind: 'swapRoom' },
    art: 'A wrecking ball with a polite bow tie swinging at a brick wall.',
  },
]
