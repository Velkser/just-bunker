import { viewFor } from '../../../../../game/viewFor.ts'
import { loadRoom } from '../../../../../rooms/loadRoom.ts'
import { respond, roomCode } from '../../../../../rooms/respond.ts'
import { readSeat } from '../../../../../rooms/seatCookie.ts'

export async function GET(request: Request, { params }: RouteContext<'/api/rooms/[code]/view'>) {
  return respond(async () => {
    const code = roomCode((await params).code)
    const asTable = new URL(request.url).searchParams.has('table')
    const [room, seat] = await Promise.all([loadRoom(code), asTable ? null : readSeat(code)])
    return Response.json({ version: room.version, view: viewFor(room.state, seat ?? 'table', Date.now()) })
  })
}
