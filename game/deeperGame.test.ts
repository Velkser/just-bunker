import { describe, expect, test } from 'bun:test'
import { TRAITS, type ActionEffect } from '../content/Card.ts'
import { actionCards, eventCard, events, rooms } from '../content/decks.ts'
import type { Action } from './Action.ts'
import { applyAction } from './applyAction.ts'
import { createRng } from './createRng.ts'
import { autoDefence, fittingTraits, helpingRoom, needOf, POINTS_PER_THREAT, settleThreat, threatsOf } from './defence.ts'
import { GameRuleError } from './GameRuleError.ts'
import { createLobby, type Game, type GameState, type SeatId } from './GameState.ts'
import { resolveFinale } from './resolveFinale.ts'
import type { RoomSettings } from './RoomSettings.ts'
import { viewFor } from './viewFor.ts'

const FAR = 1e9
let step = 0
const act = (s: GameState, action: Action, actor: SeatId, now = 0) => applyAction(s, action, actor, now, createRng(`deeper:${step++}`))

function code(fn: () => unknown): string {
  try {
    fn()
  } catch (error) {
    if (error instanceof GameRuleError) return error.code
    throw error
  }
  throw new Error('expected a GameRuleError')
}

function lobby(players: number, chosen: Partial<RoomSettings> = {}) {
  let s = createLobby('deeper', 'en')
  for (let i = 0; i < players; i++) s = act(s, { type: 'join', name: `P${i}` }, `s${i}`)
  return act(s, { type: 'configure', settings: chosen }, 's0')
}

/** A dealt game put into a phase by hand; `out` are exiled in round 2. */
function put(phase: Game['phase'], { players = 5, chosen = {}, round = 3, out = [], edit }: { players?: number; chosen?: Partial<RoomSettings>; round?: number; out?: SeatId[]; edit?: (game: Game) => void } = {}) {
  const s = act(lobby(players, chosen), { type: 'start' }, 's0')
  const game = s.game!
  Object.assign(game, { round, phase, stock: 0, peek: 0, discussSeconds: null, markVoteRound: round })
  for (const player of game.players) {
    if (out.includes(player.id)) {
      player.exiledInRound = 2
      player.revealed = [...TRAITS]
      game.votes.push({ round: 2, attempt: 1, ballots: {}, doubled: [], tally: {}, exiled: player.id, marked: null, byLot: false })
    }
  }
  edit?.(game)
  return s
}
const P = (s: GameState, id: SeatId) => s.game!.players.find(player => player.id === id)!
const discuss: Game['phase'] = { kind: 'discuss', deadline: FAR }
const give = (kind: ActionEffect['kind'], to: SeatId) => (game: Game) => {
  game.players.find(player => player.id === to)!.actions = [{ id: actionCards.find(card => card.effect.kind === kind)!.id, used: false }]
}
const cardOf = (s: GameState, id: SeatId) => P(s, id).actions[0]!.id

describe('defence', () => {
  const start = (edit?: (game: Game) => void) => put({ kind: 'defence', offers: {}, results: [], deadline: FAR }, { round: 5, out: ['s2', 's3', 's4'], edit })

  test('a room gives one point however many fit, a card one each, and two points close a threat', () => {
    const { game } = start()
    const threat = threatsOf(game!)[0]!
    const room = helpingRoom(game!, threat)
    const none = settleThreat(game!, [], { s0: null, s1: null })
    expect(none).toMatchObject({ need: POINTS_PER_THREAT, points: room ? 1 : 0, covered: false })
    const both = settleThreat(game!, [], { s0: 'fact', s1: 'hobby' })
    expect(both.covered).toBe(true)
  })

  test('offers stay secret until everyone has given, then open together; a spent card is not offered again', () => {
    for (let i = 0; i < 40; i++) {
      const s = start()
      const threat = threatsOf(s.game!)[0]!
      const [trait] = fittingTraits(P(s, 's0'), threat, [])
      if (!trait) continue
      const offered = act(s, { type: 'offer', threat, trait }, 's0')
      const other = viewFor(offered, 's1', 0).game!.phase
      expect(other).toMatchObject({ kind: 'defence', offered: ['s0'] })
      expect(JSON.stringify(other)).not.toContain('myOffer')
      const next = act(offered, { type: 'offer', threat, trait: null }, 's1')
      expect(code(() => act(next, { type: 'offer', threat, trait: null }, 's1'))).toBe('threat-passed')
      const phase = next.game!.phase
      if (phase.kind !== 'defence') throw new Error('expected the next threat')
      expect(phase.results[0]!.cards).toEqual([{ seat: 's0', trait }])
      expect(P(next, 's0').revealed).toContain(trait)
      for (const id of threatsOf(next.game!)) expect(fittingTraits(P(next, 's0'), id, phase.results)).not.toContain(trait)
      return
    }
    throw new Error('no deal gave s0 a fitting card')
  })

  test('a card that does not help is refused, and so is an exiled player', () => {
    const s = start()
    const threat = threatsOf(s.game!)[0]!
    const fits = fittingTraits(P(s, 's0'), threat, [])
    const useless = TRAITS.find(trait => !fits.includes(trait))!
    expect(code(() => act(s, { type: 'offer', threat, trait: useless }, 's0'))).toBe('does-not-help')
    expect(code(() => act(s, { type: 'offer', threat, trait: null }, 's2'))).toBe('exiled')
    expect(code(() => act(s, { type: 'skip' }, 's0'))).toBe('votes-pending')
  })

  test('silence gives a fitting card; saying nothing while holding one is remembered', () => {
    let silent = start()
    for (let i = 0; i < 3; i++) silent = act(silent, { type: 'tick' }, 's0', FAR * (i + 1))
    expect(silent.game!.withheld).toEqual([])
    expect(silent.game!.phase.kind).toBe('finale')

    let greedy = start()
    let had = 0
    for (let i = 0; i < 3; i++) {
      const phase = greedy.game!.phase
      if (phase.kind !== 'defence') throw new Error('expected defence')
      const threat = threatsOf(greedy.game!)[i]!
      if (fittingTraits(P(greedy, 's0'), threat, phase.results).length > 0) had++
      greedy = act(act(greedy, { type: 'offer', threat, trait: null }, 's0'), { type: 'offer', threat, trait: null }, 's1')
    }
    expect(greedy.game!.withheld.filter(seat => seat === 's0').length).toBe(had)
  })

  test('the stock fills only gaps it can close; below zero it makes the first threats harder', () => {
    const rich = start(game => void (game.stock = 1)).game!
    rich.rooms = []
    const zero = settleThreat(rich, [], { s0: null, s1: null })
    expect(zero).toMatchObject({ points: 0, stock: 0, covered: false })
    const one = settleThreat(rich, [zero], { s0: 'fact', s1: null })
    expect(one).toMatchObject({ points: 2, stock: 1, covered: true })
    expect(settleThreat(rich, [zero, one], { s0: 'hobby', s1: null })).toMatchObject({ stock: 0, covered: false })

    const poor = start(game => void (game.stock = -1)).game!
    expect(needOf(poor, [])).toBe(POINTS_PER_THREAT + 1)
    expect(needOf(poor, [zero])).toBe(POINTS_PER_THREAT)
  })
})

describe('outside', () => {
  test('supplies and storms move the stock when the discussion ends, and survivors only learn that something happened', () => {
    for (const [move, by] of [['supply', 1], ['storm', -1]] as const) {
      let s = put(discuss, { out: ['s4'] })
      s = act(s, { type: 'outside', move: { do: move } }, 's4')
      expect(s.game!.stock).toBe(0)
      expect(viewFor(s, 's0', 0).game!.outside).toBeNull()
      expect(viewFor(s, 's4', 0).game!.outside!.moves).toEqual({ s4: { do: move } })
      s = act(s, { type: 'tick' }, 's0', FAR)
      expect(s.game!.stock).toBe(by)
      expect(s.game!.outside!.ballots).toEqual({})
      const entry = (seat: SeatId | 'table') => viewFor(s, seat, 0).game!.log.find(item => item.kind === 'outside')
      expect(entry('s0')).toMatchObject({ did: 'secret' })
      expect(entry('table')).toMatchObject({ did: 'secret' })
      expect(entry('s4')).toMatchObject({ did: move })
    }
  })

  test('a spy opens one closed card of the chosen survivor', () => {
    let s = put(discuss, { out: ['s4'] })
    const before = P(s, 's1').revealed.length
    s = act(s, { type: 'outside', move: { do: 'spy', target: 's1' } }, 's4')
    s = act(s, { type: 'tick' }, 's0', FAR)
    expect(s.game!.log).toContainEqual(expect.objectContaining({ kind: 'reveal', seat: 's1', cause: 'spy' }))
    expect(P(s, 's1').revealed.length).toBeGreaterThan(before)
  })

  test('the most chosen move wins', () => {
    let s = put(discuss, { players: 6, out: ['s3', 's4', 's5'], chosen: { seats: 2 } })
    s = act(s, { type: 'outside', move: { do: 'storm' } }, 's3')
    s = act(s, { type: 'outside', move: { do: 'supply' } }, 's4')
    s = act(s, { type: 'outside', move: { do: 'supply' } }, 's5')
    expect(act(s, { type: 'tick' }, 's0', FAR).game!.stock).toBe(1)
  })

  test('refused inside, when the room plays without it, and against an exiled target', () => {
    const s = put(discuss, { out: ['s3', 's4'] })
    expect(code(() => act(s, { type: 'outside', move: { do: 'supply' } }, 's0'))).toBe('not-outside')
    expect(code(() => act(s, { type: 'outside', move: { do: 'spy', target: 's3' } }, 's4'))).toBe('target-exiled')
    expect(code(() => act(put(discuss, { out: ['s4'], chosen: { outside: false } }), { type: 'outside', move: { do: 'supply' } }, 's4'))).toBe('outside-off')
  })
})

describe('radio votes', () => {
  const ask = (id: string, round = 3) => put({ kind: 'choice', event: id, ballots: {}, deadline: FAR }, { round, edit: game => void (game.events[round - 1] = id) })
  const answer = (s: GameState, given: ('yes' | 'no')[]) => given.reduce((state, reply, i) => act(state, { type: 'answer', answer: reply }, `s${i}`), s)

  test('a majority of yes is a yes, a tie or silence is a no, and the turns begin', () => {
    const last = (s: GameState) => s.game!.log.at(-1)
    const yes = answer(ask('event-cat'), ['yes', 'yes', 'yes', 'no', 'no'])
    expect(yes.game!.log).toContainEqual(expect.objectContaining({ kind: 'choice', answer: 'yes' }))
    expect(yes.game!.phase.kind).toBe('reveal')
    const tie = act(answer(ask('event-cat'), ['yes', 'no']), { type: 'tick' }, 's0', FAR)
    expect(last(tie)).toMatchObject({ answer: 'no' })
    expect(last(act(ask('event-cat'), { type: 'tick' }, 's0', FAR))).toMatchObject({ answer: 'no' })
  })

  test('ballots are secret: a view tells who answered, not what', () => {
    const phase = viewFor(answer(ask('event-cat'), ['yes']), 's1', 0).game!.phase
    expect(phase).toMatchObject({ kind: 'choice', answered: ['s0'], mine: null })
    expect(JSON.stringify(phase)).not.toContain('yes')
  })

  test('each question does what it says', () => {
    const yes = ['yes', 'yes', 'yes', 'yes', 'yes'] as const
    const no = ['no', 'no', 'no', 'no', 'no'] as const
    expect(answer(ask('event-cat'), [...yes]).game!).toMatchObject({ stock: 1, discussSeconds: 60 })
    const party = answer(ask('event-birthday'), [...yes])
    expect(party.game!.stock).toBe(-1)
    for (const player of party.game!.players) expect(player.actions.length).toBe(3)
    expect(new Set(party.game!.players.flatMap(player => player.actions.map(action => action.id))).size).toBe(15)
    const before = ask('event-strange-smell')
    const opened = (s: GameState) => s.game!.players.reduce((sum, player) => sum + player.revealed.length, 0)
    expect(opened(answer(before, [...yes]))).toBe(opened(before) + 2)
    expect(answer(before, [...no]).game!.stock).toBe(-1)
    expect(Math.abs(answer(ask('event-knocking'), [...yes]).game!.stock)).toBe(1)
    const tv = answer(ask('event-old-tv'), [...yes])
    expect(viewFor(tv, 'table', 0).game!.rooms.length).toBe(4)
  })

  test('a room opened early does not open twice: the next round adds none', () => {
    const s = put(discuss, { round: 2, edit: game => Object.assign(game, { peek: 1, events: game.events.map(() => 'event-radio') }) })
    expect(viewFor(s, 'table', 0).game!.rooms.length).toBe(3)
    const next = act(s, { type: 'tick' }, 's0', FAR)
    expect(next.game!.round).toBe(3)
    expect(viewFor(next, 'table', 0).game!.rooms.length).toBe(3)
  })

  test('every game asks at least one question, opens cards by radio once, and never in round one', () => {
    const kind = (id: string) => events.find(event => event.id === id)!.effect.kind
    for (let i = 0; i < 100; i++) {
      const s = applyAction(lobby(5), { type: 'start' }, 's0', 0, createRng(`deal-${i}`))
      const kinds = s.game!.events.map(kind)
      expect(kinds.length).toBe(5)
      expect(kinds).toContain('choice')
      expect(kinds.filter(candidate => candidate === 'randomReveal' || candidate === 'revealTrait').length).toBe(1)
      expect(['randomReveal', 'revealTrait']).not.toContain(kinds[0]!)
    }
  })
})

describe('new action cards', () => {
  test('steal moves an unused card; nothing to take is refused and costs nothing', () => {
    const s = put(discuss, { edit: give('steal', 's0') })
    const card = cardOf(s, 's0')
    const before = P(s, 's1').actions.length
    const next = act(s, { type: 'useAction', card, target: 's1' }, 's0')
    expect(P(next, 's1').actions.length).toBe(before - 1)
    expect(P(next, 's0').actions.filter(action => !action.used).length).toBe(1)
    // What was taken is nobody else's business.
    expect(JSON.stringify(viewFor(next, 's2', 0).game!.log)).not.toContain(P(next, 's0').actions[1]!.id)
    P(s, 's1').actions = []
    expect(code(() => act(s, { type: 'useAction', card, target: 's1' }, 's0'))).toBe('nothing-to-steal')
  })

  test('immunity takes the player off the next ballot only, and is refused once voting or with too few left', () => {
    const s = put(discuss, { round: 2, chosen: { exile: 'single' }, edit: give('immunity', 's0') })
    const card = cardOf(s, 's0')
    const vote = act(act(s, { type: 'useAction', card }, 's0'), { type: 'tick' }, 's1', FAR)
    const phase = vote.game!.phase
    if (phase.kind !== 'vote') throw new Error('expected a vote')
    expect(phase.candidates).not.toContain('s0')
    expect(code(() => act(vote, { type: 'vote', target: 's0' }, 's1'))).toBe('not-a-candidate')
    expect(act(vote, { type: 'tick' }, 's1', FAR * 3).game!.shielded).toEqual([])

    const late = put({ ...phase }, { edit: give('immunity', 's0') })
    expect(code(() => act(late, { type: 'useAction', card }, 's0'))).toBe('before-the-vote')
    const few = put(discuss, { out: ['s3', 's4'], edit: game => (give('immunity', 's0')(game), (game.immune = ['s1'])) })
    expect(code(() => act(few, { type: 'useAction', card }, 's0'))).toBe('too-few-candidates')
  })

  test('the lie detector tells the truth about closed cards, and only about open threats', () => {
    const s = put(discuss, { round: 1, edit: give('probe', 's0') })
    const card = cardOf(s, 's0')
    const [open, , later] = threatsOf(s.game!)
    const next = act(s, { type: 'useAction', card, target: 's1', threat: open }, 's0')
    const truth = fittingTraits(P(s, 's1'), open!, []).some(trait => !P(s, 's1').revealed.includes(trait))
    expect(next.game!.log.at(-1)).toMatchObject({ kind: 'action', answer: truth })
    expect(code(() => act(s, { type: 'useAction', card, target: 's1', threat: later }, 's0'))).toBe('no-such-threat')
  })

  test('swapping a room replaces the newest one with a room not in the game', () => {
    const s = put(discuss, { edit: give('swapRoom', 's0') })
    const next = act(s, { type: 'useAction', card: cardOf(s, 's0') }, 's0')
    expect(next.game!.rooms[2]).not.toBe(s.game!.rooms[2])
    expect(s.game!.rooms).not.toContain(next.game!.rooms[2]!)
    expect(rooms.map(room => room.id)).toContain(next.game!.rooms[2]!)
    expect(next.game!.log.at(-1)).toMatchObject({ rooms: { from: s.game!.rooms[2], to: next.game!.rooms[2] } })
  })
})

describe('saboteur', () => {
  test('needs six players, is one of them, has no goal, and only they are told', () => {
    expect(code(() => act(lobby(5, { saboteur: true }), { type: 'start' }, 's0'))).toBe('saboteur-needs-six')
    const s = act(lobby(6, { saboteur: true }), { type: 'start' }, 's0')
    const [saboteur, ...rest] = s.game!.players.filter(player => player.saboteur)
    expect(rest).toEqual([])
    expect(saboteur!.goal).toBeNull()
    expect(s.game!.outside!.goal).toBe('hold')
    for (const player of s.game!.players) expect(viewFor(s, player.id, 0).game!.mine!.saboteur).toBe(player.id === saboteur!.id)
    expect(JSON.stringify(viewFor(s, 'table', 0).game)).not.toContain('saboteur')
  })

  test('wins alone if the bunker falls and never if it holds, with goals or without', () => {
    for (const goals of [true, false]) {
      const seen = new Set<boolean>()
      for (let i = 0; i < 60; i++) {
        const { game } = put(discuss, { players: 6, round: 5, out: ['s3', 's4', 's5'], chosen: { saboteur: true, goals } })
        const result = resolveFinale(game!, autoDefence(game!))
        const saboteur = game!.players.find(player => player.saboteur)!.id
        seen.add(result.bunkerSurvives)
        if (result.bunkerSurvives) expect(result.winners).not.toContain(saboteur)
        else expect(result.winners).toEqual([saboteur])
        expect(result.saboteur).toBe(saboteur)
      }
      expect(seen.size).toBe(2)
    }
  })
})

describe('goals about a player', () => {
  const met = (goal: string, target: SeatId, seat: SeatId = 's0') => {
    // s0, s1, s2 stay; s3 leaves before s4.
    const { game } = put(discuss, { round: 5, out: ['s3', 's4'] })
    game!.votes.sort((a, b) => a.exiled!.localeCompare(b.exiled!))
    Object.assign(game!.players.find(player => player.id === seat)!, { goal, goalTarget: target })
    return resolveFinale(game!, autoDefence(game!)).scores.find(score => score.seat === seat)!.goalMet
  }
  test('each reads the fate of its person', () => {
    expect([met('goal-same-fate', 's1'), met('goal-same-fate', 's3'), met('goal-same-fate', 's3', 's4')]).toEqual([true, false, true])
    expect([met('goal-grudge', 's3'), met('goal-grudge', 's1')]).toEqual([true, false])
    expect([met('goal-guardian', 's1'), met('goal-guardian', 's3')]).toEqual([true, false])
    expect([met('goal-outlast', 's3'), met('goal-outlast', 's1'), met('goal-outlast', 's3', 's4'), met('goal-outlast', 's4', 's3')]).toEqual([true, false, true, false])
  })
  test('the person is never yourself, and the target is told only to the holder', () => {
    for (let i = 0; i < 60; i++) {
      const s = applyAction(lobby(8), { type: 'start' }, 's0', 0, createRng(`goals-${i}`))
      for (const player of s.game!.players) expect(player.goalTarget).not.toBe(player.id)
      expect(viewFor(s, 'table', 0).game!.players.every(player => player.goalTarget === null)).toBe(true)
    }
  })
})

describe('rematch and the lobby', () => {
  test('anyone returns the same table to the lobby and becomes the host; settings stay, and a new deal differs', () => {
    const result = resolveFinale(put(discuss).game!, [])
    const over = put({ kind: 'over', result, epilogue: null }, { chosen: { seats: 3 } })
    const again = act(over, { type: 'rematch' }, 's2')
    expect(again).toMatchObject({ game: null, hostId: 's2', chosen: { seats: 3 } })
    expect(again.seats).toEqual(over.seats)
    expect(act(again, { type: 'start' }, 's2').game!.round).toBe(1)
    expect(code(() => act(put(discuss), { type: 'rematch' }, 's0'))).toBe('not-finale')
  })

  test('the host frees a seat in the lobby, and that phone reads as nobody', () => {
    const s = lobby(5)
    const next = act(s, { type: 'kick', seat: 's3' }, 's0')
    expect(next.seats.map(seat => seat.id)).toEqual(['s0', 's1', 's2', 's4'])
    expect(viewFor(next, 's3', 0).me).toBeNull()
    expect(code(() => act(s, { type: 'kick', seat: 's3' }, 's1'))).toBe('host-only')
    expect(code(() => act(s, { type: 'kick', seat: 's0' }, 's0'))).toBe('target-self')
  })
})

describe('dealt events', () => {
  test('each one can do something in its round and under the room rules', () => {
    for (let i = 0; i < 300; i++) {
      const goals = i % 2 === 0
      const s = act(lobby(i % 3 === 0 ? 7 : 5, { goals }), { type: 'start' }, 's0')
      const effects = s.game!.events.map(id => eventCard(id).effect)
      expect(effects).toHaveLength(5)
      expect(new Set(s.game!.events).size).toBe(5)
      expect(effects[0]!.kind).not.toBe('exileBonus')
      expect(['randomReveal', 'revealTrait']).not.toContain(effects[0]!.kind)
      if (!goals) expect(effects.some(effect => effect.kind === 'exileBonus')).toBe(false)
      const last = effects[4]!
      expect(last.kind === 'choice' && last.yes.some(outcome => outcome.kind === 'peekRoom')).toBe(false)
      for (const effect of effects) if (effect.kind === 'speechSeconds') expect(effect.seconds).toBeLessThan(s.game!.settings.speechSeconds)
    }
  })
})

describe('a saboteur outside', () => {
  test("the exiled see each other's moves without names", () => {
    const s = put(discuss, { players: 6, round: 4, out: ['s3', 's4', 's5'], chosen: { saboteur: true } })
    const moved = act(act(s, { type: 'outside', move: { do: 'storm' } }, 's3'), { type: 'outside', move: { do: 'supply' } }, 's4')
    expect(viewFor(moved, 's4', 0).game!.outside!.moves).toEqual({ s4: { do: 'supply' }, 'other-0': { do: 'storm' } })
  })

  test('scores nothing when the bunker holds', () => {
    for (let i = 0; i < 60; i++) {
      const { game } = put(discuss, { players: 6, round: 5, out: ['s3', 's4', 's5'], chosen: { saboteur: true } })
      const result = resolveFinale(game!, autoDefence(game!).map(threat => ({ ...threat, covered: true })))
      expect(result.scores.find(score => score.seat === result.saboteur)!.total).toBe(0)
      expect(result.winners).not.toContain(result.saboteur!)
    }
  })
})
