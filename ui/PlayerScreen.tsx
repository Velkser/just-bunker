'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useRoomView } from '../realtime/useRoomView.ts'
import { type Theme, themeClass } from '../theme/Theme.ts'
import { LocaleSwitch } from './LocaleSwitch.tsx'
import { ThemeSwitch } from './ThemeSwitch.tsx'
import { Announcement, useAnnouncement } from './Announcement.tsx'
import { PhoneGame } from './PhoneGame.tsx'
import { JoinForm, Lobby } from './PhoneLobby.tsx'
import { useErrorText } from './useErrorText.ts'

/** A player's phone: take a seat, wait in the lobby, then play with your own cards and the table. */
export function PlayerScreen({ code, theme }: { code: string; theme: Theme }) {
  const t = useTranslations()
  const errorText = useErrorText()
  const room = useRoomView(code, false)
  const { view } = room
  const inGame = view?.me && view.game
  const announcement = useAnnouncement(view ? view.game : undefined, view?.me ?? null)

  return (
    <main className={`${themeClass(theme)} min-h-dvh bg-ground text-ink`}>
      {!inGame && (
        <header className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 pb-2 pt-4">
          <Link href="/" className="title text-[18px]">
            {t('meta.title')}
          </Link>
          <div className="flex gap-2">
            <ThemeSwitch current={theme} />
            <LocaleSwitch />
          </div>
        </header>
      )}
      <Announcement line={announcement} size="phone" />
      {room.error && (
        <p role="alert" className="sticky top-0 z-40 m-0 bg-accent px-4 py-3 text-center font-600 text-accent-ink">
          {errorText(room.error)}
        </p>
      )}
      {!view ? (
        <p className="m-0 p-4 text-muted">{t('common.loading')}</p>
      ) : !view.me ? (
        <JoinForm view={view} room={room} code={code} />
      ) : !view.game ? (
        <Lobby view={view} room={room} code={code} />
      ) : (
        <PhoneGame view={view} game={view.game} room={room} code={code} theme={theme} />
      )}
    </main>
  )
}
