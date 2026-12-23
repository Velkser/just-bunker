import { TRAITS, type Trait } from '../content/Card.ts'
import { catastropheCard, roomCard, threatCard, traitCard } from '../content/decks.ts'
import type { Game, Player, SeatId, ThreatOutcome } from './GameState.ts'

/** Points a threat needs: one more than a room can give, so somebody has to pay with a card. */
export const POINTS_PER_THREAT = 2

export const threatsOf = (game: Game): string[] => catastropheCard(game.catastrophe).threats

export const covers = (trait: Trait, card: string, threat: string) => {
  const coveredBy = threatCard(threat).coveredBy
  return traitCard(trait, card).tags.some(tag => coveredBy.includes(tag))
}

/** The cards a player can still give against a threat: fitting, and not spent on an earlier one. */
export function fittingTraits(player: Player, threat: string, done: ThreatOutcome[]): Trait[] {
  const spent = done.flatMap(outcome => outcome.cards.filter(card => card.seat === player.id).map(card => card.trait))
  return TRAITS.filter(trait => !spent.includes(trait) && covers(trait, player.character[trait], threat))
}

/** What a silent player gives: the fitting card the threats still to come need least. */
export function defaultOffer(game: Game, player: Player, done: ThreatOutcome[]): Trait | null {
  const [threat, ...later] = threatsOf(game).slice(done.length)
  const uses = (trait: Trait) => later.filter(other => covers(trait, player.character[trait], other)).length
  return fittingTraits(player, threat!, done).sort((a, b) => uses(a) - uses(b))[0] ?? null
}

/** What the threat now on the table needs: a negative stock makes the first threats harder, one point each. */
export const needOf = (game: Game, done: ThreatOutcome[]) => POINTS_PER_THREAT + (done.length < -game.stock ? 1 : 0)

/** The open room that helps against a threat; one is enough, more give nothing extra. */
export const helpingRoom = (game: Game, threat: string) => {
  const coveredBy = threatCard(threat).coveredBy
  return game.rooms.slice(0, game.round).find(id => roomCard(id).tags.some(tag => coveredBy.includes(tag))) ?? null
}

/** Settles the threat on the table with the cards given. */
export function settleThreat(game: Game, done: ThreatOutcome[], offers: Record<SeatId, Trait | null>): ThreatOutcome {
  const id = threatsOf(game)[done.length]!
  const room = helpingRoom(game, id)
  const cards = Object.entries(offers).flatMap(([seat, trait]) => (trait ? [{ seat, trait }] : []))
  const need = needOf(game, done)
  const own = cards.length + (room ? 1 : 0)
  const left = Math.max(0, game.stock) - done.reduce((sum, outcome) => sum + outcome.stock, 0)
  // Supplies that cannot close the gap are kept for the next threat.
  const stock = own < need && own + left >= need ? need - own : 0
  const points = own + stock
  return { id, covered: points >= need, need, points, room, cards, stock }
}

/** Every threat settled with nobody choosing: for simulations. */
export function autoDefence(game: Game): ThreatOutcome[] {
  const survivors = game.players.filter(player => player.exiledInRound === null)
  return threatsOf(game).reduce<ThreatOutcome[]>(
    done => [...done, settleThreat(game, done, Object.fromEntries(survivors.map(player => [player.id, defaultOffer(game, player, done)])))],
    [],
  )
}
