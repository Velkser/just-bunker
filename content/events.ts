import type { EventCard } from './Card.ts'

export const events: EventCard[] = [
  {
    id: 'event-knocking',
    title: {
      ru: 'Стук в люк',
      sk: 'Klopanie na poklop',
      en: 'Knock on the Hatch',
    },
    text: {
      ru: 'В люк трижды постучали, и стук затих. Ничего не меняется, но спать теперь сложно.',
      sk: 'Na poklop trikrát zaklopali a ticho sa vrátilo. Nič sa nemení, ale spať sa teraz bude ťažko.',
      en: 'Someone knocked on the hatch three times and left. Nothing changes, but sleeping just got harder.',
    },
    effect: { kind: 'none' },
    art: 'A bunker hatch with a single raised knuckle-shaped knocker and three small echo rings.',
  },
  {
    id: 'event-cat',
    title: {
      ru: 'Кот в вентиляции',
      sk: 'Mačka vo vetraní',
      en: 'Cat in the Vents',
    },
    text: {
      ru: 'В вентиляции живёт кот. Чей он и как туда попал — загадка. Никаких правил не меняется, просто знайте.',
      sk: 'Vo vetraní žije mačka. Čia je a ako sa tam dostala, je záhada. Pravidlá sa nemenia, len aby ste vedeli.',
      en: 'There is a cat living in the vents. Whose it is and how it got there is a mystery. No rules change, just so you know.',
    },
    effect: { kind: 'none' },
    art: 'A cat peeking out of a ventilation grille with a surprised look.',
  },
  {
    id: 'event-birthday',
    title: {
      ru: 'День рождения',
      sk: 'Narodeniny',
      en: 'Birthday',
    },
    text: {
      ru: 'У кого-то сегодня день рождения. Торта нет, но спели все. Раунд идёт как обычно.',
      sk: 'Niekto má dnes narodeniny. Torta nie je, ale zaspievali všetci. Kolo prebieha normálne.',
      en: 'It\'s somebody\'s birthday. There\'s no cake, but everyone sang. The round goes on as usual.',
    },
    effect: { kind: 'none' },
    art: 'A single candle stuck in a tin can, with party streamers hanging from a pipe.',
  },
  {
    id: 'event-strange-smell',
    title: {
      ru: 'Странный запах',
      sk: 'Zvláštny zápach',
      en: 'A Strange Smell',
    },
    text: {
      ru: 'Из кладовой пахнет чем-то кислым. Все косятся друг на друга. Правила не меняются.',
      sk: 'Zo špajze cítiť niečo kyslé. Všetci po sebe zazerajú. Pravidlá sa nemenia.',
      en: 'Something sour smells from the pantry. Everyone eyes each other. No rules change.',
    },
    effect: { kind: 'none' },
    art: 'A pantry door with green wavy smell lines and a pinched nose peg hanging on the handle.',
  },
  {
    id: 'event-old-tv',
    title: {
      ru: 'Старый телевизор',
      sk: 'Starý televízor',
      en: 'The Old TV',
    },
    text: {
      ru: 'Нашли телевизор, который показывает только прогноз погоды на 2009 год. Обещают солнце. Раунд без изменений.',
      sk: 'Našli ste televízor, ktorý ukazuje iba predpoveď počasia na rok 2009. Hlásia slnko. Kolo bez zmien.',
      en: 'You found a TV that only shows the 2009 weather forecast. Sunshine expected. The round is unchanged.',
    },
    effect: { kind: 'none' },
    art: 'An old boxy TV showing a smiling sun and a cloud with an umbrella.',
  },
  {
    id: 'event-radio',
    title: {
      ru: 'Голос по радио',
      sk: 'Hlas v rádiu',
      en: 'A Voice on the Radio',
    },
    text: {
      ru: 'По радио сообщили: в соседней долине есть ещё одно убежище. Игрок, изгнанный в этом раунде, получает +1 очко.',
      sk: 'Rádio ohlásilo, že v susednom údolí je ďalší kryt. Hráč vyhostený v tomto kole získa +1 bod.',
      en: 'The radio says there\'s another shelter in the next valley. Whoever is exiled this round gets +1 point.',
    },
    effect: { kind: 'exileBonus', points: 1 },
    art: 'A radio with a tiny hand-drawn valley and a flag on a hill on its dial.',
  },
  {
    id: 'event-map',
    title: {
      ru: 'Карта сокровищ',
      sk: 'Mapa pokladu',
      en: 'Treasure Map',
    },
    text: {
      ru: 'За шкафом нашлась карта с крестиком снаружи. Игрок, изгнанный в этом раунде, уходит её проверить и получает +1 очко.',
      sk: 'Za skriňou sa našla mapa s krížikom niekde vonku. Hráč vyhostený v tomto kole ide to overiť a získa +1 bod.',
      en: 'A map with an X marked outside was found behind a cupboard. Whoever is exiled this round goes to check it and gets +1 point.',
    },
    effect: { kind: 'exileBonus', points: 1 },
    art: 'An old treasure map with a big X, tucked half out from behind a cupboard.',
  },
  {
    id: 'event-caravan',
    title: {
      ru: 'Караван',
      sk: 'Karavána',
      en: 'The Caravan',
    },
    text: {
      ru: 'Мимо люка проходит караван торговцев, и им нужна компания в дорогу. Игрок, изгнанный в этом раунде, получает +1 очко.',
      sk: 'Okolo poklopu ide karavána obchodníkov a hľadá spoločnosť na cestu. Hráč vyhostený v tomto kole získa +1 bod.',
      en: 'A trader caravan is passing the hatch and needs a fellow traveller. Whoever is exiled this round gets +1 point.',
    },
    effect: { kind: 'exileBonus', points: 1 },
    art: 'A camel loaded with crates and pots walking past a bunker hatch.',
  },
  {
    id: 'event-pipe-burst',
    title: {
      ru: 'Прорвало трубу',
      sk: 'Prasklo potrubie',
      en: 'Burst Pipe',
    },
    text: {
      ru: 'Прорвало трубу, все бегают с вёдрами. В этом раунде на каждую речь — только 30 секунд.',
      sk: 'Prasklo potrubie a všetci behajú s vedrami. V tomto kole má každý na reč iba 30 sekúnd.',
      en: 'A pipe has burst and everyone is running around with buckets. This round each speech is only 30 seconds.',
    },
    effect: { kind: 'speechSeconds', seconds: 30 },
    art: 'A geyser of water from a burst pipe with several buckets and a mop floating.',
  },
  {
    id: 'event-low-oxygen',
    title: {
      ru: 'Мало кислорода',
      sk: 'Málo kyslíka',
      en: 'Low Oxygen',
    },
    text: {
      ru: 'Датчик кислорода мигает жёлтым. Говорите меньше: в этом раунде на речь — 45 секунд.',
      sk: 'Senzor kyslíka bliká nažlto. Rozprávajte menej: v tomto kole má reč iba 45 sekúnd.',
      en: 'The oxygen sensor is blinking yellow. Talk less: this round each speech is 45 seconds.',
    },
    effect: { kind: 'speechSeconds', seconds: 45 },
    art: 'A wall gauge with a yellow blinking light and a deflated balloon beneath.',
  },
  {
    id: 'event-alarm',
    title: {
      ru: 'Сирена',
      sk: 'Siréna',
      en: 'The Siren',
    },
    text: {
      ru: 'Воет сирена, и никто не знает, как её выключить. Перекрикивать её тяжело: в этом раунде на речь — 30 секунд.',
      sk: 'Húka siréna a nikto nevie, ako ju vypnúť. Prekričať ju je ťažké: v tomto kole má reč iba 30 sekúnd.',
      en: 'A siren is wailing and nobody knows how to turn it off. Shouting over it is hard: this round each speech is 30 seconds.',
    },
    effect: { kind: 'speechSeconds', seconds: 30 },
    art: 'A giant siren horn with sound waves and two hands pressed over ears.',
  },
  {
    id: 'event-power-cut',
    title: {
      ru: 'Отключение света',
      sk: 'Výpadok svetla',
      en: 'Lights Out',
    },
    text: {
      ru: 'Погас свет, спорить в темноте неудобно. В этом раунде на общее обсуждение — только 60 секунд.',
      sk: 'Zhaslo svetlo a hádať sa v tme je nepohodlné. V tomto kole má spoločná diskusia iba 60 sekúnd.',
      en: 'The lights went out and arguing in the dark is awkward. This round the group discussion lasts only 60 seconds.',
    },
    effect: { kind: 'discussSeconds', seconds: 60 },
    art: 'A candle lit in a dark room beside an unplugged lamp.',
  },
  {
    id: 'event-tea-party',
    title: {
      ru: 'Чаепитие',
      sk: 'Čajový večierok',
      en: 'Tea Party',
    },
    text: {
      ru: 'Нашли пачку настоящего чая! Все расслабились и разговорились: в этом раунде на обсуждение — 180 секунд.',
      sk: 'Našlo sa balenie pravého čaju! Všetci sa uvoľnili a rozhovorili: v tomto kole má diskusia 180 sekúnd.',
      en: 'Someone found a pack of real tea! Everyone relaxes and gets chatty: this round the discussion lasts 180 seconds.',
    },
    effect: { kind: 'discussSeconds', seconds: 180 },
    art: 'A teapot pouring a steaming cup, with a single tea bag on a saucer and a tiny cake slice.',
  },
  {
    id: 'event-tribunal',
    title: {
      ru: 'Трибунал',
      sk: 'Tribunál',
      en: 'The Tribunal',
    },
    text: {
      ru: 'Нашёлся судейский молоток, и теперь требуются полноценные прения. В этом раунде на обсуждение — 180 секунд.',
      sk: 'Objavilo sa sudcovské kladivko a žiada sa poriadne pojednávanie. V tomto kole má diskusia 180 sekúnd.',
      en: 'Someone produced a judge\'s gavel and demanded a proper hearing. This round the discussion lasts 180 seconds.',
    },
    effect: { kind: 'discussSeconds', seconds: 180 },
    art: 'A judge gavel striking a bunker table, with a stack of papers flying up.',
  },
  {
    id: 'event-panic',
    title: {
      ru: 'Паника',
      sk: 'Panika',
      en: 'Panic',
    },
    text: {
      ru: 'Раздался крик «Стены сдвигаются!». В суматохе каждый игрок раскрывает одну случайную закрытую карту.',
      sk: 'Ozval sa výkrik „Steny sa hýbu!“. V zmätku každý hráč odkryje jednu náhodnú zatvorenú kartu.',
      en: 'Someone yelled "The walls are closing in!" In the chaos, every player reveals one random closed card.',
    },
    effect: { kind: 'randomReveal' },
    art: 'A wall with cracks while a bucket and a tin can leap into the air in alarm.',
  },
  {
    id: 'event-truth-serum',
    title: {
      ru: 'Сыворотка правды',
      sk: 'Sérum pravdy',
      en: 'Truth Serum',
    },
    text: {
      ru: 'В аптечке была ампула без подписи, и её зачем-то добавили в суп. Каждый игрок раскрывает одну случайную закрытую карту.',
      sk: 'V lekárničke bola ampulka bez nápisu a nejako sa dostala do polievky. Každý hráč odkryje jednu náhodnú zatvorenú kartu.',
      en: 'An unlabelled vial from the first-aid kit somehow ended up in the soup. Every player reveals one random closed card.',
    },
    effect: { kind: 'randomReveal' },
    art: 'A bowl of soup with a small unlabelled vial floating on its surface.',
  },
  {
    id: 'event-earthquake',
    title: {
      ru: 'Толчок',
      sk: 'Otras',
      en: 'Tremor',
    },
    text: {
      ru: 'Бункер тряхнуло, и вещи разлетелись по полу. Каждый игрок раскрывает одну случайную закрытую карту.',
      sk: 'Bunkrom otriaslo a veci sa rozleteli po zemi. Každý hráč odkryje jednu náhodnú zatvorenú kartu.',
      en: 'The bunker shook and everything spilled across the floor. Every player reveals one random closed card.',
    },
    effect: { kind: 'randomReveal' },
    art: 'A cracked floor with shelves tilting and cans tumbling across the room.',
  },
  {
    id: 'event-medical-check',
    title: {
      ru: 'Медосмотр',
      sk: 'Lekárska prehliadka',
      en: 'Medical Check',
    },
    text: {
      ru: 'Автоматический сканер у входа требует медосмотр. Все игроки раскрывают карту здоровья.',
      sk: 'Automatický skener pri vchode vyžaduje prehliadku. Všetci hráči odkryjú kartu zdravia.',
      en: 'The automatic scanner at the entrance demands a check-up. All players reveal their health card.',
    },
    effect: { kind: 'revealTrait', trait: 'health' },
    art: 'A scanner arch with an oversized stethoscope and a thermometer hanging from it.',
  },
  {
    id: 'event-customs',
    title: {
      ru: 'Досмотр багажа',
      sk: 'Kontrola batožiny',
      en: 'Baggage Inspection',
    },
    text: {
      ru: 'Из чьей-то сумки донеслось блеяние. Решено проверить всех: все игроки раскрывают карту багажа.',
      sk: 'Z niečej tašky sa ozvalo mečanie. Kontrola pre všetkých: všetci hráči odkryjú kartu batožiny.',
      en: 'Something bleated inside someone\'s bag. Everyone gets searched: all players reveal their baggage card.',
    },
    effect: { kind: 'revealTrait', trait: 'baggage' },
    art: 'A suitcase with a bleating sheep head poking out of the half-open lid.',
  },
  {
    id: 'event-confession',
    title: {
      ru: 'Вечер откровений',
      sk: 'Večer priznaní',
      en: 'Confession Night',
    },
    text: {
      ru: 'Свечи, полумрак и бутылка из чьего-то багажа. Все игроки раскрывают карту факта.',
      sk: 'Sviečky, prítmie a fľaša z niečej batožiny. Všetci hráči odkryjú kartu faktu.',
      en: 'Candles, dim light and a bottle from someone\'s baggage. All players reveal their fact card.',
    },
    effect: { kind: 'revealTrait', trait: 'fact' },
    art: 'Two candles and a bottle on a bunker table, with a heart-shaped hole in the tablecloth.',
  },
]
