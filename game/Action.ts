import { z } from 'zod'
import { TRAITS } from '../content/Card.ts'
import { RoomSettingsPatchSchema } from './RoomSettings.ts'

const trait = z.enum(TRAITS)
const seat = z.string().min(1).max(64)

/** What a phone may send. */
export const ActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('configure'), settings: RoomSettingsPatchSchema }),
  z.object({ type: z.literal('start') }),
  z.object({ type: z.literal('reveal'), trait }),
  z.object({ type: z.literal('endTurn') }),
  z.object({ type: z.literal('skip') }),
  z.object({ type: z.literal('tick') }),
  z.object({ type: z.literal('vote'), target: seat }),
  z.object({ type: z.literal('useAction'), card: z.string(), target: seat.optional(), trait: trait.optional() }),
  z.object({
    type: z.literal('will'),
    will: z.discriminatedUnion('kind', [
      z.object({ kind: z.literal('give'), card: z.string(), to: seat }),
      z.object({ kind: z.literal('knock'), target: seat, trait }),
    ]),
  }),
])
export type ClientAction = z.infer<typeof ActionSchema>

/** What only the server applies: a seat taken, an epilogue written. */
export type ServerAction = { type: 'join'; name: string } | { type: 'setEpilogue'; text: string }

export type Action = ClientAction | ServerAction
