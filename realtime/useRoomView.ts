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
  /** True when the server took the request. */
  act: (action: ClientAction) => Promise<boolean>
  join: (name: string) => Promise<boolean>
  writeEpilogue: () => Promise<boolean>
  busy: boolean
}

/** A screen that sees a deadline pass asks the server to move on; phones wait a little so the table, then one phone, usually wins. */
const TICK_RETRY_MS = 4000
const TICK_JITTER_MS = 1500

/** A dropped connection is a TypeError from fetch; the player is told they are offline, not given its English message. */
async function request(url: string, init?: RequestInit) {
  try {
    return await fetch(url, init)
  } catch {
    throw new Error('offline')
  }
}

async function post(url: string, body?: unknown) {
  const response = await request(url, {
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
    try {
      const response = await request(`/api/rooms/${code}/view${asTable ? '?table' : ''}`, { cache: 'no-store' })
      if (!response.ok) {
        setError(response.status === 404 ? 'room-not-found' : `http-${response.status}`)
        return
      }
      const next = (await response.json()) as Loaded
      // Only the lost connection ends here: an action's refusal stays on screen until it times out.
      setError(current => (current === 'offline' ? null : current))
      if (next.version < latest.current) return
      latest.current = next.version
      setClockOffset(next.view.serverNow - Date.now())
      setLoaded(next)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'offline')
    }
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
      // A version published between the first fetch and the subscription going live is only seen by fetching again.
      .then(() => refresh())
      // Closing the connection on unmount rejects a subscribe still in flight; a live failure shows up as a connection state.
      .catch(() => undefined)
    // After a dropped connection the messages in between are gone: read the state again.
    realtime.connection.on('connected', () => void refresh())
    realtime.connection.on('failed', change => setError(change.reason?.message ?? 'realtime-failed'))
    // A phone that slept or lost its network may have missed everything, and Ably can take a while to notice.
    const wake = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('online', wake)
    window.addEventListener('pageshow', wake)
    return () => {
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('online', wake)
      window.removeEventListener('pageshow', wake)
      realtime.close()
    }
  }, [code, refresh])

  // An action's refusal is a passing note, not a state: it goes away on its own (a lost connection stays until it is back).
  useEffect(() => {
    if (!error || error === 'offline' || error === 'room-not-found' || error === 'realtime-failed') return
    const id = setTimeout(() => setError(null), 6000)
    return () => clearTimeout(id)
  }, [error])

  // Whoever sees the phase's deadline pass asks the server to move on, and asks again until the phase has moved.
  const phase = loaded?.view.game?.phase
  const deadline = phase && 'deadline' in phase ? phase.deadline : null
  const offset = useRef(clockOffset)
  offset.current = clockOffset
  useEffect(() => {
    if (deadline === null) return
    let timer: ReturnType<typeof setTimeout>
    const fire = () => {
      void request(`/api/rooms/${code}/actions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'tick' }),
      })
        .then(() => refresh())
        .catch(() => undefined)
      timer = setTimeout(fire, TICK_RETRY_MS + Math.random() * TICK_JITTER_MS)
    }
    const wait = Math.max(0, deadline - (Date.now() + offset.current))
    timer = setTimeout(fire, wait + (asTable ? 0 : Math.random() * TICK_JITTER_MS))
    // A phone that slept through the deadline wakes with its timer overdue: do not wait for the jitter on top of that.
    const wake = () => {
      if (document.visibilityState === 'visible' && Date.now() + offset.current >= deadline) {
        clearTimeout(timer)
        timer = setTimeout(fire, asTable ? 0 : Math.random() * 500)
      }
    }
    document.addEventListener('visibilitychange', wake)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [code, deadline, asTable, refresh])

  const run = useCallback(
    async (call: () => Promise<void>) => {
      setBusy(true)
      setError(null)
      let taken = false
      try {
        await call()
        taken = true
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : String(failure))
      }
      // Even a failed request may have changed the room (a write that landed before its publish failed).
      await refresh()
      setBusy(false)
      return taken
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
  }
}
