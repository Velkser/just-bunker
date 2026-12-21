'use client'

import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { catastropheCard, eventCard } from '../content/decks.ts'
import { ROUNDS } from '../game/GameState.ts'
import type { GameView } from '../game/viewFor.ts'
import { QrJoin } from './QrJoin.tsx'
import { NameTag } from './tableBits.tsx'
import { useText } from './useText.ts'

/** 64 px margin; code and QR top left, seats and the radio line in the middle, the round top right, five ticks at the bottom. */
export function TableFrame({ code, game, children }: { code: string; game: GameView; children: ReactNode }) {
  const t = useTranslations()
  const text = useText()
  const ticker = [text(catastropheCard(game.catastrophe).title), game.event && text(eventCard(game.event).title)].filter(Boolean).join(' · ')
  const speaker = game.phase.kind === 'reveal' ? game.phase.speaker : null
  return (
    <div className="absolute inset-0 p-[64px] flex flex-col gap-[24px]">
      <header className="flex items-center gap-[32px] h-[100px] shrink-0">
        <div className="flex items-center gap-[16px] shrink-0">
          <QrJoin code={code} size={72} caption={false} />
          <span className="mono text-[32px] tracking-[0.2em]">{code}</span>
        </div>
        <div className="flex-1 min-w-0 grid gap-[4px]">
          <p className="truncate text-[24px] text-muted font-600 leading-[32px]">{ticker}</p>
          <div className="flex gap-[8px] overflow-hidden">
            {game.players.map((player, index) => (
              <NameTag key={player.id} player={player} number={index + 1} speaking={player.id === speaker} immune={game.immune.includes(player.id)} />
            ))}
          </div>
        </div>
        <p className="display text-[48px] shrink-0">{t('table.round', { round: game.round, total: ROUNDS })}</p>
      </header>
      <main className="relative flex-1 min-h-0">{children}</main>
      <footer className="flex gap-[8px] h-[24px] shrink-0" aria-hidden>
        {Array.from({ length: ROUNDS }, (_, index) => (
          <span key={index} className="flex-1 border-2 border-[var(--edge)]" style={{ background: index + 1 < game.round ? 'var(--muted)' : index + 1 === game.round ? 'var(--accent)' : 'transparent' }} />
        ))}
      </footer>
    </div>
  )
}
