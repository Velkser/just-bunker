import { ActionSchema } from '../../../../../game/Action.ts'
import { GameRuleError } from '../../../../../game/GameRuleError.ts'
import { commitAction } from '../../../../../rooms/commitAction.ts'
import { loadRoom } from '../../../../../rooms/loadRoom.ts'
import { respond, roomCode } from '../../../../../rooms/respond.ts'
import { readSeat } from '../../../../../rooms/seatCookie.ts'

export async function POST(request: Request, { params }: RouteContext<'/api/rooms/[code]/actions'>) {
  return respond(async () => {
    const code = roomCode((await params).code)
    const action = ActionSchema.parse(await request.json())
    const seat = await readSeat(code)

    // The shared table holds no seat, and a seated phone may be asleep: a tick only moves a phase whose deadline has passed,
    // so anyone may send one. The engine wants a player as the actor and ignores which; the table borrows the first.
    if (action.type === 'tick') {
      const players = (await loadRoom(code)).state.game?.players ?? []
      // A seat the host has freed may still have its cookie here.
      const actor = (players.find(player => player.id === seat) ?? players[0])?.id
      if (!actor) throw new GameRuleError('not-started')
      try {
        return Response.json({ version: await commitAction(code, actor, action), moved: true })
      } catch (error) {
        // Several screens tick the same deadline: all but the first find the phase already moved on, which is not a failure.
        if (error instanceof GameRuleError && (error.code === 'not-yet' || error.code === 'nothing-to-skip')) return Response.json({ moved: false })
        throw error
      }
    }

    if (!seat) return Response.json({ error: 'no-seat' }, { status: 401 })
    return Response.json({ version: await commitAction(code, seat, action) })
  })
}
