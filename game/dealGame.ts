import { TRAITS, type Trait } from '../content/Card.ts'
import { actionCards, catastrophes, events, goals, rooms, traitDecks } from '../content/decks.ts'
import type { Rng } from './createRng.ts'
import type { Game, Player, Seat, SeatId } from './GameState.ts'
import { ROUNDS } from './GameState.ts'
import type { RoomSettings } from './RoomSettings.ts'

const ACTIONS_PER_PLAYER = 2

/** Deals characters, action cards and goals, and sets the world: catastrophe, rooms, one event per round. */
export function dealGame(seats: Seat[], settings: RoomSettings, rng: Rng): Omit<Game, 'phase' | 'round'> {
  const decks = new Map(TRAITS.map(trait => [trait, rng.shuffle(traitDecks[trait])]))
  const actionDeck = rng.shuffle(actionCards)
  const goalDeck = rng.shuffle(goals)

  const order = rng.shuffle(seats)
  const saboteur: SeatId | null = settings.saboteur ? rng.pick(order).id : null

  const players: Player[] = order.map((seat, i) => ({
    ...seat,
    character: Object.fromEntries(TRAITS.map(trait => [trait, decks.get(trait)![i]!.id])) as Record<Trait, string>,
    revealed: [],
    actions: settings.actionCards
      ? actionDeck.slice(i * ACTIONS_PER_PLAYER, (i + 1) * ACTIONS_PER_PLAYER).map(card => ({ id: card.id, used: false }))
      : [],
    goal: settings.goals && seat.id !== saboteur ? goalDeck[i]!.id : null,
    goalTarget:
      settings.goals && seat.id !== saboteur && isAboutPlayer(goalDeck[i]!) ? rng.pick(order.filter(other => other.id !== seat.id)).id : null,
    saboteur: seat.id === saboteur,
    marks: 0,
    exiledInRound: null,
  }))

  return {
    settings,
    players,
    catastrophe: rng.pick(catastrophes).id,
    rooms: rng.shuffle(rooms).slice(0, ROUNDS).map(room => room.id),
    events: settings.events ? dealEvents(settings, rng) : [],
    votes: [],
    log: [],
    immune: [],
    markVoteRound: 0,
    shielded: [],
    // With a saboteur in the bunker the outside team is always on its side: two parties wanting the fall would drown each other out.
    outside: settings.outside ? { goal: saboteur || rng.next() < 0.5 ? 'hold' : 'fall', ballots: {} } : null,
    stock: 0,
    peek: 0,
    discussSeconds: null,
    withheld: [],
  }
}

const isAboutPlayer = (goal: (typeof goals)[number]) => ['sameFate', 'targetExiled', 'targetSurvives', 'outlast'].includes(goal.check.kind)

const drawsCards = ({ effect }: (typeof events)[number]) => effect.kind === 'choice' && [...effect.yes, ...effect.no].some(outcome => outcome.kind === 'drawCards')

const opensCards = (event: (typeof events)[number]) => event.effect.kind === 'randomReveal' || event.effect.kind === 'revealTrait'

/**
 * One event per round. An event that opens cards takes the place of that round's own reveal, so exactly one such event
 * comes per game, never in round 1, where the profession opens by itself.
 */
function dealEvents(settings: RoomSettings, rng: Rng): string[] {
  const opener = rng.pick(events.filter(opensCards))
  const quiet = rng.shuffle(events.filter(event => !opensCards(event) && (settings.actionCards || !drawsCards(event))))
  // At least one round asks the table something; the opener below may not land on it.
  const question = quiet.find(event => event.effect.kind === 'choice')!
  const dealt = [question, ...quiet.filter(event => event !== question)].slice(0, ROUNDS - 1)
  const order = rng.shuffle(dealt)
  order.splice(1 + Math.floor(rng.next() * (ROUNDS - 1)), 0, opener)
  return order.map(event => event.id)
}
