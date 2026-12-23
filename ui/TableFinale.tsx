'use client'

import { useTranslations } from 'next-intl'
import { type CSSProperties, useEffect, useMemo, useState } from 'react'
import type { FinaleResult } from '../game/GameState.ts'
import type { GameView } from '../game/viewFor.ts'
import { NameTag } from './tableBits.tsx'
import { ThreatRow } from './TableExtras.tsx'

const THREAT_MS = 1200
/** Page lengths in ms: title, threats (three at 1.2 s plus a pause), scores. */
const PAGES = [2200, THREAT_MS * 3 + 3500, 6500]

/** Splits a story into pages of a few sentences that fit the screen at 40 px. */
function paginate(story: string) {
  const sentences = story.split(/\n+/).flatMap(paragraph => paragraph.split(/(?<=[.!?…])\s+/)).filter(Boolean)
  const pages: string[][] = []
  let length = 0
  for (const sentence of sentences) {
    if (!pages.length || length + sentence.length > 260) {
      pages.push([])
      length = 0
    }
    pages.at(-1)!.push(sentence)
    length += sentence.length
  }
  return pages
}

/** The audit: threats one by one, scores, the winner, then the story. `epilogue` is undefined while the story is still to be asked for. */
export function FinaleScene({ result, epilogue, game, goals, startAtWinner }: { result: FinaleResult; epilogue?: string | null; game: GameView; goals: boolean; startAtWinner: boolean }) {
  const t = useTranslations()
  const [page, setPage] = useState(startAtWinner ? 3 : 0)
  const ready = epilogue !== undefined
  const story = useMemo(() => (epilogue ? paginate(epilogue) : []), [epilogue])
  const [storyPage, setStoryPage] = useState(0)

  useEffect(() => {
    if (page < 3) {
      const id = setTimeout(() => setPage(page + 1), PAGES[page])
      return () => clearTimeout(id)
    }
    if (page === 3 && ready && story.length) {
      const id = setTimeout(() => setPage(4), 6000)
      return () => clearTimeout(id)
    }
  }, [page, ready, story.length])

  useEffect(() => {
    if (page !== 4 || storyPage >= story.length - 1) return
    const chars = story[storyPage]!.join(' ').length
    const id = setTimeout(() => setStoryPage(storyPage + 1), Math.max(7000, chars * 55))
    return () => clearTimeout(id)
  }, [page, storyPage, story])

  const name = (id: string) => game.players.find(player => player.id === id)?.name ?? '?'

  if (page === 0) return <Title text={t('scene.finaleTitle')} />
  if (page === 1) return <Threats result={result} game={game} />
  if (page === 2 && goals) return <Scores result={result} game={game} />
  if (page === 4 && story.length) {
    return (
      <div key={storyPage} className="absolute inset-0 grid place-items-center">
        <div className="max-w-[28ch] font-serif font-600 text-[40px] leading-[1.4] grid gap-[8px]" style={{ maxWidth: '28ch' }}>
          {story[storyPage]!.map((line, i) => (
            <p key={i} className="step" style={{ '--i': i } as CSSProperties}>
              {line}
            </p>
          ))}
        </div>
      </div>
    )
  }
  const names = result.winners.map(name).join(', ')
  const verdict = result.winners.length === 0 ? t('finalePhone.nobodyWon') : result.bunkerSurvives ? t('finalePhone.allWonWithOutside', { names }) : t('finalePhone.outsideWon', { names })
  return (
    <div className="absolute inset-0 grid content-center gap-[32px]">
      {goals || result.saboteur === result.winners[0] ? (
        <>
          <p className="text-[48px] text-muted font-600">{t(result.winners.length > 1 ? 'scene.winners' : 'scene.winner')}</p>
          <p className="display text-[200px] leading-[0.95]" style={{ fontSize: result.winners.length > 1 ? 96 : 160 }}>
            {result.winners.map(name).join(', ')}
          </p>
        </>
      ) : (
        <p className="display text-[96px] leading-[1.05]">{verdict}</p>
      )}
      <p className="text-[36px] font-600">
        {t(result.bunkerSurvives ? 'finale.held' : 'finale.fell')}
        {result.saboteur && ` ${t('finalePhone.saboteurWas', { name: name(result.saboteur) })}.`}
        {result.outside && ` ${t(result.outside.goal === 'hold' ? 'finalePhone.outsideHold' : 'finalePhone.outsideFall')}: ${t(result.outside.met ? 'finalePhone.met' : 'finalePhone.unmet')}.`}
      </p>
      {result.awards.length > 0 && (
        <ul className="grid grid-cols-3 gap-[16px]" aria-label={t('finalePhone.awards')}>
          {result.awards.map(({ kind, seat }, i) => (
            <li key={kind} className="step panel p-[16px]" style={{ '--i': i } as CSSProperties}>
              <p className="text-[28px] font-800 leading-[1.15]">
                {t(`award.${kind}`)}: <span className="text-accent">{name(seat)}</span>
              </p>
              <p className="text-[22px] text-muted leading-[1.25]">{t(`award.${kind}Why`)}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[32px] text-muted">{epilogue === null ? t('scene.noStory') : ready ? '' : t('scene.askPhone')}</p>
    </div>
  )
}

function Title({ text }: { text: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <h2 className="display text-[240px] leading-[0.9] rise">{text}</h2>
    </div>
  )
}

function Threats({ result, game }: { result: FinaleResult; game: GameView }) {
  const [visible, setVisible] = useState(0)
  useEffect(() => {
    if (visible >= result.threats.length) return
    const id = setTimeout(() => setVisible(count => count + 1), visible === 0 ? 300 : THREAT_MS)
    return () => clearTimeout(id)
  }, [visible, result.threats.length])
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-[24px]">
      {result.threats.slice(0, visible).map(threat => (
        <ThreatRow key={threat.id} result={threat} game={game} big />
      ))}
    </div>
  )
}

function Scores({ result, game }: { result: FinaleResult; game: GameView }) {
  const [grown, setGrown] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setGrown(true), 400)
    return () => clearTimeout(id)
  }, [])
  const most = Math.max(1, ...result.scores.map(score => score.total))
  const size = result.scores.length <= 5 ? 120 : 72
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-[16px]">
      {[...result.scores].sort((a, b) => b.total - a.total).map(score => {
        const index = game.players.findIndex(player => player.id === score.seat)
        const winner = result.winners.includes(score.seat)
        return (
          <div key={score.seat} className="flex items-center gap-[32px]" style={{ height: size }}>
            <div className="w-[420px] shrink-0"><NameTag player={game.players[index]!} number={index + 1} big speaking={winner} /></div>
            <div className="flex-1 h-[48px] border-2 border-[var(--edge)]">
              <div className="bar h-full origin-left" style={{ transform: `scaleX(${grown ? score.total / most : 0})`, background: winner ? 'var(--accent)' : 'var(--ink)', transformOrigin: 'left', transition: 'transform 900ms cubic-bezier(0.2,0.8,0.2,1)' }} />
            </div>
            <p className="display leading-[1] w-[200px] text-right" style={{ fontSize: size }}>{score.total}</p>
          </div>
        )
      })}
    </div>
  )
}
