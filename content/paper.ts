import type { Art } from './Card.ts'
import { actionCards, catastrophes, events, goals, rooms, threats, traitDecks } from './decks.ts'

/** One muted paper colour per deck: the illustrations are printed on it and the card faces use the same hex. */
export const PAPER = {
  profession: '#d9c7a0',
  health: '#c9d8c0',
  biology: '#e3c3b4',
  hobby: '#c5d3dc',
  baggage: '#d8c3a5',
  fact: '#d5cbe0',
  catastrophe: '#d99f8c',
  room: '#bfd0c4',
  event: '#e6d391',
  action: '#e0b9c4',
  goal: '#b9c3d9',
  threat: '#d3b9a0',
} as const

export type Deck = keyof typeof PAPER

export const DECKS = Object.keys(PAPER) as Deck[]

/** Where a card's picture lives: `/cards/<deck>/<id>.webp` under `public/`. */
export const cardImagePath = (deck: Deck, id: string) => `/cards/${deck}/${id}.webp`

export type ArtCard = { deck: Deck; id: string; art: Art }

/** Every card that has a picture, with the subject it is drawn from. */
export const artCards: ArtCard[] = [
  ...Object.entries(traitDecks).flatMap(([trait, cards]) => cards.map(card => ({ deck: trait as Deck, id: card.id, art: card.art }))),
  ...catastrophes.map(card => ({ deck: 'catastrophe' as const, id: card.id, art: card.art })),
  ...rooms.map(card => ({ deck: 'room' as const, id: card.id, art: card.art })),
  ...events.map(card => ({ deck: 'event' as const, id: card.id, art: card.art })),
  ...actionCards.map(card => ({ deck: 'action' as const, id: card.id, art: card.art })),
  ...goals.map(card => ({ deck: 'goal' as const, id: card.id, art: card.art })),
  ...threats.map(card => ({ deck: 'threat' as const, id: card.id, art: card.art })),
]
