'use client'

import { useTranslations } from 'next-intl'
import type { RoomSettings } from '../game/RoomSettings.ts'
import type { GameView } from '../game/viewFor.ts'
import { useRoomView } from '../realtime/useRoomView.ts'
import { FinaleScene } from './TableFinale.tsx'
import { TableFrame } from './TableFrame.tsx'
import { DiscussScene, ExileScene, LobbyScene, RevealScene, TiebreakScene, VoteScene } from './TableScenes.tsx'
import { Announcement, useAnnouncement } from './Announcement.tsx'
import { ChoiceScene, DefenceScene } from './TableExtras.tsx'
import { TableStage } from './TableStage.tsx'
import { useTableSound } from './useTableSound.ts'
import { VoteRevealScene } from './TableVoteReveal.tsx'
import { useNewlyOpened, useVoteReveal } from './tableBits.tsx'
import { useErrorText } from './useErrorText.ts'

/** The shared screen: a laptop or a TV everyone can read from across the room. It only watches. */
export function TableScreen({ code }: { code: string }) {
  const t = useTranslations()
  const errorText = useErrorText()
  const { view, error, clockOffset } = useRoomView(code, true)
  const recent = useNewlyOpened(view?.game ?? null)
  const reveal = useVoteReveal(view?.game ?? null)
  const announcement = useAnnouncement(view ? view.game : undefined, null)
  const sound = useTableSound(view?.game ?? null, clockOffset)

  return (
    <TableStage>
      {error && <p role="alert" className="absolute top-[16px] left-[64px] z-[60] text-[32px] text-accent font-800">{errorText(error)}</p>}
      {!view && !error && <p className="absolute inset-0 grid place-items-center text-[48px] text-muted">{t('common.loading')}</p>}
      {view && !view.game && <LobbyScene code={code} view={view} />}
      {view?.game && (
        <TableFrame code={code} game={view.game}>
          <Scene game={view.game} settings={view.settings} clockOffset={clockOffset} recent={recent} reveal={reveal} />
          <Announcement line={announcement} size="table" />
        </TableFrame>
      )}
      {view && (
        <button type="button" className="tsticker absolute bottom-[12px] right-[64px] z-[60] cursor-pointer" aria-pressed={sound.on} onClick={sound.toggle}>
          {t(sound.on ? 'scene.soundOff' : 'scene.soundOn')}
        </button>
      )}
    </TableStage>
  )
}

function Scene({
  game,
  settings,
  clockOffset,
  recent,
  reveal,
}: {
  game: GameView
  settings: RoomSettings
  clockOffset: number
  recent: ReturnType<typeof useNewlyOpened>
  reveal: ReturnType<typeof useVoteReveal>
}) {
  const phase = game.phase
  if (reveal && phase.kind !== 'finale' && phase.kind !== 'over') return <VoteRevealScene record={reveal} game={game} />
  const common = { game, clockOffset }
  switch (phase.kind) {
    case 'choice':
      return <ChoiceScene {...common} phase={phase} />
    case 'defence':
      return <DefenceScene {...common} phase={phase} />
    case 'reveal':
      return <RevealScene {...common} phase={phase} recent={recent} />
    case 'discuss':
      return <DiscussScene {...common} phase={phase} />
    case 'vote':
      return <VoteScene {...common} phase={phase} />
    case 'tiebreak':
      return <TiebreakScene {...common} phase={phase} />
    case 'exile':
      return <ExileScene {...common} will={settings.will} phase={phase} />
    case 'finale':
      return <FinaleScene result={phase.result} game={game} goals={settings.goals} startAtWinner={false} />
    case 'over':
      return <FinaleScene result={phase.result} epilogue={phase.epilogue} game={game} goals={settings.goals} startAtWinner={false} />
  }
}
