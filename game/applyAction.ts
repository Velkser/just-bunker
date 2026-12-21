import { TRAITS, type Trait } from '../content/Card.ts'
import { actionCard, eventCard } from '../content/decks.ts'
import type { Action, ClientAction } from './Action.ts'
import type { RoomSettings } from './RoomSettings.ts'
import type { Rng } from './createRng.ts'
import { dealGame } from './dealGame.ts'
import { GameRuleError } from './GameRuleError.ts'
import type { Game, GameState, Phase, Player, SeatId, VoteStakes } from './GameState.ts'
import { MAX_PLAYERS, MIN_PLAYERS, ROUNDS, roomSettings } from './GameState.ts'
import { resolveFinale } from './resolveFinale.ts'

const SECOND = 1000
/** A speaker's time to pick and open a card; the speech timer starts when it opens. */
export const CHOOSE_SECONDS = 30
const VOTE_SECONDS = 60
const DEFENCE_SECONDS = 30
const LAST_WORD_SECONDS = 30
const MARKS_TO_EXILE = 2
const NAME_MAX = 24
const ROUND_ONE_TRAIT: Trait = 'profession'
const NO_EVENT = { kind: 'none' } as const

/**
 * The rules. Returns the next state and never changes `s`; an action the rules refuse throws GameRuleError.
 * `now` is the server's clock in ms; `rng` must be seeded from the state and its version, so a replay is exact.
 */
export function applyAction(s: GameState, a: Action, actor: SeatId, now: number, rng: Rng): GameState {
  const next = structuredClone(s)
  // A game dealt before a setting existed reads the default for it.
  if (next.game) next.game.settings = roomSettings(next)

  if (a.type === 'join') return join(next, actor, a.name)
  if (a.type === 'configure') return configure(next, actor, a.settings)
  if (a.type === 'start') return start(next, actor, now, rng)

  const game = next.game
  if (!game) throw new GameRuleError('not-started')
  const turn = new Turn(game, now, rng)

  if (a.type === 'setEpilogue') {
    if (!game.settings.epilogue) throw new GameRuleError('epilogue-off')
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
      if (game.phase.kind === 'vote' && turn.votesPending(game.phase)) throw new GameRuleError('votes-pending')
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

function configure(s: GameState, actor: SeatId, settings: Partial<RoomSettings>): GameState {
  if (s.game) throw new GameRuleError('already-started')
  if (actor !== s.hostId) throw new GameRuleError('host-only')
  s.chosen = { ...s.chosen, ...settings }
  return s
}

function start(s: GameState, actor: SeatId, now: number, rng: Rng): GameState {
  if (s.game) throw new GameRuleError('already-started')
  if (actor !== s.hostId) throw new GameRuleError('host-only')
  if (s.seats.length < MIN_PLAYERS) throw new GameRuleError('too-few-players')
  const settings = roomSettings(s)
  if (settings.seats >= s.seats.length) throw new GameRuleError('too-many-seats')
  const game: Game = { ...dealGame(s.seats, settings, rng), round: 0, phase: { kind: 'discuss', deadline: now } }
  s.game = game
  new Turn(game, now, rng).startRound(1)
  return s
}

type Why = { cause: 'round1' | 'event' | 'timeout'; event?: string }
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
    const id = this.game.events[this.game.round - 1]
    return id ? eventCard(id).effect : NO_EVENT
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
    const eventId = game.events[round - 1]
    game.log.push({ kind: 'round', round, ...(eventId ? { event: eventId } : {}) })
    for (const player of this.alive) {
      // Round one opens everyone's profession by itself, so a turn there is for talking.
      if (round === 1) {
        openTrait(player, ROUND_ONE_TRAIT)
        this.logReveal(player, ROUND_ONE_TRAIT, { cause: 'round1' })
      }
      if (effect.kind === 'randomReveal') this.revealRandom(player, { cause: 'event', event: eventId })
      if (effect.kind === 'revealTrait' && !player.revealed.includes(effect.trait)) {
        openTrait(player, effect.trait)
        this.logReveal(player, effect.trait, { cause: 'event', event: eventId })
      }
    }
    this.giveTurn(this.alive[0]!.id)
  }

  private get speechSeconds() {
    return this.event.kind === 'speechSeconds' ? this.event.seconds : this.game.settings.speechSeconds
  }

  private giveTurn(speaker: SeatId) {
    // Round one and the radio already opened a card for everyone: that was this round's reveal, the turn is for talking.
    const opened = this.game.round === 1 || this.event.kind === 'randomReveal' || this.event.kind === 'revealTrait'
    this.game.phase = { kind: 'reveal', speaker, hasRevealed: opened, deadline: this.seconds(opened ? this.speechSeconds : CHOOSE_SECONDS) }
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
    openTrait(me, trait)
    phase.hasRevealed = true
    phase.deadline = this.seconds(this.speechSeconds)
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
    const seconds = this.event.kind === 'discussSeconds' ? this.event.seconds : this.game.settings.discussSeconds
    this.game.phase = { kind: 'discuss', deadline: this.seconds(seconds) }
  }

  /** The deadline passed (or the host skipped): finish the phase as if everyone was done. */
  advance() {
    const phase = this.game.phase
    switch (phase.kind) {
      case 'reveal': {
        const speaker = this.player(phase.speaker)
        // The time to choose ran out: a card opens by itself and the speech begins; only the speech timer ends the turn.
        if (!phase.hasRevealed) {
          this.revealRandom(speaker, { cause: 'timeout' })
          phase.hasRevealed = true
          phase.deadline = this.seconds(this.speechSeconds)
          return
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
        this.startVote(phase.candidates, 2, phase.stakes)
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

  /** `single` mode: how many players must be out by the end of a round, half after round 2, all after round 4. */
  private exilesDue(round: number) {
    const needed = this.game.players.length - this.game.settings.seats
    if (round < 2) return 0
    if (round < 4) return Math.ceil(needed / 2)
    return needed
  }

  private get exiledCount() {
    return this.game.players.length - this.alive.length
  }

  private afterRound() {
    const game = this.game
    if (game.settings.exile === 'single') {
      if (this.exiledCount < this.exilesDue(game.round)) this.startVote(this.alive.map(player => player.id), 1, 'exile')
      else this.nextRoundOrFinale()
      return
    }
    if (this.alive.length <= game.settings.seats) this.nextRoundOrFinale()
    else if (game.round >= 2 && game.markVoteRound < game.round) {
      game.markVoteRound = game.round
      const candidates = this.alive.map(player => player.id).filter(id => !game.immune.includes(id))
      this.startVote(candidates, 1, 'mark')
    } else if (game.round === ROUNDS) this.cut()
    else this.nextRoundOrFinale()
  }

  /** After the last round, too many are left: the most marked leave first, a tie among them is voted on. */
  private cut() {
    const excess = this.alive.length - this.game.settings.seats
    const most = Math.max(...this.alive.map(player => player.marks))
    const group = this.alive.filter(player => player.marks === most)
    if (group.length > excess) {
      this.startVote(group.map(player => player.id), 1, 'exile')
      return
    }
    this.game.votes.push({
      round: this.game.round,
      attempt: 1,
      ballots: {},
      doubled: [],
      tally: {},
      exiled: group[0]!.id,
      marked: null,
      byLot: false,
    })
    this.game.immune = []
    this.exile(group[0]!)
  }

  private nextRoundOrFinale() {
    if (this.game.round < ROUNDS) {
      this.startRound(this.game.round + 1)
      return
    }
    const result = resolveFinale(this.game)
    this.game.phase = this.game.settings.epilogue ? { kind: 'finale', result } : { kind: 'over', result, epilogue: null }
  }

  private startVote(candidates: SeatId[], attempt: 1 | 2, stakes: VoteStakes) {
    this.game.phase = {
      kind: 'vote',
      candidates,
      ballots: {},
      doubled: [],
      attempt,
      stakes,
      deadline: this.seconds(VOTE_SECONDS),
    }
  }

  /** Someone who is able to vote has not yet. */
  votesPending(phase: Extract<Phase, { kind: 'vote' }>) {
    return this.game.players.some(player => phase.ballots[player.id] === undefined && canVote(player, phase))
  }

  vote(me: Player, target: SeatId) {
    const phase = this.game.phase
    if (phase.kind !== 'vote') throw new GameRuleError('not-voting')
    if (target === me.id) throw new GameRuleError('no-self-vote')
    if (!phase.candidates.includes(target)) throw new GameRuleError('not-a-candidate')
    phase.ballots[me.id] = target
    if (!this.votesPending(phase)) this.resolveVote(phase)
  }

  /** Ballots that are missing count as abstentions. */
  private resolveVote(phase: Extract<Phase, { kind: 'vote' }>) {
    const tally: Record<SeatId, number> = Object.fromEntries(phase.candidates.map(id => [id, 0]))
    for (const [voter, target] of Object.entries(phase.ballots)) {
      tally[target] = (tally[target] ?? 0) + (phase.doubled.includes(voter) ? 2 : 1)
    }
    const top = Math.max(...Object.values(tally))
    const leaders = phase.candidates.filter(id => tally[id] === top)
    const record = { round: this.game.round, attempt: phase.attempt, ballots: phase.ballots, doubled: phase.doubled, tally }

    // Nobody voted at all (everyone asleep or the table walked away): a revote would change nothing, so the lot decides at once.
    const nobodyVoted = Object.keys(phase.ballots).length === 0
    if (leaders.length > 1 && phase.attempt === 1 && !nobodyVoted) {
      this.game.votes.push({ ...record, exiled: null, marked: null, byLot: false })
      this.game.phase = {
        kind: 'tiebreak',
        candidates: leaders,
        stakes: phase.stakes,
        deadline: this.seconds(DEFENCE_SECONDS * leaders.length),
      }
      return
    }
    const byLot = leaders.length > 1
    const loser = this.player(byLot ? this.rng.pick(leaders) : leaders[0]!)

    if (phase.stakes === 'exile') {
      this.game.votes.push({ ...record, exiled: loser.id, marked: null, byLot })
      this.game.immune = []
      this.exile(loser)
      return
    }
    loser.marks++
    const out = loser.marks >= MARKS_TO_EXILE
    this.game.votes.push({ ...record, exiled: out ? loser.id : null, marked: loser.id, byLot })
    this.game.immune = out ? [] : [loser.id]
    if (out) this.exile(loser)
    else this.afterRound()
  }

  private exile(player: Player) {
    player.exiledInRound = this.game.round
    player.revealed = [...TRAITS]
    this.game.phase = { kind: 'exile', seat: player.id, willDone: false, deadline: this.seconds(LAST_WORD_SECONDS) }
  }

  will(me: Player, will: Will) {
    if (!this.game.settings.will) throw new GameRuleError('will-off')
    const phase = this.game.phase
    if (phase.kind !== 'exile' || phase.seat !== me.id) throw new GameRuleError('not-your-will')
    if (this.now >= phase.deadline) throw new GameRuleError('too-late')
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
          marked: null,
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

  private revealRandom(player: Player, why: Why) {
    const closed = closedTraits(player)
    if (closed.length === 0) return
    const trait = this.rng.pick(closed)
    openTrait(player, trait)
    this.logReveal(player, trait, why)
  }

  private logReveal(player: Player, trait: Trait, why: Why) {
    this.game.log.push({ kind: 'reveal', round: this.game.round, seat: player.id, trait, cause: why.cause, ...(why.event ? { event: why.event } : {}) })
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
