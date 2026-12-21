import type { Trait } from '../content/Card.ts'
import type { Locale } from '../i18n/locales.ts'

export type SeatId = string

export type Seat = { id: SeatId; name: string }

export type Player = Seat & {
  /** Card id per trait. */
  character: Record<Trait, string>
  revealed: Trait[]
  actions: { id: string; used: boolean }[]
  goal: string
  exiledInRound: number | null
}

export type Phase =
  | { kind: 'reveal'; speaker: SeatId; hasRevealed: boolean; deadline: number }
  | { kind: 'discuss'; deadline: number }
  | {
      kind: 'vote'
      candidates: SeatId[]
      ballots: Record<SeatId, SeatId>
      doubled: SeatId[]
      attempt: 1 | 2
      deadline: number
    }
  | { kind: 'tiebreak'; candidates: SeatId[]; deadline: number }
  | { kind: 'exile'; seat: SeatId; willDone: boolean; deadline: number }
  | { kind: 'finale'; result: FinaleResult }
  | { kind: 'over'; result: FinaleResult; epilogue: string }

export type VoteRecord = {
  round: number
  attempt: 1 | 2
  ballots: Record<SeatId, SeatId>
  doubled: SeatId[]
  tally: Record<SeatId, number>
  /** null when the vote exiled nobody: a tie that goes to a revote, or a cancelling action card. */
  exiled: SeatId | null
  byLot: boolean
}

export type LogEntry =
  | { kind: 'action'; round: number; seat: SeatId; card: string; target?: SeatId; trait?: Trait }
  | { kind: 'will'; round: number; seat: SeatId; to: SeatId; card?: string; trait?: Trait }

export type Game = {
  players: Player[]
  catastrophe: string
  /** Five rooms; room i opens in round i + 1. */
  rooms: string[]
  /** One event per round, drawn at deal time. */
  events: string[]
  round: number
  phase: Phase
  votes: VoteRecord[]
  log: LogEntry[]
}

export type GameState = {
  seed: string
  /** The room's language: the epilogue is told in it. */
  locale: Locale
  hostId: SeatId | null
  seats: Seat[]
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

export const BUNKER_SEATS = 3
export const ROUNDS = 5
export const MIN_PLAYERS = 4
export const MAX_PLAYERS = 8

export function createLobby(seed: string, locale: Locale): GameState {
  return { seed, locale, hostId: null, seats: [], game: null }
}
