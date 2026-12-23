import { type Outcome, TRAITS, type Trait } from '../content/Card.ts'
import { actionCard, actionCards, eventCard, rooms } from '../content/decks.ts'
import type { Action, ClientAction } from './Action.ts'
import type { RoomSettings } from './RoomSettings.ts'
import type { Rng } from './createRng.ts'
import { dealGame } from './dealGame.ts'
import { covers, defaultOffer, fittingTraits, settleThreat, threatsOf } from './defence.ts'
import { GameRuleError } from './GameRuleError.ts'
import type { Answer, Game, GameState, OutsideMove, Phase, Player, RevealCause, SeatId, VoteStakes } from './GameState.ts'
import { MAX_PLAYERS, MIN_PLAYERS, openRoomCount, ROUNDS, roomSettings, SABOTEUR_MIN_PLAYERS } from './GameState.ts'
import { resolveFinale } from './resolveFinale.ts'

const SECOND = 1000
/** A speaker's time to pick and open a card; the speech timer starts when it opens. */
export const CHOOSE_SECONDS = 30
const VOTE_SECONDS = 60
const DEFENCE_SECONDS = 30
const LAST_WORD_SECONDS = 30
const CHOICE_SECONDS = 30
const DEFENCE_OFFER_SECONDS = 45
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
  if (a.type === 'kick') return kick(next, actor, a.seat)
  if (a.type === 'rematch') return rematch(next, actor)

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
      // These two end by themselves once everyone has answered: skipping would only take someone's say away.
      if (game.phase.kind === 'choice' || game.phase.kind === 'defence') throw new GameRuleError('votes-pending')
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
    case 'answer':
      turn.answer(me, a.answer)
      break
    case 'offer':
      turn.offer(me, a.threat, a.trait)
      break
    case 'outside':
      turn.moveOutside(me, a.move)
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

/** The host frees a seat in the lobby: someone who left, or who will not play the rematch. */
function kick(s: GameState, actor: SeatId, seat: SeatId): GameState {
  if (s.game) throw new GameRuleError('already-started')
  if (actor !== s.hostId) throw new GameRuleError('host-only')
  if (seat === actor) throw new GameRuleError('target-self')
  if (!s.seats.some(other => other.id === seat)) throw new GameRuleError('unknown-player')
  s.seats = s.seats.filter(other => other.id !== seat)
  return s
}

/** Back to the lobby with the same people and rules. Whoever asks becomes the host: the old one may have left. */
function rematch(s: GameState, actor: SeatId): GameState {
  if (!s.game || (s.game.phase.kind !== 'finale' && s.game.phase.kind !== 'over')) throw new GameRuleError('not-finale')
  if (!s.seats.some(seat => seat.id === actor)) throw new GameRuleError('not-a-player')
  s.game = null
  s.hostId = actor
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
  if (settings.saboteur && s.seats.length < SABOTEUR_MIN_PLAYERS) throw new GameRuleError('saboteur-needs-six')
  const game: Game = { ...dealGame(s.seats, settings, rng), round: 0, phase: { kind: 'discuss', deadline: now } }
  s.game = game
  new Turn(game, now, rng).startRound(1)
  return s
}

type Why = { cause: RevealCause; event?: string }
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
    game.peek = Math.max(0, game.peek - 1)
    game.discussSeconds = null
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
    if (effect.kind === 'choice' && eventId) {
      game.phase = { kind: 'choice', event: eventId, ballots: {}, deadline: this.seconds(CHOICE_SECONDS) }
      return
    }
    this.giveTurn(this.alive[0]!.id)
  }

  // Radio votes

  answer(me: Player, answer: Answer) {
    const phase = this.game.phase
    if (phase.kind !== 'choice') throw new GameRuleError('not-voting')
    if (me.exiledInRound !== null) throw new GameRuleError('exiled')
    phase.ballots[me.id] = answer
    if (this.alive.every(player => phase.ballots[player.id])) this.resolveChoice(phase)
  }

  private resolveChoice(phase: Extract<Phase, { kind: 'choice' }>) {
    const effect = eventCard(phase.event).effect
    if (effect.kind !== 'choice') throw new Error(`event ${phase.event} asks nothing`)
    const count = (answer: Answer) => Object.values(phase.ballots).filter(given => given === answer).length
    const answer: Answer = count('yes') > count('no') ? 'yes' : 'no'
    const outcomes = effect[answer]
    const gamble = outcomes.some(outcome => outcome.kind === 'gamble') ? (this.rng.next() < 0.5 ? 1 : -1) : undefined
    this.game.log.push({ kind: 'choice', round: this.game.round, event: phase.event, answer, ...(gamble && { gamble }) })
    for (const outcome of outcomes) this.apply(outcome, phase.event, gamble ?? 0)
    this.giveTurn(this.alive[0]!.id)
  }

  private apply(outcome: Outcome, event: string, gamble: number) {
    const game = this.game
    switch (outcome.kind) {
      case 'nothing':
        return
      case 'stock':
        game.stock += outcome.by
        return
      case 'gamble':
        game.stock += gamble
        return
      case 'openOne': {
        const withClosed = this.alive.filter(player => closedTraits(player).length > 0)
        if (withClosed.length > 0) this.revealRandom(this.rng.pick(withClosed), { cause: 'event', event })
        return
      }
      case 'drawCards': {
        const held = new Set(game.players.flatMap(player => player.actions.map(action => action.id)))
        const deck = this.rng.shuffle(actionCards.filter(card => !held.has(card.id)))
        this.alive.forEach((player, i) => {
          const card = deck[i]
          if (card) player.actions.push({ id: card.id, used: false })
        })
        return
      }
      case 'peekRoom':
        game.peek++
        return
      case 'discussSeconds':
        game.discussSeconds = outcome.seconds
        return
    }
  }

  // The team outside

  moveOutside(me: Player, move: OutsideMove) {
    const outside = this.game.outside
    if (!outside) throw new GameRuleError('outside-off')
    if (me.exiledInRound === null) throw new GameRuleError('not-outside')
    const phase = this.game.phase.kind
    if (phase !== 'choice' && phase !== 'reveal' && phase !== 'discuss') throw new GameRuleError('not-now')
    if (move.do === 'spy') {
      const target = this.player(move.target)
      if (target.exiledInRound !== null) throw new GameRuleError('target-exiled')
      if (closedTraits(target).length === 0) throw new GameRuleError('already-open')
    }
    outside.ballots[me.id] = move
  }

  private resolveOutside() {
    const outside = this.game.outside
    if (!outside) return
    const moves = Object.values(outside.ballots)
    outside.ballots = {}
    if (moves.length === 0) return
    const count = (kind: OutsideMove['do']) => moves.filter(move => move.do === kind).length
    const most = Math.max(...moves.map(move => count(move.do)))
    // Picking among the ballots of the leading moves also picks whom to spy on.
    const chosen = this.rng.pick(moves.filter(move => count(move.do) === most))
    this.game.log.push({ kind: 'outside', round: this.game.round, did: chosen.do })
    if (chosen.do === 'spy') this.revealRandom(this.player(chosen.target), { cause: 'spy' })
    else this.game.stock += chosen.do === 'supply' ? 1 : -1
  }

  // The defence

  private startDefence() {
    this.game.phase = { kind: 'defence', offers: {}, results: [], deadline: this.seconds(DEFENCE_OFFER_SECONDS) }
  }

  offer(me: Player, threat: string, trait: Trait | null) {
    const phase = this.game.phase
    if (phase.kind !== 'defence') throw new GameRuleError('not-now')
    if (me.exiledInRound !== null) throw new GameRuleError('exiled')
    // A choice made as the time ran out must not land on the threat that came after.
    if (threat !== threatsOf(this.game)[phase.results.length]) throw new GameRuleError('threat-passed')
    if (trait && !fittingTraits(me, threat, phase.results).includes(trait)) throw new GameRuleError('does-not-help')
    phase.offers[me.id] = trait
    if (this.alive.every(player => phase.offers[player.id] !== undefined)) this.resolveOffers(phase)
  }

  /** Opens the offers together. A player who said nothing gives a fitting card: a sleeping phone must not sink the bunker. */
  private resolveOffers(phase: Extract<Phase, { kind: 'defence' }>) {
    const game = this.game
    const threat = threatsOf(game)[phase.results.length]!
    const offers: Record<SeatId, Trait | null> = {}
    for (const player of this.alive) {
      const given = phase.offers[player.id]
      const trait = given === undefined ? defaultOffer(game, player, phase.results) : given
      offers[player.id] = trait
      if (trait) openTrait(player, trait)
      else if (fittingTraits(player, threat, phase.results).length > 0) game.withheld.push(player.id)
    }
    const results = [...phase.results, settleThreat(game, phase.results, offers)]
    if (results.length < threatsOf(game).length) {
      game.phase = { kind: 'defence', offers: {}, results, deadline: this.seconds(DEFENCE_OFFER_SECONDS) }
      return
    }
    const result = resolveFinale(game, results)
    game.phase = game.settings.epilogue ? { kind: 'finale', result } : { kind: 'over', result, epilogue: null }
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
    const seconds = this.event.kind === 'discussSeconds' ? this.event.seconds : (this.game.discussSeconds ?? this.game.settings.discussSeconds)
    this.game.phase = { kind: 'discuss', deadline: this.seconds(seconds) }
  }

  /** The deadline passed (or the host skipped): finish the phase as if everyone was done. */
  advance() {
    const phase = this.game.phase
    switch (phase.kind) {
      case 'choice':
        this.resolveChoice(phase)
        return
      case 'defence':
        this.resolveOffers(phase)
        return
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
        this.resolveOutside()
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
    this.startDefence()
  }

  private startVote(standing: SeatId[], attempt: 1 | 2, stakes: VoteStakes) {
    // An immunity card takes its player off the ballot, as long as there is still a choice to make.
    const open = standing.filter(id => !this.game.shielded.includes(id))
    const candidates = open.length >= 2 ? open : standing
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
    this.game.shielded = []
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
    const extra: { answer?: boolean; rooms?: { from: string; to: string } } = {}
    const talking = () => {
      if (!myTurn && !voting && phase.kind !== 'discuss') throw new GameRuleError('not-now')
    }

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
        talking()
        const target = this.aliveOther(me, a.target)
        ;[me.character[effect.trait], target.character[effect.trait]] = [target.character[effect.trait], me.character[effect.trait]]
        break
      }
      case 'shuffle': {
        talking()
        const players = this.alive
        const cards = this.rng.shuffle(players.map(player => player.character[effect.trait]))
        players.forEach((player, i) => (player.character[effect.trait] = cards[i]!))
        break
      }
      case 'reveal': {
        talking()
        const target = this.aliveOther(me, a.target)
        if (!a.trait || target.revealed.includes(a.trait)) throw new GameRuleError('already-open')
        openTrait(target, a.trait)
        break
      }
      case 'steal': {
        talking()
        const target = this.aliveOther(me, a.target)
        const unused = target.actions.filter(action => !action.used)
        if (unused.length === 0) throw new GameRuleError('nothing-to-steal')
        const stolen = this.rng.pick(unused)
        target.actions = target.actions.filter(action => action !== stolen)
        me.actions.push(stolen)
        break
      }
      case 'immunity': {
        // Once the ballot is out it is too late to leave it.
        if (!myTurn && phase.kind !== 'discuss') throw new GameRuleError('before-the-vote')
        const off = [...this.game.immune, ...this.game.shielded, me.id]
        if (this.alive.filter(player => !off.includes(player.id)).length < 2) throw new GameRuleError('too-few-candidates')
        this.game.shielded.push(me.id)
        break
      }
      case 'probe': {
        talking()
        const target = this.aliveOther(me, a.target)
        const threat = a.threat
        if (!threat || !threatsOf(this.game).slice(0, this.game.round).includes(threat)) throw new GameRuleError('no-such-threat')
        extra.answer = closedTraits(target).some(trait => covers(trait, target.character[trait], threat))
        break
      }
      case 'swapRoom': {
        talking()
        const newest = openRoomCount(this.game) - 1
        const from = this.game.rooms[newest]!
        const to = this.rng.pick(rooms.filter(room => !this.game.rooms.includes(room.id))).id
        this.game.rooms[newest] = to
        extra.rooms = { from, to }
        break
      }
    }
    owned.used = true
    this.game.log.push({ kind: 'action', round, seat: me.id, card: owned.id, target: a.target, trait: a.trait, threat: a.threat, ...extra })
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
