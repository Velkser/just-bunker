import type { Locale } from '../i18n/locales.ts'

/** One text in every locale the game ships. */
export type Text = Record<Locale, string>

/** What a card brings to the bunker; the finale checks threats against these. */
export type Tag =
  | 'medic'
  | 'engineer'
  | 'food'
  | 'water'
  | 'power'
  | 'defense'
  | 'morale'
  | 'science'
  | 'comms'
  | 'craft'
  | 'leader'
  | 'chaos'
  | 'criminal'
  | 'healthy'
  | 'sick'
  | 'male'
  | 'female'
  | 'fertile'

export const TRAITS = ['profession', 'health', 'biology', 'hobby', 'baggage', 'fact'] as const
export type Trait = (typeof TRAITS)[number]

/** Short English subject for an illustrator: one concrete, funny, drawable thing; no lettering; figures are gender-neutral. */
export type Art = string

export type Card = { id: string; text: Text; tags: Tag[]; art: Art }

export type Threat = { id: string; text: Text; coveredBy: Tag[]; art: Art }

export type Catastrophe = {
  id: string
  title: Text
  /** What happened outside and how long the bunker must hold. */
  description: Text
  /** Exactly three threat ids from `threats`. */
  threats: [string, string, string]
  art: Art
}

export type EventEffect =
  | { kind: 'none' }
  | { kind: 'exileBonus'; points: number }
  | { kind: 'speechSeconds'; seconds: number }
  | { kind: 'discussSeconds'; seconds: number }
  | { kind: 'randomReveal' }
  | { kind: 'revealTrait'; trait: Trait }

export type EventCard = { id: string; title: Text; text: Text; effect: EventEffect; art: Art }

export type ActionEffect =
  | { kind: 'swap'; trait: Trait }
  | { kind: 'shuffle'; trait: Trait }
  | { kind: 'reveal' }
  | { kind: 'doubleVote' }
  | { kind: 'cancelVote' }

export type ActionCard = { id: string; title: Text; text: Text; effect: ActionEffect; art: Art }

export type GoalCheck =
  | { kind: 'survivorHasTag'; tag: Tag }
  | { kind: 'noSurvivorHasTag'; tag: Tag }
  | { kind: 'exiledHasTag'; tag: Tag }
  | { kind: 'neverVotedExiled' }
  | { kind: 'fertilePair' }
  | { kind: 'bunkerSurvives' }
  | { kind: 'bunkerFalls' }
  | { kind: 'selfSurvives' }
  | { kind: 'selfExiled' }

export type GoalCard = { id: string; text: Text; check: GoalCheck; art: Art }
