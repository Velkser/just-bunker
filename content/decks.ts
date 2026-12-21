import { actionCards } from './actionCards.ts'
import { baggage } from './baggage.ts'
import { biology } from './biology.ts'
import type { ActionCard, Card, Catastrophe, EventCard, GoalCard, Threat, Trait } from './Card.ts'
import { catastrophes } from './catastrophes.ts'
import { events } from './events.ts'
import { facts } from './facts.ts'
import { goals } from './goals.ts'
import { health } from './health.ts'
import { hobbies } from './hobbies.ts'
import { professions } from './professions.ts'
import { rooms } from './rooms.ts'
import { threats } from './threats.ts'

export const traitDecks: Record<Trait, Card[]> = {
  profession: professions,
  health,
  biology,
  hobby: hobbies,
  baggage,
  fact: facts,
}

function byId<T extends { id: string }>(deck: string, cards: T[]): (id: string) => T {
  const map = new Map(cards.map(card => [card.id, card]))
  return id => {
    const card = map.get(id)
    if (!card) throw new Error(`unknown ${deck} card: ${id}`)
    return card
  }
}

const traitLookups = Object.fromEntries(
  Object.entries(traitDecks).map(([trait, cards]) => [trait, byId(trait, cards)]),
) as Record<Trait, (id: string) => Card>

export const traitCard = (trait: Trait, id: string): Card => traitLookups[trait](id)
export const catastropheCard: (id: string) => Catastrophe = byId('catastrophe', catastrophes)
export const threatCard: (id: string) => Threat = byId('threat', threats)
export const roomCard: (id: string) => Card = byId('room', rooms)
export const eventCard: (id: string) => EventCard = byId('event', events)
export const actionCard: (id: string) => ActionCard = byId('action', actionCards)
export const goalCard: (id: string) => GoalCard = byId('goal', goals)

export { actionCards, catastrophes, events, goals, rooms, threats }
