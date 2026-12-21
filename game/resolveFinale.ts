import { TRAITS, type Tag } from '../content/Card.ts'
import { catastropheCard, eventCard, goalCard, roomCard, threatCard, traitCard } from '../content/decks.ts'
import type { FinaleResult, Game, Player, Score } from './GameState.ts'

const SURVIVOR_POINTS = 3
const SURVIVOR_POINTS_IF_FALLEN = 1
const GOAL_POINTS = 2

export function tagsOf(player: Player): Set<Tag> {
  return new Set(TRAITS.flatMap(trait => traitCard(trait, player.character[trait]).tags))
}

/** The bunker check and the scores. Deterministic: the same game gives the same result. */
export function resolveFinale(game: Game): FinaleResult {
  const survivors = game.players.filter(player => player.exiledInRound === null)
  const exiled = game.players.filter(player => player.exiledInRound !== null)
  const openRooms = game.rooms.slice(0, game.round).map(roomCard)

  const threats = catastropheCard(game.catastrophe).threats.map(id => {
    const coveredBy = new Set(threatCard(id).coveredBy)
    const by = [
      ...survivors.filter(player => [...tagsOf(player)].some(tag => coveredBy.has(tag))).map(player => player.id),
      ...openRooms.filter(room => room.tags.some(tag => coveredBy.has(tag))).map(room => room.id),
    ]
    return { id, covered: by.length > 0, by }
  })
  // Two of three held in nearly every simulated game; all three makes the check matter (about 4 in 5 with random votes).
  const bunkerSurvives = threats.every(threat => threat.covered)

  const survivorTags = survivors.map(tagsOf)
  const anySurvivorHas = (tag: Tag) => survivorTags.some(tags => tags.has(tag))
  const exiledIds = new Set(game.votes.flatMap(vote => (vote.exiled ? [vote.exiled] : [])))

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
        return exiledIds.has(player.id)
    }
  }

  const scores: Score[] = game.players.map(player => {
    const survivor = player.exiledInRound === null
    const base = survivor ? (bunkerSurvives ? SURVIVOR_POINTS : SURVIVOR_POINTS_IF_FALLEN) : 0
    const met = goalMet(player)
    const goalPoints = met ? GOAL_POINTS : 0
    const eventId = !game.settings.goals || player.exiledInRound === null ? undefined : game.events[player.exiledInRound - 1]
    const event = eventId ? eventCard(eventId).effect : null
    const eventBonus = event?.kind === 'exileBonus' ? event.points : 0
    return { seat: player.id, survivor, base, goalMet: met, goalPoints, eventBonus, total: base + goalPoints + eventBonus }
  })
  // Without goals everyone who stayed wins together if the bunker holds; if it fell, nobody does.
  if (!game.settings.goals) {
    return { threats, bunkerSurvives, scores, winners: bunkerSurvives ? survivors.map(player => player.id) : [] }
  }
  const best = Math.max(...scores.map(score => score.total))

  return { threats, bunkerSurvives, scores, winners: scores.filter(score => score.total === best).map(score => score.seat) }
}
