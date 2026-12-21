'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { eventCard } from '../content/decks.ts'
import type { LogEntry } from '../game/GameState.ts'
import type { GameView } from '../game/viewFor.ts'
import { playerName } from './phoneKit.ts'
import { Stamp } from './Stamp.tsx'
import { useText } from './useText.ts'

export type RevealEntry = Extract<LogEntry, { kind: 'reveal' }>

const SHOWN_MS = 6000

const reveals = (game: GameView) => game.log.filter((entry): entry is RevealEntry => entry.kind === 'reveal')

/** Cards opened without their owner choosing, as they appear between two views, for a few seconds. The first view is the baseline: a reload shows nothing old. */
export function useNewReveals(game: GameView | null): RevealEntry[] {
  const seen = useRef<number | null>(null)
  const [batch, setBatch] = useState<RevealEntry[]>([])
  useEffect(() => {
    if (!game) return
    const all = reveals(game)
    const before = seen.current
    seen.current = all.length
    if (before === null || all.length <= before) return
    setBatch(all.slice(before))
    const timer = setTimeout(() => setBatch([]), SHOWN_MS)
    return () => clearTimeout(timer)
  }, [game])
  return batch
}

/** "Panic: everyone opened a random card: ..." or "Time ran out: ...", and on a phone a line for the owner's own card. */
export function RevealBanner({ game, batch, me, size }: { game: GameView; batch: RevealEntry[]; me: string | null; size: 'table' | 'phone' }) {
  const t = useTranslations('reveal')
  const traitName = useTranslations('trait')
  const text = useText()
  if (batch.length === 0) return null

  const first = batch[0]!
  const title = first.event ? text(eventCard(first.event).title) : ''
  const list = batch.map(entry => `${playerName(game, entry.seat)} · ${traitName(entry.trait)}`).join(', ')
  const mine = batch.find(entry => entry.seat === me)
  const line = mine
    ? t(first.cause === 'event' ? 'mineEvent' : 'mineTimeout', { trait: traitName(mine.trait), title })
    : first.cause === 'event'
      ? t('event', { title, list })
      : t('timeout', { list })

  const table = size === 'table'
  return (
    <div
      role="status"
      className={`panel z-[55] flex items-center border-accent font-600 ${table ? 'absolute inset-x-0 bottom-0 gap-[24px] px-[32px] py-[20px] text-[40px]' : 'fixed inset-x-3 top-3 gap-3 px-3 py-2 text-[16px]'}`}
    >
      <Stamp size={table ? 40 : 20}>{t('stamp')}</Stamp>
      <span className="min-w-0">{line}</span>
    </div>
  )
}
