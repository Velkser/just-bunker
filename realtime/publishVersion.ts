import { ably } from './ably.ts'
import { roomChannel, VERSION_EVENT } from './roomChannel.ts'

/** Tells every screen in the room that there is a new state; each then fetches its own view. */
export async function publishVersion(code: string, version: number): Promise<void> {
  await ably.channels.get(roomChannel(code)).publish(VERSION_EVENT, { version })
}
