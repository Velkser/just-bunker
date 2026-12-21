import type { Card } from './Card.ts'

export const professions: Card[] = [
  {
    id: 'prof-surgeon',
    text: {
      ru: 'Хирург, 20 лет стажа, падает в обморок при виде крови',
      sk: 'Chirurg, 20 rokov praxe, pri pohľade na krv odpadne',
      en: 'Surgeon, 20 years in practice, faints at the sight of blood',
    },
    tags: ['medic'],
  },
  {
    id: 'prof-paramedic',
    text: {
      ru: 'Фельдшер скорой, однажды принимал роды в лифте',
      sk: 'Záchranár, raz pomáhal pri pôrode vo výťahu',
      en: 'Paramedic, once delivered a baby in a lift',
    },
    tags: ['medic'],
  },
  {
    id: 'prof-dentist',
    text: {
      ru: 'Стоматолог, 12 лет стажа, привёз с собой свою бормашину',
      sk: 'Zubár, 12 rokov praxe, priniesol si vlastnú vŕtačku',
      en: 'Dentist, 12 years in practice, brought their own drill',
    },
    tags: ['medic'],
  },
  {
    id: 'prof-vet',
    text: {
      ru: 'Ветеринар, лечил всех — от хомяков до циркового слона',
      sk: 'Veterinár, liečil všetkých od škrečkov po cirkusového slona',
      en: 'Vet, has treated everyone from hamsters to a circus elephant',
    },
    tags: ['medic'],
  },
  {
    id: 'prof-pharmacist',
    text: {
      ru: 'Фармацевт, разбирает любой врачебный почерк',
      sk: 'Lekárnik, prečíta aj ten najškaredší lekársky rukopis',
      en: 'Pharmacist, can read any doctor\'s handwriting',
    },
    tags: ['medic', 'science'],
  },
  {
    id: 'prof-nurse',
    text: {
      ru: 'Медсестра реанимации, ставит капельницу в полной темноте',
      sk: 'Sestra z ARO, zavedie infúziu aj v úplnej tme',
      en: 'ICU nurse, can put in an IV in complete darkness',
    },
    tags: ['medic'],
  },
  {
    id: 'prof-electrician',
    text: {
      ru: 'Электрик, 15 лет стажа, током ни разу не било (по его словам)',
      sk: 'Elektrikár, 15 rokov praxe, prúd ho ešte nikdy nekopol (vraj)',
      en: 'Electrician, 15 years on the job, never been shocked (allegedly)',
    },
    tags: ['engineer', 'power'],
  },
  {
    id: 'prof-plumber',
    text: {
      ru: 'Сантехник, слышит протечку через три стены',
      sk: 'Inštalatér, počuje kvapkanie cez tri steny',
      en: 'Plumber, can hear a leak through three walls',
    },
    tags: ['engineer', 'water'],
  },
  {
    id: 'prof-mechanic',
    text: {
      ru: 'Автомеханик, чинит всё скотчем и крепким словом',
      sk: 'Automechanik, opraví všetko lepiacou páskou a silným slovom',
      en: 'Car mechanic, fixes everything with duct tape and strong language',
    },
    tags: ['engineer', 'craft'],
  },
  {
    id: 'prof-nuclear-engineer',
    text: {
      ru: 'Инженер АЭС на пенсии, скучает по своему реактору',
      sk: 'Inžinier jadrovej elektrárne na dôchodku, cnie sa mu za reaktorom',
      en: 'Retired nuclear plant engineer who misses his reactor',
    },
    tags: ['engineer', 'power', 'science'],
  },
  {
    id: 'prof-solar-installer',
    text: {
      ru: 'Монтажник солнечных панелей, загорел только с одной стороны',
      sk: 'Montážnik solárnych panelov, opálený iba z jednej strany',
      en: 'Solar panel installer, tanned on one side only',
    },
    tags: ['power'],
  },
  {
    id: 'prof-generator-repairman',
    text: {
      ru: 'Мастер по генераторам, засыпает только под гул дизеля',
      sk: 'Opravár generátorov, zaspí iba pri hukote dieselového motora',
      en: 'Generator repairman, can only fall asleep to the hum of a diesel engine',
    },
    tags: ['power', 'engineer'],
  },
  {
    id: 'prof-lineman',
    text: {
      ru: 'Монтёр ЛЭП, 17 лет лазил по опорам, на земле ему скучно',
      sk: 'Montér elektrického vedenia, 17 rokov liezol po stĺpoch, na zemi sa nudí',
      en: 'Power line worker, 17 years up pylons, finds the ground boring',
    },
    tags: ['power'],
  },
  {
    id: 'prof-farmer',
    text: {
      ru: 'Фермер, 30 лет стажа, разговаривает с картошкой — и она растёт',
      sk: 'Farmár, 30 rokov praxe, rozpráva sa so zemiakmi — a tie rastú',
      en: 'Farmer, 30 years on the land, talks to potatoes — and they grow',
    },
    tags: ['food'],
  },
  {
    id: 'prof-chef',
    text: {
      ru: 'Шеф-повар, превращает тушёнку в ресторанное блюдо',
      sk: 'Šéfkuchár, z obyčajnej konzervy vyčaruje reštauračné jedlo',
      en: 'Head chef, turns canned stew into fine dining',
    },
    tags: ['food', 'morale'],
  },
  {
    id: 'prof-baker',
    text: {
      ru: 'Пекарь, встаёт в четыре утра даже в отпуске',
      sk: 'Pekár, vstáva o štvrtej ráno aj na dovolenke',
      en: 'Baker, gets up at 4 a.m. even on holiday',
    },
    tags: ['food'],
  },
  {
    id: 'prof-fisherman',
    text: {
      ru: 'Рыбак, врёт о размере улова, но рыбу всё-таки ловит',
      sk: 'Rybár, klame o veľkosti úlovku, ale ryby naozaj chytá',
      en: 'Fisherman, lies about the size of the catch but does catch fish',
    },
    tags: ['food'],
  },
  {
    id: 'prof-beekeeper',
    text: {
      ru: 'Пасечник, пчёлы его не жалят, а вот люди — бывает',
      sk: 'Včelár, včely ho nepichajú, ľudia občas áno',
      en: 'Beekeeper, bees never sting him, people sometimes do',
    },
    tags: ['food'],
  },
  {
    id: 'prof-agronomist',
    text: {
      ru: 'Агроном, вырастила помидоры на подоконнике общежития',
      sk: 'Agronómka, vypestovala paradajky na parapete internátu',
      en: 'Agronomist, grew tomatoes on a dorm windowsill',
    },
    tags: ['food', 'science'],
  },
  {
    id: 'prof-gamekeeper',
    text: {
      ru: 'Егерь, читает звериные следы, как утреннюю газету',
      sk: 'Horár, číta stopy zveri ako ranné noviny',
      en: 'Gamekeeper, reads animal tracks like the morning paper',
    },
    tags: ['food', 'defense'],
  },
  {
    id: 'prof-hydrologist',
    text: {
      ru: 'Гидролог, найдёт воду даже в пустыне — проверено в Египте',
      sk: 'Hydrológ, nájde vodu aj na púšti — overené v Egypte',
      en: 'Hydrologist, finds water even in a desert — tested in Egypt',
    },
    tags: ['water', 'science'],
  },
  {
    id: 'prof-well-digger',
    text: {
      ru: 'Колодезник, выкопал колодцы в трёх районах',
      sk: 'Studniar, vykopal studne v troch okresoch',
      en: 'Well digger, has dug wells across three districts',
    },
    tags: ['water', 'craft'],
  },
  {
    id: 'prof-water-plant-operator',
    text: {
      ru: 'Оператор водоочистной станции, пьёт только то, что сам отфильтровал',
      sk: 'Operátor úpravne vody, pije iba to, čo sám prefiltroval',
      en: 'Water treatment operator, drinks only what he has filtered himself',
    },
    tags: ['water', 'engineer'],
  },
  {
    id: 'prof-sommelier',
    text: {
      ru: 'Сомелье, с закрытыми глазами отличает водопроводную воду от родниковой',
      sk: 'Somelier, so zavretými očami rozozná vodu z kohútika od pramenitej',
      en: 'Sommelier, can tell tap water from spring water blindfolded',
    },
    tags: ['water'],
  },
  {
    id: 'prof-soldier',
    text: {
      ru: 'Контрактник, 8 лет службы, заправляет кровать по линейке',
      sk: 'Vojak z povolania, 8 rokov služby, posteľ si ustiela podľa pravítka',
      en: 'Career soldier, 8 years served, makes the bed with a ruler',
    },
    tags: ['defense'],
  },
  {
    id: 'prof-security-guard',
    text: {
      ru: 'Охранник торгового центра, 10 лет никого не пускал',
      sk: 'Strážnik v nákupnom centre, 10 rokov nikoho nepustil dnu',
      en: 'Shopping mall security guard, hasn\'t let anyone in for 10 years',
    },
    tags: ['defense'],
  },
  {
    id: 'prof-police-officer',
    text: {
      ru: 'Участковый, знает всех в районе по кличкам их собак',
      sk: 'Okrskár, pozná všetkých v štvrti podľa mien ich psov',
      en: 'Beat cop, knows everyone in the area by their dogs\' names',
    },
    tags: ['defense', 'leader'],
  },
  {
    id: 'prof-firefighter',
    text: {
      ru: 'Пожарный, 14 лет стажа, котов с деревьев снимал чаще, чем тушил пожары',
      sk: 'Hasič, 14 rokov praxe, zachránil viac mačiek zo stromov ako uhasil požiarov',
      en: 'Firefighter, 14 years, rescued more cats from trees than put out fires',
    },
    tags: ['defense'],
  },
  {
    id: 'prof-bodyguard',
    text: {
      ru: 'Телохранитель поп-звезды, умеет грозно молчать часами',
      sk: 'Osobný strážca popovej hviezdy, vie hodiny hrozivo mlčať',
      en: 'Pop star\'s bodyguard, can stand in menacing silence for hours',
    },
    tags: ['defense'],
  },
  {
    id: 'prof-clown',
    text: {
      ru: 'Клоун на детских праздниках, 9 лет стажа, без грима его никто не узнаёт',
      sk: 'Klaun na detských oslavách, 9 rokov praxe, bez mejkapu ho nikto nespozná',
      en: 'Kids\' party clown, 9 years, nobody recognises him without the make-up',
    },
    tags: ['morale'],
  },
  {
    id: 'prof-stand-up-comic',
    text: {
      ru: 'Стендап-комик, шутит про бункер с первой минуты',
      sk: 'Stand-up komik, vtipkuje o bunkri od prvej minúty',
      en: 'Stand-up comic, has been joking about the bunker since minute one',
    },
    tags: ['morale', 'chaos'],
  },
  {
    id: 'prof-priest',
    text: {
      ru: 'Сельский священник, готов исповедовать даже по рации',
      sk: 'Dedinský farár, spovedá aj cez vysielačku',
      en: 'Village priest, happy to hear confession over the radio',
    },
    tags: ['morale'],
  },
  {
    id: 'prof-psychologist',
    text: {
      ru: 'Психолог, 11 лет практики, на всё отвечает «и что вы при этом чувствуете?»',
      sk: 'Psychológ, 11 rokov praxe, na všetko odpovedá „a čo pri tom cítite?“',
      en: 'Psychologist, 11 years in practice, answers everything with “and how does that make you feel?”',
    },
    tags: ['morale', 'medic'],
  },
  {
    id: 'prof-accordionist',
    text: {
      ru: 'Баянист, знает наизусть 400 песен и не стесняется',
      sk: 'Harmonikár, vie naspamäť 400 pesničiek a nehanbí sa',
      en: 'Accordion player, knows 400 songs by heart and isn\'t shy',
    },
    tags: ['morale'],
  },
  {
    id: 'prof-kindergarten-teacher',
    text: {
      ru: 'Воспитательница детского сада, уложит спать кого угодно за пять минут',
      sk: 'Učiteľka v škôlke, uspí kohokoľvek za päť minút',
      en: 'Kindergarten teacher, can get anyone down for a nap in five minutes',
    },
    tags: ['morale', 'leader'],
  },
  {
    id: 'prof-mime',
    text: {
      ru: 'Мим, семь лет молчит и на работе, и дома',
      sk: 'Mím, sedem rokov mlčí v práci aj doma',
      en: 'Mime, hasn\'t said a word at work or at home for seven years',
    },
    tags: ['morale', 'chaos'],
  },
  {
    id: 'prof-chemist',
    text: {
      ru: 'Химик-технолог, 18 лет на заводе, брови ещё отрастают',
      sk: 'Chemik, 18 rokov vo fabrike, obočie mu ešte dorastá',
      en: 'Industrial chemist, 18 years at the plant, eyebrows still growing back',
    },
    tags: ['science'],
  },
  {
    id: 'prof-microbiologist',
    text: {
      ru: 'Микробиолог, назвала плесень в холодильнике в честь мамы',
      sk: 'Mikrobiologička, pleseň vo svojej chladničke pomenovala po mame',
      en: 'Microbiologist, named the mould in her fridge after her mum',
    },
    tags: ['science', 'medic'],
  },
  {
    id: 'prof-physicist',
    text: {
      ru: 'Физик-теоретик, объяснит конец света формулой, но лампочку не вкрутит',
      sk: 'Teoretický fyzik, koniec sveta vysvetlí vzorcom, ale žiarovku nezaskrutkuje',
      en: 'Theoretical physicist, can explain the apocalypse with a formula but can\'t change a light bulb',
    },
    tags: ['science'],
  },
  {
    id: 'prof-geologist',
    text: {
      ru: 'Геолог, лизнёт камень — и скажет, что это за камень',
      sk: 'Geológ, oblizne kameň a povie, čo je zač',
      en: 'Geologist, licks a rock and tells you what it is',
    },
    tags: ['science', 'water'],
  },
  {
    id: 'prof-radio-operator',
    text: {
      ru: 'Радист, 25 лет в эфире, во сне говорит азбукой Морзе',
      sk: 'Rádiooperátor, 25 rokov vo vysielaní, zo sna hovorí morzeovkou',
      en: 'Radio operator, 25 years on air, talks in Morse code in his sleep',
    },
    tags: ['comms'],
  },
  {
    id: 'prof-tower-technician',
    text: {
      ru: 'Монтажник вышек связи, высоты не боится, боится телефонных звонков',
      sk: 'Montážnik vysielačov, výšok sa nebojí, bojí sa telefonátov',
      en: 'Cell tower technician, not afraid of heights, terrified of phone calls',
    },
    tags: ['comms', 'engineer'],
  },
  {
    id: 'prof-sysadmin',
    text: {
      ru: 'Системный администратор, первым делом спросил пароль от вайфая',
      sk: 'Systémový administrátor, ako prvé sa spýtal na heslo od wifi',
      en: 'Sysadmin, first question was the wifi password',
    },
    tags: ['comms', 'engineer'],
  },
  {
    id: 'prof-journalist',
    text: {
      ru: 'Журналистка, уже пишет репортаж «Как я попала в бункер»',
      sk: 'Novinárka, už píše reportáž „Ako som sa dostala do bunkra“',
      en: 'Journalist, already writing the feature “How I Got Into the Bunker”',
    },
    tags: ['comms'],
  },
  {
    id: 'prof-translator',
    text: {
      ru: 'Переводчик с семи языков, включая жестовый',
      sk: 'Prekladateľ zo siedmich jazykov vrátane posunkového',
      en: 'Translator of seven languages, sign language included',
    },
    tags: ['comms'],
  },
  {
    id: 'prof-carpenter',
    text: {
      ru: 'Плотник, 22 года стажа, все десять пальцев на месте',
      sk: 'Tesár, 22 rokov praxe, všetkých desať prstov na mieste',
      en: 'Carpenter, 22 years on the job, all ten fingers intact',
    },
    tags: ['craft'],
  },
  {
    id: 'prof-welder',
    text: {
      ru: 'Сварщик, сварит что угодно, даже сосиски',
      sk: 'Zvárač, zvarí čokoľvek, dokonca aj párky',
      en: 'Welder, can weld anything, sausages included',
    },
    tags: ['craft', 'engineer'],
  },
  {
    id: 'prof-seamstress',
    text: {
      ru: 'Швея, сошьёт костюм химзащиты из штор',
      sk: 'Krajčírka, zo závesov ušije ochranný oblek',
      en: 'Seamstress, can sew a hazmat suit out of curtains',
    },
    tags: ['craft'],
  },
  {
    id: 'prof-blacksmith',
    text: {
      ru: 'Кузнец, по выходным куёт мечи для ролевиков',
      sk: 'Kováč, cez víkendy kuje meče pre šermiarov',
      en: 'Blacksmith, forges swords for re-enactors at weekends',
    },
    tags: ['craft', 'defense'],
  },
  {
    id: 'prof-foreman',
    text: {
      ru: 'Прораб, построил полгорода, и половина ещё стоит',
      sk: 'Stavbyvedúci, postavil pol mesta a polovica ešte stojí',
      en: 'Site foreman, built half the town and half of that is still standing',
    },
    tags: ['craft', 'leader'],
  },
  {
    id: 'prof-middle-manager',
    text: {
      ru: 'Менеджер среднего звена, проводит планёрки даже во время апокалипсиса',
      sk: 'Manažér stredného stupňa, zvoláva porady aj počas apokalypsy',
      en: 'Middle manager, schedules stand-ups even during the apocalypse',
    },
    tags: ['leader'],
  },
  {
    id: 'prof-school-principal',
    text: {
      ru: 'Директор школы, 20 лет держит в узде 800 детей',
      sk: 'Riaditeľka školy, 20 rokov drží na uzde 800 detí',
      en: 'School principal, has kept 800 kids in line for 20 years',
    },
    tags: ['leader', 'morale'],
  },
  {
    id: 'prof-ship-captain',
    text: {
      ru: 'Капитан дальнего плавания, покинет бункер последним',
      sk: 'Kapitán diaľkovej plavby, bunker opustí ako posledný',
      en: 'Ocean-going captain, will be the last to leave the bunker',
    },
    tags: ['leader', 'comms'],
  },
  {
    id: 'prof-village-mayor',
    text: {
      ru: 'Глава посёлка, три срока подряд, обещает каждому отдельную койку',
      sk: 'Starosta obce, tri volebné obdobia za sebou, každému sľubuje vlastnú posteľ',
      en: 'Village mayor, three terms running, promises everyone their own bunk',
    },
    tags: ['leader', 'chaos'],
  },
  {
    id: 'prof-airline-pilot',
    text: {
      ru: 'Пилот гражданской авиации, 6000 часов налёта, самолёта нет',
      sk: 'Pilot dopravného lietadla, 6 000 nalietaných hodín, lietadlo nemá',
      en: 'Airline pilot, 6,000 flight hours, no plane',
    },
    tags: ['leader'],
  },
  {
    id: 'prof-lawyer',
    text: {
      ru: 'Адвокат, 15 лет практики, уже составила договор на места в бункере',
      sk: 'Advokátka, 15 rokov praxe, už spísala zmluvu o miestach v bunkri',
      en: 'Lawyer, 15 years in practice, has already drafted a bunker seating contract',
    },
    tags: [],
  },
  {
    id: 'prof-accountant',
    text: {
      ru: 'Бухгалтер, пересчитала запасы тушёнки до последней банки',
      sk: 'Účtovníčka, zrátala zásoby konzerv do poslednej plechovky',
      en: 'Accountant, has counted the canned food down to the last tin',
    },
    tags: [],
  },
  {
    id: 'prof-influencer',
    text: {
      ru: 'Блогер-миллионник, снимает сторис прямо из укрытия',
      sk: 'Influencerka s miliónom sledovateľov, natáča stories priamo z úkrytu',
      en: 'Influencer with a million followers, filming stories from the shelter',
    },
    tags: ['chaos'],
  },
  {
    id: 'prof-astrologer',
    text: {
      ru: 'Астролог, уверяет, что конец света был в его гороскопе',
      sk: 'Astrológ, tvrdí, že koniec sveta mal v horoskope',
      en: 'Astrologer, insists the apocalypse was in his horoscope',
    },
    tags: ['chaos'],
  },
  {
    id: 'prof-crypto-trader',
    text: {
      ru: 'Криптотрейдер, всё ещё проверяет курс, хотя интернета нет',
      sk: 'Kryptoobchodník, stále kontroluje kurz, hoci internet nie je',
      en: 'Crypto trader, still checking the price though the internet is gone',
    },
    tags: ['chaos'],
  },
]
