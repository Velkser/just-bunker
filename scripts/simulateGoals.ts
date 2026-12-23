import { goals } from '../content/decks.ts'
import { createRng } from '../game/createRng.ts'
import { dealGame } from '../game/dealGame.ts'
import { ROUNDS, type Game } from '../game/GameState.ts'
import { defaultSettings } from '../game/RoomSettings.ts'
import { autoDefence } from '../game/defence.ts'
import { resolveFinale } from '../game/resolveFinale.ts'

/** Plays seeded random games (random exiles, random ballots) and counts how often each goal is met by its holder. */
export function goalHitRates(gamesPerSize: number, sizes = [4, 5, 5, 6, 7, 8]) {
  const dealt = new Map(goals.map(goal => [goal.id, 0]))
  const met = new Map(goals.map(goal => [goal.id, 0]))
  for (const size of sizes) {
    for (let i = 0; i < gamesPerSize; i++) {
      const rng = createRng(`goals-${size}-${i}`)
      const seats = Array.from({ length: size }, (_, n) => ({ id: `s${n}`, name: `P${n}` }))
      const settings = defaultSettings(size)
      const game: Game = { ...dealGame(seats, settings, rng), round: ROUNDS, phase: { kind: 'discuss', deadline: 0 } }
      for (let exileNo = 0; exileNo < size - settings.seats; exileNo++) {
        const alive = game.players.filter(player => player.exiledInRound === null)
        const out = rng.pick(alive)
        out.exiledInRound = Math.min(ROUNDS, 2 + exileNo)
        game.votes.push({
          round: out.exiledInRound,
          attempt: 1,
          ballots: Object.fromEntries(alive.map(voter => [voter.id, rng.pick(alive.filter(other => other.id !== voter.id)).id])),
          doubled: [],
          tally: {},
          exiled: out.id,
          marked: null,
          byLot: false,
        })
      }
      const result = resolveFinale(game, autoDefence(game))
      for (const score of result.scores) {
        const goal = game.players.find(player => player.id === score.seat)!.goal!
        dealt.set(goal, dealt.get(goal)! + 1)
        if (score.goalMet) met.set(goal, met.get(goal)! + 1)
      }
    }
  }
  return goals.map(goal => ({ id: goal.id, dealt: dealt.get(goal.id)!, rate: met.get(goal.id)! / Math.max(1, dealt.get(goal.id)!) }))
}

if (import.meta.main) for (const row of goalHitRates(4000)) console.log(row.id.padEnd(24), row.dealt, (row.rate * 100).toFixed(0) + '%')
