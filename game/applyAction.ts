import { TRAITS, type Trait } from '../content/Card.ts'
import { actionCard, eventCard } from '../content/decks.ts'
import type { Action, ClientAction } from './Action.ts'
import type { Rng } from './createRng.ts'
import { dealGame } from './dealGame.ts'
import { GameRuleError } from './GameRuleError.ts'
import type { Game, GameState, Phase, Player, SeatId } from './GameState.ts'
import { BUNKER_SEATS, MAX_PLAYERS, MIN_PLAYERS, ROUNDS } from './GameState.ts'
import { resolveFinale } from './resolveFinale.ts'

const SECOND = 1000
const SPEECH_SECONDS = 60
const DISCUSS_SECONDS = 120
const VOTE_SECONDS = 60
const DEFENCE_SECONDS = 30
const LAST_WORD_SECONDS = 30
const NAME_MAX = 24

/**
 * The rules. Returns the next state and never changes `s`; an action the rules refuse throws GameRuleError.
 * `now` is the server's clock in ms; `rng` must be seeded from the state and its version, so a replay is exact.
 */
export function applyAction(s: GameState, a: Action, actor: SeatId, now: number, rng: Rng): GameState {
  const next = structuredClone(s)

  if (a.type === 'join') return join(next, actor, a.name)
  if (a.type === 'start') return start(next, actor, now, rng)

  const game = next.game
  if (!game) throw new GameRuleError('not-started')
  const turn = new Turn(game, now, rng)

  if (a.type === 'setEpilogue') {
    if (game.phase.kind !== 'finale') throw new GameRuleError('not-finale')
    game.phase = { kind: 'over', result: game.phase.result, epilogue: a.text }
    return next
  }

  const me = game.players.find(player => player.id === actor)
  if (!me) throw new GameRuleError('not-a-player')

  switch (a.type) {
    case 'tick':
      if (!('deadline' in game.phase) || now < game.phase.deadline) throw new GameRuleError('not-yet')
      turn.advance()
      break
    case 'skip':
      if (actor !== next.hostId) throw new GameRuleError('host-only')
      if (!('deadline' in game.phase)) throw new GameRuleError('nothing-to-skip')
      turn.advance()
      break
    case 'reveal':
      turn.reveal(me, a.trait)
      break
    case 'endTurn':
      turn.endTurn(me)
      break
    case 'vote':
      turn.vote(me, a.target)
      break
    case 'useAction':
      turn.useAction(me, a)
      break
    case 'will':
      turn.will(me, a.will)
      break
  }
  return next
}

function join(s: GameState, seat: SeatId, rawName: string): GameState {
  if (s.game) throw new GameRuleError('already-started')
  if (s.seats.length >= MAX_PLAYERS) throw new GameRuleError('room-full')
  const name = rawName.trim().slice(0, NAME_MAX)
  if (!name) throw new GameRuleError('name-required')
  if (s.seats.some(other => other.id === seat)) throw new GameRuleError('already-seated')
  s.seats.push({ id: seat, name })
  s.hostId ??= seat
  return s
}

function start(s: GameState, actor: SeatId, now: number, rng: Rng): GameState {
  if (s.game) throw new GameRuleError('already-started')
  if (actor !== s.hostId) throw new GameRuleError('host-only')
  if (s.seats.length < MIN_PLAYERS) throw new GameRuleError('too-few-players')
  const game: Game = { ...dealGame(s.seats, rng), round: 0, phase: { kind: 'discuss', deadline: now } }
  s.game = game
  new Turn(game, now, rng).startRound(1)
  return s
}

type UseAction = Extract<ClientAction, { type: 'useAction' }>
type Will = Extract<ClientAction, { type: 'will' }>['will']

/** One action's worth of rule work on a cloned game. */
class Turn {
  constructor(
    private readonly game: Game,
    private readonly now: number,
    private readonly rng: Rng,
  ) {}

  private get alive() {
    return this.game.players.filter(player => player.exiledInRound === null)
  }

  private get event() {
    return eventCard(this.game.events[this.game.round - 1]!).effect
  }

  private player(id: SeatId | undefined): Player {
    const player = this.game.players.find(candidate => candidate.id === id)
    if (!player) throw new GameRuleError('unknown-player')
    return player
  }

  private seconds(count: number) {
    return this.now + count * SECOND
  }

  // Rounds and turns

  startRound(round: number) {
    const game = this.game
    game.round = round
    const effect = this.event
    for (const player of this.alive) {
      if (effect.kind === 'randomReveal') this.revealRandom(player)
      if (effect.kind === 'revealTrait') openTrait(player, effect.trait)
    }
    this.giveTurn(this.alive[0]!.id)
  }

  private giveTurn(speaker: SeatId) {
    const seconds = this.event.kind === 'speechSeconds' ? this.event.seconds : SPEECH_SECONDS
    this.game.phase = { kind: 'reveal', speaker, hasRevealed: false, deadline: this.seconds(seconds) }
  }

  private nextSpeaker(after: SeatId) {
    const order = this.game.players
    const from = order.findIndex(player => player.id === after)
    return order.slice(from + 1).find(player => player.exiledInRound === null)
  }

  reveal(me: Player, trait: Trait) {
    const phase = this.game.phase
    if (phase.kind !== 'reveal' || phase.speaker !== me.id) throw new GameRuleError('not-your-turn')
    if (phase.hasRevealed) throw new GameRuleError('already-revealed')
    if (me.revealed.includes(trait)) throw new GameRuleError('already-open')
    const mustOpenProfession = this.game.round === 1 && !me.revealed.includes('profession')
    if (mustOpenProfession && trait !== 'profession') throw new GameRuleError('profession-first')
    openTrait(me, trait)
    phase.hasRevealed = true
  }

  endTurn(me: Player) {
    const phase = this.game.phase
    if (phase.kind === 'reveal') {
      if (phase.speaker !== me.id) throw new GameRuleError('not-your-turn')
      if (!phase.hasRevealed && closedTraits(me).length > 0) throw new GameRuleError('reveal-first')
      this.endSpeech(phase.speaker)
      return
    }
    if (phase.kind === 'exile') {
      if (phase.seat !== me.id) throw new GameRuleError('not-your-turn')
      this.afterRound()
      return
    }
    throw new GameRuleError('not-your-turn')
  }

  private endSpeech(speaker: SeatId) {
    const next = this.nextSpeaker(speaker)
    if (next) {
      this.giveTurn(next.id)
      return
    }
    const seconds = this.event.kind === 'discussSeconds' ? this.event.seconds : DISCUSS_SECONDS
    this.game.phase = { kind: 'discuss', deadline: this.seconds(seconds) }
  }

  /** The deadline passed (or the host skipped): finish the phase as if everyone was done. */
  advance() {
    const phase = this.game.phase
    switch (phase.kind) {
      case 'reveal': {
        const speaker = this.player(phase.speaker)
        if (!phase.hasRevealed) {
          const mustOpenProfession = this.game.round === 1 && !speaker.revealed.includes('profession')
          if (mustOpenProfession) openTrait(speaker, 'profession')
          else this.revealRandom(speaker)
        }
        this.endSpeech(phase.speaker)
        return
      }
      case 'discuss':
        this.afterRound()
        return
      case 'vote':
        this.resolveVote(phase)
        return
      case 'tiebreak':
        this.startVote(phase.candidates, 2)
        return
      case 'exile':
        this.afterRound()
        return
      case 'finale':
      case 'over':
        throw new GameRuleError('nothing-to-skip')
    }
  }

  // Voting

  /** How many players must be out by the end of a round: half after round 2, all after round 4. */
  private exilesDue(round: number) {
    const needed = this.game.players.length - BUNKER_SEATS
    if (round < 2) return 0
    if (round < 4) return Math.ceil(needed / 2)
    return needed
  }

  private get exiledCount() {
    return this.game.players.length - this.alive.length
  }

  private afterRound() {
    if (this.exiledCount < this.exilesDue(this.game.round)) this.startVote(this.alive.map(player => player.id), 1)
    else this.nextRoundOrFinale()
  }

  private nextRoundOrFinale() {
    if (this.game.round < ROUNDS) {
      this.startRound(this.game.round + 1)
      return
    }
    this.game.phase = { kind: 'finale', result: resolveFinale(this.game) }
  }

  private startVote(candidates: SeatId[], attempt: 1 | 2) {
    this.game.phase = {
      kind: 'vote',
      candidates,
      ballots: {},
      doubled: [],
      attempt,
      deadline: this.seconds(VOTE_SECONDS),
    }
  }

  vote(me: Player, target: SeatId) {
    const phase = this.game.phase
    if (phase.kind !== 'vote') throw new GameRuleError('not-voting')
    if (target === me.id) throw new GameRuleError('no-self-vote')
    if (!phase.candidates.includes(target)) throw new GameRuleError('not-a-candidate')
    phase.ballots[me.id] = target
    const everyoneVoted = this.game.players.every(player => phase.ballots[player.id] !== undefined || !canVote(player, phase))
    if (everyoneVoted) this.resolveVote(phase)
  }

  private resolveVote(phase: Extract<Phase, { kind: 'vote' }>) {
    const tally: Record<SeatId, number> = Object.fromEntries(phase.candidates.map(id => [id, 0]))
    for (const [voter, target] of Object.entries(phase.ballots)) {
      tally[target] = (tally[target] ?? 0) + (phase.doubled.includes(voter) ? 2 : 1)
    }
    const top = Math.max(...Object.values(tally))
    const leaders = phase.candidates.filter(id => tally[id] === top)
    const record = { round: this.game.round, attempt: phase.attempt, ballots: phase.ballots, doubled: phase.doubled, tally }

    if (leaders.length > 1 && phase.attempt === 1) {
      this.game.votes.push({ ...record, exiled: null, byLot: false })
      this.game.phase = { kind: 'tiebreak', candidates: leaders, deadline: this.seconds(DEFENCE_SECONDS * leaders.length) }
      return
    }
    const byLot = leaders.length > 1
    const exiled = byLot ? this.rng.pick(leaders) : leaders[0]!
    this.game.votes.push({ ...record, exiled, byLot })
    this.exile(this.player(exiled))
  }

  private exile(player: Player) {
    player.exiledInRound = this.game.round
    player.revealed = [...TRAITS]
    this.game.phase = { kind: 'exile', seat: player.id, willDone: false, deadline: this.seconds(LAST_WORD_SECONDS) }
  }

  will(me: Player, will: Will) {
    const phase = this.game.phase
    if (phase.kind !== 'exile' || phase.seat !== me.id) throw new GameRuleError('not-your-will')
    if (phase.willDone) throw new GameRuleError('will-done')

    if (will.kind === 'give') {
      const to = this.player(will.to)
      if (to.exiledInRound !== null) throw new GameRuleError('target-exiled')
      const card = me.actions.find(action => action.id === will.card && !action.used)
      if (!card) throw new GameRuleError('no-such-card')
      me.actions = me.actions.filter(action => action !== card)
      to.actions.push(card)
      this.game.log.push({ kind: 'will', round: this.game.round, seat: me.id, to: to.id, card: card.id })
    } else {
      const target = this.player(will.target)
      if (target.exiledInRound !== null) throw new GameRuleError('target-exiled')
      if (target.revealed.includes(will.trait)) throw new GameRuleError('already-open')
      openTrait(target, will.trait)
      this.game.log.push({ kind: 'will', round: this.game.round, seat: me.id, to: target.id, trait: will.trait })
    }
    phase.willDone = true
  }

  // Action cards

  useAction(me: Player, a: UseAction) {
    if (me.exiledInRound !== null) throw new GameRuleError('exiled')
    const owned = me.actions.find(action => action.id === a.card && !action.used)
    if (!owned) throw new GameRuleError('no-such-card')
    const effect = actionCard(owned.id).effect
    const phase = this.game.phase
    const round = this.game.round
    const myTurn = phase.kind === 'reveal' && phase.speaker === me.id
    const voting = phase.kind === 'vote'

    switch (effect.kind) {
      case 'doubleVote':
        if (phase.kind !== 'vote') throw new GameRuleError('only-while-voting')
        phase.doubled.push(me.id)
        break
      case 'cancelVote':
        if (phase.kind !== 'vote') throw new GameRuleError('only-while-voting')
        if (this.game.round === ROUNDS) throw new GameRuleError('last-round')
        this.game.votes.push({
          round: this.game.round,
          attempt: phase.attempt,
          ballots: {},
          doubled: [],
          tally: {},
          exiled: null,
          byLot: false,
        })
        this.nextRoundOrFinale()
        break
      case 'swap': {
        if (!myTurn && !voting && phase.kind !== 'discuss') throw new GameRuleError('not-now')
        const target = this.aliveOther(me, a.target)
        ;[me.character[effect.trait], target.character[effect.trait]] = [target.character[effect.trait], me.character[effect.trait]]
        break
      }
      case 'shuffle': {
        if (!myTurn && !voting && phase.kind !== 'discuss') throw new GameRuleError('not-now')
        const players = this.alive
        const cards = this.rng.shuffle(players.map(player => player.character[effect.trait]))
        players.forEach((player, i) => (player.character[effect.trait] = cards[i]!))
        break
      }
      case 'reveal': {
        if (!myTurn && !voting && phase.kind !== 'discuss') throw new GameRuleError('not-now')
        const target = this.aliveOther(me, a.target)
        if (!a.trait || target.revealed.includes(a.trait)) throw new GameRuleError('already-open')
        openTrait(target, a.trait)
        break
      }
    }
    owned.used = true
    this.game.log.push({ kind: 'action', round, seat: me.id, card: owned.id, target: a.target, trait: a.trait })
  }

  private aliveOther(me: Player, id: SeatId | undefined) {
    const target = this.player(id)
    if (target.id === me.id) throw new GameRuleError('target-self')
    if (target.exiledInRound !== null) throw new GameRuleError('target-exiled')
    return target
  }

  private revealRandom(player: Player) {
    const closed = closedTraits(player)
    if (closed.length > 0) openTrait(player, this.rng.pick(closed))
  }
}

function canVote(player: Player, phase: Extract<Phase, { kind: 'vote' }>) {
  return phase.candidates.some(candidate => candidate !== player.id)
}

function closedTraits(player: Player) {
  return TRAITS.filter(trait => !player.revealed.includes(trait))
}

function openTrait(player: Player, trait: Trait) {
  if (!player.revealed.includes(trait)) player.revealed.push(trait)
}
