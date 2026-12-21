'use client'

import { useTranslations } from 'next-intl'
import { useRef } from 'react'

const LENGTH = 4

/** The room code as four boxes: type, paste, or step back with the delete key. */
export function CodeField({ value, onChange, onEnter }: { value: string; onChange: (value: string) => void; onEnter: () => void }) {
  const t = useTranslations('home')
  const boxes = useRef<(HTMLInputElement | null)[]>([])
  const focus = (index: number) => boxes.current[Math.min(Math.max(index, 0), LENGTH - 1)]?.focus()
  const clean = (text: string) => text.toUpperCase().replace(/[^A-Z0-9А-ЯЁ]/g, '')

  return (
    <div role="group" aria-label={t('codeLabel')} className="flex gap-2">
      {Array.from({ length: LENGTH }, (_, index) => (
        <input
          key={index}
          ref={element => {
            boxes.current[index] = element
          }}
          value={value[index] ?? ''}
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={LENGTH}
          aria-label={t('codeDigit', { n: index + 1 })}
          className="mono h-14 w-12 min-w-0 flex-1 rounded-[10px] border-2 border-[var(--btn-edge)] bg-surface text-center text-[28px] uppercase text-ink"
          onFocus={event => event.currentTarget.select()}
          onChange={event => {
            const typed = clean(event.target.value)
            if (!typed) return onChange(value.slice(0, index) + value.slice(index + 1))
            const next = (value.slice(0, index) + typed + value.slice(index + 1)).slice(0, LENGTH)
            onChange(next)
            focus(index + typed.length)
          }}
          onKeyDown={event => {
            if (event.key === 'Backspace' && !value[index]) focus(index - 1)
            if (event.key === 'ArrowLeft') focus(index - 1)
            if (event.key === 'ArrowRight') focus(index + 1)
            if (event.key === 'Enter') onEnter()
          }}
        />
      ))}
    </div>
  )
}
