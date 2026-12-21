import { randomBytes, randomInt } from 'node:crypto'
import { createLobby } from '../game/GameState.ts'
import type { Locale } from '../i18n/locales.ts'
import { db } from './db.ts'
import { roomsTable } from './roomsTable.ts'

/** No 0/O, 1/I: a code is read aloud and typed on a phone. */
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 4
const ATTEMPTS = 5

export async function createRoom(locale: Locale): Promise<string> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const code = Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('')
    const state = createLobby(randomBytes(16).toString('hex'), locale)
    const inserted = await db.insert(roomsTable).values({ code, state }).onConflictDoNothing().returning()
    if (inserted.length > 0) return code
  }
  throw new Error(`no free room code after ${ATTEMPTS} attempts`)
}
