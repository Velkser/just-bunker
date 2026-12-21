'use client'

import { useTranslations } from 'next-intl'
import { MIN_PLAYERS } from '../game/GameState.ts'
import { useRoomView } from '../realtime/useRoomView.ts'
import { QrJoin } from './QrJoin.tsx'
import { TableBoard } from './TableBoard.tsx'

/** The shared screen: a laptop or a TV everyone can read from across the room. It only watches. */
export function TableScreen({ code }: { code: string }) {
  const t = useTranslations()
  const { view, error, clockOffset } = useRoomView(code, true)

  return (
    <main className="min-h-dvh bg-night text-file p-6 lg:p-10">
      {error && <p className="text-stamp text-2xl">{t.has(`errors.${error}`) ? t(`errors.${error}`) : t('errors.unknown')}</p>}
      {view && !view.game && (
        <section className="grid gap-10 lg:grid-cols-[auto_1fr] items-center min-h-[80dvh]">
          <QrJoin code={code} size={320} />
          <div className="grid gap-6">
            <p className="stencil text-xl opacity-70">{t('meta.title')}</p>
            <p className="text-[clamp(4rem,12vw,10rem)] font-900 leading-none tabular-nums">{code}</p>
            <p className="text-3xl">{t('tableScreen.scan')}</p>
            <ol className="grid gap-2 text-3xl font-700">
              {view.seats.map(seat => (
                <li key={seat.id}>{seat.name}</li>
              ))}
            </ol>
            <p className="text-xl opacity-70">{t('lobby.need', { min: MIN_PLAYERS })}</p>
          </div>
        </section>
      )}
      {view?.game && <TableBoard game={view.game} clockOffset={clockOffset} big />}
    </main>
  )
}
