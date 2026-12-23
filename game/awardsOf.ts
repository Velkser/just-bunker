import { type Award, AWARDS, type Game, type SeatId, type ThreatOutcome } from './GameState.ts'

/** What the table will remember: read off the votes, the log and the defence. A tie for an award gives it to nobody. */
export function awardsOf(game: Game, threats: ThreatOutcome[]): Award[] {
  const survives = (id: SeatId) => game.players.some(player => player.id === id && player.exiledInRound === null)
  const counts: Record<Award['kind'], (id: SeatId) => number> = {
    hated: id => game.votes.reduce((sum, vote) => sum + (vote.tally[id] ?? 0), 0),
    defender: id => threats.reduce((sum, threat) => sum + threat.cards.filter(card => card.seat === id).length, 0),
    greedy: id => game.withheld.filter(seat => seat === id).length,
    darkHorse: id => (survives(id) ? Object.keys(playerOf(game, id).character).length - playerOf(game, id).revealed.length : 0),
    voice: id => game.votes.filter(vote => vote.exiled !== null && vote.ballots[id] === vote.exiled).length,
    cardsharp: id => game.log.filter(entry => entry.kind === 'action' && entry.seat === id).length,
  }
  return AWARDS.flatMap(kind => {
    const scored = game.players.map(player => ({ seat: player.id, count: counts[kind](player.id) }))
    const most = Math.max(...scored.map(entry => entry.count))
    const leaders = scored.filter(entry => entry.count === most)
    return most > 0 && leaders.length === 1 ? [{ kind, seat: leaders[0]!.seat }] : []
  })
}

function playerOf(game: Game, id: SeatId) {
  return game.players.find(player => player.id === id)!
}
