import { z } from 'zod'

export const RoomSettingsSchema = z.object({
  seats: z.union([z.literal(2), z.literal(3), z.literal(4)]),
  exile: z.enum(['single', 'twoMarks']),
  speechSeconds: z.union([z.literal(30), z.literal(45), z.literal(60), z.literal(90)]),
  discussSeconds: z.union([z.literal(60), z.literal(120), z.literal(180)]),
  actionCards: z.boolean(),
  epilogue: z.boolean(),
  /** The round's radio event ("Z rádia"). */
  events: z.boolean(),
  /** Secret goals and the exile bonus; off, survivors win together when the bunker holds. */
  goals: z.boolean(),
  /** The exiled player's will; off, they only say a last word. */
  will: z.boolean(),
  /** Exiled players act together from outside and share a goal. */
  outside: z.boolean(),
  /** One player wants the bunker to fall. */
  saboteur: z.boolean(),
})
export type RoomSettings = z.infer<typeof RoomSettingsSchema>

/** What the host may set in the lobby; the rest keeps its default. */
export const RoomSettingsPatchSchema = RoomSettingsSchema.partial().strict()

type Timings = Pick<RoomSettings, 'speechSeconds' | 'discussSeconds'>

export const SETTINGS_PRESETS = {
  quick: { speechSeconds: 45, discussSeconds: 60 },
  classic: { speechSeconds: 60, discussSeconds: 120 },
  long: { speechSeconds: 90, discussSeconds: 180 },
} as const satisfies Record<string, Timings>

/** About half the table gets in, so most of it argues for its seat: 2 of 4–5, 3 of 6–7, 4 of 8. A small table gets marks, a big one a single vote. */
export function defaultSettings(playerCount: number): RoomSettings {
  return {
    seats: playerCount >= 8 ? 4 : playerCount >= 6 ? 3 : 2,
    exile: playerCount <= 5 ? 'twoMarks' : 'single',
    ...SETTINGS_PRESETS.classic,
    // A round of seven speeches is long enough at 45 seconds each.
    ...(playerCount >= 7 && { speechSeconds: 45 as const }),
    actionCards: true,
    epilogue: true,
    events: true,
    goals: true,
    will: true,
    outside: true,
    saboteur: false,
  }
}
