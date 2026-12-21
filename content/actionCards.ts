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
  },
  {
    id: 'act-reveal-old-friend',
    title: {
      ru: 'Старый знакомый',
      sk: 'Starý známy',
      en: 'Old Acquaintance',
    },
    text: {
      ru: '«А я тебя помню!» Выберите игрока и раскройте любую его закрытую карту.',
      sk: '„Ja si ťa pamätám!“ Vyberte hráča a odkryte ľubovoľnú jeho zatvorenú kartu.',
      en: '"Hey, I remember you!" Choose a player and reveal any one of their closed cards.',
    },
    effect: { kind: 'reveal' },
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
  },
]
