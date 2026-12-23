'use client'

import { Switch } from '@justanarthur/modo-ui'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { type RoomSettings, SETTINGS_PRESETS } from '../game/RoomSettings.ts'
import type { View } from '../game/viewFor.ts'
import type { RoomView } from '../realtime/useRoomView.ts'
import { Block, Segmented } from './Block.tsx'
import { Icon } from './Icon.tsx'

type PresetName = keyof typeof SETTINGS_PRESETS | 'custom'

const SEATS = [2, 3, 4] as const
const SPEECH = [30, 45, 60, 90] as const
const DISCUSS = [60, 120, 180] as const

const presetOf = (settings: RoomSettings): PresetName =>
  (Object.keys(SETTINGS_PRESETS) as (keyof typeof SETTINGS_PRESETS)[]).find(
    name => SETTINGS_PRESETS[name].speechSeconds === settings.speechSeconds && SETTINGS_PRESETS[name].discussSeconds === settings.discussSeconds,
  ) ?? 'custom'

function Row({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 border-t-2 border-edge pt-4 first:border-0 first:pt-0">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="label m-0 text-ink">{title}</h3>
      </div>
      {children}
      <p className="m-0 text-[16px] leading-[1.35] text-muted">{hint}</p>
    </div>
  )
}

/** The room's rules: the host changes them, everyone else reads them. */
export function RoomSettingsPanel({ view, room }: { view: View; room: RoomView }) {
  const t = useTranslations('settings')
  const settings = view.settings
  const editable = view.me === view.hostId
  const disabled = !editable || room.busy
  const set = (patch: Partial<RoomSettings>) => void room.act({ type: 'configure', settings: patch })
  const preset = presetOf(settings)
  const seconds = (n: number) => (n % 60 === 0 && n >= 60 ? t('min', { n: n / 60 }) : t('sec', { n }))

  return (
    <section className="panel grid gap-4 p-4" aria-labelledby="rules">
      <div className="grid gap-1">
        <h2 id="rules" className="title m-0 text-[28px]">
          {t('title')}
        </h2>
        {!editable && <p className="m-0 text-[16px] text-muted">{t('readonly')}</p>}
      </div>

      <Row title={t('preset')} hint={preset === 'custom' ? t('custom') : t('presetLine', { speech: settings.speechSeconds, discuss: seconds(settings.discussSeconds) })}>
        <Segmented
          label={t('preset')}
          disabled={disabled}
          value={preset}
          onChange={name => name !== 'custom' && set(SETTINGS_PRESETS[name])}
          options={[
            { value: 'quick', label: t('quick') },
            { value: 'classic', label: t('classic') },
            { value: 'long', label: t('long') },
            { value: 'custom', label: t('customShort') },
          ]}
        />
      </Row>

      <Row title={t('seats')} hint={t('seatsHint')}>
        <div className="flex items-center gap-3">
          <Block dense disabled={disabled || settings.seats <= SEATS[0]} aria-label={t('seatsLess')} onClick={() => set({ seats: (settings.seats - 1) as RoomSettings['seats'] })}>
            <Icon name="minus" />
          </Block>
          <span className="mono w-10 text-center text-[28px]" aria-live="polite">
            {settings.seats}
          </span>
          <Block dense disabled={disabled || settings.seats >= SEATS[2]} aria-label={t('seatsMore')} onClick={() => set({ seats: (settings.seats + 1) as RoomSettings['seats'] })}>
            <Icon name="plus" />
          </Block>
        </div>
      </Row>

      <Row title={t('exile')} hint={settings.exile === 'single' ? t('exileSingleHint') : t('exileTwoHint')}>
        <Segmented
          label={t('exile')}
          disabled={disabled}
          value={settings.exile}
          onChange={exile => set({ exile })}
          options={[
            { value: 'single', label: t('exileSingle') },
            { value: 'twoMarks', label: t('exileTwo') },
          ]}
        />
      </Row>

      <Row title={t('speech')} hint={t('speechHint')}>
        <Segmented label={t('speech')} disabled={disabled} value={settings.speechSeconds} onChange={speechSeconds => set({ speechSeconds })} options={SPEECH.map(value => ({ value, label: seconds(value) }))} />
      </Row>

      <Row title={t('discuss')} hint={t('discussHint')}>
        <Segmented label={t('discuss')} disabled={disabled} value={settings.discussSeconds} onChange={discussSeconds => set({ discussSeconds })} options={DISCUSS.map(value => ({ value, label: seconds(value) }))} />
      </Row>

      <Switch label={t('actions')} description={t('actionsHint')} trackSide="end" checked={settings.actionCards} disabled={disabled} onCheckedChange={actionCards => set({ actionCards })} />
      <Switch label={t('events')} description={t('eventsHint')} trackSide="end" checked={settings.events} disabled={disabled} onCheckedChange={events => set({ events })} />
      <Switch label={t('goals')} description={t('goalsHint')} trackSide="end" checked={settings.goals} disabled={disabled} onCheckedChange={goals => set({ goals })} />
      <Switch label={t('will')} description={t('willHint')} trackSide="end" checked={settings.will} disabled={disabled} onCheckedChange={will => set({ will })} />
      <Switch label={t('outside')} description={t('outsideHint')} trackSide="end" checked={settings.outside} disabled={disabled} onCheckedChange={outside => set({ outside })} />
      <Switch label={t('saboteur')} description={t('saboteurHint')} trackSide="end" checked={settings.saboteur} disabled={disabled} onCheckedChange={saboteur => set({ saboteur })} />
      <Switch label={t('epilogue')} description={t('epilogueHint')} trackSide="end" checked={settings.epilogue} disabled={disabled} onCheckedChange={epilogue => set({ epilogue })} />
    </section>
  )
}
