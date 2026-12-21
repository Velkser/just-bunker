import type { Card } from './Card.ts'

export const rooms: Card[] = [
  {
    id: 'room-greenhouse',
    text: {
      ru: 'Оранжерея с фитолампами и одиноким кактусом',
      sk: 'Skleník s rastlinnými lampami a osamelým kaktusom',
      en: 'A greenhouse with grow lights and one lonely cactus',
    },
    tags: ['food'],
    art: 'A glass greenhouse interior with glowing grow lamps overhead and a single lonely cactus in a pot on an empty table.',
  },
  {
    id: 'room-infirmary',
    text: {
      ru: 'Медпункт: кушетка, шкаф с бинтами и плакат «Мойте руки»',
      sk: 'Ošetrovňa: lehátko, skriňa s obväzmi a plagát „Umývajte si ruky“',
      en: 'An infirmary: a cot, a cabinet of bandages and a "Wash your hands" poster',
    },
    tags: ['medic'],
    art: 'A bunker infirmary with a narrow cot, a cabinet stuffed with rolled bandages and a hand-washing poster on the wall.',
  },
  {
    id: 'room-workshop',
    text: {
      ru: 'Мастерская с верстаком, тисками и запахом машинного масла',
      sk: 'Dielňa s ponkom, zverákom a vôňou strojového oleja',
      en: 'A workshop with a workbench, a vice and the smell of machine oil',
    },
    tags: ['craft', 'engineer'],
    art: 'A cluttered workshop with a heavy workbench, a vice clamping a teapot and drips of oil on the concrete floor.',
  },
  {
    id: 'room-armory',
    text: {
      ru: 'Оружейная: два ружья, ящик патронов и чей-то меч из фэнтези-магазина',
      sk: 'Zbrojnica: dve pušky, debna nábojov a niečí meč z fantasy obchodu',
      en: 'An armoury: two rifles, a crate of ammo and a sword from a fantasy shop',
    },
    tags: ['defense'],
    art: 'A weapon room with two rifles on a rack, a crate of ammunition and a sparkly fantasy sword leaning crookedly in the corner.',
  },
  {
    id: 'room-radio',
    text: {
      ru: 'Радиорубка с пультом, наушниками и кружкой недопитого кофе 1991 года',
      sk: 'Rádiová miestnosť s pultom, slúchadlami a hrnčekom kávy z roku 1991',
      en: 'A radio room with a console, headphones and a mug of coffee from 1991',
    },
    tags: ['comms'],
    art: 'A cramped radio room with a knobby console, big headphones on a hook and an ancient coffee mug furred with mould.',
  },
  {
    id: 'room-water-tank',
    text: {
      ru: 'Резервуар на 10 000 литров воды. В нём что-то плавает, но это неважно',
      sk: 'Nádrž na 10 000 litrov vody. Niečo v nej pláva, ale to nevadí',
      en: 'A 10,000-litre water tank. Something floats in it, but never mind',
    },
    tags: ['water'],
    art: 'A huge steel water tank with a ladder, a porthole window and a rubber duck and something unidentifiable floating inside.',
  },
  {
    id: 'room-generator',
    text: {
      ru: 'Генераторная: дизель рычит, как рассерженный медведь',
      sk: 'Strojovňa s generátorom: diesel vrčí ako nahnevaný medveď',
      en: 'A generator room: the diesel growls like an angry bear',
    },
    tags: ['power'],
    art: 'A generator room with a roaring diesel engine, a bear-shaped shadow on the wall and thick pipes snaking overhead.',
  },
  {
    id: 'room-library',
    text: {
      ru: 'Библиотека: справочники, учебники и полное собрание любовных романов',
      sk: 'Knižnica: príručky, učebnice a kompletná zbierka ľúbostných románov',
      en: 'A library: manuals, textbooks and the complete collection of romance novels',
    },
    tags: ['science', 'morale'],
    art: 'A bunker library with tall shelves of manuals and textbooks and one overflowing shelf of heart-covered romance novels.',
  },
  {
    id: 'room-karaoke',
    text: {
      ru: 'Караоке-кабинка со звукоизоляцией. Слава звукоизоляции',
      sk: 'Karaoke kabínka so zvukovou izoláciou. Chvála zvukovej izolácii',
      en: 'A soundproof karaoke booth. Praise be to soundproofing',
    },
    tags: ['morale'],
    art: 'A small soundproofed karaoke booth lined with egg-carton foam, a microphone on a stand and a disco ball spinning.',
  },
  {
    id: 'room-mannequins',
    text: {
      ru: 'Комната, полная манекенов. Ночью они стоят немного иначе',
      sk: 'Miestnosť plná figurín. V noci stoja trochu inak',
      en: 'A room full of mannequins. At night they stand slightly differently',
    },
    tags: ['chaos'],
    art: 'A dim room full of shop mannequins in slightly different poses, some turned toward the door, one missing an arm.',
  },
  {
    id: 'room-lab',
    text: {
      ru: 'Лаборатория с пробирками, центрифугой и подозрительным холодильником',
      sk: 'Laboratórium so skúmavkami, centrifúgou a podozrivou chladničkou',
      en: 'A lab with test tubes, a centrifuge and a suspicious fridge',
    },
    tags: ['science'],
    art: 'A laboratory bench with test tubes, a centrifuge and a mini fridge with a padlock and green glow seeping through.',
  },
  {
    id: 'room-pantry',
    text: {
      ru: 'Кладовая: тушёнка, гречка и сгущёнка до потолка',
      sk: 'Špajza: konzervy, pohánka a salko až po strop',
      en: 'A pantry: tinned meat, buckwheat and condensed milk up to the ceiling',
    },
    tags: ['food'],
    art: 'A pantry with shelves of tinned meat, sacks of buckwheat and towers of condensed milk cans stacked to the ceiling.',
  },
  {
    id: 'room-mushroom-farm',
    text: {
      ru: 'Грибная ферма в бывшем туалете. Грибы растут отлично',
      sk: 'Hubová farma v bývalom záchode. Hubám sa darí výborne',
      en: 'A mushroom farm in a former toilet. The mushrooms are thriving',
    },
    tags: ['food', 'chaos'],
    art: 'A tiled former bathroom with mushrooms sprouting from the toilet bowl, the sink and trays on the floor.',
  },
  {
    id: 'room-gym',
    text: {
      ru: 'Спортзал с одной гантелей и боксёрской грушей с лицом начальника',
      sk: 'Posilňovňa s jednou činkou a boxovacím vrecom s tvárou šéfa',
      en: 'A gym with one dumbbell and a punchbag with the boss\'s face on it',
    },
    tags: ['defense', 'morale'],
    art: 'A bare gym with one lonely dumbbell and a punchbag with a cartoon boss face drawn on it, covered in dents.',
  },
  {
    id: 'room-control-center',
    text: {
      ru: 'Командный пункт с картой мира и кнопкой, которую лучше не трогать',
      sk: 'Veliteľské stanovisko s mapou sveta a tlačidlom, na ktoré radšej nesiahať',
      en: 'A command post with a world map and a button best left untouched',
    },
    tags: ['leader', 'comms'],
    art: 'A command post with a wall world map, pins on it and a big red button under a dusty glass cover.',
  },
  {
    id: 'room-water-recycler',
    text: {
      ru: 'Установка рециркуляции воды. Не спрашивайте, откуда вода',
      sk: 'Zariadenie na recykláciu vody. Nepýtajte sa, odkiaľ tá voda je',
      en: 'A water recycler. Don\'t ask where the water comes from',
    },
    tags: ['water', 'engineer'],
    art: 'A tangle of tubes, tanks and gurgling pumps forming a water recycler, with one suspicious dripping hose into a bucket.',
  },
  {
    id: 'room-battery-vault',
    text: {
      ru: 'Аккумуляторная: ряды батарей гудят и греют, как печка',
      sk: 'Akumulátorovňa: rady batérií bzučia a hrejú ako pec',
      en: 'A battery vault: rows of cells hum and give off heat like a stove',
    },
    tags: ['power'],
    art: 'A vault with long rows of humming battery cells with glowing coils and a small kettle warming on top of them.',
  },
  {
    id: 'room-chapel',
    text: {
      ru: 'Часовня для всех религий сразу и одного атеиста',
      sk: 'Kaplnka pre všetky náboženstvá naraz a jedného ateistu',
      en: 'A chapel for every religion at once, plus one atheist',
    },
    tags: ['morale'],
    art: 'A tiny chapel with benches facing mixed symbols on the wall and one chair facing away, with a coffee mug on it.',
  },
  {
    id: 'room-isolation-ward',
    text: {
      ru: 'Изолятор с герметичной дверью и окошком для еды',
      sk: 'Izolačka s hermetickými dverami a okienkom na jedlo',
      en: 'An isolation ward with a sealed door and a little hatch for meals',
    },
    tags: ['medic', 'science'],
    art: 'A tiny isolation room with a thick sealed round door, a little meal hatch and a lonely folding chair behind glass.',
  },
  {
    id: 'room-ball-pit',
    text: {
      ru: 'Детский сухой бассейн с шариками. Глубину никто не измерял',
      sk: 'Detský bazén s loptičkami. Hĺbku nikto nikdy nezmeral',
      en: 'A children\'s ball pit. Nobody has ever measured how deep it goes',
    },
    tags: ['chaos', 'morale'],
    art: 'A children\'s ball pit full of colorful balls with a periscope, a flag and a lost shoe sticking out of it.',
  },
]
