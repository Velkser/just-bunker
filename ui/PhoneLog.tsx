'use client'

import { useTranslations } from 'next-intl'
import type { GameView } from '../game/viewFor.ts'
import { useNarrator } from './useNarrator.ts'

type Entry = { key: string; round: number; line: string }

/** The Journal tab: everything that was announced, round by round. */
export function PhoneLog({ game }: { game: GameView }) {
  const t = useTranslations('log')
  const narrator = useNarrator(game, null)

  const entries: Entry[] = [...narrator.entries(game.log), ...game.votes.map(narrator.vote)].map(({ round, line }, index) => ({ key: String(index), round, line }))
  const rounds = [...new Set(entries.map(entry => entry.round))].sort((a, b) => a - b)

  if (entries.length === 0) return <p className="m-0 text-muted">{t('empty')}</p>
  return (
    <div className="grid gap-4">
      {rounds.map(round => (
        <section key={round} className="grid gap-2">
          <h3 className="label m-0 text-muted">{t('round', { round })}</h3>
          <ul className="m-0 grid list-none gap-2 p-0">
            {entries
              .filter(entry => entry.round === round)
              .map(entry => (
                <li key={entry.key} className="panel px-3 py-2 text-[15px]">
                  {entry.line}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
