import { writeEpilogue } from '../../../../../epilogue/writeEpilogue.ts'
import { GameRuleError } from '../../../../../game/GameRuleError.ts'
import { roomSettings } from '../../../../../game/GameState.ts'
import { commitAction } from '../../../../../rooms/commitAction.ts'
import { loadRoom } from '../../../../../rooms/loadRoom.ts'
import { respond, roomCode } from '../../../../../rooms/respond.ts'
import { readSeat } from '../../../../../rooms/seatCookie.ts'

export const maxDuration = 60

const WRITING_MS = 50_000

/** One story per room at a time: a second phone asking while the model is writing joins that call instead of paying for another. */
const writing = new Map<string, Promise<number>>()

/** Any player at the table asks for the story once the bunker check is done. A failed API call is answered with `epilogue-failed`: they retry. */
export async function POST(_request: Request, { params }: RouteContext<'/api/rooms/[code]/epilogue'>) {
  return respond(async () => {
    const code = roomCode((await params).code)
    const [room, seat] = await Promise.all([loadRoom(code), readSeat(code)])
    if (!seat) return Response.json({ error: 'no-seat' }, { status: 401 })
    if (!roomSettings(room.state).epilogue) throw new GameRuleError('epilogue-off')
    const game = room.state.game
    if (game?.phase.kind !== 'finale') throw new GameRuleError('not-finale')
    const result = game.phase.result

    let pending = writing.get(code)
    if (!pending) {
      pending = (async () => {
        const text = await Promise.race([
          writeEpilogue(room.state.locale, game, result),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('epilogue timed out')), WRITING_MS)),
        ]).catch(error => {
          console.error(`room ${code}: epilogue failed`, error)
          throw new GameRuleError('epilogue-failed')
        })
        return commitAction(code, seat, { type: 'setEpilogue', text })
      })().finally(() => writing.delete(code))
      writing.set(code, pending)
    }
    return Response.json({ version: await pending })
  })
}
