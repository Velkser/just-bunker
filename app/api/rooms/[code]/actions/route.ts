import { ActionSchema } from '../../../../../game/Action.ts'
import { commitAction } from '../../../../../rooms/commitAction.ts'
import { respond, roomCode } from '../../../../../rooms/respond.ts'
import { readSeat } from '../../../../../rooms/seatCookie.ts'

export async function POST(request: Request, { params }: RouteContext<'/api/rooms/[code]/actions'>) {
  return respond(async () => {
    const code = roomCode((await params).code)
    const seat = await readSeat(code)
    if (!seat) return Response.json({ error: 'no-seat' }, { status: 401 })
    const action = ActionSchema.parse(await request.json())
    return Response.json({ version: await commitAction(code, seat, action) })
  })
}
