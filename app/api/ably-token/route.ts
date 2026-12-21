import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { loadRoom } from '../../../rooms/loadRoom.ts'
import { respond, roomCode } from '../../../rooms/respond.ts'
import { readSeat } from '../../../rooms/seatCookie.ts'
import { ably } from '../../../realtime/ably.ts'
import { roomChannel } from '../../../realtime/roomChannel.ts'

/** A subscribe-only token for one room's channel: only the server publishes. */
export async function GET(request: Request) {
  return respond(async () => {
    const code = roomCode(z.string().min(1).parse(new URL(request.url).searchParams.get('code')))
    await loadRoom(code)
    // Ably bills by monthly active users and needs a client id on every device token: the seat, or a one-off id for the table.
    const clientId = (await readSeat(code)) ?? randomUUID()
    const tokenRequest = await ably.auth.createTokenRequest({ clientId, capability: { [roomChannel(code)]: ['subscribe'] } })
    return Response.json(tokenRequest)
  })
}
