import type { Threat } from './Card.ts'

export const threats: Threat[] = [
  {
    id: 'threat-epidemic',
    text: {
      ru: 'Эпидемия: кто-то принёс снаружи кашель, и он заразный',
      sk: 'Epidémia: niekto zvonku priniesol kašeľ a je nákazlivý',
      en: 'Epidemic: someone brought a cough in from outside, and it spreads',
    },
    coveredBy: ['medic', 'healthy'],
  },
  {
    id: 'threat-filter-breakdown',
    text: {
      ru: 'Поломка фильтров: воздух пахнет носками и ржавчиной',
      sk: 'Porucha filtrov: vzduch páchne ponožkami a hrdzou',
      en: 'Filter breakdown: the air smells of socks and rust',
    },
    coveredBy: ['engineer', 'craft'],
  },
  {
    id: 'threat-hunger',
    text: {
      ru: 'Голод: запасы кончились раньше, чем надежда',
      sk: 'Hlad: zásoby sa minuli skôr ako nádej',
      en: 'Hunger: the supplies ran out before the hope did',
    },
    coveredBy: ['food'],
  },
  {
    id: 'threat-dry-pipes',
    text: {
      ru: 'Сухие трубы: из крана идёт только печальный свист',
      sk: 'Suché potrubie: z kohútika ide iba smutné pískanie',
      en: 'Dry pipes: the tap only makes a sad whistle',
    },
    coveredBy: ['water'],
  },
  {
    id: 'threat-blackout',
    text: {
      ru: 'Блэкаут: свет погас, вентиляция встала, кто-то хихикает в темноте',
      sk: 'Výpadok prúdu: svetlo zhaslo, vetranie stojí a niekto sa v tme chichoce',
      en: 'Blackout: lights out, vents dead, and someone is giggling in the dark',
    },
    coveredBy: ['power', 'engineer'],
  },
  {
    id: 'threat-raiders',
    text: {
      ru: 'Мародёры: в люк стучат, и это не почтальон',
      sk: 'Nájazdníci: niekto búcha na poklop a nie je to poštár',
      en: 'Raiders: someone is banging on the hatch, and it\'s not the postman',
    },
    coveredBy: ['defense'],
  },
  {
    id: 'threat-isolation-madness',
    text: {
      ru: 'Безумие от изоляции: кто-то начал разговаривать с вентилятором',
      sk: 'Ponorková choroba: niekto sa začal rozprávať s ventilátorom',
      en: 'Cabin fever: someone has started chatting with the fan',
    },
    coveredBy: ['morale'],
  },
  {
    id: 'threat-radio-silence',
    text: {
      ru: 'Радиомолчание: никто не знает, когда можно выходить',
      sk: 'Rádiové ticho: nikto nevie, kedy sa dá vyjsť von',
      en: 'Radio silence: nobody knows when it is safe to go out',
    },
    coveredBy: ['comms'],
  },
  {
    id: 'threat-mutant-mould',
    text: {
      ru: 'Мутировавшая плесень: она растёт на стенах и, кажется, думает',
      sk: 'Zmutovaná pleseň: rastie po stenách a zdá sa, že rozmýšľa',
      en: 'Mutant mould: it grows on the walls and seems to be thinking',
    },
    coveredBy: ['science', 'medic'],
  },
  {
    id: 'threat-mutiny',
    text: {
      ru: 'Бунт: половина бункера требует выборов, вторая — ужина',
      sk: 'Vzbura: polovica bunkra žiada voľby, druhá polovica večeru',
      en: 'Mutiny: half the bunker demands elections, the other half demands dinner',
    },
    coveredBy: ['leader', 'defense'],
  },
  {
    id: 'threat-extinction',
    text: {
      ru: 'Вымирание: если некому продолжить род, бункер спасает никого',
      sk: 'Vymretie: ak nemá kto pokračovať v rode, bunker zachraňuje nikoho',
      en: 'Extinction: if nobody can carry on the line, the bunker is saving no one',
    },
    coveredBy: ['fertile'],
  },
  {
    id: 'threat-flood',
    text: {
      ru: 'Затопление: нижний уровень превратился в бассейн',
      sk: 'Zaplavenie: dolné podlažie sa zmenilo na bazén',
      en: 'Flooding: the lower level has turned into a swimming pool',
    },
    coveredBy: ['engineer', 'craft'],
  },
  {
    id: 'threat-radiation-sickness',
    text: {
      ru: 'Лучевая болезнь: у всех выпадают волосы, кроме лысого',
      sk: 'Choroba z ožiarenia: všetkým padajú vlasy, okrem plešatého',
      en: 'Radiation sickness: everyone is losing hair except the bald one',
    },
    coveredBy: ['medic', 'science'],
  },
  {
    id: 'threat-cold',
    text: {
      ru: 'Холод: батареи ледяные, все спят в одной куче',
      sk: 'Zima: radiátory sú ľadové a všetci spia na jednej kope',
      en: 'Freezing cold: radiators are icy, everyone sleeps in one pile',
    },
    coveredBy: ['power', 'craft'],
  },
  {
    id: 'threat-rats',
    text: {
      ru: 'Крысы размером с таксу: они хотят ваши консервы',
      sk: 'Potkany veľké ako jazvečík: chcú vaše konzervy',
      en: 'Rats the size of dachshunds: they want your tins',
    },
    coveredBy: ['defense', 'craft'],
  },
  {
    id: 'threat-food-poisoning',
    text: {
      ru: 'Отравление: банка тушёнки 1983 года оказалась ошибкой',
      sk: 'Otrava: konzerva mäsa z roku 1983 bola chyba',
      en: 'Food poisoning: the 1983 tin of stew was a mistake',
    },
    coveredBy: ['medic', 'food'],
  },
  {
    id: 'threat-lost-outside',
    text: {
      ru: 'Потеря ориентиров: снаружи всё изменилось, карта бесполезна',
      sk: 'Strata orientácie: vonku sa všetko zmenilo a mapa je na nič',
      en: 'Lost bearings: everything outside has changed and the map is useless',
    },
    coveredBy: ['comms', 'science'],
  },
  {
    id: 'threat-power-struggle',
    text: {
      ru: 'Борьба за власть: трое объявили себя начальником бункера',
      sk: 'Boj o moc: traja sa vyhlásili za veliteľa bunkra',
      en: 'Power struggle: three people have declared themselves bunker chief',
    },
    coveredBy: ['leader', 'morale'],
  },
]
