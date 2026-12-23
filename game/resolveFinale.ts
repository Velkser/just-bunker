import { TRAITS, type Tag } from '../content/Card.ts'
import { eventCard, goalCard, traitCard } from '../content/decks.ts'
import { awardsOf } from './awardsOf.ts'
import type { FinaleResult, Game, Player, Score, ThreatOutcome } from './GameState.ts'

const SURVIVOR_POINTS = 3
const SURVIVOR_POINTS_IF_FALLEN = 1
const GOAL_POINTS = 2
const OUTSIDE_POINTS = 2
/**
 * Threats to close for the bunker to hold. Simulated: at two of three, who stays decides 66-84% of games. Against a saboteur the whole
 * table and everyone outside pull together, and two would hold in 94% of games, so it takes all three.
 */
export const threatsToHold = (settings: { saboteur: boolean }) => (settings.saboteur ? 3 : 2)

export function tagsOf(player: Player): Set<Tag> {
  return new Set(TRAITS.flatMap(trait => traitCard(trait, player.character[trait]).tags))
}

/** The verdict and the scores once every threat has been played. Deterministic: the same game gives the same result. */
export function resolveFinale(game: Game, threats: ThreatOutcome[]): FinaleResult {
  const survivors = game.players.filter(player => player.exiledInRound === null)
  const exiled = game.players.filter(player => player.exiledInRound !== null)
  const bunkerSurvives = threats.filter(threat => threat.covered).length >= threatsToHold(game.settings)

  const survivorTags = survivors.map(tagsOf)
  const anySurvivorHas = (tag: Tag) => survivorTags.some(tags => tags.has(tag))
  const exileOrder = game.votes.flatMap(vote => (vote.exiled ? [vote.exiled] : []))
  /** When a player left, later is larger; one who stayed outlasts everyone. */
  const leftAt = (id: string) => (exileOrder.includes(id) ? exileOrder.indexOf(id) : Infinity)
  const isIn = (id: string | null) => survivors.some(player => player.id === id)

  const goalMet = (player: Player): boolean => {
    if (player.goal === null) return false
    const check = goalCard(player.goal).check
    switch (check.kind) {
      case 'survivorHasTag':
        return anySurvivorHas(check.tag)
      case 'noSurvivorHasTag':
        return !anySurvivorHas(check.tag)
      case 'exiledHasTag':
        return exiled.some(other => tagsOf(other).has(check.tag))
      case 'neverVotedExiled':
        return game.votes.every(vote => !vote.exiled || vote.ballots[player.id] !== vote.exiled)
      case 'fertilePair':
        return (
          survivorTags.some(tags => tags.has('fertile') && tags.has('male')) &&
          survivorTags.some(tags => tags.has('fertile') && tags.has('female'))
        )
      case 'bunkerSurvives':
        return bunkerSurvives
      case 'bunkerFalls':
        return !bunkerSurvives
      case 'selfSurvives':
        return player.exiledInRound === null
      case 'selfExiled':
        return !isIn(player.id)
      case 'sameFate':
        return isIn(player.goalTarget) === isIn(player.id)
      case 'targetExiled':
        return !isIn(player.goalTarget)
      case 'targetSurvives':
        return isIn(player.goalTarget)
      case 'outlast':
        return player.goalTarget !== null && leftAt(player.goalTarget) < leftAt(player.id)
    }
  }

  const outside = game.outside && exiled.length > 0 ? { goal: game.outside.goal, met: bunkerSurvives === (game.outside.goal === 'hold') } : null

  const scores: Score[] = game.players.map(player => {
    const survivor = player.exiledInRound === null
    // A saboteur plays only for the fall: a bunker that held brings them nothing.
    const foiled = player.saboteur && bunkerSurvives
    const base = foiled ? 0 : survivor ? (bunkerSurvives ? SURVIVOR_POINTS : SURVIVOR_POINTS_IF_FALLEN) : 0
    const met = goalMet(player)
    const goalPoints = met ? GOAL_POINTS : 0
    const eventId = !game.settings.goals || player.exiledInRound === null ? undefined : game.events[player.exiledInRound - 1]
    const event = eventId ? eventCard(eventId).effect : null
    const eventBonus = !foiled && event?.kind === 'exileBonus' ? event.points : 0
    const outsidePoints = !foiled && !survivor && outside?.met ? OUTSIDE_POINTS : 0
    return { seat: player.id, survivor, base, goalMet: met, goalPoints, eventBonus, outsidePoints, total: base + goalPoints + eventBonus + outsidePoints }
  })

  const saboteur = game.players.find(player => player.saboteur)?.id ?? null
  const winners = (() => {
    if (saboteur && !bunkerSurvives) return [saboteur]
    // Without goals the sides win together: those inside if the bunker holds, those outside if their wish came true.
    if (!game.settings.goals) {
      return [...(bunkerSurvives ? survivors : []), ...(outside?.met ? exiled : [])].map(player => player.id).filter(id => id !== saboteur)
    }
    const running = scores.filter(score => score.seat !== saboteur)
    const best = Math.max(...running.map(score => score.total))
    return running.filter(score => score.total === best).map(score => score.seat)
  })()

  return { threats, bunkerSurvives, scores, winners, awards: awardsOf(game, threats), outside, saboteur }
}
