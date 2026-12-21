import { z } from 'zod'
import { commitAction } from '../../../../../rooms/commitAction.ts'
import { respond, roomCode } from '../../../../../rooms/respond.ts'
import { seatsTable } from '../../../../../rooms/roomsTable.ts'
import { newSeat, readSeat } from '../../../../../rooms/seatCookie.ts'

const Body = z.object({ name: z.string() })

export async function POST(request: Request, { params }: RouteContext<'/api/rooms/[code]/join'>) {
  return respond(async () => {
    const code = roomCode((await params).code)
    const { name } = Body.parse(await request.json())
    const held = await readSeat(code)
    if (held) return Response.json({ seat: held })

    const seat = newSeat(code)
    // The cookie goes first: if the commit lands but the publish after it fails, the player still holds the seat on retry.
    // A cookie whose commit failed points at no row and reads as no seat.
    await seat.setCookie()
    await commitAction(code, seat.seatId, { type: 'join', name }, tx => tx.insert(seatsTable).values(seat.row))
    return Response.json({ seat: seat.seatId })
  })
}
