import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { cookies } from 'next/headers'
import type { SeatId } from '../game/GameState.ts'
import { db } from './db.ts'
import { seatsTable } from './roomsTable.ts'

const DAY = 60 * 60 * 24
const cookieName = (code: string) => `seat_${code}`
const hash = (token: string) => createHash('sha256').update(token).digest('hex')

/** The seat this browser holds in the room, or null for a spectator. */
export async function readSeat(code: string): Promise<SeatId | null> {
  const token = (await cookies()).get(cookieName(code))?.value
  if (!token) return null
  const [seat] = await db
    .select({ seatId: seatsTable.seatId })
    .from(seatsTable)
    .where(and(eq(seatsTable.roomCode, code), eq(seatsTable.tokenHash, hash(token))))
  return seat?.seatId ?? null
}

/** A new seat: its id, the row to insert with the join, and a function that sets the cookie once it is committed. */
export function newSeat(code: string) {
  const seatId = randomUUID()
  const token = randomBytes(32).toString('base64url')
  return {
    seatId,
    row: { roomCode: code, seatId, tokenHash: hash(token) },
    setCookie: async () =>
      (await cookies()).set(cookieName(code), token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: DAY,
        path: '/',
      }),
  }
}
