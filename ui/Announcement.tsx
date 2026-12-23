'use client'

import { useEffect, useRef, useState } from 'react'
import type { GameView } from '../game/viewFor.ts'
import { type Line, useNarrator } from './useNarrator.ts'

const SHOWN_MS = 6000

type Queued = { id: number; line: string }

/**
 * What just happened, in words, one announcement at a time for a few seconds: a round starting with its radio event, cards
 * opened by themselves, action cards, wills, vote results. It follows the game log and the vote records between two views.
 * `undefined` is a view not loaded yet, `null` a room still in the lobby (so a game that starts is announced from its first
 * line); the first view of a game already running is the baseline, so a reload shows nothing old.
 */
export function useAnnouncement(game: GameView | null | undefined, me: string | null): string | null {
  const seen = useRef<{ log: number; votes: number } | null>(null)
  const counter = useRef(0)
  const [queue, setQueue] = useState<Queued[]>([])
  // Without a game there is no log to narrate; the narrator only runs on a real view.
  const narrator = useNarrator(game ?? EMPTY, me)

  useEffect(() => {
    if (game === undefined) return
    if (game === null) {
      seen.current = { log: 0, votes: 0 }
      return
    }
    const before = seen.current
    seen.current = { log: game.log.length, votes: game.votes.length }
    if (!before) return
    const fresh = game.log.slice(before.log)
    const votes = game.votes.slice(before.votes).map(narrator.vote)
    // A vote is settled before the next round begins, and the round's own announcements follow it.
    const roundAt = fresh.findIndex(entry => entry.kind === 'round')
    const split = roundAt === -1 ? fresh.length : roundAt
    const lines: Line[] = [...narrator.entries(fresh.slice(0, split)), ...votes, ...narrator.entries(fresh.slice(split))]
    if (lines.length === 0) return
    setQueue(current => [...current, ...lines.map(({ line }) => ({ id: counter.current++, line }))])
  }, [game, narrator])

  const head = queue[0]?.id
  useEffect(() => {
    if (head === undefined) return
    const timer = setTimeout(() => setQueue(current => current.slice(1)), SHOWN_MS)
    return () => clearTimeout(timer)
  }, [head])

  return queue[0]?.line ?? null
}

const EMPTY: GameView = { round: 0, catastrophe: '', rooms: [], threats: [], event: null, players: [], immune: [], phase: { kind: 'discuss', deadline: 0 }, votes: [], log: [], mine: null, outside: null, shielded: [] }

/** The announcement on the table (large, bottom of the stage) or on a phone (top). */
export function Announcement({ line, size }: { line: string | null; size: 'table' | 'phone' }) {
  if (!line) return null
  const table = size === 'table'
  return (
    <div
      role="status"
      className={`panel z-[55] border-accent font-600 ${table ? 'absolute inset-x-0 bottom-0 px-[32px] py-[20px] text-[40px] leading-[1.2]' : 'fixed inset-x-3 top-3 px-3 py-2 text-[16px]'}`}
    >
      {line}
    </div>
  )
}
