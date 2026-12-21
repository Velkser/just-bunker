import { eq } from 'drizzle-orm'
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
  return room
}
