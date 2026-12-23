import type { Trait } from '../content/Card.ts'
import { fittingTraits, helpingRoom, needOf, threatsOf } from './defence.ts'
import type { Answer, FinaleResult, Game, GameState, LogEntry, Outside, OutsideKind, OutsideMove, Player, Seat, SeatId, ThreatOutcome, VoteRecord, VoteStakes } from './GameState.ts'
import { openRoomCount, roomSettings } from './GameState.ts'
import type { RoomSettings } from './RoomSettings.ts'

export type PlayerView = Seat & {
  exiledInRound: number | null
  /** Marks from votes, 0 to 2. */
  marks: number
  /** Open cards only; a closed one is absent. */
  open: Partial<Record<Trait, string>>
  actionsLeft: number
  /** Shown once the game is decided. */
  goal: string | null
  goalTarget: SeatId | null
}

export type PhaseView =
  | { kind: 'choice'; event: string; answered: SeatId[]; mine: Answer | null; deadline: number }
  | { kind: 'reveal'; speaker: SeatId; hasRevealed: boolean; deadline: number }
  | { kind: 'discuss'; deadline: number }
  | { kind: 'vote'; candidates: SeatId[]; voted: SeatId[]; myBallot: SeatId | null; attempt: 1 | 2; stakes: VoteStakes; deadline: number }
  | { kind: 'tiebreak'; candidates: SeatId[]; stakes: VoteStakes; deadline: number }
  | { kind: 'exile'; seat: SeatId; willDone: boolean; deadline: number }
  | {
      kind: 'defence'
      /** The threat on the table, what it needs, and the open room that already helps. */
      threat: string
      need: number
      room: string | null
      offered: SeatId[]
      /** undefined: not offered yet; null: nothing. */
      myOffer?: Trait | null
      /** This seat's cards that can help. */
      fits: Trait[]
      results: ThreatOutcome[]
      /** Supplies left, once positive; a storm shows up in `need`. */
      stock: number
      deadline: number
    }
  | { kind: 'finale'; result: FinaleResult }
  | { kind: 'over'; result: FinaleResult; epilogue: string | null }

/** Survivors learn that something happened outside, not what. */
export type LogEntryView = Exclude<LogEntry, { kind: 'outside' }> | { kind: 'outside'; round: number; did: OutsideKind | 'secret' }

export type GameView = {
  round: number
  catastrophe: string
  /** Rooms opened so far. */
  rooms: string[]
  /** Threat ids opened so far: one per round, the first three rounds; the finale checks all of them. */
  threats: string[]
  /** The round's radio event; null when the room plays without them. */
  event: string | null
  players: PlayerView[]
  /** Marked in the last vote, so not a candidate in the next. */
  immune: SeatId[]
  phase: PhaseView
  votes: VoteRecord[]
  log: LogEntryView[]
  mine: Pick<Player, 'character' | 'revealed' | 'actions' | 'goal' | 'goalTarget' | 'saboteur'> | null
  /** The exiled players' game, for them only. */
  outside: { goal: Outside['goal']; moves: Record<SeatId, OutsideMove> } | null
  /** Played an immunity card for the next vote. */
  shielded: SeatId[]
}

export type View = {
  locale: GameState['locale']
  /** In the lobby: the defaults for this table under the host's choices. */
  settings: RoomSettings
  hostId: SeatId | null
  me: SeatId | null
  seats: Seat[]
  game: GameView | null
  /** The server's clock when the view was made: clients count deadlines against it. */
  serverNow: number
}

/** What one seat (or the shared table) may see: no closed card, ballot or goal of anyone else. */
export function viewFor(s: GameState, seat: SeatId | 'table', now: number): View {
  // A seat the host has freed still has its cookie: it reads as nobody.
  const me = seat !== 'table' && s.seats.some(other => other.id === seat) ? seat : null
  const base = { locale: s.locale, settings: roomSettings(s), hostId: s.hostId, me, seats: s.seats, serverNow: now }
  const game = s.game
  if (!game) return { ...base, game: null }

  const decided = game.phase.kind === 'finale' || game.phase.kind === 'over'
  const players = game.players.map(
    (player): PlayerView => ({
      id: player.id,
      name: player.name,
      exiledInRound: player.exiledInRound,
      marks: player.marks,
      open: Object.fromEntries(
        (decided ? (Object.keys(player.character) as Trait[]) : player.revealed).map(trait => [trait, player.character[trait]]),
      ),
      actionsLeft: player.actions.filter(action => !action.used).length,
      goal: decided ? player.goal : null,
      goalTarget: decided ? player.goalTarget : null,
    }),
  )

  const phase = game.phase
  const own = game.players.find(player => player.id === me)
  const isOutside = own ? own.exiledInRound !== null : false

  const phaseView = ((): PhaseView => {
    if (phase.kind === 'choice') {
      return { kind: 'choice', event: phase.event, answered: Object.keys(phase.ballots), mine: me ? (phase.ballots[me] ?? null) : null, deadline: phase.deadline }
    }
    if (phase.kind === 'defence') {
      const threat = threatsOf(game)[phase.results.length]!
      return {
        kind: 'defence',
        threat,
        need: needOf(game, phase.results),
        room: helpingRoom(game, threat),
        offered: Object.keys(phase.offers),
        ...(me && phase.offers[me] !== undefined && { myOffer: phase.offers[me] }),
        fits: own && !isOutside ? fittingTraits(own, threat, phase.results) : [],
        results: phase.results,
        stock: Math.max(0, game.stock) - phase.results.reduce((sum, outcome) => sum + outcome.stock, 0),
        deadline: phase.deadline,
      }
    }
    return phase.kind === 'vote'
      ? {
          kind: 'vote',
          candidates: phase.candidates,
          voted: Object.keys(phase.ballots),
          myBallot: (me && phase.ballots[me]) ?? null,
          attempt: phase.attempt,
          stakes: phase.stakes,
          deadline: phase.deadline,
        }
      : phase
  })()

  return {
    ...base,
    game: {
      round: game.round,
      catastrophe: game.catastrophe,
      rooms: game.rooms.slice(0, openRoomCount(game)),
      threats: threatsOf(game).slice(0, game.round),
      event: game.events[game.round - 1] ?? null,
      players,
      immune: game.immune,
      phase: phaseView,
      votes: game.votes,
      log: game.log.map(entry => (entry.kind === 'outside' && entry.did !== 'spy' && !decided && !isOutside ? { ...entry, did: 'secret' } : entry)),
      mine: own
        ? { character: own.character, revealed: own.revealed, actions: own.actions, goal: own.goal, goalTarget: own.goalTarget, saboteur: own.saboteur }
        : null,
      outside: game.outside && isOutside ? { goal: game.outside.goal, moves: movesFor(game, game.outside.ballots, seat) } : null,
      shielded: game.shielded,
    },
  }
}

/** With a saboteur about, a teammate's move could give them away: the others' moves come without names, in an order that says nothing. */
function movesFor(game: Game, ballots: Outside['ballots'], me: SeatId): Outside['ballots'] {
  if (!game.settings.saboteur) return ballots
  const others = Object.entries(ballots).filter(([id]) => id !== me).map(([, move]) => move)
  others.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
  return { ...(ballots[me] && { [me]: ballots[me] }), ...Object.fromEntries(others.map((move, index) => [`other-${index}`, move])) }
}
