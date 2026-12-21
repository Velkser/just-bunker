import { writeEpilogue } from '../../../../../epilogue/writeEpilogue.ts'
import { GameRuleError } from '../../../../../game/GameRuleError.ts'
import { roomSettings } from '../../../../../game/GameState.ts'
import { commitAction } from '../../../../../rooms/commitAction.ts'
import { loadRoom } from '../../../../../rooms/loadRoom.ts'
import { respond, roomCode } from '../../../../../rooms/respond.ts'
import { readSeat } from '../../../../../rooms/seatCookie.ts'

/** Any player at the table asks for the story once the bunker check is done. A failed API call fails the request: they retry. */
export async function POST(_request: Request, { params }: RouteContext<'/api/rooms/[code]/epilogue'>) {
  return respond(async () => {
    const code = roomCode((await params).code)
    const [room, seat] = await Promise.all([loadRoom(code), readSeat(code)])
    if (!seat) return Response.json({ error: 'no-seat' }, { status: 401 })
    if (!roomSettings(room.state).epilogue) throw new GameRuleError('epilogue-off')
    const game = room.state.game
    if (game?.phase.kind !== 'finale') throw new GameRuleError('not-finale')

    const text = await writeEpilogue(room.state.locale, game, game.phase.result)
    return Response.json({ version: await commitAction(code, seat, { type: 'setEpilogue', text }) })
  })
}
