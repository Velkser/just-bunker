import { and, eq } from 'drizzle-orm'
import type { Action } from '../game/Action.ts'
import { applyAction } from '../game/applyAction.ts'
import { createRng } from '../game/createRng.ts'
import type { SeatId } from '../game/GameState.ts'
import { publishVersion } from '../realtime/publishVersion.ts'
import { db } from './db.ts'
import { loadRoom } from './loadRoom.ts'
import { roomsTable } from './roomsTable.ts'

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]

/** Eight phones voting in the same second all hit the lock: each round one write lands, so a loser needs as many retries as there are rivals. */
const ATTEMPTS = 12

/**
 * Applies an action with an optimistic lock on the room's version: a concurrent write makes it re-read and re-apply.
 * `alongside` writes more rows in the same transaction (the seat of a join). Returns the new version.
 */
export async function commitAction(
  code: string,
  actor: SeatId,
  action: Action,
  alongside?: (tx: Tx) => Promise<unknown>,
): Promise<number> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt > 0) await new Promise(resolve => setTimeout(resolve, Math.random() * 40 * attempt))
    const room = await loadRoom(code)
    const rng = createRng(`${room.state.seed}:${room.version}`)
    const state = applyAction(room.state, action, actor, Date.now(), rng)
    const version = room.version + 1

    const written = await db.transaction(async tx => {
      const rows = await tx
        .update(roomsTable)
        .set({ state, version })
        .where(and(eq(roomsTable.code, code), eq(roomsTable.version, room.version)))
        .returning({ version: roomsTable.version })
      if (rows.length === 0) return false
      await alongside?.(tx)
      return true
    })
    if (written) {
      // The commit is the operation; the publish only tells screens to refetch. A failed one must not fail a write that happened.
      await publishVersion(code, version).catch(error => console.error(`room ${code}: publishing version ${version} failed`, error))
      return version
    }
  }
  throw new Error(`room ${code}: version conflict after ${ATTEMPTS} attempts`)
}
