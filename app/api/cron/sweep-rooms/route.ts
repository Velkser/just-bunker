import { lt } from 'drizzle-orm'
import { env } from '../../../../env.ts'
import { db } from '../../../../rooms/db.ts'
import { roomsTable } from '../../../../rooms/roomsTable.ts'

const DAY_MS = 24 * 60 * 60 * 1000

/** Vercel Cron: rooms older than a day are deleted, their seats with them. */
export async function GET(request: Request) {
  if (request.headers.get('authorization') !== `Bearer ${env.CRON_SECRET}`) {
    return Response.json({ error: 'unauthorized' }, { status: 401 })
  }
  const deleted = await db
    .delete(roomsTable)
    .where(lt(roomsTable.createdAt, new Date(Date.now() - DAY_MS)))
    .returning({ code: roomsTable.code })
  return Response.json({ deleted: deleted.length })
}
