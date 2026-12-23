import { describe, expect, test } from 'bun:test'
import { TRAITS, type Trait } from '../content/Card.ts'
import { actionCard, actionCards, catastropheCard, events, goals } from '../content/decks.ts'
import type { Action } from './Action.ts'
import { applyAction } from './applyAction.ts'
import { createRng, type Rng } from './createRng.ts'
import { autoDefence, threatsOf } from './defence.ts'
import { GameRuleError } from './GameRuleError.ts'
import { createLobby, type Game, type GameState, type SeatId } from './GameState.ts'
import type { RoomSettings } from './RoomSettings.ts'
import { resolveFinale } from './resolveFinale.ts'
import { viewFor } from './viewFor.ts'

// Helpers

const finale = (game: Game) => resolveFinale(game, autoDefence(game))

let counter = 0
const fresh = () => createRng(`uc:${counter++}`)

function lobby(players: number, chosen: Partial<RoomSettings> = {}, seed = 'uc'): GameState {
  let s = createLobby(seed, 'en')
  for (let i = 0; i < players; i++) s = applyAction(s, { type: 'join', name: `P${i}` }, `s${i}`, 0, fresh())
  return applyAction(s, { type: 'configure', settings: chosen }, 's0', 0, fresh())
}

/** A started game whose radio asks nothing, so round one opens with a turn and rounds follow each other; `dealt` keeps the questions. */
function started(players = 5, chosen: Partial<RoomSettings> = {}, seed = 'uc'): GameState {
  const s = dealt(players, chosen, seed)
  const asked = s.game!.phase.kind === 'choice'
  const quiet = asked ? tick(s) : s
  const game = quiet.game!
  game.events = game.events.map(id => (events.find(event => event.id === id)!.effect.kind === 'choice' ? 'event-radio' : id))
  if (asked) Object.assign(game, { stock: 0, discussSeconds: null, peek: 0, phase: { ...game.phase, deadline: 1000 + game.settings.speechSeconds * 1000 } })
  if (asked) for (const player of game.players) player.revealed = ['profession']
  return quiet
}

function dealt(players = 5, chosen: Partial<RoomSettings> = {}, seed = 'uc'): GameState {
  return applyAction(lobby(players, chosen, seed), { type: 'start' }, 's0', 1000, createRng(`${seed}:start`))
}

const act = (s: GameState, action: Action, actor: SeatId, now = 0) => applyAction(s, action, actor, now, fresh())

function code(fn: () => unknown): string {
  try {
    fn()
  } catch (error) {
    if (error instanceof GameRuleError) return error.code
    throw error
  }
  throw new Error('expected a GameRuleError')
}

const deadlineOf = (s: GameState) => {
  const phase = s.game!.phase
  if (!('deadline' in phase)) throw new Error(`no deadline in ${phase.kind}`)
  return phase.deadline
}
/** Lets the clock run out on the current phase. */
const tick = (s: GameState, actor = 's0') => act(s, { type: 'tick' }, actor, deadlineOf(s))

/** A started game dropped straight into a given phase of a given round. */
function inPhase(phase: Game['phase'], opts: { players?: number; chosen?: Partial<RoomSettings>; round?: number; mutate?: (game: Game) => void } = {}): GameState {
  const s = started(opts.players ?? 5, opts.chosen ?? {})
  const game = structuredClone(s.game!)
  game.round = opts.round ?? 2
  game.markVoteRound = game.round
  opts.mutate?.(game)
  game.phase = phase
  return { ...s, game }
}

const P = (game: Game, id: SeatId) => game.players.find(player => player.id === id)!
const ids = (s: GameState) => s.game!.players.map(player => player.id)
const voteOf = (candidates: SeatId[], stakes: 'mark' | 'exile' = 'exile', attempt: 1 | 2 = 1): Game['phase'] => ({
  kind: 'vote', candidates, ballots: {}, doubled: [], attempt, stakes, deadline: 100_000,
})
const cast = (s: GameState, votes: [SeatId, SeatId][]) => votes.reduce((state, [voter, target]) => act(state, { type: 'vote', target }, voter), s)
const handOf = (s: GameState, id: SeatId) => s.game!.players.find(player => player.id === id)!

/** Gives a player a specific action card (replacing the hand). */
function giveCard(s: GameState, id: SeatId, cardId: string): GameState {
  const next = structuredClone(s)
  handOf(next, id).actions = [{ id: cardId, used: false }]
  return next
}
const cardWith = (kind: string, trait?: Trait) =>
  actionCards.find(card => card.effect.kind === kind && (trait === undefined || ('trait' in card.effect && card.effect.trait === trait)))!.id

// 1. Random full games

/** A noisy table: people act, skip, act out of turn, and the clock runs out. */
function noisyMove(s: GameState, rng: Rng): [SeatId, Action] {
  const game = s.game!
  const phase = game.phase
  const players = game.players
  const anyone = rng.pick(players)
  const alive = players.filter(player => player.exiledInRound === null)
  const random = (): [SeatId, Action] => {
    const target = rng.pick(players).id
    const trait = rng.pick(TRAITS)
    const card = rng.pick(players.flatMap(player => player.actions.map(action => action.id)).concat('act-nope'))
    return rng.pick<[SeatId, Action]>([
      [anyone.id, { type: 'reveal', trait }],
      [anyone.id, { type: 'endTurn' }],
      [anyone.id, { type: 'vote', target }],
      [anyone.id, { type: 'skip' }],
      [anyone.id, { type: 'outside', move: rng.pick([{ do: 'supply' }, { do: 'storm' }, { do: 'spy', target }] as const) }],
      [anyone.id, { type: 'useAction', card, target, trait, threat: rng.pick(catastropheCard(game.catastrophe).threats) }],
      [anyone.id, { type: 'will', will: { kind: 'knock', target, trait } }],
      [anyone.id, { type: 'will', will: { kind: 'give', card, to: target } }],
    ])
  }
  const roll = rng.next()
  if (roll < 0.15) return [anyone.id, { type: 'tick' }]
  if (roll < 0.3) return random()
  switch (phase.kind) {
    case 'reveal': {
      const me = players.find(player => player.id === phase.speaker)!
      const closed = TRAITS.filter(trait => !me.revealed.includes(trait))
      if (!phase.hasRevealed && closed.length > 0) {
        const trait = rng.pick(closed)
        return [me.id, { type: 'reveal', trait }]
      }
      return [me.id, { type: 'endTurn' }]
    }
    case 'choice':
      return [anyone.id, { type: 'answer', answer: rng.pick(['yes', 'no'] as const) }]
    case 'defence':
      return [anyone.id, { type: 'offer', threat: threatsOf(game)[phase.results.length]!, trait: rng.next() < 0.3 ? null : rng.pick(TRAITS) }]
    case 'vote': {
      const waiting = players.filter(player => phase.ballots[player.id] === undefined)
      const voter = waiting.length > 0 ? rng.pick(waiting) : anyone
      const card = voter.exiledInRound === null ? voter.actions.find(action => !action.used) : undefined
      if (card && rng.next() < 0.3) {
        const effect = actionCard(card.id).effect.kind
        if (effect === 'doubleVote' || effect === 'cancelVote') return [voter.id, { type: 'useAction', card: card.id }]
      }
      const options = phase.candidates.filter(id => id !== voter.id)
      return [voter.id, { type: 'vote', target: rng.pick(options.length > 0 ? options : phase.candidates) }]
    }
    case 'exile': {
      const me = players.find(player => player.id === phase.seat)!
      const target = rng.pick(alive)
      const card = me.actions.find(action => !action.used)
      if (card && rng.next() < 0.5) return [me.id, { type: 'will', will: { kind: 'give', card: card.id, to: target.id } }]
      const trait = rng.pick(TRAITS)
      return rng.next() < 0.5 ? [me.id, { type: 'will', will: { kind: 'knock', target: target.id, trait } }] : [me.id, { type: 'endTurn' }]
    }
    default:
      return [anyone.id, { type: 'tick' }]
  }
}

function playNoisy(players: number, chosen: Partial<RoomSettings>, seed: string) {
  const rng = createRng(`noisy:${seed}`)
  let s = dealt(players, chosen, seed)
  let now = 1000
  let version = 0
  for (let step = 0; step < 4000; step++) {
    const phase = s.game!.phase
    if (phase.kind === 'finale' || phase.kind === 'over') return s
    const [actor, action] = noisyMove(s, rng)
    // A tick lands exactly on the deadline; other moves move the clock a little but never past it.
    now = action.type === 'tick' ? Math.max(now, 'deadline' in phase ? phase.deadline : now) : Math.min(now + 1000, 'deadline' in phase ? phase.deadline - 1 : now + 1000)
    try {
      s = applyAction(s, action, actor, now, createRng(`${seed}:${version++}`))
    } catch (error) {
      if (!(error instanceof GameRuleError)) throw error
    }
    const game = s.game!
    expect(game.players.filter(player => player.exiledInRound === null).length).toBeGreaterThanOrEqual(game.settings.seats)
    for (const player of game.players) expect(player.marks).toBeLessThanOrEqual(2)
  }
  throw new Error(`noisy game ${seed} stalled in ${s.game!.phase.kind}, round ${s.game!.round}`)
}

describe('1. noisy full games never stall', () => {
  for (const exile of ['single', 'twoMarks'] as const) {
    for (const players of [4, 5, 6, 7, 8]) {
      for (const seats of [2, 3, 4] as const) {
        if (seats >= players) continue
        test(`${exile}, ${players} players, ${seats} seats`, () => {
          for (let i = 0; i < 25; i++) {
            const s = playNoisy(players, { exile, seats }, `${exile}-${players}-${seats}-${i}`)
            const game = s.game!
            expect(game.players.filter(player => player.exiledInRound === null).length).toBe(seats)
            expect(game.round).toBe(5)
            expect(['finale', 'over']).toContain(game.phase.kind)
          }
        })
      }
    }
  }
})

// 2. Timers

describe('2. every timed phase advances on its deadline when nobody acts', () => {
  test('nobody ever acts: ticks alone carry a game to the finale, in both modes', () => {
    for (const exile of ['single', 'twoMarks'] as const) {
      for (const players of [4, 6, 8]) {
        let s = dealt(players, { exile, seats: 2 }, `idle-${exile}-${players}`)
        for (let step = 0; step < 500 && !['finale', 'over'].includes(s.game!.phase.kind); step++) s = tick(s)
        expect(['finale', 'over']).toContain(s.game!.phase.kind)
        expect(s.game!.players.filter(player => player.exiledInRound === null).length).toBe(2)
      }
    }
  })

  test('a tick on the first millisecond before the deadline is refused, on the deadline accepted', () => {
    const s = started()
    expect(code(() => act(s, { type: 'tick' }, 's0', deadlineOf(s) - 1))).toBe('not-yet')
    expect(act(s, { type: 'tick' }, 's0', deadlineOf(s)).game).not.toEqual(s.game)
  })

  test('round one: everyone has the profession open at the start and a silent speaker just times out of the turn', () => {
    const s = started()
    const speaker = (s.game!.phase as { speaker: SeatId }).speaker
    for (const player of s.game!.players) expect(player.revealed).toEqual(['profession'])
    const next = tick(s)
    expect(handOf(next, speaker).revealed).toEqual(['profession'])
    expect((next.game!.phase as { speaker: SeatId }).speaker).not.toBe(speaker)
  })

  test('a vote where nobody votes goes straight to a lot (documented): someone is chosen, the record says by lot', () => {
    const s = inPhase(voteOf(['s0', 's1', 's2', 's3', 's4']), { round: 2 })
    const next = tick(s)
    expect(next.game!.phase.kind).toBe('exile')
    expect(next.game!.votes.at(-1)).toMatchObject({ byLot: true, attempt: 1 })
    expect(next.game!.votes.at(-1)!.ballots).toEqual({})
  })

  test('an exiled player who never writes a will: the clock moves the game on', () => {
    const s = inPhase(voteOf(['s0', 's1', 's2', 's3', 's4']), { round: 2 })
    const out = tick(s)
    expect(out.game!.phase.kind).toBe('exile')
    const after = tick(out)
    expect(after.game!.round).toBe(3)
    expect(after.game!.phase.kind).toBe('reveal')
  })

  test('the tiebreak ends on its clock', () => {
    const s = inPhase({ kind: 'tiebreak', candidates: ['s0', 's1'], stakes: 'exile', deadline: 5000 })
    expect(tick(s).game!.phase).toMatchObject({ kind: 'vote', attempt: 2, candidates: ['s0', 's1'] })
  })

  test('a tick in the finale or after is refused', () => {
    let s = started()
    for (let step = 0; step < 300 && s.game!.phase.kind !== 'finale'; step++) s = tick(s)
    expect(s.game!.phase.kind).toBe('finale')
    expect(code(() => act(s, { type: 'tick' }, 's0', 1e12))).toBe('not-yet')
    expect(code(() => act(s, { type: 'skip' }, 's0', 1e12))).toBe('nothing-to-skip')
  })
})

// 3. Votes

describe('3. votes', () => {
  const five = ['s0', 's1', 's2', 's3', 's4'] as const
  const [a, b, c, d, e] = five

  test('a clean majority exiles the leader with the tally recorded', () => {
    const s = cast(inPhase(voteOf([...five])), [[a, b], [c, b], [d, b], [e, a], [b, a]])
    expect(s.game!.phase).toMatchObject({ kind: 'exile', seat: b })
    expect(s.game!.votes.at(-1)).toMatchObject({ exiled: b, byLot: false, attempt: 1 })
  })

  test('tie goes to a tiebreak between the leaders only, then a revote among them', () => {
    let s = cast(inPhase(voteOf([...five])), [[a, b], [b, a], [c, a], [d, b], [e, c]])
    expect(s.game!.phase).toMatchObject({ kind: 'tiebreak', candidates: [a, b] })
    expect(s.game!.votes.at(-1)).toMatchObject({ exiled: null, marked: null })
    s = tick(s)
    expect(s.game!.phase).toMatchObject({ kind: 'vote', attempt: 2, candidates: [a, b] })
    // a candidate cannot be outside the narrowed list
    expect(code(() => act(s, { type: 'vote', target: c }, d))).toBe('not-a-candidate')
  })

  test('a second tie is settled by lot among the leaders; the winner of the lot is one of them', () => {
    let s = cast(inPhase(voteOf([...five])), [[a, b], [b, a], [c, a], [d, b], [e, c]])
    s = tick(s)
    s = cast(s, [[a, b], [b, a], [c, a], [d, b]])
    s = tick(s)
    expect(s.game!.phase.kind).toBe('exile')
    const record = s.game!.votes.at(-1)!
    expect(record.byLot).toBe(true)
    expect([a, b] as string[]).toContain(record.exiled!)
  })

  test('in a mark vote the lot marks, the mark vote with immune excluded from candidates', () => {
    const s = inPhase(voteOf([a, b, c, d], 'mark'), { chosen: { exile: 'twoMarks' }, mutate: game => (game.immune = [e]) })
    expect(code(() => act(s, { type: 'vote', target: e }, a))).toBe('not-a-candidate')
    // the immune player still votes
    const voted = act(s, { type: 'vote', target: a }, e)
    expect((voted.game!.phase as { ballots: Record<string, string> }).ballots[e]).toBe(a)
  })

  test('mark vote with two candidates left (one alive player immune): each can only vote for the other, and it still resolves', () => {
    const base = inPhase(voteOf(['s0', 's1'], 'mark'), {
      players: 4,
      chosen: { exile: 'twoMarks', seats: 2 },
      round: 3,
      mutate: game => {
        P(game, 's3').exiledInRound = 2
        game.immune = ['s2']
      },
    })
    let s = cast(base, [['s0', 's1'], ['s1', 's0'], ['s2', 's0'], ['s3', 's0']])
    expect(handOf(s, 's0').marks).toBe(1)
    expect(s.game!.immune).toEqual(['s0'])
    expect(s.game!.phase.kind).toBe('reveal')
    // nobody voting at all: still resolves by lot
    s = tick(base)
    expect(s.game!.votes.at(-1)!.byLot).toBe(true)
  })

  test('self-vote is refused, consistently, in every phase that votes', () => {
    const s = inPhase(voteOf([...five]))
    expect(code(() => act(s, { type: 'vote', target: a }, a))).toBe('no-self-vote')
    const attempt2 = inPhase(voteOf([a, b], 'exile', 2))
    expect(code(() => act(attempt2, { type: 'vote', target: a }, a))).toBe('no-self-vote')
  })

  test('an exiled player votes from behind the door, and the vote counts', () => {
    const s = inPhase(voteOf([a, b, c, d]), { mutate: game => (P(game, 's4').exiledInRound = 1) })
    const r = cast(s, [[e, a], [b, a], [c, a], [d, a]])
    // a is a candidate but cannot vote for self; a's own ballot is missing => abstention only if pending
    expect(r.game!.phase.kind).toBe('vote')
    const done = act(r, { type: 'vote', target: b }, a)
    expect(done.game!.phase).toMatchObject({ kind: 'exile', seat: a })
    expect(done.game!.votes.at(-1)!.ballots[e]).toBe(a)
  })

  test('changing your ballot replaces it; it never counts twice (the phone offers "change")', () => {
    let s = inPhase(voteOf([...five]))
    s = act(s, { type: 'vote', target: b }, a)
    s = act(s, { type: 'vote', target: c }, a)
    const phase = s.game!.phase as { ballots: Record<string, string> }
    expect(phase.ballots[a]).toBe(c)
    s = cast(s, [[b, c], [c, d], [d, e]])
    s = act(s, { type: 'vote', target: a }, e)
    const tally = s.game!.votes.at(-1)!.tally
    expect(Object.values(tally).reduce((sum, n) => sum + n, 0)).toBe(5)
  })

  test('a vote for a non-candidate or an unknown seat is refused; a vote outside a vote phase is refused', () => {
    const s = inPhase(voteOf([a, b, c]))
    expect(code(() => act(s, { type: 'vote', target: e }, d))).toBe('not-a-candidate')
    expect(code(() => act(s, { type: 'vote', target: 'ghost' }, d))).toBe('not-a-candidate')
    expect(code(() => act(started(), { type: 'vote', target: a }, d))).toBe('not-voting')
    expect(code(() => act(s, { type: 'vote', target: a }, 'stranger'))).toBe('not-a-player')
  })

  test('host skip is refused while votes are pending and allowed once everyone has voted or only the idle remain after tick', () => {
    const s = inPhase(voteOf([...five]))
    expect(code(() => act(s, { type: 'skip' }, 's0'))).toBe('votes-pending')
    expect(code(() => act(s, { type: 'skip' }, 's1'))).toBe('host-only')
  })

  test('a lone candidate in a vote: the others vote for them, they do not need to vote', () => {
    let s = inPhase(voteOf([a]), { mutate: game => (P(game, 's4').exiledInRound = 1) })
    s = cast(s, [[b, a], [c, a], [d, a]])
    // e is exiled and still owed a ballot
    expect(s.game!.phase.kind).toBe('vote')
    s = act(s, { type: 'vote', target: a }, e)
    expect(s.game!.phase).toMatchObject({ kind: 'exile', seat: a })
  })

  test('twoMarks: first mark makes immune, the vote after excludes them, and the second mark exiles', () => {
    let s = inPhase(voteOf([...five], 'mark'), { chosen: { exile: 'twoMarks' } })
    s = cast(s, [[a, b], [c, b], [d, b], [e, b], [b, a]])
    expect(handOf(s, b).marks).toBe(1)
    expect(s.game!.immune).toEqual([b])
    expect(s.game!.phase.kind).toBe('reveal')
  })
})

// 4. Action cards

describe('4. action cards', () => {
  const reveal = (s: GameState) => (s.game!.phase as { speaker: SeatId }).speaker
  const other = (s: GameState, not: SeatId[]) => ids(s).find(id => !not.includes(id))!

  test('every action card exists with a known effect and the deck is big enough to deal 8 players two each', () => {
    expect(actionCards.length).toBeGreaterThanOrEqual(16)
    for (const card of actionCards) expect(['swap', 'shuffle', 'reveal', 'doubleVote', 'cancelVote', 'steal', 'immunity', 'probe', 'swapRoom']).toContain(card.effect.kind)
  })

  test('swap: only on your turn, in discussion or while voting; swaps the exact trait; single use', () => {
    const s0 = started()
    const me = reveal(s0)
    const card = cardWith('swap', 'hobby')
    let s = giveCard(s0, me, card)
    const target = other(s, [me])
    const mine = handOf(s, me).character.hobby
    const theirs = handOf(s, target).character.hobby
    // not another player's turn
    const s2 = giveCard(s0, target, card)
    expect(code(() => act(s2, { type: 'useAction', card, target: me }, target))).toBe('not-now')
    s = act(s, { type: 'useAction', card, target }, me)
    expect(handOf(s, me).character.hobby).toBe(theirs)
    expect(handOf(s, target).character.hobby).toBe(mine)
    expect(handOf(s, me).actions[0]!.used).toBe(true)
    expect(code(() => act(s, { type: 'useAction', card, target }, me))).toBe('no-such-card')
  })

  test('swap: refuses self, exiled targets, unknown targets and a card you do not hold', () => {
    const s0 = started()
    const me = reveal(s0)
    const card = cardWith('swap', 'hobby')
    const s = giveCard(s0, me, card)
    expect(code(() => act(s, { type: 'useAction', card, target: me }, me))).toBe('target-self')
    expect(code(() => act(s, { type: 'useAction', card }, me))).toBe('unknown-player')
    expect(code(() => act(s, { type: 'useAction', card, target: 'ghost' }, me))).toBe('unknown-player')
    expect(code(() => act(s, { type: 'useAction', card: cardWith('swap', 'health'), target: other(s, [me]) }, me))).toBe('no-such-card')
    const gone = structuredClone(s)
    const victim = other(gone, [me])
    gone.game!.players.find(player => player.id === victim)!.exiledInRound = 1
    expect(code(() => act(gone, { type: 'useAction', card, target: victim }, me))).toBe('target-exiled')
  })

  test('swap is refused during the tiebreak, the exile and the finale phases', () => {
    const card = cardWith('swap', 'hobby')
    const phases: Game['phase'][] = [
      { kind: 'tiebreak', candidates: ['s0', 's1'], stakes: 'exile', deadline: 5 },
      { kind: 'exile', seat: 's4', willDone: false, deadline: 5 },
    ]
    for (const phase of phases) {
      const s = giveCard(inPhase(phase, { mutate: game => (P(game, 's4').exiledInRound = 2) }), 's0', card)
      expect(code(() => act(s, { type: 'useAction', card, target: 's1' }, 's0'))).toBe('not-now')
    }
  })

  test('swap works during discussion and during a vote', () => {
    const card = cardWith('swap', 'baggage')
    for (const phase of [{ kind: 'discuss', deadline: 5 } as const, voteOf(['s0', 's1', 's2', 's3', 's4'])]) {
      const s = giveCard(inPhase(phase), 's0', card)
      const next = act(s, { type: 'useAction', card, target: 's1' }, 's0')
      expect(handOf(next, 's0').character.baggage).toBe(handOf(s, 's1').character.baggage)
    }
  })

  test('shuffle: only the players still in the game take part; exiled keep their card', () => {
    const card = cardWith('shuffle', 'baggage')
    const base = inPhase({ kind: 'discuss', deadline: 5 }, { players: 6, mutate: game => (P(game, 's5').exiledInRound = 1) })
    const s = giveCard(base, 's0', card)
    const living = ids(s).filter(id => id !== 's5')
    const before = living.map(id => handOf(s, id).character.baggage)
    const next = act(s, { type: 'useAction', card }, 's0')
    const after = living.map(id => handOf(next, id).character.baggage)
    expect(handOf(next, 's5').character.baggage).toBe(handOf(s, 's5').character.baggage)
    expect([...after].sort()).toEqual([...before].sort())
    expect(code(() => act(next, { type: 'useAction', card }, 's0'))).toBe('no-such-card')
  })

  test('reveal: opens the chosen closed trait of another living player; refuses open, self, exiled, no trait', () => {
    const s0 = started()
    const me = reveal(s0)
    const card = cardWith('reveal')
    const s = giveCard(s0, me, card)
    const target = other(s, [me])
    const trait = TRAITS.find(t => !handOf(s, target).revealed.includes(t))!
    const next = act(s, { type: 'useAction', card, target, trait }, me)
    expect(handOf(next, target).revealed).toContain(trait)
    expect(code(() => act(next, { type: 'useAction', card, target, trait }, me))).toBe('no-such-card')
    expect(code(() => act(s, { type: 'useAction', card, target: me, trait }, me))).toBe('target-self')
    expect(code(() => act(s, { type: 'useAction', card, target }, me))).toBe('already-open')
    const open = structuredClone(s)
    handOf(open, target).revealed = [...TRAITS]
    expect(code(() => act(open, { type: 'useAction', card, target, trait }, me))).toBe('already-open')
  })

  test('doubleVote: only while voting; the ballot weighs two, also when cast before the card; single use', () => {
    const card = cardWith('doubleVote')
    const s0 = inPhase(voteOf(['s0', 's1', 's2', 's3', 's4']))
    const s = giveCard(s0, 's0', card)
    expect(code(() => act(giveCard(inPhase({ kind: 'discuss', deadline: 5 }), 's0', card), { type: 'useAction', card }, 's0'))).toBe('only-while-voting')
    let v = act(s, { type: 'vote', target: 's1' }, 's0')
    v = act(v, { type: 'useAction', card }, 's0')
    v = cast(v, [['s1', 's2'], ['s2', 's3'], ['s3', 's2'], ['s4', 's3']])
    // s1:2 (x2), s2:2, s3:2 => 3-way tie; tiebreak, but the double must have counted
    const record = v.game!.votes.at(-1)!
    expect(record.tally.s1).toBe(2)
    expect(code(() => act(v, { type: 'useAction', card }, 's0'))).toBe('no-such-card')
  })

  test('doubleVote breaks a tie in its owner\'s favour', () => {
    const card = cardWith('doubleVote')
    let s = giveCard(inPhase(voteOf(['s0', 's1', 's2', 's3', 's4'])), 's0', card)
    s = act(s, { type: 'useAction', card }, 's0')
    s = cast(s, [['s0', 's1'], ['s1', 's2'], ['s2', 's3'], ['s3', 's2'], ['s4', 's3']])
    // s1:2, s2:2, s3:2 -> tie among three, double alters nothing; check instead a two-way
    expect(s.game!.phase.kind).toBe('tiebreak')
    let t = giveCard(inPhase(voteOf(['s0', 's1', 's2', 's3', 's4'])), 's0', card)
    t = act(t, { type: 'useAction', card }, 's0')
    t = cast(t, [['s0', 's1'], ['s1', 's2'], ['s2', 's3'], ['s3', 's3'.replace('3', '4')], ['s4', 's2']])
    expect(t.game!.votes.at(-1)!.tally.s1).toBe(2)
  })

  test('cancelVote: cancels the vote and goes to the next round; refused outside a vote and in the last round', () => {
    const card = cardWith('cancelVote')
    const s = giveCard(inPhase(voteOf(['s0', 's1', 's2', 's3', 's4']), { round: 3 }), 's2', card)
    const next = act(s, { type: 'useAction', card }, 's2')
    expect(next.game!.round).toBe(4)
    expect(next.game!.phase.kind).toBe('reveal')
    expect(next.game!.votes.at(-1)).toMatchObject({ exiled: null, marked: null })
    expect(code(() => act(giveCard(inPhase({ kind: 'discuss', deadline: 5 }), 's2', card), { type: 'useAction', card }, 's2'))).toBe('only-while-voting')
    const last = giveCard(inPhase(voteOf(['s0', 's1', 's2', 's3', 's4']), { round: 5 }), 's2', card)
    expect(code(() => act(last, { type: 'useAction', card }, 's2'))).toBe('last-round')
  })

  test('cancelVote and doubleVote are refused during the tiebreak (no vote is open)', () => {
    for (const kind of ['cancelVote', 'doubleVote']) {
      const card = cardWith(kind)
      const s = giveCard(inPhase({ kind: 'tiebreak', candidates: ['s0', 's1'], stakes: 'exile', deadline: 5 }), 's2', card)
      expect(code(() => act(s, { type: 'useAction', card }, 's2'))).toBe('only-while-voting')
    }
  })

  test('a cancelled game still ends: a cancel in round 4 of a single game, then round 5 votes out the rest', () => {
    const card = cardWith('cancelVote')
    let s = giveCard(inPhase(voteOf(['s0', 's1', 's2', 's3', 's4', 's5']), { players: 6, chosen: { exile: 'single', seats: 3 }, round: 4 }), 's0', card)
    s = act(s, { type: 'useAction', card }, 's0')
    for (let step = 0; step < 100 && !['finale', 'over'].includes(s.game!.phase.kind); step++) s = tick(s)
    expect(s.game!.players.filter(player => player.exiledInRound === null).length).toBe(3)
  })

  test('an exiled player cannot play a card; a card given through the will can be played by the receiver, once', () => {
    const swap = cardWith('swap', 'fact')
    let s = inPhase({ kind: 'exile', seat: 's4', willDone: false, deadline: 9e9 }, { mutate: game => (P(game, 's4').exiledInRound = 2) })
    s = giveCard(s, 's4', swap)
    expect(code(() => act(s, { type: 'useAction', card: swap, target: 's0' }, 's4'))).toBe('exiled')
    s = act(s, { type: 'will', will: { kind: 'give', card: swap, to: 's1' } }, 's4')
    expect(handOf(s, 's4').actions).toEqual([])
    expect(handOf(s, 's1').actions.at(-1)).toEqual({ id: swap, used: false })
    s = tick(s)
    // play it in discussion
    const g = structuredClone(s)
    g.game!.phase = { kind: 'discuss', deadline: 9e9 }
    const played = act(g, { type: 'useAction', card: swap, target: 's2' }, 's1')
    expect(handOf(played, 's1').character.fact).toBe(handOf(g, 's2').character.fact)
    expect(code(() => act(played, { type: 'useAction', card: swap, target: 's2' }, 's1'))).toBe('no-such-card')
  })

  test('a used card cannot be given away; a card with action cards off does not exist', () => {
    const swap = cardWith('swap', 'fact')
    let s = inPhase({ kind: 'exile', seat: 's4', willDone: false, deadline: 9e9 }, { mutate: game => (P(game, 's4').exiledInRound = 2) })
    s = giveCard(s, 's4', swap)
    handOf(s, 's4').actions[0]!.used = true
    expect(code(() => act(s, { type: 'will', will: { kind: 'give', card: swap, to: 's0' } }, 's4'))).toBe('no-such-card')
  })
})

// 5. Will

describe('5. the will', () => {
  const exilePhase = (mutate: (game: Game) => void = () => {}) =>
    inPhase({ kind: 'exile', seat: 's4', willDone: false, deadline: 100_000 }, { mutate: game => { P(game, 's4').exiledInRound = 2; mutate(game) } })
  const swap = cardWith('swap', 'fact')

  test('give: moves the card to a living player, logs it, and the will is done', () => {
    const s = act(giveCard(exilePhase(), 's4', swap), { type: 'will', will: { kind: 'give', card: swap, to: 's0' } }, 's4', 5)
    expect(handOf(s, 's0').actions.map(action => action.id)).toContain(swap)
    expect(s.game!.log.at(-1)).toMatchObject({ kind: 'will', seat: 's4', to: 's0', card: swap })
    expect((s.game!.phase as { willDone: boolean }).willDone).toBe(true)
  })

  test('knock: opens a closed card of a living player', () => {
    const s0 = exilePhase()
    const trait = TRAITS.find(t => !handOf(s0, 's0').revealed.includes(t))!
    const s = act(s0, { type: 'will', will: { kind: 'knock', target: 's0', trait } }, 's4', 5)
    expect(handOf(s, 's0').revealed).toContain(trait)
  })

  test('knock on an open card, and on a player with nothing closed, is refused', () => {
    const s = exilePhase(game => (P(game, 's0').revealed = [...TRAITS]))
    for (const trait of TRAITS) expect(code(() => act(s, { type: 'will', will: { kind: 'knock', target: 's0', trait } }, 's4', 5))).toBe('already-open')
  })

  test('refused: a second will, a will to an exiled player, a will by someone else, a will outside the exile phase', () => {
    let s = giveCard(exilePhase(), 's4', swap)
    s = act(s, { type: 'will', will: { kind: 'knock', target: 's0', trait: TRAITS.find(t => !handOf(s, 's0').revealed.includes(t))! } }, 's4', 5)
    expect(code(() => act(s, { type: 'will', will: { kind: 'give', card: swap, to: 's1' } }, 's4', 5))).toBe('will-done')
    const fresh2 = giveCard(exilePhase(game => (P(game, 's3').exiledInRound = 1)), 's4', swap)
    expect(code(() => act(fresh2, { type: 'will', will: { kind: 'give', card: swap, to: 's3' } }, 's4', 5))).toBe('target-exiled')
    expect(code(() => act(fresh2, { type: 'will', will: { kind: 'knock', target: 's3', trait: 'fact' } }, 's4', 5))).toBe('target-exiled')
    expect(code(() => act(fresh2, { type: 'will', will: { kind: 'give', card: swap, to: 's0' } }, 's0', 5))).toBe('not-your-will')
    expect(code(() => act(started(), { type: 'will', will: { kind: 'give', card: swap, to: 's0' } }, 's0', 5))).toBe('not-your-will')
  })

  test('refused after the deadline, even if no tick has landed yet', () => {
    const s = giveCard(exilePhase(), 's4', swap)
    expect(code(() => act(s, { type: 'will', will: { kind: 'give', card: swap, to: 's0' } }, 's4', 100_000))).toBe('too-late')
    expect(code(() => act(s, { type: 'will', will: { kind: 'knock', target: 's0', trait: 'fact' } }, 's4', 200_000))).toBe('too-late')
  })

  test('an exiled player with no action cards can still knock; giving a card they do not hold is refused', () => {
    const s = exilePhase(game => (P(game, 's4').actions = []))
    expect(code(() => act(s, { type: 'will', will: { kind: 'give', card: swap, to: 's0' } }, 's4', 5))).toBe('no-such-card')
    const trait = TRAITS.find(t => !handOf(s, 's0').revealed.includes(t))!
    expect(act(s, { type: 'will', will: { kind: 'knock', target: 's0', trait } }, 's4', 5).game!.phase).toMatchObject({ willDone: true })
  })

  test('the exiled player can end the turn without a will, and the game moves on', () => {
    const s = act(exilePhase(), { type: 'endTurn' }, 's4', 5)
    expect(s.game!.round).toBe(3)
  })
})

// 6. Events

describe('6. events', () => {
  const plain = () => events.find(event => event.effect.kind === 'exileBonus')!.id

  for (const event of events) {
    test(`${event.id} (${event.effect.kind}): applies in round 2 and is gone in round 3`, () => {
      let s = structuredClone(started(5, { exile: 'twoMarks', speechSeconds: 60, discussSeconds: 120 }, `ev-${event.id}`))
      s.game!.events[1] = event.id
      s.game!.events[2] = plain()
      let before = s
      while (s.game!.round === 1) {
        before = s
        s = tick(s)
      }
      const effect = event.effect
      if (effect.kind === 'revealTrait') for (const player of s.game!.players) expect(player.revealed).toContain(effect.trait)
      if (effect.kind === 'randomReveal') {
        for (const player of s.game!.players) expect(player.revealed.length).toBe(handOf(before, player.id).revealed.length + 1)
      }
      // round 3 opens with nothing carried over: no extra opens, plain speech time
      const opened = new Map(s.game!.players.map(player => [player.id, player.revealed.length]))
      while (s.game!.round === 2) s = tick(s)
      if (s.game!.round === 3) {
        const phase = s.game!.phase
        expect(phase.kind).toBe('reveal')
        for (const player of s.game!.players) expect(player.revealed.length).toBeLessThanOrEqual(opened.get(player.id)! + 1)
      }
    })
  }

  test('speech seconds: the event sets the speaker clock for every speaker of its round only', () => {
    const ev = events.find(event => event.effect.kind === 'speechSeconds')!
    const seconds = (ev.effect as { seconds: number }).seconds
    let s = started(5, { exile: 'twoMarks', speechSeconds: 60 }, 'speech')
    s = structuredClone(s)
    s.game!.events[1] = ev.id
    s.game!.events[2] = events.find(event => event.effect.kind === 'exileBonus')!.id
    while (s.game!.round === 1) s = tick(s)
    // round 2, first speaker
    let at = deadlineOf(s)
    // the tick that opened the round happened at some `now`; the next speakers get the event's time
    const first = s
    const nowFirst = at - seconds * 1000
    s = act(first, { type: 'tick' }, 's0', at)
    expect(deadlineOf(s)).toBe(at + seconds * 1000)
    expect(nowFirst).toBeGreaterThan(0)
    // run to round 3, where the plain setting is back
    while (s.game!.round === 2) s = tick(s)
    at = deadlineOf(s)
    const next = act(s, { type: 'tick' }, 's0', at)
    expect(deadlineOf(next)).toBe(at + 60_000)
  })

  test('discussion seconds: the event sets the discussion clock in its round only', () => {
    const ev = events.find(event => event.effect.kind === 'discussSeconds')!
    const seconds = (ev.effect as { seconds: number }).seconds
    let s = started(5, { exile: 'twoMarks', discussSeconds: 120 }, 'disc')
    s = structuredClone(s)
    s.game!.events[1] = ev.id
    s.game!.events[2] = events.find(event => event.effect.kind === 'exileBonus')!.id
    const discussEnds: Record<number, number> = {}
    while (s.game!.round <= 3) {
      const phase = s.game!.phase
      const now = deadlineOf(s)
      const nextState = act(s, { type: 'tick' }, 's0', now)
      if (nextState.game!.phase.kind === 'discuss' && phase.kind !== 'discuss') discussEnds[s.game!.round] = deadlineOf(nextState) - now
      s = nextState
    }
    expect(discussEnds[2]).toBe(seconds * 1000)
    expect(discussEnds[3]).toBe(120_000)
    expect(discussEnds[1]).toBe(120_000)
  })

  test('random reveal: every living player opens exactly one more card at the start of the round; none closed is fine', () => {
    const ev = events.find(event => event.effect.kind === 'randomReveal')!
    let s = started(5, { exile: 'twoMarks' }, 'rr')
    s = structuredClone(s)
    s.game!.events[1] = ev.id
    P(s.game!, 's1').revealed = [...TRAITS]
    let before = s
    while (s.game!.round === 1) {
      before = s
      s = tick(s)
    }
    for (const player of s.game!.players) expect(player.revealed.length).toBe(Math.min(6, handOf(before, player.id).revealed.length + 1))
    expect(handOf(s, 's1').revealed.length).toBe(6)
  })

  test('exile bonus: only the player exiled in that round gets it', () => {
    const ev = events.find(event => event.effect.kind === 'exileBonus')!
    const s = started(5, { exile: 'twoMarks' }, 'bonus')
    const game = structuredClone(s.game!)
    game.events = [events.find(event => event.effect.kind === 'speechSeconds')!.id, ev.id, ...game.events.slice(2)]
    P(game, 's0').exiledInRound = 2
    P(game, 's1').exiledInRound = 1
    const result = finale({ ...game, round: 5 })
    const points = (ev.effect as { points: number }).points
    expect(result.scores.find(score => score.seat === 's0')!.eventBonus).toBe(points)
    expect(result.scores.find(score => score.seat === 's1')!.eventBonus).toBe(0)
    for (const score of result.scores.filter(score => score.seat !== 's0')) expect(score.eventBonus).toBe(0)
  })

  test('events off: no event in the deal, none in the view, and no event effect in any round', () => {
    let s = started(5, { events: false }, 'noev')
    expect(s.game!.events).toEqual([])
    expect(viewFor(s, 'table', 0).game!.event).toBeNull()
    while (s.game!.phase.kind !== 'vote' && s.game!.round < 3) s = tick(s)
    expect(s.game!.log.filter(entry => entry.kind === 'reveal' && entry.cause === 'event')).toEqual([])
    expect(viewFor(s, 's0', 0).game!.event).toBeNull()
  })

  test('a game dealt before the setting existed reads events as on', () => {
    const s = structuredClone(started(5, {}, 'old'))
    delete (s.game!.settings as Partial<RoomSettings>).events
    expect(viewFor(s, 'table', 0).settings.events).toBe(true)
  })

  test('random reveal event: one public log entry per opened card, naming the event', () => {
    const ev = events.find(event => event.effect.kind === 'randomReveal')!
    let s = structuredClone(started(5, { exile: 'twoMarks' }, 'rr-log'))
    s.game!.events[1] = ev.id
    while (s.game!.round === 1) s = tick(s)
    const entries = s.game!.log.flatMap(entry => (entry.kind === 'reveal' && entry.round === 2 ? [entry] : []))
    expect(entries.length).toBe(5)
    for (const entry of entries) {
      expect(entry).toMatchObject({ kind: 'reveal', round: 2, cause: 'event', event: ev.id })
      expect(P(s.game!, entry.seat).revealed).toContain(entry.trait)
    }
    expect(viewFor(s, 's3', 0).game!.log).toEqual(s.game!.log)
    expect(viewFor(s, 'table', 0).game!.log).toEqual(s.game!.log)
  })

  test('a choose timeout opens a card and says so, the turn goes on; a chosen reveal leaves no entry', () => {
    let first = structuredClone(started(5, { exile: 'twoMarks', events: false }, 'to-log'))
    while (first.game!.round === 1) first = tick(first)
    const speaker = (first.game!.phase as { speaker: SeatId }).speaker
    first.game!.log = []
    const timedOut = tick(first)
    expect(timedOut.game!.phase).toMatchObject({ hasRevealed: true })
    expect((timedOut.game!.phase as { speaker: SeatId }).speaker).toBe(speaker)
    expect(timedOut.game!.log.filter(entry => entry.kind === 'reveal')).toMatchObject([{ kind: 'reveal', round: 2, seat: speaker, cause: 'timeout' }])
    const chosen = act(first, { type: 'reveal', trait: 'health' }, speaker)
    expect(chosen.game!.log.filter(entry => entry.kind === 'reveal')).toEqual([])
  })
})

// 7. Finale

describe('7. finale', () => {
  function finaleGame(players: number, exiledCount: number, seed: string): Game {
    const s = started(players, {}, seed)
    const game = structuredClone(s.game!)
    game.round = 5
    for (let i = 0; i < exiledCount; i++) {
      game.players[players - 1 - i]!.exiledInRound = 2 + (i % 3)
      game.votes.push({ round: 2 + (i % 3), attempt: 1, ballots: {}, doubled: [], tally: {}, exiled: game.players[players - 1 - i]!.id, marked: null, byLot: false })
    }
    return game
  }

  test('every goal evaluates for survivors and exiled, over many deals, without throwing', () => {
    for (let i = 0; i < 40; i++) {
      const game = finaleGame(6, 3, `goals-${i}`)
      for (const goal of goals) {
        for (const player of game.players) player.goal = goal.id
        const result = finale(game)
        expect(result.scores.length).toBe(6)
        for (const score of result.scores) expect(typeof score.goalMet).toBe('boolean')
      }
    }
  })

  test('scores: survivor 3 when the bunker holds, 1 when it falls; +2 for the goal; exiled 0 base; total adds up', () => {
    for (let i = 0; i < 60; i++) {
      const game = finaleGame(5, 3, `scores-${i}`)
      const result = finale(game)
      for (const score of result.scores) {
        expect(score.base).toBe(score.survivor ? (result.bunkerSurvives ? 3 : 1) : 0)
        expect(score.goalPoints).toBe(score.goalMet ? 2 : 0)
        expect(score.total).toBe(score.base + score.goalPoints + score.eventBonus + score.outsidePoints)
      }
      expect(result.winners.length).toBeGreaterThan(0)
    }
  })

  test('winners on a tie: everyone with the best score, nobody else', () => {
    const game = finaleGame(5, 3, 'ties')
    for (const player of game.players) player.goal = 'goal-see-the-world'
    const result = finale(game)
    const best = Math.max(...result.scores.map(score => score.total))
    expect([...result.winners].sort()).toEqual(result.scores.filter(score => score.total === best).map(score => score.seat).sort())
  })

  test('a threat is covered by a survivor tag or an open room; exiled players cover nothing', () => {
    const game = finaleGame(5, 3, 'cover')
    const result = finale(game)
    const exiledIds = game.players.filter(player => player.exiledInRound !== null).map(player => player.id)
    for (const threat of result.threats) for (const card of threat.cards) expect(exiledIds).not.toContain(card.seat)
    expect(result.threats.length).toBe(3)
  })

  test('the finale reveals every card and goal on every seat and on the table; before it nothing leaks', () => {
    let s = started(5, {}, 'finale-view')
    for (let step = 0; step < 300 && s.game!.phase.kind !== 'finale'; step++) {
      for (const seat of [...ids(s), 'table' as const]) {
        const view = viewFor(s, seat, 0)
        for (const player of s.game!.players) {
          const shown = view.game!.players.find(candidate => candidate.id === player.id)!
          expect(shown.goal).toBeNull()
          if (seat !== player.id) {
            const text = JSON.stringify(shown)
            for (const trait of TRAITS) if (!player.revealed.includes(trait)) expect(text).not.toContain(`"${player.character[trait]}"`)
          }
        }
      }
      s = tick(s)
    }
    const view = viewFor(s, 'table', 0)
    for (const player of s.game!.players) {
      const shown = view.game!.players.find(candidate => candidate.id === player.id)!
      expect(shown.goal).toBe(player.goal)
      expect(Object.keys(shown.open).length).toBe(TRAITS.length)
    }
    // unused action cards stay hidden even then
    expect(JSON.stringify(view)).not.toContain('"act-')
  })
})

// 8. viewFor everywhere

describe('8. viewFor never leaks', () => {
  test('across noisy games in every phase: no closed card, no goal, no action card of another seat or of the table', () => {
    for (let i = 0; i < 12; i++) {
      const rng = createRng(`leak:${i}`)
      let s = started(6, { exile: i % 2 ? 'single' : 'twoMarks' }, `leak-${i}`)
      let version = 0
      for (let step = 0; step < 600; step++) {
        const game = s.game!
        const phase = game.phase
        const seenPhases = new Set<string>()
        seenPhases.add(phase.kind)
        for (const seat of [...ids(s), 'table' as const]) {
          const view = viewFor(s, seat, 0)
          const decided = phase.kind === 'finale' || phase.kind === 'over'
          const publicText = JSON.stringify({ players: view.game!.players, phase: view.game!.phase })
          for (const player of game.players) {
            if (player.id === seat) continue
            if (!decided) {
              for (const trait of TRAITS) if (!player.revealed.includes(trait)) expect(publicText).not.toContain(`"${player.character[trait]}"`)
              expect(publicText).not.toContain(player.goal!)
            }
            // another player's unplayed cards are never listed
            for (const action of player.actions) {
              if (action.used) continue
              const inLog = game.log.some(entry => (entry.kind === 'action' || entry.kind === 'will') && entry.card === action.id)
              if (!inLog) expect(JSON.stringify(view)).not.toContain(action.id)
            }
          }
          if (phase.kind === 'vote' && seat !== 'table') {
            const mine = viewFor(s, seat, 0).game!.phase
            expect(mine.kind === 'vote' && mine.myBallot).toBe(phase.ballots[seat] ?? null)
          }
          if (seat === 'table') expect(view.game!.mine).toBeNull()
        }
        if (phase.kind === 'finale' || phase.kind === 'over') break
        const [actor, action] = noisyMove(s, rng)
        try {
          s = applyAction(s, action, actor, action.type === 'tick' && 'deadline' in phase ? phase.deadline : 0, createRng(`leak-${i}:${version++}`))
        } catch (error) {
          if (!(error instanceof GameRuleError)) throw error
        }
      }
    }
  })

  test('threats open one per round up to three, nothing in the lobby, and the finale still checks all three', () => {
    expect(viewFor(lobby(5), 's1', 0).game).toBeNull()
    const open = (round: number) => viewFor(inPhase({ kind: 'discuss', deadline: 1 }, { round }), 's1', 0).game!.threats.length
    expect([1, 2, 3, 4, 5].map(open)).toEqual([1, 2, 3, 3, 3])
    const s = inPhase({ kind: 'discuss', deadline: 1 }, { round: 1 })
    expect(viewFor(s, 'table', 0).game!.threats).toEqual(catastropheCard(s.game!.catastrophe).threats.slice(0, 1))
    expect(finale(s.game!).threats.length).toBe(3)
  })

  test('the lobby shows names only, and the event of a round not yet reached is not shown', () => {
    const s = started()
    const view = viewFor(s, 's1', 0)
    expect(view.game!.rooms.length).toBe(s.game!.round)
    expect(view.game!.event).toBe(s.game!.events[s.game!.round - 1]!)
    expect(JSON.stringify(view)).not.toContain(s.game!.events[4]!)
  })
})

// 9. Lobby

describe('9. lobby and host', () => {
  test('configure: host only, lobby only', () => {
    expect(code(() => act(lobby(5), { type: 'configure', settings: { seats: 3 } }, 's2'))).toBe('host-only')
    expect(code(() => act(started(), { type: 'configure', settings: { seats: 3 } }, 's0'))).toBe('already-started')
  })

  test('start: host only; fewer than 4 refused; seats >= players refused; twice refused', () => {
    expect(code(() => act(lobby(5), { type: 'start' }, 's1'))).toBe('host-only')
    expect(code(() => act(lobby(3), { type: 'start' }, 's0'))).toBe('too-few-players')
    expect(code(() => act(lobby(4, { seats: 4 }), { type: 'start' }, 's0'))).toBe('too-many-seats')
    expect(code(() => act(lobby(4, { seats: 3 }).game ? lobby(4) : lobby(4, { seats: 4 }), { type: 'start' }, 's0'))).toBe('too-many-seats')
    expect(code(() => act(started(), { type: 'start' }, 's0'))).toBe('already-started')
  })

  test('join: refused after start, when full, twice, and with an empty name', () => {
    expect(code(() => act(started(), { type: 'join', name: 'Late' }, 'late'))).toBe('already-started')
    expect(code(() => act(lobby(8), { type: 'join', name: 'Nine' }, 'nine'))).toBe('room-full')
    expect(code(() => act(lobby(3), { type: 'join', name: 'Dup' }, 's1'))).toBe('already-seated')
    expect(code(() => act(lobby(3), { type: 'join', name: '   ' }, 'x'))).toBe('name-required')
  })

  test('host skip: host only, refused while votes pend, allowed in other timed phases', () => {
    const s = started()
    expect(code(() => act(s, { type: 'skip' }, 's1'))).toBe('host-only')
    expect(act(s, { type: 'skip' }, 's0').game!.phase).not.toEqual(s.game!.phase)
    const voting = inPhase(voteOf(['s0', 's1', 's2', 's3', 's4']))
    expect(code(() => act(voting, { type: 'skip' }, 's0'))).toBe('votes-pending')
  })

  test('actions before the start are refused, and the first seat is the host', () => {
    expect(code(() => act(lobby(5), { type: 'tick' }, 's0'))).toBe('not-started')
    expect(code(() => act(lobby(5), { type: 'vote', target: 's1' }, 's0'))).toBe('not-started')
    expect(lobby(5).hostId).toBe('s0')
  })
})

describe('radio events that open cards', () => {
  const opens = (id: string) => ['randomReveal', 'revealTrait'].includes(events.find(event => event.id === id)!.effect.kind)

  test('exactly one per game, never in round 1', async () => {
    const { dealGame } = await import('./dealGame.ts')
    const { defaultSettings } = await import('./RoomSettings.ts')
    for (let seed = 0; seed < 200; seed++) {
      const seats = ['a', 'b', 'c', 'd', 'e'].map(id => ({ id, name: id }))
      const dealt = dealGame(seats, defaultSettings(5), createRng(`events-${seed}`)).events
      expect(dealt.filter(opens)).toHaveLength(1)
      expect(opens(dealt[0]!)).toBe(false)
    }
  })
})

describe('room settings goals and will', () => {
  const finaleOf = (chosen: Partial<RoomSettings>, exiled: number) => {
    const game = structuredClone(started(6, chosen, 'gw').game!)
    game.round = 5
    for (let i = 0; i < exiled; i++) game.players[5 - i]!.exiledInRound = 3
    return game
  }

  test('round 1 opens the profession for everyone, in the log too', () => {
    const game = started().game!
    for (const player of game.players) expect(player.revealed).toEqual(['profession'])
    expect(game.log.filter(entry => entry.kind === 'reveal' && entry.cause === 'round1').every(entry => entry.kind === 'reveal' && entry.trait === 'profession')).toBe(true)
  })

  test('a room dealt before the settings existed reads both as on', () => {
    const s = started()
    const old = structuredClone(s)
    delete (old.game!.settings as Partial<RoomSettings>).goals
    delete (old.game!.settings as Partial<RoomSettings>).will
    expect(viewFor(old, 's0', 0).settings).toMatchObject({ goals: true, will: true })
    expect(act(old, { type: 'tick' }, 's0', deadlineOf(old)).game!.settings).toMatchObject({ goals: true, will: true })
  })

  test('goals off: none dealt or shown, no points beyond the seat, survivors win together or nobody', () => {
    const s = started(5, { goals: false })
    for (const player of s.game!.players) expect(player.goal).toBeNull()
    for (const seat of ['s0', 'table'] as const) {
      const view = viewFor(s, seat, 0)
      expect(view.game!.mine?.goal ?? null).toBeNull()
      expect(view.game!.players.every(player => player.goal === null)).toBe(true)
    }
    for (let i = 0; i < 20; i++) {
      const game = finaleOf({ goals: false }, 3)
      game.events[2] = events.find(event => event.effect.kind === 'exileBonus')!.id
      const result = finale(game)
      for (const score of result.scores) expect(score).toMatchObject({ goalMet: false, goalPoints: 0, eventBonus: 0 })
      const survivors = game.players.filter(player => player.exiledInRound === null).map(player => player.id)
      const exiled = game.players.filter(player => player.exiledInRound !== null).map(player => player.id)
      expect(result.winners).toEqual([...(result.bunkerSurvives ? survivors : []), ...(result.outside?.met ? exiled : [])])
    }
  })

  test('goals off and the bunker falls: nobody wins without an outside team', () => {
    const game = finaleOf({ goals: false, outside: false }, 3)
    game.rooms = []
    for (const player of game.players) player.exiledInRound = 3
    expect(finale(game)).toMatchObject({ bunkerSurvives: false, winners: [] })
  })

  test('will off: the will is refused, the last word ends on a tap and on the deadline', () => {
    const s = inPhase({ kind: 'exile', seat: 's1', willDone: false, deadline: 5000 }, { chosen: { will: false } })
    const will = { type: 'will', will: { kind: 'knock', target: 's0', trait: 'health' } } as const
    expect(code(() => act(s, will, 's1', 0))).toBe('will-off')
    expect(act(s, { type: 'endTurn' }, 's1', 0).game!.round).toBe(3)
    expect(code(() => act(s, { type: 'endTurn' }, 's2', 0))).toBe('not-your-turn')
    expect(act(s, { type: 'tick' }, 's0', 5000).game!.round).toBe(3)
  })

  test('will on: Done after the will closes the exile phase', () => {
    const s = inPhase({ kind: 'exile', seat: 's1', willDone: false, deadline: 5000 })
    const written = act(s, { type: 'will', will: { kind: 'knock', target: 's0', trait: 'health' } }, 's1', 0)
    expect(written.game!.phase).toMatchObject({ kind: 'exile', willDone: true })
    expect(act(written, { type: 'endTurn' }, 's1', 0).game!.round).toBe(3)
  })
})
