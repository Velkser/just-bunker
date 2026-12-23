import { existsSync } from 'node:fs'
import { describe, expect, test } from 'bun:test'
import { TRAITS, type Tag } from './Card.ts'
import { actionCards, catastrophes, events, goals, rooms, threats, traitDecks } from './decks.ts'
import { LOCALES } from '../i18n/locales.ts'
import { goalHitRates } from '../scripts/simulateGoals.ts'
import { artCards, cardImagePath } from './paper.ts'

const deckTags = new Set<Tag>([...Object.values(traitDecks).flat(), ...rooms].flatMap(card => card.tags))

describe('content', () => {
  test('every id is unique across all decks', () => {
    const ids = [...Object.values(traitDecks).flat(), ...rooms, ...threats, ...catastrophes, ...events, ...actionCards, ...goals].map(
      card => card.id,
    )
    expect(new Set(ids).size).toBe(ids.length)
  })

  test('every text exists in every locale', () => {
    const texts = [
      ...Object.values(traitDecks).flat().map(card => card.text),
      ...rooms.map(card => card.text),
      ...threats.map(card => card.text),
      ...catastrophes.flatMap(card => [card.title, card.description]),
      ...events.flatMap(card => [card.title, card.text]),
      ...actionCards.flatMap(card => [card.title, card.text]),
      ...goals.map(card => card.text),
    ]
    for (const text of texts) for (const locale of LOCALES) expect(text[locale].trim().length).toBeGreaterThan(0)
  })

  test('every catastrophe threat exists and can be covered by some card in the decks', () => {
    const threatIds = new Set(threats.map(threat => threat.id))
    for (const catastrophe of catastrophes) {
      for (const id of catastrophe.threats) {
        expect(threatIds.has(id)).toBe(true)
        const threat = threats.find(candidate => candidate.id === id)!
        expect(threat.coveredBy.some(tag => deckTags.has(tag))).toBe(true)
      }
    }
  })

  test('the decks are deep enough for 8 players and 5 rounds', () => {
    for (const trait of TRAITS) expect(traitDecks[trait].length).toBeGreaterThanOrEqual(8)
    expect(actionCards.length).toBeGreaterThanOrEqual(16)
    expect(goals.length).toBeGreaterThanOrEqual(8)
    expect(rooms.length).toBeGreaterThanOrEqual(5)
    expect(events.length).toBeGreaterThanOrEqual(5)
  })

  test('every card has an art subject, and no goal text names points', () => {
    expect(artCards.length).toBeGreaterThan(300)
    for (const card of artCards) expect(card.art.trim().length).toBeGreaterThan(20)
    for (const goal of goals) for (const locale of LOCALES) expect(goal.text[locale]).not.toMatch(/\d|очк|bod/i)
  })

  // About half the table is exiled (2 seats of 4–5), so "be exiled" alone lands near 55%: the band is 30–60%.
  test('every goal is met in 30-60% of simulated games', () => {
    for (const row of goalHitRates(1500)) {
      expect(row.rate, row.id).toBeGreaterThanOrEqual(0.3)
      expect(row.rate, row.id).toBeLessThanOrEqual(0.6)
    }
  })

  test.skipIf(!process.env.CHECK_CARD_IMAGES)('every card has its picture', () => {
    for (const card of artCards) expect(existsSync(`public${cardImagePath(card.deck, card.id)}`), `${card.deck}/${card.id}`).toBe(true)
  })
})
