import { z } from 'zod'
import { GameRuleError } from '../game/GameRuleError.ts'
import { RoomNotFound } from './loadRoom.ts'

/** Runs a route body and turns the errors a client can cause into their status; anything else stays a 500. */
export async function respond(body: () => Promise<Response>): Promise<Response> {
  try {
    return await body()
  } catch (error) {
    if (error instanceof GameRuleError) return Response.json({ error: error.code }, { status: 422 })
    if (error instanceof RoomNotFound) return Response.json({ error: 'room-not-found' }, { status: 404 })
    if (error instanceof z.ZodError) return Response.json({ error: 'bad-request' }, { status: 400 })
    throw error
  }
}

/** Room codes in URLs are read case-insensitively. */
export const roomCode = (raw: string) => raw.toUpperCase()
