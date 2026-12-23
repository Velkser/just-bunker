import type { Threat } from './Card.ts'

export const threats: Threat[] = [
  {
    id: 'threat-epidemic',
    text: {
      ru: 'Эпидемия: снаружи занесли кашель, и он заразный',
      sk: 'Epidémia: zvonku sa dovliekol kašeľ a je nákazlivý',
      en: 'Epidemic: someone brought a cough in from outside, and it spreads',
    },
    coveredBy: ['medic', 'healthy'],
    art: 'A cartoon cough cloud drifting through a bunker corridor while a lone sneezing germ rides a tiny surfboard.',
  },
  {
    id: 'threat-filter-breakdown',
    text: {
      ru: 'Поломка фильтров: воздух пахнет носками и ржавчиной',
      sk: 'Porucha filtrov: vzduch páchne ponožkami a hrdzou',
      en: 'Filter breakdown: the air smells of socks and rust',
    },
    coveredBy: ['engineer', 'craft'],
    art: 'A rusty air filter hung with a single dangling grey sock, green fumes curling out.',
  },
  {
    id: 'threat-hunger',
    text: {
      ru: 'Голод: запасы кончились раньше, чем надежда',
      sk: 'Hlad: zásoby sa minuli skôr ako nádej',
      en: 'Hunger: the supplies ran out before the hope did',
    },
    coveredBy: ['food'],
    art: 'An empty tin can on a plate with a knife and fork, one lonely crumb beside it.',
  },
  {
    id: 'threat-dry-pipes',
    text: {
      ru: 'Сухие трубы: из крана идёт только печальный свист',
      sk: 'Suché potrubie: z kohútika ide iba smutné pískanie',
      en: 'Dry pipes: the tap only makes a sad whistle',
    },
    coveredBy: ['water'],
    art: 'A pipe with a tap from which a tiny whistling musical note and a single drop escape.',
  },
  {
    id: 'threat-blackout',
    text: {
      ru: 'Блэкаут: свет погас, вентиляция встала, кто-то хихикает в темноте',
      sk: 'Výpadok prúdu: svetlo zhaslo, vetranie stojí a niekto sa v tme chichoce',
      en: 'Blackout: lights out, vents dead, and someone is giggling in the dark',
    },
    coveredBy: ['power', 'engineer'],
    art: 'A dark room with a ceiling lamp unplugged, two glowing eyes of a hidden giggling figure in the dark.',
  },
  {
    id: 'threat-raiders',
    text: {
      ru: 'Мародёры: в люк стучат, и это не почтальон',
      sk: 'Nájazdníci: niekto búcha na poklop a nie je to poštár',
      en: 'Raiders: someone is banging on the hatch, and it\'s not the postman',
    },
    coveredBy: ['defense'],
    art: 'A heavy round hatch with a fist-shaped dent and a cartoon wooden club poking from the edge.',
  },
  {
    id: 'threat-isolation-madness',
    text: {
      ru: 'Безумие от изоляции: у кого-то уже завязалась беседа с вентилятором',
      sk: 'Ponorková choroba: niekto už vedie rozhovory s ventilátorom',
      en: 'Cabin fever: someone has started chatting with the fan',
    },
    coveredBy: ['morale'],
    art: 'A small figure leaning in to chat with a large desk fan wearing a tiny hat.',
  },
  {
    id: 'threat-radio-silence',
    text: {
      ru: 'Радиомолчание: никто не знает, когда можно выходить',
      sk: 'Rádiové ticho: nikto nevie, kedy sa dá vyjsť von',
      en: 'Radio silence: nobody knows when it is safe to go out',
    },
    coveredBy: ['comms'],
    art: 'A vintage radio with its antenna tied in a knot and a cobweb across the dial.',
  },
  {
    id: 'threat-mutant-mould',
    text: {
      ru: 'Мутировавшая плесень: она растёт на стенах и, кажется, думает',
      sk: 'Zmutovaná pleseň: rastie po stenách a zdá sa, že rozmýšľa',
      en: 'Mutant mould: it grows on the walls and seems to be thinking',
    },
    coveredBy: ['science', 'medic'],
    art: 'A wall covered in thoughtful-looking mould blob with a thinking-cloud shape above it.',
  },
  {
    id: 'threat-mutiny',
    text: {
      ru: 'Бунт: половина бункера требует выборов, вторая — ужина',
      sk: 'Vzbura: polovica bunkra žiada voľby, druhá polovica večeru',
      en: 'Mutiny: half the bunker demands elections, the other half demands dinner',
    },
    coveredBy: ['leader', 'defense'],
    art: 'A bunker table split in two: one half raising ballot boxes, the other half raising empty plates.',
  },
  {
    id: 'threat-extinction',
    text: {
      ru: 'Вымирание: если некому продолжить род, бункер спасает никого',
      sk: 'Vymretie: ak nemá kto pokračovať v rode, bunker zachraňuje nikoho',
      en: 'Extinction: if nobody can carry on the line, the bunker is saving no one',
    },
    coveredBy: ['fertile'],
    art: 'A lonely cradle with cobwebs and a single dusty rattle on a bare bunker floor.',
  },
  {
    id: 'threat-flood',
    text: {
      ru: 'Затопление: нижний уровень превратился в бассейн',
      sk: 'Zaplavenie: dolné podlažie sa zmenilo na bazén',
      en: 'Flooding: the lower level has turned into a swimming pool',
    },
    coveredBy: ['engineer', 'craft'],
    art: 'A bunker staircase descending into water with a rubber duck and a floating armchair.',
  },
  {
    id: 'threat-radiation-sickness',
    text: {
      ru: 'Лучевая болезнь: у всех выпадают волосы, кроме тех, кому нечего терять',
      sk: 'Choroba z ožiarenia: všetkým padajú vlasy, okrem tých, čo už nemajú čo stratiť',
      en: 'Radiation sickness: everyone is losing hair except those with nothing left to lose',
    },
    coveredBy: ['medic', 'science'],
    art: 'A comb and a hairbrush surrounded by drifting loose hairs, with a faintly glowing green egg nearby.',
  },
  {
    id: 'threat-cold',
    text: {
      ru: 'Холод: батареи ледяные, все спят в одной куче',
      sk: 'Zima: radiátory sú ľadové a všetci spia na jednej kope',
      en: 'Freezing cold: radiators are icy, everyone sleeps in one pile',
    },
    coveredBy: ['power', 'craft'],
    art: 'A frozen radiator wrapped in icicles with a heap of blankets and slippers piled beside it.',
  },
  {
    id: 'threat-rats',
    text: {
      ru: 'Крысы размером с таксу: они хотят ваши консервы',
      sk: 'Potkany veľké ako jazvečík: chcú vaše konzervy',
      en: 'Rats the size of dachshunds: they want your tins',
    },
    coveredBy: ['defense', 'craft'],
    art: 'A huge rat the size of a dachshund hugging a stolen tin can.',
  },
  {
    id: 'threat-food-poisoning',
    text: {
      ru: 'Отравление: банка тушёнки 1983 года оказалась ошибкой',
      sk: 'Otrava: konzerva mäsa z roku 1983 bola chyba',
      en: 'Food poisoning: the 1983 tin of stew was a mistake',
    },
    coveredBy: ['medic', 'food'],
    art: 'A dented ancient tin can with a green skull-shaped swirl of fumes rising from the lid.',
  },
  {
    id: 'threat-lost-outside',
    text: {
      ru: 'Потеря ориентиров: снаружи всё изменилось, карта бесполезна',
      sk: 'Strata orientácie: vonku sa všetko zmenilo a mapa je na nič',
      en: 'Lost bearings: everything outside has changed and the map is useless',
    },
    coveredBy: ['comms', 'science'],
    art: 'A crumpled map held upside down, with a compass whose needle spins in circles.',
  },
  {
    id: 'threat-power-struggle',
    text: {
      ru: 'Борьба за власть: три человека объявили себя начальством бункера',
      sk: 'Boj o moc: tri osoby sa vyhlásili za velenie bunkra',
      en: 'Power struggle: three people have declared themselves bunker chief',
    },
    coveredBy: ['leader', 'morale'],
    art: 'Three paper crowns on one chair, with three hands grabbing the same bunker key.',
  },
]
