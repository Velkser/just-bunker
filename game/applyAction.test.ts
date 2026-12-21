import { describe, expect, test } from 'bun:test'
import { TRAITS } from '../content/Card.ts'
import { actionCard } from '../content/decks.ts'
import type { Action } from './Action.ts'
import { applyAction } from './applyAction.ts'
import { createRng, type Rng } from './createRng.ts'
import { GameRuleError } from './GameRuleError.ts'
import { BUNKER_SEATS, createLobby, type Game, type GameState, type SeatId } from './GameState.ts'
import { viewFor } from './viewFor.ts'

const HOUR = 60 * 60 * 1000

function lobby(players: number, seed = 'seed'): GameState {
  let s = createLobby(seed, 'ru')
  for (let i = 0; i < players; i++) s = applyAction(s, { type: 'join', name: `P${i}` }, `s${i}`, 0, createRng('join'))
  return s
}

/** Plays one legal move for whoever is due; returns the actor and action, or null when the game waits for the epilogue. */
function botMove(s: GameState, bot: Rng): [SeatId, Action] | null {
  const game = s.game!
  const phase = game.phase
  const alive = game.players.filter(player => player.exiledInRound === null)
  const host = s.hostId!

  switch (phase.kind) {
    case 'reveal': {
      const me = game.players.find(player => player.id === phase.speaker)!
      const card = me.actions.find(action => !action.used)
      if (card && bot.next() < 0.3) {
        const effect = actionCard(card.id).effect
        const target = alive.find(player => player.id !== me.id)
        if (effect.kind === 'swap' || effect.kind === 'shuffle') return [me.id, { type: 'useAction', card: card.id, target: target?.id }]
        if (effect.kind === 'reveal' && target) {
          const trait = TRAITS.find(candidate => !target.revealed.includes(candidate))
          if (trait) return [me.id, { type: 'useAction', card: card.id, target: target.id, trait }]
        }
      }
      if (!phase.hasRevealed) {
        const closed = TRAITS.filter(trait => !me.revealed.includes(trait))
        if (closed.length === 0) return [me.id, { type: 'endTurn' }]
        const mustProfession = game.round === 1 && closed.includes('profession')
        if (bot.next() < 0.1) return [host, { type: 'skip' }]
        return [me.id, { type: 'reveal', trait: mustProfession ? 'profession' : bot.pick(closed) }]
      }
      return [me.id, { type: 'endTurn' }]
    }
    case 'discuss':
    case 'tiebreak':
      return bot.next() < 0.5 ? [host, { type: 'skip' }] : [host, { type: 'tick' }]
    case 'vote': {
      const waiting = game.players.filter(player => phase.ballots[player.id] === undefined)
      const voter = bot.pick(waiting)
      const card = voter.exiledInRound === null ? voter.actions.find(action => !action.used) : undefined
      if (card && bot.next() < 0.3) {
        const effect = actionCard(card.id).effect.kind
        if (effect === 'doubleVote') return [voter.id, { type: 'useAction', card: card.id }]
        if (effect === 'cancelVote' && game.round < 5) return [voter.id, { type: 'useAction', card: card.id }]
      }
      const options = phase.candidates.filter(id => id !== voter.id)
      // Herd voting makes ties rare; spread votes make them common. Both paths get exercised.
      return [voter.id, { type: 'vote', target: bot.next() < 0.5 ? options[0]! : bot.pick(options) }]
    }
    case 'exile': {
      const me = game.players.find(player => player.id === phase.seat)!
      if (!phase.willDone && bot.next() < 0.7) {
        const card = me.actions.find(action => !action.used)
        const target = bot.pick(alive)
        if (card && bot.next() < 0.5) return [me.id, { type: 'will', will: { kind: 'give', card: card.id, to: target.id } }]
        const trait = TRAITS.find(candidate => !target.revealed.includes(candidate))
        if (trait) return [me.id, { type: 'will', will: { kind: 'knock', target: target.id, trait } }]
      }
      return [me.id, { type: 'endTurn' }]
    }
    case 'finale':
    case 'over':
      return null
  }
}

function play(players: number, seed: string): GameState {
  const bot = createRng(`bot:${seed}`)
  let s = lobby(players, seed)
  let version = 0
  let now = 1_000
  s = applyAction(s, { type: 'start' }, s.hostId!, now, createRng(`${seed}:${version++}`))
  for (let step = 0; step < 2000; step++) {
    const move = botMove(s, bot)
    if (!move) return s
    const [actor, action] = move
    now += action.type === 'tick' ? HOUR : 1_000
    s = applyAction(s, action, actor, now, createRng(`${seed}:${version++}`))
  }
  throw new Error(`game ${seed} did not finish`)
}

function rule(fn: () => unknown): string {
  try {
    fn()
  } catch (error) {
    if (error instanceof GameRuleError) return error.code
    throw error
  }
  throw new Error('expected a GameRuleError')
}

describe('a full game', () => {
  for (const players of [4, 5, 6, 8]) {
    test(`${players} players, 100 seeds: ends with ${BUNKER_SEATS} survivors and consistent scores`, () => {
      for (let i = 0; i < 100; i++) {
        const s = play(players, `p${players}-${i}`)
        const game = s.game!
        expect(game.phase.kind).toBe('finale')
        if (game.phase.kind !== 'finale') return
        const survivors = game.players.filter(player => player.exiledInRound === null)
        expect(survivors.length).toBe(BUNKER_SEATS)
        expect(game.round).toBe(5)

        const { result } = game.phase
        expect(result.threats.length).toBe(3)
        expect(result.bunkerSurvives).toBe(result.threats.every(threat => threat.covered))
        for (const score of result.scores) {
          expect(score.total).toBe(score.base + score.goalPoints + score.eventBonus)
          expect(score.survivor).toBe(survivors.some(player => player.id === score.seat))
        }
        const best = Math.max(...result.scores.map(score => score.total))
        expect(result.winners.length).toBeGreaterThan(0)
        for (const winner of result.winners) expect(result.scores.find(score => score.seat === winner)!.total).toBe(best)

        const over = applyAction(s, { type: 'setEpilogue', text: 'story' }, s.hostId!, 0, createRng('x'))
        expect(over.game!.phase.kind).toBe('over')
      }
    })
  }

  test('the same seed replays the same game', () => {
    expect(play(5, 'replay')).toEqual(play(5, 'replay'))
  })
})

describe('rules', () => {
  const started = () => applyAction(lobby(5), { type: 'start' }, 's0', 0, createRng('deal'))
  const speaker = (s: GameState) => {
    const phase = s.game!.phase
    if (phase.kind !== 'reveal') throw new Error('not in reveal')
    return phase.speaker
  }

  test('only the host starts, and only with enough players', () => {
    expect(rule(() => applyAction(lobby(5), { type: 'start' }, 's1', 0, createRng('x')))).toBe('host-only')
    expect(rule(() => applyAction(lobby(3), { type: 'start' }, 's0', 0, createRng('x')))).toBe('too-few-players')
  })

  test('the first round opens professions first, on your own turn only', () => {
    const s = started()
    const me = speaker(s)
    const other = s.game!.players.find(player => player.id !== me)!.id
    if (s.game!.players.find(player => player.id === me)!.revealed.includes('profession')) return
    expect(rule(() => applyAction(s, { type: 'reveal', trait: 'health' }, me, 0, createRng('x')))).toBe('profession-first')
    expect(rule(() => applyAction(s, { type: 'reveal', trait: 'profession' }, other, 0, createRng('x')))).toBe('not-your-turn')
    expect(rule(() => applyAction(s, { type: 'endTurn' }, me, 0, createRng('x')))).toBe('reveal-first')
  })

  test('a tick before the deadline is refused; after it the speaker is moved on', () => {
    const s = started()
    expect(rule(() => applyAction(s, { type: 'tick' }, 's1', 0, createRng('x')))).toBe('not-yet')
    const next = applyAction(s, { type: 'tick' }, 's1', HOUR, createRng('x'))
    const before = speaker(s)
    expect(next.game!.players.find(player => player.id === before)!.revealed.length).toBeGreaterThan(0)
    expect(next.game!.phase.kind === 'reveal' && next.game!.phase.speaker).not.toBe(before)
  })

  test('a tie goes to a defence and a revote; a second tie is settled by lot', () => {
    const game: Game = structuredClone(started().game!)
    game.round = 2
    const [a, b, c, d, e] = game.players.map(player => player.id) as [string, string, string, string, string]
    game.phase = { kind: 'vote', candidates: [a, b, c, d, e], ballots: {}, doubled: [], attempt: 1, deadline: HOUR }
    let s: GameState = { ...lobby(5), game }
    const votes: [string, string][] = [[a, b], [b, a], [c, a], [d, b], [e, c]]
    for (const [voter, target] of votes) s = applyAction(s, { type: 'vote', target }, voter, 0, createRng('v'))
    expect(s.game!.phase).toMatchObject({ kind: 'tiebreak', candidates: [a, b] })

    s = applyAction(s, { type: 'skip' }, s.hostId!, 0, createRng('v'))
    expect(s.game!.phase).toMatchObject({ kind: 'vote', candidates: [a, b], attempt: 2 })
    const revotes: [string, string][] = [[a, b], [b, a], [c, a], [d, b], [e, a]]
    for (const [voter, target] of revotes.slice(0, 4)) s = applyAction(s, { type: 'vote', target }, voter, 0, createRng('v'))
    s = applyAction(s, { type: 'skip' }, s.hostId!, 0, createRng('lot'))
    expect(s.game!.phase.kind).toBe('exile')
    expect(s.game!.votes.at(-1)!.byLot).toBe(true)
  })

  test('an exiled player still votes, but no longer uses action cards', () => {
    const game: Game = structuredClone(started().game!)
    game.round = 3
    const [a, b, c] = game.players.map(player => player.id) as [string, string, string]
    game.players[0]!.exiledInRound = 2
    game.phase = { kind: 'vote', candidates: game.players.slice(1).map(player => player.id), ballots: {}, doubled: [], attempt: 1, deadline: HOUR }
    const s: GameState = { ...lobby(5), game }
    const voted = applyAction(s, { type: 'vote', target: b }, a, 0, createRng('v'))
    expect(voted.game!.phase.kind === 'vote' && voted.game!.phase.ballots[a]).toBe(b)
    expect(rule(() => applyAction(s, { type: 'useAction', card: game.players[0]!.actions[0]!.id }, a, 0, createRng('v')))).toBe('exiled')
    expect(rule(() => applyAction(s, { type: 'vote', target: c }, c, 0, createRng('v')))).toBe('no-self-vote')
  })
})

describe('viewFor', () => {
  test('never shows a closed card, a goal, or a ballot of anyone else', () => {
    for (let i = 0; i < 30; i++) {
      const bot = createRng(`leak-${i}`)
      let s = applyAction(lobby(5, `leak-${i}`), { type: 'start' }, 's0', 0, createRng(`leak-${i}`))
      for (let step = 0; step < 60; step++) {
        const game = s.game!
        if (game.phase.kind === 'finale') break
        for (const seat of [...game.players.map(player => player.id), 'table' as const]) {
          const view = viewFor(s, seat, 0)
          const text = JSON.stringify(view.game!.players)
          for (const player of game.players) {
            if (player.id === seat) continue
            for (const trait of TRAITS) {
              if (!player.revealed.includes(trait)) expect(text).not.toContain(`"${player.character[trait]}"`)
            }
            expect(text).not.toContain(player.goal)
          }
          if (game.phase.kind === 'vote') {
            const phase = view.game!.phase
            expect(phase.kind === 'vote' && phase.myBallot).toBe(seat === 'table' ? null : (game.phase.ballots[seat] ?? null))
            expect(JSON.stringify(phase)).not.toContain('ballots')
          }
          expect(view.game!.mine === null).toBe(seat === 'table')
        }
        const move = botMove(s, bot)
        if (!move) break
        s = applyAction(s, move[1], move[0], HOUR * (step + 1), createRng(`leak-${i}-${step}`))
      }
    }
  })
})
