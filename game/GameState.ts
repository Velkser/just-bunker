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
  /** Whom the goal is about, for goals about a player. */
  goalTarget: SeatId | null
  /** Plays without a goal and wins alone if the bunker falls. */
  saboteur: boolean
  /** Two marks in `twoMarks` mode mean exile. */
  marks: number
  exiledInRound: number | null
}

export type Answer = 'yes' | 'no'

export type Phase =
  /** The round's radio event asks those inside a question. */
  | { kind: 'choice'; event: string; ballots: Record<SeatId, Answer>; deadline: number }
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
  /** The threats come one by one: `offers` holds the card each survivor gives against threat `results.length`, null for nothing. */
  | { kind: 'defence'; offers: Record<SeatId, Trait | null>; results: ThreatOutcome[]; deadline: number }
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

export type RevealCause = 'round1' | 'event' | 'timeout' | 'spy'

export type LogEntry =
  | { kind: 'action'; round: number; seat: SeatId; card: string; target?: SeatId; trait?: Trait; threat?: string; answer?: boolean; rooms?: { from: string; to: string } }
  /** A card opened without its owner choosing: by round one, by the round's event, or because the time to choose ran out. */
  | { kind: 'reveal'; round: number; seat: SeatId; trait: Trait; cause: RevealCause; event?: string }
  /** A round began, with the radio event it brought (none when events are off). */
  | { kind: 'round'; round: number; event?: string }
  /** The table answered a radio event; `stock` is what a gamble came to. */
  | { kind: 'choice'; round: number; event: string; answer: Answer; gamble?: 1 | -1 }
  | { kind: 'outside'; round: number; did: OutsideKind }
  | { kind: 'will'; round: number; seat: SeatId; to: SeatId; card?: string; trait?: Trait }

export type OutsideKind = 'supply' | 'storm' | 'spy'
export type OutsideMove = { do: 'supply' } | { do: 'storm' } | { do: 'spy'; target: SeatId }

/** The exiled players' game: a shared goal, and one move a round. */
export type Outside = {
  goal: 'hold' | 'fall'
  /** This round's choices; the most chosen move happens when the discussion ends. */
  ballots: Record<SeatId, OutsideMove>
}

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
  /** Played an immunity card: off the ballot in the next vote. */
  shielded: SeatId[]
  /** null when the room plays without the outside team. */
  outside: Outside | null
  /** Above zero it fills threats that are short; below zero each point makes one threat need more. */
  stock: number
  /** Rooms opened ahead of their round. */
  peek: number
  /** What the radio vote set for this round's discussion. */
  discussSeconds: number | null
  /** Survivors who had a fitting card and gave nothing, one entry per threat. */
  withheld: SeatId[]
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

export type ThreatOutcome = {
  id: string
  covered: boolean
  need: number
  points: number
  /** The open room that helped. */
  room: string | null
  cards: { seat: SeatId; trait: Trait }[]
  /** Points taken from the stock. */
  stock: number
}

export const AWARDS = ['hated', 'defender', 'greedy', 'darkHorse', 'voice', 'cardsharp'] as const
export type Award = { kind: (typeof AWARDS)[number]; seat: SeatId }

export type Score = {
  seat: SeatId
  survivor: boolean
  base: number
  goalMet: boolean
  goalPoints: number
  eventBonus: number
  outsidePoints: number
  total: number
}

export type FinaleResult = {
  threats: ThreatOutcome[]
  bunkerSurvives: boolean
  scores: Score[]
  winners: SeatId[]
  awards: Award[]
  /** The outside team's goal, and whether it came true; null without the team or with nobody outside. */
  outside: { goal: Outside['goal']; met: boolean } | null
  saboteur: SeatId | null
}

export const ROUNDS = 5
export const MIN_PLAYERS = 4
export const MAX_PLAYERS = 8
/** Fewer, and one saboteur is too large a share of the table. */
export const SABOTEUR_MIN_PLAYERS = 6

export function createLobby(seed: string, locale: Locale): GameState {
  return { seed, locale, hostId: null, seats: [], chosen: {}, game: null }
}

/** The settings in force: frozen once the game started, else the defaults for this table under the host's choices. */
export function roomSettings(s: GameState): RoomSettings {
  // A started game keeps its frozen settings; one dealt before a setting existed reads the default for it.
  return s.game ? { ...defaultSettings(s.game.players.length), ...s.game.settings } : { ...defaultSettings(s.seats.length), ...s.chosen }
}

/** Rooms on the table: one a round, plus those a radio vote opened early. */
export const openRoomCount = (game: Pick<Game, 'round' | 'peek' | 'rooms'>) => Math.min(game.rooms.length, game.round + game.peek)
