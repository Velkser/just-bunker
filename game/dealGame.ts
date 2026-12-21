import { TRAITS, type Trait } from '../content/Card.ts'
import { actionCards, catastrophes, events, goals, rooms, traitDecks } from '../content/decks.ts'
import type { Rng } from './createRng.ts'
import type { Game, Player, Seat } from './GameState.ts'
import { ROUNDS } from './GameState.ts'
import type { RoomSettings } from './RoomSettings.ts'

const ACTIONS_PER_PLAYER = 2

/** Deals characters, action cards and goals, and sets the world: catastrophe, rooms, one event per round. */
export function dealGame(seats: Seat[], settings: RoomSettings, rng: Rng): Omit<Game, 'phase' | 'round'> {
  const decks = new Map(TRAITS.map(trait => [trait, rng.shuffle(traitDecks[trait])]))
  const actionDeck = rng.shuffle(actionCards)
  const goalDeck = rng.shuffle(goals)

  const players: Player[] = rng.shuffle(seats).map((seat, i) => ({
    ...seat,
    character: Object.fromEntries(TRAITS.map(trait => [trait, decks.get(trait)![i]!.id])) as Record<Trait, string>,
    revealed: [],
    actions: settings.actionCards
      ? actionDeck.slice(i * ACTIONS_PER_PLAYER, (i + 1) * ACTIONS_PER_PLAYER).map(card => ({ id: card.id, used: false }))
      : [],
    goal: settings.goals ? goalDeck[i]!.id : null,
    marks: 0,
    exiledInRound: null,
  }))

  return {
    settings,
    players,
    catastrophe: rng.pick(catastrophes).id,
    rooms: rng.shuffle(rooms).slice(0, ROUNDS).map(room => room.id),
    events: settings.events ? dealEvents(rng) : [],
    votes: [],
    log: [],
    immune: [],
    markVoteRound: 0,
  }
}

const opensCards = (event: (typeof events)[number]) => event.effect.kind === 'randomReveal' || event.effect.kind === 'revealTrait'

/**
 * One event per round. An event that opens cards takes the place of that round's own reveal, so exactly one such event
 * comes per game, never in round 1, where the profession opens by itself.
 */
function dealEvents(rng: Rng): string[] {
  const opener = rng.pick(events.filter(opensCards))
  const quiet = rng.shuffle(events.filter(event => !opensCards(event)))
  const dealt = quiet.slice(0, ROUNDS)
  dealt[1 + Math.floor(rng.next() * (ROUNDS - 1))] = opener
  return dealt.map(event => event.id)
}
