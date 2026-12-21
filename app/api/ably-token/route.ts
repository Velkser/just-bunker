import { z } from 'zod'
import { loadRoom } from '../../../rooms/loadRoom.ts'
import { respond, roomCode } from '../../../rooms/respond.ts'
import { ably } from '../../../realtime/ably.ts'
import { roomChannel } from '../../../realtime/roomChannel.ts'

/** A subscribe-only token for one room's channel: only the server publishes. */
export async function GET(request: Request) {
  return respond(async () => {
    const code = roomCode(z.string().min(1).parse(new URL(request.url).searchParams.get('code')))
    await loadRoom(code)
    const tokenRequest = await ably.auth.createTokenRequest({ capability: { [roomChannel(code)]: ['subscribe'] } })
    return Response.json(tokenRequest)
  })
}
