import type { Trait } from '../content/Card.ts'
import { catastropheCard } from '../content/decks.ts'
import type { FinaleResult, GameState, LogEntry, Player, Seat, SeatId, VoteRecord, VoteStakes } from './GameState.ts'
import { roomSettings } from './GameState.ts'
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
}

export type PhaseView =
  | { kind: 'reveal'; speaker: SeatId; hasRevealed: boolean; deadline: number }
  | { kind: 'discuss'; deadline: number }
  | { kind: 'vote'; candidates: SeatId[]; voted: SeatId[]; myBallot: SeatId | null; attempt: 1 | 2; stakes: VoteStakes; deadline: number }
  | { kind: 'tiebreak'; candidates: SeatId[]; stakes: VoteStakes; deadline: number }
  | { kind: 'exile'; seat: SeatId; willDone: boolean; deadline: number }
  | { kind: 'finale'; result: FinaleResult }
  | { kind: 'over'; result: FinaleResult; epilogue: string | null }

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
  log: LogEntry[]
  mine: Pick<Player, 'character' | 'revealed' | 'actions' | 'goal'> | null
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
  const me = seat === 'table' ? null : seat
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
    }),
  )

  const phase = game.phase
  const phaseView: PhaseView =
    phase.kind === 'vote'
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

  const own = game.players.find(player => player.id === me)
  return {
    ...base,
    game: {
      round: game.round,
      catastrophe: game.catastrophe,
      rooms: game.rooms.slice(0, game.round),
      threats: catastropheCard(game.catastrophe).threats.slice(0, game.round),
      event: game.events[game.round - 1] ?? null,
      players,
      immune: game.immune,
      phase: phaseView,
      votes: game.votes,
      log: game.log,
      mine: own
        ? { character: own.character, revealed: own.revealed, actions: own.actions, goal: own.goal }
        : null,
    },
  }
}
