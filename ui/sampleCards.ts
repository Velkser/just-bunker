import type { Trait } from '../content/Card.ts'
import { traitDecks } from '../content/decks.ts'
import type { CardRef } from './Card.tsx'

/** A real card of a deck for the pages that show the game before it is dealt. */
export const sampleCard = (trait: Trait, index = 0): CardRef => ({ deck: trait, id: traitDecks[trait][index]!.id })
