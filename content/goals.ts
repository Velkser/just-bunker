import type { GoalCard } from './Card.ts'

export const goals: GoalCard[] = [
  {
    id: 'goal-medic',
    text: {
      ru: 'Вы ипохондрик. Получите очко, если среди выживших есть хотя бы один медик.',
      sk: 'Ste hypochonder. Získate bod, ak je medzi preživšími aspoň jeden zdravotník.',
      en: 'You are a hypochondriac. Score if at least one survivor is a medic.',
    },
    check: { kind: 'survivorHasTag', tag: 'medic' },
  },
  {
    id: 'goal-engineer',
    text: {
      ru: 'Вы не доверяете технике. Получите очко, если среди выживших есть инженер.',
      sk: 'Technike neveríte. Získate bod, ak je medzi preživšími inžinier.',
      en: 'You don\'t trust machines. Score if at least one survivor is an engineer.',
    },
    check: { kind: 'survivorHasTag', tag: 'engineer' },
  },
  {
    id: 'goal-food',
    text: {
      ru: 'Вы думаете только о еде. Получите очко, если у выживших есть что-то для еды.',
      sk: 'Myslíte iba na jedlo. Získate bod, ak majú preživší niečo pod zub.',
      en: 'You only think about food. Score if the survivors have something to eat.',
    },
    check: { kind: 'survivorHasTag', tag: 'food' },
  },
  {
    id: 'goal-morale',
    text: {
      ru: 'Вы боитесь скуки больше смерти. Получите очко, если среди выживших есть тот, кто поднимает настроение.',
      sk: 'Nudy sa bojíte viac ako smrti. Získate bod, ak je medzi preživšími niekto, kto zdvíha náladu.',
      en: 'You fear boredom more than death. Score if a survivor brings morale.',
    },
    check: { kind: 'survivorHasTag', tag: 'morale' },
  },
  {
    id: 'goal-no-criminals',
    text: {
      ru: 'Вы бывший участковый. Получите очко, если среди выживших нет ни одного преступника.',
      sk: 'Ste bývalý policajt. Získate bod, ak medzi preživšími nie je žiadny zločinec.',
      en: 'You used to be a beat cop. Score if no survivor is a criminal.',
    },
    check: { kind: 'noSurvivorHasTag', tag: 'criminal' },
  },
  {
    id: 'goal-no-chaos',
    text: {
      ru: 'Вы любите порядок и подписанные коробки. Получите очко, если среди выживших нет хаоса.',
      sk: 'Milujete poriadok a popísané krabice. Získate bod, ak medzi preživšími nie je chaos.',
      en: 'You love order and labelled boxes. Score if no survivor brings chaos.',
    },
    check: { kind: 'noSurvivorHasTag', tag: 'chaos' },
  },
  {
    id: 'goal-exile-criminal',
    text: {
      ru: 'Кто-то из них когда-то вас обокрал. Получите очко, если изгнан хотя бы один преступник.',
      sk: 'Jeden z nich vás kedysi okradol. Získate bod, ak vyhostia aspoň jedného zločinca.',
      en: 'One of them robbed you once. Score if at least one criminal is exiled.',
    },
    check: { kind: 'exiledHasTag', tag: 'criminal' },
  },
  {
    id: 'goal-exile-sick',
    text: {
      ru: 'Вы панически боитесь микробов. Получите очко, если изгнан хотя бы один больной.',
      sk: 'Panicky sa bojíte bacilov. Získate bod, ak vyhostia aspoň jedného chorého.',
      en: 'You are terrified of germs. Score if at least one sick person is exiled.',
    },
    check: { kind: 'exiledHasTag', tag: 'sick' },
  },
  {
    id: 'goal-clean-hands',
    text: {
      ru: 'Вы не хотите ни на ком вины. Получите очко, если ни разу не голосовали за того, кого в итоге изгнали.',
      sk: 'Nechcete mať nikoho na svedomí. Získate bod, ak ste ani raz nehlasovali za niekoho, koho napokon vyhostili.',
      en: 'You want no one on your conscience. Score if you never voted for anyone who got exiled.',
    },
    check: { kind: 'neverVotedExiled' },
  },
  {
    id: 'goal-fertile-pair',
    text: {
      ru: 'Вы мечтаете стать крёстным. Получите очко, если среди выживших есть фертильные мужчина и женщина.',
      sk: 'Snívate o tom, že budete krstný rodič. Získate bod, ak sú medzi preživšími plodný muž a plodná žena.',
      en: 'You dream of being a godparent. Score if the survivors include a fertile man and a fertile woman.',
    },
    check: { kind: 'fertilePair' },
  },
  {
    id: 'goal-bunker-survives',
    text: {
      ru: 'Вы строили этот бункер. Получите очко, если бункер переживёт все угрозы.',
      sk: 'Tento bunker ste stavali vy. Získate bod, ak bunker prežije všetky hrozby.',
      en: 'You built this bunker. Score if the bunker survives every threat.',
    },
    check: { kind: 'bunkerSurvives' },
  },
  {
    id: 'goal-saboteur',
    text: {
      ru: 'Вы тайный агент конкурирующего бункера. Получите очко, если бункер не переживёт угроз.',
      sk: 'Ste tajný agent konkurenčného bunkra. Získate bod, ak bunker hrozby neprežije.',
      en: 'You are a secret agent of a rival bunker. Score if the bunker fails to survive its threats.',
    },
    check: { kind: 'bunkerFalls' },
  },
  {
    id: 'goal-self-survive',
    text: {
      ru: 'Всё просто: вы хотите жить. Получите очко, если попадёте в бункер.',
      sk: 'Je to jednoduché: chcete žiť. Získate bod, ak sa dostanete do bunkra.',
      en: 'It\'s simple: you want to live. Score if you make it into the bunker.',
    },
    check: { kind: 'selfSurvives' },
  },
  {
    id: 'goal-see-the-world',
    text: {
      ru: 'Вы всегда мечтали увидеть мир. Получите очко, если вас изгонят.',
      sk: 'Vždy ste snívali o tom, že uvidíte svet. Získate bod, ak vás vyhostia.',
      en: 'You always wanted to see the world. Score if you get exiled.',
    },
    check: { kind: 'selfExiled' },
  },
  {
    id: 'goal-water',
    text: {
      ru: 'Вы пьёте по три литра в день и не собираетесь бросать. Получите очко, если у выживших есть вода.',
      sk: 'Denne vypijete tri litre a nemienite s tým prestať. Získate bod, ak majú preživší vodu.',
      en: 'You drink three litres a day and won\'t stop now. Score if the survivors have water.',
    },
    check: { kind: 'survivorHasTag', tag: 'water' },
  },
]
