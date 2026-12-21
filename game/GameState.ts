import type { Trait } from '../content/Card.ts'
import type { Locale } from '../i18n/locales.ts'
import { defaultSettings, type RoomSettings } from './RoomSettings.ts'

export type SeatId = string

export type Seat = { id: SeatId; name: string }

export type Player = Seat & {
  /** Card id per trait. */
  character: Record<Trait, string>
  revealed: Trait[]
  actions: { id: string; used: boolean }[]
  /** null when the room plays without goals. */
  goal: string | null
  /** Two marks in `twoMarks` mode mean exile. */
  marks: number
  exiledInRound: number | null
}

export type Phase =
  /** `hasRevealed` tells the stage: false is choosing a card, true is speaking; the deadline is that stage's. */
  | { kind: 'reveal'; speaker: SeatId; hasRevealed: boolean; deadline: number }
  | { kind: 'discuss'; deadline: number }
  | {
      kind: 'vote'
      candidates: SeatId[]
      ballots: Record<SeatId, SeatId>
      doubled: SeatId[]
      attempt: 1 | 2
      /** What the loser gets: a mark, or the door. */
      stakes: VoteStakes
      deadline: number
    }
  | { kind: 'tiebreak'; candidates: SeatId[]; stakes: VoteStakes; deadline: number }
  | { kind: 'exile'; seat: SeatId; willDone: boolean; deadline: number }
  | { kind: 'finale'; result: FinaleResult }
  | { kind: 'over'; result: FinaleResult; /** null: the host switched the story off. */ epilogue: string | null }

export type VoteStakes = 'mark' | 'exile'

export type VoteRecord = {
  round: number
  attempt: 1 | 2
  ballots: Record<SeatId, SeatId>
  doubled: SeatId[]
  tally: Record<SeatId, number>
  /** null when the vote exiled nobody: a tie that goes to a revote, or a cancelling action card. */
  exiled: SeatId | null
  /** The player who got a mark from this vote (also set when it was their second and they are exiled). */
  marked: SeatId | null
  byLot: boolean
}

export type LogEntry =
  | { kind: 'action'; round: number; seat: SeatId; card: string; target?: SeatId; trait?: Trait }
  /** A card opened without its owner choosing: by round one, by the round's event, or because the time to choose ran out. */
  | { kind: 'reveal'; round: number; seat: SeatId; trait: Trait; cause: 'round1' | 'event' | 'timeout'; event?: string }
  /** A round began, with the radio event it brought (none when events are off). */
  | { kind: 'round'; round: number; event?: string }
  | { kind: 'will'; round: number; seat: SeatId; to: SeatId; card?: string; trait?: Trait }

export type Game = {
  /** Frozen when the game starts. */
  settings: RoomSettings
  players: Player[]
  catastrophe: string
  /** Five rooms; room i opens in round i + 1. */
  rooms: string[]
  /** One event per round, drawn at deal time; empty when the room plays without radio events. */
  events: string[]
  round: number
  phase: Phase
  votes: VoteRecord[]
  log: LogEntry[]
  /** Marked in the last vote: not a candidate in the next one. */
  immune: SeatId[]
  /** The last round whose mark vote has been held. */
  markVoteRound: number
}

export type GameState = {
  seed: string
  /** The room's language: the epilogue is told in it. */
  locale: Locale
  hostId: SeatId | null
  seats: Seat[]
  /** What the host has set in the lobby; the rest follows the number of players. */
  chosen: Partial<RoomSettings>
  game: Game | null
}

export type ThreatOutcome = { id: string; covered: boolean; by: string[] }

export type Score = {
  seat: SeatId
  survivor: boolean
  base: number
  goalMet: boolean
  goalPoints: number
  eventBonus: number
  total: number
}

export type FinaleResult = {
  threats: ThreatOutcome[]
  bunkerSurvives: boolean
  scores: Score[]
  winners: SeatId[]
}

export const ROUNDS = 5
export const MIN_PLAYERS = 4
export const MAX_PLAYERS = 8

export function createLobby(seed: string, locale: Locale): GameState {
  return { seed, locale, hostId: null, seats: [], chosen: {}, game: null }
}

/** The settings in force: frozen once the game started, else the defaults for this table under the host's choices. */
export function roomSettings(s: GameState): RoomSettings {
  // A started game keeps its frozen settings; one dealt before a setting existed reads the default for it.
  return s.game ? { ...defaultSettings(s.game.players.length), ...s.game.settings } : { ...defaultSettings(s.seats.length), ...s.chosen }
}
