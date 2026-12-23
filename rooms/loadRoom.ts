import { eq } from 'drizzle-orm'
import type { GameState } from '../game/GameState.ts'
import { db } from './db.ts'
import { roomsTable } from './roomsTable.ts'

export class RoomNotFound extends Error {
  constructor(code: string) {
    super(`room ${code} not found`)
    this.name = 'RoomNotFound'
  }
}

export async function loadRoom(code: string) {
  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.code, code))
  if (!room) throw new RoomNotFound(code)
  return { ...room, state: playable(room.state) }
}

/** A game dealt before the played finale has no supplies, no outside team and other phases: its table goes back to the lobby, seats kept. */
export const playable = (state: GameState): GameState => (state.game && !('withheld' in state.game) ? { ...state, game: null } : state)
