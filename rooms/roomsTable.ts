import { integer, jsonb, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core'
import type { GameState } from '../game/GameState.ts'

export const roomsTable = pgTable('rooms', {
  code: text('code').primaryKey(),
  version: integer('version').notNull().default(0),
  state: jsonb('state').$type<GameState>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const seatsTable = pgTable(
  'seats',
  {
    roomCode: text('room_code')
      .notNull()
      .references(() => roomsTable.code, { onDelete: 'cascade' }),
    seatId: text('seat_id').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
  },
  table => [primaryKey({ columns: [table.roomCode, table.seatId] })],
)
