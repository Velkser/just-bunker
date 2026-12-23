import { z } from 'zod'
import { commitAction } from '../../../../../rooms/commitAction.ts'
import { loadRoom } from '../../../../../rooms/loadRoom.ts'
import { respond, roomCode } from '../../../../../rooms/respond.ts'
import { seatsTable } from '../../../../../rooms/roomsTable.ts'
import { newSeat, readSeat } from '../../../../../rooms/seatCookie.ts'

const Body = z.object({ name: z.string().max(200) })

/** The engine keeps 24 characters; two players called "Anna" cannot be told apart on a ballot, so the second becomes "Anna 2". */
const NAME_MAX = 24
function distinct(name: string, taken: string[]) {
  const base = name.trim().slice(0, NAME_MAX)
  const used = new Set(taken.map(other => other.toLowerCase()))
  if (!base || !used.has(base.toLowerCase())) return base
  for (let n = 2; ; n++) {
    const suffix = ` ${n}`
    const candidate = base.slice(0, NAME_MAX - suffix.length) + suffix
    if (!used.has(candidate.toLowerCase())) return candidate
  }
}

export async function POST(request: Request, { params }: RouteContext<'/api/rooms/[code]/join'>) {
  return respond(async () => {
    const code = roomCode((await params).code)
    const { name } = Body.parse(await request.json())
    const [held, room] = await Promise.all([readSeat(code), loadRoom(code)])
    // A seat the host has freed leaves its cookie behind: that player may sit down again.
    if (held && room.state.seats.some(other => other.id === held)) return Response.json({ seat: held })

    const seat = newSeat(code)
    // The cookie goes first: if the commit lands but the publish after it fails, the player still holds the seat on retry.
    // A cookie whose commit failed points at no row and reads as no seat.
    await seat.setCookie()
    const unique = distinct(name, room.state.seats.map(other => other.name))
    await commitAction(code, seat.seatId, { type: 'join', name: unique }, tx => tx.insert(seatsTable).values(seat.row))
    return Response.json({ seat: seat.seatId })
  })
}
