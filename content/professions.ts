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
    art: 'A scalpel-holding glove-clad figure in a heap on the operating-room floor, a single red droplet beside them.',
  },
  {
    id: 'prof-paramedic',
    text: {
      ru: 'Фельдшер скорой, роды в лифте — коронный номер',
      sk: 'Záchranár, pôrod vo výťahu patrí k obľúbeným kúskom',
      en: 'Paramedic, once delivered a baby in a lift',
    },
    tags: ['medic'],
    art: 'A stretcher squeezed into a tiny lift, a diaper bag and a stork-shaped balloon floating overhead.',
  },
  {
    id: 'prof-dentist',
    text: {
      ru: 'Стоматолог, 12 лет стажа, в багаже своя бормашина',
      sk: 'Zubár, 12 rokov praxe, v batožine vlastná vŕtačka',
      en: 'Dentist, 12 years in practice, brought their own drill',
    },
    tags: ['medic'],
    art: 'A giant dental drill strapped to a rucksack like a camping tool, with a toothbrush as a trekking pole.',
  },
  {
    id: 'prof-vet',
    text: {
      ru: 'Ветеринар, пациенты — от хомяков до циркового слона',
      sk: 'Veterinár, pacienti od škrečkov po cirkusového slona',
      en: 'Vet, has treated everyone from hamsters to a circus elephant',
    },
    tags: ['medic'],
    art: 'A tiny hamster wearing a stethoscope sits next to a circus elephant holding a thermometer.',
  },
  {
    id: 'prof-pharmacist',
    text: {
      ru: 'Фармацевт, разбирает любой врачебный почерк',
      sk: 'Lekárnik, prečíta aj ten najškaredší lekársky rukopis',
      en: 'Pharmacist, can read any doctor\'s handwriting',
    },
    tags: ['medic', 'science'],
    art: 'A magnifying glass over an illegible scribbled prescription with a pill bottle nearby.',
  },
  {
    id: 'prof-nurse',
    text: {
      ru: 'Реанимационный медик, ставит капельницу в полной темноте',
      sk: 'Zdravotník z ARO, zavedie infúziu aj v úplnej tme',
      en: 'ICU nurse, can put in an IV in complete darkness',
    },
    tags: ['medic'],
    art: 'A hand holding an IV drip bag glowing like a lantern in a pitch-dark corridor.',
  },
  {
    id: 'prof-electrician',
    text: {
      ru: 'Электрик, 15 лет стажа, током ни разу не било (по слухам)',
      sk: 'Elektrikár, 15 rokov praxe, úraz prúdom zatiaľ žiadny (vraj)',
      en: 'Electrician, 15 years on the job, never been shocked (allegedly)',
    },
    tags: ['engineer', 'power'],
    art: 'A rubber-gloved hand holding a lightning bolt like a tame snake, with singed ceiling beyond.',
  },
  {
    id: 'prof-plumber',
    text: {
      ru: 'Сантехник, слышит протечку через три стены',
      sk: 'Inštalatér, počuje kvapkanie cez tri steny',
      en: 'Plumber, can hear a leak through three walls',
    },
    tags: ['engineer', 'water'],
    art: 'A big ear pressed against a brick wall with a water droplet falling through three layers of walls.',
  },
  {
    id: 'prof-mechanic',
    text: {
      ru: 'Автомеханик, чинит всё скотчем и крепким словом',
      sk: 'Automechanik, opraví všetko lepiacou páskou a silným slovom',
      en: 'Car mechanic, fixes everything with duct tape and strong language',
    },
    tags: ['engineer', 'craft'],
    art: 'A car held together by rolls of duct tape and a wrench with a flaming speech bubble shape.',
  },
  {
    id: 'prof-nuclear-engineer',
    text: {
      ru: 'Инженер АЭС на пенсии, скучает по своему реактору',
      sk: 'Inžinier jadrovej elektrárne na dôchodku, cnie sa mu za reaktorom',
      en: 'Retired nuclear plant engineer who misses their reactor',
    },
    tags: ['engineer', 'power', 'science'],
    art: 'A retired figure in a deck chair hugging a small cooling-tower model like a teddy bear.',
  },
  {
    id: 'prof-solar-installer',
    text: {
      ru: 'Монтажник солнечных панелей, загар только с одной стороны',
      sk: 'Montážnik solárnych panelov, opálenie iba z jednej strany',
      en: 'Solar panel installer, tanned on one side only',
    },
    tags: ['power'],
    art: 'A figure on a roof between solar panels, half the body sunburnt red, half pale.',
  },
  {
    id: 'prof-generator-repairman',
    text: {
      ru: 'Мастер по генераторам, засыпает только под гул дизеля',
      sk: 'Opravár generátorov, zaspí iba pri hukote dieselového motora',
      en: 'Generator repairman, can only fall asleep to the hum of a diesel engine',
    },
    tags: ['power', 'engineer'],
    art: 'A figure sleeping peacefully curled up on a rumbling diesel generator with a pillow.',
  },
  {
    id: 'prof-lineman',
    text: {
      ru: 'Монтёр ЛЭП, 17 лет на опорах, на земле скучно',
      sk: 'Montér elektrického vedenia, 17 rokov na stĺpoch, na zemi sa nudí',
      en: 'Power line worker, 17 years up pylons, finds the ground boring',
    },
    tags: ['power'],
    art: 'A figure sitting calmly on top of a tall pylon, legs dangling, bored by the empty ground below.',
  },
  {
    id: 'prof-farmer',
    text: {
      ru: 'Фермер, 30 лет стажа, разговаривает с картошкой — и она растёт',
      sk: 'Farmár, 30 rokov praxe, rozpráva sa so zemiakmi — a tie rastú',
      en: 'Farmer, 30 years on the land, talks to potatoes — and they grow',
    },
    tags: ['food'],
    art: 'A potato with tiny ears listening to a figure kneeling in a field, sprouts growing upward.',
  },
  {
    id: 'prof-chef',
    text: {
      ru: 'Шеф-повар, превращает тушёнку в ресторанное блюдо',
      sk: 'Šéfkuchár, z obyčajnej konzervy vyčaruje reštauračné jedlo',
      en: 'Head chef, turns canned stew into fine dining',
    },
    tags: ['food', 'morale'],
    art: 'A tin of canned stew on a fancy plate topped with a tweezers-placed parsley sprig under a cloche.',
  },
  {
    id: 'prof-baker',
    text: {
      ru: 'Пекарь, встаёт в четыре утра даже в отпуске',
      sk: 'Pekár, vstáva o štvrtej ráno aj na dovolenke',
      en: 'Baker, gets up at 4 a.m. even on holiday',
    },
    tags: ['food'],
    art: 'A rooster perched on a bread loaf beside a bedside alarm clock reading before dawn.',
  },
  {
    id: 'prof-fisherman',
    text: {
      ru: 'Рыбак, врёт о размере улова, но рыбу всё-таки ловит',
      sk: 'Rybár, klame o veľkosti úlovku, ale ryby naozaj chytá',
      en: 'Fisherman, lies about the size of the catch but does catch fish',
    },
    tags: ['food'],
    art: 'A tiny fish on a hook beside a huge outstretched pair of arms showing a gigantic imaginary size.',
  },
  {
    id: 'prof-beekeeper',
    text: {
      ru: 'Пасечник, пчёлы не жалят, а вот люди — бывает',
      sk: 'Včelár, včely nepichajú, ľudia občas áno',
      en: 'Beekeeper, bees never sting, people sometimes do',
    },
    tags: ['food'],
    art: 'A figure in a veil calmly surrounded by a friendly bee cloud while a bandaged arm waves in the corner.',
  },
  {
    id: 'prof-agronomist',
    text: {
      ru: 'Агроном, помидоры на подоконнике общежития дают урожай',
      sk: 'Agronóm, paradajky na parapete internátu rodia úrodu',
      en: 'Agronomist, grew tomatoes on a dorm windowsill',
    },
    tags: ['food', 'science'],
    art: 'Tomato plants growing in a row of mugs on a dormitory windowsill, with a tiny watering can.',
  },
  {
    id: 'prof-gamekeeper',
    text: {
      ru: 'Егерь, читает звериные следы, как утреннюю газету',
      sk: 'Horár, číta stopy zveri ako ranné noviny',
      en: 'Gamekeeper, reads animal tracks like the morning paper',
    },
    tags: ['food', 'defense'],
    art: 'A magnifying glass over animal footprints in mud arranged like columns of a newspaper.',
  },
  {
    id: 'prof-hydrologist',
    text: {
      ru: 'Гидролог, найдёт воду даже в пустыне — проверено в Египте',
      sk: 'Hydrológ, nájde vodu aj na púšti — overené v Egypte',
      en: 'Hydrologist, finds water even in a desert — tested in Egypt',
    },
    tags: ['water', 'science'],
    art: 'A forked divining rod pointing at a sand dune with a droplet and a pyramid in the distance.',
  },
  {
    id: 'prof-well-digger',
    text: {
      ru: 'Колодезник, на счету колодцы в трёх районах',
      sk: 'Studniar, na konte studne v troch okresoch',
      en: 'Well digger, has dug wells across three districts',
    },
    tags: ['water', 'craft'],
    art: 'Three wells in a row, each with a bucket on a rope and a shovel stuck in the soil.',
  },
  {
    id: 'prof-water-plant-operator',
    text: {
      ru: 'Оператор водоочистной станции, пьёт только воду из собственного фильтра',
      sk: 'Operátor úpravne vody, pije iba vodu z vlastného filtra',
      en: 'Water treatment operator, drinks only what they have filtered themselves',
    },
    tags: ['water', 'engineer'],
    art: 'A figure holding a cup under a homemade filter made of pipes, coffee cone and gauze.',
  },
  {
    id: 'prof-sommelier',
    text: {
      ru: 'Сомелье, с закрытыми глазами отличает водопроводную воду от родниковой',
      sk: 'Somelier, so zavretými očami rozozná vodu z kohútika od pramenitej',
      en: 'Sommelier, can tell tap water from spring water blindfolded',
    },
    tags: ['water'],
    art: 'A blindfolded figure sniffing a wine glass filled with tap water, a garden hose beside it.',
  },
  {
    id: 'prof-soldier',
    text: {
      ru: 'Контрактник, 8 лет службы, заправляет кровать по линейке',
      sk: 'Vojak z povolania, 8 rokov služby, posteľ si ustiela podľa pravítka',
      en: 'Career soldier, 8 years served, makes the bed with a ruler',
    },
    tags: ['defense'],
    art: 'A perfectly made bunk bed with razor-straight corners and a ruler laid across the blanket.',
  },
  {
    id: 'prof-security-guard',
    text: {
      ru: 'Охранник торгового центра, 10 лет никто не прошёл мимо',
      sk: 'Strážnik v nákupnom centre, 10 rokov nikto neprešiel dnu',
      en: 'Shopping mall security guard, hasn\'t let anyone in for 10 years',
    },
    tags: ['defense'],
    art: 'A figure planted before a shopping-mall revolving door with arms crossed, tumbleweed rolling past.',
  },
  {
    id: 'prof-police-officer',
    text: {
      ru: 'Участковый, знает всех в районе по кличкам их собак',
      sk: 'Okrskár, pozná všetkých v štvrti podľa mien ich psov',
      en: 'Beat cop, knows everyone in the area by their dogs\' names',
    },
    tags: ['defense', 'leader'],
    art: 'A cap and notepad beside a row of different dogs on leashes, each wearing a name tag shape.',
  },
  {
    id: 'prof-firefighter',
    text: {
      ru: 'Пожарный, 14 лет стажа, котов с деревьев снято больше, чем пожаров потушено',
      sk: 'Hasič, 14 rokov praxe, mačiek zo stromov zachránených viac ako uhasených požiarov',
      en: 'Firefighter, 14 years, rescued more cats from trees than put out fires',
    },
    tags: ['defense'],
    art: 'A fire truck ladder extended to a tree where a smug cat sits, while a tiny flame burns unnoticed.',
  },
  {
    id: 'prof-bodyguard',
    text: {
      ru: 'Телохранитель поп-звезды, умеет грозно молчать часами',
      sk: 'Osobný strážca popovej hviezdy, vie hodiny hrozivo mlčať',
      en: 'Pop star\'s bodyguard, can stand in menacing silence for hours',
    },
    tags: ['defense'],
    art: 'A broad-shouldered silhouette in sunglasses standing rigid beside a glittering star-shaped microphone.',
  },
  {
    id: 'prof-clown',
    text: {
      ru: 'Клоун на детских праздниках, 9 лет стажа, без грима никто не узнаёт',
      sk: 'Klaun na detských oslavách, 9 rokov praxe, bez mejkapu nikto nespozná',
      en: 'Kids\' party clown, 9 years, nobody recognises them without the make-up',
    },
    tags: ['morale'],
    art: 'A party clown mask resting on a table beside an ordinary face-less head in a plain jumper.',
  },
  {
    id: 'prof-stand-up-comic',
    text: {
      ru: 'Стендап-комик, шутит про бункер с первой минуты',
      sk: 'Stand-up komik, vtipkuje o bunkri od prvej minúty',
      en: 'Stand-up comic, has been joking about the bunker since minute one',
    },
    tags: ['morale', 'chaos'],
    art: 'A microphone on a stand in a cramped bunker corridor, a single spotlight and a rimshot drum.',
  },
  {
    id: 'prof-priest',
    text: {
      ru: 'Сельский священник, готов исповедовать даже по рации',
      sk: 'Dedinský farár, spovedá aj cez vysielačku',
      en: 'Village priest, happy to hear confession over the radio',
    },
    tags: ['morale'],
    art: 'A village chapel with a radio antenna on the roof and a confession booth wired with cables.',
  },
  {
    id: 'prof-psychologist',
    text: {
      ru: 'Психолог, 11 лет практики, на всё отвечает «и что вы при этом чувствуете?»',
      sk: 'Psychológ, 11 rokov praxe, na všetko odpovedá „a čo pri tom cítite?“',
      en: 'Psychologist, 11 years in practice, answers everything with “and how does that make you feel?”',
    },
    tags: ['morale', 'medic'],
    art: 'A couch with a lying figure and a notepad whose pages are covered with question-mark swirls.',
  },
  {
    id: 'prof-accordionist',
    text: {
      ru: 'Баянист, знает наизусть 400 песен и не стесняется',
      sk: 'Harmonikár, vie naspamäť 400 pesničiek a nehanbí sa',
      en: 'Accordion player, knows 400 songs by heart and isn\'t shy',
    },
    tags: ['morale'],
    art: 'An accordion stretched wide with musical notes flying out of it like startled birds.',
  },
  {
    id: 'prof-kindergarten-teacher',
    text: {
      ru: 'Воспитатель детского сада, уложит спать кого угодно за пять минут',
      sk: 'Učiteľ v škôlke, uspí kohokoľvek za päť minút',
      en: 'Kindergarten teacher, can get anyone down for a nap in five minutes',
    },
    tags: ['morale', 'leader'],
    art: 'A line of sleeping bear-shaped toys in tiny beds with a figure holding a lullaby spoon.',
  },
  {
    id: 'prof-mime',
    text: {
      ru: 'Мим, семь лет молчит и на работе, и дома',
      sk: 'Mím, sedem rokov mlčí v práci aj doma',
      en: 'Mime, hasn\'t said a word at work or at home for seven years',
    },
    tags: ['morale', 'chaos'],
    art: 'A figure trapped in an invisible box, pressing palms against glass, with a padlock on the lips.',
  },
  {
    id: 'prof-chemist',
    text: {
      ru: 'Химик-технолог, 18 лет на заводе, брови ещё отрастают',
      sk: 'Chemik, 18 rokov vo fabrike, obočie ešte dorastá',
      en: 'Industrial chemist, 18 years at the plant, eyebrows still growing back',
    },
    tags: ['science'],
    art: 'A flask bubbling with smoke above a scorched head with two eyebrows drawn on with a pencil.',
  },
  {
    id: 'prof-microbiologist',
    text: {
      ru: 'Микробиолог, плесень в холодильнике носит имя мамы',
      sk: 'Mikrobiológ, pleseň v chladničke nesie meno mamy',
      en: 'Microbiologist, named the mould in the fridge after their mum',
    },
    tags: ['science', 'medic'],
    art: 'A petri dish with fuzzy green mould wearing a tiny birthday hat on a fridge shelf.',
  },
  {
    id: 'prof-physicist',
    text: {
      ru: 'Физик-теоретик, объяснит конец света формулой, но лампочку не вкрутит',
      sk: 'Teoretický fyzik, koniec sveta vysvetlí vzorcom, ale žiarovku nezaskrutkuje',
      en: 'Theoretical physicist, can explain the apocalypse with a formula but can\'t change a light bulb',
    },
    tags: ['science'],
    art: 'A blackboard of equations next to a light bulb on a stepladder that the figure stares at helplessly.',
  },
  {
    id: 'prof-geologist',
    text: {
      ru: 'Геолог, лизнёт камень — и скажет, что это за камень',
      sk: 'Geológ, oblizne kameň a povie, čo je zač',
      en: 'Geologist, licks a rock and tells you what it is',
    },
    tags: ['science', 'water'],
    art: 'A figure sticking out a tongue to lick a large boulder, with a hammer in the other hand.',
  },
  {
    id: 'prof-radio-operator',
    text: {
      ru: 'Радист, 25 лет в эфире, во сне говорит азбукой Морзе',
      sk: 'Rádiooperátor, 25 rokov vo vysielaní, zo sna hovorí morzeovkou',
      en: 'Radio operator, 25 years on air, talks in Morse code in their sleep',
    },
    tags: ['comms'],
    art: 'A sleeping figure with dots and dashes drifting from the mouth like bubbles next to a radio set.',
  },
  {
    id: 'prof-tower-technician',
    text: {
      ru: 'Монтажник вышек связи, высоты не боится, боится телефонных звонков',
      sk: 'Montážnik vysielačov, výšok sa nebojí, bojí sa telefonátov',
      en: 'Cell tower technician, not afraid of heights, terrified of phone calls',
    },
    tags: ['comms', 'engineer'],
    art: 'A figure sitting on top of a cell tower and clutching an old rotary phone in fear.',
  },
  {
    id: 'prof-sysadmin',
    text: {
      ru: 'Системный администратор, первый вопрос — пароль от вайфая',
      sk: 'Systémový administrátor, prvá otázka — heslo od wifi',
      en: 'Sysadmin, first question was the wifi password',
    },
    tags: ['comms', 'engineer'],
    art: 'A tangle of cables around a figure holding a router like a trophy while the bunker door shuts.',
  },
  {
    id: 'prof-journalist',
    text: {
      ru: 'Журналист, уже пишет репортаж «Бункер: день первый»',
      sk: 'Novinár, už píše reportáž „Bunker: deň prvý“',
      en: 'Journalist, already writing the feature “How I Got Into the Bunker”',
    },
    tags: ['comms'],
    art: 'A typewriter inside a bunker bunk with pages flying out and a camera hanging from a nail.',
  },
  {
    id: 'prof-translator',
    text: {
      ru: 'Переводчик с семи языков, включая жестовый',
      sk: 'Prekladateľ zo siedmich jazykov vrátane posunkového',
      en: 'Translator of seven languages, sign language included',
    },
    tags: ['comms'],
    art: 'A stack of seven dictionaries and two open hands signing, with a speech bubble sprouting from each.',
  },
  {
    id: 'prof-carpenter',
    text: {
      ru: 'Плотник, 22 года стажа, все десять пальцев на месте',
      sk: 'Tesár, 22 rokov praxe, všetkých desať prstov na mieste',
      en: 'Carpenter, 22 years on the job, all ten fingers intact',
    },
    tags: ['craft'],
    art: 'A wooden plank with a saw stuck in it and ten fingers held up proudly in a row.',
  },
  {
    id: 'prof-welder',
    text: {
      ru: 'Сварщик, сварит что угодно, даже сосиски',
      sk: 'Zvárač, zvarí čokoľvek, dokonca aj párky',
      en: 'Welder, can weld anything, sausages included',
    },
    tags: ['craft', 'engineer'],
    art: 'A welding mask beside two sausages joined by a bright weld bead on a metal table.',
  },
  {
    id: 'prof-seamstress',
    text: {
      ru: 'Портной, сошьёт костюм химзащиты из штор',
      sk: 'Krajčír, zo závesov ušije ochranný oblek',
      en: 'Seamstress, can sew a hazmat suit out of curtains',
    },
    tags: ['craft'],
    art: 'A hazmat suit stitched from floral curtains hanging on a mannequin with a sewing machine.',
  },
  {
    id: 'prof-blacksmith',
    text: {
      ru: 'Кузнец, по выходным куёт мечи для ролевиков',
      sk: 'Kováč, cez víkendy kuje meče pre šermiarov',
      en: 'Blacksmith, forges swords for re-enactors at weekends',
    },
    tags: ['craft', 'defense'],
    art: 'A glowing anvil with a huge fantasy sword and a foam-rubber helmet hanging on the wall.',
  },
  {
    id: 'prof-foreman',
    text: {
      ru: 'Прораб, полгорода на счету, и половина ещё стоит',
      sk: 'Stavbyvedúci, pol mesta na konte a polovica ešte stojí',
      en: 'Site foreman, built half the town and half of that is still standing',
    },
    tags: ['craft', 'leader'],
    art: 'A half-built wobbly tower of bricks with a hard hat on top and a blueprint crumpled beside it.',
  },
  {
    id: 'prof-middle-manager',
    text: {
      ru: 'Менеджер среднего звена, проводит планёрки даже во время апокалипсиса',
      sk: 'Manažér stredného stupňa, zvoláva porady aj počas apokalypsy',
      en: 'Middle manager, schedules stand-ups even during the apocalypse',
    },
    tags: ['leader'],
    art: 'A meeting table in a bunker with an upside-down clipboard and a mushroom cloud outside the window.',
  },
  {
    id: 'prof-school-principal',
    text: {
      ru: 'Директор школы, 20 лет держит в узде 800 детей',
      sk: 'Riaditeľ školy, 20 rokov drží na uzde 800 detí',
      en: 'School principal, has kept 800 kids in line for 20 years',
    },
    tags: ['leader', 'morale'],
    art: 'A whistle on a chain above a swarm of tiny lunchboxes in neat disciplined rows.',
  },
  {
    id: 'prof-ship-captain',
    text: {
      ru: 'Капитан дальнего плавания, покинет бункер последним',
      sk: 'Kapitán diaľkovej plavby, bunker opustí ako posledný',
      en: 'Ocean-going captain, will be the last to leave the bunker',
    },
    tags: ['leader', 'comms'],
    art: 'A captain\'s cap on the bunker door handle and a ship\'s wheel bolted to the wall.',
  },
  {
    id: 'prof-village-mayor',
    text: {
      ru: 'Глава посёлка, три срока подряд, обещает каждому отдельную койку',
      sk: 'Starosta obce, tri volebné obdobia za sebou, každému sľubuje vlastnú posteľ',
      en: 'Village mayor, three terms running, promises everyone their own bunk',
    },
    tags: ['leader', 'chaos'],
    art: 'A sash and a pile of bunk-bed models on a village podium with a hand on a heart.',
  },
  {
    id: 'prof-airline-pilot',
    text: {
      ru: 'Пилот гражданской авиации, 6000 часов налёта, самолёта нет',
      sk: 'Pilot dopravného lietadla, 6 000 nalietaných hodín, lietadlo nemá',
      en: 'Airline pilot, 6,000 flight hours, no plane',
    },
    tags: ['leader'],
    art: 'A pilot cap and aviator goggles on a cardboard-box cockpit made of a bunk bed.',
  },
  {
    id: 'prof-lawyer',
    text: {
      ru: 'Адвокат, 15 лет практики, уже готов договор на места в бункере',
      sk: 'Advokát, 15 rokov praxe, už je spísaná zmluva o miestach v bunkri',
      en: 'Lawyer, 15 years in practice, has already drafted a bunker seating contract',
    },
    tags: [],
    art: 'A scroll contract unrolling across a bunker floor with a gavel and a tiny seat chart.',
  },
  {
    id: 'prof-accountant',
    text: {
      ru: 'Бухгалтер, запасы тушёнки пересчитаны до последней банки',
      sk: 'Účtovník, zásoby konzerv sú zrátané do poslednej plechovky',
      en: 'Accountant, has counted the canned food down to the last tin',
    },
    tags: [],
    art: 'An abacus built from tin cans of stew in orderly rows with a pencil behind a figure\'s ear.',
  },
  {
    id: 'prof-influencer',
    text: {
      ru: 'Блогер-миллионник, снимает сторис прямо из укрытия',
      sk: 'Influencer s miliónom sledovateľov, natáča stories priamo z úkrytu',
      en: 'Influencer with a million followers, filming stories from the shelter',
    },
    tags: ['chaos'],
    art: 'A phone on a selfie stick pointing at a gloomy bunker, with ring-light glowing like a halo.',
  },
  {
    id: 'prof-astrologer',
    text: {
      ru: 'Астролог, уверяет, что конец света был в гороскопе',
      sk: 'Astrológ, tvrdí, že koniec sveta mal v horoskope',
      en: 'Astrologer, insists the apocalypse was in the horoscope',
    },
    tags: ['chaos'],
    art: 'A crystal ball showing a mushroom cloud placed on a zodiac wheel with a smug shrug.',
  },
  {
    id: 'prof-crypto-trader',
    text: {
      ru: 'Криптотрейдер, всё ещё проверяет курс, хотя интернета нет',
      sk: 'Kryptoobchodník, stále kontroluje kurz, hoci internet nie je',
      en: 'Crypto trader, still checking the price though the internet is gone',
    },
    tags: ['chaos'],
    art: 'A figure staring at a dead smartphone with a coin on a string dangling in front.',
  },
]
