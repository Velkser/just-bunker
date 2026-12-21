'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Block } from './Block.tsx'

const KEY = 'bunker.coach'
const STEPS = 3

/** Three short hints in the first round; dismissed once, remembered on this device. */
export function Coach() {
  const t = useTranslations('coach')
  const [step, setStep] = useState<number | null>(null)

  useEffect(() => {
    if (!localStorage.getItem(KEY)) setStep(0)
  }, [])

  if (step === null) return null
  const done = () => {
    localStorage.setItem(KEY, '1')
    setStep(null)
  }
  return (
    <aside className="rise panel grid gap-3 p-4" role="note" aria-label={t('label')}>
      <div className="flex items-center justify-between">
        <span className="label text-muted">{t('of', { n: step + 1, total: STEPS })}</span>
        <button type="button" className="min-h-11 px-2 text-[14px] font-600 underline underline-offset-4" onClick={done}>
          {t('skip')}
        </button>
      </div>
      <p className="m-0 text-[17px]">{t(`s${step + 1}`)}</p>
      <Block dense tone="primary" className="justify-self-start" onClick={() => (step + 1 < STEPS ? setStep(step + 1) : done())}>
        {step + 1 < STEPS ? t('next') : t('ok')}
      </Block>
    </aside>
  )
}
