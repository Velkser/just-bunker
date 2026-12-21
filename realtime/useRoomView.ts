'use client'

import { createClient } from '@ably/pubsub-device'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ClientAction } from '../game/Action.ts'
import type { View } from '../game/viewFor.ts'
import { roomChannel, VERSION_EVENT } from './roomChannel.ts'

type Loaded = { version: number; view: View }

export type RoomView = {
  view: View | null
  error: string | null
  /** Server clock minus this device's clock, in ms. */
  clockOffset: number
  act: (action: ClientAction) => Promise<void>
  join: (name: string) => Promise<void>
  writeEpilogue: () => Promise<void>
  /** A deadline passed here: ask the server to move on. Another screen may have done it first, so a refusal is quiet. */
  tick: () => void
  busy: boolean
}

async function post(url: string, body?: unknown) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(payload.error ?? `http-${response.status}`)
  }
}

/** The room as this screen may see it, refetched whenever the server announces a new version on Ably. */
export function useRoomView(code: string, asTable: boolean): RoomView {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [clockOffset, setClockOffset] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const latest = useRef(-1)

  const refresh = useCallback(async () => {
    const response = await fetch(`/api/rooms/${code}/view${asTable ? '?table' : ''}`, { cache: 'no-store' })
    if (!response.ok) {
      setError(response.status === 404 ? 'room-not-found' : `http-${response.status}`)
      return
    }
    const next = (await response.json()) as Loaded
    if (next.version < latest.current) return
    latest.current = next.version
    setClockOffset(next.view.serverNow - Date.now())
    setLoaded(next)
  }, [code, asTable])

  useEffect(() => {
    void refresh()
    const realtime = createClient({ authUrl: `/api/ably-token?code=${code}` })
    const channel = realtime.channels.get(roomChannel(code))
    channel
      .subscribe(VERSION_EVENT, message => {
        const { version } = message.data as { version: number }
        if (version > latest.current) void refresh()
      })
      // Closing the connection on unmount rejects a subscribe still in flight; a live failure shows up as a connection state.
      .catch(() => undefined)
    // After a dropped connection the messages in between are gone: read the state again.
    realtime.connection.on('connected', () => void refresh())
    realtime.connection.on('failed', change => setError(change.reason?.message ?? 'realtime-failed'))
    return () => realtime.close()
  }, [code, refresh])

  const run = useCallback(
    async (call: () => Promise<void>) => {
      setBusy(true)
      setError(null)
      try {
        await call()
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : String(failure))
      } finally {
        // Even a failed request may have changed the room (a write that landed before its publish failed).
        await refresh()
        setBusy(false)
      }
    },
    [refresh],
  )

  return {
    view: loaded?.view ?? null,
    error,
    clockOffset,
    busy,
    act: action => run(() => post(`/api/rooms/${code}/actions`, action)),
    join: name => run(() => post(`/api/rooms/${code}/join`, { name })),
    writeEpilogue: () => run(() => post(`/api/rooms/${code}/epilogue`)),
    tick: () => void post(`/api/rooms/${code}/actions`, { type: 'tick' }).then(refresh, refresh),
  }
}
