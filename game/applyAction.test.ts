import { describe, expect, test } from 'bun:test'
import { TRAITS } from '../content/Card.ts'
import { actionCard } from '../content/decks.ts'
import type { Action } from './Action.ts'
import { applyAction, CHOOSE_SECONDS } from './applyAction.ts'
import { createRng, type Rng } from './createRng.ts'
import { fittingTraits, threatsOf } from './defence.ts'
import { GameRuleError } from './GameRuleError.ts'
import { createLobby, roomSettings, type Game, type GameState, type SeatId } from './GameState.ts'
import { defaultSettings, type RoomSettings } from './RoomSettings.ts'
import { viewFor } from './viewFor.ts'

const HOUR = 60 * 60 * 1000

function lobby(players: number, seed = 'seed', chosen: Partial<RoomSettings> = {}): GameState {
  let s = createLobby(seed, 'ru')
  for (let i = 0; i < players; i++) s = applyAction(s, { type: 'join', name: `P${i}` }, `s${i}`, 0, createRng('join'))
  return applyAction(s, { type: 'configure', settings: chosen }, 's0', 0, createRng('configure'))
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
        if (bot.next() < 0.1) return [host, { type: 'skip' }]
        return [me.id, { type: 'reveal', trait: bot.pick(closed) }]
      }
      return [me.id, { type: 'endTurn' }]
    }
    case 'choice': {
      const waiting = alive.filter(player => !phase.ballots[player.id])
      return bot.next() < 0.1 ? [host, { type: 'tick' }] : [bot.pick(waiting).id, { type: 'answer', answer: bot.pick(['yes', 'no'] as const) }]
    }
    case 'defence': {
      if (bot.next() < 0.1) return [host, { type: 'tick' }]
      const me = bot.pick(alive.filter(player => phase.offers[player.id] === undefined))
      const threat = threatsOf(game)[phase.results.length]!
      const fits = fittingTraits(me, threat, phase.results)
      return [me.id, { type: 'offer', threat, trait: fits.length > 0 && bot.next() < 0.85 ? bot.pick(fits) : null }]
    }
    case 'discuss': {
      const outsider = game.players.find(player => player.exiledInRound !== null && !game.outside?.ballots[player.id])
      if (outsider && game.outside && bot.next() < 0.8) {
        const target = alive.find(player => player.revealed.length < TRAITS.length)
        if (target && bot.next() < 0.3) return [outsider.id, { type: 'outside', move: { do: 'spy', target: target.id } }]
        return [outsider.id, { type: 'outside', move: { do: game.outside.goal === 'hold' ? 'supply' : 'storm' } }]
      }
      return bot.next() < 0.5 ? [host, { type: 'skip' }] : [host, { type: 'tick' }]
    }
    case 'tiebreak':
      return bot.next() < 0.5 ? [host, { type: 'skip' }] : [host, { type: 'tick' }]
    case 'vote': {
      // Sometimes the deadline closes the vote with ballots missing.
      if (bot.next() < 0.1) return [host, { type: 'tick' }]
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

/** Rules that must hold after every single move. */
function expectInvariants(s: GameState) {
  const game = s.game!
  for (const player of game.players) {
    expect(player.marks).toBeLessThanOrEqual(2)
    if (player.marks >= 2) expect(player.exiledInRound).not.toBeNull()
  }
  const phase = game.phase
  if (phase.kind === 'vote' && phase.stakes === 'mark' && phase.attempt === 1) {
    for (const id of game.immune) expect(phase.candidates).not.toContain(id)
  }
  for (const id of game.immune) expect(game.players.find(player => player.id === id)!.exiledInRound).toBeNull()
}

function play(players: number, seed: string, chosen: Partial<RoomSettings> = {}): GameState {
  const bot = createRng(`bot:${seed}`)
  let s = lobby(players, seed, chosen)
  let version = 0
  let now = 1_000
  s = applyAction(s, { type: 'start' }, s.hostId!, now, createRng(`${seed}:${version++}`))
  for (let step = 0; step < 2000; step++) {
    const move = botMove(s, bot)
    if (!move) return s
    const [actor, action] = move
    now += action.type === 'tick' ? HOUR : 1_000
    s = applyAction(s, action, actor, now, createRng(`${seed}:${version++}`))
    expectInvariants(s)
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
  const combos = (['single', 'twoMarks'] as const).flatMap(exile =>
    [4, 5, 6, 7, 8].flatMap(players =>
      ([2, 3, 4] as const).filter(seats => seats < players).map(seats => ({ exile, players, seats })),
    ),
  )
  for (const { exile, players, seats } of combos) {
    test(`${exile}, ${players} players, ${seats} seats, 20 seeds: ends with ${seats} survivors and consistent scores`, () => {
      for (let i = 0; i < 20; i++) {
        const s = play(players, `${exile}-${players}-${seats}-${i}`, { exile, seats })
        const game = s.game!
        expect(game.phase.kind).toBe('finale')
        if (game.phase.kind !== 'finale') return
        const survivors = game.players.filter(player => player.exiledInRound === null)
        expect(survivors.length).toBe(seats)
        expect(game.round).toBe(5)

        const { result } = game.phase
        expect(result.threats.length).toBe(3)
        expect(result.bunkerSurvives).toBe(result.threats.filter(threat => threat.covered).length >= 2)
        for (const score of result.scores) {
          expect(score.total).toBe(score.base + score.goalPoints + score.eventBonus + score.outsidePoints)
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

  test('with the epilogue off the finale is over at once and no story is accepted', () => {
    const s = play(5, 'no-story', { epilogue: false })
    expect(s.game!.phase).toMatchObject({ kind: 'over', epilogue: null })
    expect(rule(() => applyAction(s, { type: 'setEpilogue', text: 'x' }, 's0', 0, createRng('x')))).toBe('epilogue-off')
  })

  test('with action cards off nobody holds any', () => {
    const s = applyAction(lobby(5, 'seed', { actionCards: false }), { type: 'start' }, 's0', 0, createRng('deal'))
    for (const player of s.game!.players) expect(player.actions).toEqual([])
  })

  test('the same seed replays the same game', () => {
    expect(play(5, 'replay')).toEqual(play(5, 'replay'))
  })
})

describe('rules', () => {
  // Without radio events: a question before the first turn would be in the way here.
  const started = () => applyAction(lobby(5, 'seed', { events: false }), { type: 'start' }, 's0', 0, createRng('deal'))
  const speaker = (s: GameState) => {
    const phase = s.game!.phase
    if (phase.kind !== 'reveal') throw new Error('not in reveal')
    return phase.speaker
  }

  test('only the host starts, and only with enough players', () => {
    expect(rule(() => applyAction(lobby(5), { type: 'start' }, 's1', 0, createRng('x')))).toBe('host-only')
    expect(rule(() => applyAction(lobby(3), { type: 'start' }, 's0', 0, createRng('x')))).toBe('too-few-players')
  })

  test('round one opens the profession for everyone by itself; the first turn is for talking', () => {
    const s = started()
    const me = speaker(s)
    for (const player of s.game!.players) expect(player.revealed).toEqual(['profession'])
    expect(s.game!.log.filter(entry => entry.kind === 'reveal' && entry.cause === 'round1')).toHaveLength(s.game!.players.length)
    expect(s.game!.phase).toMatchObject({ kind: 'reveal', hasRevealed: true, deadline: s.game!.settings.speechSeconds * 1000 })
    expect(rule(() => applyAction(s, { type: 'reveal', trait: 'health' }, me, 0, createRng('x')))).toBe('already-revealed')
  })

  test('choosing and speaking have their own timers; the turn ends only after the speech', () => {
    let s = applyAction(lobby(5, 'seed', { events: false }), { type: 'start' }, 's0', 0, createRng('deal'))
    let clock = 0
    while (s.game!.round === 1) {
      clock = (s.game!.phase as { deadline: number }).deadline
      s = applyAction(s, { type: 'tick' }, 's1', clock, createRng('x'))
    }
    const HOUR = clock
    const second = speaker(s)
    expect(s.game!.phase).toMatchObject({ kind: 'reveal', hasRevealed: false, deadline: HOUR + CHOOSE_SECONDS * 1000 })
    const other = s.game!.players.find(player => player.id !== second)!.id
    expect(rule(() => applyAction(s, { type: 'endTurn' }, second, HOUR, createRng('x')))).toBe('reveal-first')
    expect(rule(() => applyAction(s, { type: 'endTurn' }, other, HOUR, createRng('x')))).toBe('not-your-turn')

    const late = HOUR + CHOOSE_SECONDS * 1000
    const timedOut = applyAction(s, { type: 'tick' }, 's1', late, createRng('x'))
    expect(timedOut.game!.phase).toMatchObject({ kind: 'reveal', speaker: second, hasRevealed: true, deadline: late + s.game!.settings.speechSeconds * 1000 })
    expect(timedOut.game!.players.find(player => player.id === second)!.revealed).toHaveLength(2)
    expect(timedOut.game!.log.at(-1)).toMatchObject({ kind: 'reveal', seat: second, cause: 'timeout' })

    const chosen = applyAction(s, { type: 'reveal', trait: 'health' }, second, HOUR + 5000, createRng('x'))
    expect(chosen.game!.phase).toMatchObject({ hasRevealed: true, deadline: HOUR + 5000 + s.game!.settings.speechSeconds * 1000 })
    const done = applyAction(chosen, { type: 'endTurn' }, second, HOUR + 6000, createRng('x'))
    expect(done.game!.phase).toMatchObject({ kind: 'reveal', hasRevealed: false })
    expect((done.game!.phase as { speaker: SeatId }).speaker).not.toBe(second)
  })

  test('a tick before the deadline is refused; after it the speaker is moved on', () => {
    const s = started()
    expect(rule(() => applyAction(s, { type: 'tick' }, 's1', 0, createRng('x')))).toBe('not-yet')
    const next = applyAction(s, { type: 'tick' }, 's1', HOUR, createRng('x'))
    const before = speaker(s)
    expect(next.game!.phase.kind === 'reveal' && next.game!.phase.speaker).not.toBe(before)
  })

  test('a tie goes to a defence and a revote; a second tie is settled by lot', () => {
    const game: Game = structuredClone(started().game!)
    game.round = 2
    const [a, b, c, d, e] = game.players.map(player => player.id) as [string, string, string, string, string]
    game.phase = { kind: 'vote', candidates: [a, b, c, d, e], ballots: {}, doubled: [], attempt: 1, stakes: 'exile', deadline: HOUR }
    let s: GameState = { ...lobby(5), game }
    const votes: [string, string][] = [[a, b], [b, a], [c, a], [d, b], [e, c]]
    for (const [voter, target] of votes) s = applyAction(s, { type: 'vote', target }, voter, 0, createRng('v'))
    expect(s.game!.phase).toMatchObject({ kind: 'tiebreak', candidates: [a, b] })

    s = applyAction(s, { type: 'skip' }, s.hostId!, 0, createRng('v'))
    expect(s.game!.phase).toMatchObject({ kind: 'vote', candidates: [a, b], attempt: 2 })
    const revotes: [string, string][] = [[a, b], [b, a], [c, a], [d, b], [e, a]]
    for (const [voter, target] of revotes.slice(0, 4)) s = applyAction(s, { type: 'vote', target }, voter, 0, createRng('v'))
    s = applyAction(s, { type: 'tick' }, s.hostId!, HOUR, createRng('lot'))
    expect(s.game!.phase.kind).toBe('exile')
    expect(s.game!.votes.at(-1)!.byLot).toBe(true)
  })

  test('an exiled player still votes, but no longer uses action cards', () => {
    const game: Game = structuredClone(started().game!)
    game.round = 3
    const [a, b, c] = game.players.map(player => player.id) as [string, string, string]
    game.players[0]!.exiledInRound = 2
    game.phase = { kind: 'vote', candidates: game.players.slice(1).map(player => player.id), ballots: {}, doubled: [], attempt: 1, stakes: 'exile', deadline: HOUR }
    const s: GameState = { ...lobby(5), game }
    const voted = applyAction(s, { type: 'vote', target: b }, a, 0, createRng('v'))
    expect(voted.game!.phase.kind === 'vote' && voted.game!.phase.ballots[a]).toBe(b)
    expect(rule(() => applyAction(s, { type: 'useAction', card: game.players[0]!.actions[0]!.id }, a, 0, createRng('v')))).toBe('exiled')
    expect(rule(() => applyAction(s, { type: 'vote', target: c }, c, 0, createRng('v')))).toBe('no-self-vote')
  })
})

describe('room settings', () => {
  test('defaults follow the number of players until the host chooses', () => {
    expect(roomSettings(lobby(4))).toMatchObject({ seats: 2, exile: 'twoMarks' })
    expect(roomSettings(lobby(5))).toMatchObject({ seats: 2, exile: 'twoMarks' })
    expect(roomSettings(lobby(7))).toMatchObject({ seats: 3, exile: 'single' })
    expect(roomSettings(lobby(8))).toMatchObject({ seats: 4, exile: 'single' })
    expect(roomSettings(lobby(6))).toMatchObject({ seats: 3, exile: 'single' })
    expect(roomSettings(lobby(7, 'seed', { seats: 2 }))).toEqual({ ...defaultSettings(7), seats: 2 })
  })

  test('only the host configures, and only in the lobby', () => {
    expect(rule(() => applyAction(lobby(5), { type: 'configure', settings: { seats: 2 } }, 's1', 0, createRng('x')))).toBe('host-only')
    const started = applyAction(lobby(5), { type: 'start' }, 's0', 0, createRng('x'))
    expect(rule(() => applyAction(started, { type: 'configure', settings: { seats: 2 } }, 's0', 0, createRng('x')))).toBe('already-started')
  })

  test('the settings are frozen into the game, and seats must be fewer than players', () => {
    const started = applyAction(lobby(5, 'seed', { seats: 2, exile: 'single' }), { type: 'start' }, 's0', 0, createRng('x'))
    expect(started.game!.settings).toMatchObject({ seats: 2, exile: 'single' })
    expect(rule(() => applyAction(lobby(4, 'seed', { seats: 4 }), { type: 'start' }, 's0', 0, createRng('x')))).toBe('too-many-seats')
  })
})

describe('votes', () => {
  /** Round 2 of a started game, with the vote open. */
  function voting(chosen: Partial<RoomSettings>, mutate: (game: Game) => void = () => {}): GameState {
    const game: Game = structuredClone(applyAction(lobby(5, 'seed', chosen), { type: 'start' }, 's0', 0, createRng('deal')).game!)
    game.round = 2
    game.markVoteRound = 2
    mutate(game)
    const ids = game.players.filter(player => !game.immune.includes(player.id)).map(player => player.id)
    game.phase = { kind: 'vote', candidates: ids, ballots: {}, doubled: [], attempt: 1, stakes: game.settings.exile === 'twoMarks' ? 'mark' : 'exile', deadline: HOUR }
    return { ...lobby(5), game }
  }
  const cast = (s: GameState, votes: [string, string][]) =>
    votes.reduce((state, [voter, target]) => applyAction(state, { type: 'vote', target }, voter, 0, createRng('v')), s)

  test('the host cannot skip a vote that someone has yet to cast', () => {
    const s = voting({})
    const [a, b] = s.game!.players.map(player => player.id) as [string, string]
    expect(rule(() => applyAction(s, { type: 'skip' }, s.hostId!, 0, createRng('x')))).toBe('votes-pending')
    const partial = cast(s, [[a, b]])
    expect(rule(() => applyAction(partial, { type: 'skip' }, partial.hostId!, 0, createRng('x')))).toBe('votes-pending')
  })

  test('at the deadline missing ballots are abstentions', () => {
    const s = voting({ exile: 'single' })
    const [a, b] = s.game!.players.map(player => player.id) as [string, string]
    const voted = cast(s, [[a, b]])
    const ticked = applyAction(voted, { type: 'tick' }, a, HOUR, createRng('x'))
    expect(ticked.game!.votes.at(-1)!.tally[b]).toBe(1)
    expect(ticked.game!.phase).toMatchObject({ kind: 'exile', seat: b })
  })

  test('a vote in twoMarks mode marks first, makes the marked immune, and exiles on the second mark', () => {
    const s = voting({ exile: 'twoMarks' })
    const ids = s.game!.players.map(player => player.id)
    const [a, b, c, d, e] = ids as [string, string, string, string, string]
    const next = cast(s, [[a, b], [c, b], [d, b], [e, b], [b, a]])
    const game = next.game!
    expect(game.players.find(player => player.id === b)!.marks).toBe(1)
    expect(game.immune).toEqual([b])
    expect(game.votes.at(-1)).toMatchObject({ marked: b, exiled: null })
    expect(game.round).toBe(3)
    expect(game.phase.kind).toBe('reveal')

    // A second mark exiles.
    const again = structuredClone(next)
    again.game!.immune = []
    again.game!.phase = { kind: 'vote', candidates: [a, b, c], ballots: {}, doubled: [], attempt: 1, stakes: 'mark', deadline: HOUR * 300 }
    const out = cast(again, [[a, b], [c, b], [d, b], [e, b], [b, a]])
    expect(out.game!.phase).toMatchObject({ kind: 'exile', seat: b })
    expect(out.game!.votes.at(-1)).toMatchObject({ marked: b, exiled: b })
  })
})

describe('viewFor', () => {
  test('never shows a closed card, a goal, or a ballot of anyone else', () => {
    for (let i = 0; i < 30; i++) {
      const bot = createRng(`leak-${i}`)
      let s = applyAction(lobby(5, `leak-${i}`), { type: 'start' }, 's0', 0, createRng(`leak-${i}`))
      let now = 0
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
            expect(text).not.toContain('saboteur')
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
        if (move[1].type === 'tick') now += HOUR
        s = applyAction(s, move[1], move[0], now, createRng(`leak-${i}-${step}`))
      }
    }
  })
})
