'use client'

import { useTranslations } from 'next-intl'
import { actionCard, eventCard } from '../content/decks.ts'
import type { LogEntry, VoteRecord } from '../game/GameState.ts'
import type { GameView } from '../game/viewFor.ts'
import { playerName } from './phoneKit.ts'
import { useText } from './useText.ts'

type Entry = { key: string; round: number; line: string }

/** The Journal tab: votes, action cards and wills, round by round. */
export function PhoneLog({ game }: { game: GameView }) {
  const t = useTranslations('log')
  const traitName = useTranslations('trait')
  const text = useText()
  const name = (id: string) => playerName(game, id)

  const logLine = (entry: LogEntry) =>
    entry.kind === 'reveal'
      ? t('reveal', { name: name(entry.seat), trait: traitName(entry.trait), cause: entry.cause === 'event' ? t('revealEvent', { title: entry.event ? text(eventCard(entry.event).title) : '' }) : t('revealTimeout') })
      : entry.kind === 'action'
      ? t('action', { name: name(entry.seat), card: text(actionCard(entry.card).title) }) + (entry.target ? t('onTarget', { name: name(entry.target) }) : '') + (entry.trait ? ` (${traitName(entry.trait)})` : '')
      : entry.card
        ? t('willGive', { name: name(entry.seat), card: text(actionCard(entry.card).title), to: name(entry.to) })
        : t('willKnock', { name: name(entry.seat), trait: entry.trait ? traitName(entry.trait) : '', to: name(entry.to) })

  const voteLine = (vote: VoteRecord) => {
    const top = Object.entries(vote.tally).sort((a, b) => b[1] - a[1])[0]
    const base = vote.exiled ? t('voteExile', { name: name(vote.exiled), votes: vote.tally[vote.exiled] ?? 0 }) : vote.marked ? t('voteMark', { name: name(vote.marked), votes: vote.tally[vote.marked] ?? 0 }) : top ? t('voteNone') : t('voteCancelled')
    return vote.byLot ? `${base} ${t('byLot')}` : base
  }

  const entries: Entry[] = [
    ...game.log.map((entry, index) => ({ key: `l${index}`, round: entry.round, line: logLine(entry) })),
    ...game.votes.map((vote, index) => ({ key: `v${index}`, round: vote.round, line: voteLine(vote) })),
  ]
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
